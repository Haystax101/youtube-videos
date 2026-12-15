// Second-half sets, props and cast for ep 038 "He broke the sound barrier with broken ribs" (Bell X-1, 1947; beats 7-15):
// the silver four-engine bomber that carries and drops the orange rocket plane, the flying sky (blue sky, sliding clouds,
// the desert far below), stylised sound rings that bunch up at the nose, the wall of air that piles up and splits into a
// cone, the cockpit Machmeter with its needle, the sunny lake with a speedboat riding over its own bow wave, the 1947
// office (filing cabinet with a drawer, a TOP SECRET folder, a desk), the newspaper SOUND BARRIER BROKEN, the
// "Glamorous Glennis" nose-art decal, and stand-ins (orange rocket plane, cockpit, lakebed base) used only until agent A's
// versions exist. Same kit as mactan1960.js: painted canvas textures with normal maps (kit.js paint), bevelled shapes with
// baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update
// is a pure function of its arguments (frames render out of order).
//
//   import * as MB from '../../prototypes/ricks-look/mojave1947b.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s, q), marks }) ----
//   MB.skySet(T)        OUTDOOR (env 'day'): flying at ~3 km: the desert, dry lakes and mountains far below in haze, near
//          cloud puffs that stream past (-z) at q.speed m/s (default 90). The plane props fly at the set origin, nose +z.
//          update(t, s, { speed | dist (metres flown, overrides speed * t) }) marks: fly (origin).
//   MB.lakeSet(T)       OUTDOOR (env 'day'): a sunny mountain lake (y 0): pine shores, green hills, blue mountains, a dock,
//          a boathouse, buoys. userData.waterY(x, z, t) (world). marks: run (start of the speedboat run, heading +z).
//   MB.officeSet(T)     INDOOR: a 1947 air base office: wood panelling, a venetian-blind window full of desert sun, a 48-star
//          flag, a wall clock, a framed plane photo, a desk (lamp, phone, typewriter, blotter) and a tall olive filing
//          cabinet whose top drawer slides open (q.drawer 0..1). update(t, s, { drawer }) marks: officer (spot beside the
//          cabinet), drawer (inside the open top drawer, world when drawer = 1), desk (desk-top centre), cabinet.
//   MB.cockpitStandIn(T) INDOOR: a tiny rocket-plane cockpit seen from the instrument panel (camera side +z open): seat,
//          side panels, a yoke, blue sky beyond the windscreen frame. update(t, s, { shake }) marks: seat (y 0 = floor).
//   MB.baseStandIn(T)   OUTDOOR (env 'dust'): a cracked tan lakebed, a curved-roof hangar, far mountains. marks: plane, you, wife.
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   bomber(T)          a silver four-engine 1940s bomber (nose +z, origin on the fuselage axis at mid-length, 30 m long,
//          43 m span): glazed nose, four engines with spinning props, a tall fin, bomb bay doors. userData.set(t, { bay 0..1 })
//          userData.marks.hang = where the carried plane's axis hangs (local).
//   x1StandIn(T)       the stubby orange rocket plane (nose +z, axis y 0, 9.4 m): userData.set(t, { rockets 0..1 });
//          marks { nose, tail, art (side point for the nose art), cockpit }.
//   flames(T)          four rocket flames with shock diamonds for a plane's tail: set(t, k, o); origin at the nozzle plane, flames -z.
//   soundRings(T)      camera-facing sound rings spreading from a moving source: set(t, { cam, v, c, t0, every, life }).
//   airWall(T)         the stylised wall of air: stacked ripple shells in front of a nose (origin at the nose tip, plane
//          flying +z). set(t, { pile 0..1, split 0..1, k (opacity) }): pile stacks them into a wall, split sweeps them
//          back into two half cones that part round the nose.
//   machmeter(T)       a big 1940s Machmeter (0.5-1.4, MACH, red line at 1) on a riveted panel with two small gauges;
//          set(v, t) needle at Mach v. Faces +z.
//   speedboat(T)       a varnished 1940s runabout (bow +z, 6 m) with chrome, red seats, a windscreen and a flag;
//          marks.seat (driver). userData.set(t, { wave 0..1 jump phase, spray 0..1 }) moves the bow wave, wake and spray
//          relative to the hull; the hull pitch / lift is returned by MB.boatRide(jump) and applied by the shot.
//   folder(T)          a manila folder with a red TOP SECRET stamp (0.42 x 0.54, faces +z), userData.open(k).
//   newspaper47(T)     a 1947 front page SOUND BARRIER BROKEN (0.64 x 0.88, faces +z).
//   noseArt(T)         a "Glamorous Glennis" decal (1.6 x 0.42, faces +z) to stick on the orange plane's nose.
//   fingerUp(T)        a mitten finger to add to a hand (finger to lips).   qPop: mactan1960.qPop.
// ---- PEOPLE (makeSticky specs) ----
//   youSpec(), wifeSpec(), officerSpec(), driverSpec(), crewSpec(i). bandageTex(c) -> a copy of c's torso texture with the
//   rib tape showing between the open jacket panels (swap it onto the torso material for one shot, restore after).

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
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
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });

// ---------------------------------------------------------------- textures -----------------------------------------
function plateTex(T, base, seed, o = {}) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  // brushed aluminium: soft streaks and slightly different panels
  const n = o.n ?? 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,50,70'},${0.03 + r() * 0.05})`; x.fillRect(i * w / n, j * h / n, w / n, h / n); }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 30 + r() * 120, 1); }
  for (let i = 0; i <= n; i++) { const u = i * w / n; x.fillStyle = sh(base, 0.72); x.fillRect(u - 1.5, 0, 3, h); x.fillRect(0, u - 1.5, w, 3); hx.fillStyle = '#404040'; hx.fillRect(u - 2, 0, 4, h); hx.fillRect(0, u - 2, w, 4);
    for (let v = 10; v < h; v += 22) { x.fillStyle = sh(base, 1.14); x.beginPath(); x.arc(u + 7, v, 2.4, 0, TAU); x.fill(); x.beginPath(); x.arc(v, u + 7, 2.4, 0, TAU); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(u + 7, v, 2.4, 0, TAU); hx.fill(); hx.beginPath(); hx.arc(v, u + 7, 2.4, 0, TAU); hx.fill(); } } }, { strength: 1.4 }); }
function woodTex(T, base, seed, o = {}) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.n ?? 6; for (let i = 0; i < n; i++) { const u = i * w / n; x.fillStyle = sh(base, 0.9 + r() * 0.2); x.fillRect(u, 0, w / n, h);
    for (let k = 0; k < 18; k++) { x.strokeStyle = `rgba(60,30,10,${0.06 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = u + r() * w / n; x.moveTo(s, 0); x.bezierCurveTo(s + 8, h * 0.3, s - 8, h * 0.6, s + 4, h); x.stroke(); }
    x.fillStyle = o.seam || 'rgba(40,20,10,.55)'; x.fillRect(u, 0, o.seamW ?? 3, h); hx.fillStyle = '#303030'; hx.fillRect(u, 0, 4, h); } }, { strength: 1.3 }); }
function lakebedTex(T) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#e2c99a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 160, ['#d8bc8a', '#ecd6aa', '#cfb27e'], 0.05, 0.14, 20, 90);
  // the cracked mud: polygon cells with dark seams
  x.strokeStyle = 'rgba(120,90,60,.5)'; x.lineWidth = 2.2; hx.strokeStyle = '#303030'; hx.lineWidth = 3;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const cx = (i + 0.5 + (r() - 0.5) * 0.5) * w / 14, cy = (j + 0.5 + (r() - 0.5) * 0.5) * h / 14, R = w / 14 * 0.55; x.beginPath(); hx.beginPath();
    for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU + r() * 0.4, rr = R * (0.8 + r() * 0.4), px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; if (!k) { x.moveTo(px, py); hx.moveTo(px, py); } else { x.lineTo(px, py); hx.lineTo(px, py); } } x.stroke(); hx.stroke(); } }, { strength: 1.3 }); }
function desertTex(T) { return canvasTex(T, 1024, 1024, (x, w, h) => { const r = K.rng(21); x.fillStyle = '#d9b98a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const cx = r() * w, cy = r() * h, rx = 30 + r() * 140, ry = 20 + r() * 80; x.fillStyle = ['rgba(196,150,100,.35)', 'rgba(232,214,176,.4)', 'rgba(170,140,100,.3)', 'rgba(150,150,110,.25)'][i % 4]; x.beginPath(); x.ellipse(cx, cy, rx, ry, r() * 3, 0, TAU); x.fill(); }
  // pale dry lakes, dark scrub dots, a road
  for (let i = 0; i < 5; i++) { const cx = r() * w, cy = r() * h; const g = x.createRadialGradient(cx, cy, 0, cx, cy, 120 + r() * 90); g.addColorStop(0, 'rgba(250,240,222,.95)'); g.addColorStop(0.7, 'rgba(244,230,206,.8)'); g.addColorStop(1, 'rgba(240,226,200,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, 200, 120, r() * 3, 0, TAU); x.fill(); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(110,100,60,${0.12 + r() * 0.2})`; x.fillRect(r() * w, r() * h, 2, 2); }
  x.strokeStyle = 'rgba(120,96,70,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, h * 0.3); x.bezierCurveTo(w * 0.3, h * 0.36, w * 0.6, h * 0.2, w, h * 0.28); x.stroke(); }); }
function leatherTex(T, base = '#c8302a') { return K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 42) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(u, 0, 3, h); hx.fillStyle = '#303030'; hx.fillRect(u, 0, 4, h); const g = x.createLinearGradient(u, 0, u + 42, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u, 0, 42, h); }
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.06})`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.2 }); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    silver: X(plateTex(T, '#d4dce6', 3, { n: 2 }), { roughness: 0.32, metalness: 0.55 }), silverD: S({ color: '#a8b2c0', roughness: 0.35, metalness: 0.55 }), silverL: S({ color: '#e8eef4', roughness: 0.25, metalness: 0.6 }),
    orange: X(plateTex(T, '#ff7418', 5, { n: 2 }), { roughness: 0.42, metalness: 0.08 }), orangeD: S({ color: '#d8560e', roughness: 0.45 }),
    lakebed: X(lakebedTex(T), { roughness: 0.95 }), wood: X(woodTex(T, '#8a5230', 7), { roughness: 0.6 }), woodL: X(woodTex(T, '#b87a48', 8, { n: 4 }), { roughness: 0.6 }),
    panel: X(woodTex(T, '#9a6038', 9, { n: 5, seamW: 5 }), { roughness: 0.55 }), mahog: X(woodTex(T, '#9a3e1e', 11, { n: 9, seam: 'rgba(250,240,220,.85)', seamW: 4 }), { roughness: 0.22 }),
    leather: X(leatherTex(T, '#d8302a'), { roughness: 0.55 }), seatG: X(leatherTex(T, '#5a4a32'), { roughness: 0.6 }),
    olive: S({ color: '#6d7b3a', roughness: 0.55 }), oliveD: S({ color: '#4e5a2a', roughness: 0.6 }), cockpitG: S({ color: '#4f6a52', roughness: 0.6 }),
    white: S({ color: '#f6f6f2', roughness: 0.4 }), cream: S({ color: '#f4ecd8', roughness: 0.5 }), black: S({ color: '#26242c', roughness: 0.5 }), blackG: S({ color: '#1e1c22', roughness: 0.25 }),
    grey: S({ color: '#9aa4b2', roughness: 0.5 }), greyD: S({ color: '#4a5260', roughness: 0.5 }), steel: S({ color: '#b8c4d2', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#eef3f8', roughness: 0.1, metalness: 0.9 }),
    brass: S({ color: '#e0a83a', roughness: 0.3, metalness: 0.55 }), red: S({ color: '#e0302a', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), blue: S({ color: '#2a5ac8', roughness: 0.45 }), navy: S({ color: '#1f2f6a', roughness: 0.5 }),
    green: S({ color: '#2f8a4a', roughness: 0.6 }), greenL: S({ color: '#4fae3a', roughness: 0.8 }), pine: S({ color: '#2a6a3a', roughness: 0.8 }), pineD: S({ color: '#1f5230', roughness: 0.85 }), trunk: S({ color: '#6a4426', roughness: 0.85 }),
    rock: S({ color: '#a8988a', roughness: 0.9 }), mtn: S({ color: '#6a8ab8', roughness: 0.95 }), mtnS: S({ color: '#f4f6fa', roughness: 0.9 }), sand: S({ color: '#e8d0a0', roughness: 0.95 }),
    manila: S({ color: '#e8c87a', roughness: 0.75 }), paper: S({ color: '#f4efe0', roughness: 0.85 }), lino: S({ color: '#3a6a5a', roughness: 0.5 }),
    glass: S({ color: '#cfeeff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false }), glassB: S({ color: '#7ab8e8', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }),
    foam: S({ color: '#ffffff', roughness: 0.7, emissive: '#c8dcec', emissiveIntensity: 0.25 }),
    lampW: basic(T, '#fff6dc'), lampR: basic(T, '#ff3a2a'), lampG: basic(T, '#3aff7a'), lampY: basic(T, '#ffd23a'),
  };
  for (const k of ['lampW', 'lampR', 'lampG', 'lampY']) M[k].userData.noTone = true; return M; }); }
export const MATS = mats;

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_OFFICE = { tone: { lit: [1.62, 1.5, 1.32], shade: [0.56, 0.52, 0.64], lift: [0.02, 0.02, 0.028], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 0.97, 0.9],
  env: { hemi: ['#fff4e0', '#7a6a5a', 1.2], sun: ['#fff0d0', 2.7], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#f0e4d0', 30, 160], exp: 1.0 } };
const LIGHT_COCKPIT = { tone: { lit: [1.5, 1.48, 1.5], shade: [0.5, 0.56, 0.74], lift: [0.02, 0.025, 0.04], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.99, 0.97],
  env: { hemi: ['#f0f6ff', '#5a6a8a', 1.25], sun: ['#fff6e4', 2.7], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#cfe2f8', 40, 400], exp: 1.0 } };
export const LIGHTS = { office: LIGHT_OFFICE, cockpit: LIGHT_COCKPIT };
const room = (T, name, LIGHT, sunDir) => { const root = new T.Group(); root.name = name; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  return { root, k, V, skip: [], lamps: [], light: JSON.parse(JSON.stringify(LIGHT)), sunDir: sunDir.normalize() }; };
const finish = (T, R, kind, update, marks, extra = {}) => { const { root, light, sunDir, lamps, skip } = R; root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind, indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, marks, ...extra }; return root; };

// ================================================================= PEOPLE ============================================
// pilots in brown leather A-2 jackets over olive flight suits, officers in khaki with service caps, mechanics in olive
export const youSpec = (o = {}) => ({ bean: true, seed: 471, hat: 'aviator', hatC: '#6a4028', hair: '#3a2416', hairStyle: 'side', costume: { base: '#7a8048', coat: '#8a5230', lapels: '#6a3a20', buttons: '#e8d8b0', trousers: '#6d7340', seed: 471 }, legC: '#6d7340', shoe: '#2a1a14', sleeve: '#8a5230', ...o });
export const wifeSpec = (o = {}) => ({ bean: true, seed: 476, hat: 'none', hair: '#8a4a22', hairStyle: 'bob', hip: 0.42, top: 1.33, costume: { base: '#2a8ad8', collar: '#ffffff', buttons: '#ffffff', belt: '#f6f2ea', trousers: null, seed: 476 }, legC: '#f0c8b0', shoe: '#c8302a', sleeve: '#2a8ad8', ...o });
export const officerSpec = (o = {}) => ({ bean: true, seed: 481, hat: 'kepi', hatC: '#c8b078', trimC: '#e0b84a', peak: '#2a2220', hair: '#5a3a22', tache: true, tacheC: '#5a3a22', costume: { base: '#c8b078', collar: '#b8a068', buttons: '#e0b84a', belt: '#7a5a3a', trousers: '#b8a06a', seed: 481 }, legC: '#b8a06a', shoe: '#2a1a14', sleeve: '#c8b078', ...o });
export const driverSpec = (o = {}) => ({ bean: true, seed: 486, hat: 'flatcap', hatC: '#f2f2ec', hair: '#3a2416', costume: { base: '#ffffff', stripes: '#2a6ad8', stripeN: 6, seed: 486 }, legC: '#2a3a5a', shoe: '#2a1a14', sleeve: '#ffffff', ...o });
export const crewSpec = (i = 0, o = {}) => ({ bean: true, seed: 490 + i, hat: i % 2 ? 'flatcap' : 'none', hatC: '#6d7b3a', hair: ['#2a1a12', '#b07a3a', '#5a3418'][i % 3], hairStyle: ['side', 'bowl', 'side'][i % 3], costume: { base: '#6d7b3a', buttons: '#2a2a22', belt: '#3a3020', trousers: '#5e6a32', seed: 490 + i }, legC: '#5e6a32', shoe: '#2a1a14', sleeve: '#6d7b3a', ...o });
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
export { torsoOf };
// a copy of the torso texture with white rib tape across the chest, showing between the open jacket panels
export function bandageTex(T, c) { const tm = torsoOf(c); if (!tm) return null; const src = tm.material.map, img = src.image, cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
  const S = cv.width, cx = S / 2; x.save(); x.beginPath(); x.rect(cx - 60, 60, 120, 300); x.clip();
  for (let i = 0; i < 6; i++) { const y = 120 + i * 38; x.fillStyle = i % 2 ? '#f4f0e6' : '#fbfaf4'; x.beginPath(); x.moveTo(cx - 80, y - 4 + (i % 2) * 6); x.lineTo(cx + 80, y + 2 - (i % 2) * 6); x.lineTo(cx + 80, y + 32); x.lineTo(cx - 80, y + 28); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(26,19,22,.45)'; x.lineWidth = 3; x.stroke(); x.strokeStyle = 'rgba(150,140,120,.3)'; x.lineWidth = 2; for (let u = -70; u < 80; u += 14) { x.beginPath(); x.moveTo(cx + u, y + 6); x.lineTo(cx + u + 6, y + 26); x.stroke(); } }
  x.restore(); const t = new T.CanvasTexture(cv); t.colorSpace = src.colorSpace; t.anisotropy = 8; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.offset.copy(src.offset); t.repeat.copy(src.repeat); t.flipY = src.flipY; return t; }
export function fingerUp(T) { const g = new T.Group(); const m = new T.Mesh(new T.CapsuleGeometry(0.022, 0.09, 4, 8), new T.MeshToonMaterial({ color: '#5a5466', emissive: '#2a2632' })); m.position.set(0, 0.07, 0.01); g.add(m); noCheck(g); g.name = 'fingerUp'; return g; }

// ================================================================= PROPS =============================================
// ---- the silver four-engine bomber ----
const STAR = (T) => cache(T, 'star47', () => canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const cx = w / 2, cy = h / 2, R = h * 0.44;
  // star and bars (bars with a red stripe), 1947 style
  x.fillStyle = '#1f3a8a'; x.fillRect(cx - R * 2.2, cy - R * 0.42, R * 4.4, R * 0.84); x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
  x.fillStyle = '#ffffff'; x.fillRect(cx - R * 2.05, cy - R * 0.3, R * 4.1, R * 0.6); x.fillStyle = '#d8202a'; x.fillRect(cx - R * 2.05, cy - R * 0.1, R * 4.1, R * 0.2);
  x.fillStyle = '#1f3a8a'; x.beginPath(); x.arc(cx, cy, R * 0.94, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.36 : R * 0.9; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); }));
function glazeTex(T) { return cache(T, 'glaze', () => canvasTex(T, 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bfe6ff'); g.addColorStop(0.5, '#5a9ad0'); g.addColorStop(1, '#2a5a90'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { x.save(); x.translate(i * 90 + 20, 0); x.rotate(0.3); x.fillRect(0, -20, 18, h + 60); x.restore(); }
  x.strokeStyle = '#6a7282'; x.lineWidth = 9; for (let u = 0; u <= w; u += w / 12) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v <= h; v += h / 5) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); } })); }
function propSet(T, k, M, p, r, nb = 4) { const hub = new T.Group(); p.add(hub); keepAll(hub);
  k.mesh(new T.ConeGeometry(0.32, 0.8, 16).rotateX(Math.PI / 2), M.silverL, 0, 0, 0.3, { p: hub, ink: 'none' });
  const blades = new T.Group(); hub.add(blades); for (let b = 0; b < nb; b++) { const g = new T.Group(); g.rotation.z = b / nb * TAU; blades.add(g); k.box(0.24, r, 0.05, M.black, 0, r / 2 + 0.15, 0, { p: g, r: 0.03 }); k.box(0.25, 0.18, 0.055, M.yellow, 0, r + 0.05, 0, { p: g, r: 0.02 }); }
  const disc = new T.Mesh(new T.CircleGeometry(r + 0.2, 40), new T.MeshBasicMaterial({ color: '#dfe4ea', transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide })); hub.add(disc); hidden(disc);
  return { hub, blades }; }
export function bomber(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'bomber'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  // fuselage (lathe along z, nose +z)
  const prof = [[0.04, -15.3], [0.42, -14.9], [0.78, -13.6], [1.1, -11.2], [1.38, -7.2], [1.46, -3.2], [1.46, 10.0], [1.43, 11.4]];
  const fg = new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(a, b)), 36).rotateX(Math.PI / 2); k.mesh(fg, M.silver, 0, 0, 0, { ink: 'cyl' });
  // the glazed nose: a rounded bullet of framed glass
  const np = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; np.push(new T.Vector2(1.43 * Math.cos(a) + 0.001, 11.4 + 3.9 * Math.sin(a))); }
  const ng = new T.LatheGeometry(np, 36).rotateX(Math.PI / 2); const gm = new T.MeshStandardMaterial({ map: glazeTex(T), roughness: 0.08, metalness: 0.3 }); k.mesh(ng, gm, 0, 0, 0, { ink: 'cyl' });
  // anti-glare panel and cockpit step
  k.box(0.9, 0.06, 2.2, M.blackG, 0, 1.43, 10.4, { r: 0.02 });
  // wings: tapered, straight, slight dihedral; root at z 2
  const wing = (sx) => { const span = 20.5, c0 = 5.4, c1 = 2.0, g = new T.BoxGeometry(span, 0.62, 1, 12, 1, 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + span / 2) / span, c = lerp(c0, c1, u), z = p.getZ(i), y = p.getY(i); const le = 1.2 - u * 1.0;   // leading edge sweeps back a little
      p.setXYZ(i, sx * (1.3 + u * span), y * lerp(1, 0.4, u) * (z > 0 ? 1.15 : 0.7) + u * span * Math.tan(4.5 * Math.PI / 180), le + (z - 0.5) * c + c / 2 - c0 / 2); }
    g.computeVertexNormals(); k.mesh(g, M.silver, 0, -0.55, 2.0, { ink: 'box' }); };
  wing(-1); wing(1); k.box(2.8, 0.64, 5.4, M.silver, 0, -0.55, 2.0, { r: 0.15 });
  // engines: four nacelles with cowls and props
  const props = [];
  for (const sx of [-1, 1]) for (const xo of [5.4, 10.6]) { const x = sx * xo, yy = -0.4 + xo * Math.tan(4.5 * Math.PI / 180) - 0.15, z0 = 3.6 - xo * 0.06;
    const nac = new T.LatheGeometry([[0.01, -3.8], [0.5, -3.2], [0.74, -1.6], [0.82, 0.4], [0.86, 1.6], [0.8, 2.1]].map(([a, b]) => new T.Vector2(a, b)), 22).rotateX(Math.PI / 2);
    k.mesh(nac, M.silver, x, yy, z0, { ink: 'cyl' }); k.mesh(new T.TorusGeometry(0.78, 0.09, 8, 26), M.silverD, x, yy, z0 + 2.1, { ink: 'none' }); k.cyl(0.72, 0.72, 0.06, M.black, x, yy, z0 + 2.08, { rot: [Math.PI / 2, 0, 0], seg: 22 });
    const P = new T.Group(); P.position.set(x, yy, z0 + 2.3); root.add(P); keepAll(P); props.push({ ...propSet(T, k, M, P, 2.1), sx }); }
  // tail: the tall fin and the tailplanes
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-6.8, 0); s.bezierCurveTo(-7.0, 2.5, -6.6, 6.2, -6.0, 7.4); s.lineTo(-4.6, 7.6); s.bezierCurveTo(-3.8, 5.0, -2.2, 2.0, 0, 0.6); s.closePath();
    const fin = k.ext(s, 0.34, M.silver, 0, 0.9, -8.2, { bevel: 0.06 }); fin.rotation.y = -Math.PI / 2; }
  for (const sx of [-1, 1]) { const g = new T.BoxGeometry(5.6, 0.24, 3.4, 4, 1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = p.getX(i) + 2.8, u = x0 / 5.6, z = p.getZ(i); p.setXYZ(i, sx * (x0 + 0.9), p.getY(i) * lerp(1, 0.5, u), -1.7 + (z + 1.7) * lerp(1, 0.5, u) - u * 0.4); } g.computeVertexNormals(); k.mesh(g, M.silver, 0, 0.3, -12.6, { ink: 'box' }); }
  // gun blisters, tail gunner glass, antennas
  for (const [x, y, z] of [[0, 1.42, 6.0], [0, 1.42, -2.5], [0, -1.4, 7.2], [0, -1.42, -6.0]]) { const b = k.sph(0.5, M.silverD, x, y, z, { seg: 14 }); b.scale.y = 0.55; }
  { const tg = k.sph(0.5, gm, 0, 0.2, -15.1, { seg: 14 }); tg.scale.set(0.9, 1, 0.8); }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const w = k.box(0.04, 0.3, 0.34, M.glassB, sx * 1.44, 0.5, 8.6 - i * 0.8, { r: 0.04, ink: 'none' }); w.rotation.z = sx * 0.12; }
  // markings: the star and bars on both sides of the rear fuselage, a stripe on the fin
  const starM = new T.MeshStandardMaterial({ map: STAR(T), transparent: true, alphaTest: 0.4, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4 });
  for (const sx of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(3.6, 1.8), starM); m.position.set(sx * 1.45, 0.1, -5.5); m.rotation.y = sx * Math.PI / 2; m.userData.inkClass = 'hidden'; root.add(m); }
  for (const sx of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(2.6, 0.45), new T.MeshStandardMaterial({ color: '#d8202a', roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(sx * 0.18, 6.2, -13.7); m.rotation.y = sx * Math.PI / 2; m.userData.inkClass = 'hidden'; root.add(m); }
  // the bomb bay: a dark well with two doors hinged along the belly sides (z -2.2 .. 5.4)
  const BZ0 = -2.4, BZ1 = 5.6, BL = BZ1 - BZ0, BC = (BZ0 + BZ1) / 2;
  k.box(1.9, 0.9, BL, M.greyD, 0, -1.05, BC, { r: 0.02, ink: 'none' });
  for (let i = 0; i < 5; i++) k.box(1.95, 0.06, 0.08, M.steel, 0, -1.48, BZ0 + 0.6 + i * (BL - 1.2) / 4, { r: 0.01 });
  const doors = [-1, 1].map(sx => { const hinge = new T.Group(); hinge.position.set(sx * 1.0, -1.32, BC); root.add(hinge); keepAll(hinge);
    k.box(1.0, 0.07, BL - 0.1, M.silver, -sx * 0.5, -0.04, 0, { p: hinge, r: 0.02 }); return { hinge, sx }; });
  // the shackle: a drop beam the carried plane hangs from
  k.box(0.25, 0.7, 3.2, M.steel, 0, -1.6, 1.6, { r: 0.04 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData.marks = { hang: V(0, -2.35, 1.4), nose: V(0, 0, 15.3), tail: V(0, 0, -15.3) };
  root.userData.set = (t, q = {}) => { const b = q.bay ?? 0; doors.forEach(({ hinge, sx }) => { hinge.rotation.z = sx * b * 1.45; });
    props.forEach(({ blades, sx }, i) => { blades.rotation.z = sx * (t * 46 + i * 0.7); }); };
  root.userData.set(0, {}); noCheck(root); return root; }

// ---- the orange rocket plane (stand-in) ----
export const X1_L = 9.4;
export function x1StandIn(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'x1StandIn'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  const prof = [[0.44, -4.7], [0.56, -4.45], [0.66, -3.4], [0.71, -1.5], [0.71, 0.9], [0.66, 2.2], [0.54, 3.2], [0.36, 4.05], [0.16, 4.55], [0.01, 4.72]];
  k.mesh(new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(a, b)), 32).rotateX(Math.PI / 2), M.orange, 0, 0, 0, { ink: 'cyl' });
  // the flush windscreen (faired into the top of the nose)
  { const g = new T.SphereGeometry(0.6, 20, 10, -0.55, 1.1, 0.12, 0.55); g.rotateX(-Math.PI / 2 + 0.05); const w = k.mesh(g, M.glassB, 0, 0.03, 2.45, { ink: 'none' }); w.scale.set(0.95, 1.05, 1.6); }
  k.box(0.08, 0.04, 0.5, M.orangeD, 0, 0.6, 2.35, { r: 0.015 });
  // the side hatch on the right (outline) and a little step
  for (const [y, z, w, h] of [[0.05, 1.55, 0.04, 0.72], [0.05, 0.85, 0.04, 0.72], [0.41, 1.2, 0.74, 0.04], [-0.31, 1.2, 0.74, 0.04]]) k.box(0.03, h, w, M.black, 0.705, y, z, { r: 0 });
  // straight thin wings, mid fuselage
  const wing = (sx) => { const span = 3.6, c0 = 1.75, c1 = 1.05, g = new T.BoxGeometry(span, 0.13, 1, 8, 1, 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + span / 2) / span, c = lerp(c0, c1, u), z = p.getZ(i); p.setXYZ(i, sx * (0.6 + u * span), p.getY(i) * lerp(1, 0.6, u) * (z > 0 ? 1.1 : 0.6), (z + 0.5) * c - c * 0.55 - u * 0.15); }
    g.computeVertexNormals(); k.mesh(g, M.orange, 0, -0.08, -0.2, { ink: 'box' }); };
  wing(-1); wing(1);
  // the fin and the high tailplane
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-1.7, 0); s.lineTo(-1.55, 1.5); s.lineTo(-0.85, 1.55); s.lineTo(0, 0.25); s.closePath(); const f = k.ext(s, 0.1, M.orange, 0, 0.45, -3.0, { bevel: 0.02 }); f.rotation.y = -Math.PI / 2; }
  for (const sx of [-1, 1]) { const g = new T.BoxGeometry(1.5, 0.08, 0.85); g.translate(sx * 0.8, 0, 0); k.mesh(g, M.orange, 0, 1.05, -4.25, { ink: 'box' }); }
  // the four rocket nozzles
  const NOZ = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4, x = Math.cos(a) * 0.2, y = Math.sin(a) * 0.2; k.cyl(0.09, 0.12, 0.22, M.greyD, x, y, -4.78, { rot: [Math.PI / 2, 0, 0], seg: 14 }); k.cyl(0.075, 0.075, 0.02, M.black, x, y, -4.9, { rot: [Math.PI / 2, 0, 0], seg: 14, ink: 'none' }); NOZ.push(V(x, y, -4.9)); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const FL = flames(T, { noz: NOZ }); FL.position.set(0, 0, 0); root.add(FL);
  root.userData.marks = { nose: V(0, 0, 4.72), tail: V(0, 0, -4.9), art: V(0.62, 0.05, 3.0), cockpit: V(0, 0.4, 2.2) };
  root.userData.set = (t, q = {}) => { FL.userData.set(t, q.rockets ?? 0); };
  root.userData.set(0, {}); noCheck(root); return root; }

// ---- rocket flames: four blue-white cores with orange tips and shock diamonds ----
function flameTex(T) { return cache(T, 'flameTex', () => canvasTex(T, 128, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(190,230,255,1)'); g.addColorStop(0.4, 'rgba(120,170,255,.85)'); g.addColorStop(0.7, 'rgba(255,150,80,.55)'); g.addColorStop(1, 'rgba(255,120,60,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h); const e = x.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.3, 'rgba(0,0,0,0)'); e.addColorStop(0.7, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = e; x.fillRect(0, 0, w, h); })); }
function diamondTex(T) { return cache(T, 'diamond', () => canvasTex(T, 128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(200,230,255,.9)'); g.addColorStop(1, 'rgba(150,190,255,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(64, 64, 64, 40, 0, 0, TAU); x.fill(); })); }
export function flames(T, o = {}) { const g = new T.Group(); g.name = 'flames'; const noz = o.noz || [0, 1, 2, 3].map(i => { const a = i / 4 * TAU + Math.PI / 4; return new T.Vector3(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); });
  const L = o.len ?? 3.4, r = o.r ?? 0.12, tex = flameTex(T), dt = diamondTex(T); const parts = [];
  for (const p of noz) { const f = new T.Group(); f.position.copy(p); g.add(f);
    const mk = (rr, len, op) => { const geo = new T.CylinderGeometry(rr * 0.35, rr, len, 16, 1, true); geo.translate(0, -len / 2, 0); geo.rotateX(-Math.PI / 2); geo.rotateX(Math.PI);   // axis along -z, base at the nozzle
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false, fog: false, opacity: op })); m.renderOrder = 7; f.add(m); return m; };
    const outer = mk(r * 1.25, L, 0.8), inner = mk(r * 0.7, L * 0.55, 1);
    const ds = [0, 1, 2].map(i => { const s = new T.Sprite(new T.SpriteMaterial({ map: dt, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); s.position.set(0, 0, -(0.45 + i * 0.5)); s.renderOrder = 8; f.add(s); return s; });
    parts.push({ f, outer, inner, ds, ph: parts.length * 1.7 }); }
  hidden(g); g.userData.set = (t, k) => { g.visible = k > 0.003; if (!g.visible) return;
    parts.forEach(({ outer, inner, ds, ph }) => { const fl = 1 + 0.08 * Math.sin(t * 61 + ph) + 0.05 * Math.sin(t * 37 + ph * 2); outer.scale.set(k * fl, k * fl, k * fl * (0.85 + 0.15 * Math.sin(t * 23 + ph))); inner.scale.set(k, k, k * fl);
      outer.material.opacity = 0.8 * k; inner.material.opacity = k; ds.forEach((s, i) => { const a = k * (1 - i * 0.22) * (0.85 + 0.15 * Math.sin(t * 50 + i + ph)); s.scale.set(0.3 * a + 1e-3, 0.3 * a + 1e-3, 1); s.material.opacity = a; }); }); };
  g.userData.set(0, 0); return g; }

// ---- sound rings: circles spreading from where the source was when each one left (camera-facing sprites) ----
function ringTex(T) { return cache(T, 'ringTex', () => canvasTex(T, 512, 512, (x, w) => { x.clearRect(0, 0, w, w); x.strokeStyle = 'rgba(23,18,28,.55)'; x.lineWidth = 16; x.beginPath(); x.arc(256, 256, 236, 0, TAU); x.stroke();
  x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 236, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(140,220,255,.9)'; x.lineWidth = 4; x.beginPath(); x.arc(256, 256, 226, 0, TAU); x.stroke(); })); }
export function soundRings(T, o = {}) { const g = new T.Group(); g.name = 'soundRings'; const N = o.n ?? 22, tex = ringTex(T), list = [];
  for (let i = 0; i < N; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false })); s.renderOrder = 6; g.add(s); list.push(s); }
  hidden(g);
  // q: v = source speed (m/s, +z), c = sound speed (m/s), every = seconds between rings, life = ring lifetime (s), t0 = start
  g.userData.set = (t, q = {}) => { const v = q.v ?? 5, c = q.c ?? 6, ev = q.every ?? 0.14, life = q.life ?? 2.6, k = q.k ?? 1, t0 = q.t0 ?? 0; const n0 = Math.floor((t - t0) / ev);
    list.forEach((s, i) => { const n = n0 - i, te = t0 + n * ev, age = t - te; if (n < 0 || age < 0 || age > life) { s.visible = false; return; }
      const R = c * age + 0.15; s.visible = k > 0.01; s.position.set(0, 0, -v * age); s.scale.set(2 * R * 1.08, 2 * R * 1.08, 1);   // in the source's frame: the ring's centre trails behind at -v * age
      s.material.opacity = k * Math.min(1, age * 6) * (1 - sstep(life * 0.6, life, age)); }); };
  return g; }

// ---- the wall of air: ripple shells stacked in front of the nose, then swept back into a cone ----
function wallTex(T) { return cache(T, 'wallTex', () => canvasTex(T, 512, 512, (x, w) => { x.clearRect(0, 0, w, w); const cx = 256;
  const g = x.createRadialGradient(cx, cx, 0, cx, cx, 256); g.addColorStop(0, 'rgba(235,250,255,.75)'); g.addColorStop(0.55, 'rgba(170,225,255,.42)'); g.addColorStop(0.9, 'rgba(120,200,255,.18)'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cx, 256, 0, TAU); x.fill();
  // concentric ripple lines with an ink edge
  for (let i = 1; i <= 6; i++) { const r = i * 38; x.strokeStyle = `rgba(23,18,28,${0.32 - i * 0.03})`; x.lineWidth = 7; x.beginPath(); x.arc(cx, cx, r, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cx, r - 3, 0, TAU); x.stroke(); }
  x.strokeStyle = 'rgba(23,18,28,.55)'; x.lineWidth = 10; x.beginPath(); x.arc(cx, cx, 246, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(255,255,255,1)'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cx, 242, 0, TAU); x.stroke(); })); }
export function airWall(T, o = {}) { const g = new T.Group(); g.name = 'airWall'; const N = o.n ?? 7, R = o.r ?? 3.4, tex = wallTex(T), shells = [];
  // each shell: two half-discs whose radial profile is z = -r (a 45 deg cone); scale.z sets the sweep (0 = flat wall)
  for (let i = 0; i < N; i++) { const halves = [0, 1].map(hf => { const pts = []; for (let j = 0; j <= 12; j++) { const rr = j / 12 * R; pts.push(new T.Vector2(rr + 1e-3, -rr)); }
      const geo = new T.LatheGeometry(pts, 24, hf * Math.PI, Math.PI); geo.rotateX(Math.PI / 2);   // lathe axis y -> z (apex at the origin, cone opening toward -z)
      // planar uv from x, y so the ripple disc maps across the shell
      const p = geo.attributes.position, uv = geo.attributes.uv; for (let q = 0; q < p.count; q++) uv.setXY(q, 0.5 + p.getX(q) / (2 * R), 0.5 + p.getY(q) / (2 * R));
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, opacity: 0.8 })); m.renderOrder = 6; const hg = new T.Group(); hg.add(m); g.add(hg); return hg; });
    shells.push({ halves, i }); }
  // streaming air lines that flow back past the nose
  const lineT = cache(T, 'airLine', () => canvasTex(T, 256, 32, (x, w, h) => { const gg = x.createLinearGradient(0, 0, w, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,.95)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(0, 10, w, 12); }));
  const lines = []; for (let i = 0; i < 14; i++) { const m = new T.Mesh(new T.PlaneGeometry(1, 0.06), new T.MeshBasicMaterial({ map: lineT, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false })); m.renderOrder = 6; const a = i / 14 * TAU + 0.3; g.add(m); lines.push({ m, a, ph: h01(i + 3) }); }
  hidden(g);
  g.userData.set = (t, q = {}) => { const pile = q.pile ?? 0, split = q.split ?? 0, kk = q.k ?? 1; g.visible = kk > 0.01; if (!g.visible) return;
    shells.forEach(({ halves, i }) => { const u = i / (N - 1);
      // before the pile the shells spread far ahead (faint ripples), the pile compresses them into a thick wall just in front of the nose
      const gap = lerp(1.6, 0.16, sstep(0, 1, pile)), zf = 0.25 + i * gap + 0.04 * Math.sin(t * 9 + i * 1.3) * (1 - split);
      const sweep = lerp(0.02, 1.25, sstep(0, 1, split)), zs = -i * 0.6 * split;   // split: cone shells trail back behind the nose tip
      const op = kk * lerp(0.35 + 0.25 * (1 - u), 0.72 - u * 0.25, sstep(0, 1, pile)) * (1 - 0.45 * split) * (0.92 + 0.08 * Math.sin(t * 13 + i));
      halves.forEach((hg, hf) => { const sd = hf ? -1 : 1; hg.position.set(sd * 0.35 * sstep(0.0, 0.5, split) * (1 - sstep(0.6, 1, split)), 0, lerp(zf, zs, sstep(0, 1, split)));
        hg.scale.set(lerp(0.8 + 0.2 * pile, 1.25, split) * (1 + u * 0.15 * split), lerp(0.8 + 0.2 * pile, 1.25, split) * (1 + u * 0.15 * split), Math.max(1e-3, sweep));
        hg.children[0].material.opacity = op; }); });
    lines.forEach(({ m, a, ph }) => { const u = fract(t * 1.6 + ph), r = 0.9 + 0.5 * Math.sin(ph * 9), z = lerp(4, -8, u) * (0.6 + 0.4 * split);
      const rr = z > 0.6 ? r * (1 + (z - 0.6) * 0.25 * (1 - split)) : r + (0.6 - z) * 0.35 * (0.3 + split); m.position.set(Math.cos(a) * rr, Math.sin(a) * rr, z);
      m.rotation.set(0, Math.PI / 2, 0); m.scale.set(2.2, 1, 1); m.material.opacity = kk * Math.sin(Math.PI * u) * (0.35 + 0.5 * pile); }); };
  return g; }

// ---- the Machmeter on a riveted panel ----
function machFace(T) { return cache(T, 'machFace', () => canvasTex(T, 1024, 1024, (x, w) => { const cx = 512, R = 500;
  x.fillStyle = '#1a1c22'; x.beginPath(); x.arc(cx, cx, R, 0, TAU); x.fill(); const g = x.createRadialGradient(cx, cx - 120, 40, cx, cx, R); g.addColorStop(0, '#2e323c'); g.addColorStop(1, '#14161a'); x.fillStyle = g; x.beginPath(); x.arc(cx, cx, R - 6, 0, TAU); x.fill();
  // scale: 0.5 .. 1.4 over 270 deg, starting bottom-left (225 deg on screen)
  const A = (v) => (Math.PI * 0.75) + (v - 0.5) / 0.9 * Math.PI * 1.5;
  x.strokeStyle = '#e0302a'; x.lineWidth = 44; x.beginPath(); x.arc(cx, cx, 405, A(1.0), A(1.4)); x.stroke();
  x.strokeStyle = '#ffc81c'; x.lineWidth = 44; x.beginPath(); x.arc(cx, cx, 405, A(0.9), A(1.0)); x.stroke();
  for (let i = 0; i <= 45; i++) { const v = 0.5 + i * 0.02, a = A(v), big = i % 5 === 0; x.strokeStyle = '#f6f2e6'; x.lineWidth = big ? 14 : 6; x.beginPath(); x.moveTo(cx + Math.cos(a) * 440, cx + Math.sin(a) * 440); x.lineTo(cx + Math.cos(a) * (big ? 360 : 395), cx + Math.sin(a) * (big ? 360 : 395)); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i <= 9; i++) { const v = 0.5 + i * 0.1, a = A(v), one = Math.abs(v - 1) < 1e-6; const lab = one ? '1' : (v < 1 ? '.' + Math.round(v * 10) : (v).toFixed(1)); x.font = FONT(one ? 190 : 92); x.fillStyle = one ? '#ffd23a' : '#f6f2e6';
    const rr = one ? 255 : 290; x.save(); x.translate(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr); if (one) { x.lineWidth = 18; x.strokeStyle = INKC; x.strokeText(lab, 0, 8); } x.fillText(lab, 0, 8); x.restore(); }
  x.font = FONT(110); x.fillStyle = '#f6f2e6'; x.fillText('MACH', cx, cx + 300); x.font = FONT(44, 700); x.fillStyle = '#9aa4b2'; x.fillText('NUMBER', cx, cx + 380); }));
}
export function machmeter(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'machmeter'; const k = makeKit(T, g), sc = o.r ?? 0.5;
  // the panel (black crinkle paint, rivets) with two small gauges
  if (o.panel !== false) { const pt = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); x.fillStyle = '#2c2e34'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = r() < 0.5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = `rgba(${v},${v},${v},.3)`; hx.fillRect(r() * w, r() * h, 2, 2); }
      for (const u of [14, w - 14]) for (let v = 14; v < h; v += 40) { x.fillStyle = '#5a5e68'; x.beginPath(); x.arc(u, v, 5, 0, TAU); x.fill(); x.beginPath(); x.arc(v, u, 5, 0, TAU); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(u, v, 5, 0, TAU); hx.fill(); hx.beginPath(); hx.arc(v, u, 5, 0, TAU); hx.fill(); } }, { strength: 1.2 });
    const pm = new T.MeshStandardMaterial({ map: pt.map, normalMap: pt.normalMap, roughness: 0.6 }); k.box(sc * 4.2, sc * 3.0, 0.08, pm, 0, -sc * 0.1, -0.06, { r: 0.03 });
    for (const [x0, y0, lab] of [[-1.55, 0.95, 'ALT'], [1.55, 0.95, 'FUEL'], [-1.55, -1.0, 'G'], [1.55, -1.0, 'PSI']]) { const gt = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#1a1c22'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.strokeStyle = '#f6f2e6'; x.lineWidth = 6; for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5; x.beginPath(); x.moveTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); x.lineTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90); x.stroke(); } x.fillStyle = '#f6f2e6'; x.font = FONT(44); x.textAlign = 'center'; x.fillText(lab, 128, 190); });
      k.cyl(sc * 0.5, sc * 0.5, 0.05, M.chrome, x0 * sc, y0 * sc, 0, { rot: [Math.PI / 2, 0, 0], seg: 28 }); const f = k.mesh(new T.CircleGeometry(sc * 0.44, 28), new T.MeshBasicMaterial({ map: gt, toneMapped: false }), x0 * sc, y0 * sc, 0.03, { ink: 'none', cast: false }); hidden(f); f.userData.keep = false; }
    for (const [x0, y0, c] of [[-1.7, -0.05, M.lampR], [1.7, -0.05, M.lampG]]) k.sph(sc * 0.09, c, x0 * sc, y0 * sc, 0.03, { seg: 10 }); }
  // the big dial: chrome bezel, face, glass, the needle
  k.cyl(sc * 1.1, sc * 1.12, 0.09, M.chrome, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 48 }); k.mesh(new T.TorusGeometry(sc * 1.08, sc * 0.05, 10, 48), M.chrome, 0, 0, 0.05, { ink: 'none' });
  const face = new T.Mesh(new T.CircleGeometry(sc, 48), new T.MeshBasicMaterial({ map: machFace(T), toneMapped: false })); face.position.z = 0.05; g.add(face); hidden(face);
  const nd = new T.Group(); nd.position.z = 0.075; g.add(nd); keepAll(nd);
  const nm = basic(T, '#ffffff'), nk = basic(T, INKC); const n1 = new T.Mesh(new T.BoxGeometry(sc * 0.07, sc * 0.86, 0.01).translate(0, sc * 0.36, 0), nm); const n0 = new T.Mesh(new T.BoxGeometry(sc * 0.11, sc * 0.92, 0.008).translate(0, sc * 0.36, -0.004), nk);
  const tip = new T.Mesh(new T.BoxGeometry(sc * 0.07, sc * 0.2, 0.012).translate(0, sc * 0.72, 0.001), basic(T, '#ff5a2a')); nd.add(n0, n1, tip); hidden(nd);
  const cap = k.cyl(sc * 0.1, sc * 0.1, 0.03, M.chrome, 0, 0, 0.09, { rot: [Math.PI / 2, 0, 0], seg: 18 }); cap.userData.keep = true;
  const gl = k.mesh(new T.CircleGeometry(sc * 1.02, 48), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.08, depthWrite: false }), 0, 0, 0.11, { ink: 'none', cast: false }); hidden(gl);
  g.updateMatrixWorld(true); mergeStatic(T, g); mergedNoCheck(g);
  // needle angle: v 0.5 -> 225 deg on screen (bottom left), 1.4 -> -45 deg (bottom right); canvas y runs down, so mirror
  g.userData.set = (v, t = 0) => { const a = (Math.PI * 0.75) + (clamp(v, 0.45, 1.45) - 0.5) / 0.9 * Math.PI * 1.5; nd.rotation.z = -(a + Math.PI / 2); };
  g.userData.set(0.8); noCheck(g); return g; }

// ---- a manila folder with a red TOP SECRET stamp ----
export function folder(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'folder'; const k = makeKit(T, g), W = o.w ?? 0.46, H = o.h ?? 0.58;
  const tex = cache(T, 'folderTex', () => canvasTex(T, 800, 1000, (x, w, h) => { const r = K.rng(5); x.fillStyle = '#ecc878'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(120,80,30,${r() * 0.07})`; x.fillRect(r() * w, r() * h, 3, 2); }
    x.strokeStyle = 'rgba(120,80,30,.5)'; x.lineWidth = 6; x.strokeRect(20, 20, w - 40, h - 40);
    // the red stamp, slightly crooked, with a double frame
    x.save(); x.translate(w / 2, h * 0.42); x.rotate(-0.08); x.strokeStyle = '#d0202a'; x.lineWidth = 18; x.strokeRect(-350, -160, 700, 320); x.lineWidth = 7; x.strokeRect(-325, -137, 650, 274);
    x.fillStyle = '#d0202a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(150); x.fillText('TOP', 0, -55); x.fillText('SECRET', 0, 75); x.restore();
    x.fillStyle = 'rgba(40,30,20,.75)'; x.font = FONT(44, 700); x.textAlign = 'center'; x.fillText('PROJECT  FILE  No. 1', w / 2, h * 0.78); x.fillRect(w * 0.2, h * 0.84, w * 0.6, 5); x.fillRect(w * 0.26, h * 0.89, w * 0.48, 5); }));
  const fm = new T.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  const back = k.box(W, H, 0.01, M.manila, 0, H / 2, -0.012, { r: 0.004 });
  const papers = k.box(W * 0.94, H * 0.96, 0.012, M.paper, 0.01, H * 0.49, -0.003, { r: 0.002 });
  const tab = k.box(W * 0.34, 0.05, 0.01, M.manila, W * 0.2, H + 0.02, -0.012, { r: 0.004 });
  const cover = new T.Group(); g.add(cover); keepAll(cover); const cm = new T.Mesh(new T.BoxGeometry(W, H, 0.008).translate(W / 2, H / 2, 0), [M.manila, M.manila, M.manila, M.manila, fm, M.manila]); cm.position.set(-W / 2, 0, 0.006); cm.castShadow = true; cover.add(cm); cover.position.x = 0;
  const pivot = new T.Group(); pivot.position.set(-W / 2, 0, 0); g.add(pivot); keepAll(pivot); cover.remove(cm); cm.position.set(0, 0, 0.006); pivot.add(cm);
  g.userData.open = (kk) => { pivot.rotation.y = -kk * 2.6; };
  noCheck(g); return g; }

// ---- the 1947 newspaper ----
export function newspaper47(T) { const tex = cache(T, 'paper47', () => canvasTex(T, 1024, 1420, (x, w, h) => { x.fillStyle = '#f4efe0'; x.fillRect(0, 0, w, h);
  const r = K.rng(47); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(120,100,70,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = INKC; x.textAlign = 'center'; x.font = '800 96px Georgia, "Times New Roman", serif'; x.fillText('THE DESERT STAR', w / 2, 112);
  x.fillRect(40, 138, w - 80, 6); x.font = '700 30px Georgia, serif'; x.fillText('EXTRA  ·  JUNE 1948  ·  FIVE CENTS', w / 2, 180); x.fillRect(40, 198, w - 80, 3);
  x.font = FONT(168); const L = ['SOUND', 'BARRIER', 'BROKEN!']; L.forEach((l, i) => { x.fillStyle = i === 2 ? '#c8202c' : INKC; x.fillText(l, w / 2, 372 + i * 172); });
  // the photo: a little orange rocket plane streaking across a blue sky
  const py = 760, ph = 380; const sg = x.createLinearGradient(0, py, 0, py + ph); sg.addColorStop(0, '#5a8ac8'); sg.addColorStop(1, '#bcd4ec'); x.fillStyle = sg; x.fillRect(60, py, w - 120, ph);
  x.fillStyle = 'rgba(255,255,255,.85)'; for (const [cx, cy, s] of [[200, py + 280, 1], [780, py + 90, 0.8]]) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(cx + (j - 1.5) * 34 * s, cy + Math.abs(j - 1.5) * 8 * s, (30 - Math.abs(j - 1.5) * 6) * s, 0, TAU); x.fill(); }
  x.save(); x.translate(560, py + 190); x.rotate(-0.18); x.fillStyle = '#ff7418'; x.beginPath(); x.moveTo(170, 0); x.quadraticCurveTo(80, -42, -150, -36); x.lineTo(-150, 36); x.quadraticCurveTo(80, 42, 170, 0); x.fill();
  x.fillRect(-40, -110, 60, 220); x.fillRect(-150, -70, 26, 70); x.fillStyle = '#bfe0ff'; x.beginPath(); x.ellipse(-210, 0, 70, 18, 0, 0, TAU); x.fill(); x.restore();
  x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5; for (let i = 1; i <= 3; i++) { x.beginPath(); x.arc(700, py + 160, 60 * i, Math.PI * 0.75, Math.PI * 1.25); x.stroke(); }
  x.strokeStyle = INKC; x.lineWidth = 4; x.strokeRect(60, py, w - 120, ph);
  x.font = '700 34px Georgia, serif'; x.fillStyle = INKC; x.fillText('Secret rocket plane flew faster than sound', w / 2, py + ph + 52);
  x.textAlign = 'left'; x.fillStyle = 'rgba(40,32,28,.55)'; for (let c = 0; c < 3; c++) for (let l = 0; l < 6; l++) { const lw = 260 + r() * 30; x.fillRect(60 + c * 310, 1235 + l * 28, lw, 10); }
  x.fillStyle = INKC; x.fillRect(40, h - 40, w - 80, 4); }));
  const g = new T.Group(); g.name = 'newspaper47';
  const geo = new T.PlaneGeometry(0.64, 0.88, 8, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.015 * Math.cos(p.getX(i) / 0.32 * Math.PI / 2)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.castShadow = true; g.add(m); noCheck(g); m.userData.inkClass = 'world'; return g; }

// ---- the nose art decal ----
export function noseArt(T, o = {}) { const tex = cache(T, 'noseArt', () => canvasTex(T, 1024, 300, (x, w, h) => { x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(w / 2, h / 2 + 6); x.transform(1, 0, -0.22, 1, 0, 0);   // a slanted, hand-lettered look
  x.font = 'italic 800 118px Poppins, Georgia, serif'; x.lineWidth = 26; x.strokeStyle = INKC; x.strokeText('Glamorous Glennis', 0, 0); x.lineWidth = 12; x.strokeStyle = '#d8202a'; x.strokeText('Glamorous Glennis', 0, 0); x.fillStyle = '#ffffff'; x.fillText('Glamorous Glennis', 0, 0);
  x.restore(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(120, h - 40); x.quadraticCurveTo(w / 2, h - 10, w - 120, h - 40); x.stroke(); }));
  const W = o.w ?? 1.6, H = W * 300 / 1024; const geo = new T.PlaneGeometry(W, H, 12, 1);
  if (o.bend) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -o.bend * Math.pow(p.getX(i) / (W / 2), 2)); geo.computeVertexNormals(); }
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -6 })); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.userData.noFit = true;
  const g = new T.Group(); g.add(m); g.name = 'noseArt'; g.userData.noCheck = true; return g; }

// ---- the speedboat: varnished runabout, bow +z, waterline y 0 ----
export function boatRide(j) {   // j: 0 before the jump, 0..1 over it, 1 after: returns hull lift (m) and pitch (rad, + = bow up)
  const up = sstep(0.0, 0.35, j) * (1 - sstep(0.55, 1, j)), pitch = 0.07 + 0.17 * sstep(0, 0.3, j) * (1 - sstep(0.35, 0.75, j)) - 0.06 * sstep(0.6, 0.8, j) * (1 - sstep(0.8, 1, j));
  return { lift: 0.15 + 0.85 * up, pitch }; }
export function speedboat(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'speedboat'; const hull = new T.Group(); root.add(hull); const k = makeKit(T, hull), V = (x, y, z) => new T.Vector3(x, y, z);
  const L = 6.2, B = 1.9;
  // hull: plan shape (pointed bow) extruded upward, V bottom pinched in
  const s = new T.Shape(); s.moveTo(-B / 2, -L / 2); s.lineTo(B / 2, -L / 2); s.lineTo(B / 2, L * 0.12); s.bezierCurveTo(B / 2, L * 0.33, B * 0.22, L * 0.48, 0, L / 2); s.bezierCurveTo(-B * 0.22, L * 0.48, -B / 2, L * 0.33, -B / 2, L * 0.12); s.closePath();
  const hg = new T.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 16 }); hg.rotateX(-Math.PI / 2);   // shape y -> -z; flip below
  { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = -p.getZ(i); const low = 1 - sstep(0.0, 0.55, y); const zz = z; const sheer = 0.12 * sstep(0.2, 0.5, zz / L);   // bow rises
      p.setXYZ(i, x * (1 - 0.55 * low), y - 0.35 + sheer * sstep(0.4, 0.9, y) - 0.1 * low * (1 - Math.abs(x) / B), zz); } hg.computeVertexNormals(); }
  const hm = M.mahog; k.mesh(hg, hm, 0, 0, 0, { ink: 'box' });
  // white boot stripe, deck, cockpit well, seats, windscreen, chrome rails, flag
  
  const deck = (z0, z1, w0) => { const d = k.box(w0, 0.06, z1 - z0, M.mahog, 0, 0.58, (z0 + z1) / 2, { r: 0.03 }); return d; };
  deck(1.1, 2.6, 1.55); deck(-3.0, -1.7, 1.86);
  { const fs = new T.Shape(); fs.moveTo(-0.78, 0); fs.lineTo(0.78, 0); fs.bezierCurveTo(0.7, 0.4, 0.2, 0.55, 0, 0.6); fs.bezierCurveTo(-0.2, 0.55, -0.7, 0.4, -0.78, 0); const fd = k.ext(fs, 0.06, M.mahog, 0, 0.58, 2.6, { bevel: 0.02 }); fd.rotation.x = -Math.PI / 2; }
  k.box(1.7, 0.32, 2.7, M.leather, 0, 0.42, -0.35, { r: 0.08 });   // the cockpit cushions (red)
  for (const z of [0.55, -0.95]) { k.box(1.6, 0.5, 0.18, M.leather, 0, 0.72, z - 0.25, { r: 0.07 }); }
  k.box(1.6, 0.05, 0.05, M.chrome, 0, 1.0, 0.92, { r: 0.02 }); for (const sx of [-1, 1]) k.box(0.04, 0.42, 0.04, M.chrome, sx * 0.78, 0.8, 0.95, { r: 0.015 });
  { const w = k.box(1.55, 0.36, 0.02, M.glass, 0, 0.84, 0.97, { r: 0.01, ink: 'none' }); w.rotation.x = -0.35; }
  { const wheel = k.mesh(new T.TorusGeometry(0.17, 0.02, 8, 24), M.chrome, -0.36, 0.86, 0.6, { ink: 'none' }); wheel.rotation.x = -0.9; }
  for (const sx of [-1, 1]) k.cyl(0.02, 0.02, 3.4, M.chrome, sx * 0.86, 0.63, 0.2, { rot: [Math.PI / 2, 0, 0], seg: 8 });
  k.cyl(0.015, 0.015, 0.7, M.chrome, 0, 0.95, -2.9, { seg: 6 });
  const flagT = cache(T, 'boatFlag', () => canvasTex(T, 128, 80, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8202a'; for (let i = 0; i < 7; i++) if (i % 2 === 0) x.fillRect(0, i * h / 7, w, h / 7); x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w * 0.45, h * 4 / 7); }));
  const flag = new T.Mesh(new T.PlaneGeometry(0.42, 0.26, 6, 1), new T.MeshStandardMaterial({ map: flagT, side: T.DoubleSide, roughness: 0.7 })); flag.geometry.translate(-0.21, 0, 0); flag.position.set(0, 1.18, -2.9); flag.rotation.y = Math.PI / 2; hull.add(flag); keepAll(flag); flag.userData.noCheck = true;
  hull.updateMatrixWorld(true); mergeStatic(T, hull); mergedNoCheck(hull);
  // the bow wave: a white foam chevron ridge ahead of / around the bow; the V wake behind; spray droplets
  const foamT = cache(T, 'boatFoam', () => { const t = K.foamTex(T, 4); t.repeat.set(3, 1); return t; });
  const ridge = (() => { const nu = 40, nv = 8, pos = [], uv = [], idx = [];
    for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, ax = u * 2.6, az = -Math.abs(u) * 2.2; for (let j = 0; j <= nv; j++) { const v = j / nv, h = Math.pow(Math.sin(Math.PI * v), 0.8) * (1.05 - 0.55 * Math.abs(u)), off = (v - 0.5) * 1.3;
      pos.push(ax + Math.sign(u || 1) * off * 0.6, h, az + off * 0.5); uv.push(i / nu * 3, v); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#ffffff', map: foamT, roughness: 0.7, emissive: '#cfe4f4', emissiveIntensity: 0.35, transparent: true, opacity: 0.95, side: T.DoubleSide, depthWrite: false })); m.renderOrder = 3; return m; })();
  const bw = new T.Group(); bw.add(ridge); root.add(bw); keepAll(bw); noCheck(bw);
  const wakeM = new T.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85 }); const wakes = [-1, 1].map(sx => { const m = new T.Mesh(new T.PlaneGeometry(1.2, 14).rotateX(-Math.PI / 2), wakeM); m.geometry.translate(0, 0, -7); m.position.set(sx * 0.95, 0.04, -2.6); m.rotation.y = sx * 0.28; root.add(m); hidden(m); return m; });
  const prop = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, toneMapped: false })); prop.scale.set(1.1, 1, 2.6); prop.position.set(0, 0.05, -4.2); root.add(prop); hidden(prop);
  const dropT = cache(T, 'drop', () => canvasTex(T, 64, 64, (x) => { x.fillStyle = INKC; x.beginPath(); x.arc(32, 32, 28, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(32, 32, 20, 0, TAU); x.fill(); x.fillStyle = '#bfe6ff'; x.beginPath(); x.arc(38, 38, 8, 0, TAU); x.fill(); }));
  const drops = []; for (let i = 0; i < 26; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 7; root.add(s); hidden(s); drops.push({ s, a: h01(i + 1), b: h01(i + 7), c: h01(i + 13) }); }
  root.userData.marks = { seat: V(-0.36, 0.28, -0.1), seat2: V(0.38, 0.28, -0.1), bow: V(0, 0.5, L / 2) };
  // q.wave: jump phase 0..1 (0 = the ridge sits at the bow, 1 = it has slid under and behind the hull); q.spray 0..1
  root.userData.set = (t, q = {}) => { const j = q.wave ?? 0, sp = q.spray ?? 0.4, R = boatRide(j);
    hull.position.y = R.lift; hull.rotation.x = -R.pitch; hull.position.z = 0;
    bw.position.set(0, 0, lerp(3.4, -5.5, sstep(0.05, 0.8, j))); bw.scale.set(1 + 0.04 * Math.sin(t * 7), (1 + 0.1 * Math.sin(t * 9)) * lerp(1, 0.55, sstep(0.5, 1, j)), 1); ridge.material.opacity = 0.95 * (1 - 0.4 * sstep(0.7, 1, j));
    foamT.offset.x = -t * 1.4;
    wakes.forEach((m, i) => { m.scale.set(1 + 0.06 * Math.sin(t * 5 + i), 1, 1); }); prop.scale.set(1.1 + 0.1 * Math.sin(t * 11), 1, 2.6);
    drops.forEach(({ s, a, b, c }, i) => { const life = 0.7, u = fract(t / life + a), side = i % 2 ? 1 : -1; const burst = sp; s.visible = burst > 0.02;
      if (!s.visible) return; const x0 = side * (0.6 + b * 1.2), z0 = bw.position.z - 0.4 * b, vy = 2.2 + 2.4 * c * burst, vx = side * (1.2 + 1.8 * b), vz = -1.5 - 2 * c;
      s.position.set(x0 + vx * u * life, 0.3 + vy * u * life - 4.9 * Math.pow(u * life, 2), z0 + vz * u * life); const sz = (0.1 + 0.1 * c) * burst * (1 - u * 0.5); s.scale.set(sz, sz, 1); s.material.opacity = Math.min(1, (1 - u) * 4); }); };
  root.userData.hull = hull; root.userData.set(0, {}); noCheck(root); return root; }

// ================================================================= SETS =============================================
// ---- the sky at altitude ----
export function skySet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'skySet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], r = K.rng(o.seed ?? 7);
  const GY = -1500;
  const gt = desertTex(T); gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(6, 6);
  const ground = new T.Mesh(new T.PlaneGeometry(16000, 16000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.position.y = GY; ground.receiveShadow = false; root.add(ground); keepAll(ground); noCheck(ground); ground.userData.noFit = true; ground.userData.inkClass = 'hidden';
  // mountain ridges on the far ground
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 2600 + r() * 2600, h = 260 + r() * 420; const m = k.mesh(new T.ConeGeometry(h * 2.2, h, 7), r() < 0.5 ? M.mtn : M.rock, Math.cos(a) * d, GY + h / 2 - 10, Math.sin(a) * d, { ink: 'none', cast: false }); m.rotation.y = r() * 3; m.userData.noCheck = true; m.userData.noFit = true; }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root); root.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.userData.noFit = true; m.castShadow = false; } });
  // near cloud puffs (painted billboards, always behind solid objects) streaming past along -z
  const puffs = []; for (let i = 0; i < 34; i++) { const c = K.cloud(T, { seed: 300 + i, size: 3 + r() * 6, haze: r() * 0.25 }); const side = i % 2 ? 1 : -1;
    const p0 = V(side * (40 + r() * 320), -120 + r() * 220, r() * 2400 - 1200); c.position.copy(p0); root.add(c); skip.push(c); puffs.push({ c, p0 }); }
  const update = (t, s, q = {}) => { const D = q.dist ?? (q.speed ?? 90) * t; gt.offset.y = (D * 0.25) / (16000 / 6);
    puffs.forEach(({ c, p0 }) => { let z = p0.z - D; z = ((z + 1200) % 2400 + 2400) % 2400 - 1200; c.position.set(p0.x, p0.y, z); }); };
  root.userData = { kind: 'skySet', skipTone: skip, fog: ['#c4dcf4', 600, 5200], update, marks: { fly: V(0, 0, 0) } };
  return root; }

// ---- the sunny lake ----
export function lakeSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'lakeSet'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], r = K.rng(o.seed ?? 11);
  const sea = K.makeSea(T, { size: 3000, color: '#1f9ad8', deep: '#1a62c0', crestC: '#f4fcff', seed: 23 }); sea.userData.noCheck = true; sea.userData.noFit = true; root.add(sea); skip.push(sea);
  // shores: green hills with pines all round at 140-420 m, blue snow-capped mountains behind
  const pineAt = (x, z, h) => { k.cyl(h * 0.05, h * 0.07, h * 0.3, M.trunk, x, h * 0.15 + 1.2, z, { seg: 6 }); for (let j = 0; j < 3; j++) k.mesh(new T.ConeGeometry(h * (0.3 - j * 0.07), h * 0.42, 9), j % 2 ? M.pineD : M.pine, x, 1.2 + h * (0.35 + j * 0.2), z, { ink: 'cyl' }); };
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + r() * 0.2, d = 220 + r() * 120, h = 18 + r() * 24; const m = k.sph(h * 3, i % 3 ? M.greenL : M.green, Math.cos(a) * d * 1.4, -h * 2.2, Math.sin(a) * d, { seg: 16, ink: 'cyl', cast: false }); m.scale.y = 0.6; m.userData.noCheck = true; }
  for (let i = 0; i < 160; i++) { const a = r() * TAU, d = 150 + r() * 150, h = 8 + r() * 9; pineAt(Math.cos(a) * d * 1.4, Math.sin(a) * d, h); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + r() * 0.3, d = 1100 + r() * 500, h = 130 + r() * 120; k.mesh(new T.ConeGeometry(h * 1.4, h, 6), M.mtn, Math.cos(a) * d, h / 2 - 30, Math.sin(a) * d, { ink: 'cyl', cast: false }).userData.noCheck = true;
    k.mesh(new T.ConeGeometry(h * 0.42, h * 0.3, 6), M.mtnS, Math.cos(a) * d, h * 0.85 - 30, Math.sin(a) * d, { ink: 'none', cast: false }).userData.noCheck = true; }
  // a dock with a boathouse and buoys near the run
  const DX = -26, DZ = 30; k.box(3, 0.25, 16, M.woodL, DX, 0.6, DZ, { r: 0.03, uv: 1 }); for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) k.cyl(0.12, 0.12, 2.2, M.trunk, DX + sx * 1.4, -0.3, DZ - 7.5 + i * 3, { seg: 8 });
  k.box(7, 3.6, 6, M.red, DX - 1, 2.4, DZ + 10, { r: 0.05 }); { const rf = k.box(7.8, 0.3, 6.8, M.white, DX - 1, 4.5, DZ + 10, { r: 0.05 }); } k.box(4, 2.6, 0.1, M.greyD, DX - 1, 1.9, DZ + 6.95, { r: 0.02 });
  for (let i = 0; i < 7; i++) { const x = -14 + i * 6 + r() * 2, z = 60 + r() * 40; k.cyl(0.35, 0.3, 0.9, i % 2 ? M.red : M.white, x, 0.2, z, { seg: 12 }); k.sph(0.3, i % 2 ? M.white : M.red, x, 0.75, z, { seg: 10 }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const waterY = (x, z, t) => Math.sin(x * 0.21 + t * 1.1) * 0.09 + Math.sin(z * 0.17 - t * 0.9) * 0.08 + Math.sin((x + z) * 0.55 + t * 1.9) * 0.025;
  const update = (t) => { sea.userData.U.uT.value = t; };
  root.userData = { kind: 'lakeSet', skipTone: skip, fog: ['#cfe6f8', 260, 3200], update, waterY, marks: { run: V(0, 0, -40) } };
  return root; }

// ---- the 1947 office ----
function blindsTex(T) { return cache(T, 'blinds', () => canvasTex(T, 512, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa0f0'); g.addColorStop(0.62, '#bcdcf8'); g.addColorStop(0.63, '#e8c890'); g.addColorStop(1, '#d8b070'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#9ab0d0'; x.beginPath(); x.moveTo(0, h * 0.63); x.lineTo(90, h * 0.5); x.lineTo(200, h * 0.58); x.lineTo(320, h * 0.47); x.lineTo(512, h * 0.6); x.lineTo(512, h * 0.63); x.fill();
  for (let v = 0; v < h; v += 26) { x.fillStyle = 'rgba(250,244,226,.92)'; x.fillRect(0, v, w, 15); x.fillStyle = 'rgba(160,140,110,.6)'; x.fillRect(0, v + 15, w, 2); } x.fillStyle = '#d8d0c0'; x.fillRect(w / 2 - 3, 0, 6, h); })); }
function clockTex(T) { return cache(T, 'clock47', () => canvasTex(T, 256, 256, (x) => { x.fillStyle = '#fbf8ec'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.fillStyle = INKC; x.font = FONT(30); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; x.fillText(String(i), 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); }
  x.strokeStyle = INKC; x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 22); x.moveTo(128, 128); x.lineTo(128 - 8, 128 - 78); x.stroke(); })); }
function photoTex(T) { return cache(T, 'photo47', () => canvasTex(T, 384, 288, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a8ab0'); g.addColorStop(1, '#c8d8e8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#d8c8a0'; x.fillRect(0, h * 0.72, w, h * 0.28);
  x.fillStyle = '#c0c8d0'; x.beginPath(); x.ellipse(190, 120, 120, 18, -0.1, 0, TAU); x.fill(); x.fillRect(150, 70, 30, 100); x.fillStyle = '#ffffff'; x.font = FONT(26); x.textAlign = 'center'; x.fillText('TEST FLIGHT', w / 2, h - 20); })); }
function mapTex(T) { return cache(T, 'map47', () => canvasTex(T, 640, 480, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ecd8'; x.beginPath(); x.ellipse(w * 0.5, h * 0.55, 220, 130, 0.2, 0, TAU); x.fill(); x.strokeStyle = '#a08860'; x.lineWidth = 4; x.stroke();
  x.strokeStyle = '#c8202c'; x.setLineDash([16, 12]); x.lineWidth = 7; x.beginPath(); x.moveTo(110, 380); x.bezierCurveTo(250, 120, 420, 120, 560, 240); x.stroke(); x.setLineDash([]); x.strokeStyle = 'rgba(90,70,50,.35)'; x.lineWidth = 2; for (let u = 0; u < w; u += 64) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 64) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
  x.fillStyle = INKC; x.font = FONT(40); x.textAlign = 'center'; x.fillText('TEST RANGE', w / 2, 50); })); }
export function officeSet(T, o = {}) { const M = mats(T), R = room(T, 'office47', LIGHT_OFFICE, new T.Vector3(-0.5, 0.75, 0.45)), { root, k, V, skip, lamps } = R;
  const ZB = -2.2, HC = 3.0, XL = -3.6, XR = 3.6;
  k.box(XR - XL, 0.1, 7, M.lino, 0, -0.05, 1.2, { r: 0, uv: 1.2, cls: 'silhouette' });
  k.box(XR - XL, HC, 0.12, M.panel, 0, HC / 2, ZB - 0.06, { r: 0, uv: 1.4, cls: 'silhouette' }); k.box(0.12, HC, 4, M.panel, XL, HC / 2, ZB + 2, { r: 0, uv: 1.4, cls: 'silhouette' });
  k.box(XR - XL, 0.18, 0.06, M.wood, 0, 0.09, ZB + 0.03, { r: 0.01 }); k.box(XR - XL, 0.1, 0.08, M.wood, 0, 2.2, ZB + 0.04, { r: 0.01 });
  // the window with venetian blinds and desert sun (bright)
  const win = new T.Mesh(new T.PlaneGeometry(1.7, 1.4), new T.MeshBasicMaterial({ map: blindsTex(T), toneMapped: false })); win.position.set(-1.7, 1.65, ZB + 0.02); root.add(win); hidden(win); skip.push(win);
  for (const [w, h, x, y] of [[1.86, 0.1, -1.7, 2.4], [1.86, 0.12, -1.7, 0.9], [0.08, 1.5, -2.6, 1.65], [0.08, 1.5, -0.8, 1.65]]) k.box(w, h, 0.1, M.white, x, y, ZB + 0.05, { r: 0.01 });
  // the flag, the clock, the photo, the map
  { const fp = k.cyl(0.03, 0.03, 2.3, M.brass, 2.9, 1.15, ZB + 0.6, { seg: 8 }); k.sph(0.06, M.brass, 2.9, 2.33, ZB + 0.6, { seg: 10 });
    const ft = canvasTex(T, 380, 240, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w * 0.4, h * 7 / 13); x.fillStyle = '#ffffff'; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(10 + i * 18.5, 9 + j * 20, 3.4, 0, TAU); x.fill(); } });
    const fg = new T.PlaneGeometry(1.0, 0.64, 10, 6); const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.5) / 1.0; p.setZ(i, 0.06 * Math.sin(u * 5) * u); p.setY(i, p.getY(i) - u * u * 0.18); } fg.computeVertexNormals(); fg.translate(0.5, 0, 0);
    const f = k.mesh(fg, new T.MeshStandardMaterial({ map: ft, side: T.DoubleSide, roughness: 0.75 }), 2.9, 1.95, ZB + 0.6, { ink: 'none' }); f.rotation.y = -1.25; }
  { const c = k.cyl(0.24, 0.24, 0.06, M.black, 0.4, 2.55, ZB + 0.05, { rot: [Math.PI / 2, 0, 0], seg: 28 }); const cf = new T.Mesh(new T.CircleGeometry(0.21, 28), new T.MeshBasicMaterial({ map: clockTex(T), toneMapped: false })); cf.position.set(0.4, 2.55, ZB + 0.09); root.add(cf); hidden(cf); skip.push(cf); }
  { k.box(0.72, 0.56, 0.04, M.black, 1.25, 1.72, ZB + 0.03, { r: 0.01 }); const ph = new T.Mesh(new T.PlaneGeometry(0.62, 0.46), new T.MeshStandardMaterial({ map: photoTex(T), roughness: 0.5 })); ph.position.set(1.25, 1.72, ZB + 0.06); root.add(ph); ph.userData.inkClass = 'hidden'; }
  { k.box(1.3, 1.0, 0.03, M.woodL, XL + 0.07, 1.7, ZB + 2.0, { r: 0.01, rot: [0, Math.PI / 2, 0] }); const mp = new T.Mesh(new T.PlaneGeometry(1.2, 0.9), new T.MeshStandardMaterial({ map: mapTex(T), roughness: 0.7 })); mp.position.set(XL + 0.1, 1.7, ZB + 2.0); mp.rotation.y = Math.PI / 2; root.add(mp); mp.userData.inkClass = 'hidden'; }
  // the desk (centre left) with lamp, phone, typewriter, blotter, in-tray, a mug
  const DX = -1.0, DZ = -0.7, DY = 0.78;
  k.box(1.8, 0.07, 0.9, M.wood, DX, DY, DZ, { r: 0.02 }); for (const sx of [-1, 1]) k.box(0.5, DY - 0.04, 0.84, M.wood, DX + sx * 0.62, (DY - 0.04) / 2, DZ, { r: 0.02 });
  for (let i = 0; i < 3; i++) { k.box(0.44, 0.2, 0.02, M.woodL, DX + 0.62, 0.15 + i * 0.24, DZ + 0.43, { r: 0.01 }); k.box(0.1, 0.025, 0.03, M.brass, DX + 0.62, 0.2 + i * 0.24, DZ + 0.45, { r: 0.008 }); }
  k.box(0.9, 0.012, 0.5, M.green, DX, DY + 0.04, DZ + 0.05, { r: 0.004 });
  { const lb = k.cyl(0.1, 0.12, 0.03, M.brass, DX + 0.72, DY + 0.05, DZ - 0.25, { seg: 16 }); k.cyl(0.012, 0.012, 0.38, M.brass, DX + 0.72, DY + 0.24, DZ - 0.25, { seg: 6 }); const sh2 = k.cyl(0.22, 0.22, 0.12, M.green, DX + 0.64, DY + 0.46, DZ - 0.25, { seg: 18, rot: [0, 0, Math.PI / 2], s: [1, 1, 0.5] }); }
  const bulb = k.box(0.3, 0.02, 0.06, M.lampW, DX + 0.64, DY + 0.4, DZ - 0.25, { r: 0.005, ink: 'none' }); hidden(bulb); skip.push(bulb);
  { k.box(0.2, 0.08, 0.24, M.black, DX + 0.66, DY + 0.08, DZ + 0.2, { r: 0.03 }); k.cyl(0.07, 0.07, 0.02, M.chrome, DX + 0.66, DY + 0.13, DZ + 0.25, { seg: 16 }); const hs = k.box(0.24, 0.05, 0.06, M.black, DX + 0.66, DY + 0.17, DZ + 0.13, { r: 0.025 }); }
  { k.box(0.44, 0.14, 0.32, M.blackG, DX - 0.56, DY + 0.1, DZ - 0.22, { r: 0.04 }); for (let i = 0; i < 12; i++) k.cyl(0.015, 0.015, 0.01, M.white, DX - 0.73 + (i % 6) * 0.07, DY + 0.18, DZ - 0.12 - Math.floor(i / 6) * 0.06, { seg: 8 }); k.cyl(0.03, 0.03, 0.5, M.black, DX - 0.56, DY + 0.2, DZ - 0.34, { rot: [0, 0, Math.PI / 2], seg: 10 }); k.box(0.3, 0.16, 0.005, M.paper, DX - 0.56, DY + 0.3, DZ - 0.34, { r: 0.002 }); }
  k.cyl(0.045, 0.04, 0.1, M.white, DX - 0.35, DY + 0.09, DZ + 0.15, { seg: 14 });
  // the filing cabinet (right of centre), tall olive steel; the top drawer slides out toward +z
  const CX = 0.85, CZ = -1.55, CW = 0.62, CD = 0.7, CH = 1.42;
  k.box(CW, CH, CD, M.olive, CX, CH / 2, CZ, { r: 0.02 }); for (let i = 1; i < 4; i++) { k.box(CW * 0.92, 0.3, 0.02, M.olive, CX, CH - i * 0.34 - 0.06, CZ + CD / 2 + 0.005, { r: 0.008 }); k.box(0.16, 0.03, 0.04, M.chrome, CX, CH - i * 0.34 + 0.02, CZ + CD / 2 + 0.03, { r: 0.01 }); }
  k.box(0.1, 0.06, 0.012, M.paper, CX, CH - 0.34 * 2 + 0.08, CZ + CD / 2 + 0.017, { r: 0.002 });
  const drawer = new T.Group(); drawer.position.set(CX, CH - 0.21, CZ); root.add(drawer); keepAll(drawer);
  { const dk = makeKit(T, drawer); dk.box(CW * 0.92, 0.3, 0.025, M.olive, 0, 0, CD / 2 + 0.005, { r: 0.008 }); dk.box(0.18, 0.035, 0.045, M.chrome, 0, 0.06, CD / 2 + 0.035, { r: 0.012 }); const lab = dk.box(0.12, 0.07, 0.012, M.paper, 0, -0.06, CD / 2 + 0.022, { r: 0.002 });
    dk.box(CW * 0.86, 0.02, CD * 0.95, M.oliveD, 0, -0.13, 0, { r: 0.005 }); for (const sx of [-1, 1]) dk.box(0.02, 0.24, CD * 0.95, M.oliveD, sx * CW * 0.43, -0.02, 0, { r: 0.004 }); dk.box(CW * 0.86, 0.24, 0.02, M.oliveD, 0, -0.02, -CD * 0.47, { r: 0.004 });
    for (let i = 0; i < 5; i++) dk.box(CW * 0.8, 0.2, 0.01, M.manila, 0, -0.02, -CD * 0.35 + i * 0.06, { r: 0.003 });
    // a heavy padlock hasp
    dk.box(0.06, 0.1, 0.03, M.brass, CW * 0.36, 0.05, CD / 2 + 0.03, { r: 0.01 }); }
  k.box(1.0, 0.04, 0.6, M.wood, CX, CH + 0.02, CZ, { r: 0.01 }); k.box(0.3, 0.25, 0.25, M.greyD, CX - 0.2, CH + 0.16, CZ, { r: 0.02 });   // a little safe on top
  // a chair, a hat stand, a waste bin
  k.box(0.5, 0.06, 0.5, M.wood, DX, 0.48, DZ - 0.8, { r: 0.02 }); k.box(0.5, 0.6, 0.05, M.wood, DX, 0.8, DZ - 1.05, { r: 0.02 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 0.46, M.wood, DX + sx * 0.21, 0.23, DZ - 0.8 + sz * 0.21, { seg: 6 });
  k.cyl(0.03, 0.03, 1.8, M.wood, -3.0, 0.9, ZB + 0.8, { seg: 8 }); k.sph(0.2, M.oliveD, -3.0, 1.86, ZB + 0.8, { seg: 12 }); k.cyl(0.25, 0.2, 0.05, M.wood, -3.0, 0.03, ZB + 0.8, { seg: 14 });
  k.cyl(0.16, 0.13, 0.36, M.olive, 1.75, 0.18, ZB + 0.5, { seg: 14, open: true });
  // the ceiling lamp
  const cl = k.cyl(0.3, 0.32, 0.08, M.white, 0, HC - 0.1, 0, { seg: 20 }); const cg = k.cyl(0.27, 0.27, 0.01, M.lampW, 0, HC - 0.145, 0, { seg: 20, ink: 'none' }); hidden(cg); skip.push(cg);
  const update = (t, s, q = {}) => { const d = clamp(q.drawer ?? 0); drawer.position.z = CZ + d * 0.46; drawer.updateMatrixWorld(true); };
  const marks = { officer: V(CX + 0.75, 0, CZ + 0.9), drawer: V(CX, CH - 0.25, CZ + 0.46), drawerFront: V(CX, CH - 0.21, CZ + CD / 2 + 0.46), desk: V(DX, DY + 0.045, DZ + 0.05), cabinet: V(CX, 0, CZ) };
  return finish(T, R, 'office47', update, marks, { drawerG: drawer }); }

// ---- the cockpit stand-in ----
export function cockpitStandIn(T, o = {}) { const M = mats(T), R = room(T, 'cockpitB', LIGHT_COCKPIT, new T.Vector3(0.35, 0.85, 0.4)), { root, k, V, skip, lamps } = R;
  const body = new T.Group(); root.add(body); keepAll(body); const kb = makeKit(T, body);
  // the sky beyond: a big painted backdrop (deep blue to pale, a few clouds)
  const st = canvasTex(T, 512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f58c8'); g.addColorStop(0.6, '#5c9cec'); g.addColorStop(1, '#cfe4f8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy, s] of [[120, 700, 1.2], [400, 560, 0.8], [300, 860, 1.5]]) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(cx + (j - 2) * 30 * s, cy + Math.abs(j - 2) * 7 * s, (30 - Math.abs(j - 2) * 6) * s, 0, TAU); x.fill(); } });
  const sky = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: st, toneMapped: false, fog: false })); sky.position.set(0, 2, -5); root.add(sky); hidden(sky); skip.push(sky);
  // the cockpit tub: green-grey walls round the seat, orange outer skin rim, a frame arch behind the head
  kb.box(1.5, 0.08, 2.2, M.cockpitG, 0, -0.04, 0, { r: 0.02 }); for (const sx of [-1, 1]) { kb.box(0.08, 1.1, 2.2, M.cockpitG, sx * 0.72, 0.55, 0, { r: 0.02 }); kb.box(0.16, 0.08, 2.2, M.orange, sx * 0.72, 1.12, 0, { r: 0.03 });
    for (let i = 0; i < 4; i++) { const gz = -0.6 + i * 0.42; kb.box(0.03, 0.2, 0.3, M.black, sx * 0.67, 0.75, gz, { r: 0.01 }); kb.cyl(0.02, 0.02, 0.05, i % 2 ? M.red : M.yellow, sx * 0.65, 0.8, gz, { rot: [0, 0, Math.PI / 2], seg: 8 }); } }
  kb.box(1.5, 1.3, 0.1, M.cockpitG, 0, 0.65, -0.9, { r: 0.02 }); { const ar = kb.mesh(new T.TorusGeometry(0.76, 0.06, 8, 24, Math.PI), M.orange, 0, 1.1, -0.85, { ink: 'none' }); }
  kb.box(0.62, 0.1, 0.55, M.seatG, 0, 0.42, -0.45, { r: 0.04 }); kb.box(0.62, 0.8, 0.12, M.seatG, 0, 0.82, -0.7, { r: 0.05 });
  // the yoke
  const yoke = new T.Group(); yoke.position.set(0, 0.8, 0.25); body.add(yoke); keepAll(yoke); { const yk = makeKit(T, yoke); yk.cyl(0.025, 0.025, 0.5, M.black, 0, -0.25, 0, { seg: 8 }); yk.box(0.42, 0.05, 0.05, M.black, 0, 0.02, 0, { r: 0.02 }); for (const sx of [-1, 1]) yk.box(0.05, 0.14, 0.06, M.black, sx * 0.21, 0.07, 0, { r: 0.02 }); }
  const update = (t, s, q = {}) => { const sk = q.shake ?? 0; body.position.set(0.012 * sk * Math.sin(t * 53), 0.01 * sk * Math.sin(t * 61 + 1), 0); body.rotation.set(0.004 * sk * Math.sin(t * 47), 0, 0.006 * sk * Math.sin(t * 43 + 2)); yoke.rotation.z = 0.08 * sk * Math.sin(t * 29); };
  return finish(T, R, 'cockpitB', update, { seat: V(0, 0, -0.45) }, { body }); }

// ---- the lakebed base stand-in ----
export function baseStandIn(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'baseB'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], r = K.rng(5);
  k.box(600, 0.2, 600, M.lakebed, 0, -0.1, 0, { r: 0, uv: 0.08, cast: false, cls: 'silhouette' }).userData.noCheck = true;
  // a curved-roof hangar behind
  const HX = 8, HZ = -28; k.box(30, 9, 18, M.silver, HX, 4.5, HZ, { r: 0.1 }); { const rf = k.cyl(10, 10, 30, M.silverD, HX, 6, HZ, { rot: [0, 0, Math.PI / 2], seg: 28 }); rf.scale.set(1, 1, 0.9); } k.box(22, 8, 0.2, M.greyD, HX, 4, HZ + 9.05, { r: 0.02 });
  for (let i = 0; i < 16; i++) { const a = r() * Math.PI - Math.PI, d = 500 + r() * 400, h = 60 + r() * 90; const m = k.mesh(new T.ConeGeometry(h * 2.2, h, 7), M.mtn, Math.cos(a) * d, h / 2 - 5, Math.sin(a) * d, { ink: 'none', cast: false }); m.userData.noCheck = true; }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'baseB', skipTone: skip, fog: ['#e8d0a8', 120, 1400], marks: { plane: V(0, 0, 0), you: V(2.2, 0, 3.6), wife: V(3.3, 0, 3.4) } };
  return root; }

// ---- the instrument panel close-up: the Machmeter in the middle, the windscreen frame and blue sky above ----
//   MB.panelSet(T) INDOOR (bright sky light): update(t, s, { mach, shake }) marks: dial (dial centre, faces +z).
export function panelSet(T, o = {}) { const M = mats(T), R = room(T, 'panelB', LIGHT_COCKPIT, new T.Vector3(0.3, 0.8, 0.5)), { root, k, V, skip } = R;
  const st = canvasTex(T, 512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a50c0'); g.addColorStop(0.55, '#4a8ce6'); g.addColorStop(1, '#bcd8f6'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.92)'; for (const [cx, cy, s] of [[90, 820, 1.3], [420, 700, 0.9], [260, 930, 1.6]]) for (let j = 0; j < 5; j++) { x.beginPath(); x.arc(cx + (j - 2) * 30 * s, cy + Math.abs(j - 2) * 7 * s, (30 - Math.abs(j - 2) * 6) * s, 0, TAU); x.fill(); } });
  const sky = new T.Mesh(new T.PlaneGeometry(6, 8), new T.MeshBasicMaterial({ map: st, toneMapped: false, fog: false })); sky.position.set(0, 2.2, -2.5); root.add(sky); hidden(sky); skip.push(sky);
  const body = new T.Group(); root.add(body); keepAll(body); const kb = makeKit(T, body);
  // the windscreen frame (orange outer skin, dark inner frame) and the glare shield over the panel
  kb.box(2.6, 0.1, 0.5, M.cockpitG, 0, 0.62, -0.1, { r: 0.04 }); kb.box(2.6, 0.07, 0.12, M.black, 0, 0.69, 0.12, { r: 0.03 });
  for (const sx of [-1, 1]) { const p = kb.box(0.12, 1.8, 0.12, M.greyD, sx * 0.95, 1.5, -0.3, { r: 0.03 }); p.rotation.z = -sx * 0.25; kb.box(0.5, 2.4, 0.1, M.orange, sx * 1.35, 1.3, -0.35, { r: 0.03 }); }
  kb.box(2.4, 0.12, 0.12, M.greyD, 0, 2.3, -0.3, { r: 0.03 });
  const dial = machmeter(T, { r: 0.22 }); dial.position.set(0, 0.25, 0); body.add(dial);
  kb.box(2.8, 1.9, 0.2, M.cockpitG, 0, -0.42, -0.16, { r: 0.03 }); for (const [x0, y0] of [[-0.8, -0.35], [0.8, -0.35], [-0.55, -0.62], [0.55, -0.62]]) { kb.box(0.18, 0.1, 0.06, M.black, x0, y0, -0.03, { r: 0.02 }); kb.cyl(0.018, 0.018, 0.08, M.chrome, x0, y0 + 0.06, 0.0, { seg: 8 }); }
  for (const [x0, c] of [[-0.3, M.lampR], [0.3, M.lampG], [0, M.lampY]]) kb.sph(0.03, c, x0, -0.3, -0.04, { seg: 10 });
  const update = (t, s, q = {}) => { const sk = q.shake ?? 0; body.position.set(0.0042 * sk * Math.sin(t * 21.2), 0.0035 * sk * Math.sin(t * 24.4 + 1), 0); body.rotation.set(0, 0, 0.0028 * sk * Math.sin(t * 17.2 + 2)); dial.userData.set(q.mach ?? 0.8, t); };
  return finish(T, R, 'panelB', update, { dial: V(0, 0.25, 0.05) }, { dial }); }
