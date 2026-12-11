// Athens 1896: the first Olympic swim in the Bay of Zea (ep 034 "the first Olympic swim was in a freezing sea") for the
// Ricks look. A bright sunny-but-stormy bay: a stylised wavy sea with big rolling swells, white caps and spray (a pure
// function of t), a sandy beach with a rope finish line, Greek flags and blue-white bunting, an 1890s card crowd
// (boaters, top hats, parasols, sailors, evzones) and a grandstand, a bandstand, neoclassical harbour houses, moored
// sailing ships, two headlands and a hill with a temple far off; a small steam launch with a Greek flag that rides the
// swell; 1896 swimmers (striped wool costumes), an official in a top hat, a historian, ladies and gents; a grease tin
// with a gloopy scoop, a red PROBABLY NOT stamp, a sepia storybook frame (legend vignette) and a legend painting.
// Same kit as tug.js / clinic1939.js: painted textures with relief (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials (tone.js wraps them; the sea is skipped). 1 unit = 1 m, y up. Every
// update is a pure function of its arguments (frames render out of order on 8 machines).
//
//   import * as AT from '../../prototypes/ricks-look/athens1896.js';
//   const W = X.addSet('bay', AT.bayOfZea(THREE, {}));   OUTDOOR (env 'day').
//     Set-local layout: the SHORELINE runs along x at z = 0; the beach rises toward +z (sand y = AT.sandY(z)); the sea is
//     z < 0 (still water y = 0). Swells roll toward +z (to the beach), up to ~3.5 m crest to trough out in the bay, small
//     near the shore. The finish rope / flags at z 4-5 (x -5..5), the crowd rope at z 6, crowd and grandstand z 6..22,
//     bandstand at (-15, z 11), promenade + sea wall at z 30, houses z 34+, the temple hill at (70, 0, 430).
//     update(t, s): sea (grid centred on s.seaC, a set-local Vector3, default marks.boat; s.seaAmp multiplies the swell;
//       s.rogue = { z0, t0, A, L, sigma } adds one travelling wave packet whose crest passes z0 at t0), spray, surf line,
//       flags, bunting, gulls, smoke and the crowd (s.crowd = cheer 0..1 or fn(t); s.crowdOff = true hides the far crowd).
//       Set W.userData.cam = the page camera once (spray near the camera is culled).
//     W.userData.seaH(xl, zl, t, s?) set-local water height (same s options); W.userData.surf(xl, zl, t, s?) -> { y, nx, nz }
//     marks (set-local): boat (bay start, (0, 0, -95)), shore (0, 0, 0), finish (0, sandY, 4.5), finishL / finishR (pole
//       feet), judges (7, ., 6), band (-15, ., 11) bandstand floor centre (y = floor), crowd (0, ., 8) front of the crowd,
//       jetty (jetty end, deck top), beachYou (2.5, ., 2.0) the spot where the winner staggers up.
//   AT.steamLaunch(T) -> Group (a prop): a 10 m white steam launch, bow +z in its own frame, deck y = DECK (0.78) above the
//     waterline, port rail at x = -1.2, starboard rail at x = +1.2. userData.ride(W, xl, zl, yaw, t, s, o) poses it on the
//     swell (set-local position and yaw; o.heave/o.roll/o.pitch scale the motion) and returns { pos, q, deck(x, z) ->
//     world point on the deck, toWorld(v) }; userData.update(t) animates the flag and funnel smoke.
//   AT.youSpec(), americanSpec(), rivalSpec(i 0..2), officialSpec(), historianSpec(), ladySpec(), gentSpec(), sailorSpec(),
//     bandSpec(i) -> makeSticky specs.  AT.dressAmerican(T, c) repaints his torso stars-and-stripes (call before addCast).
//   AT.coldFace() -> { state, spec: { drawExtra, faceKey } }: grease streaks + blue lips on the face layer; state.fn(t) ->
//     { grease 0..1, blue 0..1 } (pure in t). Merge spec into a sticky spec.  AT.greaseSuit(c, k) paints white smears on the
//     torso (once, k fixed).  AT.hunPin(T) small Hungarian tricolour pin (add to c.body).
//   Props: greaseTin(T) (lid off; userData.scoop: the gloop in the tin), gloop(T) (a white blob for a hand), handFlag(T, kind
//     'hungary'|'greek'|'usa') (userData.update(t)), blanket(T) (shoulder wrap; body.add, position (0, 0, 0)), book(T),
//     megaphone(T), stamp(T) (PROBABLY NOT card; userData.set(k) slams it), legendFrame(T) (sepia storybook frame to put
//     in front of the camera: userData.fit(cam, k)), legendPainting(T) (an easel with the sepia legend picture),
//     foamRing(T) (white foam round a swimmer at the waterline), bracket(T, text, h) (height-comparison bracket),
//     tuba(T), trumpet(T), parasol(T), label (amazonia labelSprite), inkShield.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { makeFlag } from './flags.js';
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
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function hash2(x, y) { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
function canvasTex(T, w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const INK = '#17121c';

// ================================================================ THE SEA (analytic) =================================
// swells: [dir (0 = rolling toward +z), wavelength m, amplitude m, speed factor, phase]
const WAVES = [[0.0, 27, 0.95, 0.75, 0.0], [0.36, 16.5, 0.52, 0.8, 1.7], [-0.52, 10.5, 0.27, 0.85, 4.1], [1.1, 4.6, 0.1, 1, 2.2], [-0.95, 3.1, 0.06, 1, 5.0]]
  .map(([d, L, A, sp, ph]) => { const k = TAU / L, w = Math.sqrt(9.81 * k) * sp; return { kx: Math.sin(d) * k, kz: Math.cos(d) * k, w, A, L, ph }; });
export const SHORE = 0;
const ampAt = (z) => lerp(0.1, 1, sstep(-3, -55, z));     // the swell dies toward the beach
const shape = (s) => { const c = (1 + s) * 0.5; return 2 * Math.pow(c, 1.7) - 0.78; };   // sharper crests, flat troughs
// water height at set-local (x, z), time t. o: { seaAmp, rogue, lod (cell size m) }
export function seaH(x, z, t, o = {}) { const a = ampAt(z) * (o.seaAmp ?? 1), lod = o.lod || 0; let h = 0;
  for (const W of WAVES) { if (lod > W.L / 2.5) continue; const f = lod > W.L / 5 ? sstep(W.L / 2.5, W.L / 5, lod) : 1; h += W.A * f * shape(Math.sin(W.kx * x + W.kz * z - W.w * t + W.ph)); }
  h *= a;
  const R = o.rogue; if (R) { const k = TAU / (R.L || 22), w = Math.sqrt(9.81 * k) * 0.75, cg = w / k, zc = R.z0 + cg * (t - R.t0), sg = R.sigma || 14, env = Math.exp(-((z - zc) ** 2) / (2 * sg * sg)) * Math.exp(-((x - (R.x0 ?? x)) ** 2) / (2 * (R.sx || 60) ** 2));
    h += (R.A || 1.5) * env * shape(Math.sin(k * (z - R.z0) - w * (t - R.t0) + Math.PI / 2)); }
  return h; }
// how close (x, z) is to a breaking crest 0..1 (big swells in phase near their peaks)
function crestK(x, z, t, o = {}) { let s = 0, n = 0; for (let i = 0; i < 3; i++) { const W = WAVES[i], c = (1 + Math.sin(W.kx * x + W.kz * z - W.w * t + W.ph)) * 0.5; s += W.A * Math.pow(c, 5); n += W.A; }
  let k = s / n * ampAt(z) * (o.seaAmp ?? 1); const R = o.rogue; if (R) { const h = seaH(x, z, t, { seaAmp: 0, rogue: R }); k += sstep(0.72, 1.05, h / (R.A || 1.5)) * 0.9; } return k; }
export function seaSurf(x, z, t, o = {}) { const e = 0.35, y = seaH(x, z, t, o); return { y, nx: -(seaH(x + e, z, t, o) - y) / e, nz: -(seaH(x, z + e, t, o) - y) / e }; }

// per-axis vertex offsets: 0.3 m cells within +-24 m, then growing 13 % a cell out to ~900 m
function axisOffsets() { const a = []; for (let x = -24; x <= 24.001; x += 0.3) a.push(+x.toFixed(3)); let st = 0.3, x = 24; const out = []; while (x < 900) { st *= 1.13; x += st; out.push(x); } return [...out.reverse().map(v => -v), ...a, ...out.reverse()]; }

function seaMesh(T) { const AX = axisOffsets(), n = AX.length, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), idx = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx);
  const nrm = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); for (let i = 0; i < 900; i++) { const cx = r() * w, cy = r() * h, rr = 6 + r() * 26; const gg = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.25})`); gg.addColorStop(1, 'rgba(255,255,255,0)'); hx.fillStyle = gg; hx.beginPath(); hx.ellipse(cx, cy, rr * 1.8, rr, 0, 0, 7); hx.fill(); } }, { strength: 3.0 }).normalMap;
  nrm.wrapS = nrm.wrapT = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, normalMap: nrm, normalScale: new T.Vector2(0.55, 0.55), envMapIntensity: 0.7 });
  const mesh = new T.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false; mesh.userData.inkClass = 'occluder'; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.keep = true; mesh.name = 'sea';
  const CT = new T.Color('#0d3f9e'), CM = new T.Color('#1a86e0'), CC = new T.Color('#46d2f2'), CF = new T.Color('#ffffff'), CS = new T.Color('#3cc4d8'), c = new T.Color(), c2 = new T.Color();
  let lastC = '';
  mesh.userData.update = (t, cx, cz, o = {}) => { const key = cx + ',' + cz;
    if (key !== lastC) { lastC = key; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i; uv[q * 2] = (cx + AX[i]) / 7; uv[q * 2 + 1] = (cz + AX[j]) / 7; } g.attributes.uv.needsUpdate = true; }
    nrm.offset.set(t * 0.012, -t * 0.02);
    for (let j = 0; j < n; j++) { const z = cz + AX[j], dz = Math.abs((AX[Math.min(n - 1, j + 1)] - AX[Math.max(0, j - 1)]) / 2);
      for (let i = 0; i < n; i++) { const x = cx + AX[i], dx = Math.abs((AX[Math.min(n - 1, i + 1)] - AX[Math.max(0, i - 1)]) / 2), lod = Math.max(dx, dz), q = j * n + i;
        const oo = { seaAmp: o.seaAmp, rogue: o.rogue, lod }; const y = seaH(x, z, t, oo); pos[q * 3] = x; pos[q * 3 + 1] = y; pos[q * 3 + 2] = z;
        const am = ampAt(z) * (o.seaAmp ?? 1) + (o.rogue ? 0.4 : 0), hn = clamp((y / Math.max(0.25, am * 1.5) + 0.55) / 1.4);
        c.copy(CT).lerp(CM, sstep(0.05, 0.5, hn)).lerp(CC, sstep(0.5, 0.95, hn));
        if (o.rogue) { const hr = seaH(x, z, t, { seaAmp: 0, rogue: o.rogue }) / (o.rogue.A || 1.5), kr = sstep(0.1, 0.35, hr);   // the rogue: a dark wall, turquoise only near its top
          if (kr > 0) c.lerp(c2.copy(CT).lerp(CM, sstep(0.35, 0.75, hr)).lerp(CC, sstep(0.8, 0.97, hr)), kr); }
        let foam = 0; if (lod < 3) { const ck = crestK(x, z, t, o), nz = vnoise(x * 0.45 + t * 0.35, z * 0.45 - t * 0.2), nz2 = vnoise(x * 1.3 - t * 0.5, z * 1.3 + 11);
          foam = sstep(0.5, 0.68, ck) * sstep(0.4, 0.68, nz * 0.7 + nz2 * 0.45) + sstep(0.7, 0.9, ck) * 0.45;
          foam += sstep(0.72, 0.8, nz2) * 0.18 * sstep(0.25, 0.45, ck) * am;   // streaks of old foam on the backs
          // the surf line: bands breaking onto the beach
          if (z > -9) { const sb = sstep(-9, -1.5, z) * sstep(1.2, -0.4, z), ph = Math.sin(z * 1.6 - t * 2.4 + Math.sin(x * 0.21) * 1.5); foam += sb * sstep(0.2, 0.75, ph) * sstep(0.25, 0.55, vnoise(x * 0.7, z * 0.9 + t)); } }
        else c.lerp(CS, 0.15);
        c.lerp(CF, clamp(foam) * 0.92); col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; } }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); };
  return mesh; }

// spray: white droplets thrown off the crests and blown toward +z (InstancedMesh, pure in t)
function sprayMesh(T, n = 260) { const geo = new T.IcosahedronGeometry(0.075, 0), m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, emissive: '#cfefff', emissiveIntensity: 0.45 });
  const mesh = new T.InstancedMesh(geo, m, n); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), Z = new T.Matrix4().makeScale(0, 0, 0);
  mesh.userData.update = (t, cx, cz, o = {}, camL = null) => { for (let i = 0; i < n; i++) { const per = 1.1 + h01(i * 3.7) * 0.8, ph = h01(i * 5.3) * per, cyc = Math.floor((t + ph) / per), tau = t + ph - cyc * per, t0 = t - tau;
      const bx = cx + (h01(i * 1.1 + cyc * 7.3) - 0.5) * 44, bz = cz + (h01(i * 2.9 + cyc * 3.1) - 0.5) * 44;
      if (crestK(bx, bz, t0, o) < 0.5 || ampAt(bz) < 0.5) { mesh.setMatrixAt(i, Z); continue; }
      const y0 = seaH(bx, bz, t0, o), vy = 2.2 + h01(i * 7.7) * 2.6, vz = 1.5 + h01(i * 8.1) * 2.5, vx = (h01(i * 9.3) - 0.5) * 1.6;
      P.set(bx + vx * tau, y0 + 0.1 + vy * tau - 4.9 * tau * tau, bz + vz * tau); const s = (0.6 + h01(i * 4.4) * 1.1) * (1 - 0.6 * tau / per);
      if (P.y < seaH(P.x, P.z, t, o) - 0.05 || (camL && P.distanceTo(camL) < 3)) { mesh.setMatrixAt(i, Z); continue; }
      S.set(s, s * (1 + vy * 0.1), s); M4.compose(P, Q, S); mesh.setMatrixAt(i, M4); }
    mesh.instanceMatrix.needsUpdate = true; };
  return mesh; }

// ================================================================ MATERIALS ==========================================
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const sand = K.sandTex(T, { base: '#f2d79a', seed: 4 }); sand.map.wrapS = sand.map.wrapT = sand.normalMap.wrapS = sand.normalMap.wrapT = T.RepeatWrapping;
  const plaster = (base, seed) => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.9), sh(base, 1.07)], 0.06, 0.14, 20, 90); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); }, { strength: 1.0 });
  const roof = K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(3); x.fillStyle = '#c8603a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const u = i * 32 + (j % 2) * 16, v = j * 32; x.fillStyle = K.jitter('#d46c40', 0.85 + r() * 0.25, (r() - 0.5) * 10); x.beginPath(); x.ellipse(u + 16, v + 18, 15, 17, 0, 0, Math.PI); x.fill(); hx.fillStyle = '#c0c0c0'; hx.beginPath(); hx.ellipse(u + 16, v + 18, 14, 16, 0, 0, Math.PI); hx.fill(); } }, { strength: 2 });
  const stone = K.stoneTex(T, { base: '#cbbd9e', seed: 6 });
  const wood = K.planks(T, { base: '#b98a56', n: 6, seed: 61, butt: false, w: 512, h: 512 });
  return {
    sand: X(sand, { roughness: 0.95, vertexColors: true }), stone: X(stone, { roughness: 0.9 }), wood: X(wood, { roughness: 0.75 }), roof: X(roof, { roughness: 0.85 }),
    pl: ['#f6ecd8', '#f2d6a6', '#f4c8b0', '#dfe8f0', '#f6e4b4', '#eadcc8'].map((c, i) => X(plaster(c, 20 + i), { roughness: 0.9 })),
    white: S({ color: '#f8f6f0', roughness: 0.6 }), cream: S({ color: '#f2e6c8' }), blue: S({ color: '#1c64c8', roughness: 0.6 }), blueL: S({ color: '#5ea8ec', roughness: 0.6 }),
    red: S({ color: '#d8262a', roughness: 0.55 }), redD: S({ color: '#9a1a1e', roughness: 0.6 }), gold: S({ color: '#f0b62a', roughness: 0.3, metalness: 0.45 }), brass: S({ color: '#e8b440', roughness: 0.25, metalness: 0.6 }),
    black: S({ color: '#26242c', roughness: 0.5 }), iron: S({ color: '#3a3a44', roughness: 0.5, metalness: 0.3 }), green: S({ color: '#2f8a4a', roughness: 0.6 }), greenD: S({ color: '#2a6a3a', roughness: 0.6 }),
    hull: S({ color: '#fbfaf4', roughness: 0.4 }), hullR: S({ color: '#c8262a', roughness: 0.45 }), deck: X(K.planks(T, { base: '#d0a26a', n: 8, seed: 71, butt: false, w: 512, h: 512 }), { roughness: 0.7 }),
    rope: S({ color: '#e8d6a8', roughness: 0.9 }), canvasW: S({ color: '#f6f2e6', roughness: 0.9, side: T.DoubleSide }),
    rock: S({ color: '#c8a882', roughness: 1, flatShading: true }), rockD: S({ color: '#a88a6a', roughness: 1, flatShading: true }), hill: S({ color: '#b8a070', roughness: 1, flatShading: true }),
    scrub: S({ color: '#6a9a44', roughness: 1, flatShading: true }), scrubD: S({ color: '#4f7f3a', roughness: 1, flatShading: true }), cypress: S({ color: '#2f6a3a', roughness: 1, flatShading: true }),
    marble: S({ color: '#fff2d8', roughness: 0.8, flatShading: true }), far: S({ color: '#9ab0c4', roughness: 1, flatShading: true }), far2: S({ color: '#b6c4d2', roughness: 1, flatShading: true }),
    shutterG: S({ color: '#2f8a5a', roughness: 0.7 }), shutterB: S({ color: '#2a6ac8', roughness: 0.7 }), glass: S({ color: '#2a4a6a', roughness: 0.15, metalness: 0.4 }),
    smoke: new T.MeshStandardMaterial({ color: '#6a6672', roughness: 1, transparent: true, opacity: 0.7, depthWrite: false, flatShading: false }),
  }; }); }

// ================================================================ FLAG TEXTURES ======================================
function flagTex(T, kind) { return cache(T, 'flag' + kind, () => canvasTex(T, 512, 320, (x, w, h) => {
  if (kind === 'hungary') { ['#d8262e', '#f6f2ea', '#2a8a46'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 3, w, h / 3 + 1); }); }
  else if (kind === 'usa') { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); }
    x.fillStyle = '#1f2f7a'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#f6f2ea'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(14 + i * 32 + (j % 2) * 16, 14 + j * 34, 6, 0, TAU); x.fill(); } }
  else { const bl = '#1660b8'; for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#f6f2ea' : bl; x.fillRect(0, i * h / 9, w, h / 9 + 1); } x.fillStyle = bl; x.fillRect(0, 0, h * 5 / 9, h * 5 / 9); x.fillStyle = '#f6f2ea'; x.fillRect(h * 2 / 9, 0, h / 9, h * 5 / 9); x.fillRect(0, h * 2 / 9, h * 5 / 9, h / 9); }
  x.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6, 0, 3, h); })); }
// a waving flag of kind 'greek' (flags.js) or 'hungary' / 'usa' (painted here)
export function flag(T, kind = 'greek', o = {}) { const F = makeFlag(T, { kind: 'greek', w: o.w ?? 1.6, h: o.h ?? 1.07, seg: [16, 8], pole: !!o.pole, seed: o.seed ?? 1, wind: o.wind ?? 1 });
  if (kind !== 'greek') { F.material.map = flagTex(T, kind); F.material.needsUpdate = true; } return F; }

// ================================================================ 1890s CROWD CARDS ==================================
// atlas 8 variants x 2 rows (0 standing / clapping, 1 cheering: hats and arms up); cell 128 x 256
const CROWD_V = [
  { body: '#2a2a3a', hat: 'boater', skirt: false }, { body: '#3a3046', hat: 'top', skirt: false }, { body: '#f2f0ea', hat: 'sailor', skirt: false }, { body: '#5a7ad8', hat: 'bigHat', skirt: '#5a7ad8', parasol: '#ff8ab0' },
  { body: '#f6f2ea', hat: 'bigHat', skirt: '#f6f2ea', parasol: '#ffd23a' }, { body: '#6a4a3a', hat: 'bowler', skirt: false }, { body: '#f6f2ea', hat: 'fez', skirt: '#ffffff', evzone: true }, { body: '#c8402e', hat: 'bigHat', skirt: '#2a3a6a' },
];
function crowdAtlas(T) { return cache(T, 'at1896', () => canvasTex(T, 1024, 512, (x) => { x.lineJoin = 'round'; x.lineCap = 'round';
  for (let v = 0; v < 8; v++) for (let row = 0; row < 2; row++) { const S = CROWD_V[v]; x.save(); x.translate(v * 128, row * 256);
    const limb = (pts) => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    const up = row === 1;
    // legs (men) or a long skirt (women)
    if (S.skirt && !S.evzone) { x.beginPath(); x.moveTo(40, 150); x.lineTo(88, 150); x.lineTo(104, 244); x.lineTo(24, 244); x.closePath(); x.fillStyle = S.skirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(70, 152, 14, 90); }
    else { limb([[54, 244], [56, 180]]); limb([[74, 244], [72, 180]]); if (S.evzone) { x.beginPath(); x.moveTo(40, 150); x.lineTo(88, 150); x.lineTo(100, 200); x.lineTo(28, 200); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(42 + i * 9, 152); x.lineTo(32 + i * 13, 198); x.lineWidth = 2; x.stroke(); } } }
    // torso
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = S.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (S.hat === 'sailor') { x.fillStyle = '#1f3f8a'; x.beginPath(); x.moveTo(40, 104); x.lineTo(88, 104); x.lineTo(64, 140); x.closePath(); x.fill(); }
    else if (!S.skirt) { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(52, 100); x.lineTo(64, 128); x.lineTo(76, 100); x.closePath(); x.fill(); x.fillStyle = '#c8202c'; x.fillRect(60, 104, 8, 22); }
    if (S.evzone) { x.fillStyle = '#1f3f8a'; x.fillRect(36, 110, 56, 30); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    // arms: holding / clapping, or up waving a hat or a handkerchief
    if (up) { limb([[40, 118], [26, 80], [22, 46]]); limb([[88, 118], [104, 80], [108, 46]]); x.fillStyle = '#ffffff'; x.fillRect(100, 30, 18, 14); x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(100, 30, 18, 14); }
    else { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 120], [84, 160], [68, 168]]); }
    if (S.parasol && !up) { x.strokeStyle = INK; x.lineWidth = 4; x.beginPath(); x.moveTo(84, 162); x.lineTo(100, 40); x.stroke(); x.beginPath(); x.moveTo(52, 52); x.quadraticCurveTo(100, -10, 148, 52); x.quadraticCurveTo(124, 40, 100, 52); x.quadraticCurveTo(76, 40, 52, 52); x.closePath(); x.fillStyle = S.parasol; x.fill(); x.lineWidth = 5; x.stroke(); }
    // head
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 12, 86, 4.5, 6, 0, 0, TAU); x.fill(); }
    x.lineWidth = 4; x.beginPath(); if (up) { x.ellipse(64, 103, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else { x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); }
    if (v % 3 === 1 && !S.skirt) { x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(64, 96, 14, 4, 0, 0, TAU); x.fill(); }   // moustache
    // hats
    x.lineWidth = 5; x.strokeStyle = INK;
    const hatY = up ? 0 : 0;
    if (S.hat === 'boater') { x.fillStyle = '#e8c878'; x.fillRect(26, 58 + hatY, 76, 8); x.strokeRect(26, 58 + hatY, 76, 8); x.fillRect(40, 40 + hatY, 48, 20); x.strokeRect(40, 40 + hatY, 48, 20); x.fillStyle = '#c8202c'; x.fillRect(40, 50 + hatY, 48, 6); }
    if (S.hat === 'top') { x.fillStyle = '#1e1c22'; x.fillRect(30, 58, 68, 8); x.strokeRect(30, 58, 68, 8); x.fillRect(42, 14, 44, 46); x.strokeRect(42, 14, 44, 46); }
    if (S.hat === 'bowler') { x.fillStyle = '#2a2628'; x.beginPath(); x.ellipse(64, 56, 30, 24, 0, Math.PI, 0); x.fill(); x.stroke(); x.fillRect(28, 56, 72, 6); }
    if (S.hat === 'sailor') { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(64, 56, 34, 10, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#1f3f8a'; x.fillRect(46, 50, 36, 6); }
    if (S.hat === 'bigHat') { x.fillStyle = S.skirt === '#f6f2ea' ? '#f2d6e0' : '#f6e8c8'; x.beginPath(); x.ellipse(64, 58, 48, 11, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 50, 24, 16, 0, Math.PI, 0); x.fill(); x.stroke(); x.fillStyle = '#ff5a8a'; x.beginPath(); x.arc(84, 46, 8, 0, TAU); x.fill(); }
    if (S.hat === 'fez') { x.fillStyle = '#d8262a'; x.beginPath(); x.moveTo(44, 60); x.lineTo(84, 60); x.lineTo(78, 34); x.lineTo(50, 34); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#1a1414'; x.lineWidth = 4; x.beginPath(); x.moveTo(78, 36); x.quadraticCurveTo(100, 50, 94, 80); x.stroke(); }
    if (up && (S.hat === 'boater' || S.hat === 'top' || S.hat === 'bowler')) { x.save(); x.translate(4, -6); x.restore(); }
    x.restore(); } })); }
function crowdCards(T, list) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 1.0 - aCell.y)) * vec2(0.125, 0.5);'); };
  m.customProgramCacheKey = () => 'crowd1896';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), S = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, cheer = 0) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, -40);
    list.forEach((p, i) => { const up = p.c < cheer ? 1 : 0, j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.14 : Math.sin(t * 1.4 * p.f + p.ph) * 0.01;
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z); E.set(0, yaw, Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * up)); Q.setFromEuler(E);
      P.set(p.x, p.y + j, p.z); const s = dc < 4 ? 1e-4 : p.s; S.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, S); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, up); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  return mesh; }

// ================================================================ PIECES =============================================
export const sandY = (z) => (z < -12 ? -1.3 : z < 26 ? lerp(-1.3, 1.9, sstep(-12, 26, z) * 0.6 + clamp((z + 12) / 38) * 0.4) : 1.9) + 0.45 * sstep(-8, 1, z);   // +0.45 lifts the dry beach out of the sea (lead, 11 Dec)
function house(T, k, M, r, w, d, st, pi, p) { const g = k.group(0, 0, 0, 0, p), H = 3.4 * st;
  k.box(w, H, d, M.pl[pi % M.pl.length], 0, H / 2, 0, { p: g, r: 0.04, uv: 2.5 }); k.box(w + 0.3, 0.3, d + 0.3, M.white, 0, H + 0.15, 0, { p: g, r: 0.03 });
  if (r() < 0.6) { const s = new T.Shape(); s.moveTo(-d / 2 - 0.3, 0); s.lineTo(d / 2 + 0.3, 0); s.lineTo(0, 1.4); s.closePath(); k.ext(s, w + 0.4, M.roof, 0, H + 0.3, 0, { p: g, bevel: 0.02, rot: [0, Math.PI / 2, 0] }); }
  else { for (let i = 0; i < Math.floor(w / 0.7); i++) k.box(0.18, 0.5, 0.18, M.white, -w / 2 + 0.35 + i * 0.7, H + 0.55, d / 2 - 0.1, { p: g, r: 0.02 }); k.box(w, 0.12, 0.2, M.white, 0, H + 0.85, d / 2 - 0.1, { p: g, r: 0.02 }); }
  const shut = r() < 0.5 ? M.shutterG : M.shutterB, nw = Math.max(1, Math.floor(w / 1.6));
  for (let s = 0; s < st; s++) for (let i = 0; i < nw; i++) { const x = -w / 2 + (i + 0.5) * w / nw, y = s * 3.4 + (s ? 1.9 : 1.6), win = s === 0 && i === Math.floor(nw / 2);
    k.box(win ? 1.0 : 0.8, win ? 2.3 : 1.5, 0.08, M.glass, x, win ? 1.15 : y, d / 2 + 0.02, { p: g, r: 0.01 });
    k.box(win ? 1.2 : 1.0, 0.16, 0.14, M.white, x, (win ? 2.35 : y + 0.85), d / 2 + 0.06, { p: g, r: 0.02 });
    for (const sd of [-1, 1]) k.box(0.42, win ? 2.2 : 1.45, 0.06, shut, x + sd * (win ? 0.74 : 0.62), win ? 1.15 : y, d / 2 + 0.05, { p: g, r: 0.01 });
    if (s === 1 && r() < 0.6) { k.box(1.3, 0.1, 0.6, M.white, x, y - 0.85, d / 2 + 0.3, { p: g, r: 0.02 }); for (let b = 0; b < 6; b++) k.cyl(0.015, 0.015, 0.8, M.iron, x - 0.6 + b * 0.24, y - 0.4, d / 2 + 0.58, { p: g, seg: 5 }); k.box(1.3, 0.04, 0.04, M.iron, x, y, d / 2 + 0.58, { p: g, r: 0 }); } }
  return g; }
function sailShip(T, k, M, p, s = 1) { const g = k.group(0, 0, 0, 0, p); const hullC = M.black;
  k.box(14 * s, 2.2 * s, 3.6 * s, hullC, 0, 0.4 * s, 0, { p: g, r: 0.4 * s }); k.box(14 * s, 0.35 * s, 3.7 * s, M.white, 0, 1.25 * s, 0, { p: g, r: 0.1 }); k.box(13 * s, 0.25 * s, 3.65 * s, M.hullR, 0, -0.45 * s, 0, { p: g, r: 0.1 });
  for (const [x, h] of [[-3.5, 13], [2, 15], [6, 10]]) { k.cyl(0.14 * s, 0.18 * s, h * s, M.wood, x * s, (1.4 + h / 2) * s, 0, { p: g, seg: 8 }); for (const y of [0.45, 0.75]) k.cyl(0.07 * s, 0.07 * s, 4.4 * s * (1.1 - y), M.wood, x * s, (1.4 + h * y) * s, 0, { p: g, seg: 6, rot: [Math.PI / 2, 0, 0] }); }
  k.tube([[-7 * s, 1.4 * s, 0], [-3.5 * s, 14.4 * s, 0], [2 * s, 16.4 * s, 0], [6 * s, 11.4 * s, 0], [9 * s, 2.5 * s, 0]], 0.03 * s, M.iron, { p: g, segs: 30, radial: 4 });
  return g; }
function temple(T, k, M, p) { const g = k.group(0, 0, 0, 0, p), L = 30, Wd = 14, ch = 6;
  for (let i = 0; i < 3; i++) k.box(L + 2 - i * 0.7, 0.4, Wd + 2 - i * 0.7, M.marble, 0, 0.2 + i * 0.4, 0, { p: g, r: 0 });
  for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) k.cyl(0.55, 0.62, ch, M.marble, -L / 2 + 1 + i * (L - 2) / 7, 1.2 + ch / 2, sd * (Wd / 2 - 0.8), { p: g, seg: 8 });
  for (let i = 1; i < 4; i++) for (const sd of [-1, 1]) k.cyl(0.55, 0.62, ch, M.marble, sd * (L / 2 - 1), 1.2 + ch / 2, -Wd / 2 + 0.8 + i * (Wd - 1.6) / 4, { p: g, seg: 8 });
  k.box(L, 1.4, Wd, M.marble, 0, 1.2 + ch + 0.7, 0, { p: g, r: 0 });
  { const s = new T.Shape(); s.moveTo(-Wd / 2, 0); s.lineTo(Wd / 2, 0); s.lineTo(0, 2.2); s.closePath(); k.ext(s, L, M.marble, 0, 1.2 + ch + 1.4, 0, { p: g, bevel: 0, rot: [0, Math.PI / 2, 0] }); }
  k.box(L - 6, ch * 0.8, Wd - 5, M.marble, 0, 1.2 + ch * 0.4, 0, { p: g, r: 0 });
  return g; }
function ridge(T, { R = 400, a0 = -0.9, a1 = 0.9, h = 60, depth = 120, seed = 1, color = '#8a9a7a', top = null, n = 90, jag = 0.5, y0 = -4 } = {}) {
  const rows = 6, pos = [], col = [], idx = [], c0 = new T.Color(color), c1 = new T.Color(top || color), c = new T.Color(), r = K.rng(seed), o = r() * 100;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), v = j / rows, rad = R + (v - 0.5) * depth;
    const prof = 0.45 + 0.55 * (vnoise(u * 6 + o, 3.3) * 0.7 + vnoise(u * 14 + o, 1.3) * 0.3) + jag * 0.25 * (vnoise(u * 40 + o, 1.1) - 0.5), edge = sstep(0, 0.12, u) * sstep(1, 0.88, u), hh = h * prof * Math.pow(Math.sin(Math.PI * v), 0.65) * (0.35 + 0.65 * edge);
    pos.push(Math.sin(a) * rad, y0 + hh, Math.cos(a) * rad); c.copy(c0).lerp(c1, clamp(hh / h)); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, cc = a + n + 1, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide })); m.userData.keep = true; m.userData.noFit = true; m.userData.noCheck = true; m.userData.inkClass = 'silhouette'; m.castShadow = false; return m; }

// ================================================================ THE BAY ============================================
export function bayOfZea(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'bayOfZea'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 18);
  const skip = [], upd = [];
  // ---- the sea, the spray ----
  const SEA = seaMesh(T); root.add(SEA); skip.push(SEA);
  const FAR = new T.Mesh(new T.RingGeometry(880, 5000, 64, 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1858b8', roughness: 0.4 })); FAR.position.y = -0.02; FAR.userData.keep = FAR.userData.noFit = FAR.userData.noCheck = true; FAR.userData.inkClass = 'occluder'; root.add(FAR); skip.push(FAR);
  const SPRAY = sprayMesh(T); root.add(SPRAY); skip.push(SPRAY);
  // ---- the beach: sand rising from the water to the promenade; darker wet sand by the waterline ----
  { const nx = 120, nz = 60, g = new T.PlaneGeometry(700, 52, nx, nz).rotateX(-Math.PI / 2); g.translate(0, 0, 13); const P = g.attributes.position, col = new Float32Array(P.count * 3), uv = g.attributes.uv;
    const dry = new T.Color('#ffffff'), wet = new T.Color('#c9a878'), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = sandY(z) + (vnoise(x * 0.15, z * 0.3) - 0.5) * 0.12 * sstep(2, 8, z); P.setY(i, y); cc.copy(dry).lerp(wet, sstep(0.55, -0.1, y)); col.set([cc.r, cc.g, cc.b], i * 3); uv.setXY(i, x / 4, z / 4); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = k.mesh(g, M.sand, 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true }); m.userData.noCheck = true; }
  // seaweed and pebbles along the tide line, footprints
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 80, z = 0.8 + r() * 2.5; k.sph(0.05 + r() * 0.08, r() < 0.5 ? M.rockD : M.greenD, x, sandY(z) + 0.02, z, { s: [1.4, 0.4, 1], cast: false }); }
  // promenade + sea wall, steps down to the beach
  k.box(700, 2.4, 2.2, M.stone, 0, 0.9, 27.6, { r: 0.02, uv: 1.5 }); k.box(700, 0.3, 10, M.stone, 0, 2.05, 33, { r: 0.02, uv: 2, cast: false, cls: 'silhouette' });
  for (let x = -60; x <= 60; x += 2.2) k.cyl(0.07, 0.07, 0.9, M.white, x, 2.65, 28.5, { seg: 8 }); k.box(120, 0.08, 0.1, M.white, 0, 3.12, 28.5, { r: 0.02 });
  for (let x = -60; x <= 60; x += 14) { const g = k.group(x, 2.2, 29.6, 0); k.cyl(0.06, 0.09, 4.2, M.iron, 0, 2.1, 0, { p: g, seg: 8 }); k.sph(0.22, M.cream, 0, 4.35, 0, { p: g }); }
  // ---- the houses along the promenade, then the town climbing toward the hill ----
  { let x = -70; let i = 0; while (x < 70) { const w = 6 + r() * 4, d = 7, st = 2 + (r() < 0.4 ? 1 : 0); const h = house(T, k, M, r, w, d, st, i, root); h.position.set(x + w / 2, 2.2, 40 + r() * 1.5); x += w + 0.4; i++; } }
  { const gw = [], gr = []; for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 520, z = 55 + r() * 330, ww = 6 + r() * 8, dd = 6 + r() * 8, hh = 5 + r() * 6; if (Math.hypot(x - 70, z - 430) < 90) continue; const y0 = 2 + Math.max(0, z - 55) * 0.08;
      const b = new T.BoxGeometry(ww, hh, dd); b.translate(x, y0 + hh / 2, z); gw.push(b.toNonIndexed()); const rf = new T.ConeGeometry(Math.max(ww, dd) * 0.72, 2.2, 4, 1); rf.rotateY(Math.PI / 4); rf.scale(ww / Math.max(ww, dd), 1, dd / Math.max(ww, dd)); rf.translate(x, y0 + hh + 1.1, z); gr.push(rf.toNonIndexed()); }
    const strip = (gs) => gs.map(g => { for (const kk of Object.keys(g.attributes)) if (kk !== 'position' && kk !== 'normal') g.deleteAttribute(kk); return g; });
    for (const [gs, c] of [[gw, '#f4ead8'], [gr, '#d27a58']]) { const mm = new T.Mesh(mergeG(T, strip(gs)), new T.MeshStandardMaterial({ color: c, roughness: 0.9 })); mm.userData.keep = mm.userData.noFit = mm.userData.noCheck = true; mm.castShadow = false; root.add(mm); }
    for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 460, z = 60 + r() * 300; const c = new T.Mesh(new T.ConeGeometry(1.8, 10 + r() * 6, 7), M.cypress); c.position.set(x, 2 + Math.max(0, z - 55) * 0.08 + 6, z); c.userData.keep = c.userData.noFit = c.userData.noCheck = true; c.userData.inkClass = 'silhouette'; c.castShadow = false; root.add(c); } }
  // the temple hill (an Acropolis-like rock with a temple on it), far off over the town
  { const g = k.group(70, 0, 430, 0.2); const hill = new T.CylinderGeometry(55, 95, 60, 11, 3), P = hill.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), j = 1 + (vnoise(P.getX(i) * 0.05, P.getZ(i) * 0.05) - 0.5) * 0.35 * (y < 25 ? 1 : 0.4); P.setX(i, P.getX(i) * j); P.setZ(i, P.getZ(i) * j * 0.55); P.setY(i, y + (y < 25 ? (vnoise(i, 2) - 0.5) * 8 : 0)); }
    hill.computeVertexNormals(); k.mesh(hill, M.hill, 0, 30, 0, { ink: 'none', p: g, cls: 'silhouette', cast: false }); k.box(80, 5, 30, M.stone, 4, 60, -3, { p: g, r: 0, uv: 4, cast: false });
    const tp = temple(T, k, M, g); tp.position.set(4, 62.5, -3); tp.scale.setScalar(1.6); }
  root.add(ridge(T, { R: 1300, a0: -0.75, a1: 0.85, h: 280, depth: 400, seed: 21, color: '#9aa8c0', top: '#b8c0d0', jag: 0.8 }));
  root.add(ridge(T, { R: 800, a0: -1.0, a1: -0.2, h: 140, depth: 200, seed: 23, color: '#9aa86a', top: '#b8b88a', jag: 0.6 }));
  // ---- headlands: rocky arms either side of the bay with houses, a lighthouse on the right one ----
  for (const sd of [-1, 1]) { const g = k.group(sd * 150, 0, -40, 0); const pts = []; for (let i = 0; i < 14; i++) { const zz = 40 - i * 16, w = 50 - i * 2.4; pts.push([zz, w]); }
    for (const [zz, w] of pts) { const rk = new T.IcosahedronGeometry(1, 1), P = rk.attributes.position; for (let i = 0; i < P.count; i++) { const n = 0.8 + 0.4 * h01(i * 3.3 + zz); P.setXYZ(i, P.getX(i) * n, P.getY(i) * n, P.getZ(i) * n); } rk.computeVertexNormals();
      const m = k.mesh(rk, (zz / 16) % 2 ? M.rock : M.rockD, -sd * 4, 2, zz, { p: g, s: [w * 0.5, 10 + h01(zz) * 8, 12], cast: false, cls: 'silhouette', ink: 'none' }); m.userData.noFit = true;
      k.mesh(new T.IcosahedronGeometry(1, 0), M.scrub, -sd * 4 + (h01(zz * 2) - 0.5) * 10, 11 + h01(zz) * 6, zz, { p: g, s: [w * 0.35, 4, 9], cast: false, cls: 'silhouette', ink: 'none' }); }
    for (let i = 0; i < 18; i++) { const zz = 30 - r() * 150, x = -sd * (r() * 18 - 2); const h = house(T, k, M, r, 5 + r() * 3, 5, 1 + (r() < 0.3 ? 1 : 0), i + 3, g); h.position.set(x, 12 + r() * 4, zz); h.rotation.y = -sd * Math.PI / 2; h.scale.setScalar(1.3); }
    if (sd > 0) { const lh = k.group(-4, 12, -165, 0, g); k.cyl(1.6, 2.2, 12, M.white, 0, 6, 0, { p: lh, seg: 14 }); k.cyl(1.8, 1.8, 0.4, M.redD, 0, 12.2, 0, { p: lh, seg: 14 }); k.cyl(1.2, 1.2, 1.8, M.glass, 0, 13.3, 0, { p: lh, seg: 14 }); k.cyl(0.2, 1.5, 1.4, M.redD, 0, 14.9, 0, { p: lh, seg: 14 }); for (let y = 2; y < 11; y += 3) k.cyl(1.95 - y * 0.03, 2.05 - y * 0.03, 0.9, M.red, 0, y, 0, { p: lh, seg: 14 }); } }
  // moored sailing ships and fishing boats near the headlands
  for (const [x, z, ry, s] of [[-105, -30, 0.3, 1.2], [-118, -70, -0.2, 1.0], [112, -55, 2.9, 1.1], [95, -20, 3.3, 0.9]]) { const sp = sailShip(T, k, M, root, s); sp.position.set(x, 0, z); sp.rotation.y = ry; sp.userData.keep = true; upd.push((t) => { sp.position.y = Math.sin(t * 0.8 + x) * 0.15; sp.rotation.z = Math.sin(t * 0.6 + z) * 0.03; }); }
  for (let i = 0; i < 6; i++) { const g = k.group(-40 + i * 16 + r() * 6, 0, -6 - r() * 10, r() * TAU); g.userData.keep = true; k.box(3.2, 0.5, 1.1, i % 2 ? M.blue : M.white, 0, 0.1, 0, { p: g, r: 0.2 }); k.box(3.0, 0.12, 1.0, M.deck, 0, 0.34, 0, { p: g, r: 0.03 }); const ph = r() * 7; upd.push((t) => { g.position.y = seaH(g.position.x, g.position.z, t) * 0.8; g.rotation.z = Math.sin(t * 1.3 + ph) * 0.06; }); }
  // ---- the finish: two tall flag poles with Greek flags, a rope with blue-white pennants between them, a FINISH banner ----
  const FIN = V(0, sandY(4.5), 4.5), flags = [];
  const pole = (x, z, h, kind = 'greek', s = 1) => { const y0 = sandY(z), g = k.group(x, y0, z, 0); k.cyl(0.06, 0.09, h, M.white, 0, h / 2, 0, { p: g, seg: 10 }); for (let y = 0.4; y < h - 0.4; y += 0.9) k.cyl(0.095, 0.095, 0.3, M.blue, 0, y, 0, { p: g, seg: 10 }); k.sph(0.13, M.gold, 0, h + 0.1, 0, { p: g });
    const F = flag(T, kind, { w: 1.7 * s, h: 1.13 * s, seed: x * 0.7 + z }); F.root.position.set(0.05, h - 0.05, 0); g.add(F.root); g.userData.keep = true; flags.push(F); return g; };
  pole(-5, 4.5, 6.5); pole(5, 4.5, 6.5);
  const pennants = []; const ropeLine = (x0, x1, z, y, sag, col) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([lerp(x0, x1, u), y - sag * Math.sin(Math.PI * u), z]); } k.tube(pts, 0.02, col || M.rope, { segs: 48, radial: 5 });
    for (let i = 1; i < 24; i++) { const u = i / 24; pennants.push({ x: lerp(x0, x1, u), y: y - sag * Math.sin(Math.PI * u), z, c: i % 2 }); } };
  ropeLine(-5, 5, 4.5, sandY(4.5) + 5.6, 0.7);
  { const bt = canvasTex(T, 1024, 220, (x, w, h) => { x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1660b8'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26); x.font = '800 150px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = '#0c2a5a'; x.strokeText('FINISH', w / 2, h / 2 + 6); x.fillStyle = '#1660b8'; x.fillText('FINISH', w / 2, h / 2 + 6); });
    const b = k.mesh(new T.PlaneGeometry(6.4, 1.38, 12, 2), new T.MeshStandardMaterial({ map: bt, roughness: 0.9, side: T.DoubleSide }), 0, sandY(4.5) + 4.2, 4.5, { ink: 'none', cast: true }); b.rotation.y = Math.PI; b.userData.keep = true; const bp = Float32Array.from(b.geometry.attributes.position.array);
    upd.push((t) => { const P = b.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = bp[i * 3]; P.setZ(i, Math.sin(t * 3 + x * 0.9) * 0.08 * (1 - Math.abs(x) / 3.4)); } P.needsUpdate = true; b.geometry.computeVertexNormals(); });
    for (const sd of [-1, 1]) k.tube([[sd * 3.2, sandY(4.5) + 4.9, 4.5], [sd * 5, sandY(4.5) + 5.5, 4.5]], 0.015, M.rope, { segs: 6, radial: 4 }); }
  // the crowd rope: low posts and a sagging rope along z = 6.2, with a gap at the finish
  for (const [x0, x1] of [[-18, -5.5], [5.5, 40]]) { for (let x = x0; x <= x1 + 0.01; x += 2.5) { const g = k.group(x, sandY(6.2), 6.2, 0); k.cyl(0.05, 0.06, 1.0, M.white, 0, 0.5, 0, { p: g, seg: 8 }); k.sph(0.07, M.blue, 0, 1.02, 0, { p: g }); }
    for (let x = x0; x < x1 - 0.1; x += 2.5) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([x + 2.5 * u, sandY(6.2) + 0.95 - 0.12 * Math.sin(Math.PI * u), 6.2]); } k.tube(pts, 0.018, M.red, { segs: 12, radial: 4 }); } }
  // bunting strings over the crowd and along the promenade
  for (const [x0, x1, z, y, sag] of [[-30, -6, 8, sandY(8) + 4.8, 0.9], [6, 30, 8, sandY(8) + 4.8, 0.9], [-40, 40, 28.5, 7.2, 1.4]]) ropeLine(x0, x1, z, y, sag, M.iron);
  for (let x = -30; x <= 30; x += 12) if (Math.abs(x) > 5) pole(x, 8, 5.2, 'greek', 0.8);
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.2, 0, 0, 0.2, 0, 0, 0, -0.42, 0], 3)); g.computeVertexNormals();
    const pm = new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 0.8 }); const im = new T.InstancedMesh(g, pm, pennants.length); im.castShadow = false; im.userData.noCheck = im.userData.noFit = true; im.userData.keep = true;
    const cb = new T.Color('#1660b8'), cw = new T.Color('#f8f6f0'); pennants.forEach((p, i) => im.setColorAt(i, p.c ? cb : cw)); root.add(im);
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1);
    upd.push((t) => { pennants.forEach((p, i) => { E.set(Math.sin(t * 5 + p.x * 0.8) * 0.35 + 0.25, 0, Math.sin(t * 3.3 + p.x) * 0.1); Q.setFromEuler(E); P.set(p.x, p.y, p.z); M4.compose(P, Q, S); im.setMatrixAt(i, M4); }); im.instanceMatrix.needsUpdate = true; }); }
  // grandstand with a striped awning (z 14-22), the judges' table at the finish, the bandstand
  { const g = k.group(16, sandY(15), 15, 0); for (let i = 0; i < 6; i++) k.box(22, 0.3, 1.1, M.wood, 0, 0.5 + i * 0.55, i * 1.1, { p: g, r: 0.02, uv: 1.5 }); for (let i = 0; i < 6; i++) k.box(22, 0.5 + i * 0.55, 0.1, M.white, 0, (0.5 + i * 0.55) / 2, i * 1.1 - 0.5, { p: g, r: 0 });
    for (const x of [-11, -5.5, 0, 5.5, 11]) k.cyl(0.08, 0.08, 6, M.white, x, 3, 6, { p: g, seg: 8 });
    const aw = canvasTex(T, 512, 64, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#1660b8' : '#f8f6f0'; x.fillRect(i * w / 16, 0, w / 16, h); } });
    aw.wrapS = T.RepeatWrapping; aw.repeat.set(3, 1); const a = k.mesh(new T.PlaneGeometry(23, 7.5), new T.MeshStandardMaterial({ map: aw, roughness: 0.9, side: T.DoubleSide }), 0, 5.7, 2.6, { p: g, ink: 'none', cls: 'silhouette' }); a.rotation.x = -Math.PI / 2 + 0.18;
    for (let i = 0; i < 24; i++) { const s = new T.Shape(); s.moveTo(-0.48, 0); s.lineTo(0.48, 0); s.lineTo(0, -0.4); s.closePath(); k.ext(s, 0.01, i % 2 ? M.blue : M.white, -11.5 + i * 1.0, 5.05, -1.05, { p: g, bevel: 0, ink: 'none' }); } }
  { const g = k.group(-7.5, sandY(6.5), 6.6, 0.15); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.04, 0.04, 0.76, M.wood, sx * 0.9, 0.38, sz * 0.35, { p: g, seg: 6 }); k.box(2.0, 0.06, 0.9, M.wood, 0, 0.78, 0, { p: g, r: 0.01 }); k.box(2.05, 0.35, 0.92, M.blue, 0, 0.64, 0, { p: g, r: 0.01 }); k.box(0.3, 0.2, 0.2, M.brass, 0.5, 0.9, 0, { p: g, r: 0.03 }); }
  const BAND = V(-15, sandY(11) + 0.5, 11);
  { const g = k.group(BAND.x, sandY(11), BAND.z, 0); k.cyl(3.0, 3.1, 0.5, M.white, 0, 0.25, 0, { p: g, seg: 8 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + TAU / 16; k.cyl(0.07, 0.07, 3.2, M.white, Math.cos(a) * 2.85, 2.1, Math.sin(a) * 2.85, { p: g, seg: 8 }); }
    k.cyl(0.15, 3.4, 1.6, M.red, 0, 4.5, 0, { p: g, seg: 8 }); k.sph(0.18, M.gold, 0, 5.4, 0, { p: g }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box(0.5, 0.35, 0.04, i % 2 ? M.blue : M.white, Math.cos(a) * 3.0, 3.55, Math.sin(a) * 3.0, { p: g, r: 0, rot: [0, -a + Math.PI / 2, 0] }); } }
  // a short jetty out into the water (for boarding)
  const JET = V(-24, 0.9, -14);
  { for (let z = 1; z >= -14; z -= 0.9) k.box(2.2, 0.12, 0.8, M.deck, -24, Math.max(sandY(z) + 0.2, 0.9), z, { r: 0.01 }); for (let z = 1; z >= -14; z -= 3) for (const sd of [-1, 1]) k.cyl(0.12, 0.12, 3, M.wood, -24 + sd * 1.0, -0.6, z, { seg: 8 }); }
  // ---- the crowd: card people on the sand behind the rope and on the grandstand ----
  const list = []; for (let row = 0; row < 7; row++) for (let x = -40; x <= 40; x += 0.8) { if (Math.abs(x) < 5.2 && row < 3) continue; if (x < -18.5) continue; if (x > 4.5 && row > 3) continue; if (Math.hypot(x - BAND.x, 7.2 + row * 1.0 - BAND.z) < 3.8) continue; if (r() > 0.85) continue;
    const z = 7.2 + row * 1.0 + (r() - 0.5) * 0.4; list.push({ x: x + (r() - 0.5) * 0.4, y: sandY(z), z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95 + r() * 0.12, flip: r() < 0.5 }); }
  for (let i = 0; i < 6; i++) for (let x = 5.5; x <= 26.5; x += 0.72) { if (r() > 0.88) continue; list.push({ x: x + (r() - 0.5) * 0.15, y: sandY(15) + 0.65 + i * 0.55, z: 15 + i * 1.1, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.95, flip: r() < 0.5 }); }
  for (let x = -60; x <= 60; x += 1.3) if (r() < 0.7) list.push({ x, y: 2.2, z: 31 + r() * 2.5, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.8, c: r(), s: 1, flip: r() < 0.5 });
  const CROWD = crowdCards(T, list); root.add(CROWD); skip.push(CROWD);
  // ---- gulls ----
  const gulls = []; { const gm = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: T.DoubleSide }), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.5, 0.12, 0.1, 0, 0, 0.3, 0, 0, 0, -0.5, 0.12, 0.1, 0, 0, 0.3], 3)); wg.computeVertexNormals();
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(wg, gm); m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.castShadow = false; root.add(m); gulls.push({ m, cx: (r() - 0.5) * 80, cz: -20 - r() * 80, R: 6 + r() * 10, y: 9 + r() * 8, w: 0.25 + r() * 0.2, ph: r() * TAU }); } }
  mergeStatic(T, root);
  root.updateMatrixWorld(true);
  const marks = { boat: V(0, 0, -95), shore: V(0, 0, 0), finish: FIN, finishL: V(-5, sandY(4.5), 4.5), finishR: V(5, sandY(4.5), 4.5), judges: V(-7.5, sandY(5.6), 5.6), band: BAND, crowd: V(0, sandY(8), 8), jetty: JET, beachYou: V(2.5, sandY(2), 2) };
  const sOpt = (s) => ({ seaAmp: s && s.seaAmp, rogue: s && s.rogue });
  root.userData = { kind: 'bayOfZea', skipTone: skip, fog: ['#d6e4f2', 160, 2200], marks, cams: { wide: { p: V(-6, 5, -40), l: V(8, 6, 40) } }, cam: null, sea: SEA,
    seaH: (x, z, t, s) => seaH(x, z, t, sOpt(s)), surf: (x, z, t, s) => seaSurf(x, z, t, sOpt(s)),
    update: (t, s = {}) => { const c = s.seaC || marks.boat, cx = Math.round(c.x / 0.3) * 0.3, cz = Math.round(c.z / 0.3) * 0.3, so = sOpt(s);
      SEA.userData.update(t, cx, cz, so); const cam = root.userData.cam, camL = cam ? root.worldToLocal(cam.position.clone()) : null; SPRAY.visible = s.spray !== false; if (SPRAY.visible) SPRAY.userData.update(t, cx, cz, so, camL);
      const ch = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd ?? 0.35); CROWD.visible = !s.crowdOff; CROWD.userData.update(t, cam ? cam.position : null, ch);
      for (const F of flags) F.update(t); for (const f of upd) f(t);
      for (const G of gulls) { const a = t * G.w + G.ph; G.m.position.set(G.cx + Math.cos(a) * G.R, G.y + Math.sin(t * 0.7 + G.ph) * 0.8, G.cz + Math.sin(a) * G.R); G.m.rotation.set(0, -a, 0); const fl = Math.sin(t * 6 + G.ph) * 0.5; G.m.scale.set(1.4, 1.4 + fl, 1.4); } } };
  return root; }
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
function mergeG(T, gs) { return mergeGeometries(gs, false); }

// ================================================================ THE STEAM LAUNCH ===================================
export const DECK = 0.78;
export function steamLaunch(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'steamLaunch'; const body = new T.Group(); root.add(body); const k = makeKit(T, body);
  const L = 10, B = 2.5;
  // hull: a lathe-like loft (pointed bow at +z, round stern at -z), white with a red boot top and a gold line
  { const prof = (u) => { const z = lerp(-L / 2, L / 2, u), w = u > 0.6 ? B / 2 * Math.sqrt(Math.max(0, 1 - ((u - 0.6) / 0.4) ** 1.6)) : B / 2 * Math.sqrt(Math.max(0.04, 1 - ((0.25 - Math.min(u, 0.25)) / 0.25) ** 2 * 0.55)); return [z, w]; };
    const nU = 40, nV = 10, pos = [], idx = []; for (let i = 0; i <= nU; i++) { const [z, w] = prof(i / nU); for (let j = 0; j <= nV; j++) { const a = j / nV * Math.PI, sx = Math.cos(a), sy = Math.sin(a); pos.push(sx * w, DECK - 0.05 - sy * (DECK + 0.25) * (0.7 + 0.3 * Math.sin(Math.PI * i / nU)), z); } }
    for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const a = i * (nV + 1) + j, b = a + 1, c = a + nV + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const col = new Float32Array(pos.length), wC = new T.Color('#fbfaf4'), rC = new T.Color('#c8262a'), gC = new T.Color('#e8b440'), bC = new T.Color('#1c64c8'); for (let i = 0; i < pos.length / 3; i++) { const y = pos[i * 3 + 1], c = y < 0.02 ? rC : y < 0.14 ? wC : y < 0.22 ? gC : y > DECK - 0.22 ? bC : wC; col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); k.mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, side: T.DoubleSide }), 0, 0, 0, { ink: 'cyl' });
    // deck: planked, inset
    const s = new T.Shape(); for (let i = 0; i <= nU; i++) { const [z, w] = prof(i / nU); s.lineTo(w * 0.96, z); } for (let i = nU; i >= 0; i--) { const [z, w] = prof(i / nU); s.lineTo(-w * 0.96, z); }
    const dm = k.ext(s, 0.06, M.deck, 0, DECK - 0.03, 0, { rot: [Math.PI / 2, 0, 0], bevel: 0 }); dm.userData.noCheck = true;
    // gunwale rail cap (a thin tube round the deck edge), stanchions and a rope rail at 0.55 m
    const rim = []; for (let i = 0; i <= nU; i++) { const [z, w] = prof(i / nU); rim.push([w, DECK + 0.02, z]); } for (let i = nU; i >= 0; i--) { const [z, w] = prof(i / nU); rim.push([-w, DECK + 0.02, z]); }
    k.tube(rim, 0.05, M.wood, { segs: 160, radial: 6, closed: true });
    for (let i = 2; i < nU - 3; i += 4) { const [z, w] = prof(i / nU); for (const sd of [-1, 1]) k.cyl(0.02, 0.02, 0.5, M.brass, sd * w * 0.97, DECK + 0.27, z, { seg: 6 }); }
    for (const sd of [-1, 1]) { const pts = []; for (let i = 2; i < nU - 2; i++) { const [z, w] = prof(i / nU); pts.push([sd * w * 0.97, DECK + 0.5, z]); } k.tube(pts, 0.014, M.rope, { segs: 60, radial: 4 }); } }
  // cabin aft with portholes and a canvas canopy, a funnel midships, the boiler casing, a wheel, a life ring
  k.box(1.6, 1.0, 2.2, M.wood, 0, DECK + 0.5, -2.8, { r: 0.05, uv: 1 }); k.box(1.8, 0.1, 2.4, M.white, 0, DECK + 1.04, -2.8, { r: 0.03 });
  for (const sd of [-1, 1]) for (const z of [-3.4, -2.2]) { k.cyl(0.12, 0.12, 0.04, M.brass, sd * 0.81, DECK + 0.6, z, { seg: 12, rot: [0, 0, Math.PI / 2] }); k.cyl(0.09, 0.09, 0.05, M.glass, sd * 0.82, DECK + 0.6, z, { seg: 12, rot: [0, 0, Math.PI / 2] }); }
  k.box(1.1, 0.8, 1.2, M.black, 0, DECK + 0.4, 0.6, { r: 0.04 }); k.cyl(0.26, 0.28, 2.4, M.black, 0, DECK + 1.6, 0.6, { seg: 18 }); k.cyl(0.29, 0.29, 0.35, M.red, 0, DECK + 2.35, 0.6, { seg: 18 }); k.cyl(0.32, 0.29, 0.1, M.black, 0, DECK + 2.82, 0.6, { seg: 18 });
  k.cyl(0.06, 0.06, 0.5, M.brass, 0.35, DECK + 1.1, 0.6, { seg: 8 }); k.sph(0.08, M.brass, 0.35, DECK + 1.4, 0.6, {});
  { const wh = k.group(0, DECK + 1.15, -1.55, 0); k.mesh(new T.TorusGeometry(0.3, 0.025, 6, 20), M.wood, 0, 0, 0, { p: wh, ink: 'none' }); for (let i = 0; i < 4; i++) k.box(0.6, 0.025, 0.025, M.wood, 0, 0, 0, { p: wh, r: 0, rot: [0, 0, i * Math.PI / 4] }); k.cyl(0.04, 0.04, 0.5, M.wood, 0, -0.35, 0, { p: wh, seg: 6 }); }
  { const lr = k.mesh(new T.TorusGeometry(0.28, 0.07, 8, 20), M.white, -0.8, DECK + 0.7, -1.4, { rot: [0, Math.PI / 2, 0], ink: 'none' }); void lr; for (let i = 0; i < 4; i++) k.box(0.05, 0.16, 0.16, M.red, -0.83, DECK + 0.7 + Math.sin(i * Math.PI / 2) * 0.28, -1.4 + Math.cos(i * Math.PI / 2) * 0.28, { r: 0.01 }); }
  // a little bow name board, coal sacks, a coiled rope, benches along the sides
  k.box(0.05, 0.22, 1.2, M.white, 1.05, DECK - 0.18, 3.0, { r: 0.01 }); for (const sd of [-1, 1]) k.box(0.4, 0.3, 3.0, M.wood, sd * 0.85, DECK + 0.15, 2.4, { r: 0.03, uv: 1 });
  k.mesh(new T.TorusGeometry(0.22, 0.06, 6, 16), M.rope, 0.4, DECK + 0.05, 3.8, { rot: [Math.PI / 2, 0, 0], ink: 'none' });
  // the Greek ensign on a stern staff
  const F = flag(T, 'greek', { w: 1.2, h: 0.8, seed: 3 }); { const g = k.group(0, DECK, -L / 2 + 0.3, 0); k.cyl(0.03, 0.035, 2.4, M.wood, 0, 1.2, 0, { p: g, seg: 8 }); k.sph(0.06, M.gold, 0, 2.45, 0, { p: g }); F.root.position.set(0, 2.35, 0); F.root.rotation.y = Math.PI / 2; g.add(F.root); }
  // funnel smoke: a chain of puffs streaming back (pure in t)
  const puffs = []; for (let i = 0; i < 9; i++) { const m = new T.Mesh(new T.IcosahedronGeometry(0.3, 2), M.smoke); m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.castShadow = false; body.add(m); puffs.push(m); }
  body.traverse(q => { q.userData.noCheck = true; });
  const Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3();
  root.userData = { L, B, deckY: DECK, flag: F, puffs,
    update(t) { F.update(t); puffs.forEach((m, i) => { const u = ((t * 0.55 + i / puffs.length) % 1); m.position.set(Math.sin(i * 2.1 + t) * 0.15 * u, DECK + 2.9 + u * 2.0, 0.6 - u * 3.4); m.scale.setScalar(0.45 + u * 1.6); m.visible = u < 0.95; }); },
    // pose on the swell: set-local position (x, z) and yaw; returns helpers
    ride(W, x, z, yaw, t, s = {}, oo = {}) { const sf = W.userData.seaH, h = (dx, dz) => { const c = Math.cos(yaw), si = Math.sin(yaw); return sf(x + dx * c + dz * si, z - dx * si + dz * c, t, s); };
      const y0 = (h(0, 0) * 2 + h(0, 3.5) + h(0, -3.5) + h(1, 0) + h(-1, 0)) / 6, pitch = Math.atan2(h(0, -3.5) - h(0, 3.5), 7) * (oo.pitch ?? 0.7), roll = Math.atan2(h(1, 0) - h(-1, 0), 2.4) * (oo.roll ?? 0.5);
      P.set(x, y0 * (oo.heave ?? 0.85) + (oo.dy ?? 0), z); W.localToWorld(P); root.position.copy(P); E.set(pitch, yaw, roll); Q.setFromEuler(E); root.quaternion.copy(Q); root.visible = true; root.updateMatrixWorld(true); this.update(t);
      return { pos: root.position.clone(), deck: (dx, dz, dy = 0) => root.localToWorld(new T.Vector3(dx, DECK + dy, dz)), toWorld: (v) => root.localToWorld(v.clone()), yaw, pitch, roll }; } };
  return root; }

// ================================================================ PEOPLE =============================================
// 1896 swimmers: one-piece striped wool costumes cut to the thigh (a long bean torso: hip 0.6), bare arms and legs.
const swimBase = { hat: 'none', bean: true, hip: 0.6, top: 1.37, legC: '#86707a', shoe: '#86707a', sleeve: null };
export const youSpec = (o = {}) => ({ ...swimBase, seed: 34, hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f8f4ec', stripes: '#e0262a', stripeN: 8, seed: 34 }, ...o });
export const americanSpec = (o = {}) => ({ ...swimBase, seed: 41, hair: '#e8b84a', hairStyle: 'side', costume: { base: '#f8f4ec', stripes: '#c8202c', stripeN: 7, seed: 41 }, ...o });
const RIV = [{ base: '#f6f2ea', stripes: '#1f5fc8', hair: '#1a1214', tache: true }, { base: '#26242c', stripes: '#ffd23a', hair: '#5a3418', tache: true }, { base: '#f6f2ea', stripes: '#2a9a4a', hair: '#8a4a22', tache: false }];
export const rivalSpec = (i = 0, o = {}) => ({ ...swimBase, seed: 50 + i, hair: RIV[i % 3].hair, hairStyle: ['bowl', 'side', 'bowl'][i % 3], tache: RIV[i % 3].tache, tacheC: RIV[i % 3].hair, wide: 1.18, top: 1.45, hip: 0.64, costume: { base: RIV[i % 3].base, stripes: RIV[i % 3].stripes, stripeN: 7, seed: 50 + i }, ...o });
export const officialSpec = (o = {}) => ({ seed: 61, hat: 'topper', hatC: '#1e1c22', hair: '#3a2a22', tache: true, tacheC: '#3a2a22', costume: { base: '#f6f2ea', coat: '#1e2030', buttons: '#e8c060', collar: '#ffffff', cravat: '#c8202c', trousers: '#2a2a34', seed: 61 }, legC: '#2a2a34', shoe: '#1a1414', sleeve: '#1e2030', tails: true, ...o });
export const historianSpec = (o = {}) => ({ seed: 66, hat: 'none', hair: '#d8d4cc', hairStyle: 'bowl', glasses: true, tache: true, tacheC: '#cfcac0', costume: { base: '#f6f2ea', coat: '#8a5a32', vest: '#3a5a3a', buttons: '#e8c060', collar: '#ffffff', cravat: '#2a4a8a', trousers: '#4a3a2a', seed: 66 }, legC: '#4a3a2a', shoe: '#2a1a14', sleeve: '#8a5a32', ...o });
export const ladySpec = (o = {}) => ({ seed: 71, hat: 'straw', hatC: '#f6e8c8', hair: '#6a3a1e', hairStyle: 'bun', hip: 0.42, top: 1.33, costume: { base: '#8ab8f0', collar: '#ffffff', buttons: '#ffffff', sash: '#ffffff', seed: 71 }, legC: '#3a3a44', shoe: '#2a1a14', sleeve: '#8ab8f0', brows: 'thin', ...o });
export const gentSpec = (o = {}) => ({ seed: 73, hat: 'straw', hatC: '#e8c878', hair: '#2a1a12', tache: true, costume: { base: '#f6f2ea', coat: '#2a3a5a', vest: '#e8d8b0', buttons: '#e8c060', collar: '#ffffff', cravat: '#c8202c', trousers: '#2a3a5a', seed: 73 }, legC: '#2a3a5a', shoe: '#1a1414', sleeve: '#2a3a5a', ...o });
export const sailorSpec = (o = {}) => ({ seed: 75, hat: 'flatcap', hatC: '#1f3f8a', hair: '#1a1214', costume: { base: '#f6f4ee', neckerchief: '#1f3f8a', trousers: '#f6f4ee', seed: 75 }, legC: '#f2f0ea', shoe: '#1a1414', sleeve: '#f6f4ee', ...o });
export const bandSpec = (i = 0, o = {}) => ({ seed: 80 + i, hat: 'kepi', hatC: '#c8202c', hair: '#2a1a12', tache: i === 0, costume: { base: '#c8202c', buttons: '#f0c040', sash: '#f6f2ea', trousers: '#1f2a5a', collar: '#f0c040', seed: 80 + i }, legC: '#1f2a5a', shoe: '#1a1414', sleeve: '#c8202c', ...o });
// the torso mesh's 512 canvas (the costume) of a sticky character
function torsoCanvas(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// stars and stripes for the American: a navy chest band with white stars over red-white stripes
export function dressAmerican(T, c) { const tm = torsoCanvas(c); if (!tm) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S = cv.width;
  for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#f8f4ec' : '#c8202c'; x.fillRect(0, S * 0.36 + i * S * 0.64 / 9, S, S * 0.64 / 9 + 1); }
  x.fillStyle = '#1f2f7a'; x.fillRect(0, 0, S, S * 0.36); x.fillStyle = '#ffffff';
  const star = (px, py, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.42 : R; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) star((i + 0.5 + (j % 2) * 0.5) * S / 9, 30 + j * 56, 17);
  const g = x.createLinearGradient(S * 0.6, 0, S * 0.72, 0); g.addColorStop(0, 'rgba(20,16,30,0)'); g.addColorStop(1, 'rgba(20,16,30,.22)'); x.fillStyle = g; x.fillRect(S * 0.6, 0, S * 0.22, S);
  tm.material.map.needsUpdate = true; return c; }
// white smears of grease over the costume (k: how much)
export function greaseSuit(c, k = 1) { const tm = torsoCanvas(c); if (!tm) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S = cv.width; let sd = 11; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26 * k; i++) { const px = S * (0.2 + r() * 0.6), py = r() * S, w = 40 + r() * 90; x.fillStyle = `rgba(255,255,250,${0.55 + r() * 0.35})`; x.beginPath(); x.ellipse(px, py, w, 12 + r() * 16, (r() - 0.5) * 0.8, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(px - w * 0.3, py - 4, w * 0.25, 4, 0, 0, TAU); x.fill(); }
  tm.material.map.needsUpdate = true; return c; }
// grease streaks + blue lips + shiver marks on the face layer. state.fn(t) -> { grease, blue } (pure in t)
export function coldFace() { const st = { fn: null }; let cur = { g: 0, b: 0 };
  const draw = (x, S, expr) => { const { g, b } = cur; if (g < 0.02 && b < 0.02) return; x.save(); const u = S / (0.76 * Math.PI); x.setTransform(u, 0, 0, u, S / 2, S / 2); x.lineCap = 'round';
    if (g > 0.02) { x.globalAlpha = 0.9 * g; for (const [px, py, w, a] of [[-0.42, 0.22, 0.16, 0.3], [0.44, 0.2, 0.15, -0.35], [0.05, -0.42, 0.22, 0.1], [-0.25, -0.34, 0.12, -0.2]]) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(px, py, w, 0.045, a, 0, TAU); x.fill(); x.strokeStyle = 'rgba(160,170,190,.7)'; x.lineWidth = 0.008; x.stroke(); x.fillStyle = 'rgba(255,255,255,1)'; x.beginPath(); x.ellipse(px - w * 0.3, py - 0.012, w * 0.3, 0.01, a, 0, TAU); x.fill(); } x.globalAlpha = 1; }
    if (b > 0.02) { x.globalAlpha = b; x.strokeStyle = '#4a6ae8'; x.lineWidth = 0.05; x.beginPath(); x.ellipse(0, 0.365, 0.17, 0.075, 0, 0, TAU); x.stroke();
      x.fillStyle = 'rgba(120,150,255,.28)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 0.42, 0.28, 0.12, 0.07, 0, 0, TAU); x.fill(); }
      x.strokeStyle = 'rgba(40,60,140,.8)'; x.lineWidth = 0.018; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(s * (0.62 + i * 0.05), -0.1 + i * 0.1); x.lineTo(s * (0.7 + i * 0.05), -0.08 + i * 0.1); x.stroke(); } x.globalAlpha = 1; }
    x.restore(); };
  const q = (v) => Math.round(clamp(v) * 10) / 10;
  return { state: st, spec: { drawExtra: draw, faceKey: (t) => { const v = st.fn ? st.fn(t) : { grease: 0, blue: 0 }; cur = { g: q(v.grease || 0), b: q(v.blue || 0) }; return 'c' + cur.g + '_' + cur.b; } } }; }
// a small Hungarian tricolour pin for the chest (add to c.body; position about (0.09, 1.2, 0.06))
export function hunPin(T) { const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(0.11, 0.075), new T.MeshBasicMaterial({ map: flagTex(T, 'hungary'), side: T.DoubleSide })); g.add(m);
  const ink = new T.Mesh(new T.PlaneGeometry(0.125, 0.09), new T.MeshBasicMaterial({ color: INK, side: T.DoubleSide })); ink.position.z = -0.002; g.add(ink); return noChk(g); }

// ================================================================ PROPS ==============================================
const prop = (T, f) => { const g = new T.Group(), k = makeKit(T, g); f(k, g, mats(T)); return noChk(g); };
// a big round tin of grease, lid off and leaning on it; the white gloop inside (userData.scoop: the dent you scoop from)
export function greaseTin(T) { return prop(T, (k, g, M) => { const tex = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#2f8a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c040'; x.fillRect(0, 10, w, 10); x.fillRect(0, h - 20, w, 10);
      x.fillStyle = '#f6f0dc'; x.beginPath(); x.roundRect(w * 0.2, 28, w * 0.6, 72, 14); x.fill(); x.font = '800 54px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#c8202c'; x.fillText('GREASE', w / 2, 66); });
    const tm = new T.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.3 });
    k.cyl(0.21, 0.21, 0.26, tm, 0, 0.13, 0, { seg: 28 }); k.mesh(new T.TorusGeometry(0.21, 0.012, 6, 28), M.brass, 0, 0.26, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' });
    const gm = new T.MeshStandardMaterial({ color: '#fbfbf4', roughness: 0.18, emissive: '#e8e8e0', emissiveIntensity: 0.15 });
    const top = new T.SphereGeometry(0.2, 24, 10, 0, TAU, 0, Math.PI / 2); top.scale(1, 0.32, 1); const P = top.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x - 0.06, z - 0.05); P.setY(i, P.getY(i) - 0.05 * Math.exp(-d * d / 0.004) + 0.01 * Math.sin(x * 40) * Math.sin(z * 37)); } top.computeVertexNormals();
    k.mesh(top, gm, 0, 0.24, 0, { ink: 'none' });
    const lid = k.group(-0.28, 0.0, 0.05, 0.4); k.cyl(0.215, 0.215, 0.04, tm, 0, 0.18, 0, { p: lid, seg: 28, rot: [0, 0, 1.25] }); g.userData.scoop = new T.Vector3(0.06, 0.25, 0.05); }); }
export function gloop(T) { return prop(T, (k, g) => { const gm = new T.MeshStandardMaterial({ color: '#fbfbf4', roughness: 0.15, emissive: '#eeeee6', emissiveIntensity: 0.2 });
  for (const [x, y, z, r] of [[0, 0, 0, 0.06], [0.04, 0.03, 0.01, 0.04], [-0.03, 0.035, 0.02, 0.035], [0.01, -0.05, 0.01, 0.025]]) k.sph(r, gm, x, y, z, { seg: 12, seg2: 10, s: [1, 0.85, 1] }); }); }
// a hand flag (kind 'hungary' | 'greek' | 'usa') on a little stick; origin at the grip
export function handFlag(T, kind = 'hungary') { const g = new T.Group(); const F = flag(T, kind, { w: 0.42, h: 0.28, pole: false, seed: 2, wind: 1.3 }); F.root.position.set(0.01, 0.48, 0); g.add(F.root);
  const st = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.5, 6), new T.MeshStandardMaterial({ color: '#7a5030', roughness: 0.7 })); st.position.y = 0.24; g.add(st); g.userData.update = (t) => F.update(t); return noChk(g); }
// a grey wool blanket wrapped round the shoulders (body.add; position (0, 0, 0))
export function blanket(T, o = {}) { return prop(T, (k, g) => { const tex = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = o.color ?? '#8a7a6a'; x.fillRect(0, 0, w, h); x.fillStyle = o.stripe ?? '#c8202c'; for (const v of [0.12, 0.18, 0.82, 0.88]) x.fillRect(0, v * h, w, 8);
      for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.08})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.98, side: T.DoubleSide });
    const geo = new T.CylinderGeometry(0.23, 0.34, 0.85, 28, 6, true, Math.PI * 0.18, Math.PI * 1.64); geo.translate(0, -0.42, 0); const pp = geo.attributes.position;
    for (let i = 0; i < pp.count; i++) { const y = pp.getY(i); pp.setX(i, pp.getX(i) * (1 + Math.sin(i * 1.7) * 0.03)); pp.setZ(i, pp.getZ(i) * 0.7 + (y < -0.7 ? Math.sin(i) * 0.015 : 0)); } geo.computeVertexNormals();
    const c = new T.Mesh(geo, m); c.position.y = 1.37; c.castShadow = true; g.add(c);
    k.mesh(new T.TorusGeometry(0.22, 0.06, 8, 24, Math.PI * 1.6), m, 0, 1.37, 0, { p: g, rot: [Math.PI / 2, 0, Math.PI * 0.7], s: [1, 0.7, 1], ink: 'none' }); }); }
export function book(T, o = {}) { return prop(T, (k, g, M) => { const cm = new T.MeshStandardMaterial({ color: o.color ?? '#8a2a2a', roughness: 0.6 });
  k.box(0.26, 0.04, 0.34, cm, 0, 0, 0, { r: 0.01 }); k.box(0.24, 0.032, 0.32, M.cream, 0.01, 0, 0, { r: 0.002 }); k.box(0.02, 0.042, 0.34, M.gold, -0.13, 0, 0, { r: 0.005 }); }); }
export function megaphone(T) { return prop(T, (k, g, M) => { k.cyl(0.03, 0.14, 0.5, M.brass, 0, 0, 0.25, { seg: 18, open: true, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.03, 0.03, 0.08, M.black, 0, 0, -0.02, { seg: 10, rot: [Math.PI / 2, 0, 0] }); }); }
export function tuba(T) { return prop(T, (k, g, M) => { k.mesh(new T.TorusGeometry(0.2, 0.06, 10, 24), M.brass, 0, 0, 0, { ink: 'none' }); k.cyl(0.1, 0.24, 0.4, M.brass, 0.05, 0.38, 0, { seg: 20, open: true }); k.cyl(0.02, 0.02, 0.25, M.brass, -0.15, 0.2, 0.05, { seg: 6 }); }); }
export function trumpet(T) { return prop(T, (k, g, M) => { k.cyl(0.012, 0.012, 0.36, M.brass, 0, 0, 0.18, { seg: 8, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.012, 0.07, 0.14, M.brass, 0, 0, 0.42, { seg: 16, open: true, rot: [Math.PI / 2, 0, 0] }); k.box(0.05, 0.08, 0.1, M.brass, 0, 0.04, 0.15, { r: 0.01 }); }); }
export function parasol(T, o = {}) { return prop(T, (k, g, M) => { const cm = new T.MeshStandardMaterial({ color: o.color ?? '#ff8ab0', roughness: 0.8, side: T.DoubleSide });
  k.cyl(0.01, 0.01, 0.95, M.wood, 0, 0.47, 0, { seg: 6 }); const c = new T.ConeGeometry(0.5, 0.22, 12, 1, true); k.mesh(c, cm, 0, 0.98, 0, { ink: 'none' }); k.sph(0.025, M.gold, 0, 1.1, 0, {});
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.sph(0.035, M.white, Math.cos(a) * 0.5, 0.87, Math.sin(a) * 0.5, { seg: 6, seg2: 4 }); } }); }
// a white foam ring round a swimmer at the waterline (a flat broken ring; scale it, set opacity with userData.set(a))
export function foamRing(T) { const tex = cache(T, 'foamRing', () => canvasTex(T, 256, 256, (x, w, h) => { const r = K.rng(5); for (let i = 0; i < 160; i++) { const a = r() * TAU, d = 70 + r() * 40; x.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; x.beginPath(); x.ellipse(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 6 + r() * 14, 4 + r() * 8, a, 0, TAU); x.fill(); } }));
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.95, toneMapped: false }); const me = new T.Mesh(new T.PlaneGeometry(1.4, 1.4).rotateX(-Math.PI / 2), m);
  me.renderOrder = 2; me.userData.noCheck = me.userData.noFit = me.userData.noDepth = true; me.userData.inkClass = 'hidden'; me.castShadow = false; me.userData.set = (a) => { m.opacity = a; me.visible = a > 0.02; }; return me; }
// a height bracket: a vertical double arrow with end ticks and a label (canvas card; base at y 0). userData.set(k) grows it 0..1
export function bracket(T, text = '1x', h = 1.8, o = {}) { const g = new T.Group(); const col = o.color || '#ffd23a';
  const tex = canvasTex(T, 256, 1024, (x, w, H) => { x.lineCap = 'round'; for (const [c, lw] of [[INK, 38], [col, 18]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w / 2, H - 40); x.moveTo(w / 2 - 70, 40); x.lineTo(w / 2 + 70, 40); x.moveTo(w / 2 - 70, H - 40); x.lineTo(w / 2 + 70, H - 40);
      x.moveTo(w / 2 - 40, 90); x.lineTo(w / 2, 40); x.lineTo(w / 2 + 40, 90); x.moveTo(w / 2 - 40, H - 90); x.lineTo(w / 2, H - 40); x.lineTo(w / 2 + 40, H - 90); x.stroke(); } });
  const bm = new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }); const bar = new T.Mesh(new T.PlaneGeometry(h / 4, h), bm); bar.geometry.translate(0, h / 2, 0); bar.renderOrder = 44; g.add(bar);
  const lab = labelSprite(T, text, { h: o.lh ?? 0.36, fill: col }); lab.material.depthTest = false; lab.renderOrder = 45; g.add(lab); lab.position.set(0, h / 2, 0); lab.center.set(o.right ? -0.1 : 1.1, 0.5);
  g.traverse(q => { q.userData.noCheck = q.userData.noFit = q.userData.noDepth = true; q.userData.inkClass = 'hidden'; });
  g.userData.lab = lab; g.userData.set = (k, hh = h) => { bar.scale.set(hh / h, Math.max(1e-3, k) * hh / h, 1); lab.visible = k > 0.6; lab.position.y = hh * k / 2; lab.scale.copy(lab.userData.base).multiplyScalar(sstep(0.6, 1, k)); }; return g; }
// (bracket: userData.set(k, height m) grows the bar to height; the label keeps its size)
// the red PROBABLY NOT stamp (a card that slams down: userData.set(k 0..1): big + transparent -> its size, then a bounce)
export function stamp(T, o = {}) { const tex = canvasTex(T, 1024, 512, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-0.12); x.strokeStyle = '#e01e1e'; x.lineWidth = 26; x.beginPath(); x.roundRect(-450, -190, 900, 380, 40); x.stroke(); x.lineWidth = 10; x.beginPath(); x.roundRect(-415, -155, 830, 310, 26); x.stroke();
    x.font = '800 150px Poppins, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#e01e1e'; x.fillText('PROBABLY', 0, -55); x.fillText('NOT', 0, 85);
    x.globalCompositeOperation = 'destination-out'; const r = K.rng(4); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.7})`; x.beginPath(); x.arc((r() - 0.5) * 920, (r() - 0.5) * 400, 1 + r() * 5, 0, TAU); x.fill(); } });
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }); const me = new T.Mesh(new T.PlaneGeometry(o.w ?? 1.0, (o.w ?? 1.0) / 2), m); me.renderOrder = 46;
  me.userData.noCheck = me.userData.noFit = me.userData.noDepth = true; me.userData.inkClass = 'hidden';
  me.userData.set = (k) => { me.visible = k > 0.001; const a = clamp(k / 0.5), b = k > 0.5 ? (k - 0.5) / 0.5 : 0; const s = a < 1 ? lerp(2.4, 1, a * a) : 1 + 0.1 * Math.sin(b * Math.PI) * (1 - b); me.scale.set(s, s, 1); m.opacity = clamp(a * 1.4); }; return me; }
// the sepia storybook frame: a full-view card put just in front of the camera (ornate border, warm sepia wash, vignette,
// a LEGEND ribbon). userData.fit(cam, k): place it for this frame (k 0..1 fades it in)
export function legendFrame(T) { const tex = canvasTex(T, 1080, 1920, (x, w, h) => { const vg = x.createRadialGradient(w / 2, h * 0.47, h * 0.2, w / 2, h * 0.47, h * 0.62); vg.addColorStop(0, 'rgba(255,214,150,0.0)'); vg.addColorStop(0.65, 'rgba(160,100,40,0.25)'); vg.addColorStop(1, 'rgba(70,40,15,0.9)'); x.fillStyle = vg; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,190,110,0.16)'; x.fillRect(0, 0, w, h);
    // ornate border: double gold rules with corner flourishes
    x.strokeStyle = '#3a2410'; x.lineWidth = 30; x.strokeRect(36, 36, w - 72, h - 72); x.strokeStyle = '#e8b45a'; x.lineWidth = 16; x.strokeRect(36, 36, w - 72, h - 72); x.lineWidth = 6; x.strokeStyle = '#f4d08a'; x.strokeRect(72, 72, w - 144, h - 144);
    for (const [cx, cy, sx, sy] of [[72, 72, 1, 1], [w - 72, 72, -1, 1], [72, h - 72, 1, -1], [w - 72, h - 72, -1, -1]]) { x.save(); x.translate(cx, cy); x.scale(sx, sy); x.strokeStyle = '#3a2410'; x.lineWidth = 14; x.beginPath(); x.moveTo(0, 120); x.bezierCurveTo(10, 40, 40, 10, 120, 0); x.moveTo(30, 90); x.bezierCurveTo(40, 50, 60, 40, 90, 30); x.stroke(); x.strokeStyle = '#e8b45a'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#e8b45a'; x.beginPath(); x.arc(28, 28, 16, 0, TAU); x.fill(); x.strokeStyle = '#3a2410'; x.lineWidth = 5; x.stroke(); x.restore(); }
    // paper grain
    const r = K.rng(3); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(90,60,30,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); } });
  const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 1 }); const me = new T.Mesh(new T.PlaneGeometry(1, 1), m); me.renderOrder = 60; me.frustumCulled = false;
  me.userData.noCheck = me.userData.noFit = me.userData.noDepth = true; me.userData.inkClass = 'hidden';
  // a sepia multiply wash behind the border
  const wash = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#ffd9a0', blending: T.MultiplyBlending, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, premultipliedAlpha: true })); wash.renderOrder = 59; wash.frustumCulled = false; wash.userData = { ...me.userData }; me.add(wash); wash.position.z = -0.001;
  const D = 0.3; me.userData.fit = (cam, k = 1) => { me.visible = k > 0.01; const hh = 2 * D * Math.tan(cam.fov * Math.PI / 360), ww = hh * cam.aspect; me.position.copy(cam.position).add(cam.getWorldDirection(new T.Vector3()).multiplyScalar(D)); me.quaternion.copy(cam.quaternion); me.scale.set(ww, hh, 1); m.opacity = k; wash.material.color.set('#ffffff').lerp(new T.Color('#ffd9a0'), k); me.updateMatrixWorld(true); };
  return me; }
// an easel with the sepia legend painting: the American leaping off a launch and scrambling straight back up
export function legendPainting(T) { return prop(T, (k, g, M) => { const tex = canvasTex(T, 768, 1024, (x, w, h) => { x.fillStyle = '#f2dcae'; x.fillRect(0, 0, w, h);
      const r = K.rng(8); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(110,70,30,${r() * 0.06})`; x.fillRect(r() * w, r() * h, 3, 2); }
      x.strokeStyle = '#5a3a1a'; x.fillStyle = '#5a3a1a'; x.lineWidth = 7; x.lineJoin = 'round'; x.lineCap = 'round';
      for (let i = 0; i < 7; i++) { x.beginPath(); for (let u = 0; u <= w; u += 12) x.lineTo(u, 640 + i * 52 + Math.sin(u * 0.03 + i * 2) * (16 + i * 2)); x.stroke(); }
      x.beginPath(); x.moveTo(60, 600); x.quadraticCurveTo(300, 690, 600, 600); x.lineTo(560, 520); x.lineTo(100, 520); x.closePath(); x.fillStyle = '#e8cfa0'; x.fill(); x.stroke(); x.fillStyle = '#5a3a1a'; x.fillRect(250, 380, 44, 140); x.strokeRect(250, 380, 44, 140);
      for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(270 + i * 18, 330 - i * 46, 26 + i * 8, 0, TAU); x.stroke(); }
      // the swimmer: half up the side, mid-scramble, a splash under him and shiver marks
      x.save(); x.translate(470, 520); x.lineWidth = 9; x.fillStyle = '#f2dcae'; x.beginPath(); x.ellipse(0, -150, 46, 42, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = '#5a3a1a'; x.beginPath(); x.arc(-14, -150, 6, 0, TAU); x.arc(14, -150, 6, 0, TAU); x.fill(); x.beginPath(); x.ellipse(0, -128, 10, 8, 0, 0, TAU); x.stroke();
      x.beginPath(); x.ellipse(0, -60, 34, 50, 0, 0, TAU); x.fillStyle = '#e8cfa0'; x.fill(); x.stroke(); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-32, -70 + i * 22); x.lineTo(32, -70 + i * 22); x.stroke(); }
      x.beginPath(); x.moveTo(-30, -90); x.lineTo(-80, -10); x.moveTo(30, -90); x.lineTo(70, -10); x.moveTo(-14, -12); x.lineTo(-40, 70); x.moveTo(14, -12); x.lineTo(30, 80); x.stroke();
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(s * (70 + i * 14), -190 + i * 30); x.lineTo(s * (90 + i * 14), -180 + i * 30); x.stroke(); } x.restore();
      x.beginPath(); for (let i = 0; i < 9; i++) { const a = -Math.PI + i / 8 * Math.PI; x.moveTo(500, 640); x.lineTo(500 + Math.cos(a) * 90, 640 + Math.sin(a) * 70); } x.stroke();
      x.font = 'italic 700 64px Georgia, serif'; x.textAlign = 'center'; x.fillText('The Legend', w / 2, 110); x.strokeStyle = '#5a3a1a'; x.lineWidth = 6; x.strokeRect(24, 24, w - 48, h - 48); });
    const pm = new T.MeshStandardMaterial({ map: tex, roughness: 0.9 }); k.box(0.9, 1.18, 0.05, M.gold, 0, 1.45, 0, { r: 0.02 }); const pic = k.mesh(new T.PlaneGeometry(0.78, 1.04), pm, 0, 1.45, 0.03, { ink: 'none' }); g.userData.pic = pic;
    for (const sd of [-1, 1]) k.box(0.05, 1.9, 0.05, M.wood, sd * 0.38, 0.92, -0.1, { r: 0.01, rot: [0.12, 0, sd * -0.08] }); k.box(0.05, 1.8, 0.05, M.wood, 0, 0.88, -0.45, { r: 0.01, rot: [-0.32, 0, 0] }); k.box(0.95, 0.05, 0.1, M.wood, 0, 0.84, 0.0, { r: 0.01 }); }); }
