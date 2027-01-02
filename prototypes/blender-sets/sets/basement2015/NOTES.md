# basement2015 (episode dark/032): the hackers' basement den (basement2015.py)

All original geometry, no credits owed; every sticker, poster and label is invented. Load: `G = await loadBakedSet(THREE, './sets/basement2015/')`.
Axes (three.js): x right, y up, front +z (open, cut-open front at z 0); room x -3.2..3.2, floor y 0, back wall face z -4.6,
joist undersides y 2.35 (subfloor 2.55; the ceiling starts at z -0.6). Lit by: late sun through the small back-wall window (the shaped light,
a bright band on the rug), warm string lights, a floor lamp, a bare bulb, soft front fill kept dim so the corners stay darker.

## Marks (three coords; facings are unit vectors)
```
string_lights    (0.000, 2.150, -1.300)  string-light bulbs: glow_bulb_glowstring (warm; flicker them gently)
window           (-1.800, 1.960, -4.600)  faces (0.000, 0.000, 1.000)  basement window in the back wall, x -2.45..-1.15, y 1.7..2.22; daylight comes in through it
seat_L           (-0.470, 0.500, -3.500)  faces (0.000, 0.000, 1.000)  hip point of the left sitter, faces the camera (+z); seat top y ~0.52, feet on the rug at z ~-2.55
seat_R           (0.470, 0.500, -3.500)  faces (0.000, 0.000, 1.000)  hip point of the right sitter
laptop_A         (-0.433, 0.562, -2.141)  faces (-0.115, 0.276, -0.954)  0.30 w x 0.185 h laptop screen (glow_scrw_glowscrA), faces the sitter
laptop_B         (0.436, 0.562, -2.141)  faces (0.096, 0.276, -0.956)  0.30 w x 0.185 h laptop screen (glow_scrw_glowscrB), faces the sitter
wall_monitor     (1.750, 1.450, -4.521)  faces (0.000, 0.000, 1.000)  1.06 w x 0.60 h big monitor on the back wall (glow_scrw_glowscrTV)
stairs           (2.780, 0.000, -1.400)  foot of the stairs (they rise toward the back wall along x ~2.78)
dartboard        (3.140, 1.650, -1.250)  faces (-1.000, 0.000, -0.000)  dart board on the right wall, radius 0.26
radio_unit       (-2.944, 0.980, -2.097)  faces (-0.969, 0.000, 0.247)  car head unit (the radio they hacked) on the bench; 0.10 x 0.055 screen glow_scrw_glowscrRADIO
bench            (-2.900, 0.950, -2.200)  workbench top centre (left wall), top y 0.95; radio test rig, power supply, multimeter, soldering station
sun_beam         from (-1.800, 1.960, -4.600) travelling (0.187, -0.636, 0.748)  lands on the floor about (-1.224, 0, -2.294)  (dust motes along it)
```
- Sitters: hips at seat_L / seat_R, facing +z (the camera). The laptops sit on the coffee table (top y 0.425, x -0.75..0.75, z -1.89..-2.51)
  with their screens toward the sofa and stickered lids toward the camera; the sitters lean forward to type, or the page gives them their own
  laptops on their laps. Coffee-table clutter: an open pizza box (centre), cans, a coffee mug, a snack bag.
- SCREEN PLATES (separate plain meshes, load warm white: give them the page's screen material): glow_scrw_glowscrA (left laptop),
  glow_scrw_glowscrB (right laptop), glow_scrw_glowscrTV (wall monitor), glow_scrw_glowscrRADIO (the car radio on the bench).
  Other glows: glow_bulb_glowstring (string lights), glow_bulb_glowlamp (floor lamp), glow_bulb_glowbulb (bare bulb), glow_redl_* (power-strip
  and water-heater pips).
- Dust: add motes along sun_beam (from the window toward the floor patch); a faint light shaft plane along it sells it.
- Other props: floor lamp (-1.45, 0, -3.55), purple beanbag (1.75, 0, -1.55), mini fridge (-2.75, 0, -0.6), metal shelf on the left wall
  at z -3.95, water heater (2.75, 0, -4.15), stairs up along the right wall from z -1.4 to -4.45, red stool (-2.45, 0, -2.0) at the bench,
  power strip on the rug (0, 0, -2.75) with cables to both laptops and the wall monitor, pizza boxes on the floor (-1.35, 0, -1.9).
## Good cameras (three coords)
- wide: cam (0, 1.45, 2.6) look (0, 1.0, -2.8); sofa two-shot: cam (0.2, 1.05, -0.4) look (0, 0.85, -3.4)
- over the sofa onto the laptops: cam (0, 1.15, -3.2) look (0, 0.5, -2.1); the wall monitor: cam (0.2, 1.3, -1.2) look (1.75, 1.45, -4.6)
- bench / radio rig: cam (-1.4, 1.35, -1.2) look (-2.9, 0.95, -2.2); window + beam: cam (0.3, 1.2, -0.8) look (-1.8, 1.9, -4.6)
Avoid: above y 2.6 (dollhouse slab), looking out of the open front (z > 0), the far side of the stairs.
