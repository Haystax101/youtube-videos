# Ricks look (Shorts baseline since 2 Dec 2026)

george, 2 Dec: "why don't the daily vids have the same quality upgrades from our research and work on the pirate video?
we should ensure this will happen going forward." This folder is that research: the sticky look of the pirate hats Short
(021 v6) rebuilt against measured Ricks Clips frames (gap report https://claude.ai/artifact/QjQcnB2Y9Y8rgCxyGyGQGh,
before/after clip `/mnt/project-files/gary-tries-it/look-gap/ricks-look-before-after.mp4`). Every Short uses it.

**Template episode: `episodes/023-borrowed-ammo` (`ammo.html`).** Copy the folder to `episodes/NNN-slug/`, rename the page,
keep the renderer, light, camera, focus, FX, caption and render plumbing exactly, and replace the sets, cast and shots.
`tools/qa.py` FAILs a new Short (episode 026 on) whose page drops any piece of the list below.

## What every Short must keep (the measured upgrades)
1. **Colour chain:** `makeLook(THREE, {..., srgb: true, ink: true, lens: true, grade: 'neutral', sat: 1.08, bloom: 0.32})`
   (`look.js`). Linear light to an sRGB output (the old chain was ~gamma 2.2 too dark and oversaturated), world line art
   (`ink.js`), thin-lens depth of field (`lensdof.js`). The fitted 'day' grade went orange: keep 'neutral'.
2. **Two-tone light:** `TONE.makeTone(THREE)`, `TN.wrapScene(scene, {skip: [sea, sky, clouds, characters]})` and a
   per-shot preset (`TONE.PRESETS`: day, golden, dusk, night, storm, interior, or a tuned copy as in 023). A lit plateau,
   soft terminator and a flat coloured shadow, never Lambert falloff to black. The sun is cheated per shot
   (`TONE.sunDir(..., {side, yaw, el})`) so it rakes across the subject; shadows snap to texels (`snapFocus`).
3. **Characters:** `makeSticky` from **this folder's** `sticky.js` (Ricks figure: bean torso, 1.75x features, mauve
   limbs with a thin line, chin-heavy outline, small eyes, faces that slide toward the turn direction). Hats over hair
   (george 30 Nov: Ricks rarely shows hair; any hair is a smooth helmet shape). Use `c.place(cam, ...)` (hold-and-accent
   idle, weight shifts, look-arounds) and `c.walkTo(cam, ...)`: nobody stands like a statue. `c.setLight(type, {sun})`
   every frame. Speaking characters get a moving mouth from `mouth.json` (written by `mixep.py`).
4. **Camera grammar (`cam.js`, measured):** held framings with a slow push (`hold()`), 2-4 smootherstep bursts per 10 s
   (snap zooms on key words, trucks, crane pull-backs), smooth glides between subjects in the same place, a 5-frame
   `CAM.crossfader` on place or time changes, a held dutch angle on about a quarter of shots, camera kicks only on real
   impacts. **No whip cuts** (george 30 Nov: dizzying): keep `CAM.limitWhips(S, 0)`. Median shot about 3 s.
   MS/CU frames put heads at about 40 % of the height so the caption (67 %) never crosses a face.
5. **Focus:** `CAM.dofCall(L, distanceToSpeakerEyes, CAM.DOFPX[shotType], fgProp)` every frame: sharp speaker,
   blurred background, by shot type (wide, ms, cu, insert).
6. **Effects (`fx.js`):** 10-20 flat ink effect sprites per minute on actions (dust on landings, sparkle, impact,
   flash, steam, smoke). Ricks runs about 22 a minute; ours was about 1. The page logs `fx per minute` at load.
7. **Sets:** painted textures with normal maps (`kit.js`), bevelled shapes with baked ink normals
   (`ink.bakeInkNormals`, `props.setInk(true)`), fluffy textured clouds (`K.cloudSky`), fog for depth, free CC0 models
   via `assets.js` (Quaternius committed in `models/`; FreeStylized and Sketchfab fetched at render time by
   `tools/fetch_ext_assets.py`, with procedural fallbacks). Dense, detailed, angular, layered at every distance.
8. **Captions:** one word at a time, Poppins 800, white with a 16 px ink stroke at y 1286; the hook label and
   red `*word*`; yellow time/place chips (`#chip`).
9. **Sound (unchanged from pirate hats v6):** Chatterbox michael via `voice-release.txt`, `score.py` score, `mixep.py`
   recorded CC0 effects with rich ambient life under everything; effects only a little under the voice (about 8 LU).
   Avoid recorded ticking-clock beds (they trip the hiss gate).
   **Only use SFX folders that are in the `sfx-v1` release** (the render runners only have those): car, crickets, cuffs,
   office, radio, steps, train and typing exist only on some local machines, and a mix that uses them fails the join on
   GitHub (026 had to be joined by hand). Runner-safe extras: accordion, click, ding, glitch, hum, keyboard, plane, port,
   stamp, tyre, truck, underwater, water, whistle, whoosh, wind. **Copy the template's `assets.txt` (`sfx-v1 sfx.tar`) into
   every new episode**: without it the runners never download the effects library (028's join failed on that, 5 Dec).

## Modules
- `look.js` renderer and post stack; `ink.js` world line art; `lensdof.js` depth of field; `tone.js` two-tone light.
- `cam.js` camera grammar (camPath, snap, truck, crane, crossfader, autoDutch, dofCall, limitWhips).
- `fx.js` 2D effect sprites and smoke columns.
- `sticky.js` Ricks characters; `hats.js` (tricorn, captain, bandana, knit, straw, bicorn, beanie, flatcap, bowler, chef).
- `kit.js` painted textures, sky dome, clouds, sea; `nature.js` palms, islands, rocks, grass; `props.js` deck, court
  and office props; `interiors.js` palace and courtroom; `ship.js` galley hull; `flags.js` waving flags;
  `modern.js` suburban road, car, speech board, fuel gauge; `assets.js` CC0 model and sky loader. Detailed imported models (george, 28 Dec 2026, after @ancientzapp): `A.loadModel('car_concept')` (a 4.6 m sports car, long axis x, flat saturated paint; set `MODELS.car_concept.paint.color` before loading for another colour; CC-BY 4.0, so the video description MUST carry `MODELS.car_concept.credit`: "Car Concept by Eric Chadwick / Darmstadt Graphics Group, CC BY 4.0") and `A.loadModel('galleon')` (24 m Dutch galleon with full rigging, long axis x, set y about -1.2 so the hull sits in the sea; CC0). Both are fetched at render time (assets/ext-manifest.json) and return null if missing (`{ fallback: false }`), so keep a fallback. Test tiles: sets-test `car_toon`, `car_look_side`, `ship_ph_look`, `ship_ph_close`. Use them where a fact has a car or a sailing ship; never real car brands (trademarks).
- **Model pack** (george, 28 Dec 2026: "models for storefronts, vehicles, props, literally ANYTHING would help improve our fidelity"; "if it's overly
  high fidelity that's still ok"): 166 detailed models, `await A.loadModel(name)`, already at real size in metres, base on y = 0, front toward +z
  (vehicles: nose toward +x). Browse `models/catalog.js` (groups: vehicles, buildings, street, sport, interior, props; read the `note`s) and the
  picture `/mnt/project-files/gary-tries-it/look-gap/model-pack.jpg`. Reach for these before building a prop, vehicle or street by hand.
  `loadModel('van', { color: '#2f7fd0' })` repaints models that have a `body`. Building textures are soft up close: keep the camera about 8 m away,
  or put a `shopfront_*` in front (its sign board is blank for your own text). CC-BY credits are a MUST: `A.creditLines()` lists them for everything
  the page loaded; paste them under the sources in the video description. The files are committed, so the render runners have them. Add more: `tools/model-pack/README.md`.
- Animals: `prototypes/sticky-look/animals.js` (pig, dog) imports into a ricks page; check stills, since it was
  built for the older chain.
- Test pages: `assets-test/`, `sets-test/` (contact sheets).

## Things people wear: masks, helmets, glasses, hats (george, 28 Dec 2026: "the masks just don't fit the face")
Our heads are wide flat ovals, and on a turn the face slides while the outline stays. A model made for a human head never fits by scaling it, so
**never put a worn model on a head by hand (position + scale). Use `fit.js`:**
```js
import { fitWorn, wear } from '../../prototypes/ricks-look/fit.js';
const mask = X.addProp(fitWorn(THREE, await A.loadModel('goalie_mask_vintage'), { kind: 'mask', eye: [0.26, 0.47], mouth: 0.21, crown: 0.88 }));
// every frame, after c.place(...):
wear(c, mask);
// in a hand or on a table: X.scene.add(mask); mask.userData.rest(); then position, rotate and scale it like any prop
```
- It re-shapes the model to the head's outline, puts its eye holes on the drawn eyes, flattens it in front of the face and slides it with every turn.
- `kind`: `mask`, `helmet`, `glasses`, `hat`. Read the landmarks off a front view as fractions of the model's box (`eye: [x from the middle, y from the
  bottom]`, `mouth`, `crown` = top of the shell below a strap, `rim` for hats). The model must face +z: some catalog models don't
  (`goalie_mask_modern` needs `rotation.y = Math.PI / 2` inside a Group first). All options are at the top of `fit.js`.
- **Check every new item before building shots with it:** add a row to `ITEMS` in `fit-test.js` and render it (how-to at the top of that file). It shows the
  item at six head turns in close-up. Pass = no bare face at the edges, both eyes in their holes at every turn, nothing cut or ragged.
- Painted things (a mask, goggles, face paint) look best drawn straight in head coordinates with `maskEdge()` and `warpX()`: see `makeMask` in
  `hockey1959.js`, the 045 goalie mask. The hats in `hats.js` already fit.

## Build and render (fast path, 30 Nov)
- Push the script for the Chatterbox voice first (about 20 minutes on GitHub) and build while it runs.
- Split the build across parallel Opus agents (never Fable), one owner per file: new reusable sets or props in this
  folder, shots in the page, `score.py` + `mixep.py` + `audio.sh`. Review their stills as they land.
- Stage characters as a function of time per set; cameras only in shots; compute positions analytically.
- Stills: `node EP/rend.cjs stills t1,t2`; `node tools/check_overlap.cjs $PWD/EP/page.html 0.1` = 0 overlaps, and
  `node tools/check_contact.cjs EP/page.html` = 0 contact faults (legs through seats, sheets, walls, floors; contents poking out of
  containers: list those pairs in `window.QA.inside`). Sitting takes `{ seat, edge }`, legs under a sheet take `{ tuck: true }`.
- Full render: `render-set-request.txt` (8 GitHub runners; `local: 2` hands two parts to george's Mac when it is
  connected). Then `python3 tools/qa.py EP --fix` and the contact-sheet review.

## 3D people (active test `character` since 28 Dec 2026: not the default look)
george, 28 Dec: "presumably our characters could be models too? this is worth a/b testing if feasible." `people3d.js` puts
rigged people (Microsoft Rocketbox, MIT, `models/people/`) into a Ricks page. They take the same calls as `makeSticky`, so a
Short's shots run with either cast. Working example: `prototypes/people3d-test/people.html` (episode 043's shots; `?flat` keeps
the flat cast).
- `await P3.load(THREE, names)`, then `P3.person(THREE, makeSticky(THREE, spec), 'Wood_Male_01')`; `inkClass(c.root, 'silhouette')`
  and leave 3D people out of `TN.wrapScene`'s skip list, so they get the world's light, shadows and outline.
- Wrap the per-frame pose code in `P3.steady(...)` / `P3.settle(CAST)` (header of `people3d.js`, `renderShot` in the example page)
  and add `miss: c.is3d ? c.reachMiss() : 0` to the `window.QA` actors. Without it a pose switch moves an arm in one frame, which
  george saw as "a bit of glitching". `tools/qa.py` runs `tools/check_steady.cjs` on these pages and must PASS.
- Real hands have fingers: hold boxes by their outer faces (`hl`/`hr` as wide as the box, `grip: 0.1`), and keep both hands within
  about 0.3 m on a pole so the person can stand up to it. Pose hand targets are met exactly at the spot given in `hl`/`hr`.
- Real heads are about a third as wide as the flat ones: frame medium shots about 0.7x as wide (`hold3` in the example).
- Props sized for flat hands (a drawn finger, for instance) need a real gesture instead (`o.gesture: 'shh'`).
- Not built: lying down, period clothes, hats. Pack more people or motion clips with `tools/people-pack/pack.mjs`.
