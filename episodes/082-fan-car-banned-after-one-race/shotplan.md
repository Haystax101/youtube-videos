# 082 The Most Unbeatable Fan Car, Banned After One Race: shot plan

True story: the Brabham BT46B "fan car", Swedish Grand Prix, Anderstorp, 17 June 1978. An engine-driven fan at the back, said to be for
cooling, pulled the air out from under the car, with sliding skirts sealing the sides; every blip of the throttle squatted it. Lauda sat behind
the leader, passed him and won by 34 seconds; rivals said it threw dirt and stones; the win stood, but Ecclestone withdrew it after one race
and the rules were reworded so fans like it were out. One race, one win. Invented plain livery: blue #1 with white trim, no Brabham
logo, no Parmalat livery, no real sponsor marks anywhere. The narration names only Lauda and Ecclestone.

Voice: Chatterbox Michael (am_michael arm of the narrator A/B), 65.1 s; voice.wav + timeline.json + mouth.json (boss, rival).
Beats (s): 0 hook 0.15-5.55 | 1 start 5.55-11.41 | 2 pits 11.41-22.29 (boss "Don't rev the engine in the pits!" 20.73-22.3) | 3 race 22.29-28.55 |
4 rivals 28.55-35.09 (rival "It's like a giant vacuum cleaner!" 31.70-33.0) | 5 question 35.09-38.57 | 6 yousee 38.57-48.22 | 7 like 48.22-51.88 |
8 payoff 51.88-63.46 | 9 close 63.46-65.08. All shots in shots_a.js (shots_b.js is an empty stub). Cuts on words.

Cast (sticky.js makeSticky + drawRichFace, castLight, studio finish): the driver (blue overalls, helmet), the team boss (grey bowl hair,
glasses, dark suit), the leader's driver (green) who says the vacuum line, the red car's driver, three mechanics, the official with a
clipboard, three rival team bosses, the kitchen man, two extra drivers. Weight (weight.js) on every mover.

Sets: swe78 = brawn2009 melbourne() pits1998 set restyled dry and sunny (podium hidden; uMir shader clash renamed in shots_a.js),
kitchen78 = PUD.kitchen, rules78 = BR.rulesRoom. New reusable module: prototypes/ricks-look/fancar1978.js (the 1978 car with fan, skirts
glow, stones, airflow streaks; sitIn; helmets; cast specs; vacuum, rug, rule book with NO FANS stamp).

Shots:
- A0a 0.00 rear quarter, blips at 0.22 and ~2.06: fan spins up, car squats (action by 0.5 s); A0b 3.41 fan car blasts past the flag, grit. Chip +34 SECONDS.
- A1a 5.51 mechanics push the car out, strain, roll, stop; push to the fan. Chip SWEDEN 1978. A1b ~9.7 crane to the grandstand.
- A2a ~11.7 boss pats the "cooling" fan, official sceptical; A2b 13.57 low at the sidepod: two blips squat it, mechanics jump back;
  A2c 17.37 boss walks round, leans in; A2d ~20.6 his line, finger jabs.
- A3a 22.25 start lights out on 'began'; A3b 23.72 tracking alongside the leader; A3c ~28.0 swept past.
- A4a 28.51 grit and stones at the red car; A4b THUMBNAIL hold 30.95-31.65, then the rival's line; A4c ~32.98 the finish, crew on the wall. Chip WON BY 34 SECONDS.
- A5a 35.05 the garage, the driver shrugs on 'never'.
- A6a 38.53 air streaks out of the fan; A6b ~41.15 skirts glow and seal; A6c ~43.6 faster = lower, arrows; A6d ~46.6 flat out on the track.
- A7 48.18 kitchen: vacuum stuck to the carpet, he heaves, the rug lifts, it drops back.
- A8a 51.84 trophy up, official nods on 'legal'; A8b 54.43 rival bosses storm up; A8c 56.33 boss waves, mechanics heave the car back into the garage;
  A8d 58.91 rules office: rule book slam, NO FANS stamp; A8e 61.56 trophy set on the nose. Chip 1 RACE, 1 WIN.
- A9 63.42 beside the car, fan winding down, he turns to us: "Would you have banned the fan car?" Chip BAN IT?

THUMBNAIL: 31.40 s (A4b, held still 30.95-31.65): the leader's driver's big furious face pointing at the yellow fan of the blue car.
File: /mnt/project-files/gary-tries-it/thumbnails/082-fan-car-banned-after-one-race-thumbnail.jpg

Sound: audio.sh -> score.py (silent) -> mixep.py (082 section at the end) -> two-pass loudnorm -14 LUFS. No music. New CC0 previews in
/tmp/sfx082 (sources.txt).
