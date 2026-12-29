// A generic late-1990s open-wheel racing car (grooved tyres, no real team, logo or livery) and an OPEN-face racing helmet for our flat heads.
// Model: prototypes/blender-sets/f1car.py -> ../blender-sets/sets/f1car/f1car.glb. Paint, lamps, blur and spray are live, so the page lights it.
//
//   const red = await makeF1(X, { body: '#d3151b', trim: '#ffffff', accent: '#15151c', number: '3' });  X.addProp(red);   // before wrapScene
//   red.position / red.rotation.y as usual: nose toward +x at yaw 0, wheels on y = 0, 4.8 x 1.8 m, 1.45 m tall.
//   every frame (all pure functions of what you pass):
//     red.userData.drive(t, { speed, dist, steer, brake, rain, spray })   everything at once: wheel roll from dist (metres driven), blur from
//                                       speed (m/s), front wheels + steering wheel, blinking rain light, a little body shake, spray behind.
//     or one by one: .wheels.spin(angle, speed = 0, t)  .steer(a)  .rainLight(t | true | false)  .spray(t, speed, { k, len })
//   driver:  const c = X.addCast(makeSticky(THREE, driverSpec({ color: '#d3151b' }))), h = X.addProp(makeHelmet(X, '#d3151b'));
//     red.userData.sitIn(c, t, 'focus', { helmet: h })     after the car is placed and steered. c sits with his whole face over the rim, both
//       hands on the wheel, the rest inside the car. opts: look (rad, + = to his left), turn (-1..1 forces the face slide), talk, lean (m, + = forward),
//       hl / hr: 'wheel' | 'up' | 'fist' | [x, y, z] in body space, bob, k2cam, cam.
//     red.userData.seat: where his hips go (car space). LIVE: call these after the camera is set (they are, inside a shot's act).
// makeHelmet(X, color, { trim, accent, visor }): wear(c, h) from fit.js works too; h.userData.rest() = its own round shape for a hand or a shelf.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EYE, MOUTH, headHalf, warpX, faceTurn, wear } from './fit.js';
const URL_ = new URL('../blender-sets/sets/f1car/f1car.glb', import.meta.url).href;
const FX = 1.45, RX = -1.45, FY = 0.735, RY = 0.70, FR = 0.345, RR = 0.365;   // same numbers as f1car.py
const SEAT = [-0.02, 0.21, 0], WHEEL = [0.285, 0.708, 0], TILT = 0.42, HIPY = 0.81;
let GLB = null; const load = () => (GLB ??= new Promise((res, rej) => new GLTFLoader().load(URL_, (g) => res(g.scene), undefined, rej)));
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const INK = '#17121c';

// ---------- a small painted sky for reflections: bright cloud bands over a dark ground line, so gloss reads in any light ----------
let ENVT = null; function gloss() { if (ENVT) return ENVT; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  for (const [k, v] of [[0, '#c9d8ea'], [0.2, '#ffffff'], [0.34, '#a9bdd6'], [0.42, '#eef5ff'], [0.485, '#ffffff'], [0.5, '#5a6070'], [0.56, '#2a2c38'], [1, '#3c3e4a']]) g.addColorStop(k, v); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.fillStyle = 'rgba(70,84,108,.5)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(i * 61 + 20, 60 + (i * 37) % 40, 26 + (i * 13) % 20, 7, 0, 0, 7); x.fill(); }
  ENVT = new THREE.CanvasTexture(c); ENVT.mapping = THREE.EquirectangularReflectionMapping; ENVT.colorSpace = THREE.SRGBColorSpace; return ENVT; }
const ownEnv = (m, k) => { m.envMap = gloss(); Object.defineProperty(m, 'envMapIntensity', { get: () => k, set: () => {}, configurable: true }); return m; };   // pages overwrite envMapIntensity per set: ours keeps its own

// ---------- livery: one canvas. left side (y 0..600), right side (600..1200), top (1200..1960), swatches (1964..2048); 420 px per metre ----------
function livery({ body, trim, accent, number, ink }) { const K = 1.5, S = 2048, c = document.createElement('canvas'); c.width = c.height = S * K; const x = c.getContext('2d'); x.scale(K, K);
  const px = (m) => (m + 2.38) * 420, C = new THREE.Color(body), dk = '#' + C.clone().multiplyScalar(0.62).getHexString(), lt = '#' + C.clone().lerp(new THREE.Color('#ffffff'), 0.16).getHexString();
  { const q = new THREE.Color(trim), h = {}; q.getHSL(h); if (h.l > 0.85) trim = '#' + q.multiplyScalar(0.84).getHexString(); }   // whites a little under full so they keep their shape in bright light
  x.fillStyle = body; x.fillRect(0, 0, S, S); const poly = (P, f) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = f; x.fill(); };
  const line = (P, w = 2.2, col = 'rgba(18,14,24,.55)') => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.lineWidth = w; x.strokeStyle = col; x.stroke(); };
  const bolt = (a, b) => { x.fillStyle = 'rgba(18,14,24,.55)'; x.beginPath(); x.arc(a, b, 3.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(a - 0.8, b - 0.8, 1.6, 0, 7); x.fill(); };
  const round = (a, b, r) => { x.beginPath(); x.arc(a, b, r + 5, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = '#ffffff'; x.fill(); };
  const num = (a, b, r, rot = 0) => { x.save(); x.translate(a, b); x.rotate(rot); round(0, 0, r); x.fillStyle = INK; x.font = `800 ${r * (String(number).length > 1 ? 1.2 : 1.55)}px Poppins, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(number, 0, r * 0.09); x.restore(); };
  // sides
  for (const s of [0, 1]) { x.save(); x.beginPath(); x.rect(0, s * 600, S, 600); x.clip(); x.translate(0, s * 600); const z = (m) => (1.42 - m) * 420;
    const g = x.createLinearGradient(0, z(1.2), 0, z(0.05)); g.addColorStop(0, lt); g.addColorStop(0.55, body); g.addColorStop(1, dk); x.fillStyle = g; x.fillRect(0, 0, S, 600);
    poly([[px(-2.4), z(0.30)], [px(-1.2), z(0.22)], [px(0.4), z(0.185)], [px(1.2), z(0.32)], [px(2.4), z(0.35)], [px(2.4), z(0)], [px(-2.4), z(0)]], accent);        // dark sill
    poly([[px(-2.4), z(0.335)], [px(-1.2), z(0.255)], [px(0.4), z(0.215)], [px(1.2), z(0.345)], [px(2.4), z(0.37)], [px(2.4), z(0.35)], [px(1.2), z(0.32)], [px(0.4), z(0.185)], [px(-1.2), z(0.22)], [px(-2.4), z(0.30)]], trim);
    poly([[px(1.98), z(0.6)], [px(2.4), z(0.6)], [px(2.4), z(0.2)], [px(1.86), z(0.2)]], trim); poly([[px(1.90), z(0.6)], [px(1.945), z(0.6)], [px(1.825), z(0.2)], [px(1.78), z(0.2)]], accent);   // nose band
    poly([[px(-0.46), z(1.42)], [px(-0.62), z(1.42)], [px(-1.05), z(0.62)], [px(-0.86), z(0.62)]], trim); poly([[px(-0.68), z(1.42)], [px(-0.73), z(1.42)], [px(-1.17), z(0.62)], [px(-1.11), z(0.62)]], trim);   // slashes on the engine cover
    for (const [P] of [[[[px(-0.4), z(1.4)], [px(-0.4), z(0.1)]]], [[[px(1.12), z(0.7)], [px(1.12), z(0.1)]]], [[[px(-0.58), z(1.4)], [px(-0.74), z(0.7)], [px(-1.3), z(0.5)], [px(-1.9), z(0.44)]]], [[[px(0.62), z(0.7)], [px(0.62), z(0.1)]]]]) line(P);
    for (const [a, b] of [[1.16, 0.58], [1.16, 0.36], [1.08, 0.58], [0.66, 0.62], [-0.45, 0.62], [-0.8, 0.60], [-1.3, 0.45]]) bolt(px(a), z(b));
    for (const [a, b, r] of [[px(-0.14), z(0.41), 62], [px(-2.0), z(0.86), 71]]) { x.save(); x.translate(a, b); if (!s) x.scale(-1, 1); num(0, 0, r); x.restore(); }   // the left side is seen mirrored
    x.restore(); }
  // top (left edge of the car at the top of the band)
  { x.save(); x.beginPath(); x.rect(0, 1200, S, 764); x.clip(); const y = (m) => 1204 + (0.9 - m) * 420; x.fillStyle = body; x.fillRect(0, 1200, S, 764);
    poly([[px(1.98), y(0.4)], [px(2.4), y(0.4)], [px(2.4), y(-0.4)], [px(1.98), y(-0.4)]], trim); poly([[px(1.90), y(0.4)], [px(1.945), y(0.4)], [px(1.945), y(-0.4)], [px(1.90), y(-0.4)]], accent);
    for (const s of [1, -1]) { poly([[px(1.9), y(s * 0.085)], [px(0.5), y(s * 0.205)], [px(0.5), y(s * 0.165)], [px(1.9), y(s * 0.062)]], trim);
      line([[px(1.12), y(s * 0.3)], [px(1.12), y(0)]]); line([[px(0.52), y(s * 0.35)], [px(0.52), y(0)]]); for (const a of [1.17, 1.07, 0.57]) bolt(px(a), y(s * (a > 1 ? 0.15 : 0.24)));
      poly([[px(0.40), y(s * 0.75)], [px(0.24), y(s * 0.75)], [px(0.24), y(s * 0.3)], [px(0.40), y(s * 0.3)]], trim); poly([[px(0.19), y(s * 0.75)], [px(0.15), y(s * 0.75)], [px(0.15), y(s * 0.3)], [px(0.19), y(s * 0.3)]], trim);
      line([[px(-0.25), y(s * 0.75)], [px(-0.25), y(s * 0.35)], [px(-1.3), y(s * 0.17)]]); line([[px(-0.95), y(s * 0.6)], [px(-0.95), y(s * 0.1)]]); for (const a of [-0.3, -0.55, -0.8]) bolt(px(a), y(s * (0.60 + a * 0.1))); }
    num(px(1.50), y(0), 46, -Math.PI / 2); x.restore(); }
  [body, trim, accent, '#f4f1ea'].forEach((k, i) => { x.fillStyle = k; x.fillRect(10 + i * 100, 1966, 100, 82); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; return t; }

// ---------- motion blur disc for the spokes ----------
let BLUR = null; function blurTex() { if (BLUR) return BLUR; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 128); for (const [k, v] of [[0, '#c9ccd6'], [0.16, '#b4b8c4'], [0.2, '#4c4e5a'], [0.42, '#6a6d7a'], [0.7, '#8f93a2'], [0.9, '#b9bdca'], [0.96, '#3a3b46'], [1, '#2a2b34']]) g.addColorStop(k, v); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 128, 0, 7); x.fill();
  for (const [r, w, a] of [[40, 3, 0.35], [66, 5, 0.3], [90, 4, 0.35], [108, 3, 0.4]]) { x.lineWidth = w; x.strokeStyle = `rgba(28,26,36,${a})`; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
  for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); const s = x.createConicGradient(0, 0, 0); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.1, 'rgba(255,255,255,.34)'); s.addColorStop(0.2, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.fill(); x.restore(); }
  BLUR = new THREE.CanvasTexture(c); BLUR.colorSpace = THREE.SRGBColorSpace; return BLUR; }

// ---------- rooster tail: every droplet is a pure function of t in the vertex shader ----------
function puffTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const a = r() * 6.3, d = Math.sqrt(r()) * 66, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, s = 18 + r() * 34, g = x.createRadialGradient(px, py, 0, px, py, s); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  for (let i = 0; i < 13; i++) { const px = 300 + r() * 170, py = 40 + r() * 176, l = 8 + r() * 16; x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(px, py, l, 2.6 + r() * 3.4, (r() - 0.5) * 0.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); return t; }
let PUFF = null; function makeSpray() { const N = 190, pos = [], uv = [], a = [], b = [], ix = []; let q = 77; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const w = i % 4, rear = w > 1 || i % 7 === 0 ? 1 : 0, s = w % 2 ? 1 : -1, drop = i % 5 === 0 ? 1 : 0; const A = [r(), r(), r(), r()], B = [rear, s, drop, r()];
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(u - 0.5, v - 0.5, 0); uv.push(u, v); a.push(...A); b.push(...B); } const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aA', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(b, 4)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: (PUFF ??= puffTex()) }, uT: { value: 0 }, uV: { value: 0 }, uK: { value: 1 }, uL: { value: 5 }, uC: { value: new THREE.Color('#e9f1fa') }, uD: { value: new THREE.Color('#a9bbd0') } },
    vertexShader: /* glsl */`#include <common>
#include <logdepthbuf_pars_vertex>
      attribute vec4 aA, aB; uniform float uT, uV, uL; varying vec2 vU; varying float vA, vS;
      void main() { float life = mix(0.42, 0.72, aA.x), age = fract(uT / life + aA.y), v = clamp(uV / 55.0, 0.0, 1.2), rear = aB.x, drop = aB.z;
        float reach = uL * (0.35 + 0.65 * v) * (rear > 0.5 ? 1.0 : 0.45) * mix(0.6, 1.0, aA.w), up = (rear > 0.5 ? 1.0 : 0.42) * (0.25 + 0.95 * v) * mix(0.55, 1.35, aB.w);
        vec3 c = vec3(rear > 0.5 ? -1.66 : 1.24, 0.12, aB.y * (rear > 0.5 ? 0.70 : 0.735));
        c.x -= age * reach; c.y += up * (1.0 - pow(1.0 - min(1.0, age * 1.25), 2.0)) - drop * age * age * 0.9; c.z += (aA.z - 0.5) * (0.30 + age * 1.1) + aB.y * age * (rear > 0.5 ? -0.12 : 0.35);
        float s = drop > 0.5 ? 0.34 + 0.3 * age : (0.30 + (rear > 0.5 ? 1.25 : 0.6) * age) * (0.45 + 0.65 * v);
        vec4 mv = modelViewMatrix * vec4(c, 1.0); vec3 dx = normalize((modelViewMatrix * vec4(-1.0, 0.0, 0.0, 0.0)).xyz); vec2 ax = length(dx.xy) > 0.25 ? normalize(dx.xy) : vec2(1.0, 0.0);
        vec2 p = position.xy * s; if (drop > 0.5) p = vec2(p.x * ax.x - p.y * ax.y, p.x * ax.y + p.y * ax.x); else { float r = aA.w * 6.28 + age * 0.8; p = mat2(cos(r), -sin(r), sin(r), cos(r)) * p; }
        mv.xy += p; gl_Position = projectionMatrix * mv; vU = vec2(uv.x * 0.5 + drop * 0.5, uv.y); vS = clamp(0.5 + position.y * 0.8 + aA.z * 0.3, 0.0, 1.0);
        vA = smoothstep(0.0, drop > 0.5 ? 0.08 : 0.26, age) * pow(1.0 - age, 1.3) * smoothstep(0.03, 0.30, v) * (drop > 0.5 ? 0.9 : 0.66) * (rear > 0.5 ? 0.92 : 0.42);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */`#include <logdepthbuf_pars_fragment>
      uniform sampler2D map; uniform float uK; uniform vec3 uC, uD; varying vec2 vU; varying float vA, vS; void main() {
      #include <logdepthbuf_fragment>
      float a = texture2D(map, vU).a * vA * uK; if (a < 0.004) discard; gl_FragColor = vec4(mix(uD, uC, vS), a); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; Object.assign(o.userData, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true }); return o; }

let BLOB = null; function blob() { if (!BLOB) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = '#000'; x.fillRect(26, 26, 76, 76); BLOB = new THREE.CanvasTexture(c); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.9), new THREE.MeshBasicMaterial({ map: BLOB, color: '#0c0a14', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.renderOrder = 1; Object.assign(m.userData, { noInk: true, noDepth: true, noCheck: true, noFit: true }); return m; }

// racing gloves on a character's hands (once per character)
function gloves(c, col = '#f3f1ec') { if (c.f1Gloves) return; c.f1Gloves = true; const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), k = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  for (const s of ['l', 'r']) { const g = new THREE.Group(), sg = s === 'l' ? 1 : -1; for (const [r, x, y, sx, sy] of [[0.031, 0, 0, 1, 1.12], [0.014, sg * 0.024, 0.020, 1, 1.4]]) for (const [mt, q] of [[m, 0], [k, 0.005]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r + q, 18, 12).scale(sx, sy, 0.95), mt); o.position.set(x, y, 0); o.userData.noCheck = true; if (q) o.userData.ink = o.userData.noInk = true; g.add(o); } g.traverse(o => { o.userData.inkClass = 'occluder'; }); c.hand(s).add(g); } }
export async function makeF1(X, o = {}) { const S = { body: '#d3151b', trim: '#ffffff', accent: '#15151c', number: '3', ...o }, src = await load(); if (document.fonts) await document.fonts.load('800 40px Poppins').catch(() => {});
  const P = (c, q = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, vertexColors: true, ...q });
  const M = { paint: ownEnv(new THREE.MeshPhysicalMaterial({ map: livery(S), vertexColors: true, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.09 }), 0.55),
    dark: ownEnv(new THREE.MeshPhysicalMaterial({ color: '#2b2b35', vertexColors: true, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.4 }), 0.5), tyre: P('#26252d', { roughness: 0.85 }),
    metal: ownEnv(new THREE.MeshPhysicalMaterial({ color: '#b9bdc9', vertexColors: true, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.35 }), 0.6), lining: P('#3a3644', { roughness: 0.9 }),
    glass: ownEnv(new THREE.MeshPhysicalMaterial({ color: '#4a6a90', transparent: true, opacity: 0.45, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), 0.8), lamp: new THREE.MeshBasicMaterial({ color: '#7a1016' }) };
  const get = (n) => { const g = src.getObjectByName(n).clone(true); g.position.set(0, 0, 0); g.traverse(m => { if (!m.isMesh) return; m.material = M[m.material.name] || M.dark; const cl = m.material !== M.glass; m.castShadow = m.receiveShadow = cl; m.userData.noCheck = true; if (!cl) m.userData.noDepth = true; }); return g; };
  const root = new THREE.Group(), chassis = new THREE.Group(); root.add(chassis); root.name = 'f1'; chassis.add(get('car'));
  const swG = new THREE.Group(), sw = get('steer'); swG.position.set(...WHEEL); swG.rotation.z = TILT; swG.add(sw); chassis.add(swG);
  const W = []; for (const [n, x, z, r, h] of [['wheelF', FX, FY, FR, 0.15], ['wheelR', RX, RY, RR, 0.20]]) for (const s of [-1, 1]) { const yaw = new THREE.Group(), roll = get(n); yaw.position.set(x, r, s * z); const side = new THREE.Group(); side.rotation.y = s > 0 ? Math.PI : 0; yaw.add(side); side.add(roll);
      const d = new THREE.Mesh(new THREE.CircleGeometry(r * 0.665 - 0.012, 40), new THREE.MeshBasicMaterial({ map: blurTex(), transparent: true, opacity: 0, depthWrite: false })); d.rotation.set(0, Math.PI, 0); d.position.z = -h * 0.985; const spinD = new THREE.Group(); spinD.add(d); side.add(spinD); Object.assign(d.userData, { noInk: true, noDepth: true, noCheck: true, noFit: true }); d.visible = false; root.add(yaw); W.push({ yaw, roll, disc: d, spinD, s, r, front: x > 0 }); }
  const sh = blob(), spr = makeSpray(); root.add(sh, spr);
  // roll: exact while a wheel turns less than 0.25 rad a frame; faster, the spokes blur out and only a soft glint turns, never faster than that
  const spin = (angle, speed = 0, t = 0) => { for (const w of W) { const rate = Math.abs(speed) / w.r / 30, b = ss(0.12, 0.27, rate), an = angle * (RR / w.r), cap = 6.0 * t; const A = rate > 0.25 ? cap : an; w.roll.rotation.z = w.s > 0 ? A : -A; w.disc.visible = b > 0.01; w.disc.material.opacity = b; w.spinD.rotation.z = w.s > 0 ? cap : -cap; } };
  let st = 0; const steer = (a = 0) => { st = a; for (const w of W) if (w.front) w.yaw.rotation.y = a; sw.rotation.x = -a * 2.2; };
  const rainLight = (t) => { const on = t === true || (typeof t === 'number' && (t * 4) % 1 < 0.55); M.lamp.color.set(on ? '#ff3a2e' : '#6a1016'); if (on) M.lamp.color.multiplyScalar(1.5); };
  const spray = (t, speed = 0, q = {}) => { const u = spr.material.uniforms; spr.visible = speed > 2 && (q.k ?? 1) > 0; u.uT.value = t; u.uV.value = speed; u.uK.value = q.k ?? 1; u.uL.value = q.len ?? 7; };
  const grip = (s, v = new THREE.Vector3()) => sw.localToWorld(v.set(-0.012, 0.040, s * 0.112));   // s: -1 the grip on the car's left, 1 on its right
  const U = root.userData; Object.assign(U, { spec: S, seat: new THREE.Vector3(...SEAT), chassis, mats: M, wheels: Object.assign(W, { spin }), steer, rainLight, spray, grip, shadow: sh,
    drive(t, q = {}) { const v = q.speed ?? 0; spin((q.dist ?? 0) / RR, v, t); steer(q.steer ?? 0); rainLight(q.rain === false ? false : t); spray(t, v, { k: q.spray === false ? 0 : q.spray === undefined || q.spray === true ? 1 : q.spray, len: q.len }); const j = Math.min(1, Math.abs(v) / 40) * 0.0035;
      chassis.position.y = j * (Math.sin(t * 47) + Math.sin(t * 31 + 1)); chassis.rotation.z = -(q.brake ?? 0) * 0.012 + j * 0.4 * Math.sin(t * 23); chassis.rotation.x = -(q.steer ?? 0) * Math.min(1, v / 30) * 0.05; },
    sitIn(c, t, expr = 'focus', q = {}) { gloves(c, q.gloves); const cam = q.cam || X.cam; root.updateMatrixWorld(true); const yaw = Math.atan2(root.matrixWorld.elements[0], root.matrixWorld.elements[2]) + (q.look || 0), R = c.root, T3 = THREE;
      const p = chassis.localToWorld(new T3.Vector3(SEAT[0] + (q.lean || 0) * 0.5, 0, 0)); R.visible = true; R.position.copy(p); R.rotation.set(0, yaw, 0);
      if (!c.f1Patch) { c.f1Patch = true; const f = c.face2cam; c.face2cam = (...a) => { for (const g of R.children) if (g !== c.body && g.isGroup) g.visible = true; return f(...a); }; }   // his ground shadow is off in the car, back on when he stands
      c.face2cam(cam, q.k2cam ?? 0.86);
      const sit = { seat: SEAT[1], tuck: true, hl: [-0.2, 1.0, 0.3], hr: [0.2, 1.0, 0.3] }; c.pose('sit', t, sit); R.updateMatrixWorld(true);
      // hand targets: the wheel's grips in body space, through the inverse of sticky.js arm() (slope, spread, height map)
      const bw = (c.spec.bw ?? 0.184) - 0.135, iy = (y) => { let a = 0.2, b = 2.2; for (let i = 0; i < 26; i++) { const m = (a + b) / 2, h = m < 0.9 ? m + 0.02 * Math.max(0, (m - 0.5) / 0.4) : m + 0.02 - 0.15 * Math.min(1, (m - 0.9) / 0.5); if (h < y) a = m; else b = m; } return (a + b) / 2; };
      const inv = (w) => { const v = c.body.worldToLocal(w), s = Math.sign(v.x) || 1, a = Math.abs(v.x), e = 0.8 + bw / 0.2; return [s * (a < 0.2 * e ? a / e : (a - bw) / 0.8), iy(v.y), v.z / 0.55]; };
      const hand = (k, s) => Array.isArray(k) ? k : k === 'up' ? [s * 0.42, 1.95 + Math.sin(t * 9) * 0.03, 0.12] : k === 'fist' ? [s * 0.40, 1.72 + Math.abs(Math.sin(t * 8)) * 0.12, 0.2] : inv(grip(-s));   // sticky's 'r' arm is on +x, which is the car's left when he faces the nose
      sit.hl = hand(q.hl, -1); sit.hr = hand(q.hr, 1); c.pose('sit', t, sit); const b = q.bob ?? 1; c.head.position.y += b * 0.004 * Math.sin(t * 2.3); c.head.rotation.z += b * 0.025 * Math.sin(t * 1.3 + 0.6) - st * 0.18;
      if (q.turn !== undefined) c.turn = q.turn; else if (c.turn !== null) c.turn = null; c.face(expr, t, q.talk || 0, q); for (const g of c.root.children) if (g !== c.body && g.isGroup) g.visible = false; if (q.helmet) wear(c, q.helmet); return c; } });
  steer(0); spin(0); rainLight(false); return root; }

export const driverSpec = (o = {}) => { const c = o.color || '#d3151b', t = o.trim || '#ffffff'; const { color, trim, ...r } = o; return { bean: true, seed: 531, hat: 'none', costume: { base: c, collar: t, belt: t, buckle: '#d9d9e2', trousers: c, seed: 531 }, sleeve: c, legC: c, shoe: '#f4f1ea', ...r }; };

// ---------- the helmet: drawn in head coordinates (fit.js frame, head centre = 0), the opening slides with the face, the shell stays on the outline ----------
export function makeHelmet(X, color = '#d3151b', o = {}) { const T = THREE, R = o.R ?? 0.27, trim = o.trim || '#ffffff', accent = o.accent || '#17121c', Z = 0.055 + 0.010, g = new T.Group(), parts = [];
  const lit = (c, q = {}) => ownEnv(new T.MeshPhysicalMaterial({ color: c, roughness: 0.55, clearcoat: 1, clearcoatRoughness: 0.08, side: T.DoubleSide, ...q }), 0.5);
  // outer edge: the head's own oval plus the shell's thickness; inner edge: a rounded opening that clears brows, eyes and mouth
  const OUT = (a) => { const s = Math.sin(a), y = s > 0 ? s * (0.95 * R + 0.045) : s * (0.95 * R + 0.012), yy = Math.max(-0.95 * R * 0.999, Math.min(0.95 * R * 0.999, y / (s > 0 ? 1 + 0.045 / (0.95 * R) : 1 + 0.012 / (0.95 * R)))); return [Math.sign(Math.cos(a)) * (headHalf(R, yy) + 0.038 * (0.55 + 0.45 * Math.min(1, Math.abs(Math.cos(a)) * 1.4))) , y]; };
  const INN = (a) => { const c = Math.cos(a), s = Math.sin(a), e = 2 / 3.0; return [Math.sign(c) * Math.abs(c) ** e * 0.196 * (s < 0 ? 1 - 0.17 * s * s : 1), -0.055 + Math.sign(s) * Math.abs(s) ** e * (s > 0 ? 0.190 : 0.172)]; };
  const grid = (nu, nv, f, mat, back) => { const pos = [], edge = [], ix = [], col = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * 2 * Math.PI + Math.PI / 2, q = f(a, j / nv); pos.push(q[0], q[1], q[2]); edge.push(Math.max(0.01, Math.abs(OUT(Math.asin(clamp(q[1] / (0.95 * R + 0.045), -1, 1)))[0]), Math.abs(q[0]))); if (i < nu && j < nv) { const v = j * (nu + 1) + i; back ? ix.push(v, v + 1, v + nu + 1, v + 1, v + nu + 2, v + nu + 1) : ix.push(v, v + nu + 1, v + 1, v + 1, v + nu + 1, v + nu + 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.castShadow = true; m.frustumCulled = false; g.add(m); parts.push({ geo, fit: new Float32Array(pos), edge: new Float32Array(edge), follow: 1, key: '', mesh: m }); return m; };
  const mix = (A, B, k) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
  const dome = (k) => 0.062 * Math.sqrt(clamp(1 - (1 - k) ** 2.4)) ;
  const at = (a, k) => { const p = mix(OUT(a), INN(a), k); return [p[0], p[1], Z + dome(k)]; };
  // the paint: a canvas in head metres (stripes, visor pivots, seams), so it slides and stretches with the shell
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; { const x = cv.getContext('2d'), k = 1024 / 0.72, PX = (m) => 512 + m * k, PY = (m) => 512 - m * k; x.fillStyle = color; x.fillRect(0, 0, 1024, 1024);
    const pl = (P, f, lw) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(PX(a), PY(b)) : x.moveTo(PX(a), PY(b))); if (f) { x.closePath(); x.fillStyle = f; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); } };
    pl([[-0.062, 0.36], [0.062, 0.36], [0.052, 0.1], [-0.052, 0.1]], trim); pl([[-0.026, 0.36], [0.026, 0.36], [0.021, 0.1], [-0.021, 0.1]], accent);   // crown stripes
    for (const s of [-1, 1]) { pl([[s * 0.40, -0.015], [s * 0.18, -0.045], [s * 0.18, -0.105], [s * 0.40, -0.095]], trim); pl([[s * 0.40, -0.115], [s * 0.18, -0.125], [s * 0.18, -0.142], [s * 0.40, -0.135]], trim); } }   // cheek flashes
  const htex = new T.CanvasTexture(cv); htex.colorSpace = T.SRGBColorSpace; htex.anisotropy = 8; const uvOn = (m) => { const p = m.geometry.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + p.getX(i) / 0.72; uv[i * 2 + 1] = 0.5 + p.getY(i) / 0.72; } m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2)); return m; };
  const shell = lit('#ffffff', { map: htex }), shellF = lit('#ffffff', { map: htex, side: T.BackSide }), inside = new T.MeshStandardMaterial({ color: '#2a2733', roughness: 0.95, side: T.FrontSide }), tm = lit(trim), am = lit('#22202a', { clearcoat: 0.3, clearcoatRoughness: 0.4 });
  uvOn(grid(72, 12, (a, v) => at(a, v * 0.86), shell)); grid(72, 3, (a, v) => { const p = at(a, 0.86 + v * 0.07); p[2] += 0.003; return p; }, tm);
  grid(72, 5, (a, v) => { const k = v * Math.PI, p = mix(OUT(a), INN(a), 0.93 + 0.07 * (1 - Math.cos(k)) / 2); return [p[0], p[1], Z + 0.056 + 0.010 * Math.sin(k) - 0.050 * ss(0.5, 1, v)]; }, am);   // padded lip
  { const m = uvOn(grid(48, 9, (a, v) => { const p = OUT(a), r = Math.cos(v * Math.PI / 2); return [p[0] * r, p[1] * r, 0.034 - 0.085 * Math.sin(v * Math.PI / 2)]; }, shellF, true)), q = new T.Mesh(m.geometry, inside); parts.at(-1).follow = 0; q.frustumCulled = false; g.add(q);   // the back of the shell, seen from behind and above
    const w = uvOn(grid(72, 1, (a, v) => { const p = OUT(a); return [p[0], p[1], Z - v * (Z - 0.034)]; }, lit('#ffffff', { map: htex, side: T.FrontSide }))), wi = new T.Mesh(w.geometry, new T.MeshStandardMaterial({ color: '#2a2733', roughness: 0.95, side: T.BackSide })); parts.at(-1).follow = 0; wi.frustumCulled = false; g.add(wi); }
  // visor, flipped up on the brow: a smoked band with a bright top edge and a pivot at each end
  const band = (h0, h1, w, zz, mat, bulge) => { const nu = 30, nv = 6, pos = [], edge = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu * 2 - 1, v = j / nv, x = w * Math.sin(u * 1.32) / Math.sin(1.32), dip = 0.050 * Math.abs(u) ** 2.6, y = h0 + (h1 - h0) * v * (1 - 0.35 * Math.abs(u) ** 3) - dip; pos.push(x, y, zz + bulge * Math.sin(Math.PI * (0.25 + 0.6 * v)) - 0.050 * u * u); edge.push(Math.max(0.26, Math.abs(x) + 0.03)); if (i < nu && j < nv) { const q = j * (nu + 1) + i; ix.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new T.Mesh(geo, mat); m.frustumCulled = false; g.add(m); parts.push({ geo, fit: new Float32Array(pos), edge: new Float32Array(edge), follow: 1, key: '' }); return m; };
  const VC = o.visor || '#27324a'; band(0.137, 0.226, 0.236, Z + 0.070, new T.MeshBasicMaterial({ color: INK }), 0.012); band(0.144, 0.219, 0.229, Z + 0.073, lit(VC, { roughness: 0.2 }), 0.014); band(0.184, 0.200, 0.200, Z + 0.080, new T.MeshBasicMaterial({ color: '#9fc0ea' }), 0.012);
  for (const s of [-1, 1]) for (const [r, c, z] of [[0.030, INK, 0.030], [0.024, '#c9ccd8', 0.032], [0.010, INK, 0.034]]) { const geo = new T.CircleGeometry(r, 20).translate(s * 0.232, 0.098, Z + z), p = geo.attributes.position, m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c })); m.frustumCulled = false; g.add(m); const mid = 0.232; parts.push({ geo, fit: new Float32Array(p.array), edge: new Float32Array(p.count).fill(0.30), follow: 1, key: '', disc: [s * mid] }); }
  g.traverse(q => { if (q.isMesh) q.userData.noCheck = true; });
  const u = g.userData; u.parts = parts; u.fit = (c) => { const f = faceTurn(c), key = f.s.toFixed(4) + f.q.toFixed(3); for (const p of parts) { if (p.key === key) continue; p.key = key; const a = p.geo.attributes.position, dx = p.disc ? warpX(p.disc[0], 0.30, f.s, f.q) - p.disc[0] : 0;
    for (let i = 0; i < a.count; i++) a.setXYZ(i, p.disc ? p.fit[i * 3] + dx : p.follow ? warpX(p.fit[i * 3], p.edge[i], f.s, f.q) : p.fit[i * 3], p.fit[i * 3 + 1], p.fit[i * 3 + 2]); a.needsUpdate = true; } };
  u.rest = () => { for (const p of parts) { if (p.key === 'rest') continue; p.key = 'rest'; const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, p.fit[i * 3], p.fit[i * 3 + 1], (p.fit[i * 3 + 2] - 0.05) * 2.6); a.needsUpdate = true; } }; u.rest(); return g; }
