# traffic2015 (episode dark/032): SUV, semi truck, box truck (traffic2015.py)

All original geometry, no badges, logos or plate text; no credits owed. Baked with highway2015's sun (toward the sun (0.45, 0.45, 0.77)),
so they light correctly driving toward +x; turned round (rotation.y = PI) their sunny side faces away from the sun (fine at a distance).
Load: `V = await loadBakedSet(THREE, './sets/traffic2015/'); P = await pivotParts(THREE, V, './sets/traffic2015/')` (pivots2015.js).

## Bodies (Groups to move; origin on the ground, nose toward +x)
- `P.suv`: the reporter's SUV, same steel blue (#3e6f9e) as suv2015_cabin. 4.8 long (x -2.4..2.4), 1.84 wide, roof rails y ~1.78.
  Origin under the middle. Put it in lane 3: `P.suv.position.set(x, 0, 9.6)`.
- `P.semi`: red long-nose tractor + white 16 m trailer (teal/orange stripe). Origin at the tractor's drive axles: nose x +6.6, trailer rear
  x -17.1 (23.7 long), 2.6 wide, trailer top y 4.05, chrome stacks y 4.2.
- `P.box`: yellow box truck with a white box (red/blue stripe). Origin mid-frame: x -6.5..4.3, 2.5 wide, 3.85 high.
Baked at z 0 / -40 / -80 apart: always set position (and hide any you do not use).

## Wheels (separate spinning nodes, symmetric, one each)
`P.wsuv` (R 0.36) and `P.wsemi` (R 0.52) float at y 30 where they were baked: hide them (`.visible = false`) and clone one per position
into the body with `clonePart(THREE, P.wsuv, P.suv, [x, R, z])`; then `w.userData.turn(distance / R)` rolls it forward (toward +x).
Body-local positions [x, y, z]:
- SUV (wsuv): [1.35, .36, -.8], [1.35, .36, .8], [-1.35, .36, -.8], [-1.35, .36, .8]
- semi (wsemi): steer [4.75, .52, +-1.0]; drive axles x .15 and -1.2, trailer axles x -9.3 and -10.55, each with duals at z +-0.72 and +-1.06
- box (wsemi): steer [2.6, .52, +-1.0]; rear x -2.9 with duals at z +-0.72 and +-1.06
No contact shadow is baked under the bodies (the ground was not exported): add a soft dark blob under each, as car1904.js does.
