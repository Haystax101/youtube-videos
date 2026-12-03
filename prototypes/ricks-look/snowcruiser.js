// The 1939 Antarctic Snow Cruiser (Thomas Poulter, Armour Institute) and the Beechcraft Staggerwing it carried on its
// roof, for the Ricks look. Same build language as interiors.js / modern.js: makeKit helpers (baked ink normals, metre
// UVs), painted textures with relief (kit.js paint), MeshStandard materials only (tone.js wraps them), static parts
// merged per material. 1 unit = 1 m, y up, ground at y = 0 with the wheels down, front toward +x, centreline z = 0.
//
//   import { snowCruiser, staggerwing } from '../../prototypes/ricks-look/snowcruiser.js';
//   const SC = snowCruiser(THREE, { plane: true, chains: false, spares: false, lights: 0 });  scene.add(SC);
//     SC.userData.spin(a)         rotate all four wheels by a radians (a = distance / 1.5 for rolling; + = forward)
//     SC.userData.setChains(b)    snow chains wrapped on the two rear tyres
//     SC.userData.setSpares(b)    the spare tyres doubled up on the front wheels (outboard, as they tried at Little America)
//     SC.userData.setRetract(k)   0 = wheels down (4.9 m tall), 1 = wheels pulled up into the body: the body settles
//                                 1.2 m onto the snow (3.7 m tall). marks (except wheels) follow the body.
//     SC.userData.lights(k)       cab windows, portholes and headlamps glow 0..1 (night shots)
//     SC.userData.marks           local Vector3s: door (on the ground outside the +z door), cab (front window band
//                                 centre), roof (a standing spot on the roof by the hatch), plane (where the plane's
//                                 origin sits), wheelFL / FR / RL / RR (hub centres, R = -z side... see below), exhaust
//                                 (top of the stack, fx.js smoke point: SC.localToWorld(m.exhaust.clone()))
//                                 wheel names: F = front (+x), R = rear; L = +z side, R = -z side.
//     SC.userData.wheels          [FL, FR, RL, RR] groups (hub centre; rotate .children[0] yourself if you need to)
//     SC.userData.plane           the Staggerwing group on the roof (hide it, or lift it off: it is a normal child)
//     SC.userData.body            the sprung part (everything but the wheels)
//     SC.userData.size            { L: 17, W: 6, H: 4.9 }
//   const P = staggerwing(THREE, { scheme: 'cream' | 'silver' });   // origin on the ground under the main wheels,
//     nose +x, sits tail-down on its tail wheel. P.userData.spinProp(a), P.userData.prop, P.userData.size {L, span, H}
//
// Facts it is built to: about 17 m long, 6 m wide, 3 m smooth treadless tyres 0.85 m wide set close to the middle with
// long round overhangs fore and aft (to bridge crevasses), raised glazed control cab at the front, side door with fold
// steps, roof hatches and vents, the plane in a cradle on the rear roof with its wings overhanging both sides.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const sh = K.shade;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- textures -----------------------------------------
// riveted sheet-metal paint: one 512 px tile = 3 m; vertical panel seams every 1.5 m with rivet rows both sides,
// soft brush blotches, a few lighter polish streaks along the length
function panelTex(T, base, seed = 1) { return cache(T, 'panel' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, [sh(base, 0.9), sh(base, 1.08)], 0.06, 0.12, 30, 140);
  for (let i = 0; i < 40; i++) { x.strokeStyle = rgba(sh(base, r() < 0.5 ? 1.12 : 0.92), 0.07); x.lineWidth = 4 + r() * 10; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.lineTo(u + 60 + r() * 160, v + (r() - 0.5) * 6); x.stroke(); }
  for (const u of [0, w / 2]) { x.fillStyle = sh(base, 0.7); x.fillRect(u - 2, 0, 4, h); x.fillStyle = rgba(sh(base, 1.25), 0.5); x.fillRect(u + 2, 0, 2, h); hx.fillStyle = '#404040'; hx.fillRect(u - 3, 0, 6, h);
    for (const du of [-12, 12]) for (let v = 6; v < h; v += 21) { x.fillStyle = sh(base, 0.8); x.beginPath(); x.arc(u + du + 1, v + 1, 3, 0, TAU); x.fill(); x.fillStyle = sh(base, 1.2); x.beginPath(); x.arc(u + du, v, 2.4, 0, TAU); x.fill();
      const g = hx.createRadialGradient(u + du, v, 0, u + du, v, 4.5); g.addColorStop(0, '#d0d0d0'); g.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = g; hx.fillRect(u + du - 5, v - 5, 10, 10); } } }, { strength: 2.4 })); }
function glassTex(T) { return cache(T, 'glass', () => K.paint(T, 256, 256, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fd2f2'); g.addColorStop(1, '#4f86b8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,0.32)'; for (const [u, d] of [[30, 40], [110, 16], [170, 28]]) { x.beginPath(); x.moveTo(u, h); x.lineTo(u + d, h); x.lineTo(u + d + 120, 0); x.lineTo(u + 120, 0); x.fill(); } }, { normal: false })); }
function rubberTex(T) { return cache(T, 'rubber', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(4), base = '#474752'; x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 30, [sh(base, 0.85), sh(base, 1.2)], 0.08, 0.16, 10, 50); }, { strength: 0.6 })); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  return { red: X(panelTex(T, '#d42a1f', 3), { roughness: 0.42 }), cream: X(panelTex(T, '#f3e6c4', 5), { roughness: 0.45 }), under: S({ color: '#4a4c58', roughness: 0.8 }), well: S({ color: '#2e2f38', roughness: 0.9 }),
    trim: S({ color: '#3a3c46', roughness: 0.5 }), steel: S({ color: '#a4abb6', roughness: 0.35, metalness: 0.45 }), chrome: S({ color: '#dde3ea', roughness: 0.2, metalness: 0.7 }),
    tyre: S({ map: rubberTex(T).map, color: '#ffffff', roughness: 0.48 }), hub: S({ color: '#b8bec8', roughness: 0.35, metalness: 0.35 }), cap: S({ color: '#d42a1f', roughness: 0.35 }),
    chain: S({ color: '#b4bac4', roughness: 0.3, metalness: 0.6 }), wood: S({ color: '#a8743e', roughness: 0.8 }), rope: S({ color: '#c9a868', roughness: 0.9 }) }; }); }
// switchable glows (per cruiser so two cruisers can differ)
function lightMats(T) { const g = glassTex(T); const glass = new T.MeshStandardMaterial({ map: g.map, color: '#ffffff', roughness: 0.08, metalness: 0.1, emissive: '#ffd27a', emissiveIntensity: 0 });
  const lamp = new T.MeshStandardMaterial({ color: '#fff4d0', roughness: 0.15, emissive: '#ffe6a0', emissiveIntensity: 0.35 }), tail = new T.MeshStandardMaterial({ color: '#ff4a3a', roughness: 0.2, emissive: '#c01010', emissiveIntensity: 0.3 });
  return { glass, lamp, tail, set(k) { glass.emissiveIntensity = 1.6 * k; glass.color.set(k > 0.5 ? '#ffe2a0' : '#ffffff'); lamp.emissiveIntensity = 0.35 + 2.6 * k; tail.emissiveIntensity = 0.3 + 1.4 * k; } }; }

// ---------------------------------------------------------------- loft ---------------------------------------------
// rounded-rectangle cross-section in the z-y plane: half width hw, bottom yb, top yt, corner radii rT / rB; bands =
// [[y0, y1, kind]] on the straight vertical sides. Returns { pts: [[z, y]], kinds } (closed loop, bottom centre first,
// +z side, top, -z side); kinds[i] names the segment pts[i] -> pts[i + 1]. Point count never changes (bands clamp).
function rrSection(hw, yb, yt, rT, rB, bands = [], nB = 4, nT = 7) {
  const R = [[0, yb]], KR = []; const push = (p, k) => { KR.push(k); R.push(p); };
  push([(hw - rB) * 0.5, yb], 'bot'); push([hw - rB, yb], 'bot');
  for (let i = 1; i <= nB; i++) { const a = -Math.PI / 2 + i / nB * Math.PI / 2; push([hw - rB + Math.cos(a) * rB, yb + rB + Math.sin(a) * rB], 'cb'); }
  const s0 = yb + rB, s1 = Math.max(s0, yt - rT); let prev = s0;
  for (const [y0, y1, kd] of bands) { const a = clamp(y0, s0, s1), b = clamp(y1, s0, s1); push([hw, Math.max(prev, a)], 'side'); push([hw, Math.max(prev, b)], kd); prev = Math.max(prev, b); }
  push([hw, s1], 'side');
  for (let i = 1; i <= nT; i++) { const a = i / nT * Math.PI / 2; push([hw - rT + Math.cos(a) * rT, s1 + Math.sin(a) * rT], 'ct'); }
  push([(hw - rT) * 0.5, s1 + rT], 'top'); push([0, s1 + rT], 'top');
  const m = R.length - 1, pts = R.slice(), kinds = KR.slice();
  for (let i = m - 1; i >= 1; i--) pts.push([-R[i][0], R[i][1]]);
  for (let i = m - 1; i >= 0; i--) kinds.push(KR[i]);
  return { pts, kinds };
}
// samples: [{ x, step }] in increasing x; sec(sample) -> { pts: [[z, y, dx?]], kinds }. step = this interval (from the
// previous sample) gets its own vertices so normals do not smear across a hard step. cls(kind, xm, ym, zm) -> material
// key. Returns { key: BufferGeometry } sharing one smooth normal set. UVs in metres / tile (u along x, v around).
function loft(T, samples, sec, cls, tile = 3, zBreaks = null) {
  const P = [], UV = [], idx = {}, all = []; const secs = samples.map(sec), n = secs[0].pts.length;
  const row = (i) => { const base = P.length / 3, s = secs[i], x = samples[i].x; let arc = 0;
    for (let j = 0; j <= n; j++) { const p = s.pts[j % n]; if (j > 0) { const q = s.pts[j - 1]; arc += Math.hypot(p[0] - q[0], p[1] - q[1]); } P.push(x + (p[2] || 0), p[1], p[0]); UV.push(x / tile, arc / tile); } return base; };
  const shared = []; const get = (i) => (shared[i] ??= row(i));
  for (let i = 0; i < samples.length - 1; i++) { const step = samples[i + 1].step, a0 = step ? row(i) : get(i), b0 = step ? row(i + 1) : get(i + 1), s = secs[i], s2 = secs[i + 1];
    for (let j = 0; j < n; j++) { const a = a0 + j, b = b0 + j, c = b0 + j + 1, d = a0 + j + 1, p = s.pts[j], q = s.pts[(j + 1) % n], p2 = s2.pts[j], q2 = s2.pts[(j + 1) % n];
      const xm = (samples[i].x + samples[i + 1].x) / 2, ym = (p[1] + q[1] + p2[1] + q2[1]) / 4, zm = (p[0] + q[0] + p2[0] + q2[0]) / 4, key = cls(s.kinds[j], xm, ym, zm);
      (idx[key] ??= []).push(a, b, d, b, c, d); all.push(a, b, d, b, c, d); } }
  // flat caps on samples marked cap (their section has zero corner radii): horizontal strips between the +z and -z
  // side points, split at zBreaks, classified like the rest. Winding fixed by the wanted normal (+x front, -x back).
  for (const ci of [0, samples.length - 1]) { if (!samples[ci].cap) continue; const s = secs[ci], m = n / 2, x = samples[ci].x, want = ci === 0 ? -1 : 1;
    for (let i = 0; i < m; i++) { const a = s.pts[i], b = s.pts[i + 1]; if (Math.abs(b[1] - a[1]) < 1e-5) continue; const zr = Math.max(a[0], b[0]); if (zr < 1e-4) continue;
      const zs = [-zr, ...(zBreaks || []).filter(z => Math.abs(z) < zr - 1e-3), zr].sort((p, q) => p - q);
      for (let q = 0; q < zs.length - 1; q++) { const z0 = zs[q], z1 = zs[q + 1], base = P.length / 3, xa = x + (a[2] || 0), xb = x + (b[2] || 0);
        P.push(xa, a[1], z0, xa, a[1], z1, xb, b[1], z1, xb, b[1], z0); UV.push(z0 / tile, a[1] / tile, z1 / tile, a[1] / tile, z1 / tile, b[1] / tile, z0 / tile, b[1] / tile);
        const ux = (xb - xa), uy = b[1] - a[1], nx = uy * (z1 - z0) * 1;   // sign of the x normal for order (0,1,2)
        const tri = nx * want > 0 ? [base, base + 2, base + 1, base, base + 3, base + 2] : [base, base + 1, base + 2, base, base + 2, base + 3]; void ux;
        const key = cls(s.kinds[i], x, (a[1] + b[1]) / 2, (z0 + z1) / 2); (idx[key] ??= []).push(...tri); all.push(...tri); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(all); g.computeVertexNormals();
  const out = {}; for (const k in idx) { const gg = new T.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) gg.setAttribute(a, g.attributes[a]); gg.setIndex(idx[k]); out[k] = gg; } return out;
}
// superellipse end samples: t (0 -> 1 along the end) and s (1 -> 0 section scale), t^p + s^p = 1
function endSamples(x0, len, dir, N, p) { const o = []; for (let k = 1; k <= N; k++) { const th = k / N * Math.PI / 2, t = Math.pow(Math.sin(th), 2 / p), s = k === N ? 0 : Math.pow(Math.cos(th), 2 / p); o.push({ x: x0 + dir * t * len, s, t }); } return dir > 0 ? o : o.reverse(); }

// ---------------------------------------------------------------- body dimensions ----------------------------------
const D = { L: 17, HW: 3.0, YB: 1.2, YT: 4.2, RT: 0.62, RB: 0.2, XW: 3.05, WR: 1.5, WCY: 1.5, RA: 1.62, WZ: 2.5, TW: 0.85, XF: 5.9, LF: 2.6, YCF: 2.55, XR: -6.1, LR: 2.4, YCR: 2.65,
  STRIPE: [3.28, 3.54], DROP: 1.2 };
const NOSE = { front: { Rs: 1.9, Rt: 1.25, Rb: 0.75 }, rear: { Rs: 1.9, Rt: 1.1, Rb: 0.8 } };

// ---------------------------------------------------------------- snow cruiser -------------------------------------
export function snowCruiser(T, o = {}) {
  const M = mats(T), LM = lightMats(T), root = new T.Group(); root.name = 'snowCruiser'; const body = new T.Group(); body.name = 'snowCruiserBody'; root.add(body);
  const k = makeKit(T, body), V = (x, y, z) => new T.Vector3(x, y, z);
  // --- main hull loft: flat-sided mid body with the two wheel-arch notches, superellipse noses fore and aft
  const S = []; S.push(...endSamples(D.XR, D.LR, -1, 16, 2.2).map(e => ({ ...e, end: NOSE.rear, yb: D.YB, cap: e.s === 0 })));
  const arches = [-D.XW, D.XW].map(xw => [xw - D.RA, xw + D.RA, xw]);
  const inArch = (x) => arches.some(([a, b]) => x > a - 1e-6 && x < b + 1e-6);
  const mids = []; for (let x = D.XR; x <= D.XF + 1e-6; x += 0.6) mids.push(Math.min(x, D.XF)); if (mids[mids.length - 1] < D.XF - 1e-6) mids.push(D.XF);
  const ex = mids.filter(x => !inArch(x)); for (const [a, b] of arches) ex.push(a, b); ex.sort((p, q) => p - q);
  for (const x of ex) { S.push({ x, s: 1, yb: D.YB });
    const A = arches.find(([a]) => Math.abs(a - x) < 1e-6); if (A) { const [, , xw] = A; for (let i = 0; i <= 26; i++) { const ph = Math.PI - i / 26 * Math.PI; S.push({ x: xw + D.RA * Math.cos(ph), s: 1, yb: D.WCY + D.RA * Math.sin(ph), step: i === 0 }); } S.push({ x: xw + D.RA, s: 1, yb: D.YB, step: true }); } }
  // drop duplicate x already pushed as the arch end (the plain sample at b)
  const S2 = []; for (const s of S) { const last = S2[S2.length - 1]; if (last && Math.abs(last.x - s.x) < 1e-6 && !s.step && last.yb === s.yb && last.s === s.s) continue; S2.push(s); }
  S2.push(...endSamples(D.XF, D.LF, 1, 16, 2.2).map(e => ({ ...e, end: NOSE.front, yb: D.YB, cap: e.s === 0 })));
  // nose section at f (1 -> 0): a rounded box end, side radius Rs, top Rt, bottom Rb; f = 0 leaves the flat front face
  const bodySec = (smp) => { if (smp.s === 1) return rrSection(D.HW, smp.yb, D.YT, D.RT, D.RB); const f = smp.s, E = smp.end;
    return rrSection(D.HW - E.Rs + E.Rs * f, D.YB + E.Rb - E.Rb * f, D.YT - E.Rt + E.Rt * f, D.RT * f, D.RB * f); };
  const hull = loft(T, S2, bodySec, (kd, xm) => kd === 'bot' ? (xm > D.XF + 0.9 || xm < D.XR - 0.9 ? 'red' : 'under') : 'red');
  const HM = []; for (const key in hull) HM.push(k.mesh(hull[key], M[key], 0, 0, 0, { ink: 'none' }));
  // --- control cab: a narrower glazed cabin on the front roof, raked wrap-round windscreen, cream frames
  const CAB = { x0: 3.9, x1: 7.35, hw: 1.95, yb: 3.5, yt: 4.9, yc: 4.45, lr: 0.7, lf: 1.45 }, xc0 = CAB.x0 + CAB.lr, xc1 = CAB.x1 - CAB.lf;
  const CS = [...endSamples(xc0, CAB.lr, -1, 8, 2.6).map(e => ({ ...e, cap: e.s === 0 }))]; { const xs = [xc0, xc1]; for (let x = xc0; x < xc1; x += 0.4) xs.push(x); for (const w of [[4.55, 5.05], [5.2, 5.7], [5.85, 6.35]]) xs.push(...w); xs.sort((a, b) => a - b).forEach((x, i) => { if (i && x - xs[i - 1] < 1e-3) return; CS.push({ x, s: 1, t: 0 }); }); } CS.push(...endSamples(xc1, CAB.lf, 1, 14, 2.4).map(e => ({ ...e, cap: e.s === 0 })));
  const WIN = [4.32, 4.7], bandsC = [[WIN[0] - 0.06, WIN[0], 'frame'], [WIN[0], WIN[1], 'win'], [WIN[1], WIN[1] + 0.06, 'frame']];
  const cabSec = (smp) => { const f = smp.s, front = smp.x > xc1, Rs = front ? 1.05 : 0.6, Rt = 0.16, Rb = 0.1;
    const sec = rrSection(CAB.hw - Rs + Rs * f, CAB.yb + Rb - Rb * f, CAB.yt - Rt + Rt * f, 0.16 * f, 0.1 * f, bandsC, 3, 5); if (!front || f === 1) return sec;
    const g = 1 - f; return { kinds: sec.kinds, pts: sec.pts.map(([z, y]) => [z, y, -0.35 * (y - CAB.yc) * g]) }; };
  const sideWin = [[4.55, 5.05], [5.2, 5.7], [5.85, 6.35]];
  const cab = loft(T, CS, cabSec, (kd, xm, ym, zm) => { if (kd === 'bot') return 'red'; if (kd === 'frame') return 'cream';
    if (kd === 'win') { if (xm > 6.3) { const az = Math.abs(zm); return az < 0.04 || (az > 0.43 && az < 0.5) ? 'cream' : 'glass'; } return sideWin.some(([a, b]) => xm > a && xm < b) ? 'glass' : 'cream'; } return 'red'; }, 3, [-0.5, -0.43, -0.04, 0.04, 0.43, 0.5]);
  for (const key in cab) k.mesh(cab[key], key === 'glass' ? LM.glass : M[key], 0, 0, 0, { ink: 'none' });
  // ray-cast helper: put a part on the hull surface (normal-aligned). from = outside point, dir = ray direction
  body.updateMatrixWorld(true); const rc = new T.Raycaster();
  const onHull = (from, dir) => { rc.set(from, dir.clone().normalize()); const h = rc.intersectObjects(HM, false)[0]; if (!h) return null; const nrm = h.face.normal.clone().transformDirection(h.object.matrixWorld); return { p: h.point.clone(), n: nrm }; };
  const orient = (m, hit, off = 0) => { m.position.copy(hit.p).addScaledVector(hit.n, off); m.lookAt(hit.p.clone().addScaledVector(hit.n, 2)); return m; };
  // --- cream trim ribbon round the whole hull at the belt line, ray-cast onto the surface so it wraps the noses
  { const rays = [], X0 = 4.8, X1 = -4.8, NA = 90;
    for (let x = X0; x >= X1 - 1e-6; x -= 0.3) rays.push([x, 20, 0, -1]);
    for (let i = 1; i < NA; i++) { const a = Math.PI / 2 + i / NA * Math.PI; rays.push([X1 + Math.cos(a) * 20, Math.sin(a) * 20, -Math.cos(a), -Math.sin(a)]); }
    for (let x = X1; x <= X0 + 1e-6; x += 0.3) rays.push([x, -20, 0, 1]);
    for (let i = 1; i < NA; i++) { const a = -Math.PI / 2 + i / NA * Math.PI; rays.push([X0 + Math.cos(a) * 20, Math.sin(a) * 20, -Math.cos(a), -Math.sin(a)]); }
    const Pp = [], UVr = [], Ir = []; let u = 0, prev = null;
    for (const [x, z, dx, dz] of rays) { const a = onHull(V(x, D.STRIPE[0], z), V(dx, 0, dz)), b = onHull(V(x, D.STRIPE[1], z), V(dx, 0, dz)); if (!a || !b) continue;
      const pa = a.p.addScaledVector(a.n, 0.03), pb = b.p.addScaledVector(b.n, 0.03); if (prev) u += pa.distanceTo(prev); prev = pa; Pp.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z); UVr.push(u / 3, 0, u / 3, 0.09); }
    const nr = Pp.length / 6; for (let i = 0; i < nr; i++) { const a = 2 * i, b = 2 * ((i + 1) % nr); Ir.push(a, b, a + 1, b, b + 1, a + 1); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(Pp, 3)); rg.setAttribute('uv', new T.Float32BufferAttribute(UVr, 2)); rg.setIndex(Ir); rg.computeVertexNormals();
    // outward check on the first sample (+z side): flip the winding if the normal points in
    if (rg.attributes.normal.getZ(0) < 0) { for (let i = 0; i < Ir.length; i += 3) { const t = Ir[i + 1]; Ir[i + 1] = Ir[i + 2]; Ir[i + 2] = t; } rg.setIndex(Ir); rg.computeVertexNormals(); }
    k.mesh(rg, M.cream, 0, 0, 0, { ink: 'none' }); }
  // --- portholes (chrome ring, glowing glass) fore and aft on both sides
  const port = (x, y, side, r = 0.27) => { const hit = onHull(V(x, y, side * 10), V(0, 0, -side)); if (!hit) return; const g = new T.Group(); body.add(g); orient(g, hit, 0);
    const kk = makeKit(T, g); kk.mesh(new T.TorusGeometry(r, 0.06, 5, 20), M.chrome, 0, 0, 0.02, { ink: 'none' }); kk.cyl(r, r, 0.04, LM.glass, 0, 0, 0.0, { rot: [Math.PI / 2, 0, 0], seg: 18, ink: 'none' });
    kk.mesh(new T.TorusGeometry(r + 0.08, 0.025, 3, 20), M.cream, 0, 0, 0.01, { ink: 'none' }); };
  for (const s of [-1, 1]) { for (const x of [5.15, 6.15, 7.05]) port(x, x > 6.9 ? 2.6 : 2.45, s, x > 6.9 ? 0.22 : 0.27); for (const x of [-5.15, -6.15, -7.05]) port(x, x < -6.9 ? 2.6 : 2.45, s, x < -6.9 ? 0.22 : 0.27); port(-1.0, 2.55, s, 0.22); port(1.0, 2.55, s, 0.22); }
  // --- headlamps and tail lamps on the noses; a cream rubbing strake round the front
  for (const s of [-1, 1]) { const h = onHull(V(20, 2.05, s * 1.35), V(-1, 0, 0)); if (h) { const g = new T.Group(); body.add(g); orient(g, h, -0.06); const kk = makeKit(T, g);
      kk.lathe([[0, 0.16], [0.2, 0.15], [0.26, 0.08], [0.28, 0]].reverse(), M.chrome, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24 }); kk.lathe([[0, 0.2], [0.14, 0.18], [0.21, 0.13]].reverse(), LM.lamp, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 24, ink: 'none' }); }
    const t = onHull(V(-20, 2.2, s * 1.5), V(1, 0, 0)); if (t) { const g = new T.Group(); body.add(g); orient(g, t, -0.02); const kk = makeKit(T, g); kk.box(0.22, 0.34, 0.12, LM.tail, 0, 0, 0.04, { r: 0.05 }); kk.box(0.3, 0.42, 0.06, M.chrome, 0, 0, 0, { r: 0.03 }); } }
  // --- wheel wells: dark liners between the tyres, rubber lips round the arches on both sides
  for (const [a, b, xw] of arches) { const sh2 = new T.Shape(); sh2.moveTo(a, D.YB + 0.01); sh2.lineTo(a, D.WCY); for (let i = 0; i <= 24; i++) { const ph = Math.PI - i / 24 * Math.PI; sh2.lineTo(xw + D.RA * Math.cos(ph), D.WCY + D.RA * Math.sin(ph)); } sh2.lineTo(b, D.YB + 0.01); sh2.closePath();
    k.ext(sh2, 2 * (D.WZ - D.TW / 2) - 0.1, M.well, 0, 0, 0, { bevel: 0, ink: 'none' });
    for (const s of [-1, 1]) { const pts = [[a, D.YB + 0.02, 0], [a, D.WCY, 0]]; for (let i = 1; i < 24; i++) { const ph = Math.PI - i / 24 * Math.PI; pts.push([xw + D.RA * Math.cos(ph), D.WCY + D.RA * Math.sin(ph), 0]); } pts.push([b, D.WCY, 0], [b, D.YB + 0.02, 0]);
      k.tube(pts.map(p => [p[0], p[1], s * (D.HW + 0.01)]), 0.07, M.trim, { segs: 44, radial: 6 }); } }
  // --- side doors (both sides) with porthole, handle and a fold-down step ladder to the snow
  for (const s of [-1, 1]) { const zf = s * D.HW; k.box(1.08, 1.84, 0.08, M.cream, 0, 2.3, zf, { r: 0.04 }); k.box(0.92, 1.7, 0.1, M.red, 0, 2.28, zf + s * 0.02, { r: 0.04, uv: 3 });
    k.mesh(new T.TorusGeometry(0.17, 0.04, 8, 24), M.chrome, 0, 2.74, zf + s * 0.075, { ink: 'none' }); k.cyl(0.17, 0.17, 0.03, LM.glass, 0, 2.74, zf + s * 0.07, { rot: [Math.PI / 2, 0, 0], seg: 20, ink: 'none' });
    k.box(0.06, 0.24, 0.06, M.chrome, 0.32, 2.3, zf + s * 0.12, { r: 0.02 }); k.box(0.05, 0.05, 0.1, M.chrome, 0.32, 2.4, zf + s * 0.09, { r: 0 }); k.box(0.05, 0.05, 0.1, M.chrome, 0.32, 2.2, zf + s * 0.09, { r: 0 });
    for (const hy of [1.7, 2.88]) k.box(0.1, 0.16, 0.06, M.trim, -0.47, hy, zf + s * 0.06, { r: 0.02 });
    // ladder: two rails splaying out to the snow, three treads
    for (const dx of [-0.36, 0.36]) { const r1 = k.box(0.07, 1.42, 0.07, M.steel, dx, 0.7, zf + s * 0.32, { r: 0.02 }); r1.rotation.x = s * 0.34; }
    for (let i = 0; i < 3; i++) { const y = 0.3 + i * 0.36, zz = zf + s * (0.55 - i * 0.12); k.box(0.78, 0.06, 0.24, M.steel, 0, y, zz, { r: 0.02 }); }
    k.tube([[0.6, 3.12, zf + s * 0.06], [0.62, 3.12, zf + s * 0.14], [0.62, 1.7, zf + s * 0.14], [0.6, 1.7, zf + s * 0.06]], 0.025, M.chrome, { segs: 16, radial: 6 }); }
  // --- roof: hatches, mushroom vents, rails, searchlight, radio mast, exhaust stack
  const RY = D.YT;
  const hatch = (x, z, w = 0.95) => { k.box(w + 0.14, 0.1, w + 0.14, M.trim, x, RY + 0.05, z, { r: 0.04 }); k.box(w, 0.16, w, M.cream, x, RY + 0.12, z, { r: 0.06, uv: 3 }); k.box(0.42, 0.05, 0.06, M.chrome, x, RY + 0.23, z, { r: 0.02 });
    for (const dz of [-0.25, 0.25]) k.cyl(0.05, 0.05, 0.12, M.trim, x - w / 2 - 0.02, RY + 0.12, z + dz, { rot: [Math.PI / 2, 0, 0], seg: 10 }); };
  hatch(2.55, 0.0); hatch(-7.0, 0, 0.75);
  const vent = (x, z, h = 0.45) => { k.cyl(0.11, 0.13, h, M.cream, x, RY + h / 2, z, { seg: 14 }); k.lathe([[0, 0.12], [0.24, 0.1], [0.27, 0.03], [0.22, -0.02], [0.12, -0.02]].reverse(), M.cream, x, RY + h, z, { seg: 18 }); };
  vent(1.7, 1.8); vent(1.7, -1.8); vent(-0.2, 2.25, 0.35); vent(-0.2, -2.25, 0.35);
  for (const s of [-1, 1]) { const zr = s * 2.55, pts = []; for (let x = -5.8; x <= 3.4 + 1e-6; x += 1.15) { k.cyl(0.03, 0.03, 0.42, M.steel, x, RY + 0.21, zr, { seg: 8 }); pts.push([x, RY + 0.42, zr]); }
    k.tube(pts, 0.03, M.steel, { segs: 40, radial: 6 }); }
  { const g = new T.Group(); g.position.set(5.0, CAB.yt, 0); body.add(g); const kk = makeKit(T, g); kk.cyl(0.06, 0.09, 0.22, M.trim, 0, 0.11, 0, { seg: 10 }); kk.box(0.1, 0.12, 0.5, M.trim, 0, 0.26, 0, { r: 0.03 });
    kk.lathe([[0.0, -0.22], [0.2, -0.2], [0.22, 0.12], [0.18, 0.16]], M.red, 0.04, 0.42, 0, { rot: [0, 0, -Math.PI / 2], seg: 20 }); kk.cyl(0.18, 0.18, 0.02, LM.lamp, 0.21, 0.42, 0, { rot: [0, 0, Math.PI / 2], seg: 20, ink: 'none' }); }
  k.cyl(0.035, 0.05, 1.9, M.steel, 4.2, CAB.yt + 0.95, -1.4, { seg: 8 }); k.sph(0.07, M.cream, 4.2, CAB.yt + 1.92, -1.4, { seg: 10, seg2: 8 }); k.cyl(0.12, 0.12, 0.12, M.trim, 4.2, CAB.yt + 0.06, -1.4, { seg: 12 });
  const EX = V(3.35, RY + 1.25, -2.15); k.cyl(0.13, 0.13, 1.1, M.trim, EX.x, RY + 0.6, EX.z, { seg: 14 }); k.cyl(0.16, 0.13, 0.12, M.steel, EX.x, EX.y - 0.06, EX.z, { seg: 14 }); k.cyl(0.2, 0.2, 0.08, M.trim, EX.x, RY + 0.04, EX.z, { seg: 14 });
  // --- plane cradle: two steel rails with wheel chocks, a tail rest, tie-down cables
  const PX = -1.2, PY = RY + 0.18; for (const s of [-1, 1]) { k.box(2.0, 0.16, 0.3, M.steel, PX, RY + 0.08, s * 1.06, { r: 0.03 }); for (const dx of [-0.42, 0.42]) { const w = k.box(0.28, 0.2, 0.28, M.wood, PX + dx, PY + 0.08, s * 1.06, { r: 0.03 }); w.rotation.z = dx > 0 ? 0.5 : -0.5; } }
  k.box(0.3, 0.16, 2.4, M.steel, PX, RY + 0.08, 0, { r: 0.03 }); k.box(0.7, 0.2, 0.6, M.wood, PX - 5.72, RY + 0.06, 0, { r: 0.04 });
  // --- plane
  const plane = o.plane === false ? null : staggerwing(T, { scheme: o.planeScheme || 'cream' }); if (plane) { plane.position.set(PX, PY, 0); plane.userData.keep = true; body.add(plane);
    // tie-down cables from the outer struts / lower wing to the roof edge
    for (const s of [-1, 1]) for (const xx of [PX + 0.2, PX - 1.0]) k.tube([[xx, PY + 0.62, s * 3.5], [xx - 0.05, (PY + 0.62 + RY + 0.42) / 2, s * 3.05], [xx - 0.1, RY + 0.42, s * 2.58]], 0.018, M.rope, { segs: 8, radial: 5 }); }
  // --- wheels: smooth treadless balloon tyres, big disc hubs; chains on the rear pair, doubled spares on the front pair
  const wheels = [], chains = [], spares = [], spinners = [];
  const tyreGeo = (R = D.WR, w = D.TW) => { const pts = [], rc = R - 0.35, a = 0.35, b = w / 2, p = 3.2; for (let i = 0; i <= 20; i++) { const ph = -Math.PI / 2 + i / 20 * TAU, c = Math.cos(ph), s = Math.sin(ph);
      pts.push(new T.Vector2(rc + a * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / p))); } return new T.LatheGeometry(pts, 40); };
  const hubOn = (kk, z0, s) => { kk.lathe([[0.0, 0.33], [0.3, 0.33], [0.42, 0.3], [0.78, 0.27], [0.84, 0.2], [0.84, -0.2], [0.78, -0.27], [0.3, -0.31], [0, -0.31]].reverse(), M.hub, 0, 0, z0, { rot: [Math.PI / 2, 0, 0], seg: 36 });
    kk.lathe([[0, 0.43], [0.16, 0.42], [0.24, 0.36], [0.27, 0.3]].reverse(), M.cap, 0, 0, z0 + s * 0.0, { rot: [s * Math.PI / 2, 0, 0], seg: 24, ink: 'none' });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kk.cyl(0.045, 0.045, 0.08, M.trim, Math.cos(a) * 0.55, Math.sin(a) * 0.55, z0 + s * 0.31, { rot: [Math.PI / 2, 0, 0], seg: 8 }); }
    kk.mesh(new T.TorusGeometry(0.8, 0.03, 6, 40), M.trim, 0, 0, z0 + s * 0.27, { ink: 'none' }); };
  const crown = (z) => D.WR - 0.35 + 0.35 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / (D.TW / 2), 3.2)), 1 / 3.2);
  const names = ['FL', 'FR', 'RL', 'RR'];
  [[D.XW, 1], [D.XW, -1], [-D.XW, 1], [-D.XW, -1]].forEach(([x, s], wi) => { const wg = new T.Group(); wg.name = 'wheel' + names[wi]; wg.position.set(x, D.WCY, s * D.WZ); root.add(wg); const spin = new T.Group(); wg.add(spin); spinners.push(spin); const kk = makeKit(T, spin);
    kk.mesh(tyreGeo(), M.tyre, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], ink: 'cyl' }); hubOn(kk, 0, s);
    if (x < 0) { const cg = new T.Group(); cg.userData.keep = true; spin.add(cg); const ck = makeKit(T, cg), N = 12, zs = [-0.33, -0.11, 0.11, 0.33];
      for (let i = 0; i < N; i++) { const a = i / N * TAU; zs.forEach((z, j) => { const r = crown(z) + (j % 2 ? 0.03 : 0.012), odd = j % 2, tg = new T.TorusGeometry(0.085, 0.03, 4, 8); tg.scale(odd ? 1 : 1.4, odd ? 1.4 : 1, 1);
          const l = ck.mesh(tg, M.chain, Math.cos(a) * r, Math.sin(a) * r, z, { ink: 'none' }); l.rotation.z = a; if (odd) l.rotateX(Math.PI / 2); else l.rotateY(Math.PI / 2); }); }
      for (const z of [-0.44, 0.44]) ck.mesh(new T.TorusGeometry(crown(z * 0.92) - 0.02, 0.03, 4, 48), M.chain, 0, 0, z, { ink: 'none' });
      mergeStatic(T, cg); cg.visible = !!o.chains; chains.push(cg); }
    else { const sg = new T.Group(); sg.userData.keep = true; spin.add(sg); const sk = makeKit(T, sg), z0 = s * (D.TW + 0.06); sk.mesh(tyreGeo(), M.tyre, 0, 0, z0, { rot: [Math.PI / 2, 0, 0], ink: 'cyl' });
      sk.lathe([[0.0, 0.3], [0.5, 0.3], [0.8, 0.24], [0.84, 0.0], [0.84, -0.4], [0.5, -0.44]].reverse(), M.hub, 0, 0, z0, { rot: [s * Math.PI / 2, 0, 0], seg: 32 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sk.cyl(0.04, 0.04, 0.06, M.trim, Math.cos(a) * 0.5, Math.sin(a) * 0.5, z0 + s * 0.3, { rot: [Math.PI / 2, 0, 0], seg: 8 }); }
      sk.box(0.16, 0.16, D.TW + 0.1, M.steel, 0, 0, s * (D.TW / 2 + 0.06), { r: 0.04 }); mergeStatic(T, sg); sg.visible = !!o.spares; spares.push(sg); }
    mergeStatic(T, spin); wheels.push(wg); });
  // merge the body (plane stays a group of its own)
  mergeStatic(T, body);
  const marks = { door: V(0, 0, D.HW + 1.0), cab: V(6.6, (WIN[0] + WIN[1]) / 2, 0), roof: V(2.6, RY, 1.15), plane: V(PX, PY, 0), exhaust: EX.clone(),
    wheelFL: wheels[0].position.clone(), wheelFR: wheels[1].position.clone(), wheelRL: wheels[2].position.clone(), wheelRR: wheels[3].position.clone() };
  const base = { door: marks.door.y, cab: marks.cab.y, roof: marks.roof.y, plane: marks.plane.y, exhaust: marks.exhaust.y };
  LM.set(o.lights ?? 0);
  root.userData = { wheels, plane, body, marks, size: { L: D.L, W: 2 * D.HW, H: 4.9 }, chains, spares, glass: LM.glass,
    spin(a) { for (const s of spinners) s.rotation.z = -a; },
    setChains(b) { chains.forEach(c => { c.visible = !!b; }); },
    setSpares(b) { spares.forEach(c => { c.visible = !!b; }); },
    setRetract(kk) { kk = clamp(kk); body.position.y = -D.DROP * kk; for (const n in base) marks[n].y = base[n] - D.DROP * kk; },
    lights(kk) { LM.set(clamp(kk)); } };
  return root;
}

// ---------------------------------------------------------------- Beechcraft Staggerwing ---------------------------
// Negative-stagger biplane (lower wing ahead of the upper), big round NACA cowl on a radial engine, enclosed cabin,
// I-struts, gear legs out of the lower wing, tail wheel. Origin on the ground under the main wheels, nose +x, sits
// tail-down. Span 9.75 m, length 7.9 m.
export function staggerwing(T, o = {}) {
  const silver = o.scheme === 'silver';
  const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, oo) => new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS, roughness: 0.4, ...oo });
  const P = cache(T, 'plane' + (silver ? 's' : 'c'), () => ({ skin: X(panelTex(T, silver ? '#c9d0d8' : '#f4e8c8', 7), silver ? { metalness: 0.35, roughness: 0.3 } : {}), trim: X(panelTex(T, silver ? '#2f5fb0' : '#e8662a', 9)),
    glass: new T.MeshStandardMaterial({ map: glassTex(T).map, roughness: 0.08, metalness: 0.1, emissive: '#1a3050', emissiveIntensity: 0.2 }), dark: new T.MeshStandardMaterial({ color: '#3a3c46', roughness: 0.55 }),
    eng: new T.MeshStandardMaterial({ color: '#6a6e78', roughness: 0.4, metalness: 0.5 }), prop: new T.MeshStandardMaterial({ color: '#4a4c56', roughness: 0.35, metalness: 0.4 }), tip: new T.MeshStandardMaterial({ color: '#f4c63a', roughness: 0.4 }),
    tyre: new T.MeshStandardMaterial({ color: '#3a3a44', roughness: 0.5 }), hub: new T.MeshStandardMaterial({ color: '#c8ced6', roughness: 0.3, metalness: 0.5 }) }));
  const root = new T.Group(); root.name = 'staggerwing'; const pivot = new T.Group(); root.add(pivot); const air = new T.Group(); pivot.add(air); const k = makeKit(T, air);
  const YF = 1.58; air.position.set(-0.55, 0, 0);   // design coords: main wheels at x = 0.55, fuselage axis at y = YF
  // fuselage loft (key stations: x, half width, top, bottom relative to the axis)
  const KS = [[-5.62, 0.02, 0.36, 0.3], [-5.3, 0.1, 0.4, 0.06], [-4.0, 0.25, 0.46, -0.18], [-2.0, 0.45, 0.62, -0.42], [-0.6, 0.62, 0.8, -0.6], [0.6, 0.68, 0.86, -0.64], [1.2, 0.66, 0.8, -0.62], [1.5, 0.63, 0.68, -0.61], [1.78, 0.6, 0.6, -0.6]];
  const at = (x) => { for (let i = 0; i < KS.length - 1; i++) { const a = KS[i], b = KS[i + 1]; if (x <= b[0]) { const t = clamp((x - a[0]) / (b[0] - a[0])), e = t * t * (3 - 2 * t); return [0, 1, 2, 3].map(j => a[j] + (b[j] - a[j]) * e); } } return KS[KS.length - 1]; };
  const FS = []; for (let x = -5.62; x <= 1.78 + 1e-6; x += 0.12) FS.push({ x }); FS[FS.length - 1].x = 1.78;
  const NSEC = 28, fusSec = (smp) => { const [, hw, top, bot] = at(smp.x), yc = (top + bot) / 2, hh = (top - bot) / 2, pts = [], kinds = [];
    for (let i = 0; i < NSEC; i++) { const a = -Math.PI / 2 + i / NSEC * TAU, c = Math.cos(a), s = Math.sin(a); pts.push([hw * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.3), YF + yc + hh * Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.3)]); kinds.push('f'); } return { pts, kinds }; };
  const fus = loft(T, FS, fusSec, (kd, xm, ym, zm) => { const [, hw, top, bot] = at(xm), yc = (top + bot) / 2, hh = (top - bot) / 2, v = (ym - YF - yc) / hh;
    if (xm > 1.22 && xm < 1.72 && v > 0.32) return Math.abs(zm) < 0.05 ? 'trim' : 'glass';
    if (xm > -0.75 && xm < 1.15 && v > 0.2 && v < 0.72 && Math.abs(zm) > 0.3) { if ((xm > 0.12 && xm < 0.26) || (xm > -0.75 && xm < -0.62)) return 'skin'; return 'glass'; }
    if (v > -0.2 && v < 0.02 && xm > -5.0) return 'trim'; return 'skin'; }, 2);
  for (const key in fus) k.mesh(fus[key], P[key], 0, 0, 0, { ink: 'none' });
  // cowl (open front with the engine's cylinders inside), spinner, two-blade propeller
  k.lathe([[0.6, -0.04], [0.66, 0.12], [0.71, 0.35], [0.7, 0.55], [0.64, 0.66], [0.56, 0.64], [0.52, 0.56]].map(([r, y]) => [r, y]), P.trim, 1.74, YF, 0, { rot: [0, 0, -Math.PI / 2], seg: 32 });
  k.cyl(0.52, 0.52, 0.05, P.dark, 2.0, YF, 0, { rot: [0, 0, Math.PI / 2], seg: 24, ink: 'none' });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const g = k.cyl(0.075, 0.09, 0.3, P.eng, 2.1, YF + Math.cos(a) * 0.34, Math.sin(a) * 0.34, { seg: 10 }); g.rotation.x = a; for (let f = 0; f < 3; f++) { const fin = k.cyl(0.11, 0.11, 0.025, P.eng, 2.1, YF + Math.cos(a) * (0.26 + f * 0.07), Math.sin(a) * (0.26 + f * 0.07), { seg: 10 }); fin.rotation.x = a; } }
  k.cyl(0.16, 0.18, 0.12, P.eng, 2.15, YF, 0, { rot: [0, 0, Math.PI / 2], seg: 16 });
  const prop = new T.Group(); prop.position.set(2.42, YF, 0); prop.userData.keep = true; air.add(prop); const pk = makeKit(T, prop);
  pk.lathe([[0.0, 0.3], [0.08, 0.26], [0.15, 0.14], [0.17, 0.0]].reverse(), P.trim, 0, 0, 0, { rot: [0, 0, -Math.PI / 2], seg: 20, ink: 'none' });
  for (const s of [-1, 1]) { const bl = new T.Shape(); bl.moveTo(-0.07, 0.1); bl.quadraticCurveTo(-0.13, 0.6, -0.1, 1.1); bl.quadraticCurveTo(0, 1.26, 0.1, 1.1); bl.quadraticCurveTo(0.12, 0.6, 0.07, 0.1); bl.closePath();
    const b = pk.ext(bl, 0.03, P.prop, 0.08, 0, 0, { bevel: 0.012, curve: 8 }); b.rotation.set(s > 0 ? 0 : Math.PI, Math.PI / 2, 0); b.rotateY(0.35);
    const tp = pk.box(0.04, 0.16, 0.2, P.tip, 0.08, s * 1.1, 0, { r: 0.015 }); void tp; }
  pk.cyl(0.05, 0.05, 0.05, P.dark, 0.06, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 10 }); mergeStatic(T, prop);
  // wings: plan shape with round tips (cream centre panels, coloured tips), extruded to a chunky section
  const wing = (span, chord, xLE, y, tipLen = 1.0) => { const hs = span / 2, mk = (z0, z1, mat, roundTip) => { const s = new T.Shape(), r = chord * 0.48; s.moveTo(xLE - chord, z0); s.lineTo(xLE, z0);
      if (roundTip) { s.lineTo(xLE, z1 - r); s.quadraticCurveTo(xLE, z1, xLE - r, z1); s.lineTo(xLE - chord + r * 0.6, z1); s.quadraticCurveTo(xLE - chord, z1, xLE - chord, z1 - r * 0.6); } else s.lineTo(xLE, z1), s.lineTo(xLE - chord, z1);
      s.closePath(); const m = k.ext(s, 0.1, mat, 0, y, 0, { bevel: 0.05, curve: 8 }); m.rotation.x = Math.PI / 2; return m; };
    mk(-(hs - tipLen), hs - tipLen, P.skin, false); mk(hs - tipLen, hs, P.trim, true); const m2 = mk(hs - tipLen, hs, P.trim, true); m2.scale.y = -1;
    // aileron hinge lines
    for (const s of [-1, 1]) k.box(0.025, 0.02, 2.0, P.dark, xLE - chord * 0.72, y + 0.1, s * (hs - tipLen - 1.2), { r: 0, ink: 'none' }); };
  wing(9.75, 1.5, 0.2, YF + 0.98); wing(9.2, 1.35, 1.12, YF - 0.5, 0.9);
  // cabane fairing between cabin roof and upper wing; I-struts; flying wires
  k.box(1.1, 0.16, 0.5, P.skin, -0.35, YF + 0.86, 0, { r: 0.06 });
  for (const s of [-1, 1]) { const st = k.box(0.32, 1.52, 0.07, P.skin, -0.12, YF + 0.24, s * 3.6, { r: 0.03 }); st.rotation.z = 0.56;
  }
  // main gear: faired legs down from the lower wing, wheels
  for (const s of [-1, 1]) { const lg = k.box(0.24, 0.9, 0.12, P.skin, 0.6, 0.78, s * 1.05, { r: 0.05 }); lg.rotation.x = s * -0.06;
    k.lathe([[0.12, -0.1], [0.27, -0.09], [0.33, 0], [0.27, 0.09], [0.12, 0.1]], P.tyre, 0.55, 0.33, s * 1.08, { rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.14, 0.14, 0.22, P.hub, 0.55, 0.33, s * 1.08, { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  // tail: stabiliser, fin and rudder, tail wheel
  { const s = new T.Shape(); s.moveTo(-4.55, -0.2); s.lineTo(-4.55, 0.2); s.lineTo(-4.75, 1.6); s.quadraticCurveTo(-4.95, 1.75, -5.3, 1.65); s.lineTo(-5.55, 0.2); s.lineTo(-5.55, -0.2); s.closePath();
    const st = k.ext(s, 0.06, P.skin, 0, YF + 0.36, 0, { bevel: 0.035, curve: 8 }); st.rotation.x = Math.PI / 2;
    const f = new T.Shape(); f.moveTo(-4.2, 0); f.quadraticCurveTo(-4.9, 0.2, -5.0, 1.25); f.quadraticCurveTo(-5.2, 1.45, -5.45, 1.3); f.lineTo(-5.72, 0.1); f.lineTo(-5.6, -0.1); f.closePath();
    k.ext(f, 0.06, P.trim, 0, YF + 0.38, 0, { bevel: 0.035, curve: 8 }); k.box(0.02, 1.0, 0.1, P.dark, -5.12, YF + 0.95, 0, { r: 0, ink: 'none' }).rotation.z = -0.25;
    // tail-wheel leg and wheel under the tail cone (wheel bottom at y = 1.21 in level design coords)
    const tb = YF + 0.06; k.box(0.07, 0.34, 0.06, P.dark, -5.28, tb - 0.14, 0, { r: 0.02 }).rotation.z = -0.3;
    k.lathe([[0.04, -0.04], [0.11, -0.035], [0.13, 0], [0.11, 0.035], [0.04, 0.04]], P.tyre, -5.22, tb - 0.3, 0, { rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  mergeStatic(T, air);
  // sit tail-down: pitch about the main-wheel contact (root origin) until the tail wheel touches y = 0
  const tx = -5.22 - 0.55, ty = YF + 0.06 - 0.3 - 0.13, pitch = Math.atan2(ty, -tx); pivot.rotation.z = pitch;
  root.userData = { prop, pivot, pitch, size: { L: 7.9, span: 9.75, H: 2.6 }, spinProp(a) { prop.rotation.x = a; } };
  return root;
}
