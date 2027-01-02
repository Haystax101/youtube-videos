---
name: qa-video
description: Quality gate for a finished video. Run before any video (daily Short, set video, long-form, dark story) is delivered to george or copied to the project folder; it runs the automatic checks and then the Claude review of the contact sheet.
---

# Quality gate before delivery

george should never be the one to spot a black frame, static, a quiet mix, a character walking through a
chair or a blob of a prop. Nothing goes to `/mnt/project-files/` until this passes.

## 1. Automatic checks

```
python3 tools/qa.py EP_DIR [--page EP_DIR/page.html] [--stems EP_DIR/music.wav,EP_DIR/sfx.wav] [--fix]
```

- `EP_DIR` is the episode or prototype folder; the video defaults to `EP_DIR/video.mp4` (`--video FILE` for another).
- The page of a set video is found automatically (the one `.html` in `EP_DIR`; `--page` for another).
  `window.SETCHECK` pages get the continuity check (2D cards through furniture, chairs seen from behind,
  pops); `window.QA` pages get the overlap check (3D characters through each other and through props, see
  the make-set-video skill). A set page with neither hook FAILs, because nothing checked it.
- Black-frame FAILs at a cut to a dark shot are false alarms: look at the frames before and after
  (ffmpeg -ss T -frames:v 1) and say so in the delivery note rather than shipping a patched cut.
- `--stems` for any separate music/SFX stems: static in a stem is a FAIL even when the mix hides it.
- `--fix` patches one-frame black tiles into `video.fixed.mp4` (original audio kept). Deliver that file.

It prints PASS / WARN / FAIL per check and writes `EP_DIR/qa/qa.json` and `EP_DIR/qa/contact.jpg`.
Set-video renders on GitHub run it in the join job and attach `qa.json`, `contact.jpg` and
`frame_guard.json` to the render release: download those with the video and read them.

**Every FAIL must be fixed** (or the video dropped, per the quality bar). Usual fixes:

| Check | Fix |
|---|---|
| black | `--fix`, or re-render the chunk (`render_set.cjs --redo a-b`) |
| loudness | two-pass `loudnorm=I=-14:TP=-1.5` on the mix (`pipeline/mix.py` does this for daily Shorts) |
| clipping | lower the peak / soft-limit before loudnorm |
| hiss | find the SFX or Qwen line at those times; swap noise-based SFX for a recorded CC0 one, low-pass Qwen lines at 6 kHz |
| balance | music/SFX too loud under narration: duck harder or lower the bed |
| continuity | move the walk path / seat anchor, re-run until 0 on-screen problems |
| contact | a leg goes through a seat, sheet, wall or floor, or something sticks out of what it was put into: open `qa/faults.jpg` (ringed close-ups) and move the person or the prop. Sitting: `{ seat: height, edge: hips to the front of the seat }`, and sit people near the front edge. In bed: `{ tuck: true }` hides legs that are under the sheet. Feet sunk in a mound or bank: raise the person to the ground there. Contents: shrink, lower or turn the item, or open the lid. Never silence it with `noContact`; `wade` is only for water, deep snow and long grass |
| motion | nothing happens for too long: open `quiet.jpg` (pink = what it saw moving), give the people or props in the listed stretches something to do (make-set-video, "Motion that counts") and re-render them |
| weight | people make a big move and freeze: give them `carry`, `act` or `spring` from `weight.js` ("Movement with weight" in `prototypes/ricks-look/README.md`) at the listed times and re-render those seconds. Look yourself at props and hits: things fall with gravity, loads lag, a hit gets a frozen beat |
| rules | a RULEBOOK.md rule is broken; the message says which. Fix the script, page or mix. Never edit the check to pass |
| vanish | a label, card or prop blinks out for a frame (often every other frame): look at `qa/vanish.jpg`; often a GPU-accelerated 2D overlay canvas that fails to present a cleared frame in headless chunk renders, leaving a stale card on every other frame (use `getContext('2d', { willReadFrequently: true })` and a tiny pixel fill after `clearRect`, as episodes/dark/004-stuxnet does); otherwise two overlays on the same plane fighting (give labels `depthTest: false` and a `renderOrder`), a label toggled by a rounding test on the frame time, or a DOM overlay redrawn late; fix and re-render those seconds |
| flicker | a big one-frame pop = a surface vanishing (z-fighting) or a character jumping: apply "No glitching in motion" in make-set-video (MSAA composer target, near >= 0.05 / tighter far or log depth, texel-snapped shadow camera, slower shake and wheel spin) and re-render those chunks |

**Every WARN gets a look**: open `EP_DIR/qa/flicker.jpg` (before / pop / after, pops in magenta) and decide
each one: a blink, snow or sparks are fine; a flashing facade, ground vanishing, shadow swimming or a prop
jumping is a FAIL. Also: a `dark` stretch must be a dark shot on purpose (not the camera inside a
wall); a `freeze` must be a held end card; `guard` frames are ones the renderer could not get clean.
Check those times with frames from `ffmpeg -ss T -i video.mp4 -frames:v 1 -update 1 f.jpg`.

**What was put into something:** list every such pair in `window.QA.inside: () => [{ item, container }]` (cash in a bag, mud in a
tin, a letter in an envelope). Listed pairs FAIL when they poke out; pairs the check only guesses are a WARN, and it can miss some.

## 2. Claude review of the contact sheet

Open `EP_DIR/qa/contact.jpg` with the Read tool (about one frame per 1.5 s of every beat, labelled with
its time). Grade every frame against `RULEBOOK.md` sections 3 and 6:
- The first frame: one person, close, already doing the strange thing, clear with the sound off. The act or its result is on screen by 3 s.
- Every narrated action is shown happening, with faces toward the camera and people big in frame.

- Anything unrealistic or unreadable: blobs, placeholder boxes, broken proportions, mismatched styles.
- Characters floating, sinking into the floor, cut by walls/furniture, sitting on nothing, seen from behind.
- Text off screen, captions covering faces, labels overlapping.
- The camera inside geometry, empty or flat-looking frames, dull washed-out colour.
- Continuity: props or characters popping in/out between neighbouring frames that shouldn't.

Then open `EP_DIR/qa/legs.jpg` (the legs in every shot, close up) and `EP_DIR/qa/faults.jpg` if it exists. george, 28 Dec: "you often
miss how legs interact with objects - like bedsheets, chairs or walls" and objects "stick out of that container which looks bad". For
every tile ask: do the legs bend over the seat, not through it? Are both feet there and on the ground? Do legs in bed stay under the
sheet? Does anything cut through a leg? Then look at every bag, box, cup, drawer and car in the contact sheet: is what is inside
really inside? Animals, crowds and flat 2D card pages are not covered by the automatic check, so look harder there.

**Then compare it with a top creator's Short** (george, 2 Jan 2027): `python3 tools/side_by_side.py EP_DIR/video.mp4 --out EP_DIR/qa/side`. Open every `hook-N.jpg` and
`side-N.jpg`, ours on top, theirs below, and answer its six questions as a viewer choosing which one to keep watching. Look at anything marked LOOK. Write `EP_DIR/review.md`:
`Reference: <file>`, then one line each for FACES, CAMERA, SET, LIGHT, IMPACT, BODIES: `ours`, `level` or `theirs`, and why. Fix what you can of the "theirs" lines and render
those seconds again. Never commit the sheets or the reference videos (the repo is public).

Zoom in on anything doubtful by pulling the full-size frame at that time. Then add your verdict to
`EP_DIR/qa/qa.json` as `"review": {"result": "PASS" | "FAIL", "notes": [...]}`. FAIL means fix and re-run.

## 3. Deliver

Only when `qa.json` has `"result": "PASS"` and a PASS review. Check the upload note too (`python3 tools/check_rules.py EP --notes NOTE.md`), deliver as in CLAUDE.md, and mention any WARN you
judged fine in one line of the post if george might notice it.
