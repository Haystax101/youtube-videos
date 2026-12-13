// Narvik, Norway, 20 May 1999 (ep 036 "her heart stopped under the ice for hours", part A) for the Ricks look.
// A sunny late-spring mountain slope above a fjord: a steep snowy slope down into a gully with a frozen stream, a small
// frozen waterfall, white birches with lime buds, snow-capped boulders, spruces, the dark-blue fjord far below with
// jagged white peaks across it; breakable stream ice (cracks, shards, a hole, ice chunks for the shovel smash) and a
// clear-ice window (a face under the ice); the under-ice cutaway (blue rushing water, the ice slab, the hole, a silver
// air pocket, bubbles, light shafts); a bright hospital corridor; skis with boots, poles, a pointed garden shovel,
// the legs-and-skis-out-of-the-hole prop, a heart-monitor strip, and the cast (the young doctor, her two doctor friends,
// mountain rescue in red jackets, a police officer, corridor extras). Same kit as boston1966.js / polar.js: painted
// textures with relief (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard
// materials (tone.js wraps them). 1 unit = 1 m, y up. Every update is a pure function of its arguments.
//
//   import * as NV from '../../prototypes/ricks-look/narvik1999.js';
//   const SL = X.addSet('a_slope', await NV.slope(THREE, {}));   OUTDOOR (env 'day').
//     Set-local: the fall line runs toward +z. The frozen stream runs along x at z = NV.zc(x) (|z - zc| < 1.3 is the
//     channel, ice surface y = NV.yb(x) + 0.02); the slope rises toward -z (~27 deg), the far bank rises a little then
//     drops toward the fjord (water y -246, z > 360) with the opposite mountains at z ~ 900-1300. NV.groundY(x, z) is the
//     snow surface (pure). The waterfall is at x ~ 7.2 (pool x 5.2-6.9); the HOLE at (0, 0, 0); the clear-ice WINDOW
//     at x -7.4 .. -4.6 (open water under clear ice, bed at y -0.7).
//     update(t, s): s.hole = fn(t) -> { crack 0..1, open 0..1, r (m) } (default intact), s.smash = [impact times]
//       (ice chunks fly sideways along +-x from the hole), s.sparkle (0..1, default 1).
//     marks: hole, window, fall (where she lands, the bank lip above the hole), top (skiers' start), pool, falls.
//   const UI = X.addSet('a_under', NV.underIce(THREE, {}));       INDOOR (teal underwater light, head tint blue).
//     Set-local: the cutaway faces +z (camera side, no near bank). Ice underside y 0, slab top y 0.32, snow top 0.62,
//     water to the bed y -1.35; the HOLE gap at x -0.42..0.42; the AIR POCKET centred at marks.pocket (-1.15, 0, -0.1).
//     update(t, s): s.flow (current streak level 0..1, default 1), s.bubbles (fn(t) -> 0..1 or number, default 1),
//       s.breath (fn(t) -> 0..1: bubble bursts from marks.mouth (set it per frame: UI.userData.mouth.copy(world pos))).
//   const CO = X.addSet('a_corridor', NV.corridor(THREE, {}));    INDOOR (bright). Corridor along z (x +-1.6), the far end
//     at z -30, open toward +z; marks: start (0, 0, -9), end (0, 0, 2), doorL / doorR. Windows on the left (-x) wall.
//   Props: NV.skis(T) (one ski with its boot; origin at the boot sole, ski along +z, tip up), NV.pole(T) (origin at the
//     grip, shaft down -y), NV.shovel(T) (origin at the D-grip, shaft along -y, pointed blade at the far end),
//     NV.legsOut(T) (two black-trousered shins with boots and skis sticking up out of a hole; origin at the hole
//     centre, userData.set(t, kick)), NV.ecgStrip(T) (a heart-monitor strip sprite: userData.draw(t, { flatAt, bpm,
//     h })), NV.label (text sprite), NV.inkShield.
//   Cast specs: sheSpec, sheColdSpec (pale-blue skin; o.closed() -> bool draws shut eyes), himSpec, friendSpec,
//     rescuerSpec(i) (0, 1 red jackets; 2 police), nurseSpec, doctorSpec. NV.outfitSHE(T, c): c.userData.dress(t, look)
//     with look 'ski' (red jacket, knitted headband) | 'coat' (white coat, no hat) | 'gown' (pale-blue hospital gown);
//     call after every place / walkTo.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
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
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const ridged = (x, y) => { const a = 1 - Math.abs(2 * vnoise(x, y) - 1), b = 1 - Math.abs(2 * vnoise(x * 2.1 + 3.3, y * 2.1 + 7.7) - 1), c = 1 - Math.abs(2 * vnoise(x * 4.3 + 1.1, y * 4.3 + 5.5) - 1); return a * a * 0.6 + b * b * 0.28 + c * c * 0.12; };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const wrapAt = (w, h, u, v, s, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = u + dx, b = v + dy; if (a + s < 0 || a - s > w || b + s < 0 || b - s > h) continue; f(a, b); } };

// ================================================================ TERRAIN (pure) =====================================
export const zc = (x) => 0.35 * Math.sin(x * 0.09) * sstep(2, 12, Math.abs(x));
const step = (x, ad) => 2.0 * sstep(6.9, 7.5, x) * (1 - sstep(2.2, 7, ad));
export const yb = (x, ad = 0) => -0.025 * x + step(x, ad);
const softplus = (s, k) => k * Math.log(1 + Math.exp(s / k));
// the snow surface of the slope set (set-local); far = false skips the big far mountains
export function groundY(x, z, far = false) {
  const d = z - zc(x), ad = Math.abs(d); let y = yb(x, ad);
  if (d < -1.3) { const u = -d - 1.3, bw = sstep(-30, -22, x) * (1 - sstep(4, 12, x));   // a gentle bench at the top of the run (u 27-33) where the skiers stop
    y += 0.6 * (1 - Math.exp(-3 * u)) + 0.5 * u - 0.38 * bw * (softplus(u - 26.5, 0.8) - softplus(u - 33.5, 0.8)) + 0.35 * Math.max(0, u - 37) + 0.25 * Math.max(0, u - 120); }
  else if (d > 1.3) { const u = d - 1.3; y += 0.5 * (1 - Math.exp(-3 * u)) + 0.12 * u - 0.84 * softplus(u - 10, 3) + 0.84 * softplus(-10, 3); }
  y += (fbm(x * 0.03 + 3, z * 0.03 + 7) - 0.5) * 3.0 * sstep(3, 12, ad) + (fbm(x * 0.11, z * 0.11) - 0.5) * 0.5 * sstep(2, 6, ad);
  if (far) { const ax = Math.abs(x);
    y = Math.max(y, -262);
    y += sstep(240, 700, ax) * (330 + 260 * ridged(x * 0.004 + z * 0.001, z * 0.004)) * sstep(-400, -100, -ax + 2400);
    y += sstep(760, 1080, z) * (330 + 330 * ridged(x * 0.004, z * 0.003 + 4));
    y += sstep(-110, -320, z) * 120 * ridged(x * 0.006, z * 0.006 + 2); }
  return y; }

// ================================================================ MATERIALS ==========================================
// snow in shade reads cold blue (not violet-grey): after lighting, darker pixels are pulled toward a blue of the same level
function blueShade(m, amt = 0.85) { const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { if (prev) prev(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
    `{ float l_ = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); float k_ = 1.0 - smoothstep(0.32, 1.0, l_); outgoingLight = mix(outgoingLight, l_ * vec3(0.7, 0.92, 1.34), k_ * ${amt.toFixed(3)}); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'blueShade' + amt; return m; }
function snowTex(T) { return cache(T, 'nvsnow', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = '#f4f8fd'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, s = 60 + r() * 200, c = ['rgb(200,220,246)', 'rgb(214,230,250)', 'rgb(255,255,255)', 'rgb(222,234,252)'][i % 4], a = 0.12 + r() * 0.18;
    wrapAt(w, h, u, v, s * 1.4, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(p, q, s * 1.4, s * 0.7, 0, 0, TAU); x.fill(); }); }
  for (let i = 0; i < 200; i++) { const u = r() * w, v = r() * h, l = 80 + r() * 240, a = 0.16 + r() * 0.22, lw = 2 + r() * 5, wob = (r() - 0.5) * 14;
    wrapAt(w, h, u + l / 2, v, l, (p, q) => { const path = (c, dy) => { c.beginPath(); c.moveTo(p - l / 2, q + dy); c.bezierCurveTo(p - l / 6, q + wob + dy, p + l / 6, q - wob + dy, p + l / 2, q + dy * 0.5); };
      path(x, 0); x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = lw; x.stroke(); path(x, lw * 0.9); x.strokeStyle = `rgba(150,186,236,${a * 0.55})`; x.lineWidth = lw * 0.8; x.stroke();
      path(hx, 0); hx.strokeStyle = 'rgba(235,235,235,.5)'; hx.lineWidth = lw * 1.6; hx.stroke(); path(hx, lw * 1.2); hx.strokeStyle = 'rgba(70,70,70,.3)'; hx.lineWidth = lw; hx.stroke(); }); }
  for (let i = 0; i < 1600; i++) { const u = r() * w, v = r() * h; x.fillStyle = r() < 0.7 ? `rgba(255,255,255,${0.6 + r() * 0.4})` : `rgba(160,200,245,${0.5 + r() * 0.4})`; x.fillRect(u, v, 1.6, 1.6); }
}, { strength: 1.3, blur: 1.6 })); }
function iceTex(T) { return cache(T, 'nvice', () => K.paint(T, 1024, 512, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = '#8fd4f0'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const u = r() * w, v = r() * h, s = 30 + r() * 120, c = ['rgb(110,196,236)', 'rgb(190,236,250)', 'rgb(80,170,224)', 'rgb(220,246,252)'][i % 4];
    wrapAt(w, h, u, v, s * 1.5, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, rgba(c, 0.5)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(p, q, s * 1.5, s * 0.8, r(), 0, TAU); x.fill(); }); }
  // snow drifts on the ice
  for (let i = 0; i < 12; i++) { const u = r() * w, v = r() * h, s = 24 + r() * 50; wrapAt(w, h, u, v, s * 2, (p, q) => { x.fillStyle = 'rgba(250,253,255,.6)'; x.beginPath(); x.ellipse(p, q, s * 2, s * 0.7, r() * 0.4, 0, TAU); x.fill(); hx.fillStyle = 'rgba(200,200,200,.6)'; hx.beginPath(); hx.ellipse(p, q, s * 2, s * 0.7, 0, 0, TAU); hx.fill(); }); }
  // old hairline cracks and trapped bubbles
  for (let k = 0; k < 18; k++) { let u = r() * w, q = r() * h; x.strokeStyle = 'rgba(70,150,200,.45)'; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(u, q); for (let s = 0; s < 6; s++) { u += (r() - 0.5) * 60; q += (r() - 0.5) * 60; x.lineTo(u, q); } x.stroke(); }
  for (let i = 0; i < 220; i++) { const u = r() * w, v = r() * h, s = 1.5 + r() * 4; x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(u, v, s, 0, TAU); x.fill(); x.strokeStyle = 'rgba(90,160,210,.5)'; x.lineWidth = 1; x.stroke(); }
}, { strength: 0.9, blur: 1.4 })); }
function rockTex(T) { return cache(T, 'nvrock', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(29); x.fillStyle = '#6c7282'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh('#6c7282', 0.8), sh('#6c7282', 1.18), sh('#7a6a62', 1.0)], 0.08, 0.16, 20, 80);
  for (let i = 0; i < 40; i++) { let u = r() * w, v = r() * h; x.strokeStyle = 'rgba(30,30,44,.45)'; x.lineWidth = 2 + r() * 2; hx.strokeStyle = '#303030'; hx.lineWidth = 4; x.beginPath(); hx.beginPath(); x.moveTo(u, v); hx.moveTo(u, v); for (let s = 0; s < 4; s++) { u += (r() - 0.5) * 50; v += 10 + r() * 30; x.lineTo(u, v); hx.lineTo(u, v); } x.stroke(); hx.stroke(); }
  for (let i = 0; i < 30; i++) { const u = r() * w, v = r() * h; x.fillStyle = 'rgba(120,150,90,.35)'; x.beginPath(); x.arc(u, v, 6 + r() * 14, 0, TAU); x.fill(); }   // lichen
}, { strength: 2.0 })); }
function barkTex(T) { return cache(T, 'nvbark', () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, l = 10 + r() * 60, t = 2 + r() * 6; x.fillStyle = r() < 0.6 ? '#2a2628' : '#8a7a70'; x.fillRect(u, v, l, t); hx.fillStyle = '#404040'; hx.fillRect(u, v, l, t); }
  for (let i = 0; i < 30; i++) { const u = r() * w, v = r() * h; x.fillStyle = 'rgba(200,170,140,.4)'; x.fillRect(u, v, 18 + r() * 30, 2); } }, { strength: 1.6 })); }
function waterTex(T, a = '#0e4a78', b = '#2a86c0') { return cache(T, 'nvwater' + a, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(37); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const u = r() * w, v = r() * h, l = 10 + r() * 40; x.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.3})`; x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 3, u + l, v); x.stroke(); } }, { strength: 0.6 })); }

function mats(T) { return cache(T, 'nvmats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const st = snowTex(T);
  const M = {
    snow: blueShade(X(st, { color: '#e2ecf8', roughness: 0.9 })), snowV: blueShade(X(st, { color: '#e2ecf8', vertexColors: true, roughness: 0.95 })), snowP: blueShade(S({ color: '#e6eefa', roughness: 0.9 })),
    ice: blueShade(X(iceTex(T), { color: '#ffffff', roughness: 0.35 }), 0.6), iceSide: blueShade(S({ color: '#9fd8ee', roughness: 0.3 }), 0.5),
    rock: X(rockTex(T), { roughness: 0.95 }), rockD: S({ color: '#4a5060', roughness: 0.9, flatShading: true }),
    bark: X(barkTex(T), { roughness: 0.85 }), twig: S({ color: '#5a3a2e', roughness: 0.9 }),
    bud: S({ color: '#a8d84a', roughness: 0.9, flatShading: true }), budL: S({ color: '#cbe86a', roughness: 0.9, flatShading: true }),
    spruce: S({ color: '#2e6a44', roughness: 0.9, flatShading: true }), spruceD: S({ color: '#21553a', roughness: 0.9, flatShading: true }),
    water: S({ map: waterTex(T).map, color: '#ffffff', roughness: 0.25, metalness: 0.05 }), pool: S({ color: '#0f4f72', roughness: 0.15, metalness: 0.1 }),
    fjord: S({ map: waterTex(T, '#123f88', '#1d5cae').map, color: '#ffffff', roughness: 0.3 }),
    icicle: blueShade(S({ color: '#d8f2fc', roughness: 0.2, emissive: '#5ab0d8', emissiveIntensity: 0.15 }), 0.4),
    red: S({ color: '#d8262a', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.5 }), blue: S({ color: '#1f5fc8', roughness: 0.5 }), white: S({ color: '#f6f6f2', roughness: 0.5 }),
    black: S({ color: '#24222a', roughness: 0.5 }), steel: S({ color: '#c4ccd6', roughness: 0.3, metalness: 0.55 }), chrome: S({ color: '#e8eef4', roughness: 0.15, metalness: 0.8 }),
    wood: S({ color: '#b07a44', roughness: 0.7 }), woodD: S({ color: '#6a4426', roughness: 0.7 }), rubber: S({ color: '#24222a', roughness: 0.85 }),
  }; M.snow.map.repeat.set(1, 1); return M; }); }

// faceted vertex-coloured heightfield (flat shaded, non-indexed): fn(x, z) -> y; col(x, y, z, ny) -> [r, g, b]
function heightfield(T, x0, x1, z0, z1, nx, nz, fn, col, mat, o = {}) { const P = [], Cc = [], U = [], dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, Y = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) Y.push(fn(x0 + i * dx, z0 + j * dz));
  const yAt = (i, j) => Y[j * (nx + 1) + i], a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]];
    if (o.skip && o.skip(x0 + (i + 0.5) * dx, z0 + (j + 0.5) * dz)) continue;
    for (let tri = 0; tri < 2; tri++) { const v = q.slice(tri * 3, tri * 3 + 3).map(([ii, jj]) => [x0 + ii * dx, yAt(ii, jj), z0 + jj * dz]);
      a.set(v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]); b.set(v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]); n.crossVectors(a, b).normalize(); if (n.y < 0) n.negate();
      const cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3, cz = (v[0][2] + v[1][2] + v[2][2]) / 3, c = col ? col(cx, cy, cz, n.y) : [1, 1, 1];
      for (const p of v) { P.push(...p); Cc.push(...c); U.push(p[0] / (o.uv || 8), p[2] / (o.uv || 8)); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  if (o.smooth) { g.computeVertexNormals(); } else g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !!o.cast; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; return m; }
// smooth indexed heightfield (near snow): fn(x, z) -> y
function smoothField(T, x0, x1, z0, z1, nx, nz, fn, mat, o = {}) { const g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, fn(x, z)); uv.setXY(i, x / (o.uv || 7), z / (o.uv || 7)); }
  g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; return m; }

// ================================================================ PIECES =============================================
function rod(T, k, a, b, r, mat, p, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(); const m = k.mesh(new T.CylinderGeometry(r * (o.taper ?? 1), r, L, o.seg ?? 6, 1, false), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, { p, ink: o.ink ?? 'none', cast: o.cast ?? r > 0.02 });
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m; }
// a white birch with black marks, thin twiggy branches and a loose crown of lime spring buds
function birch(T, k, M, p, x, y, z, s = 1, seed = 1) { const r = K.rng(seed), g = k.group(x, y, z, r() * TAU, p), H = (5 + r() * 2.5) * s, lean = (r() - 0.5) * 0.12;
  rod(T, k, [0, -0.3, 0], [lean * H, H, 0], 0.11 * s, M.bark, g, { ink: 'cyl', taper: 0.35, seg: 8, cast: true });
  for (let i = 0; i < 7; i++) { const yy = H * (0.45 + i * 0.075), a = r() * TAU, L = (0.9 + r() * 1.0) * s * (1.1 - i * 0.08), x0 = lean * yy;
    const tip = [x0 + Math.cos(a) * L, yy + L * (0.45 + r() * 0.3), Math.sin(a) * L]; rod(T, k, [x0, yy, 0], tip, 0.03 * s, M.twig, g, { taper: 0.4 });
    for (let j = 0; j < 3; j++) { const q = r() * 0.6 + 0.4, c = [lerp(x0, tip[0], q), lerp(yy, tip[1], q), lerp(0, tip[2], q)];
      k.mesh(new T.IcosahedronGeometry((0.32 + r() * 0.3) * s, 0), r() < 0.5 ? M.bud : M.budL, c[0] + (r() - 0.5) * 0.3, c[1] + 0.15, c[2] + (r() - 0.5) * 0.3, { p: g, ink: 'none', cls: 'silhouette', s: [1.2, 0.8, 1.1] }); } }
  for (let j = 0; j < 4; j++) k.mesh(new T.IcosahedronGeometry((0.45 + r() * 0.3) * s, 0), r() < 0.5 ? M.bud : M.budL, lean * H + (r() - 0.5) * 0.8, H + (r() - 0.2) * 0.6, (r() - 0.5) * 0.8, { p: g, ink: 'none', cls: 'silhouette', s: [1.2, 0.9, 1.1] });
  return g; }
function spruce(T, k, M, p, x, y, z, s = 1, seed = 1) { const r = K.rng(seed), g = k.group(x, y, z, r() * TAU, p), H = (4 + r() * 3) * s;
  k.cyl(0.08 * s, 0.14 * s, H * 0.3, M.twig, 0, H * 0.12, 0, { p: g, seg: 6 });
  for (let i = 0; i < 5; i++) { const yy = H * (0.18 + i * 0.16), R = H * (0.34 - i * 0.06); k.mesh(new T.ConeGeometry(R, H * 0.32, 7), i % 2 ? M.spruce : M.spruceD, 0, yy + H * 0.12, 0, { p: g, cls: 'silhouette', rot: [0, r() * TAU, 0] });
    if (i < 4) k.mesh(new T.ConeGeometry(R * 0.82, H * 0.09, 7), M.snowP, 0, yy + H * 0.2, 0, { p: g, ink: 'none', cls: 'silhouette', rot: [0, r() * TAU, 0] }); }
  k.mesh(new T.ConeGeometry(H * 0.07, H * 0.12, 7), M.snowP, 0, H * 1.0, 0, { p: g, ink: 'none' }); return g; }
function boulder(T, k, M, p, x, y, z, s = 1, seed = 1) { const r = K.rng(seed), g = k.group(x, y, z, r() * TAU, p);
  const geo = new T.DodecahedronGeometry(s, 0), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const v = 1 + (h01(Math.round(pa.getX(i) * 97 + pa.getY(i) * 31 + pa.getZ(i) * 13) + seed) - 0.5) * 0.35; pa.setXYZ(i, pa.getX(i) * v * 1.25, pa.getY(i) * v * 0.8, pa.getZ(i) * v); }
  geo.computeVertexNormals(); k.mesh(geo, M.rock, 0, s * 0.35, 0, { p: g, ink: 'box' });
  k.mesh(new T.SphereGeometry(s * 0.95, 10, 6, 0, TAU, 0, Math.PI / 2), M.snowP, 0, s * 0.62, 0, { p: g, ink: 'none', s: [1.15, 0.42, 0.95] }); return g; }

// ================================================================ THE SLOPE ===========================================
export async function slope(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'narvikSlope'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 99), upd = [], skip = [];
  const WIN = { x0: -7.4, x1: -4.6 };
  // ---- near snow (smooth) and the far land (faceted, vertex coloured) ----
  { const m = M.snow.clone(); m.map = M.snow.map.clone(); m.map.needsUpdate = true; m.normalMap = M.snow.normalMap.clone(); m.normalMap.needsUpdate = true; blueShade(m);
    root.add(smoothField(T, -120, 120, -90, 60, 240, 150, (x, z) => groundY(x, z) - (Math.abs(z - zc(x)) < 1.25 ? (x > WIN.x0 - 0.3 && x < WIN.x1 + 0.3 ? 0.95 : 0.05) : 0), m, { uv: 7 })); }
  { const colF = (x, y, z, ny) => { const sl = 1 - ny, n = fbm(x * 0.01, z * 0.01), snowLine = -150 + n * 90 + (z > 700 ? -40 : 0);
      let c = [0.93, 0.96, 1.0]; if (y < snowLine) c = h01(Math.round(x * 0.1) + Math.round(z * 0.1) * 7) < 0.45 ? [0.42, 0.66, 0.3] : [0.2, 0.42, 0.26];
      if (sl > 0.5 && y > snowLine - 30) c = [0.36, 0.4, 0.52]; else if (sl > 0.36 && y > snowLine) c = [0.66, 0.74, 0.9]; return c; };
    const farM = M.snowV.clone(); farM.emissive.set('#7f98c8'); farM.emissiveIntensity = 0.32; blueShade(farM, 0.7);   // aerial perspective: the far land glows a little sky blue
    root.add(heightfield(T, -2600, 2600, -700, 2200, 200, 110, (x, z) => groundY(x, z, true) - (Math.abs(x) < 118 && z > -88 && z < 58 ? 3.5 : 0), colF, farM, { uv: 60 })); }
  // ---- the fjord ----
  { const f = k.mesh(new T.PlaneGeometry(6000, 1400), M.fjord, 0, -246, 760, { ink: 'none', cast: false, rot: [-Math.PI / 2, 0, 0], keep: true, cls: 'silhouette' }); f.material.map.wrapS = f.material.map.wrapT = T.RepeatWrapping; f.material.map.repeat.set(60, 14); noChk(f); }
  // ---- the frozen stream: an ice ribbon (minus the clear-ice window), the open pool below the falls ----
  { const P = [], U = [], N = 260; for (let i = 0; i < N; i++) { const xa = lerp(-70, 5.2, i / N), xb = lerp(-70, 5.2, (i + 1) / N); if (xb > WIN.x0 && xa < WIN.x1) continue;
      for (const [w0, w1] of [[-1.32, 0], [0, 1.32]]) { const q = [[xa, w0], [xa, w1], [xb, w0], [xb, w0], [xa, w1], [xb, w1]]; for (const [x, w] of q) { P.push(x, yb(x) + 0.02, zc(x) + w); U.push(x / 5, w / 5); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
    const ice = new T.Mesh(g, M.ice); ice.receiveShadow = true; ice.userData.keep = ice.userData.noCheck = true; ice.userData.inkClass = 'silhouette'; root.add(ice);
    // the clear-ice window: dark open water, the bed, a pane of clear ice (transparent, drawn over whoever lies under it)
    const wx = (WIN.x0 + WIN.x1) / 2, wl = WIN.x1 - WIN.x0;
    k.mesh(new T.PlaneGeometry(wl, 2.64), M.pool, wx, yb(wx) - 0.75, zc(wx), { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false, keep: true });
    for (let i = 0; i < 26; i++) k.mesh(new T.IcosahedronGeometry(0.08 + r() * 0.12, 0), M.rock, wx + (r() - 0.5) * wl, yb(wx) - 0.72, zc(wx) + (r() - 0.5) * 2.4, { ink: 'none', cast: false, keep: true, s: [1.3, 0.5, 1] }).userData.noCheck = true;
    for (const sd of [-1, 1]) k.box(wl, 0.8, 0.1, M.rockD, wx, yb(wx) - 0.38, zc(wx) + sd * 1.3, { r: 0.01, cast: false, ink: 'none', keep: true });
    const paneT = canvasTex(T, 1024, 1024, (x, w, h) => { const rr = K.rng(5); x.fillStyle = 'rgba(160,220,245,0.55)'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const u = rr() * w, v = rr() * h, s = 60 + rr() * 160; const gr = x.createRadialGradient(u, v, 0, u, v, s); gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(u - s, v - s, 2 * s, 2 * s); }
      for (let i = 0; i < 12; i++) { let u = rr() * w, v = rr() * h; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(u, v); for (let s = 0; s < 6; s++) { u += (rr() - 0.5) * 120; v += (rr() - 0.5) * 120; x.lineTo(u, v); } x.stroke(); }
      for (let i = 0; i < 160; i++) { const u = rr() * w, v = rr() * h, s = 3 + rr() * 9; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(u, v, s, 0, TAU); x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 30; x.strokeRect(0, 0, w, h); });
    const pane = new T.Mesh(new T.PlaneGeometry(wl, 2.64), new T.MeshBasicMaterial({ map: paneT, transparent: true, depthWrite: false, color: '#ffffff' })); pane.rotation.x = -Math.PI / 2; pane.position.set(wx, yb(wx) + 0.03, zc(wx));
    pane.renderOrder = 5; hidden(pane); root.add(pane); skip.push(pane);
    // the pool below the falls (open, rippling)
    const pool = k.mesh(new T.CircleGeometry(1.4, 24), M.water, 6.05, yb(6.05) - 0.06, zc(6.05), { rot: [-Math.PI / 2, 0, 0], ink: 'none', cast: false, keep: true, s: [1.0, 1.3, 1] });
    upd.push((t) => { pool.material.map.offset.set(t * 0.05, -t * 0.12); }); }
  // ---- the frozen waterfall: a rock step across the gully, icicles, a thin silver sheet of falling water ----
  { const g = k.group(7.25, 0, zc(7.25), 0);
    for (let i = 0; i < 9; i++) { const zz = -2.6 + i * 0.65, ad = Math.abs(zz), top = yb(7.6, ad) + 0.2; k.mesh(new T.DodecahedronGeometry(0.55 + h01(i) * 0.3, 0), M.rock, -0.1 + (h01(i + 4) - 0.5) * 0.3, top * 0.5, zz, { p: g, ink: 'box', s: [0.9, Math.max(0.6, top * 0.75 + 0.6), 1] }); }
    for (let i = 0; i < 26; i++) { const zz = -1.4 + i * 0.11 + (h01(i * 3) - 0.5) * 0.05, L = 0.5 + h01(i * 7) * 1.4; k.mesh(new T.ConeGeometry(0.05 + h01(i) * 0.06, L, 6), M.icicle, -0.62 + h01(i * 5) * 0.12, 2.0 - L / 2, zz, { p: g, ink: 'none', rot: [Math.PI, 0, 0] }); }
    k.mesh(new T.SphereGeometry(1.0, 12, 8, 0, TAU, 0, Math.PI / 2), M.icicle, -0.45, 0, 0.1, { p: g, ink: 'none', s: [0.7, 0.55, 1.4] });
    const fallT = canvasTex(T, 128, 512, (x, w, h) => { x.fillStyle = 'rgba(220,244,255,.75)'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${0.4 + h01(i) * 0.5})`; x.fillRect(h01(i * 3) * w, h01(i * 5) * h, 4 + h01(i) * 8, 40 + h01(i * 9) * 90); } });
    fallT.wrapS = fallT.wrapT = T.RepeatWrapping; const fm = new T.MeshBasicMaterial({ map: fallT, transparent: true, depthWrite: false, side: T.DoubleSide });
    const fall = new T.Mesh(new T.PlaneGeometry(0.42, 2.0), fm); fall.rotation.y = Math.PI / 2; fall.position.set(-0.66, 1.0, -0.15); hidden(fall); g.add(fall); skip.push(fall);
    upd.push((t) => { fallT.offset.y = (t * 1.6) % 1; }); }
  // ---- snow lips along the banks, cut-bank icicles ----
  { const pts = []; for (const sd of [-1, 1]) for (let x = -64; x < 6.6; x += 0.42) { if (x > WIN.x0 - 0.2 && x < WIN.x1 + 0.2 && r() < 0.5) continue; pts.push([x, sd, 0.24 + r() * 0.22, r()]); }
    const IM = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), M.snowP, pts.length), m = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3();
    pts.forEach(([x, sd, s, rr], i) => { const z = zc(x) + sd * (1.36 + rr * 0.1); P.set(x, yb(x, 1.4) + 0.12, z); q.setFromEuler(new T.Euler(0, rr * 3, 0)); S.set(s * 1.6, s * 0.55, s); m.compose(P, q, S); IM.setMatrixAt(i, m); });
    IM.receiveShadow = true; IM.castShadow = false; IM.userData.noCheck = IM.userData.noFit = IM.userData.keep = true; IM.userData.inkClass = 'silhouette'; root.add(IM);
    for (let x = -30; x < 5; x += 0.7) for (const sd of [-1, 1]) { if (r() < 0.45 || (x > -1.8 && x < 1.8)) continue; const L = 0.12 + r() * 0.25; k.mesh(new T.ConeGeometry(0.03, L, 5), M.icicle, x, yb(x) + 0.18 - L / 2 + 0.05, zc(x) + sd * 1.27, { ink: 'none', cast: false, rot: [Math.PI, 0, 0] }); } }
  // ---- boulders, birches, spruces (kept off the skiers' line and the cameras' side of the hole) ----
  const clear = (x, z) => (x > -26 && x < 4 && z > -34 && z < 6) || (x > -9 && x < 9 && z > -3 && z < 14);
  for (let i = 0; i < 70; i++) { const x = -70 + r() * 130, z = -60 + r() * 95; if (clear(x, z) || Math.abs(z - zc(x)) < 1.6) continue; boulder(T, k, M, root, x, groundY(x, z) - 0.15, z, 0.35 + r() * 0.8, i + 3); }
  for (const [x, z, s] of [[-3.2, 1.75, 0.45], [2.4, -1.75, 0.4], [-11.5, 1.9, 0.5], [4.2, 1.9, 0.38], [8.2, -2.2, 0.7], [8.6, 2.3, 0.6], [-14, -1.9, 0.5], [-1.4, -1.85, 0.3]]) boulder(T, k, M, root, x, groundY(x, zc(x) + Math.sign(z) * 1.9) - 0.1, zc(x) + z, s, Math.round(x * 10 + 50));
  // flanking the run (the clear zone), well off her line
  for (const [x, z, sc] of [[-15.8, -22, 1], [-16.5, -15, 0.9], [-15.2, -8, 1.05], [4.6, -18, 0.95], [5.2, -11, 1], [3.8, -25, 0.9], [-17.5, -28, 0.9]]) birch(T, k, M, root, x, groundY(x, z), z, sc, Math.round(600 + x * 7 + z));
  for (const [x, z, sc] of [[-13.6, -12, 0.7], [2.8, -21.5, 0.6], [-14.5, -19, 0.5], [3.4, -7, 0.55], [-12.8, -4.5, 0.6]]) boulder(T, k, M, root, x, groundY(x, z) - 0.1, z, sc, Math.round(700 + x * 3 + z));
  const BIRCH = [[-11, 3.2], [-6.5, 3.6], [-2.5, 8.6], [3.5, 7.8], [9.5, 3.6], [12, -4], [10.5, -9], [14, -15], [-18, 4.2], [-22, 2.8], [-30, -6], [-34, -12], [16, 5], [6, 6.4], [-14, 6.5], [20, -6], [-27, 5.5], [11.5, 9]];
  BIRCH.forEach(([x, z], i) => birch(T, k, M, root, x, groundY(x, z), z, 0.85 + h01(i) * 0.4, 40 + i));
  for (let i = 0; i < 46; i++) { const x = -110 + r() * 220, z = -80 + r() * 140; if (clear(x, z) || Math.abs(z - zc(x)) < 3 || Math.hypot(x, z) < 16) continue; if (r() < 0.55) spruce(T, k, M, root, x, groundY(x, z), z, 0.9 + r() * 0.7, 200 + i); else birch(T, k, M, root, x, groundY(x, z), z, 0.9 + r() * 0.4, 300 + i); }
  // far forests on the green lower slopes (instanced)
  { const pts = []; const rr = K.rng(71); for (let i = 0; i < 9000 && pts.length < 1800; i++) { const x = -2400 + rr() * 4800, z = 120 + rr() * 1500; const y = groundY(x, z, true); if (y < -244 || y > -150 + fbm(x * 0.01, z * 0.01) * 90 - 40) continue; pts.push([x, y, z, 7 + rr() * 9, rr() < 0.4]); }
    for (const lt of [false, true]) { const L = pts.filter(p => p[4] === lt), IM = new T.InstancedMesh(new T.ConeGeometry(0.35, 1, 6), lt ? M.bud : M.spruceD, L.length), m = new T.Matrix4(), P = new T.Vector3(), S = new T.Vector3(), q = new T.Quaternion();
      L.forEach(([x, y, z, s], i) => { P.set(x, y + s * 0.45, z); S.set(s, s, s); m.compose(P, q, S); IM.setMatrixAt(i, m); }); IM.castShadow = false; IM.userData.noCheck = IM.userData.noFit = IM.userData.keep = true; IM.userData.inkClass = 'silhouette'; root.add(IM); } }
  // ---- old ski tracks down the slope (soft blue grooves) ----
  { const tm = new T.MeshStandardMaterial({ color: '#c8daf2', roughness: 0.95 }); blueShade(tm, 0.6);
    for (const [ax, az, bx, bz] of [[-30, -40, -14, -6], [-22, -44, -4, -12], [6, -40, 14, -6]]) for (const off of [-0.11, 0.11]) { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(ax, bx, u) + Math.sin(u * 9) * 1.4 + off, z = lerp(az, bz, u); pts.push([x, groundY(x, z) + 0.025, z]); }
      k.tube(pts, 0.035, tm, { cast: false, segs: 80, radial: 4, s: [1, 0.25, 1] }); } }
  // ---- the hole: crack lines, shards, dark water disc; ice chunks ----
  const HOLE = V(0, yb(0) + 0.02, zc(0)); const HG = new T.Group(); HG.position.copy(HOLE); root.add(HG); keepAll(HG);
  const waterDisc = new T.Mesh(new T.CircleGeometry(1, 14), new T.MeshBasicMaterial({ map: canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, '#04121f'); g.addColorStop(0.7, '#0a2a46'); g.addColorStop(1, '#2a6a9a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(160,220,255,.5)'; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(w / 2 + (i - 2) * 18, h / 2 + (i % 2) * 20 - 10, 20 + i * 12, 0.4, 1.6); x.stroke(); } }), polygonOffset: true, polygonOffsetFactor: -2 })); waterDisc.rotation.x = -Math.PI / 2; waterDisc.position.y = 0.006;
  { const p = waterDisc.geometry.attributes.position; for (let i = 1; i < p.count; i++) { const v = 0.75 + h01(i * 3.7) * 0.4; p.setXY(i, p.getX(i) * v, p.getY(i) * v); } } noChk(waterDisc); HG.add(waterDisc);
  const SHARDS = []; for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU, a1 = (i + 1) / 8 * TAU, s = new T.Shape(); s.moveTo(Math.cos(a0) * 1, Math.sin(a0) * 1); s.lineTo(Math.cos((a0 + a1) / 2) * 1.08, Math.sin((a0 + a1) / 2) * 1.08); s.lineTo(Math.cos(a1) * 1, Math.sin(a1) * 1);
      s.lineTo(Math.cos(a1) * 0.55, Math.sin(a1) * 0.55); s.lineTo(Math.cos((a0 + a1) / 2) * 0.48, Math.sin((a0 + a1) / 2) * 0.48); s.lineTo(Math.cos(a0) * 0.55, Math.sin(a0) * 0.55); s.closePath();
      const geo = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, 0.0, 0);
      const pv = new T.Group(); const am = (a0 + a1) / 2; pv.position.set(Math.cos(am) * 0.5, 0, -Math.sin(am) * 0.5); pv.rotation.y = am; HG.add(pv);
      const m = new T.Mesh(geo, M.iceSide); m.rotation.y = -am; m.position.set(-Math.cos(am) * 0.5 * 0 , 0.0, 0); m.castShadow = true; m.userData.noCheck = true; pv.add(m); pv.userData.am = am; SHARDS.push(pv); }
  // crack ribbons radiating from the hole (drawRange grows with crack)
  const CR = []; { const crm = new T.MeshBasicMaterial({ color: '#1c4f7a', polygonOffset: true, polygonOffsetFactor: -3 }), crw = new T.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -3 });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + h01(i) * 0.4, L = 1.3 + h01(i * 5) * 1.8, n = 8, pts = []; let x = 0, z = 0; for (let j = 0; j <= n; j++) { pts.push([x, z]); const aa = a + (h01(i * 13 + j) - 0.5) * 0.9; x += Math.cos(aa) * L / n; z += Math.sin(aa) * L / n; if (Math.abs(z) > 1.25) z = Math.sign(z) * 1.25; }
      for (const [mat, w, y] of [[crw, 0.075, 0.011], [crm, 0.04, 0.013]]) { const P = []; for (let j = 0; j < n; j++) { const [x0, z0] = pts[j], [x1, z1] = pts[j + 1], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w * (1 - j / n * 0.6), nz = dx / l * w * (1 - j / n * 0.6);
          P.push(x0 - nx, y, z0 - nz, x0 + nx, y, z0 + nz, x1 - nx, y, z1 - nz, x1 - nx, y, z1 - nz, x0 + nx, y, z0 + nz, x1 + nx, y, z1 + nz); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const me = new T.Mesh(g, mat); me.userData.noCheck = me.userData.noFit = true; me.userData.inkClass = 'hidden'; me.castShadow = false; HG.add(me); CR.push({ me, n }); } } }
  // ice chunks (for the shovel smash): 6 per impact, flung sideways along +-x
  const NCH = 30, CHM = new T.InstancedMesh(new T.DodecahedronGeometry(0.09, 0), M.iceSide, NCH); CHM.castShadow = true; CHM.frustumCulled = false; CHM.userData.noCheck = CHM.userData.noFit = CHM.userData.keep = true; CHM.raycast = () => {}; root.add(CHM);
  // snow sparkles on the near slope
  const SPN = 160, spG = new T.PlaneGeometry(0.06, 0.06), spM = new T.MeshBasicMaterial({ map: canvasTex(T, 64, 64, (x) => { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(32, 0); x.lineTo(36, 28); x.lineTo(64, 32); x.lineTo(36, 36); x.lineTo(32, 64); x.lineTo(28, 36); x.lineTo(0, 32); x.lineTo(28, 28); x.closePath(); x.fill(); }), transparent: true, depthWrite: false, toneMapped: false });
  const SP = new T.InstancedMesh(spG, spM, SPN); SP.frustumCulled = false; hidden(SP); SP.raycast = () => {}; root.add(SP); skip.push(SP);
  const spPts = [...Array(SPN)].map((_, i) => { const x = -26 + h01(i * 1.3) * 40, z = -32 + h01(i * 2.7) * 44; return [x, groundY(x, z) + 0.05, z, h01(i * 5.1) * TAU, 1.5 + h01(i * 7.3) * 2]; });
  // birds
  const birds = []; { const bm = new T.MeshStandardMaterial({ color: '#2a2a34', roughness: 0.6, side: T.DoubleSide }), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.32, 0.1, 0.06, 0, 0, 0.18, 0, 0, 0, -0.32, 0.1, 0.06, 0, 0, 0.18], 3)); wg.computeVertexNormals();
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(wg, bm); m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.castShadow = false; root.add(m); birds.push({ m, cx: -10 + (h01(i) - 0.5) * 40, cz: -20 + h01(i * 3) * 30, R: 6 + h01(i * 7) * 8, y: 18 + h01(i * 9) * 10, w: 0.25 + h01(i * 11) * 0.2, ph: h01(i * 13) * TAU }); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const marks = { hole: HOLE.clone(), window: V(-6, yb(-6) + 0.02, zc(-6)), fall: V(0, groundY(0, -1.6), -1.6), top: V(-14, groundY(-14, -26), -26), pool: V(6.05, yb(6.05), zc(6.05)), falls: V(7.25, 2, zc(7.25)) };
  const mm = new T.Matrix4(), qq = new T.Quaternion(), PP = new T.Vector3(), SS = new T.Vector3(), EE = new T.Euler(), inv = new T.Matrix4(), lc = new T.Vector3();
  root.userData = { kind: 'narvikSlope', skipTone: skip, fog: ['#d8e6f4', 160, 3400], marks, cam: null, groundY, zc, yb, WIN, HOLE: HOLE.clone(),
    update(t, s = {}) { for (const f of upd) f(t);
      // the hole
      const H = typeof s.hole === 'function' ? s.hole(t) : (s.hole || { crack: 0, open: 0, r: 0.55 }), cr = H.crack ?? 0, op = H.open ?? 0, R = H.r ?? 0.55;
      CR.forEach(({ me, n }) => { me.geometry.setDrawRange(0, 6 * Math.round(n * clamp(cr))); me.visible = cr > 0.01; me.scale.setScalar(Math.max(0.6, R / 0.55)); });
      waterDisc.visible = op > 0.01; waterDisc.scale.setScalar(Math.max(1e-3, R * (0.6 + 0.4 * op)));
      SHARDS.forEach((pv, i) => { const sc = R; pv.position.set(Math.cos(pv.userData.am) * 0.5 * sc, -0.04 * op - 0.1, -Math.sin(pv.userData.am) * 0.5 * sc); pv.scale.set(sc, 1, sc);
        pv.children[0].rotation.z = 0; pv.rotation.set(0, pv.userData.am, 0); pv.rotateZ(-(0.5 + 0.4 * h01(i)) * op); pv.visible = op > 0.01 || cr > 0.01; });
      // chunks
      const times = s.smash || []; let n = 0;
      for (const t0 of times) { const dt = t - t0; if (dt < 0 || dt > 1.3) continue; for (let j = 0; j < 6 && n < NCH; j++, n++) { const sd = j % 2 ? 1 : -1, sp = 2.2 + h01(t0 * 7 + j) * 1.6, up = 2.4 + h01(t0 * 3 + j) * 1.6;
          PP.set(HOLE.x + sd * (0.4 + sp * dt), HOLE.y + 0.05 + Math.max(0, up * dt - 4.9 * dt * dt), HOLE.z + (h01(j + t0) - 0.7) * 0.6 * dt - 0.1); EE.set(dt * 9 + j, dt * 7, j); qq.setFromEuler(EE); SS.setScalar((0.7 + h01(j * 3) * 0.9) * (1 - sstep(1.0, 1.3, dt))); mm.compose(PP, qq, SS); CHM.setMatrixAt(n, mm); } }
      for (let j = n; j < NCH; j++) { PP.set(0, -50, 0); SS.setScalar(1e-4); mm.compose(PP, qq.identity(), SS); CHM.setMatrixAt(j, mm); } CHM.instanceMatrix.needsUpdate = true;
      // sparkles: twinkle, culled near the lens
      const cam = root.userData.cam; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cam) lc.copy(cam.position).applyMatrix4(inv); else lc.set(0, 5, 30); const amp = s.sparkle ?? 1;
      spPts.forEach(([x, y, z, ph, f], i) => { const tw = Math.max(0, Math.sin(t * f + ph)) ** 6 * amp, dc = Math.hypot(lc.x - x, lc.y - y, lc.z - z); PP.set(x, y, z); qq.setFromEuler(EE.set(0, Math.atan2(lc.x - x, lc.z - z), 0)); SS.setScalar(dc < 3 ? 1e-4 : tw * (0.6 + dc * 0.03)); mm.compose(PP, qq, SS); SP.setMatrixAt(i, mm); }); SP.instanceMatrix.needsUpdate = true;
      for (const B of birds) { const a = t * B.w + B.ph; B.m.position.set(B.cx + Math.cos(a) * B.R, B.y + Math.sin(t * 0.7 + B.ph) * 0.8, B.cz + Math.sin(a) * B.R); B.m.rotation.set(0, -a, 0); const fl = Math.sin(t * 7 + B.ph) * 0.5; B.m.scale.set(1.3, 1.3 + fl, 1.3); } } };
  root.userData.update(0, {});
  return root; }

// ================================================================ UNDER THE ICE (cutaway) ============================
export const LIGHT_UNDER = { tone: { lit: [1.3, 1.5, 1.62], shade: [0.34, 0.56, 0.8], lift: [0.02, 0.05, 0.07], term: 0.22, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [0.8, 0.93, 1.0],
  env: { hemi: ['#bff4ff', '#1d5a7a', 1.35], sun: ['#f0fcff', 2.4], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#3aa6c8', 6, 26], exp: 1.0 } };
function strataTex(T) { return cache(T, 'nvstrata', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(41); let v = 0, i = 0;
  while (v < h) { const bh = 14 + r() * 40, c = ['#e8f8ff', '#bfe8f8', '#9ad8f0', '#d6f2fc', '#86cbea'][i++ % 5]; x.fillStyle = c; x.fillRect(0, v, w, bh); hx.fillStyle = i % 2 ? '#8a8a8a' : '#707070'; hx.fillRect(0, v, w, bh); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(0, v, w, 2); v += bh; }
  for (let k = 0; k < 120; k++) { const u = r() * w, q = r() * h, s = 2 + r() * 5; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(u, q, s, 0, TAU); x.fill(); }
  for (let k = 0; k < 10; k++) { let u = r() * w, q = 0; x.strokeStyle = 'rgba(60,140,200,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, q); for (let s = 0; s < 6; s++) { u += (r() - 0.5) * 20; q += h / 6; x.lineTo(u, q); } x.stroke(); } }, { strength: 1.6 })); }
function earthTex(T) { return cache(T, 'nvearth', () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(43); x.fillStyle = '#6a4a36'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const u = r() * w, v = r() * h, a = 8 + r() * 22, b = 6 + r() * 14; x.fillStyle = ['#8a8a96', '#6a6a78', '#a09a90', '#5a4a40'][i % 4]; x.beginPath(); x.ellipse(u, v, a, b, r(), 0, TAU); x.fill(); x.strokeStyle = 'rgba(20,16,20,.5)'; x.lineWidth = 2; x.stroke();
    const g = hx.createRadialGradient(u, v, 1, u, v, a); g.addColorStop(0, '#e0e0e0'); g.addColorStop(1, '#606060'); hx.fillStyle = g; hx.beginPath(); hx.ellipse(u, v, a, b, 0, 0, TAU); hx.fill(); } }, { strength: 1.8 })); }
function causticTex(T) { return cache(T, 'nvcaus', () => { const t = canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(47); x.strokeStyle = 'rgba(220,255,255,.55)';
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, s = 20 + r() * 40; x.lineWidth = 2 + r() * 4; wrapAt(w, h, u, v, s, (p, q) => { x.beginPath(); for (let k = 0; k <= 6; k++) { const a = k / 6 * TAU + r() * 0.3; const rr = s * (0.7 + r() * 0.4); k ? x.lineTo(p + Math.cos(a) * rr, q + Math.sin(a) * rr) : x.moveTo(p + Math.cos(a) * rr, q + Math.sin(a) * rr); } x.closePath(); x.stroke(); }); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
export function underIce(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'underIce'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 5), skip = [], lamps = [], upd = [];
  const XL = -12, XR = 12, ZB = -1.5, ZF = 1.2, HG = 0.42, IT = 0.32, BED = -1.35;
  const S = (o2) => new T.MeshStandardMaterial({ roughness: 0.8, ...o2 }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const st = strataTex(T), strata = S({ map: st.map, normalMap: st.normalMap, normalScale: NS, roughness: 0.3 }), et = earthTex(T), earth = S({ map: et.map, normalMap: et.normalMap, normalScale: NS, roughness: 0.95 });
  st.map.repeat.set(3, 1); et.map.repeat.set(4, 1);
  // ice slab (two pieces either side of the hole) with its cut front face, a snow layer on top
  for (const [a, b] of [[XL, -HG], [HG, XR]]) { const w = b - a, cx = (a + b) / 2;
    k.box(w, IT, ZF - ZB, strata, cx, IT / 2, (ZF + ZB) / 2, { r: 0.02, cls: 'silhouette' }); k.box(w, 0.3, ZF - ZB, M.snow, cx, IT + 0.15, (ZF + ZB) / 2, { r: 0.06, cls: 'silhouette' });
    for (let x = a + 0.2; x < b - 0.1; x += 0.36) { const L = 0.05 + h01(x * 7) * 0.1; k.mesh(new T.SphereGeometry(0.16 + h01(x * 3) * 0.1, 8, 6), M.iceSide, x, -0.01, -0.4 + h01(x * 11) * 1.2, { ink: 'none', cast: false, s: [1.4, L / 0.16, 1.2] }); } }
  // jagged edges of the hole
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) k.mesh(new T.TetrahedronGeometry(0.12 + h01(i * sd) * 0.06, 0), M.iceSide, sd * (HG - 0.02), IT * (0.2 + i * 0.22), ZF - 0.1 - i * 0.6, { ink: 'box', cast: false });
  // the bed: earth band, pebbles; the back bank (rocks, dark-blue), a deep-water backdrop
  k.box(XR - XL, 0.7, ZF - ZB + 0.6, earth, 0, BED - 0.35, (ZF + ZB) / 2 - 0.3, { r: 0.02, cls: 'silhouette' });
  { const pts = []; for (let i = 0; i < 260; i++) pts.push([XL + r() * (XR - XL), ZB + r() * (ZF - ZB), 0.06 + r() * 0.13, r()]);
    const cols = ['#8a8a96', '#a8907a', '#6a7a8a', '#c4b8a0', '#5a6a7a'], IMs = cols.map(c => { const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), S({ color: c, roughness: 0.6 }), pts.length); m.count = 0; return m; }), m4 = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), Sc = new T.Vector3();
    pts.forEach(([x, z, s, c], i) => { const IM = IMs[i % cols.length]; P.set(x, BED + s * 0.35, z); q.setFromEuler(new T.Euler(0, c * 6, 0)); Sc.set(s * 1.3, s * 0.6, s); m4.compose(P, q, Sc); IM.setMatrixAt(IM.count++, m4); });
    IMs.forEach(m => { m.castShadow = false; m.receiveShadow = true; m.userData.noCheck = m.userData.noFit = m.userData.keep = true; root.add(m); }); }
  for (let i = 0; i < 22; i++) { const x = XL + i * 1.1 + r() * 0.5, s = 0.4 + r() * 0.5; k.mesh(new T.DodecahedronGeometry(s, 0), M.rockD, x, BED + s * 0.6 + r() * 0.6, ZB - 0.1 + r() * 0.2, { ink: 'box', cast: false, s: [1.2, 0.9 + r() * 0.6, 0.7] }); }
  { const bt = canvasTex(T, 256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a6f0fa'); g.addColorStop(0.4, '#3cbde0'); g.addColorStop(1, '#1670a8'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const bd = new T.Mesh(new T.PlaneGeometry(40, -BED + 0.6), new T.MeshBasicMaterial({ map: bt, fog: false })); bd.position.set(0, (BED - 0.6) / 2 - 0.02, ZB - 1.0); hidden(bd); root.add(bd); skip.push(bd); }
  // the air pocket: a silver lens under the ice (air seen from below the water mirrors the light)
  const PK = V(-1.15, 0, -0.1), pocketM = new T.MeshBasicMaterial({ fog: false, color: '#ffffff', map: canvasTex(T, 256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, '#f2fbff'); g.addColorStop(0.42, '#b8d4e4'); g.addColorStop(0.5, '#7fa6c0'); g.addColorStop(1, '#7fa6c0'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) x.fillRect(i * 43 + 8, 0, 10 + (i % 3) * 6, h * 0.46); }) }); pocketM.emissiveIntensity = 0;
  const pocket = new T.Mesh(new T.SphereGeometry(1, 28, 12, 0, TAU, Math.PI / 2, Math.PI / 2), pocketM); pocket.position.copy(PK).add(V(0, 0.005, 0)); pocket.scale.set(0.62, 0.2, 0.55); pocket.userData.keep = true; pocket.userData.noCheck = true; root.add(pocket); skip.push(pocket);
  const rim = new T.Mesh(new T.TorusGeometry(1, 0.035, 6, 32), new T.MeshBasicMaterial({ color: '#ffffff' })); rim.rotation.x = Math.PI / 2; rim.scale.set(0.62, 0.55, 1); rim.position.copy(PK).add(V(0, -0.005, 0)); hidden(rim); root.add(rim); skip.push(rim);
  // light shafts from the hole, the front water tint, caustics
  const shaftM = new T.MeshBasicMaterial({ map: canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.5, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
  const shafts = []; for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.5 + i * 0.2, 1.6), shaftM); m.position.set(0.1 * i - 0.05, -0.8, -0.3 + i * 0.4); m.rotation.z = -0.18 + i * 0.1; hidden(m); root.add(m); shafts.push(m); skip.push(m); }
  { const tm = new T.MeshBasicMaterial({ color: '#4ac8e6', transparent: true, opacity: 0.16, depthWrite: false, fog: false }), tint = new T.Mesh(new T.PlaneGeometry(XR - XL, -BED), tm); tint.position.set(0, BED / 2, ZF + 0.02); tint.renderOrder = 4; hidden(tint); root.add(tint); skip.push(tint);
    const lineM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, fog: false }); for (const [y, h] of [[-0.015, 0.03], [BED + 0.02, 0.03]]) { const l = new T.Mesh(new T.PlaneGeometry(XR - XL, h), lineM); l.position.set(0, y, ZF + 0.03); hidden(l); root.add(l); skip.push(l); } }
  const caus = causticTex(T), cm = new T.MeshBasicMaterial({ map: caus, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0.55 }), cpl = new T.Mesh(new T.PlaneGeometry(XR - XL, ZF - ZB), cm);
  cpl.rotation.x = -Math.PI / 2; cpl.position.set(0, BED + 0.12, (ZF + ZB) / 2); caus.repeat.set(12, 1.4); hidden(cpl); root.add(cpl); skip.push(cpl);
  // rushing-water streaks and bubbles (instanced, pure functions of t)
  const NST = 60, stM = new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.5, depthWrite: false, fog: false }), ST = new T.InstancedMesh(new T.PlaneGeometry(1, 0.018), stM, NST); hidden(ST); ST.frustumCulled = false; root.add(ST); skip.push(ST);
  const NB = 70, bbT = canvasTex(T, 64, 64, (x) => { x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); x.arc(32, 32, 24, 0, TAU); x.stroke(); x.fillStyle = 'rgba(255,255,255,.35)'; x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(24, 24, 6, 0, TAU); x.fill(); });
  const BB = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: bbT, transparent: true, depthWrite: false, fog: false }), NB); hidden(BB); BB.frustumCulled = false; root.add(BB); skip.push(BB);
  // above the ice: the far bank of snow, birches
  { const BL = 9, th = 0.3, ytop = IT + 0.3; k.mesh(new T.BoxGeometry(XR - XL + 6, 0.8, BL), M.snow, 0, ytop - 0.4 * Math.cos(th) + (BL / 2) * Math.sin(th), ZB - 0.05 - (BL / 2) * Math.cos(th), { rot: [th, 0, 0], cls: 'silhouette' });
    for (let i = 0; i < 9; i++) { const x = XL - 1 + i * 3.1 + r() * 1.2, d = 2.2 + r() * 2.5; if (Math.abs(x) < 2) continue; k.mesh(new T.DodecahedronGeometry(0.35 + r() * 0.3, 0), M.rockD, x, ytop + d * Math.tan(th) + 0.05, ZB - d, { ink: 'box', cast: false, s: [1.3, 0.7, 1] }); }
    for (let i = 0; i < 7; i++) { const x = XL + 1 + i * 3.6 + r() * 1.5, d = 7 + r() * 1.5; birch(T, k, M, root, x, ytop + d * Math.tan(th) - 0.1, ZB - d, 0.6, 500 + i); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  const sunDir = V(0.25, 1, 0.45).normalize(), mouth = V(0, -50, 0);
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), P4 = new T.Vector3(), S4 = new T.Vector3(), E4 = new T.Euler(), inv = new T.Matrix4(), lc = new T.Vector3(), lm = new T.Vector3();
  root.userData = { indoor: true, kind: 'underIce', light: JSON.parse(JSON.stringify(LIGHT_UNDER)), sunDir, lamps, skipTone: skip, fog: LIGHT_UNDER.env.fog, noClouds: true, cam: null, mouth,
    marks: { hole: V(0, 0, 0), pocket: PK.clone(), bed: V(0, BED, 0), front: V(0, -0.6, ZF) },
    update(t, s = {}) { caus.offset.set(-t * 0.18, t * 0.05); const fl = s.flow ?? 1; cm.opacity = 0.55;
      shafts.forEach((m, i) => { m.material.opacity = 0.3; m.scale.x = 1 + 0.15 * Math.sin(t * 1.3 + i); });
      pocketM.color.setScalar(0.94 + 0.06 * Math.sin(t * 3.1));
      const cam = root.userData.cam; root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); if (cam) lc.copy(cam.position).applyMatrix4(inv); else lc.set(0, -0.5, 4);
      for (let i = 0; i < NST; i++) { const sp = 1.6 + h01(i) * 1.6, L = 0.4 + h01(i * 3) * 0.9, x = XR - (((t * sp + h01(i * 5) * 24) % 24 + 24) % 24), y = BED + 0.15 + h01(i * 7) * (-BED - 0.35), z = ZB + 0.3 + h01(i * 9) * (ZF - ZB - 0.4);
        P4.set(x, y + Math.sin(t * 2 + i) * 0.02, z); q4.identity(); S4.set(L * fl, 1, 1); if (Math.hypot(lc.x - x, lc.y - y, lc.z - z) < 1.0) S4.setScalar(1e-4); m4.compose(P4, q4, S4); ST.setMatrixAt(i, m4); } ST.instanceMatrix.needsUpdate = true;
      const bl = typeof s.bubbles === 'function' ? s.bubbles(t) : (s.bubbles ?? 1), br = typeof s.breath === 'function' ? s.breath(t) : (s.breath ?? 0); lm.copy(mouth).applyMatrix4(inv);
      for (let i = 0; i < NB; i++) { const own = i < 22, life = own ? 1.1 : 3.2, ph = h01(i * 1.7) * life, a = ((t + ph) % life + life) % life, born = t - a, k2 = a / life;
        let x, y, z, sz; if (own) { const on = typeof s.breath === 'function' ? s.breath(born) : br; x = lm.x + Math.sin(i * 2.1 + a * 5) * 0.06 - a * 0.25; y = lm.y + a * 0.5; z = lm.z + 0.05; sz = on > 0.05 && y < -0.02 ? (0.03 + h01(i) * 0.04) * on : 1e-4; }
        else { x = XL + h01(i * 3.3) * (XR - XL) - a * 0.8; y = BED + 0.1 + a * 0.5 + h01(i * 7) * 0.3; z = ZB + 0.2 + h01(i * 5) * (ZF - ZB - 0.3); sz = y < -0.03 ? (0.025 + h01(i * 2) * 0.05) * bl : 1e-4; }
        P4.set(x, y, z); q4.setFromEuler(E4.set(0, Math.atan2(lc.x - x, lc.z - z), 0)); S4.setScalar(Math.max(1e-4, sz * 2)); m4.compose(P4, q4, S4); BB.setMatrixAt(i, m4); } BB.instanceMatrix.needsUpdate = true;
      for (const f of upd) f(t); } };
  root.userData.update(0, {});
  return root; }

// ================================================================ HOSPITAL CORRIDOR ===================================
export const LIGHT_HOSP = { tone: { lit: [1.62, 1.6, 1.54], shade: [0.66, 0.72, 0.86], lift: [0.03, 0.03, 0.036], term: 0.2, lambert: 0.25, sideK: 0.88, spec: 0.3 }, head: [1, 1, 0.98],
  env: { hemi: ['#f6fbff', '#a8b4c4', 1.25], sun: ['#fff6e4', 2.6], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#eef4f8', 26, 110], exp: 1.0 } };
function viewTex(T) { return cache(T, 'nvview', () => canvasTex(T, 512, 768, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, '#3f86e0'); g.addColorStop(1, '#cfeaff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.95)'; for (const [cx, cy, s] of [[120, 110, 0.9], [380, 80, 1.1]]) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(cx + (i - 2) * 40 * s, cy + Math.abs(i - 2) * 8 * s, (42 - Math.abs(i - 2) * 9) * s, 0, TAU); x.fill(); }
  const peaks = [[0, 420], [70, 300], [130, 360], [200, 250], [280, 340], [350, 270], [430, 330], [512, 290], [512, 520], [0, 520]]; x.fillStyle = '#8aa4c8'; x.beginPath(); peaks.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.fill();
  x.fillStyle = '#f6faff'; x.beginPath(); [[60, 312], [70, 300], [85, 318], [190, 262], [200, 250], [215, 266], [340, 282], [350, 270], [366, 286]].forEach(([u, v], i) => { if (i % 3 === 0) x.moveTo(u, v); else x.lineTo(u, v); }); x.fill();
  x.fillStyle = '#1d5cae'; x.fillRect(0, 500, w, 70); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % w, 510 + (i * 13) % 50, 20, 2);
  x.fillStyle = '#4f8a40'; x.fillRect(0, 570, w, 200); for (let i = 0; i < 14; i++) { x.fillStyle = i % 2 ? '#2f6a3a' : '#5a9a48'; x.beginPath(); x.arc((i * 41) % w, 600 + (i % 3) * 30, 40, 0, TAU); x.fill(); }
  x.fillStyle = '#f2ece0'; x.fillRect(300, 610, 150, 160); x.fillStyle = '#c8402e'; x.beginPath(); x.moveTo(290, 610); x.lineTo(375, 560); x.lineTo(460, 610); x.fill(); })); }
function signTex(T, text, sub) { return canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#f8fbff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, 40, h); x.fillStyle = '#1f3a6a'; x.font = '800 110px Poppins, Arial'; x.textBaseline = 'middle'; x.fillText(text, 80, h * 0.42);
  if (sub) { x.font = '700 54px Poppins, Arial'; x.fillStyle = '#4a6a8a'; x.fillText(sub, 82, h * 0.8); } x.strokeStyle = '#1f3a6a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); }); }
export function corridor(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'corridor99'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 9), skip = [], lamps = [];
  const W = 3.2, H = 2.9, Z0 = -30, Z1 = 6, L = Z1 - Z0, ZC = (Z0 + Z1) / 2, S = (o2) => new T.MeshStandardMaterial({ roughness: 0.6, ...o2 });
  const floorT = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(3); x.fillStyle = '#c8d6e2'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = rr() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(90,110,140,.25)'; x.fillRect(rr() * w, rr() * h, 3, 3); }
    x.fillStyle = 'rgba(80,100,130,.35)'; for (let u = 0; u < w; u += 128) { x.fillRect(u, 0, 2, h); x.fillRect(0, u, w, 2); hx.fillStyle = '#606060'; hx.fillRect(u, 0, 2, h); hx.fillRect(0, u, w, 2); } }, { strength: 0.5 });
  floorT.map.repeat.set(W / 2, L / 2); floorT.normalMap.repeat.set(W / 2, L / 2);
  const floor = S({ map: floorT.map, normalMap: floorT.normalMap, roughness: 0.22, metalness: 0.05 }), wall = S({ color: '#f6f4ee', roughness: 0.7 }), dado = S({ color: '#4fb8b0', roughness: 0.5 }), rail = S({ color: '#c8925a', roughness: 0.45 }), door = S({ color: '#d8b07a', roughness: 0.5 }), frame = S({ color: '#e8ecf0', roughness: 0.45 }), glass = S({ color: '#9cc8e8', roughness: 0.08, metalness: 0.3, emissive: '#6aa8d8', emissiveIntensity: 0.25 });
  k.box(W, 0.1, L, floor, 0, -0.05, ZC, { r: 0, cls: 'silhouette' });
  k.box(0.6, 0.012, L, S({ color: '#2f9a9a', roughness: 0.4 }), 0.55, 0.006, ZC, { r: 0, cast: false, ink: 'none' });
  k.box(W, 0.2, L, wall, 0, H + 0.1, ZC, { r: 0, cls: 'silhouette' }); k.box(W + 0.4, H, 0.2, wall, 0, H / 2, Z0, { r: 0, cls: 'silhouette' });
  for (const sd of [-1, 1]) { k.box(0.2, H - 1.0, L, wall, sd * (W / 2 + 0.1), 1.0 + (H - 1.0) / 2, ZC, { r: 0, cls: 'silhouette' }); k.box(0.2, 1.0, L, dado, sd * (W / 2 + 0.1), 0.5, ZC, { r: 0, cls: 'silhouette' });
    k.box(0.08, 0.07, L, rail, sd * (W / 2 - 0.06), 0.95, ZC, { r: 0.02 }); k.box(0.05, 0.12, L, frame, sd * (W / 2 - 0.02), 0.06, ZC, { r: 0.01 }); }
  // ceiling light panels, lamps
  const panel = S({ color: '#ffffff', emissive: '#fffaf0', emissiveIntensity: 1.2 });
  for (let z = Z0 + 2; z < Z1; z += 3) { k.box(0.9, 0.04, 1.4, panel, 0, H - 0.02, z, { r: 0.005, cast: false, ink: 'none' }); const Lt = new T.PointLight('#fff8ec', 1.6, 7, 1.5); Lt.position.set(0, H - 0.4, z); Lt.userData.k = 1.6; root.add(Lt); lamps.push(Lt); }
  // left wall: big sunny windows with the fjord view and sun patches on the floor
  const vt = viewTex(T), sunPatch = new T.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.35, depthWrite: false, fog: false });
  for (let z = Z0 + 3; z < Z1 - 1; z += 4.5) { const v = k.mesh(new T.PlaneGeometry(2.2, 1.5), new T.MeshBasicMaterial({ map: vt, fog: false, toneMapped: false }), -W / 2 + 0.005, 1.75, z, { rot: [0, Math.PI / 2, 0], ink: 'none', cast: false }); hidden(v); skip.push(v);
    for (const [ww, hh, yy, zz] of [[2.4, 0.1, 2.55, 0], [2.4, 0.12, 0.98, 0], [0.1, 1.6, 1.75, -1.15], [0.1, 1.6, 1.75, 1.15], [0.06, 1.5, 1.75, 0]]) k.box(0.12, hh, ww === 2.4 ? 2.4 : 0.1, frame, -W / 2 + 0.03, yy, z + zz, { r: 0.01 });
    k.box(0.3, 0.05, 2.4, frame, -W / 2 + 0.12, 0.98, z, { r: 0.01 });
    const sp = new T.Mesh(new T.PlaneGeometry(1.3, 2.0), sunPatch); sp.rotation.set(-Math.PI / 2, 0, 0.25); sp.position.set(-W / 2 + 0.85, 0.008, z + 0.4); hidden(sp); root.add(sp); skip.push(sp); }
  // right wall: doors with windows and number plaques, a notice board, an extinguisher
  for (let z = Z0 + 4.5; z < Z1 - 1; z += 4.5) { const g = k.group(W / 2, 0, z, -Math.PI / 2);
    k.box(1.2, 2.2, 0.08, frame, 0, 1.1, -0.02, { p: g, r: 0.01 }); k.box(1.05, 2.1, 0.06, door, 0, 1.05, 0.02, { p: g, r: 0.01 }); k.box(0.2, 0.7, 0.02, glass, 0.25, 1.5, 0.06, { p: g, r: 0.005 });
    k.box(0.04, 0.04, 0.16, M.steel, -0.38, 1.0, 0.1, { p: g, r: 0.01 }); k.box(0.3, 0.12, 0.02, S({ color: '#1f3a6a' }), 0.0, 2.35, 0.04, { p: g, r: 0.005 }); }
  { const g = k.group(W / 2, 0, -6.8, -Math.PI / 2); k.box(1.2, 0.8, 0.04, S({ color: '#c89a5a', roughness: 0.9 }), 0, 1.55, 0.02, { p: g, r: 0.01 }); for (let i = 0; i < 6; i++) k.box(0.22, 0.28, 0.005, S({ color: ['#ffffff', '#fff2a8', '#d8f0ff', '#ffd8d8'][i % 4] }), -0.42 + (i % 3) * 0.42, 1.72 - Math.floor(i / 3) * 0.36, 0.05, { p: g, r: 0, rot: [0, 0, (h01(i) - 0.5) * 0.2] });
    k.cyl(0.08, 0.08, 0.5, M.red, -0.9, 0.62, 0.12, { p: g, seg: 12 }); k.box(0.06, 0.12, 0.06, M.black, -0.9, 0.93, 0.12, { p: g, r: 0.01 }); }
  // hanging signs, benches, plants, a parked trolley bed
  for (const [z, t1, t2] of [[-4, 'RADIOLOGI', '→  RONTGEN'], [-14, 'AKUTT', '←  INTENSIV'], [-23, 'KIRURGI', '']]) { const sg = k.mesh(new T.PlaneGeometry(1.4, 0.35), new T.MeshStandardMaterial({ map: signTex(T, t1, t2), roughness: 0.6 }), 0, 2.45, z, { ink: 'box', cast: false });
    const bk = k.box(1.44, 0.38, 0.03, frame, 0, 2.45, z - 0.02, { r: 0.01 }); k.cyl(0.01, 0.01, 0.3, M.steel, -0.5, 2.75, z, { seg: 6 }); k.cyl(0.01, 0.01, 0.3, M.steel, 0.5, 2.75, z, { seg: 6 }); }
  const bench = (z) => { const g = k.group(-W / 2 + 0.35, 0, z, Math.PI / 2); k.box(1.4, 0.06, 0.42, S({ color: '#2f6fb0' }), 0, 0.45, 0, { p: g, r: 0.02 }); k.box(1.4, 0.4, 0.05, S({ color: '#2f6fb0' }), 0, 0.72, -0.2, { p: g, r: 0.02 }); for (const sx of [-0.6, 0.6]) k.box(0.05, 0.45, 0.38, M.steel, sx, 0.22, 0, { p: g, r: 0.01 }); };
  bench(-10.5); bench(-19.5);
  const plant = (x, z) => { const g = k.group(x, 0, z, r() * TAU); k.cyl(0.2, 0.15, 0.4, S({ color: '#e8e2d4' }), 0, 0.2, 0, { p: g, seg: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.mesh(new T.IcosahedronGeometry(0.22, 0), M.spruce, Math.cos(a) * 0.18, 0.62 + (i % 3) * 0.14, Math.sin(a) * 0.18, { p: g, ink: 'none', cls: 'silhouette', s: [1, 1.5, 1] }); } };
  plant(-W / 2 + 0.3, -1.6); plant(W / 2 - 0.3, -12.2); plant(-W / 2 + 0.3, -16); plant(W / 2 - 0.3, -25.5);
  { const g = k.group(W / 2 - 0.45, 0, -16.5, 0); k.box(0.7, 0.12, 2.0, S({ color: '#ffffff' }), 0, 0.82, 0, { p: g, r: 0.05 }); k.box(0.72, 0.05, 2.02, M.steel, 0, 0.74, 0, { p: g, r: 0.01 }); k.box(0.66, 0.1, 0.5, S({ color: '#9fd0f0' }), 0, 0.92, -0.7, { p: g, r: 0.04 });
    for (const sx of [-0.3, 0.3]) for (const sz of [-0.9, 0.9]) { k.cyl(0.02, 0.02, 0.7, M.steel, sx, 0.4, sz, { p: g, seg: 6 }); k.sph(0.05, M.black, sx, 0.05, sz, { p: g }); } }
  // double doors at the far end with round windows
  for (const sx of [-0.62, 0.62]) { k.box(1.2, 2.3, 0.08, S({ color: '#5ab0c8' }), sx, 1.15, Z0 + 0.14, { r: 0.01 }); k.mesh(new T.CircleGeometry(0.2, 20), glass, sx, 1.6, Z0 + 0.19, { ink: 'none', cast: false }); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  return Object.assign(root, { userData: { indoor: true, kind: 'corridor', light: JSON.parse(JSON.stringify(LIGHT_HOSP)), sunDir: V(-0.6, 0.75, 0.3).normalize(), lamps, skipTone: skip, fog: LIGHT_HOSP.env.fog, noClouds: true,
    marks: { start: V(0, 0, -9), end: V(0, 0, 2), doorR: V(W / 2 - 0.2, 0, -7.5), doorL: V(-W / 2 + 0.2, 0, -12) }, update: () => {} } }); }

// ================================================================ PROPS ===============================================
// one ski with its boot: origin at the boot sole, ski along +z (tip at +z curls up), boot on top
export function skis(T, o = {}) { const g = new T.Group(); g.name = 'ski'; const k = makeKit(T, g), M = mats(T), top = new T.MeshStandardMaterial({ color: o.color || '#ffd21c', roughness: 0.4 }), side = new T.MeshStandardMaterial({ color: o.side || '#d8262a', roughness: 0.45 });
  const s = new T.Shape(); s.moveTo(-0.82, 0); s.lineTo(0.66, 0); s.quadraticCurveTo(0.86, 0.0, 0.93, 0.12); s.lineTo(0.9, 0.14); s.quadraticCurveTo(0.84, 0.03, 0.66, 0.025); s.lineTo(-0.82, 0.025); s.closePath();
  const geo = new T.ExtrudeGeometry(s, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 8 }); geo.translate(0, -0.026, -0.0375); geo.rotateY(-Math.PI / 2);
  k.mesh(geo, top, 0, 0, 0, { ink: 'box' }); k.box(0.079, 0.008, 1.5, side, 0, -0.024, -0.08, { r: 0.002, cast: false });
  k.box(0.02, 0.003, 1.0, new T.MeshStandardMaterial({ color: '#1f5fc8', roughness: 0.4 }), 0, 0.0, 0.05, { r: 0, cast: false, ink: 'none' });
  // binding + boot (chunky 90s plastic boot: white shell, red buckles)
  k.box(0.09, 0.03, 0.34, M.black, 0, 0.012, 0.0, { r: 0.008 }); const boot = new T.MeshStandardMaterial({ color: o.boot || '#f4f4f0', roughness: 0.35 });
  k.box(0.11, 0.1, 0.3, boot, 0, 0.07, 0.0, { r: 0.03 }); k.box(0.1, 0.2, 0.14, boot, 0, 0.2, -0.06, { r: 0.03 }); for (let i = 0; i < 3; i++) k.box(0.115, 0.018, 0.05, M.red, 0, 0.1 + i * 0.07, -0.02 + (i ? -0.06 : 0.06), { r: 0.005, cast: false });
  noChk(g); return g; }
export function pole(T) { const g = new T.Group(); g.name = 'pole'; const k = makeKit(T, g), M = mats(T); k.cyl(0.011, 0.009, 1.2, M.chrome, 0, -0.6, 0, { seg: 8 }); k.cyl(0.022, 0.02, 0.16, M.black, 0, -0.04, 0, { seg: 10 });
  k.cyl(0.06, 0.06, 0.012, new T.MeshStandardMaterial({ color: '#d8262a', roughness: 0.5 }), 0, -1.08, 0, { seg: 12 }); noChk(g); return g; }
// pointed garden shovel: origin at the D-grip, shaft along -y, the blade's point at y -1.42
export function shovel(T) { const g = new T.Group(); g.name = 'shovel'; const k = makeKit(T, g), M = mats(T);
  k.cyl(0.018, 0.018, 0.12, M.black, 0, 0, 0, { seg: 8, rot: [0, 0, Math.PI / 2] }); for (const sx of [-1, 1]) k.box(0.02, 0.1, 0.03, M.black, sx * 0.06, -0.06, 0, { r: 0.008, rot: [0, 0, sx * 0.35] });
  k.cyl(0.02, 0.022, 0.95, M.wood, 0, -0.6, 0, { seg: 10 });
  k.cyl(0.03, 0.026, 0.12, M.steel, 0, -1.08, 0, { seg: 10 });
  const s = new T.Shape(); s.moveTo(-0.12, 0); s.lineTo(0.12, 0); s.lineTo(0.12, -0.2); s.quadraticCurveTo(0.08, -0.3, 0, -0.32); s.quadraticCurveTo(-0.08, -0.3, -0.12, -0.2); s.closePath();
  const bg = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }); k.mesh(bg, M.chrome, 0, -1.12, 0, { ink: 'box' }); noChk(g); return g; }
// two shins with boots and skis sticking up out of a hole (origin at the hole centre on the ice); set(t, kick)
export function legsOut(T, o = {}) { const g = new T.Group(); g.name = 'legsOut'; const tr = new T.MeshStandardMaterial({ color: '#25242e', roughness: 0.7 }); const k = makeKit(T, g), parts = [];
  for (const sd of [-1, 1]) { const p = new T.Group(); g.add(p); const kp = makeKit(T, p); kp.cyl(0.075, 0.08, 0.5, tr, 0, 0.12, 0, { seg: 10 }); const sk = skis(T, o); sk.rotation.set(Math.PI / 2 + 0.25, 0, 0); sk.position.set(0, 0.42, 0); p.add(sk);
    p.position.set(sd * 0.13, 0, 0); parts.push({ p, sd }); }
  noChk(g); g.userData.set = (t, kick = 0) => { parts.forEach(({ p, sd }, i) => { const w = kick * Math.sin(t * 9 + i * 2.1); p.rotation.set(-0.35 + 0.1 * w, 0, sd * (0.32 + 0.08 * w)); }); g.updateMatrixWorld(true); };
  g.userData.set(0, 0); return g; }
// heart-monitor strip (sprite, depthTest off): draw(t, { flatAt, bpm, h, color }) -> redraws the scrolling trace
export function ecgStrip(T, o = {}) { const c = document.createElement('canvas'); c.width = 768; c.height = 256; const x = c.getContext('2d'); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false })); spr.renderOrder = 60; spr.userData.noCheck = spr.userData.noFit = true; spr.userData.inkClass = 'hidden';
  const base = o.h ?? 0.3; spr.userData.base = new T.Vector3(base * 3, base, 1); spr.scale.copy(spr.userData.base); let last = '';
  spr.userData.draw = (t, q = {}) => { const flatAt = q.flatAt ?? -1, bpm = q.bpm ?? 72, W = c.width, H = c.height, key = Math.round(t * 30) + '|' + flatAt + '|' + bpm; if (key === last) return; last = key;
    x.clearRect(0, 0, W, H); x.fillStyle = '#0f1e26'; x.strokeStyle = INK; x.lineWidth = 14; x.beginPath(); x.roundRect(8, 8, W - 16, H - 16, 40); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(60,200,140,.18)'; x.lineWidth = 2; for (let u = 40; u < W; u += 40) { x.beginPath(); x.moveTo(u, 24); x.lineTo(u, H - 24); x.stroke(); } for (let v = 40; v < H; v += 40) { x.beginPath(); x.moveTo(24, v); x.lineTo(W - 24, v); x.stroke(); }
    const flat = flatAt >= 0 && t >= flatAt, col = flat ? '#ff4a3a' : '#4af08a', y0 = H * 0.56, span = 2.6, xs = (s) => 40 + (s / span) * (W - 190);
    x.strokeStyle = col; x.lineWidth = 9; x.shadowColor = col; x.shadowBlur = 16; x.beginPath();
    for (let i = 0; i <= 260; i++) { const s = i / 260 * span, tt = t - span + s, ph = ((tt * bpm / 60) % 1 + 1) % 1; let y = 0; const alive = flatAt < 0 || tt < flatAt;
      if (alive) { if (ph > 0.1 && ph < 0.14) y = -0.12 * Math.sin((ph - 0.1) / 0.04 * Math.PI); else if (ph > 0.2 && ph < 0.23) y = 0.1 * ((ph - 0.2) / 0.03); else if (ph >= 0.23 && ph < 0.26) y = 0.1 - 0.95 * ((ph - 0.23) / 0.03); else if (ph >= 0.26 && ph < 0.3) y = -0.85 + 1.05 * ((ph - 0.26) / 0.04); else if (ph >= 0.3 && ph < 0.33) y = 0.2 - 0.2 * ((ph - 0.3) / 0.03); else if (ph > 0.45 && ph < 0.6) y = -0.16 * Math.sin((ph - 0.45) / 0.15 * Math.PI); }
      const X = xs(s), Y = y0 + y * H * 0.36; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); x.shadowBlur = 0;
    x.fillStyle = col; x.beginPath(); x.arc(xs(span), y0, 12, 0, TAU); x.fill();
    // heart icon (beats while alive) and the BPM number
    const hb = flat ? 1 : 1 + 0.18 * Math.max(0, Math.sin(((t * bpm / 60) % 1) * Math.PI * 2)); x.save(); x.translate(W - 82, H * 0.36); x.scale(hb, hb); x.fillStyle = col; x.beginPath(); x.moveTo(0, 22); x.bezierCurveTo(-46, -6, -24, -40, 0, -18); x.bezierCurveTo(24, -40, 46, -6, 0, 22); x.fill(); x.restore();
    x.font = '800 58px Poppins, Arial'; x.textAlign = 'center'; x.fillStyle = col; x.fillText(flat ? '0' : String(bpm), W - 82, H * 0.8); tex.needsUpdate = true; };
  spr.userData.draw(0, {}); return spr; }

// ================================================================ CHARACTERS ==========================================
const sheBase = { seed: 361, hat: 'none', hair: '#f0cc6a', hairStyle: 'bob', brows: 'thin', bean: true, top: 1.36, hip: 0.75, costume: { base: '#d8262a', trousers: '#1e1e26', seed: 361 }, sleeve: '#d8262a', shoe: '#f4f4f0', legC: '#2a2a32' };
export const sheSpec = (o = {}) => ({ ...sheBase, ...o });
// the same woman, frozen: pale blue skin; o.closed() -> true paints her eyes shut (over the drawn eyes)
export const sheColdSpec = (o = {}) => { const closed = o.closed || (() => false), skin = '#d4e2f6';
  return { ...sheBase, skin, tints: false, faceKey: () => (closed() ? 'shut' : 'open'), drawExtra: (x, S) => { if (!closed()) return; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const k = S / (0.76 * Math.PI), ey = S / 2 + 0.05 * k;
    for (const sd of [-1, 1]) { const ex = S / 2 + sd * 0.275 * k; x.fillStyle = skin; x.beginPath(); x.ellipse(ex, ey - 0.02 * k, 0.12 * k, 0.15 * k, 0, 0, TAU); x.fill();
      x.strokeStyle = '#1a1316'; x.lineWidth = 0.035 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - 0.12 * k, ey + 0.005 * k); x.quadraticCurveTo(ex, ey + 0.06 * k, ex + 0.12 * k, ey + 0.005 * k); x.stroke(); } x.restore(); }, ...o, closed: undefined }; };
export const himSpec = (o = {}) => ({ seed: 362, hat: 'none', hair: '#6a3a1e', hairStyle: 'side', bean: true, R: 0.27, top: 1.46, hip: 0.84, wide: 1.06, costume: { base: '#1f5fc8', stripes: '#f4f4f0', stripeN: 1, trousers: '#26242c', seed: 362 }, sleeve: '#1f5fc8', shoe: '#f4f4f0', legC: '#2a2a32', ...o });
export const friendSpec = (o = {}) => ({ seed: 363, hat: 'beanie', hatC: '#2a3a8a', hair: '#2a1a14', hairStyle: 'bob', brows: 'thin', bean: true, top: 1.34, hip: 0.74, costume: { base: '#ffc81c', collar: '#2a3a8a', trousers: '#2a3a8a', seed: 363 }, sleeve: '#ffc81c', shoe: '#f4f4f0', legC: '#2a2a32', ...o });
const RESC = [{ hat: 'beanie', hatC: '#1e1c22', hair: '#3a2a22', tache: true, tacheC: '#3a2a22', costume: { base: '#e0302a', stripes: '#f2f2ea', stripeN: 2, trousers: '#26242c' }, sleeve: '#e0302a' },
  { hat: 'beanie', hatC: '#e0302a', hair: '#c8a050', costume: { base: '#e0302a', collar: '#1e1c22', stripes: '#f2f2ea', stripeN: 2, trousers: '#26242c' }, sleeve: '#e0302a' },
  { hat: 'flatcap', hatC: '#1e2a48', hair: '#2a1a12', costume: { base: '#1e2a48', vest: '#d8f040', buttons: '#c8c8c8', trousers: '#1e2a48' }, sleeve: '#1e2a48' }];
export const rescuerSpec = (i = 0, o = {}) => ({ seed: 370 + i, bean: true, shoe: '#2a1a14', legC: '#2a2a32', ...RESC[i % 3], costume: { ...RESC[i % 3].costume, seed: 370 + i }, ...o });
export const nurseSpec = (o = {}) => ({ seed: 381, hat: 'none', hair: '#8a4a22', hairStyle: 'bun', brows: 'thin', bean: true, costume: { base: '#f8f8f4', collar: '#4fb8b0', trousers: '#f0f0ec', seed: 381 }, sleeve: '#f8f8f4', shoe: '#f4f4f0', ...o });
export const doctorSpec = (o = {}) => ({ seed: 382, hat: 'none', hair: '#c8c4bc', hairStyle: 'side', glasses: true, bean: true, costume: { base: '#9cc8f0', coat: '#fbfbf8', collar: '#ffffff', cravat: '#2a4a8a', trousers: '#3a3e48', seed: 382 }, sleeve: '#fbfbf8', shoe: '#2a1a14', ...o });

// ---- the hero's three looks (torso textures swapped on the lathe, sleeves recoloured, the hat shown only for 'ski') ----
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
function lookTex(T, look) { return cache(T, 'shelook' + look, () => { const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), cx = S / 2, r = K.rng(7), ink = (w = 5) => { x.strokeStyle = 'rgba(26,19,22,.55)'; x.lineWidth = w; };
  const grain = () => { for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.025 + r() * 0.03})`; x.fillRect(r() * S, r() * S, 2 + r() * 5, 1); } };
  if (look === 'ski') { x.fillStyle = '#d8262a'; x.fillRect(0, 0, S, S); grain();
    x.fillStyle = '#ffffff'; x.fillRect(0, 150, S, 34); x.fillStyle = '#1f3a8a'; x.fillRect(0, 184, S, 30); ink(4); for (const y of [150, 184, 214]) { x.beginPath(); x.moveTo(0, y); x.lineTo(S, y); x.stroke(); }
    x.fillStyle = '#1e1e26'; x.fillRect(0, 0, S, 46); x.fillStyle = '#b81e22'; x.fillRect(cx - 4, 46, 8, 360); ink(3); x.beginPath(); x.moveTo(cx, 46); x.lineTo(cx, 406); x.stroke();
    x.fillStyle = '#c8c8d0'; x.fillRect(cx - 9, 50, 18, 26); for (const s of [-1, 1]) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cx + s * 70 - 40, 260, 80, 8); }
    x.fillStyle = '#b81e22'; x.fillRect(0, 380, S, 30); }
  else if (look === 'coat') { x.fillStyle = '#3fb0a8'; x.fillRect(0, 0, S, S); grain(); x.fillStyle = '#fbfbf8';
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 40, 0); x.lineTo(cx + s * 256, 0); x.lineTo(cx + s * 256, S); x.lineTo(cx + s * 26, S); x.lineTo(cx + s * 26, 150); x.closePath(); x.fill(); ink(4); x.beginPath(); x.moveTo(cx + s * 40, 0); x.lineTo(cx + s * 26, 150); x.lineTo(cx + s * 26, S); x.stroke(); }
    for (const s of [-1, 1]) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(cx + s * 110 - 44, 300, 88, 70); ink(3); x.strokeRect(cx + s * 110 - 44, 300, 88, 70); }
    x.fillStyle = '#2f5fa8'; x.fillRect(cx + 70, 210, 80, 26); x.fillStyle = '#ffffff'; x.fillRect(cx + 76, 215, 68, 6);
    x.strokeStyle = '#2a2a34'; x.lineWidth = 9; x.beginPath(); x.moveTo(cx - 60, 0); x.quadraticCurveTo(cx - 70, 130, cx - 20, 190); x.stroke(); x.beginPath(); x.moveTo(cx + 60, 0); x.quadraticCurveTo(cx + 40, 120, cx - 20, 190); x.stroke(); x.fillStyle = '#c8ccd4'; x.beginPath(); x.arc(cx - 20, 200, 16, 0, TAU); x.fill();
    x.fillStyle = '#e8eef2'; x.fillRect(0, 420, S, S - 420); }
  else { x.fillStyle = '#a8d8f4'; x.fillRect(0, 0, S, S); grain(); x.fillStyle = 'rgba(40,90,160,.35)'; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(i * 44 + (j % 2) * 22, j * 44, 5, 0, TAU); x.fill(); }
    x.fillStyle = '#c8e8fa'; x.beginPath(); x.moveTo(cx - 70, 0); x.quadraticCurveTo(cx, 70, cx + 70, 0); x.fill(); ink(4); x.stroke(); }
  if (look === 'ski') { x.fillStyle = '#1e1e26'; x.fillRect(0, 410, S, S - 410); ink(4); x.beginPath(); x.moveTo(0, 410); x.lineTo(S, 410); x.stroke(); }
  const id = x.getImageData(0, 0, S, S), d = id.data; for (let i = 0; i < d.length; i += 4) { const L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; if (L > 0.8) { const k = (0.8 + (L - 0.8) * 0.5) / L; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } } x.putImageData(id, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; }); }
const SLEEVE = { ski: '#d8262a', coat: '#fbfbf8', gown: '#a8d8f4' };
export function outfitSHE(T, c) { c.userData = c.userData || {}; const torso = torsoOf(c), ctex0 = torso.material.map;
  // a knitted 90s headband (white with a red zigzag) over the hair, and a low blonde ponytail behind the head
  const R = c.R, HZ = 0.055, bandT = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.moveTo(14, 110); x.quadraticCurveTo(w / 2, 10, w - 14, 110); x.lineTo(w - 22, 150); x.quadraticCurveTo(w / 2, 56, 22, 150); x.closePath(); x.fill(); x.stroke();
    x.save(); x.clip(); x.strokeStyle = '#d8262a'; x.lineWidth = 9; x.beginPath(); for (let i = 0; i <= 16; i++) { const u = 20 + i * (w - 40) / 16, v = 108 - 62 * Math.sin(Math.PI * (u / w)) + (i % 2 ? 12 : -2); i ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); x.restore(); });
  const band = new T.Mesh(new T.PlaneGeometry(2.25 * R, 0.7 * R), new T.MeshBasicMaterial({ map: bandT, transparent: true, alphaTest: 0.5 })); band.position.set(0, 0.62 * R, HZ + 0.004); band.userData.noInk = band.userData.noCheck = true; c.head.add(band);
  const ponyT = canvasTex(T, 256, 512, (x) => { x.fillStyle = c.spec.hair || '#f0cc6a'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(80, 40); x.bezierCurveTo(190, 50, 200, 230, 160, 380); x.quadraticCurveTo(140, 460, 104, 486); x.quadraticCurveTo(118, 400, 104, 300); x.bezierCurveTo(92, 200, 66, 120, 48, 70); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 7; x.beginPath(); x.moveTo(104, 90); x.bezierCurveTo(160, 150, 168, 260, 140, 380); x.stroke(); });
  const pony = new T.Group(); pony.position.set(0.72 * R, -0.25 * R, HZ - 0.03); c.head.add(pony); const pm = new T.Mesh(new T.PlaneGeometry(0.62 * R, 1.25 * R), new T.MeshBasicMaterial({ map: ponyT, transparent: true, alphaTest: 0.5 })); pm.position.set(0.2 * R, -0.55 * R, 0); pm.userData.noInk = pm.userData.noCheck = true; pony.add(pm);
  c.userData.band = band; c.userData.pony = pony;
  const sleeves = ['l', 'r'].map(s => c.arms[s] && c.arms[s].sleeve).filter(Boolean), sm = sleeves.map(s => s.material), ALT = new Map(), armMeshes = ['l', 'r'].flatMap(s => [c.arms[s] && c.arms[s].sleeve, c.arms[s] && c.arms[s].cap]).filter(Boolean).map(m => [m, m.material]);
  c.userData.dress = (t, look = 'ski') => { const tex = lookTex(T, look); if (torso.material.map !== tex) { torso.material.map = tex; torso.material.needsUpdate = true; } tex.offset.copy(ctex0.offset);
    // setLight() re-tints the stock body materials every shot from their spec colour, so non-ski looks swap the sleeve and
    // shoulder-cap meshes onto their own materials (two-tone lit approximation) instead of recolouring the stock ones.
    for (const [mesh, m0] of armMeshes) { if (look === 'ski') { if (mesh.material !== m0) mesh.material = m0; continue; }
      const key = look + ':' + m0.uuid; let am = ALT.get(key); if (!am) { const col = new T.Color(SLEEVE[look] || SLEEVE.ski); am = m0.clone(); am.map = null; am.color.copy(col).multiplyScalar(0.45); if (am.emissive) am.emissive.copy(col).multiplyScalar(0.55); ALT.set(key, am); }
      if (mesh.material !== am) mesh.material = am; }
    band.visible = look === 'ski'; pony.visible = look !== 'gown'; pony.rotation.z = -0.12 + Math.sin(t * 2.3) * 0.05; c.root.updateMatrixWorld(true); };
  c.userData.dress(0, 'ski'); return c; }
