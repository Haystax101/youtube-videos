# clubroom2009: page coordinates (x right, y up, camera looks toward -z)

Source `../../clubroom2009.py` (+ `../../cpubake.py`). Load with `loadBakedSet(THREE, './sets/clubroom2009/')`. No pack models: no credit lines needed. Signs are invented.

## Page settings (tested)
- `userData`: `{ indoor: true, baked: true, noClouds: true, noSky: true, sky: '#22386f', skipTone: [G], sunDir: V(-1.6, 5.2, 4.6).normalize(), fog: ['#33507e', 60, 200] }`
- `light`: a copy of `BP.LIGHT_UMP` with `head: [1, 0.98, 0.95]`, `env.exp` 1.0.

## Room
- x -3..3, z 0 (open front) .. -4.5, floor y 0, ceiling y 3.0 (tubes at y 2.87, duct y 2.6..2.85 along z -3.98). Cut front edge at z 0.03..0.1.
- Doorway in the back wall: x 0.9..1.9, y 0..2.15, wall z -4.42..-4.69. No leaf (live prop, hinge x = 0.9, opens into the room). Nothing baked within 1 m of it on the floor except the scales at x 2.02..2.38, z -4.05..-4.4.
- Corridor behind it: floor z -4.65..-7.4, x -1.9..4.7, lit; people can stand at z -4.9..-6.8. Its back wall has a green TO THE PITCH sign and a fire extinguisher (x 1.78).
- Treatment table: centre (-1.1, -2.2), x -2.06..-0.14, z -1.86..-2.54, top y = 0.82, legs on the floor at x -1.94 / -0.26, pillow at x -1.99..-1.65 (y 0.87), green first aid box under it.
- Kit stalls on the back wall: x -2.98..-0.1, z -4.0..-4.5, bench top y 0.465 with its front edge at z -3.9, shirts 9, 10, 13, 14 (quartered) at y 0.9..1.55.
- Tactics board x 0.01..0.75, y 1.0..2.0, z -4.42 (drawing is baked); ball box below it (x 0.13..0.63, z -4.17..-4.43). Clock (1.4, 2.62, -4.42). First aid cupboard x 2.1..2.8, y 1.22..1.88, front z -4.26. Bin (2.72, -4.2).
- Right wall: bench x 2.5..3, z -0.35..-3.65, top y 0.465; hooks, shirts and towels above. Left wall: basins with taps at z -1.05 and -2.05 (rim y 0.9, x -3..-2.5), mirror, towels z -3.2..-3.5.
- Trolley with tape rolls and ice bucket (-2.42, -2.98), top y 0.87. Front corners: laundry (-2.62, -0.42), bottle crate (2.45, -0.35).
- Free floor: x 0..2.4, z -0.2..-3.9 and the strip z -0.2..-1.7 in front of the table.
- Above y 3.3: terrace in section with store bays and seats; below y -0.25: pipes, valves, hot water tank down to y -1.7.
