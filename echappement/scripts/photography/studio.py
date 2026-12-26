"""
A small photo studio for the site's own watches, in Blender (Cycles).

One unit is 10 mm. The watch arrives from export-watches.mjs with its dial facing -Y and
12 o'clock at +Z. Materials are rebuilt by name: metal with a brushed grain, sapphire with a
coating, and softly rounded edges that catch the light.
"""
import math
import os

import bpy
from mathutils import Euler, Matrix, Vector


def reset(width, height, samples=96, transparent=False, look="AgX - Medium High Contrast", exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 8
    s.cycles.glossy_bounces = 5
    s.cycles.transparent_max_bounces = 12
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y = width, height
    s.render.film_transparent = transparent
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    s.render.image_settings.color_depth = "16"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = look
    s.view_settings.exposure = exposure
    world = bpy.data.worlds.new("world")
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
    return s


# ------------------------------------------------------------------ materials

STEEL = (0.60, 0.605, 0.61, 1)
METALS = {  # measured-ish base colours, linear
    "steel": STEEL,
    "whiteGold": (0.63, 0.61, 0.57, 1),
    "platinum": (0.65, 0.645, 0.63, 1),
    "titanium": (0.34, 0.335, 0.33, 1),
    "yellowGold": (0.86, 0.56, 0.22, 1),
    "roseGold": (0.80, 0.53, 0.39, 1),
    "bronze": (0.46, 0.25, 0.10, 1),
}


def _principled(mat):
    mat.use_nodes = True
    nt = mat.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    return nt, p


def _round_edges(nt, p, radius, grain=None):
    bevel = nt.nodes.new("ShaderNodeBevel")
    bevel.samples = 4
    bevel.inputs["Radius"].default_value = radius
    if grain:
        scale, strength = grain
        coord = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = scale
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 1.0
        noise.inputs["Detail"].default_value = 3.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = strength
        bump.inputs["Distance"].default_value = 0.002
        nt.links.new(coord.outputs["Object"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"] if "Fac" in noise.outputs else noise.outputs[0], bump.inputs["Height"])
        nt.links.new(bevel.outputs["Normal"], bump.inputs["Normal"])
        nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    else:
        nt.links.new(bevel.outputs["Normal"], p.inputs["Normal"])


def _smudges(nt, p, base, amount):
    """Roughness that varies a little across a surface, as handled metal does."""
    coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 2.2
    noise.inputs["Detail"].default_value = 6
    ramp = nt.nodes.new("ShaderNodeMapRange")
    ramp.inputs["To Min"].default_value = base
    ramp.inputs["To Max"].default_value = base + amount
    nt.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs[0], ramp.inputs["Value"])
    nt.links.new(ramp.outputs[0], p.inputs["Roughness"])


def _crystal(mat, show=0.4, blend=0.18, rough=0.015):
    """Coated sapphire: clear from the front, a thin reflection towards the edge."""
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    clear.inputs[0].default_value = (0.985, 0.99, 1, 1)
    gloss = nt.nodes.new("ShaderNodeBsdfGlossy")
    gloss.inputs["Roughness"].default_value = rough
    fresnel = nt.nodes.new("ShaderNodeLayerWeight")
    fresnel.inputs["Blend"].default_value = blend
    scale = nt.nodes.new("ShaderNodeMath")
    scale.operation = "MULTIPLY"
    scale.inputs[1].default_value = show
    nt.links.new(fresnel.outputs["Fresnel"], scale.inputs[0])
    nt.links.new(scale.outputs[0], mix.inputs[0])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(gloss.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])


def dress(metal="steel", accent=None, dial_rough=0.32, dial_metal=0.0, hand_rough=0.16, grain=1.0, glass=None):
    """Gives every material of the loaded watch its photographic version."""
    body = METALS[metal]
    second = METALS[accent] if accent else body
    for mat in bpy.data.materials:
        kind = mat.name.split(".")[0]
        if kind == "crystal":
            _crystal(mat, **(glass or {}))
            continue
        nt, p = _principled(mat)
        if kind in ("polished", "accent", "linkCenter", "brushed", "steelPart"):
            colour = second if kind in ("accent",) else body
            if kind == "linkCenter" and accent:
                colour = second
            if kind == "steelPart":
                colour = STEEL
            p.inputs["Base Color"].default_value = colour
            p.inputs["Metallic"].default_value = 1
            p.inputs["Coat Weight"].default_value = 0
            if kind == "brushed":
                p.inputs["Roughness"].default_value = 0.3
                p.inputs["Anisotropic"].default_value = 0.55
                _round_edges(nt, p, 0.018, ((6, 6, 260), 0.5 * grain))
            else:
                _smudges(nt, p, 0.07, 0.07)
                _round_edges(nt, p, 0.016)
        elif kind in ("hand", "handAccent"):
            p.inputs["Metallic"].default_value = 1
            p.inputs["Roughness"].default_value = hand_rough
            _round_edges(nt, p, 0.008)
        elif kind == "dial":
            p.inputs["Roughness"].default_value = dial_rough
            p.inputs["Metallic"].default_value = dial_metal
            p.inputs["Specular IOR Level"].default_value = 0.18
        elif kind == "insert":
            p.inputs["Roughness"].default_value = 0.14
            p.inputs["Metallic"].default_value = 0
        elif kind in ("gilt", "blued"):
            p.inputs["Metallic"].default_value = 1
            _smudges(nt, p, 0.16, 0.08)
            _round_edges(nt, p, 0.008)
        elif kind == "ruby":
            p.inputs["Base Color"].default_value = (0.42, 0.004, 0.03, 1)
            p.inputs["Roughness"].default_value = 0.05
            p.inputs["Transmission Weight"].default_value = 0.55
            p.inputs["IOR"].default_value = 1.76
        elif kind in ("plate", "bridge"):
            p.inputs["Metallic"].default_value = 1
            p.inputs["Roughness"].default_value = 0.28
            _round_edges(nt, p, 0.014)
        elif kind == "strap":
            p.inputs["Roughness"].default_value = 0.5
            p.inputs["Metallic"].default_value = 0
            p.inputs["Coat Weight"].default_value = 0.12
            p.inputs["Coat Roughness"].default_value = 0.35
            _round_edges(nt, p, 0.03)


# ------------------------------------------------------------------ objects

def load(path, name="watch"):
    """Imports a watch under one empty, so it can be posed as a single thing."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
    for o in new:
        if o.type == "MESH":
            for poly in o.data.polygons:
                poly.use_smooth = True
    return root


def pose(root, at=(0, 0, 0), turn=(0, 0, 0), scale=1.0):
    root.rotation_euler = Euler([math.radians(a) for a in turn], "XYZ")
    root.location = at
    root.scale = (scale,) * 3
    bpy.context.view_layer.update()


def bounds(root):
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for o in root.children_recursive:
        if o.type == "MESH":
            for c in o.bound_box:
                w = o.matrix_world @ Vector(c)
                lo, hi = Vector(map(min, lo, w)), Vector(map(max, hi, w))
    return lo, hi


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def softbox(at, target, size, power, colour=(1, 1, 1), spread=180, camera=False):
    data = bpy.data.lights.new("softbox", "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = size
    data.energy = power
    data.color = colour
    data.spread = math.radians(spread)
    o = bpy.data.objects.new("softbox", data)
    o.location = at
    bpy.context.collection.objects.link(o)
    look_at(o, target)
    o.visible_camera = camera
    return o


def card(at, target, size, value=0.0, emit=0.0):
    """A black or white card beside the watch: what polished metal reflects gives it its shape."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=at)
    o = bpy.context.object
    o.scale = (size[0], size[1], 1)
    look_at(o, target)
    m = bpy.data.materials.new("card")
    nt, p = _principled(m)
    p.inputs["Base Color"].default_value = (value, value, value, 1)
    p.inputs["Roughness"].default_value = 1
    if emit:
        p.inputs["Emission Color"].default_value = (value, value, value, 1)
        p.inputs["Emission Strength"].default_value = emit
    o.data.materials.append(m)
    o.visible_camera = False
    return o


def room(path, strength=0.3, turn=0.0):
    """An HDRI as the room around the set, seen only in reflections."""
    nt = bpy.context.scene.world.node_tree
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(path)
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Rotation"].default_value[2] = math.radians(turn)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    bg = nt.nodes["Background"]
    nt.links.new(coord.outputs["Generated"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    path_node = nt.nodes.new("ShaderNodeLightPath")
    dark = nt.nodes.new("ShaderNodeBackground")
    dark.inputs[0].default_value = (0, 0, 0, 1)
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = next(n for n in nt.nodes if n.type == "OUTPUT_WORLD")
    nt.links.new(path_node.outputs["Is Camera Ray"], mix.inputs[0])
    nt.links.new(bg.outputs[0], mix.inputs[1])
    nt.links.new(dark.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])


def camera(at, target, lens=85, focus=None, aperture=0.0, shift=(0, 0), roll=0.0):
    """`aperture` is the lens opening in units (10 mm); 0 keeps everything sharp."""
    data = bpy.data.cameras.new("camera")
    data.lens = lens
    data.shift_x, data.shift_y = shift
    data.clip_end = 500
    o = bpy.data.objects.new("camera", data)
    o.location = at
    bpy.context.collection.objects.link(o)
    look_at(o, target)
    if roll:
        o.rotation_euler = (o.rotation_euler.to_matrix() @ Matrix.Rotation(math.radians(roll), 3, "Z")).to_euler()
    if aperture:
        data.dof.use_dof = True
        data.dof.focus_distance = (Vector(focus or target) - o.location).dot(o.matrix_basis.to_3x3() @ Vector((0, 0, -1)))
        data.dof.aperture_fstop = (lens / 1000) / (2 * aperture)
        data.dof.aperture_blades = 9
    bpy.context.scene.camera = o
    return o


def shoot(path):
    bpy.context.scene.render.filepath = os.path.abspath(path)
    bpy.ops.render.render(write_still=True)


# ------------------------------------------------------------------ set pieces

def lie(root, at=(0, 0, 0), roll=0, tip=0, turn=0):
    """Poses a watch the way a hand would: `roll` on its dial, `tip` back, then `turn` on the table."""
    root.rotation_mode = "YXZ"
    root.rotation_euler = [math.radians(a) for a in (tip, roll, turn)]
    root.location = at
    bpy.context.view_layer.update()


def stone(path, scale, turn=(0, 0, 0), at=(0, 0, 0), value=0.16, saturation=0.35, grain=0.35):
    """A scanned rock (Poly Haven, CC0), darkened to slate, with finer grain than the scan holds."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    rock = next(o for o in bpy.data.objects if o not in before and o.type == "MESH")
    rock.parent = None
    rock.scale = (scale,) * 3
    rock.rotation_mode = "XYZ"
    rock.rotation_euler = [math.radians(a) for a in turn]
    rock.location = at
    for mat in rock.data.materials:
        nt, p = _principled(mat)
        link = p.inputs["Base Color"].links[0]
        tone = nt.nodes.new("ShaderNodeHueSaturation")
        tone.inputs["Saturation"].default_value = saturation
        tone.inputs["Value"].default_value = value
        nt.links.new(link.from_socket, tone.inputs["Color"])
        nt.links.new(tone.outputs[0], p.inputs["Base Color"])
        for l in list(p.inputs["Metallic"].links):
            nt.links.remove(l)
        p.inputs["Metallic"].default_value = 0
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 9
        noise.inputs["Detail"].default_value = 9
        noise.inputs["Roughness"].default_value = 0.72
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.12
        nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
        nt.links.new(noise.outputs[0], bump.inputs["Height"])
        if p.inputs["Normal"].links:
            nt.links.new(p.inputs["Normal"].links[0].from_socket, bump.inputs["Normal"])
        nt.links.new(bump.outputs[0], p.inputs["Normal"])
    bpy.context.view_layer.update()
    return rock


def rest(rock, root, sink=0.04):
    """Raises the rock until the watch lies on it."""
    from mathutils.bvhtree import BVHTree

    dg = bpy.context.evaluated_depsgraph_get()
    tree = BVHTree.FromObject(rock, dg)
    inv = rock.matrix_world.inverted()
    down = (inv.to_3x3() @ Vector((0, 0, -1))).normalized()
    gap = 1e9
    for o in root.children_recursive:
        if o.type != "MESH":
            continue
        step = max(1, len(o.data.vertices) // 600)
        for v in list(o.data.vertices)[::step]:
            w = o.matrix_world @ v.co
            hit = tree.ray_cast(inv @ (w + Vector((0, 0, 60))), down)[0]
            if hit is not None:
                gap = min(gap, w.z - (rock.matrix_world @ hit).z)
    if gap < 1e8:
        rock.location.z += gap + sink
        bpy.context.view_layer.update()
    return gap


def backdrop(at, size, streaks, base=0.0):
    """A dark wall far behind the set with soft shafts of light: (angle, offset, width, strength)."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=at, rotation=(math.radians(90), 0, 0))
    o = bpy.context.object
    o.scale = (size[0], size[1], 1)
    m = bpy.data.materials.new("backdrop")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs[0].default_value = (1, 0.93, 0.85, 1)
    coord = nt.nodes.new("ShaderNodeTexCoord")
    total = nt.nodes.new("ShaderNodeValue")
    total.outputs[0].default_value = base
    level = total.outputs[0]
    for angle, offset, width, strength in streaks:
        rot = nt.nodes.new("ShaderNodeVectorRotate")
        rot.rotation_type = "Z_AXIS"
        rot.inputs["Center"].default_value = (0.5, 0.5, 0)
        rot.inputs["Angle"].default_value = math.radians(angle)
        nt.links.new(coord.outputs["Generated"], rot.inputs["Vector"])
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(rot.outputs[0], sep.inputs[0])
        dist = nt.nodes.new("ShaderNodeMath")
        dist.operation = "SUBTRACT"
        dist.inputs[1].default_value = 0.5 + offset
        nt.links.new(sep.outputs[0], dist.inputs[0])
        square = nt.nodes.new("ShaderNodeMath")
        square.operation = "MULTIPLY"
        nt.links.new(dist.outputs[0], square.inputs[0])
        nt.links.new(dist.outputs[0], square.inputs[1])
        neg = nt.nodes.new("ShaderNodeMath")
        neg.operation = "MULTIPLY"
        neg.inputs[1].default_value = -1 / (2 * width * width)
        nt.links.new(square.outputs[0], neg.inputs[0])
        exp = nt.nodes.new("ShaderNodeMath")
        exp.operation = "EXPONENT"
        nt.links.new(neg.outputs[0], exp.inputs[0])
        gain = nt.nodes.new("ShaderNodeMath")
        gain.operation = "MULTIPLY_ADD"
        gain.inputs[1].default_value = strength
        nt.links.new(exp.outputs[0], gain.inputs[0])
        nt.links.new(level, gain.inputs[2])
        level = gain.outputs[0]
    nt.links.new(level, emit.inputs["Strength"])
    nt.links.new(emit.outputs[0], out.inputs[0])
    o.data.materials.append(m)
    o.visible_diffuse = o.visible_glossy = False
    return o
