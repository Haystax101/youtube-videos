// Interior sets for the Ricks look (EP023 "borrowed ammo"): an early-1700s Danish royal audience room and a naval
// court-martial room. Painted canvas textures (kit.js paint: L* floor 25, blurred normal maps), chunky bevelled shapes
// with baked ink normals (ink.js), MeshStandard materials that tone.js wraps like everything else. 1 unit = 1 metre,
// floor at y = 0, origin at the centre of the floor. The camera side (+z) has no wall, so wides can pull back.
//
//   import * as INT from '../../prototypes/ricks-look/interiors.js';
//   const P = INT.palace(THREE, { sunDir });   scene.add(P);          // or INT.courtroom(THREE, {...})
//   P.userData.marks.king        Vector3 (world = local while the group sits at the origin; use P.localToWorld(v.clone()))
//   P.userData.cams.wide         { p: Vector3 camera position, l: Vector3 look-at }  (portrait 1080x1920, fov 38-40)
//   P.userData.sunDir            unit vector TOWARD the sun that the window shafts were built for: aim the
//                                DirectionalLight along it (do NOT use the per-shot TONE.sunDir cheat indoors, or the
//                                window patches leave the windows). Shadow camera half size >= 9 m round the room centre.
//   P.userData.light             tone.js-compatible preset (INT.LIGHT.palace / .court): TN.set(P.userData.light);
//                                hemi / sun / fill / lamp levels in .env; head tint in .head (sticky setLight(head)).
//   P.userData.lamps             PointLights (chandelier / lanterns): intensity = light.env.lamps * l.userData.k
//   P.userData.glows             flame + halo meshes (additive, noDepth)
//   P.userData.glowMats          (courtroom) lantern glass / flame materials: set emissiveIntensity = 2.5 * lamps
//   P.userData.shafts            light-shaft meshes (additive, inkClass 'hidden'); .visible = false to drop them
//   P.userData.update(t)         candle flicker (flames scale, lamp level); call each frame (cheap)
//   P.userData.skipTone          objects to pass in TN.wrapScene({ skip }) (glass, shafts, flames)
//   P.userData.props             named parts for staging: palace { throne, canopy, door, chandelier },
//                                courtroom { table, gavel, ruleBook, lectern, sword, bar, flags:[...] }
//
// Options (both): { sunDir: Vector3 toward the sun (default from the window side), ceiling: true, shafts: true,
//                   merge: true (merge static parts per material: ~40 draw calls instead of ~1000) }
// Ink: walls / floor / ceiling are inkClass 'silhouette' (outline only, no crease noise at wall joins); furniture 'world'.
//
// makeKit(THREE, parent) is exported too (box / cyl / lathe / ext / tube helpers that bake ink normals and metre UVs),
// and mergeStatic(root). modern.js uses them.

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as K from './kit.js';
import { bakeInkNormals } from './ink.js';
import * as PR from './props.js';
import { makeFlag } from './flags.js';

const TAU = Math.PI * 2;
let THREE = null; let C = null;
function init(T3) { if (THREE !== T3 || !C) { THREE = T3; C = { tex: {}, mat: {} }; } PR.setInk(true); }
const cache = (k, f) => (C.tex[k] ??= f());

// ---------------------------------------------------------------- lighting presets ---------------------------------
// tone.js format (TN.set(P)). Interiors are mostly in the walls' shadow, so 'shade' is the room's base level and the sun
// patches from the windows carry lit. lit / shade luminance ~3.5:1 (light/REPORT.md target).
export const LIGHT = {
  palace: { tone: { lit: [1.72, 1.5, 1.16], shade: [0.42, 0.34, 0.4], lift: [0.02, 0.012, 0.012], term: 0.16, lambert: 0.25, sideK: 0.86, spec: 0.35 },
    head: [1, 0.94, 0.86], env: { hemi: ['#ffe4c8', '#8a6450', 0.9], sun: ['#ffe2b8', 2.2], fill: 0.2, lamps: 1, envI: 0.22, fog: ['#d8b898', 40, 260] } },
  court: { tone: { lit: [1.42, 1.48, 1.58], shade: [0.34, 0.37, 0.5], lift: [0.008, 0.012, 0.03], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.35 },
    head: [0.94, 0.96, 1.0], env: { hemi: ['#d8e6ff', '#5a5a6a', 0.9], sun: ['#e8f0ff', 2.0], fill: 0.25, lamps: 0.7, envI: 0.22, fog: ['#aab8cc', 40, 260] } },
};

// ---------------------------------------------------------------- kit ----------------------------------------------
const inkModeOf = (g) => { const t = g.type || ''; if (/Box|Extrude/.test(t)) return 'box'; if (/Cylinder|Lathe|Cone/.test(t)) return 'cyl'; return 'none'; };
// box-projected UVs in metres (tile = metres per texture repeat; [su, sv] allowed), offset by the part's position so
// neighbouring parts continue the pattern
function boxUV(g, tile, off) {
  const [su, sv] = Array.isArray(tile) ? tile : [tile, tile], p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + off.x, y = p.getY(i) + off.y, z = p.getZ(i) + off.z, ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v; if (ay >= ax && ay >= az) { u = x; v = z; } else if (ax >= az) { u = z; v = y; } else { u = x; v = y; }
    uv[i * 2] = u / su; uv[i * 2 + 1] = v / sv; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
export function makeKit(T3, root) {
  init(T3);
  const mesh = (geo, mat, x = 0, y = 0, z = 0, o = {}) => {
    const ink = o.ink ?? inkModeOf(geo); if (!geo.attributes.inkN) bakeInkNormals(geo, ink === 'none' ? 'box' : ink);
    if (ink === 'none') geo.attributes.inkN.array.fill(0);
    if (o.uv) boxUV(geo, o.uv, o.uvOff || new THREE.Vector3(x, y, z));
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
    m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; if (o.keep) m.userData.keep = true; if (o.cls) m.userData.inkClass = o.cls; (o.p || root).add(m); return m; };
  const box = (w, h, d, mat, x, y, z, o = {}) => { const r = o.r ?? 0.012; return mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w * 0.45, h * 0.45, d * 0.45)) : new THREE.BoxGeometry(w, h, d), mat, x, y, z, o); };
  const cyl = (r1, r2, h, mat, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(r1, r2, h, o.seg ?? 20, 1, !!o.open), mat, x, y, z, o);
  const sph = (r, mat, x, y, z, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg ?? 16, o.seg2 ?? 12), mat, x, y, z, { ink: 'none', ...o });
  const lathe = (pts, mat, x, y, z, o = {}) => mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), o.seg ?? 24), mat, x, y, z, o);
  const ext = (shape, depth, mat, x, y, z, o = {}) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: (o.bevel ?? 0.01) > 0, bevelThickness: o.bevel ?? 0.01, bevelSize: o.bevel ?? 0.01, bevelSegments: 1, curveSegments: o.curve ?? 10 });
    g.translate(0, 0, -depth / 2); return mesh(g, mat, x, y, z, o); };
  const tube = (pts, r, mat, o = {}) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!o.closed), o.segs ?? 32, r, o.radial ?? 8, !!o.closed), mat, 0, 0, 0, { ink: 'none', ...o });
  const group = (x = 0, y = 0, z = 0, ry = 0, p = root) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const prop = (fn, p, x, y, z, ry = 0, opts = {}) => { const g = PR[fn](THREE, opts); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  return { mesh, box, cyl, sph, lathe, ext, tube, group, prop, root };
}

// merge every static mesh under root (not userData.keep, not under a keep group, opaque or not) into one mesh per
// material + cast + inkClass. Ink normals rotate with the parts.
export function mergeStatic(T3, root) {
  init(T3); root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), groups = new Map(), dead = [];
  const kept = (o) => { for (let q = o; q && q !== root; q = q.parent) if (q.userData.keep) return true; return false; };
  root.traverse((o) => { if (!o.isMesh || kept(o) || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material)) return;
    const key = o.material.uuid + '|' + o.castShadow + '|' + (o.userData.inkClass || ''); if (!groups.has(key)) groups.set(key, { mat: o.material, cast: o.castShadow, cls: o.userData.inkClass, geos: [] });
    const m = inv.clone().multiply(o.matrixWorld); let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'inkN'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.inkN) g.setAttribute('inkN', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    const a = g.attributes.inkN, nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3();
    for (let i = 0; i < a.count; i++) { v.set(a.getX(i), a.getY(i), a.getZ(i)); const L = v.length(); if (L < 1e-6) continue; v.applyMatrix3(nm).normalize().multiplyScalar(L); a.setXYZ(i, v.x, v.y, v.z); }
    g.applyMatrix4(m); g.morphAttributes = {}; groups.get(key).geos.push(g); dead.push(o); });
  dead.forEach(o => o.parent.remove(o));
  for (const { mat, cast, cls, geos } of groups.values()) { const mg = mergeGeometries(geos, false); if (!mg) continue; const me = new THREE.Mesh(mg, mat); me.castShadow = cast; me.receiveShadow = true; if (cls) me.userData.inkClass = cls; me.name = 'merged'; root.add(me); }
  return groups.size;
}

// ---------------------------------------------------------------- textures -----------------------------------------
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const sh = K.shade;
// soft painted surface: broad blotches + faint brush strokes (plaster, painted wood, cloth base)
function brush(x, w, h, r, base, n = 40, amt = 0.07) { K.blotch(x, w, h, r, n, [sh(base, 0.86), sh(base, 1.1)], amt * 0.6, amt, w * 0.05, w * 0.22);
  for (let i = 0; i < n; i++) { x.strokeStyle = rgba(r() < 0.5 ? sh(base, 0.9) : sh(base, 1.08), 0.05 + r() * 0.05); x.lineWidth = 3 + r() * 8; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.quadraticCurveTo(u + 30, v + (r() - 0.5) * 20, u + 40 + r() * 80, v + (r() - 0.5) * 16); x.stroke(); } }
export function plasterTex(T3, base = '#efe2c8', seed = 3) { init(T3); return cache('plaster' + base + seed, () => K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); brush(x, w, h, r, base, 60, 0.08);
  for (let i = 0; i < 300; i++) { const cx = r() * w, cy = r() * h, rr = 4 + r() * 14, g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(${r() < 0.5 ? 150 : 100},0,0,.3)`); g.addColorStop(1, 'rgba(128,0,0,0)'); hx.fillStyle = g; hx.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr); } }, { strength: 1.2 })); }
// damask wallpaper: tone-on-tone ogee medallions with gold hairlines, brick offset (512 px = one tile)
export function damaskTex(T3, { base = '#3f7d5e', gold = '#e2b456', seed = 5 } = {}) { init(T3); return cache('damask' + base + gold, () => K.paint(THREE, 512, 512, (x, hx, w, h) => {
  const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); brush(x, w, h, r, base, 30, 0.06);
  const dk = sh(base, 0.78), lt = sh(base, 1.16);
  const motif = (cx, cy, s) => { for (const [c, k, hcol] of [[dk, 1.0, '#5a0000'], [lt, 0.62, '#a00000']]) { x.fillStyle = c; hx.fillStyle = hcol; for (const cc of [x, hx]) { cc.beginPath();
        cc.moveTo(cx, cy - 120 * s * k); for (const sd of [1, -1]) { cc.bezierCurveTo(cx + sd * 30 * s * k, cy - 90 * s * k, cx + sd * 95 * s * k, cy - 60 * s * k, cx + sd * 70 * s * k, cy);
          cc.bezierCurveTo(cx + sd * 55 * s * k, cy + 55 * s * k, cx + sd * 18 * s * k, cy + 80 * s * k, cx, cy + 120 * s * k); if (sd === 1) cc.moveTo(cx, cy - 120 * s * k); } cc.fill(); } }
    // inner fleur and scroll leaves in gold hairline
    x.strokeStyle = gold; x.lineWidth = 3; x.beginPath(); x.moveTo(cx, cy + 50 * s); x.lineTo(cx, cy - 55 * s); x.stroke();
    for (const sd of [1, -1]) { x.beginPath(); x.moveTo(cx, cy + 10 * s); x.bezierCurveTo(cx + sd * 40 * s, cy - 5 * s, cx + sd * 42 * s, cy - 45 * s, cx + sd * 14 * s, cy - 40 * s); x.stroke();
      x.beginPath(); x.moveTo(cx, cy + 40 * s); x.bezierCurveTo(cx + sd * 30 * s, cy + 40 * s, cx + sd * 40 * s, cy + 70 * s, cx + sd * 18 * s, cy + 78 * s); x.stroke(); }
    x.fillStyle = gold; x.beginPath(); x.arc(cx, cy - 62 * s, 7 * s, 0, TAU); x.fill(); };
  for (const [cx, cy] of [[w / 2, h / 4], [0, h * 0.75], [w, h * 0.75]]) motif(cx, cy, 0.95);
  for (const [cx, cy] of [[0, h / 4 - h / 2], [w / 2, h * 1.25]]) motif(cx, cy, 0.95);
  // tiny gold dots between
  x.fillStyle = gold; for (const [cx, cy] of [[w / 4, h / 2], [w * 0.75, h / 2], [w / 4, 0], [w * 0.75, 0], [w / 4, h], [w * 0.75, h]]) { x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); } }, { strength: 1.4 })); }
// marble checker: two stones, 2x2 slabs per tile, veins, grout joints shade(base,.62)
export function marbleTex(T3, { a = '#efe4d0', b = '#c6564a', seed = 8 } = {}) { init(T3); return cache('marble' + a + b, () => K.paint(THREE, 1024, 1024, (x, hx, w, h) => {
  const r = K.rng(seed), n = 2, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const base = (i + j) % 2 ? b : a; x.fillStyle = K.jitter(base, 0.96 + r() * 0.08, (r() - 0.5) * 6); x.fillRect(i * s, j * s, s, s);
    x.save(); x.beginPath(); x.rect(i * s, j * s, s, s); x.clip(); K.blotch(x, w, h, r, 26, [sh(base, 0.86), sh(base, 1.1)], 0.08, 0.16, 20, 90);
    for (let v = 0; v < 5; v++) { x.strokeStyle = rgba(sh(base, (i + j) % 2 ? 1.25 : 0.72), 0.25 + r() * 0.3); x.lineWidth = 1 + r() * 2.5; x.beginPath(); let px = i * s + r() * s, py = j * s; x.moveTo(px, py);
      for (let k = 0; k < 8; k++) { px += (r() - 0.4) * s * 0.25; py += s / 8; x.lineTo(px, py); } x.stroke(); }
    // bevelled slab edge: lit top-left lip, darker bottom-right
    x.fillStyle = rgba(sh(base, 1.2), 0.4); x.fillRect(i * s, j * s + 6, s, 4); x.fillRect(i * s + 6, j * s, 4, s); x.fillStyle = rgba(sh(base, 0.75), 0.35); x.fillRect(i * s, (j + 1) * s - 10, s, 4); x.restore(); }
  for (let k = 0; k <= n; k++) { x.fillStyle = sh(a, 0.62); x.fillRect(k * s - 5, 0, 10, h); x.fillRect(0, k * s - 5, w, 10); hx.fillStyle = '#303030'; hx.fillRect(k * s - 6, 0, 12, h); hx.fillRect(0, k * s - 6, w, 12); }
  // small inset diamonds (cabochons) at the corners
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { x.fillStyle = '#2f4f7a'; x.beginPath(); x.moveTo(i * s, j * s - 34); x.lineTo(i * s + 34, j * s); x.lineTo(i * s, j * s + 34); x.lineTo(i * s - 34, j * s); x.fill();
    x.strokeStyle = '#e2b456'; x.lineWidth = 4; x.stroke(); } }, { strength: 2 })); }
// velvet: vertical folds (soft light / dark bands), nap blotches
export function velvetTex(T3, base = '#b3242a') { init(T3); return cache('velvet' + base, () => K.paint(THREE, 256, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { const cx = (i + 0.5) * w / 8, g = x.createLinearGradient(cx - w / 16, 0, cx + w / 16, 0); g.addColorStop(0, rgba(sh(base, 0.72), 0.5)); g.addColorStop(0.45, rgba(sh(base, 1.22), 0.45)); g.addColorStop(1, rgba(sh(base, 0.72), 0.5)); x.fillStyle = g; x.fillRect(cx - w / 16, 0, w / 8, h); }
  K.blotch(x, w, h, r, 40, [sh(base, 0.85), sh(base, 1.1)], 0.05, 0.1, 10, 40); }, { strength: 1, normal: false })); }
// carpet runner: field, two borders, medallions (u along the runner: 1 repeat = 2 m; v across its width)
export function carpetTex(T3, { field = '#b8262c', border = '#1f3f7a', gold = '#e8b44c' } = {}) { init(T3); return cache('carpet' + field, () => K.paint(THREE, 1024, 512, (x, hx, w, h) => {
  const r = K.rng(12); x.fillStyle = field; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(field, 0.85), sh(field, 1.1)], 0.06, 0.12, 20, 70);
  x.fillStyle = border; x.fillRect(0, 0, w, 74); x.fillRect(0, h - 74, w, 74); x.fillStyle = gold; x.fillRect(0, 74, w, 12); x.fillRect(0, h - 86, w, 12); x.fillRect(0, 20, w, 6); x.fillRect(0, h - 26, w, 6);
  for (let u = 16; u < w; u += 64) for (const y of [47, h - 47]) { x.fillStyle = gold; x.beginPath(); x.moveTo(u, y - 14); x.lineTo(u + 14, y); x.lineTo(u, y + 14); x.lineTo(u - 14, y); x.fill(); x.fillStyle = field; x.beginPath(); x.arc(u + 32, y, 6, 0, TAU); x.fill(); }
  for (const cx of [w / 4, w * 0.75]) { x.fillStyle = border; x.beginPath(); x.ellipse(cx, h / 2, 150, 110, 0, 0, TAU); x.fill(); x.strokeStyle = gold; x.lineWidth = 8; x.stroke();
    x.fillStyle = gold; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; x.beginPath(); x.ellipse(cx + Math.cos(a) * 62, h / 2 + Math.sin(a) * 46, 22, 10, a, 0, TAU); x.fill(); } x.fillStyle = field; x.beginPath(); x.arc(cx, h / 2, 28, 0, TAU); x.fill(); }
  for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 160 : 96},0,0,.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.2 })); }
// fresco: painted sky with clouds and a gilded oval cartouche edge (mapped once over the ceiling panel)
function frescoTex() { return cache('fresco', () => K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = K.rng(21);
  const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.62); g.addColorStop(0, '#bfe0f6'); g.addColorStop(0.6, '#6fa8e2'); g.addColorStop(1, '#3f74c4'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) { const cx = r() * w, cy = r() * h, s = 40 + r() * 80; for (let k = 0; k < 7; k++) { x.fillStyle = k < 4 ? '#fbf3e4' : '#e9d6ce'; x.beginPath(); x.arc(cx + (r() - 0.5) * s * 1.6, cy + (r() - 0.5) * s * 0.5 + (k < 4 ? 0 : s * 0.25), s * (0.4 + r() * 0.4), 0, TAU); x.fill(); } }
  // a few cherub-ish pink puffs and gold rays from the centre
  x.strokeStyle = 'rgba(255,226,150,.35)'; x.lineWidth = 14; for (let k = 0; k < 16; k++) { const a = k * TAU / 16; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.cos(a) * w, h / 2 + Math.sin(a) * h); x.stroke(); }
  x.fillStyle = '#ffe6a0'; x.beginPath(); x.arc(w / 2, h / 2, 60, 0, TAU); x.fill(); }, { normal: false })); }
// green baize / felt
export function feltTex(T3, base = '#2f7a4a') { init(T3); return cache('felt' + base, () => K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, [sh(base, 0.88), sh(base, 1.12)], 0.06, 0.12, 8, 40);
  for (let i = 0; i < 2500; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? 150 : 110},0,0,.5)`; hx.fillRect(r() * w, r() * h, 1.5, 1.5); } }, { strength: 0.8 })); }
// sea chart on parchment: coasts (Norway / Sweden / Denmark-ish), compass rose, rhumb lines, ships, cartouche
export function chartTex(T3, { title = 'MARE GERMANICUM' } = {}) { init(T3); return cache('chart' + title, () => K.paint(THREE, 1024, 768, (x, hx, w, h) => { const r = K.rng(41);
  x.fillStyle = '#ecd9a8'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, ['rgb(214,186,130)', 'rgb(246,230,190)'], 0.1, 0.22, 30, 160);
  x.fillStyle = 'rgba(120,170,200,.35)'; x.fillRect(0, 0, w, h);
  const land = (pts, col) => { x.fillStyle = col; x.strokeStyle = '#6a4a2a'; x.lineWidth = 4; x.beginPath(); pts.forEach(([u, v], i) => { const px = u * w + (r() - 0.5) * 10, py = v * h + (r() - 0.5) * 10; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); x.stroke(); };
  land([[0.35, 0], [0.45, 0.2], [0.42, 0.34], [0.5, 0.46], [0.58, 0.44], [0.66, 0.36], [0.7, 0.2], [0.78, 0.0]], '#cfe0a0');   // Norway
  land([[0.78, 0], [0.72, 0.24], [0.74, 0.42], [0.82, 0.6], [0.9, 0.72], [1, 0.7], [1, 0]], '#e6cf90');                  // Sweden
  land([[0.55, 0.7], [0.6, 0.6], [0.66, 0.62], [0.68, 0.78], [0.64, 1], [0.5, 1], [0.52, 0.84]], '#f0b8a0');               // Jutland
  land([[0.71, 0.72], [0.77, 0.7], [0.79, 0.8], [0.73, 0.84]], '#f0b8a0');
  const cx = w * 0.24, cy = h * 0.6; x.strokeStyle = 'rgba(90,60,40,.4)'; x.lineWidth = 1.5; for (let k = 0; k < 16; k++) { const a = k * TAU / 16; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); x.stroke(); }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 - TAU / 4, L = k % 2 ? 50 : 95; x.fillStyle = k % 2 ? '#2f4f7a' : '#b8262c'; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a + 0.2) * 22, cy + Math.sin(a + 0.2) * 22); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.lineTo(cx + Math.cos(a - 0.2) * 22, cy + Math.sin(a - 0.2) * 22); x.fill(); }
  x.fillStyle = '#e8b44c'; x.beginPath(); x.arc(cx, cy, 12, 0, TAU); x.fill();
  for (const [u, v] of [[0.2, 0.25], [0.32, 0.82], [0.62, 0.52]]) { const px = u * w, py = v * h; x.fillStyle = '#6a4a2a'; x.beginPath(); x.moveTo(px - 26, py); x.quadraticCurveTo(px, py + 16, px + 26, py); x.fill(); x.fillStyle = '#fff8e8'; x.beginPath(); x.moveTo(px, py - 4); x.lineTo(px, py - 40); x.lineTo(px + 18, py - 8); x.fill(); }
  x.fillStyle = '#f6ead0'; x.strokeStyle = '#6a4a2a'; x.lineWidth = 5; x.beginPath(); x.roundRect(w * 0.06, h * 0.06, w * 0.34, h * 0.14, 20); x.fill(); x.stroke();
  x.fillStyle = '#5a3a22'; x.font = '700 40px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(title, w * 0.23, h * 0.13);
  x.strokeStyle = '#6a4a2a'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12); x.lineWidth = 3; x.strokeRect(20, 20, w - 40, h - 40);
  hx.fillStyle = '#7a7a7a'; for (let i = 0; i < 30; i++) hx.fillRect(r() * w, 0, 2, h); }, { strength: 1.0 })); }
// framed paintings: 'king' (Frederick IV style: big wig, armour, ermine), 'queen', 'admiral', 'battle' (landscape sea fight), 'ship', 'horse'
export function paintingTex(T3, kind = 'king') { init(T3); return cache('painting' + kind, () => { const land = kind === 'battle' || kind === 'ship', W = land ? 768 : 512, H = land ? 512 : 640;
  return K.paint(THREE, W, H, (x, hx, w, h) => { const r = K.rng(kind.length * 17);
    const ink = (f) => { x.lineWidth = 7; x.strokeStyle = '#2a1e1a'; x.lineJoin = 'round'; f(); x.fill(); x.stroke(); };
    if (!land) { const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, kind === 'queen' ? '#5a7a9a' : '#6a4a3a'); bg.addColorStop(1, kind === 'queen' ? '#2f4a6a' : '#3f2a24'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
      // drapery corner + column
      x.fillStyle = '#b8262c'; x.beginPath(); x.moveTo(w, 0); x.lineTo(w * 0.55, 0); x.quadraticCurveTo(w * 0.75, h * 0.3, w, h * 0.42); x.fill();
      x.fillStyle = 'rgba(240,220,180,.25)'; x.fillRect(w * 0.06, h * 0.1, w * 0.12, h * 0.8);
      const coat = { king: '#2f4f9a', queen: '#e8a0b4', admiral: '#1f2f5a', horse: '#2f4f9a' }[kind];
      x.fillStyle = coat; ink(() => { x.beginPath(); x.moveTo(w * 0.18, h); x.quadraticCurveTo(w * 0.22, h * 0.5, w * 0.5, h * 0.5); x.quadraticCurveTo(w * 0.78, h * 0.5, w * 0.82, h); x.closePath(); });
      if (kind !== 'queen') { x.fillStyle = '#e8b44c'; x.fillRect(w * 0.46, h * 0.55, w * 0.08, h * 0.45); x.strokeStyle = '#3a86c8'; x.lineWidth = 22; x.beginPath(); x.moveTo(w * 0.3, h * 0.56); x.lineTo(w * 0.7, h * 0.95); x.stroke(); }
      if (kind === 'king') { x.fillStyle = '#f6f2ea'; ink(() => { x.beginPath(); x.ellipse(w * 0.5, h * 0.98, w * 0.36, h * 0.1, 0, Math.PI, TAU); }); x.fillStyle = '#1a1a1a'; for (let k = 0; k < 9; k++) x.fillRect(w * (0.2 + k * 0.07), h * 0.93 + (k % 2) * 8, 6, 12); }
      // wig puffs
      const wig = kind === 'queen' ? '#5a3a22' : kind === 'admiral' ? '#d8d2c6' : '#7a5530';
      x.fillStyle = wig; for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) ink(() => { x.beginPath(); x.arc(w * 0.5 + sd * w * (0.16 + i * 0.012), h * (0.26 + i * 0.075), w * 0.07, 0, TAU); });
      x.fillStyle = '#fbf7ee'; ink(() => { x.beginPath(); x.ellipse(w * 0.5, h * 0.3, w * 0.17, h * 0.15, 0, 0, TAU); });
      x.fillStyle = wig; ink(() => { x.beginPath(); x.ellipse(w * 0.5, h * 0.17, w * 0.17, h * 0.06, 0, Math.PI, TAU); });
      x.fillStyle = '#1a1414'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(w * 0.5 + sd * w * 0.055, h * 0.3, 7, 10, 0, 0, TAU); x.fill(); x.fillRect(w * 0.5 + sd * w * 0.055 - 16, h * 0.255, 32, 6); }
      x.strokeStyle = '#1a1414'; x.lineWidth = 5; x.beginPath(); x.arc(w * 0.5, h * 0.35, 20, 0.2, Math.PI - 0.2); x.stroke();
      if (kind === 'admiral') { x.fillStyle = '#1e1a22'; ink(() => { x.beginPath(); x.moveTo(w * 0.28, h * 0.17); x.quadraticCurveTo(w * 0.5, h * 0.0, w * 0.72, h * 0.17); x.quadraticCurveTo(w * 0.5, h * 0.11, w * 0.28, h * 0.17); }); }
      if (kind === 'king') { x.fillStyle = '#e8b44c'; ink(() => { x.beginPath(); x.moveTo(w * 0.4, h * 0.13); for (let k = 0; k <= 4; k++) { x.lineTo(w * (0.4 + k * 0.05), h * (k % 2 ? 0.1 : 0.05)); } x.lineTo(w * 0.6, h * 0.13); x.closePath(); }); }
    } else {   // sea piece: sky, sea, ships, smoke
      const sk = x.createLinearGradient(0, 0, 0, h * 0.6); sk.addColorStop(0, '#5f8fd0'); sk.addColorStop(1, '#f2d8b0'); x.fillStyle = sk; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fbf3e4' : '#e9dcd0'; x.beginPath(); x.arc(r() * w, r() * h * 0.35, 30 + r() * 40, 0, TAU); x.fill(); }
      x.fillStyle = '#2f6fb8'; x.fillRect(0, h * 0.6, w, h * 0.4); for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(240,250,255,.6)'; x.lineWidth = 3; x.beginPath(); const u = r() * w, v = h * (0.62 + r() * 0.36); x.moveTo(u, v); x.quadraticCurveTo(u + 10, v - 6, u + 24, v); x.stroke(); }
      const ship = (u, s, flag) => { const px = u * w, py = h * 0.66; x.fillStyle = '#6a3a22'; ink(() => { x.beginPath(); x.moveTo(px - 90 * s, py - 20 * s); x.lineTo(px + 100 * s, py - 24 * s); x.lineTo(px + 70 * s, py + 14 * s); x.lineTo(px - 70 * s, py + 14 * s); x.closePath(); });
        x.fillStyle = '#e8b44c'; x.fillRect(px - 80 * s, py - 12 * s, 160 * s, 6 * s);
        for (const mx of [-40, 10, 55]) { x.fillStyle = '#4a2e1e'; x.fillRect(px + mx * s - 3, py - 170 * s, 6, 150 * s); x.fillStyle = '#f6ecd6'; ink(() => { x.beginPath(); x.rect(px + mx * s - 32 * s, py - 150 * s, 64 * s, 50 * s); }); ink(() => { x.beginPath(); x.rect(px + mx * s - 26 * s, py - 92 * s, 52 * s, 44 * s); }); }
        flag(px - 40 * s, py - 190 * s, s); };
      const dk = (px, py, s) => { x.fillStyle = '#c8102e'; x.fillRect(px, py, 46 * s, 28 * s); x.fillStyle = '#fff'; x.fillRect(px + 14 * s, py, 6 * s, 28 * s); x.fillRect(px, py + 11 * s, 46 * s, 6 * s); };
      const se = (px, py, s) => { x.fillStyle = '#2a6ab8'; x.fillRect(px, py, 46 * s, 28 * s); x.fillStyle = '#f6c83a'; x.fillRect(px + 14 * s, py, 6 * s, 28 * s); x.fillRect(px, py + 11 * s, 46 * s, 6 * s); };
      if (kind === 'battle') { ship(0.28, 1.0, dk); ship(0.74, 0.8, se); for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(240,236,228,${0.5 + r() * 0.4})`; x.beginPath(); x.arc(w * (0.4 + r() * 0.25), h * (0.45 + r() * 0.18), 18 + r() * 30, 0, TAU); x.fill(); }
        x.fillStyle = '#ffb040'; for (const u of [0.4, 0.62]) { x.beginPath(); x.arc(w * u, h * 0.6, 12, 0, TAU); x.fill(); } }
      else ship(0.5, 1.1, dk);
    } }, { normal: false }); }); }
// window view: bright painted outside (palace: formal garden and trees; court: sea and sky)
function viewTex(kind) { return cache('view' + kind, () => K.paint(THREE, 256, 512, (x, hx, w, h) => { const r = K.rng(kind === 'sea' ? 3 : 9);
  const sk = x.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#6fb0f0'); sk.addColorStop(0.65, '#cfe8f8'); sk.addColorStop(1, '#f2f6f0'); x.fillStyle = sk; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const cx = r() * w, cy = h * (0.1 + r() * 0.35); x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 16, 16 + r() * 18, 0, TAU); x.fill(); } }
  if (kind === 'sea') { x.fillStyle = '#5aa6e0'; x.fillRect(0, h * 0.62, w, h); x.fillStyle = '#9ccbe8'; x.fillRect(0, h * 0.6, w, h * 0.025); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(r() * w, h * (0.64 + r() * 0.34), 10 + r() * 14, 2); }
    x.fillStyle = '#7a4a2a'; x.fillRect(w * 0.55, h * 0.58, 40, 8); x.fillStyle = '#fff'; x.fillRect(w * 0.55 + 12, h * 0.5, 14, 26); }
  else { x.fillStyle = '#8ccf5a'; x.fillRect(0, h * 0.7, w, h); for (let i = 0; i < 9; i++) { const cx = r() * w, cy = h * (0.6 + r() * 0.1); x.fillStyle = i % 2 ? '#3f9a4a' : '#5ab04a'; x.beginPath(); x.arc(cx, cy, 24 + r() * 20, 0, TAU); x.fill(); }
    x.fillStyle = '#f0e6d0'; x.fillRect(0, h * 0.8, w, 10); x.fillStyle = '#6ab0e8'; x.beginPath(); x.ellipse(w / 2, h * 0.88, 60, 14, 0, 0, TAU); x.fill(); }
}, { normal: false, floor: 0 })); }
// books on a shelf (spines with gold bands), 512 x 256 = one 1 m shelf row
function booksTex() { return cache('books', () => K.paint(THREE, 512, 256, (x, hx, w, h) => { const r = K.rng(51), cols = ['#8a2a2a', '#2f4f7a', '#3f6a3a', '#7a4a2a', '#a8742a', '#5a2f5a', '#b8402a'];
  x.fillStyle = '#4a3020'; x.fillRect(0, 0, w, h); let u = 0; while (u < w) { const bw = 14 + r() * 26, bh = h * (0.7 + r() * 0.28), c = cols[Math.floor(r() * cols.length)]; x.fillStyle = c; x.fillRect(u, h - bh, bw - 2, bh);
    x.fillStyle = '#e8b44c'; x.fillRect(u + 2, h - bh + 12, bw - 6, 4); x.fillRect(u + 2, h - 22, bw - 6, 4); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(u + 3, h - bh, 3, bh); hx.fillStyle = '#a0a0a0'; hx.fillRect(u, h - bh, bw - 2, bh); u += bw; } }, { strength: 2 })); }
// cloth of state behind the throne: velvet with a gold-embroidered crowned cipher "F4" and border
function clothOfStateTex() { return cache('cos', () => K.paint(THREE, 512, 768, (x, hx, w, h) => { const base = '#2a4a9a', r = K.rng(61); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { const cx = (i + 0.5) * w / 6, g = x.createLinearGradient(cx - w / 12, 0, cx + w / 12, 0); g.addColorStop(0, rgba(sh(base, 0.78), 0.45)); g.addColorStop(0.5, rgba(sh(base, 1.15), 0.35)); g.addColorStop(1, rgba(sh(base, 0.78), 0.45)); x.fillStyle = g; x.fillRect(cx - w / 12, 0, w / 6, h); }
  const gold = '#f0c050'; x.strokeStyle = gold; x.lineWidth = 14; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 4; x.strokeRect(46, 46, w - 92, h - 92);
  // crown
  const cx = w / 2, cy = h * 0.3; x.fillStyle = gold; x.strokeStyle = '#7a4a10'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - 90, cy + 40); x.lineTo(cx - 100, cy - 30); x.lineTo(cx - 50, cy + 5); x.lineTo(cx, cy - 55); x.lineTo(cx + 50, cy + 5); x.lineTo(cx + 100, cy - 30); x.lineTo(cx + 90, cy + 40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#2f6ac8'; for (const u of [-50, 0, 50]) { x.beginPath(); x.arc(cx + u, cy + 26, 9, 0, TAU); x.fill(); } x.fillStyle = gold; x.beginPath(); x.arc(cx, cy - 64, 12, 0, TAU); x.fill();
  x.font = '900 190px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#7a4a10'; x.strokeText('F4', cx, h * 0.58); x.fillStyle = gold; x.fillText('F4', cx, h * 0.58);
  for (let i = 0; i < 40; i++) { x.fillStyle = gold; const a = r() * TAU; x.beginPath(); x.arc(cx + Math.cos(a) * (170 + r() * 40), h * 0.48 + Math.sin(a) * (230 + r() * 40), 4, 0, TAU); x.fill(); } }, { normal: false })); }
// scalloped gold-fringed valance (alpha cut-out)
function valanceTex() { return cache('valance', () => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#b3242a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); for (let i = 4; i >= 0; i--) { x.lineTo(i * 128 + 64, 96); x.quadraticCurveTo(i * 128 + 64 - 32, 70, i * 128, 64); } x.closePath(); x.fill();
  x.strokeStyle = '#f0c050'; x.lineWidth = 10; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(i * 128, 60); x.quadraticCurveTo(i * 128 + 32, 66, i * 128 + 64, 92); x.quadraticCurveTo(i * 128 + 96, 66, i * 128 + 128, 60); } x.stroke();
  x.fillStyle = '#f0c050'; x.fillRect(0, 8, 512, 10); for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(i * 128 + 64, 108, 10, 18, 0, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; }); }
function goldTex() { return cache('gold', () => K.paint(THREE, 256, 256, (x, hx, w, h) => { const r = K.rng(71), b = '#e4b24a'; x.fillStyle = b; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(b, 0.8), sh(b, 1.15)], 0.08, 0.18, 6, 30); }, { strength: 1 })); }
function haloTex() { return cache('halo', () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,170,1)'); g.addColorStop(0.25, 'rgba(255,192,112,.55)'); g.addColorStop(1, 'rgba(255,170,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }); }

// ---------------------------------------------------------------- materials ----------------------------------------
const NS = () => new THREE.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
function mats() { if (C.mat.ok) return C.mat; const S = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o }), T = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS(), ...o });
  const oak = K.planks(THREE, { base: '#b47a46', n: 4, seed: 33, butt: false, nails: false, w: 512, h: 512 }), dkoak = K.planks(THREE, { base: '#8a5a32', n: 4, seed: 34, butt: false, nails: false, w: 512, h: 512 });
  const floor = K.planks(THREE, { base: '#c8945e', n: 8, seed: 35, joists: 2 });
  Object.assign(C.mat, { ok: true,
    gold: T(goldTex(), { color: '#ffffff', roughness: 0.38, metalness: 0.18 }), cream: T(plasterTex(THREE, '#f2e6cc', 4), { roughness: 0.7 }), creamP: S({ color: '#f4ead4', roughness: 0.6 }),
    damask: T(damaskTex(THREE, {})), marble: T(marbleTex(THREE, {}), { roughness: 0.4 }), velvet: T(velvetTex(THREE), { roughness: 0.9 }), carpet: T(carpetTex(THREE, {}), { roughness: 0.95 }),
    ceiling: T(plasterTex(THREE, '#f6ecd8', 6), { roughness: 0.9 }), fresco: S({ map: frescoTex().map, roughness: 0.9, emissive: '#ffffff', emissiveMap: frescoTex().map, emissiveIntensity: 0.12 }),
    blueP: T(plasterTex(THREE, '#5a86b8', 7)), oak: T(oak, { roughness: 0.6 }), dkoak: T(dkoak, { roughness: 0.6 }), floor: T(floor, { roughness: 0.72 }),
    courtWall: T(plasterTex(THREE, '#b8cce0', 9)), felt: T(feltTex(THREE), { roughness: 1 }), iron: S({ color: '#4b5468', roughness: 0.45, metalness: 0.5 }),
    stone: T(plasterTex(THREE, '#ddd6ca', 11), { roughness: 0.7 }), wax: S({ color: '#f6eed8', roughness: 0.55, emissive: '#ffd08a', emissiveIntensity: 0.08 }),
    leaf: S({ color: '#4f9a3a', roughness: 0.9 }), leaf2: S({ color: '#7cc046', roughness: 0.9 }), orange: S({ color: '#f08a1c', roughness: 0.6 }),
    flame: new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false }), books: T(booksTex(), { roughness: 0.8 }), chart: S({ map: chartTex(THREE, {}).map, normalMap: chartTex(THREE, {}).normalMap, normalScale: NS(), roughness: 0.9 }),
    halo: new THREE.SpriteMaterial({ map: haloTex(), color: '#ffc070', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
    cos: S({ map: clothOfStateTex().map, roughness: 0.9 }), valance: S({ map: valanceTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }),
    navy: S({ color: '#2f4f8a', roughness: 0.7 }), red: S({ color: '#b8262c', roughness: 0.6 }), white: S({ color: '#f2efe8', roughness: 0.6 }), black: S({ color: '#2a2426', roughness: 0.5 }),
    paper: S({ color: '#f6efdc', roughness: 0.9, side: THREE.DoubleSide }), rug: T(carpetTex(THREE, { field: '#2f4f8a', border: '#b8262c', gold: '#e8b44c' }), { roughness: 0.95 }),
  });
  return C.mat; }
const glassFor = (kind) => cache('glass' + kind, () => new THREE.MeshBasicMaterial({ map: viewTex(kind).map, toneMapped: true, fog: false }));
const paintMat = (kind) => cache('pm' + kind, () => new THREE.MeshStandardMaterial({ map: paintingTex(THREE, kind).map, roughness: 0.75 }));

// ---------------------------------------------------------------- shared pieces ------------------------------------
// a wall running along local x (centred), interior face at z = 0 facing +z, thickness t behind it; holes [{ c, w, y0, y1 }]
function wall(k, p, len, H, holes, mat, t = 0.3) {
  const hs = [...holes].sort((a, b) => a.c - b.c); let x0 = -len / 2; const seg = (a, b, y0, y1) => { if (b - a > 0.01 && y1 - y0 > 0.01) k.box(b - a, y1 - y0, t, mat, (a + b) / 2, (y0 + y1) / 2, -t / 2, { p, r: 0, uv: 0.7, cls: 'silhouette', uvOff: new THREE.Vector3((a + b) / 2, (y0 + y1) / 2, 0) }); };
  for (const h of hs) { seg(x0, h.c - h.w / 2, 0, H); seg(h.c - h.w / 2, h.c + h.w / 2, 0, h.y0); seg(h.c - h.w / 2, h.c + h.w / 2, h.y1, H); x0 = h.c + h.w / 2; }
  seg(x0, len / 2, 0, H);
}
// moulded frame (extruded ring with a hole), w x h outer, bar width b, depth d; returns the mesh. Ink gets a crisp bevel.
function frame(k, p, w, h, b, d, mat, x, y, z, o = {}) { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath();
  const hole = new THREE.Path(); const iw = w / 2 - b, ih = h / 2 - b; hole.moveTo(-iw, -ih); hole.lineTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.closePath(); s.holes.push(hole);
  return k.ext(s, d, mat, x, y, z, { p, bevel: Math.min(0.02, b * 0.3), ...o }); }
// framed painting hung on a wall group (local z out of the wall)
function painting(k, p, kind, x, y, w, h, M) { const g = k.group(x, y, 0.03, 0, p); frame(k, g, w, h, 0.11, 0.08, M.gold, 0, 0, 0.04);
  frame(k, g, w - 0.18, h - 0.18, 0.03, 0.04, M.gold, 0, 0, 0.07, { bevel: 0.008 }); k.mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.2), paintMat(kind), 0, 0, 0.03, { p: g, cast: false });
  // cartouche crest on top
  const cs = new THREE.Shape(); cs.moveTo(-0.18, 0); cs.quadraticCurveTo(-0.2, 0.14, 0, 0.2); cs.quadraticCurveTo(0.2, 0.14, 0.18, 0); cs.closePath(); k.ext(cs, 0.05, M.gold, 0, h / 2 - 0.02, 0.05, { p: g, bevel: 0.01 }); return g; }
// a candle with a flame and a halo sprite; registers flames in `out`
function candle(k, p, x, y, z, M, out, h = 0.22, r = 0.025) { k.cyl(r, r * 1.05, h, M.wax, x, y + h / 2, z, { p, seg: 10 });
  const f = k.mesh(new THREE.ConeGeometry(r * 0.75, r * 3.2, 8), M.flame, x, y + h + r * 1.5, z, { p, cast: false, keep: true }); f.userData.noDepth = true; f.userData.inkClass = 'hidden';
  const s = new THREE.Sprite(M.halo); s.position.set(x, y + h + r * 1.5, z); s.scale.setScalar(r * 14); s.userData.noDepth = true; s.userData.inkClass = 'hidden'; s.userData.keep = true; p.add(s); out.push(f, s); return f; }
// candelabra / chandelier: brass rings, S arms, candles; light = PointLight at the centre (optional)
function chandelier(k, p, x, y, z, M, out, { arms = 8, r = 0.85, tiers = 2, light = true } = {}) { const g = k.group(x, y, z, 0, p);
  k.cyl(0.03, 0.03, 1.6, M.iron, 0, 0.8, 0, { p: g, seg: 8 }); k.lathe([[0, -0.5], [0.12, -0.45], [0.16, -0.3], [0.09, -0.1], [0.14, 0.05], [0.06, 0.2], [0.03, 0.3], [0, 0.3]], M.gold, 0, -0.1, 0, { p: g });
  for (let t = 0; t < tiers; t++) { const R = r * (1 - t * 0.38), yy = -0.38 + t * 0.42, n = arms - t * 3;
    k.mesh(new THREE.TorusGeometry(R * 0.55, 0.025, 8, 40).rotateX(Math.PI / 2), M.gold, 0, yy, 0, { p: g, ink: 'none' });
    for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.3, cx = Math.cos(a), cz = Math.sin(a);
      k.tube([[cx * 0.1, yy + 0.05, cz * 0.1], [cx * R * 0.4, yy - 0.12, cz * R * 0.4], [cx * R * 0.85, yy - 0.05, cz * R * 0.85], [cx * R, yy + 0.08, cz * R]], 0.018, M.gold, { p: g, segs: 16, radial: 6 });
      k.cyl(0.055, 0.03, 0.04, M.gold, cx * R, yy + 0.1, cz * R, { p: g, seg: 10 }); candle(k, g, cx * R, yy + 0.12, cz * R, M, out, 0.16, 0.022);
      k.sph(0.025, M.gold, cx * R * 0.6, yy - 0.16, cz * R * 0.6, { p: g, seg: 8, seg2: 6 }); } }
  // crystal drops
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.mesh(new THREE.OctahedronGeometry(0.035), M.creamP, Math.cos(a) * r * 0.5, -0.5, Math.sin(a) * r * 0.5, { p: g, ink: 'none', s: [1, 1.8, 1] }); }
  if (light) { const L = new THREE.PointLight('#ffc888', 6, 9, 1.6); L.position.set(0, -0.2, 0); L.userData.k = 6; g.add(L); out.lamps.push(L); }
  return g; }
// sconce on a wall group: back plate, arm, 2 candles
function sconce(k, p, x, y, M, out) { const g = k.group(x, y, 0, 0, p); const s = new THREE.Shape(); s.moveTo(0, 0.25); s.quadraticCurveTo(0.14, 0.18, 0.1, -0.05); s.quadraticCurveTo(0.06, -0.22, 0, -0.26); s.quadraticCurveTo(-0.06, -0.22, -0.1, -0.05); s.quadraticCurveTo(-0.14, 0.18, 0, 0.25);
  k.ext(s, 0.03, M.gold, 0, 0, 0.02, { p: g, bevel: 0.008 }); for (const sd of [-1, 1]) { k.tube([[0, -0.1, 0.03], [sd * 0.08, -0.14, 0.12], [sd * 0.17, -0.06, 0.2]], 0.014, M.gold, { p: g, segs: 10, radial: 6 }); k.cyl(0.045, 0.025, 0.03, M.gold, sd * 0.17, -0.04, 0.2, { p: g, seg: 10 }); candle(k, g, sd * 0.17, -0.025, 0.2, M, out, 0.18, 0.02); }
  return g; }
// tall window with frame, muntins, sill, painted view; local in a wall group (opening centred at x, from y0 to y1)
function windowBay(k, p, x, y0, y1, w, M, frameMat, view, { curtains = null, pelmet = null } = {}) { const g = k.group(x, 0, 0, 0, p), h = y1 - y0, yc = (y0 + y1) / 2;
  k.mesh(new THREE.PlaneGeometry(w, h), glassFor(view), 0, yc, -0.26, { p: g, cast: false, keep: true, ink: 'none' }).userData.glass = true;
  frame(k, g, w + 0.24, h + 0.24, 0.16, 0.12, frameMat, 0, yc, 0.02);
  const nx = 2, ny = Math.round(h / 0.55); for (let i = 1; i <= nx; i++) k.box(0.045, h, 0.06, frameMat, -w / 2 + i * w / (nx + 1), yc, -0.2, { p: g, r: 0.008 });
  for (let j = 1; j < ny; j++) k.box(w, 0.045, 0.06, frameMat, 0, y0 + j * h / ny, -0.2, { p: g, r: 0.008 });
  k.box(w, 0.07, 0.07, frameMat, 0, y0 + h * 0.62, -0.18, { p: g, r: 0.01 });
  // deep reveal (jambs, head) and a projecting sill
  for (const sd of [-1, 1]) k.box(0.04, h, 0.3, frameMat, sd * (w / 2 - 0.02), yc, -0.15, { p: g, r: 0.005 });
  k.box(w, 0.04, 0.3, frameMat, 0, y1 - 0.02, -0.15, { p: g, r: 0.005 }); k.box(w + 0.4, 0.08, 0.42, frameMat, 0, y0 - 0.04, 0.05, { p: g, r: 0.02 });
  if (curtains) { for (const sd of [-1, 1]) { const cw = 0.75, ch = y1 + 0.35; const geo = new THREE.PlaneGeometry(cw, ch, 16, 12), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) { const u = P.getX(i) / cw + 0.5, v = P.getY(i) / ch + 0.5, gather = 1 - 0.55 * Math.exp(-Math.pow((v - 0.38) / 0.12, 2)); P.setX(i, (u - 0.5) * cw * gather + (1 - gather) * -sd * cw * 0.25); P.setZ(i, Math.sin(u * TAU * 3) * 0.06 + 0.12); }
      geo.computeVertexNormals(); geo.translate(0, ch / 2, 0); k.mesh(geo, curtains, sd * (w / 2 + 0.3), 0, 0, { p: g, ink: 'none', cls: 'silhouette' });
      k.mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 16), M.gold, sd * (w / 2 + 0.32), (y1 + 0.35) * 0.38, 0.2, { p: g, ink: 'none' }); }
    k.box(w + 1.9, 0.12, 0.2, M.gold, 0, y1 + 0.4, 0.12, { p: g, r: 0.02 }); for (const sd of [-1, 1]) k.sph(0.08, M.gold, sd * (w / 2 + 0.98), y1 + 0.4, 0.14, { p: g }); }
  if (pelmet) k.mesh(new THREE.PlaneGeometry(w + 1.6, 0.42), pelmet, 0, y1 + 0.18, 0.22, { p: g, cast: false, ink: 'none', cls: 'silhouette' });
  return g; }
// additive light shafts from window openings (world corner points) along -sunDir
function shafts(p, rects, sunDir, len, color, out, strength = 0.1) {
  const d = sunDir.clone().normalize().negate(), col = new THREE.Color(color), pos = [], cl = [];
  for (const q of rects) { const far = q.map(v => v.clone().addScaledVector(d, len));
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], a2 = far[i], b2 = far[(i + 1) % 4];
      for (const [v, k] of [[a, 1], [b, 1], [b2, 0], [a, 1], [b2, 0], [a2, 0]]) { pos.push(v.x, v.y, v.z); cl.push(col.r * k * strength, col.g * k * strength, col.b * k * strength); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.userData.noDepth = true; m.userData.inkClass = 'hidden'; m.userData.keep = true; m.castShadow = m.receiveShadow = false; m.renderOrder = 5; p.add(m); out.push(m); return m; }
// dado / wainscot along a wall group: backing, raised panels, top rail, skirting. len along x, centred at cx.
function dado(k, p, cx, len, H, panelMat, trimMat, n = null) { n = n ?? Math.max(1, Math.round(len / 1.1));
  k.box(len, H, 0.05, panelMat, cx, H / 2, 0.025, { p, r: 0.005, uv: 0.6, cls: 'silhouette' });
  const pw = len / n; for (let i = 0; i < n; i++) { const x = cx - len / 2 + (i + 0.5) * pw; k.box(pw - 0.22, H - 0.5, 0.04, panelMat, x, H / 2 + 0.03, 0.06, { p, r: 0.015, uv: 0.6 }); frame(k, p, pw - 0.16, H - 0.44, 0.04, 0.03, trimMat, x, H / 2 + 0.03, 0.07, { bevel: 0.006 }); }
  k.box(len + 0.02, 0.08, 0.1, trimMat, cx, H, 0.05, { p, r: 0.02 }); k.box(len + 0.02, 0.18, 0.08, panelMat, cx, 0.09, 0.06, { p, r: 0.01, uv: 0.6 }); k.box(len + 0.02, 0.03, 0.1, trimMat, cx, 0.19, 0.06, { p, r: 0.008 }); }
function pilaster(k, p, x, H, mat, trim) { k.box(0.5, H - 0.6, 0.1, mat, x, H / 2, 0.05, { p, r: 0.01, uv: 0.6 }); for (const dx of [-0.12, 0, 0.12]) k.box(0.05, H - 1.4, 0.03, trim, x + dx, H / 2, 0.11, { p, r: 0.008 });
  k.box(0.62, 0.35, 0.16, trim, x, 0.18, 0.08, { p, r: 0.02 }); k.box(0.66, 0.22, 0.2, trim, x, H - 0.4, 0.1, { p, r: 0.02 }); for (const sd of [-1, 1]) k.sph(0.08, trim, x + sd * 0.26, H - 0.48, 0.18, { p, seg: 10, seg2: 8 }); }
function cornice(k, p, len, H, mat, trim) { k.box(len, 0.36, 0.14, mat, 0, H - 0.18, 0.07, { p, r: 0.01 }); k.box(len, 0.12, 0.26, trim, 0, H - 0.4, 0.13, { p, r: 0.03 }); k.box(len, 0.08, 0.34, mat, 0, H - 0.04, 0.17, { p, r: 0.02 });
  for (let x = -len / 2 + 0.2; x < len / 2; x += 0.4) k.box(0.1, 0.1, 0.12, trim, x, H - 0.28, 0.2, { p, r: 0.01 }); }
// side chair with velvet seat and gilt frame (faces +z), seat height .48
function sideChair(k, p, x, z, ry, M, seatMat, frameMat, tall = 1.15) { const g = k.group(x, 0, z, ry, p);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.028, 0.02, 0.46, frameMat, sx * 0.22, 0.23, sz * 0.2, { p: g, seg: 8 });
  k.box(0.56, 0.08, 0.5, frameMat, 0, 0.48, 0, { p: g, r: 0.02 }); k.box(0.5, 0.08, 0.44, seatMat, 0, 0.55, 0.01, { p: g, r: 0.035 });
  for (const sx of [-1, 1]) k.box(0.05, tall - 0.5, 0.05, frameMat, sx * 0.23, 0.5 + (tall - 0.5) / 2, -0.22, { p: g, r: 0.01 });
  k.box(0.52, 0.09, 0.06, frameMat, 0, tall, -0.22, { p: g, r: 0.02 }); k.box(0.38, tall - 0.75, 0.05, seatMat, 0, 0.6 + (tall - 0.75) / 2, -0.21, { p: g, r: 0.02 }); return g; }
// orange tree in a painted tub
function orangeTree(k, p, x, z, M) { const g = k.group(x, 0, z, 0, p); k.box(0.6, 0.55, 0.6, M.navy, 0, 0.275, 0, { p: g, r: 0.03 }); for (const y of [0.08, 0.47]) k.box(0.64, 0.05, 0.64, M.gold, 0, y, 0, { p: g, r: 0.01 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.sph(0.05, M.gold, sx * 0.3, 0.58, sz * 0.3, { p: g, seg: 8, seg2: 6 });
  k.cyl(0.04, 0.05, 1.0, M.dkoak, 0, 1.0, 0, { p: g, seg: 8 }); const r = K.rng(Math.round(x * 13 + z * 7));
  for (let i = 0; i < 14; i++) { const a = r() * TAU, e = r() * 1.2 - 0.3, R = 0.42; k.mesh(new THREE.IcosahedronGeometry(0.2 + r() * 0.1, 0), i % 3 ? M.leaf : M.leaf2, Math.cos(a) * Math.cos(e) * R, 1.75 + Math.sin(e) * R * 0.9, Math.sin(a) * Math.cos(e) * R, { p: g, ink: 'none', cls: 'silhouette' }); }
  for (let i = 0; i < 9; i++) { const a = r() * TAU, e = r() * 1.0 - 0.3; k.sph(0.055, M.orange, Math.cos(a) * 0.55, 1.75 + Math.sin(e) * 0.45, Math.sin(a) * 0.55, { p: g, seg: 10, seg2: 8 }); } return g; }
function bust(k, p, x, z, ry, M) { const g = k.group(x, 0, z, ry, p); k.box(0.5, 1.1, 0.5, M.stone, 0, 0.55, 0, { p: g, r: 0.02 }); k.box(0.62, 0.1, 0.62, M.gold, 0, 1.12, 0, { p: g, r: 0.02 }); k.box(0.6, 0.12, 0.6, M.stone, 0, 0.06, 0, { p: g, r: 0.02 });
  k.lathe([[0, 0], [0.18, 0], [0.12, 0.08], [0.24, 0.22], [0.26, 0.32], [0, 0.34]], M.white, 0, 1.17, 0, { p: g }); k.sph(0.17, M.white, 0, 1.68, 0, { p: g, s: [1, 1.15, 1] });
  for (const sd of [-1, 1]) k.sph(0.1, M.white, sd * 0.14, 1.62, -0.03, { p: g, seg: 10, seg2: 8 }); return g; }
const flickerUpd = (glows, lamps) => (t) => { for (let i = 0; i < glows.length; i++) { const o = glows[i]; if (!o.isObject3D) continue; const f = 1 + 0.08 * Math.sin(t * 13 + i * 1.7) + 0.05 * Math.sin(t * 29 + i * 3.1); if (o.isSprite) { o.userData.s0 ??= o.scale.x; o.scale.setScalar(o.userData.s0 * f); } else { o.userData.sy ??= o.scale.y; o.scale.y = o.userData.sy * f; } }
  for (const L of lamps) { L.userData.i0 ??= L.intensity; L.intensity = L.userData.i0 * (1 + 0.04 * Math.sin(t * 11 + L.id)); } };

// ================================================================ PALACE ==============================================
// 13 m wide (x), 11 m deep (z), 6.2 m high. Throne on a 3-step dais against the back wall (z = -5.5); three tall windows
// on the left wall (x = -6.5) with the sun coming through them; double door and portraits on the right wall (x = +6.5);
// red carpet runner from the camera side to the dais.
// marks: king (standing in front of the throne), kingSeat (on the seat, y = seat top), wessel (kneel / stand on the
//   carpet facing the throne), wessel2 (closer, at the foot of the dais for the promotion), guardL / guardR (dais
//   corners), courtiers [5] (flanking the carpet), door (inside the door)
// cams: wide (from the open side, sees the dais, windows and ceiling), throne (MS on the king), wessel (OTS from
//   behind the throne side), window (light shafts across the carpet)
export function palace(T3, o = {}) {
  init(T3); const M = mats(), root = new THREE.Group(); root.name = 'palace'; const k = makeKit(THREE, root), W = 13, D = 11, H = 6.2;
  const sunDir = (o.sunDir || new THREE.Vector3(-0.62, 0.5, 0.18)).clone().normalize(); const glows = []; glows.lamps = []; const shaftList = [], skip = [];
  // floor, carpet
  k.box(W, 0.1, D + 8, M.marble, 0, -0.05, 4, { r: 0, uv: 1.6, cls: 'silhouette' });
  const daisZ = -D / 2 + 1.7, carpetFrom = daisZ + 1.55, carpetTo = D / 2 + 1;
  { const L = carpetTo - carpetFrom, g = new THREE.PlaneGeometry(2.2, L).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * L / 2, uv.getX(i)); k.mesh(g, M.carpet, 0, 0.012, (carpetFrom + carpetTo) / 2, { cast: false, ink: 'none' }); }
  // dais: three steps, carpet treads, gold nosing
  { const steps = [[4.6, 3.2], [3.8, 2.6], [3.0, 2.0]]; steps.forEach(([w, d], i) => { const y = 0.18 * (i + 1), z = -D / 2 + d / 2; k.box(w, 0.18, d, M.stone, 0, y - 0.09, z, { r: 0.01, uv: 0.8 });
      k.box(w - 0.3, 0.02, d - 0.15, M.velvet, 0, y + 0.005, z + 0.075, { r: 0.005 }); k.box(w, 0.035, 0.05, M.gold, 0, y - 0.01, z + d / 2, { r: 0.01 }); }); }
  const topY = 0.54, thZ = -D / 2 + 0.75;
  // throne
  const throne = k.group(0, topY, thZ, 0); throne.name = 'throne';
  { const g = throne; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { k.lathe([[0.0, 0], [0.06, 0], [0.04, 0.08], [0.055, 0.2], [0.035, 0.36], [0.05, 0.44], [0, 0.44]], M.gold, sx * 0.42, 0, sz * 0.3, { p: g, seg: 12 }); }
    k.box(1.0, 0.12, 0.78, M.gold, 0, 0.47, 0, { p: g, r: 0.03 }); k.box(0.9, 0.12, 0.7, M.velvet, 0, 0.57, 0.02, { p: g, r: 0.05 });
    const bs = new THREE.Shape(); bs.moveTo(-0.55, 0); bs.lineTo(0.55, 0); bs.lineTo(0.55, 1.3); bs.quadraticCurveTo(0.5, 1.62, 0.2, 1.66); bs.quadraticCurveTo(0.08, 1.9, 0, 1.94); bs.quadraticCurveTo(-0.08, 1.9, -0.2, 1.66); bs.quadraticCurveTo(-0.5, 1.62, -0.55, 1.3); bs.closePath();
    k.ext(bs, 0.12, M.gold, 0, 0.5, -0.36, { p: g, bevel: 0.025 }); const ins = new THREE.Shape(); ins.moveTo(-0.42, 0); ins.lineTo(0.42, 0); ins.lineTo(0.42, 1.2); ins.quadraticCurveTo(0.3, 1.45, 0, 1.5); ins.quadraticCurveTo(-0.3, 1.45, -0.42, 1.2); ins.closePath();
    k.ext(ins, 0.06, M.velvet, 0, 0.62, -0.28, { p: g, bevel: 0.03 });
    for (const sx of [-1, 1]) { k.box(0.1, 0.3, 0.7, M.gold, sx * 0.5, 0.75, 0.0, { p: g, r: 0.03 }); k.box(0.16, 0.08, 0.78, M.velvet, sx * 0.5, 0.92, 0.0, { p: g, r: 0.03 }); k.sph(0.09, M.gold, sx * 0.5, 0.92, 0.42, { p: g });
      k.sph(0.1, M.gold, sx * 0.56, 1.85, -0.34, { p: g }); }
    // crown finial
    k.cyl(0.14, 0.12, 0.12, M.gold, 0, 2.5, -0.3, { p: g, seg: 14 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.mesh(new THREE.ConeGeometry(0.03, 0.12, 6), M.gold, Math.cos(a) * 0.13, 2.62, -0.3 + Math.sin(a) * 0.13, { p: g }); } k.sph(0.05, M.red, 0, 2.62, -0.3, { p: g, seg: 10 }); }
  // cloth of state + tester canopy + side drapes
  const canopy = k.group(0, 0, -D / 2 + 0.06, 0); canopy.name = 'canopy';
  { const g = canopy; k.mesh(new THREE.PlaneGeometry(3.2, 4.6), M.cos, 0, topY + 2.3 + 0.1, 0.01, { p: g, cast: false, ink: 'none', cls: 'silhouette' });
    const ty = topY + 4.7; k.box(3.8, 0.34, 1.9, M.velvet, 0, ty, 0.95, { p: g, r: 0.03 }); k.box(3.96, 0.12, 2.0, M.gold, 0, ty + 0.2, 1.0, { p: g, r: 0.03 });
    for (const [w, x, z, ry] of [[3.8, 0, 1.91, 0], [1.9, -1.91, 0.95, -Math.PI / 2], [1.9, 1.91, 0.95, Math.PI / 2]]) { const v = k.mesh(new THREE.PlaneGeometry(w, 0.5), M.valance, x, ty - 0.38, z, { p: g, rot: [0, ry, 0], ink: 'none' }); v.material.map.repeat.set(w / 1.2, 1); }
    for (const sd of [-1, 1]) { const cw = 0.8, ch = ty - 0.2, geo = new THREE.PlaneGeometry(cw, ch, 14, 14), P = geo.attributes.position;
      for (let i = 0; i < P.count; i++) { const u = P.getX(i) / cw + 0.5, v = P.getY(i) / ch + 0.5, gath = 1 - 0.6 * Math.exp(-Math.pow((v - 0.35) / 0.1, 2)); P.setX(i, (u - 0.5) * cw * gath); P.setZ(i, Math.sin(u * TAU * 2.5) * 0.07); }
      geo.computeVertexNormals(); geo.translate(0, ch / 2, 0); k.mesh(geo, M.velvet, sd * 1.75, 0, 1.75, { p: g, ink: 'none', cls: 'silhouette', rot: [0, sd * 0.5, 0] });
      k.mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 14), M.gold, sd * 1.72, ch * 0.35, 1.86, { p: g, ink: 'none' }); }
    // crown on top of the tester
    k.cyl(0.32, 0.28, 0.28, M.gold, 0, ty + 0.4, 1.1, { p: g, seg: 16 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.sph(0.06, M.gold, Math.cos(a) * 0.3, ty + 0.62, 1.1 + Math.sin(a) * 0.3, { p: g, seg: 8, seg2: 6 }); } k.sph(0.12, M.red, 0, ty + 0.62, 1.1, { p: g }); }
  // back wall (z = -D/2)
  { const g = k.group(0, 0, -D / 2, 0); wall(k, g, W, H, [], M.damask); dado(k, g, 0, W, 1.05, M.cream, M.gold, 12); cornice(k, g, W, H, M.cream, M.gold);
    for (const x of [-4.6, -2.6, 2.6, 4.6]) pilaster(k, g, x, H, M.cream, M.gold);
    for (const sd of [-1, 1]) { painting(k, g, sd < 0 ? 'king' : 'queen', sd * 3.6, 3.3, 1.3, 1.75, M); sconce(k, g, sd * 5.55, 2.45, M, glows); sconce(k, g, sd * 3.6, 1.95, M, glows); } }
  // left wall (x = -W/2): three windows, sun comes in here
  const winZ = [-2.8, 0.4, 3.6], wy0 = 0.85, wy1 = 4.4, ww = 1.6;
  { const g = k.group(-W / 2, 0, 0, Math.PI / 2); const holes = winZ.map(z => ({ c: -z, w: ww, y0: wy0, y1: wy1 })); wall(k, g, D, H, holes, M.damask); cornice(k, g, D, H, M.cream, M.gold);
    // dado broken by the windows (pieces between)
    const xs = [-D / 2, ...winZ.map(z => -z).sort((a, b) => a - b).flatMap(c => [c - ww / 2 - 0.12, c + ww / 2 + 0.12]), D / 2]; for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.3) dado(k, g, (a + b) / 2, b - a, 1.05, M.cream, M.gold, Math.max(1, Math.round((b - a) / 1.1))); }
    for (const z of winZ) windowBay(k, g, -z, wy0, wy1, ww, M, M.creamP, 'garden', { curtains: M.velvet });
    for (const z of [-1.2, 2.0]) sconce(k, g, -z, 2.4, M, glows); pilaster(k, g, D / 2 - 0.5, H, M.cream, M.gold); pilaster(k, g, -D / 2 + 0.5, H, M.cream, M.gold);
    if (o.shafts !== false) { root.updateMatrixWorld(true); const rects = winZ.map(z => [[-W / 2, wy0, z - ww / 2], [-W / 2, wy0, z + ww / 2], [-W / 2, wy1, z + ww / 2], [-W / 2, wy1, z - ww / 2]].map(a => new THREE.Vector3(...a)));
      shafts(root, rects, sunDir, 9, '#ffe2a8', shaftList, 0.075); } }
  // right wall (x = +W/2): double door, portraits, console tables
  const door = k.group(W / 2, 0, 0.6, -Math.PI / 2); door.name = 'door';
  { const g = k.group(W / 2, 0, 0, -Math.PI / 2); const dc = 0.6, dw = 2.0, dh = 3.4; wall(k, g, D, H, [{ c: dc, w: dw, y0: 0, y1: dh }], M.damask); cornice(k, g, D, H, M.cream, M.gold);
    const xs = [[-D / 2, dc - dw / 2 - 0.2], [dc + dw / 2 + 0.2, D / 2]]; for (const [a, b] of xs) dado(k, g, (a + b) / 2, b - a, 1.05, M.cream, M.gold, Math.max(1, Math.round((b - a) / 1.1)));
    frame(k, g, dw + 0.4, dh + 0.2, 0.2, 0.14, M.gold, dc, dh / 2 + 0.1, 0.04); const pd = new THREE.Shape(); pd.moveTo(-1.5, 0); pd.lineTo(1.5, 0); pd.lineTo(0, 0.7); pd.closePath(); k.ext(pd, 0.2, M.cream, dc, dh + 0.26, 0.08, { p: g, bevel: 0.03 }); k.box(3.2, 0.12, 0.3, M.gold, dc, dh + 0.24, 0.1, { p: g });
    for (const sd of [-1, 1]) { const leaf = k.group(dc + sd * dw / 4, 0, -0.06, 0, g); k.box(dw / 2 - 0.02, dh, 0.08, M.cream, 0, dh / 2, 0, { p: leaf, r: 0.01 }); for (const [y, h] of [[0.9, 1.2], [2.45, 1.4]]) frame(k, leaf, dw / 2 - 0.3, h, 0.05, 0.04, M.gold, 0, y, 0.05, { bevel: 0.008 });
      k.sph(0.05, M.gold, -sd * (dw / 4 - 0.12), 1.4, 0.07, { p: leaf }); }
    for (const x of [-3.8, 3.7]) { painting(k, g, x < 0 ? 'battle' : 'admiral', x, 3.3, x < 0 ? 2.2 : 1.3, x < 0 ? 1.5 : 1.75, M);
      const t = k.group(x, 0, 0.35, 0, g); k.box(1.4, 0.08, 0.55, M.gold, 0, 0.86, 0, { p: t, r: 0.02 }); k.box(1.42, 0.03, 0.57, M.stone, 0, 0.91, 0, { p: t, r: 0.01 });
      for (const sd of [-1, 1]) k.lathe([[0, 0], [0.06, 0], [0.03, 0.2], [0.07, 0.45], [0.04, 0.82], [0, 0.82]], M.gold, sd * 0.6, 0, 0, { p: t, seg: 10 });
      k.lathe([[0, 0], [0.12, 0], [0.18, 0.12], [0.2, 0.28], [0.1, 0.4], [0.12, 0.46], [0, 0.46]], M.navy, -0.35, 0.93, 0, { p: t }); chandelier(k, t, 0.35, 1.25, 0, M, glows, { arms: 3, r: 0.22, tiers: 1, light: false }); }
    sconce(k, g, -1.5, 2.4, M, glows); sconce(k, g, 2.7, 2.4, M, glows); }
  // ceiling: plaster with a gilt coffer grid and a fresco oval
  if (o.ceiling !== false) { k.box(W, 0.12, D, M.ceiling, 0, H + 0.06, 0, { r: 0, uv: 1.2, cls: 'silhouette' });
    for (const x of [-4.3, -1.4, 1.4, 4.3]) k.box(0.3, 0.22, D, M.cream, x, H - 0.11, 0, { r: 0.02, uv: 0.8 }); for (const z of [-3.2, 3.2]) k.box(W, 0.22, 0.3, M.cream, 0, H - 0.11, z, { r: 0.02, uv: 0.8 });
    for (const x of [-4.3, -1.4, 1.4, 4.3]) k.box(0.06, 0.04, D, M.gold, x, H - 0.24, 0, { r: 0.01 }); for (const z of [-3.2, 3.2]) k.box(W, 0.04, 0.06, M.gold, 0, H - 0.24, z, { r: 0.01 });
    const fg = new THREE.CircleGeometry(1, 48).rotateX(Math.PI / 2); fg.scale(2.6, 1, 2.6); k.mesh(fg, M.fresco, 0, H - 0.01, 0, { cast: false, ink: 'none' });
    k.mesh(new THREE.TorusGeometry(2.62, 0.08, 8, 64).rotateX(Math.PI / 2), M.gold, 0, H - 0.05, 0, { ink: 'none' }); }
  const chand = chandelier(k, root, 0, H - 1.75, 2.4, M, glows, { arms: 8, r: 0.9, tiers: 2 }); chand.name = 'chandelier'; chand.userData.keep = true;
  const chand2 = chandelier(k, root, 0, H - 1.45, -1.3, M, glows, { arms: 6, r: 0.7, tiers: 1, light: false }); chand2.userData.keep = true;
  // furniture along the walls: gilt chairs, orange trees, busts, a footstool before the throne
  for (const z of [-1.4, 2.0]) for (const sd of [-1, 1]) sideChair(k, root, sd * 5.7, z, -sd * Math.PI / 2, M, M.velvet, M.gold);
  for (const sd of [-1, 1]) { orangeTree(k, root, sd * 2.9, daisZ + 1.2, M); bust(k, root, sd * 5.6, -D / 2 + 0.6, 0, M); }
  { const fs = k.group(0, topY, thZ + 0.75, 0); k.box(0.5, 0.16, 0.34, M.velvet, 0, 0.12, 0, { p: fs, r: 0.05 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.sph(0.04, M.gold, sx * 0.2, 0.03, sz * 0.13, { p: fs, seg: 8, seg2: 6 }); }
  // a cushion with the captain's badge / papers for the promotion (on a small gilt table to the king's right)
  { const t = k.group(1.75, topY, thZ + 0.5, 0); k.lathe([[0, 0], [0.18, 0], [0.05, 0.08], [0.04, 0.7], [0.26, 0.74], [0.26, 0.78], [0, 0.78]], M.gold, 0, 0, 0, { p: t }); k.box(0.36, 0.1, 0.36, M.velvet, 0, 0.83, 0, { p: t, r: 0.04 }); t.name = 'badgeTable'; }
  // merge static parts, keep marks
  const props = { throne, canopy, door, chandelier: chand };
  if (o.merge !== false) mergeStatic(THREE, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); if (q.isSprite) skip.push(q); });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  root.userData = { kind: 'palace', size: { W, D, H }, sunDir, light: LIGHT.palace, lamps: glows.lamps, glows, shafts: shaftList, skipTone: skip, props, update: flickerUpd(glows, glows.lamps),
    marks: { king: V(0, topY, thZ + 0.55), kingSeat: V(0, topY + 0.63, thZ + 0.05), wessel: V(0, 0, daisZ + 3.4), wessel2: V(0, 0, daisZ + 1.85), guardL: V(-2.0, 0.18, daisZ + 1.1), guardR: V(2.0, 0.18, daisZ + 1.1),
      courtiers: [V(-2.1, 0, 0.2), V(2.1, 0, 0.0), V(-2.2, 0, 2.0), V(2.3, 0, 1.6), V(-3.5, 0, -0.6)], door: V(W / 2 - 1.2, 0, 0.6), badge: V(1.75, topY + 0.88, thZ + 0.5) },
    cams: { wide: { p: V(0.8, 2.0, D / 2 + 6.5), l: V(0, 2.7, -3) }, throne: { p: V(0.5, 1.9, thZ + 4.4), l: V(0, 1.9, thZ + 0.4) }, wessel: { p: V(0.9, 1.9, thZ + 1.4), l: V(-0.1, 1.45, daisZ + 3.4) },
      window: { p: V(3.6, 1.7, 4.2), l: V(-3.5, 1.6, 0.2) } } };
  return root;
}

// ================================================================ COURTROOM ===========================================
// A naval court-martial room (Copenhagen Holmen admiralty, 1714): 11 m wide, 9 m deep, 4.6 m high. Oak dado and
// pale blue-grey plaster, dark beamed ceiling, three windows on the left wall onto the harbour (cool daylight).
// Back wall (z = -4.5): a big sea chart, crossed Danish naval flags, the royal cipher, a clock. In front of it the
// judges' table with a green baize cloth and five high-backed chairs; on it the gavel, quills, inkwell, papers,
// candlesticks, an hourglass and the defendant's sword. A lectern stage-left holds the big rule book. A low bar rail
// in front of the defendant's spot; a witness bench and a bookcase on the right wall.
// marks: judges [5] (chair positions, seated: y = seatY .5), president (= judges[2]), wessel (defendant spot, standing
//   behind the bar facing the table), lectern (where a reader stands), witness (bench), clerk (end of the table)
// cams: wide, judges (MS of the president over the table), wessel (MS from the table side), book (insert on the rule book)
export function courtroom(T3, o = {}) {
  init(T3); const M = mats(), root = new THREE.Group(); root.name = 'courtroom'; const k = makeKit(THREE, root), W = 11, D = 9, H = 4.6;
  const sunDir = (o.sunDir || new THREE.Vector3(-0.7, 0.45, -0.2)).clone().normalize(); const glows = []; glows.lamps = []; const glowMats = []; const shaftList = [], skip = [];
  k.box(W, 0.1, D + 8, M.floor, 0, -0.05, 4, { r: 0, uv: 2.2, cls: 'silhouette' });
  { const g = new THREE.PlaneGeometry(5.6, 3.4).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.8, uv.getY(i)); k.mesh(g, M.rug, 0, 0.012, -0.6, { cast: false, ink: 'none' }); }
  const wallUp = M.courtWall, dadoM = M.oak, trim = M.dkoak;
  // back wall
  const flags = [];
  { const g = k.group(0, 0, -D / 2, 0); wall(k, g, W, H, [], wallUp); dado(k, g, 0, W, 1.4, dadoM, trim, 10); cornice(k, g, W, H, M.creamP, trim);
    // chart in a dark frame
    frame(k, g, 2.9, 2.1, 0.12, 0.08, trim, 0, 2.5, 0.04); k.mesh(new THREE.PlaneGeometry(2.7, 1.9), M.chart, 0, 2.5, 0.03, { p: g, cast: false });
    // royal cipher medallion above
    { const m = k.group(0, 3.85, 0.06, 0, g); k.cyl(0.34, 0.34, 0.08, M.gold, 0, 0, 0, { p: m, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(0.27, 0.27, 0.1, M.red, 0, 0, 0.01, { p: m, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.mesh(new THREE.PlaneGeometry(0.4, 0.4), cache('cipherM', () => new THREE.MeshStandardMaterial({ map: clothOfStateTex().map, transparent: false, roughness: 0.8 })), 0, 0, 0.065, { p: m, cast: false, ink: 'none' }); }
    // crossed flags on poles either side of the chart
    for (const sd of [-1, 1]) { const pg = k.group(sd * 1.5, 1.2, 0.5, 0, g); pg.rotation.z = -sd * 0.3; k.cyl(0.03, 0.03, 3.0, trim, 0, 1.5, 0, { p: pg, seg: 8 }); k.sph(0.06, M.gold, 0, 3.05, 0, { p: pg, seg: 10 }); k.cyl(0.12, 0.16, 0.3, trim, 0, 0.15, 0, { p: pg, seg: 12 });
      const f = makeFlag(THREE, { kind: 'dannebrog', w: 1.3, h: 0.95, droop: 0.85 }); f.root.position.set(0, 2.9, 0.08); f.root.rotation.z = sd * 0.3; if (sd > 0) f.root.scale.x = -1; pg.add(f.root); f.root.userData.keep = true; flags.push(f); }
    // clock and a small ship painting
    { const c = k.group(4.2, 3.0, 0.05, 0, g); k.box(0.6, 0.9, 0.12, trim, 0, 0, 0, { p: c, r: 0.03 }); k.cyl(0.22, 0.22, 0.04, M.creamP, 0, 0.12, 0.07, { p: c, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.box(0.02, 0.17, 0.02, M.black, 0, 0.18, 0.1, { p: c, r: 0 }); k.box(0.12, 0.02, 0.02, M.black, 0.05, 0.12, 0.1, { p: c, r: 0 }); k.sph(0.06, M.gold, 0, -0.28, 0.08, { p: c }); }
    painting(k, g, 'ship', -4.0, 2.9, 1.5, 1.05, M); }
  // left wall: windows onto the harbour
  const winZ = [-2.2, 1.2], wy0 = 1.0, wy1 = 3.7, ww = 1.4;
  { const g = k.group(-W / 2, 0, 0, Math.PI / 2); wall(k, g, D, H, winZ.map(z => ({ c: -z, w: ww, y0: wy0, y1: wy1 })), wallUp); cornice(k, g, D, H, M.creamP, trim);
    const xs = [-D / 2, ...winZ.map(z => -z).sort((a, b) => a - b).flatMap(c => [c - ww / 2 - 0.12, c + ww / 2 + 0.12]), D / 2]; for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.3) dado(k, g, (a + b) / 2, b - a, 1.4, dadoM, trim, Math.max(1, Math.round((b - a) / 1.1))); }
    for (const z of winZ) windowBay(k, g, -z, wy0, wy1, ww, M, M.creamP, 'sea', { curtains: null });
    painting(k, g, 'admiral', 3.2, 2.7, 1.1, 1.45, M);
    if (o.shafts !== false) { const rects = winZ.map(z => [[-W / 2, wy0, z - ww / 2], [-W / 2, wy0, z + ww / 2], [-W / 2, wy1, z + ww / 2], [-W / 2, wy1, z - ww / 2]].map(a => new THREE.Vector3(...a))); shafts(root, rects, sunDir, 8, '#e6f0ff', shaftList, 0.08); } }
  // right wall: bookcase, second chart, witness bench, musket rack
  { const g = k.group(W / 2, 0, 0, -Math.PI / 2); wall(k, g, D, H, [], wallUp); dado(k, g, 0, D, 1.4, dadoM, trim, 8); cornice(k, g, D, H, M.creamP, trim);
    { const b = k.group(2.6, 0, 0.25, 0, g); k.box(2.2, 3.2, 0.42, trim, 0, 1.6, -0.02, { p: b, r: 0.02, uv: 0.6 }); for (let j = 0; j < 4; j++) { const y = 0.5 + j * 0.72; k.box(2.0, 0.04, 0.38, dadoM, 0, y, 0.02, { p: b, r: 0.005 }); k.box(2.0, 0.6, 0.02, M.books, 0, y + 0.32, 0.12, { p: b, r: 0, uv: [1, 0.5], uvOff: new THREE.Vector3(j * 0.37, 0.18 - y * 0, 0) }); }
      k.box(2.36, 0.16, 0.5, trim, 0, 3.25, 0.02, { p: b, r: 0.03 }); }
    frame(k, g, 2.0, 1.5, 0.1, 0.07, trim, -1.0, 2.75, 0.04); k.mesh(new THREE.PlaneGeometry(1.84, 1.34), cache('chart2', () => new THREE.MeshStandardMaterial({ map: chartTex(THREE, { title: 'NORVEGIA' }).map, roughness: 0.9 })), -1.0, 2.75, 0.03, { p: g, cast: false });
    { const r = k.group(-3.3, 0, 0.12, 0, g); k.box(1.2, 0.1, 0.16, trim, 0, 1.75, 0, { p: r, r: 0.02 }); k.box(1.2, 0.1, 0.16, trim, 0, 0.35, 0, { p: r, r: 0.02 });
      for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3; k.cyl(0.018, 0.018, 1.5, M.iron, x, 1.05, 0.06, { p: r, seg: 6 }); k.box(0.06, 0.55, 0.07, M.dkoak, x, 0.55, 0.06, { p: r, r: 0.015 }); } }
    { const b = k.group(-1.0, 0, 0.45, 0, g); k.box(2.4, 0.08, 0.42, dadoM, 0, 0.46, 0, { p: b, r: 0.02 }); for (const sx of [-1.05, 0, 1.05]) k.box(0.08, 0.44, 0.36, trim, sx, 0.22, 0, { p: b, r: 0.01 }); k.box(2.4, 0.5, 0.06, dadoM, 0, 0.8, -0.2, { p: b, r: 0.015 }); } }
  // ceiling: plaster between dark beams, hanging lanterns
  if (o.ceiling !== false) { k.box(W, 0.12, D, M.ceiling, 0, H + 0.06, 0, { r: 0, uv: 1.2, cls: 'silhouette' }); for (let x = -W / 2 + 0.9; x < W / 2; x += 1.6) k.box(0.24, 0.3, D, trim, x, H - 0.15, 0, { r: 0.02, uv: 0.8 }); k.box(W, 0.36, 0.34, trim, 0, H - 0.18, -1.0, { r: 0.02, uv: 0.8 }); }
  for (const x of [-2.2, 2.2]) { const l = k.prop('lantern', root, x, H - 1.05, 0.6, 0, { distance: 10 }); l.scale.setScalar(1.7); k.cyl(0.012, 0.012, 1.0, M.iron, x, H - 0.55, 0.6, { seg: 6 }); l.userData.keep = true; if (l.userData.light) { l.userData.light.userData.k = 4; glows.lamps.push(l.userData.light); } (l.userData.glow || []).forEach(q => glowMats.push(q)); }
  // judges' table: long top, green baize cloth with a fringe, 5 chairs
  const tz = -2.5, tw = 5.8, td = 1.15, th = 0.78; const table = k.group(0, 0, tz, 0); table.name = 'table';
  { k.box(tw, 0.08, td, M.dkoak, 0, th, 0, { p: table, r: 0.02, uv: 0.8 }); k.box(tw + 0.06, 0.68, td + 0.06, M.felt, 0, th - 0.36, 0, { p: table, r: 0.03, uv: 0.5 }); k.box(tw + 0.1, 0.05, td + 0.1, M.felt, 0, th + 0.02, 0, { p: table, r: 0.02, uv: 0.5 });
    k.box(tw + 0.1, 0.06, 0.02, M.gold, 0, 0.12, td / 2 + 0.05, { p: table, r: 0.005 }); k.box(tw + 0.1, 0.03, 0.02, M.gold, 0, th - 0.05, td / 2 + 0.06, { p: table, r: 0.005 });
    for (let i = 0; i < 46; i++) k.box(0.02, 0.07, 0.015, M.gold, -tw / 2 + 0.06 + i * (tw - 0.12) / 45, 0.06, td / 2 + 0.06, { p: table, r: 0, ink: 'none' }); }
  const judgeX = [-2.3, -1.15, 0, 1.15, 2.3], chairZ = tz - 0.95;
  for (const x of judgeX) { const c = sideChair(k, root, x, chairZ, 0, M, x === 0 ? M.red : M.navy, M.dkoak, x === 0 ? 1.55 : 1.3); if (x === 0) k.sph(0.07, M.gold, 0, 1.62, chairZ - 0.22, { seg: 10 }); }
  // table dressing (on the table top, y = th + .04)
  const ty = th + 0.045; const T = (fn, x, z, ry = 0, op = {}) => k.prop(fn, table, x, ty, z, ry, op);
  const gavel = T('gavel', 0.35, 0.18, -0.4); gavel.userData.keep = true;
  const sword = T('cutlass', -0.6, 0.25, 0); sword.rotation.set(-Math.PI / 2, 0, -1.4); sword.position.y = ty + 0.02; sword.userData.keep = true;
  for (const x of [-2.3, -1.15, 1.15, 2.3]) { const s = k.group(x, ty, 0.1, 0, table); for (let i = 0; i < 4; i++) k.box(0.3, 0.004, 0.42, M.paper, (i - 1.5) * 0.01, 0.003 + i * 0.005, (i - 1.5) * 0.008, { p: s, r: 0, rot: [0, (i - 1.5) * 0.12, 0], ink: 'none' }); T('inkwell', x + 0.3, -0.2); const q = T('quill', x + 0.3, -0.2, 0.6, { tilt: 0.35 }); q.position.y += 0.03; }
  T('hourglass', 1.7, -0.25); for (const x of [-1.7, 1.7]) { const c = k.group(x, ty, -0.32, 0, table); k.lathe([[0, 0], [0.09, 0], [0.04, 0.05], [0.025, 0.25], [0.05, 0.27], [0, 0.27]], M.gold, 0, 0, 0, { p: c, seg: 12 }); candle(k, c, 0, 0.27, 0, M, glows, 0.22, 0.022); }
  // lectern with the rule book (stage left of the table, angled to camera)
  const lectern = k.group(-3.6, 0, -1.3, 0.55); lectern.name = 'lectern';
  { k.lathe([[0, 0], [0.32, 0], [0.32, 0.06], [0.1, 0.1], [0.07, 0.3], [0.09, 0.9], [0.06, 1.0], [0, 1.0]], M.dkoak, 0, 0, 0, { p: lectern, seg: 16 });
    const top = k.group(0, 1.08, 0, 0, lectern); top.rotation.x = 0.32; k.box(0.72, 0.05, 0.54, M.dkoak, 0, 0, 0, { p: top, r: 0.015 }); k.box(0.72, 0.05, 0.04, M.dkoak, 0, 0.04, 0.27, { p: top, r: 0.01 });
    const book = k.prop('ruleBook', top, 0, 0.025, 0, 0, {}); book.userData.keep = true; book.name = 'ruleBook'; lectern.userData.book = book; }
  // the bar rail and defendant spot
  const bar = k.group(0, 0, 0.5, 0); bar.name = 'bar';
  { k.box(2.2, 0.08, 0.12, M.dkoak, 0, 0.95, 0, { p: bar, r: 0.02 }); k.box(2.2, 0.08, 0.16, M.dkoak, 0, 0.06, 0, { p: bar, r: 0.02 });
    for (let i = 0; i <= 8; i++) k.lathe([[0, 0], [0.035, 0], [0.025, 0.12], [0.045, 0.4], [0.025, 0.7], [0.03, 0.8], [0, 0.8]], M.oak, -1.0 + i * 0.25, 0.1, 0, { p: bar, seg: 10 });
    for (const sd of [-1, 1]) { k.box(0.16, 1.1, 0.16, M.dkoak, sd * 1.15, 0.55, 0, { p: bar, r: 0.02 }); k.sph(0.09, M.dkoak, sd * 1.15, 1.16, 0, { p: bar, seg: 12 }); } }
  // powder-and-shot evidence on the floor beside the table (the empty barrel and the last cannonball)
  k.prop('powderBarrel', root, 3.6, 0, -1.1, 0.8); k.prop('cannonballPile', root, 3.0, 0, -0.6, 0, { n: 4 });
  const props = { table, gavel, ruleBook: lectern.userData.book, lectern, sword, bar, flags };
  if (o.merge !== false) mergeStatic(THREE, root);
  root.traverse((q) => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); if (q.isSprite) skip.push(q); });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const upd = flickerUpd(glows, glows.lamps);
  // book insert: square onto the open book, aimed at the right page (the article) so its text fills the frame inside the margins
  root.updateMatrixWorld(true); const bk = props.ruleBook, bkC = bk.localToWorld(V(0.13, 0.06, 0.0)), bkN = V(0, 1, 0).transformDirection(bk.matrixWorld), bkS = V(0, 0, 1).transformDirection(bk.matrixWorld);
  const bookCam = { p: bkC.clone().addScaledVector(bkN, 0.82).addScaledVector(bkS, 0.3), l: bkC };
  root.userData = { kind: 'courtroom', size: { W, D, H }, sunDir, light: LIGHT.court, lamps: glows.lamps, glows, glowMats, shafts: shaftList, skipTone: skip, props, update: (t) => { upd(t); flags.forEach(f => f.update(t)); },
    marks: { judges: judgeX.map(x => V(x, 0, chairZ + 0.05)), president: V(0, 0, chairZ + 0.05), seatY: 0.6, wessel: V(0, 0, 1.25), lectern: V(-3.2, 0, -0.75), witness: V(W / 2 - 0.8, 0, 1.0), clerk: V(3.4, 0, tz + 0.2) },
    cams: { wide: { p: V(0.6, 1.8, D / 2 + 3.0), l: V(0, 1.8, -2.4) }, judges: { p: V(0.3, 1.75, 0.4), l: V(0, 1.6, chairZ) }, wessel: { p: V(-0.5, 1.7, tz + 0.9), l: V(0, 1.55, 1.25) },
      book: bookCam } };
  return root;
}
