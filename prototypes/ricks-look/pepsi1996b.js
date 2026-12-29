// Second-half sets and props for ep 056 "The biggest prize Pepsi ever offered was a fighter jet" (beats 6-12, agent B).
// Same kit as browns1951b.js: painted canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js
// makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments.
// No real logos: the cola company is drawn as an invented blue can with a red-white-blue circle and the word POINTS.
//
//   import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
// ---- SETS (Groups for X.addSet) ----
//   PB.investorRoom(T)  INDOOR: a bright 1996 meeting room: blue carpet, blinds, a whiteboard "JET FUND" with a jet sketch,
//     a long table along x (top y 0.76, x -1.5..1.5, z -0.55..0.55). marks: inv[i] {p, yaw} for five investors standing round
//     the table, john {p, yaw}, top (y).
//   PB.town(T)  OUTDOOR ('day'): one connected place for the blur flight. A roofless POST OFFICE room at the origin (counter
//     along z at x 0, top 1.05; clerk side -x, customer side +x; back wall z -3.2), then a car park, a road (z -14..-26) and
//     the cola company's glass HQ at z -40 (an open ground-floor office behind glass: desk along x at z -43, top 0.76, a big
//     POINTS logo on the back wall), a plaza with a POINTS sign, and the COURTHOUSE at x 70 (steps up to y 1.2, front z -6).
//     marks: clerk, john (post office), counter (top centre), hqExec, hqDesk (top centre), plaza, court (step top, in front of
//     the doors), courtLow (foot of the steps).
//   PB.courtroom(T)  INDOOR: a 1990s courtroom: the judge's bench at z -3 (platform y 0.4, bench top 1.55 world), two counsel
//     tables (top 0.76) at x -1.6 / +1.6, z 0.4, a bar rail at z 1.6, gallery benches, a jury box, windows with blinds.
//     marks: judge, tableL, tableR (top centres), tv (where the TV cart stops), door.
//   PB.kitchen(T)  INDOOR: a 1996 breakfast kitchen: yellow walls, a checked floor, a table (top 0.72) with a chair (seat 0.46),
//     the front door on the left wall (x -3.1, z 1.9), a TV cabinet against the back wall. marks: chair, table, door, tv, box.
// ---- PROPS ----
//   PB.envelope(T) a fat manila envelope 0.34 x 0.24 x 0.035 (origin at its centre, front +z, long axis x): userData.set({
//     sticker 0..1, returned 0..1, open 0..1 (the flap) }); marks.inside (Box3 in local space for QA.inside).
//   PB.chequeB(T) a stand-in giant-ish cheque 0.3 x 0.13 "$700,008.50" (front +z).
//   PB.moneyStack(T, n) banded stacks of bills, origin at the bottom centre. PB.bill(T) one $10 bill (lies in x-z).
//   PB.gavel(T) gavel (origin at the head's centre, handle toward -x) and PB.block(T) its sound block.
//   PB.tv(T, o) a 1990s CRT TV (origin bottom centre, screen +z, 0.62 wide): userData.set({ t, jet 0..1, price, mode }) draws the
//     advert on the screen (a school, the jump jet landing, the price banner). PB.adScreen(x, w, h, q) is the same drawing.
//   PB.tvCart(T) an AV cart (top 0.95) with the TV on top: marks.handle.
//   PB.cerealBox(T) an invented cereal (CRUNCHY STRIPES, a cartoon tiger in a cap), origin bottom centre, front +z.
//   PB.bowl(T), PB.spoon(T).
//   PB.easel(T) a storyboard on an easel: userData.set({ zeros 0..1 }) the price on the board gains its two zeros.
//   PB.jetB(T) a stand-in grey jump jet (nose +x): userData.set({ hover, nozzle }).
//   PB.phone(T) a red desk phone handset. PB.qPop, PB.label, PB.inkShield.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const SERIF = (s, w = 800) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };

// ---- textures ----
function plasterTex(T, base, seed = 12) { return cache(T, 'plasP' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.95), sh(base, 1.04)], 0.1, 0.2, 10, 50); }, { strength: 0.5 })); }
function woodTex(T, base, seed, o = {}) { return cache(T, 'woodP' + base + (o.parq ? 'p' : ''), () => K.paint(T, 512, o.parq ? 512 : 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  if (o.parq) { const s = 64; for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) { x.fillStyle = sh(base, 0.88 + r() * 0.22); x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); hx.fillStyle = '#a0a0a0'; hx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); } return; }
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.2 })); }
function carpetTex(T, base) { return cache(T, 'carp' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.4 })); }
function checkTex(T, a, b, n = 8, key = 'chk') { return cache(T, key + a + b, () => K.paint(T, 256, 256, (x, hx, w, h) => { const s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); } hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  hx.fillStyle = '#6a6a6a'; for (let i = 0; i <= n; i++) { hx.fillRect(i * s - 1, 0, 2, h); hx.fillRect(0, i * s - 1, w, 2); } }, { strength: 0.8 })); }
function asphaltTex(T) { return cache(T, 'asph', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(8), base = '#5a5e68'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(base, 0.9), sh(base, 1.08)], 0.1, 0.25, 20, 90); for (let i = 0; i < 3000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.1)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.6 })); }
function paveTex(T, base = '#d8d0c0') { return cache(T, 'pave' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, [sh(base, 0.94), sh(base, 1.04)], 0.1, 0.2, 10, 40); hx.fillStyle = '#505050'; for (let i = 0; i <= 4; i++) { hx.fillRect(i * 64 - 2, 0, 4, h); hx.fillRect(0, i * 64 - 2, w, 4); } x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64 - 1, 0, 2, h); x.fillRect(0, i * 64 - 1, w, 2); } }, { strength: 1.0 })); }
function grassTex(T) { return cache(T, 'grassP', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4), base = '#5cbf4a'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 80, [sh(base, 0.86), sh(base, 1.1), sh(base, 0.95)], 0.1, 0.2, 20, 80); for (let i = 0; i < 2500; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.35)' : 'rgba(30,90,30,.3)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 4, v - 5 - r() * 6); x.stroke(); } }, { strength: 1.0 })); }
function panelTex(T, base) { return cache(T, 'panel' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(40,20,8,.35)'; x.lineWidth = 5; x.strokeRect(18, 18, w - 36, h - 36); hx.strokeStyle = '#b0b0b0'; hx.lineWidth = 10; hx.strokeRect(18, 18, w - 36, h - 36); const r = K.rng(3);
  for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(70,40,15,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.0 })); }
function windowsTex(T, glass, frame) { return cache(T, 'win' + glass, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = frame; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); const r = K.rng(9);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const g = x.createLinearGradient(0, j * 64, 0, j * 64 + 60); g.addColorStop(0, sh(glass, 1.18)); g.addColorStop(1, sh(glass, 0.82 + r() * 0.1)); x.fillStyle = g; x.fillRect(i * 64 + 6, j * 64 + 6, 52, 52); hx.fillStyle = '#606060'; hx.fillRect(i * 64 + 6, j * 64 + 6, 52, 52); } }, { strength: 0.8, floor: 10 })); }
function brickTex(T, base = '#c0583a') { return cache(T, 'brick' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = '#d8cfc0'; x.fillRect(0, 0, w, h); hx.fillStyle = '#505050'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const bx = i * 32 + (j % 2) * 16 + 2, by = j * 16 + 2; x.fillStyle = sh(base, 0.85 + r() * 0.3); x.fillRect(bx, by, 28, 12); hx.fillStyle = '#a0a0a0'; hx.fillRect(bx, by, 28, 12); } }, { strength: 1.4 })); }

function mats(T) { return cache(T, 'matsP', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    carpet: X(carpetTex(T, '#3a5fb8'), { roughness: 0.95 }), carpetR: X(carpetTex(T, '#9a2a32'), { roughness: 0.95 }), parq: X(woodTex(T, '#c08a50', 3, { parq: true }), { roughness: 0.55 }),
    oak: X(woodTex(T, '#a8703a', 7), { roughness: 0.5 }), oakD: X(woodTex(T, '#6e4020', 9), { roughness: 0.55 }), panel: X(panelTex(T, '#8a5a30'), { roughness: 0.55 }), panelL: X(panelTex(T, '#c8955a'), { roughness: 0.55 }),
    wallW: X(plasterTex(T, '#f4efe4'), { roughness: 0.9 }), wallB: X(plasterTex(T, '#bcd8f0'), { roughness: 0.9 }), wallY: X(plasterTex(T, '#ffe08a'), { roughness: 0.9 }), wallC: X(plasterTex(T, '#f1e4c6'), { roughness: 0.9 }), wallPO: X(plasterTex(T, '#e8f0f6'), { roughness: 0.9 }),
    checker: X(checkTex(T, '#f4f0e8', '#d84a3a', 8), { roughness: 0.5 }), cloth: X(checkTex(T, '#ffffff', '#3a7ad8', 10, 'cloth'), { roughness: 0.8 }), lino: X(checkTex(T, '#e8e2d4', '#c8c0ae', 6, 'lino'), { roughness: 0.5 }),
    asph: X(asphaltTex(T), { roughness: 0.9 }), pave: X(paveTex(T), { roughness: 0.85 }), paveW: X(paveTex(T, '#ece6da'), { roughness: 0.8 }), grass: X(grassTex(T), { roughness: 0.95 }), brick: X(brickTex(T), { roughness: 0.85 }),
    glassT: X(windowsTex(T, '#7ab8f0', '#c8d4e4'), { roughness: 0.25, metalness: 0.3 }), glassB: X(windowsTex(T, '#5a9ae8', '#2a3a6a'), { roughness: 0.2, metalness: 0.4 }),
    pane: S({ color: '#bfe2ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false }),
    red: S({ color: '#e0322a', roughness: 0.45 }), redD: S({ color: '#a8221e', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), blue: S({ color: '#1f5ad8', roughness: 0.42 }), blueD: S({ color: '#123a8a', roughness: 0.45 }), navy: S({ color: '#1a2450', roughness: 0.5 }),
    teal: S({ color: '#2ab0a8', roughness: 0.45 }), green: S({ color: '#2a8a4a', roughness: 0.5 }), orange: S({ color: '#ff7a1a', roughness: 0.45 }), pink: S({ color: '#ff7ab0', roughness: 0.45 }), purple: S({ color: '#7a4ad0', roughness: 0.45 }),
    white: S({ color: '#f8f6f0', roughness: 0.5 }), cream: S({ color: '#f4ead0', roughness: 0.6 }), grey: S({ color: '#8a929e', roughness: 0.6 }), greyL: S({ color: '#c8ccd4', roughness: 0.55 }), greyD: S({ color: '#4a505c', roughness: 0.5 }),
    black: S({ color: '#1e1e24', roughness: 0.4 }), steel: S({ color: '#aab4c2', roughness: 0.3, metalness: 0.6 }), brass: S({ color: '#d8a83a', roughness: 0.3, metalness: 0.7 }), stone: S({ color: '#e8e2d4', roughness: 0.8 }), stoneD: S({ color: '#c8c0b0', roughness: 0.8 }),
    manila: S({ color: '#e8c884', roughness: 0.85 }), paper: S({ color: '#fbf8f0', roughness: 0.85 }), money: S({ color: '#9ccf8a', roughness: 0.8 }), band: S({ color: '#f4e9c0', roughness: 0.7 }),
    jet: S({ color: '#9aa2ac', roughness: 0.5, metalness: 0.25 }), jetD: S({ color: '#6a727e', roughness: 0.5, metalness: 0.25 }), canopy: S({ color: '#2a3a5a', roughness: 0.08, metalness: 0.5 }),
    leaf: S({ color: '#3fa34a', roughness: 0.8 }), leafD: S({ color: '#2e8a3e', roughness: 0.8 }), bark: S({ color: '#7a4a2a', roughness: 0.9 }), screen: S({ color: '#101418', roughness: 0.2 }),
    lamp: new T.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }), glow: new T.MeshBasicMaterial({ color: '#ffb04a', toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending }),
    car: [S({ color: '#e0322a', roughness: 0.35 }), S({ color: '#2a68d0', roughness: 0.35 }), S({ color: '#ffc81c', roughness: 0.35 }), S({ color: '#f4f0e8', roughness: 0.35 }), S({ color: '#2ab0a8', roughness: 0.35 })],
  };
  M.lamp.userData.noTone = true; M.glow.userData.noTone = true; return M; }); }
export const MATS = mats;

// ================================================================= THE COLA LOGO =====================================
// an invented badge: a red-white-blue circle with a wave, the word POINTS under it
export function logo(x, cx, cy, R, o = {}) { x.save(); x.translate(cx, cy);
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
  x.save(); x.beginPath(); x.arc(0, 0, R * 0.9, 0, TAU); x.clip();
  x.fillStyle = '#e0242a'; x.fillRect(-R, -R, 2 * R, R * 0.92); x.fillStyle = '#1f4ad0'; x.fillRect(-R, R * 0.08, 2 * R, R);
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-R, -R * 0.02); x.bezierCurveTo(-R * 0.3, -R * 0.5, R * 0.3, R * 0.45, R, -R * 0.08); x.lineTo(R, R * 0.22); x.bezierCurveTo(R * 0.3, R * 0.75, -R * 0.3, -R * 0.2, -R, R * 0.28); x.closePath(); x.fill(); x.restore();
  x.strokeStyle = o.ring || '#0a1a5a'; x.lineWidth = R * 0.1; x.beginPath(); x.arc(0, 0, R * 0.95, 0, TAU); x.stroke();
  if (o.word !== false) stencil(x, o.word || 'POINTS', 0, R * 1.42, R * 0.62, o.wordC || '#ffffff', { stroke: o.wordS || '#0a1a5a', sw: R * 0.12 });
  x.restore(); }

// ================================================================= THE ADVERT (TV screen) ============================
// q: { t (seconds, for the little motions), jet 0..1 (descends and lands), price (text), tick 0..1 (the price banner pulses), mode 'ad' }
export function adScreen(x, w, h, q = {}) { const t = q.t ?? 0, jk = clamp(q.jet ?? 0.6);
  const sky = x.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#3a8ae8'); sky.addColorStop(1, '#bfe4ff'); x.fillStyle = sky; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy, s] of [[0.15, 0.12, 1], [0.7, 0.09, 1.3], [0.92, 0.2, 0.8]]) { const ox = ((cx * w + t * 12) % (w + 120)) - 60; x.beginPath(); x.ellipse(ox, cy * h, 46 * s, 16 * s, 0, 0, TAU); x.ellipse(ox + 30 * s, cy * h - 8 * s, 30 * s, 14 * s, 0, 0, TAU); x.fill(); }
  // the school: brick, white trim, a clock, steps
  const gy = h * 0.62; x.fillStyle = '#5cbf4a'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c8c0b0'; x.fillRect(w * 0.38, gy, w * 0.24, h - gy);
  x.fillStyle = '#c0583a'; x.fillRect(w * 0.08, gy - h * 0.3, w * 0.84, h * 0.3); x.fillStyle = '#a84a30'; x.fillRect(w * 0.08, gy - h * 0.32, w * 0.84, h * 0.03);
  x.fillStyle = '#f4f0e4'; x.fillRect(w * 0.42, gy - h * 0.4, w * 0.16, h * 0.4); x.beginPath(); x.moveTo(w * 0.4, gy - h * 0.4); x.lineTo(w * 0.5, gy - h * 0.5); x.lineTo(w * 0.6, gy - h * 0.4); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w * 0.5, gy - h * 0.33, h * 0.035, 0, TAU); x.fill();
  x.fillStyle = '#9ad4ff'; for (let i = 0; i < 6; i++) { const wx = w * (0.12 + i * 0.13 + (i > 2 ? 0.08 : 0)); if (wx > w * 0.85) continue; x.fillRect(wx, gy - h * 0.24, w * 0.07, h * 0.08); x.fillRect(wx, gy - h * 0.12, w * 0.07, h * 0.08); }
  x.fillStyle = '#6a3a1e'; x.fillRect(w * 0.47, gy - h * 0.1, w * 0.06, h * 0.1);
  // students and flying papers
  const kids = [[0.18, '#ffc81c'], [0.27, '#e0322a'], [0.73, '#2ab0a8'], [0.83, '#7a4ad0']]; kids.forEach(([kx, c], i) => { const bx = kx * w, by = h * 0.86 + (i % 2) * h * 0.05, lean = jk > 0.5 ? Math.sin(t * 9 + i) * 3 : 0;
    x.fillStyle = c; x.fillRect(bx - 8 + lean, by - 34, 16, 24); x.fillStyle = '#2a3a6a'; x.fillRect(bx - 7, by - 10, 6, 12); x.fillRect(bx + 1, by - 10, 6, 12); x.fillStyle = '#f0c8a0'; x.beginPath(); x.arc(bx + lean, by - 42, 8, 0, TAU); x.fill(); });
  if (jk > 0.3) { x.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const a = t * 3 + i * 1.7, px = w * (0.3 + 0.4 * ((i * 0.37 + t * 0.6) % 1)), py = h * (0.55 + 0.3 * Math.sin(a * 0.7)); x.save(); x.translate(px, py); x.rotate(a); x.fillRect(-7, -5, 14, 10); x.restore(); } }
  // the jump jet: hovering down onto the grass, nozzles glowing
  const jx = w * 0.5 + Math.sin(t * 1.3) * w * 0.02, jy = lerp(h * 0.18, h * 0.66, jk * jk * (3 - 2 * jk)), s = w / 512;
  x.save(); x.translate(jx, jy); x.scale(s, s);
  x.fillStyle = 'rgba(255,170,60,.85)'; for (const nx of [-38, 38]) { x.beginPath(); x.moveTo(nx - 10, 14); x.lineTo(nx + 10, 14); x.lineTo(nx + 4 * Math.sin(t * 30), 40 + 8 * Math.sin(t * 23)); x.closePath(); x.fill(); }
  x.fillStyle = '#8a929e'; x.beginPath(); x.moveTo(-110, 0); x.lineTo(90, -6); x.quadraticCurveTo(122, -2, 128, 6); x.lineTo(90, 14); x.lineTo(-110, 10); x.closePath(); x.fill();
  x.fillStyle = '#6a727e'; x.beginPath(); x.moveTo(-60, 2); x.lineTo(20, 2); x.lineTo(-30, 22); x.lineTo(-84, 22); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-100, 0); x.lineTo(-84, -34); x.lineTo(-70, -34); x.lineTo(-74, 0); x.fill();
  x.fillStyle = '#2a3a5a'; x.beginPath(); x.ellipse(70, -6, 22, 8, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(-50, -2, 26, 4);
  x.strokeStyle = INKC; x.lineWidth = 3; x.beginPath(); x.moveTo(-110, 0); x.lineTo(90, -6); x.quadraticCurveTo(122, -2, 128, 6); x.lineTo(90, 14); x.lineTo(-110, 10); x.closePath(); x.stroke(); x.restore();
  // dust under it when it lands
  if (jk > 0.75) { x.fillStyle = `rgba(240,230,210,${(jk - 0.75) * 2.4})`; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(jx + (i - 2.5) * 40 * s + Math.sin(t * 5 + i) * 6, h * 0.8, 40 * s, 16 * s, 0, 0, TAU); x.fill(); } }
  // the price banner
  if (q.price) { const by = h * 0.8, bh = h * 0.16, pk = 1 + 0.06 * (q.tick ?? 0); x.save(); x.translate(w / 2, by + bh / 2); x.scale(pk, pk);
    x.fillStyle = '#1f3ab8'; x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.roundRect(-w * 0.46, -bh / 2, w * 0.92, bh, 14); x.fill(); x.stroke();
    logo(x, -w * 0.38, 0, bh * 0.3, { word: false }); stencil(x, q.price, w * 0.06, 2, bh * 0.56, '#ffd23a', { stroke: INKC, sw: 6, max: w * 0.74 }); x.restore(); }
  if (q.small) stencil(x, q.small, w / 2, h * 0.075, h * 0.05, '#ffffff', { stroke: INKC, sw: 4 });
  // CRT: scanlines and a vignette
  x.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 2);
  const vg = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vg; x.fillRect(0, 0, w, h); }

// ================================================================= PROPS =============================================
export function envelope(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'envelope'; const W = 0.34, H = 0.24, D = 0.035;
  const tex = canvasTex(T, 680, 480, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const kk = [Math.round(clamp(q.sticker ?? 0) * 10), Math.round(clamp(q.returned ?? 0) * 10)].join('|'); if (kk === key) return; key = kk; const w = 680, h = 480;
    x.globalAlpha = 1; x.fillStyle = '#ecc98a'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(150,110,50,${r() * 0.08})`; x.fillRect(r() * w, r() * h, 10 + r() * 60, 2 + r() * 4); }
    x.strokeStyle = 'rgba(120,80,30,.5)'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
    stencil(x, 'TO:', 190, 200, 34, '#3a2a1a', { align: 'left', font: FONT(34, 800) }); stencil(x, 'PEPSI POINTS', 260, 200, 46, '#1a2a6a', { align: 'left', font: FONT(46, 800) });
    stencil(x, 'JET DEPARTMENT', 260, 252, 34, '#1a2a6a', { align: 'left', font: FONT(34, 800) }); x.fillStyle = 'rgba(26,42,106,.55)'; x.fillRect(260, 284, 250, 6); x.fillRect(260, 310, 200, 6);
    x.fillStyle = '#d8261c'; x.fillRect(w - 120, 30, 86, 100); x.fillStyle = '#ffffff'; x.fillRect(w - 112, 38, 70, 84); x.fillStyle = '#1f4ad0'; x.fillRect(w - 104, 46, 54, 68); stencil(x, '32c', w - 77, 80, 24, '#ffffff');
    stencil(x, 'J. LEONARD', 40, 50, 26, '#3a2a1a', { align: 'left', font: FONT(26, 700) });
    const sk = clamp(q.sticker ?? 0); if (sk > 0) { x.save(); x.translate(150, 380); x.rotate(-0.12); const s = 1 + 0.6 * (1 - sk); x.scale(s, s); x.globalAlpha = Math.min(1, sk * 1.5);
      x.fillStyle = '#ffd23a'; x.strokeStyle = INKC; x.lineWidth = 6; x.beginPath(); x.roundRect(-130, -46, 260, 92, 16); x.fill(); x.stroke(); stencil(x, '+ $10', 0, -12, 46, '#d8261c'); stencil(x, 'SHIPPING', 0, 26, 30, INKC); x.restore(); }
    const rk = clamp(q.returned ?? 0); if (rk > 0) { x.save(); x.translate(w * 0.56, h * 0.62); x.rotate(-0.22); x.globalAlpha = rk; const s = 1 + 0.5 * (1 - rk); x.scale(s, s); x.strokeStyle = '#d8261c'; x.lineWidth = 12; x.beginPath(); x.roundRect(-230, -62, 460, 124, 14); x.stroke();
      stencil(x, 'RETURNED', 0, 4, 92, '#d8261c'); x.globalCompositeOperation = 'destination-out'; const r2 = K.rng(9); for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r2() * 0.5})`; x.beginPath(); x.arc((r2() - 0.5) * 460, (r2() - 0.5) * 124, 1 + r2() * 4, 0, TAU); x.fill(); } x.restore(); }
    tex.needsUpdate = true; };
  draw({}); const body = new T.Mesh(new T.BoxGeometry(W, H, D), [M.manila, M.manila, M.manila, M.manila, new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }), M.manila]); body.castShadow = true; body.userData.inkClass = 'hidden'; body.userData.noCheck = true; g.add(body);
  // the flap on the back (-z), hinged at the top edge
  const fh = new T.Group(); fh.position.set(0, H / 2, -D / 2 - 0.001); g.add(fh); const fs = new T.Shape(); fs.moveTo(-W / 2, 0); fs.lineTo(W / 2, 0); fs.lineTo(0, -H * 0.55); fs.closePath();
  const flap = new T.Mesh(new T.ShapeGeometry(fs), new T.MeshStandardMaterial({ color: '#d8b070', roughness: 0.85, side: T.DoubleSide })); flap.userData.inkClass = 'hidden'; flap.userData.noCheck = true; fh.add(flap);
  g.userData.set = (q) => { draw(q); fh.rotation.x = -clamp(q.open ?? 0) * 2.6; };
  g.userData.marks = { inside: new T.Box3(new T.Vector3(-W / 2, -H / 2, -D / 2), new T.Vector3(W / 2, H / 2, D / 2)) }; g.userData.size = [W, H, D]; return g; }

export function chequeB(T, o = {}) { const g = new T.Group(); g.name = 'chequeB'; const W = o.w ?? 0.3, H = W * 0.44;
  const tex = canvasTex(T, 800, 352, (x, w, h) => { x.fillStyle = '#e8f4ff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a6ab8'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = 'rgba(58,106,184,.12)'; for (let i = 0; i < 30; i++) x.fillRect(0, i * 12, w, 4);
    stencil(x, 'PAY TO: PEPSICO', 40, 70, 40, '#1a2a6a', { align: 'left' }); x.fillStyle = '#ffffff'; x.fillRect(430, 120, 340, 90); x.strokeStyle = '#1a2a6a'; x.lineWidth = 4; x.strokeRect(430, 120, 340, 90);
    stencil(x, o.amount || '$700,008.50', 600, 168, 60, '#1a2a6a', { max: 320 }); stencil(x, 'SEVEN HUNDRED THOUSAND & 8.50', 40, 240, 30, '#1a2a6a', { align: 'left', max: 700 });
    x.strokeStyle = '#1a2a6a'; x.lineWidth = 4; x.beginPath(); x.moveTo(470, 300); for (let i = 1; i < 16; i++) x.lineTo(470 + i * 18, 300 - Math.sin(i * 1.7) * 14); x.stroke(); });
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.castShadow = true; g.add(m); g.userData.size = [W, H]; return g; }

function billTex(T) { return cache(T, 'billT', () => canvasTex(T, 256, 110, (x, w, h) => { x.fillStyle = '#b8dca8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a6a3a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
  x.fillStyle = '#e8f4e0'; x.beginPath(); x.ellipse(w / 2, h / 2, 30, 38, 0, 0, TAU); x.fill(); x.fillStyle = '#2a6a3a'; x.beginPath(); x.arc(w / 2, h / 2 - 8, 12, 0, TAU); x.fill(); x.fillRect(w / 2 - 16, h / 2 + 6, 32, 16);
  stencil(x, '10', 34, 30, 30, '#1e5a2e'); stencil(x, '10', w - 34, h - 28, 30, '#1e5a2e'); })); }
export function bill(T) { const g = new T.Group(); g.name = 'bill'; const m = new T.Mesh(new T.PlaneGeometry(0.156, 0.066), new T.MeshStandardMaterial({ map: billTex(T), roughness: 0.85, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.castShadow = true; g.add(m); return g; }
export function moneyStack(T, n = 6) { const M = mats(T), g = new T.Group(); g.name = 'moneyStack'; const top = new T.MeshStandardMaterial({ map: billTex(T), roughness: 0.8 }), r = K.rng(n * 7);
  for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.BoxGeometry(0.156, 0.03, 0.066), [M.money, M.money, top, M.money, M.money, M.money]); m.position.set((r() - 0.5) * 0.01, 0.015 + i * 0.031, (r() - 0.5) * 0.01); m.rotation.y = (r() - 0.5) * 0.08; m.castShadow = true; g.add(m);
    const b = new T.Mesh(new T.BoxGeometry(0.03, 0.032, 0.068), M.band); b.position.copy(m.position); b.rotation.y = m.rotation.y; g.add(b); }
  noCheck(g); g.traverse(q => { if (q.isMesh) q.userData.inkClass = 'hidden'; }); return g; }

export function gavel(T) { const M = mats(T), g = new T.Group(); g.name = 'gavel'; const k = makeKit(T, g);
  k.cyl(0.04, 0.04, 0.13, M.oakD, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 16 }); for (const s of [-1, 1]) k.cyl(0.043, 0.043, 0.014, M.brass, s * 0.045, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 16 });
  k.cyl(0.011, 0.014, 0.26, M.oak, 0, 0, -0.14, { rot: [Math.PI / 2, 0, 0], seg: 10 }); noCheck(g); return g; }
export function block(T) { const M = mats(T), g = new T.Group(); g.name = 'block'; const k = makeKit(T, g); k.cyl(0.08, 0.085, 0.035, M.oakD, 0, 0.0175, 0, { seg: 20 }); noCheck(g); return g; }

export function tv(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'tv'; const k = makeKit(T, g), W = o.w ?? 0.62, H = W * 0.78, D = W * 0.8;
  k.box(W, H, D * 0.55, M.greyD, 0, H / 2, -D * 0.02, { r: 0.03 }); k.box(W * 0.8, H * 0.8, D * 0.5, M.black, 0, H / 2, -D * 0.4, { r: 0.05 });
  k.box(W * 0.06, H * 0.5, 0.02, M.black, W * 0.42, H * 0.5, D * 0.26, { r: 0.004 }); for (let i = 0; i < 3; i++) k.cyl(0.012, 0.012, 0.02, M.steel, W * 0.42, H * (0.66 - i * 0.12), D * 0.27, { rot: [Math.PI / 2, 0, 0], seg: 10 });
  const tex = canvasTex(T, 1024, 768, (x, w, h) => adScreen(x, w, h, {})); let key = '';
  const scr = new T.Mesh(new T.PlaneGeometry(W * 0.76, H * 0.8), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(-W * 0.06, H * 0.5, D * 0.262); scr.userData.inkClass = 'hidden'; scr.userData.noCheck = true; g.add(scr);
  const glass = new T.Mesh(new T.PlaneGeometry(W * 0.78, H * 0.82), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.08, depthWrite: false })); glass.position.copy(scr.position).add(new T.Vector3(0, 0, 0.004)); glass.userData.inkClass = 'hidden'; glass.userData.noCheck = true;
  g.userData.set = (q = {}) => { const kk = JSON.stringify([Math.round((q.t ?? 0) * 30), q.jet != null ? Math.round(q.jet * 60) : -1, q.price, Math.round((q.tick ?? 0) * 10), q.small]); if (kk === key) return; key = kk; adScreen(tex.image.getContext('2d'), 1024, 768, q); tex.needsUpdate = true; };
  // paint(key, fn): fn(ctx, 1024, 768) draws the frame; redrawn only when key changes (keys are pure functions of t)
  g.userData.paint = (kk, fn) => { kk = 'p' + kk; if (kk === key) return; key = kk; fn(tex.image.getContext('2d'), 1024, 768); tex.needsUpdate = true; };
  g.userData.screen = scr; g.userData.size = [W, H, D]; g.userData.screenH = H * 0.5; noCheck(g); return g; }
export function tvCart(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'tvCart'; const k = makeKit(T, g), W = 0.7, Dp = 0.5, TOP = 0.95;
  for (const y of [0.18, 0.56, TOP - 0.02]) k.box(W, 0.03, Dp, M.greyD, 0, y, 0, { r: 0.006 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.box(0.03, TOP, 0.03, M.steel, sx * (W / 2 - 0.02), TOP / 2, sz * (Dp / 2 - 0.02), { r: 0.004 }); k.cyl(0.035, 0.035, 0.03, M.black, sx * (W / 2 - 0.04), 0.035, sz * (Dp / 2 - 0.04), { rot: [0, 0, Math.PI / 2], seg: 12 }); }
  k.box(0.3, 0.12, 0.25, M.black, 0, 0.26, 0, { r: 0.01 }); const set = tv(T, { w: 0.6 }); set.position.set(0, TOP, 0); g.add(set);
  g.userData.tv = set; g.userData.marks = { handle: new T.Vector3(0, TOP - 0.05, -Dp / 2 - 0.05), top: TOP }; noCheck(g); return g; }

export function cerealBox(T) { const M = mats(T), g = new T.Group(); g.name = 'cerealBox'; const W = 0.26, H = 0.36, D = 0.08;
  const front = cache(T, 'cerealF', () => canvasTex(T, 520, 720, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a8ae8'); gr.addColorStop(1, '#1a4ab8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffd23a'; for (let i = 0; i < 12; i++) { x.save(); x.translate(w / 2, h * 0.55); x.rotate(i / 12 * TAU); x.beginPath(); x.moveTo(0, 0); x.lineTo(-30, -400); x.lineTo(30, -400); x.closePath(); x.globalAlpha = 0.25; x.fill(); x.restore(); }
    stencil(x, 'CRUNCHY', w / 2, 70, 86, '#ffd23a', { stroke: INKC, sw: 12 }); stencil(x, 'STRIPES', w / 2, 150, 86, '#ff7a1a', { stroke: INKC, sw: 12 });
    // the tiger: round orange head, black stripes, big grin, a red baseball cap turned sideways, a thumbs-up paw
    const cx = w / 2, cy = h * 0.55; x.lineWidth = 8; x.strokeStyle = INKC;
    x.fillStyle = '#ff8a1a'; for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 110, cy - 110, 40, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#ffd8b0'; x.beginPath(); x.arc(cx + s * 110, cy - 110, 18, 0, TAU); x.fill(); x.fillStyle = '#ff8a1a'; }
    x.beginPath(); x.ellipse(cx, cy, 150, 135, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = INKC; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 150, cy - 30); x.lineTo(cx + s * 100, cy - 20); x.lineTo(cx + s * 150, cy - 5); x.fill(); x.beginPath(); x.moveTo(cx + s * 146, cy + 30); x.lineTo(cx + s * 104, cy + 30); x.lineTo(cx + s * 140, cy + 52); x.fill(); }
    x.beginPath(); x.moveTo(cx - 20, cy - 135); x.lineTo(cx, cy - 90); x.lineTo(cx + 20, cy - 135); x.fill();
    x.fillStyle = '#fff4e0'; x.beginPath(); x.ellipse(cx, cy + 50, 92, 62, 0, 0, TAU); x.fill(); x.stroke();
    for (const s of [-1, 1]) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx + s * 52, cy - 30, 30, 36, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#2a7a3a'; x.beginPath(); x.arc(cx + s * 46, cy - 26, 15, 0, TAU); x.fill(); x.fillStyle = INKC; x.beginPath(); x.arc(cx + s * 44, cy - 24, 8, 0, TAU); x.fill(); }
    x.fillStyle = '#e0607a'; x.beginPath(); x.ellipse(cx, cy + 14, 22, 14, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#a8221e'; x.beginPath(); x.moveTo(cx - 60, cy + 46); x.quadraticCurveTo(cx, cy + 120, cx + 60, cy + 46); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#ffffff'; x.fillRect(cx - 36, cy + 46, 22, 16); x.fillRect(cx + 14, cy + 46, 22, 16);
    x.fillStyle = '#e0322a'; x.beginPath(); x.ellipse(cx - 10, cy - 128, 120, 46, -0.15, Math.PI, TAU); x.fill(); x.stroke(); x.beginPath(); x.ellipse(cx + 110, cy - 112, 70, 18, -0.4, 0, TAU); x.fill(); x.stroke();
    stencil(x, 'S', cx - 14, cy - 150, 44, '#ffffff');
    x.fillStyle = '#ffd23a'; x.beginPath(); x.ellipse(w * 0.5, h * 0.92, 170, 40, 0, 0, TAU); x.fill(); x.stroke(); stencil(x, 'NOW WITH MORE CRUNCH!', w / 2, h * 0.92, 30, INKC); }));
  const side = cache(T, 'cerealS', () => canvasTex(T, 128, 720, (x, w, h) => { x.fillStyle = '#1a4ab8'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(10, 200, w - 20, 300); x.fillStyle = 'rgba(0,0,0,.5)'; for (let y = 220; y < 480; y += 18) x.fillRect(18, y, w - 36, 6); }));
  const mf = new T.MeshStandardMaterial({ map: front, roughness: 0.6 }), ms = new T.MeshStandardMaterial({ map: side, roughness: 0.6 }), mt = new T.MeshStandardMaterial({ color: '#1a4ab8', roughness: 0.6 });
  const m = new T.Mesh(new T.BoxGeometry(W, H, D), [ms, ms, mt, mt, mf, mf]); m.position.y = H / 2; m.castShadow = true; m.userData.noCheck = true; g.add(m); g.userData.size = [W, H, D]; return g; }
export function bowl(T) { const M = mats(T), g = new T.Group(); g.name = 'bowl'; const k = makeKit(T, g);
  k.lathe([[0.001, 0], [0.04, 0], [0.075, 0.03], [0.085, 0.07], [0.08, 0.07], [0.07, 0.032], [0.035, 0.008], [0.001, 0.008]], M.white, 0, 0, 0, { seg: 24 });
  const milk = k.cyl(0.074, 0.074, 0.004, M.cream, 0, 0.058, 0, { seg: 24, ink: 'none' }); const r = K.rng(4); for (let i = 0; i < 18; i++) { const a = r() * TAU, d = r() * 0.06; k.sph(0.011, M.orange, Math.cos(a) * d, 0.062, Math.sin(a) * d, { seg: 6, seg2: 4 }); } noCheck(g); return g; }
export function spoon(T) { const M = mats(T), g = new T.Group(); g.name = 'spoon'; const k = makeKit(T, g); k.box(0.012, 0.004, 0.13, M.steel, 0, 0, -0.065, { r: 0.002 }); const b = k.sph(0.022, M.steel, 0, 0, -0.15, { seg: 10 }); b.scale.set(1, 0.3, 1.4); noCheck(g); return g; }
export function phone(T) { const M = mats(T), g = new T.Group(); g.name = 'phone'; const k = makeKit(T, g); k.box(0.05, 0.03, 0.2, M.red, 0, 0, 0, { r: 0.012 }); for (const s of [-1, 1]) k.box(0.06, 0.045, 0.06, M.red, 0, -0.02, s * 0.09, { r: 0.015 }); noCheck(g); return g; }
export function easel(T) { const M = mats(T), g = new T.Group(); g.name = 'easel'; const k = makeKit(T, g);
  for (const s of [-1, 1]) { const l = k.box(0.04, 1.9, 0.04, M.oak, s * 0.45, 0.95, 0, { r: 0.006 }); l.rotation.z = s * 0.08; } const bl = k.box(0.04, 1.8, 0.04, M.oak, 0, 0.9, -0.42, { r: 0.006 }); bl.rotation.x = -0.24; k.box(1.0, 0.04, 0.08, M.oak, 0, 0.7, 0.04, { r: 0.006 });
  const tex = canvasTex(T, 700, 520, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const z = clamp(q.zeros ?? 0), kk = Math.round(z * 20); if (kk === key) return; key = kk; const w = 700, h = 520; x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
    stencil(x, 'NEW TV ADVERT: FINAL FRAME', w / 2, 40, 30, '#1a2a6a'); x.save(); x.translate(60, 70); x.scale(580 / 512, 300 / 384); adScreen(x, 512, 384, { t: 0, jet: 1 }); x.restore(); x.strokeRect(60, 70, 580, 300);
    stencil(x, (z < 0.45 ? '7,000,000' : z < 0.8 ? '70,000,000' : '700,000,000') + ' POINTS', w / 2, 440, 64, '#1f3ab8', { max: w - 40 });
    if (z > 0) { x.strokeStyle = '#d8261c'; x.lineWidth = 6; x.beginPath(); x.ellipse(w / 2 + 120, 440, 120 * Math.min(1, z * 1.4), 46, 0, 0, TAU * Math.min(1, z * 1.4)); x.stroke(); } tex.needsUpdate = true; };
  draw({}); const board = new T.Mesh(new T.BoxGeometry(1.1, 0.82, 0.02), [M.white, M.white, M.white, M.white, new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }), M.white]); board.position.set(0, 1.18, 0.06); board.rotation.x = -0.06; board.userData.inkClass = 'hidden'; g.add(board);
  g.userData.set = draw; g.userData.board = board; noCheck(g); return g; }

export function jetB(T) { const M = mats(T), g = new T.Group(); g.name = 'jetB'; const k = makeKit(T, g), body = new T.Group(); g.add(body);
  k.cyl(0.75, 0.6, 9.0, M.jet, 0, 2.0, 0, { p: body, rot: [0, 0, Math.PI / 2], seg: 20 }); k.cyl(0.02, 0.75, 2.6, M.jet, 5.8, 2.0, 0, { p: body, rot: [0, 0, -Math.PI / 2], seg: 20 });
  const cn = k.sph(0.62, M.canopy, 3.4, 2.62, 0, { p: body, seg: 16 }); cn.scale.set(2.0, 0.75, 0.85);
  const wing = new T.Shape(); wing.moveTo(1.2, 0); wing.lineTo(-1.4, 4.4); wing.lineTo(-2.6, 4.4); wing.lineTo(-1.6, 0); wing.closePath();
  for (const s of [-1, 1]) { const m = k.ext(wing, 0.14, M.jetD, -0.4, 2.55, 0, { p: body, bevel: 0.03 }); m.rotation.x = s * Math.PI / 2 * -1; if (s < 0) m.scale.y = -1; m.rotation.x = Math.PI / 2; m.scale.y = s; m.rotation.z = -0.06 * s; }
  const tail = new T.Shape(); tail.moveTo(0, 0); tail.lineTo(-1.2, 2.0); tail.lineTo(-1.9, 2.0); tail.lineTo(-1.4, 0); tail.closePath(); k.ext(tail, 0.1, M.jetD, -3.2, 2.5, 0, { p: body, bevel: 0.02 });
  const tp = new T.Shape(); tp.moveTo(0, 0); tp.lineTo(-0.8, 1.8); tp.lineTo(-1.3, 1.8); tp.lineTo(-1.1, 0); tp.closePath(); for (const s of [-1, 1]) { const m = k.ext(tp, 0.08, M.jetD, -3.4, 2.2, 0, { p: body, bevel: 0.02 }); m.rotation.x = Math.PI / 2; m.scale.y = s; }
  for (const s of [-1, 1]) { k.cyl(0.55, 0.55, 1.4, M.jetD, 1.6, 2.0, s * 0.85, { p: body, rot: [0, 0, Math.PI / 2], seg: 16 }); k.cyl(0.42, 0.5, 0.5, M.black, 2.35, 2.0, s * 0.85, { p: body, rot: [0, 0, Math.PI / 2], seg: 16 }); }
  const noz = []; for (const s of [-1, 1]) for (const dx of [0.9, -0.5]) { const n = k.cyl(0.24, 0.3, 0.5, M.greyD, dx, 1.45, s * 1.0, { p: body, seg: 14 }); const gl = new T.Mesh(new T.ConeGeometry(0.26, 1.4, 14, 1, true), M.glow); gl.rotation.x = Math.PI; gl.position.set(dx, 0.6, s * 1.0); gl.userData.inkClass = 'hidden'; gl.userData.noCheck = true; body.add(gl); noz.push(gl); }
  const roundel = canvasTex(T, 128, 128, (x) => { x.fillStyle = '#1f3a8a'; x.beginPath(); x.arc(64, 64, 60, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 40, 0, TAU); x.fill(); x.fillStyle = '#d8261c'; x.beginPath(); x.arc(64, 64, 22, 0, TAU); x.fill(); });
  for (const s of [-1, 1]) { const r = plane(T, 0.7, 0.7, roundel, { alpha: true }); r.position.set(-0.4, 2.0, s * 0.76); r.rotation.y = s > 0 ? 0 : Math.PI; body.add(r); }
  noCheck(g); g.userData.set = (q = {}) => { body.position.y = (q.hover ?? 0) * 0.08; noz.forEach((n, i) => { const f = clamp(q.nozzle ?? 1); n.visible = f > 0.02; n.scale.set(1, f * (0.9 + 0.15 * Math.sin((q.t ?? 0) * 40 + i * 2)), 1); n.position.y = 1.45 - 0.7 * f; }); };
  g.userData.set({}); return g; }

// ================================================================= INVESTORS' ROOM ===================================
const L_ROOM = { tone: { lit: [1.6, 1.52, 1.4], shade: [0.62, 0.6, 0.7], lift: [0.03, 0.03, 0.035], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff8ec', '#a8b0c8', 1.45], sun: ['#fff2dc', 2.4], fill: 0.6, lamps: 1, envI: 0.35, fog: ['#e8e4dc', 30, 120], exp: 0.72 } };
const L_COURT = { tone: { lit: [1.56, 1.46, 1.32], shade: [0.56, 0.52, 0.6], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff2dc', '#b09878', 1.35], sun: ['#fff0d0', 2.4], fill: 0.55, lamps: 1, envI: 0.32, fog: ['#e0d0b8', 30, 120], exp: 0.72 } };
const L_KITCHEN = { tone: { lit: [1.64, 1.54, 1.36], shade: [0.64, 0.6, 0.66], lift: [0.035, 0.03, 0.03], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.93],
  env: { hemi: ['#fff6e0', '#c0a888', 1.45], sun: ['#fff0cc', 2.5], fill: 0.6, lamps: 1, envI: 0.35, fog: ['#f0e4c8', 30, 120], exp: 0.72 } };
export const LIGHTS = { room: L_ROOM, court: L_COURT, kitchen: L_KITCHEN };
const lampsAt = (T, root, k, M, pts, HH, lamps, o = {}) => { for (const [x, z] of pts) { const g = k.group(x, HH, z, 0); k.cyl(0.32, 0.32, 0.05, M.white, 0, -0.03, 0, { p: g, cast: false, seg: 20 }); const b = k.cyl(0.28, 0.28, 0.02, M.lamp, 0, -0.06, 0, { p: g, cast: false, seg: 20, ink: 'none' }); b.userData.noCheck = true;
  const L = new T.PointLight(o.col || '#fff2dc', 0, 12, 1.2); L.position.set(x, HH - 0.5, z); L.userData.k = o.k ?? 5; root.add(L); lamps.push(L); } };
const room = (T, k, M, X0, X1, Z0, Z1, HH, floor, wall, o = {}) => { k.box(X1 - X0, 0.1, Z1 - Z0, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: o.fuv ?? [1.2, 1.2] });
  if (o.ceil !== false) k.box(X1 - X0, 0.1, Z1 - Z0, M.white, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.16, wall, (X0 + X1) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette' }); for (const x of [X0, X1]) k.box(0.16, HH, Z1 - Z0, wall, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' });
  if (o.skirt) { k.box(X1 - X0, 0.12, 0.04, o.skirt, (X0 + X1) / 2, 0.06, Z0 + 0.1, { r: 0.005 }); for (const x of [X0, X1]) k.box(0.04, 0.12, Z1 - Z0, o.skirt, x - Math.sign(x) * 0.1, 0.06, (Z0 + Z1) / 2, { r: 0.005 }); } };
const blinds = (T, k, M, x, y, z, w, h, ry, p) => { const g = k.group(x, y, z, ry, p); k.box(w + 0.12, h + 0.12, 0.06, M.white, 0, 0, -0.02, { p: g, r: 0.01 }); k.box(w, h, 0.02, M.glassT, 0, 0, 0.0, { p: g, r: 0, ink: 'none', cast: false });
  for (let i = 0; i < Math.floor(h / 0.09); i++) k.box(w, 0.012, 0.05, M.white, 0, h / 2 - 0.05 - i * 0.09, 0.04, { p: g, r: 0, ink: 'none', cast: false }); return g; };
export function investorRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'investorRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(5);
  const X0 = -4.2, X1 = 4.2, Z0 = -2.6, Z1 = 7, HH = 3.0;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.carpet, M.wallB, { skirt: M.white, fuv: [2, 2] });
  // the table, chairs pushed back
  k.box(3.2, 0.06, 1.2, M.oak, 0, 0.73, 0, { r: 0.02 }); for (const sx of [-1, 1]) k.box(0.1, 0.7, 0.9, M.oakD, sx * 1.35, 0.35, 0, { r: 0.01 });
  // whiteboard with JET FUND, a jet sketch and sums
  { const bt = canvasTex(T, 1200, 600, (x, w, h) => { x.fillStyle = '#fbfdff'; x.fillRect(0, 0, w, h); stencil(x, 'JET FUND', w * 0.3, 90, 110, '#d8261c', { font: FONT(110, 800) });
      x.strokeStyle = '#1f4ad0'; x.lineWidth = 10; x.beginPath(); x.moveTo(120, 330); x.lineTo(520, 300); x.lineTo(560, 320); x.lineTo(520, 345); x.lineTo(120, 350); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(260, 330); x.lineTo(380, 330); x.lineTo(300, 420); x.lineTo(220, 420); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(140, 330); x.lineTo(170, 240); x.lineTo(200, 240); x.lineTo(190, 330); x.stroke();
      ['7,000,000 pts', 'x  $0.10', '= $700,000'].forEach((s, i) => stencil(x, s, w * 0.76, 180 + i * 110, 70, i === 2 ? '#1f8a3a' : '#17121c', { font: FONT(70, 800), max: w * 0.44 }));
      x.strokeStyle = '#1f8a3a'; x.lineWidth = 8; x.beginPath(); x.ellipse(w * 0.76, 400, 230, 62, 0, 0, TAU); x.stroke(); });
    const b = plane(T, 2.6, 1.3, bt, { rough: 0.3 }); b.position.set(0, 1.75, Z0 + 0.1); root.add(b); k.box(2.7, 1.4, 0.05, M.steel, 0, 1.75, Z0 + 0.07, { r: 0.01 }); k.box(2.6, 0.05, 0.1, M.steel, 0, 1.05, Z0 + 0.12, { r: 0.01 }); }
  // windows with blinds on the side walls, plants, a water cooler, a flip chart, posters
  for (const z of [-0.6, 2.2]) { blinds(T, k, M, X0 + 0.1, 1.65, z, 1.5, 1.4, Math.PI / 2); blinds(T, k, M, X1 - 0.1, 1.65, z, 1.5, 1.4, -Math.PI / 2); }
  for (const [x, z] of [[X0 + 0.5, Z0 + 0.5], [X1 - 0.5, Z0 + 0.5]]) { k.cyl(0.22, 0.17, 0.4, M.orange, x, 0.2, z, { seg: 16 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, l = k.box(0.08, 0.9, 0.02, i % 2 ? M.leaf : M.leafD, x + Math.cos(a) * 0.08, 0.8, z + Math.sin(a) * 0.08, { r: 0.01, ink: 'none' }); l.rotation.set(Math.sin(a) * 0.5, a, -Math.cos(a) * 0.5); } }
  { const g = k.group(2.5, 0, Z0 + 0.4, 0); k.box(0.34, 1.0, 0.34, M.white, 0, 0.5, 0, { p: g, r: 0.03 }); k.cyl(0.15, 0.15, 0.42, M.blue, 0, 1.22, 0, { p: g, seg: 16 }); }
  { const pt = canvasTex(T, 300, 420, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); stencil(x, 'DREAM', w / 2, 80, 70, '#d8261c'); stencil(x, 'BIG', w / 2, 160, 80, '#1f4ad0'); x.fillStyle = '#ff7a1a'; x.beginPath(); x.arc(w / 2, 300, 70, 0, TAU); x.fill(); });
    const p = plane(T, 0.6, 0.84, pt); p.position.set(-2.6, 1.7, Z0 + 0.1); root.add(p); }
  // the chairs: office chairs round the table, pushed back (everyone is on their feet)
  const chair = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(0.48, 0.08, 0.46, M.navy, 0, 0.48, 0, { p: g, r: 0.03 }); k.box(0.46, 0.5, 0.07, M.navy, 0, 0.82, -0.22, { p: g, r: 0.03 }); k.cyl(0.03, 0.03, 0.38, M.steel, 0, 0.26, 0, { p: g, seg: 8 }); k.cyl(0.26, 0.26, 0.03, M.black, 0, 0.05, 0, { p: g, seg: 10 }); };
  chair(-2.0, -1.25, 0.4); chair(2.15, 1.1, -2.5); chair(-2.4, 1.0, 2.2);
  lampsAt(T, root, k, M, [[-1.2, 0], [1.2, 0], [0, 3]], HH, lamps);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_ROOM));
  const inv = [{ p: V(-1.15, 0, -0.98), yaw: 0 }, { p: V(0.0, 0, -0.98), yaw: 0 }, { p: V(1.1, 0, -0.98), yaw: -0.2 }, { p: V(-1.95, 0, 0.15), yaw: Math.PI / 2 }, { p: V(-0.95, 0, 0.98), yaw: Math.PI - 0.3 }];
  const marks = { inv, john: { p: V(1.95, 0, 0.55), yaw: -Math.PI / 2 - 0.35 }, top: 0.76 };
  root.userData = { kind: 'investorRoom', indoor: true, light, sunDir: V(-0.5, 0.75, 0.45).normalize(), lamps, fog: light.env.fog, noClouds: true, marks };
  return root; }

// ================================================================= TOWN (post office -> HQ -> courthouse) ============
function treeAt(T, k, M, x, z, s, r) { const g = k.group(x, 0, z, 0); k.cyl(0.16 * s, 0.24 * s, 2.4 * s, M.bark, 0, 1.2 * s, 0, { p: g, seg: 10 }); for (let i = 0; i < 6; i++) { const a = r() * TAU, d = (0.2 + r() * 0.8) * s; k.mesh(new T.IcosahedronGeometry((0.8 + r() * 0.5) * s, 1), i % 2 ? M.leaf : M.leafD, Math.cos(a) * d, (2.8 + r() * 0.9) * s, Math.sin(a) * d, { p: g, ink: 'none' }); } return g; }
function carAt(T, k, M, x, z, ry, c) { const g = k.group(x, 0, z, ry); k.box(4.2, 0.7, 1.8, c, 0, 0.6, 0, { p: g, r: 0.12 }); k.box(2.2, 0.6, 1.6, c, -0.2, 1.2, 0, { p: g, r: 0.14 }); k.box(2.0, 0.45, 1.64, M.glassB, -0.2, 1.22, 0, { p: g, r: 0.1, ink: 'none' });
  for (const sx of [-1.3, 1.3]) for (const sz of [-0.85, 0.85]) k.cyl(0.36, 0.36, 0.26, M.black, sx, 0.36, sz, { p: g, rot: [Math.PI / 2, 0, 0], seg: 14 }); return g; }
export function town(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'town'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 33), upd = [], skip = [];
  // ground: grass everywhere, paving round the buildings, the road
  k.box(240, 0.1, 200, M.grass, 30, -0.06, -40, { r: 0, cast: false, uv: [6, 6] });
  k.box(120, 0.02, 12, M.asph, 30, 0.0, -20, { r: 0, cast: false, uv: [6, 6] }); for (let i = -14; i < 16; i++) k.box(2.0, 0.005, 0.18, M.yellow, i * 4, 0.013, -20, { r: 0, cast: false, ink: 'none' });
  k.box(120, 0.12, 3, M.pave, 30, 0.02, -12.5, { r: 0, cast: false, uv: [2, 2] }); k.box(120, 0.12, 3, M.pave, 30, 0.02, -27.5, { r: 0, cast: false, uv: [2, 2] });
  // ---- post office: a roofless room (the camera never sees up past the walls); counter along z at x 0
  { const X0 = -2.6, X1 = 2.6, Z0 = -3.2, Z1 = 3.0, HH = 3.6;
    k.box(X1 - X0, 0.1, Z1 - Z0, M.lino, 0, -0.02, (Z0 + Z1) / 2, { r: 0, cast: false, uv: [1.2, 1.2] });
    k.box(X1 - X0 + 0.3, HH, 0.25, M.wallPO, 0, HH / 2, Z0, { r: 0, cls: 'silhouette' }); for (const x of [X0, X1]) k.box(0.25, HH, Z1 - Z0, M.wallPO, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cls: 'silhouette' });
    k.box(X1 - X0, 0.9, 0.04, M.blueD, 0, 0.45, Z0 + 0.14, { r: 0.004 }); for (const x of [X0, X1]) k.box(0.04, 0.9, Z1 - Z0, M.blueD, x - Math.sign(x) * 0.14, 0.45, (Z0 + Z1) / 2, { r: 0.004 });
    // the counter: wood top, blue front panels, a glass screen with a window; scale, stamp rack, leaflets
    k.box(0.7, 1.0, 3.2, M.blue, 0, 0.5, -0.9, { r: 0.02 }); k.box(0.82, 0.06, 3.3, M.oak, 0, 1.03, -0.9, { r: 0.012 });
    k.box(0.03, 0.55, 3.2, M.pane, -0.22, 1.54, -0.9, { r: 0, ink: 'none', cast: false, receive: false }); k.box(0.05, 0.05, 3.3, M.steel, -0.22, 1.78, -0.9, { r: 0.004 }); for (const z of [-2.5, -1.6]) k.box(0.05, 0.55, 0.05, M.steel, -0.22, 1.54, z, { r: 0.004 });
    { const sc = k.group(0.05, 1.06, -2.0, 0); k.box(0.3, 0.08, 0.3, M.white, 0, 0.04, 0, { p: sc, r: 0.02 }); k.box(0.26, 0.012, 0.26, M.steel, 0, 0.09, 0, { p: sc, r: 0.004 }); }
    { const rk = k.group(-0.1, 1.06, 0.3, 0); k.box(0.12, 0.08, 0.36, M.oakD, 0, 0.04, 0, { p: rk, r: 0.01 }); for (let i = 0; i < 5; i++) { k.cyl(0.01, 0.01, 0.1, M.black, 0, 0.12, -0.14 + i * 0.07, { p: rk, seg: 6 }); k.cyl(0.02, 0.02, 0.02, [M.red, M.blue, M.yellow, M.green, M.orange][i], 0, 0.18, -0.14 + i * 0.07, { p: rk, seg: 8 }); } }
    // back wall: POST OFFICE sign, a clock, stamp posters; left wall: P.O. boxes; right wall: a window and a poster
    { const st = canvasTex(T, 1400, 260, (x, w, h) => { x.fillStyle = '#1f3ab8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); stencil(x, 'POST OFFICE', w / 2, h / 2 + 6, 150, '#ffffff', { max: w - 80 }); x.fillStyle = '#d8261c'; x.fillRect(30, h - 44, w - 60, 14); });
      const s = plane(T, 3.6, 0.67, st, { rough: 0.4 }); s.position.set(0.4, 2.85, Z0 + 0.14); root.add(s); }
    { const ck = k.group(-1.9, 2.85, Z0 + 0.14, 0); k.cyl(0.24, 0.24, 0.05, M.white, 0, 0, 0.02, { p: ck, rot: [Math.PI / 2, 0, 0], seg: 24 }); const ct = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); x.stroke(); } x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 56); x.moveTo(128, 128); x.lineTo(176, 150); x.stroke(); });
      const cf = plane(T, 0.42, 0.42, ct); cf.geometry = new T.CircleGeometry(0.21, 24); cf.position.set(0, 0, 0.05); ck.add(cf); }
    const poster = (txt, sub, bg, fg, x, y, z, ry) => { const pt = canvasTex(T, 300, 400, (q, w, h) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); q.strokeStyle = '#ffffff'; q.lineWidth = 10; q.strokeRect(12, 12, w - 24, h - 24); stencil(q, txt, w / 2, 120, 60, fg, { max: w - 40 }); stencil(q, sub, w / 2, 200, 34, '#ffffff', { max: w - 40 });
      q.fillStyle = '#ffffff'; q.fillRect(80, 250, 140, 110); q.fillStyle = fg; q.fillRect(92, 262, 116, 86); }); const p = plane(T, 0.6, 0.8, pt); p.position.set(x, y, z); p.rotation.y = ry; root.add(p); };
    poster('STAMPS', '32 CENTS', '#d8261c', '#ffd23a', 1.9, 1.75, Z0 + 0.14, 0); poster('MAIL', 'EARLY', '#2a8a4a', '#ffffff', X1 - 0.14, 1.7, -1.6, -Math.PI / 2);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { k.box(0.02, 0.2, 0.22, M.brass, X0 + 0.14, 0.75 + j * 0.24, -2.6 + i * 0.25, { r: 0.004 }); }
    blinds(T, k, M, X1 - 0.14, 1.75, 1.2, 1.6, 1.3, -Math.PI / 2);
    // mail sacks on the clerk side, a mail trolley, a queue rope post
    for (const [x, z] of [[-1.7, -2.4], [-2.0, -1.8], [-1.5, 0.4]]) { const s = k.sph(0.34, M.cream, x, 0.3, z, { seg: 12 }); s.scale.set(1, 0.95, 0.8); k.cyl(0.08, 0.12, 0.2, M.cream, x, 0.68, z, { seg: 10 }); }
    for (const z of [0.9, 2.3]) { k.cyl(0.04, 0.04, 0.95, M.brass, 1.2, 0.48, z, { seg: 10 }); k.cyl(0.15, 0.15, 0.04, M.brass, 1.2, 0.02, z, { seg: 14 }); } k.tube([[1.2, 0.9, 0.9], [1.25, 0.72, 1.6], [1.2, 0.9, 2.3]], 0.025, M.red, {}); }
  // ---- car park, trees and parked cars between the post office and the road
  for (let i = 0; i < 6; i++) carAt(T, k, M, -12 + i * 5.2 + (i > 2 ? 4 : 0), -8.5, Math.PI / 2 * (i % 2 ? 1 : -1) * 0 + (r() - 0.5) * 0.1, M.car[i % 5]);
  for (let i = 0; i < 10; i++) treeAt(T, k, M, -24 + i * 6 + r() * 2, -5.2 - r() * 1.5, 1.0 + r() * 0.3, r);
  for (let i = 0; i < 3; i++) carAt(T, k, M, -16 + i * 14, i % 2 ? -18 : -22, i % 2 ? Math.PI : 0, M.car[(i + 2) % 5]);
  // ---- the HQ: plaza, sign, flagpoles, a glass tower with an open ground-floor office
  const HQZ = -40;
  k.box(60, 0.14, 12, M.paveW, 0, 0.03, -34, { r: 0, cast: false, uv: [2, 2] });
  { const gx = 0; k.box(9.0, 0.3, 7.0, M.stoneD, gx, 0.15, HQZ - 3.4, { r: 0.02, cast: false });
    // office: floor, back wall with the logo, side walls, ceiling
    k.box(8.6, 0.06, 6.6, M.carpet, gx, 0.32, HQZ - 3.4, { r: 0, cast: false, uv: [2, 2] }); k.box(8.8, 0.2, 7.0, M.white, gx, 3.9, HQZ - 3.4, { r: 0, cast: false });
    k.box(8.8, 3.6, 0.2, M.wallW, gx, 2.1, HQZ - 6.8, { r: 0, cast: false, cls: 'silhouette' }); for (const s of [-1, 1]) k.box(0.2, 3.6, 7.0, M.wallW, gx + s * 4.4, 2.1, HQZ - 3.4, { r: 0, cast: false, cls: 'silhouette' });
    const lt = canvasTex(T, 900, 700, (x, w, h) => { x.fillStyle = '#123a9a'; x.fillRect(0, 0, w, h); logo(x, w / 2, h * 0.4, h * 0.27, { wordC: '#ffd23a' }); });
    const lg = plane(T, 2.6, 2.0, lt, { rough: 0.4 }); lg.position.set(gx, 2.25, HQZ - 6.68); root.add(lg);
    // the exec's desk along x, a chair behind, a globe, a can, a trophy
    k.box(2.4, 0.06, 0.9, M.oakD, gx, 0.35 + 0.73, HQZ - 3.0, { r: 0.015 }); k.box(2.3, 0.7, 0.06, M.oak, gx, 0.35 + 0.36, HQZ - 2.58, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.5, 0.72, 0.82, M.oak, gx + s * 0.9, 0.35 + 0.36, HQZ - 3.0, { r: 0.01 });
    { const ch = k.group(gx - 0.2, 0.35, HQZ - 4.35, 0); k.box(0.6, 0.1, 0.55, M.black, 0, 0.5, 0, { p: ch, r: 0.03 }); k.box(0.6, 0.9, 0.12, M.black, 0, 1.05, -0.26, { p: ch, r: 0.04 }); k.cyl(0.03, 0.03, 0.45, M.steel, 0, 0.25, 0, { p: ch, seg: 8 }); }
    { const cn = k.group(gx + 0.85, 1.11, HQZ - 3.25, 0); k.cyl(0.033, 0.033, 0.12, M.blue, 0, 0.06, 0, { p: cn, seg: 14 }); k.cyl(0.034, 0.034, 0.02, M.red, 0, 0.07, 0, { p: cn, seg: 14 }); }
    k.sph(0.13, M.teal, gx - 0.95, 1.35, HQZ - 3.3, { seg: 14 }); k.cyl(0.02, 0.06, 0.12, M.brass, gx - 0.95, 1.16, HQZ - 3.3, { seg: 10 });
    // plants, a water cooler, a TV wall
    for (const s of [-1, 1]) { k.cyl(0.25, 0.2, 0.5, M.white, gx + s * 3.6, 0.6, HQZ - 6.0, { seg: 14 }); for (let i = 0; i < 6; i++) k.mesh(new T.IcosahedronGeometry(0.3, 1), i % 2 ? M.leaf : M.leafD, gx + s * 3.6 + Math.cos(i) * 0.2, 1.2 + (i % 3) * 0.22, HQZ - 6.0 + Math.sin(i) * 0.2, { ink: 'none' }); }
    // the tower above: blue glass floors, a crown sign
    k.box(9.2, 26, 7.4, M.glassB, gx, 4.0 + 13, HQZ - 3.4, { r: 0, cast: false, uv: [3, 3] }); k.box(9.4, 0.4, 7.6, M.white, gx, 4.0, HQZ - 3.4, { r: 0.02, cast: false });
    k.box(0.3, 3.6, 0.3, M.white, gx - 4.45, 2.1, HQZ + 0.05, { r: 0.02, cast: false }); k.box(0.3, 3.6, 0.3, M.white, gx + 4.45, 2.1, HQZ + 0.05, { r: 0.02, cast: false });
    const glass = new T.Mesh(new T.PlaneGeometry(8.6, 3.5), M.pane); glass.position.set(gx, 2.1, HQZ + 0.05); glass.userData.inkClass = 'hidden'; glass.userData.noCheck = glass.userData.noFit = true; root.add(glass); skip.push(glass);
    for (const x of [-2.15, 0, 2.15]) k.box(0.07, 3.5, 0.07, M.white, gx + x, 2.1, HQZ + 0.06, { r: 0.01, cast: false });
    const crown = canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); logo(x, w / 2, h * 0.4, h * 0.3, { wordC: '#ffffff' }); }); const cr = plane(T, 6, 6, crown, { alpha: true }); cr.position.set(gx, 25, HQZ + 0.4); root.add(cr);
    // plaza: a POINTS monument sign, flagpoles, planters
    const sg = canvasTex(T, 900, 360, (x, w, h) => { x.fillStyle = '#1f3ab8'; x.fillRect(0, 0, w, h); logo(x, 170, h / 2 - 20, 110, { word: false }); stencil(x, 'POINTS', 560, h / 2 - 30, 150, '#ffffff', { stroke: '#0a1a5a', sw: 14 }); stencil(x, 'HEADQUARTERS', 560, h / 2 + 90, 54, '#ffd23a'); });
    k.box(4.2, 1.6, 0.5, M.stone, gx + 6.5, 0.9, HQZ + 4.0, { r: 0.04 }); const sp = plane(T, 3.9, 1.4, sg, { rough: 0.4 }); sp.position.set(gx + 6.5, 0.95, HQZ + 4.26); root.add(sp);
    for (const x of [-7, -5.5, -4]) { k.cyl(0.05, 0.06, 8, M.steel, gx + x, 4, HQZ + 3, { seg: 8 }); }
    for (const x of [-10, 10]) { k.box(2, 0.6, 2, M.stoneD, gx + x, 0.4, HQZ + 2, { r: 0.04 }); for (let i = 0; i < 5; i++) k.mesh(new T.IcosahedronGeometry(0.45, 1), i % 2 ? M.leaf : M.leafD, gx + x + Math.cos(i * 1.3) * 0.5, 1.0, HQZ + 2 + Math.sin(i * 1.3) * 0.5, { ink: 'none' }); } }
  // flags on the plaza (pure function of t)
  const flags = []; for (const [i, x] of [[0, -7], [1, -5.5], [2, -4]]) { const ft = canvasTex(T, 192, 128, (q, w, h) => { q.fillStyle = ['#d8261c', '#ffffff', '#1f3ab8'][i]; q.fillRect(0, 0, w, h); logo(q, w / 2, h / 2, 40, { word: false }); });
    const f = new T.Mesh(new T.PlaneGeometry(1.5, 1.0, 10, 1), new T.MeshStandardMaterial({ map: ft, roughness: 0.7, side: T.DoubleSide })); f.geometry.translate(0.75, 0, 0); f.position.set(x + 0.05, 7.4, HQZ + 3); f.userData.inkClass = 'hidden'; f.userData.noCheck = true; f.userData.keep = true; root.add(f); flags.push(f); }
  const fl0 = flags.map(f => f.geometry.attributes.position.array.slice());
  upd.push((t) => flags.forEach((f, i) => { const a = f.geometry.attributes.position, b = fl0[i]; for (let j = 0; j < a.count; j++) { const x = b[j * 3]; a.array[j * 3 + 2] = Math.sin(x * 3.2 - t * 6 + i) * 0.12 * x / 1.5; } a.needsUpdate = true; }));
  // background towers either side of the HQ
  for (const [x, w, h, z, m] of [[-16, 8, 30, -48, M.glassT], [16, 9, 22, -46, M.glassT], [-27, 10, 18, -44, M.brick], [28, 8, 34, -50, M.glassB], [40, 10, 16, -42, M.brick]]) k.box(w, h, 8, m, x, h / 2, z, { r: 0, cast: false, uv: [3, 3] });
  // ---- the courthouse at x 70: steps, columns, pediment, COURTHOUSE frieze
  const CX = 70, CZ = -6;
  { k.box(26, 0.14, 18, M.paveW, CX, 0.03, CZ + 4, { r: 0, cast: false, uv: [2, 2] });
    for (let i = 0; i < 5; i++) k.box(14 - i * 0.2, 0.24, 3.0 - i * 0.5, M.stone, CX, 0.12 + i * 0.24, CZ + 1.5 - i * 0.25, { r: 0.01, cast: false });
    k.box(16, 9, 12, M.stone, CX, 4.5, CZ - 6.4, { r: 0, cast: false }); for (let i = 0; i < 8; i++) { const x = CX - 6.3 + i * 1.8; k.cyl(0.36, 0.42, 6.6, M.white, x, 1.2 + 3.3, CZ - 0.4, { seg: 16 }); k.box(1.0, 0.3, 1.0, M.stone, x, 1.35, CZ - 0.4, { r: 0.02 }); k.box(1.0, 0.3, 1.0, M.stone, x, 7.65, CZ - 0.4, { r: 0.02 }); }
    k.box(15.6, 1.1, 1.4, M.stone, CX, 8.35, CZ - 0.4, { r: 0.02 }); const ped = new T.Shape(); ped.moveTo(-8, 0); ped.lineTo(8, 0); ped.lineTo(0, 2.6); ped.closePath(); k.ext(ped, 1.2, M.stone, CX, 8.9, CZ - 0.5, { bevel: 0.05 });
    const ft = canvasTex(T, 1400, 120, (x, w, h) => { x.fillStyle = '#e8e2d4'; x.fillRect(0, 0, w, h); stencil(x, 'COUNTY COURTHOUSE', w / 2, h / 2 + 4, 96, '#6a6050', { font: SERIF(96, 900), max: w - 60 }); });
    const fp = plane(T, 14, 1.0, ft); fp.position.set(CX, 8.35, CZ + 0.31); root.add(fp);
    k.box(2.4, 3.6, 0.2, M.oakD, CX, 1.2 + 1.8, CZ - 0.38 - 0.0, { r: 0.02 }); for (const s of [-1, 1]) k.box(0.06, 3.4, 0.05, M.brass, CX + s * 0.05, 3.0, CZ - 0.26, { r: 0.01 });
    for (const s of [-1, 1]) { k.box(0.6, 1.2, 0.6, M.stoneD, CX + s * 7.4, 0.6, CZ + 2.6, { r: 0.03 }); k.cyl(0.06, 0.06, 2.6, M.black, CX + s * 7.4, 2.5, CZ + 2.6, { seg: 8 }); k.sph(0.22, M.lamp, CX + s * 7.4, 3.9, CZ + 2.6, { seg: 12 }); }
    for (let i = 0; i < 6; i++) treeAt(T, k, M, CX - 15 + i * 6 + (i > 2 ? 0 : 0), CZ + 11 + r() * 2, 1.1 + r() * 0.3, r); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const marks = { clerk: V(-0.62, 0, -0.95), john: V(0.68, 0, -0.85), counter: V(0, 1.06, -0.9), hqExec: V(0, 0.35, -43.7), hqDesk: V(0, 1.11, -43.0), plaza: V(-2.0, 0.1, -35.5),
    court: V(CX + 0.6, 1.2, CZ + 0.55), courtLow: V(CX + 0.6, 0.1, CZ + 3.6), HQZ };
  root.userData = { kind: 'town', marks, skipTone: skip, update: (t) => upd.forEach(f => f(t)) };
  return root; }

// ================================================================= COURTROOM ========================================
export function courtroom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'courtroom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(11);
  const X0 = -4.6, X1 = 4.6, Z0 = -4.6, Z1 = 8, HH = 4.2;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.parq, M.wallC, { fuv: [1.2, 1.2] });
  // wood panelling round the lower walls
  k.box(X1 - X0, 1.4, 0.06, M.panel, 0, 0.7, Z0 + 0.11, { r: 0.004, uv: [1.2, 1.4] }); for (const x of [X0, X1]) k.box(0.06, 1.4, Z1 - Z0, M.panel, x - Math.sign(x) * 0.11, 0.7, (Z0 + Z1) / 2, { r: 0.004, uv: [1.2, 1.4] });
  // the bench: a raised platform, a tall front with a seal, the judge's high-backed chair behind
  const PY = 0.4, BZ = -2.6; k.box(4.6, PY, 2.0, M.oakD, 0, PY / 2, BZ - 1.0, { r: 0.01 }); k.box(4.2, 1.18, 0.22, M.panel, 0, 0.59 + 0.0, BZ, { r: 0.015, uv: [1.0, 1.2] }); k.box(4.4, 0.08, 0.7, M.oak, 0, 1.2, BZ - 0.22, { r: 0.015 });
  const seal = canvasTex(T, 400, 400, (x, w, h) => { x.fillStyle = '#d8a83a'; x.beginPath(); x.arc(w / 2, h / 2, 190, 0, TAU); x.fill(); x.fillStyle = '#1f3a6a'; x.beginPath(); x.arc(w / 2, h / 2, 160, 0, TAU); x.fill();
    x.strokeStyle = '#f4d070'; x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2, 100); x.lineTo(w / 2, 290); x.moveTo(110, 150); x.lineTo(290, 150); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 90, 150); x.lineTo(w / 2 + s * 60, 230); x.lineTo(w / 2 + s * 120, 230); x.closePath(); x.stroke(); }
    x.fillStyle = '#f4d070'; x.fillRect(150, 286, 100, 16); stencil(x, 'JUSTICE', w / 2, 340, 34, '#f4d070'); });
  const sp = plane(T, 0.72, 0.72, seal, { rough: 0.35 }); sp.position.set(0, 0.68, BZ + 0.115); root.add(sp);
  { const ch = k.group(0, PY, BZ - 1.45, 0); k.box(0.8, 0.12, 0.66, M.redD, 0, 0.5, 0, { p: ch, r: 0.04 }); k.box(0.86, 1.5, 0.14, M.redD, 0, 1.15, -0.3, { p: ch, r: 0.05 }); for (const s of [-1, 1]) k.box(0.1, 0.25, 0.6, M.oakD, s * 0.42, 0.68, 0, { p: ch, r: 0.02 }); }
  // the witness box beside it, a flag stand, the clerk's desk
  k.box(1.1, 1.0, 1.1, M.panel, 2.75, 0.5, BZ - 0.2, { r: 0.015 }); k.box(1.2, 0.06, 1.2, M.oak, 2.75, 1.02, BZ - 0.2, { r: 0.01 });
  k.box(1.6, 0.9, 0.7, M.oak, -2.8, 0.45, BZ + 0.2, { r: 0.012 });
  // back wall above the bench: a big seal and two tall windows with blinds on the left wall
  const sp2 = plane(T, 1.4, 1.4, seal, { rough: 0.35 }); sp2.position.set(0, 3.15, Z0 + 0.12); root.add(sp2);
  for (const z of [-1.6, 1.8, 5.2]) blinds(T, k, M, X0 + 0.12, 2.3, z, 1.3, 2.2, Math.PI / 2);
  // the jury box along the right wall
  k.box(1.6, 0.95, 4.2, M.panel, X1 - 0.95, 0.48, 1.4, { r: 0.015 }); k.box(1.7, 0.06, 4.3, M.oak, X1 - 0.95, 0.98, 1.4, { r: 0.01 });
  for (let i = 0; i < 4; i++) { const g = k.group(X1 - 0.6, 0, -0.1 + i * 1.0, -Math.PI / 2); k.box(0.5, 0.1, 0.5, M.green, 0, 1.1, 0, { p: g, r: 0.03 }); k.box(0.5, 0.6, 0.08, M.green, 0, 1.45, -0.22, { p: g, r: 0.03 }); }
  // counsel tables with chairs (behind them, facing the bench)
  const table = (x) => { k.box(2.0, 0.06, 0.9, M.oak, x, 0.73, 0.4, { r: 0.015 }); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.07, 0.7, 0.07, M.oakD, x + s * 0.9, 0.35, 0.4 + z * 0.36, { r: 0.01 });
    k.box(1.9, 0.5, 0.04, M.oakD, x, 0.45, 0.06, { r: 0.006 }); for (const dx of [-0.85, 0.85]) { const g = k.group(x + dx, 0, 1.55, 0.15 * Math.sign(-dx)); k.box(0.5, 0.08, 0.48, M.oakD, 0, 0.47, 0, { p: g, r: 0.02 }); k.box(0.48, 0.5, 0.06, M.oakD, 0, 0.78, 0.22, { p: g, r: 0.02 }); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.04, 0.45, 0.04, M.oakD, s * 0.21, 0.22, z * 0.2, { p: g, r: 0.005 }); }
    for (let i = 0; i < 3; i++) k.box(0.28, 0.02 + i * 0.012, 0.36, i % 2 ? M.paper : M.manila, x - 0.5 + i * 0.12, 0.77 + i * 0.012, 0.35 + (r() - 0.5) * 0.1, { r: 0.003, ink: 'none' }); k.cyl(0.04, 0.035, 0.12, M.white, x + 0.7, 0.82, 0.3, { seg: 12 }); };
  table(-1.6); table(1.6);
  // the bar rail and gallery benches
  k.box(X1 - X0 - 0.4, 0.06, 0.1, M.oak, 0, 0.95, 2.6, { r: 0.015 }); for (let i = 0; i < 17; i++) { const x = X0 + 0.5 + i * 0.5; if (Math.abs(x) < 0.5) continue; k.cyl(0.025, 0.025, 0.9, M.oakD, x, 0.47, 2.6, { seg: 8 }); }
  for (let j = 0; j < 3; j++) for (const s of [-1, 1]) { const z = 3.8 + j * 1.2, x = s * 2.3; k.box(3.2, 0.08, 0.45, M.oak, x, 0.46, z, { r: 0.015 }); k.box(3.2, 0.5, 0.08, M.oak, x, 0.8, z + 0.24, { r: 0.015 }); for (const dx of [-1.5, 1.5]) k.box(0.08, 0.95, 0.5, M.oakD, x + dx, 0.48, z + 0.05, { r: 0.01 }); }
  lampsAt(T, root, k, M, [[-2, -1.5], [2, -1.5], [-2, 2.5], [2, 2.5]], HH, lamps);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_COURT));
  const marks = { judge: V(0.0, PY, BZ - 0.75), benchTop: 1.24, benchZ: BZ - 0.22, tableL: V(-1.6, 0.76, 0.4), tableR: V(1.6, 0.76, 0.4), tv: V(1.05, 0, -1.1), tvFrom: V(4.0, 0, -0.9), door: V(X1 - 0.5, 0, 6.5) };
  root.userData = { kind: 'courtroom', indoor: true, light, sunDir: V(-0.7, 0.6, 0.3).normalize(), lamps, fog: light.env.fog, noClouds: true, marks };
  return root; }

// ================================================================= KITCHEN ===========================================
export function kitchen(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'kitchen'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(19);
  const X0 = -3.2, X1 = 3.2, Z0 = -2.8, Z1 = 5, HH = 2.8;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.checker, M.wallY, { skirt: M.white, fuv: [1.6, 1.6] });
  // the front door on the left wall (x X0, z 1.9, opening faces +x), a window in it, a mat; a coat hook
  { const DZ = 1.9, g = k.group(X0 + 0.08, 0, DZ, Math.PI / 2); k.box(1.06, 2.16, 0.08, M.white, 0, 1.08, 0.02, { p: g, r: 0.01 }); k.box(0.92, 2.06, 0.06, M.red, 0, 1.03, 0.06, { p: g, r: 0.02 }); k.box(0.5, 0.5, 0.02, M.glassT, 0, 1.6, 0.1, { p: g, r: 0, ink: 'none' });
    for (const y of [0.45, 1.05]) k.box(0.62, 0.4, 0.015, M.redD, 0, y, 0.095, { p: g, r: 0.01 }); k.sph(0.035, M.brass, -0.36, 1.0, 0.12, { p: g, seg: 10 });
    k.box(0.9, 0.015, 0.55, M.orange, 0, 0.008, 0.42, { p: g, r: 0.004, ink: 'none' }); for (let i = 0; i < 3; i++) k.cyl(0.015, 0.015, 0.1, M.brass, 0.72, 1.7, 0.06 + 0.0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 6 }); }
  // counters and cabinets along the right wall, the fridge, a sink window
  { k.box(0.65, 0.9, 4.0, M.teal, X1 - 0.33, 0.45, 0.2, { r: 0.015 }); k.box(0.7, 0.05, 4.05, M.white, X1 - 0.33, 0.92, 0.2, { r: 0.01 }); k.box(0.36, 0.7, 3.6, M.white, X1 - 0.2, 2.0, 0.2, { r: 0.015 });
    for (let i = 0; i < 5; i++) { k.box(0.02, 0.36, 0.7, M.white, X1 - 0.66, 0.5, -1.4 + i * 0.8, { r: 0.006 }); k.box(0.02, 0.6, 0.66, M.teal, X1 - 0.39, 2.0, -1.4 + i * 0.75, { r: 0.006 }); }
    k.box(0.8, 1.9, 0.75, M.white, X1 - 0.42, 0.95, -2.2, { r: 0.04 }); k.box(0.03, 0.4, 0.04, M.steel, X1 - 0.83, 1.2, -1.95, { r: 0.008 });
    blinds(T, k, M, X1 - 0.12, 1.6, 1.4, 1.2, 0.9, -Math.PI / 2); }
  // the table with a checked cloth, a chair, a milk carton and a juice glass
  { const TX = 0.2, TZ = 0.4; k.box(1.2, 0.05, 0.9, M.cloth, TX, 0.705, TZ, { r: 0.01 }); k.box(1.24, 0.12, 0.94, M.cloth, TX, 0.64, TZ, { r: 0.01 }); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.06, 0.66, 0.06, M.oak, TX + s * 0.52, 0.33, TZ + z * 0.38, { r: 0.01 });
    const chair = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(0.46, 0.06, 0.44, M.oak, 0, 0.43, 0, { p: g, r: 0.015 }); k.box(0.44, 0.5, 0.05, M.oak, 0, 0.75, -0.2, { p: g, r: 0.015 }); for (const s of [-1, 1]) for (const zz of [-1, 1]) k.box(0.04, 0.42, 0.04, M.oakD, s * 0.19, 0.21, zz * 0.18, { p: g, r: 0.005 }); };
    chair(TX, TZ + 0.75, Math.PI); chair(TX - 0.9, TZ, Math.PI / 2);
    const mk = k.group(TX + 0.4, 0.73, TZ - 0.25, 0.3); k.box(0.08, 0.2, 0.08, M.white, 0, 0.1, 0, { p: mk, r: 0.006 }); k.box(0.081, 0.08, 0.081, M.blue, 0, 0.14, 0, { p: mk, r: 0.004 });
    k.cyl(0.035, 0.03, 0.1, M.orange, TX - 0.35, 0.78, TZ - 0.2, { seg: 12 }); }
  // the TV on a low cabinet against the back wall, facing the table
  k.box(1.2, 0.55, 0.5, M.oakD, 0.7, 0.275, Z0 + 0.35, { r: 0.015 });
  // wall clock, a calendar, a fruit bowl on the counter, a cat clock style plate
  { const ck = k.group(0.6, 2.05, Z0 + 0.1, 0); k.cyl(0.2, 0.2, 0.04, M.red, 0, 0, 0.02, { p: ck, rot: [Math.PI / 2, 0, 0], seg: 24 }); const ct = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(128, 128, 118, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); x.stroke(); } x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 60); x.moveTo(128, 128); x.lineTo(80, 150); x.stroke(); });
    const cf = plane(T, 0.36, 0.36, ct); cf.geometry = new T.CircleGeometry(0.17, 24); cf.position.set(0, 0, 0.045); ck.add(cf);
    const cal0 = 0; const cal = canvasTex(T, 200, 280, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a8ae8'; x.fillRect(0, 0, w, 110); stencil(x, '1996', w / 2, 60, 56, '#ffffff'); x.fillStyle = 'rgba(0,0,0,.5)'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) x.fillRect(12 + i * 26, 130 + j * 28, 18, 18); });
    const cp = plane(T, 0.4, 0.56, cal); cp.position.set(1.7, 1.55, Z0 + 0.1); root.add(cp);
    const fb = k.group(X1 - 0.35, 0.95, 0.9, 0); k.cyl(0.18, 0.12, 0.08, M.white, 0, 0.04, 0, { p: fb, seg: 16 }); for (let i = 0; i < 5; i++) k.sph(0.06, [M.red, M.yellow, M.orange, M.green, M.red][i], Math.cos(i * 1.3) * 0.08, 0.1, Math.sin(i * 1.3) * 0.08, { p: fb, seg: 10 }); }
  lampsAt(T, root, k, M, [[0.2, 0.4], [0.2, 3.2]], HH, lamps);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_KITCHEN));
  const marks = { chair: V(0.2, 0, 1.15), seat: 0.46, table: V(0.2, 0.73, 0.4), box: V(0.05, 0.73, 0.2), bowl: V(0.2, 0.73, 0.72), door: V(X0 + 0.1, 0, 1.9), tv: V(0.7, 0.55, Z0 + 0.35), tvYaw: 0 };
  root.userData = { kind: 'kitchen', indoor: true, light, sunDir: V(0.6, 0.65, 0.45).normalize(), lamps, fog: light.env.fog, noClouds: true, marks };
  return root; }
