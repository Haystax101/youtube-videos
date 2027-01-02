# office2020 (episode dark/033): the map company's office, outside, a glass block on a Berlin street corner (office2020.py)

All original geometry (street kit `berlin2020.py`), no credits owed. **No real logo or company name**: the sign over the door is an invented mark
(three dots: teal, coral, violet on a dark panel), repeated on a low stele by the door. Never add the real company's logo or colours.
Load: `G = await loadBakedSet(THREE, './sets/office2020/'); P = await pivotParts(THREE, G, './sets/office2020/')` (pivots2015.js). Prop: sets/wagon2020.
No sky baked (bake used #aebccf). Sun of the bake, direction TOWARD the sun (three): (-0.6, 0.35, 0.55) normalised: low (about 22 deg) from the
front-left, so the facade is half lit and the trees / bike hoops throw long shadows across the pavement toward +x and -z. Match the live sun to it.

## Axes (three.js): x along the street, y up, z across; camera side is +z
- Main road z -3..4 (centre line z 0.5), y 0. Office-side pavement z -3.0..-8.0 (kerb z -3.15, cobble strip z -3.3..-4.1, slabs beyond), top y 0.14.
  Opposite pavement z 4.0..8.5. One-way side street x 22..27 running to -z (zebra across its mouth at z -4..-7), side pavements x 20..22, 27..29.
- Office: x -16..20, facade (glass plane, NOT baked) at z -8.0 facing +z; side facade at x 20 facing +x (z -8..-30). Lobby floor y 0.15, 5 m high;
  six upper floors every 3.6 m (y 5.0, 8.6 ... 26.6 roof). Each floor is open: carpet, ceiling light panels (glow_bulbc_*), round columns, two rows
  of desks with monitors and chairs at z -10.4 and -15.0, plants at the glass, coloured meeting-room walls at z -21.5.
  For glass, add a faint live plane (opacity ~0.15, slightly blue, a soft env reflection) at z -7.99 over x -16..20, y 0..26.6, and at x 20.01.
- Neighbours: Altbau blocks at x -38..-16 and -58..-38 (facades z -8), at x 29..69 across the side street, a row of blocks across the main road
  (facades z 8.5 facing -z), and a block closing the side street at z -46.

## Marks (three coords)
```
door_path        (2.000, 0.140, -5.000)  in front of the revolving door (door centre x 2, z -9.4)
sign             (2.000, 3.350, -7.800)  faces (0, 0, 1)  invented three-dot sign over the entrance, 3.4 w x 0.95 h (no letters)
door             (2.000, 0.000, -9.400)  revolving door centre; drum radius 1.45, wings 2.3 high
glass_front      (2.000, 13.300, -8.000)  faces (0, 0, 1)  front glass plane z -8.0: x -16..20, y 0..26.6 (not baked)
glass_side       (20.000, 13.300, -19.000)  faces (1, 0, 0)  side glass plane x 20: z -8..-30, y 0..26.6
```
- **Walk lines** (wagon past the entrance, travelling +x): pavement z -4.8, y 0.14, clear from x -30 to x 18 (the bike hoops at x -7.5..-4.2 sit at
  z -4.0: keep the wagon at z -4.9..-5.2 there; tree grates at x -12 and 14, z -4.2). Or on the road next to the kerb: z -1.8, y 0, x -50..50.
- Furniture: bike hoops + 3 bikes x -7.5..-4.2 z -4.0; bench (8.5, 0.14, -7.3) facing the street; planters at x -3, 7, 17.5 (z -7.4); bollards at
  x 21.5, z -3.6..-6.0; modern street light (-1.5, 0.14, -3.5); orange bin (11, 0.14, -3.5); the stele (5.2, 0.14, -6.6).

## Moving part
`P.door` (revolving door wings, pivot (2, 0, -9.4), axis +y): `turn(a)` spins them (a = t * 0.8 for a slow push). Wings are pale blue-grey
"glass" panels in aluminium frames; the drum top and its curved side frames are static.

## Good cameras (three coords)
- across the road at the whole office (wagon on the pavement below the sign): cam (0, 1.5, 6.5) look (2, 5, -8)
- walking shot along the pavement: cam (-9, 1.2, 1.5) look (4, 1.6, -5); low tracking: cam (-14, 0.4, -2) look (6, 1.0, -4.8)
- the entrance and sign straight on: cam (2, 1.4, 0.5) look (2, 2.0, -8)
- corner from across the side street (both facades): cam (32, 1.6, 7) look (12, 8, -12)
- looking up the glass from the kerb: cam (-4, 1.4, -1) look (2, 14, -8); lobby through the glass: cam (-2, 1.6, -3.2) look (3, 1.6, -14)
Weak: from the street the upper-floor desks are mostly hidden by the floor edges (you see ceilings, panels, plants and the coloured back walls);
the interiors are bright compared with the street; a faint glass plane tones them down.
