// Rescue and hospital sets, explainer props and cast for the second half of ep 036 "Her heart stopped under the ice for
// hours" (Anna Bagenholm, Narvik / Tromso, May 1999; beats 7-14: the CPR helicopter over the fjord, the 13.7 degree
// thermometer, the operating theatre with the bypass machine and the spinning clock, the flat line that beats again, the
// cooled brain, the fridge analogy, the ICU, the physio, the radiology room and the coffees). Same kit as hospital.js /
// clinic1939.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up, floor y = 0, people face +z,
// the camera side (+z) of every room is open. Bright and clean (never dim). Every update / set is a pure function of its
// arguments (frames render out of order on 8 machines): nothing accumulates between calls.
//
//   import * as TR from '../../prototypes/ricks-look/tromso1999.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s, q), marks, cams }) ----
//   TR.heliCabin(T)     INDOOR: the cabin of a red-and-white rescue Sea King: quilted pale panels, red troop seats under
//          three windows with the fjord sliding past (scrolls in update), green oxygen bottles, orange med bags, a yellow
//          defibrillator, grab handles and pipes overhead, a ribbed floor with yellow tie-down rails and an orange
//          stretcher along x on the floor (patient head toward -x). marks: stretcher (hips spot, lie seat 0.16, ry +PI/2),
//          head (patient head), chest (kneel spot at her chest on the far side, facing +z), headEnd (kneel spot behind her
//          head, facing +x), thermo (floor spot for the thermometer beside her head). update(t, s, { shake }).
//   TR.heliFlight(T)    OUTDOOR (env 'day'): a fjord: dark-blue sea, jagged snowy ranges on both sides, green shores
//          with red and white houses, and the Sea King flying along +x at 55 m (rotor spinning). userData.heliAt(t) ->
//          set-local position of the helicopter at time t (pure), userData.heli (the Group). update(t) flies it.
//   TR.theatre99(T)     INDOOR: hospital.js theatre (mint tiles, lamps, table along z head at -z, wall clock) plus a
//          heart-lung bypass machine with roller pumps and red tubes to the table, a big heart monitor on a boom by the
//          head end (userData.monitor.userData.set(t, q)), a bigger wall clock. update(t, s, { clockRate, clockT0, beatT,
//          flat }) marks: table, head, ring0..ring5 (standing spots round the table, facing it), door (swing doors),
//          monitorFront (standing spot in front of the monitor, facing it), clock, monitor (screen centre).
//   TR.brainStage(T)    INDOOR explainer: an icy-blue sunburst stage with a glass tank: a cartoon brain on a stand, cold
//          water that rises (update q.water 0..1), the brain going from warm orange to icy blue (q.cool 0..1), a face
//          on the brain (q.sleep 0..1: closed eyes, little smile, snowflake), a beating heart icon beside the tank that
//          stops at q.stopT, and a big OXYGEN NEEDED meter (q.o2 1..0). marks: tank, brain (brain centre), heart, meter.
//   TR.kitchen(T)       INDOOR: a bright Norwegian kitchen: blue tiles, birch cabinets, a snowy window, a big white
//          fridge (door opens toward the camera; fresh food inside with frost) and a plate of the same food left out on
//          the counter that goes green and stinks (flies, stink lines). update(t, s, { open 0..1, rot 0..1 })
//          marks: fridge (fridge front centre floor), plate, cook (standing spot between them, facing +z).
//   TR.radiology(T)     INDOOR: a bright modern radiology room: a wall of glowing X-ray light boxes (chest, skull,
//          hand), a desk with two scan monitors, a window over snowy Tromso, a plant, a door on the right.
//          marks: box (standing spot in front of the light box, facing +z), boxC (light box centre), door (doorway),
//          meet (spot beside 'box' where a visitor stops).
//   TR.slopeStandIn(T)  OUTDOOR: a stand-in sunny ski slope over a fjord (used only until agent A's slope exists).
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   TR.seaKing(T)        the red-and-white rescue helicopter (nose toward +x, 17 m): userData.set(t) spins the rotors.
//   TR.thermometer(T)    a big glass thermometer on a white board with a blue readout card: userData.set(deg) (the
//          column and the readout "13.7°C"). Origin at the foot, 1.5 m tall, faces +z.
//   TR.heartMonitor(T, o) a big monitor: userData.set(t, { beatT, bpm }) flat line and "0" before beatT, then a beating
//          trace with BEEP and a pulsing heart. o.size (screen width, default 0.9).
//   TR.coffee(T)         a takeaway coffee cup (origin at the base).
//   TR.heartPop(T)       a red cartoon heart sprite (scale it; base scale in userData.base).
//   TR.walkFrame(T)      a hospital walking frame (origin at the floor centre, open side toward -z).
//   TR.foilBlanket(T)    a gold rescue blanket draped flat (1.2 x 0.8).
// ---- PEOPLE (makeSticky specs) ----
//   sheSpec(look 'ski'|'coat'|'gown'), himSpec(look 'ski'|'coat'), friendSpec() (stand-ins for agent A's cast),
//   doctorSpec(i) teal scrubs, caps and masks, nurseSpec(i), physioSpec(), cookSpec().

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as HO from './hospital.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { bakeInkNormals } from './ink.js';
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
const FONT = (s) => `800 ${s}px Poppins, Arial Black, sans-serif`;
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const heartPath = (x, cx, cy, s) => { x.beginPath(); x.moveTo(cx, cy + 0.55 * s); x.bezierCurveTo(cx - 1.05 * s, cy - 0.15 * s, cx - 0.5 * s, cy - 1.0 * s, cx, cy - 0.38 * s); x.bezierCurveTo(cx + 0.5 * s, cy - 1.0 * s, cx + 1.05 * s, cy - 0.15 * s, cx, cy + 0.55 * s); x.closePath(); };

// ---------------------------------------------------------------- textures -----------------------------------------
function quiltTex(T, base, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), n = 4, s = w / n; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const g = x.createRadialGradient(i * s + s / 2, j * s + s / 2, 4, i * s + s / 2, j * s + s / 2, s * 0.7); g.addColorStop(0, sh(base, 1.08)); g.addColorStop(1, sh(base, 0.86)); x.fillStyle = g; x.fillRect(i * s, j * s, s, s);
    const hg = hx.createRadialGradient(i * s + s / 2, j * s + s / 2, 4, i * s + s / 2, j * s + s / 2, s * 0.6); hg.addColorStop(0, '#d0d0d0'); hg.addColorStop(1, '#505050'); hx.fillStyle = hg; hx.fillRect(i * s, j * s, s, s); }
  x.strokeStyle = sh(base, 0.72); x.lineWidth = 3; for (let u = 0; u <= w; u += s) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); x.beginPath(); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); }
  for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.03})`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.6 }); }
function ribTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = '#7c8696'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  for (let v = 0; v < h; v += 32) { x.fillStyle = '#929cac'; x.fillRect(0, v, w, 14); x.fillStyle = '#626a78'; x.fillRect(0, v + 14, w, 4); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, v, w, 14); }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 3, 1); } }, { strength: 1.4 }); }
function tileTex(T, base, seed, o = {}) { const n = o.n ?? 8; return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n;
  x.fillStyle = o.grout || sh(base, 1.2); x.fillRect(0, 0, w, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 0.93 + r() * 0.14; x.fillStyle = sh(base, v); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
    hx.fillStyle = '#a0a0a0'; hx.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); } }, { strength: 1.3 }); }
function linoTex(T, base, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { x.fillStyle = [sh(base, 0.86), sh(base, 1.1), sh(base, 0.95)][Math.floor(r() * 3)]; x.beginPath(); x.ellipse(r() * w, r() * h, 1.5 + r() * 3, 1 + r() * 2, r() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); }, { strength: 0.8 }); }
// a fjord panorama (tileable along u when o.tile): sky, jagged snowy peaks with blue shade, dark-blue water, shore houses
function fjordTex(T, o = {}) { return cache(T, 'fjord' + JSON.stringify(o), () => canvasTex(T, 1024, 512, (x, w, h) => { const r = K.rng(o.seed ?? 3), P = (u) => u / w * TAU;
  const g = x.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, '#2f7ae0'); g.addColorStop(0.7, '#8cc4f4'); g.addColorStop(1, '#d8ecfa'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 5; i++) { const cx = (i + 0.3) * w / 5, cy = 40 + (i % 2) * 40; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(cx + (j - 1.5) * 34, cy + Math.abs(j - 1.5) * 8, 30 - Math.abs(j - 1.5) * 6, 0, TAU); x.fill(); } }
  const ridge = (base, amp, f, ph, rock, snow, shade, snowLine) => { const pts = []; for (let u = 0; u <= w; u += 8) { const a = P(u); let y = base - amp * (0.55 * Math.abs(Math.sin(a * f + ph)) + 0.3 * Math.abs(Math.sin(a * f * 2 + ph * 1.7)) + 0.15 * Math.abs(Math.sin(a * f * 5 + ph))); pts.push([u, y]); }
    x.fillStyle = rock; x.beginPath(); x.moveTo(0, h); pts.forEach(([u, y]) => x.lineTo(u, y)); x.lineTo(w, h); x.closePath(); x.fill();
    x.save(); x.clip(); x.fillStyle = snow; x.beginPath(); x.moveTo(0, h); pts.forEach(([u, y]) => x.lineTo(u, y)); x.lineTo(w, h); x.closePath(); x.fill();
    // shaded faces: right-hand flanks of each peak in blue
    x.fillStyle = shade; for (let i = 1; i < pts.length - 1; i++) { if (pts[i + 1][1] > pts[i][1]) { x.beginPath(); x.moveTo(pts[i][0], pts[i][1]); x.lineTo(pts[i + 1][0], pts[i + 1][1]); x.lineTo(pts[i + 1][0] - 4, h); x.lineTo(pts[i][0] - 4, h); x.fill(); } }
    x.fillStyle = rock; x.fillRect(0, snowLine, w, h); x.restore();
    x.strokeStyle = INKC; x.lineWidth = 3; x.beginPath(); pts.forEach(([u, y], i) => x[i ? 'lineTo' : 'moveTo'](u, y)); x.stroke(); };
  ridge(h * 0.5, h * 0.34, 3, 0.4, '#6a7a9a', '#f4f8fc', '#a8c0e8', h * 0.5);
  ridge(h * 0.62, h * 0.26, 2, 1.9, '#3a6a5a', '#eef4fa', '#9ab8e0', h * 0.56);
  // water
  const wg = x.createLinearGradient(0, h * 0.62, 0, h); wg.addColorStop(0, '#2a6ac8'); wg.addColorStop(1, '#173f8a'); x.fillStyle = wg; x.fillRect(0, h * 0.62, w, h * 0.38);
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (let i = 0; i < 70; i++) { const u = r() * w, v = h * 0.66 + r() * h * 0.32; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 14 + r() * 26, v); x.stroke(); }
  // green shore with little red / white houses
  x.fillStyle = '#4a9a4a'; x.beginPath(); x.moveTo(0, h * 0.64); for (let u = 0; u <= w; u += 16) x.lineTo(u, h * 0.62 - 6 - 5 * Math.sin(P(u) * 4)); x.lineTo(w, h * 0.65); x.closePath(); x.fill();
  if (o.houses !== false) for (let i = 0; i < 14; i++) { const u = (i + r() * 0.6) * w / 14, v = h * 0.62 - 4, s = 10 + r() * 6; x.fillStyle = ['#d8302a', '#f4f0e6', '#e8b030', '#d8302a'][i % 4]; x.fillRect(u, v - s, s * 1.3, s); x.strokeStyle = INKC; x.lineWidth = 2; x.strokeRect(u, v - s, s * 1.3, s);
    x.fillStyle = '#3a3040'; x.beginPath(); x.moveTo(u - 2, v - s); x.lineTo(u + s * 0.65, v - s * 1.6); x.lineTo(u + s * 1.3 + 2, v - s); x.closePath(); x.fill(); } })); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    quilt: X(quiltTex(T, '#dfe4ea', 5), { roughness: 0.8 }), quiltG: X(quiltTex(T, '#b8c8b0', 6), { roughness: 0.8 }), rib: X(ribTex(T), { roughness: 0.5, metalness: 0.2 }),
    tileB: X(tileTex(T, '#6ab8f0', 8), { roughness: 0.25 }), tileW: X(tileTex(T, '#f4f6f8', 9, { grout: '#c8d4dc' }), { roughness: 0.25 }), lino: X(linoTex(T, '#d6e4ec', 11), { roughness: 0.4 }), linoW: X(linoTex(T, '#e8dcc8', 12), { roughness: 0.45 }),
    birch: X(K.planks(T, { base: '#e8c896', n: 4, seed: 31, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.6 }), oak: X(K.planks(T, { base: '#c8945a', n: 5, seed: 32, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.6 }),
    white: S({ color: '#f6f6f2', roughness: 0.4 }), cream: S({ color: '#f4ecd8', roughness: 0.5 }), grey: S({ color: '#9aa4b2', roughness: 0.5 }), greyD: S({ color: '#4a5260', roughness: 0.5 }),
    steel: S({ color: '#b8c4d2', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#e8eef4', roughness: 0.12, metalness: 0.85 }), black: S({ color: '#26242c', roughness: 0.5 }),
    red: S({ color: '#e0302a', roughness: 0.45 }), redD: S({ color: '#a81c20', roughness: 0.5 }), heliRed: S({ color: '#e42a2a', roughness: 0.35 }), orange: S({ color: '#ff7a1c', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }),
    green: S({ color: '#2fae5a', roughness: 0.45 }), greenD: S({ color: '#1f7a42', roughness: 0.5 }), blue: S({ color: '#2a6ad8', roughness: 0.45 }), blueL: S({ color: '#8ac8f4', roughness: 0.45 }), teal: S({ color: '#2aa6a8', roughness: 0.45 }),
    pink: S({ color: '#ff8ab0', roughness: 0.5 }), purple: S({ color: '#8a4ad8', roughness: 0.5 }), brown: S({ color: '#8a5a32', roughness: 0.6 }), leaf: S({ color: '#3aa84a', roughness: 0.6 }), leafL: S({ color: '#7cc846', roughness: 0.6 }),
    glass: S({ color: '#cfeeff', roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false }), rubber: S({ color: '#2c2a30', roughness: 0.75 }), foam: S({ color: '#ffb040', roughness: 0.8 }),
    blood: S({ color: '#d8182a', roughness: 0.22, emissive: '#5a0610', emissiveIntensity: 0.5 }), lamp: basic(T, '#fffaf0'), glow: basic(T, '#fff3c8'),
  };
  M.lamp.userData.noTone = true; M.glow.userData.noTone = true; return M; }); }

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_BRIGHT = { tone: { lit: [1.58, 1.56, 1.5], shade: [0.56, 0.58, 0.66], lift: [0.02, 0.022, 0.028], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 1, 0.98],
  env: { hemi: ['#f8fbff', '#8a8a9a', 1.15], sun: ['#fffaf0', 2.6], fill: 0.4, lamps: 1, envI: 0.3, fog: ['#e4eef6', 30, 160], exp: 1.0 } };
const LIGHT_CABIN = { tone: { lit: [1.6, 1.56, 1.48], shade: [0.55, 0.58, 0.68], lift: [0.02, 0.022, 0.03], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [0.97, 0.99, 1.0],
  env: { hemi: ['#f4f8ff', '#7a8090', 1.15], sun: ['#fff6e8', 2.7], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#dfe8f2', 30, 160], exp: 1.0 } };
const LIGHT_WARMK = { tone: { lit: [1.62, 1.54, 1.4], shade: [0.56, 0.54, 0.64], lift: [0.02, 0.02, 0.026], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff8ec', '#8a7a6a', 1.15], sun: ['#fff0d8', 2.6], fill: 0.4, lamps: 1, envI: 0.28, fog: ['#f0e8dc', 30, 160], exp: 1.0 } };
const room = (T, name, LIGHT, sunDir) => { const root = new T.Group(); root.name = name; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  return { root, k, V, skip: [], lamps: [], light: JSON.parse(JSON.stringify(LIGHT)), sunDir: sunDir.normalize() }; };
const finish = (T, R, kind, update, marks, cams, extra = {}) => { const { root, light, sunDir, lamps, skip } = R; root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind, indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, marks, cams, ...extra }; return root; };
const panelScreen = (T, k, g, tex, w, h, x, y, z, skip) => { const m = k.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), x, y, z, { p: g, ink: 'none', cast: false }); m.material.userData.noTone = true; hidden(m); skip.push(m); return m; };

// ================================================================= PROPS ============================================
// the rescue Sea King: a chunky boat hull extruded from a side profile, painted white over red, nose toward +x
export function seaKing(T) { const M = mats(T), g = new T.Group(); g.name = 'seaKing'; const k = makeKit(T, g);
  const pr = [[7.6, 1.2], [7.3, 2.05], [6.4, 2.75], [5.2, 3.05], [1.5, 3.1], [0.8, 3.6], [-2.6, 3.6], [-3.4, 3.1], [-6.4, 2.75], [-8.6, 2.55], [-9.2, 4.4], [-9.9, 4.5], [-9.9, 2.2], [-8.8, 1.9], [-6.2, 1.25], [-3.2, 0.15], [5.6, 0.15], [7.2, 0.55]];
  const shp = new T.Shape(); pr.forEach(([a, b], i) => i ? shp.lineTo(a, b) : shp.moveTo(a, b)); shp.closePath();
  const L = 17.5, X0 = -9.9, H0 = 0, HH = 4.6;
  const livery = canvasTex(T, 2048, 560, (x, w, h) => { const U = (a) => (a - X0) / L * w, Vv = (b) => h - (b - H0) / HH * h;
    x.fillStyle = '#f6f6f2'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e42a2a'; x.beginPath(); x.moveTo(0, Vv(1.85)); x.lineTo(U(-6), Vv(1.5)); x.lineTo(U(6.2), Vv(1.5)); x.lineTo(w, Vv(1.9)); x.lineTo(w, h); x.lineTo(0, h); x.fill();
    x.fillRect(0, 0, U(-8.3), h);   // red tail fin
    x.fillStyle = '#ffffff'; x.fillRect(U(-9.6), Vv(3.8), U(-8.9) - U(-9.6), Vv(3.4) - Vv(3.8));
    x.fillStyle = '#17121c'; x.fillRect(U(-1.2), Vv(1.5) - 6, U(6.2) - U(-1.2), 10);
    // cockpit glass, cabin windows, door
    x.fillStyle = '#1f3f6a'; x.beginPath(); x.moveTo(U(5.3), Vv(2.95)); x.lineTo(U(6.5), Vv(2.68)); x.lineTo(U(7.25), Vv(2.0)); x.lineTo(U(5.5), Vv(2.05)); x.closePath(); x.fill();
    const gl = x.createLinearGradient(0, Vv(2.9), 0, Vv(2)); gl.addColorStop(0, 'rgba(160,210,255,.7)'); gl.addColorStop(1, 'rgba(160,210,255,0)'); x.fillStyle = gl; x.beginPath(); x.moveTo(U(5.5), Vv(2.9)); x.lineTo(U(6.3), Vv(2.7)); x.lineTo(U(6.0), Vv(2.5)); x.lineTo(U(5.45), Vv(2.62)); x.fill();
    x.fillStyle = '#1f3f6a'; for (const a of [3.2, 1.6, -1.6, -3.0]) { rr(x, U(a), Vv(2.6), U(a + 0.8) - U(a), Vv(2.0) - Vv(2.6), 14); x.fill(); }
    x.strokeStyle = '#17121c'; x.lineWidth = 5; rr(x, U(-0.6), Vv(2.75), U(1.1) - U(-0.6), Vv(0.45) - Vv(2.75), 10); x.stroke();
    x.font = FONT(78); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.fillText('REDNING', U(-4.6), Vv(0.6)); x.fillStyle = '#17121c'; x.font = FONT(44); x.fillText('330', U(-7.4), Vv(2.15)); });
  livery.wrapS = livery.wrapT = T.RepeatWrapping; livery.repeat.set(1 / L, 1 / HH); livery.offset.set(-X0 / L, -H0 / HH);
  const bodyM = new T.MeshStandardMaterial({ map: livery, roughness: 0.32 });
  const hull = k.ext(shp, 2.7, bodyM, 0, 0, 0, { bevel: 0.35, curve: 8 }); hull.castShadow = true;
  // nose and tail taper: narrower tail boom by scaling a second extrude
  // sponsons with wheels, engine humps, exhausts, rotor head
  for (const s of [-1, 1]) { const sp = k.box(1.6, 0.7, 0.8, M.heliRed, -0.2, 0.9, s * 1.8, { r: 0.3 }); k.cyl(0.32, 0.32, 0.25, M.rubber, -0.2, 0.32, s * 1.8, { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  k.cyl(0.28, 0.28, 0.2, M.rubber, 5.4, 0.25, 0, { rot: [Math.PI / 2, 0, 0], seg: 14 });
  k.box(4.2, 0.9, 1.9, M.white, -0.4, 3.9, 0, { r: 0.35 }); for (const s of [-1, 1]) { k.cyl(0.32, 0.32, 0.4, M.black, 1.9, 3.95, s * 0.6, { rot: [0, 0, Math.PI / 2], seg: 14 }); k.cyl(0.24, 0.2, 0.6, M.greyD, -2.5, 4.0, s * 0.75, { rot: [0, 0, Math.PI / 2], seg: 12 }); }
  k.cyl(0.35, 0.45, 0.6, M.greyD, -0.4, 4.55, 0, { seg: 14 });
  // winch arm over the door
  k.box(1.2, 0.18, 0.2, M.yellow, 0.3, 3.4, 1.5, { r: 0.05 });
  // main rotor: 5 blades + translucent disc; tail rotor
  const rot = new T.Group(); rot.position.set(-0.4, 4.95, 0); g.add(rot); keepAll(rot);
  k.cyl(0.4, 0.4, 0.22, M.greyD, 0, 0, 0, { p: rot, seg: 14 });
  for (let i = 0; i < 5; i++) { const b = new T.Group(); b.rotation.y = i / 5 * TAU; rot.add(b); k.box(9.4, 0.06, 0.46, M.black, 4.9, 0, 0, { p: b, r: 0.02 }); k.box(0.5, 0.065, 0.47, M.yellow, 9.3, 0, 0, { p: b, r: 0.02 }); }
  const disc = new T.Mesh(new T.CircleGeometry(9.6, 48), new T.MeshBasicMaterial({ color: '#2a2a34', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, toneMapped: false })); disc.rotation.x = -Math.PI / 2; disc.position.set(-0.4, 4.95, 0); g.add(disc); hidden(disc);
  const trot = new T.Group(); trot.position.set(-9.55, 3.9, 0.35); g.add(trot); keepAll(trot); for (let i = 0; i < 5; i++) { const b = new T.Group(); b.rotation.z = i / 5 * TAU; trot.add(b); k.box(0.16, 1.5, 0.04, M.black, 0, 0.75, 0, { p: b, r: 0.01 }); }
  const tdisc = new T.Mesh(new T.CircleGeometry(1.55, 32), new T.MeshBasicMaterial({ color: '#2a2a34', transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide, toneMapped: false })); tdisc.position.set(-9.55, 3.9, 0.4); g.add(tdisc); hidden(tdisc);
  // nose light, beacon
  k.sph(0.12, M.red, -1.2, 4.0, 0, { seg: 10 }); k.sph(0.16, M.glow, 7.0, 0.7, 0, { seg: 10 });
  noCheck(g); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); disc.castShadow = tdisc.castShadow = false;
  g.userData.set = (t) => { rot.rotation.y = -t * TAU * 1.3; trot.rotation.z = t * TAU * 4.7; };
  return g; }

// a big glass thermometer on a white board with a readout card to its right
export function thermometer(T) { const M = mats(T), g = new T.Group(); g.name = 'thermometer'; const k = makeKit(T, g);
  const H = 1.5, base = 0.18, top = 1.32, D0 = 0, D1 = 40;
  k.box(0.42, H, 0.06, M.white, 0, H / 2, 0, { r: 0.08 }); k.box(0.46, H + 0.04, 0.04, M.blue, 0, H / 2, -0.02, { r: 0.1 });
  const scale = canvasTex(T, 256, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); const Y = (d) => h - (base + (d - D0) / (D1 - D0) * (top - base)) / H * h;
    x.strokeStyle = INKC; x.fillStyle = INKC; x.font = FONT(44); x.textAlign = 'right'; x.textBaseline = 'middle';
    for (let d = D0; d <= D1; d += 2) { const big = d % 10 === 0; x.lineWidth = big ? 8 : 4; x.beginPath(); x.moveTo(w * 0.62, Y(d)); x.lineTo(w * (big ? 0.88 : 0.78), Y(d)); x.stroke(); if (big) x.fillText(String(d), w * 0.56, Y(d)); } });
  const sc = k.mesh(new T.PlaneGeometry(0.42, H), new T.MeshBasicMaterial({ map: scale, transparent: true, toneMapped: false }), -0.04, H / 2, 0.035, { ink: 'none', cast: false }); hidden(sc);
  // glass tube and bulb, the liquid column (blue = cold)
  const liqM = new T.MeshStandardMaterial({ color: '#1f6ae8', roughness: 0.25, emissive: '#0a2a7a', emissiveIntensity: 0.5 });
  k.cyl(0.045, 0.045, top - base + 0.08, M.glass, 0.1, (top + base) / 2, 0.07, { seg: 14 }); k.sph(0.095, liqM, 0.1, 0.12, 0.07, { seg: 18 });
  const col = k.cyl(0.03, 0.03, 1, liqM, 0.1, 0, 0.07, { seg: 12 }); col.userData.keep = true;
  // readout card
  const card = new T.Group(); card.position.set(0.62, H * 0.62, 0.06); g.add(card); keepAll(card);
  k.box(0.78, 0.36, 0.05, M.white, 0, 0, 0, { p: card, r: 0.06 }); k.box(0.82, 0.4, 0.03, M.blue, 0, 0, -0.02, { p: card, r: 0.08 });
  const rt = canvasTex(T, 512, 224, () => {}), rm = new T.MeshBasicMaterial({ map: rt, toneMapped: false }); const rp = k.mesh(new T.PlaneGeometry(0.72, 0.315), rm, 0, 0, 0.03, { p: card, ink: 'none', cast: false }); hidden(rp);
  let last = '';
  noCheck(g);
  g.userData.card = card;
  g.userData.set = (deg) => { const f = clamp((deg - D0) / (D1 - D0)), y1 = base + f * (top - base); col.scale.y = Math.max(0.01, y1 - base + 0.04); col.position.y = base - 0.02 + col.scale.y / 2;
    const txt = deg.toFixed(1) + '°C'; if (txt === last) return; last = txt; const x = rt.userData.ctx, w = 512, h = 224; x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.font = FONT(150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = deg < 20 ? '#1f5ad8' : '#e0302a'; x.fillText(txt, w / 2, h / 2 + 8); rt.needsUpdate = true; };
  g.userData.set(37); return g; }

// a big heart monitor: flat line and 0 before q.beatT, then a beating green trace, BEEP and a pulsing heart
export function heartMonitor(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'heartMonitor'; const k = makeKit(T, g), W = o.size ?? 0.9, H = W * 0.62;
  k.box(W + 0.16, H + 0.16, 0.16, M.cream, 0, 0, -0.06, { r: 0.05 }); k.box(W + 0.04, H + 0.04, 0.02, M.black, 0, 0, 0.02, { r: 0.01 });
  for (let i = 0; i < 4; i++) k.cyl(0.025, 0.025, 0.02, [M.green, M.yellow, M.red, M.blue][i], -W / 2 + 0.1 + i * 0.09, -H / 2 - 0.05, 0.03, { rot: [Math.PI / 2, 0, 0], seg: 10 });
  const CW = 1024, CH = Math.round(1024 * 0.62), tex = canvasTex(T, CW, CH, () => {}); const scr = k.mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, 0.035, { ink: 'none', cast: false }); hidden(scr); scr.material.userData.noTone = true;
  const ecg = (p) => { p = fract(p); const bump = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w)); return bump(0.18, 0.025, 0.12) - bump(0.36, 0.008, 0.12) + bump(0.4, 0.012, 0.95) - bump(0.44, 0.01, 0.28) + bump(0.66, 0.04, 0.22); };
  let last = '';
  g.userData.set = (t, q = {}) => { const beatT = q.beatT ?? -1e9, on = t >= beatT, f = Math.round(t * 30); const key = f + '|' + on; if (key === last) return; last = key;
    const x = tex.userData.ctx, w = CW, h = CH; x.fillStyle = '#04241a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(80,255,170,.13)'; x.lineWidth = 2; for (let u = 0; u < w; u += 40) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 40) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
    const tw = w * 0.7, base = h * 0.56, amp = h * 0.38, bps = (q.bpm ?? 72) / 60, sweep = fract(t * 0.42) * tw;
    x.lineWidth = 10; x.strokeStyle = '#5cffb0'; x.shadowColor = '#5cffb0'; x.shadowBlur = 18; x.beginPath();
    for (let u = 0; u <= tw; u += 3) { const tu = t - ((sweep - u + tw) % tw) / tw / 0.42; const yv = tu >= beatT ? ecg((tu - beatT) * bps + 0.25) : 0; const y = base - yv * amp; if (Math.abs(u - sweep) < 12) { x.stroke(); x.beginPath(); continue; } x[u ? 'lineTo' : 'moveTo'](20 + u, y); }
    x.stroke(); x.shadowBlur = 0;
    // readout: HR number and a heart
    x.fillStyle = 'rgba(92,255,176,.18)'; x.fillRect(tw + 40, 30, w - tw - 70, h - 60);
    x.font = FONT(56); x.textAlign = 'center'; x.fillStyle = '#5cffb0'; x.fillText('HR', tw + 40 + (w - tw - 70) / 2, 110);
    const bpm = on ? Math.round(clamp((t - beatT) / 0.6) * (q.bpm ?? 72)) : 0; x.font = FONT(170); x.fillStyle = on ? '#5cffb0' : '#ff5a4a'; x.fillText(String(bpm), tw + 40 + (w - tw - 70) / 2, 300);
    const pulse = on ? Math.exp(-fract((t - beatT) * bps) * 6) : 0; heartPath(x, tw + 40 + (w - tw - 70) / 2, 470, 70 * (1 + 0.25 * pulse)); x.fillStyle = on ? '#ff3a4a' : '#5a3a40'; x.fill(); x.lineWidth = 8; x.strokeStyle = INKC; x.stroke();
    if (on && t - beatT < 1.4) { const k2 = clamp((t - beatT) / 0.12); x.font = FONT(150); x.textAlign = 'center'; x.lineWidth = 26; x.strokeStyle = INKC; x.fillStyle = '#ffd23a'; x.save(); x.translate(tw / 2, h * 0.22); x.scale(0.6 + 0.4 * k2, 0.6 + 0.4 * k2); x.strokeText('BEEP!', 0, 50); x.fillText('BEEP!', 0, 50); x.restore(); }
    tex.needsUpdate = true; };
  noCheck(g); g.userData.set(0, {}); g.userData.W = W; g.userData.H = H; return g; }

export function coffee(T) { const M = mats(T), g = new T.Group(); g.name = 'coffee'; const k = makeKit(T, g);
  k.cyl(0.05, 0.038, 0.15, M.white, 0, 0.075, 0, { seg: 18 }); k.cyl(0.052, 0.046, 0.06, M.brown, 0, 0.075, 0, { seg: 18 }); k.cyl(0.056, 0.056, 0.022, M.white, 0, 0.158, 0, { seg: 18 }); k.cyl(0.03, 0.05, 0.018, M.white, 0, 0.176, 0, { seg: 18 });
  noCheck(g); return g; }

export function heartPop(T) { const tex = cache(T, 'heartPopTex', () => canvasTex(T, 256, 256, (x, w, h) => { heartPath(x, w / 2, h / 2 + 10, 92); x.fillStyle = '#ff3a5a'; x.fill(); x.lineWidth = 16; x.strokeStyle = INKC; x.stroke();
  x.beginPath(); x.ellipse(w / 2 - 44, h / 2 - 30, 18, 11, -0.6, 0, TAU); x.fillStyle = 'rgba(255,255,255,.75)'; x.fill(); }));
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.scale.set(0.3, 0.3, 1); s.renderOrder = 40; hidden(s); s.userData.base = s.scale.clone(); return s; }

export function walkFrame(T) { const M = mats(T), g = new T.Group(); g.name = 'walkFrame'; const k = makeKit(T, g);
  for (const sx of [-0.27, 0.27]) { for (const sz of [-0.2, 0.2]) { k.cyl(0.016, 0.016, 0.84, M.chrome, sx, 0.42, sz, { seg: 8 }); k.cyl(0.026, 0.026, 0.05, M.rubber, sx, 0.025, sz, { seg: 8 }); }
    k.cyl(0.016, 0.016, 0.42, M.chrome, sx, 0.84, 0, { rot: [Math.PI / 2, 0, 0], seg: 8 }); k.cyl(0.024, 0.024, 0.16, M.blue, sx, 0.85, 0.05, { rot: [Math.PI / 2, 0, 0], seg: 8 }); k.cyl(0.014, 0.014, 0.4, M.chrome, sx, 0.3, 0, { rot: [Math.PI / 2, 0, 0], seg: 8 }); }
  k.cyl(0.016, 0.016, 0.54, M.chrome, 0, 0.84, 0.2, { rot: [0, 0, Math.PI / 2], seg: 8 }); noCheck(g); return g; }

export function foilBlanket(T, o = {}) { const g = new T.Group(); g.name = 'foil'; const w = o.w ?? 1.2, d = o.d ?? 0.8;
  const geo = new T.PlaneGeometry(w, d, 24, 16); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, 0.03 * Math.sin(x * 23 + z * 7) + 0.02 * Math.sin(z * 31 - x * 11) + 0.12 * Math.exp(-((z / (d * 0.32)) ** 2))); } geo.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ color: '#ffc838', roughness: 0.22, metalness: 0.75, side: T.DoubleSide, emissive: '#5a3a00', emissiveIntensity: 0.25 }); const me = new T.Mesh(geo, m); me.castShadow = true; g.add(me); noCheck(g); return g; }

// ================================================================= SETS =============================================
// ---- the helicopter cabin ----
export function heliCabin(T, o = {}) { const M = mats(T), R = room(T, 'heliCabin', LIGHT_CABIN, new T.Vector3(0.35, 0.8, 0.5)), { root, k, V, skip, lamps } = R;
  const XL = -3.4, XR = 3.4, ZB = -1.15, HC = 2.0;
  k.box(7.4, 0.1, 5, M.rib, 0, -0.05, 1.3, { r: 0, uv: 1.2, cls: 'silhouette' });
  for (const z of [-0.6, 0.6]) k.box(6.8, 0.03, 0.06, M.yellow, 0, 0.015, z, { r: 0.005 });
  // back wall (quilted) with three windows (fjord view slides past), a ceiling with pipes, end bulkheads
  k.box(7.2, HC, 0.12, M.quilt, 0, HC / 2, ZB, { r: 0, uv: 1.0, cls: 'silhouette' });
  k.box(7.2, 0.14, 1.6, M.quilt, 0, HC + 0.07, -0.35, { r: 0, uv: 1.0, cls: 'silhouette' });
  for (const z of [-0.85, -0.6]) k.cyl(0.035, 0.035, 7, M.steel, 0, HC - 0.1, z, { rot: [0, 0, Math.PI / 2], seg: 8 });
  k.cyl(0.05, 0.05, 7, M.yellow, 0, HC - 0.16, -0.35, { rot: [0, 0, Math.PI / 2], seg: 8 });
  for (let i = 0; i < 6; i++) { const x = -2.8 + i * 1.12; k.mesh(new T.TorusGeometry(0.08, 0.018, 6, 16, Math.PI), M.black, x, HC - 0.3, -0.1, { rot: [0, 0, Math.PI] }); }
  const viewT = fjordTex(T, { seed: 5 }); viewT.wrapS = T.RepeatWrapping; const views = [];
  for (const wx of [-2.2, 0.0, 2.2]) { const fr = k.box(1.0, 0.78, 0.1, M.grey, wx, 1.38, ZB + 0.08, { r: 0.18 }); k.box(0.86, 0.64, 0.04, M.black, wx, 1.38, ZB + 0.13, { r: 0.14 });
    const t = viewT.clone(); t.needsUpdate = true; t.wrapS = T.RepeatWrapping; t.repeat.set(0.42, 0.75); t.offset.set(0, 0.15); views.push({ t, wx });
    const v = k.mesh(new T.PlaneGeometry(0.82, 0.6), new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false }), wx, 1.38, ZB + 0.16, { ink: 'none', cast: false }); hidden(v); skip.push(v);
    const gl = k.mesh(new T.PlaneGeometry(0.82, 0.6), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, toneMapped: false, depthWrite: false }), wx, 1.38, ZB + 0.17, { ink: 'none', cast: false }); hidden(gl); skip.push(gl); }
  // red troop seats under the windows
  for (const sx of [-2.2, 0.0, 2.2]) { const g = k.group(sx, 0, ZB + 0.3, 0); k.cyl(0.02, 0.02, 1.6, M.steel, 0, 0.42, 0.18, { p: g, rot: [0, 0, Math.PI / 2], seg: 8 }); k.box(1.5, 0.06, 0.4, M.red, 0, 0.44, 0.0, { p: g, r: 0.02 }); k.box(1.5, 0.45, 0.04, M.red, 0, 0.74, -0.18, { p: g, r: 0.02 });
    for (let i = 0; i < 4; i++) k.box(0.04, 0.46, 0.045, M.redD, -0.56 + i * 0.37, 0.74, -0.15, { p: g, r: 0.01 }); for (const lx of [-0.7, 0.7]) k.cyl(0.018, 0.018, 0.44, M.steel, lx, 0.22, 0.16, { p: g, seg: 6 }); }
  // equipment: oxygen bottles, orange bags, yellow defibrillator, rescue strops
  { const g = k.group(-3.0, 0, ZB + 0.3, 0); for (const z of [-0.05, 0.25]) { k.cyl(0.11, 0.11, 0.9, M.green, 0, 0.45, z, { p: g, seg: 14 }); k.sph(0.11, M.green, 0, 0.9, z, { p: g, seg: 12 }); k.cyl(0.04, 0.04, 0.1, M.chrome, 0, 1.02, z, { p: g, seg: 8 }); }
    k.box(0.3, 0.05, 0.5, M.black, 0, 0.6, 0.1, { p: g, r: 0.01 }); }
  { const g = k.group(3.05, 0, ZB + 0.55, -0.2); k.box(0.62, 0.42, 0.4, M.orange, 0, 0.21, 0, { p: g, r: 0.08 }); k.box(0.5, 0.06, 0.42, M.black, 0, 0.36, 0, { p: g, r: 0.02 }); k.box(0.5, 0.34, 0.34, M.orange, 0.05, 0.6, 0, { p: g, r: 0.08 }); k.box(0.2, 0.2, 0.02, M.white, 0.05, 0.62, 0.18, { p: g, r: 0.01 }); k.box(0.06, 0.16, 0.021, M.red, 0.05, 0.62, 0.19, { p: g, r: 0 }); k.box(0.16, 0.06, 0.021, M.red, 0.05, 0.62, 0.19, { p: g, r: 0 }); }
  // the bulkhead at the head end (left): a door frame toward the cockpit, a fire extinguisher, a first-aid cabinet
  k.box(0.12, HC, 2.6, M.quiltG, XL, HC / 2, 0.15, { r: 0, cls: 'silhouette' }); k.box(0.14, 1.6, 0.8, M.greyD, XL + 0.02, 0.85, 0.65, { r: 0.04 }); k.cyl(0.08, 0.08, 0.45, M.red, XL + 0.18, 0.5, -0.6, { seg: 12 });
  k.box(0.1, 0.5, 0.6, M.white, XL + 0.08, 1.45, -0.55, { r: 0.04 }); k.box(0.02, 0.18, 0.06, M.red, XL + 0.14, 1.45, -0.55, { r: 0 }); k.box(0.02, 0.06, 0.18, M.red, XL + 0.14, 1.45, -0.55, { r: 0 });
  // the stretcher (orange scoop) along x, head toward -x
  const SY = 0.11; k.box(2.0, 0.06, 0.6, M.orange, 0, 0.06, 0, { r: 0.03 }); for (const z of [-0.3, 0.3]) k.cyl(0.03, 0.03, 2.1, M.chrome, 0, 0.09, z, { rot: [0, 0, Math.PI / 2], seg: 8 });
  for (const x of [-0.4, 0.5]) k.box(0.08, 0.02, 0.66, M.black, x, 0.1, 0, { r: 0.005 });
  // the defibrillator by her head
  { const g = k.group(-1.55, 0, 0.62, 0.5); k.box(0.42, 0.18, 0.32, M.yellow, 0, 0.09, 0, { p: g, r: 0.04 }); k.box(0.2, 0.01, 0.12, M.black, -0.06, 0.185, 0.0, { p: g, r: 0 }); k.cyl(0.03, 0.03, 0.02, M.green, 0.12, 0.19, 0, { p: g, seg: 10 }); }
  // overhead lamps
  for (const x of [-1.6, 1.6]) { k.box(0.8, 0.05, 0.3, M.grey, x, HC - 0.03, 0.2, { r: 0.02 }); const p = k.mesh(new T.PlaneGeometry(0.7, 0.22), M.lamp, x, HC - 0.06, 0.2, { ink: 'none', cast: false }); p.rotation.x = Math.PI / 2; hidden(p); skip.push(p); }
  { const L = new T.PointLight('#fff6e8', 2.6, 7, 1.5); L.position.set(0, 1.7, 0.6); L.userData.k = 2.6; root.add(L); lamps.push(L); }
  const update = (t, s, q = {}) => { for (const v of views) v.t.offset.x = fract(t * 0.07 + v.wx * 0.05); };
  return finish(T, R, 'heliCabin', update, { stretcher: V(0.05, 0, 0), seat: SY, head: V(-0.85, 0.2, 0), chest: V(-0.25, 0, -0.66), headEnd: V(-1.5, 0, -0.18), thermo: V(-0.55, 0, 0.55) },
    { front: { p: V(1.6, 1.5, 2.4), l: V(-0.4, 0.6, -0.1) } }); }

// ---- the fjord flight (outdoor) ----
function ranges(T, p, list) { const geos = []; const SUN = new T.Vector3(-0.45, 0.65, 0.6).normalize(), lit = new T.Color('#ffffff'), shd = new T.Color('#a6c0ea');
  for (const o of list) { const r = K.rng(o.seed), rock = new T.Color(o.tint || '#6a7a9a'), snow = new T.Color('#f6f9fd'), green = new T.Color(o.green || '#4a8a4a');
    for (let i = 0; i < o.n; i++) { const tt = (i / (o.n - 1) - 0.5) * o.len + (r() - 0.5) * o.len / o.n, hh = o.hMin + r() * (o.hMax - o.hMin), rad = hh * (1.0 + r() * 0.7);
      const g = new T.ConeGeometry(rad, hh, 9 + Math.floor(r() * 4), 7).toNonIndexed(); g.translate(0, hh / 2, 0); const P = g.attributes.position;
      const h2 = (a, b) => fract(Math.sin(a * 12.9898 + b * 78.233 + o.seed) * 43758.5453);
      for (let q = 0; q < P.count; q++) { const y = P.getY(q), key = Math.round(P.getX(q) * 2) * 7 + Math.round(P.getZ(q) * 2) * 13 + Math.round(y * 2); const j = (h2(key, 1) - 0.5) * rad * 0.35 * (1 - y / hh * 0.8);
        P.setXYZ(q, P.getX(q) + j, y + (y > 1 && y < hh - 1 ? (h2(key, 3) - 0.5) * hh * 0.16 : 0), P.getZ(q) + (h2(key, 9) - 0.5) * rad * 0.3 * (1 - y / hh)); }
      g.computeVertexNormals(); const N = g.attributes.normal, col = new Float32Array(P.count * 3);
      for (let q = 0; q < P.count; q += 3) { const n = new T.Vector3((N.getX(q) + N.getX(q + 1) + N.getX(q + 2)) / 3, (N.getY(q) + N.getY(q + 1) + N.getY(q + 2)) / 3, (N.getZ(q) + N.getZ(q + 1) + N.getZ(q + 2)) / 3), ym = (P.getY(q) + P.getY(q + 1) + P.getY(q + 2)) / 3 / hh;
        const sn = (n.y > 0.42 - 0.3 * ym && ym > (o.snowLine ?? 0.3)) || ym > 0.7, gr = !sn && ym < 0.22, l = sstep(-0.05, 0.3, n.dot(SUN)); const c = (sn ? snow : gr ? green : rock).clone().multiply(lit.clone().lerp(shd, 1 - l));
        for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (q + v) * 3); }
      g.setAttribute('color', new T.BufferAttribute(col, 3)); g.scale(1 + r() * 0.6, 1, 0.7 + r() * 0.4); g.rotateY(r() * TAU); g.translate(o.cx + tt, -hh * 0.04, o.cz + (r() - 0.5) * o.depth); geos.push(g); } }
  const keys = ['position', 'normal', 'color']; let n = 0; for (const g of geos) n += g.attributes.position.count; const out = new T.BufferGeometry();
  for (const kk of keys) { const s = geos[0].attributes[kk].itemSize, a = new Float32Array(n * s); let off = 0; for (const g of geos) { a.set(g.attributes[kk].array, off); off += g.attributes[kk].array.length; } out.setAttribute(kk, new T.BufferAttribute(a, s)); }
  bakeInkNormals(out, 'box'); out.attributes.inkN.array.fill(0);
  const m = new T.Mesh(out, new T.MeshBasicMaterial({ vertexColors: true, fog: true })); m.userData.inkClass = 'silhouette'; m.userData.noFit = true; m.userData.keep = true; m.userData.noCheck = true; p.add(m); return m; }
export function heliFlight(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'heliFlight'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  const sea = K.makeSea(T, { size: 5000, color: '#2a64c0', deep: '#1a3f8e', crestC: '#eaf6ff', seed: 12 }); sea.userData.noCheck = true; sea.userData.noFit = true; root.add(sea); skip.push(sea);
  const mtn = ranges(T, root, [{ seed: 3, n: 26, cx: 200, cz: -1150, len: 4200, depth: 300, hMin: 260, hMax: 520, tint: '#6a7898' }, { seed: 7, n: 22, cx: 400, cz: 1200, len: 4200, depth: 300, hMin: 240, hMax: 480, tint: '#6a7898' },
    { seed: 11, n: 16, cx: 900, cz: -2200, len: 5200, depth: 400, hMin: 420, hMax: 760, tint: '#8a9ab8', snowLine: 0.15 }, { seed: 17, n: 30, cx: 300, cz: -520, len: 3600, depth: 120, hMin: 50, hMax: 120, tint: '#5a7a5a', green: '#3f8a3a', snowLine: 0.75 }]); skip.push(mtn);
  // green shore strips with houses and birches
  const shoreM = new T.MeshStandardMaterial({ color: '#4f9a3a', roughness: 0.9 }), r = K.rng(21);
  for (const [z, s] of [[-420, 1], [520, -1]]) { const g = k.box(4000, 3, 90, shoreM, 300, -0.5, z, { r: 0, cls: 'silhouette', cast: false }); g.userData.noCheck = true;
    for (let i = 0; i < 46; i++) { const x = -900 + i * 52 + r() * 30, zz = z + s * (30 - r() * 20), hc = ['#d8302a', '#f4f0e6', '#e8b030', '#d8302a', '#3a6ad0'][i % 5];
      const hg = k.group(x, 1, zz, r() * 0.6); k.box(9, 6, 7, new T.MeshStandardMaterial({ color: hc, roughness: 0.7 }), 0, 3, 0, { p: hg, r: 0.2 }); const roof = k.box(10, 1.2, 8.4, M.greyD, 0, 6.6, 0, { p: hg, r: 0.3 });
      for (let j = 0; j < 3; j++) { k.cyl(0, 4.5, 14, M.greenD, x + 12 + j * 7, 8, zz + s * 10 - j * 3, { seg: 6 }); } } }
  const heli = seaKing(T); heli.scale.setScalar(1); root.add(heli); keepAll(heli);
  const heliAt = (t) => V(-120 + 52 * (t - 30), 55 + 1.2 * Math.sin(t * 0.9), 40 + 6 * Math.sin(t * 0.33));
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t) => { sea.userData.U.uT.value = t; const p = heliAt(t); heli.position.copy(p); heli.rotation.set(0.04 * Math.sin(t * 1.1), 0.02 * Math.sin(t * 0.5), -0.09 + 0.02 * Math.sin(t * 0.8)); heli.userData.set(t); };
  update(30);
  root.userData = { kind: 'heliFlight', skipTone: skip, fog: ['#cfe0f2', 300, 4200], update, heli, heliAt, marks: {}, cams: {} };
  return root; }

// ---- the operating theatre (hospital.js theatre + bypass machine + big monitor + bigger clock) ----
function bypassMachine(T) { const M = mats(T), g = new T.Group(); g.name = 'bypass'; const k = makeKit(T, g);
  k.box(1.3, 0.9, 0.7, M.white, 0, 0.55, 0, { r: 0.05 }); k.box(1.34, 0.08, 0.74, M.blueL, 0, 1.03, 0, { r: 0.03 }); k.box(1.2, 0.3, 0.02, M.greyD, 0, 0.55, 0.36, { r: 0.01 });
  for (const sx of [-0.55, 0.55]) for (const sz of [-0.28, 0.28]) k.cyl(0.05, 0.05, 0.06, M.rubber, sx, 0.05, sz, { rot: [Math.PI / 2, 0, 0], seg: 10 });
  // four roller pumps on top: drums with clear lids and rollers (keep: they spin)
  const rollers = [];
  for (let i = 0; i < 4; i++) { const x = -0.48 + i * 0.32; k.cyl(0.13, 0.13, 0.14, M.steel, x, 1.14, 0.05, { seg: 20 }); const r = new T.Group(); r.position.set(x, 1.22, 0.05); g.add(r); keepAll(r);
    k.box(0.22, 0.04, 0.05, M.chrome, 0, 0, 0, { p: r, r: 0.01 }); for (const s of [-1, 1]) k.cyl(0.03, 0.03, 0.05, M.yellow, s * 0.1, 0.0, 0, { p: r, seg: 10 }); rollers.push(r);
    k.cyl(0.14, 0.14, 0.1, M.glass, x, 1.24, 0.05, { seg: 20 }); k.box(0.2, 0.06, 0.02, M.black, x, 0.88, 0.37, { r: 0.01 }); }
  // the oxygenator: a clear reservoir with red blood on a mast, a heater-cooler box with a blue display
  k.cyl(0.02, 0.02, 1.0, M.chrome, 0.75, 1.5, 0, { seg: 8 }); k.cyl(0.11, 0.11, 0.34, M.glass, 0.75, 1.6, 0.06, { seg: 16 }); k.cyl(0.095, 0.095, 0.24, M.blood, 0.75, 1.56, 0.06, { seg: 16 });
  k.cyl(0.09, 0.09, 0.22, M.white, 0.75, 1.22, 0.06, { seg: 14 });
  const dispT = canvasTex(T, 512, 192, (x, w, h) => { x.fillStyle = '#062038'; x.fillRect(0, 0, w, h); x.font = FONT(84); x.textAlign = 'center'; x.fillStyle = '#5cd8ff'; x.fillText('FLOW 4.5', w / 2, 120); });
  k.box(0.56, 0.24, 0.06, M.greyD, -0.2, 1.42, -0.1, { r: 0.02 }); const d = k.mesh(new T.PlaneGeometry(0.5, 0.18), new T.MeshBasicMaterial({ map: dispT, toneMapped: false }), -0.2, 1.42, -0.065, { ink: 'none', cast: false }); hidden(d);
  k.cyl(0.015, 0.015, 0.4, M.chrome, -0.2, 1.2, -0.12, { seg: 6 });
  noCheck(g); g.userData.set = (t) => rollers.forEach((r, i) => { r.rotation.y = t * 5 + i; }); return g; }
export function theatre99(T, o = {}) { const OR = HO.theatre(T, {}), U0 = OR.userData; const M = mats(T), k = makeKit(T, OR), V = (x, y, z) => new T.Vector3(x, y, z);
  // hide the stock small monitor (it beats all the time); ours shows the flat line
  OR.traverse(q => { if (q.isGroup && Math.abs(q.position.x + 1.75) < 0.01 && Math.abs(q.position.z + 1.2) < 0.01) q.visible = false; });
  OR.userData = U0; U0.clock.scale.setScalar(1.45); U0.clock.position.set(-2.15, 2.95, -3.6 + 0.13);
  // swing the two lamp heads up and out so they frame the table instead of hiding the clock and the faces
  if (U0.lampHeads && U0.lampHeads.length === 2) { U0.lampHeads[0].position.set(-0.45, 3.02, 0.2); U0.lampHeads[0].rotation.set(-0.3, 0, 0.32); U0.lampHeads[1].position.set(0.5, 3.02, 0.25); U0.lampHeads[1].rotation.set(-0.3, 0, -0.32); }
  const BP = bypassMachine(T); BP.position.set(2.15, 0, -0.95); BP.rotation.y = -0.75; OR.add(BP); keepAll(BP);
  // red tubes from the pumps to the table side (static, sagging), with a slow flow stripe
  const flowT = canvasTex(T, 256, 32, (x, w, h) => { x.fillStyle = '#d0162a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff5a6a'; for (let u = 0; u < w; u += 64) x.fillRect(u, 6, 24, 8); }); flowT.wrapS = T.RepeatWrapping; flowT.repeat.set(6, 1);
  const tubeM = new T.MeshStandardMaterial({ map: flowT, roughness: 0.2, emissive: '#4a0610', emissiveIntensity: 0.4 });
  BP.updateMatrixWorld(true); OR.updateMatrixWorld(true);
  const pw = (x, y, z) => OR.worldToLocal(BP.localToWorld(V(x, y, z)));
  for (const [a, b, sag] of [[pw(-0.48, 1.2, 0.2), V(0.36, 0.98, -0.35), 0.35], [pw(-0.16, 1.2, 0.2), V(0.36, 0.98, -0.1), 0.45], [pw(0.75, 1.4, 0.15), V(0.36, 0.98, 0.15), 0.3]]) {
    const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const tb = k.tube([a.toArray(), a.clone().lerp(mid, 0.5).add(V(0, -sag * 0.3, 0)).toArray(), mid.toArray(), mid.clone().lerp(b, 0.5).toArray(), b.toArray()], 0.022, tubeM, { segs: 40, radial: 8 }); tb.userData.keep = true; tb.userData.noCheck = true; }
  // the big monitor on a boom at the head end, left of the table
  const MON = heartMonitor(T, { size: 0.95 }); MON.position.set(-1.45, 2.3, -1.5); MON.rotation.y = 0.32; OR.add(MON); keepAll(MON);
  k.cyl(0.035, 0.035, 2.0, M.steel, -1.45, 3.35, -1.65, { seg: 8 }); k.box(0.12, 0.12, 0.3, M.steel, -1.45, 2.3, -1.63, { r: 0.02 });
  OR.userData.skipTone.push(MON);
  // a surgical drape over the patient (chest to feet), set on the table; shots toggle .visible
  const DR = new T.Group(); DR.position.set(0, 0.92, 0.42); OR.add(DR); keepAll(DR); const drM = new T.MeshStandardMaterial({ color: '#3aa8b8', roughness: 0.85 });
  k.box(0.86, 0.2, 1.5, drM, 0, 0.14, 0, { p: DR, r: 0.08 }); k.box(0.92, 0.36, 0.05, drM, 0, 0.0, -0.76, { p: DR, r: 0.02 }); for (const s of [-1, 1]) k.box(0.04, 0.3, 1.5, drM, s * 0.45, -0.02, 0, { p: DR, r: 0.02 });
  noCheck(DR); U0.drape = DR;
  const base = U0.update;
  U0.update = (t, s, q = {}) => { base(t, s, q); BP.userData.set(t); flowT.offset.x = -t * 0.6; MON.userData.set(t, { beatT: q.beatT ?? 1e9, bpm: q.bpm ?? 72 }); };
  U0.monitor = MON;
  Object.assign(U0.marks, { ring0: V(-0.82, 0, -0.25), ring1: V(0.82, 0, -0.2), ring2: V(-0.55, 0, -1.5), ring3: V(0.55, 0, -1.5), ring4: V(-1.5, 0, 0.75), ring5: V(1.5, 0, 0.8),
    door: V(-3.6, 0, -2.9), clock: U0.clock.position.clone(), monitorFront: V(-0.55, 0, -0.55), monitorC: V(-1.45, 2.3, -1.5), clockC: U0.clock.position.clone() });
  return OR; }

// ---- the cold explainer stage ----
function brainTex(T, warm) { return canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); const r = K.rng(warm ? 3 : 4);
  x.strokeStyle = 'rgba(120,40,60,.55)'; x.lineWidth = 10; for (let i = 0; i < 46; i++) { let u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); for (let j = 0; j < 6; j++) { u += (r() - 0.5) * 70; v += (r() - 0.5) * 70; x.quadraticCurveTo(u + (r() - 0.5) * 40, v + (r() - 0.5) * 40, u, v); } x.stroke(); }
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 4; for (let i = 0; i < 30; i++) { let u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 20, v - 30, u + 50, v - 10); x.stroke(); } }); }
function brainFaceTex(T) { return canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 16;
  for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * 92, 96, 34, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); }
  x.beginPath(); x.arc(w / 2, 150, 34, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke(); x.fillStyle = 'rgba(255,120,150,.6)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 150, 150, 30, 18, 0, 0, TAU); x.fill(); } }); }
function snowflakeTex(T) { return cache(T, 'flakeTex', () => canvasTex(T, 256, 256, (x, w, h) => { x.translate(w / 2, h / 2); for (const [lw, col] of [[30, INKC], [14, '#ffffff']]) { x.strokeStyle = col; x.lineWidth = lw;
  for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -96); x.moveTo(0, -56); x.lineTo(-28, -82); x.moveTo(0, -56); x.lineTo(28, -82); x.stroke(); x.restore(); } } })); }
export function brainStage(T, o = {}) { const M = mats(T), ST = HO.studio(T, { a: '#8ad8ff', b: '#b8ecff', floor: '#bfe6ff' }), U = ST.userData, k = makeKit(T, ST), V = (x, y, z) => new T.Vector3(x, y, z);
  // the tank: steel frame, glass walls, rising water with floating ice cubes, a pedestal and the brain
  const TK = new T.Group(); TK.position.set(-0.55, 0.24, 0); ST.add(TK); keepAll(TK); const W = 1.3, D = 0.9, H = 1.25;
  k.box(W + 0.16, 0.18, D + 0.16, M.greyD, 0, 0.09, 0, { p: TK, r: 0.04 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.07, H, 0.07, M.steel, sx * W / 2, 0.18 + H / 2, sz * D / 2, { p: TK, r: 0.02 });
  k.box(W + 0.1, 0.06, 0.07, M.steel, 0, 0.18 + H, D / 2, { p: TK, r: 0.02 }); k.box(W + 0.1, 0.06, 0.07, M.steel, 0, 0.18 + H, -D / 2, { p: TK, r: 0.02 });
  const gl = k.box(W, H, D, M.glass, 0, 0.18 + H / 2, 0, { p: TK, r: 0.01, ink: 'none', cast: false }); gl.userData.noCheck = true;
  const waterM = new T.MeshStandardMaterial({ color: '#1f78e8', roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false, emissive: '#0a3a8a', emissiveIntensity: 0.3 });
  const water = new T.Mesh(new T.BoxGeometry(W - 0.04, 1, D - 0.04), waterM); water.renderOrder = 3; TK.add(water); hidden(water);
  const surfM = new T.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0.85, toneMapped: false, depthWrite: false }); const surf = new T.Mesh(new T.BoxGeometry(W - 0.03, 0.035, D - 0.03), surfM); TK.add(surf); hidden(surf);
  const iceM = new T.MeshStandardMaterial({ color: '#eaf8ff', roughness: 0.1, transparent: true, opacity: 0.85 }); const cubes = [];
  for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.BoxGeometry(0.16, 0.14, 0.16), iceM); TK.add(c); cubes.push({ c, x: -0.45 + (i % 3) * 0.42 + (i > 2 ? 0.18 : 0), z: (i > 2 ? 0.22 : -0.22), ph: i * 1.3 }); c.castShadow = false; noCheck(c); }
  k.cyl(0.16, 0.2, 0.32, M.white, 0, 0.34, 0, { p: TK, seg: 18 });
  // the brain: two bumpy hemispheres and a stem; colour lerps warm -> icy
  const brainG = new T.Group(); brainG.position.set(0, 0.86, 0); brainG.scale.setScalar(1.3); TK.add(brainG); keepAll(brainG);
  const bm = new T.MeshStandardMaterial({ map: brainTex(T, true), color: '#ff9a7a', roughness: 0.45, emissive: new T.Color('#ff5a3a'), emissiveIntensity: 0.25 });
  for (const s of [-1, 1]) { const geo = new T.SphereGeometry(0.27, 40, 28); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const v = new T.Vector3(P.getX(i), P.getY(i), P.getZ(i)); const n = 1 + 0.06 * Math.sin(v.x * 40 + v.y * 23) * Math.sin(v.z * 37 - v.y * 19); v.multiplyScalar(n); P.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); geo.scale(0.82, 0.88, 1.18); const m = k.mesh(geo, bm, s * 0.115, 0, 0, { p: brainG, ink: 'none' }); }
  k.cyl(0.06, 0.04, 0.22, bm, 0, -0.27, -0.08, { p: brainG, seg: 12, rot: [0.3, 0, 0] });
  const face = k.mesh(new T.PlaneGeometry(0.42, 0.21), new T.MeshBasicMaterial({ map: brainFaceTex(T), transparent: true, toneMapped: false, depthWrite: false }), 0, -0.02, 0.33, { p: brainG, ink: 'none', cast: false }); hidden(face); face.renderOrder = 5;
  const flake = k.mesh(new T.PlaneGeometry(0.26, 0.26), new T.MeshBasicMaterial({ map: snowflakeTex(T), transparent: true, toneMapped: false, depthWrite: false }), 0.16, 0.2, 0.3, { p: brainG, ink: 'none', cast: false }); hidden(flake); flake.renderOrder = 6;
  // the heart icon beside the tank (extruded, chunky)
  const hs = new T.Shape(); { const s = 0.3; hs.moveTo(0, -0.55 * s); hs.bezierCurveTo(-1.05 * s, 0.15 * s, -0.5 * s, 1.0 * s, 0, 0.38 * s); hs.bezierCurveTo(0.5 * s, 1.0 * s, 1.05 * s, 0.15 * s, 0, -0.55 * s); }
  const HG = new T.Group(); HG.position.set(0.62, 1.12, 0.25); ST.add(HG); keepAll(HG); const hm = new T.MeshStandardMaterial({ color: '#ff3a4a', roughness: 0.35, emissive: new T.Color('#7a0a1a'), emissiveIntensity: 0.4 });
  const heartM = k.ext(hs, 0.16, hm, 0, 0, 0, { p: HG, bevel: 0.05, curve: 16 }); k.box(0.05, 0.82, 0.05, M.steel, 0, -0.56, -0.05, { p: HG, r: 0.01 }); k.cyl(0.18, 0.22, 0.08, M.steel, 0, -0.95, -0.05, { p: HG, seg: 16 });
  // the OXYGEN NEEDED meter: a tall battery-style gauge
  const MG = new T.Group(); MG.position.set(-1.85, 0.24, -0.25); MG.rotation.y = 0.25; ST.add(MG); keepAll(MG); const MW = 0.62, MH = 1.55;
  k.box(MW + 0.12, MH + 0.12, 0.14, M.white, 0, MH / 2 + 0.1, 0, { p: MG, r: 0.06 }); k.box(MW + 0.18, MH + 0.18, 0.1, M.blue, 0, MH / 2 + 0.1, -0.03, { p: MG, r: 0.08 });
  const titleT = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.font = FONT(96); x.textAlign = 'center'; x.fillStyle = INKC; x.fillText('OXYGEN', w / 2, 100); x.font = FONT(74); x.fillStyle = '#2a6ad8'; x.fillText('NEEDED', w / 2, 200); });
  const tp = k.mesh(new T.PlaneGeometry(MW, MW / 2), new T.MeshBasicMaterial({ map: titleT, toneMapped: false }), 0, MH - 0.08, 0.075, { p: MG, ink: 'none', cast: false }); hidden(tp);
  k.box(MW - 0.1, MH - 0.48, 0.02, M.greyD, 0, 0.1 + (MH - 0.42) / 2, 0.07, { p: MG, r: 0.02 });
  const barM = new T.MeshStandardMaterial({ color: '#3ad86a', roughness: 0.3, emissive: new T.Color('#0a5a2a'), emissiveIntensity: 0.5 }); const bar = new T.Mesh(new T.BoxGeometry(MW - 0.18, 1, 0.04), barM); MG.add(bar); noCheck(bar);
  const BH = MH - 0.56, BY = 0.14;
  const pctT = canvasTex(T, 256, 128, () => {}); const pp = k.mesh(new T.PlaneGeometry(0.42, 0.21), new T.MeshBasicMaterial({ map: pctT, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, 0.1, { p: MG, ink: 'none', cast: false }); hidden(pp); pp.renderOrder = 6;
  let lastPct = '';
  U.skipTone.push(face, flake, tp, pp);
  const warmC = new T.Color('#ff9a7a'), coldC = new T.Color('#9ad8ff'), warmE = new T.Color('#ff5a3a'), coldE = new T.Color('#2a8aff');
  U.update = (t, s, q = {}) => { const wl = q.water ?? 0, cool = q.cool ?? 0, sl = q.sleep ?? 0, o2 = q.o2 ?? 1;
    const lvl = lerp(0.05, H - 0.12, wl); water.scale.y = Math.max(0.01, lvl); water.position.y = 0.18 + lvl / 2; surf.position.y = 0.18 + lvl + 0.002; water.visible = surf.visible = wl > 0.01;
    cubes.forEach(({ c, x, z, ph }) => { c.visible = wl > 0.05; c.position.set(x + 0.02 * Math.sin(t * 1.3 + ph), 0.18 + lvl + 0.02 + 0.01 * Math.sin(t * 2 + ph), z); c.rotation.set(0.2 * Math.sin(ph), t * 0.3 + ph, 0.15); });
    bm.color.copy(warmC).lerp(coldC, cool); bm.emissive.copy(warmE).lerp(coldE, cool); bm.emissiveIntensity = lerp(0.3, 0.22, cool);
    brainG.position.y = 0.86 + 0.012 * Math.sin(t * 2.2); brainG.rotation.y = 0.12 * Math.sin(t * 0.7); face.visible = sl > 0.02; face.material.opacity = sl; flake.visible = sl > 0.02; flake.scale.setScalar(Math.max(1e-3, sl)); flake.rotation.z = t * 0.4;
    const stopT = q.stopT ?? 1e9, beating = t < stopT, ph = fract(t * 1.2), pulse = beating ? 1 + 0.14 * Math.exp(-ph * 7) : 1;
    heartM.scale.setScalar(pulse); const dead = sstep(stopT, stopT + 0.4, t); hm.color.set('#ff3a4a').lerp(new T.Color('#8a9ab8'), dead); hm.emissiveIntensity = 0.4 * (1 - dead);
    bar.scale.y = Math.max(0.01, BH * o2); bar.position.set(0, BY + 0.06 + BH * o2 / 2, 0.08); barM.color.set(o2 > 0.3 ? '#3ad86a' : '#ffb21c'); barM.emissive.set(o2 > 0.3 ? '#0a5a2a' : '#7a4a00');
    pp.position.set(0, Math.min(BY + 0.06 + BH * o2 + 0.14, MH - 0.08 - MW / 4 - 0.13), 0.1); const txt = Math.round(o2 * 100) + '%'; if (txt !== lastPct) { lastPct = txt; const x = pctT.userData.ctx; x.clearRect(0, 0, 256, 128); x.font = FONT(96); x.textAlign = 'center'; x.lineWidth = 18; x.strokeStyle = INKC; x.strokeText(txt, 128, 98); x.fillStyle = '#ffffff'; x.fillText(txt, 128, 98); pctT.needsUpdate = true; } };
  U.marks = { ...U.marks, tank: V(-0.55, 0.24, 0), brain: V(-0.55, 1.1, 0), heart: HG.position.clone(), meter: V(-1.85, 1.0, -0.25) };
  U.update(0, null, {}); return ST; }

// ---- the kitchen with the fridge ----
function foodSet(T, k, p, rot) { const M = mats(T), chick = new T.MeshStandardMaterial({ color: '#f4c8a0', roughness: 0.5 }), lett = new T.MeshStandardMaterial({ color: '#6ad84a', roughness: 0.6 }), chee = new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.5 }), tom = new T.MeshStandardMaterial({ color: '#ff3a2a', roughness: 0.35 });
  const g = new T.Group(); p.add(g); keepAll(g);
  // a chicken drumstick, a lettuce, a cheese wedge, two tomatoes
  const d = new T.Group(); d.position.set(-0.12, 0.06, 0); d.rotation.set(0, 0.5, Math.PI / 2 - 0.15); g.add(d); k.sph(0.075, chick, 0, 0.06, 0, { p: d, s: [1, 1.35, 1], seg: 14 }); k.cyl(0.018, 0.024, 0.12, M.white, 0, -0.07, 0, { p: d, seg: 8 }); k.sph(0.024, M.white, -0.012, -0.135, 0, { p: d, seg: 8 }); k.sph(0.024, M.white, 0.012, -0.135, 0, { p: d, seg: 8 });
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const lf = k.sph(0.07, lett, 0.13 + Math.cos(a) * 0.04, 0.08 + (i % 2) * 0.02, Math.sin(a) * 0.04, { p: g, s: [1, 0.8, 1], seg: 10 }); }
  const ws = new T.Shape(); ws.moveTo(0, 0); ws.lineTo(0.16, 0); ws.lineTo(0, 0.1); ws.closePath(); const cw = k.ext(ws, 0.09, chee, -0.02, 0.0, 0.12, { p: g, bevel: 0.008 }); cw.rotation.y = 0.4;
  for (const [x, z] of [[0.05, -0.12], [-0.05, -0.15]]) k.sph(0.045, tom, x, 0.045, z, { p: g, seg: 12 });
  const mats0 = [chick, lett, chee, tom].map(m => ({ m, c: m.color.clone() }));
  g.userData.rot = (kk) => { const green = new T.Color('#7a9a3a'); mats0.forEach(({ m, c }, i) => { m.color.copy(c).lerp(green, kk * (i === 1 ? 0.75 : 0.85)); }); };
  return g; }
export function foodPlate(T) { const M = mats(T), g = new T.Group(); g.name = 'foodPlate'; const k = makeKit(T, g); k.cyl(0.2, 0.17, 0.03, M.white, 0, 0.015, 0, { seg: 24 }); const f = foodSet(T, k, g, false); f.position.set(0, 0.02, 0); noCheck(g); return g; }
export function kitchen(T, o = {}) { const M = mats(T), R = room(T, 'kitchen', LIGHT_WARMK, new T.Vector3(-0.35, 0.8, 0.5)), { root, k, V, skip, lamps } = R;
  const W = 8, ZB = -1.6, H = 3.0;
  k.box(W, 0.1, 8, M.linoW, 0, -0.05, 2, { r: 0, uv: 1.6, cls: 'silhouette' });
  const wallM = new T.MeshStandardMaterial({ color: '#ffe2b4', roughness: 0.8 });
  k.box(W, H, 0.2, wallM, 0, H / 2, ZB, { r: 0, cls: 'silhouette' }); for (const sd of [-1, 1]) k.box(0.2, H, 8, wallM, sd * W / 2, H / 2, 2, { r: 0, cls: 'silhouette' });
  k.box(W, 0.2, 8, M.white, 0, H + 0.1, 2, { r: 0, cls: 'silhouette' });
  // tiled splashback, base cabinets with a birch top, wall cabinets, a window with a snowy view
  k.box(3.6, 0.6, 0.04, M.tileB, -1.3, 1.22, ZB + 0.12, { r: 0, uv: 0.6 });
  const CT = 0.92; k.box(3.6, CT - 0.04, 0.62, M.white, -1.3, (CT - 0.04) / 2, ZB + 0.42, { r: 0.02 }); k.box(3.7, 0.05, 0.66, M.birch, -1.3, CT, ZB + 0.44, { r: 0.01 });
  for (let i = 0; i < 6; i++) { const x = -2.95 + i * 0.6; k.box(0.56, 0.74, 0.02, M.white, x + 0.3, 0.45, ZB + 0.74, { r: 0.01 }); k.box(0.16, 0.025, 0.03, M.chrome, x + 0.3, 0.75, ZB + 0.76, { r: 0.008 }); }
  for (let i = 0; i < 3; i++) { const x = -2.7 + i * 0.75; if (i === 1) continue; k.box(0.7, 0.7, 0.36, M.birch, x, 2.1, ZB + 0.28, { r: 0.02 }); k.box(0.14, 0.025, 0.03, M.chrome, x, 1.82, ZB + 0.47, { r: 0.008 }); }
  { const view = k.mesh(new T.PlaneGeometry(1.3, 0.95), new T.MeshBasicMaterial({ map: fjordTex(T, { seed: 9 }), toneMapped: false, fog: false }), -1.95, 1.95, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
    for (const [w, h, x, y] of [[0.8, 0.07, 0, 0.46], [0.8, 0.07, 0, -0.46], [0.07, 0.92, -0.4, 0], [0.07, 0.92, 0.4, 0], [0.05, 0.92, 0, 0]]) k.box(w * (w > 0.5 ? 1.75 : 1), h, 0.08, M.white, -1.95 + x * 1.6, 1.95 + y, ZB + 0.15, { r: 0.01 });
    const curtM = new T.MeshStandardMaterial({ color: '#ff6a5a', roughness: 0.8 }); k.box(1.5, 0.22, 0.05, curtM, -1.95, 2.5, ZB + 0.2, { r: 0.04 }); }
  // counter clutter: kettle, toaster, fruit bowl, utensil pot, a plant on the sill, hanging pans
  { k.cyl(0.11, 0.13, 0.22, M.red, -2.6, CT + 0.13, ZB + 0.35, { seg: 16 }); k.box(0.04, 0.12, 0.03, M.black, -2.48, CT + 0.15, ZB + 0.35, { r: 0.01 });
    k.box(0.3, 0.18, 0.18, M.chrome, -0.3, CT + 0.11, ZB + 0.3, { r: 0.04 }); k.cyl(0.07, 0.06, 0.16, M.blue, -1.0, CT + 0.1, ZB + 0.25, { seg: 12 }); for (let i = 0; i < 3; i++) k.cyl(0.01, 0.01, 0.3, M.oak, -1.0 + (i - 1) * 0.025, CT + 0.28, ZB + 0.25, { seg: 6 });
    k.cyl(0.08, 0.06, 0.12, new T.MeshStandardMaterial({ color: '#e07a4a', roughness: 0.6 }), -1.95, 1.5, ZB + 0.25, { seg: 12 }); for (let i = 0; i < 6; i++) k.sph(0.06, M.leaf, -1.95 + Math.cos(i) * 0.06, 1.62 + (i % 2) * 0.05, ZB + 0.25 + Math.sin(i) * 0.05, { seg: 8 });
    for (let i = 0; i < 3; i++) { const x = -0.9 + i * 0.3; k.cyl(0.005, 0.005, 0.3, M.black, x, 2.55, ZB + 0.3, { seg: 4 }); k.cyl(0.11 - i * 0.015, 0.1 - i * 0.015, 0.06, [M.red, M.orange, M.blue][i], x, 2.3, ZB + 0.3, { seg: 16, rot: [Math.PI / 2, 0, 0] }); } }
  // the plate left out on the counter (food goes off) and a cutting board
  const PL = V(0.1, CT + 0.03, ZB + 0.48); k.cyl(0.24, 0.2, 0.03, M.white, PL.x, CT + 0.04, PL.z, { seg: 24 }); const foodOut = foodSet(T, k, root, true); foodOut.position.set(PL.x, CT + 0.05, PL.z); foodOut.scale.setScalar(1.25);
  // flies (orbiting dots) and stink lines (green wavy planes)
  const flyM = basic(T, '#17121c'); const flies = []; for (let i = 0; i < 4; i++) { const f = new T.Group(); root.add(f); const b = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), flyM); f.add(b); for (const s of [-1, 1]) { const w = new T.Mesh(new T.CircleGeometry(0.02, 8), basic(T, '#ffffff', { transparent: true, opacity: 0.8 })); w.position.set(s * 0.02, 0.015, 0); f.add(w); } hidden(f); flies.push(f); }
  const stinkT = cache(T, 'stinkTex', () => canvasTex(T, 128, 384, (x, w, h) => { x.lineWidth = 22; x.strokeStyle = INKC; const path = () => { x.beginPath(); for (let v = h - 16; v > 16; v -= 4) { const u = w / 2 + Math.sin(v * 0.05) * 28; v === h - 16 ? x.moveTo(u, v) : x.lineTo(u, v); } }; path(); x.stroke(); x.lineWidth = 11; x.strokeStyle = '#8ad83a'; path(); x.stroke(); }));
  const stinks = []; for (let i = 0; i < 3; i++) { const s = new T.Mesh(new T.PlaneGeometry(0.12, 0.36), new T.MeshBasicMaterial({ map: stinkT, transparent: true, depthWrite: false, toneMapped: false })); root.add(s); hidden(s); s.renderOrder = 5; stinks.push(s); skip.push(s); }
  // the fridge: a big rounded white fridge, door hinged on the right (+x), opens toward the camera
  const FX0 = 1.35, FZ = ZB + 0.45, FW = 0.86, FH = 1.86, FD = 0.68; const FR = new T.Group(); FR.position.set(FX0, 0, FZ); root.add(FR); keepAll(FR);
  const fw = new T.MeshStandardMaterial({ color: '#f4f8fa', roughness: 0.3 });
  // a hollow body: back, sides, top, bottom; a light-blue lit lining inside
  k.box(FW, FH, 0.06, fw, 0, FH / 2, -FD / 2 + 0.03, { p: FR, r: 0.03 }); for (const sd of [-1, 1]) k.box(0.06, FH, FD, fw, sd * (FW / 2 - 0.03), FH / 2, 0, { p: FR, r: 0.03 });
  k.box(FW, 0.08, FD, fw, 0, FH - 0.04, 0, { p: FR, r: 0.03 }); k.box(FW, 0.16, FD, fw, 0, 0.08, 0, { p: FR, r: 0.03 });
  const inM = new T.MeshStandardMaterial({ color: '#bfe2f8', roughness: 0.35, emissive: '#8ac8f0', emissiveIntensity: 0.2 }); k.box(FW - 0.13, FH - 0.26, 0.02, inM, 0, FH / 2, -FD / 2 + 0.07, { p: FR, r: 0.01 });
  for (const sd of [-1, 1]) k.box(0.015, FH - 0.26, FD - 0.1, inM, sd * (FW / 2 - 0.068), FH / 2, 0, { p: FR, r: 0.005 });
  k.box(FW - 0.13, 0.04, 0.1, M.yellow, 0, FH - 0.14, FD / 2 - 0.1, { p: FR, r: 0.01 });
  for (const y of [0.45, 0.85, 1.25]) k.box(FW - 0.12, 0.02, 0.5, M.glass, 0, y, FD / 2 - 0.12, { p: FR, r: 0.005 });
  const foodIn = foodSet(T, k, FR, false); foodIn.position.set(0.02, 0.86, FD / 2 - 0.12); foodIn.scale.setScalar(1.15);
  k.cyl(0.05, 0.05, 0.24, M.white, -0.26, 1.38, FD / 2 - 0.12, { p: FR, seg: 12 }); k.cyl(0.052, 0.052, 0.05, M.blue, -0.26, 1.52, FD / 2 - 0.12, { p: FR, seg: 12 });
  k.box(0.22, 0.12, 0.14, M.yellow, 0.22, 1.32, FD / 2 - 0.12, { p: FR, r: 0.02 }); for (const x of [-0.25, 0, 0.22]) k.sph(0.06, [M.leafL, M.red, M.orange][Math.round((x + 0.25) * 4) % 3], x, 0.5, FD / 2 - 0.12, { p: FR, seg: 10 });
  // frost sparkles inside
  const frostT = cache(T, 'frostTex', () => canvasTex(T, 128, 128, (x, w, h) => { x.translate(w / 2, h / 2); x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r2 = i % 2 ? 14 : 56; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r2, Math.sin(a) * r2); } x.closePath(); x.fill(); }));
  const frosts = []; for (let i = 0; i < 7; i++) { const s = new T.Mesh(new T.PlaneGeometry(0.08, 0.08), new T.MeshBasicMaterial({ map: frostT, transparent: true, depthWrite: false, toneMapped: false })); s.position.set(-0.3 + (i % 4) * 0.2, 0.55 + Math.floor(i / 4) * 0.5 + (i % 2) * 0.12, FD / 2 + 0.02); FR.add(s); hidden(s); frosts.push(s); skip.push(s); }
  const door = new T.Group(); door.position.set(FW / 2, 0, FD / 2); FR.add(door); keepAll(door);
  k.box(FW, FH - 0.02, 0.07, fw, -FW / 2, FH / 2, 0.035, { p: door, r: 0.06 }); k.box(0.04, 0.6, 0.05, M.chrome, -FW + 0.1, 1.15, 0.1, { p: door, r: 0.015 });
  k.box(FW - 0.1, 0.06, 0.12, M.white, -FW / 2, 0.7, -0.06, { p: door, r: 0.02 }); k.box(FW - 0.1, 0.06, 0.12, M.white, -FW / 2, 1.2, -0.06, { p: door, r: 0.02 });
  for (const x of [-0.6, -0.42, -0.25]) k.cyl(0.035, 0.035, 0.16, [M.orange, M.green, M.red][Math.round((x + 0.6) * 6) % 3], x, 1.31, -0.06, { p: door, seg: 10 });
  // magnets and a drawing on the door
  for (const [x, y, m] of [[-0.25, 1.62, M.red], [-0.6, 1.5, M.yellow], [-0.4, 1.0, M.blue]]) k.cyl(0.03, 0.03, 0.02, m, x, y, 0.08, { p: door, rot: [Math.PI / 2, 0, 0], seg: 10 });
  { const dr = canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.lineWidth = 8; x.strokeStyle = '#2a6ad8'; x.beginPath(); x.moveTo(20, 250); x.lineTo(90, 120); x.lineTo(140, 200); x.lineTo(190, 90); x.lineTo(240, 250); x.stroke(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(200, 50, 28, 0, TAU); x.fill(); });
    const pp = k.mesh(new T.PlaneGeometry(0.22, 0.28), new T.MeshStandardMaterial({ map: dr, roughness: 0.8 }), -0.42, 1.48, 0.075, { p: door, ink: 'none' }); pp.rotation.z = 0.06; }
  // a little table and chairs at the front left, a rug
  { const g = k.group(-2.7, 0, 1.0, 0.2); k.box(0.9, 0.05, 0.7, M.birch, 0, 0.74, 0, { p: g, r: 0.02 }); for (const sx of [-0.4, 0.4]) for (const sz of [-0.3, 0.3]) k.cyl(0.025, 0.025, 0.72, M.birch, sx, 0.36, sz, { p: g, seg: 6 }); k.cyl(0.05, 0.04, 0.1, M.red, 0.1, 0.82, 0, { p: g, seg: 10 }); }
  { const L = new T.PointLight('#fff2dc', 2.4, 8, 1.5); L.position.set(0, 2.6, 0.6); L.userData.k = 2.4; root.add(L); lamps.push(L); }
  const update = (t, s, q = {}) => { const op = q.open ?? 0, rt = q.rot ?? 0; door.rotation.y = 1.95 * op; inM.emissiveIntensity = 0.1 + 0.25 * op; foodOut.userData.rot(rt);
    frosts.forEach((f, i) => { f.visible = op > 0.3; const k2 = 0.6 + 0.4 * Math.sin(t * 6 + i * 2.1); f.scale.setScalar(Math.max(1e-3, k2 * sstep(0.3, 0.8, op))); f.rotation.z = t * 0.6 + i; });
    flies.forEach((f, i) => { f.visible = rt > 0.5; const a = t * (5 + i) + i * 1.7; f.position.set(PL.x + Math.cos(a) * (0.22 + 0.05 * i), CT + 0.28 + 0.08 * Math.sin(a * 1.3 + i) + i * 0.04, PL.z + Math.sin(a) * 0.15); });
    stinks.forEach((sn, i) => { const k2 = sstep(0.25, 0.7, rt); sn.visible = k2 > 0.01; const ph = fract(t * 0.7 + i / 3); sn.position.set(PL.x - 0.16 + i * 0.16, CT + 0.32 + ph * 0.25, PL.z + 0.05); sn.material.opacity = k2 * Math.sin(ph * Math.PI); sn.scale.set(1, 0.8 + 0.4 * ph, 1); }); };
  return finish(T, R, 'kitchen', update, { fridge: V(FX0, 0, FZ + FD / 2), plate: PL.clone(), cook: V(0.75, 0, ZB + 1.3), counterTop: CT }, { front: { p: V(0.4, 1.6, 3.6), l: V(0.4, 1.2, ZB) } }); }

// ---- the radiology room ----
function xrayTex(T, kind) { return cache(T, 'xray' + kind, () => canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#0a1018'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(230,240,255,.9)'; x.fillStyle = 'rgba(220,236,255,.85)'; x.lineWidth = 16;
  if (kind === 'chest') { x.beginPath(); x.moveTo(w / 2, 60); x.lineTo(w / 2, h - 60); x.lineWidth = 26; x.stroke(); x.lineWidth = 13; for (let i = 0; i < 8; i++) { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 14, 110 + i * 56); x.bezierCurveTo(w / 2 + s * 150, 80 + i * 56, w / 2 + s * 230, 150 + i * 56, w / 2 + s * 200, 230 + i * 56); x.stroke(); } }
    x.beginPath(); x.moveTo(60, 90); x.quadraticCurveTo(w / 2, 50, w - 60, 90); x.lineWidth = 20; x.stroke(); x.fillStyle = 'rgba(200,220,255,.35)'; x.beginPath(); x.ellipse(w / 2 + 40, h * 0.62, 90, 110, 0.3, 0, TAU); x.fill(); }
  else if (kind === 'skull') { x.lineWidth = 22; x.beginPath(); x.ellipse(w / 2, h * 0.42, 190, 220, 0, 0, TAU); x.stroke(); x.fillStyle = '#0a1018'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 80, h * 0.46, 52, 44, 0, 0, TAU); x.lineWidth = 12; x.stroke(); }
    x.beginPath(); x.moveTo(w / 2 - 120, h * 0.66); x.quadraticCurveTo(w / 2, h * 0.86, w / 2 + 120, h * 0.66); x.lineWidth = 18; x.stroke(); for (let i = 0; i < 8; i++) x.fillRect(w / 2 - 90 + i * 24, h * 0.69, 16, 26); }
  else { x.lineWidth = 18; x.lineCap = 'round'; const fing = [[-120, 0.55, -0.5], [-60, 0.3, -0.12], [0, 0.26, 0], [60, 0.3, 0.1], [115, 0.38, 0.25]]; for (const [dx, top, ang] of fing) { const bx = w / 2 + dx * 0.6, by = h * 0.68; for (let j = 0; j < 3; j++) { const y0 = by - j * 80, y1 = y0 - 66; x.beginPath(); x.moveTo(bx + Math.sin(ang) * (by - y0), y0); x.lineTo(bx + Math.sin(ang) * (by - y1), y1); x.stroke(); } }
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w / 2 - 70 + i * 34, h * 0.72); x.lineTo(w / 2 - 50 + i * 24, h * 0.9); x.stroke(); } }
  x.font = FONT(34); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText('R', 24, 50); })); }
function scanTex(T) { return cache(T, 'scanTex', () => canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#10141c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const cx = w * (0.28 + i * 0.44), cy = h * 0.52; const g = x.createRadialGradient(cx, cy, 10, cx, cy, 130); g.addColorStop(0, '#e8e8ee'); g.addColorStop(0.7, '#8a8a96'); g.addColorStop(1, '#10141c'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 95, 125, 0, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(40,40,50,.6)'; x.lineWidth = 6; for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(cx + (j % 3 - 1) * 30, cy + (j - 4) * 22, 20, 0, Math.PI); x.stroke(); } } x.fillStyle = '#5cd8ff'; x.font = FONT(26); x.fillText('MR  T2', 16, 36); })); }
export function radiology(T, o = {}) { const M = mats(T), R = room(T, 'radiology', LIGHT_BRIGHT, new T.Vector3(0.45, 0.8, 0.5)), { root, k, V, skip, lamps } = R;
  const W = 8, ZB = -1.8, H = 3.0;
  k.box(W, 0.1, 8, M.lino, 0, -0.05, 2, { r: 0, uv: 2.0, cls: 'silhouette' });
  const wallM = new T.MeshStandardMaterial({ color: '#e4ecfa', roughness: 0.8 }), stripeM = new T.MeshStandardMaterial({ color: '#5aa8e8', roughness: 0.6 });
  k.box(W, H, 0.2, wallM, 0, H / 2, ZB, { r: 0, cls: 'silhouette' }); k.box(W, 0.12, 0.05, stripeM, 0, 0.95, ZB + 0.12, { r: 0.01 });
  for (const sd of [-1, 1]) k.box(0.2, H, 8, wallM, sd * W / 2, H / 2, 2, { r: 0, cls: 'silhouette' }); k.box(W, 0.2, 8, M.white, 0, H + 0.1, 2, { r: 0, cls: 'silhouette' });
  // the light box: three glowing panels with films
  const LBX = -0.85, LBY = 1.62; k.box(2.5, 1.05, 0.14, M.grey, LBX, LBY, ZB + 0.1, { r: 0.04 }); const LB = [];
  ['chest', 'skull', 'hand'].forEach((kd, i) => { const x = LBX - 0.8 + i * 0.8; const bl = k.mesh(new T.PlaneGeometry(0.74, 0.92), basic(T, '#eaf4ff'), x, LBY, ZB + 0.175, { ink: 'none', cast: false }); hidden(bl); skip.push(bl);
    const f = k.mesh(new T.PlaneGeometry(0.6, 0.76), new T.MeshBasicMaterial({ map: xrayTex(T, kd), toneMapped: false, transparent: true, opacity: 0.92 }), x, LBY + 0.0, ZB + 0.18, { ink: 'none', cast: false }); hidden(f); skip.push(f); LB.push(f);
    k.box(0.08, 0.04, 0.03, M.chrome, x, LBY + 0.4, ZB + 0.19, { r: 0.005 }); });
  // a desk on the right with two scan monitors, a keyboard, a mug, a lamp; a chair
  { const g = k.group(1.75, 0, ZB + 0.55, 0); k.box(1.7, 0.05, 0.75, M.birch, 0, 0.74, 0, { p: g, r: 0.02 }); k.box(0.05, 0.72, 0.7, M.white, -0.8, 0.36, 0, { p: g, r: 0.01 }); k.box(0.5, 0.72, 0.7, M.white, 0.58, 0.36, 0, { p: g, r: 0.01 });
    for (const [x, ry] of [[-0.38, 0.18], [0.38, -0.18]]) { const m = k.group(x, 0.77, -0.1, ry, g); k.box(0.62, 0.42, 0.05, M.black, 0, 0.36, 0, { p: m, r: 0.02 }); k.box(0.06, 0.16, 0.06, M.black, 0, 0.08, -0.02, { p: m, r: 0.01 }); k.box(0.22, 0.02, 0.16, M.black, 0, 0.01, 0, { p: m, r: 0.01 });
      const s = k.mesh(new T.PlaneGeometry(0.56, 0.36), new T.MeshBasicMaterial({ map: scanTex(T), toneMapped: false }), 0, 0.36, 0.027, { p: m, ink: 'none', cast: false }); hidden(s); skip.push(s); }
    k.box(0.5, 0.02, 0.16, M.greyD, 0, 0.775, 0.18, { p: g, r: 0.01 }); k.cyl(0.045, 0.04, 0.1, M.red, 0.62, 0.82, 0.12, { p: g, seg: 12 }); }
  { const g = k.group(2.75, 0, ZB + 1.05, Math.PI - 0.5); k.box(0.5, 0.08, 0.5, M.blue, 0, 0.5, 0, { p: g, r: 0.04 }); k.box(0.5, 0.55, 0.08, M.blue, 0, 0.82, -0.22, { p: g, r: 0.04 }); k.cyl(0.03, 0.03, 0.45, M.chrome, 0, 0.25, 0, { p: g, seg: 8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.28, 0.03, 0.04, M.black, Math.cos(a) * 0.13, 0.04, Math.sin(a) * 0.13, { p: g, r: 0.005, rot: [0, -a, 0] }); } }
  // window over snowy Tromso, top right of the back wall
  { const view = k.mesh(new T.PlaneGeometry(1.5, 0.85), new T.MeshBasicMaterial({ map: fjordTex(T, { seed: 13 }), toneMapped: false, fog: false }), 1.75, 2.15, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
    for (const [w, h, x, y] of [[1.62, 0.07, 0, 0.44], [1.62, 0.07, 0, -0.44], [0.07, 0.95, -0.78, 0], [0.07, 0.95, 0.78, 0], [0.05, 0.95, 0, 0]]) k.box(w, h, 0.08, M.white, 1.75 + x, 2.15 + y, ZB + 0.15, { r: 0.01 }); }
  // door on the right wall (open doorway with a corridor glimpse)
  { const g = k.group(W / 2 - 0.12, 0, 0.6, -Math.PI / 2); k.box(1.1, 2.2, 0.08, new T.MeshStandardMaterial({ color: '#c8e6ff', roughness: 0.6 }), 0, 1.1, -0.02, { p: g, r: 0 }); k.box(1.25, 0.1, 0.14, M.white, 0, 2.25, 0, { p: g, r: 0.01 }); for (const s of [-1, 1]) k.box(0.08, 2.25, 0.14, M.white, s * 0.6, 1.12, 0, { p: g, r: 0.01 }); }
  // plant, posters, a hanging coat
  { const g = k.group(-3.2, 0, ZB + 0.5, 0); k.cyl(0.22, 0.17, 0.42, new T.MeshStandardMaterial({ color: '#e8f0f4', roughness: 0.6 }), 0, 0.21, 0, { p: g, seg: 16 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.mesh(new T.ConeGeometry(0.1, 0.7, 5), i % 2 ? M.leaf : M.leafL, Math.cos(a) * 0.12, 0.75 + (i % 3) * 0.1, Math.sin(a) * 0.1, { p: g, rot: [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5] }); } }
  { const p = canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = INKC; x.font = FONT(56); x.textAlign = 'center'; x.fillText('UNN', w / 2, 90); x.fillStyle = '#2a6ad8'; x.beginPath(); x.arc(w / 2, h * 0.55, 120, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 26, h * 0.55 - 80, 52, 160); x.fillRect(w / 2 - 80, h * 0.55 - 26, 160, 52); });
    const pm = k.mesh(new T.PlaneGeometry(0.5, 0.66), new T.MeshStandardMaterial({ map: p, roughness: 0.7 }), -2.55, 1.75, ZB + 0.11, { ink: 'none' }); }
  for (const x of [-1.5, 1.5]) { k.box(1.2, 0.05, 0.6, M.white, x, H - 0.03, 0.4, { r: 0.01 }); const p = k.mesh(new T.PlaneGeometry(1.1, 0.5), M.lamp, x, H - 0.06, 0.4, { ink: 'none', cast: false }); p.rotation.x = Math.PI / 2; hidden(p); skip.push(p); }
  { const L = new T.PointLight('#f4f8ff', 2.4, 8, 1.5); L.position.set(-0.8, 2.4, 0.4); L.userData.k = 2.4; root.add(L); lamps.push(L); }
  const update = () => {};
  return finish(T, R, 'radiology', update, { box: V(LBX + 0.15, 0, ZB + 0.85), boxC: V(LBX, LBY, ZB + 0.18), door: V(W / 2 - 0.4, 0, 0.6), meet: V(LBX + 1.2, 0, ZB + 1.0) }, { front: { p: V(0, 1.6, 4), l: V(-0.5, 1.4, ZB) } }); }

// ---- stand-in slope (only until agent A's slope set exists) ----
export function slopeStandIn(T, o = {}) { const root = new T.Group(); root.name = 'slopeStandIn'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  const snowM = new T.MeshStandardMaterial({ color: '#f4f8fd', roughness: 0.85 }); const g = new T.PlaneGeometry(400, 400, 60, 60); g.rotateX(-Math.PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, -z * 0.32 + 0.4 * Math.sin(x * 0.3) * Math.sin(z * 0.2)); } g.computeVertexNormals(); const m = k.mesh(g, snowM, 0, 0, 0, { ink: 'none', cls: 'silhouette', cast: false }); m.userData.noCheck = true;
  ranges(T, root, [{ seed: 5, n: 10, cx: 0, cz: -700, len: 2400, depth: 200, hMin: 260, hMax: 560 }]);
  for (let i = 0; i < 18; i++) { const x = -30 + i * 3.7, z = -14 - (i % 3) * 5; k.cyl(0.06, 0.1, 3, new T.MeshStandardMaterial({ color: '#f4f0e8' }), x, 1.5 - z * 0.32, z, { seg: 6 }); k.sph(1.0, new T.MeshStandardMaterial({ color: '#8ac04a' }), x, 3.3 - z * 0.32, z, { seg: 8, s: [1, 1.4, 1] }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'slopeStandIn', skipTone: skip, fog: ['#dde8f4', 200, 3000], update: () => {}, groundY: (x, z) => -z * 0.32 + 0.4 * Math.sin(x * 0.3) * Math.sin(z * 0.2), marks: { cta: V(0, 0, 0) }, cams: {} };
  return root; }

// ================================================================= CAST ============================================
// stand-ins for agent A's SHE / HIM / FRIEND (A's narvik1999.js cast is used when it exists)
export const sheSpec = (look = 'ski') => { const base = { seed: 52, hair: '#f2cc6a', hairStyle: 'bun' };
  if (look === 'coat') return { ...base, hat: 'none', costume: { base: '#f8f8f6', coat: '#ffffff', shirt: '#5aa8e8', buttons: '#cfd8e0', seed: 52 }, legC: '#2a3a5a', shoe: '#e8e8ee' };
  if (look === 'gown') return HO.gownSpec({ ...base, hat: 'none' }, { gown: '#9fd0f0' });
  return { ...base, hat: 'beanie', hatC: '#ffffff', costume: { base: '#e42a2a', collar: '#ffffff', seed: 52 }, legC: '#1c1a22', shoe: '#2a2a34' }; };
export const himSpec = (look = 'ski') => { const base = { seed: 57, hair: '#6a3a1e', hairStyle: 'side', R: 0.27, top: 1.42 };
  if (look === 'coat') return { ...base, hat: 'none', costume: { base: '#5a8ad8', collar: '#ffffff', seed: 57 }, legC: '#2a2a3a', shoe: '#3a2a22' };
  return { ...base, hat: 'none', costume: { base: '#2a6ad8', collar: '#ffd23a', seed: 57 }, legC: '#1c1a22', shoe: '#2a2a34' }; };
export const friendSpec = () => ({ seed: 63, hair: '#2a1a12', hairStyle: 'bob', hat: 'beanie', hatC: '#2a6ad8', costume: { base: '#ffc81c', collar: '#17121c', seed: 63 }, legC: '#1c1a22', shoe: '#2a2a34' });
const SCRUB = ['#2aa6a8', '#3ab8b0', '#2a98b8', '#36aaa0'];
export const doctorSpec = (i = 0, o = {}) => ({ ...HO.surgeonSpec(80 + i, { scrubs: SCRUB[i % 4], cap: ['#1f7a8a', '#2a6ad8', '#1f8a6a', '#7a4ad8'][i % 4], mask: o.mask, gloves: '#8ad0e0' }), hairStyle: i % 2 ? 'bun' : 'bowl' });
export const nurseSpec = (i = 0) => HO.nurseSpec(90 + i, { scrubs: ['#4a8ae0', '#5aa0e8', '#3a7ad0'][i % 3], cap: ['#2a5ab8', '#ff8ab0', '#2a5ab8'][i % 3] });
export const physioSpec = () => ({ seed: 71, hat: 'none', hair: '#3a2416', hairStyle: 'bowl', costume: { base: '#2aa65a', collar: '#ffffff', seed: 71 }, legC: '#f4f4f0', shoe: '#ffffff' });
export const cookSpec = () => ({ seed: 75, hat: 'none', hair: '#c86a2a', hairStyle: 'bun', costume: { base: '#5aa8e8', apron: true, seed: 75 }, legC: '#3a3a5a', shoe: '#8a4a2a' });
