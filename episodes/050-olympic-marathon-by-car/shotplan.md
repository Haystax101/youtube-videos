# 050 shot plan: "He's about to win a running race. In a car."
True story, St Louis Olympic marathon, 30 Aug 1904. Page `race.html`, shots in `shots.js`. Key every event to words (WT/TB), never seconds:
the Chatterbox voice will replace timeline.json. The opening lines may still be reworded, so keep hook + stakes shots independent of the rest.

CAST (flat Ricks characters, `makeSticky`, hats from hats.js, numbers as painted torso patches):
- FRED LORZ, the hero: white 1904 singlet with a blue diagonal sash and big number 31, dark knee shorts, neat dark hair, cheeky grin. Instantly recognisable.
- THOMAS HICKS: white singlet, number 20, ginger hair and moustache, pale, red-eyed, sweaty; wobbly.
- DRIVER: flat cap, driving goggles pushed up, tan duster coat. HANDLERS (2): bowler + waistcoat + rolled sleeves; straw boater.
- OFFICIAL: top hat or bowler, black coat, rosette. LADY with big hat (she is NOT named; do not call her Alice Roosevelt). Runners 4+ in different
  coloured singlets, tired. APPLE RUNNER: long shirt, cut-off trousers, beret/flat cap, moustache. DOG runner: number 35, green singlet.

SETS (three.js axes, metres, y up; loaded with loadBakedSet, `userData.baked = true`):
- `road1904` street TILE, 40 m long in x, repeats seamlessly (load once, clone at x = 40*k). Dusty road z -4..4, travel is toward +x. Far side
  (z -4 to -16): boardwalk with spectators, shopfronts. Near side (z 4..12): open for cameras, low clutter only below 0.9 m, then trees/fence beyond z 10.
- `country1904` TILE, same grid and road: apple orchard, split-rail fence, farm, water tower, hills.
- `car1904` prop: open tourer, nose +x, seats two in front and two in the back, body high enough that a seated character shows from the waist up.
- `stadium1904`: cinder track straight along x (z -3..3), finish line at x = 0, finish posts + tape at x=0, packed grandstand z -6..-18 with bunting, judges' stand,
  medal podium at x 5, z -4.5; race comes from -x to +x.
- `chemist1904`: small counter set, x -2..2, back wall z -2, counter front z 0.

SHOTS (faces to camera, subjects 40-70 % of frame height, motion in every one, smooth glides, xf on place changes, 1.2-3 s each)
0 hook: FRAME 1 must explain itself with no sound. Fred stands/sits up in the back of the moving open car, number on chest, arms up grinning, right beside
  two sweating runners on foot he is overtaking, a big "OLYMPIC MARATHON" banner over the road / "MARATHON" arrow sign. Camera tracks alongside at car speed, three-quarter front.
  At "car": push in on Fred as he waves at a runner whose jaw drops.
1 stakes: stadium: finish tape and medal waiting, crowd on its feet; at "beats him": shadowy Hicks staggering toward camera, a handler's hand holding out a bottle (label hidden). Tease only.
2 quit (chip 1904: MILE 9): Fred running, then grabs his leg, hops, stops at the MILE 9 post; car pulls up behind; he climbs in on "climbs", grin.
3 dust (90°F): giant thermometer prop climbing on "ninety"; car wheels throw dust over coughing runners; on "one official water stop" the sign WATER with a single bucket and a queue of runners.
4 ride: 2 shots; Fred lounging in the back, feet up, waving like a king; a milestone counter 9,10,...20 flicks past as signs along the road; runners stare.
5 others: apple runner bites a rotten apple (green face), then snores under the tree (Zzz); dog chases runner 35 left to right off the road, through the fence gap.
6 breakdown (5 MILES TO GO): car coughs steam, bangs, stops; driver opens bonnet; Fred hops out over the door, brushes himself, jogs off.
7 tape: Fred comes down the track, crowd bouncing, hats in the air; breaks the tape on "tape"; official raises a gold medal / laurel toward him on "crown".
8 caught: a spectator in the stand / driver's friend points and shouts, a thought bubble with the car; the official's face falls; Fred shrugs, sheepish grin; official thumbs him out, Fred slinks off.
9 mystery: empty podium, medal swinging in the official's hand, crowd looks left. Question mark pop.
10 see: Hicks staggers down the track; on "seeing things" his view: the finish line drifts away / floating glasses of water; two handlers hold his arms, feet dragging.
11 poison: road; handlers crack an egg, pour brandy, then the bottle turns to camera on "strychnine": skull label RAT POISON on "rat poison", a rat faints beside it.
12 analogy: chemist counter: gentleman takes one tiny drop in a cup, hair stands up, wide awake, jitters (coffee cup beside it, steaming); on "killed" a tombstone shadow/ the whole bottle tipping, he pushes it away.
13 payoff: rule board: car crossed out; bottle: empty tick box "NO RULE"; then Hicks propped on the podium by both handlers, gold medal on, fireworks of hats; Fred claps from the car.
14 cta: split of the two: Fred in the car left, Hicks with the bottle right, both shrug, camera glides between; end on both.
