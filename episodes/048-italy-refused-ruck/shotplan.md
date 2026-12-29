# 048 Italy refuse to ruck: build plan (048 and 049 share the sets and cast)

## Rules for every shot (george)
- **Every narrated verb is acted out on screen, on its word**, faces toward the lens, subject big, nothing blocking. A viewer who has never seen
  rugby, sound OFF, must follow. No clutter: nothing on screen that doesn't serve the line.
- **Motion:** under ~40% nearly still frames. Something visibly happens in every shot: people run, dive, shove, gesture, the ball flies, crowd bobs,
  the camera tracks beside movers. Shots 1.2-3 s. Smooth glides (same place) or `xf` crossfade; NO whip cuts, no shake above ~20 rad/s.
- First frame (t = 0) already shows the impossible moment at full pose; main action lands within 0.5 s.
- Captions sit at y 1286 of 1920 (67%), hook label at y 250-450, chips at y 300: keep faces and hero props between 24% and 62% of the height.
- Pure functions of t (frames render out of order). Key everything to words with WT(beat, 'word'). Timeline.json is a Kokoro draft now; the final
  Chatterbox one will differ, so never hard-code times.
- 10-20 FX sprites a minute. Big heads need ~1 m between people unless they are really touching (tag tackles/piles in QA, see below).
- No shared module may be changed in a way that breaks other pages (four other threads are building): add new files; only ADD to shared ones, never edit behaviour.
- Machine is 4 cores shared by several agents: render stills a few at a time, no full renders, `nice -n 5`. Don't git commit/push; the lead does. Don't start
  GitHub jobs. Kill only processes you started, by pid.

## World (metres, y up, camera looks toward -z like a TV broadcast camera)
Set `stadium` = prototypes/blender-sets/sets/rugby_stadium (page coords: Blender (x, y, z) -> three (x, z, -y)). Long axis of the pitch = x.
Clear play area x -9..9, z -5..6, grass y = 0. Far touchline z = -9; two dugouts with a bench on it at x = -4 and x = 4; ad boards behind; packed main stand from z = -13 up.
Right end: try line x = 16, white H-posts there (centre z = 0, 5.6 apart, bar 3 m, tall), packed end stand behind from x = 24. Big screen in the far right corner
above the stands (blank plate, live texture; plate position in sets/rugby_stadium/plates.js). Roof, floodlights, sky. Mown stripes across x, painted lines.
Crowd is in atlases e / f which bob like 045's.
England (WHITE shirts, navy shorts) attack to the RIGHT (+x). Italy (BLUE shirts, white shorts) defend the right. **White belongs LEFT of the ball, blue RIGHT.**
That left/right code carries the whole story, so never break it except when an Italian is on the wrong side.
Set `club` = sets/clubroom2009 (home dressing room): room x -3..3, z 0 (open front) .. -4.5, floor y 0. Door in the back wall at x 0.9..1.9 (the opening is baked; the door leaf
is a LIVE prop from the cast module, hinge at x = 0.9, opens into the room). Treatment table centre (-1.1, -2.2), long axis x, top y 0.82. Hooks with kit, benches, taps, clock.

## Cast module prototypes/ricks-look/rugby.js (cast agent owns)
specs: englandSpec(i), italySpec(i), refSpec(), quinSpec(i) (quartered multicolour generic shirt), leinSpec(i) (plain mid-blue), physioSpec(), docSpec2(), oppDocSpec(), coachSpec(), suitSpec(i). number(). Props: rugbyBall, whistle, capsule, sock pouch, bag, stitchCutter, doorLeaf, rope, scorecards.
Helpers: tackle(cA, cB, k ...), pile(cast[], centre, t, k) (a ruck shoving), placeBall(k), onFace marks: fakeBlood(level 0..1) drip from the mouth, cutLip. Read the header of the file for the real API.
QA: touching bodies on purpose (tackle, ruck, tug of war huddles) must be listed so check_overlap doesn't fail: follow how the checker lets pages allow pairs (read tools/check_overlap.cjs).

## Shots (word -> picture)
A = shots_a.js beats 0-7, B = shots_b.js beats 8-15.
0 HOOK "England had to ask the referee how to play rugby." t=0: MS from the front: the ref (bright pink shirt, whistle) dead centre-right, a huge baffled England player centre-left, arms out in a big shrug at him, two more England
  players behind also shrugging, while an ITALIAN stands right among them grinning and waving. Ball lying on the grass between. H-posts and packed stand behind. `ask`: player jabs a finger down at the ball. `how`: ref throws palms up. `rugby`: snap in on the player's face.
1 "Eighty thousand people are watching (crane across the roaring stand down to the pitch). And the team that came last (Italian squad jogging in, wooden spoon held up by one) is making England look like beginners (England players bump into one another / drop the ball)."
2 "Italy's coaches have found a hole in the rules": two coaches on the touchline with a big rulebook; one pokes a finger clean through a hole in the page, eye looks through it.
3 "Watch. An England player gets tackled (runs with ball toward +x, Italian wraps and brings him down), and puts the ball down for his teammates (reaches the ball back to the left, white scrum half jogs in). Totally normal (thumbs up / ref nods)."
4 "But when they go to pass it (scrum half bends, picks, turns to pass left), there's an Italian standing in the way (blue pops up right in his face, passer jumps). On England's side of the ball" (higher 3/4 view: whites left, blues right, one blue on the left with a red arrow/ring over him).
5 "Next tackle, it happens again (second tackle), blue shirts strolling around behind England like they're lost" (three Italians wander whistling, hands behind backs, one tying a lace, one waving at the crowd; England heads turn).
6 "Whole crowd screaming offside (fans CU shouting, foam finger, arms out). Referee says play on" (ref sweeps both arms, runs along).
7 "So England's players go and ask him what they're supposed to do" (3 walk up to him, counting on fingers) / REF LINE "I'm a referee, not a coach." (CU ref, mouth moves, shrug; England jaw drop).
8 "By half time, England are losing." Big screen: ENGLAND 5 ITALY 10 flips in; England trudge off, heads down.
9 "So how is this not cheating?" An England player points at a grinning Italian who holds out innocent hands; ref between them checks rulebook.
10 "You see, after a tackle, both teams normally pile in (4 v 4 slam together over the ball) and push over the ball (rocking shove). It's called a ruck. And it draws an invisible line (glowing yellow line sweeps across the grass through the pile, side to side) that nobody's allowed to cross" (an Italian jogs up to it, bounces off/teeters, tiptoes back; whistle).
11 "But a ruck needs players from both teams (white and blue icons = players step up). So Italy just didn't join in (blues step back, hands up). No pile, (pile gone) no line (line flickers out). They could walk right round the back" (Italian strolls round to the white side, camera tracks him).
12 ANALOGY tug of war on the grass: England team heaving on a rope ready, the far end lies on the ground in front of Italians with arms folded; England fall over backwards.
13 "Second half, England finally work it out (lightbulb face). If nobody's in the pile, just run straight through the middle (white picks up and bursts through a gap, camera tracks beside, dives over the line under the posts). They win easily" (screen 36-15, celebration).
14 "Italy lost the game (heads down). But they'd broken rugby (Italian shrugs holding two halves of a rulebook). Months later, the rule was rewritten (hand with big red pen: page: BOTH TEAMS crossed out -> ONE PLAYER), so nobody could ever do it again" (Italian tries strolling round; line snaps on, whistle, he freezes).
15 CTA "So, genius, or cheating?": two-shot split: grinning Italian coach vs furious England fan/player, both look at the viewer.
