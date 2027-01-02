# Ricks look (Shorts baseline since 2 Dec 2026)

george, 2 Dec: "why don't the daily vids have the same quality upgrades from our research and work on the pirate video?
we should ensure this will happen going forward." This folder is that research: the sticky look of the pirate hats Short
(021 v6) rebuilt against measured Ricks Clips frames (gap report https://claude.ai/artifact/QjQcnB2Y9Y8rgCxyGyGQGh,
before/after clip `/mnt/project-files/gary-tries-it/look-gap/ricks-look-before-after.mp4`). Every Short uses it.

**Rules and the current template: `RULEBOOK.md` (section 6). This file is the how-to.** Copy the template folder to `episodes/NNN-slug/`, rename the page,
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
9. **Sound:** the voice named in RULEBOOK.md section 5 (`voice.wav`, or `voice-release.txt` when GitHub made it), `mixep.py` recorded CC0 effects with rich ambient life under everything, no music except on Sluth (`score.py`).
   Avoid recorded ticking-clock beds (they trip the hiss gate).
   **Only use SFX folders that are in the `sfx-v1` release** (the render runners only have those): car, crickets, cuffs,
   office, radio, steps, train and typing exist only on some local machines, and a mix that uses them fails the join on
   GitHub (026 had to be joined by hand). Runner-safe extras: accordion, click, ding, glitch, hum, keyboard, plane, port,
   stamp, tyre, truck, underwater, water, whistle, whoosh, wind. **Copy the template's `assets.txt` (`sfx-v1 sfx.tar`) into
   every new episode**: without it the runners never download the effects library (028's join failed on that, 5 Dec).

## Modules
- `look.js` renderer and post stack; `ink.js` world line art; `lensdof.js` depth of field; `tone.js` two-tone light.
- `cam.js` camera grammar (camPath, snap, truck, crane, crossfader, autoDutch, dofCall, limitWhips).
- `flights.js` camera flights with real motion blur between connected places ("Camera flights" below).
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

## Camera flights (approved 28 Dec 2026)
george, 28 Dec 2026, on the test clip `prototypes/blur-flights`: "looks really good, not dizzying. if careful, it can add dynamism to
the vids". Instead of cutting, the camera flies to the next framing with real motion blur, then holds while something happens.
Module: `flights.js`. Working example: `prototypes/blur-flights` (`flights.js` there holds the path, `flights.html` the renderer).

**Being careful means:**
- Fly only between places that stand in one scene, and lay them out so the camera keeps facing the same way. In the clip no flight
  turned more than 29 degrees; a spin is what makes a whip pan dizzying. Time jumps and places that aren't connected keep their crossfade.
- Every flight ends in a crisp hold on a visible action. The clip held 0.85-2.15 s between flights.
- On a big flight, give the eye one sharp thing to follow (`rideAlong`: the baseball rides 4.6 m in front of the lens).
- The clip had 5 flights in 12.7 s, 2 of them big. Nobody has seen that density over a whole Short yet, so start lower.
- No whip cuts still stands: a flight is at least half a second and arrives somewhere.

**Settings that worked** (the defaults of `flightPath`, except times and lift):

| | big flight (over the grandstand and back) | small hop (along the creek, into a close-up) |
|---|---|---|
| length | 0.9 s | 0.52-0.64 s |
| lift | 15.5 m | 0-1.1 m |
| `shape` | `'over'` going out, `'back'` returning | `'arc'` |
| widens by / looks down | 14 degrees / 0.42 | 4 degrees / 0.05 |
| `shutter` (frames) | 0.6 | 0.45 |

`path.report()` logs length, distance, turn and hold for each flight and warns when one leaves the range of the approved clip.

**In a template page** (tried on a copy of 043): make the whole connected stretch one entry in `S`, with every person in it posed by one `act`.
```js
const path = FLY.flightPath({ holds: [camA, camB], flights: [{ t0, t1, lift: 1 }] });      // camA(t) -> { p, l, fov, dof: CAM.DOFPX.ms }, absolute seconds
const f = (u) => path.camAt(t + u); f.sec = true;                                          // t: start of the stretch
S.push({ t, env: 'day', place: 'park', camf: f, fly: path, noFit: true, act });
// renderShot: focus and sun. One sun for the whole stretch, or the light swings with the camera
CAM.dofCall(L, dist, c.dof ?? CAM.DOFPX[dofT] ?? 0, 0);      const sc = s.fly ? s.fly.camAt(s.t) : c;   // then TONE.sunDir(THREE, sc.p, sc.l, ...)
// renderFrame: MB.render(t) in place of renderShot(si, t)
let shotNow = 0; const MB = FLY.motionBlur({ THREE, gl: document.getElementById('gl'), camAt: (t) => S[shotNow].fly.camAt(t),
  shutter: (t) => (S[shotNow].fly ? S[shotNow].fly.shutter(t) : 0), renderAt: (t) => renderShot(shotNow, t) });
shotNow = si; MB.render(t);
```
When `c.far` is true, widen the shadow area (`TONE.applyShadow(sun, preset, 34)`). Sound: one soft recorded whoosh per flight, peaking mid-flight.

**Render cost:** a hold frame is one render, a blurred frame 10-26 of them. Here that was 1.5-3 s against 18-60 s a frame. On the GitHub
runners a 2 s chunk took 3-10 minutes, and the one with the pull-back over the full stadium about 28. Use all 8 runners, draft with
`window.NOBLUR = true`, and don't render stills next to a local render (it ran out of memory).

**Pitfalls, all hit in the test clip:**
- *First frame of a render chunk:* the body was twisted for one frame at 8.0 s and 10.0 s, where chunks begin, because part of the pose follows
  the frame before. `motionBlur` renders the frame once and throws it away after any jump in time. Pages that don't use it don't have this fix.
- *Local and GitHub chunks in one video:* contrast stepped at the joins (full-range against TV-range colour). Fixed in `pipeline/render_set.cjs`.
- *Pose changes during a flight* show as a ghost. Start the new move from the last pose (the boy's take-off in the example).

## Swoops between shots (test, 2 Jan 2027; provisional default)
`swoops.js` turns the cuts of a finished page into continuous blurred camera moves. Shots, acting, captions and sound stay as they are. Working example: `episodes/083` (`bowl.html`).
**Switch:** `swoops.json` beside the page: `{ "mode": "mix", "set": {} }`. `mix` = swoops, but a plain cut where the camera would spin over 120 degrees; `all`; `off` (also when the file is missing).
`INIT="window.SWOOPS='off'" node EP/rend.cjs ...` overrides it for one run.

**In a template page** (067 or later, or 083's page, which has all of it):
1. `import { makeSwoops, swoopList } from '../../prototypes/ricks-look/swoops.js';`
2. `renderShot(si, t, camO = null)`: use `camO || <the shot's own camera>`, `camO ? c.roll : <own roll>`, and `camO ? c.dof : CAM.DOFPX[dofT] ?? 0` in `CAM.dofCall`.
3. Move the caption, label and overlay drawing at the end of `renderFrame` into `overlays(t)`.
4. Copy the block that starts with `// swoops.json { mode` from 083's page. Without cut voice lines, leave out `cuts` and `toCut`.
5. `window.renderFrame = (t) => { if (SW && SW.draw(t)) { XF.show(0); overlays(t); } else usual(t); }`.

**Tune a join** in `set`, keyed by shot numbers: `"15-16": { "len": 0.65, "lift": 1.7, "bulge": [3, 0], "at": 0.5, "cut": true }`. `len` seconds (0.5 or more), `lift` metres up in the middle,
`bulge` metres sideways, `at` share of the move before the old cut point. Two swoops may not overlap (the page stops and says which).
- Plan shots so the camera faces roughly the same way from one to the next: then most joins can swoop. Shots under 0.8 s leave almost no hold between two swoops.
- The path runs straight between two cameras: lift or bulge it round anyone standing in between. Draft every swoop as 7 stills with `INIT="window.NOBLUR=true"` and look for heads and posts in the lens.
- Places that aren't connected get a zoom out of one and into the other with a short blend.
- **Render:** swoop frames are 12-48 renders each. 75 s took about 15 min on the Mac (`METAL=1`, 4 workers), over an hour on 16 GitHub machines.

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

## Characters who speak their own lines (george, 28 Dec 2026)
"if someone is saying something, we can have them actually say it": when the story quotes or paraphrases a person, the character says it on screen, in their own voice with a
moving mouth, and the narrator only sets it up ("So he told his boss," then the goalie: "No mask, no game!"). Template: `episodes/045-goalie-mask`.
1. **Script:** split the beat into `lines` and give the character's line a `speaker`; name each voice in `voices`:
   ```json
   "narrator_engine": "zonos",
   "voices": { "narrator": "Jett", "goalie": "angry_goalie", "coach": { "design": "A furious old coach, gruff, loud and exasperated" } },
   "lines": [ { "text": "So he told his boss," },
              { "speaker": "goalie", "text": "No mask, no game!", "style": "shouting, defiant" } ]
   ```
   Voice it with `tools/short_voice.py` (Michael and Sluth still use Kokoro names plus `cb_exaggeration` 0.55 to 0.7, and `chatterbox_voice.py`). Keep lines short (3 to 6 words) and true to what the person argued; note in `experiment.facts` that they
   are paraphrases, and tell george so.
2. **Mouth:** `import { wordsTrack } from '../../prototypes/ricks-look/sticky.js'`, then once per character `c.setTalk(wordsTrack(X.TL.beats.flatMap(b => b.words), 'goalie'))`. It follows the word times.
3. **Shot:** snap the camera to the speaker about 0.1 s before their first word (`WT(beat, 'No') - 0.1`), face visible (not behind a mask or a hand), and give them a gesture.
4. **Check the voice before building on it:** transcribe it. One-word shouts can come out garbled ("Fine!" did; "Fine, you can wear it!" was clean). Reword and voice again.
5. **Mix:** character lines come out louder or quieter than the narrator. `level()` in 045's `mixep.py` matches every speaker.

## Build and render (fast path, 30 Nov)
- Make the voice first (`tools/short_voice.py`, about 3 minutes) and build on its timings.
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

## Scene light (every new Short since 29 Dec 2026)
`scenelight.js` lights the flat characters from the scene they stand in: a tint, one darker side of the face, a thin bright edge on the lamp side, nearer limbs
darker than far ones, and cast shadows. In a page copied from a template, replace the `CAST.forEach(ch => { ... ch.setLight(headT, ...) })` line:
- once: `import { castLight } from '../../prototypes/ricks-look/scenelight.js'; const lightCast = castLight(THREE);`
- every frame, after posing: `lightCast(CAST, IG ? 'interior' : envName, sdir, { shadow: true, blob: 0.12 });`
- Lights: `day`, `golden`, `dusk`, `night`, `storm`, `interior`, or your own object. An unknown name falls back to `day`. `interior` has not been used in a Short yet: check stills.
- Fire, headlights, lightning: change `dir`, `tint` and `rim` over time, as `light()` in `prototypes/scene-light/world.js` does (the test clip george approved).
- 3D people are skipped: they take the world's light. `window.OLDLIGHT` is for before-and-after pictures in the test clip only.
- A custom shader in this look needs three's `logdepthbuf` chunks, or it disappears without an error.
- Check stills of someone facing away and of a close-up on a blurred background: no halo, no flat patch on the head.

## Held shots: slow arc and clean head edges (29 Dec 2026, episodes 050 and 051)
Both are in `episodes/051-own-goal-on-purpose/goal.html`; copy them into new pages.
- **Slow arc:** held shots circle the subject at up to 6 degrees a second (16 degrees at most per shot, alternating sides), so the background slides past. Tracking shots are left alone; `arc: 0` on a shot turns it off. Nearly still frames went from 71% to 34% (051) and 43% to 20% (050).
- **HEADBACK:** the back-of-head card is not drawn from the front but still counted in the blur mask, which left a thin strip of sharp crowd beside faces on blurred backgrounds. The page now hides it from the mask.
- Crowd bounce uses `sin ** 2`, not `abs(sin)`: the hard turnaround made the whole stand jerk for a frame (qa.py `vanish` FAIL).

## Rugby pieces and the slow arc (048, 049)
- `rugby.js`: rugby players, referee, coaches and doctors in the sticky style, ball, rule book, scoreboard cards, and actions (`run`, `tackle`, `pile`, `dive`, `tug`, `slump`). API in its header.
- **Slow arc** (`ARC` in 048's `ruck.html` and 049's `blood.html`): every held shot also drifts round its subject at about 5 deg/s, so near and far slide past each other. It took 048 from
  56% nearly still frames to 29%. Per shot: `noArc: true` where a wall or prop is close to the lens (049's doorway), `arcLim: 4` where the framing is tight. After changing it, look at the last frame of every shot.

## Sound recordings NOT TO REUSE (29 Dec 2026)
All are CC0 in `sfx-v1`, but what is audible in them is a problem (each one's Freesound page says so). Read a recording's page (`https://freesound.org/s/ID/`) before using it as a bed.
- `crowd:160423`: a 2012 Mexico City election crowd shouting political slogans.
- `crowd:691975`: a baseball stadium; the recordist warns that copyrighted music is audible.
- `tavern:178525`: a London pub with music in the background.
- `cheer:400589`: a chanted word.
- Not banned, but poor as cheering: `cheer:563011` (battle screams), `cheer:866009` (an AI war cry), 727877 (a festival).

`pipeline/sfxlib.py` refuses the first four, and `tools/check_rules.py` fails a mix that names one.

Use instead: `crowd:264377` (football-match extras) and `cheer:678541` / `cheer:480755` for cheering; `tavern:651364` for chatter, slowed, muffled and layered so no words come through (`murmur` in 045's
`mixep.py`, `stadium` in 048's).

## Movement with weight (every new Short since 1 Jan 2027)
`weight.js` gives the stick figures weight. george picked it from a before and after clip: `prototypes/weight-timing/` (`shots.js`, function `after`, is the worked example;
function `before` is what not to do). Everything is a pure function of time, so frames still render in any order.
- **Anyone who walks, slides, runs or turns** gets one line straight after `place()` or `walkTo()`. Their body leans into the move, runs past the stop and settles:
  `const at = track([[2, -1], [2.8, 0.6]]); place(c, V(at(t), 0, z), 0, 'hold', 'focus', t); carry(c, t, (q) => ({ x: at(q), z }));`
  `gain: 1.5` for a heavy person or load, `0.6` for a child. Put what they hold in the hand after that line (`c.handWorld`).
- **Lifting, pushing, dropping, being hit, falling:** `const H = heavy(THREE, c)`, then `H.pose(cam, t, expr, { at, dy, lean, fwd, tilt, nod, feet: [L, R], hands: [L, R] })` with feet and
  hands at world points. It returns how far each limb fell short: over 0.035 m, crouch or step closer. `footPlan` keeps a planted foot exactly still.
- **One strong action** (a swing, a slam, a throw): `act(t, T, from, to)` winds up, goes fast, overshoots and settles. `spring(fn, t)` does the last two to any movement.
- **Recipe for something heavy:** grip, pull and fail for half a second (`strain`, the face first), then up all at once; the load trails the body (`drag(fn, t, 0.12)`) and swings; every
  step lands with a `ring`; a drop is `fall()`, with the last steps too late. Hit: freeze about 0.5 s on a shocked face, then the pain.
- Things that weigh nothing (paper, a cap) move early and flutter late: don't give everything the same heaviness. Keep `strain` under 20 rad/s or it shimmers at 30 fps.
- **Check:** `node tools/check_weight.cjs EP/page.html` lists every person who moves 15 cm or more and then freezes. It follows heads only, so look at props, hands and hits yourself.
  People moved by a car, lift or boat: `seat` in `window.QA.actors`, or `window.QA.carried = () => ['name']`.

## Cinematic bar (every new Short since 2 Jan 2027)
Worked example: `episodes/083-bodyline-bowled-at-batsmen` (`bowl.html`, `shots_a.js`). All of it is a pure function of time.
- **Impacts:** `impact.js`. In a shot: `X.im('turf', T, () => point, { dir, size })`, types turf, scuff, dust, thump, sweat, crack; `X.trail({ a, b, pos, w, len })` for a fast
  ball. A ball into the ground: turf 1.7 about 1.7 m in front of the person, so the clods fly past the lens. A ball into a body: thump, a kick (no 'sweat': against the sky the drops read as floating pills) of 9-11, camera in by 0.5-0.9 m in
  a quarter second. A running foot: scuff 0.8-1.1. Thin lines only: thick outlined rays hid the face. Never the old `fx(..., 'impact' | 'dust')` stickers.
- **No floating specks:** set `dust: 0` in every LOOK except a room with a visible sunbeam (george, 2 Jan). A strolling foot, a desk slam or a stamp throws nothing up: use a kick.
- **Impact sound:** `pipeline/hits.py` stacks a gunshot, a punch, a bass thump and debris. Cues in `EP/hits.json`, laid over the finished mix.
- **Ground:** `turf.js` `makeTurf` (painted ground plus real blades near the camera; call `update(cam, origin, t)`), `trees` for leafy crowns. Crowd: `crowd2d.js` `drawnCrowd`,
  24 drawn spectators who sit, cheer, get angry and gasp. Whole cricket ground: `oval1933.js`.
- **Clothes:** `spec.trousers` (full-width legs), `sleeveR`, `sleeveTo`, `handR`, `costume.knit` (cable sweater) in `sticky.js`; `flannels()` in `bodyline1933.js` sets them together.
- **Light and lens:** sun at about 30 degrees from the side, exposure 0.80, bloom only above 1.7, blur at about a fifth of the old amount (`DOFK`). Faces are unlit cards: give them a tint above 1 or they go grey.
- **Camera:** 0.3-0.8 m high for action, looking slightly up, 2.3-3.3 m away; punch in on the hit. Wides are for one beat at most and still keep a person big in front.
- In `heavy().pose`, `feet` is [left, right] in the person's own frame: swapped feet look like crossed legs.

## Studio finish (every new Short since 29 Dec 2026)
`studio.js` puts scanned textures, wear, window sun with real shadows, soft window light, beams, dust, contact shade and a glossy floor on a set that already
exists; `face2.js` is the richer face (`makeSticky(THREE, { ..., rich: drawRichFace })`, 22 expressions that move through a blink). Both are off unless a page asks, and `tools/check_rules.py` fails a new Short whose page doesn't.
- **Template: `episodes/067-struck-by-lightning-seven-times/storm.html`** with its `shots.js`. `LOOK` holds nine kinds of light (dawn, storm, night, dusk, day, stage, room, cabin, gallery): each shot names one, and the sky, sun, fog, windows and character light follow.
- `blueridge.js`: open-air sets with grass, trees, rocks and puddles, a wooden room, a museum, and `weather(X)` (bolts, sparks, rain, burning hair).
- One room only: `prototypes/studio-finish/kitchen.html` (an existing baked set dressed up). `prototypes/studio-finish/faces.html` shows every expression.
- Set per room: sun direction, windows (centre and size), dust box, which materials are wood / wall / marble / cloth / metal, which floor is the `mirror`.
- Hand props: `ST.wrap(prop, { cls: 'paper' })`, or printed boxes look like stone.
- Shell walls must not cast shadows (the window is worked out, there is no real hole). The outside view should be brighter than the room.
- Lids on round eyes stay inside the eye, or they cross glasses.
- Cost, software rendering with 3 browsers: 30 frames took 123 s against 55 s without, start-up included.
- A full 62 s Short takes about 20 minutes on 8 GitHub runners.
- Outdoors keep `haze: 0`, or the whole picture washes out. Damp lightning flashes on bright looks.
- Grass and bolts need `userData.noContact`, or the leg check counts them.
- A `guard` WARN from `tools/qa.py` can mean ground and faces turned black for a second or more (one GitHub runner did it in 067, and nothing failed): look at those frames, delete that chunk and render it again.
Textures: ambientCG (CC0): Wood049, PaintedPlaster017, Concrete034, Asphalt012, Fabric030, Marble012, Ground048, SurfaceImperfections013, Scratches004.
