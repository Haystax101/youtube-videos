# Build brief: 006 "The ENTIRE History of the Dark Web, Explained" (Sluth long-form, 1920x1080)

A ~17 minute crime story: the whole dark web told as one long manhunt, king after king, bust after bust. It must feel
like a true-crime story, NOT a history lesson: every shot is a person doing something (typing, fleeing, arresting,
counting money, raiding), never a static diagram for long. Narration is in `script.json` (91 beats, ids like `c1`,
`n3`, `s7`). Read ALL of it once so callbacks land (the library, the Dread Pirate Roberts "title", the crown, the
Wall of Kings). Bookends: cold open = Ross Ulbricht's arrest in Glen Park library, San Francisco, 1 Oct 2013; closing =
his pardon on 21 Jan 2025.

## Engine
- Page: `page.html` loads `src/open.js`, `src/p1.js`, `src/p2.js`, `src/p3.js`, `src/p45.js`, `src/p6.js`. Each exports
  `default function ({ add, B, nth, end, tl })` and calls
  `add(t0, name, draw(ctx, t, k, L), overlay(ctx, t, k, L) | null, dark = 0.06, xf = 0)`.
  `t` = video seconds, `k` = 0..1 through the shot, `L` = seconds into the shot. A shot lasts until the next shot's t0.
  `xf` = crossfade-in seconds from the previous shot (0.4-0.6 on every change of place or time; 0 for a cut in the same place).
- Timing: ALWAYS cue from the narration: `B('s7', 'word')` = time that word starts (first match, punctuation stripped,
  lower case), `B('s7')` = beat start, `end('s7')` = beat end, `nth('s7', 'word', n)` = nth occurrence. Beat ids or
  indexes both work. `timeline.json` is a DRAFT estimate right now; the real Chatterbox voice replaces it within the hour
  with different durations, so everything must be relative to cues. Words are as spoken (e.g. "Ulbrikt", "Kaz",
  "Zennt", "Mozelle", "Horoshev", "Rway", "Shyang", "Archetype", "Sup") - cue on those spellings.
- Library (read before drawing; reuse heavily): `prototypes/casefile2d/engine.js` (drawChar and its options:
  hair short|side|long|messy|buzz|bald|beanie, outfit tee|shirt|suit|hoodie|police|agent, mood neutral|worried|angry|sad|smug|shock,
  arms [l, r] radians, walk, talk, face 1/-1/0, s scale, glasses, beard, cap, glow; camera(ctx, from, to, k); caption; dateTag; nameCard),
  `sets.js` (villaNight, car, hackerRoom, desk, corkboard, mapInsert (world map with pins; see 004's cold open), glowSpot, documentInsert),
  `sets2.js` (FLOOR, room, windowFrame, door, plant, courtroom, bookshelf, tableSide, laptopSide, cabinet, serverRack, cell, prisonGate,
  cityStreet, newspaper, statBars, seizedNotice, shopCard, wallClock, frameArt, flag), `sets3.js` (bubble, calendarCard, hackerDen, moneyCounter,
  fedBuilding, officeFloor), `sets4.js` (emailWindow, checklist, wantedPoster, deskPhone, networkSpread, ransomWard),
  `sets5.js` (monitor, ransomScreen, hospitalFront, airportGate, airliner, spyHQ, departureBoard), `sets6.js` (policeCar,
  suburbHouse, chatLog, policeVan, apartmentBlock, leakDump, wikiPage), `sets7.js` (gavelHold, cuffsHold, evidenceBox,
  judge, cellFront, flash, walkPath).
- Shared cast, helpers and motifs for THIS video are in `src/common.js`: ROSS, FORCE, BRIDGES, ALFORD, BENTHALL, CAZES,
  XENNT, LIN, HOROSHEV, MOISEYEV, NAVY(i), AGENT(i), COP(i), DUTCH(i), GERMAN(i), THAI(i), CROWD(i); helpers T, bg,
  deskBg, walkTo, idle, btc, stamp, cross, tick, photo; motifs onion (Tor logo), envelope, notebook, parcel; `crown`
  (the dark web king's crown, which passes from owner to owner: use it as the recurring symbol of "the title");
  `partCard(c, t, L, 'III', 'Cut off one head', iconFn)` for the part-card beats; `wallOfKings(c, t, L, opts)` (the
  corkboard of kings: `upTo` cards pinned, `pinAt: {i: L}` animates card i being pinned at L seconds into the shot,
  `fates: {i: 0..1}` animates that card's fate stamp, `showFates`, `silhouette: {i: 1}` shows a "?" silhouette,
  `nextBlank` shows the next empty "?" slot). KINGS order: 0 Silk Road/Ross, 1 Silk Road 2/Benthall, 2 Alphabay/Cazes,
  3 Cyberbunker/Xennt, 4 Hydra, 5 LockBit (silhouette until named), 6 Incognito/Lin.
  Use these so recurring people and things look identical everywhere. Don't edit common.js or any shared prototypes file:
  define new props or sets inside your own module (export nothing else from it).
- Best worked examples: `episodes/dark/long/005-dark-web-eli5/src/*.js` (latest, calm grammar) and
  `episodes/dark/long/004-dark-web-hitmen/page.html` (raids, walks, maps, phones). Reuse ideas, not scenes.

## Direction (george's feedback, follow strictly)
- Every narrated action gets an on-screen shot of it happening, on the word (george 4 Dec: "lack of movement
  supporting the described actions" got a video rejected). Faces toward camera (front or three-quarter), subjects BIG
  in frame (no tiny people in wides), clean foregrounds, nothing blocking faces.
- Characters ACT, never stand like statues (george 30 Nov): walking in, typing, handing things over, packing, running,
  arresting (cuffs), gavels, doors bursting, servers carried out. `idle()` sway at minimum. Mouths (`talk`) only on people
  the narration has speaking.
- Pacing: calm and readable (george 2 Dec: too fast/disorienting is bad). Shots of about 4-8 s, never under ~2.5 s, rarely
  over 9 s; a slow push-in or gentle drift via `camera(ctx, from, to, k)` (zoom change at most ~0.12 over a shot). No whip
  pans, shakes or fast zooms. Crossfade (xf 0.4-0.6) on place/time changes. EXCEPTION: the cold open (first ~60 s)
  needs a new setup every 3-5 s to hold viewers (long-form opening rule), still with gentle moves.
- When narration lists things ("cannabis, cocaine, heroin and fake passports"; "hospitals, schools and businesses"),
  give each item its own little visual landing on its word.
- Look: bright, vivid, detailed, angular sets with layered detail (furniture, wall art, windows, props, signage), pale
  faces from drawChar. Maps colourful, not muted parchment. Night/dark scenes still need strong readable lighting
  (glows, lamps, screens). High fidelity: nothing cheap, placeholder-like, blobby or unrealistic. Text on screens,
  documents and websites must be readable and spelled right; invent generic UI (no real company logos except the
  markets' own names as plain text). Keep everything inside 1920x1080 with ~60 px margins.
- Captions: sparse keyword captions (`caption`) for punch words/numbers only (e.g. "$1,000,000,000"), never covering
  faces. `dateTag` (top left) on each true-story scene, e.g. '1 OCTOBER 2013 · SAN FRANCISCO'. `nameCard` when a real
  person first appears (name + role, e.g. 'ROSS ULBRICHT', 'Silk Road founder'). On-screen text uses the REAL spellings
  (Ulbricht, Cazes, Xennt, Khoroshev, Moiseyev, Rui-Siang Lin, Archetyp, LockBitSupp), not the phonetic ones.
- Legal: allegations stay allegations on screen too: the murder-for-hire beats (s6-s8) are "PROSECUTORS SAY" /
  "ALLEGED", never shown as fact, and nobody is shown being killed. Moiseyev is "the man the court called Hydra's founder".
  No gore. Drugs shown only as generic labelled packets/pills.
- Facts must match the narration; don't add on-screen claims that aren't in script.json.
- Characters' heads need ~170 px between them (at s = 1) or the overlap check fails; use `qaSkip` only for deliberate contact (cuffing).

## Checks before you finish
1. Stills: `node prototypes/casefile2d/stills.cjs episodes/dark/long/006-dark-web-history/page.html t1,t2,... OUTDIR`
   (OUTDIR under /tmp/claude-0/-home-user/7ac02493-bcc5-55fb-85cc-e3238ba0c799/scratchpad/<yourpart>/). Get your time
   range from timeline.json + script ids. Render at least one still per shot plus mid-animation moments, and LOOK at them
   (Read the jpgs). Fix anything clipped, overlapping, empty, unreadable or ugly. Console must print no ERR lines from your module.
2. Overlaps: `node tools/check_overlap2d.cjs episodes/dark/long/006-dark-web-history/page.html 0.25` must report none in your range.
3. Speed: a frame should render in well under 300 ms.
Do NOT git commit or push; the lead commits. Report back briefly: shot list with beat ranges, new props you built,
anything you're unsure about (with still paths).
