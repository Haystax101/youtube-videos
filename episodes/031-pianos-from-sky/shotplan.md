# 031 Pianos from sky: shot plan

Premise ("you" story, survives): 1943, you are a US soldier in a muddy, rain-soaked Pacific jungle camp. A plane drops a
big wooden crate on a parachute; inside is an olive-drab army piano (Steinway's WW2 "Victory Vertical", G.I. piano) with a
tuning kit. The cook plays and the whole camp sings. Then the explanation (morale, a piece of home; a tough little piano
with a tenth of the metal, waterproof glue, insecticide), the care-package analogy, and the payoff: the government had
banned Steinway from making pianos, so its factory made glider wings and coffins, then ended up parachuting pianos into
the war. Page: piano.html (Ricks look, copied from 030). timeline.json is a Kokoro DRAFT now; the Chatterbox voice
replaces it (times shift a few %), so key EVERY event to words with WT(beat, 'word') / TB(beat), never hard-coded
seconds. No real logos: the piano may say "STEINWAY" in plain gold serif letters on the fallboard (the narration names
it), nothing else branded. No gore, no fighting, no weapons fired: this is a warm story; rifles may lean on a tent.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action on screen at its word.** Verbs: parachute, stopped raining (rain), roars overhead, floats
   down, drag, crack open, inside is, can't read music (squinting at sheet music), can play, singing, waste a plane, knew,
   needed a piece of home, lifts a crowd, built, (tenth of the) metal, waterproof, bug spray, care package, weighs, banned,
   built glider wings and coffins, ended up parachuting.
2. **Front three-quarter angles.** Faces toward the lens (within about 45 deg). Never a back unless the other face fills
   the frame. Figures are flat: side views go paper-thin.
3. **Subjects big.** Main character head+torso or full figure fills 40-70 % of frame height. Wides only to open a place
   (people at least a quarter of frame height); the crate-on-parachute sky shot is the exception (crate big, readable).
4. **Clean foreground.** No tent poles, ropes, branches, rifles or other people between lens and subject.
5. **Shots 1.2-2.5 s, cut on the word, ~2 shots per sentence.** xf: true only for place/time changes; plain cuts between
   angles in one place. Held shots, slow push, snap-zoom burst on the key word, smooth glides, NO whips, camera kicks
   only on real impacts (crate landing, crowbar crack).
6. **Everyone moves.** Rain falls, puddles ripple, soldiers wring out socks, slap mosquitoes, the parachute billows,
   palm fronds sway, everyone sways and claps when singing.
7. **Readable at phone size.** The crate on the parachute, the green piano, the tuning kit, the cook's hands on the keys,
   the singing crowd, the "1/10 METAL" idea, the bug spray, the care package, the weight comparison, the factory glider
   wing and coffins must read instantly. Caption band (y 1250-1450 of 1920) clear of key action; top label band
   (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in piano.html as it is. Bright, saturated, high fidelity.
   Rain must still look vibrant (lush greens, warm lamplight, wet glossy mud), never murky grey; the sun comes out at the
   sing-along (sunset glow).
9. **Every animated value must be a pure function of t** (renderFrame(t) is called out of order on 8 runners): never
   accumulate rotations or state frame to frame (030 had head turns that piled up and a face cache that read stale
   state). Reset head turns per shot and SET them. Walks: stride at least ~0.4 s per step.

## Shot list (beat [n], Kokoro draft start)

### Agent A: beats 0-4 (shots_a.js; reusable sets/props in prototypes/ricks-look/war.js)
- [0] 0.15 "Why would an army in the middle of a war parachute pianos to its soldiers?" label PIANOS FROM THE *SKY*
  - A1 cold open, strangest image: low angle from the jungle clearing up into a stormy-bright sky: a big wooden crate
    swinging under a white/olive parachute, drifting down toward camp; YOU (big-head GI, olive uniform, M1 helmet) in the
    foreground looking up, mouth open, pointing. Snap zoom on "pianos".
  - A2 "to its soldiers": a row of soldiers in the camp look up together, helmets tilting, one drops his tin mug.
- [1] 4.48 "It's nineteen forty three. You're a soldier in a muddy jungle camp, and it hasn't stopped raining for weeks." (1943)
  - A3 (xf) establishing: the camp in a jungle clearing: olive tents, sandbags, a wooden mess hut, palms, mud paths with
    duckboards, rain streaks; YOU slogging toward camera through mud (boots squelch).
  - A4 "hasn't stopped raining": MS of YOU under the tent fly, rain pouring off the helmet brim, wringing out a sock,
    miserable; a buddy beside him bails water out of his helmet.
- [2] 10.68 "Then a plane roars overhead, and a huge wooden crate floats down on a parachute."
  - A5 "a plane roars overhead": low angle: a twin-engine olive cargo plane (C-47-like, no markings beyond a white star)
    sweeps over the treetops; soldiers duck and look up; kick on "roars".
  - A6 "a huge wooden crate floats down on a parachute": the crate swinging under the canopy, descending past palm tops,
    rain sparkling; it lands in the mud with a big splat (impact, mud splash geometry, kick) on "parachute".
- [3] 15.41 "Four of you drag it out of the mud and crack it open. Inside is an army green piano, with a tuning kit."
  - A7 "Four of you drag it": four GIs (YOU front) haul the crate by ropes toward camera out of the mud, straining.
  - A8 "crack it open": YOU levers a crowbar; the front panel falls away (impact, splinters).
  - A9 "Inside is an army green piano, with a tuning kit": reveal: the olive-drab upright piano standing in the opened
    crate, sparkle FX, soldiers' jaws drop; insert of the tuning kit (tuning hammer, mutes, little instruction booklet)
    in a tin box on "tuning kit".
- [4] 21.73 "Nobody can read music, but the cook can play. By sunset, the whole camp is singing." (WEEK 1)
  - A10 "Nobody can read music": YOU holds sheet music upside down, squints, turns it round; buddies shrug.
  - A11 "but the cook can play": the cook (apron over the uniform, cook's cap) cracks his knuckles, sits, plays; hands on
    the keys, music-note sprites.
  - A12 (xf) "By sunset, the whole camp is singing": golden sunset after the rain, the whole camp round the piano, arms on
    shoulders, swaying and singing (mouths open), YOU front three-quarter in the middle, big. Note sprites.

### Agent B: beats 5-10 (shots_b.js; reusable sets/props in prototypes/ricks-look/piano.js)
- [5] 26.84 "So why would an army that's short of metal waste a plane on a piano?"
  - B1: a general at a map table in a HQ tent (or YOU) holding a tiny model plane and a tiny piano, weighing them; a "?"
    sprite; on "short of metal" a pile of scrap pots and pans being collected (metal drive) could flash by. Keep it
    simple and readable: front three-quarter MS, puzzled.
- [6] 30.87 "You see, the army knew homesick soldiers needed a piece of home, and nothing lifts a crowd like a sing along."
  - B2 (xf) "homesick soldiers": YOU on a cot under a lamp at night looking at a photo of home (mum, a house), sighing,
    a thought bubble with a family round a piano at home.
  - B3 "nothing lifts a crowd like a sing along": back to the camp sing-along (reuse A's set if registered): the crowd
    jumps and cheers, helmets in the air; a "MORALE" meter sprite rising?  Keep it simple.
- [7] 37.12 "So Steinway built a tough little piano, with a tenth of the normal metal, waterproof glue, and bug spray in the wood."
  - B4 (xf) "Steinway built a tough little piano": a 1940s New York piano workshop: craftsmen in aprons fitting the
    olive piano; the plain gold "STEINWAY" lettering on the fallboard.
  - B5 "a tenth of the normal metal": a cut-away diagram / split comparison: a normal piano's big iron frame vs the GI
    piano with a small frame; "1/10 METAL" label; nine of ten metal bars fly away.
  - B6 "waterproof glue, and bug spray in the wood": a worker brushes glue, a bucket of water splashes the piano and beads
    off; then sprays the wood with a pump sprayer, cartoon bugs flee (sprites).
- [8] 43.97 "It's like a care package from your mum, except it weighs as much as three grown men."
  - B7 (xf) "care package from your mum": a front porch / home kitchen: mum (1940s dress, apron) taping up a parcel with
    cookies and socks, smiling; it is huge.
  - B8 "weighs as much as three grown men": a big balance scale: the piano on one side, three soldiers climbing onto the
    other side until it levels (or a "455 LB" label); comic.
- [9] 48.57 "And the twist? When the war began, the government banned Steinway from making pianos, so its factory built glider wings and coffins." (1942)
  - B9 (xf) "the government banned Steinway": an official in a suit slaps a big red "BANNED" stamp on a piano drawing /
    padlocks a piano; the factory boss gapes.
  - B10 "so its factory built glider wings and coffins": the factory floor: workers carry a big wooden glider wing past,
    then a stack of plain wooden coffins (no bodies); snap zoom on "coffins".
- [10] 56.67 "The company banned from making pianos for the war ended up parachuting them into it."
  - B11: glide from the factory to the sky: a piano crate under a parachute drifting down over the jungle at golden hour;
    end on YOU at the camp grinning and saluting it as it lands (or the cook playing). Snap on "into it". Video ends
    0.3 s after the last word (no CTA).
