# 035 She hid in a bush to run the Boston Marathon: shot plan

Story (true, "you" format: YOU = Bobbi Gibb, 23, never named on screen). 1966. She applies to run the Boston Marathon; race
director (Will Cloney, never named: a stern man in a 1960s suit, horn-rimmed glasses, at a desk) writes back that women
aren't physically able to run that far. She rides a Greyhound-style bus across the country for four days anyway. On race day
(19 April 1966, spring, bright sun, Hopkinton village start: white New England church/houses, green, a START banner, a pack
of ~40+ men in 1960s vests with paper race numbers) she hides in a forsythia bush (bright YELLOW flowering bush, so it reads
at once) near the start, wearing her brother's Bermuda shorts and a blue hooded sweatshirt (hood up). When half the men have
passed she jumps out and joins them. The men notice and smile; they promise nobody will throw her out (thumbs up, a
friendly runner beside her). She pulls off the hoodie (black tank top swimsuit underneath, ponytail swings) and the crowd
along the road goes wild (spectators on the verge, waving, a girl college crowd cheering). Her new boys' running shoes rip
her feet into bleeding blisters (close-up of shoes with red spots, wincing face) but she keeps going. She finishes in three
hours twenty one ahead of two thirds of the men (a 1960s city finish line in Boston, a big race clock reading 3:21:40,
crowds, men finishing behind her). Mystery: how did you beat most of the men? You see: the rule was never tested; nobody
had actually let a woman try (an old rulebook with a big stamp WOMEN: NO, a "?" in a lab/test chart left blank). Analogy:
banning fish from swimming because you've never seen one in water (comic: an official with a clipboard putting a NO
SWIMMING sign in front of a fish in a fish bowl / a pond, fish looking indignant). The director still tells the papers
there's no such thing as a marathon for a woman (press scrum, reporters with notepads and flash cameras around him, a
newspaper with a headline). Payoff: sixty years later (2026, modern clothes, bright sun) YOUR bronze statue (a life-size
running woman in hoodie-less tank top and shorts, bronze material) stands at the starting line, a few steps from the
yellow bush you hid in; modern runners jog past, someone takes a photo. CTA "Rule breaker or hero? Tell me in the comments.":
back to 1966, YOU peeking out of the yellow bush, hood up, looking at the lens with a grin.

YOU look: young woman, ponytail (light brown), blue hooded sweatshirt (hood up then down), khaki/tan Bermuda shorts, white
boys' running shoes; then black tank top. Men: white/grey/blue singlets with paper numbers pinned, shorts, 1960s haircuts.

Page: marathon.html (Ricks look, copied from 034 with the update-after-camera fix; imports ./shots_a.js then ./shots_b.js).
timeline.json is a Kokoro DRAFT (66 s); the Chatterbox voice replaces it (about 15 % shorter at this 1.2 pace), so key EVERY
event to words with WT(beat, 'word') / TB(beat), never hard-coded seconds, and keep shots at 1.5 s or more on the draft.
Keep fx to about 15 a minute total (about 8 each).

Reuse read-only: prototypes/ricks-look/tug.js and athens1896.js (crowds, track), period.js, interiors.js (rooms, desks),
props.js, kit.js, nature.js (trees, bushes), modern.js (modern street bits, cars), hospital.js, clinic1939.js, flags.js.
Look at 034's shots_a.js / shots_b.js and 032's for how sets, cast and shots are written.

## Camera and action rules (george, 4 Dec: "poor camera angles, lack of movement supporting the described actions")
1. **Show every narrated action at its word**: sneaking into a marathon, banned, hiding in a bush, 1966, dream of running
   Boston, director writes back, women can't run that far, bus across the country, four days, hide in a bush, brother's
   shorts and a hoodie, half the men run past, jump out and join, men notice, promise nobody will throw you out, pull off
   hoodie, crowd goes wild, new boys' shoes, bleeding blisters, keep going, finish 3:21, ahead of two thirds of the men,
   beat most of the men, rule never tested, nobody let a woman try, banning fish from swimming, director tells the papers,
   no marathon for a woman, sixty years later, statue at the starting line, a few steps from the bush, rule breaker or hero.
2. **Front three-quarter angles**, faces toward the lens (within about 45 deg). Runners: shoot from in front, slightly to the
   side, as they run toward/past the camera (tracking dolly that moves with them so they stay big).
3. **Subjects big** (40-70 % of frame height); wides only to open a place.
4. **Clean foreground**; no branches, people or poles in front of faces; no props flying toward the lens.
5. **Shots 1.5-2.6 s on the draft, cut on the word, ~2 shots per sentence.** xf only for place/time changes. Held shots,
   slow push, snap zoom on the key word, smooth glides, NO whips; no kicks except a real impact.
6. **Everyone moves** (runners running all the time, crowd waving, flags/bunting flapping, bus rocking, birds).
7. **Readable at phone size**: the letter text (big, few words: "WOMEN ARE NOT PHYSIOLOGICALLY ABLE" ok as 2-3 lines), the
   bus, the yellow bush, the START banner, the race numbers, the blisters, the 3:21:40 clock, the fish, the newspaper
   headline, the bronze statue. Caption band (y 1250-1450 of 1920) clear of key action; top label band (y 250-400) clear
   of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in marathon.html. Bright, saturated, high fidelity spring day.
9. **Every animated value is a pure function of t** (frames render out of order on 8 machines): never accumulate state;
   SET head turns per shot, glances within +-30 deg; walk/run strides >= 0.4 s; labels depthTest off, fixed renderOrder,
   inkShield; never the fx 'splash' sprite; cull particles within ~3 m of the camera. If a set's userData.update culls by
   camera, it already runs after the camera is placed (034 fix), keep it that way. Big heads need ~1 m between people:
   a running pack must be spaced (rows ~1.2 m apart) and each runner's path computed analytically (no two paths crossing).

## Shot list (beat [n], Kokoro draft start)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/boston1966.js)
- [0] 0.15 hook (BANNED FROM THE *RACE*): A1 the yellow forsythia bush at the start; YOU's hooded face peeks out of the
  flowers toward the lens while men's legs/runners jog past behind; A2 "banned": a stern official at the START banner
  with a clipboard looking around suspiciously (YOU ducks back in).
- [1] 4.65 (1966): A3 (xf) YOU running alone on a country road at dawn in 1966 clothes (training), dreaming; A4 a
  Boston Marathon poster / newspaper on her bedroom wall she looks at ("dream of running Boston").
- [2] 8.85 (*REJECTED*): A5 the director at his desk writing/typing the letter, stern; A6 YOU at a kitchen table reading
  the letter, its big text readable ("WOMEN ARE NOT PHYSIOLOGICALLY ABLE..."), her face falls then sets hard.
- [3] 13.64 (DAY 4): A7 a 1960s silver bus driving across a desert/plains highway (side-front view, rocking); A8 inside the
  bus, YOU in a window seat, tired but determined, landscape streaming past (DAY 4).
- [4] 17.03: A9 race morning Hopkinton: YOU in hoodie and Bermuda shorts slips into the yellow bush near the START
  banner (show the brother's shorts and hoodie clearly, front three-quarter); A10 inside view from the bush toward her face.
- [5] 21.38 (GO): A11 the pack runs past the bush after the gun (men streaming past, numbers on vests); A12 "jump out and
  join them": YOU bursts out of the bush (petals fly away from the lens) and runs into the pack.
- [6] 24.73: A13 tracking shot: two men beside her glance across, surprised; A14 one gives a thumbs up and says something
  (mouth moves), the other nods; she smiles.
### Agent B: beats 7-15 (shots_b.js; reusable sets/props in prototypes/ricks-look/boston1966b.js)
- [7] 28.14: B1 running, YOU pulls off the hoodie over her head (ponytail swings, black tank top); B2 the roadside crowd
  goes wild: spectators along a leafy road with signs, college girls jumping and cheering (bunting, flags).
- [8] 31.16 (*BLEEDING* FEET): B3 low close tracking shot of her white running shoes with red blood spots; B4 her wincing
  face, gritted teeth, keeps running (a mile marker sign passes).
- [9] 35.47 (3 HOURS 21): B5 (xf) Boston finish: big race clock 3:21:40, YOU crosses the line, crowd; B6 men finishing behind
  her, panting, some walking.
- [10] 39.37: B7 a puzzled man in a singlet scratching his head at her; "?" pops.
- [11] 43.7: B8 an old rulebook on a desk with a big red WOMEN: NO stamp; B9 a blank test chart / clipboard: "TESTED? -"
  or an empty chalkboard with a big "?", a scientist shrugging.
- [12] 48.11: B10 comic analogy: an official with clipboard plants a NO SWIMMING sign by a pond while a fish in the water
  looks at him indignant (fish readable, big eyes; build it simply in boston1966b.js).
- [13] 52.22: B11 (xf) press scrum: the director surrounded by reporters with notepads and flash cameras (fx flashes ok, 2-3);
  B12 a newspaper with headline "NO SUCH THING AS A MARATHON FOR A WOMAN" (readable) - keep it his quote.
- [14] 56.96 (60 YEARS LATER): B13 (xf) present day Hopkinton start in bright sun: the bronze statue of YOU running, modern
  runners jogging past, someone snapping a phone photo; B14 glide to show the yellow bush a few steps away.
- [15] 62.52: B15 (xf) back to 1966: YOU peeking out of the yellow bush, hood up, grinning at the lens. Hold to the end.

## Interfaces
- A registers its sets via X.addSet in shots_a.js (runs first) and exposes X.P035 = { YOU, DIRECTOR, RUNNERS[], CROWD[],
  OFFICIAL, sets: { start, ... }, bush (the forsythia mesh, with its world position), props }, plus a helper
  `X.P035.dressYOU(t, look)` where look is 'hoodie' | 'tank' to switch her outfit, and the pack path helpers
  (`packPos(i, t)` pure function). B uses YOU, DIRECTOR, RUNNERS, the start set and the bush for B1-B7, B11, B14, B15; if
  missing, B builds stand-ins in its own file and switches automatically when X.P035 exists.
- B's present-day start (B13-B14) should be the SAME start set (dress it with modern bits shown only in those shots) so the
  bush is the same bush; A should make the start set's extra details easy to toggle (A exposes `sets.start.userData.era`
  or B toggles its own added group).
- Owner per file: A = shots_a.js + prototypes/ricks-look/boston1966.js; B = shots_b.js + prototypes/ricks-look/boston1966b.js;
  audio = score.py + mixep.py (+ audio.sh only if needed). Do not edit marathon.html.
