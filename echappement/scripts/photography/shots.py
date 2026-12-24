"""
Step 2 of the photographs: one named shot per call. See README.md.

    python shots.py hero-wide --glb=/tmp/watches --assets=/tmp/assets --out=/tmp/shots [--scale=0.4 --samples=24]
"""
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio import *  # noqa: E402,F403

ARGS = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--"))
NAME = next(a for a in sys.argv[1:] if not a.startswith("--"))
GLB, ASSETS, OUT = ARGS["glb"], ARGS["assets"], ARGS["out"]
SCALE, SAMPLES = float(ARGS.get("scale", 1)), int(ARGS.get("samples", 160))
WARM, SOFT = (1, 0.92, 0.84), (1, 0.95, 0.88)


def start(width, height, **options):
    reset(round(width * SCALE), round(height * SCALE), SAMPLES, **options)


def asset(name):
    return os.path.join(ASSETS, name)


def watch(slug, **finish):
    root = load(os.path.join(GLB, f"{slug}.glb"))
    dress(**finish)
    return root


# ------------------------------------------------------------------ the opening: a diver on dark slate

def hero(width, height, cam, target, lens, focus_shift=0.0):
    start(width, height)
    w = watch("rolex-submariner-date-126610ln", metal="steel")
    lie(w, (1.9, 0, 0), roll=30, tip=-16, turn=-32)
    rock = stone(asset("boulder/boulder.gltf"), 34, (0, -20, 200), (4, 4, -30), value=0.12)
    rest(rock, w, 0.12)
    backdrop((0, 45, 4), (120, 75), [(-38, 0.04, 0.045, 0.045), (-34, 0.14, 0.03, 0.02)], 0.0035)
    room(asset("room.hdr"), 0.06)
    softbox((-10, -9, 9), (3, 0, 0), (5, 9), 750, SOFT)
    softbox((15, 7, 9), (3, 0, 0), (3, 10), 3000, WARM)
    softbox((16, 10, 3.5), (2, 0, -4), (6, 3), 5200, (1, 0.9, 0.8))
    softbox((2, -3, 15), (3, 0, 0), (9, 2), 220)
    camera(cam, target, lens=lens, focus=(1.3 + focus_shift, -0.9, 0), aperture=0.2)


# ------------------------------------------------------------------ the craft: a movement, very close

def craft(width, height, cam, target, lens, focus, aperture=0.05, exposure=0.15):
    import movement

    start(width, height, exposure=exposure)
    movement.build()
    room(asset("room.hdr"), 0.05)
    softbox((-3.6, 4.2, 3.0), (-0.3, 0.3, 0.3), (5, 2.4), 62, SOFT)
    softbox((3.4, 3.6, 2.0), (0.2, 0, 0.3), (3, 1), 44, WARM)
    softbox((-3.0, -3.4, 3.0), (0, 0, 0.3), (3, 1.2), 16, WARM)
    camera(cam, target, lens=lens, focus=focus, aperture=aperture)


# ------------------------------------------------------------------ the journal: one detail of a watch

def detail(slug, cam, target, lens, focus, aperture=0.12):
    start(1500, 1100)
    w = watch(slug, **FINISH[slug])
    lie(w, (0, 0, 0))
    room(asset("room.hdr"), 0.10)
    softbox((-9, -7, 8), (0, 0, 0), (3, 9), 900, SOFT)
    softbox((9, -4, 7), (0, 0, 0), (3, 8), 900, WARM)
    softbox((0, 3, 12), (0, 0, 0), (9, 2), 500)
    camera(cam, target, lens=lens, focus=focus, aperture=aperture)


# ------------------------------------------------------------------ cut-outs: one light for all of them

FINISH = {
    "rolex-submariner-date-126610ln": dict(metal="steel"),
    "rolex-day-date-40-228235": dict(metal="roseGold", dial_metal=0.45, hand_rough=0.34),
    "omega-speedmaster-moonwatch-professional-310-30-42-50-01-001": dict(metal="steel"),
    "cartier-tank-louis-cartier-large-wgta0067": dict(metal="yellowGold"),
    "audemars-piguet-royal-oak-selfwinding-15510st": dict(metal="steel"),
    "patek-philippe-calatrava-6119g-001": dict(metal="whiteGold"),
}


def daylight(strength=0.55, power=1.0):
    """A bright tent with two dark flags, so that polished edges keep a line."""
    room(asset("tent.hdr"), strength, 40)
    softbox((-9, -8, 6), (0, 0, 0), (6, 10), 620 * power, (1, 0.98, 0.95))
    softbox((9, -7, 3), (0, 0, 0), (3, 10), 300 * power, WARM)
    softbox((0, -5, 11), (0, 0, 0), (10, 3), 300 * power)
    softbox((0, -16, 1), (0, 0, 0), (9, 9), 330 * power)


def cutout(slug, width=1000, height=1250, roll=0, tip=-4, turn=6, lens=185, up=0.0, distance=34):
    start(width, height, transparent=True)
    w = watch(slug, **FINISH[slug])
    lie(w, (0, 0, 0), roll=roll, tip=tip, turn=turn)
    daylight()
    camera((0, -distance, up), (0, 0, up), lens=lens)


# ------------------------------------------------------------------ the line-up: every part on one axis

# Distance along the axis for each group; the numbers are the order the exporter writes meshes in.
AXIS = [
    (range(0, 1), -7.0),  # crystal
    (range(1, 3), -5.6),  # bezel
    (range(3, 11), -4.2),  # hands
    (range(11, 14), -3.0),  # dial
    (range(14, 20), -1.0),  # case and crown
    (range(42, 45), 6.9),  # case back
]
INSIDE = {"plate": 0.9, "wheel-1": 1.9, "wheel-2": 2.5, "wheel-3": 2.9, "wheel-4": 3.0, "balance": 3.3, "bridges": 4.3, "winding": 5.1}


def lineup(width, height, turn=-57, lens=132, distance=62, shift=0.0):
    import movement

    start(width, height)  # on black: finish.py lifts it to the page's charcoal
    root = load(os.path.join(GLB, "rolex-submariner-date-126610ln.glb"))
    dress("steel", glass=dict(show=0.55, blend=0.4, rough=0.3))
    for o in root.children_recursive:
        if o.type != "MESH":
            continue
        n = int(o.name.split("_")[1].split(".")[0])
        step = next((d for r, d in AXIS if n in r), None)
        if step is None:
            o.hide_render = True
        else:
            o.matrix_world = Matrix.Translation((0, step, 0)) @ o.matrix_world
    movement.build()
    inner = bpy.data.objects.new("movement", None)
    bpy.context.collection.objects.link(inner)
    inner.parent = root
    for o in bpy.data.objects:
        if o.get("stage") in INSIDE:
            o.parent = inner
            o.location.z += INSIDE[o["stage"]]
        elif o.get("stage") == "case":
            o.hide_render = True
    inner.rotation_euler = (math.radians(-90), 0, 0)
    lie(root, (0, 0, 0), turn=turn)
    room(asset("tent.hdr"), 0.16, 40)
    softbox((-9, -10, 8), (-2, 0, 0), (14, 5), 1000, SOFT)
    softbox((12, -8, 6), (3, 0, 0), (6, 9), 1000, WARM)
    softbox((-16, 5, 3), (-4, 0, 0), (5, 10), 1300, WARM)
    softbox((2, -3, 12), (0, 0, 0), (18, 4), 1100)
    softbox((4, -14, -3), (3, 0, 0), (9, 4), 550, SOFT)
    softbox((-4, -12, 1), (6, 0, 0), (6, 8), 480, SOFT)
    camera((shift, -distance, 5.5), (shift, 0, 0), lens=lens)


SHOTS = {
    "craft-balance": lambda: craft(2200, 1300, (-1.5, -3.6, 3.6), (-0.5, -0.5, 0.3), 118, (-0.64, -0.62, 0.36), 0.06, 0.9),
    "craft-winding": lambda: craft(2200, 1300, (0.9, -2.6, 3.5), (-0.36, 0.72, 0.3), 105, (-0.62, 0.5, 0.36), 0.06),
    "journal-escapement": lambda: craft(1500, 1100, (0.9, -3.0, 2.3), (0.2, -0.86, 0.25), 120, (0.12, -0.92, 0.3), 0.05, 0.7),
    "journal-ceramic": lambda: detail("rolex-submariner-date-126610ln", (-3.6, -9.5, 5.4), (-0.75, -0.3, 1.25), 125, (-0.7, -0.35, 1.45)),
    "journal-crown": lambda: detail("omega-speedmaster-moonwatch-professional-310-30-42-50-01-001", (8.8, -7.2, 2.4), (1.85, -0.1, 0.0), 125, (2.1, -0.2, 0.1)),
    "lineup": lambda: lineup(2400, 900),
    **{f"cut-{k}": (lambda k=k: cutout(k)) for k in FINISH},
    "lead": lambda: cutout("rolex-day-date-40-228235", 1200, 1500, roll=-16, tip=-24, turn=20, lens=158, up=-0.45),
    "craft": lambda: craft(2400, 1350, (-0.9, -4.4, 3.4), (0.35, 0.0, 0.25), 85, (0.02, 0, 0.34)),
    "hero-wide": lambda: hero(2560, 1440, (-1.5, -30, 2.0), (-1.2, 0, 0.2), 76),
    "hero-tall": lambda: hero(1200, 1800, (-1.5, -30, 2.0), (1.95, 0, -2.4), 96),
}

if __name__ == "__main__":
    t = time.time()
    SHOTS[NAME]()
    shoot(os.path.join(OUT, f"{NAME}.png"))
    print(f"shot {NAME} in {time.time() - t:.0f}s")
