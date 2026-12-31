# 075 He bought thousands of dollar coins for free flights: shot plan

FOLLOW-UP to 055 pudding air miles (our breakout, 3,600 views). True story (USA 2007-2011). The US Mint sold one-dollar coins online at face
value with free delivery, to get people using them. Frequent fliers bought box after box on miles-earning credit cards, carried the boxes
to the bank, paid them in, paid off the card and kept the miles. The money went round in a circle; the miles stayed. The Mint limited orders
in 2008 (didn't stop them) and banned credit cards for coins in July 2011, calling it "a clear abuse", though nobody broke the law. Over a
billion unwanted dollar coins piled up in storage.

Voice: Jett, 54.7 s, voice.wav + timeline.json (word times) + mouth.json (teller, official). Beats (s):
0 hook 0.15-6.10 | 1 rule 6.10-10.16 | 2 mint 10.16-13.96 | 3 free 13.96-17.20 | 4 order 17.20-21.48 | 5 bank 21.48-26.29 (teller "Not you
again!" 24.96-25.8) | 6 question 26.29-28.66 | 7 yousee 28.66-34.78 | 8 limit 34.78-37.03 | 9 ban 37.03-42.36 (official "This is a clear
abuse!" 40.18-41.9) | 10 legal 42.36-44.80 | 11 like 44.80-48.84 | 12 pile 48.84-53.82 | 13 close 53.82-54.68.
A = beats 0-6 (to 28.66), B = beats 7-13. Shots cut on WORDS; every shot >= 1.2 s; fx/min 10-20.

CHARACTERS = 3D PEOPLE (experiment arm `model3d`; modern story; generic faces, never real likenesses): prototypes/ricks-look/people3d.js as
used in `episodes/065-won-lottery-14-times/lotto.html` (+ shots_a.js / shots_b.js there: walkTo, sit, hands, setTalk, castLight on 3D people,
per-act state reset). STUDIO FINISH (FAIL without it): build the page from `episodes/072-formula-one-team-sold-for-one-pound/brawn.html` (newest:
studio.js, castLight, env maps up front, X.P0NN shared object, makeEnv re-run after modules) and bring in the people3d setup from 065's
lotto.html. How-to: "Studio finish", "Scene light" in prototypes/ricks-look/README.md; 3D people notes in RULEBOOK section 6 (check close-ups of
held props for fingers poking through). `python3 tools/check_rules.py EP` 0 broken. No real logos (no Mint seal: an invented "MINT" eagle-free
badge; no card brands; no airline logos).

Cast: THE FLIER (30s, cheerful, cap and travel hoodie; our hero), the BANK TELLER (fed up; says "Not you again!"), a delivery driver, a MINT
OFFICIAL in a suit (spluttering; says "This is a clear abuse!"), a few other fliers, airport crowd.

Places (new reusable sets): (A) prototypes/ricks-look/coins2010.js: a suburban front porch and hallway stacked with heavy coin boxes (cardboard
boxes printed "$1 COINS" and "1,000"), the flier's kitchen table with a laptop showing an order page (invented) and a credit card with a big
miles counter on screen, a bank branch (counter, teller window, coin-counting machine with numbers whirring, deposit slips), a delivery van.
(B) prototypes/ricks-look/coins2010b.js: the circle diagram (money -> coins -> bank -> card, with the MILES counter climbing and a plane icon
taking off), a 2011 government office (official with a stamp: "NO CREDIT CARDS"), an airport departures hall/plane window seat (the flier
flying free), a sandwich shop for the analogy (a ten-pound note swapped for an identical note + free sandwich), a vast warehouse vault with
mountains of coin bags/boxes (over a billion coins).

FIRST FRAME (rule: ONE person, the strange act, clear with the sound off, action by 0.5 s): close on THE FLIER at the bank counter tipping a
heavy box so a river of gold dollar coins pours into the coin-counting machine (coins moving by 0.5 s), a big "$1,000" readout climbing; by 3 s
we see the boxes stacked behind him and the teller's face. On "free flights" his phone/a board shows a plane icon and a MILES counter jumping.

Shots:
A0 hook: coins pour into the machine; on "free flights" the MILES counter jumps and a plane on his phone takes off; boxes everywhere.
A1 rule: card tapped on a reader, "$1 = 1 MILE" graphic, the miles counter ticks with each tap.
A2 mint: (2007 chip) a coin press stamping gold dollar coins (invented design), coins sliding down a chute; a poster "USE DOLLAR COINS!".
A3 free: the delivery driver hauls boxes to a porch, "FREE DELIVERY" label, doorbell; the flier opens the door, grinning.
A4 order: kitchen: the flier clicks ORDER again and again, the miles counter climbing; boxes stack up to the ceiling in the hall.
A5 bank: he wheels a trolley of boxes into the bank; coins pour into the counter machine; the teller says her line to camera (mouth.json
   'teller'); then the card bill paid.
A6 question: the flier holds a coin up to camera, puzzled shrug; a "?" pops.
B7 yousee: circle diagram: $1,000 card -> coins -> bank -> card paid, round and round, while the MILES counter keeps growing.
B8 limit: (2008 chip) a website order box with "MAX" stamped; the flier just opens five more orders; boxes keep arriving.
B9 ban: (2011 chip) official slams a stamp "NO CREDIT CARDS"; he says his line to camera (mouth.json 'official').
B10 legal: the official sighs, flips a big law book: "NOT ILLEGAL"; the flier waves from a plane window seat.
B11 like: sandwich shop: a customer hands a 10 note, gets a 10 note back plus a sandwich; the shopkeeper shrugs.
B12 pile: a camera glide over a huge warehouse of coin bags and boxes to the horizon, a forklift adding more; "1,000,000,000+" counter.
B13 close: the flier on the plane with a coin in his fingers, holding it up; label "CLEVER OR CHEEKY?".

Motion: people or props move in EVERY hold; quiet time under 20% (two of yesterday's Shorts first came back at 25% and 33%: plan motion in
every shot from the start: background people walking, machines running, counters climbing). Glides, 5-frame crossfades for a new place,
snap zooms on key words, a few blurred flights. No whip cuts. Faces toward camera, people big. After building: stills across the range,
`node tools/check_overlap.cjs EP/page.html` and `node tools/check_contact.cjs EP/page.html` 0 faults; window.QA.inside lists the coins in boxes.
Reset per-frame character state at the start of every act. walkTo measures speed once per page from the first frames rendered: prime it.
The description needs the 3D disclaimer (done at delivery).
