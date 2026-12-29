# Flat bots: daily tech story look (test, 29 Dec 2026)

A 15 s test for a possible fourth channel: one tech story a day as flat 2D animation. **Not approved by george yet.**
Canvas2D only, no 3D: 456 frames render in about 15 s on the cloud machine.

- `bots.js`: palette and cast. `inspector()` (robot with one eye and a bowler hat), `person()` (waist up, talking mouth), props, easing.
- `page.html`: the four scenes of the test, captions, circle wipes. Every frame is a function of time: `draw(t)`. Open with `?play` to watch.
- Steps: `script.json` -> `python tools/chatterbox_voice.py prototypes/flat-bots` (Python 3.11, `kokoro-onnx==0.6.1`) -> `words.py` (real word times and mouth
  loudness, also a check that the voice says the script) -> `./sheet.sh 0,1,2` for stills -> `./build.sh SFX_ROOT` (release `sfx-v1`).
- Keep: a new setup every 2-3 s, camera always drifting, captions at y 1620, name tags fixed to the screen.
- `tools/check_still.py` reads 71% here. It tracks whole-picture movement, so a flat scene with busy characters still scores as still.
- Avoid a yellow one-eyed pill body: it reads as a Minion.
- News claims: at least two reports, the company's side in the video, and an unproven or loaded word ("spyware") only with who said it.
