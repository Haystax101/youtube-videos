# 083 Bodyline: The Cricket Team That Bowled At The Batsmen: shot plan

True story (the 1932-33 Ashes in Australia; a follow-up to 052, the underarm ball, never a remake). Facts and sources are in
script.json experiment.facts. Characters are generic flat stick figures (makeSticky + drawRichFace), not likenesses; no real logos.
Nobody is hurt in a gory way: a hit is a thud, a freeze and the batsman doubled over.

Voice: Jett (zonos), 80.9 s, voice.wav + timeline.json + mouth.json (jardine, woodfull, official). Beats (s):
0 hook 0.15-7.53 | 1 bradman 7.53-13.54 | 2 plan 13.54-19.77 | 3 field 19.77-25.38 | 4 heart 25.38-31.62 (jardine "Well bowled, Harold!"
29.87-31.3) | 5 riot 31.62-40.6 (woodfull "There are two teams out there..." 36.57-40.6) | 6 cable 40.6-51.88 (official "This bowling is
unsportsmanlike!" 46.59-48.9) | 7 mystery 51.88-53.44 | 8 yousee 53.44-62.83 | 9 like 62.83-67.15 | 10 payoff 67.15-78.87 | 11 close 78.87-80.76.
shots_a.js = beats 0-5, shots_b.js = beats 6-11. Cuts on words; events keyed to words with wt().

Sets: the 1930s ground (prototypes/ricks-look/durban1939.js kingsmead, seed 33, live scoreboard) standing in for Adelaide; the committee /
board room (gridiron1916.js office16); the grass tennis court (wimbledon2010.js grassCourt, the court only). New props and specs in
prototypes/ricks-look/bodyline1933.js (slate, rule book with the new-law page and UNFAIR stamp, telegram, candlestick phone, name plates,
period whites and caps, no helmets, 1930s officials).

## THUMBNAIL

**0.65 s** (A0a, held frozen 0.55-0.85 s): Bradman at the crease, the red ball buried in his chest, his shocked face, the close fielders
behind; the AIMING AT YOU label above. Saved with tools/thumb_still.cjs to
/mnt/project-files/gary-tries-it/thumbnails/083-bodyline-bowled-at-batsmen-thumbnail.jpg.

## Shots

| shot | from | what |
|---|---|---|
| A0a | 0 | hook: the short ball thuds into Bradman's chest (0.42), freeze, he doubles over, straightens, glares |
| A0b | 'England' - 0.1 | wide: the leg trap forming round the batsman |
| A0c | 'one' - 0.16 | snap onto Bradman's face |
| A1a | beat 1 | AUSTRALIA 1932: the England team walk out of the pavilion toward camera |
| A1b | 'And' - 0.1 | Bradman strokes three balls, the board climbs |
| A2a | beat 2 | a bowler leaps and appeals, the umpire shakes his head |
| A2b | 'So' - 0.08 | committee room: Jardine at the slate (the field chalked on), Larwood tossing the ball |
| A3a | beat 3 | over the bowler's shoulder: SHORT, AT THE BODY, the ball rears past Bradman's chest |
| A3b | 'Then' - 0.08 | fielders run in and crouch on one side; the fend, a diving catch |
| A4a | beat 4 | ADELAIDE: the packed ground, Larwood at the top of his run |
| A4b | 'ball' - 0.06 | the ball thuds into Woodfull's chest; he doubles over |
| A4c | 'Well' - 0.1 | Jardine close: "Well bowled, Harold!" |
| A5a | beat 5 | fans on their feet, shaking fists |
| A5b | 'So' - 0.08 | the members' gate: the England manager offers his hand; Woodfull looks away |
| A5c | 'There' - 0.1 | Woodfull close: his line |
| B6a | beat 6 | Oldfield hooks, the ball off the edge into his head: freeze, he sinks holding his head, the bat falls |
| B6b | "Australia's" - 0.08 | board room: the official writes the telegram, slams the desk, lifts it |
| B6c | 'This' - 0.1 | the official close: his line, the telegram UNSPORTSMANLIKE |
| B6d | 'Soon' - 0.1 | two politicians on telephones behind AUSTRALIA / BRITAIN plates |
| B7 | beat 7 | the umpire with the laws, scratching his head, a shrug on 'allowed' |
| B8a | beat 8 | the book: THE BOWLER / AIM WHERE?; AIM AT THE STUMPS? NOT IN THE RULES |
| B8b | 'Bouncing' - 0.1 | a bouncer past Bradman's chin; BOUNCERS tick |
| B8c | 'putting' - 0.12 | overhead: the leg-side crowd of fielders; ONE SIDE tick |
| B8d | 'And' (2nd) - 0.08 | Bradman knocks on his cloth cap; NO HELMETS |
| B9a | beat 9 | tennis: the server bounces the ball, turns his racket on the other man |
| B9b | 'starts' - 0.1 | the serve at the receiver's face; he ducks |
| B10a | beat 10 | England celebrate at the board: ENGLAND 4 AUSTRALIA 1 |
| B10b | "Bradman's" - 0.1 | Bradman under the board, AVERAGE 100 -> 56 |
| B10c | 'Then' - 0.1 | the umpire with the new laws, the UNFAIR stamp |
| B10d | 'only' - 0.1 | three fielders walk off; ONLY 2 BEHIND |
| B11a | beat 11 | Jardine taps his temple |
| B11b | 'or' - 0.08 | Woodfull glares, arms folded |

Sound: audio.sh -> score.py (silent stem) -> mixep.py (places and cues listed in its header) -> loudnorm -14 LUFS. No music.
