# 045 This goalie refused to play without a mask: shot plan

Story (true, narrated to "you", no Gary). Jacques Plante, Montreal goalie, 1959. Cast: PLANTE (lean, about 30, dark slicked
hair, Montreal-style red sweater with a blue band and white stripes but an INVENTED crest "M" in a circle, no real logos, big
tan leather goalie pads, brown gloves, stick); COACH TOE BLAKE (stocky, about 47, grey fedora, dark overcoat/suit, tie, arms
folded); NEW YORK SHOOTER (Rangers-style blue sweater, invented "NY" lettering, stick); teammates in red; a TRAINER in white with a
first-aid kit; a 1959 CROWD in hats and coats; a referee in a striped sweater; later (beat 13) goalies in many different
invented colours; the loop shot (beat 14) is a maskless 1950s goalie facing a puck exactly like the hook.

Places: (1) a 1950s NEW YORK ARENA rink at night (bright white ice, red and blue lines, boards with plain invented ads, a goal
with a red frame and white net, steep stands packed with a hatted crowd, hanging lights, a big four-sided clock/scoreboard
reading periods/time, haze in the lights). (2) a corridor/DRESSING ROOM under the stands (benches, lockers, a trainer's table,
a mirror, a hanging bare bulb, the pale mask on a hook). (3) a practice rink (empty stands, daylight through high windows) for
"only in practice". (4) beat 11 analogy: a sunny building site with a builder in a yellow hard hat. (5) beat 13-14: montage of
rinks/goalies in masks, then back to the 1950s rink.

Hero props (big and readable at phone size): THE PUCK (black, with motion streak), THE MASK (use A.loadModel('goalie_mask_vintage');
pale cream fibreglass), the stick ('hockey_stick'), skates ('ice_skates'), the scoreboard digits (3-1 win, "18" streak counter,
3-0 loss vs DETROIT-style invented "D" team in red/white), the bench (A.loadModel('park_bench') is a park bench: build a rink
bench instead), the coach's fedora. Use A.creditLines() for any model used (the lead will paste credits into the description).

Look: Ricks look, BRIGHT and saturated: white ice, warm arena lights, red sweaters. The broken nose (beat 4) must NOT be gory:
he drops to the ice, holds his face with a glove, a small red mark at most; trainer helps him off; a quick stitch cutaway can be
a needle-and-thread icon or the trainer's hands with a plaster, no wound. Nothing scary.

Page: mask.html (Ricks look, copied from 043 mud.html; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT
(66.8 s); the Chatterbox voice replaces it in about 15 minutes (it overwrites timeline.json), so key EVERY event to words with
WT(beat, 'word') / TB(beat), never hard-coded seconds. fx about 15 a minute total (about 8 each). Envs: 'day', 'golden', 'dust',
'snow' (or add a bright indoor 'arena' env in the module if needed; arenas blow out easily, test exposure).

Reuse read-only: ballpark1938*.js (period crowds/stands), boston1966*.js (period crowds, outfit()), period.js (1950s lamps, cars),
interiors.js, props.js, kit.js, modern.js, flags.js, hats.js, assets.js (A.loadModel). Look at 043's shots_a.js / shots_b.js and
ballpark1938.js for how sets, cast and shots are written.

## MOTION (george 28 Dec: "clearly it's the lack of motion which is holding us back")
Target: under 40 % of frames with near-zero scene movement (measured after render; 043 was 79 %). So in EVERY shot something
visibly moves across the frame: skaters glide across, pucks fly, sticks swing, the crowd stands and waves, snow-spray from skates,
the camera TRACKS alongside a skating player (dolly with the subject, not a slow creep), orbit around the goalie, the scoreboard
digits flip. Don't add random camera wobble. No whip cuts, no camera kicks (qa vanish). Hockey is fast: lean into it.

## OPENING (rule): the main physical action lands in the first 0.5 s
Beat 0 frame 1: a black puck is already flying at a maskless goalie's bare face (close, front three-quarter), he flinches and
blocks with his glove at ~0.4 s. ("Try stopping a rock hard hockey puck with your bare face.")

## LOOP ENDING (one-off trial): the last shot must match the first shot
Beat 14 ends on the same framing as the hook's first frame (same goalie, same camera, puck flying in) so the video loops seamlessly
when it restarts. Agent B: copy A's A1 camera and staging for the final ~1.2 s (import it from shots_a.js or the module).

## Camera and action rules (george, 4 Dec)
1. Show every narrated action at its word. 2. Front three-quarter angles, faces within ~45 deg of the lens. 3. Subjects big (40-70 %
of frame height); wides only to open a place. 4. Clean foreground; no props flying at the lens (the puck flies at the GOALIE, past
camera-left, never fills the lens). 5. Shots 1.2-2.5 s, cut on the word, ~2 shots per sentence. xf only for place/time changes.
Smooth glides/tracks, NO whips, no camera kicks. 6. Everyone moves. 7. Readable at phone size; caption band (y 1250-1450 of 1920)
clear of key action; top label band (y 250-400) clear of faces.
8. Ricks look only: keep look/tone/ink/lens/DOF/FX plumbing in mask.html. 9. Every animated value is a pure function of t; set
head turns per shot; labels depthTest off; never the fx 'splash' sprite; cull particles within ~3 m of the camera; set update()
runs after the camera. Big heads need ~1 m between people. Restore hidden parts at the end of each act. Screens/digits that change
fade over ~0.25 s.
10. CONTACT GATE: skates on the ice surface (y of ice), no feet through the ice or boards; seated people on the bench use the
current sit pose (feet in front); list items in containers in window.QA.inside = [{item, container}] (e.g. the mask in a hand, the
puck in a glove). Run `node tools/check_contact.cjs /abs/episodes/045-goalie-refused-mask/mask.html` on your shots.

## Shot list (beat [n]; key by words)
### Agent A: beats 0-6 (shots_a.js; reusable sets/props in prototypes/ricks-look/rink1959.js)
A FIRST builds and exports the reusable pieces B needs, in rink1959.js: `rink(T, o)` (1950s arena: ice, lines, boards, two goals,
stands + crowd, lights, clock/scoreboard with `.userData.score(home, away)` and `.userData.text(str)`; o.practice = empty daylight
practice rink), `dressingRoom(T)`, `puck(T)`, `mask(T)` (wraps loadModel goalie_mask_vintage, with a fallback), cast specs
`planteSpec({mask})`, `blakeSpec()`, `shooterSpec()`, `mateSpec(i)`, `crowd`, and a helper `skatePose(t, speed)` for gliding
strides. Put `// READY: rink dressingRoom puck mask planteSpec blakeSpec shooterSpec mateSpec` at the top when they work.
Also export `HOOK_CAM` and `hookStage(t)` (the A1 framing and staging) so B can reuse them for the loop ending.
- [0] hook (NO *MASK*): A1 frame 1: puck flying at a bare-faced goalie (close, three-quarter), glove save at ~0.4 s, ice spray;
  A2 on "bare face": push into his face, eyes wide, sweat, no mask.
- [1] (1950s): A3 (xf) 1950s arena wide-ish: several goalies in a quick track-past (a camera dolly along the boards) all bare-faced;
  A4 on "scared": players at the bench point and laugh at a mask on a hook / a cartoon chicken-feather vibe (a teammate flaps arms).
- [2]: A5 Plante skating out of the net with the puck (he roamed), the camera tracking with him, Montreal crowd cheering, a
  trophy-shelf flash for "best team"; A6 (xf) practice rink: Plante in practice in the pale mask, pucks flying at him.
- [3] (1959): A7 (xf) New York arena, the big clock reads 1st period ~3:00 (counting), the shooter winds up a slap shot, the
  camera tracks the wind-up; A8 the puck streaks and hits Plante's face (cut on "smashes" to his head snapping back, NOT the impact
  close-up; no gore).
- [4]: A9 Plante on the ice holding his face with his glove, a referee whistling, the crowd on its feet; A10 trainer helping
  him off down the corridor; quick stitch cutaway (needle and thread icon or plaster, no wound).
- [5] (*NO BACKUP*): A11 the bench: an empty spot / a stretch of bench with nobody in goalie gear (a "?" over it); A12 dressing
  room: Plante, plaster on his nose, holds up the pale mask to Blake.
- [6]: A13 Blake furious, fedora, red face, steam-puffs, arms waving; A14 Blake sighs, waves a hand "fine", pointing at a calendar
  / a healing plaster ("Just until the cut heals").
### Agent B: beats 7-14 (shots_b.js; reusable sets/props in prototypes/ricks-look/rink1959b.js)
Until A's pieces exist, use stand-ins; then import from ./rink1959.js (poll it for the READY line; don't edit it).
- [7]: B1 Plante skates out of the tunnel in the mask (camera tracking backwards ahead of him), the crowd stares (heads turning,
  hands to mouths); B2 a save, then the scoreboard flips to MONTREAL 3 NEW YORK 1, teammates mob him.
- [8] (*18 GAMES*): B3 a montage of wins: a big counter / scoreboard climbing 1..18 as fast saves flash (different arena colours),
  the camera orbiting the masked goalie.
- [9]: B4 Blake in the stands/bench, arms folded, scowling while the crowd celebrates around him (contrast), a "?" pop.
- [10]: B5 Blake's POV idea: a close-up of the puck at Plante's skates, the mask's chin edge in frame, a dotted "blind spot" cone
  (cartoon diagram); B6 (xf) one night in March: Blake points, Plante takes off the mask and hands it over (big, readable).
- [11]: B7 sunny building site: a foreman tells a builder to take off his yellow hard hat, a brick drops nearby (comic, no injury).
- [12] (*LOSS*): B8 Detroit-style red/white invented team scores, the scoreboard flips to 0-3 (MONTREAL 0 DETROIT 3); B9 Plante
  snaps the mask back on in the dressing room, determined, Blake sheepish.
- [13] (*EVERY GOALIE*): B10 a fast track along a line of goalies in many sweater colours all wearing masks, the masks getting
  more modern (vintage -> painted 1970s -> goalie_mask_modern).
- [14] loop: B11 "Today, you can't play goal without one": a modern goalie in the modern mask in a bright modern arena, the camera
  orbiting; B12 on "Back then": (xf) back to the 1950s rink; final ~1.2 s = A's HOOK_CAM and hookStage, the puck starting its flight
  toward the bare-faced goalie, so the last frame matches the first.
