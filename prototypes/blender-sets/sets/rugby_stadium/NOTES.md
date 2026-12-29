# rugby_stadium: page coordinates (x right, y up, camera looks toward -z)

Source `../../rugby_stadium.py` (+ `../../cpubake.py`). Load with `loadBakedSet(THREE, './sets/rugby_stadium/')`; it also reads `crowd.json`.
No pack models: no credit lines needed. All sponsors, signs are invented; the ground has no name, only RUGBY with ball icons (drawn live by `bakedset.js` from `signs` in `crowd.json`, see `../../rugby_stadium_paint.py`).
Club match (no St George or Italian flags in the crowd): `loadBakedSet(THREE, './sets/rugby_stadium/', { albedo: { e: 'club_e', f: 'club_f' } })`.

## Page settings (tested)
- `userData`: `{ indoor: true, baked: true, noClouds: false, noSky: false, skipTone: [G], sunDir: V(-0.5, 0.95, 0.62).normalize(), fog: ['#cfe3f7', 60, 420] }`
- `light`: a copy of `BP.LIGHT_UMP` with `head: [1, 0.99, 0.97]`, `env.exp` 1.0, `env.fog` = the fog above. The page's own sky dome shows through the corner gaps.
- The sun comes from front left, high; baked shadows fall to the right and away from the camera, live ones match with that `sunDir`.

## Crowd (3,000 people from 144 baked ones)
- Groups `atlas_e` and `atlas_f` (every other person): move them up and down against each other as in 045, or call the built-in
  `G.userData.crowd(t, wild)` from `userData.update`: eight groups (`bob_e0..3`, `bob_f0..3`) bob at different phases; wild 0 = murmur, 1 = everybody jumping (9 cm). Use one or the other.
- Nobody faces away: only the fronts of people exist. Do not put a camera inside or behind the stands.
- Closest good crowd close-up: `frame(V(-6, 4.5, -16), 5, 5, 4)`; the first row's heads are at y 2.4, z -14.

## Pitch (grass y = 0; blades up to 4 cm around x -17..21, z -10..13; own atlas `n`, ink class occluder)
- Touchlines z = -9 and z = 9. Try lines x = 16 and x = -30; dead ball lines x = 20.5 and -34.5.
- Solid lines across at x = 6.5 (22), -7 (halfway), -20.5 (22); dashed ten metre lines x = -1 and -13; short dashes along x at z = +-6.4.
- Mown bands 3 m wide, edges at x = ... -7.5, -4.5, -1.5, 1.5, 4.5, 7.5 ... RUGBY painted in both in-goals, readable from the camera side.
- Ground ends at z = 22 behind the camera.
- Posts: x = 16 (and x = -30), uprights at z = -2.8 and 2.8, bar centre y = 3.0, tops y = 9. Eight-sided blue pads, radius 0.31, y 0..1.95.
- Corner flags at x 16 / -30, z +-9.12.

## Far touchline
- Dugouts centred x = -4 (HOME, navy and red) and x = 4 (AWAY, blue): 4.3 m wide, inside x +-2.1 of the centre, step z = -9.93, back wall z = -11.35.
  Five bucket seats at centre + (-1.63, -0.815, 0, 0.815, 1.63), seat centre z = -10.66, front edge z = -10.38, top of the cushion y = 0.50, floor y = 0.06. Roof front edge y 1.86..2.18 at z = -9.86.
- Between them: red medical bag (-1.05, -10.3), spare balls (-1.5, -10.4), cooler (-0.2, -10.95), water carriers (0.35, -10.1), (1.0, -10.45), blank-ish tactics board (1.15, -11.15).
  Outside: water (-6.75, -10.2), (-7.5, -10.5); green medical bag (7.0, -10.5); cones x 8.2..9.1; ball bin (-8.6, -10.75); TV cameras (10.6, -10.6) and (-12.2, -10.6); photographers x 13.2, 14.2, -15.3, -16.4.
- Free for live people on the touchline: z -9.0..-9.8 everywhere, z -9..-10.2 at x 5..6.5 and -6..-1.6 in front of the dugouts.
- Ad boards z = -11.75 (0.1..1.05 high), at the ends x = 22.7 and -36.7. Front wall of the stands z = -13, 1.3 high, rail to y 1.9.

## Stands
- Lower tier y 1.15..6.4, z -13.5..-24; hospitality glass; ribbon board z = -21.5, y 9.7..10.65; upper tier y 10.1..16; roof edge z = -16.2, y 22..23.
  Right stand front x = 24, left stand front x = -38, corners cut at 45 degrees with the big screens behind them (`plates.js`). The end stands run to z = 17.
