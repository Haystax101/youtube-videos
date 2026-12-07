// Arctic sets for the Ricks look (ep 030 "they froze their ship into the ice on purpose": MOSAiC 2019-20). A modern
// red-hulled research icebreaker frozen into flat pack ice, the ice camp beside it, a polar-night sky with stars and a
// green aurora (and a day / sunset option), a stylised polar bear with a walk cycle, a flare pistol, a thermometer
// insert, frosted eyelashes and brows, a fur-hooded parka for sticky characters, an ice crack that opens into a lead of
// black water, and the bridge with the engine lever and key. Same recipe as polar.js / beasts.js: painted textures with
// relief (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials (tone.js
// wraps them). 1 unit = 1 m, y up. No logos, names or text on the ship.
//
//   import * as ARC from '../../prototypes/ricks-look/arctic.js';
//   const W = X.addSet('ice', ARC.arcticWorld(THREE, {}));          // the whole place: one set, indoor-lit (see LIGHT)
//     origin = the camp centre on the ice (y = 0). The ship lies along x (bow +x) with its centre at marks.ship
//     (0, 0, -50): hull 92 m x 22 m, deck at y 10, bridge deck floor y 22.4, mast top y ~40. The camp spreads round the
//     origin; the crack zone (two floating slabs) covers x -22..22, z -13..13 with the crack running along x near z 0.
//     userData: indoor: true (the page uses userData.light / sunDir / lamps / fog; the global sky is covered by the
//       set's own sky dome), noClouds, skipTone, update(t, shot), marks, cams, ship, crack, sky, bridge, lamps
//     SHOT OPTIONS read by update(t, s) (pass them in the shot's options object, next to place):
//       sky:   0 day, 1 sunset, 2 polar night (default 2), fractions blend; or a function (t) -> phase
//       lamps: floodlight level 0..1 or (t) -> level (default: 1 when sky >= 1.5, else 0)
//       sun:   Vector3 toward the sun / moon for this shot (tone.js rake; default the world sun of the phase)
//       smoke: funnel smoke 0..1 or (t) -> level (default 0: the engines are off)
//       crack: [grow 0..1, open metres] or (t) -> [grow, open] (default [0, 0]: no crack visible)
//       aurora: 0..1 multiplier (default 1); stars likewise (default 1)
//       beams: floodlight beam-cone multiplier (default 1; 0 for clean high-contrast aerials)
//     marks (set-local Vector3): ship, gangwayFoot, gangwayTop, bow, funnelTop, bridge (captain's spot), lever, key,
//       camp, tents [...], huts [...], tower, flagLine [...], path [...], crackA / crackB (two points on the crack line),
//       bearPath [[a, b], ...] (good walking lines round the camp), thermo (a post with the thermometer mount)
//     cams: wide (ship in ice), camp, aerial, bridge (inside), funnel
//     W.userData.ship.userData.lever(k) (0 ahead .. 1 stop), .key(k) (0 on .. 1 off)
//     W.userData.crack.userData: slabB (Group moving +z when it opens: parent things to it), set(grow, open),
//       line: [[x, z], ...] the crack polyline (set-local), zAt(x) the crack's z at x
//   ARC.LIGHT.day / sunset / night / bridge: tone.js-style presets for the indoor path; ARC.lightAt(THREE, phase)
//   ARC.polarSky(THREE, { r }) -> Mesh; .userData.set({ top, mid, hor, glow, sunDir, sunK, moonDir, moonK, stars, aurora, t })
//   ARC.icebreaker(THREE, {}) -> Group (ship-local: centre of the hull at the ice line, bow +x)
//   ARC.polarBear(THREE, { seed, scale }) -> Group, ~1.25 m at the shoulder, 2.3 m long, faces +z, feet at y 0
//     B.userData.update(t, { pose: 'walk' | 'stand' | 'sniff' | 'rear', speed (m/s, walk default 1.1), look: yaw | Vector3 (root-local) })
//     B.userData.speed.walk = 1.1: move the root at that speed so the paws stay planted. marks.head / nose (root-local)
//   ARC.flarePistol(THREE) -> Group (origin at the grip, barrel +z, ~0.27 m long, bright orange), userData.muzzle (local)
//   ARC.thermometer(THREE, {}) -> Group (~0.66 m tall enamel board, faces +z), userData.set(tempC, frost 0..1)
//   ARC.frostFace() -> { state: { k }, spec: { drawExtra, faceKey } }: spread spec into makeSticky's spec; state.k 0..1
//     frosts the eyelashes (icicle lashes) and brows (white rime). sticky.js redraws the face when faceKey changes.
//   ARC.dressParka(THREE, c, { color, fur, goggles }) adds a fur-ruff hood (and goggles pushed up) to a sticky character;
//     use ARC.parkaSpec(seed, { color, trim, pants }) for the matching body spec (hat 'none', puffy quilted torso)
//   ARC.tent / hut / sled / lightTower / metMast / skidoo / marker / crateStack (THREE, opts) -> Group: camp pieces
//   ARC.crackZone(THREE, {}) -> Group (see marks above)

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { bakeInkNormals } from './ink.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + vnoise(x * 4.1 + 9.2, y * 4.1 + 3.3) * 0.15;
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const wrapAt = (w, h, u, v, s, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const a = u + dx, b = v + dy; if (a + s < 0 || a - s > w || b + s < 0 || b - s > h) continue; f(a, b); } };

// ================================================================ LIGHT =============================================
// indoor-path presets (the page: TN.set(light); hemi / sun / fill / fog / lamps / envI / exp from light.env; head tint).
// sky: the set's own dome colours for the phase. Night stays readable: periwinkle moonlit snow, violet-blue shade,
// warm floodlights on top (lamps), never murky black.
export const LIGHT = {
  day: { tone: { lit: [1.56, 1.47, 1.36], shade: [0.5, 0.56, 0.88], term: 0.2, lambert: 0.35, sideK: 0.84, spec: 0.3 }, head: [1, 0.97, 0.95],
    env: { hemi: ['#d4e6ff', '#9ab0d0', 1.5], sun: ['#fff2dc', 2.4], fill: 0.4, lamps: 0, envI: 0.22, fog: ['#e6dcd8', 160, 2600], exp: 1.0 },
    sky: { top: '#2f66cc', mid: '#74a8ea', hor: '#f4e2d4', glow: '#ffd8a0', sunEl: 9, sunK: 1, moonK: 0, stars: 0, aurora: 0 } },
  sunset: { tone: { lit: [1.55, 0.98, 0.64], shade: [0.3, 0.3, 0.74], lift: [0.03, 0.02, 0.06], term: 0.1, lambert: 0.3, sideK: 0.84, spec: 0.3 }, head: [1, 0.88, 0.76],
    env: { hemi: ['#ffc8b0', '#5a4a8a', 1.2], sun: ['#ffb070', 2.2], fill: 0.3, lamps: 0, envI: 0.2, fog: ['#f4a07c', 140, 2400], exp: 1.0 },
    sky: { top: '#2e2f86', mid: '#b4709a', hor: '#ff9456', glow: '#ffb050', sunEl: 0.6, sunK: 1, moonK: 0, stars: 0.15, aurora: 0 } },
  night: { tone: { lit: [0.98, 0.98, 1.38], shade: [0.34, 0.32, 0.72], lift: [0.02, 0.02, 0.06], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.3, albSat: 0.9 }, head: [0.93, 0.92, 1.0],
    env: { hemi: ['#8a9ee0', '#3a3870', 1.25], sun: ['#c4d2ff', 1.3], fill: 0.35, lamps: 1, envI: 0.12, fog: ['#4a4e9c', 140, 2300], exp: 1.0 },
    sky: { top: '#0b1150', mid: '#243090', hor: '#6458b0', glow: '#9ab0ff', sunEl: -8, sunK: 0, moonK: 1, stars: 1, aurora: 1 } },
};
LIGHT.bridge = { tone: { lit: [1.45, 1.32, 1.1], shade: [0.6, 0.54, 0.66], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.3 }, head: [1, 0.95, 0.9],
  env: { hemi: ['#ffe8d0', '#7a6a70', 1.2], sun: ['#ffe8c8', 2.0], fill: 0.3, lamps: 1, envI: 0.2, fog: ['#e6dcd8', 160, 2600], exp: 1.0 }, sky: LIGHT.day.sky };
const PH = [LIGHT.day, LIGHT.sunset, LIGHT.night];
function mixAny(T, a, b, k) { if (typeof a === 'number') return lerp(a, b ?? a, k); if (typeof a === 'string') { if (a[0] !== '#' || !b) return a; return '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString(); }
  if (Array.isArray(a)) return a.map((x, i) => mixAny(T, x, b?.[i], k)); const o = {}; for (const key in a) o[key] = mixAny(T, a[key], b?.[key], k); for (const key in b || {}) if (!(key in o)) o[key] = b[key]; return o; }
export function lightAt(T, ph) { ph = clamp(ph, 0, 2); const i = Math.min(1, Math.floor(ph)), k = ph - i; return mixAny(T, PH[i], PH[i + 1], k); }
// world sun / moon directions (toward the light): low sun behind the ship (the camp looks at the ship along -z)
const SUNAZ = [-0.5, -0.86], MOONDIR = [0.5, 0.62, -0.6];
export function sunDirAt(T, el) { const e = el * Math.PI / 180; return new T.Vector3(SUNAZ[0] * Math.cos(e), Math.sin(e), SUNAZ[1] * Math.cos(e)).normalize(); }

// ================================================================ SKY ==============================================
// one dome shader: gradient, sun disc + glow, moon, stars (twinkling), two aurora curtains (rays, green base, violet top)
export function polarSky(T, o = {}) {
  const U = { top: { value: new T.Color('#0b1150') }, mid: { value: new T.Color('#243090') }, hor: { value: new T.Color('#6458b0') }, glow: { value: new T.Color('#9ab0ff') },
    sd: { value: new T.Vector3(0, -0.2, -1).normalize() }, md: { value: new T.Vector3(...MOONDIR).normalize() }, sunK: { value: 0 }, moonK: { value: 1 }, stars: { value: 1 }, aur: { value: 1 }, uT: { value: 0 } };
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`uniform vec3 top, mid, hor, glow, sd, md; uniform float sunK, moonK, stars, aur, uT; varying vec3 vD;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(h21(vec2(i, 1.7)), h21(vec2(i + 1.0, 1.7)), f); }
      float curtain(float a, float e, float base, float amp, float ph, float span0, float span1){
        float eb = base + amp * sin(a * 2.3 + ph + uT * 0.07) + amp * 0.45 * sin(a * 5.1 - ph * 1.3 - uT * 0.11);
        float lower = smoothstep(eb - 0.012, eb + 0.02, e), up = exp(-max(0.0, e - eb) / 0.2);
        float rays = 0.45 + 0.55 * n1(a * 90.0 + ph * 7.0 + uT * 0.6) * (0.6 + 0.4 * n1(a * 23.0 - uT * 0.3));
        float span = smoothstep(span0, span0 + 0.35, a) * (1.0 - smoothstep(span1 - 0.35, span1, a));
        return lower * up * rays * span; }
      void main(){ vec3 d = normalize(vD); float y = d.y;
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.14, y)); c = mix(c, top, smoothstep(0.1, 0.62, y)); if (y < 0.0) c = hor;
        float s = max(dot(d, normalize(sd)), 0.0); c += glow * (pow(s, 5.0) * 0.5 + pow(s, 48.0) * 0.55) * (0.35 + 0.65 * sunK);
        float disc = smoothstep(0.99955, 0.99975, s) * sunK; c = mix(c, vec3(1.0, 0.96, 0.82), disc);
        float ms = max(dot(d, normalize(md)), 0.0); c += vec3(0.55, 0.62, 0.95) * pow(ms, 30.0) * 0.35 * moonK;
        float moon = smoothstep(0.99935, 0.9996, ms) * moonK; vec3 mc = vec3(0.97, 0.96, 0.9);
        { vec3 q = normalize(d - normalize(md) * 0.0); float cr = smoothstep(0.9993, 0.99965, max(dot(d, normalize(md + vec3(0.01, 0.006, 0.0))), 0.0)); mc = mix(mc, vec3(0.78, 0.8, 0.9), cr * 0.35); }
        c = mix(c, mc, moon);
        if (stars > 0.0 && y > -0.02) { vec2 uv = vec2(atan(d.z, d.x), asin(clamp(y, -1.0, 1.0))) * 150.0; vec2 cell = floor(uv), f = fract(uv) - 0.5; float r = h21(cell);
          vec2 off = (vec2(h21(cell + 3.1), h21(cell + 7.7)) - 0.5) * 0.6; float big = step(0.996, r);
          float st = step(0.975, r) * smoothstep(0.14 + 0.16 * big, 0.02, length(f - off)) * (0.55 + 0.45 * sin(uT * (2.0 + r * 5.0) + r * 40.0));
          c += vec3(0.95, 0.95, 1.0) * st * stars * smoothstep(-0.02, 0.12, y) * (1.0 - moon); }
        if (aur > 0.0 && y > 0.0) { float a = atan(d.x, -d.z), e = asin(y);
          float c1 = curtain(a, e, 0.2, 0.05, 0.0, -1.5, 0.9), c2 = curtain(a + 0.4, e, 0.33, 0.07, 2.1, -0.7, 1.6) * 0.75;
          float k = c1 + c2, hgt = clamp((e - 0.18) / 0.5, 0.0, 1.0);
          vec3 ac = mix(vec3(0.2, 1.0, 0.55), vec3(0.1, 0.85, 0.75), smoothstep(0.0, 0.35, hgt)); ac = mix(ac, vec3(0.62, 0.3, 0.95), smoothstep(0.35, 0.85, hgt));
          c += ac * k * 0.9 * aur; }
        gl_FragColor = vec4(c, 1.0); }` });
  const mesh = new T.Mesh(new T.SphereGeometry(o.r ?? 1700, 64, 32), m); mesh.frustumCulled = false; mesh.renderOrder = -9; mesh.userData.noDepth = true; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden';
  mesh.userData.set = (p) => { for (const k of ['top', 'mid', 'hor', 'glow']) if (p[k]) U[k].value.set(p[k]); if (p.sunDir) U.sd.value.copy(p.sunDir); if (p.moonDir) U.md.value.copy(p.moonDir);
    for (const [k, u] of [['sunK', 'sunK'], ['moonK', 'moonK'], ['stars', 'stars'], ['aurora', 'aur'], ['t', 'uT']]) if (p[k] != null) U[u].value = p[k]; };
  mesh.userData.U = U; return mesh;
}

// ================================================================ TEXTURES =========================================
function snowTex(T) { return cache(T, 'snow', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(77); x.fillStyle = '#eef3fa'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, s = 60 + r() * 200, c = ['rgb(196,214,242)', 'rgb(208,224,248)', 'rgb(255,255,255)', 'rgb(218,228,250)'][i % 4], a = 0.14 + r() * 0.2;
    wrapAt(w, h, u, v, s * 1.4, (p, q) => { const g = x.createRadialGradient(p, q, 0, p, q, s); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.ellipse(p, q, s * 1.4, s * 0.7, 0, 0, TAU); x.fill(); }); }
  for (let i = 0; i < 220; i++) { const u = r() * w, v = r() * h, l = 80 + r() * 240, a = 0.16 + r() * 0.22, lw = 2 + r() * 5, wob = (r() - 0.5) * 14;
    wrapAt(w, h, u + l / 2, v, l, (p, q) => { const path = (c, dy) => { c.beginPath(); c.moveTo(p - l / 2, q + dy); c.bezierCurveTo(p - l / 6, q + wob + dy, p + l / 6, q - wob + dy, p + l / 2, q + dy * 0.5); };
      path(x, 0); x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = lw; x.stroke(); path(x, lw * 0.9); x.strokeStyle = `rgba(150,182,232,${a * 0.6})`; x.lineWidth = lw * 0.8; x.stroke();
      path(hx, 0); hx.strokeStyle = 'rgba(235,235,235,.55)'; hx.lineWidth = lw * 1.6; hx.stroke(); path(hx, lw * 1.2); hx.strokeStyle = 'rgba(70,70,70,.35)'; hx.lineWidth = lw; hx.stroke(); }); }
  for (let i = 0; i < 1800; i++) { const u = r() * w, v = r() * h; x.fillStyle = r() < 0.7 ? `rgba(255,255,255,${0.6 + r() * 0.4})` : `rgba(160,196,240,${0.5 + r() * 0.4})`; x.fillRect(u, v, 1.6, 1.6); }
}, { strength: 1.5, blur: 1.6 })); }
function iceTex(T) { return cache(T, 'ice', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(23); x.fillStyle = '#bfe0f6'; x.fillRect(0, 0, w, h);
  const cols = ['#e8f4fd', '#cfe6f8', '#9ccaf0', '#dcedfa', '#86bcea', '#bcdcf4']; let v = 0, i = 0;
  while (v < h) { const bh = 20 + r() * 60; x.fillStyle = cols[i++ % cols.length]; x.fillRect(0, v, w, bh); hx.fillStyle = i % 2 ? '#8a8a8a' : '#767676'; hx.fillRect(0, v, w, bh); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, v, w, 2); v += bh; }
  for (let k = 0; k < 10; k++) { let u = r() * w, q = r() * h; const n = 4 + r() * 8; x.strokeStyle = 'rgba(70,130,205,.4)'; x.lineWidth = 2 + r() * 2; hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 4;
    x.beginPath(); hx.beginPath(); x.moveTo(u, q); hx.moveTo(u, q); for (let s = 0; s < n; s++) { u += (r() - 0.5) * 16; q += 10 + r() * 18; x.lineTo(u, q); hx.lineTo(u, q); } x.stroke(); hx.stroke(); }
}, { strength: 1.8, blur: 1.2 })); }
// hull: red steel plates (seams, weld lines), a porthole row, a white sheer stripe, ice scrapes and a frost crust at the
// ice line. Mapped u = 8 m of hull length, v = y from -2.5 to 13.5 (16 m)
const HULL_V0 = -2.5, HULL_VH = 16;
function hullTex(T) { return cache(T, 'hull', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(91), base = '#c81f28'; x.fillStyle = base; x.fillRect(0, 0, w, h);
  const Y = (y) => h - (y - HULL_V0) / HULL_VH * h, px = w / 8;
  K.blotch(x, w, h, r, 50, [sh(base, 0.9), sh(base, 1.08)], 0.08, 0.16, 30, 120);
  for (let y = 1.2; y < 12; y += 2.3) { x.fillStyle = rgba(sh(base, 0.72), 0.55); x.fillRect(0, Y(y), w, 3); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, Y(y) - 1, w, 4); x.fillStyle = rgba(sh(base, 1.2), 0.4); x.fillRect(0, Y(y) - 3, w, 2); }
  for (let u = 0; u < w; u += px * 2) { x.fillStyle = rgba(sh(base, 0.75), 0.4); x.fillRect(u, 0, 3, h); hx.fillStyle = '#6a6a6a'; hx.fillRect(u - 1, 0, 4, h); }
  // ice scrapes low down: pale scratched paint, horizontal streaks
  for (let i = 0; i < 160; i++) { const u = r() * w, y = -1 + r() * 3.2, l = 20 + r() * 140; x.strokeStyle = r() < 0.6 ? `rgba(240,200,200,${0.25 + r() * 0.3})` : `rgba(90,40,44,${0.25 + r() * 0.25})`; x.lineWidth = 1.5 + r() * 3; x.beginPath(); x.moveTo(u, Y(y)); x.lineTo(u + l, Y(y) + (r() - 0.5) * 6); x.stroke(); }
  // rust streaks under the porthole row
  for (let i = 0; i < 4; i++) { const u = (i + 0.5) * px * 2 + (r() - 0.5) * 20; const g = x.createLinearGradient(0, Y(6.8), 0, Y(4.5)); g.addColorStop(0, 'rgba(120,50,30,.4)'); g.addColorStop(1, 'rgba(120,50,30,0)'); x.fillStyle = g; x.fillRect(u - 3, Y(6.8), 6, Y(4.5) - Y(6.8)); }
  // porthole row (round on the hull: the canvas is 128 px/m across, 64 px/m up)
  for (let i = 0; i < 4; i++) { const u = (i + 0.5) * px * 2, v = Y(7.3), rx = 0.24 * px, ry = 0.24 * h / HULL_VH;
    x.fillStyle = '#e8e6e0'; x.beginPath(); x.ellipse(u, v, rx * 1.3, ry * 1.3, 0, 0, TAU); x.fill(); x.fillStyle = '#1d2a4a'; x.beginPath(); x.ellipse(u, v, rx, ry, 0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(150,190,240,.55)'; x.beginPath(); x.ellipse(u - rx * 0.3, v - ry * 0.35, rx * 0.35, ry * 0.25, -0.4, 0, TAU); x.fill(); hx.fillStyle = '#a0a0a0'; hx.beginPath(); hx.ellipse(u, v, rx * 1.3, ry * 1.3, 0, 0, TAU); hx.fill(); hx.fillStyle = '#5a5a5a'; hx.beginPath(); hx.ellipse(u, v, rx, ry, 0, 0, TAU); hx.fill(); }
  // white sheer stripe under the deck edge
  x.fillStyle = '#f4f2ee'; x.fillRect(0, Y(9.75), w, Y(9.35) - Y(9.75)); hx.fillStyle = '#9a9a9a'; hx.fillRect(0, Y(9.75), w, Y(9.35) - Y(9.75));
  // frost crust at the ice line: white-blue rime with a jagged top and icicle drips
  x.fillStyle = '#e6f2fc'; x.beginPath(); x.moveTo(0, h); for (let u = 0; u <= w; u += 8) x.lineTo(u, Y(0.55 + 0.35 * fbm(u * 0.02, 3) + (u % 24 < 8 ? 0.1 : 0))); x.lineTo(w, h); x.closePath(); x.fill();
  for (let u = 4; u < w; u += 14 + r() * 20) { const y0 = 0.5 + 0.3 * fbm(u * 0.02, 3), L = 0.2 + r() * 0.6; x.fillStyle = '#eef8ff'; x.beginPath(); x.moveTo(u - 4, Y(y0)); x.lineTo(u + 4, Y(y0)); x.lineTo(u, Y(y0 + L)); x.closePath(); x.fill(); }
  for (let i = 0; i < 400; i++) { const u = r() * w, y = r() * 0.8; x.fillStyle = `rgba(160,200,240,${0.2 + r() * 0.3})`; x.fillRect(u, Y(y), 3, 2); }
}, { strength: 1.6, blur: 1.2 })); }
// superstructure walls: white panels with one row of windows per 3 m deck (tile 6 m x 3 m); the emissive map lights
// most of the windows warm at night
function wallTex(T) { return cache(T, 'wall', () => { const r = K.rng(41), W = 768, H = 384, wins = [];
  const t = K.paint(T, W, H, (x, hx, w, h) => { x.fillStyle = '#f1f0ea'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, ['rgb(226,226,222)', 'rgb(250,250,246)'], 0.1, 0.2, 20, 80);
    for (let u = 0; u < w; u += w / 4) { x.fillStyle = 'rgba(170,172,176,.45)'; x.fillRect(u, 0, 2, h); hx.fillStyle = '#6a6a6a'; hx.fillRect(u - 1, 0, 3, h); }
    x.fillStyle = 'rgba(160,160,168,.6)'; x.fillRect(0, h - 6, w, 6); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, h - 8, w, 8);
    for (let i = 0; i < 3; i++) { const u = (i + 0.5) * w / 3 - 52, v = h * 0.3, ww = 104, wh = 86; wins.push([u, v, ww, wh]);
      x.fillStyle = '#d8d8d4'; x.fillRect(u - 7, v - 7, ww + 14, wh + 14); const g = x.createLinearGradient(0, v, 0, v + wh); g.addColorStop(0, '#2c3c6a'); g.addColorStop(1, '#1a2238'); x.fillStyle = g; x.fillRect(u, v, ww, wh);
      x.fillStyle = 'rgba(170,200,240,.35)'; x.beginPath(); x.moveTo(u + 8, v + wh - 8); x.lineTo(u + 40, v + 8); x.lineTo(u + 60, v + 8); x.lineTo(u + 28, v + wh - 8); x.fill(); x.fillStyle = '#e8e8e4'; x.fillRect(u + ww / 2 - 3, v, 6, wh);
      hx.fillStyle = '#b0b0b0'; hx.fillRect(u - 7, v - 7, ww + 14, wh + 14); hx.fillStyle = '#505050'; hx.fillRect(u, v, ww, wh); }
    for (let i = 0; i < 3; i++) { const u = r() * w, v = h * 0.78; x.fillStyle = 'rgba(120,124,130,.5)'; x.fillRect(u, v, 30, 10); }
  }, { strength: 1.4 });
  const ec = document.createElement('canvas'); ec.width = W; ec.height = H; const ex = ec.getContext('2d'); ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H);
  wins.forEach(([u, v, ww, wh], i) => { if (i === 1) return; const g = ex.createLinearGradient(0, v, 0, v + wh); g.addColorStop(0, '#ffe0a0'); g.addColorStop(1, '#ff9a40'); ex.fillStyle = g; ex.fillRect(u, v, ww, wh); ex.fillStyle = '#000'; ex.fillRect(u + ww / 2 - 3, v, 6, wh); });
  t.emissiveMap = new T.CanvasTexture(ec); t.emissiveMap.colorSpace = T.SRGBColorSpace; t.emissiveMap.wrapS = t.emissiveMap.wrapT = T.RepeatWrapping; return t; }); }
// steel deck: muted green-grey anti-slip, yellow safety lines, snow patches
function deckTex(T) { return cache(T, 'deck', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(43), base = '#7b8f8a'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.88), sh(base, 1.1)], 0.1, 0.2, 10, 60);
  for (let i = 0; i < 4000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(40,50,50,.18)' : 'rgba(255,255,255,.12)'; x.fillRect(r() * w, r() * h, 2, 2); }
  for (let v = 0; v < h; v += h / 4) { x.fillStyle = 'rgba(60,70,70,.5)'; x.fillRect(0, v, w, 2); hx.fillStyle = '#606060'; hx.fillRect(0, v, w, 3); }
  x.fillStyle = '#f0c020'; x.fillRect(0, h * 0.06, w, 10);
  for (let i = 0; i < 9; i++) { const u = r() * w, v = r() * h, s = 30 + r() * 90; wrapAt(w, h, u, v, s, (p, q) => { x.fillStyle = 'rgba(240,246,252,.92)'; x.beginPath(); x.ellipse(p, q, s, s * 0.55, r() * 3, 0, TAU); x.fill(); hx.fillStyle = 'rgba(200,200,200,.8)'; hx.beginPath(); hx.ellipse(p, q, s, s * 0.55, 0, 0, TAU); hx.fill(); }); }
}, { strength: 1.2 })); }
function corrTex(T, base) { return cache(T, 'corr' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(53); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 20, [sh(base, 0.9), sh(base, 1.1)], 0.1, 0.18, 10, 50);
  for (let u = 0; u < w; u += 16) { x.fillStyle = rgba(sh(base, 0.78), 0.6); x.fillRect(u, 0, 5, h); x.fillStyle = rgba(sh(base, 1.18), 0.5); x.fillRect(u + 8, 0, 3, h); hx.fillStyle = '#5a5a5a'; hx.fillRect(u, 0, 6, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(u + 8, 0, 4, h); }
  x.fillStyle = rgba(sh(base, 0.7), 0.7); x.fillRect(0, 0, w, 8); x.fillRect(0, h - 8, w, 8); }, { strength: 1.6 })); }
function canvasTex(T, base) { return cache(T, 'canv' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, [sh(base, 0.86), sh(base, 1.12)], 0.08, 0.16, 10, 40);
  for (let u = 0; u < w; u += 64) { x.fillStyle = rgba(sh(base, 0.72), 0.7); x.fillRect(u, 0, 3, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(u - 2, 0, 7, h); }
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? rgba(sh(base, 0.9), 0.3) : rgba(sh(base, 1.1), 0.3); x.fillRect(r() * w, r() * h, 2, 1); } }, { strength: 1.2 })); }
function woodTex(T) { return cache(T, 'wood', () => K.planks(T, { base: '#b88a58', n: 4, seed: 61, butt: false, nails: false })); }
function furTex(T) { return cache(T, 'fur', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, ['rgb(222,216,206)', 'rgb(255,255,255)'], 0.12, 0.25, 14, 40);
  for (let i = 0; i < 1100; i++) { const px = r() * w, py = r() * h, l = 5 + r() * 9, a = Math.PI / 2 + (r() - 0.5) * 0.9, d = r() < 0.5;
    x.strokeStyle = d ? `rgba(160,146,120,${0.05 + r() * 0.08})` : `rgba(255,255,255,${0.1 + r() * 0.1})`; x.lineWidth = 2 + r() * 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = d ? 'rgba(70,70,70,.35)' : 'rgba(190,190,190,.35)'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); }
}, { strength: 0.9, floor: 0 })); }

function mats(T) { return cache(T, 'mats', () => { const S = (o) => new T.MeshStandardMaterial({ roughness: 0.75, ...o }), NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const wt = wallTex(T), st = snowTex(T), it = iceTex(T);
  const M = { hull: X(hullTex(T), { roughness: 0.5, side: T.DoubleSide }), deck: X(deckTex(T), { roughness: 0.8 }), wall: X(wt, { roughness: 0.6, emissive: '#ffd690', emissiveMap: wt.emissiveMap, emissiveIntensity: 0 }),
    white: S({ color: '#f2f1ec', roughness: 0.55 }), whiteD: S({ color: '#dcdcd6', roughness: 0.6 }), red: S({ color: '#c81f28', roughness: 0.5 }), redD: S({ color: '#9a1820', roughness: 0.55 }),
    black: S({ color: '#2a2c34', roughness: 0.6 }), grey: S({ color: '#8a929c', roughness: 0.5, metalness: 0.25 }), greyD: S({ color: '#4c525c', roughness: 0.55, metalness: 0.2 }),
    yellow: S({ color: '#f2b51e', roughness: 0.45 }), orange: S({ color: '#ff6a1a', roughness: 0.5 }), orangeL: S({ color: '#ff8a2a', roughness: 0.55 }), navy: S({ color: '#22305a', roughness: 0.55 }),
    glass: S({ color: '#1e2c52', roughness: 0.12, metalness: 0.1, emissive: '#ffd690', emissiveIntensity: 0 }), bridgeGlass: S({ color: '#284070', roughness: 0.1, metalness: 0.15 }),
    snow: X(st, { color: '#d6e0ee', roughness: 0.92 }), snowV: X(st, { color: '#d2dcec', roughness: 0.92, vertexColors: true }), ice: X(it, { color: '#ffffff', roughness: 0.4 }),
    wood: X(woodTex(T), { roughness: 0.85 }), steel: S({ color: '#aab4c0', roughness: 0.35, metalness: 0.45 }), alu: S({ color: '#c8ccd2', roughness: 0.35, metalness: 0.5 }),
    lamp: S({ color: '#fff4d8', emissive: '#fff0c8', emissiveIntensity: 0, roughness: 0.3 }), rubber: S({ color: '#24242a', roughness: 0.9 }), green: S({ color: '#2fae5a', roughness: 0.55 }), blue: S({ color: '#2a6fd0', roughness: 0.5 }),
    contB: X(corrTex(T, '#2a6fd0'), { roughness: 0.55 }), contO: X(corrTex(T, '#f0761e'), { roughness: 0.55 }), contW: X(corrTex(T, '#e6e6e0'), { roughness: 0.55 }), contG: X(corrTex(T, '#2f9a5e'), { roughness: 0.55 }),
    tentO: X(canvasTex(T, '#f2702a'), { roughness: 0.95, side: T.DoubleSide }), tentY: X(canvasTex(T, '#f6c22a'), { roughness: 0.95, side: T.DoubleSide }), tentR: X(canvasTex(T, '#d8342c'), { roughness: 0.95, side: T.DoubleSide }),
    tentG: X(canvasTex(T, '#3a9a5a'), { roughness: 0.95, side: T.DoubleSide }), hutW: X(corrTex(T, '#eeeeea'), { roughness: 0.6 }), hutB: X(corrTex(T, '#3a7ad8'), { roughness: 0.6 }),
    water: new T.MeshStandardMaterial({ color: '#0b1a33', roughness: 0.08, metalness: 0.0, emissive: '#061024', emissiveIntensity: 0.6 }) };
  M.water.userData.noTone = true;
  return M; }); }

// ================================================================ GEOMETRY HELPERS =================================
function mergeG(T, list) { const keys = ['position', 'normal', 'color', 'uv']; let n = 0; for (const g of list) n += g.attributes.position.count; const out = new T.BufferGeometry();
  for (const k of keys) { if (!list.every(g => g.attributes[k])) continue; const s = list[0].attributes[k].itemSize, a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(a, s)); } return out; }
// angular ice blocks: faceted, white snowy tops and blue sides by vertex colour
function iceBlocks(T, p, list, { top = '#f4f8fc', side = '#94c6ee', cast = true, snowTop = 0.5 } = {}) {
  const geos = [], cT = new T.Color(top), cS = new T.Color(side);
  for (const [x, y, z, s, sy, ry, seed] of list) { const g = new T.DodecahedronGeometry(1, 0).toNonIndexed(), P = g.attributes.position;
    for (let q = 0; q < P.count; q++) { const key = Math.round(P.getX(q) * 5) * 3 + Math.round(P.getY(q) * 5) * 7 + Math.round(P.getZ(q) * 5) * 11; P.setXYZ(q, P.getX(q) * (0.8 + hash2(key, seed) * 0.4), P.getY(q) * (0.8 + hash2(key, seed + 1) * 0.4), P.getZ(q) * (0.8 + hash2(key, seed + 2) * 0.4)); }
    g.scale(s, s * sy, s * (0.6 + hash2(seed, 1) * 0.6)); g.rotateY(ry); g.rotateZ((hash2(seed, 5) - 0.5) * 0.5); g.translate(x, y, z); g.computeVertexNormals();
    const N = g.attributes.normal, col = new Float32Array(P.count * 3); for (let q = 0; q < P.count; q += 3) { const ny = (N.getY(q) + N.getY(q + 1) + N.getY(q + 2)) / 3, c = ny > snowTop ? cT : cS.clone().lerp(cT, clamp(ny + 0.4) * 0.4); for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (q + v) * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const uv = new Float32Array(P.count * 2); for (let q = 0; q < P.count; q++) { uv[q * 2] = (P.getX(q) + P.getZ(q)) / 6; uv[q * 2 + 1] = P.getY(q) / 6; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); geos.push(g); }
  if (!geos.length) return null; const mg = mergeG(T, geos); bakeInkNormals(mg, 'box'); const it = iceTex(T);
  const m = new T.Mesh(mg, cache(T, 'blockM', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, map: it.map, normalMap: it.normalMap, normalScale: new T.Vector2(0.4, 0.4) })));
  m.castShadow = cast; m.receiveShadow = true; m.userData.keep = true; p.add(m); return m; }
function line(T, k, p, a, b, r, mat) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), m = k.mesh(new T.CylinderGeometry(r, r, L, 6, 1, true), mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, { p, ink: 'none', cls: 'silhouette', cast: false });
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; }
// soft radial glow sprite texture (floodlight glare, window glow)
function glowTex(T) { return cache(T, 'glow', () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(0.18, 'rgba(255,230,170,.75)'); g.addColorStop(0.5, 'rgba(255,200,120,.18)'); g.addColorStop(1, 'rgba(255,190,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }
function glowSprite(T, size, color = '#ffffff') { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T), color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }));
  s.scale.setScalar(size); s.userData.noDepth = s.userData.noCheck = true; s.userData.inkClass = 'hidden'; s.renderOrder = 6; s.userData.keep = true; return s; }
// a soft additive light cone (floodlight beam in the cold air): apex at the origin, pointing along -y, length L, radius R
function beamCone(T, L, R) { const g = new T.ConeGeometry(R, L, 24, 1, true); g.translate(0, -L / 2, 0); const P = g.attributes.position, col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const k = 1 - (-P.getY(i)) / L; col.set([k, k, k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffd9a0', vertexColors: true, transparent: true, opacity: 0.1, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false }));
  m.userData.noDepth = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.userData.keep = true; m.renderOrder = 5; m.castShadow = false; return m; }

// ================================================================ ICEBREAKER =======================================
export const SHIP = { L: 92, B: 22, D: 10, rake: 13, fc: 2.4, bulw: 1.05, xFc: 16 };
function hullHW(x, v, P = SHIP) { const L = P.L, hb = P.B / 2 * (0.9 + 0.1 * clamp(v, 0, 1.2)), xb = L / 2 - P.rake * (1 - clamp(v, 0, 1.2)), xs = -L / 2 + 1.2 * (1 - clamp(v, 0, 1));
  if (x >= xb || x <= xs) return 0; const xf = L / 2 - 34; let w = hb;
  if (x > xf) { const u = (x - xf) / (xb - xf); w = hb * Math.pow(Math.max(0, 1 - Math.pow(u, 2.1)), 0.55); }
  const sr = 6.5, xr = xs + sr; if (x < xr) { const u = (xr - x) / sr; w *= Math.pow(Math.max(0, 1 - Math.pow(u, 5)), 0.5); }
  return w; }
const deckY = (x, P = SHIP) => P.D + P.fc * sstep(P.xFc - 0.8, P.xFc + 0.8, x);
function xStations(v, n, P = SHIP) { const xs = -P.L / 2 + 1.2 * (1 - clamp(v, 0, 1)), xb = P.L / 2 - P.rake * (1 - clamp(v, 0, 1.2)), out = [];
  for (let i = 0; i <= n; i++) { const s = i / n, q = s < 0.5 ? 0.5 - 0.5 * Math.cos(Math.PI * s) : s; out.push(lerp(xs, xb, q * 0.999 + (i === n ? 0.001 : 0))); } return out; }
function hullGeo(T, P = SHIP) { const n = 110, M = 22, V0 = -0.25, V1 = 1, pos = [], uv = [], idx = [];
  for (const sd of [-1, 1]) { const base = pos.length / 3;
    for (let j = 0; j <= M; j++) { const v = lerp(V0, V1, j / M), xs = xStations(v, n, P);
      for (let i = 0; i <= n; i++) { const x = xs[i], yTop = deckY(x, P) + P.bulw, y = v < 0 ? v * P.D : v * yTop, z = sd * hullHW(x, v, P); pos.push(x, y, z); uv.push((sd > 0 ? x : -x) / 8, (y - HULL_V0) / HULL_VH); } }
    for (let j = 0; j < M; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (sd > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function deckGeo(T, P = SHIP) { const n = 90, m = 10, pos = [], uv = [], idx = [], xs = xStations(1, n, P);
  for (let i = 0; i <= n; i++) { const x = xs[i], hw = Math.max(0.01, hullHW(x, 1, P) - 0.25), y = deckY(x, P); for (let j = 0; j <= m; j++) { const z = lerp(-hw, hw, j / m); pos.push(x, y, z); uv.push(x / 6, z / 6); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// a frost / ice crust skin over the lower hull, grown with userData.grow(k) (scale y)
function crustGeo(T, P = SHIP) { const n = 110, M = 6, pos = [], uv = [], col = [], idx = [];
  for (const sd of [-1, 1]) { const base = pos.length / 3;
    for (let j = 0; j <= M; j++) { const v = lerp(-0.05, 0.16, j / M), xs = xStations(v, n, P);
      for (let i = 0; i <= n; i++) { const x = xs[i], jag = j === M ? (0.5 + 0.9 * fbm(x * 0.4, sd * 3)) : 1, y = v * P.D * (j === M ? jag : 1), z = sd * (hullHW(x, v, P) + 0.06 + 0.05 * (1 - j / M)); pos.push(x, y, z); uv.push(x / 5, y / 5); const c = lerp(1, 0.82, j / M); col.push(c, c, 1); } }
    for (let j = 0; j < M; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (sd > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }

export function icebreaker(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'icebreaker'; const k = makeKit(T, root), P = SHIP, V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 5);
  const lamps = [], glows = [], beams = [], skip = [], upd = [];
  const hull = k.mesh(hullGeo(T, P), M.hull, 0, 0, 0, { ink: 'none', cls: 'silhouette', keep: true }); hull.name = 'hull';
  k.mesh(deckGeo(T, P), M.deck, 0, 0, 0, { ink: 'none', cls: 'silhouette', keep: true, cast: false });
  // white cap rail on the bulwark
  { const pts = []; for (const sd of [1, -1]) { const xs = xStations(1, 60, P); (sd > 0 ? xs : [...xs].reverse()).forEach(x => pts.push([x, deckY(x, P) + P.bulw + 0.05, sd * hullHW(x, 1, P)])); }
    k.tube(pts.filter((_, i) => i % 2 === 0), 0.09, M.white, { segs: 220, radial: 6, closed: true, keep: true }); }
  const crust = k.mesh(crustGeo(T, P), new T.MeshStandardMaterial({ color: '#f2f8ff', vertexColors: true, roughness: 0.45, map: iceTex(T).map, normalMap: iceTex(T).normalMap, normalScale: new T.Vector2(0.5, 0.5) }), 0, 0, 0, { ink: 'none', cls: 'silhouette', keep: true, cast: false });
  // ---- superstructure (white, stepped, x from -4 to 20): 4 decks of 3 m on the main deck at y 10
  const W3 = (w, h, d, x, y, z, mat = M.wall, uvT = [6, 3]) => k.box(w, h, d, mat, x, y, z, { r: 0.12, uv: uvT, uvOff: V(0, y - h / 2 - 10, 0) });
  W3(24, 3, 19, 8, 11.5, 0); W3(22, 3, 18, 8.5, 14.5, 0); W3(18, 3, 17, 9.5, 17.5, 0); W3(14, 3, 15, 10.5, 20.5, 0);
  // bridge deck: floor y 22.4, wide with wings; the room is built from panels so the camera can stand inside
  const BR = { x0: 8.5, x1: 18.5, zW: 8.2, y0: 22.2, h: 3.3 };
  { const g = k.group(0, 0, 0, 0); const yb = BR.y0, yh = BR.h, xm = (BR.x0 + BR.x1) / 2;
    k.box(BR.x1 - BR.x0 + 0.4, 0.3, BR.zW * 2 + 0.4, M.white, xm, yb - 0.15, 0, { p: g, r: 0.05 });                       // floor slab
    k.box(BR.x1 - BR.x0 + 1.2, 0.35, BR.zW * 2 + 3.6, M.white, xm + 0.2, yb + yh + 0.17, 0, { p: g, r: 0.1 });            // roof with overhang (wings)
    k.box(0.3, yh, BR.zW * 2, M.wall, BR.x0, yb + yh / 2, 0, { p: g, r: 0.05, uv: [6, 3], uvOff: V(0, yb - 10, 0) });      // aft wall
    // front: sloped window band (mullions every 1.2 m), solid sill below
    k.box(0.4, 1.1, BR.zW * 2, M.white, BR.x1, yb + 0.55, 0, { p: g, r: 0.05 });
    for (let z = -BR.zW; z <= BR.zW + 0.01; z += 1.2) k.box(0.18, yh - 1.1, 0.14, M.white, BR.x1 + 0.15, yb + 1.1 + (yh - 1.1) / 2, z, { p: g, r: 0.02 });
    k.box(0.06, yh - 1.15, BR.zW * 2, M.bridgeGlass, BR.x1 + 0.2, yb + 1.1 + (yh - 1.1) / 2, 0, { p: g, r: 0, cast: false }).userData.bridgeGlass = true;
    for (const sd of [-1, 1]) { k.box(BR.x1 - BR.x0, 1.1, 0.3, M.white, xm, yb + 0.55, sd * BR.zW, { p: g, r: 0.05 });
      for (let x = BR.x0 + 1.2; x < BR.x1; x += 1.6) k.box(0.14, yh - 1.1, 0.18, M.white, x, yb + 1.1 + (yh - 1.1) / 2, sd * BR.zW, { p: g, r: 0.02 });
      // bridge wings: open platforms with a white bulwark
      k.box(4, 0.25, 3.3, M.white, BR.x1 - 2.5, yb - 0.1, sd * (BR.zW + 1.65), { p: g, r: 0.05 }); k.box(4, 1.1, 0.15, M.white, BR.x1 - 2.5, yb + 0.55, sd * (BR.zW + 3.25), { p: g, r: 0.04 });
      k.box(0.15, 1.1, 3.3, M.white, BR.x1 - 0.5, yb + 0.55, sd * (BR.zW + 1.65), { p: g, r: 0.04 }); }
    // the glass panes on the side windows (single thin glass, so the inside reads from the outside as dark windows)
    for (const sd of [-1, 1]) k.box(BR.x1 - BR.x0 - 0.3, yh - 1.15, 0.05, M.bridgeGlass, xm, yb + 1.1 + (yh - 1.1) / 2, sd * (BR.zW + 0.08), { p: g, r: 0, cast: false });
  }
  // the bridge room inside (consoles, chair, engine lever, key, screens, lamps)
  const bridge = bridgeRoom(T, k, root, BR, M); bridge.lamps.forEach(l => lamps.push(l));
  // ---- mast above the bridge: radar scanners, radomes, antennas, floodlights
  const MX = 12.5; { const g = k.group(MX, BR.y0 + BR.h + 0.35, 0, 0);
    k.box(2.4, 1.6, 3.2, M.white, 0, 0.8, 0, { p: g, r: 0.1 }); k.cyl(0.32, 0.42, 9, M.white, 0, 6, 0, { p: g, seg: 16 });
    k.box(1.2, 0.18, 6.4, M.white, 0, 6.4, 0, { p: g, r: 0.04 }); k.box(1.0, 0.18, 4.4, M.white, 0, 9.0, 0, { p: g, r: 0.04 });
    const scan = [k.group(0.9, 6.7, 2.4, 0, g), k.group(0.9, 9.3, -1.6, 0, g)]; scan.forEach((s, i) => { k.cyl(0.08, 0.08, 0.3, M.greyD, 0, 0.15, 0, { p: s, seg: 8 }); k.box(0.22, 0.2, i ? 3.2 : 4.2, M.whiteD, 0, 0.38, 0, { p: s, r: 0.05 }); s.userData.keep = true; });
    upd.push((t) => { scan[0].rotation.y = t * 2.6; scan[1].rotation.y = -t * 3.4 + 1; });
    for (const [x, y, z, rr] of [[-0.5, 7.2, -2.4, 0.55], [-0.4, 9.7, 1.6, 0.42], [0.4, 10.6, 0, 0.3]]) { k.cyl(0.06, 0.08, 0.6, M.white, x, y - rr - 0.2, z, { p: g, seg: 8 }); k.sph(rr, M.white, x, y, z, { p: g, seg: 20, seg2: 14 }); }
    k.cyl(0.05, 0.06, 4.2, M.white, 0, 12.8, 0, { p: g, seg: 8 }); k.cyl(0.03, 0.03, 2.5, M.greyD, 0.3, 11.5, 0.8, { p: g, seg: 6 }); k.cyl(0.03, 0.03, 2.2, M.greyD, -0.3, 11.2, -0.9, { p: g, seg: 6 });
    k.sph(0.12, M.red, 0, 15, 0, { p: g, seg: 10, seg2: 8 }); }
  // ---- funnel (white, red band, black top) aft of the superstructure, with a smoke column
  const FX = -5.5, FTOP = 29; { const g = k.group(FX, 0, 0, 0); k.box(7, 7, 6.2, M.white, 0, 22.5, 0, { p: g, r: 0.9 }); k.box(7.02, 1.6, 6.22, M.red, 0, 24.6, 0, { p: g, r: 0.9 });
    k.box(6.6, 3.2, 5.8, M.white, 0, 27.4, 0, { p: g, r: 0.8 }); k.box(6.64, 0.9, 5.84, M.black, 0, 29.1, 0, { p: g, r: 0.6 }); k.cyl(0.5, 0.5, 1.4, M.greyD, -1, 29.6, 1, { p: g, seg: 12 }); k.cyl(0.5, 0.5, 1.4, M.greyD, -1, 29.6, -1, { p: g, seg: 12 });
    k.box(4.4, 6, 5.2, M.wall, 0.6, 16, 0, { p: g, r: 0.2, uv: [6, 3], uvOff: V(0, 3, 0) }); }
  const smoke = funnelSmoke(T, root, V(FX - 1, FTOP + 0.6, 0)); skip.push(smoke.root);
  // ---- lifeboats on davits each side of the superstructure
  for (const sd of [-1, 1]) for (const x of [2.5, 13.5]) { const g = k.group(x, 15.3, sd * 9.9, 0); const b = k.group(0, 0, 0, 0, g);
    k.sph(1, M.orange, 0, 0, 0, { p: b, s: [3.6, 0.9, 1.25], seg: 24, seg2: 12 }); k.sph(1, M.white, 0, 0.42, 0, { p: b, s: [2.8, 0.7, 1.0], seg: 20, seg2: 10 }); k.box(1.2, 0.6, 0.9, M.white, -0.8, 1.0, 0, { p: b, r: 0.2 });
    for (const dx of [-2.6, 2.6]) { k.box(0.3, 2.6, 0.3, M.greyD, dx, 0.6, -sd * 0.6, { p: g, r: 0.05 }); k.box(0.3, 0.3, 1.8, M.greyD, dx, 1.9, -sd * 0.2, { p: g, r: 0.05 }); } }
  // ---- foredeck: forecastle (raised at x > 16), windlass, bitts, foremast with floodlights, a crane
  const fy = deckY(30, P); { const g = k.group(0, 0, 0, 0);
    for (const sd of [-1, 1]) { k.cyl(0.6, 0.6, 1.0, M.greyD, 36, fy + 0.5, sd * 2.4, { p: g, seg: 16 }); k.box(1.2, 0.9, 1.4, M.grey, 36, fy + 0.45, sd * 1.2, { p: g, r: 0.08 });
      for (const x of [26, 40]) { k.cyl(0.22, 0.22, 0.7, M.black, x, fy + 0.35, sd * 6, { p: g, seg: 10 }); k.cyl(0.22, 0.22, 0.7, M.black, x + 0.8, fy + 0.35, sd * 6, { p: g, seg: 10 }); } }
    k.cyl(0.3, 0.38, 10, M.white, 40, fy + 5, 0, { p: g, seg: 12 }); k.box(0.9, 0.25, 3, M.white, 40, fy + 8.5, 0, { p: g, r: 0.04 }); }
  // ---- containers and cranes on the main deck (fore of the superstructure and aft)
  const contMats = [M.contB, M.contO, M.contW, M.contG];
  for (const [x, z, s, c] of [[23, 5.2, 0, 1], [23, -5.2, 0, 0], [-19, 6.5, 0, 2], [-19, -6.5, 0, 3], [-25.5, 6.5, 0, 0], [-25.5, -6.5, 0, 1], [-19, 6.5, 1, 1], [-25.5, -6.5, 1, 2]])
    k.box(6.06, 2.6, 2.44, contMats[c], x, deckY(x, P) + 1.3 + s * 2.62, z, { r: 0.05, uv: [2.4, 2.6] });
  const crane = (x, z, ry, L) => { const g = k.group(x, deckY(x, P), z, ry); k.cyl(0.9, 1.1, 3.4, M.yellow, 0, 1.7, 0, { p: g, seg: 18 }); k.box(2.4, 1.8, 2.6, M.yellow, 0, 4.2, 0, { p: g, r: 0.2 }); k.box(1.2, 1, 1.2, M.bridgeGlass, 0.8, 4.4, 1.0, { p: g, r: 0.1 });
    const b = k.group(0, 4.6, -0.4, 0, g); b.rotation.x = -0.75; k.box(0.7, 0.7, L, M.yellow, 0, 0, -L / 2, { p: b, r: 0.08 }); k.box(0.5, 0.5, L * 0.55, M.yellow, 0, -0.1, -L - L * 0.2, { p: b, r: 0.06 });
    const tipW = new T.Vector3(); b.updateMatrixWorld(true); const tip = new T.Vector3(0, 0, -L * 1.45); line(T, k, g, [0, 4.6 + Math.sin(0.75) * L * 1.45 - 0.2, -0.4 - Math.cos(0.75) * L * 1.45], [0, 4.6 + Math.sin(0.75) * L * 1.45 - 4.5, -0.4 - Math.cos(0.75) * L * 1.45], 0.03, M.black);
    k.box(0.5, 0.7, 0.4, M.yellow, 0, 4.6 + Math.sin(0.75) * L * 1.45 - 4.8, -0.4 - Math.cos(0.75) * L * 1.45, { p: g, r: 0.06 }); void tip; void tipW; return g; };
  crane(-14, -8, 0.6, 9); crane(27, 7.5, Math.PI + 0.5, 7);
  // stern A-frame and helideck aft
  { const g = k.group(-43, deckY(-43, P), 0, 0); for (const sd of [-1, 1]) { const l = k.box(0.7, 9, 0.7, M.yellow, 0, 4.4, sd * 5.2, { p: g, r: 0.08 }); l.rotation.z = -0.22; } k.box(0.8, 0.8, 11.2, M.yellow, -1, 8.8, 0, { p: g, r: 0.08 }); }
  { const g = k.group(-33, 13.4, 0, 0); k.box(12, 0.4, 18, M.deck, 0, 0, 0, { p: g, r: 0.05 }); k.cyl(4.5, 4.5, 0.05, M.yellow, 0, 0.22, 0, { p: g, seg: 40, open: true });
    for (const [x, z, w, d] of [[0, -1.3, 0.4, 0.5], [0, 1.3, 0.4, 0.5]]) void [x, z, w, d];
    k.box(0.4, 0.06, 3, M.white, -1, 0.22, 0, { p: g, r: 0 }); k.box(0.4, 0.06, 3, M.white, 1, 0.22, 0, { p: g, r: 0 }); k.box(2, 0.06, 0.4, M.white, 0, 0.22, 0, { p: g, r: 0 });
    for (const [x, z] of [[-5, -8], [5, -8], [-5, 8], [5, 8]]) k.box(0.4, 3.2, 0.4, M.white, x, -1.6, z, { p: g, r: 0.05 }); }
  // gangway down the starboard (+z) side to the ice, toward the camp
  const GW = { top: V(-6, deckY(-6, P) + 0.2, hullHW(-6, 1, P) + 0.2), foot: V(7, 0.05, hullHW(7, 0, P) + 2.6) };
  { const g = k.group(0, 0, 0, 0), a = GW.top, b = GW.foot, L = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), dir = b.clone().sub(a).normalize();
    const s = k.group(mid.x, mid.y, mid.z, 0, g); s.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir);
    k.box(L, 0.18, 1.3, M.alu, 0, 0, 0, { p: s, r: 0.03 }); for (let i = 0; i < Math.floor(L / 0.45); i++) k.box(0.08, 0.06, 1.2, M.greyD, -L / 2 + 0.3 + i * 0.45, 0.12, 0, { p: s, r: 0 });
    for (const sd of [-1, 1]) { const pts = []; for (let i = 0; i <= 8; i++) pts.push(-L / 2 + i * L / 8); pts.forEach(x => k.cyl(0.025, 0.025, 1.0, M.alu, x, 0.55, sd * 0.62, { p: s, seg: 6 })); k.box(L, 0.06, 0.06, M.alu, 0, 1.05, sd * 0.62, { p: s, r: 0 }); }
    k.box(2.2, 0.25, 2.2, M.alu, b.x + 1.0, 0.12, b.z, { p: g, r: 0.03 }); }
  // ---- floodlights: on the bridge roof, the mast, the foremast and aft; aimed at the camp (+z side) and the ice
  const floods = [[13, 26.3, 8.6, 6, 0, 40], [13, 26.3, -8.6, -6, 0, -40], [12.5, 32.4, 2.6, 0, 0, 50], [40, fy + 8.8, 1.4, 22, 0, 30], [-26, 17.5, 9.5, -14, 0, 40], [2, 21, 9.4, 10, 0, 45]];
  floods.forEach(([x, y, z, tx, ty, tz], i) => { const g = k.group(x, y, z, 0); const dir = new T.Vector3(tx - x, ty - y, tz - z).normalize();
    const head = k.group(0, 0, 0, 0, g); head.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir); k.box(0.7, 0.5, 0.4, M.greyD, 0, 0, -0.1, { p: head, r: 0.05 }); k.box(0.6, 0.4, 0.06, M.lamp, 0, 0, 0.12, { p: head, r: 0.02, cast: false });
    const gl = glowSprite(T, 4.5); gl.position.copy(dir).multiplyScalar(0.4); g.add(gl); glows.push(gl);
    const bc = beamCone(T, 46, 9); bc.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir); g.add(bc); beams.push(bc); skip.push(bc, gl);
    const L = new T.SpotLight('#ffdcae', 0, 0, 0.42, 0.7, 2); L.position.set(x, y, z); L.target.position.set(tx, ty, tz); L.userData.k = i < 3 ? 5200 : 3800; L.castShadow = false; root.add(L, L.target); lamps.push(L); });
  // the ship's windows glow at night (wall emissive) and deck lights
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.userData = { kind: 'icebreaker', lamps, glows, beams, skip, crust, smoke, bridge, gangway: GW, funnelTop: V(FX - 1, FTOP + 0.6, 0), hull,
    lever: bridge.lever, key: bridge.key, BR,
    update(t, o = {}) { for (const f of upd) f(t); smoke.update(t, o.smoke ?? 0); bridge.update(t, o.lamps ?? 0); } };
  return root;
}
// smoke puffs rising from the funnel (soft painted sprites, ink rimmed), level 0..1 fades them out
function puffTex(T) { return cache(T, 'puff', () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const blob = (cx, cy, rr, col) => { x.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = rr * (0.85 + 0.15 * Math.sin(i * 2.7)); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fillStyle = col; x.fill(); };
  x.lineWidth = 9; x.strokeStyle = 'rgba(23,18,28,.75)'; x.beginPath(); x.arc(128, 128, 92, 0, TAU); x.stroke(); blob(128, 128, 92, '#dcdce2'); blob(112, 110, 52, '#f2f2f6'); blob(150, 150, 40, 'rgba(160,160,176,.5)');
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }
function funnelSmoke(T, parent, at) { const root = new T.Group(); root.position.copy(at); parent.add(root); const parts = [];
  for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex(T), transparent: true, depthWrite: false, fog: true, color: '#9a9aa8' })); s.userData.noDepth = s.userData.noCheck = true; s.userData.inkClass = 'hidden'; s.renderOrder = 4; root.add(s); parts.push({ s, ph: i / 9, r: hash2(i, 3) }); }
  return { root, update(t, lvl) { parts.forEach((p) => { const k = ((t / 3.6 + p.ph) % 1 + 1) % 1; p.s.visible = lvl > 0.01; p.s.position.set(-k * 9 + Math.sin(k * 5 + p.r * 6) * 0.6, k * 11, p.r * 1.2 - 0.6); p.s.scale.setScalar((1.2 + 5.5 * k) * (0.8 + p.r * 0.4));
    p.s.material.opacity = Math.min(1, k * 6) * Math.min(1, (1 - k) * 2) * 0.85 * lvl; p.s.material.rotation = p.r * 3 + k; }); } }; }

// ---- the bridge: consoles along the front windows, the captain's engine-control stand with a big lever and a key
function bridgeRoom(T, k, root, BR, M) {
  const g = k.group(0, 0, 0, 0, root); g.userData.keep = true; const y0 = BR.y0, xm = (BR.x0 + BR.x1) / 2, V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const floorM = new T.MeshStandardMaterial({ color: '#4a5a6a', roughness: 0.8 }), consoleM = new T.MeshStandardMaterial({ color: '#3a4a5c', roughness: 0.5 }), panelM = new T.MeshStandardMaterial({ color: '#2a3442', roughness: 0.45 });
  const scr = (col) => new T.MeshStandardMaterial({ color: '#0a1220', emissive: col, emissiveIntensity: 1.3, roughness: 0.2 });
  k.box(BR.x1 - BR.x0 - 0.4, 0.06, BR.zW * 2 - 0.4, floorM, xm, y0 + 0.03, 0, { p: g, r: 0 });
  k.box(BR.x1 - BR.x0 - 0.4, 0.08, BR.zW * 2 - 0.4, M.whiteD, xm, y0 + BR.h - 0.04, 0, { p: g, r: 0 });
  // inner faces of the aft wall (lockers, chart, clock) so it reads from inside
  const aft = k.group(BR.x0 + 0.2, y0, 0, 0, g);
  k.box(0.1, BR.h, BR.zW * 2 - 0.4, M.whiteD, 0, BR.h / 2, 0, { p: aft, r: 0 });
  for (let i = 0; i < 5; i++) k.box(0.4, 2.0, 0.9, M.grey, 0.25, 1.0, -BR.zW + 1.2 + i * 0.95, { p: aft, r: 0.03 });
  { const ct = chartTex(T); const ch = k.box(0.04, 1.1, 1.8, new T.MeshStandardMaterial({ map: ct, roughness: 0.8 }), 0.08, 1.7, 2.6, { p: aft, r: 0 }); void ch; }
  { const cl = k.cyl(0.26, 0.26, 0.06, M.white, 0.08, 2.4, 0.4, { p: aft, seg: 24 }); cl.rotation.z = Math.PI / 2; const f = k.cyl(0.22, 0.22, 0.02, new T.MeshStandardMaterial({ color: '#f8f4e8', roughness: 0.6 }), 0.12, 2.4, 0.4, { p: aft, seg: 24 }); f.rotation.z = Math.PI / 2; }
  // front console row with screens (radar green, chart blue, alarms)
  const fx0 = BR.x1 - 0.9; for (let z = -BR.zW + 1.2; z < BR.zW - 1; z += 1.7) { const c = k.group(fx0, y0, z, 0, g); k.box(0.9, 1.0, 1.55, consoleM, 0, 0.5, 0, { p: c, r: 0.06 }); const top = k.box(0.75, 0.08, 1.5, panelM, -0.05, 1.05, 0, { p: c, r: 0.02 }); top.rotation.z = 0.25;
    const s = k.box(0.06, 0.55, 0.8, scr(['#2aff8a', '#2a9aff', '#ffb02a', '#2aff8a', '#2a9aff', '#ff4a3a', '#2aff8a', '#2a9aff', '#ffb02a', '#2a9aff'][Math.abs(Math.round(z * 3)) % 10]), 0.3, 1.45, 0, { p: c, r: 0.02, cast: false }); s.rotation.z = -0.25;
    for (let i = 0; i < 5; i++) k.cyl(0.025, 0.025, 0.03, i % 2 ? M.red : M.yellow, -0.1 + i * 0.0, 1.11, -0.5 + i * 0.25, { p: c, seg: 8 }); }
  // engine-control stand (centre, facing aft): pedestal, two big throttle levers with red knobs, a key switch panel
  const EC = V(BR.x1 - 2.3, y0, 0.6); const stand = k.group(EC.x, EC.y, EC.z, 0, g);
  k.box(0.7, 1.05, 1.1, consoleM, 0, 0.525, 0, { p: stand, r: 0.06 }); const deskTop = k.box(0.9, 0.08, 1.3, panelM, -0.05, 1.08, 0, { p: stand, r: 0.03 }); deskTop.rotation.z = -0.18;
  k.box(0.08, 0.5, 0.8, scr('#2a9aff'), 0.3, 1.45, 0, { p: stand, r: 0.02, cast: false });
  const levers = [-0.18, 0.18].map((zz) => { const pv = k.group(-0.05, 1.14, zz, 0, stand); k.box(0.36, 0.05, 0.08, M.greyD, 0, -0.02, 0, { p: pv, r: 0.01 });
    const arm = k.group(0, 0, 0, 0, pv); k.cyl(0.022, 0.022, 0.42, M.steel, 0, 0.21, 0, { p: arm, seg: 8 }); k.sph(0.065, M.red, 0, 0.44, 0, { p: arm, seg: 14, seg2: 10 }); return arm; });
  // scale marks behind the levers: green AHEAD, red STOP (colour bands, no words)
  k.box(0.32, 0.02, 0.1, M.green, 0.12, 1.16, -0.38, { p: stand, r: 0 }); k.box(0.12, 0.02, 0.1, M.red, -0.13, 1.16, -0.38, { p: stand, r: 0 });
  const keyPanel = k.group(-0.05, 1.12, -0.48, 0, stand); k.box(0.22, 0.04, 0.22, M.black, 0, 0, 0, { p: keyPanel, r: 0.01 }); k.cyl(0.05, 0.05, 0.04, M.steel, 0, 0.03, 0, { p: keyPanel, seg: 16 });
  const key = k.group(0, 0.06, 0, 0, keyPanel); k.box(0.02, 0.06, 0.015, M.steel, 0, 0.02, 0, { p: key, r: 0 }); k.box(0.07, 0.06, 0.012, M.yellow, 0, 0.08, 0, { p: key, r: 0.005 }); key.scale.setScalar(1.8);
  const lamp = k.cyl(0.03, 0.03, 0.02, new T.MeshStandardMaterial({ color: '#1a3a1a', emissive: '#30ff60', emissiveIntensity: 2 }), 0.08, 1.12, -0.48, { p: stand, seg: 10 });
  // captain's chair (aft of the stand) and a second console to the side
  { const ch = k.group(EC.x - 1.5, y0, EC.z - 1.6, 0, g); k.cyl(0.06, 0.12, 0.6, M.greyD, 0, 0.3, 0, { p: ch, seg: 10 }); k.box(0.62, 0.14, 0.6, M.black, 0, 0.66, 0, { p: ch, r: 0.05 }); k.box(0.14, 0.75, 0.6, M.black, -0.28, 1.05, 0, { p: ch, r: 0.05 }); }
  // ceiling lights
  for (const [x, z] of [[xm, -4], [xm, 0], [xm, 4]]) { k.box(1.4, 0.05, 0.3, M.lamp, x, y0 + BR.h - 0.1, z, { p: g, r: 0, cast: false }).material = new T.MeshStandardMaterial({ color: '#fff8e8', emissive: '#fff4dc', emissiveIntensity: 1.6 });
    const L = new T.PointLight('#ffe8c8', 0, 9, 1.6); L.position.set(x, y0 + BR.h - 0.4, z); L.userData.k = 6; root.add(L); lamps.push(L); }
  const lever = (kk) => { levers.forEach((a) => (a.rotation.z = lerp(-0.55, 0.45, kk))); };
  const keyF = (kk) => { key.rotation.y = lerp(0, -Math.PI / 2, kk); lamp.material.emissive.set(kk > 0.5 ? '#ff2a1a' : '#30ff60'); };
  lever(0); keyF(0);
  return { group: g, lamps, lever, key: keyF, update() {},
    marks: { captain: V(EC.x - 0.75, y0, EC.z + 0.05), lever: V(EC.x - 0.05, y0 + 1.6, EC.z - 0.18), key: V(EC.x - 0.05, y0 + 1.2, EC.z - 0.48), stand: EC.clone(), window: V(BR.x1, y0 + 2, 0) } };
}
function chartTex(T) { return cache(T, 'chart', () => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#f2ead2'; x.fillRect(0, 0, 512, 320);
  x.fillStyle = '#dfe9f2'; x.fillRect(20, 20, 472, 280); x.strokeStyle = 'rgba(80,110,150,.4)'; x.lineWidth = 1; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(20 + i * 40, 20); x.lineTo(20 + i * 40, 300); x.stroke(); x.beginPath(); x.moveTo(20, 20 + i * 25); x.lineTo(492, 20 + i * 25); x.stroke(); }
  x.fillStyle = '#e8dcc0'; x.beginPath(); x.moveTo(20, 230); x.bezierCurveTo(120, 210, 160, 280, 260, 300); x.lineTo(20, 300); x.fill(); x.beginPath(); x.moveTo(380, 20); x.bezierCurveTo(400, 80, 470, 100, 492, 90); x.lineTo(492, 20); x.fill();
  x.strokeStyle = '#d02a2a'; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(120, 200); x.bezierCurveTo(200, 150, 280, 160, 400, 90); x.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }

// ================================================================ CAMP PIECES ======================================
// pyramid polar tent (Scott-style): 4 sides, snow valance, guy lines, a dark door; ~2.3 m tall. o.color 'O' | 'Y' | 'R' | 'G'
export function tent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'tent'; const k = makeKit(T, root), h = o.h ?? 2.3, b = o.b ?? 1.45, m = M['tent' + (o.color || 'O')];
  const g = new T.ConeGeometry(b * 1.41, h, 4, 1, true); g.rotateY(Math.PI / 4); g.translate(0, h / 2, 0); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 2); }
  k.mesh(g, m, 0, 0, 0, { ink: 'box', cls: 'world' });
  const vg = new T.CylinderGeometry(b * 1.55, b * 1.62, 0.28, 4, 1, true); vg.rotateY(Math.PI / 4); k.mesh(vg, M.snow, 0, 0.12, 0, { ink: 'box', uv: 2 });
  k.cyl(0.035, 0.035, 0.4, M.wood, 0, h + 0.1, 0, { seg: 6 });
  const dsh = new T.Shape(); dsh.moveTo(-0.38, 0); dsh.lineTo(0.38, 0); dsh.lineTo(0, 1.25); dsh.closePath(); const d = k.ext(dsh, 0.02, M.navy, 0, 0.15, b * 0.98 - 0.06, { bevel: 0.01 }); d.rotation.x = -Math.atan2(b, h) * 0.98;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { line(T, k, root, [sx * b * 0.55, h * 0.62, sz * b * 0.55], [sx * (b + 1.1), 0.02, sz * (b + 1.1)], 0.012, M.black); k.cyl(0.03, 0.02, 0.3, M.yellow, sx * (b + 1.1), 0.1, sz * (b + 1.1), { seg: 6 }); }
  root.userData = { kind: 'tent', door: new T.Vector3(0, 0, b + 0.3), h }; return root; }
// instrument hut: a small corrugated box on skids with a door, a lit window, a vent and a mast with instruments
export function hut(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'hut'; const k = makeKit(T, root), w = o.w ?? 3.2, d = o.d ?? 2.3, h = o.h ?? 2.3, body = o.blue ? M.hutB : M.hutW;
  for (const sz of [-1, 1]) { k.box(w + 0.6, 0.16, 0.18, M.wood, 0, 0.08, sz * (d / 2 - 0.25), { r: 0.04, uv: 1 }); }
  k.box(w, h, d, body, 0, 0.18 + h / 2, 0, { r: 0.08, uv: [1.6, 2.2] }); k.box(w + 0.2, 0.14, d + 0.2, M.whiteD, 0, 0.18 + h + 0.07, 0, { r: 0.04 });
  k.box(w + 0.1, 0.12, d + 0.1, M.snow, 0, 0.18 + h + 0.18, 0, { r: 0.06, uv: 2 });
  k.box(0.9, 1.8, 0.06, M.greyD, -w / 4, 0.18 + 0.95, d / 2 + 0.03, { r: 0.02 }); k.box(0.06, 0.2, 0.04, M.steel, -w / 4 + 0.32, 0.18 + 1.0, d / 2 + 0.07, { r: 0.01 });
  const win = k.box(0.7, 0.5, 0.05, M.glass, w / 4, 0.18 + 1.45, d / 2 + 0.03, { r: 0.01, cast: false }); win.material = M.glass;
  k.box(0.5, 0.3, 0.3, M.grey, w / 2 - 0.4, 0.18 + h + 0.4, -d / 4, { r: 0.04 });
  const mg = k.group(-w / 2 + 0.3, 0.18 + h, -d / 2 + 0.3, 0); k.cyl(0.04, 0.05, 3, M.steel, 0, 1.5, 0, { p: mg, seg: 8 }); k.box(0.7, 0.04, 0.04, M.steel, 0, 2.9, 0, { p: mg, r: 0 });
  for (const sx of [-0.35, 0.35]) k.sph(0.08, M.white, sx, 3.0, 0, { p: mg, seg: 10, seg2: 8 });
  // cable box with an orange plug lead
  k.box(0.4, 0.5, 0.3, M.yellow, w / 2 + 0.25, 0.5, d / 4, { r: 0.04 });
  root.userData = { kind: 'hut', door: new T.Vector3(-w / 4, 0, d / 2 + 0.5), plug: new T.Vector3(w / 2 + 0.25, 0.3, d / 4) }; return root; }
// Nansen sled: two curved wooden runners, slats, lashed aluminium cases and a red bag; ~3 m long along x
export function sled(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'sled'; const k = makeKit(T, root), L = o.L ?? 3;
  for (const sz of [-0.42, 0.42]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = -L / 2 + u * L; pts.push([x, 0.04 + (u > 0.82 ? Math.pow((u - 0.82) / 0.18, 2) * 0.45 : 0), sz]); } k.tube(pts, 0.035, M.wood, { segs: 30, radial: 6 });
    for (let i = 0; i < 5; i++) k.cyl(0.025, 0.025, 0.32, M.wood, -L / 2 + 0.3 + i * (L - 0.9) / 4, 0.2, sz, { seg: 6 }); }
  for (let i = 0; i < 9; i++) k.box(0.1, 0.035, 1.0, M.wood, -L / 2 + 0.25 + i * (L - 0.7) / 8, 0.36, 0, { r: 0.01 });
  if (o.load !== false) { k.box(0.9, 0.5, 0.6, M.alu, -0.6, 0.63, 0.12, { r: 0.04 }); k.box(0.7, 0.45, 0.55, M.alu, 0.35, 0.6, -0.1, { r: 0.04 }); k.box(0.5, 0.35, 0.5, M.orange, 0.3, 1.0, 0.1, { r: 0.08 });
    k.sph(1, M.red, -0.5, 1.02, -0.1, { s: [0.45, 0.25, 0.3], seg: 14, seg2: 10 }); for (const x of [-0.6, 0.35]) k.box(0.05, 0.02, 1.02, M.black, x, 0.9, 0, { r: 0 }); }
  root.userData = { kind: 'sled', front: new T.Vector3(L / 2 + 0.3, 0.4, 0), rope: new T.Vector3(L / 2 + 0.05, 0.4, 0) }; return root; }
// portable light tower: a skid with a generator box, a mast and four lamp heads; userData.lamp (local), .dir
export function lightTower(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'lightTower'; const k = makeKit(T, root), h = o.h ?? 6;
  k.box(2.2, 1.1, 1.3, M.yellow, 0, 0.75, 0, { r: 0.1 }); k.box(2.4, 0.2, 1.5, M.greyD, 0, 0.1, 0, { r: 0.04 }); k.box(0.8, 0.4, 0.05, M.black, 0.4, 0.8, 0.66, { r: 0.01 });
  k.cyl(0.08, 0.1, h, M.steel, -0.6, h / 2 + 1.2, 0, { seg: 10 }); const hd = k.group(-0.6, h + 1.2, 0, 0); hd.rotation.x = 0.35;
  for (const [x, y] of [[-0.35, 0.25], [0.35, 0.25], [-0.35, -0.25], [0.35, -0.25]]) { k.box(0.6, 0.45, 0.25, M.greyD, x, y, 0, { p: hd, r: 0.04 }); k.box(0.5, 0.36, 0.04, M.lamp, x, y, 0.14, { p: hd, r: 0.01, cast: false }); }
  const gl = glowSprite(T, 3.2); gl.position.set(-0.6, h + 1.2, 0.3); root.add(gl);
  root.userData = { kind: 'lightTower', glow: gl, lamp: new T.Vector3(-0.6, h + 1.2, 0.3), dir: new T.Vector3(0, -Math.sin(0.35), Math.cos(0.35)) }; return root; }
// meteorological mast: a 10 m lattice tower with guy wires, cup anemometers (spinning), a wind vane, sensor boxes
export function metMast(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'metMast'; const k = makeKit(T, root), h = o.h ?? 10, a = 0.32, upd = [];
  for (const [x, z] of [[a, 0], [-a / 2, a * 0.87], [-a / 2, -a * 0.87]]) k.cyl(0.03, 0.03, h, M.steel, x, h / 2, z, { seg: 6 });
  for (let y = 0.6; y < h; y += 0.8) { const pts = [[a, 0], [-a / 2, a * 0.87], [-a / 2, -a * 0.87], [a, 0]]; for (let i = 0; i < 3; i++) line(T, k, root, [pts[i][0], y, pts[i][1]], [pts[i + 1][0], y + 0.8, pts[i + 1][1]], 0.012, M.steel); }
  for (const yy of [3.5, 7, h]) { const arm = k.group(0, yy, 0, (yy * 1.7) % TAU); k.box(1.4, 0.05, 0.05, M.steel, 0.7, 0, 0, { p: arm, r: 0 });
    const cups = k.group(1.4, 0.15, 0, 0, arm); k.cyl(0.015, 0.015, 0.3, M.steel, 0, 0, 0, { p: cups, seg: 6 }); for (let i = 0; i < 3; i++) { const c = k.sph(0.06, M.white, Math.cos(i * TAU / 3) * 0.16, 0.15, Math.sin(i * TAU / 3) * 0.16, { p: cups, seg: 10, seg2: 6 }); void c; }
    cups.userData.keep = true; upd.push((t) => { cups.rotation.y = t * 9 + yy; }); k.box(0.25, 0.3, 0.2, M.white, 0.35, -0.2, 0, { p: arm, r: 0.03 }); }
  for (const [x, z] of [[4, 0], [-2, 3.5], [-2, -3.5]]) line(T, k, root, [0, h * 0.8, 0], [x, 0, z], 0.01, M.black);
  k.box(0.7, 0.9, 0.5, M.white, 0.6, 0.6, 0.5, { r: 0.04 });
  root.userData = { kind: 'metMast', update: (t) => upd.forEach(f => f(t)) }; return root; }
// snowmobile: chunky body, seat, windscreen, two skis, the track; faces +x
export function skidoo(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'skidoo'; const k = makeKit(T, root), col = o.color === 'Y' ? M.yellow : M.orange;
  for (const sz of [-0.45, 0.45]) { k.box(1.2, 0.05, 0.16, M.black, 0.9, 0.05, sz, { r: 0.02 }); const tip = k.box(0.3, 0.05, 0.16, M.black, 1.55, 0.14, sz, { r: 0.02 }); tip.rotation.z = 0.6; k.cyl(0.03, 0.03, 0.45, M.greyD, 0.95, 0.28, sz, { seg: 6 }); }
  k.box(1.9, 0.4, 0.62, M.rubber, -0.45, 0.25, 0, { r: 0.15 }); k.box(1.3, 0.55, 0.95, col, 0.45, 0.6, 0, { r: 0.22 }); k.box(1.5, 0.3, 0.7, M.black, -0.45, 0.72, 0, { r: 0.12 });
  const ws = k.box(0.05, 0.4, 0.8, M.bridgeGlass, 0.75, 1.02, 0, { r: 0.02 }); ws.rotation.z = 0.5; k.box(0.12, 0.05, 0.9, M.black, 0.55, 0.98, 0, { r: 0.02 });
  k.box(0.1, 0.12, 0.3, M.lamp, 1.1, 0.7, 0, { r: 0.02 });
  root.userData = { kind: 'skidoo' }; return root; }
// marker pole with a waving pennant; colour 'red' | 'green' | 'yellow' | 'orange'
export function marker(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'marker'; const k = makeKit(T, root), h = o.h ?? 2.2, c = { red: '#e02a2a', green: '#22b04a', yellow: '#ffcc1a', orange: '#ff7a1a', blue: '#2a6ad8' }[o.color || 'red'];
  k.cyl(0.025, 0.03, h, new T.MeshStandardMaterial({ color: '#d8b86a', roughness: 0.6 }), 0, h / 2, 0, { seg: 6 });
  const w = 0.55, fh = 0.36, geo = new T.PlaneGeometry(w, fh, 8, 4); geo.translate(w / 2, -fh / 2, 0); const base = Float32Array.from(geo.attributes.position.array);
  const fm = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: 0.8, side: T.DoubleSide })); fm.position.set(0.03, h - 0.04, 0); fm.userData.keep = true; fm.userData.inkClass = 'silhouette'; fm.castShadow = false; root.add(fm);
  const seed = o.seed ?? 1; root.userData = { kind: 'marker', update(t) { const P = geo.attributes.position, a = P.array; for (let i = 0; i < P.count; i++) { const x0 = base[i * 3], u = x0 / w, ph = t * 7 - u * 6 + seed; a[i * 3 + 2] = Math.sin(ph) * (0.03 + 0.09 * u); a[i * 3] = x0 * (1 - 0.05 * u); } P.needsUpdate = true; geo.computeVertexNormals(); } };
  return root; }
export function crateStack(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'crates'; const k = makeKit(T, root), r = K.rng(o.seed ?? 3);
  for (let i = 0; i < (o.n ?? 4); i++) { const big = r() < 0.5, w = big ? 0.9 : 0.65, h = big ? 0.55 : 0.45; k.box(w, h, 0.6, r() < 0.5 ? M.alu : M.wood, (i % 2) * 1.0 - 0.5 + (r() - 0.5) * 0.1, h / 2 + Math.floor(i / 2) * 0.56, (r() - 0.5) * 0.2, { r: 0.04, uv: 1 }); }
  root.userData = { kind: 'crates' }; return root; }

// ================================================================ CRACK ZONE =======================================
// two thick floating slabs meeting along a zig-zag crack; slab B (+z) slides away to open a lead of black water.
// The page's ground must leave the zone (x0..x1, z0..z1) open (arcticWorld cuts it). A dark ribbon draws the crack
// growing along the line (grow 0..1, from x1 toward x0) before it opens.
export function crackZone(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'crackZone'; const x0 = o.x0 ?? -22, x1 = o.x1 ?? 22, z0 = o.z0 ?? -13, z1 = o.z1 ?? 13, th = o.th ?? 1.4, top = 0.03, r = K.rng(o.seed ?? 11);
  const line_ = []; { const n = 16; for (let i = 0; i <= n; i++) { const x = lerp(x1, x0, i / n); line_.push([x, (i === 0 || i === n) ? 0 : (r() - 0.5) * 2.6 + Math.sin(i * 1.3) * 0.8]); } }
  const zAt = (x) => { for (let i = 0; i < line_.length - 1; i++) { const [xa, za] = line_[i], [xb, zb] = line_[i + 1]; if ((x <= xa && x >= xb)) return lerp(za, zb, (xa - x) / (xa - xb)); } return 0; };
  const slab = (side) => { const s = new T.Shape(); const pts = side < 0 ? [[x1, z0], [x0, z0], ...line_.slice().reverse()] : [[x0, z1], [x1, z1], ...line_]; s.moveTo(pts[0][0], -pts[0][1]); for (const [x, z] of pts.slice(1)) s.lineTo(x, -z); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 1, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, top - th, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6); bakeInkNormals(g, 'box');
    const m = new T.Mesh(g, [M.snow, M.ice]); m.castShadow = false; m.receiveShadow = true; m.userData.inkClass = 'silhouette'; m.userData.keep = true; return m; };
  const A = new T.Group(), B = new T.Group(); A.add(slab(-1)); B.add(slab(1)); root.add(A, B);
  // feathered snow berms hide the far edges (they move with the slabs)
  { const blocks = [], blocksB = []; for (let i = 0; i < 26; i++) { const x = lerp(x0, x1, i / 25); blocks.push([x + (r() - 0.5), 0.05, z0 - 0.2 + (r() - 0.5) * 0.6, 0.5 + r() * 0.5, 0.5, r() * TAU, 900 + i]); blocksB.push([x + (r() - 0.5), 0.05, z1 + 0.2 + (r() - 0.5) * 0.6, 0.5 + r() * 0.5, 0.5, r() * TAU, 950 + i]); }
    iceBlocks(T, A, blocks, { cast: false }); iceBlocks(T, B, blocksB, { cast: false }); }
  const water = new T.Mesh(new T.PlaneGeometry(x1 - x0 + 4, z1 - z0 + 20, 1, 1), M.water); water.rotation.x = -Math.PI / 2; water.position.set((x0 + x1) / 2, -0.42, (z0 + z1) / 2 + 6); water.userData.keep = true; water.userData.inkClass = 'silhouette'; water.userData.noCheck = true; root.add(water);
  // glints on the black water (floodlight reflections): a few additive streaks
  const glints = []; for (let i = 0; i < 6; i++) { const s = glowSprite(T, 1.2, '#ffd8a0'); s.scale.set(2.6, 0.35, 1); s.position.set(lerp(x0 + 4, x1 - 4, i / 5), -0.38, zAt(lerp(x0 + 4, x1 - 4, i / 5)) + 0.6); s.visible = false; root.add(s); glints.push(s); }
  // the crack ribbon: a strip along the line, jagged width, drawn from x1 toward x0
  const rib = (() => { const pos = [], idx = []; let n = 0; for (let i = 0; i < line_.length - 1; i++) { const [xa, za] = line_[i], [xb, zb] = line_[i + 1]; for (let j = 0; j < 6; j++) { const u = j / 6, x = lerp(xa, xb, u), z = lerp(za, zb, u), w = 0.16 + 0.22 * hash2(i * 7 + j, 3);
      pos.push(x, top + 0.035, z - w, x, top + 0.035, z + w); if (n) idx.push((n - 1) * 2, (n - 1) * 2 + 1, n * 2, (n - 1) * 2 + 1, n * 2 + 1, n * 2); n++; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#0a1428', side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.userData.noCheck = true; m.userData.keep = true; m.userData.inkClass = 'hidden'; m.userData.count = idx.length; root.add(m); return m; })();
  // frost smoke over open water (sea smoke): soft puffs rising from the lead
  const fog = []; for (let i = 0; i < 10; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex(T), transparent: true, depthWrite: false, fog: true, color: '#c8d4f0' })); s.userData.noDepth = s.userData.noCheck = true; s.userData.inkClass = 'hidden'; s.visible = false; root.add(s); fog.push({ s, x: lerp(x0 + 2, x1 - 2, hash2(i, 9)), ph: hash2(i, 4) }); }
  let open = 0;
  const set = (grow, w, t = 0) => { open = w; B.position.z = w; rib.visible = grow > 0.001 && w < 0.5; rib.geometry.setDrawRange(0, Math.floor(rib.userData.count * clamp(grow) / 6) * 6);
    water.visible = w > 0.01; glints.forEach((s, i) => { s.visible = w > 0.4; s.position.z = zAt(s.position.x) + w * 0.5; s.material.opacity = 0.35 + 0.25 * Math.sin(t * 3 + i * 2); });
    fog.forEach((f) => { const k = ((t / 4 + f.ph) % 1 + 1) % 1; f.s.visible = w > 0.6; f.s.position.set(f.x + k * 1.5, -0.2 + k * 2.2, zAt(f.x) + w * 0.5); f.s.scale.setScalar((0.6 + 2.2 * k) * Math.min(1, w / 2)); f.s.material.opacity = Math.min(1, k * 5) * (1 - k) * 0.3; }); };
  set(0, 0);
  root.userData = { kind: 'crackZone', slabA: A, slabB: B, set, line: line_, zAt, get open() { return open; }, bounds: [x0, x1, z0, z1], water, skip: [rib, water, ...glints, ...fog.map(f => f.s)] };
  return root;
}

// ================================================================ GROUND ===========================================
function axis(half, step, far, ratio = 1.1) { const a = []; for (let v = -half; v <= half + 1e-6; v += step) a.push(+v.toFixed(4)); const out = []; let s = step, v = half; while (v < far) { s *= ratio; v += s; out.push(v); } return [...out.map(q => -q).reverse(), ...a, ...out]; }
function packIce(T, o = {}) { const M = mats(T), half = o.half ?? 70, cuts = o.cuts || [], ridges = o.ridges || [], flats = o.flats || [];
  const ridgeH = (x, z) => { let h = 0; for (const [ax, az, bx, bz, w, hh] of ridges) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, t = clamp(((x - ax) * dx + (z - az) * dz) / L2), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(x - qx, z - qz);
    if (d < w) h = Math.max(h, hh * Math.pow(1 - d / w, 1.6) * (0.6 + 0.6 * vnoise(x * 0.4, z * 0.4)) * sstep(0, 0.08, t) * sstep(1, 0.92, t)); } return h; };
  const H = (x, z) => { const r = Math.hypot(x, z); let fl = 1; for (const [fx, fz, fr] of flats) fl = Math.min(fl, sstep(fr * 0.6, fr, Math.hypot(x - fx, z - fz)));
    let h = (fbm(x * 0.05 + 3, z * 0.05) - 0.5) * 0.35 * fl + (fbm(x * 0.004, z * 0.004 + 7) - 0.5) * 4 * sstep(150, 700, r) + ridgeH(x, z);
    { const q = (z + (fbm(x * 0.03, z * 0.03) - 0.5) * 7 + x * 0.08) / 3.1, f = q - Math.floor(q); h += (f < 0.7 ? sstep(0.1, 0.7, f) : 1 - sstep(0.7, 0.85, f)) * 0.12 * fl * sstep(0.45, 0.75, vnoise(x * 0.08 + Math.floor(q) * 13, Math.floor(q))); }
    for (const [cx0, cx1, cz0, cz1] of cuts) if (x > cx0 && x < cx1 && z > cz0 && z < cz1) h = -60;
    return h; };
  const xs = axis(half, o.step ?? 0.5, o.far ?? 2400), nx = xs.length, n = nx * nx, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  const CB = [0.66, 0.78, 1.0];
  for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = xs[j], y = H(x, z), q = j * nx + i; pos.set([x, y, z], q * 3); uv[q * 2] = x / 7; uv[q * 2 + 1] = -z / 7;
    const lee = clamp((H(x, z - 0.3) - H(x, z + 0.3)) * 2.5 + 0.5 * ridgeH(x, z) * 0.4), big = fbm(x * 0.01 + 3, z * 0.01), kk = clamp(0.4 * lee + 0.28 * sstep(0.45, 0.8, big) + 0.12 * sstep(0.4, 0.8, fbm(x * 0.06, z * 0.06)));
    col.set([lerp(1, CB[0], kk), lerp(1, CB[1], kk), 1], q * 3); }
  for (let j = 0; j < nx - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  bakeInkNormals(g, 'box'); g.attributes.inkN.array.fill(0);
  const m = new T.Mesh(g, M.snowV); m.receiveShadow = true; m.castShadow = false; m.userData.inkClass = 'silhouette'; m.userData.keep = true; m.userData.noCheck = true; m.name = 'packIce'; m.userData.height = H; return m; }

// ================================================================ THE WORLD ========================================
export function arcticWorld(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'arcticWorld'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 3);
  const SHIPC = V(0, 0, -50), CZ = { x0: -22, x1: 22, z0: -13, z1: 13 };
  const skip = [], lamps = [], glows = [], beams = [], upd = [];
  // sky and ground
  const sky = polarSky(T, { r: 1700 }); root.add(sky); skip.push(sky);
  const ridges = [[-120, -110, 60, -150, 6, 2.4], [70, -95, 160, -40, 5, 1.8], [-150, 20, -90, 90, 5, 2.0], [40, 60, 150, 110, 6, 2.2], [-60, 120, 30, 150, 5, 1.6], [-200, -40, -180, -160, 7, 2.6]];
  const ground = packIce(T, { cuts: [[CZ.x0, CZ.x1, CZ.z0, CZ.z1]], ridges, flats: [[0, 0, 30], [0, -30, 30]] }); root.add(ground);
  // pressure ridge blocks along the ridge lines and a ring of rubble round the hull
  { const list = []; ridges.forEach(([ax, az, bx, bz, w, hh], l) => { const n = Math.floor(Math.hypot(bx - ax, bz - az) / 2.6); for (let i = 0; i < n; i++) { const t = i / (n - 1), s = 0.8 + r() * 1.5; list.push([lerp(ax, bx, t) + (r() - 0.5) * w * 0.6, hh * 0.45 + r() * 0.5, lerp(az, bz, t) + (r() - 0.5) * w * 0.6, s, 0.6 + r() * 0.5, r() * TAU, l * 60 + i]); } });
    for (const sd of [-1, 1]) for (let x = -SHIP.L / 2 - 2; x < SHIP.L / 2 - 6; x += 1.6) { const hw = hullHW(x, 0); if (hw < 0.5) continue; const s = 0.4 + r() * 0.8; list.push([SHIPC.x + x + (r() - 0.5) * 0.8, 0.05 + r() * 0.2, SHIPC.z + sd * (hw + 0.4 + r() * 1.4), s, 0.55, r() * TAU, 500 + x * 3 + sd]); }
    for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 34 + r() * 40, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8 + 10; if (z < -30 && z > -72 && Math.abs(x) < 52) continue; list.push([x, 0.02, z, 0.3 + r() * 0.6, 0.5, r() * TAU, 700 + i]); }
    iceBlocks(T, root, list); }
  // the ship
  const ship = icebreaker(T, {}); ship.position.copy(SHIPC); root.add(ship); ship.userData.lamps.forEach(l => lamps.push(l)); skip.push(...ship.userData.skip); glows.push(...ship.userData.glows); beams.push(...ship.userData.beams);
  const SP = (v) => v.clone().add(SHIPC);
  // the crack zone (camp centre) with tents and huts on both slabs
  const crack = crackZone(T, { ...CZ }); root.add(crack); skip.push(...crack.userData.skip); const A = crack.userData.slabA, B = crack.userData.slabB, zAt = crack.userData.zAt;
  const place = (obj, parent, x, z, ry = 0) => { obj.position.set(x, 0, z); obj.rotation.y = ry; parent.add(obj); return obj; };
  const tents = [], huts = [], markers = [];
  // slab A (ship side): two huts, a tent, the light tower, the met mast, crates
  huts.push(place(hut(T, { blue: true }), A, -12, -7, 0.1)); huts.push(place(hut(T, {}), A, 9, -8.5, -0.15));
  tents.push(place(tent(T, { color: 'Y' }), A, -3.5, -6, 0.3));
  const tower = place(lightTower(T, {}), A, 3.5, -10, 0.15); const mast = place(metMast(T, {}), root, -30, -14, 0); upd.push(mast.userData.update);
  place(crateStack(T, { seed: 4 }), A, -7.5, -4.2, 0.4); place(sled(T, {}), A, 14.5, -4.5, 0.25); place(skidoo(T, {}), A, -16.5, -3.5, 2.5);
  // slab B (far side, toward the camera from the ship): tents (one right by the crack to drag), a hut, a sled
  tents.push(place(tent(T, { color: 'O' }), B, -2.5, zAt(-2.5) + 3.4, -0.2)); tents.push(place(tent(T, { color: 'R' }), B, 6, zAt(6) + 4.2, 0.35)); tents.push(place(tent(T, { color: 'G' }), B, -10.5, zAt(-10.5) + 5, 0.1));
  huts.push(place(hut(T, {}), B, 14.5, 7.5, Math.PI + 0.1)); place(sled(T, {}), B, -15.5, 6.5, -0.3); place(crateStack(T, { seed: 8, n: 3 }), B, 10.5, 9.5, 0.2);
  // marker flags lining the path from the gangway to the camp, and round the camp
  const GF = SP(ship.userData.gangway.foot); const flagLine = [];
  for (let i = 0; i < 6; i++) { const p = GF.clone().lerp(V(-1.5, 0, CZ.z0 - 1.5), (i + 0.5) / 6); for (const sd of [-1, 1]) { const m = marker(T, { color: i % 2 ? 'red' : 'green', seed: i * 2 + sd }); m.position.set(p.x + sd * 1.6, p.y, p.z); root.add(m); markers.push(m); if (sd > 0) flagLine.push(p.clone()); } }
  for (const [x, z, c, par] of [[-20, 8, 'yellow', B], [20, 9, 'yellow', B], [-20, -10, 'orange', A], [20, -11, 'orange', A], [-7, 11.5, 'red', B]]) { const m = marker(T, { color: c, seed: x + z }); m.position.set(x, 0, z); par.add(m); markers.push(m); }
  // power cables: ship -> camp hut on slab A, and across the crack to slab B (they stretch when it opens)
  const cableM = new T.MeshStandardMaterial({ color: '#1a1a22', roughness: 0.7 }), cables = [];
  const cable = (pa, pb, parentA, parentB) => { const mesh = new T.Mesh(new T.BufferGeometry(), cableM); mesh.userData.keep = true; mesh.userData.noCheck = true; mesh.castShadow = false; root.add(mesh); const c = { mesh, pa, pb, parentA, parentB, key: '' }; cables.push(c); return c; };
  const wp_ = (obj, v) => { obj.updateMatrixWorld(true); return root.worldToLocal(obj.localToWorld(v.clone())); };
  cable(SP(ship.userData.gangway.foot).add(V(1.5, 0.05, 1)), V(10.5, 0.05, -7.6), root, root);
  cable(V(-10.4, 0.5, -6.2), V(-10.5, 0.05, 4.2), A, B); cable(V(11, 0.5, -7.2), V(14.6, 0.05, 5.9), A, B); cable(V(4, 0.3, -9.5), V(6.2, 0.05, 2.6), A, B);
  function updCables() { for (const c of cables) { const a = c.parentA === root ? c.pa : wp_(c.parentA, c.pa), b = c.parentB === root ? c.pb : wp_(c.parentB, c.pb), key = a.toArray().concat(b.toArray()).map(v => v.toFixed(2)).join(); if (key === c.key) continue; c.key = key;
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = a.clone().lerp(b, u); const zc = zAt(p.x), gap = crack.userData.open; let y = 0.05 + Math.sin(u * Math.PI * 9) * 0.0;
      if (gap > 0.05 && p.z > zc - 0.4 && p.z < zc + gap + 0.4) y = 0.05 + gap * 0.04 - 0.25 * Math.sin(clamp((p.z - zc + 0.4) / (gap + 0.8)) * Math.PI) * clamp(gap / 3); p.y = Math.max(p.y, y);
      p.x += Math.sin(u * 11 + a.x) * 0.25 * Math.sin(u * Math.PI); pts.push(p); }
    c.mesh.geometry.dispose(); c.mesh.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 48, 0.035, 5, false); } }
  // camp light towers + their lamps (spot lights pointing into the camp)
  const towers = [tower]; { const t2 = place(lightTower(T, {}), B, -16, 10.5, Math.PI - 0.5); towers.push(t2); }
  towers.forEach((tw, i) => { const L = new T.SpotLight('#ffe2b8', 0, 0, 0.75, 0.8, 2); tw.add(L); L.position.copy(tw.userData.lamp); L.target.position.copy(tw.userData.lamp.clone().add(tw.userData.dir.clone().multiplyScalar(10))); tw.add(L.target); L.userData.k = 420; lamps.push(L);
    glows.push(tw.userData.glow); skip.push(tw.userData.glow); });
  // a thermometer post by the ship-side hut (insert shots put the camera on it)
  const thermo = V(-8.8, 0, -9.2); { const g = k.group(thermo.x, 0, thermo.z, 0.2); k.box(0.12, 1.6, 0.12, M.wood, 0, 0.8, 0, { p: g, r: 0.02 }); k.box(0.5, 0.06, 0.4, M.snow, 0, 1.62, 0, { p: g, r: 0.03 }); A.attach(g); }
  // falling / drifting snow near the camp (points, wraps in a box round the origin)
  const snow = (() => { const n = 1600, pos = new Float32Array(n * 3), seeds = new Float32Array(n * 3); for (let i = 0; i < n; i++) { seeds.set([r() * 70 - 35, r() * 14, r() * 70 - 40], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const tx = new T.CanvasTexture(c); const m = new T.Points(g, new T.PointsMaterial({ size: 0.07, map: tx, transparent: true, depthWrite: false, color: '#f4f8ff', opacity: 0.85, sizeAttenuation: true }));
    m.userData.noDepth = m.userData.noCheck = true; m.userData.inkClass = 'hidden'; m.frustumCulled = false; root.add(m);
    return { m, update(t, lvl) { m.visible = lvl > 0.01; if (!m.visible) return; for (let i = 0; i < n; i++) { const sx = seeds[i * 3], sy = seeds[i * 3 + 1], sz = seeds[i * 3 + 2]; const y = ((sy - t * 0.9) % 14 + 14) % 14, xx = ((sx + t * 2.2 + Math.sin(t + i) * 0.4 + 35) % 70 + 70) % 70 - 35;
      pos[i * 3] = xx; pos[i * 3 + 1] = y; pos[i * 3 + 2] = sz + Math.sin(t * 0.7 + i) * 0.3; } g.attributes.position.needsUpdate = true; m.material.opacity = 0.8 * lvl; } }; })();
  skip.push(snow.m);
  mergeStatic(T, A); mergeStatic(T, B);
  // light state
  const sunDir = new T.Vector3(...MOONDIR).normalize(); let light = lightAt(T, 2);
  const val = (v, t, d) => (v == null ? d : typeof v === 'function' ? v(t) : v);
  function update(t, s = {}) { const ph = clamp(val(s.sky, t, 2), 0, 2); light = lightAt(T, ph); const lv = clamp(val(s.lamps, t, ph >= 1.5 ? 1 : 0));
    light.env.lamps = lv; root.userData.light = light; const L = light.sky;
    const sd = sunDirAt(T, L.sunEl), md = new T.Vector3(...MOONDIR).normalize();
    sky.userData.set({ top: L.top, mid: L.mid, hor: L.hor, glow: L.glow, sunDir: sd, moonDir: md, sunK: L.sunK, moonK: L.moonK, stars: L.stars * val(s.stars, t, 1), aurora: L.aurora * val(s.aurora, t, 1), t });
    const ld = s.sun ? s.sun.clone().normalize() : (ph < 1.4 ? sunDirAt(T, Math.max(6, L.sunEl + 6)) : md); sunDir.copy(ld);
    // lamps: glows, beams, lit windows, light tower heads
    glows.forEach((g) => { g.visible = lv > 0.02; g.material.opacity = lv; }); const bk = val(s.beams, t, 1); beams.forEach((b) => { b.visible = lv * bk > 0.02; b.material.opacity = 0.085 * lv * bk; });
    M.wall.emissiveIntensity = 1.4 * clamp(ph - 1) * Math.max(lv, 0.5); M.lamp.emissiveIntensity = 3.5 * lv; M.glass.emissiveIntensity = 1.2 * clamp(ph - 1);
    ship.userData.update(t, { smoke: val(s.smoke, t, 0), lamps: lv });
    const cr = val(s.crack, t, [0, 0]); crack.userData.set(cr[0], cr[1], t); updCables();
    markers.forEach(m => m.userData.update(t)); for (const f of upd) f(t);
    snow.update(t, val(s.snow, t, ph > 1.5 ? 0.6 : 0)); }
  update(0, {});
  const BRm = ship.userData.bridge.marks;
  root.userData = { kind: 'arcticWorld', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, sky, ground, ship, crack, bridge: ship.userData.bridge,
    marks: { ship: SHIPC.clone(), gangwayFoot: GF, gangwayTop: SP(ship.userData.gangway.top), bow: SP(V(SHIP.L / 2, 10, 0)), funnelTop: SP(ship.userData.funnelTop),
      bridge: SP(BRm.captain), lever: SP(BRm.lever), key: SP(BRm.key), stand: SP(BRm.stand), window: SP(BRm.window), camp: V(0, 0, 0),
      tents: tents.map(o => wp_(o, V(0, 0, 0))), huts: huts.map(o => wp_(o, V(0, 0, 0))), tower: wp_(tower, V(0, 0, 0)), flagLine, path: [GF.clone(), V(-1.5, 0, CZ.z0 - 1.5)],
      crackA: V(-6, 0, zAt(-6)), crackB: V(8, 0, zAt(8)), thermo: V(-8.8, 1.62, -9.2), bearPath: [[V(-34, 0, 22), V(30, 0, 30)], [V(36, 0, -6), V(20, 0, 26)], [V(-40, 0, -24), V(-26, 0, 14)]] },
    cams: { wide: { p: V(18, 3.2, 26), l: V(0, 9, -50) }, camp: { p: V(4, 3, 24), l: V(0, 1.5, 0) }, aerial: { p: V(30, 40, 50), l: V(0, 0, -20) },
      bridge: { p: SP(V(SHIP.L / 2 - 30, 23.9, 3.5)), l: SP(V(14, 23.8, 0.6)) }, funnel: { p: V(30, 22, -10), l: SP(V(-6, 28, 0)) } },
    tents, huts, cables, towers, markers };
  root.userData.update = (t, s) => { update(t, s || {}); root.userData.light = light; };
  return root;
}

// ================================================================ POLAR BEAR =======================================
function bmat(T, color, kind = 'fur', o = {}) { return cache(T, 'b|' + kind + '|' + color + '|' + JSON.stringify(o), () => { const tx = kind === 'fur' ? furTex(T) : null;
  const m = new T.MeshStandardMaterial({ color, roughness: kind === 'gloss' ? 0.3 : 0.85, ...(tx ? { map: tx.map, normalMap: tx.normalMap } : {}), ...o }); if (tx) m.normalScale = new T.Vector2(0.5, 0.5); return m; }); }
function limbGeo(T, L, r0, r1, seg = 14) { const pts = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; pts.push(new T.Vector2(Math.max(1e-4, r1 * Math.cos(a)), -L + r1 * Math.sin(a))); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push(new T.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))); } return new T.LatheGeometry(pts, seg); }
function tuftGeo(T, list, sides = 5) { const cone = new T.ConeGeometry(1, 1, sides, 1, true).translate(0, 0.5, 0).toNonIndexed(), cp = cone.attributes.position, cn = cone.attributes.normal, cu = cone.attributes.uv, n = cp.count;
  const pos = new Float32Array(list.length * n * 3), nor = new Float32Array(list.length * n * 3), uv = new Float32Array(list.length * n * 2); const m = new T.Matrix4(), nm = new T.Matrix3(), q = new T.Quaternion(), v = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  list.forEach((tf, j) => { q.setFromUnitVectors(Y, tf.d.clone().normalize()); m.compose(tf.p, q, new T.Vector3(tf.rad, tf.len, tf.rad * (tf.flat ?? 0.6))); nm.getNormalMatrix(m);
    for (let i = 0; i < n; i++) { const o = (j * n + i) * 3; v.fromBufferAttribute(cp, i).applyMatrix4(m); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z; v.fromBufferAttribute(cn, i).applyMatrix3(nm).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z; uv[(j * n + i) * 2] = cu.getX(i) * 0.3 + (j % 7) * 0.13; uv[(j * n + i) * 2 + 1] = cu.getY(i) * 0.5; } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g; }
function ellTufts(T, out, { c, r, n, rnd, keep = () => true, flow = [0, -1, 0], len = [0.03, 0.05], rad = [0.012, 0.02], out_ = 0.55, sink = 0.35, flat }) { const F = new T.Vector3(...flow).normalize(); let tries = 0;
  for (let i = 0; i < n && tries < n * 30; tries++) { const u = new T.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (u.lengthSq() > 1 || u.lengthSq() < 0.01) continue; u.normalize();
    const p = new T.Vector3(c[0] + u.x * r[0], c[1] + u.y * r[1], c[2] + u.z * r[2]), nr = new T.Vector3(u.x / r[0], u.y / r[1], u.z / r[2]).normalize(); if (!keep(nr, p)) continue;
    const L = lerp(len[0], len[1], rnd()), d = nr.clone().multiplyScalar(out_).addScaledVector(F, 1 - out_).add(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.35)).normalize();
    out.push({ p: p.addScaledVector(nr, -L * sink), d, len: L, rad: lerp(rad[0], rad[1], rnd()), flat }); i++; } return out; }
function basisQ(T, down, side, q) { const y = down.clone().negate(), z = side.clone().addScaledVector(y, -side.dot(y)); if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(y, -y.z); z.normalize(); const x = new T.Vector3().crossVectors(y, z); return q.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
function solve2(T, limb, A, P, pole, endQ) { const { up, lo, end, l1, l2 } = limb; const d = P.clone().sub(A); let D = d.length(); const dh = D > 1e-6 ? d.divideScalar(D) : new T.Vector3(0, -1, 0);
  D = clamp(D, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); const ca = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const b = pole.clone().addScaledVector(dh, -pole.dot(dh)); if (b.lengthSq() < 1e-8) b.set(0, 0, -1); b.normalize(); const E = A.clone().addScaledVector(dh, l1 * ca).addScaledVector(b, l1 * sa), Pp = A.clone().addScaledVector(dh, D);
  const u1 = E.clone().sub(A).normalize(), u2 = Pp.clone().sub(E).normalize(); up.position.copy(A); const q1 = basisQ(T, u1, b, new T.Quaternion()), q2 = basisQ(T, u2, b, new T.Quaternion());
  up.quaternion.copy(q1); lo.quaternion.copy(q1.clone().invert().multiply(q2)); if (end) end.quaternion.copy(q2.clone().invert().multiply(endQ || new T.Quaternion())); return E; }
function toRoot(obj, root, v) { const p = v.clone(); for (let o = obj; o && o !== root; o = o.parent) { o.updateMatrix(); p.applyMatrix4(o.matrix); } return p; }
function gait(ph, duty, stride, lift) { ph = ((ph % 1) + 1) % 1; if (ph < duty) return [stride * (0.5 - ph / duty), 0]; const q = (ph - duty) / (1 - duty); return [stride * (-0.5 + sstep(0, 1, q)), lift * Math.sin(Math.PI * q)]; }
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function blinkAt(seed, t) { let tb = 0.5 + h01(seed * 3.1) * 2, n = 0; while (tb + 0.12 < t && n < 600) { tb += 2.2 + h01(seed * 7.7 + n) * 3; n++; } return t >= tb && t < tb + 0.12; }
function dotEye(T, k, p, pos, dir, size, black) { const g = k.group(pos[0], pos[1], pos[2], 0, p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...dir).normalize());
  const e = k.sph(1, black, 0, 0, 0, { p: g, seg: 16, seg2: 12 }); e.scale.set(size[0], size[1], size[2]);
  const gl = k.sph(1, bmat(T, '#ffffff', 'flat', { emissive: '#ffffff', emissiveIntensity: 0.6 }), -size[0] * 0.3, size[1] * 0.38, size[2] * 0.75, { p: g, seg: 8, seg2: 6 }); gl.scale.setScalar(size[0] * 0.32); gl.castShadow = false; return g; }

export function polarBear(T, o = {}) {
  const root = new T.Group(); root.name = 'polarBear'; const body = new T.Group(); root.add(body); body.scale.setScalar(o.scale ?? 1);
  const k = makeKit(T, body), seed = o.seed ?? 1, rnd = K.rng(seed * 31 + 5);
  const FUR = bmat(T, '#f0dca8'), FURS = bmat(T, '#cdb07a'), FURL = bmat(T, '#f6e6b8'), NOSE = bmat(T, '#0c0a0c', 'gloss'), BLACK = bmat(T, '#0a080a', 'gloss'), LIP = bmat(T, '#1a1418', 'skin'), CLAW = bmat(T, '#0e0c0e', 'gloss'), EARIN = bmat(T, '#d8c4a4', 'fur');
  // torso: a long heavy barrel, low shoulders, high rump
  const torso = k.group(0, 0, 0, 0, body);
  k.sph(1, FUR, 0, 0, -0.05, { p: torso, s: [0.47, 0.5, 0.86], seg: 32, seg2: 20 });
  k.sph(1, FUR, 0, -0.04, 0.46, { p: torso, s: [0.43, 0.48, 0.42], seg: 26, seg2: 18 });
  k.sph(1, FUR, 0, 0.07, -0.6, { p: torso, s: [0.46, 0.5, 0.44], seg: 26, seg2: 18 });
  k.sph(1, FURS, 0, -0.3, 0.0, { p: torso, s: [0.4, 0.26, 0.7], seg: 22, seg2: 12 });
  { const L = [], L2 = [];
    ellTufts(T, L, { c: [0, 0, -0.05], r: [0.47, 0.5, 0.86], n: 170, rnd, keep: (nr) => nr.y > -0.2, flow: [0, -0.4, -1], len: [0.06, 0.1], rad: [0.035, 0.05], out_: 0.35 });
    ellTufts(T, L2, { c: [0, -0.1, -0.05], r: [0.45, 0.46, 0.8], n: 80, rnd, keep: (nr) => nr.y < -0.45, flow: [0, -1, 0], len: [0.07, 0.12], rad: [0.035, 0.05], out_: 0.3 });
    ellTufts(T, L, { c: [0, 0.07, -0.6], r: [0.46, 0.5, 0.44], n: 60, rnd, keep: (nr) => nr.z < 0, flow: [0, -0.6, -1], len: [0.06, 0.1], rad: [0.035, 0.05], out_: 0.35 });
    ellTufts(T, L2, { c: [0, -0.04, 0.46], r: [0.43, 0.48, 0.42], n: 50, rnd, keep: (nr) => nr.z > 0.2 && nr.y < 0.3, flow: [0, -1, 0.3], len: [0.06, 0.1], rad: [0.035, 0.05], out_: 0.35 });
    const tm = (list, m) => k.mesh(tuftGeo(T, list), m, 0, 0, 0, { p: torso, ink: 'none' }); tm(L, FUR); tm(L2, FURS); }
  for (const s of [-1, 1]) k.sph(1, FUR, s * 0.25, -0.1, 0.42, { p: torso, s: [0.17, 0.3, 0.22], seg: 18, seg2: 12 });   // shoulder masses
  k.sph(1, FUR, 0, 0.12, -1.0, { p: torso, s: [0.09, 0.08, 0.08], seg: 12, seg2: 8 });                                  // stubby tail
  // neck: long, forward and down
  const neck = k.group(0, 0.06, 0.68, 0, torso); neck.rotation.x = 0.32;
  k.sph(1, FUR, 0, 0, 0.24, { p: neck, s: [0.27, 0.3, 0.44], seg: 24, seg2: 16 });
  { const L = []; ellTufts(T, L, { c: [0, 0, 0.24], r: [0.27, 0.3, 0.44], n: 60, rnd, keep: (nr) => nr.y < 0.5, flow: [0, -1, -0.4], len: [0.05, 0.09], rad: [0.03, 0.045], out_: 0.35 }); k.mesh(tuftGeo(T, L), FUR, 0, 0, 0, { p: neck, ink: 'none' }); }
  const NECKTOP = new T.Vector3(0, -0.02, 0.6);
  // head: a smallish skull, long Roman-nosed muzzle, black nose, small dark eyes, round ears
  const head = k.group(0, 0, 0, 0, body);
  k.sph(1, FURL, 0, 0.02, -0.02, { p: head, s: [0.2, 0.185, 0.22], seg: 26, seg2: 18 });
  for (const s of [-1, 1]) k.sph(1, FURL, s * 0.1, -0.04, 0.04, { p: head, s: [0.12, 0.12, 0.13], seg: 16, seg2: 10 });   // cheeks
  const mz = k.cyl(0.085, 0.12, 0.26, FURL, 0, -0.035, 0.18, { p: head, seg: 22 }); mz.rotation.x = Math.PI / 2; mz.scale.set(1, 1, 0.82);
  k.sph(1, FURL, 0, 0.03, 0.12, { p: head, s: [0.1, 0.07, 0.16], seg: 16, seg2: 10 });                                     // Roman-nose ridge
  k.sph(1, FURL, 0, -0.05, 0.31, { p: head, s: [0.088, 0.075, 0.06], seg: 16, seg2: 10 });                                 // muzzle tip
  k.sph(1, NOSE, 0, -0.015, 0.355, { p: head, s: [0.072, 0.05, 0.042], seg: 16, seg2: 10 });                               // nose
  const jaw = k.group(0, -0.1, 0.06, 0, head); { const j = k.cyl(0.06, 0.09, 0.24, FURS, 0, 0, 0.12, { p: jaw, seg: 16 }); j.rotation.x = Math.PI / 2; j.scale.set(1, 1, 0.6); }
  k.box(0.012, 0.012, 0.16, LIP, 0.075, -0.1, 0.22, { p: head, r: 0.004 }).rotation.y = 0.18; k.box(0.012, 0.012, 0.16, LIP, -0.075, -0.1, 0.22, { p: head, r: 0.004 }).rotation.y = -0.18;
  const eyes = [-1, 1].map(s => dotEye(T, k, head, [s * 0.1, 0.06, 0.13], [s * 0.55, 0.18, 1], [0.032, 0.036, 0.014], BLACK));
  const lids = eyes.map(e => { const l = k.sph(1, FURL, 0, 0, 0.003, { p: e, seg: 12, seg2: 8 }); l.scale.set(0.028, 0.032, 0.014); l.visible = false; return l; });
  for (const s of [-1, 1]) { const g = k.group(s * 0.13, 0.15, -0.05, 0, head); g.rotation.z = -s * 0.35; k.sph(1, FURL, 0, 0, 0, { p: g, s: [0.065, 0.06, 0.035], seg: 14, seg2: 10 }); k.sph(1, EARIN, 0, -0.005, 0.02, { p: g, s: [0.038, 0.035, 0.015], seg: 12, seg2: 8 }); }
  { const L = []; ellTufts(T, L, { c: [0, 0.0, -0.04], r: [0.2, 0.19, 0.2], n: 40, rnd, keep: (nr) => nr.z < 0.1, flow: [0, -0.4, -1], len: [0.04, 0.07], rad: [0.025, 0.035], out_: 0.4 }); k.mesh(tuftGeo(T, L), FURL, 0, 0, 0, { p: head, ink: 'none' }); }
  const noseMark = k.group(0, -0.02, 0.38, 0, head);
  // legs: thick pillars, huge paws with black claws
  const limb = (l1, l2, r0, r1, r2, m, endFn) => { const up = k.group(0, 0, 0, 0, body), lo = k.group(0, -l1, 0, 0, up), end = k.group(0, -l2, 0, 0, lo);
    k.mesh(limbGeo(T, l1, r0, r1), m, 0, 0, 0, { p: up, ink: 'none' }); k.mesh(limbGeo(T, l2, r1 * 0.95, r2), m, 0, 0, 0, { p: lo, ink: 'none' });
    { const L = []; ellTufts(T, L, { c: [0, -l1 * 0.5, 0], r: [r0 * 0.95, l1 * 0.5, r0 * 0.95], n: 26, rnd, keep: (nr) => nr.z < 0.3, flow: [0, -1, -0.3], len: [0.05, 0.08], rad: [0.03, 0.04], out_: 0.3 }); k.mesh(tuftGeo(T, L), m, 0, 0, 0, { p: up, ink: 'none' }); }
    endFn(end); return { up, lo, end, l1, l2 }; };
  const paw = (e) => { k.sph(1, FUR, 0, 0.035, 0.05, { p: e, s: [0.14, 0.07, 0.18], seg: 18, seg2: 10 }); for (const x of [-0.08, -0.04, 0, 0.04, 0.08]) { const c = k.cyl(0.0, 0.02, 0.09, CLAW, x, 0.02, 0.23, { p: e, seg: 6 }); c.rotation.x = Math.PI / 2 + 0.5; } };
  const fronts = [0, 1].map(() => limb(0.42, 0.4, 0.15, 0.12, 0.11, FUR, paw));
  const thighs = [-1, 1].map(() => { const g = k.group(0, 0, 0, 0, body); k.sph(1, FUR, 0, -0.14, 0.02, { p: g, s: [0.2, 0.3, 0.26], seg: 18, seg2: 12 }); return g; });
  const hinds = [0, 1].map(() => limb(0.3, 0.32, 0.14, 0.12, 0.11, FUR, paw));
  const SH = [new T.Vector3(-0.25, -0.18, 0.46), new T.Vector3(0.25, -0.18, 0.46)], HIP = [new T.Vector3(-0.25, -0.04, -0.62), new T.Vector3(0.25, -0.04, -0.62)];
  const ph0 = h01(seed * 2.3), Y0 = 0.98;
  const base = (over) => ({ P: [0, Y0, 0], pitch: 0, roll: 0, front: [[-0.26, 0.0, 0.48], [0.26, 0.0, 0.48]], hind: [[-0.26, 0.0, -0.6], [0.26, 0.0, -0.6]], fq: [0, 0], hq: [0, 0], thigh: [0.25, 0.25], head: [0.3, 0, 0], hoff: [0, 0, 0], neck: 0.32, jaw: 0, ...over });
  const POSES = {
    walk(t, u) { const f = 0.62, v = u.speed ?? 1.1, S = v * 0.62 / f, a = t * f + ph0, g = (q) => gait(a + q, 0.62, S, 0.13);
      const [h0z, h0y] = g(0), [f0z, f0y] = g(0.25), [h1z, h1y] = g(0.5), [f1z, f1y] = g(0.75), sw = Math.sin(a * TAU);
      return base({ P: [sw * 0.03, Y0 + Math.abs(Math.sin(a * TAU * 2)) * 0.025, 0], roll: sw * 0.05, front: [[-0.26, f0y, 0.48 + f0z], [0.26, f1y, 0.48 + f1z]], hind: [[-0.26, h0y, -0.6 + h0z], [0.26, h1y, -0.6 + h1z]],
        fq: [f0y * 3, f1y * 3], hq: [h0y * 3, h1y * 3], thigh: [0.25 - h0z * 0.6, 0.25 - h1z * 0.6], head: [0.38 + Math.sin(a * TAU * 2) * 0.04, Math.sin(a * TAU) * 0.28, -Math.sin(a * TAU) * 0.08], neck: 0.38 }); },
    stand(t) { const s = Math.sin(t * 0.9 + ph0 * 6); return base({ P: [0, Y0 + Math.sin(t * 1.7) * 0.006, 0], head: [0.2 + Math.sin(t * 1.3) * 0.05, s * 0.4, s * 0.06], neck: 0.25 }); },
    sniff(t) { const s = Math.sin(t * 7 + ph0), up = 0.5 + 0.5 * Math.sin(t * 0.8); return base({ P: [0, Y0, 0], head: [-0.25 * up + 0.1, Math.sin(t * 0.6) * 0.3, 0], hoff: [0, 0.02 * s, 0], neck: 0.05 - 0.15 * up }); },
    rear(t, u) { const kk = u.k ?? 1; return base({ P: [0, Y0 + 0.75 * kk, -0.4 * kk], pitch: -1.05 * kk, front: [[-0.3, 0.9 * kk, 0.4], [0.3, 0.95 * kk, 0.45]], hind: [[-0.28, 0, -0.55], [0.28, 0, -0.55]], thigh: [1.0 * kk + 0.25, 1.0 * kk + 0.25], head: [-0.35 * kk + 0.3, Math.sin(t * 2) * 0.2, 0], neck: 0.4 - 0.5 * kk, jaw: 0.6 * kk }); },
  };
  const q = new T.Quaternion(), eQ = (a) => q.clone().setFromEuler(new T.Euler(a, 0, 0)), tmp = new T.Vector3(), marks = { head: new T.Vector3(), nose: new T.Vector3() };
  let pose = 'walk';
  function update(t, u = {}) { pose = u.pose || pose; const R = (POSES[pose] || POSES.walk)(t, u);
    torso.position.set(...R.P); torso.rotation.set(R.pitch, 0, R.roll, 'YXZ'); torso.updateMatrix(); neck.rotation.x = R.neck; neck.updateMatrix();
    const nk = toRoot(neck, body, NECKTOP); head.position.set(nk.x + R.hoff[0], nk.y + R.hoff[1], nk.z + R.hoff[2]);
    let hy = R.head[1], hp = R.head[0]; if (u.look != null) { if (typeof u.look === 'number') hy = u.look; else { tmp.copy(u.look).divideScalar(body.scale.x).sub(head.position); hy = clamp(Math.atan2(tmp.x, tmp.z), -1.1, 1.1); hp = clamp(-Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), -0.6, 0.7); } }
    head.rotation.set(hp, hy, R.head[2], 'YXZ'); jaw.rotation.x = (u.jaw ?? R.jaw) * 0.5;
    const blink = blinkAt(seed + 9, t); lids.forEach(l => { l.visible = blink; });
    for (let i = 0; i < 2; i++) { const A = SH[i].clone().applyMatrix4(torso.matrix); solve2(T, fronts[i], A, new T.Vector3(...R.front[i]).setY(R.front[i][1] + 0.07), new T.Vector3(0, 0, -1), eQ(R.fq[i]));
      const H = HIP[i].clone().applyMatrix4(torso.matrix), th = thighs[i]; th.position.copy(H); th.rotation.set(-R.thigh[i], 0, 0); th.updateMatrix(); const Kn = new T.Vector3(0, -0.3, 0.02).applyMatrix4(th.matrix);
      solve2(T, hinds[i], Kn, new T.Vector3(...R.hind[i]).setY(R.hind[i][1] + 0.07), new T.Vector3(0, 0, -1), eQ(R.hq[i])); }
    marks.head.copy(toRoot(head, root, new T.Vector3())); marks.nose.copy(toRoot(noseMark, root, new T.Vector3())); }
  root.userData = { kind: 'polarBear', update, head, marks, speed: { walk: 1.1 }, poses: Object.keys(POSES), setLight() {} };
  update(1.3, { pose: o.pose || 'walk' }); return root;
}

// ================================================================ PROPS ============================================
// orange flare pistol (big bore), origin at the grip centre, barrel along +z
export function flarePistol(T) { const root = new T.Group(); root.name = 'flarePistol'; const k = makeKit(T, root);   // chunky orange flare pistol: fat barrel along +z, grip down (-y), trigger guard
  const OR = new T.MeshStandardMaterial({ color: '#ff5a0a', roughness: 0.4 }), DK = new T.MeshStandardMaterial({ color: '#1c181c', roughness: 0.5 }), YL = new T.MeshStandardMaterial({ color: '#ffc21a', roughness: 0.45 });
  const g = k.group(0, 0, 0, 0);
  const brl = k.cyl(0.05, 0.054, 0.26, OR, 0, 0.075, 0.12, { p: g, seg: 20 }); brl.rotation.x = Math.PI / 2;
  const rim = k.cyl(0.058, 0.058, 0.03, YL, 0, 0.075, 0.25, { p: g, seg: 20 }); rim.rotation.x = Math.PI / 2;
  const mz = k.cyl(0.034, 0.034, 0.012, DK, 0, 0.075, 0.266, { p: g, seg: 16 }); mz.rotation.x = Math.PI / 2;
  k.box(0.07, 0.09, 0.13, OR, 0, 0.06, -0.03, { p: g, r: 0.02 });                                     // frame / breech
  k.box(0.03, 0.035, 0.03, DK, 0, 0.12, -0.08, { p: g, r: 0.006 });                                   // hammer
  const grip = k.box(0.06, 0.19, 0.075, DK, 0, -0.05, -0.07, { p: g, r: 0.02 }); grip.rotation.x = 0.35;   // black grip
  const tg = k.mesh(new T.TorusGeometry(0.04, 0.009, 6, 16, Math.PI), DK, 0, 0.012, 0.03, { p: g }); tg.rotation.set(0, Math.PI / 2, Math.PI);   // trigger guard
  k.box(0.01, 0.035, 0.01, YL, 0, 0.0, 0.025, { p: g, r: 0.003 });                                    // trigger
  root.userData = { kind: 'flarePistol', muzzle: new T.Vector3(0, 0.075, 0.28) }; return root; }
// enamel thermometer board, +30 .. -50 C, red column; frost creeps in from the edges
export function thermometer(T, o = {}) { const root = new T.Group(); root.name = 'thermometer'; const k = makeKit(T, root), H = 0.66, Wd = 0.2;
  const yAt = (c) => lerp(-0.22, 0.25, (c + 50) / 80);
  const c = document.createElement('canvas'); c.width = 256; c.height = 840; const x = c.getContext('2d'); x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, 256, 840);
  x.strokeStyle = '#1a2a4a'; x.fillStyle = '#1a2a4a'; x.font = 'bold 40px Poppins, Arial'; x.textAlign = 'right';
  const py = (y) => 840 * (0.5 - y / H);
  for (let d = -50; d <= 30; d += 2) { const y = py(yAt(d)), big = d % 10 === 0; x.lineWidth = big ? 5 : 2.5; x.beginPath(); x.moveTo(150, y); x.lineTo(big ? 200 : 180, y); x.stroke(); if (big) { x.fillStyle = d < 0 ? '#1a3a8a' : '#c02020'; x.fillText(String(Math.abs(d)), 118, y + 14); x.fillStyle = '#1a2a4a'; if (d < 0) { x.fillRect(42, y - 3, 18, 6); } } }
  x.lineWidth = 6; x.strokeStyle = '#2a3a5a'; x.strokeRect(6, 6, 244, 828); x.fillStyle = '#c02020'; x.beginPath(); x.arc(128, 60, 18, 0, TAU); x.fill(); x.fillStyle = '#f7f5ee'; x.beginPath(); x.arc(128, 60, 8, 0, TAU); x.fill();
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  k.box(Wd + 0.03, H + 0.03, 0.025, new T.MeshStandardMaterial({ color: '#2a3a5a', roughness: 0.5 }), 0, 0, -0.005, { r: 0.012 });
  const face = new T.Mesh(new T.PlaneGeometry(Wd, H), new T.MeshStandardMaterial({ map: tx, roughness: 0.5 })); face.position.z = 0.009; face.userData.keep = true; root.add(face);
  const tubeX = 0.0; const tube = k.cyl(0.011, 0.011, 0.5, new T.MeshStandardMaterial({ color: '#e8f0f8', roughness: 0.15, transparent: true, opacity: 0.55 }), tubeX, 0.02, 0.022, { seg: 12, cast: false }); void tube;
  const bulb = k.sph(0.022, new T.MeshStandardMaterial({ color: '#e0201c', roughness: 0.25 }), tubeX, -0.25, 0.022, { seg: 14, seg2: 10 }); void bulb;
  const col = k.cyl(0.0062, 0.0062, 1, new T.MeshStandardMaterial({ color: '#e0201c', roughness: 0.3, emissive: '#600808', emissiveIntensity: 0.4 }), tubeX, 0, 0.022, { seg: 10, cast: false });
  // frost overlay: crystals painted once, revealed from the edges by k (redrawn in 12 steps)
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 840; const fx = fc.getContext('2d'); const ftx = new T.CanvasTexture(fc); ftx.colorSpace = T.SRGBColorSpace;
  const fr = K.rng(5), crystals = []; for (let i = 0; i < 160; i++) { const edge = fr() < 0.5 ? (fr() < 0.5 ? 0 : 256) : null, px = edge ?? fr() * 256, ppy = edge == null ? (fr() < 0.5 ? 0 : 840) : fr() * 840; const dd = Math.min(px, 256 - px, ppy, 840 - ppy) / 128 + fr() * 0.3; crystals.push({ x: px, y: ppy, a: fr() * TAU, L: 30 + fr() * 70, th: dd }); }
  for (let i = 0; i < 90; i++) { const px = fr() * 256, ppy = fr() * 840; crystals.push({ x: px, y: ppy, a: fr() * TAU, L: 14 + fr() * 26, th: 0.55 + fr() * 0.5 }); }
  let lastF = -1; const drawFrost = (kk) => { const q = Math.round(kk * 12); if (q === lastF) return; lastF = q; fx.clearRect(0, 0, 256, 840); const lim = q / 12;
    const vg = fx.createRadialGradient(128, 420, 120, 128, 420, 520); vg.addColorStop(0, 'rgba(230,242,255,0)'); vg.addColorStop(1, `rgba(230,242,255,${0.75 * lim})`); fx.fillStyle = vg; fx.fillRect(0, 0, 256, 840);
    fx.strokeStyle = 'rgba(255,255,255,.95)'; fx.lineCap = 'round'; for (const cr of crystals) { if (cr.th > lim * 1.2) continue; fx.lineWidth = 3; const br = (x0, y0, a, L, d) => { const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; fx.beginPath(); fx.moveTo(x0, y0); fx.lineTo(x1, y1); fx.stroke(); if (d > 0) { br(x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, a + 0.8, L * 0.45, d - 1); br(x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5, a - 0.8, L * 0.45, d - 1); } };
      br(cr.x, cr.y, cr.a, cr.L, 2); }
    ftx.needsUpdate = true; };
  const frost = new T.Mesh(new T.PlaneGeometry(Wd + 0.03, H + 0.03), new T.MeshBasicMaterial({ map: ftx, transparent: true, depthWrite: false, toneMapped: false })); frost.position.z = 0.04; frost.userData.keep = true; frost.userData.noCheck = true; frost.userData.inkClass = 'hidden'; frost.renderOrder = 3; root.add(frost);
  const set = (tempC, kk = 0) => { const y0 = -0.235, y1 = yAt(clamp(tempC, -50, 30)); col.scale.y = Math.max(0.001, y1 - y0); col.position.y = (y0 + y1) / 2; drawFrost(clamp(kk)); };
  set(o.temp ?? -5, 0);
  root.userData = { kind: 'thermometer', set, yAt, skip: [frost] }; return root; }

// ================================================================ FACES AND PARKAS =================================
// frosted eyelashes and brows, drawn on the sticky face layer (face units: eyes at (+-0.275, 0.05), brows ~ -0.21)
export function frostFace() { const st = { k: 0, fn: null }; let cur = 0;   // st.fn(t) -> k (optional): frost as a pure function of time, so renderFrame(t) is deterministic
  const kAt = (t) => { const v = st.fn ? st.fn(t) : null; return Math.round(Math.max(0, Math.min(1, v == null ? st.k : v)) * 20) / 20; };
  const draw = (x, S, expr) => { const kk = cur; if (kk <= 0.02) return; x.save(); const u = S / (0.76 * Math.PI); x.setTransform(u, 0, 0, u, S / 2, S / 2); x.lineJoin = 'round'; x.lineCap = 'round';
    const wide = expr === 'shock' || expr === 'surprised', closed = expr === 'happy' || expr === 'kind' || expr === 'laugh' || expr === 'pain';
    const ink = '#1a2a48', ice = '#f4fbff', iceB = '#bfe2ff';
    for (const d of [-1, 1]) { const ex = d * 0.275, ey = 0.05, top = ey - (wide ? 0.24 : closed ? 0.02 : 0.12);
      // icicle lashes fanning up from the top lid
      const n = 6; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.5, bx = ex + Math.cos(a + Math.PI / 2) * 0 + (i / (n - 1) - 0.5) * 0.2, by = top + Math.abs(i / (n - 1) - 0.5) * 0.04, L = (0.05 + 0.035 * ((i * 7) % 3) / 2) * kk;
        const tx = bx + Math.cos(a) * L * 0.6 + d * (i / (n - 1) - 0.5) * 0.03, ty = by + Math.sin(a) * L;
        x.beginPath(); x.moveTo(bx - 0.016, by); x.lineTo(tx, ty); x.lineTo(bx + 0.016, by); x.closePath(); x.fillStyle = ice; x.fill(); x.lineWidth = 0.008; x.strokeStyle = ink; x.stroke(); }
      // lower lashes: three small drips
      if (!wide) for (let i = 0; i < 3; i++) { const bx = ex + (i - 1) * 0.07, by = ey + 0.13, L = 0.035 * kk; x.beginPath(); x.moveTo(bx - 0.012, by); x.lineTo(bx, by + L); x.lineTo(bx + 0.012, by); x.closePath(); x.fillStyle = ice; x.fill(); x.lineWidth = 0.007; x.strokeStyle = ink; x.stroke(); }
      // rimed brow: a lumpy white cloud with an ink line and blue underside
      const by = ey - (wide ? 0.36 : 0.235), bw = 0.18 * (0.6 + 0.4 * kk); x.beginPath(); const N = 9; for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI, rr = 1 + 0.18 * Math.sin(i * 2.6 + d); x.lineTo(ex + Math.cos(a) * bw * rr, by + Math.sin(a) * 0.065 * rr * kk); }
      for (let i = N; i >= 0; i--) { const a = Math.PI + i / N * Math.PI; x.lineTo(ex + Math.cos(a) * bw * 0.95, by + 0.03 * kk + Math.sin(i * 1.7) * 0.006); } x.closePath();
      x.fillStyle = ice; x.fill(); x.lineWidth = 0.012; x.strokeStyle = ink; x.stroke(); x.fillStyle = iceB; x.fillRect(ex - bw * 0.7, by + 0.01 * kk, bw * 1.4, 0.014 * kk);
      for (let i = 0; i < 4; i++) { const sx = ex + (i - 1.5) * 0.08, sy = by - 0.08 * kk; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(sx, sy - 0.02); x.lineTo(sx + 0.006, sy); x.lineTo(sx, sy + 0.02); x.lineTo(sx - 0.006, sy); x.closePath(); x.fill(); } }
    // rime specks on the cheeks
    for (let i = 0; i < 10; i++) { const sx = (h01(i * 3.1) - 0.5) * 0.9, sy = 0.25 + h01(i * 5.7) * 0.25; if (Math.abs(sx) < 0.12 && sy > 0.3) continue; x.fillStyle = `rgba(255,255,255,${0.8 * kk})`; x.beginPath(); x.arc(sx, sy, 0.01 + h01(i) * 0.008, 0, TAU); x.fill(); }
    x.restore(); };
  return { state: st, kAt, spec: { drawExtra: draw, faceKey: (t) => { cur = kAt(t); return 'f' + cur; } } }; }

// matching body spec for a parka figure (puffy quilted torso, gloves and snow trousers on the limbs, boots)
export function parkaSpec(seed, o = {}) { const col = o.color || '#ef4a24';
  return { seed, hat: 'none', hair: null, wide: 1.14, costume: { base: col, stripes: K.shade(col, 0.9), stripeN: 7, sash: o.trim || '#d6dde6', collar: o.fur || '#efe3c8' }, sleeve: col, limbC: o.pants || '#2e3a5c', legC: o.pants || '#2e3a5c', boots: o.boots || '#2a2228', shoe: '#2a2228', ...o.extra }; }
// fur-ruff hood behind and round the face, goggles pushed up on the hood
export function dressParka(T, c, o = {}) { const R = c.R, col = o.color || '#ef4a24', fur = o.fur || '#f0e4c8', furD = o.furD || '#b8956a', OW = 1.06, OH = 0.95;
  const flat = c.head.children.find(q => q.isGroup && !q.userData.isHat) || c.head;
  const mk = (draw, z, sz) => { const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.setTransform(S / sz, 0, 0, S / sz, S / 2, S / 2); x.lineJoin = 'round'; draw(x);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(sz * R, sz * R), new T.MeshBasicMaterial({ map: t, alphaTest: 0.5, color: '#ffffff' }));
    m.position.z = z; m.userData.noInk = true; m.userData.noCheck = true; flat.add(m); m.onBeforeRender = () => { m.material.color.copy(c.TTU.uTint.value); }; return m; };
  const oval = (x, gx, gy, n = 64, fresh = true) => { if (fresh) x.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, cc = Math.cos(a), s = Math.sin(a); (i ? x.lineTo((OW + gx) * (1 - 0.065 * s) * cc, (OH + gy) * s) : x.moveTo((OW + gx) * (1 - 0.065 * s) * cc, (OH + gy) * s)); } x.closePath(); };
  const INK = '#1a1316';
  // hood shell (behind the head): rounded, coming down to the shoulders
  const hood = mk((x) => { x.beginPath(); x.moveTo(-1.5, 1.35); x.bezierCurveTo(-1.75, 0.2, -1.6, -1.45, 0, -1.5); x.bezierCurveTo(1.6, -1.45, 1.75, 0.2, 1.5, 1.35); x.quadraticCurveTo(0, 1.55, -1.5, 1.35); x.closePath();
    x.fillStyle = col; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(0.6, 0.2, 1.3, 1.8, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 0.04; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 0.4, -1.6); x.quadraticCurveTo(i * 0.5, 0, i * 0.42, 1.6); x.stroke(); } x.restore();
    x.lineWidth = 0.075; x.strokeStyle = INK; x.stroke(); }, -0.014, 3.8);
  // fur ruff ring round the face (in front of the head edge)
  const ruff = mk((x) => { const N = 72, outer = (i) => { const a = i / N * TAU, j = 0.3 + 0.07 * Math.sin(i * 2.9) + (i % 2 ? 0.06 : -0.02); return [(OW + j) * Math.cos(a) * (1 - 0.065 * Math.sin(a)), (OH + j) * Math.sin(a)]; };
    x.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = outer(i); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); oval(x, -0.05, -0.05, 64, false); x.fillStyle = fur; x.fill('evenodd');
    x.save(); x.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = outer(i); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); oval(x, -0.05, -0.05, 64, false); x.clip('evenodd');
    x.strokeStyle = furD; x.lineWidth = 0.035; x.globalAlpha = 0.5; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r0 = 0.98 + 0.05 * Math.sin(i * 7), r1 = r0 + 0.14 + 0.08 * Math.sin(i * 3.3); x.beginPath(); x.moveTo(OW * r0 * Math.cos(a), OH * r0 * Math.sin(a)); x.lineTo(OW * r1 * Math.cos(a + 0.04), OH * r1 * Math.sin(a + 0.04)); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = 'rgba(150,110,70,.28)'; x.beginPath(); x.ellipse(0.3, 0.6, 1.4, 0.6, 0, 0, TAU); x.fill(); x.restore();
    x.lineWidth = 0.06; x.strokeStyle = INK; x.beginPath(); for (let i = 0; i <= N; i++) { const [a, b] = outer(i); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); x.stroke(); oval(x, -0.05, -0.05); x.lineWidth = 0.035; x.stroke();
    if (o.goggles !== false) { const gy = -OH - 0.12; x.fillStyle = '#2a2a30'; x.fillRect(-1.25, gy - 0.07, 2.5, 0.14); x.strokeStyle = INK; x.lineWidth = 0.035; x.strokeRect(-1.25, gy - 0.07, 2.5, 0.14);
      x.beginPath(); x.ellipse(0, gy, 0.62, 0.2, 0, 0, TAU); const g = x.createLinearGradient(-0.6, gy - 0.2, 0.6, gy + 0.2); g.addColorStop(0, '#ffd34a'); g.addColorStop(0.5, '#ff7a2a'); g.addColorStop(1, '#c02a8a'); x.fillStyle = g; x.fill(); x.lineWidth = 0.05; x.stroke();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-0.25, gy - 0.06, 0.16, 0.05, -0.2, 0, TAU); x.fill(); } }, 0.0085, 3.2);
  return { hood, ruff }; }
