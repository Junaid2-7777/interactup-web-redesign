"""
InteractUp — social share image (1200×630), rendered in Blender.

  blender --background --python tools/blender/render_og.py -- public/og.png
"""
import bpy
import sys
import os
import math

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "public/og.png")
# Static cuts of the site's own typefaces; see build_fonts.py.
FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts") + os.sep

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ── render settings
engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
for candidate in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
    try:
        scene.render.engine = candidate
        break
    except TypeError:
        continue
print("[og] engine:", scene.render.engine, "available:", engines)
scene.render.resolution_x = 1200
scene.render.resolution_y = 630
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
scene.view_settings.view_transform = "Standard"
if scene.render.engine == "CYCLES":
    scene.cycles.samples = 96

world = bpy.data.worlds.new("w")
world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs[0].default_value = (0.0032, 0.0032, 0.0042, 1)
scene.world = world


def mat(name, color, metallic=0.0, rough=0.5, emit=None, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


BONE = srgb("#efebe2")
SIGNAL = srgb("#ff4a1c")
VIOLET = srgb("#7a5cff")

body_m = mat("body", (0.012, 0.012, 0.014), metallic=1.0, rough=0.32)
grille_m = mat("grille", (0.5, 0.5, 0.52), metallic=1.0, rough=0.22)
band_m = mat("band", SIGNAL, metallic=0.6, rough=0.3, emit=SIGNAL, strength=1.6)


def flat(name, color):
    """Unlit colour — type must not pick up the scene lights."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    return m


bone_m = flat("bone", BONE)
mute_m = flat("mute", srgb("#8d8a83"))

# ── microphone
parts = []


def add(obj, material, smooth=True):
    obj.data.materials.append(material)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    parts.append(obj)
    return obj


def active():
    return bpy.context.view_layer.objects.active


bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, segments=40, ring_count=22, location=(0, 0, 1.62))
head = active()
head.scale = (1, 1, 1.08)
w = head.modifiers.new("wire", "WIREFRAME")
w.thickness = 0.016
add(head, grille_m, smooth=False)

bpy.ops.mesh.primitive_uv_sphere_add(radius=0.47, segments=48, ring_count=24, location=(0, 0, 1.62))
core = active()
core.scale = (1, 1, 1.08)
add(core, mat("core", (0.02, 0.008, 0.004), rough=0.9, emit=SIGNAL, strength=0.22))

bpy.ops.mesh.primitive_torus_add(major_radius=0.505, minor_radius=0.045, major_segments=96, minor_segments=20, location=(0, 0, 1.62))
add(active(), band_m)
bpy.ops.mesh.primitive_cone_add(radius1=0.34, radius2=0.47, depth=0.22, vertices=96, location=(0, 0, 1.13))
add(active(), body_m)
bpy.ops.mesh.primitive_torus_add(major_radius=0.345, minor_radius=0.03, major_segments=96, minor_segments=16, location=(0, 0, 1.02))
add(active(), band_m)
bpy.ops.mesh.primitive_cone_add(radius1=0.19, radius2=0.33, depth=1.75, vertices=96, location=(0, 0, 0.145))
add(active(), body_m)
bpy.ops.mesh.primitive_cylinder_add(radius=0.2, depth=0.1, vertices=96, location=(0, 0, -0.78))
add(active(), body_m)

bpy.ops.object.empty_add(location=(0, 0, 0.6))
rig = active()
for p in parts:
    p.parent = rig
rig.location = (3.25, 0.4, -0.55)
rig.rotation_euler = (math.radians(12), math.radians(-28), math.radians(14))
rig.scale = (1.72, 1.72, 1.72)


# ── type
def text(body, font, size, loc, material, spacing=1.0, shear=0.0):
    bpy.ops.object.text_add(location=loc, rotation=(math.radians(90), 0, 0))
    o = active()
    o.data.body = body
    try:
        o.data.font = bpy.data.fonts.load(FONTS + font)
    except Exception as exc:  # fall back to the bundled face
        print("[og] font fallback:", font, exc)
    o.data.size = size
    o.data.space_character = spacing
    o.data.shear = shear
    o.data.materials.append(material)
    return o


# Same voice as the site: Bricolage Grotesque in sentence case, one colour,
# Geist for the small lines. No accent word.
text("Speak", "Bricolage-Bold.ttf", 2.05, (-5.04, 0, 0.42), bone_m, spacing=0.965)
text("up.", "Bricolage-Bold.ttf", 2.05, (-5.04, 0, -1.4), bone_m, spacing=0.965)
text("InteractUp", "Bricolage-Bold.ttf", 0.27, (-5.0, 0, 2.36), bone_m, spacing=0.98)
text("A registered national youth NGO", "Geist-Medium.ttf", 0.215, (-3.2, 0, 2.365), mute_m)
text("Where nervous talkers become national leaders.", "Geist-Medium.ttf", 0.215, (-5.0, 0, -2.6), mute_m)

# ── lights
def area(loc, rot, color, power, size):
    bpy.ops.object.light_add(type="AREA", location=loc, rotation=rot)
    l = active()
    l.data.color = color
    l.data.energy = power
    l.data.size = size
    return l


area((6.5, -1.0, 3.2), (math.radians(55), 0, math.radians(70)), SIGNAL, 3200, 4)
area((0.4, -3.5, -1.5), (math.radians(110), 0, math.radians(-20)), VIOLET, 1500, 5)
area((3, -6, 4), (math.radians(60), 0, 0), (1, 0.95, 0.9), 420, 3)
area((5.5, 3.5, 1.0), (math.radians(-80), 0, math.radians(120)), SIGNAL, 2600, 3)

# ── camera
bpy.ops.object.camera_add(location=(0, -16, 0), rotation=(math.radians(90), 0, 0))
cam = active()
cam.data.type = "ORTHO"
cam.data.ortho_scale = 11.2
scene.camera = cam

bpy.ops.render.render(write_still=True)
print("[og] wrote", OUT)
