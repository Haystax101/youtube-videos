# 060 His own country on a sea fort (Sealand): shot plan

True story, England 1967-68 (and today). Roy Bates, ex-army major and pirate-radio man, moves his family onto an empty WWII sea fort
(Roughs Tower: two huge concrete cylinder legs with a steel/concrete deck on top, about 7 miles off the Suffolk coast in the grey-green
North Sea) and declares it the Principality of Sealand: he is the prince, his wife the princess. Flag (invented design is fine but the real
Sealand flag is red top-left / black bottom-right split by a white diagonal: OK to use, it is not a brand), passports, stamps, coins.
1968: a boat comes to fix a navigation buoy; his son fires warning shots (into the air / over the water, never at people). Father and son go
to court in Essex; the judge throws it out because the fort is outside British waters (then 3 miles; fort at ~7). Britain later goes to 12
miles (1987); Sealand is still there. Today it sells lord/lady titles online.

CHARACTERS = FLAT Ricks characters (character arm flat). RULEBOOK.md (read it all) names episodes/051-own-goal-on-purpose as THE flat
template (clean head edges, slow arc, baked Blender sets via prototypes/blender-sets/): its goal.html is copied here as fort.html. 051 uses a
single shots.js; split it so fort.html imports ./shots_a.js then ./shots_b.js (as 058's bike.html does). For cast/person/kit patterns and
walkTo strides also see episodes/047-most-boring-basketball-game (court1950.js / court1950b.js). Rulebook section 6: sets as detailed as
Ricks Clips, reuse the 166-model pack (prototypes/ricks-look/assets.js A.loadModel; models/catalog.js) or Blender-baked sets where they fit. Cast: ROY (50s, strong jaw, short grey hair, navy
reefer jacket or army-style sweater), JOAN (his wife, 1960s headscarf/coat), MICHAEL (teenage son, 1960s jumper), a 1960s JUDGE in wig and
robes, barristers, a buoy-repair crew of 2 in oilskins on a small work boat, a court clerk, a modern person buying a title on a laptop.

PLACES: (1) the SEA FORT in the North Sea: two giant grey concrete cylinders rising from choppy water, a rusty deck on top with railings,
a crane/winch with a swinging seat (they were hoisted up by a rope chair: great visual), huts, an aerial mast, gulls; grey-blue sky
breaking to sun; the English coast a thin line on the horizon. (2) a 1960s pirate RADIO room (on a boat or a fort) with turntables, a big
microphone, an ON AIR lamp (no real station names). (3) a 1960s ESSEX COURTROOM (wood panels, judge's bench, dock). (4) a MAP/graphic
moment: a coastline with a 3-MILE line and the fort at 7 MILES, later a 12-MILE line sweeping out. (5) analogy: a suburban garden with a
treehouse just over the fence and annoyed parents. (6) today: a modern room, a laptop showing a "LORD OF SEALAND" certificate.

FIRST FRAME (rule: one person doing the strange thing, clear with sound off within a second): ROY on the fort's deck in the sea, planting a
flag pole and raising the Sealand flag as it unfurls in the wind, front three-quarter, the giant concrete legs and waves visible below/
behind, label "HIS OWN COUNTRY"; camera already moving (arc round him with the sea behind).

MOTION (hard target): tools/measure/measure.py counts a frame still when GLOBAL image motion < 3 px/frame, so EVERY hold needs a linear
camera move (tracking/arc/push; copy arcC from episodes/057-tennis-match-three-days/shots_b.js). Waves, gulls, flag flapping and rain help
but are not enough alone. Target under 25% still. No shakes near 8 Hz (a gentle sea bob of the boat is fine if slow, < 1 Hz); no whip cuts.
Camera rules: action at its word; faces front three-quarter; subjects 40-70 % of frame height; clean foreground; shots 1.2-2.5 s; caption
band (y 1250-1450) and label band (y 250-400) clear of faces. Pure functions of t; strides >= 0.4 s. BLUR FLIGHTS only at 2-3 place/time
changes (coast -> fort, fort -> court, -> today). Key every event to words with WT(beat,'word')/TB(beat) + fallbacks; timeline.json is a
Kokoro draft until the Chatterbox take lands (/tmp/cb060.log "voiced"), then re-time.

## Agent A: beats 0-6 (shots_a.js; module prototypes/ricks-look/sealand1967.js; also owns fort.html)
Build first: `seaFort(T)` (sea with animated waves, two concrete legs, deck with railings/huts/mast/crane + rope chair, flagpole + flag
cloth with userData.raise(k), gulls), `radioRoom(T)`, `sealandFlag(T)`, `workBoat(T)` (small boat that bobs, with a buoy), cast specs.
READY line: `// READY: seaFort radioRoom sealandFlag workBoat`. Register on X.P060.
- [0] hook: A1 frame 1 above; "his own country" the flag fully unfurls, Roy salutes; "courts" a quick gavel-on-block insert floating
  over the sea (or a judge's wig blowing away); "couldn't touch him" Roy grins, arms folded.
- [1]: A2 a globe/map with borders lighting up, soldiers marching, a parliament-like building (generic); "Can you?" a question mark.
- [2] (1967): A3 Roy in a 1960s radio room, headphones, ON AIR lamp, records spinning.
- [3]: A4 (flight) out over the grey sea to the fort: huge concrete legs, waves crashing, gulls; the deck empty.
- [4]: A5 the family hoisted up in the rope chair; Roy with a crown-like paper crown? (no: a plain sash "PRINCE ROY"); Joan in a sash "PRINCESS".
- [5]: A6 props pop on their words: flag, passport, stamp sheet, coins spinning on the deck.
- [6] (1968): A7 a small work boat at a buoy; Michael on the deck fires a starting-pistol-like shot upward (puff, no muzzle aimed at anyone);
  the crew duck and turn the boat away.
## Agent B: beats 7-13 (shots_b.js; module prototypes/ricks-look/sealand1967b.js)
Until A's READY line, stand-ins; then reuse (never edit A's files).
- [7]: B1 (flight) an Essex courtroom: Roy and Michael in the dock, barristers, the judge reading.
- [8] (*CASE THROWN OUT*): B2 the judge bangs the gavel, a file flies off the bench; Roy and Michael shake hands; the map graphic: fort
  outside a dashed line.
- [9]: B3 map graphic: coastline, "3 MILES" line, fort marker at "7 MILES", animated distance arrow.
- [10]: B4 the 12-mile line sweeps out past the fort; cut to the fort today (rusty, the flag still flying, a small helipad-like deck).
- [11]: B5 a suburban garden: a kid in a treehouse just over the fence holding a sign "MY RULES", parents with arms folded on the other side.
- [12]: B6 a modern person at a laptop clicks BUY; a certificate "LORD OF SEALAND" prints out; they put on a paper crown, grinning.
- [13] CTA: B7 Roy on the fort deck at sunset by the flag, turning to the lens, slow arc, hold to the end.
