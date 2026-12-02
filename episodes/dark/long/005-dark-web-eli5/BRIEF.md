# Build brief: 005 "The Dark Web Explained Like You're 5" (Sluth long-form, 1920x1080)

A ~12 minute Crayon-Capital-style explainer on our dark-story channel: each chapter asks a five-year-old's
question, a playground analogy answers it, then a true crime case proves it. Narration is in
`script.json` (92 beats; read it all once so callbacks land). Bookend: OxyMonster (Gal Vallerius), a dark web
drug moderator arrested at Atlanta airport on 31 Aug 2017 on his way to the World Beard and Moustache
Championships, caught through his bitcoin tip jar and his writing habits ("cheers", "!!", quotation marks, posts in French).

## Engine
- Page: `page.html` loads `src/oxy.js`, `src/ch1.js`, `src/ch23.js`, `src/ch456.js`. Each exports
  `default function ({ add, B, nth, end, tl })` and calls
  `add(t0, name, draw(ctx, t, k, L), overlay(ctx, t, k, L) | null, dark = 0.06, xf = 0)`.
  `t` = video seconds, `k` = 0..1 through the shot, `L` = seconds into the shot. A shot lasts until the next shot's t0.
  `xf` = crossfade-in seconds from the previous shot (use 0.4-0.6 on every change of place or time; 0 for a cut within the same place).
- Timing: ALWAYS cue from the narration, never absolute seconds: `B(beat, 'word')` = time that word starts
  (first match, punctuation stripped, lower case), `B(beat, 0)` = beat start, `end(beat)` = beat end,
  `nth(beat, 'word', n)` = nth occurrence. `timeline.json` is currently a DRAFT estimate; the real Chatterbox
  voice will replace it with different durations, so everything must be relative to cues.
- Library (read before drawing; reuse heavily): `prototypes/casefile2d/engine.js` (drawChar and its options:
  hair short|side|long|messy|buzz|bald|beanie, outfit tee|shirt|suit|hoodie|police|agent, mood neutral|worried|angry|sad|smug|shock,
  arms [l, r] radians, walk, talk, face 1/-1/0, s scale, glasses, beard, cap, glow; camera(ctx, from, to, k); caption; dateTag; nameCard),
  `sets.js` (corkboard, mapInsert (world map with pins; see the 004 cold open for usage), glowSpot, documentInsert),
  `sets2.js` (FLOOR, room, windowFrame, plant, courtroom, bookshelf, tableSide, laptopSide, cabinet, cell, wallClock, frameArt, newspaper),
  `sets3.js` (bubble, calendarCard, hackerDen), `sets4.js` (emailWindow, checklist, wantedPoster, deskPhone),
  `sets5.js` (monitor), `sets6.js` (policeCar, suburbHouse, hitSite, chatLog, policeVan, apartmentBlock...),
  `sets7.js` (gavelHold, cuffsHold, evidenceBox, judge, cellFront, flash, walkPath).
  Shared cast, helpers and motifs for THIS video are in `src/common.js` (OXY, ELDO, JONG, VENDOR, BUYER, GROWNUP,
  KID1-4, TEACHER, POSTIE, AGENT, COP(i), DUTCH(i), CROWD(i); walkTo, idle, btc, stamp, cross, tick, photo;
  motifs onion, envelope, notebook, sweets, footballCard, parcel, popcornTin; chapterCard). Use these so
  recurring things look identical across chapters. Don't edit common.js or any shared prototypes file:
  if you need a new prop or set, define it inside your own module.
- Best worked example of the whole style: `episodes/dark/long/004-dark-web-hitmen/page.html` (read it for how
  shots, rooms, walks, maps, phones and captions are built). Don't reuse its specific scenes; invent new ones.

## Direction (george's feedback, follow strictly)
- CALMER than our Shorts: held shots of about 6-8 s (never under ~3 s, rarely over 10 s), each with a slow push-in or
  gentle drift via `camera(ctx, from, to, k)` (zoom change at most ~0.12 over a shot). No whip pans, shakes or fast zooms.
  Crossfade (xf 0.4-0.6) on place/time changes. The viewer should never feel disoriented.
- Each analogy gets ONE clear picture that stays up while it's explained, building up step by step on cue words
  (e.g. envelopes nesting one at a time as the narrator says them).
- Characters ACT, never stand like statues: walking in, handing things over, typing, packing, arresting, gesturing on
  cue words, mouths moving (`talk`) only if they speak. Use `idle()` sway at minimum. george called out standing still.
- Look: vivid, detailed, angular sets with layered detail (furniture, wall art, windows, props), pale faces from
  drawChar. High fidelity and readable: nothing may look cheap, placeholder-like or unrealistic. Text on screens and
  documents must be readable and spelled right. Keep everything inside the 1920x1080 frame with ~60 px margins.
- Captions: sparse keyword captions (`caption`) for the punchline words only, top or bottom, never covering faces.
  `dateTag` (top left) on each true-story scene, e.g. '16 DECEMBER 2013 · HARVARD'. `nameCard` when a real person first appears.
- Chapter cards: `chapterCard(c, t, L, 'TWO', 'So what's down those alleys?', doodleFn)` full-screen on the "Chapter N"
  beat, with a little doodle of that chapter's motif drawn in crayon style (keep it small and simple).
- Humour is in the narration; visuals should land the joke with a reaction (a shocked face, a deadpan stamp), not add gags.
- Facts must match the narration; don't add on-screen claims that aren't in script.json.
- Characters' heads need ~170 px between them (at s = 1) or the overlap check fails; use qaSkip only for deliberate contact.

## Checks before you finish
1. Stills: `node prototypes/casefile2d/stills.cjs episodes/dark/long/005-dark-web-eli5/page.html t1,t2,... OUTDIR`
   (OUTDIR under /tmp/claude-0/.../scratchpad or /tmp). Render at least one still per shot plus mid-animation moments, and LOOK
   at them (Read the jpgs). Fix anything clipped, overlapping, empty, unreadable or ugly. Also check the console
   prints no ERR lines.
2. Overlaps: `node tools/check_overlap2d.cjs episodes/dark/long/005-dark-web-eli5/page.html 0.25` must report none in your time range.
3. Speed: a frame should render in well under 300 ms.
Do NOT git commit or push; the lead commits. Report back: shot list with beat ranges, any new props you built,
and anything you're unsure about (with still paths).
