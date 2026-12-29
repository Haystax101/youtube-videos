# Dark styles for the tech story channel (stills, 29 Dec 2026)

george found the flat-bots test not professional enough and wants sleek, dark, serious, polished. Four stills of one moment, numbered as in the list he was sent
(3, screen story, was dropped). He picks which ones get a 10 s clip.

- `1-graphics.html`, `4-data.html`: plain HTML and SVG on `base.css` (near-black, one lime accent, Inter Display).
- `scenes.py laptop|robot OUT.png APP.png [samples] [percent]`: Blender Cycles on the CPU (`pip install bpy`, Python 3.11). `2-cinematic.html` and `5-robots.html` add the
  caption. `appscreen.html` is the app window texture (render it 1600x1000 first).
- 1080x1920 at 48 samples took 103 s (laptop) and 157 s (robot) a frame on 4 cores; 432x768 at 32 samples took 13-15 s.
- `node shot.cjs PAGE OUT.png [w h]` takes a still. Pages read their pictures from /tmp/w/ds.
