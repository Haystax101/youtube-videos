# 056 The biggest prize Pepsi ever offered was a fighter jet: shot plan

Story (true, no Gary): 1996, the "Pepsi Stuff" points advert ends with a joke: a teenager lands a Harrier jump jet at school, "7,000,000
points". Points can be bought for 10 cents, so 21-year-old student JOHN LEONARD raises $700,000 from five investors and posts a cheque
($700,008.50 incl. $10 shipping). Pepsi refuses; he sues; in 1999 Judge Kimba Wood rules no reasonable person would take the jet as a real
offer; Pepsi re-airs the ad at 700,000,000 points.

CHARACTERS = 3D PEOPLE (character arm model3d): use prototypes/ricks-look/people3d.js as a drop-in cast over sticky specs (read its header:
P3.load, P3.person, and the REQUIRED P3.steady(CAST, t, shotStart, ...)/P3.settle(CAST) wrap and window.QA `miss` field; see
prototypes/people3d-test/people.html renderShot for the exact pattern, and tools/check_steady.cjs). Models are generic modern people from
models/people (Rocketbox: business, students, casual, a judge-like business suit, a pilot): generic, NOT likenesses. JOHN: young man,
casual 90s look (t-shirt/jeans, backpack); the TEEN in the advert: younger casual; INVESTORS: business people; a PEPSI EXEC: suit; JUDGE:
an older person in a suit behind a bench (robe not required); lawyers; a postman.

Brands: say "Pepsi" in narration (fact), but draw an invented-looking blue cola can/logo (blue can, red-white-blue circle, the word
"POINTS"), no real Pepsi logo artwork. The jet: a grey Harrier-style VTOL jump jet (check models/catalog.js for a jet/harrier/fighter
model via A.loadModel; else build a stylised one: hovering with downward nozzle glow and heat shimmer).

Places: (1) a sunny 1996 SUBURBAN HIGH SCHOOL front (brick school, bike rack, flagpole, students, a school bus): the advert's jet landing
(papers blowing, a teacher's toupee flying is in the real ad: skip it). (2) John's student BEDROOM/DORM (90s TV with the advert playing as
a screen texture, catalogue booklet with small print, calculator, posters). (3) a POST OFFICE counter / mailbox. (4) PEPSI HQ office (glass
tower, exec opening the envelope). (5) a COURTROOM (judge's bench, gavel, lawyers' tables). (6) an analogy shot: a kid at a breakfast table
with a cereal box with a cartoon tiger, the tiger never arriving (invented mascot, NOT a real brand's tiger). (7) a TV screen showing the
re-aired ad with "700,000,000 POINTS".

FIRST FRAME (rule: one person doing the strange thing, subject clear with sound off within a second): JOHN, close and front three-quarter,
holding up a giant cheque "$700,008.50" toward a hovering grey fighter jet whose downdraft blows his hair, label "7,000,000 POINTS" above;
the jet already descending in frame 1 (action in the first 0.5 s).

BLUR FLIGHTS (george approved 28 Dec: "looks really good, not dizzying, if careful"): use 2-3 motion-blurred camera flights (~0.6 s each)
ONLY where the story changes place (e.g. school -> John's room, post office -> Pepsi HQ, HQ -> courtroom), then hold on the action. Code:
prototypes/ricks-look/flights.js (flightPath, rideAlong) and the example prototypes/blur-flights/flights.js; record transitions
blur_flights. Everywhere else, smooth glides and crossfades as usual. No whips.

Look: Ricks look, BRIGHT 90s colours, busy but clean. No music (effects and ambience only). Page: jet.html (from 046; imports ./shots_a.js then
./shots_b.js). timeline.json is a Kokoro DRAFT; Chatterbox overwrites it in ~20-30 min: key EVERY event to words with WT(beat,'word')/TB(beat)
with fallbacks.

MOTION target under 40 % near-still frames (046 was 40 %): in every shot something crosses the frame (the jet hovering and drifting, papers
blowing, people walking, the camera tracking/orbiting, digits counting on the calculator, the envelope flying). No wobble, no camera kicks.
Camera rules: action at its word; faces front three-quarter; subjects 40-70 % of frame height; clean foreground; shots 1.2-2.5 s; caption band
(y 1250-1450 of 1920) and top label band (y 250-400) clear of faces. Pure functions of t. Contact gate (feet on floors, seated people in
seats, window.QA.inside for the cheque in the envelope etc.); run tools/check_contact.cjs, tools/check_overlap.cjs and tools/check_steady.cjs.

## Agent A: beats 0-5 (shots_a.js; module prototypes/ricks-look/pepsi1996.js)
Build first in pepsi1996.js: `school1996(T)`, `dorm1996(T)` (TV with a CanvasTexture screen fn), `jumpJet(T)` (with .userData.set({hover,
nozzle})), `colaCan(T)`, `cheque(T,{amount})`, `catalogue(T)` (small print page), `calculator(T)` (digits), cast specs for john, teen, investor,
exec, judge, lawyer, postman (sticky specs + P3 model names), HOOK_CAM/hookStage. Put `// READY: school1996 dorm1996 jumpJet colaCan cheque
catalogue calculator` at the top. Register on X.P056.
- [0] hook: A1 frame 1 as above; on "One student actually did" push to John's grin, the cheque flapping; "had the money" a briefcase/stack.
- [1] (1996): A2 (flight from the school to the dorm or open on the dorm) the TV advert: a teen with a cola, T-shirt and sunglasses icons
  popping with points prices (no specific numbers needed).
- [2]: A3 inside the advert: the jet lands outside a school, students' papers blowing; "SEVEN MILLION POINTS" caption on the TV.
- [3]: A4 John on his bed watching, leans in, grabs the catalogue; reads (magnified small print).
- [4] (*10 CENTS*): A5 the small print zooms up: "Extra points: 10 cents each" highlighted.
- [5] (*$700,000*): A6 the calculator: 7,000,000 x 0.10 = 700,000, digits rolling; A7 a split with the jet price tag "$ TENS OF MILLIONS".
## Agent B: beats 6-12 (shots_b.js; module prototypes/ricks-look/pepsi1996b.js)
Until A's READY line, stand-ins; then reuse via X.P056 / imports (never edit A's files).
- [6]: B1 John shaking hands with five investors around a table, money stacks; B2 the post office: John slides a fat envelope across,
  the cheque visible, "+ $10 SHIPPING" sticker; flight with the envelope to Pepsi HQ.
- [7] (*NO*): B3 Pepsi HQ: an exec opens the envelope, laughs, stamps RETURNED, slides it back; B4 John reading the rejection, determined;
  flight to the courtroom.
- [8]: B5 courtroom wide: John and lawyer at one table, Pepsi's lawyers at the other, the judge's bench, a big "?".
- [9]: B6 the judge reads; a TV on a cart replays the advert; B7 gavel bangs on "joke"; the word JOKE stamps on screen.
- [10]: B8 breakfast table: a kid staring at a cereal box with a cartoon tiger, glancing at the front door; nobody comes.
- [11] (*700,000,000*): B9 a TV showing the re-aired advert, the price ticking up from 7,000,000 to 700,000,000.
- [12] CTA: B10 John outside the courthouse looking up at a jet flying past overhead, then turning to the lens with a shrug. Hold to the end.
