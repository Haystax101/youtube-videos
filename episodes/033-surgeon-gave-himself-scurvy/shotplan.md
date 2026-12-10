# 033 Surgeon gave himself scurvy: shot plan

Story (true, "you" format: YOU = the young surgeon John Crandon, but never named on screen): October 1939, Boston City
Hospital. Doctors know scurvy comes from missing vitamin C but not what it does to a healing wound. YOU cut every fruit and
vegetable from your diet. Two paid teenage volunteers join, then get caught sneaking orange juice in the hospital cafeteria
and are dropped. YOU live on crackers, cheese, eggs and chocolate bars and keep operating on patients. Day 41: no vitamin C
left in the blood (a lab test tube reading zero) but you feel fine. Day 90: a colleague makes a cut in your back; ten days
later it has healed perfectly. Then the tiredness: on a treadmill test (Harvard Fatigue Lab: a 1939 treadmill, gauges, a
mouthpiece/mask) you collapse and pass out. Day 161: rough sandpaper skin, tiny red dots around the hairs on your legs. Month
6: they cut your back again; ten days later it hasn't healed at all. Mystery: why would one missing vitamin stop a cut from
closing? Mechanism: the body glues a cut shut with collagen, and it can't make collagen without vitamin C. Analogy: a brick
wall with no mortar, bricks there but nothing holds. Fix: they drip vitamin C into your veins (1940 IV bottle on a stand),
ten days later the cut is healing normally. Payoff: the two teenagers caught with orange juice had the right idea all along
(show them smugly clinking orange juice glasses). CTA: "Genius or reckless? Tell me in the comments." (YOU shrugging, holding
an orange.)

Page: scurvy.html (Ricks look, copied from 032; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT;
the Chatterbox voice replaces it (about 15-20 % shorter, it is the fast 1.28 pace), so key EVERY event to words with
WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.6 s or more on the draft so they stay above
1.25 s after the final voice. Keep fx to about 15 a minute in total (yours: about 9 for A, 7 for B).

**Period look 1939:** white coats, head mirrors, round wire glasses, nurses in white caps, tiled walls, enamel basins,
brass/black bakelite fittings, big round surgical lamps without monitors, glass IV bottles, wooden lab benches, test tube
racks, a 1930s treadmill. YOU: young man, slicked dark hair, white coat or surgical gown, distinct red bow tie so he is
always findable. Two teenagers: a lanky boy and a girl with a bob, 1939 clothes (sweater vest, cardigan). No gore: cuts on the
back are a neat line with stitches or a dressing; the unhealed cut is a neat open line (a slightly parted seam), no blood.
Skin: cartoon rough texture + small red dots on the shin.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word.** surgeon, scurvy on purpose, doctors know, missing vitamin C, healing wound,
   cut out fruit and vegetables, teenagers sign up, caught sneaking orange juice, crackers, cheese, eggs, chocolate bars,
   operating on patients, no vitamin C in the blood, feel fine, colleague cuts into your back, healed perfectly, tiredness,
   treadmill, collapse and pass out, rough skin, tiny bleeds around hairs, cut again, hasn't healed, missing vitamin, glues
   shut, collagen, can't make it, brick wall, no mortar, nothing holds, drip into veins, healing normally, teenagers with
   orange juice, right idea, genius or reckless.
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg); flat figures go paper-thin side-on. For back
   cuts: YOU lies or sits face-forward toward the camera while the colleague works on his back from behind; or YOU sits
   on a stool with his back three-quarter to a mirror. Faces must stay readable.
3. **Subjects big** (40-70 % of frame height); wides only to open a place.
4. **Clean foreground**; nothing between lens and faces.
5. **Shots 1.6-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots, slow
   push, snap zoom on the key word, smooth glides, NO whips; kicks only on the collapse.
6. **Everyone moves** (nurses walk past, patients turn, steam from coffee, ceiling fans turn, YOU fidgets, yawns).
7. **Readable at phone size**: the orange juice glasses, the cracker/cheese/chocolate tray, the test tube reading 0, the back
   cut, the treadmill, the red dots, the collagen fibres, the brick wall, the IV bottle. Caption band (y 1250-1450 of 1920)
   clear of key action; top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in scurvy.html as it is. Bright, saturated, high fidelity:
   creamy tiles, mint and white, warm wood, sunny windows. Hospitals must not be grey.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state; SET
   head turns per shot, glances within +-30 deg; walk strides >= 0.4 s; labels/screens depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera; no flying props toward the lens.

## Shot list (beat [n], Kokoro draft start)

### Agent A: beats 0-7 (shots_a.js; reusable sets/props in prototypes/ricks-look/clinic1939.js)
- [0] 0.15 hook "You're a surgeon in Boston, and you're about to give yourself scurvy, on purpose." label SCURVY ON *PURPOSE*
  - A1 cold open, strangest image: YOU in white coat at a 1939 lab bench, cheerfully sweeping a bowl of oranges and lemons
    into a bin, a jar labelled VITAMIN C pushed away; snap zoom on "scurvy". A2 "on purpose": YOU grins at camera, thumbs up.
- [1] 4.24 "It's nineteen thirty nine. Doctors know scurvy comes from missing vitamin C, but not what it does to a healing wound." (1939)
  - A3 (xf) establishing: Boston City Hospital 1939 exterior/lobby: brick and stone, a 1930s car, nurses walking. A4 "doctors
    know": two senior doctors at a blackboard with "VITAMIN C" chalked, one taps it; A5 "healing wound": a patient's bandaged
    arm, doctors shrug at each other.
- [2] 10.95 "So you cut out every fruit and vegetable. Two teenagers sign up too, then get caught sneaking orange juice." (DAY 1)
  - A6 "cut out every fruit and vegetable": YOU strikes a big red X through fruit and veg on a food chart / pushes a tray of
    greens away. A7 "two teenagers sign up": the two teens sign a form at a desk, YOU shakes hands. A8 "caught sneaking orange
    juice": hospital cafeteria: the teens hunched sipping orange juice; a nurse/YOU appears behind, they freeze with guilty faces.
- [3] 17.23 "You live on crackers, cheese, eggs and chocolate bars, and you keep operating on patients."
  - A9 "crackers, cheese, eggs and chocolate bars": YOU at a cafeteria table with a tray of exactly those, munching, items
    readable. A10 "operating on patients": operating theatre 1939 (period variant of hospital.js theatre or your own), YOU in
    gown and mask with a nurse, over a patient, working busily.
- [4] 22.44 "By day forty one, there's no vitamin C left in your blood. But you feel fine." (DAY 41)
  - A11 lab: a nurse holds up a test tube against a chart/gauge reading 0; YOU looks. A12 "feel fine": YOU flexes and grins,
    jogs on the spot.
- [5] 27.29 "On day ninety, a colleague cuts into your back. Ten days later, it has healed perfectly." (DAY 90)
  - A13 YOU sits backwards on a chair / lies face-forward on a table, a colleague in mask behind makes a neat cut on his back
    (scalpel). A14 "healed perfectly": YOU's back shows a neat healed line; colleague gives an OK sign, YOU grins over his shoulder
    toward the camera.
- [6] 32.46 "Then the tiredness hits. On a treadmill test, you collapse and pass out."
  - A15 "tiredness": YOU yawning, slumped over a desk, dark eye rings. A16 "treadmill": a 1930s lab treadmill, YOU running with
    a breathing mouthpiece tube, scientist with clipboard; "collapse and pass out": YOU stumbles and slides off the back of the
    belt onto a mat, stars/zzz fx (kick).
- [7] 36.34 "Your skin goes rough like sandpaper, and tiny bleeds appear around the hairs on your legs." (DAY 161)
  - A17 CU YOU's arm/shin: skin goes bumpy rough (cartoon texture fades in). A18 CU shin with small red dots appearing around
    hairs, YOU looks down, worried.

### Agent B: beats 8-14 (shots_b.js; reusable explainer props in prototypes/ricks-look/collagen.js)
- [8] 41.11 "At six months, they cut your back again. Ten days later, it hasn't healed at all." (MONTH 6)
  - B1 same back-cut staging as A13 (use X.P033 cast/props), colleague cuts again. B2 "hasn't healed at all": the cut is a
    slightly gaping seam, colleague and nurse lean in frowning, YOU's worried face toward the camera.
- [9] 45.64 "So why would one missing vitamin stop a cut from closing?"
  - B3 YOU in front of a mirror looking over his shoulder at the open cut, scratching his head; a big "?" pops.
- [10] 48.91 "You see, your body glues a cut shut with a protein called collagen, and it can't make collagen without vitamin C."
  - B4 explainer zoom-in: a giant cartoon cross-section of skin with a gap; rope-like collagen fibres (pink/cream twisted
    strands) weave across and pull the gap shut on "glues ... shut"; label COLLAGEN. B5 "can't make collagen without vitamin C":
    a little factory/cell with a VITAMIN C orange-coloured key; without it the conveyor stops and fibres come out floppy and
    broken.
- [11] 55.20 "It's like building a brick wall with no mortar. The bricks are there, but nothing holds."
  - B6 a builder (YOU in overalls) stacks a red brick wall with no mortar; "nothing holds": it wobbles and topples (kick only
    if it lands hard; keep it gentle).
- [12] 59.43 "So they drip vitamin C into your veins, and ten days later, the cut is healing normally." (DAY 192)
  - B7 (xf) ward 1940: YOU in a bed, a glass IV bottle on a stand labelled VITAMIN C dripping (drop animation) into a tube to his
    arm, nurse adjusting it. B8 "healing normally": CU back, the seam closes and becomes a neat healed line; YOU cheers.
- [13] 64.51 "The two teenagers caught with orange juice had the right idea all along."
  - B9 the two teens in the cafeteria (golden afternoon light) raising big orange juice glasses at the camera, smug grins,
    clink on "right idea".
- [14] 68.41 "Genius or reckless? Tell me in the comments."
  - B10 YOU in white coat holding an orange in one hand and a chocolate bar in the other, raising each like scales, eyebrows
    up, toward the camera. Hold to the end.

## Interfaces between A and B
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P033 = { YOU, COLLEAGUE, NURSE, TEEN1, TEEN2,
  sets (by name), props (TRAY, OJ1, OJ2, SCALPEL, MIRROR?, BACKCUT with userData.set(state 0 fresh cut .. 1 healed, gap 0..1)),
  props0 (hides hand props, resets head turns), backCutShot(t0, t1, o)? (optional helper that stages the back-cut scene) }.
  B uses these for B1-B3, B7-B10; if missing, B builds stand-ins in its own file until A's land.
- Owner per file: A = shots_a.js + prototypes/ricks-look/clinic1939.js; B = shots_b.js + prototypes/ricks-look/collagen.js;
  audio = score.py + mixep.py (+ audio.sh already copied). Read-only reuse is fine for hospital.js, tug.js, interiors.js,
  props.js, period.js, modern.js, kit.js. Do not edit scurvy.html; tell the lead if it must change.
