"""Tileable PBR texture maps for the library (albedo, normal, roughness).

Every map is periodic by construction (FFT-filtered noise, wrapped
Voronoi distances, np.roll gradients), so it repeats without seams.
Run: python make_textures.py OUT_DIR
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

OUT = Path(sys.argv[1]) if __name__ == "__main__" else Path(".")
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def fractal(n, scales=((4, 1.0), (16, 0.5), (64, 0.25)), aniso=(1.0, 1.0), seed=0):
    """Periodic fractal noise in [0, 1], optionally stretched (aniso x, y)."""
    r = np.random.default_rng(seed)
    out = np.zeros((n, n))
    fy = np.fft.fftfreq(n)[:, None] * n
    fx = np.fft.fftfreq(n)[None, :] * n
    for freq, amp in scales:
        white = r.standard_normal((n, n))
        dist = np.sqrt((fx * aniso[0]) ** 2 + (fy * aniso[1]) ** 2)
        band = np.exp(-((dist - freq) ** 2) / (2 * (freq * 0.6) ** 2))
        layer = np.real(np.fft.ifft2(np.fft.fft2(white) * band))
        layer /= np.abs(layer).max() + 1e-9
        out += layer * amp
    out -= out.min()
    return out / (out.max() + 1e-9)


def voronoi(n, cells, seed=0):
    """Periodic Voronoi: distance to nearest and second-nearest seed."""
    r = np.random.default_rng(seed)
    pts = r.random((cells, 2)) * n
    tree = cKDTree(pts, boxsize=n)
    yy, xx = np.mgrid[0:n, 0:n]
    d, _ = tree.query(np.stack([xx.ravel() + 0.5, yy.ravel() + 0.5], 1) % n, k=2)
    return d[:, 0].reshape(n, n), d[:, 1].reshape(n, n)


def normal_from_height(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = np.ones_like(h)
    length = np.sqrt(dx**2 + dy**2 + nz**2)
    # OpenGL convention (+Y up), as three.js expects
    n = np.stack([-dx / length, dy / length, nz / length], -1)
    return ((n * 0.5 + 0.5) * 255).clip(0, 255).astype(np.uint8)


def save(name, arr, mode="RGB"):
    if arr.dtype != np.uint8:
        arr = (arr.clip(0, 1) * 255).astype(np.uint8)
    Image.fromarray(arr, mode if arr.ndim == 3 else "L").save(OUT / f"{name}.webp", quality=88, method=6)


def tint(base, light):
    base = np.array(base, float) / 255
    return light[..., None] * base[None, None, :]


# ---------------------------------------------------------------- oak floor
def oak_floor(n=2048, planks=8, rows=2):
    width = n // planks
    length = n // rows
    yy, xx = np.mgrid[0:n, 0:n]
    plank = xx // width
    offset = (plank % 2) * (length // 2)
    row = ((yy + offset) % n) // length
    pid = (plank * 31 + row * 7) % 512
    rnd = np.random.default_rng(3).random((512, 3))

    # grain runs along each plank (vertical in the image)
    grain = fractal(n, ((2, 1.0), (10, 0.7), (40, 0.4), (160, 0.2)), aniso=(0.04, 1.0), seed=1)
    fine = fractal(n, ((300, 1.0), (600, 0.6)), aniso=(0.1, 1.0), seed=4)
    # each plank cut from a different part of the log
    sy = (yy + (rnd[pid, 0] * n).astype(int)) % n
    sx = (xx + (rnd[pid, 1] * n).astype(int)) % n
    g = grain[sy, sx]
    f = fine[sy, sx]
    rings = np.abs(np.sin(g * 70)) ** 0.6
    figure = 0.5 + 0.5 * np.sin(g * 9)
    tone = 0.9 + 0.18 * (rnd[pid, 2] - 0.5)
    light = (0.62 + 0.22 * figure - 0.2 * (1 - rings) + 0.12 * f) * tone

    seam_x = (xx % width) < 3
    seam_y = ((yy + offset) % length) < 3
    seam = seam_x | seam_y
    light = np.where(seam, light * 0.3, light)
    albedo = tint((190, 134, 82), light)

    height = rings * 0.5 + f * 0.5
    height = np.where(seam, -1.5, height)
    rough = 0.38 + 0.22 * (1 - rings) + 0.12 * f
    rough = np.where(seam, 0.9, rough)
    save("oak_floor_albedo", albedo)
    save("oak_floor_normal", normal_from_height(height, 2.5))
    save("oak_floor_rough", rough)


# ---------------------------------------------------------------- walnut (shelves)
def walnut(n=1024):
    grain = fractal(n, ((2, 1.0), (10, 0.7), (40, 0.4), (160, 0.2)), aniso=(1.0, 0.04), seed=11)
    figure = fractal(n, ((5, 1.0),), seed=12)
    rings = np.abs(np.sin(grain * 60 + figure * 6)) ** 0.6
    light = 0.5 + 0.35 * rings + 0.2 * (0.5 + 0.5 * np.sin(grain * 8))
    albedo = tint((112, 72, 44), light)
    save("walnut_albedo", albedo)
    save("walnut_normal", normal_from_height(rings * 0.5 + grain * 0.5, 1.6))
    save("walnut_rough", 0.38 + 0.2 * (1 - rings))


# ---------------------------------------------------------------- leather (tinted per book)
def leather(n=1024):
    d1, d2 = voronoi(n, 30000, seed=21)
    crease = np.clip((d2 - d1) / 1.6, 0, 1) ** 0.4  # 0 in the creases
    fine = fractal(n, ((60, 1.0), (200, 0.6)), seed=22)
    scuffs = fractal(n, ((4, 1.0), (12, 0.6)), seed=23)
    height = crease * 0.7 + fine * 0.3
    light = 0.8 + 0.07 * crease + 0.1 * fine - 0.1 * np.clip((scuffs - 0.6) * 3, 0, 1)
    save("leather_albedo", np.repeat(light[..., None], 3, -1))  # grey: tinted in the shader
    save("leather_normal", normal_from_height(height, 2.2))
    save("leather_rough", 0.5 + 0.25 * (1 - crease) + 0.15 * scuffs)


# ---------------------------------------------------------------- plaster (walls, ceiling)
def plaster(n=1024):
    mottle = fractal(n, ((3, 1.0), (10, 0.5), (40, 0.25)), seed=31)
    fine = fractal(n, ((120, 1.0), (300, 0.5)), seed=32)
    light = 0.9 + 0.08 * mottle + 0.03 * fine
    save("plaster_albedo", tint((236, 226, 206), light))
    save("plaster_normal", normal_from_height(mottle * 0.4 + fine * 0.6, 0.9))
    save("plaster_rough", 0.85 + 0.1 * fine)


# ---------------------------------------------------------------- wool runner
def wool(n=1024):
    yy, xx = np.mgrid[0:n, 0:n]
    weave = (np.sin(xx * np.pi / 3) * np.sin(yy * np.pi / 3)) * 0.5 + 0.5
    fuzz = fractal(n, ((80, 1.0), (240, 0.8)), seed=41)
    border = (xx < n * 0.06) | (xx > n * 0.94)
    stripe = ((xx > n * 0.085) & (xx < n * 0.1)) | ((xx > n * 0.9) & (xx < n * 0.915))
    light = 0.75 + 0.15 * fuzz + 0.1 * weave
    green = tint((47, 74, 58), light)
    dark = tint((28, 42, 34), light)
    gold = tint((176, 140, 74), light)
    albedo = np.where(border[..., None], dark, green)
    albedo = np.where(stripe[..., None], gold, albedo)
    save("wool_albedo", albedo)
    save("wool_normal", normal_from_height(weave * 0.6 + fuzz * 0.4, 1.4))
    save("wool_rough", 0.95 - 0.05 * fuzz)


# ---------------------------------------------------------------- page edges
def pages(n=512):
    yy, xx = np.mgrid[0:n, 0:n]
    lines = 0.5 + 0.5 * np.sin(yy * np.pi / 1.6)
    age = fractal(n, ((4, 1.0), (30, 0.4)), seed=51)
    light = 0.86 + 0.08 * lines - 0.1 * age
    save("pages_albedo", tint((238, 228, 204), light))
    save("pages_normal", normal_from_height(lines * 0.8 + age * 0.2, 1.2))


if __name__ == "__main__":
    # oak_floor and walnut are now made by make_wood.py; these stay for reference
    for make in (leather, plaster, wool, pages):
        make()
        print("made", make.__name__)
