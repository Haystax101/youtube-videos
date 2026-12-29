// Sunny Caribbean football ground (own-goal Short). Baked parts: barbados1994.py -> sets/barbados1994. Live parts here: grass + white lines, both goals,
// nets that bulge, rolling scoreboard digits, clock, waving flags. Everything is a pure function of what you pass in, so frames may render in any order.
//   const G = await makeGround(THREE, loadBakedSet); X.addSet('ground', G);
//   G.userData: baked, sunDir, light, fog, marks, nets.{home,away}.bulge(point, amount, {r, ripple}), score(h, a), clock(text), crowdBob(t, amount), flags(t), aimSun(x), nearSide(cam), update
// Axes: three (y up). BARBADOS (home, blue net) goal line x -30, GRENADA (away, red net) goal line x +30, pitch z -18..18, stand at z -21..-30, cameras on +z.
import { LIGHT_UMP } from '../ricks-look/ballpark1938.js';
const PX = 30, PZ = 18, GW = 3.5, GH = 2.6, PR = 0.07, D1 = 0.95, D2 = 2.05;
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// same light response as bakedset.js, but from a live lambert term: sits next to the baked parts without a seam, takes the page's live shadows
function liveMat(T, U, o = {}, frag = '', pars = '', vert = '') {
  const m = new T.MeshStandardMaterial({ color: o.color ?? '#ffffff', map: o.map ?? null, side: o.side ?? T.FrontSide, roughness: 1, metalness: 0 }); m.envMapIntensity = 0; m.name = 'liveground';
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, o.uniforms || {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vWN = normalize(mat3(modelMatrix) * objectNormal);' + vert);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit; uniform vec3 uTint; uniform vec3 uShade; uniform vec3 uSunD; varying vec3 vP; varying vec3 vWN;' + pars)
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <map_fragment>', '#include <map_fragment>\n' + frag)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 n_ = normalize(vWN); ${o.side === T.DoubleSide ? 'if (!gl_FrontFacing) n_ = -n_;' : ''} float d_ = ${o.flat ? '1.0' : 'smoothstep(-0.25, 0.55, dot(n_, normalize(uSunD)))'}; vec3 l_ = mix(vec3(0.56, 0.6, 0.74), vec3(1.0, 0.985, 0.95), d_);
          reflectedLight.directDiffuse = diffuseColor.rgb * l_ * uTint * uLit * mix(uShade, vec3(1.0), getShadowMask()); reflectedLight.indirectDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); }`); };
  m.customProgramCacheKey = () => 'liveground' + (o.key ?? '') + (o.flat ? 'f' : '') + (o.side ?? 0); return m; }
function tex(T, c, rep = true) { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; }
// painted grass: thousands of short blades, dark roots first, lit tips last; R = value, G = hue shift. Tiles.
function grassTex(T) { const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rng(5); x.fillStyle = 'rgb(96,128,0)'; x.fillRect(0, 0, N, N); x.lineCap = 'round';
  for (let i = 0; i < 15000; i++) { const k = i / 15000, l = 16 + 26 * r(), a = -Math.PI / 2 + (r() - 0.5) * 1.5, px = r() * N, py = r() * N, v = 74 + 92 * k + (r() - 0.5) * 46, h = 128 + (r() - 0.5) * 110, w = 2.4 + 3 * r(), dx = Math.cos(a) * l, dy = Math.sin(a) * l, b = (r() - 0.5) * 14;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const X = px + ox, Y = py + oy; if (X < -50 || X > N + 50 || Y < -50 || Y > N + 50) continue; x.fillStyle = `rgb(${v | 0},${h | 0},0)`; x.beginPath(); x.moveTo(X - w / 2, Y); x.quadraticCurveTo(X + b - w / 3, Y + dy / 2, X + dx, Y + dy); x.quadraticCurveTo(X + b + w / 2, Y + dy / 2, X + w / 2, Y); x.fill(); } }
  return tex(T, c); }
function cloudTex(T) { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rng(9); x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 260; i++) { const R = 12 + 40 * r(), px = r() * N, py = r() * N, v = r() < 0.5 ? 90 : 170; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, R); g.addColorStop(0, `rgba(${v},${v},${v},.22)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.fillRect(px + ox - R, py + oy - R, 2 * R, 2 * R); } }
  return tex(T, c); }
const GPARS = `
uniform sampler2D tBl, tCl; uniform float uWorn;
float sat_(float a) { return clamp(a, 0.0, 1.0); }
float band_(float d, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }
float rect_(vec2 p, vec2 h) { vec2 q = abs(p) - h; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }`;
const GFRAG = `{
  vec2 p = vP.xz; vec2 fw = fwidth(p); float aa = max(max(fw.x, fw.y), 0.006);
  vec4 b1 = texture2D(tBl, p * 0.62), b2 = texture2D(tBl, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.27 + 0.37); float cl = texture2D(tCl, p * 0.045).r, cl2 = texture2D(tCl, p * 0.19 + 0.3).r;
  float near = 1.0 - smoothstep(0.004, 0.05, aa); float v = mix(0.5, b1.r * 0.9 + b2.r * 0.35 - 0.06, 0.35 + 0.65 * near); float hue = mix(0.5, b1.g, near);
  float s = sin((p.x + 30.0) * 3.14159265 / 3.0); float mow = smoothstep(-0.10, 0.10, s + (b2.r - 0.5) * 0.35);        // 3 m mown bands
  float inside = step(max(abs(p.x) - 31.5, abs(p.y) - 19.5), 0.0); mow = mix(0.5, mow, inside);
  vec3 g0 = mix(vec3(0.030, 0.235, 0.040), vec3(0.065, 0.360, 0.040), mow), g1 = mix(vec3(0.115, 0.500, 0.055), vec3(0.215, 0.640, 0.065), mow);
  vec3 col = mix(g0, g1, sat_((v - 0.27) * 2.1)); col = mix(col, col * vec3(1.5, 1.08, 0.7), (hue - 0.5) * 0.7); col *= 0.80 + 0.42 * cl; col = mix(col, col * vec3(1.35, 1.05, 0.8), sat_((cl2 - 0.5) * 2.2) * 0.35);
  // worn goalmouths and centre spot
  float w = 0.0; vec2 q = vec2(abs(p.x) - 28.9, p.y); w = max(w, 1.0 - smoothstep(0.35, 1.0, length(q / vec2(1.5, 3.1)) + (cl2 - 0.5) * 1.2)); w = max(w, 0.7 - smoothstep(0.2, 1.0, length(p) / 1.0 + (cl2 - 0.5))); col = mix(col, vec3(0.42, 0.40, 0.13) * (0.62 + 0.75 * v), sat_(w) * uWorn);
  // chalk lines, a little broken by the blades
  float ax = abs(p.x), L = 0.0, W = 0.065;
  L = max(L, band_(rect_(p, vec2(30.0, 18.0)), W, aa)); float in_ = step(ax, 30.0) * step(abs(p.y), 18.0);
  L = max(L, band_(p.x, W, aa) * in_); L = max(L, band_(length(p) - 5.0, W, aa)); L = max(L, 1.0 - smoothstep(0.16 - aa, 0.16 + aa, length(p)));
  L = max(L, band_(rect_(vec2(ax - 30.0, p.y), vec2(8.5, 9.0)), W, aa) * in_); L = max(L, band_(rect_(vec2(ax - 30.0, p.y), vec2(3.2, 5.2)), W, aa) * in_);
  float pd = length(vec2(ax - 24.2, p.y)); L = max(L, 1.0 - smoothstep(0.14 - aa, 0.14 + aa, pd)); L = max(L, band_(pd - 4.4, W, aa) * step(ax, 21.5)); L = max(L, band_(length(vec2(ax - 30.0, abs(p.y) - 18.0)) - 1.0, W, aa) * in_);
  L *= mix(1.0, sat_(0.45 + (v - 0.26) * 3.2), near); col = mix(col, vec3(0.93, 0.95, 0.90) * mix(1.0, 0.80 + 0.36 * v, near), sat_(L) * 0.96);
  // contact shade at the boards, dugouts, posts and behind the goals
  float ao = 1.0; ao *= 0.55 + 0.45 * smoothstep(0.0, 0.8, p.y + 20.75); ao *= 0.6 + 0.4 * smoothstep(0.0, 0.7, 33.3 - ax); ao *= 0.5 + 0.5 * smoothstep(0.0, 0.5, rect_(vec2(ax - 6.0, p.y + 19.5), vec2(1.9, 0.68)));
  ao *= 0.62 + 0.38 * smoothstep(0.05, 0.34, length(vec2(ax - 30.0, abs(p.y) - 3.5))); col *= ao; diffuseColor.rgb = col; }`;
export async function makeGround(T, loadBakedSet, o = {}) {
  const dir = o.dir ?? './sets/barbados1994/', G = await loadBakedSet(T, dir), UD = G.userData; G.name = 'barbados1994';
  const V = (x, y, z) => new T.Vector3(x, y, z), sunDir = V(-0.34, 0.72, 0.68).normalize(), sunAim = V(-0.34, 0.72, 0.68).normalize();
  const U = { uLit: UD.lit, uTint: UD.tint, uShade: UD.shade, uSunD: { value: sunAim } }; UD.shade.value.set(o.shade ?? '#6a7a96');
  const tag = (m, cls = 'world', shadow = true) => { m.userData.noCheck = true; m.userData.inkClass = cls; m.castShadow = shadow; m.receiveShadow = true; G.add(m); return m; };
  // ------------------------------------------------ grass
  const grass = new T.Mesh(new T.PlaneGeometry(74, 46, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0), liveMat(T, U, { flat: true, key: 'grass', uniforms: { tBl: { value: grassTex(T) }, tCl: { value: cloudTex(T) }, uWorn: { value: o.worn ?? 0.75 } } }, GFRAG, GPARS));
  { const p = grass.geometry.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getZ(i) < 0) p.setZ(i, -21.4); if (p.getZ(i) > 0) p.setZ(i, 21.75); p.setX(i, Math.sign(p.getX(i)) * 35.2); } } grass.position.y = 0.012; tag(grass, 'world', false); grass.userData.floor = true;
  // plain meadow over the near side's baked shadows, shown when that side is hidden for a camera standing behind it
  const meadow = new T.Mesh(new T.PlaneGeometry(130, 62).rotateX(-Math.PI / 2).translate(0, 0, 52.75), grass.material); meadow.position.y = -0.03; tag(meadow, 'world', false); meadow.visible = false;
  // tufts where the grass meets things (posts, nets, boards, dugouts) and thinly round both goals, so close-ups have real blades
  { const g = new T.BufferGeometry(), P = [], C = [], r = rng(3); for (let k = 0; k < 7; k++) { const a = k * 2.4, d = 0.012 + 0.02 * r(), h = 0.055 + 0.05 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d, tx = Math.cos(a) * 0.045, tz = Math.sin(a) * 0.045, w = 0.009; P.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, x + tx, h, z + tz); C.push(0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 1.15, 1.15, 1.0); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = liveMat(T, U, { flat: true, key: 'tuft', side: T.DoubleSide }); m.vertexColors = true; const S = [];
    const line = (x0, z0, x1, z1, n, j = 0.05) => { for (let i = 0; i < n; i++) { const t = r(); S.push([x0 + (x1 - x0) * t + (r() - 0.5) * j, z0 + (z1 - z0) * t + (r() - 0.5) * j, 0.8 + 0.7 * r()]); } };
    for (const q of [-1, 1]) { line(q * (PX + D2), -GW, q * (PX + D2), GW, 220, 0.1); for (const z of [-GW, GW]) { line(q * PX, z, q * (PX + D2), z, 80, 0.1); for (let i = 0; i < 26; i++) { const a = r() * 6.28; S.push([q * PX + Math.cos(a) * 0.1, z + Math.sin(a) * 0.1, 1.2]); } }
      line(q * 33.24, -11.2, q * 33.24, 11.2, 420, 0.12); line(q * 6 - 1.95, -18.8, q * 6 + 1.95, -18.8, 110, 0.1); for (let i = 0; i < 2600; i++) { const x = q * (PX + 3 - 10 * Math.pow(r(), 1.3)), z = (r() - 0.5) * 16; const L = Math.min(Math.abs(Math.abs(x) - 30), Math.abs(Math.abs(Math.abs(x) - 30) - 3.2), Math.abs(Math.abs(z) - 5.2)); if (L > 0.13) S.push([x, z, 0.42 + 0.35 * r()]); } }
    line(-28, -20.8, 28, -20.8, 700, 0.12); const I = new T.InstancedMesh(g, m, S.length), M = new T.Matrix4(), Q = new T.Quaternion(), Y = V(0, 1, 0), c = new T.Color(); S.forEach(([x, z, s], i) => { M.compose(V(x, 0.01, z), Q.setFromAxisAngle(Y, r() * 6.28), V(s, s, s)); I.setMatrixAt(i, M); const mow = Math.sin((x + 30) * Math.PI / 3) > 0 ? 1 : 0; c.setRGB(0.12 + 0.09 * mow, 0.47 + 0.12 * mow, 0.055).multiplyScalar(0.85 + 0.3 * r()); I.setColorAt(i, c); }); tag(I, 'hidden', false); I.userData.noDepth = true; I.frustumCulled = false; G.userData.tufts = I; }
  // ------------------------------------------------ goals and nets
  const tube = (pts, r, m, seg = 12) => { const g = new T.Group(); for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), q = tag(new T.Mesh(new T.CylinderGeometry(r, r, d.length(), seg), m)); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); if (i) { const s = tag(new T.Mesh(new T.SphereGeometry(r, seg, 8), m)); s.position.copy(a); } } return g; };
  const white = liveMat(T, U, { color: '#fffdf6' });
  const makeGoal = (sx, col, dark) => { const S = sx * PX, trim = liveMat(T, U, { color: col }), P = (d, y, z) => V(S + sx * d, y, z), cy = PR;
    tube([P(0, 0, -GW), P(0, GH, -GW), P(0, GH, GW), P(0, 0, GW)], PR, white, 20); for (const z of [-GW, GW]) { for (const [y, h] of [[0.42, 0.84], [GH - 0.28, 0.2]]) { const b = tag(new T.Mesh(new T.CylinderGeometry(PR + 0.014, PR + 0.014, h, 20), trim)); b.position.copy(P(0, y, z)); } tube([P(0, GH - 0.02, z), P(D1, GH - 0.1, z), P(D2, 0.04, z), P(0, 0.04, z)], 0.032, white, 10); }
    for (const z of [-2.45, 2.45]) { const b = tag(new T.Mesh(new T.CylinderGeometry(PR + 0.014, PR + 0.014, 0.2, 20), trim)); b.position.copy(P(0, GH, z)); b.rotation.x = Math.PI / 2; } tube([P(D2, 0.04, -GW), P(D2, 0.04, GW)], 0.032, white, 10); tube([P(D1, GH - 0.1, -GW), P(D1, GH - 0.1, GW)], 0.02, white, 8);
    // string net: every string is a thin 4-sided tube, nodes move on the CPU so depth, ink, DOF and shadows all follow the bulge
    const prof = (s) => { const l1 = D1, l2 = Math.hypot(D2 - D1, GH - 0.14), q = s * (l1 + l2); return q < l1 ? [q, GH - 0.02 - 0.08 * q / l1] : [D1 + (D2 - D1) * (q - l1) / l2, GH - 0.1 - (GH - 0.14) * (q - l1) / l2]; };
    const strings = [], NU = 35, NV = 19; const sag = (d, y, z) => { const k = Math.cos(z / GW * Math.PI / 2); return P(d - 0.07 * k * Math.sin(Math.PI * y / GH), y - (y > GH - 0.15 ? 0.06 * k : 0), z); };
    for (let i = 1; i < NU; i++) { const z = -GW + 2 * GW * i / NU, L = []; for (let j = 0; j <= NV * 2; j++) { const [d, y] = prof(j / (NV * 2)); L.push(sag(d, y, z)); } strings.push(L); }
    for (let j = 1; j < NV; j++) { const [d, y] = prof(j / NV), L = []; for (let i = 0; i <= NU * 1.5; i++) L.push(sag(d, y, -GW + 2 * GW * i / (NU * 1.5))); strings.push(L); }
    const topAt = (d) => (d <= D1 ? GH - 0.02 - 0.08 * d / D1 : GH - 0.1 - (GH - 0.14) * (d - D1) / (D2 - D1)), depAt = (y) => (y > GH - 0.1 ? D1 : D1 + (D2 - D1) * (GH - 0.1 - y) / (GH - 0.14));
    for (const z of [-GW, GW]) { for (let k = 1; k < 10; k++) { const d = D2 * k / 10, h = topAt(d), L = []; for (let j = 0; j <= 20; j++) L.push(P(d, 0.04 + (h - 0.04) * j / 20, z)); strings.push(L); } for (let k = 1; k < 13; k++) { const y = 0.04 + (GH - 0.06) * k / 13, L = []; for (let j = 0; j <= 14; j++) L.push(P(depAt(y) * j / 14, y, z)); strings.push(L); } }
    const n = strings.reduce((a, L) => a + L.length, 0), B0 = new Float32Array(n * 3), OF = new Float32Array(n * 12), pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), idx = [], R = o.string ?? 0.0125; let c0 = 0;
    for (const L of strings) { for (let i = 0; i < L.length; i++) { const p = L[i], t = L[Math.min(i + 1, L.length - 1)].clone().sub(L[Math.max(i - 1, 0)]).normalize(), a = Math.abs(t.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), u = t.clone().cross(a).normalize(), v = t.clone().cross(u); B0.set([p.x, p.y, p.z], c0 * 3);
      for (let k = 0; k < 4; k++) { const w = u.clone().multiplyScalar(Math.cos(k * Math.PI / 2)).addScaledVector(v, Math.sin(k * Math.PI / 2)); nor.set([w.x, w.y, w.z], (c0 * 4 + k) * 3); OF.set([w.x * R, w.y * R, w.z * R], (c0 * 4 + k) * 3); if (i) { const A = (c0 - 1) * 4, B = c0 * 4, k2 = (k + 1) % 4; idx.push(A + k, B + k, B + k2, A + k, B + k2, A + k2); } } c0++; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); let last = '';
    // point: where the ball touches (set coordinates); amount: metres the net is pushed back there; r: how wide the bulge is; ripple: extra shiver -1..1 (drive it with a decaying sine)
    const bulge = (point, amount = 0, q = {}) => { const r2 = (q.r ?? 0.95) ** 2, rp = q.ripple ?? 0, x = point ? point.x : S + sx * D1, y = point ? point.y : 1.3, z = point ? point.z : 0, key = [x, y, z, amount, r2, rp].join(); if (key === last) return; last = key;
      for (let i = 0; i < n; i++) { let X = B0[i * 3], Y = B0[i * 3 + 1], Z = B0[i * 3 + 2]; const dep = Math.abs(X - S), pin = Math.min(1, dep / 0.7) * Math.min(1, Y / 0.35 + 0.1), e2 = (Z - z) ** 2 + ((Y - y) * 0.95) ** 2, d = Math.sqrt(e2), side = Math.abs(Math.abs(Z) - GW) < 0.02 ? 0.25 : 1, f = Math.exp(-e2 / r2) * 0.72 + Math.exp(-e2 / (r2 * 0.16)) * 0.28, k = amount * f * pin * side + 0.10 * rp * pin * side * Math.cos(d * 4.2) * Math.exp(-d * 0.5);
        X += sx * k; Z += (z - Z) * 0.16 * Math.max(0, amount) * f * side; Y += (y - Y) * 0.16 * Math.max(0, amount) * f * side; for (let c = 0; c < 4; c++) { const j = (i * 4 + c) * 3; pos[j] = X + OF[j]; pos[j + 1] = Y + OF[j + 1]; pos[j + 2] = Z + OF[j + 2]; } }
      g.attributes.position.needsUpdate = true; };
    bulge(null, 0); g.computeBoundingSphere(); g.boundingSphere.radius += 1.5; const net = tag(new T.Mesh(g, liveMat(T, U, { color: col, side: T.DoubleSide, flat: true, key: 'net' })), 'occluder'); net.name = 'net_' + (sx < 0 ? 'home' : 'away');
    // the depth of the back net at height y: put the ball here so it touches the strings
    return { mesh: net, bulge, backX: (y = 1.2) => S + sx * depAt(y), dir: sx, line: S, color: col, dark }; };
  const nets = { home: makeGoal(-1, '#2f86ff', '#123a90'), away: makeGoal(1, '#ff3a30', '#8e1512') };
  // ------------------------------------------------ scoreboard: digits roll like a counter, so score(2.5, 0) is halfway from 2 to 3
  const strip = (() => { const c = document.createElement('canvas'); c.width = 336; c.height = 4096; const x = c.getContext('2d'); x.fillStyle = '#15151c'; x.fillRect(0, 0, 336, 4096); x.fillStyle = '#ffd23a'; x.font = '800 400px Poppins, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 10; i++) x.fillText(String(i), 168, 409.6 * (i + 0.56)); return c; });
  const boardMat = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return new T.MeshBasicMaterial({ map: t }); };
  await (document.fonts?.load?.('800 100px Poppins') ?? Promise.resolve()).catch?.(() => 0);
  const plate = (x, y, w, h, m) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, -22.6 + 0.145); tag(p, 'world', false); p.receiveShadow = false; return p; };
  const DH = plate(-4.1, 11.8, 2.26, 2.76, boardMat(strip())), DA = plate(4.1, 11.8, 2.26, 2.76, boardMat(strip())); for (const d of [DH, DA]) { d.material.map.repeat.set(1, 0.1); }
  const score = (h = 0, a = 0) => { DH.material.map.offset.y = 0.9 - h * 0.1; DA.material.map.offset.y = 0.9 - a * 0.1; }; score(0, 0);
  const CC = document.createElement('canvas'); CC.width = 700; CC.height = 325; const CLK = plate(0, 12.5, 2.8, 1.3, boardMat(CC)); let ck = null;
  const clock = (text = '0') => { text = String(text); if (text === ck) return; ck = text; const x = CC.getContext('2d'); x.fillStyle = '#15151c'; x.fillRect(0, 0, 700, 325); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 285; x.font = `800 ${s}px Poppins, Arial`; const w = x.measureText(text).width; if (w > 640) { s *= 640 / w; x.font = `800 ${s}px Poppins, Arial`; } x.fillText(text, 350, 178); CLK.material.map.needsUpdate = true; }; clock('0');
  // ------------------------------------------------ flags: plain team colours, wave on the CPU
  const FL = []; const flag = (x, y, z, w, h, cols, ry = 0, dirn = 1, ph = 0, horiz = true, sh = false) => { const nx = 14, ny = 6, g = new T.PlaneGeometry(w, h, nx, ny).translate(w / 2, -h / 2, 0), c = document.createElement('canvas'); c.width = 96; c.height = 64; const q = c.getContext('2d'); cols.forEach((k, i) => { q.fillStyle = k; horiz ? q.fillRect(0, 64 * i / cols.length, 96, 64 / cols.length + 1) : q.fillRect(96 * i / cols.length, 0, 96 / cols.length + 1, 64); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const m = tag(new T.Mesh(g, liveMat(T, U, { map: t, side: T.DoubleSide, key: 'flag' })), 'world', sh); m.position.set(x, y, z); m.rotation.y = ry; m.scale.x = dirn; FL.push({ m, g, b: g.attributes.position.array.slice(), w, h, ph }); return m; };
  const BB = ['#1f56c8', '#ffc727', '#1f56c8'], GG = ['#e0322c', '#ffc727', '#1f9a56'];
  for (const [q, C, hz] of [[-1, BB, false], [1, GG, true]]) { flag(q * 7.6, 15.35, -22.6, 2.7, 1.7, C, 0, q < 0 ? -1 : 1, q, hz); for (let k = 0; k < 5; k++) flag(q * 40.05, 8.95, -11.2 + 5.6 * k, 1.5, 1.0, C, -Math.PI / 2, 1, k * 1.7, hz);
    for (const z of [-PZ, PZ]) { tube([V(q * PX, 0, z), V(q * PX, 1.55, z)], 0.022, white, 8); flag(q * PX, 1.53, z, 0.46, 0.32, [q < 0 ? '#ffc727' : '#ff9a2b'], 0, -q, z, true, true); } }
  const flags = (t = 0) => FL.forEach(({ m, g, b, w, h, ph }) => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const u = b[i] / w, a = 5.2 * u - t * 6.4 + ph + b[i + 1] / h * 0.6; p[i] = b[i] * (0.95 + 0.02 * Math.sin(a)); p[i + 1] = b[i + 1] - 0.10 * w * u * u + 0.035 * w * u * Math.sin(a * 0.9 + 1); p[i + 2] = 0.13 * w * u * Math.sin(a); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }); flags(0);
  // ------------------------------------------------ crowd: neighbours hop in turn. amount 0 = nearly still, 1 = wild
  const PH = { e: 0, f: 1.57, u: 0.6, v: 2.17, w: 1.1, x: 2.67 }, CR = Object.keys(PH).map(k => [G.getObjectByName('atlas_' + k), PH[k]]).filter(c => c[0]); CR.forEach(c => c.push(c[0].position.clone()));
  const crowdBob = (t = 0, amount = 0.4) => { const a = Math.max(0, amount), w = 5.2; CR.forEach(([c, ph, b]) => { c.position.set(b.x + (0.006 + 0.022 * a) * Math.sin(t * 2.6 + ph * 1.4), b.y + (0.012 + 0.10 * a) * Math.abs(Math.sin(t * w + ph)), b.z); }); flags(t); };
  // ------------------------------------------------ marks, sun, near side
  const near = G.getObjectByName('atlas_n'), nearGlow = null; const nearSide = (cam) => { const z = cam && cam.position ? G.worldToLocal(cam.position.clone()).z : 0; if (near) near.visible = z < 21.2; meadow.visible = z >= 21.2; return near ? near.visible : false; };
  const SX = [V(0.50, 0.74, 0.62).normalize(), V(-0.34, 0.72, 0.68).normalize(), V(-0.50, 0.74, 0.62).normalize()];
  const aimSun = (x) => { const k = Math.max(-1, Math.min(1, x / 24)), s = Math.abs(k); sunDir.copy(SX[1]).lerp(k < 0 ? SX[0] : SX[2], s * s * (3 - 2 * s)).normalize(); sunAim.copy(sunDir); return sunDir; };
  const light = JSON.parse(JSON.stringify(LIGHT_UMP)); light.head = [1, 0.99, 0.95]; light.env.fog = ['#c4e4f6', 70, 420]; light.env.hemi = ['#d4ecff', '#7fb86a', 1.3]; light.env.sun = ['#fff2d8', 2.8];
  const marks = { homeGoal: V(-30, 0, 0), awayGoal: V(30, 0, 0), centre: V(0, 0, 0), homeSpot: V(-24.2, 0, 0), awaySpot: V(24.2, 0, 0), homeNet: V(nets.home.backX(1.2), 1.2, 0), awayNet: V(nets.away.backX(1.2), 1.2, 0), homeSign: V(-32.6, 3.95, 0), awaySign: V(32.6, 3.95, 0), scoreboard: V(0, 12.35, -22.5), plateHome: V(-4.1, 11.8, -22.45), plateAway: V(4.1, 11.8, -22.45), plateClock: V(0, 12.5, -22.45),
    dugoutHome: V(-6, 0.1, -19.4), dugoutAway: V(6, 0.1, -19.4), benchHome: V(-6, 0.56, -19.75), benchAway: V(6, 0.56, -19.75), coachHome: V(-6, 0, -17.6), coachAway: V(6, 0, -17.6), band: V(-25.2, 0.5, -19.4), kioskHome: V(-36.2, 0, 14), kioskAway: V(36.2, 0, 14), goal: { w: 2 * GW, h: GH, post: GW, depthTop: D1, depthBottom: D2 }, pitch: { x: PX, z: PZ }, crowdStand: V(0, 3.2, -25), crowdHome: V(-38, 2.6, 0), crowdAway: V(38, 2.6, 0) };
  Object.assign(UD, { baked: true, indoor: false, noClouds: false, noSky: false, skipTone: [G], fog: light.env.fog, light, sunDir, marks, nets, score, clock, crowdBob, flags, aimSun, nearSide, near, grass, update: (t) => { crowdBob(t, 0.4); } });
  return G; }
export default makeGround;
