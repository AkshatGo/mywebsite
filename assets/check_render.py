"""Quick Cycles render of the exported bookcase and books, textured and HDRI-lit."""
import random
import sys
from pathlib import Path

import bpy  # noqa: I001

ROOT = Path(__file__).parent
OUT = sys.argv[-1]
TEX = ROOT / "out/textures"
MOD = ROOT / "out/models"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def pbr(name, stem, tint=None, repeat=1.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (repeat, repeat, repeat)
    nt.links.new(coord.outputs["UV"], mapping.inputs["Vector"])

    def image(kind, non_color):
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = bpy.data.images.load(str(TEX / f"{stem}_{kind}.webp"))
        if non_color:
            node.image.colorspace_settings.name = "Non-Color"
        nt.links.new(mapping.outputs["Vector"], node.inputs["Vector"])
        return node

    albedo = image("albedo", False)
    if tint:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(albedo.outputs["Color"], mix.inputs[6])
        mix.inputs[7].default_value = (*tint, 1)
        nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    else:
        nt.links.new(albedo.outputs["Color"], bsdf.inputs["Base Color"])
    rough_path = TEX / f"{stem}_rough.webp"
    if rough_path.exists():
        rough = image("rough", True)
        nt.links.new(rough.outputs["Color"], bsdf.inputs["Roughness"])
    normal_map = nt.nodes.new("ShaderNodeNormalMap")
    normal = image("normal", True)
    nt.links.new(normal.outputs["Color"], normal_map.inputs["Color"])
    nt.links.new(normal_map.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def srgb(hexcode):
    c = [int(hexcode[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


walnut = pbr("walnut", "walnut")
walnut_back = pbr("walnut_back", "walnut", tint=(0.55, 0.5, 0.45))
pages = pbr("pages", "pages")
floor = pbr("floor", "oak_floor", repeat=1 / 1.6)
plaster = pbr("plaster", "plaster", repeat=1 / 2.0)

bpy.ops.import_scene.gltf(filepath=str(MOD / "bookcase.glb"))
for obj in bpy.context.selected_objects:
    obj.data.materials.clear()
    obj.data.materials.append(walnut_back if obj.name.startswith("back") else walnut)

bpy.ops.import_scene.gltf(filepath=str(MOD / "book.glb"))
template = {o.name: o for o in bpy.context.selected_objects}
for o in template.values():
    o.hide_render = True
    o.location.y = -100

leathers = ["#2f4a3a", "#24324a", "#5c2e22", "#6b5a2e", "#3a2a22", "#4b3a2a", "#6e2f2a", "#2c3c44", "#7a6a4a"]
leather_mats = [pbr(f"leather{i}", "leather", tint=srgb(c)) for i, c in enumerate(leathers)]
random.seed(4)
# Blender axes here: Z up, the bookcase front faces -Y.
BOARDS = [0.12, 0.95, 1.78, 2.61, 3.44]
bays = [(-3.1, -1.0733), (-1.0133, 1.0133), (1.0733, 3.1)]
for b in BOARDS[:4]:
    for x0, x1 in bays:
        x = x0 + 0.02
        while x < x1 - 0.06:
            t = random.uniform(0.035, 0.075)
            h = random.uniform(0.5, 0.7)
            dpt = random.uniform(0.3, 0.4)
            if x + t > x1 - 0.02:
                break
            lean = random.random() < 0.06
            for name, src in template.items():
                obj = src.copy()
                obj.data = src.data.copy()
                bpy.context.collection.objects.link(obj)
                obj.hide_render = False
                obj.scale = (t, dpt, h)
                obj.location = (x + t / 2, -(0.235 - dpt / 2), b + 0.025 + h / 2)
                if lean:
                    obj.rotation_euler = (0, 0.12, 0)
                mat = pages if "pages" in name else random.choice(leather_mats)
                obj.data.materials.clear()
                obj.data.materials.append(mat)
            x += t + random.uniform(0.0, 0.006) + (0.3 if random.random() < 0.04 else 0)

bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -4, 0))
f = bpy.context.active_object
f.scale = (16, 10, 1)
bpy.ops.object.transform_apply(scale=True)
bpy.ops.object.editmode_toggle()
bpy.ops.uv.cube_project(cube_size=1.6)
bpy.ops.object.editmode_toggle()
f.data.materials.append(floor)

bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0.27, 3))
wall = bpy.context.active_object
wall.scale = (16, 1, 6)
wall.rotation_euler = (1.5708, 0, 0)
wall.data.materials.append(plaster)

# light: sun through a window and a HDRI sky
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(str(ROOT / "src/quarry_01_1k.hdr"))
world.node_tree.links.new(env.outputs["Color"], world.node_tree.nodes["Background"].inputs["Color"])
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 3.5
sun.angle = 0.08
sun.color = (1.0, 0.93, 0.82)
s = bpy.data.objects.new("sun", sun)
bpy.context.collection.objects.link(s)
s.rotation_euler = (0.9, 0.0, -0.75)

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
bpy.context.collection.objects.link(cam)
cam.location = (1.6, -4.6, 1.65)
cam.rotation_euler = (1.5708 - 0.02, 0, 0.3)
cam.data.lens = 30
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = int(sys.argv[-2]) if len(sys.argv) > 2 and sys.argv[-2].isdigit() else 48
scene.cycles.use_denoising = True
scene.render.resolution_x = 960
scene.render.resolution_y = 600
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("rendered", OUT)
