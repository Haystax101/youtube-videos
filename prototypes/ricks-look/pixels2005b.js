// pixels2005b.js: second-half sets and props for ep 078 "The easiest million dollars ever made: he sold pixels" (agent B, beats 7-12).
// Studio-finish sets in the pizza2018b.js manner: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint
// (studio.js lays scanned surfaces over it: every set's userData carries classes + mirror), canvas text and live canvas screens, a few CC0 /
// CC-BY pack models (bench, lamp posts, plant, desk lamp, bin). 1 unit = 1 m, y up, floor y = 0, people face +z, the camera side (+z) is open.
// Every set() is a pure function of its arguments (frames render out of order).
// NO real brand anywhere: every advert on the page is an invented little logo (PX.adIcon: pizza, guitar, dice, cat, rocket, heart, star, note,
// sun, fish, cupcake, bolt, ball, crown, ghost, planet), the auction site is the invented GOING GONE (a gavel badge), the school and university
// are nameless. Pass A's page painter as o.page ((ctx, x, y, w, h, fill 0..1, opts) => void) and every screen here draws A's grid instead.
//
//   import * as PX from '../../prototypes/ricks-look/pixels2005b.js';
// ---- SETS (Groups for X.addSet; light kinds for X.LOOK from PX.lookFor(T)) ----
//   PX.mapRoom(T, o)     a dark studio (LOOK 'map05') whose back wall (z -3) is a 6.4 x 2.6 m WORLD MAP made of dots. Streams of little pixel squares
//     fly from cities all over the world along arcs into the page, a glowing grid over England; click sparks burst on it; speech bubbles pop over
//     the cities ("everyone was talking"); a VISITORS counter under the page. Consoles, pillars, a rail, ceiling light strips.
//     userData.set({ t, flow 0..1 (how many streams), talk 0..1 (bubbles popped), visitors (number), click 0..1 (spark rate), page 0..1 (page size) }).
//     marks: student (1.2 m in front of the wall, faces +z), page (the page on the wall), wall (z of the wall face), map (wall centre).
//     userData.mapAt(lon, lat) -> local Vector3 on the wall.
//   PX.playground(T, o)  a school playground on a sunny day (LOOK 'yard05', OUTDOORS): painted asphalt (hopscotch, circle, court lines), a swing
//     set (swings move), a climbing frame, a bench, a bin, trees; a green railing along z -3.2 and a pavement behind it (z -3.6 .. -5.4) where
//     the whole world walks past; a road, a parked yellow bus, and the brick school with windows beyond.
//     userData.set({ t }) swings the swings. marks: owner (the bag kid), buyer, queue [2], lane (pavement z), laneX [x0, x1].
//   PX.pageRoom(T, o)    the student's room at night (LOOK 'room05'): a BIG WALL SCREEN (3.6 x 2.0 m, bottom 0.78) behind a desk (top 0.76,
//     x -0.8..0.8, z -1.25..-0.65) with his open laptop (screen toward him), the gavel's sound block (marks.block), a lamp, a mug; a night
//     window on the left wall, shelves, posters, a rug. The screen: userData.set({ t, mode, ... }):
//       mode 'auction': the invented GOING GONE auction page: LAST 1,000 PIXELS (the full grid with one empty square blinking), the bid
//         (number), bids (count), a bid list scrolling, sold 0..1 (a red SOLD $38,100 stamp slams on).
//       mode 'page': the whole page, fill 0..1, top bar money (number), dark 0..1 (the page goes black, OFFLINE), glitch 0..1 (bands tear it).
//       mode 'click': zoomed in on the adverts, cursors drifting and clicking (clicks 0..1 how many), the clicked square flashing.
//       mode 'total': the full page under a big money counter (total number), glow 0..1.
//     marks: student (behind the desk, faces +z), screen (centre), block (top of the sound block), deskY, laptop.
//   PX.hackerRoom(T, o)  the hacker's dark room (LOOK 'hack05'): a big wall screen behind him (PAY UP: a pixel skull, the demand, a countdown,
//     code rain), a desk (top 0.74, front edge z 0.05) with a keyboard, two open laptops with green code toward him, cans (no labels), tangled
//     cables, an office chair (seat 0.5), a window with blinds and orange street light.
//     userData.set({ t, pay 0..1 (the demand on the wall screen), glitch 0..1, dark 0..1 (the page thumbnail on it goes black) }).
//     marks: hacker (hip spot on the chair), seatY, keys (keyboard centre, top), chair (userData.chair for X.SEAT).
//   PX.university(T, o)  a stone university hall on a bright morning (LOOK 'uni05', OUTDOORS): columns, a pediment reading UNIVERSITY, tall
//     wooden double doors that swing open outward, a warm hall inside, a paved forecourt, lawns, hedges, trees, lamp posts, a notice board.
//     userData.set({ t, door 0..1 }). marks: inside (behind the doors), door (threshold centre), out (the forecourt), front (close to the lens).
// ---- PROPS ----
//   PX.gavel(T)          a wooden gavel; origin at the grip (the hand), the handle along +x, the head at userData.head (local).
//   PX.schoolBag(T)      a school bag 0.34 x 0.40 x 0.15 (origin at the top of its carry loop, where the hand holds it, front +z) covered in
//     stickers: userData.set({ n (stickers on it, fractional = the next one pressing on) }); userData.slot(i) -> local point on the front.
//   PX.sticker(T, i)     one sticker (0.065 m square, face +z, origin centre), the same art as bag sticker i.
//   PX.laptop(T)         a closed laptop 0.33 x 0.022 x 0.23 (origin centre), userData.grip = local point on its near edge.
//   PX.pixel(T)          ONE glowing pixel: a 2 cm cube with a halo; userData.set({ t, k 0..1 glow }).
//   PX.hood(T)           a deep sweatshirt hood to attach to a 3D person's head bone (pizza2018b attach, off [0, -0.02, -0.03]).
//   PX.cursor(T)         a big arrow cursor card (faceCam it).   PX.popCard(T, text, bg, fg, h)  a flat label (pizza2018b pill).
//   PX.adIcon(ctx, i, cx, cy, s)  invented advert logo number i.  PX.drawPage(ctx, x, y, w, h, fill, o)  the page stand-in.
//   PX.lookFor(T) -> the five light kinds above.   PX.setPage(f)  use A's page painter everywhere.
import { makeKit } from './interiors.js';
import * as K from './kit.js';
import * as A from './assets.js';
import { pill, coin as coin0, qmark as qmark0 } from './pizza2018b.js';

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
const screenM = (T, tex, k = 0.92) => { const m = new T.MeshBasicMaterial({ map: tex, toneMapped: false }); m.color.setScalar(k); return m; };
const rr = (x, a, b, w, h, r, fill, lw = 0, st = INKC) => { x.beginPath(); x.roundRect(a, b, w, h, r); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = st; x.stroke(); } };
const txt = (x, s, px, a, b, col = INKC, al = 'center') => { x.font = font(px); x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, a, b); };
const stroked = (x, s, px, a, b, col, lw = 10, st = INKC, al = 'center') => { x.font = font(px); x.textAlign = al; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = st; x.strokeText(s, a, b); x.fillStyle = col; x.fillText(s, a, b); };
export const comma = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const cache = new WeakMap(), once = (T, k, f) => { let m = cache.get(T); if (!m) cache.set(T, (m = {})); return (m[k] ??= f()); };
const vn = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
async function model(name, o = {}) { try { return await A.loadModel(name, { fallback: false, ...o }); } catch (e) { return null; } }
async function put(T, root, name, x, y, z, ry = 0, s = 1) { const m = await model(name); if (!m) return null; m.position.set(x, y, z); m.rotation.y = ry; if (s !== 1) m.scale.setScalar(s); m.userData.keep = true; root.add(m); return m; }

// ================================================================ LIGHT
const LOOKS = {
  map05: { base: 'night', fog: ['#0c1430', 30, 90], exp: 0.98, dir: vn(0.45, 0.95, 0.55), sun: [2.2, 2.3, 2.7], amb: [[0.30, 0.38, 0.66], [0.11, 0.13, 0.26]], haze: 0,
    bounce: { p: [0, 1.6, -2.6], col: [0.35, 0.9, 1.1] }, cast: { tint: [0.82, 0.9, 1.0], amb: '#6a80cc', rim: '#9ce8ff', lit: [1.2, 1.32, 1.5], shade: [0.36, 0.4, 0.72], side: 0.3, form: 0.95 }, dust: 0.35 },
  yard05: { base: 'day', fog: ['#c8dcef', 50, 380], exp: 0.94, dir: vn(0.55, 0.78, 0.42), sun: [3.5, 3.15, 2.55], amb: [[0.52, 0.60, 0.80], [0.32, 0.30, 0.25]], haze: 0,
    cast: { tint: [0.99, 0.96, 0.90], amb: '#a4a0cc', rim: '#fff2cc', lit: [1.5, 1.4, 1.22], shade: [0.58, 0.53, 0.76], side: 0.24, form: 0.9 }, clouds: 'day', dust: 0.2 },
  room05: { base: 'night', fog: ['#1a1830', 14, 60], exp: 1.02, dir: vn(0.55, 0.75, 0.5), sun: [2.6, 2.2, 1.7], amb: [[0.34, 0.32, 0.52], [0.18, 0.14, 0.18]], haze: 0.04,
    windows: [{ c: [-2.58, 1.65, 0.2], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 1.2, h: 1.1, col: [0.55, 0.7, 1.2] }], bounce: { p: [0, 1.7, -2.4], col: [0.8, 0.9, 1.2] },
    cast: { tint: [0.96, 0.9, 0.9], amb: '#7e74b0', rim: '#c8dcff', lit: [1.38, 1.2, 1.08], shade: [0.46, 0.4, 0.66], side: 0.3, form: 0.95 }, dust: 0.35 },
  hack05: { base: 'night', fog: ['#081410', 10, 40], exp: 1.06, dir: vn(-0.4, 0.8, 0.6), sun: [1.2, 2.2, 1.4], amb: [[0.16, 0.30, 0.24], [0.06, 0.10, 0.09]], haze: 0.08,
    windows: [{ c: [2.38, 1.6, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.0, h: 1.2, col: [1.4, 0.8, 0.35] }], bounce: { p: [0, 1.0, 0.0], col: [0.25, 1.2, 0.45] },
    cast: { tint: [0.72, 0.95, 0.78], amb: '#3a7a5a', rim: '#7dff9a', lit: [0.95, 1.35, 1.0], shade: [0.2, 0.34, 0.3], side: 0.34, form: 0.95 }, dust: 0.5 },
  uni05: { base: 'day', sky: ['#2f6fd0', '#6fa8ec', '#d8e8f6', '#ffffff'], fog: ['#c8dcef', 60, 420], exp: 0.92, dir: vn(-0.5, 0.7, 0.55), sun: [3.6, 3.2, 2.6], amb: [[0.52, 0.60, 0.80], [0.30, 0.29, 0.24]], haze: 0,
    cast: { tint: [0.99, 0.96, 0.90], amb: '#a4a0cc', rim: '#fff2cc', lit: [1.5, 1.4, 1.22], shade: [0.58, 0.53, 0.76], side: 0.24, form: 0.9 }, clouds: 'day', dust: 0.15 } };
export function lookFor(T) { const out = {}; for (const [k, q] of Object.entries(LOOKS)) out[k] = { ...q, dir: new T.Vector3(...q.dir) }; return out; }

// ================================================================ INVENTED ADVERTS and the page stand-in
const AD_BG = ['#ff4a3a', '#ffd23a', '#2f9ae8', '#3ac860', '#ff7ab8', '#8a5ae8', '#ff9a2a', '#1ec8c8', '#ffffff', '#2a2a3a', '#c8f04a', '#e83a6a'];
// icon i (16 kinds) drawn in a box of size s centred on cx, cy, on a coloured tile
export function adIcon(x, i, cx, cy, s, o = {}) { const kind = ((i % 16) + 16) % 16, bg = o.bg ?? AD_BG[(i * 7 + 3) % AD_BG.length], u = s / 100;
  x.save(); x.translate(cx, cy); x.scale(u, u); if (o.tile !== false) { x.fillStyle = bg; x.fillRect(-50, -50, 100, 100); }
  const dark = bg === '#ffffff' || bg === '#ffd23a' || bg === '#c8f04a' || bg === '#1ec8c8', ink = dark ? '#17121c' : '#ffffff', acc = dark ? '#ff3a2a' : '#ffd23a';
  x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = 7; x.lineJoin = x.lineCap = 'round';
  const circ = (a, b, r, f = true) => { x.beginPath(); x.arc(a, b, r, 0, TAU); f ? x.fill() : x.stroke(); };
  switch (kind) {
    case 0: x.fillStyle = '#f4c35a'; x.beginPath(); x.moveTo(-30, -30); x.lineTo(34, -22); x.lineTo(-18, 34); x.closePath(); x.fill(); x.fillStyle = '#b8641e'; x.fillRect(-34, -36, 70, 10); x.fillStyle = '#d8261c'; circ(-8, -8, 6); circ(8, 4, 6); circ(-12, 14, 5); break;   // pizza slice
    case 1: x.save(); x.rotate(-0.6); x.fillStyle = acc; x.beginPath(); x.ellipse(0, 16, 22, 26, 0, 0, TAU); x.fill(); x.fillStyle = ink; x.fillRect(-4, -44, 8, 50); circ(0, 14, 7); x.restore(); break;   // guitar
    case 2: rr(x, -30, -30, 60, 60, 12, ink); x.fillStyle = bg; for (const [a, b] of [[-14, -14], [14, 14], [0, 0], [14, -14], [-14, 14]]) circ(a, b, 6); break;   // dice
    case 3: circ(0, 8, 26); x.beginPath(); x.moveTo(-24, -4); x.lineTo(-20, -38); x.lineTo(-4, -16); x.moveTo(24, -4); x.lineTo(20, -38); x.lineTo(4, -16); x.fill(); x.fillStyle = bg; circ(-9, 4, 4); circ(9, 4, 4); break;   // cat
    case 4: x.save(); x.rotate(0.7); x.fillStyle = ink; x.beginPath(); x.moveTo(0, -40); x.quadraticCurveTo(16, -14, 12, 22); x.lineTo(-12, 22); x.quadraticCurveTo(-16, -14, 0, -40); x.fill(); x.fillStyle = acc; x.beginPath(); x.moveTo(-10, 24); x.lineTo(0, 44); x.lineTo(10, 24); x.fill(); x.fillStyle = bg; circ(0, -8, 6); x.restore(); break;   // rocket
    case 5: x.fillStyle = dark ? '#ff3a2a' : '#ffffff'; x.beginPath(); x.moveTo(0, 32); x.bezierCurveTo(-46, 0, -26, -40, 0, -16); x.bezierCurveTo(26, -40, 46, 0, 0, 32); x.fill(); break;   // heart
    case 6: x.fillStyle = acc; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 15 : 38, a = -PI / 2 + k * PI / 5; x.lineTo(r * Math.cos(a), r * Math.sin(a)); } x.fill(); break;   // star
    case 7: circ(-14, 22, 12); circ(18, 14, 12); x.fillRect(-6, -30, 6, 52); x.fillRect(26, -38, 6, 52); x.fillRect(-6, -34, 38, 10); break;   // note
    case 8: x.fillStyle = '#ffb020'; circ(0, 0, 20); x.strokeStyle = '#ffb020'; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; x.beginPath(); x.moveTo(28 * Math.cos(a), 28 * Math.sin(a)); x.lineTo(40 * Math.cos(a), 40 * Math.sin(a)); x.stroke(); } break;   // sun
    case 9: x.beginPath(); x.ellipse(-4, 0, 28, 16, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(20, 0); x.lineTo(40, -16); x.lineTo(40, 16); x.fill(); x.fillStyle = bg; circ(-18, -3, 4); break;   // fish
    case 10: x.fillStyle = '#ff9ac8'; x.beginPath(); x.arc(0, -6, 26, PI, 0); x.fill(); x.fillStyle = ink; x.beginPath(); x.moveTo(-24, -4); x.lineTo(24, -4); x.lineTo(16, 32); x.lineTo(-16, 32); x.fill(); x.fillStyle = '#ff3a2a'; circ(0, -34, 7); break;   // cupcake
    case 11: x.fillStyle = acc; x.beginPath(); x.moveTo(8, -42); x.lineTo(-22, 6); x.lineTo(-2, 6); x.lineTo(-10, 42); x.lineTo(22, -8); x.lineTo(2, -8); x.closePath(); x.fill(); break;   // bolt
    case 12: circ(0, 0, 30, false); x.beginPath(); x.moveTo(-30, 0); x.lineTo(30, 0); x.moveTo(0, -30); x.quadraticCurveTo(-24, 0, 0, 30); x.moveTo(0, -30); x.quadraticCurveTo(24, 0, 0, 30); x.stroke(); break;   // ball
    case 13: x.fillStyle = acc; x.beginPath(); x.moveTo(-32, 22); x.lineTo(-32, -18); x.lineTo(-16, 2); x.lineTo(0, -26); x.lineTo(16, 2); x.lineTo(32, -18); x.lineTo(32, 22); x.closePath(); x.fill(); break;   // crown
    case 14: x.beginPath(); x.arc(0, -6, 24, PI, 0); x.lineTo(24, 30); for (let k = 0; k < 4; k++) x.lineTo(24 - 12 * k - 6, k % 2 ? 30 : 22); x.lineTo(-24, 30); x.fill(); x.fillStyle = bg; circ(-9, -6, 5); circ(9, -6, 5); break;   // ghost
    default: x.fillStyle = acc; circ(0, 0, 20); x.strokeStyle = ink; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 40, 12, -0.4, 0, TAU); x.stroke(); break;   // planet
  }
  x.restore(); }
// the order blocks sell in: a stable shuffle of the 100 x 100 blocks (first buyers near the top, as on the real page)
const ORDER = (() => { const n = 10000, k = new Float32Array(n); for (let i = 0; i < n; i++) { const r = Math.floor(i / 100); k[i] = hash(i * 1.37 + 3) * 0.75 + (r / 100) * 0.25; } return [...Array(n).keys()].sort((a, b) => k[a] - k[b]); })();
const RANK = (() => { const r = new Int32Array(10000); ORDER.forEach((b, i) => (r[b] = i)); return r; })();
let PAGE = null;   // A's painter, if any
export const setPage = (f) => { if (f) PAGE = f; };
// the pixel page (stand-in): a bar, then the 1000 x 1000 grid, 10 x 10 blocks, sold blocks coloured with invented logos. fill 0..1.
// o.zoom (1 = whole page; >1 zooms on o.at [u, v] in 0..1), o.hole (the last empty square, 0..1 blink), o.bar === false drops the bar.
let PREV = null;
const preview = (S) => { if (PREV && PREV.width === S) return PREV; const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), n = 50, b = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const id = j * n + i; adIcon(x, id * 5 + (id % 7), (i + 0.5) * b, (j + 0.5) * b, b); } x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 1; for (let k = 0; k <= n; k++) { x.beginPath(); x.moveTo(k * b, 0); x.lineTo(k * b, S); x.moveTo(0, k * b); x.lineTo(S, k * b); x.stroke(); }
  PREV = c; return c; };
export function drawPage(x, X0, Y0, W, H, fill = 1, o = {}) {
  if (PAGE) return PAGE(x, X0, Y0, W, H, fill, o);
  x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip(); x.fillStyle = '#ffffff'; x.fillRect(X0, Y0, W, H);
  const bar = o.bar === false ? 0 : Math.min(H * 0.12, W * 0.08); if (bar) { x.fillStyle = '#1d2a6a'; x.fillRect(X0, Y0, W, bar); txt(x, 'A MILLION PIXELS', bar * 0.42, X0 + W * 0.04, Y0 + bar * 0.52, '#ffffff', 'left'); txt(x, '$1 PER PIXEL', bar * 0.42, X0 + W * 0.96, Y0 + bar * 0.52, '#ffd23a', 'right'); }
  const S = Math.min(W, H - bar), gx = X0 + (W - S) / 2, gy = Y0 + bar + (H - bar - S) / 2, z = o.zoom || 1, at = o.at || [0.5, 0.5];
  x.save(); x.beginPath(); x.rect(gx, gy, S, S); x.clip(); x.translate(gx + S / 2, gy + S / 2); x.scale(z, z); x.translate(-S * at[0], -S * at[1]);
  const n = z > 2.5 ? 100 : 50, b = S / n, sold = Math.floor(fill * n * n);
  if (n === 50) { x.drawImage(preview(1000), 0, 0, S, S); x.fillStyle = '#f4f4f8'; for (let id = 0; id < 2500; id++) { const r = RANK[id * 4 % 10000] / 10000; if (r >= fill) x.fillRect((id % 50) * b, Math.floor(id / 50) * b, b + 0.5, b + 0.5); } }
  else { const i0 = Math.max(0, Math.floor((at[0] - 0.5 / z) * n) - 1), i1 = Math.min(n, Math.ceil((at[0] + 0.5 / z) * n) + 1), j0 = Math.max(0, Math.floor((at[1] - 0.5 / z) * n) - 1), j1 = Math.min(n, Math.ceil((at[1] + 0.5 / z) * n) + 1);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const id = j * n + i; if (RANK[id] / 10000 < fill) adIcon(x, id * 3 + (id % 5), (i + 0.5) * b, (j + 0.5) * b, b); else { x.fillStyle = '#f4f4f8'; x.fillRect(i * b, j * b, b, b); } }
    x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = b * 0.03; for (let i = i0; i <= i1; i++) { x.beginPath(); x.moveTo(i * b, j0 * b); x.lineTo(i * b, j1 * b); x.stroke(); } for (let j = j0; j <= j1; j++) { x.beginPath(); x.moveTo(i0 * b, j * b); x.lineTo(i1 * b, j * b); x.stroke(); } }
  void sold;
  if (o.hole !== undefined && o.hole > 0) { const hb = S / 10 * 0.32, hx = S * 0.62, hy = S * 0.58; x.fillStyle = '#ffffff'; x.fillRect(hx, hy, hb, hb); const k = clamp(o.hole); x.strokeStyle = `rgba(255,40,40,${0.5 + 0.5 * k})`; x.lineWidth = S * 0.012; x.strokeRect(hx, hy, hb, hb); }
  x.restore(); x.restore(); }

// ================================================================ THE WORLD MAP
// rough coastlines, [lon, lat]
const LAND = [
  [[-168, 66], [-156, 71], [-140, 70], [-125, 70], [-110, 73], [-95, 72], [-82, 73], [-75, 68], [-64, 60], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-92, 18], [-88, 15], [-83, 9], [-78, 8], [-85, 11], [-92, 15], [-105, 20], [-110, 24], [-112, 29], [-115, 31], [-117, 33], [-121, 35], [-124, 40], [-124, 47], [-130, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
  [[-55, 60], [-44, 60], [-20, 70], [-18, 77], [-30, 83], [-60, 82], [-70, 78], [-55, 70]],
  [[-78, 8], [-72, 12], [-62, 10], [-50, 0], [-35, -6], [-39, -15], [-48, -26], [-58, -38], [-65, -45], [-68, -55], [-74, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-77, 7]],
  [[-10, 36], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [8, 57], [5, 62], [14, 67], [25, 71], [40, 68], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72], [160, 70], [180, 66], [180, 62], [163, 60], [160, 53], [142, 55], [138, 47], [131, 43], [127, 38], [126, 35], [120, 32], [122, 25], [110, 20], [106, 10], [100, 13], [98, 8], [103, 1], [98, 16], [92, 22], [88, 22], [80, 15], [77, 8], [73, 18], [67, 25], [57, 25], [56, 27], [50, 30], [48, 29], [52, 24], [56, 24], [59, 22], [52, 16], [44, 12], [43, 16], [39, 22], [35, 28], [34, 31], [36, 36], [30, 36], [26, 38], [26, 40], [23, 38], [20, 40], [16, 38], [18, 40], [12, 44], [13, 46], [9, 44], [3, 43], [0, 39], [-5, 36]],
  [[-17, 21], [-17, 15], [-8, 5], [5, 5], [9, 4], [9, -1], [13, -10], [12, -17], [15, -28], [19, -35], [26, -34], [33, -27], [35, -20], [40, -15], [40, -5], [51, 11], [43, 12], [37, 18], [33, 28], [32, 31], [20, 32], [11, 33], [10, 37], [0, 36], [-6, 35], [-10, 30]],
  [[-5.5, 50], [1.5, 51], [1.8, 53], [-1, 55], [-2, 57.5], [-5, 58.6], [-6.2, 56.5], [-3, 54.5], [-5, 52]], [[-10, 51.6], [-6, 52], [-5.8, 55], [-8, 55.2], [-10, 54]],
  [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -34], [129, -32], [116, -35], [114, -26]],
  [[130, 31], [135, 34], [141, 36], [142, 40], [140, 41], [136, 37], [132, 34]], [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  [[172, -34], [178, -38], [174, -42], [167, -46], [171, -44], [174, -41]], [[95, 5], [105, -6], [115, -8], [120, -9], [118, -3], [110, -2], [104, 1], [98, 4]],
  [[109, 2], [117, 7], [119, 1], [116, -4], [110, -3]], [[-24, 64], [-14, 64], [-14, 66.5], [-22, 66.5]]];
// where visitors come from: [lon, lat]
const CITIES = [[-74, 40.7], [-118, 34], [-87.6, 41.9], [-79.4, 43.7], [-99, 19.4], [-46.6, -23.5], [-58.4, -34.6], [-77, -12], [2.35, 48.9], [13.4, 52.5], [-3.7, 40.4], [12.5, 41.9], [37.6, 55.8], [28.9, 41], [31.2, 30],
  [3.4, 6.5], [36.8, -1.3], [18.4, -33.9], [55.3, 25.2], [72.9, 19.1], [77.2, 28.6], [100.5, 13.7], [103.8, 1.35], [121.5, 31.2], [116.4, 39.9], [139.7, 35.7], [127, 37.5], [151.2, -33.9], [144.9, -37.8], [174.8, -36.8], [-123.1, 49.3], [-149.9, 61.2]];
const LON0 = -180, LON1 = 180, LAT0 = 84, LAT1 = -58, UK = [-1.5, 53.2];
export async function mapRoom(T, o = {}) { setPage(o.page); const g = new T.Group(); g.name = 'map05'; const k = makeKit(T, g), BZ = -3.0, HH = 4.2;
  const floor = std(T, '#1c2438', { roughness: 0.32 }), wall = std(T, '#1a2340', { roughness: 0.85 }), wallD = std(T, '#121a30'), steel = std(T, '#8a96ac', { roughness: 0.3, metalness: 0.7 }), blk = std(T, '#14161e', { roughness: 0.5 }),
    desk = std(T, '#2a3450', { roughness: 0.5 }), trim = std(T, '#3ac8e8', { roughness: 0.4, emissive: '#1a8cc8', emissiveIntensity: 0.5 }), plantPot = std(T, '#d8d0c4', { roughness: 0.6 });
  k.box(16, 0.1, 12, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(16, HH, 0.14, wall, 0, HH / 2, BZ - 0.12, { r: 0, cast: false }); k.box(16, 0.1, 12, wallD, 0, HH + 0.05, 1, { r: 0, cast: false });
  for (const s of [-1, 1]) k.box(0.14, HH, 12, wall, s * 6.5, HH / 2, 2, { r: 0, cast: false });
  // the map screen
  const MW = 6.4, MH = MW * (LAT0 - LAT1) / (LON1 - LON0) * 1.0, MY = 0.55 + MH / 2, CW = 2048, CH = Math.round(CW * MH / MW), scr = liveTex(T, CW, CH);
  k.box(MW + 0.2, MH + 0.2, 0.1, blk, 0, MY, BZ - 0.02, { r: 0.03 }); const sm = new T.Mesh(new T.PlaneGeometry(MW, MH), screenM(T, scr.t, 0.95)); sm.position.set(0, MY, BZ + 0.035); sm.userData.noInk = true; sm.userData.noCheck = true; g.add(sm);
  k.box(MW + 0.3, 0.06, 0.2, trim, 0, MY - MH / 2 - 0.13, BZ + 0.05, { r: 0.02, cast: false });
  const px = (lon, lat) => [(lon - LON0) / (LON1 - LON0) * CW, (LAT0 - lat) / (LAT0 - LAT1) * CH];
  const base = document.createElement('canvas'); base.width = CW; base.height = CH; { const x = base.getContext('2d'), gr = x.createRadialGradient(CW * 0.5, CH * 0.3, 40, CW * 0.5, CH * 0.5, CW * 0.7); gr.addColorStop(0, '#13306a'); gr.addColorStop(1, '#070f2a'); x.fillStyle = gr; x.fillRect(0, 0, CW, CH);
    x.strokeStyle = 'rgba(120,170,255,.10)'; x.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 30) { const [a] = px(lo, 0); x.beginPath(); x.moveTo(a, 0); x.lineTo(a, CH); x.stroke(); } for (let la = -60; la <= 90; la += 30) { const [, b] = px(0, la); x.beginPath(); x.moveTo(0, b); x.lineTo(CW, b); x.stroke(); }
    const m = document.createElement('canvas'); m.width = CW; m.height = CH; const mx = m.getContext('2d'); mx.fillStyle = '#fff'; for (const poly of LAND) { mx.beginPath(); poly.forEach(([lo, la], i) => { const [a, b] = px(lo, la); i ? mx.lineTo(a, b) : mx.moveTo(a, b); }); mx.closePath(); mx.fill(); }
    const D = mx.getImageData(0, 0, CW, CH).data, step = 11, r = K.rng(5);
    for (let yy = step / 2; yy < CH; yy += step) for (let xx = step / 2; xx < CW; xx += step) { if (D[(Math.floor(yy) * CW + Math.floor(xx)) * 4] < 128) continue; const v = r(); x.fillStyle = v < 0.08 ? '#7af0ff' : v < 0.5 ? '#2fb8d8' : '#2698c0'; x.fillRect(xx - 3.6, yy - 3.6, 7.2, 7.2); } }
  const [ux, uy] = px(...UK), SRC = CITIES.map(([lo, la], i) => { const [a, b] = px(lo, la); const mx = (a + ux) / 2, my = Math.min(b, uy) - 120 - 220 * Math.abs(a - ux) / CW - 40 * hash(i); return { a, b, mx, my, d: hash(i + 9) }; });
  const bez = (s, u) => { const v = 1 - u; return [v * v * s.a + 2 * v * u * s.mx + u * u * ux, v * v * s.b + 2 * v * u * s.my + u * u * uy]; };
  const bubble = (x, a, b, s, i) => { if (s < 0.02) return; x.save(); x.translate(a, b - 30 * s); x.scale(s, s); rr(x, -44, -68, 88, 56, 18, '#ffffff', 6); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-10, -14); x.lineTo(0, 4); x.lineTo(12, -14); x.fill();
    const kd = i % 3; if (kd === 0) { for (let q = 0; q < 9; q++) { x.fillStyle = AD_BG[(i + q) % AD_BG.length]; x.fillRect(-21 + (q % 3) * 14, -60 + Math.floor(q / 3) * 14, 12, 12); } } else txt(x, kd === 1 ? '!' : '$1?', kd === 1 ? 46 : 30, 0, -40, kd === 1 ? '#ff3a2a' : '#1d2a6a'); x.restore(); };
  const draw = (u) => { const t = u.t ?? 0, key = Math.round(t * 30) + '|' + Math.round((u.flow ?? 0) * 60) + '|' + Math.round((u.talk ?? 0) * 60) + '|' + Math.round(u.visitors ?? 0) + '|' + Math.round((u.page ?? 1) * 30); if (scr.key === key) return; scr.key = key; const x = scr.x;
    x.drawImage(base, 0, 0); const flow = u.flow ?? 0, n = Math.round(flow * SRC.length), ps = (u.page ?? 1);
    // streams
    for (let i = 0; i < n; i++) { const s = SRC[i], on = clamp(flow * SRC.length - i); x.strokeStyle = `rgba(120,230,255,${0.22 * on})`; x.lineWidth = 3; x.setLineDash([10, 12]); x.lineDashOffset = -t * 90; x.beginPath(); x.moveTo(s.a, s.b); x.quadraticCurveTo(s.mx, s.my, ux, uy); x.stroke(); x.setLineDash([]);
      for (let j = 0; j < 4; j++) { const q = frac(t * (0.45 + 0.25 * s.d) + j / 4 + s.d); if (q > on) continue; const [a, b] = bez(s, q), sz = 7 + 5 * Math.sin(q * PI); x.fillStyle = AD_BG[(i + j) % AD_BG.length]; x.fillRect(a - sz, b - sz, 2 * sz, 2 * sz); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.strokeRect(a - sz, b - sz, 2 * sz, 2 * sz); } }
    // city pins + bubbles (talk)
    SRC.forEach((s, i) => { const lit = i < n ? 1 : 0.35; x.fillStyle = `rgba(255,230,120,${lit})`; x.beginPath(); x.arc(s.a, s.b, 7, 0, TAU); x.fill(); const tb = (i % 16) / 16 * 0.85, k2 = clamp(((u.talk ?? 0) - tb) / 0.12), wob = 1 + 0.18 * Math.exp(-6 * Math.max(0, (u.talk ?? 0) - tb - 0.12)) * (k2 >= 1 ? 1 : 0); if (i < 16) bubble(x, s.a, s.b - 8, k2 * wob * 0.95, i); });
    // the page over England, with a glow and click sparks
    const PW = 150 * ps, PH = 130 * ps, gl = x.createRadialGradient(ux, uy, 10, ux, uy, 260 * ps); gl.addColorStop(0, 'rgba(255,240,150,.55)'); gl.addColorStop(1, 'rgba(255,240,150,0)'); x.fillStyle = gl; x.fillRect(ux - 300, uy - 300, 600, 600);
    rr(x, ux - PW / 2 - 8, uy - PH / 2 - 8, PW + 16, PH + 16, 10, '#ffffff', 5, '#ffd23a'); drawPage(x, ux - PW / 2, uy - PH / 2, PW, PH, 1, { bar: false });
    const cl = u.click ?? 0; for (let j = 0; j < 7; j++) { const per = 0.55, ph = frac(t / per + hash(j) ), id = Math.floor(t / per + hash(j)) * 7 + j; if (hash(id) > cl) continue; const a = ux + (hash(id + 1) - 0.5) * PW * 0.9, b = uy + (hash(id + 2) - 0.5) * PH * 0.9, R = 8 + 40 * ph;
      x.strokeStyle = `rgba(255,255,255,${1 - ph})`; x.lineWidth = 5; x.beginPath(); x.arc(a, b, R, 0, TAU); x.stroke(); x.strokeStyle = `rgba(255,210,58,${1 - ph})`; for (let q = 0; q < 6; q++) { const an = q * TAU / 6 + id; x.beginPath(); x.moveTo(a + R * 0.6 * Math.cos(an), b + R * 0.6 * Math.sin(an)); x.lineTo(a + R * 1.2 * Math.cos(an), b + R * 1.2 * Math.sin(an)); x.stroke(); } }
    // VISITORS counter under the page
    const vs = u.visitors ?? 0; if (vs > 0) { const w = 380, h = 92, a = ux - w / 2, b = uy + PH / 2 + 40; rr(x, a, b, w, h, 46, '#ffd23a', 6); txt(x, 'VISITORS', 26, a + w / 2, b + 24, '#1d2a6a'); txt(x, comma(vs), 46, a + w / 2, b + 62, INKC); }
    scr.t.needsUpdate = true; };
  // dressing: consoles with glowing screens, pillars, a rail, ceiling strips, plants
  const glowT = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#071838'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 14; i++) { x.fillStyle = ['#2fb8d8', '#ffd23a', '#7af0ff', '#ff7ab8'][i % 4]; x.fillRect(12, 10 + i * 10, 30 + r() * 180, 5); } });
  for (const [cx, cz, ry] of [[-3.6, -1.3, 0.5], [3.6, -1.3, -0.5], [-4.6, 1.0, 0.9], [4.6, 1.0, -0.9]]) { const c = k.group(cx, 0, cz, ry); const ck = makeKit(T, c); ck.box(1.4, 0.78, 0.7, desk, 0, 0.39, 0, { r: 0.03 }); ck.box(1.44, 0.04, 0.74, steel, 0, 0.8, 0, { r: 0.01 });
    for (const dx of [-0.35, 0.35]) { ck.box(0.6, 0.38, 0.04, blk, dx, 1.05, -0.2, { r: 0.01, rot: [-0.15, 0, 0] }); const s = new T.Mesh(new T.PlaneGeometry(0.55, 0.33), screenM(T, glowT, 0.9)); s.position.set(dx, 1.05, -0.177); s.rotation.x = -0.15; s.userData.noInk = true; s.userData.noCheck = true; c.add(s); } }
  for (const x of [-5.2, 5.2]) { k.box(0.5, HH, 0.5, wallD, x, HH / 2, BZ + 0.3, { r: 0.02 }); k.box(0.06, HH - 0.4, 0.06, trim, x + (x < 0 ? 0.28 : -0.28), HH / 2, BZ + 0.56, { r: 0.01, cast: false }); }
  for (let i = 0; i < 5; i++) k.box(0.12, 0.04, 9, trim, -4 + i * 2, HH - 0.02, 1, { r: 0.01, cast: false });
  const plant = await model('potted_plant'); if (plant) { plant.position.set(-3.0, 0, BZ + 0.5); g.add(plant); const p2 = plant.clone(); p2.position.set(3.1, 0, BZ + 0.5); g.add(p2); } else for (const x of [-3, 3.1]) { k.cyl(0.22, 0.18, 0.45, plantPot, x, 0.225, BZ + 0.5); k.sph(0.45, std(T, '#3a8a4a'), x, 0.85, BZ + 0.5); }
  const set = (u = {}) => draw(u); set({ t: 0 });
  const mapAt = (lon, lat) => { const [a, b] = px(lon, lat); return new T.Vector3(-MW / 2 + a / CW * MW, MY + MH / 2 - b / CH * MH, BZ + 0.04); };
  const marks = { student: new T.Vector3(-0.45, 0, BZ + 1.25), page: mapAt(...UK), wall: BZ + 0.04, map: new T.Vector3(0, MY, BZ + 0.04), mapH: MH, mapY: MY };
  return done(g, { kind: 'map05', bg: new T.Color('#0a1028'), set, marks, mapAt, classes: { wall: [wall, wallD], metal: [steel], paint: [blk, desk], marble: [floor] }, mirror: [floor] }); }

// ================================================================ PLAYGROUND
function tree(T, k, x, z, s = 1, seed = 1) { const r = K.rng(seed), bark = once(T, 'bark05', () => std(T, '#6a4a30', { roughness: 0.95 })), lf = ['#4f8a3a', '#62a046', '#3f7834'].map(c => once(T, 'leaf05' + c, () => std(T, c, { roughness: 0.9 })));
  k.cyl(0.14 * s, 0.22 * s, 3.2 * s, bark, x, 1.6 * s, z, { seg: 10 }); const cr = k.group(x, 3.2 * s, z, 0); const ck = makeKit(T, cr);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 1.1 * s; ck.sph((0.9 + r() * 0.6) * s, lf[i % 3], Math.cos(a) * d, (0.3 + r() * 1.3) * s, Math.sin(a) * d, { seg: 10, seg2: 8 }); } noChk(cr); return cr; }
export async function playground(T, o = {}) { const g = new T.Group(); g.name = 'yard05'; const k = makeKit(T, g);
  const asph = std(T, '#7a7a82', { roughness: 0.92 }), pave = std(T, '#bab4aa', { roughness: 0.9 }), road = std(T, '#55555c', { roughness: 0.92 }), brick = std(T, '#b0563c', { roughness: 0.9 }), brickD = std(T, '#8a4230'), white = std(T, '#f4f0e6', { roughness: 0.6 }),
    glass = std(T, '#7fa0c0', { roughness: 0.08 }), rail = std(T, '#2f7a4a', { roughness: 0.45, metalness: 0.3 }), red = std(T, '#e8402a', { roughness: 0.45 }), blue = std(T, '#2f7fd0', { roughness: 0.45 }), yel = std(T, '#ffc81e', { roughness: 0.45 }),
    chain = std(T, '#9aa0a8', { roughness: 0.3, metalness: 0.8 }), rubber = std(T, '#2a2a30', { roughness: 0.7 }), grass = std(T, '#6f9a44', { roughness: 0.95 }), wood = std(T, '#8a5a34', { roughness: 0.7 });
  // the yard: painted asphalt
  const lines = canvasTex(T, 2048, 2048, (x, w, h) => { x.fillStyle = '#7e7e86'; x.fillRect(0, 0, w, h); const r = K.rng(9); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? 40 : 200},${r() < 0.5 ? 40 : 200},${r() < 0.5 ? 50 : 200},${0.05 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 3); }
    const m = w / 20; x.lineWidth = 10; x.strokeStyle = '#f4f0e6'; x.strokeRect(1 * m, 1 * m, 18 * m, 14 * m); x.beginPath(); x.arc(10 * m, 8 * m, 2.2 * m, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(10 * m, 1 * m); x.lineTo(10 * m, 15 * m); x.stroke();
    // hopscotch to the right of the bag kid
    const hs = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4], [0, 5]]; x.lineWidth = 8; hs.forEach(([a, b], i) => { const cx = 13.2 * m + a * 0.62 * m, cy = 10.4 * m - b * 0.62 * m; x.fillStyle = ['#ffd23a', '#ff7ab8', '#2fb8d8', '#3ac860'][i % 4]; x.globalAlpha = 0.5; x.fillRect(cx - 0.3 * m, cy - 0.3 * m, 0.6 * m, 0.6 * m); x.globalAlpha = 1; x.strokeStyle = '#ffffff'; x.strokeRect(cx - 0.3 * m, cy - 0.3 * m, 0.6 * m, 0.6 * m); txt(x, String(i + 1), 0.35 * m, cx, cy, '#ffffff'); });
    x.fillStyle = 'rgba(255,255,255,.55)'; for (const [a, b, c] of [[5.2, 11.6, '#ffd23a'], [6.1, 12.0, '#ff7ab8']]) { x.fillStyle = c; x.globalAlpha = 0.6; x.beginPath(); x.arc(a * m, b * m, 0.35 * m, 0, TAU); x.fill(); x.globalAlpha = 1; } });
  const yard = new T.Mesh(new T.PlaneGeometry(20, 20).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: lines, roughness: 0.92 })); yard.position.set(0, 0, 5.2); yard.receiveShadow = true; yard.userData.inkClass = 'silhouette'; g.add(yard);
  k.box(60, 0.1, 40, asph, 0, -0.06, 10, { r: 0, cls: 'silhouette', cast: false });
  // railing along z -3.2 (posts and bars), the pavement behind it, the road, the far kerb
  const RZ = -3.2; for (let x = -12; x <= 12; x += 0.16) k.box(0.025, 1.15, 0.025, rail, x, 0.575, RZ, { r: 0, cast: x % 0.8 < 0.17 }); k.box(24, 0.05, 0.05, rail, 0, 1.12, RZ, { r: 0.01 }); k.box(24, 0.05, 0.05, rail, 0, 0.12, RZ, { r: 0.01 });
  for (let x = -12; x <= 12; x += 2.4) k.box(0.07, 1.3, 0.07, rail, x, 0.65, RZ, { r: 0.01 });
  const slab = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#c4beb2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9a948a'; x.lineWidth = 6; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } });
  slab.wrapS = slab.wrapT = T.RepeatWrapping; slab.repeat.set(12, 1);
  const pv = new T.Mesh(new T.PlaneGeometry(40, 2.0).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: slab, roughness: 0.9 })); pv.position.set(0, 0.012, -4.45); pv.receiveShadow = true; pv.userData.inkClass = 'silhouette'; g.add(pv);
  k.box(40, 0.14, 0.2, pave, 0, 0.07, -5.5, { r: 0.01 }); k.box(40, 0.05, 6, road, 0, -0.02, -8.6, { r: 0, cast: false }); for (let x = -19; x < 20; x += 3) k.box(1.5, 0.012, 0.14, white, x, 0.01, -8.6, { r: 0, cast: false }); k.box(40, 0.14, 2.2, pave, 0, 0.07, -12.7, { r: 0.01 });
  // the bus parked across the road, the school behind it
  const bus = await put(T, g, 'school_bus', 5.5, 0, -10.2, 0); if (!bus) { k.box(9.6, 2.6, 2.3, yel, 5.5, 1.45, -10.2, { r: 0.2 }); for (let i = 0; i < 7; i++) k.box(0.9, 0.7, 2.32, glass, 2 + i * 1.2, 2.0, -10.2, { r: 0.02 }); }
  const SZ = -14.5; k.box(34, 9, 1, brick, 0, 4.5, SZ, { r: 0.02 }); k.box(34.4, 0.5, 1.3, white, 0, 9.0, SZ, { r: 0.04 }); k.box(34.4, 0.3, 1.2, white, 0, 3.4, SZ + 0.05, { r: 0.03 });
  for (let i = -6; i <= 6; i++) for (const y of [1.9, 5.6]) { if (i === 0 && y < 3) continue; k.box(1.5, 1.6, 0.08, glass, i * 2.5, y, SZ + 0.52, { r: 0.01, cast: false }); k.box(1.7, 0.12, 0.2, white, i * 2.5, y - 0.86, SZ + 0.56, { r: 0.01 }); k.box(0.08, 1.6, 0.1, white, i * 2.5, y, SZ + 0.56, { r: 0 }); }
  k.box(2.2, 2.8, 0.1, blue, 0, 1.4, SZ + 0.52, { r: 0.02 }); k.box(2.6, 0.2, 0.5, white, 0, 2.9, SZ + 0.7, { r: 0.02 });
  const sign = canvasTex(T, 512, 128, (x, w, h) => { rr(x, 0, 0, w, h, 14, '#1d4a8a'); txt(x, 'SCHOOL', 80, w / 2, h / 2 + 4, '#ffffff'); }); k.box(3.2, 0.8, 0.06, printed(T, sign), 0, 3.6, SZ + 0.6, { r: 0.01, cast: false });
  // trees along the pavement, far trees, lamp posts
  const crowns = []; for (const [x, z, s, sd] of [[-7.5, -5.75, 1.15, 1], [1.8, -5.75, 1.0, 2], [9.5, -5.75, 1.2, 3], [-12, -13, 1.4, 4], [13, -13, 1.3, 5], [-4, -1.5, 0.95, 6]]) crowns.push(tree(T, k, x, z, s, sd));
  for (const x of [-4.5, 5.5]) await put(T, g, 'street_lamp_old', x, 0, -5.5, 0);
  // playground things: swing set (x -4.2), climbing frame (x 4.2), bench, bin, grass strip
  const SWX = -4.0, SWZ = -1.2, SWH = 2.3; for (const s of [-1, 1]) { k.cyl(0.05, 0.05, 2.5, red, SWX + s * 1.3, SWH / 2, SWZ - 0.55, { rot: [0.24, 0, 0] }); k.cyl(0.05, 0.05, 2.5, red, SWX + s * 1.3, SWH / 2, SWZ + 0.55, { rot: [-0.24, 0, 0] }); }
  k.cyl(0.055, 0.055, 2.8, yel, SWX, SWH, SWZ, { rot: [0, 0, PI / 2] });
  const swings = [-0.55, 0.55].map((dx) => { const p = k.group(SWX + dx, SWH, SWZ, 0); const pk = makeKit(T, p); for (const s of [-1, 1]) pk.cyl(0.008, 0.008, 1.75, chain, s * 0.2, -0.875, 0); pk.box(0.5, 0.04, 0.18, rubber, 0, -1.76, 0, { r: 0.01 }); noChk(p); return p; });
  { const c = k.group(4.6, 0, -1.6, -0.3); const ck = makeKit(T, c), H = 1.7; for (const [a, b] of [[-0.9, -0.6], [0.9, -0.6], [-0.9, 0.6], [0.9, 0.6]]) ck.cyl(0.05, 0.05, H, blue, a, H / 2, b, { seg: 10 });
    for (let i = 1; i <= 4; i++) { ck.cyl(0.03, 0.03, 1.8, yel, 0, i * 0.4, -0.6, { rot: [0, 0, PI / 2], seg: 8 }); ck.cyl(0.03, 0.03, 1.8, yel, 0, i * 0.4, 0.6, { rot: [0, 0, PI / 2], seg: 8 }); } ck.box(1.9, 0.06, 1.3, red, 0, H, 0, { r: 0.02 });
    const sl = ck.box(0.5, 0.05, 2.0, yel, 1.3, 0.85, 0, { r: 0.02, rot: [0, 0, 0] }); sl.rotation.set(0.0, 0, -0.75); sl.position.set(1.6, 0.9, 0); }
  await put(T, g, 'park_bench', 2.6, 0, -2.5, 0); await put(T, g, 'litter_bin', 3.8, 0, -2.6, 0);
  k.box(24, 0.03, 0.5, grass, 0, 0.0, RZ + 0.35, { r: 0, cast: false, cls: 'silhouette' });
  const set = (u = {}) => { const t = u.t ?? 0; swings.forEach((p, i) => { p.rotation.x = 0.5 * Math.sin(t * 2.2 + i * 1.9); }); crowns.forEach((c, i) => { c.rotation.z = 0.015 * Math.sin(t * 1.3 + i); }); };
  set({ t: 0 });
  const marks = { owner: new T.Vector3(0, 0, 0), buyer: new T.Vector3(0.62, 0, 0.34), queue: [new T.Vector3(-0.72, 0, 0.18), new T.Vector3(-1.2, 0, -0.35)], lane: -4.45, laneX: [-9, 9] };
  return done(g, { kind: 'yard05', indoors: false, set, marks, floorY: 0, classes: { grit: [asph, road], stone: [pave], wall: [brick, brickD, white], metal: [rail, chain], paint: [red, blue, yel], soil: [grass], wood: [wood] }, mirror: [] }); }

// ================================================================ THE STUDENT'S ROOM with the big wall screen
export async function pageRoom(T, o = {}) { setPage(o.page); const g = new T.Group(); g.name = 'room05'; const k = makeKit(T, g), BZ = -2.6, HH = 3.0, DY = 0.76;
  const PL = K.planks(T, { base: '#9a7048', n: 8, seed: 4, nails: false }); PL.map.repeat.set(5, 4); if (PL.normalMap) PL.normalMap.repeat.set(5, 4); const floor = new T.MeshStandardMaterial({ map: PL.map, normalMap: PL.normalMap || null, roughness: 0.5 });
  const wall = std(T, '#5a6a9a'), wallL = std(T, '#e8dcc8'), wood = std(T, '#6a4428', { roughness: 0.5 }), woodL = std(T, '#b08050', { roughness: 0.55 }), blk = std(T, '#1c1c24', { roughness: 0.45 }), steel = std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.7 }),
    rug = std(T, '#c84a4a', { roughness: 0.95 }), rugB = std(T, '#f0c85a', { roughness: 0.95 });
  k.box(12, 0.1, 9, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(12, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(0.12, HH, 9, wallL, -2.65, HH / 2, 1.5, { r: 0, cast: false }); k.box(0.12, HH, 9, wallL, 3.6, HH / 2, 1.5, { r: 0, cast: false });
  k.box(12, 0.12, 0.05, woodL, 0, 0.06, BZ + 0.02, { r: 0.004, cast: false });
  // the night window on the left wall
  const nv = canvasTex(T, 512, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1430'); gr.addColorStop(1, '#2a3a6a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; x.fillRect(r() * w, r() * h * 0.5, 2, 2); }
    x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(360, 110, 34, 0, TAU); x.fill(); for (let i = 0; i < 9; i++) { const bw = 40 + r() * 50, bh = 80 + r() * 160, bx = i * 58 - 10; x.fillStyle = '#141c38'; x.fillRect(bx, h - bh, bw, bh); x.fillStyle = 'rgba(255,210,120,.8)'; for (let j = 0; j < bh / 20; j++) for (let q = 0; q < bw / 14 - 1; q++) if (r() < 0.3) x.fillRect(bx + 5 + q * 14, h - bh + 8 + j * 20, 6, 8); } });
  const view = new T.Mesh(new T.PlaneGeometry(1.2, 1.1), basic(T, '#ffffff', { map: nv })); view.position.set(-2.585, 1.65, 0.2); view.rotation.y = PI / 2; ghost(view); g.add(view);
  for (const dz of [-0.62, 0, 0.62]) k.box(0.08, 1.24, 0.07, wood, -2.56, 1.65, 0.2 + dz, { r: 0.01 }); for (const dy of [-0.58, 0.58]) k.box(0.1, 0.07, 1.34, wood, -2.55, 1.65 + dy, 0.2, { r: 0.01 });
  // THE WALL SCREEN
  const SW = 3.6, SH = 2.0, SY = 0.78 + SH / 2, CW = 1536, CH = 854, scr = liveTex(T, CW, CH);
  k.box(SW + 0.14, SH + 0.14, 0.07, blk, 0, SY, BZ + 0.05, { r: 0.02 }); const sm = new T.Mesh(new T.PlaneGeometry(SW, SH), screenM(T, scr.t, 0.95)); sm.position.set(0, SY, BZ + 0.09); sm.userData.noInk = true; sm.userData.noCheck = true; g.add(sm);
  const gavelLogo = (x, cx, cy, r) => { x.save(); x.translate(cx, cy); rr(x, -r, -r, 2 * r, 2 * r, r * 0.3, '#ff5a2a'); x.rotate(-0.6); x.fillStyle = '#ffffff'; x.fillRect(-r * 0.12, -r * 0.2, r * 0.24, r * 0.9); rr(x, -r * 0.55, -r * 0.62, r * 1.1, r * 0.46, r * 0.12, '#ffffff'); x.restore(); };
  const BIDDERS = ['pixelfan', 'adking', 'bigbuyer', 'dotlover', 'click4u', 'megashop', 'lastblock', 'gogetter'];
  const auction = (x, u) => { const t = u.t ?? 0; x.fillStyle = '#f4f2f8'; x.fillRect(0, 0, CW, CH); x.fillStyle = '#ffffff'; x.fillRect(0, 0, CW, 110); gavelLogo(x, 70, 55, 36); txt(x, 'GOING', 50, 130, 40, '#ff5a2a', 'left'); txt(x, 'GONE', 50, 130, 86, '#1d2a6a', 'left'); txt(x, 'ONLINE AUCTION', 30, CW - 40, 56, '#8a8aa0', 'right');
    rr(x, 40, 140, 640, 640, 20, '#ffffff', 4, '#d8d8e4'); drawPage(x, 60, 160, 600, 600, (u.sold ?? 0) > 0.5 ? 1 : 0.999, { bar: false, hole: u.hole ?? 0 });
    txt(x, 'THE LAST', 44, 730, 190, '#1d2a6a', 'left'); txt(x, '1,000 PIXELS', 64, 730, 250, '#1d2a6a', 'left');
    rr(x, 720, 300, 760, 230, 24, '#1d2a6a'); txt(x, 'CURRENT BID', 32, 760, 345, '#aab4e8', 'left'); const bid = u.bid ?? 0; txt(x, '$' + comma(bid), 100, 760, 445, '#ffd23a', 'left');
    txt(x, (u.bids ?? 0) + ' BIDS', 32, 1440, 345, '#ffffff', 'right');
    const secs = Math.max(0, Math.ceil(9 - (u.left ?? 0) * 9)); rr(x, 720, 560, 360, 80, 40, secs <= 3 ? '#ff3a2a' : '#3ac860'); txt(x, '00:0' + secs + ' LEFT', 38, 900, 602, '#ffffff');
    // bid list scrolling up
    x.save(); x.beginPath(); x.rect(1100, 560, 380, 250); x.clip(); const nb = u.bids ?? 0; for (let i = 0; i < 5; i++) { const j = nb - i; if (j < 1) break; const yy = 580 + i * 50 - 50 * frac(nb); txt(x, BIDDERS[j % BIDDERS.length], 26, 1110, yy + 12, '#4a4a60', 'left'); txt(x, '$' + comma(bid * (1 - i * 0.07)), 26, 1470, yy + 12, i ? '#4a4a60' : '#ff5a2a', 'right'); } x.restore();
    const sold = u.sold ?? 0; if (sold > 0) { x.save(); x.translate(1020, 560); const s = 2.2 - 1.2 * ease(0, 1, sold); x.scale(s, s); x.rotate(-0.18); x.globalAlpha = clamp(sold * 3); rr(x, -330, -120, 660, 240, 26, 'rgba(255,255,255,.9)', 18, '#e8261c'); txt(x, 'SOLD', 110, 0, -30, '#e8261c'); txt(x, '$38,100', 80, 0, 70, '#e8261c'); x.restore(); } };
  const pageMode = (x, u) => { const t = u.t ?? 0; x.fillStyle = '#0c1024'; x.fillRect(0, 0, CW, CH); const G = 780, gx = (CW - G) / 2 + (u.gx ?? 0), gy = 50; rr(x, gx - 12, gy - 12, G + 24, G + 24, 14, '#ffffff'); drawPage(x, gx, gy, G, G, u.fill ?? 1, { bar: true });
    if (u.money !== undefined) { rr(x, gx + G + 40, 60, 330, 120, 20, '#ffd23a', 6); txt(x, 'SOLD', 30, gx + G + 205, 92, '#1d2a6a'); txt(x, '$' + comma(u.money), 54, gx + G + 205, 142, INKC); }
    const gl = u.glitch ?? 0; if (gl > 0) { for (let i = 0; i < 14; i++) { const yy = Math.floor(hash(i + Math.floor(t * 20) * 13) * CH), hh = 8 + hash(i * 3 + Math.floor(t * 20)) * 50, dx = (hash(i * 7 + Math.floor(t * 20)) - 0.5) * 160 * gl; if (hash(i + 0.5) > gl) continue; x.drawImage(scr.c, 0, yy, CW, hh, dx, yy, CW, hh); x.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 3 ? 40 : 255},${i % 2 ? 80 : 255},${0.25 * gl})`; x.fillRect(0, yy, CW, hh); } }
    const dk = u.dark ?? 0; if (dk > 0) { // squares blink out, then black
      const nn = 24, bw = G / nn; x.fillStyle = '#000000'; for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) if (hash(i * 31 + j * 17) < dk * 1.4 - 0.2) x.fillRect(gx + i * bw, gy + j * bw, bw + 1, bw + 1);
      x.fillStyle = `rgba(0,0,0,${clamp(dk * 1.6 - 0.6)})`; x.fillRect(0, 0, CW, CH);
      if (dk > 0.6) { const fl = 0.75 + 0.25 * Math.sin(t * 31); x.globalAlpha = clamp((dk - 0.6) * 4) * fl; stroked(x, 'PAGE OFFLINE', 72, CW / 2, CH * 0.42, '#ff3a2a', 9, '#000000'); x.globalAlpha = 1; } } };
  const clickMode = (x, u) => { const t = u.t ?? 0; x.fillStyle = '#ffffff'; x.fillRect(0, 0, CW, CH); const z = u.zoom ?? 6; drawPage(x, 0, -CW * 0.2, CW, CW, 1, { bar: false, zoom: z, at: [0.5 + 0.01 * Math.sin(t * 0.3), 0.5] });
    const b = CW * z / 100; const nC = Math.round((u.clicks ?? 0) * 9);
    for (let i = 0; i < nC; i++) { const per = 0.55, cyc = Math.floor(t / per + hash(i)), ph = frac(t / per + hash(i)), a = CW * (0.12 + 0.76 * hash(cyc * 7 + i)), c0 = CH * (0.12 + 0.72 * hash(cyc * 11 + i + 3));
      const x0 = CW / 2 - z * CW * (0.5 + 0.01 * Math.sin(t * 0.3)), y0 = -0.2 * CW + CW / 2 - z * CW * 0.5, sa = x0 + (Math.floor((a - x0) / b) + 0.5) * b, sc = y0 + (Math.floor((c0 - y0) / b) + 0.5) * b;
      if (ph > 0.45) { const q = (ph - 0.45) / 0.55; const pb = b * (1 + 0.8 * Math.sin(Math.min(1, q * 2) * PI)); x.fillStyle = `rgba(255,245,160,${0.92 * (1 - q * q)})`; x.fillRect(sa - pb / 2, sc - pb / 2, pb, pb); x.strokeStyle = `rgba(255,210,58,${1 - q})`; x.lineWidth = 14; x.strokeRect(sa - b / 2 - q * 30, sc - b / 2 - q * 30, b + q * 60, b + q * 60); x.strokeStyle = `rgba(255,60,40,${1 - q})`; x.lineWidth = 9; x.beginPath(); x.arc(sa, sc, 30 + 140 * q, 0, TAU); x.stroke(); }
      const cx = ph < 0.45 ? lerp(sa + 180, sa + 8, ease(0, 0.45, ph)) : sa + 8, cy = ph < 0.45 ? lerp(sc + 140, sc + 10, ease(0, 0.45, ph)) : sc + 10, sq = ph > 0.45 && ph < 0.55 ? 0.85 : 1;
      x.save(); x.translate(cx, cy); x.scale(sq * 2.6, sq * 2.6); x.fillStyle = '#ffffff'; x.strokeStyle = INKC; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 44); x.lineTo(11, 33); x.lineTo(19, 50); x.lineTo(26, 47); x.lineTo(18, 30); x.lineTo(33, 30); x.closePath(); x.fill(); x.stroke(); x.restore(); } };
  const totalMode = (x, u) => { pageMode(x, { t: u.t, fill: 1, gx: -160 }); x.fillStyle = `rgba(8,10,30,${0.35 + 0.15 * (u.glow ?? 0)})`; x.fillRect(0, 0, CW, CH);
    const s = 1 + 0.04 * (u.glow ?? 0) * Math.sin((u.t ?? 0) * 9); x.save(); x.translate(u.cx ?? 900, u.cy ?? 190); x.scale(s, s); rr(x, -310, -105, 620, 210, 30, '#ffd23a', 12); txt(x, 'TOTAL', 36, 0, -62, '#1d2a6a'); txt(x, '$' + comma(u.total ?? 0), 92, 0, 22, INKC); x.restore(); };
  const draw = (u) => { const key = JSON.stringify([u.mode, Math.round((u.t ?? 0) * 30), u.bid, u.bids, u.sold, u.fill, u.dark, u.glitch, u.total, u.clicks, u.money, u.left, u.hole, u.glow]); if (scr.key === key) return; scr.key = key; const x = scr.x;
    if (u.mode === 'auction') auction(x, u); else if (u.mode === 'click') clickMode(x, u); else if (u.mode === 'total') totalMode(x, u); else pageMode(x, u); scr.t.needsUpdate = true; };
  // the desk (top DY, x -0.8..0.8, z -1.25..-0.65) with the laptop (screen toward the student), the sound block, a lamp, a mug, papers
  k.box(1.6, 0.05, 0.6, wood, 0, DY - 0.025, -0.95, { r: 0.012 }); for (const x of [-0.74, 0.74]) for (const z of [-1.2, -0.7]) k.box(0.05, DY - 0.05, 0.05, wood, x, (DY - 0.05) / 2, z, { r: 0.006 });
  k.box(1.5, 0.04, 0.04, wood, 0, 0.2, -1.2, { r: 0.004 });
  const lapS = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); drawPage(x, 8, 8, w - 16, h - 16, 1, {}); });
  { const l = k.group(0.48, DY, -0.92, PI - 0.35); const lk = makeKit(T, l); lk.box(0.34, 0.016, 0.24, steel, 0, 0.008, 0, { r: 0.006 }); lk.box(0.34, 0.23, 0.012, steel, 0, 0.125, 0.125, { r: 0.006, rot: [-0.3, 0, 0] });
    const s = new T.Mesh(new T.PlaneGeometry(0.31, 0.2), screenM(T, lapS, 0.9)); s.position.set(0, 0.127, 0.117); s.rotation.x = -0.3; s.userData.noInk = true; s.userData.noCheck = true; l.add(s); }
  const BLK = new T.Vector3(-0.62, DY, -0.82); k.cyl(0.075, 0.08, 0.035, woodL, BLK.x, DY + 0.0175, BLK.z, { seg: 24 });
  k.cyl(0.042, 0.038, 0.1, std(T, '#ffd23a', { roughness: 0.35 }), 0.62, DY + 0.05, -1.05, { seg: 14 }); for (let i = 0; i < 3; i++) k.box(0.21, 0.004, 0.29, std(T, '#fbf8ee', { roughness: 0.9 }), 0.05 + 0.02 * i, DY + 0.002 + i * 0.004, -0.8, { r: 0, rot: [0, 0.15 * i - 0.1, 0], cast: false });
  const lamp = await model('desk_lamp'); if (lamp) { lamp.position.set(-0.68, DY, -1.12); lamp.rotation.y = 0.6; lamp.scale.setScalar(0.8); g.add(lamp); }
  // shelves, posters, rug, a bed corner, plant, a guitar-shaped wall poster (invented)
  { const s = k.group(2.75, 0, BZ + 0.22, 0); const sk = makeKit(T, s); for (const y of [0.4, 0.9, 1.4, 1.9]) sk.box(1.0, 0.03, 0.3, woodL, 0, y, 0, { r: 0.004 }); for (const x of [-0.5, 0.5]) sk.box(0.03, 2.0, 0.3, woodL, x, 1.0, 0, { r: 0.004 });
    const r = K.rng(7); for (const y of [0.4, 0.9, 1.4]) { let x = -0.45; while (x < 0.4) { const w = 0.03 + r() * 0.04, h = 0.18 + r() * 0.14; sk.box(w, h, 0.2, std(T, AD_BG[Math.floor(r() * AD_BG.length)], { roughness: 0.7 }), x + w / 2, y + 0.015 + h / 2, 0, { r: 0.003 }); x += w + 0.005; } } }
  const poster = (cx, cy, w, h, f) => { const tx = canvasTex(T, 256, Math.round(256 * h / w), f); k.box(w, h, 0.01, printed(T, tx, { rough: 0.7 }), cx, cy, BZ + 0.012, { r: 0, cast: false }); };
  poster(-2.05, 1.85, 0.55, 0.75, (x, w, h) => { x.fillStyle = '#ff7ab8'; x.fillRect(0, 0, w, h); adIcon(x, 4, w / 2, h * 0.45, 150, { tile: false, bg: '#ff7ab8' }); txt(x, 'SPACE', 40, w / 2, h * 0.85, '#ffffff'); });
  poster(2.15, 2.35, 0.5, 0.36, (x, w, h) => { x.fillStyle = '#2fb8d8'; x.fillRect(0, 0, w, h); adIcon(x, 7, w / 2, h / 2, 120, { tile: false, bg: '#2fb8d8' }); });
  { const rt = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#c84a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f0c85a'; x.lineWidth = 20; x.strokeRect(30, 30, w - 60, h - 60); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#f0c85a' : '#2a3a6a'; x.fillRect(90 + i * 56, 200, 40, 112); } });
    const rm = new T.Mesh(new T.PlaneGeometry(2.4, 1.6).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: rt, roughness: 0.95 })); rm.position.set(0.1, 0.006, 0.3); rm.receiveShadow = true; rm.userData.inkClass = 'silhouette'; rm.userData.noContact = true; g.add(rm); }
  k.box(1.6, 0.42, 1.2, std(T, '#3a4a7a', { roughness: 0.9 }), 2.9, 0.21, 0.6, { r: 0.05 }); k.box(1.6, 0.12, 1.2, std(T, '#e8e4f0', { roughness: 0.95 }), 2.9, 0.48, 0.6, { r: 0.06 }); k.box(0.5, 0.14, 0.34, std(T, '#ffffff', { roughness: 0.95 }), 3.3, 0.6, 0.3, { r: 0.06 });
  const plant = await model('potted_plant'); if (plant) { plant.position.set(-2.2, 0, BZ + 0.4); g.add(plant); }
  const set = (u = {}) => draw(u); set({ t: 0, mode: 'page', fill: 1 });
  const marks = { student: new T.Vector3(0.0, 0, -1.55), screen: new T.Vector3(0, SY, BZ + 0.1), screenW: SW, screenH: SH, block: new T.Vector3(BLK.x, DY + 0.035, BLK.z), deskY: DY, deskFront: -0.65, laptop: new T.Vector3(0.48, DY, -0.92) };
  return done(g, { kind: 'room05', bg: new T.Color('#141428'), set, marks, classes: { wood: [floor, wood, woodL], wall: [wall, wallL], metal: [steel], paint: [blk], cloth: [rug, rugB] }, mirror: [floor] }); }

// ================================================================ THE HACKER'S ROOM
export async function hackerRoom(T, o = {}) { setPage(o.page); const g = new T.Group(); g.name = 'hack05'; const k = makeKit(T, g), BZ = -2.3, HH = 2.8, DY = 0.74;
  const floor = std(T, '#2a2a2e', { roughness: 0.6 }), wall = std(T, '#2a3430', { roughness: 0.9 }), wallD = std(T, '#1c2422'), blk = std(T, '#121416', { roughness: 0.45 }), desk = std(T, '#3a3430', { roughness: 0.55 }), steel = std(T, '#8a9090', { roughness: 0.35, metalness: 0.6 }),
    cable = std(T, '#0c0c0e', { roughness: 0.6 }), chairM = std(T, '#1e2022', { roughness: 0.6 }), can1 = std(T, '#3ac860', { roughness: 0.3, metalness: 0.6 }), can2 = std(T, '#c83a3a', { roughness: 0.3, metalness: 0.6 }), box = std(T, '#b89060', { roughness: 0.9 });
  k.box(10, 0.1, 8, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(10, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(0.12, HH, 8, wall, 2.45, HH / 2, 1, { r: 0, cast: false }); k.box(0.12, HH, 8, wall, -2.9, HH / 2, 1, { r: 0, cast: false });
  // THE WALL SCREEN: PAY UP
  const SW = 2.4, SH = 1.35, SY = 1.72, CW = 1280, CH = 720, scr = liveTex(T, CW, CH);
  k.box(SW + 0.1, SH + 0.1, 0.06, blk, 0, SY, BZ + 0.04, { r: 0.02 }); const sm = new T.Mesh(new T.PlaneGeometry(SW, SH), screenM(T, scr.t, 0.95)); sm.position.set(0, SY, BZ + 0.075); sm.userData.noInk = true; sm.userData.noCheck = true; g.add(sm);
  const SKULL = ['..XXXXX..', '.XXXXXXX.', 'XXXXXXXXX', 'XX..X..XX', 'XX..X..XX', 'XXXXXXXXX', '.XXX.XXX.', '..X.X.X..', '..XXXXX..'];
  const rain = (x, t, a, w, h, col) => { x.font = '800 22px monospace'; x.textAlign = 'center'; for (let c = 0; c < w / 22; c++) { const sp = 80 + 120 * hash(c + a), off = hash(c * 3 + a) * h; for (let j = 0; j < 14; j++) { const yy = (off + t * sp - j * 24) % (h + 340) - 20; if (yy < 0 || yy > h) continue; x.fillStyle = j === 0 ? '#d8ffe0' : col.replace('A', (1 - j / 14).toFixed(2)); x.fillText(String.fromCharCode(48 + Math.floor(hash(c * 13 + j + Math.floor(t * 8)) * 42)), c * 22 + 11, yy); } } };
  const draw = (u) => { const t = u.t ?? 0, key = Math.round(t * 30) + '|' + Math.round((u.pay ?? 0) * 40) + '|' + Math.round((u.glitch ?? 0) * 20) + '|' + Math.round((u.dark ?? 0) * 30); if (scr.key === key) return; scr.key = key; const x = scr.x;
    x.fillStyle = '#020806'; x.fillRect(0, 0, CW, CH); rain(x, t, 1, CW, CH, 'rgba(40,255,110,A)'); x.fillStyle = 'rgba(2,8,6,.55)'; x.fillRect(0, 0, CW, CH);
    const p = u.pay ?? 0;
    // the page thumbnail (their target) on the left, going dark
    const tw = 330; rr(x, 60, 190, tw + 20, tw + 20, 10, '#1a2a22', 4, '#3aff7a'); drawPage(x, 70, 200, tw, tw, 1, { bar: false }); const dk = u.dark ?? 0; if (dk > 0) { x.fillStyle = `rgba(0,0,0,${dk})`; x.fillRect(70, 200, tw, tw); }
    txt(x, 'TARGET: THE PAGE', 28, 70 + tw / 2, 160, '#3aff7a');
    // the demand
    if (p > 0) { const s = ease(0, 0.3, p); x.save(); x.translate(850, 330); x.scale(0.6 + 0.4 * s, 0.6 + 0.4 * s); x.globalAlpha = clamp(p * 4);
      const B = 26; SKULL.forEach((row, j) => [...row].forEach((c, i) => { if (c === 'X') { x.fillStyle = (Math.floor(t * 4) + i + j) % 7 ? '#3aff7a' : '#d8ffe0'; x.fillRect(-4.5 * B + i * B, -270 + j * B, B - 3, B - 3); } }));
      const bl = Math.sin(t * 12) > -0.3 ? 1 : 0.35; stroked(x, 'PAY UP', 130, 0, 80, `rgba(255,50,40,${bl})`, 12, '#000000'); txt(x, 'OR YOUR PAGE GOES DARK', 34, 0, 160, '#3aff7a');
      const tl = Math.max(0, 59 - Math.floor(t * 3) % 60); rr(x, -150, 200, 300, 70, 14, '#3a0808', 4, '#ff3a2a'); txt(x, '00:' + String(tl).padStart(2, '0') + ':00', 42, 0, 236, '#ff5a4a'); x.restore(); }
    const gl = u.glitch ?? 0; if (gl > 0) for (let i = 0; i < 8; i++) { const yy = Math.floor(hash(i + Math.floor(t * 24) * 7) * CH), hh = 6 + hash(i * 5 + Math.floor(t * 24)) * 40; x.drawImage(scr.c, 0, yy, CW, hh, (hash(i * 9 + Math.floor(t * 24)) - 0.5) * 120 * gl, yy, CW, hh); }
    x.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = 0; yy < CH; yy += 4) x.fillRect(0, yy, CW, 2);
    scr.t.needsUpdate = true; };
  // the window with blinds (street light through it), on the right wall
  const WZ = -0.6; k.box(0.06, 1.3, 1.1, std(T, '#d88a3a', { roughness: 0.9, emissive: '#ff9a3a', emissiveIntensity: 0.6 }), 2.4, 1.6, WZ, { r: 0, cast: false }); for (let i = 0; i < 12; i++) k.box(0.04, 0.05, 1.12, std(T, '#c8c0b0', { roughness: 0.7 }), 2.36, 1.0 + i * 0.105, WZ, { r: 0.005, rot: [0, 0, 0.5] });
  // the desk: top DY, x -0.9..0.9, z -0.5..0.05 (the hacker sits behind it at z -0.95 facing +z)
  k.box(1.8, 0.05, 0.55, desk, 0, DY - 0.025, -0.22, { r: 0.012 }); for (const x of [-0.86, 0.86]) for (const z of [-0.46, 0.01]) k.box(0.05, DY - 0.05, 0.05, steel, x, (DY - 0.05) / 2, z, { r: 0.006 });
  const kbT = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#1a1c1e'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) { x.fillStyle = (i + j) % 5 ? '#2e3236' : '#3aff7a'; rr(x, 6 + i * 17.6, 8 + j * 21, 15, 18, 3, x.fillStyle); } });
  const KB = new T.Vector3(0, DY, -0.36); k.box(0.46, 0.022, 0.16, printed(T, kbT, { rough: 0.5 }), KB.x, DY + 0.011, KB.z, { r: 0.006 });
  const codeT = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#031008'; x.fillRect(0, 0, w, h); const r = K.rng(6); x.font = '700 11px monospace'; for (let i = 0; i < 12; i++) { x.fillStyle = r() < 0.2 ? '#d8ffe0' : '#3aff7a'; x.fillText('> ' + Math.floor(r() * 1e9).toString(16) + ' ' + Math.floor(r() * 1e6).toString(36), 8, 14 + i * 12); } });
  for (const [lx, ry] of [[-0.55, 0.35], [0.55, -0.35]]) { const l = k.group(lx, DY, -0.12, PI + ry); const lk = makeKit(T, l); lk.box(0.32, 0.015, 0.22, blk, 0, 0.0075, 0, { r: 0.006 }); lk.box(0.32, 0.21, 0.01, blk, 0, 0.11, 0.11, { r: 0.006, rot: [-0.28, 0, 0] });
    const s = new T.Mesh(new T.PlaneGeometry(0.29, 0.18), screenM(T, codeT, 0.95)); s.position.set(0, 0.112, 0.103); s.rotation.set(-0.28, PI, 0); s.userData.noInk = true; s.userData.noCheck = true; l.add(s); }
  for (const [x, z, m] of [[0.82, -0.4, can1], [0.72, -0.44, can2], [-0.84, -0.3, can1]]) k.cyl(0.033, 0.033, 0.12, m, x, DY + 0.06, z, { seg: 14 });
  k.box(0.4, 0.05, 0.4, box, -0.3, DY + 0.025, -0.38, { r: 0.004, rot: [0, 0.3, 0] });   // a takeaway box
  k.tube([[-0.9, DY + 0.01, -0.4], [-1.1, 0.4, -0.45], [-1.2, 0.02, -0.2], [-0.6, 0.02, 0.2], [0.2, 0.02, 0.5]], 0.008, cable, { segs: 24, radial: 5 }); k.tube([[0.6, DY + 0.01, -0.45], [1.0, 0.3, -0.5], [1.3, 0.02, -0.1], [1.9, 0.02, 0.6]], 0.008, cable, { segs: 20, radial: 5 });
  // the office chair (seat top 0.5) behind the desk
  const CH0 = new T.Vector3(0, 0, -0.95), chair = k.group(CH0.x, 0, CH0.z, 0), ckk = makeKit(T, chair); ckk.box(0.5, 0.08, 0.48, chairM, 0, 0.46, 0, { r: 0.03 }); ckk.box(0.48, 0.62, 0.07, chairM, 0, 0.86, -0.27, { r: 0.03, rot: [-0.12, 0, 0] }); ckk.cyl(0.03, 0.03, 0.36, steel, 0, 0.24, 0, { seg: 10 });
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; ckk.box(0.3, 0.03, 0.04, steel, 0.14 * Math.cos(a), 0.05, 0.14 * Math.sin(a), { r: 0.005, rot: [0, -a, 0] }); ckk.sph(0.028, blk, 0.28 * Math.cos(a), 0.028, 0.28 * Math.sin(a)); }
  // shelves of old hardware, a poster, a server tower with blinking lights
  { const s = k.group(-1.9, 0, BZ + 0.25, 0); const sk = makeKit(T, s); for (const y of [0.5, 1.1, 1.7]) sk.box(0.9, 0.03, 0.34, steel, 0, y, 0, { r: 0.004 }); for (const x of [-0.45, 0.45]) sk.box(0.03, 1.9, 0.34, steel, x, 0.95, 0, { r: 0.004 });
    for (const [x, y, w, h] of [[-0.2, 0.5, 0.35, 0.22], [0.2, 0.5, 0.3, 0.3], [-0.15, 1.1, 0.45, 0.16], [0.25, 1.1, 0.2, 0.34], [0, 1.7, 0.6, 0.2]]) sk.box(w, h, 0.28, blk, x, y + 0.015 + h / 2, 0, { r: 0.01 }); }
  const LEDS = []; { const s = k.group(1.55, 0, BZ + 0.35, -0.2); const sk = makeKit(T, s); sk.box(0.45, 1.3, 0.55, blk, 0, 0.65, 0, { r: 0.02 }); for (let i = 0; i < 12; i++) { const m = basic(T, i % 3 ? '#3aff7a' : '#ff5a3a'); const b = new T.Mesh(new T.BoxGeometry(0.02, 0.02, 0.01), m); b.position.set(-0.15 + (i % 4) * 0.1, 0.35 + Math.floor(i / 4) * 0.3, 0.28); b.userData.noInk = true; b.userData.noCheck = true; s.add(b); LEDS.push(b); } }
  const set = (u = {}) => { draw(u); const t = u.t ?? 0; LEDS.forEach((b, i) => (b.visible = hash(i * 7 + Math.floor(t * 6)) > 0.35)); };
  set({ t: 0 });
  const marks = { hacker: new T.Vector3(CH0.x, 0, CH0.z + 0.08), seatY: 0.5, keys: new T.Vector3(KB.x, DY + 0.03, KB.z), deskY: DY, deskFront: 0.05, screen: new T.Vector3(0, SY, BZ + 0.08) };
  return done(g, { kind: 'hack05', bg: new T.Color('#040a08'), set, marks, chair, classes: { wall: [wall, wallD], metal: [steel, can1, can2], paint: [blk, chairM], wood: [desk], grit: [floor], paper: [box] }, mirror: [] }); }

// ================================================================ THE UNIVERSITY
export async function university(T, o = {}) { const g = new T.Group(); g.name = 'uni05'; const k = makeKit(T, g), FZ = -4.0;
  const stone = std(T, '#d8ccb4', { roughness: 0.85 }), stoneD = std(T, '#b8ac94', { roughness: 0.85 }), pave = std(T, '#c8c0b0', { roughness: 0.9 }), oak = std(T, '#6a4024', { roughness: 0.55 }), oakD = std(T, '#4a2c18', { roughness: 0.55 }), brass = std(T, '#d8a838', { roughness: 0.3, metalness: 0.8 }),
    grass = std(T, '#6a9a42', { roughness: 0.95 }), hedge = std(T, '#3f7a34', { roughness: 0.95 }), glass = std(T, '#7fa0c0', { roughness: 0.08 }), hall = basic(T, '#ffcf8a');
  const flag = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#cfc6b6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a89e8c'; x.lineWidth = 5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); for (let j = 0; j < 8; j++) { const xo = (j + (i % 2) * 0.5) * w / 8; x.beginPath(); x.moveTo(xo, i * h / 8); x.lineTo(xo, (i + 1) * h / 8); x.stroke(); } } });
  flag.wrapS = flag.wrapT = T.RepeatWrapping; flag.repeat.set(5, 4); const court = new T.Mesh(new T.PlaneGeometry(14, 12).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: flag, roughness: 0.9 })); court.position.set(0, 0.01, 1.8); court.receiveShadow = true; court.userData.inkClass = 'silhouette'; g.add(court);
  k.box(80, 0.1, 60, grass, 0, -0.05, 0, { r: 0, cls: 'silhouette', cast: false });
  // the building: wall with coursed stone, a plinth, columns, entablature, pediment
  const ashlar = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#d8ccb4'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { x.fillStyle = `rgba(${140 + r() * 60},${120 + r() * 50},${90 + r() * 40},.18)`; x.fillRect((j + (i % 2) * 0.5) * w / 6, i * h / 16, w / 6, h / 16); }
    x.strokeStyle = '#a8987c'; x.lineWidth = 4; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(0, i * h / 16); x.lineTo(w, i * h / 16); x.stroke(); for (let j = 0; j < 6; j++) { const xo = (j + (i % 2) * 0.5) * w / 6; x.beginPath(); x.moveTo(xo, i * h / 16); x.lineTo(xo, (i + 1) * h / 16); x.stroke(); } } });
  ashlar.wrapS = ashlar.wrapT = T.RepeatWrapping; ashlar.repeat.set(4, 2); const wallM = new T.MeshStandardMaterial({ map: ashlar, roughness: 0.85 });
  // the facade with a doorway hole (x -1.3..1.3, y 0..3.8)
  { const s = new T.Shape(); s.moveTo(-14, 0); s.lineTo(14, 0); s.lineTo(14, 9); s.lineTo(-14, 9); s.closePath(); const hole = new T.Path(); hole.moveTo(-1.3, 0.001); hole.lineTo(1.3, 0.001); hole.lineTo(1.3, 3.8); hole.absarc(0, 3.8, 1.3, 0, PI, false); hole.lineTo(-1.3, 0.001); s.holes.push(hole);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }); geo.translate(0, 0, -0.6); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 7, uv.getY(i) / 4.5); const m = new T.Mesh(geo, wallM); m.position.set(0, 0, FZ); m.castShadow = m.receiveShadow = true; m.userData.inkClass = 'silhouette'; g.add(m); }
  // the hall inside: warm glow, a floor, a far wall with a noticeboard
  k.box(3.0, 0.05, 4, pave, 0, 0.0, FZ - 2.6, { r: 0, cast: false }); const hb = new T.Mesh(new T.PlaneGeometry(4, 5), hall); hb.position.set(0, 2.4, FZ - 4.4); hb.userData.noInk = true; g.add(hb); for (const s of [-1, 1]) k.box(0.1, 5, 4, stoneD, s * 1.5, 2.5, FZ - 2.6, { r: 0, cast: false });
  k.box(3.0, 0.1, 4, stoneD, 0, 5.0, FZ - 2.6, { r: 0, cast: false });
  // arch trim around the door
  k.box(0.3, 3.8, 0.2, stoneD, -1.45, 1.9, FZ + 0.08, { r: 0.02 }); k.box(0.3, 3.8, 0.2, stoneD, 1.45, 1.9, FZ + 0.08, { r: 0.02 }); k.tube([...Array(13)].map((_, i) => { const a = i / 12 * PI; return [1.45 * Math.cos(a), 3.8 + 1.45 * Math.sin(a), FZ + 0.08]; }), 0.15, stoneD, { segs: 24, radial: 8 });
  // the doors: two oak leaves hinged at x = +-1.3, swinging outward (+z)
  const leaves = [-1, 1].map((s) => { const h = k.group(s * 1.28, 0, FZ + 0.02, 0); const hk = makeKit(T, h); hk.box(1.26, 3.76, 0.09, oak, -s * 0.64, 1.89, 0.045, { r: 0.01 }); for (const y of [0.8, 2.0, 3.1]) hk.box(0.95, 0.8, 0.03, oakD, -s * 0.64, y, 0.1, { r: 0.01 });
    hk.cyl(0.03, 0.03, 0.28, brass, -s * 1.12, 1.35, 0.14, { seg: 10 }); h.userData.s = s; return h; });
  // columns and the portico
  for (const x of [-5.6, -3.6, 3.6, 5.6]) { k.cyl(0.36, 0.42, 6.4, stone, x, 3.2, FZ + 1.2, { seg: 20 }); k.box(1.0, 0.3, 1.0, stoneD, x, 0.15, FZ + 1.2, { r: 0.02 }); k.box(1.0, 0.3, 1.0, stoneD, x, 6.55, FZ + 1.2, { r: 0.02 }); }
  k.box(13.4, 1.0, 2.0, stone, 0, 7.2, FZ + 0.6, { r: 0.03 }); const sign = canvasTex(T, 1024, 96, (x, w, h) => { x.fillStyle = '#d8ccb4'; x.fillRect(0, 0, w, h); txt(x, 'U N I V E R S I T Y', 62, w / 2, h / 2 + 4, '#6a5a44'); });
  k.box(8, 0.75, 0.02, printed(T, sign, { rough: 0.8 }), 0, 7.2, FZ + 1.61, { r: 0, cast: false });
  { const s = new T.Shape(); s.moveTo(-7.0, 0); s.lineTo(0, 2.2); s.lineTo(7.0, 0); s.closePath(); k.ext(s, 1.8, stone, 0, 7.7, FZ + 0.6, { bevel: 0.03 }); }
  // windows left and right
  for (const x of [-10.5, -8.2, 8.2, 10.5]) for (const y of [2.2, 5.6]) { k.box(1.2, 1.9, 0.05, glass, x, y, FZ + 0.01, { r: 0.01, cast: false }); k.box(1.4, 0.14, 0.2, stoneD, x, y - 1.02, FZ + 0.08, { r: 0.01 }); k.box(0.07, 1.9, 0.08, stoneD, x, y, FZ + 0.03, { r: 0 }); }
  // lawns, hedges, trees, lamp posts, a notice board, a bike rack
  for (const s of [-1, 1]) { k.box(5.6, 0.7, 0.7, hedge, s * 5.2, 0.35, FZ + 2.6, { r: 0.2 }); }
  const crowns = []; for (const [x, z, s, sd] of [[-9, -1, 1.2, 11], [9.5, -1.5, 1.3, 12], [-13, 3, 1.1, 13], [12.5, 4, 1.0, 14]]) crowns.push(tree(T, k, x, z, s, sd));
  for (const x of [-3.2, 3.2]) await put(T, g, 'street_lamp_old', x, 0, 0.9, 0);
  { const b = k.group(-4.2, 0, -1.6, 0.3); const bk = makeKit(T, b); for (const x of [-0.7, 0.7]) bk.box(0.08, 1.7, 0.08, oak, x, 0.85, 0, { r: 0.01 }); const nb = canvasTex(T, 512, 320, (x, w, h) => { x.fillStyle = '#b8884a'; x.fillRect(0, 0, w, h); const r = K.rng(2); for (let i = 0; i < 9; i++) { x.fillStyle = ['#ffffff', '#ffd23a', '#ff9ac8', '#9ad8ff'][i % 4]; x.save(); x.translate(40 + (i % 3) * 160 + r() * 30, 40 + Math.floor(i / 3) * 95 + r() * 20); x.rotate((r() - 0.5) * 0.2); x.fillRect(0, 0, 120, 80); x.fillStyle = '#5a5a6a'; for (let q = 0; q < 4; q++) x.fillRect(12, 16 + q * 14, 70 + r() * 30, 5); x.restore(); } });
    bk.box(1.5, 0.95, 0.06, printed(T, nb, { rough: 0.8 }), 0, 1.3, 0.02, { r: 0.01 }); }
  const set = (u = {}) => { const d = clamp(u.door ?? 0); leaves.forEach((h) => { h.rotation.y = h.userData.s * 1.45 * ease(0, 1, d); }); crowns.forEach((c, i) => { c.rotation.z = 0.015 * Math.sin((u.t ?? 0) * 1.2 + i); }); };
  set({});
  const marks = { inside: new T.Vector3(0.0, 0, FZ - 1.2), door: new T.Vector3(0, 0, FZ), out: new T.Vector3(0.3, 0, FZ + 2.6), front: new T.Vector3(0.35, 0, FZ + 3.5) };
  return done(g, { kind: 'uni05', indoors: false, set, marks, floorY: 0, leaves, classes: { stone: [stone, stoneD, pave, wallM], wood: [oak, oakD], metal: [brass], soil: [grass, hedge] }, mirror: [] }); }

// ================================================================ PROPS
export function gavel(T) { const g = new T.Group(); g.name = 'gavel05'; const k = makeKit(T, g), w = std(T, '#7a4a28', { roughness: 0.45 }), wl = std(T, '#a8703c', { roughness: 0.45 }), br = std(T, '#d8a838', { roughness: 0.3, metalness: 0.8 });
  k.cyl(0.013, 0.016, 0.26, w, 0.1, 0, 0, { rot: [0, 0, PI / 2], seg: 12 }); const H = new T.Vector3(0.235, 0, 0); k.cyl(0.042, 0.042, 0.14, wl, H.x, 0, 0, { seg: 18 }); for (const s of [-1, 1]) k.cyl(0.045, 0.045, 0.018, br, H.x, s * 0.055, 0, { seg: 18 });
  g.userData.head = H; noChk(g); return g; }
const STK = (T, i) => once(T, 'stk' + i, () => canvasTex(T, 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; rr(x, 2, 2, w - 4, h - 4, 18, '#ffffff'); x.save(); x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 12); x.clip(); adIcon(x, i * 5 + 1, w / 2, h / 2, w - 20); x.restore(); }));
const SLOTS = (() => { const out = []; const r = K.rng(12); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) out.push([-0.12 + i * 0.08 + (r() - 0.5) * 0.02, -0.11 - j * 0.066 + (r() - 0.5) * 0.015, (r() - 0.5) * 0.5]); return out; })();
export function schoolBag(T) { const g = new T.Group(); g.name = 'schoolBag05'; const k = makeKit(T, g), cloth = std(T, '#2f5ad0', { roughness: 0.9 }), clothD = std(T, '#2446a8', { roughness: 0.9 }), zip = std(T, '#d8d8e0', { roughness: 0.3, metalness: 0.7 });
  const B = k.group(0, -0.05, 0, 0), bk = makeKit(T, B); bk.box(0.34, 0.40, 0.15, cloth, 0, -0.2, 0, { r: 0.06 }); bk.tube([[-0.15, -0.02, 0.07], [0, 0.0, 0.078], [0.15, -0.02, 0.07]], 0.006, zip, { segs: 10, radial: 5 });
  k.tube([[-0.05, -0.05, 0], [-0.04, -0.005, 0], [0, 0.008, 0], [0.04, -0.005, 0], [0.05, -0.05, 0]], 0.009, clothD, { segs: 14, radial: 6 });
  for (const s of [-1, 1]) bk.tube([[s * 0.1, -0.02, -0.08], [s * 0.12, -0.2, -0.11], [s * 0.1, -0.38, -0.08]], 0.014, clothD, { segs: 10, radial: 6 });
  const stk = SLOTS.map((sl, i) => { const m = new T.Mesh(new T.PlaneGeometry(0.068, 0.068), new T.MeshStandardMaterial({ map: STK(T, i), transparent: true, alphaTest: 0.3, roughness: 0.5 })); m.position.set(sl[0], sl[1] - 0.05, 0.0752 + 0.0004 * (i % 3)); m.rotation.z = sl[2]; m.userData.noInk = true; m.userData.noCheck = true; B.add(m); return m; });
  g.userData.set = (u = {}) => { const n = u.n ?? 8; stk.forEach((m, i) => { const k2 = clamp(n - i); m.visible = k2 > 0.02; m.scale.setScalar(k2 >= 1 ? 1 : 0.4 + 0.6 * k2); m.position.z = 0.0752 + 0.0004 * (i % 3) + 0.02 * (1 - k2); }); };
  g.userData.slot = (i) => { const sl = SLOTS[Math.min(SLOTS.length - 1, i)]; return new T.Vector3(sl[0], sl[1] - 0.1, 0.08); };
  g.userData.set({}); noChk(g); return g; }
export function sticker(T, i) { const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(0.068, 0.068), new T.MeshStandardMaterial({ map: STK(T, i), transparent: true, alphaTest: 0.3, roughness: 0.5, side: T.DoubleSide })); m.userData.noInk = true; g.add(m); noChk(g); return g; }
export function laptop(T) { const g = new T.Group(); g.name = 'laptop05'; const k = makeKit(T, g), al = std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.7 }), dk = std(T, '#5a5e68', { roughness: 0.4 });
  k.box(0.33, 0.012, 0.23, al, 0, -0.005, 0, { r: 0.006 }); k.box(0.33, 0.01, 0.23, al, 0, 0.007, 0, { r: 0.006 }); k.box(0.2, 0.003, 0.004, dk, 0, 0.001, 0.115, { r: 0 });
  const lg = new T.Mesh(new T.PlaneGeometry(0.05, 0.05).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: STK(T, 3), transparent: true, alphaTest: 0.3, roughness: 0.4 })); lg.position.y = 0.0125; lg.userData.noInk = true; g.add(lg);
  g.userData.grip = new T.Vector3(0, 0, -0.1); noChk(g); return g; }
export function pixel(T) { const g = new T.Group(); g.name = 'pixel05'; const m = new T.MeshBasicMaterial({ color: '#ffe040', toneMapped: false }); const c = new T.Mesh(new T.BoxGeometry(0.022, 0.022, 0.022), m); c.userData.noInk = true; g.add(c);
  const ht = once(T, 'halo05', () => canvasTex(T, 128, 128, (x, w, h) => { const gr = x.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,240,150,1)'); gr.addColorStop(0.25, 'rgba(255,220,80,.55)'); gr.addColorStop(1, 'rgba(255,200,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }));
  const halo = new T.Sprite(new T.SpriteMaterial({ map: ht, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(0.14); g.add(halo); ghost(halo);
  g.userData.set = (u = {}) => { const t = u.t ?? 0, k2 = u.k ?? 1; c.rotation.set(0.5 + t * 0.9, 0.7 + t * 1.3, 0); halo.scale.setScalar((0.08 + 0.08 * k2) * (1 + 0.08 * Math.sin(t * 7))); halo.material.opacity = k2; m.color.setRGB(1, 0.88 + 0.12 * k2, 0.25 + 0.4 * k2); };
  noChk(g); return g; }
export function hood(T) { const g = new T.Group(); g.name = 'hood05'; const m = std(T, '#2a2c30', { roughness: 0.92, side: T.DoubleSide }), mi = std(T, '#141518', { roughness: 0.95, side: T.DoubleSide });
  // a deep cowl: a sphere cap open at the front (z+), a little taller than wide, lip turned in; inside dark
  const geo = new T.SphereGeometry(0.152, 28, 20, PI * 0.16, PI * 1.68, 0, PI * 0.8); geo.rotateY(PI / 2); geo.scale(1.0, 1.14, 1.12); const o = new T.Mesh(geo, m); o.castShadow = true; g.add(o);
  const gi = new T.SphereGeometry(0.145, 24, 16, PI * 0.16, PI * 1.68, 0, PI * 0.8); gi.rotateY(PI / 2); gi.scale(1.0, 1.14, 1.12); const ii = new T.Mesh(gi, mi); g.add(ii);
  const lip = new T.Mesh(new T.TorusGeometry(0.128, 0.016, 8, 30, PI * 1.35), m); lip.rotation.set(0, 0, -PI * 0.175); lip.position.set(0, 0.0, 0.118); lip.scale.set(0.98, 1.14, 1); g.add(lip);
  noChk(g); return g; }
export function cursor(T) { const t = once(T, 'cursor05', () => canvasTex(T, 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.strokeStyle = INKC; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); x.moveTo(20, 10); x.lineTo(20, 100); x.lineTo(42, 78); x.lineTo(58, 114); x.lineTo(72, 108); x.lineTo(56, 72); x.lineTo(86, 72); x.closePath(); x.fill(); x.stroke(); }));
  const m = new T.Mesh(new T.PlaneGeometry(0.2, 0.2), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false, side: T.DoubleSide })); m.renderOrder = 21; const g = new T.Group(); g.add(m); ghost(g); return g; }
export const popCard = (T, s, bg, fg, h) => pill(T, s, bg, fg, h);
export const coin = (T) => coin0(T);
export const qmark = (T) => qmark0(T);
