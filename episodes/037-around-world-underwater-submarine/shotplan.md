# 037 They sailed around the world underwater in a submarine: shot plan

Story (true, "you" format: YOU = a young sailor on USS Triton, never named; no real names or hull numbers on screen,
a generic "US NAVY" look is fine). 1960: a giant new American nuclear submarine (long black hull, tall sail/tower with
dive planes, stylised and sleek). The crew thinks it's a normal test trip (sailors loading crates, waving, a sign
"TEST CRUISE"); almost nobody knows the real plan (the captain, a calm officer with a cap, and one quartermaster exchange a
secret look over a sealed envelope/chart). At sea, the captain announces over the intercom (crew in the mess/control room
freeze, then cheer): around the world, nonstop, entirely underwater. You follow the route of the explorer Magellan (a big
glowing globe or wall chart with a dotted route and a little old sailing ship icon beside the sub icon). DAY 6: on one awful
day a sailor clutches his side with kidney stones (sickbay bunk, medic), a reactor alarm flashes red in the engine room,
and the depth finder dies (a dial/screen goes blank, sparks). Off South America (green coast, a grey warship/cruiser nearby,
big waves), only the tower pokes out of the waves (hull stays underwater: show the sail above the surface with the hull dark
below) and the sick sailor is rowed across in a small whaleboat to the warship. Mystery: how do you breathe for two months?
You see: the nuclear reactor needs no air (a glowing reactor room, simple stylised), and at night you raise a tube to the
surface to suck in fresh air (night sea with moon, a snorkel mast poking up, air whooshing down to smiling sailors).
Analogy: a whole ship full of people breathing through one snorkel (comic: a long line of sailors sharing one long bendy
snorkel, breathing in turn). DAY 37: halfway round, near the spot where Magellan was killed (a tropical Philippine island,
Mactan: palm trees, turquoise water, a white stone monument/obelisk on the shore), a teenage fisherman in a wooden outrigger
canoe spots the periscope poking out 50 m away (he freezes, eyes huge). You photograph him through the periscope (YOU at the
periscope with a 1960 camera; a circular periscope view with crosshairs of him in the canoe; a camera flash/click). He
thinks he's just met a sea monster (his imagination: a cartoon sea serpent with the periscope as its head; comic). DAY 60:
you're home (the sub arriving at a harbour with crowds, flags, a band) and the president tells the world (a 1960 president at
a podium with microphones, flashbulbs, a newspaper "AROUND THE WORLD UNDER THE SEA"). Payoff: the most secret voyage on
Earth had one witness, and he thought it was a sea monster (the fisherman back in his canoe telling his friends with arms
wide, the sea-monster thought bubble). CTA "Would you have stayed underwater for two months?": YOU in the cramped bunk or at
the periscope turning to the lens, eyebrows up.

Look: 1960 navy: sailors in white caps and blue chambray shirts/dungarees, officers in khaki with peaked caps. Interiors:
crowded control room with dials, pipes, valve wheels, red/green lights, periscope column; bunks three high; mess with tables.
Keep it BRIGHT and saturated: warm interior lighting with coloured panel lights, not dim grey; the ocean deep blue-turquoise
with light shafts.

Page: sub.html (Ricks look, copied from 036 ice.html; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT
(71 s); the Chatterbox voice replaces it (about 10-15 % shorter at this 1.12 pace), so key EVERY event to words with
WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.6 s or more on the draft. Keep fx to about 15 a
minute total (about 8 each). Envs available in the page: 'day', 'golden', 'dust', 'snow' (cool bright), indoor sets use
their own userData.light.

Reuse read-only: prototypes/ricks-look/ship.js (hulls), seaswim.js (sea surface, waves), athens1896.js (boats), war.js,
tromso1999.js (helicopter, monitors), hospital.js (bunks), interiors.js, props.js, kit.js, nature.js (palms?), modern.js,
amazon*.js (tropical), flags.js. Look at 036's shots_a.js / shots_b.js and narvik1999.js for how sets, cast and shots are
written.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word** (see the story above: each noun and verb gets its picture on its word).
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg).
3. **Subjects big** (40-70 % of frame height); wides only to open a place (the sub in the ocean, the island).
4. **Clean foreground**; no pipes, periscope column or people in front of faces; no props flying at the lens.
5. **Shots 1.6-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots,
   slow push, snap zoom on the key word, smooth glides, NO whips; a small kick only on a real impact.
6. **Everyone moves** (sailors working valves, walking, waves, bubbles, fish, canoe bobbing, flags, crowds).
7. **Readable at phone size**: the globe route, the warning lights, the dead dial, the tower above the waves, the snorkel,
   the periscope view, the sea monster, the newspaper. Caption band (y 1250-1450 of 1920) clear of key action; top label
   band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in sub.html. Bright, saturated, high fidelity. Nothing scary.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera. Set update() runs after the camera is
   placed; keep it that way. Big heads need ~1 m between people (crowded sub: use depth and card crowds behind). If you hide
   body parts or swap materials for a shot, restore them at the end of that shot's act. Character colours re-tinted per shot
   by setLight: to recolour a body part for one look, swap its material (see narvik1999.js dress()), don't set colours.

## Shot list (beat [n], Kokoro draft start)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/triton1960.js)
- [0] 0.1 hook (AROUND THE WORLD *UNDERWATER*): A1 underwater: the huge sub glides toward/past the lens through blue water
  with light shafts and fish; A2 on "one person": a periscope rises out of a tropical sea (a canoe silhouette far off) -
  or a big glowing globe with the sub icon going round once.
- [1] 4.8 (1960): A3 (xf) harbour 1960: the sub at the pier, YOU (sailor) walking up the gangway with a sea bag, grinning;
  A4 YOU inside the bright control room among dials.
- [2] 10.0: A5 sailors loading crates past a TEST CRUISE sign, relaxed; A6 the captain and the quartermaster share a secret
  look over a sealed envelope/chart.
- [3] 15.0 (*NONSTOP*): A7 the captain on the intercom mic; A8 crew in the mess freeze, then cheer (YOU in front).
- [4] 20.4: A9 the glowing globe/chart: dotted Magellan route, little sailing ship and sub icons.
- [5] 23.4 (DAY 6): A10 sickbay: a sailor clutching his side, medic; A11 engine room: reactor alarm flashing red; A12 a depth
  dial goes blank with a spark.
- [6] 29.8: A13 exterior: only the tower above big waves off a green coast, the hull dark below the surface; A14 the sick
  sailor rowed in a whaleboat toward a grey warship.
### Agent B: beats 7-14 (shots_b.js; reusable sets/props in prototypes/ricks-look/mactan1960.js)
- [7] 35.8: B1 YOU in a bunk taking a deep breath, puzzled ("?" pop).
- [8] 38.9: B2 reactor room glowing, a sign NO AIR NEEDED or an engineer giving a thumbs up; B3 night sea with moon: the
  snorkel mast pokes up and air whooshes down to smiling sailors below.
- [9] 44.5: B4 comic: a line of sailors sharing one long bendy snorkel, breathing in turn.
- [10] 48.1 (DAY 37): B5 (xf) tropical Mactan: palms, turquoise water, white monument on the shore; B6 the fisherman in his
  outrigger canoe, the periscope pops up 50 m away, he freezes, eyes huge.
- [11] 55.3: B7 YOU at the periscope with a 1960 camera (click/flash); B8 the round periscope view of him with crosshairs;
  B9 his thought bubble: a cartoon sea serpent with the periscope as its head.
- [12] 59.9 (DAY 60): B10 (xf) homecoming: the sub at a harbour, crowds, flags, band; B11 the president at a podium with
  microphones and flashbulbs, a newspaper headline AROUND THE WORLD UNDER THE SEA.
- [13] 63.3: B12 the fisherman telling his friends on the beach with arms wide, sea-monster bubble above.
- [14] 68.3: B13 (xf) YOU at the periscope (or bunk) turning to the lens, eyebrows up. Hold to the end.

## Interfaces
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P037 = { YOU, CAPTAIN, QM, SICK, MEDIC,
  CREW[], sets: { control, mess, sickbay, engine, harbour, ocean (underwater), surface (sea surface with waves) }, props
  (SUB (the exterior hull usable in both ocean and surface sets), PERISCOPE, GLOBE, WHALEBOAT, WARSHIP...), helpers }.
  B uses YOU, CREW, the control room (periscope), the sub exterior and the sea surface for B3, B6, B10, B13; if missing, B
  builds stand-ins in its own file and switches automatically when X.P037 exists.
- Owner per file: A = shots_a.js + prototypes/ricks-look/triton1960.js; B = shots_b.js + prototypes/ricks-look/mactan1960.js;
  audio = score.py + mixep.py. Do not edit sub.html.
