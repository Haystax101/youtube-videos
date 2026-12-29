# 057 This tennis match lasted three days and broke the scoreboard: shot plan

Story (true, no Gary): Wimbledon 2010, first round, Court 18. John Isner (very tall American, 6 ft 10) v Nicolas Mahut (French). No final-set
tie break, so the fifth set ran on: day 1 (Tue evening) four sets then darkness; day 2 the fifth set all day, the courtside scoreboard froze at
47-47 and went dark, darkness again at 59-59 with the crowd chanting "we want more"; day 3 Isner won the fifth set 70-68 (11 h 5 min in all).
Wimbledon kept the rule until 2019 (another endless match in 2018); today every Grand Slam final set has a tie break.

CHARACTERS = 3D PEOPLE (character arm model3d), generic, NOT likenesses: two tennis players in white (one much taller), an umpire in a high
chair, ball kids, line judges, a packed small-court crowd (sunhats, strawberries), groundstaff, an IBM-style scoreboard technician (invented,
no IBM logo), a family playing a board game (analogy). Use prototypes/ricks-look/people3d.js exactly as 056 does (jet.html already has the
P3.steady/settle wrap and blur-flight support: copied into tennis.html). Reuse 056's code patterns: episodes/056-pepsi-fighter-jet/shots_a.js,
shots_b.js, prototypes/ricks-look/pepsi1996.js (loadCast/person/castSpec). Pack more Rocketbox people if needed (tools/people-pack/pack.mjs;
sport/athletic models if available).

Places: (1) WIMBLEDON-STYLE OUTSIDE GRASS COURT (Court 18 feel: green grass with worn baseline patches, white lines, dark green walls and
canvas, small steep stands, ivy, purple-and-green colour accents but NO real Wimbledon logo or crest, an umpire's chair, a net, a big
courtside scoreboard with games digits). Day (bright), dusk (golden then blue), day 3. (2) inside the scoreboard / a tech room for the freeze
(screens showing 47-47 glitching, then black). (3) analogy: a living room, a family round a board game that never ends (clock spinning, pizza
boxes piling). (4) today: a modern stadium court with a big screen showing TIE BREAK.

FIRST FRAME (rule: one person doing the strange thing, clear with sound off within a second): one exhausted tennis player mid-serve (or
mid-rally) on grass, front three-quarter, sweat, the scoreboard behind clearly reading 59-59 (or a big games counter), label "3 DAYS"; ball
already in motion in frame 1.

EXPLAINER for non-fans: an on-screen games tally (6-4 style chips) and a "WIN BY 2" graphic; a tie-break icon crossed out for "no tie break".
BLUR FLIGHTS (george approved): 2-3 x ~0.6 s flights only at time/place changes (day 1 -> day 2, court -> scoreboard tech room, -> today's
stadium), then hold on the action; prototypes/ricks-look/flights.js; tennis.html supports `s.fly` shots (see 056 shots_b.js).

Look: Ricks look, bright summer greens and whites; busy (crowd, ball kids running, towels, umbrellas) but clean. No music. Page: tennis.html
(imports ./shots_a.js then ./shots_b.js). Key EVERY event to words with WT(beat,'word')/TB(beat) with fallbacks (timeline.json is a Kokoro
draft until the Chatterbox voice lands, /tmp/cb057.log "voiced").
MOTION: target under 40 % near-still (046 40 %, 047 41 %): rallies with the ball flying, tracking cameras along the baseline, ball kids
sprinting, digits flipping, crowd waving. Camera rules: action at its word; faces front three-quarter; subjects 40-70 % of frame height;
clean foreground (no net posts or umpire chair across faces); shots 1.2-2.5 s; caption band (y 1250-1450) and label band (y 250-400) clear
of faces. Pure functions of t. Contact gate; run tools/check_contact.cjs, check_overlap.cjs and check_steady.cjs on tennis.html.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/wimbledon2010.js)
Build first: `grassCourt(T, o)` (court, net, umpire chair, stands + crowd, walls, scoreboard with .userData.score(sets, games) and
.freeze(k)/.dark(k), light presets day/dusk/night), `tennisBall(T)`, `racket(T)`, `gamesTally(T)` graphic, cast specs (tallPlayer,
player2, umpire, ballKid, lineJudge, fan) with P3 model names, HOOK_CAM/hookStage. READY line: `// READY: grassCourt tennisBall racket
gamesTally`. Register on X.P057.
- [0] hook: A1 frame 1 as above; "three days straight" a day/night sky whirl over the court (quick time-lapse); "rules wouldn't let it end".
- [1]: A2 the tally graphic: games 1..6 chips, "WIN BY 2" pop.
- [2]: A3 a tie-break icon appears at 6-6 then is crossed out "NO TIE BREAK"; "just keep going" the players keep rallying.
- [3] (2010): A4 the two players walk onto a small outside court, a few fans, evening light.
- [4]: A5 dusk deepening, the umpire squints, a ball vanishes in the gloom; play stopped, covers.
- [5] (DAY 2): A6 (flight) day 2 bright: a fast rally; the scoreboard flipping 10-10, 20-20, 30-30.
- [6] (*47-47*): A7 the scoreboard digits glitch and freeze at 47-47, then go black; a technician scratching his head.
## Agent B: beats 7-13 (shots_b.js; module prototypes/ricks-look/wimbledon2010b.js)
Until A's READY line, stand-ins; then reuse (never edit A's files).
- [7] (*59-59*): B1 dusk again, 59-59 on a handheld/manual board, the crowd on its feet chanting with arms up ("WE WANT MORE" placards).
- [8] (DAY 3): B2 (flight) day 3: the winning shot past the diving opponent; the tally "70-68"; the tall player falls to the grass.
- [9]: B3 a clock face spinning to 11 hours; a "?" over the umpire.
- [10]: B4 an official in a blazer clutching a rule book marked TRADITION, shaking head; calendar pages flying 2010 -> 2018.
- [11]: B5 a family round a board game that never ends: clock spinning, pizza boxes piling, everyone smiling politely, exhausted.
- [12] (*TIE BREAK*): B6 (flight) a modern stadium court, big screen TIE BREAK at 6-6; B7 back to the old scoreboard flickering 47-47
  then a wink: it breaks again (the payoff "But the scoreboard can").
- [13] CTA: B8 the two players shaking hands at the net, turning to the lens. Hold to the end.
