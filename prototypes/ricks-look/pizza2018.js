// READY: looks cast logo skin(tattoo, gloves) pizza pizzaBox boxStack machine phone(feed) calendar planner poster popCard studio street pizzeria
// pizza2018.js: ep 077 "The worst pizza deal ever: free pizza for life for a tattoo" (Russia, Aug-Sept 2018), part A (agent A). Studio-finish
// sets for the pizza.html page (075 coins.html lineage, 3D people), plain MeshStandard paint that studio.js lays scanned surfaces over, canvas
// text, bevelled shapes (interiors.js makeKit). 1 unit = 1 m, y up, floor y = 0. Every update / setter is a pure function of its arguments.
// NO real brand: the chain is the invented "PIZZA ROCKET" (a round red badge, a pizza slice shaped like a rocket). No real shop signs, no
// real social network (the feed is an invented plain page "pizzarocket"), no real logos on anything.
//
//   import * as Z from '../../prototypes/ricks-look/pizza2018.js';
// ---- LIGHT ----
//   Z.looks(T) -> { tattoo, street, pizzeria }: LOOK kinds (Object.assign(X.LOOK, Z.looks(THREE)); X.makeEnv() after).
//     tattoo: warm studio, late sun through the -x window. street: Russian late-summer evening, low gold sun from +x+z. pizzeria: warm, sun
//     through the front windows (z +3).
// ---- CAST (3D people, generic Rocketbox faces, not likenesses) ----
//   Z.PEOPLE roles: customer (THE CUSTOMER, our hero: black tee, bare forearms), artist (TATTOO ARTIST: red tee, black gloves, flash tattoos on
//   both forearms; says "Next!"), staff [2] (pizza staff: plaid shirt / pink tee), queue [8] (people in the queue and in the studio chairs).
//   await Z.loadCast(T, P3, ['customer', 'artist', 'staff:*', 'queue:*']); Z.person(T, makeSticky, P3, role, { i }) -> P3 person.
// ---- LOGO ----
//   Z.drawLogo(ctx, cx, cy, R, { ink: tattoo style, k: 0..1 reveal (ink outline sweeps round 0..0.6, colour 0.6..1), fresh: 0..1 pink skin })
//   Z.logoTex(T) the badge as a texture (cached). Z.logoArt / Z.flashArt(n) art functions for Z.skin.
// ---- TATTOOS ON SKIN (painted into the person's own skin texture: they bend with the limb, never float) ----
//   const S = Z.skin(T, person, { gloves: '#17181e' })   one 2048 canvas per skin map of that person (gloves: paints the hands).
//   const id = S.add({ bone: 'L_Forearm', at: 0.5, size: 0.075, dir: [x, y, z] (bind space: +x = person's left, -y = front, +z = up), art: Z.logoArt,
//     k: 1, rot: 0, match: /L_Fore/ (bones whose skin takes it), stat: true (baked once) })
//   S.set(id, k) (k 0..1 reveal, quantised; repaints only on change), S.fresh(id, f), S.at(id, X, Y) -> { p, n } world point on the skin at
//   logo coords X, Y (-0.5..0.5), S.centre(id). The page calls X.inkFrame(t, si) after P3.settle: shots give `ink: (t) => ({ name: k })`.
// ---- PROPS ----
//   Z.pizza(T, o)          a pizza 0.34 across (disc, crust, cheese, pepperoni), origin bottom centre.
//   Z.pizzaBox(T, o)       box 0.40 x 0.05 x 0.40 (origin bottom centre, front +z), logo on the lid. o.open: lid hinged at the back
//                          (userData.lid(k) 0 shut .. 1 open 105 deg) with userData.pizza inside. userData.W/H/D, userData.inner (inside box).
//   Z.boxStack(T, n)       n closed boxes in a column, userData.show(m) (fractional m drops the top one in from above), userData.top(m).
//   Z.machine(T)           tattoo pen 0.15 long along local -y (needle tip at the origin), cable; userData.buzz(t) vibrates it.
//   Z.phone(T)             0.075 x 0.155 phone, screen +z: userData.set({ mode: 'feed' | 'camera' | 'post', n (photos shown), scroll, likes,
//                          count, flash 0..1, up 0..1 (posting bar), pop (newest photo pop 0..1) }).
//   Z.calendar(T, o)       wall flip calendar 0.5 x 0.66 (faces +z): userData.set({ head, big, prev, flip 0..1, stamp 0..1, sub }).
//   Z.planner(T, o)        wall year planner 1.3 x 0.8: userData.set({ k (marker line over SEP-OCT 0..1), label 0..1 }); userData.pen(k) world
//                          tip point of the line in local coords (for the hand), userData.W/H.
//   Z.poster(T)            "TATTOO = 100 PIZZAS A YEAR" offer poster 0.6 x 0.85 (faces +z), userData.roll(k) unrolls it from the top.
//   Z.popCard              coins2010's floating sign (re-exported).
// ---- SETS (Groups for X.addSet; userData { indoors, marks, update, classes, mirror, floorY, bg }) ----
//   Z.studio(T, A)   INDOOR, LOOK 'tattoo'. Room x -3.6..3.6, z -3..3, ceiling 2.8. Window in the -x wall (z -1.1..1.1). Flash sheets on the back
//     wall z -3 (x -3.1..0.2), wall calendar marks.calendar (1.55, 1.62, -2.96) = userData.calendar. CHAIR A marks.chairA (0, 0, -1.0), sitter
//     faces +z, seat y 0.56 (marks.seatY); arm board on the sitter's LEFT (+x): marks.board (0.40, 0.95, -1.0 .. -0.39), top y 0.95. CHAIR B
//     marks.chairB (-1.05, 0, -0.9). Artist's stools (seat 0.5) marks.stool (1.3, 0, -0.95) by chair A, marks.stool3 (-1.66, 0, -0.82) on chair B's outer side (for her right shin; the artist faces the lens three-quarters), marks.stool2 (-1.1, 0, -2.1) (seat
//     0.46, for neck work); userData.stools [the three], userData.chairA / chairB (groups, for X.SEAT). Lamp over chair A (userData.lamp), ink trolley marks.trolley (1.4, 0, -1.75)
//     with ink caps. Door marks.door (2.6, 0, 3).
//   Z.street(T, A)   OUTDOOR, LOOK 'street'. Facades along z 0 facing +z, sidewalk z 0..4, kerb z 4, road z 4..11, far facades z 12.5.
//     PIZZA ROCKET shop x -11.6..-5 (window x -10.2..-6.0, y 0.7..2.6, a shallow room behind it to z -3.2; poster spot marks.poster
//     (-7.3, 1.75, -0.08) = top centre of a poster hung inside the glass facing +z, marks.shopIn (-7.3, 0, -0.75) for the person hanging it), TATTOO
//     studio x 2..7 (door marks.door (4.6, 0, 0.1)); marks.queue [10] spots from the door toward -x along z 1.2; marks.lane [z 2.6, 3.2] for walkers.
//     Trees, lamps, benches; an onion-dome church far down the street (x -150) above the roofs. userData.window = the pizza shop glass.
//   Z.pizzeria(T, A) INDOOR, LOOK 'pizzeria'. x -4..4, z -3..3, ceiling 3. COUNTER x -2.6..1.6 at z -0.6 (top y 1.0, customer side +z,
//     marks.counterTop), staff spots marks.staff [(-1.4, 0, -1.25), (0.6, 0, -1.25)] facing +z, customer spot marks.buyer (0.2, 0, 0.1).
//     Brick oven on the back wall (x -2.7, fire glow userData.fire(t)), menu board, wall calendar marks.calendar (0.7, 2.12, -2.96)
//     (userData.calendar), year planner 1.0 wide on the back wall marks.planner (2.5, 1.55, -2.97) (userData.planner; stand at marks.plannerBy (3.25, 0, -2.45)
//     to draw on it with the right hand). Box stack spot on the
//     counter marks.stack (1.05, 1.0, -0.62) = userData.stack (boxStack 30). Table marks.table (2.4, 0.75, 1.6), chair marks.chair (2.4, 0, 2.15)
//     (sitter faces -z). Front windows z 3 with the street beyond.
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import { popCard as popCard0 } from './coins2010.js';
export const popCard = popCard0;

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
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [o.rx || 0, ry, 0], ...o });
const C_ = new WeakMap(); const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
function liveTex(T, w, h, draw) { const t = canvasTex(T, w, h); let key = null; t.userData.draw = (st) => { const k = JSON.stringify(st); if (k === key) return; key = k; const x = t.userData.ctx; x.save(); x.clearRect(0, 0, w, h); draw(x, w, h, st); x.restore(); t.needsUpdate = true; }; return t; }
function floorTex(T, base, seed = 3, o = {}) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 7000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(40,44,56,${0.04 + r() * 0.07})` : `rgba(255,255,255,${0.04 + r() * 0.07})`; const s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s); }
  const n = o.tiles ?? 2; x.strokeStyle = o.grout || 'rgba(60,64,76,.3)'; hx.strokeStyle = '#4a4a4a'; x.lineWidth = hx.lineWidth = 4; for (let i = 0; i <= n; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * h / n); c.lineTo(w, i * h / n); c.moveTo(i * w / n, 0); c.lineTo(i * w / n, h); c.stroke(); }
  if (o.wood) { x.strokeStyle = 'rgba(80,50,20,.25)'; x.lineWidth = 2; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(0, r() * h); x.bezierCurveTo(w * 0.3, r() * h, w * 0.6, r() * h, w, r() * h); x.stroke(); } } }, { strength: 0.8 }); }
// a catalogue model, its footprint centred on (x, z) and its base at y; never merged (keep). Returns null if the pack lacks it.
async function put(T, A, root, name, x, y, z, ry = 0, o = {}) { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (!m) return null; m.rotation.y = ry; m.userData.keep = true; if (o.s) m.scale.setScalar(o.s); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()); m.position.set(x - c.x, y - bb.min.y, z - c.z); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } catch (e) { return null; } }
const lampPanel = (T, k, x, y, z, w = 1.4, d = 0.5, p) => { const g = k.group(x, y, z, 0, p); k.box(w + 0.08, 0.06, d + 0.08, std(T, '#d8d8d4', { roughness: 0.6 }), 0, 0.03, 0, { p: g, r: 0.006, cast: false }); const pn = k.box(w, 0.012, d, basic(T, '#fff4e0'), 0, -0.004, 0, { p: g, r: 0, cast: false }); ghost(pn); return g; };
function holedWall(T, k, x0, x1, z, H, th, mat, holes, o = {}) { let x = x0; const hs = [...holes].sort((a, b) => a[0] - b[0]);
  for (const [a, b, y0, y1] of hs) { if (a > x) k.box(a - x, H, th, mat, (x + a) / 2, H / 2, z, { r: 0, cast: false }); if (y0 > 0) k.box(b - a, y0, th, mat, (a + b) / 2, y0 / 2, z, { r: 0, cast: false }); if (y1 < H) k.box(b - a, H - y1, th, mat, (a + b) / 2, (H + y1) / 2, z, { r: 0, cast: false });
    if (o.frame) { for (const xx of [a, b]) k.box(0.08, y1 - y0, th + 0.04, o.frame, xx, (y0 + y1) / 2, z, { r: 0.006, cast: false }); for (const yy of [y0, y1]) if (yy > 0) k.box(b - a + 0.08, 0.08, th + 0.04, o.frame, (a + b) / 2, yy, z, { r: 0.006, cast: false }); } x = b; }
  if (x1 > x) k.box(x1 - x, H, th, mat, (x + x1) / 2, H / 2, z, { r: 0, cast: false }); }
const glassM = (T, o = 0.18) => new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: o, depthWrite: false });

// ============================================================ LIGHT
export function looks(T) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize();
  const warm = { tint: [0.99, 0.92, 0.84], amb: '#9a86ac', rim: '#ffdca8', lit: [1.48, 1.24, 1.0], shade: [0.54, 0.46, 0.64], side: 0.3, form: 0.95 };
  return {
    tattoo: { base: 'day', fog: ['#d8c8b8', 15, 70], exp: 1.0, dir: vn(-1, 0.42, 0.25), sun: [3.4, 2.8, 2.0], amb: [[0.42, 0.37, 0.40], [0.25, 0.19, 0.17]], haze: 0.05,
      windows: [{ c: [-3.6, 1.55, 0], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 2.2, h: 1.4, col: [1.3, 1.12, 0.9] }], bounce: { p: [0.3, 0.4, -0.5], col: [0.62, 0.42, 0.3] }, cast: warm, dust: 0.55 },
    street: { base: 'dawn', sky: ['#4a78c0', '#94b4dc', '#f2d4a4', '#ffe6b4'], fog: ['#e6cca4', 60, 480], exp: 0.72, dir: vn(0.55, 0.40, 0.73), sun: [3.2, 2.45, 1.6], amb: [[0.50, 0.52, 0.68], [0.32, 0.26, 0.22]], haze: 0,
      cast: { tint: [1.0, 0.91, 0.78], amb: '#a08aa8', rim: '#ffd890', lit: [1.55, 1.22, 0.88], shade: [0.6, 0.48, 0.64], side: 0.28, form: 0.95 }, clouds: 'golden', dust: 0, mist: '#ffdcb0' },
    pizzeria: { base: 'day', fog: ['#dccab4', 18, 80], exp: 1.0, dir: vn(0.3, 0.48, 1), sun: [3.4, 2.9, 2.2], amb: [[0.44, 0.39, 0.40], [0.27, 0.21, 0.18]], haze: 0.04,
      windows: [[-2.4, 1.6], [2.2, 1.6]].map(([x, y]) => ({ c: [x, y, 3], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, -1], w: 2.6, h: 1.8, col: [1.25, 1.12, 0.92] })), bounce: { p: [-2.7, 0.8, -2.4], col: [0.9, 0.5, 0.25] }, cast: warm, dust: 0.4 } }; }

// ============================================================ CAST
export const PEOPLE = { customer: 'Male_Adult_09', artist: 'Male_Adult_06', staff: ['Delivery_Male_01', 'Female_Adult_01'],
  queue: ['Female_Adult_08', 'Female_Adult_12', 'Male_Adult_14', 'Male_Adult_17', 'Wood_Male_01', 'Male_Adult_01', 'Male_Adult_03', 'Business_Male_04'] };
const SEEDS = { customer: 771, artist: 772, staff: 774, queue: 780 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 795) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0, o = {}) => { if (o.model) return o.model; const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { if (r.includes('_')) { names.add(r); continue; } const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i, o);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 795) + i, scale: o.scale, tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : ''); return c; }

// ============================================================ LOGO: the invented PIZZA ROCKET badge
function slicePath(x, cx, cy, R) { x.beginPath(); x.moveTo(cx, cy - 0.58 * R); x.quadraticCurveTo(cx + 0.12 * R, cy - 0.2 * R, cx + 0.3 * R, cy + 0.2 * R); x.lineTo(cx - 0.3 * R, cy + 0.2 * R); x.quadraticCurveTo(cx - 0.12 * R, cy - 0.2 * R, cx, cy - 0.58 * R); x.closePath(); }
function arcText(x, s, cx, cy, r, mid, px, col, dir = 1) { x.save(); x.font = font(px); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; const step = (px * 0.72) / r; const a0 = mid - dir * step * (s.length - 1) / 2;
  for (let i = 0; i < s.length; i++) { const a = a0 + dir * step * i; x.save(); x.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); x.rotate(a + dir * PI / 2); x.fillText(s[i], 0, 0); x.restore(); } x.restore(); }
function badge(x, cx, cy, R, o = {}) { const line = !!o.line, ink = !!o.ink, red = ink ? '#b42a20' : '#d8261c', yel = ink ? '#e4ac2c' : '#ffc62a', crust = ink ? '#a86422' : '#d4903c', dark = ink ? '#141018' : INK, lw = R * 0.05;
  x.save(); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = dark; x.lineWidth = lw;
  const C = (r) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); };
  if (!line) { C(R); x.fillStyle = red; x.fill(); C(R * 0.66); x.fillStyle = ink ? 'rgba(0,0,0,0)' : '#fff6e4'; x.fill(); } C(R); x.stroke(); C(R * 0.66); x.stroke();
  arcText(x, 'PIZZA ROCKET', cx, cy, R * 0.83, -PI / 2, R * 0.2, line ? dark : '#ffffff');
  for (const a of [PI / 2 - 0.42, PI / 2, PI / 2 + 0.42]) { const sx = cx + R * 0.83 * Math.cos(a), sy = cy + R * 0.83 * Math.sin(a); x.beginPath(); for (let i = 0; i < 10; i++) { const b = -PI / 2 + i * PI / 5, r = (i % 2 ? 0.04 : 0.09) * R; x.lineTo(sx + r * Math.cos(b), sy + r * Math.sin(b)); } x.closePath(); x.fillStyle = line ? dark : yel; x.fill(); }
  // flame, fins, slice, crust, pepperoni, porthole
  x.beginPath(); x.moveTo(cx - 0.16 * R, cy + 0.3 * R); x.quadraticCurveTo(cx - 0.12 * R, cy + 0.5 * R, cx, cy + 0.62 * R); x.quadraticCurveTo(cx + 0.12 * R, cy + 0.5 * R, cx + 0.16 * R, cy + 0.3 * R); x.closePath(); if (!line) { x.fillStyle = '#ff8a1c'; x.fill(); } x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 0.18 * R, cy + 0.02 * R); x.lineTo(cx + s * 0.42 * R, cy + 0.3 * R); x.lineTo(cx + s * 0.24 * R, cy + 0.3 * R); x.closePath(); if (!line) { x.fillStyle = red; x.fill(); } x.stroke(); }
  slicePath(x, cx, cy, R); if (!line) { x.fillStyle = yel; x.fill(); } x.stroke();
  x.beginPath(); x.roundRect(cx - 0.33 * R, cy + 0.17 * R, 0.66 * R, 0.14 * R, 0.07 * R); if (!line) { x.fillStyle = crust; x.fill(); } x.stroke();
  for (const [px, py, pr] of [[-0.1, 0.06, 0.06], [0.11, 0.1, 0.05], [0.02, -0.3, 0.04]]) { x.beginPath(); x.arc(cx + px * R, cy + py * R, pr * R, 0, TAU); if (!line) { x.fillStyle = red; x.fill(); } x.stroke(); }
  x.beginPath(); x.arc(cx, cy - 0.12 * R, 0.075 * R, 0, TAU); if (!line) { x.fillStyle = '#8ad0ff'; x.fill(); } x.stroke();
  x.restore(); }
const LOGO = {}; const logoLayer = (kind) => (LOGO[kind] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 512; badge(c.getContext('2d'), 256, 256, 236, { ink: kind !== 'print', line: kind === 'line' }); return c; })());
// k: 0..0.6 the outline sweeps round from the top, 0.6..1 the colour follows; fresh: pink, raised skin round a new tattoo
export function drawLogo(x, cx, cy, R, o = {}) { const k = o.k ?? 1, s = R / 236;
  const wedge = (f, img) => { if (f <= 0) return; x.save(); if (f < 1) { x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R * 1.1, -PI / 2, -PI / 2 + TAU * f); x.closePath(); x.clip(); } x.drawImage(img, cx - 256 * s, cy - 256 * s, 512 * s, 512 * s); x.restore(); };
  if (o.fresh) { const g = x.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25); g.addColorStop(0, `rgba(230,90,90,${0.35 * o.fresh})`); g.addColorStop(1, 'rgba(230,90,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.25, 0, TAU); x.fill(); }
  if (!o.ink) return wedge(1, logoLayer('print'));
  if (k < 0.6) wedge(k / 0.6, logoLayer('line')); else { wedge(1, logoLayer('line')); wedge((k - 0.6) / 0.4, logoLayer('ink')); } }
export const logoTex = (T) => cache(T, 'logoT', () => canvasTex(T, 512, 512, (x) => drawLogo(x, 256, 256, 240)));
export const logoArt = (x, S, k, fresh) => drawLogo(x, S / 2, S / 2, S * 0.46, { ink: true, k, fresh });
// the artist's own old flash tattoos: a swallow, a rose, a star, a dagger (generic designs)
export const flashArt = (n) => (x, S) => { x.save(); x.translate(S / 2, S / 2); x.scale(S / 512, S / 512); x.lineWidth = 14; x.strokeStyle = '#1a1820'; x.lineJoin = x.lineCap = 'round';
  if (n % 3 === 0) { x.fillStyle = '#2a4a8a'; x.beginPath(); x.moveTo(-200, -30); x.quadraticCurveTo(-60, -120, 0, -20); x.quadraticCurveTo(60, -120, 200, -30); x.quadraticCurveTo(60, -40, 20, 40); x.lineTo(60, 160); x.lineTo(0, 90); x.lineTo(-60, 160); x.lineTo(-20, 40); x.quadraticCurveTo(-60, -40, -200, -30); x.closePath(); x.fill(); x.stroke(); }
  else if (n % 3 === 1) { x.fillStyle = '#b8282a'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; x.beginPath(); x.ellipse(70 * Math.cos(a), 70 * Math.sin(a) - 40, 90, 70, a, 0, TAU); x.fill(); x.stroke(); } x.fillStyle = '#3a7a3a'; x.beginPath(); x.ellipse(-120, 140, 80, 34, 0.5, 0, TAU); x.fill(); x.stroke(); }
  else { x.fillStyle = '#e4b030'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 90 : 210; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); x.fill(); x.stroke(); }
  x.restore(); };

// ============================================================ TATTOOS ON SKIN
// The person's skin maps are copied to 2048 canvases; each tattoo is drawn triangle by triangle into the UVs of the skin it lies on, through a
// cylinder unwrap round the bone (bind pose), so it bends with the limb like real ink. Hands can be painted as gloves.
export function skin(T, person, o = {}) { const RES = o.res ?? 2048, V = () => new T.Vector3(), maps = new Map(), meshes = [], specs = [];
  person.root.updateMatrixWorld(true);
  // a canvas copy of a mesh's skin map, made the first time something is painted on it (so untouched maps cost nothing)
  const ensure = (mm) => { if (mm.e) return mm.e; const m = mm.m, src = m.material.map; let e = maps.get(src);
    if (!e) { const c = document.createElement('canvas'); c.width = c.height = RES; const x = c.getContext('2d'); x.drawImage(src.image, 0, 0, RES, RES); const base = document.createElement('canvas'); base.width = base.height = RES;
      const tex = new T.CanvasTexture(c); tex.flipY = src.flipY; tex.colorSpace = src.colorSpace; tex.wrapS = src.wrapS; tex.wrapT = src.wrapT; tex.anisotropy = 8; e = { c, x, base, bx: base.getContext('2d'), tex, fresh: true }; maps.set(src, e); }
    for (const q of meshes) if (q.m.material.map === src || q.m.material.map === e.tex) { q.m.material.map = e.tex; q.m.material.needsUpdate = true; q.e = e; } return e; };
  person.root.traverse(m => { if (m.isSkinnedMesh && m.material && m.material.map && !/opacity/.test(m.material.name)) meshes.push({ m, e: null }); });
  const dom = (g, sk, v) => { let bw = -1, bb = 0; for (let i = 0; i < 4; i++) { const w = g.attributes.skinWeight.getComponent(v, i); if (w > bw) { bw = w; bb = g.attributes.skinIndex.getComponent(v, i); } } return sk.bones[bb].name; };
  // gloves: every triangle whose three corners belong to a hand or a finger
  if (o.gloves) for (const mm of meshes) { const m = mm.m, g = m.geometry, I = g.index.array, uv = g.attributes.uv, sk = m.skeleton; let e = null;
    for (let f = 0; f < I.length; f += 3) { const tri = [I[f], I[f + 1], I[f + 2]]; if (!tri.every(v => /Hand|Finger/.test(dom(g, sk, v)))) continue; if (!e) { e = ensure(mm); e.x.fillStyle = o.gloves; e.x.strokeStyle = o.gloves; e.x.lineWidth = 2.5 * RES / 1024; }
      e.x.beginPath(); tri.forEach((v, i) => e.x[i ? 'lineTo' : 'moveTo'](uv.getX(v) * RES, uv.getY(v) * RES)); e.x.closePath(); e.x.fill(); e.x.stroke(); } }
  const snapBase = () => { for (const e of maps.values()) if (e.fresh) { e.bx.drawImage(e.c, 0, 0); e.fresh = false; } }; snapBase();
  const affine = (L, U) => { // logo px -> uv px: [a, b, c, d, e, f] with u = a lx + c ly + e, v = b lx + d ly + f
    const [[x0, y0], [x1, y1], [x2, y2]] = L, det = x0 * (y1 - y2) - y0 * (x1 - x2) + (x1 * y2 - x2 * y1); if (Math.abs(det) < 1e-9) return null;
    const sol = (r0, r1, r2) => [(r0 * (y1 - y2) + r1 * (y2 - y0) + r2 * (y0 - y1)) / det, (r0 * (x2 - x1) + r1 * (x0 - x2) + r2 * (x1 - x0)) / det, (r0 * (x1 * y2 - x2 * y1) + r1 * (x2 * y0 - x0 * y2) + r2 * (x0 * y1 - x1 * y0)) / det];
    const [a, c, e] = sol(U[0][0], U[1][0], U[2][0]), [b, d, f] = sol(U[0][1], U[1][1], U[2][1]); return [a, b, c, d, e, f]; };
  const LS = 512, art = document.createElement('canvas'); art.width = art.height = LS; const ax = art.getContext('2d');
  function add(sp) { const s = { k: 1, fresh: 0, rot: 0, size: 0.075, at: 0.5, ...sp, tris: [], key: null }; const dir = V().fromArray(s.dir || [0, 0, 1]);
    for (const mm of meshes) { const m = mm.m, g = m.geometry, sk = m.skeleton, bi = sk.bones.findIndex(b => b.name === 'Bip01_' + s.bone); if (bi < 0) continue; const bone = sk.bones[bi];
      const child = sk.bones.find(b => b.parent === bone && (s.child ? b.name === 'Bip01_' + s.child : true)); if (!child) continue;
      const J0 = V().applyMatrix4(sk.boneInverses[bi].clone().invert()), J1 = V().applyMatrix4(sk.boneInverses[sk.bones.indexOf(child)].clone().invert()), len = J0.distanceTo(J1), ax_ = J1.clone().sub(J0).normalize();
      const d = dir.clone().addScaledVector(ax_, -dir.dot(ax_)).normalize(), sd = V().crossVectors(ax_, d), U = V().setFromMatrixScale(m.matrixWorld).x, cr = Math.cos(s.rot), sr = Math.sin(s.rot);
      const P = V(), uv = g.attributes.uv, I = g.index.array, re = s.match || new RegExp(s.bone.replace('Forearm', 'Fore'));
      const co = (v) => { P.fromBufferAttribute(g.attributes.position, v).applyMatrix4(m.bindMatrix).sub(J0); const al = P.dot(ax_), rx = P.dot(d), ry = P.dot(sd), r = Math.hypot(rx, ry), an = Math.atan2(ry, rx);
        const X = r * an * U / s.size, Y = (al - s.at * len) * U / s.size; return { X: X * cr - Y * sr, Y: X * sr + Y * cr, an, ok: re.test(dom(g, sk, v)) }; };
      for (let f = 0; f < I.length; f += 3) { const tri = [I[f], I[f + 1], I[f + 2]], C3 = tri.map(co); if (!C3.every(q => q.ok) || C3.some(q => Math.abs(q.an) > 1.9)) continue;
        if (C3.every(q => q.X > 0.62) || C3.every(q => q.X < -0.62) || C3.every(q => q.Y > 0.62) || C3.every(q => q.Y < -0.62)) continue;
        const L = C3.map(q => [(q.X + 0.5) * LS, (0.5 - q.Y) * LS]), UVp = tri.map(v => [uv.getX(v) * RES, uv.getY(v) * RES]), A_ = affine(L, UVp); if (!A_) continue; const e = ensure(mm); snapBase(); s.tris.push({ e, m, tri, L: C3.map(q => [q.X, q.Y]), UVp, A: A_ }); } }
    specs.push(s); const id = specs.length - 1; if (s.stat) paint(s, true); return id; }
  function paint(s, toBase) { ax.clearRect(0, 0, LS, LS); (s.art || logoArt)(ax, LS, s.k, s.fresh);
    for (const q of s.tris) { const x = toBase ? q.e.bx : q.e.x, [cx, cy] = [(q.UVp[0][0] + q.UVp[1][0] + q.UVp[2][0]) / 3, (q.UVp[0][1] + q.UVp[1][1] + q.UVp[2][1]) / 3];
      x.save(); x.beginPath(); q.UVp.forEach(([u, v], i) => { const dx = u - cx, dy = v - cy, l = Math.hypot(dx, dy) || 1; x[i ? 'lineTo' : 'moveTo'](u + dx / l * 1.2, v + dy / l * 1.2); }); x.closePath(); x.clip(); x.setTransform(...q.A); x.drawImage(art, 0, 0); x.restore(); }
    if (toBase) for (const e of new Set(s.tris.map(q => q.e))) { e.x.setTransform(1, 0, 0, 1, 0, 0); e.x.drawImage(e.base, 0, 0); e.tex.needsUpdate = true; } }
  function flush() { const key = specs.map(s => s.stat ? '' : `${s.k}|${s.fresh}`).join(','); if (key === flush.key) return; flush.key = key;
    for (const e of maps.values()) { e.x.setTransform(1, 0, 0, 1, 0, 0); e.x.drawImage(e.base, 0, 0); }
    for (const s of specs) if (!s.stat && s.k > 0) paint(s, false); for (const e of maps.values()) e.tex.needsUpdate = true; }
  const q = (v) => Math.round(clamp(v) * 48) / 48;
  // a world point on the skin at logo coords (X, Y): the triangle that holds it, skinned with the current pose
  const A1 = V(), A2 = V(), A3 = V();
  function at(id, X = 0, Y = 0) { const s = specs[id]; let best = null, bd = 1e9;
    for (const t of s.tris) { const [[x0, y0], [x1, y1], [x2, y2]] = t.L, den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (Math.abs(den) < 1e-9) continue; const l0 = ((y1 - y2) * (X - x2) + (x2 - x1) * (Y - y2)) / den, l1 = ((y2 - y0) * (X - x2) + (x0 - x2) * (Y - y2)) / den, l2 = 1 - l0 - l1, out = Math.max(0, -l0, -l1, -l2);
      if (out < bd) { bd = out; best = { t, l: [l0, l1, l2] }; } if (out === 0) break; }
    if (!best) return { p: person.head.getWorldPosition(V()), n: V().set(0, 0, 1) };
    const { t, l } = best; t.m.updateMatrixWorld(true); [A1, A2, A3].forEach((P, i) => t.m.getVertexPosition(t.tri[i], P).applyMatrix4(t.m.matrixWorld));
    const p = V().addScaledVector(A1, l[0]).addScaledVector(A2, l[1]).addScaledVector(A3, l[2]), n = V().crossVectors(A2.clone().sub(A1), A3.clone().sub(A1)).normalize();
    // outward: away from the bone
    const bone = t.m.skeleton.bones.find(b => b.name === 'Bip01_' + s.bone), bp = bone.getWorldPosition(V()); if (n.dot(p.clone().sub(bp)) < 0) n.negate(); return { p, n }; }
  return { add, set(id, k) { specs[id].k = q(k); }, fresh(id, f) { specs[id].fresh = Math.round(clamp(f) * 8) / 8; }, flush, at, centre: (id) => at(id, 0, 0), specs, maps }; }

// ============================================================ PIZZA, BOXES
const pizzaTex = (T) => cache(T, 'pizzaT', () => canvasTex(T, 512, 512, (x, w, h) => { const r = K.rng(77); x.fillStyle = '#d08a3a'; x.beginPath(); x.arc(256, 256, 254, 0, TAU); x.fill();
  const g = x.createRadialGradient(256, 256, 60, 256, 256, 228); g.addColorStop(0, '#ffd45a'); g.addColorStop(1, '#f0b43a'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 226, 0, TAU); x.fill();
  x.fillStyle = 'rgba(200,60,30,.35)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(256 + (r() - 0.5) * 380, 256 + (r() - 0.5) * 380, 6 + r() * 14, 0, TAU); x.fill(); }
  for (let i = 0; i < 14; i++) { const a = r() * TAU, d = r() * 175, px = 256 + d * Math.cos(a), py = 256 + d * Math.sin(a); x.fillStyle = '#b8261c'; x.beginPath(); x.arc(px, py, 22, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(px - 6, py - 6, 7, 0, TAU); x.fill(); }
  x.fillStyle = '#3a7a2a'; for (let i = 0; i < 18; i++) { x.save(); x.translate(256 + (r() - 0.5) * 340, 256 + (r() - 0.5) * 340); x.rotate(r() * TAU); x.beginPath(); x.ellipse(0, 0, 9, 4, 0, 0, TAU); x.fill(); x.restore(); }
  x.strokeStyle = 'rgba(120,60,20,.5)'; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 228, 0, TAU); x.stroke(); }));
export function pizza(T, o = {}) { const g = new T.Group(); g.name = 'pizza'; const R = (o.d ?? 0.34) / 2, k = makeKit(T, g);
  k.cyl(R, R * 0.98, 0.016, std(T, '#d08a3a', { roughness: 0.8 }), 0, 0.008, 0, { seg: 32 }); const top = new T.Mesh(new T.CircleGeometry(R * 0.995, 40), std(T, '#ffffff', { map: pizzaTex(T), roughness: 0.6 })); top.rotation.x = -PI / 2; top.position.y = 0.0165; top.receiveShadow = true; g.add(top);
  const rim = new T.Mesh(new T.TorusGeometry(R * 0.96, 0.011, 8, 40), std(T, '#c98236', { roughness: 0.8 })); rim.rotation.x = PI / 2; rim.position.y = 0.017; rim.castShadow = true; g.add(rim); mark(g, { noCheck: true }); g.userData.R = R; return g; }
const boxTex = (T, side) => cache(T, 'pboxT' + side, () => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = side === 'lid' ? '#f6f0e4' : '#e8dcc4'; x.fillRect(0, 0, w, h); const r = K.rng(side.length + 11);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '150,120,80' : '255,255,255'},${0.04 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); }
  if (side === 'lid') { x.strokeStyle = '#d8261c'; x.lineWidth = 16; x.strokeRect(20, 20, w - 40, h - 40); drawLogo(x, w / 2, h / 2 - 10, 170); txt(x, 'HOT & FRESH', 34, w / 2, h - 56, '#d8261c'); }
  else if (side === 'side') { x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h); txt(x, 'PIZZA ROCKET', 150, w / 2, h / 2, '#ffffff'); }
  else { x.fillStyle = '#d8c8a8'; x.fillRect(0, 0, w, h); } }));
const boxMats = (T) => cache(T, 'pboxM', () => { const m = (s) => new T.MeshStandardMaterial({ map: boxTex(T, s), roughness: 0.85 }); const l = m('lid'), sd = m('side'), b = m('bottom'); return [sd, sd, l, b, sd, sd]; });
export function pizzaBox(T, o = {}) { const g = new T.Group(); g.name = 'pizzaBox'; const W = 0.40, H = 0.05, D = 0.40, k = makeKit(T, g); g.userData.W = W; g.userData.H = H; g.userData.D = D;
  if (!o.open) { const m = new T.Mesh(cache(T, 'pboxG', () => new T.BoxGeometry(W, H, D)), boxMats(T)); m.position.y = H / 2; m.castShadow = m.receiveShadow = true; g.add(m); }
  else { const M = boxMats(T), th = 0.004, inM = std(T, '#d8c8a8', { roughness: 0.9 }); k.box(W, th, D, inM, 0, th / 2, 0, { r: 0 }); for (const s of [-1, 1]) { k.box(W, H, th, M[0], 0, H / 2, s * (D / 2 - th / 2), { r: 0 }); k.box(th, H, D - 2 * th, M[0], s * (W / 2 - th / 2), H / 2, 0, { r: 0 }); }
    const hinge = k.group(0, H, -D / 2); const lid = new T.Mesh(new T.BoxGeometry(W, th, D), [inM, inM, M[2], inM, inM, inM]); lid.position.set(0, th / 2, D / 2); lid.castShadow = true; hinge.add(lid);
    const pz = pizza(T, { d: 0.36 }); pz.position.y = th; g.add(pz); g.userData.pizza = pz; g.userData.lid = (kk) => { hinge.rotation.x = -1.83 * clamp(kk); }; g.userData.lid(o.lid ?? 1);
    const inner = new T.Mesh(new T.BoxGeometry(W - 0.01, H, D - 0.01), new T.MeshBasicMaterial({ visible: false })); inner.position.y = H / 2; mark(inner, { noCheck: true, noContact: true, noFit: true, noInk: true, noDepth: true }); g.add(inner); g.userData.inner = inner; }
  return g; }
export function boxStack(T, n = 12, o = {}) { const g = new T.Group(); g.name = 'pizzaStack'; const B = [], h = 0.051; for (let i = 0; i < n; i++) { const b = pizzaBox(T); b.position.y = i * h; b.rotation.y = (hash(i, n) - 0.5) * (o.wobble ?? 0.12); g.add(b); B.push(b); }
  g.userData.boxes = B; g.userData.show = (m) => { B.forEach((b, i) => { const f = m - i; b.visible = f > 0; b.position.y = i * h + (f > 0 && f < 1 ? 0.35 * (1 - f) * (1 - f) : 0); }); }; g.userData.top = (m) => Math.min(n, Math.ceil(m)) * h; g.userData.h = h; g.userData.show(n); return g; }

// ============================================================ THE TATTOO MACHINE
export function machine(T) { const g = new T.Group(); g.name = 'tattooMachine'; const k = makeKit(T, g), body = k.group(0, 0, 0, 0), blk = std(T, '#1c1c22', { roughness: 0.35, metalness: 0.4 }), steel = std(T, '#c8ccd4', { roughness: 0.25, metalness: 0.85 }), red = std(T, '#c8301e', { roughness: 0.4, metalness: 0.3 });
  k.cyl(0.0016, 0.004, 0.02, steel, 0, 0.01, 0, { p: body, seg: 10 }); k.cyl(0.0105, 0.009, 0.05, std(T, '#2a2a30', { roughness: 0.6 }), 0, 0.045, 0, { p: body, seg: 18 });
  for (let i = 0; i < 5; i++) k.cyl(0.0112, 0.0112, 0.003, blk, 0, 0.026 + i * 0.009, 0, { p: body, seg: 18, cast: false });
  k.cyl(0.0125, 0.0125, 0.06, red, 0, 0.1, 0, { p: body, seg: 20 }); k.cyl(0.0128, 0.0128, 0.008, steel, 0, 0.072, 0, { p: body, seg: 20 }); k.cyl(0.006, 0.006, 0.018, blk, 0, 0.139, 0, { p: body, seg: 12 });
  const cable = k.tube([[0, 0.146, 0], [0.01, 0.2, 0.02], [0.05, 0.25, 0.08], [0.12, 0.27, 0.2], [0.2, 0.22, 0.35]], 0.0028, std(T, '#202024', { roughness: 0.5 }), { p: body }); cable.userData.noContact = true;
  g.userData.body = body; g.userData.grip = new T.Vector3(0, 0.06, 0); g.userData.buzz = (t, a = 1) => { body.position.set(0.0007 * a * Math.sin(t * 331), 0.0014 * a * Math.sin(t * 517 + 1), 0.0007 * a * Math.cos(t * 413)); };
  mark(g, { noCheck: true }); return g; }

// ============================================================ THE PHONE AND ITS FEED (an invented plain page, not a real network)
const TONES = ['#e8b894', '#c89070', '#f0c8a8', '#a87050', '#dca884', '#f4d0b4'];
function tile(x, X, Y, S, i) { const r = K.rng(i * 7 + 3); x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); x.fillStyle = ['#7a8a9a', '#9a8a7a', '#6a7a6a', '#8a7a9a'][i % 4]; x.fillRect(X, Y, S, S);
  const kind = i % 3; x.fillStyle = TONES[i % TONES.length]; x.save(); x.translate(X + S / 2, Y + S / 2); x.rotate((r() - 0.5) * 0.8 + (kind === 1 ? PI / 2 : 0));
  if (kind === 2) { x.beginPath(); x.ellipse(0, S * 0.2, S * 0.45, S * 0.6, 0, 0, TAU); x.fill(); x.fillStyle = '#2a1a12'; x.beginPath(); x.ellipse(0, -S * 0.42, S * 0.42, S * 0.2, 0, 0, TAU); x.fill(); }
  else { x.beginPath(); x.roundRect(-S * 0.8, -S * 0.24, S * 1.6, S * 0.48, S * 0.24); x.fill(); }
  x.restore(); drawLogo(x, X + S / 2 + (r() - 0.5) * S * 0.08, Y + S / 2 + (kind === 2 ? S * 0.12 : 0), S * 0.17, { ink: true, k: 1 }); x.restore(); }
function feedDraw(x, w, h, st) { const S = w / 256; x.save(); x.scale(S, S); const W = 256, H = h / S;
  if (st.mode === 'camera' || st.mode === 'post') { x.fillStyle = '#101014'; x.fillRect(0, 0, W, H); const ph = { X: 10, Y: 60, w: 236, h: 300 };
    x.save(); x.beginPath(); x.rect(ph.X, ph.Y, ph.w, ph.h); x.clip(); x.fillStyle = '#6a6458'; x.fillRect(ph.X, ph.Y, ph.w, ph.h); x.fillStyle = TONES[0]; x.save(); x.translate(128, 210); x.rotate(-0.35); x.beginPath(); x.roundRect(-190, -62, 380, 124, 60); x.fill(); x.restore();
    drawLogo(x, 128, 210, 46, { ink: true, k: 1, fresh: 0.6 }); x.restore();
    if (st.mode === 'camera') { x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; for (const [a, b] of [[ph.X + 79, 0], [ph.X + 157, 0]]) { x.beginPath(); x.moveTo(a, ph.Y); x.lineTo(a, ph.Y + ph.h); x.stroke(); } x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 440, 30, 0, TAU); x.fill(); x.strokeStyle = '#101014'; x.lineWidth = 4; x.beginPath(); x.arc(128, 440, 24, 0, TAU); x.stroke(); }
    else { txt(x, st.up >= 1 ? 'POSTED!' : 'POSTING...', 26, 128, 400, st.up >= 1 ? '#5ee06a' : '#ffffff'); x.fillStyle = '#3a3a44'; x.beginPath(); x.roundRect(30, 430, 196, 14, 7); x.fill(); x.fillStyle = '#5ee06a'; x.beginPath(); x.roundRect(30, 430, 196 * clamp(st.up), 14, 7); x.fill(); if (st.up >= 1) txt(x, '#PIZZAROCKET', 22, 128, 476, '#8ad0ff'); }
    if (st.flash) { x.fillStyle = `rgba(255,255,255,${st.flash})`; x.fillRect(0, 0, W, H); } x.restore(); return; }
  x.fillStyle = '#f6f6f8'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, 112); drawLogo(x, 34, 40, 22); txt(x, 'pizzarocket', 22, 64, 34, INK, { align: 'left' }); txt(x, 'OFFICIAL PAGE', 13, 64, 56, '#8a8a94', { align: 'left' });
  const s = 1 + 0.3 * (st.ping || 0); x.save(); x.translate(128, 90); x.scale(s, s); txt(x, `${Math.round(st.count || 0)} TATTOO PHOTOS`, 19, 0, 0, (st.ping || 0) > 0.2 ? '#d8261c' : INK); x.restore();
  const T3 = 84, n = Math.max(0, Math.floor(st.n || 0)), sc = st.scroll || 0; x.save(); x.beginPath(); x.rect(0, 114, W, H - 114); x.clip();
  for (let i = 0; i < n; i++) { const c = i % 3, rr = Math.floor(i / 3), X = 2 + c * 84, Y = 116 + rr * 84 - sc; if (Y > H || Y < 30) continue; const isNew = i === n - 1 ? clamp(st.pop ?? 1) : 1, z = isNew < 1 ? 0.6 + 0.4 * isNew : 1;
    x.save(); x.translate(X + 40, Y + 40); x.scale(z, z); tile(x, -40, -40, T3 - 4, i); x.restore(); if (i % 2 === 0 && i < n - 1) { x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.roundRect(X + 4, Y + 58, 46, 18, 9); x.fill(); txt(x, '\u2665 ' + (40 + ((i * 37) % 300)), 11, X + 27, Y + 67, '#ffffff'); } }
  x.restore(); for (const [hx, hy, a] of (st.hearts || [])) { x.save(); x.globalAlpha = clamp(a); x.translate(hx, hy); x.scale(1 + 0.4 * (1 - a), 1 + 0.4 * (1 - a)); txt(x, '\u2665', 40, 0, 0, '#ff3b5c', { stroke: '#ffffff', lw: 5 }); x.restore(); }
  x.restore(); }
export function phone(T) { const g = new T.Group(); g.name = 'phone'; const k = makeKit(T, g); k.box(0.075, 0.155, 0.009, std(T, '#1a1c22', { roughness: 0.35, metalness: 0.3 }), 0, 0, 0, { r: 0.006 });
  k.cyl(0.006, 0.006, 0.004, std(T, '#0a0a0c', { roughness: 0.2 }), -0.022, 0.06, -0.0055, { rot: [PI / 2, 0, 0], seg: 12 });
  const tex = liveTex(T, 384, 792, (x, w, h, st) => feedDraw(x, w, h, st)); const sc = new T.Mesh(new T.PlaneGeometry(0.068, 0.142), basic(T, '#ffffff', { map: tex })); sc.position.z = 0.0047; mark(sc, { noInk: true, noTone: true }); g.add(sc);
  const r2 = (v, s = 60) => Math.round((v ?? 0) * s) / s;
  g.userData.set = (st) => tex.userData.draw({ mode: st.mode || 'feed', n: Math.floor(st.n ?? 0), scroll: Math.round(st.scroll ?? 0), count: Math.round(st.count ?? 0), ping: r2(st.ping, 10), flash: r2(st.flash, 10), up: r2(st.up, 30), pop: r2(st.pop ?? 1, 10), hearts: (st.hearts || []).map(([a, b, c]) => [Math.round(a), Math.round(b), r2(c, 12)]) });
  g.userData.set({}); g.userData.screen = sc; mark(g, { noCheck: true }); return g; }

// ============================================================ CALENDAR, PLANNER, POSTER
function calDraw(x, w, h, st) { x.fillStyle = '#fbf8f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h * 0.24); txt(x, st.head || 'DAY', h * 0.13, w / 2, h * 0.125, '#ffffff');
  const b = String(st.big ?? ''); txt(x, b, b.length > 3 ? h * 0.36 : h * 0.52, w / 2, h * 0.6, INK); if (st.sub) txt(x, st.sub, h * 0.07, w / 2, h * 0.91, '#6a6a74');
  x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }
export function calendar(T, o = {}) { const g = new T.Group(); g.name = 'calendar'; const k = makeKit(T, g), W = o.w ?? 0.5, H = W * 1.32;
  k.box(W + 0.04, H + 0.06, 0.012, std(T, '#3a3a42', { roughness: 0.6 }), 0, 0, -0.008, { r: 0.004 }); for (let i = 0; i < 9; i++) k.cyl(0.006, 0.006, 0.02, std(T, '#c8ccd4', { metalness: 0.8, roughness: 0.3 }), -W * 0.4 + i * W * 0.1, H / 2 + 0.005, 0.004, { rot: [0, 0, PI / 2], seg: 8, cast: false });
  const t0 = liveTex(T, 400, 528, calDraw), t1 = liveTex(T, 400, 528, calDraw); const base = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t0, roughness: 0.8 })); base.position.z = 0.0; g.add(base);
  for (let i = 1; i < 6; i++) { const e = new T.Mesh(new T.PlaneGeometry(W, 0.003), std(T, '#d8d4cc')); e.position.set(0, -H / 2 - 0.002 * i, 0.001); g.add(e); }
  const hinge = new T.Group(); hinge.position.set(0, H / 2, 0.003); g.add(hinge); const page = new T.Group(); hinge.add(page); const pf = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t1, roughness: 0.8 })); pf.position.y = -H / 2; const pb = new T.Mesh(new T.PlaneGeometry(W, H), std(T, '#ece6da', { roughness: 0.85 })); pb.position.set(0, -H / 2, -0.0005); pb.rotation.y = PI; page.add(pf, pb);
  const stT = canvasTex(T, 512, 256, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-0.18); x.strokeStyle = '#d8261c'; x.lineWidth = 18; x.beginPath(); x.roundRect(-230, -90, 460, 180, 26); x.stroke(); x.lineWidth = 6; x.beginPath(); x.roundRect(-206, -68, 412, 136, 16); x.stroke(); txt(x, 'STOP', 150, 0, 8, '#d8261c'); });
  const stamp = new T.Mesh(new T.PlaneGeometry(W * 1.15, W * 0.575), basic(T, '#ffffff', { map: stT, transparent: true, depthWrite: false, opacity: 0.92 })); stamp.position.z = 0.012; stamp.renderOrder = 4; mark(stamp, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(stamp);
  g.userData.set = (st) => { t0.userData.draw({ head: st.head, big: st.big, sub: st.sub || '' }); const f = clamp(st.flip ?? 0); page.visible = f > 0 && f < 1; if (page.visible) { t1.userData.draw({ head: st.head, big: st.prev, sub: st.sub || '' }); hinge.rotation.x = -PI * 0.92 * ease(0, 1, f); }
    const s = st.stamp ?? 0; stamp.visible = s > 0; stamp.scale.setScalar(s <= 0 ? 0.001 : s < 1 ? 2.2 - 1.2 * ease(0, 1, s) : 1); stamp.material.opacity = 0.92 * clamp(s * 2); };
  g.userData.set({ head: 'DAY', big: 1 }); g.userData.W = W; g.userData.H = H; mark(g, { noCheck: true }); return g; }
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
function planDraw(x, w, h, st) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); txt(x, '2018 PLANNER', 46, w / 2, 40, INK); const cw = (w - 40) / 12, top = 80, bh = h - top - 70;
  MONTHS.forEach((m, i) => { const X = 20 + i * cw; x.fillStyle = i % 2 ? '#f1f3f6' : '#e6eaf0'; x.fillRect(X, top, cw - 4, bh); txt(x, m, 22, X + cw / 2 - 2, top + 20, i === 8 || i === 9 ? '#d8261c' : '#4a4e5a'); x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 1; for (let d = 1; d < 6; d++) { x.beginPath(); x.moveTo(X, top + 40 + d * (bh - 40) / 6); x.lineTo(X + cw - 4, top + 40 + d * (bh - 40) / 6); x.stroke(); } });
  const k = clamp(st.k || 0), X0 = 20 + 8 * cw + 6, X1 = 20 + 10 * cw - 10, Y = top + bh * 0.55; if (k > 0) { x.strokeStyle = '#d8261c'; x.lineWidth = 22; x.beginPath(); x.moveTo(X0, Y); x.lineTo(lerp(X0, X1, k), Y); x.stroke(); x.fillStyle = '#d8261c'; if (k >= 1) { x.beginPath(); x.moveTo(X1 + 16, Y); x.lineTo(X1 - 14, Y - 22); x.lineTo(X1 - 14, Y + 22); x.closePath(); x.fill(); } }
  const L = clamp(st.label || 0); if (L > 0) { x.save(); x.globalAlpha = L; x.fillStyle = '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(w * 0.18, h - 62, w * 0.64, 52, 16); x.fill(); x.stroke(); txt(x, 'PLANNED: 2 MONTHS', 32, w / 2, h - 36, INK); x.restore(); } }
export function planner(T, o = {}) { const g = new T.Group(); g.name = 'planner'; const k = makeKit(T, g), W = o.w ?? 1.3, H = W * 0.62;
  k.box(W + 0.05, H + 0.05, 0.02, std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.6 }), 0, 0, -0.012, { r: 0.006 }); const t = liveTex(T, 1024, 640, planDraw); const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: t, roughness: 0.55 })); m.position.z = 0.0; g.add(m);
  const cw = (1024 - 40) / 12, X0 = 20 + 8 * cw + 6, X1 = 20 + 10 * cw - 10, Y = 80 + (640 - 150) * 0.55; g.userData.pen = (kk) => new T.Vector3((lerp(X0, X1, clamp(kk)) / 1024 - 0.5) * W, (0.5 - Y / 640) * H, 0.012);
  g.userData.set = (st) => t.userData.draw({ k: Math.round(clamp(st.k || 0) * 60) / 60, label: Math.round(clamp(st.label || 0) * 10) / 10 }); g.userData.set({}); g.userData.W = W; g.userData.H = H; mark(g, { noCheck: true }); return g; }
const posterTex = (T) => cache(T, 'posterT', () => canvasTex(T, 600, 850, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, 150); txt(x, 'NEW OFFER!', 84, w / 2, 78, '#ffffff');
  drawLogo(x, w / 2, 330, 150); txt(x, 'TATTOO', 110, w / 2, 560, INK); txt(x, '= 100 PIZZAS', 72, w / 2, 660, '#d8261c'); txt(x, 'A YEAR', 72, w / 2, 740, '#d8261c'); x.strokeStyle = INK; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); }));
export function poster(T) { const g = new T.Group(); g.name = 'poster'; const W = 0.6, H = 0.85, hinge = new T.Group(); hinge.position.y = H / 2; g.add(hinge);
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: posterTex(T), roughness: 0.6, side: T.DoubleSide })); m.position.y = -H / 2; hinge.add(m);
  const roll = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, W, 14), std(T, '#ffd23a', { roughness: 0.6 })); roll.rotation.z = PI / 2; g.add(roll);
  g.userData.roll = (k) => { const kk = Math.max(0.02, clamp(k)); hinge.scale.y = kk; roll.position.y = H / 2 - H * kk; roll.visible = kk < 0.98; }; g.userData.roll(1); g.userData.W = W; g.userData.H = H; mark(g, { noCheck: true }); return g; }

// ============================================================ shared set pieces
// a padded black tattoo chair: base, seat, reclined back, headrest, armrests; o.board: an arm board on the sitter's left (+x)
function tattooChair(T, k, x, z, o = {}) { const g = k.group(x, 0, z, o.ry || 0), pad = std(T, '#1e1e24', { roughness: 0.45 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }), SY = 0.56;
  k.cyl(0.26, 0.3, 0.06, steel, 0, 0.03, 0, { p: g, seg: 24 }); k.cyl(0.05, 0.05, 0.36, steel, 0, 0.24, 0, { p: g, seg: 14 }); k.box(0.56, 0.12, 0.52, pad, 0, SY - 0.06, 0.02, { p: g, r: 0.04, rot: [0.24, 0, 0] });   // tipped forward 14 deg so seated thighs (sloping to the knee) clear it
  const back = k.group(0, SY - 0.02, -0.24, 0, g); back.rotation.x = -0.32; k.box(0.54, 0.72, 0.12, pad, 0, 0.36, -0.03, { p: back, r: 0.045 }); k.box(0.3, 0.16, 0.1, pad, 0, 0.82, -0.02, { p: back, r: 0.04 });
  for (const s of [-1, 1]) { k.box(0.1, 0.06, 0.44, pad, s * 0.34, SY + 0.16, 0.02, { p: g, r: 0.025 }); k.box(0.04, 0.16, 0.04, steel, s * 0.34, SY + 0.06, 0.12, { p: g, r: 0.01 }); }
  if (o.leg) { k.box(0.44, 0.1, 0.4, pad, 0, SY - 0.06, 0.48, { p: g, r: 0.035 }); k.box(0.04, 0.4, 0.04, steel, 0, 0.25, 0.5, { p: g, r: 0.01 }); }
  if (o.board) { k.box(0.15, 0.04, 0.62, pad, 0.4, 0.93, 0.29, { p: g, r: 0.018 }); k.box(0.035, 0.36, 0.035, steel, 0.4, 0.74, 0.06, { p: g, r: 0.008 }); k.box(0.035, 0.035, 0.12, steel, 0.4, 0.57, 0.0, { p: g, r: 0.008 }); }
  return g; }
function stool(T, k, x, z, h = 0.5) { const g = k.group(x, 0, z), pad = std(T, '#1e1e24', { roughness: 0.45 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 });
  k.cyl(0.2, 0.2, 0.08, pad, 0, h - 0.04, 0, { p: g, seg: 20 }); k.cyl(0.025, 0.025, h - 0.1, steel, 0, (h - 0.08) / 2, 0, { p: g, seg: 10 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.box(0.26, 0.025, 0.03, steel, 0.12 * Math.cos(a), 0.05, 0.12 * Math.sin(a), { p: g, rot: [0, -a, 0], r: 0.005 }); } return g; }
// a flash sheet: a sheet of tattoo designs on paper
function flashTex(T, n) { return canvasTex(T, 300, 400, (x, w, h) => { x.fillStyle = '#f2ead8'; x.fillRect(0, 0, w, h); const r = K.rng(n * 13 + 5);
  for (let i = 0; i < 4; i++) { const cx = 75 + (i % 2) * 150, cy = 95 + Math.floor(i / 2) * 190, s = 110; x.save(); x.translate(cx - s / 2, cy - s / 2); if ((n + i) % 5 === 4) drawLogo(x, s / 2, s / 2, s * 0.45, { ink: true }); else flashArt(n + i + Math.floor(r() * 3))(x, s); x.restore(); }
  x.strokeStyle = 'rgba(80,60,40,.3)'; x.lineWidth = 4; x.strokeRect(4, 4, w - 8, h - 8); }); }
// a far onion-dome church (silhouette-ish, warm): drum, onion, small spire
function domeChurch(T, k, x, z, s = 1) { const g = k.group(x, 0, z), wall = std(T, '#efe2c8', { roughness: 0.9 }), gold = std(T, '#d8a83a', { roughness: 0.35, metalness: 0.6 }), blue = std(T, '#3a5a9a', { roughness: 0.5 });
  k.box(18 * s, 16 * s, 14 * s, wall, 0, 8 * s, 0, { p: g, r: 0, cast: false }); k.cyl(4 * s, 4 * s, 10 * s, wall, 0, 21 * s, 0, { p: g, seg: 20, cast: false });
  const on = (r, y, mat, xx = 0) => k.lathe([[0.001, 0], [r * 0.8, 0.05 * r], [r * 1.05, 0.45 * r], [r * 0.9, 0.9 * r], [r * 0.45, 1.35 * r], [r * 0.12, 1.7 * r], [0.001, 1.95 * r]], mat, xx, y, 0, { p: g, seg: 20, cast: false });
  on(4.6 * s, 26 * s, gold); k.cyl(0.25 * s, 0.25 * s, 5 * s, gold, 0, 37 * s, 0, { p: g, seg: 8, cast: false }); for (const sx of [-6, 6]) { k.cyl(1.8 * s, 1.8 * s, 5 * s, wall, sx * s, 18.5 * s, 0, { p: g, seg: 14, cast: false }); on(2.1 * s, 21 * s, blue, sx * s); }
  mark(g, { noContact: true, noCheck: true, noFit: true }); return g; }
function facadeTex(T, base, trim, o = {}) { return canvasTex(T, 1024, 1024, (x, w, h) => { const r = K.rng(o.seed ?? 3); x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.04})`; x.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
  x.fillStyle = trim; for (let y = 0; y < h; y += 256) { x.fillRect(0, y + 236, w, 20); } const cols = o.cols ?? 4, rows = 4, ww = w / cols;
  for (let c = 0; c < cols; c++) for (let rr = 0; rr < rows; rr++) { const X = c * ww + ww * 0.25, Y = rr * 256 + 60, WW = ww * 0.5, HH = 150; x.fillStyle = trim; x.fillRect(X - 10, Y - 26, WW + 20, HH + 40); x.fillStyle = '#4a5a6e'; x.fillRect(X, Y, WW, HH);
    const g = x.createLinearGradient(X, Y, X + WW, Y + HH); g.addColorStop(0, 'rgba(255,240,210,.55)'); g.addColorStop(0.5, 'rgba(120,150,190,.15)'); g.addColorStop(1, 'rgba(255,230,190,.35)'); x.fillStyle = g; x.fillRect(X, Y, WW, HH); x.fillStyle = trim; x.fillRect(X + WW / 2 - 4, Y, 8, HH); x.fillRect(X, Y + HH * 0.35, WW, 7);
    x.beginPath(); x.moveTo(X - 16, Y - 26); x.lineTo(X + WW / 2, Y - 56); x.lineTo(X + WW + 16, Y - 26); x.closePath(); x.fill(); } }); }

// ============================================================ THE TATTOO STUDIO
export async function studio(T, A) { const g = new T.Group(); g.name = 'studio77'; const k = makeKit(T, g), X0 = -3.6, X1 = 3.6, Z0 = -3, Z1 = 3, HH = 2.8, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#3a3638', 81, { tiles: 6, grout: 'rgba(0,0,0,.35)' }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.25 }); F.map.repeat.set(3, 3); F.normalMap.repeat.set(3, 3);
  const wallM = std(T, '#b8a898', { roughness: 0.9 }), brick = std(T, '#9a5a44', { roughness: 0.92 }), dark = std(T, '#222228', { roughness: 0.5 }), wood = std(T, '#7a5232', { roughness: 0.6 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }), white = std(T, '#f2f0ea', { roughness: 0.6 }), teal = std(T, '#2a6a6a', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0, floorM, 0, -0.05, 0, { r: 0, cast: false }); k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#2a2a2e', { roughness: 0.9 }), 0, HH + 0.05, 0, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.2, brick, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(0.2, HH, Z1 - Z0, wallM, X1 + 0.1, HH / 2, 0, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z1 + 0.1, { r: 0, cast: false });
  // brick courses painted on the back wall
  { const bt = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#8a4a36'; x.fillRect(0, 0, w, h); const r = K.rng(9); for (let y = 0; y < h; y += 32) for (let xx = (y / 32) % 2 ? -32 : 0; xx < w; xx += 64) { x.fillStyle = `hsl(${12 + r() * 10},${40 + r() * 15}%,${30 + r() * 12}%)`; x.fillRect(xx + 3, y + 3, 58, 26); } });
    bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(3.5, 1.4); brick.map = bt; brick.color.set('#ffffff'); }
  // the -x wall with a window onto the street
  { const wz0 = -1.1, wz1 = 1.1, y0 = 0.9, y1 = 2.2; k.box(0.2, HH, wz0 - Z0, wallM, X0 - 0.1, HH / 2, (Z0 + wz0) / 2, { r: 0, cast: false }); k.box(0.2, HH, Z1 - wz1, wallM, X0 - 0.1, HH / 2, (Z1 + wz1) / 2, { r: 0, cast: false });
    k.box(0.2, y0, wz1 - wz0, wallM, X0 - 0.1, y0 / 2, 0, { r: 0, cast: false }); k.box(0.2, HH - y1, wz1 - wz0, wallM, X0 - 0.1, (HH + y1) / 2, 0, { r: 0, cast: false });
    for (const z of [wz0, 0, wz1]) k.box(0.1, y1 - y0, 0.06, dark, X0, (y0 + y1) / 2, z, { r: 0, cast: false }); for (const y of [y0, y1]) k.box(0.12, 0.06, wz1 - wz0, dark, X0, y, 0, { r: 0, cast: false });
    const VT = canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ab8dc'); gr.addColorStop(0.6, '#f4dcb0'); gr.addColorStop(1, '#e8d0a8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(4);
      for (let i = 0; i < 8; i++) { const bx = i * 140 - 30, bh = 200 + r() * 120; x.fillStyle = ['#f0d48a', '#e8c0a8', '#cfd8b8', '#f2e6c8'][i % 4]; x.fillRect(bx, h * 0.85 - bh, 130, bh); x.fillStyle = 'rgba(70,90,120,.5)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) x.fillRect(bx + 14 + a * 40, h * 0.85 - bh + 20 + b * 46, 22, 30); }
      for (let i = 0; i < 10; i++) { x.fillStyle = ['#7a9a4a', '#a8a84a', '#8aa050'][i % 3]; x.beginPath(); x.arc(r() * w, h * 0.7 + r() * 40, 40 + r() * 40, 0, TAU); x.fill(); } x.fillStyle = '#8a8a88'; x.fillRect(0, h * 0.86, w, h * 0.14); });
    const view = new T.Mesh(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 3, 1.6, 0); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view); g.userData.view = view; }
  // a skirting rail and lamps; a mirror; a reception counter by the door
  k.box(X1 - X0, 0.12, 0.03, dark, 0, 0.06, Z0 + 0.015, { r: 0, cast: false }); for (const x of [-2, 0.5, 2.5]) for (const z of [-1.6, 1.2]) lampPanel(T, k, x, HH - 0.07, z, 0.9, 0.35);
  { const m = k.box(0.04, 1.4, 0.7, std(T, '#d8e2ea', { roughness: 0.05, metalness: 0.9 }), X1 - 0.02, 1.4, -1.4, { r: 0.01, cast: false }); m.userData.noContact = true; k.box(0.05, 1.5, 0.8, wood, X1 - 0.005, 1.4, -1.4, { r: 0.01, cast: false }); }
  k.box(1.4, 1.0, 0.5, wood, 2.4, 0.5, 2.3, { r: 0.02 }); k.box(1.46, 0.04, 0.56, dark, 2.4, 1.02, 2.3, { r: 0.008 });
  // flash sheets: three rows on the back wall, and a framed PIZZA ROCKET flash
  const sheets = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c, m = plane(k, T, 0.36, 0.48, printed(T, flashTex(T, n), { rough: 0.8 }), -3.0 + c * 0.47, 1.95 - r * 0.56, Z0 + 0.012 + 0.001 * (n % 3), 0, { rx: 0 }); m.rotation.z = (hash(n, 4) - 0.5) * 0.06; sheets.push(m); }
  { const fr = k.group(0.75, 1.7, Z0 + 0.03); k.box(0.62, 0.62, 0.03, wood, 0, 0, 0, { p: fr, r: 0.008 }); plane(k, T, 0.52, 0.52, printed(T, logoTex(T), { rough: 0.6 }), 0, 0, 0.017, 0, { p: fr }); }
  { const sg = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#16161c'; x.fillRect(0, 0, w, h); txt(x, 'TATTOO', 104, w / 2, h / 2 + 4, '#ff5a8a', { stroke: '#ffd0e0', lw: 4 }); }); const m = plane(k, T, 1.2, 0.375, basic(T, '#ffffff', { map: sg }), -1.35, 2.48, Z0 + 0.02); ghost(m); }
  // chair A (the hero's), chair B with a leg rest, stools, a trolley with ink caps and a lamp
  const chairA = tattooChair(T, k, 0, -1.0, { board: true }), chairB = tattooChair(T, k, -1.05, -0.9, {});
  const stools = [stool(T, k, 1.3, -0.95), stool(T, k, -1.1, -2.1, 0.46), stool(T, k, -1.66, -0.82)];
  { const tr = k.group(1.4, 0, -1.75); for (const y of [0.3, 0.72]) k.box(0.46, 0.025, 0.36, steel, 0, y, 0, { p: tr, r: 0.006 }); for (const sx of [-0.21, 0.21]) for (const sz of [-0.16, 0.16]) k.cyl(0.01, 0.01, 0.72, steel, sx, 0.36, sz, { p: tr, seg: 8 });
    const cols = ['#141018', '#d8261c', '#ffc62a', '#ff8a1c', '#3a7a3a', '#2a4a8a']; cols.forEach((c, i) => { k.cyl(0.012, 0.01, 0.016, std(T, c, { roughness: 0.3 }), -0.15 + i * 0.05, 0.742, 0.08, { p: tr, seg: 10 }); });
    k.box(0.12, 0.05, 0.12, white, 0.12, 0.76, -0.06, { p: tr, r: 0.01 }); k.cyl(0.03, 0.03, 0.18, std(T, '#e8eef4', { roughness: 0.2, transparent: true, opacity: 0.7 }), -0.12, 0.82, -0.08, { p: tr, seg: 12 }); }
  const lamp = k.group(0.78, 0, -1.62, -1.42); { const base = std(T, '#2a2a30', { roughness: 0.4 }); k.cyl(0.2, 0.22, 0.04, base, 0, 0.02, 0, { p: lamp, seg: 20 }); k.cyl(0.018, 0.018, 1.5, steel, 0, 0.77, 0, { p: lamp, seg: 10 });
    k.tube([[0, 1.5, 0], [0.25, 1.75, 0.15], [0.62, 1.68, 0.3], [0.8, 1.5, 0.4]], 0.014, steel, { p: lamp }); const head = k.group(0.8, 1.48, 0.4, 0, lamp); k.cyl(0.13, 0.08, 0.1, base, 0, 0, 0, { p: head, seg: 20 }); const glow = k.cyl(0.11, 0.11, 0.004, basic(T, '#fff6e2'), 0, -0.052, 0, { p: head, seg: 20, cast: false }); ghost(glow); }
  // plants, a sofa for waiting, a speaker, a framed certificate
  await put(T, A, g, 'potted_plant', -3.1, 0, -2.5); await put(T, A, g, 'potted_plant', 3.1, 0, 0.9); await put(T, A, g, 'sofa', -2.3, 0, 2.45, PI);
  k.box(0.2, 0.32, 0.18, dark, 3.3, 2.2, -2.85, { r: 0.02 }); k.cyl(0.06, 0.06, 0.01, std(T, '#4a4a52'), 3.3, 2.24, -2.755, { rot: [PI / 2, 0, 0], seg: 14, cast: false });
  const cal = calendar(T, { w: 0.42 }); cal.position.set(1.65, 1.62, Z0 + 0.03); g.add(cal);
  const marks = { chairA: V(0, 0, -1.0), chairB: V(-1.05, 0, -0.9), seatY: 0.56, board: [V(0.4, 0.95, -1.0), V(0.4, 0.95, -0.39)], boardY: 0.95, stool: V(1.3, 0, -0.95), stool2: V(-1.1, 0, -2.1), stool3: V(-1.66, 0, -0.82), stoolY: 0.5, trolley: V(1.4, 0, -1.75), calendar: V(1.65, 1.62, Z0 + 0.03), door: V(2.6, 0, 3), lamp: V(0.5, 1.48, -0.77) };
  return done(g, { kind: 'studio77', indoors: true, bg: new T.Color('#141216'), calendar: cal, lamp, chairA, chairB, stools, update: () => {}, marks, floorY: 0, classes: { wall: [wallM, brick], wood: [wood], paint: [dark, white, teal], metal: [steel] }, mirror: [floorM] }); }

// ============================================================ THE STREET (late summer, a Russian city: invented shops only)
export async function street(T, A) { const g = new T.Group(); g.name = 'street77'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z);
  const pave = floorTex(T, '#b8b2a8', 91, { tiles: 3 }), paveM = std(T, '#ffffff', { map: pave.map, normalMap: pave.normalMap, roughness: 0.85 }); pave.map.repeat.set(40, 3); pave.normalMap.repeat.set(40, 3);
  const asph = floorTex(T, '#4c4c50', 92, { tiles: 1, grout: 'rgba(0,0,0,0)' }), asphM = std(T, '#ffffff', { map: asph.map, normalMap: asph.normalMap, roughness: 0.9 }); asph.map.repeat.set(30, 3); asph.normalMap.repeat.set(30, 3);
  const conc = std(T, '#a8a49c', { roughness: 0.9 }), white = std(T, '#f6f2e8', { roughness: 0.6 }), dark = std(T, '#26282e', { roughness: 0.5 }), red = std(T, '#d8261c', { roughness: 0.5 }), wood = std(T, '#6a4426', { roughness: 0.6 }), green = std(T, '#2e5a3e', { roughness: 0.6 });
  k.box(240, 0.12, 4.0, paveM, -40, -0.06, 2.0, { r: 0, cast: false }); k.box(240, 0.14, 0.2, conc, -40, 0.03, 4.05, { r: 0, cast: false }); k.box(240, 0.02, 8, asphM, -40, -0.04, 8.1, { r: 0, cast: false }); k.box(240, 0.12, 3.0, paveM, -40, 0.0, 13.6, { r: 0, cast: false });
  for (let x = -150; x < 70; x += 5) { const m = k.box(2.4, 0.004, 0.14, white, x, -0.025, 8.1, { r: 0, cast: false }); m.userData.noContact = true; }
  // the near row: classical pastel facades (yellow, pale green, salmon) with white trim, three storeys, shops on the ground floor
  const blocks = [[-30, -18, '#e8c070', '#f4ecdc', 1], [-18, -11.6, '#d89c84', '#f4ecdc', 2], [-11.6, -5, '#e6cc90', '#f6f0e4', 3], [-5, 2, '#a8c098', '#f4ecdc', 4], [2, 7, '#e8c070', '#f6f0e4', 5], [7, 16, '#d0a8bc', '#f4ecdc', 6], [16, 30, '#e6cc90', '#f4ecdc', 7]];
  const facM = {}; for (const [x0, x1, base, trim, seed] of blocks) { const w = x1 - x0, ft = facadeTex(T, base, trim, { seed, cols: 4 }); ft.wrapS = T.RepeatWrapping; ft.repeat.set(w / 6, 1); const m = std(T, '#ffffff', { map: ft, roughness: 0.85 }); facM[seed] = m;
    k.box(w, 9, 6, m, (x0 + x1) / 2, 3.2 + 4.5, -3, { r: 0, cast: false }); k.box(w + 0.1, 0.35, 0.5, white, (x0 + x1) / 2, 12.0, 0.1, { r: 0.02, cast: false }); if (seed === 3) holedWall(T, k, x0, x1, -0.15, 3.2, 0.3, std(T, base, { roughness: 0.85 }), [[-10.2, -6.0, 0.7, 2.6], [-11.4, -10.45, 0.02, 2.2]]); else k.box(w, 3.2, 0.3, std(T, base, { roughness: 0.85 }), (x0 + x1) / 2, 1.6, -0.15, { r: 0, cast: false });
    k.box(w + 0.06, 0.18, 0.36, white, (x0 + x1) / 2, 3.25, 0.05, { r: 0.01, cast: false }); for (let x = x0 + 0.3; x < x1; x += 2.0) k.box(0.3, 3.2, 0.1, white, x, 1.6, 0.03, { r: 0.01, cast: false }); }
  // the PIZZA ROCKET shop: red awning, logo sign, big window with the poster spot inside, a door
  { const x0 = -10.2, x1 = -6.0, y0 = 0.7, y1 = 2.6, DZ = -3.2;
    // a shallow shop room behind the glass: floor, back wall with the counter and oven painted on, side walls, ceiling lights
    const inT = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#f2e6cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.fillRect(0, h * 0.58, w, h * 0.42); for (let i = 0; i < 3; i++) drawLogo(x, 200 + i * 300, h * 0.79, 60); x.fillStyle = '#8a3a2a'; x.fillRect(40, h * 0.18, 220, h * 0.36); x.fillStyle = '#ff8a3a'; x.fillRect(90, h * 0.32, 120, h * 0.1);
      x.fillStyle = '#1e1e22'; x.fillRect(380, h * 0.1, 360, h * 0.3); txt(x, 'MENU', 44, 560, h * 0.17, '#ffd23a'); for (let i = 0; i < 4; i++) x.fillRect(400, h * 0.22 + i * 14, 1, 1); for (let i = 0; i < 6; i++) { x.fillStyle = '#e8dcc4'; x.fillRect(800, h * 0.5 - i * 14, 170, 12); } });
    const roomM = std(T, '#f2e6cc', { roughness: 0.85 }); k.box(x1 - x0 + 0.6, 0.04, -DZ, std(T, '#d8cdb8', { roughness: 0.6 }), (x0 + x1) / 2, 0.0, DZ / 2, { r: 0, cast: false }); k.box(x1 - x0 + 0.6, 0.04, -DZ, roomM, (x0 + x1) / 2, 3.1, DZ / 2, { r: 0, cast: false });
    plane(k, T, x1 - x0 + 0.6, 3.1, std(T, '#ffffff', { map: inT, roughness: 0.8 }), (x0 + x1) / 2, 1.55, DZ + 0.01); for (const x of [x0 - 0.3, x1 + 0.3]) k.box(0.05, 3.1, -DZ, roomM, x, 1.55, DZ / 2, { r: 0, cast: false });
    for (const x of [-9.2, -7.0]) lampPanel(T, k, x, 3.05, -1.6, 0.8, 0.3);
    const gl = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), glassM(T, 0.16)); gl.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.02); ghost(gl); g.add(gl); g.userData.window = gl;
    for (const x of [x0, x1, (x0 + x1) / 2]) k.box(0.08, y1 - y0, 0.12, red, x, (y0 + y1) / 2, 0.0, { r: 0.006, cast: false }); k.box(x1 - x0 + 0.1, 0.1, 0.14, red, (x0 + x1) / 2, y0, 0.02, { r: 0.006, cast: false }); k.box(x1 - x0 + 0.1, 0.1, 0.14, red, (x0 + x1) / 2, y1, 0.02, { r: 0.006, cast: false });
    k.box(0.95, 2.2, 0.06, red, -10.92, 1.1, -0.05, { r: 0.01, cast: false }); k.box(0.65, 1.4, 0.02, std(T, '#1a2228', { roughness: 0.1 }), -10.92, 1.3, -0.01, { r: 0, cast: false });
    const sg = canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h); drawLogo(x, 110, h / 2, 88); txt(x, 'PIZZA ROCKET', 120, 590, h / 2 + 6, '#ffffff'); }); plane(k, T, 5.0, 0.98, printed(T, sg, { rough: 0.5 }), -8.4, 2.95, 0.12);
    // the awning: red and white stripes
    const aw = canvasTex(T, 512, 128, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d8261c'; x.fillRect(i * 32, 0, 32, h); } }); const awm = std(T, '#ffffff', { map: aw, roughness: 0.8, side: T.DoubleSide }); const a = k.mesh(new T.PlaneGeometry(5.6, 1.1), awm, -8.4, 2.45, 0.55, { rot: [-1.0, 0, 0], cast: true, ink: 'none' }); a.userData.noContact = true; }
  // the TATTOO studio: dark front, glass door (the queue starts here), neon word sign
  { k.box(5.0, 2.9, 0.06, std(T, '#1c1c22', { roughness: 0.4 }), 4.5, 1.45, 0.03, { r: 0, cast: false }); k.box(1.1, 2.2, 0.04, std(T, '#2a3a44', { roughness: 0.1, metalness: 0.4 }), 4.6, 1.1, 0.08, { r: 0, cast: false }); for (const x of [4.05, 5.15]) k.box(0.06, 2.2, 0.08, steel(T), x, 1.1, 0.09, { r: 0, cast: false });
    for (const x of [2.9, 6.3]) { k.box(1.5, 1.6, 0.03, std(T, '#24303a', { roughness: 0.1, metalness: 0.4 }), x, 1.45, 0.075, { r: 0, cast: false }); }
    const sg = canvasTex(T, 1024, 220, (x, w, h) => { x.fillStyle = '#16161c'; x.fillRect(0, 0, w, h); txt(x, 'TATTOO', 150, w / 2, h / 2 + 8, '#ff5a8a', { stroke: '#ffd0e0', lw: 5 }); }); const m = plane(k, T, 3.2, 0.7, basic(T, '#ffffff', { map: sg }), 4.5, 2.95, 0.1); m.userData.noContact = true;
    plane(k, T, 0.9, 1.2, printed(T, flashTex(T, 3), { rough: 0.8 }), 2.9, 1.5, 0.095); plane(k, T, 0.9, 1.2, printed(T, flashTex(T, 9), { rough: 0.8 }), 6.3, 1.5, 0.095); }
  // the far row across the road and the street running away to -x, with the onion dome above the roofs
  for (const [x0, x1, base, trim, seed] of [[-40, -22, '#e8c8a0', '#fbf4e4', 11], [-22, -6, '#d8e4d0', '#ffffff', 12], [-6, 10, '#f0d0b8', '#fbf4e4', 13], [10, 30, '#f2e2b8', '#ffffff', 14]]) { const w = x1 - x0, ft = facadeTex(T, base, trim, { seed, cols: 4 }); ft.wrapS = T.RepeatWrapping; ft.repeat.set(w / 6, 1);
    k.box(w, 12, 6, std(T, '#ffffff', { map: ft, roughness: 0.85 }), (x0 + x1) / 2, 6, 18.2, { r: 0, cast: false, rot: [0, PI, 0] }); k.box(w + 0.1, 0.35, 0.5, white, (x0 + x1) / 2, 12.0, 15.1, { r: 0.02, cast: false }); }
  for (let i = 0; i < 8; i++) { const x = -48 - i * 13, base = ['#f0d48a', '#e8bca4', '#cfdcc0', '#f2e2b8'][i % 4], ft = facadeTex(T, base, '#fbf4e4', { seed: 20 + i }); ft.wrapS = T.RepeatWrapping; ft.repeat.set(2, 1); const m = std(T, '#ffffff', { map: ft, roughness: 0.85 });
    k.box(12.6, 12, 6, m, x, 6, -3, { r: 0, cast: false }); k.box(12.6, 12, 6, m, x, 6, 18.2, { r: 0, cast: false }); }
  domeChurch(T, k, -165, 9, 1.25);
  // street life: lamps, trees with the first yellow leaves, benches, a bin
  const leaves = ['#6a8a3a', '#8a9a3a', '#b8a43a', '#7a9440']; const tree = (x, z, s) => { k.cyl(0.13 * s, 0.18 * s, 2.6 * s, std(T, '#5a4030'), x, 1.3 * s, z, { seg: 10 }); for (let i = 0; i < 6; i++) k.sph((0.9 + 0.25 * Math.sin(i * 3)) * s, std(T, leaves[(i + Math.round(x)) % 4], { roughness: 0.95 }), x + 0.65 * s * Math.cos(i * 1.2), (2.9 + 0.45 * Math.sin(i * 2)) * s, z + 0.55 * s * Math.sin(i * 1.2)); };
  for (let x = -60; x < 40; x += 9) { tree(x + 3.5, 3.55, 1.1); } for (let x = -60; x < 40; x += 11) await put(T, A, g, 'street_lamp_old', x, 0, 3.7);
  await put(T, A, g, 'park_bench', -2.5, 0, 3.4, PI); await put(T, A, g, 'litter_bin', 0.2, 0, 3.6); await put(T, A, g, 'park_bench', -14.5, 0, 3.4, PI);
  const marks = { door: V(4.6, 0, 0.1), poster: V(-7.3, 1.75, -0.08), shopIn: V(-7.3, 0, -0.75), shopWindow: [V(-10.2, 0.7, 0), V(-6.0, 2.6, 0)], queue: [...Array(10)].map((_, i) => V(4.0 - i * 0.78, 0, 1.15 + 0.08 * Math.sin(i * 1.7))), lane: [2.6, 3.2], shopDoor: V(-10.9, 0, 0) };
  return done(g, { kind: 'street77', indoors: false, update: () => {}, marks, floorY: 0, classes: { wall: Object.values(facM), stone: [paveM, conc], grit: [asphM], paint: [white, dark, red, green], wood: [wood] }, mirror: [] }); }
const steel = (T) => cache(T, 'steelM', () => std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }));

// ============================================================ THE PIZZERIA
export async function pizzeria(T, A) { const g = new T.Group(); g.name = 'pizzeria77'; const k = makeKit(T, g), X0 = -4, X1 = 4, Z0 = -3, Z1 = 3, HH = 3.0, V = (x, y, z) => new T.Vector3(x, y, z);
  const F = floorTex(T, '#e8e2d4', 101, { tiles: 8, grout: 'rgba(40,30,20,.3)' }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.28 }); F.map.repeat.set(2, 1.5); F.normalMap.repeat.set(2, 1.5);
  // black and white check painted over the tiles
  { const ct = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#2a2a2e' : '#f2eee4'; x.fillRect(i * 64, j * 64, 64, 64); } }); ct.wrapS = ct.wrapT = T.RepeatWrapping; ct.repeat.set(4, 3); floorM.map = ct; }
  const wallM = std(T, '#f2e6cc', { roughness: 0.85 }), tileM = std(T, '#ffffff', { roughness: 0.4 }), red = std(T, '#d8261c', { roughness: 0.5 }), wood = std(T, '#8a5a34', { roughness: 0.55 }), dark = std(T, '#26282e', { roughness: 0.5 }), steelM = steel(T), brick = std(T, '#a8583e', { roughness: 0.92 }), white = std(T, '#f6f2ea', { roughness: 0.6 });
  { const tt = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,120,130,.35)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); } }); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(4, 0.7); tileM.map = tt; }
  k.box(X1 - X0, 0.1, Z1 - Z0, floorM, 0, -0.05, 0, { r: 0, cast: false }); k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#f0ece4', { roughness: 0.9 }), 0, HH + 0.05, 0, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(X1 - X0, 1.2, 0.02, tileM, 0, 0.6, Z0 + 0.01, { r: 0, cast: false }); k.box(X1 - X0, 0.08, 0.04, red, 0, 1.22, Z0 + 0.02, { r: 0, cast: false });
  for (const x of [X0 - 0.1, X1 + 0.1]) k.box(0.2, HH, Z1 - Z0, wallM, x, HH / 2, 0, { r: 0, cast: false });
  holedWall(T, k, X0, X1, Z1, HH, 0.2, wallM, [[-3.7, -1.1, 0.7, 2.5], [0.9, 3.5, 0.7, 2.5]], { frame: red });
  { const VT = canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#94b4dc'); gr.addColorStop(0.65, '#f2d4a4'); gr.addColorStop(1, '#e8d0a8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(12);
      for (let i = 0; i < 9; i++) { const bx = i * 120 - 20, bh = 220 + r() * 120; x.fillStyle = ['#e8c8a0', '#d8e4d0', '#f0d0b8', '#f2e2b8'][i % 4]; x.fillRect(bx, h * 0.82 - bh, 112, bh); x.fillStyle = 'rgba(70,90,120,.5)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) x.fillRect(bx + 12 + a * 34, h * 0.82 - bh + 18 + b * 50, 20, 30); }
      for (let i = 0; i < 12; i++) { x.fillStyle = ['#7a9a4a', '#a8a84a', '#8aa050'][i % 3]; x.beginPath(); x.arc(r() * w, h * 0.72 + r() * 30, 34 + r() * 40, 0, TAU); x.fill(); } x.fillStyle = '#8a8a88'; x.fillRect(0, h * 0.84, w, h * 0.16); });
    const view = new T.Mesh(new T.PlaneGeometry(20, 8), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI; view.position.set(0, 2.4, Z1 + 3); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view); g.userData.view = view; }
  for (const x of [-2.5, 0, 2.5]) for (const z of [-1.6, 1.4]) lampPanel(T, k, x, HH - 0.07, z, 1.0, 0.4);
  // the brick oven with its fire, a menu board, the logo on the wall
  const fire = []; { const ov = k.group(-2.75, 0, Z0 + 0.45); k.box(1.5, 1.0, 0.9, brick, 0, 0.5, 0, { p: ov, r: 0.02 }); k.lathe([[0.75, 0], [0.72, 0.3], [0.55, 0.62], [0.25, 0.82], [0.001, 0.86]], brick, 0, 1.0, 0, { p: ov, seg: 24 });
    k.box(0.36, 1.2, 0.36, brick, 0.1, 2.3, -0.1, { p: ov, r: 0.01, cast: false }); const mouth = k.box(0.62, 0.38, 0.06, dark, 0, 1.22, 0.44, { p: ov, r: 0.04 }); void mouth;
    for (let i = 0; i < 5; i++) { const f = k.sph(0.06 + 0.02 * (i % 2), basic(T, i % 2 ? '#ffb43a' : '#ff6a1c', { transparent: true, opacity: 0.9 }), -0.18 + i * 0.09, 1.12, 0.38, { p: ov }); ghost(f); fire.push(f); } }
  { const mt = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#1e1e22'; x.fillRect(0, 0, w, h); txt(x, 'MENU', 70, w / 2, 60, '#ffd23a'); const items = ['MARGHERITA', 'PEPPERONI', 'FOUR CHEESE', 'MUSHROOM', 'HAWAIIAN', 'ROCKET SPECIAL']; items.forEach((s, i) => { txt(x, s, 40, 60, 140 + i * 58, '#f6f2ea', { align: 'left' }); txt(x, '\u2605', 40, w - 70, 140 + i * 58, '#d8261c'); }); x.strokeStyle = '#ffd23a'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); });
    plane(k, T, 1.6, 0.8, std(T, '#ffffff', { map: mt, roughness: 0.6 }), -0.7, 2.25, Z0 + 0.02); plane(k, T, 0.6, 0.6, printed(T, logoTex(T)), 3.45, 2.3, Z0 + 0.02); }
  // the counter (customer side +z), a till, a pizza shelf behind, the box stack spot
  const CX = -0.5, CW = 4.2, TOPY = 1.0; k.box(CW, TOPY - 0.04, 0.6, red, CX, (TOPY - 0.04) / 2, -0.6, { r: 0.012 }); k.box(CW + 0.06, 0.04, 0.66, wood, CX, TOPY - 0.02, -0.6, { r: 0.008 });
  { const ct = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) drawLogo(x, 170 + i * 340, h / 2, 96); }); plane(k, T, CW * 0.8, CW * 0.2, printed(T, ct, { rough: 0.5 }), CX, 0.5, -0.295); }
  await put(T, A, g, 'cash_register', -1.9, TOPY, -0.62, 0); k.box(3.6, 0.04, 0.5, steelM, -0.4, 1.5, Z0 + 0.35, { r: 0.006 }); for (let i = 0; i < 6; i++) { const b = pizzaBox(T); b.position.set(0.2 + (i % 3) * 0.42, 1.52 + Math.floor(i / 3) * 0.052, Z0 + 0.35); g.add(b); }
  for (let i = 0; i < 4; i++) { const b = pizzaBox(T); b.position.set(-1.0, 1.52 + i * 0.052, Z0 + 0.35); b.rotation.y = 0.05 * i; g.add(b); }
  const stack = boxStack(T, 30, { wobble: 0.08 }); stack.position.set(1.05, TOPY, -0.62); g.add(stack); stack.userData.show(4);
  // the calendar over the counter, the planner on the +x wall; a table and chairs by the window
  const cal = calendar(T, { w: 0.5 }); cal.position.set(0.7, 2.12, Z0 + 0.03); g.add(cal);
  const pl = planner(T, { w: 1.0 }); pl.position.set(2.5, 1.55, Z0 + 0.03); g.add(pl);
  { const tb = k.group(2.4, 0, 1.6); k.cyl(0.42, 0.42, 0.04, wood, 0, 0.73, 0, { p: tb, seg: 28 }); k.cyl(0.04, 0.04, 0.7, steelM, 0, 0.36, 0, { p: tb, seg: 10 }); k.cyl(0.22, 0.24, 0.03, steelM, 0, 0.015, 0, { p: tb, seg: 18 }); }
  const chair = (x, z, ry) => { const c = k.group(x, 0, z, ry); k.box(0.42, 0.04, 0.42, wood, 0, 0.46, 0, { p: c, r: 0.01 }); for (const sx of [-0.18, 0.18]) for (const sz of [-0.18, 0.18]) k.box(0.03, 0.46, 0.03, steelM, sx, 0.23, sz, { p: c, r: 0.004 }); k.box(0.42, 0.4, 0.03, wood, 0, 0.7, 0.2, { p: c, r: 0.01 }); return c; };
  const ch1 = chair(2.4, 2.15, 0); chair(1.8, 1.0, -2.2); { const tb = k.group(-2.6, 0, 1.6); k.cyl(0.42, 0.42, 0.04, wood, 0, 0.73, 0, { p: tb, seg: 28 }); k.cyl(0.04, 0.04, 0.7, steelM, 0, 0.36, 0, { p: tb, seg: 10 }); k.cyl(0.22, 0.24, 0.03, steelM, 0, 0.015, 0, { p: tb, seg: 18 }); chair(-2.6, 2.15, 0); chair(-2.0, 1.0, -2.2); }
  await put(T, A, g, 'potted_plant', 3.5, 0, 2.5); await put(T, A, g, 'chalkboard_sign', -0.2, 0, 2.5, PI);
  const marks = { counterTop: TOPY, counter: V(CX, TOPY, -0.6), staff: [V(-1.4, 0, -1.25), V(0.6, 0, -1.25)], buyer: V(0.2, 0, 0.1), stack: V(1.05, TOPY, -0.62), calendar: V(0.7, 1.95, Z0 + 0.03), planner: V(2.5, 1.55, Z0 + 0.03), plannerBy: V(3.25, 0, -2.45), table: V(2.4, 0.75, 1.6), chair: V(2.4, 0, 2.15), oven: V(-2.75, 1.2, Z0 + 0.9) };
  return done(g, { kind: 'pizzeria77', indoors: true, bg: new T.Color('#1a1614'), calendar: cal, planner: pl, stack, chairObj: ch1, fire: (t) => fire.forEach((f, i) => { const s = 1 + 0.35 * Math.sin(t * (9 + i * 2.3) + i * 1.7); f.scale.set(s, 1 + 0.5 * Math.abs(Math.sin(t * 7 + i)), s); }), update: () => {}, marks, floorY: 0,
    classes: { wall: [wallM, brick], wood: [wood], paint: [red, dark, white, tileM], metal: [steelM] }, mirror: [floorM] }); }
