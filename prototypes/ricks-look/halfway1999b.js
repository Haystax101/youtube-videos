// halfway1999b.js: second-half sets and props for ep 079 "The strangest name change ever: a town renamed after a website" (agent B, beats 6-10).
// Studio-finish sets in the pizza2018b.js manner: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint
// (studio.js lays scanned surfaces over it: every set's userData carries classes + mirror), canvas text, a few pack models (shopfronts, lamps,
// benches, hydrant, taxi). 1 unit = 1 m, y up, floor y = 0, people face +z, the camera side (+z) is open unless a set says otherwise. Every
// update / set() is a pure function of its arguments (frames render out of order). NO real logo anywhere: the buyer is the invented BIGGER CO.
// (an abstract ring-and-arrow mark); "HALF.COM" appears only as plain text, as on the real town signs (it is the story).
//
//   import * as HB from '../../prototypes/ricks-look/halfway1999b.js';
// ---- SETS (Groups for X.addSet; light kinds for X.LOOK from HB.lookFor(T)) ----
//   HB.newsroom(T)   a TV news studio (LOOK 'news79'): the anchor desk (top 0.76, x -1.1..1.1, z -1.45..-0.65) with WORLD NEWS and a scrolling
//     TOWN BECOMES WEBSITE ticker on its front, the anchor's spot behind it, the video wall behind her (3 x 4 monitors, x -1.4..1.4, y 0.9..3.2,
//     a city on every one, all showing the HALF.COM town sign), the FREE ADVERTS counter over the wall (y 3.6), two studio cameras on pedestals,
//     a lamp truss, a glossy floor. userData.set({ t, tick (seconds of ticker scroll), wall (0..1 monitors on, from behind her head outward),
//     n (the counter), glow (0..1 counter flash) }). marks: anchor, deskY, wall (centre), counter, camA / camB (pedestal spots), ticker.
//   HB.street(T)     (async) a shopping street in daylight (LOOK 'street79'): a sidewalk along x (z -2 shop line .. 2.6 kerb), the road (to z 9) and
//     the far side. TOM'S SHOES (shopfront, x 0), two more shops, a green newspaper kiosk (x -3.6) with racks of papers and TOWN BECOMES WEBSITE
//     posters, lamps, a bench, a hydrant, a bin, a parked taxi, a car driving past. userData.set({ t, car (x of the passing car, or null) }).
//     marks: seller (in front of the kiosk), kiosk, owner / friend (outside TOM'S SHOES), walkA / walkB (the friend's walk, toward -x),
//     askers [4] (passers-by along the walk), kerbZ.
//   HB.tower(T)      (async) a plaza at the foot of a giant glass tower (LOOK 'tower79'): 170 m curtain wall, the BIGGER CO. mark on the crown
//     and over the revolving door, side towers, flags, planters, a window-cleaning cradle. userData.set({ t, cradle (0..1 down the facade) }).
//     marks: exec (plaza, 8 m in front of the door), door, top (the crown mark), walkers [[from, to], ...].
//   HB.records(T)    the county records room (LOOK 'records79'): the framed OFFICIAL MAP (BAKER COUNTY, OREGON) with HALFWAY on it, the desk (top 0.76)
//     with the open state record book (HALFWAY highlighted), filing cabinets, window, banker's lamp, flag. userData.set({ t, circle (0..1 the red
//     ring drawn round HALFWAY), page (0..1 a page turning over, right to left), glow (0..1 the highlight pulse) }).
//     marks: clerk (behind the desk, faces +z), deskY, map (HALFWAY on the map), line (the HALFWAY line in the book), book.
//   HB.signField(T)  a stand-in only for agent A's town sign (LOOK 'day'): grass, fence, mountains, the wooden HALF.COM sign on two posts.
//     marks: sign (board centre), painter, farmer.
// ---- PROPS ----
//   HB.paper(T, i)       an open broadsheet, 0.58 x 0.4, facing +z, headline TOWN BECOMES WEBSITE (masthead i). userData.grip = [left, right] edge points.
//   HB.cheque(T)         the giant cheque 0.95 x 0.46 facing +z: PAY HALF.COM $300,000,000+. userData.set({ n (0..1 the digits rolling up), sold (0..1
//     the SOLD stamp slamming on) }); userData.grip = [left, right] edge points.
//   HB.brush(T, col)     a sign painter's brush, origin at the grip, bristles up +y.
//   HB.note(T)           a banknote (0.155 x 0.066), facing +z.       HB.qmark(T) a big "?" card (faceCam it).
//   HB.forehead(T, c, text) paints `text` on a 3D person's forehead (a thin curved decal on the head bone); returns the decal.
//   HB.chip / pill: PB.pill from pizza2018b.js.
//   HB.lookFor(T) -> the four light kinds above.
import { makeKit } from './interiors.js';
import * as K from './kit.js';
import * as A from './assets.js';
import { attach, pill as pbPill } from './pizza2018b.js';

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
const fit = (x, s, px, maxW) => { x.font = font(px); const w = x.measureText(s).width; return w > maxW ? Math.floor(px * maxW / w) : px; };
const comma = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const cache = new WeakMap(), once = (T, k, f) => { let m = cache.get(T); if (!m) cache.set(T, (m = {})); return (m[k] ??= f()); };
const vn = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
async function model(name, o = {}) { try { return await A.loadModel(name, { fallback: false, ...o }); } catch (e) { return null; } }
// put a loaded model so its box centre sits at x, its front face (max z) at zf, base on y 0 (yaw PI turns it round first)
function seat(T, m, x, zf, yaw = 0) { m.rotation.y = yaw; m.position.set(0, 0, 0); m.updateMatrixWorld(true); const b = new T.Box3().setFromObject(m); m.position.set(x - (b.min.x + b.max.x) / 2, -b.min.y, zf - b.max.z); m.updateMatrixWorld(true); return b; }

// ================================================================ LIGHT
const LOOKS = {
  news79: { base: 'night', fog: ['#101a3a', 18, 80], exp: 1.0, dir: vn(0.45, 0.95, 0.6), sun: [2.9, 2.75, 2.6], amb: [[0.34, 0.38, 0.66], [0.12, 0.12, 0.24]], haze: 0,
    bounce: { p: [0, 0.4, 0], col: [0.3, 0.38, 0.7] }, cast: { tint: [0.9, 0.9, 1.0], amb: '#7a80cc', rim: '#cfe0ff', lit: [1.35, 1.32, 1.42], shade: [0.44, 0.44, 0.7], side: 0.28, form: 0.95 }, dust: 0.15 },
  street79: { base: 'day', fog: ['#c8daee', 40, 420], exp: 0.94, dir: vn(0.55, 0.72, 0.42), sun: [3.5, 3.15, 2.55], amb: [[0.52, 0.60, 0.80], [0.30, 0.29, 0.24]], haze: 0,
    cast: { tint: [0.99, 0.96, 0.90], amb: '#a4a0cc', rim: '#fff2cc', lit: [1.5, 1.4, 1.22], shade: [0.58, 0.53, 0.76], side: 0.24, form: 0.9 }, dust: 0.25 },
  tower79: { base: 'dusk', fog: ['#e0b8a8', 60, 900], exp: 0.98, dir: vn(0.7, 0.42, 0.55), sun: [4.2, 3.0, 2.0], amb: [[0.50, 0.46, 0.70], [0.30, 0.24, 0.26]], haze: 0,
    cast: { tint: [1.0, 0.9, 0.8], amb: '#a08ab8', rim: '#ffd8a0', lit: [1.55, 1.25, 0.98], shade: [0.55, 0.44, 0.68], side: 0.3, form: 0.95 }, clouds: 'golden', dust: 0.2 },
  records79: { base: 'day', fog: ['#d8ccbc', 20, 80], exp: 1.0, dir: vn(-0.55, 0.6, 0.55), sun: [3.0, 2.7, 2.2], amb: [[0.42, 0.38, 0.42], [0.25, 0.2, 0.17]], haze: 0.05,
    windows: [{ c: [-2.6, 1.7, -2.55], w: 1.3, h: 1.4, col: [1.3, 1.18, 0.95] }], bounce: { p: [0, 0.4, 0], col: [0.6, 0.45, 0.3] },
    cast: { tint: [0.99, 0.91, 0.84], amb: '#9080a8', rim: '#ffdcb0', lit: [1.45, 1.25, 1.04], shade: [0.54, 0.46, 0.64], side: 0.3, form: 0.95 }, dust: 0.5 } };
export function lookFor(T) { const out = {}; for (const [k, q] of Object.entries(LOOKS)) out[k] = { ...q, dir: new T.Vector3(...q.dir) }; return out; }

// ================================================================ SHARED PICTURES
// the town sign as a TV picture: blue sky, pine hills, fields, the wooden sign reading HALF.COM on two posts
export function drawSignScene(x, w, h, o = {}) { const gr = x.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, '#4a8ae0'); gr.addColorStop(1, '#cfe6f8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = '#8aa0c8'; x.beginPath(); x.moveTo(0, h * 0.5); for (let i = 0; i <= 8; i++) x.lineTo(i * w / 8, h * (0.3 + 0.14 * hash(i + 2))); x.lineTo(w, h * 0.55); x.lineTo(0, h * 0.55); x.fill();
  x.fillStyle = '#eef4fa'; for (let i = 1; i < 8; i += 2) { const px = i * w / 8, py = h * (0.3 + 0.14 * hash(i + 2)); x.beginPath(); x.moveTo(px - w * 0.03, py + h * 0.04); x.lineTo(px, py); x.lineTo(px + w * 0.03, py + h * 0.04); x.fill(); }
  x.fillStyle = '#3e6a3a'; x.beginPath(); x.moveTo(0, h * 0.6); for (let i = 0; i <= 12; i++) x.lineTo(i * w / 12, h * (0.5 + 0.06 * hash(i + 9))); x.lineTo(w, h * 0.62); x.lineTo(0, h * 0.62); x.fill();
  x.fillStyle = '#8cbc54'; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#a8cc64'; for (let i = 0; i < 6; i++) x.fillRect(0, h * (0.66 + i * 0.06), w, h * 0.02);
  const sx = w * (o.cx ?? 0.5), sw = w * 0.56, sh = h * 0.3, sy = h * 0.34; x.fillStyle = '#6a4424'; x.fillRect(sx - sw * 0.38, sy + sh * 0.6, w * 0.025, h * 0.38); x.fillRect(sx + sw * 0.38 - w * 0.025, sy + sh * 0.6, w * 0.025, h * 0.38);
  rr(x, sx - sw / 2, sy, sw, sh, h * 0.02, '#8a5a30', Math.max(2, h * 0.012), '#3a2410'); rr(x, sx - sw / 2 + h * 0.025, sy + h * 0.025, sw - h * 0.05, sh - h * 0.05, h * 0.015, '#f4ead4');
  txt(x, 'HALF.COM', fit(x, 'HALF.COM', h * 0.15, sw * 0.82), sx, sy + sh * 0.42, '#1c5aa8'); txt(x, "AMERICA'S FIRST DOT COM CITY", fit(x, "AMERICA'S FIRST DOT COM CITY", h * 0.05, sw * 0.82), sx, sy + sh * 0.78, '#8a3a1a'); }
const signCanvas = (T) => once(T, 'signScene79', () => { const c = document.createElement('canvas'); c.width = 640; c.height = 360; drawSignScene(c.getContext('2d'), 640, 360); return c; });
// BIGGER CO.: an invented mark, a thick ring with an arrow breaking out of it to the upper right
export function drawMark(x, cx, cy, r, col = '#2a6ae8', col2 = '#ffffff') { x.save(); x.translate(cx, cy); x.lineCap = 'round'; x.strokeStyle = col; x.lineWidth = r * 0.26; x.beginPath(); x.arc(0, 0, r * 0.78, 0.2 * PI, 1.85 * PI); x.stroke();
  x.strokeStyle = col2 === '#ffffff' ? '#ffb020' : col2; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(-r * 0.25, r * 0.25); x.lineTo(r * 0.8, -r * 0.8); x.stroke(); x.fillStyle = x.strokeStyle; x.beginPath(); x.moveTo(r * 1.02, -r * 1.02); x.lineTo(r * 0.38, -r * 0.86); x.lineTo(r * 0.86, -r * 0.38); x.closePath(); x.fill(); x.restore(); }

// ================================================================ PROPS
const MAST = [['THE MORNING POST', '#17121c'], ['WORLD DAILY', '#1c3a8a'], ['LE JOURNAL', '#8a1c1c'], ['THE HERALD STAR', '#17121c']];
export function paper(T, i = 0) { const g = new T.Group(); g.name = 'paper79'; const W = 0.58, H = 0.4;
  const tex = once(T, 'paper79_' + i, () => canvasTex(T, 1160, 800, (x, w, h) => { x.fillStyle = '#f2eee2'; x.fillRect(0, 0, w, h); const [mn, mc] = MAST[i % MAST.length];
    txt(x, mn, fit(x, mn, 84, w - 80), w / 2, 62, mc); x.fillStyle = INKC; x.fillRect(30, 112, w - 60, 5); x.fillRect(30, 124, w - 60, 2); txt(x, 'TOWN BECOMES', 132, w / 2, 218, INKC); txt(x, 'WEBSITE', 150, w / 2, 350, '#c8261c');
    x.drawImage(signCanvas(T), 40, 440, 540, 304); x.strokeStyle = INKC; x.lineWidth = 4; x.strokeRect(40, 440, 540, 304);
    txt(x, 'Halfway, Oregon is now', 34, 870, 470, INKC); txt(x, 'HALF.COM', 64, 870, 530, '#1c5aa8'); x.fillStyle = 'rgba(40,30,30,.55)'; for (let r = 0; r < 11; r++) for (let c = 0; c < 2; c++) x.fillRect(620 + c * 265, 580 + r * 18, 240 - (r % 4 === 3 ? 90 : 0), 7);
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(w / 2 - 3, 0, 6, h); }));
  const face = printed(T, tex, { rough: 0.85 }), back = std(T, '#e8e2d2', { roughness: 0.9 });
  const geo = new T.PlaneGeometry(W, H, 8, 1); { const p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const u = p.getX(j) / (W / 2); p.setZ(j, -0.03 * (1 - u * u) + 0.012 * Math.abs(u)); } geo.computeVertexNormals(); }   // a soft fold at the spine
  const f = new T.Mesh(geo, face); f.castShadow = true; g.add(f); const b = new T.Mesh(geo, back); b.rotation.y = PI; b.position.z = -0.002; g.add(b);
  g.userData.grip = [new T.Vector3(-W / 2 + 0.02, 0.04, 0), new T.Vector3(W / 2 - 0.02, 0.04, 0)]; g.userData.W = W; g.userData.H = H; noChk(g); return g; }
export function note(T) { const g = new T.Group(); g.name = 'note79'; const tex = once(T, 'note79', () => canvasTex(T, 310, 132, (x, w, h) => { x.fillStyle = '#b8d8a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a6a3a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#e0f0d4'; x.beginPath(); x.ellipse(w / 2, h / 2, 40, 46, 0, 0, TAU); x.fill(); txt(x, '20', 44, 40, 34, '#2a5a2a'); txt(x, '20', 44, w - 40, h - 32, '#2a5a2a'); txt(x, '$', 54, w / 2, h / 2 + 2, '#2a5a2a'); }));
  const m = new T.Mesh(new T.PlaneGeometry(0.155, 0.066), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); m.castShadow = true; g.add(m); noChk(g); return g; }
export function qmark(T) { const t = once(T, 'qmark79', () => canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = font(230); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = INKC; x.strokeText('?', 128, 140); x.fillStyle = '#ffd23a'; x.fillText('?', 128, 140); }));
  const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.34), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false, side: T.DoubleSide })); m.renderOrder = 21; const g = new T.Group(); g.add(m); ghost(g); return g; }
export const pill = pbPill;
// a sign painter's brush (origin at the grip, bristles toward +y) with wet paint on the tip
export function brush(T, col = '#1c5aa8') { const g = new T.Group(); g.name = 'brush79'; const k = makeKit(T, g); k.cyl(0.011, 0.013, 0.2, std(T, '#c8402a', { roughness: 0.5 }), 0, 0.02, 0, { seg: 10 }); k.cyl(0.014, 0.012, 0.035, std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.7 }), 0, 0.135, 0, { seg: 10 });
  k.cyl(0.013, 0.004, 0.06, std(T, '#e8c890', { roughness: 0.9 }), 0, 0.18, 0, { seg: 10 }); k.cyl(0.0095, 0.003, 0.03, std(T, col, { roughness: 0.4 }), 0, 0.198, 0, { seg: 10 }); noChk(g); return g; }
// the giant cheque: the amount rolls up from $0 to $300,000,000+, then SOLD slams on
export function cheque(T) { const g = new T.Group(); g.name = 'cheque79'; const W = 0.95, H = 0.46, k = makeKit(T, g), live = liveTex(T, 1140, 552);
  const draw = (n, sold) => { const key = Math.round(n * 60) + '|' + Math.round(sold * 30); if (live.key === key) return; live.key = key; const x = live.x, w = 1140, h = 552;
    x.fillStyle = '#f6f2e4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { x.beginPath(); x.arc(w / 2, h * 2.2, 300 + i * 40, 0, TAU); x.strokeStyle = 'rgba(80,120,200,.07)'; x.lineWidth = 8; x.stroke(); }
    x.fillStyle = '#1c3a8a'; x.fillRect(0, 0, w, 84); drawMark(x, 60, 42, 27, '#ffffff', '#ffb020'); txt(x, 'BIGGER CO.', 46, 108, 45, '#ffffff', 'left'); txt(x, 'No. 000001', 30, w - 30, 45, '#cfe0ff', 'right');
    txt(x, 'PAY', 44, 40, 150, '#5a6478', 'left'); txt(x, 'HALF.COM', 82, 150, 150, INKC, 'left'); x.fillStyle = '#5a6478'; x.fillRect(150, 200, 620, 4);
    const v = Math.round(300000000 * Math.pow(clamp(n), 0.6) / 1000) * 1000, s = '$' + comma(v) + (n >= 1 ? '+' : ''); rr(x, 30, 236, w - 60, 170, 20, '#ffffff', 6, '#1c3a8a'); txt(x, s, fit(x, '$300,000,000+', 140, w - 120), w / 2, 325, n >= 1 ? '#0a7a3a' : INKC);
    txt(x, 'THREE HUNDRED MILLION DOLLARS', 36, 40, 450, n >= 1 ? INKC : 'rgba(0,0,0,0)', 'left');
    x.strokeStyle = '#1c2a6a'; x.lineWidth = 5; x.beginPath(); x.moveTo(760, 500); for (let i = 0; i < 12; i++) x.quadraticCurveTo(770 + i * 26, 460 + 50 * hash(i), 782 + i * 26, 495 + 12 * Math.sin(i)); x.stroke(); x.fillStyle = '#5a6478'; x.fillRect(740, 516, 370, 3);
    if (sold > 0) { const sc = lerp(2.4, 1, clamp(sold)), a = clamp(sold * 1.6); x.save(); x.globalAlpha = a; x.translate(w * 0.5, 330); x.rotate(-0.14); x.scale(sc, sc); x.strokeStyle = '#d8261c'; x.lineWidth = 16; x.strokeRect(-230, -90, 460, 180); x.lineWidth = 6; x.strokeRect(-208, -70, 416, 140);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-206, -68, 412, 136); txt(x, 'SOLD', 150, 0, 8, '#d8261c'); x.restore(); }
    live.t.needsUpdate = true; };
  const face = new T.MeshStandardMaterial({ map: live.t, roughness: 0.7 }), back = std(T, '#e8e2d2', { roughness: 0.8 });
  k.box(W, H, 0.012, [back, back, back, back, face, back], 0, 0, 0, { r: 0.004 }); draw(0, 0);
  g.userData.set = (u = {}) => draw(u.n ?? 0, u.sold ?? 0); g.userData.grip = [new T.Vector3(-W / 2 + 0.03, 0.02, 0.0), new T.Vector3(W / 2 - 0.03, 0.02, 0.0)]; g.userData.W = W; g.userData.H = H; noChk(g); return g; }
// a shop name painted on a 3D person's forehead: a thin band curved round the brow, on the head bone (it follows every turn of the head)
export function forehead(T, c, text = "TOM'S SHOES", o = {}) { const tex = canvasTex(T, 512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.lineJoin = 'round'; const px = fit(x, text, 96, w - 30); x.font = font(px); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 12; x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeText(text, w / 2, h / 2 + 4); x.fillStyle = o.col || '#d8261c'; x.fillText(text, w / 2, h / 2 + 4); });
  const R = o.r ?? 0.104, ang = o.ang ?? 1.05, geo = new T.CylinderGeometry(R, R, o.h ?? 0.034, 24, 1, true, -ang / 2, ang);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.renderOrder = 5; m.castShadow = false;
  m.userData.noInk = true; m.userData.noCheck = true; m.userData.noContact = true; m.userData.noFit = true;
  const h = new T.Group(); h.add(m); m.rotation.y = 0; m.scale.set(o.sx ?? 1.0, 1, o.sz ?? 1.0); attach(T, c, 'Head', h, o.off || [0, 0.068, o.dz ?? 0]); return m; }

// ================================================================ SETS
// ---- the TV news studio --------------------------------------------------------------------------------------------------------------
export function newsroom(T) { const g = new T.Group(); g.name = 'news79'; const k = makeKit(T, g), BZ = -3.2, DY = 0.76;
  const floorT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#1a2040'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,150,255,.25)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } });
  floorT.wrapS = floorT.wrapT = T.RepeatWrapping; floorT.repeat.set(8, 6); const floor = std(T, '#ffffff', { map: floorT, roughness: 0.25 });
  const navy = std(T, '#1a2450', { roughness: 0.7 }), navyL = std(T, '#2a3a78', { roughness: 0.6 }), steel = std(T, '#8a94a8', { roughness: 0.35, metalness: 0.6 }), blk = std(T, '#16161e', { roughness: 0.5 }), wood = std(T, '#8a92aa', { roughness: 0.3 }), red = std(T, '#c8261c', { roughness: 0.5 });
  k.box(16, 0.1, 12, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(16, 6, 0.2, navy, 0, 3, BZ - 0.1, { r: 0, cast: false }); k.box(0.2, 6, 12, navy, -5.2, 3, 1, { r: 0, cast: false }); k.box(0.2, 6, 12, navy, 5.4, 3, 1, { r: 0, cast: false });
  // LED strips and side panels on the back wall
  for (let i = 0; i < 8; i++) { const x0 = (i < 4 ? -4.6 : 2.2) + (i % 4) * 0.8, s = k.box(0.05, 3.8, 0.03, basic(T, i % 2 ? '#5aa0ff' : '#ff5a6a'), x0, 2.1, BZ + 0.02, { r: 0, cast: false }); ghost(s); }
  for (const x0 of [-2.6, 2.6]) k.box(0.8, 4.2, 0.08, navyL, x0, 2.3, BZ + 0.06, { r: 0.02, cast: false });
  // the world-map flat, camera-left
  const mapT = canvasTex(T, 1024, 640, (x, w, h) => { x.fillStyle = '#18306a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,180,255,.5)'; const r = K.rng(7); for (let i = 0; i < 900; i++) { const u = r(), v = r(); const land = Math.sin(u * 9) * Math.cos(v * 7 + u * 3) > 0.15; if (land) x.fillRect(u * w, v * h, 9, 9); }
    x.strokeStyle = 'rgba(160,200,255,.35)'; x.lineWidth = 2; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); } for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * h / 5); x.lineTo(w, i * h / 5); x.stroke(); } });
  { const m = new T.Mesh(new T.PlaneGeometry(3.2, 2.0), screen(T, mapT, 0.85)); m.position.set(-5.08, 2.0, -0.6); m.rotation.y = PI / 2; m.userData.noInk = true; m.userData.noCheck = true; g.add(m); }
  // the video wall behind the anchor: 3 x 4 monitors, a city on every one, all showing the town; ON order from the middle out
  const CITIES = ['TOKYO', 'LONDON', 'PARIS', 'SYDNEY', 'BERLIN', 'TORONTO', 'MEXICO CITY', 'MUMBAI', 'ROME', 'SEOUL', 'CAIRO', 'RIO'];
  const MW = 0.9, MH = 0.51, GAP = 0.05, NC = 3, NR = 4, Y0 = 1.18, wall = k.group(0, 0, BZ + 0.1, 0); const wk = makeKit(T, wall), MON = [];
  wk.box(NC * (MW + GAP) + 0.12, NR * (MH + GAP) + 0.12, 0.1, blk, 0, Y0 + (NR - 1) * (MH + GAP) / 2, 0, { r: 0.02 });
  const ORDER = [4, 7, 1, 3, 5, 6, 8, 10, 0, 2, 9, 11];   // row-major from the bottom row: the two behind the anchor's head first
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const i = r * NC + c, lt = liveTex(T, 384, 216), m = new T.Mesh(new T.PlaneGeometry(MW, MH), screen(T, lt.t, 0.95)); m.position.set((c - 1) * (MW + GAP), Y0 + r * (MH + GAP), 0.056); m.userData.noInk = true; m.userData.noCheck = true; wall.add(m); MON.push({ lt, i, rank: ORDER.indexOf(i) }); }
  const drawMon = (M, on, t) => { const key = on > 0.5 ? 'on' + (Math.floor(t * 3 + M.i) % 3) : 'off'; if (M.lt.key === key) return; M.lt.key = key; const x = M.lt.x, w = 384, h = 216;
    if (on <= 0.5) { x.fillStyle = '#0c1020'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,140,200,.25)'; for (let j = 0; j < 40; j++) x.fillRect(hash(j + M.i) * w, hash(j * 3 + M.i) * h, 3, 3); M.lt.t.needsUpdate = true; return; }
    x.drawImage(signCanvas(T), 0, 0, w, h); x.fillStyle = ['#1c3a8a', '#8a1c3a', '#1c6a4a', '#6a3a9a'][M.i % 4]; x.fillRect(0, h - 50, w, 50); txt(x, CITIES[M.i], fit(x, CITIES[M.i], 32, w - 90), 14, h - 25, '#ffffff', 'left');
    rr(x, w - 70, 10, 60, 28, 6, '#d8261c'); txt(x, 'LIVE', 19, w - 40, 25, '#ffffff'); if (Math.floor(t * 3 + M.i) % 3 === 0) { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 0, w, h); } M.lt.t.needsUpdate = true; };
  // the FREE ADVERTS counter over the wall
  const cnt = liveTex(T, 1024, 200), CWd = NC * (MW + GAP) + 0.12, CY = Y0 + NR * (MH + GAP) + 0.32; wk.box(CWd, 0.6, 0.08, blk, 0, CY, 0, { r: 0.02 });
  { const m = new T.Mesh(new T.PlaneGeometry(CWd - 0.06, 0.54), screen(T, cnt.t, 0.98)); m.position.set(0, CY, 0.045); m.userData.noInk = true; m.userData.noCheck = true; wall.add(m); }
  const drawCount = (n, glow) => { const key = Math.floor(n) + '|' + Math.round(glow * 8); if (cnt.key === key) return; cnt.key = key; const x = cnt.x, w = 1024, h = 200; x.fillStyle = glow > 0.05 ? `rgb(${20 + 60 * glow},${30 + 120 * glow},${40 + 40 * glow})` : '#0c1410'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#3ae07a'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); txt(x, 'FREE ADVERTS', 64, 40, h / 2 + 4, '#ffffff', 'left'); txt(x, comma(n), 104, w - 40, h / 2 + 6, '#3ae07a', 'right'); cnt.t.needsUpdate = true; };
  // the anchor desk: top DY, x -1.1..1.1, z -1.45..-0.65; front panel: WORLD NEWS and a scrolling ticker
  const TICK = '  TOWN BECOMES WEBSITE  \u2022  HALFWAY, OREGON IS NOW HALF.COM  \u2022  AMERICA\u2019S FIRST DOT COM CITY  \u2022', dk = liveTex(T, 1024, 320);
  const drawDesk = (tick) => { const key = Math.floor(tick * 30); if (dk.key === key) return; dk.key = key; const x = dk.x, w = 1024, h = 320; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a4aa8'); gr.addColorStop(1, '#142a6a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    txt(x, 'WORLD NEWS', 86, w / 2, 92, '#ffffff'); x.fillStyle = '#ffd23a'; x.fillRect(0, 168, w, 8); x.fillStyle = '#0c0c14'; x.fillRect(0, 186, w, 96); x.save(); x.beginPath(); x.rect(0, 186, w, 96); x.clip(); x.font = font(54); const tw = x.measureText(TICK).width, off = (tick * 260) % tw;
    for (let i = -1; i < 3; i++) txt(x, TICK, 54, i * tw - off, 236, '#ffffff', 'left'); x.restore(); dk.t.needsUpdate = true; };
  const deskM = screen(T, dk.t, 0.9);
  k.box(2.2, 0.06, 0.8, wood, 0, DY - 0.03, -1.05, { r: 0.02 }); k.box(2.1, DY - 0.06, 0.05, navyL, 0, (DY - 0.06) / 2, -0.67, { r: 0.01 }); { const m = new T.Mesh(new T.PlaneGeometry(2.0, (DY - 0.1)), deskM); m.position.set(0, (DY - 0.06) / 2, -0.642); m.userData.noInk = true; m.userData.noCheck = true; g.add(m); }
  k.box(0.06, DY - 0.06, 0.7, navyL, -1.05, (DY - 0.06) / 2, -1.05, { r: 0.01 }); k.box(0.06, DY - 0.06, 0.7, navyL, 1.05, (DY - 0.06) / 2, -1.05, { r: 0.01 });
  // on the desk: papers, a mug, a laptop facing the anchor
  for (let i = 0; i < 3; i++) k.box(0.22, 0.004, 0.3, std(T, '#fbf8ee', { roughness: 0.9 }), -0.45 + 0.015 * i, DY + 0.002 + i * 0.004, -1.0, { r: 0, rot: [0, 0.08 * i - 0.1, 0], cast: false });
  k.cyl(0.04, 0.036, 0.1, std(T, '#d8261c', { roughness: 0.3 }), 0.78, DY + 0.05, -1.2, { seg: 14 });
  { const l = k.group(0.5, DY, -1.2, PI + 0.2); const lk = makeKit(T, l); lk.box(0.34, 0.015, 0.24, steel, 0, 0.0075, 0, { r: 0.006 }); lk.box(0.34, 0.22, 0.012, steel, 0, 0.11, 0.115, { r: 0.006, rot: [-0.25, 0, 0] }); }
  // two studio cameras on pedestals (foreground); they creep and the heads pan (set)
  const pedestal = (x0, z0, yaw) => { const p = k.group(x0, 0, z0, yaw); const pk = makeKit(T, p); pk.cyl(0.42, 0.46, 0.12, blk, 0, 0.1, 0, { seg: 20 }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; pk.cyl(0.05, 0.05, 0.06, blk, Math.sin(a) * 0.42, 0.03, Math.cos(a) * 0.42, { seg: 10 }); }
    pk.cyl(0.07, 0.07, 1.15, steel, 0, 0.7, 0, { seg: 12 }); pk.tube([[0.2, 1.0, 0], [0.14, 1.0, 0.14], [0, 1.0, 0.2], [-0.14, 1.0, 0.14], [-0.2, 1.0, 0], [-0.14, 1.0, -0.14], [0, 1.0, -0.2], [0.14, 1.0, -0.14]], 0.012, steel, { segs: 24, closed: true });
    const head = k.group(0, 1.3, 0, 0, p); const hk = makeKit(T, head); hk.box(0.3, 0.3, 0.55, std(T, '#3a3e4a', { roughness: 0.45 }), 0, 0, 0.0, { r: 0.03 }); hk.cyl(0.11, 0.11, 0.26, blk, 0, 0, 0.38, { rot: [PI / 2, 0, 0], seg: 18 });
    hk.box(0.36, 0.26, 0.06, blk, 0, 0.0, -0.3, { r: 0.02 }); const tally = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), basic(T, '#ff2a2a')); tally.position.set(0, 0.19, 0.22); ghost(tally); head.add(tally);
    for (const sd of [-1, 1]) hk.cyl(0.015, 0.015, 0.5, steel, sd * 0.24, -0.08, -0.45, { rot: [PI / 2 - 0.4, 0, 0], seg: 8 }); return { p, head, tally, x0, z0 }; };
  const camA = pedestal(-1.9, 1.3, PI - 0.35), camB = pedestal(1.95, 1.7, PI + 0.4);
  // lamp truss and fresnels
  for (const z0 of [-1.6, 0.6]) k.box(9, 0.14, 0.14, steel, 0, 4.6, z0, { r: 0.01, cast: false }); for (const x0 of [-4, 0, 4]) k.box(0.14, 0.14, 2.4, steel, x0, 4.6, -0.5, { r: 0.01, cast: false });
  for (let i = 0; i < 7; i++) { const x0 = -3.6 + i * 1.2, z0 = i % 2 ? -1.6 : 0.6, l = k.group(x0, 4.32, z0, 0); const lk = makeKit(T, l); lk.cyl(0.13, 0.15, 0.3, blk, 0, 0, 0, { rot: [0.9 * (z0 < 0 ? 1 : -1), 0, 0], seg: 14 }); const lens = new T.Mesh(new T.CircleGeometry(0.11, 18), basic(T, '#fff4d8')); lens.position.set(0, -0.12, z0 < 0 ? 0.12 : -0.12); lens.rotation.x = z0 < 0 ? PI / 2 + 0.7 : -PI / 2 - 0.7; ghost(lens); l.add(lens); lk.cyl(0.01, 0.01, 0.26, steel, 0, 0.14, 0, { seg: 6 }); }
  // tall plants either side of the wall
  for (const [x0, r0] of [[-3.4, 0.3], [3.5, 1.1]]) { const s = k.group(x0, 0, BZ + 0.6, r0); const sk = makeKit(T, s); sk.cyl(0.22, 0.18, 0.5, std(T, '#e8e6ee', { roughness: 0.4 }), 0, 0.25, 0, { seg: 16 }); for (let i = 0; i < 9; i++) { const a = i * 2.4; sk.sph(0.24, std(T, '#2a7a4a', { roughness: 0.7 }), Math.sin(a) * 0.15, 0.75 + i * 0.1, Math.cos(a) * 0.15, { s: [1, 1.5, 0.5], rot: [0.3, a, 0] }); } }
  const set = (u = {}) => { const t = u.t || 0; drawDesk(u.tick ?? t); const on = u.wall ?? 1; MON.forEach((M) => drawMon(M, on * 12 > M.rank + 0.5 ? 1 : 0, t)); drawCount(u.n ?? 0, u.glow ?? 0);
    camA.p.position.x = camA.x0 + 0.25 * Math.sin(t * 0.4); camA.p.position.z = camA.z0 + 0.15 * Math.sin(t * 0.3); camB.p.position.x = camB.x0 - 0.2 * Math.sin(t * 0.35 + 1);
    camA.head.rotation.y = 0.12 * Math.sin(t * 0.5); camA.head.rotation.x = 0.04 * Math.sin(t * 0.7); camB.head.rotation.y = 0.1 * Math.sin(t * 0.45 + 1); };
  set({});
  const marks = { anchor: new T.Vector3(0, 0, -1.7), deskY: DY, wall: new T.Vector3(0, Y0 + (NR - 1) * (MH + GAP) / 2, BZ + 0.17), counter: new T.Vector3(0, CY, BZ + 0.16), camA: new T.Vector3(-1.9, 0, 1.3), camB: new T.Vector3(1.95, 0, 1.7), ticker: new T.Vector3(0, (DY - 0.06) / 2, -0.64) };
  return done(g, { kind: 'news79', bg: new T.Color('#0c1533'), set, marks, classes: { metal: [steel], paint: [blk, navy, navyL, red], marble: [wood] }, mirror: [floor] }); }

// ---- the shopping street: TOM'S SHOES, the newspaper kiosk ---------------------------------------------------------------------------
export async function street(T) { const g = new T.Group(); g.name = 'street79'; const k = makeKit(T, g), SHOP = -2.0, KERB = 2.6;
  const pave = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#c8c0b4'; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 800; i++) { x.fillStyle = `rgba(${r() < 0.5 ? 90 : 240},${r() < 0.5 ? 80 : 230},70,${0.04 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 5); }
    x.strokeStyle = 'rgba(70,60,50,.45)'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } });
  pave.wrapS = pave.wrapT = T.RepeatWrapping; pave.repeat.set(30, 6); const paveM = std(T, '#ffffff', { map: pave, roughness: 0.9 });
  const road = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#4a4a52'; x.fillRect(0, 0, w, h); const r = K.rng(9); for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? 20 : 140},${r() < 0.5 ? 20 : 140},${r() < 0.5 ? 30 : 150},.18)`; x.fillRect(r() * w, r() * h, 2, 2); } });
  road.wrapS = road.wrapT = T.RepeatWrapping; road.repeat.set(12, 3); const roadM = std(T, '#ffffff', { map: road, roughness: 0.85 }), kerbM = std(T, '#a8a49c', { roughness: 0.8 }), lineM = std(T, '#f4e8c0', { roughness: 0.7 });
  k.box(60, 0.16, KERB - SHOP + 6, paveM, 0, 0.0 - 0.08, (SHOP - 6 + KERB) / 2, { r: 0, cls: 'silhouette' }); k.box(60, 0.18, 0.25, kerbM, 0, -0.03, KERB, { r: 0.02 });
  k.box(60, 0.1, 7, roadM, 0, -0.18, KERB + 3.6, { r: 0, cls: 'silhouette' }); for (let i = 0; i < 12; i++) k.box(2.2, 0.01, 0.14, lineM, -26 + i * 5, -0.125, KERB + 3.6, { r: 0, cast: false });
  k.box(60, 0.16, 5, paveM, 0, -0.08, KERB + 9.5, { r: 0 }); k.box(60, 0.18, 0.25, kerbM, 0, -0.03, KERB + 7.1, { r: 0.02 });
  // the shops along the back line (pack shopfronts; a painted block if a model is missing), own sign boards over them
  const SHOPS = [['shopfront_blue', 0, "TOM'S SHOES", '#c8261c'], ['shopfront_wood', -6.6, 'BAKERY', '#2a5a9a'], ['shopfront_navy', 6.5, 'BOOKS', '#2a7a4a'], ['shopfront_wood', 12.9, 'FLOWERS', '#c8508a'], ['shopfront_blue', 19.3, 'CAFE', '#d88a1c']];
  const wallM = std(T, '#d8b890', { roughness: 0.8 }), brick = std(T, '#a8543a', { roughness: 0.85 });
  for (const [nm, x0, label, col] of SHOPS) { const m = await model(nm); let top = 4.6, wid = 6;
    if (m) { const b = seat(T, m, x0, SHOP); g.add(m); top = b.max.y - b.min.y; wid = b.max.x - b.min.x;
      m.traverse(o => { if (!o.isMesh || !o.material || o.material.userData.tamed79) return; const q = o.material, nm = q.name || '';   // the pack's shop interiors read as a white glare in daylight: dim them, darken the glass
        if (/^Inside/.test(nm)) q.color.multiplyScalar(0.55); if (/^Glass/.test(nm)) { q.color.set('#1c3048'); q.opacity = 0.62; q.envMapIntensity = 0.7; } q.userData.tamed79 = true; }); }
    else { k.box(6, 4.6, 6, wallM, x0, 2.3, SHOP - 3, { r: 0 }); k.box(3.2, 2.0, 0.08, std(T, '#9ac4e0', { roughness: 0.1, metalness: 0.2 }), x0 - 0.8, 1.35, SHOP + 0.02, { r: 0.01 }); k.box(1.1, 2.2, 0.08, std(T, '#5a3a24'), x0 + 1.8, 1.1, SHOP + 0.02, { r: 0.01 }); }
    const sT = canvasTex(T, 1024, 200, (x, w, h) => { rr(x, 0, 0, w, h, 18, col); rr(x, 14, 14, w - 28, h - 28, 12, null, 6, '#ffffff'); txt(x, label, fit(x, label, 120, w - 80), w / 2, h / 2 + 6, '#ffffff'); });
    k.box(Math.min(4.2, wid * 0.7), 0.82, 0.08, [std(T, col), std(T, col), std(T, col), std(T, col), printed(T, sT, { rough: 0.5 }), std(T, col)], x0, 3.55, SHOP + 0.35, { r: 0.02 });
    k.box(wid, 20 - top, 8, brick, x0, top + (20 - top) / 2, SHOP - 4.5, { r: 0, cast: false }); for (let f = 0; f < 4; f++) for (let wi = 0; wi < 3; wi++) k.box(1.0, 1.4, 0.06, std(T, '#2a3a4a', { roughness: 0.15, metalness: 0.3 }), x0 - 1.8 + wi * 1.8, top + 1.6 + f * 3.4, SHOP - 0.47, { r: 0.01, cast: false }); }
  // the far end of the street (+x): a cross street and a row of tall buildings closing the view
  for (let i = 0; i < 6; i++) { const z0 = -14 + i * 7, h0 = 12 + 10 * hash(i + 11), col = ['#c8a888', '#a8b8c8', '#d8c0a0', '#b89888', '#c8c8b8', '#a8a0b8'][i]; const tx = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,50,70,.6)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) x.fillRect(20 + a * 80, 16 + b * 62, 46, 36); });
    tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(2, h0 / 6); k.box(8, h0, 6.8, std(T, '#ffffff', { map: tx, roughness: 0.8 }), 34, h0 / 2, z0, { r: 0, cast: false }); k.box(0.3, 0.1, 6.6, std(T, ['#c8261c', '#2a6ae8', '#2a8a4a'][i % 3]), 29.8, 3.2, z0, { r: 0.01, cast: false }); }
  k.box(8, 0.1, 40, roadM, 26.5, -0.17, 0, { r: 0, cast: false });
  // the newspaper kiosk
  const KX = -3.5, KZ = -1.2, kg = k.group(KX, 0, KZ, 0.25), kk = makeKit(T, kg), green = std(T, '#2a6a4a', { roughness: 0.55 }), greenD = std(T, '#1c4a34', { roughness: 0.6 }), cream = std(T, '#f0e6cc', { roughness: 0.7 });
  kk.box(1.8, 2.3, 1.2, green, 0, 1.15, -0.2, { r: 0.03 }); kk.box(2.1, 0.12, 1.6, greenD, 0, 2.38, -0.1, { r: 0.03 }); kk.box(1.6, 0.9, 0.08, cream, 0, 1.75, 0.41, { r: 0.01 });
  const kT = canvasTex(T, 1024, 180, (x, w, h) => { rr(x, 0, 0, w, h, 16, '#1c4a34'); txt(x, 'NEWS \u2022 PAPERS \u2022 MAGAZINES', 64, w / 2, h / 2 + 4, '#ffd23a'); });
  kk.box(1.9, 0.34, 0.06, [greenD, greenD, greenD, greenD, printed(T, kT), greenD], 0, 2.6, 0.62, { r: 0.01 });
  const posterT = canvasTex(T, 400, 560, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8261c'; x.fillRect(0, 0, w, 90); txt(x, 'LATEST', 60, w / 2, 48, '#ffffff'); txt(x, 'TOWN', 96, w / 2, 170, INKC); txt(x, 'BECOMES', 80, w / 2, 270, INKC); txt(x, 'WEBSITE', 84, w / 2, 370, '#c8261c'); x.drawImage(signCanvas(T), 20, 420, 360, 120); });
  for (const sd of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(0.5, 0.7), printed(T, posterT, { rough: 0.6 })); m.position.set(sd * 0.55, 1.25, 0.45); kg.add(m); m.userData.noCheck = true; }
  // racks of papers in front
  for (let r = 0; r < 3; r++) { kk.box(1.6, 0.03, 0.34, std(T, '#6a6e78', { roughness: 0.4, metalness: 0.5 }), 0, 0.42 + r * 0.24, 0.6 + r * -0.06, { r: 0.006, rot: [-0.5, 0, 0] });
    for (let j = 0; j < 4; j++) { const p = paper(T, (r + j) % 4); p.scale.setScalar(0.55); p.position.set(-0.6 + j * 0.4, 0.5 + r * 0.24, 0.62 - r * 0.06); p.rotation.x = -0.5; kg.add(p); } }
  // lamps, bench, hydrant, bin, tree planters
  for (const x0 of [-9, -1.6, 4.4, 10]) { const m = await model('street_lamp_old'); if (m) { seat(T, m, x0, KERB - 0.25); g.add(m); } else { k.cyl(0.06, 0.08, 3.8, std(T, '#22262c'), x0, 1.9, KERB - 0.4, { seg: 10 }); } }
  { const m = await model('park_bench'); if (m) { seat(T, m, 2.6, SHOP + 1.3); g.add(m); } }
  { const m = await model('hydrant_red'); if (m) { seat(T, m, -1.0, KERB - 0.2); g.add(m); } }
  { const m = await model('litter_bin'); if (m) { seat(T, m, 3.9, KERB - 0.25); g.add(m); } }
  for (const x0 of [-12, 13]) { const t = k.group(x0, 0, KERB - 0.9, 0); const tk = makeKit(T, t); tk.box(1.1, 0.5, 1.1, std(T, '#8a8276'), 0, 0.25, 0, { r: 0.03 }); tk.cyl(0.08, 0.1, 2.2, std(T, '#6a4a2a'), 0, 1.5, 0, { seg: 8 }); for (let i = 0; i < 7; i++) tk.sph(0.6 + 0.2 * hash(i + x0), std(T, i % 2 ? '#4a8a3a' : '#3a7a34', { roughness: 0.8 }), Math.sin(i * 2.2) * 0.5, 2.9 + 0.35 * Math.cos(i * 1.3), Math.cos(i * 2.2) * 0.5); }
  // the far side: a low row of shops with awnings
  for (let i = 0; i < 7; i++) { const x0 = -24 + i * 8, h0 = 7 + 5 * hash(i + 3), col = ['#e0c8a0', '#c8d8e0', '#e8b8a0', '#d0e0c0', '#f0e0b0'][i % 5]; k.box(7.6, h0, 6, std(T, col), x0, h0 / 2, KERB + 15, { r: 0, cast: false });
    k.box(6.4, 0.08, 1.4, std(T, ['#c8261c', '#2a6ae8', '#2a8a4a'][i % 3]), x0, 3.0, KERB + 11.6, { r: 0.01, rot: [-0.3, 0, 0], cast: false }); for (let w = 0; w < 3; w++) k.box(1.2, 1.5, 0.06, std(T, '#3a4a5a', { roughness: 0.15 }), x0 - 2.2 + w * 2.2, 5.2, KERB + 11.98, { r: 0, cast: false }); }
  // the parked taxi and a car that drives past
  { const m = await model('taxi'); if (m) { m.rotation.y = 0; const b = seat(T, m, 7.6, KERB + 2.3); g.add(m); void b; } }
  let CAR = await model('sedan_green'); const carG = new T.Group(); g.add(carG); if (CAR) { seat(T, CAR, 0, 0.9, PI); carG.add(CAR); } carG.position.set(40, 0, KERB + 4.9); carG.visible = false;
  const set = (u = {}) => { if (u.car == null) { carG.visible = false; return; } carG.visible = !!CAR; carG.position.x = u.car; };
  const marks = { seller: new T.Vector3(KX + 0.55, 0, KZ + 1.15), kiosk: new T.Vector3(KX, 0, KZ), owner: new T.Vector3(-0.75, 0, SHOP + 1.55), friend: new T.Vector3(0.45, 0, SHOP + 1.75), walkA: new T.Vector3(5.2, 0, 0.6), walkB: new T.Vector3(0.6, 0, 0.9),
    askers: [new T.Vector3(3.2, 0, -0.6), new T.Vector3(1.4, 0, 1.9), new T.Vector3(-0.6, 0, -0.2), new T.Vector3(-1.2, 0, 1.6)], kerbZ: KERB, shopZ: SHOP };
  return done(g, { kind: 'street79', indoors: false, set, marks, classes: { stone: [paveM, kerbM], grit: [roadM], wall: [wallM, brick], paint: [green, greenD, cream] }, mirror: [] }); }

// ---- the giant glass tower ----------------------------------------------------------------------------------------------------------
export async function tower(T) { const g = new T.Group(); g.name = 'tower79'; const k = makeKit(T, g), TZ = -16, TW = 26, TH = 170;
  const plaza = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#d8d0c4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#cfc6b8' : '#e2dace'; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
  plaza.wrapS = plaza.wrapT = T.RepeatWrapping; plaza.repeat.set(20, 20); const plazaM = std(T, '#ffffff', { map: plaza, roughness: 0.55 });
  k.box(140, 0.2, 120, plazaM, 0, -0.1, -20, { r: 0, cls: 'silhouette' });
  // curtain wall: glass panes in a mullion grid, some lit
  const cw = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = hash(i * 17 + j * 5); x.fillStyle = v > 0.93 ? '#ffd890' : `rgb(${34 + 30 * v},${62 + 40 * v},${104 + 40 * v})`; x.fillRect(i * 64, j * 64, 64, 64);
      const gr = x.createLinearGradient(i * 64, j * 64, i * 64 + 64, j * 64 + 64); gr.addColorStop(0, 'rgba(255,220,200,.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(i * 64, j * 64, 64, 64); }
    x.fillStyle = '#8a96a8'; for (let i = 0; i <= 8; i++) { x.fillRect(i * 64 - 3, 0, 6, h); x.fillRect(0, i * 64 - 4, w, 8); } });
  cw.wrapS = cw.wrapT = T.RepeatWrapping; const glassM = new T.MeshStandardMaterial({ map: cw, roughness: 0.1, metalness: 0.7, color: '#ffffff', envMapIntensity: 1.4 });
  { const geo = new T.BoxGeometry(TW, TH, TW); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * TW / 12.8, uv.getY(i) * TH / 28.8); const m = new T.Mesh(geo, glassM); m.position.set(0, TH / 2, TZ); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  const fin = std(T, '#e8ecf2', { roughness: 0.3, metalness: 0.5 }), dark = std(T, '#26303e', { roughness: 0.4, metalness: 0.4 }), stone = std(T, '#e6ded0', { roughness: 0.6 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(1.2, TH + 4, 1.2, fin, sx * TW / 2, (TH + 4) / 2, TZ + sz * TW / 2, { r: 0.1, cast: false });
  k.box(TW + 2, 8, TW + 2, dark, 0, TH + 4, TZ, { r: 0.2, cast: false }); k.cyl(0.6, 0.2, 24, fin, 0, TH + 20, TZ, { seg: 10, cast: false });
  // the crown mark and name on the front
  const markT = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#26303e'; x.fillRect(0, 0, w, h); drawMark(x, 230, h / 2, 170, '#4a8aff', '#ffb020'); txt(x, 'BIGGER', 150, 700, 190, '#ffffff'); txt(x, 'CO.', 150, 700, 350, '#ffb020'); });
  { const m = new T.Mesh(new T.PlaneGeometry(TW - 2, 7), basic(T, '#ffffff', { map: markT })); m.position.set(0, TH + 4, TZ + TW / 2 + 1.02); m.userData.noInk = true; m.userData.noCheck = true; g.add(m); }
  // the entrance: a stone base, canopy with the mark, a revolving door
  k.box(TW + 0.6, 7, 0.6, stone, 0, 3.5, TZ + TW / 2 + 0.2, { r: 0.05 }); k.box(12, 4.4, 0.2, std(T, '#9ac4e0', { roughness: 0.08, metalness: 0.4 }), 0, 2.2, TZ + TW / 2 + 0.55, { r: 0.02 });
  k.box(14, 0.4, 4, dark, 0, 5.0, TZ + TW / 2 + 2.3, { r: 0.05 }); const canT = canvasTex(T, 1024, 128, (x, w, h) => { x.fillStyle = '#26303e'; x.fillRect(0, 0, w, h); drawMark(x, 380, h / 2, 46, '#4a8aff', '#ffb020'); txt(x, 'BIGGER CO.', 66, 590, h / 2 + 4, '#ffffff'); });
  { const m = new T.Mesh(new T.PlaneGeometry(14, 1.75), basic(T, '#ffffff', { map: canT })); m.position.set(0, 5.9, TZ + TW / 2 + 4.32); m.userData.noInk = true; m.userData.noCheck = true; g.add(m); }
  k.box(14, 1.4, 0.2, dark, 0, 5.9, TZ + TW / 2 + 4.2, { r: 0.02 });
  const DOOR = new T.Vector3(0, 0, TZ + TW / 2 + 1.6), rev = k.group(DOOR.x, 0, DOOR.z, 0); const rk = makeKit(T, rev); rk.cyl(1.5, 1.5, 0.12, dark, 0, 3.2, 0, { seg: 28 }); rk.cyl(1.5, 1.5, 0.06, stone, 0, 0.03, 0, { seg: 28 });
  const wings = k.group(0, 0, 0, 0, rev); const wk = makeKit(T, wings); for (let i = 0; i < 4; i++) { const a = i * PI / 2; wk.box(1.4, 3.0, 0.05, std(T, '#bfe0f0', { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 }), Math.cos(a) * 0.72, 1.6, -Math.sin(a) * 0.72, { r: 0.01, rot: [0, a, 0], cast: false }); }
  // side towers for depth
  for (const [x0, z0, w0, h0, col] of [[-42, -30, 22, 110, '#b8c8d8'], [40, -26, 18, 90, '#d8c8b0'], [-70, -60, 24, 140, '#a8b8c8'], [72, -64, 26, 120, '#c8d0d8']]) { const tx = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,60,90,.55)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) x.fillRect(12 + i * 62, 6 + j * 32, 40, 20); });
    tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(w0 / 8, h0 / 8); k.box(w0, h0, w0, std(T, '#ffffff', { map: tx, roughness: 0.6 }), x0, h0 / 2, z0, { r: 0, cast: false }); }
  // flags on poles in front, planters with trees, bollards
  const FLAGS = []; for (let i = 0; i < 3; i++) { const x0 = -8 + i * 8, z0 = TZ + TW / 2 + 9; k.cyl(0.07, 0.09, 10, fin, x0, 5, z0, { seg: 10 }); const geo = new T.PlaneGeometry(2.4, 1.5, 12, 4); geo.translate(1.2, 0, 0);
    const ft = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = ['#2a6ae8', '#ffffff', '#ffb020'][i]; x.fillRect(0, 0, w, h); drawMark(x, w / 2, h / 2, 50, i === 1 ? '#2a6ae8' : '#ffffff', i === 2 ? '#2a6ae8' : '#ffb020'); });
    const f = new T.Mesh(geo, new T.MeshStandardMaterial({ map: ft, roughness: 0.8, side: T.DoubleSide })); f.position.set(x0 + 0.08, 9.0, z0); f.castShadow = true; f.userData.noCheck = true; g.add(f); FLAGS.push({ f, base: geo.attributes.position.array.slice(), i }); }
  for (const x0 of [-13, 13]) for (const z0 of [TZ + TW / 2 + 7, TZ + TW / 2 + 16]) { const t = k.group(x0, 0, z0, 0); const tk = makeKit(T, t); tk.box(2.6, 0.7, 2.6, stone, 0, 0.35, 0, { r: 0.05 }); tk.cyl(0.12, 0.15, 2.4, std(T, '#6a4a2a'), 0, 1.6, 0, { seg: 8 }); for (let i = 0; i < 8; i++) tk.sph(0.8 + 0.2 * hash(i + x0 + z0), std(T, i % 2 ? '#4a8a3a' : '#3a7a34', { roughness: 0.8 }), Math.sin(i * 2.2) * 0.7, 3.2 + 0.4 * Math.cos(i * 1.3), Math.cos(i * 2.2) * 0.7); }
  for (let i = 0; i < 9; i++) k.cyl(0.14, 0.16, 0.9, dark, -8 + i * 2, 0.45, TZ + TW / 2 + 5.2, { seg: 12 });
  // the window-cleaning cradle on two cables
  const CR = k.group(5, 0, TZ + TW / 2 + 0.9, 0), ck = makeKit(T, CR); ck.box(5, 0.9, 0.9, std(T, '#e8e0c8', { roughness: 0.5 }), 0, 0, 0, { r: 0.04 }); ck.box(5.1, 0.08, 1.0, std(T, '#c8261c'), 0, 0.5, 0, { r: 0.02 });
  const cables = []; for (const sd of [-1, 1]) { const c = k.cyl(0.03, 0.03, 1, dark, 5 + sd * 2.3, 0, TZ + TW / 2 + 0.9, { seg: 6, cast: false }); cables.push(c); }
  const set = (u = {}) => { const t = u.t || 0, cy = lerp(TH - 20, 30, clamp(u.cradle ?? 0.5)); CR.position.y = cy; CR.rotation.z = 0.01 * Math.sin(t * 1.3);
    cables.forEach(c => { const L = TH + 2 - cy; c.scale.y = L; c.position.y = cy + L / 2; });
    wings.rotation.y = t * 0.6;
    for (const F of FLAGS) { const p = F.f.geometry.attributes.position, b = F.base; for (let j = 0; j < p.count; j++) { const x0 = b[j * 3], y0 = b[j * 3 + 1]; p.setXYZ(j, x0, y0 + 0.05 * Math.sin(t * 3 + x0 * 2), 0.22 * (x0 / 2.4) * Math.sin(t * 4.2 - x0 * 2.6 + F.i)); } p.needsUpdate = true; F.f.geometry.computeVertexNormals(); } };
  set({});
  const marks = { exec: new T.Vector3(0, 0, TZ + TW / 2 + 11), door: DOOR.clone(), top: new T.Vector3(0, TH + 4, TZ + TW / 2 + 1), towerZ: TZ, towerW: TW, towerH: TH,
    walkers: [[new T.Vector3(-10, 0, TZ + TW / 2 + 12.5), new T.Vector3(-2, 0, TZ + TW / 2 + 14.5)], [new T.Vector3(9, 0, TZ + TW / 2 + 9), new T.Vector3(3, 0, TZ + TW / 2 + 5)], [new T.Vector3(1.5, 0, TZ + TW / 2 + 2.2), new T.Vector3(4.5, 0, TZ + TW / 2 + 10)]] };
  return done(g, { kind: 'tower79', indoors: false, set, marks, classes: { stone: [plazaM, stone], metal: [fin, dark] }, mirror: [] }); }

// ---- the county records room ---------------------------------------------------------------------------------------------------------
export function records(T) { const g = new T.Group(); g.name = 'records79'; const k = makeKit(T, g), BZ = -2.6, HH = 3.0, DY = 0.76;
  const boards = canvasTex(T, 512, 512, (x, w, h) => { const r = K.rng(3); for (let i = 0; i < 8; i++) { x.fillStyle = ['#8a5a34', '#7a4e2c', '#94623a'][i % 3]; x.fillRect(0, i * 64, w, 64); for (let j = 0; j < 30; j++) { x.fillStyle = `rgba(50,30,10,${0.05 + r() * 0.08})`; x.fillRect(r() * w, i * 64 + r() * 60, 40 + r() * 120, 2); } x.fillStyle = 'rgba(30,18,8,.5)'; x.fillRect(0, i * 64, w, 3); } });
  boards.wrapS = boards.wrapT = T.RepeatWrapping; boards.repeat.set(4, 3); const floor = std(T, '#ffffff', { map: boards, roughness: 0.55 });
  const wall = std(T, '#e6dcc4'), wallG = std(T, '#5a7a64', { roughness: 0.75 }), wood = std(T, '#5a3a24', { roughness: 0.45 }), woodL = std(T, '#a8784a', { roughness: 0.5 }), steel = std(T, '#8a909a', { roughness: 0.4, metalness: 0.5 }), brass = std(T, '#c8a048', { roughness: 0.3, metalness: 0.7 });
  k.box(12, 0.1, 9, floor, 0, -0.05, 1, { r: 0, cls: 'silhouette' }); k.box(12, HH, 0.12, wall, 0, HH / 2, BZ - 0.06, { r: 0, cast: false }); k.box(12, 1.0, 0.03, wallG, 0, 0.5, BZ + 0.02, { r: 0, cast: false }); k.box(12, 0.06, 0.05, woodL, 0, 1.02, BZ + 0.03, { r: 0.01, cast: false });
  k.box(0.12, HH, 9, wall, -4.0, HH / 2, 1.5, { r: 0, cast: false }); k.box(12, 0.12, 9, std(T, '#f2ecdc'), 0, HH + 0.06, 1, { r: 0, cast: false });
  // the window (camera-left) with a sunny view
  const vw = canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aa8ec'); gr.addColorStop(1, '#e0f0fa'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#5a8a4a'; x.beginPath(); x.moveTo(0, 170); x.quadraticCurveTo(120, 120, 256, 160); x.lineTo(256, 256); x.lineTo(0, 256); x.fill(); });
  { const v = new T.Mesh(new T.PlaneGeometry(1.3, 1.4), basic(T, '#ffffff', { map: vw })); v.position.set(-2.6, 1.7, BZ + 0.005); ghost(v); g.add(v); for (const dx of [-0.68, 0, 0.68]) k.box(0.06, 1.5, 0.08, woodL, -2.6 + dx, 1.7, BZ + 0.03, { r: 0.01 }); for (const dy of [-0.73, 0, 0.73]) k.box(1.42, 0.06, 0.08, woodL, -2.6, 1.7 + dy, BZ + 0.03, { r: 0.01 }); }
  // the OFFICIAL MAP, framed; HALFWAY with a red ring drawn round it (set)
  const MW = 1.7, MH = 1.15, MX = 0.55, MY = 1.85, map = liveTex(T, 1360, 920);
  k.box(MW + 0.12, MH + 0.12, 0.05, wood, MX, MY, BZ + 0.03, { r: 0.01 }); const mapM = new T.Mesh(new T.PlaneGeometry(MW, MH), new T.MeshStandardMaterial({ map: map.t, roughness: 0.7 })); mapM.position.set(MX, MY, BZ + 0.062); mapM.userData.noCheck = true; g.add(mapM);
  const HWX = 940, HWY = 470;
  const drawMap = (circle, glow) => { const key = Math.round(circle * 40) + '|' + Math.round(glow * 10); if (map.key === key) return; map.key = key; const x = map.x, w = 1360, h = 920;
    x.fillStyle = '#f4ecd4'; x.fillRect(0, 0, w, h); x.fillStyle = '#e4dcc0'; x.beginPath(); x.moveTo(80, 160); x.lineTo(1260, 140); x.lineTo(1290, 820); x.lineTo(110, 860); x.closePath(); x.fill(); x.strokeStyle = '#8a6a4a'; x.lineWidth = 6; x.setLineDash([18, 10]); x.stroke(); x.setLineDash([]);
    for (let i = 0; i < 26; i++) { const a = hash(i) * w, b = 220 + hash(i + 40) * 560; x.fillStyle = 'rgba(120,100,70,.35)'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 30, b - 40); x.lineTo(a + 60, b); x.fill(); }
    x.strokeStyle = '#4a8ad0'; x.lineWidth = 8; x.beginPath(); x.moveTo(200, 860); x.bezierCurveTo(500, 600, 700, 700, 1100, 300); x.stroke(); x.strokeStyle = '#c8402a'; x.lineWidth = 7; x.beginPath(); x.moveTo(120, 380); x.bezierCurveTo(400, 420, 700, 520, HWX, HWY); x.lineTo(1280, 560); x.stroke();
    x.strokeStyle = '#c8402a'; x.lineWidth = 5; x.beginPath(); x.moveTo(HWX, HWY); x.lineTo(900, 860); x.stroke();
    x.fillStyle = '#17121c'; x.fillRect(0, 0, w, 110); txt(x, 'OFFICIAL MAP', 64, 40, 56, '#f4ecd4', 'left'); txt(x, 'BAKER COUNTY, OREGON', 46, w - 40, 58, '#ffd23a', 'right');
    for (const [nm, a, b] of [['RICHLAND', 560, 600], ['PINE', 1090, 390], ['CORNUCOPIA', 760, 250], ['SNAKE RIVER', 1050, 700]]) { x.fillStyle = '#17121c'; x.beginPath(); x.arc(a, b, 10, 0, TAU); x.fill(); txt(x, nm, 30, a + 18, b - 24, '#4a3a2a', 'left'); }
    if (glow > 0) { const gr = x.createRadialGradient(HWX, HWY, 10, HWX, HWY, 200); gr.addColorStop(0, `rgba(255,220,60,${0.55 * glow})`); gr.addColorStop(1, 'rgba(255,220,60,0)'); x.fillStyle = gr; x.fillRect(HWX - 220, HWY - 220, 440, 440); }
    x.fillStyle = '#17121c'; x.beginPath(); x.arc(HWX, HWY, 18, 0, TAU); x.fill(); txt(x, 'HALFWAY', 84, HWX, HWY - 66, '#17121c');
    if (circle > 0) { x.strokeStyle = '#d8261c'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.ellipse(HWX, HWY - 36, 250, 118, -0.05, -PI * 0.6, -PI * 0.6 + TAU * 1.05 * clamp(circle)); x.stroke(); }
    x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); map.t.needsUpdate = true; };
  // filing cabinets, a flag, a clock, shelves of binders
  for (const x0 of [-1.6, -1.05]) { const f = k.group(x0, 0, BZ + 0.32, 0); const fk = makeKit(T, f); fk.box(0.5, 1.3, 0.6, std(T, '#6a7868', { roughness: 0.5 }), 0, 0.65, 0, { r: 0.01 }); for (let i = 0; i < 4; i++) { fk.box(0.46, 0.28, 0.02, std(T, '#7a8878', { roughness: 0.45 }), 0, 0.17 + i * 0.31, 0.3, { r: 0.006 }); fk.box(0.12, 0.025, 0.03, brass, 0, 0.24 + i * 0.31, 0.32, { r: 0.006 }); } }
  { const s = k.group(2.55, 0, BZ + 0.22, 0); const sk = makeKit(T, s); for (let i = 0; i < 4; i++) { sk.box(1.5, 0.04, 0.36, woodL, 0, 0.5 + i * 0.5, 0, { r: 0.006 }); for (let j = 0; j < 12; j++) sk.box(0.08, 0.36, 0.28, std(T, ['#2a4a8a', '#8a2a2a', '#2a6a3a', '#c8a048'][(i + j) % 4], { roughness: 0.6 }), -0.62 + j * 0.11, 0.7 + i * 0.5, 0, { r: 0.006 }); } for (const x0 of [-0.74, 0.74]) sk.box(0.04, 2.3, 0.36, woodL, x0, 1.15, 0, { r: 0.006 }); }
  { const p = k.group(-3.3, 0, BZ + 0.6, 0); const pk = makeKit(T, p); pk.cyl(0.02, 0.02, 2.3, brass, 0, 1.15, 0, { seg: 8 }); pk.cyl(0.16, 0.18, 0.06, std(T, '#3a3a40'), 0, 0.03, 0, { seg: 14 });
    const ft = canvasTex(T, 256, 160, (x, w, h) => { for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8261c'; x.fillRect(0, i * h / 7, w, h / 7); } x.fillStyle = '#1c3a8a'; x.fillRect(0, 0, w * 0.4, h * 0.54); });
    const f = new T.Mesh(new T.PlaneGeometry(0.75, 0.48, 6, 2), new T.MeshStandardMaterial({ map: ft, roughness: 0.8, side: T.DoubleSide })); f.position.set(0.4, 1.95, 0); f.rotation.y = 0.4; p.add(f); f.userData.noCheck = true; }
  // the desk and the open record book
  k.box(1.9, 0.05, 0.8, wood, 0, DY - 0.025, -1.05, { r: 0.012 }); k.box(0.5, DY - 0.05, 0.76, wood, -0.68, (DY - 0.05) / 2, -1.06, { r: 0.01 }); k.box(0.5, DY - 0.05, 0.76, wood, 0.68, (DY - 0.05) / 2, -1.06, { r: 0.01 }); k.box(0.86, 0.5, 0.03, woodL, 0, DY - 0.3, -0.69, { r: 0.01 });
  for (const x of [-0.68, 0.68]) for (let i = 0; i < 3; i++) k.box(0.08, 0.02, 0.02, brass, x, 0.18 + i * 0.2, -0.665, { r: 0.004 });
  { const l = k.group(0.72, DY, -1.3, 0); const lk = makeKit(T, l); lk.cyl(0.07, 0.08, 0.02, brass, 0, 0.01, 0, { seg: 16 }); lk.cyl(0.012, 0.012, 0.32, brass, 0, 0.17, 0, { seg: 8 }); lk.cyl(0.05, 0.11, 0.1, std(T, '#1c6a3a', { roughness: 0.3 }), 0, 0.34, 0.05, { rot: [0.0, 0, PI / 2], seg: 16, open: false }); }
  k.box(0.08, 0.1, 0.08, std(T, '#e8e2d2'), -0.75, DY + 0.05, -1.3, { r: 0.01 });
  const BK = new T.Vector3(-0.08, DY, -1.2), book = k.group(BK.x, BK.y, BK.z, 0), bk = makeKit(T, book), cover = std(T, '#6a1c1c', { roughness: 0.55 });
  bk.box(0.74, 0.03, 0.5, cover, 0, 0.015, 0, { r: 0.008 }); bk.box(0.7, 0.03, 0.46, std(T, '#f4ecd8', { roughness: 0.85 }), 0, 0.045, 0, { r: 0.006 });
  const pg = liveTex(T, 1400, 920), pageM = new T.MeshStandardMaterial({ map: pg.t, roughness: 0.85 }); { const m = new T.Mesh(new T.PlaneGeometry(0.7, 0.46), pageM); m.rotation.x = -PI / 2; m.position.y = 0.0605; m.userData.noCheck = true; book.add(m); }
  const NAMES = ['GRANITE', 'HAINES', 'HALFWAY', 'HUNTINGTON', 'JORDAN VALLEY', 'JOSEPH'];
  const drawPages = (glow) => { const key = Math.round(glow * 12); if (pg.key === key) return; pg.key = key; const x = pg.x, w = 1400, h = 920; x.fillStyle = '#f6eed8'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(w / 2 - 6, 0, 12, h);
    txt(x, 'STATE OF OREGON', 44, w * 0.25, 70, '#6a1c1c'); txt(x, 'OFFICIAL TOWN NAMES', 40, w * 0.25, 126, INKC); x.fillStyle = 'rgba(40,30,30,.45)'; for (let i = 0; i < 18; i++) x.fillRect(60, 190 + i * 36, 540 - (i % 5 === 4 ? 200 : 0), 9);
    txt(x, 'H', 60, w * 0.75, 76, '#6a1c1c'); NAMES.forEach((nm, i) => { const y = 180 + i * 112; if (nm === 'HALFWAY') { x.fillStyle = `rgba(255,220,60,${0.55 + 0.4 * glow})`; x.fillRect(740, y - 50, 600, 100); }
      txt(x, nm, nm === 'HALFWAY' ? 68 : 50, 760, y, nm === 'HALFWAY' ? '#8a1c1c' : INKC, 'left'); x.fillStyle = 'rgba(40,30,30,.35)'; x.fillRect(1180, y - 4, 130, 8); });
    pg.t.needsUpdate = true; };
  // the turning page (hinged on the spine, lies on the right half at 0, on the left at 1)
  const leafP = new T.Group(); leafP.position.set(0, 0.062, 0); book.add(leafP); const leafT = canvasTex(T, 700, 920, (x, w, h) => { x.fillStyle = '#f6eed8'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,30,30,.4)'; for (let i = 0; i < 20; i++) x.fillRect(60, 80 + i * 38, 560 - (i % 4 === 3 ? 220 : 0), 9); });
  const leaf = new T.Mesh(new T.PlaneGeometry(0.35, 0.46), new T.MeshStandardMaterial({ map: leafT, roughness: 0.85, side: T.DoubleSide })); leaf.rotation.x = -PI / 2; leaf.position.x = 0.175; leaf.userData.noCheck = true; leafP.add(leaf);
  const set = (u = {}) => { drawMap(u.circle ?? 0, u.glow ?? 0); drawPages(u.glow ?? 0); const p = clamp(u.page ?? 1); leafP.rotation.z = PI * ease(0, 1, p); leafP.position.y = 0.062 + 0.003 * p; leafP.visible = p < 0.995; };
  set({});
  const lineP = new T.Vector3(BK.x + 0.35 * (760 + 160 - 700) / 700, DY + 0.063, BK.z - 0.23 + 0.46 * (180 + 2 * 112) / 920);
  const marks = { clerk: new T.Vector3(0.05, 0, -1.62), deskY: DY, map: new T.Vector3(MX + MW * (HWX / 1360 - 0.5), MY + MH * (0.5 - (HWY - 36) / 920), BZ + 0.07), mapC: new T.Vector3(MX, MY, BZ + 0.07), line: lineP, book: BK.clone() };
  return done(g, { kind: 'records79', bg: new T.Color('#c8bcae'), set, marks, classes: { wood: [floor, wood, woodL], wall: [wall, wallG], metal: [steel, brass], cloth: [cover] }, mirror: [] }); }

// ---- stand-in for A's town sign ------------------------------------------------------------------------------------------------------
export function signField(T) { const g = new T.Group(); g.name = 'signField79'; const k = makeKit(T, g);
  const grass = std(T, '#7aa848', { roughness: 0.95 }), soil = std(T, '#8a6a4a', { roughness: 0.95 }), wood = std(T, '#8a5a30', { roughness: 0.6 }), woodD = std(T, '#5a3a1c', { roughness: 0.7 });
  k.box(200, 0.1, 200, grass, 0, -0.05, -40, { r: 0, cls: 'silhouette' }); k.box(200, 0.02, 5, soil, 0, 0.0, 4, { r: 0, cast: false });
  for (let i = 0; i < 9; i++) { const x0 = -90 + i * 24, h0 = 30 + 25 * hash(i + 4); k.cyl(0, 26 + 8 * hash(i), h0, std(T, i % 2 ? '#7a8ab0' : '#6a7aa4', { roughness: 0.9 }), x0, h0 / 2, -140, { seg: 7, cast: false }); k.cyl(0, 6, 8, std(T, '#f2f4f8'), x0, h0 - 4, -140, { seg: 7, cast: false }); }
  for (let i = 0; i < 18; i++) k.box(0.1, 1.1, 0.1, woodD, -14 + i * 1.8, 0.55, -3, { r: 0.01 }); for (const y of [0.5, 0.95]) k.box(32, 0.08, 0.05, woodD, 1.3, y, -3, { r: 0.01 });
  const sT = canvasTex(T, 1024, 512, (x, w, h) => { rr(x, 0, 0, w, h, 30, '#f4ead4'); rr(x, 14, 14, w - 28, h - 28, 22, null, 10, '#8a5a30'); txt(x, 'HALF.COM', 200, w / 2, 210, '#1c5aa8'); txt(x, "AMERICA'S FIRST DOT COM CITY", 52, w / 2, 390, '#8a3a1a'); });
  k.box(3.2, 1.6, 0.12, [wood, wood, wood, wood, printed(T, sT), wood], 0, 2.5, -0.6, { r: 0.03 }); for (const x0 of [-1.3, 1.3]) k.box(0.16, 3.4, 0.16, woodD, x0, 1.7, -0.72, { r: 0.02 });
  const marks = { sign: new T.Vector3(0, 2.5, -0.53), painter: new T.Vector3(-1.9, 0, 0.0), farmer: new T.Vector3(0.6, 0, 0.9) };
  return done(g, { kind: 'signField79', indoors: false, marks, classes: { soil: [grass, soil], wood: [wood, woodD] }, mirror: [] }); }
