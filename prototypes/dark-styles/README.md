# Dark styles for the tech story channel (stills, 29 Dec 2026)

george found the flat-bots test not professional enough and wants sleek, dark, serious, polished. Four stills of one moment, numbered as in the list he was sent
(3, screen story, was dropped). He picks which ones get a 10 s clip.

- `1-graphics.html`, `4-data.html`: plain HTML and SVG on `base.css` (near-black, one lime accent, Inter Display).
- `scenes.py laptop|robot OUT.png APP.png [samples] [percent]`: Blender Cycles on the CPU (`pip install bpy`, Python 3.11). `2-cinematic.html` and `5-robots.html` add the
  caption. `appscreen.html` is the app window texture (render it 1600x1000 first).
- 1080x1920 at 48 samples took 103 s (laptop) and 157 s (robot) a frame on 4 cores; 432x768 at 32 samples took 13-15 s.
- `node shot.cjs PAGE OUT.png [w h]` takes a still. Pages read their pictures from /tmp/w/ds.

## Animated trials (29 Dec)
- `kit.py` shared Blender pieces, `anim.py laptop|robot OUT FRAMES [samples] [percent]` the 10 s trials (every frame worked out from its time; `GPU=1` = Metal on the Mac).
- `overlay.cjs WORDS.json OUT` transparent captions, `mix.py laptop|robot SFX_ROOT OUT.wav` sound (voice from `../flat-bots/voice.wav`), `assemble.sh` joins them (paths are scratch paths).
- GitHub: write jobs into `blender-request.txt` and push; frames land in pre-release `frames-<run id>`.
- 1080x1920, 24 samples, 24 fps: MacBook M1 Pro 9.3 s a frame (laptop), about 10 s (robot, 4 frames timed); GitHub machine 78 s and 110 s.
- 48 samples doubles the time with no visible gain. 67% size nearly halves it, slightly rougher. EEVEE is about 2.5 s a frame but the lens glass hides the iris.
- Preview first at `6 25` (samples, percent): about 1.6 s a frame, enough to judge motion.
