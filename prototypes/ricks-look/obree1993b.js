// Second-half sets and props for ep 058 "the washing-machine bike" (beats 7-14, agent B). Same kit as wimbledon2010b.js: painted
// canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js
// wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments. No real logos, crests or brands anywhere: the
// championship is plain words and colour blocks, the museum has an invented sign, the champion's jersey is plain gold.
//
//   import * as OB from '../../prototypes/ricks-look/obree1993b.js';
// ---- SETS (Groups for X.addSet) ----
//   OB.hall(T)  INDOOR: a championship velodrome infield. A banked wooden straight runs along x behind the infield (bottom edge
//     z -7, top z -12.4 at y 3.2: lines blue apron, black, red, blue), a barrier and steep stands of crowd cards behind it, roof trusses
//     and lamp rows. On the infield: the officials' table (marks.table: top centre, top y 0.76; three chairs marks.seats[i] {p, yaw}
//     behind it facing +z), a big countdown board (OB.countdown, marks.clock, faces +z), a podium (marks.podium: centre step top
//     {p} 0.62 high, faces +z), the hero's waiting spot by the apron (marks.wait). userData.crowd(q) / update(t, s) as courtB.
//   OB.tent(T)  INDOOR: a baking-contest marquee: grass floor, white canvas walls, peaked roof, bunting, pastel workbenches with
//     mixers and bowls. marks.bench (the contestant's bench top centre, top y 0.92, faces +z), marks.judges (judges' table top
//     centre, y 0.76) and marks.jseats [{p, yaw}] (two judges behind it, facing -z toward the bench).
//   OB.museum(T)  INDOOR: a museum gallery in Edinburgh: oak floor, blue-grey walls, a skylight, paintings, display cases, a
//     window onto a castle on a rock, a white plinth (marks.plinth: top centre, top y 0.55, long axis x) and an invented sign. marks.visitors [{p, yaw}] in front of the rope, marks.hero beside the plinth.
// ---- PROPS ----
//   OB.stamp(T) a rubber stamp: origin at the centre of the rubber face (face -y), handle up.
//   OB.photo(T, kind 'tuck'|'superman') a glossy print of a rider; set({ k }) the BANNED imprint (0..1, pops on). Lies flat, top +y.
//   OB.ruleBook(T, o) a closed blue rule book (RULES on the cover, +z face). OB.openBook(T) an open rule book lying flat,
//     the right-hand page headed HOW TO SIT and left blank; set({ open 0..1 }) opens the cover.
//   OB.note(T) a folded note: TUCK POSITION BANNED. Held upright, text on +z.
//   OB.countdown(T) a big digital board on legs: set({ s }) shows seconds left as M:SS under RACE STARTS IN.
//   OB.toaster(T) a chrome two-slot toaster; set({ pop 0..1, banned 0..1 }) lever up, a red BANNED imprint on its +z side.
//   OB.toastCake(T) a slim two-layer sponge with pink icing and cherries (origin at its bottom centre, thin axis z).
//   OB.trophy(T) a gold cup (origin at its foot). OB.medal(T) a gold medal on a ribbon loop.
//   OB.standInBike(T) a plain narrow home-made bike (solid wheels, no top tube) for pages without agent A's homeBike.
//   OB.label(T, text, o) / OB.pop(T, text, o) ink label sprites (pop: depthTest off, for lens-locked words).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { crowd50 } from './court1950b.js';
export const label = labelSprite;
export function pop(T, text, o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffffff', h: o.h ?? 0.5, strokeW: o.sw ?? 36 }); s.material.depthTest = false; s.material.alphaTest = 0.5; s.renderOrder = 9; s.userData.noCheck = s.userData.noFit = true; return s; }

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const SERIF = (s, w = 800) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const HAND = (s) => `700 ${s}px 'Comic Sans MS', 'Segoe Print', Poppins, sans-serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const screenMat = (T, tex) => new T.MeshBasicMaterial({ map: tex, toneMapped: false });

// ---------------------------------------------------------------- textures ----------------------------------------
function plasterTex(T, base, seed = 12) { return cache(T, 'plasO' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.95), sh(base, 1.04)], 0.1, 0.2, 10, 50); }, { strength: 0.5 })); }
function woodTex(T, base, seed) { return cache(T, 'woodO' + base, () => K.paint(T, 512, 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.2 })); }
function floorBoards(T, base, seed = 3) { return cache(T, 'fbO' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { const c = sh(base, 0.9 + r() * 0.2); x.fillStyle = c; x.fillRect(0, i * 64, w, 64); for (let k = 0; k < 10; k++) { x.strokeStyle = `rgba(70,40,15,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = i * 64 + r() * 64; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 3, w * 0.6, s - 3, w, s); x.stroke(); }
    x.fillStyle = 'rgba(40,20,8,.35)'; x.fillRect(0, i * 64, w, 2); hx.fillStyle = '#505050'; hx.fillRect(0, i * 64, w, 3); const cut = r() * w; x.fillRect(cut, i * 64, 2, 64); hx.fillRect(cut, i * 64, 3, 64); } }, { strength: 1.0 })); }
function infieldTex(T) { return cache(T, 'infO', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9), base = '#6f8fb8'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(base, 0.94), sh(base, 1.05)], 0.08, 0.14, 10, 60); for (let i = 0; i < 1800; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.4 })); }
function grassTex(T) { return cache(T, 'grassO', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4), g0 = '#5aae48'; x.fillStyle = g0; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(g0, 0.88), sh(g0, 1.08)], 0.06, 0.14, 10, 50);
  for (let i = 0; i < 7000; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.22)' : 'rgba(30,90,30,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 3, v - 4 - r() * 4); x.stroke(); } }, { strength: 0.9 })); }
function canvasClothTex(T) { return cache(T, 'clothO', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(21), base = '#e8e0d0'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, [sh(base, 0.95), sh(base, 1.02)], 0.06, 0.12, 20, 60); x.fillStyle = 'rgba(120,110,90,.12)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, 0, 3, h); hx.fillStyle = '#9a9a9a'; for (let i = 0; i < 8; i++) hx.fillRect(i * 64, 0, 4, h); }, { strength: 0.7 })); }
// the banked track: 8 m of planks along u, the slope from the bottom (v 0) to the top (v 1 = 6.4 m); lines measured from the bottom
function trackTex(T) { return cache(T, 'trackO', () => K.paint(T, 2048, 1024, (x, hx, w, h) => { const r = K.rng(17), V = (m) => h - (m / 6.4) * h;
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 64; i++) { const y0 = V((i + 1) * 0.1), y1 = V(i * 0.1); x.fillStyle = sh('#d9a866', 0.92 + r() * 0.14); x.fillRect(0, y0, w, y1 - y0); x.fillStyle = 'rgba(80,45,15,.25)'; x.fillRect(0, y0, w, 2); hx.fillStyle = '#606060'; hx.fillRect(0, y0, w, 2);
    for (let k = 0; k < 4; k++) { const c = r() * w; x.fillStyle = 'rgba(80,45,15,.3)'; x.fillRect(c, y0, 2, y1 - y0); } }
  for (let k = 0; k < 160; k++) { x.strokeStyle = `rgba(110,60,20,${0.04 + r() * 0.06})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.lineTo(w, s + (r() - 0.5) * 4); x.stroke(); }
  x.fillStyle = '#4f8ad8'; x.fillRect(0, V(0.9), w, V(0) - V(0.9));   // the blue apron
  const line = (m, c, th) => { x.fillStyle = c; x.fillRect(0, V(m) - th / 2, w, th); };
  line(1.15, '#17121c', 10); line(1.95, '#e0322a', 10); line(4.2, '#2a5ad8', 10);
  for (let i = 0; i < 8; i++) { x.fillStyle = '#ffffff'; x.fillRect(i * 256 + 120, V(0.05), 8, V(0) - V(0.05) - 0); } }, { strength: 0.8 })); }

function mats(T) { return cache(T, 'matsO', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    track: X(trackTex(T), { roughness: 0.55 }), infield: X(infieldTex(T), { roughness: 0.8 }), grass: X(grassTex(T), { roughness: 0.95 }), cloth: X(canvasClothTex(T), { roughness: 0.9, side: T.DoubleSide }),
    oak: X(woodTex(T, '#a8703a', 7), { roughness: 0.5 }), oakD: X(woodTex(T, '#6e4020', 9), { roughness: 0.55 }), floorO: X(floorBoards(T, '#b07a44'), { roughness: 0.45 }),
    wallM: X(plasterTex(T, '#5e7896'), { roughness: 0.9 }), wallW: X(plasterTex(T, '#f1ece2'), { roughness: 0.9 }), wallD: X(plasterTex(T, '#2c3446'), { roughness: 0.9 }),
    conc: S({ color: '#8a8e98', roughness: 0.85 }), concD: S({ color: '#5e626e', roughness: 0.85 }),
    white: S({ color: '#f8f6f0', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.4 }), steel: S({ color: '#b8c2d0', roughness: 0.22, metalness: 0.75 }), chrome: S({ color: '#e4e8ee', roughness: 0.12, metalness: 0.9 }),
    brass: S({ color: '#d8a83a', roughness: 0.3, metalness: 0.7 }), gold: S({ color: '#ffc21c', roughness: 0.25, metalness: 0.75 }), silver: S({ color: '#c8ccd4', roughness: 0.25, metalness: 0.7 }), bronze: S({ color: '#b87a3a', roughness: 0.3, metalness: 0.7 }),
    red: S({ color: '#e0322a', roughness: 0.45 }), redD: S({ color: '#8a1e1e', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), blue: S({ color: '#1f5ad8', roughness: 0.42 }), navy: S({ color: '#1a2450', roughness: 0.5 }), teal: S({ color: '#2ab0a8', roughness: 0.45 }),
    orange: S({ color: '#ff7a1a', roughness: 0.45 }), green: S({ color: '#2a8a4a', roughness: 0.5 }), purple: S({ color: '#6a3a9a', roughness: 0.5 }), grey: S({ color: '#8a929e', roughness: 0.6 }), greyL: S({ color: '#c8ccd4', roughness: 0.55 }), greyD: S({ color: '#3a3f4a', roughness: 0.5 }),
    pastelB: S({ color: '#8fc8e8', roughness: 0.5 }), pastelP: S({ color: '#f4a8c0', roughness: 0.5 }), pastelM: S({ color: '#a8e0c0', roughness: 0.5 }), pastelY: S({ color: '#ffe08a', roughness: 0.5 }), cream: S({ color: '#f4ead2', roughness: 0.6 }),
    sponge: S({ color: '#f0c070', roughness: 0.85 }), icing: S({ color: '#ff9ec0', roughness: 0.35 }), cherry: S({ color: '#d0102a', roughness: 0.25 }), jam: S({ color: '#c0182a', roughness: 0.4 }), cream2: S({ color: '#fff8ec', roughness: 0.5 }),
    rubber: S({ color: '#c81e28', roughness: 0.7 }), rope: S({ color: '#a8142a', roughness: 0.7 }), paper: S({ color: '#fbf8f0', roughness: 0.85 }), plinth: S({ color: '#f4f2ee', roughness: 0.4 }),
    glassW: S({ color: '#cfe8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }),
    lamp: new T.MeshBasicMaterial({ color: '#fff6e0', toneMapped: false }), sky: new T.MeshBasicMaterial({ color: '#dff0ff', toneMapped: false }),
  };
  M.lamp.userData.noTone = true; M.sky.userData.noTone = true; return M; }); }
export const MATS = mats;

const L_HALL = { tone: { lit: [1.62, 1.54, 1.38], shade: [0.56, 0.56, 0.7], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [1, 0.97, 0.93],
  env: { hemi: ['#f4f0ff', '#6a6a7a', 1.55], sun: ['#fff2dc', 2.7], fill: 0.55, lamps: 1, envI: 0.4, fog: ['#4a5068', 30, 140], exp: 0.8 } };
const L_TENT = { tone: { lit: [1.7, 1.6, 1.4], shade: [0.62, 0.6, 0.7], lift: [0.04, 0.04, 0.05], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.35 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff6ea', '#6a7a5a', 1.35], sun: ['#fff0d4', 2.4], fill: 0.45, lamps: 0.7, envI: 0.3, fog: ['#e0dacc', 30, 120], exp: 0.66 } };
const L_MUSEUM = { tone: { lit: [1.6, 1.5, 1.3], shade: [0.55, 0.56, 0.72], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.4 }, head: [1, 0.96, 0.9],
  env: { hemi: ['#f0f0ff', '#5a5060', 1.5], sun: ['#fff0d8', 2.6], fill: 0.5, lamps: 1.1, envI: 0.35, fog: ['#3a4050', 20, 100], exp: 0.8 } };
function room(T, k, M, X0, X1, Z0, Z1, HH, floor, wall, o = {}) { const W = X1 - X0, D = Z1 - Z0;
  k.box(W, 0.1, D, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, uv: o.fuv || [W / 2, D / 2] });
  k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z0 - 0.06, { r: 0, uv: [W / 2, HH / 2] }); k.box(0.12, HH, D, wall, X0 - 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] }); k.box(0.12, HH, D, wall, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] });
  if (o.front) k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z1 + 0.06, { r: 0, uv: [W / 2, HH / 2] });
  if (!o.noCeil) k.box(W, 0.1, D, o.ceil || M.cream, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0 });
  if (o.skirt) { k.box(W, 0.12, 0.03, o.skirt, (X0 + X1) / 2, 0.06, Z0 + 0.015, { r: 0.004 }); k.box(0.03, 0.12, D, o.skirt, X0 + 0.015, 0.06, (Z0 + Z1) / 2, { r: 0.004 }); k.box(0.03, 0.12, D, o.skirt, X1 - 0.015, 0.06, (Z0 + Z1) / 2, { r: 0.004 }); } }
function lampsAt(T, root, k, M, pts, HH, lamps, I = 6, R = 12) { for (const [x, z] of pts) { k.cyl(0.25, 0.32, 0.12, M.greyD, x, HH - 0.1, z, { seg: 16 }); const d = k.cyl(0.24, 0.24, 0.01, M.lamp, x, HH - 0.165, z, { seg: 16, ink: 'none' }); d.userData.noCheck = true;
  const L = new T.PointLight('#ffeed0', I, R, 1.4); L.position.set(x, HH - 0.4, z); root.add(L); lamps.push(L); } }
// crowd card list for a stand along x, rising away from the infield (toward -z)
function standCrowd(list, r, { x0, x1, z0, y0, rows, rise, run }) { for (let j = 0; j < rows; j++) { const n = Math.round((x1 - x0) / 0.62);
  for (let i = 0; i < n; i++) { if (r() < 0.07) continue; const u = (i + 0.5 + (r() - 0.5) * 0.2) / n; list.push({ x: lerp(x0, x1, u), y: y0 + (j + 1) * rise, z: z0 - j * run - 0.25, s: 0.92 + r() * 0.12, v: Math.floor(r() * 8), c: r(), c2: r(), gx: u, f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5 }); } } }
const chair = (k, M, p, yaw, m = M.navy) => { const g = k.group(p.x, 0, p.z, yaw); k.box(0.46, 0.06, 0.44, m, 0, 0.43, 0, { p: g, r: 0.015 }); k.box(0.44, 0.5, 0.05, m, 0, 0.75, -0.2, { p: g, r: 0.015 });
  for (const s of [-1, 1]) for (const zz of [-1, 1]) k.box(0.035, 0.42, 0.035, M.steel, s * 0.19, 0.21, zz * 0.18, { p: g, r: 0.005 }); return g; };

// ================================================================= THE CHAMPIONSHIP HALL ==============================
export function hall(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'obreeHall'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 58), lamps = [], skip = [];
  const X0 = -18, X1 = 18, ZF = 12, HH = 15; let cm = null;
  // the infield floor, the inner ring kerb
  k.box(X1 - X0, 0.1, ZF + 7, M.infield, 0, -0.05, (ZF - 7) / 2, { r: 0, uv: [6, 6] });
  // the banked straight: bottom edge z -7 (y 0) to the top z -12.4 (y 3.2), 36 m long
  { const z0 = -7, z1 = -12.4, y1 = 3.2, L = Math.hypot(z1 - z0, y1), ang = Math.atan2(y1, z0 - z1), tex = M.track.map.clone(); tex.wrapS = T.RepeatWrapping; tex.repeat.set(36 / 8, 1); tex.needsUpdate = true;
    const tm = M.track.clone(); tm.map = tex; if (M.track.normalMap) { const n = M.track.normalMap.clone(); n.wrapS = T.RepeatWrapping; n.repeat.set(36 / 8, 1); n.needsUpdate = true; tm.normalMap = n; }
    const tr = new T.Mesh(new T.PlaneGeometry(X1 - X0, L), tm); tr.position.set(0, y1 / 2, (z0 + z1) / 2); tr.rotation.x = -Math.PI / 2 + ang; tr.receiveShadow = true; tr.userData.inkClass = 'hidden'; root.add(tr);
    // under-structure (so the bank reads solid from the side), the top barrier with plain colour boards
    k.box(X1 - X0, y1, 0.2, M.concD, 0, y1 / 2, z1 - 0.1, { r: 0 });
    const boards = canvasTex(T, 2048, 128, (x, w, h) => { const cols = ['#1f5ad8', '#ffc81c', '#e0322a', '#2a8a4a', '#ffffff', '#6a3a9a']; for (let i = 0; i < 12; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(i * w / 12, 0, w / 12, h); stencil(x, i % 3 === 1 ? 'WORLD CHAMPIONSHIPS' : 'TRACK', i * w / 12 + w / 24, h / 2, 46, i % cols.length === 4 || i % cols.length === 1 ? '#17121c' : '#ffffff', { max: w / 12 - 20 }); } });
    const bp = plane(T, X1 - X0, 0.9, boards); bp.position.set(0, y1 + 0.45, z1 - 0.02); root.add(bp); k.box(X1 - X0, 0.08, 0.2, M.greyD, 0, y1 + 0.94, z1 - 0.1, { r: 0.01 });
    // the inner kerb and a strip of apron flat at the foot
    k.box(X1 - X0, 0.06, 0.25, M.white, 0, 0.03, z0 + 0.12, { r: 0.01 }); }
  // the stands behind the barrier: steps and crowd cards, a back wall with a band of colour
  { const z0 = -13, y0 = 3.2, rows = 12, rise = 0.48, run = 0.85;
    for (let j = 0; j < rows; j++) k.box(X1 - X0, y0 + (j + 1) * rise, run, j % 2 ? M.conc : M.concD, 0, (y0 + (j + 1) * rise) / 2, z0 - j * run - run / 2, { r: 0 });
    for (let j = 0; j < rows; j++) for (let i = 0; i < 30; i++) k.box(0.5, 0.22, 0.32, [M.blue, M.red, M.yellow][(i + j) % 3], X0 + 0.9 + i * 1.18, y0 + (j + 1) * rise + 0.11, z0 - j * run - 0.25, { r: 0.03 });
    const crowd = []; standCrowd(crowd, r, { x0: X0 + 0.5, x1: X1 - 0.5, z0, y0, rows: 10, rise, run }); cm = crowd50(T, crowd, { modern: false }); root.add(cm); skip.push(cm);
    const zb = z0 - rows * run; k.box(X1 - X0, HH, 0.3, M.wallD, 0, HH / 2, zb - 0.15, { r: 0 });
    const ban = canvasTex(T, 2048, 256, (x, w, h) => { x.fillStyle = '#1a2450'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81c'; x.fillRect(0, h - 30, w, 14); for (let i = 0; i < 4; i++) stencil(x, 'WORLD TRACK CHAMPIONSHIPS', i * w / 4 + w / 8, h * 0.45, 60, '#ffffff', { max: w / 4 - 60 }); });
    const bn = plane(T, X1 - X0, 2.2, ban, { glow: 0.35 }); bn.position.set(0, y0 + rows * rise + 2.0, zb + 0.02); root.add(bn); }
  // side walls, the roof: trusses and lamp rows
  for (const s of [X0, X1]) k.box(0.3, HH, 40, M.wallD, s, HH / 2, -8, { r: 0 });
  k.box(X1 - X0, 0.2, 40, M.greyD, 0, HH, -8, { r: 0 });
  for (let i = 0; i < 5; i++) { const z = ZF - 2 - i * 6; k.box(X1 - X0, 0.35, 0.35, M.grey, 0, HH - 1.2, z, { r: 0.02 }); k.box(X1 - X0, 0.12, 0.12, M.grey, 0, HH - 2.4, z, { r: 0.01 }); for (let j = 0; j < 12; j++) k.box(0.08, 1.3, 0.08, M.grey, X0 + 1.5 + j * 3, HH - 1.8, z, { r: 0.005, rot: [0, 0, j % 2 ? 0.6 : -0.6] }); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const x = X0 + 3 + j * 6, z = ZF - 5 - i * 6; k.box(1.6, 0.18, 0.6, M.greyD, x, HH - 2.6, z, { r: 0.02 }); const d = k.box(1.4, 0.02, 0.45, M.lamp, x, HH - 2.7, z, { r: 0, ink: 'none' }); d.userData.noCheck = true; }
  { for (const [x, z] of [[-4, 2], [4, 2], [0, -3], [8, -2], [-8, -2]]) { const L = new T.PointLight('#fff0d8', 7, 16, 1.3); L.position.set(x, 5.5, z); root.add(L); lamps.push(L); } }
  // the officials' table: navy cloth to the floor, gold edge, JURY card, mics, papers, a water jug; three chairs behind it
  const TBL = V(-2.0, 0.76, 1.6), seats = [];
  { k.box(2.6, 0.04, 0.85, M.navy, TBL.x, 0.74, TBL.z, { r: 0.01 }); k.box(2.62, 0.72, 0.02, M.navy, TBL.x, 0.36, TBL.z + 0.42, { r: 0.004 }); for (const s of [-1, 1]) k.box(0.02, 0.72, 0.85, M.navy, TBL.x + s * 1.3, 0.36, TBL.z, { r: 0.004 });
    k.box(2.62, 0.05, 0.022, M.gold, TBL.x, 0.7, TBL.z + 0.432, { r: 0.004 });
    const jc = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a2450'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); stencil(x, 'RACE JURY', w / 2, h / 2 + 4, 64, '#1a2450'); });
    const sign = plane(T, 1.0, 0.25, jc); sign.position.set(TBL.x, 0.46, TBL.z + 0.435); root.add(sign);
    for (const dx of [-0.85, 0, 0.85]) { const g = k.group(TBL.x + dx, 0.76, TBL.z - 0.05, 0); k.cyl(0.05, 0.06, 0.02, M.black, 0, 0.01, 0, { p: g, seg: 12 }); k.cyl(0.006, 0.006, 0.26, M.black, 0, 0.14, 0.05, { p: g, seg: 6, rot: [0.4, 0, 0] }); k.sph(0.022, M.greyD, 0, 0.26, 0.11, { p: g, seg: 10 });
      k.box(0.21, 0.012, 0.29, M.paper, dx * 0.4 + 0.3, 0.006, -0.12, { p: g, r: 0.002, rot: [0, 0.15 * dx, 0] }); }
    const jug = k.group(TBL.x + 1.1, 0.76, TBL.z - 0.18, 0); k.cyl(0.06, 0.07, 0.22, M.glassW, 0, 0.11, 0, { p: jug, seg: 16 }); k.cyl(0.035, 0.035, 0.1, M.glassW, -0.12, 0.05, 0.05, { p: jug, seg: 12 });
    [-0.85, 0.85].forEach((dx) => { const p = V(TBL.x + dx, 0, TBL.z - 0.75); seats.push({ p, yaw: 0 }); chair(k, M, p, 0); }); chair(k, M, V(TBL.x + 0.1, 0, TBL.z - 1.55), 0.5); }
  // the countdown board on legs (faces +z)
  const clock = countdown(T); clock.position.set(3.2, 0, -6.85); clock.rotation.y = -0.34; root.add(clock);
  // the podium: three white blocks with gold, silver, bronze fronts; a backdrop of plain colour bands
  const POD = V(7.5, 0, -0.5);
  { const g = k.group(POD.x, 0, POD.z, 0); [[0, 0.62, '1', M.gold], [-1.05, 0.42, '2', M.silver], [1.05, 0.3, '3', M.bronze]].forEach(([x, h, n, m]) => { k.box(1.0, h, 0.9, M.white, x, h / 2, 0, { p: g, r: 0.02 });
      const tx = canvasTex(T, 256, 256, (c, w, hh) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, hh); stencil(c, n, w / 2, hh / 2 + 6, 190, m === M.gold ? '#e8a800' : m === M.silver ? '#8a929e' : '#a8642a', { stroke: INKC, sw: 10 }); });
      const f = plane(T, 0.5, 0.5 * Math.min(1, h / 0.5), tx); f.position.set(x, h / 2, 0.455); g.add(f); });
    const bd = canvasTex(T, 1024, 512, (x, w, h) => { const cols = ['#1f5ad8', '#e0322a', '#ffc81c', '#2a8a4a', '#17121c']; cols.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 5, w, h / 5 + 1); }); stencil(x, 'WORLD CHAMPION', w / 2, h / 2, 120, '#ffffff', { stroke: INKC, sw: 16, max: w - 80 }); });
    const b = plane(T, 4.2, 2.1, bd); b.position.set(0, 2.3, -1.4); g.add(b); k.box(4.4, 2.3, 0.12, M.greyD, 0, 2.3, -1.48, { p: g, r: 0.01 }); for (const s of [-1, 1]) k.box(0.1, 1.3, 0.1, M.greyD, s * 2.0, 0.65, -1.48, { p: g, r: 0.01 }); }
  // trackside bits: a bike rack with spare wheels, team chairs, cones
  { const g = k.group(-7.5, 0, -4.8, 0.2); k.box(3, 0.05, 0.05, M.steel, 0, 0.8, 0, { p: g, r: 0.01 }); for (const s of [-1.4, 1.4]) k.box(0.05, 0.8, 0.05, M.steel, s, 0.4, 0, { p: g, r: 0.01 });
    for (let i = 0; i < 4; i++) { const w = k.cyl(0.33, 0.33, 0.03, i % 2 ? M.black : M.greyD, -1.0 + i * 0.66, 0.42, 0.06, { p: g, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.05, 0.05, 0.05, M.steel, -1.0 + i * 0.66, 0.42, 0.06, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); }
    for (let i = 0; i < 3; i++) chair(k, M, V(-11 + i * 0.7, 0, -3.5), 0.3, M.red);
    for (let i = 0; i < 6; i++) k.cyl(0.02, 0.12, 0.3, M.orange, -14 + i * 4.5, 0.15, -6.3, { seg: 10 }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_HALL)); let CQ = {}; const camRef = { cam: null };
  root.userData = { kind: 'obreeHall', indoor: true, light, sunDir: V(0.4, 0.85, 0.35).normalize(), lamps, fog: light.env.fog, noClouds: true, skipTone: skip, clock, camRef,
    crowd(q) { CQ = q || {}; }, update(t, s) { const cq = (s && s.crowd) ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : CQ; cm.userData.update(t, camRef.cam ? camRef.cam.position : null, cq); },
    marks: { table: TBL, seats, seat: 0.46, clock: V(3.2, 0, -6.85), podium: { p: POD.clone().setY(0.62), x: POD.x, z: POD.z }, stand: V(TBL.x, 0, TBL.z - 0.82), wait: V(2.3, 0, -4.4), bank: { z0: -7, z1: -12.4, y1: 3.2 } } };
  return root; }

// ================================================================= THE BAKING TENT ====================================
export function tent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'obreeTent'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -7, X1 = 7, Z0 = -5, Z1 = 7, HH = 3.0, PK = 5.2;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.grass, 0, -0.05, (Z0 + Z1) / 2, { r: 0, uv: [4, 4] });
  // canvas walls with poles, a peaked roof of four sloping panels
  k.box(X1 - X0, HH, 0.05, M.cloth, 0, HH / 2, Z0, { r: 0, uv: [3, 3] }); for (const s of [X0, X1]) k.box(0.05, HH, Z1 - Z0, M.cloth, s, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [3, 3] }); k.box(X1 - X0, HH, 0.05, M.cloth, 0, HH / 2, Z1, { r: 0, uv: [3, 3] });
  { const g = new T.BufferGeometry(), cx = 0, cz = (Z0 + Z1) / 2, P = [[X0, HH, Z0], [X1, HH, Z0], [X1, HH, Z1], [X0, HH, Z1]], top = [cx, PK, cz], pos = [];
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; pos.push(...a, ...top, ...b); } g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const uv = []; for (let i = 0; i < 4; i++) uv.push(0, 0, 0.5, 2, 1, 0); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    const m = new T.Mesh(g, M.cloth); m.receiveShadow = true; m.userData.inkClass = 'hidden'; root.add(m);
    for (const [x, z] of [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]]) k.cyl(0.05, 0.05, HH, M.white, x * 0.99, HH / 2, z * 0.99, { seg: 10 });
    k.cyl(0.07, 0.07, PK, M.white, cx, PK / 2, cz + 4.2, { seg: 10 }); }
  // bunting: triangle flags in pastel colours on swagged strings across the tent
  { const cols = [M.pastelP, M.pastelB, M.pastelY, M.pastelM, M.red, M.blue]; for (let j = 0; j < 4; j++) { const z = Z0 + 1.5 + j * 2.6; const n = 22;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(X0 + 0.3, X1 - 0.3, u), y = HH + 0.5 - 0.6 * Math.sin(u * Math.PI); const s = new T.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0, -0.28); s.closePath();
      const f = k.ext(s, 0.005, cols[(i + j) % cols.length], x, y, z, { bevel: 0, rot: [0, 0, 0] }); f.userData.noCheck = true; } } }
  // three rows of pastel workbenches; the contestant's bench (front row, centre) is marks.bench
  const BENCH = V(0, 0.92, 0.6);
  for (const [bx, bz, m] of [[-4.2, 0.6, M.pastelB], [0, 0.6, M.pastelP], [4.2, 0.6, M.pastelM], [-4.2, -2.6, M.pastelM], [0, -2.6, M.pastelB], [4.2, -2.6, M.pastelP]]) {
    const g = k.group(bx, 0, bz, 0); k.box(2.4, 0.86, 0.9, m, 0, 0.43, 0, { p: g, r: 0.02 }); k.box(2.46, 0.06, 0.96, M.white, 0, 0.89, 0, { p: g, r: 0.01 });
    for (let i = 0; i < 4; i++) k.box(0.52, 0.34, 0.01, M.white, -0.87 + i * 0.58, 0.55, 0.455, { p: g, r: 0.004 }); for (let i = 0; i < 4; i++) k.cyl(0.015, 0.015, 0.1, M.chrome, -0.87 + i * 0.58, 0.7, 0.47, { p: g, seg: 6, rot: [0, 0, Math.PI / 2] });
    // a stand mixer, a bowl, a rolling pin (not on the contestant's work spot)
    const mx = k.group(bx === 0 ? 0.85 : -0.6, 0.92, -0.15, 0, g); k.box(0.2, 0.05, 0.3, m === M.pastelP ? M.pastelB : M.pastelP, 0, 0.025, 0, { p: mx, r: 0.02 }); k.box(0.12, 0.3, 0.1, m === M.pastelP ? M.pastelB : M.pastelP, 0, 0.18, -0.1, { p: mx, r: 0.03 }); k.box(0.14, 0.12, 0.3, m === M.pastelP ? M.pastelB : M.pastelP, 0, 0.36, 0.02, { p: mx, r: 0.04 }); k.lathe([[0, 0], [0.07, 0], [0.11, 0.13], [0.105, 0.135], [0, 0.135]], M.chrome, 0, 0.05, 0.08, { p: mx, seg: 18 });
    if (bx !== 0) { k.lathe([[0, 0], [0.07, 0], [0.15, 0.1], [0.145, 0.105], [0, 0.105]], M.cream2, 0.5, 0.92, 0.1, { p: g, seg: 18 }); k.cyl(0.03, 0.03, 0.4, M.oak, 0.1, 0.95, 0.2, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] }); }
    else { k.cyl(0.03, 0.03, 0.4, M.oak, -0.9, 0.95, -0.25, { p: g, seg: 10, rot: [0, 0.4, Math.PI / 2] }); k.lathe([[0, 0], [0.07, 0], [0.15, 0.1], [0.145, 0.105], [0, 0.105]], M.cream2, -0.75, 0.92, 0.12, { p: g, seg: 18 }); } }
  // shelves of jars along the back wall, a chalk board, the judges' table at the front facing the bench (-z)
  { for (let i = 0; i < 2; i++) { k.box(6, 0.04, 0.35, M.oak, 0, 1.2 + i * 0.5, Z0 + 0.25, { r: 0.005 }); for (let j = 0; j < 18; j++) k.cyl(0.06, 0.06, 0.18 + (j % 3) * 0.04, [M.pastelY, M.pastelP, M.pastelB, M.orange, M.cream][j % 5], -2.8 + j * 0.33, 1.31 + i * 0.5 + (j % 3) * 0.02, Z0 + 0.25, { seg: 10 }); }
    const cb = canvasTex(T, 512, 320, (x, w, h) => { x.fillStyle = '#2a3a30'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8703a'; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18); stencil(x, 'BAKE OFF', w / 2, 100, 74, '#fdf6e4', { font: HAND(74) }); stencil(x, 'ROUND 3: CAKE', w / 2, 200, 44, '#ffd8e0', { font: HAND(44) }); });
    const cbp = plane(T, 1.3, 0.8, cb); cbp.position.set(-4.5, 1.6, Z0 + 0.06); root.add(cbp); }
  const JT = V(0, 0.76, 3.6), jseats = [];
  { k.box(2.2, 0.04, 0.8, M.white, JT.x, 0.74, JT.z, { r: 0.01 }); k.box(2.22, 0.7, 0.02, M.pastelY, JT.x, 0.37, JT.z - 0.4, { r: 0.004 }); for (const s of [-1, 1]) k.box(0.04, 0.72, 0.04, M.oakD, JT.x + s * 1.05, 0.36, JT.z + 0.35, { r: 0.004 });
    { const p = V(JT.x - 0.55, 0, JT.z + 0.75); jseats.push({ p, yaw: Math.PI }); chair(k, M, p, Math.PI, M.pastelB); }
    k.lathe([[0, 0], [0.09, 0], [0.09, 0.02], [0.02, 0.03], [0.02, 0.13], [0.14, 0.14], [0.14, 0.15], [0, 0.15]], M.chrome, JT.x, 0.76, JT.z - 0.1, { seg: 20 }); }
  lampsAt(T, root, k, M, [[-3, 0], [3, 0], [0, 3.5]], HH + 0.9, lamps, 4, 9);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_TENT));
  root.userData = { kind: 'obreeTent', indoor: true, light, sunDir: V(-0.4, 0.8, 0.45).normalize(), lamps, fog: light.env.fog, noClouds: true, marks: { bench: BENCH, judges: JT, jseats, jstand: V(JT.x + 0.55, 0, JT.z + 0.72), cook: V(BENCH.x, 0, BENCH.z - 0.72), seat: 0.46 } };
  return root; }

// ================================================================= THE MUSEUM GALLERY ==================================
export function museum(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'obreeMuseum'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -6, X1 = 6, Z0 = -4, Z1 = 9, HH = 5;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.floorO, M.wallM, { skirt: M.white, fuv: [2, 2], ceil: M.wallW, front: true });
  // a coffered ceiling with a long skylight
  { const sk = k.box(3, 0.02, 7, M.sky, 0, HH - 0.02, 2.5, { r: 0, ink: 'none' }); sk.userData.noCheck = true; for (let i = 0; i < 8; i++) k.box(3.1, 0.12, 0.08, M.white, 0, HH - 0.08, -1 + i, { r: 0.005 }); for (const s of [-1.55, 1.55]) k.box(0.1, 0.3, 7.2, M.white, s, HH - 0.15, 2.5, { r: 0.01 }); }
  k.box(X1 - X0, 0.2, 0.15, M.white, 0, HH - 0.1, Z0 + 0.07, { r: 0.01 }); k.box(X1 - X0, 0.1, 0.06, M.white, 0, 1.0, Z0 + 0.03, { r: 0.005 });
  // paintings in gold frames on the back and side walls (landscapes and bikes, no real works)
  const art = (kind) => cache(T, 'art' + kind, () => canvasTex(T, 384, 288, (x, w, h) => { const r = K.rng(kind * 7 + 3);
    if (kind % 3 === 0) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ab0e0'); g.addColorStop(0.6, '#e0ecf4'); g.addColorStop(0.61, '#5a8a4a'); g.addColorStop(1, '#3a6a3a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#4a5a6a'; x.beginPath(); x.moveTo(0, h * 0.62); for (let i = 0; i <= 8; i++) x.lineTo(i * w / 8, h * (0.4 + r() * 0.2)); x.lineTo(w, h * 0.62); x.fill(); }
    else if (kind % 3 === 1) { x.fillStyle = '#f4e8d0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#17121c'; x.lineWidth = 8; for (const cx of [110, 280]) { x.beginPath(); x.arc(cx, 190, 62, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(110, 190); x.lineTo(180, 110); x.lineTo(280, 190); x.moveTo(180, 110); x.lineTo(200, 190); x.stroke(); x.fillStyle = '#e0322a'; x.fillRect(150, 92, 60, 14); }
    else { x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.fillStyle = ['#ffc81c', '#e0322a', '#f4f0e8', '#2ab0a8'][i % 4]; x.beginPath(); x.arc(r() * w, r() * h, 20 + r() * 50, 0, TAU); x.fill(); } } }));
  const frame = (x, y, z, ry, w, h, kind) => { const g = k.group(x, y, z, ry); k.box(w + 0.16, h + 0.16, 0.06, M.gold, 0, 0, 0.03, { p: g, r: 0.015 }); const p = plane(T, w, h, art(kind)); p.position.z = 0.065; g.add(p); };
  frame(-3.2, 2.3, Z0 + 0.01, 0, 1.6, 1.2, 0); frame(3.2, 2.3, Z0 + 0.01, 0, 1.6, 1.2, 2); frame(-2.6, 2.3, Z1 - 0.01, Math.PI, 1.8, 1.3, 2); frame(2.6, 2.3, Z1 - 0.01, Math.PI, 1.4, 1.1, 1); frame(0, 2.6, Z1 - 0.01, Math.PI, 1.0, 1.4, 0); frame(X0 + 0.01, 2.2, 1.5, Math.PI / 2, 1.3, 1.0, 1); frame(X1 - 0.01, 2.2, 4.5, -Math.PI / 2, 1.3, 1.0, 0);
  // a gallery title panel on the back wall (invented words, no crest) and a timeline strip of small photos under it
  { const tt = canvasTex(T, 1024, 384, (x, w, h) => { x.fillStyle = '#f4efe4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202a'; x.fillRect(0, 0, 18, h); stencil(x, 'SPORT IN', 70, 110, 84, '#1e2a40', { align: 'left' }); stencil(x, 'SCOTLAND', 70, 220, 120, '#1e2a40', { align: 'left' });
      x.fillStyle = 'rgba(30,42,64,.45)'; for (let i = 0; i < 3; i++) x.fillRect(74, 300 + i * 22, 560 - i * 90, 9); });
    const tp = plane(T, 2.4, 0.9, tt); tp.position.set(0.3, 3.2, Z0 + 0.02); root.add(tp);
    for (let i = 0; i < 5; i++) { const f = k.group(-0.75 + i * 0.52, 2.15, Z0 + 0.01, 0); k.box(0.42, 0.32, 0.03, M.black, 0, 0, 0.015, { p: f, r: 0.005 }); const p2 = plane(T, 0.36, 0.26, art(i + 3)); p2.position.z = 0.032; f.add(p2); } }
  // a tall window onto Edinburgh: a castle on a rock under a bright sky (invented skyline)
  { const wn = canvasTex(T, 512, 768, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5a9ae0'); g.addColorStop(0.7, '#d4e8f8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#5a5a4a'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.72); x.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.55, h * 0.52); x.quadraticCurveTo(w * 0.85, h * 0.56, w, h * 0.7); x.lineTo(w, h); x.fill();
      x.fillStyle = '#8a8070'; x.fillRect(w * 0.22, h * 0.38, w * 0.5, h * 0.14); for (let i = 0; i < 7; i++) x.fillRect(w * 0.22 + i * w * 0.075, h * 0.35, w * 0.04, h * 0.04); x.fillRect(w * 0.3, h * 0.28, w * 0.08, h * 0.12); x.fillRect(w * 0.58, h * 0.3, w * 0.07, h * 0.1);
      x.fillStyle = '#3a4a3a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * w / 8, h * 0.95, 50, 0, TAU); x.fill(); } x.fillStyle = 'rgba(40,40,50,.8)'; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6 + 10, h * 0.8, w / 6 - 20, h * 0.2); x.fillStyle = '#ffd860'; for (let i = 0; i < 12; i++) x.fillRect(20 + (i * 47) % (w - 40), h * 0.84 + (i % 3) * 30, 12, 14); });
    const wp = plane(T, 1.6, 2.4, wn, { glow: 0.55 }); wp.position.set(X1 - 0.02, 2.4, 0.8); wp.rotation.y = -Math.PI / 2; root.add(wp); k.box(0.14, 2.56, 1.76, M.white, X1 - 0.05, 2.4, 0.8, { r: 0.01 }); k.box(0.16, 0.05, 1.7, M.white, X1 - 0.06, 2.4, 0.8, { r: 0.005 }); k.box(0.16, 2.5, 0.05, M.white, X1 - 0.06, 2.4, 0.8, { r: 0.005 }); }
  // display cases with small objects (old jerseys, a helmet, medals) along the left wall
  for (const z of [3.5, 6]) { const g = k.group(X0 + 0.7, 0, z, Math.PI / 2); k.box(1.4, 0.9, 0.6, M.wallW, 0, 0.45, 0, { p: g, r: 0.01 }); k.box(1.36, 0.6, 0.56, M.glassW, 0, 1.2, 0, { p: g, r: 0.005 });
    k.box(0.4, 0.45, 0.02, z > 4 ? M.red : M.blue, -0.35, 1.15, -0.1, { p: g, r: 0.03 }); k.sph(0.12, M.yellow, 0.3, 1.03, 0, { p: g, seg: 14 }); k.cyl(0.05, 0.05, 0.01, M.gold, 0.05, 0.92, 0.12, { p: g, seg: 14 }); }
  // THE PLINTH: long white block on a dark base, an invented sign on a stand at its front left corner
  const PL = V(0.2, 0.55, 0.2);
  { k.box(2.4, 0.55, 0.9, M.plinth, PL.x, 0.275, PL.z, { r: 0.02 }); k.box(2.5, 0.04, 1.0, M.greyD, PL.x, 0.02, PL.z, { r: 0.01 });
    const sg = canvasTex(T, 512, 320, (x, w, h) => { x.fillStyle = '#1e2a40'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81c'; x.fillRect(0, 0, w, 16); stencil(x, 'THE', w / 2, 70, 40, '#ffffff'); stencil(x, 'WASHING MACHINE', w / 2, 130, 56, '#ffffff', { max: w - 40 }); stencil(x, 'BIKE', w / 2, 200, 70, '#ffc81c');
      x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) x.fillRect(80, 250 + i * 18, w - 160 - (i * 50), 7); });
    const g = k.group(PL.x - 1.55, 0, PL.z + 0.85, 0.35); k.cyl(0.02, 0.02, 0.95, M.greyD, 0, 0.475, 0, { p: g, seg: 8 }); k.cyl(0.14, 0.16, 0.03, M.greyD, 0, 0.015, 0, { p: g, seg: 14 }); k.box(0.52, 0.34, 0.03, M.greyD, 0, 1.05, -0.01, { p: g, r: 0.01, rot: [-0.35, 0, 0] });
    const sp = plane(T, 0.48, 0.3, sg); sp.position.set(0, 1.055, 0.008); sp.rotation.x = -0.35; g.add(sp); }
  // benches, a doorway to the next room
  { const g = k.group(-2.8, 0, 4.6, 0); k.box(1.8, 0.08, 0.5, M.oak, 0, 0.45, 0, { p: g, r: 0.01 }); for (const s of [-0.8, 0.8]) k.box(0.08, 0.45, 0.45, M.greyD, s, 0.225, 0, { p: g, r: 0.01 });
    k.box(1.8, 3.0, 0.05, M.wallD, 3.0, 1.5, Z0 + 0.02, { r: 0, ink: 'none' }); }
  lampsAt(T, root, k, M, [[-2.5, 0.5], [2.5, 0.5], [0, 4]], HH, lamps, 6, 12);
  { const sp = new T.SpotLight('#fff4dc', 30, 12, 0.45, 0.5, 1.2); sp.position.set(0.2, HH - 0.3, 2.2); sp.target.position.copy(PL); root.add(sp, sp.target); lamps.push(sp); sp.userData.k = 1; }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_MUSEUM));
  root.userData = { kind: 'obreeMuseum', indoor: true, light, sunDir: V(0.6, 0.75, 0.35).normalize(), lamps, fog: light.env.fog, noClouds: true,
    marks: { plinth: PL, visitors: [{ p: V(-0.55, 0, -1.1), yaw: 0.3 }, { p: V(0.25, 0, -0.85), yaw: -0.1 }], hero: V(1.78, 0, 0.2) } };
  return root; }

// ================================================================= PROPS ==============================================
export function stamp(T) { const M = mats(T), g = new T.Group(); g.name = 'stamp'; const k = makeKit(T, g);
  k.box(0.13, 0.012, 0.085, M.rubber, 0, 0.006, 0, { r: 0.003 }); k.box(0.14, 0.03, 0.095, M.oakD, 0, 0.027, 0, { r: 0.006 });
  k.cyl(0.018, 0.026, 0.07, M.oak, 0, 0.077, 0, { seg: 14 }); k.sph(0.04, M.redD, 0, 0.13, 0, { seg: 16 }); return noCheck(g); }
// the BANNED imprint (red, slightly worn, in a double frame) as a canvas texture
const imprintTex = (T) => cache(T, 'imprint', () => canvasTex(T, 512, 256, (x, w, h) => { const r = K.rng(3); x.clearRect(0, 0, w, h); x.strokeStyle = '#d0141e'; x.lineWidth = 18; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 6; x.strokeRect(34, 34, w - 68, h - 68);
  stencil(x, 'BANNED', w / 2, h / 2 + 6, 128, '#d0141e', { max: w - 90 }); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 4, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }));
function imprintPlane(T, w, h) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: imprintTex(T), transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.renderOrder = 3; return m; }
// a rider drawn flat in the tuck or the Superman position (an icon, not a likeness)
function riderIcon(x, w, h, kind) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d4a060'); g.addColorStop(1, '#a8703a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#4f8ad8'; x.fillRect(0, h * 0.86, w, h * 0.14);
  x.strokeStyle = '#17121c'; x.lineWidth = 9; const wr = h * 0.17, y = h * 0.66, a = w * 0.26, b = w * 0.72; for (const cx of [a, b]) { x.fillStyle = '#2a2a30'; x.beginPath(); x.arc(cx, y, wr, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#c8ccd4'; x.beginPath(); x.arc(cx, y, wr * 0.18, 0, TAU); x.fill(); }
  x.strokeStyle = '#3a3f4a'; x.lineWidth = 10; x.beginPath(); x.moveTo(a, y); x.lineTo(w * 0.46, y); x.lineTo(w * 0.42, h * 0.4); x.lineTo(b, h * 0.46); x.lineTo(b, y); x.stroke();
  x.fillStyle = '#1f5ad8'; x.strokeStyle = '#17121c'; x.lineWidth = 6;
  if (kind === 'tuck') { x.beginPath(); x.ellipse(w * 0.55, h * 0.3, w * 0.2, h * 0.08, -0.05, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#f0d0b0'; x.beginPath(); x.arc(w * 0.78, h * 0.3, h * 0.07, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#1f5ad8'; x.beginPath(); x.ellipse(w * 0.68, h * 0.39, w * 0.09, h * 0.04, 0.2, 0, TAU); x.fill(); x.stroke(); }
  else { x.beginPath(); x.ellipse(w * 0.5, h * 0.32, w * 0.17, h * 0.075, -0.05, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#f0d0b0'; x.beginPath(); x.arc(w * 0.7, h * 0.27, h * 0.065, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#1f5ad8'; x.lineWidth = 18; x.beginPath(); x.moveTo(w * 0.62, h * 0.34); x.lineTo(w * 0.95, h * 0.3); x.stroke(); }
  x.strokeStyle = '#2a2a30'; x.lineWidth = 14; x.beginPath(); x.moveTo(w * 0.4, h * 0.35); x.lineTo(w * 0.45, h * 0.55); x.lineTo(w * 0.47, y); x.stroke(); }
function toasterIcon(x, w, h) { x.fillStyle = '#ffe4ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#17121c'; x.lineWidth = 8; x.fillStyle = '#c8d0dc'; x.beginPath(); x.roundRect(w * 0.2, h * 0.42, w * 0.6, h * 0.45, 40); x.fill(); x.stroke();
  x.fillStyle = '#2a2a30'; x.fillRect(w * 0.3, h * 0.42, w * 0.15, 10); x.fillRect(w * 0.55, h * 0.42, w * 0.15, 10); x.fillStyle = '#f0c070'; x.beginPath(); x.roundRect(w * 0.3, h * 0.12, w * 0.4, h * 0.3, 10); x.fill(); x.stroke(); x.fillStyle = '#ff9ec0'; x.fillRect(w * 0.3, h * 0.1, w * 0.4, h * 0.07);
  x.fillStyle = '#d0102a'; for (const u of [0.38, 0.5, 0.62]) { x.beginPath(); x.arc(w * u, h * 0.08, 10, 0, TAU); x.fill(); } }
export function photo(T, kind = 'tuck') { const g = new T.Group(); g.name = 'photo'; const W = 0.3, H = 0.22;
  const tx = cache(T, 'photo' + kind, () => canvasTex(T, 512, 376, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.save(); x.translate(20, 20); (kind === 'toaster' ? toasterIcon : riderIcon)(x, w - 40, h - 70, kind); x.restore(); stencil(x, { tuck: 'THE TUCK', superman: 'SUPERMAN', toaster: 'TOASTER CAKE' }[kind], w / 2, h - 26, 30, '#3a3f4a', { font: HAND(30) }); }));
  const m = new T.Mesh(new T.BoxGeometry(W, 0.002, H), [mats(T).white, mats(T).white, new T.MeshStandardMaterial({ map: tx, roughness: 0.25 }), mats(T).white, mats(T).white, mats(T).white]); m.position.y = 0.001; m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m);
  const st = imprintPlane(T, W * 0.86, W * 0.43); st.rotation.set(-Math.PI / 2, 0, 0.22); st.position.set(0.0, 0.0035, 0.0); g.add(st);
  g.userData.set = (q) => { const kq = clamp(q.k ?? 0); st.visible = kq > 0.001; st.material.opacity = kq; const s = 1 + 0.25 * (1 - kq); st.scale.set(s, s, 1); };
  g.userData.set({ k: 0 }); g.userData.size = [W, H]; return noCheck(g); }
export function ruleBook(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'ruleBookO'; const k = makeKit(T, g), W = 0.24, H = 0.32, D = 0.06;
  const cover = cache(T, 'rbCover', () => canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#1a3a7a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c060'; x.lineWidth = 10; x.strokeRect(22, 22, w - 44, h - 44);
    stencil(x, 'RULES', w / 2, h * 0.38, 86, '#f4d27a', { font: SERIF(86) }); stencil(x, 'OF CYCLE RACING', w / 2, h * 0.52, 30, '#f4d27a', { font: SERIF(30, 700), max: w - 70 }); x.fillStyle = '#e8c060'; x.fillRect(w * 0.3, h * 0.62, w * 0.4, 4); }));
  const pages = new T.MeshStandardMaterial({ color: '#f4ecd6', roughness: 0.9 }), cm = new T.MeshStandardMaterial({ map: cover, roughness: 0.55 }), back = new T.MeshStandardMaterial({ color: '#1a3a7a', roughness: 0.55 });
  const b = new T.Mesh(new T.BoxGeometry(W, H, D), [pages, back, pages, pages, cm, back]); b.castShadow = true; b.userData.inkClass = 'hidden'; g.add(b);
  k.box(0.016, H + 0.006, D + 0.008, M.navy, -W / 2 - 0.003, 0, 0, { r: 0.005 }); g.userData.size = [W, H, D]; return noCheck(g); }
// an open rule book lying flat (pages up, spine along z): the left page dense small print, the right headed HOW TO SIT and blank
export function openBook(T) { const M = mats(T), g = new T.Group(); g.name = 'openBook'; const k = makeKit(T, g), PW = 0.24, PD = 0.32;
  const pageL = cache(T, 'pgL', () => canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#fbf5e4'; x.fillRect(0, 0, w, h); stencil(x, 'RULE 7', w / 2, 40, 30, '#1a3a7a', { font: SERIF(30) }); stencil(x, 'THE BICYCLE', w / 2, 76, 22, '#1a3a7a', { font: SERIF(22, 700) });
    const r = K.rng(5); x.fillStyle = 'rgba(40,40,60,.6)'; for (let i = 0; i < 26; i++) x.fillRect(34, 108 + i * 15, w - 68 - (i % 6 === 5 ? 120 : r() * 30), 6); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(w - 18, 0, 18, h); }));
  const pageR = cache(T, 'pgR', () => canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#fbf5e4'; x.fillRect(0, 0, w, h); stencil(x, 'RULE 8', w / 2, 40, 30, '#1a3a7a', { font: SERIF(30) }); stencil(x, 'HOW TO SIT', w / 2, 92, 48, '#d0141e', { font: SERIF(48), max: w - 40 });
    x.fillStyle = '#d0141e'; x.fillRect(60, 120, w - 120, 4); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, 18, h); stencil(x, '8', w / 2, h - 28, 22, '#8a8a9a', { font: SERIF(22, 700) }); }));
  const blockM = new T.MeshStandardMaterial({ color: '#f4ecd6', roughness: 0.9 });
  for (const s of [-1, 1]) { const p = new T.Mesh(new T.BoxGeometry(PW, 0.018, PD), [blockM, blockM, new T.MeshStandardMaterial({ map: s < 0 ? pageL : pageR, roughness: 0.85 }), blockM, blockM, blockM]); p.position.set(s * (PW / 2 + 0.004), 0.009 + 0.012, 0); p.rotation.z = -s * 0.03; p.castShadow = true; p.userData.inkClass = 'hidden'; g.add(p);
    k.box(PW + 0.012, 0.006, PD + 0.012, M.navy, s * (PW / 2 + 0.004), 0.003, 0, { r: 0.002 }); }
  k.cyl(0.012, 0.012, PD + 0.012, M.navy, 0, 0.012, 0, { rot: [Math.PI / 2, 0, 0], seg: 10 }); return noCheck(g); }
export function note(T) { const g = new T.Group(); g.name = 'note'; const W = 0.21, H = 0.15;
  const tx = cache(T, 'noteT', () => canvasTex(T, 420, 300, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,200,.35)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, 40 + i * 34); x.lineTo(w, 40 + i * 34); x.stroke(); }
    stencil(x, 'TUCK POSITION', w / 2, 100, 46, '#17121c', { font: HAND(46), max: w - 30 }); stencil(x, 'BANNED!', w / 2, 180, 72, '#d0141e', { font: HAND(72) }); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(w / 2 - 2, 0, 4, h); }));
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tx, roughness: 0.85 })); m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m);
  const b = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ color: '#f4f0e4', roughness: 0.85 })); b.rotation.y = Math.PI; b.position.z = -0.001; b.userData.inkClass = 'hidden'; g.add(b); return noCheck(g); }
// a big digital countdown board on two legs (origin at the foot centre, face +z, screen centre y 3.0)
export function countdown(T) { const M = mats(T), g = new T.Group(); g.name = 'countdown'; const k = makeKit(T, g), W = 2.4, H = 1.2, Y = 3.0;
  k.box(W + 0.2, H + 0.2, 0.25, M.black, 0, Y, -0.13, { r: 0.03 }); for (const s of [-1, 1]) k.box(0.1, Y - H / 2, 0.1, M.greyD, s * (W / 2 - 0.2), (Y - H / 2) / 2, -0.13, { r: 0.01 });
  const tex = canvasTex(T, 1024, 512, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const s = Math.max(0, Math.round(q.s ?? 3600)), m = Math.floor(s / 60), ss = s % 60, txt = (q.s ?? 0) < 0 ? '--:--' : m >= 60 ? '1:00:00' : `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; if (txt === key) return; key = txt; const w = 1024, h = 512;
    x.fillStyle = '#08080c'; x.fillRect(0, 0, w, h); stencil(x, 'RACE STARTS IN', w / 2, 80, 72, '#ffffff'); x.fillStyle = '#e0322a'; x.fillRect(80, 130, w - 160, 6);
    x.font = FONT(txt.length > 5 ? 210 : 250); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,60,40,.12)'; x.fillText(txt.replace(/[0-9]/g, '8'), w / 2, 320); x.fillStyle = '#ff3b30'; x.shadowColor = '#ff3b30'; x.shadowBlur = 24; x.fillText(txt, w / 2, 320); x.shadowBlur = 0; tex.needsUpdate = true; };
  draw({ s: 3600 }); const scr = new T.Mesh(new T.PlaneGeometry(W, H), screenMat(T, tex)); scr.position.set(0, Y, 0.0); scr.userData.inkClass = 'hidden'; scr.userData.noCheck = true; g.add(scr);
  g.userData.set = (q) => draw(q); g.userData.screenY = Y; return noCheck(g); }
// a chrome two-slot toaster (origin at its foot centre, slots along x, front +z): set({ pop, banned })
export function toaster(T) { const M = mats(T), g = new T.Group(); g.name = 'toaster'; const k = makeKit(T, g), W = 0.3, D = 0.18, H = 0.2;
  k.box(W, H, D, M.chrome, 0, H / 2 + 0.012, 0, { r: 0.05 }); k.box(W + 0.02, 0.012, D + 0.02, M.black, 0, 0.006, 0, { r: 0.004 });
  for (const s of [-1, 1]) { const sl = k.box(0.22, 0.01, 0.035, M.black, 0, H + 0.013, s * 0.04, { r: 0.004, ink: 'none' }); sl.userData.noCheck = true; }
  k.cyl(0.018, 0.018, 0.02, M.black, W / 2 - 0.05, H * 0.35, D / 2 + 0.004, { rot: [Math.PI / 2, 0, 0], seg: 12 });
  const lever = new T.Group(); g.add(lever); const lk = makeKit(T, lever); lk.box(0.05, 0.02, 0.04, M.black, 0, 0, 0, { r: 0.006 }); lever.position.set(-W / 2 + 0.05, H * 0.35, D / 2 + 0.02);
  const st = imprintPlane(T, 0.22, 0.11); st.position.set(0, H * 0.55, D / 2 + 0.002); st.rotation.z = -0.18; g.add(st);
  g.userData.set = (q) => { const p = clamp(q.pop ?? 0); lever.position.y = lerp(0.05, H * 0.8, p); const b = clamp(q.banned ?? 0); st.visible = b > 0.001; st.material.opacity = b; const s = 1 + 0.3 * (1 - b); st.scale.set(s, s, 1); };
  g.userData.set({ pop: 1, banned: 0 }); g.userData.size = [W, H, D]; g.userData.slotY = H + 0.012; return noCheck(g); }
// a slim toaster-sized sponge: two layers, jam and cream, pink icing on top with three cherries (origin at the bottom centre)
export function toastCake(T) { const M = mats(T), g = new T.Group(); g.name = 'toastCake'; const k = makeKit(T, g), W = 0.2, D = 0.03;
  k.box(W, 0.06, D, M.sponge, 0, 0.03, 0, { r: 0.008 }); k.box(W - 0.004, 0.012, D - 0.002, M.jam, 0, 0.066, 0, { r: 0.004 }); k.box(W, 0.05, D, M.sponge, 0, 0.097, 0, { r: 0.008 });
  k.box(W + 0.008, 0.018, D + 0.008, M.icing, 0, 0.128, 0, { r: 0.008 }); for (const x of [-0.06, 0, 0.06]) k.sph(0.012, M.cherry, x, 0.148, 0, { seg: 10 }); return noCheck(g); }
export function trophy(T) { const M = mats(T), g = new T.Group(); g.name = 'trophy'; const k = makeKit(T, g);
  k.box(0.12, 0.06, 0.12, M.black, 0, 0.03, 0, { r: 0.008 }); k.lathe([[0, 0], [0.04, 0], [0.012, 0.03], [0.012, 0.1], [0.05, 0.13], [0.085, 0.22], [0.09, 0.3], [0.08, 0.3], [0, 0.18]], M.gold, 0, 0.06, 0, { seg: 24 });
  for (const s of [-1, 1]) k.tube([[s * 0.075, 0.33, 0], [s * 0.13, 0.31, 0], [s * 0.11, 0.24, 0], [s * 0.06, 0.22, 0]], 0.009, M.gold, { segs: 12, radial: 6 }); return noCheck(g); }
export function medal(T) { const M = mats(T), g = new T.Group(); g.name = 'medal'; const k = makeKit(T, g); k.cyl(0.04, 0.04, 0.008, M.gold, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 20 }); k.box(0.025, 0.12, 0.004, M.blue, 0, 0.08, -0.002, { r: 0.002 }); return noCheck(g); }
// a narrow home-made bike, side on along x (front +x), wheels as solid discs with drawn spokes (no alpha), no top tube.
// origin on the ground under the bottom bracket. set({ t, speed }) spins the wheels and cranks.
export function standInBike(T) { const M = mats(T), g = new T.Group(); g.name = 'standInBike'; const k = makeKit(T, g), R = 0.34, WB = 1.0, BB = V3(T, 0, 0.3, 0);
  const wheelTex = cache(T, 'wheelO', () => canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#d8dce4'; x.beginPath(); x.arc(128, 128, 126, 0, TAU); x.fill(); x.strokeStyle = '#4a505c'; x.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); x.stroke(); } x.fillStyle = '#2a2a30'; x.beginPath(); x.arc(128, 128, 14, 0, TAU); x.fill(); }));
  const wheels = [-0.58, 0.42].map((wx) => { const w = new T.Group(); w.position.set(wx, R, 0); g.add(w); const wk = makeKit(T, w); wk.mesh(new T.TorusGeometry(R - 0.012, 0.014, 8, 40), M.black, 0, 0, 0, { ink: 'none' }); wk.mesh(new T.TorusGeometry(R - 0.03, 0.008, 6, 40), M.steel, 0, 0, 0, { ink: 'none' });
    const d = new T.Mesh(new T.CircleGeometry(R - 0.035, 40), new T.MeshStandardMaterial({ map: wheelTex, roughness: 0.4, metalness: 0.3, side: T.DoubleSide })); d.userData.inkClass = 'hidden'; w.add(d); return w; });
  const tube = (a, b, r = 0.016, m = M.greyD) => k.tube([a, b], r, m, { segs: 2, radial: 8 });
  const RW = [-0.58, R, 0], FW = [0.42, R, 0], B = [0, 0.3, 0], ST = [-0.1, 0.82, 0], HT = [0.32, 0.8, 0], HB = [0.36, 0.66, 0];
  tube(B, ST, 0.02); tube(B, [0.3, 0.72, 0], 0.022); tube(RW, B); tube(RW, [-0.08, 0.72, 0], 0.012); tube([0.3, 0.72, 0], FW, 0.015); tube([0.3, 0.72, 0], [0.34, 0.86, 0], 0.016);
  k.box(0.22, 0.04, 0.06, M.black, -0.1, 0.85, 0, { r: 0.015 }); k.tube([[0.34, 0.86, 0], [0.5, 0.86, 0], [0.56, 0.8, 0]], 0.012, M.steel, { segs: 8 });
  const crank = new T.Group(); crank.position.set(0, 0.3, 0); g.add(crank); const ck = makeKit(T, crank); ck.cyl(0.09, 0.09, 0.012, M.steel, 0, 0, 0.04, { rot: [Math.PI / 2, 0, 0], seg: 24 }); ck.box(0.017, 0.17, 0.01, M.steel, 0, -0.085, 0.055, { r: 0.004 }); ck.box(0.017, 0.17, 0.01, M.steel, 0, 0.085, -0.055, { r: 0.004 });
  g.userData.set = (q) => { const a = -(q.t ?? 0) * (q.speed ?? 0) / R; wheels.forEach(w => (w.rotation.z = a)); crank.rotation.z = a * 0.36; };
  g.userData.marks = { saddle: V3(T, -0.1, 0.87, 0), bars: V3(T, 0.55, 0.8, 0), bb: BB }; return noCheck(g); }
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
