# 030 Ship frozen ice: shot plan

Premise ("you" story, survives): 2019, you are a scientist on a German research icebreaker (MOSAiC, Polarstern) that is
frozen into the Arctic pack ice ON PURPOSE and drifts with it for a year. Polar night, -40, polar bears, the ice cracks
through the camp. Then the explanation (the ice drifts like a conveyor belt, rubber duck in a river) and the payoff:
Nansen did it first in 1893 with the round-hulled wooden Fram. Page: ice.html (Ricks look, copied from 029).
timeline.json is a Kokoro DRAFT now; the Chatterbox voice replaces it (times shift a few %), so key EVERY event to words
with WT(beat, 'word') / TB(beat), never hard-coded seconds. Do not name the ship "Polarstern" on screen; a red-hulled
icebreaker with a white superstructure is fine (generic research icebreaker, no logos).

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action on screen at its word.** Verbs: freeze, live, switches off, sets, freeze (eyelashes),
   wandering, works next to / follows, cracks, opens, drag, trap, let go, carry, dropping, see where it goes, carried,
   did it first, squeezed it up, following.
2. **Front three-quarter angles.** Faces toward the lens (within about 45 deg). Never shoot a back unless the other face
   fills the frame. Figures are flat: side views go paper-thin.
3. **Subjects big.** Main character head+torso or full figure fills 40-70 % of frame height. Wides only to open a place,
   and even then people are at least a quarter of frame height (the ship-in-ice establishing wide may be the exception:
   keep the ship big and readable).
4. **Clean foreground.** No rails, masts, ropes, tent poles, instruments or other people between lens and subject.
5. **Shots 1.2-2.5 s, cut on the word, ~2 shots per sentence.** xf: true only for place/time changes; plain cuts between
   angles in one place. Held shots, slow push, snap-zoom burst on the key word, smooth glides, NO whips, camera kicks
   only on real impacts (the crack).
6. **Everyone moves.** People stamp their feet, rub their arms, breathe steam; snow drifts; flags flap; bears plod.
7. **Readable at phone size.** The ship stuck in ice, the dark polar night with stars/aurora, the frosted eyelashes, the
   polar bear, the flare gun, the crack splitting the camp, the drift map arrow, the rubber duck, the round hull being
   squeezed up must read instantly. Keep the caption band (y 1250-1450 of 1920) clear of key action and the top label
   band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in ice.html as it is. Bright, saturated, high fidelity. Polar
   night must stay readable: deep blue-violet sky, moon/aurora light, warm ship floodlights, never murky black.

## Shot list (beat [n], Kokoro draft start)

### Agent A: beats 0-4 (shots_a.js; reusable sets/props/beasts in prototypes/ricks-look/arctic.js; may reuse polar.js read-only)
- [0] 0.15 "I dare you to freeze your ship into the Arctic ice on purpose, and live there for a whole year." label FROZEN *ON PURPOSE*
  - A1 cold open, strangest image: the red icebreaker locked solid in flat white pack ice, YOU (big-head scientist in a
    red/orange polar parka, fur hood, goggles up) standing on the ice in front of it, front three-quarter, waving the
    camera on toward the ship; ice crust creaks up the hull (frost sparkle FX on "freeze").
  - A2 "live there for a whole year": YOU in a tiny tent / on deck, holding a mug with steam, shrugging cheerfully; snap
    zoom on "year".
- [1] 5.42 "It's twenty nineteen. You're a scientist on an icebreaker, and the captain switches off the engines in the ice." (DAY 1)
  - A3 "scientist on an icebreaker": YOU on the deck / ice with clipboard and instrument case, colleagues unloading crates,
    ship big behind.
  - A4 "the captain switches off the engines": the bridge: the captain (white beard, captain's cap, navy jumper) turns a
    big key / pulls the engine lever to STOP; the funnel smoke stops; the ship's thrum dies.
- [2] 11.87 "Then the sun sets and doesn't come back for months. It's forty below, and your eyelashes freeze." (MONTH 1)
  - A5 (xf) "the sun sets": the sun sliding below the ice horizon, sky going from orange to deep blue-violet with stars and
    a green aurora; the ship's floodlights flick on.
  - A6 "forty below": a thermometer insert dropping to -40, frost creeping.
  - A7 "your eyelashes freeze": CU of YOU in the hood, steam breath, frosted white eyelashes and brows (draw frost),
    blinking stiffly, shivering.
- [3] 17.19 "Polar bears keep wandering past, more than sixty of them, so a guard with a flare gun follows you everywhere."
  - A8 "Polar bears keep wandering past": low camera on the ice: a big polar bear plods past the floodlit camp (build a
    good stylised polar bear in arctic.js: chunky, cream-white, black nose and eyes, walk cycle), YOU freezes mid-step.
  - A9 "more than sixty of them": several bears (3-5) wandering at different distances; on "sixty" a "60+" label pops.
  - A10 "a guard with a flare gun follows you everywhere": YOU walks toward camera taking ice samples; the guard (parka,
    orange flare pistol held up) right behind/beside, glancing around; comic: YOU stops, guard stops.
- [4] 23.59 "Then the ice cracks. A split opens right through your camp, and you drag the tents to safety." (MONTH 5)
  - A11 "the ice cracks": low shot, a jagged crack zig-zags across the snow toward the lens (impact + kick), dark water
    showing.
  - A12 "A split opens right through your camp": high wide over the camp: the crack widens into a lead of black water
    between tents and instrument huts, cables stretch.
  - A13 "you drag the tents to safety": YOU and two colleagues haul a tent / sled away from the edge toward camera, straining.

### Agent B: beats 5-11 (shots_b.js; reusable sets/props in prototypes/ricks-look/fram.js; may reuse polar.js read-only)
- [5] 29.02 "So why would anyone trap a ship in the ice and let it go?"
  - B1: a slow crane up from YOU on the ice (looking puzzled, scratching hood) to the lone ship in the endless ice under the
    aurora; a "?" sprite. (B builds its own simple icebreaker in ice for its shots or reuses A's via X.SETS if registered.)
- [6] 32.43 "You see, Arctic ice never stands still. Wind and currents carry it across the ocean like a slow conveyor belt."
  - B2 (xf) "Arctic ice never stands still": a big painted globe/map view of the Arctic from above: the pole, Siberia and
    Greenland coasts, the white ice cap with flowing arrows; the tiny ship drifts along the arrow (Transpolar Drift).
  - B3 "Wind and currents carry it": wind swirl sprites and current arrows under the ice; the ice cap slides.
  - B4 "like a slow conveyor belt": cut-in: the ice field drawn as a conveyor belt with rollers, the ship riding on it.
- [7] 38.8 "It's like dropping a rubber duck in a river to see where the water goes. Your ship is the duck."
  - B5 (xf) a sunny riverbank: a kid (or YOU in summer clothes) drops a yellow rubber duck in a stream; it bobs away
    downstream; they follow pointing. Front three-quarter, big.
  - B6 "Your ship is the duck": the duck in the water with a tiny red icebreaker funnel/sticker on it, or a match cut from
    the duck to the ship; snap zoom on "duck".
- [8] 44.12 "By the end, the ice has carried you more than three thousand kilometres." (DAY 389)
  - B7: the map again: the drift line zig-zags from the start point past the pole toward Greenland; "3,000+ km" label; a
    calendar flips to DAY 389; YOU cheering on deck as the ship breaks free into open water (survives).
- [9] 48.17 "And the trick is old. In eighteen ninety three, Fridtjof Nansen did it first, in a wooden ship with a round hull, so the ice squeezed it up." (label 1893)
  - B8 (xf) "Fridtjof Nansen did it first": 1893: the Fram, a stout three-masted black-hulled wooden schooner, frozen into
    pack ice; Nansen (fair moustache, fur hat, 1890s wool coat) on the ice, front three-quarter, proud.
  - B9 "with a round hull": a cut-away of the bowl-shaped hull in the ice.
  - B10 "so the ice squeezed it up": the ice slabs press in from both sides and the hull pops UP onto the ice instead of
    cracking (arrows, creak); Nansen grins.
- [10] 56.56 "The most high tech Arctic expedition ever was following a wooden ship."
  - B11: split/side-by-side or glide: the modern icebreaker following the same arrow behind a ghostly Fram ahead; or YOU on
    the modern deck looking through binoculars at the Fram's route on the map. Snap zoom on "wooden ship".
- [11] 60.7 "Comment what you want to know next." Hold on YOU with frosty eyelashes grinning, or Nansen saluting; slow push;
  ends 0.3 s after the last word.
