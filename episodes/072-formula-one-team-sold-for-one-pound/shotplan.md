# 072 A Formula One team sold for one pound won the world title with a hole in its car: shot plan

True story (Brawn GP 2009). Honda quit F1 in Dec 2008; hundreds of Brackley staff feared for their jobs. In March 2009 team boss Ross Brawn
bought the team for £1 and renamed it Brawn. First race, Australia: Brawn first and second. Jenson Button won six of the first seven races.
Rival teams protested and took it to the FIA court: the car's "double diffuser" fed a SECOND air tunnel above the legal one through a hole
in the floor. The court ruled it legal in April 2009. Brawn won both 2009 titles; Mercedes bought the team, which won eight titles in a row.

Voice: Jett, 56.0 s, voice.wav + timeline.json (word times) + mouth.json (rival, engineer) are in this folder. Beats and times (s):
0 hook 0.15-6.20 | 1 rule 6.20-11.48 | 2 honda 11.48-17.12 | 3 brawn 17.12-21.61 | 4 first 21.61-26.28 (rival: "That car is illegal!") |
5 six 26.28-31.43 | 6 yousee 31.43-36.14 | 7 second 36.14-41.18 | 8 court 41.18-45.54 (engineer: "Get it on every car!") | 9 bag 45.54-49.53 |
10 payoff 49.53-54.47 | 11 close 54.47-55.95. Shots cut on WORDS (read timeline.json); every shot >= 1.2 s; fx/min 10-20.

CHARACTERS = FLAT Ricks cast (flat_only). STUDIO FINISH (FAIL without it): copy `episodes/071-olympic-gold-swimming-underwater/pool.html`
(newest page: studio.js makeStudio, rich faces from face2.js, castLight scene light, env maps built up front, shots split into shots_a.js /
shots_b.js, page imports ./shots_a.js then ./shots_b.js) and its rend.cjs / sheet.py. How-to: "Studio finish" and "Scene light" in
prototypes/ricks-look/README.md. `python3 tools/check_rules.py EP` must report 0 broken. NO real team names/liveries/logos/sponsors on screen:
Brawn's car is WHITE with fluorescent yellow-green accents and the number 22/23 (generic), rivals red, dark blue, light blue. Saying "Honda",
"Brawn", "Mercedes" in narration is fine; on screen use plain words ("THE TEAM", invented boards), never a logo.

Cast: ROSS BRAWN (60s, glasses, big, calm, team shirt white/yellow), JENSON BUTTON (young driver, white helmet with yellow, race suit), a
second Brawn driver, the RIVAL boss (red team shirt, furious, jabs a finger; says "That car is illegal!"), an ENGINEER (young, headset, joyous;
says "Get it on every car!"), staff (dozens, sad then cheering), three rival bosses in court, judges in robes, a traveller with two suitcases.

Reusable pieces: f1car.js (makeF1, drive(), sitIn driver, makeHelmet), pits1998.js (pit lane, garages, gantry, crowd; it is RAIN by default:
turn rain off and use a bright sunny env for Melbourne), race1998b.js, courts (prototypes/ricks-look/court1950*.js or Sluth's courts.js on
main if present), interiors.js / modern.js for an office/factory. New reusable sets go in prototypes/ricks-look/brawn2009.js (A) and
brawn2009b.js (B).

FIRST FRAME (rule: ONE person doing the strange thing, clear with the sound off, action in 0.5 s): close on ROSS BRAWN in an empty team
factory, flipping ONE big gold £1 coin onto a desk toward a Honda-style (no logo, plain red-white "SOLD" sign) handover document / the keys of a
white racing car behind him; the coin lands by 0.5 s, "SOLD FOR £1" label already up. By 3 s we SEE the car (white, the coin, the car).
On "hole at the back of the car" a fast push to the car's rear underside: a glowing hole/tunnel in the floor.

Shots (A = beats 0-5, ends 31.43; B = beats 6-11):
A0 hook: coin flip close-up -> Brawn pats the white car; push to rear floor, hole glows on "hole".
A1 rule: giant rulebook slams on a table, pages flip with car outlines and measuring rulers; an official measures a car's floor with a ruler.
A2 honda: Dec 2008 factory: staff at work, a red-white boardroom TV says "WE QUIT" (plain words), lights go off row by row, staff slump,
   one staff member packs a box (people move in every hold).
A3 brawn: Brawn slaps the coin on the counter (handover), paints/peels a plain "BRAWN" decal onto the white car (name only, no logo).
A4 first: Melbourne race in sunshine (pits1998 without rain, sunny env): two white cars cross the line first and second, crew leaps the pit
   wall; RIVAL boss in red storms over, jabs finger, says his line facing camera (mouth.json 'rival').
A5 six: a trophy shelf fills 1..6 on each win word (count chips "WINS 1..6" fine), Button sprays champagne; three rival bosses march
   into a courtroom with papers ("took Brawn to court").
B6 yousee: cutaway diagram: car side view, air (animated streaks) rushing out under the back through ONE tunnel (diffuser), car pressed
   down (arrows) onto the track.
B7 second: the rulebook with a size limit box over the tunnel ("MAX SIZE"); then a hidden SECOND tunnel on top lights up, fed through a hole
   in the floor (glow); air doubles, car squashes lower.
B8 court: courtroom, judges, gavel bangs on "legal"; ENGINEER at the factory with headset leaps, says his line to camera (mouth.json 'engineer').
B9 bag: airport check-in: a sizer frame "THIS BIG"; traveller shows one small bag, then rolls up a second identical one, official baffled.
B10 payoff: Button lifts the world title trophy, confetti, Brawn hugs staff; then the team's sign swaps (plain "BRAWN" -> silver car,
   generic, no star logo) and a trophy wall fills to 8 ("8 MORE TITLES" counter).
B11 close: Brawn holding the £1 coin up to camera with the white car behind, label "CLEVER OR CHEATING?" (pick_side), slow push.

Motion: people or props move in EVERY hold; quiet time under 20%. Glides between subjects, 5-frame crossfades for a new place, snap zooms on key
words, blurred flights allowed (few). No whip cuts. Faces toward camera, people big in frame. Camera between knee and head height (below knee for
moving cars). After building: stills over the whole range, `node tools/check_overlap.cjs EP/page.html` and `node tools/check_contact.cjs
EP/page.html` 0 faults, list containers in window.QA.inside. Reset per-frame character state at the start of every act (A and B share people).
Build env maps up front: `Object.keys(ENV).forEach(envMapFor)` before renderFrame.
