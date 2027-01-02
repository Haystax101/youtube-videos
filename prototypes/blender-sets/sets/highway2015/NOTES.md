# highway2015 (episode dark/032): six-lane urban highway, late afternoon (highway2015.py)

All original geometry, no credits owed. Load: `G = await loadBakedSet(THREE, './sets/highway2015/')`, then
`P = await pivotParts(THREE, G, './sets/highway2015/')` (pivots2015.js) for the gantry and the overpass.
No sky is baked: give the page a bright blue sky (the bake used #b8d4ff). Sun of the bake: direction TOWARD the sun (three) (0.45, 0.45, 0.77),
i.e. ahead-right of our traffic, about 27 deg high; put the page's live sun there so character / car shadows match the baked ones.

## Axes (three.js): x along the road, y up, road surface y 0
| | z centre | traffic |
|---|---|---|
| our lane 1 (fast, next to the median) | +2.4 | toward +x |
| our lane 2 | +6.0 | toward +x |
| our lane 3 (slow, next to the drop) | +9.6 | toward +x |
| opposite lanes | -2.4, -6.0, -9.6 | toward -x |
Lane width 3.6. Yellow edge line z +-0.75, dashes at z +-4.2 and +-7.8 (3 m dash, 12 m cycle), white edge line z +-11.3.
Median jersey barrier z -0.3..0.3 (0.81 high). Outer barriers z +-11.6..12.2. NO SHOULDER on either side of our carriageway: 0.35 m of
asphalt between the lane line and the barrier. Beyond our outer barrier (z > 12.2) the deck edge and a retaining wall drop 6 m to grass
(y -6), a fence at z 19.5, trees, then (backdrop) a frontage road, power lines and houses. Beyond the opposite barrier: grass verge at road
level, a fence at z -18.5, trees, then the city.

## Motion: a repeating road tile (not one long strip)
- `atlas_a` is ONE 48 m tile (x -24..24) that chains seamlessly (markings, barrier joints, poles repeat every 48 m; it was baked between
  two copies of itself, so the light matches at the seams). Clone it: `for (k of [-3..6]) { c = tile.clone(); c.position.x = k * 48 }` and
  scroll: `x_k = k*48 - (speed*t mod 48)`. Keep the camera/car still in x and move the road, or move the car and wrap tiles ahead of it.
  One light pole per tile on the median at tile x 0 (arms over both carriageways, lamp heads at y ~12.3); a bridge expansion joint
  across our carriageway at tile x 0.
- `atlas_f` backdrop (city on -z from z -55, skyline z -240..-330; houses, trees, frontage road and power poles on +z below the drop):
  static, x -400..400. For parallax slide it at 5-15% of the road speed, or leave it still (it is far).
- `atlas_gantry` (P.gantry): overhead sign gantry over OUR carriageway (legs at z 0 and z +12.35, signs face -x toward our oncoming
  traffic, sign bottoms y ~6.1). Baked at x 600: set `P.gantry.position.x` to put it on the road and move it with the tiles.
  Invented signs: "Riverside Pkwy / EXIT 1/2 MILE" with "EXIT 31B" tab over lane 3 (+ yellow EXIT ONLY), "DOWNTOWN / Lake St Elm Ave" over lane 2.
- `atlas_over` (P.over): concrete overpass across all lanes, 11 m wide along x, girders' underside y ~4.7, parapet + fence on top
  ("Oak Hill Rd" plate), piers at z 0 and +-14. Baked at x 700: set `P.over.position.x` (e.g. 150 ahead, approaching).

## Good cameras (three coords)
- side of the car in lane 3, from over the drop: cam (0, 2.3, 15.5) look (0, 1.2, 6)  (the outer barrier passes in front of the wheels)
- low chase in lane 3: cam (-9, 0.5, 8.2) look (10, 1.1, 8.5); low front looking back: cam (9, 0.7, 10.6) look (-5, 1.0, 8.0)
- driver's window view (inside the car in lane 3, looking left): cam (0, 1.25, 8.9) look (0, 3, -30): median, pole, city
- passenger window view (looking right): cam (0, 1.25, 10.2) look (0, -3, 45): outer barrier, drop, houses
Vehicles: sets/traffic2015 (same sun). Avoid: looking straight down over the drop from high up at x beyond +-400 (backdrop ends).
