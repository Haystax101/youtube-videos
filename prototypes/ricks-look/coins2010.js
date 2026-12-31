// READY: looks cast coin coinStream coinHeap coinBox boxStack trolley phone card cardReader popCard milesBoard bank shop mint house porch
// coins2010.js: ep 075 "He bought thousands of dollar coins for free flights" (USA 2007-2011), part A (agent A). Studio-finish sets for the
// coins.html page (072 brawn.html lineage + 3D people from 065), plain MeshStandard paint that studio.js lays scanned surfaces over, canvas
// text, bevelled shapes (interiors.js makeKit). 1 unit = 1 m, y up, floor y = 0. Every update / setter is a pure function of its arguments.
// NO real logos: no Mint seal (the press hall says plain "MINT" on an invented star badge), no card network (the card says REWARDS), no
// airline (the plane icon is a plain white plane), the bank is the invented "CITY SAVINGS BANK", the shop "CORNER STORE".
//
//   import * as C from '../../prototypes/ricks-look/coins2010.js';
// ---- LIGHT ----
//   C.looks(T) -> { bank, shop, mint, kitchen, porch }: LOOK kinds for the page (Object.assign(X.LOOK, C.looks(THREE)); X.makeEnv() after).
// ---- CAST (3D people, generic Rocketbox faces, not likenesses) ----
//   C.PEOPLE roles: flier (THE FLIER, our hero), teller (fed up, says "Not you again!"), driver (delivery), cashier, worker (mint), official
//   (suit; B's "This is a clear abuse!"), customer [4] (bank / airport extras), flierB [2] (other frequent fliers), shopper.
//   await C.loadCast(T, P3, ['flier', 'customer:*', ...]); C.person(T, makeSticky, P3, role, { i, model }) -> P3 person (qaName role+i).
// ---- COINS (gold, matte-ish: roughness .5, metalness .3 so tiny coins never sparkle frame to frame) ----
//   C.coin(T, o)          one hero coin (r 0.0185 * (o.scale ?? 1.4)), invented face: a star and "$1" / "ONE DOLLAR". Axis y (lies flat). userData.r, .h
//   C.coinStream(T, n)    InstancedMesh of n loose coins: userData.set(fn) with fn(i) -> [x, y, z, rx, ry, rz] (world) or null (hidden). noCheck.
//   C.coinHeap(T, o)      a heap of coins filling a w x d footprint (local origin = bottom centre), o { w, d, h, n, seed }. userData.level(k 0..1)
//                         lowers the heap (k = 0: empty, hidden); userData.jiggle(t, amp) shakes the top coins (a running machine).
//   C.coinBox(T, o)       cardboard coin box 0.36 x 0.26 x 0.28 (x, y, z; origin bottom centre) printed "$1 COINS" / "1,000 COINS" / "FREE DELIVERY"
//                         sticker. o.open: no lid, flaps folded out, a coinHeap inside (userData.heap; userData.fill(k)). userData.W/H/D.
//   C.boxStack(T, n)      n closed boxes in a column (userData.show(m) shows the bottom m; fractional m drops the top one in from above).
//   C.trolley(T)          a bank / porter trolley: deck 0.9 x 0.6 at y 0.22, handle bar at y 1.0 (x +-0.25, z -0.36); origin floor centre,
//                         front +z. userData.load(n) shows n boxes on it (2 x 2 x up to 2). userData.handle (local point, middle of the bar).
//   C.phone(T)            phone 0.075 x 0.155 x 0.009, screen +z: userData.set({ miles, plane 0..1 (icon takes off), ping 0..1 }).
//   C.card(T)             a plain rewards card 0.0856 x 0.054 (face +z, long axis x)  C.cardReader(T) terminal: userData.set({ text, ok 0..1 })
//   C.popCard(T, text, o) a floating sign (canvas, faces +z): userData.set(text), userData.pop(k) (0 hidden .. 1 full, overshoots).
//   C.milesBoard(T, o)    a MILES counter sign (dark panel, plane icon): userData.set(miles, plane 0..1). For B's diagram and the hook.
// ---- SETS (Groups for X.addSet; userData { indoors, marks, update, classes, mirror, floorY, bg }) ----
//   C.bank(T, A)  INDOOR, LOOK 'bank'. Hall x -7..7, z -6..5, ceiling 3.6. Front wall z 5 (windows x -5 / -2, glass doors x 2.5..4.5,
//     userData.doors(k) 0 shut .. 1 open). TELLER COUNTER along z -2.2 (x -5.6..2.7, top y 1.08, customer face z -1.9); teller stations
//     marks.teller[0..2] (stand at z -2.75, face +z, x 0.3 / -1.7 / -3.7). COIN-COUNTING KIOSK userData.kiosk at marks.kiosk (1.65, 0, -0.55),
//     faces +z: hopper tray on top (inner floor y 0.96, opening 0.52 x 0.38, centre marks.hopper), readout screen on a wing at its left
//     (y 1.2..1.5, turned to the right) kiosk.userData.set(amount, { ping, sub }) "$1,234"; kiosk.userData.heap (coins in the hopper; level /
//     jiggle). marks.flier (1.65, 0, -1.02): the hero stands BEHIND the kiosk facing +z (the camera) and tips boxes toward the lens into the
//     hopper; marks.trolley (2.62, 0, -1.25) where his trolley of boxes stands. Vault door on the back wall (x 4.6), sign CITY SAVINGS BANK, island desk marks.island
//     (-3.4, 0, 1.6), queue rope at x -0.6 z 0.4..2.6, marks.door (3.5, 0, 5), marks.lane [z 0.9 / 2.2 / 3.4] for walkers (x -6..6).
//   C.shop(T, A)  INDOOR, LOOK 'shop'. x -4..4, z -3..3, front windows z 3. Counter x -1.6..1.0 at z 0 (top y 0.95, customer side +z);
//     marks.reader (card reader, on the counter), marks.cashier (behind, faces +z), marks.buyer (in front, faces -z), shelves at z -2.6
//     and an aisle at x -3 (marks.aisle [a, b] for a walking shopper).
//   C.mint(T, A)  INDOOR, LOOK 'mint'. x -10..10, z -7..5, roof 6. COIN PRESS at marks.press (0, 0, -1.6) faces +z: userData.press.userData.run(t)
//     (ram strokes 3 a second; returns the strike phase 0..1), die top y 1.02; CHUTE from marks.chute[0] (0.55, 1.0, -1.35) down to the
//     bin marks.chute[1] (1.75, 0.62, -0.9); BIN with a heap (userData.bin.userData.heap). Blanks conveyor from -x into the press.
//     Poster "USE DOLLAR COINS!" on the back wall (marks.poster, x -3.4, y 2.2), the MINT badge sign, marks.worker (1.3, 0, -0.1).
//   C.house(T, A) INDOOR, LOOK 'kitchen'. HALL x -1.1..1.1, z 0..5 (front door in the wall z 5, door x -0.5..0.5), KITCHEN x -1.1..4.2, z -4..0
//     (window in the +x wall). Table marks.table (1.6, 0.76, -1.9) 1.2 x 0.8, chair marks.chair (1.6, 0, -2.55, seat 0.46, sitter faces +z),
//     LAPTOP userData.laptop on the table facing the sitter: laptop.userData.set({ orders, miles, cursor: [u, v], click 0..1, page }) with
//     page 'shop' (the order page) | 'paid' (statement paid). userData.stacks(n): n boxes (0..40) piled along the hall's -x wall
//     (marks.stacks[0..4] at x -0.78, fractional n drops the newest in); userData.stackTop(i, n) the top of stack i. marks.hall (0, 0, 2.6).
//   C.porch(T, A) OUTDOOR, LOOK 'porch'. Front of a suburban house: facade z 0 (faces +z), porch deck y 0.45 (x -2.6..2.6, z 0..2.2), steps
//     to z 3.0, path to the sidewalk z 9, street z 10..16, white delivery van (catalog 'van', CC BY: credit) at marks.van (2.2, 0, 12.6),
//     nose +x. Front door x -0.5..0.5 (userData.door(k) 0 shut .. 1 open, swings in), doorbell marks.bell (0.72, 1.5, 0.03).
//     marks.porchBoxes [] (box spots on the deck), marks.step (0, 0.45, 2.0), marks.inDoor (0, 0.45, -0.5).
import * as K from './kit.js';
import { makeKit } from './interiors.js';

const TAU = Math.PI * 2, INK = '#17121c', PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (f) f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; t.userData.ctx = x; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
function txt(x, s, px, X, Y, fill, o = {}) { x.font = font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); }
const board = (T, w, h, bg, lines, o = {}) => canvasTex(T, w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 14; x.strokeRect((o.bw || 14) / 2, (o.bw || 14) / 2, w - (o.bw || 14), h - (o.bw || 14)); } for (const [s, y, px, c, xx] of lines) txt(x, s, px, xx ?? w / 2, y, c || INK); if (o.draw) o.draw(x, w, h); });
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [o.rx || 0, ry, 0], ...o });
const C_ = new WeakMap(); const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const comma = (n) => Math.round(n).toLocaleString('en-US');
function floorTex(T, base, seed = 3, o = {}) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 7000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(40,44,56,${0.04 + r() * 0.07})` : `rgba(255,255,255,${0.04 + r() * 0.07})`; const s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s); }
  const n = o.tiles ?? 2; x.strokeStyle = o.grout || 'rgba(60,64,76,.3)'; hx.strokeStyle = '#4a4a4a'; x.lineWidth = hx.lineWidth = 4; for (let i = 0; i <= n; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * h / n); c.lineTo(w, i * h / n); c.moveTo(i * w / n, 0); c.lineTo(i * w / n, h); c.stroke(); }
  if (o.wood) { x.strokeStyle = 'rgba(80,50,20,.25)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(0, r() * h); x.bezierCurveTo(w * 0.3, r() * h, w * 0.6, r() * h, w, r() * h); x.stroke(); } } }, { strength: 0.8 }); }
function viewTex(T, kind = 'street') { return canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb2ec'); gr.addColorStop(0.7, '#d8ecfa'); gr.addColorStop(1, '#f4f8fc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(kind.length * 7);
  if (kind === 'street') { for (let i = 0; i < 9; i++) { const bx = i * 120 - 20 + r() * 30, bh = 160 + r() * 160; x.fillStyle = ['#c8b8a0', '#d8c8b4', '#b8a890', '#e0d4c0'][i % 4]; x.fillRect(bx, h * 0.8 - bh, 110, bh); x.fillStyle = 'rgba(80,110,150,.55)'; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(bh / 50); b++) x.fillRect(bx + 12 + a * 32, h * 0.8 - bh + 14 + b * 50, 20, 28); } }
  for (let i = 0; i < 18; i++) { const cx = r() * w, cy = h * (0.72 + r() * 0.1), rr = 30 + r() * 50; x.fillStyle = ['#7aa860', '#6a9a54', '#8ab870'][i % 3]; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); }
  x.fillStyle = '#9a9ca4'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(r() * w, 40 + r() * 100, 90 + r() * 80, 18, 0, 0, TAU); x.fill(); } }); }

// ============================================================ LIGHT (LOOK kinds for the page)
export function looks(T) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize();
  const warmCast = { tint: [0.98, 0.93, 0.86], amb: '#9488b0', rim: '#ffe8bc', lit: [1.45, 1.28, 1.08], shade: [0.54, 0.48, 0.66], side: 0.28, form: 0.95 };
  return {
    // the bank: sun through the front windows (z 5) raking across the stone floor toward the counter
    bank: { base: 'day', fog: ['#d8d0c4', 30, 120], exp: 1.0, dir: vn(0.32, 0.5, 1), sun: [3.3, 3.0, 2.6], amb: [[0.46, 0.45, 0.50], [0.27, 0.24, 0.23]], haze: 0.045,
      windows: [[-5, 1.9], [-2, 1.9], [3.5, 1.4]].map(([x, y], i) => ({ c: [x, y, 5], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], w: i === 2 ? 2.0 : 2.2, h: i === 2 ? 2.6 : 2.0, col: [1.25, 1.18, 1.05] })),
      bounce: { p: [0, 0.4, 0], col: [0.55, 0.48, 0.40] }, cast: warmCast, dust: 0.45 },
    shop: { base: 'day', fog: ['#d4d8dc', 20, 90], exp: 1.0, dir: vn(-0.35, 0.55, 1), sun: [3.1, 2.95, 2.7], amb: [[0.46, 0.47, 0.54], [0.26, 0.25, 0.25]], haze: 0.035,
      windows: [[-2.4, 1.6], [2.2, 1.6]].map(([x, y]) => ({ c: [x, y, 3], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], w: 2.6, h: 1.8, col: [1.2, 1.18, 1.12] })), bounce: { p: [0, 0.4, 0], col: [0.5, 0.48, 0.45] },
      cast: { ...warmCast, tint: [0.97, 0.95, 0.92] }, dust: 0.3 },
    mint: { base: 'day', fog: ['#c4c8d2', 30, 110], exp: 1.0, dir: vn(-0.8, 0.52, 0.3), sun: [3.4, 3.1, 2.7], amb: [[0.38, 0.41, 0.50], [0.21, 0.21, 0.23]], haze: 0.06,
      windows: [-4.5, 0, 4.5].map(z => ({ c: [-10, 4.2, z], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 3.0, h: 2.4, col: [1.25, 1.15, 1.0] })), bounce: { p: [0, 0.4, 0], col: [0.5, 0.47, 0.42] },
      cast: { tint: [0.95, 0.94, 0.92], amb: '#8a8aac', rim: '#fff0cc', lit: [1.42, 1.32, 1.18], shade: [0.50, 0.50, 0.68], side: 0.30, form: 0.95 }, dust: 0.6 },
    kitchen: { base: 'day', fog: ['#d8d0c8', 15, 70], exp: 1.02, dir: vn(1, 0.5, 0.25), sun: [3.2, 2.9, 2.4], amb: [[0.44, 0.40, 0.42], [0.26, 0.21, 0.19]], haze: 0.04,
      windows: [{ c: [4.2, 1.55, -2.0], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.6, h: 1.2, col: [1.25, 1.15, 1.0] }, { c: [0, 1.9, 5], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], w: 0.5, h: 0.6, col: [1.1, 1.05, 1.0] }],
      bounce: { p: [1.5, 0.4, -1.5], col: [0.6, 0.45, 0.32] }, cast: warmCast, dust: 0.4 },
    porch: { base: 'day', sky: ['#2f72d4', '#6ea8ec', '#cfe4f6', '#ffffff'], fog: ['#c4dcf0', 60, 420], exp: 0.94, dir: vn(-0.55, 0.62, 0.55), sun: [3.6, 3.25, 2.7], amb: [[0.52, 0.60, 0.80], [0.30, 0.29, 0.24]], haze: 0,
      cast: { tint: [0.99, 0.96, 0.90], amb: '#a4a0cc', rim: '#fff2cc', lit: [1.5, 1.4, 1.22], shade: [0.58, 0.53, 0.76], side: 0.24, form: 0.9 }, clouds: 'day', dust: 0, mist: '#ffffff' } }; }

// ============================================================ CAST
export const PEOPLE = { flier: 'Male_Adult_14', teller: 'Business_Female_03', driver: 'Delivery_Male_01', cashier: 'Female_Adult_12', worker: 'Wood_Male_01', official: 'Business_Male_03',
  customer: ['Female_Adult_08', 'Male_Adult_09', 'Business_Male_04', 'Female_Adult_01'], flierB: ['Male_Adult_06', 'Gardener_Male_01'], shopper: 'Male_Adult_17' };
const SEEDS = { flier: 751, teller: 752, driver: 753, cashier: 754, worker: 755, official: 756, customer: 760, flierB: 766, shopper: 770 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 790) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0, o = {}) => { if (o.model) return o.model; const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { if (r.includes('_')) { names.add(r); continue; } const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i, o);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 790) + i, scale: o.scale, tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : ''); return c; }

// ============================================================ COINS
const coinMat = (T) => cache(T, 'coinM', () => std(T, '#d6a63c', { roughness: 0.5, metalness: 0.3 }));
const faceTex = (T) => cache(T, 'coinFace', () => canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createRadialGradient(100, 90, 10, 128, 128, 130); gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(0.65, '#e2b448'); gr.addColorStop(1, '#a88224'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#9a7418'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 114, 0, TAU); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 100, 0, TAU); x.stroke();
  x.fillStyle = '#b68a22'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 22 : 50; x.lineTo(128 + r * Math.cos(a), 92 + r * Math.sin(a)); } x.closePath(); x.fill();
  txt(x, '$1', 64, 128, 166, '#8a6614'); txt(x, '$1', 64, 125, 162, '#fff0b0'); txt(x, 'ONE DOLLAR', 18, 128, 214, '#7a5a10'); }));
export function coin(T, o = {}) { const g = new T.Group(); g.name = 'coin'; const R = 0.0185 * (o.scale ?? 1.4), H = 0.0024 * (o.scale ?? 1.4) * 1.3, fm = new T.MeshStandardMaterial({ map: faceTex(T), roughness: 0.42, metalness: 0.35 });
  const m = new T.Mesh(new T.CylinderGeometry(R, R, H, 36), [coinMat(T), fm, fm]); m.castShadow = true; g.add(m); g.userData.r = R; g.userData.h = H; mark(g, { noCheck: true }); return g; }
const coinGeo = (T) => cache(T, 'coinG', () => new T.CylinderGeometry(0.0133, 0.0133, 0.0022, 14));
export function coinStream(T, n = 200) { const I = new T.InstancedMesh(coinGeo(T), coinMat(T), n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), Z = new T.Matrix4().makeScale(0, 0, 0);
  I.frustumCulled = false; I.castShadow = true; I.receiveShadow = false; I.name = 'coinStream'; for (let i = 0; i < n; i++) I.setMatrixAt(i, Z); mark(I, { noCheck: true, noFit: true, noContact: true, inkClass: 'hidden' }); I.raycast = () => {};
  I.userData.set = (fn, s = 1) => { for (let i = 0; i < n; i++) { const q = fn(i); if (!q) { I.setMatrixAt(i, Z); continue; } P.set(q[0], q[1], q[2]); Q.setFromEuler(E.set(q[3], q[4], q[5])); M.compose(P, Q, S.setScalar(q[6] ?? s)); I.setMatrixAt(i, M); } I.instanceMatrix.needsUpdate = true; I.visible = true; };
  return I; }
// a heap of coins in a w x d footprint, height h: coins lie in layers that dome up in the middle
export function coinHeap(T, o = {}) { const w = o.w ?? 0.3, d = o.d ?? 0.22, h = o.h ?? 0.12, n = o.n ?? 220, r = K.rng(o.seed ?? 5), g = new T.Group(); g.name = 'coinHeap';
  const I = new T.InstancedMesh(coinGeo(T), coinMat(T), n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S1 = new T.Vector3(1, 1, 1), base = [];
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * (w - 0.03), z = (r() - 0.5) * (d - 0.03), dome = 1 - Math.min(1, Math.hypot(x / (w / 2), z / (d / 2))) * 0.55, y = 0.002 + r() * h * dome; base.push([x, y, z, (r() - 0.5) * 0.9, r() * TAU, (r() - 0.5) * 0.9, r()]); }
  base.sort((a, b) => a[1] - b[1]); I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; I.raycast = () => {}; g.add(I); mark(g, { noCheck: true, noFit: true, inkClass: 'hidden' });
  // a flat gold bed under the loose coins so no gaps show the box floor
  const bed = new T.Mesh(new T.BoxGeometry(w - 0.01, 1, d - 0.01), coinMat(T)); bed.position.y = 0.5; bed.scale.y = h * 0.5; bed.position.y = h * 0.25; g.add(bed); mark(bed, { noCheck: true, noFit: true, inkClass: 'hidden' });
  let lv = 1, jt = 0, ja = 0; const apply = () => { const top = h * lv; bed.visible = lv > 0.04; bed.scale.y = Math.max(0.001, top * 0.4); bed.position.y = top * 0.2; let c = 0;
    for (let i = 0; i < n; i++) { const b = base[i], y = b[1] * lv; if (lv <= 0.02) break; const j = ja * (y > top * 0.55 ? 1 : 0.2), jx = j * Math.sin(jt * 47 + i * 1.7) * 0.004, jy = j * Math.abs(Math.sin(jt * 61 + i * 2.3)) * 0.004;
      P.set(b[0] + jx, y + jy, b[2]); Q.setFromEuler(E.set(b[3] + j * Math.sin(jt * 53 + i) * 0.25, b[4], b[5])); M.compose(P, Q, S1); I.setMatrixAt(c++, M); }
    I.count = c; I.instanceMatrix.needsUpdate = true; };
  g.userData.level = (k) => { lv = clamp(k); g.visible = lv > 0.02; apply(); }; g.userData.jiggle = (t, a = 1) => { jt = t; ja = a; apply(); }; g.userData.mesh = I; g.userData.top = () => h * lv; apply(); return g; }

// ============================================================ BOXES, TROLLEY
const boxTex = (T, side) => cache(T, 'boxT' + side, () => canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#c69a62'; x.fillRect(0, 0, w, h); const r = K.rng(side.length + 3);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '230,200,150'},${0.05 + r() * 0.07})`; x.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); }
  x.fillStyle = 'rgba(120,80,40,.25)'; x.fillRect(0, h * 0.45, w, 10);
  if (side === 'front') { txt(x, '$1 COINS', 104, w / 2, 130, '#1f3f8a'); txt(x, '1,000 COINS', 56, w / 2, 250, '#b8241c'); x.strokeStyle = '#1f3f8a'; x.lineWidth = 8; x.strokeRect(24, 30, w - 48, h - 60); }
  else if (side === 'side') { txt(x, '$1', 150, w / 2, 160, '#1f3f8a'); txt(x, 'HEAVY', 44, w / 2, 290, '#2a2a2a'); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(w - 170, 22, 150, 70, 12); x.fill(); txt(x, 'FREE', 34, w - 95, 46, '#17121c'); txt(x, 'DELIVERY', 24, w - 95, 76, '#17121c'); }
  else { x.fillStyle = '#d8c49a'; x.fillRect(w / 2 - 40, 0, 80, h); txt(x, '$1 COINS', 60, w / 2, h / 2, 'rgba(31,63,138,.75)'); } }));
const boxMats = (T) => cache(T, 'boxM', () => { const m = (s) => new T.MeshStandardMaterial({ map: boxTex(T, s), roughness: 0.85 }); const f = m('front'), sd = m('side'), tp = m('top'); return [sd, sd, tp, tp, f, f]; });
export function coinBox(T, o = {}) { const g = new T.Group(); g.name = 'coinBox'; const W = 0.36, H = 0.26, D = 0.28, k = makeKit(T, g); g.userData.W = W; g.userData.H = H; g.userData.D = D;
  if (!o.open) { const m = new T.Mesh(cache(T, 'boxG', () => new T.BoxGeometry(W, H, D)), boxMats(T)); m.position.y = H / 2; m.castShadow = m.receiveShadow = true; g.add(m); }
  else { const M = boxMats(T), th = 0.006, side = (w, h, d, mat, x, y, z) => k.box(w, h, d, mat, x, y, z, { r: 0 });
    side(W, th, D, M[2], 0, th / 2, 0); side(W, H, th, M[4], 0, H / 2, D / 2 - th / 2); side(W, H, th, M[4], 0, H / 2, -D / 2 + th / 2); side(th, H, D - 2 * th, M[0], W / 2 - th / 2, H / 2, 0); side(th, H, D - 2 * th, M[0], -W / 2 + th / 2, H / 2, 0);
    const heap = coinHeap(T, { w: W - 0.02, d: D - 0.02, h: H - 0.05, n: 360, seed: o.seed ?? 9 }); heap.position.y = th; g.add(heap); g.userData.heap = heap; g.userData.fill = (f) => heap.userData.level(f); }
  return g; }
export function boxStack(T, n = 6) { const g = new T.Group(); g.name = 'boxStack'; const B = []; for (let i = 0; i < n; i++) { const b = coinBox(T); b.position.y = i * 0.262; b.rotation.y = (hash(i, n) - 0.5) * 0.16; g.add(b); B.push(b); }
  g.userData.boxes = B; g.userData.show = (m) => { B.forEach((b, i) => { const f = m - i; b.visible = f > 0; if (f > 0 && f < 1) { const k = f; b.position.y = i * 0.262 + 0.5 * (1 - k) * (1 - k); } else b.position.y = i * 0.262; }); }; g.userData.show(n); return g; }
export function trolley(T) { const g = new T.Group(); g.name = 'trolley'; const k = makeKit(T, g), steel = std(T, '#3a4250', { roughness: 0.4, metalness: 0.6 }), deck = std(T, '#2f6a4a', { roughness: 0.6 }), rub = std(T, '#1a1a1e', { roughness: 0.9 });
  k.box(0.9, 0.04, 0.62, deck, 0, 0.22, 0, { r: 0.01 }); for (const sx of [-0.38, 0.38]) for (const sz of [-0.25, 0.25]) { k.cyl(0.065, 0.065, 0.04, rub, sx, 0.07, sz, { rot: [0, 0, PI / 2], seg: 16 }); k.box(0.03, 0.12, 0.03, steel, sx, 0.15, sz, { r: 0 }); }
  for (const sx of [-0.27, 0.27]) k.box(0.03, 0.8, 0.03, steel, sx, 0.62, -0.3, { r: 0.006 }); k.cyl(0.016, 0.016, 0.6, steel, 0, 1.0, -0.36, { rot: [0, 0, PI / 2], seg: 12 }); for (const sx of [-0.27, 0.27]) k.box(0.03, 0.03, 0.1, steel, sx, 1.0, -0.33, { r: 0 });
  const boxes = []; for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) { const b = coinBox(T); b.position.set(i % 2 ? 0.19 : -0.19, 0.24 + l * 0.262, i < 2 ? 0.14 : -0.15); b.rotation.y = (hash(i, l) - 0.5) * 0.1; g.add(b); boxes.push(b); }
  g.userData.handle = new T.Vector3(0, 1.0, -0.36); g.userData.boxes = boxes; g.userData.load = (n) => boxes.forEach((b, i) => (b.visible = i < n)); return g; }

// ============================================================ SCREENS: phone, card, reader, signs
const plane3 = (T, w, h, s = 0) => { const p = new T.PlaneGeometry(w, h); return p; };
function liveTex(T, w, h, draw) { const t = canvasTex(T, w, h); let key = null; t.userData.draw = (st) => { const k = JSON.stringify(st); if (k === key) return; key = k; const x = t.userData.ctx; x.save(); x.clearRect(0, 0, w, h); draw(x, w, h, st); x.restore(); t.needsUpdate = true; }; return t; }
const planeIcon = (x, cx, cy, s, col = '#ffffff', a = 0) => { x.save(); x.translate(cx, cy); x.rotate(a); x.scale(s, s); x.fillStyle = col; x.beginPath(); x.moveTo(-50, -6); x.lineTo(30, -6); x.quadraticCurveTo(52, -4, 54, 0); x.quadraticCurveTo(52, 4, 30, 6); x.lineTo(-50, 6); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-6, -5); x.lineTo(16, -44); x.lineTo(26, -44); x.lineTo(14, -5); x.closePath(); x.fill(); x.beginPath(); x.moveTo(-6, 5); x.lineTo(16, 44); x.lineTo(26, 44); x.lineTo(14, 5); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-50, -5); x.lineTo(-42, -22); x.lineTo(-34, -22); x.lineTo(-36, -5); x.closePath(); x.fill(); x.restore(); };
const milesDraw = (x, w, h, st, o = {}) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#13306a'); gr.addColorStop(1, '#0a1838'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  const S = w / 256; x.save(); x.scale(S, S); const W = 256, Hh = h / S, p = st.plane ?? 0;
  // the runway and the plane icon taking off (an invented plain white plane)
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(20, Hh * 0.42); x.lineTo(236, Hh * 0.42); x.stroke(); x.setLineDash([]);
  planeIcon(x, 50 + 150 * ease(0, 1, p), Hh * 0.40 - 90 * ease(0.35, 1, p) * ease(0.35, 1, p), 0.72, '#ffffff', -0.5 * ease(0.3, 0.6, p));
  txt(x, 'MILES', 34, W / 2, Hh * 0.6, '#8ad0ff'); const s = 1 + 0.25 * (st.ping ?? 0); x.save(); x.translate(W / 2, Hh * 0.75); x.scale(s, s); txt(x, comma(st.miles ?? 0), o.big ?? 56, 0, 0, (st.ping ?? 0) > 0.2 ? '#ffe14a' : '#ffffff'); x.restore();
  if (st.gain) txt(x, '+' + comma(st.gain), 30, W / 2, Hh * 0.88, '#7ef07a'); x.restore(); };
export function phone(T) { const g = new T.Group(); g.name = 'phone'; const k = makeKit(T, g); k.box(0.075, 0.155, 0.009, std(T, '#1a1c22', { roughness: 0.35, metalness: 0.3 }), 0, 0, 0, { r: 0.006 });
  const tex = liveTex(T, 256, 528, (x, w, h, st) => milesDraw(x, w, h, st)); const sc = new T.Mesh(new T.PlaneGeometry(0.068, 0.142), basic(T, '#ffffff', { map: tex })); sc.position.z = 0.0047; mark(sc, { noInk: true, noTone: true }); g.add(sc);
  g.userData.set = (st) => tex.userData.draw({ miles: Math.round(st.miles ?? 0), plane: Math.round((st.plane ?? 0) * 60) / 60, ping: Math.round((st.ping ?? 0) * 10) / 10, gain: st.gain || 0 }); g.userData.set({}); mark(g, { noCheck: true }); return g; }
const cardTex = (T) => cache(T, 'cardT', () => canvasTex(T, 512, 324, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1d4fb8'); gr.addColorStop(1, '#0c2a6a'); x.fillStyle = gr; x.beginPath(); x.roundRect(0, 0, w, h, 28); x.fill();
  x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(w * 0.85, h * 0.1, 200, 0, TAU); x.fill(); x.fillStyle = '#e8c45a'; x.beginPath(); x.roundRect(52, 110, 84, 64, 10); x.fill(); x.strokeStyle = '#b08a2a'; x.lineWidth = 3; x.strokeRect(70, 122, 48, 40);
  txt(x, 'REWARDS', 40, w - 40, 56, '#ffffff', { align: 'right' }); txt(x, '4000  1234  5678  2010', 34, 52, 232, '#e8eefc', { align: 'left', w: 700 }); planeIcon(x, w - 90, h - 60, 0.6, '#ffe14a'); }));
export function card(T) { const g = new T.Group(); g.name = 'card'; const m = new T.Mesh(new T.BoxGeometry(0.0856, 0.054, 0.0012), [std(T, '#0c2a6a'), std(T, '#0c2a6a'), std(T, '#0c2a6a'), std(T, '#0c2a6a'), printed(T, cardTex(T), { rough: 0.35 }), std(T, '#14307a', { roughness: 0.4 })]); m.castShadow = true; g.add(m); mark(g, { noCheck: true }); return g; }
export function cardReader(T) { const g = new T.Group(); g.name = 'cardReader'; const k = makeKit(T, g), body = std(T, '#2a2c34', { roughness: 0.45 });
  k.box(0.09, 0.03, 0.17, body, 0, 0.015, 0, { r: 0.008 }); const head = k.group(0, 0.03, -0.02, 0); head.rotation.x = -0.55; k.box(0.085, 0.012, 0.12, body, 0, 0.006, 0, { p: head, r: 0.005 });
  for (let i = 0; i < 12; i++) k.box(0.016, 0.004, 0.012, std(T, '#d8dce4', { roughness: 0.5 }), -0.022 + (i % 3) * 0.022, 0.0125, 0.012 + Math.floor(i / 3) * 0.016, { p: head, r: 0.002, cast: false });
  const tex = liveTex(T, 256, 160, (x, w, h, st) => { x.fillStyle = st.ok > 0.5 ? '#1f8a3a' : '#cfe6d0'; x.fillRect(0, 0, w, h); txt(x, st.text || 'TAP CARD', st.text && st.text.length > 8 ? 38 : 52, w / 2, h / 2, st.ok > 0.5 ? '#ffffff' : '#17301c'); });
  const sc = new T.Mesh(new T.PlaneGeometry(0.07, 0.044), basic(T, '#ffffff', { map: tex })); sc.rotation.x = -PI / 2; sc.position.set(0, 0.0125, -0.03); head.add(sc); mark(sc, { noInk: true, noTone: true });
  g.userData.set = (st) => tex.userData.draw({ text: st.text || '', ok: st.ok > 0.5 ? 1 : 0 }); g.userData.head = head; g.userData.set({}); mark(g, { noCheck: true }); return g; }
export function popCard(T, text = '?', o = {}) { const g = new T.Group(); g.name = 'popCard'; const w = o.w ?? 640, h = o.h ?? 260, size = o.size ?? 0.3;
  const tex = liveTex(T, w, h, (x, W, H, st) => { if (o.bg !== 'none') { x.fillStyle = o.bg || '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.roundRect(10, 10, W - 20, H - 20, 40); x.fill(); x.stroke(); }
    const parts = String(st.text).split('*'); x.font = font(o.px || 150); const tw = parts.reduce((s, p) => s + x.measureText(p).width, 0); let cx = W / 2 - tw / 2;
    parts.forEach((p, i) => { x.font = font(o.px || 150); const pw = x.measureText(p).width; txt(x, p, o.px || 150, cx + pw / 2, H / 2 + 6, i % 2 ? (o.hi || '#d8261c') : (o.fg || INK), { stroke: o.bg === 'none' ? INK : null, lw: 18 }); cx += pw; }); });
  const m = new T.Mesh(new T.PlaneGeometry(size * w / h, size), basic(T, '#ffffff', { map: tex, transparent: true, depthWrite: false })); g.add(m); ghost(g); g.renderOrder = 5;
  g.userData.set = (s) => tex.userData.draw({ text: s }); g.userData.pop = (k) => { const s = k <= 0 ? 0.0001 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; g.scale.setScalar(s); g.visible = k > 0; }; g.userData.set(text); return g; }
export function milesBoard(T, o = {}) { const g = new T.Group(); g.name = 'milesBoard'; const k = makeKit(T, g), w = o.w ?? 0.9, h = w * 528 / 256 * 0.55;
  k.box(w + 0.05, h + 0.05, 0.04, std(T, '#1a1c22', { roughness: 0.4 }), 0, 0, -0.022, { r: 0.012, cast: false });
  const tex = liveTex(T, 256, 290, (x, W, H, st) => milesDraw(x, W, H, st, { big: 64 })); const sc = new T.Mesh(new T.PlaneGeometry(w, h), basic(T, '#ffffff', { map: tex })); sc.position.z = 0.001; mark(sc, { noInk: true, noTone: true }); g.add(sc);
  g.userData.set = (miles, plane = 0, ping = 0) => tex.userData.draw({ miles: Math.round(miles), plane: Math.round(plane * 60) / 60, ping: Math.round(ping * 10) / 10 }); g.userData.set(0); mark(g, { noCheck: true }); return g; }

// ============================================================ shared set pieces
// a catalogue model, its footprint centred on (x, z) and its base at y; never merged (keep). Returns null if the pack lacks it.
async function put(T, A, root, name, x, y, z, ry = 0, o = {}) { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (!m) return null; m.rotation.y = ry; m.userData.keep = true; if (o.s) m.scale.setScalar(o.s); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()); m.position.set(x - c.x, y - bb.min.y, z - c.z); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } catch (e) { return null; } }
const lampPanel = (T, k, x, y, z, w = 1.4, d = 0.5, p) => { const g = k.group(x, y, z, 0, p); k.box(w + 0.08, 0.06, d + 0.08, std(T, '#d8d8d4', { roughness: 0.6 }), 0, 0.03, 0, { p: g, r: 0.006, cast: false }); const pn = k.box(w, 0.012, d, basic(T, '#fffaf0'), 0, -0.004, 0, { p: g, r: 0, cast: false }); ghost(pn); return g; };
// a wall along x (at z, facing +z or -z by ry) with holes [x0, x1, y0, y1]
function holedWall(T, k, x0, x1, z, H, th, mat, holes, o = {}) { const segs = []; let x = x0; const hs = [...holes].sort((a, b) => a[0] - b[0]);
  for (const [a, b, y0, y1] of hs) { if (a > x) k.box(a - x, H, th, mat, (x + a) / 2, H / 2, z, { r: 0, cast: false }); if (y0 > 0) k.box(b - a, y0, th, mat, (a + b) / 2, y0 / 2, z, { r: 0, cast: false }); if (y1 < H) k.box(b - a, H - y1, th, mat, (a + b) / 2, (H + y1) / 2, z, { r: 0, cast: false });
    if (o.frame) { for (const xx of [a, b]) k.box(0.08, y1 - y0, th + 0.04, o.frame, xx, (y0 + y1) / 2, z, { r: 0.006, cast: false }); for (const yy of [y0, y1]) if (yy > 0) k.box(b - a + 0.08, 0.08, th + 0.04, o.frame, (a + b) / 2, yy, z, { r: 0.006, cast: false }); } x = b; }
  if (x1 > x) k.box(x1 - x, H, th, mat, (x + x1) / 2, H / 2, z, { r: 0, cast: false }); }
const glassM = (T) => new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false });

// ============================================================ THE BANK BRANCH
export async function bank(T, A) { const g = new T.Group(); g.name = 'bank10'; const k = makeKit(T, g), X0 = -7, X1 = 7, Z0 = -6, Z1 = 5, HH = 3.6, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#d8d0c2', 31, { tiles: 2, grout: 'rgba(120,100,80,.35)' }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.22 }); F.map.repeat.set(7, 5.5); F.normalMap.repeat.set(7, 5.5);
  const wallM = std(T, '#eadfca', { roughness: 0.85 }), wood = std(T, '#8a5a34', { roughness: 0.5 }), woodD = std(T, '#5a3a22', { roughness: 0.5 }), marble = std(T, '#e8e4dc', { roughness: 0.25 }), brass = std(T, '#c8a048', { roughness: 0.3, metalness: 0.7 }),
    steel = std(T, '#9aa2ac', { roughness: 0.3, metalness: 0.7 }), dark = std(T, '#26282e', { roughness: 0.5 }), green = std(T, '#2f5a4a', { roughness: 0.6 }), white = std(T, '#f4f2ec', { roughness: 0.6 }), blue = std(T, '#1f3f8a', { roughness: 0.5 }), red = std(T, '#b8241c', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 1, floorM, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); for (const x of [X0 - 0.1, X1 + 0.1]) k.box(0.2, HH, Z1 - Z0, wallM, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  // wainscot panels round the room
  k.box(X1 - X0, 1.0, 0.05, wood, 0, 0.5, Z0 + 0.025, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.05, 1.0, Z1 - Z0, wood, s * (X1 - 0.025), 0.5, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, 0.06, 0.08, woodD, 0, 1.0, Z0 + 0.04, { r: 0.01, cast: false }); for (const s of [-1, 1]) k.box(0.08, 0.06, Z1 - Z0, woodD, s * (X1 - 0.04), 1.0, (Z0 + Z1) / 2, { r: 0.01, cast: false });
  for (let x = X0 + 0.7; x < X1 - 0.3; x += 1.4) k.box(1.1, 0.7, 0.03, woodD, x, 0.5, Z0 + 0.06, { r: 0.01, cast: false });
  // front wall: two windows and the glass doors
  holedWall(T, k, X0, X1, Z1, HH, 0.2, wallM, [[-6.1, -3.9, 0.9, 2.9], [-3.1, -0.9, 0.9, 2.9], [2.5, 4.5, 0, 2.7]], { frame: dark });
  const gm = glassM(T); for (const x of [-5, -2]) { const p = plane(k, T, 2.2, 2.0, gm, x, 1.9, Z1, PI); ghost(p); }
  const doors = []; for (const s of [-1, 1]) { const hinge = k.group(3.5 + s * 1.0, 0, Z1 - 0.05, 0); k.box(0.96, 2.6, 0.04, gm, -s * 0.5, 1.3, 0, { p: hinge, r: 0, cast: false }); k.box(0.06, 2.6, 0.06, dark, -s * 0.03, 1.3, 0, { p: hinge, r: 0 }); k.box(0.06, 2.6, 0.06, dark, -s * 0.97, 1.3, 0, { p: hinge, r: 0 }); k.box(0.96, 0.08, 0.06, dark, -s * 0.5, 0.04, 0, { p: hinge, r: 0 }); k.box(0.96, 0.08, 0.06, dark, -s * 0.5, 2.56, 0, { p: hinge, r: 0 }); k.box(0.4, 0.04, 0.05, brass, -s * 0.75, 1.05, -0.05, { p: hinge, r: 0.01 }); doors.push([hinge, s]); }
  const VT = viewTex(T, 'street'), view = new T.Mesh(new T.PlaneGeometry(26, 9), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI; view.position.set(0, 3.2, Z1 + 3); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#f0ece4', { roughness: 0.9 }), 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (const x of [-4.5, -1.5, 1.5, 4.5]) for (const z of [-4, -0.5, 2.8]) lampPanel(T, k, x, HH - 0.07, z, 1.2, 0.5);
  // the teller counter: wood front, marble top, dividers with TELLER signs; the working side behind
  const CZ = -2.2, CX0 = -5.6, CX1 = 2.7, TOP = 1.08; k.box(CX1 - CX0, TOP - 0.04, 0.6, wood, (CX0 + CX1) / 2, (TOP - 0.04) / 2, CZ, { r: 0.01 }); k.box(CX1 - CX0 + 0.06, 0.05, 0.7, marble, (CX0 + CX1) / 2, TOP - 0.025, CZ + 0.02, { r: 0.01 });
  for (let x = CX0 + 0.45; x < CX1 - 0.3; x += 0.9) k.box(0.7, 0.75, 0.02, woodD, x, 0.5, CZ + 0.31, { r: 0.01, cast: false }); k.box(CX1 - CX0, 0.1, 0.04, brass, (CX0 + CX1) / 2, 0.06, CZ + 0.32, { r: 0, cast: false });
  k.box(CX1 - CX0, 0.05, 0.55, woodD, (CX0 + CX1) / 2, 0.78, CZ - 0.6, { r: 0.008 });   // the tellers' desk, lower, behind
  const stations = [0.3, -1.7, -3.7]; stations.forEach((x, i) => { for (const dx of [-0.95, 0.95]) { k.box(0.05, 0.55, 0.62, woodD, x + dx, TOP + 0.27, CZ, { r: 0.01 }); }
    const sg = board(T, 256, 96, '#1f3f8a', [['TELLER ' + (i + 1), 50, 46, '#ffffff']]); const pl = k.box(0.42, 0.16, 0.03, printed(T, sg), x, TOP + 0.75, CZ + 0.05, { r: 0.006, cast: false }); for (const dx of [-0.15, 0.15]) k.box(0.008, 0.4, 0.008, brass, x + dx, TOP + 1.03, CZ + 0.05, { r: 0, cast: false });
    k.box(0.36, 0.26, 0.04, dark, x + 0.45, 1.05, CZ - 0.65, { r: 0.01 }); k.box(0.34, 0.22, 0.01, std(T, '#3a6ab0', { roughness: 0.3, emissive: '#1a3a70', emissiveIntensity: 0.6 }), x + 0.45, 1.05, CZ - 0.627, { r: 0, cast: false }); k.box(0.05, 0.12, 0.05, dark, x + 0.45, 0.86, CZ - 0.67, { r: 0.005 });
    k.box(0.12, 0.012, 0.09, white, x - 0.4, TOP + 0.006, CZ + 0.1, { r: 0.002, cast: false }); k.cyl(0.006, 0.006, 0.12, blue, x - 0.25, TOP + 0.006, CZ + 0.12, { rot: [0, 0.4, PI / 2], seg: 6, cast: false }); });
  // back wall: sign, clock, posters, the vault door
  plane(k, T, 4.4, 0.6, printed(T, board(T, 1024, 140, '#1f3f8a', [['CITY SAVINGS BANK', 72, 90, '#f2d27a']], { border: '#c8a048', bw: 10 })), -1.6, 2.75, Z0 + 0.03);
  k.cyl(0.24, 0.24, 0.05, white, 1.4, 2.75, Z0 + 0.05, { rot: [PI / 2, 0, 0], seg: 32 }); k.cyl(0.27, 0.27, 0.04, brass, 1.4, 2.75, Z0 + 0.03, { rot: [PI / 2, 0, 0], seg: 32 }); k.box(0.012, 0.16, 0.01, dark, 1.4, 2.8, Z0 + 0.085, { r: 0, cast: false }); k.box(0.12, 0.012, 0.01, dark, 1.45, 2.75, Z0 + 0.085, { r: 0, cast: false });
  plane(k, T, 1.1, 1.5, printed(T, board(T, 360, 500, '#f4ecd8', [['SAVE', 90, 70, '#1f3f8a'], ['TODAY', 170, 60, '#1f3f8a'], ['3.5%', 290, 96, '#b8241c'], ['SAVINGS', 400, 44, '#2a2a2a']], { border: '#1f3f8a', bw: 12 })), -5.6, 1.85, Z0 + 0.04);
  { const vx = 4.6; k.cyl(1.05, 1.05, 0.12, steel, vx, 1.45, Z0 + 0.06, { rot: [PI / 2, 0, 0], seg: 40 }); k.cyl(0.85, 0.85, 0.16, std(T, '#b8c0c8', { roughness: 0.25, metalness: 0.75 }), vx, 1.45, Z0 + 0.1, { rot: [PI / 2, 0, 0], seg: 40 });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.box(0.5, 0.05, 0.05, steel, vx + 0.25 * Math.cos(a), 1.45 + 0.25 * Math.sin(a), Z0 + 0.22, { rot: [0, 0, a], r: 0.01 }); } k.cyl(0.1, 0.1, 0.12, brass, vx, 1.45, Z0 + 0.24, { rot: [PI / 2, 0, 0], seg: 20 }); }
  // the customer side: island desk with slips, queue posts and rope, a bench, plants
  const isl = V(-3.4, 0, 1.6); k.box(1.6, 0.06, 0.7, marble, isl.x, 1.02, isl.z, { r: 0.01 }); k.box(1.4, 0.99, 0.5, wood, isl.x, 0.495, isl.z, { r: 0.01 });
  for (let i = 0; i < 4; i++) k.box(0.15, 0.004 + i * 0.002, 0.2, white, isl.x - 0.55 + i * 0.36, 1.052 + i * 0.002, isl.z + 0.05 * Math.sin(i), { r: 0.001, cast: false, rot: [0, 0.2 * Math.sin(i * 3), 0] });
  const ropeM = std(T, '#a8262a', { roughness: 0.7 }); const posts = [0.4, 1.5, 2.6].map(z => V(-0.6, 0, z)); for (const p of posts) { k.cyl(0.03, 0.03, 0.95, brass, p.x, 0.475, p.z, { seg: 10 }); k.cyl(0.16, 0.16, 0.03, brass, p.x, 0.015, p.z, { seg: 18 }); k.sph(0.045, brass, p.x, 0.97, p.z); }
  for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1]; k.tube([[a.x, 0.9, a.z], [a.x, 0.72, (a.z + b.z) / 2], [b.x, 0.9, b.z]], 0.018, ropeM, { segs: 12 }); }
  await put(T, A, g, 'potted_plant', -6.4, 0, -5.3); await put(T, A, g, 'potted_plant', 6.4, 0, 4.3); await put(T, A, g, 'potted_plant', -6.4, 0, 4.3); await put(T, A, g, 'red_bench', 6.55, 0, 0.5, -PI / 2);
  // the COIN-COUNTING KIOSK: blue and white cabinet, hopper tray on top, screen behind it (invented, no brand)
  const KP = V(1.65, 0, -0.55), kiosk = new T.Group(); kiosk.position.copy(KP); g.add(kiosk); const kk = makeKit(T, kiosk), kb = std(T, '#2a62c8', { roughness: 0.4 }), kw = std(T, '#f2f2ee', { roughness: 0.45 });
  kk.box(0.72, 0.9, 0.5, kb, 0, 0.45, 0, { r: 0.03 }); kk.box(0.74, 0.06, 0.52, kw, 0, 0.93, 0, { r: 0.02 }); kk.box(0.6, 0.5, 0.02, kw, 0, 0.42, 0.25, { r: 0.01, cast: false });
  plane(kk, T, 0.5, 0.18, printed(T, board(T, 512, 180, '#f2f2ee', [['COIN COUNTER', 96, 70, '#2a62c8']])), 0, 0.6, 0.262); kk.box(0.3, 0.06, 0.04, dark, 0, 0.3, 0.27, { r: 0.01 });
  // hopper: an open steel tray, inner floor at y 0.96, walls to 1.06, opening 0.52 x 0.38
  const hop = kk.group(0, 0.96, 0.02, 0); hop.rotation.x = 0.08; kk.box(0.52, 0.012, 0.38, steel, 0, 0, 0, { p: hop, r: 0 }); for (const [w, d, x, z] of [[0.54, 0.012, 0, 0.19], [0.54, 0.012, 0, -0.19], [0.012, 0.38, 0.27, 0], [0.012, 0.38, -0.27, 0]]) kk.box(w, 0.11, d, steel, x, 0.055, z, { p: hop, r: 0 });
  const heap = coinHeap(T, { w: 0.5, d: 0.36, h: 0.075, n: 650, seed: 17 }); heap.position.set(0, 0.006, 0); hop.add(heap);
  const wing = kk.group(-0.47, 0.93, 0.02, 0.35); kk.box(0.07, 0.32, 0.07, kb, 0, 0.16, -0.02, { p: wing, r: 0.01 }); kk.box(0.46, 0.3, 0.08, kb, 0, 0.44, -0.02, { p: wing, r: 0.02 });
  const rtex = liveTex(T, 512, 300, (x, w, h, st) => { x.fillStyle = '#0b1e14'; x.fillRect(0, 0, w, h); txt(x, 'TOTAL', 40, w / 2, 48, '#7ef07a'); const s = 1 + 0.12 * (st.ping || 0); x.save(); x.translate(w / 2, 170); x.scale(s, s); txt(x, '$' + comma(st.amount), 120, 0, 0, '#a8ff8a'); x.restore(); txt(x, st.sub || 'COUNTING...', 30, w / 2, 262, '#5ac85a'); });
  const rd = new T.Mesh(new T.PlaneGeometry(0.42, 0.246), basic(T, '#ffffff', { map: rtex })); rd.position.set(0, 0.44, 0.021); wing.add(rd); mark(rd, { noInk: true, noTone: true });
  kiosk.userData.set = (amount, o = {}) => rtex.userData.draw({ amount: Math.floor(amount), ping: Math.round((o.ping || 0) * 10) / 10, sub: o.sub || '' }); kiosk.userData.heap = heap; kiosk.userData.hopper = hop; kiosk.userData.set(0);
  const marks = { kiosk: KP.clone(), hopper: V(KP.x, 1.0, KP.z + 0.02), flier: V(KP.x, 0, KP.z - 0.47), trolley: V(2.62, 0, -1.25), teller: stations.map(x => V(x, 0, -2.75)), counterTop: TOP, counterZ: CZ + 0.3, island: isl, door: V(3.5, 0, Z1), doorIn: V(3.5, 0, 4.0), lane: [0.9, 2.2, 3.4], posts };
  const update = () => {};
  return done(g, { kind: 'bank10', indoors: true, bg: new T.Color('#1a1814'), view, kiosk, update, marks, floorY: 0, doors: (kk2) => doors.forEach(([h, s]) => { h.rotation.y = -s * 1.25 * clamp(kk2); }),
    classes: { wood: [wood, woodD], wall: [wallM], marble: [marble], metal: [brass, steel, coinMat(T)], paint: [dark, green, white, blue, red, kb, kw] }, mirror: [floorM] }); }

// ============================================================ THE CORNER STORE (card tapping)
function goodsShelf(T, k, x, z, w, ry, seed, p) { const g = k.group(x, 0, z, ry, p), r = K.rng(seed), wood = std(T, '#e8e2d6', { roughness: 0.6 }), cols = ['#d8261c', '#ffd23a', '#2a62c8', '#3fa04a', '#f08a1c', '#8a3ab8', '#f4f2ec', '#1ab0b0'];
  k.box(w, 1.9, 0.04, wood, 0, 0.95, -0.2, { p: g, r: 0, cast: false }); for (const sx of [-1, 1]) k.box(0.03, 1.9, 0.42, wood, sx * w / 2, 0.95, 0, { p: g, r: 0 });
  const geo = new T.BoxGeometry(1, 1, 1), n = Math.floor(w / 0.13) * 5, I = new T.InstancedMesh(geo, std(T, '#ffffff', { roughness: 0.55 }), n), M = new T.Matrix4(), Cc = new T.Color(); let c = 0;
  for (let l = 0; l < 5; l++) { const y = 0.12 + l * 0.38; k.box(w, 0.025, 0.4, wood, 0, y, 0, { p: g, r: 0 }); for (let i = 0; i < Math.floor(w / 0.13); i++) { const bw = 0.09 + r() * 0.03, bh = 0.14 + r() * 0.14, bd = 0.1 + r() * 0.12;
      M.compose(new T.Vector3(-w / 2 + 0.08 + i * 0.13, y + 0.012 + bh / 2, 0.02 + (r() - 0.5) * 0.06), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (r() - 0.5) * 0.2), new T.Vector3(bw, bh, bd)); I.setMatrixAt(c, M); I.setColorAt(c, Cc.set(cols[Math.floor(r() * cols.length)])); c++; } }
  I.count = c; I.castShadow = I.receiveShadow = true; g.add(I); mark(I, { noCheck: true }); return g; }
export async function shop(T, A) { const g = new T.Group(); g.name = 'shop10'; const k = makeKit(T, g), X0 = -4, X1 = 4, Z0 = -3, Z1 = 3, HH = 3.0, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#cfd4d8', 41, { tiles: 4 }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.3 }); F.map.repeat.set(4, 3); F.normalMap.repeat.set(4, 3);
  const wallM = std(T, '#e4ecea', { roughness: 0.85 }), green = std(T, '#2f7a4a', { roughness: 0.5 }), counterM = std(T, '#c8a070', { roughness: 0.5 }), top = std(T, '#3a3e48', { roughness: 0.35 }), dark = std(T, '#26282e', { roughness: 0.5 }), white = std(T, '#f4f2ec', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 1, floorM, 0, -0.05, 0, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); for (const x of [X0 - 0.1, X1 + 0.1]) k.box(0.2, HH, Z1 - Z0, wallM, x, HH / 2, 0, { r: 0, cast: false });
  k.box(X1 - X0, 0.3, 0.04, green, 0, HH - 0.25, Z0 + 0.02, { r: 0, cast: false }); holedWall(T, k, X0, X1, Z1, HH, 0.2, wallM, [[-3.7, -1.1, 0.7, 2.5], [0.9, 3.5, 0.7, 2.5]], { frame: dark });
  const VT = viewTex(T, 'street'), view = new T.Mesh(new T.PlaneGeometry(20, 8), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI; view.position.set(0, 2.6, Z1 + 3); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#f0f0ec', { roughness: 0.9 }), 0, HH + 0.05, 0, { r: 0, cast: false }); for (const x of [-2.5, 0, 2.5]) for (const z of [-1.5, 1.5]) lampPanel(T, k, x, HH - 0.07, z, 1.1, 0.4);
  plane(k, T, 2.6, 0.5, printed(T, board(T, 1024, 200, '#2f7a4a', [['CORNER STORE', 110, 96, '#ffffff']], { border: '#ffd23a', bw: 12 })), 0.2, 2.45, Z0 + 0.04);
  goodsShelf(T, k, 0.4, Z0 + 0.25, 3.6, 0, 3); goodsShelf(T, k, -3.0, -0.6, 2.4, PI / 2, 5); goodsShelf(T, k, 3.55, -0.2, 3.2, -PI / 2, 7);
  // the counter (customer side +z), the register, the card reader, a gum rack, a tip jar
  const CX = -0.3, CW = 2.6, TOPY = 0.95; k.box(CW, TOPY - 0.04, 0.6, counterM, CX, (TOPY - 0.04) / 2, 0, { r: 0.012 }); k.box(CW + 0.06, 0.04, 0.66, top, CX, TOPY - 0.02, 0, { r: 0.008 });
  await put(T, A, g, 'cash_register', CX - 0.75, TOPY, -0.05, 0);
  const reader = cardReader(T); reader.position.set(0.35, TOPY, 0.12); reader.rotation.y = 0.15; g.add(reader);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(0.06, 0.1, 0.03, std(T, ['#d8261c', '#3fa04a', '#2a62c8'][i], { roughness: 0.5 }), CX - 1.15 + j * 0.08, TOPY + 0.07 + i * 0.12, 0.05, { r: 0.004 });
  k.cyl(0.06, 0.055, 0.14, glassM(T), CX - 0.25, TOPY + 0.07, 0.18, { seg: 16, cast: false });
  const marks = { reader: V(0.35, TOPY, 0.12), counterTop: TOPY, cashier: V(0.0, 0, -0.6), buyer: V(0.45, 0, 0.72), aisle: [V(-2.3, 0, -2.2), V(-2.3, 0, 2.0)], door: V(2.2, 0, 2.6) };
  return done(g, { kind: 'shop10', indoors: true, bg: new T.Color('#1a1c1e'), view, reader, update: () => {}, marks, floorY: 0, classes: { wall: [wallM], wood: [counterM], paint: [green, top, dark, white] }, mirror: [floorM] }); }

// ============================================================ THE MINT PRESS HALL
export async function mint(T, A) { const g = new T.Group(); g.name = 'mint10'; const k = makeKit(T, g), X0 = -10, X1 = 10, Z0 = -7, Z1 = 5, HH = 6, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#9aa0a8', 51, { tiles: 2 }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: 0.32 }); F.map.repeat.set(8, 5); F.normalMap.repeat.set(8, 5);
  const wallM = std(T, '#d6d8d4', { roughness: 0.85 }), steel = std(T, '#5a6270', { roughness: 0.4, metalness: 0.6 }), steelL = std(T, '#a8b0ba', { roughness: 0.3, metalness: 0.7 }), green = std(T, '#3a6a5a', { roughness: 0.5 }), yellow = std(T, '#f2c81e', { roughness: 0.45 }), dark = std(T, '#26282e', { roughness: 0.5 }), red = std(T, '#c8301e', { roughness: 0.5 }), white = std(T, '#f4f2ec', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 2, floorM, 0, -0.05, (Z0 + Z1) / 2 + 1, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(X1 - X0, 1.2, 0.04, green, 0, 0.6, Z0 + 0.02, { r: 0, cast: false });
  // -x wall with high windows, +x wall plain
  { let z = Z0; for (const wz of [-4.5, 0, 4.5]) { const a = wz - 1.5; k.box(0.2, HH, a - z, wallM, X0 - 0.1, HH / 2, (z + a) / 2, { r: 0, cast: false }); k.box(0.2, 3.0, 3.0, wallM, X0 - 0.1, 1.5, wz, { r: 0, cast: false }); k.box(0.2, HH - 5.4, 3.0, wallM, X0 - 0.1, (HH + 5.4) / 2, wz, { r: 0, cast: false }); k.box(0.12, 2.4, 0.08, dark, X0, 4.2, wz, { r: 0, cast: false }); k.box(0.12, 0.08, 3.0, dark, X0, 4.2, wz, { r: 0, cast: false }); z = wz + 1.5; } k.box(0.2, HH, Z1 + 2 - z, wallM, X0 - 0.1, HH / 2, (z + Z1 + 2) / 2, { r: 0, cast: false }); }
  k.box(0.2, HH, Z1 - Z0 + 2, wallM, X1 + 0.1, HH / 2, (Z0 + Z1 + 2) / 2, { r: 0, cast: false }); k.box(0.04, 1.2, Z1 - Z0 + 2, green, X1 - 0.02, 0.6, (Z0 + Z1 + 2) / 2, { r: 0, cast: false });
  const VT = viewTex(T, 'yard'), view = new T.Mesh(new T.PlaneGeometry(20, 8), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 2, 4.2, 0); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.1, Z1 - Z0 + 2, std(T, '#e4e4e0', { roughness: 0.9 }), 0, HH + 0.05, (Z0 + Z1) / 2 + 1, { r: 0, cast: false }); for (let x = -7.5; x <= 7.5; x += 5) for (const z of [-4, 0, 3.5]) lampPanel(T, k, x, HH - 0.6, z, 2.2, 0.3);
  for (let x = -8; x <= 8; x += 4) k.box(0.3, 0.4, Z1 - Z0 + 2, steel, x, HH - 0.25, (Z0 + Z1) / 2 + 1, { r: 0.01, cast: false });
  // yellow safety lines round the press
  for (const [w, d, x, z] of [[4.2, 0.1, 0.4, 0.4], [4.2, 0.1, 0.4, -3.4], [0.1, 3.8, -1.7, -1.5], [0.1, 3.8, 2.5, -1.5]]) { const m = k.box(w, 0.004, d, yellow, x, 0.002, z, { r: 0, cast: false }); m.userData.noContact = true; }
  // the COIN PRESS (invented): base, two columns, crown; the ram strokes down onto the die; a red lamp on top
  const PP = V(0, 0, -1.6), press = new T.Group(); press.position.copy(PP); g.add(press); const pk = makeKit(T, press);
  pk.box(1.5, 0.8, 1.0, steel, 0, 0.4, 0, { r: 0.03 }); pk.box(1.3, 0.2, 0.8, steelL, 0, 0.9, 0, { r: 0.02 }); for (const sx of [-0.55, 0.55]) pk.box(0.22, 2.0, 0.5, green, sx, 1.9, -0.05, { r: 0.03 }); pk.box(1.5, 0.6, 0.7, green, 0, 3.1, -0.05, { r: 0.04 });
  pk.box(1.5, 0.12, 0.72, yellow, 0, 2.76, -0.05, { r: 0.01 }); for (let i = 0; i < 7; i++) pk.box(0.1, 0.122, 0.04, dark, -0.6 + i * 0.2, 2.76, 0.32, { r: 0, rot: [0, 0, 0.6], cast: false });
  const ram = pk.group(0, 2.4, 0, 0); pk.box(0.5, 0.5, 0.42, steelL, 0, 0.0, 0, { p: ram, r: 0.02 }); pk.cyl(0.07, 0.07, 0.6, steelL, 0, -0.45, 0, { p: ram, seg: 16 }); pk.cyl(0.11, 0.11, 0.08, steel, 0, -0.76, 0, { p: ram, seg: 20 });
  pk.cyl(0.12, 0.12, 0.08, steel, 0, 1.04, 0, { seg: 20 }); const lamp = pk.sph(0.07, basic(T, '#ff4a2a'), 0.6, 3.48, 0.2); ghost(lamp);
  plane(pk, T, 0.9, 0.3, printed(T, board(T, 512, 170, '#3a6a5a', [['PRESS 4', 70, 90, '#ffffff']], { border: '#f2c81e', bw: 10 })), 0, 3.1, 0.31);
  // a control panel on a stand beside it with blinking lights
  const panel = pk.group(-1.15, 0, 0.45, 0.35); pk.box(0.12, 1.1, 0.12, steel, 0, 0.55, 0, { p: panel, r: 0.01 }); pk.box(0.5, 0.36, 0.14, dark, 0, 1.25, 0, { p: panel, r: 0.02 }); const lights = [0, 1, 2, 3].map(i => { const m = pk.sph(0.022, basic(T, ['#3aff6a', '#ffd23a', '#3aff6a', '#ff4a2a'][i]), -0.15 + i * 0.1, 1.3, 0.075, { p: panel }); ghost(m); return m; });
  // blanks conveyor from -x into the die; the output chute down to the bin
  pk.box(1.8, 0.08, 0.3, dark, -1.6, 0.95, 0.05, { r: 0.01 }); for (let i = 0; i < 6; i++) pk.cyl(0.04, 0.04, 0.3, steelL, -2.4 + i * 0.3, 0.93, 0.05, { rot: [PI / 2, 0, 0], seg: 10 }); for (const x of [-2.4, -0.8]) pk.box(0.06, 0.9, 0.06, steel, x, 0.45, 0.05, { r: 0 });
  const C0 = V(0.55, 1.0, -1.35), C1 = V(1.75, 0.66, -0.9), chute = new T.Group(); g.add(chute); { const d = C1.clone().sub(C0), L = d.length(), m = C0.clone().add(C1).multiplyScalar(0.5); chute.position.copy(m); chute.lookAt(C1); const ck = makeKit(T, chute);
    ck.box(0.22, 0.012, L, steelL, 0, 0, 0, { p: chute, r: 0 }); for (const s of [-1, 1]) ck.box(0.012, 0.06, L, steelL, s * 0.11, 0.03, 0, { p: chute, r: 0 }); }
  const BP = V(2.05, 0, -0.75), bin = new T.Group(); bin.position.copy(BP); g.add(bin); const bk = makeKit(T, bin); bk.box(0.7, 0.03, 0.6, steel, 0, 0.1, 0, { r: 0 }); for (const [w, d, x, z] of [[0.72, 0.02, 0, 0.3], [0.72, 0.02, 0, -0.3], [0.02, 0.6, 0.36, 0], [0.02, 0.6, -0.36, 0]]) bk.box(w, 0.5, d, steelL, x, 0.35, z, { r: 0 });
  for (const sx of [-0.3, 0.3]) for (const sz of [-0.25, 0.25]) bk.cyl(0.035, 0.035, 0.06, dark, sx, 0.04, sz, { seg: 10, rot: [0, 0, PI / 2] });
  const bheap = coinHeap(T, { w: 0.68, d: 0.56, h: 0.3, n: 320, seed: 23 }); bheap.position.y = 0.115; bin.add(bheap); bin.userData.heap = bheap;
  // posters: USE DOLLAR COINS! and the plain MINT badge sign (a star, no seal, no eagle)
  const PST = board(T, 600, 860, '#f4ecd8', [['USE', 120, 110, '#1f3f8a'], ['DOLLAR', 236, 110, '#1f3f8a'], ['COINS!', 352, 120, '#b8241c']], { border: '#1f3f8a', bw: 18, draw: (x, w) => { x.save(); x.translate(w / 2, 600); const gr = x.createRadialGradient(-30, -30, 10, 0, 0, 170); gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(0.7, '#e2b448'); gr.addColorStop(1, '#a88224'); x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 170, 0, TAU); x.fill(); x.strokeStyle = '#9a7418'; x.lineWidth = 12; x.stroke(); txt(x, '$1', 150, 0, 14, '#8a6614'); x.restore(); txt(x, 'GOOD AS A DOLLAR BILL', 30, w / 2, 812, '#2a2a2a'); } });
  plane(k, T, 1.5, 2.15, printed(T, PST, { rough: 0.8 }), -3.4, 2.25, Z0 + 0.04);
  const BADGE = board(T, 1024, 300, '#1f3f8a', [['MINT', 150, 150, '#f2d27a'], ['DOLLAR COIN LINE', 260, 50, '#ffffff']], { draw: (x) => { x.fillStyle = '#f2d27a'; for (const cx of [170, 854]) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 34 : 80; x.lineTo(cx + r * Math.cos(a), 140 + r * Math.sin(a)); } x.closePath(); x.fill(); } } });
  plane(k, T, 3.6, 1.05, printed(T, BADGE), 2.6, 3.9, Z0 + 0.04);
  // racks of full coin bags and stacked boxes along the back and right
  const bagM = std(T, '#c8b48a', { roughness: 0.95 }); for (let i = 0; i < 14; i++) { const x = 4.4 + (i % 7) * 0.62, z = -6.2 + Math.floor(i / 7) * 0.7; const b = k.sph(0.3, bagM, x, 0.26, z, { s: [1, 0.85, 0.9] }); k.cyl(0.06, 0.1, 0.16, bagM, x, 0.56, z, { seg: 10 }); }
  for (let i = 0; i < 4; i++) { const s = boxStack(T, 5 + (i % 3)); s.position.set(-6.5 + i * 0.5, 0, -6.4 + (i % 2) * 0.32); s.rotation.y = 0.1 * i; g.add(s); }
  await put(T, A, g, 'barrel', 7.8, 0, 2.6);
  const marks = { press: PP.clone(), die: V(PP.x, 1.08, PP.z), chute: [C0, C1], bin: BP.clone(), worker: V(1.3, 0, -0.1), poster: V(-3.4, 2.25, Z0 + 0.04), panel: V(-1.15, 0, -1.15) };
  press.userData.run = (t, sp = 1) => { const f = t * 3 * sp, ph = f - Math.floor(f), down = ph < 0.35 ? Math.sin(ph / 0.35 * PI) : 0; ram.position.y = 2.4 - 0.32 * down; lights.forEach((l, i) => (l.visible = Math.floor(t * (2 + i)) % 2 === 0 || i === 0)); lamp.visible = Math.floor(t * 2.5) % 2 === 0; return ph; };
  press.userData.run(0);
  return done(g, { kind: 'mint10', indoors: true, bg: new T.Color('#16181c'), view, press, bin, chute, update: () => {}, marks, floorY: 0, classes: { wall: [wallM], metal: [steel, steelL, coinMat(T)], paint: [green, yellow, dark, red, white], cloth: [bagM] }, mirror: [floorM] }); }

// ============================================================ THE LAPTOP ORDER PAGE (invented shop page: no Mint seal, no card brand)
function laptop(T) { const g = new T.Group(); g.name = 'laptop'; const k = makeKit(T, g), body = std(T, '#b8bcc4', { roughness: 0.35, metalness: 0.5 }), keyM = std(T, '#2a2c32', { roughness: 0.5 });
  k.box(0.34, 0.016, 0.24, body, 0, 0.008, 0, { r: 0.006 }); k.box(0.3, 0.002, 0.12, keyM, 0, 0.017, -0.03, { r: 0, cast: false }); k.box(0.1, 0.002, 0.06, std(T, '#9aa0a8', { roughness: 0.3 }), 0, 0.017, 0.065, { r: 0, cast: false });
  const lid = k.group(0, 0.016, -0.118, 0); lid.rotation.x = -0.32; k.box(0.34, 0.23, 0.008, body, 0, 0.115, -0.004, { p: lid, r: 0.006 });
  const tex = liveTex(T, 1024, 680, (x, w, h, st) => { x.fillStyle = '#f6f8fc'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3f8a'; x.fillRect(0, 0, w, 86); txt(x, 'DOLLAR COINS DIRECT', 46, 30, 44, '#ffffff', { align: 'left' }); txt(x, 'ORDER ONLINE', 30, w - 30, 44, '#f2d27a', { align: 'right' });
    if (st.page === 'paid') { txt(x, 'CARD BILL', 70, w / 2, 220, '#2a2a2a'); txt(x, '$' + comma(st.bill || 1000) + '.00', 110, w / 2, 340, '#2a2a2a'); x.fillStyle = '#2f9a4a'; x.beginPath(); x.roundRect(w / 2 - 190, 420, 380, 110, 24); x.fill(); txt(x, 'PAID', 80, w / 2, 478, '#ffffff'); }
    else { const gr = x.createRadialGradient(170, 250, 20, 190, 270, 120); gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(0.7, '#e2b448'); gr.addColorStop(1, '#a88224'); x.fillStyle = gr; x.beginPath(); x.arc(190, 270, 120, 0, TAU); x.fill(); txt(x, '$1', 110, 190, 280, '#8a6614');
      txt(x, 'BOX OF 1,000', 50, 350, 170, '#17121c', { align: 'left' }); txt(x, '$1 COINS', 50, 350, 228, '#17121c', { align: 'left' }); txt(x, 'PRICE  $1,000', 44, 350, 300, '#17121c', { align: 'left' }); txt(x, 'SHIPPING  FREE', 44, 350, 360, '#2f9a4a', { align: 'left' });
      x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(350, 392, 200, 50, 12); x.fill(); txt(x, 'FACE VALUE', 26, 450, 418, '#17121c');
      const c = st.click || 0; x.fillStyle = c > 0.3 ? '#e8a81c' : '#f2c81e'; x.beginPath(); x.roundRect(110 + 6 * c, 490 + 4 * c, 420 - 12 * c, 120 - 8 * c, 26); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); txt(x, 'ORDER', 74, 320, 552, INK);
      x.fillStyle = '#e8eef8'; x.beginPath(); x.roundRect(640, 470, 350, 170, 20); x.fill(); txt(x, 'ORDERS', 34, 815, 510, '#1f3f8a'); txt(x, String(st.orders || 0), 84, 815, 585, '#b8241c');
      x.fillStyle = '#13306a'; x.beginPath(); x.roundRect(640, 130, 350, 310, 20); x.fill(); planeIcon(x, 815, 210, 0.9, '#ffffff', -0.2); txt(x, 'MILES', 40, 815, 300, '#8ad0ff'); txt(x, comma(st.miles || 0), (st.miles || 0) > 99999 ? 64 : 76, 815, 375, (st.ping || 0) > 0.2 ? '#ffe14a' : '#ffffff'); }
    if (st.cursor) { const [u, v] = st.cursor; x.save(); x.translate(u * w, v * h); x.fillStyle = '#ffffff'; x.strokeStyle = '#17121c'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 46); x.lineTo(12, 35); x.lineTo(22, 56); x.lineTo(30, 52); x.lineTo(20, 32); x.lineTo(36, 32); x.closePath(); x.fill(); x.stroke(); x.restore(); } });
  const sc = new T.Mesh(new T.PlaneGeometry(0.32, 0.212), basic(T, '#ffffff', { map: tex })); sc.position.set(0, 0.115, 0.0005); lid.add(sc); mark(sc, { noInk: true, noTone: true });
  g.userData.set = (st) => tex.userData.draw({ page: st.page || 'shop', orders: st.orders || 0, miles: Math.round(st.miles || 0), cursor: st.cursor ? st.cursor.map(v => Math.round(v * 200) / 200) : null, click: Math.round((st.click || 0) * 10) / 10, ping: Math.round((st.ping || 0) * 10) / 10, bill: st.bill || 0 });
  g.userData.lid = lid; g.userData.screen = sc; g.userData.set({}); mark(g, { noCheck: true }); return g; }

// ============================================================ THE FLIER'S HOUSE: hall and kitchen
export async function house(T, A) { const g = new T.Group(); g.name = 'house10'; const k = makeKit(T, g), HH = 2.6, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#b88a5a', 61, { tiles: 1, wood: true, grout: 'rgba(90,60,30,.0)' }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: 0.38 }); F.map.repeat.set(3, 5); F.normalMap.repeat.set(3, 5);
  const tileF = floorTex(T, '#e8e4dc', 62, { tiles: 4 }), tileM = std(T, '#ffffff', { map: tileF.map, roughness: 0.5 }); tileF.map.repeat.set(2, 2);
  const wallM = std(T, '#efe6d4', { roughness: 0.85 }), wallK = std(T, '#dfe8e0', { roughness: 0.85 }), trim = std(T, '#f6f4ee', { roughness: 0.5 }), wood = std(T, '#9a6a40', { roughness: 0.5 }), woodD = std(T, '#6a4426', { roughness: 0.5 }),
    cab = std(T, '#5a7a9a', { roughness: 0.5 }), top = std(T, '#e8e2d6', { roughness: 0.3 }), steel = std(T, '#b8c0c8', { roughness: 0.3, metalness: 0.7 }), dark = std(T, '#26282e', { roughness: 0.5 }), white = std(T, '#f6f6f2', { roughness: 0.4 }), rug = std(T, '#a8423a', { roughness: 0.95 });
  k.box(5.4, 0.1, 9.2, floorM, 1.6, -0.05, 0.5, { r: 0, cast: false });
  // hall walls (x -1.1 and x 1.1 for z 0..5; the +x hall wall stops at the kitchen), front wall z 5 with the door
  k.box(0.15, HH, 9.0, wallM, -1.175, HH / 2, 0.5, { r: 0, cast: false }); k.box(0.15, HH, 5.0, wallM, 1.175, HH / 2, 2.5, { r: 0, cast: false });
  holedWall(T, k, -1.25, 1.25, 5.075, HH, 0.15, wallM, [[-0.5, 0.5, 0, 2.1]], { frame: trim }); const door = k.group(-0.5, 0, 4.98, 0); k.box(1.0, 2.08, 0.05, std(T, '#2f5a8a', { roughness: 0.5 }), 0.5, 1.04, 0, { p: door, r: 0.01 }); k.sph(0.03, std(T, '#c8a048', { roughness: 0.3, metalness: 0.7 }), 0.88, 1.0, -0.04, { p: door });
  for (const [x, y] of [[0.3, 1.7], [0.7, 1.7]]) { const p = plane(k, T, 0.2, 0.3, basic(T, '#e8f2ff'), -0.5 + x, y, 4.95, PI, { p: door }); ghost(p); p.position.set(x, y, -0.03); }
  k.box(0.9, 0.006, 2.4, rug, 0, 0.003, 2.8, { r: 0, cast: false }).userData.noContact = true;
  // kitchen: back wall z -4, +x wall with the window, counter run along the back
  k.box(5.4, HH, 0.15, wallK, 1.6, HH / 2, -4.075, { r: 0, cast: false }); { const x = 4.275; k.box(0.15, HH, 1.2, wallK, x, HH / 2, -3.4, { r: 0, cast: false }); k.box(0.15, HH, 2.0, wallK, x, HH / 2, 0.2, { r: 0, cast: false }); k.box(0.15, 0.95, 1.6, wallK, x, 0.475, -2.0, { r: 0, cast: false }); k.box(0.15, HH - 2.15, 1.6, wallK, x, (HH + 2.15) / 2, -2.0, { r: 0, cast: false });
    const gp = plane(k, T, 1.6, 1.2, glassM(T), x - 0.05, 1.55, -2.0, -PI / 2); ghost(gp); k.box(0.2, 0.05, 1.7, trim, x - 0.05, 0.95, -2.0, { r: 0.004 }); }
  k.box(3.1, 0.15, 3.0, wallK, 2.7, HH - 0.075, 1.2, { r: 0, cast: false }); k.box(3.1, HH, 0.15, wallK, 2.7, HH / 2, 1.275, { r: 0, cast: false });
  const VT = viewTex(T, 'garden'), view = new T.Mesh(new T.PlaneGeometry(14, 6), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = -PI / 2; view.position.set(7, 1.6, -2); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(5.4, 0.1, 9.2, std(T, '#f4f2ec', { roughness: 0.9 }), 1.6, HH + 0.05, 0.5, { r: 0, cast: false }); for (const [x, z] of [[0, 3.2], [0, 0.8], [1.6, -1.9]]) { k.cyl(0.18, 0.2, 0.06, white, x, HH - 0.03, z, { seg: 18, cast: false }); const b = k.cyl(0.15, 0.15, 0.01, basic(T, '#fffaf0'), x, HH - 0.065, z, { seg: 18, cast: false }); ghost(b); }
  k.box(3.6, 0.9, 0.6, cab, 2.0, 0.45, -3.7, { r: 0.01 }); k.box(3.7, 0.04, 0.64, top, 2.0, 0.92, -3.69, { r: 0.006 }); for (let i = 0; i < 6; i++) k.box(0.56, 0.8, 0.02, std(T, '#6a8aaa', { roughness: 0.5 }), 0.5 + i * 0.6, 0.46, -3.39, { r: 0.006, cast: false });
  k.box(3.6, 0.7, 0.35, cab, 2.0, 1.95, -3.82, { r: 0.01 }); k.box(0.5, 0.02, 0.4, steel, 2.6, 0.94, -3.7, { r: 0 }); k.cyl(0.015, 0.015, 0.25, steel, 2.6, 1.07, -3.88, { seg: 8 });
  k.box(0.75, 1.8, 0.7, white, 0.05, 0.9, -3.6, { r: 0.03 }); k.box(0.02, 0.5, 0.03, steel, 0.38, 1.25, -3.24, { r: 0 });
  await put(T, A, g, 'potted_plant', 3.85, 0, 0.6, 0, { s: 0.8 });
  // the table, two chairs, the laptop facing the sitter (marks.chair, faces +z)
  const TBL = V(1.6, 0.76, -1.9); k.box(1.2, 0.04, 0.8, wood, TBL.x, 0.74, TBL.z, { r: 0.01 }); for (const sx of [-0.52, 0.52]) for (const sz of [-0.32, 0.32]) k.box(0.05, 0.72, 0.05, woodD, TBL.x + sx, 0.36, TBL.z + sz, { r: 0.006 });
  const chair = (x, z, ry) => { const c = k.group(x, 0, z, ry); k.box(0.44, 0.04, 0.42, woodD, 0, 0.44, 0, { p: c, r: 0.01 }); k.box(0.44, 0.48, 0.04, woodD, 0, 0.7, -0.2, { p: c, r: 0.01 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.035, 0.42, 0.035, woodD, sx * 0.19, 0.21, sz * 0.18, { p: c, r: 0 }); c.userData.keep = true; return c; };
  const ch = chair(TBL.x, TBL.z - 0.62, 0); chair(TBL.x + 0.95, TBL.z + 0.1, -PI / 2);
  const lap = laptop(T); lap.position.set(TBL.x, 0.76, TBL.z - 0.24); lap.rotation.y = PI; g.add(lap);
  k.cyl(0.04, 0.035, 0.09, white, TBL.x + 0.42, 0.805, TBL.z - 0.1, { seg: 14 }); k.box(0.2, 0.004, 0.28, white, TBL.x - 0.4, 0.762, TBL.z + 0.05, { r: 0, cast: false, rot: [0, 0.3, 0] });
  // coin boxes everywhere: along the hall's -x wall (stacks that grow), round the kitchen floor
  const SP = [4.2, 3.6, 3.0, 2.4, 1.8].map(z => V(-0.78, 0, z)), stacks = SP.map((p, i) => { const s = boxStack(T, 8); s.position.copy(p); s.rotation.y = 0.06 * Math.sin(i * 2.3); g.add(s); s.userData.show(0); return s; });
  for (const [x, z, n, ry] of [[3.6, -2.9, 3, 0.2], [3.7, -0.4, 4, -0.1], [0.5, -0.4, 2, 0.4], [-0.75, 0.3, 5, 0.1], [-0.75, -0.6, 6, -0.05]]) { const s = boxStack(T, n); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); }
  const stackFill = (n) => { const N = SP.length; stacks.forEach((s, i) => s.userData.show(clamp(n - i * 8, 0, 8))); };
  const marks = { table: TBL.clone(), chair: V(TBL.x, 0, TBL.z - 0.62), chairObj: ch, laptop: V(TBL.x, 0.76, TBL.z - 0.24), stacks: SP, hall: V(0, 0, 2.6), door: V(0, 0, 5), doorIn: V(0, 0, 4.4), fridge: V(0.05, 0, -3.6) };
  return done(g, { kind: 'house10', indoors: true, bg: new T.Color('#1c1a18'), view, laptop: lap, stacks: stackFill, stackTop: (i, n) => wp_(g, V(SP[i].x, 0.262 * clamp(n - i * 8, 0, 8), SP[i].z)), door: (kd) => { door.rotation.y = 1.4 * clamp(kd); }, update: () => {}, marks, floorY: 0,
    classes: { wood: [floorM, wood, woodD], wall: [wallM, wallK], marble: [top, tileM], metal: [steel], paint: [trim, cab, dark, white], cloth: [rug] }, mirror: [floorM] }); }
const wp_ = (g, v) => g.localToWorld(v.clone());

// ============================================================ THE PORCH (outdoor)
const sidingTex = (T, base) => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, y + 28, w, 4); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y, w, 3); } });
export async function porch(T, A) { const g = new T.Group(); g.name = 'porch10'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z), DY = 0.45;
  const grass = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7); x.fillStyle = '#5f9a44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(40,80,30,.25)' : 'rgba(150,200,90,.22)'; x.fillRect(r() * w, r() * h, 2, 5); } }, { strength: 1.2 });
  const grassM = std(T, '#ffffff', { map: grass.map, normalMap: grass.normalMap, roughness: 0.95 }); grass.map.repeat.set(10, 8); grass.normalMap.repeat.set(10, 8);
  const pave = floorTex(T, '#c8c4bc', 71, { tiles: 2 }), paveM = std(T, '#ffffff', { map: pave.map, normalMap: pave.normalMap, roughness: 0.8 }); pave.map.repeat.set(1, 4); pave.normalMap.repeat.set(1, 4);
  const asph = floorTex(T, '#4a4c52', 72, { tiles: 1, grout: 'rgba(0,0,0,0)' }), asphM = std(T, '#ffffff', { map: asph.map, normalMap: asph.normalMap, roughness: 0.85 }); asph.map.repeat.set(12, 2); asph.normalMap.repeat.set(12, 2);
  const sid = sidingTex(T, '#a9c4d8'); sid.wrapS = sid.wrapT = T.RepeatWrapping; sid.repeat.set(6, 3); const sidM = std(T, '#ffffff', { map: sid, roughness: 0.7 }), sid2 = sidingTex(T, '#e4d4b0'); sid2.wrapS = sid2.wrapT = T.RepeatWrapping; sid2.repeat.set(6, 3); const sidM2 = std(T, '#ffffff', { map: sid2, roughness: 0.7 });
  const trim = std(T, '#f6f4ee', { roughness: 0.5 }), deck = std(T, '#9a6a40', { roughness: 0.6 }), roof = std(T, '#4a4a56', { roughness: 0.8 }), doorM = std(T, '#2f5a8a', { roughness: 0.5 }), brass = std(T, '#c8a048', { roughness: 0.3, metalness: 0.7 }), hedge = std(T, '#3f7a34', { roughness: 0.95 }), conc = std(T, '#b4b2aa', { roughness: 0.9 }), dark = std(T, '#26282e', { roughness: 0.5 }), white = std(T, '#f6f6f2', { roughness: 0.5 });
  k.box(60, 0.1, 22, grassM, 0, -0.05, 4, { r: 0, cast: false }); k.box(60, 0.02, 6, asphM, 0, 0.0, 13, { r: 0, cast: false }); k.box(60, 0.12, 1.6, conc, 0, 0.06, 9.6, { r: 0, cast: false }); k.box(1.3, 0.02, 6.4, paveM, 0, 0.01, 6.0, { r: 0, cast: false });
  for (let x = -28; x < 30; x += 4) { const m = k.box(2.0, 0.005, 0.15, white, x, 0.012, 13, { r: 0, cast: false }); m.userData.noContact = true; }
  // the house: facade with siding, white trim, windows either side, porch roof on posts, gable roof
  holedWall(T, k, -6, 6, -0.075, 3.0, 0.15, sidM, [[-0.5, 0.5, DY, DY + 2.1], [-4.6, -2.6, 1.1, 2.5], [2.6, 4.6, 1.1, 2.5]], { frame: trim });
  // the house block, with a real doorway: a 1.4 m deep hall behind the front door (lit warm), so the door opens onto a room, not a wall
  { const HX = 0.57, HT = DY + 2.12, HZ0 = -0.2, HZ1 = -1.6, hd = HZ0 - HZ1, hz = (HZ0 + HZ1) / 2, inM = std(T, '#d8c8a8', { roughness: 0.85 }), flM = std(T, '#7a5232', { roughness: 0.6 });
    k.box(12.2, 3.0, 8.2 + HZ1, sidM, 0, 1.5, (HZ1 - 8.2) / 2, { r: 0, cast: false });
    k.box(6.1 - HX, 3.0, hd, sidM, -(6.1 + HX) / 2, 1.5, hz, { r: 0, cast: false }); k.box(6.1 - HX, 3.0, hd, sidM, (6.1 + HX) / 2, 1.5, hz, { r: 0, cast: false });
    k.box(2 * HX, 3.0 - HT, hd, sidM, 0, (3.0 + HT) / 2, hz, { r: 0, cast: false }); k.box(2 * HX, DY, hd, flM, 0, DY / 2, hz, { r: 0, cast: false });
    for (const sx of [-1, 1]) k.box(0.02, HT - DY, hd, inM, sx * (HX - 0.01), (HT + DY) / 2, hz, { r: 0, cast: false });
    k.box(2 * HX, 0.02, hd, inM, 0, HT - 0.01, hz, { r: 0, cast: false }); k.box(2 * HX, HT - DY, 0.02, inM, 0, (HT + DY) / 2, HZ1 + 0.01, { r: 0, cast: false });
    k.box(0.5, 0.4, 0.02, std(T, '#8a6a4a'), 0, DY + 1.45, HZ1 + 0.03, { r: 0.005, cast: false }); k.box(0.42, 0.32, 0.01, std(T, '#e8d8a0', { emissive: '#e8d8a0', emissiveIntensity: 0.25 }), 0, DY + 1.45, HZ1 + 0.045, { r: 0, cast: false });
    for (const sx of [-1, 1]) k.box(0.06, HT - DY + 0.06, 0.17, trim, sx * (HX - 0.03), (HT + DY + 0.06) / 2, -0.115, { r: 0.004, cast: false }); k.box(2 * HX, 0.06, 0.17, trim, 0, HT + 0.03, -0.115, { r: 0.004, cast: false }); }
  for (const sx of [-3.6, 3.6]) { const gp = plane(k, T, 2.0, 1.4, std(T, '#30425a', { roughness: 0.15, metalness: 0.2 }), sx, 1.8, -0.1, 0); for (const dx of [-0.5, 0.5]) k.box(0.05, 1.4, 0.06, trim, sx + dx, 1.8, -0.03, { r: 0, cast: false }); k.box(2.0, 0.05, 0.06, trim, sx, 1.8, -0.03, { r: 0, cast: false }); k.box(0.5, 1.5, 0.05, std(T, '#2f5a8a'), sx - 1.3, 1.8, 0.0, { r: 0.01, cast: false }); k.box(0.5, 1.5, 0.05, std(T, '#2f5a8a'), sx + 1.3, 1.8, 0.0, { r: 0.01, cast: false }); }
  { const sh = new T.Shape(); sh.moveTo(-6.4, 0); sh.lineTo(6.4, 0); sh.lineTo(0, 2.4); sh.closePath(); k.ext(sh, 0.2, sidM2, 0, 3.0, -0.1, { bevel: 0 }); const rl = Math.hypot(6.6, 2.4); for (const s of [-1, 1]) k.box(rl, 0.12, 8.6, roof, s * 3.2, 4.2, -4.2, { rot: [0, 0, -s * Math.atan2(2.4, 6.4)], r: 0.01 }); }
  k.box(5.4, DY, 2.3, deck, 0, DY / 2, 1.1, { r: 0.01 }); for (let z = 0.1; z < 2.2; z += 0.14) { const m = k.box(5.38, 0.004, 0.01, std(T, '#6a4426'), 0, DY + 0.002, z, { r: 0, cast: false }); m.userData.noContact = true; }
  for (const [y, z] of [[DY * 2 / 3, 2.45], [DY / 3, 2.75]]) k.box(1.6, 0.04, 0.3, deck, 0, y, z, { r: 0.006 }); k.box(1.6, DY * 2 / 3, 0.3, deck, 0, DY / 3, 2.45, { r: 0.006 }); k.box(1.6, DY / 3, 0.3, deck, 0, DY / 6, 2.75, { r: 0.006 });
  for (const sx of [-2.6, -0.9, 0.9, 2.6]) k.box(0.14, 2.5, 0.14, trim, sx, DY + 1.25, 2.1, { r: 0.01 }); k.box(5.6, 0.18, 2.5, trim, 0, DY + 2.55, 1.1, { r: 0.01 }); k.box(5.8, 0.06, 2.7, roof, 0, DY + 2.67, 1.15, { r: 0.01, rot: [0.08, 0, 0] });
  for (const [x0, x1] of [[-2.6, -0.9], [0.9, 2.6]]) { k.box(x1 - x0, 0.06, 0.06, trim, (x0 + x1) / 2, DY + 0.9, 2.1, { r: 0.004 }); for (let x = x0 + 0.12; x < x1; x += 0.14) k.box(0.03, 0.85, 0.03, trim, x, DY + 0.45, 2.1, { r: 0 }); }
  const door = k.group(-0.5, DY, 0.0, 0); k.box(1.0, 2.08, 0.05, doorM, 0.5, 1.04, 0, { p: door, r: 0.01 }); for (const [x, y] of [[0.3, 1.5], [0.7, 1.5], [0.3, 0.6], [0.7, 0.6]]) k.box(0.3, 0.6, 0.02, std(T, '#3a6a9a'), x, y, 0.03, { p: door, r: 0.004, cast: false }); k.sph(0.03, brass, 0.88, 1.0, 0.05, { p: door });
  k.box(0.06, 0.1, 0.02, white, 0.72, DY + 1.05, 0.0, { r: 0.008 }); k.cyl(0.015, 0.015, 0.012, brass, 0.72, DY + 1.05, 0.016, { rot: [PI / 2, 0, 0], seg: 12 });
  plane(k, T, 0.3, 0.14, printed(T, board(T, 256, 120, '#f6f4ee', [['42', 64, 90, '#2a2a2a']])), 1.2, DY + 2.0, 0.0);
  k.box(0.9, 0.012, 0.55, std(T, '#7a5a3a', { roughness: 0.95 }), 0, DY + 0.006, 0.45, { r: 0, cast: false }).userData.noContact = true;
  // a dim hall behind the door, with boxes (seen when it opens)
  k.box(2.0, 0.02, 2.4, deck, 0, DY - 0.01, -1.3, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.1, 2.5, 2.4, std(T, '#efe6d4'), s * 1.0, DY + 1.25, -1.3, { r: 0, cast: false }); k.box(2.0, 2.5, 0.1, std(T, '#efe6d4'), 0, DY + 1.25, -2.5, { r: 0, cast: false });
  for (const [x, z, n] of [[-0.6, -1.6, 5], [0.55, -2.0, 4]]) { const s = boxStack(T, n); s.position.set(x, DY, z); g.add(s); }
  // planters, hedges, lamp, the mailbox, trees and the neighbours
  for (const sx of [-1.9, 1.9]) { k.cyl(0.22, 0.17, 0.4, std(T, '#b8603a'), sx, DY + 0.2, 1.7, { seg: 16 }); k.sph(0.3, hedge, sx, DY + 0.55, 1.7); }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) k.sph(0.5, hedge, sx * (3.4 + i * 0.6), 0.4, 2.2 + 0.1 * Math.sin(i), { s: [1, 0.8, 0.9] });
  await put(T, A, g, 'mailbox_home', 1.2, 0, 8.6, PI); await put(T, A, g, 'street_lamp_old', -5, 0, 9.5);
  const tree = (x, z, s) => { k.cyl(0.14 * s, 0.2 * s, 2.4 * s, std(T, '#6a4a2a'), x, 1.2 * s, z, { seg: 10 }); for (let i = 0; i < 5; i++) k.sph((0.9 + 0.2 * Math.sin(i * 3)) * s, std(T, ['#4f8a3a', '#5a9a44', '#3f7a34'][i % 3], { roughness: 0.95 }), x + 0.6 * s * Math.cos(i * 1.3), (2.6 + 0.4 * Math.sin(i)) * s, z + 0.6 * s * Math.sin(i * 1.3)); };
  tree(-7.5, 5.5, 1.2); tree(8, 6, 1.0); tree(-15, 3, 1.3); tree(14, 2, 1.1);
  for (const [x, c] of [[-16, '#e4d4b0'], [16, '#c8d8c0']]) { const t2 = sidingTex(T, c); t2.wrapS = t2.wrapT = T.RepeatWrapping; t2.repeat.set(6, 3); k.box(10, 3.2, 8, std(T, '#ffffff', { map: t2 }), x, 1.6, -3.5, { r: 0, cast: false }); const sh = new T.Shape(); sh.moveTo(-5.3, 0); sh.lineTo(5.3, 0); sh.lineTo(0, 2); sh.closePath(); k.ext(sh, 8.4, roof, x, 3.2, -3.5, { bevel: 0 }); }
  // the delivery van (catalog 'van', CC BY 4.0: the credit is listed by A.creditLines()); a plain white box van if the pack lacks it
  const VP = V(2.2, 0, 12.6); let van = await put(T, A, g, 'van', VP.x, 0, VP.z, 0, { color: '#f2f2ee' });
  if (!van) { van = k.group(VP.x, 0, VP.z, 0); k.box(4.6, 1.7, 2.0, white, 0, 1.2, 0, { p: van, r: 0.08 }); for (const sx of [-1.5, 1.5]) for (const sz of [-1, 1]) k.cyl(0.36, 0.36, 0.25, dark, sx, 0.36, sz * 0.95, { p: van, rot: [PI / 2, 0, 0], seg: 18 }); }
  plane(k, T, 1.8, 0.4, printed(T, board(T, 720, 160, '#f2f2ee', [['FREE DELIVERY', 80, 84, '#1f3f8a']])), VP.x - 0.4, 1.3, VP.z + 1.19, 0);
  const BX = [V(-1.65, DY, 0.45), V(-1.65, DY + 0.262, 0.47), V(-1.25, DY, 0.5), V(1.55, DY, 0.5), V(1.55, DY + 0.262, 0.52), V(-1.65, DY + 0.524, 0.46)];
  const marks = { door: V(0, DY, 0), inDoor: V(0, DY, -0.5), bell: V(0.72, DY + 1.05, 0.03), step: V(0, DY, 2.0), path: [V(0, 0, 9.4), V(0, 0, 3.1)], van: VP, porchBoxes: BX, deckY: DY };
  return done(g, { kind: 'porch10', indoors: false, view: null, door: (kd) => { door.rotation.y = 1.45 * clamp(kd); }, update: () => {}, marks, floorY: 0,
    classes: { wood: [deck], wall: [sidM, sidM2], paint: [trim, doorM, white, dark], soil: [grassM], stone: [paveM, conc], grit: [asphM], cloth: [hedge] }, mirror: [] }); }
