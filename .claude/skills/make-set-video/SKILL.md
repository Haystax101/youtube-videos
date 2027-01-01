---
name: make-set-video
description: Build the picture for a Short (or set-based long-form) in three.js: sets, characters, camera, motion, checks and rendering in the current Ricks look. Use whenever an episode's page, sets or shots are built or fixed.
---

# Building the picture

What it must look, move and sound like: `RULEBOOK.md` sections 5-8. How each piece works: `prototypes/ricks-look/README.md` (look, characters, camera, flights, speaking,
3D people) and `prototypes/blender-sets/README.md` (baked sets). This skill holds the build order and the lessons that apply to every page.

## Build order
1. Copy the template named in the rulebook to the episode folder. Keep its renderer, light, camera, focus, effects, caption and render plumbing; replace sets, cast and shots.
2. Write a shot plan from `timeline.json`: for every narrated action, the shot that shows it happening, who is in it, what moves, and how the camera drifts.
   No action without a shot, no shot without movement.
3. Find sets, models and characters that already exist (`prototypes/`, `models/catalog.js`, the last ten episodes) before making new ones.
4. Look at stills at the start, middle and LAST frame of every shot: the slow arc can end with a wall in the lens or a person cropped.
5. Render one 2 s clip of a held shot and run `python3 tools/check_still.py CLIP.mp4` before the full render: fixing motion afterwards costs a whole render. `--sheet OUT.jpg` shows the quiet moments.
6. Overlap and contact checks at 0, full render, `qa-video` skill.

## Motion that counts
The check takes the camera move out and looks for people and props moving. The rest of the frame may stand still, but a slow drift past people who hold a
pose is quiet time. One waving arm, a turn of the body or a prop being used is enough; blinks, captions and shimmer are not.
- In every hold someone gestures, turns, leans, reaches or uses a prop, with a new action before 3 s are up. Idle breathing is too small to see.
- On top of that, a slow arc round the subject at about 5 degrees a second on every hold (`ARC` in 048 and 051, `arcC` in 057, `arcing()` in 052). Use `noArc` or a small limit where a wall is close.
- Track alongside anyone walking, running or riding. Props appear, move or change on the word that names them.
- Don't shake or whip the camera to raise the number.

## Physical honesty
- Nothing floats or passes through anything. Machines sit on their mounts; thrown things leave from the hand.
- Characters and cameras start inside the room; people enter through an opened door and walk round furniture.
- After a time jump, wreckage, props and people from the earlier scene are gone.
- Keep a clear band around the camera's path, or low shots end up inside grass and props.
- Reset a prop's scale at the start of each act, or one shot's scale leaks into the next.

## No glitching in motion (george, 26 Nov: "environment glitching throughout")

Stills can look perfect while the moving video shimmers, so every set page needs these:
- **MSAA through the composer.** `antialias: true` does nothing once an EffectComposer is used; pass it a
  multisampled target: `new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }))`.
  Leaf/grass cards with `alphaTest` also get `alphaToCoverage: true`.
- **`logarithmicDepthBuffer: true`** on the renderer and near >= 0.05. With near 0.03 / far 3000 the layered
  ground planes (soil over grass, a cm apart) and distant facades z-fought: whole fields vanished for a frame
  and window stripes flashed in the sky.
- **Shadow camera that follows the action moves in whole texels** (snap the focus in light space to
  `2*half/mapSize`), or shadow edges swim every frame.
- **No per-frame jitter.** Camera shake and bobbing under ~20 rad/s; anything faster aliases into noise at 30 fps.
  Spinning wheels with repeated bolts/lugs stay under ~0.25 rad per frame or they strobe.
- **Check motion, not just stills:** run `python3 tools/check_flicker.py VIDEO` (one-frame pops) and look at
  6 consecutive frames from a few shots before delivering.

- **Thin see-through textures** (nets, fences) shimmer under a moving camera: use a blended, mipmapped copy.

## Overlap and contact checks
- **Overlap check for 3D characters (george, 26 Nov, on Xbox Underground: "quite a few inconsistencies with
  the objects overlapping"):** every set page with 3D characters (smol-look big heads included) sets
  `window.QA = { scene, camera, actors: () => [{ name, root, head, seat }] }` (seat = the chair someone sits
  on right now) and adds `if (window.NODRAW) return` before drawing. `tools/check_overlap.cjs PAGE` (also run
  by `tools/qa.py`, which now finds the page itself) tests a head sphere and three body spheres per character
  against each other and against every prop's own rotated box, for whatever the camera films. It runs a
  2-minute video in about 10 s. It must report 0 before the full render. What it caught on Xbox Underground
  that stills and the frame checks missed: two walkers' heads merged while walking side by side, heads through
  a door edge and a glass mullion, a head inside a desk top, a judge's head inside his chair back, defendants'
  bodies through their table, an officer's head inside a canopy pillar, a man standing half inside a car, and
  two people "talking" with their heads 20 cm inside each other. Big heads need about 1 m between two people.
- **Movement with weight (george, 1 Jan: "set this quality of heavy animation as standard"):** use `weight.js` for every person who moves ("Movement with weight" in
  `prototypes/ricks-look/README.md`). `node tools/check_weight.cjs EP/page.html` must not FAIL (also in `tools/qa.py`).
- **Contact check (george, 28 Dec: legs through bedsheets, chairs, walls; things sticking out of their container):**
  `NODE_PATH=$(npm root -g) node tools/check_contact.cjs EP/page.html` must report 0 faults before the full render (also in
  `tools/qa.py`). It tests legs and arms against the real triangles and ignores `seat` and `noCheck`. Add to `window.QA`:
  `inside: () => [{ item, container }]` for everything the story puts into something, and `wade: [water]` where legs may go in.

- Instanced or shader-placed meshes sit at the set's origin for the contact check: don't stand people at exactly (0, 0, 0). On heavy pages run it 10 s at a time
  (`--from`, `--to`).

## Flat 2D card pages (older long-forms)
`web/lib/stage2d.js` gives `walkAlong`, `anchorSeat`, `seatOn` and `faceCam`; set `window.SETCHECK = makeSetCheck(...)` and `tools/set_check.cjs` must report 0. Example:
`tools/tests/stage2d.html`. Seated people face the camera, because a card has no back.

## Rendering
- Commands are in CLAUDE.md. `pipeline/render_set.cjs` writes 2 s chunks to `EP/chunks/`: after a fix use `--redo A-B`, or delete just those chunks and run again.
  A sound-only change needs no render: run `audio.sh` and mux with `-c:v copy`.
- The runners fetch what `EP/assets.txt` lists (`sfx-v1 sfx.tar`...): copy the template's, or the join fails.
- `render-<slug>-<run id>` pre-releases keep `video.mp4`, `qa.json` and the review sheets for at least a day.
