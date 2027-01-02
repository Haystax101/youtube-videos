# Blender-built sets (started 28 Dec 2026)

Dense, cut-open sets scripted in Blender and baked for the Ricks-look renderer (george, 28 Dec: "the world models are super detailed.
how could we mimic that?"). First set: `dressing1959.py`, a 1959 hockey dressing room under the grandstand (for a Jacques Plante mask story).

1. **Model:** a set is one Python file on top of `bset.py` (bevelled boxes, lathes, pipes with rounded corners, cut-section prisms, cloth sheets,
   raised lettering, models from `../ricks-look/models/pack`). Materials are procedural paint, wood, leather, cloth and concrete with worn edges and grime.
2. **Look at it (about 6 s a view):**
   `blender -b --factory-startup -P dressing1959.py -- preview /tmp/p.png wide,mid,left,right 45 12`
3. **Bake:** `blender -b --factory-startup -P dressing1959.py -- bake /tmp/bk 4096 2048 40`, then
   `.venv/bin/python pack.py /tmp/bk sets/dressing1959`. Draft: `2048 1024 32` (about 3 minutes on the M1 Pro). Faces no eye point
   (`EYES`) can see are dropped first, so add eye points when a shot goes somewhere new.
4. **Use it:** `loadBakedSet(THREE, './sets/dressing1959/')` in `bakedset.js`. Paint, soft shadows and bounced light are in the textures; the page's sun only adds
   live character shadows (`userData.baked` in the page turns those on). Room box: x -2.1..2.1, z 0 (open front) to -3.2, floor y 0;
   door to the rink x 0.3..1.34 in the back wall.
5. **Test clip:** `clip/` (page copied from episode 043). `METAL=1 node rend.cjs stills 0.2,4.2` renders on the Mac's GPU; `clip.html#compare` is the
   side-by-side with the umpires' room of episode 043.

Mac setup: Blender 5.3.1 from Homebrew in `~/Applications` (the login is not an admin account). One heavy job at a time.
Models used from the pack need their CC BY credits in the video description: the bake prints the list, `clip/CREDITS.txt` has the lines.

## Sets baked on Linux (28 Dec 2026): `rugby_stadium.py`, `clubroom2009.py`
`cpubake.py` runs bset scripts with the `bpy` pip module on the CPU (`BL/bin/python SET.py -- preview|bake ...`, same arguments as above) and adds
crowds that share textures: groups named `v_<atlas>_<nnn>` are baked once each and repeated by `bakedset.js` from `crowd.json`
(3,000 fans cost the texture of 144; `G.userData.crowd(t, wild)` bobs them). Coordinates, page settings and screen plates: `NOTES.md` in each set folder.
A stadium bake at `4096 2048 20` takes about 30 minutes on 4 cores. Cloth made with `S.grid` must wind toward the viewer (use the scripts' `hang`), or it bakes dark.
Two boxes sharing a face plane bake black where they overlap: offset them.

## Use a baked set in a new Short (template: `episodes/045-goalie-mask`)
Sets ready to use: `dressing1959` (dressing room), `rink1959` (ice rink with a packed crowd, blank scoreboard plates), `snow1959` (snowy clearing with a cabin).
1. Copy `episodes/045-goalie-mask/` (`mask.html`, `shots.js`, `rend.cjs`, `mixep.py`, `audio.sh`, `assets.txt`). In `shots.js`, `load(name, dir, sun, fog, light)` puts a set on the
   page with the flags it needs (`indoor`, `baked`, `skipTone`...). Place people with `D(x, y, z)`, `R(...)`, `N(...)` (room, rink, snow) in the set's own metres.
2. A new set: copy the nearest `*.py`, model on `bset.py`, preview from the shots' own angles, bake a draft, then the full bake (steps 1-3 above). Add an eye point for every
   place a camera looks from, or those faces are missing. The page needs only the files in `sets/NAME/`; no Blender on the render runners.
3. Things that must move or change (scoreboard digits, crowd bob, red lamps) stay separate objects or live planes on the page: see `PLATES`, `CROWD` and `reds` in 045's `shots.js`.
4. **Credits:** models baked into a set are NOT listed by `A.creditLines()`. Add their CC BY lines to the video description by hand. For `dressing1959`: both lines in
   `clip/CREDITS.txt`. For any other set, look up each `S.model('name')` in `../ricks-look/models/catalog.js`.

## Sets from episodes 050 and 051 (all original geometry, no credits owed)
Made in the cloud with the official Blender 5.3.1 Linux build and `bset_cloud.py` (fonts in `fonts/`, Cycles CPU denoise patched inside each set script).
- `road1904` (street1904.py) and `country1904`: seamless 40 m tiles of a dusty 1904 main street and an orchard lane; the road runs along x, so they chain end to end.
- `chemist1904`: chemist's shop counter. `stadium1904`: 1904 Olympic finish, packed grandstand, podium area.
- `car1904` + `car1904wheel` + `car1904bonnet`: open touring car, put together by `car1904.js` (wheels turn, bonnet opens).
- `barbados1994` (`barbados1994.js` adds grass, goals, nets, digits, flags): small Caribbean football ground with a full stand.
- `quiz1994` (`quiz1994.js` adds lamps and scores): TV quiz stage.
- Fonts in `fonts/` are Google Fonts under the SIL Open Font Licence, renamed to the names `bset.py` asks for: Anton (impact), Bebas Neue (din), Pacifico (brush), Alfa Slab One (slab, chalk).

## Sets from episode dark/032 (2015, car hacked on the highway; all original geometry, no credits owed)
Scripts share `bake2015.py` (the helpdesk2023 bake plus per-atlas sizes, context-only groups and PIVOT nodes for moving parts); `pivots2015.js`
puts those parts under Groups you can turn or move (pack.py now also copies `pivots.json`). Coordinates and cameras: `NOTES.md` in each folder.
- `suv2015_cabin`: mid-size SUV interior, open windows (show the highway behind); steering wheel, both wipers and the accelerator turn.
- `highway2015`: a seamless 48 m six-lane tile to repeat and scroll, no shoulders, plus a sign gantry and an overpass as movable nodes and a static city backdrop.
- `traffic2015`: the same SUV outside, a semi truck and a box truck, with spinning wheel nodes to clone per axle.
- `basement2015`: the hackers' basement den (sofa, two laptops, wall monitor, radio test rig on a bench, window sunbeam).

## 2020 Berlin (episode dark/033, the fake traffic jam; all original geometry, no credits owed)
Same tail as the 2015 sets (`bake2015.py`, `pivots2015.js`), plus a shared street kit `berlin2020.py` (Altbau / Neubau blocks with framed T windows,
stucco, balconies, shop fronts with generic signs, ground-floor graffiti, mansard roofs; bare winter trees; bikes and bike hoops; old green lantern
lamps and modern street lights; orange bins, bollards, benches, planters, generic small cars). Light: low hazy winter sun, sky #aebccf: muted plaster
colours with real darks, nothing white (george, 1 Jan 2027: "too bright makes stuff look faded"). Coordinates and cameras: `NOTES.md` in each folder.
- `berlin_bridge2020` (HOME): a stone-arched river bridge street, nearly empty; 90 m walk line in the lane, river, quays, promenades, blocks both banks.
- `office2020`: a glass office block on a corner (glass not baked: open floors lit inside), revolving door that turns (`P.door`), invented three-dot sign.
- `wagon2020`: the red handcart with 99 phones; wheels and handle turn. The screens are ONE mesh, `glow_scrw_glowphones`, with a 10 x 10 UV cell atlas:
  a glow group whose UV layer is renamed `LM` before the bake keeps its UVs in the glb (wagon2020.py `build()`), so one page texture paints 99 screens.
- `cityflat2020`: the artist's Altbau studio, work table with 40 phones (same UV-atlas trick: `glow_scrw_glowtable`), tiled stove, window on the street.
Linux: `python3.11 -m venv /tmp/bpyv && /tmp/bpyv/bin/pip install bpy pillow numpy` (bpy 5.0.1 works), then the commands in each script's docstring.
A bake at `2048 1024 22` takes 5-6 minutes on 4 cores. Watch for big ground boxes that reach over water or roads: they cover them in the bake.
