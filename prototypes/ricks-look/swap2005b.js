// swap2005b.js: second-half sets and props for ep 076 "He traded one red paperclip for a house" (agent B, beats 6-11).
// Studio-finish sets: every set's userData carries kind, classes + mirror for studio.js wrap, marks, update(t). 1 unit = 1 m, y up,
// floor y = 0, the camera side is +z, people face +z. Every setter is a pure function of its arguments (frames render out of order):
// call ud.state({...}) EVERY frame from the act (ud.state({}) puts everything back to the plain town).
// NO real logos: the cafe is the invented "PAPERCLIP CAFE", the shops are plain words (HARDWARE, DINER ...), the bus and van are unbranded.
//
//   import * as SB from '../../prototypes/ricks-look/swap2005b.js';
// ---- LIGHT (Object.assign(X.LOOK, SB.looks(THREE, X.LOOK)) before the page's makeEnv) ----
//   prairie (a huge bright summer sky, hard sun from front-left), today (a warmer, later afternoon for the cafe and the close),
//   yard05 (the schoolyard: bright noon).
// ---- SETS (Groups for X.addSet) ----
//   SB.town(T, A)   one prairie set holding four places, far enough apart that each frame shows only its own:
//     HOUSE (origin): THE HOUSE, a yellow bungalow (front wall z -4.5, porch deck top y 0.51 from z -4.5 to -2.7, steps to z -2.1), a lawn,
//       a picket fence along z 1.6 with a gate (|x| < 0.8), the GIANT RED PAPERCLIP on a plinth (marks.clip), a street along x at z 2.4..8,
//       wheat behind the house. marks: mayor, kyle (the key ceremony), porch (Kyle on the porch), crowd [6] (cheering townsfolk), gate,
//       tables [3] (cafe tables; seats [6] = { p, ry } chair fronts), bus (parked coach for the visitors), visL [2] / visR [2] (visitor
//       walk starts and ends), door. state({ party 0..1 (bunting + WELCOME HOME banner), q 0..1 (the "?" pops over the roof), cafe 0..1
//       (PAPERCLIP CAFE sign, tables, chalkboard), banner false (hide WELCOME HOME), sign 0..1 (the cafe sign swings in), qAt [x,y,z] (where the "?" floats), busHouse (the parked coach), t }).
//     STREET (x 60): main street: false-front shops along z -7 (HARDWARE, DINER, POST OFFICE, GROCERY, BARBER), sidewalk, road along x at
//       z -3.5..3.5, lamp posts, power poles, bunting over the street, the GRAIN ELEVATOR (x 86, z -16) and the railway, a billboard with a
//       world map (marks.board) whose arrows draw in from around the world, a van (state.van = x) and a coach bus (state.bus = x along
//       the road, z 1.6). marks: walkers [4] (sidewalk lanes), elevator, board, busStop.
//     LADDER (x -70): THE VALUE LADDER: a giant wooden ladder of 7 shelves (y 0.62 + 0.95 i) in the wheat, one trade item on each
//       (clip, fish pen, doorknob, stove, snowmobile, film role, house), red arrows that draw from shelf to shelf (state.arrows 0..6),
//       a WORTH MORE TO THEM sign (state.worth 0..1).
//       marks: shelf [7] (item centres), foot (in front of the ladder), her / him (the trader and Kyle at the foot).
//   SB.school(T, A)  a schoolyard: grass, a brick school wall with windows (z -6), a picnic table (marks.table, bench top y 0.45 at
//       z +-0.62), a tree, a fence, and the CORNER CAFE shopfront at x 7.5 (door marks.cafe). marks: kid (by the table), swap [2]
//       (where the swappers stand), owner (in the cafe doorway).
// ---- PROPS ----
//   SB.clip(T, len) a red paperclip (origin at its centre, long axis +y, flat in xy). SB.bigKey(T) a giant gold key (origin at the bow,
//   shaft along +x, 0.9 m). SB.clapper(T) a film clapperboard "FILM ROLE" (userData.set({ clap 0..1 })). SB.camera(T) a tourist
//   camera. SB.suitcase(T, col). SB.sandwich(T), SB.lunchbox(T), SB.basket(T), SB.cake(T) (the lunches, smallest to biggest), SB.keyRing(T)
//   (cafe keys), SB.mug(T), SB.pot(T) (coffee pot), SB.qmark(T), SB.heart(T, big) (a flat heart card, 1 x 1).
// ---- PEOPLE (makeSticky specs) ----
//   mayorSpec(), townSpec(i) (6 townsfolk), traderSpec(), visitorSpec(i) (4 tourists), kidSpec(i) (4 kids), ownerSpec() (the cafe owner),
//   newOwnerSpec(), and kyleStandSpec() (only when agent A's Kyle is missing).
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import * as BR from './blueridge.js';

const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INKC = '#17121c', RED = '#d8231c', GOLD = '#e2b13c';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.7, ...o.m });
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
const C = new WeakMap(), cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
// a sign board texture: text on a colour with an ink border
const signTex = (T, txt, { w = 1024, h = 256, bg = '#f4ead2', fg = INKC, px = 150, border = '#17121c', bw = 14, sub = null } = {}) => canvasTex(T, w, h, (x) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); const r = K.rng(txt.length); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; x.fillRect(r() * w, r() * h, 3 + r() * 9, 1 + r() * 2); }
  if (border) { x.strokeStyle = border; x.lineWidth = bw; x.strokeRect(bw / 2, bw / 2, w - bw, h - bw); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(px); let s = px; while (x.measureText(txt).width > w * 0.9 && s > 20) { s -= 4; x.font = font(s); }
  x.fillText(txt, w / 2, sub ? h * 0.42 : h / 2 + px * 0.04); if (sub) { x.font = font(px * 0.38); x.fillText(sub, w / 2, h * 0.8); } });

// ================================================================ LIGHT ==================================================
export function looks(T, LOOK) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize(), day = LOOK.day || {}, out = {};
  const strip = (q) => { const { key, ...r } = q; void key; return r; };
  const cast = { tint: [1.0, 0.95, 0.86], amb: '#a49cc4', rim: '#fff0c8', lit: [1.52, 1.38, 1.14], shade: [0.58, 0.52, 0.72], side: 0.26, form: 0.92 };
  out.prairie = { ...strip(day), base: 'day', sky: ['#2a66cc', '#5f9ce8', '#cfe2f2', '#fff8e4'], fog: ['#d6e0e6', 120, 900], exp: 0.93, dir: vn(0.55, 0.62, 0.56), sun: [3.6, 3.2, 2.5],
    amb: [[0.52, 0.60, 0.80], [0.32, 0.30, 0.22]], haze: 0, cast, clouds: 'day', dust: 0.25, mist: '#ffffff' };
  out.today = { ...strip(day), base: 'day', sky: ['#3f6cc0', '#86a8dc', '#f0dcc0', '#ffe8b8'], fog: ['#e6d8c4', 110, 800], exp: 0.95, dir: vn(0.7, 0.45, 0.55), sun: [3.9, 3.0, 2.1],
    amb: [[0.50, 0.52, 0.72], [0.34, 0.28, 0.22]], haze: 0, cast: { ...cast, tint: [1.0, 0.92, 0.80], rim: '#ffe0a8', lit: [1.56, 1.30, 1.02] }, clouds: 'golden', dust: 0.35, mist: '#ffeed8' };
  out.yard05 = { ...strip(day), base: 'day', sky: ['#2f6fd0', '#6fa8ec', '#d4e6f4', '#ffffff'], fog: ['#cfdcea', 70, 500], exp: 0.92, dir: vn(-0.5, 0.75, 0.5), sun: [3.5, 3.2, 2.6],
    amb: [[0.52, 0.60, 0.80], [0.32, 0.30, 0.24]], haze: 0, cast, clouds: 'day', dust: 0.0, mist: '#ffffff' };
  return out; }

// ================================================================ PEOPLE ==================================================
const shoe = '#2a1a14';
export const mayorSpec = () => ({ bean: true, seed: 7681, hat: 'none', hair: '#c8c0b4', hairStyle: 'side', brows: 'thick', browC: '#8a8278', glasses: true, wide: 1.1,
  costume: { base: '#ffffff', coat: '#24406e', lapels: '#1a2f52', cravat: '#d8231c', buttons: '#e2b13c', sash: '#e2b13c', trousers: '#2a3446', seed: 7681 }, sleeve: '#24406e', legC: '#2a3446', shoe });
const TOWNC = [['#3a8a5a', '#2a3446', 'flatcap', '#5a4632'], ['#e0782a', '#4a3a2a', 'none', '#2a1a14'], ['#7a4aa8', '#2e3a5a', 'none', '#c8944a'], ['#c83a3a', '#3a4a3a', 'beanie', '#4a2e1a'], ['#2f8ad8', '#4a3a30', 'straw', '#8a5a2a'], ['#f0c43a', '#3a3a48', 'none', '#6a3a1e']];
export const townSpec = (i = 0) => { const [b, tr, hat, hair] = TOWNC[i % 6]; return { bean: true, seed: 7690 + i, hat, hatC: ['#5a4632', '#2a3446', '#d8c07a'][i % 3], hair, hairStyle: i % 2 ? 'bob' : 'side', brows: i % 3 ? 'thick' : undefined, tache: i === 0, tacheC: '#5a4632', glasses: i === 4,
  costume: { base: b, ...(i % 3 === 0 ? { vest: '#2a3446' } : i % 3 === 1 ? { stripes: 'rgba(255,255,255,.35)', stripeN: 7 } : { collar: '#ffffff' }), trousers: tr, seed: 7690 + i }, sleeve: b, legC: tr, shoe }; };
export const traderSpec = () => ({ bean: true, seed: 7701, hat: 'none', hair: '#8a3a22', hairStyle: 'bob', costume: { base: '#2fb0a0', patch: '#ffd23a', trousers: '#3a3a58', seed: 7701 }, sleeve: '#2fb0a0', legC: '#3a3a58', shoe: '#e0453a' });
const VISC = [['#ff8a3a', '#2a5aa8', 'straw'], ['#e8e8f0', '#3a3a3a', 'flatcap'], ['#e04a8a', '#2a2a40', 'none'], ['#f2c64a', '#5a4a3a', 'straw']];
export const visitorSpec = (i = 0) => { const [b, tr, hat] = VISC[i % 4]; return { bean: true, seed: 7710 + i, hat, hatC: ['#e8d08a', '#3a4a6a', '#000', '#f4f1ea'][i % 4], hair: ['#2a1a14', '#d8b878', '#1a1214', '#8a4a2a'][i % 4], hairStyle: i % 2 ? 'side' : 'bob', glasses: i === 1,
  costume: { base: b, ...(i % 2 ? { stripes: 'rgba(23,18,28,.25)', stripeN: 5 } : { patch: '#ffffff' }), trousers: tr, seed: 7710 + i }, sleeve: b, legC: tr, shoe }; };
const KIDC = [['#e0453a', '#3a6ab8', '#c8742a'], ['#3ab8e8', '#4a3a2a', '#2a1a14'], ['#ffd23a', '#2a4a8a', '#5a3418'], ['#8a5ad8', '#3a3a3a', '#1a1214']];
export const kidSpec = (i = 0) => { const [b, tr, hair] = KIDC[i % 4]; return { bean: true, seed: 7720 + i, hat: i === 2 ? 'beanie' : 'none', hatC: '#e0453a', hair, hairStyle: i % 2 ? 'bob' : 'bowl', R: 0.25, top: 0.98, hip: 0.5,
  costume: { base: b, ...(i % 2 ? { stripes: '#ffffff', stripeN: 6 } : { patch: '#ffffff' }), trousers: tr, seed: 7720 + i }, sleeve: b, legC: '#e8c8b0', shoe: ['#e0453a', '#f4f1ea', '#3a3a48', '#2f8ad8'][i % 4] }; };
export const ownerSpec = () => ({ bean: true, seed: 7731, hat: 'none', hair: '#3a2416', hairStyle: 'side', tache: true, tacheC: '#3a2416', brows: 'thick', wide: 1.08, costume: { base: '#f4f1ea', apron: '#2a6a4a', trousers: '#3a3a48', seed: 7731 }, sleeve: '#f4f1ea', legC: '#3a3a48', shoe });
export const newOwnerSpec = () => ({ bean: true, seed: 7732, hat: 'none', hair: '#d8b070', hairStyle: 'bob', costume: { base: '#e8604a', apron: '#f4f1ea', trousers: '#3a3a58', seed: 7732 }, sleeve: '#e8604a', legC: '#3a3a58', shoe: '#2a2a32' });
export const kyleStandSpec = () => ({ bean: true, seed: 7601, hat: 'none', hair: '#6a4428', hairStyle: 'side', costume: { base: '#2f6fb8', patch: '#ffffff', trousers: '#3a4458', seed: 7601 }, sleeve: '#2f6fb8', legC: '#3a4458', shoe: '#f4f1ea' });

// ================================================================ PROPS ===================================================
// paperclip centre line (2D, x across, y along), wire radius r; len = overall length
function clipPts(len) { const s = len / 1.0, P = [], arc = (cx, cy, r, a0, a1, n = 14) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  const line = (x0, y0, x1, y1, n = 6) => { for (let i = 1; i < n; i++) P.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); };
  P.push([-0.075, -0.1]); line(-0.075, -0.1, -0.075, 0.33); arc(0, 0.33, 0.075, PI, 0); line(0.075, 0.33, 0.075, -0.34); arc(-0.025, -0.34, 0.1, 0, -PI); line(-0.125, -0.34, -0.125, 0.4); arc(0, 0.4, 0.125, PI, 0); line(0.125, 0.4, 0.125, -0.05);
  P.push([0.125, -0.05]); return P.map(([x, y]) => [x * s, y * s, 0]); }
export function clip(T, len = 0.12, o = {}) { const g = new T.Group(); g.name = 'redclip'; const k = makeKit(T, g), r = o.r ?? len * 0.028;
  k.tube(clipPts(len), r, o.mat || std(T, RED, { roughness: 0.32, metalness: 0.25 }), { segs: 220, radial: 10 }); return noChk(g); }
export function bigKey(T) { const g = new T.Group(); g.name = 'bigKey'; const k = makeKit(T, g), gold = std(T, GOLD, { roughness: 0.3, metalness: 0.75 });
  const ring = new T.Mesh(new T.TorusGeometry(0.13, 0.035, 12, 32), gold); ring.castShadow = true; g.add(ring); k.cyl(0.03, 0.03, 0.72, gold, 0.48, 0, 0, { rot: [0, 0, PI / 2], seg: 14 });
  k.box(0.07, 0.15, 0.05, gold, 0.74, -0.07, 0, { r: 0.008 }); k.box(0.06, 0.1, 0.05, gold, 0.62, -0.05, 0, { r: 0.008 }); k.cyl(0.05, 0.05, 0.04, gold, 0.17, 0, 0, { rot: [0, 0, PI / 2], seg: 16 });
  const rb = std(T, RED, { roughness: 0.6, side: T.DoubleSide }); for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(0.06, 0.26), rb); m.position.set(-0.02 + s * 0.03, -0.2, 0.01); m.rotation.z = s * 0.25; g.add(m); }
  g.userData.grip = { l: V3(T, 0.32, 0, 0.04), r: V3(T, 0.5, 0, 0.04) }; return noChk(g); }
export function clapper(T) { const g = new T.Group(); g.name = 'clapper'; const k = makeKit(T, g), blk = std(T, '#1e1c22', { roughness: 0.6 });
  const tx = canvasTex(T, 512, 400, (x, w, h) => { x.fillStyle = '#1e1c22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f1ea'; x.lineWidth = 6; for (const y of [150, 260]) { x.beginPath(); x.moveTo(20, y); x.lineTo(w - 20, y); x.stroke(); } x.beginPath(); x.moveTo(w / 2, 150); x.lineTo(w / 2, h - 20); x.stroke();
    x.fillStyle = '#f4f1ea'; x.textAlign = 'center'; x.font = font(92); x.fillText('FILM ROLE', w / 2, 105); x.font = font(40); x.fillText('SCENE 1', w / 4, 220); x.fillText('TAKE 1', w * 0.75, 220); x.fillText('PART', w / 4, 340); x.fillText('YOURS', w * 0.75, 340); });
  k.box(0.4, 0.31, 0.025, [blk, blk, blk, blk, printed(T, tx), blk], 0, 0.155, 0, { r: 0 });
  const stripes = canvasTex(T, 512, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f4f1ea' : '#1e1c22'; x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 64, 0); x.lineTo(i * 64 + 40, h); x.lineTo(i * 64 - 24, h); x.fill(); } });
  k.box(0.4, 0.05, 0.03, [blk, blk, blk, blk, printed(T, stripes), blk], 0, 0.335, 0, { r: 0 });
  const arm = new T.Group(); arm.position.set(-0.2, 0.36, 0); g.add(arm); const ak = makeKit(T, arm); ak.box(0.4, 0.05, 0.03, [blk, blk, blk, blk, printed(T, stripes), blk], 0.2, 0.025, 0, { r: 0 });
  g.userData.set = ({ clap = 0 } = {}) => { arm.rotation.z = 0.5 * (1 - clamp(clap)); }; g.userData.set({});
  g.userData.grip = { l: V3(T, -0.19, 0.12, 0.02), r: V3(T, 0.19, 0.12, 0.02) }; return noChk(g); }
export function camera(T) { const g = new T.Group(); g.name = 'touristCam'; const k = makeKit(T, g), blk = std(T, '#2a2a30', { roughness: 0.4 }), sil = std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.6 }), gl = std(T, '#4a6a9a', { roughness: 0.05 });
  k.box(0.16, 0.1, 0.06, blk, 0, 0, 0, { r: 0.012 }); k.box(0.16, 0.025, 0.062, sil, 0, 0.04, 0, { r: 0.006 }); k.cyl(0.035, 0.038, 0.06, sil, 0.02, 0, 0.05, { rot: [PI / 2, 0, 0], seg: 18 }); k.cyl(0.026, 0.026, 0.01, gl, 0.02, 0, 0.082, { rot: [PI / 2, 0, 0], seg: 18 });
  k.box(0.03, 0.02, 0.02, std(T, '#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 }), -0.05, 0.055, 0.02, { r: 0.004 }); return noChk(g); }
export function suitcase(T, col = '#3a8ad8') { const g = new T.Group(); g.name = 'suitcase'; const k = makeKit(T, g), m = std(T, col, { roughness: 0.45 }), d = std(T, '#2a2a30', { roughness: 0.5 });
  k.box(0.46, 0.34, 0.16, m, 0, -0.24, 0, { r: 0.03 }); for (const s of [-1, 1]) k.box(0.02, 0.34, 0.17, d, s * 0.12, -0.24, 0, { r: 0.004 }); k.tube([[-0.07, -0.07, 0], [-0.06, -0.01, 0], [0.06, -0.01, 0], [0.07, -0.07, 0]], 0.012, d, { segs: 12 });
  const st = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.fillStyle = '#d8231c'; x.font = font(36); x.textAlign = 'center'; x.fillText('TRIP', 64, 76); });
  k.mesh(new T.CircleGeometry(0.06, 20), std(T, '#ffffff', { map: st }), 0.12, -0.2, 0.082, { ink: 'none' }); return noChk(g); }   // origin at the handle (hang it from a hand)
export function sandwich(T) { const g = new T.Group(); g.name = 'sandwich05'; const k = makeKit(T, g), br = std(T, '#f0d6a0', { roughness: 0.9 }), cr = std(T, '#b8783a', { roughness: 0.9 }), le = std(T, '#6ab83a'), ch = std(T, '#f2b830'), ham = std(T, '#e88a8a');
  const tri = (y, m, h = 0.025) => { const s = new T.Shape(); s.moveTo(-0.07, -0.06); s.lineTo(0.07, -0.06); s.lineTo(-0.07, 0.07); s.closePath(); k.ext(s, h, m, 0, y, 0, { rot: [PI / 2, 0, 0], bevel: 0.004 }); };
  tri(0, br); tri(0.02, le, 0.008); tri(0.028, ham, 0.01); tri(0.036, ch, 0.006); tri(0.054, br); void cr; return noChk(g); }
export function lunchbox(T) { const g = new T.Group(); g.name = 'lunchbox'; const k = makeKit(T, g), m = std(T, '#e0453a', { roughness: 0.35, metalness: 0.3 }), y = std(T, '#ffd23a', { roughness: 0.4 });
  k.box(0.3, 0.2, 0.12, m, 0, 0.1, 0, { r: 0.02 }); k.box(0.31, 0.03, 0.125, y, 0, 0.16, 0, { r: 0.008 }); k.tube([[-0.06, 0.2, 0], [-0.05, 0.26, 0], [0.05, 0.26, 0], [0.06, 0.2, 0]], 0.01, std(T, '#2a2a30'), { segs: 12 });
  const st = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0453a'; x.font = font(64); x.textAlign = 'center'; x.fillText('LUNCH', w / 2, 86); });
  k.mesh(new T.PlaneGeometry(0.22, 0.09), std(T, '#ffffff', { map: st }), 0, 0.09, 0.062, { ink: 'none' }); return noChk(g); }
export function basket(T) { const g = new T.Group(); g.name = 'picnicBasket'; const k = makeKit(T, g), w = std(T, '#c8904a', { roughness: 0.9 }), wd = std(T, '#9a6430'), cl = canvasTex(T, 128, 128, (x) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e0453a' : '#f4f1ea'; x.fillRect(i * 16, j * 16, 16, 16); } });
  k.box(0.5, 0.28, 0.32, w, 0, 0.14, 0, { r: 0.03 }); for (let i = 0; i < 5; i++) k.box(0.51, 0.02, 0.33, wd, 0, 0.04 + i * 0.055, 0, { r: 0.006 }); k.box(0.52, 0.04, 0.34, wd, 0, 0.29, 0, { r: 0.01 });
  k.tube([[-0.2, 0.3, 0], [-0.15, 0.48, 0], [0.15, 0.48, 0], [0.2, 0.3, 0]], 0.018, wd, { segs: 16 }); const c = new T.Mesh(new T.PlaneGeometry(0.3, 0.2), std(T, '#ffffff', { map: cl, side: T.DoubleSide })); c.position.set(0.12, 0.33, 0.1); c.rotation.set(-0.9, 0.3, 0.2); g.add(c);
  k.sph(0.05, std(T, '#d8231c', { roughness: 0.4 }), -0.1, 0.33, 0.05); k.sph(0.045, std(T, '#7ab83a', { roughness: 0.4 }), -0.02, 0.33, -0.06); k.box(0.24, 0.05, 0.05, std(T, '#e8c080'), 0.0, 0.33, 0.07, { r: 0.02, rot: [0, 0.4, 0] }); return noChk(g); }
export function cake(T) { const g = new T.Group(); g.name = 'bigCake'; const k = makeKit(T, g), sp = std(T, '#f0d6a0'), ic = std(T, '#f8b0c8', { roughness: 0.5 }), wh = std(T, '#fbf6ee', { roughness: 0.5 }), cand = std(T, '#3ab8e8');
  k.cyl(0.3, 0.3, 0.02, std(T, '#e8e8ee', { roughness: 0.3, metalness: 0.4 }), 0, 0.01, 0, { seg: 32 }); k.cyl(0.25, 0.25, 0.16, ic, 0, 0.1, 0, { seg: 32 }); k.cyl(0.18, 0.18, 0.14, wh, 0, 0.25, 0, { seg: 32 }); k.cyl(0.11, 0.11, 0.12, ic, 0, 0.38, 0, { seg: 28 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.sph(0.025, std(T, '#d8231c', { roughness: 0.3 }), Math.cos(a) * 0.23, 0.19, Math.sin(a) * 0.23); }
  k.cyl(0.012, 0.012, 0.1, cand, 0, 0.49, 0, { seg: 8 }); const fl = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), basic(T, '#ffc83a')); fl.scale.y = 1.7; fl.position.y = 0.56; g.add(ghost(fl)); g.userData.flame = fl; return noChk(g); }
export function keyRing(T) { const g = new T.Group(); g.name = 'cafeKeys'; const k = makeKit(T, g), gold = std(T, GOLD, { roughness: 0.3, metalness: 0.75 }), sil = std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.7 });
  const ring = new T.Mesh(new T.TorusGeometry(0.06, 0.012, 8, 24), sil); g.add(ring); [[gold, -0.5], [sil, 0.1], [gold, 0.6]].forEach(([m, a], i) => { const kg = k.group(Math.sin(a) * 0.06, -Math.cos(a) * 0.06, 0.005 * i, 0); kg.rotation.z = a; const kk = makeKit(T, kg);
    kk.cyl(0.03, 0.03, 0.015, m, 0, -0.05, 0, { rot: [PI / 2, 0, 0], seg: 14 }); kk.box(0.018, 0.13, 0.01, m, 0, -0.14, 0, { r: 0.003 }); kk.box(0.03, 0.02, 0.01, m, 0.015, -0.18, 0, { r: 0.003 }); });
  const tg = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 8; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = INKC; x.font = font(60); x.textAlign = 'center'; x.fillText('CAFE', w / 2, 86); });
  k.mesh(new T.PlaneGeometry(0.16, 0.08), std(T, '#ffffff', { map: tg, side: T.DoubleSide }), 0.07, -0.12, 0.01, { ink: 'none', rot: [0, 0, 0.3] }); return noChk(g); }
export function mug(T) { const g = new T.Group(); g.name = 'mug'; const k = makeKit(T, g), m = std(T, '#f4f1ea', { roughness: 0.3 }); k.cyl(0.04, 0.036, 0.09, m, 0, 0.045, 0, { seg: 18 }); k.cyl(0.035, 0.035, 0.005, std(T, '#4a2a18', { roughness: 0.2 }), 0, 0.085, 0, { seg: 18 });
  const h = new T.Mesh(new T.TorusGeometry(0.025, 0.007, 6, 14, PI), m); h.position.set(0.04, 0.05, 0); h.rotation.z = -PI / 2; g.add(h); return noChk(g); }
export function pot(T) { const g = new T.Group(); g.name = 'coffeePot'; const k = makeKit(T, g), gl = std(T, '#3a2418', { roughness: 0.1 }), blk = std(T, '#1e1c22', { roughness: 0.4 });
  k.lathe([[0, 0], [0.07, 0], [0.08, 0.05], [0.075, 0.12], [0.05, 0.16], [0.055, 0.2], [0, 0.2]], gl, 0, 0, 0, { seg: 20 }); k.box(0.03, 0.12, 0.03, blk, -0.1, 0.11, 0, { r: 0.01 }); k.box(0.06, 0.02, 0.03, blk, -0.075, 0.17, 0, { r: 0.006 }); k.box(0.06, 0.02, 0.03, blk, -0.075, 0.05, 0, { r: 0.006 });
  k.cyl(0.057, 0.057, 0.03, blk, 0, 0.205, 0, { seg: 18 }); g.userData.spout = V3(T, 0.08, 0.17, 0); return noChk(g); }
export function qmark(T) { const g = new T.Group(); g.name = 'qmark'; const tx = canvasTex(T, 512, 512, (x, w, h) => { x.font = font(470); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 46; x.strokeStyle = INKC; x.strokeText('?', w / 2, h / 2 + 20); x.fillStyle = '#ffd23a'; x.fillText('?', w / 2, h / 2 + 20); });
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), basic(T, '#ffffff', { map: tx, transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(ghost(m)); return g; }

// ================================================================ land pieces ==============================================
// wheat: clumps of 3 stalks with heads, instanced; returns update(t, wind)
const wheatGeo = (T) => cache(T, 'wheatG', () => { const L = [], r = K.rng(9);
  const paint = (g, a, b) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), A = new T.Color(a), B = new T.Color(b); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; for (let i = 0; i < n; i++) { const k = (g.attributes.position.getY(i) - y0) / (y1 - y0 + 1e-6), q = A.clone().lerp(B, k); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  for (let i = 0; i < 3; i++) { const h = 0.78 + r() * 0.22, x = (r() - 0.5) * 0.12, z = (r() - 0.5) * 0.12, lean = (r() - 0.5) * 0.16;
    const s = new T.CylinderGeometry(0.006, 0.009, h, 3, 1).translate(0, h / 2, 0); s.rotateZ(lean); s.translate(x, 0, z); L.push(paint(s.toNonIndexed(), '#8a7a3a', '#d8b860'));
    const hd = new T.SphereGeometry(1, 5, 4); hd.scale(0.024, 0.085, 0.024); hd.translate(x - Math.sin(lean) * h, h * Math.cos(lean) + 0.05, z); L.push(paint(hd.toNonIndexed(), '#d8a840', '#f2d47a')); }
  for (const g of L) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
  const g = mergeG(T, L); g.computeVertexNormals(); return g; });
function mergeG(T, L) { let n = 0; for (const g of L) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
  for (const g of L) { P.set(g.attributes.position.array, o * 3); if (g.attributes.normal) N.set(g.attributes.normal.array, o * 3); Cc.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(Cc, 3)); return g; }
export function wheat(T, root, n, at, seed = 3) { const r = K.rng(seed), I = new T.InstancedMesh(wheatGeo(T), cache(T, 'wheatM', () => std(T, '#ffffff', { vertexColors: true, roughness: 0.9, side: T.DoubleSide })), n), L = [], c = new T.Color(); let i = 0, guard = 0;
  while (i < n && guard++ < n * 20) { const p = at(r); if (!p) continue; L.push([...p, 0.8 + r() * 0.45, r() * 6.28]); I.setColorAt(i, c.setScalar(0.86 + r() * 0.2)); i++; }
  I.count = L.length; I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; Object.assign(I.userData, { noInk: true, noCheck: true, noFit: true, noContact: true }); root.add(I);
  const M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3();
  const upd = (t, wind = 1) => { L.forEach(([x, y, z, s, a], j) => { const w = wind * (0.11 * Math.sin(t * 1.9 - x * 0.22 + z * 0.13) + 0.05 * Math.sin(t * 4.3 + a * 3)); E.set(w * 0.5, a, -0.06 * wind + w); M.compose(P.set(x, y, z), Q.setFromEuler(E), S.set(s, s * (0.9 + 0.2 * Math.sin(a * 7)), s)); I.setMatrixAt(j, M); }); I.instanceMatrix.needsUpdate = true; };
  upd(0); return upd; }
// pennant bunting along a sagging line from a to b ([x,y,z]); returns update(t)
function bunting(T, root, a, b, n, sag = 0.4, cols = ['#d8231c', '#ffd23a', '#2f8ad8', '#ffffff', '#3ab85a']) { const F = [], L = [], line = std(T, '#f4f0e6');
  for (let i = 0; i <= 16; i++) { const k = i / 16; L.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k) - sag * 4 * k * (1 - k), lerp(a[2], b[2], k)]); }
  const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(L.map(p => new T.Vector3(...p))), 24, 0.008, 4), line); mark(tb, { noCheck: true, noContact: true }); tb.userData.noInk = true; root.add(tb);
  const sh = new T.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(0.13, 0); sh.lineTo(0, -0.3); sh.closePath(); const geo = new T.ShapeGeometry(sh);
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, m = new T.Mesh(geo, cache(T, 'bunt' + cols[i % cols.length], () => std(T, cols[i % cols.length], { side: T.DoubleSide, roughness: 0.85 }))); m.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k) - sag * 4 * k * (1 - k), lerp(a[2], b[2], k)); m.rotation.y = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); m.castShadow = true; mark(m, { noCheck: true, noContact: true }); root.add(m); F.push([m, i]); }
  const grp = { all: [tb, ...F.map(f => f[0])] }; grp.update = (t, on = 1) => { for (const o of grp.all) o.visible = on > 0.01; F.forEach(([m, i]) => { m.rotation.x = 0.35 * Math.sin(t * 3.1 + i * 0.9) + 0.12; m.scale.setScalar(on); }); }; return grp; }
// a simple broadleaf tree (trunk + lumpy crown), returns the crown group for swaying
function tree(T, k, x, z, s = 1, seed = 1) { const r = K.rng(seed), bark = cache(T, 'bark', () => std(T, '#6a4a30', { roughness: 0.95 })), lf = ['#4f8a3a', '#62a046', '#3f7834'].map(c => cache(T, 'leaf' + c, () => std(T, c, { roughness: 0.9 })));
  k.cyl(0.14 * s, 0.22 * s, 3.2 * s, bark, x, 1.6 * s, z, { seg: 10 }); const cr = k.group(x, 3.2 * s, z, 0); const ck = makeKit(T, cr);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 1.1 * s; ck.sph((0.9 + r() * 0.6) * s, lf[i % 3], Math.cos(a) * d, (0.3 + r() * 1.3) * s, Math.sin(a) * d, { seg: 10, seg2: 8 }); } noChk(cr); return cr; }

// ================================================================ THE TOWN =================================================
export async function town(T, A, SW = null) { const g = new T.Group(); g.name = 'town05'; const k = makeKit(T, g), ud0 = { wheat: [], trees: [] };
  // materials
  const asph = std(T, '#5a5a60', { roughness: 0.92 }), conc = std(T, '#bdb6aa', { roughness: 0.9 }), curb = std(T, '#a8a298'), white = std(T, '#fbf6ea', { roughness: 0.6 }), sid = std(T, '#f2c64a', { roughness: 0.7 }), sidD = std(T, '#d8a830'),
    roof = std(T, '#6a3a30', { roughness: 0.85 }), stone = std(T, '#9a9088'), deck = std(T, '#a8784a', { roughness: 0.7 }), glass = std(T, '#6f8fae', { roughness: 0.06 }), door = std(T, '#2f6a8a', { roughness: 0.5 }), wood = std(T, '#8a5a34'), woodD = std(T, '#5e3c22'),
    iron = std(T, '#3a3a42', { roughness: 0.45, metalness: 0.5 }), elevR = std(T, '#b5402c', { roughness: 0.85 }), elevD = std(T, '#8a2e22'), rail = std(T, '#6a6a70', { roughness: 0.4, metalness: 0.6 }), redG = std(T, RED, { roughness: 0.3, metalness: 0.25 });
  // ground: one huge stubble-gold prairie, a green lawn by the house, a green verge by the street
  const big = BR.land(T, g, { w: 900, d: 700, seg: 40, rep: 110, base: '#b89a4a', dirt: 0.25, z: -150 }); big.position.x = -20;
  const lawn = BR.land(T, g, { w: 34, d: 16, seg: 16, rep: 8, base: '#7aa04a', dirt: 0.1, z: -4 }); lawn.position.y = 0.012;
  const verge = BR.land(T, g, { w: 120, d: 26, seg: 16, rep: 24, base: '#86a04e', dirt: 0.2, z: -6 }); verge.position.set(60, 0.012, 0);
  // ---------------------------------------------------------------- HOUSE (origin) -----------------------------------------
  const HZ = -4.5, HW = 9, HD = 7, FY = 0.45, WH = 2.75;
  k.box(HW + 0.2, FY, HD + 0.2, stone, 0, FY / 2, HZ - HD / 2, { r: 0.01 });
  for (let i = 0; i < 14; i++) k.box(HW, 0.2, HD, i % 2 ? sid : sid, 0, FY + 0.1 + i * 0.19, HZ - HD / 2, { r: 0.012 }).rotation.x = 0.004;
  for (const s of [-1, 1]) k.box(0.18, WH, 0.18, white, s * (HW / 2 - 0.02), FY + WH / 2, HZ + 0.02, { r: 0.01 });
  { const s = new T.Shape(); s.moveTo(-HD / 2 - 0.5, 0); s.lineTo(0, 2.1); s.lineTo(HD / 2 + 0.5, 0); s.lineTo(HD / 2 + 0.3, -0.18); s.lineTo(0, 1.85); s.lineTo(-HD / 2 - 0.3, -0.18); s.closePath(); k.ext(s, HW + 0.8, roof, 0, FY + WH, HZ - HD / 2, { rot: [0, PI / 2, 0] });
    for (let i = 0; i < 10; i++) for (const sg of [-1, 1]) k.box(HW + 0.8, 0.05, 0.42, roof, 0, FY + WH + 0.05 + i * 0.205, HZ - HD / 2 + sg * (HD / 2 + 0.35 - i * 0.4), { rot: [sg * 0.52, 0, 0], r: 0.008, cast: i === 0 });
    k.box(0.7, 1.6, 0.7, std(T, '#9a4a3a'), 2.4, FY + WH + 1.6, HZ - HD / 2 - 1.2, { r: 0.01 }); }   // chimney
  // gable end facing the street (a white triangle with a round vent) — the roof ridge runs along z, so the front is a gable
  { const s = new T.Shape(); s.moveTo(-HW / 2, 0); s.lineTo(0, 2.0); s.lineTo(HW / 2, 0); s.closePath(); }
  const win = (x, y, w, h) => { k.box(w, h, 0.06, glass, x, y, HZ + 0.03, { r: 0 }); for (const [a, b, c, d] of [[w + 0.22, 0.12, 0, h / 2], [w + 0.28, 0.14, 0, -h / 2 - 0.02], [0.11, h, -w / 2, 0], [0.11, h, w / 2, 0], [0.05, h, 0, 0], [w, 0.05, 0, 0]]) k.box(a, b, 0.1, white, x + c, y + d, HZ + 0.07);
    for (const s of [-1, 1]) { k.box(0.38, h + 0.08, 0.05, door, x + s * (w / 2 + 0.28), y, HZ + 0.06); for (let i = 0; i < 8; i++) k.box(0.32, 0.035, 0.04, door, x + s * (w / 2 + 0.28), y - h / 2 + 0.1 + i * h / 8, HZ + 0.1, { rot: [0.5, 0, 0], cast: false }); }
    k.box(w + 0.1, 0.18, 0.22, std(T, '#e0453a'), x, y - h / 2 - 0.16, HZ + 0.16, { r: 0.01 }); for (let i = 0; i < 6; i++) k.sph(0.07, std(T, ['#ffd23a', '#f08ab0', '#ffffff'][i % 3]), x - w / 2 + 0.1 + i * (w - 0.2) / 5, y - h / 2 - 0.02, HZ + 0.18); };
  win(-2.8, FY + 1.45, 1.3, 1.25); win(2.8, FY + 1.45, 1.3, 1.25);
  k.box(1.0, 2.1, 0.08, door, 0, FY + 0.06 + 1.05, HZ + 0.04); k.box(1.24, 0.14, 0.12, white, 0, FY + 2.22, HZ + 0.08); for (const s of [-1, 1]) k.box(0.12, 2.2, 0.12, white, s * 0.57, FY + 1.1, HZ + 0.08); k.sph(0.045, std(T, GOLD, { metalness: 0.7, roughness: 0.3 }), 0.36, FY + 1.1, HZ + 0.12);
  // the porch: deck top y 0.51, z -4.5 .. -2.7, steps down to z -2.1; posts, rail, a sloping porch roof
  const PZ0 = HZ, PZ1 = HZ + 1.8, PY = 0.51; k.box(4.6, 0.12, 1.8, deck, 0, PY - 0.06, (PZ0 + PZ1) / 2, { r: 0.01 }); k.box(4.6, PY - 0.12, 0.08, white, 0, (PY - 0.12) / 2, PZ1 - 0.04, { r: 0 });
  for (let i = 0; i < 3; i++) k.box(1.6, 0.17 * (i + 1) - 0.02, 0.3, deck, 0, (0.17 * (i + 1)) / 2 - 0.01, PZ1 + 0.6 - i * 0.3, { r: 0.008 });
  for (const s of [-1, 1]) { for (const x of [0.9, 2.2]) k.box(0.13, 2.25, 0.13, white, s * x, PY + 1.12, PZ1 - 0.1, { r: 0.01 }); k.box(1.3, 0.07, 0.07, white, s * 1.55, PY + 0.85, PZ1 - 0.1); for (let i = 0; i < 9; i++) k.box(0.04, 0.8, 0.04, white, s * (1.0 + i * 0.13), PY + 0.42, PZ1 - 0.1, { cast: false }); }
  k.box(5.0, 0.1, 2.1, roof, 0, PY + 2.34, (PZ0 + PZ1) / 2 + 0.1, { rot: [0.16, 0, 0], r: 0.01 }); k.box(5.0, 0.16, 0.08, white, 0, PY + 2.2, PZ1 + 0.06, { r: 0.008 });
  // a rocking chair and a pot plant on the porch
  k.box(0.5, 0.06, 0.5, wood, -1.6, PY + 0.45, PZ0 + 0.7, { r: 0.01 }); k.box(0.5, 0.6, 0.06, wood, -1.6, PY + 0.75, PZ0 + 0.47, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.05, 0.45, 0.05, woodD, -1.6 + s * 0.2, PY + 0.22, PZ0 + 0.7);
  k.cyl(0.18, 0.14, 0.32, std(T, '#c86a3a'), 1.7, PY + 0.16, PZ0 + 0.5, { seg: 14 }); for (let i = 0; i < 6; i++) k.sph(0.14, std(T, '#4f8a3a'), 1.7 + 0.1 * Math.cos(i), PY + 0.42 + 0.05 * (i % 3), PZ0 + 0.5 + 0.1 * Math.sin(i));
  // the path, the picket fence along z 1.6 with a gate gap, the mailbox
  for (let i = 0; i < 6; i++) k.box(0.9 + 0.1 * (i % 2), 0.04, 0.55, std(T, ['#a7a196', '#b3ac9e'][i % 2]), 0.08 * Math.sin(i * 2), 0.03, PZ1 + 1.0 + i * 0.66, { r: 0.01, cast: false });
  { const s = new T.Shape(); s.moveTo(-0.05, 0); s.lineTo(-0.05, 0.78); s.lineTo(0, 0.88); s.lineTo(0.05, 0.78); s.lineTo(0.05, 0); const pk = new T.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }); pk.translate(0, 0, -0.0125);
    const pts = []; for (let x = -9; x <= 9.01; x += 0.26) if (Math.abs(x) > 0.85) pts.push(x); const I = new T.InstancedMesh(pk, white, pts.length), M = new T.Matrix4(); pts.forEach((x, i) => I.setMatrixAt(i, M.makeTranslation(x, 0.04, 1.6))); I.castShadow = I.receiveShadow = true; g.add(I);
    for (const [a, b] of [[-9, -0.85], [0.85, 9]]) for (const y of [0.28, 0.62]) k.box(b - a, 0.07, 0.035, white, (a + b) / 2, y, 1.575, { cast: false }); for (const s of [-1, 1]) k.box(0.12, 1.05, 0.12, white, s * 0.88, 0.52, 1.6, { r: 0.01 }); }
  const mb = await A.loadModel('mailbox_home').catch(() => null); if (mb) { mb.position.set(-4.6, 0, 2.05); g.add(mb); }
  // THE GIANT RED PAPERCLIP on a white plinth (marks.clip)
  const CLX = 3.5, CLZ = -1.2; k.box(1.0, 0.4, 0.6, white, CLX, 0.2, CLZ, { r: 0.03 }); const GC = clip(T, 2.6, { r: 0.065, mat: redG }); GC.position.set(CLX, 0.4 + 1.3 + 0.05, CLZ); GC.rotation.set(0, -0.35, 0.06); GC.traverse(q => { q.userData.noCheck = false; }); g.add(GC);
  const pl = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#f4f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = RED; x.font = font(54); x.textAlign = 'center'; x.fillText('1 RED PAPERCLIP', w / 2, 84); });
  k.mesh(new T.PlaneGeometry(0.86, 0.21), std(T, '#ffffff', { map: pl }), CLX, 0.22, CLZ + 0.305, { ink: 'none' });
  // trees, a house next door (left), the street along x at z 2.4..8 with a far kerb
  ud0.trees.push(tree(T, k, -7.5, -6.5, 1.15, 3), tree(T, k, 7.8, -8.5, 1.0, 5), tree(T, k, 12, 0.5, 0.9, 7));
  k.box(60, 0.04, 5.6, asph, 0, 0.02, 5.2, { r: 0, cast: false, cls: 'silhouette' }); k.box(60, 0.1, 0.8, conc, 0, 0.05, 2.0, { r: 0.01, cast: false }); k.box(60, 0.14, 0.12, curb, 0, 0.07, 2.4, { r: 0.01, cast: false });
  for (let i = 0; i < 12; i++) k.box(1.6, 0.012, 0.12, std(T, '#f2e8b0'), -27 + i * 5, 0.045, 5.2, { r: 0, cast: false });
  { const nx = -16; k.box(8, 3.2, 7, std(T, '#9ac0d8'), nx, 1.6 + 0.3, -8.5, { r: 0.02 }); const s = new T.Shape(); s.moveTo(-4.4, 0); s.lineTo(0, 1.9); s.lineTo(4.4, 0); s.closePath(); k.ext(s, 8.6, std(T, '#4a4a58'), nx, 3.5, -8.5, { rot: [0, 0, 0] }); k.box(1.4, 1.2, 0.06, glass, nx + 1.6, 2.0, -4.97); k.box(0.95, 2.0, 0.06, std(T, '#e0453a'), nx - 1.6, 1.3, -4.97); }
  // wheat behind and beside the house
  ud0.wheat.push(wheat(T, g, 2600, (r) => { const x = -36 + r() * 72, z = -13 - r() * 22; return Math.abs(x + 16) < 5 && z > -14 ? null : [x, 0, z]; }, 11));
  ud0.wheat.push(wheat(T, g, 500, (r) => { const x = (r() < 0.5 ? -1 : 1) * (10 + r() * 12), z = -11 + r() * 10; return x < 0 && x > -21 && z > -13 ? null : [x, 0, z]; }, 12));
  ud0.pines = BR.pines(T, g, [...Array(30)].map((_, i) => [-60 + i * 4.3, 0, -46 - (i % 3) * 2.5, 0.9 + (i % 4) * 0.15]), 9);
  // party: bunting from the porch roof to the fence posts, a WELCOME HOME banner on the porch roof edge
  const B1 = bunting(T, g, [-2.5, PY + 2.2, PZ1 + 0.06], [-8.8, 1.05, 1.6], 14, 0.35), B2 = bunting(T, g, [2.5, PY + 2.2, PZ1 + 0.06], [8.8, 1.05, 1.6], 14, 0.35), B3 = bunting(T, g, [-2.5, PY + 2.15, PZ1 + 0.1], [2.5, PY + 2.15, PZ1 + 0.1], 12, 0.3);
  const ban = new T.Mesh(new T.PlaneGeometry(3.4, 0.55, 8, 1), printed(T, signTex(T, 'WELCOME HOME!', { w: 1400, h: 230, bg: '#ffffff', fg: RED, px: 150, border: RED }), { m: { side: T.DoubleSide } })); ban.position.set(0, PY + 1.85, PZ1 + 0.16); mark(ban, { noCheck: true, noContact: true }); g.add(ban);
  // cafe: PAPERCLIP CAFE board on the porch roof, three tables with chairs and umbrellas on the lawn, a chalkboard by the gate
  const signG = new T.Group(); signG.position.set(0, PY + 2.75, PZ1 - 0.1); g.add(signG); const sk = makeKit(T, signG);
  const cafeTex = canvasTex(T, 1600, 400, (x, w, h) => { x.fillStyle = '#fbf3e0'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 22; x.strokeRect(11, 11, w - 22, h - 22); x.strokeStyle = RED; x.lineWidth = 8; x.strokeRect(40, 40, w - 80, h - 80);
    x.fillStyle = RED; x.font = font(150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PAPERCLIP CAFE', w / 2 + 70, h / 2 + 8);
    x.strokeStyle = RED; x.lineWidth = 16; x.lineCap = 'round'; const P = clipPts(260); x.beginPath(); P.forEach(([px, py], i) => { const X0 = 150 + px, Y0 = h / 2 - py; i ? x.lineTo(X0, Y0) : x.moveTo(X0, Y0); }); x.stroke(); });
  sk.box(3.4, 0.86, 0.1, [white, white, white, white, printed(T, cafeTex), white], 0, 0, 0, { r: 0 }); for (const s of [-1, 1]) sk.box(0.08, 0.5, 0.08, woodD, s * 1.4, -0.6, -0.04);
  const TB_ = [[-3.3, -1.7], [-1.9, -0.3], [1.9, -0.6]].map(([x, z], i) => { const tg = new T.Group(); tg.position.set(x, 0, z); g.add(tg); const tk = makeKit(T, tg), seats = [];
    tk.cyl(0.42, 0.42, 0.04, std(T, '#f4f1ea', { roughness: 0.4 }), 0, 0.74, 0, { seg: 24 }); tk.cyl(0.035, 0.035, 0.72, iron, 0, 0.37, 0, { seg: 10 }); tk.cyl(0.25, 0.28, 0.03, iron, 0, 0.02, 0, { seg: 16 });
    tk.cyl(0.025, 0.025, 2.2, std(T, '#e8e4da'), 0, 1.1, 0, { seg: 8 }); const um = new T.Mesh(new T.ConeGeometry(1.25, 0.55, 8, 1, true), std(T, i % 2 ? '#d8231c' : '#f4f1ea', { side: T.DoubleSide, roughness: 0.8 })); um.position.y = 2.28; um.castShadow = true; tg.add(um);
    for (const a of [PI - 0.72, PI + 0.72]) { const cx = Math.sin(a) * 0.72, cz = Math.cos(a) * 0.72, cg = new T.Group(); cg.position.set(cx, 0, cz); cg.rotation.y = a + PI; tg.add(cg); const ck = makeKit(T, cg);
      ck.box(0.42, 0.04, 0.4, iron, 0, 0.45, 0, { r: 0.01 }); ck.box(0.42, 0.42, 0.03, iron, 0, 0.68, -0.2, { r: 0.008 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ck.cyl(0.015, 0.015, 0.45, iron, sx * 0.18, 0.225, sz * 0.17, { seg: 6 });
      seats.push({ g: cg, p: V3(T, x + cx, 0, z + cz), ry: a + PI }); }
    return { g: tg, seats, um }; });
  const chalk = new T.Group(); chalk.position.set(1.6, 0, 2.15); g.add(chalk); { const ck = makeKit(T, chalk), ctx = canvasTex(T, 300, 400, (x, w, h) => { x.fillStyle = '#2a3430'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4f1ea'; x.textAlign = 'center'; x.font = font(56); x.fillText('COFFEE', w / 2, 90); x.fillText('PIE', w / 2, 170); x.font = font(40); x.fillText('& TRADES', w / 2, 250); x.strokeStyle = RED; x.lineWidth = 9; const P = clipPts(110); x.beginPath(); P.forEach(([px, py], i) => (i ? x.lineTo(w / 2 + py, 330 + px) : x.moveTo(w / 2 + py, 330 + px))); x.stroke(); });
    ck.box(0.6, 0.85, 0.04, [wood, wood, wood, wood, printed(T, ctx), wood], 0, 0.62, 0.1, { r: 0, rot: [-0.18, 0, 0] }); ck.box(0.6, 0.85, 0.04, wood, 0, 0.62, -0.1, { r: 0, rot: [0.18, 0, 0] }); noChk(chalk); }
  // the "?" over the roof
  const Q = qmark(T); Q.position.set(0, FY + WH + 3.4, HZ - 1.0); g.add(Q);
  // a parked coach for the visitors (left on the street), unbranded
  const BUS = busStandin(T); const busG = new T.Group(); busG.add(BUS); busG.position.set(-13, 0, 4.2); g.add(busG); noChk(busG);
  // ---------------------------------------------------------------- STREET (x 60) -----------------------------------------
  const SX = 60, SG = k.group(SX, 0, 0, 0), sk2 = makeKit(T, SG);
  sk2.box(150, 0.04, 7, asph, 0, 0.02, 0, { r: 0, cast: false, cls: 'silhouette' }); sk2.box(150, 0.1, 2.6, conc, 0, 0.05, -4.8, { r: 0.01, cast: false }); sk2.box(150, 0.14, 0.12, curb, 0, 0.07, -3.5, { r: 0.01, cast: false });
  for (let i = 0; i < 30; i++) sk2.box(2, 0.012, 0.14, std(T, '#f2e8b0'), -72 + i * 5, 0.045, 0, { r: 0, cast: false });
  const SHOPS = [['HARDWARE', '#c84a3a', 7], ['DINER', '#3a8ac8', 6.5], ['POST OFFICE', '#e8dcc0', 7.5], ['GROCERY', '#5aa85a', 7], ['BARBER', '#f2c64a', 6], ['FEED & SEED', '#a87a4a', 7.5]]; let sx = -22;
  for (const [name, col, w] of SHOPS) { const cx = sx + w / 2, m = std(T, col, { roughness: 0.75 }), H = 3.6 + (name.length % 3) * 0.4;
    sk2.box(w - 0.2, H, 9, m, cx, H / 2, -11.6, { r: 0.02 }); sk2.box(w, H + 1.4, 0.25, m, cx, (H + 1.4) / 2, -7.0, { r: 0.015 }); sk2.box(w + 0.1, 0.2, 0.4, white, cx, H + 1.45, -7.0, { r: 0.01 });
    sk2.mesh(new T.PlaneGeometry(w * 0.78, 0.95), printed(T, signTex(T, name, { w: 1024, h: 220, bg: '#fbf4e2', fg: INKC, px: 140, border: INKC })), cx, H + 0.55, -6.86, { ink: 'none' });
    sk2.box(w * 0.5, 1.7, 0.06, glass, cx - w * 0.16, 1.5, -6.86, { r: 0 }); sk2.box(1.0, 2.1, 0.06, door, cx + w * 0.3, 1.05, -6.86, { r: 0 }); sk2.box(w * 0.5 + 0.16, 0.1, 0.12, white, cx - w * 0.16, 2.4, -6.82); sk2.box(w * 0.5 + 0.16, 0.1, 0.12, white, cx - w * 0.16, 0.62, -6.82);
    const aw = std(T, ['#d8231c', '#2f8ad8', '#3ab85a', '#ffd23a'][SHOPS.findIndex(s => s[0] === name) % 4], { roughness: 0.8 }); sk2.box(w * 0.92, 0.06, 1.3, aw, cx, 2.75, -6.35, { rot: [0.32, 0, 0], r: 0.01 });
    sx += w + 0.4; }
  // the far side of the street: two houses and wheat; lamp posts and power poles; bunting across the street
  for (const [x, col] of [[-12, '#d8e0e8'], [6, '#f0d8c0'], [22, '#c8d8b8']]) { sk2.box(7, 3, 6, std(T, col), x, 1.5 + 0.2, 13, { r: 0.02 }); const s = new T.Shape(); s.moveTo(-3.8, 0); s.lineTo(0, 1.7); s.lineTo(3.8, 0); s.closePath(); sk2.ext(s, 6.4, roof, x, 3.2, 13, {}); }
  for (let i = 0; i < 7; i++) { const x = -26 + i * 8; sk2.cyl(0.07, 0.09, 4.2, iron, x, 2.1, -3.8, { seg: 10 }); sk2.box(0.5, 0.06, 0.06, iron, x, 4.15, -3.6); sk2.sph(0.17, std(T, '#fff4d8', { emissive: '#fff0c8', emissiveIntensity: 0.25 }), x, 4.0, -3.38); }
  for (let i = 0; i < 6; i++) { const x = -30 + i * 14; sk2.cyl(0.12, 0.16, 8, wood, x, 4, 4.4, { seg: 10 }); sk2.box(2.2, 0.12, 0.12, wood, x, 7.6, 4.4); if (i < 5) for (const dx of [-0.9, 0, 0.9]) sk2.tube([[x + dx, 7.7, 4.4], [x + 7 + dx, 7.0, 4.4], [x + 14 + dx, 7.7, 4.4]], 0.012, std(T, '#2a2630'), { cast: false }); }
  const SB1 = bunting(T, SG, [-10, 4.6, -6.9], [-10, 6.4, 4.4], 14, 0.5), SB2 = bunting(T, SG, [6, 4.6, -6.9], [8, 6.4, 4.4], 14, 0.5), SB3 = bunting(T, SG, [22, 4.6, -6.9], [22, 6.4, 4.4], 14, 0.5);
  // THE GRAIN ELEVATOR at x 26 (set-local of the street), the railway along z -22, a few grain bins
  { const ex = 26, ez = -16, EW = 7, EH = 19; sk2.box(EW, EH, EW, elevR, ex, EH / 2, ez, { r: 0.04 }); for (let i = 0; i < 26; i++) sk2.box(EW + 0.04, 0.05, EW + 0.04, elevD, ex, 0.4 + i * 0.72, ez, { r: 0, cast: false });
    const s = new T.Shape(); s.moveTo(-EW / 2, 0); s.lineTo(-1.6, 2.2); s.lineTo(1.6, 2.2); s.lineTo(EW / 2, 0); s.closePath(); sk2.ext(s, EW, std(T, '#7a8088', { roughness: 0.5, metalness: 0.4 }), ex, EH, ez, {});
    sk2.box(3.2, 4.4, EW - 0.6, elevR, ex, EH + 2.2 + 2.2, ez, { r: 0.03 }); const s2 = new T.Shape(); s2.moveTo(-1.9, 0); s2.lineTo(0, 1.3); s2.lineTo(1.9, 0); s2.closePath(); sk2.ext(s2, EW - 0.4, std(T, '#7a8088', { roughness: 0.5, metalness: 0.4 }), ex, EH + 6.6, ez, {});
    const et = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#b5402c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fbf6ea'; x.font = font(190); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KIPLING', w / 2, h / 2 + 10); });
    sk2.mesh(new T.PlaneGeometry(6.2, 1.55), std(T, '#ffffff', { map: et, roughness: 0.85 }), ex, EH - 2.4, ez + EW / 2 + 0.03, { ink: 'none' });
    sk2.box(4.5, 7, 5, elevR, ex - 5.5, 3.5, ez + 0.5, { r: 0.02 }); sk2.box(4.8, 0.14, 5.4, std(T, '#7a8088', { metalness: 0.4, roughness: 0.5 }), ex - 5.5, 7.07, ez + 0.5, { rot: [0, 0, 0.12] }); sk2.box(3, 2.6, 3, white, ex + 5.4, 1.3, ez + 2, { r: 0.02 });
    for (const bx of [ex + 12, ex + 16.5]) { sk2.cyl(2, 2, 5, std(T, '#c8ccd2', { roughness: 0.35, metalness: 0.6 }), bx, 2.5, ez - 1, { seg: 24 }); sk2.mesh(new T.ConeGeometry(2.05, 1.2, 24), std(T, '#b0b4ba', { metalness: 0.6, roughness: 0.35 }), bx, 5.6, ez - 1, { ink: 'box' }); }
    for (const z of [-21.3, -22.7]) sk2.box(160, 0.12, 0.1, rail, 0, 0.2, z, { r: 0, cast: false }); for (let i = 0; i < 120; i++) sk2.box(0.22, 0.12, 2.4, woodD, -70 + i * 1.3, 0.08, -22, { r: 0, cast: false }); }
  ud0.wheat.push(wheat(T, SG, 1800, (r) => { const x = -50 + r() * 110, z = -24 - r() * 18; return [x, 0, z]; }, 21));
  ud0.wheat.push(wheat(T, SG, 900, (r) => { const x = -40 + r() * 80, z = 6 + r() * 10; return Math.abs(z - 13) < 4.2 && [-12, 6, 22].some(h => Math.abs(x - h) < 4.5) ? null : [x, 0, z]; }, 22));
  // the billboard: VISIT KIPLING over a world map; arrows draw in from around the world to the pin (state.map 0..1)
  const BDX = -26, BDZ = -5.6, BRY = 0.95, board = k.group(SX + BDX, 0, BDZ, BRY), bk = makeKit(T, board), BW = 7.2, BH = 4.2, BY = 5.2;
  for (const s of [-1, 1]) bk.box(0.25, BY, 0.25, wood, s * 2.6, BY / 2, -0.15, { r: 0.01 }); bk.box(BW + 0.3, BH + 0.3, 0.16, woodD, 0, BY, -0.12, { r: 0.02 });
  const mapTex = canvasTex(T, 1440, 840, (x, w, h) => { x.fillStyle = '#5ab0e0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 3; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(i * w / 12, 140); x.lineTo(i * w / 12, h); x.stroke(); } for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(0, 140 + j * 120); x.lineTo(w, 140 + j * 120); x.stroke(); }
    const LL = (lon, lat) => [(lon + 180) / 360 * w, 140 + (78 - lat) / 140 * (h - 140)];
    const LAND = [[[-165, 66], [-140, 70], [-95, 72], [-75, 70], [-60, 58], [-55, 50], [-66, 44], [-76, 35], [-81, 25], [-97, 26], [-105, 20], [-95, 16], [-83, 9], [-79, 8], [-88, 15], [-105, 22], [-117, 32], [-124, 40], [-124, 49], [-135, 57], [-152, 59], [-165, 62]],
      [[-80, 10], [-62, 11], [-50, 0], [-35, -6], [-40, -22], [-55, -35], [-68, -54], [-75, -45], [-72, -20], [-81, -5]], [[-50, 60], [-30, 70], [-20, 78], [-40, 82], [-60, 78], [-65, 68]],
      [[-10, 36], [-9, 43], [-2, 48], [-5, 58], [5, 61], [12, 66], [25, 71], [40, 68], [60, 70], [90, 76], [130, 72], [170, 68], [178, 64], [160, 58], [140, 54], [135, 44], [122, 40], [121, 30], [110, 21], [105, 10], [100, 14], [92, 22], [80, 15], [77, 8], [72, 20], [57, 25], [50, 30], [44, 13], [35, 28], [32, 31], [26, 36], [20, 40], [12, 44], [3, 43]],
      [[-17, 15], [-10, 6], [5, 5], [10, 4], [12, -6], [14, -22], [20, -35], [28, -33], [33, -25], [40, -15], [40, -4], [51, 11], [43, 12], [32, 31], [10, 37], [-5, 36], [-12, 28]],
      [[113, -22], [114, -34], [130, -32], [138, -35], [146, -39], [153, -27], [146, -18], [142, -11], [131, -12], [122, -17]], [[95, 5], [105, -6], [120, -9], [140, -5], [130, 2], [118, 6]], [[-8, 51], [-5, 58], [0, 57], [1, 51]], [[130, 31], [141, 41], [141, 35], [135, 33]]];
    x.fillStyle = '#8ac85a'; x.strokeStyle = '#2a5a2a'; x.lineWidth = 5; x.lineJoin = 'round'; for (const L of LAND) { x.beginPath(); L.forEach(([lo, la], i) => { const [px, py] = LL(lo, la); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#d8231c'; x.fillRect(0, 0, w, 140); x.fillStyle = '#ffffff'; x.font = font(104); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VISIT KIPLING!', w / 2, 74);
    x.strokeStyle = INKC; x.lineWidth = 20; x.strokeRect(10, 10, w - 20, h - 20); });
  bk.mesh(new T.PlaneGeometry(BW, BH), std(T, '#ffffff', { map: mapTex, roughness: 0.8 }), 0, BY, 0, { ink: 'none' });
  const mapXY = (lon, lat) => [(lon + 180) / 360 * BW - BW / 2, BY + BH / 2 - (140 + (78 - lat) / 140 * 700) / 840 * BH];
  const PIN = mapXY(-104, 50.1), pinG = new T.Group(); pinG.position.set(PIN[0], PIN[1], 0.06); board.add(pinG); { const pk = makeKit(T, pinG); pk.sph(0.2, redG, 0, 0.36, 0.06, { seg: 16 }); pk.cyl(0.025, 0.0, 0.36, iron, 0, 0.14, 0.04, { seg: 8 }); }
  const ORIG = [[2, 48], [139, 35], [-46, -23], [28, -26], [151, -33], [77, 28], [-99, 19], [-0.1, 51.5]], AR = [], arM = std(T, '#ffd23a', { roughness: 0.5, emissive: '#ffd23a', emissiveIntensity: 0.15 });
  for (const [lo, la] of ORIG) { const [ax, ay] = mapXY(lo, la), pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new T.Vector3(lerp(ax, PIN[0], u), lerp(ay, PIN[1], u) + 0.9 * Math.sin(u * PI) * Math.min(1, Math.hypot(ax - PIN[0], ay - PIN[1]) / 3), 0.05 + 0.5 * Math.sin(u * PI))); }
    const cur = new T.CatmullRomCurve3(pts), geo = new T.TubeGeometry(cur, 60, 0.085, 6), m = new T.Mesh(geo, arM); m.castShadow = false; board.add(mark(m, { noCheck: true, noContact: true, noInk: true }));
    const head = new T.Mesh(new T.ConeGeometry(0.2, 0.44, 10), arM); board.add(mark(head, { noCheck: true, noContact: true })); const dot = new T.Mesh(new T.CircleGeometry(0.1, 16), std(T, '#ffffff')); dot.position.set(ax, ay, 0.02); board.add(dot);
    AR.push({ m, head, cur, n: geo.index.count }); }
  // the van that drives down the street, and the coach (state.van, state.bus = x along the road)
  let VAN = await A.loadModel('van', { color: '#e0453a' }).catch(() => null); if (!VAN) VAN = busStandin(T, 4.9, 1.9, '#e0453a'); const vanG = new T.Group(); vanG.add(VAN); vanG.position.set(SX - 30, 0, -1.6); g.add(vanG); noChk(vanG);
  const COACH = busStandin(T); const coachG = new T.Group(); coachG.add(COACH); coachG.position.set(SX - 60, 0, 1.6); g.add(coachG); noChk(coachG);
  // ---------------------------------------------------------------- LADDER (x -70) ----------------------------------------
  const LX = -70, LG = k.group(LX, 0, -2, 0), lk = makeKit(T, LG), lw = std(T, '#c88a4a', { roughness: 0.7 }), lwD = std(T, '#9a6430');
  { const lean = new T.Group(); lean.rotation.x = -0.06; LG.add(lean); const lk2 = makeKit(T, lean); for (const s of [-1, 1]) lk2.box(0.16, 7.4, 0.16, lw, s * 0.95, 3.7, 0, { r: 0.02 });
    for (let i = 0; i < 7; i++) { lk2.box(1.9, 0.08, 0.55, lwD, 0, 0.62 + i * 0.95, 0.1, { r: 0.01 }); lk2.box(1.9, 0.12, 0.05, lw, 0, 0.56 + i * 0.95, 0.38, { r: 0.008 }); }
    lk2.box(2.3, 0.12, 0.7, lw, 0, 7.4, 0, { r: 0.02 }); }
  for (const s of [-1, 1]) lk.box(0.14, 7.2, 0.14, lwD, s * 0.9, 3.4, -1.4, { r: 0.02, rot: [0.2, 0, 0] });
  const shelfAt = (i) => V3(T, 0, 0.62 + i * 0.95 + 0.04, 0.1 - Math.sin(0.06) * (0.62 + i * 0.95));
  const ITEMS = itemSet(T, SW), itemG = ITEMS.map((it, i) => { const p = shelfAt(i), q = new T.Group(); q.position.copy(p); q.add(it); LG.add(q); return q; });
  const LARR = []; for (let i = 0; i < 6; i++) { const a = shelfAt(i), b = shelfAt(i + 1), s = i % 2 ? -1 : 1, pts = []; for (let j = 0; j <= 20; j++) { const u = j / 20; pts.push(new T.Vector3(s * (1.25 + 0.5 * Math.sin(u * PI)), lerp(a.y + 0.25, b.y + 0.2, u), lerp(a.z, b.z, u) + 0.35)); }
    const cur = new T.CatmullRomCurve3(pts), geo = new T.TubeGeometry(cur, 40, 0.05, 6), m = new T.Mesh(geo, redG); LG.add(mark(m, { noCheck: true, noContact: true, noInk: true })); const head = new T.Mesh(new T.ConeGeometry(0.13, 0.3, 10), redG); LG.add(mark(head, { noCheck: true, noContact: true }));
    const plus = new T.Mesh(new T.PlaneGeometry(0.42, 0.42), basic(T, '#ffffff', { map: plusTex(T), transparent: true, depthWrite: false })); plus.position.set(s * 1.95, lerp(a.y, b.y, 0.5) + 0.2, a.z + 0.4); LG.add(ghost(plus)); LARR.push({ m, head, cur, n: geo.index.count, plus }); }
  const worth = new T.Group(); worth.position.set(0, 8.3, 0.2); LG.add(worth); worth.add(mark(new T.Mesh(new T.PlaneGeometry(3.6, 0.9), printed(T, signTex(T, 'WORTH MORE TO THEM', { w: 1400, h: 340, bg: '#ffd23a', fg: INKC, px: 140, border: INKC, bw: 20 }), { m: { side: T.DoubleSide } })), { noCheck: true, noContact: true }));
  ud0.wheat.push(wheat(T, LG, 1500, (r) => { const x = -16 + r() * 32, z = -2.6 - r() * 16; return Math.abs(x) < 2 && z > -4 ? null : [x, 0, z]; }, 31));
  ud0.wheat.push(wheat(T, LG, 500, (r) => { const x = (r() < 0.5 ? -1 : 1) * (2.8 + r() * 9), z = -2.5 + r() * 4.5; return [x, 0, z]; }, 32));
  // ---------------------------------------------------------------- update / state ------------------------------------------
  const S0 = { party: 0, q: 0, cafe: 0, sign: 1, van: null, bus: null, map: 0, arrows: 0, worth: 0, busHouse: 0, qAt: null }; let ST = { ...S0 };
  const apply = (t) => { const s = ST, party = clamp(s.party), cafe = clamp(s.cafe);
    for (const b of [B1, B2, B3]) b.update(t, party); ban.visible = party > 0.05 && s.banner !== false; ban.scale.setScalar(Math.max(0.01, party)); ban.rotation.x = 0.05 * Math.sin(t * 2.3);
    const sw = clamp(s.sign); signG.visible = cafe > 0.02 && sw > 0.01; signG.scale.setScalar(Math.max(0.01, cafe)); signG.rotation.x = -0.9 * (1 - sw) + 0.04 * Math.sin(t * 2.1) * sw + (s.signT != null && t > s.signT ? 0.16 * Math.sin((t - s.signT) * 9) * Math.exp(-(t - s.signT) * 1.6) : 0); signG.position.y = PY + 2.75 + 0.5 * (1 - sw);
    TB_.forEach((tb, i) => { tb.g.visible = cafe > 0.5; tb.um.rotation.y = 0.05 * Math.sin(t * 1.3 + i); tb.um.position.y = 2.28 + 0.01 * Math.sin(t * 3 + i); }); chalk.visible = cafe > 0.5; ban.visible = ban.visible && cafe < 0.5;
    const q = clamp(s.q); Q.visible = q > 0.01; Q.scale.setScalar(2.2 * (q < 1 ? Math.sin(q * PI * 0.62) / Math.sin(PI * 0.62) : 1)); if (s.qAt) Q.position.set(s.qAt[0], s.qAt[1] + 0.06 * Math.sin(t * 3), s.qAt[2]); else Q.position.set(0, FY + WH + 3.4 + 0.15 * Math.sin(t * 3), HZ - 1.0); Q.rotation.z = 0.12 * Math.sin(t * 2.4);
    busG.visible = s.busHouse > 0.5;
    vanG.visible = s.van != null; coachG.visible = s.bus != null; vanG.position.set(SX + (s.van ?? 0), 0, -1.6); vanG.rotation.y = PI; coachG.position.set(SX + (s.bus ?? 0), 0, 1.6);
    AR.forEach((a, i) => { const k0 = clamp(s.map * 1.6 - i * 0.08); a.m.visible = k0 > 0.01; a.head.visible = k0 > 0.01; a.m.geometry.setDrawRange(0, Math.floor(a.n * k0 / 6) * 6); const p = a.cur.getPointAt(k0), tg = a.cur.getTangentAt(Math.min(0.999, k0)); a.head.position.copy(p); a.head.quaternion.setFromUnitVectors(V3(T, 0, 1, 0), tg); });
    pinG.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(t * 6)) * clamp(s.map * 2)); pinG.position.y = PIN[1] + 0.05 * Math.sin(t * 5);
    LARR.forEach((a, i) => { const k0 = clamp(s.arrows - i); a.m.visible = a.head.visible = k0 > 0.01; a.m.geometry.setDrawRange(0, Math.floor(a.n * k0 / 6) * 6); const p = a.cur.getPointAt(k0), tg = a.cur.getTangentAt(Math.min(0.999, Math.max(0.001, k0))); a.head.position.copy(p); a.head.quaternion.setFromUnitVectors(V3(T, 0, 1, 0), tg);
      const pk = clamp((s.arrows - i - 0.7) / 0.3); a.plus.visible = pk > 0.01; a.plus.scale.setScalar(pk * (1 + 0.25 * Math.sin(pk * PI))); });
    itemG.forEach((q, i) => { q.rotation.y = 0.5 * Math.sin(t * 1.2 + i * 1.3) + (i === 6 ? 0.3 : 0); q.position.y = shelfAt(i).y + 0.03 * Math.max(0, Math.sin(t * 2.6 + i)) + 0.12 * clamp((s.arrows - i + 1) * 3) * Math.max(0, 1 - Math.abs(s.arrows - i + 0.6) * 1.5); });
    const wk = clamp(s.worth); worth.visible = wk > 0.01; worth.scale.setScalar(Math.max(0.01, wk < 1 ? Math.sin(wk * PI * 0.62) / Math.sin(PI * 0.62) : 1)); worth.rotation.z = 0.04 * Math.sin(t * 1.8); worth.rotation.y = 0.08 * Math.sin(t * 1.1);
  };
  const ud = { kind: 'town05', marks: {}, classes: { wood: [deck, wood, woodD, lw, lwD, sid, sidD, white], stone: [stone, conc, curb], grit: [asph], paint: [elevR, elevD, door, roof, glass], metal: [iron, rail] }, mirror: [], skipTone: [] };
  ud.state = (o = {}) => { ST = { ...S0, ...o }; apply(o.t ?? 0); };
  ud.update = (t) => { for (const f of ud0.wheat) f(t, 1); if (ud0.pines) ud0.pines(t, 0.6); ud0.trees.forEach((c, i) => { c.rotation.z = 0.02 * Math.sin(t * 1.3 + i); c.rotation.x = 0.015 * Math.sin(t * 1.7 + i * 2); }); for (const b of [SB1, SB2, SB3]) b.update(t, 1); apply(t); };
  ud.SX = SX; ud.LX = LX; ud.items = itemG; ud.qmark = Q; ud.sign = signG; ud.tables = TB_;
  ud.marks = { mayor: V3(T, -0.75, 0, -0.6), kyle: V3(T, 0.75, 0, -0.6), porch: V3(T, 0.12, PY, PZ0 + 0.95), door: V3(T, 0, PY, PZ0 + 0.25), gate: V3(T, 0, 0, 1.6), clip: V3(T, CLX, 0.4, CLZ), porchY: PY,
    crowd: [V3(T, -2.6, 0, -1.9), V3(T, -1.7, 0, -2.6), V3(T, -3.4, 0, -0.6), V3(T, 2.0, 0, -2.4), V3(T, 2.4, 0, 0.3), V3(T, -2.2, 0, 0.6)],
    tables: TB_.map(tb => tb.g.position.clone()), seats: TB_.flatMap(tb => tb.seats), bus: V3(T, -13, 0, 4.2),
    visL: [V3(T, -8.5, 0, 2.6), V3(T, -1.9, 0, 2.3)], visR: [V3(T, 8.5, 0, 3.4), V3(T, 2.2, 0, 2.6)],
    street: { x: SX, walkers: [-3.0, -4.3, -5.0, 3.0].map(z => z), elevator: V3(T, SX + 26, 0, -16), board: V3(T, SX + BDX, BY, BDZ), boardRY: BRY, pin: board.localToWorld(V3(T, PIN[0], PIN[1], 0.06)) },
    ladder: { x: LX, z: -2, shelf: [...Array(7)].map((_, i) => shelfAt(i).add(V3(T, LX, 0, -2))), foot: V3(T, LX, 0, 0.6), her: V3(T, LX - 1.75, 0, 1.15), him: V3(T, LX + 0.45, 0, 1.15) } };
  g.userData = ud; ud.state({}); g.updateMatrixWorld(true); return g; }

// a plain coach / van (only if the model pack is missing): long axis x, nose toward +x
function busStandin(T, L = 11, H = 3.0, col = '#f4f1ea') { const g = new T.Group(), k = makeKit(T, g), body = std(T, col, { roughness: 0.35 }), glass = std(T, '#2a3a4c', { roughness: 0.05 }), tyre = std(T, '#1e1e22', { roughness: 0.8 }), hub = std(T, '#c8ccd4', { metalness: 0.7, roughness: 0.3 }), blue = std(T, '#2f6fb8', { roughness: 0.4 }), red = std(T, RED, { roughness: 0.4 });
  k.box(L, H - 0.45, 2.45, body, 0, 0.45 + (H - 0.45) / 2, 0, { r: 0.18 }); k.box(L - 1.6, 0.85, 2.47, glass, -0.4, H - 0.85, 0, { r: 0.06 }); k.box(0.12, 1.15, 2.1, glass, L / 2 + 0.02, H - 0.95, 0, { r: 0.04 });
  k.box(L + 0.02, 0.22, 2.48, blue, 0, 1.45, 0, { r: 0.03 }); k.box(L + 0.02, 0.1, 2.48, red, 0, 1.22, 0, { r: 0.02 }); for (let i = 0; i < 7; i++) k.box(0.08, 0.86, 2.48, body, -L / 2 + 1.2 + i * 1.35, H - 0.85, 0, { r: 0.01, cast: false });
  k.box(0.9, 1.9, 0.04, glass, L / 2 - 1.2, 1.4, 1.235, { r: 0.02 }); const side = canvasTex(T, 1024, 160, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6fb8'; x.font = font(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRAIRIE TOURS', w / 2, h / 2 + 6); });
  for (const s of [-1, 1]) { const m = k.mesh(new T.PlaneGeometry(5.2, 0.8), std(T, '#ffffff', { map: side }), -0.6, 0.95, s * 1.236, { ink: 'none' }); if (s < 0) m.rotation.y = PI; }
  const dest = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#17121c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb83a'; x.font = font(72); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KIPLING', w / 2, h / 2 + 4); });
  k.mesh(new T.PlaneGeometry(1.6, 0.3), std(T, '#ffffff', { map: dest, emissive: '#ffffff', emissiveMap: dest, emissiveIntensity: 0.3 }), L / 2 + 0.09, H - 0.25, 0, { ink: 'none', rot: [0, PI / 2, 0] });
  for (const z of [-0.85, 0.85]) k.sph(0.13, std(T, '#fff8e0', { emissive: '#fff4d0', emissiveIntensity: 0.5 }), L / 2 + 0.05, 0.85, z);
  for (const x of [-L / 2 + 1.7, -L / 2 + 3.0, L / 2 - 1.9]) for (const z of [-1.12, 1.12]) { k.cyl(0.5, 0.5, 0.32, tyre, x, 0.5, z, { rot: [PI / 2, 0, 0], seg: 22 }); k.cyl(0.26, 0.26, 0.34, hub, x, 0.5, z, { rot: [PI / 2, 0, 0], seg: 16 }); }
  return g; }
// the seven trade items as diagram tokens on the value ladder (each about 0.5 m, standing on y = 0)
function itemSet(T, SW) { const out = [], mk = () => { const g = new T.Group(); return [g, makeKit(T, g)]; };
  if (SW && SW.paperclip && SW.fishPen && SW.doorknob && SW.campStove && SW.snowmobile && SW.filmScript) {   // agent A's own items, so the ladder shows the same things
    const put = (o, y, s, r = [0, 0, 0]) => { const g = new T.Group(); o.position.y = y; o.scale.setScalar(s); o.rotation.set(...r); g.add(o); out.push(g); };
    put(SW.paperclip(T, { len: 0.5 }), 0.3, 1, [0, 0, 0.2]); put(SW.fishPen(T), 0.16, 2.6, [0, 0, 0.15]); put(SW.doorknob(T), 0.16, 3.0); put(SW.campStove(T), 0, 0.9); put(SW.snowmobile(T), 0, 0.22, [0, -0.5, 0]); put(SW.filmScript(T), 0.26, 1.6, [-0.15, 0, 0.05]);
    out.push(itemSet(T, null)[6]); out.forEach(g => noChk(g)); return out; }
  { const [g] = mk(); const c = clip(T, 0.55, { r: 0.018 }); c.position.y = 0.3; c.rotation.z = 0.2; g.add(c); out.push(g); }
  { const [g, k] = mk(); const s = new T.Shape(); s.moveTo(-0.28, 0); s.quadraticCurveTo(-0.1, 0.16, 0.16, 0.04); s.lineTo(0.3, 0.14); s.lineTo(0.27, -0.0); s.lineTo(0.3, -0.14); s.lineTo(0.16, -0.04); s.quadraticCurveTo(-0.1, -0.16, -0.28, 0); k.ext(s, 0.07, std(T, '#2f8ad8', { roughness: 0.4 }), 0, 0.25, 0, { bevel: 0.015 }); k.sph(0.022, std(T, '#ffffff'), -0.18, 0.28, 0.05); k.sph(0.012, std(T, INKC), -0.18, 0.28, 0.07); k.cyl(0.012, 0.006, 0.16, std(T, '#c8ccd4', { metalness: 0.7, roughness: 0.3 }), -0.35, 0.25, 0, { rot: [0, 0, PI / 2] }); out.push(g); }
  { const [g, k] = mk(); k.cyl(0.05, 0.07, 0.12, std(T, '#c8a040', { metalness: 0.7, roughness: 0.3 }), 0, 0.06, 0, { seg: 16 }); const ft = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#d8a84a'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; x.beginPath(); x.arc(90, 110, 16, 0, 7); x.arc(166, 110, 16, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = INKC; x.beginPath(); x.arc(128, 140, 50, 0.3, PI - 0.3); x.stroke(); });
    const m = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), std(T, '#ffffff', { map: ft, roughness: 0.35, metalness: 0.3 })); m.position.y = 0.28; m.rotation.y = -PI / 2; m.castShadow = true; g.add(m); out.push(g); }
  { const [g, k] = mk(); const gr = std(T, '#3a7a4a', { roughness: 0.5 }), bl = std(T, '#2a2a30'); k.box(0.5, 0.14, 0.3, gr, 0, 0.07, 0, { r: 0.02 }); for (const x of [-0.12, 0.12]) { k.cyl(0.08, 0.08, 0.02, bl, x, 0.15, 0, { seg: 16 }); const fl = new T.Mesh(new T.TorusGeometry(0.05, 0.012, 6, 16), basic(T, '#3ab8ff')); fl.rotation.x = PI / 2; fl.position.set(x, 0.17, 0); g.add(ghost(fl)); } k.box(0.5, 0.2, 0.02, gr, 0, 0.24, -0.15, { r: 0.008 }); out.push(g); }
  { const [g, k] = mk(); const y = std(T, '#f2b420', { roughness: 0.4 }), bl = std(T, '#22232a', { roughness: 0.5 }); k.box(0.36, 0.12, 0.2, y, 0.02, 0.16, 0, { r: 0.04 }); k.box(0.14, 0.1, 0.17, bl, -0.06, 0.25, 0, { r: 0.02 }); k.box(0.1, 0.07, 0.17, std(T, '#6ab0e0', { roughness: 0.05 }), 0.1, 0.25, 0, { r: 0.02, rot: [0, 0, -0.5] }); for (const z of [-0.08, 0.08]) k.box(0.46, 0.02, 0.04, bl, 0.02, 0.04, z, { r: 0.008 }); k.box(0.3, 0.06, 0.16, bl, -0.05, 0.08, 0, { r: 0.02 }); out.push(g); }
  { const [g] = mk(); const c = clapper(T); c.scale.setScalar(1.1); c.userData.set({ clap: 0.4 }); g.add(c); out.push(g); }
  { const [g, k] = mk(); k.box(0.42, 0.24, 0.32, std(T, '#f2c64a'), 0, 0.12, 0, { r: 0.01 }); const s = new T.Shape(); s.moveTo(-0.25, 0); s.lineTo(0, 0.18); s.lineTo(0.25, 0); s.closePath(); k.ext(s, 0.36, std(T, '#6a3a30'), 0, 0.24, 0, { rot: [0, PI / 2, 0], bevel: 0.005 }); k.box(0.08, 0.14, 0.01, std(T, '#2f6a8a'), 0, 0.07, 0.165); k.box(0.08, 0.07, 0.01, std(T, '#6f8fae', { roughness: 0.05 }), -0.12, 0.14, 0.165); k.box(0.08, 0.07, 0.01, std(T, '#6f8fae', { roughness: 0.05 }), 0.12, 0.14, 0.165); g.scale.setScalar(1.3); out.push(g); }
  out.forEach(g => noChk(g)); return out; }
const plusTex = (T) => cache(T, 'plusT', () => canvasTex(T, 256, 256, (x, w, h) => { x.font = font(220); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 28; x.lineJoin = 'round'; x.strokeStyle = INKC; x.strokeText('+', w / 2, h / 2 + 10); x.fillStyle = '#3ab85a'; x.fillText('+', w / 2, h / 2 + 10); }));
export function heart(T, big = true) { const g = new T.Group(); g.name = 'heart'; const m = new T.Mesh(new T.PlaneGeometry(1, 1), basic(T, '#ffffff', { map: heartTex(T, big), transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(ghost(m)); return g; }
const heartTex = (T, big) => cache(T, 'heart' + big, () => canvasTex(T, 256, 256, (x, w, h) => { x.lineWidth = 18; x.lineJoin = 'round'; x.strokeStyle = INKC; x.fillStyle = big ? '#ff3b5a' : '#c8ccd4'; x.beginPath(); x.moveTo(128, 220); x.bezierCurveTo(10, 140, 20, 40, 90, 40); x.bezierCurveTo(115, 40, 128, 60, 128, 80); x.bezierCurveTo(128, 60, 141, 40, 166, 40); x.bezierCurveTo(236, 40, 246, 140, 128, 220); x.closePath(); x.fill(); x.stroke(); }));

// ================================================================ THE SCHOOLYARD ============================================
export async function school(T, A) { const g = new T.Group(); g.name = 'school05'; const k = makeKit(T, g), brick = std(T, '#b4583e', { roughness: 0.9 }), white = std(T, '#f4efe2'), glass = std(T, '#7a9ab8', { roughness: 0.06 }), wood = std(T, '#a87a4a', { roughness: 0.7 }), woodD = std(T, '#7a5232'), iron = std(T, '#5a6068', { metalness: 0.5, roughness: 0.4 }), asph = std(T, '#8a8a90', { roughness: 0.92 }), conc = std(T, '#c8c2b6');
  const ground = BR.land(T, g, { w: 120, d: 90, seg: 20, rep: 26, base: '#7fa84a', dirt: 0.2, z: -10 }); void ground;
  k.box(9, 0.03, 30, asph, 9.5, 0.015, -4, { r: 0, cast: false });
  // the school: a long brick wall at z -6 with tall windows, a door, a clock
  k.box(34, 6.5, 6, brick, -2, 3.25, -9, { r: 0.02 }); k.box(34.4, 0.4, 6.4, white, -2, 6.6, -9, { r: 0.02 });
  for (let i = 0; i < 9; i++) { const x = -17 + i * 3.4; if (Math.abs(x - 1.8) < 1) continue; k.box(1.6, 2.2, 0.06, glass, x, 3.6, -5.97, { r: 0 }); for (const [w, h, dx, dy] of [[1.8, 0.14, 0, 1.15], [1.8, 0.16, 0, -1.15], [0.12, 2.3, -0.85, 0], [0.12, 2.3, 0.85, 0], [0.06, 2.2, 0, 0], [1.6, 0.06, 0, 0.3]]) k.box(w, h, 0.1, white, x + dx, 3.6 + dy, -5.92); }
  k.box(1.8, 2.6, 0.08, std(T, '#2f6a8a'), 1.8, 1.3, -5.95); k.box(2.1, 0.2, 0.14, white, 1.8, 2.7, -5.92);
  const clk = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 12; x.strokeStyle = INKC; x.stroke(); x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 50); x.moveTo(128, 128); x.lineTo(180, 128); x.stroke(); }); k.mesh(new T.CircleGeometry(0.5, 32), std(T, '#ffffff', { map: clk }), 1.8, 5.4, -5.94, { ink: 'none' });
  const sgn = signTex(T, 'SCHOOL', { w: 900, h: 200, bg: '#fbf4e2', px: 140 }); k.mesh(new T.PlaneGeometry(3.2, 0.7), printed(T, sgn), -5.5, 5.6, -5.94, { ink: 'none' });
  // the picnic table at the origin: top y 0.74, benches at z +-0.62 (top y 0.45)
  k.box(2.0, 0.06, 0.8, wood, 0, 0.74, 0, { r: 0.01 }); for (const s of [-1, 1]) { k.box(2.0, 0.05, 0.3, wood, 0, 0.45, s * 0.62, { r: 0.01 }); for (const x of [-0.8, 0.8]) { k.box(0.07, 0.75, 0.07, woodD, x, 0.37, s * 0.25, { rot: [s * 0.5, 0, 0] }); k.box(0.06, 0.43, 0.06, woodD, x, 0.21, s * 0.62); } }
  const tr = tree(T, k, -3.8, -2.6, 1.1, 9); const fence = std(T, '#c8ccd4', { metalness: 0.5, roughness: 0.4 }); for (let i = 0; i < 9; i++) k.cyl(0.04, 0.04, 1.2, fence, -16 + i * 2, 0.6, 3.6, { seg: 8 }); k.box(16, 0.04, 0.04, fence, -8, 1.18, 3.6);
  // a hopscotch, a ball, a bench and bins by the wall
  for (let i = 0; i < 6; i++) k.box(0.5, 0.012, 0.5, std(T, '#fbf6ea'), 4.0 + (i % 2) * 0.55, 0.03, 1.6 - Math.floor(i / 2) * 0.6, { r: 0, cast: false }); k.sph(0.13, std(T, '#e0453a', { roughness: 0.4 }), -2.5, 0.13, 1.8);
  // the CORNER CAFE across the lane at x 9.5: a shopfront model with our own sign, or a built front
  const CX = 10.6, CZ = -3.2; let shop = await A.loadModel('shopfront_wood').catch(() => null); const cg = new T.Group(); cg.position.set(CX, 0, CZ); cg.rotation.y = -PI / 2 + 0.25; g.add(cg);
  if (shop) { const bb = new T.Box3().setFromObject(shop), c = bb.getCenter(new T.Vector3()); shop.position.x -= c.x; shop.position.z -= bb.max.z; cg.add(shop); } else { const ck = makeKit(T, cg); ck.box(5.6, 4.4, 4, std(T, '#5a8ac8'), 0, 2.2, -2, { r: 0.02 }); ck.box(2.4, 1.8, 0.06, glass, -1.2, 1.5, 0.02); ck.box(1.0, 2.1, 0.06, std(T, '#2a3a4a'), 1.4, 1.05, 0.02); }
  const csign = new T.Mesh(new T.PlaneGeometry(3.4, 0.66), printed(T, signTex(T, 'CORNER CAFE', { w: 1200, h: 230, bg: '#2a6a4a', fg: '#fbf4e2', px: 150, border: '#fbf4e2' }))); csign.position.set(0, 3.55, 0.12); cg.add(csign);
  noChk(cg);
  const ud = { kind: 'school05', classes: { stone: [brick, conc], wood: [wood, woodD], paint: [white, glass], metal: [iron, fence], grit: [asph] }, mirror: [], skipTone: [] };
  ud.update = (t) => { tr.rotation.z = 0.02 * Math.sin(t * 1.4); tr.rotation.x = 0.015 * Math.sin(t * 1.9); };
  ud.marks = { table: V3(T, 0, 0, 0), kid: V3(T, 0.35, 0, 1.05), swap: [V3(T, -1.25, 0, 1.0), V3(T, 1.55, 0, 1.0)], cafe: cg.localToWorld(V3(T, 1.4, 0, 0.6)), cafeYaw: -PI / 2 + 0.25, owner: cg.localToWorld(V3(T, 1.2, 0, 1.4)) };
  ud.cafeG = cg; g.userData = ud; g.updateMatrixWorld(true); ud.marks.cafe = cg.localToWorld(V3(T, 1.4, 0, 0.6)); ud.marks.owner = cg.localToWorld(V3(T, 0.6, 0, 1.6)); return g; }
