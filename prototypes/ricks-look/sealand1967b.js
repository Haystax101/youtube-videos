// Second-half sets and props for ep 060 "This man made his own country on a fort in the sea" (beats 7-13, agent B).
// Same kit as pepsi1996b.js: painted canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js
// makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments
// (frames render out of order). No real logos.
//
//   import * as SB from '../../prototypes/ricks-look/sealand1967b.js';
// ---- SETS (Groups for X.addSet) ----
//   SB.court67(T)  INDOOR: a 1960s English county courtroom. Oak panels to 1.8 m, cream plaster above, tall windows on the left
//     (-x) wall, globe pendants. The judge's bench at the back (platform y 0.85, bench top 1.92 at z -3.0, a high red chair at
//     z -3.95, a generic crest above), the clerk's desk under it (top 0.8, z -2.2), two rows of counsel desks (z -0.6 / 0.6,
//     top 0.78) with briefs in pink tape, THE DOCK at the back right (floor y 0.35, rail 1.5, x 0.6..3.0, z 2.0..3.3),
//     gallery benches and the doors on the back (+z) wall. marks: judge (root, seat 0.5), benchTop, gavelAt, dock[0..1],
//     bar[0..1] (counsel standing between the rows), clerk, usher.
//   SB.mapSet(T)  INDOOR "graphic": a table-top map. 1 unit = 1 mile. Coast along x (SB.coastZ(x), land toward +z), the sea
//     toward -z. userData.set({ t, k3 (3-mile line drawn 0..1), band (British-waters tint 0..1, follows d), d (distance of the
//     tint and moving yellow line in miles, 0 = hidden), k12 (12 label 0..1), arrow (7-mile arrow 0..1), law (UK LAW arrow
//     0..1 travel, stops at the 3-mile line), bump (0..1 stop jolt), pulse (fort ring 0..1), lab3, lab7 }).
//     marks: fort (the fort marker), coast(x) helper SB.coastZ.
//   SB.garden(T)  OUTDOOR ('day'): two suburban back gardens split by a close-board fence along x at z 0 (top 1.25). The
//     parents' side is +z (lawn, patio, picnic table, gnome, the house at z +11); the oak with the TREEHOUSE is just past the
//     fence at (0.4, 0, -2.4): platform top y 2.4 (front edge z -1.35), a hut behind, a plank ladder on the trunk.
//     marks: kid (platform front), mum, dad (behind the fence, facing -z), tree.
//   SB.room(T)  INDOOR: a bright modern open-plan kitchen / living room, a white island along x (top 0.92, x -1.1..1.1,
//     z -0.4..0.4), a laptop and a small printer on it. marks: buyer (behind the island, facing +z), laptop, printer.
//     userData.set({ page 0 shop | 1 clicked | 2 confirmed, cursor 0..1, print 0..1 }) drives the screen and paper.
//   SB.fortStandIn(T)  OUTDOOR stand-in sea fort (two legs, deck, mast, flag) until agent A's seaFort is READY.
// ---- PROPS ----
//   SB.helipad(T) a painted H circle (6 m) for the fort deck today.   SB.certificate(T) LORD OF SEALAND (0.3 x 0.21, front +z).
//   SB.crown(T) a gold paper crown sized for a sticky head (child of c.head at y R*0.78).   SB.hammer(T).   SB.shopCard(T)
//   a floating browser card (userData.set({ page, cursor })).  SB.file(T) a court file that can fly (pages fan).  SB.sign(T)
//   MY RULES on a card (court1950b placard style). SB.label = labelSprite.
// ---- PEOPLE (makeSticky specs) ----  judgeSpec, barristerSpec(i), clerkSpec, usherSpec, kidSpec, mumSpec, dadSpec, buyerSpec,
//   royStandIn, michaelStandIn.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import * as PB from './pepsi1996b.js';
export const label = labelSprite;

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const SERIF = (s, w = 700) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, depthWrite: !o.alpha, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.emis ? '#ffffff' : '#000000', emissiveMap: o.emis ? tex : null, emissiveIntensity: o.emis ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const PM = (T) => PB.MATS(T);
function mats(T) { return cache(T, 'mats60', () => { const B = PM(T), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const panel = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = '#7a4a24'; x.fillRect(0, 0, w, h); for (let k = 0; k < 22; k++) { x.strokeStyle = `rgba(50,25,8,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); }
    x.fillStyle = 'rgba(255,220,170,.10)'; x.fillRect(22, 22, w - 44, h - 44); x.strokeStyle = 'rgba(30,14,4,.55)'; x.lineWidth = 6; x.strokeRect(20, 20, w - 40, h - 40); x.strokeStyle = 'rgba(255,220,170,.25)'; x.lineWidth = 3; x.strokeRect(27, 27, w - 54, h - 54);
    hx.strokeStyle = '#b8b8b8'; hx.lineWidth = 12; hx.strokeRect(20, 20, w - 40, h - 40); }, { strength: 1.1 });
  const plaster = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#efe3c4'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh('#efe3c4', 0.92), sh('#efe3c4', 1.05)], 0.05, 0.1, 20, 60); }, { strength: 0.4 });
  const leather = K.paint(T, 128, 128, (x, hx, w, h) => { const r = K.rng(8); x.fillStyle = '#2f6a3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.5 });
  const fence = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(12), n = 8; for (let i = 0; i < n; i++) { const c = sh('#b07a46', 0.86 + r() * 0.22); x.fillStyle = c; x.fillRect(i * w / n, 0, w / n, h); x.fillStyle = 'rgba(40,20,6,.45)'; x.fillRect(i * w / n, 0, 3, h); hx.fillStyle = '#404040'; hx.fillRect(i * w / n, 0, 3, h);
    for (let k = 0; k < 5; k++) { x.strokeStyle = `rgba(60,30,10,${0.08 + r() * 0.1})`; x.lineWidth = 1.5; x.beginPath(); const u = i * w / n + 4 + r() * (w / n - 8); x.moveTo(u, 0); x.lineTo(u + (r() - 0.5) * 6, h); x.stroke(); } } }, { strength: 1.2 });
  const bark = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(14); x.fillStyle = '#6a4428'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const u = r() * w; x.strokeStyle = `rgba(30,16,8,${0.2 + r() * 0.3})`; x.lineWidth = 2 + r() * 5; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 8, h * 0.3, u - 8, h * 0.6, u + (r() - 0.5) * 10, h); x.stroke(); hx.strokeStyle = '#303030'; hx.lineWidth = 5; hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.stroke(); } }, { strength: 2 });
  const quartz = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(19); x.fillStyle = '#f6f4ef'; x.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(150,150,160,${r() * 0.18})`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.2 });
  return { ...B, panel: X(panel, { roughness: 0.5 }), plaster: X(plaster, { roughness: 0.9 }), leather: X(leather, { roughness: 0.55 }), fenceW: X(fence, { roughness: 0.85 }), bark: X(bark, { roughness: 0.95 }), quartz: X(quartz, { roughness: 0.3 }),
    oakM: S({ color: '#8a5a2e', roughness: 0.5 }), brassR: S({ color: '#d8a83a', roughness: 0.28, metalness: 0.75 }), redL: S({ color: '#a8221e', roughness: 0.45 }), pinkT: S({ color: '#ff8ab0', roughness: 0.6 }),
    leaf1: S({ color: '#3f9a46', roughness: 0.85, flatShading: true }), leaf2: S({ color: '#5cb84a', roughness: 0.85, flatShading: true }), leaf3: S({ color: '#2e7a3e', roughness: 0.85, flatShading: true }),
    roofR: S({ color: '#c8503a', roughness: 0.7 }), plank: S({ color: '#c08a52', roughness: 0.8 }), plankD: S({ color: '#8a5a30', roughness: 0.8 }), sage: S({ color: '#bcd4c0', roughness: 0.9 }), wallM: S({ color: '#f4f1ea', roughness: 0.9 }),
    concrete: S({ color: '#9a9890', roughness: 0.9 }), concreteD: S({ color: '#76746e', roughness: 0.9 }), rust: S({ color: '#a8583a', roughness: 0.8 }), rustD: S({ color: '#7a3e2a', roughness: 0.85 }), hpad: S({ color: '#3a4a3e', roughness: 0.8 }),
    gold: S({ color: '#ffc83a', roughness: 0.35, metalness: 0.5 }), sky: new T.MeshBasicMaterial({ color: '#cfe6ff', toneMapped: false }), soil: S({ color: '#7a5434', roughness: 0.95 }) }; }); }
export const MATS = mats;

// ================================================================= PEOPLE =============================================
export const judgeSpec = () => ({ bean: true, seed: 6001, hat: 'none', wig: '#efece4', brows: 'bushy', browC: '#e8e4dc', glasses: true, wide: 1.08, costume: { base: '#2a2230', coat: '#b8262c', trim: '#f4efe6', cravat: '#ffffff', seed: 6001 }, sleeve: '#b8262c', legC: '#2a2230' });
export const barristerSpec = (i = 0) => ({ bean: true, seed: 6010 + i, hat: 'none', wig: '#e8e4da', brows: 'thick', browC: i ? '#3a2a20' : '#2a1a14', costume: { base: '#1e1c24', coat: '#16141a', cravat: '#ffffff', seed: 6010 + i }, sleeve: '#16141a', legC: '#2a2a32', glasses: i === 1 });
export const clerkSpec = () => ({ bean: true, seed: 6020, hat: 'none', hair: '#5a3a22', hairStyle: 'side', glasses: true, costume: { base: '#3a4a6a', collar: '#f4f1e8', trousers: '#2a3040', seed: 6020 }, sleeve: '#3a4a6a', legC: '#2a3040' });
export const usherSpec = () => ({ bean: true, seed: 6021, hat: 'none', hair: '#c8c4bc', hairStyle: 'side', tache: true, tacheC: '#d8d4cc', costume: { base: '#1e1c24', coat: '#1e1c24', collar: '#f4f1e8', buttons: '#d8a83a', seed: 6021 }, sleeve: '#1e1c24', legC: '#1e1c24' });
export const kidSpec = () => ({ bean: true, seed: 6030, hat: 'none', hair: '#c86a2a', hairStyle: 'bowl', costume: { base: '#ffd23a', stripes: '#2a6ad8', stripeN: 6, trousers: '#3a4a7a', seed: 6030 }, sleeve: '#ffd23a', legC: '#3a4a7a' });
export const mumSpec = () => ({ bean: true, seed: 6031, hat: 'none', hair: '#3a2416', hairStyle: 'bob', costume: { base: '#e0507a', collar: '#ffffff', trousers: '#2a3a6a', seed: 6031 }, sleeve: '#e0507a', legC: '#2a3a6a' });
export const dadSpec = () => ({ bean: true, seed: 6032, hat: 'none', hair: '#2a1a12', hairStyle: 'side', glasses: true, brows: 'thick', costume: { base: '#2f8a6a', collar: '#f4f1e8', trousers: '#4a3a2a', seed: 6032 }, sleeve: '#2f8a6a', legC: '#4a3a2a' });
export const buyerSpec = () => ({ bean: true, seed: 6040, hat: 'none', hair: '#1a1214', hairStyle: 'bun', costume: { base: '#2ab0a8', collar: '#ffffff', trousers: '#2a2a3a', seed: 6040 }, sleeve: '#2ab0a8', legC: '#2a2a3a' });
// stand-ins for agent A's Roy and Michael (used only until sealand1967.js is READY)
export const royStandIn = () => ({ bean: true, seed: 6050, hat: 'none', hair: '#a8a4a0', hairStyle: 'side', brows: 'thick', wide: 1.1, costume: { base: '#1f2a4a', coat: '#1f2a4a', buttons: '#d8a83a', collar: '#f4f1e8', seed: 6050 }, sleeve: '#1f2a4a', legC: '#2a2a32' });
export const michaelStandIn = () => ({ bean: true, seed: 6051, hat: 'none', hair: '#3a2416', hairStyle: 'bowl', costume: { base: '#c8502a', stripes: '#f4e0b0', stripeN: 5, trousers: '#3a3a4a', seed: 6051 }, sleeve: '#c8502a', legC: '#3a3a4a' });

// ================================================================= LIGHT ==============================================
const L_COURT = { tone: { lit: [1.56, 1.46, 1.32], shade: [0.56, 0.52, 0.6], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff2dc', '#b09878', 1.35], sun: ['#fff0d0', 2.4], fill: 0.55, lamps: 1, envI: 0.32, fog: ['#e0d0b8', 30, 120], exp: 0.72 } };
const L_MAP = { tone: { lit: [1.5, 1.5, 1.5], shade: [0.72, 0.74, 0.8], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.9, spec: 0.3 }, head: [1, 1, 1],
  env: { hemi: ['#ffffff', '#a8b8d0', 1.5], sun: ['#fff6e8', 2.2], fill: 0.6, lamps: 0, envI: 0.3, fog: ['#0e2a4a', 200, 600], exp: 0.74 } };
const L_ROOM = { tone: { lit: [1.62, 1.56, 1.46], shade: [0.66, 0.64, 0.72], lift: [0.035, 0.035, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.99, 0.97],
  env: { hemi: ['#fffaf0', '#b8c0d0', 1.5], sun: ['#fff4e0', 2.4], fill: 0.6, lamps: 1, envI: 0.35, fog: ['#eef0f0', 30, 120], exp: 0.72 } };
export const LIGHTS = { court: L_COURT, map: L_MAP, room: L_ROOM };
const lampsAt = (T, root, k, M, pts, HH, lamps, o = {}) => { for (const [x, z] of pts) { const drop = o.drop ?? 1.0; k.cyl(0.012, 0.012, drop, M.black, x, HH - drop / 2, z, { seg: 6 }); const g = k.sph(o.r ?? 0.22, M.lamp, x, HH - drop - (o.r ?? 0.22) * 0.8, z, { seg: 18, cast: false }); g.userData.noCheck = true;
  const L = new T.PointLight(o.col || '#fff2dc', 0, 12, 1.2); L.position.set(x, HH - drop - 0.5, z); L.userData.k = o.k ?? 5; root.add(L); lamps.push(L); } };
const room = (T, k, M, X0, X1, Z0, Z1, HH, floor, wall, o = {}) => { k.box(X1 - X0, 0.1, Z1 - Z0, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: o.fuv ?? [1.2, 1.2] });
  if (o.ceil !== false) k.box(X1 - X0, 0.1, Z1 - Z0, o.ceilM || M.white, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.16, wall, (X0 + X1) / 2, HH / 2, Z0, { r: 0, cast: false, cls: 'silhouette', uv: o.wuv }); for (const x of [X0, X1]) k.box(0.16, HH, Z1 - Z0, wall, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette', uv: o.wuv });
  if (o.back) k.box(X1 - X0, HH, 0.16, wall, (X0 + X1) / 2, HH / 2, Z1, { r: 0, cast: false, cls: 'silhouette', uv: o.wuv }); };
// a sash window: frame, mullions, a bright sky pane behind (MeshBasic so it reads as daylight)
const sash = (T, k, M, g, x, y, w, h, frameM) => { k.box(w + 0.14, h + 0.14, 0.08, frameM, x, y, 0.0, { p: g, r: 0.01 }); const sky = k.box(w, h, 0.02, M.sky, x, y, 0.05, { p: g, r: 0, ink: 'none', cast: false }); sky.userData.noCheck = true;
  for (const f of [-1 / 6, 1 / 6, 0.5 - 0.5]) k.box(0.05, h, 0.05, frameM, x + f * w * 1.0, y, 0.08, { p: g, r: 0.005 }); for (const f of [-0.25, 0, 0.25]) k.box(w, 0.05, 0.05, frameM, x, y + f * h, 0.08, { p: g, r: 0.005 }); k.box(w + 0.3, 0.07, 0.22, frameM, x, y - h / 2 - 0.07, 0.1, { p: g, r: 0.01 }); };

// ================================================================= COURTROOM 1967 =====================================
export function court67(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'court67'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(67);
  const X0 = -5, X1 = 5, Z0 = -5, Z1 = 7, HH = 4.8;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.parq, M.plaster, { back: true, ceilM: M.cream });
  // oak panelling to 1.8 m with a moulded rail, round every wall
  const PH = 1.8; k.box(X1 - X0 - 0.2, PH, 0.06, M.panel, 0, PH / 2, Z0 + 0.11, { r: 0.004, uv: [0.9, 0.9] }); k.box(X1 - X0 - 0.2, PH, 0.06, M.panel, 0, PH / 2, Z1 - 0.11, { r: 0.004, uv: [0.9, 0.9] });
  for (const x of [X0, X1]) k.box(0.06, PH, Z1 - Z0 - 0.2, M.panel, x - Math.sign(x) * 0.11, PH / 2, (Z0 + Z1) / 2, { r: 0.004, uv: [0.9, 0.9] });
  for (const z of [Z0 + 0.15, Z1 - 0.15]) k.box(X1 - X0 - 0.2, 0.08, 0.1, M.oakD, 0, PH + 0.03, z, { r: 0.02 }); for (const x of [X0 + 0.15, X1 - 0.15]) k.box(0.1, 0.08, Z1 - Z0 - 0.2, M.oakD, x, PH + 0.03, (Z0 + Z1) / 2, { r: 0.02 });
  // cornice and ceiling beams
  for (const z of [Z0 + 0.14, Z1 - 0.14]) k.box(X1 - X0 - 0.1, 0.22, 0.14, M.white, 0, HH - 0.11, z, { r: 0.02 }); for (let x = -3.4; x <= 3.4; x += 2.27) k.box(0.3, 0.26, Z1 - Z0, M.white, x, HH - 0.13, (Z0 + Z1) / 2, { r: 0.02 });
  // tall sash windows on the left wall, radiators under them
  { const g = k.group(X0 + 0.09, 0, 0, Math.PI / 2); for (const z of [-2.6, 0.4, 3.4, 5.9]) { sash(T, k, M, g, -z, 3.1, 1.3, 2.3, M.white); const rad = k.group(-z, 0, 0.2, 0, g); for (let i = 0; i < 9; i++) k.box(0.07, 0.6, 0.12, M.greyL, -0.36 + i * 0.09, 0.45, 0, { p: rad, r: 0.025 }); } }
  // right wall: a big clock, a notice board, framed portraits
  { const g = k.group(X1 - 0.09, 0, 0, -Math.PI / 2); const clk = k.group(1.0, 3.05, 0.06, 0, g); k.cyl(0.4, 0.4, 0.08, M.oakD, 0, 0, 0, { p: clk, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(0.33, 0.33, 0.1, M.cream, 0, 0, 0.01, { p: clk, rot: [Math.PI / 2, 0, 0], seg: 28 });
    k.box(0.03, 0.24, 0.02, M.black, 0, 0.1, 0.07, { p: clk, r: 0 }); k.box(0.18, 0.03, 0.02, M.black, 0.07, 0.0, 0.07, { p: clk, r: 0 });
    for (const [z, c] of [[-2.4, '#6a3a4a'], [3.6, '#3a4a6a']]) { k.box(0.9, 1.15, 0.06, M.oakD, z, 2.95, 0.03, { p: g, r: 0.01 }); const tx = canvasTex(T, 180, 230, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#f2e0c8'; x.beginPath(); x.ellipse(w / 2, h * 0.42, 40, 52, 0, 0, TAU); x.fill(); x.fillStyle = '#1e1a22'; x.fillRect(w / 2 - 60, h * 0.66, 120, h * 0.34); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 12, h * 0.66, 24, 30); });
      const p = plane(T, 0.76, 1.0, tx); p.position.set(z, 2.95, 0.07); g.add(p); } }
  // the bench: platform, panelled front, desk top, high red chair, crest above
  const PY = 0.85, BZ = -3.0, BT = PY + 0.76; k.box(7.6, PY, 2.0, M.oakD, 0, PY / 2, -4.0, { r: 0.01 }); k.box(7.4, BT - 0.04, 0.18, M.panel, 0, (BT - 0.04) / 2, BZ + 0.33, { r: 0.012, uv: [0.9, 0.9] });
  k.box(7.7, 0.08, 0.8, M.oak, 0, BT, BZ, { r: 0.015 }); for (let i = 0; i < 6; i++) k.box(0.12, BT - 0.06, 0.12, M.oakD, -3.6 + i * 1.44, (BT - 0.06) / 2, BZ + 0.43, { r: 0.02 });
  { const ch = k.group(0, PY, -4.05, 0); k.box(0.78, 0.12, 0.62, M.redL, 0, 0.44, 0, { p: ch, r: 0.04 }); k.box(0.8, 1.45, 0.14, M.redL, 0, 1.15, -0.32, { p: ch, r: 0.06 }); k.box(0.9, 0.14, 0.18, M.oakD, 0, 1.9, -0.32, { p: ch, r: 0.04 }); for (const s of [-1, 1]) { k.box(0.1, 0.32, 0.6, M.oakD, s * 0.44, 0.62, 0, { p: ch, r: 0.02 }); k.box(0.07, 0.42, 0.07, M.oakD, s * 0.44, 0.21, 0.24, { p: ch, r: 0.01 }); }
    k.sph(0.07, M.brassR, -0.42, 1.98, -0.32, { p: ch, seg: 10 }); k.sph(0.07, M.brassR, 0.42, 1.98, -0.32, { p: ch, seg: 10 }); }
  for (const s of [-1, 1]) { const ch = k.group(s * 2.1, PY, -3.85, 0); k.box(0.6, 0.1, 0.55, M.leather, 0, 0.44, 0, { p: ch, r: 0.03 }); k.box(0.62, 1.1, 0.1, M.leather, 0, 0.98, -0.28, { p: ch, r: 0.04 }); }
  const crest = canvasTex(T, 420, 420, (x, w, h) => { x.fillStyle = '#d8a83a'; x.beginPath(); x.arc(w / 2, h / 2, 200, 0, TAU); x.fill(); x.fillStyle = '#7a1f22'; x.beginPath(); x.arc(w / 2, h / 2, 176, 0, TAU); x.fill();
    x.fillStyle = '#f4d070'; x.beginPath(); x.moveTo(w / 2 - 90, 130); x.lineTo(w / 2 + 90, 130); x.lineTo(w / 2 + 90, 230); x.quadraticCurveTo(w / 2 + 90, 320, w / 2, 350); x.quadraticCurveTo(w / 2 - 90, 320, w / 2 - 90, 230); x.closePath(); x.fill();
    x.fillStyle = '#1f3a6a'; x.fillRect(w / 2 - 70, 150, 140, 40); x.fillRect(w / 2 - 70, 220, 140, 40); x.fillStyle = '#f4d070'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w / 2 - 70 + i * 35, 112); x.lineTo(w / 2 - 52 + i * 35, 70); x.lineTo(w / 2 - 35 + i * 35, 112); x.fill(); } });
  { const p = plane(T, 1.3, 1.3, crest, { rough: 0.35 }); p.position.set(0, 3.75, Z0 + 0.2); root.add(p); k.cyl(0.7, 0.7, 0.06, M.oakD, 0, 3.75, Z0 + 0.15, { rot: [Math.PI / 2, 0, 0], seg: 32 }); }
  // the bench top: papers, a blotter, an inkstand, a carafe, a stack of law books
  k.box(0.7, 0.012, 0.42, M.leather, -0.35, BT + 0.046, BZ - 0.05, { r: 0.002 }); for (let i = 0; i < 4; i++) k.box(0.26, 0.14, 0.34, [M.redL, M.blueD, M.green, M.oakD][i], 1.0 + i * 0.27, BT + 0.11, BZ - 0.15, { r: 0.01 });
  k.cyl(0.05, 0.065, 0.2, M.pane, -1.2, BT + 0.14, BZ - 0.1, { seg: 14 }); k.box(0.3, 0.05, 0.16, M.brassR, -0.85, BT + 0.065, BZ - 0.2, { r: 0.01 });
  // clerk's desk in the well under the bench
  const CZ = -2.1; k.box(2.8, 0.78, 0.8, M.oak, 0.2, 0.39, CZ, { r: 0.012 }); k.box(2.9, 0.06, 0.9, M.oakD, 0.2, 0.8, CZ, { r: 0.012 });
  k.box(0.5, 0.05, 0.36, M.redL, -0.5, 0.855, CZ, { r: 0.01 }); k.box(0.48, 0.02, 0.34, M.paper, -0.5, 0.885, CZ, { r: 0.002, ink: 'none' }); { const ph = k.group(0.9, 0.83, CZ - 0.1, 0.3); k.box(0.22, 0.09, 0.24, M.black, 0, 0.045, 0, { p: ph, r: 0.04 }); k.box(0.24, 0.05, 0.06, M.black, 0, 0.12, 0, { p: ph, r: 0.025 }); }
  // two rows of counsel desks with sloping tops, briefs in pink tape, books, a water jug
  const desk = (z) => { k.box(6.0, 0.06, 0.62, M.oak, -1.4, 0.78, z, { r: 0.012, rot: [0.08, 0, 0] }); k.box(6.0, 0.72, 0.06, M.panel, -1.4, 0.39, z + 0.3, { r: 0.006, uv: [0.9, 0.72] }); for (const x of [-4.3, -1.4, 1.5]) k.box(0.07, 0.75, 0.6, M.oakD, x, 0.375, z, { r: 0.01 });
    k.box(6.0, 0.08, 0.4, M.leather, -1.4, 0.47, z + 0.75, { r: 0.03 }); k.box(6.0, 0.55, 0.06, M.oakD, -1.4, 0.75, z + 0.98, { r: 0.01 }); for (const x of [-4.3, -1.4, 1.5]) k.box(0.07, 0.45, 0.4, M.oakD, x, 0.225, z + 0.75, { r: 0.01 });
    for (let i = 0; i < 5; i++) { const x = -3.9 + i * 1.1 + (r() - 0.5) * 0.2; k.box(0.32, 0.05, 0.24, M.paper, x, 0.84, z - 0.04, { r: 0.005, rot: [0.08, (r() - 0.5) * 0.3, 0] }); k.box(0.04, 0.055, 0.25, M.pinkT, x, 0.845, z - 0.04, { r: 0.004, ink: 'none', rot: [0.08, 0, 0] }); }
    for (let i = 0; i < 3; i++) k.box(0.05, 0.24, 0.17, [M.redL, M.green, M.blueD][i], -2.6 + i * 0.06, 0.93, z - 0.12, { r: 0.006 }); k.cyl(0.05, 0.06, 0.2, M.pane, 0.6, 0.91, z - 0.1, { seg: 12 }); };
  desk(-0.7); desk(0.9);
  // the dock: raised floor, panelled sides, brass rail on posts, a door at the back
  const DX0 = 0.4, DX1 = 3.2, DZ0 = 1.95, DZ1 = 3.4, DF = 0.35, DC = (DX0 + DX1) / 2, DW = DX1 - DX0, DD = DZ1 - DZ0;
  k.box(DW, DF, DD, M.oakD, DC, DF / 2, (DZ0 + DZ1) / 2, { r: 0.01 }); k.box(DW + 0.12, 0.8, 0.1, M.panel, DC, DF + 0.4, DZ0, { r: 0.01, uv: [0.9, 0.8] });
  for (const x of [DX0, DX1]) k.box(0.1, 0.8, DD, M.panel, x, DF + 0.4, (DZ0 + DZ1) / 2, { r: 0.01, uv: [0.9, 0.8] }); k.box(DW + 0.12, 1.15, 0.1, M.panel, DC, DF + 0.575 - 0.35 + 0.35, DZ1, { r: 0.01, uv: [0.9, 1.15] });
  k.box(DW + 0.2, 0.07, 0.16, M.oak, DC, DF + 0.84, DZ0, { r: 0.02 }); for (const x of [DX0, DX1]) k.box(0.16, 0.07, DD, M.oak, x, DF + 0.84, (DZ0 + DZ1) / 2, { r: 0.02 });
  for (let i = 0; i <= 6; i++) k.cyl(0.02, 0.02, 0.31, M.brassR, DX0 + 0.02 + i * (DW - 0.04) / 6, DF + 1.0, DZ0, { seg: 8 }); k.cyl(0.035, 0.035, DW, M.brassR, DC, DF + 1.16, DZ0, { rot: [0, 0, Math.PI / 2], seg: 10 });
  for (const x of [DX0, DX1]) { for (let i = 0; i <= 3; i++) k.cyl(0.02, 0.02, 0.31, M.brassR, x, DF + 1.0, DZ0 + i * DD / 3, { seg: 8 }); k.cyl(0.035, 0.035, DD, M.brassR, x, DF + 1.16, (DZ0 + DZ1) / 2, { rot: [Math.PI / 2, 0, 0], seg: 10 }); }
  // public gallery benches and the double doors on the back wall
  for (let j = 0; j < 2; j++) { const z = 4.4 + j * 1.0; k.box(3.8, 0.07, 0.4, M.oak, -2.6, 0.46, z, { r: 0.015 }); k.box(3.8, 0.5, 0.06, M.oak, -2.6, 0.78, z + 0.22, { r: 0.015 }); for (const dx of [-1.8, 0, 1.8]) k.box(0.07, 0.9, 0.46, M.oakD, -2.6 + dx, 0.45, z + 0.02, { r: 0.01 }); }
  { const g = k.group(-2.6, 0, Z1 - 0.12, Math.PI); for (const s of [-1, 1]) { k.box(0.78, 2.4, 0.08, M.oakM, s * 0.4, 1.2, 0, { p: g, r: 0.01 }); k.box(0.5, 0.7, 0.03, M.sky, s * 0.4, 1.8, 0.05, { p: g, r: 0, ink: 'none', cast: false }); k.sph(0.04, M.brassR, s * 0.08, 1.1, 0.06, { p: g, seg: 8 }); } k.box(1.9, 0.14, 0.12, M.oakD, 0, 2.48, 0, { p: g, r: 0.02 }); }
  { const g = k.group(3.9, 0, 5.6, 0); k.cyl(0.03, 0.03, 1.8, M.oakD, 0, 0.9, 0, { p: g, seg: 8 }); k.cyl(0.22, 0.25, 0.04, M.oakD, 0, 0.02, 0, { p: g, seg: 14 }); for (let i = 0; i < 4; i++) k.box(0.22, 0.03, 0.03, M.oakD, 0.1 * Math.cos(i * 1.57), 1.72, 0.1 * Math.sin(i * 1.57), { p: g, r: 0.005, rot: [0, -i * 1.57, -0.5] }); k.box(0.36, 0.7, 0.18, M.navy || M.blueD, 0.0, 1.35, 0.12, { p: g, r: 0.06 }); }
  lampsAt(T, root, k, M, [[-2.5, -1.8], [2.5, -1.8], [-2.5, 2.6], [2.5, 2.6]], HH, lamps, { drop: 1.3, r: 0.24 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_COURT));
  const marks = { judge: V(0, PY, -3.72), seat: 0.5, benchTop: BT + 0.04, benchZ: BZ, gavelAt: V(0.3, BT + 0.04, -3.25), dock: [V(1.35, DF, 2.55), V(2.3, DF, 2.55)], dockFront: DZ0, dockRail: DF + 1.16, bar: [V(-2.2, 0, -1.32), V(-3.6, 0, -1.32)], clerk: V(0.2, 0, CZ - 0.75), usher: V(3.65, 0, 2.6), deskTop: 0.82 };
  root.userData = { kind: 'court67', indoor: true, light, sunDir: V(-0.8, 0.55, 0.25).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#e0d0b8', marks };
  return root; }

// ================================================================= MAP ================================================
export const coastZ = (x) => 2.2 + 0.55 * Math.sin(0.33 * x + 0.4) + 0.28 * Math.sin(0.95 * x + 1.3);
const FORTX = 1.4;
export function mapSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'mapSet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(60);
  const XL = -16, XR = 16;
  // the sea: a painted chart blue with soft wave strokes; its texture drifts with t
  const seaT = K.paint(T, 512, 512, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f8fd8'); g.addColorStop(1, '#4fa2e6'); x.fillStyle = g; x.fillRect(0, 0, w, h); const rr = K.rng(3);
    for (let i = 0; i < 160; i++) { const u = rr() * w, v = rr() * h, l = 20 + rr() * 40; x.strokeStyle = `rgba(255,255,255,${0.12 + rr() * 0.16})`; x.lineWidth = 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 8, u + l, v); x.stroke(); } }, { strength: 0.3, rx: 6, ry: 6 });
  const seaM = new T.MeshStandardMaterial({ map: seaT.map, roughness: 0.5 }); const sea = k.mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), seaM, 0, 0, -6, { cast: false, ink: 'none' }); sea.userData.noCheck = true;
  // land: patchwork fields (extruded from the coast line inland), a sand strip, towns, woods, a lighthouse, a pier
  const fields = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(9), cols = ['#7cc046', '#8fd056', '#a8d84a', '#6ab040', '#c8d870', '#5ca83e']; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = cols[Math.floor(rr() * cols.length)]; x.fillRect(i * 64 + (rr() - 0.5) * 6, j * 64 + (rr() - 0.5) * 6, 66, 66); }
    x.strokeStyle = 'rgba(40,90,30,.6)'; x.lineWidth = 4; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 6, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64 - 6); x.stroke(); } hx.fillStyle = '#909090'; }, { strength: 0.6 });
  const landM = new T.MeshStandardMaterial({ map: fields.map, roughness: 0.9 }); fields.map.repeat.set(0.16, 0.16);
  const shape = (off) => { const s = new T.Shape(); s.moveTo(XL - 4, -20); for (let x = XL - 4; x <= XR + 4; x += 0.25) s.lineTo(x, -(coastZ(x) + off)); s.lineTo(XR + 4, -20); s.closePath(); return s; };
  const ex = (s, h, m, y) => { const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return k.mesh(g, m, 0, y, 0, { ink: 'box' }); };
  const sand = ex(shape(-0.18), 0.1, new T.MeshStandardMaterial({ color: '#f0dca0', roughness: 0.9 }), 0); sand.userData.noCheck = true;
  const land = ex(shape(0.12), 0.24, landM, 0); land.userData.noCheck = true;
  { const uv = land.geometry.attributes.uv; const p = land.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); uv.needsUpdate = true; }
  const houseM = [M.white, M.cream, M.wallC || M.white], roofs = [M.roofR, M.redD, M.greyD];
  const house = (x, z, s = 1, ry = 0) => { const g = k.group(x, 0.24, z, ry); k.box(0.34 * s, 0.24 * s, 0.26 * s, houseM[Math.floor(r() * 3)], 0, 0.12 * s, 0, { p: g, r: 0.01 }); const rf = new T.CylinderGeometry(0.2 * s, 0.2 * s, 0.36 * s, 3); rf.rotateZ(Math.PI / 2); rf.scale(1, 0.55, 0.85); k.mesh(rf, roofs[Math.floor(r() * 3)], 0, 0.3 * s, 0, { p: g }); };
  const tree = (x, z, s = 1) => { k.cyl(0.03 * s, 0.04 * s, 0.2 * s, M.bark, x, 0.34 * s, z, { seg: 6 }); k.sph(0.16 * s, [M.leaf1, M.leaf2, M.leaf3][Math.floor(r() * 3)], x, 0.24 + 0.32 * s, z, { seg: 7, seg2: 5 }); };
  for (let i = 0; i < 46; i++) { const x = -9 + r() * 18, z = coastZ(x) + 0.9 + r() * 4.5; if (Math.abs(x - FORTX) < 1.2 && z < coastZ(x) + 1.6) continue; if (r() < 0.55) house(x, z, 0.8 + r() * 0.5, r() * 0.6); else tree(x, z, 0.8 + r() * 0.6); }
  for (let i = 0; i < 12; i++) { const x = -3.2 + (i % 4) * 0.42, z = coastZ(-2.6) + 0.8 + Math.floor(i / 4) * 0.4; house(x, z, 1.1, 0); }
  { const lx = 4.6, lz = coastZ(4.6) + 0.35; k.cyl(0.09, 0.12, 0.7, M.white, lx, 0.59, lz, { seg: 14 }); k.cyl(0.125, 0.125, 0.1, M.red, lx, 0.5, lz, { seg: 14 }); k.cyl(0.11, 0.11, 0.1, M.red, lx, 0.8, lz, { seg: 14 }); k.sph(0.08, M.lamp, lx, 1.0, lz, { seg: 10 }); }
  { const px = -5.5, pz = coastZ(-5.5); k.box(0.18, 0.06, 1.4, M.plankD, px, 0.12, pz - 0.6, { r: 0.01 }); for (let i = 0; i < 5; i++) k.cyl(0.025, 0.025, 0.2, M.plankD, px + (i % 2 ? 0.07 : -0.07), 0.05, pz - 0.1 - i * 0.28, { seg: 6 }); }
  { const eng = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'ENGLAND', w / 2, h / 2, 170, '#ffffff', { stroke: '#2a5a2a', sw: 22 }); }); const p = plane(T, 6, 1.5, eng, { alpha: true }); p.rotation.x = -Math.PI / 2; p.position.set(-1.8, 0.27, coastZ(-1.8) + 2.6); root.add(p); }
  // boats dotted about the sea (tiny hulls), buoys
  for (let i = 0; i < 6; i++) { const x = -12 + r() * 24, z = coastZ(x) - 1.5 - r() * 12; if (Math.abs(x - FORTX) < 1.5) continue; const g = k.group(x, 0, z, r() * 3); k.box(0.36, 0.08, 0.12, M.white, 0, 0.04, 0, { p: g, r: 0.03 }); k.box(0.12, 0.1, 0.08, M.red, -0.04, 0.12, 0, { p: g, r: 0.02 }); }
  // the fort marker: two concrete legs, a deck, a tiny Sealand flag, a pulsing ring
  const F = V(FORTX, 0, coastZ(FORTX) - 7), fort = k.group(F.x, 0, F.z, 0.35); fort.userData.keep = true;
  for (const s of [-1, 1]) k.cyl(0.13, 0.15, 0.55, M.concrete, s * 0.24, 0.27, 0, { p: fort, seg: 16 }); k.box(0.86, 0.1, 0.46, M.rust, 0, 0.6, 0, { p: fort, r: 0.01 }); k.box(0.24, 0.16, 0.2, M.greyL, -0.18, 0.73, 0, { p: fort, r: 0.01 }); k.cyl(0.008, 0.008, 0.5, M.white, 0.28, 0.9, 0, { p: fort, seg: 6 });
  const flagT = canvasTex(T, 120, 80, (x, w, h) => { x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1e'; x.beginPath(); x.moveTo(w, 0); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.beginPath(); x.moveTo(0, h); x.lineTo(w, 0); x.stroke(); });
  { const fl = plane(T, 0.24, 0.16, flagT, { double: true }); fl.position.set(0.4, 1.06, 0); fort.add(fl); }
  const ring = k.mesh(new T.TorusGeometry(0.75, 0.05, 8, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23a', toneMapped: false, transparent: true, opacity: 1, depthWrite: false }), F.x, 0.05, F.z, { cast: false, ink: 'none', keep: true }); ring.userData.noCheck = true;
  // dashed limit lines (rebuilt each frame from d: a pure function of the arguments)
  const NDASH = 64, dash = (col) => { const g = new T.Group(); g.userData.keep = true; root.add(g); const m = new T.MeshStandardMaterial({ color: col, roughness: 0.5, emissive: col, emissiveIntensity: 0.25 }); for (let i = 0; i < NDASH; i++) { const b = new T.Mesh(new T.BoxGeometry(0.28, 0.07, 0.09), m); b.castShadow = false; b.userData.noCheck = true; b.userData.inkClass = 'hidden'; g.add(b); } return g; };
  const lineAt = (g, d, k01 = 1, y = 0.06) => { g.visible = d > 0.01 && k01 > 0; if (!g.visible) return; g.children.forEach((b, i) => { const x = XL + (i + 0.5) * (XR - XL) / NDASH, f = (i + 0.5) / NDASH; b.visible = f <= k01; const dz = (coastZ(x + 0.05) - coastZ(x - 0.05)) / 0.1; b.position.set(x, y, coastZ(x) - d); b.rotation.set(0, -Math.atan(dz), 0); }); };
  const L3 = dash('#ffffff'), L12 = dash('#ffd23a');
  // British-waters tint: a ribbon from the coast out to d
  const NB = 80, bandG = new T.BufferGeometry(), bp = new Float32Array((NB + 1) * 2 * 3), bi = []; for (let i = 0; i < NB; i++) { const a = i * 2; bi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } bandG.setIndex(bi); bandG.setAttribute('position', new T.BufferAttribute(bp, 3));
  const band = new T.Mesh(bandG, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false, side: T.DoubleSide })); band.userData.noCheck = true; band.userData.inkClass = 'hidden'; band.userData.keep = true; band.frustumCulled = false; root.add(band);
  const bandAt = (d, op) => { band.visible = d > 0.01 && op > 0.01; if (!band.visible) return; band.material.opacity = 0.32 * op; for (let i = 0; i <= NB; i++) { const x = XL + i * (XR - XL) / NB, z = coastZ(x); bp.set([x, 0.03, z - 0.05], i * 6); bp.set([x, 0.03, z - d], i * 6 + 3); } bandG.attributes.position.needsUpdate = true; bandG.computeBoundingSphere(); };
  // 3D arrows: the 7-mile measure (coast -> fort) and the UK LAW push
  const arrow = (col, wdt) => { const g = new T.Group(); g.userData.keep = true; root.add(g); const m = new T.MeshStandardMaterial({ color: col, roughness: 0.45, emissive: col, emissiveIntensity: 0.2 }); const sh_ = new T.Mesh(new T.BoxGeometry(wdt, 0.08, 1), m); sh_.position.z = -0.5; const hd = new T.Mesh(new T.ConeGeometry(wdt * 1.9, 0.6, 3), m); hd.rotation.set(-Math.PI / 2, 0, 0); hd.scale.set(1, 1, 0.25);
    const tail = new T.Mesh(new T.BoxGeometry(wdt * 3, 0.08, 0.08), m); g.add(sh_, hd, tail); [sh_, hd, tail].forEach(q => { q.userData.noCheck = true; q.userData.inkClass = 'hidden'; }); g.userData.set = (len) => { g.visible = len > 0.05; sh_.scale.z = Math.max(0.01, len - 0.5); sh_.position.z = -(len - 0.5) / 2; hd.position.z = -len + 0.3; }; return g; };
  const A7 = arrow('#ff3b30', 0.12), AL = arrow('#1f4ad8', 0.5);
  const lab = (text, o2 = {}) => { const s = labelSprite(T, text, { fill: o2.fill || '#ffffff', h: o2.h ?? 0.75, bg: o2.bg, stroke: o2.stroke }); root.add(s); s.userData.keep = true; return s; };
  const S3 = lab('3 MILES', { h: 0.72 }), S7 = lab('7 MILES', { fill: '#ffd23a', h: 0.8 }), S12 = lab('12 MILES', { fill: '#ffd23a', h: 0.8 }), SLAW = lab('UK LAW', { h: 0.6 }), SBW = lab('BRITISH WATERS', { h: 0.55, fill: '#e8f4ff' });
  const show = (s, k01, p) => { s.visible = k01 > 0.01; if (!s.visible) return; s.position.copy(p); s.scale.copy(s.userData.base).multiplyScalar(Math.max(0.001, k01)); };
  const set = (q = {}) => { const t = q.t ?? 0; seaT.map.offset.set(t * 0.01, t * 0.006);
    lineAt(L3, 3, q.k3 ?? 0); lineAt(L12, q.d12 ?? 0, q.d12 ? 1 : 0, 0.07); bandAt(q.d ?? 0, q.band ?? 0);
    const cx = FORTX; A7.position.set(cx - 0.0, 0.18, coastZ(cx) - 0.05); A7.userData.set((7 - 0.55) * clamp(q.arrow ?? 0)); A7.visible = (q.arrow ?? 0) > 0.02;
    const lx = 0.2, lawLen = 0.6 + (3 - 0.6) * clamp(q.law ?? 0) - 0.25 * Math.sin(Math.PI * clamp(q.bump ?? 0)); AL.position.set(lx, 0.15, coastZ(lx) - 0.05); AL.userData.set(lawLen); AL.visible = (q.law ?? 0) > 0.01;
    show(SLAW, (q.law ?? 0) > 0.01 ? 1 : 0, V(lx, 1.0, coastZ(lx) - lawLen - 0.9));
    show(S3, q.lab3 ?? 0, V(1.0, 0.7, coastZ(1.0) - 3.9)); show(S7, q.lab7 ?? 0, V(cx, 1.5, coastZ(cx) - 8.0)); show(S12, q.k12 ?? 0, V(1.0, 0.8, coastZ(1.0) - (q.d12 ?? 12) - 0.9));
    show(SBW, q.bw ?? 0, V(0.0, 0.5, coastZ(0.0) - 1.5));
    const p = q.pulse ?? 0; ring.visible = p > 0.01; ring.scale.setScalar(0.7 + 0.6 * ((t * 1.3) % 1)); ring.material.opacity = p * (1 - (t * 1.3) % 1); };
  set({});
  mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_MAP));
  root.userData = { kind: 'map', indoor: true, light, sunDir: V(-0.4, 0.85, 0.35).normalize(), lamps: [], fog: light.env.fog, noClouds: true, noSky: true, sky: '#0e2a4a', set, marks: { fort: F, coast: (x) => V(x, 0, coastZ(x)) } };
  return root; }

// ================================================================= GARDEN =============================================
export async function garden(T, A) { const M = mats(T), root = new T.Group(); root.name = 'garden60'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(61), skip = [];
  k.box(60, 0.1, 60, M.grass, 0, -0.05, 0, { r: 0, cast: false, uv: [3, 3] });
  // the fence between the gardens (z 0) and the side fences
  const FH = 1.25; for (let x = -9; x < 9; x += 1.8) { k.box(1.8, FH - 0.1, 0.04, M.fenceW, x + 0.9, (FH - 0.1) / 2 + 0.08, 0, { r: 0.004, uv: [1.8, 1.2] }); k.box(0.1, FH + 0.08, 0.1, M.plankD, x, (FH + 0.08) / 2, 0.05, { r: 0.01 }); k.box(1.8, 0.06, 0.08, M.plankD, x + 0.9, FH + 0.03, 0.0, { r: 0.01 }); k.box(1.8, 0.1, 0.06, M.plankD, x + 0.9, 0.05, 0.03, { r: 0.005 }); }
  for (const x of [-9, 9]) for (let z = -12; z < 12; z += 1.8) k.box(0.04, 1.6, 1.8, M.fenceW, x, 0.8, z + 0.9, { r: 0.004, uv: [1.8, 1.6] });
  // parents' side (+z): patio slabs, a picnic table, a gnome, flower beds, the house
  k.box(6, 0.04, 2.6, M.pave, -1, 0.02, 9.2, { r: 0, cast: false, uv: [1, 1] });
  for (let i = 0; i < 16; i++) { const x = -8.4 + i * 1.1, z = 0.55; k.box(1.05, 0.12, 0.7, M.soil, x, 0.06, z, { r: 0.02 }); for (let j = 0; j < 3; j++) { const c = [M.red, M.yellow, M.pink, M.purple, M.orange][Math.floor(r() * 5)]; k.sph(0.07 + r() * 0.04, c, x - 0.35 + j * 0.35 + (r() - 0.5) * 0.1, 0.25 + r() * 0.08, z + (r() - 0.5) * 0.3, { seg: 8 }); k.cyl(0.012, 0.012, 0.2, M.leafD, x - 0.35 + j * 0.35, 0.16, z, { seg: 5 }); } }
  for (const [x, z, s] of [[-7.5, 3.2, 1.1], [7.4, 4.5, 1.3], [-6.6, 6.6, 1.2]]) for (let i = 0; i < 3; i++) k.sph(0.5 * s, [M.leaf1, M.leaf2, M.leaf3][i], x + (i - 1) * 0.45 * s, 0.45 * s + (i === 1 ? 0.2 : 0), z, { seg: 8, seg2: 6 });
  const glb = async (n, x, z, ry = 0, o = {}) => { const m = A ? await A.loadModel(n, o).catch(() => null) : null; if (!m) return null; m.position.set(x, o.y || 0, z); m.rotation.y = ry; root.add(m); return m; };
  { const g = k.group(5.6, 0, 6.2, -0.4); k.box(1.8, 1.9, 1.4, M.fenceW, 0, 0.95, 0, { p: g, r: 0.01, uv: [1.8, 1.9] }); const rf = new T.CylinderGeometry(1.15, 1.15, 1.6, 3); rf.rotateZ(Math.PI / 2); rf.scale(1.1, 0.4, 1.0); k.mesh(rf, M.greyD, 0, 2.2, 0, { p: g }); k.box(0.7, 1.5, 0.04, M.plankD, 0.3, 0.75, 0.71, { p: g, r: 0.005 }); }
  // neighbour side (-z): the oak with the treehouse
  const TX = 0.4, TZ = -2.6, PT = 2.4;
  k.lathe([[0.55, 0], [0.42, 0.25], [0.34, 1.0], [0.32, 2.6], [0.27, 4.2], [0.2, 5.4], [0, 5.6]], M.bark, TX, 0, TZ, { seg: 16 });
  for (const [a, e, l] of [[0.6, 0.7, 2.4], [2.5, 0.6, 2.2], [4.2, 0.75, 2.0]]) { const dx = Math.cos(a), dz = Math.sin(a), y0 = 3.6; k.tube([[TX, y0, TZ], [TX + dx * l * 0.5, y0 + l * e * 0.5, TZ + dz * l * 0.5], [TX + dx * l, y0 + l * e, TZ + dz * l]], 0.14, M.bark, { segs: 10, radial: 8 }); }
  const blobs = [[0, 6.2, 0, 2.0], [-1.6, 5.6, 0.2, 1.5], [1.6, 5.7, -0.3, 1.6], [0.4, 5.2, -1.6, 1.5], [-0.9, 6.9, -0.8, 1.3], [1.1, 6.8, 0.6, 1.2], [-0.4, 5.1, 1.3, 1.1]];
  for (const [x, y, z, s] of blobs) { const m = k.mesh(new T.IcosahedronGeometry(s, 1), [M.leaf1, M.leaf2, M.leaf3][Math.floor(r() * 3)], TX + x, y, TZ + z, { ink: 'none' }); m.userData.noCheck = true; }
  // platform, railings, hut and ladder
  const PX0 = TX - 1.4, PX1 = TX + 1.4, PZ0 = TZ - 1.4, PZ1 = TZ + 1.25;
  k.box(PX1 - PX0, 0.12, PZ1 - PZ0, M.plank, (PX0 + PX1) / 2, PT - 0.06, (PZ0 + PZ1) / 2, { r: 0.01 }); for (let i = 0; i < 7; i++) k.box(0.02, 0.005, PZ1 - PZ0, M.plankD, PX0 + 0.2 + i * 0.4, PT + 0.003, (PZ0 + PZ1) / 2, { r: 0, ink: 'none', cast: false });
  for (const [x, z] of [[PX0 + 0.1, PZ0 + 0.1], [PX1 - 0.1, PZ0 + 0.1], [PX0 + 0.1, PZ1 - 0.1], [PX1 - 0.1, PZ1 - 0.1]]) k.box(0.14, PT, 0.14, M.plankD, x, PT / 2, z, { r: 0.01 });
  k.box(0.12, PT * 0.9, 0.12, M.plankD, PX0 + 0.4, PT * 0.45, PZ1 - 0.6, { r: 0.01, rot: [0, 0, 0.5] });
  for (const z of [PZ1 - 0.06]) { for (const x of [PX0 + 0.06, PX1 - 0.06]) k.box(0.08, 0.75, 0.08, M.plankD, x, PT + 0.37, z, { r: 0.01 }); }
  for (const x of [PX0 + 0.06, PX1 - 0.06]) { k.box(0.08, 0.75, 0.08, M.plankD, x, PT + 0.37, (PZ0 + PZ1) / 2, { r: 0.01 }); k.box(0.06, 0.06, PZ1 - PZ0, M.plank, x, PT + 0.72, (PZ0 + PZ1) / 2, { r: 0.01 }); k.box(0.05, 0.05, PZ1 - PZ0, M.plank, x, PT + 0.42, (PZ0 + PZ1) / 2, { r: 0.01 }); }
  const HZ = TZ - 0.85; { const g = k.group(TX + 0.15, PT, HZ, 0); k.box(2.0, 1.4, 0.06, M.fenceW, 0, 0.7, 0.48, { p: g, r: 0.005, uv: [1.6, 1.4] }); for (const s of [-1, 1]) k.box(0.06, 1.4, 1.0, M.fenceW, s * 0.97, 0.7, 0, { p: g, r: 0.005, uv: [1.6, 1.4] }); k.box(2.0, 1.4, 0.06, M.fenceW, 0, 0.7, -0.48, { p: g, r: 0.005, uv: [1.6, 1.4] });
    const rf = new T.CylinderGeometry(0.8, 0.8, 2.3, 3); rf.rotateZ(Math.PI / 2); rf.scale(1, 0.55, 0.85); k.mesh(rf, M.roofR, 0, 1.75, 0, { p: g }); k.box(0.5, 0.42, 0.04, M.sky, -0.5, 0.85, 0.51, { p: g, r: 0, ink: 'none', cast: false }); k.box(0.62, 0.06, 0.08, M.white, -0.5, 0.6, 0.52, { p: g, r: 0.005 }); k.box(0.06, 0.5, 0.06, M.white, -0.5, 0.85, 0.53, { p: g, r: 0.005 });
    k.box(0.5, 0.95, 0.05, M.plankD, 0.45, 0.48, 0.52, { p: g, r: 0.005 });
    const flagT = canvasTex(T, 120, 80, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); stencil(x, 'KEEP', w / 2, h / 2, 34, '#d8261c'); }); k.cyl(0.015, 0.015, 0.9, M.white, 0.85, 2.15, 0, { p: g, seg: 6 }); const fl = plane(T, 0.36, 0.24, flagT, { double: true }); fl.position.set(1.04, 2.45, 0); g.add(fl); }
  for (let i = 0; i < 7; i++) k.box(0.42, 0.06, 0.08, M.plank, TX, 0.3 + i * 0.32, TZ + 0.5, { r: 0.01 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  // models after the merge (mergeStatic would flatten their materials)
  await glb('picnic_table', -3.4, 4.6, 0.3); await glb('townhouse_red', -1, 15, Math.PI, {}); await glb('townhouse_slate', 9.5, 15, Math.PI, {}); await glb('townhouse_slate', -12, -17, 0, {}); await glb('townhouse_red', 0.5, -18, 0, {});
  root.userData = { kind: 'garden', baked: false, fog: ['#cfe2f6', 60, 400], marks: { kid: V(TX + 0.75, PT, TZ + 0.98), post: V(PX1 - 0.1, PT, PZ1 - 0.1), mum: V(-0.15, 0, 0.75), dad: V(0.75, 0, 0.8), tree: V(TX, 0, TZ), fenceTop: FH, plat: PT, hutFront: V(TX + 0.15, PT, HZ + 0.52) }, skipTone: skip };
  return root; }

// ================================================================= MODERN ROOM ========================================
export async function room60(T, A) { const M = mats(T), root = new T.Group(); root.name = 'room60'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(62);
  const X0 = -4.4, X1 = 4.4, Z0 = -3.4, Z1 = 7, HH = 3.0;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.parq, M.wallM, { fuv: [1.4, 1.4] });
  k.box(4.2, 2.6, 0.1, M.sage, -1.6, 1.3, Z0 + 0.1, { r: 0, cast: false, cls: 'silhouette' });
  // a big window on the right of the back wall onto a city, with a soft sky
  { const city = canvasTex(T, 512, 400, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8ec8ff'); g.addColorStop(1, '#e8f4ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); const rr = K.rng(4); for (let i = 0; i < 18; i++) { const bw = 20 + rr() * 40, bh = 80 + rr() * 220, bx = rr() * w; x.fillStyle = sh('#9ab0c8', 0.8 + rr() * 0.3); x.fillRect(bx, h - bh, bw, bh); x.fillStyle = 'rgba(255,255,255,.5)'; for (let j = h - bh + 8; j < h; j += 16) for (let u = bx + 4; u < bx + bw - 6; u += 10) x.fillRect(u, j, 5, 8); } });
    const p = plane(T, 3.0, 2.0, city, { emis: 0.85 }); p.position.set(2.4, 1.55, Z0 + 0.12); root.add(p); k.box(3.12, 0.08, 0.1, M.black, 2.4, 2.58, Z0 + 0.14, { r: 0.005 }); k.box(3.12, 0.08, 0.1, M.black, 2.4, 0.52, Z0 + 0.14, { r: 0.005 }); for (const x of [0.9, 2.4, 3.9]) k.box(0.06, 2.1, 0.1, M.black, x, 1.55, Z0 + 0.14, { r: 0.005 }); }
  // shelves with books and plants on the sage wall, a framed print
  for (const y of [1.3, 1.85]) { k.box(1.8, 0.05, 0.26, M.oak, -2.3, y, Z0 + 0.25, { r: 0.008 }); for (let i = 0; i < 9; i++) { const c = [M.red, M.blue, M.yellow, M.teal, M.white, M.orange][Math.floor(r() * 6)], hgt = 0.18 + r() * 0.1; k.box(0.05, hgt, 0.18, c, -3.0 + i * 0.07, y + 0.025 + hgt / 2, Z0 + 0.25, { r: 0.004 }); }
    k.cyl(0.07, 0.06, 0.12, M.white, -1.75, y + 0.085, Z0 + 0.25, { seg: 12 }); for (let i = 0; i < 4; i++) k.sph(0.07, M.leaf2, -1.75 + (i - 1.5) * 0.04, y + 0.2 + (i % 2) * 0.04, Z0 + 0.25, { seg: 7 }); }
  { const art = canvasTex(T, 300, 400, (x, w, h) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff7a4a'; x.beginPath(); x.arc(110, 150, 70, 0, TAU); x.fill(); x.fillStyle = '#2ab0a8'; x.fillRect(150, 200, 110, 150); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(40, 360); x.lineTo(140, 230); x.lineTo(200, 360); x.fill(); });
    k.box(0.8, 1.04, 0.04, M.black, -0.6, 1.75, Z0 + 0.18, { r: 0.005 }); const p = plane(T, 0.72, 0.96, art); p.position.set(-0.6, 1.75, Z0 + 0.21); root.add(p); }
  // the kitchen island: white quartz top, oak base, stools on the camera side
  k.box(2.2, 0.86, 0.8, M.oak, 0, 0.43, 0, { r: 0.015 }); k.box(2.32, 0.06, 0.92, M.quartz, 0, 0.89, 0, { r: 0.012 }); for (const x of [-0.7, 0.7]) { const g = k.group(x, 0, 0.85, 0); k.cyl(0.2, 0.2, 0.05, M.black, 0, 0.72, 0, { p: g, seg: 16 }); k.cyl(0.025, 0.025, 0.7, M.steel, 0, 0.36, 0, { p: g, seg: 8 }); k.cyl(0.2, 0.22, 0.02, M.steel, 0, 0.01, 0, { p: g, seg: 16 }); }
  { const b = k.group(0.7, 0.92, -0.05, 0); k.cyl(0.14, 0.12, 0.08, M.white, 0, 0.04, 0, { p: b, seg: 16 }); for (let i = 0; i < 4; i++) k.sph(0.05, [M.red, M.orange, M.yellow, M.green][i], (i - 1.5) * 0.05, 0.1, (i % 2) * 0.04 - 0.02, { p: b, seg: 8 }); }
  // back counter with a sink and a kettle, a fridge, a sofa and plants
  k.box(3.6, 0.9, 0.6, M.white, -2.4, 0.45, Z0 + 0.5 + 0.5, { r: 0.01 }); k.box(3.7, 0.04, 0.64, M.quartz, -2.4, 0.92, Z0 + 1.0, { r: 0.008 }); k.box(0.8, 2.0, 0.7, M.steel, 3.9, 1.0, Z0 + 1.0, { r: 0.03 });
  { const g = k.group(-3.0, 0.94, Z0 + 1.0, 0); k.cyl(0.08, 0.09, 0.2, M.red, 0, 0.1, 0, { p: g, seg: 14 }); k.box(0.03, 0.12, 0.06, M.black, 0.1, 0.12, 0, { p: g, r: 0.01 }); }
  const glb = async (n, x, z, ry = 0, o = {}) => { const m = A ? await A.loadModel(n, o).catch(() => null) : null; if (!m) return null; m.position.set(x, o.y || 0, z); m.rotation.y = ry; root.add(m); return m; };
  lampsAt(T, root, k, M, [[-0.6, 0], [0.6, 0]], HH, lamps, { drop: 0.9, r: 0.14, k: 3 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  await glb('sofa', -2.8, 3.4, Math.PI / 2 * 0.0 + Math.PI);
  // laptop (screen faces the buyer, -z) and the printer: kept out of the merge, driven by set()
  const LP = new T.Group(); LP.name = 'laptop'; root.add(LP); LP.position.set(-0.3, 0.92, 0.05); LP.rotation.y = Math.PI + 0.35;
  { const kk = makeKit(T, LP); kk.box(0.34, 0.016, 0.24, M.greyL, 0, 0.008, 0, { r: 0.006 }); kk.box(0.3, 0.003, 0.11, M.greyD, 0, 0.017, -0.04, { r: 0, ink: 'none' }); const lid = new T.Group(); lid.position.set(0, 0.016, -0.12); lid.rotation.x = -0.28; LP.add(lid); kk.box(0.34, 0.23, 0.01, M.greyL, 0, 0.115, 0, { p: lid, r: 0.005 }); LP.userData.lid = lid; }
  const scr = canvasTex(T, 512, 340, () => {}); const SCR = plane(T, 0.31, 0.205, scr, { emis: 0.9 }); SCR.position.set(0, 0.115, 0.006); LP.userData.lid.add(SCR); SCR.rotation.y = 0;
  const PR = new T.Group(); PR.name = 'printer'; root.add(PR); PR.position.set(0.55, 0.92, 0.1); PR.rotation.y = -0.15;
  { const kk = makeKit(T, PR); kk.box(0.42, 0.18, 0.32, M.white, 0, 0.09, 0, { r: 0.02 }); kk.box(0.36, 0.02, 0.1, M.greyD, 0, 0.17, -0.1, { r: 0.005 }); kk.box(0.3, 0.01, 0.12, M.greyL, 0, 0.05, 0.2, { r: 0.004 }); kk.sph(0.012, M.green, 0.17, 0.15, 0.161, { seg: 6 }); }
  const drawScreen = (page, cur) => { const x = scr.userData.ctx, w = 512, h = 340; x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8ecf2'; x.fillRect(0, 0, w, 34); for (const [i, c] of [['#ff5f57', 0], ['#febc2e', 1], ['#28c840', 2]]) { x.fillStyle = i; x.beginPath(); x.arc(18 + c * 18, 17, 6, 0, TAU); x.fill(); }
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(80, 8, 340, 18, 9); x.fill(); x.fillStyle = '#8a92a0'; x.font = FONT(12, 600); x.textAlign = 'left'; x.fillText('sealand titles', 92, 21);
    if (page < 2) { x.fillStyle = '#1a2a4a'; x.font = FONT(30); x.textAlign = 'center'; x.fillText('BECOME A LORD', w / 2, 80); x.fillStyle = '#d8261c'; x.fillRect(w / 2 - 50, 98, 100, 60); x.fillStyle = '#1a1a1e'; x.beginPath(); x.moveTo(w / 2 + 50, 98); x.lineTo(w / 2 + 50, 158); x.lineTo(w / 2 - 50, 158); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2 - 50, 158); x.lineTo(w / 2 + 50, 98); x.stroke();
      const pr = page === 1; x.fillStyle = pr ? '#1a8a3a' : '#22b14c'; x.beginPath(); x.roundRect(w / 2 - 90, 196 + (pr ? 4 : 0), 180, 62, 16); x.fill(); x.fillStyle = '#ffffff'; x.font = FONT(36); x.fillText('BUY', w / 2, 240 + (pr ? 4 : 0));
      const cx = lerp(380, w / 2 + 20, cur), cy = lerp(300, 230, cur); x.fillStyle = '#111'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 22, cy + 18); x.lineTo(cx + 9, cy + 19); x.lineTo(cx + 3, cy + 31); x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); }
    else { x.fillStyle = '#22b14c'; x.beginPath(); x.arc(w / 2, 130, 50, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(w / 2 - 24, 132); x.lineTo(w / 2 - 6, 150); x.lineTo(w / 2 + 26, 110); x.stroke(); x.fillStyle = '#1a2a4a'; x.font = FONT(30); x.textAlign = 'center'; x.fillText('WELCOME, MY LORD', w / 2, 240); }
    scr.needsUpdate = true; };
  let last = ''; const set = (q = {}) => { const page = q.page ?? 0, cur = +(clamp(q.cursor ?? 0)).toFixed(2), key = page + ':' + cur; if (key !== last) { last = key; drawScreen(page, cur); } };
  set({});
  const light = JSON.parse(JSON.stringify(L_ROOM));
  root.userData = { kind: 'room60', indoor: true, light, sunDir: V(0.5, 0.7, 0.5).normalize(), lamps, fog: light.env.fog, noClouds: true, noSky: true, sky: '#eef0f0', set, laptop: LP, printer: PR,
    marks: { buyer: V(-0.1, 0, -0.62), top: 0.92, laptop: LP.position.clone(), printer: PR.position.clone(), slot: PR.localToWorld(V(0, 0.06, 0.2)) } };
  return root; }

// ================================================================= STAND-IN FORT ======================================
export function fortStandIn(T) { const M = mats(T), root = new T.Group(); root.name = 'fortStandIn'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const sea = K.makeSea(T, { size: 1200 }); sea.userData.noCheck = true; sea.name = 'water'; root.add(sea);
  for (const s of [-1, 1]) k.cyl(3.0, 3.2, 22, M.concrete, s * 5.5, 7, 0, { seg: 28 }); const DY = 18; k.box(24, 1.2, 14, M.concreteD, 0, DY - 0.6, 0, { r: 0.05 });
  for (let i = 0; i < 12; i++) k.box(0.1, 1.0, 0.1, M.rust, -11.5 + i * 2.1, DY + 0.5, 6.9, { r: 0.01 }); k.box(24, 0.08, 0.08, M.rust, 0, DY + 1.0, 6.9, { r: 0.01 });
  k.box(6, 3, 5, M.greyL, -7, DY + 1.5, -3.5, { r: 0.05 }); k.cyl(0.15, 0.15, 10, M.white, 8, DY + 5, -4, { seg: 8 });
  root.userData = { kind: 'fortStandIn', marks: { deck: V(0, DY, 2), flag: V(3.2, DY, 1.5), helipad: V(-2.0, DY, 1.0), deckY: DY }, fog: ['#c8dcf0', 120, 1400], update: (t) => { sea.userData.U.uT.value = t; } };
  return root; }

// ================================================================= PROPS ==============================================
export function helipad(T) { const g = new T.Group(); g.name = 'helipad'; const tx = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#3a4a3e'; x.beginPath(); x.arc(w / 2, h / 2, 250, 0, TAU); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 18; x.beginPath(); x.arc(w / 2, h / 2, 225, 0, TAU); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(150, 130, 50, 250); x.fillRect(312, 130, 50, 250); x.fillRect(150, 230, 212, 50); });
  const p = plane(T, 6, 6, tx, { alpha: true }); p.rotation.x = -Math.PI / 2; p.position.y = 0.02; g.add(p); return noCheck(g); }
export function certificate(T) { const g = new T.Group(); g.name = 'certificate'; const tx = canvasTex(T, 600, 420, (x, w, h) => { x.fillStyle = '#fbf4e0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c89a3a'; x.lineWidth = 16; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 4; x.strokeRect(34, 34, w - 68, h - 68);
    stencil(x, 'LORD OF', w / 2, 120, 64, '#1a2a4a', { font: SERIF(64, 800) }); stencil(x, 'SEALAND', w / 2, 200, 86, '#b8262c', { font: SERIF(86, 800) }); x.fillStyle = '#6a6a6a'; for (let i = 0; i < 3; i++) x.fillRect(150, 255 + i * 22, 300, 6);
    x.fillStyle = '#d8261c'; x.beginPath(); x.arc(470, 330, 42, 0, TAU); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(470, 330, 30, 0, TAU); x.fill(); });
  const m = new T.Mesh(new T.BoxGeometry(0.3, 0.21, 0.002), [0, 1, 2, 3].map(() => new T.MeshStandardMaterial({ color: '#fbf4e0', roughness: 0.8 })).concat([new T.MeshStandardMaterial({ map: tx, roughness: 0.8 }), new T.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.8 })]));
  m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m); return noCheck(g); }
export function crown(T, R = 0.245) { const g = new T.Group(); g.name = 'paperCrown'; const N = 7, pts = [], top = [];
  const geo = new T.CylinderGeometry(R * 1.0, R * 1.0, R * 0.55, N * 4, 1, true), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { const a = Math.atan2(p.getZ(i), p.getX(i)), ph = ((a / TAU * N) % 1 + 1) % 1, tooth = 1 - Math.abs(ph - 0.5) * 2; p.setY(i, R * 0.275 + R * 0.45 * tooth); } } p.needsUpdate = true; geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#ffc83a', roughness: 0.4, metalness: 0.35, side: T.DoubleSide, emissive: '#5a3a00', emissiveIntensity: 0.25 })); m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m);
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * TAU, b = new T.Mesh(new T.SphereGeometry(R * 0.07, 8, 6), new T.MeshStandardMaterial({ color: ['#d8261c', '#2a6ad8', '#22b14c'][i % 3], roughness: 0.3 })); b.position.set(Math.cos(a) * R * 1.01, 0, Math.sin(a) * R * 1.01); g.add(b); }
  g.scale.set(1, 1, 0.62); return noCheck(g); }
export function hammer(T) { const M = mats(T), g = new T.Group(); g.name = 'hammer'; const k = makeKit(T, g); k.box(0.03, 0.3, 0.03, M.oak, 0, 0.0, 0, { r: 0.008 }); k.box(0.12, 0.04, 0.04, M.steel, 0.02, 0.15, 0, { r: 0.008 }); return noCheck(g); }
export function file(T) { const M = mats(T), g = new T.Group(); g.name = 'courtFile'; const k = makeKit(T, g); k.box(0.34, 0.012, 0.24, M.manila, 0, 0, 0, { r: 0.003 }); const pages = []; for (let i = 0; i < 4; i++) { const p = k.box(0.3, 0.003, 0.21, M.paper, 0, 0.01, 0, { r: 0, ink: 'none' }); pages.push(p); }
  const tx = canvasTex(T, 256, 180, (x, w, h) => { x.fillStyle = '#e8c884'; x.fillRect(0, 0, w, h); stencil(x, 'R. v. BATES', w / 2, h / 2, 34, '#5a2a1a', { font: SERIF(34, 800) }); }); const lb = plane(T, 0.3, 0.21, tx); lb.rotation.x = -Math.PI / 2; lb.position.y = 0.0075; g.add(lb);
  g.userData.fan = (k01, t = 0) => { pages.forEach((p, i) => { const a = k01 * (0.4 + i * 0.35) * (1 + 0.15 * Math.sin(t * 9 + i)); p.position.set(0.02 * i * k01, 0.01 + 0.01 * i, 0); p.rotation.set(0, 0.25 * i * k01, a * 0.6); }); }; g.userData.fan(0); return noCheck(g); }
export function sign(T, text = 'MY RULES') { const M = mats(T), g = new T.Group(); g.name = 'mySign'; const k = makeKit(T, g);
  const tex = canvasTex(T, 512, 300, (x, w, h) => { x.fillStyle = '#fff6d0'; x.beginPath(); x.roundRect(8, 8, w - 16, h - 16, 26); x.fill(); x.strokeStyle = INKC; x.lineWidth = 14; x.stroke(); stencil(x, text, w / 2, h * 0.54, 150, '#d8261c', { max: w * 0.86, stroke: INKC, sw: 10 }); });
  const card = new T.Mesh(new T.BoxGeometry(0.72, 0.42, 0.015), [M.white, M.white, M.white, M.white, new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }), M.plank]); card.castShadow = true; card.userData.inkClass = 'hidden'; g.add(card); return noCheck(g); }
// a browser card that floats beside the laptop (motion-graphic insert): the shop page, the BUY press, the cursor
export function shopCard(T) { const g = new T.Group(); g.name = 'shopCard'; const tex = canvasTex(T, 640, 460, () => {}), x = tex.userData.ctx;
  const m = new T.Mesh(new T.PlaneGeometry(1, 460 / 640), new T.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, depthWrite: false })); m.userData.inkClass = 'hidden'; m.renderOrder = 7; g.add(m);
  let last = ''; g.userData.set = (q = {}) => { const page = q.page ?? 0, cur = +(clamp(q.cursor ?? 0)).toFixed(2), key = page + ':' + cur; if (key === last) return; last = key; const w = 640, h = 460;
    x.clearRect(0, 0, w, h); x.fillStyle = '#17121c'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 30); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(14, 14, w - 28, h - 28, 22); x.fill();
    x.fillStyle = '#e8ecf2'; x.beginPath(); x.roundRect(14, 14, w - 28, 50, [22, 22, 0, 0]); x.fill(); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(44 + i * 26, 39, 9, 0, TAU); x.fill(); });
    if (page < 2) { stencil(x, 'BE A LORD OR LADY', w / 2, 110, 44, '#1a2a4a'); stencil(x, 'of SEALAND', w / 2, 160, 40, '#b8262c'); const pr = page === 1, bs = pr ? 0.94 : 1; x.save(); x.translate(w / 2, 300); x.scale(bs, bs); x.fillStyle = pr ? '#178a3a' : '#22b14c'; x.beginPath(); x.roundRect(-140, -50, 280, 100, 24); x.fill(); x.strokeStyle = INKC; x.lineWidth = 8; x.stroke(); stencil(x, 'BUY', 0, 4, 64, '#ffffff'); x.restore();
      const cx = lerp(560, w / 2 + 40, cur), cy = lerp(430, 318, cur); x.fillStyle = '#111'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 36, cy + 30); x.lineTo(cx + 15, cy + 31); x.lineTo(cx + 5, cy + 50); x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); }
    else { x.fillStyle = '#22b14c'; x.beginPath(); x.arc(w / 2, 200, 80, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 22; x.beginPath(); x.moveTo(w / 2 - 38, 204); x.lineTo(w / 2 - 8, 232); x.lineTo(w / 2 + 42, 168); x.stroke(); stencil(x, 'TITLE BOUGHT!', w / 2, 360, 54, '#1a2a4a'); }
    tex.needsUpdate = true; }; g.userData.set({}); return noCheck(g); }
