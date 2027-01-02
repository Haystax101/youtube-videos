# wagon2020 (episode dark/033): the red handcart with 99 phones (wagon2020.py)

All original geometry, no brands or logos; no credits owed. Baked with berlin_bridge2020's winter sun (toward the sun, three: (-0.8, 0.3, -0.35)),
so it is lit right travelling toward +x on the bridge. Load:
`W = await loadBakedSet(THREE, './sets/wagon2020/'); P = await pivotParts(THREE, W, './sets/wagon2020/')` (pivots2015.js).

## Axes and size (three coords)
Origin on the ground under the middle of the tub; the cart travels toward **+x** (handle in front), y up, z across.
Tub outer x -0.58..0.58, z -0.31..0.31, floor y 0.33, rim y 0.62. Overall with the handle in the pulling pose: x -0.60..1.40, top of the load y ~0.70.
Move the whole cart by moving `W` (rotation.y = 0 travels +x, PI travels -x). No contact shadow is baked (ground not exported): add a soft dark
blob under it, or let the page's live sun cast one.

## Moving parts (Groups from pivotParts; turn about their own local +Z)
| part | pivot (three) | use |
|---|---|---|
| `P.wFL`, `P.wFR` front wheels | (0.42, 0.15, -0.35), (0.42, 0.15, 0.35) | radius 0.15: `turn(distance / 0.15)` rolls FORWARD (toward +x) |
| `P.wRL`, `P.wRR` rear wheels | (-0.42, 0.15, -0.35), (-0.42, 0.15, 0.35) | same; R = +z (right of the direction of travel) |
| `P.handle` drawbar | (0.51, 0.18, 0) hinge on the front axle | baked raised 35 deg (pulling pose). `turn(+a)` LOWERS the grip, `turn(-a)` raises it (to ~75 deg when parked) |
Grip (pulling pose): centre (1.362, 0.777, 0), T bar along z, hands at z about +-0.08. If the artist's hand height differs, turn the handle so the
grip meets it: grip height = 0.18 + 1.04 * sin(35 deg - a). The whole load is in `atlas_body`: give `W` a small lag/sway (weight rule): the cart
starts a beat after the pull, rocks back 1-2 deg on the start, and rolls on a little when he stops.

## The 99 phone screens: ONE mesh, glow_scrw_glowphones, with its own UV atlas
- 98 phones stand in 14 rows of 7 on stepped grey foam, leaning back 50 deg, screens facing the REAR and up (normal about (-0.77, 0.64, 0));
  the 99th lies flat on the front foam, screen up. From behind or the side you see rows of screens like shingles (about half of each screen shows).
- `glow_scrw_glowphones` loads plain warm white like every glow (bakedset.js). To paint maps: give it your own material with a texture
  (MeshBasicMaterial, texture.flipY = false, as for glTF). Its UVs are a 10 x 10 grid of cells: phone i (0..98) uses cell column i % 10, row
  floor(i / 10), **row 0 at the TOP of the image**, each cell inset 4% / 3%; the screen's top edge is the cell's top. Phones 0-6 are the rear row
  (x -0.50), phone 97 is the front row's last, phone 98 the flat one. Cell aspect on the screen: 0.059 w x 0.125 h (so paint cells about 1 : 2.1,
  e.g. a 1000 x 2100 canvas). A simple map look: grey streets, a thick red line (the jam), a blue dot; stagger them a little per phone.
- Phone backs are mixed colours (black, white, blue, pink, teal, yellow, purple); a white charging cable hangs over the front rail.

## Cameras that work (three coords)
- rear three-quarter (screens visible): cam (-2.6, 1.3, 1.4) look (0, 0.4, 0); side: cam (-0.6, 1.0, 3.2) look (0, 0.4, 0)
- top-down insert on the screens: cam (-1.2, 2.2, 0.6) look (0, 0.45, 0)
- front (artist pulling, phone backs and the handle): cam (2.8, 0.9, 1.6) look (0.3, 0.45, 0)
