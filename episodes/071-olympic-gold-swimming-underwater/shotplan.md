# 071 He won Olympic gold swimming underwater for half the race: shot plan

True story. In the 1980s backstrokers found that a long underwater dolphin kick was faster than swimming on the surface (no surface waves to
push through). The American David Berkoff kicked under for most of a length: the "Berkoff Blastoff". At the 1988 Seoul Olympics he broke the
world record in the heats (54.51). Japan's Daichi Suzuki had trained the same trick for years. In the final both vanished underwater; Suzuki
came up after about 30 m, Berkoff later; down the last length Suzuki reached for the wall and touched first (55.05). Right after the Games a
new rule made backstrokers surface within 10 m, later 15 m. Suzuki later became the first head of Japan's national Sports Agency.

CHARACTERS = FLAT Ricks characters (`flat_only`: 1988 swim caps, goggles, trunks, tracksuits, a poolside crowd). STUDIO FINISH (rule from
070 on, check FAILs without it): template `episodes/067-struck-by-lightning-seven-times/storm.html` with its shots.js pattern; how-to "Studio
finish" and "Scene light" in prototypes/ricks-look/README.md (makeStudio from prototypes/ricks-look/studio.js, rich faces from face2.js,
castLight, LOOK kinds of light: an indoor pool is `stage`/`room`-like: bright overhead light, glossy wet tiles as the `mirror` floor, steam
haze kept low). Split shots into shots_a.js / shots_b.js like 061 (page imports ./shots_a.js then ./shots_b.js). `python3 tools/check_rules.py
EP` must report 0 broken.

Cast: SUZUKI (Japan, 21, red-and-white cap, goggles, red trunks), BERKOFF (USA, tall, navy cap and trunks, big grin), other finalists (Soviet
swimmer in red cap etc.), a COACH on deck (furious, track suit, stopwatch; says "Get back on top of the water!"), a TV COMMENTATOR in a booth
with a big 1980s headset (frantic; says "Where have they gone?"), officials in white, a big crowd of flags in the stands (invented flags only if
not national; national flags of Japan/USA are fine), a modern race walker for the analogy, Suzuki older in a suit at a podium for the payoff.

PLACES: (1) a big 1988 OLYMPIC INDOOR POOL: 8 lanes with lane ropes (solid floats, not alpha), starting blocks, backstroke flags strung over
the pool at 5 m, a big results board (live text: names, lane, times, WR), tiered stands with crowd, TV camera platforms, a 15 m / 10 m marker
on the lane rope for later. Water surface: animated, with surface waves and caustics, and an UNDERWATER view (blue, light shafts, bubbles,
the lane line on the pool floor). (2) the commentator's booth. (3) a diagram moment: side view of a swimmer on the surface pushing a bow wave
vs a swimmer gliding below calm water (labels "WAVES" / "NO WAVES"). (4) a rule board/FINA-style rulebook (invented, no real logo) with
"SURFACE BY 10 METRES" stamped, then 15. (5) analogy: a race-walking track, a walker breaking into a sprint, a judge with a "?" paddle.
(6) payoff: Tokyo office/press room with Suzuki older in a suit at a podium with microphones, Japanese flag.

FIRST FRAME (rule: ONE person doing the strange thing, clear with the sound off): underwater, SUZUKI on his back gliding and dolphin kicking
just under the surface toward the camera, bubbles streaming, light shafts, the other lanes' swimmers' arms splashing ON the surface above him;
label "UNDERWATER". Camera tracking backward with him. On "nearly half the race" a lane-length bar fills to the halfway mark. On "the man he
beat" pan across to BERKOFF in the next lane, also underwater, grinning.

MOTION (hard target): quiet time under 20% (FAIL over 30%). EVERY hold has a linear camera move (arcC from episodes/057-tennis-match-three-days/
shots_b.js) AND something moving (water, swimmers, crowd, flags). No shakes near 8 Hz; no whip cuts. Faces front three-quarter; subjects
40-70% of frame height; shots 1.2-2.5 s; caption band y 1250-1450 and label band y 250-400 clear of faces. Every pose, camera and water
animation a pure function of t (frames render out of order). Hands that hold things must reach them. No thin alpha-tested textures; no noisy
textures on big near-camera objects (shimmer). Reset per-frame state (setTalk, seat, rotations) at the start of every act so frames don't
depend on render order. Coach and commentator speak with moving mouths from EP/mouth.json. Key events to words with WT/TB + fallbacks.

## Agent A: beats 0-5 (shots_a.js; module prototypes/ricks-look/seoul1988.js; owns pool.html)
Build: the pool (surface + underwater), lane ropes, blocks, flags, results board `board(rows)`, stands with crowd, swimmer cast with swim
poses (backstroke arms, underwater dolphin kick, push-off, wall reach), coach. READY line `// READY: pool board swimmers crowd cast1988`;
register on X.P071.
- [0] hook as above. [1] rule: a swimmer doing normal backstroke on the surface, arms windmilling, a big "ON TOP" arrow.
- [2] (1980s): side diagram: surface swimmer vs underwater kicker; the underwater one pulls ahead. [3] Berkoff pushes off, kicks under for
  most of a length; a "BERKOFF BLASTOFF" banner in the crowd. [4] (1988): results board "WR 54.51"; crowd jumps; the coach on deck yells
  his line. [5] Suzuki training alone in an empty pool at dawn, kicking under, stopwatch.
## Agent B: beats 6-12 (shots_b.js; module prototypes/ricks-look/seoul1988b.js)
Until A's READY line, stand-ins; then reuse A's pool and cast (never edit A's files).
- [6] the final: 8 swimmers in the water, start signal, they vanish under; the surface goes calm; Suzuki surfaces at 30 m, Berkoff later;
  the commentator's line in the booth. [7] the last length side by side, Suzuki reaches, fingertips touch the wall first; board flashes
  1 SUZUKI 55.05; Suzuki punches the water. [8] "You see,": the diagram again, waves on top vs calm below. [9] (10 METRES): rulebook stamp
  "SURFACE BY 10 METRES"; a marker on the lane rope at 10 m, later slides to 15 m. [10] analogy: race walker breaks into a sprint, judge
  confused. [11] payoff: older Suzuki in a suit at a podium with microphones. [12] CTA: Suzuki floating on his back in the empty pool, cap
  off, turns his head to the lens, slow arc to the end.
