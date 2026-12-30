# 069 The worst golfer ever to play in the Open: shot plan

True story, England 1976. Maurice Flitcroft, a shipyard crane driver in Barrow-in-Furness, taught himself golf from a book, practising on the
beach and in the park. Amateurs needed an official handicap to enter the Open; professionals didn't, so he declared himself a professional and
his entry was accepted. In qualifying his first shot dribbled a few yards; a playing partner yelled that this wasn't a circus. He shot 121, 49
over par, the worst score in Open history. Banned for life; some players got their entry fees back. He kept coming back in disguise (false
moustache, dark glasses) under made-up names (Gene Paycheki, Arnold Palmtree...). Trophies for the day's worst player are named after him; a
film tells his life.

CHARACTERS = FLAT Ricks characters (`flat_only`: 1970s golf clothes, flat caps, a fake-moustache disguise). Lit with the NEW SCENE LIGHT
(castLight; how-to "Scene light" in prototypes/ricks-look/README.md). Template: copy episodes/061-longest-cricket-match-boat/match.html to
`golf.html` (newest flat page, env maps built up front), and replace its CAST.forEach(... setLight ...) line with castLight. `python3
tools/check_rules.py EP` must give 0 broken. No real logos, club crests or tournament branding: say "THE OPEN" only as plain painted text on a
generic leaderboard; invented sponsor-free signs.

Cast: MAURICE (40s, thin, big ears, side-parted hair, 1970s jumper and slacks, a half set of clubs in a thin bag; later a stick-on moustache,
dark glasses and a flat cap), his two PLAYING PARTNERS (tour pros in 1970s golf gear, one with a visor), an R&A-style OFFICIAL in blazer and
tie (no real crest), crowd/spectators behind ropes, a shipyard worker or two, a kid with a golf book in the library (optional), a talent-show
host and contestant (analogy), a modern club golfer lifting a "WORST SCORE" trophy.

PLACES: (1) a big British seaside links course, 1976: dunes, pot bunkers, flags, rough grass, grey-blue sky, wind, a wooden starter's hut, a
big hand-painted leaderboard with name plates and numbers (live text), ropes and spectators. (2) the Barrow SHIPYARD: a dockside crane with
Maurice in the cab, a ship hull, gulls. (3) a pebbly BEACH where he practises, and a local PARK with a dog walker. (4) his kitchen table with
the entry form (box "PROFESSIONAL" ticked in close-up only after "You see,"). (5) an office with the official stamping BANNED. (6) analogy: a
talent show stage with a sign-up form "FAMOUS SINGER". (7) payoff: a clubhouse with a trophy cabinet, and a cinema with a marquee (invented
title "THE WORST GOLFER").

FIRST FRAME (rule: ONE person doing the strange thing, sound off): MAURICE on the first tee of a grand links course, crowd behind ropes,
taking a huge wild swing; the ball dribbles a few yards; he shades his eyes looking far down the fairway; label "NEVER PLAYED". Camera
already moving (slow arc). On "worst score in its history" the leaderboard plate flips to 121.

MOTION (hard target): qa.py motion check: quiet time under 20% (FAIL over 30%). EVERY hold has a linear camera move (arcC from
episodes/057-tennis-match-three-days/shots_b.js) AND something moving (wind in grass and flags, crowd, swings, gulls). No shakes near 8 Hz;
no whip cuts. Faces front three-quarter; subjects 40-70% of frame height; shots 1.2-2.5 s; caption band y 1250-1450 and label band y 250-400
clear of faces. Every pose and camera a pure function of t (frames render out of order; primePace from prototypes/ricks-look/dia1996.js for
walks). No thin alpha-tested textures under moving cameras (grass tufts and dune grass: solid geometry). BLUR FLIGHTS only at 2-3 place
changes. Speaking: the PARTNER says "This isn't a circus!" (~30.5 s) and MAURICE (disguised) says "Hello, I'm Arnold Palmtree." (~52.3 s)
with moving mouths from EP/mouth.json. Key events to words with WT/TB + fallbacks. timeline.json and mouth.json are FINAL (64.0 s).

## Agent A: beats 0-5 (shots_a.js; module prototypes/ricks-look/links1976.js; also owns golf.html)
Build: the links course (tees, fairway, greens with flags and holes, bunkers, dunes, rough, ropes, crowd, starter's hut, live leaderboard
`board(rows)`), golf kit (clubs, bag, ball with a flight trail, tee peg, divots), the shipyard crane, the beach and park, the 1970s cast
specs. READY line `// READY: links board kit shipyard beach cast1976`; register on X.P069.
- [0] hook as above; line 2 "crane driver" a quick cut of Maurice in his crane cab then back to the leaderboard flipping to 121.
- [1] rule: the official at a desk holds up a handicap card; a golfer shows his card and gets waved through.
- [2] (1976): the shipyard, crane swinging a load, Maurice waving from the cab.
- [3]: Maurice reading a golf book on the beach, swinging, the ball skipping into the sea; then the park, a divot flying past a dog walker.
- [4]: Maurice posts an envelope; the official opens it, shrugs, stamps ACCEPTED (keep the form's boxes unreadable until beat 8).
- [5]: the first tee in qualifying, the swing, the dribble; partners' jaws drop; the PARTNER shouts his line (mouth moving).
## Agent B: beats 6-12 (shots_b.js; module prototypes/ricks-look/links1976b.js)
Until A's READY line, stand-ins; then reuse A's set and cast (never edit A's files).
- [6] (121): the leaderboard, the plate rattling up to 121; "forty-nine over par" a big +49; Maurice smiling, crowd shaking heads.
- [7]: the official stamps BANNED FOR LIFE; the partners at a window get cash refunds.
- [8] "You see,": the entry form close-up: AMATEUR (needs handicap) vs PROFESSIONAL (no handicap) boxes, a pen ticks PROFESSIONAL.
- [9]: a later year, a man in a fake moustache, dark glasses and flat cap at the sign-in desk; the moustache slips; he says "Hello, I'm Arnold
  Palmtree." (mouth moving); the official squints.
- [10] analogy: talent show sign-up, "FAMOUS SINGER" written on the form, a terrible singer on stage, judges wincing.
- [11] payoff: a club golfer proudly lifting a "WORST SCORE" trophy with a silhouette golfer on it; then a cinema marquee.
- [12] CTA: Maurice on the 18th green at sunset, wind in the flag, he turns to the lens with a grin and a thumbs-up, slow arc to the end.
