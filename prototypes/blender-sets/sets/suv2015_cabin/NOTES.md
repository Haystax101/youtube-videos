# suv2015_cabin (episode dark/032): inside a generic mid-size 2015 SUV (suv2015_cabin.py)

All original geometry, no brand, badge or logo (plain wheel hub, plain grille); no credits owed.
Load: `G = await loadBakedSet(THREE, './sets/suv2015_cabin/'); P = await pivotParts(THREE, G, './sets/suv2015_cabin/')` (pivots2015.js).

Axes (three.js): x right, y up, the car's NOSE toward -z. Cabin floor y 0 (the road is ~0.45 below it), centreline x 0, left-hand drive:
driver x -0.37, passenger x +0.37. Roof lining y ~1.31. Bake light: sun from the car's front-right (toward the sun (0.77, 0.45, -0.45)),
bright sky; matches highway2015 when the car drives toward highway +x (map: cabin -z = road +x, cabin +x = road +z).

## Windows are OPEN (no glass, nothing outside)
Windscreen opening: bottom edge y ~0.93 at z ~-1.0, top edge y ~1.31 at z ~-0.28, between the A-pillars (x ~+-0.7); glass plane faces up-forward
(normal (0, 0.89, -0.46)). Side windows: above the door sills (y 0.95..~1.28), front doors z -0.62..0.62, B pillar z ~0.66, rear doors z 0.7..1.55,
tailgate window open at the back. Put the moving highway behind (a rendered highway2015 layer, or the set itself around the cabin) and, if
wanted, a faint glass plane in the windscreen for the washer fluid streaks. Bonnet, cowl, wings and outside mirrors are baked (steel blue #3e6f9e,
same as traffic2015's SUV). Outer door skins and pillars are body colour, so a shot from just outside the driver's window works (frame above y ~0.25).

## Moving parts (Groups from pivotParts; turn about their own local +Z)
| part | pivot (three) | axis | use |
|---|---|---|---|
| P.w steering wheel | (-0.370, 0.800, -0.405) | (0, 0.423, 0.906) column, toward the driver | turn(+a) = wheel to the LEFT (anticlockwise seen by the driver); rim radius 0.185 |
| P.l driver-side wiper | (-0.040, 0.950, -1.000) | (0, 0.890, -0.457) out of the glass | parked along the glass bottom toward -x; turn(0..~1.75) sweeps it up the glass |
| P.r passenger-side wiper | (0.560, 0.950, -1.000) | same | same (parks just above the other blade) |
| P.g accelerator | (-0.250, 0.460, -0.800) hinge under the dash | (1, 0, 0) | turn(0..0.3) = pressed to the floor |
Washer jets on the bonnet: washer_L / washer_R below (spray up toward the glass, then the wipers).

## Marks (three coords; facings are unit vectors)
```
washer_L         (-0.250, 0.960, -1.200)  faces (0.000, 0.892, 0.451)  washer jet on the bonnet (spray rises toward the glass)
washer_R         (0.250, 0.960, -1.200)  faces (0.000, 0.892, 0.451)
cluster_screen   (-0.370, 0.899, -0.631)  faces (0.000, 0.371, 0.929)  0.34 w x 0.12 h instrument screen (speed, warnings): glow_scrw_glowscrCLUSTER
touchscreen      (-0.003, 0.850, -0.475)  faces (-0.118, 0.169, 0.978)  0.245 w x 0.150 h centre touchscreen: glow_scrw_glowscrTOUCH (3 mm in front of black glass)
vent_CL          (-0.192, 0.851, -0.491)  faces (-0.118, 0.169, 0.978)  centre vent 0.075 w x 0.11 h (air blows toward the cabin)
vent_CR          (0.185, 0.851, -0.446)  faces (-0.118, 0.169, 0.978)  centre vent 0.075 w x 0.11 h (air blows toward the cabin)
knob_VOL         (-0.137, 0.725, -0.452)  faces (-0.118, 0.169, 0.978)  radio volume knob, radius 0.02
knob_TUNE        (0.121, 0.725, -0.421)  faces (-0.118, 0.169, 0.978)  radio tuning knob, radius 0.02
climate_row      (-0.009, 0.666, -0.427)  faces (-0.118, 0.169, 0.978)  temperature knobs at x +-0.14 (blue cold left, red hot right), fan buttons between
vent_OL          (-0.620, 0.832, -0.472)  faces (0.000, 0.120, 0.993)  outer vent 0.12 w x 0.075 h
vent_OR          (0.620, 0.832, -0.472)  faces (0.000, 0.120, 0.993)  outer vent 0.12 w x 0.075 h
gear_lever       (0.000, 0.620, -0.200)  gear selector knob
brake_pedal      (-0.440, 0.200, -0.620)  brake pad (fixed)
wheel_centre     (-0.370, 0.800, -0.405)  faces (0.000, 0.423, 0.906)  steering wheel hub; rim radius 0.185 (tube 0.017); facing = column axis toward the driver
hand_L           (-0.529, 0.885, -0.445)  grip on the rim (10 o'clock)
hand_R           (-0.211, 0.885, -0.445)  grip on the rim (2 o'clock)
pivot_wipL       (-0.040, 0.950, -1.000)  faces (0.000, 0.890, -0.457)  wiper pivot; arm 0.56 long resting toward -x; sweep = positive turn about its node local +Z
pivot_wipR       (0.560, 0.950, -1.000)  faces (0.000, 0.890, -0.457)  wiper pivot; arm 0.54 long resting toward -x; sweep = positive turn about its node local +Z
gas_pad          (-0.250, 0.150, -0.705)  faces (0.000, 0.310, 0.951)  accelerator pad (node atlas_g, hinge at its origin; press = positive turn about local +Z, about 0.3 rad full)
hip_driver       (-0.370, 0.420, 0.120)  faces (0.000, 0.000, -1.000)  H-point (hip joint), sitter faces the nose (three -z); cushion top about y 0.37, feet on the floor mat
hip_passenger    (0.370, 0.420, 0.120)  faces (0.000, 0.000, -1.000)  H-point (hip joint), sitter faces the nose (three -z); cushion top about y 0.37, feet on the floor mat
```
- SCREEN PLATES (separate plain meshes, load warm white: give them the page's screen material): glow_scrw_glowscrTOUCH (centre touchscreen,
  the hackers' grinning faces go here), glow_scrw_glowscrCLUSTER (instrument cluster behind the wheel: speed needle / warning lights).
- Vents (air streaks / fluttering paper): vent_CL, vent_CR flank the touchscreen; vent_OL, vent_OR at the dash ends. Radio: knob_VOL (the one he
  can't turn down), knob_TUNE, six preset buttons between; climate knobs below.
- Seats: hip_driver / hip_passenger (sitter faces -z). Hands on the wheel: hand_L / hand_R (10 and 2); when the wheel turns, move the hands with P.w.
- Dressing: a soda cup with a straw in the cupholder, a phone + cable in the tray, a notepad on the passenger seat, a backpack and a blue jacket
  on the back seat, seat belts hanging from the B pillars.

## Good cameras (three coords)
- passenger seat on the driver: cam (0.36, 1.02, 0.22) look (-0.42, 0.95, 0.0), vertical fov ~85-90 (the driver fills the left half)
- thumbnail idea (face + touchscreen in one frame): cam (0.34, 0.98, 0.12) look (-0.22, 0.93, -0.22): driver's face left, screen right
- back seat, dash + screen + wheel + wipers: cam (0.05, 1.12, 1.05) look (-0.1, 0.85, -0.8)
- footwell on the pedals: cam (-0.24, 0.2, -0.25) look (-0.33, 0.16, -0.72) (feet/shoe come in from +z)
- over the driver's shoulder on the touchscreen: cam (-0.1, 0.95, -0.15) look (0, 0.84, -0.52)
- outside over the bonnet through the windscreen: cam (-0.2, 1.5, -2.3) look (-0.37, 1.0, 0.1)
Avoid: below the floor, behind the tailgate, the wheels/underbody from outside (not modelled: this is a cabin set; use traffic2015's SUV for exteriors).
