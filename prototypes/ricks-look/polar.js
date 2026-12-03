// Polar sets for the Ricks look (the 1940 Antarctic snow bus Short): Little America III on the Ross Ice Shelf, Bay of
// Whales. Painted snow and ice textures with relief (kit.js paint), chunky bevelled angular shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials only, so tone.js wraps them like everything else. 1 unit = 1 m, y up.
// Every builder returns a THREE.Group with userData { marks, cams, update(t), skipTone, fog }. Cams are { p, l } for a
// portrait 1080x1920 frame at fov 38-40. Origin = the set's ground (ice surface) centre unless noted.
//
//   import * as POL from '../../prototypes/ricks-look/polar.js';
//   const F = POL.iceField(THREE, { ruts: true });       scene.add(F);   scene.fog = new THREE.Fog(...F.userData.fog);
//     marks: vehicle (a 17 m vehicle's ground centre, facing +x), behind (40 m back along the ruts), markers [poles]
//     cams:  wide, low (sastrugi foreground), horizon (out to the mountains), aerial, ruts (looking down the ruts)
//     opts:  ruts: true | [{ a: [x, z], b: [x, z] }] (wheel ruts of a 4.6 m gauge vehicle; true = 60 m behind the mark),
//            gauge 4.6, seed, markers true, mountains true
//   const S = POL.shelfEdge(THREE, {});  scene.add(S);    // dock at the low ice foot, ship moored, barrier cliffs
//     ice surface y = 0 for z < 0; sea at S.userData.seaY (-1.8); the set brings its own dark sea (S.userData.sea: skip
//     it in TN.wrapScene, set S.userData.sea.userData.U.uT each frame or call S.userData.update(t))
//     marks: rampFoot, rampTop, deckBus (bus centre on the aft deck, nose toward -z), iceBus (where it lands, 20 m in),
//            ship (hull origin), cliff (a point on the high barrier face)
//     cams:  wide, ramp (low, side-on), deck (from the ship looking down the ramp), sea (from the water), cliff, aerial
//     S.userData.ramp = the timberRamp group (breakPlank there), S.userData.ship (update bobs it)
//   const R = POL.timberRamp(THREE, { rise: 2.25, run: 13.6, width: 7, gauge: 4.6 });
//     foot at the origin on the ice, rising toward +z. userData.top (local), .slope (rad), .breakPos (local point under the
//     wheel where the plank snaps), .breakPlank(k 0..1): that plank cracks, its halves fold down into a V, splinters fly
//     (k = 0 intact, 0.15 cracked, 1 hanging); opts.breakAt { i: plank index (default ~45 % up), side: -1 | 1 }
//   const C = POL.camp(THREE, {});   marks: flag, huts [..], smoke [stovepipe tops], mast, sled, tents [..], path [..]
//     cams: wide, street (between huts), flag (MS by the flag), aerial
//   const P = POL.penguin(THREE, { seed });  P.userData.update(t, { walk: 0..1 })  ~0.72 m tall, faces +z
//   const G = POL.penguins(THREE, 7, { spread: 4, seed });  G.userData.update(t); G.userData.list (each penguin group)
//   const D = POL.snowPit(THREE, { placeholder: true });  1958 dig: 7 m deep stepped trench
//     marks: vehicle (bus ground centre at the bottom, long axis x: the roof top is at y -6.9), roof, pole, rim, ladder
//     cams: wide (over the rim), down (looking down the steps), bottom (in the pit at the roof), aerial
//   const B = POL.bulldozer(THREE, {});  1950s crawler dozer, faces +x, origin on the ground; userData.setBlade(k 0..1)
//     (raises the blade), update(t, { run: 0..1 }) (engine shake, exhaust flap), exhaust (local Vector3 of the stack top)
//   const I = POL.iceberg(THREE, {});    tabular berg, origin at SEA level (top at +12), no sea included
//     userData.split(k 0..1): a jagged crack opens across it and the far (+x) half drifts away and tilts
//   const X = POL.shelfBreak(THREE, {}); the shelf front with a U-shaped crack; ice surface y = 0, sea at seaY (-24),
//     brings its own sea. userData.split(k 0..1): the front piece (marks.piece, where the camp stood) breaks off and
//     drifts out to sea (+z), tilting. marks: piece, crack, shelf; cams: wide, crack, sea, aerial
// Suggested fog (snow scenes need a far horizon): scene.fog = new THREE.Fog(...set.userData.fog). POLAR is a tone.js
// preset for snow (bluer shade); TONE.PRESETS.day works too.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { bakeInkNormals } from './ink.js';

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- noise --------------------------------------------
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;

// ---------------------------------------------------------------- preset -------------------------------------------
// tone.js preset for snow: day light with a bluer, slightly brighter flat shade (snow in shade reads cold blue, not violet)
export const POLAR = {
  tone: { lit: [1.5, 1.47, 1.4], shade: [0.5, 0.6, 0.86], term: 0.2, lambert: 0.35, sideK: 0.84, spec: 0.3 }, head: [1, 0.98, 0.98],
  sunYaw: 110, sunEl: 28,
  env: { top: '#3f76d0', mid: '#79aeea', horizon: '#e4edf6', glow: '#fff6dc', fog: ['#d4e2f0', 120, 2600], sea: ['#1d5c9c', '#163f80'], seaCrest: '#eef8ff',
    clouds: { lit: '#fbf8f4', mid: '#e6e9f2', under: '#c8d0e4', rim: '#ffffff' }, hemi: ['#d4e6ff', '#9ab0d0', 1.5], sun: ['#ffffff', 2.4], fill: 0.4, exp: 1.0, envI: 0.25, seaEnv: 0.9, lamps: 0 },
  shadow: { half: 12, bias: -0.0003, normalBias: 0.025 },
};
const FOG = ['#d4e2f0', 120, 2600];

// ---------------------------------------------------------------- textures -----------------------------------------
// draw f(u, v) at every wrapped copy that overlaps the tile (so blotches and streaks tile without seams)
const wrapAt = (w, h, u, v, s, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = u + dx, b = v + dy; if (a + s < 0 || a - s > w || b + s < 0 || b - s > h) continue; f(a, b); } };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
// painted snow: broad soft blue shading, wind streaks with relief, little ripple marks and a few sparkles
function snowTex(T) { return cache(T, 'snow', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = '#eef3fa'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, s = 60 + r() * 200, c = ['rgb(190,210,240)', 'rgb(205,222,246)', 'rgb(255,255,255)', 'rgb(214,226,250)'][i % 4], a = 0.14 + r() * 0.2;
    wrapAt(w, h, u, v, s * 1.4, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(p, q, s * 1.4, s * 0.7, 0, 0, TAU); x.fill(); }); }
  // wind ripples: long soft ridges along u, lit crest + blue lee side, raised in the height map
  for (let i = 0; i < 240; i++) { const u = r() * w, v = r() * h, l = 80 + r() * 260, a = 0.18 + r() * 0.25, lw = 2 + r() * 5, wob = (r() - 0.5) * 14;
    wrapAt(w, h, u + l / 2, v, l, (p, q) => { const path = (c, dy) => { c.beginPath(); c.moveTo(p - l / 2, q + dy); c.bezierCurveTo(p - l / 6, q + wob + dy, p + l / 6, q - wob + dy, p + l / 2, q + dy * 0.5); };
      path(x, 0); x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = lw; x.stroke(); path(x, lw * 0.9); x.strokeStyle = `rgba(150,182,232,${a * 0.6})`; x.lineWidth = lw * 0.8; x.stroke();
      path(hx, 0); hx.strokeStyle = 'rgba(235,235,235,.55)'; hx.lineWidth = lw * 1.6; hx.stroke(); path(hx, lw * 1.2); hx.strokeStyle = 'rgba(70,70,70,.35)'; hx.lineWidth = lw; hx.stroke(); }); }
  for (let i = 0; i < 1800; i++) { const u = r() * w, v = r() * h; x.fillStyle = r() < 0.7 ? `rgba(255,255,255,${0.6 + r() * 0.4})` : `rgba(160,196,240,${0.5 + r() * 0.4})`; x.fillRect(u, v, 1.6, 1.6); }
  for (let i = 0; i < 90; i++) { const u = r() * w, v = r() * h; x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.moveTo(u - 4, v); x.lineTo(u, v - 1); x.lineTo(u + 4, v); x.lineTo(u, v + 1); x.closePath(); x.fill(); x.fillRect(u - 0.8, v - 4, 1.6, 8); }
}, { strength: 1.5, blur: 1.6 })); }
// cliff / berg faces: horizontal strata of white, pale and deep blue with wavy edges, vertical fractures; v = height
function iceTex(T) { return cache(T, 'ice', () => K.paint(T, 512, 1024, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = '#cfe4f6'; x.fillRect(0, 0, w, h);
  const cols = ['#f2f8fd', '#d6e9f8', '#a9d0f0', '#e6f2fb', '#8cc0ea', '#c4def4', '#f6fafe', '#b2d6f2']; let v = 0, i = 0;
  while (v < h) { const bh = 30 + r() * 110, c = cols[i++ % cols.length], ph = r() * 6, amp = 3 + r() * 7;
    const band = (c2, y0, y1) => { c2.beginPath(); c2.moveTo(0, y0 + Math.sin(ph) * amp); for (let u = 0; u <= w; u += 16) c2.lineTo(u, y0 + Math.sin(ph + u / w * TAU * 2) * amp); for (let u = w; u >= 0; u -= 16) c2.lineTo(u, y1 + Math.sin(ph + 1 + u / w * TAU * 2) * amp); c2.closePath(); };
    band(x, v, Math.min(h, v + bh)); x.fillStyle = c; x.fill();
    band(hx, v, Math.min(h, v + bh)); hx.fillStyle = i % 2 ? '#8a8a8a' : '#767676'; hx.fill();
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, v, w, 2.5); hx.fillStyle = '#b4b4b4'; hx.fillRect(0, v, w, 4); v += bh; }
  for (let k = 0; k < 26; k++) { const u = r() * w, y0 = r() * h, a = 0.06 + r() * 0.12, s = 30 + r() * 90; wrapAt(w, h, u, y0, s, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, `rgba(80,150,225,${a})`); g.addColorStop(1, 'rgba(80,150,225,0)'); x.fillStyle = g; x.fillRect(p - s, q - s, s * 2, s * 2); }); }
  for (let k = 0; k < 9; k++) { let u = r() * w, q = r() * h; const n = 4 + r() * 10; x.strokeStyle = 'rgba(70,130,205,.4)'; x.lineWidth = 2 + r() * 2; hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 5;
    x.beginPath(); hx.beginPath(); x.moveTo(u, q); hx.moveTo(u, q); for (let s = 0; s < n; s++) { u += (r() - 0.5) * 16; q += 14 + r() * 22; x.lineTo(u, q); hx.lineTo(u, q); } x.stroke(); hx.stroke(); }
}, { strength: 2.0, blur: 1.4 })); }
// firn walls of a dug pit: thin annual layers (white / blue-grey / pale yellow-grey dust), shovel scallops
function firnTex(T) { return cache(T, 'firn', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(29); x.fillStyle = '#e6eef8'; x.fillRect(0, 0, w, h);
  let v = 0, i = 0; while (v < h) { const bh = 10 + r() * 34; x.fillStyle = ['#f2f6fb', '#d4e2f2', '#e8edf2', '#c8d8ee', '#eef3f8', '#dce4ea'][i++ % 6]; x.fillRect(0, v, w, bh); x.fillStyle = 'rgba(120,150,200,.35)'; x.fillRect(0, v, w, 1.5); hx.fillStyle = i % 2 ? '#8c8c8c' : '#747474'; hx.fillRect(0, v, w, bh); v += bh; }
  for (let k = 0; k < 70; k++) { const u = r() * w, q = r() * h, s = 18 + r() * 30; wrapAt(w, h, u, q, s, (p, qq) => { const g = hx.createRadialGradient(p, qq, 0, p, qq, s); g.addColorStop(0, 'rgba(40,40,40,.4)'); g.addColorStop(1, 'rgba(40,40,40,0)'); hx.fillStyle = g; hx.fillRect(p - s, qq - s, 2 * s, 2 * s);
    const g2 = x.createRadialGradient(p, qq, 0, p, qq, s); g2.addColorStop(0, 'rgba(150,180,225,.22)'); g2.addColorStop(1, 'rgba(150,180,225,0)'); x.fillStyle = g2; x.fillRect(p - s, qq - s, 2 * s, 2 * s); }); }
}, { strength: 1.8, blur: 1.2 })); }
function canvasTex(T, base) { return cache(T, 'canvas' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, [sh(base, 0.88), sh(base, 1.1)], 0.08, 0.16, 10, 40);
  for (let u = 0; u < w; u += 64) { x.fillStyle = rgba(sh(base, 0.72), 0.7); x.fillRect(u, 0, 3, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(u - 2, 0, 7, h); }
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? rgba(sh(base, 0.9), 0.3) : rgba(sh(base, 1.1), 0.3); x.fillRect(r() * w, r() * h, 2, 1); } }, { strength: 1.2 })); }
function tarTex(T) { return cache(T, 'tar', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(37), base = '#5a5e6a'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.85), sh(base, 1.15)], 0.08, 0.16, 8, 40);
  for (let v = 0; v < h; v += 64) { x.fillStyle = sh(base, 0.75); x.fillRect(0, v, w, 6); hx.fillStyle = '#d0d0d0'; hx.fillRect(0, v, w, 8); } }, { strength: 1.6 })); }
function flagTex(T) { return cache(T, 'usflag', () => { const c = document.createElement('canvas'); c.width = 640; c.height = 338; const x = c.getContext('2d'), W = 640, H = 338, sH = H / 13;
  for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c8202c'; x.fillRect(0, i * sH, W, sH + 1); }
  const cw = W * 0.4, ch = sH * 7; x.fillStyle = '#2a3a8a'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#f6f2ea';   // 1940: 48 stars, 6 rows of 8
  const star = (cx, cy, R) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.4 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) star(cw / 8 * (i + 0.5), ch / 6 * (j + 0.5), ch / 16);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); }

function mats(T) { return cache(T, 'mats', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const st = snowTex(T), it = iceTex(T);
  const M = { snowV: X(st, { color: '#c8d3e6', vertexColors: true, roughness: 0.92 }), snow: X(st, { color: '#ccd7e8', roughness: 0.92 }), snowSide: X(st, { color: '#bccbe2', roughness: 0.92 }),
    ice: X(it, { color: '#ffffff', roughness: 0.5, vertexColors: true }), iceP: X(it, { color: '#f4f8fc', roughness: 0.5 }), firn: X(firnTex(T), { color: '#f2f4f8', roughness: 0.9 }),
    wood: X(K.planks(T, { base: '#a87e54', n: 4, seed: 41, butt: false }), { roughness: 0.85 }), timber: X(K.planks(T, { base: '#9a7048', n: 1, seed: 43, butt: false, nails: false, w: 512, h: 256 }), { roughness: 0.85 }),
    plank: X(K.planks(T, { base: '#b08a5c', n: 2, seed: 47, butt: false, joists: 2 }), { roughness: 0.85 }), crate: X(K.planks(T, { base: K.ALBEDO.crate, n: 4, seed: 53, butt: false }), { roughness: 0.85 }),
    deck: X(K.planks(T, { base: '#b89466', n: 8, seed: 59 }), { roughness: 0.8 }), hull: X(K.planks(T, { base: '#3e4350', seam: '#262a32', n: 10, seed: 61, nails: false }), { roughness: 0.6, side: T.DoubleSide }),
    hutWall: X(K.planks(T, { base: '#7a8a5a', n: 6, seed: 67, butt: false, nails: false }), { roughness: 0.85 }), tar: X(tarTex(T), { roughness: 0.9 }),
    tentO: X(canvasTex(T, '#e2793a'), { roughness: 0.95, side: T.DoubleSide }), tentK: X(canvasTex(T, '#c9b07a'), { roughness: 0.95, side: T.DoubleSide }), tarp: X(canvasTex(T, '#5f7a4e'), { roughness: 0.95 }),
    white: S({ color: '#f2eee4', roughness: 0.6 }), cream: S({ color: '#e8dcc0', roughness: 0.7 }), dark: S({ color: '#3a3e48', roughness: 0.6 }), iron: S({ color: '#5a6270', roughness: 0.45, metalness: 0.35 }),
    steel: S({ color: '#8e98a6', roughness: 0.4, metalness: 0.4 }), red: S({ color: '#c8322a', roughness: 0.5 }), olive: S({ color: '#6a7a44', roughness: 0.6 }), blue: S({ color: '#2f5fb0', roughness: 0.5 }),
    rope: S({ color: '#3a3a40', roughness: 0.8 }), bamboo: S({ color: '#d8b86a', roughness: 0.6 }), orange: S({ color: '#f0782a', roughness: 0.6, side: T.DoubleSide }), black: S({ color: '#2c2f38', roughness: 0.7, side: T.DoubleSide }),
    yellow: S({ color: '#f2b51e', roughness: 0.45 }), yellowD: S({ color: '#d49a14', roughness: 0.5 }), track: S({ color: '#4a4c54', roughness: 0.7, metalness: 0.2 }), glass: S({ color: '#4a7ab0', roughness: 0.1, emissive: '#1a3a5a', emissiveIntensity: 0.3 }),
    buff: S({ color: '#d8a84a', roughness: 0.5 }), gold: S({ color: '#e4b24a', roughness: 0.35, metalness: 0.4 }), boot: S({ color: '#b8322a', roughness: 0.6 }), sea: null };
  M.flag = new T.MeshStandardMaterial({ map: flagTex(T), side: T.DoubleSide, roughness: 0.9 }); M.flag.userData.toneWarm = 0.5;
  return M; }); }

// ---------------------------------------------------------------- shared builders ----------------------------------
// tensor grid: dense `step` inside +-half, cells growing by `ratio` out to +-far (one mesh from the feet to the horizon)
function axis(half, step, far, ratio = 1.11) { const a = []; for (let v = -half; v <= half + 1e-6; v += step) a.push(+v.toFixed(4)); const out = []; let s = step, v = half; while (v < far) { s *= ratio; v += s; out.push(v); }
  return [...out.map(q => -q).reverse(), ...a, ...out]; }
function gridGeo(T, xs, zs, hf, cf, tile = 7) {
  const nx = xs.length, nz = zs.length, n = nx * nz, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = zs[j], y = hf(x, z), o = j * nx + i, c = cf(x, z, y); pos.set([x, y, z], o * 3); col.set(c, o * 3); uv[o * 2] = x / tile; uv[o * 2 + 1] = -z / tile; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// distance from p to segment ab, and the signed side
function segDist(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2); const qx = ax + dx * t, qz = az + dz * t; return [Math.hypot(px - qx, pz - qz), t]; }
// sastrugi: wind-carved ridges elongated along x (wind from -x), broken into segments, gentle stoss, steep scooped lee
function sastrugi(x, z, seed = 0) { const P = 3.4, q = (z + (fbm(x * 0.03 + seed, z * 0.03) - 0.5) * 9 + x * 0.06) / P, row = Math.floor(q), f = q - row;
  const prof = f < 0.72 ? sstep(0.1, 0.72, f) : 1 - sstep(0.72, 0.86, f), m = sstep(0.4, 0.72, vnoise(x * 0.07 + row * 13.1 + seed, row * 7.7));
  return prof * m * (0.34 + 0.22 * vnoise(x * 0.02, row)); }
// a snow plain mesh. o: { half (dense +-m), step, far, seed, sast (0..1), ruts: [{a,b}], gauge, rutW, rutD, paths: [{a,b,w,d}],
//   flat: [[x, z, r]] (no sastrugi there), cuts: [[x0, x1, z0, z1]] (drop the ground: a pit's own walls cover it), hf: extra height fn, rise: big far swells }
function snowGround(T, k, o = {}) {
  const M = mats(T), seed = o.seed ?? 3, half = o.half ?? 60, gauge = o.gauge ?? 4.6, rutW = o.rutW ?? 1.05, rutD = o.rutD ?? 0.42, ruts = o.ruts || [], paths = o.paths || [], flat = o.flat || [], cuts = o.cuts || [];
  const rut = (x, z) => { let d = 0, berm = 0, calm = 0; for (const s of ruts) for (const side of [-1, 1]) { const ax = s.a[0], az = s.a[1], bx = s.b[0], bz = s.b[1], L = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / L, nz = (bx - ax) / L;
      const [dd, t] = segDist(x, z, ax + nx * side * gauge / 2, az + nz * side * gauge / 2, bx + nx * side * gauge / 2, bz + nz * side * gauge / 2); const end = sstep(0, 0.04, t) * sstep(1, 0.96, t) + (t > 0.02 && t < 0.98 ? 0 : 0), u = dd / (rutW / 2);
      if (u < 1) d = Math.max(d, (1 - Math.pow(u, 4)) * rutD * (0.85 + 0.3 * vnoise(x * 0.8, z * 0.8)) * Math.max(end, 0.3)); else if (u < 2.1) berm = Math.max(berm, Math.sin((u - 1) / 1.1 * Math.PI) * 0.14 * (0.7 + 0.6 * vnoise(x * 1.3, z * 1.3)));
      calm = Math.max(calm, 1 - sstep(1.5, 3.5, u)); } for (const s of paths) { const [dd] = segDist(x, z, s.a[0], s.a[1], s.b[0], s.b[1]), w = s.w ?? 1.3, u = dd / (w / 2);
      if (u < 1) d = Math.max(d, (1 - Math.pow(u, 6)) * (s.d ?? 0.45)); else if (u < 1.8) berm = Math.max(berm, Math.sin((u - 1) / 0.8 * Math.PI) * 0.18); calm = Math.max(calm, 1 - sstep(1.2, 3, u)); }
    return [d, berm, calm]; };
  const H = (x, z) => { const ax = Math.max(Math.abs(x), Math.abs(z)), r = Math.hypot(x, z), near = 1 - sstep(half * 0.7, half * 0.95, ax);
    let h = (fbm(x * 0.012 + seed, z * 0.012) - 0.5) * 1.2 + (fbm(x * 0.0025, z * 0.0025 + seed) - 0.5) * (o.rise ?? 14) * sstep(90, 600, r);
    let fl = 1; for (const [fx, fz, fr] of flat) fl = Math.min(fl, sstep(fr * 0.6, fr, Math.hypot(x - fx, z - fz)));
    const [d, berm, calm] = rut(x, z); h += sastrugi(x, z, seed) * near * fl * (1 - calm) * (o.sast ?? 1) - d + berm;
    if (o.hf) h += o.hf(x, z);
    for (const [x0, x1, z0, z1] of cuts) if (x > x0 && x < x1 && z > z0 && z < z1) h = -60;
    return h; };
  const CL = [1, 1, 1], CB = [0.66, 0.78, 1.0], CR = [0.72, 0.8, 0.95];
  // soft blue in the troughs and on the steep lee faces of the sastrugi, broad blue patches far out, compacted ruts greyer
  const Cf = (x, z, y) => { const near = 1 - sstep(half * 0.7, half * 0.95, Math.max(Math.abs(x), Math.abs(z))), s0 = sastrugi(x, z, seed), s = s0 / 0.45, lee = clamp((sastrugi(x, z - 0.25, seed) - sastrugi(x, z + 0.25, seed)) * 3), [d] = rut(x, z), big = fbm(x * 0.008 + 3, z * 0.008);
    const k1 = clamp((0.28 * (1 - s) + 0.75 * lee) * near + 0.32 * sstep(0.42, 0.78, big) + 0.15 * sstep(0.4, 0.8, fbm(x * 0.05, z * 0.05)) + 1.6 * d); return CL.map((v, i) => lerp(v, (d > 0.05 ? CR : CB)[i], k1)); };
  const xs = axis(half, o.step ?? 0.4, o.far ?? 2400), zs = o.zs || xs, g = gridGeo(T, o.xs || xs, zs, H, Cf, o.tile ?? 7);
  const m = k.mesh(g, M.snowV, 0, 0, 0, { ink: 'none', cls: 'silhouette', cast: false }); m.userData.keep = true; m.name = 'snowGround'; m.userData.height = H; return m; }

// bamboo trail marker with a pennant (orange, red or black)
function marker(T, k, p, x, z, color = 'orange', h = 2.6, seed = 1) { const M = mats(T), g = k.group(x, 0, z, seed * 1.7, p);
  k.cyl(0.028, 0.034, h, M.bamboo, 0, h / 2 - 0.2, 0, { p: g, seg: 8 }); for (let y = 0.4; y < h - 0.3; y += 0.55) k.cyl(0.036, 0.036, 0.04, M.bamboo, 0, y, 0, { p: g, seg: 8 });
  const sp = new T.Shape(); sp.moveTo(0, 0); sp.lineTo(0.62, -0.06); sp.quadraticCurveTo(0.5, -0.2, 0.6, -0.36); sp.lineTo(0, -0.4); sp.closePath();
  const fl = k.mesh(new T.ExtrudeGeometry(sp, { depth: 0.01, bevelEnabled: false }), M[color] || M.orange, 0.03, h - 0.24, 0, { p: g, cls: 'silhouette' }); fl.rotation.y = 0.2; fl.userData.wave = seed; return g; }
// angular faceted peaks: a mountain range of jittered cones, snow on the up-facing facets, blue rock streaks on the steep
function range(T, p, { n = 12, cx = 0, cz = -1200, len = 1800, ang = 0, hMin = 120, hMax = 320, seed = 5, tint = '#a8bcd8', snowC = '#f4f8fc' } = {}) {
  LITC = new T.Color('#ffffff'); SHADEC = new T.Color('#a9c2ea'); hMin *= 0.6; hMax *= 0.55;
  const r = K.rng(seed), geos = [], rock = new T.Color(tint), snow = new T.Color(snowC), dx = Math.cos(ang), dz = Math.sin(ang);
  for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * len + (r() - 0.5) * len / n, hh = hMin + r() * (hMax - hMin), rad = hh * (1.1 + r() * 0.8);
    const g = new T.ConeGeometry(rad, hh, 5 + Math.floor(r() * 3), 3).toNonIndexed(); g.translate(0, hh / 2, 0); const P = g.attributes.position;
    for (let q = 0; q < P.count; q++) { const y = P.getY(q), key = Math.round(P.getX(q) * 3) * 7 + Math.round(P.getZ(q) * 3) * 13 + Math.round(y * 3); const j = (hash2(key * 0.37, seed) - 0.5) * rad * 0.35 * (1 - y / hh * 0.8);
      P.setXYZ(q, P.getX(q) + j, y + (y > 1 && y < hh - 1 ? (hash2(key, 3) - 0.5) * hh * 0.18 : 0), P.getZ(q) + (hash2(key, 9) - 0.5) * rad * 0.3 * (1 - y / hh)); }
    g.computeVertexNormals(); const N = g.attributes.normal, col = new Float32Array(P.count * 3);
    for (let q = 0; q < P.count; q += 3) { const nx = (N.getX(q) + N.getX(q + 1) + N.getX(q + 2)) / 3, ny = (N.getY(q) + N.getY(q + 1) + N.getY(q + 2)) / 3, nz = (N.getZ(q) + N.getZ(q + 1) + N.getZ(q + 2)) / 3, ym = (P.getY(q) + P.getY(q + 1) + P.getY(q + 2)) / 3 / hh;
      const sn = ny > 0.36 - 0.25 * ym || ym > 0.8 || hash2(q, seed) > 0.7, lit = sstep(-0.05, 0.25, nx * SUNF[0] + ny * SUNF[1] + nz * SUNF[2]), c = (sn ? snow : rock).clone().multiply(LITC.clone().lerp(SHADEC, 1 - lit));
      for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (q + v) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const sx = 1 + r() * 0.6; g.scale(sx, 1, 0.7 + r() * 0.4); g.rotateY(r() * TAU); g.translate(cx + dx * t + (r() - 0.5) * 120 * dz, -hh * 0.06, cz + dz * t + (r() - 0.5) * 120 * dx); geos.push(g); }
  const mg = mergeG(T, geos), m = new T.Mesh(mg, new T.MeshBasicMaterial({ vertexColors: true, fog: true })); m.castShadow = false; m.receiveShadow = false; bakeInkNormals(mg, 'box'); mg.attributes.inkN.array.fill(0); m.userData.inkClass = 'silhouette'; m.userData.noFit = true; m.userData.keep = true; p.add(m); return m; }
// far ranges are unlit (MeshBasic + fog) with the two-tone light baked per facet: sun from the upper left, flat blue shade
const SUNF = [-0.55, 0.62, 0.56]; let LITC = null, SHADEC = null;
function mergeG(T, list) { const keys = ['position', 'normal', 'color', 'uv']; let n = 0; for (const g of list) n += g.attributes.position.count; const out = new T.BufferGeometry();
  for (const k of keys) { if (!list.every(g => g.attributes[k])) continue; const s = list[0].attributes[k].itemSize, a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(a, s)); } return out; }
// angular ice blocks (pressure ridges, rubble, spoil): faceted, white tops and blue sides by vertex colour
function iceBlocks(T, p, list, { top = '#f4f8fc', side = '#9ccaf0', cast = true, snowTop = 0.55 } = {}) {
  const geos = [], cT = new T.Color(top), cS = new T.Color(side);
  for (const [x, y, z, s, sy, ry, seed] of list) { const g = new T.DodecahedronGeometry(1, 0).toNonIndexed(), P = g.attributes.position;
    for (let q = 0; q < P.count; q++) { const key = Math.round(P.getX(q) * 5) * 3 + Math.round(P.getY(q) * 5) * 7 + Math.round(P.getZ(q) * 5) * 11; P.setXYZ(q, P.getX(q) * (0.8 + hash2(key, seed) * 0.4), P.getY(q) * (0.8 + hash2(key, seed + 1) * 0.4), P.getZ(q) * (0.8 + hash2(key, seed + 2) * 0.4)); }
    g.scale(s, s * sy, s * (0.6 + hash2(seed, 1) * 0.6)); g.rotateY(ry); g.rotateZ((hash2(seed, 5) - 0.5) * 0.5); g.translate(x, y, z); g.computeVertexNormals();
    const N = g.attributes.normal, col = new Float32Array(P.count * 3); for (let q = 0; q < P.count; q += 3) { const ny = (N.getY(q) + N.getY(q + 1) + N.getY(q + 2)) / 3, c = ny > snowTop ? cT : cS.clone().lerp(cT, clamp(ny + 0.4) * 0.4); for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (q + v) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const uv = new Float32Array(P.count * 2); for (let q = 0; q < P.count; q++) { uv[q * 2] = (P.getX(q) + P.getZ(q)) / 9; uv[q * 2 + 1] = P.getY(q) / 9; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); geos.push(g); }
  if (!geos.length) return null; const mg = mergeG(T, geos); bakeInkNormals(mg, 'box'); const m = new T.Mesh(mg, cache(T, 'blockM', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, map: iceTex(T).map, normalMap: iceTex(T).normalMap, normalScale: new T.Vector2(0.4, 0.4) })));
  m.castShadow = cast; m.receiveShadow = true; m.userData.keep = true; p.add(m); return m; }
// soft snow drift mound (half ellipsoid with a wind tail), for banking huts and crates
function drift(T, k, p, x, z, rx, ry, rz, rot = 0, tail = 0.5) { const M = mats(T), g = new T.SphereGeometry(1, 28, 12, 0, TAU, 0, Math.PI / 2), P = g.attributes.position;
  for (let q = 0; q < P.count; q++) { const px = P.getX(q), pz = P.getZ(q), y = P.getY(q); P.setXYZ(q, px * (px < 0 ? 1 + tail : 1), Math.pow(y, 0.8) * (1 - 0.15 * Math.max(0, -px)), pz); }
  g.computeVertexNormals(); const m = k.mesh(g, M.snow, x, -0.02, z, { p, ink: 'none', cls: 'silhouette', s: [rx, ry, rz], uv: 6 }); m.rotation.y = rot; return m; }
// a straight thin line (guy wire, stay, antenna) between two points
function line(T, k, p, a, b, r, mat) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), m = k.mesh(new T.CylinderGeometry(r, r, L, 5, 1, true), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, { p, ink: 'none', cls: 'silhouette', cast: false });
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; }
// waving US flag (48 stars) on a pole; returns { root, update(t) }
function usFlag(T, k, p, x, z, { h = 7, w = 2.2, seed = 1 } = {}) { const M = mats(T), g = k.group(x, 0, z, 0, p);
  k.cyl(0.05, 0.07, h, M.white, 0, h / 2, 0, { p: g, seg: 10 }); k.sph(0.1, M.gold, 0, h + 0.08, 0, { p: g });
  const fh = w * 0.527, geo = new T.PlaneGeometry(w, fh, 20, 10); geo.translate(w / 2, -fh / 2, 0); const base = Float32Array.from(geo.attributes.position.array);
  const fm = new T.Mesh(geo, M.flag); fm.userData.keep = true; fm.position.set(0.06, h - 0.1, 0); fm.castShadow = true; fm.userData.inkClass = 'silhouette'; g.add(fm);
  const update = (t) => { const P = geo.attributes.position, a = P.array; for (let i = 0; i < P.count; i++) { const x0 = base[i * 3], y0 = base[i * 3 + 1], u = x0 / w, ph = t * 6 - u * 7 + seed, amp = (0.04 + 0.12 * u) * w;
    a[i * 3 + 2] = Math.sin(ph) * amp + Math.sin(ph * 1.8 - y0 * 2) * amp * 0.25; a[i * 3 + 1] = y0 + Math.sin(ph * 0.5) * 0.02 * w; a[i * 3] = x0 * (1 - 0.04 * u); } P.needsUpdate = true; geo.computeVertexNormals(); };
  update(0); return { root: g, update }; }

// ================================================================ 1. ICE FIELD =====================================
export function iceField(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'iceField'; const k = makeKit(T, root), r = K.rng(o.seed ?? 7), V = (x, y, z) => new T.Vector3(x, y, z), gauge = o.gauge ?? 4.6;
  let ruts = []; if (o.ruts === true) ruts = [{ a: [-70, 3], b: [-14, 0.4] }, { a: [-14, 0.4], b: [8.6, 0] }]; else if (Array.isArray(o.ruts)) ruts = o.ruts;
  const ground = snowGround(T, k, { seed: o.seed ?? 3, ruts, gauge, flat: [[0, 0, 11]] });
  const upd = [];
  // trail: bamboo markers every 30 m along a line, a few depot flags
  const markers = []; if (o.markers !== false) { for (let i = -4; i <= 6; i++) { const x = i * 28 + (r() - 0.5) * 4, z = -26 - i * 3 + (r() - 0.5) * 3; if (Math.abs(x) < 14 && Math.abs(z) < 10) continue; markers.push(marker(T, k, root, x, z, i % 3 ? 'orange' : 'red', 2.6 + r() * 0.5, i + 9).position.clone()); }
    for (const [x, z, c] of [[22, 16, 'black'], [-34, 24, 'orange'], [46, -6, 'red'], [-18, -14, 'black']]) markers.push(marker(T, k, root, x, z, c, 2.4, x).position.clone());
    // a depot: a few crates and drums with a flag
    { const g = k.group(38, 0, -42, 0.4); for (let i = 0; i < 4; i++) k.box(1.1, 0.7, 0.8, M.crate, (i % 2) * 1.2 - 0.6, 0.35 + Math.floor(i / 2) * 0.72, 0, { p: g, r: 0.03, uv: 1 }); for (let i = 0; i < 3; i++) drum(T, k, g, 2.2 + i * 0.7, 0, 0.6 - (i % 2) * 0.4, i % 2 ? M.red : M.olive);
      drift(T, k, g, -0.4, -0.6, 2.4, 0.7, 1.6, 0.2, 0.8); marker(T, k, g, 1.6, -1.2, 'red', 3.2, 4); } }
  // pressure ridges: lines of angular blocks 70-260 m out, half buried
  { const list = []; for (let l = 0; l < 5; l++) { const a = r() * TAU, d = 80 + r() * 180, len = 40 + r() * 70, ang = r() * TAU; for (let i = 0; i < 14; i++) { const t = (i / 13 - 0.5) * len, s = 1.4 + r() * 2.6;
      list.push([Math.cos(a) * d + Math.cos(ang) * t + (r() - 0.5) * 4, s * 0.15, Math.sin(a) * d + Math.sin(ang) * t + (r() - 0.5) * 4, s, 0.6 + r() * 0.5, r() * TAU, l * 30 + i]); } }
    for (let i = 0; i < 18; i++) { const a = r() * TAU, d = 30 + r() * 50; if (Math.abs(Math.sin(a) * d) < 12 && Math.cos(a) < 0) continue; list.push([Math.cos(a) * d, 0, Math.sin(a) * d, 0.4 + r() * 0.7, 0.5, r() * TAU, 300 + i]); }
    iceBlocks(T, root, list); }
  // low ice rises and the far mountains (three layers, hazier with distance)
  if (o.mountains !== false) { range(T, root, { n: 9, cx: 300, cz: -900, len: 1300, ang: 0.15, hMin: 60, hMax: 160, seed: 11, tint: '#8eaad2' });
    range(T, root, { n: 12, cx: -200, cz: -1500, len: 2400, ang: -0.1, hMin: 180, hMax: 380, seed: 13, tint: '#9db6dc' });
    range(T, root, { n: 8, cx: -1100, cz: 400, len: 1400, ang: 1.4, hMin: 100, hMax: 260, seed: 17, tint: '#94b0d8' });
    range(T, root, { n: 8, cx: 1200, cz: 600, len: 1500, ang: 1.7, hMin: 80, hMax: 200, seed: 19, tint: '#9ab4da' });
    range(T, root, { n: 7, cx: 300, cz: 1500, len: 1600, ang: 0.05, hMin: 90, hMax: 220, seed: 23, tint: '#a4bce0' }); }
  mergeStatic(T, root);
  root.userData = { kind: 'iceField', ground, fog: FOG, skipTone: [], update: (t) => { for (const f of upd) f(t); },
    marks: { vehicle: V(0, 0, 0), behind: V(-40, 0, 1.6), markers, depot: V(38, 0, -42) },
    cams: { wide: { p: V(-22, 4.2, 30), l: V(0, 2.2, 0) }, low: { p: V(7, 0.7, 15), l: V(0, 1.8, 0) }, horizon: { p: V(4, 2.4, 14), l: V(-30, 16, -400) },
      aerial: { p: V(36, 42, 62), l: V(-4, 0, -4) }, ruts: { p: V(-52, 2.6, 4.2), l: V(-6, 1.2, 0.4) } } };
  return root;
}
function drum(T, k, p, x, y, z, mat, side = false) { const M = mats(T), g = k.group(x, y, z, 0, p); if (side) { g.rotation.z = Math.PI / 2; g.position.y += 0.29; }
  k.cyl(0.29, 0.29, 0.88, mat, 0, 0.44, 0, { p: g, seg: 18 }); for (const y2 of [0.02, 0.3, 0.58, 0.86]) k.cyl(0.302, 0.302, 0.035, M.iron, 0, y2, 0, { p: g, seg: 18 }); k.cyl(0.04, 0.04, 0.03, M.iron, 0.15, 0.89, 0, { p: g, seg: 8 }); return g; }

// ================================================================ 2. SHELF EDGE ====================================
// timber ramp: two plank tracks (one under each wheel line) on heavy stringers, cross-braced, a crib of timbers under it
export function timberRamp(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'timberRamp'; const k = makeKit(T, root), rise = o.rise ?? 2.25, run = o.run ?? 13.6, width = o.width ?? 7, gauge = o.gauge ?? 4.6, lane = o.lane ?? 2.1;
  const slope = Math.atan2(rise, run), L = Math.hypot(rise, run), tilt = k.group(0, 0, 0, 0); tilt.rotation.x = -slope;   // local +z up the slope
  const pw = 0.34, n = Math.floor(L / (pw + 0.04)), planks = [], r = K.rng(5);
  for (const s of [-1, 1]) { for (const dx of [-lane / 2 + 0.15, 0, lane / 2 - 0.15]) k.box(0.26, 0.34, L, M.timber, s * gauge / 2 + dx, -0.2, L / 2, { p: tilt, r: 0.03, uv: [2, 0.5] });
    for (let i = 0; i < n; i++) { const z = 0.2 + i * (pw + 0.04), w = lane + (r() - 0.5) * 0.12, g = k.group(s * gauge / 2 + (r() - 0.5) * 0.05, 0.02, z, (r() - 0.5) * 0.02, tilt);
      const a = k.box(w / 2, 0.09, pw, M.plank, -w / 4, 0, 0, { p: g, r: 0.015, uv: 1.2 }), b = k.box(w / 2, 0.09, pw, M.plank, w / 4, 0, 0, { p: g, r: 0.015, uv: 1.2 });
      for (const nx of [-w / 2 + 0.12, w / 2 - 0.12]) k.cyl(0.018, 0.018, 0.012, M.iron, nx, 0.05, 0, { p: g, seg: 6 }); planks.push({ g, a, b, s, i, w, z }); } }
  for (let z = 1.5; z < L; z += 3.2) { k.box(gauge + lane + 0.4, 0.22, 0.24, M.timber, 0, -0.42, z, { p: tilt, r: 0.03, uv: [2, 0.5] }); }
  for (const s of [-1, 1]) k.box(0.2, 0.32, L, M.timber, s * (gauge / 2 + lane / 2 + 0.12), 0.08, L / 2, { p: tilt, r: 0.03, uv: [2, 0.5] });   // wheel guards
  // trestle under the middle: posts down to the sea/ice line and a crib of stacked timbers at the foot
  for (const f of [0.35, 0.62]) { const zz = f * run, yy = f * rise - 0.5; for (const s of [-1, 1]) k.box(0.3, Math.max(0.3, yy + 1.6), 0.3, M.timber, s * gauge / 2, yy / 2 - 0.8, zz, { p: root, r: 0.03, uv: [0.5, 2] }); k.box(gauge + 0.6, 0.26, 0.3, M.timber, 0, yy - 0.05, zz, { p: root, r: 0.03 }); }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box(i % 2 ? 0.3 : 2.4, 0.26, i % 2 ? 2.4 : 0.3, M.timber, s * gauge / 2, 0.13 + i * 0.26 - 0.36, 1.2, { p: root, r: 0.03 });
  // breaking plank
  const bi = o.breakAt?.i ?? Math.floor(n * 0.45), bs = o.breakAt?.side ?? 1, B = planks.find(q => q.i === bi && q.s === bs);
  const splG = new T.Group(); B.g.add(splG); const spl = []; for (let i = 0; i < 10; i++) { const m = k.box(0.03 + r() * 0.04, 0.025, 0.12 + r() * 0.2, M.plank, 0, 0, 0, { p: splG, r: 0, cast: false }); m.visible = false; spl.push({ m, v: [(r() - 0.5) * 2.4, 1.5 + r() * 2.5, (r() - 0.5) * 1.6], spin: [(r() - 0.5) * 14, (r() - 0.5) * 14, (r() - 0.5) * 14] }); }
  const jag = []; for (const half of [B.a, B.b]) { const sgn = half === B.a ? 1 : -1; for (let j = 0; j < 4; j++) { const m = k.box(0.12 + r() * 0.12, 0.07, 0.05 + r() * 0.05, M.plank, 0, 0, 0, { p: half, r: 0 }); m.position.set(sgn * (B.w / 4 + 0.03), 0, (j / 3 - 0.5) * pw * 0.8); m.rotation.y = (r() - 0.5) * 0.6; m.visible = false; jag.push(m); } }
  const breakPlank = (kk) => { kk = clamp(kk); const crack = sstep(0, 0.15, kk), fold = sstep(0.1, 0.7, kk); B.a.position.x = -B.w / 4 - crack * 0.02; B.b.position.x = B.w / 4 + crack * 0.02;
    // halves hinge at their outer ends and fold down into a V
    B.a.rotation.z = -(crack * 0.06 + fold * 0.75); B.b.rotation.z = crack * 0.06 + fold * 0.75; B.a.position.y = -Math.sin(B.a.rotation.z * -1) * B.w / 4; B.b.position.y = B.a.position.y;
    jag.forEach(m => { m.visible = kk > 0.05; });
    spl.forEach((s, i) => { const tt = clamp((kk - 0.08) / 0.6) * 1.1; s.m.visible = kk > 0.08 && tt < 1.05; s.m.position.set(s.v[0] * tt, s.v[1] * tt - 4.9 * tt * tt, s.v[2] * tt); s.m.rotation.set(s.spin[0] * tt, s.spin[1] * tt, s.spin[2] * tt); }); };
  B.g.userData.keep = true; breakPlank(0); mergeStatic(T, root);   // planks are under groups: kept as separate meshes only where needed
  const top = new T.Vector3(0, rise, run), bp = new T.Vector3(B.s * gauge / 2, 0.1, B.z); tilt.updateMatrix(); bp.applyMatrix4(tilt.matrix);
  root.userData = { kind: 'timberRamp', top, foot: new T.Vector3(0, 0, 0), slope, length: L, breakPos: bp, breakPlank, planks: planks.length };
  return root;
}
// keep the moving parts of the ramp out of mergeStatic: mark them before merging
function keepRamp(R) { return R; }

// a 1930s wooden motor ship (black planked hull, red boot, white deckhouse, buff funnel, two masts with derricks).
// Origin at the waterline centre, bow toward +x, deck about 4 m above the water. userData.deckY(x), beam, length.
function motorShip(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'motorShip'; const k = makeKit(T, root), Ls = o.length ?? 60, B = o.beam ?? 11.5, draft = 4, deck0 = o.deck ?? 4, r = K.rng(o.seed ?? 3);
  const hb = (u) => B / 2 * (u < 0.14 ? 0.62 + 0.38 * Math.sin(u / 0.14 * Math.PI / 2) : u > 0.6 ? Math.pow(Math.cos((u - 0.6) / 0.4 * Math.PI / 2), 0.75) : 1);
  const dY = (u) => deck0 + 1.4 * Math.pow(sstep(0.55, 1, u), 1.5) + 0.5 * sstep(0.25, 0, u);
  const xOf = (u, v) => -Ls / 2 + u * Ls + sstep(0.82, 1, u) * (1 - v) * 3.2 - sstep(0.12, 0, u) * (1 - v) * 1.6;
  const nu = 56, nv = 12, pos = [], uv = [], idx = [], col = [], red = new T.Color('#b8322a'), blk = new T.Color('#ffffff'), wht = new T.Color('#ffffff');
  for (let i = 0; i <= nu; i++) { const u = i / nu; for (let j = 0; j <= 2 * nv; j++) { const s = j / nv - 1, v = Math.abs(s), y = dY(u) + 0.9 - v * (dY(u) + 0.9 + draft), z = Math.sign(s || 1) * hb(u) * (1 - Math.pow(v, 2.6) * 0.86) * (1 + 0.03 * (1 - v)), x = xOf(u, v);
      pos.push(x, y, z); uv.push(x / 4, y / 4); const c = y < 0.35 ? red : blk; col.push(c.r, c.g, c.b); } }
  const row = 2 * nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < 2 * nv; j++) { const a = i * row + j, b = a + 1, c = a + row, d = c + 1; idx.push(a, b, c, b, d, c); }
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); hg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); hg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); hg.setIndex(idx); hg.computeVertexNormals();
  const hullM = M.hull.clone(); hullM.vertexColors = true; k.mesh(hg, hullM, 0, 0, 0, { ink: 'none', cls: 'world', keep: true });
  // transom
  { const sp = new T.Shape(); for (let j = 0; j <= 2 * nv; j++) { const q = j * 3; sp.lineTo(pos[q + 2], pos[q + 1]); } const g = new T.ShapeGeometry(sp); g.rotateY(-Math.PI / 2); k.mesh(g, M.hull, xOf(0, 0.5) + 0.02, 0, 0, { ink: 'none' }); }
  // deck surface as a strip following the sheer
  { const dp = [], du = [], di = []; for (let i = 0; i <= nu; i++) { const u = i / nu, x = xOf(u, 0.08), y = dY(u) + 0.02, w = hb(u) * 0.97; dp.push(x, y, -w, x, y, w); du.push(x / 5, -w / 5, x / 5, w / 5); if (i < nu) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(du, 2)); g.setIndex(di); g.computeVertexNormals(); k.mesh(g, M.deck, 0, 0, 0, { ink: 'none', cls: 'silhouette' }); }
  // white sheer strake and rail cap
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= nu; i++) { const u = i / nu; pts.push([xOf(u, 0), dY(u) + 0.92, s * hb(u) * 1.03]); } k.tube(pts, 0.09, M.white, { segs: 80, radial: 6, ink: 'none' });
    const p2 = []; for (let i = 0; i <= nu; i++) { const u = i / nu; p2.push([xOf(u, 0.12), dY(u) - 0.3, s * hb(u) * 1.035]); } k.tube(p2, 0.12, M.white, { segs: 80, radial: 6, ink: 'none' }); }
  const at = (u) => new T.Vector3(xOf(u, 0.1), dY(u), 0);
  // deckhouse, bridge, funnel
  { const x0 = xOf(0.4, 0), x1 = xOf(0.6, 0), cx = (x0 + x1) / 2, dl = x1 - x0, y = dY(0.5); k.box(dl, 2.6, B * 0.62, M.white, cx, y + 1.3, 0, { r: 0.06, uv: 2 });
    for (let x = x0 + 1; x < x1 - 0.8; x += 1.6) for (const s of [-1, 1]) { k.cyl(0.26, 0.26, 0.08, M.iron, x, y + 1.6, s * B * 0.31, { rot: [Math.PI / 2, 0, 0], seg: 14 }); k.cyl(0.2, 0.2, 0.1, M.glass, x, y + 1.6, s * B * 0.312, { rot: [Math.PI / 2, 0, 0], seg: 14 }); }
    k.box(dl * 0.45, 2.2, B * 0.7, M.white, cx + dl * 0.22, y + 3.7, 0, { r: 0.06 }); k.box(dl * 0.47, 0.14, B * 0.74, M.cream, cx + dl * 0.22, y + 4.85, 0, { r: 0.03 });
    for (let zz = -B * 0.3; zz <= B * 0.3; zz += 0.9) k.box(0.08, 0.7, 0.6, M.glass, cx + dl * 0.445, y + 4.0, zz, { r: 0.01 });
    k.cyl(1.0, 1.1, 4.2, M.buff, cx - dl * 0.12, y + 4.6, 0, { seg: 20 }); k.cyl(1.02, 1.02, 0.9, M.dark, cx - dl * 0.12, y + 6.4, 0, { seg: 20 }); k.cyl(1.04, 1.04, 0.3, M.red, cx - dl * 0.12, y + 5.6, 0, { seg: 20 });
    for (const s of [-1, 1]) { const g = k.group(cx - dl * 0.3, y + 2.75, s * B * 0.22); k.box(4.2, 0.7, 1.3, M.white, 0, 0.2, 0, { p: g, r: 0.3 }); k.box(4.0, 0.12, 1.2, M.red, 0, 0.6, 0, { p: g, r: 0.03 }); }
    for (const [u, s] of [[0.375, 1], [0.375, -1], [0.64, 1]]) { const p = at(u); k.cyl(0.2, 0.2, 1.6, M.white, p.x, p.y + 0.8, s * B * 0.3, { seg: 12 }); const cw = k.sph(0.36, M.white, p.x + 0.1, p.y + 1.7, s * B * 0.3, { s: [1, 1, 0.8] }); void cw; k.cyl(0.26, 0.26, 0.05, M.red, p.x + 0.3, p.y + 1.7, s * B * 0.3, { rot: [0, 0, Math.PI / 2], seg: 12 }); } }
  // hatches (tarp covered) forward, masts with derricks, stays
  for (const u of [0.7, 0.82]) { const p = at(u); k.box(4.2, 0.8, 4.4, M.tarp, p.x, p.y + 0.4, 0, { r: 0.08, uv: 1.5 }); k.box(4.4, 0.12, 4.6, M.timber, p.x, p.y + 0.06, 0, { r: 0.02 }); }
  const mast = (u, h) => { const p = at(u); k.cyl(0.18, 0.26, h, M.cream, p.x, p.y + h / 2, 0, { seg: 12 }); k.box(0.5, 0.2, 2.4, M.cream, p.x, p.y + h * 0.62, 0, { r: 0.04 }); k.cyl(0.32, 0.32, 0.3, M.dark, p.x, p.y + h + 0.1, 0, { seg: 10 });
    const dr = k.cyl(0.1, 0.14, h * 0.6, M.cream, p.x - (u > 0.5 ? -1 : 1) * h * 0.22, p.y + 1.2 + h * 0.21, 0, { seg: 8 }); dr.rotation.z = (u > 0.5 ? -1 : 1) * 0.85; return new T.Vector3(p.x, p.y + h, 0); };
  const f = mast(0.76, 17), a = mast(0.345, 15), bow = new T.Vector3(xOf(1, 0) , dY(1) + 0.9, 0), stern = new T.Vector3(xOf(0, 0), dY(0) + 0.9, 0);
  line(T, k, root, f.toArray(), bow.toArray(), 0.03, M.rope); line(T, k, root, a.toArray(), stern.toArray(), 0.03, M.rope); line(T, k, root, a.toArray(), f.toArray(), 0.03, M.rope);
  for (const m of [f, a]) for (const s of [-1, 1]) for (const dx of [-1.2, 0, 1.2]) line(T, k, root, [m.x, m.y - 0.6, 0], [m.x + dx, dY(0.5) + 0.9, s * B / 2 * 0.98], 0.022, M.rope);
  // bow anchor and hawse
  for (const s of [-1, 1]) { const p = at(0.94); k.cyl(0.28, 0.28, 0.12, M.iron, p.x, p.y - 1.2, s * hb(0.94) * 1.01, { rot: [Math.PI / 2, 0, 0], seg: 12 }); }
  mergeStatic(T, root);
  root.userData = { deckY: (x) => dY(clamp((x + Ls / 2) / Ls)), beam: B, length: Ls, hb: (x) => hb(clamp((x + Ls / 2) / Ls)) };
  return root;
}
// a cliff wall along a polyline `pts` ([x, z], ice on the LEFT walking along it), top height fn top(x, z), sea at seaY.
// Faceted columns with strata (u = arclength, v = height), a wave-cut notch at the waterline and a rounded snow cornice.
function cliffWall(T, k, p, pts, top, seaY, { seed = 3, back = 7, step = 3.2 } = {}) {
  const M = mats(T), r = K.rng(seed), P = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) P.push([lerp(ax, bx, j / n), lerp(az, bz, j / n)]); } P.push(pts.at(-1));
  const cols = P.map(([x, z], i) => { const [px, pz] = P[Math.max(0, i - 1)], [nx, nz] = P[Math.min(P.length - 1, i + 1)], tx = nx - px, tz = nz - pz, l = Math.hypot(tx, tz) || 1; return { x, z, nx: -tz / l, nz: tx / l, j: (r() - 0.5) * 1.6, t: top(x, z) }; });
  // levels: fraction of the face height + inward offset; per column jitter makes the facets
  const lev = [[-8, 0, 0.4], [0, 0.2, 0], [0.04, 1.4, 0], [0.1, 1.2, 0], [0.16, 0.1, 1], [0.38, 0.6, 1], [0.62, -0.2, 1], [0.86, 0.4, 1], [0.97, -0.1, 0.3], [1.0, -0.5, 0], [1.0, 0.6, 0]];
  const pos = [], uv = [], col = [], cB = new T.Color('#7fb4e6'), cW = new T.Color('#ffffff'), cN = new T.Color('#5d9ad8'); let arc = 0;
  for (let i = 0; i < cols.length - 1; i++) { const A = cols[i], Bc = cols[i + 1], da = Math.hypot(Bc.x - A.x, Bc.z - A.z);
    const vtx = (c, li, a) => { const [f, inw, jit] = lev[li], H = c.t - seaY, y = f < 0 ? seaY + f : seaY + f * H, d = inw * (H > 6 ? 1 : 0.4) + jit * c.j * (H > 6 ? 1 : 0.3) + (li === 9 ? 0 : 0) + (li >= 9 ? (li === 10 ? back : 0) : 0);
      const yy = li === 10 ? c.t : y; return [c.x + c.nx * d, yy, c.z + c.nz * d, a, yy, li]; };
    for (let li = 0; li < lev.length - 1; li++) { const q = [vtx(A, li, arc), vtx(Bc, li, arc + da), vtx(Bc, li + 1, arc + da), vtx(A, li + 1, arc)];
      for (const ix of [0, 2, 1, 0, 3, 2]) { const v = q[ix]; pos.push(v[0], v[1], v[2]); uv.push(v[3] / 9, (v[4] - seaY) / 14); const lvl = v[5], c = lvl >= 9 ? cW : lvl <= 3 ? cN.clone().lerp(cB, lvl / 3) : cB.clone().lerp(cW, clamp((v[4] - seaY) / Math.max(1, A.t - seaY)) * 0.85 + 0.15); col.push(c.r, c.g, c.b); } }
    arc += da; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = k.mesh(g, M.ice, 0, 0, 0, { p, ink: 'box', cls: 'world' }); m.userData.keep = true;
  // cornice: a rounded snow lip along the top edge
  const cp = cols.filter((c, i) => i % 2 === 0 && c.t - seaY > 12).map(c => [c.x + c.nx * -0.4, c.t + 0.05, c.z + c.nz * -0.4]); if (cp.length > 2) k.tube(cp, 0.55, M.snow, { p, segs: cp.length * 3, radial: 7, ink: 'none', cls: 'silhouette' });
  // fallen blocks at the foot
  const bl = []; for (let i = 0; i < cols.length; i += 2) { const c = cols[i]; if (c.t - seaY < 5 || r() < 0.4) continue; const s = 0.8 + r() * 2.4; bl.push([c.x - c.nx * (1 + r() * 4), seaY + s * 0.2, c.z - c.nz * (1 + r() * 4), s, 0.5 + r() * 0.4, r() * TAU, i + seed * 100]); } iceBlocks(T, p, bl);
  return m; }
// a floating floe: angular slab with a snow top and blue sides
function floe(T, k, p, x, z, size, seaY, seed) { const M = mats(T), r = K.rng(seed), sp = new T.Shape(), n = 7 + Math.floor(r() * 5);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = size * (0.6 + r() * 0.45); i ? sp.lineTo(Math.cos(a) * rr * 1.3, Math.sin(a) * rr) : sp.moveTo(Math.cos(a) * rr * 1.3, Math.sin(a) * rr); } sp.closePath();
  const th = 0.5 + size * 0.06, g = new T.ExtrudeGeometry(sp, { depth: th, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.18, bevelSegments: 1 }); g.rotateX(-Math.PI / 2);
  const m = k.mesh(g, [M.snow, M.iceP], x, seaY - th * 0.55, z, { p, uv: 6, ink: 'box', cls: 'world' }); m.rotation.y = r() * TAU; m.userData.keep = true; m.userData.bob = { y0: seaY - th * 0.55, ph: r() * TAU, a: 0.06 / Math.sqrt(size) }; return m; }

export function shelfEdge(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'shelfEdge'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), seaY = o.seaY ?? -1.8, hiTop = o.cliff ?? 22, r = K.rng(o.seed ?? 9);
  const front = (x) => 0.8 * Math.sin(x * 0.11) + 1.2 * Math.sin(x * 0.031 + 1);   // the ice front z
  const topAt = (x) => hiTop * sstep(55, 120, Math.abs(x)) * (x < 0 ? 1 : 0.85);
  // ice shelf surface (z < front): the low dock area rises to the high barrier at both sides, a long snow valley inland
  const zs = axis(60, 0.5, 2400).filter(z => z <= -2.6);
  const xs = axis(60, 0.5, 2400);
  const ground = snowGround(T, k, { seed: 5, xs, zs, half: 60, sast: 0.7, hf: (x, z) => lerp(topAt(x), hiTop, sstep(-150, -600, z)), flat: [[0, -12, 16]],
    ruts: o.ruts ? [{ a: [0, -10], b: [0, -60] }] : [] });
  // the low ice foot at the dock and the high barrier to both sides
  const fpts = []; for (let x = -620; x <= 620; x += 8) fpts.push([x, front(x)]);
  cliffWall(T, k, root, fpts.slice().reverse(), (x) => topAt(x), seaY, { seed: 3, back: 9 });
  // far side of the bay: a long high barrier across the water (ice beyond it)
  { const pts = []; for (let x = -900; x <= 900; x += 14) pts.push([x, 330 + 40 * Math.sin(x * 0.004) + 14 * Math.sin(x * 0.02)]); cliffWall(T, k, root, pts, () => 28, seaY, { seed: 7, back: 14, step: 7 });
    const g = new T.PlaneGeometry(2400, 1400, 8, 8).rotateX(-Math.PI / 2); k.mesh(g, M.snow, 0, 27.9, 1080, { ink: 'none', cls: 'silhouette', cast: false, uv: 9 }); }
  // the sea (dark blue, its own) and floes
  const sea = K.makeSea(T, { size: 5000, color: '#1f64a8', deep: '#143c7c', crestC: '#dfeeff' }); sea.position.y = seaY; root.add(sea); sea.userData.inkClass = 'occluder'; sea.userData.keep = true;
  const floes = []; for (let i = 0; i < 40; i++) { const a = r(), x = (r() - 0.5) * 600, z = 18 + Math.pow(r(), 1.3) * 300; if (Math.abs(x + 2) < 40 && z < 26) continue; floes.push(floe(T, k, root, x, z, 1.5 + r() * (z > 80 ? 14 : 5), seaY, i + 11)); void a; }
  for (let i = 0; i < 26; i++) floes.push(floe(T, k, root, (r() - 0.5) * 120, 15 + r() * 40, 0.5 + r() * 1.2, seaY, 200 + i));
  // ship moored along the ice foot, deck 4 m above the water
  const ship = motorShip(T, { deck: 4 }); const shipZ = 2.4 + ship.userData.beam / 2; ship.position.set(o.shipX ?? 16, seaY, shipZ); ship.userData.keep = true; root.add(ship);
  const deckY = seaY + ship.userData.deckY(-(o.shipX ?? 16));
  // the ramp from the ship's side down onto the ice (foot at z = -10.6)
  const run = 13.6, rampTop = V(0, deckY + 0.95, 2.6), foot = V(0, 0, rampTop.z - run), ramp = timberRamp(T, { rise: rampTop.y, run, width: 7 }); ramp.position.copy(foot); ramp.userData.keep = true; root.add(ramp);
  // dock clutter: crates, drums, a sledge, mooring lines to deadmen, marker flags
  { for (const [x, z, s] of [[-9, -6, 1], [-10.5, -7.2, 0.8], [-9.6, -8.6, 1.1], [8.5, -9, 1], [9.8, -7.6, 0.9]]) k.box(1.2 * s, 0.8 * s, 0.9 * s, M.crate, x, 0.4 * s, z, { r: 0.03, uv: 1 }); for (let i = 0; i < 5; i++) drum(T, k, root, 11 + (i % 3) * 0.7, 0, -11 - Math.floor(i / 3) * 0.7, [M.red, M.olive, M.blue][i % 3]);
    drum(T, k, root, 12.8, 0, -9.2, M.red, true);
    for (const x of [-26, 34]) { line(T, k, root, [x * 0.8 + 12, deckY + 0.9, 2.6], [x, 0.2, -6], 0.04, M.rope); k.box(1.4, 0.5, 0.5, M.timber, x, 0.2, -6, { r: 0.03 }); }
    marker(T, k, root, -6, -14, 'red', 2.8, 2); marker(T, k, root, 7, -16, 'orange', 2.6, 3); marker(T, k, root, -2, -26, 'orange', 2.6, 4); }
  mergeStatic(T, root);
  const upd = (t) => { sea.userData.U.uT.value = t; for (const f of floes) { const b = f.userData.bob; f.position.y = b.y0 + Math.sin(t * 0.9 + b.ph) * b.a; f.rotation.z = Math.sin(t * 0.7 + b.ph) * b.a * 0.2; }
    ship.position.y = seaY + Math.sin(t * 0.6) * 0.04; ship.rotation.x = Math.sin(t * 0.5 + 1) * 0.004; };
  const cliffP = V(-140, hiTop * 0.5, front(-140));
  root.userData = { kind: 'shelfEdge', seaY, sea, ship, ramp, ground, fog: FOG, skipTone: [sea], update: upd,
    marks: { rampFoot: foot.clone(), rampTop: rampTop.clone(), deckBus: V(0, deckY, shipZ + 1.2), iceBus: V(0, 0, -22), ship: ship.position.clone(), cliff: cliffP },
    cams: { wide: { p: V(-30, 7.5, -38), l: V(4, 2.5, 2) }, ramp: { p: V(-13, 1.7, -6.5), l: V(0, 1.5, -2.5) }, deck: { p: V(1.5, deckY + 5.5, shipZ + 8), l: V(0, 0.5, -10) },
      sea: { p: V(70, seaY + 3.2, 78), l: V(-6, 4, 0) }, cliff: { p: V(-70, seaY + 3, 52), l: V(-150, 9, 0) }, aerial: { p: V(-60, 48, -70), l: V(4, 0, 0) } } };
  upd(0); return root;
}

// ================================================================ 3. CAMP ==========================================
export function camp(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'camp'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 21), upd = [];
  const path = [{ a: [-26, 4], b: [26, 4] }, { a: [-3, 4], b: [-3, -24] }, { a: [12, 4], b: [14, 20] }, { a: [-18, 4], b: [-24, -16] }];
  const ground = snowGround(T, k, { seed: 9, sast: 0.45, paths: path.map(p => ({ ...p, w: 1.4, d: 0.55 })), flat: [[0, 0, 30]] });
  // half-buried prefab huts: panel walls sunk in the snow, tar-paper roofs with snow on them, drifts banked up the sides
  const huts = [], smoke = [];
  const hut = (x, z, ry, w = 9, d = 5.4) => { const g = k.group(x, 0, z, ry), sink = 1.2, wh = 2.7;
    k.box(w, wh, d, M.hutWall, 0, wh / 2 - sink, 0, { p: g, r: 0.04, uv: 2 }); for (let px = -w / 2 + 1.2; px < w / 2; px += 1.2) k.box(0.1, wh, 0.08, M.dark, px, wh / 2 - sink, d / 2 + 0.02, { p: g, r: 0.01 });
    const pr = new T.Shape(); pr.moveTo(-d / 2 - 0.35, 0); pr.lineTo(d / 2 + 0.35, 0); pr.lineTo(0, 1.1); pr.closePath(); const roof = k.ext(pr, w + 0.5, M.tar, 0, wh - sink, 0, { p: g, bevel: 0.05 }); roof.rotation.y = Math.PI / 2;
    // snow lying on the roof
    const sn = new T.Shape(); sn.moveTo(-d / 2 - 0.3, 0.05); sn.quadraticCurveTo(-d / 4, 0.75, 0.15, 1.22); sn.lineTo(-0.4, 1.05); sn.quadraticCurveTo(-d / 4, 0.5, -d / 2 - 0.15, 0.0); sn.closePath(); const sr = k.ext(sn, w + 0.3, M.snow, 0, wh - sink + 0.05, 0, { p: g, bevel: 0.08, ink: 'box' }); sr.rotation.y = Math.PI / 2;
    // door with steps down from a snow cut, small windows just above the snow
    k.box(1.0, 1.9, 0.12, M.timber, w / 2 - 1.6, 0.95 - sink + 0.1, d / 2 + 0.06, { p: g, r: 0.02 }); k.box(1.6, 0.06, 2.4, M.timber, w / 2 - 1.6, -sink + 0.2, d / 2 + 1.2, { p: g, r: 0.02 });
    for (const px of [-w / 4, 0.2]) { k.box(0.8, 0.55, 0.08, M.white, px, wh - sink - 0.55, d / 2 + 0.05, { p: g, r: 0.02 }); k.box(0.66, 0.42, 0.06, M.glass, px, wh - sink - 0.55, d / 2 + 0.08, { p: g, r: 0.01 }); }
    // stovepipe with a rain cap and guy wires
    const sx = -w / 4, sy = wh - sink + 0.6; k.cyl(0.11, 0.11, 2.0, M.iron, sx, sy + 1.0, -d / 6, { p: g, seg: 12 }); k.cyl(0.24, 0.02, 0.22, M.iron, sx, sy + 2.15, -d / 6, { p: g, seg: 12 }); k.cyl(0.13, 0.13, 0.1, M.dark, sx, sy + 1.95, -d / 6, { p: g, seg: 12 });
    const wp = g.localToWorld(V(sx, sy + 2.3, -d / 6)); smoke.push(V(sx, sy + 2.3, -d / 6).applyAxisAngle(V(0, 1, 0), ry).add(V(x, 0, z)));
    // drifts banked against the walls (deep on the windward -x side), opening at the door
    drift(T, k, g, -w / 2 - 0.4, 0, 2.6, 1.55, d / 2 + 1.2, 0, 0.9); drift(T, k, g, 0, -d / 2 - 0.3, w / 2 + 0.8, 1.35, 1.8, 0, 0.3); drift(T, k, g, -w / 4, d / 2 + 0.4, w / 4 + 0.8, 1.2, 1.4, 0, 0.2); drift(T, k, g, w / 2 + 0.3, -0.6, 1.4, 1.1, d / 2, 0, 0.2);
    huts.push(V(x, 0, z)); void wp; return g; };
  hut(-14, -6, 0.05); hut(4, -9, -0.04, 11, 6); hut(19, -5, 0.1, 8, 5); hut(-6, 13, Math.PI + 0.06, 8, 5); hut(20, 13, Math.PI - 0.08, 9, 5);
  // radio masts (lattice) with an antenna wire and guy wires
  const mastAt = (x, z, h) => { const g = k.group(x, 0, z, r() * 1), a = 0.32; const legs = [0, 1, 2].map(i => [Math.cos(i * TAU / 3) * a, Math.sin(i * TAU / 3) * a]);
    for (const [lx, lz] of legs) k.cyl(0.035, 0.035, h, M.white, lx, h / 2, lz, { p: g, seg: 6 }); for (let y = 0.3; y < h - 0.3; y += 0.9) for (let i = 0; i < 3; i++) { const [ax, az] = legs[i], [bx, bz] = legs[(i + 1) % 3]; line(T, k, g, [ax, y, az], [bx, y + 0.9, bz], 0.014, i % 2 ? M.red : M.white); }
    for (let y = 0; y < h; y += 3) k.box(0.8, 0.06, 0.8, M.red, 0, y + 1.5, 0, { p: g, r: 0.01 }); k.cyl(0.08, 0.08, 1.4, M.iron, 0, h + 0.7, 0, { p: g, seg: 8 });
    for (const [gx, gz] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) for (const f of [0.55, 0.95]) line(T, k, root, [x, h * f, z], [x + gx * h * 0.55, 0.05, z + gz * h * 0.55], 0.012, M.rope);
    for (const [gx, gz] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) k.box(0.4, 0.3, 0.4, M.timber, x + gx * h * 0.55, 0.1, z + gz * h * 0.55, { r: 0.02 });
    return V(x, h, z); };
  const m1 = mastAt(-34, -22, 21), m2 = mastAt(30, -26, 19); { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push([lerp(m1.x, m2.x, t), lerp(m1.y, m2.y, t) - Math.sin(t * Math.PI) * 2.5, lerp(m1.z, m2.z, t)]); } k.tube(pts, 0.02, M.rope, { segs: 40, radial: 4, cls: 'silhouette' }); line(T, k, root, [m1.x + 22, m1.y - 5, m1.z + 4], [-14, 3, -6], 0.012, M.rope); }
  // the US flag
  const flag = usFlag(T, k, root, 1.5, 6.5, { h: 7.5, w: 2.4 }); upd.push(flag.update);
  // tents: pyramid tents with valances and snow on the skirts, guy lines
  const tents = []; for (const [x, z, c, s] of [[-24, 12, 'tentO', 1], [-28.5, 9, 'tentK', 0.9], [32, 3, 'tentO', 1.1]]) { const g = k.group(x, 0, z, r() * 1), h = 2.4 * s, b = 1.6 * s;
    const cg = new T.ConeGeometry(b * 1.41, h, 4, 1, true).rotateY(Math.PI / 4); cg.translate(0, h / 2, 0); k.mesh(cg, M[c], 0, 0, 0, { p: g, ink: 'box', uv: 1.5 }); k.cyl(0.04, 0.04, 0.6, M.timber, 0, h + 0.2, 0, { p: g, seg: 6 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const sk = k.box(b * 2.1, 0.32, 0.5, M.snow, Math.cos(a) * b * 1.06, 0.12, Math.sin(a) * b * 1.06, { p: g, r: 0.14, ink: 'none', cls: 'silhouette' }); sk.rotation.y = -a + Math.PI / 2;
      line(T, k, g, [Math.cos(a + Math.PI / 4) * b * 0.9, h * 0.55, Math.sin(a + Math.PI / 4) * b * 0.9], [Math.cos(a + Math.PI / 4) * b * 2.3, 0, Math.sin(a + Math.PI / 4) * b * 2.3], 0.01, M.rope); }
    tents.push(V(x, 0, z)); }
  // snow-block windbreak walls by the tents
  { const g = k.group(-26, 0, 16.5, 0.1); for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row; i++) k.box(0.9, 0.42, 0.45, M.snowSide, (i - (8 - row) / 2) * 0.92, 0.21 + row * 0.43, 0, { p: g, r: 0.05, uv: 3 }); }
  // crates, fuel drums (some fallen), skis, shovels, the dog sled
  { for (let i = 0; i < 9; i++) { const x = 8 + (i % 3) * 1.25, z = 2.2 + Math.floor(i / 3) * 0.95 - 3.2; k.box(1.15, 0.75, 0.85, M.crate, x, 0.37 + (i === 4 ? 0.76 : 0), z, { r: 0.03, uv: 1 }); }
    for (let i = 0; i < 10; i++) drum(T, k, root, -9 + (i % 4) * 0.66, 0, -1.2 + Math.floor(i / 4) * 0.66, [M.red, M.olive, M.blue][i % 3]); drum(T, k, root, -6, 0, 1.3, M.red, true); drum(T, k, root, -5.2, 0, 1.9, M.olive, true);
    drift(T, k, root, -8.6, -2.2, 3.4, 0.55, 1.3, 0, 0.6);
    for (const [x, z] of [[-11, 2.4], [-10.6, 2.5], [6, 6.4]]) { const s = k.box(0.08, 1.9, 0.02, M.red, x, 0.85, z, { r: 0.01 }); s.rotation.z = 0.06; }
    for (const [x, z, a] of [[-2.2, 2.0, 0.3], [14.5, 0.4, -0.25]]) { const g = k.group(x, 0, z, a); k.cyl(0.025, 0.025, 1.1, M.timber, 0, 0.75, 0, { p: g, seg: 6 }); k.box(0.26, 0.32, 0.03, M.iron, 0, 0.16, 0, { p: g, r: 0.01 }); g.rotation.z = 0.2; } }
  const sledP = V(12, 0, 8.5); sled(T, k, root, sledP.x, sledP.z, 0.6);
  // anemometer mast (cups spin)
  { const g = k.group(-20, 0, -14, 0); k.cyl(0.05, 0.06, 6, M.white, 0, 3, 0, { p: g, seg: 8 }); const hd = k.group(0, 6.1, 0, 0, g); hd.userData.keep = true;
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3, arm = k.cyl(0.012, 0.012, 0.5, M.iron, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25, { p: hd, seg: 5 }); arm.rotation.set(0, -a, Math.PI / 2); k.sph(0.07, M.iron, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5, { p: hd, s: [1, 1, 0.7] }); }
    k.box(0.5, 0.06, 0.06, M.iron, 0, 5.8, 0, { p: g, r: 0 }); k.box(0.12, 0.3, 0.02, M.red, 0.3, 5.85, 0, { p: g, r: 0 }); upd.push((t) => { hd.rotation.y = t * 5; }); }
  // trail markers out of camp
  for (let i = 0; i < 7; i++) marker(T, k, root, -40 - i * 18, 4 + i * 1.5, i % 2 ? 'orange' : 'red', 2.6, 30 + i); for (let i = 0; i < 4; i++) marker(T, k, root, 38 + i * 16, 22 + i * 6, 'black', 2.4, 50 + i);
  // distant ice blocks / ridges and mountains for depth
  { const list = []; for (let i = 0; i < 30; i++) { const a = r() * TAU, d = 110 + r() * 160, s = 1.5 + r() * 3; list.push([Math.cos(a) * d, s * 0.1, Math.sin(a) * d, s, 0.6, r() * TAU, 600 + i]); } iceBlocks(T, root, list); }
  range(T, root, { n: 12, cx: -200, cz: -1500, len: 2400, ang: -0.1, hMin: 160, hMax: 360, seed: 13, tint: '#9db6dc' }); range(T, root, { n: 8, cx: 1200, cz: 400, len: 1500, ang: 1.7, hMin: 80, hMax: 200, seed: 19, tint: '#9ab4da' }); range(T, root, { n: 8, cx: -1100, cz: 600, len: 1400, ang: 1.4, hMin: 100, hMax: 240, seed: 17, tint: '#94b0d8' });
  mergeStatic(T, root);
  root.userData = { kind: 'camp', ground, fog: FOG, skipTone: [], update: (t) => upd.forEach(f => f(t)),
    marks: { flag: V(1.5, 0, 6.5), huts, smoke, mast: m1.clone(), sled: sledP, tents, path: [V(-26, 0, 4), V(26, 0, 4)], centre: V(0, 0, 4) },
    cams: { wide: { p: V(-6, 9, 40), l: V(2, 2, -2) }, street: { p: V(-20, 1.7, 5.5), l: V(6, 1.6, 2) }, flag: { p: V(4.5, 1.8, 13), l: V(1.2, 3.2, 6) }, aerial: { p: V(30, 46, 52), l: V(0, 0, -2) } } };
  root.userData.update(1.3); return root;
}
function sled(T, k, p, x, z, ry = 0) { const M = mats(T), g = k.group(x, 0, z, ry, p);
  for (const s of [-1, 1]) { k.tube([[-1.6, 0.05, s * 0.3], [0.8, 0.05, s * 0.3], [1.3, 0.12, s * 0.3], [1.55, 0.4, s * 0.3]], 0.03, M.timber, { p: g, segs: 20, radial: 6 }); for (const xx of [-1.4, -0.6, 0.2, 0.9]) k.box(0.05, 0.42, 0.05, M.timber, xx, 0.26, s * 0.3, { p: g, r: 0.01 }); k.box(2.4, 0.04, 0.05, M.timber, -0.3, 0.48, s * 0.3, { p: g, r: 0.01 }); }
  for (let xx = -1.4; xx < 1; xx += 0.24) k.box(0.16, 0.03, 0.66, M.plank, xx, 0.36, 0, { p: g, r: 0.01 }); k.tube([[-1.6, 0.48, -0.3], [-1.75, 1.0, -0.3], [-1.75, 1.0, 0.3], [-1.6, 0.48, 0.3]], 0.025, M.timber, { p: g, segs: 16, radial: 6 });
  k.box(1.5, 0.45, 0.55, M.tarp, -0.35, 0.62, 0, { p: g, r: 0.12, uv: 1 }); for (const xx of [-0.8, 0.1]) k.box(0.06, 0.48, 0.58, M.rope, xx, 0.63, 0, { p: g, r: 0.02 });
  k.tube([[1.55, 0.4, 0], [3.5, 0.15, 0.3], [5.5, 0.05, -0.2]], 0.012, M.rope, { p: g, segs: 16, radial: 4, cls: 'silhouette' }); return g; }

// ================================================================ 4. PENGUINS ======================================
// stylised Adelie: black back and head, a crisp white shirt front, white eye ring, short beak, pink feet. ~0.72 m.
export function penguin(T, o = {}) {
  const root = new T.Group(); root.name = 'penguin'; const body = new T.Group(); root.add(body); const k = makeKit(T, body), seed = o.seed ?? 1, s = o.scale ?? 1;
  const blk = cache(T, 'pgB', () => new T.MeshStandardMaterial({ color: '#2a2e3a', roughness: 0.55 })), wht = cache(T, 'pgW', () => new T.MeshStandardMaterial({ color: '#f6f6f2', roughness: 0.6 })), ft = cache(T, 'pgF', () => new T.MeshStandardMaterial({ color: '#f08a8a', roughness: 0.6 })), bk = cache(T, 'pgK', () => new T.MeshStandardMaterial({ color: '#30303a', roughness: 0.4 })), bt = cache(T, 'pgT', () => new T.MeshStandardMaterial({ color: '#d0503a', roughness: 0.5 }));
  const prof = [[0, 0.04], [0.1, 0.05], [0.16, 0.1], [0.19, 0.2], [0.195, 0.3], [0.18, 0.4], [0.15, 0.48], [0.12, 0.53], [0.115, 0.56]].map(([a, b]) => [a * s, b * s]);
  const bodyG = k.lathe(prof, blk, 0, 0, 0, { p: body, seg: 28 }); bodyG.scale.set(1, 1, 0.86);
  const bel = prof.slice(1, 7).map(([a, b]) => new T.Vector2(a * 1.018 + 0.002, b)); const bg = new T.LatheGeometry(bel, 24, -1.05, 2.1); k.mesh(bg, wht, 0, 0, 0, { p: body, ink: 'none', s: [1, 1, 0.86] });
  const head = k.group(0, 0.6 * s, 0.01 * s, 0, body); k.sph(0.13 * s, blk, 0, 0, 0, { p: head, s: [1, 1.02, 1], seg: 24, ink: 'cyl' });
  for (const sd of [-1, 1]) { const ex = sd * 0.085 * s, ez = 0.085 * s, ey = 0.02 * s; const ring = k.mesh(new T.TorusGeometry(0.03 * s, 0.011 * s, 8, 20), wht, ex, ey, ez, { p: head, ink: 'none' }); ring.lookAt(head.localToWorld(new T.Vector3(ex * 3, ey, ez * 2.2)));
    ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(sd * 0.75, 0.05, 0.66).normalize()); k.sph(0.017 * s, bk, ex * 1.06, ey, ez * 1.06, { p: head }); k.sph(0.006 * s, wht, ex * 1.06 + sd * 0.004, ey + 0.008 * s, ez * 1.06 + 0.012 * s, { p: head }); }
  const bkG = k.cyl(0.001, 0.035 * s, 0.1 * s, bk, 0, -0.025 * s, 0.155 * s, { p: head, seg: 10, rot: [Math.PI / 2, 0, 0] }); bkG.scale.set(1, 1, 0.7); k.cyl(0.001, 0.014 * s, 0.03 * s, bt, 0, -0.03 * s, 0.205 * s, { p: head, seg: 8, rot: [Math.PI / 2, 0, 0] });
  const flips = []; for (const sd of [-1, 1]) { const g = k.group(sd * 0.18 * s, 0.44 * s, -0.01 * s, 0, body); const f = k.box(0.03 * s, 0.3 * s, 0.1 * s, blk, 0, -0.14 * s, 0, { p: g, r: 0.012 * s }); f.rotation.z = sd * 0.08; flips.push({ g, sd }); }
  k.box(0.12 * s, 0.04 * s, 0.08 * s, blk, 0, 0.08 * s, -0.16 * s, { p: body, r: 0.015 * s, rot: [0.6, 0, 0] });
  const feet = []; for (const sd of [-1, 1]) { const g = k.group(sd * 0.065 * s, 0, 0.04 * s, 0, root); const f = k.box(0.07 * s, 0.03 * s, 0.12 * s, ft, 0, 0.015 * s, 0.03 * s, { p: g, r: 0.012 * s }); void f; feet.push({ g, sd }); }
  const ph = (seed * 1.37) % TAU;
  root.userData = { kind: 'penguin', head, update: (t, u = {}) => { const w = u.walk ?? o.walk ?? 0.35, sp = 7, a = Math.sin(t * sp + ph);
    body.rotation.z = a * (0.05 + 0.12 * w); body.position.y = Math.abs(Math.cos(t * sp + ph)) * 0.02 * w * s; body.rotation.x = 0.06 * w;
    feet.forEach(f => { const up = Math.max(0, Math.sin(t * sp + ph + (f.sd > 0 ? 0 : Math.PI))) * w; f.g.position.y = up * 0.03 * s; f.g.position.z = 0.04 * s + up * 0.03 * s; });
    flips.forEach(f => { f.g.rotation.z = f.sd * (0.15 + 0.25 * w + 0.08 * Math.sin(t * sp * 0.5 + ph + f.sd)); });
    head.rotation.y = Math.sin(t * 0.9 + ph * 2) * 0.35; head.rotation.x = Math.sin(t * 1.3 + ph) * 0.06; } };
  root.userData.update(1.3); return root;
}
export function penguins(T, n = 6, o = {}) { const root = new T.Group(); root.name = 'penguins'; const r = K.rng(o.seed ?? 4), list = [], spread = o.spread ?? 3;
  for (let i = 0; i < n; i++) { const p = penguin(T, { seed: i + 1, scale: 0.9 + r() * 0.2, walk: r() < 0.5 ? 0.15 : 0.6 }); const a = i * 2.39996, d = spread * Math.sqrt((i + 0.5) / n); p.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); p.rotation.y = (o.face ?? 0) + (r() - 0.5) * 1.6; root.add(p); list.push(p); }
  root.userData = { list, update: (t) => list.forEach(p => p.userData.update(t)), cams: { ms: { p: new T.Vector3(0.6, 0.9, spread + 3.4), l: new T.Vector3(0, 0.4, 0) } }, marks: {} }; return root; }

// ================================================================ 5. SNOW PIT + BULLDOZER ==========================
export function snowPit(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'snowPit'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 31);
  const depth = o.depth ?? 7.6, steps = [[16, 9.4, 0, 2.4], [14, 7.6, 2.4, 4.9], [12, 5.6, 4.9, depth]];   // half x, half z, from y, to y (down)
  const OUT = 30, ground = snowGround(T, k, { seed: 13, sast: 0.6, cuts: [[-OUT + 0.6, OUT - 0.6, -OUT + 0.6, OUT - 0.6]], flat: [[0, 0, 40]] });
  for (const [hx, hz, y0, y1] of steps) { const s = new T.Shape(); s.moveTo(-OUT, -OUT); s.lineTo(OUT, -OUT); s.lineTo(OUT, OUT); s.lineTo(-OUT, OUT); s.closePath();
    const hole = new T.Path(); const pts = []; const N = 10; const jit = () => (r() - 0.5) * 0.35;
    for (let i = 0; i < N; i++) pts.push([-hx + 2 * hx * i / N, -hz + jit()]); for (let i = 0; i < N; i++) pts.push([hx + jit(), -hz + 2 * hz * i / N]); for (let i = 0; i < N; i++) pts.push([hx - 2 * hx * i / N, hz + jit()]); for (let i = 0; i < N; i++) pts.push([-hx + jit(), hz - 2 * hz * i / N]);
    pts.forEach(([x, z], i) => (i ? hole.lineTo(x, z) : hole.moveTo(x, z))); hole.closePath(); s.holes.push(hole);
    const g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 1, curveSegments: 2 }); g.rotateX(-Math.PI / 2);
    k.mesh(g, [M.snow, M.firn], 0, -y1, 0, { uv: [6, 3.2], ink: 'box', cls: 'world' }); }
  // the floor and the buried vehicle's roof (placeholder: the page places the real vehicle at marks.vehicle)
  { const [hx, hz] = steps.at(-1).slice(0, 2); k.box(hx * 2 + 0.4, 0.2, hz * 2 + 0.4, M.snow, 0, -depth - 0.1, 0, { r: 0.05, uv: 6, ink: 'none', cls: 'silhouette' });
    for (let i = 0; i < 16; i++) { const x = (r() - 0.5) * hx * 1.8, z = (r() - 0.5) * hz * 1.8; if (Math.abs(x) < 9 && Math.abs(z) < 3.6) continue; iceBlocks(T, root, [[x, -depth + 0.1, z, 0.3 + r() * 0.4, 0.6, r() * TAU, i]]); } }
  const roofY = -depth + 0.7, vehicle = V(0, roofY - 4.5, 0);
  if (o.placeholder !== false) { const g = k.group(0, 0, 0); g.userData.keep = true; g.name = 'placeholderRoof'; k.box(17, 4.5, 6, M.red, 0, roofY - 2.25, 0, { p: g, r: 0.25 }); root.userData_ph = g; }
  // spoil heaps of dug snow blocks round the rim, a ladder, shovels, the bamboo marker pole that found it
  { const list = []; for (let i = 0; i < 70; i++) { const side = i % 4, t = (r() - 0.5) * 2; let x, z; if (side < 2) { x = t * 18; z = (side ? 1 : -1) * (11 + r() * 5); } else { x = (side === 2 ? 1 : -1) * (18 + r() * 5); z = t * 10; }
      list.push([x, r() * 0.4, z, 0.4 + r() * 0.8, 0.55, r() * TAU, 900 + i]); } iceBlocks(T, root, list, { top: '#f6f9fd', side: '#cfe0f4', snowTop: 0.3 });
    for (const [x, z, sx, sz, rot] of [[0, -14, 9, 3.2, 0], [22, 2, 3.4, 7, 0], [-21, -3, 3.4, 6, 0], [6, 13.5, 6, 2.6, 0.1]]) drift(T, k, root, x, z, sx, 1.6, sz, rot, 0.4);
    const lad = k.group(-6, -depth, -5.0, 0); lad.rotation.x = -0.22; for (const s of [-0.3, 0.3]) k.box(0.08, 8.4, 0.08, M.timber, s, 4.2, 0, { p: lad, r: 0.01 }); for (let y = 0.3; y < 8.2; y += 0.35) k.box(0.62, 0.05, 0.06, M.timber, 0, y, 0, { p: lad, r: 0.01 });
    for (const [x, y, z, a] of [[3, -depth, 3.8, 0.3], [-9.5, -depth, 2.5, -0.2], [12, 0, 10.4, 0.1], [-14, -2.4, -8.3, 0.2]]) { const g = k.group(x, y, z, a); k.cyl(0.025, 0.025, 1.2, M.timber, 0, 0.8, 0, { p: g, seg: 6 }); k.box(0.26, 0.34, 0.03, M.iron, 0, 0.17, 0, { p: g, r: 0.01 }); g.rotation.z = 0.25; }
    marker(T, k, root, 3.5, -10.6, 'orange', 3.4, 7); marker(T, k, root, -17.5, 10.4, 'red', 3.0, 8); }
  const pole = V(3.5, 0, -10.6);
  // the bamboo pole sticking up out of the roof: the 1958 party found the vehicle by it
  marker(T, k, root, 5.5, 1.5, 'red', 7.8 + 0.0, 9).position.y = roofY;
  // far ridges and mountains
  { const list = []; for (let i = 0; i < 24; i++) { const a = r() * TAU, d = 100 + r() * 150, s = 1.5 + r() * 3; list.push([Math.cos(a) * d, s * 0.1, Math.sin(a) * d, s, 0.6, r() * TAU, 700 + i]); } iceBlocks(T, root, list); }
  range(T, root, { n: 12, cx: -200, cz: -1500, len: 2400, ang: -0.1, hMin: 160, hMax: 360, seed: 13, tint: '#9db6dc' }); range(T, root, { n: 8, cx: 1200, cz: 400, len: 1500, ang: 1.7, hMin: 80, hMax: 200, seed: 19 });
  mergeStatic(T, root);
  root.userData = { kind: 'snowPit', ground, fog: FOG, skipTone: [], update: () => {}, depth, placeholder: root.getObjectByName('placeholderRoof'),
    marks: { vehicle, roof: V(0, roofY, 0), pole, roofPole: V(5.5, roofY, 1.5), rim: V(0, 0, -10.5), ladder: V(-6, -depth, -5), dozer: V(-24, 0, 14) },
    cams: { wide: { p: V(-9, 17, 27), l: V(0, -5.5, 0) }, down: { p: V(0, 4.5, -13.5), l: V(0, -6, 2) }, bottom: { p: V(-9, -5.6, 4.2), l: V(0, -6.4, -0.5) }, aerial: { p: V(20, 40, 36), l: V(0, -4, 0) } } };
  return root;
}
// 1950s crawler dozer: tracks with grousers, track frames and rollers, long engine hood, radiator grille, exhaust stack,
// open operator station with a seat and levers, cable-lift blade on push arms. ~6.2 m long with the blade, faces +x.
export function bulldozer(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'bulldozer'; const body = new T.Group(); root.add(body); const k = makeKit(T, body), yel = o.color ? new T.MeshStandardMaterial({ color: o.color, roughness: 0.45 }) : M.yellow;
  const TL = 4.4, TH = 1.0, TW = 0.62, gauge = 2.0;
  for (const s of [-1, 1]) { const z = s * gauge / 2; k.box(TL - 0.6, TH - 0.2, TW - 0.08, M.track, 0, TH / 2, z, { r: 0.08 });
    for (const x of [-TL / 2 + 0.45, TL / 2 - 0.45]) { k.cyl(0.47, 0.47, TW, M.track, x, 0.5, z, { rot: [Math.PI / 2, 0, 0], seg: 22 }); k.cyl(0.33, 0.33, TW + 0.04, M.iron, x, 0.5, z, { rot: [Math.PI / 2, 0, 0], seg: 18 }); k.cyl(0.12, 0.12, TW + 0.08, yel, x, 0.5, z, { rot: [Math.PI / 2, 0, 0], seg: 12 }); }
    const n = 22; for (let i = 0; i < n; i++) { const x = -TL / 2 + 0.45 + i * (TL - 0.9) / (n - 1); k.box(0.07, 0.07, TW + 0.02, M.iron, x, TH + 0.01, z, { r: 0.01 }); k.box(0.07, 0.07, TW + 0.02, M.iron, x, 0.02, z, { r: 0.01 }); }
    for (let i = 0; i < 9; i++) { const a = Math.PI / 2 - i * Math.PI / 8; for (const [cx, sg] of [[TL / 2 - 0.45, 1], [-TL / 2 + 0.45, -1]]) k.box(0.07, 0.07, TW + 0.02, M.iron, cx + sg * Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5, z, { r: 0.01, rot: [0, 0, sg * (Math.PI / 2 - a)] }); }
    k.box(TL - 1.2, 0.36, 0.2, yel, 0, 0.55, z - s * 0.36, { r: 0.04 }); for (let x = -1.3; x <= 1.3; x += 0.65) k.cyl(0.16, 0.16, 0.12, M.iron, x, 0.2, z - s * 0.36, { rot: [Math.PI / 2, 0, 0], seg: 12 });
    k.box(TL - 0.2, 0.06, TW + 0.18, yel, -0.1, TH + 0.12, z + s * 0.04, { r: 0.02 }); }
  // main frame, engine hood, radiator, stack, air cleaner
  k.box(3.6, 0.6, gauge - TW - 0.1, M.dark, 0, 0.9, 0, { r: 0.04 }); k.box(2.5, 1.05, 1.15, yel, 0.7, 1.75, 0, { r: 0.08 }); for (let x = -0.4; x < 1.9; x += 0.28) for (const s of [-1, 1]) k.box(0.14, 0.5, 0.02, M.dark, x, 1.8, s * 0.585, { r: 0.005 });
  k.box(0.28, 1.35, 1.3, yel, 2.05, 1.62, 0, { r: 0.06 }); for (let y = 1.15; y < 2.2; y += 0.12) k.box(0.05, 0.05, 1.08, M.dark, 2.2, y, 0, { r: 0.01 });
  k.cyl(0.08, 0.08, 1.1, M.dark, 1.2, 2.75, 0.3, { seg: 10 }); const flap = k.group(1.2, 3.3, 0.3, 0); flap.userData.keep = true; k.cyl(0.1, 0.1, 0.02, M.dark, 0.06, 0, 0, { p: flap, seg: 10 }); k.cyl(0.14, 0.12, 0.34, M.dark, 1.5, 2.45, -0.3, { seg: 12 }); k.sph(0.13, M.dark, 1.5, 2.65, -0.3, { s: [1, 0.5, 1] });
  // operator station: fuel tank, seat, levers, cable control unit at the back
  k.box(0.9, 0.7, 1.7, yel, -1.45, 1.6, 0, { r: 0.08 }); k.box(0.5, 0.12, 0.6, M.dark, -0.75, 1.62, 0, { r: 0.05 }); k.box(0.12, 0.55, 0.6, M.dark, -0.98, 1.92, 0, { r: 0.05 });
  for (const z of [-0.2, 0, 0.2]) { const l = k.cyl(0.02, 0.02, 0.7, M.iron, -0.35, 1.75, z, { seg: 6 }); l.rotation.z = -0.35; k.sph(0.04, M.red, -0.24, 2.08, z); }
  k.box(0.4, 0.5, 0.8, yel, -2.05, 1.2, 0, { r: 0.06 }); k.cyl(0.18, 0.18, 0.5, M.iron, -2.05, 1.5, 0, { rot: [Math.PI / 2, 0, 0], seg: 14 });
  // blade on push arms (pivot near the track frames), lifted by cable over a front sheave tower
  const blade = k.group(2.7, 0, 0, 0); blade.userData.keep = true; const bW = 3.6, bH = 1.15;
  { const sp = new T.Shape(); sp.moveTo(0, 0); sp.lineTo(0.12, 0); sp.quadraticCurveTo(-0.32, bH * 0.5, 0.1, bH); sp.lineTo(-0.02, bH + 0.06); sp.quadraticCurveTo(-0.5, bH * 0.5, -0.04, 0.02); sp.closePath();
    const bg = new T.ExtrudeGeometry(sp, { depth: bW, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); bg.translate(0, 0, -bW / 2); k.mesh(bg, yel, 0.1, 0.02, 0, { p: blade });
    k.box(0.14, 0.12, bW, M.iron, 0.16, 0.06, 0, { p: blade, r: 0.02 }); for (const s of [-1, 1]) { k.box(0.32, bH, 0.08, yel, -0.12, bH / 2, s * bW / 2, { p: blade, r: 0.02 }); k.box(2.4, 0.16, 0.14, yel, -1.25, 0.42, s * (gauge / 2 + 0.05), { p: blade, r: 0.03, rot: [0, 0, 0.1] }); }
    for (const z of [-1, 0, 1]) k.box(0.3, 0.9, 0.06, yel, -0.14, 0.55, z * 0.9, { p: blade, r: 0.01 }); }
  k.box(0.2, 1.2, 0.2, yel, 2.25, 2.2, 0, { r: 0.03 }); k.cyl(0.14, 0.14, 0.12, M.iron, 2.35, 2.8, 0, { rot: [Math.PI / 2, 0, 0], seg: 12 }); const cable = line(T, k, body, [2.38, 2.88, 0], [2.6, 1.2, 0], 0.02, M.rope); cable.userData.keep = true;
  mergeStatic(T, body);
  const setBlade = (kk) => { blade.position.y = clamp(kk) * 0.7; blade.rotation.z = clamp(kk) * 0.12; };
  root.userData = { kind: 'bulldozer', blade, setBlade, exhaust: new T.Vector3(1.2, 3.35, 0.3), seat: new T.Vector3(-0.75, 1.7, 0),
    update: (t, u = {}) => { const run = u.run ?? 1; body.position.y = Math.sin(t * 38) * 0.008 * run; flap.rotation.z = -0.2 - Math.abs(Math.sin(t * 17)) * 0.5 * run; },
    cams: { ms: { p: new T.Vector3(7.2, 2.2, 6.4), l: new T.Vector3(0.4, 1.3, 0) } }, marks: {} };
  root.userData.update(1.3); return root;
}

// ================================================================ 6. ICEBERG / SHELF BREAK =========================
// slab pieces from footprint polygons: snow cap on top, strata on the sides (boxUV), bottom well under the sea
function slab(T, k, p, poly, top, bottom, seed) { const M = mats(T), s = new T.Shape(); poly.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: top - bottom, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.35, bevelSegments: 1, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, bottom, 0);
  const m = k.mesh(g, [M.snow, M.iceP], 0, 0, 0, { p, uv: [23, 16], ink: 'box', cls: 'world' }); m.userData.keep = true; void seed; return m; }
// jagged polyline from a to b with `n` steps and jitter amplitude j (perpendicular)
function jagged(a, b, n, j, r) { const out = []; const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
  for (let i = 0; i <= n; i++) { const t = i / n, e = i === 0 || i === n ? 0 : (r() - 0.5) * 2 * j; out.push([a[0] + dx * t + nx * e, a[1] + dz * t + nz * e]); } return out; }
// the crack's inner wall: a deep-blue ribbon down the crack line (stays with the fixed piece; pulls in front of its face
// with polygonOffset, hidden under the snow caps while the crack is shut)
function crackRibbon(T, p, line, top, bottom) { const pos = [], col = [], cT = new T.Color('#7fc0f0'), cB = new T.Color('#1d4f9a');
  for (let i = 0; i < line.length - 1; i++) { const [ax, az] = line[i], [bx, bz] = line[i + 1], q = [[ax, top, az], [bx, top, bz], [bx, bottom, bz], [ax, bottom, az]];
    for (const ix of [0, 1, 2, 0, 2, 3]) { pos.push(...q[ix]); const c = q[ix][1] === top ? cT : cB; col.push(c.r, c.g, c.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true })); m.userData.inkClass = 'silhouette'; m.userData.keep = true; p.add(m); return m; }
export function iceberg(T, o = {}) {
  const root = new T.Group(); root.name = 'iceberg'; const k = makeKit(T, root), r = K.rng(o.seed ?? 41), W = o.width ?? 64, D = o.depth ?? 40, H = o.height ?? 12, V = (x, y, z) => new T.Vector3(x, y, z);
  // outline: jagged rectangle; the crack runs across x ~ 0 from the -z edge to the +z edge
  const left = [...jagged([0, -D / 2], [-W / 2, -D / 2], 8, 0.6, r), ...jagged([-W / 2, -D / 2], [-W / 2, D / 2], 7, 0.7, r).slice(1), ...jagged([-W / 2, D / 2], [0, D / 2], 8, 0.6, r).slice(1)];
  const right = [...jagged([0, D / 2], [W / 2, D / 2], 8, 0.6, r), ...jagged([W / 2, D / 2], [W / 2, -D / 2], 7, 0.7, r).slice(1), ...jagged([W / 2, -D / 2], [0, -D / 2], 8, 0.6, r).slice(1)];
  const crack = jagged([0, D / 2], [0, -D / 2], 14, 2.2, r);   // from +z to -z
  const A = new T.Group(), B = new T.Group(); root.add(A, B);
  crackRibbon(T, A, crack, H - 0.35, -10); slab(T, k, A, [...left, ...crack.slice(1, -1)], H, -10, 1); slab(T, k, B, [...right, ...crack.slice().reverse().slice(1, -1)], H, -10, 2);
  // top detail: drifts and a few blocks on each half
  for (const [G, sx] of [[A, -1], [B, 1]]) { const list = []; for (let i = 0; i < 6; i++) list.push([sx * (4 + r() * (W / 2 - 8)), H + 0.2, (r() - 0.5) * (D - 8), 0.6 + r() * 1.2, 0.6, r() * TAU, i + (sx > 0 ? 50 : 0)]); iceBlocks(T, G, list); }
  const chunks = []; for (let i = 0; i < 8; i++) { const [cx, cz] = crack[1 + Math.floor(r() * (crack.length - 2))]; const g = new T.Group(); g.position.set(cx, H - 0.4, cz); root.add(g); iceBlocks(T, g, [[0, 0, 0, 0.5 + r() * 0.9, 0.7, r() * TAU, 80 + i]]); g.visible = false; chunks.push({ g, x: cx, z: cz, v: (r() - 0.5) * 2 }); }
  const split = (kk) => { kk = clamp(kk); const open = sstep(0, 0.2, kk), go = sstep(0.12, 1, kk); B.position.set(open * 1.6 + go * (o.drift ?? 70), -go * 1.2, go * 6); B.rotation.set(go * 0.025, -go * 0.12, -open * 0.02 - go * 0.05);
    A.rotation.z = open * 0.01; chunks.forEach((c, i) => { const tt = clamp((kk - 0.04 - i * 0.012) / 0.25); c.g.visible = kk > 0.03 && tt < 1; c.g.position.set(c.x + open * 0.8 + c.v * tt, H - 0.4 - 18 * tt * tt, c.z); c.g.rotation.set(tt * 3, tt * 2, tt * 1.5); }); };
  split(0);
  root.userData = { kind: 'iceberg', split, halves: [A, B], fog: FOG, skipTone: [], update: () => {}, marks: { top: V(-W / 4, H, 0), crack: V(0, H, 0), far: V(W / 4, H, 0) },
    cams: { wide: { p: V(-110, 24, 230), l: V(8, 3, 0) }, crack: { p: V(-14, H + 4, 16), l: V(2, H - 2, -2) }, sea: { p: V(10, 2.2, 60), l: V(6, 8, 0) } } };
  return root;
}
export function shelfBreak(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'shelfBreak'; const k = makeKit(T, root), r = K.rng(o.seed ?? 43), V = (x, y, z) => new T.Vector3(x, y, z), seaY = o.seaY ?? -24, bottom = seaY - 14;
  const hw = o.width ?? 110, dep = o.depth ?? 70, F = 800, BK = 1600;
  const frontL = jagged([-F, 0], [-hw, 0], 60, 1.2, r), frontR = jagged([hw, 0], [F, 0], 60, 1.2, r), frontB = jagged([-hw, 0], [hw, 0], 30, 1.2, r);
  const crack = [...jagged([-hw, 0], [-hw * 0.9, -dep], 14, 2.5, r), ...jagged([-hw * 0.9, -dep], [hw * 0.9, -dep], 40, 3, r).slice(1), ...jagged([hw * 0.9, -dep], [hw, 0], 14, 2.5, r).slice(1)];
  const A = new T.Group(), B = new T.Group(); root.add(A, B);
  slab(T, k, A, [[-F, -BK], [F, -BK], ...frontR.slice().reverse(), ...crack.slice().reverse().slice(1, -1), ...frontL.slice().reverse()], 0, bottom, 1);
  slab(T, k, B, [...crack, ...frontB.slice().reverse().slice(1, -1)], 0, bottom, 2); crackRibbon(T, A, crack, -0.35, bottom);
  // sastrugi-ish drifts and blocks on both, trail markers on the piece that leaves
  for (const [G, cx, cz, n, sp] of [[A, 0, -dep - 60, 30, 200], [B, 0, -dep / 2, 16, hw * 1.4]]) { const list = []; for (let i = 0; i < n; i++) list.push([cx + (r() - 0.5) * sp * 2, 0.1, cz + (r() - 0.5) * (G === B ? dep * 0.8 : 100), 0.5 + r() * 1.4, 0.5, r() * TAU, i + (G === B ? 300 : 0)]); iceBlocks(T, G, list); }
  for (let i = 0; i < 5; i++) marker(T, k, B, -40 + i * 20, -dep * 0.5 + (r() - 0.5) * 10, i % 2 ? 'orange' : 'red', 2.6, 60 + i);
  for (let i = 0; i < 4; i++) marker(T, k, A, -30 + i * 22, -dep - 30, 'orange', 2.6, 70 + i);
  const sea = K.makeSea(T, { size: 6000, color: '#1f64a8', deep: '#143c7c', crestC: '#dfeeff' }); sea.position.y = seaY; root.add(sea); sea.userData.inkClass = 'occluder';
  const floes = []; for (let i = 0; i < 30; i++) floes.push(floe(T, k, root, (r() - 0.5) * 700, 20 + Math.pow(r(), 1.2) * 400, 2 + r() * 12, seaY, 400 + i));
  range(T, root, { n: 12, cx: -200, cz: -1500, len: 2400, ang: -0.1, hMin: 160, hMax: 360, seed: 13, tint: '#9db6dc' });
  const chunks = []; for (let i = 0; i < 14; i++) { const [cx, cz] = crack[2 + Math.floor(r() * (crack.length - 4))]; const g = new T.Group(); g.position.set(cx, -0.3, cz); root.add(g); iceBlocks(T, g, [[0, 0, 0, 0.8 + r() * 1.6, 0.7, r() * TAU, 500 + i]]); g.visible = false; chunks.push({ g, x: cx, z: cz }); }
  const split = (kk) => { kk = clamp(kk); const open = sstep(0, 0.2, kk), go = sstep(0.12, 1, kk), d = o.drift ?? 160;
    B.position.set(go * d * 0.12, -open * 0.6 - go * 2.5, open * 3 + go * d); B.rotation.set(open * 0.012 + go * 0.03, go * 0.1, go * 0.02);
    chunks.forEach((c, i) => { const tt = clamp((kk - 0.03 - i * 0.008) / 0.22); c.g.visible = kk > 0.02 && tt < 1; c.g.position.set(c.x, -0.3 - (-seaY + 2) * tt * tt, c.z + open * 1.5); c.g.rotation.set(tt * 2.5, tt * 1.7, tt); }); };
  split(0);
  const upd = (t) => { sea.userData.U.uT.value = t; for (const f of floes) { const b = f.userData.bob; f.position.y = b.y0 + Math.sin(t * 0.9 + b.ph) * b.a; } };
  root.userData = { kind: 'shelfBreak', split, piece: B, shelf: A, sea, seaY, fog: FOG, skipTone: [sea], update: upd,
    marks: { piece: V(0, 0, -dep / 2), crack: V(0, 0, -dep), shelf: V(0, 0, -dep - 40) },
    cams: { wide: { p: V(-150, 70, 190), l: V(0, -10, -30) }, crack: { p: V(-30, 9, -dep - 22), l: V(10, -2, -dep + 6) }, sea: { p: V(-40, seaY + 6, 240), l: V(0, -8, -20) }, aerial: { p: V(0, 260, 200), l: V(0, -20, -30) } } };
  upd(0); return root;
}
