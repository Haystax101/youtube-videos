# 046 The shortest player in baseball history: shot plan

Story (true, narrated to "you"-style second person, no Gary): 19 Aug 1951, Sportsman's Park, St. Louis. Cast: EDDIE GAEDEL (3 ft 7 in,
adult man ~26, slicked hair, a tiny St. Louis Browns-style home uniform, white with brown and orange trim, INVENTED crest "SL", number
"1/8" big on the back, a toy-sized bat); BILL VEECK (owner, ~37, open-collar sports shirt, curly hair, grin, cigarette NOT shown);
DETROIT-style pitcher BOB CAIN (grey road kit, invented "D", laughing); the CATCHER (kneeling, kit, mask); the UMPIRE (black suit,
cap, chest protector, a sheet of paper = the contract); Browns manager; a 1951 CROWD in hats; a pinch runner. Places: (1) a 1950s
BALLPARK in bright late-summer day (green grass, brown dirt diamond, white chalk lines, a big painted outfield wall with invented ads,
a packed double-deck grandstand, flags, a scoreboard). (2) Veeck's OFFICE (desk, rule book, team pennants, a window over the park).
(3) The field between games: a giant 7 ft papier-mache BIRTHDAY CAKE ("50") rolling on a trailer, Eddie popping out. Reuse/adapt
prototypes/ricks-look/ballpark1938*.js (1930s park, crowds) for the park.

THE STRIKE ZONE GRAPHIC is the key explainer for viewers who don't know baseball (george, UK audience): a glowing translucent box
drawn over the batter from knees to chest, the ball arcing through it ("strike") or missing it ("BALL" 1, 2, 3, 4 counter), then the
batter strolling to first base with a dotted path. For Eddie crouching, the box squashes down to a sliver (1.5 in), with a ruler.

FIRST FRAME (rule: subject clear with sound off, in under a second): a low three-quarter shot of tiny Eddie at home plate, bat up,
the huge pitcher towering on the mound behind/beyond, packed stands, label TOO SMALL; the pitcher already in his throwing motion
(action in the first 0.5 s), the camera gliding.

Look: Ricks look, BRIGHT, saturated, BUSY but clean (crowd moving, flags, hot-dog vendor, pennants), nothing that muddies the story.
Gaedel is presented with warmth and respect: he's the hero who wins, never the butt of the joke; the crowd cheers him.
Page: gaedel.html (copied from the 045 comparison page; imports ./shots_a.js then ./shots_b.js). timeline.json is a Kokoro DRAFT
(75 s); the Chatterbox voice overwrites it in ~20 min, so key EVERY event to words with WT(beat,'word')/TB(beat). fx ~15/min total.
NO music (sound effects and ambience only).

## MOTION (george: lack of motion holds us back). Target under 40 % near-still frames (045 managed 29 %): in EVERY shot something
moves across frame: the camera tracks a walking/running subject, the ball flies, the crowd stands and waves, the cake rolls, pennants
flap, the strike-zone box animates. No random wobble, no whips, no camera kicks.

## Camera and action rules (george, 4 Dec): every narrated action shown at its word; faces front three-quarter; subjects 40-70 % of
frame height (Eddie is small: frame him low and close, the others from his height); clean foreground; shots 1.2-2.5 s, ~2 per
sentence; xf only for place/time changes; smooth glides. Caption band (y 1250-1450 of 1920) clear; top label band (y 250-400) clear of
faces. Every animated value is a pure function of t; labels depthTest off; never the fx 'splash' sprite; set update() after the camera.
CONTACT GATE: feet on the ground, no legs through seats/desks; window.QA.inside = [{item, container}] for held/contained items
(Eddie in the cake!). Run `node tools/check_contact.cjs /abs/EP/gaedel.html` and `node tools/check_overlap.cjs /abs/EP/gaedel.html 0.1`.

## Shot list (beat [n]; key by words)
### Agent A: beats 0-6 (shots_a.js; reusable module prototypes/ricks-look/browns1951.js)
A FIRST builds, in browns1951.js: `ballpark1951(T, o)` (1951 park: diamond, mound, plate, dugouts, packed stands + crowd, scoreboard
with .userData.text(), outfield wall), `office1951(T)`, `strikeZone(T)` (translucent animated box with .userData.set({h, glow, ball
count})), `baseball(T)`, `bat(T, {scale})`, `cake(T)` (giant 50 cake on a trailer, lid that pops), cast specs `eddieSpec()`,
`veeckSpec()`, `pitcherSpec()`, `catcherSpec()`, `umpSpec()`, `fanSpec(i)`, and `HOOK_CAM` / `hookStage(t)`. Put
`// READY: ballpark1951 office1951 strikeZone baseball bat cake eddieSpec veeckSpec pitcherSpec catcherSpec umpSpec` at the top.
- [0] hook (TOO *SMALL*): A1 frame 1 as above; on "too small" push to Eddie's determined face; the pitcher frowns, squints.
- [1] strike zone: A2 a normal-size batter; the glowing box appears from knees to chest on "box", a pitch zips through it.
- [2]: A3 four misses ("BALL 1..4" counter flips), the batter drops his bat and strolls to first base along a dotted line.
- [3] (1951): A4 (xf) the park nearly empty: a few fans, a dog, tumbleweed-like paper blowing, scoreboard showing a big loss.
- [4]: A5 (xf) Veeck's office: he flips through a thick rule book, stops, eyebrows up, a lightbulb pop.
- [5] (3 FT 7 IN): A6 Eddie walks in through the office door, the camera at his height; a height chart on the wall reads 3'7";
  A7 Veeck slides a contract across, Eddie signs (pen big), handshake.
- [6] (*1.5 INCHES*): A8 Eddie in a practice crouch in the office/under the stands, the strike-zone box over him squashing to a
  sliver, a ruler pops in showing 1.5 inches.
### Agent B: beats 7-14 (shots_b.js; module prototypes/ricks-look/browns1951b.js)
Until A's READY line, use stand-ins; then import from ./browns1951.js (never edit A's files).
- [7]: B1 the giant cake rolls onto the field on a trailer, the crowd (now packed) stands; on "out pops" Eddie bursts out, arms
  up; B2 on "one eighth" a turn to show "1/8" on his back.
- [8]: B3 Eddie strides to the plate with his tiny bat, the camera tracking alongside; B4 the umpire waves his arms, stops play;
  Veeck's manager hands over the contract, the umpire reads it, shrugs.
- [9] (*BALL FOUR*): B5 the pitcher on the mound doubled over laughing; B6 four pitches sail over Eddie's head (strike-zone sliver
  glowing, BALL 1..4 counter), the catcher stands up to catch each one; B7 Eddie trots to first base, tips his cap, crowd erupts,
  hats thrown.
- [10]: B8 an empty batter's box with a big "?" and a queue of tiny bat-holders fading away (or the cake lid closing).
- [11] (*BANNED*): B9 a 1951 newspaper spinning in: headline (invented) "LEAGUE BANS LITTLE BATTER"; an official stamps VOID on the
  contract; B10 a long line of players queuing at a desk, each stamped APPROVED.
- [12]: B11 hide-and-seek analogy: a playground, a seeker counting at a tree, a tiny kid popping out of the seeker's shirt pocket.
- [13] (*PERFECT*): B12 Eddie's baseball card spinning: stats "1 time at bat, 0 outs", a gold PERFECT stamp; Eddie smiling.
- [14] CTA: B13 Eddie on first base, waving his cap to the lens, crowd behind; the question card. Hold to the end.
