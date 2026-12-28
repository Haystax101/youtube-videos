# Model pack

`prototypes/ricks-look/models/pack/*.glb`: detailed CC-BY / CC0 models for the Ricks look, made small enough to commit.
Pages use them through `A.loadModel(name)` in `prototypes/ricks-look/assets.js`; the list is `prototypes/ricks-look/models/catalog.js`.

Add a model:
1. Find it on Sketchfab (downloadable, licence CC0 or CC-BY) or Poly Haven (CC0). Skip real brands and logos, game or film rips, uploads
   that embed bought assets, "NoAI" tags and descriptions that forbid re-uploading.
2. Add its uid to `sources.json` as `sf_<name>` (Poly Haven: nothing to add, the source id is `ph_<asset id>`), and an entry to `models.json`:
   `src`, `group`, and where needed `size` ([axis, metres], for files not in metres), `rot` (degrees; front to +z, vehicle nose to +x),
   `keep` / `drop` (node name patterns, to pull one item out of a set), `body` (paint material pattern), `tris`, `err`, `note`.
3. `python3 tools/model-pack/fetch.py`, install the tools (`npm i --no-save @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp`),
   `node tools/model-pack/pack.mjs --only <name>`, then `node tools/model-pack/pack.mjs --catalog` (needs every source fetched).
4. Look at it: `node prototypes/ricks-look/models-gallery/sheet.cjs out.jpg <name>` (plain light, arrows show the axes) and a `pack_*` tile in
   `prototypes/ricks-look/sets-test` (full look). Skins and animations are removed, so this is not for rigged characters.
