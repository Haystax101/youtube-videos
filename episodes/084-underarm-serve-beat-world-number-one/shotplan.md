# 084 The Cheekiest Underarm Serve That Beat World Number One: shot plan

True story (Roland Garros, Paris, June 1989, fourth round): 17-year-old Michael Chang, two sets down to world number one Ivan Lendl,
won the next two, then cramped so badly he could barely walk (time violation warning, water at changeovers). In the final set, at 4-3, 15-30, he served underarm; Lendl rushed in, hit a weak return, Chang passed him
and the crowd roared. At match point Chang stood near the service line to receive; Lendl double faulted (Chang won 4-6, 4-6, 6-3, 6-3, 6-3). A week later
Chang won the title, the youngest man ever to win a Grand Slam singles title. Serving underarm is legal (the rules only say the ball must be hit before it
bounces); cricket banned underarm bowling after 1981, tennis never did. Sources in script.json experiment.facts. No real names on screen
other than the two surnames on the 1989 scoreboard; invented hoardings only (CAFE LUMIERE, VELO ROUGE, TERRE BATTUE...), no real logos.

Voice: Michael (Chatterbox, cb_speed 1.2), 59.8 s; character lines: Chang 16.15-16.99, umpire 22.63-23.68, Lendl 27.92-28.52 (mouth.json).
Beats (s): 0 hook 0.15 | 1 start 5.63 | 2 comeback 11.14 | 3 cramp 17.31 | 4 serve 24.0 | 5 question 33.14 | 6 yousee 35.27 |
7 like 44.41 | 8 payoff 47.96 | 9 close 58.35 (end 59.65).

CHARACTERS = FLAT CAST (sticky.js + drawRichFace, castLight, makeStudio). Chang (teal stripes, small), Lendl (tall, white), umpire (navy
blazer, glasses, tache), goalkeeper + penalty taker (analogy). Every mover on weight.js: strokes and serves are act() phases through key
tables (UNDER, OVER, FORE, READY), cramp limps via heavy().pose + footPlan, walks via carry(). Racket always in the hand (holdRacket).

Set: new reusable module prototypes/ricks-look/clay1989.js (red clay court with slide marks, 1989 stands with crowd and signs, umpire chair,
Paris skyline, COURT CENTRAL scoreboard; ruleBook89() rule-book insert; pitch() football analogy set).

Shots (start s, page court.html, shots.js), v2 after the Ricks comparison (people big, one establishing wide only, low courtside and
push-in cameras, faces changing every 0.3-0.5 s in reactions):
0a 0.0 hook: underarm scoop side-on (0.42), racket swish, clay puff | 0b 2.5 Lendl sprints and slides (puffs, ball mark) | 0c 3.55 Chang cramp CU, sweat drops
1a 5.59 THE establishing wide (flags, awnings, stands), rally | 1a2 7.42 low courtside: Chang's forehand | 1a3 8.32 Lendl's winner, push-in on his smug face, crowd rises
1b 9.57 Chang trudges along the baseline (tracking), board 0-2 | 2a 11.1 forehand winner + fist pumps, board ticks to 2-2
2b 14.13 low courtside tracking: runs wide, leg locks, slides (clay spray), sweat | 2c 16.04 Chang line CU | 3a 17.27 limp (puff per step)
3b 18.48 drinks at the chair, then pours the bottle over his head (out to the side, never across his face); umpire taps his watch | 3c 22.51 umpire line
4a 23.96 underarm serve: low angle, push-in to his face through the scoop, crowd gasps | 4b 26.82 net insert | 4c 27.8 Lendl line (surprised, shock, sceptical, angry, panic)
4d 28.97 Lendl sprints in and slides into a weak return | 4e 32.05 Chang's pass + fist, crowd up, press flashes
5 33.1 umpire double take over the rule book, "?" | 6a 35.23 slow replay with tags | 6b 39.5 Chang bouncing the ball (CRICKET: BANNED / TENNIS: STILL LEGAL)
7 44.37 analogy: keeper dives for a rocket, the penalty rolls in | 8a 47.92 Chang walks toward us to the service line, push-in on his scheming face
8a2 50.24 over Chang's shoulder: Lendl far away bouncing the ball | 8b 51.19 Lendl's double fault | 8c 52.79 trophy lift, a wall of press flashes (*YOUNGEST* EVER) | 9 58.31 close CU

Background crew (not in QA.actors, hidden when within 3.2 m of the camera): 4 line judges in chairs, 4 ball kids kneeling, 4 photographers
with 1989 film cameras that flash. Effects: prototypes/ricks-look/clay1989crew.js (clay puffs, ball marks, sweat drops, racket swish,
waving flags, awnings, flashes); brushed-clay streaks in the court texture.

THUMBNAIL: 58.7 s (shot 9, Chang's big scheming face, ball up in one hand, racket cocked low; held still ~0.5 s).
