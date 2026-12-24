"""
Step 3 of the photographs: crops, a trace of film grain (it keeps the dark gradients from
banding once compressed) and WebP files in public/editorial/home.

    python finish.py --shots=/tmp/shots --out=public/editorial/home [--only=craft,lead]
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

ARGS = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--"))
SHOTS, OUT = ARGS["shots"], ARGS["out"]
ONLY = ARGS["only"].split(",") if "only" in ARGS else None
CHARCOAL = np.array([0x15, 0x15, 0x13]) / 255
os.makedirs(OUT, exist_ok=True)


def read(name):
    im = Image.open(os.path.join(SHOTS, f"{name}.png"))
    return im.convert("RGBA" if im.mode == "RGBA" else "RGB")


def save(im, name, quality=80):
    path = os.path.join(OUT, f"{name}.webp")
    im.save(path, "WEBP", quality=quality, method=6, alpha_quality=90)
    print(f"{name}.webp", im.size, os.path.getsize(path) // 1024, "KB")


def grain(im, amount=1.6, lift=False, seed=7):
    a = np.asarray(im).astype(np.float32) / 255
    if lift:  # a picture shot on black joins a charcoal page without an edge
        a = 1 - (1 - a) * (1 - CHARCOAL)
    noise = np.random.default_rng(seed).normal(0, amount / 255, a.shape[:2])[..., None]
    if lift:  # none where there is nothing, or the edge would show after all
        noise = noise * np.clip((a - CHARCOAL).max(axis=2, keepdims=True) * 12, 0, 1)
    return Image.fromarray((np.clip(a + noise, 0, 1) * 255 + 0.5).astype(np.uint8))


def wanted(name):
    return (ONLY is None or name in ONLY) and os.path.exists(os.path.join(SHOTS, f"{name}.png"))


def resize(im, width):
    return im if im.width <= width else im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


for name, width in {"hero-wide": 2400, "hero-tall": 1080, "craft": 2200, "craft-balance": 2000, "craft-winding": 2000, "journal-escapement": 1400, "journal-ceramic": 1400, "journal-crown": 1400}.items():
    if wanted(name):
        save(grain(resize(read(name), width)), name)

if wanted("lineup"):
    save(grain(read("lineup"), lift=True), "lineup")

if wanted("lead"):
    im = read("lead")
    l, t, r, b = im.getbbox()
    save(resize(im.crop((max(0, l - 6), max(0, t - 6), r + 6, b + 6)), 1000), "lead", 84)

# The front views share one frame, so on the page they keep their relative sizes.
cuts = {os.path.basename(p)[4:-4]: p for p in sorted(glob.glob(os.path.join(SHOTS, "cut-*.png")))}
if cuts and (ONLY is None or "cuts" in ONLY):
    boxes = [Image.open(p).getbbox() for p in cuts.values()]
    w, h = Image.open(next(iter(cuts.values()))).size
    half = max(max(abs(w / 2 - b[0]), abs(b[2] - w / 2)) for b in boxes) + 4
    tall = max(max(abs(h / 2 - b[1]), abs(b[3] - h / 2)) for b in boxes) + 4
    for slug, p in cuts.items():
        save(Image.open(p).convert("RGBA").crop((round(w / 2 - half), round(h / 2 - tall), round(w / 2 + half), round(h / 2 + tall))), f"front-{slug}", 84)
