# Model-vertical test clips (29 Dec 2026)

george picked "Planes, then a car chase". Two 16 s clips, both on the 060 template page with imported models:

- `prototypes/jet-ship`: the Alraigo landing, 1983. Sea Harrier (mgg8, CC0) on a container ship. `prep.py` paints the shipping-line logos out of the ship's texture.
- `prototypes/porsche-chase`: the Belgrade Phantom, 1979. Porsche 930 (Lionsharp, CC BY) with plate, stickers and roof panel removed; the night square
  (`SQ`), police cars, buses and crowd are all built from the pack and can be reused. The night look is the `day` preset override in `chase.html`.

Rebuild: `python3 prototypes/ricks-look/vertical-test/fetch.py` (models go to `assets/ext`, git-ignored, so render locally, not on GitHub), then
`RENDER_GL=swiftshader node pipeline/render_set.cjs DIR --workers 3`, `bash DIR/audio.sh DIR` (needs `assets/sfx`), and mux.
`jet-ship/prep.py` needs running once after fetching the ship. `prep.py voice` was for the first take and is not needed for the committed timeline.

Good to know: `carchase.js` takes any model through `o.model`; put its seats in `CC.SEATS`. More than 3 browsers at once runs this container out of memory.
