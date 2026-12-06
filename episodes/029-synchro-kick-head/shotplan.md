# 029 The sport that keeps kicking people in the head: shot plan

Premise (second person, "you" story, survives): you join a synchronised swimming team, train upside down, get kicked in the
head during a lift, keep smiling for the judges, get a concussion; then the explanation and the payoff. Characters are women
(the "you" swimmer plus 7 teammates, a coach, a doctor, judges). Page: pool.html (Ricks look, copied from 028).
timeline.json is a Kokoro DRAFT now; the Chatterbox voice replaces it later (times shift), so key every event to words with
WT(beat, 'word'), never to hard-coded seconds.

## Camera and action rules (george, 4 Dec, after 027 v1: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action on screen at its word.** Each verb (join, train, twist, kick, launch, comes down, cracks, ring,
   blurry, smiling, checks, stay inches apart, throw out of the water, can't see, hammers, keep smiling) gets a shot of someone visibly doing it.
2. **Front three-quarter angles.** Faces toward the lens (within about 45 deg). Never shoot a character's back unless the
   other face fills the frame. The figures are flat: side views go paper-thin.
3. **Subjects big.** Main character head and torso, or full figure, fills 40-70 % of frame height. Wides only to open a
   place, and even then people are at least a quarter of the frame height.
4. **Clean foreground.** No masts, gunwales, oars, ropes, rails or other people between the lens and the subject. Check
   every still. In the pool, shoot from the deck edge, from just above the water, or from underwater looking at faces; lane ropes and
   other swimmers' legs must not cross the faces.
5. **Shots 1.2-2.5 s, cut on the word, about 2 shots per sentence.** Crossfade (xf: true) only for a place or time change;
   plain cuts between angles in one place. Held shots with a slow push plus a snap-zoom burst on the key word; smooth
   glides; NO whip pans; camera kicks only on real impacts.
6. **Everyone moves.** Characters gesture and react; the boat bobs on the swell; water moves; gulls fly.
7. **Readable at phone size.** The nose clip, the sparkly costume, the slick gelatin hair, the lift, the heel hitting the
   head, the doctor's penlight, the judges' score cards must read instantly. Keep the caption band (y 1250-1450 of 1920) clear of key action
   and the top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in sea.html as it is. Bright, saturated, high-fidelity, never
   an asset that looks unrealistic or cheap.

## Shot list (beat [n], Kokoro draft start time)

### Agent A: beats 0-7 (shots_a.js; reusable pool set and swimmer bits in prototypes/ricks-look/pool.js)
The set: a bright Olympic aquatics hall (turquoise water with caustics, lane ropes, starting blocks, tiled deck, big windows
or skylights, colourful flags and a scoreboard, judges' table with score cards, stands with a crowd), plus an UNDERWATER
view (blue, sun rays, bubbles, the pool floor lines, swimmers' legs and bodies, the surface seen from below).
- [0] 0.15 "I dare you to guess the Olympic sport that keeps kicking people in the head."
  - A1: the strangest image: underwater, "you" (nose clip, big smile, sparkly suit) mid-routine as a teammate's heel swings
    into the side of your head; bubbles burst; impact FX on "kicking"; you're still smiling. Front three-quarter, MS.
  - A2 "Olympic sport": above water: a row of legs rising perfectly out of the water in a vertical, sparkles, the crowd
    cheering behind; snap zoom on "head" back to your dizzy smiling face breaking the surface.
- [1] 4.26 "You join a synchronized swimming team. Nose clip, sparkly costume, hair glued down with gelatin." (DAY 1)
  - A3 "You join": you walk onto the pool deck in a tracksuit toward camera; the coach (whistle, clipboard) waves you in;
    the team waves.
  - A4 "Nose clip": quick CU: you pinch a nose clip on (snap zoom), "sparkly costume": glitter sparkle FX over the suit,
    "hair glued down with gelatin": a teammate brushes gelatin goo onto your hair (a jar of gelatin, a brush); you grimace.
- [2] 10.38 "You train eight hours a day, upside down, holding your breath." (WEEK 1)
  - A5: underwater: you upside down, legs up out of the surface, cheeks puffed, holding your breath; bubbles; a big pool
    clock on the wall seen above (or a label) for "eight hours".
- [3] 14.13 "Underwater, eight swimmers twist and kick inches apart, and nobody can see a thing."
  - A6: underwater wide-ish (people big): eight swimmers in a tight ring, legs eggbeater-kicking, arms sculling, inches
    apart; camera glides around them.
  - A7 "nobody can see a thing": your POV-ish front shot: eyes squeezed shut, bubbles everywhere, a foot whooshes past your
    nose.
- [4] 19.27 "Then comes the big lift. Your teammates launch a girl into the air, and she comes down feet first." (WEEK 6)
  - A8 "the big lift": above water, low from the waterline: the team stacks under the flyer; on "launch" she flies high
    into the air (splash FX), the crowd gasps; follow her up (crane up).
  - A9 "comes down feet first": she plunges back feet first right where you are; you look up, eyes wide.
- [5] 25.02 "Her heel cracks you right on the head. Your ears ring, and the pool goes blurry."
  - A10 "cracks": underwater CU: her heel hits your head; impact FX, camera kick, stars.
  - A11 "ears ring, pool goes blurry": your dazed face, stars circling, heavy depth of field blur/wobble (gentle), ringing
    sparkle FX.
- [6] 29.7 "But the judges are watching, so you keep smiling until the music stops."
  - A12 "judges are watching": the judges' table: three judges lean forward with score cards, peering.
  - A13 "keep smiling": you burst up through the surface with a huge fixed smile and jazz hands, wobbling; on "music
    stops" the team freezes in a final pose; the crowd claps.
- [7] 34.05 "The team doctor checks your eyes. Concussion."
  - A14: poolside, wrapped in a towel on a bench; the doctor shines a penlight in your eyes (light FX) and on "Concussion"
    shakes her head; you give a dizzy thumbs-up.

### Agent B: beats 8-13 (shots_b.js; may import prototypes/ricks-look/pool.js read-only once Agent A has created it;
### own reusable pieces go in prototypes/ricks-look/synchro.js)
- [8] 37.26 "So how does such a graceful sport hit this hard?"
  - B1: the empty, still pool after practice, a single nose clip floating on the water; slow push; on "hard" a ripple.
- [9] 40.41 "You see, the swimmers stay inches apart, and their kicks are strong enough to throw a person out of the water."
  - B2 "stay inches apart": a top-down (overhead) view of the formation: eight swimmers in a tight pattern, with a ruler
    or "INCHES" label between two heads.
  - B3 "kicks are strong enough to throw a person out of the water": underwater side view of the eggbeater kick (legs
    circling, motion arcs), then cut to the surface as a swimmer rockets up out of the water waist-high, then a teammate
    thrown into the air (splash FX).
- [10] 46.51 "Under the surface they can't see each other, and there are no helmets."
  - B4: underwater, murky with bubbles, two swimmers' faces nearly bump, eyes shut; on "no helmets" a football-style
    helmet drops into frame with a red X / or a swimmer reaches for a helmet that floats away. Keep it readable.
- [11] 50.29 "It's like a dance routine in the dark, where everyone's feet are hammers."
  - B5: the analogy set: a dark dance studio lit by one spotlight; dancers in leotards dancing in sync; on "feet are
    hammers" their shoes become big cartoon mallets that thump the floor (impact FX), one dancer ducks a swinging mallet.
- [12] 54.51 "One national team boss said every single athlete will get a concussion. And they all keep smiling."
  - B6: the team boss at a press podium with microphones saying it (moving mouth not needed, narrator speaks), camera
    flashes; on "every single athlete" cut to the team lined up poolside, each with a bandage or ice pack on the head.
  - B7 "And they all keep smiling": the whole team in the water in a final pose, giant identical smiles, sparkles; snap
    zoom to "you" with an ice pack still smiling.
- [13] 60.64 "Comment what you want to know next."
  - B8: hold on the team's smiling final pose (or "you" winking), slow push; ends 0.3 s after the last word.
