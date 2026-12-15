# 038 What if you had to fly faster than sound with two broken ribs?: shot plan

Story (true, "you" format: YOU = a young 1947 US Air Force test pilot, never named on screen; no real names on screen except
the plane's nose art "Glamorous Glennis" in beat 14). 1947, a desert air base on a huge flat dry lake (Muroc: cracked tan
lakebed, distant blue mountains, Joshua trees, a big hangar with a curved roof, a control tower, fuel trucks). Planes near
the speed of sound shake hard (a silver 1940s propeller/jet test plane rattling, rivets popping, a sceptical engineer
shaking his head at a chalkboard "SOUND BARRIER?"). YOU (leather flight jacket, olive flight suit, aviator sunglasses or
cap) are picked: a stubby bright ORANGE bullet-shaped rocket plane (short straight thin wings, pointed nose, round fuselage,
small high tail, a side door/hatch on the right of the nose). Two nights before: moonlit desert ranch with a wooden fence,
YOU and your WIFE riding horses at night, YOU fall off (comic, not painful), clutching your side. A doctor in a small-town
office (lamp, shelves, "CLOSED" sign, blinds) secretly tapes YOUR ribs, finger to lips. If the Air Force finds out you're
grounded (an officer with a clipboard - a big red GROUNDED stamp shown only as a thought). The hatch: YOU in the cockpit try
to slam the heavy door lever with your right arm, wince. A FRIEND (engineer, sleeves rolled, cap) saws a broom handle short
in the hangar, hands it over; YOU shove the lever shut with it. A huge silver four-engine bomber climbs with the orange plane
tucked under its belly; the bomb bay drops it like a bomb (falling, sky blue, clouds). YOU light the rockets (4 blue-white
flames out of the tail), the plane shakes. Mystery: how does a plane outrun its own sound? You see: near the speed of
sound, air piles up in front like a wall (stylised visible wall of air/ripple bands piling at the nose), the bullet-shaped
plane slices straight through (wall splits). Analogy: a speedboat jumping over its own wave (sunny lake, boat ramps up its
bow wave, splash, a happy driver). MACH 1: the cockpit Machmeter needle passes 1 and the shaking stops, YOU smile, calm
blue sky; on the ground a loud double BOOM rattles the hangar (people look up). MONTH 8: a TOP SECRET folder locked in a
drawer, crew with fingers to lips; then the newspaper "SOUND BARRIER BROKEN" (generic). Irony: the fastest man alive
pointing at the nose art "Glamorous Glennis" next to his wife, the broom handle in his hand, a bandage visible. CTA
"Brave or reckless? Tell me in the comments.": YOU in the cockpit turning to the lens, eyebrows up.

Look: 1947 USAF: officers in khaki with caps, mechanics in olive coveralls, pilots in leather jackets. BRIGHT, saturated,
desert sun ('golden' or 'dust' env outside, 'day' in the sky), deep blue sky, orange plane popping. Nothing scary or gory:
the fall is comic, the ribs are a wince and a hand on the side.

Page: x1.html (Ricks look, copied from 037 sub.html; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT
(67.7 s); the Chatterbox voice replaces it (at speed 1.2 about 10-15 % shorter), so key EVERY event to words with
WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.6 s or more on the draft. Keep fx to about 15 a
minute total (about 8 each). Envs available in the page: 'day', 'golden', 'dust', 'snow' (cool bright), indoor sets use
their own userData.light.

Reuse read-only: prototypes/ricks-look/war.js (planes? check), ship.js, seaswim.js (water, waves, boats), athens1896.js
(boats), tromso1999.js (helicopter, monitors), hospital.js, clinic1939.js (doctor office), interiors.js, props.js, kit.js,
nature.js, modern.js, beasts.js (horses?), period.js, flags.js, triton1960.js / mactan1960.js (newspaper, podium). Look at
037's shots_a.js / shots_b.js and triton1960.js for how sets, cast and shots are written.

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
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in x1.html. Bright, saturated, high fidelity. Nothing scary.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera. Set update() runs after the camera is
   placed; keep it that way. Big heads need ~1 m between people. If you hide body parts or swap materials for a shot,
   restore them at the end of that shot's act. Character colours are re-tinted per shot by setLight: to recolour a body
   part for one look, swap its material (see narvik1999.js dress()), don't set colours. Screens/dials that switch on or
   off fade over ~0.25 s (one-frame switches FAIL qa vanish).

## Shot list (beat [n], Kokoro draft start)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/mojave1947.js)
- [0] 0.1 hook (FASTER THAN *SOUND*): A1 the orange rocket plane streaking across a deep blue sky with rocket flames and
  a ripple cone; A2 on "two broken ribs": YOU in the cockpit wincing, hand on side.
- [1] 3.7 (1947): A3 (xf) the desert base on the dry lake, hangar, tower, mechanics walking; A4 a silver test plane
  shaking hard on "shake" (in the air or on a test stand), A5 an engineer at a chalkboard shaking his head on "can't be done".
- [2] 9.6: A6 YOU in leather jacket walking up to the orange plane, grinning, a mechanic waving; push on "tiny orange
  rocket plane".
- [3] 13.5 (2 NIGHTS TO GO): A7 (xf) moonlit desert ranch: YOU and WIFE riding horses; A8 on "fall off": YOU tumbles off
  (comic), A9 on "break two ribs" YOU sitting in the dust clutching side, WIFE leaning in.
- [4] 18.4 (*SECRET*): A10 an officer with a clipboard + GROUNDED thought stamp (or YOU imagining it); A11 (xf) small-town
  doctor's office at night: doctor taping YOUR ribs, finger to lips.
- [5] 23.6: A12 YOU in the cockpit reaching across to the heavy hatch lever with the right arm, wince ("You can't").
- [6] 28.1: A13 hangar: FRIEND saws a broom handle short (sawdust); A14 hands it up, YOU shove the lever shut with it.
### Agent B: beats 7-15 (shots_b.js; reusable sets/props in prototypes/ricks-look/mojave1947b.js)
- [7] 31.6: B1 big silver four-engine bomber climbing with the orange plane under its belly; B2 bomb bay: it drops away
  ("like a bomb").
- [8] 34.4: B3 YOU flips switches, rocket flames light up out the tail (exterior); B4 cockpit shaking on "shake".
- [9] 38.2: B5 YOU in the shaking cockpit looking puzzled ("?" pop) or a sound-wave ring ahead of the plane.
- [10] 40.6: B6 stylised air wall piling up at the nose (translucent ripple bands); B7 the bullet nose slices through, wall
  splits.
- [11] 47.5: B8 (xf) sunny lake: a speedboat ramping over its own bow wave, happy driver.
- [12] 50.2 (MACH 1): B9 Machmeter close-up, needle passes 1; B10 cockpit calm, YOU smiling, blue sky; (optional) a boom
  ring and people on the ground looking up.
- [13] 53.9 (MONTH 8): B11 a TOP SECRET folder shut in a drawer, officer finger to lips; B12 newspaper SOUND BARRIER BROKEN.
- [14] 57.3: B13 YOU with WIFE in front of the plane's nose art "Glamorous Glennis", broom handle in hand, bandage under
  the open jacket; glide along "broken ribs, a broom handle, and a plane named after the wife".
- [15] 64.5: B14 (xf) YOU in the cockpit (or by the plane) turning to the lens, eyebrows up. Hold to the end.

## Interfaces
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P038 = { YOU, WIFE, FRIEND, DOCTOR, OFFICER,
  CREW[], sets: { base (lakebed + hangar exterior), sky (blue sky with clouds, for flying shots), cockpit (interior with
  hatch lever), ranch (night), doctor, hangar (interior) }, props: { X1 (the orange plane, usable in base/sky sets, with
  rockets(on 0..1) and shake(t) helpers), LEVER, BROOM, HORSES... }, helpers }.
  B uses YOU, WIFE, X1, the sky set and the cockpit for B1-B5, B9, B10, B13, B14; if missing, B builds stand-ins in its own
  file and switches automatically when X.P038 exists. A must register X.P038 early (first thing in build) so B can see it.
- Owner per file: A = shots_a.js + prototypes/ricks-look/mojave1947.js; B = shots_b.js + prototypes/ricks-look/mojave1947b.js;
  audio = score.py + mixep.py. Do not edit x1.html.
