// Open-sea sets for the Ricks look (ep 028 "The drinkable sea": a lifeboat adrift on the Amazon's fresh-water plume).
// Everything is MeshStandard (tone.js wraps it) with baked ink normals (interiors.js makeKit), 1 unit = 1 m, y up,
// water level y = 0. Builders return Groups; the set returns userData { marks, cams, update(t), fog, skipTone }.
//
//   import * as AM from '../../prototypes/ricks-look/amazon.js';
//   const SEA = AM.plumeSea(THREE, { blobs })   a K.makeSea with brown/olive fresh-water patches fading into blue, an
//       olive front band and a broken cream foam line along the edge. Local plume shape = union of warped ellipses
//       blobs [[x, z, rx, rz, angle]] (set-local). userData.U.uT (time), .uO (set origin, world), .uCalm (vec4: world
//       x, z, r0, r1: the swell flattens inside r0, so a small open boat never has the sea poking through its floor),
//       .uPlume (0..1). AM.plumeAt(x, z, blobs) = the same mask in JS (0 blue .. 1 brown, no warp), for staging.
//   const B = AM.lifeboat(THREE, {})            the rowboat (props.js) in lifeboat orange with a grab line, a life ring
//       on the stern and a water jug; seats in userData.seats (local), every mesh noCheck (people sit in it).
//   const C = AM.coaster(THREE, {})             a 22 m coastal cargo ship (red bottom, navy topsides, white wheelhouse
//       aft, funnel, mast and derrick, hatches, an empty lifeboat davit). userData.sink(k, t): 0 afloat .. 1 gone, bow
//       first, rolling; userData.bow / stern (local).
//   const F = AM.fishingBoat(THREE, {})         a colourful Brazilian wooden fishing boat (white hull with blue, red and
//       yellow stripes, a two-deck cabin with a red roof, nets, buoys, a Brazilian flag, ESTRELA DO MAR on the bow).
//       Bow +x, deck at userData.deckY, rail at z = +-userData.beam / 2; userData.update(t) waves the flag.
//   const G = AM.gulls(THREE, 6, { r, h })      circling gulls; G.userData.update(t)
//   props: AM.tinCup (white enamel, blue rim; opts.water colour or false), AM.waterBottle (empty plastic bottle),
//       AM.waterJug (blue 5 l jerrycan), AM.lifeRing.
//   const S = AM.amazonSea(THREE, {})           the set: plume sea, the lifeboat (S.userData.boat) at the origin, the
//       coaster (S.userData.ship) at marks.ship, the fishing boat (S.userData.fisher) at marks.fisher (hidden until a
//       shot shows it), gulls, floating debris near the wreck.
//       S.userData.boatAt(x, z, yaw, t, o)  pose and bob the lifeboat (set-local, o.amp scales the bob) and return it;
//       S.userData.onBoat(x, z, y)  a boat-local point in world space (seats: userData.boat.userData.seats).
//       marks: boat, ship, fisher, wreck; cams: wide, low, aerial.
import * as K from './kit.js';
import * as PR from './props.js';
import { makeKit, mergeStatic } from './interiors.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.7, ...o });
  const X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const steel = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 120, ['rgb(200,200,200)', 'rgb(255,255,255)'], 0.05, 0.12, 10, 50);
    for (let y = 0; y < h; y += 64) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, y, w, 3); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, y, w, 3); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(150,80,40,.18)'; x.fillRect(r() * w, r() * h, 2 + r() * 4, 10 + r() * 40); } }, { strength: 2 });
  const wood = K.planks(T, { base: '#ffffff', n: 8, seed: 71, nails: false, vary: 0.06, butt: false });
  return { steel: X(steel, { vertexColors: true, roughness: 0.55, side: T.DoubleSide }), woodHull: X(wood, { vertexColors: true, roughness: 0.6, side: T.DoubleSide }),
    deck: X(K.planks(T, { base: '#c49a66', n: 8, seed: 73 }), { roughness: 0.8 }), deckS: X(K.planks(T, { base: '#9aa3ab', n: 6, seed: 74, nails: false }), { roughness: 0.7 }),
    white: S({ color: '#f4f0e6', roughness: 0.55 }), cream: S({ color: '#efe2c4', roughness: 0.6 }), navy: S({ color: '#24406e', roughness: 0.5 }), red: S({ color: '#d8352a', roughness: 0.5 }),
    yellow: S({ color: '#f6c21c', roughness: 0.45 }), blue: S({ color: '#1f6fd0', roughness: 0.45 }), green: S({ color: '#1f9a5a', roughness: 0.5 }), orange: S({ color: '#f47a1c', roughness: 0.5 }),
    dark: S({ color: '#3a3e48', roughness: 0.6 }), iron: S({ color: '#6a7280', roughness: 0.4, metalness: 0.35 }), glass: S({ color: '#5a9ad8', roughness: 0.08, emissive: '#1a4a7a', emissiveIntensity: 0.35 }),
    tarp: S({ color: '#4f8a4a', roughness: 0.9 }), rope: S({ color: '#d8bc84', roughness: 0.85 }), net: S({ color: '#2f8a6a', roughness: 0.95 }), roofR: X(K.planks(T, { base: '#d8452e', n: 10, seed: 75, nails: false, vary: 0.05 }), { roughness: 0.6 }),
    timber: X(K.planks(T, { base: '#b8865a', n: 2, seed: 76, nails: false, butt: false }), { roughness: 0.8 }), black: S({ color: '#2a2c34', roughness: 0.6 }) }; }); }

// ================================================================ plume sea =====================================
export const PLUME = [[10, 42, 200, 82, 0.22], [-300, 70, 280, 90, 0.12], [140, -20, 90, 40, -0.4]];   // one big muddy tongue round the boat (edge ~40 m off toward -z), fed from -x
export function plumeAt(x, z, blobs = PLUME) { let m = -1; for (const [cx, cz, rx, rz, a] of blobs) { const dx = x - cx, dz = z - cz, c = Math.cos(a), s = Math.sin(a), u = (dx * c - dz * s) / rx, v = (dx * s + dz * c) / rz; m = Math.max(m, 1 - Math.hypot(u, v)); } return sstep(-0.1, 0.15, m); }
export function plumeSea(T, o = {}) {
  const sea = K.makeSea(T, { size: o.size ?? 3000, color: o.blue ?? '#2f8fd8', deep: o.deep ?? '#3a6fd0', seed: 9 });
  const m = sea.material, U = sea.userData.U, blobs = (o.blobs || PLUME).slice(0, 8); while (blobs.length < 8) blobs.push([0, 0, 0.001, 0.001, 0]);
  Object.assign(U, { uO: { value: new T.Vector3() }, uCalm: { value: new T.Vector4(0, 0, 10, 34) }, uPlume: { value: o.amount ?? 1 },
    uBr: { value: new T.Color(o.brown ?? '#8e5c26') }, uBrD: { value: new T.Color(o.brownDeep ?? '#86683a') }, uOl: { value: new T.Color(o.olive ?? '#3f8a6e') }, uFoam: { value: new T.Color('#f3ead4') },
    uBl: { value: blobs.map(b => new T.Vector4(b[0], b[1], b[2], b[3])) }, uBa: { value: blobs.map(b => b[4]) } });
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => { prev(sh); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform vec4 uCalm;\n' + sh.vertexShader.replace('vWP = wp0.xyz;', 'transformed.y *= mix(0.1, 1.0, smoothstep(uCalm.z, uCalm.w, distance(wp0.xz, uCalm.xy)));\n      vWP = wp0.xyz;');
    sh.fragmentShader = `uniform vec3 uO; uniform float uPlume; uniform vec3 uBr, uBrD, uOl, uFoam; uniform vec4 uBl[8]; uniform float uBa[8];
float pH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(pH(i), pH(i + vec2(1, 0)), f.x), mix(pH(i + vec2(0, 1)), pH(i + vec2(1, 1)), f.x), f.y); }
float pF(vec2 p) { return pN(p) * 0.55 + pN(p * 2.03 + 5.1) * 0.3 + pN(p * 4.1 + 9.2) * 0.15; }
float plumeM(vec2 q, float t) { vec2 w = q + (vec2(pF(q * 0.012 + vec2(t * 0.002, 0.0)), pF(q * 0.012 + 7.3)) - 0.5) * 70.0; float m = -1.0;
  for (int i = 0; i < 8; i++) { vec4 b = uBl[i]; float c = cos(uBa[i]), s = sin(uBa[i]); vec2 d = w - b.xy; vec2 uv = vec2(d.x * c - d.y * s, d.x * s + d.y * c) / b.zw; m = max(m, 1.0 - length(uv)); }
  float fe = pF(vec2(q.x * 0.006 + q.y * 0.004, q.y * 0.05 - q.x * 0.012) + vec2(t * 0.003, 0.0)), fe2 = pF(vec2(q.x * 0.02, q.y * 0.14) + 11.0);
  return m + (fe - 0.5) * 0.7 + (fe2 - 0.5) * 0.3 + (pF(q * 0.11 + 3.0) - 0.5) * 0.12; }
` + sh.fragmentShader.replace('diffuseColor.rgb = mix(diffuseColor.rgb, uDeep, smoothstep(30.0, 260.0, vDist));', `
   vec2 pq = vWP.xz - uO.xz; float pm = plumeM(pq, uT);
   float br = smoothstep(-0.12, 0.32, pm) * uPlume, ol = smoothstep(-0.42, 0.0, pm) * uPlume;
   float streak = pF(vec2(pq.x * 0.05, pq.y * 0.35) + vec2(uT * 0.01, 0.0));
   vec3 brownC = mix(uBr, uBrD, smoothstep(0.3, 0.8, streak) * 0.8) * (0.88 + 0.24 * pN(pq * 0.25 + uT * 0.03));
   vec3 nearC = mix(mix(diffuseColor.rgb, uOl, ol * (1.0 - br)), brownC, br);
   vec3 deepC = mix(mix(uDeep, uOl * 0.9, ol * (1.0 - br)), uBrD, br);
   diffuseColor.rgb = mix(nearC, deepC, smoothstep(30.0, 260.0, vDist));
   float fl = (1.0 - smoothstep(0.0, 0.02, abs(pm + 0.03))) * smoothstep(0.45, 0.7, pN(pq * 0.6 + uT * 0.05)) * uPlume * (1.0 - smoothstep(60.0, 220.0, vDist));`)
      .replace('diffuseColor.rgb = mix(diffuseColor.rgb, uCrest, clamp(crest, 0.0, 1.0));', 'diffuseColor.rgb = mix(diffuseColor.rgb, mix(uCrest, uFoam, br), clamp(crest * (1.0 - 0.1 * br), 0.0, 1.0));\n   diffuseColor.rgb = mix(diffuseColor.rgb, uFoam, fl * 0.3);\n   float wv = sin(dot(vWP.xz, vec2(0.11, 0.045)) + uT * 0.9 + pF(vWP.xz * 0.02) * 4.0) * sin(dot(vWP.xz, vec2(-0.03, 0.09)) - uT * 0.6);\n   diffuseColor.rgb *= 0.93 + 0.14 * wv * (1.0 - smoothstep(250.0, 900.0, vDist));\n   float gl = smoothstep(0.975, 0.998, sin(vWP.x * 1.9 + vWP.z * 0.4 + uT * 1.3 + pF(vWP.xz * 0.05) * 6.0) * sin(vWP.z * 1.3 - vWP.x * 0.3 - uT * 1.1)) * smoothstep(0.3, 0.8, pF(vWP.xz * 0.008 + 2.0)) * (1.0 - smoothstep(200.0, 700.0, vDist));\n   diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.88), gl * 0.55);'); };
  m.customProgramCacheKey = () => 'seaPlume';
  sea.userData.blobs = blobs; sea.userData.noCheck = true; return sea;
}

// ================================================================ hulls ==========================================
// a boat hull surface: bow +x, waterline y = 0, deck edge at dY(u) (+ bulwark), keel at -draft. col(y, u) -> Color
function hullGeo(T, { L, B, deck, draft, bulw = 0.5, rake = 1.2, transom = 0.4, col, fine = 0.62, nu = 48, nv = 10 }) {
  const hb = (u) => B / 2 * (u < 0.12 ? 0.74 + 0.26 * Math.sin(u / 0.12 * Math.PI / 2) : u > fine ? Math.pow(Math.max(0, Math.cos((u - fine) / (1 - fine) * Math.PI / 2)), 0.7) : 1);
  const dY = (u) => deck + 0.9 * Math.pow(sstep(0.55, 1, u), 1.4) + 0.2 * sstep(0.2, 0, u);
  const xOf = (u, v) => -L / 2 + u * L + sstep(0.8, 1, u) * (1 - v) * rake - sstep(0.1, 0, u) * (1 - v) * transom;
  const pos = [], uv = [], idx = [], cl = [];
  for (let i = 0; i <= nu; i++) { const u = i / nu; for (let j = 0; j <= 2 * nv; j++) { const s = j / nv - 1, v = Math.abs(s), top = dY(u) + bulw, y = top - v * (top + draft * (1 - 0.6 * sstep(0.85, 1, u))), z = Math.sign(s || 1) * Math.max(0.02, hb(u)) * (1 - Math.pow(v, 2.4) * 0.84), x = xOf(u, v);
      pos.push(x, y, z); uv.push(x / 3, y / 1.5); const c = col(y, u); cl.push(c.r, c.g, c.b); } }
  const row = 2 * nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < 2 * nv; j++) { const a = i * row + j, b = a + 1, c = a + row, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.setIndex(idx); g.computeVertexNormals();
  // transom plate and deck strip
  const sp = new T.Shape(); for (let j = 0; j <= 2 * nv; j++) { const q = j * 3; sp[j ? 'lineTo' : 'moveTo'](pos[q + 2], pos[q + 1]); } const tg = new T.ShapeGeometry(sp); tg.rotateY(-Math.PI / 2); tg.translate(xOf(0, 0.5) + 0.02, 0, 0);
  { const c = col(0.5, 0), n = tg.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = tg.attributes.position.getY(i), cc = col(y, 0); a.set([cc.r, cc.g, cc.b], i * 3); } tg.setAttribute('color', new T.BufferAttribute(a, 3)); void c; }
  const dp = [], du = [], di = []; for (let i = 0; i <= nu; i++) { const u = i / nu, x = xOf(u, 0.05), y = dY(u), w = Math.max(0.02, hb(u)) * 0.96; dp.push(x, y, -w, x, y, w); du.push(x / 4, -w / 4, x / 4, w / 4); if (i < nu) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new T.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals();
  return { g, tg, dg, hb: (x) => Math.max(0.02, hb(clamp((x + L / 2) / L))), dY: (x) => dY(clamp((x + L / 2) / L)), xOf, top: (x) => dY(clamp((x + L / 2) / L)) + bulw };
}
const col3 = (T, h) => new T.Color(h);
function rail(T, k, H, L, y0, s, mat, { r = 0.04, posts = 0.9, h = 0.9, x0 = -0.48, x1 = 0.44 } = {}) {
  const pts = []; for (let u = x0; u <= x1 + 1e-6; u += 0.02) { const x = u * L; pts.push([x, H.dY(x) + y0 + h, s * H.hb(x) * 0.96]); } k.tube(pts, r, mat, { segs: 80, radial: 6, ink: 'none' });
  for (let u = x0; u <= x1 + 1e-6; u += posts / L) { const x = u * L; k.cyl(r * 0.8, r * 0.8, h, mat, x, H.dY(x) + y0 + h / 2, s * H.hb(x) * 0.96, { seg: 6 }); } }

// ================================================================ coaster (sinks) ================================
export function coaster(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'coaster'; const k = makeKit(T, root), L = o.length ?? 22, B = o.beam ?? 6.2;
  const red = col3(T, '#c8352c'), navy = col3(T, o.hull ?? '#2a4f8a'), wht = col3(T, '#f2eee4');
  const H = hullGeo(T, { L, B, deck: 1.5, draft: 2.2, bulw: 0.7, rake: 1.6, transom: 0.5, col: (y) => (y < 0.25 ? red : y > H0 - 0.25 && y < H0 ? wht : navy) });
  k.mesh(H.g, M.steel, 0, 0, 0, { ink: 'none', cls: 'world', keep: true }); k.mesh(H.tg, M.steel, 0, 0, 0, { ink: 'none', keep: true }); k.mesh(H.dg, M.deckS, 0, 0.02, 0, { ink: 'none' });
  for (const s of [-1, 1]) { const pts = []; for (let u = -0.5; u <= 0.5; u += 0.02) { const x = H.xOf(u + 0.5, 0); pts.push([x, H.top(x) + 0.03, s * H.hb(x) * 1.0]); } k.tube(pts, 0.07, M.white, { segs: 90, radial: 6 }); }
  // wheelhouse aft, funnel, mast and derrick, hatches
  const xh = -L * 0.3, dy = H.dY(xh); k.box(5.2, 2.4, B * 0.72, M.white, xh, dy + 1.2, 0, { r: 0.06 }); k.box(3.6, 1.9, B * 0.6, M.white, xh + 0.4, dy + 3.35, 0, { r: 0.06 });
  k.box(3.9, 0.14, B * 0.66, M.navy, xh + 0.4, dy + 4.35, 0, { r: 0.03 });
  for (let z = -B * 0.26; z <= B * 0.26 + 1e-6; z += B * 0.13) k.box(0.06, 0.8, B * 0.1, M.glass, xh + 2.22, dy + 3.55, z, { r: 0.01 });
  for (const s of [-1, 1]) for (const x of [-1.4, 0, 1.4]) k.box(0.7, 0.6, 0.05, M.glass, xh + x * 0.9, dy + 1.5, s * B * 0.361, { r: 0.01 });
  k.cyl(0.55, 0.6, 2.6, M.yellow, xh - 1.4, dy + 4.3, 0, { seg: 18 }); k.cyl(0.57, 0.57, 0.5, M.black, xh - 1.4, dy + 5.6, 0, { seg: 18 });
  k.cyl(0.08, 0.1, 3.2, M.white, xh + 0.6, dy + 5.9, 0, { seg: 8 }); k.box(0.1, 0.1, 1.4, M.white, xh + 0.6, dy + 6.9, 0, { r: 0.02 });
  for (const xx of [L * 0.06, L * 0.24]) { k.box(3.4, 0.6, B * 0.6, M.tarp, xx, H.dY(xx) + 0.3, 0, { r: 0.08 }); k.box(3.6, 0.12, B * 0.64, M.dark, xx, H.dY(xx) + 0.06, 0, { r: 0.02 }); }
  const xm = L * 0.15; k.cyl(0.14, 0.18, 8, M.cream, xm, H.dY(xm) + 4, 0, { seg: 10 }); k.box(0.3, 0.16, 2.2, M.cream, xm, H.dY(xm) + 5.6, 0, { r: 0.03 });
  { const d = k.cyl(0.07, 0.1, 5.4, M.cream, xm + 1.7, H.dY(xm) + 2.4, 0, { seg: 8 }); d.rotation.z = -0.95; }
  for (const s of [-1, 1]) rail(T, k, H, L, 0.7, s, M.white, { r: 0.03, h: 0.55, x0: -0.46, x1: -0.08 });
  // the empty lifeboat davit on the near side (the boat is gone: it is the one you are in)
  for (const dx of [-0.9, 0.9]) { const x = xh + dx, z = H.hb(x) * 0.98; k.tube([[x, dy + 0.9, z - 0.2], [x, dy + 2.6, z + 0.1], [x, dy + 2.9, z + 0.8]], 0.07, M.white, { segs: 12 }); k.tube([[x, dy + 2.8, z + 0.85], [x, dy + 1.4, z + 0.9]], 0.012, M.rope, { segs: 4, radial: 4 }); }
  // anchors and a name board
  for (const s of [-1, 1]) k.cyl(0.32, 0.32, 0.1, M.iron, L * 0.4, 1.6, s * H.hb(L * 0.4) * 1.01, { rot: [Math.PI / 2, 0, 0], seg: 12 });
  mergeStatic(T, root);
  root.userData = { length: L, beam: B, hull: H, bow: new T.Vector3(L / 2 + 1.4, 2.4, 0), stern: new T.Vector3(-L / 2, 2, 0), funnel: new T.Vector3(xh - 1.4, dy + 5.9, 0),
    sink(k2, t = 0) { const kk = clamp(k2); root.rotation.order = 'YXZ'; root.rotation.z = -0.32 * sstep(0, 0.7, kk) - 0.25 * sstep(0.6, 1, kk); root.rotation.x = 0.06 * Math.sin(t * 0.7) * (1 - kk) + 0.12 * sstep(0.2, 1, kk);
      root.position.y = -1.0 * kk - 6.5 * sstep(0.55, 1, kk) + Math.sin(t * 0.8) * 0.08; root.visible = kk < 0.999; } };
  root.userData.sink(0); return root;
}
const H0 = 1.5 + 0.7;   // coaster gunwale band height (white sheer stripe just below it)

// ================================================================ Brazilian fishing boat =========================
function flagBR(T) { return cache(T, 'flagBR', () => { const c = document.createElement('canvas'); c.width = 280; c.height = 196; const x = c.getContext('2d');
  x.fillStyle = '#1f9a4a'; x.fillRect(0, 0, 280, 196); x.fillStyle = '#ffd21f'; x.beginPath(); x.moveTo(140, 18); x.lineTo(262, 98); x.lineTo(140, 178); x.lineTo(18, 98); x.closePath(); x.fill();
  x.fillStyle = '#1f3f9a'; x.beginPath(); x.arc(140, 98, 46, 0, TAU); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.beginPath(); x.arc(140, 150, 70, -2.3, -0.84); x.stroke();
  x.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(112 + (i * 37) % 60, 104 + (i * 23) % 28, 2.6, 0, TAU); x.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }); }
function nameTex(T, name) { return cache(T, 'name' + name, () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, 1024, 160); x.font = '800 104px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#17121c'; x.strokeText(name, 512, 84); x.fillStyle = '#1f5fc8'; x.fillText(name, 512, 84);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }); }
export function fishingBoat(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'fishingBoat'; const k = makeKit(T, root), L = o.length ?? 10.5, B = o.beam ?? 3.3;
  const wh = col3(T, '#f6f2e8'), bl = col3(T, '#1f6fd0'), rd = col3(T, '#d8352a'), ye = col3(T, '#f6c21c'), gr = col3(T, '#1f9a5a'), af = col3(T, '#b8302a');
  const DECK = 0.9, BUL = 0.55;
  const H = hullGeo(T, { L, B, deck: DECK, draft: 0.9, bulw: BUL, rake: 1.4, transom: 0.3, fine: 0.55, col: (y) => (y < 0.12 ? af : y < 0.42 ? bl : y < 0.52 ? wh : y < 0.66 ? rd : y < DECK + BUL - 0.2 ? wh : y < DECK + BUL - 0.06 ? ye : gr) });
  k.mesh(H.g, M.woodHull, 0, 0, 0, { ink: 'none', cls: 'world', keep: true }); k.mesh(H.tg, M.woodHull, 0, 0, 0, { ink: 'none', keep: true }); k.mesh(H.dg, M.deck, 0, 0.02, 0, { ink: 'none' });
  for (const s of [-1, 1]) { const pts = []; for (let u = 0; u <= 1.0001; u += 0.02) { const x = H.xOf(u, 0); pts.push([x, H.top(x) + 0.03, s * H.hb(x) * 1.0]); } k.tube(pts, 0.06, M.green, { segs: 90, radial: 6 }); }
  // name boards on both bows
  for (const s of [-1, 1]) { const x = L * 0.3, m = new T.Mesh(new T.PlaneGeometry(2.6, 0.4), new T.MeshStandardMaterial({ map: nameTex(T, o.name || 'ESTRELA DO MAR'), roughness: 0.6 }));
    m.position.set(x, H.dY(x) + 0.12, s * (H.hb(x) + 0.03)); m.rotation.y = s > 0 ? -0.12 : Math.PI + 0.12; root.add(m); }
  // stem post
  { const pts = []; for (let i = 0; i <= 8; i++) { const v = i / 8; pts.push([H.xOf(1, 1 - v) + 0.02, -0.5 + v * (H.top(L / 2) + 0.5 + 0.35), 0]); } k.tube(pts, 0.07, M.red, { segs: 16, radial: 6 }); }
  // two-deck cabin aft: white walls, blue window frames, a red roof on posts with a little upper deck
  const xc = -L * 0.12, cw = 4.2, cd = B * 0.7, cy = H.dY(xc);
  k.box(cw, 1.9, cd, M.white, xc, cy + 0.95, 0, { r: 0.05, uv: 1 });
  for (const s of [-1, 1]) for (const x of [-1.3, 0, 1.3]) { k.box(0.78, 0.6, 0.06, M.blue, xc + x, cy + 1.25, s * cd / 2, { r: 0.015 }); k.box(0.6, 0.44, 0.07, M.glass, xc + x, cy + 1.25, s * cd / 2, { r: 0.01 }); }
  k.box(0.08, 1.4, 0.8, M.blue, xc + cw / 2 + 0.01, cy + 0.75, 0.4, { r: 0.01 });
  k.box(cw + 1.2, 0.16, cd + 0.7, M.roofR, xc - 0.3, cy + 1.98, 0, { r: 0.04, uv: 2 });
  for (const sx of [-1, 1]) for (const s of [-1, 1]) k.cyl(0.05, 0.05, 1.3, M.yellow, xc - 0.3 + sx * (cw / 2 + 0.4), cy + 2.7, s * (cd / 2 + 0.25), { seg: 8 });
  k.box(cw + 1.4, 0.14, cd + 0.9, M.roofR, xc - 0.3, cy + 3.4, 0, { r: 0.04, uv: 2 });
  k.box(cw + 1.3, 0.1, 0.06, M.yellow, xc - 0.3, cy + 2.4, cd / 2 + 0.3, { r: 0.01 }); k.box(cw + 1.3, 0.1, 0.06, M.yellow, xc - 0.3, cy + 2.4, -cd / 2 - 0.3, { r: 0.01 });
  // nets heaped on the roof, buoys, crates, rope coils, a radar-less little mast with a light
  for (let i = 0; i < 5; i++) k.sph(0.45 + (i % 2) * 0.12, M.net, xc - 1.6 + i * 0.7, cy + 2.2, (i % 2 ? 0.3 : -0.4), { s: [1.2, 0.45, 1.0] });
  for (let i = 0; i < 6; i++) k.sph(0.13, i % 2 ? M.red : M.white, xc - 2 + i * 0.55, cy + 2.24, cd / 2 + 0.15, {});
  for (const [x, z, m] of [[L * 0.12, 0.6, M.yellow], [L * 0.2, -0.5, M.blue], [L * 0.12, -0.6, M.yellow]]) k.box(0.6, 0.4, 0.45, m, x, H.dY(x) + 0.2, z, { r: 0.04 });
  for (const x of [L * 0.3]) { const c = new T.TorusGeometry(0.28, 0.07, 8, 20); k.mesh(c, M.rope, x, H.dY(x) + 0.1, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' }); }
  k.cyl(0.05, 0.06, 2.4, M.white, xc + 1.4, cy + 4.6, 0, { seg: 8 });
  // flag pole at the stern with the Brazilian flag
  const xp = -L / 2 + 0.5; k.cyl(0.035, 0.04, 2.6, M.white, xp, H.dY(xp) + 1.3, 0, { seg: 8 });
  mergeStatic(T, root);
  const flag = new T.Mesh(new T.PlaneGeometry(1.1, 0.77, 12, 4), new T.MeshStandardMaterial({ map: flagBR(T), side: T.DoubleSide, roughness: 0.8 })); flag.geometry.translate(0.55, 0, 0);
  flag.position.set(xp + 0.03, H.dY(xp) + 2.2, 0); flag.rotation.y = Math.PI; flag.userData.noCheck = true; root.add(flag); const fp = flag.geometry.attributes.position, f0 = fp.array.slice();
  root.traverse(m => (m.userData.noCheck = true));   // the crew stands on it and leans over its rail (merged boxes are too coarse to judge)
  root.userData = { length: L, beam: B, deckY: H.dY(0), hull: H, rail: (x) => new T.Vector3(x, H.top(x), H.hb(x)),
    update(t) { for (let i = 0; i < fp.count; i++) { const x = f0[i * 3]; fp.setZ(i, Math.sin(x * 4 - t * 7) * 0.08 * x); } fp.needsUpdate = true; flag.geometry.computeVertexNormals(); } };
  return root;
}

// ================================================================ the lifeboat ===================================
export function lifeboat(T, o = {}) {
  const M = mats(T), g = PR.rowboat(T, { paint: o.paint ?? '#ff7a14', band: o.band ?? '#f6f1e6', seed: o.seed ?? 6, oars: o.oars ?? 2 }); g.name = 'lifeboat';
  const k = makeKit(T, g), L = g.userData.length;
  // a life ring on the stern sheets' back rest and a white stencil band
  const ring = lifeRing(T); ring.position.set(-L / 2 - 0.1, 0.16, 0); ring.rotation.y = Math.PI / 2; ring.scale.setScalar(0.85); g.add(ring);
  g.traverse(m => { m.userData.noCheck = true; });
  return g;
}
export function lifeRing(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g);
  for (let i = 0; i < 4; i++) { const t = new T.TorusGeometry(0.3, 0.075, 10, 12, TAU / 4); t.rotateZ(i * TAU / 4); k.mesh(t, i % 2 ? M.white : M.red, 0, 0, 0, { ink: 'none' }); }
  k.mesh(new T.TorusGeometry(0.31, 0.012, 5, 40), M.rope, 0, 0, 0.0, { ink: 'none' }); return g; }

// ================================================================ hand props =====================================
export function tinCup(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T);
  const enamel = cache(T, 'enamel', () => new T.MeshStandardMaterial({ color: '#f6f4ee', roughness: 0.25, metalness: 0.05 })), rim = cache(T, 'enrim', () => new T.MeshStandardMaterial({ color: '#1f5fc8', roughness: 0.3 }));
  k.lathe([[0, 0], [0.05, 0], [0.052, 0.004], [0.056, 0.1], [0.052, 0.1], [0.048, 0.008], [0, 0.008]], enamel, 0, 0, 0, { seg: 24, ink: 'cyl' });
  k.mesh(new T.TorusGeometry(0.055, 0.005, 6, 24), rim, 0, 0.1, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' });
  k.tube([[0.054, 0.085, 0], [0.085, 0.08, 0], [0.09, 0.05, 0], [0.083, 0.025, 0], [0.054, 0.02, 0]], 0.007, rim, { segs: 12, radial: 6 });
  if (o.water !== false) { const w = new T.Mesh(new T.CircleGeometry(0.05, 20), new T.MeshStandardMaterial({ color: o.water ?? '#a07a3a', roughness: 0.15, emissive: o.water ?? '#a07a3a', emissiveIntensity: 0.15 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.082; g.add(w); g.userData.water = w; }
  g.scale.setScalar(o.scale ?? 1.6); void M; return g; }
export function waterBottle(T, o = {}) { const g = new T.Group(), k = makeKit(T, g);
  const pl = cache(T, 'pet', () => new T.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false, envMapIntensity: 1.6 }));
  const cap = cache(T, 'petcap', () => new T.MeshStandardMaterial({ color: '#1f6fd0', roughness: 0.4 })), lab = cache(T, 'petlab', () => new T.MeshStandardMaterial({ color: '#2f9ae0', roughness: 0.5 }));
  const b = k.lathe([[0, 0], [0.036, 0], [0.04, 0.01], [0.04, 0.16], [0.034, 0.19], [0.016, 0.23], [0.014, 0.245], [0, 0.245]], pl, 0, 0, 0, { seg: 20, ink: 'none' }); b.renderOrder = 2; b.castShadow = false;
  for (const y of [0.04, 0.07, 0.12]) k.mesh(new T.TorusGeometry(0.04, 0.003, 4, 20), pl, 0, y, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' });
  k.cyl(0.041, 0.041, 0.05, lab, 0, 0.1, 0, { seg: 20, open: true }); k.cyl(0.016, 0.016, 0.022, cap, 0, 0.255, 0, { seg: 12 });
  g.scale.setScalar(o.scale ?? 1.7); return g; }
export function waterJug(T, o = {}) { const g = new T.Group(), k = makeKit(T, g), M = mats(T);
  const pl = cache(T, 'jug', () => new T.MeshStandardMaterial({ color: '#2f86e0', roughness: 0.35 }));
  k.box(0.2, 0.26, 0.12, pl, 0, 0.13, 0, { r: 0.03 }); k.tube([[-0.07, 0.25, 0], [-0.05, 0.31, 0], [0.04, 0.31, 0], [0.06, 0.25, 0]], 0.014, pl, { segs: 10 });
  k.cyl(0.024, 0.024, 0.04, M.white, 0.07, 0.28, 0, { seg: 10 }); k.box(0.12, 0.1, 0.005, M.white, 0, 0.12, 0.061, { r: 0.002 });
  g.scale.setScalar(o.scale ?? 1.5); return g; }

// ================================================================ gulls ==========================================
export function gulls(T, n = 6, o = {}) { const root = new T.Group(); root.name = 'gulls'; const list = [], r = K.rng(o.seed ?? 3);
  const W = cache(T, 'gullW', () => new T.MeshStandardMaterial({ color: '#f8f6f0', roughness: 0.6, side: T.DoubleSide })), G = cache(T, 'gullG', () => new T.MeshStandardMaterial({ color: '#9aa4b4', roughness: 0.6, side: T.DoubleSide })),
    Bk = cache(T, 'gullB', () => new T.MeshStandardMaterial({ color: '#22242c', roughness: 0.6, side: T.DoubleSide })), Y = cache(T, 'gullY', () => new T.MeshStandardMaterial({ color: '#f6b21c', roughness: 0.5 }));
  const wingG = (s) => { const sh = new T.Shape(); sh.moveTo(0, 0.09); sh.lineTo(s * 0.34, 0.1); sh.lineTo(s * 0.62, 0.02); sh.lineTo(s * 0.4, -0.05); sh.lineTo(0, -0.08); sh.closePath(); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; };
  const tipG = (s) => { const sh = new T.Shape(); sh.moveTo(s * 0.5, 0.07); sh.lineTo(s * 0.62, 0.02); sh.lineTo(s * 0.52, -0.02); sh.closePath(); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.translate(0, 0.002, 0); return g; };
  for (let i = 0; i < n; i++) { const b = new T.Group(); const body = new T.Mesh(new T.SphereGeometry(0.07, 12, 8).scale(1, 0.9, 2.6), W); b.add(body);
    const head = new T.Mesh(new T.SphereGeometry(0.055, 10, 8), W); head.position.set(0, 0.04, 0.17); b.add(head); const beak = new T.Mesh(new T.ConeGeometry(0.014, 0.06, 6).rotateX(Math.PI / 2), Y); beak.position.set(0, 0.035, 0.24); b.add(beak);
    const tail = new T.Mesh(new T.ConeGeometry(0.05, 0.12, 4).rotateX(-Math.PI / 2).scale(1.4, 0.3, 1), W); tail.position.set(0, 0, -0.2); b.add(tail);
    const wings = [-1, 1].map(s => { const w = new T.Group(); w.add(new T.Mesh(wingG(s), G), new T.Mesh(tipG(s), Bk)); w.position.set(s * 0.04, 0.02, 0); b.add(w); return w; });
    b.scale.setScalar((o.size ?? 1.5) * (0.85 + r() * 0.3)); b.traverse(m => { m.castShadow = false; m.userData.noCheck = true; }); root.add(b);
    list.push({ b, wings, r0: (o.r ?? 14) * (0.6 + r() * 0.8), h: (o.h ?? 9) * (0.7 + r() * 0.6), sp: (0.25 + r() * 0.2) * (r() < 0.5 ? -1 : 1), ph: r() * TAU, fl: 7 + r() * 3, c: new T.Vector3((r() - 0.5) * 10, 0, (r() - 0.5) * 10) }); }
  root.userData = { list, update(t) { for (const q of list) { const a = q.ph + t * q.sp, x = q.c.x + Math.cos(a) * q.r0, z = q.c.z + Math.sin(a) * q.r0;
    q.b.position.set(x, q.h + Math.sin(t * 0.7 + q.ph) * 0.6, z); q.b.rotation.set(0, -a + (q.sp > 0 ? 0 : Math.PI), (q.sp > 0 ? -1 : 1) * 0.3, 'YXZ');
    const glide = Math.sin(t * 0.9 + q.ph) > 0.2, f = glide ? 0.08 : Math.sin(t * q.fl + q.ph) * 0.6; q.wings[0].rotation.z = -f; q.wings[1].rotation.z = f; } } };
  root.userData.update(0); return root; }

// ================================================================ the set ========================================
export function amazonSea(T, o = {}) {
  const root = new T.Group(); root.name = 'amazonSea'; const V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 5);
  const sea = plumeSea(T, { blobs: o.blobs }); root.add(sea);
  const boat = lifeboat(T, {}); root.add(boat);
  const SHIP = o.ship ?? V(-26, 0, -60), ship = coaster(T, {}); ship.position.copy(SHIP); ship.rotation.y = 0.5; ship.userData.base = SHIP.clone(); root.add(ship);
  const fisher = fishingBoat(T, {}); fisher.visible = false; root.add(fisher);
  const birds = gulls(T, o.gulls ?? 7, { r: 16, h: 8 }); root.add(birds);
  // debris round the wreck: crates, a barrel, a life ring, a plank, floating and turning
  const debris = []; { const k = makeKit(T, root);
    for (let i = 0; i < 9; i++) { const kind = i % 4, g = new T.Group(); const m = mats(T);
      if (kind === 0) k.box(0.7, 0.5, 0.6, m.timber, 0, 0, 0, { p: g, r: 0.03, uv: 0.6 }); else if (kind === 1) { const b = PR.barrel(T, {}); b.rotation.z = Math.PI / 2; b.position.y = -0.1; g.add(b); }
      else if (kind === 2) { const lr = lifeRing(T); lr.rotation.x = -Math.PI / 2; g.add(lr); } else k.box(2.2, 0.08, 0.3, m.timber, 0, 0, 0, { p: g, r: 0.02 });
      const a = r() * TAU, d = 8 + r() * 14; g.position.set(SHIP.x + Math.cos(a) * d + 6, 0, SHIP.z + Math.sin(a) * d + 8); g.userData.ph = r() * TAU; g.traverse(q => (q.userData.noCheck = true)); root.add(g); debris.push(g); } }
  const U = sea.userData.U, bp = { x: 0, z: 0, yaw: 0, amp: 1 };
  const boatAt = (x, z, yaw, t, op = {}) => { bp.x = x; bp.z = z; bp.yaw = yaw; bp.amp = op.amp ?? 1; const a = bp.amp;
    boat.visible = true; boat.position.set(x, 0.12 + Math.sin(t * 1.3) * 0.05 * a, z); boat.rotation.set(Math.sin(t * 1.05 + 0.4) * 0.045 * a, yaw, Math.sin(t * 0.85 + 1.1) * 0.025 * a, 'YXZ');
    for (const q of boat.userData.oars || []) q.pivot.visible = !!op.row;
    if (boat.userData.row) boat.userData.row(op.row ? t : 0, { speed: op.rowSpeed ?? 0.55, amp: op.row ? 0.42 : 0.05 });
    root.updateMatrixWorld(true); const w = root.localToWorld(V(x, 0, z)); U.uCalm.value.set(w.x, w.z, 6, 30); return boat; };
  const onBoat = (x, z, y = -0.22) => { boat.updateMatrixWorld(true); return boat.localToWorld(V(x, y, z)); };
  const update = (t) => { U.uT.value = t; root.updateMatrixWorld(true); U.uO.value.setFromMatrixPosition(root.matrixWorld);
    birds.userData.update(t); fisher.userData.update(t); boatAt(bp.x, bp.z, bp.yaw, t, { amp: bp.amp });
    for (const d of debris) { d.position.y = Math.sin(t * 1.2 + d.userData.ph) * 0.08 + 0.05; d.rotation.y = d.userData.ph + t * 0.05; d.rotation.z = Math.sin(t * 0.9 + d.userData.ph) * 0.06; } };
  root.userData = { kind: 'amazonSea', sea, boat, ship, fisher, gulls: birds, debris, boatAt, onBoat, update, skipTone: [sea], fog: o.fog ?? ['#cfe1f2', 120, 1400],
    marks: { boat: V(0, 0, 0), ship: SHIP.clone(), fisher: V(0, 0, -3.4), wreck: SHIP.clone() },
    cams: { wide: { p: V(9, 4, 12), l: V(0, 0.8, 0) }, low: { p: V(0, 0.6, 6), l: V(0, 0.9, 0) }, aerial: { p: V(30, 60, 40), l: V(0, 0, 0) } } };
  update(0); return root;
}
