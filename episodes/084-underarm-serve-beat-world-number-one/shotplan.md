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

Shots (start s, page court.html, shots.js):
0a 0.0 hook: underarm scoop side-on (the serve at 0.42) | 0b 2.5 Lendl lunges | 0c 3.55 Chang cramp close-up
1a 5.59 wide rally, Lendl's winner (score 0-1) | 1b 9.56 Chang trudges along baseline, board 0-2
2a 11.1 forehand winner + fist pumps, board ticks to 2-2 | 2b 14.12 runs wide, leg locks | 2c 16.04 Chang line CU
3a 17.26 limp (footPlan) | 3b 18.47 drinks at the chair, umpire above | 3c 22.5 umpire line
4a 23.95 underarm serve side-on | 4b 26.81 net insert | 4c 27.79 Lendl line | 4d 28.96 Lendl rushes, weak return | 4e 32.04 pass + fist, roar
5 33.09 umpire with rule book, "?" | 6a 35.22 slow replay with tags | 6b 39.49 Chang bouncing the ball (CRICKET: BANNED / TENNIS: STILL LEGAL)
7 44.36 analogy: keeper dives for a rocket, the penalty rolls in | 8a 47.9 Chang walks up to the service line
8b 51.17 Lendl double faults | 8c 52.77 trophy lift (*YOUNGEST* EVER) | 9 58.29 close CU

THUMBNAIL: 58.7 s (shot 9, Chang's big scheming face, ball up in one hand, racket cocked low; held still ~0.5 s).
