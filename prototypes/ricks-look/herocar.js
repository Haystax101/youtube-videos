// A realistic imported car that keeps its own detail: real metal, chrome, clear-coated paint, tinted glass and a full interior, with reflections of a
// night street. Same controls as carRig (carchase.js): .userData.set / .sit / .body / .box, plus .head for lamp glows.
// Use it for the car the story is about; carRig keeps the toon look for background cars. 1 unit = 1 m, nose +x, y up.
//
//   import { heroCar, nightEnv } from '../ricks-look/herocar.js';
//   const CAR = await heroCar(X, GLTFLoader, { glb, len: 4.25, ry, wheel: /regex/, hide: /regex/, open: { re, planes } (roof off), mats: [[/regex/, { color, metalness, ... }]], seats });  X.addProp(CAR);
//   wheel / hide / mats match "node|parent|material". Wheels are split into four by position, so one mesh may hold a whole axle.
const hash = (a, b, c) => { const s = Math.sin(a * 12.99 + b * 78.23 + c * 37.7) * 43758.5453; return s - Math.floor(s); };

// a street at night to reflect: dark blue sky, a warm glow along the horizon, rows of street lamps and lit windows, dark ground
export function nightEnv(T, renderer, o = {}) {
  const s = new T.Scene(), add = (g, c, k, x, y, z, ry = 0) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; s.add(m); return m; };
  const g = new T.SphereGeometry(60, 48, 32), P = g.attributes.position, col = []; const top = new T.Color(o.top || '#141c5c'), hor = new T.Color(o.horizon || '#7a6cc0').multiplyScalar(1.1), gr = new T.Color(o.ground || '#1c1830'), c = new T.Color();
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 60; y > 0 ? c.copy(hor).lerp(top, Math.min(1, Math.pow(y, 0.6) * 1.25)) : c.copy(hor).multiplyScalar(0.35).lerp(gr, Math.min(1, -y * 6)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(new T.SphereGeometry(0.9, 12, 8), '#ffc880', 26, Math.cos(a) * 22, 7.5, Math.sin(a) * 22); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + 0.1, h = 3 + (i * 7 % 5) * 2.4; add(new T.PlaneGeometry(2.6, 2.2), i % 3 ? '#ffd9a0' : '#bcd0ff', i % 2 ? 2.4 : 1.0, Math.cos(a) * 34, h, Math.sin(a) * 34, Math.PI / 2 - a); }
  add(new T.PlaneGeometry(30, 7), '#cfd8ff', o.sky ?? 2.6, 0, 34, 0).rotation.x = Math.PI / 2;   // a soft overhead strip, so the roofline and bonnet get a highlight
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.012); pm.dispose(); return rt.texture;
}

// cut a convex hole (planes [a, b, c, d], inside where ax + by + cz + d > 0) out of a mesh with a clean edge: takes a roof off properly
function carve(T, g0, planes) {
  const g = g0.index ? g0.toNonIndexed() : g0, names = Object.keys(g.attributes), sizes = names.map((n) => g.attributes[n].itemSize), out = names.map(() => []), N = g.attributes.position.count, pi = names.indexOf('position');
  const get = (i) => names.map((n, k) => { const a = g.attributes[n], r = []; for (let q = 0; q < sizes[k]; q++) r.push(a.getComponent(i, q)); return r; }), side = (v, p) => v[pi][0] * p[0] + v[pi][1] * p[1] + v[pi][2] * p[2] + p[3];
  const emit = (poly) => { for (let i = 1; i + 1 < poly.length; i++) for (const v of [poly[0], poly[i], poly[i + 1]]) v.forEach((a, k) => out[k].push(...a)); };
  const split = (poly, p) => { const I = [], O = []; poly.forEach((v, i) => { const w = poly[(i + 1) % poly.length], a = side(v, p), b = side(w, p); (a > 0 ? I : O).push(v); if ((a > 0) !== (b > 0)) { const f = a / (a - b), m = v.map((q, k) => q.map((x, j) => x + (w[k][j] - x) * f)); I.push(m); O.push(m); } }); return [I, O]; };
  for (let i = 0; i < N; i += 3) { let poly = [get(i), get(i + 1), get(i + 2)]; if (planes.some((p) => poly.every((v) => side(v, p) <= 0))) { emit(poly); continue; } for (const p of planes) { const [I, O] = split(poly, p); if (O.length > 2) emit(O); poly = I; if (poly.length < 3) break; } }
  const r = new T.BufferGeometry(); names.forEach((n, k) => r.setAttribute(n, new T.Float32BufferAttribute(out[k], sizes[k]))); return r;
}

export async function heroCar(X, GLTFLoader, o) {
  const { THREE: T, inkClass } = X, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rig = new T.Group(), body = new T.Group(); rig.name = 'heroCar'; rig.add(body);
  const src = (await new Promise((r, j) => new GLTFLoader().load(o.glb, r, undefined, j))).scene, turn = new T.Group(); turn.rotation.y = o.ry || 0; turn.add(src); turn.updateMatrixWorld(true);
  const tag = (m) => [m.name, m.parent?.name, m.parent?.parent?.name, m.material.name].join('|'), mats = new Map(), list = [];
  src.traverse((m) => { if (m.isMesh && !(o.hide && o.hide.test(tag(m)))) list.push(m); });
  const all = new T.Box3(); list.forEach((m) => all.expandByObject(m, true)); const sz = all.getSize(V()), ce = all.getCenter(V()), k = o.len / sz.x, M = new T.Matrix4().makeScale(k, k, k).multiply(new T.Matrix4().makeTranslation(-ce.x, -all.min.y, -ce.z));
  const mat = (m) => { const src_ = m.material, hit = (o.mats || []).filter(([re]) => re.test(tag(m))), key = src_.uuid + hit.map(([re]) => re.source).join(); if (mats.has(key)) return mats.get(key);
    const tr = src_.transparent, p = { name: src_.name, color: src_.color.clone(), map: src_.map, normalMap: src_.normalMap, roughnessMap: src_.roughnessMap, metalnessMap: src_.metalnessMap, roughness: src_.roughness, metalness: src_.metalness, side: T.DoubleSide, envMap: o.env, transparent: tr, opacity: src_.opacity, depthWrite: !tr }; let env = 1;
    for (const [, q] of hit) { const { env: e, ...rest } = q; if (e !== undefined) env = e; Object.assign(p, rest); if (rest.color) p.color = new T.Color(rest.color); }
    const y = new T.MeshPhysicalMaterial(p); Object.defineProperty(y, 'envMapIntensity', { get: () => env * (o.envK ?? 1), set() { /* the page sets one level for the whole scene; this car keeps its own */ } }); mats.set(key, y); return y; };
  const wheelTris = [[], [], [], []], wheelBox = [0, 1, 2, 3].map(() => new T.Box3()), box = new T.Box3(), v = V();
  for (const m of list) { let g = m.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); g.applyMatrix4(M.clone().multiply(m.matrixWorld)); const mm = mat(m);
    if (o.open && o.open.re.test(tag(m))) g = carve(T, g, o.open.planes);
    if (o.wheel.test(tag(m))) { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position; for (let i = 0; i < P.count; i += 3) { const x = P.getX(i) + P.getX(i + 1) + P.getX(i + 2), z = P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2), w = (x > 0 ? 0 : 2) + (z > 0 ? 1 : 0); wheelTris[w].push([g, i, mm]); for (let j = 0; j < 3; j++) wheelBox[w].expandByPoint(v.fromBufferAttribute(P, i + j)); } continue; }
    const me = new T.Mesh(g, mm); me.name = tag(m); me.castShadow = !mm.transparent; me.receiveShadow = !mm.transparent; if (mm.transparent) me.renderOrder = 3; body.add(me); g.computeBoundingBox(); if (!mm.transparent) box.union(g.boundingBox); }
  const wheels = wheelTris.map((L, wi) => { const st = new T.Group(), sp = new T.Group(), c = wheelBox[wi].getCenter(V()), by = new Map(); st.position.copy(c); st.add(sp); rig.add(st);
    for (const [g, i, m] of L) { if (!by.has(m)) by.set(m, { p: [], n: [], u: [] }); const b = by.get(m), A = g.attributes; for (let j = i; j < i + 3; j++) { b.p.push(A.position.getX(j) - c.x, A.position.getY(j) - c.y, A.position.getZ(j) - c.z); b.n.push(A.normal.getX(j), A.normal.getY(j), A.normal.getZ(j)); b.u.push(A.uv ? A.uv.getX(j) : 0, A.uv ? A.uv.getY(j) : 0); } }
    for (const [m, b] of by) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); const me = new T.Mesh(g, m); me.castShadow = me.receiveShadow = true; sp.add(me); } return { st, sp, front: wi < 2, r: Math.max(0.2, c.y) }; });
  // dent: a relative morph that crumples the nose
  const nose = box.max.x, dents = []; for (const me of body.children) { const P = me.geometry.attributes.position; if (me.geometry.boundingBox.max.x < nose - 1.1) continue; const d = new Float32Array(P.count * 3), q = (x) => Math.round(x * 7) / 7;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), kk = Math.max(0, Math.min(1, (x - (nose - 1.1)) / 1.1)); if (kk <= 0) continue; const h = hash(q(x), q(y), q(z)), h2 = hash(q(z), q(x), q(y)), f = Math.sin(kk * Math.PI); d[i * 3] = -kk * (0.16 + 0.3 * h2); d[i * 3 + 1] = y > 0.55 ? f * (0.08 + 0.2 * h) : -kk * 0.07 * h; d[i * 3 + 2] = (h - 0.5) * 0.18 * kk; }
    me.geometry.morphAttributes.position = [new T.BufferAttribute(d, 3)]; me.geometry.morphTargetsRelative = true; me.updateMorphTargets(); dents.push(me); }
  rig.traverse((m) => { m.userData.noTone = true; m.userData.noCheck = true; }); inkClass(rig, o.ink || 'silhouette');
  const S = o.seats; rig.userData = { body, wheels, box, seats: S, noTone: true, head: [],
    set(q) { const { p, ry = 0, dist = 0, steer = 0, pitch = 0, roll = 0, bounce = 0, dent = 0 } = q; rig.visible = true; rig.position.copy(p); rig.rotation.set(0, ry, 0); body.position.y = bounce; body.rotation.set(roll, 0, pitch);
      for (const w of wheels) { w.sp.rotation.z = -dist / w.r * 0.35; w.st.rotation.y = w.front ? steer : 0; } dents.forEach((m) => (m.morphTargetInfluences[0] = dent)); rig.updateMatrixWorld(true); },
    sit(c, seat, expr, t, q = {}) { const s = S[seat], sc = q.sc ?? S.sc; c.root.scale.setScalar(sc); const p = body.localToWorld(V(s[0] + (q.dx || 0), s[1] + (q.dy || 0) - 0.45 * sc, s[2] + (q.dz || 0))); c.place(X.cam, p, rig.rotation.y + Math.PI / 2, q.pose || (seat === 'driver' ? 'sitHold' : 'sit'), expr, t, { seat: 0.45, k2cam: 1, still: true, ...q });
      if (q.lean) c.body.rotation.z += q.lean; c.legs.forEach((l) => { l.tube.visible = l.shoe.visible = false; if (l.boot) l.boot.visible = false; }); c.seat = rig; c.legsOff = true; } };
  return rig;
}
