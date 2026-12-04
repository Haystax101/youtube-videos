// Ship deck props for the "sticky" look (1717 Caribbean pirate sloop), aimed at @heymiloq's prop quality: chunky
// bevelled shapes, painted wood with grain and worn edges, rivets, iron bands, warm brass. 1 unit = 1 metre.
// Every export is (THREE, opts) => THREE.Group with its origin at the base centre on the floor unless noted.
// Parts are merged into one mesh per material per moving part (few draw calls for SwiftShader). Textures and
// materials are cached per module (created once).
//
//   import * as P from '../../prototypes/sticky-look/props.js';
//   scene.add(P.barrel(THREE));  const lan = P.lantern(THREE); lan.userData.light.intensity = 3;  // night
//   for (const m of lan.userData.glow) m.emissiveIntensity = 2.5;

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as K from './kit.js';

const TAU = Math.PI * 2;
let THREE = null, C = null;
function init(T3) { if (THREE !== T3 || !C) { THREE = T3; C = { tex: {}, mat: {} }; } }

// ---------------------------------------------------------------- textures ----------------------------------------
// wood: one continuous board surface, grain along u (1 texture = 1.0 m along the grain x 0.33 m across). Neutral warm
// tan; each piece is tinted by vertex colour so pieces vary and edges read worn.
function woodTex(seed) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => {
    const r = K.rng(seed), base = '#d0b69c'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 70, [K.shade(base, 0.82), K.shade(base, 1.08)], 0.07, 0.15, 40, 140);
    const line = (c, y0, amp, k1, ph, lw, col) => { c.strokeStyle = col; c.lineWidth = lw;
      for (const dy of [-h, 0, h]) { c.beginPath(); for (let u = 0; u <= w; u += 8) { const v = y0 + dy + Math.sin(u / w * TAU * k1 + ph) * amp + Math.sin(u / w * TAU * (k1 + 2) + ph * 2) * amp * 0.35; u === 0 ? c.moveTo(u, v) : c.lineTo(u, v); } c.stroke(); } };
    for (let g = 0; g < 150; g++) { const y0 = r() * h, amp = 2 + r() * 9, k1 = 1 + Math.floor(r() * 3), ph = r() * TAU, lw = 0.8 + r() * 2.4, dark = r() < 0.78;
      line(x, y0, amp, k1, ph, lw, dark ? `rgba(80,40,16,${0.12 + r() * 0.2})` : `rgba(255,236,200,${0.1 + r() * 0.12})`);
      if (dark) line(hx, y0, amp, k1, ph, lw * 1.2, `rgba(70,70,70,${0.4 + r() * 0.4})`); }
    // a few pores / short dashes
    for (let i = 0; i < 260; i++) { const u = r() * w, v = r() * h; x.fillStyle = `rgba(70,36,14,${0.1 + r() * 0.15})`; x.fillRect(u, v, 4 + r() * 10, 1.2); }
    // knots with grain swirling round
    for (let k = 0; k < 2; k++) { const kx = 60 + r() * (w - 120), ky = 60 + r() * (h - 120), kr = 7 + r() * 6;
      for (let q = 5; q >= 1; q--) { x.strokeStyle = `rgba(70,34,12,${0.12 + q * 0.04})`; x.lineWidth = 1.6; x.beginPath(); x.ellipse(kx, ky, kr * q * 1.3, kr * q * 0.55, 0, 0, 7); x.stroke(); }
      x.fillStyle = 'rgba(60,28,10,.6)'; x.beginPath(); x.ellipse(kx, ky, kr, kr * 0.6, 0, 0, 7); x.fill(); hx.fillStyle = '#585858'; hx.beginPath(); hx.ellipse(kx, ky, kr, kr * 0.6, 0, 0, 7); hx.fill(); }
  }, { strength: 1.8 });
}
// wrought iron: dark slate with hammer dents, lighter scuffs and a little rust (tinted per piece)
function ironTex() {
  return K.paint(THREE, 256, 256, (x, hx, w, h) => {
    const r = K.rng(21), base = '#a4a9b0'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, [K.shade(base, 0.7), K.shade(base, 1.15)], 0.08, 0.2, 6, 30);
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(150,80,40,${0.08 + r() * 0.14})`; x.beginPath(); x.ellipse(r() * w, r() * h, 3 + r() * 12, 2 + r() * 6, r() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 90; i++) { const cx = r() * w, cy = r() * h, rr = 4 + r() * 10; const g = hx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, 'rgba(40,40,40,.5)'); g.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = g; hx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    for (let i = 0; i < 30; i++) { x.strokeStyle = `rgba(230,230,235,${0.08 + r() * 0.1})`; x.lineWidth = 1; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 40, v + (r() - 0.5) * 10); x.stroke(); }
  }, { strength: 1.6 });
}
// brass: warm gold with darker patina in the hollows and fine polish scratches
function brassTex() {
  return K.paint(THREE, 256, 256, (x, hx, w, h) => {
    const r = K.rng(31), base = '#d9a94e'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 70, [K.shade(base, 0.72), K.shade(base, 1.12)], 0.08, 0.2, 8, 40);
    for (let i = 0; i < 80; i++) { x.strokeStyle = `rgba(255,240,190,${0.1 + r() * 0.15})`; x.lineWidth = 0.8; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.lineTo(u + 10 + r() * 50, v + (r() - 0.5) * 4); x.stroke(); }
    for (let i = 0; i < 40; i++) { const cx = r() * w, cy = r() * h, rr = 3 + r() * 8; hx.fillStyle = 'rgba(100,100,100,.25)'; hx.beginPath(); hx.arc(cx, cy, rr, 0, 7); hx.fill(); }
  }, { strength: 1.2 });
}
// leather: brown with crease blotches, stitched seam along v at both edges (cylinder uv: u around, v along)
function leatherTex() {
  return K.paint(THREE, 256, 256, (x, hx, w, h) => {
    const r = K.rng(41), base = '#7a4526'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, [K.shade(base, 0.7), K.shade(base, 1.2)], 0.1, 0.22, 6, 26);
    for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h; x.strokeStyle = `rgba(40,20,8,${0.15 + r() * 0.2})`; x.lineWidth = 1; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 20, v + (r() - 0.5) * 6); x.stroke(); hx.strokeStyle = 'rgba(80,80,80,.6)'; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + 5, v + 2); hx.stroke(); }
    // seam stitches along v at u = 0.5
    x.fillStyle = 'rgba(30,15,5,.6)'; x.fillRect(w / 2 - 2, 0, 4, h); hx.fillStyle = '#505050'; hx.fillRect(w / 2 - 2, 0, 4, h);
    for (let v = 4; v < h; v += 14) { x.fillStyle = '#e8d2a0'; x.save(); x.translate(w / 2, v); x.rotate(0.7); x.fillRect(-7, -1.5, 14, 3); x.restore(); }
    // ring stitches near both ends
    for (const v of [10, h - 10]) for (let u = 4; u < w; u += 12) { x.fillStyle = '#e0c890'; x.fillRect(u, v - 1.5, 7, 3); hx.fillStyle = '#c0c0c0'; hx.fillRect(u, v - 1.5, 7, 3); }
  }, { strength: 1.8 });
}
// cutlass grip: dark leather with a twisted brass wire wound diagonally
function gripTex() {
  return K.paint(THREE, 128, 256, (x, hx, w, h) => {
    x.fillStyle = '#3a2216'; x.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; hx.fillRect(0, 0, w, h);
    for (let y = -w; y < h + w; y += 22) { x.strokeStyle = '#1c0f08'; x.lineWidth = 10; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + 30); x.stroke(); x.strokeStyle = '#c99636'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, y + 6); x.lineTo(w, y + 36); x.stroke(); x.strokeStyle = '#ffe08a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, y + 5); x.lineTo(w, y + 35); x.stroke();
      hx.strokeStyle = '#e0e0e0'; hx.lineWidth = 6; hx.beginPath(); hx.moveTo(0, y + 6); hx.lineTo(w, y + 36); hx.stroke(); hx.strokeStyle = '#202020'; hx.lineWidth = 4; hx.beginPath(); hx.moveTo(0, y); hx.lineTo(w, y + 30); hx.stroke(); }
  }, { strength: 2.2 });
}
// three-strand rope, u along the rope (one texture = 0.16 m), v around; seamless both ways
function ropeTex() {
  return K.paint(THREE, 256, 64, (x, hx, w, h) => {
    const base = '#cdb185'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
    const sp = 32;   // strand pitch along u (px); strands run at 45 degrees
    for (let x0 = -2 * w; x0 < 2 * w; x0 += sp) { const L = (c, off, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0 + off, 0); c.lineTo(x0 + off + h * 1.25, h); c.stroke(); };
      L(x, sp * 0.5, sp * 0.95, K.shade(base, 0.88)); L(x, sp * 0.45, sp * 0.55, K.shade(base, 1.02)); L(x, sp * 0.35, sp * 0.18, K.shade(base, 1.2)); L(x, 0, 3, K.shade(base, 0.45));
      L(hx, sp * 0.5, sp * 0.8, '#a8a8a8'); L(hx, sp * 0.45, sp * 0.45, '#d8d8d8'); L(hx, 0, 4, '#202020');
      for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; x.strokeStyle = 'rgba(110,80,40,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(x0 + sp * 0.2 + t * h * 1.25, t * h); x.lineTo(x0 + sp * 0.8 + t * h * 1.25, t * h + 3); x.stroke(); } }
  }, { strength: 2.4 });
}
// painted stencil mark (alpha) for crates
function stencilTex(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); const r = K.rng(text.length * 7 + 3);
  x.fillStyle = '#2a1a10'; x.strokeStyle = '#2a1a10'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 104, 0, TAU); x.stroke();
  x.font = 'bold 92px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 120);
  x.font = 'bold 34px Georgia, serif'; x.fillText('1717', 128, 186);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 14; i++) { x.fillRect(0, 40 + i * 14 + r() * 4, 256, 2 + r() * 2); }   // stencil bridges / dry brush gaps
  for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// heaped gold coins
function goldTex() {
  return K.paint(THREE, 256, 256, (x, hx, w, h) => {
    const r = K.rng(51); x.fillStyle = '#b8780e'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const cx = r() * w, cy = r() * h, rr = 9 + r() * 5, e = 0.45 + r() * 0.55, a = r() * 3;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const X = cx + dx, Y = cy + dy; if (X < -20 || X > w + 20 || Y < -20 || Y > h + 20) continue;
        x.fillStyle = '#7a4c0c'; x.beginPath(); x.ellipse(X, Y + 2, rr, rr * e, a, 0, 7); x.fill();
        x.fillStyle = r() < 0.5 ? '#ffd45a' : '#f0b83a'; x.beginPath(); x.ellipse(X, Y, rr, rr * e, a, 0, 7); x.fill();
        x.strokeStyle = 'rgba(150,90,10,.8)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(X, Y, rr * 0.7, rr * 0.7 * e, a, 0, 7); x.stroke();
        hx.fillStyle = `rgb(${170 + r() * 60},0,0)`; hx.beginPath(); hx.ellipse(X, Y, rr, rr * e, a, 0, 7); hx.fill(); } }
  }, { strength: 2 });
}
function corkTex() {
  return K.paint(THREE, 128, 128, (x, hx, w, h) => { const r = K.rng(61); x.fillStyle = '#c69a62'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { const u = r() * w, v = r() * h, s = 1 + r() * 3; x.fillStyle = `rgba(90,55,25,${0.25 + r() * 0.4})`; x.beginPath(); x.arc(u, v, s, 0, 7); x.fill(); hx.fillStyle = '#404040'; hx.beginPath(); hx.arc(u, v, s, 0, 7); hx.fill(); } }, { strength: 1.5 });
}
function tex(key) {
  if (!C.tex[key]) C.tex[key] = ({ wood: () => woodTex(7), wood2: () => woodTex(19), iron: ironTex, brass: brassTex, leather: leatherTex, grip: gripTex, rope: ropeTex, gold: goldTex, cork: corkTex })[key]();
  return C.tex[key];
}
function boardsTex(base, n, seed) { const k = `boards${base}${n}${seed}`; if (!C.tex[k]) C.tex[k] = K.planks(THREE, { base, n, seed, w: 512, h: 512, vary: 0.16, gap: 0.05 }); return C.tex[k]; }

// ---------------------------------------------------------------- materials ---------------------------------------
const STD = (o) => new THREE.MeshStandardMaterial(o);
function mat(key) {
  if (C.mat[key]) return C.mat[key];
  const T = (k) => tex(k); let m;
  if (key === 'wood' || key === 'wood2') m = STD({ map: T(key).map, normalMap: T(key).normalMap, vertexColors: true, roughness: 0.8 });
  else if (key === 'iron') m = STD({ map: T('iron').map, normalMap: T('iron').normalMap, vertexColors: true, metalness: 0.35, roughness: 0.48 });
  else if (key === 'brass') m = STD({ map: T('brass').map, normalMap: T('brass').normalMap, vertexColors: true, metalness: 0.62, roughness: 0.34 });
  else if (key === 'steel') m = STD({ color: '#8e98a4', vertexColors: true, metalness: 0.65, roughness: 0.36 });
  else if (key === 'leather') m = STD({ map: T('leather').map, normalMap: T('leather').normalMap, vertexColors: true, roughness: 0.66 });
  else if (key === 'grip') m = STD({ map: T('grip').map, normalMap: T('grip').normalMap, vertexColors: true, roughness: 0.5, metalness: 0.2 });
  else if (key === 'rope') m = STD({ map: T('rope').map, normalMap: T('rope').normalMap, vertexColors: true, roughness: 0.9 });
  else if (key === 'gold') m = STD({ map: T('gold').map, normalMap: T('gold').normalMap, vertexColors: true, metalness: 0.2, roughness: 0.35, emissive: '#6a4000', emissiveIntensity: 0.45 });
  else if (key === 'coin') m = STD({ map: T('brass').map, color: '#ffd860', vertexColors: true, metalness: 0.5, roughness: 0.28, emissive: '#6a4400', emissiveIntensity: 0.3 });
  else if (key === 'cork') m = STD({ map: T('cork').map, normalMap: T('cork').normalMap, vertexColors: true, roughness: 0.9 });
  else if (key === 'dark') m = STD({ color: '#24160e', roughness: 1, vertexColors: true, side: THREE.DoubleSide });
  else if (key === 'paint') m = STD({ vertexColors: true, roughness: 0.6 });
  else if (key === 'wax') m = STD({ color: '#f4ead2', roughness: 0.55, vertexColors: true, emissive: '#ffcf80', emissiveIntensity: 0.06 });
  else if (key === 'bottle') m = STD({ color: '#2a5e34', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.5, vertexColors: true, envMapIntensity: 1.6, depthWrite: false });
  else if (key === 'rum') m = STD({ color: '#b8601e', roughness: 0.2, vertexColors: true, emissive: '#4a1e06', emissiveIntensity: 0.4 });
  else if (key === 'ale') m = STD({ color: '#6a3a14', roughness: 0.15, vertexColors: true });
  else if (key === 'foam') m = STD({ color: '#f2dfb2', roughness: 0.95, vertexColors: true, normalMap: T('cork').normalMap, normalScale: new THREE.Vector2(0.6, 0.6) });
  else if (key === 'water') m = STD({ color: '#3e5a58', roughness: 0.05, metalness: 0.0, vertexColors: true, envMapIntensity: 1.4 });
  else if (key === 'lens') m = STD({ color: '#1c3448', roughness: 0.05, metalness: 0.4, vertexColors: true, envMapIntensity: 2 });
  else if (key.startsWith('boards')) { const [, base, n, seed] = key.split('|'); const t = boardsTex(base, +n, +seed); m = STD({ map: t.map, normalMap: t.normalMap, vertexColors: true, roughness: 0.82 }); }
  else if (key.startsWith('stencil')) m = STD({ map: stencilTex(key.split('|')[1]), transparent: true, alphaTest: 0.4, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexColors: true });
  else throw new Error('props: no material ' + key);
  return (C.mat[key] = m);
}

// ---------------------------------------------------------------- geometry helpers --------------------------------
const V2 = (a, b) => new THREE.Vector2(a, b), V3 = (a, b, c) => new THREE.Vector3(a, b, c);
function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { const m = new THREE.Matrix4(); return m.compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V3(s, s, s) : V3(...s)); }
// vertex colours: tint, lighter where the normal is between axes (worn bevels), optional per-vertex fn(x,y,z)->k
function vcol(g, tint, edge = 0, fn = null) {
  const c = new THREE.Color(tint), p = g.attributes.position, n = g.attributes.normal, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { let k = 1; if (edge) { const m = Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))); k += edge * Math.min(1, (1 - m) * 3.4); }
    if (fn) k *= fn(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = Math.min(1, c.r * k); a[i * 3 + 1] = Math.min(1, c.g * k); a[i * 3 + 2] = Math.min(1, c.b * k); }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
// box projection UVs in metres, grain (texture u) along the given axis
function projUV(g, grain = 'x', su = 1.0, sv = 0.33, seed = 1) {
  const r = K.rng(seed * 977 + 13), ou = r() * 7, ov = r() * 7, gi = 'xyz'.indexOf(grain), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const P = [p.getX(i), p.getY(i), p.getZ(i)], N = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const a = N[0] >= N[1] && N[0] >= N[2] ? 0 : N[1] >= N[2] ? 1 : 2, o = [0, 1, 2].filter(q => q !== a);
    let u, v; if (o.includes(gi)) { u = P[gi]; v = P[o.find(q => q !== gi)]; } else { u = P[o[0]]; v = P[o[1]]; }
    uv[i * 2] = u / su + ou; uv[i * 2 + 1] = v / sv + ov; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
function scaleUV(g, su, sv, swap = false, ou = 0, ov = 0) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { let u = uv.getX(i), v = uv.getY(i); if (swap) [u, v] = [v, u]; uv.setXY(i, u * su + ou, v * sv + ov); } return g; }
function prep(g) { if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', 'inkN'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  if (!g.attributes.color) vcol(g, '#ffffff'); g.morphAttributes = {}; return g; }
// collects parts per material and merges them into one mesh each
class Bld {
  constructor() { this.parts = new Map(); this.tris = 0; }
  add(g, key, m, ink) { const mode = INK.on ? (ink || inkModeOf(g)) : null; if (mode) INK.bake(g, mode); g = prep(g); if (mode) inkXform(g, m); if (m) g.applyMatrix4(m); const k = key; if (!this.parts.has(k)) this.parts.set(k, []); this.parts.get(k).push(g); return g; }
  to(group, { cast = true } = {}) { for (const [k, gs] of this.parts) { const mg = mergeGeometries(gs, false); const ma = typeof k === 'string' ? mat(k) : k; const mesh = new THREE.Mesh(mg, ma);
      mesh.castShadow = cast && !(ma.transparent && ma.opacity < 0.5); mesh.receiveShadow = true; mesh.name = typeof k === 'string' ? k : (ma.name || 'mat'); group.add(mesh); }
    this.parts.clear(); return group; }
}
// ---- optional ink-pass normals (POST agent's ink.js: bakeInkNormals(geo, 'box'|'cyl') -> attribute 'inkN') ----
// Off by default (no change to existing pages). PR.setInk(true[, INK.bakeInkNormals]) before building props: every part
// gets a snapped normal baked in its OWN local space (box parts snap to their dominant axis, so 0.01-0.04 m bevels ink as
// one crease; turned parts snap caps vs sides), rotated with the part into the merged mesh. Parts with no clean snap
// (spheres, ropes, tori) get inkN = 0, which ink.js reads as 'use the real normal'. Cost: build time only.
const INK = { on: false, bake: null };
export function bakeInkLocal(geo, mode = 'box') {   // same rule as ink.js bakeInkNormals (copied so props work without it)
  const n = geo.attributes.normal, out = new Float32Array(n.count * 3);
  if (mode !== 'none') for (let i = 0; i < n.count; i++) { let x = n.getX(i), y = n.getY(i), z = n.getZ(i); const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    if (mode === 'cyl') { if (ay > 0.7071) { x = 0; z = 0; y = Math.sign(y); } else { const l = Math.hypot(x, z) || 1; x /= l; z /= l; y = 0; } }
    else if (ax >= ay && ax >= az) { x = Math.sign(x); y = 0; z = 0; } else if (ay >= az) { y = Math.sign(y); x = 0; z = 0; } else { z = Math.sign(z); x = 0; y = 0; }
    const k = mode === 'cyl' ? 2 : 1; out[i * 3] = x * k; out[i * 3 + 1] = y * k; out[i * 3 + 2] = z * k; }
  geo.setAttribute('inkN', new THREE.BufferAttribute(out, 3)); return geo;
}
export function setInk(on = true, bake = null) { INK.on = !!on; INK.bake = (g, mode) => (mode === 'none' ? bakeInkLocal(g, 'none') : (bake || bakeInkLocal)(g, mode)); }
function inkModeOf(g) { const t = g.type || ''; if (/Box|Extrude/.test(t)) return 'box'; if (/Cylinder|Lathe|Cone/.test(t)) return 'cyl'; return 'none'; }
function inkXform(g, m) { const a = g.attributes.inkN; if (!a || !m) return; const nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3();
  for (let i = 0; i < a.count; i++) { v.set(a.getX(i), a.getY(i), a.getZ(i)); const L = v.length(); if (L < 1e-6) continue; v.applyMatrix3(nm).normalize().multiplyScalar(L); a.setXYZ(i, v.x, v.y, v.z); } }
const rbox = (w, h, d, r = 0.01, seg = 1) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, Math.min(w, h, d) * 0.45));
// a wooden board / beam: chamfered box, grain along its longest axis unless given, tinted, worn edges
function board(B, w, h, d, m, { tint = '#b07a4c', grain, r = 0.01, seed = 1, edge = 0.22, key = 'wood', seg = 1, fn } = {}) {
  const g = rbox(w, h, d, r, seg); grain = grain || (w >= h && w >= d ? 'x' : h >= d ? 'y' : 'z');
  projUV(g, grain, 1.0, 0.33, seed); const k = 0.9 + K.rng(seed * 31 + 7)() * 0.2; vcol(g, tint, edge, (x, y, z) => k * (fn ? fn(x, y, z) : 1)); return B.add(g, key, m);
}
function ironBox(B, w, h, d, m, { tint = '#7a8494', r = 0.004, key = 'iron' } = {}) { const g = rbox(w, h, d, r); projUV(g, 'x', 0.3, 0.3, 3); vcol(g, tint, 0.5); return B.add(g, key, m); }
function rivet(B, x, y, z, r = 0.009, nrm = V3(0, 0, 1), { key = 'iron', tint = '#949aa4' } = {}) {
  const g = new THREE.SphereGeometry(r, 7, 4, 0, TAU, 0, Math.PI / 2); vcol(g, tint); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), nrm.clone().normalize());
  const m = new THREE.Matrix4().compose(V3(x, y, z), q, V3(1, 0.7, 1)); return B.add(g, key, m);
}
function lathe(pts, segs = 32) { return new THREE.LatheGeometry(pts.map(([a, b]) => V2(a, b)), segs); }
// coopered body (barrel, bucket, tankard): n staves following rad(y), with gaps, grain along height, worn top edges
function staves(B, { H, rad, n = 18, thick = 0.022, gap = 0.04, tint = '#a87048', seed = 1, hseg = 10, inner = 0.62, key = 'wood', grime = 0.06 }) {
  const r = K.rng(seed), c = new THREE.Color(tint);
  for (let i = 0; i < n; i++) {
    const g = new THREE.BoxGeometry(1, 1, 1, 3, hseg, 1), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3);
    const aw = TAU / n * (1 - gap), a0 = i / n * TAU + TAU / n * gap / 2, sw = rad(H / 2) * aw, ou = r() * 9, ov = r() * 9, k0 = 0.84 + r() * 0.26;
    for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), yy = (y + 0.5) * H, rr = rad(yy) + (z - 0.5) * thick, a = a0 + (x + 0.5) * aw;
      uv.setXY(j, yy / 1.0 + ou, (x + 0.5) * sw / 0.33 + ov);
      let k = k0; if (Math.abs(x) > 0.49) k *= 1.1; if (y > 0.49) k *= 1.18; if (yy < grime * H) k *= 0.82; if (z < 0) k *= inner;
      col[j * 3] = Math.min(1, c.r * k); col[j * 3 + 1] = Math.min(1, c.g * k); col[j * 3 + 2] = Math.min(1, c.b * k);
      p.setXYZ(j, Math.sin(a) * rr, yy, Math.cos(a) * rr); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); B.add(g, key, null, 'cyl');
  }
}
// an iron hoop following rad(y): flat band with bevelled edges, optional rivets
function hoop(B, rad, y, w, { t = 0.007, segs = 36, tint = '#76808e', rivets = 6, rr = 0.008, key = 'iron', out = 0.002 } = {}) {
  const r0 = rad(y - w / 2) + out, r1 = rad(y + w / 2) + out;
  const g = lathe([[r0 - 0.002, y - w / 2], [r0 + t, y - w / 2 + t * 0.4], [r1 + t, y + w / 2 - t * 0.4], [r1 - 0.002, y + w / 2]], segs);
  scaleUV(g, TAU * rad(y) / 0.35, w / 0.35); vcol(g, tint); B.add(g, key);
  for (let k = 0; k < rivets; k++) { const a = (k + 0.37) / rivets * TAU, R = rad(y) + out + t; rivet(B, Math.sin(a) * R, y, Math.cos(a) * R, rr, V3(Math.sin(a), 0, Math.cos(a)), { key }); }
}
function tube(B, pts, radius, key, { segs = 64, radial = 8, tint = '#ffffff', uvLen = 0.16, closed = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), closed); const g = new THREE.TubeGeometry(curve, segs, radius, radial, closed);
  scaleUV(g, curve.getLength() / uvLen, 1); vcol(g, tint); B.add(g, key); return curve;
}
const shadeHex = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
function finish(g, name) { g.name = name; let t = 0; g.traverse(o => { if (o.isMesh) t += o.geometry.attributes.position.count / 3; }); g.userData.tris = t; return g; }

// ---------------------------------------------------------------- props -------------------------------------------
// Ricks look: vertex tints are chosen so tint x the neutral wood texture lands on the lifted albedo palette (textures/REPORT.md:
// crate #cf9a64, staves #c48a50, dark #8a5a2e; nothing below L* 25). BASE: plank-texture bases for boarded parts (= albedo).
const WOOD = { oak: '#f0c387', warm: '#fed9a6', dark: '#aa8151', grey: '#e2e4dc', red: '#e27364', lid: '#f0d9b0' };
const BASE = { oak: '#c48a50', lid: '#c49a6a', chest: '#b8703e' };

// barrel ~0.9 m tall, bulging staves with gaps, 4 iron hoops with rivets, boarded head with a bung
export function barrel(T3, opts = {}) {
  init(T3); const s = opts.scale ?? 1, H = 0.9, re = 0.26, rm = 0.315, B = new Bld(), g = new THREE.Group();
  const rad = (y) => re + (rm - re) * (1 - Math.pow((y - H / 2) / (H / 2), 2));
  staves(B, { H, rad, n: 20, thick: 0.026, tint: opts.wood || WOOD.oak, seed: opts.seed ?? 3 });
  for (const [y, w] of [[0.055, 0.05], [0.2, 0.04], [0.7, 0.04], [0.845, 0.05]]) hoop(B, rad, y * H / 0.9, w, { rivets: 7 });
  // heads: boarded discs set into the chime, plus a dark ring where the chime groove is
  const headKey = `boards|${BASE.lid}|4|${(opts.seed ?? 3) + 2}`;
  for (const y of [H - 0.04, 0.03]) { const hg = new THREE.CylinderGeometry(re - 0.022, re - 0.022, 0.03, 28); vcol(hg, '#e8d8c8', 0, (x, yy) => yy > 0 ? 1 : 0.6); B.add(hg, headKey, M(0, y, 0, 0, 0.4)); }
  const ring = new THREE.RingGeometry(re - 0.03, re - 0.018, 28); vcol(ring, '#30200f'); B.add(ring, 'dark', M(0, H - 0.024, 0, -Math.PI / 2));
  // bung: tapered wooden plug on the bilge between the hoops, with a dark hole ring
  { const a = 0.3, bg = new THREE.CylinderGeometry(0.022, 0.026, 0.03, 10); vcol(bg, '#9a6640');
    B.add(bg, 'wood2', new THREE.Matrix4().compose(V3(Math.sin(a) * (rm + 0.006), H / 2, Math.cos(a) * (rm + 0.006)), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(Math.sin(a), 0, Math.cos(a))), V3(1, 1, 1))); }
  B.to(g); g.scale.setScalar(s); return finish(g, 'barrel');
}

// crate: opts.size (cube, default 0.75), planks with gaps, frame battens, nails, optional stencil opts.mark ('RUM')
export function crate(T3, opts = {}) {
  init(T3); const S = opts.size ?? 0.75, B = new Bld(), g = new THREE.Group(), seed = opts.seed ?? 5, tint = opts.wood || WOOD.warm, bt = 0.026, bw = 0.075, pt = 0.02;
  const core = new THREE.BoxGeometry(S - 0.05, S - 0.05, S - 0.05); vcol(core, shadeHex(K.ALBEDO.crate, 0.5)); B.add(core, 'paint', M(0, S / 2, 0));   // gaps show board x .5, not black
  const n = 4, gap = 0.012, ph = (S - 2 * bw - (n - 1) * gap) / n;   // planks between the top and bottom frame battens
  let sd = seed * 10;
  const face = (rotY) => { const R = new THREE.Matrix4().makeRotationY(rotY), h = S / 2 - pt / 2 - 0.004;
    for (let i = 0; i < n; i++) { const y = bw + ph / 2 + i * (ph + gap); board(B, S - 0.01, ph, pt, R.clone().multiply(M(0, y, h)), { tint, seed: sd++, r: 0.004, grain: 'x' }); }
    // frame: top + bottom battens, and corner battens (only on front/back faces so corners interleave)
    for (const y of [bw / 2, S - bw / 2]) board(B, S + 0.004, bw, bt, R.clone().multiply(M(0, y, h + pt / 2 + bt / 2 - 0.004)), { tint: shadeHex(tint, 0.86), seed: sd++, r: 0.007, grain: 'x' });
    for (const x of [-S / 2 + bw / 2, S / 2 - bw / 2]) board(B, bw, S - 2 * bw, bt, R.clone().multiply(M(x, S / 2, h + pt / 2 + bt / 2 - 0.004)), { tint: shadeHex(tint, 0.86), seed: sd++, r: 0.007, grain: 'y' });
    // diagonal brace
    const dl = Math.hypot(S - 2 * bw, S - 2 * bw) - bw * 0.7; board(B, dl, bw * 0.85, bt * 0.9, R.clone().multiply(M(0, S / 2, h + pt / 2 + bt / 2 - 0.004, 0, 0, Math.PI / 4)), { tint: shadeHex(tint, 0.92), seed: sd++, r: 0.006, grain: 'x' });
    // nails on battens
    const zN = h + pt / 2 + bt - 0.004; for (const x of [-S / 2 + bw / 2, S / 2 - bw / 2]) for (const y of [bw / 2, S - bw / 2, S * 0.38, S * 0.62]) { const p = V3(x, y, zN).applyMatrix4(R); rivet(B, p.x, p.y, p.z, 0.0065, V3(0, 0, 1).applyMatrix4(R), { tint: '#6a6a70' }); }
    for (const x of [-S * 0.2, S * 0.2]) for (const y of [bw / 2, S - bw / 2]) { const p = V3(x, y, zN).applyMatrix4(R); rivet(B, p.x, p.y, p.z, 0.0065, V3(0, 0, 1).applyMatrix4(R), { tint: '#6a6a70' }); } };
  for (let k = 0; k < 4; k++) face(k * Math.PI / 2);
  // lid boards (along x) with two cleats
  for (let i = 0; i < n; i++) { const z = -S / 2 + 0.01 + (S - 0.02) / n * (i + 0.5); board(B, S - 0.004, pt, (S - 0.02) / n - gap, M(0, S - pt / 2, z), { tint: shadeHex(tint, 1.04), seed: sd++, r: 0.004, grain: 'x' }); }
  for (const x of [-S * 0.32, S * 0.32]) { board(B, bw, bt, S - 0.04, M(x, S + bt / 2 - 0.002, 0), { tint: shadeHex(tint, 0.86), seed: sd++, r: 0.007, grain: 'z' });
    for (let i = 0; i < n; i++) rivet(B, x, S + bt - 0.002, -S / 2 + 0.01 + (S - 0.02) / n * (i + 0.5), 0.0065, V3(0, 1, 0), { tint: '#6a6a70' }); }
  B.to(g);
  if (opts.mark !== false) { const st = new THREE.PlaneGeometry(S * 0.46, S * 0.46); vcol(st, '#ffffff'); const sb = new Bld(); sb.add(st, `stencil|${opts.mark || 'RUM'}`, M(0, S * 0.5, S / 2 + 0.002));
    sb.to(g, { cast: false }); g.children[g.children.length - 1].castShadow = false; }
  return finish(g, 'crate');
}

// cannon: a 6-pounder on a four-wheeled truck carriage; muzzle points +z; ~1.65 m long
export function cannon(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), tint = opts.carriage || WOOD.red, wr = 0.14, ay = wr;
  // cheeks: stepped brackets (extruded, bevelled), grain along the length
  const sh = new THREE.Shape(); const prof = [[-0.62, 0.2], [0.5, 0.2], [0.5, 0.5], [0.34, 0.5], [0.33, 0.465], [0.29, 0.445], [0.21, 0.445], [0.17, 0.465], [0.16, 0.5], [0.06, 0.5], [0.06, 0.43], [-0.16, 0.43], [-0.16, 0.36], [-0.38, 0.36], [-0.38, 0.29], [-0.62, 0.29]];
  prof.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y));
  for (const sx of [-1, 1]) { const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.075, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 4 });
    eg.translate(0, 0, -0.0375); eg.rotateY(-Math.PI / 2); eg.computeVertexNormals(); projUV(eg, 'z', 1, 0.33, sx + 4); vcol(eg, tint, 0.35);
    B.add(eg, 'wood', M(sx * 0.2, 0, 0)); }
  // axletrees, transom, bed, quoin
  for (const z of [0.36, -0.46]) board(B, 0.66, 0.1, 0.11, M(0, ay, z), { tint: shadeHex(tint, 0.9), seed: z > 0 ? 11 : 12, grain: 'x' });
  board(B, 0.33, 0.12, 0.1, M(0, 0.3, 0.38), { tint, seed: 13, grain: 'x' });
  board(B, 0.36, 0.04, 0.5, M(0, 0.24, -0.33), { tint: shadeHex(tint, 0.95), seed: 14, grain: 'z' });
  { const q = new THREE.Shape(); q.moveTo(-0.16, 0); q.lineTo(0.12, 0); q.lineTo(0.12, 0.09); q.lineTo(-0.16, 0.03); q.lineTo(-0.16, 0);
    const qg = new THREE.ExtrudeGeometry(q, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }); qg.translate(0, 0, -0.08); qg.rotateY(-Math.PI / 2); qg.computeVertexNormals(); projUV(qg, 'z', 1, 0.33, 15); vcol(qg, WOOD.oak, 0.3);
    B.add(qg, 'wood', M(0, 0.26, -0.33)); board(B, 0.05, 0.035, 0.03, M(0, 0.31, -0.48), { tint: WOOD.oak, seed: 16 }); }
  // trucks: solid wooden wheels (boarded faces), iron tyre, hub, linchpin
  const wk = `boards|${BASE.oak}|3|9`;
  for (const z of [0.36, -0.46]) for (const sx of [-1, 1]) { const x = sx * 0.315, R = z > 0 ? wr : wr - 0.012;
    const wg = new THREE.CylinderGeometry(R - 0.008, R - 0.008, 0.07, 20); vcol(wg, '#f0e0d0', 0, (xx, y) => Math.abs(y) > 0.03 ? 1 : 0.8); B.add(wg, wk, M(x, R, z, 0, 0, Math.PI / 2));
    const ty = lathe([[R - 0.012, -0.034], [R + 0.004, -0.03], [R + 0.004, 0.03], [R - 0.012, 0.034]], 22); scaleUV(ty, 4, 0.3); vcol(ty, '#687080'); B.add(ty, 'iron', M(x, R, z, 0, 0, Math.PI / 2));
    const hb = lathe([[0.05, 0], [0.045, 0.02], [0.03, 0.03], [0.0, 0.032]], 12); vcol(hb, '#707884'); B.add(hb, 'iron', M(x + sx * 0.035, R, z, 0, 0, -sx * Math.PI / 2));
    const ax = new THREE.CylinderGeometry(0.018, 0.018, 0.04, 8); vcol(ax, '#4a4e56'); B.add(ax, 'iron', M(x + sx * 0.07, R, z, 0, 0, Math.PI / 2));
    ironBox(B, 0.008, 0.05, 0.012, M(x + sx * 0.082, R, z)); }
  // ring bolts and eyebolts on the cheeks for the tackle
  for (const sx of [-1, 1]) for (const z of [0.42, -0.5]) { const tg = new THREE.TorusGeometry(0.03, 0.007, 6, 14); vcol(tg, '#707884'); B.add(tg, 'iron', M(sx * 0.255, z > 0 ? 0.32 : 0.25, z, 0, Math.PI / 2, 0)); rivet(B, sx * 0.25, z > 0 ? 0.35 : 0.28, z, 0.012, V3(sx, 0, 0)); }
  for (const sx of [-1, 1]) for (const z of [-0.5, -0.27, -0.05, 0.25, 0.45]) rivet(B, sx * 0.25, z < -0.4 ? 0.25 : z < -0.1 ? 0.33 : 0.4, z, 0.011, V3(sx, 0, 0));
  // barrel: lathe along +y, then laid along +z. Breech at y=0, muzzle at y=1.28
  const by = 0.52, bz = -0.46;
  const pr = [[0.0, -0.075], [0.04, -0.072], [0.05, -0.05], [0.045, -0.03], [0.026, -0.02], [0.026, 0.0], [0.12, 0.0], [0.15, 0.015], [0.152, 0.04], [0.143, 0.045], [0.143, 0.22], [0.155, 0.23], [0.155, 0.27], [0.138, 0.28],
    [0.132, 0.5], [0.142, 0.51], [0.142, 0.545], [0.124, 0.555], [0.112, 0.95], [0.12, 0.96], [0.12, 0.99], [0.108, 1.0], [0.1, 1.13], [0.115, 1.2], [0.13, 1.24], [0.13, 1.27], [0.11, 1.285], [0.05, 1.285], [0.05, 1.24]];
  const bl = lathe(pr, 28); scaleUV(bl, 3, 4); vcol(bl, '#687890', 0, (x, y) => (y > 1.25 ? 1.25 : 1)); B.add(bl, 'iron', M(0, by, bz, Math.PI / 2));
  const knob = new THREE.SphereGeometry(0.05, 14, 10); vcol(knob, '#6a7a92'); B.add(knob, 'iron', M(0, by, bz - 0.1));
  const bore = new THREE.CircleGeometry(0.05, 16); vcol(bore, '#0c0806'); B.add(bore, 'dark', M(0, by, bz + 1.245));
  // vent (touch hole) with a little dished patch
  rivet(B, 0, by + 0.152, bz + 0.12, 0.018, V3(0, 1, 0), { tint: '#3a3d44' });
  // trunnions + cap squares
  for (const sx of [-1, 1]) { const tg = new THREE.CylinderGeometry(0.042, 0.042, 0.12, 12); vcol(tg, '#687890'); B.add(tg, 'iron', M(sx * 0.17, by - 0.02, 0.25, 0, 0, Math.PI / 2));
    const cs = new THREE.TorusGeometry(0.05, 0.012, 5, 12, Math.PI); scaleUV(cs, 2, 1); vcol(cs, '#707884'); B.add(cs, 'iron', M(sx * 0.2, by - 0.03, 0.25, 0, Math.PI / 2, 0));
    ironBox(B, 0.09, 0.012, 0.03, M(sx * 0.2, 0.505, 0.33)); ironBox(B, 0.09, 0.012, 0.03, M(sx * 0.2, 0.505, 0.17));
    rivet(B, sx * 0.2, 0.511, 0.33, 0.01, V3(0, 1, 0)); rivet(B, sx * 0.2, 0.511, 0.17, 0.01, V3(0, 1, 0)); }
  B.to(g); return finish(g, 'cannon');
}

// rope coil: flat Flemish coil ~0.7 m across with a whipped loose end trailing out
export function ropeCoil(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), rr = opts.radius ?? 0.026, turns = opts.turns ?? 5.5, R0 = 0.07, R1 = opts.size ? opts.size / 2 - rr : 0.33, r = K.rng(opts.seed ?? 4);
  const pts = []; const N = Math.round(turns * 24);
  for (let i = 0; i <= N; i++) { const t = i / N, a = t * turns * TAU, R = R0 + (R1 - R0) * t + (r() - 0.5) * 0.006; pts.push([Math.cos(a) * R, rr + (i < 10 ? (10 - i) * 0.004 : 0), Math.sin(a) * R]); }
  // the tail: leaves the outer turn tangentially and snakes across the deck
  const aE = turns * TAU, tx = -Math.sin(aE), tz = Math.cos(aE), nx = Math.cos(aE), nz = Math.sin(aE), E = pts[pts.length - 1];
  for (const [d, o] of [[0.12, 0.03], [0.26, 0.09], [0.42, 0.12], [0.58, 0.08], [0.72, 0.1]]) pts.push([E[0] + tx * d + nx * o, rr, E[2] + tz * d + nz * o]);
  const curve = tube(B, pts, rr, 'rope', { segs: N * 3 + 40, radial: 9, tint: opts.color || '#d8c49c' });
  // whipping and frayed tip at the end
  const end = curve.getPoint(1), dir = curve.getTangent(1); const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir);
  const wh = new THREE.CylinderGeometry(rr * 1.08, rr * 1.08, 0.04, 10); vcol(wh, '#8a6a44'); B.add(wh, 'rope', new THREE.Matrix4().compose(end.clone().addScaledVector(dir, -0.03), q, V3(1, 1, 1)));
  const fr = new THREE.ConeGeometry(rr * 1.3, 0.05, 9, 1, true); vcol(fr, '#d8c08c'); B.add(fr, 'rope', new THREE.Matrix4().compose(end.clone().addScaledVector(dir, 0.02), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0))), V3(1, 1, 1)));
  B.to(g); return finish(g, 'ropeCoil');
}

// hanging ship's lantern, origin at the hook (top); hangs down to y = -0.47
export function lantern(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), ir = opts.iron || '#5a626e', hw = 0.095, top = -0.215, bot = -0.43;
  const glass = STD({ color: '#fff4dc', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, emissive: '#ffb456', emissiveIntensity: 0, envMapIntensity: 1.5, depthWrite: false, vertexColors: true });
  const flame = STD({ color: '#ffe2a0', emissive: '#ffa53a', emissiveIntensity: 1.2, roughness: 1, vertexColors: true });
  const tg = new THREE.TorusGeometry(0.028, 0.0065, 6, 16); vcol(tg, ir); B.add(tg, 'iron', M(0, -0.03, 0));
  const ch = lathe([[0.02, -0.12], [0.024, -0.118], [0.024, -0.064], [0.014, -0.058], [0.0, -0.058]], 12); vcol(ch, ir); B.add(ch, 'iron');
  // pyramid cap with a flared skirt
  const cap = lathe([[0.135, -0.21], [0.138, -0.2], [0.122, -0.19], [0.03, -0.12], [0.0, -0.118]], 4); scaleUV(cap, 2, 1); vcol(cap, ir); B.add(cap, 'iron', M(0, 0, 0, 0, Math.PI / 4));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; rivet(B, Math.sin(a) * 0.06, -0.165, Math.cos(a) * 0.06, 0.007, V3(Math.sin(a), 0.8, Math.cos(a))); }
  ironBox(B, 2 * hw + 0.03, 0.022, 2 * hw + 0.03, M(0, top, 0), { tint: ir });
  ironBox(B, 2 * hw + 0.035, 0.03, 2 * hw + 0.035, M(0, bot, 0), { tint: ir });
  const foot = lathe([[0.0, bot - 0.05], [0.05, bot - 0.05], [0.07, bot - 0.03], [0.09, bot - 0.015]], 4); vcol(foot, ir); B.add(foot, 'iron', M(0, 0, 0, 0, Math.PI / 4));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) ironBox(B, 0.018, top - bot, 0.018, M(x * hw, (top + bot) / 2, z * hw), { tint: ir });
  // wire guards across each pane (a cross) and a mid band
  for (let k = 0; k < 4; k++) { const R = new THREE.Matrix4().makeRotationY(k * Math.PI / 2), z = hw + 0.004;
    ironBox(B, 0.007, top - bot, 0.007, R.clone().multiply(M(0, (top + bot) / 2, z)), { tint: ir }); ironBox(B, 2 * hw, 0.007, 0.007, R.clone().multiply(M(0, (top + bot) / 2, z)), { tint: ir }); }
  // candle on a dish
  const dish = lathe([[0.0, bot + 0.015], [0.04, bot + 0.015], [0.045, bot + 0.03]], 12); vcol(dish, '#c9963a'); B.add(dish, 'brass');
  const cd = lathe([[0.0, bot + 0.015], [0.022, bot + 0.015], [0.022, bot + 0.095], [0.016, bot + 0.1], [0.004, bot + 0.098], [0.0, bot + 0.1]], 12); vcol(cd, '#ffffff'); B.add(cd, 'wax');
  const fl = lathe([[0.0, 0], [0.011, 0.008], [0.012, 0.018], [0.006, 0.034], [0.0, 0.045]], 10); vcol(fl, '#ffffff'); B.add(fl, flame, M(0, bot + 0.102, 0));
  const gl = new THREE.BoxGeometry(2 * hw - 0.006, top - bot - 0.02, 2 * hw - 0.006); vcol(gl, '#ffffff'); B.add(gl, glass, M(0, (top + bot) / 2, 0));
  B.to(g); for (const m of g.children) if (m.material === glass) { m.castShadow = false; m.renderOrder = 2; }
  const light = new THREE.PointLight('#ffb050', 0, opts.distance ?? 8, 1.6); light.position.set(0, bot + 0.13, 0); g.add(light);
  g.userData.light = light; g.userData.glow = [glass, flame]; return finish(g, 'lantern');
}

// wooden bucket (~0.34 m) with two iron hoops and a rope handle; opts.water true shows water inside
export function bucket(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), H = 0.32, rb = 0.135, rt = 0.165, rad = (y) => rb + (rt - rb) * y / H;
  staves(B, { H, rad, n: 14, thick: 0.018, gap: 0.05, tint: opts.wood || WOOD.warm, seed: opts.seed ?? 8, hseg: 4, inner: 0.55 });
  for (const y of [0.05, 0.27]) hoop(B, rad, y, 0.03, { rivets: 5, rr: 0.006 });
  const bt = new THREE.CylinderGeometry(rb - 0.012, rb - 0.012, 0.02, 20); vcol(bt, WOOD.dark, 0, () => 0.6); B.add(bt, 'wood', M(0, 0.03, 0));
  // two lugs (taller staves) with holes for the handle
  for (const sx of [-1, 1]) { board(B, 0.05, 0.08, 0.022, M(sx * (rt + 0.002), H + 0.025, 0, 0, Math.PI / 2, 0), { tint: opts.wood || WOOD.warm, seed: sx + 20 });
    const hole = new THREE.CircleGeometry(0.011, 10); vcol(hole, '#100804'); B.add(hole, 'dark', M(sx * (rt + 0.0135), H + 0.04, 0, 0, sx * Math.PI / 2)); }
  const hp = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; hp.push([-Math.cos(a) * (rt + 0.02), H + 0.04 + Math.sin(a) * 0.2, 0]); }
  hp[0][0] = -(rt + 0.03); hp[12][0] = rt + 0.03; tube(B, hp, 0.011, 'rope', { segs: 40, radial: 7, tint: '#d9bd88', uvLen: 0.07 });
  for (const sx of [-1, 1]) { const kn = new THREE.SphereGeometry(0.018, 8, 6); vcol(kn, '#d0b07a'); B.add(kn, 'rope', M(sx * (rt + 0.04), H + 0.04, 0)); }
  if (opts.water) { const w = new THREE.CircleGeometry(rad(H * 0.8) - 0.01, 24); vcol(w, '#ffffff'); B.add(w, 'water', M(0, H * 0.8, 0, -Math.PI / 2)); }
  B.to(g); return finish(g, 'bucket');
}

// mop: rope head on the deck, ~1.55 m pole leaning by opts.lean radians (toward -z), opts.lean 0 stands upright
export function mop(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), lean = opts.lean ?? 0.32, r = K.rng(opts.seed ?? 6), L = 1.5;
  const hy = 0.14, piv = V3(0, hy, 0), up = V3(0, Math.cos(lean), -Math.sin(lean));
  const P = new THREE.Matrix4().compose(piv, new THREE.Quaternion().setFromEuler(new THREE.Euler(-lean, 0, 0)), V3(1, 1, 1));
  const pole = new THREE.CylinderGeometry(0.017, 0.02, L, 10, 1); projUV(pole, 'y', 1, 0.33, 2); vcol(pole, WOOD.grey); B.add(pole, 'wood', P.clone().multiply(M(0, L / 2 + 0.02, 0)));
  const cap = new THREE.SphereGeometry(0.022, 10, 6); vcol(cap, WOOD.dark); B.add(cap, 'wood', P.clone().multiply(M(0, L + 0.02, 0)));
  // binding: a few turns of tarred twine round the head
  const bind = new THREE.CylinderGeometry(0.04, 0.045, 0.07, 14); scaleUV(bind, 3, 1); vcol(bind, '#7a5a38'); B.add(bind, 'rope', P.clone().multiply(M(0, 0.03, 0)));
  const ring = new THREE.TorusGeometry(0.044, 0.006, 6, 16); vcol(ring, '#6a7280'); B.add(ring, 'iron', P.clone().multiply(M(0, 0.06, 0, Math.PI / 2)));
  // strands: from inside the binding, splaying out onto the deck
  const n = opts.strands ?? 22;
  for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.2, R = 0.2 + r() * 0.1, o = V3(Math.cos(a) * 0.025, -0.01, Math.sin(a) * 0.025).applyMatrix4(P);
    const m1 = V3(Math.cos(a) * 0.1, 0.06 + r() * 0.02, Math.sin(a) * 0.1), m2 = V3(Math.cos(a + 0.15) * R * 0.8, 0.02, Math.sin(a + 0.15) * R * 0.8), e = V3(Math.cos(a + 0.3) * R, 0.012, Math.sin(a + 0.3) * R);
    tube(B, [[o.x, o.y, o.z], [m1.x, m1.y, m1.z], [m2.x, m2.y, m2.z], [e.x, e.y, e.z]], 0.012, 'rope', { segs: 10, radial: 5, tint: r() < 0.5 ? '#c8b48e' : '#b8a47e', uvLen: 0.08 }); }
  B.to(g); return finish(g, 'mop');
}

// cannonballs: pyramid stack in a low wooden frame (opts.n balls per side of the base, default 3)
export function cannonballs(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), n = opts.n ?? 3, br = opts.r ?? 0.05, d = br * 2.02, fw = 0.045, inner = n * d + 0.01;
  for (let k = 0; k < 4; k++) { const R = new THREE.Matrix4().makeRotationY(k * Math.PI / 2); board(B, inner + 2 * fw, 0.06, fw, R.clone().multiply(M(0, 0.03, inner / 2 + fw / 2)), { tint: WOOD.dark, seed: 40 + k, grain: 'x', r: 0.008 });
    for (const x of [-inner / 2 - fw / 2, inner / 2 + fw / 2]) rivet(B, ...V3(x, 0.03, inner / 2 + fw + 0.001).applyMatrix4(R).toArray(), 0.006, V3(0, 0, 1).applyMatrix4(R)); }
  const sg = new THREE.SphereGeometry(br, 14, 10); const r = K.rng(5);
  for (let L = 0; L < n; L++) { const m = n - L, y = br + L * d * Math.SQRT1_2 + 0.004; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const s = sg.clone(); projUV(s, 'x', 0.25, 0.25, L * 9 + i * 3 + j); vcol(s, '#56606e', 0, () => 0.85 + r() * 0.3);
    B.add(s, 'iron', M((i - (m - 1) / 2) * d, y, (j - (m - 1) / 2) * d, r() * 3, r() * 3)); } }
  B.to(g); return finish(g, 'cannonballs');
}

// tankard (~0.14 m), wooden staves, iron bands, wooden handle; opts.foam (default true) shows ale and a foam head
export function tankard(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), H = 0.14, rb = 0.047, rt = 0.041, rad = (y) => rb + (rt - rb) * y / H;
  staves(B, { H, rad, n: 10, thick: 0.007, gap: 0.04, tint: opts.wood || WOOD.warm, seed: opts.seed ?? 12, hseg: 3, inner: 0.55, grime: 0.03 });
  for (const [y, w] of [[0.012, 0.016], [0.07, 0.012], [0.126, 0.016]]) hoop(B, rad, y, w, { t: 0.004, rivets: 0, segs: 24 });
  const bt = new THREE.CylinderGeometry(rb - 0.004, rb - 0.004, 0.012, 16); vcol(bt, WOOD.dark); B.add(bt, 'wood', M(0, 0.008, 0));
  // handle: thick wooden D with iron straps where it meets the body
  const hp = [[rb - 0.004, 0.118, 0], [rb + 0.026, 0.118, 0], [rb + 0.042, 0.09, 0], [rb + 0.04, 0.05, 0], [rb + 0.022, 0.028, 0], [rb - 0.004, 0.026, 0]];
  tube(B, hp, 0.0085, 'wood', { segs: 24, radial: 8, tint: WOOD.warm, uvLen: 0.5 });
  for (const y of [0.118, 0.026]) ironBox(B, 0.018, 0.014, 0.022, M(rad(y) + 0.006, y, 0));
  if (opts.foam !== false) { const ale = new THREE.CircleGeometry(rt - 0.006, 18); vcol(ale, '#ffffff'); B.add(ale, 'ale', M(0, H - 0.012, 0, -Math.PI / 2));
    const fm = lathe([[0.0, 0.018], [0.016, 0.016], [0.03, 0.01], rt - 0.002 > 0 ? [rt + 0.002, 0.002] : [0.03, 0], [rt - 0.004, -0.006]].reverse(), 18); vcol(fm, '#ffffff'); B.add(fm, 'foam', M(0, H - 0.004, 0)); }
  B.to(g); return finish(g, 'tankard');
}

// cutlass: origin at the grip centre, blade along +y (~0.86 m overall), brass shell guard and knuckle bow, edge faces +z
export function cutlass(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group();
  const grip = lathe([[0.0, -0.056], [0.0125, -0.056], [0.0145, -0.02], [0.0145, 0.02], [0.0125, 0.056], [0.0, 0.056]], 12); vcol(grip, '#ffffff'); B.add(grip, 'grip');
  const pom = lathe([[0.0, -0.1], [0.012, -0.098], [0.02, -0.088], [0.022, -0.075], [0.017, -0.064], [0.014, -0.056], [0.0, -0.056]], 14); vcol(pom, '#ffffff'); B.add(pom, 'brass');
  // shell guard: a dished oval plate + ferrule
  const shell = lathe([[0.0, 0.07], [0.04, 0.068], [0.056, 0.06], [0.06, 0.052], [0.056, 0.05], [0.0, 0.058]], 18); scaleUV(shell, 2, 1); vcol(shell, '#ffffff'); B.add(shell, 'brass', M(0, 0, 0.012, 0, 0, 0, [0.62, 1, 1]));
  const fer = new THREE.CylinderGeometry(0.016, 0.016, 0.016, 12); vcol(fer, '#ffffff'); B.add(fer, 'brass', M(0, 0.074, 0));
  // knuckle bow from the shell's front edge round to the pommel
  tube(B, [[0, 0.058, 0.064], [0, 0.03, 0.078], [0, -0.02, 0.074], [0, -0.06, 0.05], [0, -0.078, 0.018]], 0.0065, 'brass', { segs: 24, radial: 7, uvLen: 0.2 });
  // blade: curved, wide back, clipped point; extruded thin with a bevel for the edge highlight
  const sh = new THREE.Shape(), y0 = 0.075, y1 = 0.79, cv = (y) => -0.12 * Math.pow((y - y0) / (y1 - y0), 2), wdt = (y) => 0.048 - 0.01 * (y - y0) / (y1 - y0);
  const N = 14; sh.moveTo(cv(y0) - 0.012, y0);
  for (let i = 0; i <= N; i++) { const y = y0 + (y1 - y0) * i / N; sh.lineTo(cv(y) - 0.012, y); }                         // spine (back)
  sh.lineTo(cv(y1) - 0.006, y1 + 0.03); sh.lineTo(cv(y1) + wdt(y1) * 0.55, y1 - 0.01);                                     // clipped point
  for (let i = N; i >= 0; i--) { const y = y0 + (y1 - y0) * i / N; sh.lineTo(cv(y) - 0.012 + wdt(y), y); }                // edge
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.004, bevelSegments: 1, curveSegments: 2 });
  bg.translate(0, 0, -0.0015); bg.rotateY(-Math.PI / 2); bg.computeVertexNormals(); scaleUV(bg, 4, 4); vcol(bg, '#ffffff', 0.35, (x, y, z) => 0.8 + 0.2 * Math.min(1, Math.max(0, (z - cv(y) + 0.012) / 0.04))); B.add(bg, 'steel', M(0, 0, 0.012));
  // fuller: a dark groove line near the spine
  const fu = new THREE.PlaneGeometry(0.004, 0.46); vcol(fu, '#2a2e34');
  for (const sx of [-1, 1]) { const fy = y0 + 0.26; B.add(fu.clone(), 'paint', M(sx * 0.0032, fy, cv(fy) - 0.0, 0, sx * Math.PI / 2, -0.06)); }
  B.to(g); return finish(g, 'cutlass');
}

// spyglass: brass draw tubes and a leather-covered main barrel, ~0.45 m along +z, origin at the middle
export function spyglass(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), ext = opts.extended ?? 1;
  const e = (z) => z;   // profile along +y then laid onto +z
  const pr = [[0.0, -0.225], [0.012, -0.225], [0.016, -0.222], [0.017, -0.205], [0.019, -0.2], [0.019, -0.19], [0.0185, -0.185],
    [0.0185, -0.13], [0.023, -0.127], [0.023, -0.115], [0.0225, -0.11], [0.0225, -0.04], [0.028, -0.037], [0.03, -0.03], [0.03, -0.012], [0.0285, -0.008],
    [0.0285, 0.185], [0.033, 0.19], [0.034, 0.2], [0.032, 0.205], [0.032, 0.215], [0.035, 0.218], [0.035, 0.225], [0.027, 0.226], [0.027, 0.222]];
  const bl = lathe(pr.map(([r, y]) => [r, e(y)]), 24); scaleUV(bl, 2, 3); vcol(bl, '#e6d6b8'); B.add(bl, 'brass', M(0, 0, 0, Math.PI / 2));
  const lth = new THREE.CylinderGeometry(0.0315, 0.0315, 0.17, 24, 1, true); scaleUV(lth, 2, 1, false, 0.25); vcol(lth, '#ffffff'); B.add(lth, 'leather', M(0, 0, 0.09, Math.PI / 2));
  for (const z of [0.004, 0.176]) { const rg = lathe([[0.0305, z - 0.006], [0.0335, z - 0.003], [0.0335, z + 0.003], [0.0305, z + 0.006]], 24); vcol(rg, '#ffffff'); B.add(rg, 'brass', M(0, 0, 0, Math.PI / 2)); }
  const lo = new THREE.CircleGeometry(0.027, 18); vcol(lo, '#ffffff'); B.add(lo, 'lens', M(0, 0, 0.2235));
  const li = new THREE.CircleGeometry(0.008, 12); vcol(li, '#ffffff'); B.add(li, 'lens', M(0, 0, -0.2255, 0, Math.PI, 0));
  B.to(g); g.scale.z = ext; return finish(g, 'spyglass');
}

// rum bottle: green "onion" glass bottle with dark rum inside, cork and a tied string; ~0.29 m
export function bottle(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), fill = opts.fill ?? 0.6;
  const pr = [[0.0, 0.018], [0.03, 0.012], [0.05, 0.002], [0.068, 0.012], [0.078, 0.04], [0.078, 0.08], [0.07, 0.11], [0.052, 0.14], [0.03, 0.165], [0.019, 0.185], [0.017, 0.24], [0.019, 0.252], [0.022, 0.255], [0.022, 0.262], [0.018, 0.266], [0.016, 0.268]];
  const gl = lathe(pr, 24); vcol(gl, '#ffffff', 0, (x, y) => (y < 0.02 ? 0.75 : 1)); B.add(gl, 'bottle');
  const ly = 0.01 + 0.13 * fill, inner = pr.filter(([, y]) => y < ly && y > 0.005).map(([r, y]) => [Math.max(0, r - 0.006), y]); inner.push([0.0, ly]);
  const lq = lathe([[0, 0.016], ...inner.slice(1)], 20); vcol(lq, '#ffffff'); B.add(lq, 'rum');
  const ck = new THREE.CylinderGeometry(0.0175, 0.0145, 0.04, 12); scaleUV(ck, 1, 0.5); vcol(ck, '#ffffff'); B.add(ck, 'cork', M(0, 0.275, 0));
  const tg = new THREE.TorusGeometry(0.0205, 0.0025, 5, 16); vcol(tg, '#d8c49a'); B.add(tg, 'rope', M(0, 0.25, 0, Math.PI / 2));
  B.to(g); for (const m of g.children) if (m.material === mat('bottle')) { m.renderOrder = 2; m.castShadow = true; }
  return finish(g, 'bottle');
}

// sea chest with a domed lid, iron straps, corner caps, lock plate and side handles; opts.open 0..1, opts.gold (default true)
export function chest(T3, opts = {}) {
  init(T3); const B = new Bld(), LB = new Bld(), g = new THREE.Group(), W = 0.9, D = 0.55, H = 0.42, t = 0.035, ir = '#626a76', wd = opts.wood || BASE.chest;
  const bk = `boards|${wd}|3|${opts.seed ?? 21}`;
  const wall = (w, h, d, m) => { const gg = new THREE.BoxGeometry(w, h, d); vcol(gg, '#f2e4d6', 0, () => 1); B.add(gg, bk, m); };
  wall(W, H, t, M(0, H / 2, D / 2 - t / 2)); wall(W, H, t, M(0, H / 2, -D / 2 + t / 2)); wall(D - 2 * t, H, t, M(W / 2 - t / 2, H / 2, 0, 0, Math.PI / 2)); wall(D - 2 * t, H, t, M(-W / 2 + t / 2, H / 2, 0, 0, Math.PI / 2));
  const fl = new THREE.BoxGeometry(W - 2 * t, 0.03, D - 2 * t); vcol(fl, '#806050'); B.add(fl, bk, M(0, 0.05, 0));
  // skirting plinth and top rim (wooden mouldings)
  board(B, W + 0.03, 0.05, D + 0.03, M(0, 0.025, 0), { tint: shadeHex(wd, 0.8), seed: 61, r: 0.012 });
  // iron: corner caps, vertical straps, top edge band, lock plate, handles
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { ironBox(B, 0.08, H - 0.04, 0.008, M(sx * (W / 2 - 0.035), H / 2 + 0.02, sz * (D / 2 + 0.004)), { tint: ir }); ironBox(B, 0.008, H - 0.04, 0.08, M(sx * (W / 2 + 0.004), H / 2 + 0.02, sz * (D / 2 - 0.035)), { tint: ir });
    for (const y of [0.1, H - 0.05]) { rivet(B, sx * (W / 2 - 0.035), y, sz * (D / 2 + 0.008), 0.008, V3(0, 0, sz)); rivet(B, sx * (W / 2 + 0.008), y, sz * (D / 2 - 0.035), 0.008, V3(sx, 0, 0)); } }
  for (const x of [-0.24, 0.24]) for (const sz of [-1, 1]) { ironBox(B, 0.055, H - 0.06, 0.008, M(x, H / 2 + 0.02, sz * (D / 2 + 0.004)), { tint: ir }); for (const y of [0.12, 0.24, 0.36]) rivet(B, x, y, sz * (D / 2 + 0.008), 0.008, V3(0, 0, sz)); }
  ironBox(B, 0.1, 0.12, 0.012, M(0, H - 0.075, D / 2 + 0.006), { tint: '#5a5048' });
  const kh = new THREE.CircleGeometry(0.011, 10); vcol(kh, '#000000'); B.add(kh, 'dark', M(0, H - 0.075, D / 2 + 0.0125)); ironBox(B, 0.008, 0.022, 0.004, M(0, H - 0.092, D / 2 + 0.0125), { tint: '#120c08', key: 'dark' });
  for (const [x, y] of [[-0.035, H - 0.03], [0.035, H - 0.03], [-0.035, H - 0.12], [0.035, H - 0.12]]) rivet(B, x, y, D / 2 + 0.012, 0.007, V3(0, 0, 1));
  for (const sx of [-1, 1]) { ironBox(B, 0.012, 0.05, 0.1, M(sx * (W / 2 + 0.008), H * 0.66, 0), { tint: ir }); const hd = new THREE.TorusGeometry(0.045, 0.008, 6, 14, Math.PI); vcol(hd, ir); B.add(hd, 'iron', M(sx * (W / 2 + 0.03), H * 0.66 - 0.01, 0, 0, sx * Math.PI / 2, Math.PI)); }
  // gold heaped inside
  if (opts.gold !== false) { const gp = lathe([[0.0, 0.14], [0.12, 0.13], [0.2, 0.1], [0.24, 0.05], [0.25, 0.0]].reverse(), 20); scaleUV(gp, 3, 1.5); vcol(gp, '#ffffff'); B.add(gp, 'gold', M(0, H - 0.12, 0, 0, 0, 0, [1.55, 0.9, 0.92]));
    const cr = K.rng(77), coin = new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14); vcol(coin, '#ffffff');
    for (let i = 0; i < 46; i++) { const a = cr() * TAU, d = Math.sqrt(cr()), rx = Math.cos(a) * d * 0.25, rz = Math.sin(a) * d * 0.25, hh = 0.14 * 0.9 * (1 - d * d * 0.85);
      B.add(coin.clone(), 'coin', M(rx * 1.55, H - 0.12 + hh + 0.004, rz * 0.92, (cr() - 0.5) * 0.9, cr() * 3, (cr() - 0.5) * 0.9)); }
  }
  B.to(g);
  // lid: pivots on the back top edge
  const lid = new THREE.Group(); lid.position.set(0, H, -D / 2); g.add(lid); const R = D / 2, dome = 0.62;
  const lk = `boards|${wd}|5|${(opts.seed ?? 21) + 1}`;
  const shell = new THREE.CylinderGeometry(R, R, W, 24, 1, true, 0, Math.PI); scaleUV(shell, 1, 1, true); vcol(shell, '#f6e8da'); LB.add(shell, lk, M(0, 0, R, 0, 0, Math.PI / 2, [dome, 1, 1]));
  // the shell above is oriented along x; flatten the dome with y scale
  const capS = new THREE.Shape(); capS.absarc(0, 0, R, 0, Math.PI, false); capS.lineTo(-R, 0);
  for (const sx of [-1, 1]) { const cg = new THREE.ExtrudeGeometry(capS, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 12 }); cg.translate(0, 0, -0.015); projUV(cg, 'x', 1, 0.33, 70 + sx); vcol(cg, shadeHex(wd, 1.05), 0.3);
    LB.add(cg, 'wood', M(sx * (W / 2 - 0.015), 0, R, 0, Math.PI / 2, 0, [1, dome, 1])); }
  const inner = new THREE.CylinderGeometry(R - 0.03, R - 0.03, W - 0.06, 20, 1, true, 0, Math.PI); vcol(inner, '#3a2216'); LB.add(inner, 'dark', M(0, 0, R, 0, 0, Math.PI / 2, [dome, 1, 1]));
  for (const x of [-W / 2 + 0.035, -0.24, 0.24, W / 2 - 0.035]) { const sg = new THREE.CylinderGeometry(R + 0.006, R + 0.006, x * x > 0.1 ? 0.07 : 0.055, 24, 1, true, 0, Math.PI); scaleUV(sg, 3, 0.3); vcol(sg, ir); LB.add(sg, 'iron', M(x, 0, R, 0, 0, Math.PI / 2, [dome, 1, 1]));
    for (let k = 1; k < 6; k++) { const a = k / 6 * Math.PI; rivet(LB, x, Math.sin(a) * (R + 0.008) * dome, R - Math.cos(a) * (R + 0.008), 0.008, V3(0, Math.sin(a) / dome, -Math.cos(a))); } }
  for (const z of [0.004, 2 * R - 0.004]) ironBox(LB, W + 0.004, 0.03, 0.01, M(0, 0.015, z), { tint: ir });
  ironBox(LB, 0.05, 0.12, 0.012, M(0, -0.03, 2 * R + 0.008), { tint: ir }); const st = new THREE.TorusGeometry(0.014, 0.005, 5, 10); vcol(st, ir); LB.add(st, 'iron', M(0, -0.075, 2 * R + 0.016));
  LB.to(lid); lid.rotation.x = -(opts.open ?? 0) * 1.95; g.userData.lid = lid;
  return finish(g, 'chest');
}

// deck hatch grating 2.2 x 1.4 m with a raised coaming; dark hold glimpsed below the slats
export function grating(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), W = opts.w ?? 2.2, D = opts.d ?? 1.4, ch = 0.16, cw = 0.11, tint = opts.wood || WOOD.oak;
  board(B, W, ch, cw, M(0, ch / 2, D / 2 - cw / 2), { tint: shadeHex(tint, 0.9), seed: 80, r: 0.018 }); board(B, W, ch, cw, M(0, ch / 2, -D / 2 + cw / 2), { tint: shadeHex(tint, 0.9), seed: 81, r: 0.018 });
  board(B, cw, ch, D - 2 * cw + 0.002, M(W / 2 - cw / 2, ch / 2, 0), { tint: shadeHex(tint, 0.86), seed: 82, r: 0.018 }); board(B, cw, ch, D - 2 * cw + 0.002, M(-W / 2 + cw / 2, ch / 2, 0), { tint: shadeHex(tint, 0.86), seed: 83, r: 0.018 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rivet(B, sx * (W / 2 - cw / 2), ch + 0.001, sz * (D / 2 - cw / 2), 0.012, V3(0, 1, 0));
  const iw = W - 2 * cw, id = D - 2 * cw, pitch = 0.1, sw = 0.042, top = ch - 0.012;
  const hold = new THREE.PlaneGeometry(iw, id); vcol(hold, '#1a100a'); B.add(hold, 'dark', M(0, 0.004, 0, -Math.PI / 2));
  const nx = Math.round(iw / pitch), nz = Math.round(id / pitch);
  for (let i = 1; i < nx; i++) board(B, sw, 0.07, id, M(-iw / 2 + i * iw / nx, top - 0.035, 0), { tint, seed: 90 + i, r: 0.006, grain: 'z', edge: 0.3 });
  for (let j = 1; j < nz; j++) board(B, iw, 0.04, sw, M(0, top - 0.02 + 0.002, -id / 2 + j * id / nz), { tint: shadeHex(tint, 1.06), seed: 130 + j, r: 0.006, grain: 'x', edge: 0.3 });
  B.to(g); return finish(g, 'grating');
}

// capstan ~1 m tall: waisted drum with whelps, drumhead with bar holes, opts.bars (4) capstan bars ~0.8 m long each
export function capstan(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), tint = opts.wood || WOOD.warm, nb = opts.bars ?? 4, bl = opts.barLength ?? 0.8;
  // base step
  const base = lathe([[0.0, 0.0], [0.42, 0.0], [0.42, 0.07], [0.4, 0.09], [0.0, 0.09]].reverse().reverse(), 8); scaleUV(base, 3, 0.3); vcol(base, shadeHex(tint, 0.8));
  B.add(base, 'wood', M(0, 0, 0, 0, Math.PI / 8));
  // pawl ring with pawls
  const pr = lathe([[0.36, 0.09], [0.365, 0.1], [0.365, 0.12], [0.36, 0.13]], 28); scaleUV(pr, 6, 0.3); vcol(pr, '#6e7682'); B.add(pr, 'iron');
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; ironBox(B, 0.07, 0.03, 0.035, M(Math.sin(a) * 0.33, 0.11, Math.cos(a) * 0.33, 0, a + 0.4, 0), { tint: '#6a7280' }); }
  // barrel core (waisted)
  const core = lathe([[0.22, 0.09], [0.19, 0.25], [0.18, 0.45], [0.19, 0.62], [0.22, 0.72]], 16); scaleUV(core, 3, 2, true); vcol(core, shadeHex(tint, 0.92)); B.add(core, 'wood', M(0, 0, 0));
  // whelps: tapered ribs around the drum
  const nw = 6; for (let k = 0; k < nw; k++) { const a = k / nw * TAU; const sh = new THREE.Shape(); sh.moveTo(0, 0.1); sh.lineTo(0.12, 0.1); sh.lineTo(0.12, 0.14); sh.lineTo(0.07, 0.4); sh.lineTo(0.07, 0.58); sh.lineTo(0.1, 0.72); sh.lineTo(0, 0.72); sh.lineTo(0, 0.1);
    const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); wg.translate(0, 0, -0.045); wg.computeVertexNormals(); projUV(wg, 'y', 1, 0.33, 200 + k); vcol(wg, tint, 0.3);
    B.add(wg, 'wood', M(Math.sin(a) * 0.16, 0, Math.cos(a) * 0.16, 0, a - Math.PI / 2, 0));
    for (const y of [0.2, 0.62]) rivet(B, Math.sin(a) * (0.16 + (y < 0.3 ? 0.105 : 0.085)), y, Math.cos(a) * (0.16 + (y < 0.3 ? 0.105 : 0.085)), 0.01, V3(Math.sin(a), 0, Math.cos(a))); }
  // drumhead with iron bands and bar holes
  const hy0 = 0.72, hy1 = 0.92, hr = 0.3;
  const hd = lathe([[0.0, hy0], [hr - 0.02, hy0], [hr, hy0 + 0.02], [hr, hy1 - 0.02], [hr - 0.02, hy1], [0.0, hy1]], 24); scaleUV(hd, 3, 1); vcol(hd, tint, 0, (x, y) => (y > hy1 - 0.001 ? 1.08 : 1)); B.add(hd, 'wood');
  const topBoards = new THREE.CircleGeometry(hr - 0.02, 24); vcol(topBoards, '#f0e0cc'); B.add(topBoards, `boards|${BASE.oak}|4|33`, M(0, hy1 + 0.002, 0, -Math.PI / 2));
  for (const y of [hy0 + 0.03, hy1 - 0.03]) hoop(B, () => hr, y, 0.03, { rivets: 10, rr: 0.008 });
  const capg = lathe([[0.0, hy1], [0.1, hy1], [0.1, hy1 + 0.05], [0.08, hy1 + 0.07], [0.0, hy1 + 0.075]], 16); vcol(capg, '#585c64'); B.add(capg, 'iron');
  const holes = Math.max(nb, 4) * 2 > 8 ? Math.max(nb, 4) : 8;
  for (let k = 0; k < holes; k++) { const a = k / holes * TAU; const hg = new THREE.PlaneGeometry(0.06, 0.06); vcol(hg, '#0e0804'); B.add(hg, 'dark', M(Math.sin(a) * (hr + 0.002), (hy0 + hy1) / 2, Math.cos(a) * (hr + 0.002), 0, a, 0)); }
  for (let k = 0; k < nb; k++) { const a = k / nb * TAU; const bg = new THREE.CylinderGeometry(0.024, 0.03, bl, 8, 1); projUV(bg, 'y', 1, 0.33, 300 + k); vcol(bg, WOOD.oak, 0, () => 1);
    const m = new THREE.Matrix4().makeRotationY(a).multiply(M(0, (hy0 + hy1) / 2, hr + bl / 2 - 0.08, Math.PI / 2, 0, 0)); B.add(bg, 'wood', m);
    const tip = new THREE.SphereGeometry(0.025, 8, 5); vcol(tip, WOOD.oak); B.add(tip, 'wood', new THREE.Matrix4().makeRotationY(a).multiply(M(0, (hy0 + hy1) / 2, hr + bl - 0.08))); }
  B.to(g); return finish(g, 'capstan');
}

// ================================================================ EP023 additions (borrowed ammo, 1714) ===============
// rowboat, telescope, wineGlass, pewterCup, ruleBook, epaulette, captainBadge, quill, inkwell, hourglass, gavel,
// powderBarrel, cannonball, cannonballPile. Same rules as above: (THREE, opts) => Group, origin at the base centre on
// the floor unless noted, metres. Ricks props read big: hand props default to ~1.3-1.5x real size (opts.scale).
function xmat(key, make) { return C.mat[key] || (C.mat[key] = make()); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// rowing boat ~4.2 m, bow toward +x, origin at the waterline centre (y = 0 is the water surface; keel at -0.3).
// opts: { paint: '#2f6fa8' (lower hull), band: '#f2ece0' (upper strakes), wood, oars: 4 (0, 2 or 4), seed }
// userData.oars = [{ pivot, side, x }]: pivot Groups at the oarlocks (rotation order YXZ: y = sweep, x = blade dip).
// userData.row(t, { speed = 0.75 strokes/s, amp = 0.42 rad, phase = 0 }) animates all oars (catch, drive, lift, recover).
// userData.seats = [Vector3] thwart tops for sitting rowers (face -x, toward the stern); userData.bow / stern points.
export function rowboat(T3, opts = {}) {
  init(T3); const g = new THREE.Group(), B = new Bld(), L = 4.2, Bm = 0.78, KEEL = -0.3, TOP = 0.3, NX = 40, NV = 16, seed = opts.seed ?? 3;
  const hw = (x) => { const k = (x + L / 2) / L; if (k > 0.55) { const b = (k - 0.55) / 0.45; return Bm * Math.sqrt(Math.max(0, 1 - b * b)); } return Bm * (0.6 + 0.4 * Math.sin(k / 0.55 * Math.PI / 2)); };
  const sheer = (x) => { const k = (x + L / 2) / L; return 0.1 * Math.pow(2 * k - 1, 2) + (k > 0.5 ? 0.1 * Math.pow((k - 0.5) * 2, 3) : 0); };
  const hullGeo = (inset, flip) => { const pos = [], uv = [], idx = [];
    for (let i = 0; i <= NX; i++) { const x = -L / 2 + i / NX * L, w = Math.max(0.01, hw(x) - inset), top = TOP + sheer(x) - inset * 0.2, bot = KEEL + inset;
      for (let j = 0; j <= NV; j++) { const v = j / NV, th = (v - 0.5) * Math.PI, c = Math.cos(th), s = Math.sin(th);
        pos.push(x, top - (top - bot) * Math.pow(Math.abs(c), 0.55), w * Math.sign(s) * Math.pow(Math.abs(s), 0.45)); uv.push(x / 1.4, 1 - Math.abs(v - 0.5) * 2); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; flip ? idx.push(a, a + 1, b, b, a + 1, b + 1) : idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals(); return gg; };
  const paint = new THREE.Color(opts.paint || '#2f6fa8'), band = new THREE.Color(opts.band || '#f2ece0');
  const outer = hullGeo(0, false); { const p = outer.attributes.position, uv = outer.attributes.uv, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const v = uv.getY(i), c = v > 0.78 ? band : v > 0.72 ? new THREE.Color('#c8402e') : paint, k = v < 0.12 ? 0.85 : 1; col.set([c.r * k, c.g * k, c.b * k], i * 3); }
    outer.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  B.add(outer, `boards|#e8e0d0|9|${seed + 40}`, null, 'none');
  const inner = hullGeo(0.035, true); vcol(inner, '#e8c08a'); B.add(inner, `boards|${BASE.oak}|9|${seed + 41}`, null, 'none');
  // gunwale caps, stem, transom, keel strip
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 24; i++) { const x = -L / 2 + 0.02 + i / 24 * (L - 0.06); pts.push([x, TOP + sheer(x) + 0.015, s * (hw(x) - 0.01)]); } tube(B, pts, 0.03, 'wood', { segs: 48, radial: 6, tint: WOOD.dark }); }
  { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = L / 2 - 0.02 + Math.sin(t * Math.PI / 2) * 0.06; pts.push([x, KEEL + 0.02 + t * (TOP + sheer(L / 2) - KEEL + 0.08), 0]); } tube(B, pts, 0.035, 'wood', { segs: 16, radial: 6, tint: WOOD.dark }); }
  board(B, 0.06, TOP + sheer(-L / 2) - KEEL - 0.04, hw(-L / 2) * 2 - 0.02, M(-L / 2 + 0.02, (TOP + sheer(-L / 2) + KEEL) / 2 + 0.03, 0), { tint: WOOD.oak, seed: seed + 3, grain: 'z', r: 0.015 });
  board(B, L - 0.4, 0.05, 0.07, M(0.05, KEEL - 0.015, 0), { tint: WOOD.dark, seed: seed + 4, r: 0.01 });
  // ribs inside
  for (let i = 1; i < 9; i++) { const x = -L / 2 + i * L / 9.5, w = hw(x) - 0.05, top = TOP + sheer(x) - 0.02, pts = [];
    for (let j = 0; j <= 10; j++) { const th = (j / 10 - 0.5) * Math.PI, c = Math.cos(th), s = Math.sin(th); pts.push([x, top - (top - KEEL - 0.04) * Math.pow(Math.abs(c), 0.55), w * Math.sign(s) * Math.pow(Math.abs(s), 0.45)]); }
    tube(B, pts, 0.018, 'wood', { segs: 20, radial: 5, tint: WOOD.dark }); }
  // floorboards and thwarts
  board(B, L * 0.62, 0.025, 0.7, M(-0.1, KEEL + 0.1, 0), { tint: WOOD.warm, seed: seed + 5, r: 0.008 });
  const thx = [-1.15, -0.05, 1.0], seats = [];
  for (const x of thx) { const w = hw(x) * 2 - 0.08, y = TOP - 0.06 + sheer(x) * 0.5; board(B, 0.26, 0.04, w, M(x, y, 0), { tint: WOOD.oak, seed: seed + 6 + x * 3, grain: 'z', r: 0.01 }); seats.push(new THREE.Vector3(x, y + 0.02, 0)); }
  board(B, 0.5, 0.04, hw(-1.9) * 2 - 0.1, M(-1.85, TOP - 0.02 + sheer(-1.85) * 0.5, 0), { tint: WOOD.oak, seed: seed + 9, grain: 'z', r: 0.01 });   // stern sheets
  // oarlocks
  const lockX = [-0.55, 0.5].slice(0, Math.ceil((opts.oars ?? 4) / 2)), locks = [];
  for (const x of lockX) for (const s of [-1, 1]) { const y = TOP + sheer(x) + 0.03, z = s * (hw(x) - 0.01); const lg = lathe([[0.0, 0], [0.018, 0], [0.018, 0.04], [0.0, 0.04]], 8); vcol(lg, '#7a8494'); B.add(lg, 'iron', M(x, y, z));
    const fork = new THREE.TorusGeometry(0.035, 0.008, 5, 10, Math.PI); vcol(fork, '#7a8494'); B.add(fork, 'iron', M(x, y + 0.04, z, 0, 0, Math.PI)); locks.push([x, y + 0.05, z, s]); }
  // a coil of rope and a little anchor in the bow
  { const c = new THREE.TorusGeometry(0.12, 0.022, 6, 18); vcol(c, '#c8a46e'); B.add(c, 'rope', M(1.55, KEEL + 0.16, 0, Math.PI / 2)); const c2 = new THREE.TorusGeometry(0.09, 0.022, 6, 18); vcol(c2, '#b8945e'); B.add(c2, 'rope', M(1.55, KEEL + 0.2, 0.02, Math.PI / 2)); }
  B.to(g);
  if (opts.oars !== 0) { const oars = []; const OB = new Bld(), proto = new THREE.Group();
    const sh = new THREE.CylinderGeometry(0.022, 0.026, 2.5, 8); vcol(sh, '#e8c890'); OB.add(sh, 'wood', M(0, 0, 0.65, Math.PI / 2));
    const grip = new THREE.CylinderGeometry(0.026, 0.026, 0.22, 8); vcol(grip, '#9a6a40'); OB.add(grip, 'wood', M(0, 0, -0.5, Math.PI / 2));
    const blade = rbox(0.015, 0.16, 0.6, 0.006); projUV(blade, 'z', 1, 0.33, 7); vcol(blade, '#f2ece0', 0.2, (x, y, z) => (z > 0.18 ? 1 : 1)); OB.add(blade, 'wood', M(0, 0, 1.75, 0, 0, Math.PI / 2));
    const tip = rbox(0.017, 0.162, 0.12, 0.006); vcol(tip, opts.paint || '#2f6fa8'); OB.add(tip, 'paint', M(0, 0, 2.0, 0, 0, Math.PI / 2));
    const lth = new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8, 1, true); vcol(lth, '#ffffff'); OB.add(lth, 'leather', M(0, 0, 0.02, Math.PI / 2)); OB.to(proto);
    for (const [x, y, z, s] of locks) { const pv = new THREE.Group(); pv.position.set(x, y, z); pv.rotation.order = 'YXZ'; const o = proto.clone(); o.position.z = 0; pv.add(o); pv.userData.base = s > 0 ? 0 : Math.PI; pv.rotation.y = pv.userData.base; g.add(pv); oars.push({ pivot: pv, side: s, x }); }
    g.userData.oars = oars;
    g.userData.row = (t, { speed = 0.75, amp = 0.42, phase = 0 } = {}) => { for (const o of oars) { const p = (t * speed + phase) * Math.PI * 2, sw = Math.sin(p) * amp, inWater = Math.cos(p) > 0;
        o.pivot.rotation.y = o.pivot.userData.base + o.side * sw; o.pivot.rotation.x = inWater ? 0.27 : 0.27 - 0.2 * Math.min(1, -Math.cos(p) * 2.2); } };
    g.userData.row(0); }
  g.userData.seats = seats; g.userData.bow = new THREE.Vector3(L / 2, TOP + sheer(L / 2), 0); g.userData.stern = new THREE.Vector3(-L / 2, TOP + sheer(-L / 2), 0); g.userData.length = L;
  if (opts.scale) g.scale.setScalar(opts.scale); return finish(g, 'rowboat');
}

// naval telescope: the spyglass drawn out and scaled up (Ricks: props read big). opts.extended (1.35), opts.scale (1.35)
export function telescope(T3, opts = {}) { const g = spyglass(T3, { extended: opts.extended ?? 1.35 }); g.scale.multiplyScalar(opts.scale ?? 1.35); g.name = 'telescope'; return g; }

// wine glass (~0.17 m x scale 1.4): clear glass on a baluster stem, red wine (opts.fill 0..1, opts.wine colour)
export function wineGlass(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), fill = opts.fill ?? 0.6;
  const glass = xmat('glassClear', () => STD({ color: '#eef6ff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.35, envMapIntensity: 1.8, vertexColors: true, depthWrite: false }));
  const wine = xmat('wine' + (opts.wine || ''), () => STD({ color: opts.wine || '#b0182a', roughness: 0.15, emissive: '#4a0410', emissiveIntensity: 0.35, vertexColors: true }));
  const pr = [[0, 0], [0.034, 0], [0.036, 0.004], [0.01, 0.012], [0.006, 0.03], [0.011, 0.045], [0.006, 0.06], [0.006, 0.072], [0.018, 0.08], [0.036, 0.1], [0.042, 0.13], [0.04, 0.165], [0.037, 0.168]];
  const gg = lathe(pr, 24); vcol(gg, '#ffffff'); B.add(gg, glass);
  const ly = 0.08 + 0.08 * fill, rIn = (y) => (y < 0.1 ? 0.018 + (y - 0.08) * 0.9 : 0.034 + (y - 0.1) * 0.12) - 0.003;
  const wg = lathe([[0, 0.081], [rIn(0.09), 0.09], [rIn(0.1), 0.1], [rIn(ly), ly], [0, ly]], 20); vcol(wg, '#ffffff'); B.add(wg, wine);
  B.to(g); for (const m of g.children) if (m.material === glass) { m.renderOrder = 2; m.castShadow = false; }
  g.scale.setScalar(opts.scale ?? 1.4); g.userData.rim = new THREE.Vector3(0, 0.168, 0); return finish(g, 'wineGlass');
}
// pewter cup (~0.13 m x scale 1.4) with a scroll handle and wine inside
export function pewterCup(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), pw = '#c4ccd6';
  const pewter = xmat('pewter', () => STD({ map: tex('iron').map, normalMap: tex('iron').normalMap, vertexColors: true, metalness: 0.45, roughness: 0.38 }));
  const pr = [[0, 0], [0.05, 0], [0.052, 0.006], [0.044, 0.014], [0.04, 0.03], [0.041, 0.1], [0.046, 0.126], [0.048, 0.132], [0.043, 0.132], [0.038, 0.105], [0.036, 0.03], [0, 0.03]];
  const cg = lathe(pr, 24); vcol(cg, pw); B.add(cg, pewter);
  for (const y of [0.03, 0.1]) { const rg = new THREE.TorusGeometry(0.042, 0.004, 5, 24); vcol(rg, pw); B.add(rg, pewter, M(0, y, 0, Math.PI / 2)); }
  tube(B, [[0.04, 0.11, 0], [0.07, 0.112, 0], [0.085, 0.085, 0], [0.075, 0.05, 0], [0.042, 0.035, 0]], 0.007, pewter, { segs: 16, radial: 6, tint: pw });
  if (opts.wine !== false) { const w = new THREE.CircleGeometry(0.037, 20); vcol(w, '#ffffff'); B.add(w, xmat('wine', () => STD({ color: '#b0182a', roughness: 0.15, emissive: '#4a0410', emissiveIntensity: 0.35, vertexColors: true })), M(0, 0.112, 0, -Math.PI / 2)); }
  B.to(g); g.scale.setScalar(opts.scale ?? 1.4); return finish(g, 'pewterCup');
}

// rule book: a big open book (0.66 x 0.46 open) with painted pages (not blank). Origin at the spine, base on the surface,
// pages face +y, the top of the pages toward -z (read from +z). opts: { title: 'ARTICLES OF WAR', article: 'ARTICLE XI',
//   lines: ['Every captain', '*SHALL CHASE*', 'an enemy that runs,', 'however great.'] (one entry per printed line, *x* = big red
//   key line; every line is shrunk to fit inside the page frame), cover: '#7a2a22', scale: 1 }
export function ruleBook(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), pw = 0.3, ph = 0.44, cov = opts.cover || '#7a2a22';
  const title = opts.title || 'ARTICLES OF WAR', art = opts.article || 'ARTICLE XI', rule = (opts.lines || ['Every captain', '*SHALL CHASE*', 'an enemy that runs,', 'however great.']).join('|');
  const ruleLines = rule.split('|').map((t) => /^\*.*\*$/.test(t) ? { t: t.slice(1, -1), size: 84, wt: 900, red: true } : { t, size: 54, wt: 700 });
  const page = (left) => xmat('page' + left + title + rule, () => STD({ roughness: 0.92, vertexColors: true, map: canvasTex(512, 768, (x, w, h) => {
    x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, w, h); const gr = x.createLinearGradient(left ? w : 0, 0, left ? w - 90 : 90, 0); gr.addColorStop(0, 'rgba(150,110,60,.35)'); gr.addColorStop(1, 'rgba(150,110,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(190,150,90,${0.04 + Math.random() * 0.05})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 0, 7); x.fill(); }
    x.strokeStyle = '#8a2a22'; x.lineWidth = 4; x.strokeRect(34, 34, w - 68, h - 68); x.lineWidth = 1.5; x.strokeRect(44, 44, w - 88, h - 88);
    const lines = (y0, y1, wd = 1) => { x.fillStyle = 'rgba(40,30,30,.75)'; for (let y = y0; y < y1; y += 22) { let u = 64; while (u < w - 70) { const L = 14 + Math.random() * 40; if (u + L > w - 64) break; x.fillRect(u, y, L * wd, 5); u += L + 9; } } };
    x.fillStyle = '#2a1e1e'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (left) { x.font = '700 30px Georgia, serif'; x.fillText(title, w / 2, 90); x.fillStyle = '#8a2a22'; x.fillRect(w / 2 - 100, 116, 200, 4); lines(150, 420);
      x.fillStyle = '#b8262c'; x.beginPath(); x.arc(w / 2, 560, 70, 0, 7); x.fill(); x.fillStyle = '#e8b44c'; x.font = '900 70px Georgia, serif'; x.fillText('F4', w / 2, 562); lines(660, 720); }
    else { // the rule, laid out line by line inside the page frame (x 72..w-72), each line shrunk to fit; one big red key line
      const fit = (txt, size, wt, maxW) => { let f = size; do { x.font = `${wt} ${f}px Georgia, serif`; } while (x.measureText(txt).width > maxW && --f > 14); return f; };
      const maxW = w - 144; x.textAlign = 'center';
      x.fillStyle = '#8a2a22'; fit(art, 46, 800, maxW); x.fillText(art, w / 2, 104); x.fillRect(w / 2 - 90, 138, 180, 4);
      let y = 196; for (const L of ruleLines) { const f = fit(L.t, L.size || 54, L.wt || 700, maxW); const lh = f * 1.3; y += lh / 2; x.fillStyle = L.red ? '#b8262c' : '#1e1414'; x.fillText(L.t, w / 2, y); y += lh / 2 + 6; }
      x.fillStyle = '#8a2a22'; x.fillRect(72, y + 12, w - 144, 3); if (y + 50 < 680) lines(y + 50, 690); }
    x.fillStyle = 'rgba(40,30,30,.6)'; x.font = '600 22px Georgia, serif'; x.textAlign = 'center'; x.fillText(left ? '- 23 -' : '- 24 -', w / 2, h - 60); }) }));
  // covers (boards) slightly bigger than the pages, opened nearly flat
  for (const s of [-1, 1]) { const cg = rbox(pw + 0.025, 0.018, ph + 0.03, 0.006); projUV(cg, 'x', 0.3, 0.3, 3 + s); vcol(cg, cov, 0.25); B.add(cg, 'leather', M(s * (pw / 2 + 0.01), 0.009, 0, 0, 0, s * -0.04));
    for (const z of [-1, 1]) { const cn = new THREE.BoxGeometry(0.05, 0.02, 0.05); vcol(cn, '#e4b24a'); B.add(cn, 'brass', M(s * (pw + 0.005), 0.012 + Math.abs(s) * 0.01, z * (ph / 2 - 0.01), 0, Math.PI / 4)); } }
  // page blocks: curved top surfaces (rising from the outer edge toward the spine, dipping into the gutter)
  for (const s of [-1, 1]) { const pg = new THREE.PlaneGeometry(pw, ph, 18, 1).rotateX(-Math.PI / 2), P = pg.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = (s > 0 ? P.getX(i) + pw / 2 : pw / 2 - P.getX(i)) / pw; const y = 0.047 + 0.024 * Math.sin(Math.min(1, (1 - u) * 1.15) * Math.PI / 2) * (u > 0.08 ? 1 : u / 0.08) + (u < 0.06 ? -0.03 * (1 - u / 0.06) : 0); P.setX(i, P.getX(i) + s * pw / 2); P.setY(i, y); }
    pg.computeVertexNormals(); vcol(pg, '#ffffff'); B.add(pg, page(s < 0), null, 'none');
    const blk = rbox(pw - 0.01, 0.026, ph - 0.006, 0.004); vcol(blk, '#efe2c2'); B.add(blk, 'paint', M(s * pw / 2, 0.03, 0)); }
  // ribbon bookmark
  { const rb = new THREE.PlaneGeometry(0.025, 0.28, 1, 6), P = rb.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) / 0.28 + 0.5; P.setZ(i, (1 - v) * 0.0); } rb.rotateX(-Math.PI / 2); rb.translate(0.01, 0.062, ph / 2 + 0.1); vcol(rb, '#c8202c'); B.add(rb, xmat('ribbon', () => STD({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })), null, 'none'); }
  B.to(g); g.scale.setScalar(opts.scale ?? 1); return finish(g, 'ruleBook');
}

// epaulette: gold shoulder board with a crescent and bullion fringe. Origin at the inner (collar) end, the board runs
// along +x, fringe hangs -y; ~0.2 m long x opts.scale (default 1.6 to read on Ricks characters).
export function epaulette(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), gd = '#f2c24a';
  const gold = xmat('epGold', () => STD({ map: tex('brass').map, normalMap: tex('brass').normalMap, vertexColors: true, metalness: 0.3, roughness: 0.35, emissive: '#6a4400', emissiveIntensity: 0.25 }));
  const pad = new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24); vcol(pad, opts.cloth || '#1f2f6a'); B.add(pad, 'paint', M(0.09, 0.006, 0, 0, 0, 0, [2.0, 1, 1]));
  const edge = new THREE.TorusGeometry(0.05, 0.006, 5, 28); vcol(edge, gd); B.add(edge, gold, M(0.09, 0.012, 0, Math.PI / 2, 0, 0, [2.0, 1, 1]));
  const cres = new THREE.TorusGeometry(0.055, 0.016, 6, 20, Math.PI * 1.1); vcol(cres, gd); B.add(cres, gold, M(0.15, 0.014, 0, Math.PI / 2, 0, -Math.PI * 0.55));
  const btn = new THREE.SphereGeometry(0.012, 10, 6); vcol(btn, gd); B.add(btn, gold, M(0.012, 0.016, 0));
  for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.5 + i / 17 * Math.PI, x = 0.15 + Math.cos(a) * 0.06, z = Math.sin(a) * 0.06; const f = new THREE.CylinderGeometry(0.0065, 0.0065, 0.07, 6); vcol(f, i % 2 ? gd : '#e0a83a'); B.add(f, gold, M(x, -0.025, z, 0, 0, Math.cos(a) * 0.15)); }
  B.to(g); g.scale.setScalar(opts.scale ?? 1.6); return finish(g, 'epaulette');
}
// captain's badge: a gold 8-point star with a red enamel centre and a crown boss, hanging from a red-white ribbon bow.
// Origin at the ribbon top, faces +z; ~0.16 m tall x opts.scale (default 1.5). userData.sparkle = Vector3 for an fx sparkle.
export function captainBadge(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), gd = '#f2c24a';
  const gold = xmat('epGold', () => STD({ map: tex('brass').map, normalMap: tex('brass').normalMap, vertexColors: true, metalness: 0.3, roughness: 0.35, emissive: '#6a4400', emissiveIntensity: 0.25 }));
  const star = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.032 : 0.06; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); } star.closePath();
  const sg = new THREE.ExtrudeGeometry(star, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }); vcol(sg, gd); B.add(sg, gold, M(0, -0.1, 0));
  const en = new THREE.CylinderGeometry(0.024, 0.024, 0.008, 20); vcol(en, '#c8202c'); B.add(en, xmat('enamel', () => STD({ vertexColors: true, roughness: 0.2, metalness: 0.1 })), M(0, -0.1, 0.012, Math.PI / 2));
  const cr = new THREE.CylinderGeometry(0.012, 0.01, 0.012, 10); vcol(cr, gd); B.add(cr, gold, M(0, -0.096, 0.02, Math.PI / 2));
  const rib = new THREE.Shape(); rib.moveTo(-0.03, 0); rib.lineTo(0.03, 0); rib.lineTo(0.022, -0.05); rib.lineTo(-0.022, -0.05); rib.closePath();
  const rg = new THREE.ExtrudeGeometry(rib, { depth: 0.004, bevelEnabled: false }); vcol(rg, '#c8202c'); B.add(rg, 'paint', M(0, 0, 0));
  const st = new THREE.PlaneGeometry(0.012, 0.05); vcol(st, '#f6f2ea'); B.add(st, 'paint', M(0, -0.025, 0.0045));
  const ring = new THREE.TorusGeometry(0.007, 0.002, 5, 10); vcol(ring, gd); B.add(ring, gold, M(0, -0.054, 0.002));
  B.to(g); g.scale.setScalar(opts.scale ?? 1.5); g.userData.sparkle = new THREE.Vector3(0.03, -0.12, 0.03); return finish(g, 'captainBadge');
}

// quill pen: white goose feather (painted barbs, alpha cut) on a shaft; origin at the nib, quill rises along +y
// (opts.tilt rad leans it toward +x). ~0.3 m x opts.scale (1.3).
export function quill(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group();
  const fm = xmat('feather', () => STD({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, alphaTest: 0.5, map: canvasTex(128, 512, (x, w, h) => {
    x.fillStyle = '#fbf8f0'; x.beginPath(); x.moveTo(w / 2, h); x.bezierCurveTo(w * 0.05, h * 0.75, w * 0.02, h * 0.3, w * 0.42, 0); x.lineTo(w * 0.58, 0); x.bezierCurveTo(w * 0.98, h * 0.3, w * 0.9, h * 0.7, w / 2, h); x.fill();
    x.strokeStyle = 'rgba(180,180,200,.6)'; x.lineWidth = 1.5; for (let y = 20; y < h - 30; y += 9) { x.beginPath(); x.moveTo(w / 2, y + 12); x.lineTo(w * 0.12, y); x.moveTo(w / 2, y + 12); x.lineTo(w * 0.88, y); x.stroke(); }
    x.strokeStyle = '#d8d2c0'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 0); x.stroke(); }) }));
  const shaft = new THREE.CylinderGeometry(0.003, 0.005, 0.11, 6); vcol(shaft, '#efe6cc'); B.add(shaft, 'paint', M(0, 0.055, 0));
  const nib = new THREE.ConeGeometry(0.005, 0.02, 6); vcol(nib, '#2a2426'); B.add(nib, 'paint', M(0, -0.002, 0, Math.PI));
  const vane = new THREE.PlaneGeometry(0.06, 0.24, 1, 8), P = vane.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) / 0.24 + 0.5; P.setX(i, P.getX(i) + v * v * 0.03); P.setZ(i, Math.sin(v * 2) * 0.01); } vane.computeVertexNormals(); vcol(vane, '#ffffff'); B.add(vane, fm, M(0, 0.22, 0), 'none');
  B.to(g); const outer = new THREE.Group(); outer.add(g); g.rotation.z = -(opts.tilt ?? 0.3); outer.scale.setScalar(opts.scale ?? 1.3); outer.name = 'quill'; return outer;
}
// inkwell: squat glass pot of ink with a brass collar (~0.07 m x scale 1.3)
export function inkwell(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group();
  const pot = lathe([[0, 0], [0.04, 0], [0.045, 0.01], [0.045, 0.04], [0.03, 0.055], [0.018, 0.06], [0.018, 0.068], [0, 0.068]], 20); vcol(pot, '#3a3a5a'); B.add(pot, xmat('inkGlass', () => STD({ vertexColors: true, roughness: 0.08, metalness: 0.2, envMapIntensity: 1.5 })));
  const col = lathe([[0.019, 0.058], [0.024, 0.06], [0.024, 0.07], [0.019, 0.072]], 16); vcol(col, '#e4b24a'); B.add(col, 'brass');
  const tray = lathe([[0, 0], [0.07, 0], [0.075, 0.008], [0.07, 0.01], [0, 0.006]], 24); vcol(tray, '#c4ccd6'); B.add(tray, 'iron', M(0, -0.008, 0));
  B.to(g); g.scale.setScalar(opts.scale ?? 1.3); g.userData.mouth = new THREE.Vector3(0, 0.07, 0); return finish(g, 'inkwell');
}
// hourglass (~0.24 m x scale 1.2): wooden end plates, three turned posts, glass bulbs, sand (opts.k 0..1 = share run out)
export function hourglass(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), H = 0.24, k = opts.k ?? 0.4;
  for (const y of [0, H - 0.02]) { const p = new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20); vcol(p, WOOD.dark); B.add(p, 'wood', M(0, y + 0.01, 0)); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const po = lathe([[0, 0], [0.009, 0], [0.006, 0.05], [0.01, 0.1], [0.006, 0.15], [0.009, 0.2], [0, 0.2]], 8); vcol(po, WOOD.oak); B.add(po, 'wood', M(Math.cos(a) * 0.055, 0.02, Math.sin(a) * 0.055)); }
  const bulb = lathe([[0.004, 0.02], [0.03, 0.03], [0.044, 0.06], [0.03, 0.1], [0.005, 0.12], [0.03, 0.14], [0.044, 0.18], [0.03, 0.21], [0.004, 0.22]], 18); vcol(bulb, '#ffffff');
  B.add(bulb, xmat('glassClear', () => STD({ color: '#eef6ff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.35, envMapIntensity: 1.8, vertexColors: true, depthWrite: false })));
  const sand = xmat('sand', () => STD({ color: '#f0c878', roughness: 0.9, vertexColors: true }));
  const bot = lathe([[0, 0.022], [0.028, 0.03], [0.038 * Math.min(1, k + 0.3), 0.03 + 0.04 * k], [0, 0.03 + 0.05 * k]], 14); vcol(bot, '#ffffff'); B.add(bot, sand);
  const top = lathe([[0, 0.125], [0.03 * (1 - k) + 0.008, 0.14 + 0.03 * (1 - k)], [0, 0.14 + 0.04 * (1 - k)]], 14); vcol(top, '#ffffff'); B.add(top, sand);
  B.to(g); for (const m of g.children) if (m.material.transparent) { m.castShadow = false; m.renderOrder = 2; } g.scale.setScalar(opts.scale ?? 1.2); return finish(g, 'hourglass');
}
// judge's gavel lying on its sound block: head along x, handle along +z. opts.block (true). userData.grip = handle end.
export function gavel(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), r = 0.035, hy = (opts.block !== false ? 0.03 : 0) + r;
  if (opts.block !== false) { const bl = lathe([[0, 0], [0.085, 0], [0.09, 0.008], [0.09, 0.022], [0.08, 0.03], [0, 0.03]], 24); vcol(bl, WOOD.dark); B.add(bl, 'wood', M(-0.02, 0, -0.03)); }
  const head = lathe([[0, -0.075], [0.028, -0.075], [r, -0.065], [r, 0.065], [0.028, 0.075], [0, 0.075]], 16); vcol(head, '#b0703c'); B.add(head, 'wood', M(0, hy, 0, 0, 0, Math.PI / 2));
  for (const x of [-0.05, 0.05]) { const b = new THREE.TorusGeometry(r + 0.001, 0.004, 5, 16); vcol(b, '#e4b24a'); B.add(b, 'brass', M(x, hy, 0, 0, Math.PI / 2)); }
  const h = lathe([[0, 0], [0.01, 0], [0.013, 0.06], [0.011, 0.2], [0.016, 0.24], [0, 0.25]], 10); vcol(h, '#c08050'); B.add(h, 'wood', M(0, hy - 0.005, r * 0.6, Math.PI / 2 - 0.08));
  B.to(g); g.scale.setScalar(opts.scale ?? 1.4); g.userData.grip = new THREE.Vector3(0, hy, 0.23); g.userData.head = new THREE.Vector3(0, hy, 0); return finish(g, 'gavel');
}

// empty powder barrel tipped on its side (open end toward +x), a dark scatter of the last grains, and its lid lying
// beside it with a POWDER stencil. Origin at the floor under the barrel's middle.
export function powderBarrel(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), H = 0.8, re = 0.24, rm = 0.29;
  const rad = (y) => re + (rm - re) * (1 - Math.pow((y - H / 2) / (H / 2), 2));
  staves(B, { H, rad, n: 18, thick: 0.024, tint: opts.wood || WOOD.oak, seed: opts.seed ?? 8, inner: 0.5 });
  for (const [y, w] of [[0.05, 0.045], [0.18, 0.035], [0.62, 0.035], [0.75, 0.045]]) hoop(B, rad, y, w, { rivets: 6 });
  const head = new THREE.CylinderGeometry(re - 0.02, re - 0.02, 0.025, 24); vcol(head, '#7a5a40'); B.add(head, `boards|${BASE.lid}|4|${(opts.seed ?? 8) + 3}`, M(0, 0.03, 0));
  const inside = new THREE.CircleGeometry(re - 0.022, 24); vcol(inside, '#4a3020'); B.add(inside, 'paint', M(0, 0.045, 0, -Math.PI / 2));
  const lay = new THREE.Group(); B.to(lay); lay.rotation.z = -Math.PI / 2; lay.position.set(-H / 2, rm, 0); g.add(lay);
  // spilled grains: a flat dark irregular patch at the mouth
  const sp = new THREE.Shape(); const r = K.rng(5); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = 0.16 + r() * 0.1; const px = Math.cos(a) * rr * 1.4, py = Math.sin(a) * rr; i ? sp.lineTo(px, py) : sp.moveTo(px, py); }
  const sb = new Bld(), spg = new THREE.ShapeGeometry(sp); vcol(spg, '#3a3036'); sb.add(spg, 'paint', M(H / 2 + 0.12, 0.004, 0.05, -Math.PI / 2), 'none');
  for (let i = 0; i < 26; i++) { const gr = new THREE.SphereGeometry(0.008, 5, 3); vcol(gr, '#2e2a30'); sb.add(gr, 'paint', M(H / 2 + 0.05 + r() * 0.4, 0.004, (r() - 0.5) * 0.4)); }
  const lid = new THREE.CylinderGeometry(re - 0.01, re - 0.01, 0.03, 24); vcol(lid, '#f0d9b0'); sb.add(lid, `boards|${BASE.lid}|4|${(opts.seed ?? 8) + 5}`, M(0.15, 0.015, rm + 0.38));
  const st = new THREE.PlaneGeometry(0.32, 0.32); vcol(st, '#ffffff'); sb.add(st, 'stencil|POWDER', M(0.15, 0.032, rm + 0.38, -Math.PI / 2), 'none');
  sb.to(g); for (const m of g.children) if (m.material && m.material.transparent) m.castShadow = false;
  g.userData.mouth = new THREE.Vector3(H / 2, rm, 0); return finish(g, 'powderBarrel');
}
// one cannonball (opts.r 0.075: oversized to read), origin at the floor
export function cannonball(T3, opts = {}) { init(T3); const B = new Bld(), g = new THREE.Group(), r = opts.r ?? 0.075; const s = new THREE.SphereGeometry(r, 18, 12); projUV(s, 'x', 0.25, 0.25, 3); vcol(s, '#56606e'); B.add(s, 'iron', M(0, r, 0)); B.to(g); return finish(g, 'cannonball'); }
// a loose pyramid of cannonballs on the floor (no frame) plus a couple of strays: opts.n balls per base side (3), opts.r
export function cannonballPile(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), n = opts.n ?? 3, br = opts.r ?? 0.075, d = br * 2.02, r = K.rng(opts.seed ?? 9), sg = new THREE.SphereGeometry(br, 16, 10);
  const ball = (x, y, z) => { const s = sg.clone(); projUV(s, 'x', 0.25, 0.25, Math.floor(r() * 99)); vcol(s, '#56606e', 0, () => 0.85 + r() * 0.3); B.add(s, 'iron', M(x, y, z, r() * 3, r() * 3)); };
  for (let L = 0; L < n; L++) { const m = n - L, y = br + L * d * Math.SQRT1_2; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) ball((i - (m - 1) / 2) * d, y, (j - (m - 1) / 2) * d); }
  if (opts.strays !== false) { ball(n * d * 0.9, br, d * 0.6); ball(-n * d * 0.7, br, n * d * 0.8); }
  B.to(g); return finish(g, 'cannonballPile');
}

// ---- ep 027 (King Alexander, 1920): the doctor's empty medicine cabinet, a fountain pen, a cigar ----
// medicine cabinet ~0.9 x 1.85 x 0.4 m, floor-standing, white enamelled wood, red cross on the cornice, two glazed doors
// hinged on the outer edges (g.userData.setOpen(k), k 0..1 = 0..105 deg), bare shelves inside (dust rings, one empty
// bottle lying on its side, a cobweb), two drawers in the plinth. Front toward +z, origin at the floor centre.
// userData.shelves = local points on the shelf fronts (for hands and fx), userData.doors = [left, right] pivots.
export function medicineCabinet(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), W = opts.w ?? 0.9, H = opts.h ?? 1.85, D = opts.d ?? 0.4, t = 0.035, PL = 0.62, paint = opts.paint || '#f4f1e8', inner = opts.inner || '#c8dcd2';
  const box = (w, h, d, m, tint, edge = 0.18) => { const b = rbox(w, h, d, 0.008); vcol(b, tint, edge); B.add(b, 'paint', m); };
  box(W, H - 0.08, t, M(0, (H - 0.08) / 2 + 0.04, -D / 2 + t / 2), inner, 0);                                   // back (pale green inside)
  for (const sx of [-1, 1]) box(t, H - 0.08, D, M(sx * (W / 2 - t / 2), (H - 0.08) / 2 + 0.04, 0), paint);       // sides
  box(W + 0.02, 0.08, D + 0.02, M(0, 0.04, 0.005), shadeHex(paint, 0.86));                                      // toe kick
  box(W + 0.1, 0.06, D + 0.08, M(0, H - 0.03, 0.02), paint); box(W + 0.06, 0.16, D + 0.04, M(0, H - 0.13, 0.01), paint);   // cornice
  box(W - 0.04, 0.03, D - 0.04, M(0, PL, 0), paint);                                                             // plinth top
  for (const y of [PL + 0.36, PL + 0.72]) box(W - 2 * t, 0.025, D - t - 0.02, M(0, y, 0.0), shadeHex(inner, 1.08), 0.1);   // shelves
  box(W - 2 * t, PL - 0.1, t, M(0, PL / 2 + 0.03, D / 2 - t / 2), paint);                                       // plinth front
  for (let j = 0; j < 2; j++) { const y = 0.22 + j * 0.24; box(W - 0.14, 0.2, 0.02, M(0, y, D / 2 + 0.008), shadeHex(paint, 0.95));
    const k = new THREE.SphereGeometry(0.02, 10, 8); vcol(k, '#e4b24a'); B.add(k, 'brass', M(0, y, D / 2 + 0.03)); }
  // red cross plaque on the cornice
  { const pl = rbox(0.2, 0.12, 0.012, 0.004); vcol(pl, '#fbfaf6'); B.add(pl, 'paint', M(0, H - 0.13, D / 2 + 0.03));
    for (const [w, h] of [[0.12, 0.034], [0.034, 0.096]]) { const c = new THREE.BoxGeometry(w, h, 0.006); vcol(c, '#d42a2a'); B.add(c, 'paint', M(0, H - 0.13, D / 2 + 0.04)); } }
  // what is left on the shelves: dust rings where bottles stood, one empty bottle on its side, a cobweb in the top corner
  for (const [x, y] of [[-0.25, PL + 0.375], [-0.05, PL + 0.375], [0.18, PL + 0.735], [-0.2, PL + 0.735], [0.28, PL + 0.015]]) { const r = new THREE.RingGeometry(0.03, 0.04, 16); vcol(r, '#a8b4ac'); B.add(r, 'paint', M(x, y + 0.002, 0.02, -Math.PI / 2)); }
  { const b = lathe([[0, 0], [0.035, 0], [0.038, 0.06], [0.016, 0.09], [0.014, 0.12], [0, 0.12]], 14); vcol(b, '#ffffff'); B.add(b, 'bottle', M(0.12, PL + 0.375 + 0.036, 0.02, 0, 0.4, Math.PI / 2)); }
  { const pts = []; for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI / 2; pts.push([[W / 2 - t, H - 0.22, -D / 2 + t], [W / 2 - t - Math.cos(a) * 0.16, H - 0.22 - Math.sin(a) * 0.16, -D / 2 + t + 0.06]]); }
    for (const [a, b] of pts) tube(B, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.01, (a[2] + b[2]) / 2], b], 0.0016, 'paint', { segs: 4, radial: 3, tint: '#f4f4f4' });
    for (const rr of [0.06, 0.11]) { const arc = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; arc.push([W / 2 - t - Math.cos(a) * rr, H - 0.22 - Math.sin(a) * rr + 0.008, -D / 2 + t + rr * 0.37]); } tube(B, arc, 0.0014, 'paint', { segs: 10, radial: 3, tint: '#f4f4f4' }); } }
  B.to(g);
  // glazed doors: frame bars + a glass pane, hinged at the outer edges
  const doors = [-1, 1].map(sx => { const piv = new THREE.Group(); piv.position.set(sx * (W / 2 - 0.005), PL + 0.02, D / 2 + 0.012); g.add(piv);
    const DB = new Bld(), dw = W / 2 - 0.01, dh = H - 0.22 - PL - 0.02, fw = 0.055, cx = -sx * dw / 2;
    for (const [x, y, w, h] of [[cx, fw / 2, dw, fw], [cx, dh - fw / 2, dw, fw], [cx - dw / 2 + fw / 2, dh / 2, fw, dh], [cx + dw / 2 - fw / 2, dh / 2, fw, dh], [cx, dh * 0.5, dw, 0.03]]) { const b = rbox(w, h, 0.03, 0.006); vcol(b, paint, 0.2); DB.add(b, 'paint', M(x, y, 0)); }
    const kn = new THREE.SphereGeometry(0.018, 10, 8); vcol(kn, '#e4b24a'); DB.add(kn, 'brass', M(cx - sx * (dw / 2 - 0.035), dh * 0.55, 0.03));
    DB.to(piv); const gl = new THREE.Mesh(new THREE.PlaneGeometry(dw - 2 * fw + 0.01, dh - 2 * fw + 0.01), xmat('cabGlass', () => STD({ color: '#dff0f4', roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.18, envMapIntensity: 2, depthWrite: false, side: THREE.DoubleSide })));
    gl.position.set(cx, dh / 2, 0); gl.castShadow = false; gl.userData.noFit = true; gl.renderOrder = 2; piv.add(gl); piv.userData.sx = sx; return piv; });
  g.userData.doors = doors; g.userData.setOpen = (k) => { for (const d of doors) d.rotation.y = d.userData.sx * Math.max(0, Math.min(1, k)) * 1.83; };
  g.userData.shelves = [V3(0, PL + 0.36, D / 2 - 0.02), V3(0, PL + 0.72, D / 2 - 0.02)]; g.userData.setOpen(opts.open ?? 0);
  return finish(g, 'medicineCabinet');
}
// fountain pen (~0.14 m x scale): nib tip at the origin, barrel up +y. Black barrel, gold band, clip and nib.
export function fountainPen(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group();
  const nib = new THREE.ConeGeometry(0.0055, 0.022, 10); vcol(nib, '#f0c050'); B.add(nib, 'brass', M(0, 0.011, 0));
  const sec = lathe([[0.0035, 0.02], [0.0065, 0.024], [0.0072, 0.05], [0, 0.05]], 12); vcol(sec, '#1c1a20'); B.add(sec, 'paint');
  const bar = lathe([[0, 0.05], [0.0082, 0.05], [0.0082, 0.13], [0.007, 0.142], [0, 0.145]], 14); vcol(bar, '#1c1a20'); B.add(bar, 'paint');
  const band = new THREE.CylinderGeometry(0.0086, 0.0086, 0.008, 14); vcol(band, '#e4b24a'); B.add(band, 'brass', M(0, 0.106, 0));
  const clip = new THREE.BoxGeometry(0.003, 0.045, 0.002); vcol(clip, '#e4b24a'); B.add(clip, 'brass', M(0, 0.12, 0.0092));
  B.to(g); g.scale.setScalar(opts.scale ?? 1.6); return finish(g, 'fountainPen');
}
// cigar (~0.14 m x scale): mouth end at the origin, lit end along +z with a glowing ember (userData.tip, local)
export function cigar(T3, opts = {}) {
  init(T3); const B = new Bld(), g = new THREE.Group(), L = 0.14;
  const body = lathe([[0, 0], [0.008, 0.004], [0.011, 0.02], [0.0115, L - 0.006], [0.011, L], [0, L]], 12); vcol(body, '#7a4a26', 0, (x, y) => 0.9 + 0.1 * Math.sin(y * 300)); B.add(body, 'leather', M(0, 0, 0, Math.PI / 2));
  const band = new THREE.CylinderGeometry(0.0118, 0.0118, 0.012, 12); vcol(band, '#c8302a'); B.add(band, 'paint', M(0, 0, 0.028, Math.PI / 2));
  const ash = new THREE.CylinderGeometry(0.0108, 0.011, 0.012, 12); vcol(ash, '#b8b4ae'); B.add(ash, 'paint', M(0, 0, L + 0.004, Math.PI / 2));
  B.to(g); const em = new THREE.Mesh(new THREE.CircleGeometry(0.0105, 14), xmat('ember', () => new THREE.MeshBasicMaterial({ color: '#ff7a2a' }))); em.position.set(0, 0, L + 0.0105); g.add(em);
  g.userData.tip = V3(0, 0, L + 0.012); g.scale.setScalar(opts.scale ?? 1.5); return finish(g, 'cigar');
}

export const ALL = { barrel, crate, cannon, ropeCoil, lantern, bucket, mop, cannonballs, tankard, cutlass, spyglass, bottle, chest, grating, capstan,
  rowboat, telescope, wineGlass, pewterCup, ruleBook, epaulette, captainBadge, quill, inkwell, hourglass, gavel, powderBarrel, cannonball, cannonballPile, medicineCabinet, fountainPen, cigar };

