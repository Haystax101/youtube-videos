// READY: clubhouse76 kitchen76 talentStage cinemaStreet props cast  (agent B, ep 069 "The worst golfer ever to play in the Open", beats 6-12)
// Second-half sets and props for Maurice Flitcroft (England, 1976 onward). Ricks look: plain matte MeshStandard materials (no scanned or
// speckled textures on big near-camera surfaces: 065 failed QA on a scanned desk), bevelled shapes with baked ink normals (interiors.js
// makeKit), canvas text on plane meshes (never sprites: sprites write no depth and the focus blur cuts them up). 1 unit = 1 m, y up.
// Every set(q) is a pure function of its arguments (frames render out of order). No real logos, crests or film titles.
//
//   import * as LB from '../../prototypes/ricks-look/links1976b.js';
// ---- SETS (Groups for X.addSet) ----
//   LB.clubhouse76(T)  INDOOR: a 1970s golf clubhouse hall, open toward +z, back wall z -2.6, floor y 0. Zones along x:
//     office (x -6..-2): the official's desk (top marks.office.top) with the BANNED paper and an ink pad, a window, filing cabinets;
//     hatch (x -1.2..1.2): a booth with a counter (top 1.05) and an opening; the official stands inside (marks.hatchIn), players in front;
//     sign-in desk (x 3): marks.signDesk (top), the visitors' book spot, the notice board on the back wall (marks.notice);
//     the door (marks.door, the doorway at x 5.6 on the back wall, a bright outside); the trophy cabinet (marks.cabinet, x 7.6).
//     userData.set({ t, notice (0..1 the BANNED notice pinned up), door (0..1 open) }).
//   LB.kitchen76(T)  INDOOR: Maurice's small kitchen: table (top marks.tableTop) with plain oilcloth, the golf book, a teapot and mug,
//     window with net curtains, cooker, cupboards. marks: table, form (where the entry form lies), maurice (stands behind the table).
//   LB.talentStage(T)  INDOOR: a church-hall talent night: stage (top 0.8, front edge z 0, x -4..4), red curtains, a TALENT NIGHT bulb
//     sign (userData.set({ t, sign 0..1 lit })), a mic stand, the judges' table (marks.judges[]: seat spots, facing -z, marks.jtable top),
//     the sign-up lectern by the stage steps (marks.lectern, top marks.lecternTop).
//   LB.cinemaStreet(T, A)  OUTDOOR ('dusk'): a cinema front (facade along x at z -2), a marquee reading THE WORST GOLFER with chasing
//     bulbs (userData.set({ t, lit 0..1 letters on })), poster cases, a ticket booth, pavement, street lamps, neighbours.
//     marks: queue[] (spots along the pavement), booth, marquee.
// ---- PROPS ----
//   entryForm(T)  the entry form (lies flat, top +y, reads toward +z): set({ hiA, ringA, hiP, ringP, tick }) all 0..1.
//   banPaper(T)  a sheet with M. FLITCROFT 121 and the red BANNED FOR LIFE ink: set(k 0..1 ink).
//   rubberStamp(T)  handle at the origin (the grip), the rubber 0.12 below.   pen(T)  a pen: origin at the grip, tip at -y 0.075.
//   notes(T)  a small fan of bank notes (origin at the grip).   book(T)  the visitors' book: set({ write 0..1 ARNOLD PALMTREE, t }).
//   trophy(T)  the WORST SCORE trophy (origin at the base, 0.42 tall, a silhouette golfer on top, plaque toward +z).
//   signForm(T)  the talent-night sign-up sheet: set(write 0..1 FAMOUS SINGER).   mic(T)  a hand microphone (origin at the grip).
//   card(T, text, o)  a flat text card mesh (camera-facing by the caller), userData.base = its scale.
// ---- PEOPLE (makeSticky specs for the people only beats 6-12 have; Maurice, the partners and the official come from links1976.js) ----
//   mauriceSpec(), partnerSpec(i), officialSpec(), crowdSpec(i), golferSpec(i), memberSpec(i), singerSpec(), judgeSpec(i), queueSpec(i)
//   disguise(spec, state)  the same spec with a flat cap, dark glasses and a stick-on moustache drawn on the face:
//     state = { glasses 0/1, tache 0/1, slip 0..1 }, mutated by the shot each frame before place() (faceKey redraws on change).

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';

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
const HAND = (s) => `italic 700 ${s}px Georgia, 'Times New Roman', serif`;
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.75, transparent: !!o.alpha, depthWrite: !o.alpha, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.emis ? '#ffffff' : '#000000', emissiveMap: o.emis ? tex : null, emissiveIntensity: o.emis ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
// write text progressively (k 0..1 of its letters), handwriting: the pen tip position is returned (canvas px)
const writeText = (x, text, cx, cy, size, k, font, color = '#1f2a6a') => { x.font = font(size); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; const w = x.measureText(text).width, x0 = cx - w / 2;
  const n = Math.floor(text.length * clamp(k)), part = text.slice(0, n); x.fillStyle = color; x.fillText(part, x0, cy); return [x0 + x.measureText(part).width, cy]; };

function mats(T) { return cache(T, 'mats69b', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.85, ...o }), NS = new T.Vector2(K.NORMAL_SCALE * 0.6, K.NORMAL_SCALE * 0.6), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  // only big, quiet patterns (no speckle): plank lines, panel frames, wide checks
  const floor = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(691); for (let i = 0; i < 8; i++) { x.fillStyle = sh('#9a6a42', 0.95 + r() * 0.08); x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(60,34,14,.35)'; x.fillRect(0, i * 32, w, 2); hx.fillStyle = '#505050'; hx.fillRect(0, i * 32, w, 2);
    const o = r() * w; x.fillRect(o, i * 32, 2, 32); hx.fillRect(o, i * 32, 2, 32); } }, { strength: 0.6 });
  const panel = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#6a4428'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a381f'; x.fillRect(18, 18, w - 36, h - 36); x.fillStyle = '#704a2c'; x.fillRect(30, 30, w - 60, h - 60);
    hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); hx.fillStyle = '#505050'; hx.fillRect(18, 18, w - 36, h - 36); hx.fillStyle = '#909090'; hx.fillRect(30, 30, w - 60, h - 60); }, { strength: 0.9 });
  const oilcloth = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#dcd2c0'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(70,130,90,.32)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 64, 0, 32, h); x.fillRect(0, i * 64, w, 32); } }, { strength: 0.2 });
  const curtain = K.paint(T, 256, 256, (x, hx, w, h) => { for (let i = 0; i < 16; i++) { const k = 0.5 + 0.5 * Math.sin(i / 16 * TAU * 2); x.fillStyle = sh('#b0202c', 0.78 + 0.3 * k); x.fillRect(i * 16, 0, 16, h); hx.fillStyle = `rgb(${90 + 120 * k},${90 + 120 * k},${90 + 120 * k})`; hx.fillRect(i * 16, 0, 16, h); } }, { strength: 1.2 });
  const paving = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#9a968e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(40,40,40,.35)'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64, 0, 2, h); x.fillRect(0, i * 64, w, 2); } hx.fillStyle = '#505050'; for (let i = 0; i <= 4; i++) { hx.fillRect(i * 64, 0, 3, h); hx.fillRect(0, i * 64, w, 3); } }, { strength: 0.8 });
  const brick = K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#a85a40'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(230,214,190,.55)'; for (let j = 0; j <= 16; j++) x.fillRect(0, j * 16, w, 2); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) x.fillRect(i * 32 + (j % 2) * 16, j * 16, 2, 16);
    hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; for (let j = 0; j <= 16; j++) hx.fillRect(0, j * 16, w, 2); }, { strength: 1.0 });
  return { S, floor: X(floor, { roughness: 0.75 }), panel: X(panel, { roughness: 0.7 }), oilcloth: X(oilcloth, { roughness: 0.6 }), curtain: X(curtain, { roughness: 0.95 }), paving: X(paving, { roughness: 0.95 }), brick: X(brick, { roughness: 0.92 }),
    oak: S({ color: '#7a5236', roughness: 0.7 }), oakD: S({ color: '#5a3a26', roughness: 0.7 }), oakL: S({ color: '#a8784a', roughness: 0.7 }), cream: S({ color: '#efe4c8' }), wallG: S({ color: '#7f9a78', roughness: 0.95 }), wallY: S({ color: '#e8d49a', roughness: 0.95 }),
    carpet: S({ color: '#7a2a30', roughness: 0.98 }), white: S({ color: '#f4f1ea', roughness: 0.6 }), paper: S({ color: '#f6f2e6', roughness: 0.9 }), black: S({ color: '#26222a', roughness: 0.5 }), grey: S({ color: '#8a8a90', roughness: 0.6 }), greyD: S({ color: '#4a4a52', roughness: 0.6 }),
    brass: S({ color: '#e0b04a', roughness: 0.3, metalness: 0.75 }), gold: S({ color: '#f2c24a', roughness: 0.22, metalness: 0.85 }), silver: S({ color: '#d8dce4', roughness: 0.2, metalness: 0.85 }), steel: S({ color: '#8a8e96', roughness: 0.35, metalness: 0.6 }),
    glass: new T.MeshStandardMaterial({ color: '#cfe6f4', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.18, depthWrite: false }), lamp: new T.MeshBasicMaterial({ color: '#fff2c8', toneMapped: false }), bulbOff: S({ color: '#8a7a5a', roughness: 0.4 }),
    outside: new T.MeshBasicMaterial({ color: '#dff0ff', toneMapped: false }), red: S({ color: '#d8302a', roughness: 0.55 }), redD: S({ color: '#8a1f22' }), green: S({ color: '#2f7a4a' }), greenD: S({ color: '#1f5a3a' }), blue: S({ color: '#2a6ad8' }), navy: S({ color: '#1f2a4a' }),
    yellow: S({ color: '#ffd23a' }), orange: S({ color: '#ff8a2a' }), teal: S({ color: '#2ab0a8' }), purple: S({ color: '#7a3ac8' }), pink: S({ color: '#ff7aa8' }), cooker: S({ color: '#e8e4da', roughness: 0.4 }), tile: S({ color: '#d8e8e0', roughness: 0.4 }),
    grass: S({ color: '#5a9a3e', roughness: 0.95 }), grassL: S({ color: '#74b24a', roughness: 0.95 }), green2: S({ color: '#4e9a3a', roughness: 0.9 }), sand: S({ color: '#e2cc94', roughness: 0.95 }), dune: S({ color: '#c8b27a', roughness: 0.95, flatShading: true }), marram: S({ color: '#9aa85a', roughness: 0.95, flatShading: true }),
    stageW: S({ color: '#6a4a30', roughness: 0.6 }), night: new T.MeshBasicMaterial({ color: '#1a2450', toneMapped: false }), road: S({ color: '#4a4a50', roughness: 0.95 }), plaster: S({ color: '#e8dcc4', roughness: 0.95 }), deco: S({ color: '#d8c8a0', roughness: 0.8 }) }; }); }
export const MATS = mats;

// ================================================================= PEOPLE =============================================
export const mauriceSpec = () => ({ bean: true, seed: 6901, hat: 'none', hair: '#3a2a1e', hairStyle: 'side', brows: 'thick', wide: 0.9,
  costume: { base: '#c89a3a', stripes: '#8a5a1a', stripeN: 3, collar: '#ffffff', trousers: '#5a5a62', seed: 6901 }, sleeve: '#c89a3a', legC: '#5a5a62', shoe: '#3a2a1e' });
export const partnerSpec = (i = 0) => ({ bean: true, seed: 6910 + i, hat: i ? 'none' : 'flatcap', hatC: '#e8e2d2', hair: ['#c08a3a', '#2a1a12'][i % 2], hairStyle: 'side', brows: 'thick',
  costume: { base: ['#e04a3a', '#2a8ad8'][i % 2], collar: '#ffffff', trousers: ['#f0e8d0', '#2a2a3a'][i % 2], belt: '#ffffff', seed: 6910 + i }, sleeve: ['#e04a3a', '#2a8ad8'][i % 2], legC: ['#f0e8d0', '#2a2a3a'][i % 2], shoe: '#f4f0e6' });
export const officialSpec = () => ({ bean: true, seed: 6920, hat: 'none', hair: '#9a9690', hairStyle: 'side', tache: true, tacheC: '#b8b4ac', brows: 'bushy', browC: '#d8d4cc', wide: 1.08,
  costume: { base: '#1f2a4a', coat: '#1f2a4a', collar: '#ffffff', buttons: '#e0b04a', lapels: '#2a3a5a', stripes: undefined, seed: 6920 }, sleeve: '#1f2a4a', legC: '#5a5a62', shoe: '#1a1414' });
export const crowdSpec = (i = 0) => ({ bean: true, seed: 6930 + i, hat: ['flatcap', 'none', 'flatcap', 'none', 'flatcap', 'none'][i % 6], hatC: ['#5a4a3a', '#3a4a5a', '#7a6a4a'][i % 3], hair: ['#3a2416', '#c08a3a', '#1f1512', '#7a4420', '#a8a4a0', '#5a2a1a'][i % 6], hairStyle: ['side', 'bob', 'side', 'bun', 'side', 'bowl'][i % 6],
  costume: { base: ['#6a7a4a', '#c8504a', '#4a6a9a', '#d8a83a', '#7a5a8a', '#3a7a6a'][i % 6], coat: i % 2 ? undefined : ['#6a7a4a', '#c8504a', '#4a6a9a'][i % 3], collar: '#f4f0e6', trousers: '#4a4440', seed: 6930 + i }, sleeve: ['#6a7a4a', '#c8504a', '#4a6a9a', '#d8a83a', '#7a5a8a', '#3a7a6a'][i % 6], legC: '#4a4440' });
export const golferSpec = () => ({ bean: true, seed: 6940, hat: 'none', hair: '#2a1a12', hairStyle: 'side', brows: 'thick', wide: 1.05,
  costume: { base: '#ff7aa8', collar: '#ffffff', trousers: '#2a3a5a', belt: '#1a1a1a', seed: 6940 }, sleeve: '#ff7aa8', legC: '#2a3a5a', shoe: '#f4f4f0' });
export const memberSpec = (i = 0) => ({ bean: true, seed: 6945 + i, hat: 'none', hair: ['#5a3a1a', '#c8c4bc'][i % 2], hairStyle: ['bob', 'side'][i % 2],
  costume: { base: ['#2ab0a8', '#ffd23a'][i % 2], collar: '#ffffff', trousers: ['#3a3a4a', '#5a4a3a'][i % 2], seed: 6945 + i }, sleeve: ['#2ab0a8', '#ffd23a'][i % 2], legC: ['#3a3a4a', '#5a4a3a'][i % 2] });
export const singerSpec = () => ({ bean: true, seed: 6950, hat: 'none', hair: '#e0a040', hairStyle: 'bowl', brows: 'thick',
  costume: { base: '#c03ad8', vest: '#ffd23a', buttons: '#ffffff', collar: '#ffffff', trousers: '#2a2a3a', seed: 6950 }, sleeve: '#c03ad8', legC: '#2a2a3a', shoe: '#ffffff' });
export const judgeSpec = (i = 0) => ({ bean: true, seed: 6955 + i, hat: 'none', hair: ['#2a1a12', '#8a4a2a', '#d8d4cc'][i % 3], hairStyle: ['bun', 'side', 'side'][i % 3], tache: i === 2, tacheC: '#d8d4cc',
  costume: { base: ['#2a6ad8', '#3a3a4a', '#7a2a30'][i % 3], coat: i ? ['#2a6ad8', '#3a3a4a', '#7a2a30'][i % 3] : undefined, collar: '#ffffff', trousers: '#2a2a3a', seed: 6955 + i }, sleeve: ['#2a6ad8', '#3a3a4a', '#7a2a30'][i % 3], legC: '#2a2a3a' });
export const queueSpec = (i = 0) => crowdSpec(i + 7);
// the disguise: a flat cap, big dark glasses and a stick-on moustache drawn over the face (face frame of sticky.js: x right, y down,
// 1 unit = SPAN/S of the canvas; eyes at (+-0.275, 0.05), mouth at 0.36)
export function disguise(spec, st) {
  const draw = (x, S) => { const k = S / (0.76 * Math.PI), P = (fx, fy) => [S / 2 + fx * k, S / 2 + fy * k]; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.lineJoin = 'round'; x.lineCap = 'round';
    if (st.glasses) { x.fillStyle = '#16141c'; x.strokeStyle = '#0c0a10'; x.lineWidth = 0.03 * k;
      for (const d of [-1, 1]) { const [cx, cy] = P(d * 0.275, 0.06); x.beginPath(); x.roundRect(cx - 0.2 * k, cy - 0.13 * k, 0.4 * k, 0.27 * k, 0.1 * k); x.fill(); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - 0.08 * k, cy - 0.05 * k, 0.06 * k, 0.025 * k, -0.5, 0, TAU); x.fill(); x.fillStyle = '#16141c'; }
      x.lineWidth = 0.04 * k; x.beginPath(); const [a0, b0] = P(-0.08, 0.04), [a1, b1] = P(0.08, 0.04); x.moveTo(a0, b0); x.quadraticCurveTo(S / 2, b0 - 0.04 * k, a1, b1); x.stroke();
      for (const d of [-1, 1]) { const [p0, q0] = P(d * 0.475, 0.02), [p1, q1] = P(d * 0.66, 0.0); x.beginPath(); x.moveTo(p0, q0); x.lineTo(p1, q1); x.stroke(); } }
    if (st.tache) { const sl = clamp(st.slip || 0), [ax, ay] = P(0.27, 0.215); x.translate(ax, ay); x.scale(0.82, 0.82); x.translate(-ax, -ay); x.translate(ax, ay); x.rotate(-0.55 * sl); x.translate(-ax, -ay - 0.0 * k); x.translate(0, 0.05 * k * sl);
      const [cx, cy] = P(0, 0.215); x.fillStyle = '#121014'; x.beginPath(); x.moveTo(cx, cy - 0.05 * k);
      x.bezierCurveTo(cx - 0.12 * k, cy - 0.1 * k, cx - 0.3 * k, cy - 0.08 * k, cx - 0.36 * k, cy - 0.0 * k); x.bezierCurveTo(cx - 0.33 * k, cy + 0.07 * k, cx - 0.16 * k, cy + 0.06 * k, cx - 0.04 * k, cy + 0.03 * k);
      x.quadraticCurveTo(cx, cy + 0.01 * k, cx + 0.04 * k, cy + 0.03 * k); x.bezierCurveTo(cx + 0.16 * k, cy + 0.06 * k, cx + 0.33 * k, cy + 0.07 * k, cx + 0.36 * k, cy); x.bezierCurveTo(cx + 0.3 * k, cy - 0.08 * k, cx + 0.12 * k, cy - 0.1 * k, cx, cy - 0.05 * k); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 0.012 * k; for (let i = -4; i <= 4; i++) { if (!i) continue; x.beginPath(); x.moveTo(cx + i * 0.07 * k, cy - 0.03 * k); x.lineTo(cx + i * 0.08 * k, cy + 0.04 * k); x.stroke(); } }
    x.restore(); };
  return { ...spec, hat: 'flatcap', hatC: '#4a4a52', drawExtra: draw, faceKey: () => `${st.glasses ? 1 : 0}${st.tache ? 1 : 0}${Math.round(clamp(st.slip || 0) * 10)}` }; }

// ================================================================= LIGHT ==============================================
const L_CLUB = { tone: { lit: [1.5, 1.38, 1.2], shade: [0.62, 0.54, 0.62], lift: [0.035, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: 'interior',
  env: { hemi: ['#fff0d8', '#8a6a5a', 1.35], sun: ['#ffe8c0', 2.3], fill: 0.55, lamps: 1, envI: 0.3, fog: ['#4a3a30', 40, 160], exp: 0.78 } };
const L_KITCHEN = { tone: { lit: [1.28, 1.22, 1.08], shade: [0.56, 0.52, 0.6], lift: [0.035, 0.035, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: 'interior',
  env: { hemi: ['#fff2e0', '#6a5a4a', 1.0], sun: ['#fff0d8', 2.0], fill: 0.45, lamps: 1, envI: 0.25, fog: ['#5a4a40', 30, 120], exp: 0.72 } };
const L_STAGE = { tone: { lit: [1.55, 1.32, 1.2], shade: [0.5, 0.4, 0.62], lift: [0.03, 0.025, 0.045], term: 0.2, lambert: 0.25, sideK: 0.84, spec: 0.45 }, head: 'interior',
  env: { hemi: ['#ffe0c8', '#5a3a5a', 1.2], sun: ['#ffe8c8', 2.6], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#2a1a2a', 30, 120], exp: 0.78 } };
export const LIGHTS = { club: L_CLUB, kitchen: L_KITCHEN, stage: L_STAGE };
const pend = (T, root, k, M, pts, HH, lamps, kk = 4) => { for (const [x, z] of pts) { k.cyl(0.012, 0.012, 0.5, M.black, x, HH - 0.25, z, { seg: 6 }); const g = k.cyl(0.24, 0.1, 0.2, M.cream, x, HH - 0.6, z, { seg: 18, open: true, cast: false }); g.userData.noCheck = true;
  k.sph(0.06, M.lamp, x, HH - 0.66, z, { seg: 10, cast: false }); const L = new T.PointLight('#ffe2b0', 0, 10, 1.2); L.position.set(x, HH - 0.8, z); L.userData.k = kk; root.add(L); lamps.push(L); } };
const frameArt = (T, root, k, M, x, y, z, w, h, draw, ry = 0) => { const tx = canvasTex(T, 320, Math.round(320 * h / w), draw); const g = k.group(x, y, z, ry); k.box(w + 0.08, h + 0.08, 0.04, M.brass, 0, 0, 0, { p: g, r: 0.01 }); const p = plane(T, w, h, tx); p.position.set(0, 0, 0.022); g.add(p); return g; };
const scenery = (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ac0ec'); g.addColorStop(1, '#e8f0f0'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#5aa83e'; x.beginPath(); x.moveTo(0, h * 0.7); x.quadraticCurveTo(w * 0.3, h * 0.55, w * 0.6, h * 0.68); x.quadraticCurveTo(w * 0.8, h * 0.75, w, h * 0.62); x.lineTo(w, h); x.lineTo(0, h); x.fill();
  x.fillStyle = '#e2cc94'; x.beginPath(); x.ellipse(w * 0.4, h * 0.82, w * 0.12, h * 0.04, 0, 0, TAU); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.7, h * 0.68); x.lineTo(w * 0.7, h * 0.45); x.stroke(); x.fillStyle = '#e04a3a'; x.fillRect(w * 0.7, h * 0.45, w * 0.06, h * 0.05); };

// ================================================================= CLUBHOUSE ==========================================
export function clubhouse76(T) { const M = mats(T), root = new T.Group(); root.name = 'clubhouse76'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(692), lamps = [];
  const X0 = -7.2, X1 = 9.4, Z0 = -2.6, Z1 = 6, HH = 3.1;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: [1.4, 1.4] }); k.box(X1 - X0, 0.1, Z1 - Z0, M.cream, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (const [a, b] of [[-3.4, 3.8], [6.6, 3.6]]) k.box(b, 0.012, 2.6, M.carpet, a, 0.006, -0.3, { r: 0, cast: false });
  // back wall: oak panelling to 1.25 m, dado rail, green paper above, a gap for the door (x 5.0..6.2) and the office window (x -5.6..-3.4, y 1.2..2.4)
  const DX0 = 5.0, DX1 = 6.2, DH = 2.2, WX0 = -5.8, WX1 = -3.6, WY0 = 1.25, WY1 = 2.45;
  const wallSeg = (a, b, y0, y1) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; const mid = (y0 + y1) / 2; if (y0 < 1.25) { const top = Math.min(1.25, y1); k.box(b - a, top - y0, 0.12, M.panel, (a + b) / 2, (y0 + top) / 2, Z0, { r: 0, cast: false, cls: 'silhouette', uv: [0.8, 0.8] }); }
    if (y1 > 1.25) { const bot = Math.max(1.25, y0); k.box(b - a, y1 - bot, 0.12, M.wallG, (a + b) / 2, (bot + y1) / 2, Z0, { r: 0, cast: false, cls: 'silhouette' }); } };
  wallSeg(X0, WX0, 0, HH); wallSeg(WX0, WX1, 0, WY0); wallSeg(WX0, WX1, WY1, HH); wallSeg(WX1, DX0, 0, HH); wallSeg(DX0, DX1, DH, HH); wallSeg(DX1, X1, 0, HH);
  k.box(DX0 - X0, 0.06, 0.08, M.oakD, (X0 + DX0) / 2, 1.27, Z0 + 0.06, { r: 0.01 }); k.box(X1 - DX1, 0.06, 0.08, M.oakD, (DX1 + X1) / 2, 1.27, Z0 + 0.06, { r: 0.01 });
  for (const x of [X0, X1]) { k.box(0.12, 1.25, Z1 - Z0, M.panel, x, 0.625, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette', uv: [0.8, 0.8] }); k.box(0.12, HH - 1.25, Z1 - Z0, M.wallG, x, 1.25 + (HH - 1.25) / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' }); }
  k.box(X1 - X0, 0.12, 0.05, M.oakD, (X0 + X1) / 2, 0.06, Z0 + 0.08, { r: 0.005 });
  // the office window: mullions and a painted links view behind
  { const tx = canvasTex(T, 512, 280, scenery); const p = plane(T, WX1 - WX0 + 0.6, WY1 - WY0 + 0.4, tx, { emis: 0.9 }); p.position.set((WX0 + WX1) / 2, (WY0 + WY1) / 2, Z0 - 0.4); root.add(p);
    for (const x of [WX0, (WX0 + WX1) / 2, WX1]) k.box(0.07, WY1 - WY0, 0.14, M.white, x, (WY0 + WY1) / 2, Z0, { r: 0.01 }); for (const y of [WY0, (WY0 + WY1) / 2, WY1]) k.box(WX1 - WX0, 0.07, 0.14, M.white, (WX0 + WX1) / 2, y, Z0, { r: 0.01 }); k.box(WX1 - WX0 + 0.2, 0.05, 0.22, M.white, (WX0 + WX1) / 2, WY0 - 0.04, Z0 + 0.08, { r: 0.01 }); }
  // the doorway: frame, an open door, a bright outside and a doormat
  for (const x of [DX0 - 0.05, DX1 + 0.05]) k.box(0.1, DH + 0.05, 0.22, M.white, x, DH / 2, Z0 + 0.02, { r: 0.01 }); k.box(DX1 - DX0 + 0.2, 0.1, 0.22, M.white, (DX0 + DX1) / 2, DH + 0.03, Z0 + 0.02, { r: 0.01 });
  { const tx = canvasTex(T, 300, 480, (x, w, h) => { scenery(x, w, h); }); const p = plane(T, 1.6, 2.6, tx, { emis: 1.0 }); p.position.set((DX0 + DX1) / 2, 1.2, Z0 - 0.9); root.add(p); k.box(1.4, 0.1, 1.0, M.green2, (DX0 + DX1) / 2, -0.04, Z0 - 0.5, { r: 0, cast: false }); }
  const DOOR = new T.Group(); DOOR.position.set(DX1, 0, Z0 - 0.03); root.add(DOOR); { const kd = makeKit(T, DOOR); kd.box(1.16, DH - 0.04, 0.05, M.oak, -0.58, DH / 2, 0, { r: 0.01 }); kd.box(0.9, 0.6, 0.02, M.oakD, -0.58, 1.55, 0.03, { r: 0.01 }); kd.box(0.9, 0.8, 0.02, M.oakD, -0.58, 0.6, 0.03, { r: 0.01 }); kd.sph(0.035, M.brass, -1.05, 1.0, 0.05, { seg: 8 }); }
  DOOR.traverse(o => { if (o.isMesh) o.userData.keep = true; }); DOOR.userData.keep = true;
  k.box(1.0, 0.02, 0.6, M.carpet, (DX0 + DX1) / 2, 0.01, Z0 + 0.45, { r: 0, cast: false });
  // honours boards (invented names) and pictures along the walls
  const honours = (x0, title, names) => { const tx = canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#3a2416'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b04a'; x.lineWidth = 10; x.strokeRect(16, 16, w - 32, h - 32); stencil(x, title, w / 2, 70, 44, '#f2c24a', { font: SERIF(44) });
    names.forEach((n, i) => stencil(x, n, w / 2, 150 + i * 62, 34, '#f2dc9a', { font: SERIF(34, 400) })); }); const g = k.group(x0, 2.15, Z0 + 0.08); k.box(1.2, 1.45, 0.05, M.oakD, 0, 0, 0, { p: g, r: 0.01 }); const p = plane(T, 1.1, 1.35, tx); p.position.z = 0.03; g.add(p); };
  honours(-1.9, 'CAPTAINS', ['R. ASHWORTH', 'G. BELL', 'T. CROOKS', 'H. DALE', 'W. EVANS', 'P. FROST', 'J. GREEN', 'L. HOLT']);
  honours(8.4, 'CHAMPIONS', ['A. IRWIN', 'D. JONES', 'F. KERR', 'B. LANE', 'C. MOSS', 'E. NASH', 'K. OATES', 'S. PRICE']);
  frameArt(T, root, k, M, 0.9, 2.2, Z0 + 0.09, 0.9, 0.62, scenery); frameArt(T, root, k, M, -6.4, 2.0, Z0 + 0.09, 0.7, 0.9, (x, w, h) => { x.fillStyle = '#e8d8b0'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a3a26'; x.beginPath(); x.ellipse(w / 2, h * 0.42, w * 0.22, h * 0.24, 0, 0, TAU); x.fill(); x.fillStyle = '#2a3a5a'; x.fillRect(w * 0.2, h * 0.68, w * 0.6, h * 0.32); });
  pend(T, root, k, M, [[-4.2, -0.2], [0, 0.2], [3.4, -0.2], [7.4, -0.2]], HH, lamps);
  // ---- office: desk, chair, in-tray, phone, lamp, ink pad, filing cabinets, a hat stand
  const OX = -4.4, OZ = -0.55, OT = 0.76, dm = M.oak;
  k.box(1.7, 0.06, 0.85, dm, OX, OT - 0.03, OZ, { r: 0.012 }); for (const s of [-1, 1]) k.box(0.48, OT - 0.06, 0.8, M.oakD, OX + s * 0.58, (OT - 0.06) / 2, OZ, { r: 0.012 }); k.box(0.66, 0.5, 0.04, M.oakD, OX, 0.45, OZ - 0.38, { r: 0.006 });
  for (let i = 0; i < 3; i++) k.box(0.4, 0.012, 0.03, M.brass, OX + (i ? 0.58 : -0.58), 0.18 + 0.2 * i, OZ + 0.41, { r: 0 });
  k.box(0.34, 0.07, 0.26, M.oakL, OX - 0.6, OT + 0.035, OZ - 0.15, { r: 0.008 }); for (let i = 0; i < 4; i++) k.box(0.22, 0.004, 0.3, M.paper, OX - 0.6, OT + 0.02 + i * 0.012, OZ - 0.15, { r: 0.001, rot: [0, 0.06 * i - 0.1, 0] });
  k.box(0.2, 0.07, 0.24, M.black, OX + 0.62, OT + 0.035, OZ - 0.2, { r: 0.02 }); k.box(0.24, 0.05, 0.06, M.black, OX + 0.62, OT + 0.1, OZ - 0.2, { r: 0.02 });
  k.cyl(0.07, 0.09, 0.03, M.brass, OX - 0.62, OT + 0.015, OZ + 0.2, { seg: 14 }); k.cyl(0.012, 0.012, 0.32, M.brass, OX - 0.62, OT + 0.17, OZ + 0.2, { seg: 6 }); k.cyl(0.05, 0.12, 0.12, M.greenD, OX - 0.62, OT + 0.34, OZ + 0.25, { seg: 16, open: true, rot: [0.5, 0, 0] });
  k.box(0.14, 0.02, 0.1, M.black, OX + 0.36, OT + 0.01, OZ - 0.2, { r: 0.004 }); k.box(0.12, 0.004, 0.08, M.red, OX + 0.36, OT + 0.022, OZ - 0.2, { r: 0.001 });   // ink pad
  for (let i = 0; i < 2; i++) { const x = -6.4 + i * 0.6; k.box(0.52, 1.3, 0.6, M.greyD, x, 0.65, Z0 + 0.4, { r: 0.015 }); for (let j = 0; j < 4; j++) { k.box(0.46, 0.012, 0.01, M.black, x, 0.3 + j * 0.31, Z0 + 0.71, { r: 0 }); k.box(0.1, 0.03, 0.03, M.steel, x, 0.2 + j * 0.31, Z0 + 0.72, { r: 0.008 }); } }
  { const g = k.group(-6.6, 0, 0.6); k.cyl(0.2, 0.22, 0.04, M.oakD, 0, 0.02, 0, { p: g, seg: 14 }); k.cyl(0.025, 0.025, 1.75, M.oakD, 0, 0.88, 0, { p: g, seg: 8 }); for (let i = 0; i < 4; i++) k.cyl(0.012, 0.012, 0.22, M.oakD, Math.cos(i * 1.57) * 0.08, 1.7, Math.sin(i * 1.57) * 0.08, { p: g, seg: 6, rot: [Math.sin(i * 1.57) * 0.9, 0, -Math.cos(i * 1.57) * 0.9] }); k.cyl(0.14, 0.16, 0.08, M.navy, 0.1, 1.72, 0, { p: g, seg: 14 }); }
  // ---- the hatch booth: walls at z -1.55 with an opening, a counter, a sign, a cash tin inside
  const HZ = -1.55, HX0 = -1.3, HX1 = 1.3, HO0 = -0.62, HO1 = 0.62, HC = 1.05, HT = 1.95;
  k.box(HO0 - HX0, HH, 0.12, M.wallY, (HX0 + HO0) / 2, HH / 2, HZ, { r: 0, cls: 'silhouette' }); k.box(HX1 - HO1, HH, 0.12, M.wallY, (HO1 + HX1) / 2, HH / 2, HZ, { r: 0, cls: 'silhouette' });
  k.box(HO1 - HO0, HC, 0.12, M.panel, 0, HC / 2, HZ, { r: 0, uv: [0.8, 0.8] }); k.box(HO1 - HO0, HH - HT, 0.12, M.wallY, 0, HT + (HH - HT) / 2, HZ, { r: 0 });
  for (const x of [HX0, HX1]) k.box(0.12, HH, HZ - Z0, M.wallY, x, HH / 2, (HZ + Z0) / 2, { r: 0, cls: 'silhouette' });
  k.box(HO1 - HO0 + 0.3, 0.05, 0.42, M.oakL, 0, HC + 0.025, HZ + 0.05, { r: 0.01 }); for (const x of [HO0, HO1]) k.box(0.06, HT - HC, 0.16, M.oakD, x, (HC + HT) / 2, HZ, { r: 0.01 }); k.box(HO1 - HO0 + 0.12, 0.06, 0.16, M.oakD, 0, HT, HZ, { r: 0.01 });
  { const tx = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#f6f0dc'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); stencil(x, 'SECRETARY', w / 2, h / 2 + 4, 64, '#1f2a4a', { font: SERIF(64) }); }); const p = plane(T, 0.9, 0.22, tx); p.position.set(0, HT + 0.2, HZ + 0.065); root.add(p); }
  { const tx = canvasTex(T, 256, 200, (x, w, h) => { x.fillStyle = '#fffbe8'; x.fillRect(0, 0, w, h); stencil(x, 'ENTRY FEES', w / 2, 70, 40, '#d8261c', { font: FONT(40) }); stencil(x, 'REFUNDS', w / 2, 140, 46, '#1f2a4a', { font: FONT(46) }); }); const p = plane(T, 0.32, 0.25, tx); p.position.set(HO1 + 0.3, 1.55, HZ + 0.065); p.rotation.z = 0.06; root.add(p); }
  k.box(1.8, 0.06, 0.6, M.oakD, 0, 0.9, HZ - 0.55, { r: 0.01 }); k.box(0.3, 0.12, 0.2, M.green, 0.4, 0.99, HZ - 0.55, { r: 0.01 }); k.box(1.8, 0.86, 0.06, M.oakD, 0, 0.45, HZ - 0.82, { r: 0.006 });
  for (let i = 0; i < 6; i++) k.box(0.05, 0.25 + r() * 0.1, 0.18, [M.red, M.blue, M.green, M.yellow, M.navy][i % 5], -0.9 + i * 0.07, 1.7 + 0.13, Z0 + 0.15, { r: 0.004 });
  k.box(0.6, 0.03, 0.22, M.oakD, -0.75, 1.68, Z0 + 0.15, { r: 0.005 });
  // ---- the sign-in desk, a QUALIFYING sign, the notice board
  const SX = 3.0, SZ = -0.55, ST = 0.78;
  k.box(1.5, 0.06, 0.72, M.oak, SX, ST - 0.03, SZ, { r: 0.012 }); k.box(1.5, ST - 0.06, 0.05, M.oakD, SX, (ST - 0.06) / 2, SZ + 0.33, { r: 0.008 }); for (const s of [-1, 1]) k.box(0.05, ST - 0.06, 0.7, M.oakD, SX + s * 0.72, (ST - 0.06) / 2, SZ, { r: 0.008 });
  { const tx = canvasTex(T, 640, 200, (x, w, h) => { x.fillStyle = '#1f3a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b04a'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); stencil(x, 'QUALIFYING', w / 2, 70, 66, '#f2dc9a', { font: SERIF(66) }); stencil(x, 'PLEASE SIGN IN', w / 2, 145, 46, '#ffffff', { font: SERIF(46, 400) }); });
    const p = plane(T, 1.0, 0.31, tx); p.position.set(SX, 0.46, SZ + 0.36); root.add(p); }
  k.cyl(0.04, 0.05, 0.08, M.brass, SX + 0.55, ST + 0.04, SZ - 0.15, { seg: 12 }); k.box(0.2, 0.05, 0.12, M.black, SX - 0.55, ST + 0.025, SZ - 0.2, { r: 0.008 });
  // notice board on the back wall behind the desk (cork: a plain colour), pinned notices; the BANNED notice is set()-driven
  const NB = V(SX, 1.85, Z0 + 0.1); k.box(1.5, 1.0, 0.04, M.oakD, NB.x, NB.y, NB.z - 0.02, { r: 0.01 }); k.box(1.38, 0.88, 0.02, M.S({ color: '#b88a5a', roughness: 0.95 }), NB.x, NB.y, NB.z + 0.01, { r: 0 });
  const notice = (txt, sub, x, y, w, h, rz, col = '#1f2a4a') => { const tx = canvasTex(T, 256, Math.round(256 * h / w), (c, W, H) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, W, H); stencil(c, txt, W / 2, H * 0.3, 34, col, { font: FONT(34) }); c.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 4; i++) c.fillRect(30, H * 0.5 + i * 18, W - 60 - (i % 2) * 40, 6); if (sub) stencil(c, sub, W / 2, H * 0.88, 22, col, { font: FONT(22, 600) }); });
    const p = plane(T, w, h, tx); p.position.set(x, y, NB.z + 0.025); p.rotation.z = rz; root.add(p); k.sph(0.012, M.red, x, y + h / 2 - 0.03, NB.z + 0.03, { seg: 6 }); };
  notice('FIXTURES', 'SUMMER', NB.x - 0.5, NB.y + 0.15, 0.32, 0.4, 0.04); notice('BAR HOURS', '', NB.x + 0.52, NB.y + 0.18, 0.3, 0.36, -0.05, '#2a5a3a'); notice('LOST BALLS', '', NB.x + 0.48, NB.y - 0.22, 0.28, 0.3, 0.03, '#8a2a20');
  const BANT = canvasTex(T, 400, 520, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); stencil(x, 'BANNED', w / 2, 62, 74, '#d8261c', { font: FONT(74) });
    x.fillStyle = '#e8e4da'; x.fillRect(90, 110, 220, 250); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(200, 220, 82, 92, 0, 0, TAU); x.fill(); x.lineWidth = 7; x.strokeStyle = INKC; x.stroke();
    x.fillStyle = '#3a2a1e'; x.beginPath(); x.ellipse(195, 148, 80, 34, -0.15, Math.PI, TAU); x.fill(); x.fillStyle = INKC; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(200 + d * 30, 215, 8, 11, 0, 0, TAU); x.fill(); } x.lineWidth = 5; x.beginPath(); x.arc(200, 250, 22, 0.25, Math.PI - 0.25); x.stroke();
    for (const d of [-1, 1]) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(200 + d * 92, 220, 18, 30, 0, 0, TAU); x.fill(); x.lineWidth = 6; x.stroke(); }
    x.fillStyle = '#c89a3a'; x.fillRect(110, 312, 180, 48); stencil(x, 'M. FLITCROFT', w / 2, 400, 40, INKC, { font: FONT(40) }); stencil(x, 'DO NOT ADMIT', w / 2, 460, 38, '#d8261c', { font: FONT(38) }); });
  const BAN = plane(T, 0.42, 0.55, BANT); BAN.position.set(NB.x - 0.02, NB.y - 0.05, NB.z + 0.03); root.add(BAN); BAN.userData.keep = true;
  const BANPIN = new T.Mesh(new T.SphereGeometry(0.014, 8, 6), M.red); root.add(BANPIN); BANPIN.userData.noCheck = true; BANPIN.userData.keep = true;
  // ---- the trophy cabinet: oak case, glass front, three shelves of cups and plates
  const CX = 7.6, CZ = Z0 + 0.3; k.box(1.7, 2.0, 0.46, M.oakD, CX, 1.0, CZ - 0.02, { r: 0.015 }); k.box(1.56, 1.8, 0.02, M.S({ color: '#3a6a4a', roughness: 0.95 }), CX, 1.05, CZ - 0.2, { r: 0 });
  for (const y of [0.55, 1.08, 1.6]) k.box(1.56, 0.03, 0.4, M.oakL, CX, y, CZ, { r: 0.004 }); k.box(1.76, 0.08, 0.5, M.oak, CX, 2.04, CZ - 0.02, { r: 0.01 });
  const cup = (x, y, s, m) => { k.lathe([[0.0, 0], [0.06, 0], [0.06, 0.02], [0.02, 0.04], [0.015, 0.12], [0.05, 0.14], [0.08, 0.22], [0.085, 0.27], [0.0, 0.27]].map(([a, b]) => [a * s, b * s]), m, x, y, CZ + 0.02, { seg: 18 });
    for (const d of [-1, 1]) k.tube([[x + d * 0.075 * s, y + 0.25 * s, CZ + 0.02], [x + d * 0.13 * s, y + 0.22 * s, CZ + 0.02], [x + d * 0.08 * s, y + 0.16 * s, CZ + 0.02]], 0.008 * s, m, { segs: 8, radial: 5 }); };
  [[-0.55, 0.57, 1.1, M.silver], [-0.15, 0.57, 0.8, M.gold], [0.3, 0.57, 1.3, M.silver], [0.6, 0.57, 0.7, M.gold], [-0.45, 1.1, 0.9, M.gold], [0.0, 1.1, 1.2, M.silver], [0.5, 1.1, 0.9, M.gold], [-0.3, 1.62, 1.0, M.silver], [0.35, 1.62, 1.0, M.gold]].forEach(([x, y, s, m]) => cup(CX + x, y, s, m));
  for (const x of [-0.62, 0.62]) k.cyl(0.11, 0.11, 0.012, M.silver, CX + x, 1.75, CZ - 0.12, { seg: 20, rot: [Math.PI / 2 - 0.25, 0, 0] });
  { const g = new T.Mesh(new T.PlaneGeometry(1.6, 1.88), M.glass); g.position.set(CX, 1.05, CZ + 0.215); g.userData.inkClass = 'hidden'; g.userData.noCheck = true; g.userData.noFit = true; g.castShadow = false; root.add(g); for (const x of [-0.8, 0, 0.8]) k.box(0.03, 1.88, 0.03, M.brass, CX + x, 1.05, CZ + 0.22, { r: 0.005 }); }
  // a low bar table and stools near the cabinet, a pot plant by the door
  { const g = k.group(5.0, 0, 1.4); k.cyl(0.42, 0.42, 0.04, M.oak, 0, 0.72, 0, { p: g, seg: 22 }); k.cyl(0.04, 0.04, 0.7, M.oakD, 0, 0.36, 0, { p: g, seg: 8 }); k.cyl(0.24, 0.28, 0.03, M.oakD, 0, 0.015, 0, { p: g, seg: 16 });
    k.cyl(0.035, 0.03, 0.14, M.S({ color: '#e8b04a', roughness: 0.2 }), 0.15, 0.81, 0.05, { p: g, seg: 10 }); }
  { const g = k.group(4.4, 0, -2.2); k.cyl(0.2, 0.15, 0.36, M.redD, 0, 0.18, 0, { p: g, seg: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const l = new T.SphereGeometry(0.16, 6, 4); l.scale(1, 0.35, 0.55); k.mesh(l, M.green, Math.cos(a) * 0.14, 0.55 + (i % 3) * 0.12, Math.sin(a) * 0.14, { p: g, rot: [0.3, a, 0.6] }); } }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const set = (q = {}) => { const n = clamp(q.notice ?? 1), d = clamp(q.door ?? 0.25); BAN.visible = n > 0.01; BAN.position.set(NB.x - 0.02, NB.y - 0.05 + 0.25 * (1 - ss(0, 1, n)), NB.z + 0.03 + 0.12 * (1 - n)); BAN.rotation.set(0, 0, 0.18 * (1 - n) - 0.03);
    BANPIN.visible = n > 0.95; BANPIN.position.set(NB.x - 0.02, NB.y + 0.2, NB.z + 0.045); DOOR.rotation.y = -1.45 * d; };
  set({});
  const light = JSON.parse(JSON.stringify(L_CLUB));
  root.userData = { kind: 'clubhouse76', indoor: true, light, sunDir: V(-0.35, 0.8, 0.5).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#4a3a30', set, door: DOOR,
    marks: { office: { desk: V(OX, 0, OZ), top: OT, paper: V(OX - 0.12, OT, OZ - 0.2), official: V(OX, 0, OZ - 0.78), ink: V(OX + 0.36, OT + 0.024, OZ - 0.2) },
      hatch: { z: HZ, counter: HC, in: V(0, 0, HZ - 0.4), out: [V(-0.3, 0, HZ + 0.72), V(0.45, 0, HZ + 0.95)], ledge: V(0, HC + 0.05, HZ + 0.05) },
      signDesk: { desk: V(SX, 0, SZ), top: ST, book: V(SX - 0.05, ST, SZ + 0.02), official: V(SX - 0.15, 0, SZ - 0.62), front: V(SX + 0.1, 0, SZ + 0.78) },
      notice: NB.clone(), door: V((DX0 + DX1) / 2, 0, Z0 + 0.2), doorIn: V((DX0 + DX1) / 2, 0, Z0 + 0.9), cabinet: V(CX, 0, CZ), trophySpot: V(CX - 0.1, 0, CZ + 1.35), back: Z0 } };
  return root; }

// ================================================================= KITCHEN ============================================
export function kitchen76(T) { const M = mats(T), root = new T.Group(); root.name = 'kitchen76'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(693), lamps = [];
  const X0 = -2.6, X1 = 2.6, Z0 = -1.9, Z1 = 4, HH = 2.5;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.S({ color: '#8a6a4a', roughness: 0.9 }), 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.1, Z1 - Z0, M.cream, 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  const WX0 = -0.75, WX1 = 0.75, WY0 = 1.05, WY1 = 2.0, wall = M.S({ color: '#9ab89a', roughness: 0.95 });
  k.box(WX0 - X0, HH, 0.1, wall, (X0 + WX0) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette' }); k.box(X1 - WX1, HH, 0.1, wall, (WX1 + X1) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette' });
  k.box(WX1 - WX0, WY0, 0.1, wall, 0, WY0 / 2, Z0, { r: 0, cast: false }); k.box(WX1 - WX0, HH - WY1, 0.1, wall, 0, WY1 + (HH - WY1) / 2, Z0, { r: 0, cast: false });
  for (const x of [X0, X1]) k.box(0.1, HH, Z1 - Z0, wall, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' });
  { const tx = canvasTex(T, 400, 260, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9ac8ec'); g.addColorStop(1, '#e8f0f4'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#a8603e'; for (let i = 0; i < 6; i++) x.fillRect(i * 70, h * 0.55 - (i % 2) * 20, 60, h); x.fillStyle = '#5a4a4a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 70 - 4, h * 0.55 - (i % 2) * 20); x.lineTo(i * 70 + 30, h * 0.4 - (i % 2) * 20); x.lineTo(i * 70 + 64, h * 0.55 - (i % 2) * 20); x.fill(); } });
    const p = plane(T, 1.9, 1.3, tx, { emis: 0.9 }); p.position.set(0, (WY0 + WY1) / 2, Z0 - 0.35); root.add(p); }
  for (const x of [WX0, 0, WX1]) k.box(0.06, WY1 - WY0, 0.12, M.white, x, (WY0 + WY1) / 2, Z0, { r: 0.01 }); for (const y of [WY0, WY1]) k.box(WX1 - WX0, 0.06, 0.12, M.white, 0, y, Z0, { r: 0.01 }); k.box(WX1 - WX0 + 0.2, 0.04, 0.2, M.white, 0, WY0 - 0.02, Z0 + 0.08, { r: 0.01 });
  for (const s of [-1, 1]) k.box(0.42, WY1 - WY0 + 0.1, 0.02, M.S({ color: '#f8f4ea', roughness: 0.95 }), s * 0.55, (WY0 + WY1) / 2, Z0 + 0.12, { r: 0.004 });   // net curtains (solid)
  k.cyl(0.012, 0.012, WX1 - WX0 + 0.5, M.brass, 0, WY1 + 0.06, Z0 + 0.13, { seg: 6, rot: [0, 0, Math.PI / 2] });
  // tiles band, cooker, cupboards, a sink run along the back wall
  k.box(X1 - X0 - 0.1, 0.5, 0.02, M.tile, 0, 1.15, Z0 + 0.06, { r: 0 });
  k.box(1.4, 0.88, 0.58, M.S({ color: '#6aa0a0', roughness: 0.6 }), -1.8, 0.44, Z0 + 0.34, { r: 0.012 }); k.box(1.44, 0.04, 0.62, M.S({ color: '#e8e4da', roughness: 0.5 }), -1.8, 0.9, Z0 + 0.34, { r: 0.006 });
  for (let i = 0; i < 2; i++) { k.box(0.64, 0.8, 0.02, M.S({ color: '#7ab0b0', roughness: 0.6 }), -2.15 + i * 0.7, 0.44, Z0 + 0.64, { r: 0.006 }); k.box(0.1, 0.02, 0.02, M.steel, -2.0 + i * 0.4, 0.78, Z0 + 0.66, { r: 0.004 }); }
  k.box(1.3, 0.6, 0.34, M.S({ color: '#7ab0b0', roughness: 0.6 }), -1.8, 1.95, Z0 + 0.19, { r: 0.012 });
  k.box(0.6, 0.9, 0.6, M.cooker, 1.6, 0.45, Z0 + 0.35, { r: 0.02 }); for (const [a, b] of [[-0.15, -0.12], [0.15, -0.12], [-0.15, 0.12], [0.15, 0.12]]) k.cyl(0.08, 0.08, 0.015, M.black, 1.6 + a, 0.91, Z0 + 0.35 + b, { seg: 14 }); k.box(0.5, 0.4, 0.02, M.black, 1.6, 0.42, Z0 + 0.66, { r: 0.01 });
  { const g = k.group(1.45, 0.92, Z0 + 0.25); k.lathe([[0, 0], [0.09, 0], [0.1, 0.06], [0.08, 0.16], [0.03, 0.2], [0, 0.21]], M.red, 0, 0, 0, { p: g, seg: 16 }); k.cyl(0.012, 0.02, 0.12, M.red, 0.11, 0.1, 0, { p: g, seg: 6, rot: [0, 0, -0.9] }); }
  // the table with oilcloth, two chairs, the golf book, teapot and mug
  const TT = 0.74, TZ = 0.1; k.box(1.2, 0.04, 0.8, M.oilcloth, 0, TT - 0.02, TZ, { r: 0.01 }); k.box(1.24, 0.08, 0.84, M.oilcloth, 0, TT - 0.07, TZ, { r: 0.01 }); for (const sx of [-0.54, 0.54]) for (const sz of [-0.34, 0.34]) k.box(0.05, TT - 0.1, 0.05, M.oakL, sx, (TT - 0.1) / 2, TZ + sz, { r: 0.01 });
  const chair = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(0.42, 0.04, 0.4, M.oakL, 0, 0.45, 0, { p: g, r: 0.01 }); for (const sx of [-0.18, 0.18]) for (const sz of [-0.17, 0.17]) k.box(0.035, 0.45, 0.035, M.oakL, sx, 0.225, sz, { p: g, r: 0.006 });
    for (const sx of [-0.18, 0.18]) k.box(0.035, 0.5, 0.035, M.oakL, sx, 0.7, -0.17, { p: g, r: 0.006 }); k.box(0.4, 0.12, 0.03, M.oakL, 0, 0.88, -0.17, { p: g, r: 0.006 }); };
  chair(0.95, TZ + 0.05, -Math.PI / 2); chair(-0.4, TZ - 0.95, 0);
  { const tx = canvasTex(T, 300, 400, (x, w, h) => { x.fillStyle = '#2a6a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(0, 40, w, 90); stencil(x, 'GOLF', w / 2, 86, 70, '#1f2a1a', { font: FONT(70) }); stencil(x, 'MADE EASY', w / 2, 180, 40, '#ffffff', { font: FONT(40) });
    x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.beginPath(); x.arc(w / 2, 280, 30, 0, TAU); x.moveTo(w / 2, 310); x.lineTo(w / 2, 370); x.moveTo(w / 2, 330); x.lineTo(w / 2 + 70, 250); x.stroke(); });
    const g = k.group(0.47, TT, TZ + 0.16, 0.3); k.box(0.2, 0.03, 0.27, M.green, 0, 0.015, 0, { p: g, r: 0.004 }); const p = plane(T, 0.19, 0.26, tx); p.rotation.x = -Math.PI / 2; p.position.y = 0.032; g.add(p); }
  { const g = k.group(-0.42, TT, TZ - 0.2); k.lathe([[0, 0], [0.07, 0], [0.09, 0.05], [0.08, 0.11], [0.03, 0.14], [0.015, 0.16], [0, 0.16]], M.S({ color: '#3a6ab0', roughness: 0.4 }), 0, 0, 0, { p: g, seg: 18 }); k.cyl(0.01, 0.015, 0.1, M.S({ color: '#3a6ab0', roughness: 0.4 }), 0.1, 0.07, 0, { p: g, seg: 6, rot: [0, 0, -1.0] }); }
  k.cyl(0.04, 0.035, 0.09, M.white, -0.25, TT + 0.045, TZ - 0.05, { seg: 14 }); k.cyl(0.05, 0.05, 0.015, M.white, -0.25, TT + 0.007, TZ - 0.05, { seg: 14 });
  // a wall calendar, a clock, a picture of a ship
  { const tx = canvasTex(T, 256, 330, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8302a'; x.fillRect(0, 0, w, 70); stencil(x, 'JUNE', w / 2, 38, 48, '#ffffff', { font: FONT(48) }); x.fillStyle = 'rgba(30,30,40,.5)'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) x.fillRect(16 + i * 33, 96 + j * 44, 22, 22); x.strokeStyle = '#d8302a'; x.lineWidth = 5; x.beginPath(); x.arc(16 + 4 * 33 + 11, 96 + 3 * 44 + 11, 20, 0, TAU); x.stroke(); });
    const p = plane(T, 0.3, 0.39, tx); p.position.set(1.45, 1.75, Z0 + 0.06); root.add(p); }
  pend(T, root, k, M, [[0.9, TZ - 0.4]], HH, lamps, 0.8);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_KITCHEN));
  root.userData = { kind: 'kitchen76', indoor: true, light, sunDir: V(0.3, 0.75, 0.6).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#5a4a40', set: () => {},
    marks: { table: V(0, TT, TZ), tableTop: TT, form: V(-0.02, TT + 0.002, TZ + 0.12), maurice: V(0.05, 0, TZ - 0.66) } };
  return root; }

// ================================================================= TALENT STAGE =======================================
export function talentStage(T) { const M = mats(T), root = new T.Group(); root.name = 'talentStage'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(694), lamps = [];
  const X0 = -7, X1 = 7, Z0 = -3.6, Z1 = 8, HH = 5.2, SH = 0.8;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.floor, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: [1.4, 1.4] }); k.box(X1 - X0, 0.1, Z1 - Z0, M.S({ color: '#3a2a3a' }), 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (const x of [X0, X1]) k.box(0.12, HH, Z1 - Z0, M.S({ color: '#5a3a5a', roughness: 0.95 }), x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' }); k.box(X1 - X0, HH, 0.12, M.S({ color: '#4a2a4a' }), 0, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette' });
  // the stage: boards, a skirt, steps at the right, the proscenium and curtains (solid folded panels)
  k.box(8.4, SH, 3.2, M.stageW, 0, SH / 2, -1.6, { r: 0.01 }); k.box(8.42, 0.06, 0.06, M.gold, 0, SH - 0.02, 0.01, { r: 0.005 }); k.box(8.3, SH - 0.08, 0.02, M.S({ color: '#2a1a2a', roughness: 0.95 }), 0, SH / 2 - 0.04, 0.02, { r: 0 });
  for (let i = 0; i < 3; i++) k.box(0.9, SH * (i + 1) / 3, 0.3, M.stageW, 4.7, SH * (i + 1) / 6, -0.8 - i * 0.3 + 0.6, { r: 0.008 });
  const fold = (x0, x1, z, h, y0 = SH) => { const n = Math.round((x1 - x0) / 0.22); for (let i = 0; i < n; i++) k.cyl(0.13, 0.13, h, M.curtain, x0 + (i + 0.5) * (x1 - x0) / n, y0 + h / 2, z + (i % 2) * 0.05, { seg: 10 }); };
  fold(-4.1, 4.1, -3.1, 3.6); fold(-4.4, -3.2, -0.25, 3.8); fold(3.2, 4.4, -0.25, 3.8); k.box(9.4, 0.9, 0.2, M.curtain, 0, SH + 4.0, -0.2, { r: 0.02 });
  for (const s of [-1, 1]) k.box(0.6, HH, 0.4, M.S({ color: '#e8d8b0' }), s * 4.7, HH / 2, -0.2, { r: 0.02 }); k.box(10, 0.5, 0.4, M.S({ color: '#e8d8b0' }), 0, HH - 0.25, -0.2, { r: 0.02 });
  // the TALENT NIGHT sign with bulbs (lit by set)
  const SIGN = new T.Group(); SIGN.position.set(0, SH + 3.1, -2.6); root.add(SIGN); const SB = [];
  { const tx = canvasTex(T, 1024, 300, (x, w, h) => { x.fillStyle = '#1f2a6a'; x.fillRect(0, 0, w, h); stencil(x, 'TALENT NIGHT', w / 2, h / 2 + 8, 150, '#ffd23a', { font: FONT(150), stroke: '#c0303a', sw: 18 }); });
    const ks = makeKit(T, SIGN); ks.box(3.5, 1.05, 0.08, M.navy, 0, 0, -0.05, { r: 0.02 }); const p = plane(T, 3.3, 0.95, tx, { emis: 0.35 }); p.position.z = 0.0; SIGN.add(p);
    for (let i = 0; i < 26; i++) { const u = i / 26, per = 2 * (3.4 + 1.0), d = u * per; let px, py; if (d < 3.4) { px = -1.7 + d; py = 0.5; } else if (d < 4.4) { px = 1.7; py = 0.5 - (d - 3.4); } else if (d < 7.8) { px = 1.7 - (d - 4.4); py = -0.5; } else { px = -1.7; py = -0.5 + (d - 7.8); }
      const b = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), M.bulbOff); b.position.set(px, py, 0.05); b.userData.noCheck = true; b.userData.inkClass = 'hidden'; SIGN.add(b); SB.push(b); } }
  SIGN.traverse(o => { o.userData.keep = true; });
  // mic stand centre stage, a piano at the left, footlights
  { const g = k.group(0, SH, -1.2); k.cyl(0.16, 0.18, 0.03, M.black, 0, 0.015, 0, { p: g, seg: 16 }); k.cyl(0.012, 0.012, 1.45, M.steel, 0, 0.74, 0, { p: g, seg: 6 }); }
  { const g = k.group(-2.9, SH, -2.0, 0.3); k.box(1.5, 1.2, 0.6, M.black, 0, 0.6, 0, { p: g, r: 0.03 }); k.box(1.4, 0.06, 0.28, M.white, 0, 0.82, 0.38, { p: g, r: 0.01 }); for (let i = 0; i < 10; i++) k.box(0.05, 0.03, 0.16, M.black, -0.6 + i * 0.135, 0.86, 0.34, { p: g, r: 0.004 }); }
  for (let i = 0; i < 9; i++) { k.box(0.3, 0.12, 0.16, M.black, -3.6 + i * 0.9, SH + 0.06, -0.12, { r: 0.02 }); k.sph(0.05, M.lamp, -3.6 + i * 0.9, SH + 0.1, -0.03, { seg: 8, cast: false }); }
  // truss with spotlights
  k.box(9, 0.12, 0.12, M.black, 0, HH - 0.7, 1.6, { r: 0.01 }); for (let i = 0; i < 5; i++) { const g = k.group(-3 + i * 1.5, HH - 0.85, 1.6); k.cyl(0.1, 0.14, 0.32, M.black, 0, 0, 0, { p: g, seg: 12, rot: [-0.9, 0, 0] }); k.sph(0.08, M.lamp, 0, -0.1, -0.13, { p: g, seg: 8, cast: false }); }
  { const L = new T.SpotLight('#fff0d8', 0, 16, 0.5, 0.6, 1.2); L.position.set(0, HH - 0.9, 1.6); L.target.position.set(0, SH, -1.2); root.add(L, L.target); L.userData.k = 22; lamps.push(L); }
  // the judges' table (facing the stage, -z), chairs, papers, water jug; rows of chairs behind for the audience
  const JZ = 1.7, JT = 0.76; k.box(2.8, 0.05, 0.8, M.oak, 0, JT - 0.025, JZ, { r: 0.01 }); k.box(2.8, JT - 0.06, 0.04, M.S({ color: '#1f2a6a', roughness: 0.95 }), 0, (JT - 0.05) / 2, JZ - 0.38, { r: 0.006 }); for (const s of [-1, 1]) k.box(0.05, JT - 0.05, 0.75, M.oakD, s * 1.36, (JT - 0.05) / 2, JZ, { r: 0.006 });
  { const tx = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#1f2a6a'; x.fillRect(0, 0, w, h); stencil(x, 'JUDGES', w / 2, h / 2 + 4, 80, '#ffd23a', { font: FONT(80) }); }); const p = plane(T, 0.8, 0.2, tx); p.position.set(0, 0.45, JZ - 0.405); p.rotation.y = Math.PI; root.add(p); }
  const seat = (x, z, ry, m) => { const g = k.group(x, 0, z, ry); k.box(0.44, 0.05, 0.42, m, 0, 0.45, 0, { p: g, r: 0.01 }); for (const sx of [-0.19, 0.19]) for (const sz of [-0.18, 0.18]) k.box(0.035, 0.45, 0.035, M.black, sx, 0.225, sz, { p: g, r: 0.006 }); k.box(0.44, 0.45, 0.04, m, 0, 0.72, 0.2, { p: g, r: 0.01 }); };
  const JS = [-0.6, 0.6].map(x => V(x, 0, JZ + 0.55)); JS.forEach(p => seat(p.x, p.z + 0.02, 0, M.redD));
  for (const p of [[-0.75, JT, JZ - 0.1], [0.85, JT, JZ - 0.05]]) for (let i = 0; i < 3; i++) k.box(0.21, 0.003, 0.29, M.paper, p[0] + i * 0.01, p[1] + 0.002 + i * 0.003, p[2], { r: 0.001, rot: [0, 0.1 * i - 0.1, 0] });
  k.cyl(0.06, 0.05, 0.2, M.S({ color: '#bcd8ec', roughness: 0.1 }), 0.05, JT + 0.1, JZ + 0.05, { seg: 14 });
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { if (Math.abs(i - 4) < 1.5 && row === 0) continue; seat(-4 + i * 1.0, JZ + 2.2 + row * 1.0, 0, M.S({ color: '#3a4a7a', roughness: 0.9 })); }
  // the sign-up lectern by the stage steps
  const LX = 3.4, LZ = 1.2, LT = 1.12; { const g = k.group(LX, 0, LZ, -0.4); k.box(0.5, 0.04, 0.4, M.oakL, 0, LT, 0, { p: g, r: 0.01, rot: [0.35, 0, 0] }); k.box(0.36, LT - 0.05, 0.3, M.oakD, 0, (LT - 0.05) / 2, -0.02, { p: g, r: 0.01 }); k.box(0.5, 0.04, 0.4, M.oakD, 0, 0.02, 0, { p: g, r: 0.01 });
    const tx = canvasTex(T, 400, 160, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); stencil(x, 'SIGN UP', w / 2, h / 2 + 4, 76, '#1f2a6a', { font: FONT(76) }); }); const p = plane(T, 0.32, 0.13, tx); p.position.set(0, 0.85, 0.135); g.add(p); }
  pend(T, root, k, M, [[-3, 4], [3, 4]], HH, lamps, 3);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const set = (q = {}) => { const t = q.t ?? 0, lit = clamp(q.sign ?? 1); SB.forEach((b, i) => { const on = lit > 0.02 && ((Math.floor(t * 8) + i) % 3 !== 0 || lit < 1) && i / SB.length < lit + 0.02; b.material = on ? M.lamp : M.bulbOff; }); };
  set({});
  const light = JSON.parse(JSON.stringify(L_STAGE));
  root.userData = { kind: 'talentStage', indoor: true, light, sunDir: V(0.1, 0.8, 0.6).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#2a1a2a', set,
    marks: { stageY: SH, mic: V(0, SH, -1.2), judges: JS, jtable: V(0, JT, JZ), jtop: JT, lectern: V(LX, LT, LZ), lecternYaw: -0.4, lecternTilt: 0.35, steps: V(4.7, 0, 0.4) } };
  return root; }

// ================================================================= CINEMA =============================================
export async function cinemaStreet(T, A) { const M = mats(T), root = new T.Group(); root.name = 'cinemaStreet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(695);
  const FZ = -2.0;
  k.box(60, 0.1, 30, M.road, 0, -0.06, 10, { r: 0, cast: false }); k.box(60, 0.16, 5.0, M.paving, 0, 0.06, FZ + 2.5, { r: 0, cast: false, uv: [1.5, 1.5] }); k.box(60, 0.18, 0.25, M.S({ color: '#b8b4aa' }), 0, 0.07, FZ + 5.0, { r: 0.01 });
  // the cinema: a cream art-deco front, a stepped top, the entrance with glass doors, poster cases, a ticket booth
  k.box(12, 9, 1.0, M.plaster, 0, 4.5, FZ - 0.5, { r: 0.02, cls: 'silhouette' }); k.box(6, 1.6, 1.0, M.plaster, 0, 9.8, FZ - 0.5, { r: 0.02 }); k.box(3, 1.2, 1.0, M.plaster, 0, 11.2, FZ - 0.5, { r: 0.02 });
  for (const s of [-1, 1]) { k.box(0.5, 9.4, 1.2, M.deco, s * 5.8, 4.7, FZ - 0.45, { r: 0.02 }); k.box(0.5, 4.6, 0.3, M.deco, s * 2.0, 7.0, FZ + 0.05, { r: 0.02 }); }
  for (let i = 0; i < 4; i++) k.box(12.2, 0.1, 0.12, M.S({ color: '#c0503a' }), 0, 5.4 + i * 0.9, FZ + 0.02, { r: 0.01 });
  k.box(4.4, 2.6, 0.1, M.S({ color: '#2a1a1a' }), 0, 1.3, FZ + 0.02, { r: 0 }); for (let i = 0; i < 4; i++) { k.box(1.0, 2.4, 0.04, M.S({ color: '#e8c88a', roughness: 0.2, metalness: 0.4 }), -1.6 + i * 1.07, 1.25, FZ + 0.08, { r: 0.01 }); k.box(0.8, 1.6, 0.02, M.S({ color: '#3a2a2a', roughness: 0.15 }), -1.6 + i * 1.07, 1.45, FZ + 0.1, { r: 0 }); }
  const poster = (x, title) => { const tx = canvasTex(T, 300, 450, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff8a2a'); g.addColorStop(1, '#8a2a5a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(w / 2, h * 0.42, 90, 0, TAU); c.fill(); c.fillStyle = INKC; c.beginPath(); c.arc(w / 2 - 10, h * 0.3, 16, 0, TAU); c.fill(); c.lineWidth = 12; c.strokeStyle = INKC; c.beginPath(); c.moveTo(w / 2 - 12, h * 0.34); c.lineTo(w / 2 - 4, h * 0.5); c.lineTo(w / 2 - 26, h * 0.62); c.moveTo(w / 2 - 4, h * 0.5); c.lineTo(w / 2 + 14, h * 0.62);
      c.moveTo(w / 2 - 10, h * 0.38); c.lineTo(w / 2 + 50, h * 0.26); c.moveTo(w / 2 + 50, h * 0.26); c.lineTo(w / 2 + 70, h * 0.62); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2 + 60, h * 0.64, 7, 0, TAU); c.fill();
      stencil(c, title[0], w / 2, h * 0.76, 46, '#ffffff', { font: FONT(46), stroke: INKC, sw: 8 }); stencil(c, title[1], w / 2, h * 0.86, 46, '#ffffff', { font: FONT(46), stroke: INKC, sw: 8 }); stencil(c, 'NOW SHOWING', w / 2, h * 0.95, 26, '#ffd23a', { font: FONT(26) }); });
    k.box(1.3, 1.9, 0.12, M.gold, x, 1.6, FZ + 0.06, { r: 0.02 }); const p = plane(T, 1.15, 1.72, tx); p.position.set(x, 1.6, FZ + 0.125); root.add(p); };
  poster(-3.6, ['THE WORST', 'GOLFER']); poster(3.6, ['THE WORST', 'GOLFER']);
  { const g = k.group(-4.9, 0, FZ + 1.0); k.box(1.4, 1.2, 1.2, M.deco, 0, 0.6, 0, { p: g, r: 0.03 }); k.box(1.2, 0.9, 1.0, M.S({ color: '#bcd8ec', roughness: 0.1 }), 0, 1.65, 0, { p: g, r: 0.02 }); k.box(1.5, 0.12, 1.3, M.red, 0, 2.15, 0, { p: g, r: 0.03 });
    const tx = canvasTex(T, 300, 100, (c, w, h) => { c.fillStyle = '#d8261c'; c.fillRect(0, 0, w, h); stencil(c, 'TICKETS', w / 2, h / 2 + 3, 60, '#ffffff', { font: FONT(60) }); }); const p = plane(T, 1.0, 0.32, tx); p.position.set(0, 0.85, 0.61); g.add(p); }
  // rope posts for the queue
  for (let i = 0; i < 4; i++) { k.cyl(0.04, 0.04, 0.9, M.brass, -3.2 + i * 1.6, 0.6, FZ + 2.8, { seg: 8 }); k.cyl(0.14, 0.16, 0.04, M.brass, -3.2 + i * 1.6, 0.16, FZ + 2.8, { seg: 12 }); if (i < 3) k.tube([[-3.2 + i * 1.6, 1.0, FZ + 2.8], [-2.4 + i * 1.6, 0.82, FZ + 2.8], [-1.6 + i * 1.6, 1.0, FZ + 2.8]], 0.025, M.redD, { segs: 10, radial: 6 }); }
  // the marquee: a deep canopy over the entrance with lettered sides and chasing bulbs
  const MQ = new T.Group(); MQ.position.set(0, 3.3, FZ + 1.0); root.add(MQ); const mk = makeKit(T, MQ), BULBS = [];
  mk.box(8.4, 0.25, 2.2, M.deco, 0, 1.1, 0, { r: 0.03 }); mk.box(8.4, 0.2, 2.2, M.deco, 0, -0.1, 0, { r: 0.03 }); mk.box(8.2, 1.2, 0.1, M.S({ color: '#fbf6e8', roughness: 0.6 }), 0, 0.5, 1.06, { r: 0.01 });
  for (const s of [-1, 1]) mk.box(0.1, 1.2, 2.0, M.S({ color: '#fbf6e8' }), s * 4.15, 0.5, 0, { r: 0.01 });
  const TXT = canvasTex(T, 2048, 300, null); const MP = plane(T, 7.8, 1.08, TXT, { emis: 0.35 }); MP.position.set(0, 0.5, 1.115); MQ.add(MP);
  const drawM = (lit) => { const x = TXT.userData.ctx, w = 2048, h = 300; x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26);
    const txt = 'THE WORST GOLFER', n = Math.round(txt.length * clamp(lit)); x.font = FONT(190); x.textAlign = 'left'; x.textBaseline = 'middle'; const W0 = x.measureText(txt).width, x0 = w / 2 - W0 / 2; let cx = x0;
    for (let i = 0; i < txt.length; i++) { const ch = txt[i]; x.fillStyle = i < n ? INKC : 'rgba(23,18,28,.16)'; x.fillText(ch, cx, h / 2 + 8); cx += x.measureText(ch).width; } TXT.needsUpdate = true; };
  for (let i = 0; i < 34; i++) { const b = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), M.bulbOff); b.position.set(-4.0 + i * (8.0 / 33), 1.25, 1.12); b.userData.noCheck = true; b.userData.inkClass = 'hidden'; MQ.add(b); BULBS.push(b);
    const b2 = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), M.bulbOff); b2.position.set(-4.0 + i * (8.0 / 33), -0.22, 1.12); b2.userData.noCheck = true; b2.userData.inkClass = 'hidden'; MQ.add(b2); BULBS.push(b2); }
  for (let i = 0; i < 8; i++) { const L = mk.sph(0.09, M.lamp, -3.5 + i, -0.22, 0.3, { seg: 8, cast: false }); L.userData.noCheck = true; }
  MQ.traverse(o => { o.userData.keep = true; });
  // the vertical blade sign (no name: stars), neighbours either side, lamp posts
  { const g = k.group(0, 7.0, FZ + 0.9); k.box(0.3, 4.0, 1.2, M.red, 0, 0, 0, { p: g, r: 0.04 }); for (let i = 0; i < 5; i++) k.sph(0.16, M.yellow, 0.17, -1.6 + i * 0.8, 0, { p: g, seg: 10 }); for (let i = 0; i < 5; i++) k.sph(0.16, M.yellow, -0.17, -1.6 + i * 0.8, 0, { p: g, seg: 10 }); }
  const neighbour = (x, w, h, m, shop) => { k.box(w, h, 1.0, m, x, h / 2, FZ - 0.6, { r: 0.02, cls: 'silhouette' }); for (let j = 1; j < Math.floor(h / 2.6); j++) for (let i = 0; i < Math.floor(w / 1.6); i++) { k.box(0.9, 1.2, 0.08, M.S({ color: '#ffe2a0', roughness: 0.4, emissive: '#c89a40', emissiveIntensity: 0.6 }), x - w / 2 + 0.8 + i * 1.6, 1.2 + j * 2.6, FZ - 0.08, { r: 0.01 }); k.box(1.05, 0.08, 0.14, M.white, x - w / 2 + 0.8 + i * 1.6, 0.56 + j * 2.6, FZ - 0.05, { r: 0.01 }); }
    if (shop) { k.box(w - 0.6, 2.4, 0.06, M.S({ color: '#3a4a5a', roughness: 0.2 }), x, 1.4, FZ - 0.08, { r: 0 }); k.box(w - 0.4, 0.5, 0.2, M.S({ color: shop }), x, 2.85, FZ - 0.0, { r: 0.02 }); } };
  neighbour(-9.6, 7, 11, M.brick, '#2a6a4a'); neighbour(9.4, 6.6, 10, M.brick, '#2a4a8a'); neighbour(-16, 6, 13, M.S({ color: '#c8b48a' }), '#8a3a2a'); neighbour(16, 6, 9, M.S({ color: '#b8a8c8' }), '#c8802a');
  const lamp = A ? await A.loadModel('street_lamp_old').catch(() => null) : null;
  if (!lamp) for (const x of [-7.4, 7.4]) { k.cyl(0.07, 0.09, 3.8, M.black, x, 2.0, FZ + 4.4, { seg: 10 }); k.sph(0.22, M.lamp, x, 4.0, FZ + 4.4, { seg: 10 }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  // the CC0 lamp posts go in after the merge (merging flattened the model at the origin), scaled to a 4 m post standing on the pavement
  if (lamp) { const bb = new T.Box3().setFromObject(lamp), sc = 4.0 / Math.max(0.01, bb.max.y - bb.min.y);
    for (const x of [-7.4, 7.4]) { const l = lamp.clone(); l.scale.multiplyScalar(sc); l.position.set(x, 0.12 - bb.min.y * sc, FZ + 4.4); root.add(l); } }
  let last = -1;
  const set = (q = {}) => { const t = q.t ?? 0, lit = clamp(q.lit ?? 1), key = Math.round(lit * 16); if (key !== last) { last = key; drawM(lit); }
    const ph = Math.floor(t * 10); BULBS.forEach((b, i) => { b.material = (lit > 0.02 && (Math.floor(i / 2) + ph) % 4 !== 0) ? M.lamp : M.bulbOff; }); };
  set({});
  root.userData = { kind: 'cinemaStreet', set, fog: ['#5a4a6a', 40, 400],
    marks: { queue: [V(-2.6, 0.14, FZ + 2.15), V(-1.5, 0.14, FZ + 2.3), V(-0.4, 0.14, FZ + 2.2), V(0.8, 0.14, FZ + 2.35)], booth: V(-4.9, 0.14, FZ + 2.0), marquee: V(0, 3.8, FZ + 2.1), front: FZ, kerb: FZ + 5.0, pave: 0.14 } };
  return root; }

// ================================================================= PROPS ==============================================
export function card(T, text, o = {}) { const w = o.w ?? 1024, h = o.hpx ?? 300, tx = canvasTex(T, w, h, (x) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(o.rot ?? -0.08);
    if (o.bg) { x.fillStyle = o.bg; x.beginPath(); x.roundRect(-w / 2 + 30, -h / 2 + 30, w - 60, h - 60, 40); x.fill(); x.lineWidth = 16; x.strokeStyle = INKC; x.stroke(); }
    if (o.frame) { x.strokeStyle = o.frame; x.lineWidth = 22; x.strokeRect(-w / 2 + 40, -h / 2 + 40, w - 80, h - 80); }
    stencil(x, text, 0, 6, o.size ?? 150, o.fill ?? '#d8261c', { font: FONT(o.size ?? 150), stroke: o.stroke, sw: o.sw }); x.restore(); });
  const m = new T.Mesh(new T.PlaneGeometry(1, h / w), new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: 0.4, toneMapped: false, fog: false, depthTest: false }));
  m.userData.base = new T.Vector3(o.h ? o.h * w / h : 1, o.h ? o.h * w / h : 1, 1); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.renderOrder = 9; return m; }
// the entry form (A4-ish, enlarged x1.4 for the close-ups): flat on a table, text toward +z (the reader sits at +z)
export function entryForm(T) { const M = mats(T), g = new T.Group(); g.name = 'entryForm'; const W = 0.3, H = 0.42, tx = canvasTex(T, 900, 1260, null), x = tx.userData.ctx;
  const BX = 90, BA = 640, BP = 900, BS = 86;
  const draw = (q) => { const w = 900, h = 1260; x.fillStyle = '#ebe4d2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f2a4a'; x.lineWidth = 6; x.strokeRect(30, 30, w - 60, h - 60);
    stencil(x, 'THE OPEN', w / 2, 120, 84, '#1f2a4a', { font: SERIF(84) }); stencil(x, 'QUALIFYING ENTRY FORM', w / 2, 200, 44, '#1f2a4a', { font: SERIF(44, 400) }); x.fillStyle = '#1f2a4a'; x.fillRect(80, 240, w - 160, 4);
    x.font = SERIF(40, 400); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#1f2a4a'; x.fillText('NAME', 90, 330); x.fillText('ADDRESS', 90, 420); x.fillRect(270, 350, 540, 3); x.fillRect(300, 440, 510, 3);
    x.font = HAND(46); x.fillStyle = '#1f2a6a'; x.fillText('Maurice Flitcroft', 290, 322); x.fillText('Barrow-in-Furness', 320, 412);
    x.font = SERIF(40, 700); x.fillStyle = '#1f2a4a'; x.fillText('I ENTER AS:', 90, 540);
    const row = (y, label, sub, hi, ring, col) => { if (hi > 0.01) { x.fillStyle = 'rgba(255,224,58,.75)'; x.fillRect(BX + BS + 20, y - 46, (700 - BS) * clamp(hi), 92); }
      x.lineWidth = 8; x.strokeStyle = '#1f2a4a'; x.strokeRect(BX, y - BS / 2, BS, BS); x.font = SERIF(54, 700); x.fillStyle = '#1f2a4a'; x.fillText(label, BX + BS + 34, y - 10); x.font = SERIF(36, 400); x.fillStyle = col; x.fillText(sub, BX + BS + 34, y + 36);
      if (ring > 0.01) { x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.ellipse(BX + BS + 34 + 250, y + 36, 290, 40, -0.03, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(ring)); x.stroke(); } };
    row(BA, 'AMATEUR', 'Official handicap required', q.hiA || 0, q.ringA || 0, '#c0261c'); x.font = SERIF(36, 400); x.fillStyle = '#1f2a4a'; x.fillText('Handicap:', BX + BS + 34, BA + 100); x.fillRect(BX + BS + 220, BA + 116, 220, 3);
    row(BP, 'PROFESSIONAL', 'No handicap needed', q.hiP || 0, q.ringP || 0, '#1f7a3a');
    const tk = clamp(q.tick || 0); if (tk > 0) { x.strokeStyle = '#1f2a6a'; x.lineWidth = 16; x.beginPath(); const p0 = [BX + 10, BP - 6], p1 = [BX + 34, BP + 30], p2 = [BX + 100, BP - 70]; x.moveTo(...p0); const a = clamp(tk / 0.35); x.lineTo(lerp(p0[0], p1[0], a), lerp(p0[1], p1[1], a)); if (tk > 0.35) { const b = clamp((tk - 0.35) / 0.65); x.lineTo(lerp(p1[0], p2[0], b), lerp(p1[1], p2[1], b)); } x.stroke(); }
    x.font = SERIF(34, 400); x.fillStyle = '#1f2a4a'; x.fillText('Signed', 90, 1110); x.fillRect(220, 1126, 400, 3); x.font = HAND(50); x.fillStyle = '#1f2a6a'; x.fillText('M. Flitcroft', 240, 1100); tx.needsUpdate = true; };
  const m = new T.Mesh(new T.BoxGeometry(W, 0.002, H), [M.paper, M.paper, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 }), M.paper, M.paper, M.paper]); m.position.y = 0.001; m.castShadow = true; m.receiveShadow = true; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; g.add(m);
  let lastK = ''; const set = (q = {}) => { const key = ['hiA', 'ringA', 'hiP', 'ringP', 'tick'].map(n => Math.round(clamp(q[n] || 0) * 40)).join(','); if (key === lastK) return; lastK = key; draw(q); };
  draw({}); g.userData = { set, W, H,
    // spots on the form in its local coords (x right, z toward the reader): the two boxes and the label lines
    spot: (u, v) => new T.Vector3((u / 900 - 0.5) * W, 0.002, (v / 1260 - 0.5) * H), boxA: [BX + BS / 2, BA], boxP: [BX + BS / 2, BP], lineA: [BX + BS + 34, BA + 36], lineP: [BX + BS + 34, BP + 36] };
  return g; }
export function banPaper(T) { const M = mats(T), g = new T.Group(); g.name = 'banPaper'; const W = 0.24, H = 0.32, tx = canvasTex(T, 600, 800, null), x = tx.userData.ctx;
  const draw = (k) => { const w = 600, h = 800; x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); stencil(x, 'QUALIFYING', w / 2, 80, 50, '#1f2a4a', { font: SERIF(50) }); stencil(x, 'SCORE CARD', w / 2, 140, 40, '#1f2a4a', { font: SERIF(40, 400) });
    x.fillStyle = 'rgba(31,42,74,.4)'; for (let i = 0; i < 9; i++) { x.fillRect(60, 190 + i * 40, 480, 2); } x.font = HAND(34); x.fillStyle = '#1f2a6a'; x.textAlign = 'left'; ['7', '11', '9', '12', '8', '14', '10', '13', '9'].forEach((s, i) => x.fillText(s, 440, 220 + i * 40));
    stencil(x, 'M. FLITCROFT', w / 2, 600, 50, INKC, { font: FONT(50) }); stencil(x, 'TOTAL 121', w / 2, 680, 58, '#c0261c', { font: FONT(58) });
    if (k > 0) { x.save(); x.globalAlpha = clamp(k * 1.6) * 0.92; x.translate(w / 2, 420); x.rotate(-0.22); x.strokeStyle = '#d8261c'; x.lineWidth = 14; x.strokeRect(-250, -95, 500, 190); x.fillStyle = '#d8261c'; x.font = FONT(96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BANNED', 0, -28); x.font = FONT(58); x.fillText('FOR LIFE', 0, 50); x.restore(); }
    tx.needsUpdate = true; };
  const m = new T.Mesh(new T.BoxGeometry(W, 0.002, H), [M.paper, M.paper, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 }), M.paper, M.paper, M.paper]); m.position.y = 0.001; m.castShadow = true; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; g.add(m);
  let lastK = -1; const set = (k) => { const kk = Math.round(clamp(k) * 12); if (kk === lastK) return; lastK = kk; draw(kk / 12); }; draw(0); g.userData = { set, W, H }; return g; }
export function rubberStamp(T) { const M = mats(T), g = new T.Group(); g.name = 'rubberStamp'; const k = makeKit(T, g);
  k.sph(0.032, M.oakL, 0, 0.0, 0, { seg: 12 }); k.cyl(0.016, 0.02, 0.08, M.oakL, 0, -0.045, 0, { seg: 10 }); k.box(0.1, 0.03, 0.07, M.oak, 0, -0.095, 0, { r: 0.006 }); k.box(0.094, 0.012, 0.064, M.red, 0, -0.116, 0, { r: 0.002 }); g.traverse(o => { if (o.isMesh) o.userData.noCheck = true; }); g.userData.foot = 0.122; return g; }
export function pen(T, col = '#1f2a4a') { const M = mats(T), g = new T.Group(); g.name = 'pen'; const k = makeKit(T, g), m = M.S({ color: col, roughness: 0.35 });
  k.cyl(0.007, 0.007, 0.13, m, 0, -0.01, 0, { seg: 8 }); k.cyl(0.007, 0.002, 0.02, M.gold, 0, -0.085, 0, { seg: 8 }); k.box(0.003, 0.05, 0.004, M.gold, 0.008, 0.03, 0, { r: 0 }); g.traverse(o => { if (o.isMesh) o.userData.noCheck = true; }); g.userData.tip = 0.095; return g; }
export function notes(T) { const g = new T.Group(); g.name = 'notes'; const tx = canvasTex(T, 300, 150, (x, w, h) => { x.fillStyle = '#5a8a5a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a4a2a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#e8f0d8'; x.beginPath(); x.ellipse(w * 0.72, h / 2, 34, 44, 0, 0, TAU); x.fill(); stencil(x, '1', 60, h / 2, 70, '#e8f0d8', { font: SERIF(70) }); });
  for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.BoxGeometry(0.14, 0.001, 0.07), new T.MeshStandardMaterial({ map: tx, roughness: 0.9 })); m.geometry.translate(0.06, 0, 0); m.rotation.y = -0.25 + i * 0.17; m.position.y = i * 0.0012; m.userData.noCheck = true; m.userData.inkClass = 'hidden'; m.castShadow = true; g.add(m); }
  return g; }
export function book(T) { const M = mats(T), g = new T.Group(); g.name = 'visitorsBook'; const k = makeKit(T, g); const W = 0.5, H = 0.34;
  k.box(W + 0.03, 0.02, H + 0.03, M.redD, 0, 0.01, 0, { r: 0.006 }); const tx = canvasTex(T, 1200, 800, null), x = tx.userData.ctx;
  const page = new T.Mesh(new T.BoxGeometry(W, 0.012, H), [M.paper, M.paper, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 }), M.paper, M.paper, M.paper]); page.position.y = 0.027; page.userData.noCheck = true; page.userData.inkClass = 'hidden'; page.castShadow = true; g.add(page);
  const ROWS = [['J. Harris', 'Royal Lytham'], ['T. Cole', 'Formby'], ['Gene Paycheki', 'U.S.A.'], ['Gerrard Hoppy', 'Switzerland'], ['', '']], NEW = 'Arnold Palmtree', NY = 160 + 4 * 112;
  const draw = (k01) => { const w = 1200, h = 800; x.fillStyle = '#fbf6e4'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(w / 2 - 6, 0, 12, h); stencil(x, 'VISITORS', 300, 70, 54, '#5a1a1a', { font: SERIF(54) }); stencil(x, 'CLUB', 900, 70, 54, '#5a1a1a', { font: SERIF(54) });
    x.fillStyle = 'rgba(60,80,140,.45)'; for (let i = 0; i < 6; i++) x.fillRect(40, 190 + i * 112, w - 80, 3); x.fillStyle = 'rgba(200,60,60,.5)'; x.fillRect(560, 120, 3, h - 160);
    ROWS.forEach(([n, c], i) => { if (!n) return; x.font = HAND(56); x.fillStyle = '#1f2a6a'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(n, 70, 175 + i * 112); x.fillText(c, 640, 175 + i * 112); });
    const tip = writeText(x, NEW, 300, NY + 15, 62, k01, HAND); g.userData.tipPx = tip; tx.needsUpdate = true; };
  let lastK = -1; const set = (q = {}) => { const kk = Math.round(clamp(q.write ?? 0) * NEW.length); if (kk === lastK) return; lastK = kk; draw(kk / NEW.length); };
  draw(0); g.userData = { set, W, H, spot: (u, v) => new T.Vector3((u / 1200 - 0.5) * W, 0.034, (v / 800 - 0.5) * H), line: [300, NY + 15], lineW: 470 };
  return g; }
export function trophy(T) { const M = mats(T), g = new T.Group(); g.name = 'worstTrophy'; const k = makeKit(T, g);
  k.box(0.2, 0.06, 0.16, M.oakD, 0, 0.03, 0, { r: 0.008 }); k.box(0.17, 0.08, 0.13, M.oakD, 0, 0.1, 0, { r: 0.008 });
  k.lathe([[0, 0], [0.05, 0], [0.05, 0.015], [0.016, 0.035], [0.014, 0.1], [0.05, 0.12], [0.075, 0.19], [0.078, 0.22], [0, 0.22]], M.gold, 0, 0.14, 0, { seg: 22 });
  for (const d of [-1, 1]) k.tube([[d * 0.07, 0.35, 0], [d * 0.12, 0.32, 0], [d * 0.075, 0.27, 0]], 0.007, M.gold, { segs: 10, radial: 6 });
  // the silhouette golfer on top: solid extruded shape (no alpha cut-out)
  const s = new T.Shape(); const P = [[0, 0], [0.012, 0], [0.016, 0.03], [0.022, 0.06], [0.028, 0.068], [0.06, 0.1], [0.064, 0.095], [0.03, 0.06], [0.026, 0.04], [0.03, 0.0], [0.042, 0.0], [0.036, 0.045], [0.034, 0.07], [0.03, 0.082], [0.022, 0.085], [0.006, 0.07], [0.0, 0.04]];
  P.forEach(([a, b], i) => (i ? s.lineTo(a - 0.02, b) : s.moveTo(a - 0.02, b))); s.closePath(); const fig = k.ext(s, 0.012, M.gold, 0, 0.36, 0, { bevel: 0.002 }); fig.scale.setScalar(1.25); k.sph(0.011, M.gold, -0.006, 0.36 + 0.096 * 1.25, 0, { seg: 10 });
  const tx = canvasTex(T, 400, 200, (x, w, h) => { x.fillStyle = '#f2c24a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a1a'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); stencil(x, 'WORST', w / 2, 62, 62, '#3a2a0a', { font: FONT(62) }); stencil(x, 'PLAYER OF', w / 2, 118, 38, '#3a2a0a', { font: FONT(38) }); stencil(x, 'THE DAY', w / 2, 162, 38, '#3a2a0a', { font: FONT(38) }); });
  const p = plane(T, 0.15, 0.075, tx, { rough: 0.35 }); p.position.set(0, 0.1, 0.066); g.add(p);
  g.traverse(o => { if (o.isMesh) o.userData.noCheck = true; }); g.userData.h = 0.5; return g; }
export function signForm(T) { const M = mats(T), g = new T.Group(); g.name = 'signForm'; const k = makeKit(T, g), W = 0.34, H = 0.44; const tx = canvasTex(T, 800, 1040, null), x = tx.userData.ctx;
  k.box(W + 0.04, 0.012, H + 0.06, M.oakL, 0, 0.006, 0, { r: 0.004 }); k.box(0.12, 0.02, 0.04, M.steel, 0, 0.018, -H / 2 - 0.0, { r: 0.004 });
  const draw = (k01) => { const w = 800, h = 1040; x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); stencil(x, 'TALENT NIGHT', w / 2, 110, 76, '#c0303a', { font: FONT(76) }); stencil(x, 'SIGN-UP SHEET', w / 2, 190, 44, '#1f2a6a', { font: FONT(44) });
    x.font = FONT(40); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#1f2a6a'; x.fillText('NAME:', 60, 330); x.fillText('I AM A:', 60, 520); x.fillRect(220, 352, 520, 3); x.fillRect(240, 600, 500, 3); x.fillRect(60, 760, 680, 3); x.fillRect(60, 880, 680, 3);
    x.font = HAND(56); x.fillStyle = '#1f2a6a'; x.fillText('Dave', 240, 322); const tip = writeText(x, 'FAMOUS SINGER', 470, 590, 76, k01, (s) => `italic 800 ${s}px Georgia, serif`, '#c0261c'); g.userData.tipPx = tip; tx.needsUpdate = true; };
  const pg = new T.Mesh(new T.BoxGeometry(W, 0.002, H), [M.paper, M.paper, new T.MeshStandardMaterial({ map: tx, roughness: 0.9 }), M.paper, M.paper, M.paper]); pg.position.y = 0.014; pg.userData.noCheck = true; pg.userData.inkClass = 'hidden'; g.add(pg);
  let lastK = -1; const set = (k01) => { const kk = Math.round(clamp(k01) * 13); if (kk === lastK) return; lastK = kk; draw(kk / 13); };
  draw(0); g.traverse(o => { if (o.isMesh) o.userData.noCheck = true; }); g.userData = { set, W, H, spot: (u, v) => new T.Vector3((u / 800 - 0.5) * W, 0.016, (v / 1040 - 0.5) * H), line: [470, 590], lineW: 560 };
  return g; }
export function mic(T) { const M = mats(T), g = new T.Group(); g.name = 'mic'; const k = makeKit(T, g); k.cyl(0.016, 0.012, 0.16, M.black, 0, 0.02, 0, { seg: 10 }); k.sph(0.032, M.steel, 0, 0.12, 0, { seg: 12 }); g.traverse(o => { if (o.isMesh) o.userData.noCheck = true; }); return g; }
