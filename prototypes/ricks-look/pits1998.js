// READY: buildPits RAIN
// The rain-soaked pit lane and start-finish straight, British Grand Prix 1998 (ep 053). OUTDOOR set; every team, board and sponsor is invented.
// Architecture is Blender-baked (../blender-sets/pits1998.py -> sets/pits1998/); wet asphalt with a real mirror pass, the one chequered finish
// line, crowd, rain, signs, screens, flags, trees are live. 1 unit = 1 m, y up, cars drive toward +x. Every update is a pure function of t.
//
//   import * as PITS from '../../prototypes/ricks-look/pits1998.js';
//   TONE.PRESETS.rain = PITS.RAIN; ENV.rain = PE('rain');          // bright, colourful overcast rain: use env 'rain' for every shot here
//   const G = X.addSet('pits', await PITS.buildPits(X));           // X needs { THREE, cam }; page calls G.userData.update(t, s) after the camera is set
// Cross-section (z): grandstand -30..-16 | fence crowd -15..-11.6 | wire -11.1, armco -10 | TRACK -9..3 | pit wall 3.6 (1.1 m, step to 4.47) |
//   PIT LANE 4.5..11.9 (fast lane 4.6..7.7, pit boxes 8.3..10.9) | garage fronts 12, back wall 18 | balcony 10.95.. at y 4.41 | roof 7.35.
// FINISH LINE: x -0.6..0.6 (white edge strips to 0.72) over track, wall and pit lane. HERO GARAGE (red) x 9..15, centre marks.heroGarage.
// userData:
//   marks (all set-local Vector3; arrays where noted) see the bottom of this file
//   update(t, s)       s.crowd 0..1 or fn(t) overrides crowd()
//   crowd(level)       0 calm .. 1 everyone up and cheering
//   rain               Group (streaks, splashes, drips); rain.userData.level(0..1) thins it out; rain.visible = false turns it off
//   gantry(on)         show / hide the start gantry (hide it for top-down shots: it stands over the track just past the line)
//   setClock(str, which = 'both')   gantry clocks, 'track' | 'pit' | 'both' (e.g. '0:25')
//   setLights(n)       start lights: 0..5 red columns lit, 'green' = all green
//   marshalFlag(c)     flags the marshals wave: 'yellow' (default) | 'chequered' | 'blue' | 'red' | null
//   extras({ crew, guests })  card crew in the neighbour garages and at the wall / balcony guests on or off
//   mirror(on)         the asphalt's mirror pass (on by default; about 15 % of the frame)
import * as K from './kit.js';
import { loadBakedSet } from '../blender-sets/bakedset.js';

export const RAIN = {
  tone: { lit: [1.17, 1.18, 1.20], shade: [0.90, 0.925, 1.02], term: 0.45, lambert: 0.22, sideK: 0.86, spec: 0.25, albSat: 1.06 }, head: [0.99, 1.0, 1.02],
  sunYaw: 100, sunEl: 60,
  env: { top: '#7fa6d6', mid: '#a9c6e6', horizon: '#dfeaf5', glow: '#ffffff', fog: ['#aecbea', 70, 640], sea: ['#3d7fae', '#2a5a88'], seaCrest: '#eef8ff',
    clouds: { lit: '#ffffff', mid: '#dbe6f3', under: '#a9bfdb', rim: '#ffffff' }, hemi: ['#e2efff', '#8d97ac', 1.5], sun: ['#fffaf0', 1.7], fill: 0.45, exp: 1.0, envI: 0.25, seaEnv: 0.7, lamps: 0.4 },
  shadow: { half: 11, bias: -0.0003, normalBias: 0.025 },
};

const TAU = Math.PI * 2, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
const TEAM = ['#ffc71f', '#24409a', '#8fce2c', '#7a48d0', '#45a8f0', '#ff7a1c', '#12a0a8', '#f4f3ef', '#c3ccd8', '#dc1f26', '#1f5bd0', '#1f9a58', '#ff5b93', '#ffc71f', '#dc1f26'];
// the track bends away beyond the footbridges (GLSL twin in the ground shader)
const bend = (x) => (x > 92 ? -0.007 * (x - 92) ** 2 : x < -92 ? 0.006 * (x + 92) ** 2 : 0);

export async function buildPits(X) {
  const T = X.THREE, V = (x, y, z) => new T.Vector3(x, y, z), root = new T.Group(); root.name = 'pits1998';
  const skip = [], U = { uT: { value: 0 }, uCam: { value: V(0, 2, 0) }, uFwd: { value: V(1, 0, 0) }, uPx: { value: 0.0006 }, uAmt: { value: 1 } };
  const cls = (o, c) => { o.traverse(q => { q.userData.inkClass = c; }); return o; };
  const soft = (o) => { o.traverse(q => { q.userData.noCheck = q.userData.noFit = true; q.raycast = () => {}; }); return o; };
  const canv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; };
  const std = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o });
  try { await document.fonts.load(FONT(40)); } catch { /* fallback font */ }

  // ================================================================ BAKED ARCHITECTURE
  const dir = '../blender-sets/sets/pits1998/';
  const [BK, AN] = await Promise.all([loadBakedSet(T, dir, { shade: '#8d93ab' }), fetch(new URL(dir + 'anchors.json', import.meta.url)).then(r => r.json())]);
  root.add(BK); skip.push(BK); const GAN = []; BK.children.forEach(c => { if (/_k$/.test(c.name)) GAN.push(c); });

  // ================================================================ WET GROUND (track, pit lane, line, puddles, grass)
  const noiseTex = (() => { const n = 256, d = new Uint8Array(n * n * 4), lat = (P, s) => { const g = new Float32Array(P * P).map((_, i) => h01(i * 1.37 + s * 91.7)); return (u, v) => { const a = u * P, b = v * P, i = Math.floor(a), j = Math.floor(b), f = a - i, e = b - j, k = f * f * (3 - 2 * f), l = e * e * (3 - 2 * e), q = (p, r) => g[((r % P) * P + (p % P))]; return (q(i, j) * (1 - k) + q(i + 1, j) * k) * (1 - l) + (q(i, j + 1) * (1 - k) + q(i + 1, j + 1) * k) * l; }; };
    const F = [4, 9, 19, 41, 83].map((p, i) => lat(p, i + 1)), G = [6, 13, 29, 61].map((p, i) => lat(p, i + 11));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, a = F[0](u, v) * 0.46 + F[1](u, v) * 0.28 + F[2](u, v) * 0.15 + F[3](u, v) * 0.07 + F[4](u, v) * 0.04, b = G[0](u, v) * 0.45 + G[1](u, v) * 0.3 + G[2](u, v) * 0.15 + G[3](u, v) * 0.1; d.set([a * 255, b * 255, h01(j * n + i) * 255, 255], (j * n + i) * 4); }
    const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; })();
  const tile = (n, draw) => { const t = canv(n, n, draw); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const wrapDot = (x, n, u, v, w, h) => { for (const a of [0, n, -n]) for (const b of [0, n, -n]) if (u + a > -w && u + a < n + w && v + b > -h && v + b < n + h) x.fillRect(u + a, v + b, w, h); };
  const asphT = tile(1024, (x, n) => { const r = K.rng(5); x.fillStyle = '#808080'; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 26000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(30,30,40,${0.18 + r() * 0.3})` : `rgba(235,238,250,${0.12 + r() * 0.3})`; const s = 1.5 + r() * 3.4; wrapDot(x, n, r() * n, r() * n, s, s * (0.7 + r() * 0.5)); } });
  const grassT = tile(1024, (x, n) => { const r = K.rng(8); x.fillStyle = '#57a83c'; x.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const u = r() * n, v = r() * n, a = r() * 0.9 - 0.45, l = 10 + r() * 24; x.strokeStyle = ['#3f8c34', '#4a9c38', '#6cbd46', '#86d052', '#b2e368'][Math.floor(r() * 5)]; x.globalAlpha = 0.75; x.lineWidth = 2 + r() * 2.5; for (const du of [0, n, -n]) for (const dv of [0, n, -n]) { if (u + du < -40 || u + du > n + 40 || v + dv < -40 || v + dv > n + 40) continue; x.beginPath(); x.moveTo(u + du, v + dv); x.quadraticCurveTo(u + du + a * l * 0.4, v + dv - l * 0.6, u + du + a * l, v + dv - l); x.stroke(); } } });
  // painted words on the pit lane (read by someone driving toward +x): canvas up = +x
  const wordT = canv(1024, 1024, (x) => { x.clearRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(330); x.save(); x.translate(512, 760); x.scale(0.92, 1.35); x.fillText('SLOW', 0, 0); x.restore(); x.beginPath(); x.moveTo(512, 30); x.lineTo(740, 270); x.lineTo(590, 270); x.lineTo(590, 480); x.lineTo(434, 480); x.lineTo(434, 270); x.lineTo(284, 270); x.closePath(); x.fill(); });
  const RW = 450, RH = 800, RT = new T.WebGLRenderTarget(RW, RH, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, samples: 0 }), RC = new T.PerspectiveCamera(), RM = new T.Matrix4();
  const GU = { ...U, tN: { value: noiseTex }, tA: { value: asphT }, tG: { value: grassT }, tW: { value: wordT }, tR: { value: RT.texture }, uRM: { value: RM }, uTeam: { value: TEAM.map(c => new T.Color(c)) }, uMir: { value: 1 }, uSky: { value: new T.Color('#cfe2f4') } };
  const gm = std({ color: '#ffffff', roughness: 1 }); gm.name = 'wetGround';
  gm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, GU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = position; vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP; varying vec3 vWp; uniform sampler2D tN, tA, tG, tW, tR; uniform mat4 uRM; uniform vec3 uTeam[15]; uniform float uT, uMir; uniform vec3 uCam, uSky;
float gRefl; float gPud; vec2 gRip; float gBlur; vec3 gTint;
float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float bendf(float x){ return x > 92.0 ? -0.007 * (x - 92.0) * (x - 92.0) : x < -92.0 ? 0.006 * (x + 92.0) * (x + 92.0) : 0.0; }
float bandf(float d, float w, float f){ return clamp((w - abs(d)) / f + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / f); }   // anti-aliased stripe that never vanishes or aliases
float stepf(float d, float f){ return clamp(d / f + 0.5, 0.0, 1.0); }
float chk(vec2 p, vec2 f){ vec2 a = p * 0.5; vec2 w = max(f * 0.5, 1e-4); vec2 i = (abs(fract((a - 0.5 * w) * 1.0) - 0.5) - abs(fract((a + 0.5 * w) * 1.0) - 0.5)) / w; return 0.5 - 0.5 * i.x * i.y; }   // box-filtered chequer
vec2 rings(vec2 p, float s, float sd){ vec2 q = p / s, c = floor(q); float h = h2(c + sd), k = uT * (0.9 + h) + h * 17.0, n = floor(k), a = k - n; vec2 o = vec2(h2(c + n * 1.7 + sd), h2(c * 1.3 + n * 2.3 + sd + 5.0)) * 0.5 + 0.25; vec2 d = q - c - o; float r = length(d), R = a * 0.25; float e = (r - R) / 0.028; float w = exp(-e * e) * (1.0 - a) * step(a, 0.95); return d / max(r, 1e-3) * w * sin(e * 1.6 + 1.2); }`)
    .replace('#include <map_fragment>', `
{ vec2 p = vP.xz; float fx = max(fwidth(p.x), 1e-4), fz = max(fwidth(p.y), 1e-4); float dist = length(vP - uCam);
  float zt = p.y + 3.0 - bendf(p.x);                                                        // distance from the track's centre line
  float trk = stepf(6.0 - abs(zt), fz);
  float inL = 1.0 - stepf(p.x + 42.0, fx), outL = stepf(p.x - 63.0, fx), mid = (1.0 - inL) * (1.0 - outL);
  float ze = p.x < 0.0 ? mix(-0.5, 8.2, smoothstep(-78.0, -44.0, p.x)) : mix(8.2, -0.5, smoothstep(64.0, 96.0, p.x));
  float ramp = stepf(3.8 - abs(p.y - ze), fz * 1.5) * step(-78.0, p.x) * step(p.x, 96.0);
  float pit = max(mid * stepf(p.y - 3.4, fz), ramp) * (1.0 - trk); float pad = stepf(p.y - 11.35, fz) * step(abs(p.x), 62.0) * stepf(44.0 - p.y, fz); pit = max(pit * stepf(12.2 - p.y, fz), pad);
  float gut = stepf(zt - 6.0, fz) * stepf(3.9 - p.y, fz) * step(-44.0, p.x) * step(p.x, 64.0); pit = max(pit, gut);
  float asph = max(trk, pit);
  vec4 n1 = texture2D(tN, p / 23.0), n2 = texture2D(tN, p.yx / 7.3 + 0.37), n3 = texture2D(tN, p * vec2(1.0, 2.1) / 41.0 + 0.71);
  float gr = mix(texture2D(tA, p / 2.3).r, texture2D(tA, p.yx / 3.7 + 0.31).r, 0.5) - 0.216;
  // ---- asphalt colour
  vec3 cT = vec3(0.062, 0.074, 0.108), cP = vec3(0.105, 0.122, 0.165), cC = vec3(0.30, 0.33, 0.40);
  vec3 c = mix(cT, cP, pit * (1.0 - trk)); c = mix(c, cC, pad * (1.0 - trk));
  c *= 1.0 + (n1.r - 0.5) * 0.9 + (n2.g - 0.5) * 0.35; c += c * gr * 2.6;
  float line_ = exp(-pow((zt + 1.2 * sin(p.x * 0.03)) / 1.7, 2.0)); c *= 1.0 - 0.34 * line_ * trk;                      // darker racing line
  float tyr = 0.0; for (int i = 0; i < 4; i++) { float q = float(i); float zc = 6.0 + q * 0.42 + (q > 1.5 ? 0.92 : 0.0) + 0.25 * sin(p.x * 0.06 + q); tyr += bandf(p.y - zc, 0.09, fz) * (0.5 + 0.5 * n2.r); } c *= 1.0 - 0.3 * min(tyr, 1.0) * pit * (1.0 - pad);
  float seam = bandf(abs(fract(p.x / 12.0 + 0.27) - 0.5) * 12.0 - 6.0 + 0.0, 0.03, fx) + bandf(p.y - 8.02, 0.025, fz) * mid; c *= 1.0 - 0.45 * clamp(seam, 0.0, 1.0);
  float slab = bandf((fract(p.x / 3.0 + 0.5) - 0.5) * 3.0, 0.02, fx) * pad; c *= 1.0 - 0.4 * slab;
  // ---- puddles: long shapes that follow the road; none on the line itself
  float pf = n3.r * 0.62 + n1.g * 0.38; float pz = 0.0;
  pz += 0.20 * exp(-pow((p.x + 5.2) / 3.4, 2.0) - pow((p.y - 6.1) / 0.8, 2.0)); pz += 0.20 * exp(-pow((p.x - 5.0) / 2.6, 2.0) - pow((p.y - 9.1) / 0.8, 2.0)); pz += 0.2 * exp(-pow((p.x - 12.5) / 3.2, 2.0) - pow((p.y - 7.4) / 0.6, 2.0));
  pz += 0.20 * exp(-pow((p.x + 7.0) / 4.0, 2.0) - pow((p.y + 1.6) / 0.9, 2.0)); pz += 0.18 * exp(-pow((p.x - 7.0) / 4.0, 2.0) - pow((p.y + 5.6) / 1.0, 2.0)); pz += 0.18 * exp(-pow((p.x + 14.0) / 3.0, 2.0) - pow((p.y - 9.6) / 0.9, 2.0)); pz += 0.18 * exp(-pow((p.x - 23.0) / 4.0, 2.0) - pow((p.y - 6.4) / 1.0, 2.0));
  float nearL = 1.0 - smoothstep(0.75, 1.6, abs(p.x)); float pd = pf + pz - 0.16 * nearL - 0.03 * pad;
  float pud = smoothstep(0.575, 0.60, pd) * asph; float rim = (smoothstep(0.55, 0.575, pd) - smoothstep(0.575, 0.60, pd)) * asph;
  c *= 1.0 - 0.30 * pud - 0.18 * rim;
  // ---- paint
  float wear = 0.86 + 0.28 * (gr + 0.1) + 0.12 * (n2.r - 0.5); vec3 wht = vec3(0.66, 0.68, 0.72); float pt = 0.0; vec3 pc = wht;
  float mk = (bandf(abs(zt) - 5.78, 0.09, fz)) * trk;
  { float q = -p.x - 5.0, s = floor(q / 8.0), l = q - s * 8.0, sd = mod(s, 2.0) < 0.5 ? -3.0 : 3.0, on = step(0.0, q) * step(q, 88.0) * trk; float a = zt - sd;      // staggered grid slots
    mk = max(mk, on * max(bandf(l - 0.6, 0.1, fx) * stepf(1.35 - abs(a), fz), bandf(abs(a) - 1.27, 0.08, fz) * stepf(1.5 - l, fx) * stepf(l - 0.6, fx))); }
  mk = max(mk, mid * bandf(p.y - 4.62, 0.07, fz) * (1.0 - trk)); 
  float yl = mid * bandf(p.y - 7.86, 0.075, fz);
  { float i = floor((p.x + 45.0) / 6.0), l = (fract((p.x + 45.0) / 6.0) - 0.5) * 6.0; float inB = step(0.0, i) * step(i, 14.0); vec3 tc = wht; for (int k = 0; k < 15; k++) if (float(k) == i) tc = uTeam[k];
    float bx = stepf(2.62 - abs(l), fx) * stepf(p.y - 8.35, fz) * stepf(10.85 - p.y, fz), ins = stepf(2.5 - abs(l), fx) * stepf(p.y - 8.47, fz) * stepf(10.73 - p.y, fz); float skipL = i == 7.0 ? 0.0 : 1.0;
    float ed = (bx - ins) * inB * skipL; c = mix(c, tc * (0.55 + gr), 0.22 * ins * inB * skipL * (1.0 - 0.5 * pud)); pc = mix(pc, tc, ed); mk = max(mk, ed);
    float stp = bandf(l - 1.2, 0.06, fx) * ins * inB * skipL; mk = max(mk, stp); }
  pc = mix(pc, vec3(0.95, 0.60, 0.05), yl); mk = max(mk, yl);
  { float sl = max(bandf(p.x + 41.0, 0.2, fx), bandf(p.x - 60.0, 0.2, fx)) * mid * step(4.6, p.y) * step(p.y, 11.3); mk = max(mk, sl); }
  for (int k = 0; k < 3; k++) { float x0 = k == 0 ? -18.0 : k == 1 ? -36.0 : 27.0; vec2 q = vec2((p.y - 4.95) / 2.5, (p.x - x0) / 4.6); if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) mk = max(mk, texture2D(tW, q).a * 0.95); }
  { float hz = (1.0 - trk) * (1.0 - pit) * step(p.y, 12.0) * step(3.0, p.y); float nose = hz * (step(-62.0, p.x) * step(p.x, -42.0) + step(63.0, p.x) * step(p.x, 80.0)); float ch = stepf(abs(fract((p.x + abs(p.y - 4.0) * 1.2) / 2.4) - 0.5) - 0.25, fx / 2.4); c = mix(c, mix(vec3(0.62, 0.02, 0.03), wht * 0.9, ch), nose); asph = max(asph, nose); }
  c = mix(c, pc * wear, mk * 0.94);
  // ---- grass and gravel edge
  vec3 g = mix(texture2D(tG, p / 3.1).rgb, texture2D(tG, p.yx / 5.3 + 0.2).rgb, 0.45); g *= 0.92 + (n1.r - 0.5) * 0.8; g *= vec3(0.92, 1.0, 0.86); float mow = step(0.5, fract(p.x / 9.0)); g *= 0.94 + 0.12 * mow;
  c = mix(g, c, asph);
  // ---- THE FINISH LINE: one band over track and pit lane, analytic so it is sharp at every distance
  float lz = stepf(p.y + 9.0, fz) * stepf(11.98 - p.y, fz); float ln = stepf(0.6 - abs(p.x), fx) * lz, ed2 = (stepf(0.74 - abs(p.x), fx) - stepf(0.6 - abs(p.x), fx)) * lz;
  float ck = chk(vec2((p.x + 0.6) / 0.3, (p.y + 9.0) / 0.3), vec2(fx, fz) / 0.3); vec3 lc = mix(vec3(0.012, 0.012, 0.02), vec3(0.78, 0.79, 0.81), ck);
  c = mix(c, lc, ln); c = mix(c, vec3(0.78, 0.79, 0.81), ed2); float hero = max(ln, ed2);
  diffuseColor.rgb = max(c, 0.0);
  // ---- wetness for the mirror
  float rf = 1.0 / (1.0 + dist * 0.10); gRip = vec2(0.0); if (dist < 26.0) { vec2 a = rings(p, 0.62, 3.0) + rings(p + 0.31, 0.43, 11.0) + rings(p * 1.02 + 7.7, 0.86, 29.0); gRip = a * smoothstep(26.0, 6.0, dist); }
  gPud = pud; gRefl = asph * mix(0.44, 0.92, pud) * (1.0 - 0.62 * hero) * (1.0 - 0.3 * mk) * (1.0 - 0.45 * pad) + rim * 0.1; gBlur = mix(1.0, 0.0, pud); gTint = mix(vec3(0.80, 0.93, 1.14), vec3(0.92, 0.98, 1.06), pud); gRip *= mix(0.35, 1.0, pud) * asph;
}`)
    .replace('#include <opaque_fragment>', `
{ vec3 vd = normalize(uCam - vP); float cs = clamp(vd.y, 0.0, 1.0); float fr = mix(0.10, 1.0, pow(1.0 - cs, 2.2)); float k = gRefl * fr;
  if (k > 0.004) { vec2 wob = gRip * 0.55 + (texture2D(tN, vP.xz * 0.9 + vec2(uT * 0.06, uT * 0.04)).rg - 0.5) * 0.12 * (0.3 + gPud); vec2 toC = normalize(uCam.xz - vP.xz + 1e-4); float ds = length(uCam.xz - vP.xz);
    vec3 rc = vec3(0.0); float ws = 0.0; float gN = texture2D(tA, vP.xz / 1.3).r - 0.216;
    for (int i = 0; i < 5; i++) { float o = (float(i) - 2.0); float w = exp(-o * o * 0.22); vec2 q = vWp.xz + wob * vec2(1.0) + toC * o * gBlur * (0.10 * ds) * 0.42 + gN * gBlur * 0.5; vec4 s = uRM * vec4(q.x, vWp.y, q.y, 1.0); vec2 uv = clamp(s.xy / s.w, 0.002, 0.998); rc += min(textureLod(tR, uv, gBlur * 3.2 + 0.2).rgb, vec3(1.6)) * w; ws += w; }
    rc = mix(uSky, rc / ws, uMir) * gTint; float rl = dot(rc, vec3(0.2126, 0.7152, 0.0722)); rc = mix(vec3(rl), rc, 1.25); rc *= mix(0.74, 0.94, gPud);
    outgoingLight = mix(outgoingLight, max(rc, 0.0), clamp(k, 0.0, 0.92)); outgoingLight += vec3(0.75, 0.85, 1.0) * max(0.0, gRip.x * 0.7 + gRip.y * 0.7) * 0.28 * gPud; }
}
#include <opaque_fragment>`); };
  gm.customProgramCacheKey = () => 'wetGround1998';
  const gg = new T.PlaneGeometry(520, 260, 104, 52); gg.rotateX(-Math.PI / 2); const GROUND = new T.Mesh(gg, gm); GROUND.position.y = 0; GROUND.receiveShadow = true; GROUND.userData.noCheck = true; GROUND.userData.keep = true; root.add(GROUND);

  // solid colour behind the garage panels' joints (the bake drops faces it can only see through a slit)
  { const P = [], C = [], I = [], c = new T.Color(); let b = 0; const q = (v, k) => { c.set(k); for (const e of v) { P.push(...e); C.push(c.r * 0.45, c.g * 0.45, c.b * 0.45); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); b += 4; };
    for (let i = 0; i < 15; i++) { const x = -42 + 6 * i, k = i === 7 ? '#3a3a44' : TEAM[i]; q([[x - 3, 0, 17.985], [x + 3, 0, 17.985], [x + 3, 3.4, 17.985], [x - 3, 3.4, 17.985]], k); for (const e of [-1, 1]) q([[x + e * 2.985, 0, 12.44], [x + e * 2.985, 0, 18], [x + e * 2.985, 3.4, 18], [x + e * 2.985, 3.4, 12.44]], k); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })); soft(m); root.add(m); skip.push(m); }

  // ---- the mirror pass: once per update, inside the first render of the frame (before the ink pre-pass and the DOF)
  let dirty = true, busy = false, mirOn = true; const MHIDE = []; const _n = V(0, 1, 0), _p = V(0, 0, 0), _q = V(0, 0, 0), _w = V(0, 0, 0);
  GROUND.onBeforeRender = (renderer, scene, camera) => { if (!dirty || busy || !mirOn || scene.overrideMaterial) return; dirty = false; busy = true;
    GROUND.getWorldPosition(_w); _p.setFromMatrixPosition(camera.matrixWorld); camera.getWorldDirection(_q); _q.add(_p); const h = _w.y;
    RC.position.set(_p.x, 2 * h - _p.y, _p.z); RC.up.set(0, 1, 0).applyQuaternion(camera.quaternion); RC.up.y *= -1; RC.up.negate(); RC.lookAt(_q.x, 2 * h - _q.y, _q.z);
    RC.near = camera.near; RC.far = camera.far; RC.updateMatrixWorld(); RC.projectionMatrix.copy(camera.projectionMatrix); RC.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    RM.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(RC.projectionMatrix).multiply(RC.matrixWorldInverse);
    const st = MHIDE.map(o => o.visible); MHIDE.forEach(o => (o.visible = false)); const rt = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(RT); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scene, RC); renderer.shadowMap.autoUpdate = sa; renderer.setRenderTarget(rt);
    MHIDE.forEach((o, i) => (o.visible = st[i])); busy = false; };
  MHIDE.push(GROUND);

  // ================================================================ THE LINE OVER THE WALL (box faces with the same squares)
  { const ck = (nx, ny) => { const t = canv(nx * 64, ny * 64, (x, w, h) => { x.fillStyle = '#fbfcff'; x.fillRect(0, 0, w, h); x.fillStyle = '#121219'; for (let j = 0; j < ny; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) x.fillRect(w / 2 + (i - 2) * (w * 0.3 / 1.48), j * 64, w * 0.3 / 1.48 + 0.5, 64); }); return std({ map: t, roughness: 0.6, color: '#d9dce2' }); };
    const mS = ck(5, 4), mT = ck(5, 2), wh = std({ color: '#d4d8e0' }), bx = (h, z0, z1, a, b, c) => { const m = new T.Mesh(new T.BoxGeometry(1.48, h, z1 - z0), [wh, wh, b, wh, a, c]); m.position.set(0, h / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = true; root.add(m); };
    bx(1.115, 3.372, 3.828, mS, mT, mS); bx(0.142, 3.8, 4.485, mT, mT, mT); }

  // ================================================================ KERBS, WIRE FENCE
  { const n = 300, geo = new T.BoxGeometry(1.0, 0.09, 0.75); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getZ(i) > 0) p.setY(i, 0.02); geo.computeVertexNormals();
    const m = new T.InstancedMesh(geo, std({ color: '#ffffff', roughness: 0.5 }), n * 2), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); let k = 0;
    for (let i = 0; i < n; i++) { const x = -150 + i + 0.5, b = bend(x), a = Math.atan2(bend(x + 0.5) - bend(x - 0.5), 1); for (const s of [-1, 1]) { const on = s < 0 ? true : (x < -78 || x > 97); q.setFromAxisAngle(_n, -a + (s > 0 ? Math.PI : 0)); M.compose(V(x, on ? 0.02 : -5, -3 + b + s * 6.36), q, V(1, 1, 1)); m.setMatrixAt(k, M); m.setColorAt(k++, c.set(Math.floor(i / 2) % 2 ? '#e0242c' : '#fbfbf8')); } }
    m.receiveShadow = true; m.frustumCulled = false; soft(m); root.add(m); }
  const wireT = canv(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = '#e8eef6'; x.lineWidth = 7; for (let i = -4; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 256, 256); x.moveTo(i * 64, 256); x.lineTo(i * 64 + 256, 0); x.stroke(); } }); wireT.wrapS = wireT.wrapT = T.RepeatWrapping; wireT.repeat.set(120 / 0.6, 2.85 / 0.6);
  { const f = new T.Mesh(new T.PlaneGeometry(120, 2.85), new T.MeshBasicMaterial({ map: wireT, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false, color: '#dfe8f4' })); f.position.set(0, 1.52, -11.1); f.renderOrder = 2; soft(cls(f, 'hidden')); root.add(f); MHIDE.push(f); }

  // ================================================================ SIGNS (one 4k atlas, one mesh)
  const quads = (list) => { const n = list.length, P = new Float32Array(n * 12), N = new Float32Array(n * 12), UV = new Float32Array(n * 8), I = []; list.forEach((q, i) => { const d = V(...q.d), rt = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(d.z, 0, -d.x).normalize(), up = d.clone().cross(rt).normalize();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], k) => { const o = i * 12 + k * 3; for (let e = 0; e < 3; e++) { P[o + e] = q.p[e] + rt.getComponent(e) * a * q.w / 2 + up.getComponent(e) * b * q.h / 2; N[o + e] = q.d[e]; } UV.set([a < 0 ? q.uv[0] : q.uv[2], b < 0 ? q.uv[1] : q.uv[3]], i * 8 + k * 2); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(I); return g; };
  { const AW = 4096, AH = 4096, cells = {}; let cx = 0, cy = 0, rh = 0;
    const tex = canv(AW, AH, (x) => { const put = (k, w, h, f) => { if (cx + w > AW) { cx = 0; cy += rh + 4; rh = 0; } x.save(); x.translate(cx, cy); x.beginPath(); x.rect(0, 0, w, h); x.clip(); f(x, w, h); x.restore(); cells[k] = [(cx + 1.5) / AW, 1 - (cy + h - 1.5) / AH, (cx + w - 1.5) / AW, 1 - (cy + 1.5) / AH]; cx += w + 4; rh = Math.max(rh, h); };
      const word = (x, s, u, v, sz, col, o = {}) => { x.font = FONT(sz); x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.sp) x.letterSpacing = o.sp + 'px'; if (o.st) { x.strokeStyle = o.st; x.lineWidth = sz * 0.16; x.strokeText(s, u, v + sz * 0.04); } x.fillStyle = col; x.fillText(s, u, v + sz * 0.04, o.mw); x.letterSpacing = '0px'; };
      const bg = (x, w, h, c, c2) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, K.shade(c, 1.06, 6)); g.addColorStop(1, K.shade(c, 0.93)); x.fillStyle = g; x.fillRect(0, 0, w, h); if (c2) { x.fillStyle = c2; x.fillRect(0, 0, w, h * 0.07); x.fillRect(0, h * 0.93, w, h * 0.07); } };
      const chq = (x, u, v, s, nx, ny, a = '#fbfbf8', b = '#17171d') => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(u + i * s, v + j * s, s, s); } };
      const SG = [['TEAM YELLOW', '#1c2f73'], ['TEAM NAVY', '#ffd23a'], ['TEAM LIME', '#143018'], ['TEAM PURPLE', '#ffffff'], ['TEAM SKY', '#ffffff'], ['TEAM ORANGE', '#1c1c24'], ['TEAM TEAL', '#ffffff'], ['RACE CONTROL', '#17171d'], ['TEAM SILVER', '#17171d'], ['TEAM RED', '#ffffff'], ['TEAM BLUE', '#ffffff'], ['TEAM GREEN', '#ffe04a'], ['TEAM PINK', '#ffffff'], ['TYRES', '#1c1c24'], ['MEDICAL', '#ffffff']];
      const KEY = ['YELLOW', 'NAVY', 'LIME', 'PURPLE', 'SKY', 'ORANGE', 'TEAL', 'RACE CONTROL', 'SILVER', 'RED', 'BLUE', 'GREEN', 'PINK', 'TYRES', 'MEDICAL'];
      SG.forEach(([s, ink], i) => put(KEY[i], 1360, 160, (x, w, h) => { bg(x, w, h, TEAM[i]); if (s === 'RACE CONTROL') { chq(x, 20, 20, 40, 4, 3); chq(x, w - 180, 20, 40, 4, 3); } else { x.fillStyle = ink; x.globalAlpha = 0.9; for (let k = 0; k < 3; k++) { for (const s of [0, 1]) { const u = 46 + k * 46; x.beginPath(); const q = (v) => (s ? w - v : v); x.moveTo(q(u), 34); x.lineTo(q(u + 24), 34); x.lineTo(q(u + 54), h / 2); x.lineTo(q(u + 24), h - 34); x.lineTo(q(u), h - 34); x.lineTo(q(u + 30), h / 2); x.fill(); } } x.globalAlpha = 1; } word(x, s, w / 2, h / 2, 118, ink, { sp: 5 }); }));
      const icon = { TYRES: (x) => { x.fillStyle = '#22222a'; x.beginPath(); x.arc(0, 0, 76, 0, TAU); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 56, 0, TAU); x.stroke(); x.fillStyle = '#dfe6ee'; x.beginPath(); x.arc(0, 0, 34, 0, TAU); x.fill(); x.fillStyle = '#22222a'; x.beginPath(); x.arc(0, 0, 10, 0, TAU); x.fill(); },
        OIL: (x) => { x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(0, -80); x.bezierCurveTo(20, -30, 58, 0, 58, 34); x.arc(0, 34, 58, 0, Math.PI); x.bezierCurveTo(-58, 0, -20, -30, 0, -80); x.fill(); }, TEA: (x) => { x.strokeStyle = '#fff'; x.lineWidth = 16; x.beginPath(); x.arc(58, 14, 26, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-66, -26); x.lineTo(58, -26); x.quadraticCurveTo(56, 64, -4, 66); x.quadraticCurveTo(-64, 64, -66, -26); x.fill(); x.lineWidth = 8; for (const u of [-34, 0, 34]) { x.beginPath(); x.moveTo(u, -42); x.quadraticCurveTo(u + 12, -56, u, -70); x.stroke(); } },
        JAM: (x) => { x.fillStyle = '#fff'; x.fillRect(-48, -60, 96, 24); x.fillStyle = '#ff4a5a'; x.fillRect(-56, -34, 112, 100); x.fillStyle = '#fff'; x.fillRect(-56, -4, 112, 40); }, BRAKES: (x) => { x.strokeStyle = '#fff'; x.lineWidth = 22; x.beginPath(); x.arc(0, 0, 56, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 20, 0, TAU); x.fill(); x.fillStyle = '#ffd23a'; x.fillRect(26, -56, 44, 60); },
        CRUMPETS: (x) => { x.fillStyle = '#e8a24a'; x.beginPath(); x.ellipse(0, 6, 78, 60, 0, 0, TAU); x.fill(); x.fillStyle = '#ffd890'; x.beginPath(); x.ellipse(0, -4, 66, 46, 0, 0, TAU); x.fill(); x.fillStyle = '#c88430'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(Math.cos(i * 2.4) * (10 + i * 4), -4 + Math.sin(i * 2.4) * (6 + i * 2.6), 5, 0, TAU); x.fill(); } } };
      const AD = [['TYRES', '#ffc71f', '#17171d'], ['TEA', '#c8202c', '#ffffff'], ['OIL', '#1f3f9e', '#ffffff'], ['CRUMPETS', '#fbf6ea', '#c8202c'], ['BRAKES', '#17171d', '#ffffff'], ['JAM', '#7a48d0', '#ffffff'], ['BISCUITS', '#1f9a58', '#fff3a0'], ['UMBRELLAS', '#12a0a8', '#ffffff'], ['SPANNERS', '#ff7a1c', '#ffffff'], ['SPARK PLUGS', '#f4f3ef', '#1f5bd0']];
      AD.forEach(([s, b, f]) => { put('ad' + s, 1016, 219, (x, w, h) => { bg(x, w, h, b, f); const ic = icon[s]; if (ic) { x.save(); x.translate(150, h / 2 + 4); ic(x); x.restore(); } word(x, s, ic ? w / 2 + 86 : w / 2, h / 2, s.length > 8 ? 132 : 156, f); }); });
      AD.forEach(([s, b, f]) => { put('wl' + s, 1016, 135, (x, w, h) => { bg(x, w, h, b); x.fillStyle = f; x.fillRect(0, h - 12, w, 12); word(x, s, w / 2, h / 2 - 3, 104, f, { sp: 10 }); }); });
      put('gantry', 2040, 247, (x, w, h) => { bg(x, w, h, '#1c2f73'); chq(x, 16, 20, 69, 5, 3); chq(x, w - 361, 20, 69, 5, 3); word(x, 'FINISH', w / 2, h / 2, 214, '#ffffff', { sp: 22 }); });
      put('bridgeA', 2040, 178, (x, w, h) => { bg(x, w, h, '#ffc71f'); word(x, 'KEEP CALM AND DRIVE FAST', w / 2, h / 2, 124, '#17171d', { sp: 4 }); }); put('bridgeB', 2040, 178, (x, w, h) => { bg(x, w, h, '#45a8f0'); word(x, 'LOVELY WEATHER WE\'RE HAVING', w / 2, h / 2, 112, '#ffffff', { sp: 3 }); });
      put('crest', 512, 512, (x, w) => { x.fillStyle = '#17171d'; x.fillRect(0, 0, w, w); x.fillStyle = '#dc1f26'; x.beginPath(); x.arc(256, 256, 236, 0, TAU); x.fill(); x.strokeStyle = '#fbfbf8'; x.lineWidth = 18; x.stroke(); x.save(); x.beginPath(); x.arc(256, 256, 200, 0, TAU); x.clip(); chq(x, 56, 300, 50, 8, 4); x.restore(); x.fillStyle = '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 62 : 146; x.lineTo(256 + Math.cos(a) * q, 196 + Math.sin(a) * q); } x.closePath(); x.fill(); x.stroke(); });
      const poster = [(x, w, h) => { bg(x, w, h, '#ffc71f'); word(x, 'GO', w / 2, 120, 190, '#17171d'); word(x, 'FAST', w / 2, 300, 150, '#dc1f26'); chq(x, 0, h - 128, 48, 8, 3); }, (x, w, h) => { bg(x, w, h, '#f4f3ef'); word(x, 'PIT STOP', w / 2, 60, 74, '#dc1f26'); for (let j = 0; j < 7; j++) { x.fillStyle = TEAM[j]; x.fillRect(28, 116 + j * 52, 40, 34); x.fillStyle = '#4a5068'; x.fillRect(86, 122 + j * 52, 150 + (j * 53 % 110), 20); } }, (x, w, h) => { bg(x, w, h, '#1f5bd0'); word(x, 'RAIN', w / 2, 84, 124, '#ffffff'); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, 290, 130, Math.PI, 0); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(w / 2, 290); x.lineTo(w / 2, 420); x.arc(w / 2 - 28, 420, 28, 0, Math.PI); x.stroke(); }, (x, w, h) => { bg(x, w, h, '#dc1f26'); word(x, 'TEA', w / 2, 100, 150, '#ffffff'); x.save(); x.translate(w / 2, 320); x.scale(1.7, 1.7); icon.TEA(x); x.restore(); }]; poster.forEach((f, i) => put('poster' + i, 384, 506, f));
      put('post', 640, 202, (x, w, h) => { bg(x, w, h, '#ff7a1c'); word(x, 'MARSHAL', w / 2, h / 2, 118, '#ffffff'); });
      for (let i = 1; i <= 15; i++) put('num' + i, 160, 160, (x, w, h) => { bg(x, w, h, '#fbfbf8'); word(x, String(i), w / 2, h / 2, 116, '#17171d'); });
      for (let i = 0; i < 15; i++) put('bal' + i, 1016, 130, (x, w, h) => { const q = i === 7 ? '#17171d' : TEAM[i]; bg(x, w, h, q); chq(x, 12, 14, 25.5, 6, 4, '#fbfbf8', q); chq(x, w - 165, 14, 25.5, 6, 4, '#fbfbf8', q); word(x, ['GO GO GO', 'TEAM NAVY', 'COME ON LIME', 'GO PURPLE', 'SKY HIGH', 'GO ORANGE', 'TEAL TIME', 'RACE CONTROL', 'GO SILVER', 'COME ON RED!', 'GO BLUE', 'GREEN TEAM', 'PINK POWER', 'TYRES', 'MEDICAL'][i], w / 2, h / 2, 92, [0, 2].includes(i) || i === 8 || i === 13 ? '#17171d' : '#ffffff', { sp: 4, mw: w - 370 }); });
    });
    const L = []; let na = 0, nw = 0; for (const s of AN.sign) { if (s.w < 0.05) continue; let k = s.n; if (k === 'ad') k = 'ad' + ['TEA', 'TYRES', 'OIL', 'CRUMPETS', 'BRAKES', 'JAM', 'BISCUITS', 'UMBRELLAS', 'SPANNERS', 'SPARK PLUGS'][na++ % 10]; if (k === 'wall') k = 'wl' + ['TYRES', 'OIL', 'TEA', 'SPANNERS', 'BISCUITS', 'BRAKES', 'UMBRELLAS', 'JAM', 'CRUMPETS'][nw++ % 9]; if (!cells[k]) continue; L.push({ ...s, uv: cells[k], k }); }
    const mk = (l) => { const m = new T.Mesh(quads(l), std({ map: tex, roughness: 0.6, color: '#e4e6ea' })); m.receiveShadow = true; m.userData.noCheck = true; root.add(m); return m; };
    mk(L.filter(q => q.k !== 'gantry')); GAN.push(mk(L.filter(q => q.k === 'gantry'))); }

  // ================================================================ SCREENS, CLOCKS, START LIGHTS
  { const n = 4, S = 512, tex = canv(S * n, 384, (x) => { const r = K.rng(4), C = ['#ff4a5a', '#ffd23a', '#4ad0ff', '#6af08a', '#ffffff', '#ff9a3a'];
      for (let k = 0; k < n; k++) { x.save(); x.translate(k * S, 0); x.fillStyle = ['#10204a', '#0f2a2a', '#1a1a34', '#2a6ac0'][k]; x.fillRect(0, 0, S, 384);
        if (k === 0) for (let j = 0; j < 8; j++) { x.fillStyle = j % 2 ? '#18306a' : '#13265a'; x.fillRect(10, 14 + j * 45, S - 20, 41); x.fillStyle = C[j % 6]; x.fillRect(16, 20 + j * 45, 34, 29); x.fillStyle = '#fff'; x.font = FONT(30); x.textBaseline = 'middle'; x.fillText(String(j + 1), 62, 36 + j * 45); x.fillStyle = '#dbe8ff'; x.fillRect(110, 26 + j * 45, 120 + r() * 90, 18); x.fillStyle = C[(j + 1) % 6]; x.fillRect(370, 26 + j * 45, 90 + r() * 30, 18); }
        if (k === 1) { x.strokeStyle = '#2f6a5a'; x.lineWidth = 3; for (let j = 0; j < 7; j++) { x.beginPath(); x.moveTo(20, 40 + j * 50); x.lineTo(S - 20, 40 + j * 50); x.stroke(); } for (let c = 0; c < 3; c++) { x.strokeStyle = C[c]; x.lineWidth = 9; x.beginPath(); for (let u = 0; u <= 20; u++) { const v = 190 + Math.sin(u * 0.8 + c * 2) * 70 + (r() - 0.5) * 50; u ? x.lineTo(20 + u * 23, v) : x.moveTo(20, v); } x.stroke(); } }
        if (k === 2) { x.strokeStyle = '#ffffff'; x.lineWidth = 16; x.beginPath(); x.moveTo(90, 300); x.lineTo(330, 320); x.bezierCurveTo(470, 320, 460, 210, 380, 220); x.bezierCurveTo(300, 230, 330, 130, 420, 110); x.bezierCurveTo(440, 40, 300, 50, 230, 90); x.bezierCurveTo(160, 130, 210, 180, 130, 190); x.bezierCurveTo(50, 210, 40, 290, 90, 300); x.stroke(); [[200, 310, 0], [380, 220, 2], [250, 80, 1], [90, 210, 3]].forEach(([a, b, c]) => { x.fillStyle = C[c]; x.beginPath(); x.arc(a, b, 17, 0, TAU); x.fill(); }); }
        if (k === 3) { const g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#bcd8f4'); g.addColorStop(0.4, '#e8f2fa'); g.addColorStop(0.42, '#4a9a3e'); g.addColorStop(0.55, '#5aac46'); g.addColorStop(0.56, '#4a5068'); g.addColorStop(1, '#5c6480'); x.fillStyle = g; x.fillRect(0, 0, S, 384); x.fillStyle = '#dc1f26'; x.beginPath(); x.moveTo(130, 270); x.lineTo(210, 220); x.lineTo(290, 222); x.lineTo(400, 268); x.lineTo(400, 292); x.lineTo(130, 292); x.fill(); x.fillStyle = '#17171d'; for (const u of [176, 356]) { x.beginPath(); x.arc(u, 290, 34, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(110, 300, 70, 26, 0, 0, TAU); x.fill(); }
        x.restore(); } });
    const m = new T.Mesh(quads(AN.screen.map((s, i) => { const k = (i * 7 + (i >> 2)) % n; return { ...s, uv: [k / n + 0.003, 0.004, (k + 1) / n - 0.003, 0.996] }; })), new T.MeshBasicMaterial({ map: tex, color: '#f2f6ff' })); m.userData.noCheck = true; root.add(m); skip.push(m); }
  const CLK = {}; for (const c of AN.clock) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = Math.round(640 * c.h / c.w); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(quads([{ ...c, uv: [0, 0, 1, 1] }, { ...c, p: [c.n === 'pit' ? 1.656 : 1.186, c.p[1], c.p[2]], d: [1, 0, 0], uv: [0, 0, 1, 1] }]), new T.MeshBasicMaterial({ map: t })); m.userData.noCheck = true; root.add(m); skip.push(m); GAN.push(m); CLK[c.n] = { cv, t, s: null }; }
  const setClock = (str, which = 'both') => { for (const k of Object.keys(CLK)) { if (which !== 'both' && which !== k) continue; const C = CLK[k]; if (C.s === str) continue; C.s = str; const x = C.cv.getContext('2d'), w = C.cv.width, h = C.cv.height; x.fillStyle = '#14141b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffcf2a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(h * 0.92); x.fillText(str, w / 2, h * 0.55, w * 0.94); C.t.needsUpdate = true; } };
  setClock('1:23.4');
  const LT = AN.lamp.filter(l => l.n === 'start'), LTM = LT.map((l) => { const m = new T.Mesh(new T.CircleGeometry(0.135, 20), new T.MeshBasicMaterial({ color: '#4a1414' })); m.position.set(...l.p); m.rotation.y = -Math.PI / 2; m.userData.noCheck = true; root.add(m); skip.push(m); GAN.push(m); return m; });
  const setLights = (n) => LTM.forEach((m, i) => m.material.color.set(n === 'green' ? '#3aff6a' : Math.floor(i / 2) < n ? '#ff3a28' : '#4a1c1c')); setLights(0);

  // ================================================================ PEOPLE: painted cards (one merged mesh each, uv per person so the ink pass sees the cut-out)
  // tint key: pure green in the atlas becomes the person's own colour
  const CW = 192, CH = 336, NC = 10; const lim = (x, pts, c, w = 17) => { x.strokeStyle = INK; x.lineWidth = w + 9; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
  const KEYC = '#00c800', KEYD = '#009000';
  function person(x, o) { const cx = 96, sk = '#fbfbf8'; x.lineJoin = x.lineCap = 'round'; const st = (w = 7) => { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); };
    lim(x, [[80, 326], [82, 250]], o.legs || '#4a4a5a', 20); lim(x, [[114, 326], [112, 250]], o.legs || '#4a4a5a', 20); x.fillStyle = INK; for (const u of [74, 120]) { x.beginPath(); x.ellipse(u, 328, 17, 8, 0, 0, TAU); x.fill(); }
    const body = o.body || KEYC, dk = o.body ? K.shade(o.body, 0.8) : KEYD; x.beginPath();
    if (o.poncho) { x.moveTo(cx - 30, 140); x.quadraticCurveTo(cx - 62, 200, cx - 66, 276); x.quadraticCurveTo(cx, 296, cx + 66, 276); x.quadraticCurveTo(cx + 62, 200, cx + 30, 140); } else { x.moveTo(cx - 44, 180); x.quadraticCurveTo(cx - 42, 138, cx, 136); x.quadraticCurveTo(cx + 42, 138, cx + 44, 180); x.lineTo(cx + 46, 268); x.quadraticCurveTo(cx, 280, cx - 46, 268); }
    x.closePath(); x.fillStyle = body; x.fill(); x.save(); x.clip(); x.fillStyle = dk; x.fillRect(cx + 20, 130, 60, 170); if (o.stripe) { x.fillStyle = o.stripe; x.fillRect(0, 196, 192, 18); } if (o.zip) { x.fillStyle = INK; x.fillRect(cx - 2, 130, 4, 150); } if (o.scarf) { x.fillStyle = o.scarf; x.fillRect(cx - 50, 140, 100, 22); x.fillRect(cx - 34, 150, 20, 70); } if (o.badge) { x.fillStyle = '#fff'; x.fillRect(cx - 34, 178, 26, 20); } x.restore(); st();
    const ac = body, up = o.up; const hand = (a, b) => { x.beginPath(); x.arc(a, b, 11, 0, TAU); x.fillStyle = sk; x.fill(); st(5); };
    if (up) { lim(x, [[cx - 40, 172], [cx - 62, 120], [cx - 58, 50]], ac); hand(cx - 58, 44); lim(x, [[cx + 40, 172], [cx + 62, 120], [cx + 58, 50]], ac); hand(cx + 58, 44); } else if (o.arms === 'hold') { lim(x, [[cx - 40, 172], [cx - 50, 214], [cx - 14, 222]], ac); lim(x, [[cx + 40, 172], [cx + 58, 196], [cx + 44, 150]], ac); hand(cx - 10, 222); hand(cx + 44, 146); } else if (o.arms === 'cross') { lim(x, [[cx - 42, 176], [cx - 52, 214], [cx + 22, 208]], ac); lim(x, [[cx + 42, 176], [cx + 52, 218], [cx - 18, 224]], ac); } else { lim(x, [[cx - 42, 174], [cx - 56, 214], [cx - 50, 250]], ac); lim(x, [[cx + 42, 174], [cx + 56, 214], [cx + 50, 250]], ac); hand(cx - 50, 254); hand(cx + 50, 254); }
    // head: wide flat oval, small eyes
    if (o.hood) { x.beginPath(); x.ellipse(cx, 92, 70, 62, 0, 0, TAU); x.fillStyle = body; x.fill(); st(); } x.beginPath(); x.ellipse(cx, 96, 58, 50, 0, 0, TAU); x.fillStyle = sk; x.fill(); st(8);
    x.fillStyle = INK; const dx = o.look || 0; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + dx + s * 19, 98, 5.6, 8, 0, 0, TAU); x.fill(); }
    x.beginPath(); if (up || o.open) { x.ellipse(cx + dx, 122, 13, up ? 12 : 8, 0, 0, TAU); x.fillStyle = '#8a2a3a'; x.fill(); st(5); } else { x.moveTo(cx + dx - 13, 119); x.quadraticCurveTo(cx + dx, 128, cx + dx + 13, 119); st(5.5); }
    if (o.brow) { x.lineWidth = 6; x.strokeStyle = INK; x.beginPath(); x.moveTo(cx + dx - 28, 80); x.lineTo(cx + dx - 12, 85); x.moveTo(cx + dx + 28, 80); x.lineTo(cx + dx + 12, 85); x.stroke(); }
    if (o.hat === 'cap') { x.fillStyle = o.hatC || body; x.beginPath(); x.ellipse(cx, 72, 57, 36, 0, Math.PI, 0); x.closePath(); x.fill(); st(); x.beginPath(); x.ellipse(cx + 34, 74, 40, 9, 0, 0, TAU); x.fill(); st(6); }
    if (o.hat === 'bobble') { x.fillStyle = o.hatC || body; x.beginPath(); x.ellipse(cx, 70, 58, 42, 0, Math.PI, 0); x.closePath(); x.fill(); st(); x.fillStyle = '#fff'; x.beginPath(); x.rect(cx - 60, 62, 120, 18); x.fill(); st(6); x.beginPath(); x.arc(cx, 24, 15, 0, TAU); x.fill(); st(6); }
    if (o.hat === 'bucket') { x.fillStyle = o.hatC; x.beginPath(); x.moveTo(cx - 40, 66); x.lineTo(cx - 32, 32); x.quadraticCurveTo(cx, 24, cx + 32, 32); x.lineTo(cx + 40, 66); x.closePath(); x.fill(); st(); x.beginPath(); x.ellipse(cx, 68, 66, 13, 0, 0, TAU); x.fill(); st(6); }
    if (o.hair) { x.fillStyle = o.hair; x.beginPath(); x.moveTo(cx - 59, 92); x.bezierCurveTo(cx - 62, 30, cx + 62, 30, cx + 59, 92); x.bezierCurveTo(cx + 40, 60, cx - 20, 66, cx - 59, 92); x.fill(); st(); }
    if (o.cans) { x.strokeStyle = '#26262e'; x.lineWidth = 11; x.beginPath(); x.ellipse(cx, 84, 58, 50, 0, Math.PI * 1.02, -Math.PI * 0.02); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 60, 96, 13, 22, 0, 0, TAU); x.fillStyle = o.cans; x.fill(); st(6); } } }
  const FAN = [{ poncho: 1, hood: 1 }, { hat: 'cap', zip: 1 }, { poncho: 1, hood: 1, open: 1, look: 8 }, { hat: 'bobble', scarf: '#ffffff' }, { hat: 'bucket', hatC: '#ffd23a', zip: 1, look: -8 }, { poncho: 1, hair: '#6a3a1e' }, { hair: '#1f1a22', scarf: '#dc1f26', open: 1 }, { hat: 'cap', hatC: '#dc1f26', arms: 'cross' }, { hair: '#e0a83a', zip: 1, look: 8, arms: 'hold' }, { hat: 'bobble', hatC: '#1f5bd0', poncho: 1 }];
  const CREW = [{ hat: 'cap', stripe: '#ffffff', badge: 1, cans: '#ffd23a' }, { cans: '#dc1f26', stripe: '#ffffff', arms: 'cross' }, { hat: 'cap', arms: 'hold', badge: 1 }, { hair: '#4a2c1a', stripe: '#ffffff', look: 8, arms: 'hold' }, { cans: '#26262e', brow: 1, stripe: '#ffffff' }, { hat: 'cap', look: -8, arms: 'cross', badge: 1 }, { body: '#ff7a1c', stripe: '#f4f3ef', hat: 'cap', hatC: '#ff7a1c' }, { body: '#f4f3ef', legs: '#26304a', hat: 'cap', hatC: '#1c2f73', badge: 1, arms: 'cross' }, { body: '#2a3558', hair: '#b8b4ac', scarf: '#c8202c', legs: '#22283c' }, { body: '#c8a878', hat: 'bucket', hatC: '#a8885a', arms: 'hold' }];
  const atlas = (A) => canv(CW * NC, CH * 2, (x) => { for (let i = 0; i < NC; i++) for (let j = 0; j < 2; j++) { x.save(); x.translate(i * CW, j * CH); x.beginPath(); x.rect(0, 0, CW, CH); x.clip(); person(x, { ...A[i], up: j === 1 }); x.restore(); } });
  // list items: { x, y, z, h (m), k (cell), c (colour), dim, calm }
  function cards(list, A) { const n = list.length, g = new T.BufferGeometry(), P = new Float32Array(n * 12), UV = new Float32Array(n * 8), C = new Float32Array(n * 12), D = new Float32Array(n * 4), I = []; const c = new T.Color();
    list.forEach((q, i) => { c.set(q.c); for (let k = 0; k < 4; k++) { C.set([c.r, c.g, c.b], i * 12 + k * 3); D[i * 4 + k] = q.dim ?? 1; } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const pa = new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage), ua = new T.BufferAttribute(UV, 2).setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('uv', ua); g.setAttribute('aCol', new T.BufferAttribute(C, 3)); g.setAttribute('aDim', new T.BufferAttribute(D, 1)); g.setIndex(I);
    const m = new T.MeshBasicMaterial({ map: atlas(A), alphaTest: 0.5, side: T.DoubleSide, color: '#f3f6fc' }); m.alphaToCoverage = false;
    m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 aCol; attribute float aDim; varying vec3 vCol; varying float vDim;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol = aCol; vDim = aDim;');
      s.fragmentShader = 'varying vec3 vCol; varying float vDim;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n { float gk = max(0.0, diffuseColor.g - max(diffuseColor.r, diffuseColor.b) * 1.02); float k = clamp(gk * 4.0, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vCol * (diffuseColor.g / 0.578), k) * vDim; }'); };
    m.customProgramCacheKey = () => 'pitCards'; const me = new T.Mesh(g, m); me.frustumCulled = false; soft(cls(me, 'occluder')); root.add(me); skip.push(me);
    const off = list.map(() => [0, 0]); me.userData.off = off;
    me.userData.tick = (t, cam, lvl, o = {}) => { for (let i = 0; i < n; i++) { const q = list[i], s = h01(i * 3.1 + 1), dx = cam.x - q.x, dz = cam.z - q.z, dh = Math.hypot(dx, dz) || 1, yw = Math.atan2(dx, dz), el = Math.atan2(cam.y - q.y - 1, dh), pt = clamp(el - 0.25, 0, 0.9) * 0.8;
        // cheering is a slow personal wave: up for a stretch, then down; changes happen at a person's own beat
        const ph = t * (0.55 + s * 0.35) + s * 9.7, cyc = Math.floor(ph), up = !q.calm && h01(i * 7.7 + cyc * 13.3) < lvl, f = ph - cyc, bounce = up ? Math.abs(Math.sin((t + s) * 6.2)) * 0.09 : 0, sway = Math.sin(t * (1.1 + s * 0.9) + s * 20) * 0.022, lean = Math.sin(t * (0.8 + s * 0.7) + s * 33) * 0.035;
        const h = q.h, w = h * CW / CH, sx = Math.cos(yw), sz = -Math.sin(yw), bx = Math.sin(yw), bz = Math.cos(yw), cp = Math.cos(pt), sp = Math.sin(pt), y0 = q.y + bounce; off[i][0] = sway + lean * h; off[i][1] = bounce; const cl = (q.k % NC), u0 = cl / NC + 0.0008, u1 = (cl + 1) / NC - 0.0008, v0 = up ? 0.002 : 0.502, v1 = up ? 0.498 : 0.998, fl = s > 0.5;
        const e = 0.012 * h, ty = h * cp, tb = -h * sp; for (let k = 0; k < 4; k++) { const a = k === 1 || k === 2 ? 0.5 : -0.5, b = k > 1 ? 1 : 0, ox = a * w + sway + lean * b * h, o_ = i * 12 + k * 3; P[o_] = q.x + sx * ox + bx * tb * b; P[o_ + 1] = y0 - e + ty * b; P[o_ + 2] = q.z + sz * ox + bz * tb * b; const o2 = i * 8 + k * 2; UV[o2] = (a > 0) !== fl ? u1 : u0; UV[o2 + 1] = b ? v1 : v0; } }
      pa.needsUpdate = ua.needsUpdate = true; };
    return me; }
  const FCOL = ['#dc1f26', '#ffc71f', '#1f5bd0', '#1f9a58', '#ff7a1c', '#45a8f0', '#ff5b93', '#7a48d0', '#f4f3ef', '#12a0a8', '#dc1f26', '#8fce2c'];
  const fans = [], UMB = [], r = K.rng(98);
  for (let j = 0; j < 14; j++) for (let x = -59; x <= 59; x += 0.74) { const a = ((x + 60) % 10 + 10) % 10; if (a < 0.8 || a > 9.2 || r() < 0.05) continue; fans.push({ x: x + (r() - 0.5) * 0.2, y: 1.02 + j * 0.48 + (r() - 0.5) * 0.06, z: -(16.6 + j * 0.94 + 0.5), h: 1.42 + r() * 0.14, k: Math.floor(r() * NC), c: FCOL[Math.floor(r() * 12)], dim: 1 - j * 0.014 }); }
  for (let w = 0; w < 2; w++) for (let x = -58; x <= 58; x += 1.0) { if ([-22, 26].some(q => Math.abs(x - q) < 2) || r() < 0.12) continue; const q = { x: x + (r() - 0.5) * 0.4 + w * 0.5, y: 0, z: -(12.0 + w * 1.35 + r() * 0.4), h: 1.75 + r() * 0.15, k: Math.floor(r() * NC), c: FCOL[Math.floor(r() * 12)] }; if (r() < 0.62) { q.calm = true; q.k = [1, 5, 6, 8, 3, 7][Math.floor(r() * 6)]; UMB.push({ i: fans.length, x: q.x + (r() - 0.5) * 0.12, y: q.h + 0.1 + r() * 0.12, z: q.z + 0.05, c: FCOL[Math.floor(r() * 12)], c2: r() < 0.6 ? '#ffffff' : FCOL[Math.floor(r() * 12)], s: 0.92 + r() * 0.16 }); } fans.push(q); }
  const FANS = cards(fans, FAN); MHIDE.push(FANS);
  const crew = []; for (let i = 0; i < 15; i++) { if (i === 9 || i === 2) continue; const cx = -42 + 6 * i, c = i === 7 || i === 14 ? '#f4f3ef' : i === 13 ? '#ffc71f' : TEAM[i]; const n = i === 7 ? 3 : 4; for (let k = 0; k < n; k++) crew.push({ x: cx - 1.6 + k * 1.05 + (h01(i * 9 + k) - 0.5) * 0.4, y: 0.03, z: 12.5 + h01(i * 5 + k * 3) * 2.2, h: 1.72 + h01(i + k * 7) * 0.12, k: i === 7 ? [7, 8, 7][k] : i === 14 ? 7 : (i + k * 2) % 6, c, dim: 0.97, calm: h01(i * 3 + k) < 0.4 }); }
  const heroStand = 12.4; AN.stool.forEach((s, i) => { if (Math.abs(s.p[0] - heroStand) < 2.4) return; const c = [[-38, 0], [-32.5, 1], [-27, 3], [-21.5, 4], [-16, 5], [-10.5, 6], [18.5, 10], [24, 8], [30, 11], [36, 12]].reduce((a, b) => (Math.abs(b[0] - s.p[0]) < Math.abs(a[0] - s.p[0]) ? b : a))[1]; crew.push({ x: s.p[0], y: 0.13, z: s.p[2], h: 1.6, k: [0, 1, 4][i % 3], c: TEAM[c], calm: true }); });
  for (const [x, z] of [[-22.6, -12.9], [-21.3, -13.1], [25.4, -12.9], [26.7, -13.1]]) crew.push({ x, y: 0.5, z, h: 1.72, k: 6, c: '#ff7a1c' });
  const CREWS = cards(crew, CREW); const guests = []; for (let i = 0; i < 46; i++) { const x = -44 + i * 1.95 + (h01(i) - 0.5); guests.push({ x, y: 4.41, z: 11.4 + h01(i * 3) * 1.3, h: 1.7, k: i % 3 === 0 ? [8, 9][i % 2] : (i * 7) % NC, c: FCOL[(i * 5) % 12], dim: 0.96 }); } const GUESTS = cards(guests, FAN);
  // umbrellas: ribbed domes with two-colour panels, they ride on their owners
  let UMBM; { const S = 10, rings = [[0.0, 0.34], [0.3, 0.3], [0.52, 0.17], [0.62, 0.0]], n = UMB.length, vp = S * 3 * 4, P0 = [], C = [], I = [], c1 = new T.Color(), c2 = new T.Color(); let b = 0;
    UMB.forEach((u) => { c1.set(u.c); c2.set(u.c2); for (let s = 0; s < S; s++) { const c = s % 2 ? c1 : c2, a0 = s / S * TAU, a1 = (s + 1) / S * TAU; for (let q = 0; q < 3; q++) { const [ra, ya] = rings[q], [rb, yb] = rings[q + 1]; for (const [rr, yy, an] of [[ra, ya, a0], [ra, ya, a1], [rb, yb, a1], [rb, yb, a0]]) { P0.push(u.x + Math.cos(an) * rr * u.s, u.y + yy * u.s, u.z + Math.sin(an) * rr * u.s); C.push(c.r, c.g, c.b); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); b += 4; } } });
    const g = new T.BufferGeometry(); const pa = new T.Float32BufferAttribute(P0, 3).setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const base = Float32Array.from(P0);
    UMBM = new T.Mesh(g, std({ vertexColors: true, side: T.DoubleSide, roughness: 0.5 })); UMBM.frustumCulled = false; soft(cls(UMBM, 'silhouette')); root.add(UMBM); MHIDE.push(UMBM); UMBM.userData.tick = () => { for (let i = 0; i < n; i++) { const [dx, dy] = FANS.userData.off[UMB[i].i]; for (let k = 0; k < vp; k++) { const o = (i * vp + k) * 3; pa.array[o] = base[o] + dx; pa.array[o + 1] = base[o + 1] + dy; } } pa.needsUpdate = true; }; }

  // ================================================================ FLAGS (roof, stand, marquees; marshals)
  const flagMesh = (list, tex) => { const g = new T.PlaneGeometry(1, 1, 12, 4); g.translate(0.5, -0.5, 0); const m = new T.InstancedMesh(g, std({ map: tex, side: T.DoubleSide, roughness: 0.8 }), list.length), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
    m.material.onBeforeCompile = (s) => { s.uniforms.uT = U.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { float fp = instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2]; transformed.z += (sin(position.x * 7.0 - uT * 6.5 + fp) * 0.13 + sin(position.x * 12.0 - uT * 9.0 + position.y * 2.0 + fp) * 0.05) * position.x; transformed.y -= position.x * position.x * 0.12; }'); }; m.material.customProgramCacheKey = () => 'pitFlag';
    list.forEach((f, i) => { q.setFromAxisAngle(_n, f.ry ?? 0.35); M.compose(V(...f.p), q, V(f.w, f.h, 1)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(f.c)); }); m.frustumCulled = false; soft(cls(m, 'hidden')); root.add(m); return m; };
  const flagT = canv(256, 160, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(20,20,50,.16)'; x.fillRect(0, h * 0.7, w, h * 0.3); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, h * 0.36, w, h * 0.28); x.strokeStyle = INK; x.lineWidth = 9; x.strokeRect(2, 2, w - 4, h - 4); });
  flagMesh(AN.flag.map((f, i) => ({ ...f, c: FCOL[(i * 5) % 12] })), flagT);
  const mfT = canv(256, 200, () => {}); const MF = flagMesh([[-20.6, 2.5, -12.4], [27.4, 2.5, -12.4]].map(p => ({ p, w: 1.15, h: 0.85, ry: 0.2, c: '#ffffff' })), mfT); let mfC = null;
  const marshalFlag = (c) => { if (mfC === c) return; mfC = c; MF.visible = !!c; if (!c) return; const x = mfT.image.getContext('2d'), w = 256, h = 200; if (c === 'chequered') { for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i + j) % 2 ? '#fbfbf8' : '#17171d'; x.fillRect(i * 32, j * 34, 32, 34); } } else { x.fillStyle = { yellow: '#ffd01f', blue: '#1f5bd0', red: '#dc1f26' }[c] || c; x.fillRect(0, 0, w, h); } x.strokeStyle = INK; x.lineWidth = 9; x.strokeRect(2, 2, w - 4, h - 4); mfT.needsUpdate = true; }; marshalFlag('yellow');

  // ================================================================ OVERCAST SKY: a painted deck of fluffy rain cloud (follows the camera; the page's fair-weather clouds are off)
  const SKYD = (() => { const W = 4096, H = 1300, r = K.rng(77), tex = canv(W, H, (x) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5d8fd6'); g.addColorStop(0.55, '#8db9ea'); g.addColorStop(1, '#d6e6f6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      // kit.js cloud shapes (light in R, rim in G, cover in A), tinted for rain and laid in overlapping rows from overhead down to the horizon
      const tint = (sd, k) => { const c = K.cloudCanvas(sd), d = document.createElement('canvas'), w = d.width = c.width, hh = d.height = c.height, y = d.getContext('2d'); y.drawImage(c, 0, 0); const id = y.getImageData(0, 0, w, hh), q = id.data, L = [250, 252, 255], M = [172, 199, 234], N = [92, 133, 196], F = [178, 206, 238];
        for (let i = 0; i < q.length; i += 4) { if (!q[i + 3]) continue; const l = q[i] / 255, e = q[i + 1] / 255; for (let z = 0; z < 3; z++) { let v = l > 0.5 ? M[z] + (L[z] - M[z]) * (l - 0.5) * 2 : N[z] + (M[z] - N[z]) * l * 2; v += (255 - v) * e * 0.35; q[i + z] = v + (F[z] - v) * k; } } y.putImageData(id, 0, 0); return d; };
      const rows = 8; for (let j = 0; j < rows; j++) { const k = j / (rows - 1), v = 150 + 1000 * Math.pow(k, 0.78), wd = 1500 * Math.pow(1 - k, 1.2) + 330, n = Math.round(W / (wd * 0.60)), C = [0, 1, 2, 3].map(i => tint(200 + j * 7 + i * 13, k * k * 0.62)); for (let i = 0; i < n; i++) { const u = (i + 0.5 * (j % 2) + (r() - 0.5) * 0.4) / n * W, ww = wd * (0.85 + r() * 0.4), im = C[Math.floor(r() * 4)], hh = ww * im.height / im.width * (0.95 + 0.2 * r()), y = v + (r() - 0.5) * hh * 0.18, fl = r() < 0.5 ? -1 : 1;
          for (const o of [0, W, -W]) { if (u + o < -ww || u + o > W + ww) continue; x.save(); x.translate(u + o, y); x.scale(fl, 1); x.drawImage(im, -ww / 2, -hh / 2, ww, hh); x.restore(); } } }
      const h = x.createLinearGradient(0, H * 0.72, 0, H); h.addColorStop(0, 'rgba(196,217,241,0)'); h.addColorStop(1, 'rgba(196,217,241,.9)'); x.fillStyle = h; x.fillRect(0, H * 0.72, W, H * 0.28); const z = x.createLinearGradient(0, 0, 0, 420); z.addColorStop(0, 'rgba(150,184,228,1)'); z.addColorStop(0.35, 'rgba(150,184,228,1)'); z.addColorStop(1, 'rgba(150,184,228,0)'); x.fillStyle = z; x.fillRect(0, 0, W, 420); }); tex.wrapS = T.RepeatWrapping;
    const g = new T.SphereGeometry(1400, 64, 32), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const e = Math.asin(clamp(p.getY(i) / 1400, -1, 1)) / (Math.PI / 2); uv.setXY(i, uv.getX(i) * 2, clamp(e / 0.80 + 0.0, 0.002, 0.999)); }
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false, depthTest: false })); m.renderOrder = -9.5; m.frustumCulled = false; m.userData.noDepth = true; soft(cls(m, 'hidden')); root.add(m); skip.push(m); return m; })();

  // ================================================================ TREES (painted cards that turn to the camera), BANKS
  let TREES; { const TC = 4, cw = 640, ch = 720, tex = canv(cw * TC, ch, (x) => { for (let v = 0; v < TC; v++) { const r = K.rng(v * 17 + 5); x.save(); x.translate(v * cw, 0); x.beginPath(); x.rect(0, 0, cw, ch); x.clip();
        x.fillStyle = INK; x.beginPath(); x.moveTo(282, 440); x.lineTo(262, 720); x.lineTo(378, 720); x.lineTo(358, 440); x.fill(); x.fillStyle = '#7a5438'; x.beginPath(); x.moveTo(292, 440); x.lineTo(275, 720); x.lineTo(365, 720); x.lineTo(348, 440); x.fill(); x.fillStyle = 'rgba(40,20,30,.3)'; x.fillRect(330, 440, 34, 280);
        const B = []; const n = 13; for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.3, R = i % 3 === 0 ? 90 : 165; B.push([320 + Math.cos(a) * R * (1.05 + v % 2 * 0.12), 305 + Math.sin(a) * R * 0.86, 92 + r() * 38]); } B.push([320, 290, 150]);
        x.fillStyle = INK; for (const [a, b, c] of B) { x.beginPath(); x.arc(a, b, c + 9, 0, TAU); x.fill(); } B.sort((p, q) => q[1] - p[1]); const hue = [128, 104, 116, 96][v];
        x.save(); x.beginPath(); for (const [a, b, c] of B) { x.moveTo(a + c, b); x.arc(a, b, c, 0, TAU); } x.clip(); x.fillStyle = `hsl(${hue + 14},46%,27%)`; x.fillRect(0, 0, cw, ch);
        for (const [a, b, c] of B) { const g = x.createRadialGradient(a - c * 0.3, b - c * 0.5, c * 0.1, a, b, c); const l = 46 - (b - 150) * 0.045; g.addColorStop(0, `hsl(${hue - 14},58%,${l + 14}%)`); g.addColorStop(0.55, `hsl(${hue},52%,${l}%)`); g.addColorStop(1, `hsla(${hue + 14},48%,${l - 14}%,.0)`); x.fillStyle = g; x.beginPath(); x.arc(a, b, c, 0, TAU); x.fill();
          for (let i = 0; i < 46; i++) { const an = r() * TAU, q = Math.sqrt(r()) * c * 0.95, u = a + Math.cos(an) * q, w = b + Math.sin(an) * q, lt = -Math.sin(an) * q / c; x.fillStyle = `hsla(${hue - 10 * lt},56%,${l + lt * 20 + r() * 8 - 2}%,.85)`; x.beginPath(); x.ellipse(u, w, 11 + r() * 9, 6 + r() * 5, r() * 3, 0, TAU); x.fill(); } }
        x.restore(); x.restore(); } });
    const pos = [], q = K.rng(31), add = (x, z, h) => { if (Math.abs(z + 3 - bend(x)) < 13) return; pos.push([x, z, h * (0.85 + q() * 0.35), Math.floor(q() * TC), 0.90 + q() * 0.14]); };
    for (let x = -124; x <= 124; x += 6.2) { add(x + q() * 3, -40 - q() * 4, 12); add(x + 3 + q() * 3, -50 - q() * 8, 16); add(x + q() * 3, 50 + q() * 6, 12); add(x + 3 + q() * 3, 60 + q() * 8, 16); if (Math.abs(x) > 104) { add(x, -30 + q() * 5, 8); add(x + 2, 34 + q() * 6, 8.5); } }
    for (const s of [-1, 1]) for (let z = -120; z <= 120; z += 6.4) { add(s * (150 + q() * 14), z + q() * 3, 12); add(s * (178 + q() * 16), z + 3, 17); add(s * (210 + q() * 10), z, 23); }
    for (let x = -210; x < 210; x += 9) { add(x, -88 - q() * 14, 21); add(x + 4, 92 + q() * 14, 21); }
    const n = pos.length, P = new Float32Array(n * 12), UV = new Float32Array(n * 8), C = new Float32Array(n * 12), I = []; pos.forEach(([, , , v, l], i) => { const f = i % 2; [[f, 0], [1 - f, 0], [1 - f, 1], [f, 1]].forEach(([a, b], k) => { UV.set([(v + 0.003 + a * 0.994) / TC, 0.002 + b * 0.996], i * 8 + k * 2); C.set([l, l, l], i * 12 + k * 3); }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new T.BufferGeometry(), pa = new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage); g.setAttribute('position', pa); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(I);
    TREES = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, vertexColors: true, side: T.DoubleSide })); TREES.frustumCulled = false; soft(cls(TREES, 'occluder')); root.add(TREES); skip.push(TREES);
    TREES.userData.tick = (t, c) => { for (let i = 0; i < n; i++) { const [x, z, h] = pos[i], dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz) || 1, sx = dz / d, sz = -dx / d, w = h * cw / ch, sw = Math.sin(t * 0.9 + x * 0.7) * 0.012 * h; for (let k = 0; k < 4; k++) { const a = k === 1 || k === 2 ? 0.5 : -0.5, b = k > 1 ? 1 : 0, o = i * 12 + k * 3; P[o] = x + sx * (a * w + sw * b); P[o + 1] = b * h - 0.05; P[o + 2] = z + sz * (a * w + sw * b); } } pa.needsUpdate = true; };
    const hill = (z, h, c, sd, amp, x0 = -260, x1 = 260) => { const n = 60, P = [], I = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = h + Math.sin(i * 0.37 + sd) * amp + Math.sin(i * 0.9 + sd * 2) * amp * 0.4; P.push(x, -1, z, x, y, z + Math.sign(z) * 26, x, y * 0.6, z + Math.sign(z) * 60); if (i < n) { const a = i * 3; for (const [e, f] of [[0, 1], [1, 2]]) { const t = [a + e, a + 3 + e, a + 3 + f, a + e, a + 3 + f, a + f]; I.push(...(z > 0 ? t : t.reverse())); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, std({ color: c, roughness: 1, side: T.DoubleSide })); soft(cls(m, 'silhouette')); root.add(m); };
    hill(-66, 9, '#5da548', 1, 3); hill(70, 10, '#5da548', 4, 3); hill(-120, 22, '#7cb868', 2, 6, -400, 400); hill(125, 24, '#7cb868', 7, 6, -400, 400); }

  // ================================================================ RAIN: streaks, splashes, roof drips. Pure functions of uT; drops live in world space and wrap round the camera.
  const RAING = new T.Group(); root.add(RAING); MHIDE.push(RAING);
  { const quad = (n) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4), q = K.rng(n); for (let i = 0; i < n * 4; i++) a[i] = q(); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n; g.boundingSphere = new T.Sphere(V(0, 0, 0), 1e6); return g; };
    const HEAD = '#include <common>\n#include <logdepthbuf_pars_vertex>\nattribute vec4 aS; uniform float uT, uPx, uAmt; uniform vec3 uCam, uFwd; varying vec2 vU; varying float vA; varying vec2 vS;\n';
    const mat = (vs, fs, un = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...un }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: HEAD + vs, fragmentShader: '#include <common>\n#include <logdepthbuf_pars_fragment>\nvarying vec2 vU; varying float vA; varying vec2 vS;\n' + fs });
    const add = (n, m, ro) => { const o = new T.Mesh(quad(n), m); o.frustumCulled = false; o.renderOrder = ro; soft(cls(o, 'hidden')); o.userData.noDepth = true; RAING.add(o); return o; };
    const streak = (box, spd, len, px, alpha, near0, near1) => mat(`void main(){ vec3 B = vec3(${box.map(v => v.toFixed(1)).join(',')}); vec3 vel = vec3(-0.9, -${spd.toFixed(1)}, 0.55); vec3 ctr = uCam + uFwd * B.x * 0.42; ctr.y = max(ctr.y, B.y * 0.32);
        vec3 w = aS.xyz * B * 7.0 + vel * uT * (0.9 + 0.2 * aS.w); vec3 lo = ctr - B * 0.5; vec3 p = lo + mod(w - lo, B); vec3 dir = normalize(vel); vec3 tail = p - dir * ${len.toFixed(2)} * (0.7 + 0.6 * aS.w);
        vec3 q = mix(p, tail, position.y); vec3 vd = uCam - q; float d = length(vd); vec3 sd = normalize(cross(dir, vd)); q += sd * position.x * max(0.0035, uPx * d * ${px.toFixed(2)});
        float dry = step(10.9, p.z) * step(p.y, 7.4) * step(abs(p.x), 46.0) + step(p.z, -15.9) * step(p.y, 12.6) * step(abs(p.x), 60.0);
        vec3 e = abs(p - ctr) / (B * 0.5); float edge = 1.0 - smoothstep(0.82, 1.0, max(e.x, max(e.y, e.z)));
        vA = ${alpha.toFixed(3)} * (0.55 + 0.45 * aS.w) * smoothstep(${near0.toFixed(1)}, ${near1.toFixed(1)}, d) * (1.0 - min(dry, 1.0)) * step(0.02, p.y) * edge * step(aS.y, uAmt); vU = vec2(position.x + 0.5, position.y); vS = vec2(0.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        #include <logdepthbuf_vertex>
      }`, `void main(){
        #include <logdepthbuf_fragment>
        float x = abs(vU.x - 0.5) * 2.0; float a = vA * (1.0 - x * x) * smoothstep(0.0, 0.08, vU.y) * (1.0 - vU.y * 0.75); gl_FragColor = vec4(0.93, 0.97, 1.05, a); }`);
    add(2600, streak([26, 13, 26], 10.5, 0.50, 2.7, 0.78, 2.2, 4.0), 20); add(3400, streak([80, 26, 80], 11, 1.1, 2.3, 0.52, 9, 15), 19);
    // splash crowns: a new hashed spot every cycle
    add(2600, mat(`float hs(float n){ return fract(sin(n) * 43758.5453); } void main(){ float k = uT * 2.6 * (0.8 + 0.4 * aS.w) + aS.z * 31.0, n = floor(k), a = (k - n) / 0.62; vec2 B = vec2(26.0, 26.0); vec2 c = uCam.xz + normalize(uFwd.xz + 1e-4) * 11.0;
        vec2 h = vec2(hs(aS.x * 91.7 + n * 12.9898), hs(aS.y * 47.3 + n * 78.233)) * B * 9.0; vec2 lo = c - B * 0.5; vec2 p = lo + mod(h - lo, B); float d = length(uCam - vec3(p.x, 0.0, p.y)); float s = (0.026 + 0.034 * aS.w * aS.w) * (0.5 + 0.7 * a);
        vec3 rt = normalize(vec3(uCam.z - p.y, 0.0, p.x - uCam.x)); vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), cross(normalize(uCam - vec3(p.x, 0.0, p.y)), rt), 0.35)); up.y = abs(up.y); vec3 q = vec3(p.x, 0.006, p.y) + rt * position.x * s * 2.4 + up * position.y * s * 1.7;
        float dry = step(10.85, p.y) + step(p.y, -9.0) + step(3.3, p.y) * step(p.y, 4.6); vA = (1.0 - step(1.0, a)) * (1.0 - a * a) * 0.8 * (1.0 - min(dry, 1.0)) * smoothstep(1.2, 2.4, d) * (1.0 - smoothstep(12.0, 20.0, d)) * step(aS.y, uAmt); vU = vec2(position.x + 0.5, position.y); vS = vec2(a, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        #include <logdepthbuf_vertex>
      }`, `void main(){
        #include <logdepthbuf_fragment>
        float x = (vU.x - 0.5) * 2.0, y = vU.y; float a = 0.0; for (int i = 0; i < 3; i++) { float o = (float(i) - 1.0) * 0.62; float t = vS.x; vec2 c = vec2(o * (0.5 + 0.9 * t), (0.25 + 1.5 * t - 1.75 * t * t) * (1.0 - 0.35 * abs(o))); vec2 e = (vec2(x, y) - c) / vec2(0.11, 0.15); a += exp(-dot(e, e) * 1.6); float st = clamp(y / max(c.y, 0.05), 0.0, 1.0); a += 0.5 * exp(-pow((x - c.x * st) / 0.05, 2.0)) * step(y, c.y) * (1.0 - t); } a += 0.55 * exp(-pow(y / 0.07, 2.0)) * (1.0 - x * x);
        gl_FragColor = vec4(0.95, 0.98, 1.05, clamp(a, 0.0, 1.0) * vA); }`), 18);
    // drips along the balcony edge
    add(420, mat(`void main(){ float x = -45.0 + 90.0 * aS.x; float k = uT * (0.75 + 0.3 * aS.w) + aS.z * 9.0, a = fract(k) * 1.33; float y = 4.42 - 4.9 * a * a; float l = 0.05 + 0.5 * a * 0.32; vec3 b = vec3(x, y, 10.885); float d = length(uCam - b); vec3 rt = normalize(vec3(uCam.z - b.z, 0.0, b.x - uCam.x)); vec3 q = b + vec3(0.0, position.y * l, 0.0) + rt * position.x * max(0.008, uPx * d * 1.8); vA = 0.75 * step(0.0, y) * smoothstep(1.6, 2.6, d) * (1.0 - smoothstep(26.0, 40.0, d)) * step(aS.y, uAmt); vU = vec2(position.x + 0.5, position.y); vS = vec2(0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0);
        #include <logdepthbuf_vertex>
      }`, `void main(){
        #include <logdepthbuf_fragment>
        float x = abs(vU.x - 0.5) * 2.0; gl_FragColor = vec4(0.95, 0.98, 1.05, vA * (1.0 - x * x) * smoothstep(0.0, 0.15, vU.y) * (1.0 - vU.y * 0.6)); }`), 17);
    RAING.userData.level = (k) => { U.uAmt.value = clamp(k); }; }

  // ================================================================ MARKS, API
  const EX = { crew: true, guests: true }; let LVL = 0.35, gOn = true;
  const marks = {
    lineTrack: V(0, 0, -3), linePit: V(0, 0, 8), lineWall: V(0, 1.115, 3.6), lineFar: V(0, 0, -9), lineGarage: V(0, 0, 11.98),
    trackL: V(0, 0, -6), trackR: V(0, 0, 0), grid: [0, 1, 2, 3, 4, 5].map(i => V(-5.7 - 8 * i - 2.2, 0, i % 2 ? 0 : -6)), trackFar: V(80, 0, -3), trackBack: V(-85, 0, -3),
    pitIn: V(-60, 0, 3.2), pitStart: V(-41, 0, 6.2), pitOut: V(60, 0, 6.2), fastLane: V(0, 0, 6.2), boxLane: V(0, 0, 9.6),
    heroBox: V(12, 0, 9.6), heroGarage: V(12, 0.03, 14.6), heroDoor: V(12, 0.03, 12.3), heroCrew: [V(9.7, 0, 8.0), V(10.9, 0, 7.9), V(13.2, 0, 7.9), V(14.4, 0, 8.0), V(9.6, 0, 11.2), V(10.8, 0, 11.35), V(13.3, 0, 11.35), V(14.5, 0, 11.2)],
    heroInside: [V(10.4, 0.03, 13.4), V(13.4, 0.03, 13.6), V(11.2, 0.03, 16.4), V(12.8, 0.03, 16.4)], silverGarage: V(6, 0.03, 14.6), silverBox: V(6, 0, 9.6), raceControl: V(0, 0.03, 13.4),
    wallStand: V(heroStand, 0.13, 4.22), stools: AN.stool.filter(s => Math.abs(s.p[0] - heroStand) < 2.4).map(s => V(...s.p)), wallCrew: [V(3.0, 0.13, 4.25), V(4.4, 0.13, 4.25), V(8.4, 0.13, 4.25), V(-2.2, 0.13, 4.25)], wallTop: V(4, 1.1, 3.6), laneL: V(-6, 0, 8), laneR: V(6, 0, 8),
    marshals: [V(-22, 0.5, -13), V(26, 0.5, -13)], balcony: V(12, 4.41, 11.6), gantryClock: V(0.9, 6, -7.7), pitClock: V(1.35, 5.7, 5.05), garages: [...Array(15)].map((_, i) => V(-42 + 6 * i, 0.03, 14.6)), standFront: V(0, 1.6, -16), crowdFence: V(0, 0, -11.6),
  };
  root.userData = { kind: 'pits1998', baked: true, noClouds: true, skipTone: skip, fog: RAIN.env.fog, marks, rain: RAING, BK, cam: X.cam || null,
    cams: { lane: { p: V(-9, 1.0, 8.2), l: V(3, 1.5, 7.6) }, high: { p: V(-13, 15, -13), l: V(2.5, 0, 3.4) }, top: { p: V(0, 25, 3.2), l: V(0, 0, 2.6) } },
    crowd: (l) => { LVL = l; }, gantry: (on) => { gOn = on; GAN.forEach(o => (o.visible = on)); }, setClock, setLights, marshalFlag, extras: (o) => { Object.assign(EX, o); CREWS.visible = EX.crew; GUESTS.visible = EX.guests; }, mirror: (on) => { mirOn = on; GU.uMir.value = on ? 1 : 0; },
    update(t, s = {}) { const cam = root.userData.cam; U.uT.value = t; dirty = true; if (cam) { cam.updateMatrixWorld(); root.worldToLocal(U.uCam.value.setFromMatrixPosition(cam.matrixWorld)); cam.getWorldDirection(U.uFwd.value); U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / 1920; }
      const l = s && s.crowd != null ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : LVL, C = U.uCam.value; FANS.userData.tick(t, C, l); CREWS.userData.tick(t, C, l * 0.35); GUESTS.userData.tick(t, C, l * 0.7); UMBM.userData.tick(); TREES.userData.tick(t, C); SKYD.position.copy(C); } };
  return root;
}
