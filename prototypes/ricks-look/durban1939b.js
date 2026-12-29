// READY: mapSA station39 linerSet lounge39 groundStandIn props cast  (agent B, ep 061 "The longest cricket match ever was ended by a boat", beats 7-14)
// Second-half sets and props for the Timeless Test (Durban, March 1939). Ricks look: painted canvas textures (kit.js paint), bevelled
// shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up, unless said.
// Every set(q) / update is a pure function of its arguments (frames render out of order). No real logos, no real ship names.
//
//   import * as DB from '../../prototypes/ricks-look/durban1939b.js';
// ---- SETS (Groups for X.addSet) ----
//   DB.mapSA(T)  INDOOR "graphic": a table-top map of South Africa. 1 unit ~ 63 miles, north = -z. userData.set({ t, route (0..1 of the
//     dashed Durban -> Cape Town railway drawn), train (0..1 along it; < 0 hidden), lab (1000 MILES label pop 0..1), ship (liner pop 0..1),
//     pd / pc (pulse rings at Durban / Cape Town 0..1), names (city labels 0..1) }). marks: durban, cape, mid (label spot), ship. DB.mapXZ(lon, lat).
//   DB.station39(T, A)  OUTDOOR ('day'): a 1939 platform along x (top y 0.9, edge z 0, rails at z -1.6 on y 0), an iron canopy on columns,
//     a brick station building at z +6.5 with a DURBAN board, benches, a luggage trolley, a hanging clock. userData.train(x) puts the
//     steam train (loco nose +x at x, carriages behind) and returns the chimney's world-ish local point; userData.chimney.
//     marks: guard (platform, near the loco), run0 / run1 (a run along the platform), board.
//   DB.linerSet(T)  OUTDOOR ('day' / 'sunset'): the invented liner SS GOLDEN CAPE (150 m, nose +x, waterline y 0, main deck y 13), the sea,
//     and a movable SHORE group (Cape Town quay, sheds, cranes, a flat-topped mountain). userData.shore(d) puts the shore d metres away
//     (0 = berthed at the port side, -z). userData.update(t) moves the sea. marks: rail (aft promenade rail, starboard), deckY, funnels[2]
//     (funnel tops, local), horn (whistle on the fore funnel), bow, stern.
//   DB.lounge39(T, A)  INDOOR: a cosy living room at night. A low coffee table (top 0.42) with a board game, snack wrappers everywhere,
//     a sofa and armchair, a doorway at the back (-z) with the hall lit, a wall clock and a FRI/SAT/SUN calendar by the door.
//     userData.set({ t, clock (hours 0..12), cal (0 FRI, 1 SAT, 2 SUN, fractional = page flipping), flop (0..1 the pieces jump) }).
//     marks: kid[0..2] (kneeling spots / sofa), mum (doorway), clock, table, board.
//   DB.groundStandIn(T)  OUTDOOR stand-in Kingsmead (grass, pitch, stumps, a low stand, a scoreboard block) until agent A is READY.
// ---- PROPS ----
//   ballCounter(T)  a big floating BALLS counter card: userData.set(n).     namePlate(T)  a black scoreboard panel EDRICH + runs: set(runs).
//   bigBoard(T)  stand-in main scoreboard: set({ runs, wkts, need, target }).   watch(T)  pocket watch with moving hands: set(t) (+ chain).
//   stamp(T)  red DRAW stamp card.   suitcase(T, col)  a 1930s case (handle at the origin, hangs -y).   gate(T)  ground gates with a NO TIME
//   LIMIT sign: userData.set({ open 0..1 (gates), sign (0 hung .. 1 fallen), cross 0..1 (red cross drawn), lock 0..1 }).
//   umbrella(T, col)  open umbrella (handle at origin, canopy +y).   miniTrain(T)   miniLiner(T)  (map tokens)
// ---- PEOPLE (makeSticky specs; stand-ins until A's cast1939 is READY) ----
//   englandSpec(i), bowlerSpec(), batterSpec(), captainSpec(), saCaptainSpec(), guardSpec(), kidSpec(i), mumSpec(), groundsmanSpec()

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
export const label = labelSprite;

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const SERIF = (s, w = 700) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, depthWrite: !o.alpha, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.emis ? '#ffffff' : '#000000', emissiveMap: o.emis ? tex : null, emissiveIntensity: o.emis ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };

function mats(T) { return cache(T, 'mats61b', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.7, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const brick = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#b8603e'; x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const ox = (j % 2) * 16; x.fillStyle = sh('#b8603e', 0.82 + r() * 0.3); x.fillRect(i * 32 + ox + 2, j * 16 + 2, 28, 12); hx.fillStyle = '#a0a0a0'; hx.fillRect(i * 32 + ox + 2, j * 16 + 2, 28, 12); }
    x.fillStyle = 'rgba(240,226,200,.5)'; for (let j = 0; j <= 16; j++) x.fillRect(0, j * 16, w, 2); hx.fillStyle = '#404040'; for (let j = 0; j <= 16; j++) hx.fillRect(0, j * 16, w, 2); }, { strength: 1.4 });
  const planks = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(41); for (let i = 0; i < 8; i++) { x.fillStyle = sh('#c89a62', 0.88 + r() * 0.2); x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(60,34,14,.55)'; x.fillRect(0, i * 32, w, 3); hx.fillStyle = '#404040'; hx.fillRect(0, i * 32, w, 3);
    for (let k = 0; k < 6; k++) { x.strokeStyle = `rgba(90,54,24,${0.1 + r() * 0.12})`; x.lineWidth = 1.5; x.beginPath(); const v = i * 32 + 6 + r() * 20; x.moveTo(0, v); x.bezierCurveTo(w * 0.3, v + 3, w * 0.6, v - 3, w, v + 1); x.stroke(); } x.fillStyle = 'rgba(40,20,6,.5)'; x.fillRect(r() * w, i * 32, 3, 32); } }, { strength: 1.0 });
  const flags = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(43); x.fillStyle = '#a8a49a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = sh('#a8a49a', 0.88 + r() * 0.2); x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } x.fillStyle = 'rgba(60,60,60,.4)'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64, 0, 2, h); x.fillRect(0, i * 64, w, 2); } hx.fillStyle = '#505050'; for (let i = 0; i <= 4; i++) { hx.fillRect(i * 64, 0, 3, h); hx.fillRect(0, i * 64, w, 3); } }, { strength: 1.0 });
  const ballast = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(44); x.fillStyle = '#7a746c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const c = r(); x.fillStyle = c < 0.4 ? '#5e5a54' : c < 0.8 ? '#9a948a' : '#6a5a4a'; const s = 2 + r() * 4; x.fillRect(r() * w, r() * h, s, s); hx.fillStyle = c < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * w, r() * h, s, s); } }, { strength: 1.6 });
  const paper = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(45); x.fillStyle = '#e9d9b4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(120,80,40,${0.05 + r() * 0.08})`; x.lineWidth = 4 + r() * 10; x.beginPath(); x.moveTo(0, r() * h); x.lineTo(w, r() * h); x.stroke(); }
    x.fillStyle = '#b8402e'; for (let i = 0; i < 3; i++) x.fillRect(0, 40 + i * 90, w, 10); x.fillStyle = 'rgba(255,240,200,.45)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(32 + i * 64, 32 + j * 64, 10, 0, TAU); x.fill(); } }, { strength: 0.5 });
  const carpet = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(46); x.fillStyle = '#8a2e3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8a83a'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = '#2a4a6a'; x.lineWidth = 6; x.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 4; i++) { x.fillStyle = '#d8a83a'; x.beginPath(); x.moveTo(w / 2, 60 + i * 0); x.lineTo(w / 2 + 50, h / 2); x.lineTo(w / 2, h - 60); x.lineTo(w / 2 - 50, h / 2); x.closePath(); x.fill(); } for (let i = 0; i < 1500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.6 });
  const wallp = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#e8d8a8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(160,110,60,.22)'; x.fillRect(i * 32 + 10, 0, 10, h); } x.fillStyle = 'rgba(190,80,70,.35)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(i * 64 + 32 + (j % 2) * 16, j * 64 + 32, 7, 0, TAU); x.fill(); } }, { strength: 0.3 });
  const wood = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(47); x.fillStyle = '#8a5a30'; x.fillRect(0, 0, w, h); for (let k = 0; k < 30; k++) { x.strokeStyle = `rgba(50,25,8,${0.06 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 8, w * 0.6, s - 8, w, s + 2); x.stroke(); } }, { strength: 0.6 });
  const grass = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(48); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#5aa83e' : '#4e9a36'; x.fillRect(0, i * 32, w, 32); } for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(20,60,10,.12)' : 'rgba(200,240,120,.1)'; x.fillRect(r() * w, r() * h, 2, 3); } }, { strength: 0.5 });
  return { S, brick: X(brick, { roughness: 0.9 }), planks: X(planks, { roughness: 0.8 }), flags: X(flags, { roughness: 0.9 }), ballast: X(ballast, { roughness: 0.95 }), paper: X(paper, { roughness: 0.85 }), carpet: X(carpet, { roughness: 0.95 }), wallp: X(wallp, { roughness: 0.9 }), wood: X(wood, { roughness: 0.6 }), grass: X(grass, { roughness: 0.95 }),
    white: S({ color: '#f4f1ea', roughness: 0.6 }), cream: S({ color: '#efe2c0' }), black: S({ color: '#26222a', roughness: 0.5 }), hull: S({ color: '#2a2a30', roughness: 0.45 }), boot: S({ color: '#b8302a', roughness: 0.55 }),
    buff: S({ color: '#e0a43a', roughness: 0.5 }), red: S({ color: '#d8302a', roughness: 0.5 }), redD: S({ color: '#9a2a24' }), green: S({ color: '#2f7a4a' }), greenD: S({ color: '#1f5a3a' }), greenP: S({ color: '#3e8a5a', roughness: 0.6 }),
    iron: S({ color: '#3a4a44', roughness: 0.5, metalness: 0.3 }), steel: S({ color: '#8a8e96', roughness: 0.35, metalness: 0.6 }), rail: S({ color: '#9a9aa0', roughness: 0.3, metalness: 0.7 }), rust: S({ color: '#8a5a3a', roughness: 0.8 }),
    sleeper: S({ color: '#5a4030', roughness: 0.9 }), concrete: S({ color: '#c8c2b4', roughness: 0.9 }), concreteD: S({ color: '#9a948a', roughness: 0.9 }), brass: S({ color: '#e0b04a', roughness: 0.3, metalness: 0.75 }),
    gold: S({ color: '#f0c040', roughness: 0.25, metalness: 0.8 }), glass: S({ color: '#bcd8ec', roughness: 0.15, metalness: 0.1 }), glassD: S({ color: '#2a3a4a', roughness: 0.2 }), lamp: new T.MeshBasicMaterial({ color: '#fff2c8', toneMapped: false }),
    yellow: S({ color: '#ffd23a' }), blue: S({ color: '#2a6ad8' }), blueD: S({ color: '#1f3a6a' }), orange: S({ color: '#ff8a2a' }), teal: S({ color: '#2ab0a8' }), purple: S({ color: '#8a4ad8' }), pink: S({ color: '#ff7aa8' }),
    leaf: S({ color: '#3f8a3e', roughness: 0.85, flatShading: true }), leaf2: S({ color: '#5aa84a', roughness: 0.85, flatShading: true }), bark: S({ color: '#7a5a3a', roughness: 0.95 }),
    rock: S({ color: '#8a8078', roughness: 0.95, flatShading: true }), rockD: S({ color: '#6a625c', roughness: 0.95, flatShading: true }), mountain: S({ color: '#7a8a7a', roughness: 0.95, flatShading: true }),
    sky: new T.MeshBasicMaterial({ color: '#cfe6ff', toneMapped: false }), night: new T.MeshBasicMaterial({ color: '#1a2450', toneMapped: false }), hallL: new T.MeshBasicMaterial({ color: '#ffe8b0', toneMapped: false }),
    sofa: S({ color: '#4a7a8a', roughness: 0.9 }), cushion: S({ color: '#e0a43a', roughness: 0.95 }), cushion2: S({ color: '#c8504a', roughness: 0.95 }) }; }); }
export const MATS = mats;

// ================================================================= PEOPLE =============================================
// England 1939: cream flannels and shirts, a dark blue cap (flatcap + bill), sleeves rolled. SA: a green cap.
const WHITES = (seed, o = {}) => ({ bean: true, seed, hat: 'flatcap', hatC: o.cap || '#1f2f5a', hair: o.hair || '#3a2416', hairStyle: 'side', brows: o.brows || 'thick', browC: o.browC,
  costume: { base: '#f2ecd8', collar: '#ffffff', belt: o.belt || '#1f2f5a', trousers: '#ece4cc', seed, ...(o.costume || {}) }, sleeve: o.sleeve || '#f2ecd8', legC: '#e2d8bc', shoe: '#f2efe6', ...(o.extra || {}) });
export const englandSpec = (i = 0) => WHITES(6101 + i, { hair: ['#3a2416', '#c08a3a', '#1f1512', '#7a4420'][i % 4] });
export const bowlerSpec = () => WHITES(6110, { hair: '#2a1a12', extra: { wide: 0.96, tache: false } });
export const batterSpec = () => WHITES(6111, { hair: '#7a4420', extra: { wide: 1.04 } });
export const captainSpec = () => WHITES(6112, { hair: '#5a4a3a', extra: { tache: true, tacheC: '#4a3a2a', wide: 1.08 }, costume: { base: '#1f2f5a', coat: '#1f2f5a', collar: '#ffffff', buttons: '#e0b04a', stripes: undefined }, sleeve: '#1f2f5a' });
export const saCaptainSpec = () => WHITES(6113, { cap: '#1f6a3a', hair: '#2a1a12', belt: '#1f6a3a', extra: { wide: 1.05 } });
export const guardSpec = () => ({ bean: true, seed: 6120, hat: 'flatcap', hatC: '#1f2a3a', hair: '#8a8a8a', hairStyle: 'side', tache: true, tacheC: '#8a8a8a', costume: { base: '#1f2a3a', coat: '#1f2a3a', buttons: '#e0b04a', collar: '#f4f1e8', seed: 6120 }, sleeve: '#1f2a3a', legC: '#1f2a3a' });
export const kidSpec = (i = 0) => ({ bean: true, seed: 6130 + i, hat: 'none', hair: ['#c86a2a', '#2a1a12', '#e0b060'][i % 3], hairStyle: ['bowl', 'bob', 'side'][i % 3],
  costume: { base: ['#2a6ad8', '#ff7aa8', '#ffd23a'][i % 3], stripes: ['#ffffff', '#ffffff', '#2a6ad8'][i % 3], stripeN: 5, trousers: ['#3a4a7a', '#5a3a6a', '#2a5a4a'][i % 3], seed: 6130 + i }, sleeve: ['#2a6ad8', '#ff7aa8', '#ffd23a'][i % 3], legC: ['#3a4a7a', '#5a3a6a', '#2a5a4a'][i % 3] });
export const mumSpec = () => ({ bean: true, seed: 6140, hat: 'none', hair: '#5a2a1a', hairStyle: 'bun', costume: { base: '#8a4ad8', collar: '#ffffff', trousers: '#2a2a4a', seed: 6140 }, sleeve: '#8a4ad8', legC: '#2a2a4a' });
export const groundsmanSpec = () => ({ bean: true, seed: 6150, hat: 'flatcap', hatC: '#5a4a3a', hair: '#a8a4a0', hairStyle: 'side', tache: true, tacheC: '#c8c4bc', costume: { base: '#6a5a3a', coat: '#6a5a3a', collar: '#e8e0cc', buttons: '#3a2a1a', seed: 6150 }, sleeve: '#6a5a3a', legC: '#3a3428' });

// ================================================================= LIGHT ==============================================
const L_MAP = { tone: { lit: [1.5, 1.5, 1.5], shade: [0.72, 0.74, 0.8], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.9, spec: 0.3 }, head: [1, 1, 1],
  env: { hemi: ['#ffffff', '#a8b8d0', 1.5], sun: ['#fff6e8', 2.2], fill: 0.6, lamps: 0, envI: 0.3, fog: ['#123a5a', 200, 600], exp: 0.74 } };
const L_LOUNGE = { tone: { lit: [1.5, 1.36, 1.18], shade: [0.6, 0.52, 0.62], lift: [0.035, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.95, 0.86],
  env: { hemi: ['#ffe8c8', '#8a6a5a', 1.3], sun: ['#ffd8a0', 2.3], fill: 0.5, lamps: 1, envI: 0.3, fog: ['#3a2a28', 30, 120], exp: 0.74 } };
export const LIGHTS = { map: L_MAP, lounge: L_LOUNGE };

// ================================================================= MAP ================================================
export const mapXZ = (lon, lat) => [(lon - 24.5) * 0.95, (-lat - 29.0) * 1.1];
const SA = [[16.45, -28.63], [16.8, -29.4], [17.1, -30.0], [17.6, -31.0], [18.2, -31.9], [18.3, -32.6], [17.9, -32.8], [18.1, -33.2], [18.45, -33.9], [18.35, -34.15], [18.48, -34.36], [18.8, -34.1], [19.1, -34.3], [19.4, -34.6], [20.0, -34.83],
  [20.7, -34.45], [21.5, -34.4], [22.1, -34.2], [23.0, -34.05], [23.6, -34.05], [24.8, -34.2], [25.6, -34.0], [26.5, -33.75], [27.5, -33.2], [28.2, -32.7], [29.0, -32.0], [29.6, -31.5], [30.3, -30.9], [30.9, -30.0], [31.05, -29.85], [31.4, -29.4],
  [32.0, -28.8], [32.4, -28.2], [32.6, -27.4], [32.9, -26.86], [32.1, -26.8], [31.9, -27.3], [31.3, -27.3], [30.8, -26.7], [30.8, -26.0], [31.1, -25.7], [31.9, -25.95], [32.0, -25.4], [31.9, -24.4], [31.6, -23.2], [31.3, -22.4], [30.3, -22.3],
  [29.4, -22.15], [28.6, -22.6], [27.7, -23.4], [26.9, -24.4], [26.0, -24.9], [25.6, -25.6], [24.5, -25.8], [23.2, -25.3], [22.6, -25.8], [22.0, -26.6], [21.2, -26.85], [20.6, -26.5], [20.0, -24.75], [20.0, -28.4], [19.0, -28.8], [18.2, -28.9], [17.4, -28.6], [16.9, -28.1]];
const NEIGH = [[16.45, -28.63], [15.6, -27.2], [15.1, -26.5], [14.6, -24.5], [14.4, -22.8], [13.8, -21.0], [13.0, -19.0], [12.0, -16.0], [12.0, -12.0], [42.0, -12.0], [40.5, -15.5], [37.0, -18.5], [35.4, -21.5], [35.5, -24.0], [33.5, -25.4], [32.9, -26.86]];
const LESOTHO = [[27.0, -29.6], [27.5, -29.0], [28.0, -28.7], [28.6, -28.6], [29.2, -28.9], [29.4, -29.5], [28.9, -30.1], [28.2, -30.6], [27.5, -30.6], [27.0, -30.2]];
const ROUTE = [[31.03, -29.86], [30.6, -29.7], [30.4, -29.6], [30.0, -29.0], [29.8, -28.56], [29.1, -28.3], [28.3, -28.23], [27.2, -28.6], [26.2, -29.12], [25.7, -30.27], [24.95, -31.18], [24.0, -30.65], [23.4, -31.5], [22.58, -32.35], [21.4, -32.9], [20.4, -33.3], [19.45, -33.65], [18.9, -33.8], [18.42, -33.92]];
export function mapSA(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'mapSA'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(61);
  // the sea: chart blue with painted wave strokes, drifting with t
  const seaT = K.paint(T, 512, 512, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a86d0'); g.addColorStop(1, '#4a9ee2'); x.fillStyle = g; x.fillRect(0, 0, w, h); const rr = K.rng(3);
    for (let i = 0; i < 170; i++) { const u = rr() * w, v = rr() * h, l = 20 + rr() * 40; x.strokeStyle = `rgba(255,255,255,${0.12 + rr() * 0.16})`; x.lineWidth = 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 8, u + l, v); x.stroke(); } }, { strength: 0.3, rx: 7, ry: 7 });
  const sea = k.mesh(new T.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: seaT.map, roughness: 0.5 }), 0, 0, 0, { cast: false, ink: 'none' }); sea.userData.noCheck = true;
  const shapeOf = (pts) => { const s = new T.Shape(); pts.forEach(([lo, la], i) => { const [x, z] = mapXZ(lo, la); if (!i) s.moveTo(x, -z); else s.lineTo(x, -z); }); s.closePath(); return s; };
  const ex = (s, h, m, y = 0) => { const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.05, bevelSegments: 1, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return k.mesh(g, m, 0, y, 0, { ink: 'box' }); };
  const fields = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(9), cols = ['#a8c05a', '#c8b868', '#8ab04a', '#d8c278', '#b8c868', '#9ab858']; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = cols[Math.floor(rr() * cols.length)]; x.fillRect(i * 64 + (rr() - 0.5) * 6, j * 64 + (rr() - 0.5) * 6, 66, 66); }
    x.strokeStyle = 'rgba(90,90,40,.45)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 6, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64 - 6); x.stroke(); } }, { strength: 0.5 });
  fields.map.wrapS = fields.map.wrapT = T.RepeatWrapping;
  const landM = new T.MeshStandardMaterial({ map: fields.map, roughness: 0.9 });
  const nb = ex(shapeOf(NEIGH), 0.12, M.S({ color: '#d8cfa8', roughness: 0.95 }), 0); nb.userData.noCheck = true;
  const sand = ex(shapeOf(SA), 0.1, M.S({ color: '#f0dca0', roughness: 0.9 }), 0); sand.scale.set(1.012, 1, 1.012); sand.userData.noCheck = true;
  const land = ex(shapeOf(SA), 0.3, landM, 0); land.userData.noCheck = true;
  { const uv = land.geometry.attributes.uv, p = land.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.12, p.getZ(i) * 0.12); uv.needsUpdate = true; }
  const les = ex(shapeOf(LESOTHO), 0.42, M.S({ color: '#6a9a4a', roughness: 0.9, flatShading: true }), 0); les.userData.noCheck = true;
  // mountains (the Drakensberg along the east, a few ranges in the Cape), little towns and trees
  const peak = (x, z, s, m) => { const g = new T.ConeGeometry(0.45 * s, 0.7 * s, 5); const q = k.mesh(g, m, x, 0.3 + 0.35 * s, z, { rot: [0, r() * 3, 0] }); q.userData.noCheck = true; };
  for (let i = 0; i < 9; i++) { const [x, z] = mapXZ(28.6 + i * 0.25 + (r() - 0.5) * 0.3, -28.2 - i * 0.28 - r() * 0.3); peak(x, z, 0.7 + r() * 0.5, i % 2 ? M.rock : M.rockD); }
  for (let i = 0; i < 8; i++) { const [x, z] = mapXZ(19.2 + i * 0.6 + (r() - 0.5) * 0.4, -33.3 + (r() - 0.5) * 0.4); peak(x, z, 0.5 + r() * 0.4, i % 2 ? M.rock : M.rockD); }
  const house = (x, z, s = 1) => { const g = k.group(x, 0.3, z, r() * 0.8); k.box(0.22 * s, 0.16 * s, 0.18 * s, r() < 0.5 ? M.white : M.cream, 0, 0.08 * s, 0, { p: g, r: 0.01 }); k.box(0.24 * s, 0.05 * s, 0.2 * s, r() < 0.6 ? M.redD : M.red, 0, 0.18 * s, 0, { p: g, r: 0.01 }); };
  const tree = (x, z, s = 1) => { k.cyl(0.02 * s, 0.03 * s, 0.14 * s, M.bark, x, 0.37 * s, z, { seg: 6 }); k.sph(0.11 * s, r() < 0.5 ? M.leaf : M.leaf2, x, 0.3 + 0.2 * s, z, { seg: 7, seg2: 5 }); };
  const inSA = (x, z) => { let c = false; const P = SA.map(([lo, la]) => mapXZ(lo, la)); for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  for (let i = 0; i < 90; i++) { const x = -8 + r() * 16, z = -5 + r() * 11; if (!inSA(x, z)) continue; if (r() < 0.35) house(x, z, 0.8 + r() * 0.5); else tree(x, z, 0.8 + r() * 0.5); }
  // cities: a cluster of houses and a red pin with a pulse ring
  const D = V(...[mapXZ(31.03, -29.86)].map(([x, z]) => [x, 0.3, z])[0]), CT = V(...[mapXZ(18.42, -33.92)].map(([x, z]) => [x, 0.3, z])[0]);
  for (const c of [D, CT]) for (let i = 0; i < 9; i++) house(c.x - 0.35 + (i % 3) * 0.24 - (c === D ? 0.25 : -0.15), c.z - 0.45 + Math.floor(i / 3) * 0.22, 1.0);
  const pinM = M.S({ color: '#e02a24', roughness: 0.35, emissive: '#5a0a08', emissiveIntensity: 0.3 });
  const pin = (c) => { const g = k.group(c.x, 0.3, c.z, 0); g.userData.keep = true; k.cyl(0.03, 0.03, 0.7, M.white, 0, 0.35, 0, { p: g, seg: 8 }); k.sph(0.16, pinM, 0, 0.78, 0, { p: g, seg: 16 }); return g; };
  pin(D); pin(CT);
  const ringM = () => new T.MeshBasicMaterial({ color: '#ffd23a', toneMapped: false, transparent: true, opacity: 1, depthWrite: false });
  const ring = (c) => { const m = k.mesh(new T.TorusGeometry(0.5, 0.05, 8, 40).rotateX(-Math.PI / 2), ringM(), c.x, 0.34, c.z, { cast: false, ink: 'none', keep: true }); m.userData.noCheck = true; return m; };
  const RD = ring(D), RC = ring(CT);
  { const tx = canvasTex(T, 1400, 256, (x, w, h) => { stencil(x, 'SOUTH AFRICA', w / 2, h / 2, 150, '#ffffff', { stroke: '#4a6a2a', sw: 22 }); }); const p = plane(T, 7.0, 1.28, tx, { alpha: true }); p.rotation.x = -Math.PI / 2; const [x, z] = mapXZ(23.6, -29.0); p.position.set(x, 0.33, z); root.add(p); }
  { const tx = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'INDIAN OCEAN', w / 2, h / 2, 110, 'rgba(255,255,255,.85)', {}); }); const p = plane(T, 5.0, 1.25, tx, { alpha: true }); p.rotation.x = -Math.PI / 2; p.position.set(8.5, 0.02, 7.5); root.add(p);
    const tx2 = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'ATLANTIC OCEAN', w / 2, h / 2, 100, 'rgba(255,255,255,.85)', {}); }); const p2 = plane(T, 5.0, 1.25, tx2, { alpha: true }); p2.rotation.x = -Math.PI / 2; p2.position.set(-11.5, 0.02, 2.0); root.add(p2); }
  // a few boats on the sea
  for (let i = 0; i < 7; i++) { const x = -16 + r() * 32, z = 6 + r() * 6; const g = k.group(x, 0, z, r() * 3); k.box(0.36, 0.08, 0.12, M.white, 0, 0.04, 0, { p: g, r: 0.03 }); k.box(0.12, 0.1, 0.08, M.red, -0.04, 0.12, 0, { p: g, r: 0.02 }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  // the railway: dashes along the route's arc length
  const RP = ROUTE.map(([lo, la]) => { const [x, z] = mapXZ(lo, la); return V(x, 0.33, z); }), SEG = [], L0 = [0]; for (let i = 1; i < RP.length; i++) { SEG.push(RP[i].distanceTo(RP[i - 1])); L0.push(L0[i - 1] + SEG[i - 1]); } const LEN = L0.at(-1);
  const along = (u) => { const d = clamp(u) * LEN; let i = 1; while (i < RP.length - 1 && L0[i] < d) i++; const a = RP[i - 1], b = RP[i], f = (d - L0[i - 1]) / Math.max(1e-6, L0[i] - L0[i - 1]); return { p: a.clone().lerp(b, clamp(f)), yaw: Math.atan2(b.x - a.x, b.z - a.z) }; };
  const ND = 70, dashG = new T.Group(); dashG.userData.keep = true; root.add(dashG); const dm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.25 }), dm2 = new T.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.5 });
  for (let i = 0; i < ND; i++) { const q = along((i + 0.5) / ND), b = new T.Mesh(new T.BoxGeometry(0.1, 0.06, LEN / ND * 0.55), i % 2 ? dm : dm2); b.position.copy(q.p).add(V(0, 0.02, 0)); b.rotation.y = q.yaw; b.userData.noCheck = true; b.userData.inkClass = 'hidden'; b.castShadow = false; dashG.add(b); }
  const lab = (text, o2 = {}) => { const s = labelSprite(T, text, { fill: o2.fill || '#ffffff', h: o2.h ?? 0.75, bg: o2.bg, stroke: o2.stroke }); root.add(s); s.userData.keep = true; return s; };
  const SD = lab('DURBAN', { h: 0.42 }), SC = lab('CAPE TOWN', { h: 0.42 }), SM = lab('1000 MILES', { fill: '#ffd23a', h: 0.7 });
  const show = (s, k01, p) => { s.visible = k01 > 0.01; if (!s.visible) return; s.position.copy(p); s.scale.copy(s.userData.base).multiplyScalar(Math.max(0.001, k01)); };
  const TR = miniTrain(T); root.add(TR); const LN = miniLiner(T); root.add(LN); const SHIP = V(CT.x - 0.9, 0, CT.z - 1.25);
  // puffs: small white balls, phase from t (pure)
  const puffM = new T.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.9, transparent: true, opacity: 0.95 }), PUFFS = [];
  for (let i = 0; i < 10; i++) { const m = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), puffM.clone()); m.userData.noCheck = true; m.userData.inkClass = 'hidden'; m.castShadow = false; root.add(m); PUFFS.push(m); }
  const puffAt = (list, src, t, P, rise, drift) => list.forEach((m, i) => { const k01 = (((t / P) + i / list.length) % 1 + 1) % 1; m.visible = true; m.position.copy(src).add(V(drift.x * k01, rise * k01, drift.z * k01)); m.scale.setScalar(0.5 + 2.2 * k01); m.material.opacity = 0.95 * Math.min(1, (1 - k01) * 2); });
  const set = (q = {}) => { const t = q.t ?? 0; seaT.map.offset.set(t * 0.012, t * 0.007);
    const kr = clamp(q.route ?? 0); dashG.children.forEach((b, i) => { b.visible = (i + 0.5) / ND <= kr; }); dashG.visible = kr > 0;
    const tr = q.train ?? -1; TR.visible = tr >= 0; if (TR.visible) { const a = along(tr), b = along(Math.min(1, tr + 0.01)); TR.position.copy(a.p).add(V(0, 0.02, 0)); TR.rotation.y = Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z) - Math.PI / 2; TR.updateMatrixWorld(true); }
    const ks = clamp(q.ship ?? 0); LN.visible = ks > 0.01; if (LN.visible) { LN.position.copy(SHIP).add(V(0, 0.01 + 0.03 * Math.sin(t * 2.2), 0)); LN.rotation.set(0.03 * Math.sin(t * 1.7), 0.5, 0.02 * Math.sin(t * 2.3)); LN.scale.setScalar(Math.max(0.01, ks * (1 + 0.15 * Math.exp(-Math.max(0, ks - 0.99) * 9)))); LN.updateMatrixWorld(true); }
    const pT = TR.visible ? TR.localToWorld(V(0.32, 0.36, 0)) : null, pL = LN.visible ? LN.localToWorld(V(0.05, 0.7, 0)) : null;
    if (pT && pL) { puffAt(PUFFS.slice(0, 5), root.worldToLocal(pT), t, 1.1, 0.8, V(-0.2, 0, 0.1)); puffAt(PUFFS.slice(5), root.worldToLocal(pL), t, 1.6, 1.1, V(0.4, 0, 0.2)); }
    else if (pT) puffAt(PUFFS, root.worldToLocal(pT), t, 1.1, 0.8, V(-0.2, 0, 0.1)); else if (pL) puffAt(PUFFS, root.worldToLocal(pL), t, 1.6, 1.1, V(0.4, 0, 0.2)); else PUFFS.forEach(m => (m.visible = false));
    const pd = q.pd ?? 0, pc = q.pc ?? 0; RD.visible = pd > 0; RD.scale.setScalar(0.6 + 1.6 * ((t * 0.9) % 1)); RD.material.opacity = (1 - (t * 0.9) % 1) * pd; RC.visible = pc > 0; RC.scale.setScalar(0.6 + 1.6 * ((t * 0.9 + 0.5) % 1)); RC.material.opacity = (1 - (t * 0.9 + 0.5) % 1) * pc;
    const kn = q.names ?? 1; show(SD, kn, D.clone().add(V(-0.5, 1.2, 0))); show(SC, kn, CT.clone().add(V(0.9, 1.2, 0))); const mid = along(0.55).p; show(SM, q.lab ?? 0, mid.clone().add(V(0, 1.4, 0))); };
  set({});
  const light = JSON.parse(JSON.stringify(L_MAP));
  root.userData = { kind: 'mapSA', indoor: true, light, sunDir: V(-0.3, 0.85, 0.4).normalize(), lamps: [], fog: light.env.fog, noClouds: true, noSky: true, sky: '#123a5a', set, along, marks: { durban: D, cape: CT, ship: SHIP, mid: along(0.55).p } };
  return root; }
// map tokens (about 0.7 units long)
export function miniTrain(T) { const M = mats(T), g = new T.Group(); g.name = 'miniTrain'; const k = makeKit(T, g);
  k.box(0.36, 0.1, 0.16, M.black, 0.1, 0.1, 0, { r: 0.02 }); k.cyl(0.07, 0.07, 0.3, M.black, 0.16, 0.2, 0, { rot: [0, 0, Math.PI / 2], seg: 12 }); k.cyl(0.03, 0.04, 0.1, M.black, 0.28, 0.3, 0, { seg: 8 }); k.box(0.12, 0.14, 0.16, M.redD, -0.02, 0.25, 0, { r: 0.02 });
  for (const x of [-0.22, -0.48]) { k.box(0.24, 0.16, 0.15, M.greenD, x, 0.15, 0, { r: 0.02 }); k.box(0.25, 0.03, 0.16, M.black, x, 0.245, 0, { r: 0.01 }); }
  g.traverse(q => { if (q.isMesh) { q.userData.noCheck = true; } }); g.userData.keep = true; return g; }
export function miniLiner(T) { const M = mats(T), g = new T.Group(); g.name = 'miniLiner'; const k = makeKit(T, g);
  const s = new T.Shape(); s.moveTo(-0.5, -0.1); s.lineTo(0.3, -0.12); s.quadraticCurveTo(0.62, -0.05, 0.66, 0); s.quadraticCurveTo(0.62, 0.05, 0.3, 0.12); s.lineTo(-0.5, 0.1); s.quadraticCurveTo(-0.58, 0, -0.5, -0.1);
  const hg = new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); k.mesh(hg, M.hull, 0, 0, 0, {}); k.box(0.7, 0.1, 0.17, M.white, -0.05, 0.21, 0, { r: 0.02 }); k.box(0.4, 0.08, 0.13, M.white, -0.05, 0.3, 0, { r: 0.02 });
  for (const x of [-0.12, 0.08]) { k.cyl(0.04, 0.045, 0.22, M.red, x, 0.44, 0, { seg: 10 }); k.cyl(0.042, 0.042, 0.05, M.black, x, 0.54, 0, { seg: 10 }); }
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); g.userData.keep = true; return g; }

// ================================================================= STATION 1939 =======================================
export async function station39(T, A) { const M = mats(T), root = new T.Group(); root.name = 'station39'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(62);
  const PX0 = -40, PX1 = 40, PH = 0.9, PZ1 = 6.2, RZ = -1.6, G2 = 0.535;   // platform x range, height, back; track centre z, half gauge (Cape gauge 1067 mm)
  // ground beyond, ballast bed, sleepers, rails (two tracks: ours and one beyond)
  k.box(200, 0.1, 120, M.grass, 0, -0.25, -40, { r: 0, cast: false, uv: [6, 6] });
  for (const tz of [RZ, RZ - 4.6]) { k.box(PX1 - PX0 + 60, 0.22, 3.4, M.ballast, 0, -0.11, tz, { r: 0, cast: false, uv: [2, 2] }); for (let x = PX0 - 28; x <= PX1 + 28; x += 0.75) k.box(0.22, 0.1, 2.0, M.sleeper, x, 0.0, tz, { r: 0.01, cast: false });
    for (const s of [-1, 1]) k.box(PX1 - PX0 + 56, 0.12, 0.07, M.rail, 0, 0.11, tz + s * G2, { r: 0.01, cast: false }); }
  // the platform: stone edge copings, paving, a white safety line
  k.box(PX1 - PX0, PH - 0.1, PZ1, M.concreteD, (PX0 + PX1) / 2, (PH - 0.1) / 2, PZ1 / 2, { r: 0.01 }); k.box(PX1 - PX0, 0.1, PZ1, M.flags, (PX0 + PX1) / 2, PH - 0.05, PZ1 / 2, { r: 0, uv: [1.5, 1.5] });
  k.box(PX1 - PX0, 0.12, 0.5, M.concrete, (PX0 + PX1) / 2, PH - 0.04, 0.25, { r: 0.02 }); k.box(PX1 - PX0, 0.012, 0.1, M.white, (PX0 + PX1) / 2, PH + 0.025, 0.65, { r: 0, ink: 'none' });
  // the station building: brick, arched doors and windows, a cornice; posters; the DURBAN board
  const BZ = PZ1 + 0.3, BH = 6.5; k.box(PX1 - PX0, BH, 0.6, M.brick, (PX0 + PX1) / 2, BH / 2, BZ, { r: 0, uv: [1.6, 1.6] }); k.box(PX1 - PX0, 0.3, 0.9, M.cream, (PX0 + PX1) / 2, BH, BZ - 0.1, { r: 0.03 }); k.box(PX1 - PX0, 0.4, 0.7, M.cream, (PX0 + PX1) / 2, PH + 0.2, BZ - 0.05, { r: 0.02 });
  for (let x = PX0 + 4; x < PX1 - 2; x += 6) { const door = (x / 6) % 2 === 0; const g = k.group(x, PH, BZ - 0.31, 0); k.box(1.7, door ? 2.8 : 1.9, 0.1, M.cream, 0, door ? 1.4 : 1.65, 0, { p: g, r: 0.03 }); k.box(1.4, door ? 2.6 : 1.6, 0.06, door ? M.greenD : M.glassD, 0, door ? 1.3 : 1.7, -0.04, { p: g, r: 0.01 });
    if (!door) for (const f of [-0.35, 0.35]) k.box(0.05, 1.6, 0.05, M.white, f, 1.7, -0.08, { p: g, r: 0 }); k.cyl(0.85, 0.85, 0.1, M.cream, 0, door ? 2.8 : 2.6, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 20 }); }
  const poster = (text, sub, col, x) => { const tx = canvasTex(T, 300, 420, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6dc'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = col; c.beginPath(); c.arc(w / 2, 170, 90, 0, TAU); c.fill(); c.fillStyle = '#fff6dc'; c.fillRect(40, 200, w - 80, 50); c.fillStyle = '#2a7a4a'; c.beginPath(); c.moveTo(40, 250); c.lineTo(130, 150); c.lineTo(200, 250); c.fill();
      stencil(c, text, w / 2, 310, 40, INKC, { max: w - 40 }); stencil(c, sub, w / 2, 360, 26, col, { max: w - 40 }); }); k.box(0.92, 1.28, 0.05, M.black, x, PH + 1.9, BZ - 0.33, { r: 0.01 }); const p = plane(T, 0.84, 1.2, tx); p.position.set(x, PH + 1.9, BZ - 0.36); p.rotation.y = Math.PI; root.add(p); };
  poster('SEE THE CAPE', 'BY RAIL', '#d8502a', -7); poster('TEA ROOM', 'OPEN 7 TILL 9', '#2a6ad8', 5); poster('SAIL HOME', 'FROM CAPE TOWN', '#1f6a3a', 11); poster('DRINK MORE MILK', 'IT DOES YOU GOOD', '#c8302a', -13);
  // the canopy: iron columns with brackets, a sloping roof, a wooden valance with a saw-tooth edge (solid geometry, not alpha)
  const CY = 4.4; for (let x = PX0 + 3; x <= PX1 - 3; x += 6) { k.cyl(0.11, 0.14, CY - PH, M.iron, x, PH + (CY - PH) / 2, 3.0, { seg: 12 }); k.cyl(0.2, 0.22, 0.3, M.iron, x, PH + 0.15, 3.0, { seg: 12 }); k.box(0.08, 0.08, 2.6, M.iron, x, CY - 0.2, 2.2, { r: 0.01 }); k.box(0.08, 0.7, 0.08, M.iron, x, CY - 0.55, 1.35, { r: 0.01, rot: [0.7, 0, 0] }); }
  k.box(PX1 - PX0, 0.16, 6.6, M.greenD, (PX0 + PX1) / 2, CY + 0.45, 3.2, { r: 0.01, rot: [-0.12, 0, 0] }); k.box(PX1 - PX0, 0.12, 6.4, M.cream, (PX0 + PX1) / 2, CY + 0.3, 3.2, { r: 0.01, rot: [-0.12, 0, 0], cast: false });
  { const s = new T.Shape(), W2 = (PX1 - PX0) / 2, n = 160; s.moveTo(-W2, 0.5); s.lineTo(W2, 0.5); for (let i = n; i >= 0; i--) { const x = -W2 + i * (2 * W2) / n; s.lineTo(x, i % 2 ? 0.0 : 0.22); } s.closePath(); const m = k.ext(s, 0.05, M.cream, (PX0 + PX1) / 2, CY - 0.15, -0.05, { bevel: 0.005 }); m.userData.noCheck = true;
    k.box(PX1 - PX0, 0.08, 0.1, M.greenD, (PX0 + PX1) / 2, CY + 0.38, -0.05, { r: 0.01 }); }
  // hanging clock, the station board, benches, a luggage trolley with trunks, milk churns, lamps, a water column
  const CLK = k.group(6, CY - 0.85, 2.0, 0); k.box(0.06, 0.5, 0.06, M.iron, 0, 0.55, 0, { p: CLK, r: 0 }); for (const s of [-1, 1]) { k.cyl(0.38, 0.38, 0.12, M.iron, 0, 0, s * 0.07, { p: CLK, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(0.32, 0.32, 0.02, M.white, 0, 0, s * 0.14, { p: CLK, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.box(0.03, 0.22, 0.01, M.black, 0, 0.09, s * 0.155, { p: CLK, r: 0, rot: [0, 0, 0.4] }); k.box(0.02, 0.28, 0.01, M.black, 0, 0.12, s * 0.16, { p: CLK, r: 0, rot: [0, 0, -2.1] }); }
  { const tx = canvasTex(T, 1024, 220, (x, w, h) => { x.fillStyle = '#1f3a6a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); stencil(x, 'DURBAN', w / 2, h / 2 + 6, 140, '#ffffff', { font: FONT(140) }); });
    const g = k.group(-1, PH, 1.4, 0); for (const s of [-1, 1]) k.cyl(0.06, 0.06, 2.6, M.iron, s * 1.5, 1.3, 0, { p: g, seg: 8 }); k.box(3.3, 0.74, 0.08, M.blueD, 0, 2.5, 0, { p: g, r: 0.02 }); const p = plane(T, 3.2, 0.68, tx); p.position.set(0, 2.5, -0.05); p.rotation.y = Math.PI; g.add(p); const p2 = plane(T, 3.2, 0.68, tx); p2.position.set(0, 2.5, 0.05); g.add(p2); }
  const bench = (x, z, ry) => { const g = k.group(x, PH, z, ry); k.box(1.8, 0.06, 0.42, M.wood, 0, 0.45, 0, { p: g, r: 0.01 }); k.box(1.8, 0.4, 0.05, M.wood, 0, 0.75, -0.22, { p: g, r: 0.01, rot: [-0.15, 0, 0] }); for (const s of [-1, 1]) { k.box(0.06, 0.45, 0.42, M.iron, s * 0.8, 0.225, 0, { p: g, r: 0.01 }); k.box(0.06, 0.4, 0.06, M.iron, s * 0.8, 0.65, -0.2, { p: g, r: 0.01 }); } };
  bench(-4, 5.2, Math.PI); bench(14, 5.2, Math.PI); bench(-18, 5.2, Math.PI);
  { const g = k.group(-9, PH, 4.0, 0.2); k.box(2.2, 0.1, 1.0, M.wood, 0, 0.45, 0, { p: g, r: 0.01 }); for (const sx of [-0.85, 0.85]) for (const sz of [-0.4, 0.4]) k.cyl(0.18, 0.18, 0.06, M.iron, sx, 0.2, sz, { p: g, rot: [Math.PI / 2, 0, 0], seg: 12 }); k.box(0.06, 0.8, 1.0, M.iron, 1.1, 0.85, 0, { p: g, r: 0.01 });
    const cols = [M.redD, M.blueD, M.wood, M.greenD, M.rust]; for (let i = 0; i < 6; i++) k.box(0.6 + r() * 0.3, 0.3 + r() * 0.2, 0.42, cols[i % 5], -0.6 + (i % 3) * 0.6, 0.62 + Math.floor(i / 3) * 0.42, (r() - 0.5) * 0.3, { p: g, r: 0.04 }); }
  for (let i = 0; i < 3; i++) { const g = k.group(18 + i * 0.5, PH, 4.8 + (i % 2) * 0.3, 0); k.cyl(0.2, 0.24, 0.6, M.steel, 0, 0.3, 0, { p: g, seg: 14 }); k.cyl(0.13, 0.2, 0.2, M.steel, 0, 0.7, 0, { p: g, seg: 14 }); k.cyl(0.14, 0.14, 0.05, M.steel, 0, 0.82, 0, { p: g, seg: 14 }); }
  for (let x = PX0 + 6; x <= PX1 - 6; x += 12) { const g = k.group(x, PH, 1.3, 0); k.cyl(0.06, 0.08, 3.0, M.iron, 0, 1.5, 0, { p: g, seg: 8 }); k.box(0.3, 0.4, 0.3, M.glass, 0, 3.15, 0, { p: g, r: 0.03 }); k.box(0.36, 0.06, 0.36, M.iron, 0, 3.38, 0, { p: g, r: 0.02 }); }
  { const g = k.group(PX1 + 6, 0, RZ - 2.4, 0); k.cyl(0.22, 0.3, 3.4, M.iron, 0, 1.7, 0, { p: g, seg: 12 }); k.box(1.6, 0.18, 0.18, M.iron, 0.6, 3.2, 0, { p: g, r: 0.03 }); k.cyl(0.09, 0.09, 0.7, M.iron, 1.35, 2.9, 0, { p: g, seg: 8 }); }
  // beyond the far track: a fence, sheds, hill, and low solid-geometry palms and trees (no alpha cards)
  for (let x = -70; x <= 70; x += 2.4) k.box(0.1, 1.4, 0.1, M.white, x, 0.7, RZ - 7.5, { r: 0.01 }); for (const y of [0.5, 1.2]) k.box(140, 0.08, 0.06, M.white, 0, y, RZ - 7.5, { r: 0.01 });
  for (let i = 0; i < 6; i++) { const x = -55 + i * 22 + r() * 6, w = 8 + r() * 6, h = 4 + r() * 3; k.box(w, h, 6, [M.cream, M.white, M.brick][i % 3], x, h / 2, RZ - 14 - r() * 4, { r: 0.05, uv: [2, 2] }); k.box(w + 0.6, 0.4, 6.6, M.redD, x, h + 0.2, RZ - 14 - 2, { r: 0.04 }); }
  const palm = (x, z, h) => { const g = k.group(x, 0, z, r() * TAU); k.cyl(0.18, 0.26, h, M.bark, 0, h / 2, 0, { p: g, seg: 8, rot: [0, 0, 0.05] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, f = k.box(2.6, 0.05, 0.5, i % 2 ? M.leaf : M.leaf2, Math.cos(a) * 1.2, h - 0.25, Math.sin(a) * 1.2, { p: g, r: 0.02, rot: [0, -a, -0.35] }); f.userData.noCheck = true; } };
  for (let i = 0; i < 9; i++) palm(-60 + i * 15 + r() * 5, RZ - 10 - r() * 8, 7 + r() * 4);
  for (let i = 0; i < 7; i++) { const x = -70 + i * 22 + r() * 8, z = RZ - 30 - r() * 10; k.sph(6 + r() * 3, M.leaf, x, 2 + r() * 2, z, { seg: 8, seg2: 6 }); }
  { const g = new T.SphereGeometry(80, 16, 10, 0, TAU, 0, Math.PI / 2); g.scale(2.4, 0.4, 1); k.mesh(g, M.S({ color: '#6aa85a', roughness: 0.95, flatShading: true }), 0, -6, -150, { cast: false, ink: 'none' }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  // the train: imported loco + two carriages (nose +x), kept out of the merge, moved by train(x)
  const TRAIN = new T.Group(); TRAIN.name = 'train'; TRAIN.userData.keep = true; root.add(TRAIN);
  const ld = async (n, o) => (A ? await A.loadModel(n, o).catch(() => null) : null);
  let LOCO = await ld('steam_loco'), CAR = [await ld('train_carriage'), await ld('train_carriage')], LL = 19, CL = 23.3;
  if (!LOCO) { LOCO = new T.Group(); const kk = makeKit(T, LOCO); kk.box(12, 1.2, 2.6, M.black, 0, 1.4, 0, { r: 0.05 }); kk.cyl(0.95, 0.95, 8, M.black, 2, 2.6, 0, { rot: [0, 0, Math.PI / 2], seg: 20 }); kk.cyl(0.32, 0.4, 1.2, M.black, 5.0, 4.0, 0, { seg: 12 }); kk.box(3, 2.4, 2.8, M.black, -3.5, 3.0, 0, { r: 0.05 }); for (let i = 0; i < 4; i++) kk.cyl(0.7, 0.7, 0.2, M.redD, -1 + i * 1.6, 0.7, 1.25, { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  for (let i = 0; i < 2; i++) if (!CAR[i]) { const g = new T.Group(), kk = makeKit(T, g); kk.box(22, 3.2, 2.9, M.redD, 0, 2.2, 0, { r: 0.08 }); kk.box(22.2, 0.3, 3.0, M.black, 0, 3.9, 0, { r: 0.1 }); CAR[i] = g; }
  { const b = new T.Box3().setFromObject(LOCO); LL = b.max.x - b.min.x; LOCO.userData.box = b; } let CCX = 0; { const b = new T.Box3().setFromObject(CAR[0]); CL = b.max.x - b.min.x; CCX = (b.min.x + b.max.x) / 2; }
  TRAIN.add(LOCO, ...CAR); LOCO.traverse(q => { if (q.isMesh) q.castShadow = true; }); CAR.forEach(c => c.traverse(q => { if (q.isMesh) q.castShadow = true; }));
  // chimney: the highest point in the front third of the loco
  let CH = V(LL * 0.32, 4.1, 0); { const b = LOCO.userData.box, P = new T.Vector3(); let best = -1; LOCO.updateMatrixWorld(true); LOCO.traverse(q => { if (!q.isMesh || !q.geometry.attributes.position) return; const pa = q.geometry.attributes.position; for (let i = 0; i < pa.count; i += 7) { P.fromBufferAttribute(pa, i).applyMatrix4(q.matrixWorld); const fx = (P.x - b.min.x) / (b.max.x - b.min.x); if (fx > 0.62 && fx < 0.95 && P.y > best) { best = P.y; CH = P.clone(); } } }); CH.x -= (b.min.x + b.max.x) / 2; }
  const train = (x) => { const lb = LOCO.userData.box, lcx = (lb.min.x + lb.max.x) / 2; LOCO.position.set(x - LL / 2 - lcx, 0, RZ); for (let i = 0; i < 2; i++) CAR[i].position.set(x - LL - 0.6 - CL / 2 - i * (CL + 0.6) - CCX, 0, RZ); TRAIN.updateMatrixWorld(true); return V(x - LL / 2 + CH.x, CH.y, RZ); };
  train(12);
  root.userData = { kind: 'station39', train, chimneyAt: (x) => V(x - LL / 2 + CH.x, CH.y, RZ), LL, CL, PH, RZ, fog: ['#d8e6f0', 80, 900],
    marks: { guard: V(4, PH, 1.4), run0: V(-14, PH, 2.4), run1: V(8, PH, 1.6), board: V(-1, PH + 2.5, 1.4), clock: V(6, CY - 0.85, 2.0), platformY: PH, trackZ: RZ } };
  return root; }

// ================================================================= LINER + CAPE TOWN SHORE ============================
export function linerSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'linerSet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(63);
  const sea = K.makeSea(T, { size: 4000 }); sea.userData.noCheck = true; sea.name = 'water'; root.add(sea);
  const SHIP = new T.Group(); SHIP.name = 'liner'; root.add(SHIP); const ks = makeKit(T, SHIP);
  const L = 150, B = 20, DK = 13, KEEL = -7;
  const hw = (x) => { const u = x / (L / 2); if (u >= 1 || u <= -1) return 0.3; return B / 2 * (u > 0 ? Math.pow(1 - Math.pow(u, 2.6), 0.62) : Math.pow(1 - Math.pow(-u, 4.0), 0.4)); };
  const hullShape = (inset = 0) => { const s = new T.Shape(), N = 80; for (let i = 0; i <= N; i++) { const x = -L / 2 + i / N * L; const w = Math.max(0.05, hw(x) - inset); if (!i) s.moveTo(x, w); else s.lineTo(x, w); } for (let i = N; i >= 0; i--) { const x = -L / 2 + i / N * L; s.lineTo(x, -Math.max(0.05, hw(x) - inset)); } s.closePath(); return s; };
  const slab = (y0, y1, mat, inset = 0) => { const g = new T.ExtrudeGeometry(hullShape(inset), { depth: y1 - y0, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return ks.mesh(g, mat, 0, y0, 0, { ink: 'box' }); };
  slab(KEEL, 1.2, M.boot); slab(1.2, DK - 0.5, M.hull); slab(DK - 0.5, DK - 0.2, M.white); slab(DK - 0.2, DK, M.planks, 0.25);
  { const top = SHIP.children.at(-1), uv = top.geometry.attributes.uv, p = top.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.35, p.getZ(i) * 0.35); uv.needsUpdate = true; }
  M.planks.map.wrapS = M.planks.map.wrapT = T.RepeatWrapping; if (M.planks.normalMap) M.planks.normalMap.wrapS = M.planks.normalMap.wrapT = T.RepeatWrapping;
  // portholes along both sides (two rows), a white sheer band, the name at the bow
  const port = M.S({ color: '#f4e6b0', roughness: 0.3, emissive: '#6a5a2a', emissiveIntensity: 0.3 }), rim = M.steel;
  for (const s of [-1, 1]) for (let x = -58; x <= 60; x += 2.4) for (const y of [7.6, 10.2]) { const z = s * (hw(x) + 0.02), d = (hw(x + 0.5) - hw(x - 0.5)); const a = Math.atan2(d, 1); const g = ks.group(x, y, z, 0); g.rotation.y = s > 0 ? -a : Math.PI + a;
    ks.cyl(0.26, 0.26, 0.06, rim, 0, 0, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 12 }); ks.cyl(0.19, 0.19, 0.08, port, 0, 0, 0.01, { p: g, rot: [Math.PI / 2, 0, 0], seg: 12, ink: 'none' }); }
  const nameT = canvasTex(T, 1400, 220, (x, w, h) => { stencil(x, 'GOLDEN CAPE', w / 2, h / 2, 150, '#f4f1ea', { font: SERIF(150, 800) }); });
  for (const s of [-1, 1]) { const p = plane(T, 13, 2.0, nameT, { alpha: true }); const x = 56; p.position.set(x, DK - 2.2, s * (hw(x) + 0.08)); p.rotation.y = s > 0 ? 0.22 : Math.PI - 0.22; SHIP.add(p); }
  // superstructure: three white tiers with window bands, a bridge with wings, lifeboats on davits, two funnels, masts, vents
  const tier = (x0, x1, y0, h, w, win = true) => { ks.box(x1 - x0, h, w, M.white, (x0 + x1) / 2, y0 + h / 2, 0, { r: 0.08 }); ks.box(x1 - x0 + 0.6, 0.18, w + 0.6, M.white, (x0 + x1) / 2, y0 + h, 0, { r: 0.04 });
    if (win) for (const s of [-1, 1]) for (let x = x0 + 1.2; x < x1 - 0.8; x += 1.6) ks.box(1.0, h * 0.42, 0.06, M.glassD, x, y0 + h * 0.55, s * (w / 2 + 0.02), { r: 0, ink: 'none', cast: false }); };
  tier(-48, 42, DK, 3.0, B - 3.2); tier(-40, 34, DK + 3.2, 2.8, B - 5.0); tier(-24, 30, DK + 6.2, 2.6, B - 8.0); tier(22, 31, DK + 9.0, 2.8, B - 6.0);
  ks.box(2.0, 1.6, B - 0.6, M.white, 28, DK + 10.0, 0, { r: 0.06 }); for (let z = -B / 2 + 1.2; z < B / 2 - 1; z += 1.5) ks.box(0.06, 0.9, 1.0, M.glassD, 31.05, DK + 10.3, z, { r: 0, ink: 'none', cast: false });
  // promenade rails round the open decks (main deck aft and fore, tier tops)
  const railRun = (pts, y, h = 1.1) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
    ks.box(0.08, 0.08, d, M.wood, c[0], y + h, c[1], { r: 0.02, rot: [0, yaw, 0] }); ks.box(0.04, 0.04, d, M.white, c[0], y + h * 0.5, c[1], { r: 0.01, rot: [0, yaw, 0] }); const n = Math.max(1, Math.round(d / 1.4)); for (let j = 0; j <= n; j++) { const f = j / n; ks.box(0.05, h, 0.05, M.white, lerp(a[0], b[0], f), y + h / 2, lerp(a[1], b[1], f), { r: 0.01 }); } } };
  for (const s of [-1, 1]) { const pts = []; for (let x = -L / 2 + 1; x <= -48; x += 3) pts.push([x, s * (hw(x) - 0.35)]); railRun(pts, DK); const pf = []; for (let x = 42; x <= L / 2 - 3; x += 3) pf.push([x, s * (hw(x) - 0.35)]); railRun(pf, DK); }
  railRun([[-L / 2 + 3, -(hw(-L / 2 + 3) - 0.35)], [-L / 2 + 3, hw(-L / 2 + 3) - 0.35]], DK);
  const boat = (x, s) => { const g = ks.group(x, DK + 6.4, s * (B / 2 - 3.2), 0); const bg = new T.CapsuleGeometry(0.9, 5.2, 4, 10); bg.rotateZ(Math.PI / 2); bg.scale(1, 0.7, 1); ks.mesh(bg, M.white, 0, 0.6, 0, { p: g }); ks.box(6.4, 0.2, 1.7, M.wood, 0, 1.0, 0, { p: g, r: 0.05 });
    for (const dx of [-2.6, 2.6]) { ks.box(0.14, 1.9, 0.14, M.white, dx, 1.0, s * 0.5, { p: g, r: 0.02 }); ks.box(0.14, 0.14, 1.2, M.white, dx, 1.9, s * 0.0, { p: g, r: 0.02 }); } };
  for (const s of [-1, 1]) for (const x of [-34, -26, -18, 6, 14]) boat(x, s);
  const FUN = []; for (const [x, c] of [[-10, M.buff], [8, M.buff]]) { const g = ks.group(x, DK + 8.8, 0, 0); g.rotation.z = 0.09; const fg = new T.CylinderGeometry(3.0, 3.2, 11, 28); fg.scale(1, 1, 0.75); ks.mesh(fg, c, 0, 5.5, 0, { p: g }); const tg = new T.CylinderGeometry(3.02, 3.02, 2.0, 28); tg.scale(1, 1, 0.76); ks.mesh(tg, M.black, 0, 10.3, 0, { p: g }); const rg = new T.CylinderGeometry(3.06, 3.06, 0.6, 28); rg.scale(1, 1, 0.77); ks.mesh(rg, M.red, 0, 8.8, 0, { p: g });
    ks.cyl(0.25, 0.25, 1.2, M.brass, 2.4, 9.6, 0, { p: g, seg: 10 }); FUN.push(g); }
  for (const x of [60, -60]) { ks.cyl(0.35, 0.5, 26, M.buff, x, DK + 13, 0, { seg: 10 }); ks.box(0.3, 0.3, 9, M.buff, x, DK + 20, 0, { r: 0.05 }); ks.cyl(0.6, 0.6, 1.2, M.white, x, DK + 17, 0, { seg: 10 }); }
  for (const [x0, x1] of [[60, 31], [-60, -24]]) for (const s of [-1, 1]) ks.tube([[x0, DK + 25, 0], [x1, DK + 12, s * 0.2]], 0.035, M.black, { segs: 4, radial: 4 });
  for (const [x, z] of [[38, 5], [38, -5], [-44, 6], [-44, -6], [-2, 6.5], [-2, -6.5]]) { ks.cyl(0.35, 0.35, 2.2, M.white, x, DK + 1.1 + (Math.abs(x) < 10 ? 6.2 : 0), z, { seg: 12 }); ks.sph(0.65, M.white, x + 0.3, DK + 2.4 + (Math.abs(x) < 10 ? 6.2 : 0), z, { seg: 12 }); }
  // deck fittings aft (where the batter stands): bollards, a capstan, deck chairs, a coil of rope, steamer trunks
  for (const s of [-1, 1]) for (const x of [-70, -62, -54]) { ks.cyl(0.22, 0.22, 0.5, M.black, x, DK + 0.25, s * (hw(x) - 1.3), { seg: 10 }); ks.cyl(0.3, 0.3, 0.06, M.black, x, DK + 0.52, s * (hw(x) - 1.3), { seg: 10 }); }
  ks.cyl(0.6, 0.7, 0.8, M.iron, -66, DK + 0.4, 0, { seg: 14 }); ks.cyl(0.4, 0.4, 0.3, M.brass, -66, DK + 0.95, 0, { seg: 14 });
  for (let i = 0; i < 4; i++) { const g = ks.group(-58 + i * 2.2, DK, -4.5, 0.2); ks.box(0.6, 0.06, 1.3, M.wood, 0, 0.35, 0, { p: g, r: 0.02, rot: [0.15, 0, 0] }); ks.box(0.6, 0.06, 0.6, M.wood, 0, 0.6, -0.65, { p: g, r: 0.02, rot: [-0.9, 0, 0] }); ks.box(0.56, 0.02, 1.2, i % 2 ? M.cushion : M.cushion2, 0, 0.4, 0.0, { p: g, r: 0.01, rot: [0.15, 0, 0] }); for (const sx of [-0.28, 0.28]) ks.box(0.04, 0.4, 0.04, M.wood, sx, 0.2, 0.4, { p: g, r: 0 }); }
  ks.cyl(0.7, 0.7, 0.3, M.rust, -64, DK + 0.15, -4.0, { seg: 16 }); ks.cyl(0.35, 0.35, 0.32, M.wood, -64, DK + 0.16, -4.0, { seg: 12 });
  for (let i = 0; i < 4; i++) ks.box(1.0, 0.55, 0.6, [M.redD, M.blueD, M.wood, M.greenD][i], -52 + (i % 2) * 1.1, DK + 0.28 + Math.floor(i / 2) * 0.56, 5.5, { r: 0.05 });
  SHIP.updateMatrixWorld(true); mergeStatic(T, SHIP); mergedNoCheck(SHIP);
  // the shore: Cape Town quay, sheds, cranes, a town, the flat-topped mountain. A group the shots move: shore(d)
  const SH = new T.Group(); SH.name = 'shore'; root.add(SH); const kq = makeKit(T, SH);
  const QZ = -(B / 2 + 1.5);   // quay face (berthed), local to SH
  kq.box(400, 3.2, 40, M.concrete, 0, 0.6, QZ - 20, { r: 0.05, uv: [6, 6] }); kq.box(400, 0.3, 0.6, M.concreteD, 0, 2.3, QZ - 0.3, { r: 0.04 });
  for (let x = -100; x <= 100; x += 12) { kq.cyl(0.35, 0.4, 0.7, M.black, x, 2.55, QZ - 1.2, { seg: 10 }); kq.cyl(0.5, 0.5, 0.1, M.black, x, 2.95, QZ - 1.2, { seg: 10 }); }
  for (let i = 0; i < 6; i++) { const x = -110 + i * 44, w = 34; kq.box(w, 9, 16, i % 2 ? M.cream : M.white, x, 2.2 + 4.5, QZ - 22, { r: 0.1, uv: [3, 3] }); const rg = new T.CylinderGeometry(8, 8, w, 3); rg.rotateZ(Math.PI / 2); rg.scale(1, 0.4, 1.05); kq.mesh(rg, M.redD, x, 2.2 + 9 + 1.2, QZ - 22, {}); for (let j = 0; j < 4; j++) kq.box(4, 5, 0.1, M.greenD, x - 12 + j * 8, 2.2 + 2.5, QZ - 13.95, { r: 0.02 }); }
  const crane = (x) => { const g = kq.group(x, 2.2, QZ - 5, 0); for (const sx of [-2, 2]) for (const sz of [-2, 2]) kq.box(0.4, 14, 0.4, M.iron, sx, 7, sz, { p: g, r: 0.03 }); kq.box(5, 3.2, 5, M.redD, 0, 15.6, 0, { p: g, r: 0.08 }); const jib = kq.group(0, 16, 1.6, 0, g); jib.rotation.x = -0.55; kq.box(0.6, 0.6, 26, M.iron, 0, 0, 13, { p: jib, r: 0.04 }); kq.tube([[0, 17.5, 2], [0, 4, 24]], 0.05, M.black, { p: g, segs: 3, radial: 4 }); };
  crane(-40); crane(-8); crane(30);
  for (let i = 0; i < 40; i++) { const x = -260 + i * 13 + r() * 4, z = QZ - 70 - r() * 160, w = 8 + r() * 10, h = 8 + r() * 22; kq.box(w, h, 10, [M.white, M.cream, M.concrete, M.brick][i % 4], x, h / 2, z, { r: 0.1, uv: [4, 4] }); }
  // the mountain: a flat top, steep cliffs, and the two side peaks (an invented silhouette of a table-topped mountain)
  { const s = new T.Shape(); s.moveTo(-1400, 0); s.lineTo(-1200, 120); s.lineTo(-1050, 380); s.lineTo(-980, 620); s.lineTo(-900, 700); s.lineTo(-860, 640); s.lineTo(-780, 760); s.lineTo(-720, 1000); s.lineTo(-560, 1060); s.lineTo(300, 1070); s.lineTo(480, 1040); s.lineTo(560, 880); s.lineTo(640, 1000); s.lineTo(720, 940); s.lineTo(900, 600); s.lineTo(1150, 260); s.lineTo(1400, 0); s.closePath();
    const mg = new T.ExtrudeGeometry(s, { depth: 300, bevelEnabled: true, bevelThickness: 60, bevelSize: 80, bevelSegments: 2, curveSegments: 3 }); const tx = K.paint(T, 512, 256, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9aa0a8'); g.addColorStop(0.5, '#7a8878'); g.addColorStop(1, '#5a7a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const rr = K.rng(8); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(60,64,70,${0.1 + rr() * 0.2})`; x.fillRect(rr() * w, rr() * h * 0.6, 3 + rr() * 6, 20 + rr() * 60); } }, { strength: 1.5 });
    const mm = new T.MeshStandardMaterial({ map: tx.map, normalMap: tx.normalMap, roughness: 0.95 }); const uv = mg.attributes.uv, p = mg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 1400) / 2800, p.getY(i) / 1100); uv.needsUpdate = true;
    mg.scale(0.6, 0.6, 0.6); const mtn = kq.mesh(mg, mm, 0, 0, QZ - 1450, { ink: 'box', cast: false }); mtn.userData.noCheck = true;
    const cg = new T.SphereGeometry(1, 14, 8); cg.scale(340, 26, 80); const cl = kq.mesh(cg, M.S({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.15 }), -60, 655, QZ - 1300, { cast: false, ink: 'none' }); cl.userData.noCheck = true;
    for (let i = 0; i < 9; i++) { const x = -1500 + i * 380; const hg = new T.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2); hg.scale(200, 90 + r() * 80, 140); kq.mesh(hg, M.S({ color: '#6a9a5a', roughness: 0.95, flatShading: true }), x * 0.6, 0, QZ - 900 - r() * 300, { cast: false, ink: 'none' }); } }
  SH.updateMatrixWorld(true); mergeStatic(T, SH); mergedNoCheck(SH);
  // mooring ropes from the bollards to the ship (only while berthed): kept, shown by shore(d)
  const ROPES = new T.Group(); ROPES.userData.keep = true; SH.add(ROPES); for (const [xs, xq] of [[-62, -64], [-50, -52], [52, 52], [62, 64]]) { const kr = makeKit(T, ROPES); kr.tube([[xq, 2.9, QZ - 1.2], [(xs + xq) / 2, 3.0, (QZ - 1.2 - (hw(xs) - 1.3)) / 2], [xs, DK + 0.4, -(hw(xs) - 1.3)]], 0.07, M.rust, { segs: 8, radial: 5 }); }
  ROPES.traverse(q => { if (q.isMesh) q.userData.noCheck = true; });
  const shore = (d = 0, ang = 0) => { SH.position.set(-d * Math.sin(ang), 0, -d * Math.cos(ang)); SH.rotation.y = 0; ROPES.visible = d < 0.5; SH.updateMatrixWorld(true); };
  shore(0);
  // the wake: a foam strip behind the stern (drifting texture), shown when sailing
  const foamT = canvasTex(T, 256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const rr = K.rng(5); for (let i = 0; i < 260; i++) { const u = w / 2 + (rr() - 0.5) * w * (0.3 + 0.7 * (i / 260)), v = rr() * h; x.fillStyle = `rgba(255,255,255,${0.35 + rr() * 0.5})`; x.beginPath(); x.ellipse(u, v, 4 + rr() * 10, 3 + rr() * 6, 0, 0, TAU); x.fill(); } }); foamT.wrapT = T.RepeatWrapping;
  const WAKE = new T.Mesh(new T.PlaneGeometry(22, 160).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), new T.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85 })); WAKE.position.set(-L / 2 - 80, 0.15, 0); WAKE.userData.noCheck = true; WAKE.userData.inkClass = 'hidden'; WAKE.name = 'wake-water'; root.add(WAKE);
  const funTop = FUN.map(g => { g.updateMatrixWorld(true); return g.localToWorld(V(0, 11.6, 0)); }), horn = FUN[1].localToWorld(V(2.4, 10.4, 0));
  root.userData = { kind: 'linerSet', shore, ship: SHIP, shoreG: SH, wake: WAKE, fog: ['#c8dcf0', 300, 5200],
    update: (t) => { sea.userData.U.uT.value = t; foamT.offset.set(0, -t * 0.08); },
    marks: { deckY: DK, rail: (x, s = 1) => V(x, DK, s * (hw(x) - 0.35)), hw, funnels: funTop, horn, bow: V(L / 2, DK, 0), stern: V(-L / 2, DK, 0), quayZ: QZ } };
  return root; }

// ================================================================= LIVING ROOM (analogy) ==============================
export async function lounge39(T, A) { const M = mats(T), root = new T.Group(); root.name = 'lounge39'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(64), lamps = [];
  const X0 = -3.6, X1 = 3.6, Z0 = -3.2, Z1 = 5, HH = 2.7;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.wood, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: [1.2, 1.2] }); k.box(X1 - X0, 0.1, Z1 - Z0, M.white, 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  // back wall with the doorway (gap at x 0.6..1.6), side walls, skirting
  const DX0 = 0.7, DX1 = 1.7, DH = 2.1;
  k.box(DX0 - X0, HH, 0.14, M.wallp, (X0 + DX0) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette', uv: [0.8, 0.8] }); k.box(X1 - DX1, HH, 0.14, M.wallp, (DX1 + X1) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette', uv: [0.8, 0.8] }); k.box(DX1 - DX0, HH - DH, 0.14, M.wallp, (DX0 + DX1) / 2, DH + (HH - DH) / 2, Z0, { r: 0, cast: false, uv: [0.8, 0.8] });
  for (const x of [X0, X1]) k.box(0.14, HH, Z1 - Z0, M.wallp, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette', uv: [0.8, 0.8] });
  k.box(DX0 - X0, 0.12, 0.04, M.white, (X0 + DX0) / 2, 0.06, Z0 + 0.09, { r: 0.005 }); k.box(X1 - DX1, 0.12, 0.04, M.white, (DX1 + X1) / 2, 0.06, Z0 + 0.09, { r: 0.005 }); for (const x of [X0, X1]) k.box(0.04, 0.12, Z1 - Z0, M.white, x - Math.sign(x) * 0.09, 0.06, (Z0 + Z1) / 2, { r: 0.005 });
  // door frame, the open door, the lit hall behind
  for (const x of [DX0 - 0.05, DX1 + 0.05]) k.box(0.1, DH + 0.05, 0.2, M.white, x, DH / 2, Z0 + 0.02, { r: 0.01 }); k.box(DX1 - DX0 + 0.2, 0.1, 0.2, M.white, (DX0 + DX1) / 2, DH + 0.03, Z0 + 0.02, { r: 0.01 });
  { const g = k.group(DX0, 0, Z0 - 0.05, 1.25); k.box(0.96, DH - 0.04, 0.05, M.cream, 0.48, DH / 2, 0, { p: g, r: 0.01 }); k.sph(0.035, M.brass, 0.86, 1.0, 0.04, { p: g, seg: 8 }); }
  k.box(3.2, 0.1, 3, M.carpet, (DX0 + DX1) / 2, 0.0, Z0 - 1.6, { r: 0, cast: false }); k.box(3.2, HH, 0.1, M.hallL, (DX0 + DX1) / 2, HH / 2, Z0 - 3.0, { r: 0, cast: false, ink: 'none' }); for (const x of [DX0 - 1.0, DX1 + 1.0]) k.box(0.1, HH, 3, M.cream, x, HH / 2, Z0 - 1.6, { r: 0, cast: false });
  { const L = new T.PointLight('#ffe0a0', 0, 8, 1.2); L.position.set((DX0 + DX1) / 2, 2.2, Z0 - 1.5); L.userData.k = 5; root.add(L); lamps.push(L); }
  // the window on the left wall at night with curtains, a standard lamp, shelves, a picture
  { const g = k.group(X0 + 0.08, 0, 0.2, Math.PI / 2); k.box(1.5, 1.3, 0.04, M.night, 0, 1.5, 0.02, { p: g, r: 0, ink: 'none', cast: false }); k.box(1.6, 0.08, 0.12, M.white, 0, 2.2, 0.05, { p: g, r: 0.01 }); k.box(1.6, 0.08, 0.12, M.white, 0, 0.82, 0.05, { p: g, r: 0.01 }); k.box(0.06, 1.3, 0.08, M.white, 0, 1.5, 0.06, { p: g, r: 0 });
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.cyl(0.07, 0.07, 1.95, M.cushion2, s * (0.82 + i * 0.07), 1.3, 0.12, { p: g, seg: 8 }); for (let i = 0; i < 9; i++) k.sph(0.025, M.lamp, (r() - 0.5) * 1.3, 1.0 + r() * 1.1, 0.04, { p: g, seg: 6 }); }
  { const g = k.group(-2.9, 0, -2.6, 0); k.cyl(0.18, 0.22, 0.05, M.black, 0, 0.025, 0, { p: g, seg: 14 }); k.cyl(0.02, 0.02, 1.5, M.brass, 0, 0.78, 0, { p: g, seg: 8 }); k.cyl(0.18, 0.3, 0.32, M.cream, 0, 1.6, 0, { p: g, seg: 16, open: true }); const L = new T.PointLight('#ffd8a0', 0, 9, 1.2); L.position.set(0, 1.5, 0.1); L.userData.k = 6; g.add(L); lamps.push(L); }
  for (const y of [1.25, 1.7]) { k.box(1.4, 0.04, 0.24, M.wood, -1.4, y, Z0 + 0.2, { r: 0.005 }); for (let i = 0; i < 10; i++) { const c = [M.red, M.blue, M.yellow, M.teal, M.green, M.orange][Math.floor(r() * 6)], h = 0.16 + r() * 0.1; k.box(0.05, h, 0.16, c, -2.0 + i * 0.07, y + 0.02 + h / 2, Z0 + 0.2, { r: 0.004 }); } }
  { const tx = canvasTex(T, 300, 220, (x, w, h) => { x.fillStyle = '#9ad0f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#5aa84a'; x.beginPath(); x.moveTo(0, h); x.quadraticCurveTo(w * 0.4, h * 0.4, w, h * 0.7); x.lineTo(w, h); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w * 0.75, h * 0.3, 26, 0, TAU); x.fill(); });
    k.box(0.9, 0.7, 0.04, M.brass, X1 - 0.09, 1.65, 0.6, { r: 0.01, rot: [0, Math.PI / 2, 0] }); const p = plane(T, 0.8, 0.6, tx); p.position.set(X1 - 0.12, 1.65, 0.6); p.rotation.y = -Math.PI / 2; root.add(p); }
  k.box(3.0, 0.02, 2.2, M.carpet, 0, 0.012, 0.5, { r: 0, cast: false, uv: [1, 1] });
  // the coffee table and the board game
  const TT = 0.42, TX = 0, TZ = 0.5; k.box(1.3, 0.05, 0.85, M.wood, TX, TT - 0.025, TZ, { r: 0.012 }); for (const sx of [-0.58, 0.58]) for (const sz of [-0.36, 0.36]) k.box(0.06, TT - 0.05, 0.06, M.wood, TX + sx, (TT - 0.05) / 2, TZ + sz, { r: 0.01 });
  const boardT = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20); const cols = ['#e04a3a', '#2a8ad8', '#ffd23a', '#3aa84a', '#a85ad8', '#ff8a2a'];
    const N = 40; for (let i = 0; i < N; i++) { const a = i / N * TAU, rr = 330 + 60 * Math.sin(a * 3), cx = w / 2 + Math.cos(a) * rr, cy = h / 2 + Math.sin(a) * rr * 0.92; x.fillStyle = cols[i % cols.length]; x.beginPath(); x.roundRect(cx - 34, cy - 34, 68, 68, 12); x.fill(); x.lineWidth = 5; x.stroke(); }
    x.fillStyle = '#2a6ad8'; x.beginPath(); x.arc(w / 2, h / 2, 170, 0, TAU); x.fill(); x.lineWidth = 10; x.stroke(); stencil(x, 'MEGA', w / 2, h / 2 - 40, 96, '#ffd23a', { stroke: INKC, sw: 16 }); stencil(x, 'TRAIL', w / 2, h / 2 + 60, 96, '#ffffff', { stroke: INKC, sw: 16 });
    stencil(x, 'FINISH', w / 2 + 300, 120, 54, '#e04a3a', { stroke: '#ffffff', sw: 10 }); stencil(x, 'START', 170, h - 110, 54, '#3aa84a', { stroke: '#ffffff', sw: 10 }); });
  const BOARD = new T.Mesh(new T.BoxGeometry(0.62, 0.012, 0.62), [M.paper, M.paper, new T.MeshStandardMaterial({ map: boardT, roughness: 0.7 }), M.paper, M.paper, M.paper]); BOARD.position.set(TX, TT + 0.006, TZ); BOARD.castShadow = true; BOARD.userData.inkClass = 'hidden'; root.add(BOARD);
  // snack wrappers, crisp packets, juice boxes, a pizza box, cards (static, merged)
  const wrapC = [M.red, M.yellow, M.blue, M.orange, M.teal, M.pink, M.purple, M.green];
  const wrapper = (x, y, z, s = 1) => { const g = new T.IcosahedronGeometry(0.05 * s, 0); g.scale(1.4, 0.45, 1); const m = k.mesh(g, wrapC[Math.floor(r() * wrapC.length)], x, y + 0.02 * s, z, { rot: [r(), r() * 3, r()] }); m.userData.noCheck = true; };
  const packet = (x, y, z, ry) => { const g = new T.SphereGeometry(0.1, 10, 6); g.scale(1, 0.28, 0.75); const m = k.mesh(g, wrapC[Math.floor(r() * wrapC.length)], x, y + 0.025, z, { rot: [0.1, ry, 0.05] }); m.userData.noCheck = true; };
  for (let i = 0; i < 60; i++) { const a = r() * TAU, d = 0.55 + r() * 1.3; wrapper(TX + Math.cos(a) * d * 1.3, 0.0, TZ + Math.sin(a) * d, 0.8 + r() * 0.8); }
  for (let i = 0; i < 12; i++) packet(TX - 0.6 + r() * 1.2, TT, TZ + (r() < 0.5 ? -1 : 1) * (0.34 + r() * 0.05), r() * 3); for (let i = 0; i < 10; i++) packet(TX + (r() - 0.5) * 3.2, 0.0, TZ + (r() - 0.5) * 2.4, r() * 3);
  for (let i = 0; i < 4; i++) { const x = TX + (i < 2 ? -0.52 : 0.52), z = TZ + (i % 2 ? 0.3 : -0.3); k.box(0.06, 0.1, 0.04, [M.orange, M.green, M.red, M.blue][i], x, TT + 0.05, z, { r: 0.005 }); }
  { const g = k.group(1.6, 0, 1.6, 0.4); k.box(0.45, 0.05, 0.45, M.cream, 0, 0.025, 0, { p: g, r: 0.005 }); k.box(0.45, 0.02, 0.45, M.cream, 0, 0.26, -0.22, { p: g, r: 0.005, rot: [-1.2, 0, 0] }); for (let i = 0; i < 2; i++) k.box(0.14, 0.012, 0.12, M.orange, -0.08 + i * 0.15, 0.06, 0.03, { p: g, r: 0.004, rot: [0, i, 0] }); }
  for (let i = 0; i < 8; i++) k.box(0.06, 0.004, 0.09, M.white, TX - 0.5 + r() * 0.1, TT + 0.004 + i * 0.004, TZ + 0.2, { r: 0.002, rot: [0, r() * 0.3, 0] });
  // the wall clock and the calendar by the door (kept: driven by set)
  lampsAt(T, root, k, M, [[0, 0.6]], HH, lamps);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const glb = async (n, x, z, ry = 0, o = {}) => { const m = A ? await A.loadModel(n, o).catch(() => null) : null; if (!m) return null; m.position.set(x, o.y || 0, z); m.rotation.y = ry; root.add(m); return m; };
  const SOFA = await glb('sofa', 0, -1.35, 0); if (!SOFA) { const g = k.group(0, 0, -1.35, 0); k.box(1.8, 0.45, 0.8, M.sofa, 0, 0.225, 0, { p: g, r: 0.08 }); k.box(1.8, 0.5, 0.2, M.sofa, 0, 0.7, -0.3, { p: g, r: 0.08 }); }
  await glb('armchair', 2.3, 0.2, -Math.PI / 2); await glb('tv_wood', 2.8, -2.6, -0.5);
  const CLK = new T.Group(); CLK.name = 'clock'; CLK.position.set(2.45, 1.9, Z0 + 0.1); root.add(CLK); { const kk = makeKit(T, CLK); kk.cyl(0.24, 0.24, 0.06, M.wood, 0, 0, 0.03, { rot: [Math.PI / 2, 0, 0], seg: 28 }); kk.cyl(0.2, 0.2, 0.02, M.white, 0, 0, 0.065, { rot: [Math.PI / 2, 0, 0], seg: 28 });
    for (let i = 0; i < 12; i++) kk.box(0.012, 0.04, 0.005, M.black, Math.sin(i / 12 * TAU) * 0.17, Math.cos(i / 12 * TAU) * 0.17, 0.077, { r: 0, rot: [0, 0, -i / 12 * TAU] }); }
  const hand = (len, w, z) => { const g = new T.Group(); g.position.z = z; const m = new T.Mesh(new T.BoxGeometry(w, len, 0.006), M.black); m.position.y = len / 2 - 0.02; g.add(m); m.userData.inkClass = 'hidden'; CLK.add(g); return g; }; const HHd = hand(0.12, 0.022, 0.082), MHd = hand(0.17, 0.014, 0.088);
  const CAL = new T.Group(); CAL.name = 'calendar'; CAL.position.set(-0.1, 1.55, Z0 + 0.09); root.add(CAL); const DAYS = ['FRI', 'SAT', 'SUN', 'MON'].map(d => canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8302a'; x.fillRect(0, 0, w, 80); stencil(x, d, w / 2, 44, 60, '#ffffff'); stencil(x, d === 'SUN' ? 'BED!' : 'PLAY', w / 2, 200, 70, INKC); }));
  const page = (i) => { const m = new T.Mesh(new T.PlaneGeometry(0.34, 0.42), new T.MeshStandardMaterial({ map: DAYS[i], roughness: 0.8, side: T.DoubleSide })); m.geometry.translate(0, -0.21, 0); m.position.set(0, 0.21, 0.004 + (3 - i) * 0.002); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; CAL.add(m); return m; }; const PAGES = [0, 1, 2, 3].map(page);
  { const b = new T.Mesh(new T.BoxGeometry(0.38, 0.06, 0.03), M.redD); b.position.set(0, 0.23, 0); CAL.add(b); }
  const pieces = [M.red, M.blue, M.yellow, M.green].map((m, i) => { const g = new T.Group(); const c = new T.Mesh(new T.ConeGeometry(0.025, 0.06, 12), m); c.position.y = 0.03; const s = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), m); s.position.y = 0.065; g.add(c, s); g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); root.add(g); g.userData.home = V(TX - 0.2 + i * 0.13, TT + 0.012, TZ + 0.12 - (i % 2) * 0.2); return g; });
  const DICE = [0, 1].map(i => { const d = new T.Mesh(new T.BoxGeometry(0.035, 0.035, 0.035), M.white); d.castShadow = true; d.userData.noCheck = true; root.add(d); d.userData.home = V(TX + 0.18 + i * 0.06, TT + 0.0175, TZ - 0.1); return d; });
  const set = (q = {}) => { const t = q.t ?? 0, h = q.clock ?? 10, hr = (h % 12) / 12 * TAU, mn = (h % 1) * TAU; HHd.rotation.z = -hr; MHd.rotation.z = -mn;
    const c = clamp(q.cal ?? 0, 0, 2.999); PAGES.forEach((p, i) => { const f = clamp(c - i); p.rotation.x = -f * 2.6; p.visible = f < 0.999 || i === 3; });
    const fl = clamp(q.flop ?? 0); pieces.forEach((g, i) => { const hm = g.userData.home, j = fl > 0 ? Math.sin(Math.PI * clamp(fl * 1.6 - i * 0.08)) : 0; g.position.copy(hm).add(V((i - 1.5) * 0.06 * fl, 0.16 * j, (i % 2 ? 0.05 : -0.04) * fl)); g.rotation.set(fl * (i % 2 ? 1.4 : -1.2), i, fl * 0.6 * (i - 1.5)); });
    DICE.forEach((d, i) => { const hm = d.userData.home, roll = q.roll ?? -1, k01 = roll >= 0 ? clamp(roll) : 1, hop = roll >= 0 ? Math.sin(Math.PI * k01) * 0.08 : 0; d.position.copy(hm).add(V(-0.12 * (1 - k01), hop, 0.05 * (1 - k01) * (i ? 1 : -1))); d.rotation.set((1 - k01) * 9 + i, (1 - k01) * 7, (1 - k01) * 5); }); };
  set({});
  const light = JSON.parse(JSON.stringify(L_LOUNGE));
  root.userData = { kind: 'lounge39', indoor: true, light, sunDir: V(0.4, 0.8, 0.45).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#3a2a28', set, board: BOARD,
    marks: { kid: [V(TX - 0.45, 0, TZ + 0.72), V(TX + 0.66, 0, TZ + 0.72), V(TX - 0.1, 0, -1.2)], sofaSeat: 0.45, mum: V((DX0 + DX1) / 2, 0, Z0 - 0.25), clock: CLK.position.clone(), cal: CAL.position.clone(), table: V(TX, TT, TZ), tableTop: TT, door: V((DX0 + DX1) / 2, 0, Z0) } };
  return root; }
function lampsAt(T, root, k, M, pts, HH, lamps) { for (const [x, z] of pts) { k.cyl(0.012, 0.012, 0.6, M.black, x, HH - 0.3, z, { seg: 6 }); const g = k.cyl(0.25, 0.12, 0.2, M.cushion, x, HH - 0.7, z, { seg: 18, open: true, cast: false }); g.userData.noCheck = true;
  const L = new T.PointLight('#ffe2b0', 0, 10, 1.2); L.position.set(x, HH - 0.9, z); L.userData.k = 4; root.add(L); lamps.push(L); } }

// ================================================================= STAND-IN GROUND ====================================
export function groundStandIn(T) { const M = mats(T), root = new T.Group(); root.name = 'groundStandIn'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(65);
  const g = new T.CircleGeometry(70, 48).rotateX(-Math.PI / 2); const gm = k.mesh(g, M.grass, 0, 0, 0, { cast: false, ink: 'none' }); { const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.08, p.getZ(i) * 0.08); }
  M.grass.map.wrapS = M.grass.map.wrapT = T.RepeatWrapping; gm.userData.noCheck = true;
  k.box(3.0, 0.02, 22, M.S({ color: '#d8c88a', roughness: 0.95 }), 0, 0.01, 0, { r: 0, cast: false, ink: 'none' });
  for (const z of [-10, 10]) for (const dx of [-0.11, 0, 0.11]) k.cyl(0.018, 0.018, 0.71, M.cream, dx, 0.355, z, { seg: 8 });
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, x = Math.cos(a) * 66, z = Math.sin(a) * 66; const st = k.group(x, 0, z, -a - Math.PI / 2); for (let j = 0; j < 5; j++) k.box(9, 0.5, 1.2, j % 2 ? M.white : M.cream, 0, 0.5 + j * 0.8, -j * 1.1, { p: st, r: 0.03 }); k.box(9.4, 0.25, 7, M.redD, 0, 5.2, -2.2, { p: st, r: 0.03, rot: [0.1, 0, 0] }); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.1, x = Math.cos(a) * 85, z = Math.sin(a) * 85; k.cyl(0.4, 0.6, 12, M.bark, x, 6, z, { seg: 8 }); for (let j = 0; j < 7; j++) { const b = j / 7 * TAU; k.box(5, 0.1, 1, M.leaf, x + Math.cos(b) * 2.3, 11.8, z + Math.sin(b) * 2.3, { r: 0.02, rot: [0, -b, -0.35] }); } }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'groundStandIn', fog: ['#d4e2f0', 120, 1600], marks: { batStumps: V(0, 0, -10), bowlStumps: V(0, 0, 10), board: V(-40, 0, -52), gate: V(38, 0, -52), balcony: V(30, 4, 55) } };
  return root; }

// ================================================================= PROPS ==============================================
export function ballCounter(T) { const g = new T.Group(); g.name = 'ballCounter'; const tx = canvasTex(T, 640, 300, () => {}), ctx = tx.userData.ctx;
  const p = new T.Mesh(new T.PlaneGeometry(1.6, 0.75), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); p.userData.inkClass = 'hidden'; p.userData.noCheck = true; p.renderOrder = 5; g.add(p);
  let last = -1; g.userData.set = (n) => { n = Math.round(n); if (n === last) return; last = n; const x = ctx, w = 640, h = 300; x.clearRect(0, 0, w, h); x.fillStyle = '#17121c'; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 40); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(24, 24, w - 48, h - 48, 30); x.fill();
    stencil(x, 'BALLS', w / 2, 80, 64, '#17121c'); stencil(x, String(n), w / 2, 190, 140, n >= 766 ? '#d8261c' : '#17121c'); tx.needsUpdate = true; }; g.userData.set(0); return g; }
export function namePlate(T) { const M = mats(T), g = new T.Group(); g.name = 'namePlate'; const k = makeKit(T, g); k.box(3.2, 1.2, 0.12, M.black, 0, 0, -0.07, { r: 0.03 }); k.box(3.3, 0.1, 0.2, M.white, 0, 0.62, -0.05, { r: 0.02 }); k.box(3.3, 0.1, 0.2, M.white, 0, -0.62, -0.05, { r: 0.02 });
  const tx = canvasTex(T, 1024, 384, () => {}), ctx = tx.userData.ctx, p = plane(T, 3.1, 1.12, tx); p.position.z = 0.0; g.add(p);
  let last = ''; g.userData.set = (runs, o = {}) => { const s = String(Math.round(runs)), key = s + (o.name || ''); if (key === last) return; last = key; const x = ctx, w = 1024, h = 384; x.fillStyle = '#1e1c22'; x.fillRect(0, 0, w, h);
    const plateTxt = (txt, cx, cy, pw, ph, fs) => { x.fillStyle = '#f4f1ea'; x.fillRect(cx - pw / 2, cy - ph / 2, pw, ph); x.strokeStyle = '#8a8478'; x.lineWidth = 4; x.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph); stencil(x, txt, cx, cy + 4, fs, '#17121c', { font: SERIF(fs, 800) }); };
    plateTxt(o.name || 'EDRICH', 330, h / 2, 560, 170, 120); [...s.padStart(3, ' ')].forEach((d, i) => { if (d !== ' ') plateTxt(d, 720 + i * 100, h / 2, 88, 170, 130); else { x.fillStyle = '#2a2830'; x.fillRect(720 + i * 100 - 44, h / 2 - 85, 88, 170); } }); tx.needsUpdate = true; };
  g.userData.set(0); return noCheck(g); }
export function bigBoard(T) { const M = mats(T), g = new T.Group(); g.name = 'bigBoard'; const k = makeKit(T, g); k.box(10, 6.4, 0.5, M.black, 0, 4.6, -0.3, { r: 0.05 }); for (const s of [-1, 1]) k.box(0.4, 1.6, 0.4, M.white, s * 4.4, 0.8, -0.3, { r: 0.03 }); k.box(10.6, 0.6, 0.9, M.white, 0, 8.0, -0.3, { r: 0.04 }); k.box(10.4, 0.3, 0.7, M.green, 0, 8.45, -0.3, { r: 0.04 });
  const tx = canvasTex(T, 1000, 640, () => {}), ctx = tx.userData.ctx, p = plane(T, 9.6, 6.0, tx); p.position.set(0, 4.6, 0.0); g.add(p);
  let last = ''; g.userData.set = (q = {}) => { const key = JSON.stringify(q); if (key === last) return; last = key; const x = ctx, w = 1000, h = 640; x.fillStyle = '#1e1c22'; x.fillRect(0, 0, w, h);
    const pl = (txt, cx, cy, pw, ph, fs, col = '#17121c', bg = '#f4f1ea') => { x.fillStyle = bg; x.fillRect(cx - pw / 2, cy - ph / 2, pw, ph); x.strokeStyle = '#8a8478'; x.lineWidth = 3; x.strokeRect(cx - pw / 2, cy - ph / 2, pw, ph); stencil(x, txt, cx, cy + 3, fs, col, { font: SERIF(fs, 800) }); };
    pl('ENGLAND', 500, 80, 560, 100, 72); const s = String(Math.round(q.runs ?? 0)); [...s.padStart(3, ' ')].forEach((d, i) => d !== ' ' && pl(d, 330 + i * 120, 250, 110, 170, 140)); pl('FOR', 690, 250, 110, 80, 44); pl(String(q.wkts ?? 0), 820, 250, 110, 170, 140);
    if (q.need != null) pl(`${q.need} TO WIN`, 500, 460, 700, 130, 96, '#ffffff', '#d8261c'); else pl(`TARGET ${q.target ?? 696}`, 500, 460, 700, 130, 90, '#d8261c'); pl(`DAY ${q.day ?? 12}`, 500, 580, 320, 80, 56); tx.needsUpdate = true; };
  g.userData.set({ runs: 0, wkts: 0 }); return noCheck(g); }
export function watch(T) { const M = mats(T), g = new T.Group(); g.name = 'pocketWatch'; const k = makeKit(T, g), R = 0.03;   // face toward +z, origin at the centre
  k.cyl(R, R, 0.012, M.gold, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(R * 0.2, R * 0.2, 0.008, M.gold, 0, R + 0.004, 0, { seg: 10 }); k.mesh(new T.TorusGeometry(R * 0.26, R * 0.06, 6, 14), M.gold, 0, R + 0.012, 0, {});
  const ft = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(w / 2, h / 2, 124, 0, TAU); x.fill(); x.fillStyle = '#17121c'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; stencil(x, String(i), w / 2 + Math.sin(a) * 96, h / 2 - Math.cos(a) * 96, 30, '#17121c', { font: SERIF(30, 700) }); } });
  const face = new T.Mesh(new T.CircleGeometry(R * 0.9, 28), new T.MeshStandardMaterial({ map: ft, roughness: 0.4 })); face.position.z = 0.0065; face.userData.inkClass = 'hidden'; g.add(face);
  const hd = (len, w) => { const p = new T.Group(); p.position.z = 0.0075; const m = new T.Mesh(new T.BoxGeometry(w, len, 0.0008), M.black); m.position.y = len / 2 - 0.002; m.userData.inkClass = 'hidden'; p.add(m); g.add(p); return p; }; const HH = hd(R * 0.5, 0.0035), MH = hd(R * 0.75, 0.0022), SHd = hd(R * 0.8, 0.001);
  const chain = []; for (let i = 0; i < 10; i++) { const m = new T.Mesh(new T.TorusGeometry(0.004, 0.0012, 4, 8), M.gold); g.add(m); chain.push(m); }
  g.userData.set = (t, o = {}) => { const h = o.hours ?? 4.3; HH.rotation.z = -(h % 12) / 12 * TAU; MH.rotation.z = -(h % 1) * TAU; SHd.rotation.z = -Math.floor(t) / 60 * TAU * 1 - (t % 1 > 0.85 ? (t % 1 - 0.85) / 0.15 : 0) / 60 * TAU;
    chain.forEach((m, i) => { const f = i / 9; m.position.set(-f * 0.05 * (o.cx ?? 1), R + 0.02 - f * 0.09 + 0.06 * f * f, -f * 0.01); m.rotation.set(i * 0.8, i * 0.5, 0); }); };
  g.userData.set(0); return noCheck(g); }
export function stamp(T, text = 'DRAW') { const g = new T.Group(); g.name = 'stamp'; const tx = canvasTex(T, 800, 360, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.12); x.strokeStyle = x.fillStyle = '#d8261c'; x.lineWidth = 30; x.strokeRect(-w / 2 + 40, -h / 2 + 40, w - 80, h - 80); x.font = FONT(200, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 12); x.restore();
    x.globalCompositeOperation = 'destination-out'; const rr = K.rng(4); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + rr() * 0.5})`; x.beginPath(); x.arc(rr() * w, rr() * h, 1 + rr() * 5, 0, TAU); x.fill(); } });
  const p = new T.Mesh(new T.PlaneGeometry(1.0, 0.45), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); p.userData.inkClass = 'hidden'; p.renderOrder = 7; g.add(p); return noCheck(g); }
export function suitcase(T, col = '#7a4a2a') { const M = mats(T), g = new T.Group(); g.name = 'suitcase'; const k = makeKit(T, g), C = M.S({ color: col, roughness: 0.6 });   // origin at the handle, case hangs below (-y), long axis x
  k.box(0.56, 0.38, 0.16, C, 0, -0.24, 0, { r: 0.03 }); for (const s of [-1, 1]) k.box(0.04, 0.39, 0.165, M.S({ color: '#3a2418' }), s * 0.16, -0.24, 0, { r: 0.01 }); k.box(0.16, 0.03, 0.03, M.black, 0, -0.03, 0, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.025, 0.05, 0.025, M.black, s * 0.07, -0.05, 0, { r: 0.005 });
  for (const s of [-1, 1]) k.box(0.04, 0.03, 0.17, M.brass, s * 0.2, -0.07, 0, { r: 0.005 }); { const lb = canvasTex(T, 128, 96, (x, w, h) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, w, h); stencil(x, 'CAPE', w / 2, h / 2, 34, '#1f3a6a'); }); const p = plane(T, 0.1, 0.075, lb); p.position.set(0.1, -0.2, 0.082); g.add(p); }
  return noCheck(g); }
export function umbrella(T, col = '#26222a') { const M = mats(T), g = new T.Group(); g.name = 'umbrella'; const k = makeKit(T, g), C = M.S({ color: col, roughness: 0.5, side: T.DoubleSide });
  k.cyl(0.008, 0.008, 0.85, M.black, 0, 0.42, 0, { seg: 6 }); const cg = new T.ConeGeometry(0.55, 0.26, 8, 1, true); k.mesh(cg, C, 0, 0.82, 0, { ink: 'none' }); k.sph(0.015, M.black, 0, 0.96, 0, { seg: 6 }); k.tube([[0, 0, 0], [0.03, -0.06, 0], [0.07, -0.04, 0]], 0.01, M.wood, { segs: 6, radial: 5 }); return noCheck(g); }
export function gate(T) { const M = mats(T), g = new T.Group(); g.name = 'gate'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z);   // the gateway faces +z, gap x -2..2
  for (const s of [-1, 1]) { k.box(0.5, 3.0, 0.5, M.white, s * 2.25, 1.5, 0, { r: 0.04 }); k.sph(0.3, M.white, s * 2.25, 3.2, 0, { seg: 12 }); k.box(6, 1.6, 0.25, M.white, s * 5.5, 0.8, 0, { r: 0.03 }); for (let i = 0; i < 8; i++) k.box(0.08, 0.5, 0.08, M.iron, s * (3 + i * 0.7), 1.85, 0, { r: 0.01 }); }
  k.box(4.6, 0.35, 0.3, M.white, 0, 3.4, 0, { r: 0.03 }); const arch = canvasTex(T, 800, 120, (x, w, h) => { x.fillStyle = '#1f5a3a'; x.fillRect(0, 0, w, h); stencil(x, 'KINGSMEAD', w / 2, h / 2 + 4, 84, '#ffffff', { font: SERIF(84, 800) }); }); { const p = plane(T, 4.4, 0.33, arch); p.position.set(0, 3.4, 0.16); g.add(p); }
  const leaf = (s) => { const L = new T.Group(); L.position.set(s * 2.0, 0, 0); g.add(L); const kk = makeKit(T, L); for (let i = 0; i < 9; i++) kk.box(0.06, 2.0, 0.06, M.iron, -s * (0.12 + i * 0.22), 1.15, 0, { r: 0.01 }); for (const y of [0.3, 1.2, 2.0]) kk.box(2.0, 0.07, 0.07, M.iron, -s * 1.0, y, 0, { r: 0.01 }); kk.sph(0.05, M.iron, -s * 1.95, 1.2, 0.05, { seg: 6 }); return L; };
  const LL = leaf(-1), LR = leaf(1);
  const signT = canvasTex(T, 900, 420, (x, w, h) => { x.fillStyle = '#f4ecd0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f5a3a'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28); stencil(x, 'NO TIME', w / 2, 130, 140, '#1f5a3a', { font: SERIF(140, 800) }); stencil(x, 'LIMIT', w / 2, 290, 150, '#1f5a3a', { font: SERIF(150, 800) }); });
  const SIGN = new T.Group(); g.add(SIGN); { const kk = makeKit(T, SIGN); kk.box(1.5, 0.72, 0.05, M.wood, 0, 0, -0.03, { r: 0.01 }); const p = plane(T, 1.4, 0.65, signT); p.position.z = 0.0; SIGN.add(p); for (const s of [-1, 1]) kk.tube([[s * 0.6, 0.36, 0], [s * 0.3, 0.62, 0]], 0.008, M.black, { segs: 2, radial: 4 }); }
  const CROSS = new T.Group(); SIGN.add(CROSS); const cm = new T.MeshBasicMaterial({ color: '#e0201c', toneMapped: false }); const bars = [0.42, -0.42].map(a => { const m = new T.Mesh(new T.BoxGeometry(1.5, 0.12, 0.01), cm); m.rotation.z = a; m.position.z = 0.012; m.userData.inkClass = 'hidden'; CROSS.add(m); return m; });
  const CHAIN = new T.Group(); g.add(CHAIN); { const kk = makeKit(T, CHAIN); for (let i = 0; i < 7; i++) kk.mesh(new T.TorusGeometry(0.035, 0.01, 5, 10), M.steel, -0.2 + i * 0.065, 1.2, 0.08, { rot: [0, i % 2 ? Math.PI / 2 : 0, 0], ink: 'none' }); kk.box(0.12, 0.14, 0.05, M.brass, 0.05, 1.08, 0.1, { r: 0.02 }); kk.mesh(new T.TorusGeometry(0.04, 0.01, 5, 10, Math.PI), M.steel, 0.05, 1.16, 0.1, { ink: 'none' }); }
  g.userData.set = (q = {}) => { const o = clamp(q.open ?? 0); LL.rotation.y = -o * 1.3; LR.rotation.y = o * 1.3; CHAIN.visible = (q.lock ?? 0) > 0.5;
    const f = clamp(q.sign ?? 0), sw = f < 0.35 ? f / 0.35 : 1; // swings off one hook, then drops to the grass
    const drop = clamp((f - 0.35) / 0.65), yy = lerp(1.95, 0.05 + 0.02, drop * drop); SIGN.position.set(0.0 + 0.3 * sw, yy, 0.12 + 0.25 * drop); SIGN.rotation.set(-drop * 1.35, 0, sw * 0.55 * (1 - drop) + drop * 0.25);
    const c = clamp(q.cross ?? 0); bars[0].scale.x = Math.max(0.001, clamp(c * 2)); bars[1].scale.x = Math.max(0.001, clamp(c * 2 - 1)); CROSS.visible = c > 0.01; g.updateMatrixWorld(true); };
  g.userData.set({}); g.userData.sign = SIGN; g.userData.leaves = [LL, LR]; g.userData.marks = { lockAt: V(0.05, 1.1, 0.12) }; return g; }
