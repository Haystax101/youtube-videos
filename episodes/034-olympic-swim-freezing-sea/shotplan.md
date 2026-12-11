# 034 Olympic swim in a freezing sea: shot plan

Story (true, "you" format: YOU = Alfred Hajos, 18, Hungarian swimmer, never named on screen): 11 April 1896, the first
modern Olympics, Athens. There is no pool: a boat (a small steam launch / big rowing boat with Greek flag) carries the
swimmers far out into the Bay of Zea; the finish line is the beach (flags, a rope line, a crowd in 1890s clothes: boaters,
parasols, long skirts, sailors, a brass band, officials in top hats). Water about 13 C, waves twice as tall as you, grey-blue
but still bright and saturated (sunny with racing clouds, white caps, spray). YOU smear your whole body in thick white grease
(a big tin of grease, gloopy hand scoops); it barely helps (shivering, blue lips). Myth beat: "Legend says the American
swimmer jumped in and climbed straight back out" (show it like a legend: sepia-ish storybook frame or a dreamy vignette with a
big MYTH? chip, the American in a stars-and-stripes costume jumping in and scrambling out) "Historians say that probably
never happened" (a big red stamp/X or the vignette pops). The race: YOU dive off the boat and fight huge waves for eighteen
minutes, win by nearly a hundred metres (rivals far behind, YOU staggering up the beach to cheers). Mystery: how did a
teenager beat grown men? You see: at thirteen your father drowned in the Danube (show gently: Budapest riverbank with the
Chain Bridge, a boy alone on the bank looking at the river, father's hat floating / a memorial wreath; NO body, no drowning
shown), and you decided to become a strong swimmer (the boy training hard in the river with a determined face). Will to
live: YOU later admits it (back on the beach wrapped in a blanket, talking to a reporter with a notepad). Analogy: winning a
race because a bear is chasing you (a runner in a track race sprinting ahead with a cartoon bear chasing him). Dinner: a
royal banquet hall, the Crown Prince of Greece (uniform, sash, moustache) asks where you learned to swim so well; you
answer "in the water" (deadpan grin; guests laugh). Payoff: the boy who nearly froze grew up to design a famous swimming
pool in Budapest (1930 Hajos swimming stadium on Margaret Island: YOU older, architect with rolled blueprints, the pool
behind him full of happy swimmers, sunny, maybe steam). CTA: "Would you have jumped off that boat?" (YOU on the boat
edge in 1896 costume, waves below, looking at the viewer, eyebrows up).

1896 swim costume: one-piece knee-length striped wool (YOU: red and white stripes, distinct), no caps or small caps.
Page: swim.html (Ricks look, copied from 033; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT;
the Chatterbox voice replaces it (about 8-12 % shorter at this 1.12 pace), so key EVERY event to words with
WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.5 s or more on the draft. Keep fx to about 15 a
minute total (about 8 each).

Reuse read-only: prototypes/ricks-look/pool.js (poolWater, poolHall, swimmerSpec, splash geometry, towel, crowdStand),
greece.js (athensStreet and Greek bits from 027), ship.js (hulls), period.js, interiors.js, props.js, kit.js, nature.js,
beasts.js (animals; build a bear if none), flags.js. Water: build a stylised wavy sea with white caps as a pure function of t.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word**: boat dumping you, freezing stormy sea, 1896 Olympics, Athens, swimmer from
   Hungary, no pool, boat carries you out, finish line is the beach, thirteen degrees (shivering), waves twice as tall, smear
   grease, barely helps, American jumped in and climbed out, probably never happened, dive in, fight waves, eighteen minutes,
   win by a hundred metres, teenager vs grown men, father drowned in the Danube (gently), become a strong swimmer, will to
   live vs desire to win, bear chasing, Crown Prince asks, "in the water", design a swimming pool in Budapest, jump off boat.
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg). Swimmers in the water: shoot low from in
   front so their faces come toward the camera through the waves (head and arm stroke above water, faces readable).
3. **Subjects big** (40-70 % of frame height); wides only to open a place.
4. **Clean foreground**; no spray sheets, masts or people in front of faces; no props flying toward the lens.
5. **Shots 1.5-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots,
   slow push, snap zoom on the key word, smooth glides, NO whips; kicks only on real impacts (the dive).
6. **Everyone moves** (waves, boat bobbing, flags flapping, crowd waving hats, band playing, gulls).
7. **Readable at phone size**: grease tin, the boat, the waves vs the swimmer's height, the finish flags, the bear, the
   Crown Prince, the blueprints and the pool. Caption band (y 1250-1450 of 1920) clear of key action; top label band
   (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in swim.html. Bright, saturated, high fidelity.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite (use pool.js splash geometry); cull particles within ~3 m of the camera.

## Shot list (beat [n], Kokoro draft start)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/athens1896.js)
- [0] 0.15 hook (OLYMPICS IN THE *SEA*): A1 YOU on the boat edge, an official in a top hat gestures "in you go", a huge wave
  rears behind; A2 "freezing, stormy sea": YOU splashes into a white-capped wave, face up shivering toward the lens.
- [1] 4.82 (1896): A3 (xf) Athens 1896: the bay with the boat, crowd on the beach, Olympic rings NOT used (they came later;
  use Greek flags and bunting), Acropolis-like hill far away; A4 YOU in red-white striped costume waving, a small Hungarian
  tricolour pinned on/held.
- [2] 11.23: A5 "no pool": a sign/official shrugging at an empty beach; A6 the boat chugging out with swimmers aboard;
  A7 "finish line is the beach": flags and rope line on the beach, crowd.
- [3] 16.87 (13°C): A8 YOU dipping a toe/hand, shivering, teeth chattering; A9 "waves twice as tall as you": a wave rises
  beside YOU standing on the boat, measuring (a height comparison).
- [4] 21.61: A10 smearing thick grease from a tin all over arms and face; A11 "barely helps": still shivering, blue lips.
- [5] 26.74 (MYTH?): A12 the legend vignette: the American (stars-and-stripes costume) jumps in and scrambles straight back
  onto the boat; A13 "probably never happened": a big red PROBABLY NOT stamp / vignette pops; a historian with spectacles
  and a book shakes his head.
- [6] 33.81 (MINUTE 18): A14 the dive (kick); A15 YOU crawl-swimming through big waves toward the lens; A16 YOU staggering
  up the beach as the crowd cheers, rivals tiny far behind.
### Agent B: beats 7-13 (shots_b.js; reusable sets/props in prototypes/ricks-look/seaswim.js)
- [7] 38.97: B1 on the beach: two big grown rivals stare at the teenager in disbelief; "?" pops.
- [8] 42.55: B2 (xf) Budapest riverside, the Danube with a bridge, boy aged 13 alone on the bank looking at a floating hat /
  wreath (gentle, sad); B3 "become a strong swimmer": the boy swimming hard in the river, determined.
- [9] 49.35: B4 YOU wrapped in a blanket on the beach telling a reporter with a notepad; the words WILL TO LIVE > WIN appear
  as a label/scale.
- [10] 53.73: B5 a track race, a runner sprinting ahead of the pack with a cartoon bear chasing him (comic).
- [11] 56.84: B6 (xf) royal banquet hall: the Crown Prince in uniform leans in and asks; B7 "in the water": YOU deadpan grin,
  guests laugh, someone spills wine.
- [12] 62.07: B8 (xf) Budapest 1930: older YOU in a suit with rolled blueprints in front of a big outdoor/indoor pool full of
  swimmers (use pool.js), proud.
- [13] 67.77: B9 back on the 1896 boat edge, YOU looks down at the waves then at the viewer, eyebrows up. Hold to the end.

## Interfaces
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P034 = { YOU, AMERICAN, OFFICIAL, RIVALS[],
  CROWD[], sets, props (BOAT, GREASE, BLANKET...), sea(t) helpers, props0 }. B uses YOU, RIVALS, the beach and the boat for
  B1, B4 and B9; if missing, B builds stand-ins in its own file and switches automatically when X.P034 exists.
- Owner per file: A = shots_a.js + prototypes/ricks-look/athens1896.js; B = shots_b.js + prototypes/ricks-look/seaswim.js
  (Danube bank, banquet hall, track with bear, 1930 pool scene); audio = score.py + mixep.py. Do not edit swim.html.
