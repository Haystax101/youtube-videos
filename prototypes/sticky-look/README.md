# Sticky look (Shorts baseline since 29 Nov 2026)

george: "that's the baseline. every video from now should be in that style, including the darknet ones" (Shorts only;
long-forms keep their own styles). Reference: @heymiloq. Template episode: `episodes/021-pirate-hats` (v6).

## Modules (ES modules, three.js 0.170; each has a `*-test/` contact-sheet page)
- `sticky.js`: characters. `makeSticky(THREE, opts)` -> `{root, head, R, pose(name,t,o), face(expr,t,talk), face2cam(cam,k=0.8), hand(side), handWorld(side), hat0}`.
  Flat 2D head layers (oval, face, hair/wig, beard), SMALL eyes (0.09 of head height), living faces (blinks, glances, 0.15 s expression blends),
  small tunic torso (0.48 m), long curved tube limbs, dark mitten hands, flat shoes, contact shadow. Head centre 1.47 m.
  Call `face2cam(cam)` every frame AFTER the camera is placed; the face slides sideways (up to 0.28R) to show facing; override with `p.turn` (-1..1).
  Poses: idle, walk, run, jig, cheer, raise, drink, point, wave, shrug, hold, hips, head, brow, grab, throw, clutch, sword, climb, sway, slump, sit, crouch, duck, light. Hats also include `brodie` (WW2 British helmet).
  Expressions include neutral, happy, grin, smug, angry, shock, worried, sad, pain, sleepy, focus, surprised, bored, sceptical.
- `hats.js`: `makeHat(THREE, kind, {flat:true})` tricorn, captain, bandana, knit, straw, bicorn (origin = head centre).
- `props.js`: barrel, crate, cannon, lantern, capstan, ... ; `nature.js`: island, palm, reef, farIsland; `kit.js`: painted textures + normal maps, sky dome, sea, foam.

## Page conventions (copy from `episodes/021-pirate-hats/hats.html`)
- `place(c, pos, ry, pose, expr, t, o)` adds a weight shift and look-around turn to standing poses (`o.still` turns it off);
  `walkTo(c, a, b, u, u0, u1, ry, pose, expr, t, o)` walks/runs between marks. Characters must keep moving (george 29 Nov).
- `shot(start, env, camf, act, opts)` with `frame(target, width, yaw, pitch, fov)` and `move(A, B, delay)`; `fitShot` pulls the camera in front of occluders.
- Set `window.QA` for `tools/check_overlap.cjs` (0 overlaps before rendering). Loose hats/handheld props: `userData.noCheck = true`.

## Sound
`audio.sh EP` (Chatterbox voice from `voice-release.txt`, `score.py` soundfont score, `mixep.py` recorded CC0 sfx from release sfx-v1, -14 LUFS).
Rich ambient life (crowd, birds, creaks, bells, diegetic singing/tunes); effects only a little under narration (voice about 8.5 LU on top).

## Render
Stills: `node EP/rend.cjs stills 1.2,5.6`. Full: write the episode folder into `render-set-request.txt` and push (8 GitHub runners, ~15 min for 43 s);
download `https://github.com/Haystax101/youtube-videos/releases/download/render-<slug>-<runid>/video.mp4`. Then `python3 tools/qa.py EP --fix`.

- `longHair: true` (with `hair`) paints heavy locks falling to the shoulders behind the head.
