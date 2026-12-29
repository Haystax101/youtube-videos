# 065 This man won the lottery 14 times, by buying every ticket: shot plan

True story. Stefan Mandel, a Romanian economist, worked out in the 1960s that when a jackpot is worth more than the cost of buying every
number combination, buying them all makes money. With friends' money he won in Romania and moved his family to Australia, where investors
funded a warehouse of printers and hand-filled tickets; he won again and again (14 lotteries in all, his count). In February 1992 he found
the Virginia lottery (7 million combinations) with a $27 million jackpot; his team bought tickets by the box from shop after shop for days
and held the winning ticket. Nothing in the rules forbade it; investigators found nothing illegal, the lottery paid. Lotteries changed their
rules; he retired to a tropical island (Vanuatu).

CHARACTERS = 3D PEOPLE (character arm model3d; generic people, not likenesses; the upload note carries the 3D disclaimer). Template:
RULEBOOK.md names episodes/058-washing-machine-bike for 3D people; the newest 3D-people page is episodes/059-worst-premier-league-player
(match.html + shots_a.js/shots_b.js, modules prototypes/ricks-look/dia1996.js / dia1996b.js, primePace for walks). Copy 059's page to
`lotto.html`. NEW: SCENE LIGHTING on characters (george approved 29 Dec for all new Shorts): prototypes/scene-light/scenelight.js plus a
"grow" change in prototypes/ricks-look/ink.js, on branch claude/project-thread-r0wut3 (PR pending). Use it once it is on main; until then
build without it and keep lights in one place so it slots in.

Cast: MANDEL (50s, dark side-parted hair, moustache, glasses, cardigan or suit), his wife and child (1960s), friends chipping in coins,
investors (1980s suits), warehouse helpers filling slips, a US shop CLERK (1990s, speaks), lottery officials, a TV presenter at the draw
machine, investigators in suits.

PLACES: (1) a cramped 1960s Romanian flat with a kitchen table covered in maths on paper and ticket slips. (2) a big Australian warehouse:
rows of desks and dot-matrix printers spitting endless ticket paper, boxes stacked to the ceiling. (3) a 1992 American corner shop/
convenience store (invented sign names only, no real brands), a ticket terminal printing, boxes of tickets carried out. (4) a TV studio
draw: a glass ball machine blowing numbered balls (invented lottery name, e.g. "STATE LOTTO"). (5) a counting graphic: 7,000,000 tickets
as a giant pile/grid, a jackpot sack "$27,000,000" bigger than the pile's price tag. (6) analogy: a school fete raffle bucket, a kid
scooping every ticket. (7) payoff: a tropical island beach, Mandel in a deckchair with palm trees. Never real lottery logos.

FIRST FRAME (rule: ONE person already doing the strange thing, clear with the sound off): MANDEL at a table buried in lottery tickets,
filling them in two-handed at speed, tickets flying off a printer behind him; label "14 JACKPOTS". Camera already moving (slow arc/push).
On "fourteen times" fourteen jackpot cheques/stamps pop in a row; on "every possible ticket" the camera pulls back to reveal a mountain
of tickets; on "nobody could stop him" an official reaches out and Mandel shrugs, holding up a rulebook.

MOTION (hard target): qa.py's motion check counts people and props moving; quiet time under 20% (FAIL over 30%). EVERY hold needs a linear
camera move (copy `arcC` from episodes/057-tennis-match-three-days/shots_b.js) AND something in the subject moving (writing, printers,
people walking, balls blowing). No shakes near 8 Hz; no whip cuts. Camera rules: action at its word; faces front three-quarter; subjects
40-70% of frame height; clean foreground; shots 1.2-2.5 s; caption band y 1250-1450 and label band y 250-400 clear of faces. Every pose and
camera a pure function of t (frames render out of order; primePace() from dia1996.js for walks). Build env maps up front
(`Object.keys(ENV).forEach(envMapFor)` before renderFrame, see episodes/061-longest-cricket-match-boat/match.html). No thin alpha-tested
textures under moving cameras. 3D people: check close-ups of held tickets for fingers poking through. BLUR FLIGHTS only at 2-3 place/time
changes (Romania -> Australia, Australia -> 1992 America, -> island). Speaking characters (clerk, Mandel) say their lines with moving
mouths from EP/mouth.json. Key events to words with WT/TB + fallbacks.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/lotto1992.js; also owns lotto.html)
Build: the ticket props (slip, pile, printer with paper stream, jackpot cheque), the Romanian flat, the Australian warehouse, cast specs.
READY line `// READY: tickets flat60 warehouse cast`; register on X.P065.
- [0] hook as above. [1] odds: one person scratching/checking a ticket, a "1 IN 7,000,000" counter, a sad face; crowd of losers tearing tickets.
- [2] (1960s): Mandel at the flat's kitchen table, pencil, maths sheets, a light bulb moment. [3] the maths: a jackpot sack on a balance
  scale outweighing a pile of tickets with a price tag. [4] friends drop coins into a tin; the family with suitcases at a door, blur flight.
- [5] the warehouse: printers chattering, helpers at desks, boxes rising. [6] jackpot cheques slam down one after another, a counter
  climbing to 14 (only on the beat's words "Jackpot after jackpot").
## Agent B: beats 7-13 (shots_b.js; module prototypes/ricks-look/lotto1992b.js)
- [7] (1992): blur flight to a map/US state outline with "7,000,000" and a big "$27,000,000" sign. [8] the corner shop: team members carry out
  boxes; the terminal prints nonstop; CLERK says "You want how many?" (mouth moving). [9] the TV draw machine blowing balls; numbers lock;
  MANDEL holding a ticket says "We have the winning ticket." [10] "You see,": an investigator flips a rulebook, finds nothing, shrugs; a giant
  cheque handed over. [11] raffle at a school fete: a kid scoops the whole bucket next to a prize. [12] a RULES board gets a new line stamped
  on; then the island: Mandel in a deckchair, waves, palms. [13] CTA: Mandel on the beach turns to the lens with a ticket, slow arc to the end.
