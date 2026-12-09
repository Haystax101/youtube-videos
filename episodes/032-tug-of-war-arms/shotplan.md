# 032 Tug of war arms: shot plan

Story (true, told straight, no Gary): 25 October 1997, Taipei. A huge outdoor party in a riverside park by the Keelung
River for Retrocession Day (the day Taiwan was handed back from Japan in 1945). The big event is a mass tug of war: over
1,600 people on one thick nylon rope. Two men, Yang and Chen, hold on near the middle. The whistle blows, everyone heaves,
the rope stretches tight and SNAPS: the broken ends whip back and tear both men's LEFT arms off below the shoulder. 42
people hurt. Rescuers rush both men, and both arms (in a cool box with ice), to hospital. Then the mechanism: nylon rope
stretches like a giant rubber band, 1,600 people pour their strength into it, and when it breaks it all flies back at once;
like a whole town pulling back one slingshot and letting go. Surgeons spend seven hours sewing the arms back on (microsurgery)
and expect the men to get most of their use back. Payoff: the party was for the day Taiwan got itself back, and it ended
with two men getting their arms back too. CTA: "Would you ever play tug of war again?"

Page: tug.html (Ricks look, copied from 031). timeline.json is a Kokoro DRAFT now; the Chatterbox voice replaces it (about
10 % shorter), so key EVERY event to words with WT(beat, 'word') / TB(beat), never hard-coded seconds, and leave shots at
1.4 s or more on the draft so they stay above 1.2 s after the final voice.

**Tone and gore:** this is a shocking but ultimately happy story. Stylised, NO blood, no wounds, no bones. The arm loss is
shown cartoonishly: the rope end whips through, a noodle arm (sleeve + hand) pops off and tumbles through the air, and the
man stares at his empty shoulder in shock (sleeve pinned/empty, a neat white bandage later). Arms in the cool box are just
a sleeve and a hand sticking out of ice cubes. The surgery is a big bright operating theatre with green gowns, masks, lamps,
a giant needle and thread stitching a seam at the shoulder (a dotted stitch line), no gore. Both men end smiling, waving
with their reattached arms (arm in a sling is fine).

Look of the place: bright sunny autumn day, saturated: a green riverside park with a wide grass field, a river with
bridges and the Taipei skyline behind (generic towers, one tall stepped tower silhouette is fine, no logos), red lanterns
and red/white bunting strung on poles, a stage with a red banner (plain, no real text or Chinese characters needed; if
text, use only "TUG OF WAR"), food stalls, balloons, a referee with a whistle and a flag. The rope: thick pale cream/white
nylon, ~5 cm, a red ribbon tied at the centre, running far into the distance with a crowd of people on both sides (two
long lines, instanced/cheap far crowd OK, near people are full sticky characters). Characters: Taiwanese men and women,
1997 clothing (polo shirts, short-sleeved shirts, caps, headbands). YANG: blue polo shirt, short black hair. CHEN: yellow
polo, glasses. Both big-head Ricks characters, faces pure white per the look.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action on screen at its word.** Verbs/nouns: lost their arms, sewn back on, party by the river,
   tug of war, sixteen hundred people grab one rope, take hold, laughing with friends, whistle blows, heaves, stretches
   tighter, crack, snaps, ripped off, forty two hurt, rush both men and both arms to hospital, tear off, stretches like a
   rubber band, pour their strength, breaks, flies back, town pulling back a slingshot, letting go, surgeons, seven hours,
   sewing, use back (moving fingers), party for Taiwan getting itself back, arms back, would you play again.
2. **Front three-quarter angles.** Faces toward the lens (within about 45 deg). Never a back unless another face fills the
   frame. Figures are flat: side views go paper-thin. On the rope, shoot from the side of the line slightly in front, so
   pullers face camera while leaning back.
3. **Subjects big.** Main character head+torso or full figure fills 40-70 % of frame height. Wides only to open a place
   (people at least a quarter of frame height), plus the one huge crowd-on-rope wide at "sixteen hundred".
4. **Clean foreground.** No poles, rope, or other people between lens and subject's face.
5. **Shots 1.4-2.5 s on the draft, cut on the word, ~2 shots per sentence.** xf: true only for place/time changes; plain
   cuts between angles in one place. Held shots, slow push, snap-zoom burst on the key word, smooth glides, NO whips,
   camera kicks only on real impacts (the snap). A short slow-motion feel at the snap is fine (narration continues).
6. **Everyone moves.** Bunting flaps, lanterns sway, the crowd cheers/claps/jumps, pullers bob and heave, the referee
   waves the flag, birds over the river, boats on the river.
7. **Readable at phone size.** The rope, the crowd, the snap, the flying arm, the empty sleeve, the cool box, the
   ambulance, the rubber band, the slingshot, the stitching and the waving men must read instantly. Caption band
   (y 1250-1450 of 1920) clear of key action; top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in tug.html as it is. Bright, saturated, high fidelity.
9. **Every animated value must be a pure function of t** (renderFrame(t) is called out of order on 8 runners): never
   accumulate rotations or state frame to frame. Reset head turns per shot and SET them; glances within +-30 deg. Walks:
   stride at least ~0.4 s per step. Labels/screens need depthTest off and a fixed renderOrder. Never use the fx 'splash'
   sprite (renders as a white pole). Particles near the lens: cull within ~3 m of camera.

## Shot list (beat [n], Kokoro draft start)

### Agent A: beats 0-6 (shots_a.js; reusable set/props in prototypes/ricks-look/tug.js)
- [0] 0.15 "Two men lost their arms in a game of tug of war, then got them sewn back on." label TUG OF *WAR*
  - A1 cold open, the strangest moment: MS of YANG and CHEN on the rope, leaning back, faces to camera, as the rope SNAPS
    beside them: the rope end whips, a sleeve+hand arm pops off and spins up past camera; their faces go shocked. Snap zoom
    on "arms". (No blood.)
  - A2 "then got them sewn back on": quick bright flash-forward: the two men in hospital gowns sitting up in beds, smiling,
    each waving his bandaged left arm (big white stitched bandage at the shoulder). (Can use agent B's ward if ready; else
    A may build a simple bright ward bit in hospital.js only if B has not; coordinate: B OWNS hospital.js. A uses
    X.P032B.wardShot(t) if present, else falls back to the park with the men waving bandaged arms.) Prefer: A1 runs to
    the end of "war", A2 from "then".
- [1] 4.93 "It's nineteen ninety seven in Taipei, and the whole city is throwing a party by the river." (1997)
  - A3 (xf) establishing wide: the riverside park, river, bridge, skyline, bunting, lanterns, stalls, a crowd milling;
    camera glides in on "Taipei".
  - A4 "throwing a party": MS of families with balloons, a lion-dance costume or a drummer on the stage, kids cheering,
    a food stall steaming.
- [2] 10.45 "The big event is a tug of war, and over sixteen hundred people grab one single rope." (1,600 PEOPLE)
  - A5 "tug of war": the referee in a striped shirt holds up the red-ribboned centre of the rope, crowd lining up.
  - A6 "sixteen hundred people grab one single rope": the huge high wide along the rope: two endless lines of people
    picking it up together, the rope stretching off to the horizon. Glide up and back.
- [3] 16.04 "Two men, Yang and Chen, take hold near the middle, laughing with their friends."
  - A7 "Yang and Chen": MS two-shot of YANG and CHEN (name tags or small floating name chips optional) grabbing the rope.
  - A8 "laughing with their friends": they laugh and joke with friends either side, nudging each other.
- [4] 20.34 "The whistle blows. Everyone heaves, and the rope stretches tighter and tighter." (SECOND 1)
  - A9 "whistle blows": CU referee blowing whistle, flag drops (fx sparkle/lines on whistle).
  - A10 "everyone heaves": low angle along one line, people leaning back hard, feet digging, faces straining.
  - A11 "stretches tighter and tighter": CU on the rope near the men's hands: rope visibly thinning/creaking, fibres
    starting to pop (stretch the rope mesh in x and thin it), straining faces behind.
- [5] 25.07 "Then, with a crack, the rope snaps, and both men's left arms are ripped clean off." (SECOND 5)
  - A12 "crack, the rope snaps": the rope parts in a burst of fibres; the two broken ends recoil fast (kick here).
  - A13 "both men's left arms are ripped clean off": the whipping rope end swings past YANG and CHEN; two sleeve+hand
    arms pop off and tumble; both men fall back onto the grass in shock, clutching empty left shoulders. Crowd falls over
    like dominoes in the background. Cartoon, no blood.
- [6] 30.06 "Forty two people are hurt. Rescuers rush both men, and both arms, to hospital."
  - A14 "Forty two people are hurt": wide of the field, people sitting on the grass holding elbows and knees, first-aid
    volunteers with white boxes kneeling.
  - A15 "rush both men, and both arms, to hospital": paramedics run a stretcher (Yang) toward a white ambulance with red
    stripes and a flashing light; one paramedic runs behind holding a cool box with two hands poking out of the ice (comic
    beat on "both arms"). Ambulance doors.

### Agent B: beats 7-12 (shots_b.js; reusable sets/props in prototypes/ricks-look/hospital.js)
- [7] 35.47 "So how can a rope pulled by people tear off a grown man's arm?"
  - B1 back at the park, frozen moment: the snapped rope lying on the grass, the crowd around it looking puzzled; a
    referee holding up the frayed end, scratching his head; snap zoom on "tear off".
- [8] 39.33 "You see, a nylon rope stretches like a giant rubber band. Sixteen hundred people pour their strength into it,
  and when it breaks, it all flies back at once."
  - B2 "stretches like a giant rubber band": stylised explainer: a giant red rubber band stretched between two hands
    (or the rope with a rubber-band overlay), stretching long on "stretches".
  - B3 "pour their strength into it": the rope with glowing yellow energy arrows/pulses flowing in from the pulling
    crowd at both ends (fx sprites), the rope glowing hotter.
  - B4 "when it breaks, it all flies back at once": the rope breaks and both ends fly back at blurring speed with speed
    lines (kick on "breaks").
- [9] 48.94 "It's like a whole town pulling back one slingshot, then letting go."
  - B5 "a whole town pulling back one slingshot": a giant Y-shaped wooden slingshot on a hill, a long line of townspeople
    hauling its band back; "letting go": they let go, a big rubber ball shoots off with a whoosh (fx), people tumble.
- [10] 52.95 "Surgeons spend seven hours sewing the arms back on, and expect both men to get most of their use back." (HOUR 7)
  - B6 (xf) "surgeons": the bright operating theatre: big round lamps, green gowns and masks, monitors with a beeping line,
    two surgeons leaning over the table, camera from patient-side so surgeon faces (masked, eyes) face the lens.
  - B7 "seven hours sewing": CU of a giant needle and thread making a dotted stitch line round the shoulder seam (the arm
    is a sleeve and hand), a wall clock spinning fast forward.
  - B8 "get most of their use back": CU of the reattached hand wiggling its fingers, the man (Yang) in bed watching it
    and grinning.
- [11] 59.43 "The party was for the day Taiwan got itself back, and it ended with two men getting their arms back too."
  - B9 "the day Taiwan got itself back": back at the park (golden hour env): red lanterns, crowd cheering, fireworks/
    confetti over the river.
  - B10 "two men getting their arms back too": YANG and CHEN, arms in slings, outside the hospital or in the ward,
    raising their stitched left arms and waving/high-fiving each other. Hold to the end of the line.
- [12] 65.83 "Would you ever play tug of war again?"
  - B11 the referee (or Yang) holding a fresh rope out toward the camera, eyebrows raised, inviting; hold to the end.

## Interfaces between A and B
- A registers the park set as X.SETS.park (via X.addSet in shots_a.js; shots_a.js runs first) and exposes X.P032 = {
  W (park set), YANG, CHEN, REF (referee), CROWD (array of near sticky people), ROPE (rope prop with
  ROPE.userData.set(t, { tension 0..1, snap 0..1, break position })), ARM (two flying arm props), props0 (hides hand
  props, resets head turns), G (x,z -> world on ground), farCrowd? }. B uses these for B1, B9, B10 and B11; if a field is
  missing, B builds its own stand-ins rather than waiting.
- B owns prototypes/ricks-look/hospital.js (operating theatre + ward + ambulance can be A's in tug.js). B exposes
  X.P032B = { wardShot(t, o) } for A2 only if cheap; A has a park fallback.
- Owner per file: A = shots_a.js + prototypes/ricks-look/tug.js; B = shots_b.js + prototypes/ricks-look/hospital.js;
  audio = score.py + mixep.py + audio.sh. Do not edit tug.html except the import list if strictly needed (tell the lead).
