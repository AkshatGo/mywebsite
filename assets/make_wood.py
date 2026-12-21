"""Tileable, photographic-looking wood maps (albedo, normal, roughness).

Wood is drawn the way it grows: annual rings (light earlywood, a thin dark
band of latewood), cut through at an angle so flat-sawn boards show the
nested "cathedral" arches, open pores running with the grain, and a slow
waver from the tree's own growth. Floors are laid as staggered boards with
real seams; furniture woods are continuous.

Run: python make_wood.py OUT_DIR
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from make_textures import fractal, normal_from_height

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save(name, arr):
    if arr.dtype != np.uint8:
        arr = (np.clip(arr, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(arr, "RGB" if arr.ndim == 3 else "L").save(OUT / f"{name}.webp", quality=90, method=6)


def grain_layers(n, seed):
    """Shared noise: growth waver, pores, and fine figure, all along +y."""
    # aniso (small, 1): features stretched along y, the way grain runs
    waver = fractal(n, ((3, 1.0), (8, 0.4)), aniso=(0.12, 1.0), seed=seed)
    pores = fractal(n, ((180, 1.0), (360, 0.6)), aniso=(0.035, 1.0), seed=seed + 1)
    figure = fractal(n, ((20, 1.0), (60, 0.5)), aniso=(0.08, 1.0), seed=seed + 2)
    mottle = fractal(n, ((4, 1.0), (12, 0.5)), seed=seed + 3)
    return waver, pores, figure, mottle


def colour(ring, pores, figure, mottle, early, late, pore_dark, ring_sharp=(0.78, 0.985)):
    late_band = smoothstep(*ring_sharp, ring)
    # earlywood darkens slightly towards the latewood band
    tone = 0.18 * ring + 0.7 * late_band
    base = early[None, None, :] * (1 - tone[..., None]) + late[None, None, :] * tone[..., None]
    open_pores = smoothstep(0.7, 0.86, pores) * (1 - late_band) * pore_dark
    base *= (1 - open_pores[..., None])
    base *= (0.94 + 0.12 * figure[..., None])
    base *= (0.93 + 0.14 * mottle[..., None])
    return base, late_band, open_pores


def floor_boards(name, n, boards, length_range, early, late, rings_per_board, seed):
    """Staggered boards along y. Each board is its own piece of a log."""
    r = np.random.default_rng(seed)
    waver, pores, figure, mottle = grain_layers(n, seed)
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float64)
    bw = n / boards
    col = np.floor(xx / bw).astype(int)
    u = (xx - col * bw) / bw  # 0..1 across the board

    ring = np.zeros((n, n))
    tint = np.ones((n, n, 3))
    seam = np.zeros((n, n))
    for c in range(boards):
        start = r.random() * n
        y = start
        cut_points = []
        while y < start + n:
            cut_points.append(y)
            y += r.uniform(*length_range) * n
        cols = col == c
        yrel = (yy - start) % n
        edges = np.array([p - start for p in cut_points] + [n])
        idx = np.searchsorted(edges, yrel, side="right") - 1
        for b in range(len(edges) - 1):
            m = cols & (idx == b)
            length = edges[b + 1] - edges[b]
            v = (yrel[m] - edges[b]) / length  # 0..1 along the board
            # where the saw met the log: pith off to one side, rings as arches
            pith = r.uniform(-0.8, 1.8)
            arch = r.uniform(0.3, 1.6)
            tilt = r.uniform(-0.6, 0.6)
            density = rings_per_board * r.uniform(0.75, 1.3)
            field = ((u[m] - pith) ** 2) * arch * 1.2 + (v - 0.5 + tilt * 0.3) * r.uniform(-0.9, 0.9) + (waver[m] - 0.5) * 0.12
            ring[m] = np.mod(field * density, 1.0)
            shade = r.uniform(0.86, 1.12)
            hue = np.array([1.0, r.uniform(0.96, 1.03), r.uniform(0.9, 1.04)]) * shade
            tint[m] = hue
            # end joint: a hairline dark gap
            seam[m] = np.maximum(seam[m], smoothstep(0.996, 1.0, v) + smoothstep(0.004, 0.0, v))
    # long edges
    seam = np.maximum(seam, smoothstep(0.985, 1.0, u) + smoothstep(0.012, 0.0, u))

    base, late_band, open_pores = colour(ring, pores, figure, mottle, early, late, pore_dark=0.35)
    base *= tint
    base *= (1 - 0.55 * np.clip(seam, 0, 1))[..., None]
    save(f"{name}_albedo", base)

    height = 0.35 * late_band - 0.5 * open_pores - 1.4 * np.clip(seam, 0, 1) + 0.15 * figure
    save(f"{name}_normal", normal_from_height(height, 2.2))
    rough = 0.42 + 0.18 * open_pores + 0.1 * mottle + 0.25 * np.clip(seam, 0, 1)
    save(f"{name}_rough", rough)


def continuous(name, n, rings, early, late, seed, straight=0.6, pore_dark=0.3, figure_amp=1.0):
    """Furniture wood with no seams; tiles because the ring count is whole."""
    waver, pores, figure, mottle = grain_layers(n, seed)
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float64)
    x = xx / n
    # rings run along y; the waver bends them into long flames
    # a smooth, isotropic bend so the rings sweep in long flames instead of breaking up
    bend = fractal(n, ((2, 1.0), (4, 0.35)), aniso=(0.3, 1.0), seed=seed + 7)
    field = x * rings + (bend - 0.5) * rings * (1 - straight) * 0.45 + (figure - 0.5) * 0.06 * figure_amp
    ring = np.mod(field, 1.0)
    base, late_band, open_pores = colour(ring, pores, figure, mottle, early, late, pore_dark)
    save(f"{name}_albedo", base)
    height = 0.3 * late_band - 0.45 * open_pores + 0.1 * figure
    save(f"{name}_normal", normal_from_height(height, 1.8))
    save(f"{name}_rough", 0.38 + 0.2 * open_pores + 0.08 * mottle)


if __name__ == "__main__":
    # honey oak floor: 6 boards across the tile, boards a third to two thirds of the tile long
    floor_boards("oak_floor", 2048, 6, (0.35, 0.7), np.array([0.80, 0.58, 0.35]), np.array([0.56, 0.36, 0.18]), 16, seed=11)
    # walnut for the desk and the bookcase
    continuous("walnut", 1024, 46, np.array([0.46, 0.29, 0.17]), np.array([0.25, 0.14, 0.075]), seed=21, straight=0.8, pore_dark=0.18)
    # oak for wall panelling and trim, a touch deeper than the floor
    continuous("oak_panel", 1024, 40, np.array([0.70, 0.49, 0.29]), np.array([0.48, 0.30, 0.15]), seed=31, straight=0.8, pore_dark=0.2)
    print("wood done")
