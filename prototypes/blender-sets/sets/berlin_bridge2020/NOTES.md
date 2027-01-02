# berlin_bridge2020 (episode dark/033, HOME SET): a Berlin river bridge street, winter 2020 (berlin_bridge2020.py)

All original geometry (shared street kit `berlin2020.py`), no brands, logos or real shop names (shops say CAFE, KIOSK, BAR, IMBISS, BLUMEN,
FRISEUR or nothing); no credits owed. Load: `G = await loadBakedSet(THREE, './sets/berlin_bridge2020/')`. Prop: `sets/wagon2020` (same sun).
No sky is baked: give the page a pale grey-blue winter sky (the bake used #aebccf), a little haze toward the far blocks is right.
Sun of the bake, direction TOWARD the sun (three): (-0.8, 0.3, -0.35) normalised, i.e. low (about 17 deg) from -x and a little from the
far side of the road (-z). Put the page's live sun there: characters walking toward +x get their lit edge on the back/far side and a long
shadow falling toward +x / +z (toward the camera side), like the railings' baked shadows on the pavement.
set.glb is big (6.8 MB, about 350k triangles after culling: dense railings, cobbles, 90 blocks): load it once.

## Axes (three.js): x along the road, y up, z across; the bridge spans x -28..28 over a river that runs along z
| | z | y |
|---|---|---|
| car lanes | -3.5..3.5 (dashed centre line z 0: 3 m dashes every 9 m) | road 0 |
| bike lanes (solid line at z +-3.5, bike symbols at x +-15) | 3.5..5.0 and -3.5..-5.0 | 0 |
| granite kerb | 5.0..5.3 | top 0.14 |
| pavement: cobbles 5.3..6.0, granite slabs 6.0..7.8, cobbles 7.8..8.45 | camera side +z (mirrored on -z) | 0.12-0.15 |
| sandstone parapet + cast-iron railing (stone posts every 7 m from x -28) | 8.45..8.95 | railing top 1.2, posts 1.43 |
River: water y -3.6, stone quays at x +-28 (promenade railing on the quay at x +-28.3, y 1.15). Bridge piers at x +-9.3, three stone arches.
Banks (both): sandy promenade with trees and benches x +-28.5..35, embankment street x +-35..42 (three parked cars), pavement x +-42..45, blocks
from x +-45. Beyond the banks the road runs on between 5-6 storey blocks (pavement z 5..10.5, trees in grates at z +-6.2 every 10 m) to a
closing facade at x +-142. Down the river each way: blocks on both banks to z +-250, a second stone bridge at z +-250, blocks behind it,
1970s slab towers further off, and a TV-tower silhouette far away beyond -z (three (-260, 0, -1500)).

## Marks (three coords)
```
walk_start       (-45.000, 0.000, 2.000)  walk line (artist + wagon, +z car lane, travelling +x), clear and flat from here...
walk_end         (45.000, 0.000, 2.000)  ...to here (bridge deck x -28..28, land beyond; crossing the embankment streets at |x| 35..42)
kerb_near        (0.000, 0.120, 5.000)  camera-side kerb line z 5.0, pavement top y 0.12 (granite slabs z 6.0..7.8, cobbles either side)
railing_near     (0.000, 1.200, 8.750)  camera-side parapet railing top (stone posts every 7 m at x -28 + 7k)
lamp_bin         (-7.000, 0.120, 8.000)  old lamp on the +z pavement with an orange bin (stickers on its post); lamps at x -21, -7, 7, 21 on both sides (z +-8.0), lantern y ~5.6
bikes            (23.200, 0.120, 7.550)  bike hoops with three locked city bikes, camera-side pavement at the +x end of the bridge
boat             (24.400, -3.600, -58.000)  moored tour boat (no name) against the +x quay, downriver of the bridge (toward -z)
```
Other dressing: blue round bike-lane signs at (-26.5, z +5.45) and (26.5, z -5.45); red-white bollards on the promenade corners; manholes at
(-12.5, 0, 1.9) and (10.5, 0, -1.6); drains by both kerbs every 14 m; a yellow bike leaning by the far railing at (-24.8, 0.12, -8.0);
orange bins and modern street lights where the road meets the banks.
The walk line can also run on the pavement: z 6.9 (middle of the slabs), y 0.12.

## Good cameras (three coords; knee-to-head height; previews in the preview script's VIEWS)
- side, across the road (artist + wagon big, river and far blocks behind the far railing): cam (0, 1.15, 7.3) look (0, 1.0, -2)
- wide three-quarter down the bridge toward the +x bank blocks: cam (-16, 2.4, 8.2) look (8, 1.5, -3)
- low tracking in the lane: cam (-9, 0.4, 2.6) look (6, 0.7, 2.0); front, looking back at him coming: cam (7, 1.35, 1.0) look (-6, 1.0, 2.2)
- over the railing down the river (boat, far bridge, TV tower): cam (1, 1.65, -8) look (0, 4, -120); the other way: cam (-1, 1.65, 8) look (0, 4, 120)
- from the bank, the whole bridge side-on with its arches (establishing; put the artist on the bridge at x 0..10): cam (31, 2.2, 34.5) look (0, 2.5, 0)
- along the street into the city: cam (20, 1.5, 3) look (120, 5, 0); other way cam (-20, 1.5, -3) look (-120, 5, 0)
Avoid: cameras beyond |x| 142 or |z| 250 (the set ends), and looking straight down at the water (flat, no reflections baked: a live water plane
with a slow ripple/normal map at y -3.59 over x -28..28 lifts it; none is needed for the road shots).
