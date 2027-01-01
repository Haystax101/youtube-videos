# 078 The easiest million dollars ever made: he sold pixels: shot plan

True story (England, Aug 2005 - Jan 2006). Student Alex Tew (never named in narration; generic face) built the Million Dollar Homepage: a
1000x1000 grid of pixels sold at $1 each in 10x10 blocks, each block an advert with a link. Friends and family first, then the press, then
companies piled in; last 1,000 pixels auctioned for $38,100; hackers demanded money and knocked it offline, he refused and it came back;
just over $1 million; then he quit university anyway.

Voice: Jett, 56.3 s, voice.wav + timeline.json + mouth.json (boss, hacker). Beats (s):
0 hook 0.15-5.41 | 1 start 5.41-10.07 | 2 page 10.07-15.64 | 3 catch 15.64-19.49 | 4 first 19.49-22.64 | 5 rush 22.64-26.58 (boss "Give me a
thousand of them, right now!" 24.50-26.29) | 6 question 26.58-29.67 | 7 yousee 29.67-36.03 | 8 like 36.03-40.33 | 9 auction 40.33-44.54 |
10 hackers 44.54-51.54 (hacker "Pay up, or your page goes dark!" 47.56-49.37) | 11 payoff 51.54-55.02 | 12 close 55.02-56.19.
A = beats 0-6 (to 29.67), B = beats 7-12. Cut on WORDS; every shot >= 1.2 s; fx/min 10-20.

CHARACTERS = 3D PEOPLE (arm model3d, modern story, generic faces). Template: `episodes/077-pizza-tattoo-free-for-life/pizza.html` (newest
3D-people studio page, with PA.helpers.sit / stand, X.inkFrame pattern, QA actors) and its shots_a.js / shots_b.js; see
`episodes/075-dollar-coins-for-air-miles/coins.html` too. Studio finish, castLight. No real logos or brands anywhere: every advert block on the
grid is an invented, readable little logo (pizza slice, guitar, dice, cat, rocket...), never a real company.

Cast: THE STUDENT (21, hoodie, messy hair, laptop; our hero), his MUM and a FRIEND (first buyers), a newspaper reporter with a camera, the BOSS
(suit, pushy; says his line), office workers, the HACKER (hood, dark room, green screen glow; says his line), auction bidders.

Places (new reusable sets): (A) prototypes/ricks-look/pixels2005.js: the student's small bedroom in England (desk, laptop, posters, a
university acceptance letter and a "STUDENT LOAN" bill), THE GRID: a big live screen/canvas of 1,000,000 pixels that fills up block by block
with coloured invented ads and a big $ counter (the hero prop; usable as a laptop screen AND as a giant wall behind him), a kitchen table (mum
buying the first block), a newspaper print room / front page "STUDENT SELLS PIXELS", an office where the boss slams the desk.
(B) prototypes/ricks-look/pixels2005b.js: a world map with visitor arrows streaming into the page and click sparks, a school playground with a
bag covered in stickers (the analogy), an online auction screen with a gavel and "$38,100" (invented site), the hacker's dark room with a
"PAY UP" message, the page going dark then back on, the final graduation-style scene (he walks OUT of a university hall with a laptop,
counter "$1,037,100"), closing shot.

FIRST FRAME (ONE person, strange act, sound-off clear, action by 0.5 s): close on THE STUDENT at his laptop clicking, a single dot filling on the
screen with "$1" popping, then dots filling fast, the $ counter racing; by ~3 s the camera pulls back to show the giant grid wall filling behind
him and the counter nearing $1,000,000. Label "*$1* A DOT".

THUMBNAIL SHOT (RULEBOOK 6, mark it): A0 end or B11, about 4.5 s: the student's big amazed face, close, beside the giant colourful pixel grid
with "$1,000,000" readable; held still ~0.5 s for a sharp frame.

Shots:
A0 hook: dots fill one by one then in a flood; counter races; pull back to the grid wall; he grins.
A1 start (2005): bedroom; he opens an envelope (university place), then a "DEBT" bill; he slumps, worried face.
A2 page: he types; the empty grid appears on the laptop; zoom in to show tiny pixels; "$1 EACH" price tag pops.
A3 catch: a 10x10 block highlights, "100 = $100", an invented logo drops in with a link cursor.
A4 first: mum at the kitchen table buys a block (a heart logo appears); friend buys one; then a newspaper press spins "STUDENT SELLS PIXELS".
A5 rush: office: boss slams the desk and says his line to camera (mouth 'boss'); blocks rain into the grid.
A6 question: the student stares at the grid, scratches his head; "?" pops.
B7 yousee: world map with arrows streaming to the page; clicks spark on squares; visitor counter climbing.
B8 like: playground: a kid's schoolbag covered in stickers, other kids pay coins to stick theirs on, a crowd walking past.
B9 auction: auction screen, the last empty square; bids climb; gavel bangs at "$38,100".
B10 hackers: hacker in a dark room says his line (mouth 'hacker'); the page goes black; the student shakes his head, refuses; page blinks back.
B11 payoff: counter "$1,037,100"; he walks out of the university doors with his laptop, grinning, waving goodbye.
B12 close: the student holds up one tiny glowing pixel on his fingertip to camera; label "WOULD YOU BUY ONE?".

Motion: people or props move in EVERY hold; quiet time under 20%; grid filling, counters, walkers. Glides, 5-frame crossfades for new places,
snap zooms on key words, a few blurred flights. No whip cuts. Faces toward camera, people big. check_overlap, check_contact and
tools/check_steady.cjs all 0 before delivery (QA now FAILs hands that stop short of what they hold and any one-frame jump: probe hands and walk
to stand transitions). Reset per-frame character state each act; prime walkTo. The description needs the 3D disclaimer.
