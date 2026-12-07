// Sets for dark story 011 "popcorn bitcoin" (007/009/010 family, sticky look): Jimmy Zhong's lake house in Georgia.
// One group with three connected areas: the LIVING ROOM / office (hero: laptop on the desk in front of a big picture
// window over the lake, second monitor, TV, sofa, wealth cues, front door to an entry hall), the bathroom CLOSET
// (shelves of towels and boxes, the popcorn tin on a shelf) and the BASEMENT (concrete, pipes, boiler, a cut-open
// floor with a safe buried in concrete). Exports popcornTin() and tinyComputer() for hand use.
// Units metres, y up, floor y = 0. Anchors and suggested portrait cameras live in the group's userData.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007/010) ----------------
// ---------------- helpers (as 007) ----------------
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 18, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
const plane = (w, h, mat, x, y, z, p, ry = 0) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), x, y, z, p); m.rotation.y = ry; m.castShadow = false; return m; };
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.01) => { addInk(THREE, g, w); return g; };
const glowMat = (c, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const noInk = (o) => { o.traverse(m => (m.userData.noInk = true)); return o; };
// a live screen: CanvasTexture on an unlit plane (toneMapped off so it reads crisp and bright)
function liveScreen(w, h, cw, chh, draw) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.noInk = true; mesh.userData.noCheck = true;
  return { canvas, ctx, tex, mesh }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

// ---------------- painted textures ----------------
function plasterTex({ base = '#e8dcc2', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,50,80)', 'rgb(255,255,250)'], 0.01, 0.025, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.15)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.8 });
}
function carpetTex({ base = '#5a6a9a', seed = 11 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, ['rgb(30,30,50)', 'rgb(220,220,255)'], 0.03, 0.06, 20, 80);
    for (let i = 0; i < 14000; i++) { const lt = r() < 0.5; x.fillStyle = lt ? 'rgba(255,255,255,.07)' : 'rgba(0,0,20,.09)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = lt ? 'rgba(255,0,0,.25)' : 'rgba(0,0,0,.25)'; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 });
}
function rugTex(draw, seed = 1) { return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { draw(x, w, h, rng(seed)); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); const r = rng(seed + 9);
  for (let i = 0; i < 20000; i++) { hx.fillStyle = r() < 0.5 ? 'rgba(255,0,0,.2)' : 'rgba(0,0,0,.2)'; hx.fillRect(r() * w, r() * h, 2, 2); }
  hx.strokeStyle = '#303030'; hx.lineWidth = 24; hx.strokeRect(0, 0, w, h); }, { strength: 1.2 }); }
function tileTex({ a = '#f4f4f0', grout = '#c8c8c8', n = 8, seed = 3, w = 512, brick = false } = {}) {
  return K.paint(THREE, w, w, (x, hx, W, H) => { const r = rng(seed), s = W / n, sh = brick ? s / 2 : s; x.fillStyle = grout; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
    for (let j = 0; j < H / sh; j++) for (let i = -1; i <= n; i++) { const x0 = i * s + (brick && j % 2 ? s / 2 : 0); x.fillStyle = shade(a, 0.94 + r() * 0.08); x.fillRect(x0 + 3, j * sh + 3, s - 6, sh - 6);
      x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(x0 + 3, j * sh + 3, s - 6, 4); hx.fillStyle = '#c0c0c0'; hx.fillRect(x0 + 3, j * sh + 3, s - 6, sh - 6); } }, { strength: 1.4 });
}
function doorTex(base = '#f4f2ec') {   // four-panel door
  return K.paint(THREE, 512, 1024, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    for (const [X, Y, Wd, Ht] of [[70, 80, 160, 380], [282, 80, 160, 380], [70, 540, 160, 400], [282, 540, 160, 400]]) {
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 10; x.strokeRect(X, Y, Wd, Ht); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; x.strokeRect(X + 9, Y + 9, Wd - 18, Ht - 18);
      hx.fillStyle = '#505050'; hx.fillRect(X, Y, Wd, Ht); hx.fillStyle = '#707070'; hx.fillRect(X + 14, Y + 14, Wd - 28, Ht - 28); } }, { strength: 2.4 });
}

// ---------------- reusable props (as 009) ----------------
function books(p, x, y, z, ry, w, seed, cols = ['#e8453a', '#2a6ad8', '#3cb84a', '#f2b632', '#9a4ad8', '#f4ece0', '#ff7a2a', '#1aa8b8']) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); let u = -w / 2;
  while (u < w / 2 - 0.05) { const bw = 0.03 + r() * 0.035, bh = 0.17 + r() * 0.09, c = cols[Math.floor(r() * cols.length)]; const b = box(bw, bh, 0.17, std(c, { roughness: 0.6 }), u + bw / 2, bh / 2, 0, g, 0.004);
    box(bw + 0.002, 0.012, 0.172, std(shade(c, 1.4), { roughness: 0.5 }), u + bw / 2, bh * 0.75, 0, g, 0); if (r() < 0.12) { b.rotation.z = 0.18; } u += bw + 0.003; } return g; }
function poster(p, x, y, z, ry, w, h, draw, frame = null) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  if (frame) box(w + 0.05, h + 0.05, 0.03, std(frame, { roughness: 0.4 }), 0, 0, 0, g, 0.008);
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: canvasTex(512, Math.round(512 * h / w), draw), roughness: 0.55 })), 0, 0, frame ? 0.017 : 0.004, g); m.castShadow = false;
  if (!frame) for (const [sx, sy] of [[-1, 1], [1, 1]]) box(0.04, 0.012, 0.006, std('#e8e0c8'), sx * (w / 2 - 0.03), sy * (h / 2 - 0.01), 0.006, g, 0);   // tape
  return g; }
// flat-lay cloth (hoodie, jeans, socks) from a 2D outline, with gentle folds
function cloth(p, pts, col, x, z, ry, seed = 1, y = 0.012) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 }); geo.rotateX(-Math.PI / 2);
  const r = rng(seed), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const px = pa.getX(i), pz = pa.getZ(i); pa.setY(i, pa.getY(i) + (Math.sin(px * 17 + seed) * Math.cos(pz * 13) * 0.5 + 0.5) * 0.03); } geo.computeVertexNormals();
  const m = add(new THREE.Mesh(geo, std(col, { roughness: 0.92 })), x, y, z, p); m.rotation.y = ry; return m; }
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
function radiator(p, x, z, ry, w = 1.0, h = 0.55) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std('#f6f4f0', { roughness: 0.35 });
  const n = Math.round(w / 0.06); for (let i = 0; i < n; i++) box(0.045, h, 0.07, m, -w / 2 + 0.03 + i * (w / n), 0.12 + h / 2, 0, g, 0.015);
  box(w, 0.03, 0.03, m, 0, 0.15, 0, g, 0.01); box(w, 0.03, 0.03, m, 0, 0.1 + h, 0, g, 0.01); cyl(0.02, 0.02, 0.06, std('#d8d8dc', { metalness: 0.7, roughness: 0.3 }), w / 2 + 0.04, 0.14, 0, g, 10); cyl(0.03, 0.03, 0.05, std('#f0f0f0'), w / 2 + 0.04, 0.19, 0, g, 12);
  return g; }
function curtain(p, x0, z0, ry, w, h, col, seed = 1) {   // a pleated drape hanging from y=top downwards (local +x across, faces +z)
  const geo = new THREE.PlaneGeometry(w, h, 28, 4); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i), v = pa.getY(i); pa.setZ(i, Math.sin(u / w * Math.PI * 9 + seed) * 0.035 * (1 + (0.5 - v / h) * 0.4)); } geo.computeVertexNormals();
  const T = canvasTex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const g = c.createLinearGradient(i * W / 9, 0, (i + 1) * W / 9, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(i * W / 9, 0, W / 9, H); }
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H - 14, W, 6); });
  const m = add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.85, side: THREE.DoubleSide })), x0, 0, z0, p); m.rotation.y = ry; return m; }
function mug(p, x, y, z, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.3 });
  cyl(0.04, 0.036, 0.095, m, 0, 0.0475, 0, g, 18); cyl(0.034, 0.034, 0.005, std('#6a3a1a', { roughness: 0.2 }), 0, 0.088, 0, g, 16); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 8, 14), m), 0.045, 0.05, 0, g); return g; }

function figure(p, x, y, z, body, head = '#f6f2ec', hat = null, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);   // a little vinyl collectible
  cyl(0.035, 0.035, 0.01, std('#1a1a22'), 0, 0.005, 0, g, 16); box(0.05, 0.07, 0.035, std(body, { roughness: 0.4 }), 0, 0.045, 0, g, 0.015); const hd = sph(0.045, std(head, { roughness: 0.35 }), 0, 0.12, 0, g); hd.scale.set(1.15, 1, 1);
  for (const sx of [-1, 1]) sph(0.007, std('#14141a'), sx * 0.017, 0.125, 0.041, g, 8, 6); if (hat) { const ht = cyl(0.04, 0.052, 0.035, std(hat, { roughness: 0.4 }), 0, 0.16, 0, g, 16); }
  return g; }

// ---------------- more helpers ----------------
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function rod(a, b, r, mat, p, seg = 8) { const A = V3(...a), B = V3(...b); const m = cyl(r, r, A.distanceTo(B), mat, 0, 0, 0, p, seg); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize()); return m; }
function tube(pts, r, mat, p, seg = 24) { const c = new THREE.CatmullRomCurve3(pts.map(q => V3(...q))); const m = add(new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 6), mat), 0, 0, 0, p); m.castShadow = false; m.userData.noInk = true; return m; }
function grp(p, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; }
// an extruded side profile (x,y points) of depth d centred on z
function profile(pts, d, mat, p, bevel = 0.03) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 }); geo.translate(0, 0, -(d - 2 * bevel) / 2); return add(new THREE.Mesh(geo, mat), 0, 0, 0, p); }
// annular sector slab: radii r0..r1, angles a0..a1 measured from -z towards +x, height h, base y; centre (cx, cz)
function arcSlab(r0, r1, a0, a1, h, mat, y, cx, cz, p, bevel = 0.012) { const s = new THREE.Shape(), N = 28;
  for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; (i ? s.lineTo : s.moveTo).call(s, r1 * Math.sin(a), r1 * Math.cos(a)); }
  for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N; s.lineTo(r0 * Math.sin(a), r0 * Math.cos(a)); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 4 }); geo.rotateX(-Math.PI / 2); geo.translate(0, bevel, 0);
  return add(new THREE.Mesh(geo, mat), cx, y, cz, p); }
const arcPos = (r, a, cx, cz) => [cx + r * Math.sin(a), cz - r * Math.cos(a)];
function textTex(w, h, draw) { return canvasTex(w, h, (x, W, H) => { x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, W, H); }); }
function brickTex({ base = '#b8502e', mortar = '#e6d6be', seed = 21 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), rows = 8, bh = h / rows, bw = w / 4; x.fillStyle = mortar; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) for (let i = -1; i <= 4; i++) { const X = i * bw + (j % 2 ? bw / 2 : 0) + 4, Y = j * bh + 4, ww = bw - 8, hh = bh - 8;
      x.fillStyle = shade(base, 0.8 + r() * 0.34); x.fillRect(X, Y, ww, hh); x.fillStyle = 'rgba(255,230,200,.16)'; x.fillRect(X, Y, ww, 6); x.fillStyle = 'rgba(40,10,0,.16)'; x.fillRect(X, Y + hh - 7, ww, 7);
      for (let k = 0; k < 24; k++) { x.fillStyle = r() < 0.5 ? 'rgba(60,10,0,.12)' : 'rgba(255,220,180,.14)'; x.beginPath(); x.arc(X + r() * ww, Y + r() * hh, 2 + r() * 5, 0, 7); x.fill(); }
      hx.fillStyle = '#c0c0c0'; hx.fillRect(X, Y, ww, hh); } }, { strength: 1.8 });
}
function terrazzoTex({ base = '#9ad8d0', seed = 31, cols = ['#18b4b0', '#ffcf3a', '#ff6a5a', '#4a8aff', '#ffffff'] } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(255,255,255)', 'rgb(150,200,190)'], 0.04, 0.08, 40, 120);
    x.globalAlpha = 0.55; for (let i = 0; i < 380; i++) { x.fillStyle = cols[Math.floor(r() * cols.length)]; x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 7); const s = 2 + r() * 5; x.beginPath(); x.moveTo(-s, -s * 0.6); x.lineTo(s, -s * 0.3); x.lineTo(s * 0.4, s * 0.8); x.closePath(); x.fill(); x.restore(); } x.globalAlpha = 1;
    hx.strokeStyle = '#606060'; hx.lineWidth = 4; for (let i = 0; i <= 4; i++) { hx.beginPath(); hx.moveTo(i * w / 4, 0); hx.lineTo(i * w / 4, h); hx.stroke(); hx.beginPath(); hx.moveTo(0, i * h / 4); hx.lineTo(w, i * h / 4); hx.stroke(); } }, { strength: 0.8 });
}
function ceilTileTex() { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(5); x.fillStyle = '#c4d6e2'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(120,130,150,.18)'; x.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = '#90a4b8'; for (let i = 0; i <= 2; i++) { x.fillRect(i * w / 2 - 5, 0, 10, h); x.fillRect(0, i * h / 2 - 5, w, 10); } hx.fillStyle = '#404040'; for (let i = 0; i <= 2; i++) { hx.fillRect(i * w / 2 - 5, 0, 10, h); hx.fillRect(0, i * h / 2 - 5, w, 10); } }, { strength: 1.2 }); }
function paveTex({ base = '#d8d2c6', seed = 41, n = 6 } = {}) { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), s = w / n; x.fillStyle = shade(base, 0.8); x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = shade(base, 0.92 + r() * 0.14); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); for (let k = 0; k < 20; k++) { x.fillStyle = 'rgba(0,0,0,.06)'; x.fillRect(i * s + r() * s, j * s + r() * s, 3, 3); } hx.fillStyle = '#b0b0b0'; hx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } }, { strength: 1.2 }); }
function asphaltTex() { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(43); x.fillStyle = '#4a4c58'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12000; i++) { const l = r() < 0.5; x.fillStyle = l ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = l ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.3)'; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.8 }); }
function grassTex() { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(44); x.fillStyle = '#56c040'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, ['rgb(40,140,40)', 'rgb(150,230,90)'], 0.08, 0.16, 30, 90);
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(30,110,30,.35)' : 'rgba(180,240,120,.3)'; x.fillRect(r() * w, r() * h, 2, 5); hx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.3)'; hx.fillRect(r() * w, r() * h, 2, 4); } }, { strength: 0.9 }); }
// glass curtain-wall texture: sky reflection with sheen, mullions, hints of lit interiors
function glassTex(cols = 4, rows = 3, seed = 7, tint = ['#3a88d8', '#9ad4f8']) { return canvasTex(512, 512, (x, W, H) => { const r = rng(seed);
  const g = x.createLinearGradient(0, 0, W * 0.3, H); g.addColorStop(0, tint[0]); g.addColorStop(1, tint[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(W * 0.1, 0); x.lineTo(W * 0.35, 0); x.lineTo(W * 0.05, H); x.lineTo(-W * 0.2, H); x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(W * 0.55, 0); x.lineTo(W * 0.62, 0); x.lineTo(W * 0.32, H); x.lineTo(W * 0.25, H); x.fill();
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (r() < 0.35) { x.fillStyle = ['rgba(255,220,120,.35)', 'rgba(255,140,170,.3)', 'rgba(140,255,170,.3)'][Math.floor(r() * 3)]; x.fillRect(i * W / cols + 10, j * H / rows + H / rows * 0.55, W / cols - 20, H / rows * 0.35); }
  x.fillStyle = '#e8eef4'; for (let i = 0; i <= cols; i++) x.fillRect(i * W / cols - 5, 0, 10, H); for (let j = 0; j <= rows; j++) x.fillRect(0, j * H / rows - 5, W, 10); }); }
const ledM = (c, k = 2.2) => glowMat(c, k);
function plantPot(p, x, y, z, s = 1, pot = '#ff7a5a', seed = 5, leafC = ['#2f9a40', '#4ac85a', '#1f7a34']) {   // leafy houseplant with broad flat leaves
  const g = grp(p, x, y, z); g.scale.setScalar(s); const r = rng(seed); cyl(0.16, 0.12, 0.32, std(pot, { roughness: 0.55 }), 0, 0.16, 0, g, 20); cyl(0.165, 0.165, 0.04, std(shade(pot, 0.85), { roughness: 0.55 }), 0, 0.3, 0, g, 20); cyl(0.145, 0.145, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.31, 0, g, 14);
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(0.13, 0.12, 0, 0.3); leaf.quadraticCurveTo(-0.13, 0.12, 0, 0); const lg = new THREE.ShapeGeometry(leaf, 6);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + r(), h = 0.25 + r() * 0.55, rad = 0.05 + r() * 0.12; const c = leafC[i % leafC.length];
    rod([0, 0.3, 0], [Math.cos(a) * rad, 0.3 + h, Math.sin(a) * rad], 0.006, std('#2a7a2a'), g, 5);
    const l = add(new THREE.Mesh(lg, std(c, { roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * rad, 0.3 + h, Math.sin(a) * rad, g); l.rotation.set(-0.9 - r() * 0.5, -a + Math.PI / 2, 0, 'YXZ'); l.scale.setScalar(0.9 + r() * 0.5); }
  return g; }
function trailingPlant(p, x, y, z, seed = 9, len = 0.7) { const g = grp(p, x, y, z); const r = rng(seed); cyl(0.09, 0.07, 0.14, std('#f4f2ee', { roughness: 0.5 }), 0, 0.07, 0, g, 16);
  const lm = [std('#3cb84a', { roughness: 0.5 }), std('#6ad85a', { roughness: 0.5 }), std('#2a8a3a', { roughness: 0.5 })];
  for (let v = 0; v < 6; v++) { const a = v / 6 * Math.PI * 2 + r() * 0.5, L = len * (0.5 + r() * 0.7); for (let k = 0; k < 9; k++) { const t = k / 8; const px = Math.cos(a) * (0.08 + t * 0.06), pz = Math.sin(a) * (0.08 + t * 0.06) + 0.02, py = 0.13 - t * L;
    const lf = sph(0.03, lm[(k + v) % 3], px, py, pz, g, 7, 5); lf.scale.set(1.2, 0.35, 1); lf.rotation.set(r(), r() * 3, r()); } }
  return g; }
function officeChair(p, x, z, ry, seatC = '#18b4b0', backH = 0.42, metal) { const g = grp(p, x, 0, z, ry); const blk = std('#22232c', { roughness: 0.5 }), mt = metal || std('#8a8e9a', { metalness: 0.7, roughness: 0.3 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.3, 0.03, 0.045, blk, Math.sin(a) * 0.14, 0.07, Math.cos(a) * 0.14, g, 0.01); leg.rotation.y = a + Math.PI / 2; sph(0.028, blk, Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28, g, 10, 8); }
  cyl(0.026, 0.032, 0.32, mt, 0, 0.24, 0, g, 10); box(0.5, 0.08, 0.48, blk, 0, 0.43, 0, g, 0.03); box(0.48, 0.05, 0.46, std(seatC, { roughness: 0.75 }), 0, 0.485, 0, g, 0.02);
  const BK = grp(g, 0, 0.5, 0.24); BK.rotation.x = 0.1; rod([0, -0.04, 0.0], [0, 0.12, 0.02], 0.02, mt, BK); box(0.46, backH, 0.07, blk, 0, 0.12 + backH / 2, 0.03, BK, 0.035); box(0.42, backH - 0.05, 0.02, std(seatC, { roughness: 0.75 }), 0, 0.12 + backH / 2, -0.01, BK, 0.01);
  for (const s of [-1, 1]) { box(0.035, 0.18, 0.035, blk, s * 0.26, 0.56, 0.02, g, 0.01); box(0.06, 0.03, 0.24, blk, s * 0.26, 0.66, 0.0, g, 0.012); }
  return g; }

// ---------------- painted textures (011) ----------------
function wallpaperTex() { return K.paint(THREE, 512, 512, (x, hx, w, h) => { x.fillStyle = '#8ad0e4'; x.fillRect(0, 0, w, h); const r = rng(406);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const cx = i * 64 + (j % 2 ? 32 : 0), cy = j * 64 + 32; x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.moveTo(cx, cy - 14); x.lineTo(cx + 9, cy); x.lineTo(cx, cy + 14); x.lineTo(cx - 9, cy); x.fill();
    x.fillStyle = 'rgba(255,240,180,.6)'; x.beginPath(); x.arc(cx + 32, cy, 3, 0, 7); x.fill(); }
  for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(40,110,140,.12)'; x.fillRect(i * 64 + 31, 0, 2, h); } }, { normal: false }); }
function concreteTex({ base = '#c8c4bc', seed = 201, ties = true } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 70, ['rgb(120,115,110)', 'rgb(250,248,240)', 'rgb(170,160,150)'], 0.04, 0.09, 20, 90);
    for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.08)'; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.25)' : 'rgba(0,0,0,.25)'; hx.fillRect(r() * w, r() * h, 2, 2); }
    // formwork panel seams and tie holes
    x.strokeStyle = 'rgba(70,64,60,.35)'; x.lineWidth = 4; hx.strokeStyle = '#404040'; hx.lineWidth = 5;
    for (const y of [0, h / 2]) { x.beginPath(); x.moveTo(0, y + 2); x.lineTo(w, y + 2); x.stroke(); hx.beginPath(); hx.moveTo(0, y + 2); hx.lineTo(w, y + 2); hx.stroke(); }
    x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); hx.beginPath(); hx.moveTo(w / 2, 0); hx.lineTo(w / 2, h); hx.stroke();
    if (ties) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const X = (i * 0.5 + a * 0.5) * w, Y = (j * 0.5 + b * 0.5) * h;
      x.fillStyle = 'rgba(60,55,50,.55)'; x.beginPath(); x.arc(X, Y, 7, 0, 7); x.fill(); hx.fillStyle = '#202020'; hx.beginPath(); hx.arc(X, Y, 7, 0, 7); hx.fill(); } }, { strength: 1.2 });
}
function checkerTex({ a = '#f2e6c8', b = '#d0543a', n = 4, seed = 202 } = {}) {   // 30 cm vinyl tiles, two colours
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed), s = W / n; x.fillStyle = '#8a7a6a'; x.fillRect(0, 0, W, H); hx.fillStyle = '#303030'; hx.fillRect(0, 0, W, H);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = (i + j) % 2 ? b : a; x.fillStyle = shade(c, 0.94 + r() * 0.1); x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(i * s + 2, j * s + 2, s - 4, 3); for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(0,0,0,.05)'; x.beginPath(); x.arc(i * s + r() * s, j * s + r() * s, 2 + r() * 6, 0, 7); x.fill(); }
      hx.fillStyle = '#b8b8b8'; hx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); } }, { strength: 1.2 });
}
function shiplapTex({ base = '#d08448', seed = 203, n = 8 } = {}) {   // horizontal cedar boards with knots and grain
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed), bh = H / n; hx.fillStyle = '#808080'; hx.fillRect(0, 0, W, H);
    for (let j = 0; j < n; j++) { const c = shade(base, 0.86 + r() * 0.24); x.fillStyle = c; x.fillRect(0, j * bh, W, bh);
      for (let k = 0; k < 9; k++) { x.strokeStyle = `rgba(90,40,10,${0.08 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const y0 = j * bh + r() * bh; x.moveTo(0, y0); for (let u = 0; u <= W; u += 32) x.lineTo(u, y0 + Math.sin(u * 0.02 + k) * 3); x.stroke(); }
      if (r() < 0.6) { const kx = r() * W, ky = j * bh + bh * (0.3 + r() * 0.4); x.fillStyle = 'rgba(100,45,15,.45)'; x.beginPath(); x.ellipse(kx, ky, 9, 5, 0, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(60,25,5,.55)'; x.fillRect(0, j * bh, W, 4); x.fillStyle = 'rgba(255,220,170,.25)'; x.fillRect(0, j * bh + 4, W, 3);
      hx.fillStyle = '#202020'; hx.fillRect(0, j * bh, W, 5); } }, { strength: 1.6 });
}
function coinTex(gold = true) { return canvasTex(256, 256, (x, W, H) => { const g = x.createRadialGradient(W * 0.4, H * 0.35, 10, W / 2, H / 2, W / 2);
  g.addColorStop(0, gold ? '#fff4b0' : '#ffffff'); g.addColorStop(0.6, gold ? '#ffc23a' : '#c8ccd8'); g.addColorStop(1, gold ? '#c88a1a' : '#8a90a0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = gold ? '#a86a10' : '#6a7080'; x.lineWidth = 10; x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 18, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(W / 2, H / 2, W / 2 - 34, 0, 7); x.stroke();
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * (W / 2 - 8), H / 2 + Math.sin(a) * (W / 2 - 8)); x.lineTo(W / 2 + Math.cos(a) * (W / 2 - 14), H / 2 + Math.sin(a) * (W / 2 - 14)); x.stroke(); }
  bitcoinB(x, W / 2, H / 2, 110, gold ? '#a86a10' : '#5a6070', gold ? '#fff0a0' : '#ffffff'); }); }
// the bitcoin "B" with its two bars, drawn (fonts lack the glyph)
export function bitcoinB(x, cx, cy, s, col, hi = null) { x.save(); x.translate(cx, cy); x.rotate(0.24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${s}px Poppins`;
  if (hi) { x.fillStyle = hi; x.fillText('B', 3, 3); } x.fillStyle = col; x.fillText('B', 0, 0); const bw = s * 0.07; for (const dx of [-0.12, 0.08]) { x.fillRect(dx * s - bw / 2, -s * 0.52, bw, s * 0.16); x.fillRect(dx * s - bw / 2, s * 0.36, bw, s * 0.16); } x.restore(); }

// ---------------- screen art (defaults; the page redraws these) ----------------
export function drawMarket(x, W, H) {   // hero laptop default: a dark-web market wallet page with a giant WITHDRAW button
  x.fillStyle = '#f3efe2'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e5a3a'; x.fillRect(0, 0, W, 120); x.fillStyle = '#ffffff'; x.font = '800 60px Poppins'; x.textBaseline = 'middle'; x.fillText('MARKET', 48, 62);
  x.fillStyle = '#b8e8c8'; x.font = '700 34px Poppins'; x.textAlign = 'right'; x.fillText('my wallet', W - 48, 62); x.textAlign = 'left';
  x.fillStyle = '#ffffff'; rr(x, 60, 170, W - 120, 220, 28); x.fill(); x.strokeStyle = '#d8d0b8'; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#7a7466'; x.font = '700 40px Poppins'; x.fillText('BALANCE', 110, 230); x.fillStyle = '#1a1a22'; x.font = '800 110px Poppins'; x.fillText('1.00', 110, 320); x.fillStyle = '#f2a01a'; x.fillText('BTC', 420, 320);
  x.fillStyle = '#2ab85a'; rr(x, 160, 460, W - 320, 200, 40); x.fill(); x.fillStyle = '#1e8a42'; rr(x, 160, 630, W - 320, 30, [0, 0, 40, 40]); x.fill();
  x.fillStyle = '#ffffff'; x.font = '800 120px Poppins'; x.textAlign = 'center'; x.fillText('WITHDRAW', W / 2, 560); x.textAlign = 'left';
  // cursor arrow on the button
  x.save(); x.translate(W * 0.72, 600); x.fillStyle = '#ffffff'; x.strokeStyle = '#111111'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 110); x.lineTo(28, 84); x.lineTo(48, 128); x.lineTo(66, 120); x.lineTo(46, 76); x.lineTo(82, 76); x.closePath(); x.stroke(); x.fill(); x.restore();
}
export function drawPrice(x, W, H) {   // second monitor default: the bitcoin price chart going up and up
  x.fillStyle = '#0f1a2e'; x.fillRect(0, 0, W, H); x.fillStyle = '#f2a01a'; x.beginPath(); x.arc(52, 48, 30, 0, 7); x.fill(); bitcoinB(x, 52, 48, 40, '#ffffff');
  x.fillStyle = '#ffffff'; x.font = '800 40px Poppins'; x.textBaseline = 'middle'; x.fillText('BTC / USD', 96, 50);
  x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(30, 110 + i * 50); x.lineTo(W - 30, 110 + i * 50); x.stroke(); }
  const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([40 + t * (W - 80), H - 50 - (Math.pow(t, 2.6) * 0.85 + Math.sin(i * 1.7) * 0.025 * (0.3 + t)) * (H - 140)]); }
  const g = x.createLinearGradient(0, 120, 0, H); g.addColorStop(0, 'rgba(58,255,138,.45)'); g.addColorStop(1, 'rgba(58,255,138,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(40, H - 40); pts.forEach(p => x.lineTo(...p)); x.lineTo(W - 40, H - 40); x.fill();
  x.strokeStyle = '#3aff8a'; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.stroke();
  x.fillStyle = '#3aff8a'; x.beginPath(); x.moveTo(W - 70, 140); x.lineTo(W - 40, 100); x.lineTo(W - 10, 140); x.fill(); }
export function drawTV(x, W, H) {   // TV default: a car show with an orange supercar on a sunny road
  const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2a8ae8'); sky.addColorStop(0.6, '#bfe8ff'); sky.addColorStop(0.6, '#3a3a48'); sky.addColorStop(1, '#2a2a34'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#4ac05a'; x.beginPath(); x.moveTo(0, H * 0.6); for (let i = 0; i <= 8; i++) x.lineTo(i * W / 8, H * 0.6 - 40 - Math.sin(i * 1.3) * 40); x.lineTo(W, H * 0.6); x.fill();
  x.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) x.fillRect(i * 180 + 20, H * 0.8, 110, 14);
  x.save(); x.translate(W * 0.5, H * 0.66); x.fillStyle = '#ff7a1a'; x.beginPath(); x.moveTo(-330, 40); x.lineTo(-300, -10); x.lineTo(-90, -40); x.lineTo(30, -95); x.lineTo(160, -90); x.lineTo(320, -20); x.lineTo(340, 40); x.closePath(); x.fill();
  x.fillStyle = '#1a2a3a'; x.beginPath(); x.moveTo(-60, -40); x.lineTo(40, -86); x.lineTo(150, -82); x.lineTo(200, -40); x.closePath(); x.fill(); x.fillStyle = '#111'; for (const s of [-200, 210]) { x.beginPath(); x.arc(s, 40, 58, 0, 7); x.fill(); x.fillStyle = '#c8ccd4'; x.beginPath(); x.arc(s, 40, 30, 0, 7); x.fill(); x.fillStyle = '#111'; } x.restore();
  x.fillStyle = '#d8202e'; x.fillRect(0, H - 110, W, 110); x.fillStyle = '#ffffff'; x.font = '800 52px Poppins'; x.textBaseline = 'middle'; x.fillText('SUPERCARS  |  TOP SPEED', 40, H - 55); }
// lake at dusk ('night') or in the sun ('day'): sky, far hills, a pine shore with cabin lights, the lake, a private dock and speedboat
export function drawLake(x, W, H, mode = 'night') { const r = rng(77), N = mode !== 'day', hz = H * 0.53;
  const P = N ? { sky: ['#141a5a', '#4a3aa8', '#c85aa0', '#ff9a6a'], hill: ['#4a3a98', '#36307a'], pine: ['#14304a', '#0e2238'], water: ['#3a3aa0', '#151a50'], shine: 'rgba(255,170,140,', dock: '#7a4a2a', dockT: '#9a6238' }
    : { sky: ['#1a6ae0', '#4aa0f0', '#a8dcff', '#e8f6ff'], hill: ['#6aa8d8', '#4a8ac0'], pine: ['#2a8a46', '#1a6a36'], water: ['#2ab0e0', '#0a6ab0'], shine: 'rgba(255,255,255,', dock: '#a86a3a', dockT: '#c8844a' };
  const g = x.createLinearGradient(0, 0, 0, hz); P.sky.forEach((c, i) => g.addColorStop(i / 3, c)); x.fillStyle = g; x.fillRect(0, 0, W, hz + 2);
  if (N) { for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; const s = r() < 0.1 ? 3 : 1.6; x.fillRect(r() * W, r() * hz * 0.55, s, s); }
    x.fillStyle = 'rgba(255,248,220,.14)'; x.beginPath(); x.arc(W * 0.7, H * 0.17, 110, 0, 7); x.fill(); x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(W * 0.7, H * 0.17, 54, 0, 7); x.fill(); x.fillStyle = 'rgba(200,190,170,.35)'; x.beginPath(); x.arc(W * 0.69, H * 0.16, 12, 0, 7); x.arc(W * 0.715, H * 0.185, 8, 0, 7); x.fill(); }
  else { x.fillStyle = 'rgba(255,250,220,.35)'; x.beginPath(); x.arc(W * 0.78, H * 0.12, 140, 0, 7); x.fill(); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(W * 0.78, H * 0.12, 60, 0, 7); x.fill();
    for (let i = 0; i < 6; i++) { const cx = r() * W, cy = H * (0.08 + r() * 0.22), s = 50 + r() * 50; x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.6, cy - (k % 2) * s * 0.3, s * 0.7, s * 0.45, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(160,190,230,.35)'; x.fillRect(cx - s * 1.8, cy + s * 0.1, s * 3.6, s * 0.3); } }
  // far hills (two ridges)
  P.hill.forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 24; i++) x.lineTo(i * W / 24, hz - 60 - k * -20 - (Math.sin(i * 0.7 + k * 2) * 0.5 + 0.5) * (130 - k * 50) - r() * 14); x.lineTo(W, hz); x.fill(); });
  // pine shore with cabin lights
  x.fillStyle = P.pine[1]; x.fillRect(0, hz - 16, W, 18);
  for (let i = 0; i < 150; i++) { const px = r() * W, ph = 40 + r() * 70, pw = ph * 0.34; x.fillStyle = P.pine[r() < 0.5 ? 0 : 1];
    for (let t = 0; t < 3; t++) { const ty = hz - 10 - t * ph * 0.28; x.beginPath(); x.moveTo(px - pw * (1 - t * 0.22), ty); x.lineTo(px, ty - ph * 0.5); x.lineTo(px + pw * (1 - t * 0.22), ty); x.fill(); } }
  for (let i = 0; i < 9; i++) { const cx = 60 + r() * (W - 120), cy = hz - 18; x.fillStyle = N ? '#3a2a3a' : '#f4ece0'; x.fillRect(cx - 22, cy - 22, 44, 22); x.fillStyle = N ? '#5a2a2a' : '#c8503a'; x.beginPath(); x.moveTo(cx - 28, cy - 22); x.lineTo(cx, cy - 40); x.lineTo(cx + 28, cy - 22); x.fill();
    x.fillStyle = N ? '#ffc84a' : '#3a5a8a'; x.fillRect(cx - 14, cy - 16, 10, 9); x.fillRect(cx + 4, cy - 16, 10, 9); if (N) { x.fillStyle = 'rgba(255,200,80,.5)'; x.fillRect(cx - 3, hz + 6, 6, 60 + r() * 60); } }
  // the lake
  const wg = x.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, P.water[0]); wg.addColorStop(1, P.water[1]); x.fillStyle = wg; x.fillRect(0, hz, W, H - hz);
  for (let i = 0; i < 120; i++) { const y = hz + 4 + Math.pow(r(), 1.6) * (H - hz), w = 30 + r() * 140 * (1 + (y - hz) / H * 3); x.fillStyle = P.shine + (0.08 + r() * 0.18) + ')'; x.fillRect(r() * W, y, w, 2 + (y - hz) / H * 6); }
  if (N) for (let i = 0; i < 26; i++) { const y = hz + 6 + i * (H - hz) / 26, w = 30 + i * 9 + r() * 40; x.fillStyle = `rgba(255,240,190,${0.7 - i * 0.02})`; x.fillRect(W * 0.7 - w / 2 + (r() - 0.5) * 30, y, w, 3 + i * 0.3); }
  else for (let i = 0; i < 30; i++) { const y = hz + 6 + i * (H - hz) / 30, w = 40 + i * 12; x.fillStyle = 'rgba(255,255,240,.45)'; x.fillRect(W * 0.78 - w / 2 + (r() - 0.5) * 40, y, w, 3 + i * 0.3); }
  // a sailboat far off
  x.fillStyle = N ? '#e8d8f0' : '#ffffff'; x.beginPath(); x.moveTo(W * 0.28, hz + 30); x.lineTo(W * 0.28, hz - 40); x.lineTo(W * 0.31, hz + 24); x.fill(); x.fillStyle = N ? '#2a2a50' : '#d83a3a'; x.fillRect(W * 0.265, hz + 28, 70, 10);
  // private dock (bottom left, going out) with lantern posts and a speedboat
  const dy = H * 0.8; x.fillStyle = shade(P.dock, 0.7); x.beginPath(); x.moveTo(W * 0.08, H); x.lineTo(W * 0.2, dy); x.lineTo(W * 0.42, dy); x.lineTo(W * 0.5, H); x.fill();
  x.fillStyle = P.dockT; x.beginPath(); x.moveTo(W * 0.08, H - 18); x.lineTo(W * 0.2, dy - 14); x.lineTo(W * 0.42, dy - 14); x.lineTo(W * 0.5, H - 18); x.fill();
  x.strokeStyle = shade(P.dock, 0.6); x.lineWidth = 3; for (let i = 0; i < 12; i++) { const t = i / 11, y = dy - 14 + t * (H - 18 - dy + 14); x.beginPath(); x.moveTo(W * (0.2 - t * 0.12), y); x.lineTo(W * (0.42 + t * 0.08), y); x.stroke(); }
  for (const [px, py, ph] of [[0.2, dy - 14, 60], [0.42, dy - 14, 60], [0.14, H * 0.9, 90], [0.46, H * 0.9, 90]]) { x.fillStyle = shade(P.dock, 0.55); x.fillRect(W * px - 6, py - ph, 12, ph + 30);
    if (N) { x.fillStyle = 'rgba(255,210,120,.3)'; x.beginPath(); x.arc(W * px, py - ph - 8, 30, 0, 7); x.fill(); } x.fillStyle = N ? '#ffd88a' : '#f4f0e0'; x.beginPath(); x.arc(W * px, py - ph - 8, 11, 0, 7); x.fill(); }
  // speedboat moored at the dock
  x.save(); x.translate(W * 0.6, H * 0.86); x.fillStyle = 'rgba(0,0,30,.3)'; x.beginPath(); x.ellipse(0, 40, 260, 20, 0, 0, 7); x.fill();
  x.fillStyle = '#f6f4ee'; x.beginPath(); x.moveTo(-250, -10); x.lineTo(230, -10); x.quadraticCurveTo(290, -8, 250, 30); x.lineTo(-220, 34); x.closePath(); x.fill();
  x.fillStyle = '#e8402a'; x.fillRect(-235, 6, 470, 12); x.fillStyle = '#1a2a4a'; x.beginPath(); x.moveTo(-40, -10); x.lineTo(20, -48); x.lineTo(90, -48); x.lineTo(110, -10); x.fill(); x.fillStyle = N ? '#ffd88a' : '#9ad4ff'; x.fillRect(22, -42, 60, 18); x.restore();
}
function drawArt(x, W, H) {   // big bold abstract canvas above the sofa
  x.fillStyle = '#f6efe0'; x.fillRect(0, 0, W, H); const cols = ['#ff5a3a', '#ffc21a', '#1aa8a0', '#2a5ad8', '#1a1a2a', '#ff8ab8'];
  x.fillStyle = cols[2]; x.beginPath(); x.arc(W * 0.3, H * 0.55, H * 0.36, 0, 7); x.fill(); x.fillStyle = cols[0]; x.fillRect(W * 0.48, H * 0.12, W * 0.3, H * 0.5);
  x.fillStyle = cols[1]; x.beginPath(); x.arc(W * 0.62, H * 0.7, H * 0.22, Math.PI, 0); x.fill(); x.fillStyle = cols[3]; x.beginPath(); x.moveTo(W * 0.78, H * 0.9); x.lineTo(W * 0.95, H * 0.2); x.lineTo(W * 0.95, H * 0.9); x.fill();
  x.strokeStyle = cols[4]; x.lineWidth = 10; x.beginPath(); x.moveTo(W * 0.05, H * 0.2); x.bezierCurveTo(W * 0.3, H * 0.0, W * 0.5, H * 0.9, W * 0.9, H * 0.6); x.stroke();
  x.fillStyle = cols[5]; x.beginPath(); x.arc(W * 0.18, H * 0.2, H * 0.08, 0, 7); x.fill(); x.fillStyle = cols[4]; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(W * (0.5 + i * 0.05), H * 0.86, 6, 0, 7); x.fill(); } }

// ---------------- exported props ----------------
// a big decorative holiday popcorn tin (three-flavour style): red with gold bands, popcorn and star print, cream banner
// with label shapes (no brand). Origin at the bottom centre; userData.lid is the lid group (lift it: lid.position.y +=,
// tilt with rotation.x); userData.inside is a group at the popcorn surface for whatever is hidden in the tin.
export function popcornTin(THREE_, { r = 0.17, h = 0.3, fill = true } = {}) { THREE = THREE_; const g = new THREE.Group();
  const wrap = canvasTex(1024, 320, (x, W, H) => { x.fillStyle = '#d4202a'; x.fillRect(0, 0, W, H); const rn = rng(61);
    for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i * 36, 0, 14, H); }
    x.fillStyle = '#f2c23a'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 40, W, 40); x.fillStyle = '#1e7a3a'; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 26, 40); x.lineTo(i * 26 + 13, 56); x.lineTo(i * 26 + 26, 40); x.fill(); x.beginPath(); x.moveTo(i * 26, H - 40); x.lineTo(i * 26 + 13, H - 56); x.lineTo(i * 26 + 26, H - 40); x.fill(); }
    x.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 26 + 13, 20, 5, 0, 7); x.fill(); x.beginPath(); x.arc(i * 26 + 13, H - 20, 5, 0, 7); x.fill(); }
    const puff = (cx, cy, s) => { x.fillStyle = '#fff6d8'; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(cx + Math.cos(k) * s * 0.55, cy + Math.sin(k * 1.7) * s * 0.45, s * (0.45 + (k % 3) * 0.08), 0, 7); x.fill(); } x.fillStyle = '#f2b83a'; x.beginPath(); x.arc(cx + s * 0.15, cy + s * 0.2, s * 0.2, 0, 7); x.fill(); x.strokeStyle = '#c89a4a'; x.lineWidth = 2; x.beginPath(); x.arc(cx - s * 0.2, cy - s * 0.1, s * 0.3, 0.5, 2.4); x.stroke(); };
    const star = (cx, cy, s, c) => { x.fillStyle = c; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr2 = k % 2 ? s * 0.45 : s; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.fill(); };
    for (let i = 0; i < 2; i++) { const bx = i * W / 2 + W / 4; x.fillStyle = '#7a1a1a'; rr(x, bx - 160, 98, 320, 130, 60); x.fill(); x.fillStyle = '#fff4dc'; rr(x, bx - 152, 92, 304, 126, 56); x.fill(); x.strokeStyle = '#f2c23a'; x.lineWidth = 8; x.stroke();
      // label shapes: a fat wavy script line and two thin lines (no words)
      x.strokeStyle = '#d4202a'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); for (let u = 0; u <= 200; u += 8) x.lineTo(bx - 100 + u, 140 + Math.sin(u * 0.09) * 12); x.stroke();
      x.strokeStyle = '#1e7a3a'; x.lineWidth = 7; x.beginPath(); x.moveTo(bx - 80, 180); x.lineTo(bx + 80, 180); x.stroke(); x.beginPath(); x.moveTo(bx - 50, 200); x.lineTo(bx + 50, 200); x.stroke();
      for (const [dx, dy, s] of [[-210, 120, 34], [-215, 190, 26], [210, 125, 32], [205, 195, 26]]) puff(bx + dx, dy, s); }
    for (let i = 0; i < 14; i++) star(rn() * W, 70 + rn() * (H - 140), 8 + rn() * 8, rn() < 0.5 ? '#ffd23a' : '#ffffff'); });
  wrap.wrapS = THREE.RepeatWrapping;
  const side = std('#ffffff', { map: wrap, roughness: 0.32, metalness: 0.35 }), inner = std('#d8dce4', { metalness: 0.8, roughness: 0.3, side: THREE.BackSide }), goldM = std('#f2c23a', { metalness: 0.75, roughness: 0.28 });
  const body = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), side), 0, h / 2, 0, g); body.material.side = THREE.FrontSide;
  add(new THREE.Mesh(new THREE.CylinderGeometry(r - 0.004, r - 0.004, h - 0.01, 40, 1, true), inner), 0, h / 2, 0, g).userData.noInk = true;
  cyl(r, r, 0.006, goldM, 0, 0.003, 0, g, 40); const bead = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 6, 48), goldM), 0, h, 0, g); bead.rotation.x = Math.PI / 2;
  const inside = grp(g, 0, h * 0.8, 0); g.userData.inside = inside;
  if (fill) { cyl(r - 0.006, r - 0.006, 0.01, std('#f6e8c0', { roughness: 0.9 }), 0, -0.005, 0, inside, 32).userData.noInk = true;
    const pg = new THREE.IcosahedronGeometry(0.016, 0); const pp = pg.attributes.position; const rr3 = rng(62); for (let i = 0; i < pp.count; i++) pp.setXYZ(i, pp.getX(i) * (0.8 + rr3() * 0.5), pp.getY(i) * (0.8 + rr3() * 0.5), pp.getZ(i) * (0.8 + rr3() * 0.5)); pg.computeVertexNormals();
    const pm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, vertexColors: false }); const n = 120; const IM = new THREE.InstancedMesh(pg, pm, n); const d = new THREE.Object3D(); const cA = new THREE.Color('#fff0c4'), cB = new THREE.Color('#ffc850');
    for (let i = 0; i < n; i++) { const a = rr3() * Math.PI * 2, rad = Math.sqrt(rr3()) * (r - 0.025); d.position.set(Math.cos(a) * rad, 0.006 + rr3() * 0.012, Math.sin(a) * rad); d.rotation.set(rr3() * 6, rr3() * 6, rr3() * 6); d.scale.setScalar(1.0 + rr3() * 0.7); d.updateMatrix(); IM.setMatrixAt(i, d.matrix); IM.setColorAt(i, rr3() < 0.75 ? cA : cB); }
    IM.castShadow = true; IM.receiveShadow = true; IM.userData.noInk = true; inside.add(IM); }
  // lid: domed top with a print, gold rim band
  const lid = grp(g, 0, h, 0); g.userData.lid = lid; const topT = canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#f2c23a'; x.fillRect(0, 0, W, H); x.fillStyle = '#d4202a'; x.beginPath(); x.arc(W / 2, H / 2, W * 0.44, 0, 7); x.fill();
    x.fillStyle = '#1e7a3a'; x.beginPath(); x.arc(W / 2, H / 2, W * 0.3, 0, 7); x.fill(); x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(W / 2, H / 2, W * 0.26, 0, 7); x.fill();
    x.fillStyle = '#d4202a'; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr2 = k % 2 ? W * 0.09 : W * 0.2; (k ? x.lineTo : x.moveTo).call(x, W / 2 + Math.cos(a) * rr2, H / 2 + Math.sin(a) * rr2); } x.fill();
    x.fillStyle = '#ffffff'; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; x.beginPath(); x.arc(W / 2 + Math.cos(a) * W * 0.37, H / 2 + Math.sin(a) * W * 0.37, 9, 0, 7); x.fill(); } });
  const lidSide = cyl(r + 0.006, r + 0.006, 0.05, goldM, 0, 0.022, 0, lid, 48); const topG = new THREE.CylinderGeometry(r + 0.004, r + 0.006, 0.014, 48);
  const top = add(new THREE.Mesh(topG, [goldM, std('#ffffff', { map: topT, roughness: 0.3, metalness: 0.3 }), goldM]), 0, 0.052, 0, lid);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(r + 0.004, 0.005, 6, 48), std('#d4202a', { roughness: 0.4 })), 0, 0.03, 0, lid); ring.rotation.x = Math.PI / 2;
  addInk(THREE, g, 0.0035); return g; }

// a single-board computer about the size of a deck of cards: green PCB, chips, ports, pin header, two LEDs.
// Origin at the board's bottom centre, ports towards +x, header along -z. userData.leds = [green, red] materials.
export function tinyComputer(THREE_, { s = 1 } = {}) { THREE = THREE_; const g = new THREE.Group(); g.scale.setScalar(s); const W0 = 0.1, D0 = 0.066;
  const pcb = canvasTex(512, 340, (x, W, H) => { x.fillStyle = '#16a04a'; x.fillRect(0, 0, W, H); const r = rng(71); x.strokeStyle = '#e8c86a'; x.lineWidth = 3;
    for (let i = 0; i < 40; i++) { x.beginPath(); let px = r() * W, py = r() * H; x.moveTo(px, py); for (let k = 0; k < 3; k++) { if (k % 2) px += (r() - 0.5) * 200; else py += (r() - 0.5) * 140; x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = '#f0d070'; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(r() * W, r() * H, 4, 0, 7); x.fill(); } x.fillStyle = '#ffffff'; x.font = '700 22px Poppins'; x.fillText('v4', W * 0.08, H * 0.88);
    for (const [cx, cy] of [[16, 16], [W - 16, 16], [16, H - 16], [W - 16, H - 16]]) { x.fillStyle = '#f0d070'; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); x.fillStyle = '#0a3a1a'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); } });
  box(W0, 0.003, D0, [std('#0f7a36'), std('#0f7a36'), std('#ffffff', { map: pcb, roughness: 0.45 }), std('#0f7a36'), std('#0f7a36'), std('#0f7a36')], 0, 0.0015, 0, g, 0);
  const chipT = canvasTex(128, 128, (x, W, H) => { x.fillStyle = '#1a1c22'; x.fillRect(0, 0, W, H); x.fillStyle = '#8a8e9a'; x.fillRect(16, 30, 70, 10); x.fillRect(16, 52, 50, 8); x.fillRect(16, 72, 60, 8); x.beginPath(); x.arc(100, 100, 7, 0, 7); x.fill(); });
  const chipM = std('#ffffff', { map: chipT, roughness: 0.4 }), metal = std('#d8dce4', { metalness: 0.85, roughness: 0.25 }), goldP = std('#f2c23a', { metalness: 0.8, roughness: 0.3 });
  box(0.022, 0.003, 0.022, chipM, -0.012, 0.0045, 0.006, g, 0.001); box(0.016, 0.0025, 0.012, chipM, 0.012, 0.004, 0.012, g, 0.001); box(0.008, 0.002, 0.008, chipM, -0.03, 0.004, 0.018, g, 0.0008);
  for (const z of [-0.012, 0.012]) box(0.018, 0.016, 0.014, metal, W0 / 2 - 0.006, 0.011, z, g, 0.0015);   // USB stack
  box(0.02, 0.014, 0.016, metal, W0 / 2 - 0.007, 0.01, -0.03 + 0.002, g, 0.0015);   // ethernet
  box(0.052, 0.0035, 0.006, std('#16161a', { roughness: 0.5 }), -0.012, 0.0045, -D0 / 2 + 0.005, g, 0.0008);   // pin header base
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) { const p = box(0.0012, 0.006, 0.0012, goldP, -0.037 + i * 0.0026, 0.008, -D0 / 2 + 0.0035 + j * 0.0026, g, 0); p.castShadow = false; p.userData.noInk = true; }
  for (const x0 of [-0.035, -0.022, 0.0]) box(0.008, 0.003, 0.006, metal, x0, 0.0045, D0 / 2 - 0.004, g, 0.0008);   // micro ports
  const gl = glowMat('#3aff6a', 3), rl = glowMat('#ff3a2a', 3); for (const [m, x0] of [[gl, -0.044], [rl, -0.040]]) noInk(box(0.0025, 0.0018, 0.0018, m, x0, 0.004, D0 / 2 - 0.012, g, 0)).castShadow = false;
  g.userData.leds = [gl, rl];
  addInk(THREE, g, 0.0012); return g; }

// a small gold or silver coin with the B on both faces (radius r), lying flat; origin at its centre
function coin(p, x, y, z, r = 0.02, gold = true, rx = 0, rz = 0) { const T = gold ? (coin.G ||= coinTex(true)) : (coin.S ||= coinTex(false)); const edge = std(gold ? '#e0a81a' : '#b8bcc8', { metalness: 0.85, roughness: 0.25 });
  const f = std('#ffffff', { map: T, metalness: 0.55, roughness: 0.3 }); const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.16, 32), [edge, f, f]), x, y, z, p); m.rotation.set(rx, 0, rz); return m; }
function goldBar(p, x, y, z, ry, gold = true, L = 0.15) { const g = grp(p, x, y, z, ry); const m = (goldBar['m' + gold] ||= std(gold ? '#ffc42a' : '#e8ecf2', { metalness: 0.55, roughness: 0.25, emissive: gold ? '#6a4000' : '#303438', emissiveIntensity: 0.18 }));
  profile([[-0.034, 0], [0.034, 0], [0.026, 0.034], [-0.026, 0.034]], L, m, g, 0.004).rotation.y = Math.PI / 2;
  const stamp = plane(0.05, 0.03, std('#ffffff', { map: (goldBar[gold] ||= textTex(128, 80, (c, W, H) => { c.fillStyle = gold ? '#ffc42a' : '#dfe3ea'; c.fillRect(0, 0, W, H); c.strokeStyle = gold ? '#b8820a' : '#8a90a0'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = c.strokeStyle; c.fillRect(24, 26, 80, 9); c.fillRect(34, 46, 60, 7); })), metalness: 0.7, roughness: 0.3 }), 0, 0.0345, 0, g);
  stamp.rotation.set(-Math.PI / 2, 0, Math.PI / 2); stamp.userData.noInk = true; return g; }
function cashBrick(p, x, y, z, ry = 0, w = 0.16, h = 0.05, d = 0.07) { const g = grp(p, x, y, z, ry);
  const top = (cashBrick.T ||= textTex(256, 112, (c, W, H) => { c.fillStyle = '#b8d8a0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a6a3a'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#8ab878'; c.beginPath(); c.ellipse(W / 2, H / 2, 34, 38, 0, 0, 7); c.fill(); c.strokeStyle = '#3a6a3a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#3a6a3a'; c.font = '800 34px Poppins'; c.fillText('100', 40, 34); c.fillText('100', W - 40, H - 30); c.fillStyle = '#e8d07a'; c.fillRect(W / 2 - 24, 0, 48, H); c.fillStyle = '#7a5a1a'; c.fillRect(W / 2 - 24, 0, 3, H); c.fillRect(W / 2 + 21, 0, 3, H); }));
  const sideT = (cashBrick.S ||= textTex(256, 80, (c, W, H) => { c.fillStyle = '#d8ead0'; c.fillRect(0, 0, W, H); for (let i = 0; i < H; i += 4) { c.fillStyle = i % 8 ? '#a8c898' : '#f0f6e8'; c.fillRect(0, i, W, 2); } c.fillStyle = '#e8d07a'; c.fillRect(W / 2 - 24, 0, 48, H); }));
  const tm = std('#ffffff', { map: top, roughness: 0.8 }), sm = std('#ffffff', { map: sideT, roughness: 0.85 });
  add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sm, sm, tm, tm, sm, sm]), 0, h / 2, 0, g); return g; }
function towelStack(p, x, y, z, cols, ry = 0, w = 0.34, d = 0.3, th = 0.065) { const g = grp(p, x, y, z, ry);
  cols.forEach((c, i) => { const T = canvasTex(128, 64, (q, W, H) => { q.fillStyle = c; q.fillRect(0, 0, W, H); q.fillStyle = shade(c, 1.25); q.fillRect(0, H * 0.62, W, 8); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(0, H * 0.62 + 10, W, 3); for (let k = 0; k < 300; k++) { q.fillStyle = 'rgba(0,0,0,.06)'; q.fillRect(Math.random() * W, Math.random() * H, 2, 2); } });
    const b = box(w - (i % 2) * 0.01, th, d, std('#ffffff', { map: T, roughness: 0.95 }), (i % 2 ? 0.006 : -0.004), th / 2 + i * th, 0, g, th * 0.45); b.rotation.y = (i % 3 - 1) * 0.04; }); return g; }
function cardBox(p, x, y, z, w, h, d, ry = 0, col = '#c8945a', label = '#f4efe2', seed = 1) { const g = grp(p, x, y, z, ry); const r = rng(seed);
  const T = canvasTex(256, 192, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, H * 0.48, W, 8); c.fillStyle = label; rr(c, W * 0.2, H * 0.18, W * 0.6, H * 0.36, 8); c.fill();
    c.fillStyle = '#2a2a3a'; c.fillRect(W * 0.28, H * 0.26, W * 0.44 * (0.6 + r() * 0.4), 9); c.fillRect(W * 0.28, H * 0.4, W * 0.3, 7); c.fillStyle = 'rgba(160,110,60,.6)'; c.fillRect(W * 0.46, 0, W * 0.08, H); });
  box(w, h, d, std('#ffffff', { map: T, roughness: 0.85 }), 0, h / 2, 0, g, 0.006); return g; }
function sprayBottle(p, x, y, z, col, ry = 0) { const g = grp(p, x, y, z, ry); cyl(0.032, 0.036, 0.16, std(col, { roughness: 0.25 }), 0, 0.08, 0, g, 16); cyl(0.014, 0.018, 0.03, std('#f4f4f4'), 0, 0.175, 0, g, 10);
  box(0.03, 0.04, 0.05, std('#f4f4f4', { roughness: 0.4 }), 0, 0.205, 0.012, g, 0.008); box(0.01, 0.035, 0.012, std('#f4f4f4'), 0, 0.17, 0.035, g, 0.004);
  plane(0.04, 0.06, std('#ffffff', { map: (sprayBottle[col] ||= canvasTex(64, 96, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.beginPath(); c.arc(W / 2, H * 0.35, 16, 0, 7); c.fill(); c.fillStyle = '#2a2a3a'; c.fillRect(10, H * 0.7, W - 20, 6); })), roughness: 0.5 }), 0, 0.08, 0.0365, g); return g; }
function basket(p, x, y, z, w, h, d, ry = 0, col = '#c89050') { const g = grp(p, x, y, z, ry); const T = canvasTex(128, 128, (c, W, H) => { c.fillStyle = shade(col, 0.8); c.fillRect(0, 0, W, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.fillStyle = shade(col, (i + j) % 2 ? 1.1 : 0.92); c.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } });
  T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(w * 6, h * 6); box(w, h, d, std('#ffffff', { map: T, roughness: 0.9 }), 0, h / 2, 0, g, 0.015); box(w + 0.01, 0.02, d + 0.01, std(shade(col, 0.75), { roughness: 0.8 }), 0, h, 0, g, 0.008); return g; }
function evidenceTent(p, x, z, n, ry = 0) { const g = grp(p, x, 0, z, ry); const T = textTex(128, 128, (c, W, H) => { c.fillStyle = '#ffd21a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '800 86px Poppins'; c.fillText(String(n), W / 2, H / 2 + 6); });
  for (const s of [0, 1]) { const f = grp(g, 0, 0, 0, s * Math.PI); const m = add(new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.13), std('#ffffff', { map: T, roughness: 0.5 })), 0, 0.062, 0.024, f); m.rotation.x = -0.38; } return g; }

// ===================================================================================================================
// THE LAKE HOUSE. Living room x -2.6..2.6, z -2.6..+2.2 (open towards +z), ceiling 2.9; entry hall x 2.8..4.6 behind the
// right-wall door; closet x 6..8, z -2..0.2 (open to +z); basement x -8..-3.2, z -2.6..2.2 (open to +z).
// ===================================================================================================================
export function buildHouse(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData; U.leds = []; U.areas = {}; U.evidence = [];
  const LIV = grp(g), CLO = grp(g), BAS = grp(g); U.areas = { living: LIV, closet: CLO, basement: BAS };
  buildLiving(LIV, U, set); buildCloset(CLO, U, set); buildBasement(BAS, U, set);
  U.anchors = { ...U.anchors };
  U.cams = {
    living: { p: [1.45, 1.5, 2.45], l: [-0.55, 1.2, -1.6], fov: 54 },
    ots: { p: [0.42, 1.4, -0.45], l: [-0.02, 1.0, -2.0], fov: 44 },
    laptop: { p: [0, 1.08, -0.8], l: [0, 1.01, -2.0], fov: 44 },
    door: { p: [-0.3, 1.5, 0.45], l: [2.6, 1.1, 1.35], fov: 56 },
    window: { p: [-0.5, 1.5, 0.9], l: [0.1, 1.55, -2.7], fov: 58 },
    closet: { p: [7.0, 1.55, 2.4], l: [7.0, 1.25, -1.5], fov: 52 },
    tin: { p: [7.0, 1.98, -0.55], l: [7.0, 1.45, -1.8], fov: 42 },
    basement: { p: [-5.0, 1.45, 2.7], l: [-5.6, 0.6, -1.3], fov: 62 },
    safe: { p: [-5.6, 1.35, 0.6], l: [-5.6, -0.35, -0.55], fov: 50 },
  };
  return g; }

function buildLiving(g, U, set) { const Ht = 2.9;
  const T = { floor: K.planks(THREE, { base: '#d8995a', n: 7, seed: 301, nails: false }), back: shiplapTex({ base: '#d08448', seed: 302 }), left: plasterTex({ base: '#24a08e', seed: 303 }), right: plasterTex({ base: '#f6b844', seed: 304 }),
    ceil: K.planks(THREE, { base: '#eccb94', n: 8, seed: 305, nails: false }), hall: plasterTex({ base: '#f4e8d0', seed: 306 }), hfloor: tileTex({ a: '#e8dcc8', grout: '#b0a088', n: 4, seed: 307 }), deck: K.planks(THREE, { base: '#b87a48', n: 6, seed: 308, nails: false }) };
  // shell: back wall cedar shiplap with a picture window (x -1.8..1.8, y 0.85..2.6); left teal; right mustard (door hole z 0.87..1.75, y 0..2.1)
  tbox(5.6, 0.2, 5.4, T.floor, 1.4, 0, -0.1, -0.2, g, { roughness: 0.45 });
  for (const [x0, x1, y0, y1] of [[-2.8, -1.8, -0.1, Ht + 0.1], [1.8, 2.8, -0.1, Ht + 0.1], [-1.8, 1.8, -0.1, 0.85], [-1.8, 1.8, 2.6, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.2, T.back, 1.4, (x0 + x1) / 2, (y0 + y1) / 2, -2.7, g, { roughness: 0.7 });
  tbox(0.2, Ht + 0.2, 5.0, T.left, 2, -2.7, Ht / 2, -0.3, g);
  for (const [z0, z1, y0, y1] of [[-2.8, 0.87, -0.1, Ht + 0.1], [0.87, 1.75, 2.1, Ht + 0.1], [1.75, 2.2, -0.1, Ht + 0.1]]) tbox(0.2, y1 - y0, z1 - z0, T.right, 2, 2.7, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(5.6, 0.2, 5.0, T.ceil, 1.6, 0, Ht + 0.1, -0.3, g, { roughness: 0.8 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#f6f4ee', { roughness: 0.45 }), brass = std('#f0b83a', { metalness: 0.8, roughness: 0.28 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.22 }), blk = std('#1c1d26', { roughness: 0.45 }), bronze = std('#2a2422', { roughness: 0.4, metalness: 0.3 });
  const walnut = texM(K.planks(THREE, { base: '#8a4e2a', n: 10, seed: 309, nails: false, butt: false }), { roughness: 0.35 });
  box(0.025, 0.1, 5.0, white, -2.59, 0.05, -0.3, g, 0.005); box(0.025, 0.1, 3.45, white, 2.59, 0.05, -0.93, g, 0.005); for (const s of [-1, 1]) box(0.8, 0.1, 0.025, white, s * 2.2, 0.05, -2.59, g, 0.005);
  for (const z of [-1.9, -0.5, 0.9]) box(5.36, 0.16, 0.16, walnut, 0, Ht - 0.08, z, g, 0.01);   // ceiling beams
  // recessed downlights
  const dl = glowMat('#fff6e0', 2.4); for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 0.2], [1.6, 0.2], [0, 1.5]]) noInk(cyl(0.07, 0.07, 0.01, dl, x, Ht - 0.005, z, g, 18)).castShadow = false;
  // ---- PICTURE WINDOW: bronze frame, two mullions and a transom; a deck with a cable railing; the lake backdrop
  const WF = grp(g, 0, 0, -2.66); box(3.66, 0.08, 0.14, bronze, 0, 2.62, 0, WF, 0.01); box(3.66, 0.06, 0.14, bronze, 0, 0.86, 0, WF, 0.01); for (const x of [-1.81, 1.81]) box(0.08, 1.8, 0.14, bronze, x, 1.73, 0, WF, 0.01);
  for (const x of [-0.6, 0.6]) box(0.05, 1.76, 0.1, bronze, x, 1.73, 0, WF, 0.006); box(3.6, 0.045, 0.1, bronze, 0, 2.2, 0, WF, 0.006);
  box(3.8, 0.05, 0.34, walnut, 0, 0.84, 0.12, WF, 0.01);   // deep sill
  const wglass = new THREE.MeshStandardMaterial({ color: '#b8d8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.08, depthWrite: false }); plane(3.6, 1.75, wglass, 0, 1.73, -0.01, WF).castShadow = false;
  const DK = grp(g); tbox(9, 0.12, 2.2, T.deck, 1.0, 0, -0.16, -3.9, DK, { roughness: 0.6 }); DK.children[0].userData.noInk = true;
  for (let i = 0; i <= 10; i++) box(0.08, 1.05, 0.08, std('#3a2a22', { roughness: 0.5 }), -4 + i * 0.8, 0.43, -4.85, DK, 0.01); box(8.2, 0.06, 0.12, walnut, 0, 0.98, -4.85, DK, 0.01);
  for (let k = 0; k < 4; k++) { const m = cyl(0.004, 0.004, 8.0, chrome, 0, 0.2 + k * 0.2, -4.85, DK, 4); m.rotation.z = Math.PI / 2; m.userData.noInk = true; }
  for (const x of [-2.4, 2.4]) { box(0.08, 0.6, 0.08, std('#3a2a22'), x, 1.25, -4.85, DK, 0.01); noInk(sph(0.06, glowMat('#ffd88a', 2.6), x, 1.6, -4.85, DK, 12, 8)).castShadow = false; }
  const wb = liveScreen(16, 9, 2048, 1152, (x, W, H) => drawLake(x, W, H, 'night')); wb.mesh.material.toneMapped = true; wb.mesh.position.set(0, 1.6, -8.6); g.add(wb.mesh);
  U.windowBg = { canvas: wb.canvas, ctx: wb.ctx, tex: wb.tex, mesh: wb.mesh, draw: (mode) => { drawLake(wb.ctx, wb.canvas.width, wb.canvas.height, mode); wb.tex.needsUpdate = true; } };
  // sheer curtains at the window edges on a brass rod
  cyl(0.012, 0.012, 4.2, brass, 0, 2.72, -2.5, g, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const c = curtain(g, s * 2.12, -2.5, 0, 0.5, 2.0, '#ff7a4a', s + 3); c.geometry.translate(0, -1.0, 0); c.position.y = 2.72; }
  // ---- DESK (x -1..1, z -2.35..-1.5, top 0.76): walnut slab on brass sled legs, a floating drawer
  box(2.0, 0.05, 0.85, walnut, 0, 0.735, -1.925, g, 0.012);
  for (const s of [-1, 1]) { for (const z of [-1.6, -2.25]) box(0.04, 0.71, 0.04, brass, s * 0.92, 0.355, z, g, 0.008); box(0.04, 0.04, 0.69, brass, s * 0.92, 0.02, -1.925, g, 0.008); box(0.04, 0.04, 0.69, brass, s * 0.92, 0.69, -1.925, g, 0.008); }
  const DR = grp(g, -0.55, 0.63, -1.95); box(0.62, 0.12, 0.7, walnut, 0, 0, 0, DR, 0.01); box(0.2, 0.018, 0.02, brass, 0, 0, 0.36, DR, 0.006);
  // HERO LAPTOP on a walnut riser: screen 0.46 x 0.2875 (1280x800), centre ~(0, 1.01, -2.0), facing +z
  const LT = grp(g, 0, 0.76, -1.815); box(0.44, 0.07, 0.28, walnut, 0, 0.035, -0.02, LT, 0.012); box(0.3, 0.012, 0.06, brass, 0, 0.065, 0.12, LT, 0.004);
  const alu = std('#c4c8d2', { metalness: 0.65, roughness: 0.28 }); box(0.5, 0.018, 0.33, alu, 0, 0.079, 0, LT, 0.007);
  const keyG = new RoundedBoxGeometry(0.024, 0.006, 0.022, 2, 0.003); const KI = new THREE.InstancedMesh(keyG, std('#22242c', { roughness: 0.5 }), 14 * 5 + 1); const dm = new THREE.Object3D(); let ki = 0;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { dm.position.set(-0.19 + i * 0.0292, 0.0905, -0.135 + j * 0.027); dm.scale.set(1, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); }
  dm.position.set(0, 0.0905, -0.135 + 5 * 0.027); dm.scale.set(7, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); KI.castShadow = true; KI.userData.noInk = true; LT.add(KI); U.keyboard = LT;
  box(0.16, 0.002, 0.07, std('#aeb2bc', { metalness: 0.5, roughness: 0.35 }), 0, 0.089, 0.115, LT, 0.004);
  const LID = grp(LT, 0, 0.088, -0.165); LID.rotation.x = -0.1; U.laptopLid = LID; box(0.5, 0.32, 0.012, alu, 0, 0.16, -0.008, LID, 0.008); box(0.49, 0.31, 0.004, std('#0c0d12', { roughness: 0.3 }), 0, 0.16, 0.0, LID, 0.004);
  const scr = liveScreen(0.46, 0.2875, 1280, 800, drawMarket); scr.mesh.position.set(0, 0.165, 0.0025); LID.add(scr.mesh); U.screen = scr;
  noInk(sph(0.004, std('#2a2a30'), 0, 0.31, 0.003, LID, 8, 6));
  // SECOND MONITOR (right, angled towards the chair): screen 0.5 x 0.3125 (640x400)
  const M2 = grp(g, 0.76, 0.76, -2.02, -0.5); box(0.54, 0.35, 0.028, blk, 0, 0.33, -0.016, M2, 0.01); box(0.36, 0.22, 0.05, blk, 0, 0.33, -0.05, M2, 0.025); box(0.05, 0.22, 0.035, brass, 0, 0.12, -0.08, M2, 0.01); box(0.24, 0.012, 0.16, brass, 0, 0.006, -0.06, M2, 0.005);
  const scr2 = liveScreen(0.5, 0.3125, 640, 400, drawPrice); scr2.mesh.position.set(0, 0.33, 0.0); M2.add(scr2.mesh); U.screen2 = scr2;
  // desk things: brass lamp, mug, notebook, phone, hardware wallet, a small plant, a stack of papers
  const DL = grp(g, -0.78, 0.76, -2.2, 0.5); cyl(0.07, 0.08, 0.02, brass, 0, 0.01, 0, DL, 20); rod([0, 0.02, 0], [0.02, 0.38, 0.05], 0.009, brass, DL); rod([0.02, 0.38, 0.05], [0.0, 0.44, 0.24], 0.009, brass, DL);
  const dsh = grp(DL, 0.0, 0.43, 0.26); dsh.rotation.x = 0.7; cyl(0.03, 0.08, 0.1, std('#1a7a6a', { roughness: 0.35 }), 0, 0, 0, dsh, 20); noInk(cyl(0.072, 0.072, 0.004, glowMat('#fff3c8', 3), 0, -0.051, 0, dsh, 20)).castShadow = false;
  pointLight(set, '#ffd890', 0.9, 1.8, -0.7, 1.15, -1.9, g, 'lamp');
  mug(g, -0.42, 0.76, -1.62, '#ff6a5a', 0.5); const nb = box(0.17, 0.016, 0.23, std('#1aa8a0', { roughness: 0.6 }), -0.62, 0.768, -1.72, g, 0.004); nb.rotation.y = 0.3;
  box(0.07, 0.01, 0.14, std('#1a1a22', { roughness: 0.25 }), 0.36, 0.765, -1.62, g, 0.008).rotation.y = -0.3;
  const HW = grp(g, 0.5, 0.76, -1.72, 0.4); box(0.05, 0.012, 0.09, std('#2a2c36', { roughness: 0.3 }), 0, 0.006, 0, HW, 0.006); noInk(plane(0.035, 0.022, new THREE.MeshBasicMaterial({ map: textTex(64, 40, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2a01a'; c.font = '800 26px Poppins'; c.fillText('BTC', W / 2, H / 2 + 2); }) }), 0, 0.0125, -0.012, HW)).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 4; i++) box(0.21, 0.006, 0.28, std(i % 2 ? '#f4f2ea' : '#ffffff', { roughness: 0.9 }), 0.4 + i * 0.006, 0.764 + i * 0.006, -2.15, g, 0.002).rotation.y = 0.1 + i * 0.07;
  snakePlant(g, 0.86, -2.25, 0.32, '#ffd23a', 35).position.y = 0.76;
  // ---- CHAIR at (0, -0.95): caramel leather, brass column; sitter faces -z
  const CH = officeChair(g, 0, -0.95, 0, '#d0702a', 0.34, brass); U.chair = CH;
  // ---- DISPLAY CASE of physical bitcoins (back-left corner): white plinth, gold trim, glass cube, navy velvet steps
  const DC = grp(g, -2.12, 0, -2.12); box(0.5, 0.95, 0.5, std('#f8f6f0', { roughness: 0.35 }), 0, 0.475, 0, DC, 0.01); box(0.52, 0.04, 0.52, brass, 0, 0.95, 0, DC, 0.008); box(0.52, 0.06, 0.52, brass, 0, 0.03, 0, DC, 0.008);
  box(0.4, 0.06, 0.34, std('#1e2a6a', { roughness: 0.95 }), 0, 1.0, 0.0, DC, 0.01); box(0.4, 0.06, 0.18, std('#1e2a6a', { roughness: 0.95 }), 0, 1.06, -0.08, DC, 0.01);
  [[-0.12, 1.11, -0.08, 0.035, true], [0.0, 1.115, -0.08, 0.042, true], [0.12, 1.11, -0.08, 0.035, false], [-0.1, 1.05, 0.08, 0.03, true], [0.08, 1.05, 0.08, 0.03, true]].forEach(([cx, cy, cz, cr, gd]) => { const c = coin(DC, cx, cy + cr, cz, cr, gd, Math.PI / 2 - 0.25, 0); c.rotation.order = 'YXZ'; c.rotation.set(Math.PI / 2 - 0.3, 0, 0); box(0.03, 0.02, 0.02, brass, cx, cy + 0.005, cz + 0.012, DC, 0.004); });
  const glass = new THREE.MeshStandardMaterial({ color: '#d8f0ff', roughness: 0.02, metalness: 0.2, transparent: true, opacity: 0.16, depthWrite: false });
  add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), glass), 0, 1.18, 0, DC).castShadow = false;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.012, 0.42, 0.012, brass, sx * 0.23, 1.18, sz * 0.23, DC, 0.003); for (const y of [0.97, 1.39]) for (const s of [-1, 1]) { box(0.47, 0.012, 0.012, brass, 0, y, s * 0.23, DC, 0.003); box(0.012, 0.012, 0.47, brass, s * 0.23, y, 0, DC, 0.003); }
  noInk(cyl(0.05, 0.05, 0.006, glowMat('#fff6d8', 3), 0, 1.385, 0, DC, 16)).castShadow = false; pointLight(set, '#fff2c8', 0.8, 0.9, -2.12, 1.33, -2.05, g, 'lamp');
  plane(0.14, 0.05, std('#ffffff', { map: textTex(128, 48, (c, W, H) => { c.fillStyle = '#f0b83a'; c.fillRect(0, 0, W, H); c.fillStyle = '#6a4a10'; c.fillRect(20, 16, 88, 6); c.fillRect(34, 28, 60, 5); }), metalness: 0.6, roughness: 0.3 }), 0, 0.85, 0.252, DC);
  snakePlant(g, -1.48, -2.36, 1.0, '#1e2a6a', 36);
  plantPot(g, 1.45, 0, -2.35, 1.15, '#ff6a5a', 37);
  // ---- SOFA along the left wall (facing +x): emerald velvet, mustard and coral cushions; ART above it in a gold frame
  const SF = grp(g, -2.15, 0, -0.45); const sofaM = std('#1f9a72', { roughness: 0.85 }), sofaD = std('#16805e', { roughness: 0.85 });
  box(0.84, 0.22, 1.9, sofaD, 0.02, 0.2, 0, SF, 0.04); box(0.24, 0.6, 1.9, sofaM, -0.32, 0.6, 0, SF, 0.07);
  for (const s of [-1, 1]) { box(0.86, 0.52, 0.2, sofaM, 0.02, 0.36, s * 0.95, SF, 0.08); for (const x of [-0.35, 0.38]) cyl(0.025, 0.02, 0.09, brass, x, 0.045, s * 0.9, SF, 8); }
  for (const z of [-0.43, 0.43]) { box(0.66, 0.15, 0.84, sofaM, 0.1, 0.38, z, SF, 0.06); const bc = box(0.2, 0.42, 0.82, sofaM, -0.16, 0.72, z, SF, 0.08); bc.rotation.z = -0.15; }
  const pil = (c, pat, z, rz = -0.25) => { const p2 = box(0.13, 0.36, 0.38, std('#ffffff', { map: canvasTex(128, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = pat; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(16 + i * 32, 16 + j * 32, 8, 0, 7); x.fill(); } }), roughness: 0.85 }), -0.1, 0.68, z, SF, 0.06); p2.rotation.z = rz; };
  pil('#ffc23a', '#ffffff', -0.68); pil('#ff6a5a', '#ffd23a', -0.36, -0.32); pil('#f4ead8', '#1f9a72', 0.65);
  box(0.6, 0.04, 0.42, std('#ffffff', { map: canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f4ead8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8c8a8'; c.lineWidth = 8; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, 12 + i * 26); c.lineTo(W, 12 + i * 26); c.stroke(); } c.fillStyle = '#ff6a5a'; c.fillRect(0, H - 30, W, 14); }), roughness: 0.95 }), 0.12, 0.475, 0.3, SF, 0.015).rotation.y = 0.2;
  poster(g, -2.585, 1.85, -0.45, Math.PI / 2, 1.5, 0.95, drawArt, '#f0b83a');
  // coffee table: white marble top on brass, books, a bowl of fruit, a car-key fob
  const CT = grp(g, -1.25, 0, -0.45); const marble = texM(K.paint(THREE, 256, 256, (x, hx, w, h) => { x.fillStyle = '#f6f4f0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(150,150,170,.45)'; x.lineWidth = 2; const r = rng(9); for (let i = 0; i < 9; i++) { x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); while (py < h) { px += (r() - 0.5) * 40; py += 20; x.lineTo(px, py); } x.stroke(); } }, { strength: 0.3 }), { roughness: 0.2 });
  box(0.6, 0.05, 1.0, marble, 0, 0.42, 0, CT, 0.02); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod([sx * 0.24, 0, sz * 0.42], [sx * 0.24, 0.4, sz * 0.42], 0.014, brass, CT); box(0.5, 0.012, 0.9, brass, 0, 0.12, 0, CT, 0.004);
  books(CT, 0.05, 0.445, 0.25, Math.PI / 2, 0.22, 310, ['#1aa8a0', '#ff6a5a', '#f2b632', '#2a5ad8']).rotation.z = 0;
  const BW = grp(CT, -0.05, 0.445, -0.22); cyl(0.13, 0.08, 0.08, std('#f6f2ea', { roughness: 0.3 }), 0, 0.04, 0, BW, 24); for (const [x, z, c] of [[0.03, 0.02, '#ff8a1a'], [-0.04, -0.03, '#ffd23a'], [0.0, -0.06, '#4ac83a'], [-0.05, 0.05, '#e8303a']]) sph(0.04, std(c, { roughness: 0.4 }), x, 0.1, z, BW, 12, 8);
  const KF = grp(CT, 0.12, 0.447, -0.02, 0.6); box(0.035, 0.012, 0.055, std('#1a1a22', { roughness: 0.3 }), 0, 0.006, 0, KF, 0.008); noInk(cyl(0.01, 0.01, 0.003, brass, 0, 0.0135, 0, KF, 6)); add(new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 14), chrome), 0, 0.006, -0.04, KF).rotation.x = Math.PI / 2;
  const rugT = rugTex((x, W, H) => { x.fillStyle = '#f4ead4'; x.fillRect(0, 0, W, H); const c = ['#1f9a72', '#ff6a5a', '#f2b632', '#2a5ad8']; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.strokeStyle = c[(i + j) % 4]; x.lineWidth = 14; const X = 90 + i * 170, Y = 90 + j * 170; x.beginPath(); x.moveTo(X - 60, Y); x.lineTo(X, Y - 60); x.lineTo(X + 60, Y); x.lineTo(X, Y + 60); x.closePath(); x.stroke(); }
    x.strokeStyle = '#1f9a72'; x.lineWidth = 40; x.strokeRect(40, 40, W - 80, H - 80); }, 311);
  box(2.4, 0.014, 2.6, texM(rugT, { roughness: 0.95 }), -1.25, 0.007, -0.45, g, 0.006);
  // side table with the gold-trimmed lamp (by the sofa, towards the room)
  const ST = grp(g, -2.3, 0, 0.82); cyl(0.26, 0.26, 0.04, marble, 0, 0.56, 0, ST, 28); add(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 32), brass), 0, 0.56, 0, ST).rotation.x = Math.PI / 2; cyl(0.03, 0.03, 0.54, brass, 0, 0.27, 0, ST, 10); cyl(0.18, 0.2, 0.03, brass, 0, 0.015, 0, ST, 24);
  const GL = grp(ST, 0, 0.58, 0); sph(0.1, brass, 0, 0.12, 0, GL, 20, 14); cyl(0.07, 0.08, 0.03, brass, 0, 0.015, 0, GL, 18); cyl(0.012, 0.012, 0.2, brass, 0, 0.3, 0, GL, 8);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.24, 28, 1, true), std('#fff8ea', { roughness: 0.6, side: THREE.DoubleSide, emissive: '#ffcf80', emissiveIntensity: 0.35 })), 0, 0.46, 0, GL);
  for (const y of [0.34, 0.58]) add(new THREE.Mesh(new THREE.TorusGeometry(y < 0.4 ? 0.2 : 0.17, 0.008, 6, 32), brass), 0, y, 0, GL).rotation.x = Math.PI / 2;
  noInk(sph(0.05, glowMat('#fff2d0', 2.6), 0, 0.42, 0, GL, 10, 8)).castShadow = false; pointLight(set, '#ffd8a0', 1.5, 3.2, -2.3, 1.1, 0.82, g, 'lamp');
  // sputnik chandelier over the coffee table
  const SP = grp(g, -1.25, Ht - 0.7, -0.45); rod([0, 0.7, 0], [0, 0.05, 0], 0.01, brass, SP); sph(0.06, brass, 0, 0, 0, SP, 14, 10); const bulb = glowMat('#fff4d8', 2.8);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, e = (i % 2 ? 0.45 : -0.35); const d = [Math.cos(a) * Math.cos(e) * 0.36, Math.sin(e) * 0.36, Math.sin(a) * Math.cos(e) * 0.36]; rod([0, 0, 0], d, 0.006, brass, SP); noInk(sph(0.03, bulb, ...d, SP, 10, 8)).castShadow = false; }
  pointLight(set, '#ffe2b0', 1.6, 4.0, -1.25, Ht - 0.9, -0.45, g, 'lamp');
  // ---- BOOKSHELF on the right wall (z -2.45..-1.55, facing -x): walnut, books, a model supercar, a trophy, a plant
  const BS = grp(g, 2.43, 0, -2.0, -Math.PI / 2); box(0.9, 2.2, 0.32, walnut, 0, 1.1, 0, BS, 0.012); box(0.84, 2.12, 0.02, std('#1f9a72', { roughness: 0.6 }), 0, 1.1, -0.14, BS, 0);
  for (let k = 0; k < 5; k++) { const y = 0.06 + k * 0.45; box(0.84, 0.025, 0.3, walnut, 0, y, 0.01, BS, 0.004); if (k === 0 || k === 2) books(BS, k ? -0.12 : 0, y + 0.0125, 0.03, 0, k ? 0.5 : 0.78, 312 + k); }
  books(BS, 0.18, 0.06 + 0.45 * 3 + 0.0125, 0.03, 0, 0.38, 316);
  const car = modelCar(BS, -0.12, 0.06 + 0.45 + 0.0125, 0.02, 0.4, 1.0); U.modelCar = car;
  const TR = grp(BS, -0.2, 0.06 + 0.45 * 3 + 0.0125, 0.03); cyl(0.05, 0.06, 0.05, std('#1a1a22'), 0, 0.025, 0, TR, 14); cyl(0.012, 0.012, 0.08, brass, 0, 0.09, 0, TR, 8); add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.03, 0.1, 18, 1, true), std('#f0b83a', { metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide })), 0, 0.18, 0, TR);
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), brass), s * 0.07, 0.19, 0, TR).rotation.z = s * Math.PI / 2;
  trailingPlant(BS, 0.2, 0.06 + 0.45 * 4 + 0.0125, 0.02, 313, 0.5); figure(BS, -0.2, 0.06 + 0.45 * 4 + 0.0125, 0.03, '#ff6a5a', '#f6f2ec', '#1f9a72', 1.4);
  coin(BS, 0.25, 0.06 + 0.45 + 0.0125 + 0.04, 0.0, 0.04, true, Math.PI / 2, 0).rotation.set(Math.PI / 2 - 0.2, 0, 0);
  // ---- TV (right wall, facing -x), screen centre (2.55, 1.4, -0.55), 1.2 x 0.675, over a long media unit
  const TVG = grp(g); box(0.04, 0.72, 1.24, std('#16161c', { roughness: 0.35 }), 2.575, 1.4, -0.55, TVG, 0.012);
  const tv = liveScreen(1.2, 0.675, 1280, 720, drawTV); tv.mesh.position.set(2.553, 1.4, -0.55); tv.mesh.rotation.y = -Math.PI / 2; TVG.add(tv.mesh); U.tv = tv;
  const MU = grp(g, 2.4, 0, -0.55); box(0.38, 0.46, 1.7, walnut, 0, 0.27, 0, MU, 0.015); box(0.4, 0.03, 1.72, brass, 0, 0.515, 0, MU, 0.006); for (const z of [-0.57, 0, 0.57]) box(0.012, 0.36, 0.54, std('#7a4022', { roughness: 0.4 }), -0.19, 0.28, z, MU, 0.006);
  for (const z of [-0.75, 0.75]) cyl(0.02, 0.015, 0.05, brass, 0, 0.025, z, MU, 8);
  const SPK = grp(MU, 0, 0.53, -0.7); box(0.14, 0.26, 0.14, std('#f4f2ee', { roughness: 0.5 }), 0, 0.13, 0, SPK, 0.02); noInk(cyl(0.045, 0.045, 0.01, std('#3a3a46'), -0.071, 0.15, 0, SPK, 16)).rotation.z = Math.PI / 2;
  plantPot(MU, 0, 0.53, 0.62, 0.42, '#ffd23a', 314); const GB = grp(MU, 0, 0.53, 0.25); for (let i = 0; i < 3; i++) goldBar(GB, 0, i * 0.035, (i - 1) * 0.0, 0.3 * i, true, 0.12);
  // ---- FRONT DOOR (right wall, opening z 0.87..1.75): hinge at z 1.75, swings into the room with rotation.y > 0
  const DP = grp(g, 2.56, 0, 1.75); U.door = DP; const doorM = texM(doorTex('#6a3a22'), { roughness: 0.4 });
  box(0.05, 2.08, 0.86, doorM, 0, 1.04, -0.44, DP, 0.008); box(0.03, 0.6, 0.03, brass, -0.04, 1.05, -0.78, DP, 0.008); for (const y of [0.8, 1.3]) box(0.03, 0.03, 0.03, brass, -0.03, y, -0.78, DP, 0.004);
  for (const [z0, h] of [[0.82, 2.14], [1.8, 2.14]]) box(0.03, h, 0.07, white, 2.585, h / 2, z0, g, 0.008); box(0.03, 0.07, 1.05, white, 2.585, 2.14, 1.31, g, 0.008);
  // coat hooks with a jacket, a doormat
  const CK = grp(g, 2.58, 1.65, 2.0); box(0.03, 0.05, 0.3, walnut, 0, 0, 0, CK, 0.01); for (let k = 0; k < 2; k++) rod([0, 0, -0.07 + k * 0.14], [-0.07, 0.03, -0.07 + k * 0.14], 0.008, brass, CK);
  box(0.1, 0.7, 0.34, std('#d04a2a', { roughness: 0.85 }), -0.07, -0.35, 0.0, CK, 0.06).rotation.x = 0.04;
  plane(0.55, 0.85, std('#ffffff', { map: canvasTex(256, 384, (x, W, H) => { x.fillStyle = '#2a7a5a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#f2c23a'; x.lineWidth = 14; x.strokeRect(20, 20, W - 40, H - 40); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(40, 60 + i * 52); x.lineTo(W - 40, 60 + i * 52); x.stroke(); } }), roughness: 0.95 }), 2.2, 0.006, 1.31, g).rotation.x = -Math.PI / 2;
  // ---- ENTRY HALL behind the door (bright): cream walls, tile floor, a white front door with glass, console + mirror, pendant
  const LD = grp(g); tbox(1.8, 0.2, 2.2, T.hfloor, 0.6, 3.7, -0.1, 1.3, LD, { roughness: 0.35 }); tbox(0.2, 3.0, 2.2, T.hall, 2, 4.7, 1.4, 1.3, LD); tbox(1.8, 3.0, 0.2, T.hall, 2, 3.7, 1.4, 0.2, LD); tbox(1.8, 3.0, 0.2, T.hall, 2, 3.7, 1.4, 2.4, LD); tbox(1.8, 0.2, 2.2, T.ceil, 2, 3.7, Ht + 0.1, 1.3, LD);
  LD.children.forEach(m => (m.userData.noInk = true));
  const FD = grp(LD, 4.58, 0, 1.3); box(0.05, 2.1, 0.92, texM(doorTex('#f4f2ec'), { roughness: 0.4 }), 0, 1.05, 0, FD, 0.008); for (const s of [-1, 1]) box(0.03, 2.16, 0.07, white, -0.02, 1.08, s * 0.49, FD, 0.006);
  plane(0.3, 0.5, new THREE.MeshBasicMaterial({ color: '#bfe4ff' }), -0.03, 1.6, 0, FD, -Math.PI / 2).userData.noInk = true; sph(0.03, brass, -0.05, 1.0, -0.35, FD, 10, 8);
  const CS = grp(LD, 3.6, 0, 2.18, Math.PI); box(0.9, 0.04, 0.32, walnut, 0, 0.8, 0, CS, 0.01); for (const s of [-1, 1]) box(0.03, 0.8, 0.28, brass, s * 0.42, 0.4, 0, CS, 0.006);
  const KB2 = grp(CS, 0.2, 0.82, 0); cyl(0.1, 0.06, 0.05, std('#1aa8a0', { roughness: 0.3 }), 0, 0.025, 0, KB2, 20); plantPot(CS, -0.25, 0.82, 0, 0.4, '#ff6a5a', 315);
  const MR = grp(LD, 3.6, 1.55, 2.29, Math.PI); add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 40), brass), 0, 0, 0, MR); add(new THREE.Mesh(new THREE.CircleGeometry(0.33, 40), std('#cfe6f4', { metalness: 0.9, roughness: 0.08 })), 0, 0, -0.005, MR);
  noInk(sph(0.1, glowMat('#fff6e0', 2.2), 3.7, Ht - 0.35, 1.3, LD, 14, 10)).castShadow = false; rod([3.7, Ht, 1.3], [3.7, Ht - 0.3, 1.3], 0.006, std('#1a1a22'), LD); pointLight(set, '#fff0d8', 2.6, 3.8, 3.6, 2.2, 1.3, LD, 'fixed');
  plane(0.6, 1.6, std('#ffffff', { map: canvasTex(128, 384, (x, W, H) => { x.fillStyle = '#ff6a5a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffd23a'; x.lineWidth = 8; x.strokeRect(10, 10, W - 20, H - 20); }), roughness: 0.95 }), 3.7, 0.006, 1.3, LD).rotation.x = -Math.PI / 2;
  // ---- general light: laptop glow on the sitter, warm room fill from the front, bounce off the window wall
  pointLight(set, '#cfe6ff', 1.3, 2.0, 0, 1.15, -1.7, g, 'fixed'); pointLight(set, '#ffe6c8', 2.4, 7.0, 0, 2.2, 1.4, g, 'fixed');
  pointLight(set, '#ffd8a8', 1.1, 3.5, 0, 2.3, -1.9, g, 'lamp'); pointLight(set, '#ffe0b8', 1.0, 3.5, 1.7, 2.3, -0.6, g, 'lamp');
  ink(g, 0.009); wb.mesh.userData.noInk = true;
  U.anchors = { deskTop: [0, 0.76, -1.925], deskFront: -1.5, chair: [0, 0, -0.95], screen: [0, 1.01, -2.0], screen2: [0.76 - 0.33 * Math.sin(0.5) * 0, 1.09, -2.02], keyboard: [0, 0.85, -1.84], mouse: [0.22, 0.85, -1.72],
    tv: [2.553, 1.4, -0.55], doorHinge: [2.56, 0, 1.75], doorCentreClosed: [2.56, 1.04, 1.31], hallway: [3.7, 0, 1.3], window: [0, 1.73, -2.66], sofaSeats: [[-1.95, 0.45, -0.88], [-1.95, 0.45, -0.02]], coffeeTable: [-1.25, 0.445, -0.45],
    displayCase: [-2.12, 1.18, -2.12], modelCar: [2.42, 0.52, -1.88], goldLamp: [-2.3, 1.0, 0.82], livingStand: [[0.3, 0, 1.55], [-0.8, 0, 1.6], [1.4, 0, 1.45]] };
}
// a stylised orange supercar model (wedge body, black glass, wheels); length ~0.4*s along local x
function modelCar(p, x, y, z, ry = 0, s = 1) { const g = grp(p, x, y, z, ry); g.scale.setScalar(s); const paint = std('#ff7a1a', { roughness: 0.2, metalness: 0.4 }), glass = std('#1a2a3a', { roughness: 0.1, metalness: 0.5 }), tyre = std('#141418', { roughness: 0.6 }), rim = std('#d8dce4', { metalness: 0.85, roughness: 0.2 });
  profile([[-0.2, 0.03], [0.2, 0.03], [0.21, 0.06], [0.14, 0.075], [0.02, 0.085], [-0.15, 0.08], [-0.21, 0.065]], 0.16, paint, g, 0.008);
  profile([[-0.06, 0.084], [0.03, 0.085], [0.0, 0.12], [-0.1, 0.115], [-0.12, 0.09]], 0.13, glass, g, 0.006);
  for (const sx of [-0.13, 0.13]) for (const sz of [-1, 1]) { const w = cyl(0.03, 0.03, 0.03, tyre, sx, 0.03, sz * 0.07, g, 18); w.rotation.x = Math.PI / 2; const h = cyl(0.018, 0.018, 0.032, rim, sx, 0.03, sz * 0.07, g, 10); h.rotation.x = Math.PI / 2; }
  box(0.01, 0.012, 0.12, std('#ff3a2a', { emissive: '#ff2a1a', emissiveIntensity: 0.6 }), -0.205, 0.06, 0, g, 0.003); box(0.006, 0.01, 0.14, std('#1a1a22'), -0.21, 0.09, 0, g, 0.002); return g; }

// ---- CLOSET: walk-in bathroom closet, interior x 6.0..8.0, z -2.0..0.2, ceiling 2.6, open to +z through a framed doorway
function buildCloset(g, U, set) { const Ht = 2.6, X0 = 6.0, X1 = 8.0, Z0 = -2.0, Z1 = 0.2, XC = 7.0;
  const T = { floor: tileTex({ a: '#f4f0e6', grout: '#9ab8c0', n: 6, seed: 401 }), wall: wallpaperTex(), out: tileTex({ a: '#ffffff', grout: '#c8d4d8', n: 8, seed: 403, brick: true }), ceil: plasterTex({ base: '#f4f0e8', seed: 404 }), bfloor: tileTex({ a: '#e8eef0', grout: '#90a8b0', n: 4, seed: 405 }) };
  tbox(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.2, T.floor, 0.6, XC, -0.1, (Z0 + Z1) / 2 - 0.1, g, { roughness: 0.3 });
  tbox(X1 - X0 + 0.4, Ht + 0.2, 0.2, T.wall, 2, XC, Ht / 2, Z0 - 0.1, g); for (const x of [X0 - 0.1, X1 + 0.1]) tbox(0.2, Ht + 0.2, Z1 - Z0 + 0.2, T.wall, 2, x, Ht / 2, (Z0 + Z1) / 2 - 0.1, g);
  tbox(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.2, T.ceil, 2, XC, Ht + 0.1, (Z0 + Z1) / 2 - 0.1, g);
  // the bathroom wall the closet opens from (white subway tile), with the doorway x 6.15..7.85, y 0..2.25; a bathroom floor in front
  for (const [x0, x1, y0, y1] of [[4.4, 6.15, -0.1, Ht + 0.1], [7.85, 9.6, -0.1, Ht + 0.1], [6.15, 7.85, 2.25, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.16, T.out, 0.8, (x0 + x1) / 2, (y0 + y1) / 2, Z1 + 0.08, g, { roughness: 0.25 });
  tbox(5.2, 0.2, 3.0, T.bfloor, 0.6, XC, -0.1, Z1 + 1.6, g, { roughness: 0.3 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#efe2c8', { roughness: 0.55 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.22 });
  for (const s of [-1, 1]) box(0.08, 2.3, 0.06, white, XC + s * 0.89, 1.15, Z1 + 0.18, g, 0.01); box(1.86, 0.08, 0.06, white, XC, 2.29, Z1 + 0.18, g, 0.01);
  // an open louvred door folded back against the bathroom wall (left)
  const OD = grp(g, 6.11, 0, Z1 + 0.2, -Math.PI * 0.92 + Math.PI); OD.rotation.y = -1.45; box(0.82, 2.2, 0.04, white, -0.41, 1.1, 0.02, OD, 0.01);
  for (let k = 0; k < 18; k++) box(0.66, 0.04, 0.012, std('#e8e6e0', { roughness: 0.5 }), -0.41, 0.25 + k * 0.1, 0.045, OD, 0.004); sph(0.025, chrome, -0.76, 1.0, 0.06, OD, 10, 8);
  // built-in white shelving across the back wall, depth 0.42 (z -2.0..-1.58); shelf tops at y + 0.0125
  const SY = [0.45, 0.9, 1.3, 1.95, 2.35]; for (const y of SY) { box(X1 - X0 - 0.04, 0.025, 0.44, white, XC, y, Z0 + 0.22, g, 0.006); box(X1 - X0 - 0.04, 0.04, 0.02, white, XC, y - 0.02, Z0 + 0.43, g, 0.004); }
  for (const x of [X0 + 0.03, X1 - 0.03]) box(0.03, 2.4, 0.44, white, x, 1.2, Z0 + 0.22, g, 0.006);
  const top = (k) => SY[k] + 0.0125, sz = Z0 + 0.22;
  // floor: laundry basket and a bin of cleaning stuff; bottom shelf: baskets
  basket(g, 7.55, 0, -0.9, 0.5, 0.5, 0.36, 0.2, '#c89050'); box(0.3, 0.06, 0.22, std('#ff8ab8', { roughness: 0.9 }), 7.52, 0.5, -0.9, g, 0.03);
  basket(g, 6.4, top(0), sz, 0.5, 0.26, 0.34, 0, '#d8a060'); basket(g, 7.0, top(0), sz, 0.5, 0.26, 0.34, 0, '#b88048'); basket(g, 7.6, top(0), sz, 0.5, 0.26, 0.34, 0, '#d8a060');
  // towels
  towelStack(g, 6.35, top(1), sz, ['#1aa8a0', '#f4f2ea', '#1aa8a0', '#ffd23a', '#f4f2ea']); towelStack(g, 7.0, top(1), sz, ['#ff6a5a', '#ff6a5a', '#f4f2ea', '#ff8a7a']); towelStack(g, 7.65, top(1), sz, ['#2a6ad8', '#f4f2ea', '#2a6ad8', '#9ad8e8', '#ffffff']);
  towelStack(g, 6.38, top(2), sz, ['#ffd23a', '#f4f2ea', '#ffd23a'], 0.05, 0.36, 0.32, 0.07); towelStack(g, 7.62, top(2), sz, ['#f4f2ea', '#9a4ad8', '#f4f2ea'], -0.05, 0.36, 0.32, 0.07);
  sprayBottle(g, 7.3, top(2), sz + 0.12, '#3ac8ff', -0.3); sprayBottle(g, 6.72, top(2), sz + 0.1, '#ff5a8a', 0.3);
  // upper shelves: boxes with label shapes, a first aid box, a wicker basket; top: extra pillows and big boxes
  cardBox(g, 6.38, top(3), sz, 0.4, 0.3, 0.36, 0.04, '#c8945a', '#f4efe2', 1); const FA = grp(g, 7.0, top(3), sz + 0.03); box(0.34, 0.22, 0.24, std('#f8f8f6', { roughness: 0.35 }), 0, 0.11, 0, FA, 0.03);
  for (const [w, h] of [[0.1, 0.03], [0.03, 0.1]]) noInk(box(w, h, 0.004, std('#e8302a'), 0, 0.12, 0.122, FA, 0)); box(0.08, 0.02, 0.02, std('#c8c8cc'), 0, 0.23, 0, FA, 0.006);
  basket(g, 7.6, top(3), sz, 0.42, 0.24, 0.34, -0.05, '#b88048');
  cardBox(g, 6.45, top(4), sz, 0.5, 0.22, 0.38, -0.03, '#d8a06a', '#ffffff', 2); box(0.5, 0.18, 0.36, std('#f4ead8', { roughness: 0.9 }), 7.05, top(4) + 0.09, sz, g, 0.08); box(0.46, 0.16, 0.34, std('#9ad8e8', { roughness: 0.9 }), 7.6, top(4) + 0.08, sz, g, 0.07);
  // right wall: hooks with two hanging bath towels (pleated drapes) over a towel rail
  for (const [z, c] of [[-1.3, '#ff8ab8'], [-0.55, '#f8f4ec']]) { rod([X1, 1.75, z], [X1 - 0.08, 1.78, z], 0.01, chrome, g); sph(0.016, chrome, X1 - 0.08, 1.78, z, g, 8, 6);
    const d = curtain(g, X1 - 0.06, z, -Math.PI / 2, 0.42, 0.9, c, z * 7); d.geometry.translate(0, -0.45, 0); d.position.y = 1.76; }
  rod([X1 - 0.07, 1.0, -1.6], [X1 - 0.07, 1.0, -0.2], 0.014, chrome, g); for (const z of [-1.6, -0.2]) rod([X1, 1.0, z], [X1 - 0.07, 1.0, z], 0.01, chrome, g);
  { const d = curtain(g, X1 - 0.07, -0.9, -Math.PI / 2, 0.6, 0.5, '#1aa8a0', 4); d.geometry.translate(0, -0.25, 0); d.position.y = 1.0; }
  for (const z of [-0.95, -0.5]) { const sl = box(0.12, 0.06, 0.26, std('#ff8ab8', { roughness: 0.9 }), X1 - 0.25, 0.03, z, g, 0.03); sl.rotation.y = 0.2; }
  const MI = grp(g, X0 + 0.02, 1.5, -1.0, Math.PI / 2); box(0.5, 0.8, 0.03, std('#f0b83a', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, MI, 0.012); add(new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.74), std('#cfe6f4', { metalness: 0.9, roughness: 0.08 })), 0, 0, 0.017, MI).userData.noInk = true;
  for (const z of [-0.45, -0.25]) rod([X0, 1.35, z], [X0 + 0.08, 1.38, z], 0.008, chrome, g); box(0.06, 0.4, 0.14, std('#2a6ad8', { roughness: 0.8 }), X0 + 0.08, 1.15, -0.35, g, 0.03);
  // flush ceiling light
  noInk(sph(0.16, glowMat('#fff8ea', 2.2), XC, Ht - 0.02, -0.9, g, 18, 8)).scale.y = 0.35; pointLight(set, '#fff4e0', 1.5, 4.5, XC, Ht - 0.35, -0.9, g, 'fixed');
  pointLight(set, '#ffe8cc', 0.9, 5.0, XC, 1.9, 1.2, g, 'fixed');
  ink(g, 0.008);
  // THE POPCORN TIN on the middle shelf (y 1.3), front centre, with the tiny computer inside on a bed of popcorn
  const tin = popcornTin(THREE); tin.position.set(XC, top(2), -1.8); tin.rotation.y = 0.35; g.add(tin); U.tin = tin; U.tinLid = tin.userData.lid;
  const pc = tinyComputer(THREE); pc.position.set(0.01, 0.036, 0.0); pc.rotation.set(0.06, -0.35 + 0.5, 0.05); tin.userData.inside.add(pc); U.tinComputer = pc;
  U.anchors = { ...U.anchors, closetFront: [XC, 0, -0.5], closetDoorway: [XC, 0, 0.6], tin: [XC, top(2), -1.8], tinTop: [XC, top(2) + 0.36, -1.8], tinComputer: [XC, top(2) + 0.21, -1.8] };
}

// ---- BASEMENT: interior x -8.0..-3.2, z -2.6..2.2, ceiling 2.5 (exposed joists), open to +z. Checker vinyl tiles, with a
// cut-open section (concrete hole x -6.05..-5.15, z -0.9..-0.1) holding a floor safe whose lid hinges at the back edge.
function buildBasement(g, U, set) { const Ht = 2.5, X0 = -8.0, X1 = -3.2, XC = -5.6, Z0 = -2.6, Z1 = 2.2;
  const T = { tile: checkerTex({ a: '#f2e6c8', b: '#d0543a', seed: 501 }), conc: concreteTex({ base: '#cfcac0', seed: 502 }), wall: concreteTex({ base: '#d8d2c4', seed: 503 }), raw: concreteTex({ base: '#a8a49c', seed: 504, ties: false }), joist: K.planks(THREE, { base: '#d8a868', n: 6, seed: 505, nails: false }) };
  const HX0 = -6.05, HX1 = -5.15, HZ0 = -0.9, HZ1 = -0.1;          // concrete hole
  const TX0 = -6.2, TX1 = -5.0, TZ0 = -1.05, TZ1 = 0.05;            // tile cut back further
  const FX0 = X0 - 0.2, FX1 = X1 + 0.2, FZ0 = Z0 - 0.2, FZ1 = Z1 + 0.3;
  const slab = (x0, x1, z0, z1, y0, y1, Tx, tile) => (x1 > x0 && z1 > z0) && tbox(x1 - x0, y1 - y0, z1 - z0, Tx, tile, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, g, { roughness: Tx === T.tile ? 0.35 : 0.9 });
  const ring = (ax0, ax1, az0, az1, y0, y1, Tx, tile) => { slab(FX0, ax0, FZ0, FZ1, y0, y1, Tx, tile); slab(ax1, FX1, FZ0, FZ1, y0, y1, Tx, tile); slab(ax0, ax1, FZ0, az0, y0, y1, Tx, tile); slab(ax0, ax1, az1, FZ1, y0, y1, Tx, tile); };
  ring(TX0, TX1, TZ0, TZ1, -0.02, 0.0, T.tile, 1.2);   // tile layer, top y = 0
  ring(HX0, HX1, HZ0, HZ1, -0.3, -0.02, T.raw, 1.0);    // concrete slab under it
  // pit walls down to the safe
  slab(HX0 - 0.1, HX0, HZ0, HZ1, -0.78, -0.3, T.raw, 1); slab(HX1, HX1 + 0.1, HZ0, HZ1, -0.78, -0.3, T.raw, 1); slab(HX0 - 0.1, HX1 + 0.1, HZ0 - 0.1, HZ0, -0.78, -0.3, T.raw, 1); slab(HX0 - 0.1, HX1 + 0.1, HZ1, HZ1 + 0.1, -0.78, -0.3, T.raw, 1);
  slab(HX0, HX1, HZ0, HZ1, -0.84, -0.78, T.raw, 1);
  // walls and ceiling
  tbox(X1 - X0 + 0.4, Ht + 0.2, 0.2, T.wall, 2.0, XC, Ht / 2, Z0 - 0.1, g, { roughness: 0.9 }); for (const x of [X0 - 0.1, X1 + 0.1]) tbox(0.2, Ht + 0.2, Z1 - Z0 + 0.2, T.wall, 2.0, x, Ht / 2, (Z0 + Z1) / 2 - 0.1, g, { roughness: 0.9 });
  tbox(X1 - X0 + 0.4, 0.06, Z1 - Z0 + 0.2, T.joist, 1.2, XC, Ht + 0.23, (Z0 + Z1) / 2 - 0.1, g, { roughness: 0.8 });
  g.children.forEach(m => (m.userData.noInk = true));
  const wood = texM(K.planks(THREE, { base: '#e0b070', n: 4, seed: 506, nails: false }), { roughness: 0.7 }); for (let i = 0; i < 12; i++) box(0.06, 0.2, Z1 - Z0 + 0.1, wood, X0 + 0.2 + i * 0.4, Ht + 0.1, (Z0 + Z1) / 2 - 0.05, g, 0.004);
  // a painted yellow band low on the walls (bright, readable) and a skirting stripe
  const band = std('#ffc21a', { roughness: 0.6 }); box(X1 - X0, 0.12, 0.02, band, XC, 0.9, Z0 + 0.01, g, 0.004); for (const x of [X0 + 0.01, X1 - 0.01]) box(0.02, 0.12, Z1 - Z0, band, x, 0.9, (Z0 + Z1) / 2, g, 0.004);
  // ---- the cut: jagged concrete chunks round the tile edge, broken tile shards, rubble piles, a sledgehammer and a crowbar
  const r = rng(507), chunkM = std('#b8b2a8', { roughness: 0.95 }), chunkD = std('#8a857c', { roughness: 0.95 }), shard = [std('#f2e6c8', { roughness: 0.4 }), std('#d0543a', { roughness: 0.4 })];
  const chunk = (x, y, z, s, m = chunkM) => { const geo = new THREE.IcosahedronGeometry(s, 0); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setXYZ(i, pa.getX(i) * (0.7 + r() * 0.6), pa.getY(i) * (0.4 + r() * 0.3), pa.getZ(i) * (0.7 + r() * 0.6)); geo.computeVertexNormals(); const c = add(new THREE.Mesh(geo, m), x, y, z, g); c.rotation.y = r() * 6; return c; };
  for (let i = 0; i < 26; i++) { const t = i / 26, side = Math.floor(t * 4), u = (t * 4) % 1; let x, z; if (side === 0) { x = TX0 + u * (TX1 - TX0); z = TZ0 + 0.05; } else if (side === 1) { x = TX1 - 0.05; z = TZ0 + u * (TZ1 - TZ0); } else if (side === 2) { x = TX1 - u * (TX1 - TX0); z = TZ1 - 0.05; } else { x = TX0 + 0.05; z = TZ1 - u * (TZ1 - TZ0); }
    chunk(x + (r() - 0.5) * 0.05, -0.01, z + (r() - 0.5) * 0.05, 0.03 + r() * 0.03, r() < 0.3 ? chunkD : chunkM); }
  for (const [cx, cz, n] of [[-4.75, -0.75, 14], [-6.45, -0.2, 10], [-4.9, 0.3, 6]]) for (let i = 0; i < n; i++) chunk(cx + (r() - 0.5) * 0.35, 0.01 + r() * 0.03, cz + (r() - 0.5) * 0.3, 0.03 + r() * 0.05, r() < 0.3 ? chunkD : chunkM);
  for (let i = 0; i < 12; i++) { const s = box(0.08 + r() * 0.1, 0.03, 0.06 + r() * 0.08, shard[i % 2], -4.75 + (r() - 0.5) * 0.6 + (i > 7 ? -1.6 : 0), 0.012, -0.55 + (r() - 0.5) * 0.8, g, 0.004); s.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3); s.userData.noInk = true; }
  const SH = grp(g, -4.55, 0.035, 0.15, 0.6); const hd = box(0.08, 0.08, 0.2, std('#2a2c34', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0, SH, 0.012); rod([0, 0, 0], [0.75, 0, 0.02], 0.016, std('#f2b632', { roughness: 0.5 }), SH); box(0.16, 0.04, 0.04, std('#e8302a', { roughness: 0.5 }), 0.68, 0, 0.02, SH, 0.012);
  const CB = grp(g, -6.6, 0.018, 0.2, -0.4); rod([0, 0, 0], [0.7, 0, 0], 0.017, std('#d8302a', { metalness: 0.4, roughness: 0.4 }), CB); rod([0.7, 0, 0], [0.76, 0.02, 0.05], 0.012, std('#d8302a', { metalness: 0.4, roughness: 0.4 }), CB);
  // jackhammer leaning on the right, against a 5-gallon bucket
  const JH = grp(g, -4.3, 0, -1.4, -0.3); const JB = grp(JH, 0, 0, 0); JB.rotation.z = 0.18; cyl(0.012, 0.008, 0.3, std('#9aa0aa', { metalness: 0.8, roughness: 0.3 }), 0, 0.15, 0, JB, 10); cyl(0.07, 0.07, 0.42, std('#ff8a1a', { roughness: 0.4 }), 0, 0.5, 0, JB, 16); box(0.14, 0.12, 0.16, std('#2a2c34', { roughness: 0.4 }), 0, 0.76, 0, JB, 0.02); rod([-0.26, 0.86, 0], [0.26, 0.86, 0], 0.018, std('#1a1a22'), JB); for (const s of [-1, 1]) rod([s * 0.08, 0.76, 0], [s * 0.2, 0.86, 0], 0.014, std('#1a1a22'), JB);
  const BK = grp(g, -4.0, 0, -1.65); add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.38, 22, 1, true), std('#ffb21a', { roughness: 0.4, side: THREE.DoubleSide })), 0, 0.19, 0, BK); cyl(0.13, 0.13, 0.01, std('#ffb21a'), 0, 0.005, 0, BK, 18); add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.008, 4, 24), std('#e89a10')), 0, 0.38, 0, BK).rotation.x = Math.PI / 2;
  // ---- THE SAFE set in the hole: teal-green steel with gold pinstripes; lid hinged at the back (z = HZ0 + 0.06) opens towards +z
  const SAFE = grp(g, XC, 0, (HZ0 + HZ1) / 2); U.safe = SAFE; const sw = 0.78, sd = 0.68, sy0 = -0.72, sy1 = -0.1, th = 0.06; const steel = std('#1f7a6a', { metalness: 0.45, roughness: 0.35 }), steelD = std('#155a4e', { metalness: 0.45, roughness: 0.4 }), goldT = std('#f2c23a', { metalness: 0.8, roughness: 0.25 });
  box(sw, th, sd, steelD, 0, sy0 + th / 2, 0, SAFE, 0.01); for (const s of [-1, 1]) { box(th, sy1 - sy0, sd, steel, s * (sw / 2 - th / 2), (sy0 + sy1) / 2, 0, SAFE, 0.01); box(sw, sy1 - sy0, th, steel, 0, (sy0 + sy1) / 2, s * (sd / 2 - th / 2), SAFE, 0.01); }
  const felt = std('#c8283a', { roughness: 0.95 }); box(sw - 2 * th, 0.01, sd - 2 * th, felt, 0, sy0 + th + 0.005, 0, SAFE, 0); for (const s of [-1, 1]) { box(0.006, sy1 - sy0 - th - 0.02, sd - 2 * th, felt, s * (sw / 2 - th - 0.003), (sy0 + th + sy1) / 2, 0, SAFE, 0); box(sw - 2 * th, sy1 - sy0 - th - 0.02, 0.006, felt, 0, (sy0 + th + sy1) / 2, s * (sd / 2 - th - 0.003), SAFE, 0); }
  for (const s of [-1, 1]) { box(sw + 0.02, 0.02, th + 0.01, goldT, 0, sy1 - 0.01, s * (sd / 2 - th / 2), SAFE, 0.004); box(th + 0.01, 0.02, sd + 0.02, goldT, s * (sw / 2 - th / 2), sy1 - 0.01, 0, SAFE, 0.004); }   // gold rim at the mouth
  // contents (interior floor y = sy0 + th + 0.01): cash bricks left, gold and silver bars right, coins scattered on top
  const IN = grp(SAFE, 0, sy0 + th + 0.01, 0); U.safeContents = IN; const ix = sw / 2 - th - 0.01, iz = sd / 2 - th - 0.01;
  for (let k = 0; k < 3; k++) for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) { if (k === 2 && (i + j) % 3 === 0) continue; cashBrick(IN, -ix + 0.085 + i * 0.165, k * 0.05, -iz + 0.04 + j * 0.077, (r() - 0.5) * 0.08, 0.16, 0.05, 0.072); }
  for (let k = 0; k < 3; k++) for (let i = 0; i < (k === 2 ? 2 : 4); i++) for (let j = 0; j < (k === 2 ? 2 : 3); j++) { const silver = (k === 1 && j === 2) || (k === 0 && i === 3);
    goldBar(IN, 0.045 + (k === 2 ? 0.075 : 0) + i * 0.074, k * 0.035, -0.18 + (k === 2 ? 0.09 : 0) + j * 0.165, Math.PI / 2 + (r() - 0.5) * 0.05, !silver, 0.15); }
  for (let i = 0; i < 14; i++) { const onCash = i < 7; coin(IN, onCash ? -0.28 + r() * 0.26 : 0.06 + r() * 0.2, (onCash ? 0.15 : (i % 2 ? 0.105 : 0.07)) + 0.006, -0.22 + r() * 0.44, 0.024, r() < 0.75, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3); }
  // the lid (safeDoor): pivot on the back edge; rotation.x = -k * 1.9 opens it (k 0..1)
  const LIDP = grp(SAFE, 0, sy1, -sd / 2 + 0.01); U.safeDoor = LIDP; const LD = grp(LIDP, 0, 0, sd / 2 - 0.01);
  box(sw - 0.02, 0.07, sd - 0.02, steel, 0, 0.035, 0, LD, 0.012); const plate = std('#8a929e', { metalness: 0.3, roughness: 0.75 }); box(sw - 0.16, 0.014, sd - 0.16, plate, 0, -0.005, 0, LD, 0.006);
  for (let i = 0; i < 4; i++) { const b = cyl(0.016, 0.016, 0.1, chrome4(), -0.24 + i * 0.16, 0.035, sd / 2 + 0.02, LD, 12); b.rotation.x = Math.PI / 2; } for (const [rx, rz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sph(0.012, chrome4(), rx * (sw / 2 - 0.12), -0.014, rz * (sd / 2 - 0.12), LD, 8, 6);
  box(0.24, 0.03, 0.16, std('#2a2c34', { metalness: 0.5, roughness: 0.35 }), -0.12, -0.022, 0.05, LD, 0.006); for (const [w, d, z, x] of [[sw - 0.1, 0.012, -sd / 2 + 0.06, 0], [sw - 0.1, 0.012, sd / 2 - 0.06, 0], [0.012, sd - 0.11, 0, -sw / 2 + 0.05], [0.012, sd - 0.11, 0, sw / 2 - 0.05]]) box(w, 0.006, d, goldT, x, 0.072, z, LD, 0);
  const dialT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#e8ecf2'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a22'; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; c.save(); c.translate(W / 2, H / 2); c.rotate(a); c.fillRect(-2, -W / 2 + 10, 4, i % 5 ? 14 : 28); c.restore(); } c.beginPath(); c.arc(W / 2, H / 2, 40, 0, 7); c.fill(); });
  const dial = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.03, 32), [chrome4(), std('#ffffff', { map: dialT, metalness: 0.5, roughness: 0.3 }), chrome4()]), -0.12, 0.085, 0.05, LD);
  cyl(0.025, 0.025, 0.03, chrome4(), -0.12, 0.11, 0.05, LD, 16); const HND = grp(LD, 0.17, 0.09, 0.06); cyl(0.03, 0.03, 0.03, chrome4(), 0, 0, 0, HND, 16); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; rod([0, 0.01, 0], [Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09], 0.008, chrome4(), HND); sph(0.016, chrome4(), Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09, HND, 10, 8); }
  noInk(plane(0.12, 0.04, std('#ffffff', { map: textTex(128, 40, (c, W, H) => { c.fillStyle = '#f2c23a'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a3a0a'; c.fillRect(16, 14, 96, 6); c.fillRect(30, 26, 68, 4); }), metalness: 0.6, roughness: 0.3 }), 0, 0.0715, 0.24, LD)).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const hg = cyl(0.02, 0.02, 0.1, chrome4(), s * 0.25, 0.02, -sd / 2 + 0.02, LIDP, 12); hg.rotation.z = Math.PI / 2; }
  pointLight(set, '#fff0c8', 1.1, 1.2, XC, -0.05, (HZ0 + HZ1) / 2 + 0.3, g, 'fixed');
  // evidence markers (the page can hide them before the raid)
  U.evidence.push(evidenceTent(g, -4.95, 0.1, 1, 0.3), evidenceTent(g, -6.3, -0.35, 2, -0.2));
  // ---- back wall: furnace + water heater (left), ducts and copper pipes; metal shelving (right of centre); a small high window
  const FU = grp(g, -7.0, 0, -2.2); box(0.7, 1.4, 0.65, std('#3a8ad8', { roughness: 0.35, metalness: 0.2 }), 0, 0.7, 0, FU, 0.02); box(0.6, 0.5, 0.012, std('#2e78c4', { roughness: 0.4 }), 0, 0.4, 0.33, FU, 0.01); for (let k = 0; k < 6; k++) box(0.4, 0.02, 0.01, std('#1e5aa0'), 0, 0.25 + k * 0.05, 0.34, FU, 0);
  box(0.12, 0.08, 0.01, std('#f4f2ee'), 0.18, 1.1, 0.33, FU, 0.006); const fl = ledM('#3aff7a', 2.6); noInk(box(0.02, 0.02, 0.008, fl, 0.18, 1.0, 0.33, FU, 0)).castShadow = false; U.leds.push(fl);
  box(0.6, 0.6, 0.5, std('#c8ccd4', { metalness: 0.75, roughness: 0.3 }), 0, 1.7, -0.02, FU, 0.01); box(0.4, 0.4, 0.3, std('#c8ccd4', { metalness: 0.75, roughness: 0.3 }), 0, 2.2, 0.0, FU, 0.01);
  const duct = std('#c8ccd4', { metalness: 0.75, roughness: 0.3 }); rod([-7.0, 2.3, -2.2], [-7.0, 2.3, 1.5], 0.16, duct, g, 12); rod([-7.0, 2.3, -0.3], [-4.2, 2.3, -0.3], 0.11, duct, g, 12);
  const WH = grp(g, -7.68, 0, -2.25); cyl(0.26, 0.26, 1.45, std('#f4f2ee', { roughness: 0.35 }), 0, 0.73, 0, WH, 28); cyl(0.265, 0.265, 0.08, std('#2a6ad8', { roughness: 0.4 }), 0, 1.2, 0, WH, 28); cyl(0.2, 0.26, 0.1, std('#e8e6e0'), 0, 1.5, 0, WH, 28);
  box(0.12, 0.16, 0.01, std('#ffd23a'), 0, 0.9, 0.262, WH, 0.006).userData.noInk = true;
  const cu = std('#e87a3a', { metalness: 0.75, roughness: 0.3 }), red = std('#e8302a', { roughness: 0.4 }), blue = std('#2a6ad8', { roughness: 0.4 }), pvc = std('#f4f4f2', { roughness: 0.4 });
  for (const [m, dx] of [[red, -0.08], [blue, 0.08]]) { rod([-7.68 + dx, 1.55, -2.25], [-7.68 + dx, Ht + 0.0, -2.25], 0.018, m, g, 8); rod([-7.68 + dx, Ht - 0.05, -2.25], [-3.4, Ht - 0.05, -2.45 + dx], 0.018, m, g, 8); }
  rod([-8.0, 2.1, -2.45], [-3.2, 2.1, -2.45], 0.022, cu, g, 8); rod([-3.6, 2.1, -2.45], [-3.6, 0.0, -2.45], 0.022, cu, g, 8); rod([-6.2, 0, -2.5], [-6.2, Ht, -2.5], 0.05, pvc, g, 12); rod([-6.2, 2.25, -2.5], [-6.2, 2.25, 1.8], 0.05, pvc, g, 12);
  for (const x of [-7.5, -6.6, -5.3, -4.2]) { box(0.04, 0.06, 0.04, std('#8a8e98'), x, 2.1, -2.45, g, 0.006); }
  // valve wheels
  for (const [x, y, z, m] of [[-7.6, 1.8, -2.15, red], [-7.76, 1.8, -2.15, blue]]) { const v = add(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 6, 14), m), x, y, z, g); v.rotation.y = 0; }
  // metal shelving with paint cans, tubs and boxes (back wall, x -5.3..-3.9)
  const MS = grp(g, -4.55, 0, -2.3); const mm = std('#5a6070', { metalness: 0.6, roughness: 0.35 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 1.9, 0.04, mm, sx * 0.62, 0.95, sz * 0.2, MS, 0.004);
  for (const y of [0.15, 0.65, 1.15, 1.65]) box(1.28, 0.03, 0.44, mm, 0, y, 0, MS, 0.004);
  const tub = (x, y, c, lid) => { box(0.36, 0.26, 0.36, std(c, { roughness: 0.3, transparent: false }), x, y + 0.13, 0, MS, 0.03); box(0.38, 0.04, 0.38, std(lid, { roughness: 0.4 }), x, y + 0.28, 0, MS, 0.015); };
  tub(-0.4, 0.165, '#3a8ad8', '#1e5aa0'); tub(0.0, 0.165, '#e8302a', '#a81a1a'); tub(0.4, 0.165, '#3a8ad8', '#1e5aa0');
  for (let i = 0; i < 4; i++) { const PC = grp(MS, -0.45 + i * 0.27, 0.665, 0.02); cyl(0.09, 0.09, 0.2, std('#d8dce4', { metalness: 0.7, roughness: 0.3 }), 0, 0.1, 0, PC, 18); cyl(0.091, 0.091, 0.1, std(['#ff6a5a', '#ffd23a', '#1aa8a0', '#9a4ad8'][i], { roughness: 0.5 }), 0, 0.09, 0, PC, 18); add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.005, 4, 12, Math.PI), std('#8a8e98')), 0, 0.2, 0, PC); }
  cardBox(MS, -0.35, 1.165, 0, 0.45, 0.3, 0.38, 0.05, '#c8945a', '#f4efe2', 3); const TB = grp(MS, 0.3, 1.165, 0); box(0.44, 0.18, 0.22, std('#e8302a', { roughness: 0.35 }), 0, 0.09, 0, TB, 0.02); rod([-0.14, 0.2, 0], [0.14, 0.2, 0], 0.012, std('#1a1a22'), TB); box(0.44, 0.02, 0.23, std('#1a1a22'), 0, 0.12, 0, TB, 0.004);
  cardBox(MS, -0.3, 1.665, 0, 0.5, 0.26, 0.38, -0.04, '#d8a06a', '#ffffff', 4); cardBox(MS, 0.32, 1.665, 0, 0.42, 0.22, 0.36, 0.06, '#c8945a', '#ffd23a', 5);
  // small high window with daylight (back wall, between furnace and shelves)
  const BW = grp(g, -5.6, 2.05, -2.62); box(0.9, 0.4, 0.06, std('#f4f2ee', { roughness: 0.4 }), 0, 0, 0, BW, 0.01); noInk(plane(0.8, 0.3, new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#9ad4ff'); gg.addColorStop(0.7, '#d8f0ff'); gg.addColorStop(0.7, '#4ab84a'); gg.addColorStop(1, '#2a8a3a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { c.fillStyle = '#3aa83a'; c.fillRect(i * 9, H * 0.6 - (i % 3) * 4, 3, 14); } }) }), 0, 0, 0.035, BW)); box(0.03, 0.3, 0.02, std('#f4f2ee'), 0, 0, 0.04, BW, 0.004);
  // ---- left wall: workbench with a pegboard of tools, an electrical panel
  const WB = grp(g, -7.72, 0, 0.3, Math.PI / 2); box(1.6, 0.06, 0.6, texM(K.planks(THREE, { base: '#d89a5a', n: 6, seed: 508, nails: false }), { roughness: 0.6 }), 0, 0.9, 0, WB, 0.01); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.87, 0.06, std('#5a6070', { metalness: 0.5 }), sx * 0.74, 0.435, sz * 0.25, WB, 0.006); box(1.5, 0.03, 0.5, std('#5a6070', { metalness: 0.5 }), 0, 0.2, 0, WB, 0.004);
  const peg = canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#e8a050'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(80,40,10,.45)'; for (let i = 8; i < W; i += 16) for (let j = 8; j < H; j += 16) { c.beginPath(); c.arc(i, j, 2.5, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(40,40,60,.18)'; c.fillRect(40, 40, 40, 150); c.fillRect(110, 60, 120, 30); c.fillRect(260, 40, 30, 160); c.beginPath(); c.arc(380, 110, 50, 0, 7); c.fill(); c.fillRect(450, 50, 24, 140); });
  const PB = plane(1.5, 0.75, std('#ffffff', { map: peg, roughness: 0.8 }), 0, 1.45, -0.29, WB); PB.userData.noInk = true;
  const tool = (x, y, len, hc, hd) => { rod([x, y + len * 0.6, -0.26], [x, y, -0.26], 0.012, std('#9aa0aa', { metalness: 0.8, roughness: 0.3 }), WB); box(0.05, len * 0.4, 0.03, std(hc, { roughness: 0.4 }), x, y + len * 0.8, -0.26, WB, 0.012); if (hd) box(0.12, 0.04, 0.04, std('#2a2c34', { metalness: 0.6 }), x, y, -0.26, WB, 0.01); };
  tool(-0.6, 1.2, 0.4, '#e8302a', true); tool(-0.45, 1.25, 0.35, '#ffd23a', false); tool(-0.3, 1.22, 0.36, '#2a6ad8', false); tool(0.5, 1.2, 0.42, '#1aa8a0', true);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), std('#ff8a1a', { roughness: 0.5 })), 0.15, 1.5, -0.25, WB);   // a coiled orange extension cord
  const VI = grp(WB, 0.45, 0.93, 0.05); box(0.12, 0.09, 0.2, std('#2a6ad8', { roughness: 0.35 }), 0, 0.045, 0, VI, 0.012); rod([0, 0.06, 0.1], [0, 0.06, 0.2], 0.008, std('#c8ccd4', { metalness: 0.8 }), VI);
  const EP = grp(g, -7.98, 1.4, 1.6, Math.PI / 2); box(0.4, 0.6, 0.08, std('#b8bcc8', { metalness: 0.6, roughness: 0.35 }), 0, 0, 0.04, EP, 0.01); for (let k = 0; k < 6; k++) box(0.28, 0.03, 0.01, std('#2a2c34'), 0, 0.2 - k * 0.07, 0.085, EP, 0.003);
  noInk(plane(0.1, 0.06, std('#ffffff', { map: textTex(96, 56, (c, W, H) => { c.fillStyle = '#ffd21a'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.beginPath(); c.moveTo(W / 2, 8); c.lineTo(W / 2 - 22, H - 8); c.lineTo(W / 2 + 22, H - 8); c.fill(); }) }), 0, 0.24, 0.086, EP));
  // ---- wooden stairs along the right wall (x -3.95..-3.25), rising towards -z from z 1.9; railing on the open side
  const STA = grp(g); const tread = std('#d89a5a', { roughness: 0.6 }); for (let i = 0; i < 11; i++) { const y = (i + 1) * Ht / 12, z = 1.9 - i * 0.27 - 0.135; box(0.72, 0.045, 0.3, tread, -3.6, y, z, STA, 0.008); }
  for (const x of [-3.96, -3.24]) { const s = rod([x, 0, 2.0], [x, Ht + 0.05, 1.9 - 12 * 0.27], 0.04, std('#b87a48', { roughness: 0.6 }), STA, 4); s.scale.x = 0.6; }
  for (let i = 0; i < 6; i++) { const z = 1.85 - i * 0.55, y = Ht / 12 * (1 + i * 2) + 0.02; rod([-3.97, y, z], [-3.97, y + 0.85, z], 0.018, std('#f4f2ee'), STA, 8); }
  rod([-3.97, Ht / 12 + 0.9, 1.9], [-3.97, Ht + 0.9, 1.9 - 12 * 0.27], 0.03, std('#8a4e2a', { roughness: 0.5 }), STA, 8);
  // ---- lights: two bare bulbs on cords (lamps), a yellow tripod work light aimed at the hole (fixed), strong overall fill
  for (const [x, z] of [[-5.1, -1.5], [-6.9, 0.6]]) { rod([x, Ht + 0.1, z], [x, 2.05, z], 0.006, std('#1a1a22'), g, 5); cyl(0.025, 0.025, 0.05, std('#2a2c34'), x, 2.04, z, g, 10); const b = sph(0.05, glowMat('#fff2c8', 3.2), x, 1.97, z, g, 12, 10); b.scale.y = 1.25; b.userData.noInk = true; b.castShadow = false; pointLight(set, '#ffe4b0', 1.6, 4.5, x, 1.9, z, g, 'lamp'); }
  const WL = grp(g, -4.35, 0, 0.85, -0.6); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; rod([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 0.6, 0], 0.012, std('#ffd21a', { roughness: 0.4 }), WL, 6); } rod([0, 0.6, 0], [0, 1.45, 0], 0.016, std('#ffd21a', { roughness: 0.4 }), WL, 8);
  const WLH = grp(WL, 0, 1.5, 0); WLH.rotation.x = 0.55; WLH.rotation.y = 0; box(0.28, 0.2, 0.12, std('#ffd21a', { roughness: 0.35 }), 0, 0, 0, WLH, 0.02); noInk(box(0.24, 0.16, 0.01, glowMat('#fffbe8', 3.5), 0, 0, 0.062, WLH, 0.004)).castShadow = false; for (let k = 0; k < 4; k++) box(0.26, 0.008, 0.008, std('#1a1a22'), 0, -0.06 + k * 0.04, 0.07, WLH, 0);
  pointLight(set, '#fff6e0', 3.2, 5.0, -4.6, 1.3, 0.4, g, 'fixed'); pointLight(set, '#fff0dc', 2.6, 8.0, XC, 2.2, 1.6, g, 'fixed'); pointLight(set, '#ffe8d0', 1.2, 5.0, -7.0, 2.0, -1.2, g, 'fixed');
  ink(g, 0.008);
  U.anchors = { ...U.anchors, basementCentre: [XC, 0, 1.0], safe: [XC, sy1, (HZ0 + HZ1) / 2], safeHinge: [XC, sy1, HZ0 + 0.01], safeStand: [XC, 0, 0.45], safeKneel: [XC + 0.55, 0, 0.1], hole: [XC, 0, (HZ0 + HZ1) / 2], stairsFoot: [-3.6, 0, 2.15], workLight: [-4.35, 0, 0.85], evidence: [[-4.95, 0, 0.1], [-6.3, 0, -0.35]] };
}
function chrome4() { return (chrome4.m ||= std('#e0e4ec', { metalness: 0.9, roughness: 0.18 })); }
