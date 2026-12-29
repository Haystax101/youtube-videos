# 058 Washing-machine bike (Graeme Obree): shot plan

True story, Scotland 1993-96. A broke amateur builds his own bike (washing-machine bearings, very narrow frame, no top tube) and rides it
folded in a "tuck" (arms folded under his chest, chin on hands) to break cycling's hour record in Hamar, Norway (failed attempt, sleeps,
breaks it the next morning: 51.6 km). A rival on a high-tech carbon bike beats it within a week; he takes it back (1994). The officials ban
his tuck position (he hears an hour before a world championship race); he invents the "Superman" position (arms straight out in front) and
wins the 1995 world title; they ban that too. The bike is now in a museum in Edinburgh.

CHARACTERS = 3D PEOPLE (character arm model3d), generic, NOT likenesses: the hero cyclist (slim man, cycling top + shorts look; Rocketbox
athletic/casual model repainted), the rival (another rider, sleeker kit), officials in blazers, team scientists in lab coats/polos, a
small crowd, museum visitors (a parent and child). Copy the 3D-people setup from episodes/057-tennis-match-three-days (tennis.html already
copied here as bike.html, shots_a.js/shots_b.js, prototypes/ricks-look/wimbledon2010.js loadCast/person/castSpec, P3.steady/settle wrap).
Seated-on-bike pose: build a riding pose (hips on saddle, hands on bars, legs pedalling as a pure function of t from crank angle; feet
follow pedal circles; check_steady must stay 0). The tuck: torso flat, forearms folded under chest, hands under chin. Superman: torso flat,
arms straight forward to bars far ahead.

PLACES: (1) VELODROME (Hamar-style indoor arena: steep banked wooden track, white/blue/red lines, a lap board and big clock / distance
counter, a small crowd, a trackside table of officials); (2) a rich TEAM LAB (wind tunnel with smoke streams over a carbon bike, laptops,
scientists); (3) a small Scottish FLAT kitchen/workshop at night (1993): a washing machine opened up, drum on the floor, tools, a hacksaw,
metal tubes, the home-made bike in a vice; (4) Norway hotel bed (quick); (5) a championship hall officials' table with a rule book, a
BANNED stamp; (6) a baking contest tent (analogy: toaster cake, judges); (7) a museum gallery in Edinburgh with the bike on a plinth.
No real logos (no UCI logo, no team or sponsor brands, no museum crest; invented signage only).

FIRST FRAME (rule: one person doing the strange thing, clear with sound off within a second): the hero already racing on the banked track
in the tuck, front three-quarter, legs pumping, on a bike with a visibly opened WASHING MACHINE drum/porthole-door motif beside the track or
the bike's odd shape clear; a label "WORLD RECORD". Best: camera tracking alongside him at speed, the lap counter blurring behind.

MOTION (hard target, 057 lesson): tools/measure/measure.py counts a frame "still" when GLOBAL image motion < 3 px/frame, so a locked camera on
small moving people is still. EVERY hold needs a linear camera move: tracking alongside the rider, arcs, pushes (see arcC in
episodes/057-tennis-match-three-days/shots_b.js). Aim under 25% still. No jittery shakes (flicker FAILs near 8 Hz); no whip cuts.
Thin alpha-tested textures (spokes, nets) shimmer under moving cameras and trip the qa vanish check: make spokes solid geometry or use a
blended mipmapped disc.
Camera rules: action at its word; faces front three-quarter; subjects 40-70 % of frame height; clean foreground; shots 1.2-2.5 s;
caption band (y 1250-1450) and label band (y 250-400) clear of faces. Pure functions of t. BLUR FLIGHTS only at place/time changes
(2-3 in the video). Key every event to words with WT(beat,'word')/TB(beat) + fallbacks; timeline.json is a Kokoro draft until the Chatterbox
take lands (check /tmp/cb058.log for "voiced", then re-time).

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/obree1993.js)
Build first: `velodrome(T)` (track, lap board/distance counter with userData.set(km, time), clock, crowd, officials' table), `homeBike(T)`
(the odd home-made bike, narrow, no top tube, solid spokes; wheels/cranks spin from t), `carbonBike(T)`, `riderPose(person, t, mode)`
(mode 'upright' | 'tuck' | 'superman'), `washer(T)` (washing machine that opens; drum and bearings that can lift out), cast specs.
READY line: `// READY: velodrome homeBike carbonBike riderPose washer`. Register on X.P058.
- [0] hook: A1 frame 1 as above, tracking; "washing machine" a washing machine door swings open and the bike shape morphs/pops beside
  it (or insert of the bearing); "ban him, twice" an official slams a BANNED stamp, then a second.
- [1]: A2 the hour record explained: a big clock 60:00 counting down while a rider circles; distance counter rolling; "alone" one rider.
- [2]: A3 team lab: wind tunnel smoke over a carbon bike, scientists with laptops, money notes fluttering in the tunnel.
- [3] (1993): A4 flight to the small Scottish flat at night: the hero at the kitchen table sketching, empty wallet.
- [4]: A5 he pulls the drum out of the washing machine, lifts out the bearing (insert); then the narrow frame: his knees pumping past it.
- [5]: A6 on the track in the tuck, wind streamlines (smoke-like lines) sliding over his back; side tracking camera.
- [6] (NORWAY): A7 first try: he slows, counter short, head drops; quick hotel bed with a clock flipping; next morning: fast tracking shot,
  counter rolls past 51.6 KM, crowd up.
## Agent B: beats 7-14 (shots_b.js; module prototypes/ricks-look/obree1993b.js)
Until A's READY line, stand-ins; then reuse (never edit A's files).
- [7]: B1 the rival on a sleek carbon bike overtakes the record on the counter; then the hero powers past it again.
- [8] (*BANNED*): B2 officials' table, a rule book, a stamp BANNED on a photo of the tuck; the hero by the track reading a note, clock
  showing 1 hour to go.
- [9] (1995): B3 Superman position: arms straight out, tracking shot; podium / rainbow-ish champion jersey (invented, no real UCI rainbow
  bands needed: plain gold jersey), crowd.
- [10] (*BANNED AGAIN*): B4 second stamp; a blazer official saying (narration only) "riders, not inventions" with a finger wag.
- [11]: B5 the rule book open: a blank page where "how to sit" should be; the hero shrugging "why not?".
- [12]: B6 baking contest tent: a contestant pulls a cake from a toaster, judges gasp then stamp BANNED on toasters.
- [13]: B7 flight into a museum gallery in Edinburgh: the home-made bike on a plinth, a parent and child looking up.
- [14] CTA: B8 the hero beside his bike in the museum turning to the lens, slow arc; hold to the end.
