# 073 He hid a golf club in his sock and took it to the moon: shot plan

True story (Apollo 14, Feb 1971). Commander Alan Shepard, golf-obsessed, asked his boss Bob Gilruth (Manned Spacecraft Center director) to hit
a golf ball on the moon: "Absolutely no way!" He promised to pay himself and only swing at the end of a successful mission. Houston club pro
Jack Harden fitted a 6-iron head to the handle of a moon-rock sample scoop; club head and two balls went up in one of Shepard's socks. After
the moonwalk work, in front of the TV camera, he swung one-handed in his stiff suit: first tries kicked dust, then one flew; he said "Miles and
miles and miles!" The moon has no air and a sixth of Earth's gravity. In 2021 image expert Andy Saunders found the balls in the photos: the best
shot went about 40 yards. The club is in the USGA golf museum in New Jersey.

Voice: Jett, 64.0 s, voice.wav + timeline.json (word times) + mouth.json (boss, shepard) in this folder. Beats and times (s):
0 hook 0.15-6.30 | 1 rule 6.30-10.06 | 2 shepard 10.06-15.59 | 3 ask 15.59-19.64 (boss: "Absolutely no way!") | 4 promise 19.64-24.81 |
5 tool 24.81-29.02 | 6 sock 29.02-32.74 | 7 tv 32.74-35.64 | 8 swing 35.64-40.26 | 9 shot 40.26-45.25 (shepard: "Miles and miles and miles!") |
10 yousee 45.25-50.36 | 11 really 50.36-56.41 | 12 like 56.41-60.07 | 13 museum 60.07-62.79 | 14 close 62.79-63.97.
A = beats 0-6 (to 32.74), B = beats 7-14. Shots cut on WORDS; every shot >= 1.2 s; fx/min 10-20 over the whole page.

CHARACTERS = FLAT Ricks cast. STUDIO FINISH (FAIL without it): copy `episodes/071-olympic-gold-swimming-underwater/pool.html` (or the newer
`episodes/072-formula-one-team-sold-for-one-pound/brawn.html`, which shows how a second module adds LOOK kinds at build time) with rend.cjs /
sheet.py; how-to "Studio finish" and "Scene light" in prototypes/ricks-look/README.md. `python3 tools/check_rules.py EP` must report 0 broken.
No real logos: NO NASA meatball/worm, no mission patch copies, no brand names on the club; plain words are fine ("APOLLO 14" as a chip, a US flag
on the moon is fine, it is in the real photos).

Cast: SHEPARD (47, astronaut; 1971 white spacesuit with a red commander stripe, gold visor that lifts to show his face: our flat face inside a
fishbowl helmet, fitted with fit.js; also in a shirt and tie / flight jacket on Earth), GILRUTH the boss (stern, glasses, 1970s suit, booming),
the golf PRO (cheerful, golf cap, pro shop), mission control staff (headsets, 1971 consoles), a second astronaut (Edgar Mitchell) on the moon,
a modern image expert at monitors (2021), a footballer kicking for the analogy, museum visitors.

Places (new reusable sets): (A) prototypes/ricks-look/apollo1971.js: a 1971 mission office (Gilruth's desk, window to rockets), a pro shop
workbench (club heads, vice, the sample-scoop tool), a crew quarters/suit-up room with a packing locker and the sock, a weigh-scale with a
"EVERY GRAM COUNTS" checklist, a Saturn-style rocket on the pad (generic white rocket, no logo). (B) prototypes/ricks-look/apollo1971b.js: the
MOON (grey regolith with real texture, craters, rocks, hard low sun with long black shadows, black sky with Earth, the lunar module (generic,
gold foil legs), a flag, a TV camera on a tripod), mission control with the TV picture, the trajectory diagram (gravity 1/6, NO AIR), a 2021
analyst's screen with old photos and two circled balls and a "40 YARDS" measure, a football pitch with a kick to the edge of the box, the museum
case with the club.

FIRST FRAME (rule: ONE person, the strange act, clear with the sound off, action in 0.5 s): on the moon, close on SHEPARD in his suit pulling
a GOLF CLUB HEAD out of a white SOCK (he shakes it out, it drops into his glove by 0.5 s), Earth in the black sky behind, label "GOLF ON THE
MOON". By 3 s he clicks it onto the scoop handle and lines up a ball (we SEE golf on the moon). On "live TV" cut to the TV camera on its tripod
pointing at him / the grainy TV picture.

Shots:
A0 hook: sock -> club head -> fits onto handle -> addresses ball; TV camera on "live TV".
A1 rule: a scale with packed items, a checklist ticking, a technician removes a pen to save weight on "every gram"; tools on a rack with labels.
A2 shepard: Shepard in flight jacket by the rocket on the pad, "1971"; then putting a ball into a cup in his office, a putter in his hand.
A3 ask: Gilruth's office: Shepard asks (mimes a swing); Gilruth slams the desk and says his line to camera (mouth.json 'boss').
A4 promise: Shepard counts on fingers: hand on heart "pay for it myself", points up "only at the end"; Gilruth sighs, waves him off.
A5 tool: pro shop: the pro clamps a 6-iron head onto the moon-rock scoop handle, tightens, scoops a rock to show the tool's job.
A6 sock: crew room: Shepard stuffs the club head and two balls into a sock and tucks it in his suit pocket; a technician walks by, oblivious.
B7 tv: moon, after work (bags of rocks): he pulls the sock out in front of the TV camera; mission control staff lean to their screens.
B8 swing: one-handed swing in the stiff suit, a big puff of dust, ball barely moves; Mitchell watches; second try into a crater.
B9 shot: clean hit, the ball sails off into the black sky (slow arc); Shepard says his line through a lifted gold visor (mouth.json 'shepard').
B10 yousee: diagram: Earth ball arcs short (air arrows, heavy gravity) vs moon ball arc long ("NO AIR", "GRAVITY 1/6").
B11 really: 2021 analyst at screens, old photo, two circled balls, a measuring line "40 YARDS" grows; "2021" chip.
B12 like: a footballer boasts with arms wide, kicks, the ball dribbles to the edge of the box; teammates shrug.
B13 museum: the club in a glass case, visitors lean in, a kid mimes a swing.
B14 close: back on the moon, Shepard holding up the club to camera, slow push, label for the question.

Motion: people or props move in EVERY hold; quiet time under 20%. Glides, 5-frame crossfades for a new place, snap zooms on key words, a few
blurred flights. No whip cuts. Faces toward camera (helmets: visor up or clear bubble so the face reads), people big. Low sun on the moon:
hard shadows, darker corners. Moon dust: puffs that fall in low gravity, no air drift. After building: stills across the range,
`node tools/check_overlap.cjs EP/page.html` and `node tools/check_contact.cjs EP/page.html` 0 faults, window.QA.inside lists the sock contents.
Reset per-frame character state at the start of every act. Build env maps up front.
