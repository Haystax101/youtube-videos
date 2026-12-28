# 053 He Won the Grand Prix From the Pit Lane: set contract and shot list
Silverstone, 12 July 1998, heavy rain, wet shiny track. No real logos, team names, liveries or sponsor marks (invented plain boards: "TYRES", "OIL", "TEA"). Cars and people generic.
## Set `prototypes/ricks-look/pits1998.js` (+ Blender source prototypes/blender-sets/pits1998.py, bake in sets/pits1998/)
`export async function buildPits(X)` -> THREE.Group for X.addSet('pits', g). Metres, y up. Everything runs along x. Cars drive toward +x (nose +x).
Cross-section by z: grandstand (packed, umbrellas) z -30..-16 | grass + catch fence -16..-9 | TRACK z -9..+3 (wet asphalt, kerbs, painted grid boxes) |
pit wall z +3.6 (1.1 m high, with team stands/awnings and signal boards) | PIT LANE z +4.4..+12 | garage row fronts at z +12, garages 6 m deep, floor above and balcony, roof.
THE FINISH LINE: a chequered band 1.2 m wide at x = 0 crossing BOTH the track and the pit lane as one single line (hero of the story: crisp, bright, readable from above
and from 0.3 m high; leave a 1-lane gap in the pit wall only visually: the line is painted up and over the wall too). Overhead gantry with lights and clock at x = 0 over the track.
HERO GARAGE (red team) spans x +9..+15 (just PAST the line): open front, tools, tyre racks, screens, fuel rig, crew marks. Neighbour garages in other colours all along x -45..+45.
Far ends: track curves away with fog, trees, banks, a pit entry road splitting from the track at x -60..-40 (visible from above).
Cameras: anywhere in the pit lane, on the track, on the wall, 0.3-8 m high, all directions, plus a top-down/high oblique (y 25) that shows track + wall + pit lane + line together.
- wet look: painted puddles with fake reflections (mirrored gradient / env), rain-dark asphalt, rain ripples; `g.userData.rain` = streaks (instanced lines around the camera) + splashes, animated purely from t.
- grandstand crowd (instanced flat people, umbrellas, ponchos), `g.userData.crowd(level)`, flags; marshals; everything moves a little.
- `g.userData.marks`, `g.userData.update(t)` (called after the camera is set).
Light: bright overcast rain, still colourful and vibrant (Ricks look), never grey mud. Budget: < 700k triangles, few draw calls, < 3 s per 1080x1920 frame in swiftshader.
## Cars `prototypes/ricks-look/f1car.js` (Blender source prototypes/blender-sets/f1car.py -> GLB in sets/f1car/)
`export async function makeF1(X, { body:'#d3151b', trim:'#fff', accent:'#111', number:'3' })` -> Group, nose +x, wheels on y = 0, about 4.5 x 1.8 m, grooved 1998-type open-wheel racer, chunky toy-like
stylised but detailed (wings, bargeboards, suspension, airbox, mirrors, cockpit deep enough for a character's body; cockpit opening scaled up to hold a big flat head 0.5 m wide above the rim).
userData: `wheels` (spin(angle)), `steer(a)`, `seat` (Vector3: where a sticky character's hips go), `spray(t, speed)` rooster-tail spray sprites behind wheels. Three colours: red hero, silver rival, blue backmarker.
Also `makeHelmet(X, color)`: an OPEN-face racing helmet for our flat heads, fitted with fit.js (README "Things people wear"), face fully visible, passing fit-test at every turn.
## Beats (see script.json)
hook: red car peels off the track into the pit lane, line ahead, rival on the track beyond the wall | last lap, sits still, rival flying | 17 laps earlier: overtakes under yellow flags | rain, spins | the note: +10s or sit? | 22 s ahead v 30 s cost |
crew waits, last lap, call | turns off, crawls, stops, sits, clock | rival crosses flag, second | mystery | the line drawn across both | sent to your room, stairs |
rivals furious, officials' clock 25 -> 31 | penalty torn up, licences on the desk | CTA.
