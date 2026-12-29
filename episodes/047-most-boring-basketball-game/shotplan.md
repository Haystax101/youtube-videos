# 047 The most boring basketball game ever: shot plan

Story (true, no Gary): 22 Nov 1950, Minneapolis Auditorium. The Fort Wayne Pistons beat the Minneapolis Lakers 19-18 by holding the
ball, because no rule forced a team to shoot; the stall led to the 24-second shot clock (1954). Cast: GEORGE MIKAN (the Lakers' giant,
6 ft 10, round glasses, gold/blue-style kit with invented "M" lettering, number 99), Lakers teammates; PISTONS players (red/white-style
kit, invented "FW"), PISTONS COACH (suit, clipboard, sly grin), LARRY FOUST (the rookie who scores at the end); a REFEREE (striped
shirt, whistle); a 1950 CROWD of ~7,000 in hats and coats (booing, throwing paper, reading newspapers, yawning); DANNY BIASONE (Syracuse
owner, ~40s, suit, at a desk with a pencil and paper); a modern game for the payoff (players racing, a glowing 24 shot clock above the
backboard). Places: (1) a 1950 ARENA: wooden court with painted key, baskets with fan-shaped backboards, a big hanging scoreboard with
a game clock (NO shot clock), steep wooden stands, warm lights, haze. (2) Biasone's OFFICE (desk, box scores, adding machine, window).
(3) a quiz-show set for the analogy (contestant, big buzzer, a countdown). (4) a bright MODERN arena with shot clocks over both baskets.

KEY EXPLAINER for non-fans (UK viewers): in basketball you score by throwing the ball through the hoop. Show "normal" games as a fast
blur of baskets and a scoreboard racing up to 80-80; then the 1950 game frozen at 19-18. The SHOT CLOCK graphic: a big red 24 counting
down over the backboard, the ball changing hands at 0 with a buzzer.

FIRST FRAME (rule: one person doing the strange thing, clear with sound off within a second): a Pistons player standing dead still at
centre court, hugging/holding the ball, while the giant Mikan looms in front of him waving his arms, a packed crowd behind booing, the
scoreboard reading 19-18 (or 17-18 at the late stage). Action in the first 0.5 s: Mikan lunging and the player pivoting away / passing
to a teammate who also just holds it; the camera gliding around them.

Look: Ricks look, BRIGHT warm arena, saturated, BUSY but clean. Nothing mocking. Page: stall.html (copied from 046; imports ./shots_a.js
then ./shots_b.js). timeline.json is a Kokoro DRAFT; Chatterbox overwrites it in ~30 min, so key EVERY event to words with
WT(beat,'word')/TB(beat). fx ~15/min total. NO music.

## MOTION: the story is about NOT moving, so the film must move anyway (target under 40 % near-still frames): the camera orbits and
tracks around the frozen players, the crowd boos and waves, paper flies, the clock ticks, newspapers rustle, the ref paces; the
"normal game" montage is fast; the modern payoff races end to end. No random wobble, no whips, no camera kicks.

## Camera and action rules (george, 4 Dec): every narrated action shown at its word; faces front three-quarter; subjects 40-70 % of
frame height; clean foreground; shots 1.2-2.5 s, ~2 per sentence; xf only for place/time changes; smooth glides. Caption band (y
1250-1450 of 1920) clear; top label band (y 250-400) clear of faces. Every animated value is a pure function of t; labels depthTest off;
never the fx 'splash' sprite; set update() after the camera. CONTACT GATE: feet on the floor, seated fans in seats (current sit pose),
no legs through benches; window.QA.inside for held/contained items. Run `node tools/check_contact.cjs /abs/EP/stall.html` and
`node tools/check_overlap.cjs /abs/EP/stall.html 0.1`.

## Shot list (beat [n]; key by words)
### Agent A: beats 0-6 (shots_a.js; reusable module prototypes/ricks-look/court1950.js)
A FIRST builds, in court1950.js: `arena1950(T, o)` (court, baskets, hanging scoreboard with .userData.score(h,a) and .clock(sec), stands
+ crowd with moods: cheer/boo/bored/newspaper, o.modern for a bright modern arena with shot clocks `.shot(sec)`), `basketball(T)`,
`office1950(T)`, cast specs `mikanSpec()`, `lakerSpec(i)`, `pistonSpec(i)`, `coachSpec()`, `refSpec()`, `fanSpec(i)`, `biasoneSpec()`,
pose helpers (dribble, hold, shoot, pass) and `HOOK_CAM`/`hookStage(t)`. Put
`// READY: arena1950 basketball office1950 mikanSpec lakerSpec pistonSpec coachSpec refSpec biasoneSpec` at the top when they work.
- [0] hook: A1 frame 1 as above; on "refusing" push to the player's stubborn face, ball clamped to his chest.
- [1]: A2 the normal-game montage (fast baskets, scoreboard racing 20..80); A3 snap back to the frozen 1950 board "19 18".
- [2] (1950): A4 (xf) Mikan dunks/hooks over everyone, glasses glinting, a "29 IN A ROW" banner or counter.
- [3]: A5 (xf) a train/bus arrives, the little Pistons file into the arena; A6 the Pistons coach at a chalkboard: Mikan drawn with a
  big X, "NO BALL = NO POINTS".
- [4] (*NO RULE*): A7 a rule book flipping, a blank page where a "you must shoot" rule would be, a magnifying glass.
- [5]: A8 the Pistons player holds the ball, teammates stand around, Mikan waits; a clock spins through minutes; the camera orbits.
### Agent B: beats 7-14 (shots_b.js; module prototypes/ricks-look/court1950b.js)
Until A's READY line, use stand-ins; then import from ./court1950.js (never edit A's files). (Beat 6 boo belongs to B too: B does
beats 6-14.)
- [6] (*BOOOO*): B1 7,000 fans booing, thumbs down, paper cups and programmes flying; B2 fans reading newspapers, one asleep.
- [7] (*6 SECONDS*): B3 the clock hits 0:06, Foust cuts to the basket, takes the pass, lays it in over Mikan's arms; B4 the board
  flips to 19-18, Pistons celebrate, Mikan stunned.
- [8]: B5 a lonely newspaper blowing across the empty court, headline (invented) "BORING!", a "?" pops.
- [9]: B6 empty seats spreading through a stand (fans leaving); B7 (xf) Biasone at his desk with box scores and a pencil.
- [10] (*24 SECONDS*): B8 big readable maths on paper/a chalkboard: "48 min = 2,880 s", "/ 120 shots", "= 24 s", circled.
- [11]: B9 a red 24 clock appears over a backboard, counting down; at 0 a buzzer and the ball is handed to the other team.
- [12]: B10 a quiz show: a contestant hesitating, a countdown, BZZT, the host moves on.
- [13] (*+14 POINTS*): B11 (xf) the 1954-55 scoreboard racing up, then a bright modern game racing end to end under a glowing shot
  clock; B12 back to a hint of the 1950 frozen game, the clock ticking.
- [14] CTA: B13 the Pistons player from the hook, still holding the ball, shrugging to the lens; the crowd behind split into BOO and
  CHEER signs. Hold to the end.
