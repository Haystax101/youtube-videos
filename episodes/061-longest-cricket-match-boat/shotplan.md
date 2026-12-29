# 061 The longest cricket match ever was ended by a boat (the Timeless Test): shot plan

True story, Durban, South Africa, 3-14 March 1939. The fifth Test between South Africa and England at Kingsmead has NO time limit: it
must go on until someone wins. Rain and the heavy roller keep making the pitch perfect for batting. South Africa bat for days, England bat,
South Africa bat again. England are set 696 to win (a record). One English bowler bowls 766 balls. England creep to 654 for 5, just 42
short, then rain falls again and the captain checks his watch: their ship home leaves from Cape Town, a thousand miles away by train. The
two captains shake hands; it's a draw after twelve days. Nobody ever plays a timeless Test again.

CHARACTERS = FLAT Ricks characters (`flat_only`: 1939 cricket whites need the flat cast). Template: copy
episodes/060-own-country-sea-fort/fort.html (the newest flat page, built from 051 goal.html, already split into ./shots_a.js then ./shots_b.js)
to `match.html` and swap the header comments and module imports. Read RULEBOOK.md in full first (sections 5-8 are the build rules).
Reuse: cricket kit and props in prototypes/ricks-look/cricket1981p.js (bat, holdBat, ball, pads/trackPads, gloves, mitts, coat for umpires);
the stadium in prototypes/ricks-look/mcg1981.js (buildMCG) is a 1981 giant oval: Kingsmead 1939 is SMALLER and older (low wooden and
corrugated-iron stands with white-painted rails, a members' pavilion with a clock and a balcony, palm trees and a subtropical green hill/
city behind, a big black manual scoreboard with white number plates, no floodlights, no advert logos; invented painted boards are fine:
"TEA ROOM", "GRANDSTAND", "MEMBERS"). Either add an option to buildMCG or write a lighter `kingsmead1939` ground; must stay under the MCG
budget (swiftshader < 3 s a frame). The 166-model pack (prototypes/ricks-look/assets.js A.loadModel, models/catalog.js) for trains, ships,
houses, furniture where it fits. Credits via A.creditLines().

Cast: ENGLAND batter (whites, cap, pads, gloves), English BOWLER (tall, whites, sleeves rolled), England CAPTAIN (older, whites, blazer
over them later, a pocket watch), SOUTH AFRICA captain (whites, green cap), South African fielders in green caps, 2 UMPIRES in long white
coats and hats, GROUND STAFF pulling/pushing a huge heavy roller (cast-iron, two men or a horse-less push rig), a few spectators with
1930s hats and umbrellas. A modern-ish family for the analogy (kids at a board game, mum at the door).

PLACES: (1) KINGSMEAD ground, sunny and then rainy (rain sheets, puddles, umbrellas, covers NOT used: the pitch was uncovered). (2) the
scoreboard close-ups (runs counting, the DAY label). (3) a MAP graphic: South Africa outline, DURBAN dot, a steam train line to CAPE TOWN
"1,000 MILES" written in words on screen is OK as "1000 MILES"; a ship at Cape Town. (4) a 1939 steam train at a platform and a big ocean
liner with its funnel smoking (invented name, e.g. "SS GOLDEN CAPE"; never a real ship name). (5) analogy: a living room with a board game
spread out, kids still playing, piles of snack wrappers; mum in the doorway pointing at the clock. (6) present-day-ish cricket field for the
five-day rule (a calendar flipping 5 days, a DRAW stamp).

FIRST FRAME (rule: ONE person already doing the strange thing, clear with the sound off): the ENGLAND BATTER at the crease, mid-shot, front
three-quarter, playing a shot as the ball comes in, while behind him the big scoreboard's DAY plate flips over and over (DAY 1, 2, 3...) and
the sky goes day-night-day; label "NO TIME LIMIT" at the top. Camera already moving (slow arc). On "twelve days" a calendar's pages peel
off; on "boat" an ocean liner's horn blows / the liner slides into frame behind the ground.

MOTION (hard target): qa.py's motion check counts people and props moving; quiet time must be under 20% (FAIL over 30%). EVERY hold needs a
linear camera move (copy `arcC` from episodes/057-tennis-match-three-days/shots_b.js) AND something in the subject moving (batting, walking,
roller rolling, rain, flags, crowd). Check pairs of stills with /tmp/bmot.py (>= 3 px/frame). No shakes near 8 Hz; no whip cuts.
Camera rules: action at its word; faces front three-quarter; subjects 40-70% of frame height; clean foreground; shots 1.2-2.5 s; caption band
(y 1250-1450) and label band (y 250-400) clear of faces. EVERY pose and camera a pure function of t (qa renders frames out of order; call
primePace() as in prototypes/ricks-look/dia1996.js if walkTo is used). No thin alpha-tested textures under moving cameras. BLUR FLIGHTS only at
2-3 place/time changes (ground -> map, map -> station, -> living room). Speaking characters (bowler, captain, batter) have moving mouths from
EP/mouth.json via setTalk like 059/060, on their line's words. Key every event to words with WT(beat,'word')/TB(beat) + fallbacks; timeline.json
is a Kokoro draft until the Chatterbox take lands, then I re-time and you re-check.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/durban1939.js; also owns match.html)
Build first: the Kingsmead ground with a scoreboard that takes live text (`board({day, runs, wkts, target})`), the heavy roller with ground
staff, rain (`rain(k)` + puddles + darkening sky), day/night sky cycling for the hook, cast specs with 1939 kit. READY line:
`// READY: kingsmead roller rain board cast1939`. Register on X.P061.
- [0] hook: frame 1 above. "however long it takes": the scoreboard DAY plate flips, sun races across, shadows sweep. "twelve days": calendar
  pages peel off over the ground. "boat": a liner horn blast; an ocean liner glides behind the pavilion (cheat, it's a joke beat) or a ship's
  wheel insert.
- [1] rule: a generic modern-ish match; a big desk calendar flips five pages; on "draw" a DRAW stamp slams on a scorecard.
- [2] (1939): the two captains (England, South Africa) shaking hands over a document "NO TIME LIMIT" on a table on the pavilion balcony.
- [3] "until one team won": umpire looks at a pocket watch, shrugs and throws it away (it bounces on the grass); "whatever it took" fielders
  sit down on the grass.
- [4] (DAY 4): South African batter hits, runs; then the England batter; then the South African again, a quick montage on the same field with the
  scoreboard numbers climbing (530, 316, 481 shown on the board on the right words).
- [5]: rain pours, players run off with jackets over heads; then ground staff push the heavy roller across the wet pitch; the pitch shines flat;
  the batter smiles.
- [6] (DAY 7): the scoreboard: TARGET 696 big and red; the England batter's jaw drops; a giant stack of runs (numbers flying up) or the board
  rattling.
## Agent B: beats 7-14 (shots_b.js; module prototypes/ricks-look/durban1939b.js)
Until A's READY line, stand-ins; then reuse A's ground/cast (never edit A's files).
- [7]: the English bowler running in and bowling again and again (a counter on screen climbing to 766 on "seven hundred and sixty-six"); he
  says "I can't feel my arm." (mouth moving), arm dangling limp, wobbling.
- [8] (DAY 12): the England batter hitting boundaries, the scoreboard ticking up 219 next to his name plate (invented name plate "EDRICH" is a
  real person's surname: OK, but no face likeness needed); the board total climbing toward 696.
- [9]: board 654-5, "42 TO WIN"; then rain sheets in; the England captain on the balcony pulls out a pocket watch, close-up; he says
  "Lads, we've got a boat to catch."
- [10] "You see,": blur flight to the MAP: Durban dot, a dotted train line drawing to Cape Town, "1000 MILES", a small liner at Cape Town with
  smoke; then a 1939 steam train with steam puffing.
- [11] (*DRAW*): the two captains shake hands in the rain on the field; DRAW stamp; the England batter, pads on, says "Twelve days, and nobody
  won?" arms out in disbelief; then the team with suitcases running for the train.
- [12] analogy: living room board game marathon, kids with heavy eyes, mum in the doorway pointing at a clock; a kid flops onto the board.
- [13] payoff: back at Kingsmead empty at dusk, a groundsman locks a gate with a sign "NO TIME LIMIT" that falls off / gets crossed out; the
  scoreboard dims.
- [14] CTA: the England batter on the ship's deck as the liner leaves, looking back at the shore, slow arc, hold to the end (question on screen
  comes from the caption).
