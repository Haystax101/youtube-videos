// USS Triton style 1960 nuclear submarine sets for the Ricks look (ep 037 "they sailed around the world underwater", part A).
// No real names or hull numbers anywhere: a generic 1960 US Navy look. Same kit as narvik1999.js / tromso1999.js: painted
// canvas textures with relief (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard
// materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure function of its arguments (frames render out
// of order on 8 machines): nothing accumulates between calls.
//
//   import * as TR6 from '../../prototypes/ricks-look/triton1960.js';
// ---- PROPS ----
//   TR6.submarine(T, o) -> Group: the long black nuclear submarine. Local frame: bow toward +x, hull axis y = 0, centreline
//     z = 0; length 100 m (x -50 .. 50), hull radius 4.5 m, a flat deck casing on top (deck walking surface y = DECK_Y 4.95),
//     the tall sail (fin) at x 10 .. 28 (top y SAIL_TOP 12.3) with fairwater dive planes, masts (two periscopes, snorkel,
//     radar) that slide up out of the sail top, cruciform stern planes + rudder, twin propellers. Dark charcoal topsides,
//     red-brown belly (antifouling), white draft ticks. o.lifelines (true): deck stanchions + rails (harbour); o.flag: a US
//     flag on a staff at the sail's after edge.
//     userData.set(t, { peri 0..1, snorkel 0..1, radar 0..1, prop (rev/s, default 1.2), flag (bool) })
//     userData.marks: sailTop (bridge cockpit floor), periTop (periscope head at peri 1), snorkTop, deckAft, deckFwd, bow,
//       stern, hatch (fwd deck hatch), gangway (deck point where a gangway lands, starboard side, x 2)
//   TR6.warship(T) -> Group: a grey 1960 cruiser (bow +x, waterline y 0, 120 m), turrets, superstructure, funnels, masts.
//     userData.set(t) waves its flag.
//   TR6.whaleboat(T) -> Group: an 8 m grey motor whaleboat (bow +x, waterline y 0, gunwale y 0.75), thwarts for rowers.
//     userData.seats [Vector3 x6] (seat points, rowers face -x toward the stern), userData.stern (cox point),
//     userData.litter (where a lying patient rests, centre), oars [Group x4] (userData.row(t, rate) swings them).
//   TR6.canoe(T) -> Group: a small wooden outrigger canoe (bow +x, waterline 0); userData.seat.
//   TR6.globe(T) -> Group: a big glowing globe on a brass stand (origin at the floor, centre at y GLOBE_Y); continents,
//     a dotted Magellan route, a little sailing ship icon and the sub icon. userData.set(t, { spin (rad), route 0..1 (how
//     much of the dotted route is drawn), ship 0..1 / sub 0..1 (icon positions along the route, -1 hides) , glow }).
//     userData.R (radius), userData.routeAt(k) (local point on the route).
//   TR6.envelope(T) (sealed TOP SECRET envelope, origin centre, lies in xz), TR6.mic(T) (1960 intercom microphone on a
//     curly cord: origin at the hand grip), TR6.seabag(T) (white canvas sea bag, origin at the bottom), TR6.crate(T, o),
//     TR6.camera60(T) (1960 camera), TR6.sign(T, text, o) (painted board on two posts).
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s), marks, cams }) ----
//   TR6.ocean(T)    INDOOR-lit (deep blue-turquoise): open water: a bright surface above (y 34) with rippling light,
//     slanting light shafts, schools of fish, drifting plankton, a sandy seabed with rocks and corals far below (y -38).
//     Put the SUB prop anywhere near the origin. update(t, s): s.fish 0..1 (default 1), s.shafts 0..1.
//     marks: c (origin). The set stays readable from any angle (backdrop sphere r 500).
//   TR6.surface(T)  OUTDOOR (env 'day'): open sea with big swells (pure analytic waves), a green South American coast
//     at -z (z -700 .. -1100, jungle hills, beach), a palm island far at +x, gulls. Props stand on it: use
//     userData.seaH(xl, zl, t) for the set-local water height. update(t, s): s.seaC (set-local Vector3, grid centre,
//     default origin), s.amp (swell scale, default 1), s.hull = { x, z, yaw, L, W, k } darkens the water over a submerged
//     hull (k 0..1), s.foam = [{ x, z, r, k }] white foam rings (where the sail cuts the water). s.night 0..1 tints the
//     water darker blue (use with env 'night' if the page has it; B may want it for the snorkel).
//   TR6.harbour(T)  OUTDOOR (env 'day'): a 1960 navy pier: the pier edge along x at z = 0 (deck y PIER_Y 2.0, pier to
//     +z), harbour water z < 0 (y 0), the sub's mooring line at z -6.6 (axis y SUB_Y -3.0 so the deck is level with the
//     pier), a gangway from the pier to the sub, bollards, crates, a crane, grey warehouses, a TEST CRUISE board, flag
//     poles with US flags, gulls, hills. marks: sub (where the SUB prop goes, set-local; yaw 0), gangTop (pier end of the
//     gangway), gangBot (sub end), crates (loading spot), sign, crowd (open pier space for people, x -14 .. 10, z 2 .. 9).
//     userData.gangway (Group), update(t, s).
//   TR6.control(T)  INDOOR (warm, coloured panel lights): the control room: a periscope column at the centre, the helm
//     with two planesmen seats and yokes, the ballast board of red / green lights, gauges and valve wheels, pipes and cable
//     runs overhead, a chart table with an intercom mic, red and blue panel glows. Open toward +z (camera side).
//     marks: peri (periscope column foot; the eyepiece is at y 1.62, facing +z), chart (chart table top centre), helm,
//     captain (standing spot by the mic), qm (standing spot across the chart table), mic (mic hook), board (ballast board
//     centre), a/b/c (free standing spots).  update(t, s): s.alarm (fn(t) or 0..1: red alarm light on the board), s.lights.
//   TR6.mess(T)     INDOOR (warm): the crew's mess: two tables along x with benches, a coffee urn, trays, mugs, a menu
//     board, posters, a speaker box on the wall. marks: tableA (table top centre), seatsA [6] (seat points behind the
//     table, seat height 0.46, facing +z), stand [4] (standing spots), speaker.
//   TR6.sickbay(T)  INDOOR (clean, bright): bunks three high (bottom 0.35, middle 1.05, top 1.75) along x at the back
//     wall, a medicine cabinet with a red cross, a small desk and lamp. marks: bunk [3] (mattress centres, lie with
//     head toward -x), medic (standing spot), you (standing spot).
//   TR6.engine(T)   INDOOR: the engine / reactor room: a big round reactor vessel behind a shielded window glowing cyan,
//     thick pipes, a turbine, gauge panels, a DEPTH FINDER on the back wall right of the reactor (under the beacon) and a red rotating alarm beacon.
//     update(t, s): s.alarm (fn(t) or 0..1: beacon spin + red wash), s.glow (reactor glow 0..1, default 1),
//     s.depthDead (time when the depth finder dies; -1 never). marks: reactor, beacon, depth (finder screen centre),
//     a / b (standing spots).
// ---- CAST specs (makeSticky) ----
//   youSpec, captainSpec, qmSpec, sickSpec, medicSpec, crewSpec(i) (i 0..7), fishermanSpec, officerSpec.
//   TR6.dress(T, c, kind): adds the white sailor cap brim ('sailor') to a cast member after makeSticky (once).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import * as N from './nature.js';
export const label = labelSprite;
export { inkShield };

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
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
let T0 = null;

// ================================================================ MATERIALS ==========================================
function steelTex(T, base, seed = 3, o = {}) { return cache(T, 'st' + base + seed + (o.rivets ? 'r' : ''), () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.1), sh(base, 1.04)], 0.06, 0.12, 30, 120);
  if (o.plates) { x.strokeStyle = 'rgba(20,20,30,.35)'; x.lineWidth = 3; hx.strokeStyle = '#404040'; hx.lineWidth = 5; for (let u = 0; u <= w; u += w / o.plates) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.stroke(); }
    for (let v = 0; v <= h; v += h / 2) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); hx.beginPath(); hx.moveTo(0, v); hx.lineTo(w, v); hx.stroke(); } }
  if (o.rivets) for (let u = 12; u < w; u += 32) for (const v of [10, h / 2 - 10, h / 2 + 10, h - 10]) { x.fillStyle = sh(base, 1.25); x.beginPath(); x.arc(u, v, 4, 0, TAU); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(u, v, 4, 0, TAU); hx.fill(); }
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 30, 1.5); }
}, { strength: 1.0, blur: 1.2 })); }
function linoTex(T) { return cache(T, 'lino', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(8); x.fillStyle = '#4a6a7a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#3f6070' : '#55788a'; x.fillRect(i * 128, j * 128, 128, 128); }
  x.strokeStyle = 'rgba(20,30,40,.5)'; x.lineWidth = 3; hx.strokeStyle = '#505050'; hx.lineWidth = 4; for (let u = 0; u <= w; u += 128) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.moveTo(0, u); hx.lineTo(w, u); hx.stroke(); }
  for (let i = 0; i < 600; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)'; x.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.8 })); }
function deckPlateTex(T) { return cache(T, 'dplate', () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#8a929a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const u = i * 32 + 16, v = j * 32 + 16, a = (i + j) % 2 ? 0.6 : -0.6; x.save(); x.translate(u, v); x.rotate(a); x.fillStyle = '#a8b0b8'; x.fillRect(-10, -3, 20, 6); x.restore(); hx.save(); hx.translate(u, v); hx.rotate(a); hx.fillStyle = '#d0d0d0'; hx.fillRect(-10, -3, 20, 6); hx.restore(); } }, { strength: 1.6 })); }
function concreteTex(T) { return cache(T, 'conc', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#c8c2b4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, ['#b8b2a4', '#d4cfc2', '#beb6a6', '#a8a294'], 0.08, 0.18, 20, 100);
  x.strokeStyle = 'rgba(60,56,50,.45)'; x.lineWidth = 3; hx.strokeStyle = '#404040'; hx.lineWidth = 5; for (let u = 0; u <= w; u += 256) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.moveTo(0, u); hx.lineTo(w, u); hx.stroke(); }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(60,50,40,.15)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.2 })); }
function corrugTex(T, base) { return cache(T, 'corr' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 16) { const g = x.createLinearGradient(u, 0, u + 16, 0); g.addColorStop(0, sh(base, 0.82)); g.addColorStop(0.5, sh(base, 1.12)); g.addColorStop(1, sh(base, 0.82)); x.fillStyle = g; x.fillRect(u, 0, 16, h);
    const gh = hx.createLinearGradient(u, 0, u + 16, 0); gh.addColorStop(0, '#404040'); gh.addColorStop(0.5, '#e0e0e0'); gh.addColorStop(1, '#404040'); hx.fillStyle = gh; hx.fillRect(u, 0, 16, h); }
  const r = K.rng(4); for (let i = 0; i < 20; i++) { x.fillStyle = 'rgba(140,90,50,.15)'; x.fillRect(r() * w, r() * h, 6 + r() * 10, 20 + r() * 50); } }, { strength: 1.4 })); }

function mats(T) { T0 = T; return cache(T, 'm', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    hullTop: X(steelTex(T, '#3a4254', 5, { plates: 8 }), { roughness: 0.42, metalness: 0.15 }), sail: X(steelTex(T, '#3c4456', 7, { plates: 4 }), { roughness: 0.42, metalness: 0.15 }),
    hullRed: X(steelTex(T, '#b2472e', 9, { plates: 8 }), { roughness: 0.55 }), black: S({ color: '#262a34', roughness: 0.5 }), slot: S({ color: '#0e1016', roughness: 0.9 }),
    white: S({ color: '#f4f4ee', roughness: 0.5 }), red: S({ color: '#d8282a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), green: S({ color: '#2fae5a', roughness: 0.45 }),
    navyGrey: X(steelTex(T, '#8e98a6', 11, { plates: 6, rivets: true }), { roughness: 0.55 }), navyGreyD: X(steelTex(T, '#6c7684', 13, { plates: 6 }), { roughness: 0.55 }), deckGrey: S({ color: '#5a6270', roughness: 0.7 }),
    bronze: S({ color: '#c8963a', roughness: 0.32, metalness: 0.7 }), brass: S({ color: '#e0b04a', roughness: 0.28, metalness: 0.75 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), steel: S({ color: '#aab4c0', roughness: 0.32, metalness: 0.6 }),
    wood: S({ color: '#b98048', roughness: 0.7 }), woodD: S({ color: '#7a4a26', roughness: 0.7 }), canvas: S({ color: '#ece4d0', roughness: 0.9 }), rope: S({ color: '#d8c08a', roughness: 0.9 }),
    conc: X(concreteTex(T), { roughness: 0.92 }), lino: X(linoTex(T), { roughness: 0.4 }), dplate: X(deckPlateTex(T), { roughness: 0.45, metalness: 0.3 }),
    panelG: X(steelTex(T, '#7fa898', 15, { plates: 3, rivets: true }), { roughness: 0.5 }), panelB: X(steelTex(T, '#6c8cae', 17, { plates: 3, rivets: true }), { roughness: 0.5 }), panelC: X(steelTex(T, '#e8e0cc', 19, { plates: 4 }), { roughness: 0.55 }),
    pipeW: S({ color: '#f0ece0', roughness: 0.45 }), pipeR: S({ color: '#d8402e', roughness: 0.45 }), pipeY: S({ color: '#f0b42a', roughness: 0.45 }), pipeB: S({ color: '#3a7ad0', roughness: 0.45 }), pipeG: S({ color: '#3aa86a', roughness: 0.45 }),
    rubber: S({ color: '#24222a', roughness: 0.85 }), blanket: S({ color: '#2f5aa8', roughness: 0.9 }), sheet: S({ color: '#f6f6f0', roughness: 0.85 }), mattress: S({ color: '#e8e0c8', roughness: 0.9 }),
    leaf: S({ color: '#3f9a3a', roughness: 0.9, flatShading: true }), leafD: S({ color: '#2a6a34', roughness: 0.9, flatShading: true }), leafL: S({ color: '#7cc046', roughness: 0.9, flatShading: true }),
    sand: S({ color: '#efdcaa', roughness: 0.95 }), rock: S({ color: '#8a8478', roughness: 0.9, flatShading: true }),
    glow: (c, i = 1.4) => S({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 }),
  }; }); }
const glowCache = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!glowCache.has(k)) glowCache.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return glowCache.get(k); };
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, fog: false, toneMapped: false, ...o });

// ================================================================ THE SUBMARINE ======================================
export const HULL_R = 4.5, DECK_Y = 4.95, SAIL_X0 = 10, SAIL_X1 = 28, SAIL_TOP = 12.3, SUB_L = 100;
const hullR = (x) => { const L = SUB_L / 2, xb = L - x, xs = x + L; if (xb < 9) return HULL_R * Math.sqrt(Math.max(0, 1 - ((9 - xb) / 9) ** 2)); if (xs < 34) { const k = xs / 34; return HULL_R * (0.12 + 0.88 * Math.pow(Math.sin(k * Math.PI / 2), 0.9)); } return HULL_R; };
function hullTex(T) { return cache(T, 'hulltex', () => { const t = canvasTex(T, 1024, 2048, (x, w, h) => {
  // u = around (u .25 = bottom, .75 = top after the lathe turn), v = along (0 stern .. 1 bow)
  const top = '#353c4c', red = '#a8452e', r = K.rng(5);
  x.fillStyle = top; x.fillRect(0, 0, w, h);
  const band = (u0, u1, c) => { x.fillStyle = c; x.fillRect(u0 * w, 0, (u1 - u0) * w, h); };
  band(0.25 - 0.17, 0.25 + 0.17, red); band(0.25 - 0.178, 0.25 - 0.17, '#e8e8e0'); band(0.25 + 0.17, 0.25 + 0.178, '#e8e8e0');
  // plate seams
  x.strokeStyle = 'rgba(10,12,18,.35)'; x.lineWidth = 3; for (let v = 0; v < h; v += 64) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); } for (let u = 0; u < w; u += 128) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); }
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; x.fillRect(r() * w, r() * h, 4 + r() * 60, 2); }
  for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(120,140,170,${0.05 + r() * 0.06})`; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 60, 6 + r() * 20, 0, 0, TAU); x.fill(); }
  // draft ticks near the bow and stern (both sides)
  x.fillStyle = '#f4f4ec'; for (const v0 of [0.93, 0.06]) for (const uc of [0.0, 0.5]) for (let i = 0; i < 6; i++) x.fillRect((uc + 0.09 + i * 0.022) * w % w, h * (1 - v0) - 6, 10, 24);
}); return t; }); }
export function submarine(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'submarine'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  // hull: a lathe along x
  { const pts = []; const N = 90; for (let i = 0; i <= N; i++) { const x = -SUB_L / 2 + SUB_L * i / N; pts.push([Math.max(0.02, hullR(x)), x]); }
    const g = new T.LatheGeometry(pts.map(([a, b]) => new T.Vector2(a, b)), 48); g.rotateZ(-Math.PI / 2);
    const m = new T.Mesh(g, S({ map: hullTex(T), roughness: 0.42, metalness: 0.12 })); m.castShadow = true; m.receiveShadow = true; m.userData.inkClass = 'silhouette'; m.userData.keep = true; m.name = 'hull'; root.add(m); }
  // deck casing: a flat-topped box along the top with dark limber holes along its sides
  const cas = (x0, x1, w = 3.4) => { const L = x1 - x0, cx = (x0 + x1) / 2; k.box(L, 0.9, w, M.hullTop, cx, DECK_Y - 0.45, 0, { r: 0.12 });
    k.box(L - 0.4, 0.05, w - 0.3, M.black, cx, DECK_Y + 0.01, 0, { r: 0, ink: 'none', cast: false });
    for (let x = x0 + 1; x < x1 - 1; x += 1.6) for (const sd of [-1, 1]) k.box(0.9, 0.22, 0.04, M.slot, x, DECK_Y - 0.55, sd * (w / 2 + 0.005), { r: 0, ink: 'none', cast: false });
    // fairing down to the hull either side
    for (const sd of [-1, 1]) k.box(L, 0.7, 0.6, M.hullTop, cx, DECK_Y - 1.0, sd * (w / 2 - 0.35), { r: 0.15, rot: [sd * 0.55, 0, 0] }); };
  cas(-38, 41);
  // hatches
  for (const hx of [34, 4, -8, -28]) { k.cyl(0.42, 0.45, 0.14, M.black, hx, DECK_Y + 0.07, 0, { seg: 18 }); k.cyl(0.18, 0.18, 0.06, M.steel, hx, DECK_Y + 0.17, 0, { seg: 10 }); }
  // the sail: a tall streamlined fin (extruded teardrop plan, swept up), its bridge cockpit, windows, fairwater planes
  { const sp = new T.Shape(), L = SAIL_X1 - SAIL_X0, Wd = 1.5, F = (x) => L - x;   // mirrored: the blunt nose leads (+x)
    sp.moveTo(F(0), 0); sp.bezierCurveTo(F(L * 0.12), Wd, F(L * 0.5), Wd, F(L * 0.78), Wd * 0.85); sp.quadraticCurveTo(F(L), Wd * 0.4, F(L), 0); sp.quadraticCurveTo(F(L), -Wd * 0.4, F(L * 0.78), -Wd * 0.85); sp.bezierCurveTo(F(L * 0.5), -Wd, F(L * 0.12), -Wd, F(0), 0);
    const H = SAIL_TOP - DECK_Y, g = new T.ExtrudeGeometry(sp, { depth: H, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelSegments: 2, curveSegments: 18 }); g.rotateX(-Math.PI / 2); g.translate(SAIL_X0, DECK_Y - 0.2, 0);
    const m = k.mesh(g, M.sail, 0, 0, 0, { ink: 'box' }); m.userData.inkClass = 'silhouette';
    // bridge cockpit cut in the top front, windows
    k.box(2.0, 0.5, 1.7, M.black, SAIL_X1 - 3.4, SAIL_TOP - 0.15, 0, { r: 0.1, cast: false });
    for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) k.box(0.5, 0.3, 0.05, S({ color: '#9ad0f0', emissive: '#4a90c0', emissiveIntensity: 0.5, roughness: 0.1 }), SAIL_X1 - 5.2 + i * 0.75, SAIL_TOP - 0.7, sd * 1.32, { r: 0.04, cast: false, ink: 'none' });
    // fairwater planes near the top
    for (const sd of [-1, 1]) { const pg = new T.Shape(); pg.moveTo(0, 0); pg.lineTo(3.2, 0); pg.lineTo(2.6, 3.6); pg.lineTo(0.6, 3.6); pg.closePath();
      const pm = k.ext(pg, 0.16, M.sail, SAIL_X1 - 7.2, SAIL_TOP - 2.6, sd * 1.4, { bevel: 0.05 }); pm.rotation.set(sd * Math.PI / 2, 0, 0); }
    // white stripe-free: a step line and grab rungs up the side
    for (let i = 0; i < 9; i++) k.box(0.4, 0.05, 0.08, M.steel, SAIL_X0 + 1.5, DECK_Y + 0.6 + i * 0.7, 1.4 - i * 0.008, { r: 0.02, cast: false }); }
  // masts (slide up from inside the sail); each a Group with userData.h (travel)
  const mastG = {}; const mast = (name, x, z, h, r, build) => { const g = new T.Group(); g.position.set(x, SAIL_TOP - h, z); g.userData.keep = true; root.add(g); g.userData.base = SAIL_TOP - h; g.userData.h = h; build(g, h, r); mastG[name] = g; return g; };
  mast('peri', SAIL_X1 - 4.6, 0.25, 5.2, 0.13, (g, h, r) => { const kk = makeKit(T, g), pm = S({ color: '#6a7482', roughness: 0.35, metalness: 0.5 });
    kk.cyl(r, r * 1.15, h, pm, 0, h / 2, 0, { seg: 16 }); for (const y of [h - 1.6, h - 0.95]) kk.cyl(r * 1.25, r * 1.25, 0.07, M.black, 0, y, 0, { seg: 16 });
    kk.cyl(r * 1.05, r * 1.05, 0.55, pm, 0, h - 0.27, 0, { seg: 16 }); const cap = kk.box(0.3, 0.2, 0.28, pm, 0.02, h + 0.06, 0, { r: 0.06 }); cap.rotation.z = -0.25;
    kk.box(0.03, 0.15, 0.17, S({ color: '#8ad8ff', emissive: '#3aa0e0', emissiveIntensity: 1.0, roughness: 0.05, metalness: 0.3 }), 0.17, h + 0.03, 0, { r: 0.02, ink: 'none' }); });
  mast('peri2', SAIL_X1 - 5.6, -0.3, 4.6, 0.13, (g, h, r) => { const kk = makeKit(T, g); kk.cyl(r, r, h, M.steel, 0, h / 2, 0, { seg: 12 }); kk.cyl(r * 1.2, r, 0.35, M.black, 0, h, 0, { seg: 12 }); });
  mast('snorkel', SAIL_X1 - 8.2, 0, 6.0, 0.32, (g, h, r) => { const kk = makeKit(T, g); kk.box(0.75, h, 0.5, M.sail, 0, h / 2, 0, { r: 0.18 }); kk.box(0.95, 0.7, 0.7, M.black, 0.05, h + 0.25, 0, { r: 0.18 }); kk.box(0.5, 0.3, 0.72, M.slot, 0.3, h + 0.3, 0, { r: 0.05, ink: 'none' });
    kk.box(0.4, 0.5, 0.52, M.black, -0.32, h - 0.6, 0, { r: 0.1 }); });
  mast('radar', SAIL_X1 - 10.5, 0, 4.0, 0.12, (g, h, r) => { const kk = makeKit(T, g); kk.cyl(r, r, h, M.steel, 0, h / 2, 0, { seg: 10 }); kk.box(1.6, 0.25, 0.3, M.black, 0, h + 0.1, 0, { r: 0.08 }); });
  // stern: cruciform planes, rudder, twin propellers
  const props = [];
  { const fin = (rx) => { const sp = new T.Shape(); sp.moveTo(0, 0); sp.lineTo(4.2, 0); sp.lineTo(3.4, 3.6); sp.lineTo(0.9, 3.6); sp.closePath(); const m = k.ext(sp, 0.22, M.hullTop, -44.5, 0, 0, { bevel: 0.06 }); m.geometry.translate(0, 0.8, 0); m.rotation.set(rx, 0, 0); return m; };
    fin(0); fin(Math.PI); fin(Math.PI / 2); fin(-Math.PI / 2);
    for (const sd of [-1, 1]) { const g = new T.Group(); g.position.set(-47.6, -0.6, sd * 1.9); root.add(g); const kk = makeKit(T, g); kk.cyl(0.25, 0.25, 1.2, M.hullTop, 0.6, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 12 }); kk.sph(0.34, M.bronze, -0.15, 0, 0);
      for (let b = 0; b < 5; b++) { const bl = new T.Group(); bl.rotation.x = b / 5 * TAU; g.add(bl); const kb = makeKit(T, bl); kb.box(0.08, 1.35, 0.5, M.bronze, -0.15, 0.75, 0, { r: 0.06, rot: [0, 0.5, 0] }); }
      g.userData.sd = sd; g.userData.keep = true; props.push(g); } }
  // lifelines (harbour), flag
  if (o.lifelines !== false) { for (let x = -34; x <= 38; x += 3) for (const sd of [-1, 1]) { if (x > SAIL_X0 - 1 && x < SAIL_X1 + 1) continue; if (sd > 0 && x > -1 && x < 5) continue; k.cyl(0.025, 0.025, 1.0, M.steel, x, DECK_Y + 0.5, sd * 1.55, { seg: 6, cast: false }); }
    for (const sd of [-1, 1]) for (const y of [0.55, 1.0]) for (const [a, b] of [[-34, SAIL_X0 - 1], [SAIL_X1 + 1, 38]]) k.cyl(0.012, 0.012, b - a, M.steel, (a + b) / 2, DECK_Y + y, sd * 1.55, { rot: [0, 0, Math.PI / 2], seg: 5, cast: false }); }
  const flag = usFlag(T, { w: 1.9, h: 1.05 }); flag.position.set(SAIL_X0 + 0.4, SAIL_TOP + 1.9, 0); root.add(flag);
  { const kk = makeKit(T, root); kk.cyl(0.035, 0.035, 2.4, M.steel, SAIL_X0 + 0.4, SAIL_TOP + 1.0, 0, { seg: 8 }); }
  const flagStaff = root.children[root.children.length - 1]; flagStaff.userData.keep = true;
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { sailTop: V(SAIL_X1 - 3.4, SAIL_TOP - 0.35, 0), periTop: V(SAIL_X1 - 4.6, SAIL_TOP + 5.2, 0.25), snorkTop: V(SAIL_X1 - 8.2, SAIL_TOP + 6.4, 0), deckAft: V(-20, DECK_Y, 0), deckFwd: V(36, DECK_Y, 0),
    bow: V(SUB_L / 2, 0, 0), stern: V(-SUB_L / 2, 0, 0), hatch: V(34, DECK_Y, 0), gangway: V(2, DECK_Y, 1.7) };
  root.userData = { kind: 'submarine', marks, masts: mastG, flag, flagStaff, props,
    set(t, s = {}) { for (const [n, g] of Object.entries(mastG)) { const v = clamp(n === 'peri2' ? (s.peri2 ?? s.peri ?? 0) : (s[n] ?? 0)); g.position.y = g.userData.base + g.userData.h * v; g.visible = v > 0.01; }
      const sp = (s.prop ?? 1.2) * TAU; for (const g of props) g.rotation.x = g.userData.sd * t * sp;
      flag.visible = flagStaff.visible = !!s.flag; if (s.flag) flag.userData.update(t); } };
  root.userData.set(0, {});
  return root; }

// a US flag (stylised: 13 stripes, a blue canton with star dots) on a waving CPU cloth; hoist at x = 0, flag toward -x
function usFlagTex(T) { return cache(T, 'usflag', () => canvasTex(T, 512, 280, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d42a2e'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
  x.fillStyle = '#23347a'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#ffffff'; for (let j = 0; j < 7; j++) for (let i = 0; i < (j % 2 ? 6 : 7); i++) { const cx = (i + (j % 2 ? 1 : 0.5)) * w * 0.42 / 7, cy = (j + 0.5) * h * 7 / 13 / 7; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? 3.2 : 7.5; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); }
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 6; x.strokeRect(0, 0, w, h); })); }
export function usFlag(T, o = {}) { mats(T); const w = o.w ?? 1.6, h = o.h ?? 0.9, nx = 16, ny = 6, g = new T.PlaneGeometry(w, h, nx, ny); g.translate(-w / 2, -h / 2, 0); const p0 = g.attributes.position.array.slice();
  const m = new T.Mesh(g, S({ map: usFlagTex(T), side: T.DoubleSide, roughness: 0.8 })); m.castShadow = true; m.userData.keep = true; m.userData.noCheck = true; m.userData.inkClass = 'silhouette';
  m.userData.update = (t) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = p0[i * 3], y0 = p0[i * 3 + 1], u = -x0 / w; p.setZ(i, Math.sin(u * 5 - t * (o.speed ?? 7) + y0 * 1.2) * 0.12 * u * w); p.setX(i, x0 * (1 - 0.04 * u)); p.setY(i, y0 - 0.06 * u * u * w * (o.droop ?? 0.3)); } p.needsUpdate = true; g.computeVertexNormals(); };
  m.userData.update(0); return m; }

// ================================================================ THE OCEAN (underwater) =============================
export const LIGHT_OCEAN = { tone: { lit: [1.0, 1.32, 1.5], shade: [0.26, 0.5, 0.72], lift: [0.02, 0.05, 0.08], term: 0.24, lambert: 0.32, sideK: 0.86, spec: 0.45 }, head: [0.82, 0.95, 1.0],
  env: { hemi: ['#b8f4ff', '#0e4a78', 1.5], sun: ['#eafcff', 2.6], fill: 0.55, lamps: 1, envI: 0.45, fog: ['#1f9cc8', 30, 260], exp: 1.0 } };
function fishGeo(T) { return cache(T, 'fishgeo', () => { const s = new T.Shape(); s.moveTo(0.5, 0); s.quadraticCurveTo(0.25, 0.22, -0.2, 0.12); s.lineTo(-0.38, 0.0); s.lineTo(-0.2, -0.12); s.quadraticCurveTo(0.25, -0.2, 0.5, 0);
  const t = new T.Shape(); t.moveTo(-0.34, 0); t.lineTo(-0.62, 0.2); t.lineTo(-0.56, 0); t.lineTo(-0.62, -0.2); t.closePath();
  const g = new T.ExtrudeGeometry([s, t], { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -0.04); g.computeVertexNormals(); return g; }); }
function rayTex(T) { return cache(T, 'raytex', () => canvasTex(T, 128, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-in'; const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); })); }
function causticTex(T) { return cache(T, 'caus6', () => { const t = canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(47); x.strokeStyle = 'rgba(220,255,255,.6)';
  for (let i = 0; i < 80; i++) { const u = r() * w, v = r() * h, s = 18 + r() * 36; x.lineWidth = 2 + r() * 4; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.beginPath(); for (let q = 0; q <= 6; q++) { const a = q / 6 * TAU + r() * 0.3, rr = s * (0.7 + r() * 0.4); q ? x.lineTo(u + dx + Math.cos(a) * rr, v + dy + Math.sin(a) * rr) : x.moveTo(u + dx + Math.cos(a) * rr, v + dy + Math.sin(a) * rr); } x.closePath(); x.stroke(); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
export function ocean(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'ocean'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 61), skip = [], upd = [];
  const SURF = 34, BED = -38; let BD = null;
  // backdrop: a big sphere, bright turquoise above, deep blue below
  { const tex = canvasTex(T, 16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8fcff'); g.addColorStop(0.3, '#5fdcf0'); g.addColorStop(0.48, '#1fa8d8'); g.addColorStop(0.62, '#147cc0'); g.addColorStop(1, '#0a3a7a'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const bd = new T.Mesh(new T.SphereGeometry(500, 32, 24), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false })); bd.renderOrder = -10; hidden(bd); root.add(bd); skip.push(bd); BD = bd; }
  // the surface seen from below: a bright rippling sheet with caustic lines
  const caus = causticTex(T);
  { const sm = new T.MeshBasicMaterial({ color: '#c8faff', fog: false, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }), s = new T.Mesh(new T.PlaneGeometry(1400, 1400), sm); s.rotation.x = Math.PI / 2; s.position.y = SURF; hidden(s); root.add(s); skip.push(s);
    const cm = new T.MeshBasicMaterial({ map: caus, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, opacity: 0.9 }); const c2 = new T.Mesh(new T.PlaneGeometry(1400, 1400), cm); c2.rotation.x = Math.PI / 2; c2.position.y = SURF - 0.3; caus.repeat.set(70, 70); hidden(c2); root.add(c2); skip.push(c2);
    const sun = new T.Mesh(new T.CircleGeometry(30, 32), new T.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.9, depthWrite: false })); sun.rotation.x = Math.PI / 2; sun.position.set(30, SURF - 0.5, -60); hidden(sun); root.add(sun); skip.push(sun); }
  // light shafts: slanted additive planes from the surface (two crossed planes each)
  const shaftM = new T.MeshBasicMaterial({ map: rayTex(T), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, color: '#bff8ff' }), shafts = [];
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 260, z = -40 - r() * 200 + (i < 14 ? 160 : 0), w = 4 + r() * 10, L = 70 + r() * 30, g = new T.Group(); g.position.set(x, SURF, z); g.rotation.set(0, r() * TAU, 0.0); root.add(g);
    for (const ry of [0, Math.PI / 2]) { const m = new T.Mesh(new T.PlaneGeometry(w, L), shaftM); m.geometry.translate(0, -L / 2, 0); m.rotation.set(0.0, ry, 0); m.userData.cull = true; g.add(m); }
    g.rotation.z = 0.28; g.rotation.x = 0.12; g.userData.ph = r() * TAU; hidden(g); shafts.push(g); skip.push(g); }
  // the seabed: sand dunes, rocks, coral heads and fans in bright colours, kelp
  { const g = new T.PlaneGeometry(900, 900, 90, 90); g.rotateX(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, BED + (vnoise(x * 0.02, z * 0.02) - 0.5) * 8 + Math.sin(x * 0.08 + z * 0.03) * 0.6); } g.computeVertexNormals();
    const bed = k.mesh(g, S({ color: '#e8d6a0', roughness: 0.95 }), 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true }); noChk(bed);
    const cm = new T.MeshBasicMaterial({ map: caus, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true, opacity: 0.6 }); const cp = new T.Mesh(new T.PlaneGeometry(900, 900), cm); cp.rotation.x = -Math.PI / 2; cp.position.y = BED + 4.2; hidden(cp); root.add(cp); skip.push(cp); }
  const coralC = ['#ff6a5a', '#ffb02a', '#c84ab8', '#ff8ac0', '#5ad0a0', '#ffd23a'];
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 300, z = (r() - 0.5) * 300, y = BED + (vnoise(x * 0.02, z * 0.02) - 0.5) * 8 + Math.sin(x * 0.08 + z * 0.03) * 0.6;
    if (r() < 0.45) k.mesh(new T.DodecahedronGeometry(1.5 + r() * 3.5, 0), M.rock, x, y + 0.8, z, { ink: 'box', cast: false, s: [1.3, 0.6 + r() * 0.5, 1] });
    else { const c = coralC[i % coralC.length], cm = S({ color: c, roughness: 0.8, flatShading: true }); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU, rr = 0.5 + r(); k.mesh(new T.ConeGeometry(0.35 + r() * 0.3, 1.8 + r() * 2.4, 6), cm, x + Math.cos(a) * rr, y + 1, z + Math.sin(a) * rr, { ink: 'none', cast: false, rot: [(r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6] }); }
      k.mesh(new T.IcosahedronGeometry(1.0 + r(), 0), cm, x, y + 0.6, z, { ink: 'none', cast: false, s: [1.4, 0.7, 1.2] }); } }
  // kelp strands (sway in update)
  const kelp = []; { const km = S({ color: '#4fae4a', roughness: 0.8, side: T.DoubleSide });
    for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 220, z = -30 - r() * 160, y = BED + (vnoise(x * 0.02, z * 0.02) - 0.5) * 8 + Math.sin(x * 0.08 + z * 0.03) * 0.6, H = 10 + r() * 14, g = new T.PlaneGeometry(1.0, H, 1, 10); g.translate(0, H / 2, 0);
      const m = new T.Mesh(g, km); m.position.set(x, y, z); m.rotation.y = r() * TAU; m.userData.p0 = g.attributes.position.array.slice(); m.userData.ph = r() * TAU; m.userData.H = H; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.castShadow = false; root.add(m); kelp.push(m); } }
  // schools of fish (instanced, pure functions of t): each school circles a centre; fish wobble round it
  const schools = [], DUMMY = new T.Object3D(), col = new T.Color();
  const SCH = [{ c: V(-8, -9, 6), R: 10, n: 30, w: 0.25, s: 0.8, cols: ['#ffd23a', '#ff9a2a', '#fff1a0'] }, { c: V(-30, 12, -60), R: 22, n: 60, w: 0.12, s: 0.7, cols: ['#ffd23a', '#ffb02a', '#fff1a0'] }, { c: V(26, -4, -40), R: 26, n: 70, w: -0.1, s: 0.9, cols: ['#e8f4ff', '#a8d8f8', '#cfe8ff'] },
    { c: V(-6, -14, -30), R: 16, n: 40, w: 0.16, s: 0.9, cols: ['#ff7a4a', '#ffb07a', '#ffe0c0'] }, { c: V(40, 10, 10), R: 18, n: 40, w: -0.14, s: 1.0, cols: ['#5ad8f0', '#3ab0e0', '#c8f8ff'] }, { c: V(-50, 2, -70), R: 30, n: 60, w: 0.08, s: 1.2, cols: ['#d8ecff', '#ffffff', '#a8c8e8'] }];
  for (const sc of SCH) { const m = new T.InstancedMesh(fishGeo(T), S({ color: '#ffffff', roughness: 0.35, metalness: 0.1 }), sc.n); m.frustumCulled = false; m.castShadow = false; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette';
    const fish = []; for (let i = 0; i < sc.n; i++) { fish.push({ a: r() * TAU, dr: (r() - 0.5) * 6, dy: (r() - 0.5) * 5, ph: r() * TAU, s: sc.s * (0.7 + r() * 0.6) }); col.set(sc.cols[i % sc.cols.length]); m.setColorAt(i, col); }
    root.add(m); schools.push({ ...sc, m, fish }); }
  // drifting plankton / marine snow (instanced quads)
  const NP = 500, pm = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.06), new T.MeshBasicMaterial({ color: '#e8ffff', transparent: true, opacity: 0.7, depthWrite: false, fog: true }), NP); pm.frustumCulled = false; hidden(pm); root.add(pm); skip.push(pm);
  const PL = []; for (let i = 0; i < NP; i++) PL.push([(r() - 0.5) * 60, (r() - 0.5) * 30, (r() - 0.5) * 60, r() * TAU]);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const inv = new T.Matrix4(), lc = new T.Vector3(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), P4 = new T.Vector3(), S4 = new T.Vector3(), E4 = new T.Euler();
  root.userData = { indoor: true, kind: 'ocean', light: JSON.parse(JSON.stringify(LIGHT_OCEAN)), sunDir: V(0.3, 1, 0.35).normalize(), lamps: [], skipTone: skip, fog: LIGHT_OCEAN.env.fog, noClouds: true, cam: null,
    marks: { c: V(0, 0, 0), bed: V(0, BED, 0), surf: V(0, SURF, 0) }, SURF, BED,
    update(t, s = {}) { const cam = root.userData.cam; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cam) lc.copy(cam.position).applyMatrix4(inv); else lc.set(0, 0, 60);
      BD.position.copy(lc);
      caus.offset.set(t * 0.02, t * 0.013); const sk = s.shafts ?? 1;
      shafts.forEach((g, i) => { g.visible = sk > 0; g.children.forEach(m => (m.material.opacity = 0.32 * sk)); g.scale.x = 1 + 0.25 * Math.sin(t * 0.7 + g.userData.ph); });
      for (const m of kelp) { const p = m.geometry.attributes.position, p0 = m.userData.p0; for (let i = 0; i < p.count; i++) { const y = p0[i * 3 + 1], u = y / m.userData.H; p.setX(i, p0[i * 3] + Math.sin(t * 0.9 + m.userData.ph + u * 2) * 1.2 * u * u); } p.needsUpdate = true; }
      const fk = s.fish ?? 1;
      for (const sc of schools) { sc.m.visible = fk > 0; if (!fk) continue; sc.fish.forEach((f, i) => { const a = f.a + t * sc.w, R = sc.R + f.dr + Math.sin(t * 0.5 + f.ph) * 1.5, x = sc.c.x + Math.cos(a) * R, z = sc.c.z + Math.sin(a) * R, y = sc.c.y + f.dy + Math.sin(t * 0.8 + f.ph) * 0.8;
          const dx = -Math.sin(a) * Math.sign(sc.w), dz = Math.cos(a) * Math.sign(sc.w), yaw = Math.atan2(-dz, dx); const d = Math.hypot(lc.x - x, lc.y - y, lc.z - z);
          P4.set(x, y, z); q4.setFromEuler(E4.set(0, yaw, Math.sin(t * 9 + f.ph) * 0.12)); S4.setScalar(d < 3 ? 1e-4 : f.s); m4.compose(P4, q4, S4); sc.m.setMatrixAt(i, m4); }); sc.m.instanceMatrix.needsUpdate = true; }
      for (let i = 0; i < NP; i++) { const [x0, y0, z0, ph] = PL[i], wrap = (v, c, L) => c + ((((v - c) % L) + L * 1.5) % L) - L / 2;
        const x = wrap(x0 + Math.sin(t * 0.3 + ph) * 0.6, lc.x, 60), y = wrap(y0 - t * 0.15, lc.y, 30), z = wrap(z0 + t * 0.1, lc.z, 60), d = Math.hypot(lc.x - x, lc.y - y, lc.z - z);
        P4.set(x, y, z); q4.setFromEuler(E4.set(0, Math.atan2(lc.x - x, lc.z - z), 0)); S4.setScalar(d < 1.2 ? 1e-4 : 1 + d * 0.04); m4.compose(P4, q4, S4); pm.setMatrixAt(i, m4); } pm.instanceMatrix.needsUpdate = true;
      for (const f of upd) f(t, s); } };
  root.userData.update(0, {});
  return root; }

// ================================================================ LOFTED HULLS =======================================
// a boat hull along x (bow +x), waterline y 0: half-beam b(u) (u -1 stern .. 1 bow), keel depth d, freeboard f; flat
// transom when o.transom. Returns a BufferGeometry (outside + a deck/inside cap when o.deck).
function hullGeo(T, L, B, d, f, o = {}) { const NX = o.nx ?? 40, NS = 8, P = [], I = [], U = [];
  const bAt = (u) => { const b = u > 0 ? Math.pow(Math.max(0, 1 - Math.pow(u, o.bowP ?? 2)), o.bowE ?? 0.55) : Math.pow(Math.max(0, 1 - Math.pow(-u, o.sternP ?? 4)), 0.5); return Math.max(o.transom && u < 0 ? (o.transom * Math.min(1, 1 + u * 0.02)) : 0.0, b) * B / 2; };
  const sheer = (u) => f + (o.sheer ?? 0.12) * f * u * u * (u > 0 ? 1.6 : 1);
  for (let i = 0; i <= NX; i++) { const u = -1 + 2 * i / NX, x = u * L / 2, b = bAt(u), top = sheer(u), kd = d * (1 - 0.25 * u * u);
    for (let j = 0; j <= NS; j++) { const a = j / NS; // 0 keel centre .. 1 gunwale
      const ang = a * Math.PI / 2, yy = -kd + (top + kd) * (o.vee ? a : 1 - Math.cos(ang)), zz = b * (o.vee ? Math.pow(a, 0.5) : Math.sin(ang)) * (o.flat ? Math.min(1, a * 3) : 1);
      P.push(x, yy, zz); U.push(u, a); } }
  const row = NS + 1, half = P.length / 3;
  for (let i = 0; i < half; i++) { P.push(P[i * 3], P[i * 3 + 1], -P[i * 3 + 2]); U.push(U[i * 2], U[i * 2 + 1]); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NS; j++) { const a = i * row + j, b = a + 1, c = a + row, e = c + 1; I.push(a, c, b, b, c, e); const a2 = a + half, b2 = b + half, c2 = c + half, e2 = e + half; I.push(a2, b2, c2, b2, e2, c2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  g.userData = { bAt, sheer, L }; return g; }
function deckGeo(T, hg, inset = 0.05, dy = -0.1) { const { bAt, sheer, L } = hg.userData, s = new T.Shape(), N = 40;
  for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; const p = [u * L / 2, Math.max(0, bAt(u) - inset)]; i ? s.lineTo(...p) : s.moveTo(...p); } for (let i = N; i >= 0; i--) { const u = -1 + 2 * i / N; s.lineTo(u * L / 2, -Math.max(0, bAt(u) - inset)); }
  const g = new T.ShapeGeometry(s); g.rotateX(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (L / 2); p.setY(i, sheer(clamp(u, -1, 1)) + dy); } g.computeVertexNormals(); return g; }
function hullPaint(T, top, boot, bottom, o = {}) { return canvasTex(T, 512, 256, (x, w, h) => { // u along (0 stern .. 1 bow), v: 0 keel .. 1 gunwale (canvas y flipped)
  const wl = o.wl ?? 0.45; x.fillStyle = top; x.fillRect(0, 0, w, h); x.fillStyle = bottom; x.fillRect(0, h * (1 - wl), w, h * wl); x.fillStyle = boot; x.fillRect(0, h * (1 - wl) - 8, w, 10);
  const r = K.rng(3); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; x.fillRect(r() * w, r() * h * (1 - wl), 4 + r() * 30, 2); }
  if (o.planks) { x.strokeStyle = 'rgba(40,24,14,.35)'; x.lineWidth = 2; for (let v = 0; v < h; v += h / o.planks) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); } }
  if (o.stripe) { x.fillStyle = o.stripe; x.fillRect(0, 6, w, 10); } }); }

// ================================================================ THE SEA SURFACE ====================================
const WAVES = [[0.2, 34, 1.15, 0.8, 0.0], [0.62, 19, 0.6, 0.85, 1.7], [-0.45, 11, 0.32, 0.9, 4.1], [1.2, 5.2, 0.12, 1, 2.2], [-1.0, 3.3, 0.07, 1, 5.0]]
  .map(([d, L, A, sp, ph]) => { const k = TAU / L, w = Math.sqrt(9.81 * k) * sp; return { kx: Math.sin(d) * k, kz: Math.cos(d) * k, w, A, L, ph }; });
const wshape = (s) => { const c = (1 + s) * 0.5; return 2 * Math.pow(c, 1.6) - 0.8; };
export function seaH(x, z, t, amp = 1, lod = 0) { let h = 0; for (const W of WAVES) { if (lod > W.L / 2.5) continue; const f = lod > W.L / 5 ? sstep(W.L / 2.5, W.L / 5, lod) : 1; h += W.A * f * wshape(Math.sin(W.kx * x + W.kz * z - W.w * t + W.ph)); } return h * amp; }
function crestK(x, z, t) { let s = 0, n = 0; for (let i = 0; i < 3; i++) { const W = WAVES[i], c = (1 + Math.sin(W.kx * x + W.kz * z - W.w * t + W.ph)) * 0.5; s += W.A * Math.pow(c, 5); n += W.A; } return s / n; }
function axisOff(near = 40, cell = 0.6, far = 1500) { const a = []; for (let x = -near; x <= near + 1e-3; x += cell) a.push(+x.toFixed(3)); let st = cell, x = near; const out = []; while (x < far) { st *= 1.14; x += st; out.push(x); } return [...out.slice().reverse().map(v => -v), ...a, ...out]; }
function seaMesh(T, o = {}) { const AX = axisOff(o.near ?? 40, o.cell ?? 0.6, o.far ?? 1500), n = AX.length, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  const nrm = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const gg = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.25})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = gg; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.8, rr, 0, 0, TAU); hx.fill(); } }, { strength: 2 }).normalMap;
  nrm.wrapS = nrm.wrapT = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0, normalMap: nrm, normalScale: new T.Vector2(0.5, 0.5), envMapIntensity: 0.7 });
  const mesh = new T.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false; mesh.userData.inkClass = 'occluder'; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.keep = true; mesh.name = 'sea';
  const CT = new T.Color(o.deep ?? '#0c3f9a'), CM = new T.Color(o.mid ?? '#1a84de'), CC = new T.Color(o.crest ?? '#46d0f0'), CF = new T.Color('#ffffff'), CH = new T.Color('#0a1e3c'), TQ = new T.Color('#1fd0d8'), TQ2 = new T.Color('#7ff0e8'), NT = new T.Color('#0a1a48'), c = new T.Color();
  let lastC = '';
  mesh.userData.update = (t, cx, cz, s = {}) => { const key = cx + ',' + cz, amp = s.amp ?? 1;
    if (key !== lastC) { lastC = key; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i; uv[q * 2] = (cx + AX[i]) / 7; uv[q * 2 + 1] = (cz + AX[j]) / 7; } g.attributes.uv.needsUpdate = true; }
    nrm.offset.set(t * 0.012, -t * 0.02); const hu = s.hull, tint = s.tint ?? 0, night = s.night ?? 0, foam = s.foam || [];
    const ch = hu ? Math.cos(-hu.yaw) : 1, shh = hu ? Math.sin(-hu.yaw) : 0;
    for (let j = 0; j < n; j++) { const z = cz + AX[j], dz = Math.abs((AX[Math.min(n - 1, j + 1)] - AX[Math.max(0, j - 1)]) / 2);
      for (let i = 0; i < n; i++) { const x = cx + AX[i], dx = Math.abs((AX[Math.min(n - 1, i + 1)] - AX[Math.max(0, i - 1)]) / 2), lod = Math.max(dx, dz), q = j * n + i;
        const y = seaH(x, z, t, amp, lod); pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z;
        const hn = clamp((y / Math.max(0.2, amp * 1.6) + 0.55) / 1.4); c.copy(CT).lerp(CM, sstep(0.05, 0.5, hn)).lerp(CC, sstep(0.5, 0.95, hn));
        if (tint) c.lerp(TQ, tint * 0.75).lerp(TQ2, tint * sstep(0.6, 1, hn) * 0.5);
        if (lod < 3 && amp > 0.2) { const ck = crestK(x, z, t), nz = vnoise(x * 0.45 + t * 0.35, z * 0.45 - t * 0.2), nz2 = vnoise(x * 1.3 - t * 0.5, z * 1.3 + 11);
          const fo = (sstep(0.5, 0.68, ck) * sstep(0.4, 0.68, nz * 0.7 + nz2 * 0.45) + sstep(0.72, 0.8, nz2) * 0.12 * sstep(0.25, 0.45, ck)) * Math.min(1, amp); c.lerp(CF, clamp(fo)); }
        if (hu) { const lx = (x - hu.x) * ch - (z - hu.z) * shh, lz = (x - hu.x) * shh + (z - hu.z) * ch, e = (lx / (hu.L / 2)) ** 2 + (lz / (hu.W / 2)) ** 2; if (e < 1.3) c.lerp(CH, (hu.k ?? 1) * 0.62 * sstep(1.3, 0.55, e)); }
        for (const f of foam) { const d = Math.hypot(x - f.x, z - f.z) / f.r; if (d < 1.6) { const ring = sstep(1.6, 1.0, d) * (0.6 + 0.4 * vnoise(Math.atan2(z - f.z, x - f.x) * 3 + t * 2, d * 4 - t * 3)); c.lerp(CF, clamp(ring * (f.k ?? 1))); } }
        if (night) c.lerp(NT, night * 0.7);
        col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; } }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); };
  return mesh; }
function gullsOf(T, root, r, n, cz = -40) { const gm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: T.DoubleSide }), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.5, 0.12, 0.1, 0, 0, 0.3, 0, 0, 0, -0.5, 0.12, 0.1, 0, 0, 0.3], 3)); wg.computeVertexNormals();
  const gulls = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(wg, gm); m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.castShadow = false; root.add(m); gulls.push({ m, cx: (r() - 0.5) * 80, cz: cz - r() * 60, R: 6 + r() * 10, y: 10 + r() * 10, w: 0.25 + r() * 0.2, ph: r() * TAU }); }
  return (t) => { for (const G of gulls) { const a = t * G.w + G.ph; G.m.position.set(G.cx + Math.cos(a) * G.R, G.y + Math.sin(t * 0.7 + G.ph) * 0.8, G.cz + Math.sin(a) * G.R); G.m.rotation.set(0, -a, 0); const fl = Math.sin(t * 6 + G.ph) * 0.5; G.m.scale.set(1.6, 1.6 + fl, 1.6); } }; }
function jungleTrees(T, k, M, root, pts) { const geo = new T.IcosahedronGeometry(1, 0), mats3 = [M.leaf, M.leafD, M.leafL]; const IM = mats3.map(m => { const im = new T.InstancedMesh(geo, m, pts.length); im.count = 0; im.castShadow = false; im.receiveShadow = true; im.userData.keep = im.userData.noCheck = im.userData.noFit = true; im.userData.inkClass = 'silhouette'; root.add(im); return im; });
  const m4 = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), Sc = new T.Vector3(); pts.forEach(([x, y, z, s], i) => { const im = IM[i % 3]; P.set(x, y + s * 0.6, z); q.setFromEuler(new T.Euler(0, i, 0)); Sc.set(s * 1.2, s, s * 1.1); m4.compose(P, q, Sc); im.setMatrixAt(im.count++, m4); }); }
export function surface(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'surface'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 71), skip = [], upd = [];
  const SEA = seaMesh(T, {}); root.add(SEA); skip.push(SEA);
  const FAR = new T.Mesh(new T.RingGeometry(1450, 6000, 64, 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1858b8', roughness: 0.4 })); FAR.position.y = -0.3; FAR.userData.keep = FAR.userData.noFit = FAR.userData.noCheck = true; FAR.userData.inkClass = 'occluder'; root.add(FAR); skip.push(FAR);
  // the green coast at -z: jungle hills, a beach, rocky headlands
  const coastZ = (x) => -780 + 90 * Math.sin(x * 0.0021 + 1) + 40 * Math.sin(x * 0.007);
  const landY = (x, z) => { const d = coastZ(x) - z; if (d < 0) return -6; return Math.min(4 + d * 0.05, 3) + Math.max(0, d - 40) * 0.25 * (0.6 + 0.8 * vnoise(x * 0.004, z * 0.004)) + 120 * sstep(150, 600, d) * vnoise(x * 0.003 + 5, z * 0.003); };
  { const nx = 160, nz = 50, x0 = -2600, x1 = 2600, z0 = -1500, z1 = -620, g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const P = g.attributes.position, cl = new Float32Array(P.count * 3), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = landY(x, z); P.setY(i, y); const d = coastZ(x) - z; cc.set(d < 18 ? '#f4dca0' : y > 140 ? '#5a9a4a' : (vnoise(x * 0.01, z * 0.01) > 0.5 ? '#3f9a3a' : '#2a7a3a')); cl.set([cc.r, cc.g, cc.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); const gn = g.toNonIndexed(); gn.computeVertexNormals(); const land = new T.Mesh(gn, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, emissive: '#5a88b8', emissiveIntensity: 0.12 }));
    land.userData.keep = land.userData.noCheck = land.userData.noFit = true; land.userData.inkClass = 'silhouette'; root.add(land);
    const pts = []; for (let i = 0; i < 900; i++) { const x = -1400 + r() * 2800, z = coastZ(x) - 24 - r() * 300, y = landY(x, z); pts.push([x, y, z, 7 + r() * 9]); } jungleTrees(T, k, M, root, pts); }
  // a palm island far to +x (tropical view)
  { const isl = N.island(THREE_(T), { seed: 4, size: [120, 70], hill: 18 }); isl.position.set(520, 0, 140); isl.rotation.y = 0.4; keepAll(isl); noChk(isl); root.add(isl); }
  const gullU = gullsOf(T, root, r, 8, -30);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'surface', skipTone: skip, fog: ['#c8dcf0', 260, 3400], cam: null, sea: SEA, seaH: (x, z, t, amp = 1) => seaH(x, z, t, amp),
    marks: { c: V(0, 0, 0), coast: V(0, 0, coastZ(0)), island: V(520, 0, 140) },
    update(t, s = {}) { const c = s.seaC || V(0, 0, 0), cx = Math.round(c.x / 0.6) * 0.6, cz = Math.round(c.z / 0.6) * 0.6, F = (v) => (typeof v === 'function' ? v(t) : v);
      SEA.userData.update(t, cx, cz, { amp: s.amp, tint: s.tint, night: F(s.night), hull: F(s.hull), foam: F(s.foam) || [] });
      FAR.material.color.set(s.night ? '#0e2458' : s.tint ? '#1aa8c8' : '#1858b8'); gullU(t); for (const f of upd) f(t, s); } };
  return root; }
const THREE_ = (T) => T;

// ================================================================ WARSHIP, WHALEBOAT, CANOE ===========================
export function warship(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'warship'; const k = makeKit(T, root), L = 120, B = 15;
  const hg = hullGeo(T, L, B, 6, 6.5, { nx: 60, bowP: 1.6, bowE: 0.75, sternP: 6, transom: 0.7, sheer: 0.25 });
  const hm = new T.Mesh(hg, S({ map: hullPaint(T, '#8e98a6', '#1a1a20', '#9a3a2e', { wl: 0.5 }), roughness: 0.6 })); hm.castShadow = true; hm.receiveShadow = true; hm.userData.inkClass = 'silhouette'; root.add(hm);
  const dk = new T.Mesh(deckGeo(T, hg, 0.15, -0.05), S({ color: '#5a6270', roughness: 0.8, side: T.DoubleSide })); dk.userData.inkClass = 'silhouette'; root.add(dk);
  const DY = 6.4, G = M.navyGrey, GD = M.navyGreyD;
  // superstructure: bridge block, funnels, masts with radar, turrets
  k.box(26, 4, 10, G, 4, DY + 2, 0, { r: 0.2 }); k.box(16, 3.5, 8.5, G, 7, DY + 5.7, 0, { r: 0.2 }); k.box(9, 3, 7, G, 11, DY + 8.9, 0, { r: 0.2 });
  for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) k.box(1.0, 0.6, 0.05, S({ color: '#1a2230', roughness: 0.2 }), 8 + i * 1.4, DY + 9.6, sd * 3.52, { r: 0, ink: 'none', cast: false });
  for (const fx of [-2, -9]) { k.cyl(1.9, 2.2, 8, GD, fx, DY + 7, 0, { seg: 16 }); k.cyl(2.0, 2.0, 0.5, M.black, fx, DY + 11.1, 0, { seg: 16 }); }
  const tripod = (x, h) => { for (const [dx, dz] of [[0, 0], [-2.2, 1.6], [-2.2, -1.6]]) { const m = k.cyl(0.25, 0.3, h, G, x + dx * 0.5, DY + 6 + h / 2, dz * 0.5, { seg: 8 }); m.rotation.set(dz * 0.06, 0, -dx * 0.05); } k.box(3, 0.3, 1.2, G, x, DY + 6 + h, 0, { r: 0.05 }); k.box(4.2, 1.4, 0.2, GD, x, DY + 7 + h, 0, { r: 0.05 }); };
  tripod(14, 12); tripod(-16, 8);
  const turret = (x, rot) => { const g = k.group(x, DY, 0, rot); k.cyl(3.4, 3.6, 0.6, GD, 0, 0.3, 0, { p: g, seg: 20 }); k.box(7, 3, 6, G, 0.5, 2, 0, { p: g, r: 0.6 }); for (const dz of [-1.5, 0, 1.5]) k.cyl(0.28, 0.32, 9, GD, 7.5, 2.2, dz, { p: g, rot: [0, 0, Math.PI / 2], seg: 10 }); };
  turret(38, 0); turret(28, 0); turret(-34, Math.PI);
  for (const sd of [-1, 1]) for (const x of [-22, -12, 22]) { const g = k.group(x, DY, sd * 5.2, 0); k.box(2.4, 1.6, 2, G, 0, 0.8, 0, { p: g, r: 0.2 }); k.cyl(0.12, 0.12, 3, GD, 1.6, 1.2, 0, { p: g, rot: [0, 0, Math.PI / 2 - 0.4], seg: 8 }); }
  for (const sd of [-1, 1]) { const g = k.group(-5, DY + 4.4, sd * 5.8, 0); k.box(7, 1.2, 1.8, M.white, 0, 0, 0, { p: g, r: 0.4 }); }   // ship's boats
  for (let x = -54; x < 56; x += 2.5) for (const sd of [-1, 1]) { const b = hg.userData.bAt(x / (L / 2)); if (b < 1) continue; k.cyl(0.04, 0.04, 1.0, M.steel, x, hg.userData.sheer(x / (L / 2)) + 0.4, sd * (b - 0.2), { seg: 5, cast: false }); }
  const flag = usFlag(T, { w: 3, h: 1.7 }); flag.position.set(-58.5, DY + 6, 0); root.add(flag); k.cyl(0.06, 0.06, 6, M.steel, -58.5, DY + 3, 0, { seg: 6 });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'warship', L, B, deckY: DY, flag, set(t) { flag.userData.update(t); } };
  return root; }
export function whaleboat(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'whaleboat'; const k = makeKit(T, root), L = 8, B = 2.2, V = (x, y, z) => new T.Vector3(x, y, z);
  const hg = hullGeo(T, L, B, 0.45, 0.75, { nx: 30, bowP: 2, bowE: 0.6, sternP: 2, sheer: 0.35 });
  const hm = new T.Mesh(hg, S({ map: hullPaint(T, o.color ?? '#9aa4b0', '#f4f4ee', '#c8483a', { wl: 0.4, stripe: '#f4f4ee' }), roughness: 0.55, side: T.DoubleSide })); hm.castShadow = true; hm.userData.inkClass = 'silhouette'; hm.userData.keep = true; root.add(hm);
  const fl = new T.Mesh(deckGeo(T, hg, 0.12, -0.55), S({ map: K.planks(T, { base: '#b98a58', n: 6 }).map, roughness: 0.8, side: T.DoubleSide })); fl.userData.keep = true; root.add(fl);
  // gunwale rail, thwarts, a small engine box aft
  const seats = []; for (const [x, w] of [[2.0, 1.5], [0.9, 1.8], [-0.2, 1.9], [-1.3, 1.8]]) { k.box(0.32, 0.06, w, M.wood, x, 0.32, 0, { r: 0.02 }); seats.push(V(x, 0.35, -0.42), V(x, 0.35, 0.42)); }
  k.box(1.0, 0.5, 0.8, M.navyGreyD, -2.6, 0.05, 0, { r: 0.08 });
  for (const sd of [-1, 1]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = -0.95 + 1.9 * i / 20; pts.push([u * L / 2, hg.userData.sheer(u) + 0.02, sd * (hg.userData.bAt(u) - 0.02)]); } k.tube(pts, 0.04, M.woodD, { segs: 40, radial: 6 }); }
  const oars = []; for (const [i, x] of [[0, 2.0], [1, 0.9], [2, -0.2], [3, -1.3]].map(([i, x]) => [i, x])) for (const sd of [-1, 1]) { const g = new T.Group(); g.position.set(x - 0.15, 0.8, sd * 1.0); g.userData.sd = sd; g.userData.i = i; g.userData.keep = true; root.add(g); const kk = makeKit(T, g);
    kk.cyl(0.03, 0.03, 3.4, M.wood, 0, 0, sd * 1.0, { rot: [Math.PI / 2, 0, 0], seg: 6 }); kk.box(0.05, 0.6, 0.18, M.wood, 0, 0, sd * 2.6, { r: 0.02, rot: [Math.PI / 2, 0, 0] }); oars.push(g); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'whaleboat', seats, stern: V(-3.0, 0.5, 0), litter: V(0.3, 0.12, 0), oars,
    row(t, rate = 3.4) { for (const g of oars) { const a = t * rate + g.userData.i * 0.0; g.rotation.set(0, Math.sin(a) * 0.45 * g.userData.sd, -0.25 + Math.cos(a) * 0.18 * g.userData.sd * g.userData.sd); } } };
  root.userData.row(0); return root; }
export function canoe(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'canoe'; const k = makeKit(T, root), L = 4.6, B = 0.6, V = (x, y, z) => new T.Vector3(x, y, z);
  const hg = hullGeo(T, L, B, 0.25, 0.3, { nx: 24, bowP: 2, bowE: 0.5, sternP: 2, sheer: 0.5 });
  const hm = new T.Mesh(hg, S({ map: hullPaint(T, '#a86a3a', '#f4e8c8', '#6a3a1e', { wl: 0.3, planks: 5 }), roughness: 0.7, side: T.DoubleSide })); hm.castShadow = true; hm.userData.keep = true; root.add(hm);
  for (const x of [0.9, -0.9]) k.cyl(0.035, 0.035, 2.6, M.woodD, x, 0.32, 1.2, { rot: [Math.PI / 2, 0, 0], seg: 6 });
  k.cyl(0.09, 0.07, 3.2, M.wood, 0, 0.05, 2.45, { rot: [0, 0, Math.PI / 2], seg: 8 });
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'canoe', seat: V(-0.6, 0.12, 0) }; return root; }

// ================================================================ PANEL TEXTURES =====================================
function dial(x, cx, cy, R, o = {}) { x.fillStyle = '#2a2e36'; x.beginPath(); x.arc(cx, cy, R * 1.12, 0, TAU); x.fill(); x.fillStyle = o.bezel || '#d8dce2'; x.beginPath(); x.arc(cx, cy, R * 1.06, 0, TAU); x.fill();
  x.fillStyle = o.face || '#fbf8ee'; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.strokeStyle = '#1a1a22'; x.lineWidth = Math.max(1.5, R * 0.04);
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78); x.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92); x.stroke(); }
  if (o.redZone) { x.strokeStyle = '#e02a2a'; x.lineWidth = R * 0.1; x.beginPath(); x.arc(cx, cy, R * 0.85, Math.PI * 1.9, Math.PI * 2.25); x.stroke(); }
  const a = Math.PI * 0.75 + (o.v ?? 0.4) * Math.PI * 1.5; x.strokeStyle = '#d42a2a'; x.lineWidth = R * 0.07; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); x.stroke(); x.fillStyle = '#1a1a22'; x.beginPath(); x.arc(cx, cy, R * 0.1, 0, TAU); x.fill(); }
function gaugePanel(T, o = {}) { return cache(T, 'gp' + (o.seed ?? 1) + (o.base || ''), () => K.paint(T, 1024, 512, (x, hx, w, h) => { const r = K.rng(o.seed ?? 1), base = o.base || '#7fa898'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, [sh(base, 0.92), sh(base, 1.08)], 0.06, 0.1, 30, 100);
  x.strokeStyle = 'rgba(20,30,30,.5)'; x.lineWidth = 4; hx.strokeStyle = '#404040'; hx.lineWidth = 6; for (const u of [w / 3, 2 * w / 3]) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.stroke(); }
  for (let pc = 0; pc < 3; pc++) { const ox = pc * w / 3; const n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const R = 34 + r() * 22, cx = ox + 40 + R + i * (w / 3 - 80 - R) / Math.max(1, n - 1) * (n > 1 ? 1 : 0) + (n === 1 ? w / 6 - 40 - R : 0), cy = 70 + R * 0.9; dial(x, Math.min(ox + w / 3 - R - 20, cx), cy, R, { v: r(), redZone: r() < 0.5 });
      hx.fillStyle = '#c0c0c0'; hx.beginPath(); hx.arc(Math.min(ox + w / 3 - R - 20, cx), cy, R * 1.12, 0, TAU); hx.fill(); }
    // label plates
    for (let i = 0; i < 3; i++) { x.fillStyle = '#1a1e24'; x.fillRect(ox + 30 + i * 100, 230, 80, 20); x.fillStyle = '#e8e4d8'; x.fillRect(ox + 36 + i * 100, 236, 68, 8); }
    // switches + lamps
    for (let i = 0; i < 6; i++) { const sx = ox + 30 + i * 52, sy = 300; x.fillStyle = '#2a2a30'; x.fillRect(sx, sy, 26, 40); x.fillStyle = '#d8d8d0'; x.fillRect(sx + 9, sy + (h01(i + pc * 7) < 0.5 ? 2 : 20), 8, 18); hx.fillStyle = '#e0e0e0'; hx.fillRect(sx, sy, 26, 40); }
    for (let i = 0; i < 5; i++) { const lx = ox + 46 + i * 62, ly = 400, cl = ['#ff3a2a', '#3ad85a', '#ffc82a', '#3ad85a', '#3aa8ff'][(i + pc) % 5]; x.fillStyle = '#1a1a1e'; x.beginPath(); x.arc(lx, ly, 18, 0, TAU); x.fill(); x.fillStyle = cl; x.beginPath(); x.arc(lx, ly, 13, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(lx - 4, ly - 4, 4, 0, TAU); x.fill(); }
    for (let i = 0; i < 8; i++) { x.fillStyle = '#e8e8e0'; x.beginPath(); x.arc(ox + 20 + i * 40, 20, 4, 0, TAU); x.fill(); x.beginPath(); x.arc(ox + 20 + i * 40, h - 20, 4, 0, TAU); x.fill(); } }
}, { strength: 1.2 })); }
// a light board: rows of red / green lamps (emissive map paired)
function lampBoard(T, o = {}) { return cache(T, 'lb' + (o.seed ?? 1), () => { const r = K.rng(o.seed ?? 1), cols = o.cols ?? 12, rows = o.rows ?? 6, st = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) st.push(r() < 0.6 ? '#2aff5a' : r() < 0.7 ? '#ff2a2a' : '#ffd02a');
  const draw = (glow) => canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = glow ? '#000000' : '#2a3a44'; x.fillRect(0, 0, w, h); if (!glow) { x.strokeStyle = '#506470'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); }
    st.forEach((c, q) => { const i = q % cols, j = Math.floor(q / cols), cx = 60 + i * (w - 120) / (cols - 1), cy = 60 + j * (h - 120) / (rows - 1); if (!glow) { x.fillStyle = '#101418'; x.beginPath(); x.arc(cx, cy, 24, 0, TAU); x.fill(); }
      x.fillStyle = c; x.beginPath(); x.arc(cx, cy, 17, 0, TAU); x.fill(); if (!glow) { x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(cx - 5, cy - 5, 5, 0, TAU); x.fill(); x.fillStyle = '#e8e4d0'; x.fillRect(cx - 18, cy + 28, 36, 6); } }); });
  return { map: draw(false), em: draw(true) }; }); }
function textTex(T, lines, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 512, (x, w, h) => { x.fillStyle = o.bg ?? '#f8f4e6'; x.fillRect(0, 0, w, h); if (o.border !== false) { x.strokeStyle = o.ink ?? INK; x.lineWidth = o.bw ?? 18; x.strokeRect(o.bw ?? 18, o.bw ?? 18, w - 2 * (o.bw ?? 18), h - 2 * (o.bw ?? 18)); }
  x.fillStyle = o.ink ?? INK; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = Array.isArray(lines) ? lines : [lines], fs = o.fs ?? (h * 0.6 / L.length); L.forEach((l, i) => { x.font = `800 ${fs}px Poppins, Arial`; x.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.1); }); }); }
function posterTex(T, kind) { return canvasTex(T, 384, 512, (x, w, h) => { if (kind === 0) { x.fillStyle = '#1f3f8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText('SILENCE', w / 2, 90); x.fillText('IS', w / 2, 150); x.fillStyle = '#ffd23a'; x.fillText('SAFETY', w / 2, 210); x.fillStyle = '#2a2a30'; x.beginPath(); x.ellipse(w / 2, 360, 140, 40, 0, 0, TAU); x.fill(); x.fillRect(w / 2 - 20, 290, 40, 40); }
  else if (kind === 1) { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8282a'; x.beginPath(); x.arc(w / 2, 200, 120, 0, TAU); x.fill(); x.fillStyle = '#17121c'; x.font = '800 48px Poppins'; x.textAlign = 'center'; x.fillText('KEEP IT', w / 2, 400); x.fillText('CLEAN', w / 2, 455); }
  else { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a7ad0'; x.fillRect(0, 0, w, 120); x.fillStyle = '#ffffff'; x.font = '800 50px Poppins'; x.textAlign = 'center'; x.fillText('MENU', w / 2, 80); x.fillStyle = '#17121c'; x.font = '700 30px Poppins'; ['STEAK', 'MASH', 'PEAS', 'APPLE PIE', 'COFFEE'].forEach((s, i) => x.fillText(s, w / 2, 190 + i * 60)); }
  x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); }); }
function valveWheel(T, k, p, x, y, z, R, mat, rot = [0, 0, 0]) { const g = k.group(x, y, z, 0, p); g.rotation.set(...rot); k.mesh(new T.TorusGeometry(R, R * 0.12, 8, 24), mat, 0, 0, 0, { p: g, ink: 'none' }); for (let i = 0; i < 4; i++) k.box(R * 2, R * 0.1, R * 0.1, mat, 0, 0, 0, { p: g, r: 0.005, rot: [0, 0, i * Math.PI / 4] }); k.cyl(R * 0.18, R * 0.18, R * 0.3, M_(T).steel, 0, 0, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); return g; }
const M_ = (T) => mats(T);
function pipeRun(T, k, pts, r, mat) { return k.tube(pts, r, mat, { segs: 24 + pts.length * 6, radial: 10, cast: false }); }
// a room shell open toward +z: floor, back wall, side walls, curved ceiling (hull frames)
function roomShell(T, k, M, W, D, H, o = {}) { const zb = -D + (o.front ?? 1.5), zf = o.zf ?? 7, Lz = zf - zb, zc = (zf + zb) / 2, wall = o.wall || M.panelC;
  const fl = k.box(W + 0.3, 0.1, Lz, o.floor || M.lino, 0, -0.05, zc, { r: 0, cls: 'silhouette' }); fl.material.map && fl.material.map.repeat.set(W / 3, Lz / 3);
  k.box(W + 0.4, H, 0.15, wall, 0, H / 2, zb, { r: 0, cls: 'silhouette' });
  for (const sd of [-1, 1]) k.box(0.15, H, Lz, wall, sd * (W / 2 + 0.07), H / 2, zc, { r: 0, cls: 'silhouette' });
  k.box(W + 0.4, 0.15, Lz, o.ceil || wall, 0, H + 0.07, zc, { r: 0, cls: 'silhouette' });
  // ribbed frames across the ceiling
  for (let x = -W / 2 + 0.6; x < W / 2; x += 1.2) { k.box(0.12, 0.16, Lz, M.pipeW, x, H - 0.05, zc, { r: 0.03, cast: false }); }
  return zb; }
function lampsRow(T, k, root, lamps, xs, y, z, col = '#fff2d8', i = 1.4) { for (const x of xs) { k.box(0.5, 0.08, 0.25, GL(T, '#fff8e8', 1.6), x, y, z, { r: 0.02, cast: false, ink: 'none' }); k.box(0.56, 0.06, 0.3, M_(T).steel, x, y + 0.05, z, { r: 0.01, cast: false }); const L = new T.PointLight(col, i, 9, 1.4); L.position.set(x, y - 0.3, z); L.userData.k = i; root.add(L); lamps.push(L); } }

// ================================================================ INTERIOR LIGHTS ====================================
export const LIGHT_SUB = { tone: { lit: [1.6, 1.42, 1.18], shade: [0.6, 0.5, 0.62], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.35 }, head: [1, 0.96, 0.9],
  env: { hemi: ['#ffe8cc', '#7a6a8a', 1.35], sun: ['#ffe6c0', 2.3], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#e8d4b8', 18, 90], exp: 1.0 } };
export const LIGHT_SICK = { tone: { lit: [1.6, 1.58, 1.5], shade: [0.62, 0.66, 0.8], lift: [0.03, 0.03, 0.036], term: 0.2, lambert: 0.26, sideK: 0.88, spec: 0.3 }, head: [1, 0.99, 0.97],
  env: { hemi: ['#f6fbff', '#a0aac0', 1.3], sun: ['#fff6e8', 2.4], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#eef2f6', 18, 90], exp: 1.0 } };
export const LIGHT_ENGINE = { tone: { lit: [1.4, 1.5, 1.55], shade: [0.42, 0.5, 0.7], lift: [0.02, 0.03, 0.05], term: 0.22, lambert: 0.3, sideK: 0.86, spec: 0.45 }, head: [0.96, 1.0, 1.0],
  env: { hemi: ['#d8f4ff', '#4a5a7a', 1.3], sun: ['#e8f8ff', 2.4], fill: 0.45, lamps: 1, envI: 0.35, fog: ['#b8d8e8', 18, 90], exp: 1.0 } };
const indoorUD = (T, root, LT, lamps, skip, marks, update, sunDir) => ({ indoor: true, light: JSON.parse(JSON.stringify(LT)), sunDir: sunDir || new T.Vector3(0.5, 0.85, 0.45).normalize(), lamps, skipTone: skip, fog: LT.env.fog, noClouds: true, marks, update, cam: null });

// ================================================================ CONTROL ROOM =======================================
export function control(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'control'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 81), skip = [], lamps = [], upd = [];
  const W = 9, D = 6, H = 2.75, zb = roomShell(T, k, M, W, D, H, { wall: M.panelC, floor: M.lino });
  // back wall: gauge panels with green paint, the ballast board (lamps) in the middle, helm consoles
  const gp = (x, y, z, w, h, seed, base, ry = 0) => { const t = gaugePanel(T, { seed, base }); const m = k.box(w, h, 0.12, S({ map: t.map, normalMap: t.normalMap, roughness: 0.5 }), x, y, z, { r: 0.02, rot: [0, ry, 0] }); return m; };
  gp(-3.3, 1.55, zb + 0.14, 2.2, 1.1, 1, '#7fa898'); gp(3.3, 1.55, zb + 0.14, 2.2, 1.1, 2, '#7fa898'); gp(-3.3, 0.55, zb + 0.2, 2.2, 0.8, 3, '#6c8cae');
  const LB = lampBoard(T, { seed: 4 }); const board = k.box(2.6, 1.3, 0.12, S({ map: LB.map, emissiveMap: LB.em, emissive: '#ffffff', emissiveIntensity: 1.3, roughness: 0.4 }), 0.2, 1.6, zb + 0.14, { r: 0.02, keep: true }); skip.push(board);
  const alarm = k.box(0.5, 0.22, 0.1, S({ color: '#ff2a1a', emissive: '#ff1a0a', emissiveIntensity: 0.2, roughness: 0.3 }), 0.2, 2.42, zb + 0.16, { r: 0.04, keep: true });
  { const lt = k.mesh(new T.PlaneGeometry(0.46, 0.14), new T.MeshBasicMaterial({ map: textTex(T, 'REACTOR', { bg: '#ffe0d8', w: 512, h: 160, bw: 8 }), transparent: true }), 0.2, 2.42, zb + 0.215, { ink: 'none', cast: false, keep: true }); lt.userData.noCheck = true; }
  // helm: two planesmen consoles with depth gauges and yokes (to the right)
  { const g = k.group(2.9, 0, zb + 0.75, 0); k.box(2.4, 1.0, 0.7, M.panelB, 0, 0.5, 0, { p: g, r: 0.04 }); k.box(2.4, 0.5, 0.4, M.panelB, 0, 1.15, -0.15, { p: g, r: 0.04, rot: [-0.4, 0, 0] });
    for (const dx of [-0.6, 0.6]) { const dt = canvasTex(T, 256, 256, (x) => { dial(x, 128, 128, 110, { v: 0.3 + dx * 0.2, redZone: true }); }); k.mesh(new T.CircleGeometry(0.2, 24), S({ map: dt, roughness: 0.3, emissive: '#fff8e0', emissiveMap: dt, emissiveIntensity: 0.35 }), dx, 1.2, 0.07, { p: g, ink: 'none', cast: false, rot: [-0.4, 0, 0] });
      const y = k.group(dx, 0.95, 0.45, 0, g); k.cyl(0.03, 0.03, 0.4, M.chrome, 0, 0, -0.2, { p: y, rot: [Math.PI / 2, 0, 0], seg: 8 }); k.box(0.42, 0.06, 0.06, M.black, 0, 0, 0.02, { p: y, r: 0.02 }); k.box(0.06, 0.18, 0.06, M.black, -0.2, 0.06, 0.02, { p: y, r: 0.02 }); k.box(0.06, 0.18, 0.06, M.black, 0.2, 0.06, 0.02, { p: y, r: 0.02 });
      const sg = k.group(dx, 0, 1.0, 0, g); k.cyl(0.04, 0.05, 0.5, M.steel, 0, 0.25, 0, { p: sg, seg: 8 }); k.box(0.45, 0.08, 0.42, M.red, 0, 0.52, 0, { p: sg, r: 0.04 }); k.box(0.45, 0.4, 0.07, M.red, 0, 0.76, -0.2, { p: sg, r: 0.03 }); } }
  // left: chart table with a chart, dividers, an intercom panel and the mic hook
  const chartTex = canvasTex(T, 1024, 640, (x, w, h) => { x.fillStyle = '#e8eef0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,120,160,.4)'; x.lineWidth = 2; for (let u = 0; u < w; u += 64) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 64) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
    x.fillStyle = '#f2dca8'; x.beginPath(); x.moveTo(0, 100); x.bezierCurveTo(200, 120, 260, 300, 180, 640); x.lineTo(0, 640); x.fill(); x.strokeStyle = '#8a6a3a'; x.lineWidth = 4; x.stroke();
    x.setLineDash([16, 12]); x.strokeStyle = '#d42a2a'; x.lineWidth = 7; x.beginPath(); x.moveTo(260, 140); x.bezierCurveTo(500, 200, 700, 500, 980, 560); x.stroke(); x.setLineDash([]); });
  { const g = k.group(-2.9, 0, zb + 1.0, 0); k.box(2.0, 0.95, 1.0, M.woodD, 0, 0.47, 0, { p: g, r: 0.04 }); k.box(2.1, 0.05, 1.1, M.wood, 0, 0.97, 0, { p: g, r: 0.02 }); k.box(1.8, 0.01, 0.9, S({ map: chartTex, roughness: 0.8 }), 0, 1.0, 0, { p: g, r: 0, ink: 'none', cast: false });
    k.box(0.5, 0.02, 0.06, M.brass, 0.4, 1.02, 0.1, { p: g, r: 0.005, rot: [0, 0.5, 0] }); k.box(0.3, 0.3, 0.04, M.black, -0.6, 1.02, -0.2, { p: g, r: 0.01, rot: [-Math.PI / 2, 0, 0.2] });
    const lamp = k.group(0.7, 0.97, -0.35, 0, g); k.cyl(0.08, 0.1, 0.04, M.black, 0, 0.02, 0, { p: lamp, seg: 12 }); k.cyl(0.015, 0.015, 0.4, M.black, 0, 0.22, 0, { p: lamp, seg: 6, rot: [0, 0, 0.3] }); k.cyl(0.04, 0.12, 0.14, M.green, -0.08, 0.42, 0, { p: lamp, seg: 12, rot: [0, 0, 1.0] }); }
  { const g = k.group(-4.35, 1.5, zb + 2.0, Math.PI / 2); k.box(0.6, 0.5, 0.12, M.panelB, 0, 0, 0, { p: g, r: 0.03 }); k.cyl(0.12, 0.12, 0.05, M.black, -0.12, 0.05, 0.07, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 }); for (let i = 0; i < 4; i++) k.box(0.05, 0.08, 0.04, M.yellow, 0.1 + (i % 2) * 0.1, 0.1 - Math.floor(i / 2) * 0.12, 0.07, { p: g, r: 0.01 }); }
  // periscope column at the centre (floor to ceiling), training handles, a stand
  const PER = V(-0.6, 0, -1.1);
  { const g = k.group(PER.x, 0, PER.z, 0); k.cyl(0.18, 0.18, H, M.steel, 0, H / 2, 0, { p: g, seg: 18 }); k.cyl(0.3, 0.3, 0.12, M.black, 0, H - 0.06, 0, { p: g, seg: 18 }); k.cyl(0.42, 0.42, 0.06, M.dplate, 0, 0.03, 0, { p: g, seg: 20 });
    k.box(0.5, 0.4, 0.45, M.black, 0, 1.55, 0.05, { p: g, r: 0.08 }); k.box(0.2, 0.14, 0.12, M.black, 0, 1.62, 0.32, { p: g, r: 0.04 }); k.cyl(0.05, 0.05, 0.04, S({ color: '#4ac0ff', emissive: '#2a90d0', emissiveIntensity: 0.6 }), 0, 1.62, 0.39, { p: g, rot: [Math.PI / 2, 0, 0], seg: 12 });
    for (const sd of [-1, 1]) { k.cyl(0.035, 0.035, 0.32, M.chrome, sd * 0.4, 1.48, 0.05, { p: g, rot: [0, 0, Math.PI / 2], seg: 8 }); k.cyl(0.05, 0.05, 0.16, M.black, sd * 0.6, 1.48, 0.05, { p: g, rot: [0, 0, Math.PI / 2], seg: 10 }); } }
  // overhead pipes and cable runs, valve wheels on the walls
  pipeRun(T, k, [[-W / 2, 2.4, zb + 0.3], [W / 2, 2.4, zb + 0.3]], 0.06, M.pipeR); pipeRun(T, k, [[-W / 2, 2.5, zb + 0.55], [W / 2, 2.5, zb + 0.55]], 0.05, M.pipeY); pipeRun(T, k, [[-W / 2, 2.3, zb + 0.75], [W / 2, 2.3, zb + 0.75]], 0.045, M.pipeB);
  pipeRun(T, k, [[-W / 2, 2.55, zb + 1.6], [W / 2, 2.55, zb + 1.6]], 0.07, M.pipeW); pipeRun(T, k, [[-W / 2, 2.5, -0.2], [W / 2, 2.5, -0.2]], 0.05, M.pipeG);
  for (let x = -4; x < 4.5; x += 1.6) k.box(0.3, 0.12, 0.1, M.black, x, 2.62, zb + 1.2, { r: 0.02, cast: false });
  for (const [x, y, c] of [[-1.9, 1.2, M.red], [1.4, 0.7, M.yellow], [-4.2, 0.9, M.red], [4.3, 1.2, M.red]]) valveWheel(T, k, root, x, y, zb + 0.25, 0.18, c);
  for (const sd of [-1, 1]) { gp(sd * 4.45, 1.4, zb + 2.6, 2.2, 1.1, 5 + sd, '#7fa898', -sd * Math.PI / 2); valveWheel(T, k, root, sd * 4.38, 0.8, zb + 3.8, 0.2, M.red, [0, sd * Math.PI / 2, 0]); }
  // red / blue panel glows (coloured light)
  for (const [x, y, z, c, i] of [[0.2, 1.6, zb + 0.9, '#ff6a4a', 0.9], [2.9, 1.3, zb + 1.3, '#4a9aff', 0.9], [-2.9, 1.8, zb + 1.4, '#ffd08a', 0.9]]) { const L = new T.PointLight(c, i, 5, 1.6); L.position.set(x, y, z); L.userData.k = i; root.add(L); lamps.push(L); }
  lampsRow(T, k, root, lamps, [-3, 0, 3], 2.6, zb + 2.2);
  const alarmL = new T.PointLight('#ff2a1a', 0, 7, 1.4); alarmL.position.set(0.2, 2.2, zb + 0.9); alarmL.userData.k = 0; root.add(alarmL);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { peri: PER.clone(), chart: V(-2.9, 1.0, zb + 1.0), helm: V(2.9, 0, zb + 1.75), captain: V(-1.7, 0, zb + 1.9), qm: V(-3.9, 0, zb + 1.9), mic: V(-4.25, 1.5, zb + 2.0), board: V(0.2, 1.6, zb + 0.14), a: V(1.2, 0, zb + 2.4), b: V(-0.2, 0, zb + 2.8), c: V(2.8, 0, zb + 2.6), zb };
  root.userData = indoorUD(T, root, LIGHT_SUB, lamps, skip, marks, (t, s = {}) => { const a = typeof s.alarm === 'function' ? s.alarm(t) : (s.alarm ?? 0), bl = a > 0 ? (Math.sin(t * 12) > 0 ? 1 : 0.15) * a : 0;
    alarm.material.emissiveIntensity = 0.2 + 3 * bl; alarmL.intensity = 4 * bl; for (const f of upd) f(t, s); });
  root.userData.kind = 'control'; return root; }

// ================================================================ MESS ===============================================
export function mess(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'mess'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 83), skip = [], lamps = [];
  const W = 9, D = 6.5, H = 2.7, zb = roomShell(T, k, M, W, D, H, { wall: S({ color: '#f2e8d4', roughness: 0.6 }), floor: M.lino });
  // wood panelling dado + a blue stripe
  k.box(W, 1.0, 0.06, M.wood, 0, 0.5, zb + 0.1, { r: 0.01, uv: 1 }); k.box(W, 0.08, 0.08, M.pipeB, 0, 1.05, zb + 0.12, { r: 0.02 });
  for (const sd of [-1, 1]) k.box(0.06, 1.0, D, M.wood, sd * (W / 2 - 0.02), 0.5, -D / 2 + 1.5, { r: 0.01 });
  // two tables along x with benches: A at z -2.6 (people behind face +z), B at z -0.4
  const tables = [], seatsA = [], seatsB = [];
  for (const [tz, list] of [[zb + 1.7, seatsA]]) { const g = k.group(0, 0, tz, 0); g.userData.keep = true; k.box(4.6, 0.06, 0.9, S({ color: '#c84a3a', roughness: 0.4 }), 0, 0.76, 0, { p: g, r: 0.02 }); k.box(4.7, 0.04, 0.95, M.steel, 0, 0.72, 0, { p: g, r: 0.01 });
    for (const sx of [-2.1, 2.1]) k.box(0.08, 0.72, 0.6, M.steel, sx, 0.36, 0, { p: g, r: 0.01 });
    for (const sz of [-0.75, 0.75]) { k.box(4.4, 0.08, 0.38, S({ color: '#2f5aa8', roughness: 0.6 }), 0, 0.45, sz, { p: g, r: 0.03 }); k.box(4.4, 0.4, 0.06, M.steel, 0, 0.22, sz, { p: g, r: 0.01 }); }
    // trays, mugs, coffee pot, ketchup
    for (let i = 0; i < 6; i++) { const x = -1.75 + i * 0.7; for (const sz of [-0.25, 0.25]) { if (r() < 0.2) continue; k.box(0.36, 0.025, 0.28, M.steel, x, 0.8, sz, { p: g, r: 0.01 }); k.sph(0.06, S({ color: ['#f4e8c8', '#7a4a2a', '#5ab04a'][i % 3] }), x - 0.08, 0.83, sz, { p: g, s: [1, 0.5, 1] }); k.cyl(0.04, 0.035, 0.09, M.white, x + 0.12, 0.84, sz + 0.06, { p: g, seg: 10 }); } }
    k.cyl(0.03, 0.03, 0.14, M.red, 0.3, 0.86, 0, { p: g, seg: 8 }); k.cyl(0.03, 0.03, 0.12, M.yellow, 0.4, 0.86, 0.02, { p: g, seg: 8 });
    for (let i = 0; i < 6; i++) list.push(V(-1.9 + i * 0.76, 0, tz - 0.75)); tables.push(V(0, 0.79, tz)); noChk(g); }
  // coffee urn on a counter at the back right, a menu board, posters, a speaker box, a clock
  { const g = k.group(3.4, 0, zb + 0.4, 0); k.box(1.8, 0.95, 0.6, M.steel, 0, 0.47, 0, { p: g, r: 0.03 }); k.cyl(0.2, 0.2, 0.6, M.chrome, -0.4, 1.25, 0, { p: g, seg: 16 }); k.sph(0.2, M.chrome, -0.4, 1.55, 0, { p: g, s: [1, 0.5, 1] }); k.box(0.06, 0.06, 0.1, M.black, -0.4, 1.05, 0.22, { p: g, r: 0.01 });
    for (let i = 0; i < 5; i++) k.cyl(0.04, 0.035, 0.09, M.white, 0.1 + i * 0.12, 1.0, 0.05, { p: g, seg: 10 }); }
  for (const [x, kd] of [[-3.4, 2], [-1.2, 0], [1.2, 1]]) k.box(0.72, 0.96, 0.03, S({ map: posterTex(T, kd), roughness: 0.7 }), x, 1.7, zb + 0.1, { r: 0, ink: 'box' });
  { const g = k.group(0.1, 2.25, zb + 0.15, 0); k.box(0.5, 0.36, 0.2, M.woodD, 0, 0, 0, { p: g, r: 0.03 }); k.box(0.42, 0.28, 0.02, S({ map: canvasTex(T, 256, 192, (x, w, h) => { x.fillStyle = '#2a2420'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8a878'; for (let i = 0; i < 9; i++) x.fillRect(16, 16 + i * 18, w - 32, 8); }), roughness: 0.8 }), 0, 0, 0.1, { p: g, r: 0, ink: 'none' }); }
  { const ct = canvasTex(T, 256, 256, (x) => { dial(x, 128, 128, 110, { v: 0.62, face: '#ffffff' }); }); k.cyl(0.18, 0.18, 0.05, S({ map: ct, roughness: 0.4 }), 2.0, 2.1, zb + 0.1, { rot: [Math.PI / 2, 0, 0], seg: 24 }); }
  pipeRun(T, k, [[-W / 2, 2.45, zb + 0.4], [W / 2, 2.45, zb + 0.4]], 0.06, M.pipeW); pipeRun(T, k, [[-W / 2, 2.35, zb + 0.6], [W / 2, 2.35, zb + 0.6]], 0.045, M.pipeR); pipeRun(T, k, [[-W / 2, 2.5, zb + 2.5], [W / 2, 2.5, zb + 2.5]], 0.05, M.pipeY);
  lampsRow(T, k, root, lamps, [-2.6, 0, 2.6], 2.58, zb + 2.6, '#fff0d0', 1.6);
  for (const [x, c] of [[-3.8, '#ffb070'], [3.8, '#ff9a70']]) { const L = new T.PointLight(c, 0.8, 6, 1.6); L.position.set(x, 1.8, zb + 1.2); L.userData.k = 0.8; root.add(L); lamps.push(L); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { tableA: tables[0], seatsA, stand: [V(-3.6, 0, zb + 2.6), V(3.6, 0, zb + 2.6), V(-3.2, 0, zb + 4.6), V(3.2, 0, zb + 4.6)], speaker: V(0.1, 2.25, zb + 0.25), zb };
  root.userData = indoorUD(T, root, LIGHT_SUB, lamps, skip, marks, () => {}); root.userData.kind = 'mess'; return root; }

// ================================================================ SICKBAY ============================================
export function sickbay(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'sickbay'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const W = 7, D = 5, H = 2.7, zb = roomShell(T, k, M, W, D, H, { wall: S({ color: '#e8f2ee', roughness: 0.6 }), floor: M.lino });
  k.box(W, 0.9, 0.05, S({ color: '#6ab8a8', roughness: 0.6 }), 0, 0.45, zb + 0.1, { r: 0 });
  // bunks three high along x at the back: steel frames, mattresses, blankets, pillows, curtains
  const bunks = []; const BX = -0.6, BL = 2.1, BG = k.group(0, 0, 0, 0); BG.userData.keep = true;
  for (const [i, y] of [[0, 0.35], [1, 1.05], [2, 1.75]]) { k.box(BL, 0.06, 0.85, M.steel, BX, y - 0.07, zb + 0.6, { r: 0.01, p: BG }); k.box(BL - 0.1, 0.14, 0.78, M.mattress, BX, y + 0.03, zb + 0.6, { r: 0.05, p: BG });
    k.box(BL * 0.62, 0.05, 0.8, M.blanket, BX + 0.35, y + 0.12, zb + 0.6, { r: 0.03, p: BG }); k.box(0.45, 0.12, 0.6, M.sheet, BX - BL / 2 + 0.32, y + 0.16, zb + 0.6, { r: 0.05, p: BG });
    k.box(BL, 0.12, 0.04, M.steel, BX, y + 0.05, zb + 1.02, { r: 0.01, p: BG }); bunks.push(V(BX, y + 0.1, zb + 0.6)); }
  for (const sx of [BX - BL / 2 - 0.03, BX + BL / 2 + 0.03]) for (const sz of [zb + 0.2, zb + 1.02]) k.box(0.05, 2.1, 0.05, M.steel, sx, 1.05, sz, { r: 0.01, p: BG });
  k.box(0.04, 0.04, BL + 0.2, M.steel, BX, 2.2, zb + 1.1, { r: 0.01, rot: [0, Math.PI / 2, 0], p: BG });
  for (let i = 0; i < 4; i++) k.box(0.18, 1.9, 0.03, S({ color: '#4a9ac8', roughness: 0.8 }), BX + BL / 2 - 0.08 + (i % 2) * 0.02, 1.15, zb + 1.12 + i * 0.01, { r: 0.01, p: BG });
  noChk(BG);
  // medicine cabinet with a red cross, bottles; a little desk and lamp; an exam light
  { const g = k.group(2.2, 1.3, zb + 0.2, 0); k.box(1.2, 1.1, 0.35, M.white, 0, 0, 0, { p: g, r: 0.03 }); k.box(1.1, 1.0, 0.02, S({ color: '#bfe4f0', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.5 }), 0, 0, 0.18, { p: g, r: 0 });
    for (let i = 0; i < 8; i++) k.cyl(0.05, 0.05, 0.16, S({ color: ['#c8402e', '#3a7ad0', '#f0b42a', '#5ab04a'][i % 4] }), -0.4 + (i % 4) * 0.25, 0.2 - Math.floor(i / 4) * 0.4, 0.05, { p: g, seg: 8 });
    k.box(0.3, 0.09, 0.02, M.red, 0, 0.72, 0.18, { p: g, r: 0 }); k.box(0.09, 0.3, 0.02, M.red, 0, 0.72, 0.18, { p: g, r: 0 }); }
  { const g = k.group(2.2, 0, zb + 0.7, 0); k.box(1.4, 0.75, 0.7, M.wood, 0, 0.37, 0, { p: g, r: 0.03 }); k.box(0.3, 0.04, 0.24, M.white, -0.3, 0.77, 0, { p: g, r: 0.01 }); k.cyl(0.06, 0.05, 0.16, S({ color: '#f4f4ee' }), 0.4, 0.83, 0, { p: g, seg: 10 }); }
  { const ct = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d42a2a'; x.fillRect(20, 50, 60, 20); x.fillRect(40, 30, 20, 60); x.fillStyle = '#17121c'; x.font = '800 70px Poppins'; x.fillText('SICKBAY', 110, 105); x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
    k.box(1.1, 0.34, 0.03, S({ map: ct, roughness: 0.6 }), 2.2, 2.25, zb + 0.1, { r: 0 }); }
  pipeRun(T, k, [[-W / 2, 2.45, zb + 0.35], [W / 2, 2.45, zb + 0.35]], 0.05, M.pipeW); pipeRun(T, k, [[-W / 2, 2.35, zb + 0.55], [W / 2, 2.35, zb + 0.55]], 0.04, M.pipeG);
  lampsRow(T, k, root, lamps, [-1.4, 1.6], 2.6, zb + 1.8, '#fffaf0', 1.6);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { bunk: bunks, medic: V(0.9, 0, zb + 1.7), you: V(-2.4, 0, zb + 1.9), zb };
  root.userData = indoorUD(T, root, LIGHT_SICK, lamps, skip, marks, () => {}); root.userData.kind = 'sickbay'; return root; }

// ================================================================ ENGINE / REACTOR ROOM ==============================
export function engine(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'engine'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [], upd = [];
  const W = 10, D = 7, H = 3.4, zb = roomShell(T, k, M, W, D, H, { wall: M.navyGrey, floor: M.dplate });
  // the reactor: a big rounded vessel behind a thick round window, glowing cyan, yellow-black hazard ring
  const RX = -1.6, RZ = zb + 1.3;
  const glowM = S({ color: '#5af0ff', emissive: '#3ad8ff', emissiveIntensity: 1.6, roughness: 0.2 });
  { const g = k.group(RX, 0, RZ, 0); k.cyl(1.35, 1.45, 2.6, S({ color: '#e8b43a', roughness: 0.45, metalness: 0.3 }), 0, 1.3, 0, { p: g, seg: 28 }); k.sph(1.35, S({ color: '#e8b43a', roughness: 0.45, metalness: 0.3 }), 0, 2.6, 0, { p: g, s: [1, 0.45, 1], seg: 28 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.box(0.18, 0.18, 0.06, i % 2 ? M.black : M.yellow, Math.sin(a) * 1.46, 0.35, Math.cos(a) * 1.46, { p: g, r: 0, rot: [0, a, 0] }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.cyl(0.07, 0.07, 0.1, M.steel, Math.sin(a) * 1.38, 2.2, Math.cos(a) * 1.38, { p: g, rot: [Math.PI / 2, 0, -a], seg: 8 }); }
    k.cyl(0.8, 0.8, 0.12, M.steel, 0, 1.5, 1.38, { p: g, rot: [Math.PI / 2, 0, 0], seg: 28 }); const win = k.cyl(0.62, 0.62, 0.05, glowM, 0, 1.5, 1.45, { p: g, rot: [Math.PI / 2, 0, 0], seg: 28, keep: true }); skip.push(win);
    for (let i = 0; i < 4; i++) k.box(0.08, 1.0, 0.04, S({ color: '#2a5a7a', roughness: 0.3 }), -0.36 + i * 0.24, 1.5, 1.49, { p: g, r: 0 });
    // control rods on top
    for (let i = 0; i < 5; i++) k.cyl(0.07, 0.07, 0.9, M.chrome, -0.6 + i * 0.3, 3.0, 0, { p: g, seg: 8 }); }
  const RL = new T.PointLight('#4ae0ff', 2.0, 7, 1.3); RL.position.set(RX, 1.5, RZ + 2.2); RL.userData.k = 2.0; root.add(RL); lamps.push(RL);
  // thick pipes from the reactor to a turbine on the right, valve wheels, gauges
  pipeRun(T, k, [[RX + 1.3, 2.0, RZ], [RX + 2.6, 2.4, RZ], [3.4, 2.4, RZ + 0.2]], 0.22, M.pipeR); pipeRun(T, k, [[RX + 1.3, 0.9, RZ], [RX + 2.8, 0.7, RZ + 0.3], [3.4, 0.7, RZ + 0.3]], 0.18, M.pipeB);
  pipeRun(T, k, [[RX - 1.2, 2.5, RZ - 0.4], [-W / 2, 2.8, RZ - 0.4]], 0.16, M.pipeW);
  { const g = k.group(3.6, 0, zb + 1.2, 0); k.cyl(0.8, 0.8, 2.4, M.pipeG, 0, 0.95, 0, { p: g, rot: [0, 0, Math.PI / 2], seg: 24 }); k.box(2.8, 0.3, 1.4, M.navyGreyD, 0, 0.15, 0, { p: g, r: 0.04 }); for (let i = 0; i < 6; i++) k.cyl(0.84, 0.84, 0.06, M.steel, -1.0 + i * 0.4, 0.95, 0, { p: g, rot: [0, 0, Math.PI / 2], seg: 24 }); }
  const gp = (x, y, z, w, h, seed, base, ry = 0) => { const t = gaugePanel(T, { seed, base }); return k.box(w, h, 0.12, S({ map: t.map, normalMap: t.normalMap, roughness: 0.5 }), x, y, z, { r: 0.02, rot: [0, ry, 0] }); };
  gp(3.2, 1.6, zb + 0.14, 1.6, 1.0, 11, '#6c8cae'); gp(-4.3, 1.6, zb + 0.14, 1.2, 1.0, 12, '#7fa898');
  for (const [x, y, c] of [[2.2, 0.6, M.yellow], [-3.6, 0.8, M.red], [4.3, 0.9, M.red]]) valveWheel(T, k, root, x, y, zb + 0.25, 0.22, c);
  // the DEPTH FINDER on the right wall (round green scope screen + label); update draws it alive / dead
  const DF = V(1.15, 1.45, zb + 0.32);
  const dfC = document.createElement('canvas'); dfC.width = dfC.height = 256; const dfX = dfC.getContext('2d'), dfT = new T.CanvasTexture(dfC); dfT.colorSpace = T.SRGBColorSpace;
  const dfM = new T.MeshStandardMaterial({ map: dfT, emissiveMap: dfT, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: 0.2 });
  { const g = k.group(DF.x, DF.y, DF.z, 0); k.box(0.95, 1.05, 0.3, M.panelB, 0, 0, -0.12, { p: g, r: 0.05 }); k.cyl(0.36, 0.36, 0.06, M.black, 0, 0.08, 0.04, { p: g, rot: [Math.PI / 2, 0, 0], seg: 28 });
    const scr = k.mesh(new T.CircleGeometry(0.31, 32), dfM, 0, 0.08, 0.075, { p: g, ink: 'none', cast: false, keep: true }); scr.userData.noCheck = true; skip.push(scr);
    const lb = k.mesh(new T.PlaneGeometry(0.8, 0.2), new T.MeshBasicMaterial({ map: textTex(T, 'DEPTH FINDER', { bg: '#f8f4e6', w: 768, h: 192, bw: 8 }) }), 0, -0.4, 0.04, { p: g, ink: 'none', cast: false, keep: true }); lb.userData.noCheck = true;
    for (let i = 0; i < 3; i++) k.cyl(0.04, 0.04, 0.04, M.black, -0.3 + i * 0.3, -0.24, 0.05, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); }
  // dead: 0 alive .. 1 dead; the screen fades out over ~0.25 s so the death never reads as a one-frame blink
  const drawDF = (t, dead) => { const x = dfX, w = 256, k = +dead; x.globalAlpha = 1; x.fillStyle = '#0c0e10'; x.fillRect(0, 0, w, w);
    if (k < 1) { x.globalAlpha = 1 - k; x.fillStyle = '#0a3a20'; x.fillRect(0, 0, w, w); x.strokeStyle = 'rgba(80,255,140,.35)'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(128, 128, i * 38, 0, TAU); x.stroke(); }
      x.strokeStyle = '#7aff9a'; x.lineWidth = 5; x.beginPath(); for (let u = 0; u <= 1; u += 0.02) { const px = 20 + u * 216, py = 170 + 20 * Math.sin(u * 9 + t * 2) * Math.sin(u * 3); u ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      const a = t * 3; x.strokeStyle = 'rgba(160,255,190,.9)'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); x.stroke();
      x.fillStyle = '#c8ffd8'; x.font = '800 40px Poppins, Arial'; x.textAlign = 'center'; x.fillText(String(400 + Math.round(30 * Math.sin(t))), 128, 80); }
    x.globalAlpha = k; x.strokeStyle = 'rgba(120,120,120,.4)'; x.lineWidth = 3; x.beginPath(); x.moveTo(60, 60); x.lineTo(196, 196); x.stroke(); x.globalAlpha = 1;
    dfT.needsUpdate = true; dfM.emissiveIntensity = 1.1 + (0.05 - 1.1) * k; };
  // the rotating red alarm beacon high on the back wall, with its red wash light
  const BC = V(1.15, 2.75, zb + 0.35); const beacon = k.group(BC.x, BC.y, BC.z, 0); beacon.userData.keep = true; { const kb = makeKit(T, beacon); kb.cyl(0.16, 0.18, 0.08, M.black, 0, -0.16, 0, { seg: 16 }); const dome = kb.cyl(0.14, 0.15, 0.24, S({ color: '#ff3a2a', emissive: '#ff1a0a', emissiveIntensity: 0.3, roughness: 0.2, transparent: true, opacity: 0.92 }), 0, 0, 0, { seg: 16 }); beacon.userData.dome = dome; }
  const beamM = new T.MeshBasicMaterial({ map: rayTex(T), color: '#ff3020', transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }); const beam = new T.Mesh(new T.PlaneGeometry(0.5, 3.5), beamM); beam.geometry.rotateZ(Math.PI / 2); beam.geometry.translate(1.75, 0, 0); hidden(beam); beacon.add(beam); skip.push(beam);
  const alarmL = new T.PointLight('#ff2010', 0, 9, 1.2); alarmL.position.set(BC.x, BC.y - 0.4, BC.z + 1.2); root.add(alarmL);
  pipeRun(T, k, [[-W / 2, 3.1, zb + 2.6], [W / 2, 3.1, zb + 2.6]], 0.08, M.pipeY); pipeRun(T, k, [[-W / 2, 3.0, zb + 3.0], [W / 2, 3.0, zb + 3.0]], 0.06, M.pipeW);
  // hazard stripes on the floor round the reactor, a railing
  for (let i = 0; i < 12; i++) k.box(0.3, 0.012, 0.12, i % 2 ? M.black : M.yellow, RX - 1.8 + i * 0.32, 0.006, RZ + 1.9, { r: 0, ink: 'none', cast: false });
  lampsRow(T, k, root, lamps, [-3, 0.5, 3.5], 3.3, zb + 3.6, '#eaf8ff', 1.5);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { reactor: V(RX, 1.5, RZ + 1.45), beacon: BC.clone(), depth: V(DF.x, DF.y + 0.08, DF.z + 0.075), a: V(0.4, 0, zb + 2.9), b: V(2.6, 0, zb + 3.4), zb };
  root.userData = indoorUD(T, root, LIGHT_ENGINE, lamps, skip, marks, (t, s = {}) => { const a = typeof s.alarm === 'function' ? s.alarm(t) : (s.alarm ?? 0);
    beacon.rotation.y = t * 7; beam.visible = a > 0.01; beamM.opacity = 0.75 * a; beacon.userData.dome.material.emissiveIntensity = 0.3 + 2.5 * a; alarmL.intensity = a * (5 + 2.5 * Math.sin(t * 7 * 2));
    const gk = s.glow ?? 1; glowM.emissiveIntensity = 1.6 * gk * (0.92 + 0.08 * Math.sin(t * 5)); RL.userData.k = 2.0 * gk;
    const dd = s.depthDead ?? -1; drawDF(t, dd >= 0 ? Math.max(0, Math.min(1, (t - dd) / 0.25)) : 0); for (const f of upd) f(t, s); });
  root.userData.kind = 'engine'; return root; }

// ================================================================ HARBOUR ============================================
export const PIER_Y = 2.0, SUB_Y = -3.0, SUB_Z = -6.6;
export function sign(T, text, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'sign'; const k = makeKit(T, g), w = o.w ?? 3.2, h = o.h ?? 1.0, post = o.post ?? 1.4;
  k.box(w, h, 0.08, S({ map: textTex(T, text, { bg: o.bg ?? '#ffffff', ink: o.ink ?? '#1f3f8a', w: 1024, h: Math.round(1024 * h / w), fs: o.fs, bw: 22 }), roughness: 0.6 }), 0, post + h / 2, 0, { r: 0.02 });
  for (const sx of [-w / 2 + 0.2, w / 2 - 0.2]) k.box(0.1, post + h * 0.9, 0.1, M.woodD, sx, (post + h * 0.9) / 2, -0.07, { r: 0.01 });
  mergeStatic(T, g); return g; }
export function crate(T, o = {}) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g), s = o.s ?? 0.8, pl = K.planks(T, { base: o.color ?? '#b98a58', n: 4 }), wm = S({ map: pl.map, normalMap: pl.normalMap, roughness: 0.8 });
  k.box(s, s * (o.h ?? 0.8), s, wm, 0, s * (o.h ?? 0.8) / 2, 0, { r: 0.02 }); for (const y of [0.08, (o.h ?? 0.8) - 0.08]) k.box(s + 0.02, 0.06, s + 0.02, M.woodD, 0, s * y, 0, { r: 0.01 });
  if (o.stencil) k.box(s * 0.7, s * 0.3, 0.01, new T.MeshStandardMaterial({ map: textTex(T, o.stencil, { bg: '#b98a58', ink: '#2a2420', border: false, w: 512, h: 220 }), roughness: 0.8 }), 0, s * (o.h ?? 0.8) / 2, s / 2 + 0.006, { r: 0, ink: 'none' });
  mergeStatic(T, g); return g; }
export function harbour(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'harbour'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 91), skip = [], upd = [];
  const SEA = seaMesh(T, { near: 30, cell: 0.75, far: 900, deep: '#1a5a8a', mid: '#2a8ab8', crest: '#5ac8d8' }); root.add(SEA); skip.push(SEA);
  // the pier: concrete deck from z 0 to +16, x -60 .. 40, timber fenders on its face, piles below
  k.box(100, 3.2, 16, M.conc, -10, PIER_Y - 1.6, 8, { r: 0.04, uv: 2 });
  k.box(100, 0.2, 0.25, S({ color: '#e8c03a', roughness: 0.6 }), -10, PIER_Y + 0.02, 0.35, { r: 0.02, cast: false });
  for (let x = -58; x < 40; x += 2.2) { k.box(0.3, 2.6, 0.3, M.woodD, x, PIER_Y - 1.5, -0.12, { r: 0.03 }); }
  k.box(100, 0.3, 0.3, M.woodD, -10, PIER_Y - 0.25, -0.15, { r: 0.03 });
  for (let x = -56; x < 40; x += 8) { k.cyl(0.22, 0.26, 0.5, M.black, x, PIER_Y + 0.25, 0.9, { seg: 12 }); k.cyl(0.32, 0.32, 0.08, M.black, x, PIER_Y + 0.52, 0.9, { seg: 12 }); }
  // mooring lines from the bollards to the sub's cleats
  for (const [bx, sx] of [[-32, -22], [-8, -12], [24, 30]]) k.tube([[bx, PIER_Y + 0.4, 0.9], [(bx + sx) / 2, PIER_Y - 0.5, -2.4], [sx, SUB_Y + DECK_Y + 0.1, SUB_Z + 1.4]], 0.04, M.rope, { segs: 20, radial: 6 });
  // the gangway: a ramp with handrails from the pier edge to the sub's deck (x 2)
  const GT = V(2, PIER_Y + 0.05, 0.6), GB = V(2, SUB_Y + DECK_Y + 0.05, SUB_Z + 1.55); const gang = new T.Group(); gang.userData.keep = true; root.add(gang);
  { const kg = makeKit(T, gang), d = GB.clone().sub(GT), L = d.length(), mid = GT.clone().add(GB).multiplyScalar(0.5), pitch = Math.atan2(d.y, -d.z);
    const p = kg.group(mid.x, mid.y, mid.z, 0, gang); p.rotation.x = pitch; kg.box(1.0, 0.08, L, S({ map: K.planks(T, { base: '#b98a58', n: 4 }).map, roughness: 0.8 }), 0, 0, 0, { p, r: 0.02 });
    for (const sd of [-1, 1]) { for (let i = 0; i <= 4; i++) kg.cyl(0.025, 0.025, 1.0, M.steel, sd * 0.5, 0.5, -L / 2 + i * L / 4, { p, seg: 6 }); kg.cyl(0.03, 0.03, L, M.steel, sd * 0.5, 1.0, 0, { p, rot: [Math.PI / 2, 0, 0], seg: 6 }); kg.cyl(0.015, 0.015, L, M.rope, sd * 0.5, 0.6, 0, { p, rot: [Math.PI / 2, 0, 0], seg: 5 }); } }
  // the TEST CRUISE board, crates, drums, a forklift-ish cart, a mobile crane
  const SG = sign(T, 'TEST CRUISE', { w: 3.0, h: 0.9, bg: '#ffffff', ink: '#1f3f8a', post: 2.55, fs: 108 }); SG.position.set(-6.4, PIER_Y, 5.0); SG.rotation.y = 0.05; noChk(SG); root.add(SG);
  const crateSpots = [[-11, 3.5, 2], [-12.2, 3.2, 1], [-11.6, 4.6, 2], [9, 4, 1], [10.2, 3.6, 2], [9.6, 5.2, 1], [-20, 6, 2], [16, 7, 2]];
  for (const [x, z, n] of crateSpots) for (let j = 0; j < n; j++) { const c = crate(T, { s: 0.9, color: j % 2 ? '#a87a4a' : '#c89a62', stencil: j === 0 ? 'USN' : null }); c.position.set(x + (j % 2) * 0.1, PIER_Y + j * 0.72, z); c.rotation.y = h01(x + j) * 0.5; root.add(c); }
  for (let i = 0; i < 6; i++) { const x = 13 + (i % 3) * 0.75, z = 2.4 + Math.floor(i / 3) * 0.75; k.cyl(0.3, 0.3, 0.9, i % 2 ? M.pipeB : M.pipeR, x, PIER_Y + 0.45, z, { seg: 14 }); k.cyl(0.31, 0.31, 0.04, M.steel, x, PIER_Y + 0.6, z, { seg: 14 }); }
  { const g = k.group(-22, PIER_Y, 9, 0.3); k.box(4, 1.2, 2.4, M.yellow, 0, 1.0, 0, { p: g, r: 0.15 }); k.box(1.6, 1.4, 2.2, M.yellow, -1.2, 2.3, 0, { p: g, r: 0.12 }); for (const sx of [-1.4, 1.4]) for (const sz of [-1.2, 1.2]) k.cyl(0.42, 0.42, 0.35, M.black, sx, 0.42, sz, { p: g, rot: [Math.PI / 2, 0, 0], seg: 14 });
    const boom = k.group(0.6, 1.8, 0, 0, g); boom.rotation.z = 0.85; for (const sz of [-0.3, 0.3]) k.box(12, 0.18, 0.12, M.yellow, 6, 0, sz, { p: boom, r: 0.03 }); for (let i = 0; i < 11; i++) k.box(0.08, 0.5, 0.6, M.yellow, 0.6 + i * 1.05, 0, 0, { p: boom, r: 0.01, rot: [0, 0, (i % 2 ? 0.6 : -0.6)] }); }
  // grey warehouses with corrugated walls along the back of the pier, a water tower, flag poles
  for (const [x, w, h, c] of [[-40, 22, 9, '#9aa4b0'], [-14, 18, 11, '#a8b0b8'], [10, 20, 8, '#8e98a6'], [34, 16, 10, '#b0a898']]) { const ct = corrugTex(T, c), wm = S({ map: ct.map, normalMap: ct.normalMap, roughness: 0.6 }); wm.map.repeat.set(w / 2, h / 4);
    k.box(w, h, 12, wm, x, PIER_Y + h / 2, 23, { r: 0.05 }); k.box(w + 0.6, 0.6, 12.6, M.navyGreyD, x, PIER_Y + h + 0.3, 23, { r: 0.05 });
    for (let i = 0; i < Math.floor(w / 4); i++) k.box(1.4, 0.9, 0.05, S({ color: '#2a3a4a', roughness: 0.2 }), x - w / 2 + 2 + i * 4, PIER_Y + h - 2, 16.98, { r: 0, ink: 'none', cast: false });
    k.box(4, 4.2, 0.05, S({ color: '#5a6a7a', roughness: 0.5 }), x, PIER_Y + 2.1, 16.98, { r: 0, cast: false }); }
  { const g = k.group(-60, PIER_Y, 30, 0); for (const [sx, sz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.cyl(0.2, 0.25, 18, M.steel, sx, 9, sz, { p: g, seg: 8 }); k.cyl(4, 4, 6, S({ color: '#e8e4dc', roughness: 0.5 }), 0, 21, 0, { p: g, seg: 24 }); k.mesh(new T.ConeGeometry(4.3, 2, 24), M.pipeR, 0, 25, 0, { p: g }); }
  const flags = []; for (const [x, z] of [[-16, 13], [16, 13], [-30, 12]]) { k.cyl(0.08, 0.1, 10, S({ color: '#f4f4ee' }), x, PIER_Y + 5, z, { seg: 8 }); k.sph(0.16, M.brass, x, PIER_Y + 10.1, z); const f = usFlag(T, { w: 2.6, h: 1.45 }); f.position.set(x, PIER_Y + 9.8, z); f.rotation.y = Math.PI; root.add(f); flags.push(f); }
  // far shore: green hills with trees across the harbour (-z), a breakwater with a lighthouse
  { const nx = 120, nz = 30, g = new T.PlaneGeometry(2400, 500, nx, nz); g.rotateX(-Math.PI / 2); g.translate(0, 0, -650); const P = g.attributes.position, cl = new Float32Array(P.count * 3), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = -420 - z, y = d < 0 ? -4 : Math.min(2 + d * 0.12, 2 + d * 0.5) * (0.5 + vnoise(x * 0.006, z * 0.006)); P.setY(i, y); cc.set(d < 6 ? '#e8d8a8' : vnoise(x * 0.02, z * 0.02) > 0.5 ? '#4f9a3a' : '#3a7a3a'); cl.set([cc.r, cc.g, cc.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); const gn = g.toNonIndexed(); gn.computeVertexNormals(); const land = new T.Mesh(gn, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, emissive: '#5a88b8', emissiveIntensity: 0.1 })); land.userData.keep = land.userData.noCheck = land.userData.noFit = true; land.userData.inkClass = 'silhouette'; root.add(land);
    const pts = []; for (let i = 0; i < 300; i++) { const x = -1000 + r() * 2000, z = -440 - r() * 200; pts.push([x, 4 + (z < -500 ? 20 : 0), z, 6 + r() * 8]); } jungleTrees(T, k, M, root, pts);
    for (let i = 0; i < 14; i++) { const x = -300 + i * 45 + r() * 20, z = -428; k.box(10 + r() * 8, 6 + r() * 8, 8, S({ color: ['#f2ece0', '#e8d8c0', '#c8d4e0'][i % 3] }), x, 4, z, { r: 0.1, cast: false }); k.box(12, 1.2, 9, S({ color: '#b8483a' }), x, 9, z, { r: 0.1, cast: false }); }
    k.box(300, 3, 8, M.rock, 120, 0.5, -160, { r: 0.4, cast: false }); k.cyl(2.2, 2.6, 14, M.white, 260, 7, -160, { seg: 16 }); for (let i = 0; i < 3; i++) k.cyl(2.25, 2.25, 1.4, M.red, 260, 3 + i * 4, -160, { seg: 16 }); k.cyl(1.5, 1.5, 2, S({ color: '#ffe8a0', emissive: '#ffd060', emissiveIntensity: 0.5 }), 260, 15, -160, { seg: 12 }); }
  // a grey destroyer moored far down the harbour
  { const w = warship(T); w.scale.setScalar(0.8); w.position.set(-150, 0, -40); w.rotation.y = 0.05; keepAll(w); root.add(w); upd.push((t) => w.userData.set(t)); }
  const gullU = gullsOf(T, root, r, 10, -10);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { sub: V(0, SUB_Y, SUB_Z), gangTop: GT.clone(), gangBot: GB.clone(), crates: V(-9.5, PIER_Y, 4.0), sign: V(-6.5, PIER_Y, 5.0), crowd: V(-2, PIER_Y, 5), pier: V(0, PIER_Y, 3) };
  root.userData = { kind: 'harbour', skipTone: skip, fog: ['#c8dcf0', 220, 2600], cam: null, gangway: gang, sea: SEA, marks,
    update(t, s = {}) { SEA.userData.update(t, 0, -30, { amp: s.amp ?? 0.12 }); for (const f of flags) f.userData.update(t); gullU(t); for (const f of upd) f(t, s); } };
  return root; }

// ================================================================ GLOBE ===============================================
const LAND = [
  [[-168, 66], [-162, 70], [-140, 70], [-120, 72], [-95, 72], [-80, 73], [-68, 66], [-62, 58], [-56, 52], [-60, 46], [-66, 44], [-70, 42], [-76, 38], [-76, 35], [-81, 31], [-80, 25], [-82, 27], [-84, 30], [-90, 29.5], [-97, 27], [-97, 22], [-94, 18.5], [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-79, 9], [-78, 7.5], [-81, 8], [-86, 12], [-92, 14.5], [-96, 16], [-105, 20], [-106, 23], [-112, 29], [-114, 31], [-117, 32.5], [-121, 35], [-124, 40], [-124, 46], [-124, 49], [-130, 54], [-136, 58], [-142, 60], [-152, 59], [-158, 57], [-164, 55], [-162, 59], [-166, 62]],
  [[-78, 8], [-73, 11.5], [-64, 10.5], [-60, 8], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -15], [-40, -22], [-48, -26], [-53, -33], [-58, -38], [-62, -41], [-65, -45], [-67, -50], [-69, -53], [-68, -55], [-72, -54], [-75, -50], [-74, -43], [-73, -37], [-71, -30], [-70, -20], [-75, -15], [-79, -8], [-81, -4], [-80, 0], [-79, 3], [-77, 6]],
  [[-17, 15], [-17, 21], [-13, 27], [-10, 30], [-6, 35.8], [3, 37], [10, 37], [11, 33.5], [20, 31], [25, 31.5], [32, 31.2], [34, 28], [37, 22], [39, 16], [43, 12.5], [51, 11.8], [51, 10], [47, 5], [42, -1], [40, -6], [39, -11], [40, -16], [35, -20], [35, -25], [32, -29], [28, -33], [20, -35], [18, -32], [15, -27], [12, -17], [13, -9], [12, -5], [9, -1], [9, 4], [5, 5], [-2, 4.8], [-8, 4.5], [-12, 7], [-15, 11]],
  [[-10, 36], [-9, 43], [-2, 43.5], [-1, 46], [-4.5, 48], [-1, 49.5], [3, 51], [5, 53], [8, 54], [8, 57], [11, 58], [12, 56], [10, 54], [14, 54], [20, 54.5], [21, 57], [24, 59], [22, 60], [22, 65], [25, 66], [21, 69], [16, 69], [12, 66], [5, 62], [5, 58.5], [8, 58], [6, 60], [10, 64], [14, 68], [20, 70], [28, 71], [40, 68], [30, 45], [28, 41], [26, 40], [22, 37], [20, 40], [19, 42], [14, 45], [12, 44], [16, 41], [18, 40], [16, 38], [12, 38], [10, 44], [7, 43.5], [3, 43], [0, 40], [-1, 37], [-5, 36]],
  [[30, 45], [40, 68], [55, 70], [70, 73], [80, 73], [100, 77], [112, 74], [130, 72], [142, 72], [160, 70], [175, 67], [180, 66], [180, 64], [173, 61], [163, 60], [156, 57], [162, 54], [158, 52], [156, 51], [155, 57], [142, 59], [137, 54], [140, 48], [135, 43], [130, 42], [127, 39], [126, 35], [127, 37.5], [129, 35], [126, 34], [122, 37], [121, 40], [118, 39], [122, 31], [120, 26], [116, 22.5], [110, 21], [108, 19], [106, 17], [109, 12], [105, 9], [103, 10.5], [100, 13.5], [100, 8], [103, 3], [104, 1.3], [101, 3], [98, 8], [98, 16], [94, 18], [92, 22], [87, 21.5], [80, 15.5], [80, 10], [77, 8], [73, 16], [72.5, 21], [67, 24.5], [61, 25], [57, 26], [56, 24], [59.5, 22.5], [55, 17], [45, 13], [42.5, 15], [39, 21.5], [35, 28], [34.5, 29.5], [32, 31.2], [34.5, 32], [36, 35.5], [33, 36.5], [28, 36.7], [26.5, 39], [29, 41], [33, 42], [40, 41], [41.5, 41.5], [38, 44.5], [34, 45]],
  [[114, -22], [114, -26], [115, -34], [118, -35], [123, -34], [131, -31.5], [135, -35], [138, -35], [140, -38], [146, -39], [150, -37.5], [153, -32], [153.5, -28], [153, -25], [150, -22], [146, -19], [145, -15], [142.5, -10.7], [141.5, -13], [141, -17], [136, -15], [136.5, -12], [132, -11.2], [130, -12.5], [127, -14], [125, -15], [122, -17], [121, -19], [117, -20.5]],
  [[-73, 78], [-58, 82], [-30, 83.5], [-18, 81], [-20, 75], [-22, 70], [-31, 68], [-40, 65], [-43, 60], [-48, 61], [-53, 66], [-56, 71], [-66, 76]],
  [[44, -25], [47, -25], [49.5, -18], [50.5, -15.5], [49.5, -12], [48, -13.5], [44, -17], [43.5, -22]],
  [[-5.5, 50], [1.5, 51], [1.5, 53], [-0.2, 54.5], [-1.5, 55], [-3, 58.6], [-6, 58.5], [-5, 56], [-4.5, 54.7], [-3, 53.3], [-4.5, 52], [-5.2, 51.5]],
  [[130, 31], [131.5, 33.5], [135, 34.5], [140, 35.5], [141, 38], [140, 41.5], [141.5, 45.5], [145, 43], [142, 41], [141, 36], [139, 34.5], [136, 33.5], [132, 32.5]],
  [[95, 5.5], [98, 4], [104, -2], [106, -6], [101.5, -3.5], [99, 0]], [[105, -6], [114, -7], [114.5, -8.5], [106, -7.8]], [[109, 1.5], [110, -3], [116, -4], [118, 1], [117, 7], [114.5, 4.5]],
  [[131, -1], [138, -2], [141, -2.5], [150, -10.5], [146, -8.5], [143, -9], [138, -8], [134, -4]], [[119, 0.7], [121, 1.3], [125, 1.5], [121, -2], [120, -5.5], [119.5, -3.5]],
  [[120, 18.5], [122, 18.5], [122.5, 14], [124, 12.5], [126, 9], [126, 7], [124, 6.5], [122, 7], [123, 10], [121, 12], [120, 15]],
  [[166, -46], [174, -41], [178, -38], [176, -41.5], [172, -43.5], [167, -47]], [[-85, 23], [-74, 20], [-77, 21.5], [-82, 22.8]],
  [[-180, -70], [-120, -73], [-60, -64], [-58, -70], [0, -70], [60, -67], [120, -66], [180, -70], [180, -90], [-180, -90]],
];
// Triton / Magellan route (lon, lat): New London, St Peter and Paul Rocks, Cape Horn, Easter Island, Guam, the
// Philippines (Mactan), the Indian Ocean, the Cape of Good Hope, back to the rocks and home
const ROUTE = [[-72, 41], [-50, 30], [-29, 1], [-36, -14], [-48, -34], [-62, -52], [-68, -58], [-80, -50], [-95, -38], [-109, -27], [-130, -14], [-160, 2], [-180, 10], [160, 12], [145, 13.5], [133, 11], [124, 10.3], [119, 4], [116, -6], [110, -15], [90, -24], [60, -33], [32, -38], [19, -36], [5, -24], [-15, -10], [-29, 1], [-42, 18], [-58, 32], [-72, 41]];
export const GLOBE_Y = 1.35;
function earthTex(T) { return cache(T, 'earth', () => { const W = 2048, H = 1024, P = ([lo, la]) => [(lo + 180) / 360 * W, (90 - la) / 180 * H];
  const map = canvasTex(T, W, H, (x) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a6ad0'); g.addColorStop(0.5, '#2a8ae8'); g.addColorStop(1, '#1a6ad0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 2; for (let lo = -180; lo <= 180; lo += 30) { const [u] = P([lo, 0]); x.beginPath(); x.moveTo(u, 0); x.lineTo(u, H); x.stroke(); } for (let la = -60; la <= 60; la += 30) { const [, v] = P([0, la]); x.beginPath(); x.moveTo(0, v); x.lineTo(W, v); x.stroke(); }
    x.strokeStyle = 'rgba(255,240,180,.5)'; x.lineWidth = 3; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.setLineDash([]);
    for (const poly of LAND) { x.beginPath(); poly.forEach((p, i) => { const [u, v] = P(p); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.closePath(); x.fillStyle = '#7ccf5a'; x.fill(); x.lineWidth = 7; x.strokeStyle = '#17121c'; x.stroke();
      x.save(); x.clip(); x.fillStyle = 'rgba(40,120,50,.45)'; for (let i = 0; i < 40; i++) { const p = poly[i % poly.length], [u, v] = P(p); x.beginPath(); x.arc(u + Math.sin(i) * 30, v + Math.cos(i * 1.3) * 30, 30 + (i % 5) * 8, 0, TAU); x.fill(); } x.fillStyle = 'rgba(240,220,150,.45)'; for (let i = 0; i < 10; i++) { const p = poly[(i * 7) % poly.length], [u, v] = P(p); x.beginPath(); x.arc(u, v, 26, 0, TAU); x.fill(); } x.restore(); }
    { const [u0, v0] = P([-180, -66]); x.fillStyle = '#f4f8ff'; x.fillRect(0, v0 + 20, W, H - v0); }
  }); return map; }); }
function iconTex(T, kind) { return cache(T, 'icon' + kind, () => canvasTex(T, 256, 256, (x, w, h) => { x.lineWidth = 12; x.strokeStyle = INK; x.lineJoin = 'round';
  if (kind === 'ship') { x.fillStyle = '#9a5a2a'; x.beginPath(); x.moveTo(30, 170); x.lineTo(226, 170); x.lineTo(196, 214); x.lineTo(60, 214); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#6a3a1a'; x.fillRect(122, 40, 12, 132);
    x.fillStyle = '#fbf4e2'; for (const [cx, w2, y0] of [[128, 70, 50], [80, 46, 80], [176, 46, 80]]) { x.beginPath(); x.moveTo(cx - w2 / 2, y0); x.quadraticCurveTo(cx, y0 + 30, cx + w2 / 2, y0); x.lineTo(cx + w2 / 2 + 6, y0 + 74); x.quadraticCurveTo(cx, y0 + 96, cx - w2 / 2 - 6, y0 + 74); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#d42a2a'; x.beginPath(); x.moveTo(134, 40); x.lineTo(170, 48); x.lineTo(134, 56); x.fill(); }
  else { x.fillStyle = '#2a3040'; x.beginPath(); x.ellipse(128, 150, 112, 34, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(96, 120); x.lineTo(100, 70); x.lineTo(150, 70); x.lineTo(160, 120); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(200, 150, 9, 0, TAU); x.fill(); x.fillStyle = '#a8452e'; x.fillRect(40, 160, 170, 10); } })); }
export function globe(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'globe'; const k = makeKit(T, root), R = o.R ?? 0.9, V = (x, y, z) => new T.Vector3(x, y, z);
  // stand: a brass meridian ring, an axis, a turned wooden base
  k.lathe([[0.0, 0], [0.45, 0], [0.48, 0.06], [0.3, 0.12], [0.12, 0.2], [0.08, 0.5], [0.12, GLOBE_Y - R - 0.1], [0.06, GLOBE_Y - R - 0.02], [0.0, GLOBE_Y - R]], M.woodD, 0, 0, 0, { seg: 28 });
  const tilt = new T.Group(); tilt.position.set(0, GLOBE_Y, 0); tilt.rotation.z = 0.41; root.add(tilt); tilt.userData.keep = true;
  { const kt = makeKit(T, tilt); kt.mesh(new T.TorusGeometry(R * 1.07, 0.025, 8, 64, Math.PI * 1.25), M.brass, 0, 0, 0, { ink: 'none', rot: [0, 0, -Math.PI * 0.62] }); kt.cyl(0.02, 0.02, R * 2.3, M.brass, 0, 0, 0, { seg: 8 }); }
  const spin = new T.Group(); tilt.add(spin);
  const tex = earthTex(T), gm = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.4 });
  const ball = new T.Mesh(new T.SphereGeometry(R, 64, 40), gm); ball.castShadow = true; ball.userData.inkClass = 'silhouette'; spin.add(ball);
  const ll = (lo, la, h = 0) => { const phi = (lo + 180) * Math.PI / 180, th = (90 - la) * Math.PI / 180, rr = R + h; return V(-Math.cos(phi) * Math.sin(th) * rr, Math.cos(th) * rr, Math.sin(phi) * Math.sin(th) * rr); };
  // the route: dense points by slerp between waypoints
  const seg = []; for (let i = 0; i < ROUTE.length - 1; i++) { const a = ll(...ROUTE[i]).normalize(), b = ll(...ROUTE[i + 1]).normalize(), ang = a.angleTo(b), n = Math.max(2, Math.ceil(ang / 0.035)); for (let j = 0; j < n; j++) { const q = j / n; seg.push(a.clone().lerp(b, q).normalize()); } } seg.push(ll(...ROUTE.at(-1)).normalize());
  const NR = seg.length, dotM = new T.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false }), dots = new T.InstancedMesh(new T.SphereGeometry(0.016, 8, 6), dotM, NR); dots.userData.keep = dots.userData.noCheck = dots.userData.noFit = true; dots.castShadow = false; spin.add(dots);
  const m4 = new T.Matrix4(); const routeAt = (kk) => { const f = clamp(kk) * (NR - 1), i = Math.min(NR - 2, Math.floor(f)); return seg[i].clone().lerp(seg[i + 1], f - i).normalize().multiplyScalar(R); };
  const iconM = (kind) => { const s = new T.Sprite(new T.SpriteMaterial({ map: iconTex(T, kind), transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.scale.setScalar(R * 0.42); s.renderOrder = 7; hidden(s); spin.add(s); return s; };
  const ship = iconM('ship'), sub = iconM('sub');
  const halo = new T.Mesh(new T.SphereGeometry(R * 1.12, 40, 24), new T.MeshBasicMaterial({ color: '#7fe8ff', transparent: true, opacity: 0.16, side: T.BackSide, depthWrite: false, blending: T.AdditiveBlending, fog: false })); hidden(halo); tilt.add(halo);
  const GLT = new T.PointLight('#8ae8ff', 1.2, 4, 1.5); GLT.position.set(0, GLOBE_Y, R * 1.6); root.add(GLT);
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'globe', R, ll, routeAt, ball, spinG: spin, tilt, NR,
    set(t, s = {}) { spin.rotation.y = s.spin ?? 0; const rk = clamp(s.route ?? 1), n = Math.floor(rk * NR); let c = 0;
      for (let i = 0; i < NR; i++) { const on = i < n && (i % 3 !== 2); m4.makeTranslation(seg[i].x * R * 1.006, seg[i].y * R * 1.006, seg[i].z * R * 1.006); if (!on) m4.scale(V(1e-4, 1e-4, 1e-4)); dots.setMatrixAt(i, m4); c++; } dots.instanceMatrix.needsUpdate = true;
      const place = (spr, kk, up) => { spr.visible = kk >= 0; if (kk < 0) return; const p = routeAt(kk), nrm = p.clone().normalize(); spr.position.copy(p).addScaledVector(nrm, R * (0.12 + up)); };
      place(ship, s.ship ?? -1, 0.06); place(sub, s.sub ?? -1, 0.0);
      const g = s.glow ?? 1; gm.emissiveIntensity = 0.35 * g; halo.material.opacity = 0.16 * g; GLT.intensity = 1.2 * g; } };
  root.userData.set(0, {}); return root; }

// ================================================================ SMALL PROPS ========================================
export function envelope(T) { const g = new T.Group(); g.name = 'envelope'; const k = makeKit(T, g);
  const tex = canvasTex(T, 512, 352, (x, w, h) => { x.fillStyle = '#e8c88a'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,80,30,.6)'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(w / 2, h * 0.55); x.lineTo(w, 0); x.stroke();
    x.save(); x.translate(w / 2, h * 0.72); x.rotate(-0.12); x.strokeStyle = '#d42a2a'; x.lineWidth = 10; x.strokeRect(-170, -40, 340, 80); x.fillStyle = '#d42a2a'; x.font = '800 54px Poppins, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TOP SECRET', 0, 4); x.restore();
    x.fillStyle = '#b8201c'; x.beginPath(); x.arc(w / 2, h * 0.55, 34, 0, TAU); x.fill(); x.strokeStyle = '#7a1210'; x.lineWidth = 6; x.stroke(); x.strokeStyle = INK; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  k.box(0.5, 0.012, 0.34, new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0, { r: 0.002 }); return g; }
export function mic(T) { const M = mats(T), g = new T.Group(); g.name = 'mic'; const k = makeKit(T, g);
  k.box(0.1, 0.14, 0.06, M.black, 0, 0.05, 0, { r: 0.025 }); k.cyl(0.045, 0.045, 0.03, M.chrome, 0, 0.1, 0.02, { rot: [Math.PI / 2, 0, 0], seg: 14 }); k.box(0.03, 0.05, 0.02, M.red, 0.05, 0.02, 0, { r: 0.008 });
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * 24 * Math.PI; pts.push([Math.cos(a) * 0.025, -0.02 - u * 0.5, Math.sin(a) * 0.025 + u * 0.1]); } k.tube(pts, 0.006, M.black, { segs: 180, radial: 5 }); return g; }
export function seabag(T) { const M = mats(T), g = new T.Group(); g.name = 'seabag'; const k = makeKit(T, g);
  k.lathe([[0, 0], [0.16, 0.01], [0.2, 0.08], [0.21, 0.5], [0.18, 0.66], [0.07, 0.74], [0.0, 0.76]], M.canvas, 0, 0, 0, { seg: 18 }); k.cyl(0.08, 0.08, 0.04, M.rope, 0, 0.72, 0, { seg: 10 }); k.box(0.04, 0.6, 0.04, M.rope, 0.2, 0.4, 0, { r: 0.01 }); return g; }
export function camera60(T) { const M = mats(T), g = new T.Group(); g.name = 'camera60'; const k = makeKit(T, g);
  k.box(0.16, 0.1, 0.07, M.black, 0, 0, 0, { r: 0.015 }); k.box(0.15, 0.03, 0.072, M.chrome, 0, 0.055, 0, { r: 0.008 }); k.cyl(0.035, 0.04, 0.06, M.black, 0, 0, 0.06, { rot: [Math.PI / 2, 0, 0], seg: 16 }); k.cyl(0.03, 0.03, 0.01, S({ color: '#6ab0e0', roughness: 0.05, metalness: 0.4 }), 0, 0, 0.092, { rot: [Math.PI / 2, 0, 0], seg: 16 }); k.box(0.04, 0.03, 0.03, M.chrome, 0.05, 0.08, 0, { r: 0.006 }); return g; }
export function mug(T) { const M = mats(T), g = new T.Group(); const k = makeKit(T, g); k.cyl(0.045, 0.04, 0.1, M.white, 0, 0.05, 0, { seg: 14 }); k.mesh(new T.TorusGeometry(0.03, 0.008, 6, 12), M.white, 0.05, 0.05, 0, { ink: 'none' }); k.cyl(0.04, 0.04, 0.005, S({ color: '#5a3a1e' }), 0, 0.095, 0, { seg: 12 }); return g; }

// ================================================================ CAST ===============================================
const CHAMBRAY = '#7aa8dc', DUNGAREE = '#26487e', KHAKI = '#c9ad74';
const sailorBase = { bean: true, hat: 'beanie', hatC: '#f6f6f2', legC: DUNGAREE, shoe: '#1a1414', sleeve: CHAMBRAY };
export const youSpec = (o = {}) => ({ ...sailorBase, seed: 371, hair: '#3a2416', hairStyle: 'side', costume: { base: CHAMBRAY, collar: '#5f8cc4', buttons: '#f4f0e4', trousers: DUNGAREE, belt: '#2a2420', buckle: '#e0c060', seed: 371 }, ...o });
export const captainSpec = (o = {}) => ({ bean: true, seed: 372, hat: 'kepi', hatC: '#f4f2ea', trimC: '#e0b84a', hair: '#8a8478', hairStyle: 'side', costume: { base: KHAKI, collar: '#b8985e', buttons: '#7a5a2a', trousers: KHAKI, belt: '#5a3a1e', buckle: '#e0c060', seed: 372 }, sleeve: KHAKI, legC: '#b49a64', shoe: '#2a1a14', ...o });
export const qmSpec = (o = {}) => ({ bean: true, seed: 373, hat: 'kepi', hatC: '#2a3a6a', trimC: '#e0b84a', hair: '#2a1a14', tache: true, tacheC: '#2a1a14', costume: { base: KHAKI, collar: '#b8985e', buttons: '#7a5a2a', trousers: KHAKI, belt: '#5a3a1e', seed: 373 }, sleeve: KHAKI, legC: '#b49a64', shoe: '#2a1a14', ...o });
export const officerSpec = (o = {}) => ({ ...captainSpec(), seed: 379, hair: '#3a2416', ...o });
export const sickSpec = (o = {}) => ({ ...sailorBase, hat: 'none', seed: 374, hair: '#c87a3a', hairStyle: 'bowl', costume: { base: '#f4f2ea', collar: '#e0dcd0', trousers: DUNGAREE, seed: 374 }, sleeve: '#f4f2ea', ...o });
export const medicSpec = (o = {}) => ({ ...sailorBase, seed: 375, glasses: true, costume: { base: '#f6f6f0', collar: '#e8e8e0', buttons: '#c8c8c0', trousers: '#f0f0e8', seed: 375 }, sleeve: '#f6f6f0', legC: '#e8e8e0', ...o });
const CREWV = [{ hair: '#2a1a14', tache: false }, { hair: '#6a3a1e', tache: true, tacheC: '#6a3a1e' }, { hair: '#e8b84a' }, { hair: '#1a1214', glasses: true }, { hair: '#8a4a22' }, { hair: '#3a2a22', tache: true, tacheC: '#3a2a22' }, { hair: '#c8a060' }, { hair: '#2a1a14', glasses: true }];
export const crewSpec = (i = 0, o = {}) => ({ ...sailorBase, seed: 380 + i, hairStyle: ['side', 'bowl'][i % 2], ...CREWV[i % CREWV.length], hat: i % 4 === 3 ? 'none' : 'beanie', costume: { base: i % 3 === 2 ? '#f0ece0' : CHAMBRAY, collar: '#5f8cc4', buttons: '#f4f0e4', trousers: DUNGAREE, belt: i % 2 ? '#2a2420' : undefined, seed: 380 + i }, sleeve: i % 3 === 2 ? '#f0ece0' : CHAMBRAY, ...o });
export const fishermanSpec = (o = {}) => ({ bean: true, seed: 390, hat: 'straw', hatC: '#e8c878', hair: '#1a1214', costume: { base: '#f4e8c8', collar: '#d8c8a0', trousers: '#3a6a8a', seed: 390 }, sleeve: '#f4e8c8', legC: '#8a5a3a', shoe: '#8a5a3a', ...o });
// the white "dixie cup" sailor cap: an upturned rim round the beanie crown (call once after makeSticky for hat 'beanie' sailors)
export function dress(T, c, kind = 'sailor') { if (kind !== 'sailor' || !c.hat) return c; const hm = c.hat.children[0]; if (!hm) return c;
  const bb = new T.Box3().setFromObject(hm), sz = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3()); hm.parent.worldToLocal(ctr);
  const rim = new T.Mesh(new T.CylinderGeometry(sz.x * 0.56, sz.x * 0.5, sz.y * 0.32, 24, 1, true), new T.MeshToonMaterial({ color: '#f8f8f4', emissive: '#d8d8d4', emissiveIntensity: 0.55, side: T.DoubleSide }));
  rim.position.set(ctr.x, ctr.y - sz.y * 0.3, ctr.z); rim.scale.z = Math.max(0.2, sz.z / sz.x); rim.castShadow = false; hm.parent.add(rim); (c.userData ||= {}).rim = rim; return c; }
