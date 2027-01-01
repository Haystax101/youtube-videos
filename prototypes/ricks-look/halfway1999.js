// READY: looks cast(PEOPLE loadCast person wearHat cowboyHat) townSign stepLadder brush paintPot cheque crate crt whiteboard jar usMap beanbag cow valley office hall popCard
// halfway1999.js: ep 079 "The strangest name change ever: a town renamed after a website" (Halfway, Oregon, Dec 1999), part A (builder A).
// Studio-finish sets for the town.html page (077 pizza.html lineage, 3D people), plain MeshStandard paint that studio.js lays scanned
// surfaces over, canvas text, bevelled shapes (interiors.js makeKit). 1 unit = 1 m, y up, floor y = 0. Every update / setter is a pure
// function of its arguments. "HALF.COM" appears only as plain text (the story); no real logos anywhere (the buyer is never shown here).
//
//   import * as Z from '../../prototypes/ricks-look/halfway1999.js';
// ---- LIGHT ----
//   Z.looks(T) -> { valley, office, hall }: LOOK kinds (Object.assign(X.LOOK, Z.looks(THREE)); X.makeEnv() after).
//     valley: clear mountain morning, sun high from +x+z. office: 1999 start-up loft, sun through the -x windows. hall: warm wooden town hall,
//     late sun through the +x windows.
// ---- CAST (3D people, generic Rocketbox faces, not likenesses) ----
//   Z.PEOPLE roles: painter (THE SIGN PAINTER, our hook person), founder (20s, 90s windbreaker; says "Become America's first dot com city!"),
//   farmer (old farmer, wears Z.cowboyHat; says "Well, I never. We're a website now!"), mayor, delivery (crate carrier), folk [8] (townsfolk),
//   kid [3] (school kids).  await Z.loadCast(T, P3, ['painter', 'folk:*', ...]); Z.person(T, makeSticky, P3, role, { i }) -> P3 person.
//   The farmer comes with his hat on: person(...,'farmer') calls Z.wearHat; c.wornHat is the hat Group (a child of the head bone, so it follows
//   the settled pose by itself; c.wornHat.userData.brim(local) -> world point on the brim front for a hand that tips it).
// ---- PROPS ----
//   Z.townSign(T, { kind: 'old' | 'new' })  the wooden welcome sign on two posts, origin on the ground between the posts, face +z.
//     Board 2.6 x 1.2, centre y 2.05 (kind 'new': 3.8 x 1.7, centre 2.35). userData.set({ cover 0..1 (the WAY of HALFWAY painted out, a
//     brush swipe left to right), com 0..1 (".COM" painted in letter by letter), wet 0..1 (fresh-paint gloss), mode 'old' | 'half' })
//     'old' sign: cover 0 com 0 = WELCOME TO / HALFWAY / OREGON; cover 1 com 1 = WELCOME TO / HALF.COM / OREGON.  'new' sign: always
//     WELCOME TO / HALF.COM / AMERICA'S FIRST DOT COM CITY (set({ mode: 'legal' }) shows HALFWAY on it instead, for the ending).
//     userData.tip(st) -> local point of the brush tip on the board face for that state; userData.board (the board Group, for raising it:
//     its local y = 0 sits at the bracket height), userData.W / H / CY (board width, height, centre height), userData.word [x0, x1] local
//     span of the big word, userData.face (z of the board's front face).
//   Z.stepLadder(T)   wooden platform step-ladder, origin on the ground under the platform centre; you stand on the platform (top y
//     userData.top = 0.92, 0.5 wide in x, 0.34 deep in z) facing +z... or any way: the guard rail wraps three sides (open at +z, where the
//     treads climb). userData.rails: local points on the guard rail top (left, right, back) for a free hand. Feet: put the person's root at
//     (platform centre, top) and they stand on it.
//   Z.brush(T)        a sign-painter's brush: bristle tip at the origin, handle along +y (0.3 m); userData.grip local (0, 0.19, 0).
//   Z.paintPot(T, col) a small paint tin (0.12 across) with a wire handle; origin bottom centre; userData.grip local top of the handle.
//   Z.cheque(T, { amount, to, from, w }) giant presentation cheque (default w 1.3), face +z, origin centre; userData.set({ flap, t });
//     userData.W / H; userData.edge(s) local point on its left (-1) or right (+1) edge at mid height (hand spots).
//   Z.crate(T, o)     cardboard computer crate 0.56 x 0.46 x 0.5 ("COMPUTER" / "THIS SIDE UP"), origin bottom centre, front +z.
//     userData.W / H / D; hold it by its outer faces: hands at (+-W/2, H*0.6, 0).
//   Z.crt(T)          beige 1999 CRT monitor with keyboard, origin bottom centre, screen +z; userData.set({ mode: 'site' | 'code' | 'boot', t, k }).
//   Z.whiteboard(T)   1.8 x 1.1 board on the wall (face +z, origin centre): userData.set({ k 0..1 writing GET FAMOUS FAST, ring 0..1, line 0..1 })
//     userData.pen(st) local marker tip for that state.
//   Z.jar(T)          the tiny AD BUDGET jar (0.12 tall) with three coins; origin bottom centre. userData.set({ rattle, t }).
//   Z.usMap(T)        1.6 x 1.0 wall map of the USA (face +z, origin centre); userData.set({ pin 0..1, label 0..1, glow 0..1 });
//     userData.pt(lon, lat) local point on the map face; userData.halfway = the pin's local point (Halfway, Oregon).
//   Z.beanbag(T, col) squashy beanbag 0.8 across, origin bottom centre; userData.seatY 0.36.
//   Z.cow(T, { seed, coat }) a dairy cow 2.2 m long, nose +z, origin on the ground; userData.update(t, { graze 0..1, walk (m travelled),
//     look (yaw) }) head down to graze / up to chew, tail swish, ears flick.
//   Z.popCard        coins2010's floating sign (re-exported).
// ---- SETS (Groups for X.addSet; userData { indoors, marks, update, classes, mirror, floorY, bg }) ----
//   Z.valley(T, A)  OUTDOOR, LOOK 'valley'. The road into town runs along z: tarmac x -3..3, the town ahead at -z, mountains behind it,
//     the camera mostly looking -z. marks.sign (4.6, 0, 0) = the OLD welcome sign (userData.sign, faces +z, on the right shoulder),
//     marks.ladder (5.58, 0, 0.44) where the painter's ladder stands (yaw -0.62: platform open side toward the front-left), marks.painter
//     (6.2, 0, 0.75) a ground spot right of the sign for the painter off the ladder. marks.newSign
//     (-5.2, 0, -26) = the NEW sign spot (userData.newSign, faces +z, left shoulder; its board starts on the ground: raise it).
//     Pasture with cows on the left (x -8..-30, z -4..-22; userData.cows [5] + userData.cowAt(i) world-ish local spots), crop fields on the
//     right, a red barn + silo at (-22, 0, -30), fences along both shoulders. Main street z -52..-100: false-front wooden buildings,
//     DINER at (-8.5, 0, -60) facing +x, TOWN HALL (-8.5, 0, -74) facing +x, GENERAL STORE (8.5, 0, -58) facing -x, the little red
//     SCHOOL at (9.5, 0, -76) facing -x: door marks.schoolDoor (9.4, 0.6, -76), steps marks.schoolSteps (6.95, 0, -76) = the foot of three steps
//     (x 7.05..7.73, z -77.1..-74.9) up to the porch at y 0.6 (marks.porch x 7.9..9.5, z -77.7..-74.3). marks.pickup / marks.tractor parking spots; userData.pickup (utility pickup, nose +x) and
//     userData.tractor (nose +x) are in the set; move them in shots (they are kept, not merged). update(t): cows graze, grass and pines sway,
//     mist drifts.
//   Z.office(T, A)  INDOOR, LOOK 'office'. 1999 start-up loft, x -4..4, z -3..3, ceiling 3.0, brick walls, windows in the -x wall.
//     Founder's desk marks.desk (0.9, 0.74, -1.5) with two CRTs (userData.crts [2]), chair marks.chair (0.9, 0, -0.95) (sitter faces -z).
//     Whiteboard on the back wall marks.board (-1.4, 1.5, -2.96) = userData.board (stand at marks.boardBy (-0.75, 0, -2.3)). USA map on
//     the +x wall marks.map (3.96, 1.55, -0.4), face -x = userData.map (stand at marks.mapBy (3.35, 0, 0.15)). The AD BUDGET jar
//     marks.jar on the desk = userData.jar. Beanbags marks.beanbags [3]. Pizza boxes, a water cooler, posters, cables.
//   Z.hall(T, A)    INDOOR, LOOK 'hall'. The town hall meeting room, x -5..5, z -6..4, ceiling 3.6, wood panelling, windows in the +x wall.
//     Front at -z: a low stage (y 0.3, z -6..-4.2) with the council table marks.table (0, 0.3, -5.2), podium marks.podium (1.6, 0.3, -4.5);
//     the speaker spot marks.speaker (0.2, 0.3, -4.6) (faces +z). Benches in rows facing -z (aisle at x 0): marks.rows [{ x, z, j, bench }] 4 rows x 2 benches x 3 seats (index (row*2 + side)*3 + seat; inner seats 2, 3, 8, 9, 14, 15, 20, 21)
//     (seat height marks.seatY 0.45; sitters face -z, i.e. yaw PI). userData.benches (groups, for X.SEAT), userData.chairs [3] the council chairs (x -1, 0, 1 at z -5.75, seat top y 0.78). A US-style striped flag, a wall
//     clock, a banner "TOWN MEETING TONIGHT". Gavel on the table (userData.gavel).
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import { popCard as popCard0 } from './coins2010.js';
import { land, mountains, pines, grass, rocks } from './blueridge.js';
export const popCard = popCard0;

const TAU = Math.PI * 2, INK = '#17121c', PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (f) f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; t.userData.ctx = x; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
function txt(x, s, px, X, Y, fill, o = {}) { x.font = font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y, o.max); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [o.rx || 0, ry, 0], ...o });
const C_ = new WeakMap(); const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
function liveTex(T, w, h, draw) { const t = canvasTex(T, w, h); let key = null; t.userData.draw = (st) => { const k = JSON.stringify(st); if (k === key) return; key = k; const x = t.userData.ctx; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); draw(x, w, h, st); x.restore(); t.needsUpdate = true; }; return t; }
const q3 = (v, n = 60) => Math.round(clamp(v) * n) / n;   // quantised states: canvases repaint only when something visible changed
function woodTex(T, base, seed = 3, o = {}) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.planks ?? 8; for (let i = 0; i < n; i++) { const y = i * h / n; x.fillStyle = K.shade(base, 0.86 + r() * 0.26); x.fillRect(0, y, w, h / n); hx.fillStyle = '#4a4a4a'; hx.fillRect(0, y, w, 4); x.fillStyle = 'rgba(30,18,10,.45)'; x.fillRect(0, y, w, 3); }
  x.strokeStyle = 'rgba(60,36,18,.22)'; x.lineWidth = 2; for (let i = 0; i < 60; i++) { const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.6, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 14); x.stroke(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(50,30,14,.3)'; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 9, 3 + r() * 4, 0, 0, TAU); x.fill(); } }, { strength: 0.8 }); }
async function put(T, A, root, name, x, y, z, ry = 0, o = {}) { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (!m) return null; m.rotation.y = ry; m.userData.keep = true; if (o.s) m.scale.setScalar(o.s); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()); m.position.set(x - c.x, y - bb.min.y, z - c.z); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } catch (e) { return null; } }
const glassM = (T, o = 0.18) => new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: o, depthWrite: false });
const lampPanel = (T, k, x, y, z, w = 1.4, d = 0.5, p) => { const g = k.group(x, y, z, 0, p); k.box(w + 0.08, 0.06, d + 0.08, std(T, '#d8d8d4', { roughness: 0.6 }), 0, 0.03, 0, { p: g, r: 0.006, cast: false }); const pn = k.box(w, 0.012, d, basic(T, '#fff4e0'), 0, -0.004, 0, { p: g, r: 0, cast: false }); ghost(pn); return g; };

// ============================================================ LIGHT
export function looks(T) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize();
  const warm = { tint: [0.99, 0.92, 0.84], amb: '#9a86ac', rim: '#ffdca8', lit: [1.48, 1.24, 1.0], shade: [0.54, 0.46, 0.64], side: 0.3, form: 0.95 };
  return {
    valley: { base: 'day', sky: ['#2f6cc8', '#72a8e6', '#d6e8f4', '#fff8e4'], fog: ['#c4d6e6', 70, 620], exp: 0.86, dir: vn(0.62, 0.62, 0.48), sun: [3.5, 3.1, 2.5], amb: [[0.52, 0.60, 0.80], [0.32, 0.30, 0.24]], haze: 0,
      cast: { tint: [0.99, 0.95, 0.88], amb: '#a4a0cc', rim: '#fff0c8', lit: [1.5, 1.38, 1.18], shade: [0.58, 0.53, 0.76], side: 0.26, form: 0.92 }, clouds: 'day', dust: 0, mist: '#ffffff' },
    office: { base: 'day', fog: ['#d6d0c6', 18, 80], exp: 1.0, dir: vn(-1, 0.45, 0.2), sun: [3.2, 2.9, 2.4], amb: [[0.44, 0.44, 0.50], [0.26, 0.22, 0.20]], haze: 0.045,
      windows: [{ c: [-4.0, 1.7, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 2.6, h: 1.6, col: [1.2, 1.2, 1.15] }], bounce: { p: [0.5, 0.5, -0.5], col: [0.5, 0.42, 0.34] }, cast: { ...warm, tint: [0.97, 0.94, 0.90] }, dust: 0.45 },
    hall: { base: 'day', fog: ['#d8c6ae', 18, 80], exp: 1.0, dir: vn(1, 0.4, -0.25), sun: [3.6, 2.8, 1.9], amb: [[0.42, 0.36, 0.36], [0.27, 0.2, 0.16]], haze: 0.05,
      windows: [-3.5, 0, 3.0].map(z => ({ c: [5.0, 1.9, z], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.2, h: 1.8, col: [1.35, 1.1, 0.85] })), bounce: { p: [0, 0.5, -2], col: [0.7, 0.45, 0.28] }, cast: warm, dust: 0.5 } }; }

// ============================================================ CAST
export const PEOPLE = { painter: 'Wood_Male_01', founder: 'Male_Adult_17', farmer: 'Gardener_Male_01', mayor: 'Business_Female_03', delivery: 'Delivery_Male_01',
  folk: ['Female_Adult_08', 'Male_Adult_14', 'Female_Adult_12', 'Male_Adult_06', 'Female_Adult_01', 'Male_Adult_09', 'Male_Adult_01', 'Business_Male_04'],
  kid: ['Male_Child_01', 'Female_Child_01', 'Male_Child_02'] };
const SEEDS = { painter: 791, founder: 792, farmer: 793, mayor: 794, delivery: 795, folk: 800, kid: 820 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 830) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0, o = {}) => { if (o.model) return o.model; const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { if (r.includes('_')) { names.add(r); continue; } const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i, o);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 830) + i, scale: o.scale ?? (role === 'kid' ? 0.78 : 1), tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : '');
  if (role === 'farmer' && o.hat !== false) wearHat(T, c, cowboyHat(T, { color: o.hatColor || '#9a6a3c' }));
  return c; }
// A cowboy hat: tall pinched crown, brim curled up at the sides, a band. Origin = the centre of the crown's inner rim, up +y, front +z.
export function cowboyHat(T, o = {}) { const g = new T.Group(); g.name = 'cowboyHat'; const k = makeKit(T, g), felt = std(T, o.color || '#9a6a3c', { roughness: 0.9 }), band = std(T, o.band || '#3a2418', { roughness: 0.6 });
  const R = o.r ?? 0.118, BR = o.brim ?? 0.205;
  { const geo = new T.CylinderGeometry(BR, BR, 0.012, 48, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / BR, s = Math.abs(x) / BR; p.setY(i, p.getY(i) + 0.055 * Math.pow(Math.max(0, r - 0.55) / 0.45, 1.6) * s * s * 1.6 - 0.01 * (z / BR) * (z < 0 ? -1 : 1) * r); } geo.computeVertexNormals(); k.mesh(geo, felt, 0, 0.005, 0, { ink: 'smooth' }); }
  { const pts = [[R * 1.0, 0], [R * 1.02, 0.03], [R * 0.98, 0.09], [R * 0.9, 0.125], [R * 0.6, 0.14], [0.001, 0.125]]; const geo = new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 40); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setX(i, x * 0.92); p.setZ(i, z * 1.08); if (y > 0.09) p.setY(i, y - 0.03 * Math.exp(-(x * x) / 0.0012) * (y - 0.09) / 0.05); if (y > 0.1 && z > 0.02) p.setX(i, p.getX(i) * (1 - 0.25 * (z / R))); } geo.computeVertexNormals(); k.mesh(geo, felt, 0, 0.0, 0, { ink: 'smooth' }); }
  k.cyl(R * 1.035, R * 1.04, 0.024, band, 0, 0.022, 0, { seg: 40, s: [0.92, 1, 1.08] });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; q.userData.noContact = true; } }); return g; }
// put a hat on a 3D person: parented to the head bone, so it follows every pose and the steady pass. Fitted by eye on Rocketbox heads:
// the head bone's +x runs up the neck, +y toward the face; (o.up, o.fwd) in metres move it on the skull.
export function wearHat(T, c, hat, o = {}) { const H = c.bones.Head; c.root.updateMatrixWorld(true); const ws = H.getWorldScale(new T.Vector3()).x;
  const pivot = new T.Group(); pivot.name = 'hatPivot'; H.add(pivot); pivot.scale.setScalar(1 / ws); pivot.position.set((o.up ?? 0.145) / ws, (o.fwd ?? 0.012) / ws, 0);
  // bone axes -> hat axes: bone +x = hat +y (up), bone +y = hat +z (front)
  const m = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)); pivot.quaternion.setFromRotationMatrix(m);
  if (o.tilt) pivot.rotateX(o.tilt); pivot.add(hat); hat.scale.setScalar(o.scale ?? 1); Object.defineProperty(c, "wornHat", { value: hat, configurable: true }); Object.defineProperty(c, "hatPivot", { value: pivot, configurable: true });
  hat.userData.brim = (v = new T.Vector3(0, 0.01, 0.2)) => hat.localToWorld(v.clone()); return hat; }

// ============================================================ THE WELCOME SIGN
const SIGN = { old: { W: 2.6, H: 1.2, CY: 2.05, bg: '#1f4a2e', fg: '#f4ead0', edge: '#f4ead0' }, new: { W: 3.8, H: 1.7, CY: 2.35, bg: '#1f5fb8', fg: '#ffffff', edge: '#ffd23a' } };
export function townSign(T, o = {}) { const kind = o.kind || 'old', S = SIGN[kind], g = new T.Group(); g.name = 'townSign_' + kind; const k = makeKit(T, g), TW = 2048, TH = Math.round(TW * S.H / S.W);
  const post = std(T, '#6a4a2c', { roughness: 0.85 }), frameM = std(T, '#5a3c22', { roughness: 0.8 });
  for (const x of [-S.W * 0.38, S.W * 0.38]) { k.box(0.16, S.CY + S.H / 2 + 0.1, 0.16, post, x, (S.CY + S.H / 2 + 0.1) / 2, -0.11, { r: 0.012 }); }
  const board = new T.Group(); board.name = 'signBoard'; board.position.set(0, S.CY, 0); g.add(board); const kb = makeKit(T, board);
  kb.box(S.W + 0.12, S.H + 0.12, 0.08, frameM, 0, 0, -0.01, { r: 0.02 }); if (kind === 'new') { kb.box(S.W + 0.3, 0.1, 0.12, frameM, 0, S.H / 2 + 0.12, 0, { r: 0.02 }); }
  // the painted face: board colour, cream frame line, lettering; the WAY swipe and the .COM letters are painted in by set()
  const faceTex = liveTex(T, TW, TH, (x, w, h, st) => paintSign(x, w, h, st, kind, S));
  const faceM = new T.MeshStandardMaterial({ map: faceTex, roughness: 0.62 }), face = new T.Mesh(new T.PlaneGeometry(S.W, S.H), faceM); face.position.z = 0.031; face.receiveShadow = true; board.add(face); face.userData.inkClass = 'occluder';
  const gloss = new T.Mesh(new T.PlaneGeometry(S.W, S.H), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.08, metalness: 0, transparent: true, opacity: 0, depthWrite: false })); gloss.position.z = 0.033; ghost(gloss); board.add(gloss);
  if (kind === 'new') for (const x of [-S.W * 0.38, S.W * 0.38]) kb.box(0.2, 0.08, 0.2, std(T, '#3a3a40', { roughness: 0.4, metalness: 0.6 }), x, -S.H / 2 - 0.02, -0.11, { r: 0.01 });
  const L = layout(kind, S, TW, TH);
  const toLocal = (px, py) => new T.Vector3((px / TW - 0.5) * S.W, (0.5 - py / TH) * S.H + S.CY, 0.045);
  g.userData = { kind, board, face, W: S.W, H: S.H, CY: S.CY, faceZ: 0.031, word: [(L.x0 / TW - 0.5) * S.W, (L.x1 / TW - 0.5) * S.W], layout: L,
    set(st = {}) { const s = { mode: st.mode || (kind === 'new' ? 'new' : 'old'), cover: q3(st.cover ?? 0, 90), com: q3(st.com ?? 0, 120), wet: q3(st.wet ?? 0, 10) }; faceTex.userData.draw(s); gloss.material.opacity = 0.22 * s.wet; gloss.visible = s.wet > 0; },
    // the brush tip: during the cover swipe it zig-zags over WAY; during .COM it rides the reveal edge of the current letter
    tip(st = {}) { const cv = clamp(st.cover ?? 0), cm = clamp(st.com ?? 0), t = st.t ?? 0;
      if (cv < 1 || cm <= 0) { const n = 3, f = cv * n, i = Math.min(n - 1, Math.floor(f)), u = f - i, yy = L.wy0 + (L.wy1 - L.wy0) * ((i + 0.5) / n), xx = lerp(L.wx0, L.wx1, i % 2 ? 1 - u : u); return toLocal(xx, yy + 0.18 * (L.wy1 - L.wy0) * Math.sin(u * PI * 2)); }
      const { i, u } = L.letterAt(cm), G = L.glyphs[i], xx = G.x0 + (G.x1 - G.x0) * u, yy = L.cy + (L.wy1 - L.wy0) * 0.36 * Math.sin(t * 9 + i); return toLocal(xx, yy); } };
  g.userData.set({}); g.traverse(q => { if (q.isMesh && q !== face) { q.castShadow = true; q.receiveShadow = true; } }); face.castShadow = false; return g; }
// the lettering layout (canvas px): the big word centred on the middle band; HALF keeps its place when WAY becomes .COM
function layout(kind, S, w, h) { const c = document.createElement('canvas').getContext('2d'), PX = kind === 'new' ? Math.round(h * 0.34) : Math.round(h * 0.25); c.font = font(PX);
  const full = c.measureText('HALFWAY').width, half = c.measureText('HALF').width, way = full - half, x0 = (w - full) / 2, cy = kind === 'new' ? h * 0.47 : h * 0.52;
  const com = ['.', 'C', 'O', 'M'].map(s => c.measureText(s).width), comW = com.reduce((a, b) => a + b, 0), comS = Math.min(1, (way * 1.08) / comW), glyphs = []; let gx = x0 + half;
  com.forEach((cw, i) => { glyphs.push({ s: '.COM'[i], x0: gx, x1: gx + cw * comS, w: cw }); gx += cw * comS; });
  const letterAt = (k) => { const f = clamp(k) * 4, i = Math.min(3, Math.floor(f)); return { i, u: f - i }; };
  return { PX, full, half, way, x0, x1: x0 + full, cy, wx0: x0 + half - PX * 0.04, wx1: x0 + full + PX * 0.05, wy0: cy - PX * 0.5, wy1: cy + PX * 0.45, glyphs, comS, letterAt }; }
function paintSign(x, w, h, st, kind, S) { const L = layout(kind, S, w, h), r = K.rng(kind === 'new' ? 9 : 5);
  x.fillStyle = S.bg; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.06})`; x.fillRect(0, i * h / 9, w, 3); }   // plank seams
  for (let i = 0; i < 600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.fillRect(r() * w, r() * h, 2 + r() * 30, 1 + r() * 3); }   // brush grain
  x.strokeStyle = S.edge; x.lineWidth = h * 0.022; x.beginPath(); x.roundRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, h * 0.05); x.stroke();
  if (kind === 'new') { txt(x, 'WELCOME TO', h * 0.11, w / 2, h * 0.16, '#ffd23a'); txt(x, st.mode === 'legal' ? 'HALFWAY' : 'HALF.COM', L.PX, w / 2, L.cy, S.fg, { stroke: '#102a5a', lw: L.PX * 0.08 }); txt(x, "AMERICA'S FIRST DOT COM CITY", h * 0.1, w / 2, h * 0.8, '#ffd23a', { max: w * 0.86 });
    if (st.mode === 'legal') { x.strokeStyle = '#d8261c'; x.lineWidth = h * 0.03; } return; }
  // a small painted mountain and sun, top left and right
  for (const sx of [h * 0.2, w - h * 0.2]) { x.fillStyle = '#f4c84a'; x.beginPath(); x.arc(sx, h * 0.19, h * 0.05, 0, TAU); x.fill(); x.fillStyle = S.fg; x.beginPath(); x.moveTo(sx - h * 0.11, h * 0.3); x.lineTo(sx - h * 0.03, h * 0.19); x.lineTo(sx + h * 0.01, h * 0.24); x.lineTo(sx + h * 0.05, h * 0.17); x.lineTo(sx + h * 0.12, h * 0.3); x.closePath(); x.fill(); }
  txt(x, 'WELCOME TO', h * 0.12, w / 2, h * 0.18, S.fg); txt(x, 'OREGON', h * 0.1, w / 2, h * 0.84, S.fg);
  x.font = font(L.PX); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = S.fg; x.fillText('HALF', L.x0, L.cy);
  // WAY under the fresh swipe: drawn whole, then painted out by strokes that follow the brush (three ragged passes)
  x.fillText('WAY', L.x0 + L.half, L.cy);
  if (st.cover > 0) { const n = 3, f = st.cover * n; for (let i = 0; i < n; i++) { const u = clamp(f - i); if (u <= 0) break; const y0 = L.wy0 + (L.wy1 - L.wy0) * i / n - 8, y1 = L.wy0 + (L.wy1 - L.wy0) * (i + 1) / n + 10, a = i % 2 ? L.wx1 - (L.wx1 - L.wx0) * u : L.wx0, b = i % 2 ? L.wx1 : L.wx0 + (L.wx1 - L.wx0) * u;
      x.fillStyle = K.shade(S.bg, 1.06); x.beginPath(); x.moveTo(a, y0); for (let s = 0; s <= 12; s++) x.lineTo(a + (b - a) * s / 12, y0 + 6 * Math.sin(s * 1.7 + i)); for (let s = 12; s >= 0; s--) x.lineTo(a + (b - a) * s / 12, y1 + 6 * Math.sin(s * 2.3 + i)); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.05)'; for (let s = 0; s < 8; s++) x.fillRect(a, y0 + (y1 - y0) * s / 8, b - a, 2); } }
  // .COM letter by letter, each revealed left to right under the brush
  if (st.com > 0) { const f = st.com * 4; L.glyphs.forEach((G, i) => { const u = clamp(f - i); if (u <= 0) return; x.save(); x.beginPath(); x.rect(G.x0 - 4, 0, (G.x1 - G.x0 + 8) * u, h); x.clip(); x.translate(G.x0, L.cy); x.scale(L.comS, 1); x.font = font(L.PX); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff6dc'; x.fillText(G.s, 0, 0); x.restore(); }); } }

// ============================================================ PROPS
export function stepLadder(T) { const g = new T.Group(); g.name = 'stepLadder'; const k = makeKit(T, g), wood = std(T, '#c8a068', { roughness: 0.7 }), dark = std(T, '#8a6a40', { roughness: 0.7 }), TOP = 0.92, W = 0.5, D = 0.34;
  // platform, two treads below it on the +z side, splayed legs, a guard rail on three sides
  k.box(W + 0.06, 0.04, D, wood, 0, TOP - 0.02, 0, { r: 0.006 });
  for (const [y, z] of [[0.31, 0.36], [0.62, 0.26]]) k.box(W, 0.035, 0.14, wood, 0, y, z, { r: 0.005 });
  const leg = (x, z0, z1, y1) => { const L = Math.hypot(z1 - z0, y1), a = Math.atan2(z1 - z0, y1); k.box(0.05, L, 0.07, dark, x, y1 / 2, (z0 + z1) / 2, { r: 0.006, rot: [a, 0, 0] }); };
  for (const x of [-W / 2 - 0.02, W / 2 + 0.02]) { leg(x, 0.5, 0.15, TOP); leg(x, -0.42, -0.15, TOP); }
  for (const x of [-W / 2 - 0.02, W / 2 + 0.02]) { k.box(0.04, 0.5, 0.04, dark, x, TOP + 0.25, -D / 2 + 0.02, { r: 0.006 }); k.box(0.04, 0.5, 0.04, dark, x, TOP + 0.25, D / 2 - 0.06, { r: 0.006 }); k.box(0.04, 0.04, D - 0.04, dark, x, TOP + 0.5, -0.02, { r: 0.006 }); }
  k.box(W + 0.08, 0.04, 0.04, dark, 0, TOP + 0.5, -D / 2 + 0.02, { r: 0.006 }); k.box(W, 0.03, 0.03, dark, 0, 0.45, -0.3, { r: 0.004 });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
  g.userData = { top: TOP, W, D, rails: { left: new T.Vector3(-W / 2 - 0.02, TOP + 0.52, 0.02), right: new T.Vector3(W / 2 + 0.02, TOP + 0.52, 0.02), back: new T.Vector3(0, TOP + 0.52, -D / 2 + 0.02) } }; return g; }
export function brush(T) { const g = new T.Group(); g.name = 'brush'; const k = makeKit(T, g);
  k.box(0.05, 0.06, 0.014, std(T, '#e8e0cc', { roughness: 0.9 }), 0, 0.03, 0, { r: 0.004 }); k.box(0.046, 0.012, 0.0142, std(T, '#fff6dc', { roughness: 0.5 }), 0, 0.004, 0, { r: 0.003 });
  k.box(0.055, 0.03, 0.018, std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.8 }), 0, 0.072, 0, { r: 0.004 }); k.cyl(0.011, 0.014, 0.22, std(T, '#c8262a', { roughness: 0.45 }), 0, 0.195, 0, { seg: 12 });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); g.userData.grip = new T.Vector3(0, 0.2, 0); return g; }
export function paintPot(T, col = '#fff6dc') { const g = new T.Group(); g.name = 'paintPot'; const k = makeKit(T, g), tin = std(T, '#c8ccd4', { roughness: 0.35, metalness: 0.7 });
  k.cyl(0.06, 0.06, 0.13, tin, 0, 0.065, 0, { seg: 24 }); k.cyl(0.056, 0.056, 0.004, std(T, col, { roughness: 0.2 }), 0, 0.124, 0, { seg: 24 });
  const lab = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, w, h); txt(x, 'SIGN PAINT', 30, w / 2, h / 2, '#2e5a3e'); }); k.cyl(0.0605, 0.0605, 0.06, printed(T, lab), 0, 0.06, 0, { seg: 24, open: true });
  k.tube([[-0.058, 0.11, 0], [-0.04, 0.2, 0], [0, 0.225, 0], [0.04, 0.2, 0], [0.058, 0.11, 0]], 0.003, tin, { segs: 16 });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } }); g.userData.grip = new T.Vector3(0, 0.222, 0); return g; }
export function cheque(T, o = {}) { const g = new T.Group(); g.name = 'cheque'; const W = o.w ?? 1.3, H = W * 0.44;
  const tex = canvasTex(T, 1300, 572, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f2f8ee'); gr.addColorStop(1, '#d6ecdc'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#2a7a4a'; x.lineWidth = 16; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 3; x.strokeRect(34, 34, w - 68, h - 68);
    txt(x, o.bank || 'VALLEY SAVINGS BANK', 40, 64, 92, '#1f4a32', { align: 'left' }); txt(x, o.date || 'DEC 1999', 34, w - 70, 92, '#1f4a32', { align: 'right' });
    txt(x, 'PAY TO THE', 30, 64, 196, '#3a5a4a', { align: 'left', w: 600 }); txt(x, 'ORDER OF', 30, 64, 234, '#3a5a4a', { align: 'left', w: 600 });
    txt(x, o.to || 'TOWN OF HALFWAY', 56, 250, 222, INK, { align: 'left', max: 560 }); x.strokeStyle = '#3a5a4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(240, 250); x.lineTo(830, 250); x.stroke();
    x.fillStyle = '#ffffff'; x.strokeStyle = '#2a7a4a'; x.lineWidth = 8; x.beginPath(); x.roundRect(850, 150, 390, 124, 16); x.fill(); x.stroke(); txt(x, o.amount || '$100,000', 92, 1045, 214, '#d8261c', { max: 370 });
    txt(x, o.words || 'ONE HUNDRED THOUSAND DOLLARS', 34, 64, 340, '#3a5a4a', { align: 'left', w: 600, max: w - 130 }); x.beginPath(); x.moveTo(60, 366); x.lineTo(w - 60, 366); x.stroke();
    txt(x, 'FOR: A NEW NAME', 32, 64, 470, '#3a5a4a', { align: 'left', w: 600 }); txt(x, o.from || 'HALF.COM', 64, w - 90, 456, '#1f3a8a', { align: 'right', w: 800 }); x.beginPath(); x.moveTo(760, 494); x.lineTo(w - 60, 494); x.stroke(); });
  const geo = new T.PlaneGeometry(W, H, 20, 6), p0 = geo.attributes.position.array.slice(), front = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.6, side: T.FrontSide })), back = new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#e4ece6', roughness: 0.7, side: T.BackSide }));
  front.castShadow = true; g.add(front, back); g.traverse(q => { q.userData.keep = true; q.userData.noCheck = true; });
  g.userData = { W, H, edge: (s) => new T.Vector3(s * W / 2, 0, 0), set({ flap = 0, t = 0 } = {}) { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = p0[i], e = Math.abs(x) / (W / 2); p[i + 2] = flap * (0.04 * Math.sin(x * 4 - t * 12) * e + 0.02 * e * e); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); } };
  return g; }
export function crate(T, o = {}) { const g = new T.Group(); g.name = 'crate'; const k = makeKit(T, g), W = 0.56, H = 0.46, D = 0.5;
  const side = cache(T, 'crateT', () => canvasTex(T, 512, 420, (x, w, h) => { x.fillStyle = '#c89a62'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(90,60,30,${0.04 + r() * 0.06})`; x.fillRect(r() * w, r() * h, 2 + r() * 40, 1); }
    x.fillStyle = '#b8884e'; x.fillRect(0, h * 0.44, w, 34); x.strokeStyle = '#2a2018'; x.lineWidth = 10; x.strokeRect(150, 70, 212, 150); x.fillStyle = '#2a2018'; x.fillRect(176, 92, 160, 106); x.fillStyle = '#7ab8e8'; x.fillRect(188, 104, 136, 82); x.fillStyle = '#2a2018'; x.fillRect(236, 220, 40, 22); x.fillRect(196, 242, 120, 14);
    txt(x, 'COMPUTER', 64, w / 2, 316, '#2a2018'); txt(x, '\u2191 THIS SIDE UP \u2191', 30, w / 2, 374, '#8a2018'); }));
  const M = printed(T, side, { rough: 0.85 }), plain = std(T, '#c89a62', { roughness: 0.9 }); k.box(W, H, D, plain, 0, H / 2, 0, { r: 0.008 });
  for (const [z, ry] of [[D / 2 + 0.002, 0], [-D / 2 - 0.002, PI]]) plane(k, T, W * 0.96, H * 0.96, M, 0, H / 2, z, ry); for (const [x, ry] of [[W / 2 + 0.002, PI / 2], [-W / 2 - 0.002, -PI / 2]]) plane(k, T, D * 0.96, H * 0.96, M, x, H / 2, 0, ry);
  k.box(W * 1.002, 0.004, 0.07, std(T, '#d8c8a0', { roughness: 0.4 }), 0, H + 0.001, 0, { r: 0, cast: false });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); g.userData = { W, H, D }; return g; }
export function crt(T) { const g = new T.Group(); g.name = 'crt'; const k = makeKit(T, g), beige = std(T, '#d8d0bc', { roughness: 0.55 }), dark = std(T, '#2a2a2e', { roughness: 0.5 });
  k.box(0.4, 0.36, 0.4, beige, 0, 0.26, -0.06, { r: 0.03 }); k.box(0.3, 0.26, 0.2, beige, 0, 0.24, -0.3, { r: 0.05 }); k.box(0.26, 0.06, 0.24, beige, 0, 0.03, -0.06, { r: 0.02 });
  const scr = liveTex(T, 512, 400, (x, w, h, st) => screen(x, w, h, st)); const sm = new T.Mesh(new T.PlaneGeometry(0.32, 0.25), basic(T, '#ffffff', { map: scr })); sm.position.set(0, 0.27, 0.142); mark(sm, { noTone: true, noContact: true }); g.add(sm);
  k.box(0.46, 0.025, 0.16, beige, 0, 0.013, 0.28, { r: 0.008 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) k.box(0.028, 0.008, 0.026, std(T, '#eee8d8', { roughness: 0.6 }), -0.18 + j * 0.033, 0.028, 0.23 + i * 0.03, { r: 0.002, cast: false });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); g.userData.set = (st = {}) => scr.userData.draw({ mode: st.mode || 'site', t: Math.round((st.t ?? 0) * 6) / 6, k: q3(st.k ?? 1, 40) }); g.userData.set({}); void dark; return g; }
function screen(x, w, h, st) { x.fillStyle = '#c8c8c8'; x.fillRect(0, 0, w, h);
  if (st.mode === 'boot') { x.fillStyle = '#0a0a18'; x.fillRect(0, 0, w, h); for (let i = 0; i < Math.floor(12 * st.k); i++) txt(x, ['LOADING...', 'C:\\> dial-up', 'OK', 'CONNECT 56000'][i % 4], 22, 20, 30 + i * 28, '#8aff8a', { align: 'left', w: 600 }); return; }
  if (st.mode === 'code') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.fillStyle = ['#1f4ab0', '#8a2a8a', '#2a7a2a', '#444'][i % 4]; x.fillRect(20 + (i % 3) * 20, 30 + i * 28, 120 + hash(i) * 260, 12); } return; }
  // the invented 1999 start-up home page: grey, a blue bar, big plain name, COMING SOON, a hit counter
  x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w, 64); txt(x, 'file  edit  view  go', 18, 14, 18, '#c8d4f0', { align: 'left', w: 600 }); x.fillStyle = '#ffffff'; x.fillRect(12, 34, w - 24, 22); txt(x, 'http://www.half.com', 16, 20, 45, '#222', { align: 'left', w: 600 });
  x.fillStyle = '#ffffff'; x.fillRect(20, 80, w - 40, h - 100); txt(x, 'HALF.COM', 92, w / 2, 160, '#1f3a8a'); txt(x, 'buy and sell for half price', 24, w / 2, 222, '#444', { w: 600 });
  x.fillStyle = '#ffd23a'; x.fillRect(w / 2 - 110, 254, 220, 46); txt(x, 'COMING SOON', 26, w / 2, 278, '#a01818'); x.fillStyle = '#000'; x.fillRect(w / 2 - 70, 324, 140, 30); txt(x, 'VISITORS 000' + String(Math.floor(3 + 9 * st.k)).padStart(2, '0'), 16, w / 2, 340, '#8aff8a', { w: 600 }); }
export function whiteboard(T) { const g = new T.Group(); g.name = 'whiteboard'; const k = makeKit(T, g), W = 1.8, H = 1.1;
  k.box(W + 0.06, H + 0.06, 0.03, std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.7 }), 0, 0, -0.015, { r: 0.008, cast: false }); k.box(W * 0.5, 0.03, 0.08, std(T, '#b8bcc4', { roughness: 0.3, metalness: 0.7 }), 0, -H / 2 - 0.03, 0.03, { r: 0.006 });
  const tex = liveTex(T, 1024, 626, (x, w, h, st) => board(x, w, h, st)); const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.25 })); m.position.z = 0.002; g.add(m);
  const P = (px, py) => new T.Vector3((px / 1024 - 0.5) * W, (0.5 - py / 626) * H, 0.004);
  g.userData = { W, H, set(st = {}) { tex.userData.draw({ k: q3(st.k ?? 1, 80), ring: q3(st.ring ?? 0, 30), line: q3(st.line ?? 0, 30) }); },
    pen(st = {}) { const kk = clamp(st.k ?? 1), r = clamp(st.ring ?? 0), l = clamp(st.line ?? 0);
      if (l > 0) return P(540 + 330 * l, 470 + 6 * Math.sin(l * 20)); if (r > 0) { const a = -PI / 2 + TAU * r; return P(700 + 250 * Math.cos(a), 300 + 150 * Math.sin(a)); }
      const row = kk < 0.34 ? 0 : kk < 0.67 ? 1 : 2, u = (kk - row / 3) * 3, xs = [[610, 790], [520, 880], [575, 825]][row]; return P(lerp(xs[0], xs[1], u), [210, 310, 410][row] + 14 * Math.sin(u * 40)); } };
  g.userData.set({}); g.traverse(q => { if (q.isMesh) q.receiveShadow = true; }); return g; }
function board(x, w, h, st) { x.fillStyle = '#f6f8f8'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(200,210,220,.2)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  txt(x, 'THE PLAN:', 52, 470, 90, '#1f4ab0', { align: 'left' }); x.fillStyle = 'rgba(40,60,120,.18)'; for (let i = 0; i < 6; i++) x.fillRect(60, 200 + i * 40, 280 - 30 * (i % 3), 6); x.strokeStyle = 'rgba(40,60,120,.35)'; x.lineWidth = 5; x.strokeRect(70, 470, 220, 110);
  const rows = ['GET', 'FAMOUS', 'FAST!'], span = [[600, 800], [510, 890], [565, 835]]; rows.forEach((s, i) => { const u = clamp(st.k * 3 - i); if (u <= 0) return; x.save(); x.beginPath(); x.rect(0, 0, span[i][0] - 10 + (span[i][1] - span[i][0] + 20) * u, h); x.clip(); txt(x, s, 96, 700, 210 + i * 100, i === 2 ? '#d8261c' : '#1a1a2a', { w: 800 }); x.restore(); });
  if (st.ring > 0) { x.strokeStyle = '#d8261c'; x.lineWidth = 9; x.beginPath(); x.ellipse(700, 300, 250, 150, 0, -PI / 2, -PI / 2 + TAU * st.ring); x.stroke(); }
  if (st.line > 0) { x.strokeStyle = '#d8261c'; x.lineWidth = 12; x.beginPath(); x.moveTo(540, 470); x.lineTo(540 + 330 * st.line, 470); x.stroke(); } }
export function jar(T) { const g = new T.Group(); g.name = 'jar'; const k = makeKit(T, g), glass = new T.MeshStandardMaterial({ color: '#e0f0f4', roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false });
  const j = k.lathe([[0.001, 0], [0.05, 0], [0.055, 0.02], [0.055, 0.1], [0.04, 0.115], [0.04, 0.125]], glass, 0, 0, 0, { seg: 24, ink: 'smooth' }); j.userData.noContact = true;
  const lab = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = '#fff6d8'; x.fillRect(0, 0, w, h); txt(x, 'AD BUDGET', 34, w / 2, h / 2, '#a01818'); }); const L = k.cyl(0.0565, 0.0565, 0.04, printed(T, lab), 0, 0.065, 0, { seg: 24, open: true }); L.rotation.y = -PI / 2;
  const coins = [0, 1, 2].map(i => k.cyl(0.013, 0.013, 0.003, std(T, '#d8b040', { roughness: 0.3, metalness: 0.8 }), -0.015 + i * 0.016, 0.005 + 0.003 * i, 0.01 * i, { seg: 14 }));
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; }); g.userData.set = ({ rattle = 0, t = 0 } = {}) => coins.forEach((c, i) => { c.position.y = 0.005 + 0.003 * i + rattle * 0.02 * Math.abs(Math.sin(t * 17 + i * 2)); c.rotation.z = rattle * 0.6 * Math.sin(t * 13 + i); }); return g; }
const USA = [[-124.7, 48.4], [-123, 49], [-95, 49], [-95, 49.4], [-89.5, 48], [-84.5, 46.5], [-83, 46], [-82.4, 43], [-79, 43.3], [-76, 44], [-75, 45], [-71.5, 45], [-69.2, 47.4], [-67.8, 47], [-67, 44.8], [-70.2, 43.6], [-70.6, 42], [-70, 41.6], [-72, 41], [-74, 40.5], [-74, 39.5], [-75.5, 38.5], [-76, 37], [-75.7, 35.5], [-77, 34.5], [-79, 33.5], [-81, 32], [-81.4, 30.5], [-80.3, 27.5], [-80.2, 25.5], [-81.5, 25.5], [-82.8, 27.8], [-83.3, 29.5], [-85.5, 29.8], [-88, 30.5], [-89.5, 30], [-91, 29.2], [-94, 29.6], [-97.2, 27.5], [-97.4, 26], [-99, 26.4], [-100.5, 28.5], [-101.5, 29.8], [-103, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.7, 39], [-124.2, 41], [-124.5, 42.8], [-124, 46.2]];
const OREGON = [[-124.5, 42], [-117, 42], [-117, 44.3], [-116.5, 45.6], [-119, 46], [-121, 45.6], [-123.9, 46.2]], HALFWAY = [-117.11, 44.88];
export function usMap(T) { const g = new T.Group(); g.name = 'usMap'; const k = makeKit(T, g), W = 1.6, H = 1.0, PW = 1600, PH = 1000;
  const P = ([lon, lat]) => [PW * (0.06 + 0.88 * (lon + 125.5) / 59), PH * (0.1 + 0.8 * (50 - lat) / 26)];
  k.box(W + 0.08, H + 0.08, 0.03, std(T, '#6a4a2c', { roughness: 0.7 }), 0, 0, -0.016, { r: 0.008, cast: false });
  const tex = liveTex(T, PW, PH, (x, w, h, st) => { x.fillStyle = '#cfe6f2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,160,.25)'; x.lineWidth = 2; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(i * w / 10, 0); x.lineTo(i * w / 10, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 10); x.lineTo(w, i * h / 10); x.stroke(); }
    const path = (L) => { x.beginPath(); L.forEach((p, i) => { const [a, b] = P(p); x[i ? 'lineTo' : 'moveTo'](a, b); }); x.closePath(); };
    path(USA); x.fillStyle = '#f2e6c4'; x.fill(); x.strokeStyle = '#6a5a3a'; x.lineWidth = 5; x.stroke();
    const r = K.rng(6); x.strokeStyle = 'rgba(120,100,70,.35)'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { const a = P([-122 + r() * 50, 30 + r() * 17]), b = [a[0] + (r() - 0.5) * 260, a[1] + (r() - 0.5) * 160]; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    path(OREGON); x.fillStyle = st.glow > 0 ? `rgba(255,210,58,${0.35 + 0.5 * st.glow})` : '#e8dab4'; x.fill(); x.strokeStyle = '#6a5a3a'; x.lineWidth = 4; x.stroke(); txt(x, 'OREGON', 34, ...P([-120.6, 43.6]), '#6a5a3a');
    txt(x, 'U S A', 90, ...P([-99, 39]), 'rgba(106,90,58,.45)');
    const [hx, hy] = P(HALFWAY); if (st.pin > 0) { const s = st.pin; x.fillStyle = '#d8261c'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.arc(hx, hy - 46 * s, 20 * s, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx, hy - 30 * s); x.stroke(); }
    else { x.fillStyle = '#6a5a3a'; x.beginPath(); x.arc(hx, hy, 7, 0, TAU); x.fill(); }
    if (st.label > 0) { x.save(); x.globalAlpha = st.label; x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.roundRect(hx + 30, hy - 100, 420, 84, 18); x.fill(); x.stroke(); txt(x, 'HALFWAY, OREGON', 46, hx + 240, hy - 57, '#d8261c', { max: 400 }); x.restore(); } });
  const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.55 })); m.position.z = 0.002; m.receiveShadow = true; g.add(m);
  const pt = (lon, lat) => { const [a, b] = P([lon, lat]); return new T.Vector3((a / PW - 0.5) * W, (0.5 - b / PH) * H, 0.004); };
  g.userData = { W, H, pt, halfway: pt(...HALFWAY), set(st = {}) { tex.userData.draw({ pin: q3(st.pin ?? 0, 20), label: q3(st.label ?? 0, 20), glow: q3(st.glow ?? 0, 20) }); } }; g.userData.set({}); return g; }
export function beanbag(T, col = '#e0602a') { const g = new T.Group(); g.name = 'beanbag'; const geo = new T.SphereGeometry(0.42, 28, 18), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let Y = y < 0 ? y * 0.55 : y * 0.62 - 0.12 * Math.exp(-(x * x + (z + 0.05) * (z + 0.05)) / 0.03); if (y > 0.1 && z < -0.1) Y += 0.12 * (-z - 0.1) / 0.32; p.setXYZ(i, x * (1 + 0.06 * Math.sin(y * 9)), Y + 0.23, z); }
  geo.computeVertexNormals(); const m = new T.Mesh(geo, std(T, col, { roughness: 0.95 })); m.castShadow = m.receiveShadow = true; m.userData.inkClass = 'silhouette'; g.add(m); g.userData.seatY = 0.36; return g; }
// a dairy cow: body, legs, head on a neck pivot, ears, horns, tail; painted coat patches (Holstein) or plain brown
export function cow(T, o = {}) { const g = new T.Group(); g.name = 'cow'; const k = makeKit(T, g), r = K.rng(o.seed ?? 1), brown = o.coat === 'brown';
  const coat = cache(T, 'cowCoat' + (brown ? 'b' : 'h') + (o.seed ?? 1), () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = brown ? '#8a5030' : '#f4f0e8'; x.fillRect(0, 0, w, h); if (brown) { x.fillStyle = 'rgba(60,30,14,.3)'; for (let i = 0; i < 30; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 40, 10 + r() * 20, 0, 0, TAU); x.fill(); } return; }
    x.fillStyle = '#1e1a1c'; for (let i = 0; i < 9; i++) { const cx = r() * w, cy = r() * h; x.beginPath(); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, R = (40 + r() * 46) * (0.7 + 0.3 * Math.sin(j * 2.1)); x.lineTo(cx + R * Math.cos(a), cy + R * 0.7 * Math.sin(a)); } x.closePath(); x.fill(); } }));
  const M = std(T, '#ffffff', { map: coat, roughness: 0.9 }), dark = std(T, brown ? '#5a321c' : '#1e1a1c', { roughness: 0.85 }), pink = std(T, '#e8a8a0', { roughness: 0.7 }), horn = std(T, '#e8dcc0', { roughness: 0.5 }), hoof = std(T, '#2a2420', { roughness: 0.6 });
  const body = k.box(0.72, 0.7, 1.55, M, 0, 1.08, 0, { r: 0.22 }); void body; k.box(0.6, 0.18, 0.5, pink, 0, 0.72, -0.35, { r: 0.08 });
  const legs = [[-0.24, 0.55], [0.24, 0.55], [-0.24, -0.55], [0.24, -0.55]].map(([x, z]) => { const L = k.group(x, 0.92, z); k.box(0.16, 0.86, 0.18, M, 0, -0.43, 0, { p: L, r: 0.06 }); k.box(0.17, 0.1, 0.19, hoof, 0, -0.87, 0.01, { p: L, r: 0.03 }); return L; });
  const neck = k.group(0, 1.25, 0.72); k.box(0.42, 0.5, 0.5, M, 0, 0, 0.12, { p: neck, r: 0.16, rot: [0.5, 0, 0] });
  const head = k.group(0, 0.05, 0.42, 0, neck); k.box(0.36, 0.38, 0.5, M, 0, 0, 0.12, { p: head, r: 0.12 }); k.box(0.3, 0.24, 0.16, pink, 0, -0.08, 0.38, { p: head, r: 0.07 });
  for (const s of [-1, 1]) { k.sph(0.03, dark, s * 0.15, 0.08, 0.25, { p: head, seg: 10 }); const ear = k.group(s * 0.2, 0.12, 0.02, 0, head); k.box(0.16, 0.05, 0.09, dark, s * 0.08, 0, 0, { p: ear, r: 0.02 }); ear.userData.s = s; (head.userData.ears ||= []).push(ear);
    k.cyl(0.018, 0.028, 0.1, horn, s * 0.12, 0.2, -0.04, { p: head, seg: 8, rot: [0, 0, -s * 0.8] }); }
  const tail = k.group(0, 1.3, -0.78); k.cyl(0.025, 0.02, 0.75, M, 0, -0.37, 0, { p: tail, seg: 8 }); k.sph(0.06, dark, 0, -0.78, 0, { p: tail, seg: 10 });
  g.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; q.userData.noCheck = true; } }); const ph = r() * 6;
  g.userData.update = (t, u = {}) => { const gz = u.graze ?? (0.5 + 0.5 * Math.sin(t * 0.7 + ph)), ch = Math.sin(t * 9 + ph);
    neck.rotation.x = lerp(-0.1, 0.85, gz) + 0.03 * ch * (1 - gz); neck.rotation.y = (u.look ?? 0.25 * Math.sin(t * 0.5 + ph)) * (1 - gz * 0.6); head.rotation.x = lerp(0.1, 0.2, gz) + 0.04 * Math.sin(t * 11 + ph) * gz;
    head.userData.ears.forEach((e, i) => { e.rotation.z = e.userData.s * (0.3 + 0.35 * Math.max(0, Math.sin(t * 2.3 + ph + i * 2)) ** 8); });
    tail.rotation.z = 0.35 * Math.sin(t * 2.6 + ph); tail.rotation.x = 0.25 + 0.1 * Math.sin(t * 1.9 + ph);
    const w = u.walk ?? 0; legs.forEach((L, i) => { L.rotation.x = w ? 0.35 * Math.sin(w * 3.2 + (i % 2 === (i < 2 ? 0 : 1) ? 0 : PI)) : 0; }); };
  g.userData.update(0); return g; }

// ============================================================ SETS
function fence(T, k, x0, z0, x1, z1, wood) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2.4), a = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) { const f = i / n; k.box(0.1, 1.15, 0.1, wood, lerp(x0, x1, f), 0.57, lerp(z0, z1, f), { r: 0.01 }); }
  for (const y of [0.5, 0.92]) k.box(0.05, 0.1, L, wood, (x0 + x1) / 2, y, (z0 + z1) / 2, { r: 0.01, rot: [0, a, 0] }); }
function falseFront(T, k, x, z, ry, o) { const g = k.group(x, 0, z, ry), W = o.w ?? 7, D = o.d ?? 9, H = o.h ?? 4.4, FH = o.fh ?? 6.2, wall = std(T, o.col, { roughness: 0.85 }), trim = std(T, o.trim || '#f4ecdc', { roughness: 0.6 });
  // a box building behind a tall flat front (faces +z locally), porch roof, windows, door and a painted name board
  k.box(W, H, D, wall, 0, H / 2, -D / 2, { p: g, r: 0, cast: false }); k.box(W + 0.3, 0.2, D + 0.3, std(T, '#5a4a44', { roughness: 0.8 }), 0, H + 0.1, -D / 2, { p: g, r: 0 });
  k.box(W, FH, 0.2, wall, 0, FH / 2, 0.1, { p: g, r: 0, cast: false }); k.box(W + 0.2, 0.22, 0.32, trim, 0, FH, 0.12, { p: g, r: 0.02 });
  for (const s of [-1, 1]) k.box(0.2, FH, 0.26, trim, s * (W / 2 - 0.1), FH / 2, 0.12, { p: g, r: 0.01 });
  const sg = canvasTex(T, 1024, 220, (x, w, h) => { x.fillStyle = o.board || '#f4ecdc'; x.fillRect(0, 0, w, h); x.strokeStyle = o.ink || '#6a2a1a'; x.lineWidth = 10; x.strokeRect(12, 12, w - 24, h - 24); txt(x, o.name, 120, w / 2, h / 2 + 6, o.ink || '#6a2a1a', { max: w - 80 }); });
  plane(k, T, W * 0.8, W * 0.8 * 220 / 1024, printed(T, sg), 0, FH - 1.0, 0.23, 0, { p: g });
  const glass = std(T, '#3a5060', { roughness: 0.12, metalness: 0.3 }); for (const s of [-1, 1]) { k.box(1.6, 1.5, 0.05, glass, s * W * 0.27, 1.55, 0.22, { p: g, r: 0, cast: false }); k.box(1.75, 0.1, 0.1, trim, s * W * 0.27, 2.35, 0.24, { p: g, r: 0.01 }); k.box(1.75, 0.1, 0.12, trim, s * W * 0.27, 0.78, 0.24, { p: g, r: 0.01 }); }
  k.box(1.1, 2.2, 0.06, std(T, o.door || '#7a3a24', { roughness: 0.6 }), 0, 1.1, 0.22, { p: g, r: 0.01 }); for (const s of [-1, 1]) { k.box(0.6, 0.9, 0.04, glass, s * W * 0.27, 3.7, 0.22, { p: g, r: 0, cast: false }); }
  // porch: boards, posts, a shed roof
  k.box(W + 0.4, 0.15, 2.0, std(T, '#8a6a48', { roughness: 0.8 }), 0, 0.075, 1.2, { p: g, r: 0.01 }); for (const s of [-1, 0.33, -0.33, 1]) k.box(0.14, 2.8, 0.14, trim, s * (W / 2), 1.5, 2.05, { p: g, r: 0.01 });
  k.box(W + 0.6, 0.1, 2.3, std(T, '#6a5a52', { roughness: 0.8 }), 0, 2.95, 1.1, { p: g, r: 0.01, rot: [0.12, 0, 0] });
  return { g, wall, trim }; }
export async function valley(T, A) { const g = new T.Group(); g.name = 'valley79'; const k = makeKit(T, g), V = (x, y, z) => new T.Vector3(x, y, z), r0 = K.rng(79);
  const H = (x, z) => { const road = Math.exp(-(x * x) / 30); const hills = 0.9 * Math.sin(x * 0.045 + 1) * Math.sin(z * 0.03) + 0.5 * Math.sin(x * 0.11 + z * 0.07); const rise = Math.max(0, Math.abs(x) - 60) * 0.35 + Math.max(0, -z - 150) * 0.25; return (1 - road) * (0.6 * hills + rise) - 0.02; };
  land(T, g, { w: 420, d: 420, seg: 150, h: H, rep: 60, base: '#7c9a44', dirt: 0.25, z: -60 });
  const asph = std(T, '#4c4c50', { roughness: 0.9 }), line = std(T, '#f0d040', { roughness: 0.6 }), white = std(T, '#f4f2ea', { roughness: 0.6 }), gravel = std(T, '#a89c88', { roughness: 0.95 }), wood = std(T, '#8a6a48', { roughness: 0.85 }), dwood = std(T, '#6a4a2c', { roughness: 0.85 });
  k.box(6, 0.06, 420, asph, 0, 0.0, -60, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(1.2, 0.04, 420, gravel, s * 3.6, -0.005, -60, { r: 0, cast: false });
  for (let z = 40; z > -260; z -= 6) { const m = k.box(0.14, 0.004, 3, line, -0.1, 0.031, z, { r: 0, cast: false }); m.userData.noContact = true; } for (const s of [-1, 1]) { const m = k.box(0.12, 0.004, 420, white, s * 2.85, 0.031, -60, { r: 0, cast: false }); m.userData.noContact = true; }
  // crop fields on the right: rows of green and gold
  const rowTex = (c1, c2) => { const t = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = c2; x.fillRect(i * 16, 0, 9, h); } const r = K.rng(3); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(40,60,20,${r() * 0.15})`; x.fillRect(r() * w, r() * h, 3, 3); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const fieldM = [['#8a7a3a', '#c8b054'], ['#5e7e34', '#86a848'], ['#a08a4a', '#d8c070']].map(([a, b], i) => { const t = rowTex(a, b); t.repeat.set(10, 1); return std(T, '#ffffff', { map: t, roughness: 0.95 }); });
  [[22, -14, 30, 26, 0], [24, -48, 34, 30, 1], [-40, -50, 30, 26, 2], [60, -20, 36, 40, 1]].forEach(([x, z, w, d, m]) => { const geo = new T.PlaneGeometry(w, d, 24, 24).rotateX(-PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i) + x, p.getZ(i) + z) + 0.05); geo.computeVertexNormals(); const q = new T.Mesh(geo, fieldM[m]); q.position.set(x, 0, z); q.receiveShadow = true; q.userData.noCheck = q.userData.noContact = true; q.userData.land = true; g.add(q); });
  // fences along both shoulders, pasture fence
  for (const s of [-1, 1]) for (let z0 = 24; z0 > -46; z0 -= 12) { if (s > 0 && (z0 === 12 || z0 === 0)) continue; if (s < 0 && z0 === -24) continue; fence(T, k, s * 5.2, z0, s * 5.2, z0 - 12, wood); }   // gaps where the signs stand
  fence(T, k, -5.2, -24, -34, -24, wood); fence(T, k, -34, -24, -34, 6, wood);
  // the red barn with a silo, and a white farmhouse
  { const b = k.group(-22, 0, -32, 0.35), red = std(T, '#a8322a', { roughness: 0.85 }), trim = std(T, '#f4ecdc', { roughness: 0.6 }), roof = std(T, '#4a4448', { roughness: 0.7 });
    k.box(10, 5, 14, red, 0, 2.5, 0, { p: b, r: 0.02 }); const sh = new T.Shape(); sh.moveTo(-5.3, 0); sh.lineTo(-4.2, 2.2); sh.lineTo(0, 3.6); sh.lineTo(4.2, 2.2); sh.lineTo(5.3, 0); sh.closePath(); k.ext(sh, 14.4, roof, 0, 5, 0, { p: b, bevel: 0.02 });
    const gable = new T.Shape(); gable.moveTo(-5, 0); gable.lineTo(-4, 2.0); gable.lineTo(0, 3.35); gable.lineTo(4, 2.0); gable.lineTo(5, 0); gable.closePath(); k.ext(gable, 0.1, red, 0, 5, 7.02, { p: b, bevel: 0 });
    k.box(3.6, 3.8, 0.12, std(T, '#8a2a22', { roughness: 0.85 }), 0, 1.9, 7.06, { p: b, r: 0.01 }); for (const d of [1, -1]) { const x1 = k.box(0.16, 5.1, 0.06, trim, 0, 1.9, 7.14, { p: b, r: 0, rot: [0, 0, d * 0.76] }); void x1; } k.box(3.8, 0.18, 0.1, trim, 0, 3.85, 7.14, { p: b, r: 0.01 }); k.box(1.4, 1.0, 0.1, trim, 0, 5.9, 7.1, { p: b, r: 0.01 });
    const silo = k.group(7.5, 0, -2, 0, b); k.cyl(2.2, 2.2, 11, std(T, '#c8ccd0', { roughness: 0.4, metalness: 0.5 }), 0, 5.5, 0, { p: silo, seg: 28 }); k.sph(2.25, std(T, '#a8acb0', { roughness: 0.35, metalness: 0.6 }), 0, 11, 0, { p: silo, seg: 28, seg2: 10 });
    const fh = k.group(-16, 0, -14, -0.4, b); k.box(8, 4, 7, white, 0, 2, 0, { p: fh, r: 0.02 }); const rf = new T.Shape(); rf.moveTo(-4.4, 0); rf.lineTo(0, 2.4); rf.lineTo(4.4, 0); rf.closePath(); k.ext(rf, 7.4, roof, 0, 4, 0, { p: fh, bevel: 0.02 }); }
  // the main street: false fronts on both sides, the town hall with a bell cupola, the little red school with a bell
  const FF = [falseFront(T, k, -8.5, -60, PI / 2, { name: 'DINER', col: '#e8d2a0', board: '#d8261c', ink: '#ffffff', w: 8 }), falseFront(T, k, -8.5, -74, PI / 2, { name: 'TOWN HALL', col: '#f0ece0', trim: '#5a7a9a', w: 9, fh: 6.8 }),
    falseFront(T, k, 8.5, -58, -PI / 2, { name: 'GENERAL STORE', col: '#9ab0a0', w: 9 }), falseFront(T, k, -8.5, -88, PI / 2, { name: 'FEED & SEED', col: '#c89a6a', w: 8 }), falseFront(T, k, 8.5, -92, -PI / 2, { name: 'POST OFFICE', col: '#d8c8b0', w: 7 }),
    falseFront(T, k, -8.5, -100, PI / 2, { name: 'HARDWARE', col: '#b8a890', w: 7 })];
  { const th = k.group(-8.5, 0, -74, PI / 2); k.box(1.4, 1.6, 1.4, std(T, '#f0ece0', { roughness: 0.8 }), 0, 7.6, -3, { p: th, r: 0.02 }); k.cyl(0.001, 1.1, 1.2, std(T, '#4a5a6a', { roughness: 0.6 }), 0, 9.0, -3, { p: th, seg: 4 }); }
  // the school: red clapboard, white trim, porch with three steps up to y 0.6, a bell tower, a sign, a flagpole
  const school = k.group(9.5, 0, -76, -PI / 2); { const red = std(T, '#b83a2e', { roughness: 0.85 }), trim = std(T, '#f6f2ea', { roughness: 0.6 }), roof = std(T, '#3e3a40', { roughness: 0.7 }), steps = std(T, '#9a8a78', { roughness: 0.9 });
    const clap = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#b83a2e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, i * h / 24, w, 3); x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, i * h / 24 + 3, w, 4); } }); clap.wrapS = clap.wrapT = T.RepeatWrapping; clap.repeat.set(3, 1); red.map = clap; red.color.set('#ffffff');
    k.box(9, 3.8, 8, red, 0, 0.6 + 1.9, -4, { p: school, r: 0.02 }); k.box(9.4, 0.6, 8.4, std(T, '#8a7a6a', { roughness: 0.9 }), 0, 0.3, -4, { p: school, r: 0.01 });
    const rf = new T.Shape(); rf.moveTo(-4.9, 0); rf.lineTo(0, 2.6); rf.lineTo(4.9, 0); rf.closePath(); k.ext(rf, 8.6, roof, 0, 4.4, -4, { p: school, bevel: 0.02 });
    const gb = new T.Shape(); gb.moveTo(-4.5, 0); gb.lineTo(0, 2.4); gb.lineTo(4.5, 0); gb.closePath(); k.ext(gb, 0.1, red, 0, 4.4, 0.02, { p: school, bevel: 0 });
    k.box(1.6, 1.5, 1.6, trim, 0, 7.4, -3, { p: school, r: 0.02 }); k.cyl(0.001, 1.25, 1.3, roof, 0, 8.8, -3, { p: school, seg: 4 }); const bell = k.lathe([[0.001, 0.4], [0.2, 0.36], [0.26, 0.1], [0.34, 0]], std(T, '#c89a3a', { roughness: 0.3, metalness: 0.8 }), 0, 7.0, -3, { p: school, seg: 20 }); bell.userData.keep = true;
    // porch 0.6 high in front of the door, three steps
    k.box(3.4, 0.6, 1.6, std(T, '#9a8068', { roughness: 0.8 }), 0, 0.3, 0.8, { p: school, r: 0.01 }); for (let i = 0; i < 3; i++) k.box(2.2, 0.2 * (i + 1), 0.34, steps, 0, 0.1 * (i + 1), 1.6 + 0.34 * (2 - i) + 0.17, { p: school, r: 0.01 });
    k.box(1.3, 2.3, 0.08, std(T, '#f6f2ea', { roughness: 0.6 }), 0, 0.6 + 1.15, 0.02, { p: school, r: 0.01 }); k.box(1.1, 2.15, 0.06, std(T, '#2e5a3e', { roughness: 0.6 }), 0, 0.6 + 1.08, 0.05, { p: school, r: 0.01 });
    for (const s of [-1, 1]) { k.box(1.3, 1.5, 0.05, std(T, '#3a5060', { roughness: 0.12, metalness: 0.3 }), s * 2.9, 2.5, 0.02, { p: school, r: 0, cast: false }); k.box(1.45, 0.12, 0.1, trim, s * 2.9, 3.3, 0.04, { p: school, r: 0.01 }); k.box(1.45, 0.12, 0.1, trim, s * 2.9, 1.7, 0.04, { p: school, r: 0.01 }); }
    for (const s of [-1, 1]) k.box(0.14, 2.6, 0.14, trim, s * 1.6, 0.6 + 1.3, 1.5, { p: school, r: 0.01 }); k.box(3.8, 0.1, 1.8, roof, 0, 3.25, 0.8, { p: school, r: 0.01, rot: [0.14, 0, 0] });
    const sg = canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = '#f6f2ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2e5a3e'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20); txt(x, 'HALFWAY SCHOOL', 96, w / 2, h / 2 + 4, '#2e5a3e'); }); plane(k, T, 3.4, 0.66, printed(T, sg), 0, 3.75, 0.05, 0, { p: school }); }
  // a water tower and houses scattered up the valley, trees, mountains
  { const wt = k.group(22, 0, -95); for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) k.box(0.2, 9, 0.2, dwood, x, 4.5, z, { p: wt, r: 0.01 }); k.cyl(2.4, 2.4, 3.2, std(T, '#c8ccd0', { roughness: 0.4, metalness: 0.4 }), 0, 10.6, 0, { p: wt, seg: 24 }); k.cyl(0.001, 2.6, 1.2, std(T, '#8a8e94', { roughness: 0.5 }), 0, 12.8, 0, { p: wt, seg: 24 });
    const wtT = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#c8ccd0'; x.fillRect(0, 0, w, h); txt(x, 'HALFWAY', 150, w / 4, h / 2, '#2e5a3e'); }); k.cyl(2.42, 2.42, 1.2, printed(T, wtT), 0, 10.6, 0, { p: wt, seg: 24, open: true }); }
  const houseCols = ['#f4ecdc', '#e8d8b8', '#d8e0e4', '#f0d8c0', '#c8d8c0'];
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (16 + r0() * 40), z = -70 - r0() * 90, h = k.group(x, H(x, z), z, r0() * 6); k.box(6, 3.2, 5, std(T, houseCols[i % 5], { roughness: 0.85 }), 0, 1.6, 0, { p: h, r: 0.02 }); const rf = new T.Shape(); rf.moveTo(-3.3, 0); rf.lineTo(0, 1.8); rf.lineTo(3.3, 0); rf.closePath(); k.ext(rf, 5.4, std(T, '#5a4a48', { roughness: 0.8 }), 0, 3.2, 0, { p: h, bevel: 0.02 }); }
  const treeList = []; for (let i = 0; i < 260; i++) { const x = (r0() - 0.5) * 360, z = -30 - r0() * 200; if (Math.abs(x) < 14 && z > -110) continue; if (Math.abs(x) < 40 && z > -60) continue; treeList.push([x, H(x, z), z, 1.6 + r0() * 2.2]); }
  for (let i = 0; i < 30; i++) { const x = (r0() < 0.5 ? -1 : 1) * (8 + r0() * 30), z = 10 + r0() * 30; treeList.push([x, H(x, z), z, 1.2 + r0()]); }
  const swayT = pines(T, g, treeList, 79);
  const swayG = grass(T, g, 900, (r) => { const s = r() < 0.5 ? -1 : 1, x = s * (3.9 + r() * 5), z = 14 - r() * 44; return [x, H(x, z), z]; });
  rocks(T, g, [[7.5, 0, 2.2, 0.35], [-6.5, 0, 4, 0.5], [8.6, 0, -6, 0.6], [-7.4, 0, -14, 0.45]]);
  const mist = mountains(T, g, { y: 0, layers: [[-230, 30, 3], [-300, 60, 5], [-380, 95, 8], [-470, 130, 11], [-560, 150, 17]], cols: ['#4e7a5a', '#5a8070', '#6e90a0', '#86a4bc', '#a4bcd0'] });
  // snow caps on the tallest ridge: a pale band painted on a sheet just in front of the last layers
  // the old sign, its ladder spot; the new sign spot; vehicles; cows
  const sign = townSign(T, { kind: 'old' }); sign.position.set(4.6, 0, 0); g.add(sign); sign.userData.keep = true;
  const newSign = townSign(T, { kind: 'new' }); newSign.position.set(-5.2, 0, -26); g.add(newSign); newSign.userData.keep = true;
  const pickup = await put(T, A, g, 'utility_pickup', 1.6, 0.03, -40, 0, { color: '#6a8aa8' }); const tractor = await put(T, A, g, 'tractor', 10, 0.06, -20, 0.6);
  const cows = [], cowSpots = [[-11, -8, 0.6], [-14, -13, -1.2], [-17.5, -6, 2.2], [-21, -15, 0.2], [-12.5, -19, -2.6]]; cowSpots.forEach(([x, z, ry], i) => { const c = cow(T, { seed: 3 + i, coat: i % 3 === 2 ? 'brown' : 'holstein' }); c.position.set(x, H(x, z), z); c.rotation.y = ry; c.userData.keep = true; g.add(c); cows.push(c); });
  const marks = { sign: V(4.6, 0, 0), ladder: V(5.58, 0, 0.44), painter: V(6.2, 0, 0.75), newSign: V(-5.2, 0, -26), schoolDoor: V(9.4, 0.6, -76), schoolSteps: V(6.95, 0, -76), porch: [7.9, 9.5], porchY: 0.6, pickup: V(1.6, 0, -40), tractor: V(10, 0, -20), diner: V(-8.5, 0, -60), townHall: V(-8.5, 0, -74), store: V(8.5, 0, -58) };
  const classes = { wood: [wood, dwood], grit: [asph, gravel], paint: [white, line, ...FF.flatMap(f => [f.wall, f.trim])], soil: fieldM };
  return done(g, { kind: 'valley79', indoors: false, sign, newSign, pickup, tractor, cows, school, H, cowAt: (i) => V(cowSpots[i][0], 0, cowSpots[i][1]), marks, floorY: 0, classes, mirror: [],
    update: (t, s) => { const w = (s && s.wind) ?? 1; swayT(t, 0.6 * w); swayG(t, 0.8 * w); mist(t); cows.forEach((c, i) => c.userData.update(t + i * 1.7, s && s.cows && s.cows[i])); } }); }

export async function office(T, A) { const g = new T.Group(); g.name = 'office79'; const k = makeKit(T, g), X0 = -4, X1 = 4, Z0 = -3, Z1 = 3, HH = 3.0, V = (x, y, z) => new T.Vector3(x, y, z);
  const fl = woodTex(T, '#9a7a58', 61, { planks: 10 }), floorM = std(T, '#ffffff', { map: fl.map, normalMap: fl.normalMap, roughness: 0.35 }); fl.map.repeat.set(3, 3); if (fl.normalMap) fl.normalMap.repeat.set(3, 3); for (const t of [fl.map, fl.normalMap]) if (t) t.wrapS = t.wrapT = T.RepeatWrapping;
  const brickT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#b8a898'; x.fillRect(0, 0, w, h); const r = K.rng(8); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { x.fillStyle = K.shade('#a8563e', 0.8 + r() * 0.35); x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26); } }); brickT.wrapS = brickT.wrapT = T.RepeatWrapping; brickT.repeat.set(4, 1.6);
  const brick = std(T, '#ffffff', { map: brickT, roughness: 0.92 }), plaster = std(T, '#e8e4dc', { roughness: 0.85 }), desk = std(T, '#c8b89a', { roughness: 0.5 }), metal = std(T, '#8a8e96', { roughness: 0.35, metalness: 0.7 }), dark = std(T, '#2a2a30', { roughness: 0.5 });
  k.box(X1 - X0, 0.1, Z1 - Z0, floorM, 0, -0.05, 0, { r: 0, cast: false }); k.box(X1 - X0, 0.1, Z1 - Z0, plaster, 0, HH + 0.05, 0, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.2, brick, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(0.2, HH, Z1 - Z0, plaster, X1 + 0.1, HH / 2, 0, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, plaster, 0, HH / 2, Z1 + 0.1, { r: 0, cast: false });
  // -x wall with two tall windows (z -1.9..-0.6 and 0.2..1.5) and a view of the city
  { const x = X0 - 0.1, H0 = 0.8, H1 = 2.6, holes = [[-1.9, -0.6], [0.2, 1.5]]; let z = Z0; for (const [a, b] of holes) { k.box(0.2, HH, a - z, brick, x, HH / 2, (z + a) / 2, { r: 0, cast: false }); k.box(0.2, H0, b - a, brick, x, H0 / 2, (a + b) / 2, { r: 0, cast: false }); k.box(0.2, HH - H1, b - a, brick, x, (HH + H1) / 2, (a + b) / 2, { r: 0, cast: false }); for (const zz of [a, (a + b) / 2, b]) k.box(0.12, H1 - H0, 0.06, dark, x + 0.05, (H0 + H1) / 2, zz, { r: 0.004, cast: false }); k.box(0.12, 0.06, b - a, dark, x + 0.05, (H0 + H1) / 2, (a + b) / 2, { r: 0.004, cast: false }); z = b; } k.box(0.2, HH, Z1 - z, brick, x, HH / 2, (z + Z1) / 2, { r: 0, cast: false });
    const VT = canvasTex(T, 1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab4e0'); gr.addColorStop(1, '#dce8f0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 16; i++) { const bx = i * 66, bh = 160 + r() * 240; c.fillStyle = ['#a8a4a0', '#c8bca8', '#8a9098', '#b0a090'][i % 4]; c.fillRect(bx, h - bh, 62, bh); c.fillStyle = 'rgba(40,60,90,.45)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 8; b++) c.fillRect(bx + 6 + a * 19, h - bh + 14 + b * 30, 12, 18); } });
    const view = new T.Mesh(new T.PlaneGeometry(14, 7), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 3, 1.8, -0.2); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view); g.userData.view = view; }
  for (const x of [-2, 0.6, 3]) for (const z of [-1.4, 1.4]) lampPanel(T, k, x, HH - 0.07, z, 1.1, 0.35);
  k.tube([[-3.9, 2.9, -2.8], [-1, 2.92, -2.85], [2, 2.88, -2.82], [3.9, 2.9, -2.8]], 0.08, metal, { segs: 20 });   // a duct along the brick wall
  // the founder's desk with two CRTs, the jar, papers; more desks behind; an office chair
  const crts = []; { const D = k.group(0.9, 0, -1.5); k.box(1.8, 0.04, 0.8, desk, 0, 0.72, 0, { p: D, r: 0.008 }); for (const sx of [-0.85, 0.85]) k.box(0.05, 0.72, 0.7, metal, sx, 0.36, 0, { p: D, r: 0.006 });
    for (const [x, ry] of [[-0.42, 0.18], [0.42, -0.12]]) { const c = crt(T); c.position.set(x, 0.74, -0.05); c.rotation.y = ry; D.add(c); crts.push(c); }
    for (let i = 0; i < 5; i++) k.box(0.21, 0.004, 0.29, std(T, '#f6f4ee', { roughness: 0.8 }), 0.6 + 0.02 * i, 0.745 + 0.004 * i, 0.22, { p: D, r: 0, rot: [0, 0.2 * i, 0] }); }
  const chair = k.group(0.9, 0, -0.95); { k.box(0.5, 0.08, 0.48, dark, 0, 0.47, 0, { p: chair, r: 0.03 }); k.box(0.48, 0.55, 0.07, dark, 0, 0.82, 0.22, { p: chair, r: 0.03 }); k.cyl(0.03, 0.03, 0.4, metal, 0, 0.25, 0, { p: chair, seg: 10 }); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; k.box(0.32, 0.03, 0.04, metal, 0.16 * Math.cos(a), 0.05, 0.16 * Math.sin(a), { p: chair, r: 0.01, rot: [0, -a, 0] }); } }
  for (const [x, z, ry] of [[-2.3, 0.6, PI / 2], [-2.3, -1.5, PI / 2]]) { const D = k.group(x, 0, z, ry); k.box(1.5, 0.04, 0.75, desk, 0, 0.72, 0, { p: D, r: 0.008 }); for (const sx of [-0.7, 0.7]) k.box(0.05, 0.72, 0.65, metal, sx, 0.36, 0, { p: D, r: 0.006 }); const c = crt(T); c.position.set(0, 0.74, -0.05); c.userData.set({ mode: 'code' }); D.add(c); }
  const board = whiteboard(T); board.position.set(-1.4, 1.5, Z0 + 0.02); g.add(board);
  const map = usMap(T); map.position.set(X1 - 0.03, 1.55, -0.4); map.rotation.y = -PI / 2; g.add(map);
  const jr = jar(T); jr.position.set(1.62, 0.742, -1.3); g.add(jr);
  const bags = [['#e0602a', 2.6, 1.9], ['#6a3ab8', 1.6, 2.3], ['#2aa0a8', -0.9, 2.2]].map(([c, x, z]) => { const b = beanbag(T, c); b.position.set(x, 0, z); b.rotation.y = x; g.add(b); return b; });
  // a water cooler, pizza boxes on a side table, posters
  { const wc = k.group(3.5, 0, -2.5); k.box(0.34, 1.0, 0.34, std(T, '#e8e8e4', { roughness: 0.5 }), 0, 0.5, 0, { p: wc, r: 0.03 }); k.cyl(0.14, 0.14, 0.45, new T.MeshStandardMaterial({ color: '#a8d8f0', roughness: 0.05, transparent: true, opacity: 0.55 }), 0, 1.25, 0, { p: wc, seg: 18 }); }
  { const st = k.group(-3.4, 0, 2.2); k.box(0.9, 0.7, 0.6, desk, 0, 0.35, 0, { p: st, r: 0.01 }); for (let i = 0; i < 3; i++) k.box(0.42, 0.05, 0.42, std(T, '#d8c8a8', { roughness: 0.85 }), 0.04 * i, 0.73 + 0.052 * i, 0, { p: st, r: 0.004, rot: [0, 0.15 * i, 0] }); }
  const poster = (s, c, x, y, z, ry) => { const t = canvasTex(T, 512, 720, (cx, w, h) => { cx.fillStyle = c; cx.fillRect(0, 0, w, h); txt(cx, s[0], 86, w / 2, h * 0.4, '#ffffff', { max: w - 40 }); txt(cx, s[1], 48, w / 2, h * 0.6, '#ffd23a', { max: w - 40 }); }); plane(k, T, 0.6, 0.84, printed(T, t), x, y, z, ry); };
  poster(['Y2K', 'READY?'], '#1f3a8a', 1.5, 1.7, Z0 + 0.02, 0); poster(['THINK', 'BIG'], '#a01818', 2.6, 1.7, Z0 + 0.02, 0); poster(['DOT', 'COM!'], '#2a7a4a', X1 - 0.02, 1.6, 1.6, -PI / 2);
  await put(T, A, g, 'potted_plant', -3.4, 0, -2.5);
  const marks = { desk: V(0.9, 0.74, -1.5), chair: V(0.9, 0, -0.95), board: V(-1.4, 1.5, Z0 + 0.02), boardBy: V(-0.75, 0, -2.3), map: V(X1 - 0.03, 1.55, -0.4), mapBy: V(3.35, 0, 0.15), jar: V(1.62, 0.742, -1.3), beanbags: bags.map(b => b.position.clone()) };
  return done(g, { kind: 'office79', indoors: true, bg: new T.Color('#1a1816'), crts, board, map, jar: jr, chairObj: chair, beanbags: bags, marks, floorY: 0, update: () => {},
    classes: { wall: [plaster, brick], wood: [desk], metal: [metal], paint: [dark], cloth: bags.map(b => b.children[0].material) }, mirror: [floorM] }); }

export async function hall(T, A) { const g = new T.Group(); g.name = 'hall79'; const k = makeKit(T, g), X0 = -5, X1 = 5, Z0 = -6, Z1 = 4, HH = 3.6, V = (x, y, z) => new T.Vector3(x, y, z);
  const fl = woodTex(T, '#a07a50', 71, { planks: 12 }), floorM = std(T, '#ffffff', { map: fl.map, normalMap: fl.normalMap, roughness: 0.3 }); for (const t of [fl.map, fl.normalMap]) if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 4); }
  const pan = woodTex(T, '#8a5a34', 72, { planks: 6 }), panM = std(T, '#ffffff', { map: pan.map, normalMap: pan.normalMap, roughness: 0.6 }); for (const t of [pan.map, pan.normalMap]) if (t) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 1); }
  const wallM = std(T, '#ece0c8', { roughness: 0.85 }), wood = std(T, '#7a4a28', { roughness: 0.55 }), dwood = std(T, '#5a3418', { roughness: 0.6 }), green = std(T, '#2e5a3e', { roughness: 0.7 }), white = std(T, '#f6f2ea', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0, floorM, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#e8dcc4', { roughness: 0.9 }), 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (let z = Z0 + 1; z < Z1; z += 2) k.box(X1 - X0, 0.2, 0.18, dwood, 0, HH - 0.1, z, { r: 0.01 });   // beams
  k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z1 + 0.1, { r: 0, cast: false }); k.box(0.2, HH, Z1 - Z0, wallM, X0 - 0.1, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  // +x wall with three tall windows
  { const x = X1 + 0.1, H0 = 1.0, H1 = 2.8, holes = [[-4.1, -2.9], [-0.6, 0.6], [2.4, 3.6]]; let z = Z0; for (const [a, b] of holes) { k.box(0.2, HH, a - z, wallM, x, HH / 2, (z + a) / 2, { r: 0, cast: false }); k.box(0.2, H0, b - a, wallM, x, H0 / 2, (a + b) / 2, { r: 0, cast: false }); k.box(0.2, HH - H1, b - a, wallM, x, (HH + H1) / 2, (a + b) / 2, { r: 0, cast: false }); k.box(0.1, H1 - H0, 0.06, white, x - 0.06, (H0 + H1) / 2, (a + b) / 2, { r: 0.004, cast: false }); k.box(0.1, 0.06, b - a, white, x - 0.06, (H0 + H1) / 2, (a + b) / 2, { r: 0.004, cast: false }); k.box(0.14, 0.08, b - a + 0.1, white, x - 0.08, H0, (a + b) / 2, { r: 0.004, cast: false }); z = b; } k.box(0.2, HH, Z1 - z, wallM, x, HH / 2, (z + Z1) / 2, { r: 0, cast: false });
    const VT = canvasTex(T, 1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a8c8ec'); gr.addColorStop(0.6, '#f2e4c4'); gr.addColorStop(1, '#8aa050'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#6a8aa0'; c.beginPath(); c.moveTo(0, h * 0.62); for (let i = 0; i <= 20; i++) c.lineTo(i * w / 20, h * (0.4 + 0.18 * Math.abs(Math.sin(i * 1.3)))); c.lineTo(w, h * 0.7); c.lineTo(0, h * 0.7); c.fill(); });
    const view = new T.Mesh(new T.PlaneGeometry(16, 7), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = -PI / 2; view.position.set(X1 + 3, 1.9, -0.5); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view); g.userData.view = view; }
  // wainscot panelling round three walls
  k.box(X1 - X0, 1.1, 0.03, panM, 0, 0.55, Z0 + 0.015, { r: 0, cast: false }); k.box(0.03, 1.1, Z1 - Z0, panM, X0 + 0.015, 0.55, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 1.1, 0.03, panM, 0, 0.55, Z1 - 0.015, { r: 0, cast: false });
  for (const [w_, x_, z_, ry_] of [[X1 - X0, 0, Z0 + 0.04, 0], [Z1 - Z0, X0 + 0.04, (Z0 + Z1) / 2, PI / 2]]) k.box(w_, 0.06, 0.06, dwood, x_, 1.12, z_, { r: 0.01, rot: [0, ry_, 0] });
  // the stage with the council table, the podium; a banner, a flag, a clock
  k.box(X1 - X0, 0.3, 1.8, wood, 0, 0.15, Z0 + 0.9, { r: 0.01 }); k.box(X1 - X0, 0.06, 0.1, dwood, 0, 0.3, Z0 + 1.82, { r: 0.01 });
  const tbl = k.group(0, 0.3, -5.2); k.box(3.2, 0.05, 0.8, wood, 0, 0.74, 0, { p: tbl, r: 0.01 }); k.box(3.1, 0.66, 0.04, green, 0, 0.38, 0.38, { p: tbl, r: 0.01 }); for (const sx of [-1.5, 1.5]) k.box(0.06, 0.72, 0.7, dwood, sx, 0.36, 0, { p: tbl, r: 0.01 });
  const chairs = []; for (const x of [-1, 0, 1]) { const c = k.group(x, 0, -0.55, 0, tbl); chairs.push(c); k.box(0.44, 0.04, 0.42, wood, 0, 0.46, 0, { p: c, r: 0.01 }); k.box(0.44, 0.5, 0.04, wood, 0, 0.72, -0.2, { p: c, r: 0.01 }); for (const sx of [-0.19, 0.19]) for (const sz of [-0.18, 0.18]) k.box(0.04, 0.46, 0.04, dwood, sx, 0.23, sz, { p: c, r: 0.005 }); }
  const gavel = new T.Group(); { const kg = makeKit(T, gavel); kg.cyl(0.03, 0.03, 0.1, dwood, 0, 0, 0, { seg: 12, rot: [0, 0, PI / 2] }); kg.cyl(0.009, 0.009, 0.22, wood, 0, -0.11, 0, { seg: 8 }); } gavel.position.set(0.6, 0.3 + 0.8, -5.0); gavel.rotation.z = PI / 2; gavel.userData.keep = true; g.add(gavel);
  { const pd = k.group(1.6, 0.3, -4.5, -0.3); k.box(0.6, 1.1, 0.45, dwood, 0, 0.55, 0, { p: pd, r: 0.02 }); k.box(0.66, 0.05, 0.5, wood, 0, 1.12, -0.02, { p: pd, r: 0.01, rot: [0.25, 0, 0] }); const mic = k.cyl(0.008, 0.008, 0.3, std(T, '#2a2a30', { roughness: 0.4 }), 0, 1.3, 0.08, { p: pd, seg: 8, rot: [-0.4, 0, 0] }); void mic; }
  const ban = canvasTex(T, 1500, 240, (x, w, h) => { x.fillStyle = '#f6f0dc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a01818'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); txt(x, 'TOWN MEETING TONIGHT', 120, w / 2, h / 2 + 4, '#1f3a6a', { max: w - 80 }); });
  plane(k, T, 4.2, 0.67, printed(T, ban, { rough: 0.8 }), 0, 2.75, Z0 + 0.03);
  { const fl_ = canvasTex(T, 380, 200, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#b8282a'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#1f3a7a'; x.fillRect(0, 0, w * 0.42, h * 0.54); x.fillStyle = '#ffffff'; for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) { x.beginPath(); x.arc(14 + a * 30, 14 + b * 26, 4, 0, TAU); x.fill(); } });
    k.cyl(0.02, 0.02, 2.4, std(T, '#c8a040', { roughness: 0.3, metalness: 0.8 }), -4.2, 1.5, Z0 + 0.5, { seg: 8 }); const f = plane(k, T, 0.95, 0.5, std(T, '#ffffff', { map: fl_, roughness: 0.8, side: T.DoubleSide }), -4.2 + 0.5, 2.38, Z0 + 0.5, 0); f.userData.noContact = true; }
  { const ck = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#f6f2e8'; x.beginPath(); x.arc(w / 2, h / 2, 120, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 10; x.stroke(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.fillStyle = INK; x.fillRect(w / 2 + 96 * Math.cos(a) - 4, h / 2 + 96 * Math.sin(a) - 4, 8, 8); } x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + 50, h / 2 - 40); x.moveTo(w / 2, h / 2); x.lineTo(w / 2, h / 2 - 90); x.stroke(); });
    k.cyl(0.24, 0.24, 0.05, printed(T, ck), 3.4, 2.6, Z0 + 0.03, { seg: 28, rot: [PI / 2, 0, 0] }); }
  // benches in four rows of two (aisle in the middle), sitters face -z
  const benches = [], rows = [], SEATY = 0.45; for (let j = 0; j < 4; j++) for (const sx of [-1, 1]) { const z = -2.6 + j * 1.35, x = sx * 1.65, b = k.group(x, 0, z); k.box(2.6, 0.05, 0.42, wood, 0, SEATY - 0.025, 0, { p: b, r: 0.01 }); k.box(2.6, 0.42, 0.04, wood, 0, 0.75, 0.24, { p: b, r: 0.01, rot: [-0.1, 0, 0] }); for (const lx of [-1.2, 0, 1.2]) k.box(0.06, SEATY - 0.05, 0.36, dwood, lx, (SEATY - 0.05) / 2, 0, { p: b, r: 0.005 }); benches.push(b); for (const off of [-0.8, 0, 0.8]) rows.push({ x: x + off, z: z - 0.04, j, bench: b }); }
  for (let i = 0; i < 6; i++) k.box(0.4, 0.5, 0.4, std(T, '#5a4a40', { roughness: 0.6 }), -4.4, 0.25 + 0.5 * (i % 2), 2.5 - 0.5 * Math.floor(i / 2), { r: 0.02 });   // stacked chairs' worth of boxes at the back
  for (const x of [-2.5, 2.5]) for (const z of [-3.5, 0.5]) { const L_ = k.group(x, HH, z); k.cyl(0.01, 0.01, 0.6, std(T, '#2a2a2a'), 0, -0.3, 0, { p: L_, seg: 6 }); const sh = k.lathe([[0.001, 0], [0.26, 0], [0.18, 0.14], [0.06, 0.2]], std(T, '#2e5a3e', { roughness: 0.4, metalness: 0.3 }), 0, -0.8, 0, { p: L_, seg: 20 }); void sh; const bl = k.sph(0.08, basic(T, '#fff2d0'), 0, -0.8, 0, { p: L_, seg: 10 }); ghost(bl); }
  const marks = { table: V(0, 0.3, -5.2), podium: V(1.6, 0.3, -4.5), speaker: V(0.2, 0.3, -4.6), rows, seatY: SEATY, stage: 0.3, aisle: V(0, 0, -1) };
  return done(g, { kind: 'hall79', indoors: true, bg: new T.Color('#1a1410'), benches, chairs, gavel, marks, floorY: 0, update: () => {}, classes: { wall: [wallM], wood: [wood, dwood, panM], paint: [green, white] }, mirror: [floorM] }); }
