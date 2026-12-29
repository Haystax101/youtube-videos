# 055 Twelve thousand puddings for free flights (David Phillips, California, 1999): shot plan

Page `pudding.html`. Tone: a gentle heist comedy. The held question: how does pudding get you on a plane? (answered at beats 6-7).

Cast (generic, no likeness): DAVID (engineer, mid 30s, short-sleeved check shirt, pen in pocket, glasses, deadpan), CASHIER (teen, green apron), STORE MANAGER (woman, green waistcoat), SHOPPERS x5, WIFE (denim shirt), two small DAUGHTERS, CHARITY HELPERS x5 (plain red aprons, no shield or lettering), AIRLINE CLERK (navy, scarf), PASSENGERS.
Hero props: THE PUDDING CUP (a single small plastic cup, 9 cm but usually shown big: brown chocolate visible, peel-off foil lid, one bold barcode on the side; invented blue/brown label with the word PUDDING), crates of them, THE BARCODE sticker (big when peeled, about 15 cm in hand close-ups), MILES counter board (split-flap, 1,250,000), trolleys, tickets and airliner (`tickets`, `airliner` from `prototypes/ricks-look/hoover1992.js`; wait for its READY line, use a stand-in until then).

## Agent A: `shots_a.js` + `prototypes/ricks-look/pudding1999.js` + Blender set `prototypes/blender-sets/grocery1999.py` -> `sets/grocery1999/`
Hero set: a packed discount grocery baked in Blender: bright lino, long gondola shelves crammed with colourful invented tins, boxes and bottles, freezer cabinets, hanging aisle signs, stacked crates, fruit bins, two checkout lanes with belts and tills, a front window onto a sunny Californian car park with palms. The pudding shelf is one wide bay (built live in three.js, so it can empty).
FIRST write pudding1999.js and put `// READY: cup crate puddingWall trolley barcode david cast` at its top once they work: B imports them. Instanced cups: thousands must be cheap.
- [0] hook, 12,000 *PUDDINGS*: frame 0 = a checkout totally swamped: a belt of puddings running toward the till, a mountain of cups behind it higher than people, DAVID deadpan in front, cashier's jaw open, cups already tumbling into the bagging area. "twelve thousand": crane up to show three more trolleys heaped behind him, shoppers staring; "didn't want the pudding": he picks one up, looks at it, and slides it away without interest.
- [1]: "free flights": he turns the cup and an airliner's shadow, then the airliner itself, crosses the window behind him; he finally smiles. "Five years": five plane tickets fan out of the till like a receipt.
- [2] CALIFORNIA, *1999*: MANAGER and CASHIER lean over the pudding wall, "what on earth"; DAVID leans in and whispers behind his hand; the boxy till computer flickers and all its digits roll 99 to 00 (millennium bug); they nod slowly.
- [3] *10 SHOPS*: track along the shelf as his arm sweeps every cup into the trolley, leaving bare shelf; outside he shuts the boot of a sedan sagging with crates; then a fast run of shop fronts (use the pack's storefronts, blank or plain "FOOD" signs) with the car pulling up at each and a counter 2...10, the car lower each time.
- [4]: staff in the next shop see him walk in, nudge each other, point, one hands him a trolley already full; "won't say": he zips his lips.
## Agent B: `shots_b.js` + `prototypes/ricks-look/pudding1999b.js` (kitchen/garage, charity hall, airport, cash machine)
- [5] mystery: airport check-in: DAVID puts one pudding on the desk like a passport; AIRLINE CLERK stares at it, then at him.
- [6] THE *OFFER*: kitchen table: he spots the offer on the back of a frozen meal box (big plain panel: "10 BARCODES = 500 MILES"); ten barcodes slap down on a card one after another, 500 flips up; "early": an envelope posts itself, 500 flips to 1,000.
- [7] *25 CENTS*: freezer meal with a $2.00 card beside one pudding with a 25c card; he spins the cup round and its barcode glints: his eyes light up (the loophole; the biggest close-up in the film).
- [8] analogy: a cash machine on a sunny street: he feeds in two dollar notes and two coins ("$2.50"), it shudders and fires out a twenty; he does it again, faster (invented plain notes).
- [9] PEEL *12,000*: garage: towers of pudding to the ceiling; he and WIFE peel barcodes at a table, daughters running past, the "done" jar holds a handful, a big wall calendar's pages tear off toward a red ring; both slump.
- [10] charity hall (bright, tall windows, long tables, bunting): DAVID opens the doors with a trolley train of pudding; a handshake; a production line of helpers peeling, barcodes flying into a box, cups going to a happy row.
- [11]: a mountain of cups on the serving table, people of all ages eating pudding; "tax break": a form stamped, a small cash bundle hops into his shirt pocket.
- [12] *1,250,000* MILES: he feeds stuffed envelopes into a post box; a split-flap board spins to 1,250,000; the airliner takes off, the family at the windows; a quick glide over three simple landmarks (a clock tower, a cathedral, a beach) with the family in each.
- [13] payoff: a plain office: a food EXEC proudly eyes a sales chart spiking up, then the camera glides to the window: across the road the charity hall is giving every pudding away.
- [14] CTA: DAVID on a plane seat, window sky behind, holds a pudding out to the lens with one eyebrow up; foil peels on "peel".

## Rules for every shot
1. **First frame test (george, 28 Dec):** the very first frame, sound off, tells a ten-year-old what the video is about within a second. The action is already moving at frame 0.
2. Every narrated verb is SEEN happening, at its word (`WT(beat,'word')`). Front three-quarter angles, faces within ~45 deg of the lens, subjects 40-70 % of frame height; wides only to open a place, max 1.3 s. Clean foreground. About 2 shots per sentence, 1.2-2.5 s each.
3. **Motion: under 40 % near-still frames** (tools/measure/measure.py). Something visibly travels across frame in every shot: people walk, stack, run, throw, post, peel; props move or appear on their word; the camera tracks beside movers. No random wobble. **No whip cuts, no blurred flights, no camera kicks**; glides (hold() bursts of 12-24 f) and `xf` crossfades on place/time changes only.
4. Busy, detailed, sunny, saturated sets, but nothing that muddies the story: one idea per shot, no jokes in signs that compete with the action, all text on props big enough to read at phone size or not there at all.
5. Caption band (y 1250-1450 of 1920) and label band (y 230-420) stay clear of faces and hero props. Heads at about 40 % of the height.
6. Flat characters only (`makeSticky`), generic faces, no likeness of real people. **No real logos, brand lettering or trade dress on any prop** (captions say the brand names; props never do). Worn items use `fit.js` or `hats.js`.
7. Everything is a pure function of t (frames render out of order). Key to words, never hard-coded seconds: timeline.json is a DRAFT voice and gets replaced. Animate shakes under 20 rad/s. Screens and digits fade over ~0.25 s. Big heads need ~1 m between people. Restore anything you hide or re-parent at the start of each act.
8. Contact: feet on floors, nobody through counters, seats use the `sit` pose with `X.SEAT.set(c, chairGroup)` in the act; anything put into something: `X.INSIDE.push(() => cond ? { item, container } : null)`.
9. FX sprites via `fx(T, type, () => pos, size)` right after the shot they belong to (about 6-8 per agent). Never 'splash'. Labels/chips come from script.json: don't draw them again in 3D.
10. Reuse first: `A.loadModel(name)` (166 models, catalog.js), kit.js, props.js, interiors.js, modern.js. Existing shared files are READ-ONLY (four other threads use them); put new reusable things in your own new module.

## How the page works
Read, in order: `prototypes/ricks-look/README.md`, the page html in this folder, `episodes/045-goalie-mask/shots.js` (helpers, act style), then `prototypes/ricks-look/hockey1959.js` for how cast and props are made. Each module exports `async function build(X)`; shots of A and B are sorted by time afterwards, so just push yours. For a set you own: `X.addSet(name, group)`; baked sets load as in 045 (`userData.baked = true`, indoor, noSky, light).

## Machine etiquette (4 CPU cores shared by five agents)
One chromium at a time per agent, never `video` mode, stills only for the shots you just changed (`node EP/rend.cjs stills t1,t2`, then `cd EP && python3 sheet.py sheet_X.jpg t1,t2,... 5`; name sheets after your letter and READ them, fixing what looks wrong). The stills folder is shared: don't delete it. While the other agent's module is broken or missing, run with your own copy of the page that imports only yours (don't commit it). Run `node tools/check_overlap.cjs $PWD/EP/PAGE.html 0.1` and `node tools/check_contact.cjs EP/PAGE.html` at the end: 0 faults in your beats. Don't git commit or push; the lead does.
Finish with a short report: files, sets/props exported, model names loaded (for credits), anything you are unsure about.
