# Photographs

The homepage photographs and the journal covers are pictures of our own procedural watches
(`features/watch3d`), lit and shot in Blender's Cycles renderer. Nothing here runs on the
website or in its build: it produces the files in `public/editorial/home`, which are committed.

## What you need

- Python 3.13 with `pip install bpy numpy pillow` (Blender as a Python module, made with 5.3).
- Three free assets from [Poly Haven](https://polyhaven.com) (CC0), in one folder:
  - `namaqualand_boulder_05`, glTF, saved as `boulder/boulder.gltf` with its textures
  - `studio_small_08` HDRI as `tent.hdr`
  - `studio_small_09` HDRI as `room.hdr`
- The site running locally with `npm run dev`, for the first step.

## Steps

```bash
# 1. Save the watches as GLB files, bracelets closed. Add --explode=1 for the one taken apart.
node scripts/photography/export-watches.mjs --base=http://localhost:3000 --out=/tmp/watches

# 2. Shoot. Try a shot small first: --scale=0.35 --samples=24
python scripts/photography/shots.py hero-wide --glb=/tmp/watches --assets=/tmp/assets --out=/tmp/shots

# 3. Crop, add a trace of grain and write the WebP files.
python scripts/photography/finish.py --shots=/tmp/shots --out=public/editorial/home
```

| Shot | Where |
| --- | --- |
| `hero-wide`, `hero-tall` | the opening, for wide and for upright screens |
| `lead` | the watch that crosses from the opening into the collections |
| `cut-<slug>` | front views at one distance: collection tiles and the comparison |
| `craft`, `craft-winding`, `craft-balance` | the movement; also journal covers |
| `journal-escapement`, `journal-ceramic`, `journal-crown` | journal covers |
| `lineup` | every part on one axis, in "Inside the watch" |

At full size a shot takes one to ten minutes on four processor cores.

- `studio.py` is the studio: materials, lights, camera, stone. `movement.py` builds the movement
  for the close-ups, in more detail than the live 3D can afford.
- Dials carry no maker's name or logo, here as on the rest of the site.
- `lineup` is shot on black. `finish.py` lifts it to the page's charcoal (`#151513`), so it has no
  visible edge; change both together.
