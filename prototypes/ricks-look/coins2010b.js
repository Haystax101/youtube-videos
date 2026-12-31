// coins2010b.js: second-half sets and props for ep 075 "He bought thousands of dollar coins for free flights" (agent B, beats 7-13).
// Studio-finish sets (every set's userData carries classes + mirror for studio.js wrap, indoors, marks, update(t)), built like brawn2009b.js:
// bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint (studio.js lays scanned surfaces over it),
// canvas text. 1 unit = 1 m, y up, floor y = 0, people face +z, the camera side (+z) has no wall. Every update / set is a pure function of
// its arguments (frames render out of order). NO real logos: the Mint is an invented plain "MINT" badge (no seal, no eagle), the card is an
// invented "AIR MILES" card with no brand, the banknote is an invented "10" note with no portrait.
//
//   import * as CB from '../../prototypes/ricks-look/coins2010b.js';
// ---- SETS (Groups for X.addSet; light kinds for X.LOOK in LOOKS below) ----
//   CB.loopRoom(T, { board })  the circle diagram on a round table in a dark studio (LOOK 'loop10'): a ring track of flowing arrows (radius
//     0.5, table top y 0.9) through four stations, left -> back -> right -> front: CARD (the credit card, $1,000), COINS (a box of dollar
//     coins), BANK (a little bank), CARD PAID. A coin-stack token with a $1,000 tag rides the ring; the MILES counter stands on a floor stand
//     behind the table (right of the flier) with a plane on top that takes off. o.board: a milesBoard group to use (coins2010.js, agent A:
//     .userData.set(miles, plane)), else a canvas board of its own. userData.set({ t, lap (token position in laps, 0 = at CARD), flow (arrow
//     speed 0..1), miles (number), plane (0..1 take-off), lit (0..1 the station glow), eq (0..1 the "$1,000 = $1,000" sign), tags (0..1
//     station labels) }), userData.face(cam) turns the labels to the lens. marks: flier (behind the table, faces +z), centre, st [4] (station
//     tops), tableY, R, miles (centre of the MILES board).
//   CB.den(T, { box })  the flier's spare room, 2008 (LOOK 'den10'): desk against the back wall (top 0.76) with a big monitor showing the
//     invented order page, a stack of coin boxes right of the desk that grows (o.box: a box builder, e.g. coins2010.js coinBox). userData.set({
//     t, stamp (MAX stamp 0..1), pops (0..5 extra order windows), cur [u, v] (cursor, 0..1 of the screen), click, boxes (0..12 stacked; a
//     fractional count drops the next one in) }). marks: flier (in front of the desk), screen (centre of the screen face), mouse, keys, stack.
//   CB.office(T)    the 2011 government office (LOOK 'office11'): desk (top 0.76, front edge z -0.2), the official's spot behind it, window
//     with blinds, filing cabinets, binders, an oscillating desk fan, a wall clock (second hand moves), the invented MINT badge. marks:
//     official, paper (on the desk), book (on the desk), stampRest, deskY. userData.update(t): fan and clock.
//   CB.cabin(T)     a plane cabin, window seat (LOOK 'cabin10'): rows of three facing +z, the window wall at x -0.92 with oval windows and
//     clouds sliding past, overhead bins, reading lights. marks: seat (hip spot of the window seat), seatH, window. userData.seat = the
//     seat group (for X.SEAT). userData.update(t): clouds stream backwards.
//   CB.deli(T)      a sandwich shop (LOOK 'deli10'): counter along x (top 1.0, front face z -0.15), a glass case of sandwiches, a menu board,
//     a drinks fridge, a coffee machine, a blinking OPEN sign. marks: keeper (behind the counter, faces +z), customer (in front, left),
//     handoff (over the counter where the notes change hands), counterY. userData.update(t).
//   CB.vault(T)     a vast warehouse of coin bags and boxes to the horizon (LOOK 'vault10'): instanced sacks, boxes and pallet racks in
//     rows to z -260, hanging lamps, a big counter board. userData.set({ t, count (0..1: the board rolls up to 1,000,000,000+) }).
//     marks: lane (the forklift's aisle, x 0), board.
// ---- PROPS ----
//   CB.coin(T, r)       one dollar coin (face in the local x-y plane facing +z, radius r = 0.02), matte-ish gold (roughness .5, metal .3).
//   CB.coinGeo(T, r) / CB.coinMat(T)  shared geometry/material for InstancedMesh coins.  CB.sack(T)  a cartoon $1 coin sack.
//   CB.lookFor(T) -> the six light kinds above, for X.LOOK (add before X.makeEnv()).
//   CB.coinBox(T)       a cardboard box "$1 COINS / 1,000" (0.32 x 0.22 x 0.24, origin bottom centre, front +z).
//   CB.stamp(T)         the big rubber stamp: wooden knob on top (userData.grip, local), red face at y 0 (origin at the face).
//   CB.memo(T)          the order rules sheet lying on the desk (x-z plane, 0.34 x 0.46): userData.set({ stamp 0..1 }) shows the red
//                       NO CREDIT CARDS mark.
//   CB.lawBook(T)       a thick law book lying on the desk (spine along z at x 0, origin under the spine): userData.set({ open 0..1,
//                       hi 0..1 (NOT ILLEGAL pops on the right page) }), userData.edge(open, zf = 0.2) = local point at the cover's free edge (zf -0.5..0.5 along it).
//   CB.note(T)          an invented ten-pound note (0.15 x 0.075, face +z).
//   CB.sandwich(T)      a sandwich wedge in a paper wrap (origin bottom).
//   CB.forklift(T)      a stand-up forklift with a pallet of coin bags on the forks (origin floor centre, forks toward +x): userData.set({ lift
//     0..1 forks height, t }) spins the wheels; marks: driver (where the operator stands, local), grip.l / grip.r (control handles, local).
//   CB.pill(T, text, bg, fg, h)  a flat label card (plane, double sided, no depth test) for over the diagram.
// ---- PEOPLE ----
//   none here: shots_b.js uses coins2010.js person() for the flier and the official, and Female_Adult_01 (deli keeper), Male_Adult_01
//   (customer), Male_Adult_03 (forklift driver) from models/people.
import { makeKit } from './interiors.js';
import * as K from './kit.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - Math.floor(x);
const hash = (i) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const INKC = '#17121c', GOLD = '#e2b440';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const liveTex = (T, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t, key: null }; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], indoors: true, ...o }; g.updateMatrixWorld(true); return g; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
const screen = (T, tex, k = 0.92) => { const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); m.color.setScalar(k); return m; };
const rr = (x, a, b, w, h, r, fill, lw = 0, st = INKC) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
const txt = (x, s, px, a, b, col = INKC, al = 'center') => { x.font = font(px); x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, a, b); };
function pillDraw(x, s, cx, cy, px, bg, fg = '#ffffff') { x.font = font(px); const w = x.measureText(s).width + px * 0.9, h = px * 1.35; x.lineJoin = 'round';
  x.fillStyle = INKC; x.beginPath(); x.roundRect(cx - w / 2 - 7, cy - h / 2 - 7, w + 14, h + 14, h / 2 + 7); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy + px * 0.05); }
const comma = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// a small plane silhouette drawn into a canvas (nose toward +x)
function planeDraw(x, cx, cy, s, col = INKC, rot = 0) { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.fillStyle = col; x.beginPath();
  x.moveTo(1, 0); x.quadraticCurveTo(0.95, -0.09, 0.75, -0.09); x.lineTo(0.25, -0.09); x.lineTo(-0.12, -0.7); x.lineTo(-0.3, -0.7); x.lineTo(-0.08, -0.09); x.lineTo(-0.62, -0.09); x.lineTo(-0.78, -0.32); x.lineTo(-0.9, -0.32);
  x.lineTo(-0.82, 0); x.lineTo(-0.9, 0.32); x.lineTo(-0.78, 0.32); x.lineTo(-0.62, 0.09); x.lineTo(-0.08, 0.09); x.lineTo(-0.3, 0.7); x.lineTo(-0.12, 0.7); x.lineTo(0.25, 0.09); x.lineTo(0.75, 0.09); x.quadraticCurveTo(0.95, 0.09, 1, 0); x.fill(); x.restore(); }

// ================================================================ LIGHTS (merge into X.LOOK before makeEnv) ====================
const vn = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
// dir is turned into a Vector3 by lookFor(T); window centres are set-local
const LOOKS = {
  loop10: { base: 'night', exp: 1.04, dir: vn(0.35, 1, 0.45), sun: [2.9, 2.8, 2.65], amb: [[0.32, 0.38, 0.66], [0.13, 0.13, 0.24]], haze: 0, dust: 0.25, cast: { tint: [0.84, 0.88, 1.0], amb: '#7a80cc', rim: '#d8e4ff', lit: [1.3, 1.3, 1.42], shade: [0.42, 0.42, 0.7], side: 0.28, form: 0.95 } },
  den10: { base: 'day', fog: ['#d8d4cc', 20, 80], exp: 1.0, dir: vn(-0.7, 0.55, 0.45), sun: [3.1, 2.8, 2.3], amb: [[0.42, 0.42, 0.5], [0.24, 0.21, 0.2]], haze: 0.04, windows: [{ c: [-2.38, 1.6, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 1.3, h: 1.3, col: [1.25, 1.15, 0.95] }], bounce: { p: [0, 0.4, 0], col: [0.55, 0.45, 0.32] }, cast: { tint: [0.98, 0.92, 0.84], amb: '#9080a8', rim: '#ffe6b0', lit: [1.45, 1.28, 1.08], shade: [0.54, 0.47, 0.64], side: 0.28, form: 0.95 }, dust: 0.45 },
  office11: { base: 'day', fog: ['#d0d4cc', 20, 80], exp: 1.0, dir: vn(0.72, 0.55, 0.42), sun: [3.2, 2.95, 2.5], amb: [[0.40, 0.42, 0.48], [0.22, 0.21, 0.2]], haze: 0.05, windows: [{ c: [-1.3, 1.75, -2.15], w: 1.5, h: 1.4, col: [1.2, 1.15, 1.05] }], bounce: { p: [0, 0.4, 0], col: [0.5, 0.44, 0.34] }, cast: { tint: [0.97, 0.93, 0.86], amb: '#8c84ac', rim: '#fff0c8', lit: [1.45, 1.32, 1.12], shade: [0.53, 0.49, 0.66], side: 0.3, form: 0.95 }, dust: 0.5 },
  cabin10: { base: 'day', fog: ['#e8eef4', 20, 90], exp: 1.0, dir: vn(-0.9, 0.42, 0.25), sun: [3.4, 3.2, 2.9], amb: [[0.46, 0.5, 0.6], [0.28, 0.26, 0.26]], haze: 0, windows: [-0.85, 0.0, 0.85].map(z => ({ c: [-0.9, 1.08, z], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 0.3, h: 0.42, col: [1.6, 1.6, 1.7] })), cast: { tint: [0.96, 0.95, 0.96], amb: '#8c90b4', rim: '#ffffff', lit: [1.42, 1.38, 1.34], shade: [0.54, 0.54, 0.72], side: 0.28, form: 0.95 }, dust: 0.15 },
  deli10: { base: 'day', fog: ['#e0d4c4', 20, 80], exp: 1.0, dir: vn(0.6, 0.62, 0.5), sun: [3.3, 2.95, 2.4], amb: [[0.44, 0.4, 0.42], [0.26, 0.2, 0.17]], haze: 0.04, windows: [{ c: [3.4, 1.7, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.6, h: 1.6, col: [1.3, 1.15, 0.9] }], bounce: { p: [0, 0.4, 0.5], col: [0.62, 0.45, 0.28] }, cast: { tint: [1.0, 0.92, 0.84], amb: '#9a80a8', rim: '#ffe2ac', lit: [1.48, 1.26, 1.04], shade: [0.55, 0.46, 0.62], side: 0.28, form: 0.95 }, dust: 0.4 },
  vault10: { base: 'night', fog: ['#1a2030', 25, 170], exp: 1.0, dir: vn(0.3, 1, 0.5), sun: [2.8, 2.6, 2.3], amb: [[0.34, 0.37, 0.56], [0.15, 0.14, 0.2]], haze: 0, cast: { tint: [0.95, 0.92, 0.88], amb: '#7c80b0', rim: '#ffe8c0', lit: [1.35, 1.28, 1.16], shade: [0.42, 0.42, 0.66], side: 0.3, form: 0.95 }, dust: 0.2 } };
export function lookFor(T) { const out = {}; for (const [k, q] of Object.entries(LOOKS)) out[k] = { ...q, dir: new T.Vector3(...q.dir) }; return out; }

// ================================================================ PROPS ================================================
const cache = new WeakMap(), once = (T, k, f) => { let m = cache.get(T); if (!m) cache.set(T, (m = {})); return (m[k] ??= f()); };
export function coinMat(T) { return once(T, 'coinMat', () => { const tex = canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createRadialGradient(100, 90, 10, 128, 128, 132); gr.addColorStop(0, '#f6d77a'); gr.addColorStop(0.6, '#d9a738'); gr.addColorStop(1, '#a8761e'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#8a5e16'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); x.fillStyle = '#93641a'; x.font = font(92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$1', 128, 136); x.fillStyle = 'rgba(255,236,170,.5)'; x.fillText('$1', 125, 132); });
  const edge = new T.MeshStandardMaterial({ color: '#cf9e34', roughness: 0.55, metalness: 0.35 }), face = new T.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0.3 });
  return [edge, face, face]; }); }
export function coinGeo(T, r = 0.02) { return once(T, 'coinGeo' + r, () => { const g = new T.CylinderGeometry(r, r, r * 0.16, 24); g.rotateX(PI / 2); return g; }); }
export function coin(T, r = 0.02) { const g = new T.Group(); g.name = 'coin10'; const m = new T.Mesh(coinGeo(T, r), coinMat(T)); m.castShadow = true; g.add(m); noChk(g); return g; }
// a heap of coins (InstancedMesh) inside a w x d footprint, mounded to height h
function coinHeap(T, n, w, d, h, seed = 3, r = 0.016) { const im = new T.InstancedMesh(coinGeo(T, r), coinMat(T), n), q = new T.Object3D(), R = K.rng(seed);
  for (let i = 0; i < n; i++) { const u = R() - 0.5, v = R() - 0.5, mound = 1 - Math.min(1, Math.hypot(u * 2, v * 2)); q.position.set(u * w, h * mound * R() + 0.004, v * d); q.rotation.set(-PI / 2 + (R() - 0.5) * 0.8, R() * TAU, (R() - 0.5) * 0.8); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }
  im.castShadow = true; im.receiveShadow = true; im.userData.noCheck = true; return im; }

const boxTex = (T) => once(T, 'boxTex', () => canvasTex(T, 512, 352, (x, w, h) => { x.fillStyle = '#c99a5e'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(90,60,30,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 1 + r() * 4, 1); }
  x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, h * 0.42, w, 34); txt(x, '$1 COINS', 104, w / 2, h * 0.36, '#2a4a8a'); txt(x, '1,000', 72, w / 2, h * 0.72, '#b8261c'); x.strokeStyle = '#2a4a8a'; x.lineWidth = 8; x.strokeRect(24, 24, w - 48, h - 48); }));
export function coinBox(T) { const g = new T.Group(); g.name = 'coinBox10'; const k = makeKit(T, g), W = 0.32, H = 0.22, D = 0.24, card = std(T, '#c99a5e', { roughness: 0.9 }), pr = printed(T, boxTex(T), { rough: 0.85 }), tape = std(T, '#d8c8a0', { roughness: 0.5 });
  const m = k.box(W, H, D, [card, card, card, card, pr, pr], 0, H / 2, 0, { r: 0 }); void m; k.box(W + 0.004, 0.004, 0.05, tape, 0, H + 0.001, 0, { r: 0, cast: false });
  g.userData.W = W; g.userData.H = H; g.userData.D = D; noChk(g); return g; }

export function stamp(T) { const g = new T.Group(); g.name = 'bigStamp'; const k = makeKit(T, g), wood = std(T, '#8a5a32', { roughness: 0.55 }), red = std(T, '#c8201c', { roughness: 0.7 }), blk = std(T, '#2a2226', { roughness: 0.5 });
  k.box(0.16, 0.012, 0.1, red, 0, 0.006, 0, { r: 0.003 }); k.box(0.17, 0.04, 0.11, blk, 0, 0.032, 0, { r: 0.008 }); k.cyl(0.018, 0.024, 0.1, wood, 0, 0.1, 0, { seg: 16 }); k.sph(0.042, wood, 0, 0.175, 0, { s: [1, 0.85, 1], seg: 18 });
  g.userData.grip = new T.Vector3(0, 0.2, 0); noChk(g); return g; }

export function memo(T) { const g = new T.Group(); g.name = 'memo11'; const PW = 0.34, PD = 0.46;
  const base = canvasTex(T, 680, 920, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); txt(x, 'DOLLAR COIN', 46, w / 2, 70, '#1f3a6a'); txt(x, 'ORDERS', 46, w / 2, 124, '#1f3a6a'); x.fillStyle = '#8a8070';
    for (let i = 0; i < 12; i++) x.fillRect(70, 200 + i * 52, (i % 3 === 2 ? 360 : 540), 10); rr(x, 70, 840, 220, 40, 6, null, 4, '#8a8070'); });
  const ink = canvasTex(T, 680, 920, (x, w, h) => { x.save(); x.translate(w / 2, h * 0.52); x.rotate(-0.16); x.strokeStyle = '#d0201a'; x.lineWidth = 22; x.strokeRect(-300, -150, 600, 300); x.lineWidth = 8; x.strokeRect(-276, -126, 552, 252);
    x.fillStyle = '#d0201a'; x.font = font(104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NO CREDIT', 0, -40); x.fillText('CARDS', 0, 70); x.restore(); });
  const p = new T.Mesh(new T.PlaneGeometry(PW, PD).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: base, roughness: 0.9 })); p.receiveShadow = true; p.position.y = 0.001; p.userData.noInk = true; g.add(p);
  const sm = new T.MeshBasicMaterial({ map: ink, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }); const s = new T.Mesh(new T.PlaneGeometry(PW, PD).rotateX(-PI / 2), sm); s.position.y = 0.0025; ghost(s); g.add(s);
  g.userData.set = ({ stamp: k = 0 } = {}) => { s.visible = k > 0.01; sm.opacity = clamp(k); }; g.userData.set({}); noChk(g); return g; }

export function lawBook(T) { const g = new T.Group(); g.name = 'lawBook'; const k = makeKit(T, g), PW = 0.3, PD = 0.42, TH = 0.09, cov = std(T, '#7a1e22', { roughness: 0.55 }), gold = std(T, '#d8b24a', { roughness: 0.35, metalness: 0.5 }), pageM = std(T, '#eee4cc', { roughness: 0.9 });
  // the page block (right half, x 0..PW), the back cover under it
  k.box(PW + 0.01, 0.012, PD + 0.012, cov, PW / 2, 0.006, 0, { r: 0.004 }); k.box(PW - 0.01, TH - 0.02, PD - 0.012, pageM, PW / 2 + 0.002, 0.012 + (TH - 0.02) / 2, 0, { r: 0.004 }); k.box(0.024, TH, PD + 0.012, cov, 0, TH / 2, 0, { r: 0.008 });
  const right = canvasTex(T, 600, 840, (x, w, h) => { x.fillStyle = '#f6efdc'; x.fillRect(0, 0, w, h); txt(x, 'IS IT AGAINST', 44, w / 2, 90, '#3a2a20'); txt(x, 'THE LAW?', 44, w / 2, 146, '#3a2a20'); x.fillStyle = '#9a8a74'; for (let i = 0; i < 10; i++) x.fillRect(60, 230 + i * 50, i % 4 === 3 ? 300 : 480, 9); });
  const hiT = canvasTex(T, 600, 840, (x, w, h) => { x.save(); x.translate(w / 2, h * 0.6); x.rotate(-0.08); x.lineJoin = 'round'; x.fillStyle = INKC; x.beginPath(); x.roundRect(-270, -120, 540, 240, 40); x.fill(); x.fillStyle = '#1e9a4a'; x.beginPath(); x.roundRect(-256, -106, 512, 212, 32); x.fill();
    x.fillStyle = '#ffffff'; x.font = font(92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NOT', 0, -42); x.fillText('ILLEGAL', 0, 50); x.restore(); });
  const rp = new T.Mesh(new T.PlaneGeometry(PW - 0.03, PD - 0.03).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: right, roughness: 0.9 })); rp.position.set(PW / 2 + 0.003, TH - 0.006, 0); rp.userData.noInk = true; g.add(rp);
  const hm = new T.MeshBasicMaterial({ map: hiT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }); const hp = new T.Mesh(new T.PlaneGeometry(PW - 0.03, PD - 0.03).rotateX(-PI / 2), hm); hp.position.set(PW / 2 + 0.003, TH - 0.004, 0); ghost(hp); g.add(hp);
  // the front cover with the left page on its inside, hinged at the spine top (x 0, y TH)
  const hinge = new T.Group(); hinge.position.set(0, TH, 0); g.add(hinge); const hk = makeKit(T, hinge);
  hk.box(PW + 0.01, 0.012, PD + 0.012, cov, PW / 2, 0.006, 0, { r: 0.004 }); const ttl = canvasTex(T, 512, 720, (x, w, h) => { x.fillStyle = '#7a1e22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b24a'; x.lineWidth = 10; x.strokeRect(36, 36, w - 72, h - 72); txt(x, 'THE', 60, w / 2, 250, '#e8c45a'); txt(x, 'LAW', 120, w / 2, 350, '#e8c45a'); txt(x, 'VOL. 31', 44, w / 2, 470, '#e8c45a'); });
  const tp = new T.Mesh(new T.PlaneGeometry(PW - 0.02, PD - 0.02).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: ttl, roughness: 0.5 })); tp.position.set(PW / 2, 0.0125, 0); tp.userData.noInk = true; hinge.add(tp);
  const left = canvasTex(T, 600, 840, (x, w, h) => { x.fillStyle = '#f6efdc'; x.fillRect(0, 0, w, h); txt(x, 'CHAPTER 31', 40, w / 2, 90, '#7a1e22'); x.fillStyle = '#9a8a74'; for (let i = 0; i < 13; i++) x.fillRect(60, 170 + i * 48, i % 5 === 4 ? 260 : 480, 9); });
  const lp = new T.Mesh(new T.PlaneGeometry(PW - 0.03, PD - 0.03).rotateX(PI / 2), new T.MeshStandardMaterial({ map: left, roughness: 0.9 })); lp.rotation.y = PI; lp.position.set(PW / 2, -0.001, 0); lp.userData.noInk = true; hinge.add(lp);
  hk.box(0.2, 0.004, 0.02, gold, PW / 2, 0.0135, -PD * 0.32, { r: 0.001, cast: false });
  const ang = (o) => -PI * ease(0, 1, o) * 0.98;   // cover turns over the spine to the left
  g.userData.set = ({ open = 0, hi = 0 } = {}) => { hinge.rotation.z = -ang(open); hm.opacity = clamp(hi); hp.visible = hi > 0.01; };
  g.userData.edge = (o, zf = 0.2) => { const a = -ang(o); return new T.Vector3(PW * 0.92 * Math.cos(a), TH + PW * 0.92 * Math.sin(a) + 0.012, PD * zf); };   // zf: where along the edge (-0.5 near end .. 0.5 far end)
  g.userData.PW = PW; g.userData.TH = TH; g.userData.set({}); noChk(g); return g; }

export function note(T) { const g = new T.Group(); g.name = 'note10'; const tex = once(T, 'note10', () => canvasTex(T, 512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e8a0b8'); gr.addColorStop(1, '#c26a92'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(w * 0.62, h / 2, 40 + i * 9, 24 + i * 6, 0, 0, TAU); x.stroke(); } x.strokeStyle = '#6a2246'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
    txt(x, '10', 120, 92, h / 2 + 4, '#5a1a3a'); txt(x, 'TEN POUNDS', 34, w * 0.64, h * 0.8, '#5a1a3a'); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(w * 0.62, h * 0.42, 46, 0, TAU); x.fill(); txt(x, '10', 46, w * 0.62, h * 0.43, '#8a3a62'); }));
  const W = 0.15, H = 0.075, geo = new T.PlaneGeometry(W, H, 6, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.004 * Math.sin((p.getX(i) / W + 0.5) * PI)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); m.castShadow = true; m.userData.noInk = true; g.add(m); noChk(g); return g; }

export function sandwich(T) { const g = new T.Group(); g.name = 'sandwich10'; const k = makeKit(T, g), bread = std(T, '#f0d6a0', { roughness: 0.9 }), crust = std(T, '#b8783a', { roughness: 0.9 }), let_ = std(T, '#6ac040', { roughness: 0.7 }), tom = std(T, '#e0402e', { roughness: 0.6 }), wrap = std(T, '#f6f2e6', { roughness: 0.8 });
  const tri = new T.Shape(); tri.moveTo(-0.07, 0); tri.lineTo(0.07, 0); tri.lineTo(0, 0.12); tri.closePath();
  const layer = (d, m, y, s = 1) => { const e = k.ext(tri, d, m, 0, y + d / 2, 0, { bevel: 0.005, rot: [-PI / 2, 0, 0], s: [s, s, 1] }); e.position.z = 0.06 * s; return e; };
  layer(0.026, bread, 0.006); layer(0.01, let_, 0.036, 1.06); layer(0.01, tom, 0.048, 0.96); layer(0.026, bread, 0.062);
  k.box(0.15, 0.09, 0.012, crust, 0, 0.045, 0.062, { r: 0.004 }); k.box(0.16, 0.06, 0.03, wrap, 0, 0.03, 0.07, { r: 0.006 });
  noChk(g); return g; }

export function pill(T, s, bg = '#ffd23a', fg = INKC, h = 0.12) { const cv = document.createElement('canvas'), x0 = cv.getContext('2d'); x0.font = font(96); const tw = x0.measureText(s).width + 96 * 1.1 + 28; cv.width = Math.ceil(tw); cv.height = 160;
  const x = cv.getContext('2d'); pillDraw(x, s, cv.width / 2, 80, 96, bg, fg); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(h * cv.width / 160, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, toneMapped: false, fog: false, depthTest: false, side: T.DoubleSide })); m.renderOrder = 12; ghost(m); m.userData.inkClass = 'hidden'; return m; }

// a cartoon sack of coins (lathe, pinched neck, tied)
function sackGeo(T) { return once(T, 'sackGeo', () => { const P = [[0, 0], [0.16, 0.01], [0.21, 0.08], [0.22, 0.2], [0.19, 0.3], [0.1, 0.38], [0.05, 0.4], [0.07, 0.45], [0.05, 0.47], [0, 0.47]].map(([a, b]) => new T.Vector2(a, b)); const g = new T.LatheGeometry(P, 14); g.computeVertexNormals(); return g; }); }
const sackTex = (T) => once(T, 'sackTex', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#c8b48a'; x.fillRect(0, 0, w, h); const r = K.rng(9); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(80,60,30,${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 2); }
  for (const cx of [w * 0.25, w * 0.75]) { txt(x, '$1', 90, cx, h * 0.55, '#2a4a8a'); } }));
export function sack(T) { const g = new T.Group(); const m = new T.Mesh(sackGeo(T), std(T, '#ffffff', { map: sackTex(T), roughness: 0.95 })); m.castShadow = true; m.receiveShadow = true; g.add(m); noChk(g); return g; }

export function forklift(T) { const g = new T.Group(); g.name = 'forklift10'; const k = makeKit(T, g), yel = std(T, '#f2b420', { roughness: 0.45 }), blk = std(T, '#22232a', { roughness: 0.55 }), steel = std(T, '#9aa0aa', { roughness: 0.35, metalness: 0.7 }), wood = std(T, '#b88a52', { roughness: 0.8 }), red = std(T, '#d23a2e', { roughness: 0.5 }), seat = std(T, '#2a2c34', { roughness: 0.8 });
  // body (x -1.2..0.2), the stand-in operator bay at the back (x -1.25..-0.75), the mast at x 0.35, forks toward +x
  k.box(1.0, 0.7, 1.05, yel, -0.25, 0.5, 0, { r: 0.06 }); k.box(0.62, 0.5, 1.05, yel, -0.45, 1.0, 0, { r: 0.05 }); k.box(0.5, 0.12, 0.9, blk, -1.0, 0.18, 0, { r: 0.02 });   // floor plate of the bay
  k.box(0.08, 0.9, 0.9, yel, -1.28, 0.62, 0, { r: 0.03 }); k.box(0.1, 0.32, 0.5, seat, -1.2, 1.15, 0, { r: 0.04 });   // back pad behind the operator (hip height)
  for (const z of [-0.47, 0.47]) { k.box(0.05, 1.45, 0.05, blk, -1.25, 1.25 + 0.0, z, { r: 0.01 }); k.box(0.05, 1.45, 0.05, blk, -0.2, 1.25 + 0.5, z, { r: 0.01 }); }
  k.box(1.15, 0.06, 1.0, blk, -0.72, 2.25, 0, { r: 0.015 });   // overhead guard
  for (let i = 0; i < 4; i++) k.box(1.05, 0.03, 0.04, blk, -0.72, 2.25, -0.36 + i * 0.24, { r: 0.005 });
  k.box(0.12, 0.1, 0.56, blk, -0.8, 1.18, 0, { r: 0.03 }); k.cyl(0.015, 0.015, 0.16, red, -0.8, 1.31, -0.2, { seg: 8 }); k.cyl(0.015, 0.015, 0.16, red, -0.8, 1.31, 0.2, { seg: 8 });   // control console with two levers
  const WH = []; for (const [x, z, r] of [[0.0, -0.5, 0.2], [0.0, 0.5, 0.2], [-0.95, -0.42, 0.14], [-0.95, 0.42, 0.14]]) { const w = k.group(x, r, z, 0); const wk = makeKit(T, w); wk.cyl(r, r, 0.16, blk, 0, 0, 0, { rot: [PI / 2, 0, 0], seg: 18 }); wk.box(r * 1.2, 0.04, 0.17, steel, 0, 0, 0, { r: 0.005 }); WH.push(w); }
  for (const z of [-0.3, 0.3]) k.box(0.07, 2.3, 0.09, steel, 0.32, 1.2, z, { r: 0.01 }); k.box(0.06, 0.06, 0.7, steel, 0.32, 2.3, 0, { r: 0.01 });
  const car = new T.Group(); car.position.set(0.38, 0, 0); g.add(car); const ck = makeKit(T, car); ck.box(0.06, 0.6, 0.8, blk, 0, 0.42, 0, { r: 0.01 });
  for (const z of [-0.25, 0.25]) ck.box(1.05, 0.04, 0.12, steel, 0.55, 0.13, z, { r: 0.005 });
  // a pallet of six sacks on the forks
  ck.box(1.0, 0.12, 0.95, wood, 0.55, 0.21, 0, { r: 0.008 }); const sk = sackGeo(T), sm = std(T, '#ffffff', { map: sackTex(T), roughness: 0.95 });
  for (let i = 0; i < 6; i++) { const m = new T.Mesh(sk, sm); m.position.set(0.3 + (i % 3) * 0.26 + 0.0, 0.27, i < 3 ? -0.22 : 0.22); m.scale.set(0.62, 0.62 + 0.06 * hash(i), 0.62); m.rotation.y = hash(i + 4) * TAU; m.castShadow = true; car.add(m); }
  const bc = new T.Mesh(sk, sm); bc.position.set(0.55, 0.52, 0); bc.scale.setScalar(0.6); bc.castShadow = true; car.add(bc);
  const beacon = k.sph(0.06, basic(T, '#ffae2e'), -0.72, 2.33, 0, { seg: 10 }); ghost(beacon);
  g.userData.set = ({ lift = 0, t = 0, roll = 0 } = {}) => { car.position.y = 0.05 + 0.7 * clamp(lift); for (const w of WH) w.rotation.z = -roll / 0.2; beacon.material.color.set(frac(t * 1.6) < 0.5 ? '#ffae2e' : '#7a4a10'); };
  g.userData.marks = { driver: new T.Vector3(-0.98, 0.24, 0), grip: { l: new T.Vector3(-0.8, 1.4, -0.2), r: new T.Vector3(-0.8, 1.4, 0.2) } };
  g.userData.set({}); noChk(g); return g; }

// ================================================================ SETS =================================================
// ---- the circle diagram ---------------------------------------------------------------------------------------------------
export async function loopRoom(T, o = {}) { const g = new T.Group(); g.name = 'loop10'; const k = makeKit(T, g), R = 0.5, TY = 0.9, TR = 0.78;
  const floor = std(T, '#1c2a52', { roughness: 0.3 }), wall = std(T, '#22306a'), wallD = std(T, '#16204a'), wood = std(T, '#3a4a8a', { roughness: 0.5 }), rim = std(T, '#ffd23a', { roughness: 0.4 }), blk = std(T, '#1c1c24', { roughness: 0.5 }), steel = std(T, '#a8afba', { roughness: 0.3, metalness: 0.7 });
  k.box(16, 0.1, 12, floor, 0, -0.05, 0.5, { r: 0, cls: 'silhouette' });
  // a curved back wall with a faint grid of light panels
  const cyc = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 5, 40, 1, true, PI * 0.62, PI * 0.76), new T.MeshStandardMaterial({ color: '#253678', roughness: 0.85, side: T.BackSide })); cyc.position.set(0, 2.5, 1.6); cyc.receiveShadow = true; cyc.castShadow = false; g.add(cyc);
  const grid = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#20306c'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(140,170,255,.16)'; x.lineWidth = 3; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); } for (let j = 0; j < 8; j++) { x.beginPath(); x.moveTo(0, j * 64); x.lineTo(w, j * 64); x.stroke(); }
    for (let i = 0; i < 26; i++) { const r = K.rng(i + 3); x.fillStyle = `rgba(255,${200 + r() * 55},120,${0.1 + r() * 0.15})`; planeDraw(x, r() * w, r() * h, 26 + r() * 20, x.fillStyle, -0.3); } });
  cyc.material.map = grid; cyc.material.color.set('#ffffff');
  // the round table: a pedestal, a thick top with a yellow rim, the ring track
  k.cyl(0.25, 0.4, 0.06, blk, 0, 0.03, 0, { seg: 32 }); k.cyl(0.12, 0.12, TY - 0.1, steel, 0, (TY - 0.1) / 2 + 0.04, 0, { seg: 20 });
  k.cyl(TR, TR, 0.08, wood, 0, TY - 0.04, 0, { seg: 64 }); k.cyl(TR + 0.02, TR + 0.02, 0.03, rim, 0, TY - 0.07, 0, { seg: 64 }); k.cyl(0.13, 0.13, 0.012, rim, 0, TY + 0.006, 0, { seg: 32 });
  const ringT = canvasTex(T, 2048, 128, (x, w, h) => { x.fillStyle = '#2a3a7a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; for (let i = 0; i < 24; i++) { const a = i * w / 24; x.beginPath(); x.moveTo(a + 10, 22); x.lineTo(a + 46, 64); x.lineTo(a + 10, 106); x.lineTo(a + 34, 106); x.lineTo(a + 70, 64); x.lineTo(a + 34, 22); x.closePath(); x.fill(); }
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 8); x.fillRect(0, h - 8, w, 8); });
  ringT.wrapS = T.RepeatWrapping; const ringGeo = new T.RingGeometry(R - 0.07, R + 0.07, 96, 1), rp = ringGeo.attributes.position, ruv = ringGeo.attributes.uv;
  for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), y = rp.getY(i), a = Math.atan2(y, x), rad = Math.hypot(x, y); ruv.setXY(i, frac(-a / TAU), (rad - (R - 0.07)) / 0.14); }
  // fix the seam: duplicate-free ring, so wrap u at the seam by giving the last column u = 1
  const ring = new T.Mesh(ringGeo.rotateX(-PI / 2), new T.MeshStandardMaterial({ map: ringT, roughness: 0.5, emissive: '#ffffff', emissiveMap: ringT, emissiveIntensity: 0.35 })); ring.position.y = TY + 0.002; ring.receiveShadow = true; ring.userData.noInk = true; ring.userData.noCheck = true; g.add(ring);
  // stations at angles (from +x toward +z): CARD left (PI), COINS back (-PI/2), BANK right (0), PAID front (PI/2); the token runs CARD -> COINS -> BANK -> PAID
  const ANG = [PI, -PI / 2, 0, PI / 2], ST = ANG.map(a => new T.Vector3(R * Math.cos(a), TY, R * Math.sin(a)));
  const pads = ANG.map((a, i) => { const p = k.cyl(0.17, 0.17, 0.025, std(T, ['#2f7fd0', '#d8a234', '#2a9a5a', '#d8402e'][i], { roughness: 0.4, emissive: ['#2f7fd0', '#d8a234', '#2a9a5a', '#d8402e'][i], emissiveIntensity: 0 }), ST[i].x, TY + 0.0125, ST[i].z, { seg: 32 }); return p; });
  // CARD: a big credit card on a stand (invented: no brand)
  const cardTex = (paid) => canvasTex(T, 680, 430, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a7ad8'); gr.addColorStop(1, '#1a3a8a'); rr(x, 0, 0, w, h, 40, null); x.fillStyle = gr; x.fill();
    x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(w * 0.85, h * 0.1, 220, 0, TAU); x.fill(); rr(x, 60, 120, 110, 84, 14, '#e8c860', 4, '#9a7a20'); txt(x, 'AIR MILES', 52, w - 60, 72, '#ffffff', 'right'); planeDraw(x, w - 340, 70, 30, '#ffffff', -0.2);
    txt(x, '4000 1234 5678 9010', 46, 60, 280, '#ffffff', 'left'); txt(x, 'J FLIER', 36, 60, 360, '#d8e6ff', 'left');
    if (paid) { x.save(); x.translate(w / 2, h / 2); x.rotate(-0.22); x.strokeStyle = '#ff3a2a'; x.lineWidth = 18; x.strokeRect(-210, -82, 420, 164); x.fillStyle = '#ff3a2a'; x.font = font(124); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PAID', 0, 8); x.restore(); } });
  const cardOn = (p, paid, ry) => { const s = k.group(p.x, TY + 0.025, p.z, ry); const sk = makeKit(T, s); sk.box(0.12, 0.03, 0.08, blk, 0, 0.015, 0, { r: 0.008 }); const cm = new T.MeshStandardMaterial({ map: cardTex(paid), roughness: 0.35 });
    sk.box(0.29, 0.183, 0.008, [blk, blk, blk, blk, cm, blk], 0, 0.12, 0, { r: 0.004, rot: [-0.25, 0, 0] }); return s; };
  cardOn(ST[0], false, 0.5); cardOn(ST[3], true, 0);
  // COINS: an open box of coins
  { const b = o.openBox ? o.openBox() : coinBox(T), bh = b.userData.H || 0.22; b.position.set(ST[1].x, TY + 0.025, ST[1].z); b.rotation.y = 0.15; b.scale.setScalar(0.24 / (b.userData.W || 0.32) * 1.1); g.add(b);
    if (!o.openBox) { const h = coinHeap(T, 70, 0.24, 0.17, 0.05, 7); h.position.set(ST[1].x, TY + 0.025 + bh * b.scale.x - 0.01, ST[1].z); h.rotation.y = 0.15; g.add(h); } else if (b.userData.fill) b.userData.fill(1); }
  // BANK: a little bank with columns
  { const b = k.group(ST[2].x, TY + 0.025, ST[2].z, -0.5); const bk = makeKit(T, b), stone = std(T, '#ece6da', { roughness: 0.6 }), roof = std(T, '#c8bfae');
    bk.box(0.3, 0.03, 0.22, stone, 0, 0.015, 0, { r: 0.004 }); for (let i = 0; i < 4; i++) bk.cyl(0.016, 0.016, 0.16, stone, -0.105 + i * 0.07, 0.11, 0.075, { seg: 10 }); bk.box(0.26, 0.16, 0.13, std(T, '#d8cfbe'), 0, 0.11, -0.02, { r: 0.004 });
    const tri = new T.Shape(); tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, 0.08); tri.closePath(); bk.ext(tri, 0.22, roof, 0, 0.19, 0, { bevel: 0.004 }); bk.box(0.32, 0.025, 0.23, roof, 0, 0.2, 0, { r: 0.004 });
    const bt = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#d8cfbe'; x.fillRect(0, 0, w, h); txt(x, 'BANK', 44, w / 2, h / 2 + 2, '#5a4a30'); }); bk.box(0.16, 0.035, 0.004, printed(T, bt), 0, 0.165, 0.113, { r: 0, cast: false }); bk.box(0.06, 0.09, 0.004, std(T, '#5a3a22'), 0, 0.075, 0.046, { r: 0, cast: false }); }
  // the MILES counter in the middle: a board on a post, a plane on a pad on top
  // the MILES counter: a scoreboard on a floor stand behind the table, right of the flier; the plane sits on top and takes off
  const MX = 0.78, MZ = -1.45, MW = 0.62, MH = o.board ? MW * 528 / 256 * 0.55 : 0.36, MY = 1.62;
  const mc = k.group(MX, 0, MZ, -0.3); const mk = makeKit(T, mc); for (const x of [-0.18, 0.18]) mk.box(0.035, MY - MH / 2, 0.035, steel, x, (MY - MH / 2) / 2, 0, { r: 0.006 }); mk.box(0.5, 0.03, 0.3, blk, 0, 0.015, 0, { r: 0.008 });
  const BOARD = o.board || null; if (BOARD) { BOARD.position.set(0, MY, 0.03); BOARD.scale.setScalar(MW / 0.9); mc.add(BOARD); } else mk.box(MW + 0.04, MH + 0.04, 0.05, blk, 0, MY, 0, { r: 0.02 });
  const M = liveTex(T, 640, 320), drawM = (n) => { const x = M.x, w = 640, h = 320; x.fillStyle = '#0c1430'; x.fillRect(0, 0, w, h); rr(x, 14, 14, w - 28, h - 28, 26, null, 8, '#ffd23a'); txt(x, 'MILES', 60, w / 2, 70, '#ffd23a'); txt(x, comma(n), 132, w / 2, 200, '#ffffff'); M.t.needsUpdate = true; };
  const ms = new T.Mesh(new T.PlaneGeometry(MW, MH), screen(T, M.t, 1)); ms.position.set(0, MY, 0.027); ms.userData.noInk = true; ms.userData.noCheck = true; mc.add(ms); if (BOARD) ms.visible = false;
  const PY = MY + MH / 2 + 0.06; mk.box(0.22, 0.02, 0.14, std(T, '#3a3e48'), 0, PY - 0.03, 0.02, { r: 0.004 });
  const plane = new T.Group(); mc.add(plane); { const pk = makeKit(T, plane), wh = std(T, '#f6f6f2', { roughness: 0.35 }), bl = std(T, '#2a6fdc', { roughness: 0.4 });
    pk.cyl(0.022, 0.016, 0.2, wh, 0, 0, 0, { rot: [0, 0, PI / 2], seg: 14 }); pk.sph(0.022, wh, 0.1, 0, 0, { seg: 12 }); pk.box(0.07, 0.006, 0.26, bl, -0.005, 0, 0, { r: 0.002 }); pk.box(0.04, 0.006, 0.1, bl, -0.09, 0.005, 0, { r: 0.002 }); pk.box(0.04, 0.05, 0.006, bl, -0.095, 0.03, 0, { r: 0.002 }); }
  plane.userData.noCheck = true;
  // the token: a stack of coins with a $1,000 tag, riding the ring
  const tok = new T.Group(); g.add(tok); { const im = new T.InstancedMesh(coinGeo(T, 0.05), coinMat(T), 6), q = new T.Object3D(); for (let i = 0; i < 6; i++) { q.position.set(0.004 * Math.sin(i * 2.1), 0.0045 + i * 0.0085, 0.004 * Math.cos(i * 1.7)); q.rotation.set(-PI / 2, 0, i * 0.7); q.updateMatrix(); im.setMatrixAt(i, q.matrix); } im.castShadow = true; tok.add(im); }
  const tTag = pill(T, '$1,000', '#ffd23a', INKC, 0.075); tTag.position.y = 0.14; tok.add(tTag); tok.userData.noCheck = true;
  // station labels and the equals sign
  const LB = [pill(T, 'CARD', '#2f7fd0', '#ffffff', 0.07), pill(T, 'COINS', '#d8a234', '#ffffff', 0.07), pill(T, 'BANK', '#2a9a5a', '#ffffff', 0.07), pill(T, 'CARD PAID', '#d8402e', '#ffffff', 0.07)];
  LB.forEach((l, i) => { l.position.set(ST[i].x * 1.1, TY + (i === 1 ? 0.33 : i === 2 ? 0.34 : 0.3), ST[i].z * 1.1); g.add(l); });
  const EQ = pill(T, '$1,000 = $1,000', '#ffffff', INKC, 0.09); EQ.position.set(-0.22, TY + 0.42, -0.22); g.add(EQ);
  // set dressing: two light stands, a floor cable, spot cones
  for (const [x, z] of [[-2.2, -0.8], [2.3, -0.9]]) { const s = k.group(x, 0, z, 0); const sk = makeKit(T, s); for (let i = 0; i < 3; i++) sk.box(0.025, 0.9, 0.025, blk, 0.18 * Math.cos(i * 2.1), 0.42, 0.18 * Math.sin(i * 2.1), { r: 0.005, rot: [0.3 * Math.sin(i * 2.1), 0, -0.3 * Math.cos(i * 2.1)] }); sk.cyl(0.02, 0.02, 1.6, steel, 0, 1.6, 0, { seg: 8 }); sk.box(0.3, 0.26, 0.24, blk, 0, 2.45, 0.05, { r: 0.03, rot: [0.5, 0, 0] }); }
  const glowM = new T.MeshBasicMaterial({ color: '#9ab4ff', transparent: true, opacity: 0.06, depthWrite: false, toneMapped: false, side: T.DoubleSide }); const cone = new T.Mesh(new T.ConeGeometry(1.0, 3.6, 32, 1, true), glowM); cone.position.set(0, 2.7, 0); ghost(cone); g.add(cone);
  let lastN = -1; const tmpQ = new T.Quaternion();
  const set = ({ t = 0, lap = 0, flow = 0.5, miles = 0, plane: pl = 0, lit = 1, eq = 0, tags = 1 } = {}) => {
    ringT.offset.x = frac(-t * (0.04 + 0.12 * flow));
    const a = PI + lap * TAU, bob = 0.012 * Math.abs(Math.sin(lap * TAU * 4)); tok.position.set(R * Math.cos(a), TY + 0.004 + bob, R * Math.sin(a)); tok.rotation.y = -a;
    const near = (i) => { const d = Math.abs(Math.atan2(Math.sin(a - ANG[i]), Math.cos(a - ANG[i]))); return clamp(1 - d / 0.6); };
    pads.forEach((p, i) => { p.material.emissiveIntensity = (0.15 + 0.85 * near(i)) * lit; });
    LB.forEach((l, i) => { const s = (0.7 + 0.3 * tags) * (1 + 0.25 * near(i)); l.visible = tags > 0.02; l.scale.setScalar(Math.max(0.01, s * tags)); });
    EQ.visible = eq > 0.02; EQ.scale.setScalar(Math.max(0.01, eq * (1 + 0.2 * Math.exp(-6 * Math.max(0, eq - 0.999)) * 0)));
    const n = Math.round(miles); if (BOARD) BOARD.userData.set(n, pl); else if (n !== lastN) { drawM(n); lastN = n; }
    const up = ease(0, 1, pl), ang = up * 1.2; plane.position.set(-0.45 * up, PY + 0.02 + 0.6 * up * up + 0.02 * Math.sin(t * 5) * up, 0.1 * up); plane.rotation.set(0.25 * up * Math.sin(t * 3), PI - 0.3 * up, -0.4 * up); plane.visible = true; void ang; void tmpQ; };
  const face = (cam) => { for (const l of [...LB, EQ, tTag]) { l.parent.updateMatrixWorld(true); const pq = l.parent.getWorldQuaternion(new T.Quaternion()).invert(); l.quaternion.copy(pq.multiply(cam.quaternion)); } };
  set({});
  const marks = { flier: new T.Vector3(-0.05, 0, -1.08), centre: new T.Vector3(0, TY, 0), st: ST, tableY: TY, R, miles: new T.Vector3(MX, MY, MZ) };
  return done(g, { kind: 'loop10', bg: new T.Color('#0e1530'), update: (t) => { ringT.offset.x = frac(-t * 0.1); }, set, face, marks, classes: { marble: [floor], wall: [wall, wallD], paint: [blk, rim], wood: [wood], metal: [steel] }, mirror: [floor] }); }

// ---- the den (2008): the order page on a big monitor, the wall of boxes ---------------------------------------------------------
export async function den(T, o = {}) { const g = new T.Group(); g.name = 'den10'; const k = makeKit(T, g), BZ = -1.8, HH = 2.7;
  const floor = std(T, '#b88a5a', { roughness: 0.5 }), wall = std(T, '#e6dcc6'), wallD = std(T, '#c8b89a'), desk = std(T, '#8a5e3a', { roughness: 0.5 }), blk = std(T, '#22232a', { roughness: 0.5 }), steel = std(T, '#b8bec8', { roughness: 0.3, metalness: 0.7 }), cloth = std(T, '#5a7a9a', { roughness: 0.95 }), plantM = std(T, '#3a8a4a', { roughness: 0.7 });
  k.box(10, 0.1, 8, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(10, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(0.12, HH, 8, wall, -2.45, HH / 2, 1, { r: 0, cast: false }); k.box(10, 0.1, 0.03, wallD, 0, 0.05, BZ + 0.015, { r: 0, cast: false });
  // window on the left wall (x -2.39), with a view
  const vw = canvasTex(T, 512, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aaaf0'); gr.addColorStop(1, '#d8eefc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#7ac05a'; x.fillRect(0, h * 0.7, w, h * 0.3); x.fillStyle = '#ffffff'; for (const [a, b] of [[120, 120], [360, 200]]) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(a + i * 34, b + (i % 2) * 8, 30, 0, TAU); x.fill(); } });
  const view = new T.Mesh(new T.PlaneGeometry(1.2, 1.2), basic(T, '#ffffff', { map: vw })); view.position.set(-2.385, 1.6, -0.6); view.rotation.y = PI / 2; ghost(view); g.add(view);
  for (const [dy, dz, w, h] of [[0.63, 0, 0.08, 1.34], [-0.63, 0, 0.08, 1.34]]) k.box(0.08, w, h, std(T, '#f4f2ec'), -2.37, 1.6 + dy, -0.6 + dz, { r: 0.01 }); for (const dz of [-0.63, 0.63]) k.box(0.08, 1.34, 0.08, std(T, '#f4f2ec'), -2.37, 1.6, -0.6 + dz, { r: 0.01 });
  k.box(0.06, 1.2, 0.04, std(T, '#f4f2ec'), -2.37, 1.6, -0.6, { r: 0.005 });
  // desk against the back wall, a big monitor, keyboard, mouse, mug, lamp
  k.box(1.6, 0.05, 0.75, desk, 0.2, 0.735, BZ + 0.45, { r: 0.012 }); for (const x of [-0.55, 0.95]) for (const z of [BZ + 0.12, BZ + 0.78]) k.box(0.05, 0.71, 0.05, blk, x, 0.355, z, { r: 0.008 });
  const SW = 0.92, SH = 0.56, SX = 0.2, SY = 1.12, SZ = BZ + 0.32; k.box(SW + 0.05, SH + 0.05, 0.04, blk, SX, SY, SZ - 0.02, { r: 0.012 }); k.box(0.07, 0.3, 0.05, blk, SX, 0.9, SZ - 0.06, { r: 0.01 }); k.box(0.32, 0.015, 0.22, blk, SX, 0.767, SZ - 0.04, { r: 0.006 });
  const S = liveTex(T, 1280, 780); const sm = new T.Mesh(new T.PlaneGeometry(SW, SH), screen(T, S.t, 0.97)); sm.position.set(SX, SY, SZ + 0.001); sm.userData.noInk = true; sm.userData.noCheck = true; g.add(sm);
  k.box(0.5, 0.02, 0.16, std(T, '#e8e8ec', { roughness: 0.5 }), SX - 0.05, 0.77, BZ + 0.62, { r: 0.006 }); const mouse = k.box(0.06, 0.025, 0.1, std(T, '#e8e8ec', { roughness: 0.4 }), SX + 0.38, 0.772, BZ + 0.62, { r: 0.012 });
  k.cyl(0.04, 0.035, 0.1, std(T, '#d8402e', { roughness: 0.4 }), SX - 0.5, 0.81, BZ + 0.6, { seg: 14 });
  { const l = k.group(SX + 0.62, 0.76, BZ + 0.3, -0.4); const lk = makeKit(T, l); lk.cyl(0.08, 0.09, 0.02, blk, 0, 0.01, 0, { seg: 14 }); lk.cyl(0.012, 0.012, 0.45, steel, 0, 0.23, 0, { seg: 8, rot: [0.25, 0, 0] }); lk.cyl(0.05, 0.08, 0.1, std(T, '#2f7fd0'), 0, 0.46, 0.1, { seg: 14, rot: [0.9, 0, 0] }); }
  // a bookcase, a rug, a plant
  { const b = k.group(-1.85, 0, BZ + 0.2, 0); const bk = makeKit(T, b); bk.box(0.8, 1.9, 0.32, desk, 0, 0.95, 0, { r: 0.01 }); for (let i = 0; i < 4; i++) { bk.box(0.74, 0.02, 0.3, std(T, '#6a4428'), 0, 0.35 + i * 0.42, 0.01, { r: 0.004 }); for (let j = 0; j < 7; j++) bk.box(0.07, 0.28 - 0.05 * hash(i * 9 + j), 0.22, std(T, ['#c8402e', '#2f7fd0', '#e8b830', '#2a9a5a', '#7a2a8a'][(i + j) % 5]), -0.3 + j * 0.095, 0.36 + i * 0.42 + 0.14, 0.03, { r: 0.006 }); } }
  k.box(2.4, 0.01, 1.6, cloth, 0.3, 0.005, 0.2, { r: 0, cast: false });
  { const p = k.group(1.55, 0, BZ + 0.3, 0); const pk = makeKit(T, p); pk.cyl(0.18, 0.14, 0.4, std(T, '#c8643a'), 0, 0.2, 0, { seg: 16 }); for (let i = 0; i < 9; i++) { const a = i * 2.4; pk.sph(0.2, plantM, Math.cos(a) * 0.14, 0.6 + (i % 3) * 0.2, Math.sin(a) * 0.14, { s: [1, 1.4, 1] }); } }
  // the wall of boxes on the right (3 columns x 4 rows), filling from the bottom
  const BX = []; for (let i = 0; i < 12; i++) { const b = o.box ? o.box() : coinBox(T), c = i % 3, r = Math.floor(i / 3), bw = b.userData.W || 0.32, bh = b.userData.H || 0.22; b.position.set(1.2 + c * (bw + 0.02), r * bh, -1.5 + 0.02 * hash(i)); b.rotation.y = 0.08 * (hash(i + 3) - 0.5); b.userData.rest = b.position.clone(); g.add(b); BX.push(b); }
  // the order page (invented): a quantity box, the MAX stamp, the ORDER button, extra order windows
  const draw = (stampK, pops, cu, cv, click) => { const x = S.x, w = 1280, h = 780; x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3a6a'; x.fillRect(0, 0, w, 96); txt(x, 'DOLLAR COINS DIRECT', 46, 40, 50, '#ffffff', 'left'); txt(x, 'FREE DELIVERY', 34, w - 40, 50, '#ffd23a', 'right');
    rr(x, 60, 140, 520, 500, 24, '#ffffff', 4, '#c8d0da'); x.fillStyle = '#d9a738'; x.beginPath(); x.arc(320, 330, 130, 0, TAU); x.fill(); x.strokeStyle = '#8a5e16'; x.lineWidth = 10; x.stroke(); txt(x, '$1', 110, 320, 336, '#8a5e16'); txt(x, '$1 COINS, BOX OF 1,000', 30, 320, 560, INKC); txt(x, '$1,000', 40, 320, 604, '#2a9a5a');
    txt(x, 'QUANTITY', 40, 640, 200, INKC, 'left'); rr(x, 640, 240, 300, 110, 16, '#ffffff', 6, '#1f3a6a'); txt(x, '10', 76, 790, 298, INKC);
    rr(x, 640, 420, 420, 120, 60, click > 0 ? '#3ac26a' : '#2a9a5a'); txt(x, 'ORDER', 62, 850, 482, '#ffffff');
    if (stampK > 0) { const s = 1 + 1.8 * (1 - stampK); x.save(); x.globalAlpha = Math.min(1, stampK * 1.6); x.translate(820, 300); x.rotate(-0.18); x.scale(s * 1.15, s * 1.15); x.strokeStyle = '#e0201a'; x.lineWidth = 16; x.strokeRect(-150, -70, 300, 140); x.fillStyle = '#e0201a'; x.font = font(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MAX', 0, 8); x.restore(); }
    for (let i = 0; i < pops; i++) { const px = 140 + i * 150, py = 150 + i * 92; x.fillStyle = 'rgba(0,0,0,.25)'; rr(x, px + 12, py + 12, 560, 330, 18, 'rgba(0,0,0,.22)'); rr(x, px, py, 560, 330, 18, '#ffffff', 5, '#1f3a6a'); x.fillStyle = '#1f3a6a'; x.beginPath(); x.roundRect(px, py, 560, 64, [18, 18, 0, 0]); x.fill();
      txt(x, 'ORDER #' + (i + 2), 34, px + 24, py + 33, '#ffffff', 'left'); txt(x, 'QTY  10', 44, px + 280, py + 140, INKC); rr(x, px + 150, py + 210, 260, 80, 40, '#2a9a5a'); txt(x, 'ORDER', 40, px + 280, py + 251, '#ffffff'); }
    const X0 = cu * w, Y0 = cv * h; x.fillStyle = '#ffffff'; x.strokeStyle = INKC; x.lineWidth = 5; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X0, Y0 + 70); x.lineTo(X0 + 18, Y0 + 54); x.lineTo(X0 + 32, Y0 + 84); x.lineTo(X0 + 44, Y0 + 78); x.lineTo(X0 + 30, Y0 + 50); x.lineTo(X0 + 52, Y0 + 48); x.closePath(); x.fill(); x.stroke();
    S.t.needsUpdate = true; };
  const set = ({ t = 0, stamp: st = 0, pops = 0, cur = [0.7, 0.62], click = 0, boxes = 6 } = {}) => {
    const key = [Math.round(st * 20), Math.floor(pops), Math.round(cur[0] * 300), Math.round(cur[1] * 300), click > 0 ? 1 : 0].join(); if (key !== S.key) { draw(Math.round(st * 20) / 20, Math.floor(pops), Math.round(cur[0] * 300) / 300, Math.round(cur[1] * 300) / 300, click); S.key = key; }
    BX.forEach((b, i) => { const k2 = clamp(boxes - i); b.visible = k2 > 0.001; const drop = 1 - ease(0, 1, k2); b.position.copy(b.userData.rest); b.position.y += 0.35 * drop * drop; }); mouse.position.x = SX + 0.38 + 0.03 * (cur[0] - 0.7); mouse.position.z = BZ + 0.62 + 0.03 * (cur[1] - 0.6); void t; };
  set({});
  const marks = { flier: new T.Vector3(SX + 0.18, 0, BZ + 1.25), screen: new T.Vector3(SX, SY, SZ), mouse: new T.Vector3(SX + 0.38, 0.785, BZ + 0.62), keys: new T.Vector3(SX - 0.05, 0.785, BZ + 0.62), stack: new T.Vector3(1.6, 0, -1.5), deskY: 0.76 };
  return done(g, { kind: 'den10', bg: new T.Color('#c8bca8'), set, marks, boxes: BX, classes: { wood: [floor, desk], wall: [wall, wallD], paint: [blk], metal: [steel], cloth: [cloth, plantM] }, mirror: [floor] }); }

// ---- the 2011 government office ----------------------------------------------------------------------------------------------
export async function office(T) { const g = new T.Group(); g.name = 'office11'; const k = makeKit(T, g), BZ = -2.2, HH = 3.0, DY = 0.76;
  const carpet = std(T, '#5a6a7e', { roughness: 0.95 }), wall = std(T, '#d8dccb'), dado = std(T, '#7a5a3a', { roughness: 0.55 }), wood = std(T, '#6a4426', { roughness: 0.45 }), woodL = std(T, '#9a6a3e', { roughness: 0.5 }), steel = std(T, '#a8aeb8', { roughness: 0.35, metalness: 0.6 }), grey = std(T, '#7e8692', { roughness: 0.45 }), blk = std(T, '#22232a', { roughness: 0.5 }), green = std(T, '#2a6a4a', { roughness: 0.6 });
  k.box(10, 0.1, 8, carpet, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(10, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(10, 0.95, 0.04, dado, 0, 0.475, BZ + 0.02, { r: 0, cast: false }); k.box(10, 0.05, 0.06, woodL, 0, 0.97, BZ + 0.03, { r: 0.008, cast: false });
  k.box(0.12, HH, 8, wall, -3.0, HH / 2, 1, { r: 0, cast: false });
  // window with a city view and half-closed blinds
  const vw = canvasTex(T, 512, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ab0ea'); gr.addColorStop(1, '#e0f0fc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 9; i++) { const bw = 40 + r() * 50, bh = 150 + r() * 250, bx = i * 60 - 10; x.fillStyle = ['#b8c4d4', '#c8ccd8', '#a8b4c8'][i % 3]; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = 'rgba(255,255,255,.4)'; for (let j = 0; j < bh / 24; j++) x.fillRect(bx + 6, h - bh + 10 + j * 24, bw - 12, 8); } });
  const view = new T.Mesh(new T.PlaneGeometry(1.5, 1.4), basic(T, '#ffffff', { map: vw })); view.position.set(-1.3, 1.75, BZ + 0.005); ghost(view); g.add(view);
  for (const dx of [-0.78, 0.78]) k.box(0.07, 1.5, 0.08, std(T, '#f4f2ec'), -1.3 + dx, 1.75, BZ + 0.03, { r: 0.01 }); for (const dy of [-0.73, 0.73]) k.box(1.62, 0.07, 0.08, std(T, '#f4f2ec'), -1.3, 1.75 + dy, BZ + 0.03, { r: 0.01 });
  for (let i = 0; i < 9; i++) k.box(1.5, 0.018, 0.03, std(T, '#efe8d6', { roughness: 0.6 }), -1.3, 2.42 - i * 0.075, BZ + 0.06, { r: 0.004, rot: [0.6, 0, 0], cast: false });
  // the invented MINT badge (no seal, no eagle): a gold coin ring with a star and the word MINT
  const badge = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#d8dccb'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3a6a'; x.beginPath(); x.arc(256, 256, 236, 0, TAU); x.fill(); x.strokeStyle = '#e2b440'; x.lineWidth = 22; x.beginPath(); x.arc(256, 256, 200, 0, TAU); x.stroke();
    x.fillStyle = '#e2b440'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 40 : 96; x.lineTo(256 + Math.cos(a) * r, 200 + Math.sin(a) * r); } x.fill(); txt(x, 'MINT', 96, 256, 340, '#ffffff'); });
  k.box(0.7, 0.7, 0.02, printed(T, badge, { rough: 0.45 }), 0.9, 2.05, BZ + 0.02, { r: 0, cast: false });
  // the wall clock: the second hand turns (update)
  const clk = k.group(2.05, 2.25, BZ + 0.03, 0); const ckk = makeKit(T, clk); ckk.cyl(0.2, 0.2, 0.04, std(T, '#f6f4ee'), 0, 0, 0.02, { rot: [PI / 2, 0, 0], seg: 28 }); ckk.cyl(0.215, 0.215, 0.03, blk, 0, 0, 0.0, { rot: [PI / 2, 0, 0], seg: 28 });
  for (let i = 0; i < 12; i++) ckk.box(0.012, 0.035, 0.005, blk, 0.165 * Math.sin(i * PI / 6), 0.165 * Math.cos(i * PI / 6), 0.043, { r: 0, rot: [0, 0, -i * PI / 6], cast: false });
  ckk.box(0.012, 0.1, 0.005, blk, 0.035, 0.035, 0.046, { r: 0, rot: [0, 0, -0.8], cast: false }); const sec = new T.Group(); sec.position.z = 0.05; clk.add(sec); makeKit(T, sec).box(0.006, 0.17, 0.004, std(T, '#d02a20'), 0, 0.06, 0, { r: 0, cast: false });
  // filing cabinets and a bookcase of binders
  for (const x of [1.6, 2.1]) { const f = k.group(x, 0, BZ + 0.3, 0); const fk = makeKit(T, f); fk.box(0.46, 1.32, 0.6, grey, 0, 0.66, 0, { r: 0.01 }); for (let i = 0; i < 4; i++) { fk.box(0.42, 0.29, 0.02, steel, 0, 0.18 + i * 0.32, 0.305, { r: 0.006 }); fk.box(0.12, 0.025, 0.03, blk, 0, 0.27 + i * 0.32, 0.32, { r: 0.006 }); } }
  { const b = k.group(-2.4, 0, BZ + 0.2, 0); const bk = makeKit(T, b); bk.box(0.9, 2.1, 0.34, wood, 0, 1.05, 0, { r: 0.01 }); for (let i = 0; i < 5; i++) { bk.box(0.84, 0.02, 0.32, woodL, 0, 0.3 + i * 0.4, 0.01, { r: 0.004 }); for (let j = 0; j < 8; j++) bk.box(0.075, 0.3, 0.24, std(T, ['#1f3a6a', '#7a1e22', '#2a6a4a', '#d8c8a0'][(i * 3 + j) % 4], { roughness: 0.6 }), -0.34 + j * 0.097, 0.3 + i * 0.4 + 0.16, 0.03, { r: 0.006 }); } }
  // the desk: top y DY, x -0.85..0.85, z -1.0..-0.2; drawers, a green lamp, a phone, an in-tray, a nameplate, a pen pot
  k.box(1.75, 0.05, 0.85, wood, 0, DY - 0.025, -0.6, { r: 0.012 }); k.box(0.5, DY - 0.05, 0.8, wood, -0.6, (DY - 0.05) / 2, -0.62, { r: 0.01 }); k.box(0.5, DY - 0.05, 0.8, wood, 0.6, (DY - 0.05) / 2, -0.62, { r: 0.01 }); k.box(0.7, 0.5, 0.03, woodL, 0, DY - 0.3, -0.25, { r: 0.006 });
  for (const x of [-0.6, 0.6]) for (let i = 0; i < 3; i++) k.box(0.06, 0.02, 0.02, std(T, '#d8b24a', { metalness: 0.6, roughness: 0.3 }), x, 0.2 + i * 0.2, -0.21, { r: 0.004 });
  { const l = k.group(-0.66, DY, -0.88, 0.3); const lk = makeKit(T, l); lk.cyl(0.07, 0.08, 0.02, std(T, '#d8b24a', { metalness: 0.6, roughness: 0.3 }), 0, 0.01, 0, { seg: 14 }); lk.cyl(0.01, 0.01, 0.32, std(T, '#d8b24a', { metalness: 0.6, roughness: 0.3 }), 0, 0.17, 0, { seg: 8 }); lk.cyl(0.04, 0.04, 0.3, green, 0, 0.35, 0.05, { rot: [0, 0, PI / 2], seg: 16 }); }
  k.box(0.2, 0.06, 0.16, blk, 0.68, DY + 0.03, -0.85, { r: 0.02 }); k.box(0.2, 0.03, 0.05, blk, 0.68, DY + 0.075, -0.85, { r: 0.012 });
  for (let i = 0; i < 2; i++) { k.box(0.3, 0.012, 0.36, grey, 0.5, DY + 0.006 + i * 0.07, -0.55, { r: 0.004 }); for (const x of [0.36, 0.64]) k.box(0.012, 0.07, 0.012, grey, x, DY + 0.035 + i * 0.07, -0.55, { r: 0 }); } k.box(0.26, 0.02, 0.32, std(T, '#fbf8ee', { roughness: 0.9 }), 0.5, DY + 0.09, -0.55, { r: 0.002 });
  const np = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#2a2226'; x.fillRect(0, 0, w, h); txt(x, 'DIRECTOR', 54, w / 2, h / 2 + 2, '#e2c46a'); }); k.box(0.3, 0.06, 0.04, printed(T, np, { rough: 0.4 }), 0.12, DY + 0.03, -0.26, { r: 0.005, rot: [-0.3, 0, 0] });
  k.cyl(0.035, 0.03, 0.1, blk, 0.32, DY + 0.05, -0.93, { seg: 12 }); for (let i = 0; i < 3; i++) k.cyl(0.004, 0.004, 0.13, std(T, ['#2f7fd0', '#d8402e', '#1c1c24'][i]), 0.32 + 0.01 * (i - 1), DY + 0.12, -0.93, { seg: 6, rot: [0.1 * (i - 1), 0, 0.12 * (i - 1)] });
  // the office chair behind the desk (pushed back), the desk fan on the cabinet (oscillates)
  { const c = k.group(-0.45, 0, -1.65, 0.4); const ck = makeKit(T, c); ck.box(0.5, 0.08, 0.48, blk, 0, 0.5, 0, { r: 0.03 }); ck.box(0.48, 0.62, 0.08, blk, 0, 0.86, -0.22, { r: 0.04 }); ck.cyl(0.03, 0.03, 0.4, steel, 0, 0.27, 0, { seg: 8 }); for (let i = 0; i < 5; i++) ck.box(0.3, 0.03, 0.04, steel, 0.15 * Math.cos(i * 1.26), 0.06, 0.15 * Math.sin(i * 1.26), { r: 0.006, rot: [0, -i * 1.26, 0] }); }
  const fan = k.group(1.6, 1.32, BZ + 0.3, -0.5); const fk = makeKit(T, fan); fk.cyl(0.08, 0.09, 0.03, blk, 0, 0.015, 0, { seg: 14 }); fk.cyl(0.012, 0.012, 0.2, steel, 0, 0.11, 0, { seg: 8 });
  const head = new T.Group(); head.position.y = 0.24; fan.add(head); const hk = makeKit(T, head); hk.cyl(0.05, 0.05, 0.07, blk, 0, 0, -0.03, { rot: [PI / 2, 0, 0], seg: 14 }); hk.cyl(0.14, 0.14, 0.012, steel, 0, 0, 0.05, { rot: [PI / 2, 0, 0], seg: 24, open: true });
  const blades = new T.Group(); blades.position.z = 0.04; head.add(blades); const bk = makeKit(T, blades); for (let i = 0; i < 3; i++) bk.box(0.12, 0.05, 0.004, std(T, '#cfe0f0', { roughness: 0.4 }), 0.065 * Math.cos(i * TAU / 3), 0.065 * Math.sin(i * TAU / 3), 0, { r: 0.01, rot: [0, 0.25, i * TAU / 3], cast: false });
  // a plant and a coat stand
  { const p = k.group(-0.95, 0, BZ + 0.35, 0); const pk = makeKit(T, p); pk.cyl(0.18, 0.15, 0.42, std(T, '#b8643a'), 0, 0.21, 0, { seg: 16 }); for (let i = 0; i < 10; i++) { const a = i * 2.4; pk.sph(0.2, green, Math.cos(a) * 0.15, 0.65 + (i % 3) * 0.22, Math.sin(a) * 0.15, { s: [1, 1.5, 1] }); } }
  const update = (t) => { sec.rotation.z = -Math.floor(t) * TAU / 60 - ease(0, 0.15, frac(t)) * TAU / 60; head.rotation.y = 0.55 * Math.sin(t * 0.9); blades.rotation.z = t * 22; };
  const marks = { official: new T.Vector3(0.0, 0, -1.28), paper: new T.Vector3(-0.08, DY, -0.5), book: new T.Vector3(-0.42, DY, -0.55), stampRest: new T.Vector3(0.28, DY, -0.62), deskY: DY, deskFront: -0.2 };
  return done(g, { kind: 'office11', bg: new T.Color('#c8ccc0'), update, marks, classes: { cloth: [carpet, green], wall: [wall], wood: [dado, wood, woodL], metal: [steel], paint: [grey, blk] }, mirror: [] }); }

// ---- a plane cabin, the window seat --------------------------------------------------------------------------------------------
export async function cabin(T) { const g = new T.Group(); g.name = 'cabin10'; const k = makeKit(T, g), WX = -0.92, H = 2.15;
  const carpet = std(T, '#3a4a7a', { roughness: 0.95 }), wall = std(T, '#ece8de', { roughness: 0.55 }), wallD = std(T, '#c8c2b4', { roughness: 0.55 }), seatC = std(T, '#2a4a8a', { roughness: 0.9 }), seatD = std(T, '#1e2e5a', { roughness: 0.9 }), head_ = std(T, '#e8e4d8', { roughness: 0.9 }), steel = std(T, '#b8bec8', { roughness: 0.3, metalness: 0.7 }), blk = std(T, '#22232a', { roughness: 0.5 }), bin = std(T, '#f2efe6', { roughness: 0.5 });
  k.box(4, 0.1, 9, carpet, 0.6, -0.05, -0.5, { r: 0, cls: 'silhouette' });
  // the window wall: panels with oval windows (x WX), sky outside streaming backwards
  const sky = liveTex(T, 512, 1024); { const x = sky.x, w = 512, h = 1024, gr = x.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5a9af0'); gr.addColorStop(1, '#cfe8fc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(4);
    for (let i = 0; i < 10; i++) { const cy = r() * h, cx = 260 + r() * 220, s = 0.6 + r() * 0.9; x.fillStyle = 'rgba(255,255,255,.95)'; for (let j = 0; j < 6; j++) { x.beginPath(); x.arc(cx + (r() - 0.5) * 80 * s, cy + (j - 2.5) * 34 * s, (40 + r() * 30) * s, 0, TAU); x.fill(); } } sky.t.needsUpdate = true; }
  sky.t.wrapT = T.RepeatWrapping;
  const wz = [-1.7, -0.85, 0.0, 0.85, 1.7];
  for (const z of wz) { const v = new T.Mesh(new T.PlaneGeometry(0.34, 0.48), basic(T, '#ffffff', { map: sky.t })); v.position.set(WX + 0.005, 1.08, z); v.rotation.y = PI / 2; ghost(v); g.add(v); v.material = v.material.clone(); v.material.map = sky.t; v.userData.z = z; }
  // the wall panel with oval holes (a Shape with holes)
  { const sh = new T.Shape(); sh.moveTo(-2.4, 0); sh.lineTo(2.4, 0); sh.lineTo(2.4, H); sh.lineTo(-2.4, H); sh.closePath(); for (const z of wz) { const ho = new T.Path(); ho.absellipse(z, 1.08, 0.15, 0.22, 0, TAU, false); sh.holes.push(ho); }
    const m = k.ext(sh, 0.06, wall, WX - 0.03, 0, 0, { bevel: 0.01, curve: 24 }); m.rotation.y = PI / 2; m.castShadow = false; m.userData.noCheck = true;
    for (const z of wz) { const ring = new T.Mesh(new T.TorusGeometry(1, 0.08, 8, 32), wallD); ring.scale.set(0.15, 0.22, 0.25); ring.position.set(WX + 0.03, 1.08, z); ring.rotation.y = PI / 2; ring.castShadow = false; ring.userData.noCheck = true; g.add(ring); }
    // the shade over each window (half up)
    for (const z of wz) k.box(0.01, 0.12, 0.3, wallD, WX + 0.045, 1.25, z, { r: 0.003, cast: false }); }
  // the curved upper wall, overhead bins, the ceiling and reading lights
  k.box(0.7, 0.36, 4.8, bin, WX + 0.4, 1.98, 0, { r: 0.05 }); k.box(0.02, 0.36, 4.8, wallD, WX + 0.76, 1.98, 0, { r: 0, cast: false }); for (const z of [-1.2, 0, 1.2]) k.box(0.01, 0.06, 0.25, steel, WX + 0.77, 1.9, z + 0.4, { r: 0.004, cast: false });
  k.box(3, 0.05, 4.8, wall, 0.6, H + 0.15, 0, { r: 0, cast: false });
  for (const z of [-0.85, 0.0, 0.85]) { k.box(0.5, 0.04, 0.2, wallD, WX + 0.42, 1.79, z + 0.22, { r: 0.01, cast: false }); for (let i = 0; i < 3; i++) { const b = k.cyl(0.018, 0.018, 0.01, basic(T, i === 0 && z === 0 ? '#fff6d0' : '#c8c4b8'), WX + 0.26 + i * 0.16, 1.765, z + 0.24, { seg: 10, cast: false }); ghost(b); } }
  // rows of three seats facing +z: window seat at x -0.6, middle -0.1, aisle 0.4; rows at z -0.85, 0 (ours), -1.7; nothing in front of ours (camera side)
  const SEATH = 0.46; let SEAT = null;
  const seatRow = (z, ours) => { const row = k.group(0, 0, z, 0); const rk = makeKit(T, row); rk.box(1.55, 0.05, 0.1, steel, -0.1, 0.18, 0.05, { r: 0.01 }); for (const x of [-0.75, 0.55]) rk.box(0.05, 0.18, 0.05, steel, x, 0.09, 0.05, { r: 0.008 });
    for (const [i, x] of [-0.6, -0.1, 0.4].entries()) { const s = new T.Group(); s.position.set(x, 0, 0); row.add(s); const sk = makeKit(T, s); sk.box(0.46, 0.14, 0.5, seatC, 0, SEATH - 0.07, 0.04, { r: 0.05 }); sk.box(0.46, 0.06, 0.5, seatD, 0, SEATH - 0.16, 0.04, { r: 0.02 });
      sk.box(0.46, 0.72, 0.14, seatC, 0, SEATH + 0.34, -0.23, { r: 0.06, rot: [-0.12, 0, 0] }); sk.box(0.34, 0.2, 0.02, head_, 0, SEATH + 0.6, -0.15, { r: 0.01, rot: [-0.12, 0, 0] });
      sk.box(0.05, 0.05, 0.4, seatD, 0.255, SEATH + 0.15, -0.02, { r: 0.02 }); if (i === 0) sk.box(0.05, 0.05, 0.4, seatD, -0.255, SEATH + 0.15, -0.02, { r: 0.02 });
      // the seat back pocket and tray on the back (seen by the row behind)
      sk.box(0.36, 0.3, 0.02, seatD, 0, SEATH + 0.15, -0.31, { r: 0.008, cast: false }); if (ours && i === 0) SEAT = s; } return row; };
  seatRow(0.0, true); seatRow(-0.85, false); seatRow(-1.7, false);
  // across the aisle, a row on the far side (seen in the background)
  for (const z of [0.3, -0.55, -1.4]) { const s = k.group(1.35, 0, z, 0); const sk = makeKit(T, s); for (const x of [0, 0.48]) { sk.box(0.46, 0.14, 0.5, seatC, x, SEATH - 0.07, 0.04, { r: 0.05 }); sk.box(0.46, 0.72, 0.14, seatC, x, SEATH + 0.34, -0.23, { r: 0.06, rot: [-0.12, 0, 0] }); sk.box(0.34, 0.2, 0.02, head_, x, SEATH + 0.6, -0.15, { r: 0.01, rot: [-0.12, 0, 0] }); } }
  const update = (t) => { sky.t.offset.y = frac(t * 0.35); };
  const marks = { seat: new T.Vector3(-0.6, 0, 0.04), seatH: SEATH, window: new T.Vector3(WX, 1.08, 0.0), aisle: new T.Vector3(0.95, 0, 0) };
  return done(g, { kind: 'cabin10', bg: new T.Color('#dfe6ee'), update, marks, seat: SEAT, classes: { cloth: [carpet, seatC, seatD, head_], wall: [wall, wallD, bin], metal: [steel], paint: [blk] }, mirror: [] }); }

// ---- the sandwich shop ---------------------------------------------------------------------------------------------------------
export async function deli(T) { const g = new T.Group(); g.name = 'deli10'; const k = makeKit(T, g), BZ = -1.9, HH = 3.0, CY = 0.95;
  const tile = std(T, '#e8e2d4', { roughness: 0.3 }), wall = std(T, '#f4e6c8'), tileW = std(T, '#ffffff', { roughness: 0.25 }), wood = std(T, '#a8703e', { roughness: 0.45 }), red = std(T, '#c8342a', { roughness: 0.45 }), steel = std(T, '#c0c6ce', { roughness: 0.25, metalness: 0.75 }), blk = std(T, '#22232a', { roughness: 0.5 }), green = std(T, '#2a8a5a', { roughness: 0.5 });
  const ft = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#2a2a30' : '#efe8da'; x.fillRect(i * 64, j * 64, 64, 64); } }); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(6, 4); tile.map = ft;
  k.box(9, 0.1, 7, tile, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(9, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false });
  const wt = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8d4cc'; x.lineWidth = 4; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(j * 64 + (i % 2) * 32, i * 32); x.lineTo(j * 64 + (i % 2) * 32, i * 32 + 32); x.stroke(); } });
  wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(6, 1); tileW.map = wt; k.box(9, 1.3, 0.03, tileW, 0, 0.95, BZ + 0.015, { r: 0, cast: false });
  // the menu board (invented shop, no brand) and a striped awning edge over the counter
  const menu = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#1e2a24'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a050'; x.lineWidth = 12; x.strokeRect(12, 12, w - 24, h - 24); txt(x, 'SANDWICHES', 64, w / 2, 70, '#ffd23a');
    const M = [['HAM & CHEESE', '4.50'], ['CHEESE & PICKLE', '3.90'], ['BLT', '4.80'], ['EGG & CRESS', '3.60'], ['TUNA', '4.20'], ['CLUB', '5.50']]; M.forEach(([a, b], i) => { const cx = i < 3 ? 60 : 540, y = 170 + (i % 3) * 100; txt(x, a, 38, cx, y, '#ffffff', 'left'); txt(x, b, 38, cx + 420, y, '#ffd23a', 'right'); }); });
  k.box(2.4, 1.2, 0.05, printed(T, menu, { rough: 0.6 }), -0.2, 2.2, BZ + 0.04, { r: 0.01, cast: false });
  const aw = canvasTex(T, 512, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8342a'; x.fillRect(i * 32, 0, 32, h); } }); aw.wrapS = T.RepeatWrapping; aw.repeat.set(3, 1); k.box(4.2, 0.22, 0.4, printed(T, aw, { rough: 0.7 }), -0.2, 2.95, BZ + 0.25, { r: 0.01, cast: false });
  // shelves behind with bread loaves and jars, a coffee machine, the OPEN sign
  for (const y of [1.5]) { k.box(1.2, 0.04, 0.3, wood, 1.6, y, BZ + 0.17, { r: 0.006 }); for (let i = 0; i < 5; i++) k.sph(0.09, std(T, '#d89a50', { roughness: 0.85 }), 1.1 + i * 0.24, y + 0.08, BZ + 0.17, { s: [1.6, 0.8, 0.9], seg: 12 }); }
  k.box(1.2, 0.04, 0.3, wood, 1.6, 1.95, BZ + 0.17, { r: 0.006 }); for (let i = 0; i < 6; i++) { k.cyl(0.06, 0.06, 0.16, std(T, ['#e8b830', '#c8342a', '#6ac040'][i % 3], { roughness: 0.3 }), 1.08 + i * 0.2, 2.05, BZ + 0.17, { seg: 12 }); k.cyl(0.062, 0.062, 0.03, std(T, '#f4f2ec'), 1.08 + i * 0.2, 2.145, BZ + 0.17, { seg: 12 }); }
  { const c = k.group(-1.85, CY, -1.25, 0.15); const cm = makeKit(T, c); cm.box(0.5, 0.55, 0.45, steel, 0, 0.275, 0, { r: 0.03 }); cm.box(0.44, 0.08, 0.3, blk, 0, 0.5, 0.08, { r: 0.02 }); cm.cyl(0.02, 0.02, 0.08, blk, -0.1, 0.22, 0.2, { seg: 8 }); cm.cyl(0.02, 0.02, 0.08, blk, 0.1, 0.22, 0.2, { seg: 8 }); cm.cyl(0.045, 0.035, 0.09, std(T, '#ffffff'), 0, 0.05, 0.16, { seg: 12 }); }
  const os = canvasTex(T, 512, 200, (x, w, h) => { x.fillStyle = '#0c0c14'; x.fillRect(0, 0, w, h); x.shadowColor = '#ff3a6a'; x.shadowBlur = 30; txt(x, 'OPEN', 130, w / 2, h / 2 + 6, '#ff5a8a'); });
  const openM = new T.MeshBasicMaterial({ map: os, toneMapped: false }); const openS = k.box(0.7, 0.28, 0.03, openM, -2.6, 2.0, BZ + 0.04, { r: 0.01, cast: false }); openS.userData.noCheck = true;
  // the counter (top CY, x -1.4..1.2, front face z -0.15), the glass case of sandwiches on the right part, a till
  k.box(2.6, CY - 0.05, 0.62, red, -0.1, (CY - 0.05) / 2, -0.47, { r: 0.012 }); k.box(2.7, 0.05, 0.7, wood, -0.1, CY - 0.025, -0.47, { r: 0.01 }); k.box(2.5, 0.06, 0.02, std(T, '#e8c860', { metalness: 0.5, roughness: 0.3 }), -0.1, CY - 0.3, -0.155, { r: 0.004, cast: false });
  const glass = new T.MeshStandardMaterial({ color: '#d8f0fa', roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  { const c = k.group(0.6, CY, -0.5, 0); const ck = makeKit(T, c); ck.box(1.0, 0.02, 0.5, steel, 0, 0.01, 0, { r: 0.004 }); const gl = new T.Mesh(new T.BoxGeometry(1.0, 0.34, 0.5), glass); gl.position.y = 0.19; gl.userData.noCheck = true; gl.userData.noFit = true; c.add(gl); ck.box(1.0, 0.02, 0.5, steel, 0, 0.36, 0, { r: 0.004, cast: false });
    for (let i = 0; i < 6; i++) { const s = sandwich(T); s.position.set(-0.4 + i * 0.16, 0.02, -0.06 + (i % 2) * 0.14); s.rotation.y = 0.3 * (hash(i) - 0.5); c.add(s); } }
  { const tl = k.group(0.02, CY, -0.62, -0.2); const tk = makeKit(T, tl); tk.box(0.36, 0.12, 0.3, blk, 0, 0.06, 0, { r: 0.02 }); tk.box(0.3, 0.16, 0.03, blk, 0, 0.22, -0.1, { r: 0.01, rot: [-0.3, 0, 0] }); const ts = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#0c2a1a'; x.fillRect(0, 0, w, h); txt(x, '10.00', 56, w / 2, h / 2, '#7af0a0'); }); const sm = new T.Mesh(new T.PlaneGeometry(0.26, 0.13), screen(T, ts)); sm.position.set(0, 0.225, -0.083); sm.rotation.x = -0.3; sm.userData.noInk = true; tl.add(sm); }
  // the drinks fridge on the left wall, a stool, a plant
  { const f = k.group(-2.8, 0, -1.2, 0.6); const fk = makeKit(T, f); fk.box(0.7, 1.9, 0.6, std(T, '#f4f4f0', { roughness: 0.3 }), 0, 0.95, 0, { r: 0.02 }); const bt = canvasTex(T, 256, 512, (x, w, h) => { x.fillStyle = '#e8f4fa'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { x.fillStyle = ['#c8342a', '#2f7fd0', '#e8b830', '#2a9a5a'][(i + j) % 4]; x.fillRect(16 + i * 48, 40 + j * 118, 32, 92); x.fillStyle = '#ffffff'; x.fillRect(16 + i * 48, 70 + j * 118, 32, 18); } });
    const fm = new T.MeshBasicMaterial({ map: bt, toneMapped: false }); fm.color.setScalar(0.92); const fd = new T.Mesh(new T.PlaneGeometry(0.6, 1.7), fm); fd.position.set(0, 1.0, 0.305); fd.userData.noInk = true; f.add(fd); }
  { const p = k.group(2.6, 0, -1.3, 0); const pk = makeKit(T, p); pk.cyl(0.2, 0.16, 0.45, std(T, '#b8643a'), 0, 0.225, 0, { seg: 16 }); for (let i = 0; i < 10; i++) { const a = i * 2.4; pk.sph(0.22, green, Math.cos(a) * 0.16, 0.7 + (i % 3) * 0.22, Math.sin(a) * 0.16, { s: [1, 1.5, 1] }); } }
  const update = (t) => { openM.color.setScalar(frac(t * 0.7) < 0.85 ? 1 : 0.5); };
  const marks = { keeper: new T.Vector3(-0.25, 0, -1.08), customer: new T.Vector3(-0.95, 0, 0.42), handoff: new T.Vector3(-0.6, CY + 0.22, -0.42), counterY: CY, counterFront: -0.15, coffee: new T.Vector3(-1.85, CY + 0.55, -1.1) };
  return done(g, { kind: 'deli10', bg: new T.Color('#e8dcc4'), update, marks, classes: { marble: [tile], wall: [wall, tileW], wood: [wood], paint: [red, blk], metal: [steel], cloth: [green] }, mirror: [tile] }); }

// ---- the warehouse vault: over a billion coins in storage -----------------------------------------------------------------------
export async function vault(T) { const g = new T.Group(); g.name = 'vault10'; const k = makeKit(T, g), HH = 9, ZE = -260;
  const floor = std(T, '#8a8e94', { roughness: 0.4 }), wallM = std(T, '#5a6070'), steelO = std(T, '#e8742a', { roughness: 0.45 }), steelB = std(T, '#2a5ab8', { roughness: 0.45 }), wood = std(T, '#b88a52', { roughness: 0.85 }), blk = std(T, '#22232a', { roughness: 0.5 }), yel = std(T, '#f2c22a', { roughness: 0.5 });
  const ft = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#8a8e94'; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(40,40,46,${0.03 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2 + r() * 10, 1 + r() * 3); } x.strokeStyle = 'rgba(40,40,50,.35)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); });
  ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(10, 70); floor.map = ft;
  k.box(40, 0.1, 290, floor, 0, -0.05, ZE / 2 + 15, { r: 0, cls: 'silhouette' });
  // yellow aisle lines along the forklift lane (x -1.4 and 1.4)
  for (const x of [-1.45, 1.45]) { const l = k.box(0.1, 0.004, 280, yel, x, 0.003, ZE / 2 + 15, { r: 0, cast: false }); l.userData.noCheck = true; }
  k.box(0.2, HH, 290, wallM, -16, HH / 2, ZE / 2 + 15, { r: 0, cast: false }); k.box(0.2, HH, 290, wallM, 16, HH / 2, ZE / 2 + 15, { r: 0, cast: false }); k.box(40, 0.2, 290, std(T, '#2a2e3a'), 0, HH, ZE / 2 + 15, { r: 0, cast: false });
  // instanced: rack uprights + beams, pallets, sacks, boxes (rows either side of the lane, every 2.6 m back to ZE)
  const NZ = 96, sides = [-1, 1], cols = 4, levels = 3, q = new T.Object3D(), R = K.rng(11);
  const up = new T.InstancedMesh(new T.BoxGeometry(0.1, 5.2, 0.1), steelB, NZ * 2 * (cols + 1) * 2), beam = new T.InstancedMesh(new T.BoxGeometry(2.4, 0.12, 0.08), steelO, NZ * 2 * cols * levels * 2);
  const pal = new T.InstancedMesh(new T.BoxGeometry(1.15, 0.13, 1.0), wood, NZ * 2 * cols * (levels + 1)), sk = new T.InstancedMesh(sackGeo(T), std(T, '#ffffff', { map: sackTex(T), roughness: 0.95 }), NZ * 2 * cols * (levels + 1) * 6), bx = new T.InstancedMesh(new T.BoxGeometry(0.32, 0.22, 0.24), [std(T, '#c99a5e', { roughness: 0.9 }), std(T, '#c99a5e', { roughness: 0.9 }), std(T, '#c99a5e', { roughness: 0.9 }), std(T, '#c99a5e', { roughness: 0.9 }), printed(T, boxTex(T), { rough: 0.85 }), printed(T, boxTex(T), { rough: 0.85 })], NZ * 2 * cols * (levels + 1) * 12);
  let iu = 0, ib = 0, ip = 0, is = 0, ix = 0; const put = (im, i, x, y, z, ry = 0, s = 1) => { q.position.set(x, y, z); q.rotation.set(0, ry, 0); q.scale.setScalar(s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); };
  for (let zi = 0; zi < NZ; zi++) { const z0 = 2.0 - zi * 2.7; for (const sd of sides) { const xb = sd * 2.3; const nc = zi < 5 ? 2 : cols; for (let c = 0; c <= nc; c++) for (const dz of [-0.5, 0.5]) put(up, iu++, xb + sd * c * 2.5, 2.6, z0 + dz);
    for (let c = 0; c < nc; c++) { const xc = xb + sd * (c * 2.5 + 1.25); for (let l = 0; l < levels; l++) for (const dz of [-0.5, 0.5]) put(beam, ib++, xc, 1.35 + l * 1.3, z0 + dz);
      for (let l = 0; l <= levels; l++) { const y = l === 0 ? 0.065 : 1.35 + (l - 1) * 1.3 + 0.13; put(pal, ip++, xc, y, z0); const kind = hash(zi * 31 + c * 7 + l * 3 + (sd > 0 ? 5 : 0)) < 0.55 ? 'sack' : 'box';
        if (kind === 'sack') for (let i = 0; i < 6; i++) put(sk, is++, xc - 0.38 + (i % 3) * 0.38, y + 0.065, z0 + (i < 3 ? -0.24 : 0.24), R() * TAU, 0.78 + 0.08 * R());
        else for (let i = 0; i < 12; i++) put(bx, ix++, xc - 0.36 + (i % 3) * 0.36, y + 0.065 + 0.11 + Math.floor(i / 6) * 0.225, z0 + ((i % 6) < 3 ? -0.14 : 0.14), (R() - 0.5) * 0.08); } } } }
  for (const [im, n] of [[up, iu], [beam, ib], [pal, ip], [sk, is], [bx, ix]]) { im.count = n; im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; im.userData.noCheck = true; im.frustumCulled = false; g.add(im); }
  // mountains of loose sacks on the floor at the far ends of a few bays (big mounds near the camera end)
  const mound = (cx, cz, n, rx, seed) => { const im = new T.InstancedMesh(sackGeo(T), sk.material, n), r = K.rng(seed); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()), h = (1 - d) * 1.5; put(im, i, cx + Math.cos(a) * d * rx, h * r(), cz + Math.sin(a) * d * rx * 0.7, r() * TAU, 0.8 + 0.2 * r()); } im.castShadow = true; im.receiveShadow = true; im.userData.noCheck = true; g.add(im); return im; };
  mound(-10.0, -4.5, 150, 2.6, 3); mound(10.2, -5.5, 170, 2.8, 4);
  // hanging lamps over the lane, receding
  const lampG = new T.CylinderGeometry(0.35, 0.5, 0.25, 14, 1, true), lampM = std(T, '#3a3e48', { side: T.DoubleSide }), glowM = basic(T, '#fff2c8'), discG = new T.CircleGeometry(0.34, 14).rotateX(PI / 2);
  const lamps = new T.InstancedMesh(lampG, lampM, 60), glows = new T.InstancedMesh(discG, glowM, 60); for (let i = 0; i < 60; i++) { put(lamps, i, 0, HH - 1.6, 1 - i * 4.4); put(glows, i, 0, HH - 1.72, 1 - i * 4.4); } lamps.userData.noCheck = true; glows.userData.noCheck = true; ghost(glows); g.add(lamps, glows);
  // the counter board hanging over the lane
  const BRD = liveTex(T, 1400, 420); const bm = new T.Mesh(new T.PlaneGeometry(4.2, 1.26), screen(T, BRD.t, 1)); bm.position.set(0, 5.6, -7.0); bm.userData.noInk = true; bm.userData.noCheck = true; g.add(bm); k.box(4.4, 1.42, 0.1, blk, 0, 5.6, -7.06, { r: 0.03, cast: false });
  for (const x of [-1.8, 1.8]) k.box(0.03, 3.2, 0.03, blk, x, 7.9, -7.06, { r: 0, cast: false });
  const drawB = (n, plus) => { const x = BRD.x, w = 1400, h = 420; x.fillStyle = '#0c1430'; x.fillRect(0, 0, w, h); rr(x, 16, 16, w - 32, h - 32, 30, null, 10, '#ffd23a'); txt(x, 'DOLLAR COINS IN STORAGE', 62, w / 2, 90, '#ffd23a'); txt(x, comma(n) + (plus ? '+' : ''), 170, w / 2, 260, '#ffffff'); BRD.t.needsUpdate = true; };
  let lastB = null; const set = ({ count = 1 } = {}) => { const k2 = clamp(count), n = Math.round(1e9 * (1 - Math.pow(1 - k2, 3)) / 1013) * 1013, plus = k2 >= 0.999, key = plus ? 'plus' : n; if (key !== lastB) { drawB(plus ? 1e9 : n, plus); lastB = key; } };
  set({ count: 0 });
  const marks = { lane: new T.Vector3(0, 0, 0), board: new T.Vector3(0, 5.6, -7.0), front: 2.0 };
  return done(g, { kind: 'vault10', bg: new T.Color('#141a26'), set, marks, classes: { marble: [floor], wall: [wallM], metal: [steelB, steelO], wood: [wood], paint: [blk, yel] }, mirror: [floor] }); }
