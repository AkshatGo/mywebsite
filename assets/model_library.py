"""Models the library's bookcase and book in Blender and exports them as glTF.

The meshes carry box-projected UVs in world units (1 UV unit = 1 metre at
UV_SCALE), so the site's tileable textures land at real-world scale.
Run: bvenv/bin/python model_library.py OUT_DIR
"""
import math
import sys
from pathlib import Path

import bpy  # must load first: it provides bmesh and mathutils
import bmesh  # noqa: E402

OUT = Path(sys.argv[-1])
OUT.mkdir(parents=True, exist_ok=True)

# Shared with src/three/library/LibraryScene.tsx
CASE_WIDTH = 6.4
CASE_HEIGHT = 4.4
CASE_DEPTH = 0.5
BOARDS = [0.12, 0.95, 1.78, 2.61, 3.44]
BAYS = 3
SIDE = 0.1
DIVIDER = 0.06
UV_SCALE = 1 / 1.2  # one walnut texture tile every 1.2 m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    return mat


def box(name, size, location, bevel=0.006, mat="walnut"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(material(mat))
    return obj


def profile_bar(name, length, profile, location, mat="walnut"):
    """Extrude a 2D moulding profile [(depth, height), ...] along X."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    half = length / 2
    # profile points are (depth, height); this file models with Y up, Z to the front
    left = [bm.verts.new((-half, y, z)) for (z, y) in profile]
    right = [bm.verts.new((half, y, z)) for (z, y) in profile]
    for i in range(len(profile) - 1):
        bm.faces.new((left[i], left[i + 1], right[i + 1], right[i]))
    bm.faces.new(list(reversed(left)))
    bm.faces.new(right)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.data.materials.append(material(mat))
    return obj


def box_uv(obj, scale=UV_SCALE):
    """World-unit box projection; wood grain follows the longest axis of each face."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    uv = bm.loops.layers.uv.verify()
    mw = obj.matrix_world
    for face in bm.faces:
        n = face.normal
        axis = max(range(3), key=lambda i: abs(n[i]))
        others = [i for i in range(3) if i != axis]
        coords = [mw @ loop.vert.co for loop in face.loops]
        spans = [max(c[i] for c in coords) - min(c[i] for c in coords) for i in others]
        u_axis, v_axis = (others if spans[0] >= spans[1] else others[::-1])
        for loop, co in zip(face.loops, coords):
            # u runs along the grain: the texture's grain is horizontal
            loop[uv].uv = (co[u_axis] * scale, co[v_axis] * scale)
    bm.to_mesh(obj.data)
    bm.free()


def join(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return joined


def export(objects, path):
    """Modelled with Y up and the front at +Z (three.js axes); turn to Blender's
    Z-up so the glTF exporter hands three.js the same axes back."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.rotation_euler = (math.pi / 2, 0, 0)
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        use_selection=True,
        export_format="GLB",
        export_materials="EXPORT",
        export_normals=True,
        export_texcoords=True,
        export_apply=True,
    )


# ------------------------------------------------------------------ bookcase
def bookcase():
    reset()
    w, h, d = CASE_WIDTH, CASE_HEIGHT, CASE_DEPTH
    parts = []
    # carcass: sides, back, dividers, boards
    for sx in (-w / 2 + SIDE / 2, w / 2 - SIDE / 2):
        parts.append(box("side", (SIDE, h, d), (sx, h / 2, 0)))
    inner = w - 2 * SIDE
    bay = (inner - (BAYS - 1) * DIVIDER) / BAYS
    for i in range(1, BAYS):
        x = -inner / 2 + i * bay + (i - 0.5) * DIVIDER
        parts.append(box("divider", (DIVIDER, h - 0.2, d - 0.04), (x, h / 2, -0.01)))
    for y in BOARDS:
        parts.append(box("board", (inner, 0.045, d - 0.03), (0, y, -0.005)))
        # a front lip on each board
        parts.append(box("lip", (inner, 0.06, 0.025), (0, y + 0.008, d / 2 - 0.02), bevel=0.008))
    # plinth and crown moulding (a cove profile)
    parts.append(box("plinth", (w + 0.06, 0.14, d + 0.04), (0, 0.07, 0.01), bevel=0.01))
    crown = [(-d / 2, 0.0), (d / 2 + 0.02, 0.0), (d / 2 + 0.02, 0.05)]
    for k in range(1, 7):
        a = k / 6 * math.pi / 2
        crown.append((d / 2 + 0.02 + 0.09 * (1 - math.cos(a)), 0.05 + 0.09 * math.sin(a)))
    crown += [(d / 2 + 0.13, 0.17), (d / 2 + 0.13, 0.2), (-d / 2, 0.2)]
    parts.append(profile_bar("crown", w + 0.26, crown, (0, h, 0)))
    # fluted pilasters on the two outer faces
    for sx in (-w / 2 + SIDE / 2, w / 2 - SIDE / 2):
        for k in (-1, 0, 1):
            parts.append(box("flute", (0.018, h - 0.5, 0.012), (sx + k * 0.028, h / 2, d / 2 + 0.004), bevel=0.004))

    case = join(parts, "bookcase")
    box_uv(case)
    back = box("back", (w - 0.02, h - 0.05, 0.03), (0, h / 2, -d / 2 + 0.015), bevel=0, mat="walnut_back")
    box_uv(back)
    export([case, back], OUT / "bookcase.glb")
    print("bays:", [round(-inner / 2 + i * (bay + DIVIDER), 4) for i in range(BAYS)], "bay width", round(bay, 4))


# ------------------------------------------------------------------ book
BOOK = (0.05, 0.6, 0.35)  # thickness (x), height (y), depth (z); spine faces +z
LEATHER_UV = 4.0  # leather texture repeats every 25 cm


def book():
    """A book at reference size, with a round spine and an inset page block."""
    reset()
    t, h, d = BOOK
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    cover = bpy.context.active_object
    cover.name = "cover"
    cover.scale = (t, h, d)
    bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new()
    bm.from_mesh(cover.data)
    # round the spine: bevel the two vertical edges on the +z face almost to a half-circle
    spine = [e for e in bm.edges if all(v.co.z > d / 2 - 1e-4 for v in e.verts)
             and abs(e.verts[0].co.x - e.verts[1].co.x) < 1e-6]
    bmesh.ops.bevel(bm, geom=spine, offset=t / 2 - 0.0008, segments=10, affect="EDGES", profile=0.5)
    # soften the board edges
    rest = [e for e in bm.edges if e.is_manifold and e.calc_face_angle(0) > 1.2]
    bmesh.ops.bevel(bm, geom=rest, offset=0.0012, segments=2, affect="EDGES", profile=0.5)
    # open the fore-edge (-z) so the page block shows there
    fore = [f for f in bm.faces if f.calc_center_median().z < -d / 2 + 1e-3 and f.normal.z < -0.99]
    bmesh.ops.delete(bm, geom=fore, context="FACES")
    bm.to_mesh(cover.data)
    bm.free()
    cover.data.materials.append(material("leather"))

    pages = box("pages", (t - 0.006, h - 0.008, d - 0.012), (0, 0, -0.006), bevel=0.0, mat="pages")

    for obj, k in ((cover, LEATHER_UV), (pages, 1 / 0.05)):
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        uv = bm.loops.layers.uv.verify()
        for face in bm.faces:
            n = face.normal
            axis = max(range(3), key=lambda i: abs(n[i]))
            for loop in face.loops:
                co = loop.vert.co
                if axis == 2:
                    loop[uv].uv = (co.x * k, co.y * k)
                elif axis == 0:
                    loop[uv].uv = (co.z * k, co.y * k)
                else:
                    loop[uv].uv = (co.x * k, co.z * k)
        bm.to_mesh(obj.data)
        bm.free()
    export([cover, pages], OUT / "book.glb")


bookcase()
book()
print("exported to", OUT)
