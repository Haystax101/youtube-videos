// Boston Marathon 1966 (ep 035 "she hid in a bush to run the Boston Marathon") for the Ricks look, part A.
// A bright spring morning in a white New England village at the start (Hopkinton): a long country road with a painted
// START line and a big START banner, a white church with a tall steeple, clapboard colonial houses with shutters and
// picket fences, fresh green and blossoming trees, US flags and bunting, telephone poles, a 1960s card crowd on the
// verges and a bright YELLOW forsythia bush on the right verge just past the start. A running pack (pure function of t),
// card runners for the deep pack, 1960s runners (singlets with paper numbers, satin shorts), the hero's outfits
// (hood up / hood down / black tank / home blouse, Bermuda shorts, white boys' shoes, ponytail), a country road at
// dawn, a teenage bedroom with a marathon poster, a 1960s kitchen, the race director's office (typewriter, trophies),
// a desert highway and a silver 1960s coach with a full interior. Same kit as athens1896.js / clinic1939.js:
// painted textures with relief (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit),
// MeshStandard materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure function of its arguments.
//
//   import * as BO from '../../prototypes/ricks-look/boston1966.js';
//   const S = X.addSet('start', await BO.startVillage(THREE, {}));   OUTDOOR (env 'day'). S.userData.cam = page camera.
//     Set-local: the ROAD runs along z (x -4..4, z -170..330); runners run toward +z. START line + banner at z = 0
//     (poles x +-5.3, banner y 3.6-5.0); the forsythia bush at marks.bush (5.9, 0, 8.5) on the right verge (x > 4);
//     verges x 4..8.4 with the card crowd (skipping the bush zone), picket fences at x +-8.6, houses x >= 13; the white
//     church at (-18, 0, -21) facing the road; telephone poles at x -7.2.
//     update(t, s): s.crowd (cheer 0..1 or fn(t)), s.pack = { tg, rows: [a, b], skip: [[row, lane], ...] | fn, stand }
//       (card runners on pack slots; stand = before the gun, behind the line), s.bushShake (amp or fn(t)), s.era.
//     userData: bush (the forsythia Group; bush.userData.burst(t, t0, dir) petals), era1966 (Group: card crowd,
//       banner, the officials' table: hide it for the present day), setEra('1966' | 'modern'), marks, cams.
//   BO.PACK = { v, rowGap, lanes }; BO.slot(row, lane, t, tg) set-local { x, z, dist } of a pack slot (pure);
//   BO.runCast(c, cam, p, yaw, dist, t, expr, o) poses any sticky as a runner at world p (dist drives the stride).
//   BO.forsythia(T, o) the bush alone.  BO.countryRoad(T) (dawn, env 'golden'), BO.bedroom(T), BO.kitchen(T),
//   BO.office(T) (indoor), BO.highway(T) (desert plains, env 'day'), BO.bus(T) (prop: a silver coach, front +x,
//   userData.drive(xLocal, t) rocks it and spins its wheels), BO.letter(T), BO.typewriter(T), BO.clipboard(T).
//   Specs: youSpec, runnerSpec(i), officialSpec, directorSpec, spectatorSpec(i), passengerSpec.
//   BO.outfit(T, c, o) adds shorts, hood, ponytail, white shoes and the torso looks to a sticky (call fit(t, look)
//   after every place / walkTo / runCast); BO.runnerKit(T, c, i) number + shorts for a runner (call c.userData.fit()).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { inkMaterial } from '../smol-look/bighead.js';
import { cloth } from './sticky.js';
import * as PER from './period.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const hx6 = (rgb) => '#' + rgb.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
const INK = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
const TYPE = (s) => `700 ${s}px "Courier New", Courier, monospace`;
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const rep = (t, a = 1, b = 1) => { for (const m of [t.map, t.normalMap]) if (m) { m.wrapS = m.wrapT = 1000; m.repeat && m.repeat.set(a, b); } return t; };

// ================================================================ MATERIALS ==========================================
function grassTex(T, base = '#62b443', seed = 3) { return rep(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); K.brushClumps(x, hx, w, h, r, { n: 300, tiers: [hx6(sh(base, 0.9)), hx6(sh(base, 0.97)), base, hx6(sh(base, 1.1))], scale: 0.3 });
  for (let i = 0; i < 40; i++) { x.fillStyle = ['#fff6a0', '#ffffff', '#ffe04a'][i % 3]; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 2, 0, TAU); x.fill(); } }, { strength: 0.9 })); }
function tarTex(T, base = '#74747e') { return rep(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(base, 0.9), sh(base, 1.08)], 0.06, 0.12, 30, 120);
  for (let i = 0; i < 2600; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(40,40,48,.25)' : 'rgba(230,230,236,.22)'; const u = r() * w, y = r() * h; x.fillRect(u, y, 2, 2); hx.fillStyle = v < 0.5 ? '#6a6a6a' : '#a0a0a0'; hx.fillRect(u, y, 2, 2); }
  }, { strength: 0.9 })); }
function clapTex(T, base, seed = 1) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), n = 16, bh = h / n; x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, [sh(base, 0.95), sh(base, 1.03)], 0.05, 0.09, 30, 120);
  for (let i = 0; i < n; i++) { const y = i * bh; const g = hx.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, '#c8c8c8'); g.addColorStop(0.92, '#585858'); g.addColorStop(1, '#303030'); hx.fillStyle = g; hx.fillRect(0, y, w, bh);
    x.fillStyle = rgbaS(sh(base, 0.74), 0.85); x.fillRect(0, y + bh - 3, w, 3); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, y + 1, w, 2);
    for (let j = 0; j < 2; j++) { const u = r() * w; x.fillStyle = rgbaS(sh(base, 0.82), 0.5); x.fillRect(u, y, 2, bh - 2); } } }, { strength: 1.8 }); }
function rgbaS(c, a) { return c.replace('rgb(', 'rgba(').replace(')', `,${a})`); }
function shingleTex(T, base = '#5e6272') { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5), rows = 14, rh = h / rows; x.fillStyle = sh(base, 0.7); x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) { let u = (j % 2) * 18 - 18; while (u < w) { const sw = 26 + r() * 22; x.fillStyle = sh(base, 0.86 + r() * 0.28); x.fillRect(u + 1, j * rh + 1, sw - 2, rh - 1);
    const g = hx.createLinearGradient(0, j * rh, 0, (j + 1) * rh); g.addColorStop(0, '#606060'); g.addColorStop(1, '#d0d0d0'); hx.fillStyle = g; hx.fillRect(u + 1, j * rh + 1, sw - 2, rh - 1); u += sw; } } }, { strength: 1.6 }); }
function foliageTex(T, tiers, seed = 9, scale = 0.6) { return K.paint(T, 512, 512, (x, hx, w, h) => { K.brushClumps(x, hx, w, h, K.rng(seed), { n: 230, tiers, scale }); }, { strength: 1.7 }); }
function stoneWallTex(T) { return K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#6a6a66'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, a = 24 + r() * 30, b = 14 + r() * 16; x.fillStyle = sh(['#b8b4a8', '#a8a49c', '#c8c0b0', '#9a9890'][i % 4], 0.9 + r() * 0.2); x.beginPath(); x.ellipse(u, v, a, b, r() * 0.6 - 0.3, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(30,30,30,.5)'; x.lineWidth = 3; x.stroke(); const g = hx.createRadialGradient(u - a * 0.3, v - b * 0.3, 2, u, v, a); g.addColorStop(0, '#f0f0f0'); g.addColorStop(1, '#606060'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(u, v, a, b, 0, 0, TAU); hx.fill(); } }, { strength: 2 }); }
function wallpaperTex(T, base, fl, seed = 4) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  x.fillStyle = rgbaS(sh(base, 0.9), 0.6); for (let u = 0; u < w; u += 64) x.fillRect(u, 0, 18, h);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const u = i * 64 + 32 + (j % 2) * 32, v = j * 64 + 32; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; x.fillStyle = fl[(i + j) % fl.length]; x.beginPath(); x.ellipse(u + Math.cos(a) * 7, v + Math.sin(a) * 7, 6, 4, a, 0, TAU); x.fill(); }
    x.fillStyle = '#f8e070'; x.beginPath(); x.arc(u, v, 3.5, 0, TAU); x.fill(); x.fillStyle = '#6aa04a'; x.beginPath(); x.ellipse(u + 12, v + 10, 6, 2.5, 0.7, 0, TAU); x.fill(); } }, { strength: 0.5 }); }
function panelTex(T, base = '#9a6236') { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const u = i * 256 + 26, v = j * 256 + 26; x.fillStyle = sh(base, 1.08); x.fillRect(u, v, 204, 204); x.strokeStyle = sh(base, 0.7); x.lineWidth = 8; x.strokeRect(u, v, 204, 204); hx.fillStyle = '#b8b8b8'; hx.fillRect(u + 6, v + 6, 192, 192); }
  for (let i = 0; i < 90; i++) { x.strokeStyle = rgbaS(sh(base, 0.8 + r() * 0.3), 0.35); x.lineWidth = 2; x.beginPath(); const v = r() * h; x.moveTo(0, v); x.bezierCurveTo(w * 0.3, v + 6, w * 0.6, v - 6, w, v + r() * 6); x.stroke(); } }, { strength: 1.2 }); }
function checkTex(T, a, b, n = 8) { return K.paint(T, 512, 512, (x, hx, w, h) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); }
  hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; for (let u = 0; u <= w; u += s) { hx.fillRect(u - 1, 0, 2, h); hx.fillRect(0, u - 1, w, 2); } }, { strength: 0.6 }); }
function ribbedTex(T) { return K.paint(T, 512, 128, (x, hx, w, h) => { x.fillStyle = '#d8dee6'; x.fillRect(0, 0, w, h); for (let v = 0; v < h; v += 16) { const g = x.createLinearGradient(0, v, 0, v + 16); g.addColorStop(0, '#f4f8fc'); g.addColorStop(0.5, '#c4ccd6'); g.addColorStop(1, '#9aa4b0'); x.fillStyle = g; x.fillRect(0, v, w, 16);
    const g2 = hx.createLinearGradient(0, v, 0, v + 16); g2.addColorStop(0, '#404040'); g2.addColorStop(0.5, '#e0e0e0'); g2.addColorStop(1, '#404040'); hx.fillStyle = g2; hx.fillRect(0, v, w, 16); } }, { strength: 2.2 }); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const g = grassTex(T); g.map.repeat.set(1, 1);
  return {
    grass: X(g, { roughness: 1 }), grassD: X(grassTex(T, '#58a83e', 8), { roughness: 1 }), tar: X(tarTex(T), { roughness: 0.92 }), tarL: X(tarTex(T, '#8a8a90'), { roughness: 0.92 }),
    gravel: X(tarTex(T, '#b4ad9e'), { roughness: 1 }), dirt: X(rep(K.sandTex(T, { base: '#d8b070', seed: 3 })), { roughness: 1 }),
    clapW: X(clapTex(T, '#f6f4ee', 1)), clapY: X(clapTex(T, '#f6e6b0', 2)), clapB: X(clapTex(T, '#cfe2f2', 3)), clapG: X(clapTex(T, '#d8ead0', 4)), clapR: X(clapTex(T, '#b8402e', 5)), clapP: X(clapTex(T, '#f6d8cc', 6)),
    shingle: X(shingleTex(T)), shingleR: X(shingleTex(T, '#7a4a3e')), brick: X(K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = '#e8d8c4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
      for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const u = i * 64 + (j % 2) * 32 + 2, v = j * 32 + 2; x.fillStyle = sh('#b0503a', 0.86 + r() * 0.24); x.fillRect(u, v, 60, 28); hx.fillStyle = '#c0c0c0'; hx.fillRect(u, v, 60, 28); } }, { strength: 1.5 })),
    stoneW: X(stoneWallTex(T), { roughness: 0.95 }),
    white: S({ color: '#f8f6f0', roughness: 0.55 }), cream: S({ color: '#f2e6c4', roughness: 0.6 }), shutG: S({ color: '#2f5a3e', roughness: 0.5 }), shutK: S({ color: '#2a2c34', roughness: 0.5 }), shutB: S({ color: '#2a4a7a', roughness: 0.5 }),
    doorR: S({ color: '#b02a2a', roughness: 0.4 }), doorG: S({ color: '#2f6a4a', roughness: 0.4 }), doorK: S({ color: '#26262e', roughness: 0.4 }), glass: S({ color: '#3a5a7a', roughness: 0.08, metalness: 0.35 }),
    glassL: S({ color: '#ffe8b0', roughness: 0.3, emissive: '#ffcf80', emissiveIntensity: 0.25 }), stone: S({ color: '#c8c2b4', roughness: 0.9 }), gold: S({ color: '#f0b62a', roughness: 0.3, metalness: 0.5 }),
    wood: S({ color: '#8a5a34', roughness: 0.7 }), woodL: S({ color: '#c8925a', roughness: 0.65 }), woodD: S({ color: '#5a3820', roughness: 0.6 }), pole: S({ color: '#7a5a3e', roughness: 0.9 }), iron: S({ color: '#33363e', roughness: 0.5, metalness: 0.3 }),
    red: S({ color: '#d8262a', roughness: 0.55 }), blue: S({ color: '#1f4ab0', roughness: 0.55 }), navy: S({ color: '#1f2a5a', roughness: 0.55 }), yellow: S({ color: '#ffc81c', roughness: 0.5 }), black: S({ color: '#26242c', roughness: 0.5 }),
    cloth: S({ color: '#fbfaf4', roughness: 0.9, side: T.DoubleSide }), bark: S({ color: '#6a4a32', roughness: 0.95 }), barkB: S({ color: '#e8e2d4', roughness: 0.9 }),
    leaf: X(foliageTex(T, ['#2f7a3a', '#4f9e3a', '#79c443', '#b4e05a'], 9), { roughness: 0.95 }), blossom: X(foliageTex(T, ['#e8a8c0', '#f4c4d6', '#fbe0ea', '#ffffff'], 13), { roughness: 0.9 }),
    forsy: X(foliageTex(T, ['#f0b418', '#ffcf2a', '#ffe25a', '#fff3a0'], 17, 0.32), { roughness: 0.8, emissive: '#b88a00', emissiveIntensity: 0.28 }),
    hill: S({ color: '#6aa04a', roughness: 1, flatShading: true }), hillF: S({ color: '#8ab0c8', roughness: 1, flatShading: true }),
    chrome: S({ color: '#e8eef4', roughness: 0.14, metalness: 0.85 }), steel: S({ color: '#c4ccd6', roughness: 0.3, metalness: 0.55 }), rubber: S({ color: '#24222a', roughness: 0.8 }),
  }; }); }

// ================================================================ SMALL PIECES =======================================
// thin straight cylinder between two points
function rod(T, k, a, b, r, mat, p, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(); const m = k.mesh(new T.CylinderGeometry(r, r, L, o.seg ?? 6, 1, true), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, { p, ink: o.ink ?? 'none', cast: o.cast ?? r > 0.03 });
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
function sagPts(a, b, sag, n = 12) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); } return out; }
// US flag (50 stars, 1966) canvas
function usFlagTex(T) { return cache(T, 'usflag50', () => canvasTex(T, 512, 270, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
  x.fillStyle = '#25336e'; x.fillRect(0, 0, w * 0.4, h * 7 / 13); x.fillStyle = '#f6f2ea'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { x.beginPath(); x.arc(12 + i * 32 + (j % 2) * 16, 9 + j * 15.5, 4.2, 0, TAU); x.fill(); } })); }
// a waving flag: hoist at the group origin, flies toward +x; returns { root, update(t) }
function wavingFlag(T, tex, w, h, seed = 1) { const g = new T.PlaneGeometry(w, h, 14, 7); g.translate(w / 2, -h / 2, 0); const p0 = g.attributes.position.array.slice();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.75, side: T.DoubleSide })); m.castShadow = true; m.userData.keep = true; m.userData.noCheck = true;
  return { root: m, update: (t) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const xx = p0[i * 3], yy = p0[i * 3 + 1], k = xx / w; a.setZ(i, Math.sin(xx * 2.6 - t * 5.4 + yy * 0.7 + seed) * 0.14 * k + Math.sin(xx * 4.3 - t * 7.7 + seed) * 0.04 * k); } a.needsUpdate = true; g.computeVertexNormals(); } }; }
// bunting string of pennants between a and b; returns update(t)
function bunting(T, root, k, a, b, { sag = 0.6, every = 0.42, cols = ['#c8202c', '#f6f2ea', '#25336e'], size = 0.34 } = {}) {
  k.tube(sagPts(a, b, sag, 20), 0.01, mats(T).iron, { cast: false, p: root });
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.floor(L / every)), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-size / 2, 0, 0, size / 2, 0, 0, 0, -size * 1.25, 0], 3)); tri.computeVertexNormals();
  const flags = [], g = new T.Group(); g.userData.keep = true; root.add(g);
  for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z = a[2] + (b[2] - a[2]) * t;
    const m = new T.Mesh(tri, cache(T, 'bunt' + cols[i % cols.length], () => new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.7, side: T.DoubleSide }))); m.position.set(x, y, z); m.rotation.y = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); m.castShadow = true; m.userData.noCheck = true; g.add(m); flags.push(m); }
  return (t) => flags.forEach((f, i) => { f.rotation.x = 0.28 * Math.sin(t * 2.6 + i * 0.9) + 0.1 * Math.sin(t * 5.1 + i * 2.3); }); }
// a far ridge of hills (a ring segment), vertex coloured
function ridge(T, { R = 500, a0 = -1, a1 = 1, h = 60, depth = 140, seed = 1, color = '#6a9a4a', top = null, n = 80, y0 = -3, cx = 0, cz = 0 } = {}) {
  const rows = 5, pos = [], col = [], idx = [], c0 = new T.Color(color), c1 = new T.Color(top || color), c = new T.Color(), o = h01(seed) * 100;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), v = j / rows, rad = R + (v - 0.5) * depth;
    const prof = 0.5 + 0.5 * (0.6 * Math.sin(u * 9 + o) * 0.5 + 0.5 * Math.sin(u * 23 + o * 2) * 0.3 + 0.4), hh = h * prof * Math.pow(Math.sin(Math.PI * v), 0.7);
    pos.push(cx + Math.sin(a) * rad, y0 + hh, cz + Math.cos(a) * rad); c.copy(c0).lerp(c1, clamp(hh / h)); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, cc = a + n + 1, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide })); m.userData.keep = m.userData.noFit = m.userData.noCheck = true; m.userData.inkClass = 'silhouette'; m.castShadow = false; return m; }
// clumpy crown of icosahedra
function crown(T, k, M, p, cx, cy, cz, R, n, seed, mat) { const r = K.rng(seed); for (let i = 0; i < n; i++) { const a = r() * TAU, d = (i ? 0.55 + r() * 0.4 : 0) * R, s = R * (0.55 + r() * 0.35);
  k.mesh(new T.IcosahedronGeometry(s, 1), mat, cx + Math.cos(a) * d, cy + (r() - 0.35) * R * 0.6, cz + Math.sin(a) * d, { p, ink: 'none', cls: 'silhouette' }); } }
function blossomTree(T, k, M, p, x, z, s = 1, seed = 1) { const g = k.group(x, 0, z, h01(seed) * TAU, p); k.cyl(0.13 * s, 0.2 * s, 2.4 * s, M.bark, 0, 1.2 * s, 0, { p: g, seg: 8 });
  for (const [a, l] of [[0.6, 1.4], [-0.7, 1.3], [2.2, 1.2]]) rod(T, k, [0, 2.0 * s, 0], [Math.cos(a) * l * s, 2.9 * s, Math.sin(a) * l * s], 0.07 * s, M.bark, g, { ink: 'cyl' });
  crown(T, k, M, g, 0, 3.4 * s, 0, 1.5 * s, 7, seed, M.blossom); return g; }

// ================================================================ CARD PEOPLE (1966 crowd, the deep pack) ============
function figure(x, o) { // draws one card figure (128 x 256 cell, feet at y 244); o: { body, legs, skirt, hat, hair, up, run, kid, number, scarf }
  const limb = (pts, c = '#a28a96') => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = c; x.lineWidth = 6; x.stroke(); };
  const S = o.kid ? 0.8 : 1; x.save(); x.translate(64, 244); x.scale(S, S); x.translate(-64, -244);
  if (o.run !== undefined) { const f = o.run; if (f === 0) { limb([[52, 244], [50, 212], [56, 180]]); limb([[78, 222], [86, 200], [72, 182]]); } else { limb([[76, 244], [78, 212], [72, 180]]); limb([[48, 222], [40, 200], [56, 182]]); }
    x.fillStyle = o.legs; x.beginPath(); x.moveTo(40, 168); x.lineTo(88, 168); x.lineTo(92, 196); x.lineTo(36, 196); x.closePath(); x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); }
  else if (o.skirt) { x.beginPath(); x.moveTo(42, 160); x.lineTo(86, 160); x.lineTo(96, 214); x.lineTo(32, 214); x.closePath(); x.fillStyle = o.skirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); limb([[54, 244], [55, 212]]); limb([[74, 244], [73, 212]]); }
  else { limb([[54, 244], [56, 182]], o.legs); limb([[74, 244], [72, 182]], o.legs); }
  // torso (bean)
  x.beginPath(); x.ellipse(64, 150, 31, 54, 0, Math.PI, 0); x.lineTo(32, 190); x.quadraticCurveTo(64, 204, 96, 190); x.closePath(); x.fillStyle = o.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  if (o.number) { x.fillStyle = '#fbfaf2'; x.fillRect(48, 128, 32, 26); x.lineWidth = 3; x.strokeRect(48, 128, 32, 26); x.fillStyle = INK; x.font = '800 16px Poppins, Arial'; x.textAlign = 'center'; x.fillText(o.number, 64, 147); }
  else if (o.coat) { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 104); x.lineTo(64, 196); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(54, 102); x.lineTo(64, 122); x.lineTo(74, 102); x.closePath(); x.fill(); if (o.tie) { x.fillStyle = o.tie; x.fillRect(61, 106, 6, 22); } }
  if (o.letter) { x.fillStyle = o.letter; x.font = '800 30px Poppins, Arial'; x.textAlign = 'center'; x.fillText(o.letterT || 'W', 64, 158); }
  x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(76, 110, 16, 76);
  // arms
  if (o.up) { limb([[38, 120], [24, 82], [20, 46]]); limb([[90, 120], [104, 82], [108, 46]]); if (o.wave) { x.fillStyle = o.wave; x.beginPath(); x.moveTo(104, 26); x.lineTo(126, 18); x.lineTo(124, 44); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(); } }
  else if (o.run !== undefined) { const f = o.run; limb(f ? [[38, 122], [26, 150], [40, 166]] : [[38, 122], [30, 104], [44, 88]]); limb(f ? [[90, 122], [100, 104], [86, 88]] : [[90, 122], [102, 150], [88, 166]]); }
  else { limb([[40, 122], [42, 162], [58, 170]]); limb([[88, 122], [86, 162], [70, 170]]); }
  // head
  x.beginPath(); x.ellipse(64, 80, 37, 34, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  if (o.hair && !o.hat) { x.fillStyle = o.hair; x.beginPath(); x.ellipse(64, 62, 36, 18, 0, Math.PI, 0); x.fill(); x.lineWidth = 5; x.stroke(); if (o.pony) { x.beginPath(); x.ellipse(104, 70, 9, 22, -0.4, 0, TAU); x.fill(); x.stroke(); } }
  x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 12, 84, 4.5, 6, 0, 0, TAU); x.fill(); }
  x.lineWidth = 4; x.beginPath(); if (o.up || o.open) { x.ellipse(64, 101, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else { x.moveTo(54, 98); x.quadraticCurveTo(64, 106, 74, 98); x.stroke(); }
  x.lineWidth = 5; x.strokeStyle = INK;
  if (o.hat === 'fedora') { x.fillStyle = o.hatC || '#4a4450'; x.beginPath(); x.ellipse(64, 56, 46, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, 56); x.lineTo(44, 30); x.quadraticCurveTo(64, 22, 84, 30); x.lineTo(88, 56); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#26242a'; x.fillRect(42, 46, 44, 7); }
  if (o.hat === 'cap') { x.fillStyle = o.hatC || '#c8402e'; x.beginPath(); x.ellipse(64, 54, 34, 18, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 56, 22, 6, 0, 0, TAU); x.fill(); x.stroke(); }
  if (o.hat === 'scarf') { x.fillStyle = o.hatC || '#e8302a'; x.beginPath(); x.moveTo(24, 92); x.quadraticCurveTo(22, 40, 64, 38); x.quadraticCurveTo(106, 40, 104, 92); x.lineTo(96, 92); x.quadraticCurveTo(96, 56, 64, 54); x.quadraticCurveTo(32, 56, 32, 92); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(44 + i * 14, 46, 3, 0, TAU); x.fill(); } }
  if (o.hat === 'pillbox') { x.fillStyle = o.hatC || '#ff8ab0'; x.fillRect(46, 38, 36, 16); x.strokeRect(46, 38, 36, 16); }
  x.restore(); }
const CROWD66 = [
  { body: '#5a5e6a', legs: '#3a3e48', coat: true, tie: '#b02a2a', hat: 'fedora', hatC: '#4a4450' }, { body: '#d8302a', skirt: '#2a3a6a', hat: 'scarf', hatC: '#f2d24a' },
  { body: '#8a6a4a', legs: '#4a3a2a', coat: true, tie: '#2a4a8a', hat: 'fedora', hatC: '#6a5040' }, { body: '#2f9a8a', skirt: '#f6f2ea', hair: '#6a3a1e', open: true },
  { body: '#f6f2ea', legs: '#2a3a6a', kid: true, hat: 'cap', hatC: '#1f5fc8', stripes: true }, { body: '#ffc81c', skirt: '#7a2a3a', hat: 'pillbox', hatC: '#ff8ab0', hair: '#2a1a12' },
  { body: '#2a3a6a', legs: '#2a2a34', coat: true, tie: '#e8b030', hat: 'fedora', hatC: '#2a2a30' }, { body: '#c8202c', skirt: '#f6f2ea', hair: '#c8862a', pony: true, letter: '#ffffff', letterT: 'W', open: true },
];
function crowdAtlas66(T) { return cache(T, 'crowd66', () => canvasTex(T, 1024, 512, (x) => { for (let v = 0; v < 8; v++) for (let row = 0; row < 2; row++) { x.save(); x.translate(v * 128, row * 256); figure(x, { ...CROWD66[v], up: row === 1, wave: row === 1 && v % 2 ? '#c8202c' : null }); x.restore(); } })); }
const RUN_C = [['#f6f6f2', '#1f2a5a'], ['#c8202c', '#f6f6f2'], ['#2a5ad8', '#f6f6f2'], ['#f6f6f2', '#c8202c'], ['#e8e2d0', '#26242c'], ['#ffd23a', '#1f2a5a'], ['#2f8a4a', '#f6f6f2'], ['#9ab8e0', '#26242c']];
const RUN_H = ['#2a1a12', '#5a3418', '#c8a050', '#1a1214', '#8a4a22', '#d8d4cc', '#3a2a22', '#6a4a30'];
function runnerAtlas(T) { return cache(T, 'run66', () => canvasTex(T, 1024, 512, (x) => { for (let v = 0; v < 8; v++) for (let row = 0; row < 2; row++) { x.save(); x.translate(v * 128, row * 256);
  figure(x, { body: RUN_C[v][0], legs: RUN_C[v][1], hair: RUN_H[v], run: row, number: String(100 + v * 37 % 900), open: v % 3 === 0 }); x.restore(); } })); }
function cardMesh(T, atlas, n, key) { const geo = new T.PlaneGeometry(0.98, 1.96); geo.translate(0, 0.98, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 1.0 - aCell.y)) * vec2(0.125, 0.5);'); };
  m.customProgramCacheKey = () => 'card66' + key;
  const mesh = new T.InstancedMesh(geo, m, n); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  mesh.userData.cell = cell; return mesh; }
const M4 = {};
function cardSet(T, mesh, i, P, yaw, roll, s, flip, col, row) { const q = M4.q || (M4.q = new T.Quaternion()), e = M4.e || (M4.e = new T.Euler(0, 0, 0, 'YXZ')), m = M4.m || (M4.m = new T.Matrix4()), sc = M4.s || (M4.s = new T.Vector3());
  e.set(0, yaw, roll); q.setFromEuler(e); sc.set(s * (flip ? -1 : 1), s, s); m.compose(P, q, sc); mesh.setMatrixAt(i, m); mesh.userData.cell.setXY(i, col, row); }

// ================================================================ THE RUNNING PACK ===================================
// slots: rows behind the front (rowGap apart), five lanes on the left 3/4 of the road (x <= 1.7) so the right edge
// (x ~ 2.85) stays free for the hero to run beside the pack. tg = the time the front row crosses the start line.
export const PACK = { v: 3.8, rowGap: 1.42, lanes: [-2.9, -1.75, -0.6, 0.55, 1.7], youLane: 2.85 };
export function slot(row, lane, t, tg = 0) { const L = PACK.lanes[lane], s = row * 7.31 + lane * 3.17;
  const x = L + 0.1 * Math.sin(0.9 * t + s), base = PACK.v * (t - tg), z = base - row * PACK.rowGap - (lane % 2) * 0.62 + 0.16 * Math.sin(0.6 * t + s * 1.3);
  return { x, z, dist: base + 0.16 * Math.sin(0.6 * t + s * 1.3) + h01(s) * 0.8 }; }
// a sticky as a runner at world p facing yaw (dist = metres run: the stride is planted)
export function runCast(c, cam, p, yaw, dist, t, expr = 'focus', o = {}) { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); if (cam) c.face2cam(cam, o.k2cam ?? 0.8);
  const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y)); c.pose('run', t, { step: o.step ?? 0.82, ...o, dir, dist }); c.face(expr, t, o.talk || 0, o);
  if (o.look) { c.head.rotation.y = o.look; } c.root.updateMatrixWorld(true); }

// ================================================================ THE FORSYTHIA BUSH =================================
// a 2.6 m wide, 1.75 m tall mound of bright yellow flowering arching branches (forsythia in April). Origin at the ground
// centre. userData: R (radius), H, update(t, amp) wind sway + rustle (amp 0..1), burst(t, t0, dir) yellow petals flung
// along dir (set-local, away from the lens) from t0 (hidden before), front(): local point on the +x face at head height.
export function forsythia(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'forsythia'; const k = makeKit(T, root), r = K.rng(o.seed ?? 31);
  const R = o.R ?? 1.3, H = o.H ?? 1.75, sway = new T.Group(); root.add(sway); sway.userData.keep = true;
  // mound: a core plus ~22 smaller lemon-yellow clumps on a shell (no internal ink, only the silhouette)
  const pts = []; k.mesh(new T.IcosahedronGeometry(R * 0.68, 2), M.forsy, 0, H * 0.45, 0, { p: sway, ink: 'none', cls: 'silhouette', s: [1.1, 0.84, 0.95] });
  for (let i = 0; i < 22; i++) { const u = r() * 1.3 - 0.35, th = i / 22 * TAU * 2.6 + r() * 0.5, sq = Math.sqrt(1 - Math.min(1, u * u)), s = 0.3 + r() * 0.2;
    const x = sq * Math.cos(th) * R * 0.66, y = H * 0.45 + u * R * 0.5, z = sq * Math.sin(th) * R * 0.58;
    k.mesh(new T.IcosahedronGeometry(s, 1), M.forsy, x, y, z, { p: sway, ink: 'none', cls: 'silhouette', s: [1.1, 0.92, 1.05] }); pts.push([x, y, z, s]); }
  // arching sprays: chains of small flower clusters that rise from the mound and bow outward and down (no bare stems)
  const flowerPts = [], SP = [];
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + r() * 0.25, L = R * (1.05 + r() * 0.3), top = H * (0.85 + r() * 0.25);
    for (let j = 0; j < 9; j++) { const u = j / 8, rr = L * (0.35 + 0.65 * u), y = lerp(H * 0.55, top, Math.sin(Math.PI * Math.min(1, u * 1.4)) ) * (1 - 0.55 * u * u) + 0.2 * u * u, sz = 0.15 - 0.08 * u;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.85; SP.push([x, y, z, sz]);
      for (let f = 0; f < 5; f++) flowerPts.push([x + (r() - 0.5) * sz * 2, y + (r() - 0.3) * sz * 1.6, z + (r() - 0.5) * sz * 2]); } }
  { const g = new T.IcosahedronGeometry(1, 1), IM = new T.InstancedMesh(g, M.forsy, SP.length), m = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3();
    SP.forEach(([x, y, z, sz], i) => { q.setFromEuler(new T.Euler(r() * 3, r() * 3, 0)); m.compose(P.set(x, y, z), q, S.set(sz * 1.2, sz, sz * 1.1)); IM.setMatrixAt(i, m); });
    IM.castShadow = true; IM.userData.noCheck = IM.userData.noFit = IM.userData.keep = true; IM.userData.inkClass = 'hidden'; IM.raycast = () => {}; sway.add(IM); }
  // flowers: little 4-petal stars all over the mound surface and along the branches
  for (const [cx, cy, cz, s] of pts) for (let i = 0; i < 30; i++) { const u = r() * 2 - 1, th = r() * TAU, sq = Math.sqrt(1 - u * u), n = [sq * Math.cos(th), u, sq * Math.sin(th)]; if (n[1] < -0.4) continue; flowerPts.push([cx + n[0] * s * 1.12, cy + n[1] * s * 0.9, cz + n[2] * s * 1.05]); }
  for (let i = 0; i < 420; i++) { const u = r() * 2 - 1, th = r() * TAU, sq = Math.sqrt(1 - u * u); if (u < -0.3) continue; flowerPts.push([sq * Math.cos(th) * R * 0.76, H * 0.45 + u * R * 0.58, sq * Math.sin(th) * R * 0.68]); }
  const fg = new T.BufferGeometry(); { const P = [], N = []; for (let p = 0; p < 4; p++) { const a = p / 4 * TAU + 0.4, b = a + 0.5, c = a - 0.5; P.push(0, 0, 0, Math.cos(c) * 0.03, Math.sin(c) * 0.03, 0, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0, 0, 0, 0, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0, Math.cos(b) * 0.03, Math.sin(b) * 0.03, 0); }
    fg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); fg.computeVertexNormals(); }
  const fm = new T.MeshStandardMaterial({ color: '#ffe23a', roughness: 0.55, side: T.DoubleSide, emissive: '#b08a00', emissiveIntensity: 0.35 });
  const FL = new T.InstancedMesh(fg, fm, flowerPts.length); FL.castShadow = false; FL.userData.noCheck = FL.userData.noFit = FL.userData.keep = true; FL.userData.inkClass = 'hidden'; FL.raycast = () => {};
  { const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(); flowerPts.forEach((p, i) => { e.set(r() * TAU, r() * TAU, r() * TAU); q.setFromEuler(e); P.set(...p); S.setScalar(0.8 + r() * 0.6); m.compose(P, q, S); FL.setMatrixAt(i, m); }); }
  sway.add(FL);
  // a few fresh green leaf tufts at the base, a ring of grass
  for (let i = 0; i < 10; i++) { const a = r() * TAU; k.mesh(new T.IcosahedronGeometry(0.2 + r() * 0.12, 0), M.leaf, Math.cos(a) * R * 0.75, 0.15, Math.sin(a) * R * 0.6, { p: root, ink: 'none', cls: 'silhouette' }); }
  // petals for the burst
  const PN = 44, pm = new T.MeshStandardMaterial({ color: '#ffd82a', roughness: 0.55, side: T.DoubleSide, emissive: '#8a6000', emissiveIntensity: 0.25 });
  const PET = new T.InstancedMesh(fg, pm, PN); PET.castShadow = false; PET.userData.noCheck = PET.userData.noFit = PET.userData.keep = true; PET.userData.inkClass = 'hidden'; PET.frustumCulled = false; PET.visible = false; PET.raycast = () => {}; root.add(PET);
  const seeds = [...Array(PN)].map(() => [r() * 2 - 1, r(), r() * 2 - 1, 0.5 + r(), r() * TAU]);
  root.userData = { R, H, kind: 'forsythia',
    update(t, amp = 0) { sway.rotation.set(Math.sin(t * 1.3) * 0.012 + Math.sin(t * 23) * 0.03 * amp, 0, Math.sin(t * 1.1 + 1) * 0.015 + Math.sin(t * 19 + 2) * 0.035 * amp); sway.position.y = Math.abs(Math.sin(t * 17)) * 0.03 * amp; },
    burst(t, t0, dir) { const dt = t - t0; PET.visible = dt > 0 && dt < 1.6; if (!PET.visible) return; const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), d = dir.clone().normalize();
      seeds.forEach(([a, b, c, sp, ph], i) => { P.set(d.x * R * 0.6 + a * 0.4, 1.0 + b * 0.6, d.z * R * 0.6 + c * 0.4).addScaledVector(d, dt * 2.6 * sp).add(new T.Vector3(a * dt * 1.1, dt * 1.6 * b - 2.2 * dt * dt, c * dt * 1.1));
        e.set(ph + dt * 9, ph * 2 + dt * 7, 0); q.setFromEuler(e); S.setScalar(1.6 * (1 - sstep(0.9, 1.6, dt))); m.compose(P, q, S); PET.setMatrixAt(i, m); }); PET.instanceMatrix.needsUpdate = true; },
    front: (y = 1.3) => new T.Vector3(R * 0.82, y, 0) };
  // the hero hides inside it: its clumps are soft foliage, not solid, so the overlap check skips them
  root.traverse(q => { if (q !== root) q.userData.noCheck = true; });
  return root; }

// ================================================================ HOUSES, CHURCH =====================================
// a two-storey New England colonial, front at +z (local); w along x, d deep
function colonial(T, k, M, p, o) { const { w = 11, d = 8, fl = 2, sid = M.clapW, shut = M.shutK, door = M.doorR, roof = M.shingle, seed = 1 } = o, r = K.rng(seed), g = k.group(0, 0, 0, 0, p), H = 2.9 * fl + 0.4;
  k.box(w, 0.5, d, M.stone, 0, 0.25, 0, { p: g, r: 0.02 });
  k.box(w, H - 0.4, d, sid, 0, 0.4 + (H - 0.4) / 2, 0, { p: g, r: 0.02, uv: 3.2 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.18, H - 0.4, 0.18, M.white, sx * w / 2, 0.4 + (H - 0.4) / 2, sz * d / 2, { p: g, r: 0.01 });
  k.box(w + 0.3, 0.26, d + 0.3, M.white, 0, H + 0.08, 0, { p: g, r: 0.02 });
  { const s = new T.Shape(); s.moveTo(-d / 2 - 0.45, 0); s.lineTo(d / 2 + 0.45, 0); s.lineTo(0, d * 0.36); s.closePath(); k.ext(s, w + 0.6, roof, 0, H + 0.2, 0, { p: g, bevel: 0.03, rot: [0, Math.PI / 2, 0] });
    const s2 = new T.Shape(); s2.moveTo(-d / 2, 0); s2.lineTo(d / 2, 0); s2.lineTo(0, d * 0.33); s2.closePath(); k.ext(s2, w - 0.1, sid, 0, H + 0.2, 0, { p: g, bevel: 0, rot: [0, Math.PI / 2, 0] }); }
  k.box(0.9, 2.6, 0.9, M.brick, (r() < 0.5 ? -1 : 1) * w * 0.2, H + d * 0.3, 0, { p: g, r: 0.02, uv: 0.8 });
  const nb = Math.max(3, Math.round(w / 2.1) | 1), win = (x, y) => { k.box(0.86, 1.3, 0.08, M.glass, x, y, d / 2 + 0.03, { p: g, r: 0.01 });
    for (const [ww, hh, xx, yy] of [[1.02, 0.1, x, y + 0.68], [1.06, 0.12, x, y - 0.7], [0.08, 1.3, x - 0.47, y], [0.08, 1.3, x + 0.47, y], [0.86, 0.05, x, y]]) k.box(ww, hh, 0.1, M.white, xx, yy, d / 2 + 0.06, { p: g, r: 0.01 });
    k.box(0.04, 1.3, 0.07, M.white, x, y, d / 2 + 0.07, { p: g, r: 0 }); for (const sd of [-1, 1]) k.box(0.42, 1.38, 0.06, shut, x + sd * 0.73, y, d / 2 + 0.05, { p: g, r: 0.01 }); };
  for (let f = 0; f < fl; f++) for (let i = 0; i < nb; i++) { const x = -w / 2 + (i + 0.5) * w / nb; if (f === 0 && i === (nb - 1) / 2) continue; win(x, 0.4 + f * 2.9 + 1.55); }
  // front door with a pediment and pilasters, a step
  k.box(1.0, 2.15, 0.1, door, 0, 0.4 + 1.08, d / 2 + 0.04, { p: g, r: 0.01 }); k.sph(0.04, M.gold, 0.34, 1.45, d / 2 + 0.12, { p: g });
  for (const sx of [-1, 1]) k.box(0.18, 2.4, 0.14, M.white, sx * 0.64, 0.4 + 1.2, d / 2 + 0.06, { p: g, r: 0.01 });
  { const s = new T.Shape(); s.moveTo(-0.85, 0); s.lineTo(0.85, 0); s.lineTo(0, 0.45); s.closePath(); k.ext(s, 0.16, M.white, 0, 0.4 + 2.45, d / 2 + 0.1, { p: g, bevel: 0.01 }); }
  k.box(1.6, 0.2, 0.7, M.stone, 0, 0.3, d / 2 + 0.35, { p: g, r: 0.02 });
  // side windows
  for (let f = 0; f < fl; f++) for (const sx of [-1, 1]) { const x = sx * (w / 2 + 0.03); k.box(0.08, 1.3, 0.86, M.glass, x, 0.4 + f * 2.9 + 1.55, 0, { p: g, r: 0.01 }); k.box(0.1, 1.42, 1.0, M.white, x - sx * 0.01, 0.4 + f * 2.9 + 1.55, 0, { p: g, r: 0.01 }); k.box(0.11, 1.3, 0.86, M.glass, x + sx * 0.01, 0.4 + f * 2.9 + 1.55, 0, { p: g, r: 0.01 }); }
  return g; }
function church(T, k, M, p) { const g = k.group(0, 0, 0, 0, p), w = 11, d = 19, H = 8.2;
  k.box(w + 0.6, 0.7, d + 0.6, M.stone, 0, 0.35, 0, { p: g, r: 0.02 });
  k.box(w, H, d, M.clapW, 0, 0.7 + H / 2, 0, { p: g, r: 0.02, uv: 3.2 });
  { const s = new T.Shape(); s.moveTo(-w / 2 - 0.45, 0); s.lineTo(w / 2 + 0.45, 0); s.lineTo(0, 4.4); s.closePath(); k.ext(s, d + 0.6, M.shingle, 0, 0.7 + H, 0, { p: g, bevel: 0.03 });
    const s2 = new T.Shape(); s2.moveTo(-w / 2, 0); s2.lineTo(w / 2, 0); s2.lineTo(0, 4.1); s2.closePath(); k.ext(s2, d - 0.1, M.clapW, 0, 0.7 + H, 0, { p: g, bevel: 0 }); }
  // tall arched side windows
  for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) { const z = -d / 2 + 2.6 + i * 3.4, x = sx * (w / 2 + 0.04); k.box(0.1, 3.4, 1.3, M.glass, x, 4.4, z, { p: g, r: 0.02 }); k.box(0.12, 3.6, 1.5, M.white, x - sx * 0.02, 4.4, z, { p: g, r: 0.02 }); k.box(0.13, 3.4, 1.3, M.glass, x + sx * 0.01, 4.4, z, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) k.box(0.08, 3.5, 0.5, M.shutG, x + sx * 0.04, 4.4, z + sd * 0.92, { p: g, r: 0.01 }); }
  // tower at the front (+z): square base, belfry with arches, a white spire with a gold ball
  const TZ = d / 2 + 1.6, tw = 4.2; k.box(tw, H + 5.5, 3.4, M.clapW, 0, 0.7 + (H + 5.5) / 2, TZ, { p: g, r: 0.02, uv: 3.2 });
  k.box(tw + 0.3, 0.3, 3.7, M.white, 0, 0.7 + H + 5.6, TZ, { p: g, r: 0.02 });
  const by = 0.7 + H + 5.75; for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.4, 3.2, 0.4, M.white, sx * 1.5, by + 1.6, TZ + sz * 1.2, { p: g, r: 0.02 });
  k.box(3.6, 0.8, 3.0, M.white, 0, by + 0.2, TZ, { p: g, r: 0.02 }); k.box(3.7, 0.4, 3.1, M.white, 0, by + 3.3, TZ, { p: g, r: 0.02 });
  k.mesh(new T.CylinderGeometry(0.5, 0.6, 0.7, 12), M.gold, 0, by + 1.7, TZ, { p: g });   // the bell
  k.box(3.0, 1.4, 2.6, M.white, 0, by + 4.2, TZ, { p: g, r: 0.03 });
  k.mesh(new T.CylinderGeometry(0.06, 1.35, 9.5, 8), M.white, 0, by + 9.6, TZ, { p: g }); k.sph(0.3, M.gold, 0, by + 14.5, TZ, { p: g }); k.cyl(0.05, 0.05, 1.6, M.gold, 0, by + 15.3, TZ, { p: g, seg: 6 });
  // clock faces on the tower
  const ct = cache(T, 'clock66', () => canvasTex(T, 256, 256, (x, w2, h) => { x.fillStyle = '#fbfaf2'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.lineWidth = 12; x.strokeStyle = '#1a1a22'; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 8; x.beginPath(); x.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); x.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); x.stroke(); }
    x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 50); x.stroke(); x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(188, 128); x.stroke(); }));
  k.mesh(new T.CircleGeometry(1.1, 32), new T.MeshStandardMaterial({ map: ct, roughness: 0.6 }), 0, 0.7 + H + 3.6, TZ + 1.73, { p: g, ink: 'none' });
  // portico: columns, a pediment, double doors, steps
  for (const sx of [-1.5, -0.5, 0.5, 1.5]) k.cyl(0.18, 0.2, 4.2, M.white, sx * 1.1, 0.7 + 2.1, TZ + 2.6, { p: g, seg: 12 });
  k.box(4.4, 0.5, 1.6, M.white, 0, 0.7 + 4.45, TZ + 2.2, { p: g, r: 0.02 });
  { const s = new T.Shape(); s.moveTo(-2.4, 0); s.lineTo(2.4, 0); s.lineTo(0, 1.3); s.closePath(); k.ext(s, 1.7, M.white, 0, 0.7 + 4.7, TZ + 2.2, { p: g, bevel: 0.02 }); }
  k.box(1.8, 2.9, 0.12, M.doorG, 0, 0.7 + 1.45, TZ + 1.74, { p: g, r: 0.01 }); k.box(0.04, 2.9, 0.14, M.white, 0, 0.7 + 1.45, TZ + 1.76, { p: g, r: 0 });
  for (let i = 0; i < 3; i++) k.box(5 - i * 0.3, 0.22, 1.0 - i * 0.2, M.stone, 0, 0.11 + i * 0.22, TZ + 3.6 - i * 0.25, { p: g, r: 0.02 });
  return g; }
function fence(T, k, M, p, x, z0, z1, gaps = []) { for (let z = z0; z < z1; z += 0.16) { if (gaps.some(([a, b]) => z > a && z < b)) continue; k.box(0.07, 0.95, 0.035, M.white, x, 0.48, z, { p, r: 0, cast: false });
  }
  for (const y of [0.3, 0.75]) { let z = z0; for (const [a, b] of [...gaps, [z1, z1]]) { if (b > z && a > z) k.box(0.05, 0.07, a - z, M.white, x + 0.03, y, (z + a) / 2, { p, r: 0, cast: false }); z = b; } } }
function telePoles(T, k, M, p, x, z0, z1, step = 34) { const tops = []; for (let z = z0; z <= z1; z += step) { k.cyl(0.13, 0.16, 9.5, M.pole, x, 4.75, z, { p, seg: 8 }); k.box(0.12, 0.12, 2.2, M.pole, x, 8.8, z, { p, r: 0.01, rot: [0, Math.PI / 2, 0] }); k.box(0.12, 0.12, 1.6, M.pole, x, 8.2, z, { p, r: 0.01, rot: [0, Math.PI / 2, 0] });
  for (const dx of [-0.95, -0.35, 0.35, 0.95]) k.cyl(0.035, 0.035, 0.12, M.white, x + dx, 8.92, z, { p, seg: 6 }); tops.push(z); }
  for (let i = 1; i < tops.length; i++) for (const [dx, y] of [[-0.95, 8.94], [-0.35, 8.94], [0.35, 8.94], [0.95, 8.94], [-0.6, 8.32], [0.6, 8.32]]) k.tube(sagPts([x + dx, y, tops[i - 1]], [x + dx, y, tops[i]], 0.45, 10), 0.012, M.iron, { p, cast: false }); }

// ================================================================ THE START VILLAGE ==================================
export async function startVillage(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'hopkinton1966'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 66);
  const skip = [], upd = [], era = new T.Group(); era.name = 'era1966'; era.userData.keep = true; root.add(era);
  const Z0 = -170, Z1 = 330, ZL = Z1 - Z0, ZC = (Z0 + Z1) / 2;
  // ---- ground: grass, the road with gravel edges, verges ----
  { const gm = M.grass.clone(); gm.map = M.grass.map.clone(); gm.map.needsUpdate = true; gm.map.repeat.set(450, 550); gm.normalMap = null;
    const g = k.mesh(new T.PlaneGeometry(900, 1100), gm, 0, -0.02, ZC, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); g.userData.noCheck = true; }
  { const tm = M.tar.clone(); tm.map = M.tar.map.clone(); tm.map.needsUpdate = true; tm.map.repeat.set(2, ZL / 4); tm.normalMap = M.tar.normalMap.clone(); tm.normalMap.needsUpdate = true; tm.normalMap.repeat.set(2, ZL / 4);
    const rd = k.mesh(new T.PlaneGeometry(8, ZL), tm, 0, 0.005, ZC, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); rd.userData.noCheck = true;
    for (const sx of [-1, 1]) { const gv = k.mesh(new T.PlaneGeometry(0.5, ZL), M.gravel, sx * 4.2, 0.004, ZC, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); gv.userData.noCheck = true;
      k.box(0.12, 0.012, ZL, M.white, sx * 3.82, 0.012, ZC, { r: 0, cast: false, ink: 'none' }); }
    for (let z = Z0; z < Z1; z += 7) k.box(0.12, 0.012, 3.2, M.white, 0, 0.012, z, { r: 0, cast: false, ink: 'none' });
    // the START line, painted
    k.box(8, 0.014, 0.45, M.white, 0, 0.014, 0, { r: 0, cast: false, ink: 'none' }); }
  // ---- the START banner across the road (front faces +z), poles with bunting and flags ----
  { const tex = canvasTex(T, 2048, 320, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#25336e'; x.fillRect(0, 0, w, 34); x.fillRect(0, h - 34, w, 34); x.fillStyle = '#c8202c'; x.fillRect(0, 34, w, 12); x.fillRect(0, h - 46, w, 12);
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(200); x.lineWidth = 16; x.strokeStyle = '#7a1018'; x.strokeText('START', w / 2, h / 2 + 8); x.fillStyle = '#d8262a'; x.fillText('START', w / 2, h / 2 + 8);
      x.font = FONT(64, 800); x.fillStyle = '#25336e'; x.fillText('BOSTON', 300, h / 2 + 4); x.fillText('MARATHON', w - 330, h / 2 + 4); for (const u of [560, w - 600]) { x.beginPath(); x.arc(u, h / 2 + 4, 16, 0, TAU); x.fill(); } });
    const bw = 10.2, bh = 1.45, B = new T.Group(); era.add(B);
    const bg = new T.PlaneGeometry(bw, bh, 24, 3), bp = Float32Array.from(bg.attributes.position.array), bm = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide });
    const ban = new T.Mesh(bg, bm); ban.position.set(0, 4.35, 0); ban.castShadow = true; ban.userData.noCheck = true; B.add(ban);
    upd.push((t) => { const P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const x = bp[i * 3]; P.setZ(i, Math.sin(t * 2.4 + x * 0.6) * 0.07 * (1 - (x / (bw / 2)) ** 2)); P.setY(i, bp[i * 3 + 1] - 0.1 * (1 - (x / (bw / 2)) ** 2)); } P.needsUpdate = true; bg.computeVertexNormals(); });
    const kb = makeKit(T, B); for (const sx of [-1, 1]) { kb.cyl(0.09, 0.11, 6.4, M.white, sx * 5.3, 3.2, 0, { seg: 10 }); for (let y = 0.5; y < 6; y += 0.8) kb.cyl(0.115, 0.115, 0.28, M.red, sx * 5.3, y, 0, { seg: 10 }); kb.sph(0.16, M.gold, sx * 5.3, 6.5, 0);
      kb.tube([[sx * 5.3, 5.08, 0], [sx * 5.1, 5.08, 0]], 0.02, M.iron, {}); const F = wavingFlag(T, usFlagTex(T), 1.5, 0.82, sx * 3); F.root.position.set(sx * 5.3 + 0.1, 6.35, 0); F.root.rotation.y = sx > 0 ? 0 : Math.PI; B.add(F.root); upd.push(F.update); }
    upd.push(bunting(T, B, kb, [-5.3, 5.9, 0], [5.3, 5.9, 0], { sag: 0.7 }));
    // the officials' table by the left pole: white cloth, a megaphone, a box of numbers
    const tg = kb.group(-6.3, 0, -1.2, 0); kb.box(1.8, 0.05, 0.75, M.cloth, 0, 0.76, 0, { p: tg, r: 0.01 }); kb.box(1.84, 0.4, 0.79, M.cloth, 0, 0.58, 0, { p: tg, r: 0.01 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) kb.cyl(0.025, 0.025, 0.76, M.woodD, sx * 0.82, 0.38, sz * 0.32, { p: tg, seg: 6 });
    kb.box(0.4, 0.18, 0.3, M.woodL, -0.4, 0.88, 0, { p: tg, r: 0.02 }); kb.cyl(0.04, 0.13, 0.4, M.red, 0.45, 0.9, 0.05, { p: tg, seg: 14, open: true, rot: [0, 0, Math.PI / 2] }); kb.box(0.3, 0.02, 0.22, M.white, 0.0, 0.8, 0.1, { p: tg, r: 0 }); }
  // ---- the church (left, behind the start), the houses, fences, trees ----
  { const c = church(T, k, M, root); c.position.set(-19, 0, -22); c.rotation.y = Math.PI / 2; }
  const HS = [[1, -44, 'clapW', 'shutK', 'doorR', 12, 8], [1, -25, 'clapY', 'shutG', 'doorK', 10, 7.5], [1, 20, 'clapW', 'shutG', 'doorR', 11, 8], [1, 37, 'clapB', 'shutK', 'doorK', 10, 7.5], [1, 54, 'clapW', 'shutB', 'doorG', 12, 8], [1, 72, 'clapG', 'shutK', 'doorR', 10, 7.5], [1, 92, 'clapP', 'shutK', 'doorK', 11, 8], [1, 112, 'clapW', 'shutG', 'doorR', 12, 8],
    [-1, 4, 'clapW', 'shutK', 'doorR', 12, 8], [-1, 21, 'clapR', 'shutK', 'doorK', 10, 7.5], [-1, 38, 'clapW', 'shutG', 'doorR', 11, 8], [-1, 56, 'clapY', 'shutK', 'doorG', 10, 7.5], [-1, 74, 'clapW', 'shutB', 'doorR', 12, 8], [-1, 94, 'clapB', 'shutK', 'doorK', 10, 7.5], [-1, 114, 'clapW', 'shutG', 'doorR', 11, 8], [-1, -58, 'clapY', 'shutG', 'doorR', 10, 7.5], [1, -63, 'clapW', 'shutK', 'doorG', 11, 8]];
  HS.forEach(([sd, z, sid, shut, door, w, d], i) => { const h = colonial(T, k, M, root, { w, d, sid: M[sid], shut: M[shut], door: M[door], roof: i % 3 === 1 ? M.shingleR : M.shingle, seed: 10 + i }); h.position.set(sd * (14 + d / 2 + (i % 2) * 1.5), 0, z); h.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
    // a flag pole bracket on some porches
    if (i % 3 === 0) { const F = wavingFlag(T, usFlagTex(T), 1.1, 0.6, i); const fg = k.group(sd * (14 - 0.2), 2.9, z + 2.1, 0); rod(T, k, [0, 0, 0], [-sd * 1.0, 0.8, 0], 0.025, M.white, fg); F.root.position.set(-sd * 1.0, 0.8, 0); F.root.rotation.y = sd > 0 ? Math.PI : 0; F.root.rotation.z = -0.3; fg.add(F.root); upd.push(F.update); }
    // bunting along the eaves of the houses near the start
    if (Math.abs(z) < 60) upd.push(bunting(T, root, k, [sd * 13.9, 3.2, z - w / 2 + 0.4], [sd * 13.9, 3.2, z + w / 2 - 0.4], { sag: 0.35, every: 0.5 })); });
  fence(T, k, M, root, -8.6, -80, 130, [[-31, -27], [14, 18], [50, 54]]); fence(T, k, M, root, 8.6, -80, 130, [[-25, -21], [1, 21], [56, 60]]);
  // trees: CC0 spring trees behind the fences, white-pink blossom trees in front gardens, more out along the road
  const TREES = []; for (const sd of [-1, 1]) for (let z = -120; z < 320; z += 9 + r() * 6) { if (z > -34 && z < -8 && sd < 0) continue; const x = sd * (10.5 + r() * 2.4 + (z > 125 ? -1.5 : 0)); TREES.push([x, z, r()]); }
  for (const [x, z, q] of TREES) { if (q < 0.3 && z < 130) { blossomTree(T, k, M, root, x, z, 0.9 + q, Math.round(z * 3)); continue; } const t = await PER.autumnTree(T, { height: 8 + q * 4, hue: -14 }); t.position.set(x + Math.sign(x) * 2.5, 0, z); t.rotation.y = q * TAU; root.add(t); }
  for (let i = 0; i < 40; i++) { const sd = r() < 0.5 ? -1 : 1, z = -150 + r() * 460, x = sd * (32 + r() * 60); const t = await PER.autumnTree(T, { height: 9 + r() * 5, hue: -10 - r() * 10 }); t.position.set(x, 0, z); t.rotation.y = r() * TAU; root.add(t); }
  // fields and stone walls beyond the village, past z 130
  for (const sd of [-1, 1]) for (let z = 130; z < 320; z += 1.2) k.mesh(new T.IcosahedronGeometry(0.34 + h01(z * 7 + sd) * 0.14, 0), M.stoneW, sd * (8.6 + (h01(z) - 0.5) * 0.2), 0.25, z, { cast: false, s: [1.2, 0.8, 1.3], ink: 'box' });
  // telephone poles along the left verge
  telePoles(T, k, M, root, -7.4, -150, 320);
  // a few more forsythias and lilac/green shrubs in gardens (the hero bush is separate)
  for (const [x, z, s] of [[-9.6, -6, 0.6], [11.5, -14, 0.55], [-10, 30, 0.5], [10.5, 45, 0.6]]) { const b = forsythia(T, { seed: Math.round(z * 7), R: 1.3 * s, H: 1.75 * s }); b.position.set(x, 0, z); root.add(b); upd.push((t) => b.userData.update(t, 0)); }
  for (let i = 0; i < 24; i++) { const sd = r() < 0.5 ? -1 : 1, z = -60 + r() * 180; if (sd > 0 && z > 2 && z < 16) continue; const g = k.group(sd * (9.4 + r() * 1.5), 0, z, 0); crown(T, k, M, g, 0, 0.55, 0, 0.7, 4, i, M.leaf); }
  // the hero bush: bright yellow forsythia on the right verge just past the start
  const BUSH = forsythia(T, { seed: 31 }); BUSH.position.set(5.9, 0, 8.5); root.add(BUSH); keepAll(BUSH);
  // far hills
  root.add(ridge(T, { R: 700, a0: -1.2, a1: 1.2, h: 70, depth: 200, seed: 3, color: '#5a9a48', top: '#7ab05a', cz: 80 }));
  root.add(ridge(T, { R: 1300, a0: -1.0, a1: 1.0, h: 160, depth: 300, seed: 5, color: '#8ab0c4', top: '#a8c4d4', cz: 80 }));
  root.add(ridge(T, { R: 700, a0: Math.PI - 1.2, a1: Math.PI + 1.2, h: 60, depth: 200, seed: 7, color: '#5a9a48', top: '#7ab05a', cz: 80 }));
  // ---- the 1966 crowd on the verges (cards) ----
  const list = []; for (const sd of [-1, 1]) for (let row = 0; row < 3; row++) for (let z = -40; z <= 300; z += 0.85) { if (sd > 0 && z > 2.5 && z < 15.5) continue; if (Math.abs(z) < 1.4 && row < 2) continue; if (sd < 0 && z > -3 && z < 1 && row < 2) continue; if (r() > (z < 60 ? 0.86 : 0.55)) continue;
    const x = sd * (5.1 + row * 0.95 + (r() - 0.5) * 0.3); list.push({ x, z: z + (r() - 0.5) * 0.4, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95 + r() * 0.1, flip: r() < 0.5 }); }
  const CROWD = cardMesh(T, crowdAtlas66(T), list.length, 'crowd'); era.add(CROWD); skip.push(CROWD);
  // ---- the deep pack (cards on slots) ----
  const PN = 5 * 60, PACKC = cardMesh(T, runnerAtlas(T), PN, 'pack'); root.add(PACKC); skip.push(PACKC); PACKC.visible = false;
  // ---- birds ----
  const birds = []; { const bm = new T.MeshStandardMaterial({ color: '#2a2a34', roughness: 0.6, side: T.DoubleSide }), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.32, 0.1, 0.06, 0, 0, 0.18, 0, 0, 0, -0.32, 0.1, 0.06, 0, 0, 0.18], 3)); wg.computeVertexNormals();
    for (let i = 0; i < 10; i++) { const m = new T.Mesh(wg, bm); m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.castShadow = false; root.add(m); birds.push({ m, cx: (r() - 0.5) * 50, cz: -30 + r() * 90, R: 5 + r() * 8, y: 14 + r() * 8, w: 0.3 + r() * 0.2, ph: r() * TAU }); } }
  mergeStatic(T, root);
  root.updateMatrixWorld(true);
  const marks = { start: V(0, 0, 0), bush: V(5.9, 0, 8.5), poleL: V(-5.3, 0, 0), poleR: V(5.3, 0, 0), table: V(-6.3, 0, -1.2), church: V(-19, 0, -22) };
  const M4b = new T.Matrix4(), inv = new T.Matrix4(), lc = new T.Vector3(), PP = new T.Vector3();
  root.userData = { kind: 'startVillage', skipTone: skip, fog: ['#d4e4f2', 140, 1800], marks, bush: BUSH, era1966: era, cam: null, crowd: CROWD, packCards: PACKC,
    cams: { wide: { p: V(1.5, 2.2, 22), l: V(-1, 2.6, -4) } },
    setEra(e) { era.visible = e !== 'modern'; },
    update(t, s = {}) { const cam = root.userData.cam; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cam) lc.copy(cam.position).applyMatrix4(inv); else lc.set(0, 2, 30);
      if (s.era) root.userData.setEra(s.era);
      for (const f of upd) f(t);
      BUSH.userData.update(t, typeof s.bushShake === 'function' ? s.bushShake(t) : (s.bushShake || 0));
      // crowd cards: face the lens, idle sway, cheer
      const ch = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd ?? 0.3);
      list.forEach((p, i) => { const up = p.c < ch ? 1 : 0, j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 : Math.sin(t * 1.4 * p.f + p.ph) * 0.01, dc = Math.hypot(lc.x - p.x, lc.z - p.z);
        PP.set(p.x, j, p.z); cardSet(T, CROWD, i, PP, Math.atan2(lc.x - p.x, lc.z - p.z), Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * up), dc < 3 ? 1e-4 : p.s, p.flip, p.v, up); });
      CROWD.instanceMatrix.needsUpdate = true; CROWD.userData.cell.needsUpdate = true;
      // card runners on the pack slots
      const P = s.pack; PACKC.visible = !!P; if (P) { const [ra, rb] = P.rows || [0, 59], sk = P.skip || [], isSk = typeof sk === 'function' ? sk : (rw, ln) => sk.some(([a, b]) => a === rw && b === ln); let n = 0;
        for (let rw = ra; rw <= rb && n < PN; rw++) for (let ln = 0; ln < 5 && n < PN; ln++) { if (isSk(rw, ln)) continue; let x, z, fr = 0;
          if (P.stand) { x = PACK.lanes[ln] + 0.15 * Math.sin(rw * 3.1 + ln); z = -1.2 - rw * 1.15 - (ln % 2) * 0.5; fr = (Math.floor(t * 1.5 + rw + ln) % 2); }
          else { const q = slot(rw, ln, t, P.tg ?? 0); x = q.x; z = q.z; fr = Math.floor(q.dist / 0.82) % 2; }
          const dc = Math.hypot(lc.x - x, lc.z - z), v = (rw * 5 + ln * 3) % 8; PP.set(x, P.stand ? 0 : Math.abs(Math.sin(q2(t, rw, ln))) * 0.05, z);
          cardSet(T, PACKC, n, PP, Math.atan2(lc.x - x, lc.z - z), 0, dc < 3.5 ? 1e-4 : 1, (rw + ln) % 2 === 0, v, fr); n++; }
        for (; n < PN; n++) { PP.set(0, -50, 0); cardSet(T, PACKC, n, PP, 0, 0, 1e-4, false, 0, 0); }
        PACKC.instanceMatrix.needsUpdate = true; PACKC.userData.cell.needsUpdate = true; }
      for (const B of birds) { const a = t * B.w + B.ph; B.m.position.set(B.cx + Math.cos(a) * B.R, B.y + Math.sin(t * 0.7 + B.ph) * 0.8, B.cz + Math.sin(a) * B.R); B.m.rotation.set(0, -a, 0); const fl = Math.sin(t * 7 + B.ph) * 0.5; B.m.scale.set(1.3, 1.3 + fl, 1.3); } } };
  root.userData.update(0, {});
  return root; }
const q2 = (t, rw, ln) => t * 6.6 + rw * 1.3 + ln * 2.1;

// ================================================================ COUNTRY ROAD AT DAWN ===============================
// a lane along z (x -2.2..2.2) between dry-stone walls (x +-3.6), green fields, a red barn, a white farmhouse, trees,
// telephone poles, a mailbox; low golden sun. OUTDOOR (env 'golden'). marks: lane (0, 0, 0); runs toward +z.
export async function countryRoad(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'countryRoad66'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 12), upd = [];
  { const gm = M.grassD.clone(); gm.map = M.grassD.map.clone(); gm.map.needsUpdate = true; gm.map.repeat.set(200, 200); gm.normalMap = M.grassD.normalMap.clone(); gm.normalMap.needsUpdate = true; gm.normalMap.repeat.set(200, 200);
    const g = k.mesh(new T.PlaneGeometry(800, 800), gm, 0, -0.02, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); g.userData.noCheck = true; }
  { const tm = M.tarL.clone(); tm.map = M.tarL.map.clone(); tm.map.needsUpdate = true; tm.map.repeat.set(1, 100); tm.normalMap = M.tarL.normalMap.clone(); tm.normalMap.needsUpdate = true; tm.normalMap.repeat.set(1, 100);
    const rd = k.mesh(new T.PlaneGeometry(4.4, 400), tm, 0, 0.005, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); rd.userData.noCheck = true;
    for (const sx of [-1, 1]) { const gv = k.mesh(new T.PlaneGeometry(0.8, 400), M.dirt, sx * 2.6, 0.004, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); gv.userData.noCheck = true; } }
  // dry-stone walls
  for (const sd of [-1, 1]) for (let z = -150; z < 200; z += 0.62) { if (sd < 0 && z > 6 && z < 9) continue; for (const y of [0.22, 0.6]) k.mesh(new T.IcosahedronGeometry(0.3 + h01(z * 5 + y + sd) * 0.12, 0), M.stoneW, sd * (3.6 + (h01(z * 3 + y) - 0.5) * 0.15), y, z + (y > 0.3 ? 0.3 : 0), { cast: y > 0.3, s: [1.1, 0.75, 1.25], ink: 'box' }); }
  // grass tufts and wildflowers along the verges
  for (let i = 0; i < 160; i++) { const sd = r() < 0.5 ? -1 : 1, z = -60 + r() * 140; k.mesh(new T.ConeGeometry(0.08, 0.35 + r() * 0.2, 4), M.leaf, sd * (2.9 + r() * 0.5), 0.15, z, { ink: 'none', cast: false }); if (r() < 0.4) k.sph(0.05, r() < 0.5 ? M.yellow : M.white, sd * (2.9 + r() * 0.5), 0.34, z + 0.1, { cast: false }); }
  // red barn (left), white farmhouse (right), silo
  { const g = k.group(-24, 0, 12, Math.PI / 2 + 0.2); k.box(12, 6, 9, M.clapR, 0, 3, 0, { p: g, r: 0.03, uv: 3.2 }); const s = new T.Shape(); s.moveTo(-4.9, 0); s.lineTo(-3.4, 2.6); s.lineTo(0, 4.0); s.lineTo(3.4, 2.6); s.lineTo(4.9, 0); s.closePath(); k.ext(s, 12.4, M.shingle, 0, 6, 0, { p: g, bevel: 0.03, rot: [0, Math.PI / 2, 0] });
    k.box(3.4, 4.2, 0.12, M.white, 0, 2.1, 4.52, { p: g, r: 0.01 }); k.box(3.0, 3.9, 0.14, M.clapR, 0, 2.0, 4.55, { p: g, r: 0.01 }); for (const a of [0.9, -0.9]) k.box(0.14, 4.6, 0.16, M.white, 0, 2.0, 4.6, { p: g, r: 0.01, rot: [0, 0, a] });
    k.cyl(2.2, 2.2, 11, M.stone, 8, 5.5, -2, { p: g, seg: 18 }); k.mesh(new T.SphereGeometry(2.25, 18, 8, 0, TAU, 0, Math.PI / 2), M.steel, 8, 11, -2, { p: g }); }
  { const h = colonial(T, k, M, root, { w: 12, d: 8, sid: M.clapW, shut: M.shutK, door: M.doorR, seed: 4 }); h.position.set(22, 0, -10); h.rotation.y = -Math.PI / 2 + 0.3; }
  // mailbox
  { const g = k.group(3.0, 0, 7.5, 0); k.box(0.1, 1.1, 0.1, M.pole, 0, 0.55, 0, { p: g, r: 0.01 }); k.box(0.26, 0.24, 0.5, M.steel, 0, 1.2, 0, { p: g, r: 0.1 }); k.box(0.03, 0.18, 0.06, M.red, 0.15, 1.3, 0.1, { p: g, r: 0.01 }); }
  // trees, poles, hills
  for (let i = 0; i < 50; i++) { const sd = r() < 0.5 ? -1 : 1, z = -140 + r() * 300, x = sd * (6 + r() * 40); if (Math.hypot(x + 24, z - 12) < 10 || Math.hypot(x - 22, z + 10) < 10) continue; const t = await PER.autumnTree(T, { height: 7 + r() * 5, hue: -12 - r() * 8 }); t.position.set(x, 0, z); t.rotation.y = r() * TAU; root.add(t); }
  telePoles(T, k, M, root, 4.6, -150, 200, 38);
  root.add(ridge(T, { R: 500, a0: -1.3, a1: 1.3, h: 60, depth: 160, seed: 9, color: '#4f8a40', top: '#7aa850' }));
  root.add(ridge(T, { R: 500, a0: Math.PI - 1.3, a1: Math.PI + 1.3, h: 70, depth: 160, seed: 11, color: '#4f8a40', top: '#8ab05a' }));
  root.add(ridge(T, { R: 1100, a0: -0.9, a1: 0.9, h: 150, depth: 260, seed: 13, color: '#c8a8b8', top: '#e0c0c0' }));
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'countryRoad', skipTone: [], fog: ['#f0d0a0', 50, 700], marks: { lane: V(0, 0, 0), mailbox: V(3.0, 0, 7.5) }, update: (t) => { for (const f of upd) f(t); } };
  return root; }

// ================================================================ INTERIORS ==========================================
const LIGHT_WARM = { tone: { lit: [1.62, 1.52, 1.36], shade: [0.62, 0.56, 0.62], lift: [0.024, 0.02, 0.022], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.98, 0.93],
  env: { hemi: ['#fff6e4', '#8a7058', 1.15], sun: ['#ffecc8', 2.7], fill: 0.42, lamps: 1, envI: 0.28, fog: ['#f4e4c8', 30, 160], exp: 1.0 } };
const LIGHT_DAWN = { tone: { lit: [1.7, 1.46, 1.22], shade: [0.6, 0.52, 0.62], lift: [0.026, 0.018, 0.022], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#ffe8d0', '#8a6a58', 1.12], sun: ['#ffd8a8', 2.8], fill: 0.4, lamps: 1, envI: 0.28, fog: ['#f4dcc0', 30, 160], exp: 1.0 } };
function room(T, name, light, sunDir) { const root = new T.Group(); root.name = name; const k = makeKit(T, root); return { root, k, skip: [], lamps: [], upd: [], light: JSON.parse(JSON.stringify(light)), sunDir: sunDir.clone().normalize(), V: (x, y, z) => new T.Vector3(x, y, z) }; }
function finish(T, R, extra) { R.root.updateMatrixWorld(true); mergeStatic(T, R.root); R.root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  R.root.userData = { indoor: true, light: R.light, sunDir: R.sunDir, lamps: R.lamps, skipTone: R.skip, fog: R.light.env.fog, noClouds: true, update: (t) => { for (const f of R.upd) f(t); }, ...extra }; return R.root; }
function shell(T, k, o) { const M = mats(T), { W, ZB, H, D = 9, floor, upper, dado, dadoH = 0.95, side = true } = o;
  k.box(W, 0.1, D, floor, 0, -0.05, ZB + D / 2, { r: 0, uv: o.floorUV ?? 2, cls: 'silhouette' });
  const wall = (w, h, x, y, z, ry, mat, uv = 1.2) => { const m = k.box(w, h, 0.2, mat, x, y, z, { r: 0, uv, cls: 'silhouette' }); m.rotation.y = ry; return m; };
  wall(W, H - dadoH, 0, dadoH + (H - dadoH) / 2, ZB, 0, upper, o.upperUV ?? 1.2); wall(W, dadoH, 0, dadoH / 2, ZB, 0, dado, o.dadoUV ?? 1.2);
  if (side) for (const sd of [-1, 1]) { wall(D, H - dadoH, sd * W / 2, dadoH + (H - dadoH) / 2, ZB + D / 2, Math.PI / 2, upper, o.upperUV ?? 1.2); wall(D, dadoH, sd * W / 2, dadoH / 2, ZB + D / 2, Math.PI / 2, dado, o.dadoUV ?? 1.2); }
  k.box(W, 0.2, D, o.ceil || M.white, 0, H + 0.1, ZB + D / 2, { r: 0, cls: 'silhouette' });
  k.box(W, 0.06, 0.07, o.rail || M.woodD, 0, dadoH, ZB + 0.12, { r: 0.01 }); k.box(W, 0.13, 0.05, o.rail || M.woodD, 0, 0.065, ZB + 0.12, { r: 0.01 }); }
function viewTex(T, kind) { return cache(T, 'view66' + kind, () => canvasTex(T, 768, 1024, (x, w, h) => { const r = K.rng(kind.length * 7);
  const g = x.createLinearGradient(0, 0, 0, h * 0.72); if (kind === 'dawn') { g.addColorStop(0, '#6a9ae0'); g.addColorStop(0.6, '#ffc890'); g.addColorStop(1, '#ffe0b0'); } else { g.addColorStop(0, '#3f86e0'); g.addColorStop(1, '#cfeaff'); } x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (kind === 'dawn') { x.fillStyle = '#fff0b0'; x.beginPath(); x.arc(w * 0.62, h * 0.6, 70, 0, TAU); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.92)'; for (const [cx, cy, s] of [[160, 150, 1.1], [560, 110, 1.3]]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (i - 2) * 44 * s, cy + Math.abs(i - 2) * 9 * s, (46 - Math.abs(i - 2) * 10) * s, 0, TAU); x.fill(); }
  if (kind === 'city') { for (let i = 0; i < 6; i++) { const u = i * 130 - 20, hh = 360 + r() * 260, c = ['#c8644a', '#b8583e', '#d8a070', '#a85038'][i % 4]; x.fillStyle = c; x.fillRect(u, h - hh, 124, hh); x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(u, h - hh, 124, hh);
      for (let yy = h - hh + 30; yy < h - 40; yy += 70) for (let xx = u + 16; xx < u + 110; xx += 36) { x.fillStyle = '#f6f0e4'; x.fillRect(xx - 3, yy - 3, 26, 46); x.fillStyle = '#5a8ad0'; x.fillRect(xx, yy, 20, 40); } }
    x.fillStyle = '#ffd040'; x.beginPath(); x.moveTo(w * 0.72, h * 0.22); x.lineTo(w * 0.8, h * 0.4); x.lineTo(w * 0.64, h * 0.4); x.closePath(); x.fill(); x.fillStyle = '#e8e0d0'; x.fillRect(w * 0.66, h * 0.4, w * 0.12, h * 0.6); }
  else { for (let i = 0; i < 8; i++) { const u = r() * w, v = h * (0.6 + r() * 0.18), s = 60 + r() * 60; x.fillStyle = '#6a4a2a'; x.fillRect(u - 6, v, 12, 160); x.fillStyle = ['#4f9a3a', '#6ab83a', '#3f8a3a', '#f0c8d8'][i % 4]; x.beginPath(); x.arc(u, v, s, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(); }
    x.fillStyle = '#6ac04a'; x.fillRect(0, h * 0.86, w, h * 0.14); x.fillStyle = '#f6f2ea'; x.fillRect(w * 0.1, h * 0.68, 180, 150); x.fillStyle = '#5a6070'; x.beginPath(); x.moveTo(w * 0.1 - 16, h * 0.68); x.lineTo(w * 0.1 + 90, h * 0.6); x.lineTo(w * 0.1 + 196, h * 0.68); x.fill(); } })); }
function windowB(T, k, skip, x, y, w, h, ZB, kind, o = {}) { const M = mats(T); const view = k.mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: viewTex(T, kind), fog: false, toneMapped: false }), x, y, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
  const fc = o.frame || M.white; for (const [ww, hh, xx, yy] of [[w + 0.22, 0.12, x, y + h / 2], [w + 0.22, 0.14, x, y - h / 2], [0.11, h, x - w / 2, y], [0.11, h, x + w / 2, y], [0.05, h, x, y], [w, 0.06, x, y]]) k.box(ww, hh, 0.14, fc, xx, yy, ZB + 0.14, { r: 0.012 });
  k.box(w + 0.36, 0.05, 0.26, fc, x, y - h / 2 - 0.08, ZB + 0.22, { r: 0.01 });
  if (o.curtain) for (const sd of [-1, 1]) { const c = k.box(0.42, h + 0.35, 0.06, o.curtain, x + sd * (w / 2 + 0.16), y + 0.05, ZB + 0.24, { r: 0.03 }); c.scale.x = 1; }
  return view; }
function pendant(T, k, lamps, x, y, z, mat) { const M = mats(T); k.cyl(0.012, 0.012, 0.6, M.black, x, y + 0.3, z, { seg: 6 }); k.lathe([[0.04, 0.12], [0.2, 0.02], [0.28, -0.08], [0.26, -0.1], [0.03, 0.07]], mat || M.white, x, y, z, { seg: 22 });
  const L = new T.PointLight('#fff0d0', 1.4, 7, 1.5); L.position.set(x, y - 0.3, z); L.userData.k = 1.4; k.root.add(L); lamps.push(L); }
function shoeProp(T, k, M, p, x, z, ry, col = '#f4f4ee') { const g = k.group(x, 0, z, ry, p), m = cache(T, 'shoe' + col, () => new T.MeshStandardMaterial({ color: col, roughness: 0.6 }));
  k.mesh(new T.SphereGeometry(0.06, 14, 8, 0, TAU, 0, Math.PI / 2), m, 0, 0.0, 0, { p: g, s: [0.9, 1.1, 2.0] }); k.box(0.1, 0.02, 0.26, M.rubber, 0, 0.01, 0, { p: g, r: 0.008 }); k.box(0.07, 0.008, 0.08, M.navy, 0, 0.06, 0.03, { p: g, r: 0.003 }); return g; }

// the bedroom: floral wallpaper, a bed with a patchwork quilt, the BOSTON MARATHON poster, a pennant, trophies, a
// dawn window, running shoes. marks: poster (wall point), stand (where she stands looking at it), bed.
export function bedroom(T, o = {}) { const M = mats(T), R = room(T, 'bedroom66', LIGHT_DAWN, new T.Vector3(-0.5, 0.7, 0.5)), { k, V, skip, lamps } = R, W = 6.4, ZB = -2.4, H = 2.75;
  const wp = new T.MeshStandardMaterial({ ...(() => { const t = wallpaperTex(T, '#fbefc8', ['#f08a9a', '#8ac0f0', '#f0b05a']); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.9 });
  shell(T, k, { W, ZB, H, floor: new T.MeshStandardMaterial({ ...(() => { const t = K.planks(T, { base: '#c8905a', n: 8, seed: 5, nails: false, w: 512, h: 512 }); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.6 }), upper: wp, dado: wp, dadoH: 0.9, upperUV: 1.4, dadoUV: 1.4 });
  windowB(T, k, skip, -1.9, 1.6, 1.1, 1.3, ZB, 'dawn', { curtain: new T.MeshStandardMaterial({ color: '#f4a8b8', roughness: 0.9 }) });
  // the poster
  const PX = 0.55, PY = 1.62, pt = canvasTex(T, 768, 1024, (x, w, h) => { x.fillStyle = '#fff4d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3f9a'; x.fillRect(0, 0, w, 260); x.fillStyle = '#d8262a'; x.fillRect(0, 260, w, 26);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd23a'; x.font = FONT(150); x.fillText('BOSTON', w / 2, 132); x.fillStyle = '#1f3f9a'; x.font = FONT(112); x.fillText('MARATHON', w / 2, 360);
    // a running figure
    x.save(); x.translate(w / 2, 640); x.strokeStyle = '#d8262a'; x.lineWidth = 34; x.beginPath(); x.moveTo(-20, -60); x.lineTo(30, 80); x.lineTo(-40, 180); x.moveTo(30, 80); x.lineTo(130, 130); x.lineTo(150, 220); x.moveTo(0, -40); x.lineTo(-110, 20); x.moveTo(0, -40); x.lineTo(110, -60); x.lineTo(170, 0); x.stroke(); x.fillStyle = '#d8262a'; x.beginPath(); x.arc(-10, -130, 56, 0, TAU); x.fill(); x.restore();
    x.fillStyle = '#26242c'; x.font = FONT(78); x.fillText('APRIL 19', w / 2, 930); x.strokeStyle = '#1f3f9a'; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18); });
  k.box(0.98, 1.3, 0.02, M.white, PX, PY, ZB + 0.11, { r: 0 }); const pm = k.mesh(new T.PlaneGeometry(0.92, 1.24), new T.MeshStandardMaterial({ map: pt, roughness: 0.8 }), PX, PY, ZB + 0.125, { ink: 'none', cast: false }); pm.userData.inkClass = 'hidden';
  for (const [dx, dy] of [[-0.42, 0.58], [0.42, 0.58], [-0.42, -0.58], [0.42, -0.58]]) k.sph(0.018, M.red, PX + dx, PY + dy, ZB + 0.14, {});
  // a felt pennant
  { const s = new T.Shape(); s.moveTo(0, 0.16); s.lineTo(0.9, 0); s.lineTo(0, -0.16); s.closePath(); const pen = k.ext(s, 0.01, new T.MeshStandardMaterial({ color: '#d8262a', roughness: 0.9 }), 1.55, 2.1, ZB + 0.13, { bevel: 0 }); pen.rotation.z = -0.12;
    const tx = canvasTex(T, 512, 128, (x, w, h) => { x.font = FONT(80); x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText('RUN!', 70, 68); }); const pl = k.mesh(new T.PlaneGeometry(0.62, 0.16), new T.MeshBasicMaterial({ map: tx, transparent: true }), 1.85, 2.08, ZB + 0.15, { ink: 'none', cast: false }); pl.rotation.z = -0.12; hidden(pl); }
  // shelf with trophies and books
  { k.box(1.3, 0.04, 0.24, M.woodL, 1.95, 1.25, ZB + 0.2, { r: 0.01 }); for (const [x, h2] of [[1.5, 0.3], [1.78, 0.22]]) { k.cyl(0.05, 0.07, 0.06, M.woodD, x, 1.3, ZB + 0.2, { seg: 10 }); k.lathe([[0, 0], [0.025, 0], [0.02, h2 * 0.5], [0.09, h2], [0.08, h2 + 0.01], [0, h2 * 0.6]], M.gold, x, 1.33, ZB + 0.2, { seg: 16 }); }
    for (let i = 0; i < 7; i++) k.box(0.05, 0.22 + h01(i) * 0.08, 0.17, new T.MeshStandardMaterial({ color: ['#e0302a', '#2a6ad8', '#2fae5a', '#ffc81c', '#8a4ad8'][i % 5], roughness: 0.6 }), 2.1 + i * 0.06, 1.38, ZB + 0.2, { r: 0.005 }); }
  // the bed with a patchwork quilt, a pillow; a rag rug; a bedside lamp
  const qt = canvasTex(T, 512, 512, (x, w, h) => { const cols = ['#f05a6a', '#ffd23a', '#5aa8f0', '#7ac85a', '#f6f2ea', '#f08ab8']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = cols[(i * 3 + j * 5) % 6]; x.fillRect(i * 64, j * 64, 64, 64); x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([6, 6]); x.lineWidth = 3; x.strokeRect(i * 64 + 4, j * 64 + 4, 56, 56); } });
  { const g = k.group(2.2, 0, ZB + 1.4, 0); k.box(1.25, 0.32, 2.1, M.woodD, 0, 0.25, 0, { p: g, r: 0.03 }); k.box(1.25, 0.9, 0.08, M.woodD, 0, 0.62, -1.05, { p: g, r: 0.03 }); k.box(1.18, 0.16, 1.96, M.white, 0, 0.48, 0.02, { p: g, r: 0.05 });
    k.box(1.24, 0.1, 1.5, new T.MeshStandardMaterial({ map: qt, roughness: 0.9 }), 0, 0.58, 0.28, { p: g, r: 0.04 }); k.box(0.7, 0.14, 0.38, M.white, 0, 0.62, -0.76, { p: g, r: 0.06 }); }
  k.cyl(0.55, 0.55, 0.012, new T.MeshStandardMaterial({ color: '#5a8ad8', roughness: 1 }), 1.6, 0.008, ZB + 1.9, { seg: 28, cast: false });
  { const g = k.group(1.25, 0, ZB + 0.45, 0); k.box(0.45, 0.6, 0.4, M.woodL, 0, 0.3, 0, { p: g, r: 0.02 }); k.cyl(0.06, 0.08, 0.3, M.gold, 0, 0.75, 0, { p: g, seg: 12 }); k.cyl(0.12, 0.2, 0.22, new T.MeshStandardMaterial({ color: '#fff0c8', roughness: 0.7 }), 0, 1.0, 0, { p: g, seg: 16, open: true }); }
  shoeProp(T, k, M, R.root, -0.6, ZB + 1.1, 0.4); shoeProp(T, k, M, R.root, -0.42, ZB + 1.15, 0.2);
  // a dresser with a mirror on the left
  { const g = k.group(-2.6, 0, ZB + 0.35, 0); k.box(1.0, 0.85, 0.48, M.white, 0, 0.42, 0, { p: g, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.9, 0.22, 0.02, M.white, 0, 0.17 + j * 0.26, 0.25, { p: g, r: 0.01 }); k.sph(0.025, M.gold, 0, 0.17 + j * 0.26, 0.27, { p: g }); } k.box(0.7, 0.8, 0.04, M.glass, 0, 1.3, -0.15, { p: g, r: 0.02 }); }
  pendant(T, k, lamps, -1.2, 2.55, ZB + 1.3, new T.MeshStandardMaterial({ color: '#fff4d8', roughness: 0.6 }));
  return finish(T, R, { kind: 'bedroom', marks: { poster: V(PX, PY, ZB + 0.13), stand: V(PX - 0.15, 0, ZB + 1.25), bed: V(2.2, 0.6, ZB + 1.4) } }); }

// the 1960s kitchen: mint cabinets, red-white check floor, a rounded fridge, a stove, a table with a red check cloth.
// marks: seat (chair root), table (table top centre), window.
export function kitchen(T, o = {}) { const M = mats(T), R = room(T, 'kitchen66', LIGHT_WARM, new T.Vector3(0.45, 0.75, 0.5)), { k, V, skip, lamps } = R, W = 6.6, ZB = -2.6, H = 2.75;
  const tile = new T.MeshStandardMaterial({ ...(() => { const t = checkTex(T, '#f6f2ea', '#d8303a'); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.35 });
  const upper = new T.MeshStandardMaterial({ ...(() => { const t = wallpaperTex(T, '#fff2c0', ['#f0a040', '#e85a4a', '#5ab06a'], 9); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.9 });
  const dado = new T.MeshStandardMaterial({ ...(() => { const t = checkTex(T, '#9ae0c8', '#f6f2ea', 16); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.3 });
  shell(T, k, { W, ZB, H, floor: tile, upper, dado, dadoH: 1.05, floorUV: 1.6, upperUV: 1.4, dadoUV: 0.8 });
  windowB(T, k, skip, 1.2, 1.75, 1.2, 1.0, ZB, 'garden', { curtain: new T.MeshStandardMaterial({ color: '#f6f2ea', roughness: 0.9 }) });
  const mint = new T.MeshStandardMaterial({ color: '#7fd4b8', roughness: 0.4 }), chromeM = M.chrome;
  // counter run along the back wall with mint cabinets, a sink under the window, wall cabinets
  { k.box(4.6, 0.86, 0.6, mint, 0.4, 0.43, ZB + 0.4, { r: 0.02 }); k.box(4.7, 0.05, 0.64, new T.MeshStandardMaterial({ color: '#f8f0dc', roughness: 0.3 }), 0.4, 0.885, ZB + 0.42, { r: 0.01 });
    for (let i = 0; i < 6; i++) { const x = -1.6 + i * 0.78; k.box(0.7, 0.7, 0.02, mint, x, 0.42, ZB + 0.71, { r: 0.01 }); k.box(0.12, 0.025, 0.03, chromeM, x, 0.7, ZB + 0.73, { r: 0.008 }); }
    k.box(0.7, 0.06, 0.45, M.steel, 1.2, 0.9, ZB + 0.42, { r: 0.01 }); k.cyl(0.015, 0.015, 0.3, chromeM, 1.2, 1.05, ZB + 0.2, { seg: 8 });
    for (const x of [-1.4, -0.6, 2.2]) { k.box(0.74, 0.65, 0.34, mint, x, 2.05, ZB + 0.27, { r: 0.02 }); k.box(0.1, 0.025, 0.03, chromeM, x, 1.8, ZB + 0.45, { r: 0.008 }); } }
  // a rounded 50s fridge (left), a stove with a kettle
  { const g = k.group(-2.6, 0, ZB + 0.45, 0); k.box(0.78, 1.7, 0.7, new T.MeshStandardMaterial({ color: '#f6f0e0', roughness: 0.3 }), 0, 0.85, 0, { p: g, r: 0.16 }); k.box(0.06, 0.32, 0.06, chromeM, 0.3, 1.25, 0.37, { p: g, r: 0.02 }); k.box(0.7, 0.012, 0.02, chromeM, 0, 1.35, 0.36, { p: g, r: 0 }); }
  { k.cyl(0.12, 0.11, 0.16, new T.MeshStandardMaterial({ color: '#e8302a', roughness: 0.3 }), -0.9, 0.99, ZB + 0.42, { seg: 16 }); k.sph(0.04, M.black, -0.9, 1.08, ZB + 0.42, {}); }
  // wall clock, a calendar APRIL 1966
  { const ct = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#fbfaf2'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.lineWidth = 14; x.strokeStyle = '#e8302a'; x.stroke(); x.lineWidth = 10; x.strokeStyle = INK; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 56); x.moveTo(128, 128); x.lineTo(176, 150); x.stroke(); });
    k.mesh(new T.CircleGeometry(0.22, 28), new T.MeshStandardMaterial({ map: ct, roughness: 0.5 }), -0.6, 2.62 - 0.4, ZB + 0.13, { ink: 'none' });
    const cal = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8302a'; x.fillRect(0, 0, w, 80); x.fillStyle = '#ffffff'; x.font = FONT(52); x.textAlign = 'center'; x.fillText('APRIL', w / 2, 58); x.fillStyle = INK; x.font = FONT(22, 700); for (let i = 0; i < 30; i++) x.fillText(String(i + 1), 30 + (i % 7) * 33, 120 + Math.floor(i / 7) * 48); x.strokeStyle = '#e8302a'; x.lineWidth = 5; x.beginPath(); x.arc(30 + (18 % 7) * 33, 112 + Math.floor(18 / 7) * 48, 20, 0, TAU); x.stroke(); });
    k.mesh(new T.PlaneGeometry(0.36, 0.5), new T.MeshStandardMaterial({ map: cal, roughness: 0.8 }), -1.7, 1.55, ZB + 0.13, { ink: 'none' }); }
  // the table with a red check cloth, chairs, a fruit bowl, a milk bottle, the envelope
  const TX = 0.2, TZ = 0.4; const chk = new T.MeshStandardMaterial({ ...(() => { const t = checkTex(T, '#f6f2ea', '#e0302a', 26); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.9 });
  { const g = k.group(TX, 0, TZ, 0); k.box(1.4, 0.05, 0.9, chk, 0, 0.76, 0, { p: g, r: 0.01 }); k.box(1.44, 0.2, 0.94, chk, 0, 0.68, 0, { p: g, r: 0.01 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.025, 0.025, 0.7, chromeM, sx * 0.6, 0.35, sz * 0.36, { p: g, seg: 8 });
    k.lathe([[0, 0], [0.16, 0.02], [0.2, 0.1], [0.19, 0.1], [0.14, 0.03], [0, 0.03]], new T.MeshStandardMaterial({ color: '#f6f2ea', roughness: 0.3 }), 0.45, 0.785, -0.2, { p: g, seg: 20 });
    for (const [dx, dz, c] of [[0.42, -0.2, '#e8302a'], [0.5, -0.15, '#ffc81c'], [0.4, -0.12, '#ff8a1c']]) k.sph(0.06, new T.MeshStandardMaterial({ color: c, roughness: 0.4 }), dx, 0.86, dz, { p: g });
    k.lathe([[0, 0], [0.04, 0], [0.04, 0.14], [0.02, 0.2], [0, 0.2]], new T.MeshStandardMaterial({ color: '#fbfbf6', roughness: 0.2 }), -0.5, 0.785, -0.25, { p: g, seg: 12 });
    k.box(0.24, 0.005, 0.12, M.white, -0.15, 0.79, 0.15, { p: g, r: 0, rot: [0, 0.3, 0] }); }
  for (const [dx, ry] of [[-0.95, Math.PI / 2], [0.95, -Math.PI / 2]]) { const g = k.group(TX + dx, 0, TZ - 0.05, ry); const vin = new T.MeshStandardMaterial({ color: '#e8302a', roughness: 0.35 }); k.box(0.44, 0.08, 0.42, vin, 0, 0.46, 0, { p: g, r: 0.03 }); k.box(0.42, 0.42, 0.07, vin, 0, 0.75, -0.2, { p: g, r: 0.03 }); for (const sx of [-1, 1]) { k.cyl(0.015, 0.015, 0.45, chromeM, sx * 0.18, 0.22, 0, { p: g, seg: 6 }); k.cyl(0.015, 0.015, 0.75, chromeM, sx * 0.18, 0.55, -0.22, { p: g, seg: 6 }); } }
  pendant(T, k, lamps, TX, 2.5, TZ, new T.MeshStandardMaterial({ color: '#ffc81c', roughness: 0.4 }));
  return finish(T, R, { kind: 'kitchen', marks: { seat: V(TX, 0, TZ - 0.55), table: V(TX, 0.785, TZ), window: V(1.2, 1.75, ZB) } }); }

// the race director's office: oak panelling, a big desk with a typewriter, trophy cups, a framed race photo, a pennant,
// a window onto brick Boston, bookcase, a coat stand with his hat. marks: seat (his chair root, facing +z), desk (top
// centre), typewriter (on the desk, keys toward -z), window.
export function office(T, o = {}) { const M = mats(T), R = room(T, 'office66', LIGHT_WARM, new T.Vector3(-0.45, 0.78, 0.45)), { k, V, skip, lamps } = R, W = 6.6, ZB = -2.4, H = 2.9;
  const pan = new T.MeshStandardMaterial({ ...(() => { const t = panelTex(T); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.5 });
  const upper = new T.MeshStandardMaterial({ ...(() => { const t = wallpaperTex(T, '#e8dcb8', ['#b8a070', '#c8b48a'], 21); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 0.9 });
  const carpet = new T.MeshStandardMaterial({ ...(() => { const t = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#7a2a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8b44c'; x.lineWidth = 10; x.strokeRect(30, 30, w - 60, h - 60); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, K.rng(3), 40, ['#8a3030', '#6a2222'], 0.1, 0.2, 20, 60); }, { strength: 0.4 }); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 1 });
  shell(T, k, { W, ZB, H, floor: carpet, upper, dado: pan, dadoH: 1.25, floorUV: 3, upperUV: 1.4, dadoUV: [1.25, 1.25] });
  windowB(T, k, skip, -1.7, 1.85, 1.2, 1.4, ZB, 'city', { frame: M.woodD, curtain: new T.MeshStandardMaterial({ color: '#2f5a3e', roughness: 0.9 }) });
  // bookcase (right), framed photo and pennant (centre), coat stand
  { const g = k.group(2.3, 0, ZB + 0.25, 0); k.box(1.4, 2.4, 0.36, M.woodD, 0, 1.2, 0, { p: g, r: 0.02 }); for (let j = 0; j < 5; j++) { k.box(1.3, 0.03, 0.32, M.wood, 0, 0.2 + j * 0.47, 0.03, { p: g, r: 0.005 }); let x = -0.6; let i = 0; while (x < 0.58) { const w2 = 0.04 + h01(j * 9 + i) * 0.05, h2 = 0.24 + h01(j * 3 + i) * 0.14; k.box(w2, h2, 0.22, cache(T, 'bk' + (i + j) % 6, () => new T.MeshStandardMaterial({ color: ['#8a2a2a', '#2a3a6a', '#2f5a3e', '#c8a040', '#5a3a2a', '#26262e'][(i + j) % 6], roughness: 0.6 })), x + w2 / 2, 0.22 + j * 0.47 + h2 / 2, 0.06, { p: g, r: 0.005 }); x += w2 + 0.006; i++; } } }
  const photo = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a8a6a'; x.fillRect(0, h * 0.6, w, h * 0.4); for (let i = 0; i < 9; i++) { const u = 40 + i * 52, v = h * 0.62; x.fillStyle = '#4a3a2a'; x.beginPath(); x.arc(u, v - 70, 16, 0, TAU); x.fill(); x.fillRect(u - 14, v - 54, 28, 46); x.fillRect(u - 12, v - 8, 8, 40); x.fillRect(u + 4, v - 8, 8, 40); }
    x.fillStyle = '#4a3a2a'; x.font = FONT(30); x.textAlign = 'center'; x.fillText('MEN ONLY  1965', w / 2, 44); });
  k.box(0.84, 0.66, 0.04, M.gold, 0.35, 2.0, ZB + 0.12, { r: 0.01 }); { const pm = k.mesh(new T.PlaneGeometry(0.72, 0.54), new T.MeshStandardMaterial({ map: photo, roughness: 0.7 }), 0.35, 2.0, ZB + 0.145, { ink: 'none', cast: false }); pm.userData.inkClass = 'hidden'; }
  { const s = new T.Shape(); s.moveTo(0, 0.17); s.lineTo(1.0, 0); s.lineTo(0, -0.17); s.closePath(); k.ext(s, 0.01, new T.MeshStandardMaterial({ color: '#1f2f7a', roughness: 0.9 }), -0.15, 2.55, ZB + 0.13, { bevel: 0 });
    const tx = canvasTex(T, 512, 128, (x) => { x.font = FONT(64); x.fillStyle = '#ffd23a'; x.textBaseline = 'middle'; x.fillText('BOSTON', 40, 66); }); const pl = k.mesh(new T.PlaneGeometry(0.66, 0.16), new T.MeshBasicMaterial({ map: tx, transparent: true }), 0.15, 2.55, ZB + 0.15, { ink: 'none', cast: false }); hidden(pl); }
  { const g = k.group(-2.75, 0, ZB + 0.9, 0); k.cyl(0.03, 0.03, 1.8, M.woodD, 0, 0.9, 0, { p: g, seg: 8 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.box(0.3, 0.03, 0.03, M.woodD, Math.cos(a) * 0.15, 0.02, Math.sin(a) * 0.15, { p: g, r: 0.005, rot: [0, -a, 0] }); }
    k.cyl(0.12, 0.13, 0.1, new T.MeshStandardMaterial({ color: '#3a3a44', roughness: 0.6 }), 0.08, 1.86, 0, { p: g, seg: 16 }); k.cyl(0.2, 0.2, 0.012, new T.MeshStandardMaterial({ color: '#3a3a44', roughness: 0.6 }), 0.08, 1.8, 0, { p: g, seg: 16 }); k.box(0.36, 0.8, 0.18, new T.MeshStandardMaterial({ color: '#5a5e6a', roughness: 0.8 }), -0.06, 1.3, 0.05, { p: g, r: 0.08 }); }
  // the desk (front faces +z), green blotter, lamp, phone, nameplate, trophies, in-tray; the typewriter on it
  const DX = 0.1, DZ = -0.35;
  { const g = k.group(DX, 0, DZ, 0); k.box(1.9, 0.07, 0.9, M.wood, 0, 0.77, 0, { p: g, r: 0.02 }); k.box(1.84, 0.72, 0.06, M.woodD, 0, 0.38, 0.42, { p: g, r: 0.02 }); for (const sx of [-1, 1]) { k.box(0.46, 0.72, 0.84, M.woodD, sx * 0.68, 0.37, 0, { p: g, r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.4, 0.18, 0.02, M.wood, sx * 0.68, 0.16 + j * 0.22, 0.435, { p: g, r: 0.01 }); k.sph(0.022, M.gold, sx * 0.68, 0.16 + j * 0.22, 0.45, { p: g }); } }
    k.box(0.8, 0.012, 0.46, new T.MeshStandardMaterial({ color: '#2f6a4a', roughness: 0.8 }), 0.25, 0.81, 0.05, { p: g, r: 0 });
    k.cyl(0.08, 0.1, 0.03, M.gold, 0.75, 0.82, -0.25, { p: g, seg: 14 }); k.cyl(0.012, 0.012, 0.3, M.gold, 0.75, 0.97, -0.25, { p: g, seg: 6 }); const sh2 = k.cyl(0.04, 0.14, 0.12, new T.MeshStandardMaterial({ color: '#1f9a5a', roughness: 0.15 }), 0.75, 1.14, -0.17, { p: g, seg: 18, open: true }); sh2.rotation.x = 0.3;
    k.cyl(0.07, 0.09, 0.02, M.black, -0.75, 0.82, -0.2, { p: g, seg: 14 }); k.box(0.22, 0.08, 0.14, M.black, -0.75, 0.86, -0.2, { p: g, r: 0.03 }); k.box(0.24, 0.05, 0.06, M.black, -0.75, 0.93, -0.2, { p: g, r: 0.025 });
    for (const [x, h2] of [[-0.55, 0.36], [-0.38, 0.28]]) { k.cyl(0.05, 0.07, 0.06, M.woodD, x, 0.84, -0.32, { p: g, seg: 10 }); k.lathe([[0, 0], [0.025, 0], [0.02, h2 * 0.5], [0.1, h2], [0.09, h2 + 0.01], [0, h2 * 0.6]], M.gold, x, 0.87, -0.32, { p: g, seg: 16 }); }
    const np = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#2a2226'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c040'; x.font = FONT(52); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('RACE DIRECTOR', w / 2, h / 2 + 2); });
    const n = k.mesh(new T.BoxGeometry(0.5, 0.09, 0.05), [M.woodD, M.woodD, M.woodD, M.woodD, new T.MeshStandardMaterial({ map: np, roughness: 0.5 }), M.woodD], 0.25, 0.855, 0.36, { p: g, ink: 'box' }); n.rotation.x = -0.25;
    k.box(0.3, 0.06, 0.24, M.woodL, -0.6, 0.83, 0.12, { p: g, r: 0.01 }); for (let i = 0; i < 4; i++) k.box(0.22, 0.004, 0.3, M.white, -0.6, 0.86 + i * 0.006, 0.12, { p: g, r: 0, rot: [0, 0.05 * i, 0] }); }
  // his chair behind the desk (green leather)
  { const g = k.group(DX, 0, DZ - 0.7, 0), lm = new T.MeshStandardMaterial({ color: '#2f5a3e', roughness: 0.35 }); k.box(0.56, 0.12, 0.52, lm, 0, 0.47, 0, { p: g, r: 0.05 }); k.box(0.58, 0.75, 0.14, lm, 0, 0.92, -0.24, { p: g, r: 0.06 }); k.cyl(0.03, 0.03, 0.4, M.chrome, 0, 0.22, 0, { p: g, seg: 8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, M.chrome, Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15, { p: g, r: 0.01, rot: [0, -a, 0] }); } }
  pendant(T, k, lamps, -0.3, 2.65, 0.4, new T.MeshStandardMaterial({ color: '#f8f0d8', roughness: 0.6 }));
  return finish(T, R, { kind: 'office', marks: { seat: V(DX, 0, DZ - 0.62), desk: V(DX, 0.81, DZ), typewriter: V(DX - 0.05, 0.81, DZ + 0.05), window: V(-1.7, 1.85, ZB) } }); }

// ================================================================ PROPS ==============================================
const pg = (T, f) => { const g = new T.Group(), k = makeKit(T, g); f(k, g, mats(T)); return noChk(g); };
// the rejection letter: a sheet of paper (0.42 x 0.56 m: a bit larger than life so it reads at phone size) with a
// letterhead and three big lines; userData.paper (the face mesh). Held in front of the chest: face toward +z.
export function letter(T) { return pg(T, (k, g, M) => { const tx = canvasTex(T, 768, 1024, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1f2f7a'; x.font = FONT(40, 800); x.textAlign = 'center'; x.fillText('BOSTON ATHLETIC ASSOCIATION', w / 2, 74); x.fillRect(60, 96, w - 120, 6);
    x.fillStyle = '#2a2226'; x.font = TYPE(40); x.textAlign = 'left'; x.fillText('Dear Miss Gibb,', 60, 190);
    x.font = FONT(96, 800); x.fillStyle = '#1a1418'; ['WOMEN ARE', 'NOT ABLE', 'TO RUN', 'THAT FAR.'].forEach((l, i) => x.fillText(l, 60, 330 + i * 118));
    x.font = TYPE(34); x.fillStyle = '#2a2226'; x.fillText('Sincerely,', 60, 860); x.strokeStyle = '#1f2f7a'; x.lineWidth = 5; x.beginPath(); x.moveTo(70, 940); for (let u = 70; u < 400; u += 14) x.lineTo(u, 930 + Math.sin(u * 0.13) * 18); x.stroke(); });
  const p = k.mesh(new T.PlaneGeometry(0.42, 0.56), new T.MeshStandardMaterial({ map: tx, roughness: 0.85, side: T.FrontSide }), 0, 0, 0.002, { ink: 'none', cast: false }); p.userData.inkClass = 'hidden'; g.userData.paper = p;
  k.box(0.42, 0.56, 0.003, M.white, 0, 0, 0, { r: 0 }); }); }
// a 1960s typewriter (keys toward -z, the paper sticking up at the back); userData.paper (Group: its y rises as he
// types: set paper.position.y), userData.carriage (slides along x)
export function typewriter(T) { return pg(T, (k, g, M) => { const body = new T.MeshStandardMaterial({ color: '#3a5a4a', roughness: 0.35 });
  k.box(0.46, 0.1, 0.34, body, 0, 0.05, 0, { r: 0.04 }); k.box(0.42, 0.06, 0.16, body, 0, 0.12, 0.07, { r: 0.03, rot: [0.25, 0, 0] });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) k.cyl(0.013, 0.013, 0.012, M.black, -0.17 + i * 0.038 + j * 0.008, 0.12 + j * 0.018, -0.1 + j * 0.035, { seg: 8 });
  k.box(0.2, 0.012, 0.03, M.black, 0, 0.11, -0.15, { r: 0.006 });
  const car = new T.Group(); g.add(car); car.position.set(0, 0.17, 0.12); k.cyl(0.035, 0.035, 0.52, M.black, 0, 0, 0, { p: car, seg: 14, rot: [0, 0, Math.PI / 2] }); k.cyl(0.02, 0.02, 0.06, M.chrome, 0.29, 0, 0, { p: car, seg: 10, rot: [0, 0, Math.PI / 2] }); k.box(0.1, 0.02, 0.02, M.chrome, -0.3, 0.02, -0.02, { p: car, r: 0.005 });
  const tx = canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2226'; x.font = TYPE(22); ['Dear Miss Gibb,', '', 'Women are not', 'physiologically', 'able to run', 'marathon', 'distances.'].forEach((l, i) => x.fillText(l, 16, 40 + i * 34)); });
  const paper = new T.Group(); car.add(paper); const pm = k.mesh(new T.PlaneGeometry(0.21, 0.27), new T.MeshStandardMaterial({ map: tx, roughness: 0.85, side: T.DoubleSide }), 0, 0.12, 0.01, { p: paper, ink: 'none', cast: false, rot: [-0.25, 0, 0] }); pm.userData.inkClass = 'hidden';
  g.userData.paper = paper; g.userData.carriage = car; }); }
export function clipboard(T) { return pg(T, (k, g, M) => { k.box(0.26, 0.34, 0.012, M.woodL, 0, 0, 0, { r: 0.006 }); k.box(0.22, 0.28, 0.004, M.white, 0, -0.02, 0.008, { r: 0 }); k.box(0.1, 0.03, 0.02, M.chrome, 0, 0.16, 0.01, { r: 0.006 });
  for (let i = 0; i < 6; i++) k.box(0.16, 0.006, 0.002, M.black, -0.01, 0.06 - i * 0.035, 0.0105, { r: 0 }); }); }

// ================================================================ DESERT HIGHWAY + THE COACH =========================
// flat ochre plains, a straight two-lane highway along x (z -3.7..3.7, yellow centre line), telephone poles at z -9,
// sagebrush, mesas and buttes, a BOSTON 2840 mileage sign. OUTDOOR (env 'day'). marks: road (0, 0, 0).
export function highway(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'highway66'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 40);
  const L = 3400, sandM = new T.MeshStandardMaterial({ ...(() => { const t = rep(K.sandTex(T, { base: '#e0b878', seed: 5 }), 300, 60); return { map: t.map, normalMap: t.normalMap }; })(), roughness: 1 });
  { const g = k.mesh(new T.PlaneGeometry(L, 1400), sandM, 0, -0.02, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); g.userData.noCheck = true; }
  { const tm = M.tar.clone(); tm.map = M.tar.map.clone(); tm.map.needsUpdate = true; tm.map.repeat.set(L / 4, 2); tm.normalMap = M.tar.normalMap.clone(); tm.normalMap.needsUpdate = true; tm.normalMap.repeat.set(L / 4, 2);
    const rd = k.mesh(new T.PlaneGeometry(L, 7.4), tm, 0, 0.005, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true, rot: [-Math.PI / 2, 0, 0] }); rd.userData.noCheck = true;
    for (let x = -L / 2; x < L / 2; x += 9) k.box(4, 0.012, 0.14, M.yellow, x, 0.012, 0, { r: 0, cast: false, ink: 'none' }); for (const sz of [-1, 1]) k.box(L, 0.012, 0.12, M.white, 0, 0.012, sz * 3.5, { r: 0, cast: false, ink: 'none' }); }
  // sagebrush and rocks (instanced clumps), poles
  { const n = 1400, geo = new T.IcosahedronGeometry(1, 0), bm = new T.MeshStandardMaterial({ color: '#8a9a6a', roughness: 1, flatShading: true }); const im = new T.InstancedMesh(geo, bm, n); im.castShadow = true; im.receiveShadow = true; im.userData.noCheck = im.userData.noFit = im.userData.keep = true; im.raycast = () => {};
    const m = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), cA = new T.Color('#8a9a6a'), cB = new T.Color('#b0a070'), cC = new T.Color('#a87a5a'), c = new T.Color();
    for (let i = 0; i < n; i++) { const z = (r() < 0.5 ? -1 : 1) * (5 + Math.pow(r(), 1.6) * 160), x = (r() - 0.5) * L * 0.9, s = 0.3 + r() * 0.5; q.setFromAxisAngle(new T.Vector3(0, 1, 0), r() * TAU); P.set(x, s * 0.4, z); S.set(s * 1.3, s * 0.8, s * 1.2); m.compose(P, q, S); im.setMatrixAt(i, m); c.copy(i % 7 === 0 ? cC : cA).lerp(cB, r() * 0.5); im.setColorAt(i, c); }
    root.add(im); }
  for (let x = -L / 2 + 20; x < L / 2; x += 46) { k.cyl(0.12, 0.15, 8.5, M.pole, x, 4.25, -10, { seg: 7 }); k.box(1.8, 0.12, 0.12, M.pole, x, 7.9, -10, { r: 0.01 }); }
  for (let x = -L / 2 + 20; x < L / 2 - 46; x += 46) for (const dz of [-0.8, 0.8]) k.tube(sagPts([x, 7.98, -10 + dz * 0.01], [x + 46, 7.98, -10 + dz * 0.01], 0.5, 8).map(([a, b, c]) => [a, b, c + 0]), 0.012, M.iron, { cast: false, segs: 10 });
  // mesas and buttes
  const mesaM = new T.MeshStandardMaterial({ color: '#c8643a', roughness: 1, flatShading: true }), mesaT = new T.MeshStandardMaterial({ color: '#d88a50', roughness: 1, flatShading: true });
  for (let i = 0; i < 16; i++) { const sd = i % 2 ? -1 : 1, x = -1200 + i * 160 + r() * 80, z = sd * (260 + r() * 260), w = 60 + r() * 160, h = 40 + r() * 70; const g = new T.CylinderGeometry(w * 0.42, w * 0.55, h, 7, 2); const P = g.attributes.position; for (let j = 0; j < P.count; j++) { const y = P.getY(j); P.setX(j, P.getX(j) * (1 + (h01(j + i * 31) - 0.5) * 0.25)); P.setZ(j, P.getZ(j) * 0.7); if (y > h * 0.45) P.setY(j, y + (h01(j * 3 + i) - 0.5) * 3); } g.computeVertexNormals();
    const m = k.mesh(g, mesaM, x, h / 2 - 2, z, { ink: 'none', cast: false, cls: 'silhouette' }); m.userData.noFit = m.userData.noCheck = true; const cap = k.mesh(new T.CylinderGeometry(w * 0.43, w * 0.43, 3, 7), mesaT, x, h - 2.5, z, { ink: 'none', cast: false, cls: 'silhouette', s: [1, 1, 0.7] }); cap.userData.noFit = true; }
  root.add(ridge(T, { R: 1500, a0: Math.PI / 2 - 0.9, a1: Math.PI / 2 + 0.9, h: 120, depth: 300, seed: 41, color: '#b8a0a8', top: '#d0b8b8' }));
  root.add(ridge(T, { R: 1500, a0: -Math.PI / 2 - 0.9, a1: -Math.PI / 2 + 0.9, h: 120, depth: 300, seed: 43, color: '#b8a0a8', top: '#d0b8b8' }));
  // the mileage sign
  const signAt = (x, z, txt) => { const g = k.group(x, 0, z, 0); for (const dx of [-1.1, 1.1]) k.box(0.12, 2.6, 0.12, M.steel, dx, 1.3, 0, { p: g, r: 0.01 }); const st = canvasTex(T, 768, 320, (c, w, h) => { c.fillStyle = '#1f7a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#ffffff'; c.font = FONT(110); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 6); });
    k.mesh(new T.BoxGeometry(3.0, 1.25, 0.08), [M.steel, M.steel, M.steel, M.steel, new T.MeshStandardMaterial({ map: st, roughness: 0.5 }), M.steel], 0, 2.4, 0, { p: g, ink: 'box' }); return g; };
  signAt(300, 6.2, 'BOSTON 2840'); signAt(-300, 6.2, 'BOSTON 2840'); signAt(0, 6.2, 'BOSTON 2840');
  mergeStatic(T, root); root.updateMatrixWorld(true);
  root.userData = { kind: 'highway', skipTone: [], fog: ['#f0dcc0', 120, 1600], marks: { road: V(0, 0, 0) } };
  return root; }
// the coach: ~12.4 m silver 1960s intercity bus, front toward +x, centre of the floor at the origin (floor y 0.95 above
// the road, so place the group at road level). Ribbed silver sides, a blue stripe, a destination board BOSTON, a full
// interior (2+2 blue seats, aisle along x, luggage racks, light strip), transparent windows. userData.drive(dist, t)
// spins the wheels by dist and rocks the body; userData.seat(row, side) -> local point on a seat cushion (row 0 at the
// front, side +1 = right / +z window); userData.body (the rocking group: parent your passengers to it).
export function bus(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'bus66'; const body = new T.Group(); root.add(body); const k = makeKit(T, body);
  const Lb = 12.4, Wb = 2.5, FY = 0.95, H = 3.25, rib = ribbedTex(T), ribM = new T.MeshStandardMaterial({ map: rib.map, normalMap: rib.normalMap, normalScale: new T.Vector2(0.6, 0.6), roughness: 0.25, metalness: 0.55, color: '#ffffff' });
  rib.map.wrapS = rib.map.wrapT = rib.normalMap.wrapS = rib.normalMap.wrapT = T.RepeatWrapping; rib.map.repeat.set(6, 2); rib.normalMap.repeat.set(6, 2);
  const blueM = new T.MeshStandardMaterial({ color: '#1f4ab0', roughness: 0.35 }), creamM = new T.MeshStandardMaterial({ color: '#f2ead6', roughness: 0.6 }), glassM = new T.MeshStandardMaterial({ color: '#9ad0f0', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false });
  const seatM = new T.MeshStandardMaterial({ color: '#2f5ad0', roughness: 0.7 }), headM = new T.MeshStandardMaterial({ color: '#f6f4ee', roughness: 0.8 }), floorM = new T.MeshStandardMaterial({ color: '#5a5048', roughness: 0.9 });
  const nc = (m) => { m.castShadow = false; return m; };
  // floor + lower skirt (ribbed), sides below the windows, the window band (posts + glass), roof
  k.box(Lb, 0.12, Wb, floorM, 0, FY - 0.06, 0, { r: 0, cast: false });
  for (const sz of [-1, 1]) { k.box(Lb, FY + 0.35, 0.06, ribM, 0, (FY + 0.35) / 2 + 0.25, sz * Wb / 2, { r: 0.02 }); k.box(Lb, 0.22, 0.07, blueM, 0, FY + 0.5, sz * (Wb / 2 + 0.005), { r: 0.01 });
    k.box(Lb, 0.6, 0.05, creamM, 0, FY + 0.32, sz * (Wb / 2 - 0.04), { r: 0, cast: false });
    for (let i = 0; i <= 9; i++) { const x = -Lb / 2 + 0.6 + i * (Lb - 1.6) / 9; nc(k.box(0.12, 1.0, 0.08, M.steel, x, FY + 1.13, sz * Wb / 2, { r: 0.02 })); }
    const gl = k.mesh(new T.PlaneGeometry(Lb - 1.2, 1.0), glassM, -0.1, FY + 1.13, sz * Wb / 2, { ink: 'none', cast: false, rot: [0, sz > 0 ? 0 : Math.PI, 0] }); gl.userData.noCheck = gl.userData.noFit = true; gl.userData.inkClass = 'hidden';
    nc(k.box(Lb, 0.42, 0.06, ribM, 0, FY + 1.84, sz * Wb / 2, { r: 0.02 })); }
  nc(k.box(Lb + 0.02, 0.16, Wb + 0.04, M.steel, 0, FY + 2.1, 0, { r: 0.07 })); nc(k.box(Lb - 0.4, 0.06, Wb - 0.2, creamM, 0, FY + 1.98, 0, { r: 0, cast: false }));
  // rear: ribbed wall with the engine grille; front: windshield, blue nose with headlights, chrome bumper, destination board
  k.box(0.08, FY + 1.95, Wb, ribM, -Lb / 2, (FY + 1.95) / 2 + 0.2, 0, { r: 0.04 }); k.box(0.04, 0.5, 1.6, M.iron, -Lb / 2 - 0.04, 0.8, 0, { r: 0.01 });
  k.box(0.1, FY + 0.35, Wb, blueM, Lb / 2, (FY + 0.35) / 2 + 0.25, 0, { r: 0.05 }); const ws = k.mesh(new T.PlaneGeometry(Wb - 0.1, 1.05), glassM, Lb / 2 + 0.02, FY + 1.13, 0, { ink: 'none', cast: false, rot: [0, Math.PI / 2, 0] }); ws.userData.noCheck = ws.userData.noFit = true; ws.userData.inkClass = 'hidden';
  for (const sz of [-1, 0, 1]) nc(k.box(0.1, 1.05, 0.08, M.steel, Lb / 2 + 0.02, FY + 1.13, sz * (Wb / 2 - 0.04) * (sz ? 1 : 0), { r: 0.02 }));
  const dt = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd860'; x.font = FONT(70); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BOSTON', w / 2, h / 2 + 4); });
  { const d = k.mesh(new T.PlaneGeometry(1.5, 0.3), new T.MeshBasicMaterial({ map: dt, toneMapped: false }), Lb / 2 + 0.06, FY + 1.85, 0, { ink: 'none', cast: false, rot: [0, Math.PI / 2, 0] }); d.userData.inkClass = 'hidden'; d.userData.noCheck = true; }
  for (const sz of [-1, 1]) { k.cyl(0.13, 0.13, 0.06, M.chrome, Lb / 2 + 0.06, 0.8, sz * 0.85, { seg: 16, rot: [0, 0, Math.PI / 2] }); k.cyl(0.1, 0.1, 0.07, new T.MeshStandardMaterial({ color: '#fff8d8', emissive: '#fff0b0', emissiveIntensity: 0.6, roughness: 0.2 }), Lb / 2 + 0.07, 0.8, sz * 0.85, { seg: 16, rot: [0, 0, Math.PI / 2] }); }
  k.box(0.14, 0.16, Wb + 0.1, M.chrome, Lb / 2 + 0.1, 0.42, 0, { r: 0.05 }); k.box(0.14, 0.16, Wb + 0.1, M.chrome, -Lb / 2 - 0.08, 0.42, 0, { r: 0.05 });
  for (let i = 0; i < 6; i++) k.box(0.03, 0.04, 1.2, M.chrome, Lb / 2 + 0.06, 0.6 + i * 0.07, 0, { r: 0.01 });
  // a small door on the right front
  k.box(0.9, 1.9, 0.02, M.steel, Lb / 2 - 0.9, FY + 0.6, Wb / 2 + 0.035, { r: 0.01 });
  // interior: seats (2 + 2) facing +x, aisle at z 0, luggage racks, light strip, the driver's partition
  const rows = 9, pitch = 0.92, seatX = (row) => Lb / 2 - 3.0 - row * pitch, side = (sd) => sd * 0.72;
  for (let row = 0; row < rows; row++) for (const sd of [-1, 1]) for (const dz of [-0.26, 0.26]) { const x = seatX(row), z = side(sd) + dz * (sd > 0 ? 1 : -1) * 0 + dz;
    nc(k.box(0.5, 0.14, 0.46, seatM, x, FY + 0.42, z, { r: 0.05, cast: false })); nc(k.box(0.12, 0.72, 0.46, seatM, x - 0.26, FY + 0.82, z, { r: 0.05, cast: false, rot: [0, 0, 0.12] })); nc(k.box(0.13, 0.18, 0.4, headM, x - 0.3, FY + 1.18, z, { r: 0.04, cast: false, rot: [0, 0, 0.12] }));
    nc(k.box(0.06, 0.4, 0.06, M.steel, x, FY + 0.18, z, { r: 0.01, cast: false })); }
  for (const sz of [-1, 1]) { nc(k.box(Lb - 1.2, 0.04, 0.42, M.steel, -0.2, FY + 1.78, sz * 0.95, { r: 0.01, cast: false })); for (let i = 0; i < 8; i++) nc(k.box(Lb - 1.2, 0.012, 0.012, M.chrome, -0.2, FY + 1.8, sz * (0.76 + i * 0.05), { r: 0, cast: false })); }
  nc(k.box(Lb - 1.6, 0.04, 0.2, new T.MeshStandardMaterial({ color: '#fffaf0', emissive: '#fff4d8', emissiveIntensity: 0.4 }), -0.2, FY + 1.95, 0, { r: 0.01, cast: false }));
  nc(k.box(0.06, 0.9, 1.0, M.steel, Lb / 2 - 1.2, FY + 0.5, -0.7, { r: 0.01, cast: false }));
  // wheels (3 axles), wheel arches
  const wheels = []; const tyre = new T.MeshStandardMaterial({ color: '#1e1c22', roughness: 0.85 });
  for (const wx of [Lb / 2 - 2.0, -Lb / 2 + 3.0, -Lb / 2 + 1.9]) for (const sz of [-1, 1]) { const wg = new T.Group(); wg.position.set(wx, 0.52, sz * (Wb / 2 - 0.15)); root.add(wg); const kw = makeKit(T, wg);
    kw.cyl(0.52, 0.52, 0.32, tyre, 0, 0, 0, { seg: 24, rot: [Math.PI / 2, 0, 0] }); kw.cyl(0.3, 0.3, 0.34, M.chrome, 0, 0, 0, { seg: 18, rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; kw.box(0.06, 0.06, 0.36, M.iron, Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0, { r: 0.01 }); }
    wheels.push(wg); k.box(1.25, 0.16, 0.12, M.iron, wx, 1.12, sz * (Wb / 2 + 0.02), { r: 0.04 }); }
  noChk(root); root.traverse(q => { q.userData.keep = true; });
  root.userData = { L: Lb, W: Wb, FY, body, seatX, side,
    seat: (row, sd, dz = 0) => new T.Vector3(seatX(row), FY + 0.48, side(sd) + dz),
    drive(dist, t) { for (const w of wheels) w.rotation.z = -dist / 0.52; body.rotation.x = Math.sin(t * 2.1) * 0.006 + Math.sin(t * 5.3) * 0.002; body.rotation.z = Math.sin(t * 1.7 + 1) * 0.004; body.position.y = Math.abs(Math.sin(t * 3.4)) * 0.012; } };
  return root; }

// ================================================================ CHARACTERS ==========================================
const youBase = { seed: 35, hat: 'none', hair: '#a86c3a', hairStyle: 'bob', brows: 'thin', bean: true, top: 1.36, hip: 0.75, costume: { base: '#2f6fd0', trousers: '#c8b078', seed: 35 }, sleeve: '#2f6fd0', shoe: '#f4f4ee', legC: '#86707a' };
export const youSpec = (o = {}) => ({ ...youBase, ...o });
const RUNHAIR = [['#2a1a12', 'side'], ['#5a3418', 'bowl'], ['#c8a050', 'side'], ['#1a1214', 'bowl'], ['#8a4a22', 'side'], ['#3a2a22', 'bowl'], ['#d8d4cc', 'side'], ['#6a4a30', 'bowl']];
export const runnerSpec = (i = 0, o = {}) => ({ seed: 90 + i, hat: 'none', hair: RUNHAIR[i % 8][0], hairStyle: RUNHAIR[i % 8][1], bean: true, tache: i % 5 === 2, tacheC: RUNHAIR[i % 8][0], wide: 1.06 + (i % 3) * 0.04, costume: { base: RUN_C[i % 8][0], trousers: RUN_C[i % 8][1], seed: 90 + i }, shoe: i % 2 ? '#f0ece2' : '#3a3036', ...o });
export const officialSpec = (o = {}) => ({ seed: 62, hat: 'homburg', hatC: '#3a3a44', hair: null, tache: true, tacheC: '#4a3a2a', brows: 'thick', costume: { base: '#f4f2ec', coat: '#5a5e6a', collar: '#ffffff', cravat: '#b02a2a', buttons: '#2a2a30', trousers: '#3a3e48', seed: 62 }, sleeve: '#5a5e6a', legC: '#3a3e48', shoe: '#1a1414', ...o });
export const directorSpec = (o = {}) => ({ seed: 64, hat: 'none', hair: '#c8c4bc', hairStyle: 'side', glasses: true, brows: 'thick', costume: { base: '#f6f4ee', coat: '#26304a', collar: '#ffffff', cravat: '#b02a2a', buttons: '#e8c060', trousers: '#26304a', seed: 64 }, sleeve: '#26304a', legC: '#26304a', shoe: '#1a1414', ...o });
const SPEC66 = [{ hat: 'homburg', hatC: '#4a4450', hair: null, costume: { base: '#f4f2ec', coat: '#8a6a4a', collar: '#ffffff', cravat: '#2a4a8a', trousers: '#4a3a2a' }, sleeve: '#8a6a4a', legC: '#4a3a2a' },
  { hat: 'none', hair: '#6a3a1e', hairStyle: 'bob', brows: 'thin', costume: { base: '#d8302a', buttons: '#ffffff', collar: '#ffffff', trousers: '#2a3a6a' }, sleeve: '#d8302a', legC: '#86707a' },
  { hat: 'flatcap', hatC: '#1f5fc8', hair: '#8a4a22', R: 0.25, top: 1.22, hip: 0.66, costume: { base: '#f6f2ea', stripes: '#1f5fc8', stripeN: 6, trousers: '#2a3a6a' }, legC: '#86707a' },
  { hat: 'none', hair: '#c8862a', hairStyle: 'bun', brows: 'thin', costume: { base: '#ffc81c', collar: '#ffffff', trousers: '#7a2a3a' }, sleeve: '#ffc81c', legC: '#86707a' }];
export const spectatorSpec = (i = 0, o = {}) => ({ seed: 120 + i, shoe: '#2a1a14', ...SPEC66[i % 4], ...o });
export const passengerSpec = (o = {}) => ({ seed: 131, hat: 'homburg', hatC: '#5a4a3a', hair: null, tache: true, tacheC: '#cfcac0', costume: { base: '#f4f2ec', coat: '#6a7a5a', collar: '#ffffff', cravat: '#8a2a2a', trousers: '#4a4a3a' }, sleeve: '#6a7a5a', legC: '#4a4a3a', shoe: '#1a1414', ...o });

// ---- body-part helpers for the outfits ----
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// ring centres of a limb tube (rings 11 x 9 verts): 0 = root, 5 = middle (the curve passes through it), 10 = end
function ringC(tube, i, out) { const a = tube.geometry.attributes.position.array, b = i * 9 * 3; let x = 0, y = 0, z = 0; for (let j = 0; j < 8; j++) { x += a[b + j * 3]; y += a[b + j * 3 + 1]; z += a[b + j * 3 + 2]; } return out.set(x / 8, y / 8, z / 8); }
function tubeMesh(T, r0, r1, mat, inkM, rings = 9, rad = 10) { const N = rings * (rad + 1), P = new Float32Array(N * 3), Nn = new Float32Array(N * 3), idx = [];
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setIndex(idx); g.boundingSphere = new T.Sphere(new T.Vector3(), 3);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = false; const ink = new T.Mesh(g, inkM); ink.userData.noInk = ink.userData.ink = true; ink.frustumCulled = false; m.add(ink);
  const p = new T.Vector3(), t = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), tmp = new T.Vector3();
  m.userData.update = (A, Mi, B, t0 = 0, t1 = 1) => { c.copy(Mi).multiplyScalar(2).addScaledVector(A, -0.5).addScaledVector(B, -0.5); n.set(0, 0, 1);
    for (let i = 0; i < rings; i++) { const u = t0 + (t1 - t0) * i / (rings - 1), w = 1 - u; p.copy(A).multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(B, u * u);
      t.copy(c).sub(A).multiplyScalar(2 * w).addScaledVector(tmp.copy(B).sub(c), 2 * u); if (t.lengthSq() < 1e-10) t.set(0, 1, 0); t.normalize(); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(t, -t.x); n.normalize(); b.crossVectors(t, n);
      const r = r0 + (r1 - r0) * (i / (rings - 1)); for (let j = 0; j <= rad; j++) { const a = (j / rad) * TAU, ca = Math.cos(a), sa = Math.sin(a), o = (i * (rad + 1) + j) * 3, nx = n.x * ca + b.x * sa, ny = n.y * ca + b.y * sa, nz = n.z * ca + b.z * sa;
        Nn[o] = nx; Nn[o + 1] = ny; Nn[o + 2] = nz; P[o] = p.x + nx * r; P[o + 1] = p.y + ny * r; P[o + 2] = p.z + nz * r; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; };
  return m; }
// shorts on a sticky: two flared tubes over the upper legs (to u = len), updated from the legs each frame
function addShorts(T, c, color, len = 0.42, r0 = 0.052, r1 = 0.047) { const mat = cloth(T, color), inkM = inkMaterial(T, 0.006, 0.6), A = new T.Vector3(), Mi = new T.Vector3(), B = new T.Vector3();
  const tubes = c.legs.map(() => { const m = tubeMesh(T, r0, r1, mat, inkM); c.body.add(m); return m; });
  return () => { c.legs.forEach((l, i) => { ringC(l.tube, 0, A); ringC(l.tube, 5, Mi); ringC(l.tube, 10, B); A.y += 0.02; tubes[i].userData.update(A, Mi, B, 0, len); }); }; }
// paint a race number on a runner's chest
function numberPatch(c, num) { const tm = torsoOf(c); if (!tm) return; const cv = tm.material.map.image, x = cv.getContext('2d'), S = cv.width, cx = S / 2;
  x.fillStyle = '#86707a'; x.fillRect(0, 0, S, 44); x.fillStyle = tm.userData.base || x.fillStyle;
  x.save(); x.translate(cx, 180); x.rotate(-0.04); x.fillStyle = '#fbfaf2'; x.fillRect(-74, -56, 148, 112); x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(-74, -56, 148, 112);
  x.fillStyle = '#1a1418'; x.font = '800 70px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(num), 0, 6); x.fillStyle = '#c8202c'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { x.beginPath(); x.arc(sx * 60, sy * 42, 5, 0, TAU); x.fill(); } x.restore();
  tm.material.map.needsUpdate = true; }
// a runner's kit: number on the singlet, satin shorts; c.userData.fit() after posing
export function runnerKit(T, c, i, num) { c.userData = c.userData || {}; numberPatch(c, num ?? (100 + ((i * 263) % 800))); const fs = addShorts(T, c, RUN_C[i % 8][1], 0.36, 0.046, 0.044); c.userData.fit = fs; return c; }

// ---- the hero's outfits ----
function hoodTex(T, col, R) { return canvasTex(T, 512, 640, (x, w, h) => { // canvas spans x -1.6R..1.6R, y +1.5R (top) .. -2.5R (bottom); 1 R = 160 px
  const u = (X) => w / 2 + X * 160, v = (Y) => 240 - Y * 160;
  x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(u(-1.32), v(-1.3)); x.bezierCurveTo(u(-1.55), v(0.4), u(-1.2), v(1.42), u(0), v(1.42)); x.bezierCurveTo(u(1.2), v(1.42), u(1.55), v(0.4), u(1.32), v(-1.3)); x.quadraticCurveTo(u(0.9), v(-1.6), u(0), v(-1.55)); x.quadraticCurveTo(u(-0.9), v(-1.6), u(-1.32), v(-1.3)); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(u(1.0), v(-1.3)); x.bezierCurveTo(u(1.4), v(0.2), u(1.2), v(1.2), u(0.4), v(1.38)); x.bezierCurveTo(u(1.0), v(1.0), u(1.15), v(0.2), u(0.8), v(-1.2)); x.closePath(); x.fill();
  // drawstrings
  x.strokeStyle = '#f6f6f0'; x.lineWidth = 10; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(u(s * 0.42), v(-0.95)); x.quadraticCurveTo(u(s * 0.5), v(-1.3), u(s * 0.4), v(-1.62)); x.stroke(); } }); }
function hoodBrimTex(T, col) { return canvasTex(T, 512, 256, (x, w, h) => { // spans x -1.2R..1.2R, y 1.2R (top, row 0) .. 0.2R (row h); 1 R = 213 px
  const u = (X) => w / 2 + X * 213, v = (Y) => (1.2 - Y) * 256;
  x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(u(-1.14), v(0.2)); x.bezierCurveTo(u(-1.16), v(0.95), u(-0.6), v(1.12), u(0), v(1.12)); x.bezierCurveTo(u(0.6), v(1.12), u(1.16), v(0.95), u(1.14), v(0.2));
  x.bezierCurveTo(u(0.9), v(0.38), u(0.6), v(0.62), u(0), v(0.62)); x.bezierCurveTo(u(-0.6), v(0.62), u(-0.9), v(0.38), u(-1.14), v(0.2)); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 8; x.beginPath(); x.moveTo(u(-0.75), v(0.52)); x.bezierCurveTo(u(-0.4), v(0.7), u(0.4), v(0.7), u(0.75), v(0.52)); x.stroke(); }); }
function ponyTex(T, col) { return canvasTex(T, 256, 512, (x, w, h) => { x.fillStyle = col; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(70, 40); x.bezierCurveTo(200, 40, 230, 220, 170, 380); x.quadraticCurveTo(150, 470, 110, 490); x.quadraticCurveTo(130, 400, 110, 300); x.bezierCurveTo(95, 200, 60, 120, 40, 70); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 7; x.beginPath(); x.moveTo(110, 80); x.bezierCurveTo(170, 140, 180, 260, 150, 380); x.stroke(); x.fillStyle = '#e8302a'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.ellipse(70, 60, 30, 16, 0.5, 0, TAU); x.fill(); x.stroke(); }); }
function lookTex(T, look) { return cache(T, 'youlook' + look, () => { const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), cx = S / 2, r = K.rng(5), ink = (w = 5) => { x.strokeStyle = 'rgba(26,19,22,.55)'; x.lineWidth = w; };
  const grain = () => { for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.025 + r() * 0.03})`; x.fillRect(r() * S, r() * S, 2 + r() * 5, 1); } };
  if (look === 'hoodie') { x.fillStyle = '#2f6fd0'; x.fillRect(0, 0, S, S); grain(); x.fillStyle = '#285ebc'; x.fillRect(0, 380, S, 40); ink(4); x.beginPath(); x.moveTo(0, 380); x.lineTo(S, 380); x.stroke();
    for (let u = 0; u < S; u += 10) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(u, 382, 3, 36); }
    x.fillStyle = '#2a64c8'; x.beginPath(); x.moveTo(cx - 120, 378); x.lineTo(cx - 92, 280); x.lineTo(cx + 92, 280); x.lineTo(cx + 120, 378); x.closePath(); x.fill(); ink(5); x.stroke(); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - 86, 286, 6, 88); x.fillRect(cx + 80, 286, 6, 88);
    x.strokeStyle = '#f6f6f0'; x.lineWidth = 9; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 26, 0); x.quadraticCurveTo(cx + s * 34, 70, cx + s * 22, 140); x.stroke(); x.fillStyle = '#f6f6f0'; x.beginPath(); x.arc(cx + s * 22, 144, 8, 0, TAU); x.fill(); } }
  else if (look === 'tank') { x.fillStyle = '#86707a'; x.fillRect(0, 0, S, S); x.fillStyle = '#1e1c26'; x.beginPath(); x.moveTo(0, 60); x.lineTo(cx - 120, 60); x.lineTo(cx - 110, 0); x.lineTo(cx - 60, 0); x.quadraticCurveTo(cx, 90, cx + 60, 0); x.lineTo(cx + 110, 0); x.lineTo(cx + 120, 60); x.lineTo(S, 60); x.lineTo(S, S); x.lineTo(0, S); x.closePath(); x.fill(); grain();
    ink(4); x.beginPath(); x.moveTo(cx - 60, 0); x.quadraticCurveTo(cx, 90, cx + 60, 0); x.stroke(); x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(cx - 110, 100, 40, 260); }
  else { x.fillStyle = '#ffd25a'; x.fillRect(0, 0, S, S); grain(); x.fillStyle = '#ffffff'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 60); x.lineTo(cx + s * 110, 0); x.lineTo(cx + s * 30, 0); x.closePath(); x.fill(); ink(4); x.stroke(); }
    x.fillStyle = '#ffffff'; for (let y = 90; y < 360; y += 54) { x.beginPath(); x.arc(cx, y, 9, 0, TAU); x.fill(); } x.fillStyle = 'rgba(232,48,42,.5)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * S, 60 + r() * 330, 6, 0, TAU); x.fill(); } }
  // Bermuda shorts waist (khaki) and belt
  x.fillStyle = '#c8b078'; x.fillRect(0, 420, S, S - 420); ink(4); x.beginPath(); x.moveTo(0, 420); x.lineTo(S, 420); x.stroke(); x.fillStyle = '#8a6a40'; x.fillRect(0, 420, S, 14);
  // the lathe's brightness clamp (same as costumeTex)
  const id = x.getImageData(0, 0, S, S), d = id.data; for (let i = 0; i < d.length; i += 4) { const L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; if (L > 0.8) { const k = (0.8 + (L - 0.8) * 0.5) / L; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } } x.putImageData(id, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; }); }
// The hero's outfit kit on a sticky made from youSpec(): Bermuda shorts (khaki tubes), white boys' running shoes, a hood
// (back panel + front brim, hides the ponytail), a swinging ponytail, full-length hoodie sleeves, and torso looks:
// 'hoodie' (hood up) | 'hoodieDown' | 'tank' (black tank swimsuit top) | 'home' (yellow blouse). fit(t, look, o) after
// every place / walkTo / runCast; o.swing 0..1 ponytail swing (default 1 when running), o.hood overrides.
// c.userData.shoeMat (white toon: tint it for blood spots), c.userData.hood, c.userData.pony.
export function outfit(T, c, o = {}) { c.userData = c.userData || {}; const R = c.R, HZ = 0.055, ctex0 = torsoOf(c).material.map, torso = torsoOf(c);
  const shoeM = new T.MeshToonMaterial({ color: '#f4f2ec', emissive: new T.Color('#f4f2ec').multiplyScalar(0.62), gradientMap: null }); for (const l of c.legs) l.shoe.material = shoeM; c.userData.shoeMat = shoeM;
  const fitShorts = addShorts(T, c, '#c8b078', 0.37, 0.05, 0.046);
  const hb = new T.MeshBasicMaterial({ map: hoodTex(T, '#2f6fd0', R), transparent: true, alphaTest: 0.5, depthWrite: true }), hood = new T.Mesh(new T.PlaneGeometry(3.2 * R, 4.0 * R), hb);
  hood.position.set(0, (1.5 - 2.0) * R, HZ - 0.014); hood.userData.noInk = true; hood.userData.noCheck = true; hood.renderOrder = 0; c.head.add(hood);
  const bm = new T.MeshBasicMaterial({ map: hoodBrimTex(T, '#3478dc'), transparent: true, alphaTest: 0.5 }), brim = new T.Mesh(new T.PlaneGeometry(2.4 * R, 1.0 * R), bm); brim.position.set(0, 0.7 * R, HZ + 0.0033); brim.userData.noInk = true; brim.userData.noCheck = true; c.head.add(brim);
  const ponyG = new T.Group(); ponyG.position.set(0.8 * R, 0.5 * R, HZ - 0.02); c.head.add(ponyG); const pm = new T.Mesh(new T.PlaneGeometry(0.8 * R, 1.6 * R), new T.MeshBasicMaterial({ map: ponyTex(T, c.spec.hair || '#a86c3a'), transparent: true, alphaTest: 0.5 }));
  pm.position.set(0.36 * R, -0.62 * R, 0); pm.userData.noInk = true; pm.userData.noCheck = true; ponyG.add(pm);
  const A = new T.Vector3(), Mi = new T.Vector3(), B = new T.Vector3();
  c.userData.hood = { back: hood, brim }; c.userData.pony = ponyG;
  c.userData.fit = (t, look = 'hoodie', q = {}) => { fitShorts();
    const hoodOn = q.hood ?? (look === 'hoodie'); hood.visible = brim.visible = hoodOn; ponyG.visible = !hoodOn && q.pony !== false;
    const sw = q.swing ?? 0.6; ponyG.rotation.z = -0.15 + Math.sin(t * 9.5) * 0.22 * sw; ponyG.rotation.y = 0;
    const tex = look === 'hoodie' || look === 'hoodieDown' ? lookTex(T, 'hoodie') : lookTex(T, look === 'tank' ? 'tank' : 'home'); if (torso.material.map !== tex) torso.material.map = tex; tex.offset.copy(ctex0.offset);
    const sleeves = look === 'hoodie' || look === 'hoodieDown'; for (const s of ['l', 'r']) { const Ar = c.arms[s]; if (!Ar.sleeve) continue; Ar.sleeve.visible = sleeves; if (sleeves) { ringC(Ar.tube, 0, A); ringC(Ar.tube, 5, Mi); ringC(Ar.tube, 10, B); Ar.sleeve.userData.tube.update(A, Mi, B, 0, 0.9); } }
    c.root.updateMatrixWorld(true); };
  return c; }
