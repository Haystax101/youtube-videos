# 076 He traded one red paperclip for a house: shot plan

FOLLOW-UP to 055 pudding air miles (our breakout). True story (Canada 2005-2006, Kyle MacDonald). He posted one red paperclip online and asked
for something bigger or better; 14 trades later (fish pen, face doorknob, camping stove, generator, a snowmobile, a year's rent, an afternoon
with a rock star, a film part from a snow-globe-collecting actor) the town of Kipling, Saskatchewan swapped him a real house for the film part.
The town got visitors from around the world. He later sold/swapped the house; today it's a cafe named after the paperclip.

Voice: Jett, 56.8 s, voice.wav + timeline.json (word times) + mouth.json (actor, mayor). Beats (s):
0 hook 0.15-5.81 | 1 2005 5.81-11.62 | 2 online 11.62-14.72 | 3 swap1 14.72-19.58 | 4 list 19.58-25.16 | 5 actor 25.16-30.88 (actor "I simply
must have it!" 29.17-30.59) | 6 town 30.88-36.42 (mayor "Welcome home!" 34.68-36.19) | 7 question 36.42-38.55 | 8 yousee 38.55-45.64 |
9 like 45.64-50.82 | 10 cafe 50.82-55.22 | 11 close 55.22-56.66.
A = beats 0-5 (to 30.88), B = beats 6-11. Shots cut on WORDS; every shot >= 1.2 s; fx/min 10-20 (075 came out at 33: keep it down).

CHARACTERS = FLAT CAST (experiment arm `character: flat`), studio finish, castLight. Template: `episodes/074-lost-football-game-222-0/game.html`
(newest flat-cast studio page, shared X.P074 object, shots_a.js / shots_b.js, rend.cjs, sheet.py) and RULEBOOK "Look". Generic faces; the
actor and rock star are NOT real likenesses (an invented TV actor in a cardigan, an invented rocker with a guitar; never name or copy anyone).
No real logos (no website brand: an invented "SWAP BOARD" page; snowmobile/van unbranded).

Cast: KYLE (20s, cheerful, hoodie, holds the paperclip; our hero), his girlfriend maybe in the flat, two women (fish pen), a man with the
doorknob, traders, the ACTOR (snow globes; says "I simply must have it!", big theatrical), the MAYOR (small-town, sash or fleece; says
"Welcome home!"), town crowd and visitors with suitcases, cafe customers.

Places (new reusable sets): (A) prototypes/ricks-look/swap2005.js: his small flat with desk, laptop with the invented "SWAP BOARD" post
("1 RED PAPERCLIP: TRADE FOR SOMETHING BIGGER OR BETTER") and a TRADES counter, the hero RED PAPERCLIP (oversized readable on close-ups), a
doorstep where trades are handed over, a road trip montage (car on a highway; the trade items stacking up on a trailer: fish pen, doorknob with
face, camping stove, generator, snowmobile, a "1 YEAR RENT" key, a guitar/"AFTERNOON WITH A ROCK STAR" ticket), the actor's den full of snow
globes. (B) prototypes/ricks-look/swap2005b.js: a tiny prairie town (grain elevator, wide sky, wheat, a small main street) and THE HOUSE (blue
or yellow bungalow with a big red paperclip on the lawn), the value diagram (each item on a ladder, "WORTH MORE TO THEM" arrows), visitors
arriving with cameras/suitcases on a world map, the sandwich-to-cafe analogy (kid swaps sandwich -> lunchbox -> picnic -> handed a cafe), the
PAPERCLIP CAFE (invented sign "PAPERCLIP CAFE", red clip motif) with customers.

FIRST FRAME (ONE person, the strange act, clear with the sound off, action by 0.5 s): close on KYLE holding the red paperclip up to camera
and swapping it hand-to-hand for a bigger object, which grows into the next, "SWAP" pops; by ~3 s the house appears behind him. Label
"*1* PAPERCLIP" from the script.

Shots:
A0 hook: paperclip held to lens -> rapid swaps (clip -> pen -> doorknob -> ... -> house key) in his hands, then he stands before the house.
   "And not one swap was a trick": he shows empty sleeves/hands, grinning.
A1 2005 (chip): his flat; he looks round the bare room, a "HOUSE?" thought bubble; the red clip on his desk, push in.
A2 online: laptop: he types the SWAP BOARD post, clicks POST, replies pop in.
A3 swap1: doorstep: two women hand over a fish-shaped pen ("SWAP 1" label); then a man swaps a doorknob with a face (it winks).
A4 list: road montage: each item stacks onto a trailer behind his car on the words (stove, generator, snowmobile, rent key, rock star ticket
   with a rocker strumming), a TRADES counter ticking up.
A5 actor: the actor's den of snow globes; Kyle hands over a snow globe; the actor clutches it, says his line to camera (mouth.json 'actor').
B6 town: the prairie town; the mayor hands Kyle a giant key in front of the house ("SWAP 14" label), says her/his line (mouth.json 'mayor'),
   crowd cheering, bunting.
B7 question: Kyle on the porch scratching his head; a "?" pops over the house.
B8 yousee: value ladder diagram, then the town filling with visitors (map arrows from around the world, buses, cameras flashing).
B9 like: a kid swaps a sandwich for a bigger lunch, again and again, until someone hands him the keys of a cafe.
B10 cafe: time-lapse: the house sign changes to "PAPERCLIP CAFE"; customers at tables, coffee poured.
B11 close: Kyle holds the red paperclip to camera again; label "WOULD YOU SWAP?" or similar.

Motion: people or props move in EVERY hold; quiet time under 20%. Background people walking, wheat waving, clouds, items swinging. Glides,
5-frame crossfades for place changes, snap zooms on key words, a few blurred flights. No whip cuts. Faces toward camera, people big.
After building: stills across the range, `node tools/check_overlap.cjs EP/page.html` and `node tools/check_contact.cjs EP/page.html` 0 faults.
Reset per-frame character state at the start of every act. walkTo measures speed once per page: prime it.
