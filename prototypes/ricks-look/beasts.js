// Animated animals for the Ricks look (Greece 1920 Short: King Alexander's German shepherd Fritz, two Barbary macaques).
// Same recipe as polar.js's penguin: chunky stylised 3D parts, MeshStandard materials (tone.js wraps them with the set,
// so they sit in the two-tone light), painted fur with relief, world ink on every silhouette. Fur is layered tufts
// (merged low-poly cones) so outlines read jagged and shaggy, never a smooth blob. Small black dot eyes with a glint and
// dark brows, like the Ricks people. 1 unit = 1 m, y up, feet at y = 0, faces +z, origin on the ground under the body.
//
//   import * as BST from '../../prototypes/ricks-look/beasts.js';
//   const M = BST.macaque(THREE, { seed: 1, scale: 1, fur: '#c9a265' });  scene.add(M);
//   const D = BST.shepherd(THREE, { seed: 1, scale: 1 });                   scene.add(D);
//   each frame (after placing the root):  M.userData.update(t, { pose: 'threat', k, look });  D.userData.update(t, { pose: 'fight' });
//
// macaque  default scale 1.15: ~0.6 m sitting, ~0.5 m at the shoulder on all fours, tailless (a tiny stub). Poses:
//   'sit'    idle sit, knees up, one hand scratching every few seconds, head turns (u.look overrides)
//   'walk'   quadruped walk, in place: move the root at M.userData.speed.walk (0.55 m/s) so the feet stay planted
//   'threat' on all fours, chest up, bouncing, mouth wide open with teeth, brows up (the macaque open-mouth threat)
//   'leap'   u.k 0..1 along the jump: 0-0.25 crouch, 0.25-0.45 launch stretch, 0.45-0.8 flight (arms reaching),
//            0.8-1 grab. The page moves the root along the arc (root origin = where the feet were / will be)
//   'bite'   clinging to a vertical leg at marks.grip (root-local, about 0.1 m in front): arms hugging, feet gripping,
//            head down biting, small shake. Put the root so that grip lands on the victim's shin axis
//   'flee'   bounding run (hind feet together, then the hands), move the root at speed.flee (2.4 m/s)
//   u.mouth (0..1) and u.brow (-1 angry .. 1 raised) override the pose's face; u.look: yaw (radians) or a root-local
//   Vector3 to look at; u.speed: the root's actual speed (m/s) so the stride matches.
// shepherd ~0.62 m at the withers: black saddle, tan body, upright ears, long black muzzle, bushy tail. Poses:
//   'walk' (speed.walk 0.8 m/s), 'trot' (1.8 m/s), 'sit', 'bark' (head thrust, jaw snapping), 'fight' (front low,
//   lunging, snarling, tail high), 'whine' (ears back, head low, tail tucked). Same u.mouth / u.look / u.speed overrides.
//   u.k is unused by the dog except 'fight' (k 0..1 = lunge depth; default an automatic lunge cycle).
// userData: kind, update(t, u), speed {pose: m/s}, head (Object3D), mouth (Object3D at the mouth),
//   marks { head, mouth, grip (macaque), back (dog) } root-local Vector3s refreshed by every update(),
//   setLight() a no-op (light comes from tone.js like the set: do NOT put the animals in TN.wrapScene's skip list,
//   and leave their inkClass at the default 'world' so they get silhouette ink).

import * as K from './kit.js';
import { makeKit } from './interiors.js';

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };

// ---------------------------------------------------------------- materials ----------------------------------------
// white-based painted fur strokes (multiplied by material.color) with a relief normal map
function furTex(T) {
  return cache(T, 'furTex', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 60, ['rgb(215,210,205)', 'rgb(255,255,255)'], 0.12, 0.25, 14, 40);
    for (let i = 0; i < 900; i++) { const px = r() * w, py = r() * h, l = 4 + r() * 7, a = Math.PI / 2 + (r() - 0.5) * 0.9, d = r() < 0.5;
      x.strokeStyle = d ? `rgba(150,140,130,${0.05 + r() * 0.07})` : `rgba(255,255,255,${0.08 + r() * 0.1})`; x.lineWidth = 2 + r() * 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = d ? 'rgba(70,70,70,.35)' : 'rgba(190,190,190,.35)'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); }
  }, { strength: 0.9, floor: 0 }));
}
function skinTex(T) {
  return cache(T, 'skinTex', () => K.paint(T, 128, 128, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 40, ['rgb(225,215,215)', 'rgb(255,250,250)'], 0.1, 0.2, 6, 20); }, { strength: 0.6, floor: 0 }));
}
function mat(T, color, kind = 'fur', o = {}) {
  return cache(T, 'm|' + kind + '|' + color + '|' + JSON.stringify(o), () => { const tx = kind === 'fur' ? furTex(T) : kind === 'skin' ? skinTex(T) : null;
    const m = new T.MeshStandardMaterial({ color, roughness: kind === 'gloss' ? 0.3 : 0.85, metalness: 0, ...(tx ? { map: tx.map, normalMap: tx.normalMap } : {}), ...o });
    if (tx) m.normalScale = new T.Vector2(0.45, 0.45); return m; });
}

// ---------------------------------------------------------------- geometry helpers ---------------------------------
// tapered limb along -y from the joint (y = 0) to y = -L, rounded both ends
function limbGeo(T, L, r0, r1, seg = 12) {
  const pts = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i / 5 * Math.PI / 2; pts.push(new T.Vector2(Math.max(1e-4, r1 * Math.cos(a)), -L + r1 * Math.sin(a))); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push(new T.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))); }
  return new T.LatheGeometry(pts, seg);
}
// tufts: [{ p, d, len, rad }] -> one merged geometry of 5-sided cones (base buried in the body, tip along d)
function tuftGeo(T, list, sides = 5) {
  const cone = new T.ConeGeometry(1, 1, sides, 1, true).translate(0, 0.5, 0).toNonIndexed(), cp = cone.attributes.position, cn = cone.attributes.normal, cu = cone.attributes.uv, n = cp.count;
  const pos = new Float32Array(list.length * n * 3), nor = new Float32Array(list.length * n * 3), uv = new Float32Array(list.length * n * 2);
  const m = new T.Matrix4(), nm = new T.Matrix3(), q = new T.Quaternion(), v = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  list.forEach((tf, j) => { q.setFromUnitVectors(Y, tf.d.clone().normalize()); m.compose(tf.p, q, new T.Vector3(tf.rad, tf.len, tf.rad * (tf.flat ?? 0.6))); nm.getNormalMatrix(m);
    for (let i = 0; i < n; i++) { const o = (j * n + i) * 3; v.fromBufferAttribute(cp, i).applyMatrix4(m); pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z;
      v.fromBufferAttribute(cn, i).applyMatrix3(nm).normalize(); nor[o] = v.x; nor[o + 1] = v.y; nor[o + 2] = v.z; uv[(j * n + i) * 2] = cu.getX(i) * 0.3 + (j % 7) * 0.13; uv[(j * n + i) * 2 + 1] = cu.getY(i) * 0.5; } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g;
}
// scatter tufts on an ellipsoid (centre c, radii r): keep(nrm, p) filters, flow is the comb direction
function ellTufts(T, out, { c, r, n, rnd, keep = () => true, flow = [0, -1, 0], len = [0.03, 0.05], rad = [0.012, 0.02], out_ = 0.55, sink = 0.35, flat }) {
  const F = new T.Vector3(...flow).normalize(); let tries = 0;
  for (let i = 0; i < n && tries < n * 30; tries++) { const u = new T.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (u.lengthSq() > 1 || u.lengthSq() < 0.01) continue; u.normalize();
    const p = new T.Vector3(c[0] + u.x * r[0], c[1] + u.y * r[1], c[2] + u.z * r[2]), nr = new T.Vector3(u.x / r[0], u.y / r[1], u.z / r[2]).normalize();
    if (!keep(nr, p)) continue; const L = lerp(len[0], len[1], rnd()), d = nr.clone().multiplyScalar(out_).addScaledVector(F, 1 - out_).add(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.35)).normalize();
    out.push({ p: p.addScaledVector(nr, -L * sink), d, len: L, rad: lerp(rad[0], rad[1], rnd()), flat }); i++; }
  return out;
}
const tuftMesh = (T, k, list, m, p) => { if (!list.length) return null; return k.mesh(tuftGeo(T, list), m, 0, 0, 0, { p, ink: 'none' }); };

// ---------------------------------------------------------------- rig helpers --------------------------------------
// 3D two-bone IK in the parent's space: bones point along local -y; the joint bends toward `pole`.
// up = Group at A (child of the limb parent), lo = Group child of up at (0, -l1, 0), end = Group child of lo at (0, -l2, 0)
const _v = {}; const VV = (T, k) => (_v[k] ??= new T.Vector3());
function basisQ(T, down, side, q) { // a quaternion whose local -y = down and local +z ~ side
  const y = down.clone().negate(), z = side.clone().addScaledVector(y, -side.dot(y)); if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(y, -y.z); z.normalize(); const x = new T.Vector3().crossVectors(y, z);
  return q.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
function solve2(T, limb, A, P, pole, endQ) {
  const { up, lo, end, l1, l2 } = limb; const d = P.clone().sub(A); let D = d.length(); const dh = D > 1e-6 ? d.divideScalar(D) : new T.Vector3(0, -1, 0);
  D = clamp(D, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3); const ca = clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const b = pole.clone().addScaledVector(dh, -pole.dot(dh)); if (b.lengthSq() < 1e-8) b.set(0, 0, -1); b.normalize();
  const E = A.clone().addScaledVector(dh, l1 * ca).addScaledVector(b, l1 * sa), Pp = A.clone().addScaledVector(dh, D);
  const u1 = E.clone().sub(A).normalize(), u2 = Pp.clone().sub(E).normalize();
  up.position.copy(A); const q1 = basisQ(T, u1, b, new T.Quaternion()), q2 = basisQ(T, u2, b, new T.Quaternion());
  up.quaternion.copy(q1); lo.quaternion.copy(q1.clone().invert().multiply(q2)); if (end) end.quaternion.copy(q2.clone().invert().multiply(endQ || new T.Quaternion()));
  return E;
}
// a point in `obj`'s local space -> `root`'s local space (walks the parents with each local matrix)
function toRoot(obj, root, v) { const p = v.clone(); for (let o = obj; o && o !== root; o = o.parent) { o.updateMatrix(); p.applyMatrix4(o.matrix); } return p; }
// blend two pose records (numbers and nested arrays / objects of numbers)
function mixP(a, b, k) { if (typeof a === 'number') return lerp(a, b ?? a, k); if (Array.isArray(a)) return a.map((x, i) => mixP(x, b?.[i], k)); const o = {}; for (const key in a) o[key] = mixP(a[key], b?.[key], k); return o; }
function keys(list, k) { if (k <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (k <= list[i][0]) { const [k0, a] = list[i - 1], [k1, b] = list[i]; return mixP(a, b, sstep(0, 1, (k - k0) / (k1 - k0))); } return list[list.length - 1][1]; }
// one foot's offset in a gait cycle: stance (ph < duty) slides back, swing lifts and returns
function gait(ph, duty, stride, lift) { ph = ((ph % 1) + 1) % 1; if (ph < duty) return [stride * (0.5 - ph / duty), 0]; const q = (ph - duty) / (1 - duty); return [stride * (-0.5 + sstep(0, 1, q)), lift * Math.sin(Math.PI * q)]; }
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function blinkAt(seed, t) { let tb = 0.5 + h01(seed * 3.1) * 2, n = 0; while (tb + 0.12 < t && n < 600) { tb += 2.2 + h01(seed * 7.7 + n) * 3; n++; } return t >= tb && t < tb + 0.12; }

// dot eye: a black oval with a white glint (Ricks people's eyes), set on a surface facing `dir`
function dotEye(T, k, p, pos, dir, size, black) {
  const g = k.group(pos[0], pos[1], pos[2], 0, p); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...dir).normalize());
  const e = k.sph(1, black, 0, 0, 0, { p: g, seg: 16, seg2: 12 }); e.scale.set(size[0], size[1], size[2]);
  const gl = k.sph(1, mat(T, '#ffffff', 'flat', { emissive: '#ffffff', emissiveIntensity: 0.6 }), -size[0] * 0.32, size[1] * 0.38, size[2] * 0.75, { p: g, seg: 8, seg2: 6 }); gl.scale.setScalar(size[0] * 0.3); gl.castShadow = false;
  return g; }

// ================================================================ BARBARY MACAQUE ===================================
export function macaque(T, o = {}) {
  const root = new T.Group(); root.name = 'macaque'; const body = new T.Group(); root.add(body); const SC = o.scale ?? 1.15; body.scale.setScalar(SC);
  const k = makeKit(T, body), seed = o.seed ?? 1, rnd = K.rng(seed * 31 + 7), furC = o.fur || '#bf9a52';
  const FUR = mat(T, furC), FURD = mat(T, K.shade(furC, 0.84)), FURL = mat(T, o.belly || '#dcc690'), FACE = mat(T, o.face || '#b0847f', 'skin'), FACED = mat(T, '#946a68', 'skin'), LIP = mat(T, '#6a4446', 'skin'), RUFF = mat(T, K.shade(furC, 1.1)),
    HAND = mat(T, '#4c4448', 'skin'), BLACK = mat(T, '#16121a', 'gloss'), MOUTH = mat(T, '#34121a', 'flat'), TOOTH = mat(T, '#f7f2e4', 'flat', { roughness: 0.4 }), BROW = mat(T, '#5e3a30', 'flat');
  // ---- torso (pivot at the pelvis, local +y up the spine, +z the belly)
  const torso = k.group(0, 0, 0, 0, body);
  k.sph(1, FUR, 0, 0.08, 0.0, { p: torso, s: [0.1, 0.105, 0.092], seg: 24, seg2: 16 });                // hips / belly
  k.sph(1, FUR, 0, 0.19, 0.0, { p: torso, s: [0.12, 0.125, 0.105], seg: 24, seg2: 16 });              // chest
  k.sph(1, FURL, 0, 0.14, 0.04, { p: torso, s: [0.078, 0.1, 0.07], seg: 18, seg2: 12 });               // lighter belly
  k.sph(1, FURD, 0, 0.27, -0.025, { p: torso, s: [0.108, 0.08, 0.09], seg: 18, seg2: 12 });            // hunched shoulder mane
  k.sph(1, FURD, 0, -0.005, -0.06, { p: torso, s: [0.03, 0.025, 0.03], seg: 10, seg2: 8 });           // the tailless stub
  { const L = [], L2 = [];
    ellTufts(T, L, { c: [0, 0.19, 0], r: [0.12, 0.125, 0.105], n: 70, rnd, keep: (n) => n.z < 0.55, flow: [0, -1, -0.3], len: [0.035, 0.06], rad: [0.016, 0.026] });
    ellTufts(T, L2, { c: [0, 0.27, -0.025], r: [0.108, 0.08, 0.09], n: 44, rnd, keep: (n) => n.z < 0.3, flow: [0, -0.6, -0.6], len: [0.04, 0.07], rad: [0.018, 0.028] });
    ellTufts(T, L, { c: [0, 0.08, 0], r: [0.1, 0.11, 0.09], n: 40, rnd, keep: (n) => n.z < 0.4, flow: [0, -1, -0.4], len: [0.03, 0.05], rad: [0.014, 0.022] });
    tuftMesh(T, k, L, FUR, torso); tuftMesh(T, k, L2, FURD, torso); }
  const SH = [new T.Vector3(-0.092, 0.26, 0.0), new T.Vector3(0.092, 0.26, 0.0)], HIP = [new T.Vector3(-0.07, 0.04, 0.0), new T.Vector3(0.07, 0.04, 0.0)], NECK = new T.Vector3(0, 0.29, 0.04);
  // ---- head (child of body, placed at the neck each frame; local +z = face). A real Barbary face: flat, short, dark
  // pinkish-grey, a strong brow ridge over small deep-set eyes, a narrow nose with slit nostrils, thin dark lips, framed
  // by a fluffy straw-gold ruff with cheek tufts.
  const head = k.group(0, 0, 0, 0, body), HR = 0.086;
  k.sph(1, FUR, 0, 0.004, -0.012, { p: head, s: [HR, HR * 0.95, HR * 0.92], seg: 24, seg2: 16 });                 // cranium
  k.sph(1, FACE, 0, -0.014, 0.05, { p: head, s: [0.05, 0.058, 0.032], seg: 24, seg2: 16 });                       // flat face plate
  k.sph(1, FACED, 0, 0.02, 0.07, { p: head, s: [0.052, 0.015, 0.022], seg: 18, seg2: 10 });                       // heavy brow ridge
  k.sph(1, FACE, 0, -0.012, 0.074, { p: head, s: [0.011, 0.024, 0.012], seg: 12, seg2: 8 });                      // narrow nose bridge
  k.sph(1, FACE, 0, -0.038, 0.07, { p: head, s: [0.027, 0.022, 0.022], seg: 18, seg2: 12 });                      // short upper muzzle
  for (const s of [-1, 1]) { const n = k.sph(1, LIP, s * 0.0055, -0.029, 0.09, { p: head, s: [0.0045, 0.0022, 0.002], seg: 8, seg2: 6 }); n.rotation.z = s * 0.7; }   // slit nostrils
  k.sph(1, LIP, 0, -0.054, 0.082, { p: head, s: [0.02, 0.0035, 0.008], seg: 14, seg2: 6 });                       // thin upper lip
  for (const s of [-1, 1]) { const ear = k.sph(1, FACED, s * 0.078, 0.008, -0.01, { p: head, s: [0.014, 0.02, 0.01], seg: 12, seg2: 8 }); ear.rotation.y = s * 0.5; }
  const eyes = [-1, 1].map(s => dotEye(T, k, head, [s * 0.021, 0.006, 0.074], [s * 0.2, 0.0, 1], [0.0085, 0.0095, 0.005], BLACK));
  const lids = eyes.map(e => { const l = k.sph(1, FACE, 0, 0, 0.002, { p: e, seg: 12, seg2: 8 }); l.scale.set(0.01, 0.011, 0.006); l.visible = false; return l; });
  const brows = [-1, 1].map(s => { const g = k.group(s * 0.022, 0.023, 0.088, 0, head); const b = k.box(0.026, 0.006, 0.007, BROW, 0, 0, 0, { p: g, r: 0.0028 }); void b; g.userData.s = s; return g; });
  // jaw: pivot behind the muzzle; it drops into a wide dark 'O' with the canines showing
  const jaw = k.group(0, -0.05, 0.045, 0, head);
  k.sph(1, FACE, 0, -0.008, 0.022, { p: jaw, s: [0.024, 0.012, 0.026], seg: 16, seg2: 10 });
  k.sph(1, LIP, 0, -0.002, 0.042, { p: jaw, s: [0.018, 0.0035, 0.007], seg: 14, seg2: 6 });                      // thin lower lip
  k.sph(1, FUR, 0, -0.02, -0.004, { p: jaw, s: [0.038, 0.02, 0.03], seg: 14, seg2: 8 });                          // chin fur
  const mouthIn = k.sph(1, MOUTH, 0, -0.06, 0.07, { p: head, s: [0.024, 0.02, 0.022], seg: 16, seg2: 10 });
  const tooth = (p, x, y, z, h, rr, up) => { const c = k.cyl(0.0008, rr, h, TOOTH, x, y, z, { p, seg: 8 }); c.rotation.x = up ? 0 : Math.PI; return c; };
  k.box(0.016, 0.006, 0.006, TOOTH, 0, -0.058, 0.08, { p: head, r: 0.0025 });
  const teeth = []; for (const s of [-1, 1]) teeth.push(tooth(head, s * 0.013, -0.064, 0.078, 0.02, 0.0048, false), tooth(jaw, s * 0.011, 0.004, 0.034, 0.015, 0.0042, true));
  { const L = [], L2 = [], L3 = [];
    ellTufts(T, L, { c: [0, 0.004, -0.012], r: [HR, HR * 0.95, HR * 0.92], n: 50, rnd, keep: (n) => n.z < 0.3, flow: [0, 0.1, -1], len: [0.024, 0.038], rad: [0.014, 0.02], out_: 0.4 });
    // the ruff: two rings of tufts round the face plate, pointing outward in the face plane, plus cheek tufts sweeping back
    for (const [R0, n, len, arr] of [[0.058, 40, [0.02, 0.03], L2], [0.068, 34, [0.024, 0.036], L]]) for (let i = 0; i < n; i++) { const a = (i + rnd() * 0.5) / n * TAU, sx = Math.cos(a), sy = Math.sin(a);
      if (sy < -0.75) continue; const ln = lerp(len[0], len[1], rnd()) * (Math.abs(sx) > 0.6 ? 1.3 : 1);
      arr.push({ p: new T.Vector3(sx * R0 * 0.92, -0.012 + sy * R0, 0.04 - (1 - Math.abs(sy)) * 0.005), d: new T.Vector3(sx, sy - (Math.abs(sx) > 0.6 ? 0.45 : 0.15), -0.75).normalize(), len: ln, rad: lerp(0.014, 0.02, rnd()), flat: 0.5 }); }
    ellTufts(T, L3, { c: [0, -0.03, 0.02], r: [0.06, 0.04, 0.05], n: 18, rnd, keep: (n) => Math.abs(n.x) > 0.55 && n.y < 0.3, flow: [0, -0.6, -0.6], len: [0.028, 0.04], rad: [0.014, 0.019], out_: 0.4, flat: 0.45 });   // cheek / jowl tufts
    tuftMesh(T, k, L, FUR, head); tuftMesh(T, k, L2, RUFF, head); tuftMesh(T, k, L3, RUFF, head); }
  // ---- limbs (in body space, solved by IK every frame)
  const limb = (l1, l2, r0, r1, r2, m, fluffy, endFn) => { const up = k.group(0, 0, 0, 0, body), lo = k.group(0, -l1, 0, 0, up), end = k.group(0, -l2, 0, 0, lo);
    k.mesh(limbGeo(T, l1, r0, r1, 16), m, 0, 0, 0, { p: up, ink: 'none' }); k.mesh(limbGeo(T, l2, r1 * 0.95, r2, 16), m, 0, 0, 0, { p: lo, ink: 'none' });
    if (fluffy) { const L = [], L2 = [];   // layered jagged fur cards combed down the limb (shaggy upper limb, shorter on the lower)
      for (let i = 0; i < fluffy; i++) { const v = (i + rnd() * 0.6) / fluffy, a = rnd() * TAU, rr = lerp(r0, r1, v) * 0.85; L.push({ p: new T.Vector3(Math.cos(a) * rr, 0.01 - v * l1 * 0.95, Math.sin(a) * rr), d: new T.Vector3(Math.cos(a) * 0.45, -1, Math.sin(a) * 0.45).normalize(), len: lerp(0.03, 0.048, rnd()), rad: lerp(0.013, 0.019, rnd()), flat: 0.4 }); }
      for (let i = 0; i < Math.round(fluffy * 0.7); i++) { const v = (i + rnd() * 0.6) / Math.round(fluffy * 0.7), a = rnd() * TAU, rr = lerp(r1, r2, v) * 0.85; L2.push({ p: new T.Vector3(Math.cos(a) * rr, -v * l2 * 0.8, Math.sin(a) * rr), d: new T.Vector3(Math.cos(a) * 0.4, -1, Math.sin(a) * 0.4).normalize(), len: lerp(0.024, 0.036, rnd()), rad: lerp(0.011, 0.016, rnd()), flat: 0.4 }); }
      tuftMesh(T, k, L, FUR, up); tuftMesh(T, k, L2, FUR, lo); }
    endFn(end); return { up, lo, end, l1, l2 }; };
  const hand = (e) => { k.sph(1, HAND, 0, 0.006, 0.016, { p: e, s: [0.024, 0.012, 0.03], seg: 12, seg2: 8 }); for (const x of [-0.015, -0.005, 0.005, 0.015]) { const f = k.cyl(0.0045, 0.005, 0.03, HAND, x, 0.004, 0.05, { p: e, seg: 8 }); f.rotation.x = Math.PI / 2; k.sph(0.0048, HAND, x, 0.004, 0.065, { p: e, seg: 8 }); }
    const th = k.cyl(0.0045, 0.005, 0.022, HAND, -0.024, 0.004, 0.026, { p: e, seg: 8 }); th.rotation.set(Math.PI / 2, 0, 0.9); };
  const foot = (e) => { k.sph(1, HAND, 0, 0.007, 0.02, { p: e, s: [0.025, 0.013, 0.042], seg: 12, seg2: 8 }); for (const x of [-0.012, -0.004, 0.004, 0.012]) { const f = k.cyl(0.004, 0.0045, 0.024, HAND, x, 0.004, 0.065, { p: e, seg: 8 }); f.rotation.x = Math.PI / 2; k.sph(0.0042, HAND, x, 0.004, 0.077, { p: e, seg: 8 }); }
    const th = k.cyl(0.0048, 0.0055, 0.03, HAND, -0.026, 0.004, 0.03, { p: e, seg: 8 }); th.rotation.set(Math.PI / 2, 0, 1.0); };
  const LIMB = mat(T, K.shade(furC, 0.97), 'skin');   // limbs: the subtle skin paint (fur strokes along a limb read as wood grain), fur comes from the tufts
  const arms = [0, 1].map(() => limb(0.18, 0.18, 0.036, 0.027, 0.021, LIMB, 22, hand)), legs = [0, 1].map(() => limb(0.165, 0.165, 0.05, 0.034, 0.024, LIMB, 24, foot));
  const mouthMark = k.group(0, -0.055, 0.12, 0, head);

  // ---- poses: each returns { P, pitch, roll, yaw, hands, feet, hq (paw pitch), fq, ep (elbow poles), kp (knee poles), head [pitch, yaw, roll], mouth, brow }
  const ph0 = h01(seed * 1.9);
  const base = (over) => ({ P: [0, 0.29, -0.13], pitch: 1.32, roll: 0, yaw: 0, hands: [[-0.08, 0.02, 0.17], [0.08, 0.02, 0.17]], feet: [[-0.075, 0.02, -0.06], [0.075, 0.02, -0.06]], hq: [0, 0], fq: [0, 0],
    ep: [[-0.3, 0, -1], [0.3, 0, -1]], kp: [[-0.3, 0, 1], [0.3, 0, 1]], head: [-0.05, 0, 0], hoff: [0, 0.055, 0.045], mouth: 0, brow: 0, ...over });
  const POSES = {
    sit(t) { const sc = ((t + ph0 * 5) % 5.5) / 5.5, scratch = sstep(0.55, 0.62, sc) * (1 - sstep(0.88, 0.95, sc)), wig = Math.sin(t * 22) * 0.012 * scratch;
      const turn = Math.sin(t * 0.7 + ph0 * 6) * 0.45 + (sstep(0.2, 0.25, (t * 0.23 + ph0) % 1) - sstep(0.45, 0.5, (t * 0.23 + ph0) % 1)) * 0.5;
      return base({ P: [0, 0.035, -0.04], pitch: 0.16 + Math.sin(t * 1.3) * 0.015, hands: [[-0.06, 0.02, 0.14], [lerp(0.07, 0.13, scratch), lerp(0.02, 0.3, scratch) + wig, lerp(0.14, 0.02, scratch)]], hq: [0, -1.2 * scratch],
        feet: [[-0.1, 0.02, 0.15], [0.1, 0.02, 0.15]], fq: [0.15, 0.15], ep: [[-0.4, 0, -1], [1, -0.3, -0.5]], kp: [[-0.4, 1, 0.6], [0.4, 1, 0.6]], head: [0.05 - scratch * 0.15, turn * (1 - scratch) + scratch * 0.4, scratch * 0.15], hoff: [0, 0.075, 0.02] }); },
    walk(t, u) { const f = 1.5, v = u.speed != null ? u.speed / SC : 0.55, S = v * 0.65 / f, a = t * f + ph0, B = base({});
      const offs = { hl: 0, hr: 0.5, fl: 0.75, fr: 0.25 }, g = (key) => gait(a + offs[key], 0.65, S, 0.05);
      const [hlz, hly] = g('fl'), [hrz, hry] = g('fr'), [flz, fly] = g('hl'), [frz, fry] = g('hr');
      return { ...B, P: [0, 0.29 + Math.abs(Math.sin(a * TAU)) * 0.012, -0.13], roll: Math.sin(a * TAU) * 0.05, hands: [[-0.08, 0.02 + hly, 0.17 + hlz], [0.08, 0.02 + hry, 0.17 + hrz]], feet: [[-0.075, 0.02 + fly, -0.06 + flz], [0.075, 0.02 + fry, -0.06 + frz]],
        hq: [hly * 4, hry * 4], fq: [fly * 4, fry * 4], head: [-0.05 + Math.sin(a * TAU * 2) * 0.03, Math.sin(t * 0.6 + ph0) * 0.25, 0] }; },
    threat(t) { const b = Math.abs(Math.sin(t * 7)), bob = Math.sin(t * 7);
      return base({ P: [0, 0.28 + b * 0.035, -0.12], pitch: 1.15 - b * 0.08, hands: [[-0.1, 0.02, 0.18], [0.1, 0.02, 0.18]], feet: [[-0.08, 0.02, -0.04], [0.08, 0.02, -0.04]],
        head: [-0.22 + bob * 0.08, Math.sin(t * 1.1) * 0.12, 0], hoff: [0, 0.07, 0.06], mouth: 0.85 + 0.15 * Math.sin(t * 9), brow: 1 }); },
    leap(t, u) { const kk = u.k ?? 0.5;
      const crouch = base({ P: [0, 0.2, -0.12], pitch: 1.3, hands: [[-0.09, 0.02, 0.16], [0.09, 0.02, 0.16]], feet: [[-0.08, 0.02, -0.02], [0.08, 0.02, -0.02]], head: [-0.25, 0, 0], brow: 0.6, mouth: 0.4 });
      const launch = base({ P: [0, 0.4, -0.05], pitch: 0.95, hands: [[-0.1, 0.3, 0.35], [0.1, 0.3, 0.35]], feet: [[-0.07, 0.05, -0.3], [0.07, 0.05, -0.3]], fq: [-1.2, -1.2], head: [-0.3, 0, 0], brow: 1, mouth: 0.9 });
      const fly = base({ P: [0, 0.32, -0.08], pitch: 1.15, hands: [[-0.17, 0.42, 0.33], [0.17, 0.42, 0.33]], hq: [-1.3, -1.3], feet: [[-0.08, 0.15, -0.34], [0.08, 0.15, -0.34]], fq: [-1.4, -1.4], ep: [[-1, -0.3, -0.5], [1, -0.3, -0.5]], head: [-0.35, 0, 0], brow: 1, mouth: 1 });
      const grab = base({ P: [0, 0.28, -0.1], pitch: 0.7, hands: [[-0.16, 0.44, 0.25], [0.16, 0.44, 0.25]], hq: [-1.4, -1.4], feet: [[-0.09, 0.1, 0.14], [0.09, 0.1, 0.14]], fq: [-0.4, -0.4], ep: [[-1, -0.3, -0.5], [1, -0.3, -0.5]], kp: [[-0.6, 0.5, 1], [0.6, 0.5, 1]], head: [-0.15, 0, 0], brow: 1, mouth: 1 });
      return keys([[0, crouch], [0.25, crouch], [0.42, launch], [0.62, fly], [0.85, grab], [1, grab]], kk); },
    bite(t) { const sh = Math.sin(t * 19) * 0.22 + Math.sin(t * 31) * 0.06, j = Math.sin(t * 13) * 0.01;
      return base({ P: [j, 0.15, -0.05], pitch: 0.18, roll: Math.sin(t * 17) * 0.06, hands: [[-0.035, 0.31, 0.15], [0.035, 0.27, 0.155]], hq: [-1.4, -1.4], feet: [[-0.06, 0.07, 0.12], [0.06, 0.1, 0.12]], fq: [-1.2, -1.2],
        ep: [[-1, 0, -0.2], [1, 0, -0.2]], kp: [[-1, 0.3, 0.4], [1, 0.3, 0.4]], head: [0.75, sh, sh * 0.4], hoff: [0, 0.0, 0.075], mouth: 0.55 + 0.1 * Math.sin(t * 13), brow: -1 }); },
    flee(t, u) { const f = 2.6, v = u.speed != null ? u.speed / SC : 2.4, a = t * f + ph0, S = v * 0.4 / f;
      const [hz, hy] = gait(a, 0.4, S, 0.09), [hz2, hy2] = gait(a + 0.08, 0.4, S, 0.09), [fz, fy] = gait(a + 0.5, 0.4, S, 0.1), [fz2, fy2] = gait(a + 0.56, 0.4, S, 0.1), s = Math.sin(a * TAU);
      return base({ P: [0, 0.3 + Math.max(0, s) * 0.05, -0.13], pitch: 1.2 + s * 0.12, hands: [[-0.08, 0.02 + hy, 0.2 + hz], [0.08, 0.02 + hy2, 0.2 + hz2]], feet: [[-0.07, 0.02 + fy, -0.04 + fz], [0.07, 0.02 + fy2, -0.04 + fz2]],
        hq: [hy * 5, hy2 * 5], fq: [fy * 5, fy2 * 5], head: [-0.15 - s * 0.08, 0, 0], brow: 0.8, mouth: 0.3 }); },
  };
  // ---- apply
  const q = new T.Quaternion(), eQ = (a) => q.clone().setFromEuler(new T.Euler(a, 0, 0)), tmp = new T.Vector3(), marks = { head: new T.Vector3(), mouth: new T.Vector3(), grip: new T.Vector3(0, 0.3, 0.13).multiplyScalar(o.scale ?? 1.15) };
  let pose = 'sit';
  function update(t, u = {}) {
    pose = u.pose || pose; const R = (POSES[pose] || POSES.sit)(t, u);
    torso.position.set(...R.P); torso.rotation.set(R.pitch, R.yaw, R.roll, 'YXZ'); torso.updateMatrix();
    const nk = NECK.clone().applyMatrix4(torso.matrix); head.position.set(nk.x + R.hoff[0], nk.y + R.hoff[1], nk.z + R.hoff[2]);
    let hy = R.head[1], hp = R.head[0];
    if (u.look != null) { if (typeof u.look === 'number') hy = u.look; else { tmp.copy(u.look).divideScalar(body.scale.x).sub(head.position); hy = Math.atan2(tmp.x, tmp.z); hp = clamp(-Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), -0.6, 0.7); } }
    head.rotation.set(hp, hy, R.head[2], 'YXZ');
    const mo = clamp(u.mouth ?? R.mouth), br = u.brow ?? R.brow; jaw.rotation.x = mo * 0.9; teeth.forEach(c => { c.visible = mo > 0.15; }); mouthIn.scale.set(0.022 + 0.006 * mo, 0.008 + 0.024 * mo, 0.022); mouthIn.visible = mo > 0.04;
    brows.forEach(b => { const s = b.userData.s; b.position.y = 0.023 + Math.max(0, br) * 0.008 - Math.max(0, -br) * 0.004; b.rotation.z = s * (-br * 0.32); });
    const blink = blinkAt(seed, t) && pose !== 'threat'; lids.forEach(l => { l.visible = blink; }); eyes.forEach(e => { e.scale.set(1, 1 + Math.max(0, br) * 0.15, 1); });
    for (let i = 0; i < 2; i++) { const A = SH[i].clone().applyMatrix4(torso.matrix); solve2(T, arms[i], A, new T.Vector3(...R.hands[i]), new T.Vector3(...R.ep[i]), eQ(R.hq[i]));
      const H = HIP[i].clone().applyMatrix4(torso.matrix); solve2(T, legs[i], H, new T.Vector3(...R.feet[i]), new T.Vector3(...R.kp[i]), eQ(R.fq[i])); }
    marks.head.copy(toRoot(head, root, new T.Vector3(0, 0, 0))); marks.mouth.copy(toRoot(mouthMark, root, new T.Vector3()));
  }
  root.userData = { kind: 'macaque', update, head, mouth: mouthMark, jaw, marks, speed: { walk: 0.55 * SC, flee: 2.4 * SC }, poses: Object.keys(POSES), setLight() {} };
  update(1.3, { pose: o.pose || 'sit' }); return root;
}

// ================================================================ GERMAN SHEPHERD ===================================
export function shepherd(T, o = {}) {
  const root = new T.Group(); root.name = 'shepherd'; const body = new T.Group(); root.add(body); body.scale.setScalar(o.scale ?? 1);
  const k = makeKit(T, body), seed = o.seed ?? 1, rnd = K.rng(seed * 17 + 3);
  const TAN = mat(T, o.tan || '#c98a40'), TANL = mat(T, K.shade(o.tan || '#c98a40', 1.12)), BLK = mat(T, o.black || '#2c2629'), BLKL = mat(T, '#3a3236'), NOSE = mat(T, '#1a161a', 'gloss'), BLACK = mat(T, '#120e12', 'gloss'),
    MOUTH = mat(T, '#6a1a26', 'flat'), TONGUE = mat(T, '#e06a7e', 'skin'), TOOTH = mat(T, '#f7f2e4', 'flat', { roughness: 0.4 }), EARIN = mat(T, '#b9806e', 'skin');
  // ---- torso (pivot at the body centre, local +z forward)
  const torso = k.group(0, 0, 0, 0, body);
  k.sph(1, TAN, 0, 0, 0, { p: torso, s: [0.11, 0.12, 0.26], seg: 28, seg2: 18 });
  k.sph(1, TANL, 0, -0.03, 0.19, { p: torso, s: [0.105, 0.135, 0.12], seg: 22, seg2: 14 });            // chest
  k.sph(1, TAN, 0, 0.0, -0.21, { p: torso, s: [0.1, 0.115, 0.11], seg: 22, seg2: 14 });                // rump
  const sad = k.sph(1, BLK, 0, 0.05, -0.03, { p: torso, s: [0.116, 0.095, 0.27], seg: 28, seg2: 18 });  void sad;   // black saddle
  { const L = [], L2 = [];
    // ragged saddle edge: black tufts combed down over the tan at the saddle's rim
    ellTufts(T, L, { c: [0, 0.05, -0.03], r: [0.116, 0.095, 0.27], n: 90, rnd, keep: (n) => n.y > -0.1 && n.y < 0.45, flow: [0, -1, -0.3], len: [0.035, 0.055], rad: [0.014, 0.022], out_: 0.3 });
    ellTufts(T, L2, { c: [0, -0.03, 0.2], r: [0.105, 0.135, 0.12], n: 30, rnd, keep: (n) => n.z > 0.2 && n.y < 0.3, flow: [0, -1, 0.2], len: [0.03, 0.05], rad: [0.014, 0.02], out_: 0.4 });   // chest ruff
    ellTufts(T, L2, { c: [0, -0.02, -0.02], r: [0.11, 0.12, 0.24], n: 30, rnd, keep: (n) => n.y < -0.6, flow: [0, -1, 0], len: [0.025, 0.04], rad: [0.012, 0.018], out_: 0.4 });     // belly fringe
    ellTufts(T, L2, { c: [0, 0.0, -0.21], r: [0.1, 0.115, 0.11], n: 20, rnd, keep: (n) => n.z < -0.3 && n.y < 0.2, flow: [0, -1, -0.5], len: [0.03, 0.05], rad: [0.014, 0.022], out_: 0.4 });   // breeches
    tuftMesh(T, k, L, BLK, torso); tuftMesh(T, k, L2, TANL, torso); }
  // neck: tan throat, black nape
  const neck = k.group(0, 0.06, 0.2, 0, torso); neck.rotation.x = 0.75;
  k.sph(1, TAN, 0, 0.09, 0, { p: neck, s: [0.066, 0.115, 0.074], seg: 20, seg2: 14 }); k.sph(1, BLK, 0, 0.09, -0.022, { p: neck, s: [0.062, 0.11, 0.065], seg: 20, seg2: 14 });
  { const L = []; ellTufts(T, L, { c: [0, 0.1, 0], r: [0.075, 0.13, 0.08], n: 26, rnd, keep: (n) => n.z > 0.1, flow: [0, -1, 0.3], len: [0.03, 0.05], rad: [0.014, 0.02], out_: 0.4 }); tuftMesh(T, k, L, TANL, neck); }
  const SH = [new T.Vector3(-0.075, -0.04, 0.18), new T.Vector3(0.075, -0.04, 0.18)], HIP = [new T.Vector3(-0.075, 0.0, -0.21), new T.Vector3(0.075, 0.0, -0.21)], NECKTOP = new T.Vector3(0, 0.2, 0.33);
  for (const s of [-1, 1]) k.sph(1, TAN, s * 0.07, -0.03, 0.15, { p: torso, s: [0.05, 0.1, 0.075], seg: 16, seg2: 10 });                 // shoulders
  // ---- head (local +z = muzzle)
  const head = k.group(0, 0, 0, 0, body);
  k.sph(1, TAN, 0, 0.012, -0.01, { p: head, s: [0.06, 0.058, 0.072], seg: 24, seg2: 16 });             // skull
  k.sph(1, BLK, 0, 0.038, 0.012, { p: head, s: [0.036, 0.036, 0.08], seg: 18, seg2: 12 });                // black forehead mask
  const sn = k.cyl(0.03, 0.05, 0.17, BLK, 0, -0.01, 0.105, { p: head, seg: 20 }); sn.rotation.x = Math.PI / 2; sn.scale.set(1, 1, 0.84);   // long wedge muzzle
  k.sph(1, BLK, 0, -0.012, 0.19, { p: head, s: [0.031, 0.026, 0.022], seg: 14, seg2: 10 });               // muzzle tip
  k.sph(1, NOSE, 0, 0.006, 0.2, { p: head, s: [0.021, 0.015, 0.015], seg: 14, seg2: 10 });                // nose
  for (const s of [-1, 1]) k.sph(1, TANL, s * 0.036, -0.018, 0.03, { p: head, s: [0.034, 0.034, 0.045], seg: 16, seg2: 10 });   // tan cheeks
  const eyes = [-1, 1].map(s => dotEye(T, k, head, [s * 0.034, 0.028, 0.056], [s * 0.5, 0.12, 1], [0.009, 0.0115, 0.006], BLACK));
  for (const s of [-1, 1]) k.sph(1, TANL, s * 0.03, 0.047, 0.054, { p: head, s: [0.011, 0.0075, 0.007], seg: 10, seg2: 6 });   // tan brow spots
  const lids = eyes.map(e => { const l = k.sph(1, BLK, 0, 0, 0.002, { p: e, seg: 12, seg2: 8 }); l.scale.set(0.011, 0.014, 0.007); l.visible = false; return l; });
  // jaw
  const jaw = k.group(0, -0.042, 0.03, 0, head);
  const lj = k.cyl(0.02, 0.036, 0.15, BLKL, 0, -0.006, 0.075, { p: jaw, seg: 16 }); lj.rotation.x = Math.PI / 2; lj.scale.set(1, 1, 0.5);
  k.sph(1, BLKL, 0, -0.006, 0.152, { p: jaw, s: [0.021, 0.011, 0.018], seg: 12, seg2: 8 });   // rounded chin
  const tongue = k.sph(1, TONGUE, 0, 0.006, 0.08, { p: jaw, s: [0.022, 0.007, 0.055], seg: 14, seg2: 8 });
  const mouthIn = k.sph(1, MOUTH, 0, -0.04, 0.1, { p: head, s: [0.028, 0.014, 0.08], seg: 16, seg2: 10 });
  const tooth = (p, x, y, z, h, rr, up) => { const c = k.cyl(0.0005, rr, h, TOOTH, x, y, z, { p, seg: 6 }); if (!up) c.rotation.x = Math.PI; return c; };
  for (const s of [-1, 1]) { tooth(head, s * 0.02, -0.042, 0.172, 0.026, 0.0058, false); for (let i = 0; i < 3; i++) tooth(head, s * (0.024 + i * 0.003), -0.046, 0.145 - i * 0.025, 0.012, 0.0042, false); tooth(head, s * 0.007, -0.038, 0.186, 0.011, 0.0042, false);
    tooth(jaw, s * 0.017, 0.006, 0.13, 0.022, 0.0052, true); for (let i = 0; i < 3; i++) tooth(jaw, s * (0.02 + i * 0.003), 0.006, 0.105 - i * 0.022, 0.01, 0.004, true); }
  // ears: tall triangles, black outside, pink-cream inside, pivots at the base
  const earShape = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.quadraticCurveTo(-w * 0.35, h * 0.6, -w * 0.02, h); s.lineTo(w * 0.02, h); s.quadraticCurveTo(w * 0.42, h * 0.55, w / 2, 0); s.closePath(); return s; };
  const ears = [-1, 1].map(s => { const g = k.group(s * 0.036, 0.052, -0.02, 0, head); const e = k.ext(earShape(0.075, 0.098), 0.014, BLK, 0, 0, 0, { p: g, bevel: 0.006, ink: 'none' }); void e;
    const ein = k.ext(earShape(0.046, 0.066), 0.006, EARIN, 0, 0.012, 0.01, { p: g, bevel: 0.003, ink: 'none' }); void ein; g.userData.s = s; return g; });
  { const L = []; ellTufts(T, L, { c: [0, -0.02, 0.0], r: [0.07, 0.066, 0.08], n: 14, rnd, keep: (n) => Math.abs(n.x) > 0.7 && n.y < 0.2, flow: [0, -0.6, -0.6], len: [0.025, 0.04], rad: [0.012, 0.018], out_: 0.4 }); tuftMesh(T, k, L, TANL, head); }
  const mouthMark = k.group(0, -0.045, 0.17, 0, head);
  // ---- tail: 6 bushy segments, black on top, tan under
  // a chain of 6 joints drives one continuous tapered tube (rebuilt each frame), black on top, tan underneath, with tufts
  const tail = [], TSEG = 0.072, TR = (u) => 0.026 + 0.022 * Math.sin(Math.PI * Math.min(1, u * 1.25)) - 0.014 * u * u;
  { let p = k.group(0, 0.05, -0.29, 0, torso); for (let i = 0; i < 6; i++) { const g = i ? k.group(0, 0, -TSEG, 0, p) : p; const r0 = TR((i + 0.5) / 6) * 0.9, L = [], L2 = [];
      ellTufts(T, L, { c: [0, 0, -TSEG / 2], r: [r0, r0, TSEG * 0.55], n: 12, rnd, keep: (n) => n.y > -0.25, flow: [0, 0.1, -1], len: [0.03, 0.05], rad: [0.013, 0.02], out_: 0.3 });
      ellTufts(T, L2, { c: [0, 0, -TSEG / 2], r: [r0, r0, TSEG * 0.55], n: 7, rnd, keep: (n) => n.y < -0.3, flow: [0, -0.3, -1], len: [0.025, 0.045], rad: [0.012, 0.018], out_: 0.3 });
      tuftMesh(T, k, L, BLK, g); tuftMesh(T, k, L2, TANL, g); tail.push(g); p = g; }
    tail.push(k.group(0, 0, -TSEG, 0, p)); }
  const TN_ = 24, TRAD = 10, tPos = new Float32Array((TN_ + 1) * (TRAD + 1) * 3 + 6), tCol = new Float32Array(tPos.length), tIdx = [];
  for (let i = 0; i < TN_; i++) for (let j = 0; j < TRAD; j++) { const a = i * (TRAD + 1) + j, b = a + TRAD + 1; tIdx.push(a, b, a + 1, b, b + 1, a + 1); }
  const tip = (TN_ + 1) * (TRAD + 1), cap0 = tip + 1; for (let j = 0; j < TRAD; j++) { tIdx.push(TN_ * (TRAD + 1) + j, TN_ * (TRAD + 1) + j + 1, tip); tIdx.push(j + 1, j, cap0); }
  { const cb = new T.Color(o.black || '#2c2629'), ct = new T.Color(K.shade(o.tan || '#c98a40', 1.12)); for (let i = 0; i <= TN_; i++) for (let j = 0; j <= TRAD; j++) { const a = j / TRAD * TAU, kk = sstep(-0.45, -0.15, Math.cos(a)), c = ct.clone().lerp(cb, kk); c.toArray(tCol, (i * (TRAD + 1) + j) * 3); }
    cb.toArray(tCol, tip * 3); cb.toArray(tCol, cap0 * 3); }
  const tGeo = new T.BufferGeometry(); tGeo.setAttribute('position', new T.BufferAttribute(tPos, 3)); tGeo.setAttribute('color', new T.BufferAttribute(tCol, 3)); tGeo.setIndex(tIdx);
  { const uv = new Float32Array(tPos.length / 3 * 2); for (let i = 0; i <= TN_; i++) for (let j = 0; j <= TRAD; j++) { const o_ = (i * (TRAD + 1) + j) * 2; uv[o_] = j / TRAD; uv[o_ + 1] = i / TN_ * 2; } tGeo.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
  const TAILM = cache(T, 'dogTail', () => { const tx = furTex(T); const m = new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.85, map: tx.map, normalMap: tx.normalMap }); m.normalScale = new T.Vector2(0.45, 0.45); return m; });
  const tUp = new T.Vector3(0, 1, 0), tTan = new T.Vector3(), tSide = new T.Vector3(), tN = new T.Vector3(), tP = new T.Vector3();
  function tailTube() { const pts = tail.map(g => toRoot(g, torso, new T.Vector3())); const cv = new T.CatmullRomCurve3(pts);
    for (let i = 0; i <= TN_; i++) { const u = i / TN_; cv.getPointAt(u, tP); cv.getTangentAt(u, tTan); tSide.crossVectors(tTan, tUp); if (tSide.lengthSq() < 1e-6) tSide.set(1, 0, 0); tSide.normalize(); tN.crossVectors(tSide, tTan).normalize();
      const r = TR(u); for (let j = 0; j <= TRAD; j++) { const a = j / TRAD * TAU, o_ = (i * (TRAD + 1) + j) * 3; tPos[o_] = tP.x + r * (Math.cos(a) * tN.x + Math.sin(a) * tSide.x); tPos[o_ + 1] = tP.y + r * (Math.cos(a) * tN.y + Math.sin(a) * tSide.y); tPos[o_ + 2] = tP.z + r * (Math.cos(a) * tN.z + Math.sin(a) * tSide.z); } }
    const e = cv.getPointAt(1), d = cv.getTangentAt(1); e.addScaledVector(d, 0.02); e.toArray(tPos, tip * 3); pts[0].toArray(tPos, cap0 * 3);
    tGeo.attributes.position.needsUpdate = true; tGeo.computeVertexNormals(); tGeo.computeBoundingSphere(); }
  tailTube(); k.mesh(tGeo, TAILM, 0, 0, 0, { p: torso, ink: 'none' });
  // ---- legs
  const limb = (l1, l2, r0, r1, r2, m, m2, endFn) => { const up = k.group(0, 0, 0, 0, body), lo = k.group(0, -l1, 0, 0, up), end = k.group(0, -l2, 0, 0, lo);
    k.mesh(limbGeo(T, l1, r0, r1), m, 0, 0, 0, { p: up, ink: 'none' }); k.mesh(limbGeo(T, l2, r1 * 0.95, r2), m2, 0, 0, 0, { p: lo, ink: 'none' }); endFn(end); return { up, lo, end, l1, l2 }; };
  const paw = (e) => { k.sph(1, TAN, 0, 0.014, 0.018, { p: e, s: [0.034, 0.02, 0.045], seg: 14, seg2: 8 }); for (const x of [-0.019, -0.0065, 0.0065, 0.019]) k.sph(1, TAN, x, 0.009, 0.052, { p: e, s: [0.0095, 0.01, 0.012], seg: 8, seg2: 6 }); };
  const fronts = [0, 1].map(() => limb(0.2, 0.22, 0.046, 0.032, 0.026, TAN, TAN, paw));
  const thighs = [-1, 1].map(s => { const g = k.group(0, 0, 0, 0, body); k.sph(1, TAN, 0, -0.07, 0.0, { p: g, s: [0.06, 0.12, 0.085], seg: 16, seg2: 12 }); return g; });
  const hinds = [0, 1].map(() => limb(0.18, 0.15, 0.044, 0.028, 0.024, TAN, TAN, paw));

  const ph0 = h01(seed * 2.3);
  const base = (over) => ({ P: [0, 0.47, 0], pitch: 0, roll: 0, yaw: 0, front: [[-0.075, 0.0, 0.2], [0.075, 0.0, 0.2]], hind: [[-0.08, 0.0, -0.25], [0.08, 0.0, -0.25]], fq: [0, 0], hq: [0, 0],
    thigh: [0.5, 0.5], head: [0.15, 0, 0], hoff: [0, 0, 0.02], mouth: 0.05, ears: 0, tail: [0.2, 0.15, 3, 0.25], ...over });
  const POSES = {
    walk(t, u) { const f = 1.5, v = u.speed ?? 0.8, S = v * 0.6 / f, a = t * f + ph0, g = (o_) => gait(a + o_, 0.6, S, 0.06);
      const [h0z, h0y] = g(0), [f0z, f0y] = g(0.25), [h1z, h1y] = g(0.5), [f1z, f1y] = g(0.75);
      return base({ P: [0, 0.47 + Math.abs(Math.sin(a * TAU * 2)) * 0.008, 0], roll: Math.sin(a * TAU) * 0.03, front: [[-0.075, f0y, 0.2 + f0z], [0.075, f1y, 0.2 + f1z]], hind: [[-0.08, h0y, -0.25 + h0z], [0.08, h1y, -0.25 + h1z]],
        fq: [f0y * 5, f1y * 5], hq: [h0y * 5, h1y * 5], thigh: [0.5 - h0z * 1.5, 0.5 - h1z * 1.5], head: [0.18 + Math.sin(a * TAU * 2) * 0.03, Math.sin(t * 0.5 + ph0) * 0.2, 0], tail: [0.0, 0.25, 2.2, 0.3], mouth: 0.25 }); },
    trot(t, u) { const f = 2.3, v = u.speed ?? 1.8, S = v * 0.45 / f, a = t * f + ph0, g = (o_) => gait(a + o_, 0.45, S, 0.08);
      const [h0z, h0y] = g(0), [f1z, f1y] = g(0.02), [h1z, h1y] = g(0.5), [f0z, f0y] = g(0.52);
      return base({ P: [0, 0.47 + Math.abs(Math.cos(a * TAU * 2)) * 0.02, 0], pitch: 0.03, front: [[-0.075, f0y, 0.22 + f0z], [0.075, f1y, 0.22 + f1z]], hind: [[-0.08, h0y, -0.25 + h0z], [0.08, h1y, -0.25 + h1z]],
        fq: [f0y * 5, f1y * 5], hq: [h0y * 5, h1y * 5], thigh: [0.5 - h0z * 1.5, 0.5 - h1z * 1.5], head: [0.28, 0, 0], hoff: [0, -0.02, 0.04], mouth: 0.45, tail: [0.05, 0.12, 4, 0.2] }); },
    sit(t) { const pant = 0.3 + 0.08 * Math.sin(t * 9);
      return base({ P: [0, 0.33, -0.08], pitch: -0.78, front: [[-0.07, 0.0, 0.1], [0.07, 0.0, 0.1]], hind: [[-0.1, 0.0, 0.0], [0.1, 0.0, 0.0]], hq: [0, 0], thigh: [1.6, 1.6],
        head: [-0.15 + Math.sin(t * 0.8 + ph0) * 0.05, Math.sin(t * 0.45 + ph0) * 0.35, Math.sin(t * 0.6) * 0.06], hoff: [0, 0.0, 0.0], mouth: pant, tail: [-1.3, 0.08, 2, -0.3] }); },
    bark(t) { const per = 0.55, q = ((t + ph0) % per) / per, thrust = Math.sin(Math.PI * clamp(q / 0.5)) ** 2, snap = Math.sin(Math.PI * clamp(q / 0.35));
      return base({ P: [0, 0.46 - thrust * 0.02, 0.01 * thrust], pitch: -0.04 - thrust * 0.05, front: [[-0.08, 0.0, 0.24], [0.08, 0.0, 0.24]], head: [-0.1 - thrust * 0.12, 0, 0], hoff: [0, 0.01, 0.03 + thrust * 0.04],
        mouth: 0.15 + 0.85 * snap, ears: -0.1, tail: [0.35, 0.2, 5, 0.2] }); },
    fight(t, u) { const per = 0.9, q = ((t + ph0) % per) / per, lunge = u.k != null ? u.k : (q < 0.25 ? sstep(0, 0.25, q) : 1 - sstep(0.25, 1, q)), snap = Math.abs(Math.sin(t * 11));
      return base({ P: [Math.sin(t * 3) * 0.01, 0.41 - lunge * 0.03, 0.03 + lunge * 0.08], pitch: 0.22 + lunge * 0.05, roll: Math.sin(t * 5) * 0.03, front: [[-0.12, 0.0, 0.33], [0.12, 0.0, 0.3]], hind: [[-0.09, 0.0, -0.24], [0.09, 0.0, -0.27]],
        thigh: [0.45, 0.45], head: [0.0 - lunge * 0.1, Math.sin(t * 4.3) * 0.12, Math.sin(t * 7) * 0.08], hoff: [0, 0.01, 0.04 + lunge * 0.04], mouth: 0.65 + 0.35 * snap, ears: -0.15, tail: [0.7, 0.05, 6, 0.1] }); },
    whine(t) { const shiv = Math.sin(t * 25) * 0.004, pul = Math.max(0, Math.sin(t * 2.2));
      return base({ P: [shiv, 0.42, -0.02], pitch: 0.06, front: [[-0.075, 0.0, 0.18], [0.075, 0.0, 0.18]], hind: [[-0.08, 0.0, -0.2], [0.08, 0.0, -0.2]], thigh: [0.8, 0.8],
        head: [0.5 + Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.6 + ph0) * 0.25, 0.15], hoff: [0, -0.03, 0.0], mouth: 0.08 + 0.1 * pul, ears: 1, tail: [-1.25, 0.06, 3, -0.4] }); },
  };
  const q = new T.Quaternion(), eQ = (a) => q.clone().setFromEuler(new T.Euler(a, 0, 0)), tmp = new T.Vector3(), marks = { head: new T.Vector3(), mouth: new T.Vector3(), back: new T.Vector3() };
  let pose = 'walk';
  function update(t, u = {}) {
    pose = u.pose || pose; const R = (POSES[pose] || POSES.walk)(t, u);
    torso.position.set(...R.P); torso.rotation.set(R.pitch, R.yaw, R.roll, 'YXZ'); torso.updateMatrix();
    const nk = NECKTOP.clone().applyMatrix4(torso.matrix); head.position.set(nk.x + R.hoff[0], nk.y + R.hoff[1], nk.z + R.hoff[2]);
    let hy = R.head[1], hp = R.head[0];
    if (u.look != null) { if (typeof u.look === 'number') hy = u.look; else { tmp.copy(u.look).divideScalar(body.scale.x).sub(head.position); hy = clamp(Math.atan2(tmp.x, tmp.z), -1.2, 1.2); hp = clamp(-Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), -0.6, 0.7); } }
    head.rotation.set(hp, hy, R.head[2], 'YXZ');
    const mo = clamp(u.mouth ?? R.mouth); jaw.rotation.x = mo * 0.55; mouthIn.visible = mo > 0.04; mouthIn.scale.set(0.03, 0.008 + 0.02 * mo, 0.08); tongue.position.z = 0.08 + (pose === 'sit' || pose === 'trot' ? 0.02 : 0);
    const ea = R.ears; ears.forEach(g => { const s = g.userData.s; g.rotation.set(-Math.max(0, ea) * 1.1 + Math.min(0, ea) * -0.3, s * Math.max(0, ea) * 0.5, -s * (0.18 + Math.max(0, ea) * 0.5)); });
    const blink = blinkAt(seed + 9, t) && pose !== 'fight'; lids.forEach(l => { l.visible = blink; });
    const [tl, wa, wf, curl] = R.tail; tail.forEach((g, i) => { if (i > 5) return; g.rotation.set(i ? curl * 0.25 : tl, Math.sin(t * wf * TAU * 0.5 - i * 0.6) * wa * (i ? 0.6 : 1), 0); }); tailTube();
    for (let i = 0; i < 2; i++) { const A = SH[i].clone().applyMatrix4(torso.matrix); solve2(T, fronts[i], A, new T.Vector3(...R.front[i]), new T.Vector3(0, 0, -1), eQ(R.fq[i]));
      const H = HIP[i].clone().applyMatrix4(torso.matrix), th = thighs[i]; th.position.copy(H); th.rotation.set(-R.thigh[i] + Math.PI * 0, 0, 0);   // thigh points down and forward by R.thigh
      th.rotation.x = -(R.thigh[i]); th.updateMatrix(); const Kn = new T.Vector3(0, -0.17, 0).applyMatrix4(th.matrix);
      solve2(T, hinds[i], Kn, new T.Vector3(...R.hind[i]), new T.Vector3(0, 0, -1), eQ(R.hq[i])); }
    marks.head.copy(toRoot(head, root, new T.Vector3())); marks.mouth.copy(toRoot(mouthMark, root, new T.Vector3())); marks.back.copy(toRoot(torso, root, new T.Vector3(0, 0.14, 0)));
  }
  root.userData = { kind: 'shepherd', update, head, mouth: mouthMark, jaw, marks, speed: { walk: 0.8, trot: 1.8 }, poses: Object.keys(POSES), setLight() {} };
  update(1.3, { pose: o.pose || 'walk' }); return root;
}
