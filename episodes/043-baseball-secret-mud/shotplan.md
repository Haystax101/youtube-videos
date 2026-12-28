# 043 The biggest secret in baseball is mud: shot plan

Story (true, "you" format: YOU = Lena Blackburne, a 1938 baseball coach: lanky, friendly, about 50, flat cap or a baseball cap,
grey wool Philadelphia-style coach uniform with navy trim (invented team "PHILLY", no real logos), later in shirtsleeves and
rolled trousers wading in a creek). Places: (1) a 1920s-30s BALLPARK in bright day: green outfield, dirt infield, a pitcher on the
mound, batter, catcher, an UMPIRE in black with a ball bag; wooden grandstand with a packed hat-wearing crowd and flags; an
umpires' room under the stands (bench, a big crate of new white balls, tins of tobacco and shoe polish, a mirror). (2) A sunny
SOUTH JERSEY CREEK: reeds, willows, muddy banks with dark brown glossy mud (chocolate pudding), a small rowboat, dragonflies;
"you" scooping mud into a jar/bucket. (3) TODAY: the same hidden creek with a modern man (the family) digging by hand with a
shovel into buckets, a "SECRET SPOT" vibe (a NO TRESPASSING sign, trees hiding it), then a modern clubhouse where an attendant
rubs balls from a labelled tub, and a modern stadium with a giant scoreboard, camera rigs and a radar/tracking screen showing a
pitch trail. Hero props: the BALL (big, readable: white shiny new vs mud-rubbed dull cream vs stained scratched), the mud JAR /
TUB ("RUBBING MUD"), the shoe-polish tin and tobacco pouch.

Look: BRIGHT and saturated: blue sky, green grass, warm sun, the creek golden and lush. Beat 1 (the 1920 death) must not be
gory or scary: show the pitch, the batter going down, a hushed crowd and players rushing in, then a doctor's bag / stretcher;
no injury detail. Keep it respectful.

Page: mud.html (Ricks look, copied from 038 x1.html; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT
(77.6 s); the real Chatterbox voice replaces it in about 20 minutes (a local job overwrites timeline.json), so key EVERY event to
words with WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.6 s or more on the draft. Keep fx to about
15 a minute total (about 8 each). Envs: 'day', 'golden', 'dust', 'snow'.

Reuse read-only: synchro.js / tug.js / athens1896.js / seaswim.js (stadium stands, crowds), boston1966*.js (period crowds,
outfit()), period.js (1930s lamps, cars), nature.js (trees, reeds, water), modern.js (modern props, screens), interiors.js,
props.js, kit.js, flags.js, mojave1947*.js. Look at 038's shots_a.js / shots_b.js and mojave1947.js for how sets, cast and
shots are written.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word** (each noun and verb gets its picture on its word).
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg).
3. **Subjects big** (40-70 % of frame height); wides only to open a place (the lakebed base, the bomber in the sky).
4. **Clean foreground**; no canopy frames, struts or people in front of faces; no props flying at the lens.
5. **Shots 1.6-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots,
   slow push, snap zoom on the key word, smooth glides, NO whips; no camera kicks (qa vanish FAILs on them); the plane
   shake is the PLANE/cockpit shaking, not the camera.
6. **Everyone moves** (mechanics working, walking, horses walking, heat shimmer, dust, flags, clouds sliding).
7. **Readable at phone size**: the orange plane, the tape, the lever, the broom handle, the bomb bay drop, the rocket
   flames, the air wall, the Machmeter needle passing 1, the TOP SECRET folder, the nose art. Caption band (y 1250-1450 of
   1920) clear of key action; top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in mud.html. Bright, saturated, high fidelity. Nothing scary.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera. Set update() runs after the camera is
   placed; keep it that way. Big heads need ~1 m between people. If you hide body parts or swap materials for a shot,
   restore them at the end of that shot's act. Character colours are re-tinted per shot by setLight: to recolour a body
   part for one look, swap its material (see narvik1999.js dress()), don't set colours. Screens/dials that switch on or
   off fade over ~0.25 s (one-frame switches FAIL qa vanish).

## Shot list (beat [n]; key by words)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/ballpark1938.js)
A FIRST builds and exports the reusable pieces B needs, in ballpark1938.js: `ballpark(T, o)` (1930s park, o.modern adds a big
modern scoreboard, camera rigs, light towers), `umpRoom(T)`, `creek(T)` (South Jersey creek with mud banks; marks for the dig
spot), `baseball(T)` with `.userData.set({mud:0..1, stain:0..1})` (shiny white -> dull cream; stained/scratched variant), `mudJar(T,
{label})` / `mudTub(T)`, and cast specs `coachSpec()` (YOU, Blackburne), `umpSpec()`, `playerSpec(i)`. Put
`// READY: ballpark umpRoom creek baseball mudJar coachSpec umpSpec` at the top when they work so B can import them.
- [0] hook (SECRET *MUD*): A1 cold open: an umpire's hands rubbing dark mud into a gleaming new baseball, big in frame, the
  ball going from shiny to dull; A2 on "only you know": YOU (Blackburne) at the creek bank, finger to lips, winking, holding a jar.
- [1] (1920): A3 (xf) 1920 ballpark: pitcher winds up, a dark scuffed ball flies; the batter squints, it hits his cap, he drops;
  A4 hushed crowd standing, players running in, a stretcher (respectful, no injury detail).
- [2]: A5 the umpire tosses in a brand new white ball (sparkle); A6 the pitcher's hand slips on the shiny ball, it squirts away.
- [3] (*SHOE POLISH?*): A7 umpires' room: an umpire spits tobacco on a ball, rubs shoe polish, scoops field dirt (comic disgust);
  A8 the result: a row of stained, scratched balls; the umpire grimaces.
- [4] (1938): A9 (xf) YOU in coach uniform by the dugout; an umpire grumbles at you, holding up a slippery ball.
- [5]: A10 (xf) memory: the sunny creek near your childhood home, chocolate-pudding mud glistening, maybe a young YOU wading.
- [6]: A11 you scoop mud into a jar; A12 rub it on a ball: the shine goes (ball close-up), the leather perfect; you grin.
### Agent B: beats 7-13 (shots_b.js; reusable sets/props in prototypes/ricks-look/ballpark1938b.js)
Until A's pieces exist, use stand-ins; then import from ./ballpark1938.js (poll the file for the READY line; don't edit it).
- [7] (*EVERY TEAM*): B1 a 1940s-50s montage: crates of jars stamped RUBBING MUD shipped off; a wall of team pennants (invented
  names) lighting up one by one; umpires in several dugouts rubbing balls.
- [8]: B2 YOU holding a jar of mud up to the light, a big "?" over it.
- [9]: B3 microscope / zoom-in: a cutaway of the mud: tiny clay flakes and sand grains (stylised, readable), the clay going
  sticky, the sand grains gripping; B4 a pitcher's fingers gripping a mud-rubbed ball firmly.
- [10]: B5 comic analogy: a sheet of sandpaper with a little glue bottle squirting on it, rubbed on a ball.
- [11] (*SECRET SPOT*): B6 (xf) today: the same creek hidden by trees, NO TRESPASSING sign, a modern man in waders digging by
  hand into buckets; B7 tubs labelled RUBBING MUD handed to modern clubhouse attendants, one rubbing a ball.
- [12]: B8 (xf) modern stadium: high-speed camera rigs, a tracking screen drawing a pitch trail; then a glide down to a plain
  bucket of mud on the dugout step.
- [13]: B9 YOU (Blackburne) at the creek turning to the lens holding the
  jar, eyebrows up, finger to lips. Hold to the end.

