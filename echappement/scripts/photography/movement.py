"""
A movement for the macro photographs: bridges with polished bevels and Geneva stripes, gilt
wheels, jewels in gold settings, screws and a balance with its spring. It lies on the XY plane,
bridges up; one unit is 10 mm. The live 3D watch has a simpler one that suits its size on screen.
"""
import math
import random

import bmesh
import bpy
from mathutils import Vector

from studio import _principled

TAU = math.pi * 2


# ------------------------------------------------------------------ finishes

def _new(name, colour, rough, metal=1.0):
    m = bpy.data.materials.new(name)
    nt, p = _principled(m)
    p.inputs["Base Color"].default_value = (*colour, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    return m, nt, p


def _node(nt, kind, **values):
    n = nt.nodes.new(kind)
    for k, v in values.items():
        if hasattr(n, k):
            setattr(n, k, v)
        else:
            n.inputs[k].default_value = v
    return n


def _math(nt, op, a, b=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def _flat_only(nt, height):
    """The pattern belongs to the flat top; bevels and flanks stay polished."""
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    local = _node(nt, "ShaderNodeVectorTransform", vector_type="NORMAL", convert_from="WORLD", convert_to="OBJECT")
    nt.links.new(geo.outputs["True Normal"], local.inputs[0])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(local.outputs[0], sep.inputs[0])
    flat = _math(nt, "GREATER_THAN", _math(nt, "ABSOLUTE", sep.outputs[2]), 0.985)
    return _math(nt, "MULTIPLY", height, flat), flat


def _finish(nt, p, height, flat, strength, distance, rough_flat, rough_edge):
    bump = _node(nt, "ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = distance
    nt.links.new(height, bump.inputs["Height"])
    nt.links.new(bump.outputs[0], p.inputs["Normal"])
    mix = _math(nt, "ADD", _math(nt, "MULTIPLY", flat, rough_flat - rough_edge), rough_edge)
    nt.links.new(mix, p.inputs["Roughness"])


def striped(name, colour, angle=0.0, pitch=0.17):
    """Côtes de Genève: shallow parallel arcs, each with its own fine grain."""
    m, nt, p = _new(name, colour, 0.25)
    pos = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    rot = _node(nt, "ShaderNodeVectorRotate", rotation_type="Z_AXIS")
    rot.inputs["Angle"].default_value = math.radians(angle)
    nt.links.new(pos, rot.inputs["Vector"])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(rot.outputs[0], sep.inputs[0])
    saw = _math(nt, "FRACT", _math(nt, "DIVIDE", sep.outputs[0], pitch))
    arc = _math(nt, "POWER", saw, 1.6)
    stretch = _node(nt, "ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (18, 160, 1)
    nt.links.new(rot.outputs[0], stretch.inputs["Vector"])
    grain = _node(nt, "ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 1.6
    grain.inputs["Detail"].default_value = 4
    nt.links.new(stretch.outputs[0], grain.inputs["Vector"])
    height = _math(nt, "ADD", arc, _math(nt, "MULTIPLY", grain.outputs[0], 0.22))
    height, flat = _flat_only(nt, height)
    _finish(nt, p, height, flat, 0.55, 0.02, 0.27, 0.09)
    return m


def turned(name, colour, centre=(0, 0), rings=70, rough=0.24, swirl=0.0, strength=0.35):
    """Circular graining, or snailing when it swirls."""
    m, nt, p = _new(name, colour, rough)
    coord = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(coord, sep.inputs[0])
    x = _math(nt, "SUBTRACT", sep.outputs[0], centre[0])
    y = _math(nt, "SUBTRACT", sep.outputs[1], centre[1])
    r = _math(nt, "SQRT", _math(nt, "ADD", _math(nt, "MULTIPLY", x, x), _math(nt, "MULTIPLY", y, y)))
    a = _math(nt, "ARCTAN2", y, x)
    ring = _math(nt, "ADD", _math(nt, "MULTIPLY", r, rings), _math(nt, "MULTIPLY", a, swirl))
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(ring, comb.inputs[0])
    nt.links.new(_math(nt, "MULTIPLY", a, 0.7), comb.inputs[1])
    noise = _node(nt, "ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 1
    noise.inputs["Detail"].default_value = 3
    nt.links.new(comb.outputs[0], noise.inputs["Vector"])
    height, flat = _flat_only(nt, noise.outputs[0])
    _finish(nt, p, height, flat, strength, 0.006, rough, 0.1)
    return m


def perlage(name, colour, pitch=0.13):
    """Small overlapping polished circles on the main plate."""
    m, nt, p = _new(name, colour, 0.34)
    pos = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    cell = _node(nt, "ShaderNodeTexVoronoi", voronoi_dimensions="2D")
    cell.inputs["Scale"].default_value = 1 / pitch
    cell.inputs["Randomness"].default_value = 0.08
    nt.links.new(pos, cell.inputs["Vector"])
    d = cell.outputs["Distance"]
    rings = _math(nt, "SINE", _math(nt, "MULTIPLY", d, 60))
    height = _math(nt, "ADD", _math(nt, "MULTIPLY", d, 0.9), _math(nt, "MULTIPLY", rings, 0.05))
    height, flat = _flat_only(nt, height)
    _finish(nt, p, height, flat, 0.5, 0.02, 0.3, 0.14)
    return m


def finishes(tone=(0.30, 0.295, 0.285)):
    ruby, _, rp = _new("jewel", (0.62, 0.012, 0.07), 0.03, 0)
    rp.inputs["Transmission Weight"].default_value = 0.92
    rp.inputs["IOR"].default_value = 1.76
    return {
        "bridge": striped("m-bridge", tone, 24),
        "cock": striped("m-cock", tone, -38),
        "plate": perlage("m-plate", (0.36, 0.33, 0.28)),
        "gilt": turned("m-gilt", (0.78, 0.48, 0.18), rings=60, rough=0.2),
        "gold": _new("m-gold", (0.88, 0.58, 0.24), 0.1)[0],
        "steel": _new("m-steel", (0.56, 0.56, 0.57), 0.12)[0],
        "dark": _new("m-dark", (0.10, 0.10, 0.105), 0.2)[0],
        "snail": turned("m-snail", (0.50, 0.50, 0.50), rings=36, rough=0.2, swirl=2.2, strength=0.6),
        "blued": _new("m-blued", (0.03, 0.09, 0.34), 0.12)[0],
        "spring": _new("m-spring", (0.06, 0.12, 0.34), 0.16)[0],
        "ruby": ruby,
        "case": _new("m-case", (0.42, 0.42, 0.425), 0.13)[0],
    }


# ------------------------------------------------------------------ shapes

def _link(obj, mat):
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def cut(outline, z, height, mat, holes=(), bevel=0.014, smooth=True, resolution=10, segments=2):
    """A plate cut to an outline: straight flanks, bevelled edges, holes where given."""
    c = bpy.data.curves.new("cut", "CURVE")
    c.dimensions = "2D"
    c.fill_mode = "BOTH"
    c.extrude = max(0.001, height / 2 - bevel)
    c.bevel_depth = bevel
    c.bevel_resolution = segments
    c.offset = -bevel
    c.resolution_u = resolution
    for pts, rounded in [(outline, smooth), *[(h, False) for h in holes]]:
        if rounded:
            s = c.splines.new("BEZIER")
            s.bezier_points.add(len(pts) - 1)
            for bp, (x, y) in zip(s.bezier_points, pts):
                bp.co = (x, y, 0)
                bp.handle_left_type = bp.handle_right_type = "AUTO"
        else:
            s = c.splines.new("POLY")
            s.points.add(len(pts) - 1)
            for sp, (x, y) in zip(s.points, pts):
                sp.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new("cut", c)
    o.location.z = z + height / 2
    return _link(o, mat)


def circle(x, y, r, n=72):
    return [(x + r * math.cos(i / n * TAU), y + r * math.sin(i / n * TAU)) for i in range(n)]


def lathe(profile, at, mat, steps=96):
    """Turns a profile of (radius, height) points."""
    mesh = bpy.data.meshes.new("lathe")
    bm = bmesh.new()
    rings = []
    for i in range(steps):
        t = i / steps * TAU
        rings.append([bm.verts.new((r * math.cos(t), r * math.sin(t), h)) for r, h in profile])
    for i in range(steps):
        a, b = rings[i], rings[(i + 1) % steps]
        for j in range(len(profile) - 1):
            if profile[j][0] < 1e-6 and profile[j + 1][0] < 1e-6:
                continue
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.shade_smooth()
    o = bpy.data.objects.new("lathe", mesh)
    o.location = at
    _link(o, mat)
    mesh.set_sharp_from_angle(angle=math.radians(32))
    return o


def gear(x, y, r, teeth, z, height, mat, spokes=5, rim=0.13, hub=0.2, turn=0.0, depth=0.075):
    pts = []
    for i in range(teeth):
        a = (i / teeth) * TAU + turn
        w = TAU / teeth
        root = r * (1 - depth)
        for f, rr in ((-0.30, root), (-0.21, r * 0.975), (-0.10, r), (0.10, r), (0.21, r * 0.975), (0.30, root)):
            pts.append((rr * math.cos(a + f * w), rr * math.sin(a + f * w)))
    holes = []
    if spokes:
        outer, inner = r * (1 - depth - rim), r * hub
        for k in range(spokes):
            a0 = (k / spokes) * TAU + turn
            arm_o, arm_i = 0.10 * r / outer, 0.085 * r / inner
            span = TAU / spokes
            hole = [(outer * math.cos(a0 + arm_o + (span - 2 * arm_o) * i / 14), outer * math.sin(a0 + arm_o + (span - 2 * arm_o) * i / 14)) for i in range(15)]
            hole += [(inner * math.cos(a0 + span - arm_i - (span - 2 * arm_i) * i / 7), inner * math.sin(a0 + span - arm_i - (span - 2 * arm_i) * i / 7)) for i in range(8)]
            holes.append(hole[::-1])
    o = cut(pts, z, height, mat, holes, bevel=0.0045, smooth=False)
    o.location.x, o.location.y = x, y
    return o


def jewel(x, y, z, r, f):
    """A ruby bearing in its gold setting, set into the bridge."""
    lathe([(r * 1.0, -0.03), (r * 1.0, 0.004), (r * 1.06, 0.012), (r * 1.36, 0.012), (r * 1.46, 0.004), (r * 1.46, -0.02)], (x, y, z), f["gold"], 72)
    lathe([(0, -0.035), (r * 1.02, -0.035)], (x, y, z), f["gold"], 48)
    lathe([(r * 0.16, -0.03), (r * 0.17, -0.006), (r * 0.34, 0.001), (r * 0.52, 0.012), (r * 0.74, 0.018), (r * 0.93, 0.012), (r * 0.99, 0.0), (r * 0.99, -0.03), (r * 0.16, -0.03)], (x, y, z), f["ruby"], 72)
    lathe([(0, 0.004), (r * 0.10, 0.002), (r * 0.12, -0.006), (r * 0.12, -0.034)], (x, y, z), f["steel"], 24)


def screw(x, y, z, r, mat, f, turn=None):
    """A slotted screw in a polished countersink."""
    turn = random.uniform(0, math.pi) if turn is None else turn
    lathe([(r * 1.32, 0.0015), (r * 1.14, 0.0015), (r * 1.06, -0.012), (r * 1.06, -0.03)], (x, y, z), f["steel"], 48)
    lathe([(0, -0.004), (r * 0.98, -0.004), (r * 0.98, -0.03)], (x, y, z), mat, 48)
    gap = 0.17
    for side in (0, math.pi):
        a = math.asin(gap)
        half = [(r * math.cos(a + (math.pi - 2 * a) * i / 28), r * math.sin(a + (math.pi - 2 * a) * i / 28)) for i in range(29)]
        o = cut(half, z - 0.006, 0.026, mat, bevel=0.0055, smooth=False, segments=3)
        o.location.x, o.location.y = x, y
        o.rotation_euler.z = turn + side


def spiral(x, y, z, r0, r1, turns, mat, height=0.022, thick=0.0022):
    c = bpy.data.curves.new("spring", "CURVE")
    c.dimensions = "3D"
    c.extrude = height / 2
    c.bevel_depth = thick
    c.bevel_resolution = 1
    n = int(turns * 40)
    s = c.splines.new("POLY")
    s.points.add(n)
    for i in range(n + 1):
        t = i / n
        a = t * turns * TAU
        r = r0 + (r1 - r0) * t
        s.points[i].co = (r * math.cos(a), r * math.sin(a), 0, 1)
        s.points[i].tilt = 0
    o = bpy.data.objects.new("spring", c)
    o.location = (x, y, z)
    c.twist_mode = "Z_UP"
    return _link(o, mat)


def balance(x, y, z, r, f, turn=0.4):
    ring = lathe([(r * 0.86, -0.02), (r * 0.87, 0.018), (r * 0.985, 0.018), (r, 0.006), (r, -0.02), (r * 0.86, -0.02)], (x, y, z), f["gold"], 160)
    for k in range(3):
        a = turn + k / 3 * TAU
        arm = [(0.02, -r * 0.05), (r * 0.55, -r * 0.032), (r * 0.9, -r * 0.055), (r * 0.9, r * 0.055), (r * 0.55, r * 0.032), (0.02, r * 0.05)]
        o = cut(arm, z - 0.012, 0.024, f["gold"], bevel=0.005, smooth=False)
        o.location.x, o.location.y = x, y
        o.rotation_euler.z = a
    for k in range(12):
        a = turn + (k + 0.5) / 12 * TAU
        s = lathe([(0, 0.034), (r * 0.04, 0.034), (r * 0.052, 0.028), (r * 0.052, 0.006), (r * 0.026, 0.006), (r * 0.026, -0.01)], (x + (r * 0.985) * math.cos(a), y + (r * 0.985) * math.sin(a), z), f["steel"], 24)
        s.rotation_euler = (0, math.pi / 2, a)
    lathe([(0, 0.05), (r * 0.10, 0.05), (r * 0.12, 0.04), (r * 0.12, -0.02), (r * 0.2, -0.03)], (x, y, z), f["steel"], 48)
    spiral(x, y, z + 0.05, r * 0.14, r * 0.64, 11, f["spring"])
    return ring


def _mark(part):
    for o in bpy.data.objects:
        if o.type in ("MESH", "CURVE") and "stage" not in o:
            o["stage"] = part


def build(tone=(0.30, 0.295, 0.285)):
    """Every object carries a "stage" property: plate, case, wheel-n, bridges, winding, balance."""
    random.seed(4)
    _mark("other")
    f = finishes(tone)
    lathe([(0, 0), (1.52, 0), (1.54, -0.02), (1.54, -0.1), (1.52, -0.12), (0, -0.12)], (0, 0, 0), f["plate"], 160)
    _mark("plate")
    lathe([(1.56, -0.3), (1.56, 0.16), (1.6, 0.2), (1.66, 0.2), (1.68, 0.3), (1.74, 0.36), (1.95, 0.4), (2.05, 0.36), (2.1, 0.24), (2.1, -0.4)], (0, 0, 0), f["case"], 200)
    _mark("case")

    # The train, under the bridges.
    gear(0.02, 0.0, 0.56, 80, 0.10, 0.035, f["gilt"], spokes=5, turn=0.2)
    gear(0.02, 0.0, 0.11, 12, 0.13, 0.12, f["steel"], spokes=0, depth=0.2)
    _mark("wheel-1")
    gear(0.70, 0.26, 0.42, 66, 0.17, 0.03, f["gilt"], spokes=5, turn=0.5)
    gear(0.70, 0.26, 0.085, 10, 0.06, 0.13, f["steel"], spokes=0, depth=0.2)
    _mark("wheel-2")
    gear(0.60, -0.52, 0.38, 60, 0.12, 0.03, f["gilt"], spokes=4, turn=0.1)
    gear(0.60, -0.52, 0.075, 10, 0.14, 0.12, f["steel"], spokes=0, depth=0.2)
    _mark("wheel-3")
    gear(0.12, -0.92, 0.2, 15, 0.14, 0.025, f["steel"], spokes=4, depth=0.24, rim=0.1)
    _mark("wheel-4")

    # Bridges. Each one ends where a pivot needs holding.
    top = 0.30
    barrel = [(-1.42, 0.12), (-1.36, 0.62), (-0.98, 1.08), (-0.42, 1.36), (0.22, 1.42), (0.58, 1.26), (0.50, 0.94), (0.20, 0.70), (0.02, 0.44), (-0.10, 0.26), (-0.46, 0.13), (-0.92, 0.08)]
    cut(barrel, top - 0.1, 0.13, f["bridge"], bevel=0.02)
    centre = [(-0.16, 0.02), (-0.06, 0.17), (0.12, 0.17), (0.34, 0.10), (0.62, 0.12), (0.92, 0.36), (1.12, 0.66), (1.32, 0.62), (1.40, 0.34), (1.24, 0.10), (0.92, -0.02), (0.60, -0.08), (0.30, -0.10), (0.10, -0.17), (-0.08, -0.15)]
    cut(centre, top - 0.06, 0.1, f["bridge"], bevel=0.02)
    fourth = [(0.46, -0.44), (0.54, -0.34), (0.70, -0.36), (0.92, -0.42), (1.18, -0.34), (1.38, -0.40), (1.36, -0.72), (1.12, -0.92), (0.92, -0.78), (0.74, -0.66), (0.54, -0.66), (0.44, -0.56)]
    cut(fourth, top - 0.09, 0.1, f["cock"], bevel=0.02)
    escape = [(0.02, -0.86), (0.10, -0.80), (0.22, -0.84), (0.30, -1.02), (0.52, -1.16), (0.62, -1.34), (0.34, -1.44), (0.10, -1.34), (0.06, -1.10), (0.00, -0.98)]
    cut(escape, top - 0.09, 0.08, f["cock"], bevel=0.016)

    _mark("bridges")

    # Barrel: ratchet and crown wheels on top of their bridge.
    gear(-0.62, 0.66, 0.44, 54, top + 0.032, 0.035, f["snail"], spokes=0, depth=0.06)
    lathe([(0, 0.05), (0.13, 0.05), (0.15, 0.04), (0.15, 0)], (-0.62, 0.66, top + 0.06), f["steel"], 64)
    screw(-0.62, 0.66, top + 0.112, 0.10, f["steel"], f, 0.6)
    gear(0.10, 1.04, 0.24, 30, top + 0.032, 0.035, f["snail"], spokes=0, depth=0.1)
    screw(0.10, 1.04, top + 0.07, 0.085, f["steel"], f, 1.3)

    _mark("winding")

    # Balance, spring and cock.
    balance(-0.64, -0.62, 0.17, 0.5, f)
    _mark("balance")
    cock = [(-0.74, -0.56), (-0.66, -0.50), (-0.55, -0.55), (-0.54, -0.68), (-0.66, -0.80), (-0.84, -0.98), (-0.86, -1.20), (-1.06, -1.16), (-1.26, -0.94), (-1.36, -0.70), (-1.20, -0.64), (-0.98, -0.72), (-0.84, -0.66)]
    cut(cock, top - 0.02, 0.09, f["cock"], bevel=0.018)

    z = top + 0.032
    jewel(0.02, 0.0, top + 0.042, 0.075, f)
    jewel(0.70, 0.26, top + 0.042, 0.05, f)
    jewel(0.58, -0.52, top + 0.012, 0.05, f)
    jewel(0.13, -0.92, top - 0.008, 0.04, f)
    jewel(-0.65, -0.63, top + 0.072, 0.055, f)
    for x, y, h, r in ((-1.18, 0.34, z, 0.062), (-0.30, 1.22, z, 0.062), (-0.12, 0.42, z, 0.05), (1.22, 0.42, top + 0.042, 0.06), (1.20, -0.56, top + 0.012, 0.06), (0.36, -1.28, top - 0.008, 0.05), (-1.10, -0.88, top + 0.072, 0.058)):
        screw(x, y, h, r, f["blued"], f)
    _mark("bridges")
    return f
