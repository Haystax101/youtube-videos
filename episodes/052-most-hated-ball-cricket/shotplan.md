# 052 The Most Hated Ball in Cricket History: set contract and shot list
Melbourne, 1 Feb 1981, late sunny afternoon. One place only: a gigantic packed oval stadium. No real logos, badges or adverts (invent plain
painted boards: "TEA", "PIES", "SUNNY PAINTS"...). No floodlight towers (the ground had none until 1984).
## Set `prototypes/ricks-look/mcg1981.js` (+ Blender source prototypes/blender-sets/mcg1981.py, bake in sets/mcg1981/)
`export async function buildMCG(X)` -> THREE.Group for X.addSet('mcg', g). Metres, y up. The pitch (20.1 m pale strip, 3 m wide) runs along z:
batsman's stumps at z = -4 , bowler's stumps at z = +16.1 (white crease lines at both). Batsman stands ~(0.45, 0, -2.9) facing +z; keeper (0, 0, -7);
umpire (−0.9, 0, 17.5); the bowler lets go near z = +13 but shots cheat him closer. Ground must be FLAT at y = 0 inside r = 60 around (0,0,6).
Cameras go anywhere from 0.12 m to 6 m high within 25 m of the middle, looking any direction, plus one high wide (y 30, z 70). So 360 degrees of stadium.
- grass: mown stripes / rings, painted blades, live-lit (receives character shadows); worn pale pitch strip with cracks, scuffs, footmarks; 3D grass tufts at the strip's edge near the camera.
- boundary at r ~ 62 (oval 62 x 72): white rope or low picket fence + painted advert boards, then three huge tiers of stands with roofs, steelwork,
  stairs, concrete vomitories, flags on the roof, a big old manual scoreboard (blank plates for live text: export positions), sight screens, a clock tower/city skyline above.
- crowd: tens of thousands reading as individual colourful flat Ricks people in the lower tier (instanced cards from a painted atlas of ~24 people, hats, arms), denser simple ones above.
  `g.userData.crowd(level 0..1, mood 'idle'|'cheer'|'boo')` called per frame before update(t); jumping, waving arms / thumbs down, flags and banners waving. Something always moves.
- `g.userData.marks`, `g.userData.update(t)`, `g.userData.score(lines)` to paint the scoreboard text.
- stumps with bails (2 sets), exported so shots can move them. Gulls or a kite/plane crossing the sky are welcome if cheap.
Budget: < 700k triangles visible, few draw calls (instancing), swiftshader must render a 1080x1920 frame in < 3 s.
## Beats (see script.json)
hook: captain points, little brother rolls the ball at the batter | stakes: one ball left, 50,000 watching, scoreboard | six: ball flies over the crowd |
hero: big batsman; rugby kick through posts | captain whispers to little brother | umpire warns, batter laughs | keeper shakes head | roll, block, bat thrown |
win + boos | mystery | you see: 1800s underarm in top hats (same field, old costumes), overarm; old rulebook | normal ball bounce vs rolling | bowling ball + baseball batter |
rulebook BANNED stamp; prime minister points at yellow shirts | CTA: both brothers, split faces.
