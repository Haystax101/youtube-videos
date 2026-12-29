# 059 The worst Premier League player (Ali Dia, 1996): shot plan

True story, England, November 1996. A manager short of strikers takes a phone call from someone claiming to be the world's best player,
saying his cousin is a star. It is a hoax. The cousin gets a one-month contract with no proper trial, comes on after 32 minutes v Leeds when
the star player is injured, is hopeless (team mates said it was embarrassing to watch), is himself substituted in the 85th minute, and is
released two weeks after signing. 53 minutes of Premier League football.

People are generic, NOT likenesses, and no real crests, sponsors or club names on screen: the home team plays in RED AND WHITE STRIPES with
black shorts, the away team (Leeds) ALL WHITE, keepers green/yellow. Signage only invented words. The scoreboard may read HOME 0-2 AWAY
(Leeds won 2-0) or simple team colour blocks. The narration names Southampton and Leeds; the picture doesn't need to.
CHARACTERS = 3D PEOPLE (character arm model3d): copy the 3D-people setup exactly as in episodes/058-washing-machine-bike (bike.html copied
here as match.html; shots_a.js/shots_b.js; prototypes/ricks-look/obree1993.js loadCast/person/castSpec/repaint/kit, P3.steady/settle,
riderPose shows how to write custom poses). Cast: DIA (slim young man; the striped kit, number 33 on the back), the MANAGER (older man,
moustache optional, 90s suit or club tracksuit top), the STAR player (striped kit, number 7, limping), team mates (2-3), Leeds players
(white), the referee (black), the mystery CALLER (a figure in silhouette in a phone box, hood/cap, face unseen), a fourth official with the
substitution board (red/green LED digits 33 / 7), fans, a modern pundit or presenter for the payoff, a pilot for the analogy.

PLACES: (1) a 1990s English football STADIUM: pitch with stripes mown in, white lines, goals with nets (solid net geometry or a blended
mipmapped texture: thin alpha-tested nets shimmer and trip qa vanish, see 057 shots_b.js NETON trick), packed stands of fans in red/white
scarves, floodlights, a dugout and touchline with the substitution board; overcast November light. (2) the MANAGER'S OFFICE at the training
ground (desk, chunky 90s phone with a curly cord, fax machine, tactics board with magnets, a window onto a training pitch, rain); (3) a
PHONE BOX at night (rain, street light) for the caller; (4) a DRESSING ROOM (benches, pegs with shirts, a contract on a clipboard);
(5) analogy: an aircraft COCKPIT with a confused pilot; (6) payoff: a modern TV studio with a big screen "53 MINUTES".

FIRST FRAME (rule: one person doing the strange thing, clear with sound off within a second): DIA on the pitch, mid-stride, swinging at the
ball and missing it completely (the ball rolls past his boot), front three-quarter, crowd and a Leeds player behind; label "1 PHONE CALL";
an old phone receiver graphic can pop in on "phone call". Camera already tracking with him.

MOTION (hard target): tools/measure/measure.py counts a frame still when GLOBAL image motion < 3 px/frame, so EVERY hold needs a linear
camera move: tracking alongside players, arcs, pushes (copy arcC from episodes/057-tennis-match-three-days/shots_b.js). Target under 25%
still. No shakes near 8 Hz; no whip cuts. Camera rules: action at its word; faces front three-quarter; subjects 40-70 % of frame height;
clean foreground; shots 1.2-2.5 s; caption band (y 1250-1450) and label band (y 250-400) clear of faces. Pure functions of t; running
strides >= 0.4 s. BLUR FLIGHTS only at 2-3 place/time changes. Key every event to words with WT(beat,'word')/TB(beat) + fallbacks;
timeline.json is a Kokoro draft until the Chatterbox take lands (/tmp/cb059.log "voiced"), then re-time.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/dia1996.js; also owns match.html)
Build first: `stadium(T)` (pitch, goals, stands + animated crowd, floodlights, dugout, scoreboard userData.set({home, away, min})),
`subBoard(T)` (LED board userData.set({off, on})), `ball(T)`, `office(T)` (with phone userData.ring(k) and receiver), `phoneBox(T)`,
`kit(person, 'home'|'away'|'ref'|'keeper', number)`, `footPose(person, t, mode)` (run, kick, miss, limp, celebrate), cast specs.
READY line: `// READY: stadium subBoard ball office phoneBox kit footPose`. Register on X.P059.
- [0] hook: A1 frame 1 above (the air kick); "phone call" a receiver pops/rings; "Premier League" a wide of the packed stadium;
  "sent him onto the pitch" Dia jogging on past the sub board.
- [1]: A2 huge stadium flyover; banknotes/cheques fluttering; scouts with clipboards and stopwatches checking a player.
- [2] (1996): A3 the manager in his office staring at a tactics board with too few striker magnets; rain; "phone rings" the phone rattles.
- [3]: A4 the caller in the phone box (silhouette, face unseen) with a big "WORLD'S BEST PLAYER?" thought/name card; the manager listening,
  eyebrows up; on "cousin" a photo of Dia slides across the desk with a gold star.
- [4]: A5 the caller hangs up and walks into the dark (face never seen); "?" graphic; the manager nodding, convinced.
- [5]: A6 a contract slides onto the desk, a pen signs it; "without a proper trial" a training pitch empty with a stopwatch untouched.
- [6] (*32 MIN*): A7 match v the white team: the star (number 7) goes down holding his leg; the sub board lights 7 OFF / 33 ON; Dia jogs on.
## Agent B: beats 7-13 (shots_b.js; module prototypes/ricks-look/dia1996b.js)
Until A's READY line, stand-ins; then reuse (never edit A's files).
- [7]: B1 Dia running everywhere and nowhere (tracking shot: running past the ball, chasing shadows, a team mate's head in his hands,
  another covering his eyes); "embarrassing" fans wincing.
- [8] (*85 MIN*): B2 the sub board again: 33 OFF; Dia trudges off past the manager; scoreboard 0-2.
- [9]: B3 dressing room: the contract torn in two and dropped in a bin; Dia's shirt peg empty; a calendar flipping 14 days.
- [10]: B4 "you see": the manager at his desk, a big checklist with nothing ticked; the phone; a shrug.
- [11]: B5 cockpit: a nervous man in a pilot's hat taps random buttons, warning lights, a phone receiver dangling ("someone rang up").
- [12]: B6 modern studio: a big screen "53 MINUTES" with a highlight of the air kick; a presenter laughing.
- [13] CTA: B7 back on the 1996 pitch: Dia alone at the touchline turning to the lens, slow arc, hold to the end.
