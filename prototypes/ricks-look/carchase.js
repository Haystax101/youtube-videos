// Cars that people drive: any imported car model with turning and steering wheels, clear glass, flat characters seated inside (legs hidden),
// dents, learner plates and a numbered roof sign; plus low chase cameras. Used first by ep 065. 1 unit = 1 m, y up.
//
//   import * as CC from '../../prototypes/ricks-look/carchase.js';
//   const CAR = await CC.carRig(X, 'sedan_green', { color: '#39a0e8', learner: true });  X.addProp(CAR);   // nose +x, origin on the ground, mid car
//     names: sedan_green, sedan_red, muscle_car, van (invented brands, CC BY), car_concept (needs assets/ext; roofless here), or o.model = any Group (nose +x)
//     o.color body colour, o.glass opacity (0.2), o.mirror (true = right-hand drive), o.topless, o.learner (L plates and a roof sign), o.hide /regex/ of meshes to drop
//   every frame, before seating people:
//   CAR.userData.set({ p: V3 (world), ry: yaw (0 = nose +x), dist: metres driven (turns the wheels), steer: rad, pitch, roll, bounce: m, dent: 0..1 })
//   CAR.userData.sit(c, 'driver' | 'passenger' | 'backL' | 'backR', expr, t, { pose, dy, ... })   a makeSticky character: it keeps facing the lens behind the glass
//   CAR.userData.sign('212')     number on the roof sign (learner)
//   CC.path([[x, z], ...]) -> { len, at(s) -> { p: [x, z], ry, steer } }   a smooth driving line, by metres
//   CC.chaseCam(X, p V3, ry, { side, back, up, look, fov }) -> { p, l, fov }   a camera fixed to a moving car: side (+ = its right), back (- = in front), up (m)
import { makeKit } from './interiors.js';

export const SEATS = { // local metres [x, seat height above the ground, z] for a right-hand-drive car, and the person's scale
  sedan_green: { driver: [-0.12, 0.43, 0.38], passenger: [-0.12, 0.43, -0.38], backL: [-0.95, 0.36, -0.36], backR: [-0.95, 0.36, 0.36], sc: 0.8 },
  sedan_red: { driver: [-0.12, 0.43, 0.38], passenger: [-0.12, 0.43, -0.38], backL: [-0.95, 0.36, -0.36], backR: [-0.95, 0.36, 0.36], sc: 0.8 },
  muscle_car: { driver: [-0.45, 0.36, 0.38], passenger: [-0.45, 0.36, -0.38], backL: [-1.1, 0.33, -0.3], backR: [-1.1, 0.33, 0.3], sc: 0.78 },
  van: { driver: [0.85, 0.9, 0.46], passenger: [0.85, 0.9, -0.46], backL: [0.2, 0.72, -0.4], backR: [0.2, 0.72, 0.4], sc: 0.85 },
  car_concept: { driver: [-0.35, 0.3, 0.4], passenger: [-0.35, 0.3, -0.4], sc: 0.82 },
};
const hash = (a, b, c) => { const s = Math.sin(a * 12.99 + b * 78.23 + c * 37.7) * 43758.5453; return s - Math.floor(s); };
const canvas = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

export async function carRig(X, name, o = {}) {
  if (o.learner) try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
  const T = X.THREE, V = (x, y, z) => new T.Vector3(x, y, z), src = o.model || await X.A.loadModel(name, o.color ? { color: o.color } : {});
  const rig = new T.Group(), body = new T.Group(); rig.name = 'car_' + name; rig.add(body); src.updateMatrixWorld(true);
  const inv = src.matrixWorld.clone().invert(), mir = o.mirror === false ? 1 : -1, wheelTris = [[], [], [], []], mats = new Map(), box = new T.Box3();
  const drop = o.hide || (name === 'car_concept' ? /RoofPanel|License|Gasket|Wipers|Rearwindow|WindowsRearSides|RearHatch/i : /Numberplate|_np_/i);
  const mat = (m) => { if (mats.has(m)) return mats.get(m); const q = m.clone(); if (m.transparent || /glass$/i.test(m.name) && m.name === 'Glass') { q.opacity = o.glass ?? 0.2; q.depthWrite = false; q.color.set('#8fb0cc'); } mats.set(m, q); return q; };
  const flip = (g) => { if (mir > 0) return; for (const k of ['position', 'normal']) { const a = g.attributes[k]; if (a) for (let i = 0; i < a.count; i++) a.setZ(i, -a.getZ(i)); }
    for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let c = 0; c < a.itemSize; c++) { const j = (i + 1) * a.itemSize + c, k = (i + 2) * a.itemSize + c, q = a.array[j]; a.array[j] = a.array[k]; a.array[k] = q; } };
  const meshes = []; src.traverse(m => { if (m.isMesh) meshes.push(m); });
  for (const m of meshes) { if (drop.test(m.name)) continue; let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.morphAttributes = {};
    for (const k of Object.keys(g.attributes)) { if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); else if (!(g.attributes[k].array instanceof Float32Array) || g.attributes[k].isInterleavedBufferAttribute) { const a = g.attributes[k], f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c); g.setAttribute(k, new T.BufferAttribute(f, a.itemSize)); } }
    g.applyMatrix4(inv.clone().multiply(m.matrixWorld)); if (!g.attributes.normal) g.computeVertexNormals(); flip(g);
    if ((/tire|wheel/i.test(m.name + (m.material.name || '')) || /^(rim\d*|disc)$/i.test(m.material.name || '')) && !/steer/i.test(m.name)) { // split the four wheels
      const P = g.attributes.position; for (let i = 0; i < P.count; i += 3) { const cx = P.getX(i) + P.getX(i + 1) + P.getX(i + 2), cz = P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2); wheelTris[(cx > 0 ? 0 : 2) + (cz > 0 ? 1 : 0)].push([g, i, m.material]); } continue; }
    const me = new T.Mesh(g, mat(m.material)); me.name = m.name; me.castShadow = !me.material.transparent; me.receiveShadow = true; body.add(me); if (me.castShadow) box.expandByObject(me); }
  // wheels: spin about the axle, the front pair also steers
  const wheels = wheelTris.map((list, wi) => { const st = new T.Group(), sp = new T.Group(), by = new Map(); st.add(sp); rig.add(st); const bb = new T.Box3();
    for (const [g, i] of list) for (let j = 0; j < 3; j++) bb.expandByPoint(V().fromBufferAttribute(g.attributes.position, i + j)); const c = bb.getCenter(V()); st.position.copy(c);
    for (const [g, i, m] of list) { if (!by.has(m)) by.set(m, { p: [], n: [], u: [] }); const b = by.get(m), A = g.attributes; for (let j = i; j < i + 3; j++) { b.p.push(A.position.getX(j) - c.x, A.position.getY(j) - c.y, A.position.getZ(j) - c.z); b.n.push(A.normal.getX(j), A.normal.getY(j), A.normal.getZ(j)); b.u.push(A.uv ? A.uv.getX(j) : 0, A.uv ? A.uv.getY(j) : 0); } }
    let yaw0 = 0, best = 1e9; if (wi < 2) for (let y = -0.8; y <= 0.8; y += 0.01) { let lo = 1e9, hi = -1e9; for (const [m, b] of by) if (/tire/i.test(m.name)) for (let j = 0; j < b.p.length; j += 9) { const z = b.p[j + 2] * Math.cos(y) - b.p[j] * Math.sin(y); lo = Math.min(lo, z); hi = Math.max(hi, z); } if (hi - lo < best - 1e-4) { best = hi - lo; yaw0 = y; } }   // some models have their front wheels turned: straighten them
    if (Math.abs(yaw0) > 0.03 && best < 1e8) { const cs = Math.cos(yaw0), sn = Math.sin(yaw0); for (const b of by.values()) for (const A of [b.p, b.n]) for (let j = 0; j < A.length; j += 3) { const x = A[j], z = A[j + 2]; A[j] = x * cs + z * sn; A[j + 2] = z * cs - x * sn; } }
    for (const [m, b] of by) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); const me = new T.Mesh(g, mat(m)); me.castShadow = me.receiveShadow = true; sp.add(me); }
    return { st, sp, front: wi < 2, r: Math.max(0.2, c.y) }; });
  // dents: a relative morph that shoves the front in and buckles the bonnet
  const nose = box.max.x; for (const me of body.children) { const P = me.geometry.attributes.position, d = new Float32Array(P.count * 3); let any = false;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.max(0, Math.min(1, (x - (nose - 1.25)) / 1.25)); if (k <= 0) continue; any = true; const q = (v) => Math.round(v * 7) / 7, h = hash(q(x), q(y), q(z)), h2 = hash(q(z), q(x), q(y)), fold = Math.sin(k * Math.PI);
      d[i * 3] = -k * (0.2 + 0.34 * h2 * (z > 0 ? 1 : 0.55)); d[i * 3 + 1] = y > 0.6 ? fold * (0.1 + 0.24 * h) : -k * 0.09 * h; d[i * 3 + 2] = (h - 0.5) * 0.2 * k; }
    if (any) { me.geometry.morphAttributes.position = [new T.BufferAttribute(d, 3)]; me.geometry.morphTargetsRelative = true; me.updateMorphTargets(); } }
  const dents = body.children.filter(m => m.morphTargetInfluences);
  const S = SEATS[name] || SEATS.sedan_green, k = makeKit(T, body), TOPY = box.max.y;
  // our own steering wheel, in front of the driver's hands
  const SW = k.group(S.driver[0] + 0.4, S.driver[1] + 0.42, S.driver[2]); { const dk = new T.MeshStandardMaterial({ color: '#26222c', roughness: 0.6 }); const ring = new T.Group(); SW.add(ring); SW.rotation.z = -0.35; SW.rotation.y = 0; ring.rotation.y = Math.PI / 2; k.mesh(new T.TorusGeometry(0.155, 0.019, 8, 28), dk, 0, 0, 0, { p: ring, ink: 'none' }); k.box(0.29, 0.035, 0.02, dk, 0, 0, 0, { p: ring, r: 0.005 }); k.box(0.035, 0.16, 0.02, dk, 0, -0.08, 0, { p: ring, r: 0.005 }); SW.userData.ring = ring; }
  let sign = null; if (o.learner) { const L = canvas(T, 256, 256, (x) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#e0241e'; x.fillRect(66, 40, 52, 176); x.fillRect(66, 166, 128, 50); x.strokeStyle = '#17121c'; x.lineWidth = 10; x.strokeRect(5, 5, 246, 246); }), LM = new T.MeshStandardMaterial({ map: L, roughness: 0.6 }), W = new T.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.5 });
    const lp = (x, y, z, ry, s = 0.36) => { const m = k.mesh(new T.BoxGeometry(s, s, 0.02), [W, W, W, W, LM, W], x, y, z, { rot: [0, ry, 0] }); m.name = 'Lplate'; return m; };
    const ft = lp(nose + 0.0, 0.52, 0.52, Math.PI / 2); lp(box.min.x - 0.01, 0.6, -0.5, -Math.PI / 2); ft.userData.front = true;
    const tex = canvas(T, 640, 224, () => {}), draw = (n) => { if (sign.n === n) return; sign.n = n; const x = tex.image.getContext('2d'); x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, 640, 224); x.fillStyle = '#e0241e'; x.fillRect(0, 0, 640, 62); x.fillStyle = '#fbfaf4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 50px Poppins'; x.fillText('LEARNER TEST', 320, 34); x.fillStyle = '#17121c'; x.font = '800 150px Poppins'; x.fillText(n, 320, 150); tex.needsUpdate = true; };
    const SM = new T.MeshStandardMaterial({ map: tex, roughness: 0.5 }), sg = k.group(S.driver[0] - 0.15, TOPY, 0), dk = new T.MeshStandardMaterial({ color: '#34343f' }); for (const z of [-0.4, 0.4]) k.box(0.2, 0.05, 0.06, dk, 0, 0.02, z, { p: sg }); const bx = k.mesh(new T.BoxGeometry(0.2, 0.42, 1.2), [SM, SM, W, W, W, W], 0, 0.25, 0, { p: sg }); bx.name = 'roofSign'; sign = { draw, sg, bx, n: null }; draw(String(o.learner === true ? 1 : o.learner)); }
  rig.userData = { body, wheels, box, seats: S, signBox: sign && sign.sg, credit: name, dent: 0,
    set(q) { const { p, ry = 0, dist = 0, steer = 0, pitch = 0, roll = 0, bounce = 0, dent = 0 } = q; rig.visible = true; rig.position.copy(p); rig.rotation.set(0, ry, 0); body.position.y = bounce; body.rotation.set(roll, 0, pitch);
      for (const w of wheels) { w.sp.rotation.z = -dist / w.r * 0.35; w.st.rotation.y = w.front ? steer : 0; } SW.userData.ring.rotation.z = -steer * 2.2; dents.forEach(m => (m.morphTargetInfluences[0] = dent)); body.children.forEach(m => { if (m.userData.front) m.position.x = nose - 0.28 * dent; }); rig.updateMatrixWorld(true); },
    sign: (n) => sign && sign.draw(String(n)),
    sit(c, seat, expr, t, q = {}) { const s = S[seat], sc = q.sc ?? S.sc; c.root.scale.setScalar(sc); const p = body.localToWorld(V(s[0] + (q.dx || 0), s[1] + (q.dy || 0) - 0.45 * sc, s[2] + (q.dz || 0))); c.place(X.cam, p, rig.rotation.y + Math.PI / 2, q.pose || (seat === 'driver' ? 'sitHold' : 'sit'), expr, t, { seat: 0.45, k2cam: 1, still: true, tuck: true, ...q }); if (q.lean) c.body.rotation.z += q.lean; c.seat = rig; c.satIn = true; },
  };
  rig.traverse(m => { m.userData.inkClass ??= 'world'; }); return rig;
}
// call for every character at the start of a frame: undoes the seated size
export const standUp = (c) => { if (!c.satIn) return; c.satIn = false; c.root.scale.setScalar(1); };

export function path(T, pts) { const c = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); c.arcLengthDivisions = 600; const len = c.getLength(), yaw = (u) => { const d = c.getTangentAt(Math.max(0, Math.min(1, u))); return Math.atan2(-d.z, d.x); };
  return { len, at(s) { const u = Math.max(0, Math.min(1, s / len)), p = c.getPointAt(u), ry = yaw(u); let d = yaw(u + 2.4 / len) - ry; d = Math.atan2(Math.sin(d), Math.cos(d)); return { p: [p.x, p.z], ry, steer: Math.max(-0.6, Math.min(0.6, d * 1.3)) }; } }; }
export function chaseCam(X, p, ry, o = {}) { const { side = 0, back = 6, up = 0.6, look = [0.4, 0.8, 0], fov = 42 } = o, c = Math.cos(ry), s = Math.sin(ry), w = (x, y, z) => new X.THREE.Vector3(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); return { p: w(-back, up, side), l: w(...look), fov, dof: o.dof }; }
