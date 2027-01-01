// pizza2018b.js: second-half sets and props for ep 077 "The worst pizza deal ever: free pizza for life for a tattoo" (agent B, beats 5-10).
// Studio-finish sets in the coins2010b.js manner: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint
// (studio.js lays scanned surfaces over it: every set's userData carries classes + mirror), canvas text, a few CC0 pack models (cake, desk lamp,
// plant). 1 unit = 1 m, y up, floor y = 0, people face +z, the camera side (+z) is open unless a set says otherwise. Every update / set() is a
// pure function of its arguments (frames render out of order).
// NO real brand anywhere: the chain is the invented PIZZA ROCKET (a round red badge with a slice-shaped rocket). Pass A's logo painter as
// o.logo (a function (ctx, cx, cy, r) => void) and every board, box and sign here uses it; else logoDraw() below stands in.
//
//   import * as PB from '../../prototypes/ricks-look/pizza2018b.js';
// ---- SETS (Groups for X.addSet; light kinds for X.LOOK from PB.lookFor(T)) ----
//   PB.hq(T, o)          the company HQ, the manager's office at dusk (LOOK 'hq18'): desk (top 0.76, x -0.95..0.95, z -1.45..-0.65), behind it
//     the big wall screen (feed of tattoo photos, then OFFER CLOSED), a tear-off wall calendar (DAY 4 -> DAY 5), a dusk city window, a sales
//     whiteboard, a shelf of PIZZA ROCKET boxes, plant, water cooler. On the desk: the big red STOP button (camera-left), the TATTOOS flip counter
//     (camera-right), a laptop and a phone. userData.set({ t, feed (0..1 how full the feed is), closed (0..1 the OFFER CLOSED screen), press
//     (0..1 the button pushed in), n (counter number), red (0..1 counter frozen red), day (4 or 5; fractional = the page tearing off) }).
//     marks: manager (just behind the desk, faces +z), button (top of the dome), counter (face centre), screen (centre), calendar, deskY.
//   PB.costStage(T, o)   the cost diagram: a dark hall (LOOK 'cost18') with a ceiling truss at y 4.1. Left: a plinth with a glass jar (x -1.02, on the customer's right) (top
//     y 1.02) for the customer's ONE coin, "TATTOO: PAID ONCE". Right: the hero column of pizza boxes (x 0.75, z -0.2) stacking from the floor
//     to the ceiling, then 349 more columns behind it (350 in all, one per person), all one InstancedMesh. The COST board hangs from the truss.
//     userData.set({ t, hero (boxes in the hero column, fractional = the next one dropping), rest (0..1 the other columns' growth wave),
//     cost (number), week (number), once (0..1 the PAID ONCE tag) }). marks: customer, jar (jar mouth), hero (column base), board.
//   PB.bakery(T, o)      a bakery with the street outside (LOOK 'bakery18'): counter along x (top 1.0, front face z -0.85), the baker's spot
//     behind it, shelves of cakes, the FREE CAKE FOR CLOWNS banner. The front wall at z 2.5 has a door (x 0.7..1.7, swings in) and two windows
//     with striped roller blinds. Outside: a street, the big striped circus tent, bunting, the ELEPHANT (marks.elephant), crates and lamps.
//     userData.set({ t, door (0..1 open), blind (0..1 up), trunk (0..1 the elephant's trunk raised), circus (0/1 the circus is there) }).
//     marks: baker, clownIn (outside the door), clownAt (in front of the counter), door, jugglers [2], ringmaster, elephant, counterY.
//   PB.booth(T, o)       a small tattoo studio corner (LOOK 'booth18'), only a stand-in for A's studio: the tattoo chair, lamp, flash sheets,
//     a window with the OFFER CLOSED sign hung inside it. marks: seat (hip spot), seatH, artist, sign. userData.seat (for X.SEAT).
// ---- PROPS ----
//   PB.logoDraw(ctx, cx, cy, r)  the invented PIZZA ROCKET badge.     PB.pizzaBox(T, o)  one closed box 0.36 x 0.045 x 0.36 (origin bottom centre).
//   PB.closedSign(T, o)  the hanging OFFER CLOSED sign (0.72 x 0.36, origin at the hook).  PB.coin(T)  a gold coin (face +z, r 0.028).
//   PB.qmark(T)          a big flat "?" card (always faces the camera: faceCam it).  PB.pill(T, text, bg, fg, h)  a flat label card.
//   PB.cakePlate(T)      (async) a strawberry cake on a plate (origin bottom centre, plate r 0.17); userData.grip = [left, right] rim points.
//   PB.balls(T, n)       n juggling balls (Group of meshes).
//   PB.attach(T, c, bone, obj, off)  parent obj to a 3D person's bone so it follows the head or chest exactly (off: metres in the person's own
//     frame, x their left, y up, z forward, from the head centre / the bone). PB.clownKit(T, c) / PB.topHat(T, c): nose + wig + ruff, top hat.
//   PB.elephant(T)       a stylised circus elephant (shoulder 2.5 m, faces +z): userData.set({ t, trunk 0..1, ear 0..1 }).
//   PB.lookFor(T) -> the four light kinds above.
import { makeKit } from './interiors.js';
import * as K from './kit.js';
import * as A from './assets.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - Math.floor(x);
const hash = (i) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const INKC = '#17121c';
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
const comma = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const cache = new WeakMap(), once = (T, k, f) => { let m = cache.get(T); if (!m) cache.set(T, (m = {})); return (m[k] ??= f()); };
const vn = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
async function model(name, o = {}) { try { return await A.loadModel(name, { fallback: false, ...o }); } catch (e) { return null; } }

// ================================================================ LIGHT
const LOOKS = {
  hq18: { base: 'dusk', fog: ['#c8c0c8', 20, 80], exp: 1.0, dir: vn(0.55, 0.6, 0.55), sun: [3.0, 2.55, 2.15], amb: [[0.40, 0.40, 0.52], [0.22, 0.19, 0.21]], haze: 0.04,
    windows: [{ c: [-3.15, 1.75, -2.55], w: 1.7, h: 1.5, col: [1.35, 1.0, 0.85] }], bounce: { p: [0, 0.4, 0], col: [0.55, 0.44, 0.36] },
    cast: { tint: [0.98, 0.9, 0.86], amb: '#8a7cac', rim: '#ffd8b0', lit: [1.45, 1.22, 1.04], shade: [0.52, 0.45, 0.64], side: 0.3, form: 0.95 }, dust: 0.4 },
  cost18: { base: 'night', fog: ['#141c34', 14, 52], exp: 1.04, dir: vn(0.35, 1, 0.5), sun: [2.9, 2.75, 2.6], amb: [[0.32, 0.36, 0.62], [0.13, 0.13, 0.24]], haze: 0, dust: 0.25,
    cast: { tint: [0.86, 0.88, 1.0], amb: '#7a80cc', rim: '#d8e4ff', lit: [1.3, 1.3, 1.42], shade: [0.42, 0.42, 0.7], side: 0.28, form: 0.95 } },
  bakery18: { base: 'day', fog: ['#e8dccc', 30, 160], exp: 1.0, dir: vn(-0.45, 0.62, 0.62), sun: [3.3, 2.95, 2.45], amb: [[0.46, 0.42, 0.44], [0.27, 0.21, 0.18]], haze: 0.03,
    windows: [{ c: [-1.2, 1.65, 2.5], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], w: 3.2, h: 1.9, col: [1.3, 1.2, 1.0] }], bounce: { p: [0, 0.4, 0], col: [0.62, 0.46, 0.3] },
    cast: { tint: [1.0, 0.93, 0.86], amb: '#9a80a8', rim: '#ffe2ac', lit: [1.48, 1.28, 1.06], shade: [0.55, 0.46, 0.62], side: 0.28, form: 0.95 }, dust: 0.35 },
  booth18: { base: 'day', fog: ['#d8ccc4', 20, 80], exp: 1.0, dir: vn(0.6, 0.6, 0.5), sun: [3.1, 2.7, 2.3], amb: [[0.42, 0.38, 0.44], [0.24, 0.19, 0.18]], haze: 0.05,
    windows: [{ c: [1.4, 1.6, -1.95], w: 1.4, h: 1.3, col: [1.25, 1.12, 0.95] }], bounce: { p: [0, 0.4, 0], col: [0.55, 0.42, 0.32] },
    cast: { tint: [0.98, 0.9, 0.84], amb: '#9080a8', rim: '#ffdcb0', lit: [1.45, 1.24, 1.04], shade: [0.54, 0.46, 0.64], side: 0.3, form: 0.95 }, dust: 0.45 } };
export function lookFor(T) { const out = {}; for (const [k, q] of Object.entries(LOOKS)) out[k] = { ...q, dir: new T.Vector3(...q.dir) }; return out; }

// ================================================================ THE INVENTED LOGO
// a round red badge, yellow ring, a pizza slice shaped like a rocket (crust = the rocket's tail, flames behind), PIZZA ROCKET under it
export function logoDraw(x, cx, cy, r) { x.save(); x.translate(cx, cy); const s = r / 100; x.scale(s, s);
  x.fillStyle = INKC; x.beginPath(); x.arc(0, 0, 100, 0, TAU); x.fill(); x.fillStyle = '#d8261c'; x.beginPath(); x.arc(0, 0, 93, 0, TAU); x.fill();
  x.strokeStyle = '#ffd23a'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 80, 0, TAU); x.stroke();
  x.rotate(-0.75);   // the slice flies up and to the right
  x.fillStyle = '#ff9a2a'; x.beginPath(); x.moveTo(-34, -14); x.quadraticCurveTo(-70, 0, -34, 14); x.closePath(); x.fill(); x.fillStyle = '#ffe24a'; x.beginPath(); x.moveTo(-34, -8); x.quadraticCurveTo(-54, 0, -34, 8); x.closePath(); x.fill();
  x.fillStyle = '#f4c35a'; x.beginPath(); x.moveTo(-32, -26); x.lineTo(52, 0); x.lineTo(-32, 26); x.closePath(); x.fill();
  x.fillStyle = '#b8641e'; x.beginPath(); x.roundRect(-40, -28, 14, 56, 6); x.fill();
  x.fillStyle = '#c8301e'; for (const [a, b] of [[-12, -9], [-8, 10], [12, 1], [26, -4]]) { x.beginPath(); x.arc(a, b, 5.5, 0, TAU); x.fill(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(8, -1, 7, 0, TAU); x.fill(); x.fillStyle = '#5ab8e8'; x.beginPath(); x.arc(8, -1, 4.5, 0, TAU); x.fill();
  x.rotate(0.75); x.fillStyle = '#ffffff'; x.font = font(19); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PIZZA ROCKET', 0, 60); x.restore(); }
let LOGO = logoDraw;
const logo = (x, cx, cy, r) => LOGO(x, cx, cy, r);
export const setLogo = (f) => { if (f) LOGO = f; };

// ================================================================ PROPS
const boxTex = (T) => once(T, 'pboxTex', () => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#e8d0a4'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(120,80,40,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 1 + r() * 4, 1); }
  x.strokeStyle = '#c8261c'; x.lineWidth = 16; x.strokeRect(14, 14, w - 28, h - 28); logo(x, w / 2, h / 2, 170); }));
const sideTex = (T) => once(T, 'pboxSide', () => canvasTex(T, 256, 32, (x, w, h) => { x.fillStyle = '#e2c898'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8261c'; x.fillRect(0, 10, w, 12); x.fillStyle = 'rgba(80,50,20,.35)'; x.fillRect(0, 0, w, 2); x.fillRect(0, h - 2, w, 2); }));
export const BOX = { w: 0.36, h: 0.045 };
export function boxMats(T) { return once(T, 'pboxMats', () => { const top = new T.MeshStandardMaterial({ map: boxTex(T), roughness: 0.85 }), side = new T.MeshStandardMaterial({ map: sideTex(T), roughness: 0.85 }); return [side, side, top, top, side, side]; }); }
export function pizzaBox(T) { const g = new T.Group(); g.name = 'pizzaBox18'; const m = new T.Mesh(new T.BoxGeometry(BOX.w, BOX.h, BOX.w), boxMats(T)); m.position.y = BOX.h / 2; m.castShadow = m.receiveShadow = true; g.add(m); g.userData.W = BOX.w; g.userData.H = BOX.h; noChk(g); return g; }
export function coin(T) { const g = new T.Group(); g.name = 'coin18'; const tex = once(T, 'coin18', () => canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createRadialGradient(100, 90, 10, 128, 128, 130); gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(0.65, '#e2b448'); gr.addColorStop(1, '#a88224'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#9a7418'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); txt(x, '1', 130, 128, 136, '#8a6614'); txt(x, '1', 130, 124, 130, '#fff0b0'); }));
  const fm = new T.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.35 }), em = std(T, '#c89a30', { roughness: 0.4, metalness: 0.4 });
  const geo = new T.CylinderGeometry(0.028, 0.028, 0.004, 32); geo.rotateX(PI / 2); const m = new T.Mesh(geo, [em, fm, fm]); m.castShadow = true; g.add(m); noChk(g); return g; }
export function pill(T, s, bg = '#ffd23a', fg = INKC, h = 0.12) { const cv = document.createElement('canvas'), x0 = cv.getContext('2d'); x0.font = font(96); const tw = x0.measureText(s).width + 96 * 1.1 + 28; cv.width = Math.ceil(tw); cv.height = 160;
  const x = cv.getContext('2d'); x.font = font(96); const w = cv.width; x.fillStyle = INKC; x.beginPath(); x.roundRect(4, 4, w - 8, 152, 76); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(14, 14, w - 28, 132, 66); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, 84);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(h * w / 160, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false, side: T.DoubleSide }));
  m.renderOrder = 20; const g = new T.Group(); g.add(m); ghost(g); return g; }
export function qmark(T) { const t = once(T, 'qmark18', () => canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = font(230); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = INKC; x.strokeText('?', 128, 140); x.fillStyle = '#ffd23a'; x.fillText('?', 128, 140); }));
  const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.34), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false, side: T.DoubleSide })); m.renderOrder = 21; const g = new T.Group(); g.add(m); ghost(g); return g; }
export function closedSign(T) { const g = new T.Group(); g.name = 'closedSign18'; const k = makeKit(T, g), W = 0.72, H = 0.36;
  const tex = once(T, 'closed18', () => canvasTex(T, 720, 360, (x, w, h) => { rr(x, 0, 0, w, h, 34, '#ffffff'); rr(x, 16, 16, w - 32, h - 32, 24, '#d8261c'); rr(x, 30, 30, w - 60, h - 60, 18, null, 6, '#ffffff'); txt(x, 'OFFER', 118, w / 2, 122, '#ffffff'); txt(x, 'CLOSED', 132, w / 2, 248, '#ffffff'); }));
  const face = printed(T, tex, { rough: 0.5 }), back = std(T, '#f4f0e6', { roughness: 0.6 });
  const card = new T.Group(); card.position.y = -0.2; g.add(card); makeKit(T, card).box(W, H, 0.012, [back, back, back, back, face, back], 0, -H / 2, 0, { r: 0.004 });
  const cord = std(T, '#2a2226', { roughness: 0.6 }); k.tube([[-W * 0.38, -0.2, 0], [0, 0, 0], [W * 0.38, -0.2, 0]], 0.004, cord, { segs: 12, radial: 5 });
  g.userData.card = card; g.userData.set = (u = {}) => { card.rotation.z = u.swing || 0; card.rotation.y = u.turn || 0; }; noChk(g); return g; }
export async function cakePlate(T) { const g = new T.Group(); g.name = 'cakePlate18'; const k = makeKit(T, g), china = std(T, '#f6f4ee', { roughness: 0.35 });
  k.cyl(0.17, 0.12, 0.018, china, 0, 0.009, 0, { seg: 32 }); const m = await model('strawberry_cake');
  if (m) { m.scale.setScalar(1.15); m.position.y = 0.018; g.add(m); }
  else { const sp = std(T, '#f2c8d0', { roughness: 0.7 }), cr = std(T, '#fff6ee', { roughness: 0.6 }), st = std(T, '#d8263a', { roughness: 0.45 }); k.cyl(0.13, 0.13, 0.09, sp, 0, 0.065, 0, { seg: 28 }); k.cyl(0.132, 0.132, 0.012, cr, 0, 0.115, 0, { seg: 28 }); for (let i = 0; i < 8; i++) k.sph(0.018, st, 0.09 * Math.cos(i * TAU / 8), 0.13, 0.09 * Math.sin(i * TAU / 8)); }
  g.userData.grip = [new T.Vector3(-0.17, 0.012, 0), new T.Vector3(0.17, 0.012, 0)]; noChk(g); return g; }
export function balls(T, n = 3) { const g = new T.Group(); const C = ['#ff3a2a', '#ffd23a', '#2f9ae8', '#3ac860']; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(0.045, 14, 10), std(T, C[i % 4], { roughness: 0.35 })); m.castShadow = true; g.add(m); } noChk(g); return g; }

// ---- things worn by 3D people: parented to a bone so they follow the steady pose exactly ----
// c.bones (people3d) holds the Bip01 bones; the rig is scaled 0.01. At build time the person is in its bind pose facing +z, so the bone's world
// rotation then tells us its local axes: obj sits in a holder whose local axes are the person's own (x left/right, y up, z forward).
export function attach(T, c, bone, obj, off = [0, 0, 0]) { const B = c.bones[bone] || c.bones.Head; c.root.updateMatrixWorld(true);
  const q = B.getWorldQuaternion(new T.Quaternion()), s = B.getWorldScale(new T.Vector3()).x, base = bone === 'Head' ? B.localToWorld(new T.Vector3(9, 3, 0)) : B.getWorldPosition(new T.Vector3());
  const yaw = c.root.rotation.y, o = new T.Vector3(...off).applyAxisAngle(new T.Vector3(0, 1, 0), yaw), P = base.add(o);
  const h = new T.Group(); h.position.copy(B.worldToLocal(P)); h.quaternion.copy(q.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw))); h.scale.setScalar(1 / s); B.add(h); h.add(obj);
  obj.traverse(m => { if (m.isMesh) { m.castShadow = true; m.userData.noCheck = true; } }); return h; }
export function clownKit(T, c) { const nose = new T.Mesh(new T.SphereGeometry(0.034, 18, 12), std(T, '#ff1a1a', { roughness: 0.25 }));
  attach(T, c, 'Head', nose, [0, -0.02, 0.118]);
  const wig = new T.Group(), wm = std(T, '#ff7a1a', { roughness: 0.95 }), wm2 = std(T, '#ffb020', { roughness: 0.95 });   // classic side tufts, bald on top
  for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.SphereGeometry(0.045 + 0.02 * hash(i + sd * 5), 10, 8), i % 2 ? wm : wm2), a = i / 9 * TAU;
    m.position.set(sd * (0.135 + 0.035 * Math.cos(a)), 0.0 + 0.06 * Math.sin(a), -0.035 + 0.05 * Math.cos(a * 2 + 0.5)); wig.add(m); }
  attach(T, c, 'Head', wig, [0, 0.02, 0]);
  const ruff = new T.Group(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, m = new T.Mesh(new T.SphereGeometry(0.05, 10, 6), std(T, i % 2 ? '#ffffff' : '#ffd23a', { roughness: 0.7 })); m.scale.set(1, 0.45, 1); m.position.set(Math.sin(a) * 0.13, 0, Math.cos(a) * 0.11); ruff.add(m); }
  attach(T, c, 'Neck', ruff, [0, -0.03, 0.0]);
  const btn = new T.Group(); for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.SphereGeometry(0.028, 12, 8), std(T, ['#2f7fe8', '#3ac860', '#ffd23a'][i], { roughness: 0.4 })); m.scale.set(1, 1, 0.45); m.position.set(0, -i * 0.12, 0); btn.add(m); }
  attach(T, c, 'Spine2', btn, [0, 0.05, 0.13]);
  return { nose, wig, ruff, btn }; }
export function topHat(T, c) { const g = new T.Group(), blk = std(T, '#1c1a22', { roughness: 0.5 }), red = std(T, '#c8261c', { roughness: 0.5 });
  const brim = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.012, 28), blk); g.add(brim); const crown = new T.Mesh(new T.CylinderGeometry(0.1, 0.105, 0.2, 28), blk); crown.position.y = 0.1; g.add(crown);
  const band = new T.Mesh(new T.CylinderGeometry(0.107, 0.107, 0.035, 28), red); band.position.y = 0.03; g.add(band); g.rotation.x = -0.12; attach(T, c, 'Head', g, [0, 0.105, -0.01]); return g; }

// ---- the circus elephant ----
export function elephant(T) { const g = new T.Group(); g.name = 'elephant18'; const k = makeKit(T, g), skin = std(T, '#8c8a96', { roughness: 0.9 }), skinD = std(T, '#74727e', { roughness: 0.9 }), tusk = std(T, '#f4ecd8', { roughness: 0.4 }), blk = std(T, '#1c1a22', { roughness: 0.4 }),
    red = std(T, '#c8261c', { roughness: 0.6 }), gold = std(T, '#e2b440', { roughness: 0.35, metalness: 0.5 }), pink = std(T, '#e8a0a8', { roughness: 0.8 });
  const body = k.group(0, 0, 0, 0);
  k.sph(1.0, skin, 0, 1.95, -0.2, { p: body, s: [1.05, 0.95, 1.45], seg: 24, seg2: 18 });
  for (const [x, z] of [[-0.55, 0.65], [0.55, 0.65], [-0.55, -1.0], [0.55, -1.0]]) { k.cyl(0.3, 0.32, 1.45, skin, x, 0.72, z, { p: body, seg: 16 }); k.cyl(0.33, 0.33, 0.06, std(T, '#d8d0c4', { roughness: 0.8 }), x, 0.03, z, { p: body, seg: 16 }); }
  // the blanket and headpiece
  k.box(1.6, 0.06, 1.5, red, 0, 2.86, -0.15, { p: body, r: 0.03, rot: [0, 0, 0] }); for (const x of [-0.82, 0.82]) { k.box(0.06, 0.9, 1.5, red, x, 2.45, -0.15, { p: body, r: 0.02 }); k.box(0.07, 0.08, 1.52, gold, x, 2.02, -0.15, { p: body, r: 0.02 }); }
  const tail = k.group(0, 2.0, -1.62, 0, body); k.cyl(0.04, 0.025, 0.7, skinD, 0, -0.35, 0, { p: tail, seg: 8 });
  const head = k.group(0, 2.45, 1.15, 0, body); k.sph(0.62, skin, 0, 0, 0, { p: head, s: [1, 1.05, 0.95], seg: 22, seg2: 16 }); k.box(0.7, 0.16, 0.08, gold, 0, 0.42, 0.42, { p: head, r: 0.03, rot: [-0.5, 0, 0] }); k.sph(0.08, red, 0, 0.62, 0.32, { p: head });
  for (const s of [-1, 1]) { k.sph(0.075, std(T, '#ffffff', { roughness: 0.3 }), s * 0.32, 0.12, 0.47, { p: head }); k.sph(0.05, blk, s * 0.335, 0.12, 0.52, { p: head }); k.cyl(0.09, 0.03, 0.6, tusk, s * 0.24, -0.42, 0.42, { p: head, rot: [1.15, 0, s * -0.12], seg: 10 }); }
  const ears = [-1, 1].map(s => { const e = k.group(s * 0.48, 0.05, -0.05, 0, head); const sh = new T.Shape(); sh.moveTo(0, 0.45); sh.quadraticCurveTo(0.75, 0.6, 0.72, -0.1); sh.quadraticCurveTo(0.6, -0.75, 0.05, -0.55); sh.closePath();
    const m = k.ext(sh, 0.06, skinD, 0, 0, 0, { p: e, bevel: 0.02, curve: 16 }); m.scale.x = s; const ins = k.ext(sh, 0.02, pink, 0, 0, 0.035, { p: e, bevel: 0, curve: 16 }); ins.scale.set(s * 0.78, 0.78, 1); e.rotation.y = s * 0.35; return e; });
  // the trunk: a chain of tapering segments; set() curls it up
  const N = 9, segs = []; let par = k.group(0, -0.2, 0.5, 0, head); for (let i = 0; i < N; i++) { const r0 = 0.2 - i * 0.017, L = 0.19; const s = k.group(0, 0, 0, 0, par); k.cyl(r0 * 0.9, r0, L, i === N - 1 ? skinD : skin, 0, -L / 2, 0, { p: s, seg: 14 }); segs.push(s); const nx = k.group(0, -L, 0, 0, s); par = nx; }
  k.cyl(0.07, 0.07, 0.04, skinD, 0, -0.02, 0, { p: par, seg: 12 });
  const set = (u = {}) => { const t = u.t || 0, tr = u.trunk || 0, sway = 0.06 * Math.sin(t * 1.7);
    segs.forEach((s, i) => { s.rotation.x = lerp(0.03 + 0.05 * Math.sin(t * 2 + i * 0.6), -0.36, tr) * (i === 0 ? lerp(1, 0.4, tr) : 1) - (i === 0 ? lerp(0.15, 0.6, tr) : 0); s.rotation.z = sway * (1 - tr) * 0.6; });
    const flap = (u.ear ?? 0.5) * (0.25 + 0.2 * Math.sin(t * 3.2)); ears[0].rotation.y = -0.35 - flap; ears[1].rotation.y = 0.35 + flap;
    head.rotation.x = -0.12 * tr + 0.03 * Math.sin(t * 1.3); head.rotation.y = 0.08 * Math.sin(t * 0.9); body.position.y = 0.02 * Math.sin(t * 1.7); body.rotation.z = 0.012 * Math.sin(t * 0.85); tail.rotation.z = 0.3 * Math.sin(t * 2.6); };
  set({}); g.userData.set = set; noChk(g); return g; }

// ================================================================ SETS
// ---- the company HQ: the manager's office at dusk -------------------------------------------------------------------------------
export async function hq(T, o = {}) { setLogo(o.logo); const g = new T.Group(); g.name = 'hq18'; const k = makeKit(T, g), BZ = -2.6, HH = 3.0, DY = 0.76;
  const carpet = std(T, '#4a4e6a', { roughness: 0.95 }), wall = std(T, '#e8e0d4'), wallB = std(T, '#c8463a', { roughness: 0.7 }), wood = std(T, '#5a3a24', { roughness: 0.45 }), woodL = std(T, '#a8784a', { roughness: 0.5 }), steel = std(T, '#a8aeb8', { roughness: 0.35, metalness: 0.6 }),
    blk = std(T, '#22232a', { roughness: 0.5 }), green = std(T, '#2a6a4a', { roughness: 0.6 }), yel = std(T, '#ffc81e', { roughness: 0.45 });
  k.box(12, 0.1, 9, carpet, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(12, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(0.12, HH, 9, wall, -4.4, HH / 2, 1.5, { r: 0, cast: false });
  k.box(12, 0.1, 0.04, woodL, 0, 0.05, BZ + 0.02, { r: 0.004, cast: false }); k.box(4.2, HH, 0.03, wallB, 0, HH / 2, BZ + 0.02, { r: 0, cast: false });   // the brand-red feature wall behind the desk
  // window: dusk city skyline (no real buildings)
  const vw = canvasTex(T, 512, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a3a78'); gr.addColorStop(0.55, '#e0807a'); gr.addColorStop(1, '#ffc890'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(8);
    for (let i = 0; i < 12; i++) { const bw = 30 + r() * 50, bh = 120 + r() * 230, bx = i * 45 - 10; x.fillStyle = ['#2a2a4a', '#34304e', '#24243c'][i % 3]; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = 'rgba(255,220,140,.75)'; for (let j = 0; j < bh / 22; j++) for (let q = 0; q < bw / 14 - 1; q++) if (r() < 0.45) x.fillRect(bx + 5 + q * 14, h - bh + 10 + j * 22, 7, 9); } });
  const view = new T.Mesh(new T.PlaneGeometry(1.7, 1.5), basic(T, '#ffffff', { map: vw })); view.position.set(-3.15, 1.75, BZ + 0.005); ghost(view); g.add(view);
  for (const dx of [-0.88, 0, 0.88]) k.box(0.07, 1.6, 0.08, std(T, '#2a2a30'), -3.15 + dx, 1.75, BZ + 0.03, { r: 0.01 }); for (const dy of [-0.78, 0.78]) k.box(1.84, 0.07, 0.08, std(T, '#2a2a30'), -3.15, 1.75 + dy, BZ + 0.03, { r: 0.01 });
  // the big wall screen behind the desk: the social feed, then OFFER CLOSED
  const SW = 2.5, SH = 1.4, SY = 1.98, scr = liveTex(T, 1024, 576);
  k.box(SW + 0.12, SH + 0.12, 0.06, blk, 0, SY, BZ + 0.06, { r: 0.02 }); const scrM = new T.Mesh(new T.PlaneGeometry(SW, SH), screen(T, scr.t, 0.95)); scrM.position.set(0, SY, BZ + 0.095); scrM.userData.noInk = true; scrM.userData.noCheck = true; g.add(scrM);
  const photo = (x, a, b, w, h, i) => { rr(x, a, b, w, h, 10, ['#f0c8a8', '#e0b090', '#c8906a', '#f4d0b8'][i % 4]); x.save(); x.beginPath(); x.roundRect(a, b, w, h, 10); x.clip();
    x.fillStyle = ['#d8a888', '#c89070', '#a87050', '#e8b898'][(i + 1) % 4]; x.beginPath(); x.ellipse(a + w * 0.5, b + h * 0.55, w * 0.62, h * 0.24, -0.5 + 0.3 * hash(i), 0, TAU); x.fill();   // an arm / a calf across the photo
    logo(x, a + w * 0.5, b + h * 0.52, Math.min(w, h) * 0.2); x.restore(); x.fillStyle = '#ff3a5a'; x.font = font(18); x.textAlign = 'left'; x.fillText('\u2665 ' + (40 + Math.floor(hash(i + 3) * 900)), a + 6, b + h - 12); };
  const drawScreen = (feed, closed) => { const key = Math.round(feed * 40) + '|' + Math.round(closed * 20); if (scr.key === key) return; scr.key = key; const x = scr.x, w = 1024, h = 576;
    x.fillStyle = '#f4f2f6'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 74); logo(x, 44, 37, 28); txt(x, 'pizzarocket', 30, 84, 38, INKC, 'left'); txt(x, '#TATTOO', 30, w - 30, 38, '#d8261c', 'right');
    const n = Math.floor(4 + feed * 32); for (let i = 0; i < n; i++) { const c = i % 9, r = Math.floor(i / 9); photo(x, 14 + c * 112, 86 + r * 122, 104, 114, i); }
    if (closed > 0) { x.globalAlpha = clamp(closed * 1.4); x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; const s = 0.6 + 0.4 * clamp(closed * 1.6); x.save(); x.translate(w / 2, h / 2); x.scale(s, s); x.rotate(-0.06);
      rr(x, -400, -170, 800, 340, 40, null, 18, '#ffffff'); txt(x, 'OFFER', 150, 0, -62, '#ffffff'); txt(x, 'CLOSED', 170, 0, 82, '#ffffff'); x.restore(); }
    scr.t.needsUpdate = true; };
  // the tear-off calendar: DAY 4, the page flips up and away, DAY 5
  const cal = liveTex(T, 256, 320), CX = -1.75, CY = 1.75;
  k.box(0.46, 0.58, 0.03, std(T, '#f6f4ee', { roughness: 0.7 }), CX, CY, BZ + 0.04, { r: 0.008 });
  const calM = new T.Mesh(new T.PlaneGeometry(0.42, 0.52), new T.MeshStandardMaterial({ map: cal.t, roughness: 0.7 })); calM.position.set(CX, CY - 0.02, BZ + 0.058); calM.userData.noCheck = true; g.add(calM);
  const leafT = canvasTex(T, 256, 320, (x, w, h) => { rr(x, 0, 0, w, h, 6, '#ffffff'); x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, 70); txt(x, 'DAY', 50, w / 2, 38, '#ffffff'); txt(x, '4', 200, w / 2, 200, INKC); });
  const leafP = new T.Group(); leafP.position.set(CX, CY + 0.24, BZ + 0.064); g.add(leafP); const leaf = new T.Mesh(new T.PlaneGeometry(0.42, 0.52), new T.MeshStandardMaterial({ map: leafT, roughness: 0.7, side: T.DoubleSide })); leaf.position.y = -0.26; leaf.userData.noCheck = true; leafP.add(leaf);
  { const x = cal.x; rr(x, 0, 0, 256, 320, 6, '#ffffff'); x.fillStyle = '#d8261c'; x.fillRect(0, 0, 256, 70); txt(x, 'DAY', 50, 128, 38, '#ffffff'); txt(x, '5', 200, 128, 200, '#d8261c'); x.strokeStyle = '#d8261c'; x.lineWidth = 10; x.beginPath(); x.ellipse(128, 200, 92, 96, 0, 0, TAU); x.stroke(); cal.t.needsUpdate = true; }
  for (const dx of [-0.12, 0.12]) k.cyl(0.012, 0.012, 0.04, steel, CX + dx, CY + 0.27, BZ + 0.07, { rot: [PI / 2, 0, 0], seg: 8 });
  // the sales whiteboard (arrow up, then a big red question mark scribbled on it), framed logo, shelf of boxes, plant, water cooler, filing cabinet
  const wb = canvasTex(T, 640, 400, (x, w, h) => { x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8ccd4'; x.lineWidth = 3; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(40, i * 80); x.lineTo(w - 30, i * 80); x.stroke(); }
    x.strokeStyle = '#2f7fd0'; x.lineWidth = 9; x.beginPath(); x.moveTo(50, 330); for (let i = 0; i < 8; i++) x.lineTo(70 + i * 70, 320 - i * 12 - (i > 5 ? (i - 5) * 70 : 0)); x.stroke(); txt(x, 'SALES', 44, 140, 50, '#2f7fd0'); txt(x, 'TATTOO PROMO!', 34, 430, 50, '#d8261c'); });
  k.box(1.3, 0.82, 0.03, printed(T, wb, { rough: 0.3 }), 2.95, 1.7, BZ + 0.03, { r: 0.006, cast: false }); k.box(1.36, 0.04, 0.06, steel, 2.95, 1.27, BZ + 0.06, { r: 0.006 });
  const lg = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#c8463a'; x.fillRect(0, 0, w, h); logo(x, w / 2, h / 2, 230); });
  k.box(0.62, 0.62, 0.03, printed(T, lg, { rough: 0.4 }), 1.62, 2.35, BZ + 0.05, { r: 0.006, cast: false });
  { const s = k.group(-3.4, 0, BZ + 0.3, 0); const sk = makeKit(T, s); sk.box(1.1, 0.04, 0.4, woodL, 0, 0.7, 0, { r: 0.006 }); sk.box(1.1, 0.04, 0.4, woodL, 0, 0.25, 0, { r: 0.006 }); for (const x of [-0.53, 0.53]) sk.box(0.04, 0.72, 0.4, woodL, x, 0.36, 0, { r: 0.006 });
    for (let i = 0; i < 9; i++) { const b = pizzaBox(T); b.position.set(-0.3 + (i % 3) * 0.02, 0.72 + i * BOX.h * 1.02, 0.01 * hash(i)); b.rotation.y = 0.08 * (hash(i + 4) - 0.5); s.add(b); } for (let i = 0; i < 6; i++) { const b = pizzaBox(T); b.position.set(0.25, 0.27 + i * BOX.h * 1.02, 0); b.rotation.y = 0.1 * (hash(i + 9) - 0.5); s.add(b); } }
  const plant = await model('potted_plant'); if (plant) { plant.position.set(-2.35, 0, BZ + 0.45); g.add(plant); }
  { const c = k.group(3.9, 0, BZ + 0.35, -0.3); const ck = makeKit(T, c); ck.box(0.34, 0.95, 0.34, std(T, '#e8eaee', { roughness: 0.4 }), 0, 0.475, 0, { r: 0.03 }); ck.cyl(0.14, 0.14, 0.42, new T.MeshStandardMaterial({ color: '#8ac8f0', roughness: 0.1, transparent: true, opacity: 0.7 }), 0, 1.16, 0, { seg: 18 }); }
  { const f = k.group(2.2, 0, BZ + 0.3, 0); const fk = makeKit(T, f); fk.box(0.46, 1.05, 0.55, std(T, '#7e8692', { roughness: 0.45 }), 0, 0.525, 0, { r: 0.01 }); for (let i = 0; i < 3; i++) { fk.box(0.42, 0.3, 0.02, steel, 0, 0.18 + i * 0.33, 0.28, { r: 0.006 }); fk.box(0.12, 0.025, 0.03, blk, 0, 0.27 + i * 0.33, 0.3, { r: 0.006 }); } }
  // the desk: top DY, x -0.95..0.95, z -1.45..-0.65
  k.box(1.9, 0.05, 0.8, wood, 0, DY - 0.025, -1.05, { r: 0.012 }); k.box(0.5, DY - 0.05, 0.76, wood, -0.68, (DY - 0.05) / 2, -1.06, { r: 0.01 }); k.box(0.5, DY - 0.05, 0.76, wood, 0.68, (DY - 0.05) / 2, -1.06, { r: 0.01 }); k.box(0.86, 0.5, 0.03, woodL, 0, DY - 0.3, -0.68, { r: 0.006 });
  for (const x of [-0.68, 0.68]) for (let i = 0; i < 3; i++) k.box(0.08, 0.02, 0.02, steel, x, 0.18 + i * 0.2, -0.665, { r: 0.004 });
  // laptop (screen toward the manager), a phone, a mug, papers
  { const l = k.group(0.05, DY, -1.22, PI); const lk = makeKit(T, l); lk.box(0.36, 0.015, 0.25, steel, 0, 0.0075, 0, { r: 0.006 }); lk.box(0.36, 0.24, 0.012, steel, 0, 0.12, 0.12, { r: 0.006, rot: [-0.25, 0, 0] }); }
  k.box(0.08, 0.01, 0.16, blk, -0.25, DY + 0.005, -0.95, { r: 0.004, rot: [0, 0.4, 0] }); k.cyl(0.04, 0.036, 0.1, std(T, '#ffffff', { roughness: 0.3 }), -0.75, DY + 0.05, -1.3, { seg: 14 });
  for (let i = 0; i < 3; i++) k.box(0.22, 0.004, 0.3, std(T, '#fbf8ee', { roughness: 0.9 }), -0.62 + 0.02 * i, DY + 0.002 + i * 0.004, -1.2, { r: 0, rot: [0, 0.1 * i - 0.1, 0], cast: false });
  const lamp = await model('desk_lamp'); if (lamp) { lamp.position.set(0.82, DY, -1.36); lamp.rotation.y = -0.5; lamp.scale.setScalar(0.85); g.add(lamp); }
  // the big STOP button: a yellow housing with a red dome (camera-left on the desk, under the manager's own right hand)
  const BXp = new T.Vector3(-0.42, DY, -1.12), btn = k.group(BXp.x, DY, BXp.z, 0); const bk = makeKit(T, btn); bk.box(0.24, 0.1, 0.24, yel, 0, 0.05, 0, { r: 0.02 });
  const stripe = canvasTex(T, 256, 64, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#1c1a22' : '#ffc81e'; x.beginPath(); x.moveTo(i * 28 - 20, h); x.lineTo(i * 28, 0); x.lineTo(i * 28 + 14, 0); x.lineTo(i * 28 - 6, h); x.fill(); } });
  bk.box(0.245, 0.03, 0.245, printed(T, stripe), 0, 0.015, 0, { r: 0.006 }); const stopT = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#1c1a22'; x.fillRect(0, 0, w, h); txt(x, 'STOP', 46, w / 2, h / 2 + 2, '#ffffff'); });
  bk.box(0.16, 0.04, 0.005, printed(T, stopT), 0, 0.06, 0.122, { r: 0, cast: false });
  const domeG = new T.Group(); domeG.position.y = 0.1; btn.add(domeG); const domeM = std(T, '#e81c1c', { roughness: 0.25, emissive: '#ff2010', emissiveIntensity: 0 }); const dk = makeKit(T, domeG); dk.cyl(0.085, 0.085, 0.03, domeM, 0, 0.015, 0, { seg: 28 }); dk.sph(0.085, domeM, 0, 0.03, 0, { s: [1, 0.55, 1], seg: 24 }); dk.cyl(0.095, 0.095, 0.012, steel, 0, 0.0, 0, { seg: 28 });
  // the TATTOOS flip counter on the desk (camera-right), face toward the camera
  const cnt = liveTex(T, 512, 256), CNp = new T.Vector3(0.45, DY, -0.85);
  { const c = k.group(CNp.x, DY, CNp.z, -0.12); const ck = makeKit(T, c); ck.box(0.46, 0.25, 0.14, blk, 0, 0.125, 0, { r: 0.02 }); ck.box(0.5, 0.03, 0.18, steel, 0, 0.015, 0, { r: 0.008 }); const m = new T.Mesh(new T.PlaneGeometry(0.42, 0.21), screen(T, cnt.t, 0.95)); m.position.set(0, 0.135, 0.0705); m.userData.noInk = true; m.userData.noCheck = true; c.add(m); }
  const drawCount = (n, red) => { const key = Math.floor(n) + '|' + (red > 0.5 ? 1 : 0); if (cnt.key === key) return; cnt.key = key; const x = cnt.x, w = 512, h = 256; x.fillStyle = '#121218'; x.fillRect(0, 0, w, h); txt(x, 'TATTOOS', 34, w / 2, 32, red > 0.5 ? '#ff6a5a' : '#c8d0dc');
    const s = String(Math.max(0, Math.floor(n))).padStart(3, '0'); for (let i = 0; i < 3; i++) { rr(x, 40 + i * 148, 62, 136, 180, 14, red > 0.5 ? '#5a0a0a' : '#2a2a34'); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(40 + i * 148, 150, 136, 4); txt(x, s[i], 150, 108 + i * 148, 156, red > 0.5 ? '#ff3a2a' : '#ffffff'); } cnt.t.needsUpdate = true; };
  const set = (u = {}) => { drawScreen(u.feed ?? 0.3, u.closed ?? 0); drawCount(u.n ?? 120, u.red ?? 0); const p = u.press ?? 0; domeG.position.y = 0.1 - 0.035 * p; domeM.emissiveIntensity = 0.9 * (u.glow ?? p);
    const d = u.day ?? 4, k2 = clamp(d - 4); leafP.rotation.x = -2.6 * ease(0, 1, k2); leafP.visible = k2 < 0.98; leaf.position.z = 0.01 * k2; };
  set({});
  const marks = { manager: new T.Vector3(0, 0, -1.68), button: new T.Vector3(BXp.x, DY + 0.15, BXp.z), counter: new T.Vector3(CNp.x, DY + 0.135, CNp.z + 0.075), screen: new T.Vector3(0, SY, BZ + 0.1), calendar: new T.Vector3(CX, CY, BZ + 0.07), deskY: DY, deskFront: -0.65 };
  return done(g, { kind: 'hq18', bg: new T.Color('#c8bcc0'), set, marks, classes: { cloth: [carpet, green], wall: [wall, wallB], wood: [wood, woodL], metal: [steel], paint: [blk, yel] }, mirror: [] }); }

// ---- the cost diagram: one coin against a hall of pizza boxes ----------------------------------------------------------------------
export async function costStage(T, o = {}) { setLogo(o.logo); const g = new T.Group(); g.name = 'cost18'; const k = makeKit(T, g), CEIL = 4.1;
  const floorT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#1a2448'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,150,255,.22)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } });
  floorT.wrapS = floorT.wrapT = T.RepeatWrapping; floorT.repeat.set(10, 10); const floor = std(T, '#ffffff', { map: floorT, roughness: 0.3 });
  k.box(40, 0.1, 40, floor, 2, -0.05, -12, { r: 0, cls: 'silhouette' });
  const navy = std(T, '#1c2654', { roughness: 0.8 }), steel = std(T, '#5a6478', { roughness: 0.4, metalness: 0.6 }), blk = std(T, '#16161e', { roughness: 0.5 }), glass = new T.MeshStandardMaterial({ color: '#d8f0fa', roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false });
  k.box(40, 9, 0.2, navy, 2, 4.5, -32, { r: 0, cast: false });
  // the ceiling: a dark deck with a steel truss grid and strip lights
  k.box(40, 0.1, 40, std(T, '#121830', { roughness: 0.9 }), 2, CEIL + 0.35, -12, { r: 0, cast: false });
  for (let i = 0; i < 12; i++) k.box(40, 0.12, 0.12, steel, 2, CEIL + 0.2, 2 - i * 3, { r: 0.01, cast: false }); for (let i = 0; i < 10; i++) k.box(0.12, 0.12, 40, steel, -12 + i * 3.2, CEIL + 0.26, -12, { r: 0.01, cast: false });
  for (let i = 0; i < 10; i++) { const s = k.box(0.12, 0.03, 2.2, basic(T, '#e8f0ff'), -9 + i * 3.2, CEIL + 0.13, 0.6 - (i % 2) * 3, { r: 0, cast: false }); ghost(s); }
  // left: the plinth and the glass jar for ONE coin
  const JX = -1.02, JZ = 0.7, JY = 1.02; k.box(0.42, JY - 0.24, 0.42, std(T, '#f4f2ec', { roughness: 0.4 }), JX, (JY - 0.24) / 2, JZ, { r: 0.02 }); k.box(0.46, 0.03, 0.46, std(T, '#ffd23a', { roughness: 0.4 }), JX, JY - 0.225, JZ, { r: 0.008 });
  const jar = new T.Mesh(new T.CylinderGeometry(0.1, 0.09, 0.22, 24, 1, true), new T.MeshStandardMaterial({ color: '#bfe4f4', roughness: 0.08, transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide })); jar.position.set(JX, JY - 0.1, JZ); jar.userData.noCheck = true; jar.userData.noFit = true; g.add(jar); k.cyl(0.09, 0.09, 0.012, glass, JX, JY - 0.205, JZ, { seg: 24 }).userData.noCheck = true;
  const jarRim = new T.Mesh(new T.TorusGeometry(0.1, 0.008, 6, 28), std(T, '#8a98a8', { roughness: 0.55 })); jarRim.rotation.x = PI / 2; jarRim.position.set(JX, JY + 0.01, JZ); g.add(jarRim);
  const tagT = canvasTex(T, 512, 160, (x, w, h) => { rr(x, 0, 0, w, h, 24, '#ffffff'); txt(x, 'TATTOO', 56, w / 2, 52, INKC); txt(x, 'PAID ONCE', 46, w / 2, 116, '#d8261c'); });
  k.box(0.38, 0.12, 0.006, printed(T, tagT, { rough: 0.5 }), JX, 0.62, JZ + 0.214, { r: 0, cast: false });
  // the columns: 350 stacks of pizza boxes (hero first), one InstancedMesh of boxes; and one dropping box per column top
  const PER = Math.floor((CEIL - 0.04) / BOX.h), HERO = new T.Vector3(0.75, 0, -0.2), COLS = [HERO.clone()];
  for (let r = 0; COLS.length < 350; r++) for (let c = -7; c <= 9 && COLS.length < 350; c++) { const x = c * 0.88 + 0.75, z = -1.35 - r * 0.92; if (Math.abs(x - HERO.x) < 0.5 && r === 0) continue; COLS.push(new T.Vector3(x + 0.12 * (hash(r * 31 + c) - 0.5), 0, z)); }
  const dist = COLS.map(p => p.distanceTo(HERO)), maxD = Math.max(...dist);
  const im = new T.InstancedMesh(new T.BoxGeometry(BOX.w, BOX.h * 0.985, BOX.w), boxMats(T), COLS.length * PER); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.userData.noCheck = true; im.userData.noContact = true; g.add(im);
  const M4 = new T.Matrix4(), Qr = new T.Quaternion(), Pv = new T.Vector3(), Sv = new T.Vector3(1, 1, 1), Yax = new T.Vector3(0, 1, 0), Z0 = new T.Matrix4().makeScale(0, 0, 0);
  // the COST board, hanging from the truss over the hero column
  const bd = liveTex(T, 1024, 512), BDp = new T.Vector3(2.45, 3.05, -0.95);
  { const b = k.group(BDp.x, BDp.y, BDp.z, -0.32); const bk2 = makeKit(T, b); bk2.box(1.9, 0.98, 0.1, blk, 0, 0, 0, { r: 0.03 }); const m = new T.Mesh(new T.PlaneGeometry(1.8, 0.9), screen(T, bd.t, 0.96)); m.position.z = 0.052; m.userData.noInk = true; m.userData.noCheck = true; b.add(m); for (const x of [-0.7, 0.7]) bk2.cyl(0.012, 0.012, CEIL - BDp.y + 0.2, steel, x, (CEIL - BDp.y + 0.2) / 2 + 0.45, 0, { seg: 6 }); }
  const drawBoard = (cost, week) => { const key = Math.floor(cost / 997) + '|' + Math.floor(week); if (bd.key === key) return; bd.key = key; const x = bd.x, w = 1024, h = 512; x.fillStyle = '#0c0c14'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
    txt(x, 'COST', 74, 60, 80, '#ff5a4a', 'left'); txt(x, 'WEEK ' + Math.max(1, Math.floor(week)), 62, w - 60, 80, '#ffd23a', 'right'); txt(x, comma(cost), 168, w / 2, 262, '#ffffff'); txt(x, 'PIZZAS OWED', 56, w / 2, 410, '#c8d0dc'); bd.t.needsUpdate = true; };
  let lastKey = null;
  const set = (u = {}) => { const hero = u.hero ?? 0, rest = u.rest ?? 0, t = u.t ?? 0, key = hero.toFixed(4) + '|' + rest.toFixed(4); drawBoard(u.cost ?? 0, u.week ?? 1); tag.visible = (u.once ?? 0) > 0.01; tag.scale.setScalar(Math.max(0.01, u.once ?? 0));
    if (key === lastKey) return; lastKey = key; let n = 0;
    COLS.forEach((p, ci) => { const want = ci === 0 ? hero : clamp((rest * (maxD + 6) - dist[ci]) / 5) * PER * (0.96 + 0.04 * hash(ci)), full = Math.min(PER, Math.floor(want)), f = want - Math.floor(want);
      for (let j = 0; j < PER; j++) { let y = -1; if (j < full) y = j * BOX.h; else if (j === full && f > 0.02 && j < PER) y = j * BOX.h + 0.7 * (1 - f) * (1 - f) * (ci === 0 ? 1.2 : 0.5);
        if (y < 0) { im.setMatrixAt(ci * PER + j, Z0); continue; } Qr.setFromAxisAngle(Yax, 0.18 * (hash(ci * 131 + j) - 0.5) + (j === full ? 0.4 * (1 - f) : 0)); Pv.set(p.x + 0.012 * (hash(j + ci) - 0.5), y + BOX.h / 2, p.z + 0.012 * (hash(j * 7 + ci) - 0.5)); M4.compose(Pv, Qr, Sv); im.setMatrixAt(ci * PER + j, M4); n++; } });
    im.instanceMatrix.needsUpdate = true; };
  const tag = pill(T, '\u00d71 TATTOO', '#ffd23a', INKC, 0.11); tag.position.set(JX, JY + 0.34, JZ); g.add(tag);
  set({});
  const marks = { customer: new T.Vector3(-0.48, 0, 0.62), jar: new T.Vector3(JX, JY, JZ), hero: HERO.clone(), board: BDp.clone(), per: PER, ceil: CEIL, cols: COLS };
  return done(g, { kind: 'cost18', bg: new T.Color('#0c1228'), set, marks, tag, classes: { marble: [floor], wall: [navy], metal: [steel], paint: [blk] }, mirror: [floor] }); }

// ---- the bakery, and the circus in the street outside --------------------------------------------------------------------------------
export async function bakery(T, o = {}) { const g = new T.Group(); g.name = 'bakery18'; const k = makeKit(T, g), BZ = -2.6, FZ = 2.5, HH = 3.1, CY = 1.0;
  const tile = std(T, '#e8e2d4', { roughness: 0.3 }), wall = std(T, '#f6dce0'), wallD = std(T, '#e8a8b8', { roughness: 0.6 }), wood = std(T, '#b8804a', { roughness: 0.45 }), woodD = std(T, '#7a4a2a', { roughness: 0.5 }), steel = std(T, '#c0c6ce', { roughness: 0.25, metalness: 0.75 }),
    blk = std(T, '#22232a', { roughness: 0.5 }), mint = std(T, '#7ad0b8', { roughness: 0.5 }), white = std(T, '#fbf8f2', { roughness: 0.5 });
  const ft = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e88aa0' : '#fbf4ec'; x.fillRect(i * 64, j * 64, 64, 64); } }); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(5, 4); tile.map = ft;
  k.box(8, 0.1, FZ - BZ + 0.2, tile, 0, -0.05, (FZ + BZ) / 2, { r: 0, cls: 'silhouette' }); k.box(8, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false });
  for (const sx of [-3.9, 3.9]) k.box(0.12, HH, FZ - BZ, wall, sx, HH / 2, (FZ + BZ) / 2, { r: 0, cast: false });
  k.box(8, 0.1, FZ - BZ + 0.2, white, 0, HH + 0.05, (FZ + BZ) / 2, { r: 0, cast: false });
  // the front wall (z FZ): window A (x -2.8..0.4), the door (x 0.7..1.7), window B (x 2.0..2.9); real holes
  const FW = (x0, x1, y0, y1) => k.box(x1 - x0, y1 - y0, 0.14, wallD, (x0 + x1) / 2, (y0 + y1) / 2, FZ + 0.07, { r: 0, cast: false });
  FW(-3.9, -2.8, 0, HH); FW(0.4, 0.7, 0, HH); FW(1.7, 2.0, 0, HH); FW(2.9, 3.9, 0, HH); FW(-2.8, 0.4, 0, 0.7); FW(2.0, 2.9, 0, 0.85); FW(-2.8, 0.4, 2.6, HH); FW(0.7, 1.7, 2.2, HH); FW(2.0, 2.9, 2.4, HH);
  for (const [x0, x1, y0, y1] of [[-2.8, 0.4, 0.7, 2.6], [2.0, 2.9, 0.85, 2.4]]) { k.box(x1 - x0 + 0.06, 0.06, 0.3, woodD, (x0 + x1) / 2, y0, FZ + 0.02, { r: 0.008 }); for (const xx of [x0, x1]) k.box(0.06, y1 - y0, 0.16, woodD, xx, (y0 + y1) / 2, FZ + 0.07, { r: 0.006 }); }
  // the roller blinds: striped, down until set({ blind })
  const blT = canvasTex(T, 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8708a'; x.fillRect(i * 32, 0, 32, h); } }); blT.wrapS = T.RepeatWrapping;
  const blinds = [[-2.8, 0.4, 2.6, 1.9], [2.0, 2.9, 2.4, 1.55]].map(([x0, x1, y1, bh]) => { const w = x1 - x0, p = new T.Group(); p.position.set((x0 + x1) / 2, y1, FZ - 0.03); g.add(p); const tx = blT.clone(); tx.repeat.set(w * 2.5, 1); tx.needsUpdate = true;
    const m = new T.Mesh(new T.PlaneGeometry(w, bh), std(T, '#ffffff', { map: tx, roughness: 0.85, side: T.DoubleSide })); m.position.y = -bh / 2; m.castShadow = false; m.receiveShadow = true; p.add(m); const roll = makeKit(T, p).cyl(0.05, 0.05, w + 0.04, std(T, '#e8708a'), 0, 0.02, 0, { rot: [0, 0, PI / 2], seg: 14 }); roll.castShadow = false;
    const bar = makeKit(T, p).box(w, 0.04, 0.03, woodD, 0, -bh, 0, { r: 0.006, cast: false }); return { p, m, bar, w, bh }; });
  // the door: a frame and a glass-panelled leaf hinged at x 0.7, swinging in (toward -z)
  const hinge = k.group(0.72, 0, FZ + 0.02, 0); const dk = makeKit(T, hinge), doorM = std(T, '#3a8a7a', { roughness: 0.45 }), dglass = new T.MeshStandardMaterial({ color: '#d8f0fa', roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false });
  dk.box(0.06, 2.18, 0.05, doorM, 0.03, 1.09, 0, { r: 0.006 }); dk.box(0.06, 2.18, 0.05, doorM, 0.93, 1.09, 0, { r: 0.006 }); dk.box(0.96, 0.1, 0.05, doorM, 0.48, 2.13, 0, { r: 0.006 }); dk.box(0.96, 0.9, 0.05, doorM, 0.48, 0.45, 0, { r: 0.006 }); dk.box(0.96, 0.06, 0.05, doorM, 0.48, 1.0, 0, { r: 0.006 });
  const dg = new T.Mesh(new T.PlaneGeometry(0.84, 1.08), dglass); dg.position.set(0.48, 1.57, 0); dg.userData.noCheck = true; dg.userData.noFit = true; hinge.add(dg); dk.sph(0.03, std(T, '#e2b440', { metalness: 0.6, roughness: 0.3 }), 0.84, 1.0, -0.05);
  const openT = canvasTex(T, 256, 128, (x, w, h) => { rr(x, 0, 0, w, h, 18, '#ffffff'); txt(x, 'OPEN', 70, w / 2, h / 2 + 3, '#d8261c'); }); dk.box(0.3, 0.15, 0.006, printed(T, openT), 0.48, 1.7, -0.03, { r: 0, cast: false });
  const bell = dk.cyl(0.03, 0.05, 0.06, std(T, '#e2b440', { metalness: 0.6, roughness: 0.3 }), 0.1, 2.24, -0.07, { seg: 12 });
  // the back: shelves of cakes and bread, the FREE CAKE FOR CLOWNS banner, a menu, a cake stand
  const ban = canvasTex(T, 1024, 300, (x, w, h) => { rr(x, 0, 0, w, h, 30, '#ffd23a'); rr(x, 14, 14, w - 28, h - 28, 22, null, 8, '#d8261c'); txt(x, 'FREE CAKE', 128, w / 2, 108, '#d8261c'); txt(x, 'FOR CLOWNS', 104, w / 2, 222, INKC);
    for (const [cx, cy] of [[70, 70], [w - 70, 70], [70, h - 60], [w - 70, h - 60]]) { x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(cx, cy, 26, 0, TAU); x.fill(); } });
  k.box(1.45, 0.43, 0.04, printed(T, ban, { rough: 0.5 }), -0.1, 2.3, BZ + 0.05, { r: 0.01, cast: false });
  const cakes = []; for (const [y, n] of [[1.45, 5], [1.92, 5]]) { k.box(1.4, 0.04, 0.34, wood, 2.0, y, BZ + 0.2, { r: 0.006 }); k.box(1.4, 0.04, 0.34, wood, -2.1, y, BZ + 0.2, { r: 0.006 }); }
  const cakeA = await model('strawberry_cake'), cakeB = await model('carrot_cake'), crois = await model('croissant');
  for (const [sx, y] of [[2.0, 1.47], [2.0, 1.94], [-2.1, 1.47], [-2.1, 1.94]]) for (let i = 0; i < 4; i++) { const src = (i + (y > 1.6 ? 1 : 0)) % 2 ? cakeA : cakeB; if (!src) continue; const c = src.clone(true); c.position.set(sx - 0.48 + i * 0.32, y + 0.02, BZ + 0.2); c.rotation.y = hash(i + sx * 3) * TAU; c.scale.setScalar(1.05); g.add(c); cakes.push(c); }
  // bread baskets under the shelves; a tiered cake stand on the back counter
  k.box(7.7, 0.9, 0.55, white, 0, 0.45, BZ + 0.3, { r: 0.01 }); k.box(7.75, 0.04, 0.6, wood, 0, 0.92, BZ + 0.3, { r: 0.006 });
  if (crois) for (let i = 0; i < 9; i++) { const c = crois.clone(true); c.position.set(-3.3 + i * 0.12 + (i > 4 ? 0.3 : 0), 0.94, BZ + 0.3 + 0.08 * (hash(i) - 0.5)); c.rotation.y = hash(i + 2) * TAU; c.scale.setScalar(1.2); g.add(c); }
  { const s = k.group(2.9, 0.94, BZ + 0.3, 0); const sk = makeKit(T, s); for (let i = 0; i < 3; i++) { sk.cyl(0.2 - i * 0.05, 0.2 - i * 0.05, 0.012, white, 0, 0.12 + i * 0.18, 0, { seg: 24 }); sk.cyl(0.012, 0.012, 0.18, steel, 0, 0.03 + i * 0.18, 0, { seg: 8 }); sk.cyl(0.14 - i * 0.035, 0.14 - i * 0.035, 0.1, std(T, ['#f6c8d4', '#fff4e0', '#c8e8d8'][i], { roughness: 0.6 }), 0, 0.18 + i * 0.18, 0, { seg: 24 }); } }
  // the counter (top CY, x -2.0..1.6, front face z -0.85), a glass display, a till, a cake on the counter
  k.box(3.6, CY - 0.05, 0.7, mint, -0.2, (CY - 0.05) / 2, -1.2, { r: 0.012 }); k.box(3.7, 0.05, 0.78, wood, -0.2, CY - 0.025, -1.2, { r: 0.01 }); k.box(3.5, 0.05, 0.02, std(T, '#e2b440', { metalness: 0.5, roughness: 0.3 }), -0.2, CY - 0.32, -0.845, { r: 0.004, cast: false });
  const glass = new T.MeshStandardMaterial({ color: '#d8f0fa', roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false });
  { const c = k.group(-1.62, CY, -1.2, 0); const ck = makeKit(T, c); ck.box(1.1, 0.02, 0.6, steel, 0, 0.01, 0, { r: 0.004 }); const gl = new T.Mesh(new T.BoxGeometry(1.1, 0.36, 0.6), glass); gl.position.y = 0.2; gl.userData.noCheck = true; gl.userData.noFit = true; c.add(gl); ck.box(1.1, 0.02, 0.6, steel, 0, 0.38, 0, { r: 0.004, cast: false });
    for (let i = 0; i < 3; i++) { const src = i % 2 ? cakeA : cakeB; if (!src) continue; const m = src.clone(true); m.position.set(-0.35 + i * 0.35, 0.02, 0); m.scale.setScalar(1.1); c.add(m); } }
  const till = await model('cash_register'); if (till) { till.position.set(1.15, CY, -1.3); till.rotation.y = -0.5; till.scale.setScalar(0.75); g.add(till); }
  // outside: the street, the far kerb, the circus tent, bunting, the elephant, crates; groups appear with set({ circus: 1 })
  const street = new T.Group(); g.add(street); const sk = makeKit(T, street), asph = std(T, '#6a6a72', { roughness: 0.9 }), pave = std(T, '#c8c0b4', { roughness: 0.85 }), grass = std(T, '#6aa84a', { roughness: 0.95 });
  sk.box(60, 0.1, 3, pave, 0, -0.05, FZ + 1.6, { r: 0 }); sk.box(60, 0.1, 10, asph, 0, -0.07, FZ + 8, { r: 0 }); sk.box(60, 0.12, 40, grass, 0, -0.06, FZ + 33, { r: 0 });
  const circus = new T.Group(); g.add(circus); const ck = makeKit(T, circus);
  const tentT = canvasTex(T, 1024, 256, (x, w, h) => { for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d8261c'; x.fillRect(i * w / 24, 0, w / 24 + 1, h); } x.fillStyle = '#ffd23a'; x.fillRect(0, h - 28, w, 28); }); tentT.wrapS = T.RepeatWrapping;
  const TX = -0.4, TZ = FZ + 17;
  { const wallG = new T.CylinderGeometry(7, 7, 4.2, 48, 1, true), m = new T.Mesh(wallG, new T.MeshStandardMaterial({ map: tentT, roughness: 0.8, side: T.DoubleSide })); m.position.set(TX, 2.1, TZ); m.castShadow = m.receiveShadow = true; circus.add(m);
    const roofT = tentT.clone(); roofT.needsUpdate = true; const roof = new T.Mesh(new T.ConeGeometry(7.6, 4.8, 48, 1, true), new T.MeshStandardMaterial({ map: roofT, roughness: 0.8, side: T.DoubleSide })); roof.position.set(TX, 4.2 + 2.4, TZ); roof.castShadow = true; circus.add(roof);
    ck.cyl(0.08, 0.08, 2.2, std(T, '#e2b440', { metalness: 0.5 }), TX, 9.6, TZ, { seg: 8 }); }
  const flagT = canvasTex(T, 128, 64, (x, w, h) => { x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h / 2); x.lineTo(0, h); x.fill(); });
  const flag = new T.Mesh(new T.PlaneGeometry(1.0, 0.5, 6, 1), new T.MeshStandardMaterial({ map: flagT, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.7 })); flag.position.set(TX + 0.5, 10.4, TZ); circus.add(flag); const flagP = flag.geometry.attributes.position.array.slice();
  // the tent's entrance (dark, curtains tied back) facing the shop
  { const ent = new T.Mesh(new T.PlaneGeometry(2.4, 3.0), std(T, '#2a1020', { roughness: 0.9 })); ent.position.set(TX + 1.6, 1.5, TZ - 6.85); ent.rotation.y = 0.25; circus.add(ent); }
  // bunting from the shop front out to the tent
  const bunt = [[-3.5, 2.9, FZ + 0.5], [TX - 3, 5.2, TZ - 5]].concat([[2.5, 2.9, FZ + 0.5], [TX + 3.5, 5.2, TZ - 5]]);
  for (let s = 0; s < 2; s++) { const a = new T.Vector3(...bunt[s * 2]), b = new T.Vector3(...bunt[s * 2 + 1]); const n = 22; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = a.clone().lerp(b, u); p.y -= 0.9 * Math.sin(u * PI); const tri = new T.Mesh(new T.ConeGeometry(0.12, 0.28, 3), std(T, ['#d8261c', '#ffd23a', '#2f7fe8', '#3ac860'][i % 4], { roughness: 0.7 })); tri.rotation.x = PI; tri.position.copy(p).add(new T.Vector3(0, -0.14, 0)); circus.add(tri); } }
  // crates, a drum, a cannon-red pedestal, lamp posts along the kerb
  for (let i = 0; i < 4; i++) ck.box(0.6, 0.5, 0.6, std(T, '#b8844a', { roughness: 0.8 }), -3.4 + i * 0.7, 0.25 + (i === 2 ? 0.5 : 0), FZ + 7 + (i % 2) * 0.3, { r: 0.02 });
  { const d = ck.cyl(0.45, 0.45, 0.7, std(T, '#2f7fe8', { roughness: 0.4 }), 3.4, 0.35, FZ + 5.2, { seg: 24 }); ck.cyl(0.47, 0.47, 0.06, std(T, '#ffd23a'), 3.4, 0.72, FZ + 5.2, { seg: 24 }); void d; }
  { const pd = ck.cyl(0.5, 0.6, 0.45, std(T, '#d8261c', { roughness: 0.4 }), -2.0, 0.225, FZ + 5.6, { seg: 24 }); ck.cyl(0.52, 0.52, 0.05, std(T, '#ffd23a'), -2.0, 0.46, FZ + 5.6, { seg: 24 }); void pd; }
  for (const x of [-5, 4.6]) { ck.cyl(0.06, 0.08, 3.6, blk, x, 1.8, FZ + 2.8, { seg: 10 }); ck.sph(0.18, basic(T, '#fff4d0'), x, 3.7, FZ + 2.8); }
  const ELE = elephant(T); ELE.position.set(0.15, 0, FZ + 7.6); ELE.rotation.y = PI + 0.3; circus.add(ELE);
  const update = (t) => { const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = flagP[i * 3]; p.setZ(i, 0.12 * Math.sin(t * 6 + x0 * 5) * (x0 + 0.5)); } p.needsUpdate = true; };
  const set = (u = {}) => { const t = u.t || 0; hinge.rotation.y = -1.45 * (u.door || 0); bell.rotation.z = 0.5 * Math.sin(t * 22) * Math.exp(-3 * Math.max(0, t - (u.ring ?? -9))) * (t > (u.ring ?? 99) ? 1 : 0);
    blinds.forEach(b => { const up = u.blind || 0; b.m.scale.y = Math.max(0.02, 1 - up); b.m.position.y = -b.bh / 2 * (1 - up); b.bar.position.y = -b.bh * (1 - up) - 0.02; });
    circus.visible = !!u.circus; street.visible = true; ELE.userData.set({ t, trunk: u.trunk || 0, ear: 0.6 }); };
  set({});
  const marks = { baker: new T.Vector3(-0.15, 0, -1.8), clownIn: new T.Vector3(1.55, 0, FZ + 1.0), clownAt: new T.Vector3(-0.3, 0, -0.3), door: new T.Vector3(1.2, 0, FZ), counterY: CY, counterFront: -0.81,
    jugglers: [new T.Vector3(-1.25, 0, FZ + 3.3), new T.Vector3(-0.15, 0, FZ + 4.3)], ringmaster: new T.Vector3(1.25, 0, FZ + 2.4), strong: new T.Vector3(-2.0, 0.47, FZ + 5.6), elephant: ELE.position.clone(), tent: new T.Vector3(TX, 0, TZ) };
  return done(g, { kind: 'bakery18', bg: new T.Color('#f0dcd8'), update, set, marks, ELE, circus, classes: { marble: [tile], wall: [wall, wallD, white], wood: [wood, woodD], paint: [blk, mint, doorM], metal: [steel], cloth: [grass] }, mirror: [tile] }); }

// ---- a tattoo studio corner (stand-in for A's studio) ------------------------------------------------------------------------------
export async function booth(T, o = {}) { setLogo(o.logo); const g = new T.Group(); g.name = 'booth18'; const k = makeKit(T, g), BZ = -2.0, HH = 2.9;
  const floor = std(T, '#3a3a40', { roughness: 0.4 }), wall = std(T, '#2c2a34'), wallL = std(T, '#d8cfc4'), leather = std(T, '#1c1a20', { roughness: 0.45 }), steel = std(T, '#b8bec8', { roughness: 0.3, metalness: 0.7 }), blk = std(T, '#22232a', { roughness: 0.5 });
  k.box(9, 0.1, 7, floor, 0, -0.05, 0.5, { r: 0, cls: 'silhouette' }); k.box(9, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(0.12, HH, 7, wallL, -3.0, HH / 2, 0.5, { r: 0, cast: false });
  // flash sheets on the wall
  for (let i = 0; i < 8; i++) { const ft = canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#f4ecd8'; x.fillRect(0, 0, w, h); const r = K.rng(i + 5); for (let j = 0; j < 4; j++) { const cx = 64 + (j % 2) * 128, cy = 80 + Math.floor(j / 2) * 150; if ((i + j) % 3 === 0) logo(x, cx, cy, 44); else { x.strokeStyle = INKC; x.lineWidth = 5; x.fillStyle = ['#d8261c', '#2f7fd0', '#3ac860', '#ffd23a'][(i + j) % 4]; x.beginPath(); for (let q = 0; q < 10; q++) { const a = q * PI / 5 - PI / 2, rr2 = q % 2 ? 18 : 42; x.lineTo(cx + rr2 * Math.cos(a), cy + rr2 * Math.sin(a)); } x.closePath(); x.fill(); x.stroke(); } void r; } });
    k.box(0.4, 0.5, 0.01, printed(T, ft, { rough: 0.7 }), -2.2 + (i % 4) * 0.48, 1.9 - Math.floor(i / 4) * 0.58, BZ + 0.02, { r: 0, cast: false, rot: [0, 0, 0.04 * (hash(i) - 0.5)] }); }
  // window with the OFFER CLOSED sign hung inside it
  const vw = canvasTex(T, 512, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ac8f0'); gr.addColorStop(1, '#f4e8d0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#c8b8a8'; x.fillRect(0, h * 0.55, w, h * 0.45); x.fillStyle = '#b8a898'; for (let i = 0; i < 6; i++) x.fillRect(i * 90, h * 0.58, 70, h * 0.4); });
  const view = new T.Mesh(new T.PlaneGeometry(1.4, 1.3), basic(T, '#ffffff', { map: vw })); view.position.set(1.4, 1.6, BZ + 0.005); ghost(view); g.add(view);
  for (const dx of [-0.73, 0.73]) k.box(0.07, 1.4, 0.08, blk, 1.4 + dx, 1.6, BZ + 0.03, { r: 0.01 }); for (const dy of [-0.68, 0.68]) k.box(1.54, 0.07, 0.08, blk, 1.4, 1.6 + dy, BZ + 0.03, { r: 0.01 });
  const SIGN = closedSign(T); SIGN.position.set(1.4, 2.12, BZ + 0.12); g.add(SIGN);
  // the tattoo chair (reclined), the artist's stool, the lamp, a trolley with ink pots
  const SEATH = 0.55, chair = k.group(-0.3, 0, -0.55, 0); const ck = makeKit(T, chair); ck.box(0.6, 0.12, 0.62, leather, 0, SEATH - 0.06, 0.05, { r: 0.05 }); ck.box(0.6, 0.85, 0.12, leather, 0, SEATH + 0.38, -0.3, { r: 0.05, rot: [-0.32, 0, 0] }); ck.box(0.56, 0.1, 0.56, leather, 0, 0.32, 0.45, { r: 0.04, rot: [0.5, 0, 0] });
  ck.cyl(0.06, 0.06, SEATH - 0.12, steel, 0, (SEATH - 0.12) / 2, 0, { seg: 12 }); ck.cyl(0.32, 0.34, 0.04, steel, 0, 0.02, 0, { seg: 24 }); for (const s of [-1, 1]) ck.box(0.08, 0.06, 0.5, leather, s * 0.36, SEATH + 0.18, 0.02, { r: 0.02 });
  { const l = k.group(0.75, 0, -0.9, 0); const lk = makeKit(T, l); lk.cyl(0.18, 0.2, 0.04, blk, 0, 0.02, 0, { seg: 18 }); lk.cyl(0.02, 0.02, 1.7, steel, 0, 0.87, 0, { seg: 8 }); lk.cyl(0.015, 0.015, 0.7, steel, -0.3, 1.72, 0.15, { rot: [0.3, 0, 1.1], seg: 8 }); lk.cyl(0.14, 0.08, 0.14, blk, -0.6, 1.62, 0.3, { seg: 16 }); const b = lk.cyl(0.12, 0.12, 0.01, basic(T, '#fff8e0'), -0.6, 1.545, 0.3, { seg: 16 }); ghost(b); }
  { const tr = k.group(0.7, 0, 0.1, 0); const tk = makeKit(T, tr); tk.box(0.5, 0.03, 0.36, steel, 0, 0.8, 0, { r: 0.006 }); tk.box(0.5, 0.03, 0.36, steel, 0, 0.35, 0, { r: 0.006 }); for (const [x, z] of [[-0.23, -0.16], [0.23, -0.16], [-0.23, 0.16], [0.23, 0.16]]) tk.cyl(0.01, 0.01, 0.8, steel, x, 0.4, z, { seg: 6 }); for (let i = 0; i < 5; i++) tk.cyl(0.02, 0.02, 0.04, std(T, ['#1c1a22', '#d8261c', '#ffd23a', '#2f7fd0', '#3ac860'][i], { roughness: 0.3 }), -0.16 + i * 0.08, 0.835, 0, { seg: 10 }); }
  const update = (t) => { SIGN.userData.set({ swing: 0.05 * Math.sin(t * 1.6) }); };
  const marks = { seat: new T.Vector3(-0.3, 0, -0.5), seatH: SEATH, artist: new T.Vector3(0.45, 0, -0.15), sign: new T.Vector3(1.4, 1.75, BZ + 0.12) };
  return done(g, { kind: 'booth18', bg: new T.Color('#2a2830'), update, marks, seat: chair, sign: SIGN, classes: { marble: [floor], wall: [wall, wallL], cloth: [leather], metal: [steel], paint: [blk] }, mirror: [floor] }); }
