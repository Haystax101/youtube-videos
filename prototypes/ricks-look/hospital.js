// Hospital sets and explainer props for the Ricks look (ep 032 "two men lost their arms in a tug of war", beats 7-12:
// the mystery, the rubber band, the energy in the rope, the town slingshot, the surgery, the ward, the payoff). Same kit as
// piano.js / war.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink
// normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up, floor y = 0, people face
// +z. Every update / set is a pure function of its arguments (frames render out of order on 8 machines).
//
//   import * as HO from '../../prototypes/ricks-look/hospital.js';
//   const OR = HO.theatre(THREE, {})  INDOOR (bright, cool): an operating theatre: mint-green tiled walls, a pale terrazzo
//            floor, two big round surgical lamps on ceiling arms, an operating table (head end at -z) under a green drape,
//            a heart monitor on a stand with a scrolling green beep line, an anaesthesia cart, an IV pole, an instrument
//            trolley (scissors, clamps, needle holder, gauze), glass-front cabinets, round-windowed swing doors and a big
//            wall clock (OR.userData.clock: set(t, rate)). OR.userData.update(t, s, { clockRate }) scrolls the monitor,
//            spins the clock. marks: table (top centre of the mattress), head (patient head end), surgA / surgB (left /
//            right of the patient's shoulders, facing +z), nurse, clock (clock centre), cu (a free spot on the table for
//            the stitch CU prop). cams: front, cu.
//   const WD = HO.ward(THREE, {})     INDOOR (sunny or dusk): a two-bed ward: steel beds with white sheets and blue
//            blankets, bedside cabinets with flowers, fruit and get-well cards, a big window with the city and river
//            (WD.userData.update(t, s, { dusk 0..1, fireworks 0..1 }) swaps the view to dusk and bursts fireworks behind the
//            glass), curtain rails, an IV pole, a small monitor. marks: bedA / bedB (seat points on the two beds, facing
//            +z), window (window centre), between (floor between the beds). cams: front.
//   const ST = HO.studio(THREE, { color })  INDOOR (bright): a seamless explainer stage with a sunburst backdrop.
//            marks: centre (stage floor centre). cams: front.
//   const SH = HO.slingHill(THREE, {})  OUTDOOR (day): a grassy hill over a little town: a giant wooden Y slingshot with a
//            red band, a leather pouch and a big striped ball, a haul rope running back down the slope.
//            SH.userData.set(t, { pull 0..1, release time | null }) pulls the pouch back; after release the band snaps
//            forward and the ball flies (pure function of t - release). SH.userData.haul(i, pull) -> set-local point
//            where puller i grips the rope (i = 0 nearest the slingshot). marks: sling (foot of the Y), ball (pouch rest),
//            haul0 (first puller's feet at pull 0, facing +z), town. cams: wide.
//   Props (each a Group, origin at its base or centre as noted):
//     HO.surgeonSpec(seed, o) / HO.surgeon(T, makeSticky, o)  green scrubs, scrub cap, white surgical mask drawn on the face
//                               (eyes stay free), mint gloves. o.cap colour, o.scrubs colour.
//     HO.nurseSpec(seed, o)     blue scrubs and cap, no mask.
//     HO.gownSpec(base, o)      turns an existing figure spec into a patient in a pale blue hospital gown (keeps hair,
//                               glasses, seed): makeSticky(T, HO.gownSpec(PA.YANG.spec)).
//     HO.bandage(T)             a white padded shoulder bandage with stitch marks; userData.fit(c, side) puts it on a
//                               figure's upper arm (call after place()).
//     HO.sling(T)               a pale blue arm sling (strap + cradle); userData.fit(c, side).
//     HO.stitchArm(T, o)        a giant CU of a shoulder and arm (gown, upper arm, forearm, hand) with a seam round the
//                               upper arm: userData.set(k, t) k 0..1 runs a dotted stitch line round the seam and moves a
//                               big needle and thread along it. Origin at the shoulder centre, arm along +x.
//     HO.wallClock(T, o)        a big round wall clock; userData.set(t, rate) (rate = clock seconds per second).
//     HO.cartoonHand(T, o)      a big cartoon hand (four fingers and a thumb, cuff), palm toward +z, fingers up (+y);
//                               userData.pose({ curl: [thumb, index, middle, ring, little] 0..1, spread, pinch }).
//     HO.rubberBand(T, o)       a red rubber band; userData.set(a, b, thick) stretches it between two world-space points.
//     HO.energyRope(T, o)       a thick cream nylon rope along x (length o.len, origin at its centre) with energy chevrons
//                               and a glow; userData.set(t, { glow, flow, brk, fly }) brk 0..1 parts it in the middle
//                               (frayed ends), fly 0..1 throws the halves back with speed lines.
//     HO.fireworks(T, o)        firework bursts as geometry (no sprites): userData.set(t, on).
//     HO.confetti(T, o)         falling confetti flakes: userData.set(t, at, on).

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as N from './nature.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const fract = (x) => x - Math.floor(x);
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });

// ---------------------------------------------------------------- textures -----------------------------------------
function tileTex(T, base, seed, o = {}) { const n = o.n ?? 8; return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n;
  x.fillStyle = o.grout || sh(base, 1.25); x.fillRect(0, 0, w, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 0.93 + r() * 0.14; x.fillStyle = sh(base, v); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    hx.fillStyle = '#a0a0a0'; hx.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); }
  if (o.band) { x.fillStyle = o.band; x.fillRect(0, h * 0.5 - s * 0.18, w, s * 0.36); } }, { strength: 1.4 }); }
function terrazzoTex(T, base, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { x.fillStyle = [sh(base, 0.82), sh(base, 1.12), '#e8f0ee', '#9ab8b0', '#c8d8d4'][Math.floor(r() * 5)]; x.beginPath(); x.ellipse(r() * w, r() * h, 1.5 + r() * 4, 1 + r() * 3, r() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = rgba(sh(base, 0.8), 0.6); x.lineWidth = 3; for (let u = 0; u <= w; u += w / 2) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); x.beginPath(); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.fillStyle = '#606060'; hx.fillRect(u - 2, 0, 4, h); hx.fillRect(0, u - 2, w, 4); } }, { strength: 0.9 }); }
function clothTex(T, base, seed, o = {}) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, [sh(base, 0.88), sh(base, 1.08)], 0.05, 0.1, 20, 80);
  for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.04)`; x.fillRect(r() * w, r() * h, 3, 1); }
  if (o.dots) { x.fillStyle = o.dots; for (let i = 0; i < 14; i++) for (let j = 0; j < 14; j++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * w / 14, j * h / 14, 3.2, 0, TAU); x.fill(); } }
  if (o.fold) { for (let i = 0; i < 9; i++) { const u = r() * w; const g = x.createLinearGradient(u - 30, 0, u + 30, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(u - 30, 0, 60, h); hx.fillStyle = 'rgba(40,40,40,.4)'; hx.fillRect(u - 6, 0, 12, h); } }
  if (o.stripe) { x.fillStyle = o.stripe; x.fillRect(0, h * 0.08, w, h * 0.05); x.fillRect(0, h * 0.87, w, h * 0.05); } }, { strength: 1.0 }); }
function monitorTex(T) { return cache(T, 'monTex', () => { const t = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#062a1e'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(80,255,170,.12)'; x.lineWidth = 2; for (let u = 0; u < w; u += 32) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 32) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
  const beat = (u0) => [[0, 0], [0.18, 0], [0.22, -0.08], [0.26, 0], [0.32, 0], [0.35, 0.12], [0.39, -0.75], [0.43, 0.3], [0.47, 0], [0.62, 0], [0.7, -0.14], [0.78, 0], [1, 0]].map(([a, b]) => [u0 + a * w / 2, h * 0.55 + b * h * 0.5]);
  x.strokeStyle = '#5cffb0'; x.lineWidth = 9; x.shadowColor = '#5cffb0'; x.shadowBlur = 16; x.beginPath(); [...beat(0), ...beat(w / 2)].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke(); });
  t.wrapS = T.RepeatWrapping; return t; }); }
function screenNums(T) { return cache(T, 'monNums', () => canvasTex(T, 256, 512, (x, w, h) => { x.fillStyle = '#062a1e'; x.fillRect(0, 0, w, h); x.font = '800 120px Poppins, sans-serif'; x.textAlign = 'center';
  x.fillStyle = '#5cffb0'; x.fillText('72', w / 2, 170); x.fillStyle = '#5cd8ff'; x.fillText('98', w / 2, 330); x.fillStyle = '#ffd84a'; x.font = '800 72px Poppins, sans-serif'; x.fillText('120/80', w / 2, 450);
  x.fillStyle = '#ff6a6a'; x.beginPath(); const hx = w * 0.82, hy = 60; x.moveTo(hx, hy + 18); x.bezierCurveTo(hx - 30, hy - 4, hx - 12, hy - 26, hx, hy - 8); x.bezierCurveTo(hx + 12, hy - 26, hx + 30, hy - 4, hx, hy + 18); x.fill(); })); }
function clockFace(T) { return cache(T, 'clockFace', () => canvasTex(T, 512, 512, (x, w, h) => { const c = w / 2; x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(c, c, c - 4, 0, TAU); x.fill();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; x.strokeStyle = INKC; x.lineWidth = big ? 14 : 5; x.beginPath(); x.moveTo(c + Math.sin(a) * (c - 22), c - Math.cos(a) * (c - 22)); x.lineTo(c + Math.sin(a) * (c - (big ? 70 : 44)), c - Math.cos(a) * (c - (big ? 70 : 44))); x.stroke(); }
  x.font = '800 64px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INKC; for (const [n, a] of [[12, 0], [3, 0.25], [6, 0.5], [9, 0.75]]) x.fillText(String(n), c + Math.sin(a * TAU) * (c - 120), c - Math.cos(a * TAU) * (c - 120) + 4); })); }
function cardTex(T, bg, fg, kind, seed) { return cache(T, 'card' + bg + kind + seed, () => canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8);
  if (kind === 'heart') { x.fillStyle = fg; x.beginPath(); const hx = w / 2, hy = h * 0.5; x.moveTo(hx, hy + 70); x.bezierCurveTo(hx - 120, hy - 10, hx - 50, hy - 110, hx, hy - 40); x.bezierCurveTo(hx + 50, hy - 110, hx + 120, hy - 10, hx, hy + 70); x.fill(); x.stroke(); }
  else if (kind === 'sun') { x.fillStyle = fg; x.beginPath(); x.arc(w / 2, h * 0.45, 56, 0, TAU); x.fill(); x.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * 72, h * 0.45 + Math.sin(a) * 72); x.lineTo(w / 2 + Math.cos(a) * 100, h * 0.45 + Math.sin(a) * 100); x.stroke(); } }
  else { x.fillStyle = fg; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; x.beginPath(); x.arc(w / 2 + Math.cos(a) * 50, h * 0.45 + Math.sin(a) * 50, 34, 0, TAU); x.fill(); x.stroke(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, h * 0.45, 28, 0, TAU); x.fill(); x.stroke(); } })); }
// the view from the ward window: a river, a bridge and towers, day or dusk
function viewTex(T, dusk) { return cache(T, 'view' + dusk, () => canvasTex(T, 1024, 768, (x, w, h) => { const r = K.rng(dusk ? 7 : 5);
  const g = x.createLinearGradient(0, 0, 0, h * 0.7); if (dusk) { g.addColorStop(0, '#3a2a7a'); g.addColorStop(0.45, '#c8507a'); g.addColorStop(1, '#ffb060'); } else { g.addColorStop(0, '#3f8ae0'); g.addColorStop(1, '#bfe4ff'); } x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (!dusk) { x.fillStyle = 'rgba(255,255,255,.95)'; for (const [cx, cy, s] of [[180, 120, 1], [700, 90, 1.3], [900, 200, 0.8]]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (i - 2) * 40 * s, cy + Math.abs(i - 2) * 8 * s, (44 - Math.abs(i - 2) * 9) * s, 0, TAU); x.fill(); } }
  // far hills
  x.fillStyle = dusk ? '#5a3a7a' : '#6aa8a0'; x.beginPath(); x.moveTo(0, h * 0.5); for (let u = 0; u <= w; u += 32) x.lineTo(u, h * 0.5 - 40 - 30 * Math.sin(u * 0.008) - 20 * Math.sin(u * 0.021)); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  // towers
  for (let i = 0; i < 22; i++) { const bw = 30 + r() * 60, bh = 80 + r() * 200, bx = r() * w, by = h * 0.62; const col = dusk ? ['#4a3a6a', '#5a4a7a', '#3a2a5a'][i % 3] : ['#e8eef4', '#c8d8e8', '#f4e8d8', '#a8c4dc'][i % 4];
    x.fillStyle = col; x.fillRect(bx, by - bh, bw, bh); x.strokeStyle = INKC; x.lineWidth = 3; x.strokeRect(bx, by - bh, bw, bh);
    x.fillStyle = dusk ? '#ffd870' : 'rgba(60,90,130,.55)'; for (let yy = by - bh + 10; yy < by - 10; yy += 18) for (let xx = bx + 6; xx < bx + bw - 8; xx += 14) if (!dusk || r() < 0.45) x.fillRect(xx, yy, 7, 9); }
  { const bx = w * 0.72, by = h * 0.62; x.fillStyle = dusk ? '#3a2a5a' : '#dfe8f0'; x.beginPath(); x.moveTo(bx - 24, by); for (let k = 0; k < 6; k++) { x.lineTo(bx - 20 + k * 2, by - 300 + k * 50); x.lineTo(bx + 20 - k * 2, by - 300 + k * 50); } x.lineTo(bx + 26, by); x.fill(); x.strokeStyle = INKC; x.lineWidth = 3; x.stroke(); }
  // river and bridge
  x.fillStyle = dusk ? '#c8607a' : '#3aa0e0'; x.fillRect(0, h * 0.62, w, h * 0.16); x.strokeStyle = dusk ? 'rgba(255,220,160,.6)' : 'rgba(255,255,255,.6)'; x.lineWidth = 4; for (let i = 0; i < 30; i++) { const u = r() * w, v = h * 0.64 + r() * h * 0.12; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 30, v); x.stroke(); }
  x.fillStyle = dusk ? '#e85a4a' : '#d8402a'; x.fillRect(0, h * 0.6, w * 0.45, 12); for (let i = 0; i < 6; i++) { x.fillRect(i * w * 0.09, h * 0.6, 10, 40); x.beginPath(); x.moveTo(i * w * 0.09, h * 0.6); x.quadraticCurveTo(i * w * 0.09 + w * 0.045, h * 0.52, i * w * 0.09 + w * 0.09, h * 0.6); x.lineWidth = 6; x.strokeStyle = dusk ? '#e85a4a' : '#d8402a'; x.stroke(); }
  // park and trees in front
  x.fillStyle = dusk ? '#3a6a4a' : '#5ab84a'; x.fillRect(0, h * 0.78, w, h * 0.22); for (let i = 0; i < 18; i++) { const u = r() * w, s = 20 + r() * 26; x.fillStyle = dusk ? '#2a5a3a' : ['#2f8a3a', '#4aa83a', '#6ac040'][i % 3]; x.beginPath(); x.arc(u, h * 0.8, s, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 3; x.stroke(); }
  if (dusk) { x.fillStyle = '#ff3a2a'; for (let i = 0; i < 16; i++) { const u = (i + 0.5) * w / 16; x.beginPath(); x.ellipse(u, h * 0.79 + Math.sin(i) * 6, 7, 9, 0, 0, TAU); x.fill(); } } })); }
// sunburst backdrop for the explainer stage
function burstTex(T, a, b) { return cache(T, 'burst' + a + b, () => canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); const c = w / 2, n = 24;
  x.fillStyle = b; for (let i = 0; i < n; i += 2) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; x.beginPath(); x.moveTo(c, h * 0.62); x.lineTo(c + Math.cos(a0) * 2000, h * 0.62 + Math.sin(a0) * 2000); x.lineTo(c + Math.cos(a1) * 2000, h * 0.62 + Math.sin(a1) * 2000); x.fill(); }
  const g = x.createRadialGradient(c, h * 0.62, 0, c, h * 0.62, w * 0.7); g.addColorStop(0, 'rgba(255,255,240,.55)'); g.addColorStop(0.5, 'rgba(255,255,240,0)'); g.addColorStop(1, 'rgba(0,0,40,.18)'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.7, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    tile: X(tileTex(T, '#5cc4a4', 3), { roughness: 0.3 }), tileW: X(tileTex(T, '#eaf6f2', 4, { grout: '#b8d8d0' }), { roughness: 0.3 }), tileB: X(tileTex(T, '#7ac8e8', 6), { roughness: 0.3 }),
    terrazzo: X(terrazzoTex(T, '#cfe6e0', 5), { roughness: 0.35 }), lino: X(terrazzoTex(T, '#d8e8f0', 9), { roughness: 0.4 }),
    steel: S({ color: '#b8c4d2', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#e8eef4', roughness: 0.12, metalness: 0.85 }), steelD: S({ color: '#6a7686', roughness: 0.35, metalness: 0.55 }),
    white: S({ color: '#f6f6f2', roughness: 0.45 }), cream: S({ color: '#f4ecd8', roughness: 0.55 }), enamel: S({ color: '#eef4f4', roughness: 0.25 }),
    drape: X(clothTex(T, '#3aa883', 11, { fold: true }), { roughness: 0.85 }), drapeD: X(clothTex(T, '#2a8a6a', 12, { fold: true }), { roughness: 0.85 }),
    sheet: X(clothTex(T, '#fbfbf6', 13, { fold: true }), { roughness: 0.85 }), blanket: X(clothTex(T, '#3a7ad8', 14, { stripe: '#f4f0e6' }), { roughness: 0.9 }),
    mattress: S({ color: '#2f6a5a', roughness: 0.6 }), rubber: S({ color: '#2c2a30', roughness: 0.75 }), black: S({ color: '#26242c', roughness: 0.5 }),
    screen: new T.MeshBasicMaterial({ map: monitorTex(T), toneMapped: false }), nums: new T.MeshBasicMaterial({ map: screenNums(T), toneMapped: false }),
    lamp: basic(T, '#fffaf0'), lampRing: S({ color: '#e4ecf2', roughness: 0.3, metalness: 0.3 }), glow: basic(T, '#fff3c8'),
    glass: S({ color: '#bfe4f4', roughness: 0.05, transparent: true, opacity: 0.32 }), red: S({ color: '#e0302a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }),
    blue: S({ color: '#2a6ad8', roughness: 0.45 }), green: S({ color: '#2fae5a', roughness: 0.5 }), orange: S({ color: '#ff8a1c', roughness: 0.45 }), pink: S({ color: '#ff6aa0', roughness: 0.5 }), purple: S({ color: '#8a4ad8', roughness: 0.5 }),
    wood: X(K.planks(T, { base: '#c88a4e', n: 4, seed: 21, butt: false, nails: false, w: 512, h: 512 })), woodD: X(K.planks(T, { base: '#8a5a32', n: 4, seed: 22, butt: false, nails: false, w: 512, h: 512 })),
    door: S({ color: '#7ad0b8', roughness: 0.35 }), cabinet: S({ color: '#e8f2f0', roughness: 0.3 }), iv: S({ color: '#e8f8ff', roughness: 0.1, transparent: true, opacity: 0.7 }),
    gauze: S({ color: '#ffffff', roughness: 0.9 }), leaf: S({ color: '#3aa84a', roughness: 0.6 }), stem: S({ color: '#2a7a3a', roughness: 0.6 }),
  };
  M.screen.userData.noTone = true; M.nums.userData.noTone = true; M.lamp.userData.noTone = true; M.glow.userData.noTone = true;
  return M; }); }

// ================================================================= cast specs =======================================
// surgical mask: drawn on the face layer (it slides with the face on turns), white with pleats and ear loops
const maskDraw = (col = '#eef6fa') => (x, S) => { const u = S / (0.76 * Math.PI); x.setTransform(u, 0, 0, u, S / 2, S / 2);
  x.beginPath(); x.moveTo(-0.62, 0.17); x.quadraticCurveTo(0, 0.12, 0.62, 0.17); x.lineTo(0.56, 0.52); x.quadraticCurveTo(0, 0.7, -0.56, 0.52); x.closePath();
  x.fillStyle = col; x.fill(); x.lineWidth = 0.028; x.strokeStyle = INKC; x.stroke();
  x.strokeStyle = 'rgba(70,110,140,.5)'; x.lineWidth = 0.018; for (const y of [0.28, 0.38, 0.47]) { x.beginPath(); x.moveTo(-0.5, y); x.quadraticCurveTo(0, y + 0.04, 0.5, y); x.stroke(); }
  x.strokeStyle = INKC; x.lineWidth = 0.02; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 0.6, 0.2); x.lineTo(s * 0.78, 0.1); x.stroke(); } };
export function surgeonSpec(seed, o = {}) { const sc = o.scrubs || '#3fae8a'; return { seed, hat: 'beanie', hatC: o.cap || '#2f9a7a', hatK: o.hatK, costume: { base: sc, shirt: sh(sc, 0.82), trousers: sh(sc, 0.92), seed },
  legC: '#3a5a50', limbC: o.gloves || '#8ad0c0', shoe: '#f4f4f0', drawExtra: o.mask === false ? null : maskDraw(o.maskC), brows: 'thick' }; }
export const surgeon = (T, makeSticky, o = {}) => makeSticky(T, surgeonSpec(o.seed ?? 41, o));
export function nurseSpec(seed, o = {}) { const sc = o.scrubs || '#4a8ae0'; return { seed, hat: 'beanie', hatC: o.cap || '#2a5ab8', costume: { base: sc, trousers: sh(sc, 0.9), seed }, legC: '#3a4a6a', shoe: '#f4f4f0', hairStyle: 'bun' }; }
// a patient gown over an existing figure (keeps the head: hair, glasses, seed)
export function gownSpec(base = {}, o = {}) { const g = o.gown || '#9fd0f0'; const s = { ...base }; delete s.drawExtra;
  s.costume = { base: g, patch: o.patch ?? null, collar: '#f4f8fc', seed: base.seed || 3 }; s.legC = '#5a6a80'; s.shoe = '#e8e8ee'; s.boots = null; s.sleeve = o.sleeve ?? null; return s; }

// a padded white shoulder bandage with stitch dashes, fitted to a figure's upper arm
export function bandage(T) { const M = mats(T), g = new T.Group(); g.name = 'bandage'; const k = makeKit(T, g);
  const b = k.cyl(0.042, 0.04, 0.13, M.gauze, 0, 0, 0, { seg: 18 }); b.rotation.z = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const r = k.mesh(new T.TorusGeometry(0.05, 0.006, 6, 20), M.white, -0.05 + i * 0.05, 0, 0); r.rotation.y = Math.PI / 2; }
  const ds = basic(T, '#2a2a3a'); for (let i = 0; i < 5; i++) { const d = new T.Mesh(new T.BoxGeometry(0.008, 0.03, 0.004), ds); d.position.set(-0.04 + i * 0.02, 0, 0.051); d.rotation.z = (i % 2 ? 0.6 : -0.6); g.add(d); }
  noCheck(g); g.traverse(q => { q.castShadow = false; });
  const A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), X1 = new T.Vector3(1, 0, 0);
  g.userData.fit = (c, side = 'l', at = 0.5) => { c.root.updateMatrixWorld(true); const arm = c.arms[side]; A.copy(arm.sh); c.body.localToWorld(A); arm.hand.getWorldPosition(B);
    D.subVectors(B, A); const L = D.length(); D.normalize(); g.position.copy(A).addScaledVector(D, Math.min(0.18, L * at)); g.quaternion.setFromUnitVectors(X1, D); g.scale.setScalar(1); g.visible = true; };
  return g; }
// a pale blue sling: a cradle under the forearm and a strap up to the opposite shoulder
export function sling(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'sling'; const m = new T.MeshStandardMaterial({ color: o.color || '#5ab0e8', roughness: 0.8, side: T.DoubleSide });
  const cr = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.26, 16, 1, true, Math.PI * 0.5, Math.PI), m); cr.rotation.z = Math.PI / 2; g.add(cr);
  const st = new T.Mesh(new T.BoxGeometry(0.05, 1, 0.012), m); g.add(st); noCheck(g); g.traverse(q => { q.castShadow = false; });
  const H = new T.Vector3(), S2 = new T.Vector3(), Y1 = new T.Vector3(0, 1, 0), D = new T.Vector3();
  g.userData.fit = (c, side = 'l') => { c.root.updateMatrixWorld(true); c.arms[side].hand.getWorldPosition(H); const other = side === 'l' ? 'r' : 'l'; S2.copy(c.arms[other].sh); S2.y += 0.06; c.body.localToWorld(S2);
    cr.position.set(0, 0, 0); g.position.copy(H).add(new T.Vector3(0, -0.03, 0)); g.quaternion.copy(c.root.quaternion); g.updateMatrixWorld(true);
    const lS = g.worldToLocal(S2.clone()), mid = lS.clone().multiplyScalar(0.5); st.position.copy(mid); D.copy(lS).normalize(); st.quaternion.setFromUnitVectors(Y1, D); st.scale.y = lS.length(); g.visible = true; };
  return g; }

// ================================================================= props ============================================
export function wallClock(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'wallClock'; const k = makeKit(T, g), R = o.r ?? 0.45;
  k.mesh(new T.TorusGeometry(R, R * 0.09, 10, 48), new T.MeshStandardMaterial({ color: o.rim || '#e0402a', roughness: 0.35 }), 0, 0, 0.02);
  k.cyl(R, R, 0.05, M.white, 0, 0, -0.01, { rot: [Math.PI / 2, 0, 0], seg: 40 });
  const f = new T.Mesh(new T.CircleGeometry(R * 0.97, 48), new T.MeshStandardMaterial({ map: clockFace(T), roughness: 0.4 })); f.position.z = 0.017; g.add(f); f.userData.inkClass = 'hidden';
  const hand = (len, w, col, z) => { const p = new T.Group(); p.position.z = z; g.add(p); const m = new T.Mesh(new T.BoxGeometry(w, len, 0.012), basic(T, col)); m.position.y = len * 0.42; p.add(m); m.userData.inkClass = 'hidden'; return p; };
  const hh = hand(R * 0.55, R * 0.09, INKC, 0.03), mh = hand(R * 0.82, R * 0.06, INKC, 0.04), sh2 = hand(R * 0.86, R * 0.025, '#e0302a', 0.05);
  const cap = new T.Mesh(new T.CircleGeometry(R * 0.07, 16), basic(T, '#e0302a')); cap.position.z = 0.06; g.add(cap);
  // motion blur fan for the fast minute hand (shown above 1 rev per 2 s)
  const fan = new T.Mesh(new T.CircleGeometry(R * 0.8, 40, 0, 1.2), new T.MeshBasicMaterial({ color: '#17121c', transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false })); fan.position.z = 0.035; g.add(fan); fan.userData.inkClass = 'hidden';
  noCheck(g); g.traverse(q => { q.castShadow = false; });
  g.userData.set = (t, rate = 1, t0 = 0) => { const s = 10 * 3600 + 8 * 60 + (t - t0) * rate; sh2.rotation.z = -s / 60 * TAU; mh.rotation.z = -s / 3600 * TAU; hh.rotation.z = -s / 43200 * TAU;
    const rps = rate / 3600; fan.visible = rps > 0.4; fan.rotation.z = mh.rotation.z + Math.PI / 2 - 0.1; sh2.visible = rate < 120; };
  g.userData.set(0, 1); return g; }

// a big cartoon hand: palm facing +z, fingers up, wrist at the origin
export function cartoonHand(T, o = {}) { const g = new T.Group(); g.name = 'cartoonHand'; const k = makeKit(T, g), s = o.s ?? 1, side = o.side ?? 1;
  const skin = new T.MeshStandardMaterial({ color: o.color || '#b8949e', roughness: 0.55 }), cuffM = new T.MeshStandardMaterial({ color: o.cuff || '#2a6ad8', roughness: 0.6 });
  const palm = k.box(0.3 * s, 0.3 * s, 0.13 * s, skin, 0, 0.2 * s, 0, { r: 0.06 * s });
  if (o.cuff !== false) { k.cyl(0.13 * s, 0.13 * s, 0.12 * s, cuffM, 0, 0.0, 0, { seg: 20 }); k.mesh(new T.TorusGeometry(0.13 * s, 0.02 * s, 8, 24), cuffM, 0, 0.06 * s, 0, { rot: [Math.PI / 2, 0, 0] }); }
  const fingers = [];
  const finger = (x, y, len, rz) => { const p = new T.Group(); p.position.set(x * s, y * s, 0); p.rotation.z = rz; g.add(p);
    const a = new T.Group(); p.add(a); const s1 = k.mesh(new T.CapsuleGeometry(0.042 * s, len * 0.5 * s, 4, 10), skin, 0, len * 0.27 * s, 0, { p: a });
    const b = new T.Group(); b.position.y = len * 0.55 * s; a.add(b); k.mesh(new T.CapsuleGeometry(0.04 * s, len * 0.4 * s, 4, 10), skin, 0, len * 0.22 * s, 0, { p: b });
    fingers.push({ p, a, b, rz }); return p; };
  finger(-0.105, 0.33, 0.2, 0.06); finger(-0.035, 0.35, 0.23, 0.02); finger(0.035, 0.35, 0.22, -0.02); finger(0.105, 0.33, 0.18, -0.07);
  // thumb on the +x side for a right hand (side 1), -x for a left
  const th = new T.Group(); th.position.set(side * 0.13 * s, 0.14 * s, 0.02 * s); th.rotation.z = -side * 0.9; g.add(th);
  const ta = new T.Group(); th.add(ta); k.mesh(new T.CapsuleGeometry(0.046 * s, 0.1 * s, 4, 10), skin, 0, 0.07 * s, 0, { p: ta });
  const tb = new T.Group(); tb.position.y = 0.13 * s; ta.add(tb); k.mesh(new T.CapsuleGeometry(0.043 * s, 0.07 * s, 4, 10), skin, 0, 0.05 * s, 0, { p: tb });
  noCheck(g);
  g.userData.pose = (q = {}) => { const curl = q.curl || [0, 0, 0, 0, 0], sp = q.spread ?? 0;
    fingers.forEach((f, i) => { const c = curl[i + 1] || 0; f.p.rotation.z = f.rz * (1 + sp * 3) ; f.a.rotation.x = c * 1.3; f.b.rotation.x = c * 1.5; });
    ta.rotation.x = (curl[0] || 0) * 0.8; tb.rotation.x = (curl[0] || 0) * 0.9; ta.rotation.z = side * (q.pinch ?? 0) * 0.6; };
  g.userData.pose({}); return g; }

// red rubber band between two world points a, b (each end a small loop round a pinch)
export function rubberBand(T, o = {}) { const g = new T.Group(); g.name = 'rubberBand';
  const m = new T.MeshStandardMaterial({ color: o.color || '#e8202a', roughness: 0.32, emissive: '#5a0808', emissiveIntensity: 0.4 });
  const strand = () => { const s = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 14), m); s.castShadow = true; g.add(s); return s; };
  const top = strand(), bot = strand(); const endA = new T.Mesh(new T.TorusGeometry(1, 1, 8, 24, Math.PI), m), endB = endA.clone(); g.add(endA, endB);
  // ink: dark lines just behind each strand (the world ink handles silhouettes; these keep it crisp when thin)
  noCheck(g); const Y1 = new T.Vector3(0, 1, 0), D = new T.Vector3(), P = new T.Vector3();
  g.userData.set = (a, b, thick = 0.035, gap = 0.12) => { D.subVectors(b, a); const L = D.length(); const dir = D.clone().normalize(), up = new T.Vector3(0, 1, 0);
    for (const [s, sg] of [[top, 1], [bot, -1]]) { s.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(up, sg * gap / 2); s.quaternion.setFromUnitVectors(Y1, dir); s.scale.set(thick, L, thick * 0.7); }
    const ang = Math.atan2(dir.y, dir.x);
    endA.position.copy(a); endA.rotation.set(0, 0, ang + Math.PI / 2); endA.scale.set(gap / 2, gap / 2, 1); endA.geometry.parameters; endA.userData.k = thick;
    endB.position.copy(b); endB.rotation.set(0, 0, ang - Math.PI / 2); endB.scale.set(gap / 2, gap / 2, 1);
    for (const e of [endA, endB]) { e.scale.z = 1; } endA.material = m; setTube(endA, thick / (gap / 2)); setTube(endB, thick / (gap / 2)); };
  const tubes = new Map(); const setTube = (e, rr) => { const key = Math.round(rr * 50) / 50; if (e.userData.rr === key) return; e.userData.rr = key; e.geometry.dispose(); e.geometry = new T.TorusGeometry(1, Math.max(0.05, key), 8, 24, Math.PI); };
  return g; }

// a thick cream nylon rope with flowing energy and a mid break
export function energyRope(T, o = {}) { const g = new T.Group(); g.name = 'energyRope'; const len = o.len ?? 8, R = o.r ?? 0.06;
  const rt = cache(T, 'nylonTex', () => { const t = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#f2ead6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8b890'; x.lineWidth = 7; for (let u = -h; u < w + h; u += 22) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u + h, h); x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3; for (let u = -h + 8; u < w + h; u += 22) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u + h, h); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; });
  const mat = new T.MeshStandardMaterial({ map: rt, roughness: 0.6, emissive: new T.Color('#ff9a1c'), emissiveIntensity: 0 });
  const halves = [-1, 1].map(sd => { const h = new T.Group(); g.add(h); const tex = rt.clone(); tex.needsUpdate = true; tex.repeat.set(len / 2 / 0.25, 1); const m = mat.clone(); m.map = tex;
    const c = new T.Mesh(new T.CylinderGeometry(R, R, len / 2, 16), m); c.rotation.z = Math.PI / 2; c.position.x = sd * len / 4; c.castShadow = true; h.add(c);
    // frayed fibres at the inner end (shown once broken)
    const fr = new T.Group(); fr.position.x = 0; h.add(fr); const fm = new T.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.7 });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, f = new T.Mesh(new T.ConeGeometry(0.018, 0.22 + (i % 3) * 0.06, 5), fm); f.rotation.z = sd * Math.PI / 2 + Math.cos(a) * 0.5; f.rotation.x = Math.sin(a) * 0.5; f.position.set(-sd * 0.08, Math.sin(a) * R * 0.6, Math.cos(a) * R * 0.6); fr.add(f); }
    return { h, c, m, fr, sd }; });
  // energy chevrons flowing toward the middle from both ends (flat ink-outlined arrows facing +z)
  const chev = cache(T, 'chevTex', () => canvasTex(T, 256, 256, (x, w, h) => { x.beginPath(); x.moveTo(40, 40); x.lineTo(150, 40); x.lineTo(230, 128); x.lineTo(150, 216); x.lineTo(40, 216); x.lineTo(120, 128); x.closePath(); x.fillStyle = '#ffd23a'; x.fill(); x.lineWidth = 16; x.strokeStyle = INKC; x.stroke(); x.beginPath(); x.moveTo(70, 60); x.lineTo(140, 60); x.lineTo(196, 120); x.strokeStyle = '#fff6b0'; x.lineWidth = 12; x.stroke(); }));
  const arrows = []; const am = new T.MeshBasicMaterial({ map: chev, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { const a = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), am); a.renderOrder = 8; a.rotation.z = sd > 0 ? Math.PI : 0; hidden(a); g.add(a); arrows.push({ a, sd, i }); }
  // speed lines behind the flying halves
  const lm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), lines = [];
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.PlaneGeometry(1, 0.035), lm); hidden(l); l.renderOrder = 7; g.add(l); lines.push({ l, sd, i }); }
  noCheck(g);
  g.userData.set = (t, q = {}) => { const glow = q.glow ?? 0, flow = q.flow ?? 0, brk = q.brk ?? 0, fly = q.fly ?? 0;
    halves.forEach(H => { const off = H.sd * (brk > 0 ? 0.03 + fly * len * 0.9 : 0); H.h.position.x = off; H.h.position.y = brk > 0 ? Math.sin(fly * Math.PI) * 0.4 * (H.sd > 0 ? 1 : 0.7) : 0; H.h.rotation.z = brk > 0 ? H.sd * fly * 0.35 : 0;
      H.fr.visible = brk > 0; H.fr.scale.setScalar(1 + 0.5 * Math.min(1, brk * 3));
      H.m.emissiveIntensity = glow * (0.9 + 0.25 * Math.sin(t * 18 + H.sd)); H.m.emissive.setRGB(1, 0.55 + 0.25 * glow, 0.12); H.c.scale.set(1 + glow * 0.12, 1, 1 + glow * 0.12); });
    arrows.forEach(({ a, sd, i }) => { const u = fract(t * 0.55 + i / 7); const x = sd * (len / 2 - u * (len / 2 - 0.25)); a.position.set(x, 0, R + 0.06); a.visible = flow > 0.01 && brk === 0;
      const k = Math.sin(u * Math.PI); a.scale.setScalar(Math.max(1e-3, flow * (0.45 + 0.75 * k))); });
    lines.forEach(({ l, sd, i }) => { const on = fly > 0.02 && fly < 0.98; l.visible = on; if (!on) return; const x0 = sd * (0.03 + fly * len * 0.9) ; const ln = 1.6 + (i % 3) * 0.7;
      l.scale.set(ln, 1, 1); l.position.set(x0 - sd * (ln / 2 + 0.2), (i - 2.5) * 0.09 + (sd > 0 ? Math.sin(fly * Math.PI) * 0.4 : Math.sin(fly * Math.PI) * 0.28), 0.12); l.material.opacity = 0.85 * Math.sin(fly * Math.PI); }); };
  g.userData.set(0, {}); g.userData.len = len; return g; }

// fireworks as geometry: each burst is a ring of glowing streaks + star dots, pure function of t
export function fireworks(T, o = {}) { const g = new T.Group(); g.name = 'fireworks'; const r = K.rng(o.seed ?? 11), n = o.n ?? 6, spread = o.spread ?? [14, 6], cols = o.colors || ['#ff4a3a', '#ffd23a', '#4ad8ff', '#ff7ad8', '#7aff6a', '#ffffff'];
  const B = []; for (let i = 0; i < n; i++) { const bg = new T.Group(); g.add(bg); const col = cols[i % cols.length], m = new T.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, fog: false });
    const parts = []; const np = 22; for (let j = 0; j < np; j++) { const a = j / np * TAU, s = new T.Mesh(new T.PlaneGeometry(1, 0.09), m); s.rotation.z = a; bg.add(s); const d = new T.Mesh(new T.CircleGeometry(0.16, 8), m); bg.add(d); parts.push({ s, d, a }); }
    const core = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: '#fff4d0', transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, fog: false })); bg.add(core);
    B.push({ bg, parts, m, core, x: (r() - 0.5) * spread[0], y: r() * spread[1], R: 2.2 + r() * 1.6, ph: r() * 2.4, per: 2.2 + r() * 0.8 }); }
  hidden(g);
  g.userData.set = (t, on = 1) => { g.visible = on > 0; B.forEach(b => { const k = fract((t + b.ph) / b.per) * b.per / 1.5; const live = k < 1 && on > 0; b.bg.visible = live; if (!live) return;
    const e = 1 - Math.pow(1 - k, 3), rad = b.R * e; b.bg.position.set(b.x, b.y - k * k * 0.8, 0); b.m.opacity = (1 - k) * on;
    b.core.scale.setScalar(Math.max(1e-3, (1 - k * 3) * 0.9)); b.core.visible = k < 0.33; b.core.material.opacity = 1;
    b.parts.forEach(p => { const len = 0.35 + 0.9 * (1 - k); p.s.scale.set(len, 1, 1); p.s.position.set(Math.cos(p.a) * (rad - len / 2), Math.sin(p.a) * (rad - len / 2), 0); p.d.position.set(Math.cos(p.a) * rad, Math.sin(p.a) * rad, 0.01); p.d.scale.setScalar(1 - k * 0.6); }); }); };
  return g; }

export function confetti(T, o = {}) { const g = new T.Group(); g.name = 'confetti'; const r = K.rng(o.seed ?? 5), n = o.n ?? 60, cols = ['#ff3a30', '#ffd23a', '#3a9aff', '#3ad86a', '#ff7ad8', '#ffffff'];
  const F = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.07, 0.11), new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide, toneMapped: false })); g.add(m); F.push({ m, x: (r() - 0.5) * (o.w ?? 6), z: (r() - 0.5) * (o.d ?? 3), ph: r(), sp: 0.5 + r() * 0.5, sw: r() * 6 }); }
  hidden(g); const H = o.h ?? 4, tmp = new T.Vector3();
  g.userData.set = (t, at, on = 1, cam = null) => { g.visible = on > 0; if (!on) return; F.forEach(f => { const k = fract(t * 0.22 * f.sp + f.ph); f.m.position.set(at.x + f.x + Math.sin(t * 2 + f.sw) * 0.3, at.y + H * (1 - k), at.z + f.z); f.m.rotation.set(t * 3 + f.sw, t * 2.2 + f.ph * 6, f.sw);
    if (cam) { tmp.copy(f.m.position); f.m.visible = tmp.distanceTo(cam.position) > 3; } }); };
  return g; }

// a giant CU of a shoulder and arm with a seam round the upper arm: stitch progress k 0..1
export function stitchArm(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'stitchArm'; const k = makeKit(T, g);
  const gownM = new T.MeshStandardMaterial({ map: clothTex(T, o.gown || '#9fd0f0', 31, { dots: '#5a9ad0' }).map, roughness: 0.8 }), skin = new T.MeshStandardMaterial({ color: o.skin || '#b8949e', roughness: 0.55 });
  // shoulder: a rounded bean chunk in the gown, the arm along +x
  k.box(0.7, 0.9, 0.5, gownM, -0.32, -0.12, 0, { r: 0.2 });
  k.mesh(new T.SphereGeometry(0.27, 24, 16), gownM, 0.0, 0.06, 0, { s: [1.0, 0.9, 0.85] });
  const UA = 0.85, RA = 0.15;   // upper arm length / radius
  k.cyl(RA, RA * 0.94, UA, skin, UA / 2 + 0.12, 0.04, 0, { rot: [0, 0, Math.PI / 2], seg: 28 });
  k.sph(RA * 0.98, skin, UA + 0.12, 0.04, 0, { seg: 20 });
  k.cyl(RA * 0.92, RA * 0.78, 0.75, skin, UA + 0.12 + 0.37, 0.04, 0, { rot: [0, 0, Math.PI / 2], seg: 26 });
  const hand = cartoonHand(T, { s: 0.95, color: o.skin || '#b8949e', cuff: false, side: 1 }); hand.position.set(UA + 0.12 + 0.72, 0.04, 0.0); hand.rotation.set(-0.9, 0, -Math.PI / 2); g.add(hand);
  // the seam ring position on the upper arm
  const SX = 0.42, SR = RA + 0.004;
  const seam = new T.Mesh(new T.TorusGeometry(SR, 0.008, 6, 48), new T.MeshBasicMaterial({ color: '#7a5a66', toneMapped: false })); seam.rotation.y = Math.PI / 2; seam.position.set(SX, 0.04, 0); g.add(seam); seam.userData.inkClass = 'hidden';
  // stitches: crosses round the front half of the seam (the camera side, +z), revealed in order
  const NS = 14, stM = basic(T, '#1a1a2a'), stitches = [];
  for (let i = 0; i < NS; i++) { const a = -Math.PI * 0.95 + i / (NS - 1) * Math.PI * 0.95 * 2; const p = new T.Group(); p.position.set(SX, 0.04 + Math.cos(a) * (SR + 0.006), Math.sin(a) * (SR + 0.006)); p.lookAt(SX, 0.04 + Math.cos(a) * 2, Math.sin(a) * 2); g.add(p);
    for (const s of [-1, 1]) { const b = new T.Mesh(new T.BoxGeometry(0.15, 0.032, 0.014), stM); b.rotation.z = s * 0.7; p.add(b); } stitches.push({ p, a }); hidden(p); }
  // the needle: a big curved surgical needle (half torus) with thread back to the last stitch
  const needle = new T.Group(); g.add(needle); const nm = new T.MeshStandardMaterial({ color: '#e8eef6', roughness: 0.12, metalness: 0.9 });
  const nd = new T.Mesh(new T.TorusGeometry(0.2, 0.02, 8, 24, Math.PI * 1.1), nm); needle.add(nd); const tip = new T.Mesh(new T.ConeGeometry(0.014, 0.06, 8), nm); tip.position.set(0.2, 0, 0); tip.rotation.z = Math.PI; needle.add(tip);
  // a needle holder (steel forceps) gripping it
  const fh = new T.Group(); needle.add(fh); fh.position.set(-0.08, 0.12, 0.02); fh.rotation.z = 0.5; k.box(0.03, 0.42, 0.02, M.chrome, 0, 0.21, 0, { p: fh, r: 0.008 }); k.box(0.03, 0.42, 0.02, M.chrome, 0.03, 0.21, 0, { p: fh, r: 0.008, rot: [0, 0, -0.08] });
  for (const s of [0, 0.05]) k.mesh(new T.TorusGeometry(0.045, 0.012, 8, 18), M.chrome, s - 0.01, 0.46, 0, { p: fh });
  const thM = new T.MeshBasicMaterial({ color: '#3a3aa8', toneMapped: false }); let thread = new T.Mesh(new T.BufferGeometry(), thM); g.add(thread); hidden(thread);
  noCheck(g); keepAll(g);
  const P = new T.Vector3();
  g.userData.set = (kk, t = 0) => { const n = Math.min(NS, Math.floor(kk * (NS + 0.999))); stitches.forEach((s, i) => { s.p.visible = i < n; s.p.scale.setScalar(i === n - 1 ? Math.min(1, (kk * (NS + 0.999) - i) * 3) : 1); });
    const f = clamp(kk) * (NS - 1), i0 = Math.floor(f), fr = f - i0, a0 = stitches[Math.min(NS - 1, i0)].a, a1 = stitches[Math.min(NS - 1, i0 + 1)].a, a = lerp(a0, a1, fr);
    const dip = Math.sin(fr * Math.PI);   // the needle dives in and comes up between stitches
    P.set(SX + 0.02, 0.04 + Math.cos(a) * (SR + 0.12 - 0.1 * dip), Math.sin(a) * (SR + 0.12 - 0.1 * dip) + 0.06);
    needle.position.copy(P); needle.rotation.set(0, 0.5, a + Math.PI * 0.5 - fr * 1.6);
    const last = n > 0 ? stitches[n - 1].p.position : new T.Vector3(SX, 0.04 + SR, 0); const tail = needle.localToWorld ? P.clone().add(new T.Vector3(-0.12 * Math.cos(needle.rotation.z), -0.12 * Math.sin(needle.rotation.z), 0)) : P;
    const pts = [last.clone(), last.clone().lerp(tail, 0.5).add(new T.Vector3(0, -0.04 * Math.sin(t * 3), 0.05)), tail]; thread.geometry.dispose(); thread.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, 0.011, 5, false); };
  g.userData.set(0); g.userData.hand = hand; return g; }

// ================================================================= sets =============================================
const LIGHT_OR = { tone: { lit: [1.55, 1.56, 1.5], shade: [0.5, 0.56, 0.62], lift: [0.02, 0.024, 0.028], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 1, 0.98],
  env: { hemi: ['#f4fbff', '#6a8a84', 1.15], sun: ['#fffaf0', 2.6], fill: 0.4, lamps: 1, envI: 0.3, fog: ['#cfe8e4', 30, 160], exp: 1.0 } };
export function theatre(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'theatre'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = JSON.parse(JSON.stringify(LIGHT_OR)), sunDir = new T.Vector3(0.3, 0.85, 0.45).normalize();
  const W = 12, ZB = -3.6, H = 4.4;
  k.box(W, 0.1, 12, M.terrazzo, 0, -0.05, 2, { r: 0, uv: 2.2, cls: 'silhouette' });
  // back and side walls: mint tiles with a white tile dado and a darker tile band
  const wall = (w, h, x, y, z, ry, mat) => { const m = k.box(w, h, 0.2, mat, x, y, z, { r: 0, uv: 1.1, cls: 'silhouette' }); m.rotation.y = ry; return m; };
  wall(W, H - 1.3, 0, 1.3 + (H - 1.3) / 2, ZB, 0, M.tile); wall(W, 1.3, 0, 0.65, ZB, 0, M.tileW); k.box(W, 0.14, 0.24, M.tileB, 0, 1.32, ZB + 0.02, { r: 0.01 });
  for (const sd of [-1, 1]) { wall(10, H - 1.3, sd * W / 2, 1.3 + (H - 1.3) / 2, 1.4, Math.PI / 2, M.tile); wall(10, 1.3, sd * W / 2, 0.65, 1.4, Math.PI / 2, M.tileW); }
  k.box(W, 0.2, 12, M.white, 0, H + 0.1, 2, { r: 0, cls: 'silhouette' });
  // ceiling light panels
  for (const x of [-3.5, 0, 3.5]) for (const z of [-1.5, 1.5]) { k.box(1.6, 0.06, 0.9, M.steel, x, H - 0.03, z, { r: 0.01 }); const p = k.mesh(new T.PlaneGeometry(1.45, 0.78), M.lamp, x, H - 0.065, z, { ink: 'none', cast: false }); p.rotation.x = Math.PI / 2; hidden(p); skip.push(p); }
  // swing doors with round windows (left), glass-front cabinets (right), a scrub sink, a whiteboard
  { const g = k.group(-3.6, 0, ZB + 0.12, 0); for (const sd of [-1, 1]) { k.box(0.95, 2.3, 0.08, M.door, sd * 0.49, 1.15, 0, { p: g, r: 0.02 }); const w = k.mesh(new T.CircleGeometry(0.2, 24), M.glass, sd * 0.49, 1.6, 0.045, { p: g, ink: 'none', cast: false }); k.mesh(new T.TorusGeometry(0.2, 0.025, 6, 24), M.steel, sd * 0.49, 1.6, 0.045, { p: g }); k.box(0.06, 0.4, 0.05, M.steel, sd * 0.12, 1.1, 0.06, { p: g, r: 0.01 }); }
    k.box(2.1, 0.12, 0.14, M.steelD, 0, 2.36, 0, { p: g, r: 0.01 }); const sg = k.box(0.9, 0.24, 0.04, M.red, 0, 2.6, 0.02, { p: g, r: 0.02 }); }
  for (const x of [3.2, 4.4]) { const g = k.group(x, 0, ZB + 0.35, 0); k.box(1.1, 2.0, 0.5, M.cabinet, 0, 1.0, 0, { p: g, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.95, 0.03, 0.4, M.steel, 0, 0.45 + j * 0.5, 0.02, { p: g, r: 0.005 });
      for (let q = 0; q < 4; q++) k.cyl(0.05, 0.05, 0.16 + (q % 2) * 0.06, [M.blue, M.yellow, M.white, M.green][(q + j) % 4], -0.33 + q * 0.22, 0.55 + j * 0.5 + (q % 2) * 0.03, 0.02, { p: g, seg: 10 }); }
    const gl = k.mesh(new T.PlaneGeometry(1.0, 1.7), M.glass, 0, 1.05, 0.26, { p: g, ink: 'none', cast: false }); }
  { const g = k.group(1.1, 0, ZB + 0.3, 0); k.box(1.4, 0.9, 0.5, M.steel, 0, 0.45, 0, { p: g, r: 0.02 }); k.box(1.2, 0.08, 0.4, M.steelD, 0, 0.88, 0, { p: g, r: 0.01 }); k.cyl(0.02, 0.02, 0.35, M.chrome, 0, 1.1, -0.1, { p: g, seg: 8 }); k.box(0.04, 0.04, 0.22, M.chrome, 0, 1.27, 0, { p: g, r: 0.01 }); }
  // operating table: steel column, base, green mattress, head rest; a drape over the patient's legs added in shots
  const TY = 0.92; { k.box(0.8, 0.12, 1.1, M.steelD, 0, 0.06, 0.1, { r: 0.03 }); k.cyl(0.14, 0.16, TY - 0.25, M.steel, 0, (TY - 0.25) / 2 + 0.1, 0.1, { seg: 20 }); k.box(0.7, 0.12, 2.1, M.steel, 0, TY - 0.14, 0.1, { r: 0.02 }); k.box(0.66, 0.1, 2.05, M.mattress, 0, TY - 0.04, 0.1, { r: 0.04 });
    for (const sd of [-1, 1]) k.box(0.03, 0.03, 1.9, M.chrome, sd * 0.38, TY - 0.12, 0.1, { r: 0.006 }); }
  // two big round surgical lamps on ceiling arms (lamp heads keep their own group so shots can tilt them)
  const lampHeads = [];
  for (const [x, z, a] of [[-0.95, -0.2, 0.45], [1.05, 0.5, -0.5]]) { const g = k.group(x, 0, z, 0); k.cyl(0.05, 0.05, 0.9, M.steel, 0, H - 0.45, 0, { p: g, seg: 10 }); k.cyl(0.14, 0.14, 0.1, M.steel, 0, H - 0.05, 0, { p: g, seg: 16 });
    k.box(0.08, 0.08, 0.7, M.steel, 0, H - 0.9, 0.3, { p: g, r: 0.02, rot: [0.5, 0, 0] });
    const hd = new T.Group(); hd.position.set(0, 2.55, 0.42); hd.rotation.set(-0.55, 0, a * 0.8); g.add(hd); keepAll(hd); lampHeads.push(hd);
    k.lathe([[0.02, 0.2], [0.42, 0.06], [0.6, -0.04], [0.62, -0.1], [0.04, -0.1]], M.lampRing, 0, 0, 0, { p: hd, seg: 40 });
    const fc = k.mesh(new T.CircleGeometry(0.56, 40), basic(T, '#eaf4f8'), 0, -0.105, 0, { p: hd, ink: 'none', cast: false }); fc.rotation.x = Math.PI / 2; hidden(fc); skip.push(fc);
    for (let i = 0; i < 7; i++) { const r2 = i ? 0.34 : 0, aa = i / 6 * TAU; const b = k.mesh(new T.CircleGeometry(0.1, 20), M.lamp, Math.cos(aa) * r2, -0.11, Math.sin(aa) * r2, { p: hd, ink: 'none', cast: false }); b.rotation.x = Math.PI / 2; hidden(b); skip.push(b);
      const rg = k.mesh(new T.RingGeometry(0.1, 0.125, 20), basic(T, '#b8c8d0'), Math.cos(aa) * r2, -0.108, Math.sin(aa) * r2, { p: hd, ink: 'none', cast: false }); rg.rotation.x = Math.PI / 2; hidden(rg); skip.push(rg); }
    k.cyl(0.03, 0.03, 0.3, M.steelD, 0, -0.25, 0, { p: hd, seg: 8 }); k.sph(0.05, M.green, 0, -0.4, 0, { p: hd, seg: 10 });
    const L = new T.PointLight('#fffaf0', 4, 6, 1.5); L.position.set(x, 2.2, z + 0.3); L.userData.k = 4; root.add(L); lamps.push(L); }
  // heart monitor on a stand (left of the head end), scrolling beep line + numbers
  const monG = k.group(-1.75, 0, -1.2, 0.35); k.box(0.5, 0.08, 0.5, M.steelD, 0, 0.04, 0, { p: monG, r: 0.02 }); k.cyl(0.035, 0.035, 1.4, M.steel, 0, 0.75, 0, { p: monG, seg: 10 });
  k.box(0.86, 0.6, 0.16, M.cabinet, 0, 1.72, 0, { p: monG, r: 0.04 }); const scr = k.mesh(new T.PlaneGeometry(0.56, 0.42), M.screen, -0.11, 1.74, 0.085, { p: monG, ink: 'none', cast: false }); hidden(scr); skip.push(scr);
  const nums = k.mesh(new T.PlaneGeometry(0.16, 0.42), M.nums, 0.28, 1.74, 0.085, { p: monG, ink: 'none', cast: false }); hidden(nums); skip.push(nums); keepAll(monG);
  const beepDot = k.mesh(new T.CircleGeometry(0.018, 12), basic(T, '#eaffef'), 0, 1.74, 0.09, { p: monG, ink: 'none', cast: false }); hidden(beepDot);
  // anaesthesia cart with dials and a bellows, an IV pole with a bag
  { const g = k.group(-2.6, 0, -0.7, 0.5); k.box(0.8, 1.2, 0.6, M.cabinet, 0, 0.6, 0, { p: g, r: 0.03 }); for (let i = 0; i < 3; i++) { k.cyl(0.07, 0.07, 0.03, M.white, -0.22 + i * 0.22, 1.0, 0.31, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 }); k.box(0.012, 0.06, 0.01, M.red, -0.22 + i * 0.22, 1.02, 0.33, { p: g, r: 0, rot: [0, 0, 0.6 - i * 0.5] }); }
    for (let i = 0; i < 3; i++) k.box(0.6, 0.03, 0.02, M.steelD, 0, 0.35 + i * 0.18, 0.31, { p: g, r: 0.005 }); k.cyl(0.08, 0.08, 0.32, M.blue, 0.25, 1.38, 0, { p: g, seg: 12 }); k.cyl(0.08, 0.08, 0.32, M.green, 0.05, 1.38, 0, { p: g, seg: 12 }); }
  { const g = k.group(1.75, 0, -1.25, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.32, 0.03, 0.04, M.steelD, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, { p: g, r: 0.005, rot: [0, -a, 0] }); }
    k.cyl(0.018, 0.018, 2.0, M.chrome, 0, 1.05, 0, { p: g, seg: 8 }); k.box(0.4, 0.02, 0.02, M.chrome, 0, 2.05, 0, { p: g, r: 0.005 }); const bag = k.box(0.2, 0.3, 0.06, M.iv, 0.15, 1.85, 0, { p: g, r: 0.04 }); k.box(0.12, 0.08, 0.065, M.yellow, 0.15, 1.88, 0.0, { p: g, r: 0.01 }); }
  // instrument trolley with tools on a blue cloth (right, front)
  { const g = k.group(1.55, 0, 0.9, -0.3); k.box(0.9, 0.04, 0.55, M.steel, 0, 0.95, 0, { p: g, r: 0.01 }); k.box(0.86, 0.04, 0.5, M.steel, 0, 0.4, 0, { p: g, r: 0.01 }); for (const sx of [-0.42, 0.42]) for (const sz of [-0.24, 0.24]) k.cyl(0.015, 0.015, 0.95, M.chrome, sx, 0.48, sz, { p: g, seg: 6 });
    k.box(0.8, 0.012, 0.46, new T.MeshStandardMaterial({ color: '#3a8ad8', roughness: 0.9 }), 0, 0.975, 0, { p: g, r: 0 });
    for (let i = 0; i < 6; i++) { const x = -0.32 + i * 0.12; k.box(0.025, 0.012, 0.28, M.chrome, x, 0.99, 0, { p: g, r: 0.005 }); k.mesh(new T.TorusGeometry(0.025, 0.007, 6, 14), M.chrome, x - 0.015, 0.99, 0.17, { p: g, rot: [Math.PI / 2, 0, 0] }); k.mesh(new T.TorusGeometry(0.025, 0.007, 6, 14), M.chrome, x + 0.015, 0.99, 0.17, { p: g, rot: [Math.PI / 2, 0, 0] }); }
    k.box(0.18, 0.05, 0.14, M.gauze, 0.3, 1.0, -0.14, { p: g, r: 0.02 }); k.cyl(0.07, 0.06, 0.05, M.steel, -0.28, 1.0, -0.16, { p: g, seg: 14 }); }
  // wall clock (big, on the back wall above the head of the table)
  const clock = wallClock(T, { r: 0.42 }); clock.position.set(0.0, 3.25, ZB + 0.13); root.add(clock); keepAll(clock); skip.push(clock);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, q = {}) => { const tex = M.screen.map; tex.offset.x = fract(t * 0.5); beepDot.position.x = -0.11 + 0.24; clock.userData.set(t, q.clockRate ?? 1, q.clockT0 ?? 0); };
  root.userData = { kind: 'theatre', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, clock, lampHeads,
    marks: { table: V(0, TY + 0.01, 0.1), head: V(0, TY, -0.75), surgA: V(-0.8, 0, -0.35), surgB: V(0.8, 0, -0.3), nurse: V(1.7, 0, 0.3), clock: clock.position.clone(), cu: V(0, TY + 0.25, 0.6), monitor: V(-1.75, 1.74, -1.2) },
    cams: { front: { p: V(0, 1.7, 4.2), l: V(0, 1.3, 0) }, cu: { p: V(0.4, 1.5, 2.2), l: V(0.4, 1.2, 0.6) } } };
  return root; }

const LIGHT_WARD = { tone: { lit: [1.6, 1.52, 1.38], shade: [0.52, 0.5, 0.6], lift: [0.02, 0.02, 0.026], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.94],
  env: { hemi: ['#fff8ec', '#7a7a8a', 1.1], sun: ['#fff0d8', 2.6], fill: 0.35, lamps: 1, envI: 0.25, fog: ['#e8eef4', 30, 160], exp: 1.0 } };
export function ward(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'ward'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = JSON.parse(JSON.stringify(LIGHT_WARD)), sunDir = new T.Vector3(-0.2, 0.6, 0.75).normalize();
  const W = 10, ZB = -2.6, H = 3.6;
  k.box(W, 0.1, 10, M.lino, 0, -0.05, 2, { r: 0, uv: 2.0, cls: 'silhouette' });
  const wallM = new T.MeshStandardMaterial({ color: '#cfe8f4', roughness: 0.8 }), dadoM = new T.MeshStandardMaterial({ color: '#8ac8e0', roughness: 0.6 });
  // back wall with a big window (view card behind glass) in the middle
  const WX = 0, WY = 1.95, WW = 2.6, WH = 1.7;
  k.box((W - WW) / 2, H, 0.2, wallM, -(W + WW) / 4, H / 2, ZB, { r: 0, cls: 'silhouette' }); k.box((W - WW) / 2, H, 0.2, wallM, (W + WW) / 4, H / 2, ZB, { r: 0, cls: 'silhouette' });
  k.box(WW, WY - WH / 2, 0.2, wallM, 0, (WY - WH / 2) / 2, ZB, { r: 0, cls: 'silhouette' }); k.box(WW, H - WY - WH / 2, 0.2, wallM, 0, WY + WH / 2 + (H - WY - WH / 2) / 2, ZB, { r: 0, cls: 'silhouette' });
  k.box(W, 0.9, 0.06, dadoM, 0, 0.45, ZB + 0.12, { r: 0.01 }); k.box(W, 0.06, 0.1, M.white, 0, 0.92, ZB + 0.14, { r: 0.01 });
  for (const sd of [-1, 1]) k.box(0.2, H, 10, wallM, sd * W / 2, H / 2, 2, { r: 0, cls: 'silhouette' });
  k.box(W, 0.2, 10, M.white, 0, H + 0.1, 2, { r: 0, cls: 'silhouette' });
  const dayM = new T.MeshBasicMaterial({ map: viewTex(T, false), fog: false, toneMapped: false }), duskM = new T.MeshBasicMaterial({ map: viewTex(T, true), fog: false, toneMapped: false });
  const view = k.mesh(new T.PlaneGeometry(WW * 2.2, WH * 2.2), dayM, 0, WY, ZB - 1.2, { ink: 'none', cast: false }); hidden(view); skip.push(view);
  const fw = fireworks(T, { n: 5, spread: [4.5, 1.4], seed: 23 }); fw.position.set(0, WY + 0.4, ZB - 1.1); fw.scale.setScalar(0.32); root.add(fw); skip.push(fw);
  // window frame (white, chunky mullions), sill, curtains either side
  for (const [w, h, x, y] of [[WW + 0.2, 0.1, 0, WY + WH / 2], [WW + 0.2, 0.14, 0, WY - WH / 2], [0.1, WH, -WW / 2, WY], [0.1, WH, WW / 2, WY], [0.06, WH, 0, WY], [WW, 0.06, 0, WY + 0.2]]) k.box(w, h, 0.14, M.white, x, y, ZB + 0.05, { r: 0.01 });
  k.box(WW + 0.4, 0.06, 0.3, M.white, 0, WY - WH / 2 - 0.05, ZB + 0.15, { r: 0.01 });
  const curtM = new T.MeshStandardMaterial({ map: clothTex(T, '#f4c84a', 41, { fold: true }).map, roughness: 0.85, side: T.DoubleSide });
  for (const sd of [-1, 1]) { const g = new T.Group(); g.position.set(sd * (WW / 2 + 0.35), WY + 0.1, ZB + 0.25); root.add(g); for (let i = 0; i < 4; i++) k.cyl(0.08, 0.1, WH + 0.6, curtM, sd * (i * 0.1 - 0.15), 0, Math.sin(i * 1.7) * 0.03, { p: g, seg: 10 }); }
  k.cyl(0.02, 0.02, WW + 1.6, M.chrome, 0, WY + WH / 2 + 0.25, ZB + 0.25, { rot: [0, 0, Math.PI / 2], seg: 8 });
  // two beds, facing +z, head boards at the back
  const bed = (x) => { const g = k.group(x, 0, -1.1, 0); k.box(1.0, 0.06, 2.1, M.steel, 0, 0.55, 0.15, { p: g, r: 0.01 }); for (const sx of [-0.46, 0.46]) for (const sz of [-0.85, 1.15]) { k.cyl(0.025, 0.025, 0.5, M.chrome, sx, 0.3, sz, { p: g, seg: 8 }); k.sph(0.05, M.rubber, sx, 0.05, sz, { p: g, seg: 10 }); }
    k.box(1.06, 0.9, 0.06, M.steel, 0, 0.98, -0.88, { p: g, r: 0.03 }); k.box(0.9, 0.6, 0.065, new T.MeshStandardMaterial({ color: '#4a9ae0', roughness: 0.5 }), 0, 1.0, -0.88, { p: g, r: 0.03 });
    k.box(1.06, 0.26, 0.05, M.steel, 0, 0.5, 1.24, { p: g, r: 0.02 });
    k.box(0.94, 0.18, 2.0, M.sheet, 0, 0.67, 0.15, { p: g, r: 0.06 }); k.box(0.98, 0.1, 1.15, M.blanket, 0, 0.78, 0.62, { p: g, r: 0.05 });
    k.box(0.6, 0.16, 0.36, M.sheet, 0, 0.83, -0.66, { p: g, r: 0.08, rot: [-0.5, 0, 0] });
    // a clipboard chart at the foot
    k.box(0.22, 0.2, 0.02, M.woodD, 0.3, 0.5, 1.28, { p: g, r: 0.01 }); k.box(0.18, 0.15, 0.005, M.white, 0.3, 0.5, 1.292, { p: g, r: 0 }); return g; };
  const BX = 1.05; bed(-BX); bed(BX);
  // bedside cabinets with flowers, a fruit basket and get-well cards
  const cab = (x) => { const g = k.group(x, 0, -1.9, 0); k.box(0.5, 0.75, 0.42, M.cabinet, 0, 0.375, 0, { p: g, r: 0.03 }); k.box(0.42, 0.25, 0.02, M.white, 0, 0.5, 0.215, { p: g, r: 0.01 }); k.sph(0.022, M.chrome, 0, 0.5, 0.23, { p: g, seg: 8 }); return g; };
  const c1 = cab(0); { const g = c1; k.cyl(0.07, 0.055, 0.22, new T.MeshStandardMaterial({ color: '#5ac8e8', roughness: 0.1, transparent: true, opacity: 0.7 }), -0.1, 0.86, 0, { p: g, seg: 14 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = -0.1 + Math.cos(a) * 0.08, z = Math.sin(a) * 0.06, y = 1.12 + (i % 3) * 0.05; k.cyl(0.006, 0.006, 0.3, M.stem, x * 0.7 - 0.03, 0.98, z * 0.7, { p: g, seg: 4, rot: [z * 2, 0, -x * 1.5] }); k.sph(0.05, [M.red, M.yellow, M.pink, M.orange, M.purple][i % 5], x, y, z, { p: g, seg: 10 }); k.sph(0.018, M.yellow, x, y, z + 0.045, { p: g, seg: 6 }); }
    const bk = k.cyl(0.12, 0.09, 0.08, M.wood, 0.13, 0.79, 0.02, { p: g, seg: 14 }); for (const [x, z, m] of [[0.1, 0, M.red], [0.17, 0.05, M.orange], [0.15, -0.05, M.yellow], [0.08, 0.06, M.green]]) k.sph(0.045, m, x, 0.86, z, { p: g, seg: 10 }); }
  for (const x of [-BX * 2 - 0.2, BX * 2 + 0.2]) { const g = cab(x); [['#ffe8f0', '#ff4a7a', 'heart'], ['#e8f4ff', '#ffb020', 'sun'], ['#f0ffe8', '#ff6aa0', 'flower']].forEach(([bg, fg, kd], i) => {
      const m = k.mesh(new T.PlaneGeometry(0.16, 0.2), new T.MeshStandardMaterial({ map: cardTex(T, bg, fg, kd, i), roughness: 0.7, side: T.DoubleSide }), -0.14 + i * 0.14, 0.86, 0.05 - i * 0.03, { p: g, ink: 'none' }); m.rotation.set(-0.15, (i - 1) * 0.35, 0); }); }
  // IV pole beside bed B, a small monitor on the wall, a wall lamp per bed, a chair
  { const g = k.group(BX + 0.75, 0, -1.4, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, M.steelD, Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14, { p: g, r: 0.005, rot: [0, -a, 0] }); } k.cyl(0.016, 0.016, 1.9, M.chrome, 0, 1.0, 0, { p: g, seg: 8 }); k.box(0.18, 0.26, 0.05, M.iv, 0.1, 1.78, 0, { p: g, r: 0.04 }); }
  for (const x of [-BX, BX]) { k.box(0.5, 0.36, 0.1, M.cabinet, x + 0.55, 2.4, ZB + 0.15, { r: 0.03 }); const s = k.mesh(new T.PlaneGeometry(0.4, 0.26), M.screen, x + 0.55, 2.4, ZB + 0.205, { ink: 'none', cast: false }); hidden(s); skip.push(s);
    k.box(0.36, 0.1, 0.14, M.white, x - 0.4, 2.3, ZB + 0.15, { r: 0.03 }); const lp = k.mesh(new T.PlaneGeometry(0.3, 0.05), M.lamp, x - 0.4, 2.25, ZB + 0.225, { ink: 'none', cast: false }); hidden(lp); skip.push(lp); }
  { const g = k.group(-3.4, 0, 0.6, 0.5); k.box(0.5, 0.06, 0.5, M.wood, 0, 0.46, 0, { p: g, r: 0.02 }); k.box(0.5, 0.5, 0.06, M.wood, 0, 0.75, -0.24, { p: g, r: 0.02 }); for (const sx of [-0.21, 0.21]) for (const sz of [-0.21, 0.21]) k.cyl(0.02, 0.02, 0.46, M.woodD, sx, 0.23, sz, { p: g, seg: 6 }); }
  // balloons tied to bed A's foot rail
  const balloons = new T.Group(); root.add(balloons); keepAll(balloons);
  [['#ff3a4a', -0.25, 1.95], ['#ffd23a', 0.0, 2.1], ['#3a9aff', 0.22, 1.9]].forEach(([c, x, y]) => { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.25 }); const b = new T.Group(); b.position.set(-BX - 0.95 + x, y + 0.2, -1.6); balloons.add(b);
    k.mesh(new T.SphereGeometry(0.16, 18, 14), m, 0, 0, 0, { p: b, s: [1, 1.18, 1] }); k.cyl(0.004, 0.004, y - 0.8, new T.MeshStandardMaterial({ color: '#f4f4f4' }), -x * 0.4, -(y - 0.8) / 2 - 0.15, 0, { p: b, seg: 4, rot: [0, 0, x * 0.5] }); });
  { const L = new T.PointLight('#fff4e0', 2.5, 8, 1.5); L.position.set(0, 2.8, 0.5); L.userData.k = 2.5; root.add(L); lamps.push(L); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, q = {}) => { const d = q.dusk ?? 0; view.material = d > 0.5 ? duskM : dayM; fw.userData.set(t, q.fireworks ?? 0); M.screen.map.offset.x = fract(t * 0.5);
    balloons.children.forEach((b, i) => { b.rotation.z = 0.06 * Math.sin(t * 1.3 + i * 1.7); b.position.y += 0; }); };
  root.userData = { kind: 'ward', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, fireworks: fw,
    marks: { bedA: V(-BX, 0, -0.75), bedB: V(BX, 0, -0.75), seat: 0.72, window: V(WX, WY, ZB), between: V(0, 0, -0.2) },
    cams: { front: { p: V(0, 1.6, 4.2), l: V(0, 1.2, -1) } } };
  return root; }

const LIGHT_ST = { tone: { lit: [1.55, 1.5, 1.42], shade: [0.6, 0.56, 0.7], lift: [0.02, 0.02, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff6e8', '#8a7a6a', 1.15], sun: ['#ffffff', 2.4], fill: 0.4, lamps: 0, envI: 0.3, fog: ['#ffb040', 40, 200], exp: 1.0 } };
export function studio(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'studio'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  const light = JSON.parse(JSON.stringify(LIGHT_ST)), sunDir = new T.Vector3(0.4, 0.75, 0.55).normalize();
  const bm = new T.MeshBasicMaterial({ map: burstTex(T, o.a || '#ffb21c', o.b || '#ffcf3a'), fog: false, toneMapped: false });
  const back = k.mesh(new T.CylinderGeometry(14, 14, 18, 48, 1, true, -Math.PI * 0.42, Math.PI * 0.84), bm, 0, 6, 9, { ink: 'none', cast: false }); back.rotation.y = Math.PI; back.material.side = T.BackSide; hidden(back); skip.push(back);
  { const tex = burstTex(T, o.a || '#ffb21c', o.b || '#ffcf3a'); bm.map = tex; }
  const floorM = new T.MeshStandardMaterial({ color: o.floor || '#4ab8e8', roughness: 0.55 });
  const fl = k.mesh(new T.CircleGeometry(9, 48), floorM, 0, 0, 2, { ink: 'none', cast: false }); fl.rotation.x = -Math.PI / 2; fl.userData.inkClass = 'silhouette';
  // a raised round stage with a white rim and stripes
  k.cyl(3.4, 3.5, 0.24, new T.MeshStandardMaterial({ color: '#2a7ad8', roughness: 0.5 }), 0, 0.12, 0, { seg: 48 }); k.mesh(new T.TorusGeometry(3.45, 0.05, 8, 64), M.white, 0, 0.24, 0, { rot: [Math.PI / 2, 0, 0] });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'studio', indoor: true, light, sunDir, lamps: [], skipTone: skip, fog: light.env.fog, noClouds: true, update: () => {},
    marks: { centre: V(0, 0.24, 0) }, cams: { front: { p: V(0, 1.6, 6), l: V(0, 1.2, 0) } } };
  return root; }

// ---------------------------------------------------------------- the slingshot hill (outdoor) ----------------------
export function slingHill(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'slingHill'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 17), skip = [];
  // ground: a broad grassy hill crest at z ~ 0 falling away in front (+z, toward the town) and behind
  const grassT = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#5ab83a'; x.fillRect(0, 0, w, h); K.brushClumps(x, hx, w, h, r, { n: 220, tiers: ['#3a8a2a', '#4aa83a', '#6ac43f', '#8ad84a'] }); }, { strength: 1.3 });
  grassT.map.repeat.set(30, 30); grassT.normalMap.repeat.set(30, 30);
  const gm = new T.MeshStandardMaterial({ map: grassT.map, normalMap: grassT.normalMap, roughness: 0.9 });
  const hY = (x, z) => -0.02 * z * z * (z > 0 ? 1.2 : 0.5) - 0.004 * x * x + 0.3 * Math.sin(x * 0.15) * Math.cos(z * 0.1);
  { const g = new T.PlaneGeometry(220, 220, 140, 140).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.max(-60, hY(x, z))); } g.computeVertexNormals();
    const m = k.mesh(g, gm, 0, 0, 0, { ink: 'none', cast: false }); m.userData.inkClass = 'silhouette'; m.userData.noCheck = true; }
  // the town below in front: little colourful houses with roofs, a church tower, trees
  const houseC = ['#f4d8a8', '#ffb0a0', '#a8d8f0', '#fff0c0', '#c8f0b0', '#f8c8e0'], roofC = ['#d8402a', '#3a6ad8', '#e8802a', '#8a3a2a'];
  const hm = houseC.map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.7 })), rm = roofC.map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 70, z = 26 + r() * 36, y = hY(x, z); if (Math.abs(x) < 4 && z < 30) continue; const w = 2 + r() * 2, d = 2 + r() * 1.6, h = 1.8 + r() * 1.8, ry = (r() - 0.5) * 0.6;
    const g = k.group(x, y, z, ry); k.box(w, h, d, hm[i % hm.length], 0, h / 2, 0, { p: g, r: 0.05 }); const roof = k.mesh(new T.ConeGeometry(Math.max(w, d) * 0.78, 1.4, 4), rm[i % rm.length], 0, h + 0.7, 0, { p: g }); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
    k.box(0.4, 0.5, 0.05, new T.MeshStandardMaterial({ color: '#5a8ad8', roughness: 0.2 }), -w * 0.2, h * 0.6, d / 2 + 0.02, { p: g, r: 0.01 }); k.box(0.4, 0.5, 0.05, new T.MeshStandardMaterial({ color: '#5a8ad8', roughness: 0.2 }), w * 0.2, h * 0.6, d / 2 + 0.02, { p: g, r: 0.01 }); }
  { const x = -9, z = 34, y = hY(x, z); k.box(2.2, 9, 2.2, hm[3], x, y + 4.5, z, { r: 0.05 }); k.mesh(new T.ConeGeometry(1.8, 3, 4), rm[0], x, y + 10.5, z, { rot: [0, Math.PI / 4, 0] }); }
  for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 90, z = (r() < 0.6 ? 14 + r() * 50 : -10 - r() * 30), y = hY(x, z); if (Math.abs(x) < 7 && z > -14 && z < 16) continue; const s = 1.2 + r() * 1.6;
    const g = k.group(x, y, z, 0); k.cyl(0.12 * s, 0.16 * s, 1.2 * s, M.woodD, 0, 0.6 * s, 0, { p: g, seg: 8 }); k.mesh(new T.IcosahedronGeometry(0.95 * s, 0), [M.leaf, M.green, new T.MeshStandardMaterial({ color: '#6ac43f', roughness: 0.7 })][i % 3], 0, 1.7 * s, 0, { p: g, s: [1, 1.15, 1] }); }
  // flowers and tufts on the crest
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 16, z = (r() - 0.5) * 14, y = hY(x, z); if (Math.abs(x) < 1.6 && z > -9 && z < 2) continue; k.sph(0.05, [M.red, M.yellow, M.white, M.pink][i % 4], x, y + 0.08, z, { seg: 6 }); }
  // ---- the giant Y slingshot at the crest (forks facing +z toward the town; pulled back toward -z)
  const SY = hY(0, 0), wood = new T.MeshStandardMaterial({ map: K.planks(T, { base: '#b87a40', n: 3, seed: 61, butt: false, nails: false, w: 512, h: 512 }).map, roughness: 0.65 });
  const sl = k.group(0, SY, 0, 0); keepAll(sl);
  k.cyl(0.38, 0.5, 3.4, wood, 0, 1.7, 0, { p: sl, seg: 12 });
  for (const sd of [-1, 1]) { const arm = k.cyl(0.32, 0.38, 3.2, wood, sd * 0.95, 4.6, 0, { p: sl, seg: 12 }); arm.rotation.z = -sd * 0.55; k.cyl(0.36, 0.34, 0.5, new T.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.6 }), sd * 1.75, 6.0, 0, { p: sl, seg: 12, rot: [0, 0, -sd * 0.55] }); }
  k.cyl(0.42, 0.42, 0.35, new T.MeshStandardMaterial({ color: '#d84a2a', roughness: 0.5 }), 0, 3.0, 0, { p: sl, seg: 12 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; k.box(0.3, 0.6, 0.5, M.woodD, Math.cos(a) * 0.6, 0.25, Math.sin(a) * 0.6, { p: sl, r: 0.06, rot: [0, -a, 0.3] }); }
  const TIP = [V(-1.85, SY + 6.15, 0), V(1.85, SY + 6.15, 0)];
  // the red band (two thick strands from the fork tips to the pouch), the pouch, the ball
  const bandM = new T.MeshStandardMaterial({ color: '#e8202a', roughness: 0.35, emissive: '#4a0808', emissiveIntensity: 0.3 });
  const strands = TIP.map(() => { const s = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 1, 12), bandM); s.castShadow = true; root.add(s); return s; });
  const pouch = new T.Group(); root.add(pouch); const pm = new T.MeshStandardMaterial({ color: '#8a4a22', roughness: 0.7 }); k.box(1.5, 1.2, 0.3, pm, 0, 0, -0.1, { p: pouch, r: 0.12 });
  const ballT = canvasTex(T, 512, 256, (x, w, h) => { const cs = ['#ff3a30', '#ffd23a', '#2a8ae0', '#ffffff']; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 4]; x.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  const ball = new T.Mesh(new T.SphereGeometry(0.85, 32, 24), new T.MeshStandardMaterial({ map: ballT, roughness: 0.35 })); ball.castShadow = true; root.add(ball);
  // the haul rope from the pouch back down the slope (-z) and the pullers' grip points along it
  const ropeM = new T.MeshStandardMaterial({ color: '#e8d8b0', roughness: 0.7 }); const rope = new T.Mesh(new T.BufferGeometry(), ropeM); rope.castShadow = true; root.add(rope); rope.userData.noCheck = true;
  const trail = new T.Group(); root.add(trail); const tm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }); for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.PlaneGeometry(1, 0.08), tm); trail.add(l); } hidden(trail);
  for (const o of [...strands, pouch, ball, rope, trail]) keepAll(o);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const REST = V(0, SY + 4.3, 0.6), BACK = V(0, SY + 2.2, -5.5), Y1 = new T.Vector3(0, 1, 0);
  const strandTo = (s, a, b) => { const d = b.clone().sub(a); s.position.copy(a).add(b).multiplyScalar(0.5); s.quaternion.setFromUnitVectors(Y1, d.clone().normalize()); s.scale.set(1, d.length(), 1); };
  const pouchAt = (pull) => REST.clone().lerp(BACK, pull);
  const groundY = (x, z) => hY(x, z);
  const NH = o.pullers ?? 6, haul = (i, pull) => { const p0 = pouchAt(pull), z = p0.z - 2.6 - i * 1.35; return V(0, hY(0, z) + 1.0, z); };
  const set = (t, q = {}) => { const pull = q.pull ?? 0, tr = q.release ?? null; let P, flying = false, bp = null, rel = 0;
    if (tr !== null && t >= tr) { rel = t - tr; const back = clamp(rel / 0.12), over = rel < 0.12 ? 0 : Math.exp(-(rel - 0.12) * 5) * Math.sin((rel - 0.12) * 22) * 0.6;
      P = pouchAt(pull).lerp(REST, back).add(V(0, 0, over * 1.5)); flying = rel > 0.1;
      const tt = Math.max(0, rel - 0.1); bp = REST.clone().add(V(0, 0, 0.8)).add(V(0, 9 * tt - 4.9 * tt * tt * 0.5, 16 * tt)); }
    else P = pouchAt(pull);
    pouch.position.copy(P); pouch.rotation.x = -0.25 * pull;
    TIP.forEach((tp, i) => strandTo(strands[i], tp, P.clone().add(V((i ? 0.7 : -0.7), 0, -0.05))));
    ball.position.copy(flying ? bp : P.clone().add(V(0, 0.05, 0.55))); ball.rotation.set(rel * 9, 0, rel * 4);
    const re = flying ? P.clone().add(V(0, -0.4, -0.3)).lerp(V(0, SY - 0.5, -6), clamp(rel * 2)) : P.clone().add(V(0, -0.2, -0.3));
    const pts = [re]; if (flying) { pts.push(V(0, hY(0, -12) + 0.08, -12), V(0, hY(0, -20) + 0.05, -20)); } else { for (let i = 0; i < NH; i++) pts.push(haul(i, pull)); const zl = haul(NH - 1, pull).z - 3; pts.push(V(0, hY(0, zl) + 0.05, zl)); }
    rope.geometry.dispose(); rope.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.06, 8, false);
    trail.visible = flying && rel < 1.2; if (trail.visible) trail.children.forEach((l, i) => { const ln = 2.5 + (i % 2) * 1.5; l.scale.set(ln, 1, 1); l.position.copy(bp).add(V(0, (i - 2) * 0.32, -ln / 2 - 0.9)); l.rotation.set(0, Math.PI / 2, 0); l.material.opacity = 0.8 * (1 - rel / 1.2); }); };
  set(0, {});
  root.userData = { kind: 'slingHill', skipTone: skip, set, haul, groundY, ball, pouch, update: () => {},
    marks: { sling: V(0, SY, 0), ball: REST.clone(), town: V(0, hY(0, 40), 40) }, cams: { wide: { p: V(9, SY + 3, 9), l: V(0, SY + 3, -3) } } };
  return root; }

// a green surgical drape over a patient's legs (a soft box with hanging folds), origin at the floor under its centre
export function drape(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'drape'; const k = makeKit(T, g), w = o.w ?? 0.8, d = o.d ?? 1.1, y = o.y ?? 1.02;
  k.box(w, 0.2, d, M.drape, 0, y, 0, { r: 0.09 }); for (const sd of [-1, 1]) k.box(0.04, 0.4, d, M.drapeD, sd * (w / 2 + 0.01), y - 0.2, 0, { r: 0.02 }); k.box(w, 0.4, 0.04, M.drapeD, 0, y - 0.2, d / 2 + 0.01, { r: 0.02 }); noCheck(g); return g; }
// a length of thick cream rope with a frayed end at +x (origin at the frayed end), for snapped-rope shots
export function frayedRope(T, o = {}) { const g = new T.Group(); g.name = 'frayedRope'; const len = o.len ?? 1.2, R = o.r ?? 0.05;
  const m = new T.MeshStandardMaterial({ color: '#efe4c8', roughness: 0.6 }), fm = new T.MeshStandardMaterial({ color: '#f6eedc', roughness: 0.7 });
  const c = new T.Mesh(new T.CylinderGeometry(R, R, len, 14), m); c.rotation.z = Math.PI / 2; c.position.x = -len / 2; c.castShadow = true; g.add(c);
  for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.TorusGeometry(R * 1.02, R * 0.18, 5, 16), new T.MeshStandardMaterial({ color: '#c8b890', roughness: 0.7 })); b.rotation.y = Math.PI / 2; b.position.x = -0.12 - i * len / 4.5; g.add(b); }
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, f = new T.Mesh(new T.ConeGeometry(0.014, 0.16 + (i % 3) * 0.06, 5), fm); f.rotation.z = -Math.PI / 2 + Math.cos(a) * 0.6; f.rotation.x = Math.sin(a) * 0.6; f.position.set(0.07, Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); g.add(f); }
  noCheck(g); return g; }
