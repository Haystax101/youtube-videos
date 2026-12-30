# 074 This football team lost a game 222-0, and it wasn't even a real team: shot plan

True story (7 Oct 1916, Grant Field, Atlanta). Cumberland College (Lebanon, Tennessee) had scrapped football, but a scheduling contract made it
play Georgia Tech or pay a $3,000 forfeit. Baseball captain George Allen rounded up fraternity brothers and law students (12-19 men) and took
the train. Tech scored on and on; coach John Heisman at half time: "Hit 'em clean, but hit 'em hard!" 126-0 at half time; the second-half
quarters were cut to 12 minutes. Grantland Rice wrote Cumberland's best play was a run that LOST six yards. Final 222-0; Cumberland made no
first downs. Why: that spring Cumberland's baseball team beat Tech 22-0 with what Tech called hired professionals; 22 became 222. The Heisman
Trophy is named after him.

Voice: Jett, 65.0 s, voice.wav + timeline.json (word times) + mouth.json (heisman, player) in this folder. Beats (s):
0 hook 0.15-6.61 | 1 rule 6.61-11.67 | 2 scrapped 11.67-16.79 | 3 contract 16.79-20.95 | 4 roundup 20.95-25.88 | 5 kickoff 25.88-30.28
(heisman "Hit them clean, but hit them hard!" 28.44-29.9) | 6 half 30.28-34.74 | 7 loss 34.74-40.05 (player "Can we just go home?"
38.59-39.8) | 8 final 40.05-43.43 | 9 yousee 43.43-49.97 | 10 heisman 49.97-54.23 | 11 like 54.23-58.37 | 12 trophy 58.37-63.49 |
13 close 63.49-64.90. A = beats 0-6 (to 34.74), B = beats 7-13. Shots cut on WORDS; every shot >= 1.2 s; fx/min 10-20 over the page.

CHARACTERS = FLAT Ricks cast (1916: leather helmets, laced canvas jerseys with padded shoulders, high socks; Tech in gold/white with an
invented "T" not the real logo, Cumberland in mismatched maroon/odd jumpers). STUDIO FINISH (FAIL without it): copy
`episodes/072-formula-one-team-sold-for-one-pound/brawn.html` (newest page: studio.js, rich faces face2.js, castLight, env maps up front,
X.P0NN shared object with cast/props/helpers.reset/word times, makeEnv re-run after modules so B can add LOOK kinds) with rend.cjs / sheet.py.
How-to: "Studio finish" and "Scene light" in prototypes/ricks-look/README.md. `python3 tools/check_rules.py EP` must be 0 broken. No real logos.

Cast: the CUMBERLAND PLAYER (skinny, terrified, too-big leather helmet; says "Can we just go home?"), GEORGE ALLEN the baseball captain (keen,
baseball cap), law students in suits/fraternity sweaters changing into kit, HEISMAN (stern, flat cap, overcoat, megaphone; voice furious_coach;
says "Hit them clean, but hit them hard!"), Tech players (big, gold), a referee, a 1916 crowd with hats and pennants (invented), a newspaper
reporter (Grantland Rice style: boater, notebook), two brothers racing for the analogy, a modern trophy ceremony with a bronze trophy
(stiff-arm runner shape, generic; may be called the Heisman Trophy in narration, no logo).

Places (new reusable sets): (A) prototypes/ricks-look/gridiron1916.js: a 1916 American football field (Grant Field style: chalk lines every
5 yards, H-shaped wooden goal posts ON the goal line, wooden bleachers with a crowd, a hand-turned SCOREBOARD with big painted numbers that
can show any score, e.g. 222 and 126, flipping live), touchdown helper (a runner crossing the line, ref arms up), Cumberland college: a quiet
campus office with a desk, the CONTRACT on a desk with "$3,000" and a FOOTBALL trophy cabinet being emptied, a dormitory/fraternity room for
the round-up, a steam train carriage/platform. (B) prototypes/ricks-look/gridiron1916b.js: half-time locker room, the newspaper press box /
printed newspaper headline insert, a spring baseball diamond (reuse prototypes/ricks-look/ballpark1938.js) with a 22-0 board, the "22 ->
222" number graphic, a running track or garden race for the brothers, a modern awards stage with the trophy.

FIRST FRAME (rule: ONE person, the strange act, clear with the sound off, action by 0.5 s): close on the terrified CUMBERLAND PLAYER in his
too-big leather helmet as a gold Tech runner thunders past him for another touchdown (the ball and runner whoosh by in 0.5 s); behind him the
hand-turned scoreboard flips to 222 - 0 by about 2 s, the number readable. On "every single point" Heisman behind the bench points, cold.

Shots:
A0 hook: player close, runner whooshes past, scoreboard flips through 200s to 222; Heisman points on "every single point".
A1 rule: a Tech runner crosses the goal line, board +6 on "six points"; a "21-14" normal score board pops on "normal game".
A2 scrapped: campus: a groundsman carries away goal posts / a dean locks the football cupboard; "1916" chip, "TENNESSEE".
A3 contract: the contract on the desk, a finger traces "$3,000"; the dean gulps.
A4 roundup: Allen bursts into a fraternity room, pulls students off sofas, law students with books, hands out helmets; steam train whistles.
A5 kickoff: kick-off; touchdown, touchdown, touchdown (three quick, each its own shot or a glide down the field); board climbing; Heisman on the
   sideline, megaphone, says his line to camera.
A6 half: board shows 126 - 0 at "half time", players flop on the grass; a referee winds a pocket watch shorter on "shorter".
B7 loss: Cumberland runner sets off, gets swamped and is shoved backward (6 yards), the reporter scribbles; the player says his line to camera.
B8 final: board hits 222 - 0, crowd stunned; on "why would a coach do that" push in on Heisman's cold face.
B9 yousee: spring baseball diamond: Cumberland batters celebrate a 22-0 board; Tech fielders glare; two ringers with moustaches.
B10 heisman: Heisman tears a page off a calendar / glares at a "22" card; it grows a third 2 on "two hundred and twenty-two".
B11 like: a little brother beats a big brother in a garden race; a year later the big one laps him by a mile (road sign "1 MILE").
B12 trophy: modern stage, the bronze trophy on a plinth, a player lifts it under spotlights; label "HEISMAN TROPHY" fine as plain words.
B13 close: back to the 1916 scoreboard 222 - 0 with the player and Heisman either side; question label "FAIR REVENGE, OR JUST CRUEL?".

Motion: people or props move in EVERY hold; quiet time under 20%. Glides, 5-frame crossfades for a new place, snap zooms on key words, a few
blurred flights. No whip cuts. Faces toward camera, people big. After building: stills across the range, `node tools/check_overlap.cjs
EP/page.html` and `node tools/check_contact.cjs EP/page.html` 0 faults; window.QA.inside lists anything put into a container. Reset per-frame
character state at the start of every act. walkTo measures speed once per page from the first frames rendered: prime it for non-linear walks.
The 'kneel' pose puts the back foot below the floor (q:0.6 + explicit feet). Crowds: never stream people out of one doorway.
