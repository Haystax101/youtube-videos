# cityflat2020 (episode dark/033): the artist's Berlin studio / workshop (cityflat2020.py)

All original geometry (street kit `berlin2020.py` for the view outside), no brands or logos; no credits owed.
Load: `G = await loadBakedSet(THREE, './sets/cityflat2020/')`. Cut-open front: put the camera anywhere at z > 0 or inside the room.
Light of the bake: low winter sun through the back window, TOWARD the sun (three) (-0.35, 0.6, -1.0) normalised (it comes in from the back,
so the artist standing behind the table is back-lit with a bright edge; the sun patch and the window bars' shadows fall on the floor in front of
and under the table), a cool skylight through the window, a dim warm front fill, and the hanging work lamp over the table (glow_bulb_glowlamp).

## Axes (three.js): x right, y up, front +z open (cut at z 0)
Room x -3.0..3.0, floor y 0, ceiling y 3.2 (stucco cornice, ceiling rose over the table), back wall face z -4.4 (warm grey plaster), left wall
plaster with a big abstract print, right wall bare brick with metal shelves of boxes (x 2.8, z -0.9..-2.1). Floor: wide boards running front to back.
Outside the window: the street four floors down, a blue-grey Altbau facade across the road (z -28), sky beyond.

## Marks (three coords)
```
table            (0.100, 0.760, -2.000)  work table top centre, top y 0.76, 2.5 wide (x) x 1.25 deep
stand            (0.100, 0.000, -3.000)  faces (0, 0, 1)  the artist stands behind the table facing the camera; red stool just behind-right (0.3, 0, -3.05)
window           (-0.600, 1.850, -4.400)  faces (0, 0, 1)  window opening x -1.35..0.15, y 0.95..2.75; radiator under it, plant to its right
laptop           (-0.900, 0.760, -2.420)  open laptop, screen toward the artist (glow_scrw_glowlaptop)
stove            (-2.550, 0.000, -3.950)  teal tiled stove in the back-left corner, top y 2.3
```
- Table dressing: 40 phones lying screen-up in 4 rows of 10 (x -0.8..1.0, z -1.67..-2.39), each with a charging cable running to the front,
  two power strips at the front edge (z -1.48), a cable tangle down both table ends to the floor, SIM cards / trays / a punched SIM card at the
  back-right (about (0.8, 0.76, -2.45)), a box of more phones at the right end (1.05, 0.76, -1.8), a mug. Floor: a red rug front-left, a crate of
  phone boxes front-right (1.6, 0, -0.8).
- **Table screens:** ONE mesh `glow_scrw_glowtable` with the same 10 x 10 UV cell atlas as wagon2020 (texture.flipY = false; phone i uses column
  i % 10, row floor(i / 10), row 0 at the top of the image). Phone 0 is front-left, the index runs along x then back (i = row * 10 + column, row 0
  nearest the camera). Screen tops point to the back wall, so the maps read upright from the front camera. Cells 40-99 are unused.

## Good cameras (three coords)
- wide, the whole room: cam (0, 1.55, 3.0) look (0, 1.1, -2.6)
- three-quarter from front-right (stove, prints, window, table): cam (1.4, 1.5, 0.8) look (-1.2, 1.2, -3.6)
- over the table at the phones (insert): cam (0.6, 1.45, -0.2) look (0.1, 0.8, -2.2); top-down: cam (0.1, 2.2, -1.0) look (0.1, 0.76, -2.0)
- window and the street: cam (0.5, 1.4, -1.0) look (-0.6, 1.8, -4.4)
- behind the artist toward the open front (shows the cut edge and the page's background): avoid, or fill the front with a dark matte.
