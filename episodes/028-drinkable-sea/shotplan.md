# 028 The drinkable sea: shot plan

Premise (second person, "you" story, survives): your ship sinks off Brazil. You and your friend drift in a lifeboat with no
water. He drinks the brown sea and it is fresh, because you are floating on the Amazon's plume. Then the explanation and
the 1500 history payoff. Page: sea.html (Ricks look, copied from 027). timeline.json is a Kokoro DRAFT now; the Chatterbox
voice replaces it later (word times shift by a few %), so key every event to words with WT(beat, 'word'), never to
hard-coded seconds.

## Camera and action rules (george, 4 Dec, after 027 v1: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action on screen at its word.** Each verb (sinks, drift, cracked, pounding, drink, scoops, sips,
   spit, grins, gulps, shouts, fill, pulls you out, pours, rides on top, poured, sits, mixes, found, followed, named,
   tasting) gets a shot of someone visibly doing it.
2. **Front three-quarter angles.** Faces toward the lens (within about 45 deg). Never shoot a character's back unless the
   other face fills the frame. The figures are flat: side views go paper-thin.
3. **Subjects big.** Main character head and torso, or full figure, fills 40-70 % of frame height. Wides only to open a
   place, and even then people are at least a quarter of the frame height.
4. **Clean foreground.** No masts, gunwales, oars, ropes, rails or other people between the lens and the subject. Check
   every still. In the lifeboat, put the camera low over the water just outside the boat, or above it, looking at faces.
5. **Shots 1.2-2.5 s, cut on the word, about 2 shots per sentence.** Crossfade (xf: true) only for a place or time change;
   plain cuts between angles in one place. Held shots with a slow push plus a snap-zoom burst on the key word; smooth
   glides; NO whip pans; camera kicks only on real impacts.
6. **Everyone moves.** Characters gesture and react; the boat bobs on the swell; water moves; gulls fly.
7. **Readable at phone size.** The brown water against blue sea, the cup, the cracked lips, the rescue boat, the layer
   diagram and the cream in coffee must read instantly. Keep the caption band (y 1250-1450 of 1920) clear of key action
   and the top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in sea.html as it is. Bright, saturated, high-fidelity, never
   an asset that looks unrealistic or cheap.

## Shot list (beat [n], Kokoro draft start time)

### Agent A: beats 0-7 (shots_a.js; reusable sea sets in prototypes/ricks-look/amazon.js)
- [0] 0.15 "You're dying of thirst in the middle of the ocean, and the ocean is drinkable."
  - A1: the strangest image: YOU (big-head castaway, sunburnt, torn shirt) in a small lifeboat on a vast sea, sweating
    under a blazing sun, clutching an empty bottle and tipping it up: empty. MS, front three-quarter, horizon empty.
  - A2 "the ocean is drinkable": the camera drops to water level: the sea right beside the boat is a muddy brown/green
    (fresh) against blue further out; you stare at it. Snap zoom on "drinkable".
- [1] 3.9 "Your ship sinks off Brazil, and you drift away in a tiny lifeboat with your friend and no water."
  - A3 "ship sinks": a small cargo/fishing ship tilting and going down by the bow, smoke, splash FX; the lifeboat rowing
    away in front of it, you and your friend rowing hard (row pose) facing camera.
  - A4 "drift away in a tiny lifeboat": high wide: the tiny boat alone on a huge sea (the one allowed wide; boat readable).
  - A5 "your friend and no water": two-shot in the boat: the friend shakes an empty water can (upside down, one drop);
    both faces worried.
- [2] 9.11 "By day three your lips are cracked, and your head is pounding."
  - A6: CU of your face, red sunburn, dry cracked lips (draw cracks on the face or add a lip decal), squinting at the sun.
  - A7 "pounding": you clutch your head (pose 'head'), pulsing impact/stars FX around the head, a slight snap zoom on each
    beat of "pounding".
- [3] 12.07 "Every sailor knows the rule. Never drink the sea, because the salt dries you out even faster."
  - A8: the friend leans over the side and reaches toward the water; you grab his arm and wag a finger (pose 'wag').
  - A9 "dries you out": a quick gag cut-in: a sponge or a raisin shrivelling? Keep it simple: insert of a cup of seawater
    with salt crystals sparkling, or the friend imagining himself shrivelling (face goes 'pain'). Use what reads best.
- [4] 17.31 "But your friend has had enough. He scoops up a cup of brown water and sips it."
  - A10 "had enough": the friend throws his hands up (shrug or 'raise'), angry face.
  - A11 "scoops up a cup of brown water": low shot from the water: his hand dips a tin cup into the brown water and lifts
    it dripping (splash FX).
  - A12 "sips it": CU, he sips, eyes squeezed, you watch horrified behind him (both faces visible).
- [5] 21.54 "He doesn't spit it out. He grins, gulps the whole cup, and shouts, 'It's sweet!'"
  - A13 "doesn't spit it out": hold on his face, cheeks puffed... then a slow grin on "grins".
  - A14 "gulps the whole cup": he tips the cup right back and gulps (pose 'drink'), sparkle FX.
  - A15 "It's sweet!": he raises the cup high and cheers (pose 'cheer'), you gape (shock), snap zoom.
- [6] 25.69 "You drink your fill, and two days later a fishing boat pulls you out."
  - A16 "You drink your fill": you scoop with both hands and drink, both laughing, water splashing.
  - A17 "two days later a fishing boat pulls you out" (label DAY 6, xf): a colourful Brazilian fishing boat alongside, a
    fisherman (straw hat) reaching down and hauling you up by the arm; you wave. Front three-quarter.
- [7] 29.21 "So how can the sea be fresh, when there's no land anywhere in sight?"
  - A18: high wide crane-up from the empty lifeboat to show the huge sea: brown fresh water around the boat fading to
    blue, horizon empty in every direction, slow push. (Mystery: no land.)

### Agent B: beats 8-12 (shots_b.js; reusable sets in prototypes/ricks-look/amazonia.js)
- [8] 32.75 "You see, you were floating on the Amazon. It pours a fifth of all the river water on Earth far out to sea."
  - B1 "You see, you were floating on the Amazon" (xf): a big aerial/map-like shot: the jungle coast of Brazil at one
    side, the huge brown river mouth pouring a brown plume out over blue sea; the tiny lifeboat far out inside the brown.
    Glide/crane toward the mouth.
  - B2 "a fifth of all the river water on Earth": a fun diagram: five rivers drawn as streams pouring into a big jug or
    globe; one of the five (the Amazon, labelled) is as big as the other four... or a globe with rivers where the Amazon
    gushes. Pick what reads best; an on-screen "1/5" label helps.
  - B3 "far out to sea": the plume pushing out across the sea, the brown front moving outward (animate the plume edge).
- [9] 38.47 "Fresh water is lighter than salt water, so it rides on top of the ocean in a thin layer."
  - B4: a cut-away tank / ocean cross-section: a brown fresh layer on top of blue salt water; "FRESH" and "SALT" labels;
    a tiny lifeboat on top; the fresh layer slides out over the salt on "rides on top". Arrows. Big and clean.
- [10] 43.4 "It's like cream poured into coffee. It sits on top for ages before it mixes in."
  - B5 (xf): a kitchen/café: a character pours cream into a glass mug of black coffee (pour pose), the white cream sits
    on top as a layer; front three-quarter MS of the person, then an insert of the glass on "sits on top".
  - B6 "before it mixes in": a spoon stirs and it swirls into brown; the person sips, satisfied.
- [11] 48.12 "Five hundred years ago, a Spanish captain found this fresh water at sea and followed it to land." (label 1500)
  - B7 (xf): a caravel at sea (sails, red cross), the captain (Spanish 1500 costume, helmet or hat) on deck leaning over;
    a sailor hauls a bucket of brown water; the captain tastes it from his palm, eyes wide.
  - B8 "followed it to land": the caravel sails toward a jungle coastline on the horizon through the brown water; the
    captain points ahead ('point'), crew cheer.
- [12] 53.41 "He named the river the Sweet Sea. The biggest river on Earth was found by a sailor tasting the ocean."
  - B9 "Sweet Sea": the captain stands at the river mouth (jungle, parrots), raising his hat; a painted banner/map label
    "MAR DULCE" (Sweet Sea).
  - B10 "found by a sailor tasting the ocean": CU of the captain licking his finger / sipping from a cup with a satisfied
    smile; end on his face (or glide back to the lifeboat for the loop), video ends 0.3 s after the last word.
