// READY: field scoreboard scoreAt football helmet16 megaphone contract16 watch16 office16 frat16 depot16 campus16 cast specs (ep 074, agent A)
// gridiron1916.js: ep 074 "This football team lost 222-0, and it wasn't even a real team" (Cumberland v Georgia Tech, 7 Oct 1916), part A.
// Studio-finish sets for the 072-style page (episodes/074-lost-football-game-222-0/game.html): plain MeshStandard paint that studio.js lays
// scanned surfaces over (userData.classes), canvas text, bevelled shapes (interiors.js makeKit). 1 unit = 1 m, y up, ground y = 0.
// Every update / set() is a pure function of its arguments (frames render out of order). NO real logos: Tech wears old gold with an
// invented plain white "T"; Cumberland a mismatched maroon / grey / navy jumble; boards say plain words only.
//
//   import * as G16 from '../../prototypes/ricks-look/gridiron1916.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoors, marks, update(t, s), classes, mirror, skipTone, wind, bg, floorY }) ----
//   await G16.field(X)   OUTDOOR, LOOK 'field16' (warm October afternoon): a 1916 football field. Long axis x, midfield x = 0.
//     GOAL LINES x = +-G16.GL (45.72), end lines x = +-55, SIDELINES z = +-G16.SL (24.38). Chalk lines every 5 yards (G16.YD5 = 4.572 m)
//     across the width, sidelines, end lines. H goal posts ON each goal line: uprights z = +-2.82, crossbar y 3.05, tops y 7.3.
//     Main wooden bleachers along -z (front rail z -29.6, 14 rows rising to y 7.2 at z -43, x -42..42) packed with a 1916 card crowd
//     (fedoras, boaters, flat caps, cloches) and pennants; a lower bleacher along +z (z 30.5..36, x -30..30) for reverse shots.
//     THE SCOREBOARD stands on legs in front of the main bleachers: marks.board (face centre, set-local; faces +z; face 5.6 x 4.0, bottom y 4.3, on tall legs).
//       It is G.userData.board (the scoreboard() API below); a scorekeeper's platform at its right (marks.boy, platform top y 4.15) with a ladder.
//     Benches on the -z sideline (face +z, seat y 0.46): marks.techBench (x -6, z -26.4, 6 m long), marks.cumbBench (x 16, z -26.4).
//     marks.heisman (x -2.2, z -25.4: Heisman's spot in front of the Tech bench, faces +z), marks.bucket, marks.helmets (a pile on the Cumberland bench).
//     Dirt: worn goal mouths and a worn middle. Trees, a fence and red-brick campus buildings beyond the ends.
//     update(t, s): s.crowd = { cheer 0..1, hush 0..1, stand 0..1 } or fn(t); s.board = board state or fn(t) (see scoreboard.set);
//       pennants wave. Set G.userData.cam = the page camera once (the shots file does it): crowd cards face it and hide within 3.5 m.
//   await G16.office16(X)  INDOOR, LOOK 'office16': the Cumberland dean's office. Room x -4..4, z -3.5..3 (camera side +z open), h 3.4.
//     Window in the +x wall (centre z -0.6, y 1.75, 1.6 x 1.5): sun rakes in toward -x. Desk: marks.desk (top centre, y 0.78; 1.8 x 0.86,
//     long axis x), marks.dean (stands behind it, faces +z), marks.chair. THE FOOTBALL CUPBOARD on the back wall at the left
//     (marks.cupboard = floor centre in front of it; glass doors, footballs, helmets, a cup, a pennant): G.userData.cupboard({ doors: 0 open ..
//     1 shut, lock: 0..1 (chain and padlock drop on), sign: 0..1 (a NO FOOTBALL card swings on) }). marks.lockAt (the padlock point, world-free).
//     Bookcases, grandfather clock, team photo, rug, radiator, banker's lamp, inkwell, telephone, OCT 1916 calendar.
//   await G16.frat16(X)    INDOOR, LOOK 'frat16': a fraternity den. Room x -4.5..4.5, z -3.6..3, h 3.2. DOOR in the back wall at x -2.6
//     (opens into the room toward +z): G.userData.door(k 0..1). Sofa centre-back (marks.sofa[0..2] = seat spots, seat y 0.46, face +z),
//     armchair right (marks.arm, seat y 0.45, faces -x+z), fireplace on the right wall, pennants, bookcase, gramophone, a crate of leather
//     helmets by the door (marks.crate; helmets at crate top), marks.door (just inside the doorway), window in the -x wall.
//   await G16.depot16(X)   OUTDOOR, LOOK 'depot16': a small-town 1916 platform along x (planks, top y 0.9, edge z 0), rails at z -1.8,
//     a wooden depot with a LEBANON board at z 6..11, lamp posts, benches, trunks. The train (model steam_loco + train_carriage, CC BY;
//     procedural fallback) stands at the platform: carriage door marks.door (step top, world-free set-local; the door faces +z),
//     marks.board (sign), marks.walk0 / walk1 (a walk along the platform to the door). G.userData.chimney (set-local point for steam).
//     update(t, s): s.train = x of the loco nose (default 18; the carriage door follows: G.userData.doorAt(x)).
//   await G16.campus16(X)  OUTDOOR, LOOK 'campus16': Cumberland College: a red-brick hall with a white portico and cupola (z -14),
//     a lawn, a path, oaks, benches, a sign board CUMBERLAND COLLEGE / LEBANON, TENNESSEE (marks.sign), a little practice field to the +x
//     with one goal post left (G.userData.post(k): k 0 standing .. 1 gone: the groundsman carries it; marks.post), marks.walk0 / walk1.
// ---- PROPS (Groups; X.addProp them) ----
//   G16.scoreboard(T)  the hand-turned board (also inside field()). Face 5.6 x 4.0 (faces +z, origin at the face centre). Rows: TECH and
//     CUMBERLAND, 3 hanging number plates each, QUARTER 1-4 pegs. userData.set({ tech, cumb, from: [tech0, cumb0] | null, k 0..1, quarter })
//     every digit that differs between from and to swings down on its hook (k 0 = still showing `from`, 1 = done, ones digit first).
//   G16.scoreAt(track, t, flip = 0.28)  track = [[time, tech, cumb], ...] (time order) -> { tech, cumb, from, k } for board.set.
//   await G16.football(X)  1916 leather ball (model american_football scaled to 0.3 m, CC0; fallback lathe). Long axis x (rugby.js carry fits).
//   G16.helmet16(T)    a loose leather helmet (origin at the crown centre bottom, opening -y, front +z, 0.26 wide).
//   G16.megaphone(T)   a tin megaphone: mouthpiece at the origin, bell along +z (0.55 long), grip at userData.grip.
//   G16.contract16(T)  the agreement sheet (0.42 x 0.56, lies flat, top edge -z): userData.set({ hi 0..1 (yellow sweep under $3,000), circle 0..1 (red ring) })
//   G16.watch16(T)     a big referee's pocket watch (r 0.06, face +z): userData.set({ min (minutes shown, 15 -> 12), t })
//   G16.post16(T)      one loose white goal-post upright (3.6 m, origin at the middle, along y) for the groundsman.
//   G16.book(T, col)   a law book (0.24 x 0.05 x 0.17, origin at its centre).   G16.pennant(T, text, col)  (BP.pennant with text)
// ---- CAST (specs; rugby.js players: RB.person(spec, { num, prop })) ----
//   G16.playerSpec(i, o)  i 0: THE CUMBERLAND PLAYER (skinny, terrified, maroon jumper, a too-big leather helmet: G16.bigHelmet(c) after
//     RB.person), i 1..9 the rest of the scratch side (mismatched jumpers, some bare-headed, one with spectacles). G16.techSpec(i) big gold
//     Tech players (pass { num: 'T' }), G16.refSpec() (white shirt and trousers, black tie, whistle, white flat cap),
//   plain makeSticky specs: G16.allenSpec() (George Allen: maroon sweater, baseball cap: call BP.capBill(T, c, { color }) after),
//     G16.allenKitSpec() (Allen in kit for RB.person), G16.heismanSpec() (stern, grey flat cap, long dark overcoat, tie),
//     G16.deanSpec(), G16.studentSpec(i) (fraternity sweaters / law-student suits, i 0..7), G16.groundsmanSpec(), G16.boySpec() (scorekeeper).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as BP from './ballpark1938.js';

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noCheck = (o) => mark(o, { noCheck: true });
const keep = (o) => mark(o, { keep: true });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
const serif = (px, w = 700) => `${w} ${px}px Georgia, "Times New Roman", serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.7, ...o.m });
function txt(x, s, px, X, Y, fill, o = {}) { x.font = o.font || font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y, o.max); } x.fillStyle = fill; x.fillText(s, X, Y, o.max); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [0, ry, 0], ...o });
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
export const GL = 45.72, SL = 24.38, YD5 = 4.572, EL = 55;
export const GOLD = '#dca42a', MAROON = '#7e1f30', LEATHER = '#6e4426';

// ============================================================ textures
function grassTex(T, seed = 5) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed);
  // two mown bands (one 5-yard stripe each) across u, darker / lighter
  for (const [u0, c] of [[0, '#5f8a3c'], [0.5, '#6e9a44']]) { x.fillStyle = c; x.fillRect(u0 * w, 0, w / 2, h); }
  for (let i = 0; i < 26000; i++) { const px = r() * w, py = r() * h, l = 3 + r() * 9, a = -0.4 + r() * 0.8, v = r(); x.strokeStyle = v < 0.45 ? `rgba(40,70,24,${0.18 + r() * 0.2})` : v < 0.9 ? `rgba(150,190,90,${0.12 + r() * 0.18})` : `rgba(170,150,80,${0.2 + r() * 0.2})`;
    x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a) * l, py - Math.cos(a) * l); x.stroke(); hx.strokeStyle = v < 0.45 ? '#5a5a5a' : '#a8a8a8'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.sin(a) * l, py - Math.cos(a) * l); hx.stroke(); }
  for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(120,110,60,.16)'); g.addColorStop(1, 'rgba(120,110,60,0)'); x.save(); x.translate(r() * w, r() * h); x.scale(40 + r() * 90, 30 + r() * 60); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } }, { strength: 1.6 }); }
function dirtTex(T, seed = 7) { return canvasTex(T, 512, 512, (x, w, h) => { const r = K.rng(seed); const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(150,112,72,.95)'); g.addColorStop(0.55, 'rgba(150,115,76,.7)'); g.addColorStop(1, 'rgba(150,115,76,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 3000; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * 0.48; x.fillStyle = r() < 0.5 ? `rgba(90,64,40,${0.25 * r()})` : `rgba(200,170,120,${0.25 * r()})`; x.fillRect(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 2 + r() * 4, 2 + r() * 3); }
  for (let i = 0; i < 260; i++) { const a = r() * TAU, d = (0.35 + r() * 0.2) * w; x.strokeStyle = `rgba(70,110,40,${0.4 * r()})`; x.lineWidth = 2; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d); x.lineTo(w / 2 + Math.cos(a) * d + 3, h / 2 + Math.sin(a) * d - 8); x.stroke(); } }); }
function planksTex(T, base = '#a8784a', seed = 3, n = 8) { return K.planks(T, { base, n, seed, nails: true, vary: 0.16 }); }
function brickTex(T, base = '#9a4a34', seed = 9) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#c8b8a0'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 96; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const ox = (j % 2) * bw / 2 + i * bw; x.fillStyle = K.jitter(base, 0.86 + r() * 0.26, (r() - 0.5) * 8); x.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#a8a8a8'; hx.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6);
    for (let q = 0; q < 6; q++) { x.fillStyle = `rgba(0,0,0,${0.08 * r()})`; x.fillRect(ox + 3 + r() * (bw - 12), j * bh + 3 + r() * (bh - 10), 4 + r() * 8, 3); } } }, { strength: 1.4 }); }
function wallpaperTex(T, base = '#5e7a5a', seed = 4) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = K.shade(base, 1.14); for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 26, 0, 12, h);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = K.shade(base, 0.82); x.beginPath(); x.ellipse(i * 64 + 32, j * 64 + (i % 2) * 32, 7, 11, 0, 0, TAU); x.fill(); }
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(0,0,0,${0.04 * r()})`; x.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.6 }); }

// ============================================================ the scoreboard
const DIG = new WeakMap();
function digitTex(T, d) { let m = DIG.get(T); if (!m) DIG.set(T, (m = {})); return (m[d] ??= canvasTex(T, 192, 256, (x, w, h) => { x.fillStyle = '#e4dabf'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(80,60,30,.12)'; for (let i = 0; i < 60; i++) x.fillRect(Math.random() * w, Math.random() * h, 6, 2);
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#3a2a1a'; x.beginPath(); x.arc(w / 2, 16, 6, 0, TAU); x.fill();
  if (d !== ' ') { x.font = `900 230px Georgia, "Times New Roman", serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#0e0a08'; x.strokeStyle = '#0e0a08'; x.lineWidth = 14; x.strokeText(String(d), w / 2, h / 2 + 16); x.fillText(String(d), w / 2, h / 2 + 16); } })); }
const digits3 = (n) => { const s = String(Math.max(0, Math.round(n))).padStart(3, ' ').slice(-3); return s.split(''); };
export function scoreboard(T) { const g = new T.Group(); g.name = 'scoreboard'; const k = makeKit(T, g), FW = 5.6, FH = 4.0;
  const face = canvasTex(T, 1120, 800, (x, w, h) => { x.fillStyle = '#24402e'; x.fillRect(0, 0, w, h); const r = K.rng(16); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, i * h / 9, w, 3); } for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,255,255,${0.03 * r()})`; x.fillRect(r() * w, r() * h, 8, 2); }
    x.strokeStyle = '#e8dfc4'; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28);
    txt(x, 'QUARTER', 46, 210, 78, '#e8dfc4', { font: serif(46) }); for (let i = 0; i < 4; i++) txt(x, String(i + 1), 46, 420 + i * 70, 78, '#e8dfc4', { font: serif(46) });
    txt(x, 'TECH', 104, 250, 300, '#f4ecd4', { font: serif(104) }); txt(x, 'CUMB.', 104, 250, 590, '#f4ecd4', { font: serif(104) });
    x.fillStyle = '#e8dfc4'; x.fillRect(40, 440, w - 80, 5); });
  const FM = new T.MeshStandardMaterial({ map: face, roughness: 0.85 }); const frame = std(T, '#5a3e26', { roughness: 0.75 }), post = std(T, '#6a4a2e', { roughness: 0.8 }), plate = std(T, '#2c2218', { roughness: 0.8 });
  plane(k, T, FW, FH, FM, 0, 0, 0.001);
  k.box(FW + 0.3, 0.18, 0.2, frame, 0, FH / 2 + 0.05, 0, { r: 0.02 }); k.box(FW + 0.3, 0.18, 0.2, frame, 0, -FH / 2 - 0.05, 0, { r: 0.02 }); for (const s of [-1, 1]) k.box(0.18, FH + 0.3, 0.2, frame, s * (FW / 2 + 0.06), 0, 0, { r: 0.02 });
  k.box(FW + 0.5, 0.12, 0.5, frame, 0, FH / 2 + 0.2, 0.1, { r: 0.02 }); k.box(FW, FH, 0.08, plate, 0, 0, -0.06, { r: 0 });
  // quarter pegs: a small white disc hangs under the quarter number
  const pegM = std(T, '#f2ecd8', { roughness: 0.6 }); const pegs = [0, 1, 2, 3].map(i => { const m = k.cyl(0.07, 0.07, 0.03, pegM, (420 + i * 70) / 1120 * FW - FW / 2, FH / 2 - 125 / 800 * FH, 0.03, { rot: [PI / 2, 0, 0], seg: 16 }); return m; });
  // number plates: 3 per row, hung on hooks; each slot has a static plate and a flap that swings down from above
  const PW = 0.86, PH = 1.15, SX = [0.62, 1.58, 2.54].map(v => v - 0.25), ROWY = [FH / 2 - 300 / 800 * FH, FH / 2 - 590 / 800 * FH];
  const slots = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const sg = k.group(SX[i], ROWY[r] + PH / 2, 0.02); keep(sg);
    const mk = () => { const m = new T.Mesh(new T.PlaneGeometry(PW, PH).translate(0, -PH / 2, 0), new T.MeshStandardMaterial({ map: digitTex(T, ' '), roughness: 0.7 })); m.userData.noInk = true; return m; };
    const base = mk(); sg.add(base); const hinge = new T.Group(); hinge.position.z = 0.012; sg.add(hinge); const flap = mk(); hinge.add(flap);
    const back = new T.Mesh(new T.PlaneGeometry(PW, PH).translate(0, -PH / 2, 0), std(T, '#3a2a1a', { side: T.BackSide })); hinge.add(back);
    k.cyl(0.03, 0.03, 0.06, std(T, '#2a2a2a', { metalness: 0.6, roughness: 0.4 }), 0, 0, 0.04, { p: sg, rot: [PI / 2, 0, 0], seg: 8 });
    slots.push({ base, hinge, flap, back }); }
  mark(g, { noCheck: true });
  let key = ''; const setTex = (m, d) => { const t = digitTex(T, d); if (m.material.map !== t) { m.material.map = t; m.material.needsUpdate = true; } };
  g.userData.set = (q = {}) => { const tech = q.tech ?? 0, cumb = q.cumb ?? 0, from = q.from || [tech, cumb], kk = clamp(q.k ?? 1), qt = q.quarter ?? 1;
    pegs.forEach((p, i) => { p.visible = i + 1 === Math.round(qt); });
    const to = [...digits3(tech), ...digits3(cumb)], fr = [...digits3(from[0]), ...digits3(from[1])];
    slots.forEach((s, j) => { const order = 2 - (j % 3), kd = clamp(kk * 1.5 - order * 0.25), changed = to[j] !== fr[j];
      if (!changed || kd >= 1) { setTex(s.base, to[j]); s.hinge.visible = false; return; }
      setTex(s.base, fr[j]); setTex(s.flap, to[j]); s.hinge.visible = kd > 0.001; const e = kd < 0.7 ? ease(0, 0.7, kd) : 1 + 0.08 * Math.sin((kd - 0.7) / 0.3 * PI * 2) * (1 - (kd - 0.7) / 0.3);
      s.hinge.rotation.x = -(1 - e) * PI * 0.96; }); };
  g.userData.set({}); g.userData.W = FW; g.userData.H = FH; return g; }
export function scoreAt(track, t, flip = 0.28) { let i = -1; for (let j = 0; j < track.length; j++) if (t >= track[j][0]) i = j;
  if (i < 0) return { tech: track[0][1], cumb: track[0][2], from: null, k: 1 };
  const [t0, a, b] = track[i], prev = track[i - 1]; const k = clamp((t - t0) / flip); return { tech: a, cumb: b, from: prev ? [prev[1], prev[2]] : null, k, quarter: track[i][3] ?? (prev && prev[3]) ?? 1 }; }

// ============================================================ props
export async function football(X) { const T = X.THREE; let m = X.A ? await X.A.loadModel('american_football', { fallback: false }).catch(() => null) : null; const g = new T.Group(); g.name = 'football16';
  if (m) { const b = new T.Box3().setFromObject(m), s = 0.3 / (b.max.x - b.min.x), c = b.getCenter(new T.Vector3()); m.scale.multiplyScalar(s); m.position.sub(c.multiplyScalar(s)); m.rotation.y = PI; g.add(m); }
  else { const k = makeKit(T, g); const pts = []; for (let i = 0; i <= 16; i++) { const a = -PI / 2 + i / 16 * PI; pts.push([Math.cos(a) * 0.092, Math.sin(a) * 0.15]); } const l = k.lathe(pts, std(T, '#8a4e26', { roughness: 0.55 }), 0, 0, 0, { seg: 20 }); l.rotation.z = PI / 2;
    for (let i = 0; i < 6; i++) k.box(0.006, 0.004, 0.04, std(T, '#f4ecd8'), -0.05 + i * 0.02, 0.092, 0, { r: 0 }); k.box(0.12, 0.004, 0.008, std(T, '#f4ecd8'), 0, 0.092, 0, { r: 0 }); }
  g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return noCheck(g); }
export function helmet16(T) { const g = new T.Group(); g.name = 'helmet16'; const k = makeKit(T, g), lea = std(T, LEATHER, { roughness: 0.5 }), dk = std(T, '#4a2c16', { roughness: 0.6 });
  const dome = k.mesh(new T.SphereGeometry(0.135, 20, 12, 0, TAU, 0, PI / 2), lea, 0, 0, 0, { ink: 'none' }); dome.scale.set(1, 1.05, 1.1);
  for (let i = 0; i < 4; i++) { const m = k.mesh(new T.TorusGeometry(0.135, 0.006, 4, 24, PI), dk, 0, 0, 0, { ink: 'none', rot: [0, i * PI / 4, 0] }); m.scale.set(1, 1.05, 1.1); }
  for (const s of [-1, 1]) { k.box(0.03, 0.12, 0.1, lea, s * 0.13, -0.05, 0.0, { r: 0.02 }); k.box(0.01, 0.12, 0.01, dk, s * 0.11, -0.15, 0.04, { r: 0.004 }); }
  k.box(0.2, 0.02, 0.03, dk, 0, -0.01, 0.135, { r: 0.008 }); return noCheck(g); }
export function megaphone(T) { const g = new T.Group(); g.name = 'megaphone16'; const k = makeKit(T, g), tin = std(T, '#c8b27a', { roughness: 0.35, metalness: 0.5 }), band = std(T, MAROON, { roughness: 0.5 });
  const m = k.cyl(0.03, 0.14, 0.55, tin, 0, 0, 0.3, { rot: [PI / 2, 0, 0], seg: 22, open: true }); m.material.side = T.DoubleSide; k.cyl(0.143, 0.143, 0.04, band, 0, 0, 0.56, { rot: [PI / 2, 0, 0], seg: 22, open: true });
  k.cyl(0.032, 0.032, 0.06, std(T, '#2a2a2a'), 0, 0, 0.02, { rot: [PI / 2, 0, 0], seg: 12 }); k.box(0.02, 0.1, 0.03, std(T, '#3a2a1a'), 0, -0.07, 0.2, { r: 0.008 });
  g.userData.grip = new T.Vector3(0, -0.11, 0.2); return noCheck(g); }
export function contract16(T) { const g = new T.Group(); g.name = 'contract16'; const W = 0.42, H = 0.56;
  const tex = canvasTex(T, 840, 1120, (x, w, h) => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, w, h); const r = K.rng(31); for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(120,90,40,${0.04 * r()})`; x.fillRect(r() * w, r() * h, 3, 3); }
    x.strokeStyle = '#7a5a30'; x.lineWidth = 5; x.strokeRect(26, 26, w - 52, h - 52);
    txt(x, 'AGREEMENT', 70, w / 2, 100, '#2a1e14', { font: serif(70, 800) });
    txt(x, 'CUMBERLAND COLLEGE', 44, w / 2, 190, '#2a1e14', { font: serif(44) }); txt(x, 'and', 30, w / 2, 236, '#5a4a3a', { font: serif(30, 400) }); txt(x, 'GEORGIA TECH', 64, w / 2, 296, '#8a1e1e', { font: serif(64, 800) });
    txt(x, 'agree to play a game of foot ball', 32, w / 2, 372, '#2a1e14', { font: serif(32, 400) }); txt(x, 'at Atlanta, October 7, 1916.', 32, w / 2, 414, '#2a1e14', { font: serif(32, 400) });
    x.fillStyle = 'rgba(60,44,30,.35)'; for (let i = 0; i < 5; i++) x.fillRect(90, 470 + i * 34, w - 180 - (i % 2) * 90, 7);
    txt(x, 'A side that does not play', 32, w / 2, 668, '#2a1e14', { font: serif(32, 400) }); txt(x, 'shall pay the other', 32, w / 2, 708, '#2a1e14', { font: serif(32, 400) });
    txt(x, '$3,000', 150, w / 2, 830, '#a01818', { font: serif(150, 800) });
    x.fillStyle = '#2a1e14'; x.fillRect(90, 1010, 250, 3); x.fillRect(w - 340, 1010, 250, 3); x.strokeStyle = '#2a2a6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(110, 995); x.bezierCurveTo(150, 960, 180, 1010, 220, 980); x.bezierCurveTo(250, 960, 270, 1000, 320, 985); x.stroke();
    x.beginPath(); x.moveTo(w - 320, 995); x.bezierCurveTo(w - 290, 965, w - 250, 1005, w - 210, 975); x.bezierCurveTo(w - 180, 960, w - 150, 1000, w - 110, 985); x.stroke(); });
  const sheet = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 })); sheet.position.y = 0.001; g.add(sheet);
  const hiM = new T.MeshBasicMaterial({ color: '#ffe23a', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); const hi = new T.Mesh(new T.PlaneGeometry(1, 0.05).rotateX(-PI / 2), hiM); hi.position.set(0, 0.0016, (830 / 1120 - 0.5) * H + 0.032); g.add(hi);
  const ringT = canvasTex(T, 512, 256, (x, w, h) => { x.strokeStyle = '#d81e1e'; x.lineWidth = 14; x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 - 14, h / 2 - 14, -0.05, 0, TAU); x.stroke(); });
  const ring = new T.Mesh(new T.PlaneGeometry(0.34, 0.14).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); ring.position.set(0, 0.002, (830 / 1120 - 0.5) * H); g.add(ring);
  ghost(hi); ghost(ring);
  g.userData.set = ({ hi: h = 0, circle = 0 } = {}) => { hi.visible = h > 0.01; hi.scale.x = Math.max(0.001, 0.3 * h); hi.position.x = -0.15 + 0.15 * h; ring.visible = circle > 0.01; ring.scale.setScalar(Math.max(0.01, circle < 1 ? 0.6 + 0.4 * circle : 1)); ring.material.opacity = clamp(circle * 2); };
  g.userData.dollars = new T.Vector3(0, 0.002, (830 / 1120 - 0.5) * H); g.userData.set({}); return noCheck(g); }
export function watch16(T) { const g = new T.Group(); g.name = 'watch16'; const k = makeKit(T, g), R = 0.06, gold = std(T, '#d8b04a', { roughness: 0.3, metalness: 0.8 });
  k.cyl(R, R, 0.02, gold, 0, 0, 0, { rot: [PI / 2, 0, 0], seg: 32 }); k.cyl(0.012, 0.012, 0.02, gold, 0, R + 0.008, 0, { seg: 12 }); k.mesh(new T.TorusGeometry(0.014, 0.004, 6, 16), gold, 0, R + 0.026, 0, {});
  const ft = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#fbf6e6'; x.beginPath(); x.arc(w / 2, h / 2, 250, 0, TAU); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 4; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, r0 = i % 5 ? 228 : 214; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0); x.lineTo(w / 2 + Math.sin(a) * 240, h / 2 - Math.cos(a) * 240); x.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; txt(x, String(i * 5 % 60 || 60), 40, w / 2 + Math.sin(a) * 180, h / 2 - Math.cos(a) * 180, '#1a1a1a', { font: serif(40) }); } txt(x, 'MINUTES', 28, w / 2, h / 2 + 90, '#7a1a1a', { font: serif(28) }); });
  const face = new T.Mesh(new T.CircleGeometry(R * 0.92, 32), new T.MeshStandardMaterial({ map: ft, roughness: 0.35 })); face.position.z = 0.0105; face.userData.inkClass = 'hidden'; g.add(face);
  const hand = (len, w, c) => { const p = new T.Group(); p.position.z = 0.012; const m = new T.Mesh(new T.BoxGeometry(w, len, 0.002), basic(T, c)); m.position.y = len / 2 - 0.004; m.userData.inkClass = 'hidden'; p.add(m); g.add(p); return p; };
  const MH = hand(R * 0.78, 0.006, '#b01818'), SH = hand(R * 0.84, 0.0022, '#1a1a1a');
  // a red arc shows the quarter (from 0 to `min` minutes)
  g.userData.set = ({ min = 15, t = 0 } = {}) => { MH.rotation.z = -min / 60 * TAU; SH.rotation.z = -t * TAU / 4; };
  g.userData.set({}); return noCheck(g); }
export function post16(T) { const g = new T.Group(); g.name = 'post16'; const k = makeKit(T, g), w = std(T, '#f2efe6', { roughness: 0.6 }); k.box(0.16, 3.6, 0.16, w, 0, 0, 0, { r: 0.03 }); k.box(0.2, 0.5, 0.2, std(T, '#8a6a4a'), 0, -1.55, 0, { r: 0.03 }); return noCheck(g); }
export function book(T, col = '#6a2a22') { const g = new T.Group(); g.name = 'lawbook'; const k = makeKit(T, g); k.box(0.24, 0.05, 0.17, std(T, col, { roughness: 0.6 }), 0, 0, 0, { r: 0.006 }); k.box(0.23, 0.042, 0.162, std(T, '#efe6cc'), 0.006, 0, 0, { r: 0.002 }); k.box(0.005, 0.051, 0.12, std(T, '#d8b04a', { metalness: 0.5, roughness: 0.4 }), -0.121, 0, 0, { r: 0 }); return noCheck(g); }
let PEN0 = null; export function pennant(T, text, col = MAROON, o = {}) { if (PEN0 !== T) { BP.bat(T); PEN0 = T; } return BP.pennant(T, { text, color: col, ink: o.ink || '#f4ecd4', w: o.w ?? 1.4, h: o.h ?? 0.5, ph: o.ph ?? 0 }); }

// ============================================================ cast specs
const HAIR = ['#c8944a', '#3a2416', '#7a4a2c', '#1a1214', '#a8743a', '#5a3420', '#e0c070', '#2a1c16', '#8a4a24', '#6a4028'];
const CUMB = [[MAROON, '#d8d2c0', '#c0ae86'], ['#6a6e78', '#8a2433', '#a89a7a'], ['#2f4a6a', '#e8e4d8', '#c0ae86'], ['#d8d2c0', MAROON, '#8a8070'], ['#8a2433', '#2a2a30', '#c0ae86'], ['#4a5a3a', '#e8e4d8', '#a89a7a'], ['#5a3a5a', '#e8e4d8', '#8a8070'], ['#7a5a3a', '#2a2a30', '#c0ae86'], ['#a83a2a', '#e8e4d8', '#a89a7a'], ['#3a3a48', '#c8a040', '#c0ae86']];
export function playerSpec(i = 0, o = {}) { const [b, t, p] = CUMB[i % CUMB.length], hero = i === 0;
  return { bean: true, steam: false, tints: false, seed: 7400 + i * 3, hat: 'none', hair: HAIR[i % 10], hairStyle: ['bowl', 'side', 'side', 'bun', 'bowl', 'side'][i % 6], brows: 'thick', glasses: i === 3 || i === 7, tache: i === 5, tacheC: HAIR[i % 10],
    wide: hero ? 0.86 : [1, 1.04, 0.94, 1.08, 0.96, 1.02][i % 6], costume: { base: b, seed: 7400 + i }, sleeve: b, legC: '#86707a', shoe: '#2a1e16', cap: hero || i % 3 !== 2 ? (i % 2 ? '#5e3a20' : LEATHER) : null,
    kit: { base: b, trim: t, shorts: p, sock: i % 2 ? b : '#5a5a62', band: t, num: '#f4ecd4', stroke: INK }, ...o }; }
export function techSpec(i = 0, o = {}) { return { bean: true, steam: false, tints: false, seed: 7440 + i * 3, hat: 'none', hair: HAIR[(i + 3) % 10], hairStyle: 'side', brows: 'thick', stubble: i % 3 === 1, tache: i % 4 === 2, tacheC: HAIR[(i + 3) % 10],
  wide: [1.22, 1.16, 1.26, 1.18][i % 4], costume: { base: GOLD, seed: 7440 + i }, sleeve: GOLD, legC: '#86707a', shoe: '#2a1e16', cap: i % 4 === 3 ? null : '#5a3418',
  kit: { base: GOLD, trim: '#ffffff', shorts: '#d9cfb4', sock: GOLD, band: '#ffffff', num: '#ffffff', stroke: '#7a5208' }, ...o }; }
export function refSpec(o = {}) { return { bean: true, steam: false, tints: false, seed: 7480, hat: 'flatcap', hatC: '#ecebe4', hair: '#8a8a8a', hairStyle: 'side', tache: true, tacheC: '#6a6a6a', brows: 'thick', wide: 1.02,
  costume: { base: '#f2f0ea', seed: 7480 }, sleeve: '#f2f0ea', legC: '#86707a', shoe: '#1a1416', kit: { base: '#f2f0ea', trim: '#17121c', long: '#e6e3da', tie: '#17121c', cord: true }, ...o }; }
export const allenSpec = (o = {}) => ({ bean: true, seed: 7490, hat: 'flatcap', hatC: MAROON, hair: '#5a3420', hairStyle: 'side', brows: 'thick', browC: '#3a2416', wide: 1.04,
  costume: { base: MAROON, collar: '#f2f0ea', trousers: '#d8cfb8', belt: '#3a2a1a', buckle: '#d8c8a0', seed: 7490 }, sleeve: MAROON, legC: '#d8cfb8', shoe: '#2a1e16', ...o });
export const allenKitSpec = (o = {}) => playerSpec(1, { seed: 7491, hair: '#5a3420', hairStyle: 'side', glasses: false, tache: false, wide: 1.04, cap: LEATHER, kit: { base: MAROON, trim: '#f2f0ea', shorts: '#c0ae86', sock: MAROON, band: '#f2f0ea', num: '#f4ecd4', stroke: INK }, ...o });
export const heismanSpec = (o = {}) => ({ bean: true, seed: 7495, hat: 'flatcap', hatC: '#6a6660', hair: '#3a3634', hairStyle: 'side', brows: 'thick', browC: '#2a2420', wide: 1.1,
  costume: { base: '#3a3a44', coat: '#2c2a34', shirt: '#f2f0ea', lapels: '#22202a', cravat: '#6a1a1a', buttons: '#1a1820', trousers: '#2c2a34', seed: 7495 }, sleeve: '#2c2a34', legC: '#2c2a34', shoe: '#17121c', ...o });
export const deanSpec = (o = {}) => ({ bean: true, seed: 7496, hat: 'none', hair: '#e8e4dc', hairStyle: 'side', brows: 'thick', browC: '#c8c4bc', glasses: true, tache: true, tacheC: '#e0dcd4', wide: 1.08,
  costume: { base: '#4a4a3a', coat: '#3a3a30', shirt: '#f4f2ec', lapels: '#2e2e26', cravat: '#2a3a6a', buttons: '#c8b04a', trousers: '#3a3a30', seed: 7496 }, sleeve: '#3a3a30', legC: '#3a3a30', shoe: '#17121c', ...o });
const STU = [['#8fb0d0', '#7e1f30', '#4a4a58'], ['#2f4a6a', '#e8e4d8', '#6a6050'], ['#8a6a3a', '#f2f0ea', '#3a3a48'], ['#4a6a4a', '#f2f0ea', '#5a5048'], ['#a83a2a', '#e8e4d8', '#3a3a48'], ['#6a6e78', '#f2f0ea', '#2a2a34']];
export function studentSpec(i = 0, o = {}) { const law = i % 3 === 2, [b, c, tr] = STU[i % STU.length];
  return { bean: true, seed: 7500 + i * 3, hat: i % 4 === 1 ? 'straw' : 'none', hatC: '#d8b870', hair: HAIR[(i * 3 + 1) % 10], hairStyle: ['side', 'bowl', 'side', 'side'][i % 4], brows: 'thick', glasses: law || i === 5, tache: i === 4, tacheC: HAIR[(i * 3 + 1) % 10],
    wide: [1, 0.94, 1.06, 0.98][i % 4], costume: law ? { base: '#e8e4d8', coat: ['#3a3a48', '#4a3a30', '#2a3a48'][i % 3], shirt: '#f4f2ec', lapels: '#2a2a34', cravat: '#7a1f2e', trousers: ['#3a3a48', '#4a3a30', '#2a3a48'][i % 3], seed: 7500 + i } : { base: b, collar: c, stripes: i % 2 ? c : undefined, stripeN: 7, trousers: tr, seed: 7500 + i },
    sleeve: law ? ['#3a3a48', '#4a3a30', '#2a3a48'][i % 3] : b, legC: law ? ['#3a3a48', '#4a3a30', '#2a3a48'][i % 3] : tr, shoe: '#2a1e16', ...o }; }
export const groundsmanSpec = (o = {}) => ({ bean: true, seed: 7520, hat: 'flatcap', hatC: '#5a4a3a', hair: '#a8a4a0', hairStyle: 'side', tache: true, tacheC: '#c8c4bc', brows: 'thick', wide: 1.06,
  costume: { base: '#d8d0bc', braces: '#5a3a22', trousers: '#5a5a48', seed: 7520 }, sleeve: '#d8d0bc', legC: '#5a5a48', shoe: '#2a1e16', ...o });
export const boySpec = (o = {}) => ({ bean: true, seed: 7522, hat: 'flatcap', hatC: '#7a6a4a', hair: '#b85a2a', hairStyle: 'bowl', R: 0.25, top: 1.12, hip: 0.6, costume: { base: '#f2ece0', braces: '#7a1f2e', trousers: '#5a6a8a', seed: 7522 }, sleeve: '#f2ece0', legC: '#e8c8b0', shoe: '#5a3a22', ...o });
// the hero's helmet sits too big and low: call once after RB.person(playerSpec(0))
export function bigHelmet(c, s = 1.2, dy = -0.04) { c.head.children.forEach(m => { if (m.isMesh && m.geometry && m.geometry.type === 'CircleGeometry' && Math.abs(m.position.z - 0.0608) < 0.001 || (m.isMesh && m.geometry && m.geometry.type === 'CircleGeometry' && Math.abs(m.position.z - 0.0455) < 0.001)) { m.scale.setScalar(s); m.position.y = dy; } }); return c; }

// ============================================================ shared set dressing
function tree(T, k, x, z, s, r, M) { const g = k.group(x, 0, z, r() * TAU); k.cyl(0.16 * s, 0.26 * s, 3 * s, M.bark, 0, 1.5 * s, 0, { p: g, seg: 8 });
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = (0.5 + r() * 1.0) * s; k.mesh(new T.IcosahedronGeometry((1.0 + r() * 0.8) * s, 1), [M.leaf, M.leafD, M.leafL][i % 3], Math.cos(a) * d, (3.2 + r() * 1.6) * s, Math.sin(a) * d, { p: g, ink: 'none', cast: false }); } return g; }
function mats(T) { const lf = (c) => std(T, c, { roughness: 0.95, flatShading: true }); return { bark: std(T, '#5a4030', { roughness: 0.95 }), leaf: lf('#6a8a3a'), leafD: lf('#4a6a2e'), leafL: lf('#a8a040'), leafR: lf('#c8782a'),
  brick: (() => { const b = brickTex(T); b.map.repeat.set(4, 4); b.normalMap.repeat.set(4, 4); return std(T, '#ffffff', { map: b.map, normalMap: b.normalMap, roughness: 0.9 }); })(), trimW: std(T, '#efeadc', { roughness: 0.6 }), roofS: std(T, '#4a4a54', { roughness: 0.7 }) }; }
function building(T, k, M, x, z, w, h, d, ry = 0, o = {}) { const g = k.group(x, 0, z, ry); k.box(w, h, d, M.brick, 0, h / 2, 0, { p: g, r: 0, cast: false });
  const win = std(T, '#2a3a4a', { roughness: 0.2, metalness: 0.3 }); for (let j = 0; j < Math.floor(h / 3.4); j++) for (let i = 0; i < Math.floor(w / 2.6); i++) { const wx = -w / 2 + 1.3 + i * 2.6; k.box(1.1, 1.8, 0.06, win, wx, 1.8 + j * 3.4, d / 2 + 0.02, { p: g, r: 0, cast: false }); k.box(1.3, 0.12, 0.12, M.trimW, wx, 0.86 + j * 3.4, d / 2 + 0.05, { p: g, r: 0, cast: false }); }
  k.box(w + 0.4, 0.3, d + 0.4, M.trimW, 0, h + 0.15, 0, { p: g, r: 0, cast: false }); if (o.roof) k.mesh(new T.ConeGeometry(Math.max(w, d) * 0.72, 3, 4).rotateY(PI / 4).scale(w / Math.max(w, d), 1, d / Math.max(w, d)), M.roofS, 0, h + 1.8, 0, { p: g, cast: false }); return g; }

// ============================================================ THE FIELD
export async function field(X, o = {}) { const T = X.THREE, g = new T.Group(); g.name = 'grid16'; const k = makeKit(T, g), r = K.rng(1916), M = mats(T), V = (x, y, z) => V3(T, x, y, z);
  const G = grassTex(T); G.map.repeat.set(260 / (2 * YD5), 200 / (2 * YD5)); G.normalMap.repeat.copy(G.map.repeat); const grassM = std(T, '#ffffff', { map: G.map, normalMap: G.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.95 });
  const ground = k.mesh(new T.PlaneGeometry(260, 200).rotateX(-PI / 2), grassM, 0, 0, 0, { ink: 'none', cast: false }); ground.userData.noCheck = true; ground.name = 'ground';
  // worn dirt: goal mouths, the middle, the bench fronts
  const dM = new T.MeshStandardMaterial({ map: dirtTex(T), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
  for (const [x, z, w, d] of [[GL - 2, 0, 10, 12], [-GL + 2, 0, 10, 12], [0, 0, 16, 18], [GL * 0.45, 2, 9, 11], [-GL * 0.5, -3, 8, 10], [-4, -26, 18, 3.4], [16, -26, 10, 3.4]]) { const m = k.mesh(new T.PlaneGeometry(w, d).rotateX(-PI / 2), dM, x, 0.004, z, { ink: 'none', cast: false, rot: [0, r() * 0.3, 0] }); ghost(m); m.userData.noContact = true; }
  // chalk
  const chalk = std(T, '#f6f4ec', { roughness: 0.9 }); const line = (w, d, x, z) => { const m = k.box(w, 0.008, d, chalk, x, 0.006, z, { r: 0, cast: false }); m.userData.noCheck = m.userData.noContact = true; return m; };
  for (let i = -10; i <= 10; i++) line(0.12, 2 * SL, i * YD5, 0); for (const s of [-1, 1]) { line(2 * EL, 0.12, 0, s * SL); line(0.12, 2 * SL, s * EL, 0); }
  // 1916 fields also had 5-yard lengthwise marks: short ticks along two inner lines
  for (let i = -19; i <= 19; i++) for (const z of [-8, 8]) line(0.08, 0.7, i * YD5 / 2, z);
  // goal posts on the goal lines
  const postM = std(T, '#f2efe6', { roughness: 0.55 }), padM = std(T, '#d8cfb8', { roughness: 0.9 });
  for (const s of [-1, 1]) { const x = s * GL; for (const z of [-2.82, 2.82]) { k.cyl(0.09, 0.11, 7.3, postM, x, 3.65, z, { seg: 12 }); k.cyl(0.17, 0.17, 1.6, padM, x, 0.8, z, { seg: 12 }); }
    k.cyl(0.08, 0.08, 5.64, postM, x, 3.05, 0, { rot: [PI / 2, 0, 0], seg: 12 }); }
  // ---- main bleachers along -z
  const wood = std(T, '#a8784a', { roughness: 0.8 }), woodD = std(T, '#6a4a2e', { roughness: 0.85 }), woodG = std(T, '#5a6a4a', { roughness: 0.8 }), skip = [];
  const PL = planksTex(T, '#a8784a', 21, 6); PL.map.repeat.set(30, 1); PL.normalMap && PL.normalMap.repeat.set(30, 1); const plankM = std(T, '#ffffff', { map: PL.map, normalMap: PL.normalMap || null, roughness: 0.8 });
  const BX = [-42, 42], NR = 14, Z0 = -30.2, DZ = 0.92, DY = 0.47, Y0 = 0.95; const BW = BX[1] - BX[0];
  k.box(BW, Y0, 0.1, woodG, 0, Y0 / 2, Z0 + 0.5, { r: 0, cast: false });   // the front skirt
  for (let i = 0; i < NR; i++) { const z = Z0 - i * DZ, y = Y0 + i * DY; k.box(BW, 0.06, 0.4, plankM, 0, y, z, { r: 0, cast: false }); k.box(BW, 0.04, 0.3, wood, 0, y - DY * 0.62, z + 0.32, { r: 0, cast: false }); k.box(BW, DY, 0.04, woodD, 0, y - DY / 2, z - 0.24, { r: 0, cast: false }); }
  for (let x = BX[0]; x <= BX[1]; x += 4) { k.box(0.14, Y0 + NR * DY, 0.14, woodD, x, (Y0 + NR * DY) / 2, Z0 - NR * DZ, { r: 0, cast: false }); k.box(0.12, 0.12, NR * DZ * 1.12, woodD, x, (Y0 + NR * DY) / 2, Z0 - NR * DZ / 2, { r: 0, cast: false, rot: [Math.atan2(NR * DY, NR * DZ), 0, 0] }); }
  k.box(BW, 2.2, 0.08, woodD, 0, Y0 + NR * DY + 0.4, Z0 - NR * DZ - 0.25, { r: 0, cast: false });
  for (let x = BX[0]; x <= BX[1]; x += 2.4) k.box(0.06, 0.9, 0.06, wood, x, Y0 + 0.45, Z0 + 0.45, { r: 0 }); k.box(BW, 0.08, 0.08, wood, 0, Y0 + 0.9, Z0 + 0.45, { r: 0 });   // the front rail
  // ---- low bleachers along +z
  const NR2 = 7, Z2 = 30.6; for (let i = 0; i < NR2; i++) { const z = Z2 + i * DZ, y = 0.7 + i * DY; k.box(60, 0.06, 0.4, plankM, 0, y, z, { r: 0, cast: false }); k.box(60, DY, 0.04, woodD, 0, y - DY / 2, z + 0.24, { r: 0, cast: false }); }
  for (let x = -30; x <= 30; x += 4) k.box(0.14, 0.7 + NR2 * DY, 0.14, woodD, x, (0.7 + NR2 * DY) / 2, Z2 + NR2 * DZ, { r: 0, cast: false });
  // ---- pennants on poles along the top of the main stand
  const PEN = []; for (let i = 0; i < 9; i++) { const x = -40 + i * 10, y = Y0 + NR * DY + 1.5; k.cyl(0.05, 0.05, 4, woodD, x, y + 1.2, Z0 - NR * DZ - 0.2, { seg: 6 }); const p = pennant(T, '', i % 2 ? GOLD : '#f2efe6', { ph: i, w: 1.8, h: 0.7 }); p.position.set(x + 0.05, y + 2.9, Z0 - NR * DZ - 0.2); g.add(p); keep(p); PEN.push(p); }
  // ---- crowd cards
  const list = []; for (let i = 0; i < NR; i++) { const z = Z0 - i * DZ - 0.05, y = Y0 + i * DY + 0.02; for (let x = BX[0] + 0.5; x < BX[1] - 0.5; x += 0.72) { if (r() > 0.86) continue; if (Math.abs(x - 14) < 3.4 && i < 9) continue; list.push({ x: x + (r() - 0.5) * 0.2, y, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.9 + r() * 0.14, flip: r() < 0.5, sit: true }); } }
  for (let i = 0; i < NR2; i++) { const z = Z2 + i * DZ + 0.05, y = 0.7 + i * DY + 0.02; for (let x = -29.5; x < 29.5; x += 0.8) { if (r() > 0.8) continue; list.push({ x: x + (r() - 0.5) * 0.2, y, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.9 + r() * 0.14, flip: r() < 0.5, sit: true }); } }
  // standing fans along the rope behind the end zones
  for (let s of [-1, 1]) for (let z = -18; z < 18; z += 0.9) { if (r() > 0.7) continue; list.push({ x: s * (EL + 3.5 + r() * 2), y: 0, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95 + r() * 0.1, flip: r() < 0.5, sit: false }); }
  const CROWD = BP.crowdCards(T, list, {}); g.add(CROWD); skip.push(CROWD); keep(CROWD);
  // ---- the scoreboard (in front of the stand, right of centre), legs, a platform and ladder for the scorekeeper
  const BB = 4.3, SB = scoreboard(T), SBP = V(14, BB + 2.0, -28.6), PY = BB - 0.2; SB.position.copy(SBP); g.add(SB); keep(SB);
  for (const sx of [-2.4, 2.4]) for (const dz of [-0.15, -0.9]) k.box(0.24, BB + 0.3, 0.24, woodD, SBP.x + sx, (BB + 0.3) / 2, SBP.z + dz, { r: 0.02 });
  for (const y of [1.2, 2.8]) { k.box(5.0, 0.12, 0.12, woodD, SBP.x, y, SBP.z - 0.15, { r: 0, rot: [0, 0, y > 2 ? -0.3 : 0.3] }); k.box(5.0, 0.12, 0.12, woodD, SBP.x, y, SBP.z - 0.9, { r: 0, rot: [0, 0, y > 2 ? 0.3 : -0.3] }); }
  k.box(1.6, 0.1, 1.2, wood, SBP.x + 3.7, PY, SBP.z + 0.1, { r: 0.01 }); for (const [dx, dz] of [[-0.7, -0.5], [0.7, -0.5], [-0.7, 0.6], [0.7, 0.6]]) k.box(0.1, PY, 0.1, woodD, SBP.x + 3.7 + dx, PY / 2, SBP.z + 0.1 + dz, { r: 0 });
  k.box(1.6, 0.06, 0.06, wood, SBP.x + 3.7, PY + 0.95, SBP.z + 0.68, { r: 0 }); for (const dx of [-0.75, 0.75]) k.box(0.06, 0.95, 0.06, wood, SBP.x + 3.7 + dx, PY + 0.48, SBP.z + 0.68, { r: 0 });
  { const lx = SBP.x + 4.75; for (const dz of [-0.25, 0.25]) k.box(0.06, PY + 0.3, 0.06, wood, lx + 0.2, (PY + 0.3) / 2, SBP.z + 0.3 + dz, { r: 0, rot: [0, 0, -0.1] }); for (let i = 0; i < Math.floor(PY / 0.32); i++) k.box(0.05, 0.04, 0.5, wood, lx + 0.2 + 0.2 - i * 0.032 * 0.4, 0.3 + i * 0.32, SBP.z + 0.3, { r: 0 }); }
  // spare plates stacked on the platform
  for (let i = 0; i < 4; i++) k.box(0.6, 0.8, 0.03, std(T, '#efe6cc'), SBP.x + 3.9, PY + 0.45, SBP.z - 0.25 - i * 0.04, { r: 0.004, rot: [0.1, 0, 0] });
  // ---- benches, a water bucket, helmets
  const bench = (x, z, w) => { k.box(w, 0.06, 0.4, wood, x, 0.46, z, { r: 0.01 }); for (let i = 0; i <= Math.floor(w / 1.5); i++) { const bx = x - w / 2 + 0.15 + i * (w - 0.3) / Math.floor(w / 1.5); k.box(0.07, 0.44, 0.34, woodD, bx, 0.22, z, { r: 0.004 }); } };
  bench(-6, -26.4, 6); bench(16, -26.4, 5);
  const bucket = k.group(-9.6, 0, -25.9); k.cyl(0.16, 0.13, 0.32, std(T, '#9aa2a8', { metalness: 0.6, roughness: 0.4 }), 0, 0.16, 0, { p: bucket, seg: 16 }); k.cyl(0.15, 0.15, 0.01, std(T, '#5a7a9a', { roughness: 0.1 }), 0, 0.29, 0, { p: bucket, seg: 16 });
  const lea = std(T, LEATHER, { roughness: 0.5 }); for (let i = 0; i < 5; i++) { const h = k.mesh(new T.SphereGeometry(0.13, 14, 8, 0, TAU, 0, PI / 2), lea, 14.2 + i * 0.42, 0.49, -26.4 + (i % 2) * 0.05, { ink: 'none', rot: [0.2 * (i % 3 - 1), i, 0.3 * (i % 2)] }); h.scale.set(1, 1.1, 1.1); }
  k.cyl(0.005, 0.005, 0.01, wood, 0, 0, 0, {});
  // ---- beyond: a rope fence round the field, trees, campus buildings, a water tower
  for (let x = -EL - 6; x <= EL + 6; x += 3) for (const z of [-SL - 4.2]) k.cyl(0.04, 0.04, 1.0, woodD, x, 0.5, z, { seg: 6 });
  for (const z of [-SL - 4.2]) k.box(2 * EL + 12, 0.03, 0.03, std(T, '#e8e0c8'), 0, 0.92, z, { r: 0 });
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (EL + 12 + r() * 30), z = -50 + r() * 100; tree(T, k, x, z, 1.6 + r() * 1.2, r, M); }
  for (let i = 0; i < 16; i++) tree(T, k, -60 + i * 8 + r() * 4, -48 - r() * 8, 1.8 + r() * 1.3, r, M);
  for (let i = 0; i < 10; i++) tree(T, k, -40 + i * 9 + r() * 4, 42 + r() * 8, 1.6 + r() * 1.2, r, M);
  building(T, k, M, -82, -22, 26, 13, 16, PI / 2 - 0.2, { roof: true }); building(T, k, M, 84, 10, 30, 10, 14, -PI / 2 + 0.15, { roof: true }); building(T, k, M, 30, -70, 34, 14, 14, 0.1, { roof: true }); building(T, k, M, -36, -66, 22, 11, 12, -0.15);
  { const wx = 70, wz = -48; for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.cyl(0.16, 0.16, 20, woodD, wx + dx, 10, wz + dz, { seg: 6 }); k.cyl(3.6, 3.6, 5, wood, wx, 22.5, wz, { seg: 16 }); k.cyl(0.3, 4, 2.4, M.roofS, wx, 26.2, wz, { seg: 16 }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  const marks = { board: SBP.clone(), boy: V(SBP.x + 3.75, PY + 0.05, SBP.z + 0.1), techBench: V(-6, 0.46, -26.4), cumbBench: V(16, 0.46, -26.4), heisman: V(-2.2, 0, -25.4), bucket: V(-9.6, 0, -25.9), helmets: V(15, 0.5, -26.4),
    goalE: V(GL, 0, 0), goalW: V(-GL, 0, 0), mid: V(0, 0, 0), standFront: V(0, Y0, Z0 + 0.5) };
  const U = done(g, { kind: 'grid16', indoors: false, marks, board: SB, crowd: CROWD, cam: null, skipTone: skip, floorY: 0, classes: { wood: [wood, woodD, plankM], paint: [postM, woodG], cloth: [padM], soil: [grassM] }, mirror: [] }).userData;
  U.update = (t, s = {}) => { const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); CROWD.userData.update(t, U.cam ? U.cam.position : (X.cam && X.cam.position), q); PEN.forEach(p => p.userData.update(t));
    if (s.board) SB.userData.set(typeof s.board === 'function' ? s.board(t) : s.board); };
  U.cam = X.cam || null; return g; }

// ============================================================ THE DEAN'S OFFICE
function roomShell(T, k, o) { const { X0, X1, Z0, Z1, HH, floorM, wallM, dadoM, trimM, ceilM, winX } = o;
  k.box(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 3, floorM, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2 + 1, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.12, wallM, (X0 + X1) / 2, HH / 2, Z0 - 0.06, { r: 0, cast: false }); k.box(X1 - X0, 1.0, 0.03, dadoM, (X0 + X1) / 2, 0.5, Z0 + 0.015, { r: 0, cast: false }); k.box(X1 - X0, 0.06, 0.05, trimM, (X0 + X1) / 2, 1.02, Z0 + 0.03, { r: 0.01, cast: false });
  k.box(X1 - X0, 0.14, 0.05, trimM, (X0 + X1) / 2, 0.07, Z0 + 0.03, { r: 0.01, cast: false }); k.box(X1 - X0, 0.16, 0.08, trimM, (X0 + X1) / 2, HH - 0.08, Z0 + 0.04, { r: 0.01, cast: false });
  for (const [x, s] of [[X0, 1], [X1, -1]]) { const isWin = winX && winX.x === x; if (!isWin) { k.box(0.12, HH, Z1 - Z0 + 2, wallM, x - s * 0.06, HH / 2, (Z0 + Z1) / 2 + 1, { r: 0, cast: false }); k.box(0.03, 1.0, Z1 - Z0 + 2, dadoM, x + s * 0.015, 0.5, (Z0 + Z1) / 2 + 1, { r: 0, cast: false }); continue; }
    const { zc, w, y0, y1 } = winX, za = zc - w / 2, zb = zc + w / 2; const wall = (z0, z1, ya, yb) => k.box(0.12, yb - ya, z1 - z0, wallM, x - s * 0.06, (ya + yb) / 2, (z0 + z1) / 2, { r: 0, cast: false });
    wall(Z0, za, 0, HH); wall(zb, Z1 + 2, 0, HH); wall(za, zb, 0, y0); wall(za, zb, y1, HH); k.box(0.03, 1.0, za - Z0, dadoM, x + s * 0.015, 0.5, (Z0 + za) / 2, { r: 0, cast: false }); k.box(0.03, 1.0, Z1 + 2 - zb, dadoM, x + s * 0.015, 0.5, (zb + Z1 + 2) / 2, { r: 0, cast: false });
    for (const z of [za, zb, zc]) k.box(0.1, y1 - y0, 0.06, trimM, x, (y0 + y1) / 2, z, { r: 0.01 }); for (const y of [y0, y1, (y0 + y1) / 2]) k.box(0.1, 0.06, w, trimM, x, y, zc, { r: 0.01 }); k.box(0.26, 0.06, w + 0.2, trimM, x + s * 0.1, y0 - 0.02, zc, { r: 0.01 }); }
  k.box(X1 - X0, 0.08, Z1 - Z0 + 2, ceilM, (X0 + X1) / 2, HH + 0.04, (Z0 + Z1) / 2 + 1, { r: 0, cast: false }); }
function viewTex(T, seed = 3) { return canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab8e8'); gr.addColorStop(0.6, '#e0eef8'); gr.addColorStop(1, '#f4f6f2'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(seed);
  x.fillStyle = '#b86a4a'; x.fillRect(w * 0.2, h * 0.42, w * 0.5, h * 0.4); x.fillStyle = '#efe8d8'; for (let i = 0; i < 6; i++) x.fillRect(w * 0.24 + i * w * 0.08, h * 0.5, w * 0.03, h * 0.3); x.fillStyle = '#e8e2d2'; x.beginPath(); x.moveTo(w * 0.18, h * 0.42); x.lineTo(w * 0.45, h * 0.3); x.lineTo(w * 0.72, h * 0.42); x.fill();
  for (let i = 0; i < 26; i++) { const cx = r() * w, cy = h * (0.7 + r() * 0.15), rr = 30 + r() * 60; x.fillStyle = ['#7aa050', '#c8882a', '#a8a040', '#5a8a3a'][i % 4]; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); } x.fillStyle = '#7a9a52'; x.fillRect(0, h * 0.86, w, h * 0.14); }); }
function bookRow(T, k, x0, x1, y, z, r, p, depth = 0.24) { const cols = ['#6a2a22', '#2a3a5a', '#3a4a2a', '#5a3a22', '#7a5a2a', '#2a2a30', '#8a3a2a']; let x = x0; while (x < x1 - 0.04) { const w = 0.03 + r() * 0.045, h = 0.2 + r() * 0.1; if (x + w > x1) break; k.box(w, h, depth * (0.8 + r() * 0.2), std(T, cols[Math.floor(r() * cols.length)], { roughness: 0.7 }), x + w / 2, y + h / 2, z, { r: 0.003, p, cast: false }); x += w + 0.004; } }
export async function office16(X) { const T = X.THREE, g = new T.Group(); g.name = 'office16'; const k = makeKit(T, g), r = K.rng(31), V = (x, y, z) => V3(T, x, y, z), X0 = -4, X1 = 4, Z0 = -3.5, Z1 = 3, HH = 3.4;
  const FL = planksTex(T, '#8a5a34', 5, 10); FL.map.repeat.set(3, 3); FL.normalMap && FL.normalMap.repeat.set(3, 3); const floorM = std(T, '#ffffff', { map: FL.map, normalMap: FL.normalMap || null, roughness: 0.35 });
  const WP = wallpaperTex(T, '#5e7a5a'); WP.map.repeat.set(5, 2); WP.normalMap.repeat.set(5, 2); const wallM = std(T, '#ffffff', { map: WP.map, normalMap: WP.normalMap, roughness: 0.85 });
  const dadoM = std(T, '#5a3a22', { roughness: 0.6 }), trimM = std(T, '#4a2e1a', { roughness: 0.55 }), ceilM = std(T, '#e8e0cc', { roughness: 0.9 }), wood = std(T, '#7a4a2a', { roughness: 0.5 }), woodL = std(T, '#a8784a', { roughness: 0.6 }), brass = std(T, '#d8b04a', { roughness: 0.3, metalness: 0.8 }), glass = std(T, '#c8dce8', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22 }), green = std(T, '#2a5a3a', { roughness: 0.6 }), cloth = std(T, '#7a2a2a', { roughness: 0.95 });
  roomShell(T, k, { X0, X1, Z0, Z1, HH, floorM, wallM, dadoM, trimM, ceilM, winX: { x: X1, zc: -0.6, w: 1.6, y0: 1.0, y1: 2.5 } });
  const view = new T.Mesh(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({ map: viewTex(T), toneMapped: false, fog: false })); view.rotation.y = -PI / 2; view.position.set(X1 + 3, 1.8, -0.6); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  // rug, desk, chair
  const rugT = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#7a2a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b878'; x.lineWidth = 14; x.strokeRect(24, 24, w - 48, h - 48); x.strokeStyle = '#2a3a5a'; x.lineWidth = 8; x.strokeRect(50, 50, w - 100, h - 100); x.fillStyle = '#d8b878'; x.beginPath(); x.ellipse(w / 2, h / 2, 90, 60, 0, 0, TAU); x.fill(); });
  k.mesh(new T.PlaneGeometry(4.2, 3.0).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 1 }), 0, 0.004, -0.6, { ink: 'none', cast: false }).userData.noContact = true;
  const DK = V(0, 0.78, -1.3); { k.box(1.8, 0.05, 0.86, wood, DK.x, 0.755, DK.z, { r: 0.012 }); k.box(1.72, 0.02, 0.78, green, DK.x, 0.78, DK.z, { r: 0.004 }); for (const sx of [-0.62, 0.62]) { k.box(0.5, 0.71, 0.8, wood, DK.x + sx, 0.36, DK.z, { r: 0.012 }); for (let i = 0; i < 3; i++) { k.box(0.44, 0.19, 0.02, woodL, DK.x + sx, 0.14 + i * 0.22, DK.z + 0.405, { r: 0.006 }); k.box(0.07, 0.02, 0.02, brass, DK.x + sx, 0.16 + i * 0.22, DK.z + 0.42, { r: 0.004 }); } } k.box(0.74, 0.6, 0.03, wood, DK.x, 0.42, DK.z + 0.38, { r: 0.006 }); }
  // banker's lamp, inkwell, blotter, books, a telephone
  { const L = k.group(DK.x - 0.6, 0.78, DK.z - 0.2); k.cyl(0.07, 0.08, 0.03, brass, 0, 0.015, 0, { p: L }); k.cyl(0.012, 0.012, 0.3, brass, 0, 0.17, 0, { p: L }); const sh = k.mesh(new T.CylinderGeometry(0.07, 0.11, 0.1, 16, 1, true, 0, PI).rotateZ(PI / 2), std(T, '#1f6a3a', { roughness: 0.2, side: T.DoubleSide }), 0, 0.34, 0, { p: L, ink: 'none' }); sh.scale.set(1.6, 1, 1);
    const bulb = k.box(0.22, 0.02, 0.08, basic(T, '#fff2c8'), 0, 0.31, 0, { p: L, r: 0, cast: false }); ghost(bulb); }
  k.cyl(0.04, 0.045, 0.06, std(T, '#1a1a24', { roughness: 0.1 }), DK.x + 0.55, 0.81, DK.z - 0.25, { seg: 14 }); k.cyl(0.003, 0.003, 0.18, std(T, '#f2f0ea'), DK.x + 0.56, 0.9, DK.z - 0.25, { rot: [0.3, 0, 0.2], seg: 6 });
  for (let i = 0; i < 3; i++) k.box(0.26, 0.05, 0.19, std(T, ['#6a2a22', '#2a3a5a', '#3a4a2a'][i], { roughness: 0.6 }), DK.x + 0.62, 0.81 + i * 0.052, DK.z + 0.12, { r: 0.006, rot: [0, 0.2 * (i - 1), 0] });
  { const ph = k.group(DK.x - 0.25, 0.78, DK.z - 0.3); k.cyl(0.05, 0.06, 0.04, std(T, '#1a1a20', { roughness: 0.3 }), 0, 0.02, 0, { p: ph }); k.cyl(0.014, 0.014, 0.24, std(T, '#1a1a20', { roughness: 0.3 }), 0, 0.16, 0, { p: ph }); k.cyl(0.04, 0.025, 0.05, std(T, '#1a1a20'), 0, 0.3, 0.02, { p: ph, rot: [0.5, 0, 0] }); }
  // chair behind the desk
  { const c = k.group(DK.x + 0.78, 0, DK.z - 0.85, 0.5); k.box(0.56, 0.08, 0.5, std(T, '#5a2a1a', { roughness: 0.45 }), 0, 0.5, 0, { p: c, r: 0.03 }); k.box(0.56, 0.7, 0.08, std(T, '#5a2a1a', { roughness: 0.45 }), 0, 0.92, -0.24, { p: c, r: 0.03 }); for (const [dx, dz] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) k.cyl(0.025, 0.02, 0.46, wood, dx, 0.23, dz, { p: c, seg: 8 }); }
  // THE FOOTBALL CUPBOARD: back wall, left. Glass doors hinged at the outer edges, swing open toward +z
  const CB = V(-2.5, 0, Z0 + 0.3), CW = 1.2, CH = 2.0, CD = 0.42; const cup = new T.Group(); cup.name = 'cupboard'; cup.position.copy(CB); g.add(cup); keep(cup); const kc = makeKit(T, cup);
  kc.box(CW, CH, 0.04, wood, 0, CH / 2, -CD / 2, { r: 0.01 }); for (const s of [-1, 1]) kc.box(0.05, CH, CD, wood, s * (CW / 2 - 0.025), CH / 2, 0, { r: 0.01 }); kc.box(CW, 0.08, CD + 0.04, wood, 0, CH, 0, { r: 0.01 }); kc.box(CW, 0.2, CD, wood, 0, 0.1, 0, { r: 0.01 }); kc.box(CW + 0.1, 0.06, CD + 0.1, wood, 0, CH + 0.06, 0.02, { r: 0.01 });
  for (const y of [0.72, 1.36]) kc.box(CW - 0.1, 0.03, CD - 0.04, woodL, 0, y, 0, { r: 0.004 }); kc.box(CW - 0.1, 0.02, CD - 0.04, woodL, 0, 0.21, 0, { r: 0.004 });
  const lea = std(T, '#8a4e26', { roughness: 0.5 }); for (const [x, y] of [[-0.3, 0.32], [0.05, 0.32], [0.32, 0.32]]) { const b = kc.mesh(new T.SphereGeometry(0.1, 14, 10), lea, x, y, 0.02, { ink: 'none' }); b.scale.set(1.6, 1, 1); b.rotation.z = 0.15 * x; }
  for (const x of [-0.28, 0.24]) { const h = kc.mesh(new T.SphereGeometry(0.12, 14, 8, 0, TAU, 0, PI / 2), std(T, LEATHER, { roughness: 0.5 }), x, 0.75, 0.02, { ink: 'none' }); h.scale.set(1, 1.1, 1.1); }
  { kc.cyl(0.05, 0.03, 0.12, brass, 0.0, 1.45, 0, { seg: 14 }); kc.lathe([[0, 0], [0.05, 0], [0.1, 0.08], [0.11, 0.2], [0.09, 0.22], [0, 0.18]], brass, 0, 1.5, 0, { seg: 20 }); }
  const penT = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = MAROON; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h / 2); x.lineTo(0, h); x.fill(); txt(x, 'CUMBERLAND', 52, w * 0.38, h / 2, '#f4ecd4'); }); plane(kc, T, 0.9, 0.28, std(T, '#ffffff', { map: penT, transparent: true, alphaTest: 0.5, side: T.DoubleSide }), -0.05, 1.75, -CD / 2 + 0.03);
  const doors = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * CW / 2, 0, CD / 2 + 0.01); cup.add(h); const kd = makeKit(T, h); const dw = CW / 2 - 0.02;
    kd.box(dw, 0.06, 0.03, wood, -s * dw / 2, 0.24, 0, { r: 0.006 }); kd.box(dw, 0.06, 0.03, wood, -s * dw / 2, CH - 0.06, 0, { r: 0.006 }); kd.box(0.06, CH - 0.24, 0.03, wood, -s * 0.03, CH / 2 + 0.09, 0, { r: 0.006 }); kd.box(0.06, CH - 0.24, 0.03, wood, -s * (dw - 0.03), CH / 2 + 0.09, 0, { r: 0.006 });
    const gl = kd.box(dw - 0.1, CH - 0.36, 0.006, glass, -s * dw / 2, CH / 2 + 0.09, 0, { r: 0, cast: false }); gl.userData.noCheck = true; kd.box(0.03, 0.08, 0.03, brass, -s * (dw - 0.06), 1.05, 0.03, { r: 0.006 }); return h; });
  // chain + padlock across the handles, and a NO FOOTBALL card
  const LOCK = new T.Group(); cup.add(LOCK); LOCK.position.set(0, 1.05, CD / 2 + 0.06); const kl = makeKit(T, LOCK), steel = std(T, '#8a8e96', { roughness: 0.35, metalness: 0.8 });
  for (let i = -4; i <= 4; i++) kl.mesh(new T.TorusGeometry(0.022, 0.006, 6, 10), steel, i * 0.035, 0.012 * Math.cos(i * 0.4), 0, { ink: 'none', rot: [0, i % 2 ? PI / 2 : 0, 0] });
  const pad = new T.Group(); LOCK.add(pad); const kp = makeKit(T, pad); kp.box(0.09, 0.08, 0.035, brass, 0, -0.07, 0, { r: 0.01 }); kp.mesh(new T.TorusGeometry(0.032, 0.008, 6, 14, PI), steel, 0, -0.03, 0, { ink: 'none' });
  const signT = canvasTex(T, 512, 320, (x, w, h) => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a01818'; x.lineWidth = 12; x.strokeRect(12, 12, w - 24, h - 24); txt(x, 'NO', 110, w / 2, 100, '#a01818', { font: serif(110, 800) }); txt(x, 'FOOTBALL', 86, w / 2, 220, '#a01818', { font: serif(86, 800) }); });
  const SIGN = new T.Group(); SIGN.position.set(0, 1.62, CD / 2 + 0.05); cup.add(SIGN); const sgn = new T.Mesh(new T.PlaneGeometry(0.5, 0.31).translate(0, -0.18, 0), std(T, '#ffffff', { map: signT, roughness: 0.9, side: T.DoubleSide })); SIGN.add(sgn); sgn.userData.noInk = true;
  mark(cup, { noCheck: true });
  const cupboard = ({ doors: d = 1, lock = 0, sign = 0 } = {}) => { doors.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.y = s * (1 - clamp(d)) * 1.9; }); LOCK.visible = lock > 0.01; LOCK.position.y = 1.05 + 0.25 * (1 - ease(0, 1, lock)); pad.rotation.z = 0.35 * Math.sin(lock * 9) * (1 - lock);
    SIGN.visible = sign > 0.01; SIGN.rotation.z = 0.5 * (1 - ease(0, 1, sign)) * Math.cos(sign * 12); SIGN.scale.setScalar(Math.max(0.01, ease(0, 0.4, sign))); };
  cupboard({});
  // bookcases on the back wall right, grandfather clock, team photo, calendar, radiator, coat stand
  for (const bx of [1.0, 2.5]) { const b = k.group(bx, 0, Z0 + 0.2); k.box(1.3, 2.3, 0.36, wood, 0, 1.15, 0, { p: b, r: 0.01 }); for (let i = 0; i < 5; i++) { k.box(1.2, 0.03, 0.32, woodL, 0, 0.2 + i * 0.44, 0.02, { p: b, r: 0.004 }); bookRow(T, k, -0.58, 0.58, 0.22 + i * 0.44, 0.04, r, b); } }
  let clock = X.A ? await X.A.loadModel('grandfather_clock', { fallback: false }).catch(() => null) : null; if (clock) { clock.position.set(-3.55, 0, Z0 + 0.4); clock.rotation.y = 0.5; g.add(clock); }
  const photoT = canvasTex(T, 512, 360, (x, w, h) => { x.fillStyle = '#d8ccb0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a5a44'; x.fillRect(30, 30, w - 60, h - 90); for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) { x.fillStyle = '#e8dcc0'; x.beginPath(); x.arc(70 + i * 62 + j * 30, 110 + j * 80, 20, 0, TAU); x.fill(); x.fillStyle = '#3a2a1a'; x.fillRect(52 + i * 62 + j * 30, 132 + j * 80, 36, 50); } txt(x, 'FOOT BALL 1915', 30, w / 2, h - 34, '#3a2a1a', { font: serif(30) }); });
  k.box(0.9, 0.66, 0.04, trimM, -0.2, 2.25, Z0 + 0.03, { r: 0.01 }); plane(k, T, 0.8, 0.56, std(T, '#ffffff', { map: photoT, roughness: 0.6 }), -0.2, 2.25, Z0 + 0.055);
  const calT = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, w, h); x.fillStyle = '#a01818'; x.fillRect(0, 0, w, 80); txt(x, 'OCTOBER', 36, w / 2, 32, '#ffffff', { font: serif(36) }); txt(x, '1916', 30, w / 2, 66, '#ffffff', { font: serif(30) }); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) txt(x, String(j * 7 + i + 1).replace(/^(3[2-9])$/, ''), 22, 22 + i * 35, 110 + j * 52, '#2a1e14', { font: serif(22, 400) }); });
  plane(k, T, 0.32, 0.45, std(T, '#ffffff', { map: calT, roughness: 0.9 }), X1 - 0.07, 1.65, -2.2, -PI / 2);
  { const rd = k.group(X1 - 0.18, 0, 1.0, -PI / 2); for (let i = 0; i < 10; i++) k.box(0.05, 0.7, 0.14, std(T, '#b8b2a4', { metalness: 0.4, roughness: 0.5 }), -0.3 + i * 0.065, 0.45, 0, { p: rd, r: 0.02 }); }
  { const cs = k.group(-3.4, 0, 1.4); k.cyl(0.03, 0.03, 1.8, wood, 0, 0.9, 0, { p: cs, seg: 8 }); k.cyl(0.25, 0.25, 0.04, wood, 0, 0.02, 0, { p: cs, seg: 12 }); const hat = k.cyl(0.14, 0.12, 0.1, std(T, '#2a2a30'), 0.05, 1.82, 0, { p: cs }); k.cyl(0.22, 0.22, 0.015, std(T, '#2a2a30'), 0.05, 1.77, 0, { p: cs }); k.box(0.36, 0.8, 0.12, std(T, '#3a3a30'), 0.12, 1.35, 0.02, { p: cs, r: 0.06 }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { desk: DK.clone(), dean: V(DK.x - 0.05, 0, DK.z - 0.7), chair: V(DK.x + 0.78, 0.5, DK.z - 0.85), front: V(DK.x, 0, DK.z + 0.95), cupboard: V(CB.x, 0, CB.z + 0.95), lockAt: V(CB.x, 1.05, CB.z + CD / 2 + 0.06), window: V(X1, 1.75, -0.6) };
  return done(g, { kind: 'office16', indoors: true, marks, cupboard, view, bg: new T.Color('#1e1a16'), floorY: 0, classes: { wood: [wood, woodL, dadoM, trimM, floorM], wall: [wallM, ceilM], cloth: [cloth], metal: [brass] }, mirror: [floorM], update: () => {} }); }

// ============================================================ THE FRATERNITY DEN
export async function frat16(X) { const T = X.THREE, g = new T.Group(); g.name = 'frat16'; const k = makeKit(T, g), r = K.rng(41), V = (x, y, z) => V3(T, x, y, z), X0 = -4.5, X1 = 4.5, Z0 = -3.6, Z1 = 3, HH = 3.2;
  const FL = planksTex(T, '#9a6a40', 8, 10); FL.map.repeat.set(3, 3); FL.normalMap && FL.normalMap.repeat.set(3, 3); const floorM = std(T, '#ffffff', { map: FL.map, normalMap: FL.normalMap || null, roughness: 0.4 });
  const WP = wallpaperTex(T, '#8a5a3a', 12); WP.map.repeat.set(5, 2); WP.normalMap.repeat.set(5, 2); const wallM = std(T, '#ffffff', { map: WP.map, normalMap: WP.normalMap, roughness: 0.85 });
  const dadoM = std(T, '#4a2e1a', { roughness: 0.6 }), trimM = std(T, '#3a2414', { roughness: 0.55 }), ceilM = std(T, '#e8dcc4', { roughness: 0.9 }), wood = std(T, '#6a3e22', { roughness: 0.5 }), woodL = std(T, '#a8784a', { roughness: 0.6 }), brass = std(T, '#d8b04a', { roughness: 0.3, metalness: 0.8 }),
    sofaM = std(T, '#3a5a4a', { roughness: 0.9 }), sofaD = std(T, '#2a4234', { roughness: 0.9 }), chairM = std(T, '#7a2a22', { roughness: 0.85 }), brick = std(T, '#8a4a34', { roughness: 0.9 });
  roomShell(T, k, { X0, X1, Z0, Z1, HH, floorM, wallM, dadoM, trimM, ceilM, winX: { x: X0, zc: -0.4, w: 1.5, y0: 0.95, y1: 2.4 } });
  const view = new T.Mesh(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({ map: viewTex(T, 9), toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 3, 1.8, -0.4); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  // the door in the back wall at x -2.6 (0.95 wide, 2.15 high): the frame on the wall, the leaf hinged at its left edge, opening toward +z
  const DX = -2.6, DW = 0.95, DH = 2.15; k.box(DW + 0.06, DH, 0.14, std(T, '#1a1410'), DX, DH / 2, Z0 + 0.0, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.1, DH + 0.1, 0.06, trimM, DX + s * (DW / 2 + 0.05), (DH + 0.1) / 2, Z0 + 0.05, { r: 0.01 }); k.box(DW + 0.3, 0.12, 0.06, trimM, DX, DH + 0.1, Z0 + 0.05, { r: 0.01 });
  const hallT = canvasTex(T, 256, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8b880'); gr.addColorStop(1, '#8a6a4a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(60,40,20,.4)'; x.fillRect(0, h * 0.62, w, 6); });
  const hall = new T.Mesh(new T.PlaneGeometry(DW, DH), new T.MeshBasicMaterial({ map: hallT, toneMapped: false })); hall.position.set(DX, DH / 2, Z0 + 0.075); mark(hall, { noInk: true, noCheck: true, noTone: true }); g.add(hall);
  const door = new T.Group(); door.name = 'door'; door.position.set(DX - DW / 2, 0, Z0 + 0.08); g.add(door); keep(door); const kd = makeKit(T, door); kd.box(DW - 0.02, DH - 0.02, 0.05, wood, DW / 2, DH / 2, 0.025, { r: 0.01 }); for (const [y, h] of [[0.55, 0.7], [1.5, 0.8]]) kd.box(DW - 0.24, h, 0.02, woodL, DW / 2, y, 0.055, { r: 0.01 }); kd.sph(0.03, brass, DW - 0.1, 1.0, 0.08, {});
  mark(door, { noCheck: true });
  const setDoor = (kk) => { door.rotation.y = -ease(0, 1, kk) * 1.75 + (kk > 0.6 ? 0.06 * Math.sin((kk - 0.6) * 20) * (1 - kk) : 0); };
  // sofa (centre back), armchair, rug, low table with mugs and a gramophone, fireplace on the right wall, bookcase, pennants
  const rugT = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#2a3a5a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a060'; x.lineWidth = 12; x.strokeRect(20, 20, w - 40, h - 40); for (let i = 0; i < 6; i++) { x.strokeStyle = ['#8a2a2a', '#c8a060'][i % 2]; x.lineWidth = 6; x.strokeRect(60 + i * 20, 60 + i * 14, w - 120 - i * 40, h - 120 - i * 28); } });
  k.mesh(new T.PlaneGeometry(4.4, 3.0).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 1 }), 0.4, 0.004, -0.6, { ink: 'none', cast: false }).userData.noContact = true;
  const SOF = V(0.6, 0, -2.75); { const s = k.group(SOF.x, 0, SOF.z); k.box(2.4, 0.4, 0.86, sofaD, 0, 0.2, 0, { p: s, r: 0.06 }); for (let i = 0; i < 3; i++) k.box(0.76, 0.14, 0.7, sofaM, -0.78 + i * 0.78, 0.47, 0.06, { p: s, r: 0.06 }); k.box(2.4, 0.62, 0.22, sofaM, 0, 0.72, -0.34, { p: s, r: 0.08 }); for (const sx of [-1.22, 1.22]) k.box(0.22, 0.62, 0.86, sofaM, sx, 0.4, 0, { p: s, r: 0.08 });
    for (const sx of [-0.7, 0.75]) k.box(0.4, 0.34, 0.12, std(T, ['#c8a060', '#8a2a2a'][sx > 0 ? 1 : 0], { roughness: 0.95 }), sx, 0.72, -0.18, { p: s, r: 0.05, rot: [0.2, 0.3 * sx, 0] }); }
  const ARM = V(3.0, 0, -1.4); { const a = k.group(ARM.x, 0, ARM.z, -0.7); k.box(0.86, 0.4, 0.82, chairM, 0, 0.2, 0, { p: a, r: 0.06 }); k.box(0.66, 0.12, 0.66, chairM, 0, 0.46, 0.04, { p: a, r: 0.05 }); k.box(0.86, 0.6, 0.2, chairM, 0, 0.75, -0.32, { p: a, r: 0.07 }); for (const sx of [-0.4, 0.4]) k.box(0.16, 0.5, 0.82, chairM, sx, 0.45, 0, { p: a, r: 0.07 }); }
  { const tb = k.group(0.7, 0, -1.4); k.box(1.2, 0.05, 0.6, wood, 0, 0.42, 0, { p: tb, r: 0.01 }); for (const [dx, dz] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) k.box(0.05, 0.4, 0.05, wood, dx, 0.2, dz, { p: tb, r: 0.005 });
    for (const [dx, dz] of [[-0.3, 0.05], [0.1, -0.12]]) { k.cyl(0.04, 0.036, 0.09, std(T, '#f2ece0'), dx, 0.49, dz, { p: tb, seg: 12 }); } for (let i = 0; i < 3; i++) k.box(0.24, 0.04, 0.17, std(T, ['#2a3a5a', '#6a2a22', '#3a4a2a'][i]), 0.35, 0.47 + i * 0.042, 0.05, { p: tb, r: 0.005, rot: [0, 0.3 * i, 0] }); }
  { const gm = k.group(-3.6, 0, -2.8, 0.4); k.box(0.5, 0.7, 0.5, wood, 0, 0.35, 0, { p: gm, r: 0.01 }); k.box(0.42, 0.14, 0.42, woodL, 0, 0.77, 0, { p: gm, r: 0.01 }); k.cyl(0.3, 0.3, 0.01, std(T, '#1a1a1a', { roughness: 0.2 }), 0, 0.85, 0, { p: gm, seg: 20 });
    const horn = k.mesh(new T.CylinderGeometry(0.03, 0.3, 0.6, 18, 1, true), std(T, '#d8b04a', { roughness: 0.3, metalness: 0.7, side: T.DoubleSide }), 0.15, 1.2, -0.1, { p: gm, ink: 'none', rot: [0.9, 0, -0.5] }); }
  { const fp = k.group(X1 - 0.2, 0, -1.6, -PI / 2); k.box(1.6, 1.2, 0.36, brick, 0, 0.6, 0, { p: fp, r: 0.01 }); k.box(0.8, 0.7, 0.05, std(T, '#1a1410'), 0, 0.42, 0.17, { p: fp, r: 0, cast: false }); k.box(1.9, 0.1, 0.46, wood, 0, 1.25, 0.04, { p: fp, r: 0.01 });
    const fire = k.box(0.5, 0.25, 0.04, basic(T, '#ff9a3a'), 0, 0.2, 0.15, { p: fp, r: 0, cast: false }); ghost(fire); k.cyl(0.06, 0.08, 0.2, brass, -0.6, 1.4, 0.04, { p: fp, seg: 10 }); k.box(0.3, 0.2, 0.1, wood, 0.55, 1.4, 0.04, { p: fp, r: 0.02 });
    k.box(0.7, 0.9, 0.04, trimM, 0, 1.9, -0.1, { p: fp, r: 0.01 }); }
  { const b = k.group(2.4, 0, Z0 + 0.2); k.box(1.4, 2.1, 0.36, wood, 0, 1.05, 0, { p: b, r: 0.01 }); for (let i = 0; i < 4; i++) { k.box(1.3, 0.03, 0.32, woodL, 0, 0.25 + i * 0.5, 0.02, { p: b, r: 0.004 }); bookRow(T, k, -0.62, 0.62, 0.27 + i * 0.5, 0.04, r, b); } }
  const PEN = []; for (const [x, y, z, ry, txt_, col] of [[-0.9, 2.3, Z0 + 0.04, 0, "CUMBERLAND", MAROON], [0.9, 2.45, Z0 + 0.04, 0, "'17", '#2f4a6a'], [X0 + 0.04, 2.5, 1.0, PI / 2, 'LAW', '#2a5a3a'], [X1 - 0.04, 2.55, 0.8, -PI / 2, 'GO!', MAROON]]) { const p = pennant(T, txt_, col, { w: 1.3, h: 0.42 }); p.position.set(x - (ry === 0 ? 0.6 : 0), y, z); p.rotation.y = ry; g.add(p); keep(p); PEN.push(p); }
  // the crate of leather helmets by the door
  const CR = V(-1.5, 0, Z0 + 0.6); { k.box(0.7, 0.42, 0.5, woodL, CR.x, 0.21, CR.z, { r: 0.01 }); for (let i = 0; i < 4; i++) k.box(0.72, 0.03, 0.52, wood, CR.x, 0.06 + i * 0.12, CR.z, { r: 0.004 }); const lea = std(T, LEATHER, { roughness: 0.5 }); for (const [dx, dz, a] of [[-0.18, -0.08, 0.3], [0.15, 0.06, -0.4], [0.02, -0.1, 1.2]]) { const h = k.mesh(new T.SphereGeometry(0.12, 14, 8, 0, TAU, 0, PI / 2), lea, CR.x + dx, 0.42, CR.z + dz, { ink: 'none', rot: [0.3, a, 0.2] }); h.scale.set(1, 1.1, 1.1); } }
  { const lp = k.group(-3.7, 0, 0.9); k.cyl(0.14, 0.18, 0.04, brass, 0, 0.02, 0, { p: lp }); k.cyl(0.02, 0.02, 1.5, brass, 0, 0.77, 0, { p: lp, seg: 8 }); k.cyl(0.16, 0.24, 0.26, std(T, '#e8d8a8', { roughness: 0.9, side: T.DoubleSide }), 0, 1.6, 0, { p: lp, open: true }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5 && Math.min(sz.x, sz.z) < 0.3; } });
  const marks = { door: V(DX, 0, Z0 + 0.75), doorOut: V(DX, 0, Z0 - 0.6), sofa: [-0.18, 0.6, 1.38].map(x => V(SOF.x + x - 0.6, 0.54, SOF.z + 0.25)), arm: V(ARM.x, 0.46, ARM.z), crate: V(CR.x, 0.42, CR.z), table: V(0.7, 0.445, -1.4), mid: V(0.3, 0, -0.6), fire: V(X1 - 0.2, 0, -1.6) };
  const U = done(g, { kind: 'frat16', indoors: true, marks, door: setDoor, view, bg: new T.Color('#1e1610'), floorY: 0, classes: { wood: [wood, woodL, dadoM, trimM, floorM], wall: [wallM, ceilM], cloth: [sofaM, sofaD, chairM], stone: [brick], metal: [brass] }, mirror: [floorM] }).userData;
  U.update = (t, s = {}) => { PEN.forEach(p => p.userData.update(t * 0.25)); setDoor(typeof s.door === 'function' ? s.door(t) : (s.door ?? 0)); }; setDoor(0); return g; }

// ============================================================ THE DEPOT (train)
export async function depot16(X) { const T = X.THREE, g = new T.Group(); g.name = 'depot16'; const k = makeKit(T, g), r = K.rng(51), M = mats(T), V = (x, y, z) => V3(T, x, y, z), PH = 0.9;
  const ground = k.mesh(new T.PlaneGeometry(300, 200).rotateX(-PI / 2), (() => { const G = grassTex(T, 9); G.map.repeat.set(40, 30); G.normalMap.repeat.set(40, 30); return std(T, '#ffffff', { map: G.map, normalMap: G.normalMap, roughness: 0.95 }); })(), 0, 0, 0, { ink: 'none', cast: false }); ground.userData.noCheck = true;
  const ballast = std(T, '#8a8478', { roughness: 1 }), rail = std(T, '#6a6a70', { metalness: 0.7, roughness: 0.35 }), tie = std(T, '#4a3424', { roughness: 0.9 });
  k.box(300, 0.18, 4.2, ballast, 0, 0.09, -1.8, { r: 0, cast: false }); for (let x = -150; x < 150; x += 0.7) k.box(0.22, 0.12, 2.6, tie, x, 0.2, -1.8, { r: 0, cast: false }); for (const z of [-2.52, -1.08]) k.box(300, 0.14, 0.08, rail, 0, 0.32, z, { r: 0, cast: false });
  const PL = planksTex(T, '#9a7048', 14, 8); PL.map.repeat.set(20, 2); PL.normalMap && PL.normalMap.repeat.set(20, 2); const plankM = std(T, '#ffffff', { map: PL.map, normalMap: PL.normalMap || null, roughness: 0.8 }), wood = std(T, '#7a5232', { roughness: 0.8 }), woodD = std(T, '#4a3220', { roughness: 0.85 });
  k.box(70, 0.1, 6, plankM, 0, PH - 0.05, 3, { r: 0, cast: false }); k.box(70, PH - 0.1, 0.12, woodD, 0, (PH - 0.1) / 2, 0.06, { r: 0, cast: false }); k.box(70, 0.06, 0.2, std(T, '#e8e0c8'), 0, PH + 0.005, 0.15, { r: 0, cast: false });
  // depot building
  const wallM = std(T, '#c8a868', { roughness: 0.8 }), trimM = std(T, '#5a3a22', { roughness: 0.6 }), roofM = std(T, '#5a3a32', { roughness: 0.75 }), win = std(T, '#2a3a4a', { roughness: 0.15, metalness: 0.3 });
  { const b = k.group(-4, PH, 8.5); k.box(16, 3.8, 5, wallM, 0, 1.9, 0, { p: b, r: 0, cast: false }); for (let i = 0; i < 6; i++) k.box(0.08, 3.8, 0.04, trimM, -7.5 + i * 3, 1.9, -2.52, { p: b, r: 0, cast: false });
    for (const x of [-5.5, -2.5, 2.5, 5.5]) { k.box(1.0, 1.6, 0.06, win, x, 1.9, -2.53, { p: b, r: 0, cast: false }); k.box(1.2, 0.1, 0.12, trimM, x, 1.05, -2.56, { p: b, r: 0.01 }); } k.box(1.2, 2.4, 0.06, trimM, 0, 1.2, -2.53, { p: b, r: 0, cast: false });
    k.mesh(new T.BoxGeometry(18, 0.16, 8.6), roofM, 0, 4.0, -0.6, { p: b, rot: [0.22, 0, 0], cast: false }); for (let i = 0; i < 8; i++) k.box(0.1, 0.4, 0.1, trimM, -7.5 + i * 2.14, 3.55, -4.2, { p: b, r: 0, rot: [0.6, 0, 0] });
    const sT = canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = '#f2ead4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a2a1a'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); txt(x, 'LEBANON', 140, w / 2, h / 2 + 6, '#2a1e14', { font: serif(140, 800) }); });
    plane(k, T, 4.6, 0.9, std(T, '#ffffff', { map: sT, roughness: 0.8 }), 0, 3.1, -2.6, PI, { p: b }); }
  // lamp posts, benches, trunks, a luggage cart, telegraph poles beyond the rails, trees
  for (const x of [-16, 4, 16]) { k.cyl(0.06, 0.08, 3.2, std(T, '#2a2a30', { metalness: 0.4 }), x, PH + 1.6, 1.0, { seg: 8 }); const lt = k.box(0.3, 0.42, 0.3, std(T, '#f2e8c0', { roughness: 0.3 }), x, PH + 3.35, 1.0, { r: 0.03 }); k.box(0.38, 0.06, 0.38, std(T, '#2a2a30'), x, PH + 3.6, 1.0, { r: 0.01 }); }
  for (const x of [-12, -8]) { k.box(1.8, 0.06, 0.45, wood, x, PH + 0.45, 5.4, { r: 0.01 }); k.box(1.8, 0.45, 0.05, wood, x, PH + 0.75, 5.62, { r: 0.01 }); for (const dx of [-0.8, 0.8]) k.box(0.06, 0.45, 0.45, woodD, x + dx, PH + 0.22, 5.4, { r: 0.004 }); }
  for (const [x, z, w, h, c] of [[7.2, 2.6, 0.9, 0.55, '#6a3a22'], [7.9, 2.9, 0.7, 0.45, '#2a3a5a'], [7.5, 2.7, 0.6, 0.35, '#7a5a2a']]) k.box(w, h, 0.5, std(T, c, { roughness: 0.6 }), x, PH + h / 2 + (c === '#7a5a2a' ? 0.55 : 0), z, { r: 0.03 });
  { const cart = k.group(-2.0, PH, 3.6, 0.2); k.box(1.8, 0.08, 0.9, wood, 0, 0.42, 0, { p: cart, r: 0.01 }); for (const dx of [-0.6, 0.6]) k.cyl(0.25, 0.25, 0.06, std(T, '#2a2a30'), dx, 0.25, 0.48, { p: cart, rot: [PI / 2, 0, 0], seg: 14 }); k.box(0.5, 0.4, 0.4, std(T, '#5a3a2a'), -0.3, 0.66, 0, { p: cart, r: 0.03 }); k.box(0.6, 0.3, 0.45, std(T, '#3a4a5a'), 0.3, 0.61, 0.1, { p: cart, r: 0.03 }); }
  for (let x = -120; x < 120; x += 26) { k.cyl(0.1, 0.12, 8, woodD, x, 4, -7, { seg: 6 }); k.box(1.8, 0.1, 0.1, woodD, x, 7.4, -7, { r: 0 }); }
  for (let i = 0; i < 24; i++) tree(T, k, -110 + i * 10 + r() * 5, -14 - r() * 14, 1.6 + r() * 1.3, r, M);
  for (let i = 0; i < 10; i++) tree(T, k, -60 + i * 13 + r() * 5, 18 + r() * 10, 1.6 + r() * 1.3, r, M);
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  // the train
  const TRAIN = new T.Group(); TRAIN.name = 'train'; g.add(TRAIN); keep(TRAIN); const ld = async (n) => (X.A ? await X.A.loadModel(n, { fallback: false }).catch(() => null) : null);
  let LOCO = await ld('steam_loco'), CAR = await ld('train_carriage'), LL = 19, CL = 23.3; const blk = std(T, '#1e1e24', { roughness: 0.5 }), red = std(T, '#6a2a22', { roughness: 0.6 });
  if (!LOCO) { LOCO = new T.Group(); const kk = makeKit(T, LOCO); kk.box(12, 1.2, 2.6, blk, 0, 1.4, 0, { r: 0.05 }); kk.cyl(0.95, 0.95, 8, blk, 2, 2.6, 0, { rot: [0, 0, PI / 2], seg: 20 }); kk.cyl(0.32, 0.4, 1.2, blk, 5.0, 4.0, 0, { seg: 12 }); kk.box(3, 2.4, 2.8, blk, -3.5, 3.0, 0, { r: 0.05 }); for (let i = 0; i < 4; i++) kk.cyl(0.7, 0.7, 0.2, red, -1 + i * 1.6, 0.7, 1.25, { rot: [PI / 2, 0, 0], seg: 16 }); }
  if (!CAR) { CAR = new T.Group(); const kk = makeKit(T, CAR); kk.box(22, 3.0, 2.9, std(T, '#3a5a3a', { roughness: 0.6 }), 0, 2.4, 0, { r: 0.08 }); kk.box(22.2, 0.3, 3.0, blk, 0, 4.0, 0, { r: 0.1 }); for (let i = 0; i < 10; i++) kk.box(1.0, 0.8, 0.04, std(T, '#e8e0c0', { roughness: 0.2 }), -9.5 + i * 2.1, 2.9, 1.46, { r: 0 }); }
  TRAIN.add(LOCO, CAR); LOCO.traverse(q => { if (q.isMesh) q.castShadow = true; }); CAR.traverse(q => { if (q.isMesh) q.castShadow = true; }); noCheck(TRAIN);
  const lb = new T.Box3().setFromObject(LOCO); LL = lb.max.x - lb.min.x; const lcx = (lb.min.x + lb.max.x) / 2; const cb = new T.Box3().setFromObject(CAR); CL = cb.max.x - cb.min.x; const ccx = (cb.min.x + cb.max.x) / 2, CW = cb.max.z - cb.min.z;
  const RZ = -1.8; let noseX = 18; const trainAt = (x) => { noseX = x; LOCO.position.set(x - LL / 2 - lcx, 0, RZ); CAR.position.set(x - LL - 0.5 - CL / 2 - ccx, 0, RZ); TRAIN.updateMatrixWorld(true); };
  trainAt(18);
  // a carriage step at the door (centre of the carriage's platform side)
  const step = new T.Group(); TRAIN.add(step); const ks = makeKit(T, step); ks.box(0.9, 0.06, 0.4, woodD, 0, 0, 0, { r: 0.01 }); ks.box(0.9, 0.4, 0.04, woodD, 0, -0.2, -0.18, { r: 0 }); noCheck(step);
  const doorAt = (x = noseX) => V(x - LL - 0.5 - CL / 2 + CL * 0.36, PH, RZ + CW / 2 + 0.2);
  const chimneyAt = (x = noseX) => V(x - LL * 0.22, 4.4, RZ);
  const marks = { door: doorAt(18), walk0: V(doorAt(18).x + 9, PH, 2.4), walk1: V(doorAt(18).x + 0.4, PH, 1.0), board: V(-4, PH + 3.1, 5.9), platformY: PH, trackZ: RZ };
  const U = done(g, { kind: 'depot16', indoors: false, marks, train: trainAt, doorAt, chimneyAt, floorY: PH, classes: { wood: [plankM, wood, woodD, trimM], paint: [wallM, roofM], stone: [ballast], metal: [rail] }, mirror: [] }).userData;
  U.update = (t, s = {}) => { const x = typeof s.train === 'function' ? s.train(t) : (s.train ?? 18); trainAt(x); const d = doorAt(x); step.position.set(d.x - TRAIN.position.x, PH - 0.35, d.z - 0.25 - TRAIN.position.z - RZ * 0); step.position.set(d.x, PH - 0.32, RZ + CW / 2 + 0.12); TRAIN.updateMatrixWorld(true); };
  U.update(0); return g; }

// ============================================================ THE CAMPUS
export async function campus16(X) { const T = X.THREE, g = new T.Group(); g.name = 'campus16'; const k = makeKit(T, g), r = K.rng(61), M = mats(T), V = (x, y, z) => V3(T, x, y, z);
  const G = grassTex(T, 12); G.map.repeat.set(30, 24); G.normalMap.repeat.set(30, 24); const grassM = std(T, '#ffffff', { map: G.map, normalMap: G.normalMap, roughness: 0.95 });
  const ground = k.mesh(new T.PlaneGeometry(260, 200).rotateX(-PI / 2), grassM, 0, 0, 0, { ink: 'none', cast: false }); ground.userData.noCheck = true;
  const pathT = canvasTex(T, 256, 1024, (x, w, h) => { x.fillStyle = '#c8b48a'; x.fillRect(0, 0, w, h); const rr = K.rng(3); for (let i = 0; i < 4000; i++) { x.fillStyle = rr() < 0.5 ? `rgba(120,100,70,${0.3 * rr()})` : `rgba(240,230,200,${0.3 * rr()})`; x.fillRect(rr() * w, rr() * h, 3, 3); } }); pathT.wrapS = pathT.wrapT = T.RepeatWrapping; pathT.repeat.set(1, 4);
  const pathM = std(T, '#ffffff', { map: pathT, roughness: 1 }); k.mesh(new T.PlaneGeometry(2.6, 30).rotateX(-PI / 2), pathM, 0, 0.006, 1, { ink: 'none', cast: false }).userData.noContact = true; k.mesh(new T.PlaneGeometry(40, 2.2).rotateX(-PI / 2), pathM, 0, 0.007, 4, { ink: 'none', cast: false }).userData.noContact = true;
  // the hall: a red-brick front 30 m wide at z -14, two storeys, white portico with six columns, pediment, cupola
  const brickM = M.brick, white = std(T, '#f2eee2', { roughness: 0.6 }), win = std(T, '#2a3a4a', { roughness: 0.15, metalness: 0.3 }), roofM = std(T, '#4a4a54', { roughness: 0.7 }), Z = -14;
  k.box(32, 10, 12, brickM, 0, 5, Z - 6, { r: 0, cast: false }); k.box(32.6, 0.4, 12.6, white, 0, 10.2, Z - 6, { r: 0.02, cast: false }); k.mesh(new T.CylinderGeometry(0.01, 9.5, 3.2, 4, 1).rotateY(PI / 4).scale(1.7, 1, 0.68), roofM, 0, 12, Z - 6, { cast: false });
  for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { const x = -14.4 + i * 3.2; if (Math.abs(x) < 5) continue; k.box(1.3, 2.2, 0.08, win, x, 2.2 + j * 4.2, Z + 0.02, { r: 0, cast: false }); k.box(1.5, 0.14, 0.18, white, x, 1.05 + j * 4.2, Z + 0.08, { r: 0.01 }); k.box(1.5, 0.3, 0.12, white, x, 3.45 + j * 4.2, Z + 0.06, { r: 0.01 }); k.box(0.06, 2.2, 0.1, white, x, 2.2 + j * 4.2, Z + 0.07, { r: 0 }); }
  k.box(11, 0.5, 4.2, white, 0, 0.25, Z + 2.1, { r: 0.02 }); k.box(10, 0.25, 3.6, white, 0, 0.62, Z + 1.8, { r: 0.02 });
  for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; k.cyl(0.32, 0.36, 7.6, white, x, 0.75 + 3.8, Z + 3.4, { seg: 16 }); k.box(0.86, 0.22, 0.86, white, x, 8.6, Z + 3.4, { r: 0.02 }); }
  k.box(11, 0.8, 4.4, white, 0, 9.0, Z + 2.2, { r: 0.02 }); { const s = new T.Shape(); s.moveTo(-5.6, 0); s.lineTo(5.6, 0); s.lineTo(0, 2.2); s.closePath(); k.ext(s, 0.5, white, 0, 9.4, Z + 4.1, { bevel: 0.03 }); }
  k.box(2.0, 3.4, 0.1, std(T, '#4a2a1a', { roughness: 0.5 }), 0, 2.45, Z + 0.06, { r: 0.02 }); k.box(1.4, 1.0, 0.1, win, 0, 5.6, Z + 0.05, { r: 0 });
  { k.box(3.2, 2.8, 3.2, white, 0, 14.6, Z - 6, { r: 0.02 }); for (const [dx, dz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.cyl(0.14, 0.14, 2.6, white, dx * 1.2, 17.2, Z - 6 + dz * 1.2, { seg: 10 }); k.mesh(new T.ConeGeometry(2.3, 3.4, 8), roofM, 0, 20.2, Z - 6, { cast: false }); k.sph(1.0, std(T, '#c8a040', { metalness: 0.6, roughness: 0.3 }), 0, 15.6, Z - 4.38, { seg: 16 }); }
  // the sign board on the lawn
  const sT = canvasTex(T, 1024, 560, (x, w, h) => { x.fillStyle = '#1f3a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8c890'; x.lineWidth = 14; x.strokeRect(18, 18, w - 36, h - 36); txt(x, 'CUMBERLAND', 118, w / 2, 150, '#f4ecd4', { font: serif(118, 800) }); txt(x, 'COLLEGE', 110, w / 2, 290, '#f4ecd4', { font: serif(110, 800) }); txt(x, 'LEBANON, TENNESSEE', 64, w / 2, 430, '#e8d890', { font: serif(64) }); });
  const SG = V(-3.4, 0, 0.2); k.box(3.3, 1.9, 0.16, std(T, '#3a2a1a'), SG.x, 1.55, SG.z, { r: 0.03 }); plane(k, T, 3.1, 1.7, std(T, '#ffffff', { map: sT, roughness: 0.7 }), SG.x, 1.55, SG.z + 0.085); for (const dx of [-1.5, 1.5]) k.box(0.14, 1.4, 0.14, std(T, '#3a2a1a'), SG.x + dx, 0.6, SG.z, { r: 0.02 });
  // oaks, benches, lamp posts, a hedge
  for (const [x, z, s] of [[-12, -4, 2.2], [12, -5, 2.4], [-20, 6, 2], [20, 8, 2.1], [-7, 12, 1.7], [9, 14, 1.9], [-28, -6, 2.5], [28, -2, 2.4], [-16, 18, 2]]) { const t = tree(T, k, x, z, s, r, M); t.children.slice(1).forEach((m, i) => { if (i % 3 === 0) m.material = M.leafR; }); }
  for (const x of [-6, 6]) { k.box(1.6, 0.06, 0.42, std(T, '#7a5232'), x, 0.46, 3.0, { r: 0.01 }); k.box(1.6, 0.4, 0.05, std(T, '#7a5232'), x, 0.74, 3.2, { r: 0.01 }); for (const dx of [-0.7, 0.7]) k.box(0.06, 0.46, 0.42, std(T, '#2a2a30'), x + dx, 0.23, 3.0, { r: 0.004 }); }
  for (const x of [-14, -6.5, 6.5, 14]) k.box(4, 0.8, 0.8, std(T, '#3a5a2e', { roughness: 0.95, flatShading: true }), x, 0.4, Z + 1.4, { r: 0.2 });
  // the practice field off to the +x: chalk, one goal post still standing (the groundsman takes it)
  const chalk = std(T, '#f2f0e8'); for (let i = 0; i < 4; i++) k.box(0.1, 0.008, 16, chalk, 14 + i * 4.572, 0.006, 6, { r: 0, cast: false }).userData.noContact = true;
  const postM = std(T, '#f2efe6', { roughness: 0.55 }); const POST = new T.Group(); POST.position.set(30, 0, 6); g.add(POST); keep(POST); const kp = makeKit(T, POST); kp.cyl(0.08, 0.1, 6, postM, 0, 3, -2.8, { seg: 10 }); kp.cyl(0.07, 0.07, 5.6, postM, 0, 3.0, 0, { rot: [PI / 2, 0, 0], seg: 10 }); kp.cyl(0.08, 0.1, 6, postM, 0, 3, 2.8, { seg: 10 }); noCheck(POST);
  const post = (kk) => { POST.visible = kk < 0.999; POST.rotation.z = -ease(0, 1, kk) * 1.4; POST.position.y = -0.3 * ease(0.5, 1, kk); };
  for (let i = 0; i < 12; i++) building(T, k, M, (i % 2 ? 1 : -1) * (50 + r() * 30), -40 + i * 7, 14 + r() * 10, 8 + r() * 6, 10, (i % 2 ? -1 : 1) * PI / 2, { roof: r() < 0.6 });
  for (let i = 0; i < 18; i++) tree(T, k, -80 + i * 9.5 + r() * 4, -34 - r() * 12, 1.8 + r() * 1.2, r, M);
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  const marks = { sign: V(SG.x, 1.55, SG.z + 0.1), post: V(30, 0, 6), walk0: V(-8, 0, 4), walk1: V(8, 0, 4), steps: V(0, 0.75, Z + 1.6), lawn: V(0, 0, 2) };
  const U = done(g, { kind: 'campus16', indoors: false, marks, post, floorY: 0, classes: { wall: [brickM], paint: [white, roofM], soil: [grassM, pathM], wood: [] }, mirror: [] }).userData;
  U.update = (t, s = {}) => { post(typeof s.post === 'function' ? s.post(t) : (s.post ?? 0)); }; return g; }
