# 063 He brought a metal bat to a cricket match (Perth 1979): shot plan
Page `metal.html` (copied from 052's `ball.html`; agent A renames title/comment and makes it load `./shots_a.js` then `./shots_b.js`, each `export async function build(X)`; sort X shots by time if needed). Example shots and helpers: `episodes/052-most-hated-ball-cricket/shots.js` (reuse its helpers: H, C, st, arcing, trackPads, batIn).
Tone: cheeky, sunny. Held question: why can't they stop him? (answered at beat 9).
FLAT CAST (makeSticky; reuse 052's cricketers, umpire, coat, pads, keeper): LILLEE (batter; dark headband-style hair, moustache, white flannels, pads, open collar; generic, not a likeness), HIS CAPTAIN (white flannels, dark green cap plain), ENGLAND CAPTAIN (white flannels, navy plain cap, greying short beard), BOWLER, KEEPER, UMPIRE x2 (white coats, hats), TEAM MATE (runs out with a wooden bat). 1979 Test cricket: everyone in WHITE, red ball, daytime.
SET: `mcg1981.js` packed stadium as the ground (bright hot midday; set the score text to `AUSTRALIA | ENGLAND` style lines, no "MCG" or "MELBOURNE" text anywhere), with fresh camera angles so it doesn't look like 052 again.
HERO PROP: THE METAL BAT: polished aluminium, clearly metal at a glance: bright environment reflections, a seam, a hollow tube-like toe, blue rubber grip; sun glints (sparkle) when it moves; no lettering. Put it in `prototypes/ricks-look/metalbat.js` first with `// READY`, plus a wooden bat (cricket1981p) and a dented red ball.
## Agent A: beats 0-7, `shots_a.js`
- [0] hook *METAL* BAT: frame 0 = close front three-quarter of Lillee at the crease mid-swing with the gleaming bat, sun flash; he taps it with a knuckle and it rings; "why can't anyone stop him": two umpires and a captain wag fingers around him and he grins, bat on shoulder.
- [1]: a quick parade of wooden bats: a child in a garden, a village player, a row of wooden bats on a pavilion rack; one hand knocks on wood.
- [2] AUSTRALIA, *1979*: huge wide open of the packed ground (max 1.3 s), then he walks out of the players' gate toward the lens, the crowd shielding their eyes from the glare of the bat.
- [3]: his mate in a small shed workshop holds up a freshly made metal bat, sparks/polish; price tags: wooden bat twice the stack of coins of the metal one; school kids in a playground each swinging a small shiny bat.
- [4] *CLANG!*: bowler runs in (tracking), ball flies, contact exactly on "clang" with an impact sprite and vibrating bat, everyone in the crowd covers their ears; the ball rolls across the grass; he runs with his partner.
- [5]: his captain on the balcony/boundary with a thumbs-down, holds up four fingers; the England captain picks up the ball and holds the scuffed ball to the lens, speaking "Look! It's wrecking the ball!" (speaker 'brearley').
- [6]: umpire walks up and speaks "Change your bat, please." ('umpire'); Lillee hugs the metal bat, "No chance!" ('lillee').
- [7] *10 MINUTES*: the team mate jogs out with a wooden bat, holds it out; Lillee points him back to the pavilion; he trudges off; the match stops: fielders sit down, one yawns, one lies flat, a scoreboard clock spins ten minutes, shadows move.
## Agent B: beats 8-14, `shots_b.js` + `prototypes/ricks-look/metalbat_b.js` for the sets you need
- [8] mystery: two umpires and a captain scratch their heads around him, he leans on the bat whistling.
- [9] THE *RULES*: a big old leather rule book on a table in the pavilion long room; pages turn; umpires' fingers run down it; the page "THE BAT" with size drawings and an EMPTY line where "made of" should be (blank box pulses); Lillee winks, tapping the book; "nobody had ever thought": a Victorian committee in top hats writing rules, one shrugs.
- [10] analogy: a school sports day egg-and-spoon race: one kid sprints ahead with the egg glued upside down on the spoon, holding the glue tube, others wobble; a teacher flips through an empty rule sheet.
- [11]: his captain marches out through the gate toward the lens, puts the wooden bat in his hands, speaks "Use this one!" ('chappell'); Lillee hurls the metal bat: a long tracking shot beside the bat spinning end over end over the grass, flashing in the sun, landing with a bounce; crowd gasps.
- [12] *NEW RULE*: the rule book again: a quill/typewriter fills the blank line "MADE OF WOOD", stamp.
- [13] payoff: shop queue, metal bats flying off a rack, till ringing; a dressing room: players of both teams take turns signing the bat; England's captain signs and speaks "Good luck with the sales." ('brearley'), wry smile, hands it to Lillee who laughs.
- [14] CTA: Lillee centre, metal bat over one shoulder and wooden bat over the other, looks from one to the other, then at the lens; slow arc to the end.
No blur flights.
