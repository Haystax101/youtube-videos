// READY: school1996 dorm1996 jumpJet colaCan cheque catalogue calculator (also: adStudio1996 briefcase priceTag tshirt sunglasses label tvAd PEOPLE loadCast person castSpec HOOK_CAM hookCam hookStage HOOK)
// 1996 sets, props and cast for ep 056 "The biggest prize Pepsi ever offered was a fighter jet" (Leonard v. PepsiCo), part A.
// No real Pepsi logo art: the cola is an INVENTED blue can with concentric red-white-blue rings and the word POINTS. The jet is
// a stylised grey Harrier-style jump jet built here (no catalog model has one). People are rigged 3D Rocketbox people (MIT),
// generic, NOT likenesses (people3d.js). 1 unit = 1 m, y up. Every update is a pure function of its arguments.
//
//   import * as PJ from '../../prototypes/ricks-look/pepsi1996.js';
// ---- CAST (3D people; people3d.js) ----
//   PJ.PEOPLE  role -> Rocketbox model: john (Male_Adult_09: navy T-shirt, jeans), teen (Male_Adult_17: blue-and-white 90s windbreaker),
//     investor [5] (Business_Male_02, Business_Female_01, Business_Male_01, Business_Female_04, Business_Male_03), exec
//     (Business_Male_04, grey suit, older), judge (Male_Adult_03, older, grey blazer), lawyer (Business_Male_05), lawyer2
//     (Business_Female_03), postman (Delivery_Male_01), student [4] (Female_Adult_01, Male_Adult_01, Female_Adult_08,
//     Female_Adult_12: casual young extras), kid (Male_Child_02: the cereal-table kid; children's hips sit at adult height in the clips: test it).
//   await PJ.loadCast(THREE, roles)  loads the models for those roles (P3.load).
//   PJ.person(THREE, makeSticky, P3, role, o) -> a P3 person over an invisible sticky (o.i: index into a list role, o.scale).
//     Then X.addCast(c). Same calls as a sticky (place / walkTo / handWorld / setTalk ...). o.hl / o.hr in place() options are
//     met exactly (body space: x right, y up from the floor, z forward).
// ---- SETS (Groups for X.addSet) ----
//   PJ.school1996(T)  OUTDOOR (env 'day'): a sunny 1996 suburban high school. Two-storey red-brick front (face at z = -13,
//     x -19..19) with white-framed windows, a central entrance block (steps, white portico, "WESTVIEW HIGH SCHOOL" sign),
//     a flagpole with a waving flag, a bike rack, lawn, a concrete path to the road (z ~ 15) with a yellow school bus (model,
//     CC BY) at the kerb, trees, houses across the road. update(t, s): flag waves; s.wind 0..1 (or fn(t)): grass flattens and
//     leaves swirl round marks.pad (the jet's downdraft). marks: pad (jet landing spot on the lawn), john (hook spot, faces +z),
//     steps (entrance steps foot), students [4] (spots by the steps, face +z), path (path near the road), bus, flag.
//   PJ.dorm1996(T)  INDOOR (daylight + lamp): John's student room: bed along the back wall (mattress top y 0.52, John sits at
//     marks.bed facing +z), a 90s CRT TV on a low dresser at the front (screen faces -z, toward the bed; G.userData.tv), posters
//     (invented bands, a jet poster), a desk on the right wall with the calculator spot, a lamp, a window, a rug, sneakers.
//     marks: bed (seat point on the mattress edge, y = seat), bedFloor (feet), tv (screen centre), tvCam (a camera spot in front of
//     the screen), desk (desk top centre), calc (calculator spot on the desk), book (catalogue spot on the bed beside John).
//     G.userData.tv.userData.screen(fn) sets the screen painter: fn(ctx, w, h) draws a 640 x 480 frame (call every frame;
//     PJ.tvAd(ctx, w, h, st) paints the advert: st.mode 'logo' | 'items' | 'jet', st.k 0..1, st.t).
//   PJ.adStudio1996(T) INDOOR (bright studio light): the advert's set: a blue cyclorama with big red-white-blue rings and
//     starbursts, two white pedestals. marks: teen (spot, faces +z), pedL / pedR (pedestal tops), back (cyc centre).
// ---- PROPS ----
//   PJ.jumpJet(T) -> Group (14 m grey Harrier-style VTOL jet, nose +z, origin on the ground under the wheels, canopy tinted).
//     userData.set({ nozzle 0 aft .. 1 down, glow 0..1 (nozzle flames + heat shimmer), gear 0..1 (down), canopy 0..1 (open),
//     t (seconds, for flicker) }). userData.marks: nose, cockpit, nozzles [4] (local).
//   PJ.colaCan(T) -> Group (0.122 m blue can, origin at the base centre).   PJ.cheque(T, { amount, to, w }) -> Group (giant
//     1.3 x 0.58 m presentation cheque, face +z, origin at the centre). userData.set({ flap 0..1, t }).
//   PJ.catalogue(T) -> Group (0.21 x 0.28 booklet, origin at the spine bottom, cover facing +z when closed and upright... see
//     code: lies in the x-y plane, pages face +z). userData.set({ open 0..1, hi 0..1 (the "10 cents" line highlights),
//     zoom 0..1 (that line lifts off the page, enlarged, toward +z) }).
//   PJ.calculator(T) -> Group (0.09 x 0.16, lying flat, display toward -z end, origin at the base centre). userData.set({ text,
//     key (index of a pressed key or -1) }).
//   PJ.briefcase(T) -> Group (open briefcase full of cash stacks, origin at the base centre, lid hinge at -z). userData.set({ open }).
//   PJ.priceTag(T, text) -> Group (swing tag on a string, face +z, origin at the string top).   PJ.tshirt(T), PJ.sunglasses(T).
//   PJ.label(T, text, o) (= SB.label sprite with userData.text(str)).
// ---- HOOK ----
//   PJ.HOOK_CAM { tg, w, yaw, elev, fov } (school-local).  PJ.hookCam(G, tl) -> { tg (world), w, yaw, elev, fov }.
//   PJ.hookStage(tl, ctx): ctx = { G (school), john, jet, cheque, cam }: John on the lawn holding the cheque up toward the jet
//     descending behind him (frame 1 already moving). Returns { jet: world pos }.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { label as sbLabel } from './browns1951.js';
import * as A from './assets.js';
export const label = sbLabel;

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const GLC = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!GLC.has(k)) GLC.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return GLC.get(k); };

function mats(T) { T0 = T; return cache(T, 'm96', () => ({
  brick: S({ map: K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(3); x.fillStyle = '#b04a32'; x.fillRect(0, 0, w, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) { const u = i * 64 + (j % 2) * 32, v = j * 32; x.fillStyle = sh('#bc5236', 0.84 + r() * 0.28); x.fillRect(u + 2, v + 2, 60, 28); hx.fillStyle = '#e0e0e0'; hx.fillRect(u + 2, v + 2, 60, 28); }
    x.fillStyle = 'rgba(235,225,205,.7)'; for (let j = 0; j < 16; j++) x.fillRect(0, j * 32, w, 2); }, { strength: 1.4 }).map, roughness: 0.85 }),
  white: S({ color: '#f6f4ee', roughness: 0.5 }), cream: S({ color: '#f2e6c8', roughness: 0.7 }), conc: S({ color: '#d2cfc6', roughness: 0.9 }), road: S({ color: '#55565e', roughness: 0.95 }),
  glass: S({ color: '#7fb6e6', roughness: 0.12, metalness: 0.3 }), glassD: S({ color: '#2a4a6a', roughness: 0.1, metalness: 0.4 }), steel: S({ color: '#b8c0c8', roughness: 0.3, metalness: 0.6 }),
  grass: S({ map: K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7); x.fillStyle = '#5fae3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { x.fillStyle = sh('#5fae3e', 0.8 + r() * 0.4); x.fillRect(r() * w, r() * h, 3, 7); } }, { normal: false }).map, roughness: 0.95 }),
  wood: S({ color: '#b98048', roughness: 0.6 }), woodD: S({ color: '#7a4a26', roughness: 0.65 }), red: S({ color: '#d8282a', roughness: 0.45 }), blue: S({ color: '#1f4ab0', roughness: 0.45 }),
  navy: S({ color: '#1f2f5a', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), black: S({ color: '#1e1e24', roughness: 0.45 }), dark: S({ color: '#2a2a32', roughness: 0.5 }),
  jet: S({ color: '#8d97a3', roughness: 0.55, metalness: 0.15 }), jetD: S({ color: '#646d79', roughness: 0.6, metalness: 0.15 }), jetL: S({ color: '#b3bcc6', roughness: 0.5, metalness: 0.15 }),
  canopy: S({ color: '#3a5a7a', roughness: 0.05, metalness: 0.5 }), nozzle: S({ color: '#3a3a40', roughness: 0.4, metalness: 0.6 }), tyre: S({ color: '#202024', roughness: 0.9 }),
  wallD: S({ color: '#8fc4e8', roughness: 0.85 }), wallB: S({ color: '#f3e2b8', roughness: 0.85 }), carpet: S({ color: '#6a5a8a', roughness: 0.95 }), sheet: S({ color: '#3f7ad8', roughness: 0.85 }),
  pillow: S({ color: '#f6f2e8', roughness: 0.9 }), tvBody: S({ color: '#2a2a30', roughness: 0.35 }), plastic: S({ color: '#d8d4c8', roughness: 0.5 }), paper: S({ color: '#f8f4e6', roughness: 0.85 }),
  leaf: S({ color: '#3f8a3a', roughness: 0.9 }), trunk: S({ color: '#6a4a32', roughness: 0.9 }), green: S({ color: '#2a8a4a', roughness: 0.5 }), cash: S({ color: '#9ccf8a', roughness: 0.8 }),
  leather: S({ color: '#5a3420', roughness: 0.45 }), gold: S({ color: '#e8b84a', roughness: 0.3, metalness: 0.7 }),
})); }

// ================================================================ CAST ================================================================
export const PEOPLE = { john: 'Male_Adult_09', teen: 'Male_Adult_17', investor: ['Business_Male_02', 'Business_Female_01', 'Business_Male_01', 'Business_Female_04', 'Business_Male_03'], exec: 'Business_Male_04',
  judge: 'Male_Adult_03', lawyer: 'Business_Male_05', lawyer2: 'Business_Female_03', postman: 'Delivery_Male_01', student: ['Female_Adult_01', 'Male_Adult_01', 'Female_Adult_08', 'Female_Adult_12'], kid: 'Male_Child_02' };
const SEEDS = { john: 901, teen: 902, investor: 910, exec: 920, judge: 921, lawyer: 922, lawyer2: 923, postman: 924, student: 930, kid: 940 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 950) + i, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#3f5a7a' } });
const modelOf = (role, i = 0) => { const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, c = P3.person(T, makeSticky(T, castSpec(role, i)), modelOf(role, i), { seed: (SEEDS[role] || 950) + i, scale: o.scale, tint: o.tint, look3d: o.look3d }); c.role = role; return c; }

// ================================================================ SETS ================================================================
function flagTex(T) { return cache(T, 'flag96', () => canvasTex(T, 512, 280, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
  x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#ffffff'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(18 + i * 34, 16 + j * 28, 5, 0, TAU); x.fill(); } })); }
function signTex(T, txt, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 160, (x, w, h) => { x.fillStyle = o.bg ?? '#1f3a8a'; x.fillRect(0, 0, w, h); x.strokeStyle = o.rim ?? '#ffd23a'; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = o.ink ?? '#ffffff'; x.font = FONT(o.fs ?? 92); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4, w - 60); }); }
function tree(T, k, x, z, s = 1, M) { k.cyl(0.18 * s, 0.25 * s, 3 * s, M.trunk, x, 1.5 * s, z, { seg: 8 }); const r = K.rng(Math.round(x * 13 + z * 7));
  for (let i = 0; i < 5; i++) k.sph((1.4 + r() * 0.7) * s, M.leaf, x + (r() - 0.5) * 1.6 * s, (3.6 + r() * 1.4) * s, z + (r() - 0.5) * 1.6 * s, { seg: 10, seg2: 8, ink: 'box' }); }
export async function school1996(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'school96'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const ZF = -13, XL = -19, XR = 19, HB = 8.4;
  // ground: lawn, path, road, pavement
  k.box(260, 0.1, 260, M.grass, 0, -0.05, 0, { r: 0, cls: 'silhouette' });
  k.box(2.6, 0.04, 27, M.conc, 0, 0.02, ZF + 14, { r: 0, ink: 'none' }); k.box(60, 0.04, 2.4, M.conc, 0, 0.02, 14.2, { r: 0, ink: 'none' });
  k.box(120, 0.05, 8, M.road, 0, 0.025, 19.4, { r: 0, ink: 'none' }); for (let i = -12; i < 12; i++) k.box(2.2, 0.01, 0.16, M.yellow, i * 5, 0.055, 19.4, { r: 0, ink: 'none', cast: false });
  k.box(120, 0.04, 2.4, M.conc, 0, 0.02, 24.6, { r: 0, ink: 'none' });
  // building: two storeys of brick, window rows, parapet, central entrance block
  k.box(XR - XL, HB, 10, M.brick, 0, HB / 2, ZF - 5, { r: 0, cls: 'silhouette', uv: 1 });
  k.box(XR - XL + 0.4, 0.5, 10.4, M.cream, 0, HB + 0.25, ZF - 5, { r: 0.02 }); k.box(XR - XL + 0.1, 0.3, 0.2, M.cream, 0, HB / 2, ZF + 0.05, { r: 0.01 });
  for (const row of [0, 1]) for (let i = 0; i < 12; i++) { const x = XL + 1.8 + i * 3.1; if (Math.abs(x) < 4) continue; const y = 1.2 + row * 4.0;
    k.box(2.1, 2.3, 0.08, M.white, x, y + 1.15, ZF + 0.03, { r: 0.01 }); k.box(1.9, 2.1, 0.06, M.glass, x, y + 1.15, ZF + 0.07, { r: 0, ink: 'none' }); k.box(0.06, 2.1, 0.08, M.white, x, y + 1.15, ZF + 0.1, { r: 0 }); k.box(1.9, 0.06, 0.08, M.white, x, y + 1.5, ZF + 0.1, { r: 0 }); }
  k.box(8, 10.2, 3, M.brick, 0, 5.1, ZF + 0.6, { r: 0, uv: 1 }); k.box(8.4, 0.5, 3.4, M.cream, 0, 10.45, ZF + 0.6, { r: 0.02 });
  k.box(5.2, 0.4, 2.2, M.white, 0, 3.6, ZF + 2.9, { r: 0.02 }); for (const sx of [-2.3, -0.8, 0.8, 2.3]) k.cyl(0.18, 0.2, 3.4, M.white, sx, 1.85, ZF + 3.7, { seg: 14 });
  k.box(5.4, 0.4, 0.6, M.cream, 0, 3.9, ZF + 3.7, { r: 0.02 }); for (let i = 0; i < 4; i++) k.box(6 - i * 0.3, 0.16, 1.2 - i * 0.25, M.conc, 0, 0.08 + i * 0.16, ZF + 3.9 + 0.6 - i * 0.12, { r: 0.01 });
  k.box(3.0, 2.8, 0.08, M.glassD, 0, 1.4 + 0.64, ZF + 2.15, { r: 0 }); k.box(0.08, 2.8, 0.1, M.white, 0, 1.4 + 0.64, ZF + 2.2, { r: 0 });
  { const s = k.mesh(new T.PlaneGeometry(6.2, 0.95), S({ map: signTex(T, 'WESTVIEW HIGH SCHOOL', { fs: 84 }), roughness: 0.5 }), 0, 7.4, ZF + 2.12, { ink: 'none', cast: false }); s.userData.noCheck = true; }
  { const c = k.mesh(new T.CircleGeometry(0.7, 24), S({ color: '#ffffff', roughness: 0.4 }), 0, 9.0, ZF + 2.12, { ink: 'none', cast: false }); c.userData.noCheck = true; k.box(0.06, 0.55, 0.04, M.black, 0, 9.1, ZF + 2.15, { r: 0, ink: 'none' }); k.box(0.4, 0.06, 0.04, M.black, 0.18, 9.0, ZF + 2.15, { r: 0, ink: 'none' }); }
  // flagpole + flag (waves)
  const FX_ = -11, FZ = -6.5; k.cyl(0.07, 0.1, 11, M.steel, FX_, 5.5, FZ, { seg: 10 }); k.sph(0.16, M.gold, FX_, 11.05, FZ, { seg: 10 }); k.cyl(0.8, 0.9, 0.4, M.conc, FX_, 0.2, FZ, { seg: 16 });
  const flagG = new T.PlaneGeometry(2.4, 1.3, 16, 4); flagG.translate(1.2, 0, 0); const flag = new T.Mesh(flagG, S({ map: flagTex(T), roughness: 0.8, side: T.DoubleSide })); flag.position.set(FX_ + 0.08, 10.2, FZ); flag.userData.keep = true; flag.userData.noCheck = true; flag.castShadow = true; root.add(flag);
  const fp0 = flagG.attributes.position.array.slice();
  // bike rack with bikes (simple), bench, bins
  { const bx = 7.5, bz = -8.5; for (let i = 0; i < 6; i++) k.tube([[bx + i * 0.6, 0, bz], [bx + i * 0.6, 0.8, bz], [bx + i * 0.6 + 0.01, 0.8, bz + 0.5], [bx + i * 0.6 + 0.01, 0, bz + 0.5]], 0.025, M.steel, { segs: 12 });
    for (let i = 0; i < 3; i++) { const g = k.group(bx + 0.3 + i * 1.2, 0, bz + 0.25, Math.PI / 2); for (const sz of [-0.5, 0.5]) { const w = k.mesh(new T.TorusGeometry(0.33, 0.025, 6, 20), M.black, 0, 0.35, sz, { p: g, rot: [0, Math.PI / 2, 0], ink: 'none' }); w.userData.noCheck = true; }
      k.box(0.05, 0.05, 0.9, [M.red, M.blue, M.yellow][i], 0, 0.62, 0, { p: g, r: 0.01 }); k.box(0.04, 0.4, 0.04, [M.red, M.blue, M.yellow][i], 0, 0.5, 0.35, { p: g, r: 0.01 }); } }
  for (const [x, z] of [[-6, -9.5], [6, -9.5]]) { k.box(1.8, 0.08, 0.45, M.wood, x, 0.45, z, { r: 0.01 }); for (const sx of [-0.7, 0.7]) k.box(0.08, 0.45, 0.4, M.steel, x + sx, 0.22, z, { r: 0.01 }); }
  // trees, hedges, houses across the road
  for (const [x, z, s] of [[-16, -6, 1.2], [16, -5, 1.15], [-22, 4, 1.3], [22, 6, 1.2], [-14, 10, 1.0], [14, 11, 1.05], [-28, -4, 1.3], [28, -2, 1.4]]) tree(T, k, x, z, s, M);
  for (const sx of [-1, 1]) k.box(10, 0.9, 1.0, M.green, sx * 9.5, 0.45, ZF + 0.8, { r: 0.2 });
  for (let i = 0; i < 7; i++) { const x = -36 + i * 12, c = ['#f2e6c8', '#bcd8f0', '#f6d0b0', '#d8e8c0', '#f0f0f0', '#e8c8d8', '#c8d8e8'][i];
    k.box(8, 4.2, 7, S({ color: c, roughness: 0.8 }), x, 2.1, 33, { r: 0.03 }); const roof = new T.CylinderGeometry(0.01, 6.2, 2.6, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.9); k.mesh(roof, S({ color: ['#7a3a2a', '#3a4a6a', '#5a5a5a'][i % 3], roughness: 0.8 }), x, 5.5, 33);
    k.box(1.0, 2.0, 0.1, M.woodD, x - 1.5, 1.0, 29.45, { r: 0.01 }); for (const sx of [1, 2.8]) k.box(1.2, 1.1, 0.1, M.glass, x + sx - 0.6, 2.3, 29.45, { r: 0, ink: 'none' }); }
  mergeStatic(T, root);
  // school bus (model) at the kerb, nose +x
  const bus = await A.loadModel('school_bus').catch(() => null); if (bus) { bus.position.set(5, 0, 17.2); root.add(bus); }
  // downdraft leaves (instanced; pure function of t round the pad)
  const N = 70, leafG = new T.PlaneGeometry(0.12, 0.08), leaves = new T.InstancedMesh(leafG, S({ color: '#e8c050', roughness: 0.8, side: T.DoubleSide }), N); leaves.userData.keep = true; leaves.userData.noCheck = true; leaves.castShadow = false; root.add(leaves);
  const PAD = V(-5, 0, -2), dummy = new T.Object3D();
  const marks = { pad: PAD, john: V(3.2, 0, 7.2), steps: V(0, 0, ZF + 5.2), students: [V(2.6, 0, -6.2), V(4.2, 0, -5.6), V(5.8, 0, -6.4), V(-1.4, 0, -6.6)], path: V(0, 0, 12), bus: V(5, 0, 17.2), flag: V(FX_, 10.2, FZ) };
  root.userData = Object.assign(root.userData, { marks, kind: 'school1996', fog: ['#cfe2f6', 160, 2600],
    update(t, s = {}) { const wind = typeof s.wind === 'function' ? s.wind(t) : (s.wind || 0), ctr = s.windAt || PAD;
      const p = flagG.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = fp0[i]; p[i + 2] = fp0[i + 2] + Math.sin(x * 2.4 - t * 6.5) * 0.12 * (x / 2.4) + Math.sin(x * 4.1 - t * 9) * 0.03 * (x / 2.4); } flagG.attributes.position.needsUpdate = true; flagG.computeVertexNormals();
      leaves.visible = wind > 0.01; if (!leaves.visible) return;
      for (let i = 0; i < N; i++) { const a0 = hash(i, 1) * TAU, r0 = 1 + hash(i, 2) * 7, sp = 0.6 + hash(i, 3), ph = (t * sp * 0.35 + hash(i, 4)) % 1, a = a0 + t * (0.8 + hash(i, 5)) * 1.3, r = r0 + ph * 6 * wind;
        dummy.position.set(ctr.x + Math.cos(a) * r, 0.1 + Math.sin(ph * Math.PI) * (1.2 + hash(i, 6) * 2.5) * wind, ctr.z + Math.sin(a) * r); dummy.rotation.set(t * 4 + i, t * 3 + i * 2, t * 5); dummy.scale.setScalar(wind > 0.05 ? 1 : 0); dummy.updateMatrix(); leaves.setMatrixAt(i, dummy.matrix); }
      leaves.instanceMatrix.needsUpdate = true; } });
  root.updateMatrixWorld(true); return root; }

// ---------- the TV advert (2D painter for the dorm TV screen) ----------
export function tvAd(x, w, h, st = {}) { const t = st.t || 0, k = st.k ?? 1, mode = st.mode || 'logo';
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f5ad8'); g.addColorStop(1, '#0a2a7a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, h / 2); x.rotate(t * 0.4); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,60,60,.08)'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, w, i * TAU / 16, (i + 1) * TAU / 16); x.fill(); } x.restore();
  const word = (txt, y, fs, col = '#ffffff', s = 1) => { x.save(); x.translate(w / 2, y); x.scale(s, s); x.font = FONT(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = fs * 0.16; x.strokeStyle = INK; x.strokeText(txt, 0, 0); x.fillStyle = col; x.fillText(txt, 0, 0); x.restore(); };
  const rings = (cx, cy, r) => { for (const [rr, c] of [[1, '#d8282a'], [0.72, '#ffffff'], [0.46, '#1f4ab0']]) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r * rr, 0, TAU); x.fill(); } x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); };
  if (mode === 'logo') { const s = 0.6 + 0.4 * sstep(0, 0.4, k); rings(w / 2, h * 0.45, 140 * s); word('POINTS', h * 0.45, 70 * s); word('DRINK  •  COLLECT  •  GET STUFF', h * 0.85, 34, '#ffd23a'); }
  if (mode === 'items') { const pop = (i) => sstep(i * 0.25, i * 0.25 + 0.2, k); const items = [['T-SHIRT', '#ff5a3a'], ['SHADES', '#ffd23a'], ['JACKET', '#3ad86a']];
    items.forEach(([n, c], i) => { const s = pop(i); if (s <= 0) return; const cx = w * (0.2 + 0.3 * i), cy = h * 0.45; x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = c; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(-80, -80, 160, 160, 20); x.fill(); x.stroke(); x.restore(); word(n, cy + 115, 30, '#ffffff', s); word('POINTS', cy, 32, '#ffffff', s); });
    word('GET STUFF', h * 0.14, 56, '#ffd23a'); }
  if (mode === 'jet') { const y = h * 0.52 + Math.sin(t * 3) * 6; x.save(); x.translate(w / 2, y); x.fillStyle = '#9aa4b0'; x.strokeStyle = INK; x.lineWidth = 5;
      x.beginPath(); x.moveTo(-170, 10); x.lineTo(150, 0); x.lineTo(185, 10); x.lineTo(150, 22); x.lineTo(-150, 26); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(-20, 16); x.lineTo(-90, 70); x.lineTo(-50, 70); x.lineTo(40, 18); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-150, 12); x.lineTo(-185, -50); x.lineTo(-155, -50); x.lineTo(-120, 10); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#3a5a7a'; x.beginPath(); x.ellipse(100, 0, 40, 14, 0, Math.PI, 0); x.fill(); x.stroke();
      for (const nx of [-40, 20]) { const fl = 30 + 10 * Math.sin(t * 40 + nx); const gr = x.createLinearGradient(0, 30, 0, 30 + fl); gr.addColorStop(0, '#fff4b0'); gr.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = gr; x.fillRect(nx - 10, 28, 20, fl); } x.restore();
    const s = sstep(0, 0.3, k); if (s > 0) word('7,000,000 POINTS', h * 0.18, 60, '#ffd23a', 0.6 + 0.4 * s); }
  // scanlines + vignette (a 90s CRT)
  x.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 1.5);
  const v = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = v; x.fillRect(0, 0, w, h); }

function posterTex(T, kind) { return cache(T, 'post' + kind, () => canvasTex(T, 384, 512, (x, w, h) => {
  if (kind === 0) { x.fillStyle = '#ff3a8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = FONT(86); x.textAlign = 'center'; x.fillText('FUZZ', w / 2, 120); x.fillStyle = '#17121c'; x.font = FONT(40); x.fillText('WORLD TOUR 96', w / 2, 180); for (let i = 0; i < 3; i++) { x.fillStyle = ['#17121c', '#ffffff', '#3ad8ff'][i]; x.beginPath(); x.arc(110 + i * 80, 340, 34, 0, TAU); x.fill(); } }
  if (kind === 1) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a8aff'); g.addColorStop(1, '#bfe2ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#6a7380'; x.beginPath(); x.moveTo(40, 300); x.lineTo(340, 260); x.lineTo(360, 280); x.lineTo(60, 330); x.closePath(); x.fill(); x.beginPath(); x.moveTo(170, 290); x.lineTo(120, 380); x.lineTo(170, 380); x.lineTo(230, 285); x.fill(); x.fillStyle = '#ffffff'; x.font = FONT(54); x.textAlign = 'center'; x.fillText('TOP JETS', w / 2, 110); }
  if (kind === 2) { x.fillStyle = '#2ad06a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = FONT(70); x.textAlign = 'center'; x.fillText('SKATE', w / 2, 110); x.fillText('OR DIE', w / 2, 190); x.fillStyle = '#17121c'; x.fillRect(80, 330, 230, 34); for (const cx of [110, 280]) { x.beginPath(); x.arc(cx, 380, 18, 0, TAU); x.fill(); } }
  x.strokeStyle = '#ffffff'; x.lineWidth = 12; x.strokeRect(0, 0, w, h); })); }
const LIGHT_DORM = { tone: { lit: [1.62, 1.52, 1.34], shade: [0.62, 0.6, 0.74], lift: [0.035, 0.035, 0.045], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff2dc', '#6a6a8a', 1.6], sun: ['#fff0d0', 2.8], fill: 0.55, lamps: 1, envI: 0.35, fog: ['#8a8aa0', 20, 90], exp: 1.0 } };
const LIGHT_STUDIO = { tone: { lit: [1.66, 1.6, 1.52], shade: [0.66, 0.68, 0.86], lift: [0.045, 0.045, 0.06], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.45 }, head: [1, 1, 1],
  env: { hemi: ['#ffffff', '#5a6ab0', 1.8], sun: ['#ffffff', 2.9], fill: 0.7, lamps: 1, envI: 0.4, fog: ['#1f4ab0', 30, 120], exp: 1.0 } };
export const LIGHTS = { dorm: LIGHT_DORM, studio: LIGHT_STUDIO };
export function dorm1996(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'dorm96'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const XL = -2.4, XR = 2.6, ZB = -2.1, ZF = 2.6, HC = 2.6;
  k.box(XR - XL + 4, 0.1, ZF - ZB + 4, M.wood, 0, -0.05, 0, { r: 0, cls: 'silhouette' }); { const c = k.mesh(new T.PlaneGeometry(3.2, 2.4), M.carpet, 0.2, 0.004, 0.3, { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false }); c.userData.noCheck = true; }
  k.box(XR - XL + 4, 0.12, ZF - ZB + 4, M.white, 0, HC + 0.06, 0, { r: 0 });
  // back wall with a window (right of the bed), side walls
  const WX0 = 0.9, WX1 = 2.1, WY0 = 1.0, WY1 = 2.1;
  k.box(WX0 - XL, HC, 0.14, M.wallD, (XL + WX0) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' }); k.box(XR - WX1, HC, 0.14, M.wallD, (WX1 + XR) / 2, HC / 2, ZB - 0.07, { r: 0, cls: 'silhouette' });
  k.box(WX1 - WX0, WY0, 0.14, M.wallD, (WX0 + WX1) / 2, WY0 / 2, ZB - 0.07, { r: 0 }); k.box(WX1 - WX0, HC - WY1, 0.14, M.wallD, (WX0 + WX1) / 2, (WY1 + HC) / 2, ZB - 0.07, { r: 0 });
  { const cx = (WX0 + WX1) / 2, cy = (WY0 + WY1) / 2, ww = WX1 - WX0, wh = WY1 - WY0; for (const [w, h, x, y] of [[ww + 0.12, 0.08, cx, WY0], [ww + 0.12, 0.08, cx, WY1], [0.08, wh, WX0, cy], [0.08, wh, WX1, cy], [0.04, wh, cx, cy]]) k.box(w, h, 0.1, M.white, x, y, ZB - 0.02, { r: 0.01 });
    const sky = k.mesh(new T.PlaneGeometry(ww * 2.5, wh * 2.2), basic(T, '#ffffff', { map: cache(T, 'dsky', () => canvasTex(T, 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4f9aff'); g.addColorStop(1, '#cfe6ff'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#5fae3e'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 64, h, 50 + (i % 3) * 14, 0, TAU); x.fill(); } })) }), cx, cy, ZB - 1.4, { ink: 'none', cast: false, keep: true }); hidden(sky); skip.push(sky);
    k.box(ww + 0.3, 0.05, 0.22, M.white, cx, WY0 - 0.04, ZB + 0.06, { r: 0.01 }); }
  for (const sx of [XL, XR]) k.box(0.14, HC, ZF - ZB, sx < 0 ? M.wallB : M.wallD, sx + Math.sign(sx) * 0.07, HC / 2, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  // posters
  [[-1.7, 1.75, 0], [-0.7, 1.85, 1], [0.25, 1.7, 2]].forEach(([x, y, i]) => { const p = k.mesh(new T.PlaneGeometry(0.6, 0.8), S({ map: posterTex(T, i), roughness: 0.6 }), x, y, ZB + 0.01, { ink: 'none', cast: false, rot: [0, 0, (i - 1) * 0.04] }); p.userData.noCheck = true; });
  // bed along the back wall: frame, mattress (top 0.52), blue duvet, pillow
  const BX = -0.9, BZ = ZB + 0.55, BW = 2.0, BD = 1.0, MT = 0.52;
  k.box(BW + 0.06, 0.3, BD + 0.06, M.woodD, BX, 0.15, BZ, { r: 0.02 }); k.box(0.06, 0.9, BD + 0.06, M.woodD, BX - BW / 2 - 0.03, 0.45, BZ, { r: 0.02 });
  k.box(BW, MT - 0.3, BD, M.pillow, BX, 0.3 + (MT - 0.3) / 2, BZ, { r: 0.05 }); k.box(BW * 0.72, 0.05, BD + 0.04, M.sheet, BX + BW * 0.14, MT + 0.02, BZ, { r: 0.025 });
  k.box(0.5, 0.12, 0.7, M.pillow, BX - BW / 2 + 0.32, MT + 0.07, BZ, { r: 0.05 });
  // dresser + 90s CRT TV at the front, screen facing -z (toward the bed)
  const TX = -0.4, TZ = ZF - 0.45, DH = 0.62; k.box(1.2, DH, 0.5, M.wood, TX, DH / 2, TZ, { r: 0.015 }); for (let i = 0; i < 2; i++) { k.box(1.1, 0.24, 0.02, M.woodD, TX, 0.18 + i * 0.29, TZ - 0.26, { r: 0.005 }); k.box(0.16, 0.03, 0.03, M.gold, TX, 0.18 + i * 0.29, TZ - 0.28, { r: 0.005 }); }
  const tv = new T.Group(); tv.position.set(TX, DH, TZ); tv.rotation.y = Math.PI + 0.12; root.add(tv); tv.userData.keep = true; { const kt = makeKit(T, tv);
    kt.box(0.66, 0.52, 0.5, M.tvBody, 0, 0.26, -0.05, { r: 0.04, p: tv }); kt.box(0.5, 0.38, 0.3, M.tvBody, 0, 0.24, -0.38, { r: 0.06, p: tv }); kt.box(0.6, 0.47, 0.02, M.black, 0, 0.27, 0.2, { r: 0.02, p: tv });
    for (let i = 0; i < 3; i++) kt.cyl(0.012, 0.012, 0.02, M.plastic, 0.26, 0.1 + i * 0.04, 0.205, { rot: [Math.PI / 2, 0, 0], seg: 8, p: tv });
    kt.cyl(0.004, 0.004, 0.45, M.steel, -0.12, 0.7, -0.2, { rot: [0, 0, 0.5], seg: 4, p: tv }); kt.cyl(0.004, 0.004, 0.45, M.steel, 0.12, 0.7, -0.2, { rot: [0, 0, -0.5], seg: 4, p: tv }); }
  const scr = canvasTex(T, 640, 480), sm = new T.MeshBasicMaterial({ map: scr, toneMapped: false }), screen = new T.Mesh(new T.PlaneGeometry(0.5, 0.375), sm); screen.position.set(0, 0.275, 0.213); tv.add(screen); hidden(screen); skip.push(screen);
  const glow = new T.PointLight('#8ab4ff', 0, 3.5, 2); glow.position.set(0, 0.3, 0.6); tv.add(glow); glow.userData.k = 0.0; lamps.push(glow);
  tv.userData.screen = (fn) => { const x = scr.userData.ctx; x.save(); fn(x, 640, 480); x.restore(); scr.needsUpdate = true; };
  // desk on the right wall with a lamp; calculator spot
  const DX = XR - 0.38, DZ = 0.2, DT = 0.74; k.box(0.7, 0.04, 1.3, M.wood, DX, DT - 0.02, DZ, { r: 0.01 }); for (const sz of [-0.6, 0.6]) k.box(0.62, DT - 0.04, 0.04, M.woodD, DX, (DT - 0.04) / 2, DZ + sz, { r: 0.005 });
  { k.cyl(0.07, 0.08, 0.02, M.black, DX + 0.12, DT + 0.01, DZ - 0.45, { seg: 12 }); k.cyl(0.01, 0.01, 0.36, M.black, DX + 0.12, DT + 0.19, DZ - 0.45, { seg: 6 }); k.cyl(0.06, 0.12, 0.12, S({ color: '#ff5a3a', roughness: 0.4, side: T.DoubleSide }), DX + 0.08, DT + 0.36, DZ - 0.42, { seg: 14, open: true, rot: [0, 0, 0.5] });
    for (let i = 0; i < 3; i++) k.box(0.22, 0.03, 0.3, [M.red, M.blue, M.yellow][i], DX + 0.05, DT + 0.015 + i * 0.03, DZ + 0.4, { r: 0.004, rot: [0, 0.2 * i, 0] }); }
  // sneakers, a bin, a ceiling lamp
  for (const sx of [0, 0.16]) k.box(0.11, 0.09, 0.28, M.white, 0.6 + sx, 0.045, -0.9, { r: 0.04 }); k.cyl(0.13, 0.11, 0.32, M.blue, XR - 0.3, 0.16, 1.6, { seg: 12, open: true });
  { const lb = k.sph(0.12, GL(T, '#fff4d8', 1.8), 0.2, HC - 0.2, 0.2, { cast: false }); lb.userData.noCheck = true; const pl = new T.PointLight('#ffe6c0', 1, 8, 2); pl.position.set(0.2, HC - 0.35, 0.2); pl.userData.k = 0.6; root.add(pl); lamps.push(pl); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { bed: V(0.0, MT, BZ + BD / 2 - 0.12), bedFloor: V(0.0, 0, BZ + BD / 2 + 0.28), tv: tv.localToWorld(V(0, 0.275, 0.22)).sub(root.position), tvCam: V(TX + 0.05, DH + 0.3, TZ - 0.75), desk: V(DX, DT, DZ), calc: V(DX - 0.05, DT, DZ), book: V(-0.55, MT + 0.05, BZ + 0.1) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_DORM)), sunDir: new T.Vector3(0.35, 0.8, -0.5).normalize(), lamps, skipTone: skip, fog: LIGHT_DORM.env.fog, noClouds: true, marks, tv, kind: 'dorm1996',
    update(t, s = {}) { const on = s.tvOn ?? 1; glow.userData.k = 0.9 * on * (0.85 + 0.15 * Math.sin(t * 13)); } });
  return root; }

function cycTex(T) { return cache(T, 'cyc', () => canvasTex(T, 1024, 1024, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#4f8aff'); g.addColorStop(1, '#0f2f9a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,0)'; x.beginPath(); x.moveTo(w / 2, h * 0.45); x.arc(w / 2, h * 0.45, w, i * TAU / 24, (i + 1) * TAU / 24); x.fill(); }
  for (const [r, c] of [[300, '#d8282a'], [216, '#ffffff'], [138, '#1f4ab0']]) { x.fillStyle = c; x.beginPath(); x.arc(w / 2, h * 0.36, r, 0, TAU); x.fill(); }
  x.lineWidth = 14; x.strokeStyle = INK; x.beginPath(); x.arc(w / 2, h * 0.36, 300, 0, TAU); x.stroke(); x.font = FONT(120); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeText('POINTS', w / 2, h * 0.36); x.fillStyle = '#ffffff'; x.fillText('POINTS', w / 2, h * 0.36);
  const r = K.rng(5); for (let i = 0; i < 160; i++) { x.fillStyle = ['#ffd23a', '#ff4a6a', '#ffffff', '#3ad8ff'][i % 4]; x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 3); x.fillRect(-8, -3, 16, 6); x.restore(); } })); }
export function adStudio1996(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'studio96'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  k.box(30, 0.1, 30, S({ color: '#2a5ad8', roughness: 0.6 }), 0, -0.05, 0, { r: 0, cls: 'silhouette' });
  const cyc = new T.CylinderGeometry(6, 6, 9, 40, 1, true, Math.PI - 1.0, 2.0); const cm = k.mesh(cyc, basic(T, '#ffffff', { map: cycTex(T), side: T.BackSide }), 0, 4.0, 2.0, { ink: 'none', cast: false, keep: true }); hidden(cm); skip.push(cm);
  for (const [sx, c] of [[-0.8, M.red], [0.8, M.yellow]]) { k.cyl(0.32, 0.36, 0.9, M.white, sx, 0.45, -0.2, { seg: 24 }); k.cyl(0.36, 0.36, 0.05, c, sx, 0.92, -0.2, { seg: 24 }); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { teen: V(0, 0, 0.3), pedL: V(-0.8, 0.95, -0.2), pedR: V(0.8, 0.95, -0.2), back: V(0, 2.0, -3.9) };
  root.userData = Object.assign(root.userData, { indoor: true, light: JSON.parse(JSON.stringify(LIGHT_STUDIO)), sunDir: new T.Vector3(0.3, 0.8, 0.6).normalize(), lamps, skipTone: skip, fog: LIGHT_STUDIO.env.fog, noClouds: true, marks, kind: 'adStudio1996', update() {} });
  return root; }

// ================================================================ PROPS ================================================================
export function jumpJet(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'jumpJet'; const k = makeKit(T, g);
  const body = new T.Group(); g.add(body); body.position.y = 1.55;
  // fuselage along z (nose +z), length ~14
  const prof = [[0, -6.6], [0.42, -6.2], [0.62, -5.0], [0.78, -3.0], [0.98, -1.0], [1.02, 1.0], [0.92, 2.6], [0.7, 4.0], [0.42, 5.4], [0.12, 6.8], [0, 7.0]];
  const lat = new T.LatheGeometry(prof.map(([r, z]) => new T.Vector2(r, z)), 20); lat.rotateX(Math.PI / 2); lat.rotateX(Math.PI); lat.scale(1, 0.9, 1); k.mesh(lat, M.jet, 0, 0, 0, { p: body, ink: 'box' });
  // spine hump + canopy (tinted, opens)
  { const hump = new T.SphereGeometry(1, 16, 10); hump.scale(0.7, 0.55, 3.2); k.mesh(hump, M.jet, 0, 0.55, -0.4, { p: body, ink: 'box' }); }
  const canG = new T.Group(); canG.position.set(0, 0.62, 3.6); body.add(canG); canG.userData.keep = true;
  { const cg = new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2); cg.scale(0.48, 0.55, 1.35); const m = new T.Mesh(cg, M.canopy); m.position.set(0, 0, 0.3); m.castShadow = true; canG.add(m); }
  // intakes either side of the cockpit
  for (const sx of [-1, 1]) { const ig = new T.CylinderGeometry(0.62, 0.7, 2.6, 16, 1, true); ig.rotateX(Math.PI / 2); k.mesh(ig, M.jetD, sx * 0.95, 0.05, 1.9, { p: body, ink: 'box' }); const lip = new T.TorusGeometry(0.62, 0.07, 6, 18); k.mesh(lip, M.jetL, sx * 0.95, 0.05, 3.2, { p: body, ink: 'none' }); k.mesh(new T.CircleGeometry(0.6, 16), M.black, sx * 0.95, 0.05, 2.9, { p: body, ink: 'none' }); }
  // shoulder wings with anhedral, tailplane, fin
  const wingShape = new T.Shape(); wingShape.moveTo(0, 1.6); wingShape.lineTo(4.6, -0.6); wingShape.lineTo(4.7, -1.4); wingShape.lineTo(0, -1.9); wingShape.closePath();
  for (const sx of [-1, 1]) { const wg = new T.ExtrudeGeometry(wingShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); wg.rotateX(Math.PI / 2); if (sx < 0) wg.scale(-1, 1, 1); const w = k.mesh(wg, M.jet, 0, 0.72, -0.2, { p: body, rot: [0, 0, sx * -0.2], ink: 'box' });
    k.cyl(0.07, 0.09, 1.0, M.jetD, sx * 4.35, 0.0, -0.9, { p: body, seg: 8 }); k.cyl(0.12, 0.12, 0.12, M.tyre, sx * 4.35, -0.55, -0.9, { p: body, rot: [0, 0, Math.PI / 2], seg: 12 }); }
  const tp = new T.Shape(); tp.moveTo(0, 0.4); tp.lineTo(2.3, -0.9); tp.lineTo(2.3, -1.3); tp.lineTo(0, -1.4); tp.closePath();
  for (const sx of [-1, 1]) { const tg = new T.ExtrudeGeometry(tp, { depth: 0.1, bevelEnabled: false }); tg.rotateX(Math.PI / 2); if (sx < 0) tg.scale(-1, 1, 1); k.mesh(tg, M.jet, 0, 0.2, -5.0, { p: body, rot: [0, 0, sx * 0.25], ink: 'box' }); }
  { const fs = new T.Shape(); fs.moveTo(0, 0); fs.lineTo(-2.2, 0); fs.lineTo(-3.0, 2.3); fs.lineTo(-2.2, 2.3); fs.closePath(); const fg = new T.ExtrudeGeometry(fs, { depth: 0.12, bevelEnabled: false }); fg.rotateY(Math.PI / 2); k.mesh(fg, M.jet, 0.06, 0.5, -3.6, { p: body, ink: 'box' }); }
  // roundels (invented: a plain grey-blue circle) and a number
  for (const sx of [-1, 1]) { const r = k.mesh(new T.CircleGeometry(0.4, 20), S({ color: '#2a4a8a', roughness: 0.6 }), sx * 1.0, 0.25, -1.0, { p: body, rot: [0, sx * Math.PI / 2, 0], ink: 'none' }); r.userData.noCheck = true; const r2 = k.mesh(new T.CircleGeometry(0.2, 20), S({ color: '#e8eef6', roughness: 0.6 }), sx * 1.01, 0.25, -1.0, { p: body, rot: [0, sx * Math.PI / 2, 0], ink: 'none' }); r2.userData.noCheck = true; }
  // four swivelling nozzles (two each side), flame cones + heat shimmer sprites
  const NZ = [[1.08, -0.35, 1.2], [1.08, -0.35, -1.1]].flatMap(([x, y, z]) => [[x, y, z], [-x, y, z]]), nozzles = [], flames = [];
  const flameTex = cache(T, 'flame', () => canvasTex(T, 128, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,.8)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = gr; x.beginPath(); x.moveTo(w * 0.2, 0); x.lineTo(w * 0.8, 0); x.lineTo(w / 2, h); x.closePath(); x.fill(); }));
  const shimTex = cache(T, 'shim', () => canvasTex(T, 128, 128, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }));
  for (const [x, y, z] of NZ) { const pv = new T.Group(); pv.position.set(x, y, z); body.add(pv); pv.userData.keep = true;
    const ng = new T.CylinderGeometry(0.28, 0.34, 0.7, 14, 1, true); ng.translate(0, -0.35, 0); const nm = new T.Mesh(ng, M.nozzle); nm.castShadow = true; pv.add(nm);
    const fl = new T.Mesh(new T.PlaneGeometry(0.5, 1.6), new T.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.AdditiveBlending })); fl.position.y = -1.5; pv.add(fl); hidden(fl);
    const fl2 = fl.clone(); fl2.rotation.y = Math.PI / 2; pv.add(fl2); hidden(fl2);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: shimTex, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(1.4, 1.4, 1); sp.position.y = -2.4; pv.add(sp); hidden(sp);
    nozzles.push(pv); flames.push([fl, fl2, sp]); }
  // landing gear (tandem + outriggers above) and a nose probe
  const gear = new T.Group(); body.add(gear); gear.userData.keep = true; { const kg = makeKit(T, gear); for (const z of [3.0, -1.8]) { kg.cyl(0.08, 0.08, 1.0, M.jetD, 0, -0.95, z, { p: gear, seg: 8 }); kg.cyl(0.28, 0.28, 0.24, M.tyre, 0, -1.3, z, { p: gear, rot: [0, 0, Math.PI / 2], seg: 16 }); } }
  k.cyl(0.03, 0.03, 0.9, M.jetD, 0, 0.15, 7.2, { p: body, rot: [Math.PI / 2, 0, 0], seg: 6 });
  g.traverse(q => { if (q.isMesh) q.userData.keep = true; });
  g.userData.marks = { nose: new T.Vector3(0, 1.6, 7.0), cockpit: new T.Vector3(0, 2.3, 3.9), nozzles: NZ.map(([x, y, z]) => new T.Vector3(x, y + 1.55, z)) };
  g.userData.st = { nozzle: 1, glow: 0, gear: 1, canopy: 0, t: 0 };
  g.userData.set = (st) => { const s = Object.assign(g.userData.st, st); const a = lerp(Math.PI / 2 * 0.95, 0, s.nozzle);
    nozzles.forEach((pv, i) => { pv.rotation.x = -a; const [f1, f2, sp] = flames[i], fk = s.glow * (0.85 + 0.15 * Math.sin(s.t * 47 + i * 1.7)); f1.visible = f2.visible = sp.visible = s.glow > 0.02; f1.scale.set(1, fk, 1); f2.scale.set(1, fk, 1); f1.position.y = f2.position.y = -0.7 - 0.8 * fk; sp.material.opacity = 0.6 * s.glow; sp.scale.setScalar(1.2 + 0.4 * Math.sin(s.t * 9 + i)); });
    gear.visible = s.gear > 0.05; gear.position.y = (1 - s.gear) * 0.9; canG.position.set(0, 0.62 + 0.3 * s.canopy, 3.6 - 2.1 * s.canopy); canG.rotation.x = -0.12 * s.canopy; };
  g.userData.set({}); return g; }

function canTex(T) { return cache(T, 'can', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#1f4ab0'; x.fillRect(0, 0, w, h); x.fillStyle = '#123a8a'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18);
  for (const cx of [w * 0.25, w * 0.75]) { for (const [r, c] of [[70, '#d8282a'], [50, '#ffffff'], [32, '#1f4ab0']]) { x.fillStyle = c; x.beginPath(); x.arc(cx, h / 2, r, 0, TAU); x.fill(); } x.fillStyle = '#ffffff'; x.font = FONT(26); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COLA', cx, h / 2); }
  x.fillStyle = '#ffd23a'; x.font = FONT(30); x.textAlign = 'center'; x.fillText('POINTS', w / 2, h - 34); x.fillText('POINTS', 0, h - 34); x.fillText('POINTS', w, h - 34); })); }
export function colaCan(T) { const M = mats(T), g = new T.Group(); g.name = 'colaCan'; const k = makeKit(T, g); const tex = canTex(T);
  k.cyl(0.033, 0.033, 0.106, S({ map: tex, roughness: 0.3, metalness: 0.4 }), 0, 0.061, 0, { p: g, seg: 24 }); k.cyl(0.028, 0.033, 0.008, M.steel, 0, 0.118, 0, { p: g, seg: 20 }); k.cyl(0.033, 0.028, 0.008, M.steel, 0, 0.004, 0, { p: g, seg: 20 });
  g.traverse(q => { q.userData.keep = true; }); return g; }

function chequeTex(T, o) { return canvasTex(T, 1300, 580, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e8f4ff'); g.addColorStop(1, '#cfe6d8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#1f4ab0'; x.lineWidth = 16; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 3; x.strokeRect(34, 34, w - 68, h - 68);
  x.fillStyle = '#1f3a6a'; x.font = FONT(40); x.textAlign = 'left'; x.fillText('FIRST STUDENT BANK', 64, 96); x.textAlign = 'right'; x.font = FONT(34); x.fillText('1996', w - 70, 96);
  x.textAlign = 'left'; x.font = FONT(34, 600); x.fillStyle = '#3a4a6a'; x.fillText('PAY TO THE', 64, 200); x.fillText('ORDER OF', 64, 240);
  x.font = FONT(64); x.fillStyle = INK; x.fillText(o.to || 'PEPSI', 290, 232); x.strokeStyle = '#3a4a6a'; x.lineWidth = 3; x.beginPath(); x.moveTo(280, 250); x.lineTo(820, 250); x.stroke();
  x.fillStyle = '#ffffff'; x.strokeStyle = '#1f4ab0'; x.lineWidth = 8; x.beginPath(); x.roundRect(850, 150, 390, 120, 16); x.fill(); x.stroke();
  x.fillStyle = '#d8261c'; x.font = FONT(84); x.textAlign = 'center'; x.fillText(o.amount || '$700,008.50', 1045, 240, 370);
  x.fillStyle = '#3a4a6a'; x.textAlign = 'left'; x.font = FONT(32, 600); x.fillText(o.words || 'SEVEN HUNDRED THOUSAND EIGHT & 50/100 DOLLARS', 64, 340, w - 130);
  x.beginPath(); x.moveTo(60, 352); x.lineTo(w - 60, 352); x.stroke(); x.font = FONT(30, 600); x.fillText('FOR: ONE (1) JUMP JET', 64, 470);
  x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.moveTo(760, 470); for (let i = 0; i < 14; i++) x.quadraticCurveTo(780 + i * 32, 420 + (i % 2) * 70, 800 + i * 32, 460); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(740, 490); x.lineTo(1230, 490); x.stroke(); }); }
export function cheque(T, o = {}) { const g = new T.Group(); g.name = 'cheque'; const W = o.w ?? 1.3, H = W * 580 / 1300;
  const geo = new T.PlaneGeometry(W, H, 20, 6), p0 = geo.attributes.position.array.slice(); const front = new T.Mesh(geo, new T.MeshStandardMaterial({ map: chequeTex(T, o), roughness: 0.6, side: T.FrontSide }));
  const back = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#dfe8f0', roughness: 0.7, side: T.BackSide })); front.castShadow = true; g.add(front, back); g.traverse(q => { q.userData.keep = true; });
  g.userData.size = [W, H];
  g.userData.set = ({ flap = 0, t = 0 } = {}) => { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = p0[i], y = p0[i + 1], e = Math.abs(x) / (W / 2); p[i + 2] = flap * (0.05 * Math.sin(x * 4 - t * 14) * e * e + 0.025 * Math.sin(y * 9 + t * 11) * e); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  return g; }

function pageTex(T, side) { return cache(T, 'page' + side, () => canvasTex(T, 1024, 1366, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h);
  if (side === 'cover') { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f5ad8'); g.addColorStop(1, '#0a2a7a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (const [r, c] of [[260, '#d8282a'], [190, '#ffffff'], [120, '#1f4ab0']]) { x.fillStyle = c; x.beginPath(); x.arc(w / 2, h * 0.4, r, 0, TAU); x.fill(); }
    x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.strokeStyle = INK; x.strokeText('POINTS', w / 2, h * 0.4); x.fillStyle = '#ffffff'; x.fillText('POINTS', w / 2, h * 0.4);
    x.fillStyle = '#ffd23a'; x.font = FONT(96); x.fillText('CATALOGUE', w / 2, h * 0.74); x.font = FONT(56); x.fillText('SUMMER 1996', w / 2, h * 0.84); return; }
  x.fillStyle = INK; x.font = FONT(64); x.textAlign = 'left'; x.fillText('HOW TO GET STUFF', 70, 110);
  const items = [['T-SHIRT', '#ff5a3a'], ['SHADES', '#ffd23a'], ['JACKET', '#3ad86a'], ['BAG', '#3a8aff']];
  items.forEach(([n, c], i) => { const cx = 70 + (i % 2) * 460, cy = 170 + Math.floor(i / 2) * 290; x.fillStyle = c; x.beginPath(); x.roundRect(cx, cy, 200, 200, 24); x.fill(); x.fillStyle = INK; x.font = FONT(46); x.fillText(n, cx + 220, cy + 80); x.font = FONT(36, 600); x.fillText('POINTS', cx + 220, cy + 140); });
  x.fillStyle = '#5a5a66'; x.font = FONT(19, 500); const r = K.rng(4), lines = 18;
  for (let i = 0; i < lines; i++) { const y = 800 + i * 28; if (i === 9) continue; let s = ''; for (let j = 0; j < 16; j++) s += ['points', 'offer', 'void', 'where', 'prohibited', 'allow', 'weeks', 'delivery', 'must', 'include', 'proof', 'of', 'purchase', 'subject', 'to', 'rules'][Math.floor(r() * 16)] + ' '; x.fillText(s, 70, y, w - 140); }
  x.fillStyle = '#3a3a44'; x.font = FONT(21, 800); x.fillText('Short of points? Buy extra points for 10 CENTS each.', 70, 800 + 9 * 28, w - 140); })); }
export function catalogue(T) { const M = mats(T), g = new T.Group(); g.name = 'catalogue'; const W = 0.21, H = 0.28;
  const pg = (tex, x, side) => { const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side })); m.position.set(x, H / 2, 0); return m; };
  const right = pg(pageTex(T, 'inside'), W / 2, T.FrontSide); right.position.z = 0.001; g.add(right);
  const leftG = new T.Group(); g.add(leftG); const cover = pg(pageTex(T, 'cover'), W / 2, T.FrontSide); cover.position.z = 0.003; leftG.add(cover); const inner = pg(null, W / 2, T.BackSide); inner.material.color.set('#f4f0e2'); inner.position.z = 0.002; leftG.add(inner);
  const back = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ color: '#1f4ab0', roughness: 0.7, side: T.BackSide })); back.position.set(W / 2, H / 2, 0); g.add(back);
  // the "10 cents" line: highlight bar on the page and an enlarged copy that lifts off
  const hiY = H - (800 + 9 * 28 - 8) / 1366 * H, hiM = new T.MeshBasicMaterial({ color: '#ffe23a', transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false });
  const hi = new T.Mesh(new T.PlaneGeometry(W * 0.9, 0.009), hiM); hi.position.set(W / 2, hiY, 0.0015); g.add(hi); hi.userData.inkClass = 'hidden';
  const zoomT = canvasTex(T, 640, 256, (x, w, h) => { x.fillStyle = '#ffe23a'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); x.fillStyle = INK; x.font = FONT(64); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Extra points:', w / 2, h * 0.3, w - 40); x.fillStyle = '#d8261c'; x.font = FONT(84); x.fillText('10 CENTS each', w / 2, h * 0.7, w - 40); });
  const zoom = new T.Mesh(new T.PlaneGeometry(W * 0.62, W * 0.62 / 2.5), new T.MeshBasicMaterial({ map: zoomT, transparent: true, toneMapped: false, depthWrite: false })); zoom.position.set(W / 2, hiY, 0.002); g.add(zoom); hidden(zoom);
  g.traverse(q => { q.userData.keep = true; }); g.userData.size = [W, H]; g.userData.hiY = hiY;
  g.userData.set = ({ open = 0, hi: h = 0, zoom: z = 0 } = {}) => { leftG.rotation.y = -Math.PI * 0.97 * sstep(0, 1, open); hiM.opacity = 0.75 * clamp(h * 1.3); hi.scale.x = Math.max(0.001, clamp(h * 1.6)); hi.position.x = W / 2 - W * 0.45 * (1 - clamp(h * 1.6));
    zoom.visible = z > 0.01; const s = lerp(1, 1.12, sstep(0, 1, z)); zoom.scale.setScalar(s); zoom.position.set(W / 2, hiY + 0.02 * sstep(0, 1, z), 0.002 + 0.05 * sstep(0, 1, z)); zoom.material.opacity = clamp(z * 3); };
  g.userData.set({}); return g; }

export function calculator(T) { const M = mats(T), g = new T.Group(); g.name = 'calculator'; const k = makeKit(T, g);
  k.box(0.09, 0.016, 0.16, M.dark, 0, 0.008, 0, { p: g, r: 0.006 }); k.box(0.076, 0.004, 0.03, S({ color: '#9aa890', roughness: 0.4 }), 0, 0.017, -0.055, { p: g, r: 0.002, ink: 'none' });
  const lcdT = canvasTex(T, 512, 160), lcd = new T.Mesh(new T.PlaneGeometry(0.072, 0.024), new T.MeshBasicMaterial({ map: lcdT, toneMapped: false })); lcd.rotation.x = -Math.PI / 2; lcd.position.set(0, 0.0195, -0.055); g.add(lcd); hidden(lcd);
  const keys = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const kk = k.box(0.015, 0.006, 0.012, j === 4 && i === 3 ? M.red : i === 3 ? S({ color: '#ff9a3a', roughness: 0.4 }) : M.plastic, -0.0285 + i * 0.019, 0.019, -0.02 + j * 0.019, { p: g, r: 0.002 }); keys.push(kk); }
  let cur = null; g.traverse(q => { q.userData.keep = true; });
  g.userData.set = ({ text = '0', key = -1 } = {}) => { if (cur !== text) { cur = text; const x = lcdT.userData.ctx; x.fillStyle = '#b8c8a8'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#1a2a1a'; x.font = '700 104px "Courier New", monospace'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(text, 496, 86, 490); lcdT.needsUpdate = true; }
    keys.forEach((kk, i) => { kk.position.y = i === key ? 0.0165 : 0.019; }); };
  g.userData.set({}); return g; }

export function briefcase(T) { const M = mats(T), g = new T.Group(); g.name = 'briefcase'; const k = makeKit(T, g), W = 0.46, D = 0.34, Hh = 0.07;
  k.box(W, Hh, D, M.leather, 0, Hh / 2, 0, { p: g, r: 0.01 }); k.box(W - 0.03, 0.005, D - 0.03, S({ color: '#3a1a10', roughness: 0.8 }), 0, Hh - 0.004, 0, { p: g, r: 0, ink: 'none' });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { k.box(0.1, 0.035, 0.145, M.cash, -0.165 + i * 0.11, Hh + 0.012, -0.075 + j * 0.155, { p: g, r: 0.004 }); k.box(0.102, 0.036, 0.02, S({ color: '#f4e8c0', roughness: 0.7 }), -0.165 + i * 0.11, Hh + 0.012, -0.075 + j * 0.155, { p: g, r: 0.002 }); }
  const lid = new T.Group(); lid.position.set(0, Hh, -D / 2); g.add(lid); const kl = makeKit(T, lid); kl.box(W, 0.05, D, M.leather, 0, 0.025, D / 2, { p: lid, r: 0.01 }); kl.box(0.12, 0.03, 0.02, M.gold, 0, 0.02, D + 0.005, { p: lid, r: 0.005 });
  g.traverse(q => { q.userData.keep = true; }); g.userData.set = ({ open = 1 } = {}) => { lid.rotation.x = -1.9 * open; }; g.userData.set({}); return g; }

export function priceTag(T, text = '$ TENS OF MILLIONS', o = {}) { const g = new T.Group(); g.name = 'priceTag'; const W = o.w ?? 2.4, H = W * 0.42;
  const tx = canvasTex(T, 1024, 430, (x, w, h) => { x.fillStyle = '#fff6d8'; x.beginPath(); x.moveTo(110, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(110, h); x.lineTo(0, h / 2); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 14; x.stroke();
    x.fillStyle = INK; x.beginPath(); x.arc(80, h / 2, 26, 0, TAU); x.fill(); x.fillStyle = '#d8261c'; x.font = FONT(o.fs ?? 112); x.textAlign = 'center'; x.textBaseline = 'middle';
    const ws = text.split('|'); ws.forEach((s, i) => x.fillText(s, 580, h / 2 + (i - (ws.length - 1) / 2) * 130, 820)); });
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide, toneMapped: false })); m.position.set(W * 0.42, -H * 0.5, 0); g.add(m);
  const str = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 1, 4), new T.MeshBasicMaterial({ color: INK })); str.position.set(-W * 0.04, 0, 0); g.add(str); g.userData.string = str; hidden(g); return g; }

export function tshirt(T, color = '#ff5a3a') { const g = new T.Group(); const s = new T.Shape(); s.moveTo(-0.12, 0.3); s.lineTo(-0.3, 0.2); s.lineTo(-0.24, 0.08); s.lineTo(-0.16, 0.12); s.lineTo(-0.16, -0.3); s.lineTo(0.16, -0.3); s.lineTo(0.16, 0.12); s.lineTo(0.24, 0.08); s.lineTo(0.3, 0.2); s.lineTo(0.12, 0.3); s.quadraticCurveTo(0, 0.22, -0.12, 0.3);
  const k = makeKit(T, g); k.ext(s, 0.04, S({ color, roughness: 0.8 }), 0, 0, 0, { p: g, bevel: 0.01 }); const d = k.mesh(new T.CircleGeometry(0.08, 20), S({ map: canTex(T), roughness: 0.6 }), 0, 0.02, 0.031, { p: g, ink: 'none' }); g.traverse(q => { q.userData.keep = true; }); return g; }
export function sunglasses(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); for (const sx of [-1, 1]) { const l = new T.CircleGeometry(0.035, 20); l.scale(1.3, 1, 1); k.mesh(l, S({ color: '#10141c', roughness: 0.1, metalness: 0.6, side: T.DoubleSide }), sx * 0.05, 0, 0, { p: g, ink: 'none' }); k.box(0.006, 0.006, 0.13, M.black, sx * 0.095, 0.01, -0.065, { p: g, r: 0 }); }
  k.box(0.03, 0.008, 0.006, M.black, 0, 0.012, 0, { p: g, r: 0 }); g.traverse(q => { q.userData.keep = true; }); return g; }

// ================================================================ HOOK ================================================================
// frame 1 (school, env 'day'): low, front three-quarter on John on the lawn holding the cheque up; the jet descending behind him, upper left.
export const HOOK = { john: [3.0, 0, 2.0], jet: [-36, 0, 12.5], jetYaw: Math.PI / 2 - 0.75, ry: Math.PI / 2 - 0.1 };
export const HOOK_CAM = { tg: [3.0, 1.5, 2.15], w: 2.0, yaw: 104, elev: -8, fov: 30 };
export function hookCam(G, tl) { const Vc = G.position.constructor, k = clamp(tl / 2.2, -1, 1);
  return { tg: G.localToWorld(new Vc(HOOK_CAM.tg[0] + 0.12 * k, HOOK_CAM.tg[1] + 0.02 * k, HOOK_CAM.tg[2])), w: HOOK_CAM.w - 0.35 * k, yaw: HOOK_CAM.yaw - 2.5 * k, elev: HOOK_CAM.elev + 1.5 * k, fov: HOOK_CAM.fov }; }
// the jet's height in the hook: already descending in frame 1, settling into a hover
export const hookJetY = (tl) => 12.2 - 3.0 * sstep(-0.8, 2.6, tl) + 0.3 * Math.sin(tl * 2.2);
export function hookStage(tl, ctx) { const { G, john: J, jet, cheque: C, cam } = ctx, Vc = G.position.constructor, W = (a) => G.localToWorld(new Vc(a[0], a[1], a[2]));
  const jp = W(HOOK.jet); jp.y += hookJetY(tl); jp.z -= 1.5 * Math.sin(tl * 0.6); jet.visible = true; jet.position.copy(jp); jet.rotation.set(0.04 * Math.sin(tl * 1.6), HOOK.jetYaw + 0.05 * Math.sin(tl * 0.9), 0.05 * Math.sin(tl * 1.3)); jet.userData.set({ nozzle: 1, glow: 1, gear: 1, canopy: 0, t: tl });
  const pj = W(HOOK.john), lift = sstep(-0.3, 0.5, tl), bob = 0.02 * Math.sin(tl * 5.5);
  const hl = [-0.47, 1.1 + 0.1 * lift + bob, 0.34], hr = [0.47, 1.12 + 0.1 * lift - bob, 0.34];
  J.place(cam, pj, ctx.ry ?? HOOK.ry, 'idle', ctx.expr ?? [[0, 'grin']], tl, { still: true, k2cam: 0.5, hl, hr, grip: 0.2, look3d: 0.75 });
  if (C) { C.visible = true; const a = J.root.localToWorld(new Vc(...hl)), b = J.root.localToWorld(new Vc(...hr)), m = a.clone().lerp(b, 0.5); m.y += 0.0; C.position.copy(m).addScaledVector(new Vc(Math.sin(J.root.rotation.y), 0, Math.cos(J.root.rotation.y)), 0.03); C.rotation.set(-0.08, J.root.rotation.y, (a.y - b.y) * 0.8); C.userData.set({ flap: 1, t: tl }); }
  return { jet: jp }; }
