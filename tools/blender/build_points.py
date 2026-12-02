"""
InteractUp — particle target builder.

Models the hero 3D forms in Blender (microphone, speech-bubble mark, podium)
and bakes area-weighted surface samples into compact Int16 point clouds that
the WebGL particle system morphs between.

Run headless:
  blender --background --python tools/blender/build_points.py -- public/points
"""
import bpy
import sys
import os
import math
import numpy as np
from mathutils import Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "public/points")
COUNT = int(argv[1]) if len(argv) > 1 else 36000
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def smooth(obj, bevel=None, subsurf=0):
    if bevel:
        m = obj.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 6
    if subsurf:
        m = obj.modifiers.new("subsurf", "SUBSURF")
        m.levels = subsurf
        m.render_levels = subsurf
    return obj


def active():
    return bpy.context.view_layer.objects.active


def sphere(r, loc, scale=(1, 1, 1), seg=48, rings=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=rings, location=loc)
    o = active()
    o.scale = scale
    return o


def cyl(r, depth, loc, verts=64, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, vertices=verts, location=loc, rotation=rot)
    return active()


def cone(r1, r2, depth, loc, verts=64, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(radius1=r1, radius2=r2, depth=depth, vertices=verts, location=loc, rotation=rot)
    return active()


def torus(R, r, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=16,
                                     location=loc, rotation=rot)
    return active()


def box(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = active()
    o.scale = size
    return o


def triangles(obj):
    """World-space triangles (n,3,3) of the evaluated (modifier-applied) mesh."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    nv = len(me.vertices)
    co = np.empty(nv * 3, dtype=np.float64)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    mw = np.array(obj.matrix_world)
    co = co @ mw[:3, :3].T + mw[:3, 3]
    nt = len(me.loop_triangles)
    idx = np.empty(nt * 3, dtype=np.int32)
    me.loop_triangles.foreach_get("vertices", idx)
    tris = co[idx.reshape(-1, 3)]
    ev.to_mesh_clear()
    return tris


def sample(parts, n):
    """parts: list of (obj, density_weight). Area-weighted surface sampling."""
    all_tris, all_w = [], []
    for obj, w in parts:
        t = triangles(obj)
        a = 0.5 * np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1)
        all_tris.append(t)
        all_w.append(a * w)
    tris = np.concatenate(all_tris)
    w = np.concatenate(all_w)
    w /= w.sum()
    pick = rng.choice(len(tris), size=n, p=w)
    u = rng.random(n)
    v = rng.random(n)
    flip = u + v > 1
    u[flip] = 1 - u[flip]
    v[flip] = 1 - v[flip]
    t = tris[pick]
    return t[:, 0] + (t[:, 1] - t[:, 0]) * u[:, None] + (t[:, 2] - t[:, 0]) * v[:, None]


def write(name, pts):
    # Blender is Z-up; three.js is Y-up.
    p = np.stack([pts[:, 0], pts[:, 2], -pts[:, 1]], axis=1)
    lo, hi = p.min(0), p.max(0)
    p -= (lo + hi) / 2
    p /= np.abs(p).max()
    rng.shuffle(p)
    q = np.round(p * 32767).astype("<i2")
    path = os.path.join(OUT, name + ".bin")
    q.tofile(path)
    print(f"[points] {name}: {len(q)} pts -> {path} ({os.path.getsize(path) / 1024:.0f} KB)")


# ───────────────────────── Microphone ─────────────────────────
def build_mic():
    reset()
    head = sphere(0.5, (0, 0, 1.62), scale=(1, 1, 1.08))
    band = torus(0.505, 0.04, (0, 0, 1.62))
    collar = cone(0.34, 0.47, 0.22, (0, 0, 1.13))
    ring = torus(0.345, 0.03, (0, 0, 1.02))
    body = cone(0.19, 0.33, 1.75, (0, 0, 0.145))
    cap = smooth(cyl(0.2, 0.1, (0, 0, -0.78)), bevel=0.03)
    switch = smooth(box((0.09, 0.05, 0.24), (0, -0.285, 0.55)), bevel=0.015)

    surf = sample([(head, 0.55), (band, 2.2), (collar, 1.2), (ring, 2.5), (body, 1.0), (cap, 1.4), (switch, 3.0)],
                  int(COUNT * 0.72))

    # Grille: woven latitude / longitude wires over the head read far better as particles.
    n = COUNT - len(surf)
    k = np.arange(n)
    lines = []
    for i in range(n):
        if i % 2 == 0:
            lat = (rng.integers(1, 15) / 15.0) * math.pi
            lon = rng.random() * math.tau
        else:
            lon = (rng.integers(0, 28) / 28.0) * math.tau
            lat = rng.random() * math.pi
        r = 0.512
        lines.append((r * math.sin(lat) * math.cos(lon), r * math.sin(lat) * math.sin(lon),
                      1.62 + 1.08 * r * math.cos(lat)))
    pts = np.concatenate([surf, np.array(lines)])
    write("mic", pts)


# ─────────────────────── Speech-bubble mark ───────────────────────
def bubble(center, size, tail_dir, depth_y):
    cx, cz = center
    w, h = size
    slab = smooth(box((w, 0.34, h), (cx, depth_y, cz)), bevel=min(w, h) * 0.42, subsurf=2)
    tx = cx + tail_dir * w * 0.22
    tail = cone(0.19, 0.0, 0.5, (tx + tail_dir * 0.12, depth_y, cz - h * 0.5 - 0.1),
                rot=(0, math.radians(180 + tail_dir * 28), 0), verts=40)
    tail.scale = (1, 0.55, 1)
    return slab, tail


def build_bubbles():
    reset()
    back, back_tail = bubble((0.42, 0.42), (1.45, 1.05), 1, 0.22)
    front, front_tail = bubble((-0.38, -0.12), (1.6, 1.15), -1, -0.22)
    dots = [sphere(0.105, (-0.38 + dx, -0.42, -0.12), seg=24, rings=12) for dx in (-0.36, 0.0, 0.36)]
    parts = [(back, 0.8), (back_tail, 1.3), (front, 1.0), (front_tail, 1.3)] + [(d, 5.0) for d in dots]
    write("bubbles", sample(parts, COUNT))


# ─────────────────────────── Podium ───────────────────────────
def build_podium():
    reset()
    base = smooth(box((1.5, 1.0, 0.12), (0, 0, 0.06)), bevel=0.03)
    column = box((0.95, 0.55, 1.9), (0, 0.05, 1.07))
    column.modifiers.new("taper", "SIMPLE_DEFORM").deform_method = "TAPER"
    column.modifiers["taper"].factor = -0.35
    column.modifiers["taper"].deform_axis = "Z"
    top = smooth(box((1.35, 0.85, 0.09), (0, -0.02, 2.1), rot=(math.radians(-16), 0, 0)), bevel=0.02)
    lip = box((1.35, 0.05, 0.12), (0, -0.44, 2.0), rot=(math.radians(-16), 0, 0))
    stem = cyl(0.018, 0.75, (0.32, 0.18, 2.45), verts=12, rot=(math.radians(18), 0, 0))
    mic = sphere(0.075, (0.32, 0.065, 2.82), seg=20, rings=10)
    plate = smooth(cyl(0.3, 0.03, (0, -0.3, 1.3), rot=(math.radians(90), 0, 0)), bevel=0.01)
    parts = [(base, 0.9), (column, 0.75), (top, 1.3), (lip, 1.6), (stem, 9.0), (mic, 9.0), (plate, 2.2)]
    write("podium", sample(parts, COUNT))


build_mic()
build_bubbles()
build_podium()
print("[points] done")
