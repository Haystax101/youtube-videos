# 077 The worst pizza deal ever: free pizza for life for a tattoo: shot plan

FOLLOW-UP to 055 pudding air miles (our breakout). True story (Russia, Aug-Sept 2018). A pizza chain promised up to 100 free pizzas a year for
100 years to anyone who got its logo tattooed and posted a photo. It planned to run the offer for two months; after five days it shut it down
at 350 people. People kept getting the tattoo after the deal ended. NEVER show or name the real brand: use an invented logo, e.g. a round
"PIZZA ROCKET" badge with a slice-shaped rocket, on boxes, signs and tattoos.

Voice: Jett, 48.3 s, voice.wav + timeline.json (word times) + mouth.json (artist, manager). Beats (s):
0 hook 0.15-5.78 | 1 offer 5.78-13.18 | 2 years 13.18-16.73 | 3 queue 16.73-21.87 (artist "Next!" 21.21-21.56) | 4 photos 21.87-24.43 |
5 question 24.43-27.40 | 6 yousee 27.40-33.60 | 7 stop 33.60-38.41 (manager "We need to stop this!" 36.88-38.08) | 8 anyway 38.41-41.75 |
9 like 41.75-46.38 | 10 close 46.38-48.20.
A = beats 0-4 (to 24.43), B = beats 5-10. Shots cut on WORDS; every shot >= 1.2 s; fx/min 10-20 (075 came out at 33: keep it down).

CHARACTERS = 3D PEOPLE (arm `model3d`; modern story; generic faces): build the page from `episodes/075-dollar-coins-for-air-miles/coins.html`
(newest 3D-people studio page: people3d, castLight, studio finish, X.P075 shared object, poseShot/renderShot, QA actors) with its shots_a.js
/ shots_b.js as the pattern. RULEBOOK section 6: check close-ups of held props for fingers poking through. Tattoos: a decal/texture on skin
(arm, calf, neck) or a skin-coloured patch that follows the limb: never floating.

Cast: THE CUSTOMER (20s, hoodie, rolls up a sleeve; our hero), the TATTOO ARTIST (beard, gloves, says "Next!"), queue of customers, the
MANAGER (suit, panicking; says "We need to stop this!"), pizza staff, a clown and a circus for the analogy.

Places (new reusable sets): (A) prototypes/ricks-look/pizza2018.js: a tattoo studio (chair, flash sheets on the wall, buzzing machine,
lamp), the street outside with a long queue in Russian late-summer light (onion-dome silhouette far off, no real signs), the pizza shop
counter with boxes stacking, a phone showing an invented social page with tattoo photos multiplying, a "100 YEARS" calendar flipping.
(B) prototypes/ricks-look/pizza2018b.js: company HQ office with a sales/cost chart (pizza boxes per person per week stacking to the ceiling;
a COST counter racing), the manager's office with a big red STOP button / "OFFER CLOSED" sign and a "350" counter, a bakery counter with
cake for the analogy and a clown queue turning into a whole circus (tent, elephant, acrobats as flat-ish crowd), final shot.

FIRST FRAME (ONE person, the strange act, clear with the sound off, action by 0.5 s): close on THE CUSTOMER in the tattoo chair, the logo
being inked on his forearm (machine buzzing, ink line visible by 0.5 s), a pizza box on his lap; "*100* YEARS FREE" label; on "five days" a
calendar shows DAY 5 with a big STOP stamp.

Shots:
A0 hook: inking close-up -> he holds up the fresh logo tattoo grinning while a stack of 100 pizza boxes rises; "five days" -> STOP stamp.
A1 offer (chip RUSSIA 2018): a poster for the offer on the shop window ("TATTOO = 100 PIZZAS A YEAR"), he snaps a photo, uploads it; pizza
   boxes counter "x100/YEAR".
A2 years: calendar pages flip through a century (2018 ... 2118), pizzas stacking; then "PLANNED: 2 MONTHS" on a wall planner.
A3 queue: long queue outside the studio; inside, tattoos on an arm, a leg, the back of a neck (no "backs of heads"); artist says "Next!"
   to camera (mouth.json 'artist').
A4 photos: phone feed fills with tattoo photos, likes popping, the counter climbing.
B5 question: the manager looks at the feed, jaw drops; "?" pops.
B6 yousee: split: the customer pays once (one coin), versus the company's boxes per person every week stacking to the ceiling; COST counter.
B7 stop (DAY 5 label): the manager slams the STOP button, the "350" counter freezes; says his line to camera (mouth.json 'manager').
B8 anyway: a customer still in the tattoo chair after the "OFFER CLOSED" sign goes up, grinning anyway.
B9 like: bakery "FREE CAKE FOR CLOWNS"; one clown comes in, then the door opens on a whole circus (tent, elephant, jugglers).
B10 close: the customer shows his tattoo to camera, holding a pizza box; label "SMART OR SILLY?".

Motion: people or props move in EVERY hold; quiet time under 20%. Queue shuffling, tattoo machine buzzing, counters climbing, steam off
pizzas. Glides, 5-frame crossfades for place changes, snap zooms on key words, a few blurred flights. No whip cuts. Faces toward camera,
people big. After building: stills across the range, check_overlap and check_contact 0 faults; window.QA.inside lists pizzas in boxes.
Reset per-frame character state at the start of every act. walkTo measures speed once per page: prime it. The description needs the 3D
disclaimer (done at delivery).
