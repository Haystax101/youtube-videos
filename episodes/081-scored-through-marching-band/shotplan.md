# 081 He scored a touchdown through a marching band: shot plan

True story (California Memorial Stadium, Berkeley, 20 Nov 1982, "The Play"). The leaders were up 20-19 with 4 seconds left and kicked off;
the other team made five sideways throws (laterals); after four, the leaders' 144-member band ran onto the field; the runner charged through
the band and flattened a trombone player in the end zone; the radio man screamed "The Bears have won!"; final 25-20; the referee said he'd have
given the touchdown anyway because the leaders' players had run on too; people still argue a knee was down. NEVER name or copy real people;
generic flat characters; no real team logos or university marks: two invented college colours (blue-and-gold "BEARS" team allowed as a word,
the other side red "CARDINAL"-free: use plain red with a generic tree-free "S"-free crest, i.e. simply "REDS").

Voice: Jett, 62.4 s, voice.wav + timeline.json + mouth.json (trombonist, caller). Beats (s):
0 hook 0.15-5.69 | 1 start 5.69-11.58 | 2 kick 11.58-17.41 | 3 rule 17.41-23.69 | 4 band 23.69-28.61 | 5 run 28.61-36.04 (trombonist "Wait, who's
got the ball?" 30.22-31.61) | 6 call 36.04-39.63 (caller "The Bears have won! The Bears have won!" 36.06-39.42) | 7 question 39.63-42.18 |
8 yousee 42.18-51.03 | 9 like 51.03-54.99 | 10 payoff 54.99-60.09 | 11 close 60.09-62.29.
A = beats 0-5 (to 36.04), B = beats 6-11. Cut on WORDS; every shot >= 1.2 s; fx/min 10-20.

CHARACTERS = FLAT CAST (arm flat), studio finish, castLight. Template: `episodes/074-lost-football-game-222-0/game.html` (flat-cast studio page
with a full American football field, stands, scoreboard: prototypes/ricks-look/gridiron1916.js / gridiron1916b.js) and
`episodes/076-red-paperclip-traded-house/swap.html` (newest flat page). Reuse the 1916 field/stadium, restyled to 1982 (big concrete bowl,
electronic scoreboard with a game clock 0:04, modern helmets and pads).

Cast: THE RUNNER (blue-and-gold, number 26, our hero), four other blue players who throw it sideways, red players (tacklers, some running onto
the field early), THE TROMBONIST (red band uniform, shako hat, trombone; says his line), the marching band (about 20-30 visible, in rows, with
drums, tubas, trombones), the REFEREE (striped shirt; signals touchdown), the RADIO CALLER in a press box with a big microphone (says his line),
crowd.

Places (new reusable sets): (A) prototypes/ricks-look/band1982.js: the 1982 stadium (field, end zone, goal posts, stands, scoreboard 20-19
with clock 0:04), the marching band as a reusable group (uniforms, instruments, marching animation, scatter animation), football players with
ball, lateral arcs. (B) prototypes/ricks-look/band1982b.js: the press box with the radio caller, a rule graphic (arrows: sideways OK, forward
NO), the referee's view, the analogy (a footballer celebrating a goal early and standing in his own net), a replay screen zooming on a knee,
the final scoreboard 25-20, closing shot.

FIRST FRAME (ONE person, strange act, sound-off clear, action by 0.5 s): close on THE RUNNER bursting through a row of band members, trombones
and hats flying, by 0.5 s; by ~3 s we see the end zone and the trombonist flattened under him, the clock at 0:00. Label "*4* SECONDS LEFT".

THUMBNAIL SHOT (mark it): about 2-3 s: the runner's big determined face and the trombonist's shocked face with his trombone, both sharp,
band hats in the air.

Shots:
A0 hook: burst through the band; pull back; clock 0:00.
A1 start (1982): stadium wide glide, packed stands; scoreboard REDS 20 BEARS 19; red fans celebrating.
A2 kick: clock 0:04; the kick; the runner catches it deep; camera low.
A3 rule: the ball thrown sideways player to player, each just before a tackle; a rule graphic "SIDEWAYS OK / FORWARD NO".
A4 band: band members in the stands spill onto the field playing, thinking it is over; red players run on too.
A5 run: the trombonist turns, says his line to camera (mouth 'trombonist'); the last throw; the runner charges through the band and flattens
   him in the end zone.
B6 call: press box: the caller jumps up screaming his line (mouth 'caller'); crowd erupts.
B7 question: the referee stands among scattered band members and players, scratching his head; "?" pops.
B8 yousee: the referee replays it: band members never touching the ball (glow path of the ball), red players on the field highlighted; he
   signals touchdown.
B9 like: analogy: a footballer celebrates a goal early with arms up, standing in his own net as the ball rolls in.
B10 payoff: scoreboard 25-20; then a replay screen zooms on a knee near the grass, "DOWN?" with arrows, fans arguing.
B11 close: the trombonist sits up holding his bent trombone, looks to camera; label "FAIR, OR CANCEL IT?".

Motion: people or props move in EVERY hold; quiet time under 20%; crowd, band marching, flags. Glides, 5-frame crossfades, snap zooms, a few
blurred flights. No whip cuts. Faces toward camera, people big. Never stream a crowd out of one doorway; the band runs on in rows from the
sideline. check_overlap, check_contact and tools/check_steady.cjs 0 before delivery (QA FAILs one-frame pose jumps, e.g. walk-to-stand snaps).
Reset per-frame character state each act; prime walkTo; 'kneel' pose: q:0.6 with explicit feet.
