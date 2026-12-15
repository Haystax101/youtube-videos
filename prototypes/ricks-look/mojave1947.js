// 1947 desert air base sets for the Ricks look (ep 038 "faster than sound with two broken ribs", part A). No real names
// anywhere except the optional nose art (userData.set(t, { art: true })). A generic 1947 US Air Force look on a huge dry
// lakebed. Same kit as triton1960.js: painted canvas textures with relief (kit.js paint), bevelled shapes with baked ink
// normals (interiors.js makeKit), MeshStandard materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure
// function of its arguments (frames render out of order on 8 machines): nothing accumulates between calls.
//
//   import * as MJ from '../../prototypes/ricks-look/mojave1947.js';
// ---- PROPS ----
//   MJ.x1(T, o) -> Group: the stubby bright orange bullet-shaped rocket plane. Local frame: nose toward +x, fuselage axis
//     y = 0, centreline z = 0 (the pilot's right = +z). Length 9.4 m (x -4.7 .. 4.7), radius 0.72, thin straight wings
//     (span 8.5 m, y -0.12), a small fin and high stabilisers, a faired windscreen on the nose top, the HATCH on the right
//     side of the nose (+z) with its lever, 4 rocket nozzles in a diamond at the tail. On its gear the axis sits GEAR_Y
//     above the ground: put the root at ground + GEAR_Y.
//     userData.set(t, { rockets 0..1 (flames; fade them over ~0.25 s yourself), gear (bool, default true), shake 0..1
//       (the plane rattles about its own centre), hatch 0..1 (1 = door shut on the fuselage, 0 = gone), art (bool: the
//       "Glamorous Glennis" nose art on the LEFT side of the nose, -z), cone 0..1 (translucent shock rings round the
//       nose), lever 0..1 (outside lever arm angle) })
//     userData.marks: nose (tip), tail, hatch (centre of the hatch, on the skin), art (nose-art centre), cockpit (pilot's
//       head, inside), wingL / wingR (tips), flames (where the flames start). userData.shakeOf(t, amp) -> { dx, dy, dz, rx, ry, rz }.
//   MJ.silverPlane(T, o) -> Group: a silver 1940s propeller fighter (nose +x, axis y 0). userData.set(t, { prop (rev/s),
//     shake 0..1, rivets t0 (time rivets start popping; -1 never) }). marks: nose, canopy, tail.
//   MJ.horse(T, o) -> Group: a stylised saddled horse (faces +z, hooves on y 0, origin under the body). o.coat, o.mane,
//     o.blaze (white face stripe), o.seed. userData.update(t, { pose: 'walk' | 'stand' | 'graze' | 'rear', k (rear 0..1),
//     speed (m/s, for the stride) }); userData.marks.seat (saddle seat, local), userData.speed.walk (1.4 m/s).
//   MJ.broom(T, o) (origin at the handle's mid point, handle along y; o.cut 0..1 hides the brush end: a sawn-off handle),
//   MJ.saw(T) (hand saw, origin at the grip, blade along +x), MJ.clipboard(T, o) (o.stamp: material swap via
//   userData.setStamp(k 0..1)), MJ.tapeRoll(T), MJ.lantern(T) (warm glow; userData.glow mesh), MJ.chalk(T).
//   MJ.thought(T) -> a thought bubble card (3 small puffs + a big cloud; userData.set(k 0..1) pops it in, fades).
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s), marks }) ----
//   MJ.base(T)     OUTDOOR (env 'dust' or 'golden'): the dry lakebed base. Concrete apron round the origin (y 0), the big
//     arched hangar behind it (doors open toward +z, front at z -26, x -20 .. 20), a control tower at (34, 0, -14), fuel
//     trucks, a jeep, oil drums, a windsock (moves), a flag, Joshua trees, the endless cracked tan lake (to +-2 km) and blue
//     mountains on the horizon. marks: plane (where the X-1 parks, nose +x, ground), apron, hangarDoor, tower, truck,
//     walk [4] (open apron spots), board (an engineer's chalkboard on an easel by the hangar door), officer.
//     update(t, s): windsock, heat shimmer flags. s.dust 0..1 (drifting dust puffs).
//   MJ.hangar(T)   INDOOR (warm sun through the doors): inside the hangar: arched trusses, a concrete floor, the open door
//     at +z with the bright lake beyond, a workbench + vise + pegboard of tools, sawhorses, a red toolbox, drums, hanging
//     lamps, a chalkboard "SOUND BARRIER?". marks: bench (bench top centre), saw (sawhorse top), board (chalkboard centre),
//     boardStand (where the engineer stands), friend, you, door.
//   MJ.cockpit(T)  INDOOR-lit (bright sky light): the X-1's cockpit cut open toward +z (the camera side): the pilot sits
//     at marks.seat FACING +z (his right = -x, so the HATCH and its heavy LEVER are on the -x wall, the viewer's left), a
//     low instrument panel in front (dials face the pilot, -z.. i.e. toward him) with a big MACH dial (marks.mach), a left
//     console with 4 rocket switches (+x), side windows showing the sky, a sky sphere round it all.
//     update(t, s): s.shake (0..1: the cockpit rattles; shakeOf(t, amp) gives the same offset for the cast), s.mach
//     (needle value, 0.5 .. 1.2), s.lever (0 up / open .. 1 slammed down / locked), s.hatch (1 door in, default 1),
//     s.switches (0..4 lit), s.sky ('blue' default), s.sun 0..1 (a sun flare in the side window).
//     marks: seat, head (pilot's head when seated), lever (lever pivot), leverTip (grip at lever 0), leverTip1 (at 1),
//     mach (dial centre), switches, stick, hatch (door centre), cams.
//   MJ.ranch(T)    INDOOR-lit moonlit desert ranch at night: blue-violet moonlight, a huge moon, stars, a split-rail fence,
//     a ranch house with warm windows and a porch lantern, a red barn, a windmill, sagebrush, Joshua trees, mountains.
//     marks: path (riding line along x at z 0), fall (where the rider lands), lantern, house. update(t): windmill turns.
//   MJ.doctor(T)   INDOOR (warm lamp at night): a small-town doctor's office: blinds over a night window, a door with a
//     CLOSED sign, shelves of bottles and books, a desk with a green banker's lamp, diplomas, an exam stool, a cabinet.
//     marks: stool (patient's seat, facing +z), doc (doctor standing spot), desk, sign, lamp.
//   MJ.sky(T)      OUTDOOR (env 'day' or 'snow'): open sky for flying shots: a cloud deck far below (y -260), the desert
//     floor under it (y -2600, hazy), big cloud puffs that stream past along -x at s.flow m/s (default 0) so a plane held
//     near the origin flies forward. update(t, s): s.flow (m/s), s.dir (yaw of the flow, default 0 = clouds move -x).
// ---- CAST specs (makeSticky) ----
//   youSpec (leather flight jacket, olive flight suit, leather flying helmet 'aviator': hide it with helmet(c, false)),
//   wifeSpec, friendSpec, doctorSpec, officerSpec, engineerSpec, crewSpec(i), helmet(c, on), dress(T, c) (adds
//   c.userData.look(look): 'jacket' | 'vest' (white undershirt for the doctor) by MATERIAL SWAP), tape(T, c) (adds
//   c.userData.tape(k 0..1, t): white tape bands wrapping the ribs, k = how many are on).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { usFlag } from './triton1960.js';
export const label = labelSprite;
export { inkShield, usFlag };

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o });
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;

// ================================================================ MATERIALS ==========================================
function metalTex(T, base, seed = 3, o = {}) { return cache(T, 'mt' + base + seed + JSON.stringify(o), () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.1), sh(base, 1.05)], 0.05, 0.11, 30, 120);
  if (o.plates) { x.strokeStyle = 'rgba(20,20,30,.3)'; x.lineWidth = 3; hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 4; for (let u = 0; u <= w; u += w / o.plates) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.stroke(); }
    for (let v = 0; v <= h; v += h / (o.rows ?? 2)) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); hx.beginPath(); hx.moveTo(0, v); hx.lineTo(w, v); hx.stroke(); } }
  if (o.rivets) for (let u = 10; u < w; u += 26) for (const v of [8, h / 2 - 8, h / 2 + 8, h - 8]) { x.fillStyle = sh(base, 1.22); x.beginPath(); x.arc(u, v, 3.2, 0, TAU); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(u, v, 3.2, 0, TAU); hx.fill(); }
  for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 30, 1.5); }
}, { strength: 1.0, blur: 1.0 })); }
function corrugTex(T, base, seed = 4) { return cache(T, 'corr' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 16) { const g = x.createLinearGradient(u, 0, u + 16, 0); g.addColorStop(0, sh(base, 0.84)); g.addColorStop(0.5, sh(base, 1.1)); g.addColorStop(1, sh(base, 0.84)); x.fillStyle = g; x.fillRect(u, 0, 16, h);
    const gh = hx.createLinearGradient(u, 0, u + 16, 0); gh.addColorStop(0, '#404040'); gh.addColorStop(0.5, '#e0e0e0'); gh.addColorStop(1, '#404040'); hx.fillStyle = gh; hx.fillRect(u, 0, 16, h); }
  const r = K.rng(seed); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(150,100,60,${0.06 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 4 + r() * 10, 10 + r() * 50); }
  x.strokeStyle = 'rgba(30,30,40,.3)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, h - 1); x.lineTo(w, h - 1); x.stroke(); }, { strength: 1.4 })); }
// the dry lake: tan clay cracked into polygons (raised plates, dark seams), some pale salt patches
function lakeTex(T) { return cache(T, 'lake', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = '#e6c994'; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, ['#efd6a4', '#dcbc84', '#f4e2b8', '#d8b47c'], 0.08, 0.2, 30, 160);
  // jittered grid "voronoi-ish" cells: draw each cell as a polygon from its neighbours' midpoints
  const N = 14, P = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) P.push([(i + 0.2 + r() * 0.6) * w / N, (j + 0.2 + r() * 0.6) * h / N]);
  const at = (i, j) => { const ii = (i + N) % N, jj = (j + N) % N, p = P[jj * N + ii]; return [p[0] + Math.floor(i / N) * w + (i < 0 ? -w : 0) * 0, p[1]]; };
  x.lineJoin = 'round';
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = P[j * N + i], ring = [];
    for (let a = 0; a < 6; a++) { const ang = a / 6 * TAU + r() * 0.4, rr = w / N * (0.48 + r() * 0.12); ring.push([c[0] + Math.cos(ang) * rr, c[1] + Math.sin(ang) * rr]); }
    for (const [ox, oy] of [[0, 0], [-w, 0], [w, 0], [0, -h], [0, h]]) { x.beginPath(); ring.forEach(([u, v], q) => (q ? x.lineTo(u + ox, v + oy) : x.moveTo(u + ox, v + oy))); x.closePath();
      x.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '200,160,110'},${0.08 + r() * 0.08})`; x.fill(); x.strokeStyle = 'rgba(120,80,45,.55)'; x.lineWidth = 3.5; x.stroke();
      hx.beginPath(); ring.forEach(([u, v], q) => (q ? hx.lineTo(u + ox, v + oy) : hx.moveTo(u + ox, v + oy))); hx.closePath(); hx.fillStyle = '#b8b8b8'; hx.fill(); hx.strokeStyle = '#202020'; hx.lineWidth = 6; hx.stroke(); } }
  for (let i = 0; i < 1800; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,250,235,.14)' : 'rgba(120,80,40,.1)'; x.fillRect(r() * w, r() * h, 2, 2); }
}, { strength: 1.6, blur: 1.4 })); }
function concTex(T) { return cache(T, 'conc', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#d4cdbd'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, ['#c4bcaa', '#ded8ca', '#cac2b0', '#b8b0a0'], 0.08, 0.18, 20, 100);
  x.strokeStyle = 'rgba(70,62,52,.5)'; x.lineWidth = 3; hx.strokeStyle = '#404040'; hx.lineWidth = 5; for (let u = 0; u <= w; u += 256) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.moveTo(0, u); hx.lineTo(w, u); hx.stroke(); }
  for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(60,50,40,${0.05 + r() * 0.07})`; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 40, 5 + r() * 20, r() * 3, 0, TAU); x.fill(); }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(60,50,40,.15)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.2 })); }
function woodTex(T, base = '#b98048', seed = 5) { return cache(T, 'wood' + base + seed, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const u = r() * w; x.strokeStyle = `rgba(${r() < 0.5 ? '90,50,20' : '255,220,170'},${0.08 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + (r() - 0.5) * 20, h / 3, u + (r() - 0.5) * 20, h * 2 / 3, u + (r() - 0.5) * 10, h); x.stroke(); }
  for (let i = 0; i < 4; i++) { const u = r() * w, v = r() * h; x.strokeStyle = 'rgba(80,40,15,.35)'; x.lineWidth = 2; x.beginPath(); x.ellipse(u, v, 6, 14, 0, 0, TAU); x.stroke(); } }, { strength: 0.8 })); }

function mats(T) { T0 = T; return cache(T, 'm', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    orange: S({ color: '#ff7414', roughness: 0.34, metalness: 0.05 }), orangeD: S({ color: '#d85a10', roughness: 0.4 }),
    silver: X(metalTex(T, '#c8ced6', 7, { plates: 6, rivets: true }), { roughness: 0.3, metalness: 0.55 }), silverD: S({ color: '#9aa2ac', roughness: 0.35, metalness: 0.5 }),
    steel: S({ color: '#aab4c0', roughness: 0.32, metalness: 0.6 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), dark: S({ color: '#2a2a32', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.55 }),
    rubber: S({ color: '#24222a', roughness: 0.85 }), glass: S({ color: '#2a5a9a', roughness: 0.08, metalness: 0.3, emissive: '#0a2a5a', emissiveIntensity: 0.25 }),
    white: S({ color: '#f4f4ee', roughness: 0.5 }), cream: S({ color: '#f2e8d0', roughness: 0.6 }), red: S({ color: '#d8282a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }),
    blue: S({ color: '#1f4aa8', roughness: 0.45 }), olive: S({ color: '#6a7238', roughness: 0.7 }), oliveD: S({ color: '#4e5628', roughness: 0.75 }), green: S({ color: '#2f8a4a', roughness: 0.5 }),
    brass: S({ color: '#e0b04a', roughness: 0.28, metalness: 0.75 }), wood: X(woodTex(T), { roughness: 0.75 }), woodD: X(woodTex(T, '#7a4a26', 9), { roughness: 0.75 }), woodL: X(woodTex(T, '#d8a868', 11), { roughness: 0.75 }),
    hangarW: X(corrugTex(T, '#e4ddd0'), { roughness: 0.55, metalness: 0.15 }), hangarR: X(corrugTex(T, '#b0b8c0', 6), { roughness: 0.45, metalness: 0.3 }), hangarRed: X(corrugTex(T, '#c8402e', 8), { roughness: 0.55 }),
    conc: X(concTex(T), { roughness: 0.92 }), lake: X(lakeTex(T), { roughness: 0.95 }),
    leaf: S({ color: '#5a8a3a', roughness: 0.9, flatShading: true }), leafD: S({ color: '#3f6a34', roughness: 0.9, flatShading: true }), sage: S({ color: '#8aa070', roughness: 0.95, flatShading: true }),
    bark: S({ color: '#8a6a4a', roughness: 0.9, flatShading: true }), rock: S({ color: '#b89a78', roughness: 0.9, flatShading: true }),
    leather: S({ color: '#7a4422', roughness: 0.6 }), leatherD: S({ color: '#4a2a16', roughness: 0.6 }), canvas: S({ color: '#ece4d0', roughness: 0.9 }),
  }; }); }
const glowCache = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!glowCache.has(k)) glowCache.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return glowCache.get(k); };
function textTex(T, lines, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 512, (x, w, h) => { x.fillStyle = o.bg ?? '#f8f4e6'; x.fillRect(0, 0, w, h); if (o.border !== false) { const b = o.bw ?? 18; x.strokeStyle = o.ink ?? INK; x.lineWidth = b; x.strokeRect(b, b, w - 2 * b, h - 2 * b); }
  x.fillStyle = o.ink ?? INK; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = Array.isArray(lines) ? lines : [lines], fs = o.fs ?? (h * 0.6 / L.length); L.forEach((l, i) => { x.font = FONT(fs); x.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.1); }); }); }

// ================================================================ THE X-1 ============================================
export const X1_L = 9.4, X1_R = 0.72, GEAR_Y = 1.18;
const x1R = (x) => { const tip = X1_L / 2; if (x > 1.4) { const s = (tip - x) / (tip - 1.4); return Math.max(0.015, X1_R * Math.pow(Math.max(0, 1 - (1 - s) * (1 - s)), 0.6)); }
  if (x < -2.3) { const s = (-2.3 - x) / (tip - 2.3); return X1_R * (1 - 0.36 * Math.pow(s, 1.4)); } return X1_R; };
function x1Tex(T) { return cache(T, 'x1tex', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(31);   // u around the fuselage, v along (0 tail .. 1 nose)
  x.fillStyle = '#ff7618'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 40, ['#ff8a2a', '#f06a10', '#ff9a3a'], 0.05, 0.1, 40, 160);
  // panel seams (rings along v, a few long seams along u), rivet lines
  x.strokeStyle = 'rgba(90,30,0,.42)'; x.lineWidth = 3; hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 4;
  for (const v of [0.08, 0.2, 0.34, 0.47, 0.58, 0.68, 0.79, 0.88]) { x.beginPath(); x.moveTo(0, h * (1 - v)); x.lineTo(w, h * (1 - v)); x.stroke(); hx.beginPath(); hx.moveTo(0, h * (1 - v)); hx.lineTo(w, h * (1 - v)); hx.stroke(); }
  for (const u of [0.0, 0.25, 0.5, 0.75]) { x.beginPath(); x.moveTo(u * w + 2, h * 0.1); x.lineTo(u * w + 2, h * 0.92); x.stroke(); }
  x.fillStyle = 'rgba(255,220,170,.55)'; hx.fillStyle = '#d0d0d0'; for (const v of [0.08, 0.2, 0.34, 0.47, 0.58, 0.68, 0.79]) for (let u = 6; u < w; u += 18) { x.beginPath(); x.arc(u, h * (1 - v) - 7, 2.2, 0, TAU); x.fill(); hx.beginPath(); hx.arc(u, h * (1 - v) - 7, 2.2, 0, TAU); hx.fill(); }
  // a dark anti-glare panel on the nose top (u .75 = top after the lathe turn) and soft sheen streaks
  x.fillStyle = 'rgba(60,20,0,.18)'; x.fillRect(w * 0.7, h * 0.02, w * 0.1, h * 0.14);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 3 + r() * 50, 2); }
}, { strength: 0.9, blur: 1.0 })); }
function roundelTex(T) { return cache(T, 'roundel', () => canvasTex(T, 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h);
  x.fillStyle = '#ffffff'; x.fillRect(16, 104, 224, 48); x.fillStyle = '#d42a2e'; x.fillRect(16, 118, 224, 20); x.fillStyle = '#1f347a'; x.beginPath(); x.arc(128, 128, 82, 0, TAU); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 30 : 76; x.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); } x.fill();
  x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 82, 0, TAU); x.stroke(); })); }
function artTex(T) { return cache(T, 'art', () => canvasTex(T, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.transform(1, 0, -0.22, 1, 0, 0);
  x.font = FONT(118, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 22; x.strokeText('Glamorous Glennis', 0, 0); x.fillStyle = '#ffffff'; x.fillText('Glamorous Glennis', 0, 0);
  x.fillStyle = '#1f4ac8'; x.fillRect(-430, 64, 860, 12); x.restore(); })); }
function flameTex(T) { return cache(T, 'flame', () => canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,250,220,1)'); g.addColorStop(0.35, 'rgba(160,220,255,.95)'); g.addColorStop(0.7, 'rgba(90,150,255,.55)'); g.addColorStop(1, 'rgba(70,110,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in'; const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); })); }
function ringTex(T) { return cache(T, 'ring', () => canvasTex(T, 256, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.45, 'rgba(255,255,255,.9)'); g.addColorStop(0.6, 'rgba(200,230,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }
export function x1(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'x1'; const rig = new T.Group(); rig.userData.keep = true; root.add(rig); const k = makeKit(T, rig), V = (x, y, z) => new T.Vector3(x, y, z);
  const skin = S({ map: x1Tex(T).map, normalMap: x1Tex(T).normalMap, normalScale: new T.Vector2(0.4, 0.4), roughness: 0.33, metalness: 0.05 });
  { const pts = [], N = 70; for (let i = 0; i <= N; i++) { const x = -X1_L / 2 + X1_L * i / N; pts.push(new T.Vector2(x1R(x), x)); }
    const g = new T.LatheGeometry(pts, 48); g.rotateZ(-Math.PI / 2); g.rotateX(Math.PI / 2);   // seam at the bottom
    const m = k.mesh(g, skin, 0, 0, 0, { ink: 'none', keep: true }); m.userData.inkClass = 'silhouette'; m.name = 'fuselage'; }
  // tail cap with 4 nozzles in a diamond
  k.cyl(x1R(-4.69) * 0.98, x1R(-4.69) * 0.98, 0.04, M.dark, -4.7, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 32, keep: true });
  const NOZ = [[0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]], flames = [];
  for (const [y, z] of NOZ) { k.cyl(0.13, 0.16, 0.34, M.steel, -4.84, y, z, { rot: [0, 0, Math.PI / 2], seg: 18, keep: true }); k.cyl(0.11, 0.11, 0.02, M.black, -5.02, y, z, { rot: [0, 0, Math.PI / 2], seg: 16, keep: true, ink: 'none' });
    const fg = new T.Group(); fg.position.set(-5.02, y, z); rig.add(fg); hidden(fg);
    const fm = new T.MeshBasicMaterial({ map: flameTex(T), transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false, color: '#ffffff' });
    for (const ry of [0, Math.PI / 2]) { const p = new T.Mesh(new T.PlaneGeometry(0.42, 3.4), fm); p.geometry.translate(0, -1.7, 0); p.geometry.rotateZ(-Math.PI / 2); p.rotation.set(ry, 0, 0); fg.add(p); }
    const core = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); core.scale.set(2.6, 1, 1); core.position.x = -0.25; fg.add(core);
    const diam = []; for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.SphereGeometry(0.075, 10, 6), core.material.clone()); d.scale.set(1.8, 1, 1); d.position.x = -0.65 - i * 0.45; fg.add(d); diam.push(d); }
    flames.push({ g: fg, fm, core, diam }); }
  // windscreen: a faired glass hump on the nose top, framed
  { const wy = x1R(2.45) * 0.86; const gl = k.mesh(new T.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2), M.glass, 2.45, wy, 0, { ink: 'none', s: [0.95, 0.36, 0.4], keep: true }); gl.userData.inkClass = 'silhouette';
    for (const dz of [-0.2, 0.2]) k.box(0.8, 0.05, 0.035, M.orangeD, 2.5, wy + 0.25, dz, { r: 0.012, rot: [dz > 0 ? 0.5 : -0.5, 0, 0], keep: true });
    k.box(0.05, 0.32, 0.6, M.orangeD, 2.1, wy + 0.08, 0, { r: 0.015, keep: true }); }
  // the hatch on the right side (+z) of the nose: a framed panel with a window and the lever
  const HX = 1.75, HY = 0.18, hatch = new T.Group(); hatch.position.set(HX, 0, 0); rig.add(hatch); hatch.userData.keep = true;
  { const kh = makeKit(T, hatch), rA = x1R(HX - 0.575) + 0.012, rB = x1R(HX + 0.575) + 0.012, R0 = x1R(HX) + 0.012, th0 = -0.36, thL = 1.15;   // CylinderGeometry theta 0 = +z, +pi/2 = +y after the turn
    const g = new T.CylinderGeometry(rA, rB, 1.15, 20, 1, true, th0, thL); g.rotateZ(Math.PI / 2); const door = kh.mesh(g, S({ color: '#ffb04a', roughness: 0.32, side: T.DoubleSide }), 0, 0, 0, { ink: 'none' }); door.userData.inkClass = 'silhouette';
    const fr = new T.CylinderGeometry(rA - 0.006, rB - 0.006, 1.27, 20, 1, true, th0 - 0.08, thL + 0.16); fr.rotateZ(Math.PI / 2); kh.mesh(fr, S({ color: '#5a2206', roughness: 0.5, side: T.DoubleSide }), 0, 0, 0, { ink: 'none' }).renderOrder = -1;
    const aW = 0.42; kh.mesh(new T.CircleGeometry(0.12, 20), M.glass, -0.18, R0 * Math.sin(aW) + 0.01 * Math.sin(aW), R0 * Math.cos(aW) + 0.012, { ink: 'none', rot: [-aW, 0, 0] });
    const lv = kh.group(0.26, 0, R0 + 0.03, 0); kh.cyl(0.05, 0.05, 0.05, M.steel, 0, 0, 0, { p: lv, rot: [Math.PI / 2, 0, 0], seg: 12 }); const arm = kh.group(0, 0, 0.03, 0, lv);
    kh.box(0.06, 0.42, 0.05, M.steel, 0, 0.21, 0, { p: arm, r: 0.014 }); kh.box(0.09, 0.15, 0.08, M.red, 0, 0.41, 0, { p: arm, r: 0.025 }); hatch.userData.arm = arm; }
  // wings, stabilisers, fin
  const wing = (sd) => { const s = new T.Shape(); s.moveTo(0.9, 0); s.lineTo(-1.0, 0); s.lineTo(-0.55, 4.25); s.lineTo(0.45, 4.25); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -0.04); g.rotateX(sd * Math.PI / 2);
    const m = k.mesh(g, M.orange, -0.4, -0.16, sd * 0.45, { ink: 'box', keep: true }); m.userData.inkClass = 'silhouette';
    const rd = k.mesh(new T.PlaneGeometry(0.9, 0.9), new T.MeshStandardMaterial({ map: roundelTex(T), transparent: true, roughness: 0.4 }), -0.42, -0.06, sd * 3.3, { ink: 'none', rot: [-Math.PI / 2, 0, 0], keep: true }); rd.userData.noCheck = true; };
  wing(1); wing(-1);
  for (const sd of [-1, 1]) { const s = new T.Shape(); s.moveTo(0.45, 0); s.lineTo(-0.5, 0); s.lineTo(-0.3, 1.7); s.lineTo(0.15, 1.7); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); g.translate(0, 0, -0.025); g.rotateX(sd * Math.PI / 2); k.mesh(g, M.orange, -4.0, 0.3, sd * 0.3, { ink: 'box', keep: true }); }
  { const s = new T.Shape(); s.moveTo(0.6, 0); s.lineTo(-0.85, 0); s.lineTo(-0.6, 1.45); s.lineTo(-0.1, 1.45); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); g.translate(0, 0, -0.03); k.mesh(g, M.orange, -3.85, 0.38, 0, { ink: 'box', keep: true }); }
  // fuselage roundels (rear sides), a pitot boom
  for (const sd of [-1, 1]) { const rd = k.mesh(new T.PlaneGeometry(0.75, 0.75), new T.MeshStandardMaterial({ map: roundelTex(T), transparent: true, roughness: 0.4 }), -2.7, 0.05, sd * (x1R(-2.7) + 0.012), { ink: 'none', rot: [0, sd > 0 ? 0 : Math.PI, 0], keep: true }); rd.userData.noCheck = true; }
  k.cyl(0.012, 0.012, 0.5, M.chrome, 4.85, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 6, keep: true });
  // nose art on the left side (-z)
  const art = k.mesh(new T.PlaneGeometry(1.7, 0.42), new T.MeshStandardMaterial({ map: artTex(T), transparent: true, roughness: 0.4, depthWrite: false }), 2.0, 0.08, -(x1R(2.0) + 0.02), { ink: 'none', rot: [0, Math.PI, 0], keep: true }); art.userData.noCheck = true; art.renderOrder = 2;
  // gear: nose gear + 2 mains under the wings
  const gear = new T.Group(); rig.add(gear); gear.userData.keep = true; { const kg = makeKit(T, gear);
    const leg = (x, z, L, wr) => { kg.cyl(0.04, 0.04, L, M.chrome, x, -L / 2 - 0.3, z, { seg: 8 }); kg.box(0.1, 0.12, 0.1, M.steel, x, -0.32, z, { r: 0.02 }); kg.cyl(wr, wr, 0.14, M.rubber, x, -GEAR_Y + wr, z + 0.0, { rot: [Math.PI / 2, 0, 0], seg: 18 }); kg.cyl(wr * 0.5, wr * 0.5, 0.15, M.steel, x, -GEAR_Y + wr, z, { rot: [Math.PI / 2, 0, 0], seg: 12 }); };
    leg(2.9, 0, 0.62, 0.22); leg(-0.6, 1.15, 0.6, 0.3); leg(-0.6, -1.15, 0.6, 0.3); kg.box(0.06, 0.06, 0.85, M.steel, -0.6, -0.45, 0.72, { r: 0.01, rot: [0.5, 0, 0] }); kg.box(0.06, 0.06, 0.85, M.steel, -0.6, -0.45, -0.72, { r: 0.01, rot: [-0.5, 0, 0] }); }
  // shock rings round the nose
  const cone = new T.Group(); rig.add(cone); hidden(cone); const rings = [];
  for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.05, 1, 1, 40, 1, true), new T.MeshBasicMaterial({ map: ringTex(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false, opacity: 0 }));
    m.rotation.z = -Math.PI / 2; cone.add(m); rings.push(m); }
  mergeStatic(T, rig); root.updateMatrixWorld(true);
  const shakeOf = (t, a = 1) => ({ dx: a * 0.03 * Math.sin(t * 47.1) * Math.sin(t * 3.1), dy: a * 0.05 * Math.sin(t * 53.7 + 1) + a * 0.02 * Math.sin(t * 19.3), dz: a * 0.02 * Math.sin(t * 41.3 + 2),
    rx: a * 0.03 * Math.sin(t * 39.7 + 0.5), ry: a * 0.008 * Math.sin(t * 29.1), rz: a * 0.018 * Math.sin(t * 44.9 + 1.3) });
  const marks = { nose: V(X1_L / 2, 0, 0), tail: V(-X1_L / 2, 0, 0), hatch: V(HX, HY, x1R(HX) + 0.02), art: V(2.0, 0.08, -(x1R(2.0) + 0.02)), cockpit: V(2.1, 0.35, 0), wingL: V(-0.7, -0.16, -4.6), wingR: V(-0.7, -0.16, 4.6), flames: V(-5.02, 0, 0) };
  root.userData = { kind: 'x1', marks, rig, hatch, gear, art, flames, cone, shakeOf,
    set(t, s = {}) { const a = s.shake ?? 0, q = shakeOf(t, a); rig.position.set(q.dx, q.dy, q.dz); rig.rotation.set(q.rx, q.ry, q.rz);
      gear.visible = s.gear ?? true; art.visible = !!s.art; hatch.visible = (s.hatch ?? 1) > 0.5; hatch.userData.arm.rotation.z = lerp(0.9, -0.6, clamp(s.lever ?? 1));
      const on = clamp(s.rockets ?? 0); flames.forEach((f, i) => { f.g.visible = on > 0.005; if (!f.g.visible) return; const fl = 1 + 0.12 * Math.sin(t * 37 + i * 1.7) + 0.08 * Math.sin(t * 61 + i);
        f.g.scale.set(lerp(0.3, 1, on) * fl, lerp(0.6, 1, on), lerp(0.6, 1, on)); f.fm.opacity = on; f.core.material.opacity = on; f.diam.forEach((d, j) => { d.material.opacity = on * (0.85 - j * 0.2) * (0.8 + 0.2 * Math.sin(t * 50 + j)); }); });
      const c = clamp(s.cone ?? 0); cone.visible = c > 0.005; if (cone.visible) rings.forEach((m, i) => { const ph = ((t * 1.6 + i / rings.length) % 1), L = 0.6 + ph * 3.2;
        m.scale.set(L * 0.55, L, L * 0.55); m.position.x = X1_L / 2 - L / 2 + 0.05; m.material.opacity = c * 0.55 * Math.sin(Math.PI * ph); });
      root.updateMatrixWorld(true); } };
  root.userData.set(0, {});
  return root; }

// ================================================================ SILVER TEST PLANE ==================================
export function silverPlane(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'silverPlane'; const rig = new T.Group(); rig.userData.keep = true; root.add(rig); const k = makeKit(T, rig), V = (x, y, z) => new T.Vector3(x, y, z);
  const L = 9.8, R = 0.62, fr = (x) => { if (x > 3.4) return R * Math.sqrt(Math.max(0.02, 1 - ((x - 3.4) / 1.6) ** 2)) * 0.9 + 0.05; if (x < -1.5) return R * (1 - 0.8 * ((-1.5 - x) / 3.4) ** 1.2); return R; };
  { const pts = []; for (let i = 0; i <= 60; i++) { const x = -4.9 + 9.9 * i / 60; pts.push(new T.Vector2(Math.max(0.03, fr(x)), x)); } const g = new T.LatheGeometry(pts, 40); g.rotateZ(-Math.PI / 2);
    const m = k.mesh(g, M.silver, 0, 0, 0, { ink: 'none' }); m.userData.inkClass = 'silhouette'; }
  // bubble canopy, red nose band + spinner, scoop, wings, tail
  k.mesh(new T.SphereGeometry(1, 20, 12, 0, TAU, 0, Math.PI / 2), M.glass, 0.6, R * 0.82, 0, { ink: 'none', s: [1.1, 0.55, 0.42] });
  k.cyl(R * 0.92, R * 0.92, 0.35, M.red, 4.1, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 32 }); k.cyl(0.02, 0.3, 0.6, M.red, 5.15, 0, 0, { rot: [0, 0, -Math.PI / 2], seg: 20 });
  k.box(1.6, 0.35, 0.5, M.silverD, -0.4, -R * 0.95, 0, { r: 0.12 });
  for (const sd of [-1, 1]) { const s = new T.Shape(); s.moveTo(1.2, 0); s.lineTo(-1.0, 0); s.lineTo(-0.3, 5.1); s.lineTo(0.5, 5.1); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); g.translate(0, 0, -0.05); g.rotateX(sd * Math.PI / 2); k.mesh(g, M.silver, 0.9, -0.3, sd * 0.4, { ink: 'box' });
    const rd = k.mesh(new T.PlaneGeometry(1.0, 1.0), new T.MeshStandardMaterial({ map: roundelTex(T), transparent: true, roughness: 0.4 }), 0.6, -0.2, sd * 3.9, { ink: 'none', rot: [-Math.PI / 2, 0, 0] }); rd.userData.noCheck = true;
    const st = new T.Shape(); st.moveTo(0.45, 0); st.lineTo(-0.5, 0); st.lineTo(-0.3, 1.8); st.lineTo(0.1, 1.8); st.closePath(); const g2 = new T.ExtrudeGeometry(st, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); g2.translate(0, 0, -0.025); g2.rotateX(sd * Math.PI / 2); k.mesh(g2, M.silver, -4.2, 0.05, sd * 0.15, { ink: 'box' }); }
  { const s = new T.Shape(); s.moveTo(0.4, 0); s.lineTo(-0.9, 0); s.lineTo(-0.6, 1.6); s.lineTo(-0.15, 1.6); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); g.translate(0, 0, -0.03); k.mesh(g, M.silver, -4.1, 0.15, 0, { ink: 'box' });
    k.box(0.5, 0.5, 0.07, M.yellow, -4.55, 0.95, 0, { r: 0.02 }); }
  // propeller (4 blades) on a keep group
  const prop = new T.Group(); prop.position.set(5.2, 0, 0); rig.add(prop); prop.userData.keep = true; { const kp = makeKit(T, prop); for (let i = 0; i < 4; i++) { const b = kp.group(0, 0, 0, 0); b.rotation.x = i / 4 * TAU; kp.box(0.06, 1.45, 0.22, M.dark, 0, 0.78, 0, { p: b, r: 0.05, rot: [0, 0.4, 0] }); kp.box(0.065, 0.16, 0.23, M.yellow, 0, 1.42, 0, { p: b, r: 0.03, rot: [0, 0.4, 0] }); } }
  const blur = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ color: '#c8d0d8', transparent: true, opacity: 0.25, depthWrite: false, side: T.DoubleSide })); blur.rotation.y = Math.PI / 2; blur.position.set(5.22, 0, 0); hidden(blur); rig.add(blur);
  // rivets that pop off (little bright discs flying from the wing roots)
  const riv = []; for (let i = 0; i < 10; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.015, 8), M.chrome); m.rotation.z = Math.PI / 2; hidden(m); rig.add(m); riv.push({ m, x: 1.0 - h01(i) * 2.2, z: (h01(i * 3.1) - 0.5) * 3.2, vx: (h01(i * 5.3) - 0.5) * 3, vy: 2 + h01(i * 7.1) * 3, vz: (h01(i * 9.7) - 0.5) * 4, dt: h01(i * 2.3) * 0.9 }); }
  mergeStatic(T, rig); root.updateMatrixWorld(true);
  root.userData = { kind: 'silverPlane', marks: { nose: V(5.2, 0, 0), canopy: V(0.6, R * 0.82 + 0.2, 0), tail: V(-4.9, 0, 0) },
    set(t, s = {}) { const a = s.shake ?? 0; rig.position.set(a * 0.05 * Math.sin(t * 43), a * 0.09 * Math.sin(t * 51 + 1), a * 0.04 * Math.sin(t * 37)); rig.rotation.set(a * 0.05 * Math.sin(t * 39 + 2), a * 0.015 * Math.sin(t * 27), a * 0.035 * Math.sin(t * 47 + 1));
      prop.rotation.x = t * (s.prop ?? 18) * TAU; blur.visible = (s.prop ?? 18) > 3;
      const t0 = s.rivets ?? -1; riv.forEach((R0) => { const u = t - (t0 + R0.dt); R0.m.visible = t0 >= 0 && u > 0 && u < 0.9; if (!R0.m.visible) return; R0.m.position.set(R0.x + R0.vx * u - 6 * u * u, -0.05 + R0.vy * u - 4.9 * u * u, R0.z + R0.vz * u); R0.m.rotation.set(u * 20, u * 13, 0); });
      root.updateMatrixWorld(true); } };
  root.userData.set(0, {});
  return root; }

// ================================================================ HORSE ==============================================
export function horse(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'horse'; const V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 3);
  const coat = o.coat ?? '#b5622c', coatD = sh(coat, 0.78), mane = o.mane ?? '#3a2214';
  const hide = (c) => S({ color: c, roughness: 0.62 }), CM = hide(coat), CD = hide(coatD), MN = S({ color: mane, roughness: 0.8, flatShading: true }), HOOF = S({ color: '#3a2a22', roughness: 0.6 }), WH = S({ color: '#f6f2ea', roughness: 0.6 });
  const body = new T.Group(); root.add(body); const k = makeKit(T, body);
  const ell = (p, s, m, par = body) => { const e = new T.Mesh(new T.SphereGeometry(1, 28, 18), m); e.position.set(...p); e.scale.set(...s); e.castShadow = true; e.receiveShadow = true; e.userData.inkClass = 'silhouette'; par.add(e); return e; };
  ell([0, 1.2, 0], [0.4, 0.42, 0.82], CM); ell([0, 1.24, 0.55], [0.38, 0.46, 0.42], CM); ell([0, 1.28, -0.58], [0.42, 0.46, 0.44], CM); ell([0, 1.0, 0.05], [0.3, 0.2, 0.6], CD);
  // saddle blanket, saddle, horn, cinch, stirrups
  { const bl = k.box(0.92, 0.04, 0.78, S({ color: o.blanket ?? '#2f6ad8', roughness: 0.8 }), 0, 1.6, 0.02, { r: 0.02 }); bl.rotation.x = 0.04; k.box(0.95, 0.045, 0.06, S({ color: '#ffd23a', roughness: 0.8 }), 0, 1.61, 0.36, { r: 0.01 });
    const sd = S({ color: '#7a3e1c', roughness: 0.5 }); k.mesh(new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), sd, 0, 1.6, 0.0, { ink: 'none', s: [0.36, 0.13, 0.42] }).userData.inkClass = 'silhouette';
    k.box(0.3, 0.16, 0.12, sd, 0, 1.7, -0.32, { r: 0.05 }); k.cyl(0.035, 0.05, 0.16, sd, 0, 1.76, 0.33, { seg: 10 }); k.sph(0.06, sd, 0, 1.85, 0.34, {});
    for (const s2 of [-1, 1]) { k.box(0.04, 0.62, 0.07, S({ color: '#5a2e14', roughness: 0.6 }), s2 * 0.42, 1.28, 0.0, { r: 0.01, rot: [0, 0, s2 * 0.12] }); k.mesh(new T.TorusGeometry(0.075, 0.016, 6, 14), M.steel, s2 * 0.46, 0.92, 0.0, { ink: 'none', rot: [0, Math.PI / 2, 0] }); } }
  // neck + head (a keep group so it can nod and graze)
  const neck = new T.Group(); neck.position.set(0, 1.42, 0.78); body.add(neck); const kn = makeKit(T, neck);
  { const nm = kn.cyl(0.17, 0.27, 0.8, CM, 0, 0.32, 0.12, { seg: 20, rot: [0.55, 0, 0] }); nm.userData.inkClass = 'silhouette';
    for (let i = 0; i < 8; i++) { const u = i / 7; const tf = kn.mesh(new T.ConeGeometry(0.07, 0.26, 5), MN, (h01(i + (o.seed ?? 3)) - 0.5) * 0.06, 0.15 + u * 0.55, -0.04 + u * 0.32 - 0.12, { ink: 'none', rot: [-1.6 + u * 0.4, 0, (h01(i * 3) - 0.5) * 0.6] }); tf.userData.inkClass = 'silhouette'; } }
  const head = new T.Group(); head.position.set(0, 0.68, 0.36); neck.add(head); const kh = makeKit(T, head);
  { const hm = kh.cyl(0.11, 0.17, 0.62, CM, 0, -0.12, 0.2, { seg: 18, rot: [1.15, 0, 0] }); hm.userData.inkClass = 'silhouette';
    kh.mesh(new T.SphereGeometry(1, 18, 12), CM, 0, -0.24, 0.42, { ink: 'none', s: [0.12, 0.11, 0.13] }).userData.inkClass = 'silhouette';
    kh.mesh(new T.SphereGeometry(1, 16, 10), CM, 0, 0.0, 0.02, { ink: 'none', s: [0.17, 0.17, 0.17] });
    for (const s2 of [-1, 1]) { kh.mesh(new T.ConeGeometry(0.045, 0.17, 6), CM, s2 * 0.08, 0.2, -0.02, { rot: [-0.25, 0, -s2 * 0.25] }); kh.sph(0.026, S({ color: '#140e10', roughness: 0.2 }), s2 * 0.14, 0.02, 0.1, {}); kh.sph(0.008, WH, s2 * 0.15, 0.035, 0.12, {});
      kh.sph(0.018, S({ color: '#2a1612', roughness: 0.5 }), s2 * 0.05, -0.3, 0.52, {}); }
    if (o.blaze) { const bz = kh.mesh(new T.PlaneGeometry(0.07, 0.5), WH, 0, -0.07, 0.29, { ink: 'none', rot: [-1.15 + Math.PI / 2 - 0.12, 0, 0] }); bz.position.set(0, -0.05, 0.27); bz.rotation.set(-0.42, 0, 0); }
    for (let i = 0; i < 4; i++) kh.mesh(new T.ConeGeometry(0.05, 0.18, 5), MN, (i - 1.5) * 0.04, 0.16, 0.08, { ink: 'none', rot: [1.9, 0, (i - 1.5) * 0.3] });
    // bridle
    const br = S({ color: '#3a1e10', roughness: 0.6 }); kh.mesh(new T.TorusGeometry(0.15, 0.014, 6, 20), br, 0, -0.18, 0.32, { ink: 'none', rot: [1.15 + Math.PI / 2, 0, 0], s: [0.85, 1, 1] }); }
  // reins (static, from the bit back to the horn)
  { const rn = S({ color: '#3a1e10', roughness: 0.6 }); for (const s2 of [-1, 1]) k.tube([[s2 * 0.12, 1.92, 1.45], [s2 * 0.2, 1.7, 1.0], [s2 * 0.1, 1.78, 0.4]], 0.012, rn, { segs: 12, radial: 5 }); }
  // legs: hip groups (rotation.x swings), knee groups
  const legs = []; for (const [x, z, front] of [[-0.2, 0.62, 1], [0.2, 0.62, 1], [-0.22, -0.62, 0], [0.22, -0.62, 0]]) { const hip = new T.Group(); hip.position.set(x, 1.12, z); body.add(hip); const kl = makeKit(T, hip);
    const up = kl.cyl(front ? 0.1 : 0.14, 0.075, 0.5, CM, 0, -0.25, front ? 0 : -0.04, { seg: 12 }); up.userData.inkClass = 'silhouette';
    const knee = new T.Group(); knee.position.set(0, -0.5, 0); hip.add(knee); const kk = makeKit(T, knee);
    kk.cyl(0.06, 0.055, 0.5, o.socks && !front ? WH : CD, 0, -0.25, 0, { seg: 10 }); kk.sph(0.07, CD, 0, 0, 0, {}); kk.cyl(0.075, 0.09, 0.1, HOOF, 0, -0.54, 0.02, { seg: 12 }); legs.push({ hip, knee, front, x, z }); }
  // tail
  const tail = new T.Group(); tail.position.set(0, 1.42, -0.98); body.add(tail); { const kt = makeKit(T, tail); for (let i = 0; i < 7; i++) { const tf = kt.mesh(new T.ConeGeometry(0.07, 0.7, 6), MN, (h01(i * 2.1) - 0.5) * 0.1, -0.35, -0.08 - h01(i) * 0.06, { ink: 'none', rot: [Math.PI - 0.3 + (h01(i * 4.7) - 0.5) * 0.4, 0, (h01(i * 1.3) - 0.5) * 0.4] }); tf.userData.inkClass = 'silhouette'; } }
  root.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
  const marks = { seat: V(0, 1.64, -0.02), head: V(0, 2.1, 1.3), mouth: V(0, 1.85, 1.6) };
  const SPEED = { walk: 1.4, trot: 3.0 };
  root.userData = { kind: 'horse', marks, speed: SPEED, body, neck, head, legs, tail,
    update(t, u = {}) { const pose = u.pose || 'stand', ph = (o.seed ?? 3) * 0.37;
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0);
      tail.rotation.set(0.25 + 0.08 * Math.sin(t * 1.7 + ph), 0, 0.25 * Math.sin(t * 2.3 + ph));
      if (pose === 'walk' || pose === 'trot') { const tr = pose === 'trot', SL = tr ? 1.6 : 1.1, d = u.dist ?? t * (u.speed ?? SPEED[pose]), a = TAU * d / SL + ph;
        const off = tr ? [0, 0.5, 0.5, 0] : [0.25, 0.75, 0.0, 0.5];
        legs.forEach((L, i) => { const q = a + off[i] * TAU, sw = Math.sin(q), lift = Math.max(0, Math.cos(q)); L.hip.rotation.x = (tr ? 0.42 : 0.32) * sw; L.knee.rotation.x = (L.front ? 1 : -1) * lift * (tr ? 0.9 : 0.6) * (L.front ? 1 : 0.7); });
        body.position.y = (tr ? 0.05 : 0.025) * Math.sin(2 * a); body.rotation.x = 0.012 * Math.sin(2 * a + 1); neck.rotation.x = 0.06 * Math.sin(2 * a + 0.6) + 0.05; head.rotation.x = 0.05 * Math.sin(2 * a + 1.2); }
      else { legs.forEach((L) => { L.hip.rotation.x = 0; L.knee.rotation.x = 0; });
        if (pose === 'graze') { neck.rotation.x = 0.95 + 0.03 * Math.sin(t * 2 + ph); head.rotation.x = 0.35 + 0.08 * Math.sin(t * 6 + ph); }
        else if (pose === 'rear') { const k = clamp(u.k ?? 1); body.position.set(0, 0.0, -0.62 * k * 0); body.rotation.x = -0.55 * k; body.position.y = Math.sin(0.55 * k) * 0.62; body.position.z = -0.62 * (1 - Math.cos(0.55 * k));
          legs.forEach((L) => { if (L.front) { L.hip.rotation.x = -0.7 * k + 0.25 * k * Math.sin(t * 9); L.knee.rotation.x = 1.3 * k; } else L.hip.rotation.x = 0.55 * k; }); neck.rotation.x = -0.3 * k; head.rotation.x = -0.2 * k; }
        else { neck.rotation.x = 0.1 + 0.05 * Math.sin(t * 0.9 + ph); head.rotation.x = 0.04 * Math.sin(t * 1.3 + ph); neck.rotation.y = 0.12 * Math.sin(t * 0.5 + ph); } }
      root.updateMatrixWorld(true); } };
  root.userData.update(0, {});
  return root; }

// ================================================================ SMALL PROPS ========================================
export function broom(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'broom'; const stub = new T.Group(), rest = new T.Group(); g.add(stub, rest); g.userData.keep = true;
  const ks = makeKit(T, stub), kr = makeKit(T, rest), hm = S({ color: '#e8402a', roughness: 0.45 });
  ks.cyl(0.024, 0.024, 0.62, hm, 0, 0.31, 0, { seg: 10 }); ks.cyl(0.027, 0.027, 0.03, S({ color: '#f8e8c0', roughness: 0.5 }), 0, 0.005, 0, { seg: 10 });   // the sawn stub: y 0 .. 0.62 (pale cut end at y 0)
  kr.cyl(0.024, 0.024, 0.78, hm, 0, -0.39, 0, { seg: 10 }); kr.cyl(0.03, 0.03, 0.05, M.red, 0, 0.62 + 0.0 - 0.0 + 0.0, 0, { seg: 10 }).position.y = 0.6;
  // straw brush at the bottom of the rest (y -0.78 .. -1.18)
  { const bm = S({ color: '#e8c058', roughness: 0.9, flatShading: true }); const br = kr.lathe([[0.03, 0], [0.09, -0.08], [0.15, -0.4], [0.0, -0.42]], bm, 0, -0.78, 0, { seg: 16 }); br.scale.z = 0.45; kr.cyl(0.07, 0.07, 0.05, M.red, 0, -0.84, 0, { seg: 14 }).scale.z = 0.5; kr.cyl(0.085, 0.085, 0.03, M.red, 0, -0.95, 0, { seg: 14 }).scale.z = 0.5; }
  stub.children.forEach(m => (m.castShadow = true)); g.userData.stub = stub; g.userData.rest = rest; return g; }
export function saw(T) { const M = mats(T), g = new T.Group(); g.name = 'saw'; const k = makeKit(T, g);
  k.box(0.16, 0.12, 0.035, M.woodL, 0, 0, 0, { r: 0.03 }); const s = new T.Shape(); s.moveTo(0.06, -0.05); s.lineTo(0.62, -0.04); s.lineTo(0.62, 0.03); s.lineTo(0.06, 0.08); s.closePath();
  k.ext(s, 0.006, M.chrome, 0, 0, 0, { bevel: 0.002 }); for (let i = 0; i < 18; i++) { const tt = new T.Shape(), x0 = 0.08 + i * 0.03; tt.moveTo(x0, -0.05); tt.lineTo(x0 + 0.03, -0.05); tt.lineTo(x0 + 0.015, -0.07); tt.closePath(); k.ext(tt, 0.004, M.steel, 0, 0, 0, { bevel: 0 }); } return g; }
export function tapeRoll(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.mesh(new T.TorusGeometry(0.05, 0.022, 8, 20), M.white, 0, 0, 0, { ink: 'none' }); k.cyl(0.035, 0.035, 0.04, M.cream, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 14, open: true }); return g; }
function stampTex(T, text = 'GROUNDED') { return cache(T, 'stamp' + text, () => canvasTex(T, 1024, 360, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.12);
  x.strokeStyle = '#e0201c'; x.lineWidth = 26; x.strokeRect(-460, -130, 920, 260); x.lineWidth = 9; x.strokeRect(-430, -102, 860, 204); x.fillStyle = '#e0201c'; x.font = FONT(170); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, 8);
  x.globalCompositeOperation = 'destination-out'; const r = K.rng(4); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; x.fillRect(-470 + r() * 940, -140 + r() * 280, 2 + r() * 8, 2 + r() * 5); } x.restore(); })); }
function formTex(T) { return cache(T, 'pform', () => canvasTex(T, 512, 680, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = INK; x.font = FONT(44); x.textAlign = 'center'; x.fillText('PILOT FITNESS', w / 2, 70); x.fillRect(40, 92, w - 80, 5);
  x.font = FONT(30, 700); x.textAlign = 'left'; ['EYES', 'HEART', 'LUNGS', 'BONES', 'RIBS'].forEach((s, i) => { const y = 160 + i * 86; x.fillStyle = INK; x.fillText(s, 60, y); x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(w - 130, y - 32, 44, 44); if (i < 4) { x.strokeStyle = '#2a8a3a'; x.lineWidth = 8; x.beginPath(); x.moveTo(w - 124, y - 12); x.lineTo(w - 110, y + 4); x.lineTo(w - 84, y - 34); x.stroke(); } x.fillStyle = 'rgba(40,40,60,.35)'; x.fillRect(170, y - 8, 180, 4); }); })); }
export function clipboard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'clipboard'; const k = makeKit(T, g);
  k.box(0.34, 0.46, 0.014, M.woodL, 0, 0, 0, { r: 0.008 }); k.box(0.3, 0.41, 0.004, S({ map: formTex(T), roughness: 0.8 }), 0, -0.01, 0.009, { r: 0, ink: 'none' }); k.box(0.14, 0.05, 0.03, M.steel, 0, 0.21, 0.012, { r: 0.008 });
  const st = new T.Mesh(new T.PlaneGeometry(0.4, 0.14), new T.MeshBasicMaterial({ map: stampTex(T, o.text || 'GROUNDED'), transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); st.position.set(0, -0.04, 0.014); st.userData.noCheck = true; st.userData.inkClass = 'hidden'; st.renderOrder = 3; g.add(st);
  g.userData.setStamp = (kk) => { st.material.opacity = clamp(kk * 3); const s = lerp(1.6, 1, sstep(0, 1, kk)); st.scale.set(s, s, 1); st.visible = kk > 0.002; }; g.userData.setStamp(0); return g; }
export function bigStamp(T, o = {}) { const g = new T.Group(); g.name = 'bigStamp'; const m = new T.Mesh(new T.PlaneGeometry(1.6, 0.56), new T.MeshBasicMaterial({ map: stampTex(T, o.text || 'GROUNDED'), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0, fog: false }));
  m.renderOrder = 8; m.userData.noCheck = true; m.userData.inkClass = 'hidden'; g.add(m); g.userData.set = (kk) => { m.material.opacity = clamp(kk * 4); const s = lerp(1.7, 1, sstep(0, 0.35, kk)); m.scale.set(s, s, 1); m.visible = kk > 0.002; }; g.userData.set(0); return g; }
export function rubberStamp(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.box(0.1, 0.03, 0.06, M.dark, 0, 0.015, 0, { r: 0.008 }); k.cyl(0.015, 0.02, 0.07, M.woodD, 0, 0.065, 0, { seg: 10 }); k.sph(0.032, M.red, 0, 0.12, 0, {}); return g; }
export function lantern(T) { const M = mats(T), g = new T.Group(); g.name = 'lantern'; const k = makeKit(T, g);
  k.cyl(0.08, 0.09, 0.05, M.red, 0, 0.025, 0, { seg: 16 }); k.cyl(0.065, 0.065, 0.16, S({ color: '#fff4c8', emissive: '#ffb84a', emissiveIntensity: 2.2, roughness: 0.2, transparent: true, opacity: 0.9 }), 0, 0.13, 0, { seg: 16, ink: 'none' });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.cyl(0.006, 0.006, 0.18, M.steel, Math.cos(a) * 0.075, 0.13, Math.sin(a) * 0.075, { seg: 4 }); } k.cyl(0.09, 0.05, 0.05, M.red, 0, 0.235, 0, { seg: 16 }); k.mesh(new T.TorusGeometry(0.06, 0.006, 6, 16, Math.PI), M.steel, 0, 0.29, 0, { ink: 'none' });
  const glow = new T.Mesh(new T.SphereGeometry(0.28, 16, 10), new T.MeshBasicMaterial({ color: '#ffb050', transparent: true, opacity: 0.22, depthWrite: false, blending: T.AdditiveBlending, fog: false })); glow.position.y = 0.13; hidden(glow); g.add(glow); g.userData.glow = glow; return g; }
export function thought(T) { const g = new T.Group(); g.name = 'thought'; const tex = cache(T, 'thought', () => canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const puffs = [[256, 230, 150], [150, 230, 95], [362, 230, 95], [200, 150, 90], [320, 150, 90], [256, 310, 100], [160, 300, 70], [356, 300, 70]];
  x.fillStyle = INK; for (const [u, v, rr] of puffs) { x.beginPath(); x.arc(u, v, rr + 14, 0, TAU); x.fill(); } x.fillStyle = '#ffffff'; for (const [u, v, rr] of puffs) { x.beginPath(); x.arc(u, v, rr, 0, TAU); x.fill(); }
  for (const [u, v, rr] of [[120, 420, 30], [80, 470, 18]]) { x.fillStyle = INK; x.beginPath(); x.arc(u, v, rr + 10, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(u, v, rr, 0, TAU); x.fill(); } }));
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: 0 })); m.renderOrder = 7; m.userData.noCheck = true; m.userData.inkClass = 'hidden'; g.add(m);
  g.userData.set = (kk) => { m.material.opacity = clamp(kk * 3); const s = lerp(0.6, 1, sstep(0, 0.3, kk)); m.scale.set(s, s, 1); m.visible = kk > 0.002; }; g.userData.set(0); return g; }

// ================================================================ CAST ===============================================
const LEATHER = '#8c4e26', OLIVE = '#6f7642', KHAKI = '#c9ad74';
export const youSpec = (o = {}) => ({ bean: true, seed: 381, hat: 'aviator', hatC: '#7a4a28', hair: '#3a2416', hairStyle: 'side', costume: { base: LEATHER, collar: '#f0e4c8', buttons: '#2a1a12', trousers: OLIVE, belt: '#3a2a1e', buckle: '#e0c060', patch: '#1f3a8a', seed: 381 }, sleeve: LEATHER, legC: OLIVE, shoe: '#2a1a12', ...o });
export const wifeSpec = (o = {}) => ({ bean: true, seed: 382, hat: 'none', hair: '#8a3a1a', hairStyle: 'bob', brows: 'thin', costume: { base: '#e2483a', collar: '#fbf4e4', buttons: '#fbf4e4', trousers: '#2f5aa0', belt: '#5a3a1e', buckle: '#e0c060', seed: 382 }, sleeve: '#e2483a', legC: '#2f5aa0', shoe: '#7a3e1c', R: 0.265, top: 1.32, hip: 0.75, ...o });
export const friendSpec = (o = {}) => ({ bean: true, seed: 383, hat: 'flatcap', hatC: '#6a7238', hair: '#c8944a', hairStyle: 'side', costume: { base: '#e0cf9c', collar: '#cdb984', buttons: '#7a5a2a', trousers: OLIVE, belt: '#3a2a1e', seed: 383 }, sleeve: '#e0cf9c', legC: OLIVE, shoe: '#2a1a12', ...o });
export const doctorSpec = (o = {}) => ({ bean: true, seed: 384, hat: 'none', hair: '#d8d4cc', hairStyle: 'side', glasses: true, tache: true, tacheC: '#cfcac0', costume: { base: '#b8d2ee', coat: '#fbfbf8', buttons: '#d0d0c8', cravat: '#c83a2a', trousers: '#3a3a4c', seed: 384 }, sleeve: '#fbfbf8', legC: '#3a3a4c', shoe: '#2a1a14', ...o });
export const officerSpec = (o = {}) => ({ bean: true, seed: 385, hat: 'kepi', hatC: '#7a6e48', trimC: '#e0b84a', hair: '#5a4a3a', hairStyle: 'side', tache: true, tacheC: '#4a3a2a', costume: { base: KHAKI, collar: '#b8985e', buttons: '#e0c060', cravat: '#5a4a2a', trousers: KHAKI, belt: '#5a3a1e', buckle: '#e0c060', seed: 385 }, sleeve: KHAKI, legC: '#b49a64', shoe: '#2a1a14', ...o });
export const engineerSpec = (o = {}) => ({ bean: true, seed: 386, hat: 'none', hair: '#2a1a14', hairStyle: 'side', glasses: true, costume: { base: '#f8f6ee', collar: '#ffffff', buttons: '#c8c8c0', cravat: '#2a4a9a', trousers: '#4a4a5a', belt: '#2a2420', seed: 386 }, sleeve: '#f8f6ee', legC: '#4a4a5a', shoe: '#2a1a14', ...o });
const CREWV = [{ hair: '#2a1a14' }, { hair: '#6a3a1e', tache: true, tacheC: '#6a3a1e' }, { hair: '#e8b84a' }, { hair: '#1a1214', glasses: true }, { hair: '#8a4a22' }, { hair: '#3a2a22', tache: true, tacheC: '#3a2a22' }];
export const crewSpec = (i = 0, o = {}) => ({ bean: true, seed: 390 + i, hairStyle: ['side', 'bowl'][i % 2], ...CREWV[i % CREWV.length], hat: ['flatcap', 'beanie', 'none'][i % 3], hatC: ['#5a6230', '#c8402e', '#000'][i % 3],
  costume: { base: i % 2 ? '#7a8450' : '#5e6a3a', collar: '#4e5628', buttons: '#2a2a20', trousers: i % 2 ? '#7a8450' : '#5e6a3a', belt: i % 3 === 1 ? '#2a2420' : undefined, patch: i % 2 ? '#ffd23a' : undefined, seed: 390 + i }, sleeve: i % 2 ? '#7a8450' : '#5e6a3a', legC: i % 2 ? '#7a8450' : '#5e6a3a', shoe: '#2a1a12', ...o });
export function helmet(c, on) { if (c.hat) c.hat.visible = !!on; }
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
function vestTex(T) { return cache(T, 'vest', () => { const S2 = 512, cv = document.createElement('canvas'); cv.width = cv.height = S2; const x = cv.getContext('2d'), r = K.rng(5);
  x.fillStyle = '#8ebce6'; x.fillRect(0, 0, S2, S2); for (let u = 0; u < S2; u += 10) { x.fillStyle = 'rgba(40,70,120,.13)'; x.fillRect(u, 0, 4, S2); }
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.03})`; x.fillRect(r() * S2, r() * S2, 2 + r() * 4, 1); }
  x.fillStyle = '#7aa8d4'; x.beginPath(); x.moveTo(S2 / 2 - 90, 0); x.quadraticCurveTo(S2 / 2, 110, S2 / 2 + 90, 0); x.fill(); x.strokeStyle = 'rgba(26,19,22,.5)'; x.lineWidth = 5; x.stroke();
  x.fillStyle = OLIVE; x.fillRect(0, 430, S2, S2 - 430); x.fillStyle = '#3a2a1e'; x.fillRect(0, 418, S2, 26);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; }); }
// c.userData.look('jacket' | 'vest'): the doctor's look swaps the torso map and the sleeve / shoulder-cap MATERIALS (setLight
// re-tints the stock ones each shot, so never recolour them). Call it at the start of every act that shows the character.
export function dress(T, c) { c.userData = c.userData || {}; const torso = torsoOf(c), ctex0 = torso.material.map, map0 = torso.material.map;
  const armMeshes = ['l', 'r'].flatMap(s => [c.arms[s] && c.arms[s].sleeve, c.arms[s] && c.arms[s].cap]).filter(Boolean).map(m => [m, m.material]); const ALT = new Map();
  c.userData.look = (look = 'jacket') => { const tex = look === 'vest' ? vestTex(T) : map0; if (torso.material.map !== tex) { torso.material.map = tex; torso.material.needsUpdate = true; } if (tex !== map0) tex.offset.copy(ctex0.offset);
    for (const [mesh, m0] of armMeshes) { if (look === 'jacket') { if (mesh.material !== m0) mesh.material = m0; continue; }
      let am = ALT.get(m0.uuid); if (!am) { const col = new T.Color('#8ebce6'); am = m0.clone(); am.map = null; am.color.copy(col).multiplyScalar(0.45); if (am.emissive) am.emissive.copy(col).multiplyScalar(0.55); ALT.set(m0.uuid, am); }
      if (mesh.material !== am) mesh.material = am; }
    if (c.hat && look === 'vest') c.hat.visible = false; c.root.updateMatrixWorld(true); };
  return c; }
// c.userData.tape(k, t): white surgical tape bands round the ribs (k 0..1: how many are on, each one wraps in over ~0.08 of k)
export function tape(T, c) { c.userData = c.userData || {}; const torso = torsoOf(c); c.body.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(torso), inv = c.body.matrixWorld.clone().invert(); bb.applyMatrix4(inv);
  const sz = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3()), N = 5, bands = [], tm = new T.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.55, emissive: '#6a6a66', emissiveIntensity: 0.25 });
  for (let i = 0; i < N; i++) { const y = bb.min.y + sz.y * (0.34 + i * 0.075), w = sz.x / 2 * 1.035 * (1 - 0.12 * Math.pow((i - 1) / 4, 2)), g = new T.Mesh(new T.CylinderGeometry(w, w, 0.055, 32, 1, true), tm);
    g.position.set(ctr.x, y, ctr.z); g.scale.z = Math.max(0.3, sz.z / sz.x) * 1.08; g.rotation.z = (i % 2 ? 1 : -1) * 0.05; g.userData.noCheck = true; g.castShadow = false; c.body.add(g); bands.push(g); }
  c.userData.tape = (k) => { bands.forEach((b, i) => { const q = clamp((k * N - i) / 1); b.visible = q > 0.01; b.scale.x = lerp(0.2, 1, q); b.scale.y = 1; }); }; c.userData.tape(0); return c; }

// ================================================================ SHARED SCENERY =====================================
const cloneTex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = T0.RepeatWrapping; c.repeat.set(rx, ry); return c; };
function joshua(T, k, x, z, s = 1, seed = 1, M) { const r = K.rng(seed), bark = M.bark, lf = [M.leaf, M.leafD, M.sage][seed % 3];
  const g = k.group(x, 0, z, r() * TAU); const H = (2.4 + r() * 1.6) * s; k.cyl(0.16 * s, 0.24 * s, H, bark, 0, H / 2, 0, { p: g, seg: 7 });
  const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), L = (0.8 + r() * 0.9) * s, el = 0.5 + r() * 0.6, bx = Math.cos(a) * Math.cos(el) * L, by = H * (0.75 + r() * 0.2), bz = Math.sin(a) * Math.cos(el) * L;
    const b = k.cyl(0.1 * s, 0.13 * s, L, bark, bx / 2, by + Math.sin(el) * L / 2, bz / 2, { p: g, seg: 6 }); b.position.set(bx / 2, by + Math.sin(el) * L / 2, bz / 2); b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(bx, Math.sin(el) * L, bz).normalize());
    const tx = bx, ty = by + Math.sin(el) * L + 0.2 * s, tz = bz; for (let j = 0; j < 9; j++) { const ca = j / 9 * TAU; k.mesh(new T.ConeGeometry(0.05 * s, 0.55 * s, 4), lf, tx + Math.cos(ca) * 0.12 * s, ty + 0.05, tz + Math.sin(ca) * 0.12 * s, { p: g, ink: 'none', rot: [Math.sin(ca) * 0.9, 0, -Math.cos(ca) * 0.9] }); }
    k.mesh(new T.IcosahedronGeometry(0.22 * s, 0), lf, tx, ty, tz, { p: g, ink: 'none' }); }
  for (let j = 0; j < 8; j++) { const ca = j / 8 * TAU; k.mesh(new T.ConeGeometry(0.05 * s, 0.5 * s, 4), lf, Math.cos(ca) * 0.12 * s, H + 0.15 * s, Math.sin(ca) * 0.12 * s, { p: g, ink: 'none', rot: [Math.sin(ca) * 0.8, 0, -Math.cos(ca) * 0.8] }); }
  return g; }
function sage(T, k, x, z, s, M, seed) { const r = K.rng(seed); for (let i = 0; i < 3; i++) k.mesh(new T.IcosahedronGeometry((0.35 + r() * 0.3) * s, 0), r() < 0.5 ? M.sage : M.leafD, x + (r() - 0.5) * 0.6 * s, 0.22 * s, z + (r() - 0.5) * 0.6 * s, { ink: 'none', s: [1, 0.62, 1], cast: false }); }
function mountains(T, root, o = {}) { const R0 = o.r ?? 1600, n = 160, g = new T.BufferGeometry(), P = [], Cc = [], I = [], c1 = new T.Color(o.base ?? '#8a90c8'), c2 = new T.Color(o.top ?? '#c8b8d8'), c3 = new T.Color(o.foot ?? '#b8a0a0'), cc = new T.Color(), seed = o.seed ?? 3;
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, hh = (o.h ?? 160) * (0.35 + 0.65 * Math.pow(vnoise(i * 0.09 + seed, 3), 1.4)) * (0.6 + 0.4 * vnoise(i * 0.31, 7)) + (o.h ?? 160) * 0.25 * Math.abs(Math.sin(i * 0.47 + seed)) * vnoise(i * 0.2, 1);
    const rr = R0 + 120 * vnoise(i * 0.13, 9); for (const [y, cl] of [[-20, c3], [hh * 0.45, c1], [hh, c2]]) { P.push(Math.sin(a) * rr, y, Math.cos(a) * rr); cc.copy(cl); Cc.push(cc.r, cc.g, cc.b); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; I.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); const gn = g.toNonIndexed(); gn.computeVertexNormals();
  const m = new T.Mesh(gn, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, side: T.DoubleSide, emissive: o.glow ?? '#4a5a90', emissiveIntensity: o.glowI ?? 0.3, fog: o.fog ?? true }));
  m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; m.castShadow = false; root.add(m); return m; }

// ================================================================ THE BASE (exterior) ================================
export function base(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'base'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 47), skip = [], upd = [];
  // the endless dry lake, the concrete apron, taxi lines
  { const lt = lakeTex(T), m = S({ map: cloneTex(lt.map, 110, 110), normalMap: cloneTex(lt.normalMap, 110, 110), normalScale: new T.Vector2(0.5, 0.5), roughness: 0.95 });
    const lake = k.mesh(new T.PlaneGeometry(5000, 5000), m, 0, -0.03, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false, keep: true }); lake.userData.inkClass = 'silhouette'; lake.userData.noCheck = true; }
  k.box(74, 0.08, 50, M.conc, 0, 0.0, -6, { r: 0, uv: 9, cls: 'silhouette', cast: false });
  for (let x = -30; x <= 30; x += 6) k.box(3, 0.01, 0.25, M.yellow, x, 0.045, 10.5, { r: 0, ink: 'none', cast: false });
  k.box(0.25, 0.01, 30, M.yellow, 0, 0.045, -4, { r: 0, ink: 'none', cast: false });
  // the hangar: corrugated side walls, a barrel roof, an arched front gable with the doors slid open
  const HZ = -26, HD = 30, HW = 40, WH = 6, AR = 30, AC = -16.4, AA = Math.asin(20 / AR);
  const wallM = S({ map: cloneTex(M.hangarW.map, 0.33, 0.33), normalMap: cloneTex(M.hangarW.normalMap, 0.33, 0.33), normalScale: new T.Vector2(0.5, 0.5), roughness: 0.55, metalness: 0.15, side: T.DoubleSide });
  { for (const sd of [-1, 1]) k.box(0.3, WH, HD, M.hangarW, sd * HW / 2, WH / 2, HZ - HD / 2, { r: 0, uv: 3, cls: 'silhouette' });
    const g = new T.CylinderGeometry(AR, AR, HD, 64, 1, true, Math.PI - AA, 2 * AA); g.rotateX(Math.PI / 2); const roof = k.mesh(g, S({ map: cloneTex(M.hangarR.map, 14, 6), normalMap: cloneTex(M.hangarR.normalMap, 14, 6), normalScale: new T.Vector2(0.5, 0.5), roughness: 0.42, metalness: 0.35, side: T.DoubleSide }), 0, AC, HZ - HD / 2, { ink: 'none' }); roof.userData.inkClass = 'silhouette';
    for (let i = 0; i <= 6; i++) { const z = HZ - i * HD / 6, rib = []; for (let j = 0; j <= 24; j++) { const a = Math.PI / 2 - AA + 2 * AA * j / 24; rib.push([AR * Math.cos(a) * 1.002, AC + AR * Math.sin(a) + 0.06, z]); } k.tube(rib, 0.09, M.silverD, { segs: 40, radial: 6, cast: false }); }
    const gable = (z, door) => { const s = new T.Shape(); s.moveTo(-HW / 2, 0); s.lineTo(-HW / 2, WH); s.absarc(0, AC, AR, Math.PI / 2 + AA, Math.PI / 2 - AA, true); s.lineTo(HW / 2, 0);
      if (door) { s.lineTo(16, 0); s.lineTo(16, 9.2); s.lineTo(-16, 9.2); s.lineTo(-16, 0); } s.closePath(); return k.ext(s, 0.3, wallM, 0, 0, z, { bevel: 0.02 }); };
    gable(HZ, true).userData.inkClass = 'silhouette'; gable(HZ - HD, false).userData.inkClass = 'silhouette';
    k.box(32.6, 0.7, 0.5, M.red, 0, 9.5, HZ + 0.1, { r: 0.04 }); for (let i = 0; i < 16; i++) k.box(2.0, 0.35, 0.52, i % 2 ? M.white : M.red, -15 + i * 2, 8.98, HZ + 0.1, { r: 0, cast: false });
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) { k.box(4.2, 9.0, 0.22, M.hangarW, sd * (17.9 - i * 0.3), 4.5, HZ + 0.35 + i * 0.25, { r: 0.02, uv: 3 }); k.box(4.2, 0.2, 0.3, M.silverD, sd * (17.9 - i * 0.3), 9.05, HZ + 0.35 + i * 0.25, { r: 0.02 }); }
    k.box(33, 0.25, 0.4, M.steel, 0, 0.12, HZ + 0.5, { r: 0.02, cast: false });
    // a big blue disc with a white "2" on the gable, a red light at the crown
    const sign = k.mesh(new T.CircleGeometry(2.0, 40), S({ map: canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#1f4ab0'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 6, 0, TAU); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 22; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 30, 0, TAU); x.stroke(); x.fillStyle = '#ffffff'; x.font = FONT(330); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('2', w / 2, h / 2 + 18); }), roughness: 0.5 }), 0, 11.0, HZ + 0.33, { ink: 'none' }); sign.userData.noCheck = true;
    k.sph(0.25, GL(T, '#ff3a2a', 2), 0, 13.75, HZ, { cast: false });
    // inside: a dim concrete floor, a parked silver plane, hanging lamps
    k.box(HW - 0.6, 0.05, HD - 0.6, S({ color: '#8a8478', roughness: 0.9 }), 0, 0.03, HZ - HD / 2, { r: 0, cast: false });
    for (const x of [-9, 0, 9]) for (const z of [HZ - 8, HZ - 20]) { k.cyl(0.6, 0.9, 0.4, M.silverD, x, 9, z, { seg: 16, open: true }); k.sph(0.3, GL(T, '#fff2c8', 2.2), x, 8.85, z, { cast: false }); }
    const sp = silverPlane(T); sp.position.set(-4, 1.7, HZ - 14); sp.rotation.y = 0.5; keepAll(sp); noChk(sp); root.add(sp);
    for (let i = 0; i < 5; i++) k.cyl(0.29, 0.29, 0.88, i % 2 ? M.red : M.olive, -17.5 + (i % 3) * 0.62, 0.44, HZ + 2.2 + Math.floor(i / 3) * 0.62, { seg: 18 }); }
  // control tower
  { const TX = 34, TZ = -14, LH = 9;
    for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) k.box(0.22, LH, 0.22, M.white, TX + dx, LH / 2, TZ + dz, { r: 0.02 });
    for (let j = 0; j < 3; j++) for (const [a, b] of [[[-1.6, -1.6], [1.6, -1.6]], [[1.6, -1.6], [1.6, 1.6]], [[1.6, 1.6], [-1.6, 1.6]], [[-1.6, 1.6], [-1.6, -1.6]]]) { const y0 = j * 3, y1 = y0 + 3;
      k.tube([[TX + a[0], y0 + 0.2, TZ + a[1]], [TX + b[0], y1 - 0.2, TZ + b[1]]], 0.05, M.white, { segs: 2, radial: 4, cast: true }); k.box(Math.abs(b[0] - a[0]) + 0.2, 0.12, Math.abs(b[1] - a[1]) + 0.2, M.white, TX + (a[0] + b[0]) / 2, y1, TZ + (a[1] + b[1]) / 2, { r: 0.01 }); }
    k.box(5.0, 0.35, 5.0, M.red, TX, LH + 0.15, TZ, { r: 0.04 }); k.box(4.4, 0.9, 4.4, M.cream, TX, LH + 0.75, TZ, { r: 0.03 });
    const gw = S({ color: '#4ab0c8', roughness: 0.1, metalness: 0.2, emissive: '#1a6a8a', emissiveIntensity: 0.4 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.box(4.2, 1.5, 0.1, gw, TX + Math.sin(a) * 2.15, LH + 1.95, TZ + Math.cos(a) * 2.15, { r: 0, rot: [0, a, 0] }); }
    for (const [dx, dz] of [[-2.15, -2.15], [2.15, -2.15], [-2.15, 2.15], [2.15, 2.15]]) k.box(0.18, 1.6, 0.18, M.white, TX + dx, LH + 1.95, TZ + dz, { r: 0.02 });
    k.box(5.4, 0.3, 5.4, M.red, TX, LH + 2.85, TZ, { r: 0.05 }); k.cyl(0.08, 0.08, 1.4, M.steel, TX, LH + 3.6, TZ, { seg: 8 }); k.sph(0.3, GL(T, '#5aff7a', 1.6), TX, LH + 4.4, TZ, {});
    for (let j = 0; j < 6; j++) k.box(0.9, 0.08, 2.6, M.steel, TX - 2.4 + (j % 2 ? 0 : -0.0), 0.75 + j * 1.5, TZ + (j % 2 ? 0.7 : -0.7), { r: 0.01, rot: [j % 2 ? 0.55 : -0.55, 0, 0] });
    const wsk = new T.Group(); wsk.position.set(TX + 2.4, LH + 3.3, TZ + 2.4); root.add(wsk); wsk.userData.keep = true; }
  // fuel truck, jeep, drums, carts
  const truck = (x, z, ry) => { const g = k.group(x, 0, z, ry); const ol = M.olive;
    k.box(2.2, 1.5, 2.0, ol, 3.0, 1.35, 0, { p: g, r: 0.18 }); k.box(1.4, 0.9, 1.8, ol, 4.4, 1.0, 0, { p: g, r: 0.25 }); k.box(1.9, 0.6, 1.95, M.glass, 3.0, 1.95, 0, { p: g, r: 0.08 }); k.box(0.1, 0.55, 1.6, M.chrome, 5.12, 0.95, 0, { p: g, r: 0.03 });
    for (const s2 of [-1, 1]) k.box(1.1, 0.5, 0.5, M.oliveD, 4.3, 0.75, s2 * 0.95, { p: g, r: 0.2 });
    const tk = k.cyl(1.05, 1.05, 5.0, S({ color: '#c8ccd0', roughness: 0.3, metalness: 0.5 }), -0.8, 1.6, 0, { p: g, rot: [0, 0, Math.PI / 2], seg: 28 }); tk.scale.set(1, 1, 0.92);
    k.box(5.6, 0.25, 1.9, M.dark, 0.2, 0.55, 0, { p: g, r: 0.03 });
    for (const [wx, s2] of [[3.6, 1], [3.6, -1], [-1.6, 1], [-1.6, -1], [-2.7, 1], [-2.7, -1]]) { k.cyl(0.48, 0.48, 0.34, M.rubber, wx, 0.48, s2 * 0.88, { p: g, rot: [Math.PI / 2, 0, 0], seg: 18 }); k.cyl(0.22, 0.22, 0.36, M.steel, wx, 0.48, s2 * 0.88, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); }
    const lab = k.mesh(new T.PlaneGeometry(2.4, 0.6), S({ map: textTex(T, 'FUEL', { bg: '#c8ccd0', ink: '#d8282a', w: 512, h: 128, border: false, fs: 100 }), roughness: 0.4 }), -0.8, 1.7, 1.0, { p: g, ink: 'none' }); lab.userData.noCheck = true;
    const lab2 = lab.clone(); lab2.position.z = -1.0; lab2.rotation.y = Math.PI; g.add(lab2);
    k.cyl(0.3, 0.3, 0.5, M.red, -3.55, 1.4, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 14 }); return g; };
  truck(-22, 4, 0.35); truck(-26, -10, -0.2);
  { const g = k.group(15, 0, 9, -0.6); const ol = M.olive; k.box(3.2, 0.7, 1.6, ol, 0, 0.85, 0, { p: g, r: 0.08 }); k.box(1.1, 0.4, 1.5, ol, 1.1, 1.25, 0, { p: g, r: 0.06 }); k.box(0.05, 0.6, 1.4, M.steel, 0.35, 1.55, 0, { p: g, r: 0.02 });
    for (const [wx, s2] of [[1.1, 1], [1.1, -1], [-1.05, 1], [-1.05, -1]]) k.cyl(0.38, 0.38, 0.3, M.rubber, wx, 0.38, s2 * 0.82, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 });
    const st = k.mesh(new T.CircleGeometry(0.35, 5), M.white, 1.1, 1.46, 0, { p: g, ink: 'none', rot: [-Math.PI / 2, 0, -Math.PI / 2] }); st.userData.noCheck = true; k.box(0.5, 0.15, 1.2, M.oliveD, -0.6, 1.25, 0, { p: g, r: 0.05 }); }
  for (let i = 0; i < 6; i++) k.cyl(0.29, 0.29, 0.88, [M.red, M.olive, M.blue][i % 3], 22 + (i % 3) * 0.64, 0.44, -22 + Math.floor(i / 3) * 0.64, { seg: 18 });
  { const g = k.group(-8, 0, -22, 0.2); k.box(1.6, 0.9, 1.0, M.red, 0, 0.75, 0, { p: g, r: 0.06 }); for (let j = 0; j < 3; j++) k.box(1.5, 0.04, 0.02, M.dark, 0, 0.5 + j * 0.25, 0.51, { p: g, r: 0 }); for (const s2 of [-1, 1]) k.cyl(0.14, 0.14, 0.1, M.rubber, s2 * 0.6, 0.14, 0.4, { p: g, rot: [Math.PI / 2, 0, 0], seg: 12 }); }
  // windsock (orange / white segments) on a pole, US flag on a pole
  const sockG = new T.Group(); sockG.position.set(-30, 7.2, -4); root.add(sockG); sockG.userData.keep = true;
  { k.cyl(0.08, 0.1, 7.2, M.white, -30, 3.6, -4, { seg: 10 }); const segs = []; for (let i = 0; i < 5; i++) { const sg = new T.Group(); sg.position.x = i === 0 ? 0 : 0.62; (i ? segs[i - 1] : sockG).add(sg); const kk = makeKit(T, sg); kk.cyl(0.42 - i * 0.05, 0.37 - i * 0.05, 0.64, i % 2 ? M.white : S({ color: '#ff6a1a', roughness: 0.6 }), 0.32, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 16, open: true }); segs.push(sg); }
    upd.push((t) => { sockG.rotation.y = 0.5 + 0.12 * Math.sin(t * 0.7); segs.forEach((sg, i) => { sg.rotation.z = -0.04 * i - 0.05 * Math.sin(t * 2.2 - i * 0.7); sg.rotation.y = 0.05 * Math.sin(t * 2.9 - i * 0.9); }); }); }
  { k.cyl(0.07, 0.09, 11, M.white, 24, 5.5, -27, { seg: 10 }); const f = usFlag(T, { w: 2.4, h: 1.3 }); f.position.set(24, 10.4, -27); f.rotation.y = -Math.PI / 2 + 0.3; root.add(f); upd.push((t) => f.userData.update(t)); }
  // Joshua trees and sagebrush around the apron and out on the lake edge, far hangars on the horizon
  for (let i = 0; i < 46; i++) { let x, z; do { x = (r() - 0.5) * 360; z = -40 - r() * 260 + (r() < 0.35 ? 300 : 0); } while (Math.abs(x) < 44 && z > -70 && z < 30);
    joshua(T, k, x, z, 0.9 + r() * 0.8, i + 1, M); if (i % 2) sage(T, k, x + 2, z + 1.5, 1.2, M, i); }
  for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 120, z = -40 - r() * 80; if (Math.abs(x) < 24 && z > -60) continue; sage(T, k, x, z, 0.9 + r(), M, i + 50); }
  for (const [x, z, w, h] of [[-180, -420, 30, 9], [-140, -440, 24, 8], [150, -380, 36, 11], [260, -520, 30, 8], [-320, -300, 20, 6]]) { k.box(w, h, w * 0.8, M.hangarW, x, h / 2, z, { r: 0, uv: 4 }); k.mesh(new T.CylinderGeometry(w * 0.62, w * 0.62, w * 0.8, 24, 1, false, Math.PI - 0.95, 1.9).rotateX(Math.PI / 2), M.hangarR, x, h - w * 0.36, z, { ink: 'none' }); }
  mountains(T, root, { r: 1700, h: 190, seed: 3, base: '#8e8ec8', top: '#d8c0d0', foot: '#d0b090', glow: '#6a6aa0', glowI: 0.25 });
  mountains(T, root, { r: 2400, h: 330, seed: 9, base: '#9aa6d8', top: '#e8d8e8', foot: '#c8b0b0', glow: '#7a88c0', glowI: 0.35 });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'base', skipTone: skip, fog: ['#f2dcb4', 140, 3600], cam: null,
    marks: { plane: V(0, 0, 4), apron: V(0, 0, 2), hangarDoor: V(0, 0, HZ + 1), tower: V(34, 0, -14), truck: V(-22, 0, 4), walk: [V(-8, 0, 0), V(8, 0, -4), V(-4, 0, -14), V(12, 0, 2)], officer: V(6, 0, 10), flag: V(24, 0, -27) },
    update(t, s = {}) { for (const f of upd) f(t, s); } };
  return root; }

// ================================================================ INTERIOR LIGHTS ====================================
export const LIGHT_HANGAR = { tone: { lit: [1.62, 1.42, 1.12], shade: [0.56, 0.5, 0.64], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.35 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#ffe8cc', '#7a6a7a', 1.35], sun: ['#ffe2b8', 2.6], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#e8d0b0', 30, 160], exp: 1.0 } };
export const LIGHT_COCKPIT = { tone: { lit: [1.6, 1.52, 1.4], shade: [0.6, 0.6, 0.82], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.4 }, head: [1, 0.98, 0.96],
  env: { hemi: ['#e8f2ff', '#6a7aa0', 1.45], sun: ['#fff6e8', 2.6], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#cfe2f8', 40, 400], exp: 1.0 } };
export const LIGHT_NIGHT = { tone: { lit: [0.98, 1.12, 1.55], shade: [0.3, 0.33, 0.66], lift: [0.02, 0.025, 0.06], term: 0.22, lambert: 0.3, sideK: 0.86, spec: 0.3 }, head: [0.86, 0.9, 1.0],
  env: { hemi: ['#9ab6ff', '#3a3060', 1.35], sun: ['#cfdcff', 2.4], fill: 0.45, lamps: 1, envI: 0.25, fog: ['#2c3c80', 60, 900], exp: 1.05 } };
export const LIGHT_DOC = { tone: { lit: [1.66, 1.38, 1.05], shade: [0.55, 0.45, 0.64], lift: [0.03, 0.02, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.35 }, head: [1, 0.93, 0.84],
  env: { hemi: ['#ffd8b0', '#5a4a6a', 1.25], sun: ['#ffd8a8', 2.3], fill: 0.4, lamps: 1, envI: 0.25, fog: ['#4a3a50', 20, 90], exp: 1.0 } };
const indoorUD = (T, LT, lamps, skip, marks, update, sunDir, extra = {}) => ({ indoor: true, light: JSON.parse(JSON.stringify(LT)), sunDir: (sunDir || new T.Vector3(0.5, 0.85, 0.45)).clone().normalize(), lamps, skipTone: skip, fog: LT.env.fog, noClouds: true, marks, update, cam: null, ...extra });
function hangLamp(T, k, root, lamps, x, y, z, i = 1.4, col = '#fff0d0') { const M = mats(T); k.cyl(0.01, 0.01, 1.2, M.black, x, y + 0.6, z, { seg: 5, cast: false }); k.cyl(0.08, 0.42, 0.28, S({ color: '#2f7a5a', roughness: 0.4, side: T.DoubleSide }), x, y, z, { seg: 18, open: true });
  k.sph(0.12, GL(T, '#fff4d8', 2.4), x, y - 0.1, z, { cast: false }); const L = new T.PointLight(col, i, 14, 1.4); L.position.set(x, y - 0.4, z); L.userData.k = i; root.add(L); lamps.push(L); }
function skyTex(T, o = {}) { return cache(T, 'skyT' + (o.night ? 'n' : 'd'), () => canvasTex(T, 1024, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h);
  if (o.night) { g.addColorStop(0, '#0a1244'); g.addColorStop(0.3, '#16267a'); g.addColorStop(0.47, '#3a5ab0'); g.addColorStop(0.5, '#6a7ec8'); g.addColorStop(0.53, '#1e2a5a'); g.addColorStop(1, '#141c3a'); }
  else { g.addColorStop(0, '#1e5ad0'); g.addColorStop(0.28, '#3f86e8'); g.addColorStop(0.45, '#8cc0f4'); g.addColorStop(0.5, '#d8ecfc'); g.addColorStop(0.56, '#f4f0e6'); g.addColorStop(1, '#c8b08a'); }
  x.fillStyle = g; x.fillRect(0, 0, w, h); const r = K.rng(o.night ? 5 : 7);
  if (o.night) { for (let i = 0; i < 900; i++) { const v = r() * h * 0.46, a = 0.3 + r() * 0.7, s2 = r() < 0.06 ? 3.2 : r() < 0.3 ? 2 : 1.2; x.fillStyle = `rgba(255,255,${220 + Math.floor(r() * 35)},${a})`; x.beginPath(); x.arc(r() * w, v, s2, 0, TAU); x.fill(); }
    x.globalAlpha = 0.18; for (let i = 0; i < 70; i++) { x.fillStyle = '#9ab0ff'; x.beginPath(); x.ellipse(r() * w, h * 0.18 + r() * h * 0.12 + (r() - 0.5) * 60, 30 + r() * 80, 8 + r() * 14, -0.3, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  else { for (let i = 0; i < 46; i++) { const cx = r() * w, cy = h * (0.3 + r() * 0.17), s2 = 20 + r() * 70; x.fillStyle = 'rgba(255,255,255,.8)'; for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(cx + (r() - 0.5) * s2 * 2, cy + (r() - 0.5) * s2 * 0.3, s2 * (0.5 + r() * 0.6), s2 * (0.3 + r() * 0.25), 0, 0, TAU); x.fill(); }
      x.fillStyle = 'rgba(190,205,235,.55)'; x.beginPath(); x.ellipse(cx, cy + s2 * 0.25, s2 * 1.3, s2 * 0.18, 0, 0, TAU); x.fill(); } } })); }

// ================================================================ HANGAR (interior) ==================================
// overlap QA: a merged mesh (all the parts sharing one material) gets one bounding box that can swallow an actor who
// only stands NEAR its parts; mark the big merged boxes round the given standing/sitting spots noCheck (seats: any size)
const qaFree = (T, root, spots, seats = []) => { root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || m.userData.keep) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), sz = bb.getSize(new T.Vector3());
  const big = [sz.x, sz.y, sz.z].filter((d) => d > 1.0).length >= 2; if (seats.some((p) => bb.containsPoint(root.localToWorld(p.clone()))) || big && spots.some((p) => bb.containsPoint(root.localToWorld(p.clone())))) m.userData.noCheck = true; }); };
export function hangar(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'hangarIn'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 51), skip = [], lamps = [], upd = [];
  const HW = 40, HD = 30, WH = 6, AR = 30, AC = -16.4, AA = Math.asin(20 / AR), ZB = -14, ZF = 16;   // door (open) at z = ZF
  k.box(HW, 0.1, HD, M.conc, 0, -0.05, (ZB + ZF) / 2, { r: 0, uv: 6, cls: 'silhouette', cast: false });
  { const lt = lakeTex(T), m = S({ map: cloneTex(lt.map, 40, 40), normalMap: cloneTex(lt.normalMap, 40, 40), roughness: 0.95 }); const lake = k.mesh(new T.PlaneGeometry(1600, 1600), m, 0, -0.06, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false, keep: true }); lake.userData.noCheck = true; }
  const wallM = S({ map: cloneTex(M.hangarW.map, 0.33, 0.33), normalMap: cloneTex(M.hangarW.normalMap, 0.33, 0.33), roughness: 0.6, metalness: 0.1, side: T.DoubleSide, color: '#e8e0d0' });
  for (const sd of [-1, 1]) k.box(0.3, WH, HD, M.hangarW, sd * HW / 2, WH / 2, (ZB + ZF) / 2, { r: 0, uv: 3, cls: 'silhouette' });
  { const g = new T.CylinderGeometry(AR, AR, HD, 64, 1, true, Math.PI - AA, 2 * AA); g.rotateX(Math.PI / 2); const roof = k.mesh(g, S({ map: cloneTex(M.hangarR.map, 14, 6), roughness: 0.5, metalness: 0.2, side: T.DoubleSide, color: '#c8ccd0' }), 0, AC, (ZB + ZF) / 2, { ink: 'none' }); roof.userData.inkClass = 'silhouette'; }
  { const s = new T.Shape(); s.moveTo(-HW / 2, 0); s.lineTo(-HW / 2, WH); s.absarc(0, AC, AR, Math.PI / 2 + AA, Math.PI / 2 - AA, true); s.lineTo(HW / 2, 0); s.closePath(); k.ext(s, 0.3, wallM, 0, 0, ZB, { bevel: 0.02 }).userData.inkClass = 'silhouette';
    const s2 = new T.Shape(); s2.moveTo(-HW / 2, 9.2); s2.lineTo(-HW / 2, WH); s2.absarc(0, AC, AR, Math.PI / 2 + AA, Math.PI / 2 - AA, true); s2.lineTo(HW / 2, 9.2); s2.closePath(); k.ext(s2, 0.3, wallM, 0, 0, ZF, { bevel: 0.02 }); }
  // arched trusses with skylight strips between
  for (let i = 0; i <= 6; i++) { const z = ZB + i * HD / 6; for (const off of [0, -0.9]) { const rib = []; for (let j = 0; j <= 26; j++) { const a = Math.PI / 2 - AA + 2 * AA * j / 26; rib.push([(AR + off) * Math.cos(a), AC + (AR + off) * Math.sin(a) - 0.1, z]); } k.tube(rib, 0.08, M.silverD, { segs: 44, radial: 6, cast: false }); }
    for (let j = 0; j < 12; j++) { const a0 = Math.PI / 2 - AA + 2 * AA * j / 12, a1 = Math.PI / 2 - AA + 2 * AA * (j + 1) / 12; k.tube([[AR * Math.cos(a0), AC + AR * Math.sin(a0) - 0.1, z], [(AR - 0.9) * Math.cos(a1), AC + (AR - 0.9) * Math.sin(a1) - 0.1, z]], 0.04, M.silverD, { segs: 2, radial: 4, cast: false }); } }
  for (const x of [-8, 8]) { const sk = k.box(2.2, 0.05, HD - 2, S({ color: '#fff8e0', emissive: '#fff2d0', emissiveIntensity: 1.2 }), x, AC + Math.sqrt(AR * AR - x * x) - 0.25, (ZB + ZF) / 2, { r: 0, cast: false, ink: 'none' }); sk.rotation.z = Math.atan2(x, Math.sqrt(AR * AR - x * x)); skip.push(sk); }
  // workbench + vise + pegboard (back left), sawhorses, toolbox, drums, a propeller on the wall, chalkboard on an easel (right)
  const BX = -5, BZ = ZB + 2.2;
  { const g = k.group(BX, 0, BZ, 0); k.box(3.2, 0.1, 0.9, M.woodL, 0, 0.92, 0, { p: g, r: 0.02 }); for (const sx of [-1.45, 1.45]) for (const sz of [-0.35, 0.35]) k.box(0.1, 0.92, 0.1, M.woodD, sx, 0.46, sz, { p: g, r: 0.01 }); k.box(3.0, 0.06, 0.8, M.woodD, 0, 0.28, 0, { p: g, r: 0.01 });
    k.box(0.22, 0.16, 0.26, M.blue, 0.9, 1.05, 0.25, { p: g, r: 0.03 }); k.box(0.24, 0.14, 0.05, M.blue, 0.9, 1.07, 0.42, { p: g, r: 0.02 }); k.cyl(0.015, 0.015, 0.4, M.chrome, 0.9, 1.0, 0.55, { p: g, rot: [0, 0, Math.PI / 2], seg: 6 });
    for (let i = 0; i < 5; i++) k.box(0.18 + i * 0.03, 0.04, 0.12, [M.red, M.yellow, M.green, M.blue, M.red][i], -1.2 + i * 0.3, 0.99, -0.25, { p: g, r: 0.01 });
    const pt = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#c89a62'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(60,40,20,.55)'; for (let i = 20; i < w; i += 32) for (let j = 20; j < h; j += 32) { x.beginPath(); x.arc(i, j, 3.5, 0, TAU); x.fill(); }
      x.strokeStyle = INK; x.lineWidth = 6; const tool = (fn) => { x.save(); fn(); x.restore(); };
      tool(() => { x.fillStyle = '#d8282a'; x.fillRect(80, 80, 30, 260); x.fillStyle = '#8a929a'; x.fillRect(40, 70, 110, 50); x.strokeRect(40, 70, 110, 50); });
      tool(() => { x.fillStyle = '#9aa4ae'; x.fillRect(220, 90, 26, 280); x.beginPath(); x.arc(233, 90, 40, 0, TAU); x.fill(); x.stroke(); });
      tool(() => { x.fillStyle = '#2a6ad8'; x.fillRect(340, 200, 40, 160); x.fillStyle = '#c8ccd0'; x.fillRect(352, 70, 16, 140); });
      tool(() => { x.fillStyle = '#ffc81c'; x.beginPath(); x.arc(520, 230, 90, 0, TAU); x.lineWidth = 26; x.strokeStyle = '#ffc81c'; x.stroke(); x.lineWidth = 6; x.strokeStyle = INK; });
      for (let i = 0; i < 6; i++) { x.fillStyle = ['#d8282a', '#2fae5a', '#2a6ad8', '#ffc81c', '#8a4ad8', '#ff8a1c'][i]; x.fillRect(680 + i * 50, 100, 22, 140 + i * 18); x.fillStyle = '#9aa4ae'; x.fillRect(684 + i * 50, 240 + i * 18, 14, 90); } });
    k.box(3.4, 1.6, 0.06, S({ map: pt, roughness: 0.7 }), 0, 1.95, -2.0, { p: g, r: 0.01 }); k.box(3.2, 0.06, 0.3, M.woodD, 0, 1.15, -1.85, { p: g, r: 0.01 }); for (let i = 0; i < 6; i++) k.cyl(0.07, 0.07, 0.16, [M.red, M.yellow, M.blue][i % 3], -1.2 + i * 0.45, 1.26, -1.85, { p: g, seg: 12 }); }
  const horse_ = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(1.2, 0.1, 0.12, M.woodL, 0, 0.75, 0, { p: g, r: 0.01 }); for (const sx of [-0.5, 0.5]) for (const sz of [-1, 1]) k.box(0.07, 0.8, 0.07, M.woodL, sx, 0.38, sz * 0.18, { p: g, r: 0.01, rot: [sz * 0.25, 0, 0] }); };
  horse_(-9, ZB + 4.5, 0.3); horse_(-10.5, ZB + 5.5, -0.2);
  { const g = k.group(-1.6, 0, ZB + 1.6, 0); k.box(1.0, 1.1, 0.6, M.red, 0, 0.65, 0, { p: g, r: 0.03 }); for (let j = 0; j < 4; j++) { k.box(0.92, 0.02, 0.02, M.dark, 0, 0.32 + j * 0.24, 0.31, { p: g, r: 0 }); k.box(0.2, 0.04, 0.03, M.chrome, 0, 0.42 + j * 0.24, 0.32, { p: g, r: 0.01 }); } for (const sx of [-0.4, 0.4]) k.cyl(0.07, 0.07, 0.05, M.rubber, sx, 0.07, 0.2, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); }
  for (let i = 0; i < 6; i++) k.cyl(0.29, 0.29, 0.88, [M.red, M.olive, M.blue][i % 3], -16 + (i % 3) * 0.64, 0.44, ZB + 1 + Math.floor(i / 3) * 0.64, { seg: 18 });
  { const g = k.group(-12, 3.4, ZB + 0.25, 0); for (const a of [0, Math.PI]) { k.box(0.32, 2.2, 0.08, M.woodD, 0, 0, 0, { p: g, r: 0.08, rot: [0, 0, a + 0.3] }).geometry.translate(0, 1.1, 0); } k.cyl(0.18, 0.18, 0.2, M.chrome, 0, 0, 0.05, { p: g, rot: [Math.PI / 2, 0, 0], seg: 14 }); }
  { const ns = k.mesh(new T.PlaneGeometry(2.4, 0.7), S({ map: textTex(T, 'NO SMOKING', { bg: '#d8282a', ink: '#ffffff', w: 768, h: 224, fs: 120, bw: 12 }), roughness: 0.5 }), 6, 4.2, ZB + 0.18, { ink: 'none' }); ns.userData.noCheck = true; }
  // the chalkboard on an easel: "SOUND BARRIER?", a plane hitting a wall line, MACH 1 ?
  const CX = 5.5, CZ = ZB + 4.2;
  const chalkT = canvasTex(T, 1024, 768, (x, w, h) => { x.fillStyle = '#2f5a44'; x.fillRect(0, 0, w, h); const r2 = K.rng(9); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r2() * 0.04})`; x.beginPath(); x.ellipse(r2() * w, r2() * h, 20 + r2() * 80, 6 + r2() * 20, r2() * 3, 0, TAU); x.fill(); }
    x.strokeStyle = '#7a4a26'; x.lineWidth = 36; x.strokeRect(18, 18, w - 36, h - 36);
    x.fillStyle = '#ffffff'; x.font = FONT(104); x.textAlign = 'center'; x.fillText('SOUND BARRIER?', w / 2, 150); x.fillStyle = '#ffe85a'; x.fillRect(150, 178, w - 300, 8);
    x.strokeStyle = '#ffffff'; x.lineWidth = 9; x.beginPath(); x.moveTo(180, 470); x.lineTo(420, 470); x.lineTo(470, 440); x.lineTo(420, 410); x.lineTo(180, 410); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(300, 410); x.lineTo(260, 340); x.moveTo(300, 470); x.lineTo(260, 540); x.stroke();
    x.strokeStyle = '#ff8a6a'; x.lineWidth = 14; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(560 + i * 14, 290); x.lineTo(560 + i * 14, 600); x.stroke(); } x.strokeStyle = '#ffffff'; x.lineWidth = 7; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(470, 440, 40 + i * 28, -0.7, 0.7); x.stroke(); }
    x.fillStyle = '#ffffff'; x.font = FONT(84); x.fillText('MACH 1 = ?', 790, 460); x.font = FONT(56, 700); x.fillText('SHAKE!!', 800, 600); x.fillStyle = '#ffe85a'; x.font = FONT(64); x.fillText('?', 640, 260); });
  { const g = k.group(CX, 0, CZ, -0.25); k.box(2.6, 1.8, 0.08, S({ map: chalkT, roughness: 0.85 }), 0, 1.75, 0, { p: g, r: 0.02 }); for (const sx of [-1.1, 1.1]) k.box(0.08, 2.9, 0.08, M.woodD, sx, 1.45, -0.1, { p: g, r: 0.01, rot: [0.1, 0, 0] }); k.box(0.08, 2.6, 0.08, M.woodD, 0, 1.3, -0.6, { p: g, r: 0.01, rot: [-0.4, 0, 0] }); k.box(2.5, 0.06, 0.16, M.woodD, 0, 0.84, 0.06, { p: g, r: 0.01 }); }
  for (const x of [-10, -2, 6, 14]) for (const z of [ZB + 5, ZB + 15]) hangLamp(T, k, root, lamps, x, 5.2, z, 0.9);
  // sunlit patch through the door, a few far props outside (truck, Joshua trees)
  { const p = k.mesh(new T.PlaneGeometry(30, 10), S({ color: '#fff0c8', emissive: '#ffe8b0', emissiveIntensity: 0.25, transparent: true, opacity: 0.35, depthWrite: false }), 0, 0.012, ZF - 4, { ink: 'none', cast: false, receive: false, rot: [-Math.PI / 2, 0, 0] }); hidden(p); skip.push(p); }
  for (let i = 0; i < 14; i++) joshua(T, k, (r() - 0.5) * 300, ZF + 40 + r() * 200, 1 + r() * 0.6, i + 7, M);
  mountains(T, root, { r: 1100, h: 150, seed: 5, base: '#8e8ec8', top: '#d8c0d0', foot: '#d0b090', glow: '#6a6aa0', glowI: 0.3 });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  qaFree(T, root, [V(BX + 0.55, 1.0, BZ - 0.8), V(BX + 0.55, 1.45, BZ - 0.8)]);
  const marks = { bench: V(BX, 0.97, BZ), saw: V(BX + 0.9, 1.0, BZ + 0.3), friend: V(BX + 0.55, 0, BZ - 0.8), you: V(BX + 2.6, 0, BZ + 1.2), board: V(CX, 1.75, CZ), boardStand: V(CX + 1.3, 0, CZ + 0.75), door: V(0, 0, ZF), zb: ZB, zf: ZF };
  root.userData = indoorUD(T, LIGHT_HANGAR, lamps, skip, marks, (t, s) => { for (const f of upd) f(t, s); }, V(0.25, 0.75, 0.6), { kind: 'hangar' });
  return root; }

// ================================================================ COCKPIT ============================================
export function cockpit(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'cockpit'; const rig = new T.Group(); root.add(rig); rig.userData.keep = true; const k = makeKit(T, rig), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const zc = S({ color: '#8aa45a', roughness: 0.6 }), zcD = S({ color: '#6a8444', roughness: 0.65 }), blk = M.black, W = 0.8, H = 1.9, ZB = -0.8, ZF = 1.0;
  // floor, back bulkhead, roof, side walls built round window openings
  k.box(2 * W, 0.08, ZF - ZB + 0.4, zcD, 0, -0.04, (ZB + ZF) / 2, { r: 0, cls: 'silhouette' });
  k.box(2 * W + 0.1, H, 0.08, zc, 0, H / 2, ZB, { r: 0, cls: 'silhouette' });
  k.box(2 * W + 0.1, 0.08, ZF - ZB + 0.2, zcD, 0, H, (ZB + ZF) / 2 - 0.1, { r: 0, cls: 'silhouette' });
  const wallWin = (sd) => { const x = sd * W, wy0 = 1.15, wy1 = 1.65, wz0 = -0.55, wz1 = 0.05; const seg = (y0, y1, z0, z1) => k.box(0.08, y1 - y0, z1 - z0, zc, x, (y0 + y1) / 2, (z0 + z1) / 2, { r: 0, cls: 'silhouette' });
    seg(0, wy0, ZB, ZF); seg(wy1, H, ZB, ZF); seg(wy0, wy1, ZB, wz0); seg(wy0, wy1, wz1, ZF);
    for (const [w, h, y, z] of [[0.06, wy1 - wy0 + 0.1, (wy0 + wy1) / 2, wz0], [0.06, wy1 - wy0 + 0.1, (wy0 + wy1) / 2, wz1], [wz1 - wz0, 0.06, wy0, (wz0 + wz1) / 2], [wz1 - wz0, 0.06, wy1, (wz0 + wz1) / 2]]) k.box(0.12, w === 0.06 ? h : 0.06, w === 0.06 ? 0.06 : w, M.steel, x - sd * 0.02, y, z, { r: 0.01 }); };
  wallWin(-1); wallWin(1);
  // ribs (frames) along the walls and roof
  for (const z of [-0.6, -0.1, 0.4, 0.85]) { for (const sd of [-1, 1]) k.box(0.06, H, 0.06, zcD, sd * (W - 0.05), H / 2, z, { r: 0.01 }); k.box(2 * W - 0.1, 0.06, 0.06, zcD, 0, H - 0.06, z, { r: 0.01 }); }
  // back bulkhead: oxygen bottle, a regulator, pipes, a placard
  k.cyl(0.13, 0.13, 0.7, S({ color: '#2a8a3a', roughness: 0.4 }), 0.55, 0.98, ZB + 0.16, { seg: 16, rot: [0, 0, Math.PI / 2] }); k.cyl(0.12, 0.12, 0.6, M.yellow, -0.55, 1.5, ZB + 0.16, { seg: 16, rot: [0, 0, Math.PI / 2] });
  k.box(0.3, 0.3, 0.1, blk, 0.0, 1.55, ZB + 0.08, { r: 0.03 }); k.cyl(0.07, 0.07, 0.02, S({ color: '#f4f0e4', emissive: '#fff8e0', emissiveIntensity: 0.3 }), 0, 1.55, ZB + 0.14, { rot: [Math.PI / 2, 0, 0], seg: 18 });
  for (const [y, m] of [[1.82, M.red], [1.76, M.yellow], [0.3, M.blue]]) k.tube([[-W + 0.1, y, ZB + 0.08], [W - 0.1, y, ZB + 0.08]], 0.022, m, { segs: 8, radial: 6, cast: false });
  { const pl = k.mesh(new T.PlaneGeometry(0.4, 0.16), S({ map: textTex(T, ['OXYGEN', 'ON'], { bg: '#f4f0e4', w: 512, h: 200, fs: 70, bw: 8 }), roughness: 0.6 }), 0.0, 1.22, ZB + 0.05, { ink: 'none' }); pl.userData.noCheck = true; }
  // the seat: a metal bucket seat with a parachute pack
  { const g = k.group(0, 0, -0.32, 0); k.box(0.62, 0.08, 0.55, M.steel, 0, 0.42, 0.05, { p: g, r: 0.02 }); k.box(0.62, 0.9, 0.08, M.steel, 0, 0.85, -0.22, { p: g, r: 0.02 }); for (const sx of [-0.33, 0.33]) k.box(0.05, 0.5, 0.5, M.steel, sx, 0.6, 0.02, { p: g, r: 0.01 });
    k.box(0.55, 0.14, 0.5, S({ color: '#c8b07a', roughness: 0.85 }), 0, 0.48, 0.05, { p: g, r: 0.05 }); k.box(0.1, 0.42, 0.25, blk, 0, 0.2, 0.05, { p: g, r: 0.02 }); g.userData.keep = true; g.traverse((m) => { m.userData.noCheck = true; }); }
  // control stick between the knees, rudder pedals
  k.cyl(0.02, 0.025, 0.6, M.dark, 0, 0.3, 0.45, { seg: 8, rot: [-0.15, 0, 0] }); k.cyl(0.035, 0.035, 0.14, blk, 0, 0.64, 0.5, { seg: 10 }); k.sph(0.03, M.red, 0, 0.72, 0.5, {});
  for (const sx of [-0.15, 0.15]) k.box(0.12, 0.2, 0.04, M.steel, sx, 0.12, 0.85, { r: 0.01, rot: [0.4, 0, 0] });
  // instrument panel (dials face the pilot, -z): Machmeter in the middle, readable from behind the pilot
  const PG = k.group(0, 0.62, 0.95, 0); PG.rotation.x = -0.32; PG.userData.keep = true; const kp = makeKit(T, PG);
  kp.box(1.45, 0.44, 0.05, blk, 0, 0, -0.02, { r: 0.02 }); kp.box(1.5, 0.46, 0.06, zcD, 0, 0, 0.035, { r: 0.02 }); kp.box(1.52, 0.05, 0.16, M.steel, 0, 0.24, -0.04, { r: 0.02 });
  for (const [x, c] of [[-0.4, M.red], [-0.2, M.yellow], [0.15, M.blue], [0.45, M.red]]) kp.tube([[x, 0.15, 0.07], [x + 0.05, -0.05, 0.12], [x - 0.03, -0.3, 0.1]], 0.018, c, { segs: 10, radial: 5 });
  const dialT = (lbl, i) => canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#121216'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.fillStyle = '#f4f0e4'; for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; x.fillRect(128 + Math.cos(a) * 92 - 2, 128 + Math.sin(a) * 92 - 2, 6, 14); }
    x.font = FONT(30); x.textAlign = 'center'; x.fillText(lbl, 128, 182); x.strokeStyle = '#d8d8d0'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.stroke(); x.strokeStyle = '#f4f0e4'; x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(i) * 80, 128 + Math.sin(i) * 80); x.stroke(); });
  for (const [dx, dy, lbl, i] of [[-0.55, 0.05, 'ALT', 1], [-0.33, -0.1, 'FUEL', 2.4], [0.33, -0.1, 'LOX', 4], [0.55, 0.05, 'SPEED', 5.2], [-0.55, -0.15, 'G', 3], [0.55, -0.15, 'PSI', 0.4]]) { const t = dialT(lbl, i); kp.mesh(new T.CircleGeometry(0.085, 24), S({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.3 }), dx, dy, -0.045, { ink: 'none', rot: [0, Math.PI, 0] }); kp.cyl(0.095, 0.095, 0.03, M.chrome, dx, dy, -0.035, { rot: [Math.PI / 2, 0, 0], seg: 20 }); }
  const machT = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#101014'; x.beginPath(); x.arc(256, 256, 250, 0, TAU); x.fill(); const A = (v) => Math.PI * 0.75 + (v - 0.5) / 0.7 * Math.PI * 1.5;
    x.strokeStyle = '#ff3a2a'; x.lineWidth = 26; x.beginPath(); x.arc(256, 256, 200, A(1.0), A(1.2)); x.stroke();
    for (let q = 0; q <= 14; q++) { const v = 0.5 + q * 0.05, a = A(v), L = q % 2 ? 22 : 40; x.strokeStyle = '#f4f0e4'; x.lineWidth = q % 2 ? 5 : 9; x.beginPath(); x.moveTo(256 + Math.cos(a) * 220, 256 + Math.sin(a) * 220); x.lineTo(256 + Math.cos(a) * (220 - L), 256 + Math.sin(a) * (220 - L)); x.stroke(); }
    x.fillStyle = '#f4f0e4'; x.font = FONT(50); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const v of [0.5, 0.7, 0.9, 1.1]) { const a = A(v); x.fillText(String(v).replace('0.', '.'), 256 + Math.cos(a) * 145, 256 + Math.sin(a) * 145); }
    x.fillStyle = '#ffd23a'; x.font = FONT(80); { const a = A(1.0); x.fillText('1', 256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140); }
    x.fillStyle = '#f4f0e4'; x.font = FONT(56); x.fillText('MACH', 256, 360); x.strokeStyle = '#e0e0d8'; x.lineWidth = 12; x.beginPath(); x.arc(256, 256, 244, 0, TAU); x.stroke(); });
  kp.mesh(new T.CircleGeometry(0.16, 40), S({ map: machT, emissive: '#ffffff', emissiveMap: machT, emissiveIntensity: 0.5, roughness: 0.25 }), 0, 0.02, -0.046, { ink: 'none', rot: [0, Math.PI, 0] });
  kp.mesh(new T.TorusGeometry(0.165, 0.016, 8, 32), M.chrome, 0, 0.02, -0.045, { ink: 'none' });
  const needle = new T.Group(); needle.position.set(0, 0.02, -0.058); PG.add(needle); needle.userData.keep = true; { const kn = makeKit(T, needle); kn.box(0.012, 0.135, 0.006, S({ color: '#ff8a1a', emissive: '#ff6a00', emissiveIntensity: 0.8 }), 0, 0.06, 0, { r: 0.003, ink: 'none' }); kn.cyl(0.018, 0.018, 0.01, blk, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 12, ink: 'none' }); }
  // left console (+x, the pilot's left): 4 rocket switches with lamps
  const SG = k.group(W - 0.16, 0.75, 0.2, 0); const ks = makeKit(T, SG); ks.box(0.3, 0.1, 0.62, blk, 0, 0, 0, { r: 0.02 });
  { const pl = ks.mesh(new T.PlaneGeometry(0.55, 0.12), S({ map: textTex(T, 'ROCKETS', { bg: '#121216', ink: '#ffd23a', w: 512, h: 112, fs: 74, border: false }), roughness: 0.5 }), 0, 0.055, 0, { ink: 'none', rot: [-Math.PI / 2, 0, Math.PI / 2] }); pl.position.x = 0.09; }
  const sw = [], swL = []; for (let i = 0; i < 4; i++) { const z = -0.2 + i * 0.135; const t0 = ks.group(-0.04, 0.05, z, 0); ks.cyl(0.02, 0.02, 0.02, M.chrome, 0, 0, 0, { p: t0, seg: 10 }); const lv = ks.group(0, 0.01, 0, 0, t0); ks.cyl(0.007, 0.007, 0.07, M.chrome, 0, 0.035, 0, { p: lv, seg: 6 }); ks.sph(0.012, M.chrome, 0, 0.07, 0, { p: lv }); sw.push(lv);
    const lm = new T.MeshStandardMaterial({ color: '#5a1a14', emissive: '#ff2a1a', emissiveIntensity: 0, roughness: 0.3 }); ks.sph(0.022, lm, -0.1, 0.05, z, {}); swL.push(lm); }
  // the hatch (on the -x wall: the pilot's right): a door panel inside the wall opening, its heavy lever
  const HG = k.group(-W + 0.02, 0, -0.02, 0); const kh = makeKit(T, HG);
  kh.box(0.05, 0.95, 0.85, S({ color: '#e87a2a', roughness: 0.45 }), 0.04, 0.95, 0, { r: 0.02 }); kh.box(0.06, 1.02, 0.06, M.steel, 0.05, 0.95, -0.44, { r: 0.01 }); kh.box(0.06, 1.02, 0.06, M.steel, 0.05, 0.95, 0.44, { r: 0.01 });
  kh.box(0.06, 0.06, 0.9, M.steel, 0.05, 1.44, 0, { r: 0.01 }); kh.box(0.06, 0.06, 0.9, M.steel, 0.05, 0.46, 0, { r: 0.01 });
  { const st = kh.mesh(new T.PlaneGeometry(0.3, 0.1), S({ map: textTex(T, 'LOCK', { bg: '#ffd23a', w: 256, h: 84, fs: 56, bw: 6 }), roughness: 0.5 }), 0.075, 1.3, -0.22, { ink: 'none', rot: [0, Math.PI / 2, 0] }); st.userData.noCheck = true; }
  const LP = V(0.1, 1.0, 0.25), lever = new T.Group(); lever.position.copy(LP); HG.add(lever); lever.userData.keep = true;
  { const kl = makeKit(T, lever); kl.cyl(0.05, 0.05, 0.1, M.steel, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 14 }); kl.box(0.04, 0.5, 0.05, M.chrome, 0.06, 0.25, 0, { r: 0.012 }); kl.cyl(0.035, 0.035, 0.16, M.red, 0.06, 0.5, 0, { seg: 12 }); }
  kh.box(0.08, 0.1, 0.1, M.dark, 0.07, 0.72, 0.5, { r: 0.02 });
  // the orange fuselage round the cockpit, cut open at the front (the camera side): skin outside, a dark rim on the cut
  { const R = 1.2, cy = 0.95, L0 = ZB - 3.2, L1 = ZF + 0.02; const g = new T.CylinderGeometry(R, R, L1 - L0, 40, 1, true); g.rotateX(Math.PI / 2);
    const sk = k.mesh(g, S({ color: '#ff7a1c', roughness: 0.35, side: T.FrontSide }), 0, cy, (L0 + L1) / 2, { ink: 'none' }); sk.userData.inkClass = 'silhouette';
    const inner = k.mesh(g.clone(), S({ color: '#5a7238', roughness: 0.7, side: T.BackSide }), 0, cy, (L0 + L1) / 2, { ink: 'none', s: [0.995, 0.995, 1] }); inner.userData.inkClass = 'silhouette';
    k.mesh(new T.TorusGeometry(R, 0.05, 8, 48), S({ color: '#3a1a08', roughness: 0.5 }), 0, cy, L1, { ink: 'none' });
    const tail = new T.CylinderGeometry(R * 0.75, R, 3.2, 40, 1, true); tail.rotateX(-Math.PI / 2); k.mesh(tail, S({ color: '#ff7a1c', roughness: 0.35 }), 0, cy, L0 - 1.6, { ink: 'none' }).userData.inkClass = 'silhouette';
    for (const sd of [-1, 1]) { const ws = new T.Shape(); ws.moveTo(0.9, 0); ws.lineTo(-1.0, 0); ws.lineTo(-0.55, 4.25); ws.lineTo(0.45, 4.25); ws.closePath(); const wg = new T.ExtrudeGeometry(ws, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); wg.translate(0, 0, -0.04); wg.rotateX(sd * Math.PI / 2); wg.rotateY(Math.PI / 2);
      k.mesh(wg, S({ color: '#ff7a1c', roughness: 0.35 }), sd * 0.8, cy - 0.35, ZB - 2.2, { ink: 'box' }); } }
  // the sky round it all + a sun flare in the window
  const skyM = new T.MeshBasicMaterial({ map: skyTex(T), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }); const sky = new T.Mesh(new T.SphereGeometry(60, 32, 20), skyM); sky.renderOrder = -10; hidden(sky); root.add(sky); skip.push(sky);
  const sun = new T.Mesh(new T.CircleGeometry(5, 24), new T.MeshBasicMaterial({ color: '#fffbe8', fog: false, toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false })); sun.position.set(-50, 18, -20); sun.lookAt(0, 1.2, 0); hidden(sun); root.add(sun); skip.push(sun);
  const amb = new T.PointLight('#fff4e0', 0.9, 6, 1.4); amb.position.set(0.2, 1.7, 0.6); amb.userData.k = 0.9; rig.add(amb); lamps.push(amb);
  mergeStatic(T, rig); root.updateMatrixWorld(true);
  // merged walls/shell/frames enclose the pilot: the boxes of merged meshes round his seat say nothing about overlaps (the seat is his seat)
  rig.traverse((m) => { if (!m.isMesh || m.userData.keep) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrix); if (bb.containsPoint(new T.Vector3(0, 1.0, -0.3)) || bb.containsPoint(new T.Vector3(0, 1.4, -0.3))) m.userData.noCheck = true; });
  const shakeOf = (t, a = 1) => ({ dx: a * 0.0084 * Math.sin(t * 18.8), dy: a * 0.0140 * Math.sin(t * 21.5 + 1) + a * 0.0056 * Math.sin(t * 7.7), dz: a * 0.0056 * Math.sin(t * 16.5 + 2), rz: a * 0.0084 * Math.sin(t * 18.0 + 1.3), rx: a * 0.0042 * Math.sin(t * 15.9) });
  const leverAng = (k) => lerp(-0.35, 1.95, clamp(k));
  const tipAt = (k) => { const a = leverAng(k); return HG.position.clone().add(LP).add(V(0.06, 0.5 * Math.cos(a), 0.5 * Math.sin(a))); };
  const marks = { seat: V(0, 0, -0.32), head: V(0, 1.33, -0.3), lever: HG.position.clone().add(LP), leverTip: tipAt(0), leverTip1: tipAt(1), mach: V(0, 0.64, 0.9), switches: V(W - 0.16, 0.8, 0.2), stick: V(0, 0.72, 0.5), hatch: V(-W + 0.05, 0.95, -0.02), zb: ZB, zf: ZF };
  root.userData = indoorUD(T, LIGHT_COCKPIT, lamps, skip, marks, (t, s = {}) => { const a = typeof s.shake === 'function' ? s.shake(t) : (s.shake ?? 0), q = shakeOf(t, a); rig.position.set(q.dx, q.dy, q.dz); rig.rotation.set(q.rx, 0, q.rz);
      const m = typeof s.mach === 'function' ? s.mach(t) : (s.mach ?? 0.7); needle.rotation.z = Math.PI * 0.75 + (clamp(m, 0.45, 1.25) - 0.5) / 0.7 * Math.PI * 1.5 + Math.PI / 2;
      lever.rotation.x = leverAng(typeof s.lever === 'function' ? s.lever(t) : (s.lever ?? 1)); HG.visible = (s.hatch ?? 1) > 0.5;
      const n = typeof s.switches === 'function' ? s.switches(t) : (s.switches ?? 0); sw.forEach((lv, i) => { const kk = clamp(n - i); lv.rotation.z = lerp(0.5, -0.5, kk); swL[i].emissiveIntensity = 2.4 * kk; });
      const cam = root.userData.cam; if (cam) { root.updateMatrixWorld(true); const lc = root.worldToLocal(cam.position.clone()); sky.position.copy(lc); PG.visible = lc.z < PG.position.z - 0.08; }
      sun.visible = (s.sun ?? 0) > 0.01; rig.updateMatrixWorld(true); },
    V(-0.55, 0.75, 0.5), { kind: 'cockpit', shakeOf, tipAt, rig, lever, hatchG: HG, needle });
  return root; }

// ================================================================ RANCH (moonlit night) ==============================
export function ranch(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'ranch'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 57), skip = [], lamps = [], upd = [];
  // sky sphere (stars), a huge moon with a halo
  const sky = new T.Mesh(new T.SphereGeometry(900, 40, 24), new T.MeshBasicMaterial({ map: skyTex(T, { night: true }), side: T.BackSide, fog: false, depthWrite: false, toneMapped: false })); sky.renderOrder = -10; hidden(sky); root.add(sky); skip.push(sky);
  const MOON = V(-260, 190, -560); { const mt = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#fbf6e2'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); const r2 = K.rng(3); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(190,180,160,${0.25 + r2() * 0.25})`; x.beginPath(); x.arc(60 + r2() * 140, 60 + r2() * 140, 8 + r2() * 22, 0, TAU); x.fill(); } });
    const moon = new T.Mesh(new T.CircleGeometry(46, 40), new T.MeshBasicMaterial({ map: mt, fog: false, toneMapped: false, transparent: true, depthWrite: false })); moon.position.copy(MOON); moon.lookAt(0, 0, 0); moon.renderOrder = -9; hidden(moon); root.add(moon); skip.push(moon);
    const halo = new T.Mesh(new T.CircleGeometry(150, 40), new T.MeshBasicMaterial({ map: canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(220,230,255,.55)'); g.addColorStop(0.4, 'rgba(160,180,255,.2)'); g.addColorStop(1, 'rgba(120,140,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), fog: false, toneMapped: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    halo.position.copy(MOON).multiplyScalar(1.01); halo.lookAt(0, 0, 0); halo.renderOrder = -9; hidden(halo); root.add(halo); skip.push(halo); }
  // ground: moonlit sand with a dirt track along x, sagebrush, rocks
  { const gt = K.paint(T, 512, 512, (x, hx, w, h) => { const r2 = K.rng(17); x.fillStyle = '#d8c8a8'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r2, 80, ['#e4d6b8', '#c8b490', '#d0c0a0', '#bca888'], 0.08, 0.2, 20, 120); for (let i = 0; i < 1600; i++) { x.fillStyle = r2() < 0.5 ? 'rgba(255,250,235,.15)' : 'rgba(90,70,50,.12)'; x.fillRect(r2() * w, r2() * h, 2, 2); hx.fillStyle = r2() < 0.5 ? '#a0a0a0' : '#606060'; hx.fillRect(r2() * w, r2() * h, 3, 3); } }, { strength: 1.2 });
    const gm = S({ map: cloneTex(gt.map, 120, 120), normalMap: cloneTex(gt.normalMap, 120, 120), roughness: 0.95 }); const gr = k.mesh(new T.PlaneGeometry(1800, 1800), gm, 0, -0.02, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false, keep: true }); gr.userData.inkClass = 'silhouette'; gr.userData.noCheck = true;
    k.box(80, 0.02, 3.2, S({ color: '#b89a74', roughness: 0.95 }), 0, 0.0, 0.2, { r: 0, ink: 'none', cast: false }); }
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 90, z = -4 - r() * 50 + (r() < 0.3 ? 40 : 0); if (Math.abs(z) < 2.5) continue; sage(T, k, x, z, 0.7 + r() * 0.8, M, i + 3); }
  for (let i = 0; i < 14; i++) k.mesh(new T.DodecahedronGeometry(0.3 + r() * 0.6, 0), M.rock, (r() - 0.5) * 60, 0.15, -3 - r() * 30, { s: [1.2, 0.6, 1] });
  // split-rail fence along z = -2.6
  const FZ = -2.6; for (let x = -30; x <= 30; x += 2.5) { k.box(0.16, 1.35, 0.16, M.woodD, x, 0.67, FZ, { r: 0.03, rot: [0, x * 0.3, 0.02 * Math.sin(x)] }); }
  for (let x = -30; x < 30; x += 2.5) for (const y of [0.55, 1.05]) k.cyl(0.06, 0.07, 2.65, M.wood, x + 1.25, y + 0.03 * Math.sin(x * 3 + y), FZ, { rot: [0, 0, Math.PI / 2 + 0.02 * Math.sin(x)], seg: 7 });
  // the lantern on a post by the track
  const LX = 3.75; { const lt = lantern(T); lt.position.set(LX, 1.36, FZ); root.add(lt); keepAll(lt); skip.push(lt.userData.glow); lt.scale.setScalar(1.3);
    const L = new T.PointLight('#ffb05a', 2.2, 16, 1.3); L.position.set(LX, 1.6, FZ + 0.4); L.userData.k = 2.2; root.add(L); lamps.push(L); }
  // ranch house (warm windows, porch lantern), a red barn, a windmill, a trough, hay
  { const HX = -9, HZ = -17, g = k.group(HX, 0, HZ, 0.15), wd = S({ color: '#c8a070', roughness: 0.8 }), wdD = S({ color: '#8a5a34', roughness: 0.8 }), warm = S({ color: '#ffd27a', emissive: '#ffb040', emissiveIntensity: 1.6, roughness: 0.5 });
    k.box(9, 3.2, 6, wd, 0, 1.6, 0, { p: g, r: 0.02, uv: 2 }); for (let y = 0.2; y < 3.2; y += 0.3) k.box(9.05, 0.03, 6.05, wdD, 0, y, 0, { p: g, r: 0, cast: false });
    const rf = new T.Shape(); rf.moveTo(-5.2, 0); rf.lineTo(5.2, 0); rf.lineTo(0, 2.4); rf.closePath(); k.ext(rf, 7.0, S({ color: '#6a3a2a', roughness: 0.8 }), 0, 3.2, 0, { p: g, bevel: 0.05 });
    for (const x of [-3, -0.9, 2.6]) { k.box(1.1, 1.0, 0.08, warm, x, 1.7, 3.02, { p: g, r: 0 }); k.box(1.25, 0.1, 0.12, M.white, x, 2.25, 3.05, { p: g, r: 0.01 }); k.box(1.25, 0.1, 0.12, M.white, x, 1.15, 3.05, { p: g, r: 0.01 }); k.box(0.06, 1.0, 0.1, M.white, x, 1.7, 3.05, { p: g, r: 0 }); }
    k.box(1.0, 2.1, 0.08, S({ color: '#3a6ab0', roughness: 0.6 }), 0.9, 1.05, 3.02, { p: g, r: 0.02 }); k.box(9.4, 0.15, 2.2, wdD, 0, 2.9, 4.0, { p: g, r: 0.02 }); for (const x of [-4.4, -1.5, 1.5, 4.4]) k.box(0.14, 2.9, 0.14, wdD, x, 1.45, 5.0, { p: g, r: 0.02 }); k.box(9.4, 0.12, 2.2, wdD, 0, 0.06, 4.0, { p: g, r: 0.01 });
    k.box(0.8, 3.0, 0.8, S({ color: '#9a6a4a', roughness: 0.9 }), -3.4, 4.2, -1, { p: g, r: 0.02 });
    const pl = lantern(T); pl.position.set(HX + 1.9, 2.3, HZ + 4.9); root.add(pl); keepAll(pl); skip.push(pl.userData.glow); const L = new T.PointLight('#ffb05a', 2.4, 14, 1.4); L.position.set(HX + 1.9, 2.2, HZ + 5.6); L.userData.k = 2.4; root.add(L); lamps.push(L);
    const L2 = new T.PointLight('#ffb050', 1.6, 10, 1.6); L2.position.set(HX - 1, 1.8, HZ + 4.5); L2.userData.k = 1.6; root.add(L2); lamps.push(L2); }
  { const g = k.group(14, 0, -24, -0.35), red = S({ color: '#c8382a', roughness: 0.75 }); k.box(9, 5, 8, red, 0, 2.5, 0, { p: g, r: 0.02 }); const rf = new T.Shape(); rf.moveTo(-5, 0); rf.lineTo(-3.3, 2.0); rf.lineTo(0, 3.2); rf.lineTo(3.3, 2.0); rf.lineTo(5, 0); rf.closePath(); k.ext(rf, 8.6, S({ color: '#5a4a5a', roughness: 0.8 }), 0, 5, 0, { p: g, bevel: 0.05 });
    k.box(3.4, 3.6, 0.1, red, 0, 1.8, 4.02, { p: g, r: 0 }); for (const [w, h, x, y, rz] of [[3.6, 0.18, 0, 3.6, 0], [3.6, 0.18, 0, 0.1, 0], [0.18, 3.6, -1.7, 1.8, 0], [0.18, 3.6, 1.7, 1.8, 0], [4.6, 0.16, 0, 1.8, 0.81], [4.6, 0.16, 0, 1.8, -0.81]]) k.box(w, h, 0.12, M.white, x, y, 4.08, { p: g, r: 0.01, rot: [0, 0, rz] });
    k.box(1.2, 1.0, 0.1, M.white, 0, 4.4, 4.06, { p: g, r: 0.01 }); }
  const blades = new T.Group(); { const WX = 24, WZ = -14, g = k.group(WX, 0, WZ, -0.6); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.12, 9.5, 0.12, M.steel, dx * 0.7, 4.7, dz * 0.7, { p: g, r: 0.01, rot: [dz * 0.07, 0, -dx * 0.07] });
    blades.position.set(WX, 9.6, WZ); root.add(blades); blades.userData.keep = true; blades.rotation.y = -0.6; const kb = makeKit(T, blades); kb.cyl(0.25, 0.25, 0.5, M.steel, 0, 0, 0.3, { rot: [Math.PI / 2, 0, 0], seg: 12 }); const rot = kb.group(0, 0, 0.6, 0); for (let i = 0; i < 12; i++) { const b = kb.group(0, 0, 0, 0, rot); b.rotation.z = i / 12 * TAU; kb.box(0.4, 1.7, 0.03, S({ color: '#e8e4d8', roughness: 0.6 }), 0, 1.3, 0, { p: b, r: 0.01, rot: [0, 0.3, 0] }); }
    kb.box(0.05, 0.05, 2.4, M.steel, 0, 0, -1.2, {}); kb.box(0.04, 1.2, 1.0, M.red, 0, 0.3, -2.4, { r: 0.01 }); upd.push((t) => { rot.rotation.z = t * 1.4; }); }
  { const g = k.group(7, 0, -6, 0.1); k.box(2.4, 0.6, 0.8, M.steel, 0, 0.3, 0, { p: g, r: 0.05 }); k.box(2.2, 0.02, 0.6, S({ color: '#4a6ab8', roughness: 0.1, metalness: 0.3 }), 0, 0.56, 0, { p: g, r: 0, ink: 'none' }); }
  for (let i = 0; i < 4; i++) k.box(1.1, 0.5, 0.55, S({ color: '#e8c060', roughness: 0.95 }), -18 + (i % 2) * 1.15, 0.25 + Math.floor(i / 2) * 0.5, -6, { r: 0.05 });
  for (let i = 0; i < 18; i++) { let x = (r() - 0.5) * 140, z = -6 - r() * 90; if (Math.abs(x) < 10 && z > -12) x += 24; joshua(T, k, x, z, 0.9 + r() * 0.8, i + 21, M); }
  mountains(T, root, { r: 700, h: 120, seed: 4, base: '#26306a', top: '#4a5aa0', foot: '#1e2450', glow: '#2a3a80', glowI: 0.5, fog: false });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { path: V(0, 0, 0.2), fall: V(1.2, 0, 0.6), lantern: V(LX, 1.4, FZ), house: V(-9, 0, -17), fence: FZ };
  root.userData = indoorUD(T, LIGHT_NIGHT, lamps, skip, marks, (t, s) => { const cam = root.userData.cam; if (cam) { root.updateMatrixWorld(true); sky.position.copy(root.worldToLocal(cam.position.clone())); } for (const f of upd) f(t, s); }, MOON.clone(), { kind: 'ranch' });
  return root; }

// ================================================================ DOCTOR'S OFFICE ====================================
export function doctor(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'doctor'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 61), skip = [], lamps = [];
  const W = 6.4, ZB = -2.4, H = 3.0, D = 7;
  const wallT = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#6fb8a4'; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += 64) { x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(u, 0, 26, h); } const r2 = K.rng(4); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; const u = r2() * w, v = r2() * h; x.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; x.lineTo(u + Math.cos(a) * (q % 2 ? 6 : 14), v + Math.sin(a) * (q % 2 ? 6 : 14)); } x.fill(); } }, { strength: 0.5 });
  const wallM = S({ map: cloneTex(wallT.map, 1, 1), roughness: 0.8 }), wains = M.woodD;
  k.box(W, 0.1, D, S({ map: canvasTex(T, 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f0e8d4' : '#2a4a6a'; x.fillRect(i * 32, j * 32, 32, 32); } }), roughness: 0.4 }), 0, -0.05, ZB + D / 2, { r: 0, cls: 'silhouette', uv: 2.4 });
  const wall = (w, h, x, y, z, ry, m) => k.box(w, h, 0.15, m, x, y, z, { r: 0, cls: 'silhouette', rot: [0, ry, 0], uv: 2.2 });
  // back wall with a window (x 1.4) and a door (x -1.6) cut out of it
  const WX = 1.45, WW = 1.4, WY0 = 1.0, WY1 = 2.3, DX = -1.05, DW = 1.0, DH = 2.2;
  wall(W, H - WY1, 0, (H + WY1) / 2, ZB, 0, wallM); wall(W / 2 + DX - DW / 2, WY1, (-W / 2 + DX - DW / 2) / 2, WY1 / 2, ZB, 0, wallM); wall(WX - WW / 2 - (DX + DW / 2), WY1, (WX - WW / 2 + DX + DW / 2) / 2, WY1 / 2, ZB, 0, wallM);
  wall(W / 2 - WX - WW / 2, WY1, (W / 2 + WX + WW / 2) / 2, WY1 / 2, ZB, 0, wallM); wall(WW, WY0, WX, WY0 / 2, ZB, 0, wallM); wall(DW, WY1 - DH, DX, (WY1 + DH) / 2, ZB, 0, wallM);
  for (const sd of [-1, 1]) wall(D, H, sd * W / 2, H / 2, ZB + D / 2, Math.PI / 2, wallM);
  k.box(W, 0.15, D, S({ color: '#f2ead6', roughness: 0.8 }), 0, H + 0.07, ZB + D / 2, { r: 0, cls: 'silhouette' });
  k.box(W, 0.95, 0.05, wains, 0, 0.47, ZB + 0.09, { r: 0.01, uv: 1 }); for (const sd of [-1, 1]) k.box(0.05, 0.95, D, wains, sd * (W / 2 - 0.09), 0.47, ZB + D / 2, { r: 0.01 }); k.box(W, 0.07, 0.09, M.wood, 0, 0.96, ZB + 0.11, { r: 0.01 });
  // the window: a night street (dark blue, a lamp post glow, a building with warm windows) behind half-open blinds
  { const vt = canvasTex(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a50'); g.addColorStop(1, '#3a4a90'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1a1e3a'; x.fillRect(260, 140, 252, 372); x.fillStyle = '#ffd27a'; for (const [u, v] of [[300, 200], [380, 200], [300, 300], [440, 300], [380, 400]]) x.fillRect(u, v, 46, 56);
      const gl = x.createRadialGradient(140, 160, 4, 140, 160, 90); gl.addColorStop(0, 'rgba(255,230,160,1)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gl; x.fillRect(40, 60, 200, 200); x.fillStyle = '#121428'; x.fillRect(134, 170, 12, 342);
      x.fillStyle = '#fff'; for (let i = 0; i < 30; i++) x.fillRect(Math.random() * 0 + (i * 97) % w, (i * 53) % 130, 2, 2); });
    const view = k.mesh(new T.PlaneGeometry(WW, WY1 - WY0), new T.MeshBasicMaterial({ map: vt, fog: false, toneMapped: false }), WX, (WY0 + WY1) / 2, ZB - 0.05, { ink: 'none', cast: false }); hidden(view); skip.push(view);
    for (const [w, h, x, y] of [[WW + 0.2, 0.1, WX, WY1], [WW + 0.2, 0.12, WX, WY0], [0.1, WY1 - WY0, WX - WW / 2, (WY0 + WY1) / 2], [0.1, WY1 - WY0, WX + WW / 2, (WY0 + WY1) / 2]]) k.box(w, h, 0.18, M.white, x, y, ZB + 0.02, { r: 0.015 });
    k.box(WW + 0.4, 0.06, 0.26, M.white, WX, WY0 - 0.06, ZB + 0.12, { r: 0.012 });
    for (let i = 0; i < 9; i++) k.box(WW - 0.05, 0.035, 0.07, S({ color: '#f4ecd8', roughness: 0.5 }), WX, WY1 - 0.08 - i * 0.07, ZB + 0.1, { r: 0.005, rot: [0.9, 0, 0], cast: false });
    k.box(WW, 0.1, 0.1, S({ color: '#f4ecd8', roughness: 0.5 }), WX, WY1 - 0.06, ZB + 0.12, { r: 0.01 }); }
  // the door: wood with frosted glass and a CLOSED sign on a string
  { const g = k.group(DX, 0, ZB + 0.02, 0); k.box(DW - 0.04, DH, 0.06, S({ color: '#8a4a26', roughness: 0.6 }), 0, DH / 2, 0, { p: g, r: 0.02 }); k.box(0.62, 0.8, 0.07, S({ color: '#d8e8f0', roughness: 0.2, emissive: '#3a4a7a', emissiveIntensity: 0.3 }), 0, 1.55, 0.005, { p: g, r: 0.01 });
    for (const [w, h, x, y] of [[DW + 0.15, 0.1, 0, DH], [0.1, DH, -DW / 2, DH / 2], [0.1, DH, DW / 2, DH / 2]]) k.box(w, h, 0.14, M.white, x, y, 0.02, { p: g, r: 0.01 });
    k.sph(0.04, M.brass, 0.36, 1.0, 0.06, { p: g });
    const st = k.mesh(new T.PlaneGeometry(0.62, 0.26), S({ map: textTex(T, 'CLOSED', { bg: '#d8282a', ink: '#ffffff', w: 512, h: 214, fs: 130, bw: 12 }), roughness: 0.5 }), 0, 1.45, 0.06, { p: g, ink: 'none', rot: [0, 0, 0.04] }); st.userData.noCheck = true;
    k.tube([[-0.26, 1.58, 0.055], [0, 1.82, 0.055], [0.26, 1.6, 0.055]], 0.006, M.black, { p: g, segs: 8, radial: 4 }); }
  // shelves (left wall) with bottles and books, a cabinet with jars, diplomas, a desk with a green banker's lamp (right)
  { const g = k.group(-W / 2 + 0.25, 0, -0.4, Math.PI / 2); for (let j = 0; j < 4; j++) { k.box(1.8, 0.04, 0.32, M.wood, 0, 1.15 + j * 0.42, 0, { p: g, r: 0.01 }); let x = -0.8; while (x < 0.8) { const kind = r(); if (kind < 0.55) { const h = 0.16 + r() * 0.12, c = ['#7a3a1a', '#2a5ab0', '#2a8a4a', '#c8a050', '#9a2a3a'][Math.floor(r() * 5)]; k.lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0.05, h * 0.65], [0.022, h * 0.85], [0.018, h], [0, h]], S({ color: c, roughness: 0.15, metalness: 0.1 }), x + 0.05, 1.17 + j * 0.42, 0.02, { p: g, seg: 12 }); x += 0.12; }
      else { const w = 0.05 + r() * 0.05, h = 0.22 + r() * 0.1; k.box(w, h, 0.24, S({ color: ['#e0302a', '#2a6ad8', '#2fae5a', '#ffc81c', '#8a4ad8'][Math.floor(r() * 5)], roughness: 0.6 }), x + w / 2, 1.17 + j * 0.42 + h / 2, 0, { p: g, r: 0.006 }); x += w + 0.01; } } } }
  { const g = k.group(-W / 2 + 0.35, 0, 1.6, Math.PI / 2); k.box(1.0, 1.1, 0.5, S({ color: '#f4f2ea', roughness: 0.4 }), 0, 0.55, 0, { p: g, r: 0.03 }); k.box(0.9, 0.02, 0.02, M.chrome, 0, 0.7, 0.26, { p: g, r: 0 }); const rc = k.mesh(new T.PlaneGeometry(0.22, 0.22), S({ map: canvasTex(T, 128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#d8282a'; x.fillRect(48, 16, 32, 96); x.fillRect(16, 48, 96, 32); }), roughness: 0.5 }), 0, 0.9, 0.26, { p: g, ink: 'none' }); rc.userData.noCheck = true;
    for (let i = 0; i < 4; i++) k.cyl(0.07, 0.07, 0.18, S({ color: ['#f0e0a0', '#a0d0f0', '#f0a0a0', '#c0f0a0'][i], roughness: 0.1, transparent: true, opacity: 0.85 }), -0.33 + i * 0.22, 1.19, 0, { p: g, seg: 14 }); }
  for (const [x, y, c] of [[-0.3, 1.85, '#d8b04a'], [0.25, 1.95, '#d8b04a'], [2.6, 1.9, '#7a4a26']]) { const dt = canvasTex(T, 256, 192, (xx, w, h) => { xx.fillStyle = '#fbf6e4'; xx.fillRect(0, 0, w, h); xx.strokeStyle = '#c8a040'; xx.lineWidth = 6; xx.strokeRect(14, 14, w - 28, h - 28); xx.fillStyle = INK; xx.font = FONT(26); xx.textAlign = 'center'; xx.fillText('DIPLOMA', w / 2, 60); xx.fillStyle = 'rgba(40,40,60,.5)'; for (let i = 0; i < 4; i++) xx.fillRect(50, 90 + i * 20, w - 100, 5); xx.fillStyle = '#d8282a'; xx.beginPath(); xx.arc(w - 50, h - 45, 16, 0, TAU); xx.fill(); });
    k.box(0.5, 0.38, 0.04, S({ color: c, roughness: 0.4 }), x, y, ZB + 0.1, { r: 0.01 }); k.mesh(new T.PlaneGeometry(0.42, 0.3), S({ map: dt, roughness: 0.7 }), x, y, ZB + 0.125, { ink: 'none' }).userData.noCheck = true; }
  const DKX = 2.0, DKZ = 0.1; { const g = k.group(DKX, 0, DKZ, -Math.PI / 2 + 0.25); k.box(1.5, 0.07, 0.8, M.wood, 0, 0.78, 0, { p: g, r: 0.02 }); for (const sx of [-1, 1]) k.box(0.42, 0.74, 0.74, M.woodD, sx * 0.52, 0.38, 0, { p: g, r: 0.02 });
    k.box(0.5, 0.012, 0.36, M.cream, -0.15, 0.82, 0.05, { p: g, r: 0, ink: 'none' }); k.cyl(0.07, 0.09, 0.03, M.brass, 0.45, 0.83, -0.2, { p: g, seg: 14 }); k.cyl(0.012, 0.012, 0.32, M.brass, 0.45, 0.98, -0.2, { p: g, seg: 6 });
    const shade = k.cyl(0.06, 0.15, 0.13, S({ color: '#1f9a5a', roughness: 0.15, emissive: '#0a5a2a', emissiveIntensity: 0.5, side: T.DoubleSide }), 0.45, 1.16, -0.12, { p: g, seg: 18, open: true }); shade.rotation.x = 0.35; k.sph(0.05, GL(T, '#fff2c8', 2.6), 0.45, 1.1, -0.1, { p: g, cast: false });
    k.cyl(0.04, 0.045, 0.1, S({ color: '#2a2a32', roughness: 0.4 }), -0.5, 0.86, -0.2, { p: g, seg: 12 }); k.mesh(new T.TorusGeometry(0.08, 0.008, 6, 20), M.dark, -0.2, 0.83, 0.2, { p: g, ink: 'none', rot: [Math.PI / 2, 0, 0] }); }
  { const L = new T.PointLight('#ffd49a', 2.6, 9, 1.3); L.position.set(DKX + 0.1, 1.2, DKZ + 0.5); L.userData.k = 2.6; root.add(L); lamps.push(L); const L2 = new T.PointLight('#ffe0b0', 1.2, 10, 1.4); L2.position.set(-0.6, 2.6, 1.0); L2.userData.k = 1.2; root.add(L2); lamps.push(L2); }
  // the patient's stool, a coat stand with the doctor's bag
  { k.cyl(0.24, 0.24, 0.07, M.chrome, 0, 0.5, 0, { seg: 20 }); k.cyl(0.22, 0.22, 0.05, S({ color: '#c8402e', roughness: 0.5 }), 0, 0.55, 0, { seg: 20 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.015, 0.02, 0.52, M.chrome, Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12, { seg: 6, rot: [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2] }); } }
  { const g = k.group(-2.6, 0, -1.6, 0); k.cyl(0.03, 0.03, 1.8, M.woodD, 0, 0.9, 0, { p: g, seg: 8 }); k.box(0.42, 0.28, 0.2, S({ color: '#3a1e12', roughness: 0.5 }), 0.25, 0.14, 0.15, { p: g, r: 0.08 }); k.box(0.3, 0.75, 0.16, S({ color: '#4a4a5a', roughness: 0.8 }), 0, 1.35, 0.06, { p: g, r: 0.06 }); }
  { const lp = k.cyl(0.3, 0.42, 0.25, S({ color: '#f4ecd8', roughness: 0.6, side: T.DoubleSide }), 0, H - 0.5, 0.4, { seg: 18, open: true }); k.cyl(0.01, 0.01, 0.35, M.black, 0, H - 0.2, 0.4, { seg: 5 }); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  qaFree(T, root, [V(0, 1.0, 0), V(0, 1.4, 0), V(0, 1.7, 0), V(0.85, 1.0, 0.35), V(0.85, 1.45, 0.35)], [V(0, 0.53, 0)]);
  const marks = { stool: V(0, 0.58, 0), doc: V(0.85, 0, 0.35), desk: V(DKX, 0.8, DKZ), sign: V(DX, 1.45, ZB + 0.1), lamp: V(DKX + 0.1, 1.15, DKZ), window: V(WX, 1.65, ZB), zb: ZB };
  root.userData = indoorUD(T, LIGHT_DOC, lamps, skip, marks, () => {}, V(0.55, 0.7, 0.45), { kind: 'doctor' });
  return root; }

// ================================================================ SKY ================================================
export function sky(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'sky'; const V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 67), skip = [], upd = [];
  // the desert floor far below and a broken cloud deck over it (two scrolling layers)
  { const lt = lakeTex(T), m = new T.MeshStandardMaterial({ map: cloneTex(lt.map, 30, 30), color: '#e8d0a8', roughness: 1, emissive: '#c8b090', emissiveIntensity: 0.3 }); const f = new T.Mesh(new T.PlaneGeometry(40000, 40000), m); f.rotation.x = -Math.PI / 2; f.position.y = -2600; hidden(f); root.add(f); skip.push(f);
    const mt = mountains(T, root, { r: 9000, h: 900, seed: 2, base: '#a8b0d8', top: '#e8e0f0', foot: '#c8b8b0', glow: '#9aa8d8', glowI: 0.5 }); mt.position.y = -2600; }
  const deckT = cache(T, 'deck', () => { const t = canvasTex(T, 1024, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); const r2 = K.rng(13); for (let i = 0; i < 46; i++) { const cx = r2() * w, cy = r2() * h, s2 = 30 + r2() * 80; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { x.fillStyle = 'rgba(255,255,255,.95)'; for (let j = 0; j < 5; j++) { x.beginPath(); x.ellipse(cx + dx + (r2() - 0.5) * s2, cy + dy + (r2() - 0.5) * s2 * 0.6, s2 * (0.4 + r2() * 0.5), s2 * (0.3 + r2() * 0.3), 0, 0, TAU); x.fill(); } } } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; });
  const decks = []; for (const [y, rep, op] of [[-260, 14, 0.95], [-520, 9, 0.8]]) { const tex = deckT.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(rep, rep);
    const m = new T.Mesh(new T.PlaneGeometry(12000, 12000), new T.MeshStandardMaterial({ map: tex, alphaMap: null, transparent: true, opacity: op, color: '#ffffff', emissive: '#c8d4ec', emissiveIntensity: 0.55, roughness: 1, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; hidden(m); root.add(m); skip.push(m); decks.push({ m, tex, rep }); }
  // big puffy clouds streaming past (sky billboards, always behind the plane)
  const puffs = []; for (let i = 0; i < 34; i++) { const c = K.cloud(T, { seed: i + 3, size: 6 + r() * 9, haze: 0.15 }); c.userData.p0 = V((r() - 0.5) * 2400, -120 + r() * 360, (r() - 0.5) * 2400); root.add(c); hidden(c); skip.push(c); puffs.push(c); }
  root.updateMatrixWorld(true);
  root.userData = { kind: 'sky', skipTone: skip, fog: ['#d8e8fa', 800, 9000], cam: null, marks: { c: V(0, 0, 0) },
    update(t, s = {}) { const fl = s.flow ?? 0, d = fl * t, yaw = s.dir ?? 0, dx = -Math.cos(yaw) * d, dz = Math.sin(yaw) * d;
      for (const c of puffs) { const p = c.userData.p0, w = (v) => ((v % 2400) + 3600) % 2400 - 1200; c.position.set(w(p.x + dx), p.y, w(p.z + dz)); }
      for (const D of decks) D.tex.offset.set(-dx / 12000 * D.rep * 1, dz / 12000 * D.rep);
      for (const f of upd) f(t, s); } };
  return root; }
