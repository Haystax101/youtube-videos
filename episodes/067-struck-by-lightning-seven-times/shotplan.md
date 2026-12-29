# 067 This park ranger was struck by lightning seven times: shot plan

True story. Roy Sullivan, a ranger in Shenandoah National Park (Virginia's Blue Ridge mountains) from 1936, was struck by lightning seven
times between 1942 and 1977 and lived every time (Guinness record). 1942: in a new fire lookout tower with no lightning rod; burned strip down
his leg, hole in his shoe. 1969: through his truck window on a mountain road; eyebrows burned off, hair on fire (the truck rolled on toward a
cliff edge and stopped). 1970: from a power transformer to his shoulder in his front yard. 1972: inside a ranger station, hair on fire, put
out with a wet towel. 1973: saw a storm cloud, drove away, struck the moment he stepped out of his truck (he felt the clouds followed him).
1976: ankle hurt. 1977: while fishing at a pool; he said a bear then tried to steal his trout. Lightning hits the tallest thing; he worked
decades on high ridges in summer storms. Two of his burnt ranger hats were shown in museums.

CHARACTERS = FLAT Ricks characters (`flat_only`: 1940s-70s ranger uniform and flat-brimmed ranger hat). Lit with the NEW SCENE LIGHT:
copy episodes/061-longest-cricket-match-boat/match.html (newest flat page; env maps built up front) to `storm.html`, and replace its
CAST.forEach(... setLight ...) line with castLight per "Scene light" in prototypes/ricks-look/README.md (`storm` and `night` presets exist;
lightning flashes: change dir, tint and rim over time as light() in prototypes/scene-light/world.js does). `python3 tools/check_rules.py EP`
must give 0 broken. Reuse what fits: 061's rain (durban1939.js), 060's dusk/sea env, the model pack (trucks, cabins, trees). New reusable
module(s) for mountains, lookout tower, lightning bolt fx.

Cast: ROY (tall, big jaw, ranger uniform: grey-green shirt with patch (invented, no real NPS logo), dark trousers, flat-brimmed hat; his hat
gets more singed each strike), a TV/newspaper reporter (payoff), a bear (prototypes/ricks-look/beasts.js or animals.js if one fits), museum visitors.

PLACES: (1) BLUE RIDGE mountain ridges, forests, rolling misty layers, storm clouds building, rain. (2) a wooden FIRE LOOKOUT TOWER on a
peak. (3) a winding MOUNTAIN ROAD with a 1960s ranger pickup, a cliff edge. (4) Roy's small house and FRONT YARD with a power pole and
transformer. (5) a RANGER STATION interior (desk, radio, sink, towel). (6) a mountain FISHING POOL with rocks. (7) a museum glass case with
two burnt hats. (8) an odds graphic: 15,000 little figures with one lit up.

LIGHTNING FX: a bright branching bolt (generated geometry, emissive, bloom), a full-frame white flash for 2-3 frames max with a soft fade
(qa.py flicker/vanish: keep each flash under ~0.25 s with a fade-out, never a one-frame on/off), sparks, smoke puffs, hair flames (small
animated flame sprites on the hat/head, then smoke). Roy's pose on each hit: jolt, hair stands up, smoke, then a dazed blink and a thumbs-up.

FIRST FRAME (rule: ONE person doing the strange thing, sound off): ROY on a ridge in uniform, mid-strike: the bolt hits him, he lights up and
jolts; counter "STRIKES: 1". RULE (RULEBOOK section 3): the story counts one repeated act, so act it out: at least THREE strikes with the count
on screen by 4 s (strike 1 ~0.4 s, 2 ~1.6 s, 3 ~2.8 s, counter in the label band "STRIKES: N" with N red, as 065's X.hookLabel does in
episodes/065-won-lottery-14-times/shots_a.js), reaching 7 by "every time". On "never striking twice" a sign "LIGHTNING NEVER STRIKES TWICE"
gets hit and splits.

MOTION (hard target): qa.py's motion check: quiet time under 20% (FAIL over 30%). EVERY hold has a linear camera move (arcC from
episodes/057-tennis-match-three-days/shots_b.js) AND something moving (rain, clouds, trees, Roy). No shakes near 8 Hz; no whip cuts.
Faces front three-quarter; subjects 40-70% of frame height; shots 1.2-2.5 s; caption band y 1250-1450 and label band y 250-400 clear of faces.
Every pose, camera and flash a pure function of t (frames render out of order). No thin alpha-tested textures under moving cameras (tree
foliage: solid geometry). BLUR FLIGHTS only at 2-3 place changes. Roy says "It's following me!" with a moving mouth from EP/mouth.json.
Key events to words with WT/TB + fallbacks.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/blueridge.js; also owns storm.html)
Build: blueridge set (ridges, forest, mist, storm sky with live clouds), lookout tower, ranger truck + mountain road + cliff, Roy's yard with
power pole/transformer, ranger station interior, lightning bolt + flash + hair-flame fx (export them for B), Roy cast spec with hat burn
levels. READY line `// READY: blueridge tower truck yard station bolt cast`; register on X.P067.
- [0] hook as above (three strikes by 4 s, counter to 7 by "every time"); [1] "never striking twice" sign split.
- [1] odds: a grid of ~15,000 tiny figures, one glows on "struck". [2] Roy walks a ridge trail at dawn, tipping his hat, the park below.
- [3] (1942): the lookout tower in a storm, Roy inside, bolt, he runs out; close-up of a smoking hole in his shoe.
- [4] (1969): the truck on the mountain road, bolt through the window, eyebrows gone, hair aflame; the truck rolls to the cliff edge and stops.
- [5] (1970): the yard, the transformer sparks, the arc jumps to his shoulder. [6] (1972): ranger station, hair on fire, he can't fit his head
  under the tap, slaps a wet towel on.
## Agent B: beats 7-13 (shots_b.js; module prototypes/ricks-look/blueridgeb.js)
- [7] (1973): Roy sees a dark cloud, jumps in the truck, drives off, the cloud follows; he steps out, ZAP; he says "It's following me!".
- [8] (1976): quick strike, ankle, he hops. [9] (1977): fishing at a pool, strike, hair smoking; a bear grabs at his fish, he shoos it off.
- [10] "You see,": a diagram-like wide of ridges: bolts pick the tallest point each time (a tree, a tower, Roy on the ridge), summer storms.
- [11] analogy: a man standing in the rain for years, calendar pages blowing past, looking surprised he's wet.
- [12] payoff: museum case with two burnt ranger hats, visitors pointing; a "7" plaque.
- [13] CTA: Roy on the ridge at sunset under clearing clouds, a little spark fizzes off his hat, he turns to the lens, slow arc to the end.
