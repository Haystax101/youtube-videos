// Sets for dark story 010 "hospital hack" (007/009 family, sticky look): Martin's Somerville flat at night (home set: hero
// monitor, side monitor and TV with live CanvasTextures, a rack of blinking routers, front door for the FBI search) and a
// bright children's hospital (ward + nurses' station with live "network" screens, patient room, corridor; and the main
// entrance outside on a June day with a family car at the kerb). Plus an exported stylised wheelchair.
// Each builder adds one child Group to `set`; anchors live in that group's userData. Units metres, y up, floor y = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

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

// ---------------- screen art (defaults; the page redraws these every frame) ----------------
export function drawBotnet(x, W, H) {   // hero monitor default: a dark control panel of hijacked routers
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d1a3a'); g.addColorStop(1, '#16123a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#070b18'; x.fillRect(0, 0, W, 42); x.fillStyle = '#e6e9f5'; x.font = '700 22px Poppins'; x.textBaseline = 'middle'; x.fillText('control.py  -  terminal', 22, 22); x.textAlign = 'right'; x.fillText('02:14', W - 22, 22); x.textAlign = 'left';
  // router grid
  const ox = 30, oy = 70, cw = 46, ch = 40; const r = rng(12); x.fillStyle = '#141c38'; rr(x, ox - 12, oy - 12, 20 * cw + 14, 10 * ch + 14, 14); x.fill();
  for (let j = 0; j < 10; j++) for (let i = 0; i < 20; i++) { const on = r() < 0.82; x.fillStyle = on ? (r() < 0.12 ? '#ffd23a' : '#3aff8a') : '#2a3458'; rr(x, ox + i * cw, oy + j * ch, cw - 10, ch - 12, 6); x.fill(); if (on) { x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(ox + i * cw + 6, oy + j * ch + 6, 8, 4); } }
  x.fillStyle = '#9aa6d0'; x.font = '700 22px Poppins'; x.fillText('ROUTERS ONLINE', ox, oy + 10 * ch + 34); x.fillStyle = '#3aff8a'; x.font = '800 54px Poppins'; x.fillText('41,208', ox, oy + 10 * ch + 82);
  // terminal on the right
  const tx = 960, ty = 62, tw = 296, th = 640; x.fillStyle = '#04070c'; rr(x, tx, ty, tw, th, 14); x.fill(); x.fillStyle = '#1a2a22'; rr(x, tx, ty, tw, 38, [14, 14, 0, 0]); x.fill(); x.fillStyle = '#7dffa0'; x.font = '700 19px Poppins'; x.fillText('bots', tx + 16, ty + 20);
  x.font = 'bold 19px "DejaVu Sans Mono", monospace'; ['$ ./control', 'bot 0412 ok', 'bot 0413 ok', 'bot 0414 ok', 'bot 0415 ok', 'bot 0416 ok', 'bot 0417 ok', '...', 'ready', '$ _'].forEach((t, i) => { x.fillStyle = t === 'ready' ? '#ffd23a' : '#7dffa0'; x.fillText(t, tx + 16, ty + 70 + i * 32); });
  x.strokeStyle = '#50e3ff'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 26; i++) { const px = ox + i * 34, py = H - 40 - (Math.sin(i * 0.6) * 0.4 + 0.5 + r() * 0.3) * 40; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
}
export function drawSide2(x, W, H) {   // second monitor default: a forum thread about the girl's case + a map dot
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a5ad8'; x.fillRect(0, 0, W, 40); x.fillStyle = '#ffffff'; x.font = '700 20px Poppins'; x.textBaseline = 'middle'; x.fillText('news forum', 16, 21);
  x.fillStyle = '#1a1a2a'; x.font = '800 30px Poppins'; x.fillText('Girl held in hospital', 20, 76); x.fillText('for over a year', 20, 112);
  x.fillStyle = '#d8d4ca'; for (let i = 0; i < 6; i++) x.fillRect(20, 150 + i * 30, W - 60 - (i % 3) * 70, 12);
  x.fillStyle = '#ffffff'; rr(x, 20, 336, W - 40, 50, 10); x.fill(); x.fillStyle = '#ff3a5a'; x.font = '700 20px Poppins'; x.fillText('1,204 comments', 36, 361);
}
export function drawNews(x, W, H) {   // TV default: a local news broadcast with a hospital on screen
  const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3a8ae8'); sky.addColorStop(1, '#bfe4ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#e8e2d6'; x.fillRect(180, 170, 920, 420); x.fillStyle = '#c8603a'; x.fillRect(180, 170, 280, 420); x.fillRect(820, 170, 280, 420); const gg = glassGrad(x, 460, 170, 360, 420); x.fillStyle = gg; x.fillRect(460, 170, 360, 420);
  x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { x.fillRect(210 + j * 62, 210 + i * 120, 40, 70); x.fillRect(850 + j * 62, 210 + i * 120, 40, 70); }
  x.fillStyle = '#4ac04a'; x.fillRect(0, 590, W, 130);
  x.fillStyle = '#d8202e'; x.fillRect(0, H - 150, W, 70); x.fillStyle = '#ffffff'; x.font = '800 44px Poppins'; x.textBaseline = 'middle'; x.fillText('LIVE  |  HOSPITAL CUSTODY FIGHT', 30, H - 115);
  x.fillStyle = '#10142a'; x.fillRect(0, H - 80, W, 80); x.fillStyle = '#ffd23a'; x.font = '700 32px Poppins'; x.fillText('Parents protest outside children\'s hospital', 30, H - 40);
  x.fillStyle = '#d8202e'; rr(x, 30, 30, 170, 60, 10); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.fillText('NEWS 5', 52, 62);
}
function glassGrad(x, X, Y, w, h) { const g = x.createLinearGradient(X, Y, X + w, Y + h); g.addColorStop(0, '#5ab0f0'); g.addColorStop(0.5, '#d8f0ff'); g.addColorStop(1, '#3a90e0'); return g; }
export function drawWardOK(x, W, H) {   // nurses' station default: a cheerful patient-records screen (network up)
  x.fillStyle = '#eaf6fb'; x.fillRect(0, 0, W, H); x.fillStyle = '#18a4b8'; x.fillRect(0, 0, W, 90); x.fillStyle = '#ffffff'; x.font = '800 46px Poppins'; x.textBaseline = 'middle'; x.fillText('PATIENT RECORDS', 40, 46);
  x.fillStyle = '#7dffa0'; x.beginPath(); x.arc(W - 70, 46, 18, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '700 28px Poppins'; x.textAlign = 'right'; x.fillText('ONLINE', W - 100, 46); x.textAlign = 'left';
  ['Room 1', 'Room 2', 'Room 3', 'Room 4', 'Room 5', 'Room 6'].forEach((t, i) => { const y = 130 + i * 92; x.fillStyle = i % 2 ? '#ffffff' : '#d8f0f6'; x.fillRect(30, y, W - 60, 80); x.fillStyle = '#1a2a3a'; x.font = '700 36px Poppins'; x.fillText(t, 60, y + 42);
    x.fillStyle = ['#3ac86a', '#ffc21a', '#3ac86a', '#3a8aff', '#3ac86a', '#ff7a5a'][i]; rr(x, W - 300, y + 18, 240, 44, 22); x.fill(); x.fillStyle = '#ffffff'; x.font = '700 26px Poppins'; x.fillText(['stable', 'check 2pm', 'stable', 'tests', 'stable', 'meds'][i], W - 278, y + 41); });
}
export function drawNetworkDown(x, W, H, t = 0) {   // helper for the page: the red "NETWORK DOWN" state (t = seconds, for a pulse)
  x.fillStyle = '#1a0a14'; x.fillRect(0, 0, W, H); const p = 0.6 + 0.4 * Math.abs(Math.sin(t * 3)); x.fillStyle = `rgba(230,30,50,${p})`; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < H; i += 8) x.fillRect(0, i, W, 3);
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${Math.round(W / 8.5)}px Poppins`; x.fillText('NETWORK', W / 2, H * 0.42); x.fillText('DOWN', W / 2, H * 0.62);
  x.lineWidth = W / 60; x.strokeStyle = '#ffffff'; x.beginPath(); x.moveTo(W / 2 - 50, H * 0.13); x.lineTo(W / 2 + 50, H * 0.13 + 100); x.moveTo(W / 2 + 50, H * 0.13); x.lineTo(W / 2 - 50, H * 0.13 + 100); x.stroke(); x.textAlign = 'left';
}
export function drawVitals(x, W, H) { x.fillStyle = '#06100e'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3aff8a'; x.lineWidth = 5; x.beginPath();
  for (let i = 0; i <= 60; i++) { const px = 16 + i * (W * 0.62 / 60), k = i % 15; const py = 70 + (k === 6 ? -50 : k === 7 ? 40 : k === 8 ? -12 : 0); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.strokeStyle = '#3ad8ff'; x.beginPath(); for (let i = 0; i <= 60; i++) { const px = 16 + i * (W * 0.62 / 60), py = 200 + Math.sin(i * 0.5) * 20; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  x.font = '800 70px Poppins'; x.textBaseline = 'middle'; x.fillStyle = '#3aff8a'; x.fillText('92', W * 0.7, 74); x.fillStyle = '#3ad8ff'; x.fillText('98', W * 0.7, 200); x.font = '700 22px Poppins'; x.fillStyle = '#9ab0a8'; x.fillText('HR', W * 0.7, 26); x.fillText('SpO2', W * 0.7, 152); }
function drawWhiteboard(x, W, H) {   // network diagram: homes with routers -> one big website
  x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(160,180,200,.12)'; x.beginPath(); x.ellipse(W * 0.7, H * 0.3, 300, 80, -0.2, 0, 7); x.fill();
  const pen = (c, w = 6) => { x.strokeStyle = c; x.fillStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
  const house = (cx, cy, c) => { pen(c, 6); x.beginPath(); x.moveTo(cx - 34, cy); x.lineTo(cx, cy - 32); x.lineTo(cx + 34, cy); x.moveTo(cx - 26, cy - 6); x.lineTo(cx - 26, cy + 34); x.lineTo(cx + 26, cy + 34); x.lineTo(cx + 26, cy - 6); x.stroke();
    x.strokeRect(cx - 8, cy + 12, 16, 22); x.beginPath(); x.moveTo(cx + 34, cy + 20); x.lineTo(cx + 54, cy + 20); x.stroke(); x.strokeRect(cx + 46, cy + 12, 22, 12); x.beginPath(); x.moveTo(cx + 52, cy + 12); x.lineTo(cx + 48, cy); x.moveTo(cx + 62, cy + 12); x.lineTo(cx + 66, cy); x.stroke(); };
  const homes = [[90, 90, '#2a5ad8'], [90, 250, '#d8303a'], [90, 410, '#2a9a4a'], [250, 170, '#2a5ad8'], [250, 340, '#d8303a'], [90, 560, '#1a1a2a'], [250, 500, '#2a9a4a']];
  homes.forEach(([a, b, c]) => house(a, b, c));
  pen('#1a1a2a', 5); homes.forEach(([a, b]) => { x.beginPath(); x.moveTo(a + 80, b + 18); x.quadraticCurveTo(560, (b + 330) / 2, 690, 330); x.stroke(); });
  pen('#d8303a', 7); x.beginPath(); x.moveTo(690, 330); x.lineTo(660, 304); x.moveTo(690, 330); x.lineTo(654, 342); x.stroke();
  pen('#1a1a2a', 8); x.strokeRect(720, 220, 250, 220); x.beginPath(); x.moveTo(720, 260); x.lineTo(970, 260); x.stroke(); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(742 + i * 18, 240, 5, 0, 7); x.fill(); }
  x.font = '800 46px Poppins'; x.textAlign = 'center'; x.fillText('WEB', 845, 330); x.fillText('SITE', 845, 384);
  x.font = '800 54px Poppins'; x.fillStyle = '#d8303a'; x.fillText('x 40,000', 520, 620); x.fillStyle = '#2a5ad8'; x.font = '700 34px Poppins'; x.fillText('all at once!', 845, 500); x.textAlign = 'left';
  pen('#2a9a4a', 5); x.beginPath(); x.moveTo(500, 650); x.quadraticCurveTo(520, 660, 545, 648); x.stroke();
}

// ---------------- flat props ----------------
function homeRouter(p, x, y, z, ry, col = '#f4f4f6', ants = 2, seed = 1, leds = []) { const g = grp(p, x, y, z, ry); const r = rng(seed); const bodyM = std(col, { roughness: 0.4 });
  box(0.22, 0.045, 0.15, bodyM, 0, 0.0255, 0, g, 0.014); box(0.18, 0.006, 0.11, std(shade(col, 0.85), { roughness: 0.5 }), 0, 0.05, -0.005, g, 0.003);
  for (let i = 0; i < ants; i++) { const ax = ants === 1 ? 0.08 : -0.085 + i * (0.17 / (ants - 1)); const a = cyl(0.007, 0.006, 0.15, std(shade(col, 0.9), { roughness: 0.4 }), ax, 0.115, -0.065, g, 8); a.rotation.z = (i - (ants - 1) / 2) * 0.22; }
  for (let i = 0; i < 5; i++) { const c = i === 0 ? '#3ad8ff' : r() < 0.25 ? '#ffb21a' : '#3aff7a'; const m = ledM(c, 2.4); leds.push(m); noInk(box(0.012, 0.007, 0.004, m, -0.07 + i * 0.03, 0.03, 0.076, g, 0)).castShadow = false; }
  return g; }
function takeout(p, x, y, z, ry = 0, open = false) { const g = grp(p, x, y, z, ry); const T = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#fbf8f2'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8303a'; c.fillRect(0, H * 0.55, W, 16); c.font = '800 30px Poppins'; c.textAlign = 'center'; c.fillText('THANK YOU', W / 2, H * 0.38); });
  const geo = new THREE.CylinderGeometry(0.075, 0.055, 0.1, 4, 1, open); geo.rotateY(Math.PI / 4); const m = add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.7, side: THREE.DoubleSide })), 0, 0.05, 0, g); m.scale.z = 0.8;
  if (!open) { const top = box(0.1, 0.012, 0.085, std('#f4f0e8', { roughness: 0.7 }), 0, 0.104, 0, g, 0.004); }
  else { box(0.09, 0.03, 0.07, std('#f2c060', { roughness: 0.8 }), 0, 0.09, 0, g, 0.02); for (const s of [-1, 1]) { const ch = cyl(0.004, 0.003, 0.22, std('#d8b080', { roughness: 0.6 }), s * 0.01, 0.15, 0.0, g, 6); ch.rotation.set(0.4, 0, s * 0.1); } }
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.002, 4, 16, Math.PI), std('#c8ccd4', { metalness: 0.8, roughness: 0.3 })), 0, 0.1, 0, g); h.castShadow = false; return g; }
function pizzaBox(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); box(0.4, 0.045, 0.4, std('#d8b47a', { roughness: 0.8 }), 0, 0.0225, 0, g, 0.004);
  plane(0.3, 0.3, std('#ffffff', { map: textTex(256, 256, (c, W, H) => { c.fillStyle = '#d8b47a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8303a'; c.beginPath(); c.arc(W / 2, H / 2 - 16, 70, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = '800 40px Poppins'; c.fillText('HOT', W / 2, H / 2 - 16); c.fillStyle = '#2a8a3a'; c.font = '800 34px Poppins'; c.fillText('PIZZA', W / 2, H - 36); }), roughness: 0.8 }), 0, 0.046, 0, g).rotation.x = -Math.PI / 2; return g; }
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
function manuals(p, x, y, z, ry, w, seed) {   // thick tech manuals with title bands on the spines
  const r = rng(seed), g = grp(p, x, y, z, ry); let u = -w / 2; const T = ['C', 'TCP/IP', 'UNIX', 'LINUX', 'NETWORKS', 'PERL', 'ROUTING', 'SQL', 'JAVA', 'CISCO?', 'RFC', 'BASH'], C = ['#e8453a', '#2a6ad8', '#f2b632', '#1aa8b8', '#9a4ad8', '#3cb84a', '#ff7a2a', '#f4ece0', '#1a1a2a'];
  while (u < w / 2 - 0.06) { const bw = 0.045 + r() * 0.04, bh = 0.22 + r() * 0.06, c = C[Math.floor(r() * C.length)], t = T[Math.floor(r() * T.length)];
    const sp = canvasTex(64, 256, (cx, W, H) => { cx.fillStyle = c; cx.fillRect(0, 0, W, H); cx.fillStyle = shade(c, 1.5); cx.fillRect(0, 24, W, 10); cx.fillRect(0, H - 40, W, 10); cx.save(); cx.translate(W / 2, H / 2); cx.rotate(-Math.PI / 2); cx.fillStyle = c === '#f4ece0' ? '#1a1a2a' : '#ffffff'; cx.font = '800 30px Poppins'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, 0, 0); cx.restore(); });
    const mats = [std(c), std(c), std('#f4f0e4'), std('#f4f0e4'), std('#ffffff', { map: sp, roughness: 0.6 }), std(c)];
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.2), mats), u + bw / 2, bh / 2, 0, g); if (r() < 0.1) b.rotation.z = 0.12; u += bw + 0.004; }
  return g; }
function catBed(p, x, z) { const g = grp(p, x, 0, z); const m = std('#ff8a6a', { roughness: 0.9 }); const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.08, 12, 28), m), 0, 0.08, 0, g); ring.rotation.x = Math.PI / 2;
  cyl(0.24, 0.26, 0.06, std('#ffe0c8', { roughness: 0.95 }), 0, 0.04, 0, g, 28); const ms = sph(0.035, std('#9aa0b0', { roughness: 0.7 }), 0.1, 0.1, 0.05, g, 10, 8); ms.scale.set(1.5, 0.9, 1); sph(0.012, std('#ff7aa0'), 0.15, 0.115, 0.04, g, 6, 5);
  const tail = cyl(0.004, 0.004, 0.1, std('#ff7aa0'), 0.04, 0.1, 0.05, g, 4); tail.rotation.z = 1.4; return g; }

// ===================================================================================================================
// SET 1: MARTIN'S FLAT (Somerville, night). Room x -2.6..2.6, z -2.6..+2.2 (open towards +z), ceiling 2.6.
// ===================================================================================================================
export function buildFlat(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6; U.leds = [];
  const T = { floor: K.planks(THREE, { base: '#c8864a', n: 7, seed: 101, nails: false }), brick: brickTex({ base: '#c4562e', seed: 102 }), left: plasterTex({ base: '#1e9a92', seed: 103 }), right: plasterTex({ base: '#f2b43a', seed: 104 }),
    ceil: plasterTex({ base: '#d8b890', seed: 105 }), hall: plasterTex({ base: '#a8d8f4', seed: 106 }), tile: tileTex({ a: '#ffe8b0', grout: '#c8a870', n: 8, seed: 107, brick: true }), hfloor: tileTex({ a: '#e8d8c0', grout: '#a89070', n: 4, seed: 108 }) };
  // shell: back wall exposed brick; left wall teal (window hole z -0.85..0.35, y 0.95..2.15); right wall mustard (door hole z 0.87..1.75, y 0..2.1)
  tbox(5.6, 0.2, 5.4, T.floor, 1.4, 0, -0.1, -0.2, g, { roughness: 0.5 });
  tbox(5.6, 2.8, 0.2, T.brick, 1.0, 0, 1.3, -2.7, g, { roughness: 0.85 });
  for (const [z0, z1, y0, y1] of [[-2.8, -0.85, -0.1, 2.7], [-0.85, 0.35, -0.1, 0.95], [-0.85, 0.35, 2.15, 2.7], [0.35, 2.2, -0.1, 2.7]]) tbox(0.2, y1 - y0, z1 - z0, T.left, 2, -2.7, (y0 + y1) / 2, (z0 + z1) / 2, g);
  for (const [z0, z1, y0, y1] of [[-2.8, 0.87, -0.1, 2.7], [0.87, 1.75, 2.1, 2.7], [1.75, 2.2, -0.1, 2.7]]) tbox(0.2, y1 - y0, z1 - z0, T.right, 2, 2.7, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(5.6, 0.2, 5.0, T.ceil, 2, 0, Ht + 0.1, -0.3, g, { roughness: 1 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#f6f4ee', { roughness: 0.45 }), metal = std('#2a2c36', { metalness: 0.6, roughness: 0.35 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.22 }), blk = std('#1c1d26', { roughness: 0.45 });
  box(0.025, 0.1, 5.0, white, -2.59, 0.05, -0.3, g, 0.005); box(0.025, 0.1, 3.45, white, 2.59, 0.05, -0.93, g, 0.005); box(5.2, 0.1, 0.025, std('#7a3a22', { roughness: 0.6 }), 0, 0.05, -2.59, g, 0.005);
  for (const x of [-2.57, 2.57]) box(0.06, 0.08, 4.8, white, x, Ht - 0.04, -0.2, g, 0.01);
  // ---- DESK (x -1..1, z -2.35..-1.5, top 0.76): butcher block on black steel
  const oak = texM(K.planks(THREE, { base: '#e0a868', n: 10, seed: 110, nails: false, butt: false }), { roughness: 0.4 });
  box(2.0, 0.05, 0.85, oak, 0, 0.735, -1.925, g, 0.012);
  for (const s of [-1, 1]) { for (const z of [-1.58, -2.27]) box(0.05, 0.71, 0.05, blk, s * 0.95, 0.355, z, g, 0.008); box(0.05, 0.05, 0.75, blk, s * 0.95, 0.68, -1.925, g, 0.008); box(0.05, 0.04, 0.75, blk, s * 0.95, 0.06, -1.925, g, 0.008); }
  box(1.85, 0.05, 0.04, blk, 0, 0.68, -2.3, g, 0.008);
  const PD = grp(g, -0.72, 0, -1.92); box(0.4, 0.62, 0.62, std('#ff6a5a', { roughness: 0.45 }), 0, 0.33, 0, PD, 0.02); for (let k = 0; k < 3; k++) { box(0.36, 0.17, 0.012, std('#ff8a7a', { roughness: 0.4 }), 0, 0.13 + k * 0.2, 0.31, PD, 0.01); box(0.12, 0.018, 0.02, chrome, 0, 0.18 + k * 0.2, 0.322, PD, 0.006); }
  // desk mat
  plane(1.0, 0.42, std('#ffffff', { map: canvasTex(512, 216, (x, W, H) => { x.fillStyle = '#2a3a6a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffc23a'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 20; i++) x.fillRect(i * 26, 0, 2, H); }), roughness: 0.85 }), 0, 0.762, -1.72, g).rotation.x = -Math.PI / 2;
  // keyboard (retro cream with teal and coral keys) + mouse
  const KB = grp(g, 0, 0.765, -1.68); U.keyboard = KB; box(0.46, 0.03, 0.155, std('#c8bea8', { roughness: 0.5 }), 0, 0.015, 0, KB, 0.008);
  const keyG = new RoundedBoxGeometry(0.022, 0.016, 0.022, 2, 0.004); const kc = [std('#d8d0bc', { roughness: 0.5 }), std('#1e9a92', { roughness: 0.4 }), std('#ff6a5a', { roughness: 0.4 })]; const dm = new THREE.Object3D();
  kc.forEach((m, ci) => { const list = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { const c = (j === 0 && i < 2) || (i === 15 && j > 2) ? 2 : (j === 0 || i === 0 || i >= 14) ? 1 : 0; if (c === ci) list.push([i, j]); }
    if (ci === 0) list.push([-1, 9]); const KI = new THREE.InstancedMesh(keyG, m, list.length); list.forEach(([i, j], k) => { if (j === 9) { dm.position.set(0, 0.04, 0.078); dm.scale.set(6, 1, 1); } else { dm.position.set(-0.2 + i * 0.0267, 0.04, -0.054 + j * 0.026); dm.scale.set(1, 1, 1); } dm.updateMatrix(); KI.setMatrixAt(k, dm.matrix); });
    KI.castShadow = true; KI.userData.noInk = true; KB.add(KI); });
  const MS = grp(g, 0.33, 0.765, -1.66); const mb = sph(0.034, std('#e8e2d2', { roughness: 0.35 }), 0, 0.012, 0, MS, 20, 12); mb.scale.set(0.9, 0.55, 1.5); U.mouse = MS;
  tube([[0.33, 0.775, -1.71], [0.32, 0.77, -1.85], [0.2, 0.77, -2.1], [0.12, 0.77, -2.25]], 0.004, std('#d8d2c2'), g, 12);
  // HERO MONITOR: screen centre (0, 1.13, -2.02), 0.66 x 0.38, facing +z
  const MON = grp(g); box(0.7, 0.42, 0.03, blk, 0, 1.13, -2.04, MON, 0.012); box(0.5, 0.3, 0.06, blk, 0, 1.13, -2.08, MON, 0.03);
  box(0.06, 0.26, 0.04, metal, 0, 0.9, -2.13, MON, 0.01); box(0.3, 0.014, 0.2, metal, 0, 0.767, -2.08, MON, 0.006);
  const scr = liveScreen(0.66, 0.38, 1280, 736, drawBotnet); scr.mesh.position.set(0, 1.13, -2.02); MON.add(scr.mesh); U.screen = scr;
  box(0.09, 0.03, 0.03, blk, 0, 1.36, -2.035, MON, 0.01); noInk(cyl(0.008, 0.008, 0.005, std('#3a5aff', { metalness: 0.8, roughness: 0.1 }), 0, 1.36, -2.019, MON, 12)).rotation.x = Math.PI / 2;
  const note = (txt, col, x, y, rz) => { const m = plane(0.075, 0.075, std('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a3a'; c.font = '700 26px Poppins'; c.textAlign = 'center'; txt.split('|').forEach((t, i) => c.fillText(t, W / 2, 56 + i * 30)); }), roughness: 0.8 }), x, y, -2.017, MON); m.rotation.z = rz; return m; };
  note('feed|the cat', '#ffe14a', -0.365, 1.31, 0.12); note('port|80', '#ff8ac8', 0.37, 1.29, -0.1); note('buy|milk', '#7dffa0', 0.375, 0.98, 0.08);
  // SECOND MONITOR (left, angled towards the chair)
  const M2 = grp(g, -0.68, 0.76, -1.98, 0.45); box(0.51, 0.33, 0.028, blk, 0, 0.3, -0.016, M2, 0.01); box(0.36, 0.22, 0.05, blk, 0, 0.3, -0.05, M2, 0.025); box(0.05, 0.2, 0.035, metal, 0, 0.1, -0.08, M2, 0.01); box(0.22, 0.012, 0.16, metal, 0, 0.006, -0.06, M2, 0.005);
  const scr2 = liveScreen(0.48, 0.3, 640, 400, drawSide2); scr2.mesh.position.set(0, 0.3, 0.0); M2.add(scr2.mesh); U.screen2 = scr2;
  // SOLDERING STATION (desk right): base unit with a glowing readout, iron in a coil stand, sponge, helping hands, a green circuit board, solder spool
  const SS = grp(g, 0.62, 0.76, -1.98, -0.25); box(0.16, 0.09, 0.14, std('#3a8ad8', { roughness: 0.4 }), 0, 0.045, 0, SS, 0.012); plane(0.1, 0.035, new THREE.MeshBasicMaterial({ map: textTex(128, 48, (c, W, H) => { c.fillStyle = '#100808'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff4a2a'; c.font = '800 38px "DejaVu Sans Mono", monospace'; c.fillText('350', W / 2, H / 2 + 2); }), toneMapped: false }), 0, 0.06, 0.071, SS).userData.noInk = true;
  for (let i = 0; i < 2; i++) { const kn = cyl(0.012, 0.012, 0.012, std('#1a1a22'), -0.045 + i * 0.09, 0.022, 0.074, SS, 12); kn.rotation.x = Math.PI / 2; }
  const ST2 = grp(SS, 0.18, 0, 0.03); box(0.09, 0.015, 0.12, std('#2a2a32', { roughness: 0.5 }), 0, 0.008, 0, ST2, 0.005); box(0.06, 0.012, 0.05, std('#ffd23a', { roughness: 0.95 }), 0, 0.02, 0.03, ST2, 0.004);
  const coil = add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.1, 10, 1, true), std('#c8ccd4', { metalness: 0.85, roughness: 0.25, wireframe: false })), 0, 0.07, -0.02, ST2); coil.rotation.x = -0.7;
  for (let k = 0; k < 6; k++) { const tr = add(new THREE.Mesh(new THREE.TorusGeometry(0.019 - k * 0.001, 0.0025, 4, 14), chrome), 0, 0.035 + k * 0.012, -0.0 - k * 0.009, ST2); tr.rotation.x = Math.PI / 2 - 0.7; }
  const iron = grp(ST2, 0, 0.09, -0.04); iron.rotation.x = -0.7; cyl(0.011, 0.011, 0.11, std('#2a6ad8', { roughness: 0.4 }), 0, 0.03, 0, iron, 10); cyl(0.004, 0.0015, 0.07, chrome, 0, -0.06, 0, iron, 6);
  tube([[0.0, 0.05, 0.0], [-0.08, 0.02, 0.06], [-0.12, 0.0, 0.0]], 0.004, std('#1a1a22'), SS, 10);
  const HH = grp(g, 0.82, 0.76, -1.72, -0.4); cyl(0.04, 0.045, 0.02, std('#1a1a22', { metalness: 0.4 }), 0, 0.01, 0, HH, 16); rod([0, 0.02, 0], [0, 0.17, 0], 0.005, chrome, HH);
  for (const s of [-1, 1]) { rod([0, 0.17, 0], [s * 0.07, 0.2, 0.02], 0.004, chrome, HH); const cl = box(0.012, 0.025, 0.01, std('#d8303a'), s * 0.075, 0.19, 0.025, HH, 0.003); }
  const mag = add(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 20), std('#1a1a22')), 0, 0.24, 0.02, HH); add(new THREE.Mesh(new THREE.CircleGeometry(0.034, 20), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.35, roughness: 0.05 })), 0, 0.24, 0.02, HH).castShadow = false; rod([0, 0.17, 0], [0, 0.21, 0.02], 0.004, chrome, HH);
  const PCB = grp(g, 0.6, 0.762, -1.7, 0.2); const pcbT = canvasTex(256, 192, (c, W, H) => { c.fillStyle = '#1f8a4a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c86a'; c.lineWidth = 3; const r = rng(4); for (let i = 0; i < 22; i++) { c.beginPath(); let px = r() * W, py = r() * H; c.moveTo(px, py); for (let k = 0; k < 3; k++) { if (k % 2) px = r() * W; else py = r() * H; c.lineTo(px, py); } c.stroke(); }
    c.fillStyle = '#e8c86a'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(r() * W, r() * H, 4, 0, 7); c.fill(); } });
  box(0.16, 0.006, 0.12, std('#ffffff', { map: pcbT, roughness: 0.5 }), 0, 0.003, 0, PCB, 0.002);
  for (const [cx, cz, w, d, c] of [[-0.03, -0.02, 0.04, 0.03, '#16161c'], [0.04, 0.02, 0.025, 0.02, '#16161c'], [0.05, -0.035, 0.012, 0.03, '#3a6aff'], [-0.05, 0.035, 0.014, 0.014, '#e8453a']]) box(w, 0.012, d, std(c, { roughness: 0.4 }), cx, 0.012, cz, PCB, 0.002);
  const sp = grp(g, 0.42, 0.76, -1.6); cyl(0.035, 0.035, 0.035, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 0.018, 0, sp, 18).rotation.x = Math.PI / 2; cyl(0.012, 0.012, 0.04, std('#e8453a'), 0, 0.018, 0, sp, 10).rotation.x = Math.PI / 2;
  // architect lamp clamped to the back right of the desk, head over the soldering
  const LP = grp(g, 0.9, 0.76, -2.26, -2.4); const lampM = std('#ff6a5a', { roughness: 0.35, metalness: 0.2 });
  box(0.05, 0.06, 0.05, lampM, 0, 0.03, 0, LP, 0.008); rod([0, 0.06, 0], [0.0, 0.5, 0.18], 0.01, lampM, LP); rod([0, 0.5, 0.18], [0, 0.56, 0.5], 0.01, lampM, LP); sph(0.02, lampM, 0, 0.5, 0.18, LP, 10, 8);
  const shd = grp(LP, 0, 0.54, 0.52); shd.rotation.x = 0.9; cyl(0.03, 0.075, 0.11, lampM, 0, 0, 0, shd, 22); noInk(cyl(0.068, 0.068, 0.004, glowMat('#fff3c8', 3), 0, -0.056, 0, shd, 22)).castShadow = false;
  pointLight(set, '#ffd890', 1.1, 2.0, 0.62, 1.2, -1.85, g, 'lamp');
  // mugs, takeout, a notebook, a phone
  mug(g, -0.4, 0.76, -1.62, '#1e9a92', 0.5); mug(g, -0.92, 0.76, -1.62, '#ffd23a', 2.1); takeout(g, -0.88, 0.76, -2.2, 0.3, true);
  const nb = box(0.17, 0.016, 0.23, std('#ffd23a', { roughness: 0.6 }), -0.38, 0.768, -1.85, g, 0.004); nb.rotation.y = 0.25; box(0.06, 0.012, 0.12, std('#1a1a22', { roughness: 0.3 }), 0.24, 0.767, -1.58, g, 0.008).rotation.y = -0.3;
  // ---- CHAIR at (0, -0.95), sitter faces -z; LOW backrest (top ~0.95 m)
  const CH = officeChair(g, 0, -0.95, 0, '#ff6a5a', 0.34); U.chair = CH;
  // ---- WHITEBOARD above the desk (network diagram)
  const WB = grp(g, 0, 1.98, -2.585); box(1.5, 0.86, 0.03, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 0, 0, WB, 0.01);
  plane(1.44, 0.8, std('#e4e8ec', { map: canvasTex(1024, 568, drawWhiteboard), roughness: 0.7 }), 0, 0, 0.017, WB).userData.noInk = true;
  box(0.9, 0.025, 0.06, std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, -0.45, 0.03, WB, 0.005); ['#d8303a', '#2a5ad8', '#2a9a4a', '#1a1a2a'].forEach((c, i) => { const mk = cyl(0.009, 0.009, 0.12, std(c, { roughness: 0.4 }), -0.25 + i * 0.07, -0.425, 0.04, WB, 8); mk.rotation.z = Math.PI / 2; });
  // string lights along the top of the brick wall
  const bulbM = glowMat('#ffd88a', 2.6), bulbs = []; for (let i = 0; i <= 26; i++) { const t = i / 26, x = -2.5 + t * 5.0, y = 2.48 - Math.sin(t * Math.PI * 3) ** 2 * 0.12, zz = -2.55; bulbs.push([x, y, zz]); const b = sph(0.022, bulbM, x, y - 0.03, zz + 0.02, g, 8, 6); b.scale.y = 1.3; b.castShadow = false; b.userData.noInk = true; }
  tube(bulbs, 0.003, std('#2a2a2a'), g, 120);
  // ---- ROUTER RACK (back wall left, x -2.2..-1.3): chrome wire shelving with a dozen home routers, a switch and a small server
  const RK = grp(g, -1.75, 0, -2.36); const wire = std('#d8dce4', { metalness: 0.85, roughness: 0.25 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.013, 0.013, 1.92, wire, sx * 0.44, 0.96, sz * 0.2, RK, 10);
  const shelfY = [0.1, 0.52, 0.94, 1.36, 1.78]; for (const y of shelfY) { box(0.9, 0.012, 0.42, std('#c8ccd4', { metalness: 0.75, roughness: 0.35 }), 0, y, 0, RK, 0.004); for (let k = 0; k < 10; k++) box(0.006, 0.02, 0.42, wire, -0.42 + k * 0.094, y + 0.005, 0, RK, 0); box(0.9, 0.02, 0.012, wire, 0, y + 0.02, 0.205, RK, 0.004); }
  const rcols = ['#f4f4f6', '#1c1d26', '#2a6ad8', '#f4f4f6', '#e8453a', '#1c1d26', '#f4f4f6', '#3cb84a', '#1c1d26', '#f4f4f6', '#ffb21a', '#1c1d26'];
  let ri = 0; for (const [y, n] of [[0.52, 3], [0.94, 3], [1.36, 3], [1.78, 3]]) for (let k = 0; k < n; k++) { const stack = k === 1 && y < 1.7 ? 2 : 1; for (let s = 0; s < stack; s++) homeRouter(RK, -0.29 + k * 0.29, y + 0.012 + s * 0.05, 0.02, (k - 1) * 0.08, rcols[ri++ % rcols.length], 2 + (ri % 3), ri, U.leds); }
  const SV = grp(RK, -0.2, 0.112, 0.0); box(0.22, 0.38, 0.4, std('#22232c', { roughness: 0.35, metalness: 0.3 }), 0, 0.19, 0, SV, 0.012);
  for (let k = 0; k < 4; k++) { box(0.18, 0.05, 0.01, std('#3a3c48', { roughness: 0.4 }), 0, 0.08 + k * 0.065, 0.202, SV, 0.004); const m = ledM(k % 2 ? '#3ad8ff' : '#3aff7a', 2.6); U.leds.push(m); noInk(box(0.012, 0.012, 0.004, m, 0.07, 0.08 + k * 0.065, 0.208, SV, 0)).castShadow = false; }
  const pm = ledM('#3a8aff', 3); U.leds.push(pm); noInk(cyl(0.012, 0.012, 0.004, pm, 0, 0.34, 0.205, SV, 14)).rotation.x = Math.PI / 2;
  const SW = grp(RK, 0.2, 0.112, 0.02); box(0.4, 0.045, 0.2, std('#1c1d26', { roughness: 0.4 }), 0, 0.0225, 0, SW, 0.008); const cabC = ['#3a8aff', '#ffd23a', '#e8453a', '#3cb84a', '#ff7ac8', '#f4f4f6'];
  for (let k = 0; k < 8; k++) { const m = ledM(k % 3 ? '#3aff7a' : '#ffb21a', 2.4); U.leds.push(m); noInk(box(0.01, 0.006, 0.004, m, -0.16 + k * 0.045, 0.036, 0.101, SW, 0)).castShadow = false; box(0.018, 0.014, 0.004, std('#0a0a0e'), -0.16 + k * 0.045, 0.018, 0.101, SW, 0);
    const px = -1.71 + k * 0.045, rx = -2.04 + (k % 3) * 0.29 + 0.12, sy = [0.52, 0.94, 1.36, 1.78][k % 4];
    tube([[px, 0.13, -2.235], [px + 0.05, 0.16, -2.4], [-1.36 - k * 0.01, 0.25, -2.53], [-1.36 - k * 0.01, sy - 0.05, -2.54], [rx - 0.05, sy + 0.035, -2.46]], 0.005, std(cabC[k % cabC.length], { roughness: 0.5 }), g, 16); }
  const PS = grp(RK, 0.2, 0.112, -0.12); box(0.3, 0.035, 0.06, std('#f4f4f6', { roughness: 0.4 }), 0, 0.018, 0, PS, 0.008); const psm = ledM('#ff3a3a', 2.6); U.leds.push(psm); noInk(box(0.014, 0.008, 0.004, psm, -0.13, 0.03, 0.031, PS, 0)).castShadow = false;
  // ---- BOOKSHELF on the left wall (z -2.05..-1.15), tech manuals, a trailing plant on top
  const BS = grp(g, -2.43, 0, -1.6, Math.PI / 2); const bsM = std('#2a6ad8', { roughness: 0.45 }); box(0.9, 2.0, 0.32, bsM, 0, 1.0, 0, BS, 0.012); box(0.84, 1.92, 0.02, std('#ffd23a', { roughness: 0.6 }), 0, 1.0, -0.14, BS, 0);
  for (let k = 0; k < 5; k++) { const y = 0.06 + k * 0.42; box(0.84, 0.025, 0.3, bsM, 0, y, 0.01, BS, 0.004); if (k < 4) manuals(BS, k % 2 ? -0.08 : 0.06, y + 0.0125, 0.03, 0, k === 2 ? 0.5 : 0.62, 120 + k); }
  figure(BS, 0.32, 0.06 + 0.42 * 2 + 0.0125, 0.03, '#1e9a92', '#f6f2ec', '#ff6a5a', 1.3); mug(BS, -0.3, 0.06 + 0.42 + 0.0125, 0.03, '#ff6a5a');
  trailingPlant(g, -2.43, 2.0, -1.85, 9, 0.6); trailingPlant(g, -2.43, 2.0, -1.35, 10, 0.5);
  // ---- KITCHENETTE (back wall right, x 1.15..2.6): mint cabinets, butcher worktop, sink, kettle, coffee maker, open shelves, retro fridge
  const KT = grp(g); const mint = std('#7ad8c0', { roughness: 0.4 }), mintD = std(shade('#7ad8c0', 0.88), { roughness: 0.4 }), brass = std('#e0b040', { metalness: 0.7, roughness: 0.3 });
  box(0.86, 0.84, 0.58, mint, 1.58, 0.44, -2.3, KT, 0.01); for (let i = 0; i < 2; i++) { box(0.4, 0.72, 0.012, mintD, 1.37 + i * 0.42, 0.45, -2.005, KT, 0.006); box(0.012, 0.12, 0.02, brass, 1.52 + i * 0.12, 0.66, -1.99, KT, 0.004); }
  box(0.9, 0.04, 0.62, oak, 1.58, 0.88, -2.3, KT, 0.008); tbox(1.42, 0.6, 0.02, T.tile, 0.5, 1.88, 1.2, -2.59, KT, { roughness: 0.25 });
  box(0.4, 0.02, 0.32, std('#c8ccd4', { metalness: 0.8, roughness: 0.2 }), 1.7, 0.902, -2.3, KT, 0.006); rod([1.7, 0.9, -2.5], [1.7, 1.12, -2.5], 0.012, chrome, KT); rod([1.7, 1.12, -2.5], [1.7, 1.1, -2.38], 0.012, chrome, KT);
  const KE = grp(KT, 1.32, 0.9, -2.35); cyl(0.075, 0.085, 0.2, std('#ff6a5a', { roughness: 0.3, metalness: 0.2 }), 0, 0.1, 0, KE, 18); add(new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 14, Math.PI), std('#2a2a30')), 0, 0.2, 0, KE).rotation.y = Math.PI / 2;
  const CM = grp(KT, 1.92, 0.9, -2.42); box(0.18, 0.3, 0.2, std('#1c1d26', { roughness: 0.35 }), 0, 0.15, 0, CM, 0.02); cyl(0.06, 0.05, 0.12, std('#cfefff', { transparent: true, opacity: 0.5, roughness: 0.05 }), 0, 0.08, 0.06, CM, 14); noInk(box(0.02, 0.01, 0.004, ledM('#ff3a3a', 2), 0.05, 0.25, 0.101, CM, 0));
  for (const y of [1.6, 1.95]) { box(0.9, 0.03, 0.24, oak, 1.58, y, -2.47, KT, 0.006); for (const s of [-1, 1]) box(0.02, 0.1, 0.16, brass, 1.58 + s * 0.38, y - 0.06, -2.52, KT, 0.004); }
  ['#ffd23a', '#1e9a92', '#ff6a5a', '#f4f2ee', '#2a6ad8'].forEach((c, i) => mug(KT, 1.25 + i * 0.15, 1.615, -2.46, c, 0.4));
  for (let i = 0; i < 4; i++) { const J = grp(KT, 1.28 + i * 0.19, 1.965, -2.47); cyl(0.05, 0.05, 0.16, new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.08, 0, J, 16); cyl(0.042, 0.042, 0.1, std(['#e8a040', '#c85a2a', '#f4ead0', '#7a4a22'][i], { roughness: 0.9 }), 0, 0.05, 0, J, 14); cyl(0.052, 0.052, 0.025, std(['#ff6a5a', '#1e9a92', '#ffd23a', '#2a6ad8'][i], { roughness: 0.4 }), 0, 0.17, 0, J, 16); }
  const FR = grp(KT, 2.3, 0, -2.27); box(0.58, 1.42, 0.62, std('#7ad8c0', { roughness: 0.3 }), 0, 0.71, 0, FR, 0.08); box(0.56, 0.012, 0.01, std('#4aa890'), 0, 0.98, 0.312, FR, 0); rod([-0.22, 1.05, 0.33], [-0.22, 1.3, 0.33], 0.012, chrome, FR); rod([-0.22, 0.6, 0.33], [-0.22, 0.9, 0.33], 0.012, chrome, FR);
  [['#ff3a6a', -0.05, 1.2], ['#ffd23a', 0.12, 1.15], ['#2a6ad8', 0.05, 0.7], ['#3cb84a', 0.15, 0.5]].forEach(([c, x, y]) => box(0.05, 0.05, 0.012, std(c, { roughness: 0.4 }), x, y, 0.315, FR, 0.006));
  plane(0.14, 0.18, std('#ffffff', { map: canvasTex(140, 180, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#2a5ad8'; x.lineWidth = 5; x.beginPath(); x.arc(70, 70, 34, 0, 7); x.stroke(); x.fillStyle = '#ff6a5a'; x.fillRect(30, 120, 80, 40); }), roughness: 0.8 }), 0.0, 0.95, 0.318, FR).rotation.z = 0.06;
  const MW = grp(KT, 2.3, 1.42, -2.3); box(0.48, 0.28, 0.36, std('#f4f2ee', { roughness: 0.35 }), 0, 0.14, 0, MW, 0.02); box(0.3, 0.2, 0.01, std('#1a2a3a', { roughness: 0.1 }), -0.06, 0.14, 0.18, MW, 0.006); noInk(plane(0.08, 0.03, new THREE.MeshBasicMaterial({ map: textTex(96, 36, (c, W, H) => { c.fillStyle = '#0a1410'; c.fillRect(0, 0, W, H); c.fillStyle = '#3aff8a'; c.font = '800 26px "DejaVu Sans Mono", monospace'; c.fillText('2:14', W / 2, H / 2 + 1); }), toneMapped: false }), 0.16, 0.2, 0.182, MW));
  const BW = grp(g, 1.5, 0, -1.75); for (const [dx, c] of [[0, '#ff6a5a'], [0.2, '#2a6ad8']]) { cyl(0.08, 0.09, 0.05, std(c, { roughness: 0.35 }), dx, 0.025, 0, BW, 18); cyl(0.065, 0.065, 0.01, std(dx ? '#cfefff' : '#a86a3a', { roughness: 0.6 }), dx, 0.046, 0, BW, 14); }
  plantPot(g, 2.05, 0.9, -2.35, 0.5, '#ffd23a', 31);
  // ---- TV (right wall, facing -x), screen centre (2.55, 1.3, -0.6), 1.0 x 0.56, over a low media unit
  const TVG = grp(g); box(0.04, 0.6, 1.04, std('#16161c', { roughness: 0.35 }), 2.575, 1.3, -0.6, TVG, 0.012); box(0.03, 0.25, 0.35, std('#2a2a30'), 2.59, 1.3, -0.6, TVG, 0.01);
  const tv = liveScreen(1.0, 0.56, 1280, 720, drawNews); tv.mesh.position.set(2.55, 1.3, -0.6); tv.mesh.rotation.y = -Math.PI / 2; TVG.add(tv.mesh); U.tv = tv;
  const MU = grp(g, 2.4, 0, -0.6); box(0.38, 0.46, 1.4, std('#2a6ad8', { roughness: 0.45 }), 0, 0.27, 0, MU, 0.015); box(0.4, 0.04, 1.42, oak, 0, 0.52, 0, MU, 0.008); for (const z of [-0.47, 0, 0.47]) box(0.012, 0.36, 0.44, std('#3a7ae8', { roughness: 0.4 }), -0.19, 0.28, z, MU, 0.006);
  for (const z of [-0.6, 0.6]) cyl(0.02, 0.015, 0.06, brass, 0, 0.03, z, MU, 8);
  const SPK = grp(MU, 0, 0.54, -0.5); box(0.14, 0.24, 0.14, std('#f4f2ee', { roughness: 0.5 }), 0, 0.12, 0, SPK, 0.02); noInk(cyl(0.045, 0.045, 0.01, std('#3a3a46'), -0.071, 0.14, 0, SPK, 16)).rotation.z = Math.PI / 2;
  books(MU, 0.0, 0.54, 0.45, Math.PI / 2, 0.28, 133); plantPot(MU, 0, 0.54, 0.15, 0.4, '#ff6a5a', 32);
  radiator(g, 2.54, 0.45, -Math.PI / 2, 0.6, 0.5); catBed(g, 2.12, 0.5);
  // ---- WINDOW (left wall, z -0.85..0.35, y 0.95..2.15), Boston triple-deckers in the snow outside
  const WN = grp(g, -2.6, 0, -0.25); const sash = std('#b8a88a', { roughness: 0.8 });
  box(0.2, 0.07, 1.26, sash, 0, 0.95, 0, WN, 0.01); box(0.2, 0.07, 1.26, sash, 0, 2.15, 0, WN, 0.01); for (const s of [-1, 1]) box(0.2, 1.26, 0.07, sash, 0, 1.55, s * 0.6, WN, 0.01);
  box(0.06, 0.05, 1.16, sash, 0, 1.55, 0, WN, 0.006); for (const y of [1.25, 1.85]) box(0.04, 0.025, 1.16, sash, 0.02, y, 0, WN, 0.004); for (const z of [-0.2, 0.2]) box(0.04, 1.16, 0.025, sash, 0.02, 1.55, z, WN, 0.004);
  box(0.26, 0.04, 1.36, sash, 0.12, 0.93, 0, WN, 0.01); box(0.22, 0.06, 1.2, std('#d8e4f4', { roughness: 0.9 }), -0.2, 0.98, 0, WN, 0.03);   // snow on the outside sill
  const wglass = new THREE.MeshStandardMaterial({ color: '#a8c8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false }); const gp = add(new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.16), wglass), 0.0, 1.55, 0, WN); gp.rotation.y = Math.PI / 2; gp.castShadow = false;
  const snowT = canvasTex(2048, 1316, drawSnowyStreet); const bd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: snowT }), -4.6, 1.3, -0.25, g, Math.PI / 2); bd.userData.noInk = true;
  pointLight(set, '#9ab8ff', 0.4, 1.8, -1.0, 1.6, -0.25, g, 'lamp');
  cyl(0.012, 0.012, 1.8, brass, -2.5, 2.3, -0.25, g, 8).rotation.x = Math.PI / 2; for (const s of [-1, 1]) { const c = curtain(g, -2.5, -0.25 + s * 0.78, Math.PI / 2, 0.36, 1.45, '#ff6a5a', s + 7); c.geometry.translate(0, -0.72, 0); c.position.y = 2.3; }
  // ---- LOVESEAT under the window (facing +x), coffee table with takeout and a laptop, rug
  const SF = grp(g, -2.15, 0, -0.25); const sofaM = std('#ffc23a', { roughness: 0.85 }), sofaD = std('#e8a018', { roughness: 0.85 });
  box(0.84, 0.22, 1.5, sofaD, 0.02, 0.2, 0, SF, 0.04); box(0.24, 0.58, 1.5, sofaM, -0.32, 0.58, 0, SF, 0.06); for (const s of [-1, 1]) { box(0.86, 0.56, 0.2, sofaM, 0.02, 0.34, s * 0.75, SF, 0.07); box(0.88, 0.1, 0.22, sofaM, 0.02, 0.63, s * 0.75, SF, 0.05); for (const x of [-0.35, 0.38]) cyl(0.03, 0.02, 0.08, std('#7a4a22'), x, 0.04, s * 0.72, SF, 8); }
  for (const s of [-1, 1]) { box(0.66, 0.14, 0.64, sofaM, 0.1, 0.375, s * 0.33, SF, 0.06); const bc = box(0.2, 0.4, 0.62, sofaM, -0.16, 0.7, s * 0.33, SF, 0.08); bc.rotation.z = -0.15; }
  const pil = (c, pat, z) => { const p2 = box(0.13, 0.36, 0.38, std('#ffffff', { map: canvasTex(128, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.strokeStyle = pat; x.lineWidth = 10; for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 64, H); x.stroke(); } }), roughness: 0.85 }), -0.1, 0.66, z, SF, 0.06); p2.rotation.z = -0.25; };
  pil('#1e9a92', '#ffffff', -0.5); pil('#ff6a5a', '#ffd23a', 0.45);
  const thr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f2ee'; c.lineWidth = 12; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 20 + i * 44); c.lineTo(W, 20 + i * 44); c.stroke(); } });
  box(0.6, 0.04, 0.4, std('#ffffff', { map: thr, roughness: 0.9 }), 0.1, 0.47, 0.25, SF, 0.015).rotation.y = 0.2;
  pizzaBox(SF, 0.15, 0.45, -0.35, 0.3);
  const CT = grp(g, -1.3, 0, -0.25); box(0.55, 0.04, 0.85, std('#1e9a92', { roughness: 0.4 }), 0, 0.42, 0, CT, 0.015); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod([sx * 0.22, 0, sz * 0.36], [sx * 0.2, 0.4, sz * 0.34], 0.015, brass, CT);
  box(0.5, 0.02, 0.8, std('#16867e', { roughness: 0.5 }), 0, 0.15, 0, CT, 0.008); books(CT, 0.05, 0.16, 0.0, Math.PI / 2, 0.3, 134);
  takeout(CT, -0.12, 0.44, 0.22, 0.4, true); takeout(CT, 0.1, 0.44, 0.28, -0.3); takeout(CT, -0.02, 0.44, 0.08, 0.9);
  const LT = grp(CT, 0.02, 0.44, -0.2, -Math.PI / 2 + 0.3); box(0.32, 0.016, 0.22, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0.008, 0, LT, 0.006); const lid = grp(LT, 0, 0.016, -0.11); lid.rotation.x = -1.9;
  box(0.32, 0.012, 0.22, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.11, lid, 0.006); const lsc = add(new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), new THREE.MeshBasicMaterial({ map: canvasTex(256, 168, (x, W, H) => { x.fillStyle = '#0d1a3a'; x.fillRect(0, 0, W, H); x.fillStyle = '#3aff8a'; x.font = '700 18px "DejaVu Sans Mono", monospace'; ['$ scan', 'found 212', 'found 640', 'found 1,032', '...'].forEach((t, i) => x.fillText(t, 14, 28 + i * 28)); }), toneMapped: false })), 0, -0.007, 0.11, lid); lsc.rotation.x = Math.PI / 2; lsc.userData.noInk = true;
  mug(CT, 0.18, 0.44, 0.0, '#ff6a5a', 1.2);
  const rugT = rugTex((x, W, H) => { x.fillStyle = '#2a6ad8'; x.fillRect(0, 0, W, H); const c = ['#ffc23a', '#ff6a5a', '#1e9a92', '#f4f2ee']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = c[(i + j * 3) % 4]; x.beginPath(); const X = 64 + i * 128, Y = 64 + j * 128; if ((i + j) % 2) { x.moveTo(X, Y - 50); x.lineTo(X + 50, Y); x.lineTo(X, Y + 50); x.lineTo(X - 50, Y); } else x.arc(X, Y, 34, 0, 7); x.fill(); }
    x.strokeStyle = '#ffc23a'; x.lineWidth = 30; x.strokeRect(36, 36, W - 72, H - 72); }, 141);
  box(2.6, 0.014, 1.9, texM(rugT, { roughness: 0.95 }), -0.55, 0.007, -0.4, g, 0.006);
  // floor lamp (arc) by the sofa, a tall plant in the back-left corner, a snake plant by the TV, shoes and a backpack
  const FL = grp(g, -2.3, 0, 0.8); cyl(0.16, 0.18, 0.04, std('#1c1d26', { metalness: 0.5, roughness: 0.3 }), 0, 0.02, 0, FL, 22); tube([[0, 0.02, 0], [0.05, 1.2, 0], [0.4, 1.95, -0.1], [0.85, 1.9, -0.25]], 0.014, brass, FL, 30);
  const ash = grp(FL, 0.86, 1.86, -0.25); add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.2, 0.2, 24, 1, true), std('#ffffff', { roughness: 0.4, side: THREE.DoubleSide })), 0, 0, 0, ash); noInk(sph(0.06, glowMat('#fff2d0', 2.2), 0, -0.06, 0, ash, 12, 8)).castShadow = false;
  pointLight(set, '#ffd8a0', 1.6, 3.0, 0.86, 1.6, -0.25, FL, 'lamp');
  plantPot(g, -2.4, 0, -2.35, 1.1, '#2a6ad8', 33); snakePlant(g, 2.36, -1.62, 0.9, '#ffd23a', 34);
  const BP = grp(g, 1.0, 0, -1.25, -0.4); box(0.3, 0.42, 0.18, std('#ff6a5a', { roughness: 0.8 }), 0, 0.21, 0, BP, 0.07); box(0.22, 0.18, 0.06, std('#e8503a', { roughness: 0.8 }), 0, 0.14, 0.1, BP, 0.03); rod([-0.08, 0.42, -0.02], [0.08, 0.42, -0.02], 0.02, std('#1a1a22'), BP);
  // ---- ceiling: two industrial pendants
  for (const [px, pz] of [[1.6, -1.55], [-1.3, -0.25]]) { cyl(0.006, 0.006, 0.5, std('#1a1a22'), px, Ht - 0.25, pz, g, 6); const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.18, 24, 1, true), std('#1e9a92', { roughness: 0.4, side: THREE.DoubleSide })), px, Ht - 0.58, pz, g);
    noInk(sph(0.055, glowMat('#fff2d8', 2.6), px, Ht - 0.64, pz, g, 12, 8)).castShadow = false; cyl(0.03, 0.03, 0.05, brass, px, Ht - 0.48, pz, g, 10); pointLight(set, '#ffe4b8', 1.0, 3.0, px, Ht - 0.9, pz, g, 'lamp'); }
  // ---- FRONT DOOR (right wall, opening z 0.87..1.75): hinge at z 1.75, swings into the room with rotation.y > 0
  const DP = grp(g, 2.56, 0, 1.75); U.door = DP; const doorM = texM(doorTex('#2a4aa8'), { roughness: 0.4 });
  box(0.05, 2.08, 0.86, doorM, 0, 1.04, -0.44, DP, 0.008); const knob = sph(0.03, brass, -0.04, 1.0, -0.8, DP, 12, 8); box(0.02, 0.09, 0.05, brass, -0.03, 1.07, -0.8, DP, 0.005); cyl(0.012, 0.012, 0.02, brass, -0.03, 1.55, -0.44, DP, 10).rotation.z = Math.PI / 2;
  const num = plane(0.12, 0.16, std('#ffffff', { map: textTex(96, 128, (c, W, H) => { c.fillStyle = '#e0b040'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a22'; c.font = '800 96px Poppins'; c.fillText('3', W / 2, H / 2 + 6); }), metalness: 0.4, roughness: 0.3 }), -0.027, 1.75, -0.44, DP, -Math.PI / 2);
  rod([-0.035, 1.3, -0.82], [-0.035, 1.22, -0.62], 0.004, chrome, DP);   // door chain
  for (const [z0, h] of [[0.82, 2.14], [1.8, 2.14]]) box(0.03, h, 0.07, white, 2.585, h / 2, z0, g, 0.008); box(0.03, 0.07, 1.05, white, 2.585, 2.14, 1.31, g, 0.008);
  // coat hooks and a coat by the door; a doormat
  const CK = grp(g, 2.58, 1.6, 2.0); box(0.03, 0.05, 0.35, oak, 0, 0, 0, CK, 0.01); for (let k = 0; k < 3; k++) rod([0, 0, -0.12 + k * 0.12], [-0.07, 0.03, -0.12 + k * 0.12], 0.008, brass, CK);
  const coat = box(0.1, 0.7, 0.36, std('#3a5a3a', { roughness: 0.85 }), -0.07, -0.35, 0.0, CK, 0.06); coat.rotation.x = 0.04; box(0.12, 0.2, 0.12, std('#ffc23a', { roughness: 0.8 }), -0.07, -0.05, 0.12, CK, 0.04);
  plane(0.5, 0.8, std('#ffffff', { map: canvasTex(256, 384, (x, W, H) => { x.fillStyle = '#b8884a'; x.fillRect(0, 0, W, H); x.fillStyle = '#7a5a2a'; x.fillRect(16, 16, W - 32, H - 32); x.fillStyle = '#f2d8a0'; x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 2); x.font = '800 70px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HELLO', 0, 0); x.restore(); }), roughness: 0.95 }), 2.2, 0.006, 1.31, g).rotation.x = -Math.PI / 2;
  // the building hallway behind the door (bright, seen when it opens): sky-blue walls, a stair banister, a lit neighbour door
  const LD = grp(g); tbox(1.8, 0.2, 2.2, T.hfloor, 0.6, 3.6, -0.1, 1.3, LD, { roughness: 0.4 }); tbox(0.2, 2.8, 2.2, T.hall, 2, 4.6, 1.3, 1.3, LD); tbox(1.8, 2.8, 0.2, T.hall, 2, 3.6, 1.3, 0.2, LD); tbox(1.8, 2.8, 0.2, T.hall, 2, 3.6, 1.3, 2.4, LD); tbox(1.8, 0.2, 2.2, T.ceil, 2, 3.6, 2.7, 1.3, LD);
  LD.children.forEach(m => (m.userData.noInk = true));
  box(0.04, 2.0, 0.84, texM(doorTex('#d8303a'), { roughness: 0.4 }), 4.48, 1.0, 1.3, LD, 0.008); sph(0.03, brass, 4.44, 1.0, 1.0, LD, 10, 8);
  for (let k = 0; k < 6; k++) cyl(0.015, 0.015, 0.9, white, 3.2 + k * 0.001, 0.45, 0.5 + k * 0.14, LD, 8); box(0.06, 0.05, 0.85, std('#8a5a32'), 3.2, 0.92, 0.85, LD, 0.01);
  noInk(cyl(0.15, 0.15, 0.04, glowMat('#fff6e0', 2.0), 3.6, 2.58, 1.3, LD, 20)).castShadow = false; pointLight(set, '#fff0d8', 3.0, 3.5, 3.5, 2.2, 1.3, LD, 'fixed');
  // ---- general light: monitor glow on the sitter, bias light, warm fill from the front, string-light wash
  pointLight(set, '#bfe0ff', 2.0, 2.6, 0, 1.25, -1.75, g, 'fixed'); pointLight(set, '#30d8ff', 1.8, 2.0, 0, 1.15, -2.4, g, 'lamp');
  pointLight(set, '#ffc880', 0.9, 2.6, -0.9, 1.7, -2.0, g, 'lamp'); pointLight(set, '#ffc880', 0.8, 2.6, 1.0, 1.7, -2.0, g, 'lamp');
  pointLight(set, '#3aff9a', 0.9, 1.6, -1.75, 1.2, -2.0, g, 'lamp');   // router LEDs wash
  pointLight(set, '#ffe6c8', 2.0, 6.5, 0, 1.7, 1.6, g, 'fixed');
  ink(g, 0.009);
  U.anchors = { deskTop: [0, 0.76, -1.925], deskFront: -1.5, chair: [0, 0, -0.95], screen: [0, 1.13, -2.02], screen2: [-0.68, 1.06, -1.98], keyboard: [0, 0.765, -1.68], mouse: [0.33, 0.765, -1.66], tv: [2.55, 1.3, -0.6],
    doorHinge: [2.56, 0, 1.75], doorCentreClosed: [2.56, 1.04, 1.31], hallway: [3.6, 0, 1.3], window: [-2.6, 1.55, -0.25], sofaSeats: [[-1.95, 0.45, -0.58], [-1.95, 0.45, 0.08]], coffeeTable: [-1.3, 0.44, -0.25],
    routerRack: [-1.75, 0, -2.36], whiteboard: [0, 1.98, -2.57], soldering: [0.62, 0.76, -1.85], kitchen: [1.58, 0.9, -2.3], fridge: [2.3, 0, -2.27], catBed: [2.12, 0, 0.5] };
  return g; }

function drawSnowyStreet(x, W, H) {   // Somerville at night in the snow: a row of colourful triple-deckers with stacked porches, street lamps, parked cars under snow
  const v = (y) => (3.55 - y) / 4.5 * H; const r = rng(88);
  const sky = x.createLinearGradient(0, 0, 0, v(1.0)); sky.addColorStop(0, '#162a78'); sky.addColorStop(1, '#5a62c8'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(r() * W, r() * v(2.8), 260, 50, 0, 0, 7); x.fill(); }
  const hw = W / 7, cols = ['#7ab8e8', '#ffd86a', '#9ad87a', '#c8a0f0', '#ff9a7a', '#f4f0e8', '#5ac8c0'];
  x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(W * 0.62, v(2.6), 46, 0, 7); x.fill(); x.fillStyle = 'rgba(255,246,216,.15)'; x.beginPath(); x.arc(W * 0.62, v(2.6), 90, 0, 7); x.fill();
  for (let i = -1; i < 8; i++) { const x0 = i * hw + 14, w = hw - 28, base = v(-0.1), top = v(1.55), c = cols[(i + 7) % cols.length], fl = (base - top) / 3;
    x.fillStyle = c; x.fillRect(x0, top, w, base - top); x.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < (base - top) / 16; k++) x.fillRect(x0, top + k * 16, w, 3);   // clapboard
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(x0 + w - 18, top, 18, base - top);
    // cornice + snow on top
    x.fillStyle = '#f4f2ee'; x.fillRect(x0 - 14, top - 34, w + 28, 34); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(x0 - 20, top - 30); for (let k = 0; k <= 10; k++) x.lineTo(x0 - 20 + k * (w + 40) / 10, top - 48 - (k % 3) * 6); x.lineTo(x0 + w + 20, top - 30); x.fill();
    // bay windows on the left half, stacked porches on the right half
    for (let f = 0; f < 3; f++) { const fy = top + f * fl; for (let k = 0; k < 2; k++) { const wx = x0 + 22 + k * (w * 0.22), wy = fy + fl * 0.2, ww = w * 0.18, wh = fl * 0.5, lit = r() < 0.65;
        x.fillStyle = '#f4f2ee'; x.fillRect(wx - 6, wy - 6, ww + 12, wh + 12); x.fillStyle = lit ? '#ffc45a' : '#2a3a7a'; x.fillRect(wx, wy, ww, wh); if (lit) { x.fillStyle = 'rgba(255,240,200,.55)'; x.fillRect(wx + 5, wy + 5, ww * 0.35, wh - 10); } x.fillStyle = '#f4f2ee'; x.fillRect(wx, wy + wh / 2 - 3, ww, 6);
        x.fillStyle = '#ffffff'; x.fillRect(wx - 8, wy + wh + 4, ww + 16, 8); }
      const px = x0 + w * 0.55, pw = w * 0.42; x.fillStyle = 'rgba(20,20,50,.35)'; x.fillRect(px, fy + 10, pw, fl - 10); const dl = r() < 0.7; x.fillStyle = dl ? '#ffb84a' : '#3a3a6a'; x.fillRect(px + pw * 0.55, fy + fl * 0.25, pw * 0.25, fl * 0.65);
      x.fillStyle = '#f4f2ee'; x.fillRect(px - 4, fy, pw + 8, 12); for (let k = 0; k < 3; k++) x.fillRect(px + k * (pw / 2) - 6, fy, 12, fl); x.fillRect(px - 4, fy + fl * 0.62, pw + 8, 8); for (let k = 0; k < 9; k++) x.fillRect(px + k * pw / 9, fy + fl * 0.62, 4, fl * 0.38);
      x.fillStyle = '#ffffff'; x.fillRect(px - 6, fy + fl * 0.6 - 10, pw + 12, 12); }
    if (r() < 0.6) { x.fillStyle = '#ff4a4a'; for (let k = 0; k < 14; k++) { x.beginPath(); x.arc(x0 + w * 0.55 + k * (w * 0.42 / 13), top + fl * 0.08 + Math.sin(k * 0.8) * 6, 5, 0, 7); x.fillStyle = ['#ff4a4a', '#ffd23a', '#3aff8a', '#3ab0ff'][k % 4]; x.fill(); } }
  }
  // snowbanks, pavement and street
  x.fillStyle = '#e8f0ff'; x.fillRect(0, v(-0.1), W, H); x.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) { x.beginPath(); x.ellipse(i * 80, v(-0.2), 70, 26, 0, 0, 7); x.fill(); }
  x.fillStyle = '#4a4a6a'; x.fillRect(0, v(-0.55), W, H); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) x.fillRect(r() * W, v(-0.55) + r() * 80, 40 + r() * 80, 4);
  for (const [cx, c] of [[300, '#d83a3a'], [1250, '#2a6ad8']]) { const cy = v(-0.42); x.fillStyle = c; rr(x, cx, cy - 70, 380, 80, 24); x.fill(); rr(x, cx + 70, cy - 130, 220, 70, 26); x.fill(); x.fillStyle = '#ffffff'; rr(x, cx + 64, cy - 146, 232, 26, 13); x.fill(); rr(x, cx - 6, cy - 82, 392, 20, 10); x.fill(); x.fillStyle = '#9ad0ff'; rr(x, cx + 92, cy - 120, 80, 44, 8); x.fill(); rr(x, cx + 186, cy - 120, 86, 44, 8); x.fill(); x.fillStyle = '#1a1a22'; for (const wx of [cx + 80, cx + 300]) { x.beginPath(); x.arc(wx, cy + 10, 30, 0, 7); x.fill(); } }
  for (const lx of [W * 0.3, W * 0.78]) { x.fillStyle = '#20203a'; x.fillRect(lx - 8, v(1.2), 16, v(-0.45) - v(1.2)); x.fillRect(lx - 8, v(1.2), 80, 12);
    const halo = x.createRadialGradient(lx + 70, v(2.25), 6, lx + 70, v(2.25), 300); halo.addColorStop(0, 'rgba(255,210,130,.95)'); halo.addColorStop(0.3, 'rgba(255,180,90,.3)'); halo.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = halo; x.fillRect(lx - 260, v(2.25) - 300, 700, 900);
    x.fillStyle = '#ffe2a0'; x.beginPath(); x.ellipse(lx + 70, v(2.25) + 10, 30, 13, 0, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; for (let i = 0; i < 500; i++) { const s = 2 + r() * 5; x.globalAlpha = 0.5 + r() * 0.5; x.beginPath(); x.arc(r() * W, r() * H, s, 0, 7); x.fill(); } x.globalAlpha = 1;
}

// ===================================================================================================================
// WHEELCHAIR (exported): stylised, seat height ~0.5, facing +z, origin on the floor under the seat centre
// ===================================================================================================================
export function wheelchair(THREE_, { seat = '#2a7ae8', frame = '#d8dde6' } = {}) { THREE = THREE_;
  const g = new THREE.Group(); g.name = 'wheelchair';
  const chrome = std(frame, { metalness: 0.85, roughness: 0.25 }), seatM = std(seat, { roughness: 0.7 }), tyre = std('#24252c', { roughness: 0.6 }), grey = std('#3a3c46', { roughness: 0.5 });
  for (const s of [-1, 1]) { const W = grp(g, s * 0.31, 0.3, -0.1);
    const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 10, 40), tyre), 0, 0, 0, W); t.rotation.y = Math.PI / 2;
    const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.256, 0.01, 6, 40), chrome), 0, 0, 0, W); rim.rotation.y = Math.PI / 2;
    const hr = add(new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.008, 6, 40), chrome), s * 0.035, 0, 0, W); hr.rotation.y = Math.PI / 2;
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; rod([s * 0.012, Math.cos(a) * 0.25, Math.sin(a) * 0.25], [s * 0.035, Math.cos(a) * 0.245, Math.sin(a) * 0.245], 0.004, chrome, W, 4); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI; const sp = cyl(0.0028, 0.0028, 0.5, chrome, 0, 0, 0, W, 4); sp.rotation.x = a; sp.userData.noInk = true; }
    cyl(0.035, 0.035, 0.07, grey, 0, 0, 0, W, 14).rotation.z = Math.PI / 2;
    rod([s * 0.23, 0.3, -0.1], [s * 0.31, 0.3, -0.1], 0.012, chrome, g);
    // frame: rear post + push handle, seat rail, front down tube, lower rail, armrest
    rod([s * 0.23, 0.2, -0.22], [s * 0.23, 0.98, -0.27], 0.013, chrome, g); rod([s * 0.23, 0.98, -0.27], [s * 0.23, 0.97, -0.38], 0.013, chrome, g); const gr = cyl(0.018, 0.018, 0.09, grey, s * 0.23, 0.97, -0.36, g, 10); gr.rotation.x = Math.PI / 2;
    rod([s * 0.23, 0.46, -0.24], [s * 0.23, 0.46, 0.22], 0.013, chrome, g); rod([s * 0.23, 0.46, 0.2], [s * 0.2, 0.14, 0.36], 0.013, chrome, g); rod([s * 0.23, 0.2, -0.22], [s * 0.22, 0.2, 0.26], 0.012, chrome, g);
    rod([s * 0.25, 0.46, -0.16], [s * 0.25, 0.7, -0.16], 0.011, chrome, g); rod([s * 0.25, 0.46, 0.1], [s * 0.25, 0.7, 0.1], 0.011, chrome, g); box(0.06, 0.04, 0.32, grey, s * 0.25, 0.72, -0.03, g, 0.015);
    // caster
    const C = grp(g, s * 0.21, 0, 0.3); rod([0, 0.2, 0], [0, 0.11, 0.02], 0.011, chrome, C); const cw = cyl(0.07, 0.07, 0.03, tyre, 0, 0.07, 0.04, C, 18); cw.rotation.z = Math.PI / 2; cyl(0.03, 0.03, 0.034, chrome, 0, 0.07, 0.04, C, 10).rotation.z = Math.PI / 2;
    box(0.16, 0.015, 0.12, grey, s * 0.11, 0.13, 0.4, g, 0.006); }
  rod([-0.23, 0.22, -0.05], [0.23, 0.44, -0.05], 0.01, chrome, g); rod([0.23, 0.22, -0.05], [-0.23, 0.44, -0.05], 0.01, chrome, g);
  box(0.46, 0.06, 0.44, seatM, 0, 0.47, 0, g, 0.025);
  const BK = box(0.46, 0.44, 0.035, seatM, 0, 0.73, -0.245, g, 0.015); BK.rotation.x = -0.08;
  ink(g, 0.006); return g; }

// ---------------- hospital props ----------------
function hospitalBed(p, x, z, ry, blanketDraw) { const g = grp(p, x, 0, z, ry); const frame = std('#eef2f6', { roughness: 0.35 }), grey = std('#8a92a0', { metalness: 0.6, roughness: 0.35 }), teal = std('#18b4b0', { roughness: 0.4 });
  // head at local -z; length ~2.1
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { cyl(0.02, 0.02, 0.12, grey, sx * 0.4, 0.14, sz * 0.9, g, 8); const w = cyl(0.05, 0.05, 0.03, std('#2a2c34'), sx * 0.4, 0.05, sz * 0.9, g, 14); w.rotation.z = Math.PI / 2; }
  box(0.84, 0.08, 1.9, grey, 0, 0.22, 0, g, 0.02); box(0.2, 0.18, 0.5, grey, 0, 0.33, 0, g, 0.02); box(0.92, 0.08, 2.0, frame, 0, 0.45, 0, g, 0.025);
  box(0.88, 0.14, 1.3, std('#f8f8fa', { roughness: 0.75 }), 0, 0.56, 0.33, g, 0.05);
  const HD = grp(g, 0, 0.5, -0.32); HD.rotation.x = 0.55; box(0.88, 0.14, 0.66, std('#f8f8fa', { roughness: 0.75 }), 0, 0.06, -0.33, HD, 0.05); const pl = box(0.62, 0.13, 0.36, std('#ffffff', { roughness: 0.8 }), 0, 0.18, -0.36, HD, 0.06);
  const bT = canvasTex(512, 512, blanketDraw || ((c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); const r = rng(61); for (let i = 0; i < 40; i++) { c.fillStyle = ['#ff6a5a', '#18b4b0', '#4a8aff', '#ffffff'][i % 4]; c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 7); c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr2 = k % 2 ? 10 : 24; c.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c.fill(); c.restore(); } c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, 60); }));
  const bl = box(0.96, 0.08, 1.2, std('#ffffff', { map: bT, roughness: 0.85 }), 0, 0.66, 0.38, g, 0.04); for (const s of [-1, 1]) box(0.02, 0.2, 1.12, std('#ffffff', { map: bT, roughness: 0.85 }), s * 0.47, 0.58, 0.4, g, 0.01);
  box(1.0, 0.62, 0.06, teal, 0, 0.75, -1.0, g, 0.03); box(0.98, 0.1, 0.08, std('#ffd23a', { roughness: 0.4 }), 0, 1.08, -1.0, g, 0.03); box(0.98, 0.45, 0.06, teal, 0, 0.66, 1.0, g, 0.03); box(0.98, 0.08, 0.08, std('#ffd23a', { roughness: 0.4 }), 0, 0.9, 1.0, g, 0.03);
  for (const s of [-1, 1]) { box(0.035, 0.18, 0.7, frame, s * 0.49, 0.78, -0.4, g, 0.015); box(0.035, 0.03, 0.7, grey, s * 0.49, 0.88, -0.4, g, 0.01); }
  // a teddy on the bed
  const TD = grp(g, 0.22, 0.7, -0.05, 0.4); const fur = std('#c8803a', { roughness: 0.9 }); sph(0.09, fur, 0, 0.09, 0, TD, 14, 10).scale.set(1, 1.1, 0.8); sph(0.07, fur, 0, 0.23, 0, TD, 14, 10); for (const s of [-1, 1]) { sph(0.028, fur, s * 0.055, 0.29, 0, TD, 8, 6); sph(0.035, fur, s * 0.08, 0.04, 0.05, TD, 8, 6); sph(0.03, fur, s * 0.09, 0.13, 0.02, TD, 8, 6); }
  sph(0.03, std('#f4d8b0'), 0, 0.215, 0.06, TD, 10, 8); for (const s of [-1, 1]) sph(0.009, std('#1a1a1a'), s * 0.025, 0.25, 0.058, TD, 6, 5); box(0.1, 0.025, 0.02, std('#ff3a5a'), 0, 0.17, 0.06, TD, 0.008);
  return g; }
function ivPole(p, x, z) { const g = grp(p, x, 0, z); const ch = std('#d8dde6', { metalness: 0.85, roughness: 0.25 }); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; rod([0, 0.06, 0], [Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.24], 0.01, ch, g); sph(0.022, std('#2a2c34'), Math.cos(a) * 0.24, 0.022, Math.sin(a) * 0.24, g, 8, 6); }
  cyl(0.012, 0.012, 1.9, ch, 0, 1.0, 0, g, 8); for (const s of [-1, 1]) rod([0, 1.92, 0], [s * 0.13, 1.96, 0], 0.006, ch, g);
  const bag = box(0.12, 0.2, 0.04, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.7, roughness: 0.1 }), 0.12, 1.8, 0, g, 0.02); box(0.1, 0.1, 0.03, std('#bfe8ff', { roughness: 0.2 }), 0.12, 1.75, 0, g, 0.012);
  plane(0.07, 0.05, std('#ffffff', { map: textTex(64, 48, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#18a4b8'; c.fillRect(0, 0, W, 12); c.fillStyle = '#1a1a2a'; c.font = '700 14px Poppins'; c.fillText('SALINE', W / 2, 30); }) }), 0.12, 1.83, 0.021, g);
  tube([[0.12, 1.68, 0], [0.13, 1.4, 0.02], [0.2, 1.0, 0.1], [0.35, 0.8, 0.3]], 0.004, std('#e8f4ff', { roughness: 0.2 }), g, 16); return g; }
function vitalsMonitor(p, x, z, ry, U) { const g = grp(p, x, 0, z, ry); const ch = std('#c8ccd4', { metalness: 0.7, roughness: 0.3 });
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; rod([0, 0.06, 0], [Math.cos(a) * 0.22, 0.04, Math.sin(a) * 0.22], 0.012, ch, g); } cyl(0.016, 0.016, 1.25, ch, 0, 0.66, 0, g, 8);
  box(0.42, 0.32, 0.12, std('#f2f4f8', { roughness: 0.35 }), 0, 1.4, 0, g, 0.03); box(0.38, 0.26, 0.01, std('#1a1a22'), 0, 1.41, 0.06, g, 0.004); box(0.06, 0.06, 0.02, std('#18b4b0'), 0.17, 1.6, 0, g, 0.01);
  const vs = liveScreen(0.36, 0.24, 512, 320, drawVitals); vs.mesh.position.set(0, 1.41, 0.066); g.add(vs.mesh); U.vitals = vs; return g; }
function balloons(p, x, y, z, h = 1.0, cols = ['#ff3a5a', '#ffd23a', '#3a8aff', '#3cc86a', '#c05aff'], seed = 3) { const g = grp(p, x, y, z); const r = rng(seed);
  cols.forEach((c, i) => { const a = i / cols.length * Math.PI * 2 + r(), rad = 0.08 + r() * 0.12, top = [Math.cos(a) * rad, h + r() * 0.3, Math.sin(a) * rad];
    const b = sph(0.13, std(c, { roughness: 0.18, metalness: 0.1 }), top[0], top[1], top[2], g, 18, 14); b.scale.set(1, 1.18, 1); const kn = cyl(0.012, 0.02, 0.03, std(c, { roughness: 0.3 }), top[0], top[1] - 0.16, top[2], g, 8);
    const hl = sph(0.03, std('#ffffff', { roughness: 0.1, emissive: '#ffffff', emissiveIntensity: 0.3 }), top[0] - 0.05, top[1] + 0.06, top[2] + 0.1, g, 8, 6); hl.scale.set(0.7, 1.3, 0.4); hl.userData.noInk = true;
    tube([[0, 0, 0], [top[0] * 0.3, h * 0.4, top[2] * 0.3 + 0.02], [top[0], top[1] - 0.17, top[2]]], 0.0025, std('#ffffff'), g, 10); });
  return g; }
function hospitalDoor(p, x, z, ry, col, numTxt) { const g = grp(p, x, 0, z, ry); const fr = std('#f8f8fa', { roughness: 0.35 });
  box(1.12, 2.22, 0.06, fr, 0, 1.11, 0, g, 0.01); box(1.0, 2.1, 0.05, std(col, { roughness: 0.4 }), 0, 1.05, 0.02, g, 0.01);
  box(0.24, 0.5, 0.01, std('#bfe8ff', { roughness: 0.1, metalness: 0.2 }), 0.2, 1.45, 0.048, g, 0.004); box(0.04, 0.3, 0.05, std('#d8dde6', { metalness: 0.8, roughness: 0.25 }), -0.38, 1.05, 0.06, g, 0.01);
  plane(0.26, 0.16, std('#ffffff', { map: textTex(128, 80, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, 0, W, 16); c.fillStyle = '#1a1a2a'; c.font = '800 46px Poppins'; c.fillText(numTxt, W / 2, H / 2 + 8); }) }), 0.0, 2.32, 0.03, g);
  return g; }
function waitChair(p, x, z, ry, col) { const g = grp(p, x, 0, z, ry); const m = std(col, { roughness: 0.4 }), ch = std('#c8ccd4', { metalness: 0.75, roughness: 0.3 });
  box(0.48, 0.06, 0.46, m, 0, 0.45, 0, g, 0.025); const bk = box(0.48, 0.42, 0.05, m, 0, 0.72, -0.22, g, 0.025); bk.rotation.x = -0.1;
  for (const s of [-1, 1]) { rod([s * 0.2, 0, -0.2], [s * 0.2, 0.43, -0.18], 0.012, ch, g); rod([s * 0.2, 0, 0.2], [s * 0.2, 0.43, 0.18], 0.012, ch, g); } return g; }
function medCart(p, x, z, ry) { const g = grp(p, x, 0, z, ry); box(0.6, 0.85, 0.45, std('#f2f4f8', { roughness: 0.35 }), 0, 0.5, 0, g, 0.03); ['#ff6a5a', '#ffd23a', '#3cc86a', '#3a8aff', '#c05aff'].forEach((c, i) => { box(0.54, 0.13, 0.01, std(c, { roughness: 0.4 }), 0, 0.18 + i * 0.155, 0.226, g, 0.006); box(0.14, 0.02, 0.02, std('#f8f8fa'), 0, 0.22 + i * 0.155, 0.235, g, 0.006); });
  box(0.64, 0.04, 0.49, std('#d8dde6', { roughness: 0.3 }), 0, 0.94, 0, g, 0.015); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sph(0.035, std('#2a2c34'), sx * 0.25, 0.035, sz * 0.18, g, 8, 6);
  box(0.12, 0.16, 0.08, std('#ffffff', { roughness: 0.4 }), -0.18, 1.04, 0.05, g, 0.02); cyl(0.04, 0.04, 0.12, std('#3ab0ff', { roughness: 0.3 }), 0.1, 1.02, 0.0, g, 14); return g; }

// ward mural on a long strip: rolling hills, hot-air balloons, a giraffe, an elephant, a rainbow, birds
function drawMural(x, W, H) { const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7ad0ff'); sky.addColorStop(1, '#d8f4ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H); const r = rng(71);
  ['#ff4a4a', '#ff9a2a', '#ffe14a', '#5ad85a', '#3aa0ff', '#8a5aff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 22; x.beginPath(); x.arc(W * 0.52, H * 1.05, 420 - i * 22, Math.PI, 0); x.stroke(); });
  x.fillStyle = '#ffffff'; for (const [cx, cy] of [[300, 120], [1100, 90], [1750, 140]]) for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(cx + k * 40, cy + (k % 2) * 10, 38 + (k % 2) * 12, 0, 7); x.fill(); }
  x.fillStyle = '#ffd21a'; x.beginPath(); x.arc(160, 110, 62, 0, 7); x.fill();
  x.fillStyle = '#6ad84a'; x.beginPath(); x.ellipse(W * 0.2, H * 1.0, W * 0.32, H * 0.32, 0, 0, 7); x.fill(); x.fillStyle = '#4ac04a'; x.beginPath(); x.ellipse(W * 0.75, H * 1.02, W * 0.4, H * 0.36, 0, 0, 7); x.fill(); x.fillStyle = '#8ae05a'; x.beginPath(); x.ellipse(W * 0.48, H * 1.08, W * 0.2, H * 0.22, 0, 0, 7); x.fill();
  // hot-air balloons
  for (const [bx, by, s, a, b] of [[560, 150, 1, '#ff4a6a', '#ffd23a'], [1420, 120, 0.8, '#3aa0ff', '#ffffff'], [1880, 220, 0.6, '#ff9a2a', '#8a5aff']]) { x.save(); x.translate(bx, by); x.scale(s, s);
    for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? a : b; x.beginPath(); x.moveTo(0, -80); x.bezierCurveTo(-80 + k * 27, -80, -80 + k * 27, 40, -14 + k * 5.6, 70); x.lineTo(-14 + (k + 1) * 5.6, 70); x.bezierCurveTo(-80 + (k + 1) * 27, 40, -80 + (k + 1) * 27, -80, 0, -80); x.fill(); }
    x.fillStyle = a; x.beginPath(); x.ellipse(0, -10, 80, 82, 0, 0, 7); x.globalAlpha = 0; x.fill(); x.globalAlpha = 1; x.strokeStyle = '#6a4426'; x.lineWidth = 3; x.beginPath(); x.moveTo(-14, 70); x.lineTo(-12, 100); x.moveTo(14, 70); x.lineTo(12, 100); x.stroke(); x.fillStyle = '#a8703a'; x.fillRect(-16, 98, 32, 24); x.restore(); }
  // giraffe
  const gx = 1300, gy = H - 40; x.fillStyle = '#ffc83a'; x.strokeStyle = '#7a4a1a'; x.lineWidth = 5; x.beginPath(); x.ellipse(gx, gy - 150, 90, 50, 0, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(gx + 50, gy - 180); x.lineTo(gx + 80, gy - 400); x.lineTo(gx + 115, gy - 395); x.lineTo(gx + 85, gy - 170); x.fill(); x.stroke(); x.beginPath(); x.ellipse(gx + 115, gy - 410, 46, 24, -0.2, 0, 7); x.fill(); x.stroke();
  for (const lx of [-60, -25, 35, 70]) { x.fillRect(gx + lx - 10, gy - 120, 20, 120); x.strokeRect(gx + lx - 10, gy - 120, 20, 120); }
  x.fillStyle = '#c8782a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(gx - 60 + r() * 120, gy - 175 + r() * 50, 9 + r() * 6, 0, 7); x.fill(); } for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(gx + 70 + i * 4, gy - 220 - i * 30, 8, 0, 7); x.fill(); }
  x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(gx + 120, gy - 418, 6, 0, 7); x.fill(); x.fillStyle = '#7a4a1a'; for (const s of [-1, 1]) x.fillRect(gx + 100 + s * 10, gy - 450, 6, 22);
  // elephant
  const ex = 420, ey = H - 30; x.fillStyle = '#9ab0d8'; x.strokeStyle = '#3a4a7a'; x.beginPath(); x.ellipse(ex, ey - 110, 120, 80, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(ex + 110, ey - 140, 60, 56, 0, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(ex + 160, ey - 130); x.quadraticCurveTo(ex + 200, ey - 60, ex + 170, ey - 20); x.lineTo(ex + 150, ey - 30); x.quadraticCurveTo(ex + 170, ey - 80, ex + 130, ey - 110); x.fill(); x.stroke();
  x.fillStyle = '#ffb0c8'; x.beginPath(); x.ellipse(ex + 75, ey - 140, 34, 44, 0.2, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#9ab0d8'; for (const lx of [-80, -30, 30, 70]) { x.fillRect(ex + lx - 18, ey - 60, 36, 60); x.strokeRect(ex + lx - 18, ey - 60, 36, 60); }
  x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(ex + 128, ey - 156, 7, 0, 7); x.fill();
  // flowers and birds
  for (let i = 0; i < 40; i++) { const fx = r() * W, fy = H - 10 - r() * 50; x.fillStyle = ['#ff4a8a', '#ffe14a', '#ffffff', '#ff8a2a'][i % 4]; for (let k = 0; k < 5; k++) { const a = k / 5 * 7; x.beginPath(); x.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 6, 0, 7); x.fill(); } x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(fx, fy, 5, 0, 7); x.fill(); }
  x.strokeStyle = '#2a3a6a'; x.lineWidth = 5; for (const [bx, by] of [[800, 80], [850, 110], [1000, 60], [1650, 70]]) { x.beginPath(); x.moveTo(bx - 18, by); x.quadraticCurveTo(bx - 9, by - 12, bx, by); x.quadraticCurveTo(bx + 9, by - 12, bx + 18, by); x.stroke(); }
}
function drawSkyline(x, W, H, seed = 5) {   // Boston-ish skyline by day from a hospital ward (generic towers, brownstones, river, trees)
  const r = rng(seed); const sky = x.createLinearGradient(0, 0, 0, H * 0.7); sky.addColorStop(0, '#2a86e8'); sky.addColorStop(1, '#c8ecff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffffff'; for (const [cx, cy, s] of [[300, 160, 50], [1100, 110, 70], [1700, 200, 45]]) for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx + k * s * 0.7, cy + Math.sin(k * 2) * 12, s * (0.7 + (k % 2) * 0.35), 0, 7); x.fill(); }
  const hz = H * 0.6; // far towers (hazy) then near towers
  for (let i = 0; i < 16; i++) { const tw = 70 + r() * 90, th = 120 + r() * 300, tx = r() * W; x.fillStyle = `rgba(150,190,230,${0.7})`; x.fillRect(tx, hz - th, tw, th); }
  const tc = ['#5a9ae0', '#e8dcc8', '#c8d4e4', '#4a7ac8', '#f2e8d8', '#7ab8e8'];
  for (let i = 0; i < 9; i++) { const tw = 120 + r() * 120, th = 260 + r() * 380, tx = i * W / 9 + r() * 60 - 30, c = tc[i % tc.length]; x.fillStyle = c; x.fillRect(tx, hz - th, tw, th);
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(tx, hz - th, tw * 0.25, th); x.fillStyle = 'rgba(20,40,80,.28)'; for (let j = 0; j < th / 26; j++) for (let k = 0; k < tw / 24; k++) x.fillRect(tx + 6 + k * 24, hz - th + 10 + j * 26, 14, 14);
    if (i === 4) { x.fillStyle = '#c8d4e4'; x.fillRect(tx + tw / 2 - 4, hz - th - 120, 8, 120); x.beginPath(); x.moveTo(tx + 10, hz - th); x.lineTo(tx + tw / 2, hz - th - 60); x.lineTo(tx + tw - 10, hz - th); x.fill(); } }
  // river with a bridge
  x.fillStyle = '#4ab0e8'; x.fillRect(0, hz, W, H * 0.08); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 30; i++) x.fillRect(r() * W, hz + r() * H * 0.08, 40 + r() * 60, 4);
  x.fillStyle = '#d8dce4'; x.fillRect(0, hz + 10, W, 16); for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(i * W / 9, hz + 60, 60, Math.PI, 0); x.lineWidth = 12; x.strokeStyle = '#d8dce4'; x.stroke(); }
  // brownstones and trees in front
  const by = H * 0.68; for (let i = 0; i < 22; i++) { const bw = W / 20, bx = i * bw - 20, bh = 150 + (i % 3) * 30; x.fillStyle = ['#b8603a', '#c8784a', '#a8503a', '#e8c8a0'][i % 4]; x.fillRect(bx, by - bh, bw - 4, bh + 400);
    x.fillStyle = '#f4ead8'; for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) x.fillRect(bx + 14 + j * (bw / 2 - 6), by - bh + 24 + k * 50, bw / 2 - 30, 32); x.fillStyle = '#5a3a2a'; x.fillRect(bx - 4, by - bh - 12, bw + 4, 14); }
  for (let i = 0; i < 18; i++) { const tx = r() * W, ty = by + 40 + r() * 60; x.fillStyle = ['#3cb84a', '#5ad04a', '#2f9a40'][i % 3]; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(tx + Math.cos(k) * 40, ty + Math.sin(k * 1.7) * 26, 46, 0, 7); x.fill(); } }
}
function drawFarSkyline(x, W, H) { const r = rng(9); x.clearRect(0, 0, W, H); const c = ['#a8c8e8', '#b8d4ec', '#98bce0', '#c8dcf0'];
  for (let i = 0; i < 46; i++) { const tw = 40 + r() * 90, th = H * (0.15 + r() * 0.6), tx = r() * W; x.fillStyle = c[i % 4]; x.fillRect(tx, H - th, tw, th); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(tx, H - th, tw * 0.3, th); if (r() < 0.2) { x.fillStyle = c[(i + 1) % 4]; x.fillRect(tx + tw / 2 - 3, H - th - 50, 6, 50); } } }
function tree(p, x, y, z, s = 1, seed = 1, cols = ['#3cb84a', '#5ad04a', '#2f9a40', '#7ae05a']) { const g = grp(p, x, y, z); g.scale.setScalar(s); const r = rng(seed); const bark = std('#7a5236', { roughness: 0.9 });
  cyl(0.11, 0.17, 2.4, bark, 0, 1.2, 0, g, 8); for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(); rod([0, 1.7 + k * 0.2, 0], [Math.cos(a) * 0.7, 2.5 + k * 0.25, Math.sin(a) * 0.7], 0.05, bark, g, 6); }
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62 + r() * 0.45, 1), std(cols[i % cols.length], { roughness: 0.8, flatShading: true })); const a = r() * 7, rad = r() * 0.9; add(m, Math.cos(a) * rad, 2.7 + r() * 1.3, Math.sin(a) * rad, g); m.rotation.set(r() * 3, r() * 3, 0); }
  return g; }
function bench(p, x, z, ry) { const g = grp(p, x, 0, z, ry); const wood = std('#d88a4a', { roughness: 0.6 }), iron = std('#2a3a4a', { metalness: 0.5, roughness: 0.4 });
  for (let k = 0; k < 4; k++) box(1.7, 0.035, 0.1, wood, 0, 0.45, -0.18 + k * 0.12, g, 0.01); for (let k = 0; k < 3; k++) { const b = box(1.7, 0.1, 0.03, wood, 0, 0.62 + k * 0.13, -0.27 - k * 0.02, g, 0.01); b.rotation.x = -0.15; }
  for (const s of [-1, 0.0001, 1]) { box(0.05, 0.44, 0.05, iron, s * 0.75, 0.22, 0.15, g, 0.01); box(0.05, 0.9, 0.05, iron, s * 0.75, 0.45, -0.25, g, 0.01); box(0.05, 0.04, 0.45, iron, s * 0.75, 0.43, -0.05, g, 0.01); } return g; }
function streetLamp(p, x, z, ry) { const g = grp(p, x, 0, z, ry); const m = std('#2a3a4a', { metalness: 0.5, roughness: 0.4 }); cyl(0.12, 0.15, 0.4, m, 0, 0.2, 0, g, 12); cyl(0.05, 0.07, 5.6, m, 0, 3.0, 0, g, 10);
  rod([0, 5.6, 0], [0, 5.75, 0.9], 0.04, m, g); box(0.3, 0.12, 0.55, m, 0, 5.72, 1.05, g, 0.04); box(0.24, 0.02, 0.45, glowMat('#fff6e0', 0.6), 0, 5.65, 1.05, g, 0.005); return g; }
function flagTex() { return canvasTex(512, 270, (x, W, H) => { const sh = H / 13; for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#d8283a'; x.fillRect(0, i * sh, W, sh + 1); } x.fillStyle = '#2a3a8a'; x.fillRect(0, 0, W * 0.4, sh * 7);
  x.fillStyle = '#ffffff'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { const cx = (i + (j % 2 ? 1 : 0.5)) * W * 0.4 / 6, cy = (j + 0.6) * sh * 7 / 9.5; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? 2.6 : 6; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.fill(); } }); }
function flagPole(p, x, z, h = 9) { const g = grp(p, x, 0, z); cyl(0.3, 0.36, 0.3, std('#d8d2c6', { roughness: 0.8 }), 0, 0.15, 0, g, 16); cyl(0.05, 0.08, h, std('#f4f6f8', { metalness: 0.6, roughness: 0.3 }), 0, h / 2, 0, g, 12); sph(0.1, std('#ffc21a', { metalness: 0.8, roughness: 0.25 }), 0, h + 0.05, 0, g, 12, 8);
  const geo = new THREE.PlaneGeometry(2.2, 1.16, 24, 6); geo.translate(1.1, 0, 0); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i); pa.setZ(i, Math.sin(u * 2.6) * 0.12 * u / 2.2); pa.setY(i, pa.getY(i) - u * 0.04); } geo.computeVertexNormals();
  const f = add(new THREE.Mesh(geo, std('#ffffff', { map: flagTex(), roughness: 0.75, side: THREE.DoubleSide })), 0.05, h - 0.7, 0, g); f.rotation.y = -0.5; return g; }
function planter(p, x, z, w, d, seed = 1) { const g = grp(p, x, 0, z); box(w, 0.5, d, std('#e8e2d6', { roughness: 0.8 }), 0, 0.25, 0, g, 0.03); box(w - 0.1, 0.04, d - 0.1, std('#5a3a24', { roughness: 1 }), 0, 0.49, 0, g, 0.01); const r = rng(seed);
  for (let i = 0; i < Math.round(w * d * 10); i++) { const bx = (r() - 0.5) * (w - 0.25), bz = (r() - 0.5) * (d - 0.25); const sh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13 + r() * 0.08, 0), std(['#3cb84a', '#2f9a40', '#5ad04a'][i % 3], { roughness: 0.8, flatShading: true })); add(sh, bx, 0.58, bz, g);
    if (r() < 0.7) for (let k = 0; k < 3; k++) sph(0.035, std(['#ff4a8a', '#ffd23a', '#ffffff', '#ff8a2a', '#c05aff'][(i + k) % 5], { roughness: 0.5 }), bx + (r() - 0.5) * 0.2, 0.68 + r() * 0.08, bz + (r() - 0.5) * 0.2, g, 8, 6); }
  return g; }
function familyCar(p, x, y, z, ry, col = '#2a6ad8') {   // front at local +x
  const g = grp(p, x, y, z, ry); const paint = std(col, { roughness: 0.25, metalness: 0.35 }), dark = std('#1c1d26', { roughness: 0.5 }), glass = std('#1a2a4a', { roughness: 0.08, metalness: 0.5 }), chrome = std('#d8dce4', { metalness: 0.9, roughness: 0.2 });
  profile([[-2.15, 0.28], [2.12, 0.28], [2.22, 0.5], [2.12, 0.82], [0.95, 0.9], [-2.05, 0.92], [-2.2, 0.62]], 1.78, paint, g, 0.06);
  profile([[-1.95, 0.88], [0.95, 0.88], [0.25, 1.5], [-1.85, 1.52], [-2.0, 1.0]], 1.62, paint, g, 0.05);
  profile([[-1.8, 0.96], [0.78, 0.96], [0.2, 1.42], [-1.72, 1.43], [-1.86, 1.05]], 1.66, glass, g, 0.0);
  box(0.12, 0.5, 1.7, paint, -0.5, 1.18, 0, g, 0.03); box(0.1, 0.5, 1.7, paint, -1.35, 1.18, 0, g, 0.03);
  box(4.3, 0.14, 1.8, dark, 0, 0.32, 0, g, 0.05); for (const s of [-1, 1]) box(0.3, 0.16, 1.8, std('#c8ccd4', { roughness: 0.4 }), s * 2.12, 0.42, 0, g, 0.05);
  for (const [wx] of [[1.35], [-1.35]]) for (const s of [-1, 1]) { const w = cyl(0.34, 0.34, 0.24, std('#22232a', { roughness: 0.6 }), wx, 0.34, s * 0.8, g, 24); w.rotation.x = Math.PI / 2; const hb = cyl(0.2, 0.2, 0.25, chrome, wx, 0.34, s * 0.8, g, 18); hb.rotation.x = Math.PI / 2; const nut = cyl(0.06, 0.06, 0.26, std('#8a8e9a', { metalness: 0.8 }), wx, 0.34, s * 0.8, g, 8); nut.rotation.x = Math.PI / 2;
    const arch = add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 20, Math.PI), dark), wx, 0.36, s * 0.88, g); }
  for (const s of [-1, 1]) { noInk(box(0.06, 0.12, 0.34, glowMat('#fff8e0', 1.2), 2.2, 0.66, s * 0.6, g, 0.03)); noInk(box(0.06, 0.12, 0.3, glowMat('#ff2a3a', 1.0), -2.2, 0.74, s * 0.62, g, 0.03)); box(0.08, 0.12, 0.2, paint, 0.78, 0.98, s * 0.92, g, 0.03); box(0.04, 0.03, 0.14, chrome, 0.1, 0.78, s * 0.9, g, 0.01); box(0.04, 0.03, 0.14, chrome, -0.9, 0.8, s * 0.9, g, 0.01); box(1.6, 0.04, 0.05, dark, -0.6, 1.56, s * 0.6, g, 0.015); }
  box(0.04, 0.2, 0.8, dark, 2.22, 0.56, 0, g, 0.02); for (let k = 0; k < 3; k++) box(0.05, 0.02, 0.7, chrome, 2.23, 0.5 + k * 0.06, 0, g, 0.005);
  for (const [px, ry2] of [[2.29, Math.PI / 2], [-2.29, -Math.PI / 2]]) plane(0.42, 0.12, std('#ffffff', { map: textTex(256, 72, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a2a'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = '#c8283a'; c.font = '800 44px Poppins'; c.fillText('4KD 722', W / 2, H / 2 + 4); }), roughness: 0.5 }), px, 0.42, 0, g, ry2);
  return g; }

// ===================================================================================================================
// SET 2: CHILDREN'S HOSPITAL. (a) Ward + nurses' station (inside, day): x -4..4, z -4..0 (shell runs on to z +4.2), ceiling 2.8,
// corridor back from the ward at x -4..-2.1 to z -11, patient room x 2.2..4, z -4..-1.5. (b) Main entrance outside at z +6..+14.
// All floors y = 0 (ward, corridor, lobby, outdoor pavement); the drop-off road is sunk to y = -0.14.
// ===================================================================================================================
export function buildHospital(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.8;
  const T = { floor: terrazzoTex(), back: plasterTex({ base: '#ffd65a', seed: 201 }), side: plasterTex({ base: '#6ac4ec', seed: 202 }), room: plasterTex({ base: '#8ad8b0', seed: 203 }), corr: plasterTex({ base: '#b8ecd8', seed: 204 }), part: plasterTex({ base: '#ff9a7a', seed: 205 }),
    ceil: ceilTileTex(), lobby: plasterTex({ base: '#7ad0f0', seed: 206 }) };
  const W = grp(g); W.name = 'ward'; const white = std('#f8f8fa', { roughness: 0.35 }), chrome = std('#d8dde6', { metalness: 0.85, roughness: 0.25 });
  // ---- shell
  tbox(13, 0.2, 17.2, T.floor, 4, 0, -0.1, -2.6, W, { roughness: 0.32 });   // x -6.5..6.5, z -11.2..6
  tbox(0.2, 3.0, 15.4, T.side, 2, -4.1, 1.4, -3.5, W);                       // left wall x=-4 (ward + corridor), z -11.2..4.2
  for (const [z0, z1, y0, y1] of [[-4.2, -3.22, -0.1, 2.9], [-3.22, -1.98, -0.1, 1.0], [-3.22, -1.98, 2.2, 2.9], [-1.98, 4.2, -0.1, 2.9]]) tbox(0.2, y1 - y0, z1 - z0, T.side, 2, 4.1, (y0 + y1) / 2, (z0 + z1) / 2, W);   // right wall x=4 with the patient-room window hole
  // back wall z=-4: corridor opening x -4..-2.1 (header above 2.4), wall x -2.1..-1.6, window x -1.6..1.4 (y 0.8..2.45), wall x 1.4..4
  for (const [x0, x1, y0, y1] of [[-4.0, -2.1, 2.4, 2.9], [-2.1, -1.6, -0.1, 2.9], [-1.6, 1.4, -0.1, 0.8], [-1.6, 1.4, 2.45, 2.9], [1.4, 4.2, -0.1, 2.9]]) tbox(x1 - x0, y1 - y0, 0.2, T.back, 2, (x0 + x1) / 2, (y0 + y1) / 2, -4.1, W);
  tbox(8.4, 0.2, 8.4, T.ceil, 1.2, 0, Ht + 0.1, 0.0, W, { roughness: 0.9 });   // ward ceiling z -4.2..4.2
  // corridor (x -4..-2.1, z -4..-11): right wall x=-2.1, end wall z=-11 with a window
  tbox(0.2, 3.0, 7.2, T.corr, 2, -2.0, 1.4, -7.6, W); tbox(2.1, 0.2, 7.0, T.ceil, 1.2, -3.05, Ht + 0.1, -7.5, W, { roughness: 0.9 });
  for (const [x0, x1, y0, y1] of [[-4.0, -3.55, -0.1, 2.9], [-2.55, -2.1, -0.1, 2.9], [-3.55, -2.55, -0.1, 0.9], [-3.55, -2.55, 2.2, 2.9]]) tbox(x1 - x0, y1 - y0, 0.2, T.corr, 2, (x0 + x1) / 2, (y0 + y1) / 2, -11.1, W);
  // patient room: partition x=2.2 (z -4..-1.5) with an interior window z -3.4..-2.2, y 0.9..2.1
  for (const [z0, z1, y0, y1] of [[-4.0, -3.4, -0.1, 2.9], [-2.2, -1.5, -0.1, 2.9], [-3.4, -2.2, -0.1, 0.9], [-3.4, -2.2, 2.1, 2.9]]) tbox(0.16, y1 - y0, z1 - z0, T.part, 2, 2.2, (y0 + y1) / 2, (z0 + z1) / 2, W);
  W.children.forEach(m => (m.userData.noInk = true));
  // the patient room's own walls are mint (inner faces): a thin lining
  tbox(1.72, 2.8, 0.02, T.room, 2, 3.1, 1.4, -3.99, W);
  // skirting + handrails
  const rail = std('#18b4b0', { roughness: 0.35 }), railY = std('#ffd23a', { roughness: 0.35 });
  box(0.03, 0.12, 8.2, std('#18b4b0'), -3.985, 0.06, 0.0, W, 0.005); box(0.05, 0.05, 7.5, rail, -3.95, 0.92, -0.2, W, 0.02); for (let k = 0; k < 6; k++) box(0.05, 0.04, 0.04, chrome, -3.97, 0.92, -3.5 + k * 1.4, W, 0.01);
  box(5.7, 0.12, 0.03, std('#ff9a2a'), -0.85, 0.06, -3.985, W, 0.005);
  for (const x of [-3.95, -2.15]) box(0.05, 0.05, 6.8, x < -3 ? rail : railY, x, 0.92, -7.5, W, 0.02);
  // ---- ceiling light panels (glow) and point lights
  const panelM = glowMat('#ffffff', 0.9); for (const [px, pz] of [[-2.4, -2.4], [0, -2.4], [2.4, -2.4], [-2.4, 0.2], [0, 0.2], [2.4, 0.2], [-2.4, 2.8], [0, 2.8], [2.4, 2.8], [-3.05, -5.5], [-3.05, -7.8], [-3.05, -10]]) noInk(box(0.6, 0.03, 1.2, panelM, px, Ht - 0.01, pz, W, 0.005)).castShadow = false;
  for (const [px, pz, k] of [[0, -1.2, 0.9], [-2.6, 0.2, 0.8], [2.6, 0.2, 0.8], [0, 2.6, 0.9], [3.1, -2.8, 0.8], [-3.05, -6.0, 1.0], [-3.05, -9.5, 1.0]]) pointLight(set, '#fff8ee', k, 5.0, px, 1.9, pz, W, 'fixed');
  pointLight(set, '#fff2d8', 1.0, 4, 0, 1.8, -3.3, W, 'fixed');   // daylight through the big window
  // ---- floor inlay: a path of coloured stepping-stone circles from the front to the station
  const dots = ['#ff6a5a', '#ffd23a', '#18b4b0', '#4a8aff', '#c05aff', '#3cc86a']; for (let i = 0; i < 9; i++) { const t = i / 8; noInk(cyl(0.22, 0.22, 0.006, std(dots[i % 6], { roughness: 0.35 }), -1.6 + Math.sin(t * 5) * 0.6, 0.003, 3.6 - t * 4.3, W, 28)).castShadow = false; }
  // ---- MURAL on the left wall (faces +x)
  plane(7.6, 1.6, std('#ffffff', { map: canvasTex(2560, 540, drawMural), roughness: 0.6 }), -3.985, 1.75, 0.15, W, Math.PI / 2).userData.noInk = true;
  // ---- NURSES' STATION: a curved desk, concave towards the camera (+z). Arc centre (0, -1.0); work top r 1.15..1.7, high back ledge r 1.7..1.82;
  //      it spans x -1.6..1.6, z -2.82..-1.54. Three monitors on the work top face the curve centre (towards +z).
  const SC = [0, -1.0], A0 = -1.08, A1 = 1.08; const deskTop = std('#f8f6f0', { roughness: 0.3 }), teal = std('#18b4b0', { roughness: 0.4 }), yel = std('#ffd23a', { roughness: 0.35 });
  arcSlab(1.7, 1.82, A0, A1, 1.1, teal, 0, SC[0], SC[1], W); arcSlab(1.62, 1.95, A0 - 0.02, A1 + 0.02, 0.05, yel, 1.1, SC[0], SC[1], W);
  arcSlab(1.15, 1.7, A0, A1, 0.04, deskTop, 0.73, SC[0], SC[1], W); arcSlab(1.15, 1.19, A0, A1, 0.12, std('#ff9a2a', { roughness: 0.4 }), 0.62, SC[0], SC[1], W);
  // painted stripes on the back (visitor) side and end caps
  const backT = canvasTex(1024, 256, (x, Wd, H) => { x.fillStyle = '#18b4b0'; x.fillRect(0, 0, Wd, H); const c = ['#ffd23a', '#ff6a5a', '#4a8aff', '#3cc86a', '#c05aff']; for (let i = 0; i < 26; i++) { x.fillStyle = c[i % 5]; x.beginPath(); x.arc(20 + i * 40, H * 0.7 + Math.sin(i) * 30, 14, 0, 7); x.fill(); } x.fillStyle = '#ffffff'; x.fillRect(0, 20, Wd, 10); });
  { const geo = new THREE.CylinderGeometry(1.83, 1.83, 0.9, 40, 1, true, Math.PI - A1, A1 - A0); const m = add(new THREE.Mesh(geo, std('#ffffff', { map: backT, roughness: 0.5, side: THREE.DoubleSide })), SC[0], 0.55, SC[1], W); m.castShadow = false; m.userData.noInk = true; }
  for (const a of [A0, A1]) { const [ex, ez] = arcPos(1.42, a, SC[0], SC[1]); const cap = box(0.06, 1.12, 0.72, yel, ex, 0.56, ez, W, 0.02); cap.rotation.y = -a; }
  // drawer pedestals under the desk
  for (const a of [-0.75, 0.75]) { const [px, pz] = arcPos(1.45, a, SC[0], SC[1]); const PD = grp(W, px, 0, pz, -a); box(0.42, 0.62, 0.45, std(a < 0 ? '#ff6a5a' : '#4a8aff', { roughness: 0.4 }), 0, 0.32, 0, PD, 0.02); for (let k = 0; k < 3; k++) { box(0.38, 0.17, 0.01, std('#ffffff', { roughness: 0.4, transparent: true, opacity: 0.25 }), 0, 0.13 + k * 0.2, 0.23, PD, 0.005); box(0.14, 0.02, 0.02, chrome, 0, 0.18 + k * 0.2, 0.235, PD, 0.006); } }
  // monitors: share ONE CanvasTexture (userData.ward); each screen shows the whole canvas
  const wardCanvas = document.createElement('canvas'); wardCanvas.width = 1280; wardCanvas.height = 720; const wctx = wardCanvas.getContext('2d'); drawWardOK(wctx, 1280, 720);
  const wtex = new THREE.CanvasTexture(wardCanvas); wtex.colorSpace = THREE.SRGBColorSpace; wtex.anisotropy = 8; const wmat = new THREE.MeshBasicMaterial({ map: wtex, toneMapped: false });
  U.ward = { canvas: wardCanvas, ctx: wctx, tex: wtex, meshes: [] }; U.wardScreens = [];
  const blk = std('#1c1d26', { roughness: 0.45 });
  for (const a of [-0.62, 0, 0.62]) { const [mx, mz] = arcPos(1.5, a, SC[0], SC[1]); const M = grp(W, mx, 0.77, mz, -a);
    box(0.62, 0.38, 0.035, std('#f2f4f8', { roughness: 0.35 }), 0, 0.42, 0, M, 0.012); box(0.06, 0.22, 0.04, std('#c8ccd4', { metalness: 0.6 }), 0, 0.16, -0.04, M, 0.01); box(0.26, 0.014, 0.18, std('#c8ccd4', { metalness: 0.6 }), 0, 0.007, -0.03, M, 0.005);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.32), wmat); sm.position.set(0, 0.42, 0.019); sm.userData.noInk = true; sm.userData.noCheck = true; M.add(sm); U.ward.meshes.push(sm); U.wardScreens.push({ canvas: wardCanvas, ctx: wctx, tex: wtex, mesh: sm });
    const kb = box(0.4, 0.02, 0.13, std('#f2f4f8', { roughness: 0.4 }), 0, 0.01, 0.24, M, 0.006); box(0.36, 0.006, 0.1, std('#c8ccd4'), 0, 0.022, 0.24, M, 0.003); sph(0.025, std('#f2f4f8'), 0.27, 0.012, 0.24, M, 10, 8).scale.set(0.9, 0.5, 1.4); }
  // desk clutter: phone, clipboard, a jar of lollipops, files, a plant
  { const [px, pz] = arcPos(1.4, -0.95, SC[0], SC[1]); const P = grp(W, px, 0.77, pz, 0.95); box(0.2, 0.06, 0.22, std('#f2f4f8', { roughness: 0.4 }), 0, 0.03, 0, P, 0.02); const hs = box(0.06, 0.05, 0.22, std('#ff6a5a', { roughness: 0.4 }), -0.06, 0.08, 0, P, 0.025); }
  { const [px, pz] = arcPos(1.35, 0.32, SC[0], SC[1]); const J = grp(W, px, 0.77, pz); cyl(0.07, 0.07, 0.16, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.08, 0, J, 16);
    ['#ff3a5a', '#ffd23a', '#3cc86a', '#4a8aff', '#c05aff'].forEach((c, i) => { const a = i * 1.3; rod([Math.cos(a) * 0.02, 0.05, Math.sin(a) * 0.02], [Math.cos(a) * 0.05, 0.24, Math.sin(a) * 0.05], 0.004, std('#ffffff'), J); sph(0.03, std(c, { roughness: 0.25 }), Math.cos(a) * 0.05, 0.26, Math.sin(a) * 0.05, J, 10, 8); }); }
  { const [px, pz] = arcPos(1.42, 0.95, SC[0], SC[1]); const F = grp(W, px, 0.77, pz, -0.95); ['#ff6a5a', '#4a8aff', '#ffd23a', '#3cc86a'].forEach((c, i) => box(0.24, 0.02, 0.32, std(c, { roughness: 0.6 }), (i % 2) * 0.01, 0.01 + i * 0.022, 0, F, 0.004)); }
  { const [px, pz] = arcPos(1.4, -0.3, SC[0], SC[1]); const CB = box(0.22, 0.012, 0.3, std('#c88a4a', { roughness: 0.5 }), px, 0.776, pz, W, 0.004); CB.rotation.y = 0.5; }
  { const [px, pz] = arcPos(1.76, -1.0, SC[0], SC[1]); plantPot(W, px, 1.15, pz, 0.4, '#ff6a5a', 51); }
  // chairs inside the curve (low backs)
  for (const a of [-0.75, 0.75]) { const [cx, cz] = arcPos(0.85, a, SC[0], SC[1]); officeChair(W, cx, cz, -a * 1.5, a < 0 ? '#ff6a5a' : '#4a8aff', 0.32); }
  // balloons tied at the station's right end, a hanging sign above
  { const [bx, bz] = arcPos(1.78, 1.12, SC[0], SC[1]); balloons(W, bx, 1.15, bz + 0.05, 0.95, undefined, 11); }
  { const SG = grp(W, 0, 2.35, -2.0); for (const s of [-1, 1]) rod([s * 0.7, 0.2, 0], [s * 0.7, 0.45, 0], 0.006, chrome, SG); box(1.8, 0.4, 0.05, std('#ffffff', { map: textTex(1024, 228, (c, Wd, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, Wd, H); c.fillStyle = '#18b4b0'; c.fillRect(0, 0, Wd, 30); c.fillRect(0, H - 30, Wd, 30); c.fillStyle = '#1a2a4a'; c.font = '800 110px Poppins'; c.fillText("NURSES' STATION", Wd / 2, H / 2 + 6); }), roughness: 0.5 }), 0, 0, 0, SG, 0.015); }
  // ---- the big window behind the station (Boston skyline by day)
  const WG = grp(W, -0.1, 0, -4.0); const fr = std('#f8f8fa', { roughness: 0.35 });
  box(3.06, 0.08, 0.22, fr, 0, 0.8, 0, WG, 0.01); box(3.06, 0.08, 0.22, fr, 0, 2.45, 0, WG, 0.01); for (const x of [-1.5, -0.5, 0.5, 1.5]) box(0.07, 1.65, 0.16, fr, x, 1.625, 0, WG, 0.01); box(3.2, 0.05, 0.3, fr, 0, 0.78, 0.12, WG, 0.01);
  const sk = plane(9.4, 6.4, new THREE.MeshBasicMaterial({ map: canvasTex(2048, 1394, (x, Wd, H) => drawSkyline(x, Wd, H, 5)) }), 2.6, 1.3, -6.3, W); sk.userData.noInk = true;
  plantPot(W, -1.25, 0.8, -3.92, 0.45, '#ffd23a', 52); plantPot(W, 1.1, 0.8, -3.92, 0.45, '#18b4b0', 53);
  // back wall extras: a clock and hand-gel dispensers, a "WARD 6" sign
  { const CK = grp(W, 1.85, 2.2, -3.99); cyl(0.2, 0.2, 0.04, std('#ff6a5a', { roughness: 0.4 }), 0, 0, 0, CK, 32).rotation.x = Math.PI / 2;
    plane(0.34, 0.34, std('#ffffff', { map: canvasTex(256, 256, (x, Wd, H) => { x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(Wd / 2, H / 2, Wd / 2, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), Wd / 2 + Math.cos(a) * 100, H / 2 + Math.sin(a) * 100); }
      x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.beginPath(); x.moveTo(Wd / 2, H / 2); x.lineTo(Wd / 2 + 50, H / 2 + 20); x.moveTo(Wd / 2, H / 2); x.lineTo(Wd / 2 - 20, H / 2 - 85); x.stroke(); }), transparent: true, roughness: 0.4 }), 0, 0, 0.022, CK).userData.noInk = true; }
  for (const px of [1.75, -1.85]) { const D = grp(W, px, 1.25, -3.97); box(0.12, 0.22, 0.08, std('#ffffff', { roughness: 0.35 }), 0, 0, 0, D, 0.02); box(0.1, 0.06, 0.085, std('#18b4b0', { roughness: 0.35 }), 0, 0.05, 0.0, D, 0.015); }
  { const SG = plane(1.3, 0.4, std('#ffffff', { map: textTex(512, 160, (c, Wd, H) => { c.fillStyle = '#4a8aff'; c.fillRect(0, 0, Wd, H); c.fillStyle = '#ffffff'; c.font = '800 70px Poppins'; c.fillText('WARD 6  >', Wd / 2, H / 2 + 4); }), roughness: 0.5 }), -3.05, 2.62, -3.88, W); }
  // ---- CORRIDOR doors (left wall faces +x, right wall faces -x) + an end window
  [[-3.99, -5.4, Math.PI / 2, '#ff6a5a', '7'], [-3.99, -8.2, Math.PI / 2, '#4a8aff', '9'], [-2.11, -6.6, -Math.PI / 2, '#ffd23a', '8'], [-2.11, -9.4, -Math.PI / 2, '#3cc86a', '10']].forEach(([x, z, ry, c, n]) => hospitalDoor(W, x, z, ry, c, n));
  for (const [x0, ry, z0] of [[-3.985, Math.PI / 2, -6.8], [-2.115, -Math.PI / 2, -5.2]]) plane(0.9, 0.6, std('#ffffff', { map: canvasTex(300, 200, (x, Wd, H) => { x.fillStyle = '#ffe8a0'; x.fillRect(0, 0, Wd, H); x.fillStyle = '#ff6a5a'; x.beginPath(); x.arc(80, 120, 50, 0, 7); x.fill(); x.fillStyle = '#3cc86a'; x.fillRect(150, 80, 100, 90); x.fillStyle = '#4a8aff'; x.beginPath(); x.moveTo(140, 80); x.lineTo(200, 30); x.lineTo(260, 80); x.fill(); }), roughness: 0.6 }), x0, 1.6, z0, W, ry);
  noInk(plane(1.0, 1.3, new THREE.MeshBasicMaterial({ map: canvasTex(256, 330, (x, Wd, H) => drawSkyline(x, Wd, H, 8)) }), -3.05, 1.55, -11.25, W));
  box(1.06, 0.06, 0.2, fr, -3.05, 0.9, -11.0, W, 0.01); box(1.06, 0.06, 0.2, fr, -3.05, 2.2, -11.0, W, 0.01);
  medCart(W, -2.5, -4.9, -Math.PI / 2);
  // ---- PATIENT ROOM (x 2.2..4, z -4..-1.5), open to the ward at z -1.5 with a privacy curtain pulled aside
  const PR = grp(W); const pr = {}; hospitalBed(PR, 3.1, -2.85, 0); vitalsMonitor(PR, 3.78, -3.6, -0.6, U); ivPole(PR, 2.5, -3.55);
  const OT = grp(PR, 2.55, 0, -2.4); box(0.06, 0.05, 0.5, chrome, 0, 0.03, 0, OT, 0.01); cyl(0.02, 0.02, 0.9, chrome, 0, 0.47, -0.2, OT, 8); box(0.75, 0.04, 0.4, std('#f2d8a8', { roughness: 0.4 }), 0.3, 0.92, -0.2, OT, 0.015); cyl(0.035, 0.03, 0.1, std('#ff6a5a', { roughness: 0.3 }), 0.45, 0.99, -0.2, OT, 14); box(0.17, 0.03, 0.23, std('#4a8aff', { roughness: 0.6 }), 0.2, 0.955, -0.15, OT, 0.006);
  balloons(PR, 3.75, 0, -1.9, 1.5, ['#ff3a5a', '#ffd23a', '#c05aff'], 17); box(0.15, 0.1, 0.15, std('#ff6a5a', { roughness: 0.6 }), 3.75, 0.05, -1.9, PR, 0.02);
  // window on the right wall (z -3.2..-2.0) with a skyline, cards on the sill
  const RW = grp(PR, 4.0, 0, -2.6); box(0.22, 0.06, 1.3, fr, 0, 1.0, 0, RW, 0.01); box(0.22, 0.06, 1.3, fr, 0, 2.2, 0, RW, 0.01); for (const s of [-1, 1]) box(0.22, 1.26, 0.06, fr, 0, 1.6, s * 0.62, RW, 0.01); box(0.3, 0.04, 1.4, fr, -0.1, 0.98, 0, RW, 0.01);
  noInk(plane(4.6, 3.4, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 760, (x, Wd, H) => drawSkyline(x, Wd, H, 13)) }), 5.8, 1.6, -2.6, PR, -Math.PI / 2));
  ['#ffd23a', '#ff8ac8', '#7ad8ff', '#3cc86a'].forEach((c, i) => { const cd = box(0.01, 0.14, 0.1, std(c, { roughness: 0.6 }), 3.92, 1.07, -3.0 + i * 0.22, PR, 0.003); cd.rotation.z = 0.12; cd.rotation.y = (i - 1.5) * 0.3; });
  pointLight(set, '#fff4e0', 0.7, 3.0, 3.1, 1.9, -2.2, PR, 'fixed');
  // interior window in the partition (glass) and the curtain track + curtain bunched at the right
  { const gl = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false })), 2.2, 1.5, -2.8, W); gl.rotation.y = Math.PI / 2; gl.castShadow = false; box(0.2, 0.05, 1.24, fr, 2.2, 0.9, -2.8, W, 0.01); box(0.2, 0.05, 1.24, fr, 2.2, 2.1, -2.8, W, 0.01); }
  box(1.85, 0.04, 0.05, chrome, 3.1, 2.62, -1.5, W, 0.01); { const cu = curtain(W, 3.88, -1.48, 0, 0.26, 2.3, '#c8a0f0', 9); cu.geometry.translate(0, -1.15, 0); cu.position.y = 2.6; }
  // mural on the partition's ward face (-x side): a tall giraffe height chart
  plane(0.6, 2.0, std('#ffffff', { map: canvasTex(300, 1000, (x, Wd, H) => { x.fillStyle = '#ffe8a0'; x.fillRect(0, 0, Wd, H); x.fillStyle = '#ffc83a'; x.strokeStyle = '#7a4a1a'; x.lineWidth = 6; x.fillRect(110, 140, 60, 860); x.strokeRect(110, 140, 60, 860); x.beginPath(); x.ellipse(160, 120, 80, 50, -0.2, 0, 7); x.fill(); x.stroke();
    x.fillStyle = '#c8782a'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(125 + (i % 2) * 30, 200 + i * 50, 12, 0, 7); x.fill(); } x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(190, 108, 9, 0, 7); x.fill();
    x.fillStyle = '#1a2a4a'; x.font = '800 30px Poppins'; for (let i = 0; i < 8; i++) { x.fillRect(220, 980 - i * 120, 50, 6); x.fillText(String(60 + i * 20), 215, 970 - i * 120); } }), roughness: 0.6 }), 2.115, 1.1, -1.95, W, -Math.PI / 2).userData.noInk = true;
  // ---- ward floor furniture: parked wheelchairs (left wall), waiting chairs (right), a toy box
  for (const [z, c] of [[-1.3, '#2a7ae8'], [-0.45, '#ff6a5a']]) { const wc = wheelchair(THREE, { seat: c }); wc.position.set(-3.55, 0, z); wc.rotation.y = Math.PI / 2; W.add(wc); THREE = THREE_; }
  for (let i = 0; i < 3; i++) waitChair(W, 3.62, 0.6 + i * 0.58, -Math.PI / 2, ['#ffd23a', '#18b4b0', '#ff6a5a'][i]);
  { const TB = grp(W, 3.55, 0, 2.5, -Math.PI / 2); box(0.7, 0.4, 0.45, std('#4a8aff', { roughness: 0.45 }), 0, 0.2, 0, TB, 0.03); box(0.72, 0.05, 0.47, std('#ffd23a', { roughness: 0.4 }), 0, 0.42, 0, TB, 0.02); sph(0.1, std('#ff3a5a', { roughness: 0.35 }), -0.15, 0.55, 0, TB, 14, 10); box(0.12, 0.12, 0.12, std('#3cc86a', { roughness: 0.4 }), 0.15, 0.51, 0.02, TB, 0.02).rotation.y = 0.5; }
  plantPot(W, 3.6, 0, -0.6, 1.0, '#ffd23a', 54);
  // ---- LOBBY behind the entrance glass (x -6..6, z 4.4..6, ceiling 4.0)
  const LB = grp(g); LB.name = 'lobby';
  tbox(12.4, 4.2, 0.2, T.lobby, 3, 0, 1.9, 4.3, LB); tbox(12.4, 0.2, 2.0, T.ceil, 1.2, 0, 4.1, 5.0, LB); for (const s of [-1, 1]) tbox(0.2, 4.2, 2.0, T.lobby, 3, s * 6.1, 1.9, 5.0, LB);
  LB.children.forEach(m => (m.userData.noInk = true));
  plane(11.6, 3.2, std('#ffffff', { map: canvasTex(2400, 660, (x, Wd, H) => { drawMural(x, Wd, H); }), roughness: 0.6 }), 0, 2.2, 4.405, LB).userData.noInk = true;
  { const RD = grp(LB, 3.2, 0, 5.0); box(2.2, 1.05, 0.6, std('#ffd23a', { roughness: 0.4 }), 0, 0.52, 0, RD, 0.05); box(2.3, 0.05, 0.7, std('#f8f6f0', { roughness: 0.3 }), 0, 1.07, 0, RD, 0.02); for (let i = 0; i < 6; i++) box(0.3, 0.9, 0.02, std(['#ff6a5a', '#18b4b0', '#4a8aff', '#3cc86a', '#c05aff', '#ff9a2a'][i]), -0.85 + i * 0.34, 0.5, 0.31, RD, 0.01); }
  plantPot(LB, -3.2, 0, 5.2, 1.4, '#ff6a5a', 55); plantPot(LB, -5.3, 0, 5.0, 1.2, '#18b4b0', 56);
  for (const [px, pz] of [[-4.5, 5.0], [-1.8, 5.0], [1.8, 5.0], [4.5, 5.0]]) noInk(box(1.2, 0.03, 0.6, panelM, px, 3.99, pz, LB, 0.005)).castShadow = false;
  pointLight(set, '#fff8ee', 3.2, 7, -2.5, 3.2, 5.2, LB, 'lamp'); pointLight(set, '#fff8ee', 3.2, 7, 2.5, 3.2, 5.2, LB, 'lamp');
  // a hanging mobile of stars and planets in the lobby
  { const MB = grp(LB, -1.5, 3.2, 5.2); [['#ffd23a', 0], ['#ff6a5a', 1], ['#4a8aff', 2], ['#3cc86a', 3], ['#c05aff', 4]].forEach(([c, i]) => { const a = i * 1.25; rod([0, 0.8, 0], [Math.cos(a) * 0.6, 0.0 - i * 0.12, Math.sin(a) * 0.3], 0.004, std('#ffffff'), MB); sph(0.16 - i * 0.015, std(c, { roughness: 0.3 }), Math.cos(a) * 0.6, -0.1 - i * 0.12, Math.sin(a) * 0.3, MB, 14, 10); }); }
  ink(W, 0.009); ink(LB, 0.012);

  // ===================== (b) MAIN ENTRANCE (outside, June) =====================
  const EX = grp(g); EX.name = 'entrance';
  const BR = brickTex({ base: '#c25a3a', seed: 211 }), stone = std('#f2ece0', { roughness: 0.7 }), alu = std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }), PV = paveTex(), AS = asphaltTex(), GR = grassTex();
  // ground: pavement z 6..8.6 (y 0), kerb, road z 8.6..12.4 (top -0.14), lawn/island z 12.4..60 (y 0)
  tbox(80, 0.3, 2.6, PV, 1.2, 0, -0.15, 7.3, EX, { roughness: 0.75 });
  tbox(80, 0.3, 3.8, AS, 3, 0, -0.29, 10.5, EX, { roughness: 0.8 });
  tbox(80, 0.3, 1.8, PV, 1.2, 0, -0.15, 13.3, EX, { roughness: 0.75 }); tbox(80, 0.3, 46, GR, 4, 0, -0.15, 37.2, EX, { roughness: 0.95 });
  tbox(200, 0.3, 200, GR, 4, 0, -0.45, -50, EX, { roughness: 0.95 });
  for (const z of [8.6, 12.4]) box(80, 0.16, 0.16, std('#e8e4dc', { roughness: 0.6 }), 0, -0.06, z, EX, 0.02);
  // road markings: dashed centre line, a zebra crossing at x -7, DROP OFF lettering
  const paintM = std('#ffffff', { roughness: 0.6 }); for (let i = -20; i < 20; i++) noInk(box(1.2, 0.01, 0.1, paintM, i * 2.4 + 0.6, -0.135, 10.5, EX, 0)).castShadow = false;
  for (let k = 0; k < 7; k++) noInk(box(0.45, 0.01, 3.6, paintM, -8.2 + k * 0.75, -0.134, 10.5, EX, 0)).castShadow = false;
  noInk(plane(3.0, 0.9, new THREE.MeshStandardMaterial({ map: textTex(512, 150, (c, Wd, H) => { c.clearRect(0, 0, Wd, H); c.fillStyle = '#ffffff'; c.font = '800 120px Poppins'; c.fillText('DROP OFF', Wd / 2, H / 2 + 8); }), transparent: true, roughness: 0.6 }), -3.5, -0.133, 9.5, EX)).rotation.set(-Math.PI / 2, 0, 0);
  // facade: ground-floor storefront x -6..6 (glass), brick wings beyond; upper floors y 4..12.4
  const glassM = new THREE.MeshStandardMaterial({ color: '#cfeeff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.26, depthWrite: false });
  for (const s of [-1, 1]) tbox(9.2, 4.0, 0.4, BR, 1.2, s * 10.6, 2.0, 5.8, EX, { roughness: 0.85 });
  tbox(30.4, 8.8, 0.4, BR, 1.2, 0, 8.4, 5.8, EX, { roughness: 0.85 });
  for (const s of [-1, 1]) tbox(0.4, 12.8, 16, BR, 1.2, s * 15.0, 6.4, -2.0, EX, { roughness: 0.85 });
  tbox(30.4, 0.4, 16, T.ceil, 4, 0, 12.8, -2.0, EX);
  EX.children.forEach(m => (m.userData.noInk = true));
  box(30.8, 0.4, 0.7, stone, 0, 12.9, 6.0, EX, 0.03); for (const y of [4.0, 7.2, 10.2]) box(30.6, 0.22, 0.2, stone, 0, y, 6.05, EX, 0.02);
  box(0.5, 4.2, 0.5, stone, -6.2, 2.1, 6.0, EX, 0.04); box(0.5, 4.2, 0.5, stone, 6.2, 2.1, 6.0, EX, 0.04);
  // storefront glass + mullions
  for (const [x0, x1] of [[-6, -1.25], [1.25, 6]]) { const gp2 = add(new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 4.0), glassM), (x0 + x1) / 2, 2.0, 5.98, EX); gp2.castShadow = false; }
  { const gp2 = add(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.3), glassM), 0, 3.35, 5.98, EX); gp2.castShadow = false; }
  for (const x of [-6, -4.8, -3.6, -2.4, -1.25, 1.25, 2.4, 3.6, 4.8, 6]) box(0.08, 4.0, 0.12, alu, x, 2.0, 6.0, EX, 0.01);
  for (const y of [0.04, 2.7, 3.98]) box(12.1, 0.08, 0.12, alu, 0, y, 6.0, EX, 0.01);
  // SLIDING DOORS at (0, 0, 6): two glass leaves (userData.slideDoors.left/right), closed at x -0.6 / +0.6, open at -1.8 / +1.8
  const leaf = (sx) => { const L = grp(EX, sx * 0.6, 0, 6.06); box(1.2, 0.08, 0.06, alu, 0, 2.6, 0, L, 0.01); box(1.2, 0.1, 0.06, alu, 0, 0.05, 0, L, 0.01); for (const e of [-1, 1]) box(0.06, 2.65, 0.06, alu, e * 0.57, 1.32, 0, L, 0.01);
    const gl = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.5), glassM), 0, 1.32, 0, L); gl.castShadow = false;
    noInk(plane(0.7, 0.12, new THREE.MeshStandardMaterial({ map: textTex(256, 44, (c, Wd, H) => { c.clearRect(0, 0, Wd, H); c.fillStyle = '#18b4b0'; c.fillRect(0, 10, Wd, 24); }), transparent: true, roughness: 0.4 }), 0, 1.3, 0.035, L)); return L; };
  U.slideDoors = { left: leaf(-1), right: leaf(1), closedX: [-0.6, 0.6], openX: [-1.8, 1.8] };
  box(2.6, 0.24, 0.2, alu, 0, 2.78, 6.06, EX, 0.02); noInk(box(0.12, 0.05, 0.05, ledM('#3aff7a', 1.5), 0, 2.67, 6.15, EX, 0.01));
  // CANOPY over the doors (x -4.5..4.5, z 6..8.4, y 3.2..3.5) on two columns, fascia sign "CHILDREN'S HOSPITAL"
  box(9.0, 0.28, 2.4, std('#ffffff', { roughness: 0.4 }), 0, 3.36, 7.2, EX, 0.04); for (const s of [-1, 1]) cyl(0.14, 0.14, 3.24, std('#ffffff', { roughness: 0.35 }), s * 4.1, 1.62, 8.05, EX, 16);
  box(9.1, 0.56, 0.12, std('#18b4b0', { roughness: 0.4 }), 0, 3.36, 8.42, EX, 0.03);
  noInk(plane(8.6, 0.5, std('#ffffff', { map: textTex(2048, 120, (c, Wd, H) => { c.fillStyle = '#18b4b0'; c.fillRect(0, 0, Wd, H); c.fillStyle = '#ffffff'; c.font = '800 96px Poppins'; c.fillText("CHILDREN'S HOSPITAL", Wd / 2, H / 2 + 6); }), roughness: 0.45, emissive: '#ffffff', emissiveIntensity: 0.0 }), 0, 3.36, 8.485, EX));
  for (const x of [-3, -1, 1, 3]) noInk(cyl(0.16, 0.16, 0.02, glowMat('#fff6e0', 1.2), x, 3.21, 7.2, EX, 16)).castShadow = false;
  // upper facade: central glass curtain wall (x -5..5, y 4.2..11.6) with coloured spandrels and fins; brick wings with punched windows
  { const gt = glassTex(6, 3, 7); gt.wrapS = gt.wrapT = THREE.ClampToEdgeWrapping; const gm = std('#ffffff', { map: gt, roughness: 0.12, metalness: 0.25 }); for (let f = 0; f < 3; f++) { const y0 = 4.25 + f * 2.45; plane(10, 1.9, gm, 0, y0 + 1.15, 6.02, EX).userData.noInk = true; }
    const spC = ['#ff9a2a', '#3cc86a', '#4a8aff', '#ffd23a', '#ff6a5a', '#c05aff']; for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) box(1.62, 0.5, 0.1, std(spC[(k + f * 2) % 6], { roughness: 0.4 }), -4.17 + k * 1.667, 4.25 + f * 2.45 + 2.3, 6.06, EX, 0.02);
    for (let k = 0; k <= 6; k++) box(0.14, 7.4, 0.5, k % 3 === 0 ? std('#ffffff', { roughness: 0.4 }) : std(spC[k], { roughness: 0.4 }), -5 + k * 1.667, 7.9, 6.2, EX, 0.03);
  }
  const winT = glassTex(2, 2, 3); for (const s of [-1, 1]) for (let f = 0; f < 3; f++) for (let k = 0; k < 4; k++) { const wx = s * (6.6 + k * 2.1), wy = 4.6 + f * 3.0 + (f === 0 ? 0 : 0);
    box(1.5, 1.9, 0.16, std('#ffffff', { roughness: 0.4 }), wx, wy + 0.95, 6.0, EX, 0.02); plane(1.3, 1.7, std('#ffffff', { map: winT, roughness: 0.12, metalness: 0.2 }), wx, wy + 0.95, 6.085, EX).userData.noInk = true; box(1.6, 0.08, 0.26, stone, wx, wy - 0.02, 6.1, EX, 0.01); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const wx = s * (7.7 + k * 2.4); box(1.7, 2.0, 0.16, std('#ffffff', { roughness: 0.4 }), wx, 1.9, 6.0, EX, 0.02); plane(1.5, 1.8, std('#ffffff', { map: winT, roughness: 0.12, metalness: 0.2 }), wx, 1.9, 6.085, EX).userData.noInk = true; }
  // big multicoloured letters on the parapet band
  box(10.4, 1.2, 0.3, std('#ffffff', { roughness: 0.4 }), 0, 12.0, 6.1, EX, 0.03);
  noInk(plane(10.0, 1.0, new THREE.MeshStandardMaterial({ map: textTex(2048, 205, (c, Wd, H) => { c.clearRect(0, 0, Wd, H); const t = "CHILDREN'S HOSPITAL", cols = ['#ff6a5a', '#ff9a2a', '#ffc21a', '#3cc86a', '#18b4b0', '#4a8aff', '#c05aff']; c.font = '800 168px Poppins'; let w = c.measureText(t).width, cx = (Wd - w) / 2; c.textAlign = 'left';
    [...t].forEach((ch, i) => { c.fillStyle = ch === ' ' ? 'transparent' : cols[i % cols.length]; c.fillText(ch, cx, H / 2 + 10); cx += c.measureText(ch).width; }); }), transparent: true, roughness: 0.4 }), 0, 12.0, 6.26, EX));
  // towers behind (seen above the roof): glass tower right, brick tower left
  { const tg = glassTex(5, 8, 21, ['#4a90e0', '#b8e0fa']); tg.wrapS = tg.wrapT = THREE.RepeatWrapping; tg.repeat.set(2, 3); const tm = std('#ffffff', { map: tg, roughness: 0.15, metalness: 0.25 }); const T1 = box(10, 24, 8, tm, 11, 12, -6, EX, 0); T1.userData.noInk = true;
    for (let k = 1; k < 8; k++) box(10.1, 0.25, 8.1, std('#f4f6f8', { roughness: 0.4 }), 11, k * 3, -6, EX, 0); box(10.4, 0.6, 8.4, std('#f4f6f8'), 11, 24.2, -6, EX, 0.03);
    const T2 = tbox(9, 18, 9, BR, 1.6, -11.5, 9, -8, EX, { roughness: 0.85 }); T2.userData.noInk = true; for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) plane(1.4, 1.6, std('#ffffff', { map: winT, roughness: 0.12 }), -14.1 + k * 2.6, 14.0 + f * 2.4, -3.48, EX).userData.noInk = true; }
  noInk(plane(260, 70, new THREE.MeshBasicMaterial({ map: canvasTex(2048, 560, drawFarSkyline), transparent: true, fog: false }), 0, 34, -110, EX));
  // street furniture: planters by the doors, benches, trees, flag pole, lamps, bollards, bike rack
  for (const s of [-1, 1]) { planter(EX, s * 5.2, 6.75, 1.8, 0.9, 3 + s); bench(EX, s * 7.6, 7.0, 0); tree(EX, s * 10.0, 0, 7.4, 1.0, 5 + s); tree(EX, s * 6.5, 0, 13.4, 1.15, 9 + s); streetLamp(EX, s * 12.5, 8.25, Math.PI); }
  tree(EX, -14, 0, 20, 1.3, 13); tree(EX, 13, 0, 22, 1.4, 14); tree(EX, -4.5, 0, 26, 1.3, 15); tree(EX, 5, 0, 30, 1.2, 16);
  for (const s of [-1, 1]) { const ped = box(1.8, 0.6, 1.1, std('#e8e2d6', { roughness: 0.8 }), s * 6.5, 0.3, 13.4, EX, 0.03); planter(EX, s * 3.6, 13.4, 1.4, 0.8, 21 + s); }
  flagPole(EX, -8.6, 7.6, 9);
  for (const x of [-12, -11.2, -10.4, 10.4, 11.2, 12]) { cyl(0.1, 0.1, 0.8, std('#2a3a4a', { metalness: 0.4, roughness: 0.4 }), x, 0.4, 8.35, EX, 12); sph(0.1, std('#ffd23a'), x, 0.82, 8.35, EX, 10, 8); }
  { const BK = grp(EX, 9.2, 0, 6.6); for (let k = 0; k < 4; k++) { add(new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.03, 8, 20, Math.PI), std('#18b4b0', { metalness: 0.4, roughness: 0.4 })), k * 0.5, 0, 0, BK).rotation.y = Math.PI / 2; } }
  { const SG = grp(EX, -4.6, 0, 8.3); cyl(0.04, 0.04, 2.4, std('#c8ccd4', { metalness: 0.6 }), 0, 1.2, 0, SG, 8); box(0.9, 0.6, 0.04, std('#ffffff', { map: textTex(300, 200, (c, Wd, H) => { c.fillStyle = '#4a8aff'; c.fillRect(0, 0, Wd, H); c.fillStyle = '#ffffff'; c.font = '800 54px Poppins'; c.fillText('DROP OFF', Wd / 2, 70); c.font = '700 40px Poppins'; c.fillText('5 MIN', Wd / 2, 140); }), roughness: 0.5 }), 0, 2.3, 0, SG, 0.02); }
  // the FAMILY CAR at the kerb, heading -x
  const CAR = familyCar(EX, 2.5, -0.14, 9.5, Math.PI, '#2a6ad8'); U.car = CAR;
  ink(EX, 0.012);
  set.updateMatrixWorld(true);
  U.anchors = {
    ward: { floorY: 0, ceiling: Ht, station: [0, 0, -2.3], stationArcCentre: [0, 0, -1.0], stationDeskTop: 0.75, stationLedge: 1.15, nurseSpots: [[0, 0, -1.72], [-0.38, 0, -1.6], [0.38, 0, -1.6]],
      wardScreens: U.wardScreens.map(s => { const v = new THREE.Vector3(); s.mesh.getWorldPosition(v); return [+(v.x - set.position.x).toFixed(2), +v.y.toFixed(2), +(v.z - set.position.z).toFixed(2)]; }),
      window: [-0.1, 1.62, -4.0], corridor: { x: [-4.0, -2.1], z: [-11, -4], centre: [-3.05, 0, -7.5] }, patientBed: [3.1, 0.66, -2.85], bedHead: [3.1, 0.9, -3.75], vitals: [3.78, 1.41, -3.6], patientRoom: { x: [2.2, 4.0], z: [-4.0, -1.5] },
      wheelchairs: [[-3.55, 0, -1.3], [-3.55, 0, -0.45]], waitChairs: [3.62, 0, 1.2], cameraMaxZ: 4.0 },
    entrance: { pavementY: 0, roadY: -0.14, doors: [0, 0, 6.0], doorsOpenWidth: 2.4, canopy: { x: [-4.5, 4.5], z: [6.0, 8.4], y: 3.22 }, kerb: [0, 0, 8.6], roadZ: [8.6, 12.4], car: [2.5, -0.14, 9.5], carDoorSide: 'kerb side is -z (z 8.6)', island: [0, 0, 13.3], flagPole: [-8.6, 0, 7.6], benches: [[-7.6, 0, 7.0], [7.6, 0, 7.0]] } };
  return g; }
