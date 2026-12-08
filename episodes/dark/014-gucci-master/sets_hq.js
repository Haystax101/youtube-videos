// Sets B for dark story 009 "VTech" (007-courthouse sticky family): VTech's glass boardroom high over Hong Kong (day)
// and a Bracknell street of brick semis on a crisp winter morning, plus British cars (police estates with Battenburg
// livery and a pulsing blue light bar). Every build puts one child Group into `set`; units metres, y up, ground y = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind, base } point lights the page scales per lighting (kind 'lamp' follows ENV.lamps)
export const GLOWS = [];    // emissive materials (userData.glowK) the page dims when lamps are off

// ---------------- painted textures (colour + matching normal map) ----------------
function brickTex({ base = '#a8482e', mortar = '#ddd2c0', seed = 1, rows = 16, cols = 6 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = mortar; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
    const bh = h / rows, bw = w / cols, g = 7;
    for (let j = 0; j < rows; j++) for (let i = -1; i < cols + 1; i++) { const x0 = i * bw + (j % 2 ? bw / 2 : 0); const k = 0.8 + r() * 0.34;
      x.fillStyle = shade(base, k, (r() - 0.5) * 14); x.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, bh - g);
      x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, 5);
      x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(x0 + g / 2, j * bh + bh - g / 2 - 6, bw - g, 6);
      hx.fillStyle = `rgb(${190 + r() * 30},0,0)`; hx.fillRect(x0 + g / 2, j * bh + g / 2, bw - g, bh - g); }
    K.blotch(x, w, h, r, 120, ['rgb(40,30,30)', 'rgb(255,240,220)'], 0.03, 0.07, 20, 90); }, { strength: 2.4 });
}
function asphaltTex({ seed = 5 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#74767e'; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 260, ['rgb(40,40,46)', 'rgb(140,140,150)'], 0.03, 0.08, 20, 120);
    for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(20,20,24,.45)'; x.lineWidth = 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 80; py += (r() - 0.5) * 80; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 });
}
function slabTex({ base = '#c4beb4', seed = 6, n = 4 } = {}) {   // pavement slabs
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), s = w / n; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = shade(base, 0.9 + r() * 0.12); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    K.blotch(x, w, h, r, 80, ['rgb(80,80,80)', 'rgb(255,255,255)'], 0.04, 0.08, 10, 50);
    x.strokeStyle = 'rgba(60,55,50,.6)'; hx.strokeStyle = '#202020'; x.lineWidth = hx.lineWidth = 5; for (let i = 0; i <= n; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); } }, { strength: 1.4 });
}
function paverTex({ a = '#b8846a', b = '#8a7a72', seed = 11 } = {}) {   // block-paved driveway (herringbone-ish)
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#5a504a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h); const u = 32;
    for (let j = 0; j < h / u; j++) for (let i = 0; i < w / u; i++) { const hor = (i + j) % 2; const X = i * u, Y = j * u; const c = shade(r() < 0.5 ? a : b, 0.85 + r() * 0.25);
      for (let k = 0; k < 2; k++) { x.fillStyle = c; const rx = hor ? X + 2 : X + 2 + k * u / 2, ry = hor ? Y + 2 + k * u / 2 : Y + 2, rw = hor ? u - 4 : u / 2 - 4, rh = hor ? u / 2 - 4 : u - 4; x.fillRect(rx, ry, rw, rh); hx.fillStyle = '#d0d0d0'; hx.fillRect(rx, ry, rw, rh); } }
    K.blotch(x, w, h, r, 60, ['rgb(60,60,60)', 'rgb(255,240,230)'], 0.04, 0.08, 10, 60); }, { strength: 1.6 });
}
function grassTex({ base = '#5d9a38', seed = 7, frost = 0 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 160, ['rgb(40,90,30)', 'rgb(170,210,100)'], 0.06, 0.12, 30, 140);
    for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h, l = 6 + r() * 10, a = -Math.PI / 2 + (r() - 0.5) * 0.8; const lt = r() < 0.5;
      x.strokeStyle = lt ? (r() < frost ? `rgba(240,250,255,${0.3 + r() * 0.3})` : `rgba(190,230,120,${0.15 + r() * 0.2})`) : `rgba(20,60,20,${0.12 + r() * 0.15})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
      hx.strokeStyle = lt ? 'rgba(230,0,0,.3)' : 'rgba(30,0,0,.3)'; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); } }, { strength: 1.4 });
}
function plasterTex({ base = '#f0ece4', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(120,100,80)', 'rgb(255,255,250)'], 0.006, 0.012, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.15)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.8 });
}
function roofTex({ base = '#8a4434', seed = 9, rows = 14, cols = 10 } = {}) {   // concrete interlocking roof tiles
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.55); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    const th = h / rows, tw = w / cols; for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const x0 = i * tw + (j % 2 ? tw / 2 : 0), y0 = j * th;
      const g = x.createLinearGradient(x0, 0, x0 + tw, 0); const c = shade(base, 0.85 + r() * 0.3); g.addColorStop(0, shade(base, 0.72)); g.addColorStop(0.45, c); g.addColorStop(1, shade(base, 0.64)); x.fillStyle = g;
      x.beginPath(); x.moveTo(x0 + 2, y0); x.lineTo(x0 + tw - 2, y0); x.lineTo(x0 + tw - 2, y0 + th - 4); x.quadraticCurveTo(x0 + tw / 2, y0 + th + 4, x0 + 2, y0 + th - 4); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(x0 + 2, y0 + th - 10, tw - 4, 4);
      const hg = hx.createLinearGradient(x0, 0, x0 + tw, 0); hg.addColorStop(0, 'rgb(90,0,0)'); hg.addColorStop(0.5, 'rgb(240,0,0)'); hg.addColorStop(1, 'rgb(90,0,0)'); hx.fillStyle = hg; hx.fillRect(x0 + 2, y0, tw - 4, th - 3); }
    K.blotch(x, w, h, r, 50, ['rgb(60,80,40)', 'rgb(255,255,255)'], 0.04, 0.08, 20, 80); }, { strength: 2.4 });
}
function boardTex({ base = '#f4f2ec', seed = 13, n = 12 } = {}) {   // white weatherboarding (1960s/70s new-town upper storeys)
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), bh = h / n; for (let j = 0; j < n; j++) { const g = x.createLinearGradient(0, j * bh, 0, j * bh + bh); g.addColorStop(0, shade(base, 1.02)); g.addColorStop(0.85, shade(base, 0.9)); g.addColorStop(1, shade(base, 0.7)); x.fillStyle = g; x.fillRect(0, j * bh, w, bh);
      const hg = hx.createLinearGradient(0, j * bh, 0, j * bh + bh); hg.addColorStop(0, 'rgb(90,0,0)'); hg.addColorStop(1, 'rgb(230,0,0)'); hx.fillStyle = hg; hx.fillRect(0, j * bh, w, bh); }
    K.blotch(x, w, h, r, 30, ['rgb(120,120,110)', 'rgb(255,255,255)'], 0.02, 0.05, 20, 60); }, { strength: 2.2 });
}
function leafTex({ base = '#3c7a2c', seed = 14 } = {}) {   // privet hedge / evergreen
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = shade(base, 0.6); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const px = r() * w, py = r() * h, s = 6 + r() * 8, a = r() * 3; const k = 0.75 + r() * 0.6; x.fillStyle = shade(base, k, k > 1.1 ? 18 : 0);
      x.beginPath(); x.ellipse(px, py, s, s * 0.55, a, 0, 7); x.fill(); hx.fillStyle = `rgb(${Math.round(120 + k * 90)},0,0)`; hx.beginPath(); hx.ellipse(px, py, s, s * 0.55, a, 0, 7); hx.fill(); } }, { strength: 2.6 });
}
function flutedTex({ base = '#7a4a2a', seed = 15, n = 10 } = {}) {   // walnut fluted wall panel (vertical ribs)
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), fw = w / n;
    for (let i = 0; i < n; i++) { const g = x.createLinearGradient(i * fw, 0, i * fw + fw, 0); g.addColorStop(0, shade(base, 0.62)); g.addColorStop(0.35, shade(base, 1.12)); g.addColorStop(0.6, shade(base, 1.0)); g.addColorStop(1, shade(base, 0.6)); x.fillStyle = g; x.fillRect(i * fw, 0, fw, h);
      const hg = hx.createLinearGradient(i * fw, 0, i * fw + fw, 0); hg.addColorStop(0, 'rgb(40,0,0)'); hg.addColorStop(0.5, 'rgb(250,0,0)'); hg.addColorStop(1, 'rgb(40,0,0)'); hx.fillStyle = hg; hx.fillRect(i * fw, 0, fw, h); }
    for (let i = 0; i < 300; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '40,20,10' : '255,220,180'},${0.05 + r() * 0.07})`; x.lineWidth = 1 + r() * 2; const px = r() * w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + (r() - 0.5) * 10, h * 0.3, px + (r() - 0.5) * 10, h * 0.6, px + (r() - 0.5) * 6, h); x.stroke(); } }, { strength: 2.6 });
}
function carpetTex({ base = '#566070', seed = 16 } = {}) {   // carpet tiles (0.5 m, two per texture)
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = shade(base, 0.94 + r() * 0.1); x.fillRect(i * 256 + 2, j * 256 + 2, 252, 252);
      for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(${(i + j) % 2 ? '0,0,0' : '255,255,255'},.04)`; const yy = j * 256 + k * 6.4; if ((i + j) % 2) x.fillRect(i * 256, yy, 256, 3); else x.fillRect(i * 256 + k * 6.4, j * 256, 3, 256); } }
    for (let i = 0; i < 12000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.25)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.8 });
}
// a glass curtain wall: `cols` bays x `rows` floors per texture, sky-reflecting panes, spandrel bands, raised mullions
function curtainTex({ glass = '#4a9ad8', glassD = '#1e4a8a', frame = '#e8eef2', band = null, cols = 6, rows = 8, seed = 17, lit = 0.12 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed), cw = w / cols, rh = h / rows; x.fillStyle = frame; x.fillRect(0, 0, w, h); hx.fillStyle = '#e0e0e0'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) { const bh = band ? rh * 0.26 : rh * 0.12; if (band) { x.fillStyle = band; x.fillRect(0, j * rh + rh - bh, w, bh); }
      for (let i = 0; i < cols; i++) { const X = i * cw + 4, Y = j * rh + 4, Wd = cw - 8, Hh = rh - bh - 6;
        const g = x.createLinearGradient(X, Y, X + Wd * 0.4, Y + Hh); const k = 0.9 + r() * 0.25; g.addColorStop(0, shade(glass, 1.25 * k, 20)); g.addColorStop(0.55, shade(glass, k)); g.addColorStop(1, shade(glassD, k)); x.fillStyle = g; x.fillRect(X, Y, Wd, Hh);
        if (r() < lit) { x.fillStyle = 'rgba(255,250,235,.55)'; x.fillRect(X, Y, Wd, Hh * 0.5); }
        if (r() < 0.2) { x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(X, Y + Hh); x.lineTo(X + Wd * 0.5, Y); x.lineTo(X + Wd * 0.8, Y); x.lineTo(X + Wd * 0.3, Y + Hh); x.fill(); }
        hx.fillStyle = '#707070'; hx.fillRect(X, Y, Wd, Hh); } } }, { strength: 2.2 });
}

// ---------------- helpers ----------------
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function rep(T, rx, ry) { const c = { map: T.map.clone(), normalMap: T.normalMap && T.normalMap.clone() }; for (const t of [c.map, c.normalMap]) if (t) { t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return c; }
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 16, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
// a box whose texture repeats by its size (metres per tile)
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / tile); else uv.setXY(i, (px + x) / tile, (py + y) / tile); }
  const { lam, ...oo } = o; return add(new THREE.Mesh(g, lam ? new THREE.MeshLambertMaterial({ ...T, color: '#ffffff', ...oo }) : texM(T, oo)), x, y, z, p); }
// flat-shaded mesh from triangles, UVs projected per face (u horizontal, v up the slope) so tiles run true on every roof face
function triGeo(tris, tile = 1) { const pos = [], uv = [], up = new THREE.Vector3(0, 1, 0);
  for (const [a, b, c] of tris) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c);
    const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(); const t = up.clone().cross(n); if (t.lengthSq() < 1e-4) t.set(1, 0, 0); t.normalize(); const bt = n.clone().cross(t);
    for (const P of [A, B, C]) { pos.push(P.x, P.y, P.z); uv.push(P.dot(t) / tile, P.dot(bt) / tile); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
// hipped roof: eaves rectangle w x d at y 0, ridge h up, ends hipped in by hi
function hipTris(w, d, h, hi) { const X = w / 2, Z = d / 2, R = X - hi;
  return [...quad([-X, 0, Z], [X, 0, Z], [R, h, 0], [-R, h, 0]), ...quad([X, 0, -Z], [-X, 0, -Z], [-R, h, 0], [R, h, 0]), [[X, 0, Z], [X, 0, -Z], [R, h, 0]], [[-X, 0, -Z], [-X, 0, Z], [-R, h, 0]]]; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.012) => { addInk(THREE, g, w); return g; };
const noInk = (o) => { o.traverse(m => { m.userData.noInk = true; }); return o; };
const hexMix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const glowMat = (c, k = 1, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4, ...o }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const basic = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
const toonG = {}; function toonMat(col, em = 0.1) { const k = col + em; if (!toonG[k]) { const d = new Uint8Array([130, 130, 130, 255, 200, 200, 200, 255, 255, 255, 255, 255]); const gt = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); gt.needsUpdate = true;
  toonG[k] = new THREE.MeshToonMaterial({ color: col, gradientMap: gt, emissive: new THREE.Color(col).multiplyScalar(em) }); } return toonG[k]; }

// ---------------- reusable props ----------------
// executive chair (faces +z at ry = 0; seat top 0.47)
function execChair(p, x, z, ry, col = '#a8481f') { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const lea = std(col, { roughness: 0.42 }), seam = std(shade(col, 0.7), { roughness: 0.5 }), chrome = std('#d4d8de', { metalness: 0.85, roughness: 0.22 }), blk = std('#1e2024', { roughness: 0.5 });
  box(0.54, 0.09, 0.52, lea, 0, 0.425, 0.02, g, 0.04); box(0.46, 0.012, 0.44, seam, 0, 0.472, 0.02, g, 0.004);
  const bk = box(0.5, 0.66, 0.09, lea, 0, 0.84, -0.25, g, 0.045); bk.rotation.x = -0.12; for (const yy of [0.68, 0.86, 1.04]) { const s = box(0.44, 0.012, 0.02, seam, 0, yy, -0.2 + (yy - 0.68) * -0.12, g, 0.004); s.rotation.x = -0.12; }
  for (const s of [-1, 1]) { box(0.05, 0.03, 0.34, blk, s * 0.29, 0.66, 0.0, g, 0.012); box(0.03, 0.2, 0.03, chrome, s * 0.29, 0.56, -0.08, g, 0.008); }
  cyl(0.03, 0.03, 0.3, chrome, 0, 0.23, 0, g, 10); cyl(0.06, 0.06, 0.06, blk, 0, 0.36, 0, g, 12);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const l = box(0.32, 0.03, 0.05, chrome, Math.cos(a) * 0.16, 0.07, Math.sin(a) * 0.16, g, 0.01); l.rotation.y = -a; sph(0.028, blk, Math.cos(a) * 0.31, 0.028, Math.sin(a) * 0.31, g, 8, 6); }
  return g; }
function taskChair(p, x, z, ry, col = '#2a5ab0') { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.7 }), blk = std('#24262a', { roughness: 0.5 });
  box(0.48, 0.08, 0.46, m, 0, 0.44, 0, g, 0.035); box(0.44, 0.5, 0.06, m, 0, 0.8, -0.22, g, 0.03); cyl(0.025, 0.025, 0.36, blk, 0, 0.22, 0, g, 8);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.28, 0.03, 0.04, blk, Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14, g, 0.01); l.rotation.y = -a; } return g; }
// screen texture with UI painted on it
function uiTex(kind, seed = 1) { return canvasTex(512, 320, (x, W, H) => { const r = rng(seed);
  if (kind === 'code') { x.fillStyle = '#1a2236'; x.fillRect(0, 0, W, H); const cs = ['#7ad0ff', '#ffd36a', '#ff7aa8', '#9ef08a', '#c8d0e0']; for (let i = 0; i < 16; i++) { let px = 20 + (i % 4) * 18; while (px < W - 60 && r() < 0.85) { const l = 20 + r() * 70; x.fillStyle = cs[Math.floor(r() * cs.length)]; x.fillRect(px, 18 + i * 18, l, 8); px += l + 10; } } }
  else if (kind === 'sheet') { x.fillStyle = '#f6f8fb'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f9a5a'; x.fillRect(0, 0, W, 30); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) { x.strokeStyle = '#c8d0da'; x.lineWidth = 1; x.strokeRect(i * 84 + 4, 40 + j * 22, 84, 22); x.fillStyle = '#5a6a7a'; x.fillRect(i * 84 + 10, 47 + j * 22, 30 + r() * 40, 7); } }
  else if (kind === 'kids') { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5ac8ff'); g.addColorStop(1, '#a8f0ff'); x.fillStyle = g; x.fillRect(0, 0, W, H); const cs = ['#ff5a5a', '#ffc83a', '#5ad06a', '#a86aff', '#ff8a3a'];
    'ABCDE'.split('').forEach((c, i) => { x.fillStyle = cs[i]; x.beginPath(); x.roundRect(30 + i * 92, 120, 80, 80, 14); x.fill(); x.fillStyle = '#fff'; x.font = '800 56px Poppins'; x.textAlign = 'center'; x.fillText(c, 70 + i * 92, 180); }); x.fillStyle = '#ffe14a'; x.beginPath(); x.arc(440, 60, 34, 0, 7); x.fill(); }
  else { x.fillStyle = '#eef3fa'; x.fillRect(0, 0, W, H); x.fillStyle = '#1d4fb8'; x.fillRect(0, 0, W, 34); const cs = ['#1d4fb8', '#1fb4a8', '#ffb02a', '#ff5a5a']; for (let i = 0; i < 6; i++) { const hh = 40 + r() * 170; x.fillStyle = cs[i % 4]; x.fillRect(40 + i * 72, H - 30 - hh, 48, hh); } } }); }
function monitor(p, x, y, z, ry, tex, w = 0.6) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const blk = std('#1c1e22', { roughness: 0.4 });
  box(w, w * 0.6, 0.035, blk, 0, 0.3 + w * 0.3, 0, g, 0.012); const s = add(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, w * 0.6 - 0.04), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.3 })), 0, 0.3 + w * 0.3, 0.019, g); s.castShadow = false;
  box(0.05, 0.3, 0.04, blk, 0, 0.15, -0.03, g, 0.01); box(0.22, 0.02, 0.16, blk, 0, 0.01, 0, g, 0.008); return g; }
function laptop(p, x, y, z, ry, tex, col = '#c4c8d0') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const al = std(col, { metalness: 0.65, roughness: 0.3 });
  box(0.34, 0.016, 0.24, al, 0, 0.008, 0, g, 0.006); box(0.3, 0.003, 0.11, std('#2a2c30', { roughness: 0.6 }), 0, 0.017, -0.03, g, 0); box(0.1, 0.003, 0.06, std('#9a9ea6', { metalness: 0.5, roughness: 0.4 }), 0, 0.017, 0.07, g, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.014, -0.12); lid.rotation.x = -0.28; g.add(lid); box(0.34, 0.23, 0.01, al, 0, 0.115, 0, lid, 0.005);
  const s = add(new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.2), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9 })), 0, 0.118, 0.0055, lid); s.castShadow = false; return g; }
function carafe(p, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const gl = std('#d8f0ff', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.38, envMapIntensity: 1.6 }); const water = std('#7ac8ee', { roughness: 0.1, transparent: true, opacity: 0.55 });
  cyl(0.07, 0.065, 0.24, gl, 0, 0.12, 0, g, 18); cyl(0.062, 0.058, 0.16, water, 0, 0.08, 0, g, 18); cyl(0.035, 0.05, 0.05, gl, 0, 0.265, 0, g, 16); cyl(0.04, 0.04, 0.02, std('#c8ccd2', { metalness: 0.9, roughness: 0.2 }), 0, 0.3, 0, g, 16);
  for (const [dx, dz] of [[0.13, 0.05], [-0.12, 0.08]]) { cyl(0.035, 0.03, 0.1, gl, dx, 0.05, dz, g, 14); cyl(0.03, 0.027, 0.06, water, dx, 0.032, dz, g, 14); } return g; }
function papers(p, x, y, z, ry, seed = 1) { const r = rng(seed); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const tex = canvasTex(256, 330, (c, W, H) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d4fb8'; c.fillRect(20, 20, 90, 14); c.fillStyle = '#6a7280'; for (let i = 0; i < 14; i++) c.fillRect(20, 50 + i * 17, W - 40 - (i % 4) * 30, 6); c.fillStyle = '#ffb02a'; c.fillRect(150, 230, 60, 60); });
  for (let i = 0; i < 3; i++) { const s = add(new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.003, 0.297), [std('#f4f2ec'), std('#f4f2ec'), std('#ffffff', { map: tex, roughness: 0.85 }), std('#f4f2ec'), std('#f4f2ec'), std('#f4f2ec')]), (r() - 0.5) * 0.05, 0.002 + i * 0.003, (r() - 0.5) * 0.05, g); s.rotation.y = (r() - 0.5) * 0.3; }
  const pen = cyl(0.005, 0.005, 0.14, std('#1a2a5a', { metalness: 0.4, roughness: 0.3 }), 0.14, 0.012, 0.02, g, 8); pen.rotation.set(Math.PI / 2, 0, 0.4); return g; }
function mug(p, x, y, z, col = '#ffffff') { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); const m = std(col, { roughness: 0.3 });
  cyl(0.075, 0.075, 0.008, m, 0, 0.004, 0, g, 18); cyl(0.042, 0.036, 0.075, m, 0, 0.045, 0, g, 16); cyl(0.036, 0.036, 0.004, std('#5a3418', { roughness: 0.2 }), 0, 0.078, 0, g, 14);
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), m), 0.048, 0.048, 0, g); return g; }
// potted plants: angular leaves (flat-shaded icosahedra / blades), glossy pots
function fiddlePlant(p, x, z, s = 1, seed = 3, pot = '#f4f2ee') { const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  cyl(0.24, 0.19, 0.5, std(pot, { roughness: 0.25 }), 0, 0.25, 0, g, 20); cyl(0.22, 0.22, 0.02, std('#3a2a1e', { roughness: 1 }), 0, 0.49, 0, g, 16);
  const stem = std('#5a4a2a'), lf = [std('#3a9a3a', { roughness: 0.5, flatShading: true }), std('#2f8a34', { roughness: 0.5, flatShading: true }), std('#4fb048', { roughness: 0.5, flatShading: true })];
  cyl(0.02, 0.03, 1.3, stem, 0, 1.1, 0, g, 6);
  for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, y = 0.75 + r() * 1.05, rr = 0.12 + r() * 0.32 * (1.2 - (y - 0.7) / 1.6);
    const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), lf[i % 3]), Math.cos(a) * rr, y, Math.sin(a) * rr, g); m.scale.set(0.9, 1.25, 0.28); m.rotation.set(r() - 0.5, -a + Math.PI / 2, (r() - 0.5) * 1.2); }
  return g; }
function snakePlant(p, x, z, s = 1, seed = 5, pot = '#1e2a3a') { const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  box(0.36, 0.42, 0.36, std(pot, { roughness: 0.3 }), 0, 0.21, 0, g, 0.04); box(0.32, 0.02, 0.32, std('#3a2a1e'), 0, 0.42, 0, g, 0.005);
  const bl = [std('#2f7a3a', { flatShading: true, roughness: 0.5 }), std('#3f9a44', { flatShading: true, roughness: 0.5 }), std('#8ab83a', { flatShading: true, roughness: 0.5 })];
  for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, rr = r() * 0.1, h = 0.55 + r() * 0.6; const b = add(new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 4), bl[i % 3]), Math.cos(a) * rr, 0.42 + h / 2, Math.sin(a) * rr, g); b.scale.z = 0.3; b.rotation.set((r() - 0.5) * 0.35, a, (r() - 0.5) * 0.35); }
  return g; }

// ---------------- children's learning toys (generic, no brands) ----------------
const TOYC = ['#ff4a3a', '#ffb81e', '#2ab84a', '#1e8aff', '#a84aff', '#ff6ab4', '#16c8c8'];
function kidTablet(p, x, y, z, ry, col, seed) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  box(0.3, 0.22, 0.045, std(col, { roughness: 0.4 }), 0, 0.11, 0, g, 0.03); const s = add(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: uiTex('kids', seed), emissiveIntensity: 0.9 })), -0.02, 0.115, 0.0235, g); s.castShadow = false;
  sph(0.022, std('#ffe14a', { roughness: 0.3 }), 0.115, 0.14, 0.02, g, 12, 8); sph(0.016, std('#ffffff', { roughness: 0.3 }), 0.115, 0.08, 0.02, g, 10, 8);
  box(0.06, 0.08, 0.05, std(shade(col, 0.75), { roughness: 0.5 }), 0, 0.04, -0.05, g, 0.01); return g; }
function toyLaptop(p, x, y, z, ry, col) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.4 });
  box(0.3, 0.035, 0.22, m, 0, 0.018, 0, g, 0.015); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) box(0.03, 0.01, 0.03, std(TOYC[(i + j) % 7], { roughness: 0.4 }), -0.1 + i * 0.04, 0.04, -0.06 + j * 0.04, g, 0.004);
  const lid = new THREE.Group(); lid.position.set(0, 0.03, -0.11); lid.rotation.x = -0.35; g.add(lid); box(0.3, 0.2, 0.025, m, 0, 0.1, 0, lid, 0.012);
  add(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: uiTex('kids', 9), emissiveIntensity: 0.85 })), 0, 0.1, 0.0135, lid).castShadow = false; return g; }
const letterTexC = {}; function letterTex(ch, col) { const k = ch + col; if (!letterTexC[k]) letterTexC[k] = canvasTex(128, 128, (x, W) => { x.fillStyle = col; x.fillRect(0, 0, W, W); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 8; x.strokeRect(8, 8, W - 16, W - 16); x.fillStyle = '#ffffff'; x.font = '800 84px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, W / 2, W / 2 + 4); }); return letterTexC[k]; }
function abcBlocks(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  [['A', 0, 0, 0], ['B', 0.085, 0, 0.01], ['C', 0.04, 0.08, 0.005]].forEach(([c, dx, dy, dz], i) => { const b = add(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.075), std('#fff', { map: letterTex(c, TOYC[i * 2 % 7]), roughness: 0.5 })), dx, dy + 0.0375, dz, g); b.rotation.y = (i - 1) * 0.25; }); return g; }
function xylophone(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); for (const s of [-1, 1]) box(0.34, 0.03, 0.025, std('#e8d2a8'), 0, 0.015, s * 0.07, g, 0.008);
  for (let i = 0; i < 7; i++) box(0.035, 0.018, 0.22 - i * 0.018, std(TOYC[i], { roughness: 0.3, metalness: 0.2 }), -0.14 + i * 0.047, 0.04, 0, g, 0.006); return g; }
function stackRings(p, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); cyl(0.07, 0.075, 0.02, std('#ffb81e'), 0, 0.01, 0, g, 18); cyl(0.012, 0.012, 0.2, std('#ffb81e'), 0, 0.1, 0, g, 8);
  for (let i = 0; i < 5; i++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.06 - i * 0.008, 0.016, 8, 18), std(TOYC[i], { roughness: 0.35 })), 0, 0.035 + i * 0.03, 0, g); t.rotation.x = Math.PI / 2; } sph(0.025, std('#ff4a3a'), 0, 0.2, 0, g); return g; }
function toyPhone(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); box(0.2, 0.09, 0.14, std('#ff4a3a', { roughness: 0.35 }), 0, 0.045, 0, g, 0.03);
  const h = box(0.22, 0.04, 0.05, std('#ffb81e', { roughness: 0.35 }), 0, 0.11, -0.02, g, 0.02); for (let i = 0; i < 9; i++) sph(0.011, std(TOYC[i % 7]), -0.04 + (i % 3) * 0.04, 0.09, 0.0 + Math.floor(i / 3) * 0.035 - 0.02, g, 8, 6); return g; }
function toyCar(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); box(0.24, 0.07, 0.12, std('#ffb81e', { roughness: 0.35 }), 0, 0.06, 0, g, 0.03); box(0.12, 0.06, 0.1, std('#1e8aff', { roughness: 0.35 }), -0.02, 0.115, 0, g, 0.025);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.035, 0.035, 0.03, std('#2a2a30'), sx * 0.08, 0.035, sz * 0.065, g, 14); w.rotation.x = Math.PI / 2; } sph(0.02, std('#ff4a3a'), 0.06, 0.1, 0, g); return g; }
function abacus(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const fr = std('#2ab84a', { roughness: 0.4 });
  for (const s of [-1, 1]) box(0.025, 0.22, 0.06, fr, s * 0.13, 0.11, 0, g, 0.008); box(0.28, 0.025, 0.07, fr, 0, 0.012, 0, g, 0.008); box(0.28, 0.02, 0.03, fr, 0, 0.22, 0, g, 0.006);
  for (let j = 0; j < 4; j++) { const rod = cyl(0.004, 0.004, 0.26, std('#c8ccd2', { metalness: 0.8 }), 0, 0.06 + j * 0.045, 0, g, 6); rod.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) sph(0.017, std(TOYC[(j + 3) % 7], { roughness: 0.3 }), -0.09 + i * 0.036 + (j % 2) * 0.03, 0.06 + j * 0.045, 0, g, 10, 8); } return g; }
function sorterCube(p, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const t = canvasTex(128, 128, (c, W) => { c.fillStyle = '#1e8aff'; c.fillRect(0, 0, W, W); c.fillStyle = '#0c3a8a'; c.beginPath(); c.arc(40, 40, 18, 0, 7); c.fill(); c.fillRect(70, 22, 36, 36); c.beginPath(); c.moveTo(24, 106); c.lineTo(44, 70); c.lineTo(64, 106); c.fill(); c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 8 : 18; c.lineTo(90 + Math.cos(a) * rr, 88 + Math.sin(a) * rr); } c.fill(); });
  add(new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.17, 0.17, 2, 0.015), std('#fff', { map: t, roughness: 0.4 })), 0, 0.085, 0, g); sph(0.03, std('#ff4a3a'), 0.12, 0.03, 0.05, g); box(0.05, 0.05, 0.05, std('#ffb81e'), 0.13, 0.025, -0.05, g, 0.01); return g; }
function toyWatch(p, x, y, z, ry, col) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const strap = add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 20), std(col, { roughness: 0.5 })), 0, 0.06, 0, g);
  box(0.06, 0.07, 0.025, std('#2a2a30', { roughness: 0.4 }), 0, 0.11, 0.0, g, 0.012); add(new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.05), new THREE.MeshStandardMaterial({ color: '#000', emissive: '#fff', emissiveMap: uiTex('kids', 4), emissiveIntensity: 0.9 })), 0, 0.11, 0.013, g); return g; }

// ---------------- Hong Kong from 40 floors up: island towers, the harbour with ferries, Kowloon, the hills ----------------
function towerMats() { return [
  curtainTex({ glass: '#4aa2e8', glassD: '#1a4a9a', frame: '#e8eef4', seed: 21 }), curtainTex({ glass: '#3ac2c2', glassD: '#16607a', frame: '#d8e4ea', seed: 22 }),
  curtainTex({ glass: '#5a7ab8', glassD: '#22305a', frame: '#f2ead8', band: '#efe2c4', seed: 23, cols: 5 }), curtainTex({ glass: '#e8b060', glassD: '#8a5a2a', frame: '#f4ecdc', seed: 24 }),
  curtainTex({ glass: '#6ab4e0', glassD: '#2a5a8a', frame: '#f8f8f4', band: '#ffffff', seed: 25, cols: 4, rows: 10 }), curtainTex({ glass: '#2a6ac8', glassD: '#102a6a', frame: '#9ab0c8', seed: 26, cols: 8 }),
  curtainTex({ glass: '#7ad0b8', glassD: '#2a7a6a', frame: '#f0f4f0', band: '#e8f0ec', seed: 27, cols: 5 }), curtainTex({ glass: '#f08a6a', glassD: '#8a3a3a', frame: '#f4ece4', band: '#f6e6da', seed: 28 }) ]; }
function hongKong(p) { const g = new THREE.Group(); p.add(g); g.userData.boats = [];
  const WL = -160;   // harbour water level relative to the boardroom floor (we are ~40 floors up)
  // ---- far hills (painted, angular faceted ridges) and the Kowloon skyline across the water
  const hills = canvasTex(4096, 640, (x, W, H) => { const r = rng(31);
    const ridge = (base, amp, n, lit, dark, y0) => { const pts = [[0, H]]; let px = -40; while (px < W + 60) { pts.push([px, y0 - amp * (0.35 + r() * 0.65)]); px += W / n * (0.6 + r() * 0.8); pts.push([px, y0 - amp * r() * 0.3]); px += W / n * (0.3 + r() * 0.4); } pts.push([W + 60, H]);
      x.fillStyle = dark; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill();
      for (let i = 1; i < pts.length - 2; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; if (by < ay) continue; x.fillStyle = lit; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(ax + (bx - ax) * 0.25, H); x.lineTo(ax - (ax - pts[i - 1][0]) * 0.3, H); x.closePath(); x.fill(); } };
    ridge(0, 420, 7, '#a8cfe0', '#8fbcd4', 330); ridge(0, 300, 9, '#6cc282', '#4fa46a', 440); ridge(0, 190, 12, '#58b860', '#3e9650', 560);
    const fog = x.createLinearGradient(0, 300, 0, H); fog.addColorStop(0, 'rgba(220,236,246,0)'); fog.addColorStop(1, 'rgba(220,236,246,.55)'); x.fillStyle = fog; x.fillRect(0, 0, W, H); });
  const hm = add(new THREE.Mesh(new THREE.PlaneGeometry(7000, 1100), basic({ map: hills, transparent: true })), 0, WL + 550 - 40, -2100, g); hm.castShadow = hm.receiveShadow = false;
  const kow = canvasTex(4096, 1024, (x, W, H) => { const r = rng(32); const base = H - 26;
    const cols = ['#f2e6cc', '#7ab8e8', '#4aa6c8', '#f0b48a', '#8ad0b4', '#ffffff', '#a8b4e0', '#f4d47a', '#5a9ad8', '#f08a7a', '#e8e0f0'];
    const bld = (bx, bw, bh, c, haze) => { const top = base - bh, sideW = bw * 0.22; x.fillStyle = shade(c, 0.78 - haze * 0.1); x.fillRect(bx + bw - sideW, top, sideW, bh); x.fillStyle = c; x.fillRect(bx, top, bw - sideW, bh);
      x.fillStyle = `rgba(40,80,130,${0.28 - haze * 0.12})`; const fl = Math.max(5, bh / 22 | 0); for (let k = 1; k < fl; k++) x.fillRect(bx + 2, top + k * bh / fl, bw - sideW - 4, Math.max(2, bh / fl * 0.35));
      if (r() < 0.5) for (let k = 1; k < 4; k++) { x.fillStyle = `rgba(40,80,130,${0.14 - haze * 0.06})`; x.fillRect(bx + k * (bw - sideW) / 4, top, 2, bh); }
      const tk = r(); x.fillStyle = shade(c, 0.85); if (tk < 0.25) { x.beginPath(); x.moveTo(bx, top); x.lineTo(bx + bw, top); x.lineTo(bx + bw, top - bw * 0.5); x.closePath(); x.fill(); }
      else if (tk < 0.45) { x.fillRect(bx + bw * 0.2, top - bh * 0.06, bw * 0.6, bh * 0.06); x.fillRect(bx + bw * 0.45, top - bh * 0.06 - 24, 3, 24); }
      else if (tk < 0.55) { x.beginPath(); x.moveTo(bx, top); x.lineTo(bx + bw / 2, top - bw * 0.6); x.lineTo(bx + bw, top); x.fill(); } };
    for (let pass = 0; pass < 3; pass++) { let bx = -20; const haze = 2 - pass; while (bx < W) { const bw = 24 + r() * 70, u = bx / W; const cl = Math.exp(-((u - 0.62) ** 2) / 0.02) * 1.0 + Math.exp(-((u - 0.3) ** 2) / 0.01) * 0.5;
        const bh = (30 + r() * 60 + cl * 130) * (pass === 0 ? 1.3 : pass === 1 ? 1.0 : 0.6); const c = cols[Math.floor(r() * cols.length)];
        bld(bx, bw, bh, haze ? hexMix(c, '#dce8f2', 0.22 * haze) : c, haze); bx += bw * (0.75 + r() * 0.5); } }
    bld(W * 0.7, 56, 330, '#9cc8ec', 0); x.fillStyle = '#5a9ad8'; x.fillRect(W * 0.7 + 42, H - 26 - 330, 14, 330);   // one very tall tower on the Kowloon waterfront
    x.fillStyle = '#e8e4da'; x.fillRect(0, base, W, 10); x.fillStyle = '#7a7a78'; x.fillRect(0, base + 10, W, 16);
    const fog = x.createLinearGradient(0, 0, 0, H); fog.addColorStop(0, 'rgba(225,238,248,.12)'); fog.addColorStop(1, 'rgba(225,238,248,.04)'); x.fillStyle = fog; x.fillRect(0, 0, W, H); });
  const km = add(new THREE.Mesh(new THREE.PlaneGeometry(4200, 1050), basic({ map: kow, transparent: true })), 0, WL + 525 - 3, -1060, g); km.castShadow = km.receiveShadow = false;
  // ---- the harbour: painted ripples, lit by the sky
  const harbour = canvasTex(1024, 1024, (x, W, H) => { const r = rng(33); x.fillStyle = '#1f8cc4'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 90, ['rgb(20,100,160)', 'rgb(60,170,220)'], 0.1, 0.2, 40, 160);
    for (let i = 0; i < 700; i++) { const px = r() * W, py = r() * H, l = 20 + r() * 50; x.strokeStyle = r() < 0.6 ? `rgba(160,225,255,${0.25 + r() * 0.35})` : 'rgba(10,70,120,.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 4, px + l, py); x.stroke(); } });
  harbour.wrapS = harbour.wrapT = THREE.RepeatWrapping; harbour.repeat.set(14, 4);
  const water = add(new THREE.Mesh(new THREE.PlaneGeometry(5000, 1400), new THREE.MeshBasicMaterial({ map: harbour })), 0, WL, -1000 + 700 - 40, g); water.rotation.x = -Math.PI / 2; water.castShadow = water.receiveShadow = false;
  // island ground (mostly hidden under the towers) and the harbour wall
  const gr = add(new THREE.Mesh(new THREE.PlaneGeometry(3000, 380), std('#6a8278', { roughness: 1 })), 0, WL + 0.5, -190, g); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  box(3000, 6, 8, std('#d8d4ca', { roughness: 0.9 }), 0, WL + 1, -382, g, 0).castShadow = false;
  // ---- ferries (green and white), a red-sailed junk, a tug and a ship, all oversized a little to read at this distance
  const ferry = (fx, fz, ry) => { const f = new THREE.Group(); f.position.set(fx, WL, fz); f.rotation.y = ry; g.add(f); const gm = std('#1e8a4a', { roughness: 0.5 }), wm = std('#f6f6f0', { roughness: 0.5 });
    box(46, 5, 14, gm, 0, 2.5, 0, f, 2); box(42, 4.5, 12, wm, 0, 7.2, 0, f, 1.2); box(40, 3.2, 11, std('#f2f2ea'), 0, 11, 0, f, 1); box(44, 1.2, 13.5, gm, 0, 13.2, 0, f, 0.6);
    for (let i = -4; i <= 4; i++) box(3.2, 2, 0.4, std('#2a4a6a', { roughness: 0.2, metalness: 0.4 }), i * 4.5, 7.6, 6.1, f, 0.2);
    cyl(1.2, 1.4, 4, std('#f6f6f0'), 0, 15.5, 0, f, 12); const wake = add(new THREE.Mesh(new THREE.PlaneGeometry(90, 16), new THREE.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.55, depthWrite: false })), -60, 0.3, 0, f); wake.rotation.x = -Math.PI / 2; wake.userData.noInk = true; ink(f, 0.1); g.userData.boats.push(f); return f; };
  ferry(-120, -600, 0.15); ferry(210, -760, Math.PI + 0.2); ferry(-30, -880, Math.PI - 0.1);
  const junk = new THREE.Group(); junk.position.set(80, WL, -520); junk.rotation.y = 0.5; g.add(junk);
  box(36, 5, 10, std('#6a3a1e', { roughness: 0.6 }), 0, 2.5, 0, junk, 2); box(8, 4, 10, std('#7a4422'), -15, 6, 0, junk, 1);
  const sail = std('#d8282a', { roughness: 0.7, side: THREE.DoubleSide }); for (const [sx, sh] of [[-8, 30], [6, 36], [16, 20]]) { const sg = new THREE.Shape(); sg.moveTo(-8, 0); sg.lineTo(8, 0); sg.quadraticCurveTo(12, sh * 0.6, 6, sh); sg.lineTo(-6, sh * 0.92); sg.closePath();
    const s = add(new THREE.Mesh(new THREE.ShapeGeometry(sg), sail), sx, 5, 0, junk); s.rotation.y = Math.PI / 2 - 0.2; for (let k = 1; k < 5; k++) box(0.6, 0.6, 15, std('#4a2a14'), sx, 5 + k * sh / 5, 0, junk, 0); cyl(0.5, 0.6, sh + 4, std('#4a2a14'), sx, 5 + sh / 2, 0, junk, 6); }
  ink(junk, 0.1); g.userData.boats.push(junk);
  const ship = new THREE.Group(); ship.position.set(-380, WL, -940); ship.rotation.y = -0.05; g.add(ship); box(160, 12, 26, std('#2a3a6a'), 0, 6, 0, ship, 3); box(158, 2, 25, std('#c83a2a'), 0, 0.8, 0, ship, 0.5);
  const cc = ['#e85a2a', '#2a8ad8', '#3ab84a', '#f2c83a', '#e8e4dc', '#c83a5a']; for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) box(12, 6, 24, std(cc[(i * 3 + j) % 6], { roughness: 0.7 }), -55 + i * 12.5, 15 + j * 6, 0, ship, 0.5);
  box(14, 16, 22, std('#f2f2ee'), 68, 20, 0, ship, 1); ink(ship, 0.1);
  const tug = new THREE.Group(); tug.position.set(-200, WL, -470); tug.rotation.y = -0.6; g.add(tug); box(20, 4, 8, std('#d8382a'), 0, 2, 0, tug, 1.5); box(8, 5, 6, std('#f6f6f0'), 2, 6, 0, tug, 0.6); cyl(0.8, 0.8, 4, std('#1a1a1e'), -1, 9, 0, tug, 10); ink(tug, 0.08);
  // ---- island towers (3D), angular crowns, rooftop plant, helipads; tall ones frame the sides, low ones keep the harbour open
  const M = towerMats(); const r = rng(41); const roofM = std('#c8ccd0', { roughness: 0.85 }), plant = std('#9aa2aa', { metalness: 0.3, roughness: 0.6 }), redL = new THREE.MeshBasicMaterial({ color: '#ff3a2a' });
  const tower = (tx, tz, w, d, topY, mi, kind) => { const T = new THREE.Group(); T.position.set(tx, 0, tz); g.add(T); const h = topY - WL + 6, tile = 18 + (mi % 3) * 4;
    let body; if (kind === 'oct') { body = add(new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, h, 8), texM(rep(M[mi], Math.round(w * 2.6 / tile), h / tile), { roughness: 0.25, metalness: 0.2 })), 0, WL - 6 + h / 2, 0, T); }
    else body = tbox(w, h, d, M[mi], tile, 0, WL - 6 + h / 2, 0, T, { roughness: 0.25, metalness: 0.2 });
    body.castShadow = false; const top = WL - 6 + h;
    if (kind === 'wedge') { const wt = add(new THREE.Mesh(triGeo([...quad([-w / 2, 0, d / 2], [w / 2, 0, d / 2], [w / 2, w * 0.45, -d / 2], [-w / 2, w * 0.45, -d / 2]), [[w / 2, 0, d / 2], [w / 2, 0, -d / 2], [w / 2, w * 0.45, -d / 2]], [[-w / 2, 0, -d / 2], [-w / 2, 0, d / 2], [-w / 2, w * 0.45, -d / 2]], ...quad([w / 2, 0, -d / 2], [-w / 2, 0, -d / 2], [-w / 2, w * 0.45, -d / 2], [w / 2, w * 0.45, -d / 2])], 4), std('#dfe8f0', { roughness: 0.3, metalness: 0.4 })), 0, top, 0, T); }
    else if (kind === 'step') { tbox(w * 0.7, 10, d * 0.7, M[mi], tile, 0, top + 5, 0, T, { roughness: 0.25 }); tbox(w * 0.4, 8, d * 0.4, M[mi], tile, 0, top + 14, 0, T, { roughness: 0.25 }); cyl(0.4, 0.6, 18, plant, 0, top + 27, 0, T, 6); sph(0.9, redL, 0, top + 36.5, 0, T, 8, 6); }
    else if (kind === 'oct') { cyl(w / 2 + 0.8, w / 2 + 0.8, 1.6, std('#f0f0ec'), 0, top + 0.8, 0, T, 8); cyl(w / 3, w / 2.2, 6, std('#e8eef4', { metalness: 0.4, roughness: 0.3 }), 0, top + 4.6, 0, T, 8); }
    else { box(w + 0.6, 1.6, d + 0.6, std('#f2f2ee', { roughness: 0.6 }), 0, top + 0.8, 0, T, 0.2); box(w - 1, 0.3, d - 1, roofM, 0, top + 1.7, 0, T, 0);
      if (r() < 0.45) { const hp = cyl(Math.min(w, d) * 0.36, Math.min(w, d) * 0.36, 0.5, std('#3a4a52', { roughness: 0.9 }), 0, top + 2.0, 0, T, 24); const H = canvasTex(256, 256, (c, S) => { c.fillStyle = '#3a4a52'; c.fillRect(0, 0, S, S); c.strokeStyle = '#ffd23a'; c.lineWidth = 12; c.beginPath(); c.arc(S / 2, S / 2, S / 2 - 14, 0, 7); c.stroke(); c.fillStyle = '#ffffff'; c.font = '800 150px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', S / 2, S / 2 + 8); });
          const hpT = add(new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, d) * 0.36, 24), std('#fff', { map: H, roughness: 0.9 })), 0, top + 2.27, 0, T); hpT.rotation.x = -Math.PI / 2; }
      else { for (let k = 0; k < 4; k++) box(2 + r() * 4, 2 + r() * 3, 2 + r() * 4, plant, (r() - 0.5) * (w - 6), top + 3, (r() - 0.5) * (d - 6), T, 0.2); cyl(2, 2, 4, std('#e8e2d4'), (r() - 0.5) * (w - 6), top + 4, (r() - 0.5) * (d - 6), T, 12); } }
    ink(T, 0.15); return T; };
  // flanking tall towers (rise above the horizon at the frame edges)
  tower(-62, -95, 26, 24, 46, 0, 'step'); tower(66, -110, 30, 28, 34, 5, 'wedge'); tower(-128, -150, 24, 24, 62, 4, 'oct'); tower(140, -170, 28, 26, 70, 2, 'step'); tower(-85, -270, 22, 22, 14, 3, 'wedge');
  // the low/mid city: rooftops below, harbour visible over them
  const kinds = ['box', 'box', 'wedge', 'oct', 'box'];
  for (let i = 0; i < 46; i++) { const tz = -55 - r() * 300, tx = (r() - 0.5) * (220 + (-tz) * 1.4); if (Math.abs(tx + 62) < 22 && Math.abs(tz + 95) < 22) continue; if (Math.abs(tx - 66) < 24 && Math.abs(tz + 110) < 24) continue;
    const reach = 1.5 - (-tz) * Math.tan(13 * Math.PI / 180);   // keep tops under the sightline to the far harbour
    const topY = Math.min(reach - 6 - r() * 30, -20 - r() * 20) - (Math.abs(tx) < 50 ? 10 : 0); tower(tx, tz, 14 + r() * 16, 14 + r() * 14, topY, Math.floor(r() * M.length), kinds[i % kinds.length]); }
  // clouds
  [[-700, 320, -1900, 1.0, 1], [300, 260, -1800, 0.8, 2], [1100, 380, -1700, 1.1, 3], [-200, 450, -1600, 0.7, 4]].forEach(([cx, cy, cz, s, sd]) => { const c = K.cloud(THREE, { seed: sd, n: 10, size: 55 * s }); c.position.set(cx, cy, cz); c.scale.set(2.2, 1, 1); g.add(c); });
  noInk(hm); noInk(km); return g; }

// ---------------- the corporate slide on the wall screen (the page can redraw it) ----------------
export function drawSlide(x, W = 1280, H = 720) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f3a8a'); g.addColorStop(1, '#1d6fd0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(1100 - i * 40, 120 + i * 30, 260 - i * 30, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'left'; x.fillText('AL NOOR', 70, 100); x.fillStyle = '#ffd23a'; x.fillRect(70, 122, 120, 8);
  x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.fillText('Connected Learning', 70, 230); x.font = '700 38px Poppins'; x.fillStyle = '#bfe0ff'; x.fillText('Toys and tablets online, 2015', 70, 290);
  const bars = [90, 130, 170, 220, 280]; bars.forEach((b, i) => { x.fillStyle = i === 4 ? '#ffd23a' : '#7ac8ff'; x.fillRect(70 + i * 110, 650 - b, 80, b); x.fillStyle = '#ffffff'; x.font = '700 26px Poppins'; x.textAlign = 'center'; x.fillText(String(2011 + i), 110 + i * 110, 690); });
  x.textAlign = 'left'; x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.roundRect(700, 360, 500, 290, 24); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 92px Poppins'; x.fillText('6.4M', 740, 480); x.font = '700 34px Poppins'; x.fillStyle = '#bfe0ff'; x.fillText('kids’ profiles', 740, 530); x.fillText('in the cloud', 740, 575);
}

// ---------------- 1. VTECH HQ BOARDROOM, Hong Kong (day) ----------------
export function buildHQ(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const Ht = 2.8; g.userData.name = 'hq';
  const T = { oak: K.planks(THREE, { base: '#c08048', n: 8, seed: 91, nails: false }), flute: flutedTex(), plaster: plasterTex({ base: '#f2eee6', seed: 92 }), carpet: carpetTex(), walnut: K.planks(THREE, { base: '#6a3a1e', n: 3, seed: 93, nails: false, butt: false, gap: 0.0 }) };
  const alu = std('#3a3e46', { metalness: 0.6, roughness: 0.35 }), white = std('#f6f4ef', { roughness: 0.5 }), chrome = std('#d4d8de', { metalness: 0.85, roughness: 0.22 });
  // ---- floors and ceilings: oak boardroom (x -4..4), carpet-tiled open office (x 4..13)
  tbox(8, 0.2, 10.5, T.oak, 2.4, 0, -0.1, 0.75, g, { roughness: 0.4, envMapIntensity: 1.0 });
  tbox(9, 0.2, 11, T.carpet, 1.0, 8.5, -0.1, 1.5, g, { roughness: 0.95 });
  tbox(17, 0.12, 11, plasterTex({ base: '#d8dce2', seed: 94 }), 3, 4.5, Ht + 0.06, 1.5, g, { roughness: 0.95 });
  for (let x = -3.4; x <= 3.4; x += 1.7) box(0.05, 0.08, 7.6, std('#c4c8d0', { roughness: 0.8 }), x, Ht - 0.04, -0.2, g, 0);   // ceiling grid battens
  // rug under the table: deep blue with teal and gold geometric border
  const rugT = canvasTex(1024, 680, (x, W, H) => { x.fillStyle = '#1c2e72'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1fb4a8'; x.lineWidth = 26; x.strokeRect(30, 30, W - 60, H - 60); x.strokeStyle = '#f2b830'; x.lineWidth = 8; x.strokeRect(70, 70, W - 140, H - 140);
    x.fillStyle = 'rgba(255,255,255,.06)'; for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) { const cx = 130 + i * 85, cy = 130 + j * 85; x.beginPath(); x.moveTo(cx, cy - 26); x.lineTo(cx + 26, cy); x.lineTo(cx, cy + 26); x.lineTo(cx - 26, cy); x.fill(); }
    const r = rng(5); for (let i = 0; i < 20000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(r() * W, r() * H, 2, 2); } });
  box(5.8, 0.014, 3.8, std('#ffffff', { map: rugT, roughness: 0.95 }), 0, 0.007, -1.2, g, 0.004).castShadow = false;
  // ---- back wall z = -4: floor-to-ceiling glass, slim mullions, outside slab edge and sun fins
  const glassM = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.1, envMapIntensity: 1.4, depthWrite: false });
  const gw = add(new THREE.Mesh(new THREE.PlaneGeometry(17, Ht), glassM), 4.5, Ht / 2, -4.0, g); gw.castShadow = false;
  box(17, 0.1, 0.16, alu, 4.5, 0.05, -4.0, g, 0.01); box(17, 0.14, 0.18, alu, 4.5, Ht - 0.07, -4.0, g, 0.01);
  for (let i = 0; i <= 12; i++) box(0.07, Ht, 0.16, alu, -4 + i * 17 / 12, Ht / 2, -4.0, g, 0.01);
  box(17.4, 0.6, 1.2, std('#e8e6e0', { roughness: 0.8 }), 4.5, -0.3, -4.7, g, 0.02);
  for (let i = 0; i <= 24; i++) { const f = box(0.06, 0.06, 0.7, std('#f4f4f0', { roughness: 0.5 }), -4 + i * 17 / 24, Ht + 0.3, -4.45, g, 0.01); f.castShadow = true; }
  // reflection streaks on the glass (stylised)
  for (const [sx, w] of [[-2.6, 0.5], [-2.0, 0.18], [1.4, 0.6], [2.2, 0.2], [6.5, 0.5]]) { const s = add(new THREE.Mesh(new THREE.PlaneGeometry(w, Ht * 1.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, depthWrite: false })), sx, Ht / 2, -3.98, g); s.rotation.z = -0.5; s.castShadow = false; s.scale.y = 0.95; }
  const HKG = hongKong(g); g.userData.hk = HKG;
  // clip the streaks to the glass height: cheap trick, short planes are enough
  // ---- left wall x = -4: walnut flutes, wall screen, credenza, VTECH sign wall, door
  tbox(0.2, Ht, 10.5, T.plaster, 2.5, -4.1, Ht / 2, 0.75, g, { roughness: 0.9 });
  tbox(0.05, Ht, 4.3, T.flute, 0.55, -3.975, Ht / 2, -1.85, g, { roughness: 0.45 });
  box(0.08, 0.12, 4.3, std('#2a1a10', { roughness: 0.5 }), -3.96, 0.06, -1.85, g, 0.01);
  // wall screen (the page draws on wall.ctx; tex.needsUpdate = true after)
  const scv = document.createElement('canvas'); scv.width = 1280; scv.height = 720; const sctx = scv.getContext('2d'); drawSlide(sctx);
  const stex = new THREE.CanvasTexture(scv); stex.colorSpace = THREE.SRGBColorSpace; stex.anisotropy = 8;
  box(0.06, 0.98, 1.7, std('#141518', { roughness: 0.3, metalness: 0.3 }), -3.92, 1.5, -1.0, g, 0.015);
  const screen = add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false })), -3.886, 1.5, -1.0, g); screen.rotation.y = Math.PI / 2; screen.castShadow = false; screen.userData.noInk = true;
  box(0.05, 0.05, 0.22, std('#1a1a1e'), -3.9, 2.0, -1.0, g, 0.01);   // camera bar
  g.userData.wall = { canvas: scv, ctx: sctx, tex: stex, mesh: screen };
  // credenza under the screen: walnut, quartz top, awards and product boxes
  const CR = new THREE.Group(); CR.position.set(-3.7, 0, -1.0); g.add(CR); const wal = texM(rep(T.walnut, 1, 1), { roughness: 0.45 });
  box(0.48, 0.62, 2.6, wal, 0, 0.37, 0, CR, 0.02); box(0.44, 0.06, 2.5, std('#1a1a1e'), 0.02, 0.03, 0, CR, 0.01); box(0.52, 0.04, 2.66, std('#f4f2ee', { roughness: 0.25 }), 0, 0.7, 0, CR, 0.01);
  for (const dz of [-0.65, 0, 0.65]) box(0.01, 0.56, 0.008, std('#2a1a10'), 0.245, 0.38, dz, CR, 0);
  const award = std('#bfe6ff', { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.6 }); for (const [dz, h] of [[-1.05, 0.24], [-0.85, 0.18]]) { box(0.08, 0.04, 0.08, std('#1a1a1e'), 0.02, 0.74, dz, CR, 0.01); const a = box(0.06, h, 0.1, award, 0.02, 0.76 + h / 2, dz, CR, 0.01); a.rotation.y = 0.3; }
  const boxT = (c, a) => canvasTex(256, 256, (x, S) => { x.fillStyle = c; x.fillRect(0, 0, S, S); x.fillStyle = a; x.beginPath(); x.arc(S * 0.7, S * 0.3, S * 0.22, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 44px Poppins'; x.fillText('LEARN', 18, S - 70); x.fillText('& PLAY', 18, S - 24); });
  [['#ff4a3a', '#ffd23a', 0.95, 0.22], ['#1e8aff', '#2ab84a', 1.12, 0.16]].forEach(([c, a, dz, h]) => { const b = add(new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 0.2), std('#fff', { map: boxT(c, a), roughness: 0.5 })), 0.02, 0.72 + h / 2, dz, CR); b.rotation.y = Math.PI / 2 + 0.15; });
  const bowl = cyl(0.14, 0.08, 0.08, std('#1fb4a8', { roughness: 0.2 }), 0.02, 0.76, -0.45, CR, 20); for (let i = 0; i < 4; i++) sph(0.04, std(['#ff8a2a', '#ffd23a', '#3ab84a', '#ff4a3a'][i]), 0.02 + Math.cos(i * 1.6) * 0.06, 0.82, -0.45 + Math.sin(i * 1.6) * 0.06, CR, 10, 8);
  // VTECH sign wall: bright blue panel, white backlit letters, glow line
  const SW = new THREE.Group(); SW.position.set(-3.93, 0, 1.05); g.add(SW);
  box(0.06, Ht, 1.7, std('#1d5fd8', { roughness: 0.35 }), 0, Ht / 2, 0, SW, 0.01);
  const vT = canvasTex(1024, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.font = '800 150px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AL NOOR', W / 2, H / 2 + 12); });
  const halo = canvasTex(512, 256, (x, W, H) => { const gr = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(180,220,255,.55)'); gr.addColorStop(1, 'rgba(180,220,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, H); });
  const hm = add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.7), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false })), 0.032, 1.75, 0, SW); hm.rotation.y = Math.PI / 2; hm.castShadow = false;
  const vm = add(new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.36), new THREE.MeshBasicMaterial({ map: vT, transparent: true, toneMapped: false })), 0.045, 1.75, 0, SW); vm.rotation.y = Math.PI / 2; vm.castShadow = false;
  box(0.02, 0.025, 1.3, glowMat('#bfe6ff', 2.0), 0.04, 1.42, 0, SW, 0.005).castShadow = false;
  g.userData.sign = { group: SW, pos: [-3.88, 1.75, 1.05] };
  fiddlePlant(g, -3.45, 2.15, 0.9, 7, '#f4f2ee');
  // door to reception (left wall, z 2.6)
  const DR = new THREE.Group(); DR.position.set(-3.98, 0, 2.95); g.add(DR); box(0.08, 2.3, 1.12, std('#2a2a30', { roughness: 0.4 }), 0, 1.15, 0, DR, 0.01); box(0.06, 2.2, 1.0, wal, 0.02, 1.1, 0, DR, 0.01); box(0.05, 0.6, 0.03, chrome, 0.08, 1.05, 0.38, DR, 0.01);
  // ---- right side: built-in display cabinet of learning toys (z -4..-1), then a glass partition to the open office
  tbox(0.2, Ht, 3.0, T.plaster, 2.5, 4.1, Ht / 2, -2.5, g, { roughness: 0.9 });
  const wal2 = texM(rep(T.walnut, 1, 1), { roughness: 0.45 }), shelfM = std('#e8d2b0', { roughness: 0.5 });
  const CB = new THREE.Group(); CB.position.set(3.74, 0, -2.45); g.add(CB);
  box(0.5, 0.14, 2.5, wal2, 0, 0.07, 0, CB, 0.01); box(0.5, 0.12, 2.5, wal2, 0, 2.38, 0, CB, 0.01); for (const s of [-1, 1]) box(0.5, 2.44, 0.06, wal2, 0, 1.22, s * 1.22, CB, 0.01);
  const backT = canvasTex(512, 512, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a6ad8'); gr.addColorStop(1, '#16409a'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.08)'; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(28 + i * 58, 28 + j * 58, 9, 0, 7); x.fill(); } });
  const back = add(new THREE.Mesh(new THREE.PlaneGeometry(2.38, 2.2), std('#ffffff', { map: backT, emissive: '#ffffff', emissiveMap: backT, emissiveIntensity: 0.35, roughness: 0.6 })), 0.23, 1.25, 0, CB); back.rotation.y = -Math.PI / 2; back.castShadow = false;
  const shelfY = [0.14, 0.66, 1.16, 1.66, 2.32];
  for (const y of shelfY.slice(1, 4)) { box(0.46, 0.03, 2.38, shelfM, 0, y, 0, CB, 0.006); box(0.02, 0.012, 2.3, glowMat('#fff6e0', 0.9), -0.2, y - 0.02, 0, CB, 0).castShadow = false; }
  pointLight(set, '#fff4e0', 0.5, 2.0, -0.35, 1.3, 0, CB, 'room');
  // toys facing the room (-x): rotate y -PI/2
  const F = -Math.PI / 2, sy = (k) => shelfY[k] + 0.015;
  kidTablet(CB, 0.02, sy(0), -0.75, F + 0.1, '#ff8a1e', 11); kidTablet(CB, 0.04, sy(0), 0.05, F - 0.08, '#2ab84a', 12); stackRings(CB, 0.0, sy(0), 0.65); toyCar(CB, -0.08, sy(0), -0.25, F + 0.5);
  toyLaptop(CB, 0.0, sy(1), -0.65, F + 0.15, '#ff6ab4'); abcBlocks(CB, -0.02, sy(1), 0.1, F + 0.2); toyPhone(CB, -0.02, sy(1), 0.7, F - 0.3);
  kidTablet(CB, 0.04, sy(2), -0.8, F + 0.12, '#1e8aff', 13); xylophone(CB, -0.02, sy(2), 0.05, F); toyWatch(CB, -0.02, sy(2), 0.72, F, '#a84aff'); toyWatch(CB, -0.02, sy(2), 0.52, F + 0.2, '#ff4a3a');
  sorterCube(CB, -0.02, sy(3), -0.7, F + 0.3); abacus(CB, 0.0, sy(3), 0.0, F); kidTablet(CB, 0.04, sy(3), 0.72, F - 0.12, '#a84aff', 14);
  const glassF = new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.03, transparent: true, opacity: 0.08, depthWrite: false }); const gf = add(new THREE.Mesh(new THREE.PlaneGeometry(2.38, 2.2), glassF), -0.25, 1.25, 0, CB); gf.rotation.y = -Math.PI / 2; gf.castShadow = false;
  g.userData.cabinet = { group: CB, centre: [3.74, 1.25, -2.45], front: 3.49 };
  // glass partition x = 4 (z -1..6.5): mullions, frosted manifestation band with dots
  const dotT = canvasTex(2048, 136, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(0, 48, W, 40); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(6 + i * 12.8, 26, 4, 0, 7); x.fill(); x.beginPath(); x.arc(6 + i * 12.8, 110, 4, 0, 7); x.fill(); } });
  const pw = add(new THREE.Mesh(new THREE.PlaneGeometry(7.5, Ht), glassM), 4.0, Ht / 2, 2.75, g); pw.rotation.y = -Math.PI / 2; pw.castShadow = false;
  const band = add(new THREE.Mesh(new THREE.PlaneGeometry(7.5, 0.5), new THREE.MeshBasicMaterial({ map: dotT, transparent: true, depthWrite: false })), 3.995, 1.25, 2.75, g); band.rotation.y = -Math.PI / 2; band.castShadow = false;
  box(0.1, 0.06, 7.5, alu, 4.0, 0.03, 2.75, g, 0.01); box(0.1, 0.08, 7.5, alu, 4.0, Ht - 0.04, 2.75, g, 0.01); for (let z = -1; z <= 6.5; z += 1.5) box(0.08, Ht, 0.05, alu, 4.0, Ht / 2, z, g, 0.01);
  snakePlant(g, 3.45, -0.55, 1.0, 9, '#1e2a3a');
  // ---- the boardroom table (centre 0, -1.2; 3.6 x 1.2; top 0.75)
  const TB = new THREE.Group(); TB.position.set(0, 0, -1.2); g.add(TB);
  add(new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.05, 1.2, 3, 0.022), texM(rep(T.walnut, 1.6, 0.6), { roughness: 0.32, envMapIntensity: 1.1 })), 0, 0.725, 0, TB);
  box(3.4, 0.008, 0.06, std('#e8c070', { metalness: 0.8, roughness: 0.25 }), 0, 0.752, 0, TB, 0.002);   // brass inlay
  for (const s of [-1, 1]) { box(0.14, 0.68, 0.86, std('#26282e', { roughness: 0.35, metalness: 0.3 }), s * 1.2, 0.36, 0, TB, 0.02); box(0.5, 0.04, 0.95, std('#26282e', { metalness: 0.3 }), s * 1.2, 0.02, 0, TB, 0.01); }
  box(2.2, 0.32, 0.04, std('#26282e', { roughness: 0.4 }), 0, 0.54, 0, TB, 0.01);
  box(0.36, 0.012, 0.14, std('#1a1a1e', { roughness: 0.4 }), 0, 0.756, 0, TB, 0.004);   // power module
  // conference phone
  const cp = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 3), std('#22242a', { roughness: 0.35 })), 0.55, 0.77, 0.05, TB); add(new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), glowMat('#3ac8ff', 1.4)), 0, 0.021, 0, cp).rotation.x = -Math.PI / 2;
  carafe(TB, -0.6, 0.75, 0.05); carafe(TB, 1.15, 0.75, -0.05);
  // the chairs: 3 a side, one at each head. userData.chairs: { x, z, ry (faces), seat }
  const chairs = []; const put = (x, z, ry) => { const c = execChair(g, x, z, ry); chairs.push({ x, z, ry, seat: 0.47, group: c }); };
  for (const x of [-1.2, 0, 1.2]) { put(x, -2.08, 0); put(x, -0.32, Math.PI); } put(-2.3, -1.2, Math.PI / 2); put(2.3, -1.2, -Math.PI / 2);
  g.userData.chairs = chairs; g.userData.table = { centre: [0, 0.75, -1.2], size: [3.6, 1.2], top: 0.75 };
  // place settings: laptops, papers, mugs
  laptop(TB, -1.2, 0.75, -0.3, 0, uiTex('chart', 3)); laptop(TB, 1.2, 0.75, -0.32, 0.1, uiTex('sheet', 4)); laptop(TB, 0.05, 0.75, 0.3, Math.PI, uiTex('chart', 5), '#2a2c32'); laptop(TB, -1.85, 0.75, 0.02, Math.PI / 2, uiTex('code', 6));
  papers(TB, 0.0, 0.75, -0.32, 0.1, 1); papers(TB, -1.2, 0.75, 0.32, Math.PI + 0.2, 2); papers(TB, 1.25, 0.75, 0.33, Math.PI - 0.1, 3); papers(TB, 1.85, 0.75, 0.05, -Math.PI / 2, 4);
  mug(TB, -0.85, 0.75, -0.38); mug(TB, 0.38, 0.75, 0.38, '#1d5fd8'); mug(TB, 1.55, 0.75, -0.36, '#ffd23a');
  // ---- pendant: long linear light over the table, downlights
  const PD = new THREE.Group(); PD.position.set(0, 2.12, -1.2); g.add(PD); box(2.9, 0.06, 0.14, std('#1a1a1e', { roughness: 0.4 }), 0, 0, 0, PD, 0.02); const strip = add(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.08), glowMat('#fff6e6', 2.2)), 0, -0.031, 0, PD); strip.rotation.x = Math.PI / 2; strip.castShadow = false;
  for (const s of [-1, 1]) cyl(0.004, 0.004, 0.68, std('#1a1a1e'), s * 1.2, 0.34, 0, PD, 4);
  pointLight(set, '#fff2e0', 0.7, 4, -0.9, 1.6, -1.2, g, 'room'); pointLight(set, '#fff2e0', 0.7, 4, 0.9, 1.6, -1.2, g, 'room');
  pointLight(set, '#e0f0ff', 0.9, 6, 0, 1.2, -3.3, g, 'room');   // daylight bounce off the window
  pointLight(set, '#fff4e6', 0.6, 5, 0, 1.4, 1.8, g, 'room');
  for (const [x, z] of [[-2.6, -3.0], [2.6, -3.0], [-2.6, 0.6], [2.6, 0.6], [-2.6, 2.6], [2.6, 2.6], [0, 1.6], [0, 3.2]]) { const d = add(new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), glowMat('#fffaf0', 1.6)), x, Ht - 0.003, z, g); d.rotation.x = Math.PI / 2; d.castShadow = false; }
  box(8, 0.25, 0.5, std('#f6f4ef', { roughness: 0.8 }), 0, Ht - 0.125, -3.7, g, 0.01);   // bulkhead over the glass (blind box)
  box(7.9, 0.02, 0.06, glowMat('#fff6e6', 1.4), 0, Ht - 0.26, -3.48, g, 0).castShadow = false;
  // ---- the open office beyond the partition (x 4..13): bench desks with monitors, chairs, plants, a mural
  const OF = new THREE.Group(); g.add(OF);
  tbox(0.2, Ht, 11, T.plaster, 2.5, 13.1, Ht / 2, 1.5, OF, { roughness: 0.9 });
  const mural = canvasTex(2048, 640, (x, W, H) => { x.fillStyle = '#1d5fd8'; x.fillRect(0, 0, W, H); const cs = ['#ffd23a', '#ff4a3a', '#2ab84a', '#1fb4a8', '#ff8a1e', '#ffffff']; const r = rng(61);
    for (let i = 0; i < 26; i++) { x.fillStyle = cs[i % cs.length]; const cx = r() * W, cy = r() * H, s = 30 + r() * 110; const k = i % 3; x.beginPath(); if (k === 0) x.arc(cx, cy, s, 0, 7); else if (k === 1) { x.moveTo(cx, cy - s); x.lineTo(cx + s, cy + s); x.lineTo(cx - s, cy + s); } else x.rect(cx - s, cy - s, s * 1.6, s * 1.6); x.fill(); }
    x.fillStyle = '#ffffff'; x.font = '800 150px Poppins'; x.textAlign = 'center'; x.fillText('LEARN THROUGH PLAY', W / 2, H / 2 + 50); });
  const mu = add(new THREE.Mesh(new THREE.PlaneGeometry(9, 2.6), std('#fff', { map: mural, roughness: 0.6 })), 12.99, 1.4, 1.5, OF); mu.rotation.y = -Math.PI / 2;
  const deskM = std('#f4f2ee', { roughness: 0.4 }), legM = std('#2a2c32', { roughness: 0.4, metalness: 0.3 }); const kinds = ['code', 'sheet', 'chart', 'kids'];
  [-1.9, 1.5, 4.7].forEach((dz, k) => { const DK = new THREE.Group(); DK.position.set(8.8, 0, dz); OF.add(DK); box(6.0, 0.04, 1.5, deskM, 0, 0.74, 0, DK, 0.01); for (const sx of [-1, 0, 1]) box(0.06, 0.72, 1.3, legM, sx * 2.9, 0.37, 0, DK, 0.01); box(6.0, 0.4, 0.03, std('#1fb4a8', { roughness: 0.8 }), 0, 0.96, 0, DK, 0.01);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = -2.2 + i * 1.47; monitor(DK, x, 0.76, s * 0.4, s > 0 ? 0 : Math.PI, uiTex(kinds[(i + k + (s > 0)) % 4], 20 + i * 3 + k * 7 + (s > 0)), 0.55); taskChair(DK, x + (s * 0.1), s * 1.1, s > 0 ? Math.PI : 0, ['#2a5ab0', '#ff8a1e', '#2ab84a', '#a84aff'][(i + k) % 4]);
      if ((i + k) % 3 === 0) mug(DK, x + 0.32, 0.76, s * 0.25, TOYC[(i + k) % 7]); } });
  fiddlePlant(OF, 12.4, -3.4, 1.0, 8, '#ffd23a'); fiddlePlant(OF, 12.4, 6.2, 0.9, 10, '#1fb4a8'); snakePlant(OF, 5.0, -3.45, 0.9, 11, '#ff4a3a');
  box(0.6, 2.8, 0.6, std('#f2f0ea'), 11.3, Ht / 2, 0.0, OF, 0.02);
  for (let z = -2; z <= 6; z += 3.2) box(4.5, 0.04, 0.2, glowMat('#fffaf0', 1.4), 8.8, Ht - 0.02, z, OF, 0.005).castShadow = false;
  pointLight(set, '#fff4e6', 0.9, 8, 8.5, 1.6, 1.0, OF, 'room');
  ink(g, 0.012); return g; }

// ---------------- British houses ----------------
const glassC = {};
function glassTex(curt = '#c84a4a', lit = false, frosted = false) { const k = curt + lit + frosted; if (glassC[k]) return glassC[k];
  return (glassC[k] = canvasTex(256, 256, (x, W, H) => {
    if (frosted) { x.fillStyle = '#dfe8ee'; x.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.4})`; x.fillRect(Math.random() * W, Math.random() * H, 3, 3); } return; }
    const g = x.createLinearGradient(0, 0, 0, H); if (lit) { g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#f2a85a'); } else { g.addColorStop(0, '#5a7aa8'); g.addColorStop(1, '#1e2a4a'); } x.fillStyle = g; x.fillRect(0, 0, W, H);
    // net curtain (lower half) and side curtains with folds
    x.fillStyle = lit ? 'rgba(255,250,240,.35)' : 'rgba(240,244,250,.3)'; x.fillRect(0, H * 0.45, W, H * 0.55);
    for (const s of [0, 1]) { const x0 = s ? W * 0.74 : 0, w = W * 0.26; x.fillStyle = curt; x.fillRect(x0, 0, w, H); for (let i = 0; i < 5; i++) { const fx = x0 + (i + 0.5) * w / 5; const gg = x.createLinearGradient(fx - w / 10, 0, fx + w / 10, 0); gg.addColorStop(0, 'rgba(0,0,0,.25)'); gg.addColorStop(0.5, 'rgba(255,255,255,.18)'); gg.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = gg; x.fillRect(fx - w / 10, 0, w / 5, H); } }
    x.fillStyle = 'rgba(255,255,255,.28)'; x.beginPath(); x.moveTo(W * 0.15, H); x.lineTo(W * 0.55, 0); x.lineTo(W * 0.72, 0); x.lineTo(W * 0.32, H); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(W * 0.4, H); x.lineTo(W * 0.8, 0); x.lineTo(W * 0.86, 0); x.lineTo(W * 0.46, H); x.fill(); })); }
// uPVC casement window on a facade facing +z (front face at local z = 0)
function win(p, x, y, w, h, o = {}) { const g = new THREE.Group(); g.position.set(x, y, o.z || 0); if (o.ry) g.rotation.y = o.ry; p.add(g); const wf = std('#fbfbf8', { roughness: 0.35 });
  box(w, h, 0.1, wf, 0, 0, 0.03, g, 0.01);
  const gm = o.lit ? new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: glassTex(o.curt, true), emissiveIntensity: 0.85, roughness: 0.15 }) : std('#ffffff', { map: glassTex(o.curt, false, o.frosted), roughness: 0.12, metalness: 0.25, envMapIntensity: 1.3 });
  if (o.lit) { gm.userData.glowK = 0.85; GLOWS.push(gm); }
  add(new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.12), gm), 0, 0, 0.082, g).castShadow = false;
  const n = o.n || (w > 1.4 ? 3 : w > 0.8 ? 2 : 1); for (let i = 1; i < n; i++) box(0.06, h - 0.1, 0.05, wf, -w / 2 + i * w / n, 0, 0.1, g, 0.006);
  if (h > 0.9 && !o.noTransom) box(w - 0.1, 0.05, 0.05, wf, 0, h / 2 - 0.32, 0.1, g, 0.006);
  if (!o.noSill) box(w + 0.16, 0.07, 0.16, std('#e8e4da', { roughness: 0.7 }), 0, -h / 2 - 0.04, 0.08, g, 0.01);
  if (o.header) box(w + 0.12, 0.2, 0.06, o.header, 0, h / 2 + 0.1, 0.03, g, 0.005); return g; }
// front door (pivot hinge on the left), panelled, glazed top, brass furniture
function frontDoor(col) { const pv = new THREE.Group(); const dM = std(col, { roughness: 0.28, envMapIntensity: 1.2 }), brass = std('#e0b04a', { metalness: 0.9, roughness: 0.22 }), W = 0.95, H = 2.05;
  box(W, H, 0.06, dM, W / 2, H / 2, 0, pv, 0.012);
  for (const [px, py, pw, ph] of [[0.25, 0.42, 0.3, 0.55], [0.7, 0.42, 0.3, 0.55], [0.25, 1.15, 0.3, 0.55], [0.7, 1.15, 0.3, 0.55]]) { box(pw, ph, 0.02, std(shade(col, 1.12), { roughness: 0.3 }), px, py, 0.035, pv, 0.008); box(pw - 0.07, ph - 0.07, 0.02, dM, px, py, 0.045, pv, 0.006); }
  const gl = add(new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), std('#dfe8ee', { map: glassTex(0, false, true), roughness: 0.2 })), W / 2, 1.78, 0.034, pv); gl.castShadow = false;
  box(0.76, 0.04, 0.03, dM, W / 2, 1.61, 0.04, pv, 0.008);
  box(0.26, 0.06, 0.02, brass, W / 2, 0.86, 0.04, pv, 0.008); box(0.04, 0.22, 0.03, brass, W - 0.1, 1.0, 0.045, pv, 0.01); cyl(0.022, 0.022, 0.04, brass, W - 0.1, 1.08, 0.06, pv, 12).rotation.x = Math.PI / 2;
  const kn = add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 8, 16), brass), W / 2, 1.42, 0.05, pv); return pv; }
// bare winter tree: recursive branches, angular, inked
function bareTree(p, x, z, s = 1, seed = 1, bark = '#6a5a52') { const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const m = std(bark, { roughness: 0.95 });
  const branch = (par, len, rad, depth) => { const b = new THREE.Group(); par.add(b); const c = add(new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.62, rad, len, 6), m), 0, len / 2, 0, b);
    if (depth > 0) { const n = depth > 2 ? 3 : 2 + (r() < 0.5); for (let i = 0; i < n; i++) { const ch = branch(b, len * (0.62 + r() * 0.18), rad * 0.62, depth - 1); ch.position.y = len * (0.55 + r() * 0.45); ch.rotation.set((r() - 0.5) * 1.3, r() * Math.PI * 2, 0.35 + r() * 0.45); ch.rotateY(r() * 6); } } return b; };
  const trunk = branch(g, 2.6, 0.2, 4); ink(g, 0.012); return g; }
function hedge(p, x, z, w, h, d, T) { return tbox(w, h, d, T, 1.2, x, h / 2, z, p, { roughness: 0.9 }); }
function wheelieBin(p, x, z, ry, col) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.55 });
  const body = add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.33, 0.95, 4, 1), m), 0, 0.5, 0, g); body.rotation.y = Math.PI / 4; body.scale.set(0.95, 1, 1.2);
  box(0.62, 0.06, 0.78, m, 0, 1.0, 0.02, g, 0.02); box(0.56, 0.04, 0.05, std(shade(col, 0.7)), 0, 1.02, -0.38, g, 0.01);
  for (const s of [-1, 1]) { const w = cyl(0.1, 0.1, 0.06, std('#1a1a1e'), s * 0.26, 0.1, -0.33, g, 12); w.rotation.z = Math.PI / 2; } return g; }

// a semi-detached pair (front face at local z = 0, gardens to z = +3), left half door at x = -1, right half at +1
function semiPair(p, set, cx, z0, ry, o, T) { const G = new THREE.Group(); G.position.set(cx, 0, z0); G.rotation.y = ry; p.add(G);
  const D = 8, HW = 6.2, EAVE = 5.2, FL = 0.15, brickM = texM(rep(T.bricks[o.brick % T.bricks.length], 1, 1)), r = rng(o.seed);
  const bt = T.bricks[o.brick % T.bricks.length], dark = std(shade(o.brickC || '#8a3a2a', 0.8), { roughness: 0.8 });
  if (o.hero) { // hollow doorway for the hero (left) half: back block + blocks around a 1.0 m opening at x -1.5..-0.5
    tbox(2 * HW, EAVE, D - 1.4, bt, 1.2, 0, EAVE / 2, -1.4 - (D - 1.4) / 2, G);
    tbox(HW, EAVE, 1.4, bt, 1.2, HW / 2, EAVE / 2, -0.7, G); tbox(HW - 1.5, EAVE, 1.4, bt, 1.2, -HW / 2 - 0.75, EAVE / 2, -0.7, G); tbox(0.5, EAVE, 1.4, bt, 1.2, -0.25, EAVE / 2, -0.7, G);
    tbox(1.0, EAVE - 2.25, 1.4, bt, 1.2, -1.0, 2.25 + (EAVE - 2.25) / 2, -0.7, G);
    // hallway behind the door: warm cream walls, stairs, radiator, coats, lit
    const hallM = std('#f2e2c4', { roughness: 0.85 }), H = new THREE.Group(); H.position.set(-1.0, 0, 0); G.add(H);
    const fl = add(new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.4), std('#a86a3a', { roughness: 0.5 })), 0, FL, -0.7, H); fl.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.1), hallM), s * 0.49, FL + 1.05, -0.85, H); w.rotation.y = -s * Math.PI / 2; }
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.1), hallM), 0, FL + 1.05, -1.39, H); const ce = add(new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.4), hallM), 0, 2.25, -0.7, H); ce.rotation.x = Math.PI / 2;
    const ct = new THREE.Group(); ct.position.set(0.3, FL, -1.2); H.add(ct); box(0.34, 0.04, 0.26, std('#8a5a32', { roughness: 0.5 }), 0, 0.8, 0, ct, 0.01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.03, 0.8, 0.03, std('#6a4024'), sx * 0.14, 0.4, sz * 0.1, ct, 0.005);
    cyl(0.05, 0.04, 0.16, std('#1fb4a8', { roughness: 0.3 }), 0.06, 0.9, 0, ct, 12); box(0.12, 0.02, 0.08, std('#e0b04a', { metalness: 0.8, roughness: 0.3 }), -0.08, 0.83, 0.02, ct, 0.005);
    box(0.5, 0.1, 0.05, std('#f4f2ec'), 0.0, FL + 0.05, -1.37, H, 0.005);
    const rad = std('#fbfbf8', { roughness: 0.4 }); for (let k = 0; k < 6; k++) box(0.02, 0.5, 0.06, rad, -0.47, FL + 0.45, -0.5 - k * 0.08, H, 0.008);
    box(0.03, 0.06, 0.5, std('#6a4024'), 0.475, FL + 1.72, -0.75, H, 0.01); for (const [cz, cc] of [[-0.66, '#2a4a8a'], [-0.92, '#c8402a']]) { const coat = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.38, 4, 10), std(cc, { roughness: 0.8 })), 0.4, FL + 1.36, cz, H); coat.scale.set(0.6, 1, 1.25); cyl(0.012, 0.012, 0.1, std('#c8ccd2', { metalness: 0.8 }), 0.45, FL + 1.68, cz, H, 6); }
    const lamp = sph(0.1, glowMat('#fff2d0', 1.4), 0, 2.15, -0.8, H, 12, 8); lamp.castShadow = false; pointLight(set, '#ffd8a0', 1.6, 3.2, 0, 1.9, -0.8, H, 'hall');
    const art = add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), std('#ffffff', { map: canvasTex(128, 170, (x, W, Hh) => { x.fillStyle = '#c89a3a'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#7ac8e8'; x.fillRect(10, 10, W - 20, Hh * 0.5); x.fillStyle = '#3a9a4a'; x.fillRect(10, Hh * 0.5, W - 20, Hh * 0.45); }) })), 0, FL + 1.5, -1.38, H);
  } else tbox(2 * HW, EAVE, D, bt, 1.2, 0, EAVE / 2, -D / 2, G);
  // upper storey cladding on some pairs (tile hanging or white boards)
  if (o.upper) { const UT = o.upper === 'tile' ? T.hang : T.board; const up = tbox(2 * HW + 0.06, EAVE - 2.75, 0.04, UT, o.upper === 'tile' ? 1.0 : 1.6, 0, 2.75 + (EAVE - 2.75) / 2, 0.02, G, { roughness: 0.7 }); box(2 * HW + 0.12, 0.08, 0.1, std('#fbfbf8'), 0, 2.74, 0.04, G, 0.01); }
  // hipped roof, white fascia, black gutter, soffit, central chimney with pots and a TV aerial
  const RM = texM(T.roofs[o.roof % T.roofs.length], { roughness: 0.75, side: THREE.DoubleSide });
  const ov = 0.35, rw = 2 * HW + 2 * ov, rd = D + 2 * ov, rh = 2.7;
  add(new THREE.Mesh(triGeo(hipTris(rw, rd, rh, 3.3), 1.6), RM), 0, EAVE + 0.06, -D / 2, G);
  const fas = std('#fbfbf8', { roughness: 0.4 }); box(rw, 0.22, 0.04, fas, 0, EAVE - 0.03, ov, G, 0.005); box(rw, 0.22, 0.04, fas, 0, EAVE - 0.03, -D - ov, G, 0.005); for (const s of [-1, 1]) box(0.04, 0.22, rd, fas, s * rw / 2, EAVE - 0.03, -D / 2, G, 0.005);
  box(rw, 0.03, rd, std('#f4f2ec', { roughness: 0.8 }), 0, EAVE - 0.13, -D / 2, G, 0);
  const gut = cyl(0.07, 0.07, rw, std('#22242a', { roughness: 0.4 }), 0, EAVE - 0.1, ov + 0.07, G, 10); gut.rotation.z = Math.PI / 2;
  const CH = new THREE.Group(); CH.position.set(0, 0, -D / 2); G.add(CH); tbox(0.7, 2.1, 1.1, bt, 1.2, 0, EAVE + rh - 0.6 + 1.05 - 0.4, 0, CH); box(0.84, 0.1, 1.24, std('#c8c4ba'), 0, EAVE + rh + 0.75, 0, CH, 0.01);
  for (const dz of [-0.26, 0.26]) cyl(0.1, 0.12, 0.42, std('#c8643a', { roughness: 0.7 }), 0, EAVE + rh + 1.0, dz, CH, 10);
  if (o.aerial) { const am = std('#c8ccd2', { metalness: 0.8, roughness: 0.3 }); cyl(0.025, 0.025, 1.8, am, 0.38, EAVE + rh + 1.4, 0, CH, 6); for (let k = 0; k < 6; k++) { const e = cyl(0.012, 0.012, 0.6 - k * 0.04, am, 0.38, EAVE + rh + 1.95, -0.3 + k * 0.12, CH, 4); e.rotation.x = Math.PI / 2; e.rotation.z = Math.PI / 2; e.position.z = 0; e.position.x = 0.38 - 0.3 + k * 0.12; } }
  // downpipes
  for (const s of [-1, 1]) cyl(0.045, 0.045, EAVE, std('#22242a', { roughness: 0.4 }), s * (HW - 0.12), EAVE / 2, 0.08, G, 8);
  // the two halves (mirror m = -1 left, +1 right)
  for (const m of [-1, 1]) { const H = o.halves[m < 0 ? 0 : 1]; const dx = m * 1.0, bx = m * 3.3, cur = H.curt;
    // front door, recess frame, step, porch canopy
    const door = frontDoor(H.door); door.position.set(dx - 0.475, FL, (o.hero && m < 0) ? -0.06 : 0.02); G.add(door); if (o.hero && m < 0) G.userData.door = door;
    box(1.12, 0.1, 0.12, std('#fbfbf8', { roughness: 0.4 }), dx, FL + 2.1, 0.03, G, 0.01); for (const s of [-1, 1]) box(0.08, 2.1, 0.12, std('#fbfbf8', { roughness: 0.4 }), dx + s * 0.52, FL + 1.05, 0.03, G, 0.01);
    box(1.3, FL, 0.36, std('#c8c4ba', { roughness: 0.8 }), dx, FL / 2, 0.18, G, 0.01);
    const cw = 1.6, ye = 2.5, rr = 0.42, x0 = dx - cw / 2, x1 = dx + cw / 2, xm = dx, dd = 0.95;
    add(new THREE.Mesh(triGeo([...quad([x0, ye, dd], [xm, ye + rr, dd], [xm, ye + rr, 0], [x0, ye, 0]), ...quad([xm, ye + rr, dd], [x1, ye, dd], [x1, ye, 0], [xm, ye + rr, 0])], 0.9), RM), 0, 0, 0, G);
    add(new THREE.Mesh(triGeo([[[x0, ye, dd], [x1, ye, dd], [xm, ye + rr, dd]]], 1), std('#fbfbf8', { roughness: 0.5, side: THREE.DoubleSide })), 0, 0, -0.01, G);
    box(cw, 0.04, dd, std('#fbfbf8'), dx, ye - 0.02, dd / 2, G, 0.005);
    for (const s of [-1, 1]) { const br = box(0.07, 0.5, 0.07, std('#fbfbf8'), dx + s * 0.7, ye - 0.22, dd * 0.55, G, 0.01); br.rotation.x = -0.75; }
    const lamp = sph(0.07, glowMat('#ffe6b0', 1.2), dx + m * 0.7, 2.15, 0.1, G, 10, 8); lamp.castShadow = false;
    // house number plaque
    const num = add(new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), std('#fff', { map: canvasTex(128, 100, (x, W, Hh) => { x.fillStyle = '#1a2a4a'; x.fillRect(0, 0, W, Hh); x.strokeStyle = '#e0b04a'; x.lineWidth = 5; x.strokeRect(4, 4, W - 8, Hh - 8); x.fillStyle = '#ffffff'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(H.num, W / 2, Hh / 2 + 4); }), roughness: 0.4 })), dx - m * 0.0 + (m < 0 ? 0.75 : -0.75), FL + 1.55, 0.015, G); num.castShadow = false;
    // bay window: three faces on a brick base, little tiled roof
    const B = new THREE.Group(); B.position.set(bx, 0, 0); G.add(B); const bwF = 1.7, bp = 0.75, bwS = Math.hypot(0.45, bp), sa = Math.atan2(bp, 0.45);
    const faces = [[0, bp, 0, bwF], [-(bwF / 2 + 0.225), bp / 2, sa, bwS], [bwF / 2 + 0.225, bp / 2, -sa, bwS]];
    faces.forEach(([fx, fz, a, fw], i) => { const F = new THREE.Group(); F.position.set(fx, 0, fz); F.rotation.y = i === 1 ? -(Math.PI / 2 - sa) : i === 2 ? (Math.PI / 2 - sa) : 0; B.add(F);
      tbox(fw + 0.02, 0.8, 0.22, bt, 1.2, 0, 0.4, -0.11, F); box(fw + 0.06, 0.07, 0.3, std('#e8e4da', { roughness: 0.7 }), 0, 0.82, -0.06, F, 0.01);
      win(F, 0, 1.52, fw, 1.35, { curt: cur, lit: H.litDown, n: i ? 1 : 3, noSill: true }); box(fw + 0.06, 0.14, 0.24, std('#fbfbf8'), 0, 2.27, -0.07, F, 0.01); });
    const by = 2.34, bh = 0.5, a2 = 0.55; add(new THREE.Mesh(triGeo([...quad([-bwF / 2, by, bp + 0.08], [bwF / 2, by, bp + 0.08], [a2, by + bh, 0], [-a2, by + bh, 0]), [[-bwF / 2 - 0.55, by, 0], [-bwF / 2, by, bp + 0.08], [-a2, by + bh, 0]], [[bwF / 2, by, bp + 0.08], [bwF / 2 + 0.55, by, 0], [a2, by + bh, 0]]], 0.9), RM), 0, 0, 0, B);
    // upstairs: big window over the bay, small frosted one over the door
    win(G, bx, 3.95, 1.75, 1.2, { curt: cur, lit: H.litUp, header: dark }); win(G, dx, 4.0, 0.62, 0.95, { frosted: true, noTransom: true, header: dark });
    if (!o.upper) for (const [wx, ww] of [[bx, 1.75], [dx, 0.62]]) {}   // (headers drawn by win)
    // front garden: lawn, path, low brick wall or hedge, bins, a shrub bed
    const gx0 = m < 0 ? -HW : 0, gx1 = m < 0 ? 0 : HW; tbox(HW, 0.08, 3.0, T.grass, 2, (gx0 + gx1) / 2, 0.0, 1.5, G, { roughness: 0.95 });
    tbox(1.1, 0.06, 2.65, T.slab2, 1.2, dx, 0.03, 0.35 + 2.65 / 2, G, { lam: true });
    const wallM = texM(rep(bt, 1, 1)); if (H.front === 'hedge') { hedge(G, (gx0 + gx1) / 2 + (dx > (gx0 + gx1) / 2 ? -0.5 : 0.5) * 1.1 - (m < 0 ? 0.25 : -0.25), 2.75, HW - 1.4, 0.95, 0.5, T.leaf); }
    else { const segs = m < 0 ? [[gx0, dx - 0.6], [dx + 0.6, gx1]] : [[gx0, dx - 0.6], [dx + 0.6, gx1]]; for (const [a, b] of segs) if (b - a > 0.1) { tbox(b - a, 0.5, 0.22, bt, 1.2, (a + b) / 2, 0.25, 2.86, G); box(b - a + 0.04, 0.06, 0.28, std('#d8d4ca', { roughness: 0.8 }), (a + b) / 2, 0.53, 2.86, G, 0.01); }
      for (const s of [-1, 1]) { tbox(0.34, 0.75, 0.34, bt, 1.2, dx + s * 0.72, 0.375, 2.86, G); box(0.4, 0.06, 0.4, std('#d8d4ca'), dx + s * 0.72, 0.78, 2.86, G, 0.01); } }
    const shrubM = toonMat(H.shrub || '#3a8a3a', 0.12); for (let k = 0; k < 4; k++) { const sh = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + r() * 0.16, 0), shrubM), bx + (k - 1.5) * 0.55, 0.25, 1.15 + r() * 0.2, G); sh.scale.y = 0.8; }
    if (H.bins) H.bins.forEach((c, k) => wheelieBin(G, (m < 0 ? gx0 + 0.55 : gx1 - 0.55) + m * -k * 0.7, 2.25, Math.PI, c));
  }
  ink(G, 0.012); return G; }

// ---------------- 2. A BRACKNELL STREET, early winter morning ----------------
export function buildStreet(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'street';
  const T = { bricks: [brickTex({ base: '#b04a2e', seed: 101 }), brickTex({ base: '#c06a3e', seed: 102 }), brickTex({ base: '#9a3e2e', seed: 103 }), brickTex({ base: '#c8884e', mortar: '#e8dcc8', seed: 104 }), brickTex({ base: '#a85a44', seed: 105 })],
    roofs: [roofTex({ base: '#7a3e32', seed: 111 }), roofTex({ base: '#5a5a62', seed: 112 }), roofTex({ base: '#8a5034', seed: 113 })], hang: roofTex({ base: '#b0583a', seed: 114, rows: 18, cols: 12 }), board: boardTex(),
    grass: grassTex({ base: '#5da23a', frost: 0.35 }), asph: asphaltTex(), slab: slabTex({ base: '#d8d2c6' }), slab2: slabTex({ base: '#d4c8b4', seed: 121, n: 3 }), pav: paverTex(), leaf: leafTex() };
  // ---- ground: road z 2..9 (top 0), pavements z 0..2 and 9..11 (top 0.1), granite kerbs, verge beyond
  tbox(320, 0.1, 7, T.asph, 6, 0, -0.05, 5.5, g, { lam: true });
  tbox(320, 0.1, 2.0, T.slab, 2, 0, 0.05, 1.0, g, { lam: true }); tbox(320, 0.1, 2.0, T.slab, 2, 0, 0.05, 10.0, g, { lam: true });
  const kerbM = new THREE.MeshLambertMaterial({ color: '#c4c4c0' }); box(320, 0.12, 0.16, kerbM, 0, 0.05, 1.93, g, 0.02); box(320, 0.12, 0.16, kerbM, 0, 0.05, 9.07, g, 0.02);
  const lineM = std('#f4f2ea', { roughness: 0.6 }); for (let x = -150; x < 150; x += 6) box(3, 0.012, 0.12, lineM, x, 0.006, 5.5, g, 0);
  box(320, 0.012, 0.1, std('#f2c83a', { roughness: 0.6 }), 0, 0.006, 2.18, g, 0).visible = false;   // (no yellow lines: residents park here)
  for (const x of [-11.5, 11.5]) for (let k = 0; k < 6; k++) box(0.5, 0.012, 3.0, lineM, x + (k - 2.5) * 0.9, 0.006, 5.5, g, 0).visible = false;
  tbox(400, 0.1, 400, T.grass, 3, 0, -0.07, -190, g, { roughness: 0.95, color: '#c8d8b8' }); tbox(400, 0.1, 400, T.grass, 3, 0, -0.07, 211, g, { roughness: 0.95, color: '#c8d8b8' });
  // ---- the houses: back row (hero pair at x = 1, door at x = 0), and opposite (z = 14, facing -z)
  const curts = ['#c83a3a', '#2a5aa8', '#e8b83a', '#3a8a5a', '#a84a8a', '#e87a3a'], doors = ['#c42a2a', '#1e3a8a', '#1f7a5a', '#2a2a30', '#e8e4d8', '#7a2a5a', '#e8a82a'];
  const binsets = [['#2f7a3a', '#2a2c30', '#2a5ab0'], ['#2a2c30', '#2f7a3a'], ['#2a5ab0', '#2a2c30']];
  const pairs = [];
  const mk = (cx, z0, ry, i, hero = false) => { const k = i * 7 + 3; const o = { seed: 200 + i, brick: i % 5, roof: i % 3, upper: hero ? null : ['tile', null, 'board', null, 'tile', 'board'][(i + 6) % 6], aerial: i % 2 === 0, hero,
      halves: [{ door: hero ? '#c42a2a' : doors[k % 7], curt: curts[k % 6], num: String(hero ? 27 : 23 + i * 4 + (ry ? 1 : 0)), front: i % 3 === 1 ? 'hedge' : 'wall', bins: hero ? binsets[0] : binsets[(i + 1) % 3], litUp: hero ? true : i % 3 === 0, litDown: hero, shrub: '#3a8a3a' },
               { door: doors[(k + 3) % 7], curt: curts[(k + 2) % 6], num: String(hero ? 29 : 25 + i * 4 + (ry ? 1 : 0)), front: hero ? 'hedge' : (i % 3 === 2 ? 'hedge' : 'wall'), bins: binsets[(i + 2) % 3], litUp: i % 2 === 1, litDown: false, shrub: '#4a9a3a' }] };
    pairs.push(semiPair(g, set, cx, z0, ry, o, T)); };
  const PX = [-44, -29, -14, 1, 16, 31, 46]; PX.forEach((cx, i) => mk(cx, -3, 0, i, cx === 1)); PX.forEach((cx, i) => mk(cx - 7.5, 14, Math.PI, i + 7));
  g.userData.door = pairs[3].userData.door; g.userData.hero = { door: [0, 0.15, -3.06], hinge: [-0.475, 0.15, -3.06], doorstep: { z: [-3.0, -2.64], top: 0.15 }, path: { x: [-0.55, 0.55], z: [-2.65, 0], top: 0.06 } };
  // driveways in the gaps between pairs (block paving, top 0.05), each with a side gate
  const gateM = std('#7a5432', { roughness: 0.8 });
  for (const zs of [[-3, 1], [14, -1]]) for (let i = 0; i < PX.length + 1; i++) { const x = (zs[1] > 0 ? PX[0] : PX[0] - 7.5) - 7.5 + i * 15; const z0 = zs[0];
    tbox(2.5, 0.1, 3.0, T.pav, 1.2, x, 0.0, z0 + zs[1] * 1.5, g, { lam: true }); tbox(2.5, 0.1, 6, T.pav, 1.2, x, 0.0, z0 - zs[1] * 3, g, { lam: true });
    const gt = new THREE.Group(); gt.position.set(x, 0, z0 - zs[1] * 1.2); g.add(gt); for (let k = 0; k < 9; k++) box(0.22, 1.7, 0.04, gateM, -1.0 + k * 0.25, 0.9, 0, gt, 0.01); for (const y of [0.4, 1.4]) box(2.3, 0.1, 0.05, gateM, 0, y, 0.03, gt, 0.01); ink(gt, 0.01); }
  // ---- street furniture: lamp columns, a pillar box, a telegraph pole with wires, a bus-stop-free kerb, trees
  const pole = std('#8a9098', { metalness: 0.5, roughness: 0.4 });
  const lampCol = (x, z, face) => { const L = new THREE.Group(); L.position.set(x, 0, z); L.rotation.y = face; g.add(L); cyl(0.11, 0.13, 0.6, pole, 0, 0.3, 0, L, 10); cyl(0.06, 0.08, 6.0, pole, 0, 3.0, 0, L, 10);
    const arm = cyl(0.045, 0.045, 1.0, pole, 0, 6.05, 0.42, L, 8); arm.rotation.x = Math.PI / 2 - 0.18; box(0.34, 0.12, 0.62, std('#5a6068', { metalness: 0.4, roughness: 0.4 }), 0, 6.1, 0.95, L, 0.04);
    box(0.24, 0.02, 0.48, glowMat('#fff0c8', 1.5), 0, 6.03, 0.95, L, 0.005).castShadow = false; pointLight(set, '#ffe2a8', 4, 12, 0, 5.8, 0.95, L, 'lamp');
    const ps = box(0.2, 0.3, 0.04, std('#fbfbf8'), 0, 2.4, 0.08, L, 0.01); ink(L, 0.01); return L; };
  for (const x of [-22, 8, 38]) lampCol(x, 1.75, 0); for (const x of [-37, -7, 23]) lampCol(x, 9.25, Math.PI);
  // pillar box (red, black base, slot, plate)
  const PB = new THREE.Group(); PB.position.set(-9.6, 0.1, 1.2); PB.rotation.y = 0; g.add(PB); const red = std('#d8231e', { roughness: 0.35 });
  cyl(0.29, 0.3, 0.12, std('#1a1a1e'), 0, 0.06, 0, PB, 20); cyl(0.27, 0.27, 1.3, red, 0, 0.77, 0, PB, 24); cyl(0.33, 0.29, 0.1, red, 0, 1.45, 0, PB, 24);
  const cap = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), red), 0, 1.5, 0, PB); cap.scale.y = 0.5;
  box(0.26, 0.04, 0.05, std('#1a1a1e'), 0, 1.22, 0.255, PB, 0.01); box(0.2, 0.14, 0.02, std('#f4f2ea'), 0, 0.98, 0.27, PB, 0.005); box(0.24, 0.5, 0.02, std(shade('#d8231e', 0.85), { roughness: 0.4 }), 0, 0.55, 0.265, PB, 0.01); ink(PB, 0.01);
  g.userData.postbox = [-9.6, 0.1, 1.2];
  // telegraph pole and wires to the houses
  const TP = new THREE.Group(); TP.position.set(12.6, 0, 9.6); g.add(TP); const wood = std('#6a4a32', { roughness: 0.9 }); cyl(0.13, 0.16, 8.5, wood, 0, 4.25, 0, TP, 10); box(1.4, 0.12, 0.12, wood, 0, 7.9, 0, TP, 0.01);
  for (let k = 0; k < 4; k++) cyl(0.04, 0.04, 0.12, std('#2a2a30'), -0.55 + k * 0.37, 8.02, 0, TP, 8); for (let k = 0; k < 8; k++) box(0.3, 0.03, 0.03, std('#c8ccd2', { metalness: 0.7 }), 0, 1.8 + k * 0.4, 0.16, TP, 0.005); ink(TP, 0.01);
  const wireM = std('#1a1a1e', { roughness: 0.6 }); for (const [hx, hz] of [[1, -3.2], [16, -3.2], [-14, -3.2], [5.1, 14.2], [20.1, 14.2]]) { const a = new THREE.Vector3(12.6, 7.95, 9.6), b = new THREE.Vector3(hx, 5.0, hz); const mid = a.clone().lerp(b, 0.5); mid.y -= 0.5;
    for (const [p0, p1] of [[a, mid], [mid, b]]) { const d = p1.clone().sub(p0), w = cyl(0.012, 0.012, d.length(), wireM, 0, 0, 0, g, 4); w.position.copy(p0).addScaledVector(d, 0.5); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); w.castShadow = false; w.userData.noInk = true; } }
  // bare trees: street trees in pits on the far pavement, garden trees
  const trees = [];
  for (const [x, z, s, sd] of [[-30, 10.2, 1.15, 1], [-3.5, 10.2, 1.05, 2], [18, 10.2, 1.2, 3], [44, 10.2, 1.1, 4], [-4.8, -1.2, 0.8, 5], [24, -1.0, 0.85, 6], [-36, -1.3, 0.9, 7], [8.5, 12.4, 0.8, 8], [-26, 12.2, 0.85, 9]]) {
    if (z > 9 && z < 11) box(1.0, 0.04, 1.0, std('#4a3a2e', { roughness: 1 }), x, 0.09, z, g, 0); trees.push(bareTree(g, x, z, s, sd, ['#6a5a52', '#7a6658', '#5e544e'][sd % 3])); }
  // an evergreen conifer and garden walls already in the pairs; a hero-garden tree is trees[4]
  const con = new THREE.Group(); con.position.set(5.2, 0, -1.4); g.add(con); cyl(0.08, 0.1, 0.6, std('#5a4232'), 0, 0.3, 0, con, 8); for (let k = 0; k < 3; k++) add(new THREE.Mesh(new THREE.ConeGeometry(0.75 - k * 0.18, 1.2, 7), toonMat('#2f7a3a', 0.12)), 0, 0.9 + k * 0.6, 0, con); ink(con, 0.01);
  g.userData.trees = trees;
  // ---- behind the houses: the next road's rooftops, then winter woodland and a distant spire (painted, hazy)
  const RMs = T.roofs.map(t => texM(t, { roughness: 0.8, side: THREE.DoubleSide }));
  for (let i = 0; i < 14; i++) { const x = -95 + i * 14.5, z = -24 - (i % 3) * 1.5, R = new THREE.Group(); R.position.set(x, 0, z); g.add(R); tbox(12.4, 5.2, 8, T.bricks[(i + 2) % 5], 1.2, 0, 2.6, 0, R); add(new THREE.Mesh(triGeo(hipTris(13.1, 8.7, 2.7, 3.3), 1.6), RMs[i % 3]), 0, 5.26, 0, R);
    tbox(0.7, 1.6, 1.0, T.bricks[(i + 2) % 5], 1.2, 0, 8.1, 0, R); ink(R, 0.012); }
  for (let i = 0; i < 14; i++) { const x = -95 + i * 14.5 + 7, z = 42 + (i % 2) * 1.5, R = new THREE.Group(); R.position.set(x, 0, z); g.add(R); tbox(12.4, 5.2, 8, T.bricks[(i + 4) % 5], 1.2, 0, 2.6, 0, R); add(new THREE.Mesh(triGeo(hipTris(13.1, 8.7, 2.7, 3.3), 1.6), RMs[(i + 1) % 3]), 0, 5.26, 0, R); ink(R, 0.012); }
  const woods = (seed, far) => canvasTex(4096, 512, (x, W, H) => { const r = rng(seed); x.clearRect(0, 0, W, H);
    const cols = far ? ['#a898b8', '#9a8eae', '#b4a6c0'] : ['#8a6a7a', '#7a5e6e', '#946e72', '#3e6a4a'];
    for (let i = 0; i < 260; i++) { const cx = r() * W, cy = H - (far ? 60 : 30) - r() * (far ? 90 : 60), rr = 40 + r() * 80; const c = cols[Math.floor(r() * cols.length)];
      x.fillStyle = c; x.beginPath(); for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI; x.lineTo(cx + Math.cos(a) * rr * (0.7 + r() * 0.4), cy + Math.sin(a) * rr * (0.8 + r() * 0.5)); } x.lineTo(cx + rr, H); x.lineTo(cx - rr, H); x.fill();
      x.strokeStyle = 'rgba(60,40,50,.3)'; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(cx, H); x.lineTo(cx + (r() - 0.5) * rr * 1.4, cy - rr * 0.3 * r()); x.stroke(); } }
    if (!far) { x.fillStyle = '#d8d0c8'; x.fillRect(W * 0.58, H - 200, 26, 200); x.beginPath(); x.moveTo(W * 0.58 - 4, H - 200); x.lineTo(W * 0.58 + 13, H - 330); x.lineTo(W * 0.58 + 30, H - 200); x.fill(); x.fillStyle = '#b8aea6'; x.fillRect(W * 0.58 + 17, H - 200, 9, 200); }
    x.fillStyle = far ? 'rgba(210,220,236,.35)' : 'rgba(210,220,236,.15)'; x.fillRect(0, 0, W, H); });
  for (const [z, w, h, sd, far, ry] of [[-70, 420, 26, 131, false, 0], [-130, 700, 30, 132, true, 0], [80, 420, 26, 133, false, Math.PI], [140, 700, 30, 134, true, Math.PI]]) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map: woods(sd, far), transparent: true, fog: false })), 0, h / 2 - 2, z, g); m.rotation.y = ry; m.castShadow = m.receiveShadow = false; m.userData.noInk = true; }
  for (const [x, ry] of [[-160, Math.PI / 2], [160, -Math.PI / 2]]) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(420, 40), basic({ map: woods(140 + x, false), transparent: true })), x, 18, 5, g); m.rotation.y = ry; m.castShadow = m.receiveShadow = false; m.userData.noInk = true; }
  // clouds (toon) high up
  [[-120, 70, -260, 1.0, 1], [60, 85, -300, 1.3, 2], [220, 75, -240, 0.9, 3], [-40, 90, 300, 1.2, 4], [180, 70, 280, 1.0, 5], [-260, 80, -100, 1.0, 6]].forEach(([cx, cy, cz, s, sd]) => { const c = K.cloud(THREE, { seed: sd, n: 10, size: 9 * s }); c.position.set(cx, cy, cz); c.scale.set(2.4, 1, 1.2); g.add(c); });
  // ---- parked civilian cars: far kerb (heading -x), a couple on driveways
  const civ = [['#c8302a', 'hatch', -26, 8.0, 180], ['#d8dcdf', 'estate', -15.5, 8.0, 180], ['#1e3a7a', 'saloon', 7.5, 8.0, 180], ['#2a6a5a', 'hatch', 27, 8.0, 180], ['#f2f0ea', 'hatch', 40, 8.0, 180],
    ['#3a3e46', 'estate', 8.5, -1.9, 90], ['#e8a82a', 'hatch', -21.5, -1.9, 90], ['#7a2a3a', 'saloon', -6.5, 12.3, -90], ['#5a8ad0', 'hatch', 23.5, 12.3, -90], ['#c8c8c4', 'hatch', -34, 3.1, 0]];
  g.userData.cars = civ.map(([c, type, x, z, hd], i) => { const k = car({ color: c, type, seed: 300 + i }); k.position.set(x, 0, z); k.rotation.y = -hd * Math.PI / 180; g.add(k); return k; });
  g.userData.parking = { nearKerb: { z: 3.05, heading: [0, 180] }, farKerb: { z: 8.0, heading: 180 }, heroDrive: { x: -6.5, z: -1.9, heading: 90 } };
  return g; }

// ---------------- cars: hatch / estate / saloon; British police estate with Battenburg livery and a blue light bar ----------------
const PLATE = (front, seed) => canvasTex(256, 56, (x, W, H) => { const r = rng(seed); x.fillStyle = front ? '#f8f8f4' : '#f2c81e'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a2a8a'; x.fillRect(0, 0, 24, H); x.fillStyle = '#1a1a1e'; x.font = '800 38px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = 'ABCDEFGHKLMNOPRSTVWXY'; const s = L[Math.floor(r() * 21)] + L[Math.floor(r() * 21)] + '15 ' + L[Math.floor(r() * 21)] + L[Math.floor(r() * 21)] + L[Math.floor(r() * 21)]; x.fillText(s, W / 2 + 12, H / 2 + 2); });
export function car(o = {}) { if (o.THREE) THREE = o.THREE;
  const g = new THREE.Group(), police = !!o.police, type = o.type || (police ? 'estate' : 'hatch'), seed = o.seed || (police ? 77 : 7);
  const L = o.L || (type === 'hatch' ? 4.1 : type === 'estate' ? 4.75 : 4.6), Wd = o.W || 1.82, body = o.color || (police ? '#f4f6f8' : '#c8302a');
  const hgt = 0.86, roof = 1.47, ext = (sh, w) => new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -w / 2);
  const paintM = std(body, { roughness: 0.28, metalness: 0.25, envMapIntensity: 1.1 }), dark = std('#1a1c22', { roughness: 0.5 }), trim = std('#2a2c32', { roughness: 0.45 });
  const prof = new THREE.Shape(); prof.moveTo(-L / 2, 0.3); prof.lineTo(-L / 2, hgt - 0.06); prof.quadraticCurveTo(-L / 2 + 0.04, hgt + 0.04, -L / 2 + 0.3, hgt + 0.04); prof.lineTo(L / 2 - 1.0, hgt + 0.02); prof.quadraticCurveTo(L / 2 - 0.1, hgt - 0.04, L / 2, hgt - 0.26); prof.lineTo(L / 2, 0.3); prof.closePath();
  add(new THREE.Mesh(ext(prof, Wd - 0.16), paintM), 0, 0, 0, g);
  const rs = type === 'estate' ? 0.12 : type === 'hatch' ? 0.38 : 0.75, c0 = type === 'saloon' ? -L / 2 + 0.75 : -L / 2 + 0.14, c1 = L / 2 - 1.2, wsRun = 0.78;
  const cb = new THREE.Shape(); cb.moveTo(c0, hgt); cb.lineTo(c0 + rs, roof); cb.lineTo(c1 - wsRun, roof); cb.lineTo(c1, hgt); cb.closePath();
  add(new THREE.Mesh(ext(cb, Wd - 0.36), std(o.roofC || body, { roughness: 0.28, metalness: 0.25 })), 0, 0, 0, g);
  const glass = std('#1e2c44', { roughness: 0.06, metalness: 0.6, envMapIntensity: 1.5 });
  const wsh = new THREE.Shape(); wsh.moveTo(c0 + 0.1, hgt + 0.08); wsh.lineTo(c0 + rs + 0.06, roof - 0.08); wsh.lineTo(c1 - wsRun - 0.04, roof - 0.08); wsh.lineTo(c1 - 0.12, hgt + 0.08); wsh.closePath();
  for (const s of [-1, 1]) { const m = add(new THREE.Mesh(new THREE.ShapeGeometry(wsh), glass), 0, 0, s * (Wd / 2 - 0.07), g); if (s < 0) m.rotation.y = Math.PI, m.scale.x = -1;
    for (const px of [(c0 + c1) / 2 - 0.1, type === 'estate' ? c0 + 0.75 : null].filter(v => v !== null)) box(0.09, roof - hgt - 0.06, 0.02, dark, px, (roof + hgt) / 2, s * (Wd / 2 - 0.055), g, 0); }
  const wsLen = Math.hypot(wsRun, roof - hgt), wsTilt = Math.atan2(wsRun, roof - hgt);
  const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, wsLen - 0.06), glass), c1 - wsRun / 2 + 0.02, (hgt + roof) / 2, 0, g); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-wsTilt);
  const rLen = Math.hypot(rs, roof - hgt), rTilt = Math.atan2(rs, roof - hgt);
  const bw = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, rLen - 0.1), glass), c0 + rs / 2 - 0.02, (hgt + roof) / 2 + 0.02, 0, g); bw.rotation.set(0, -Math.PI / 2, 0); bw.rotateX(-rTilt);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wx = sx * (L / 2 - 0.82), wz = sz * (Wd / 2 - 0.13);
    const tyre = cyl(0.33, 0.33, 0.25, std('#18181c', { roughness: 0.85 }), wx, 0.33, wz, g, 24); tyre.rotation.x = Math.PI / 2;
    const rim = cyl(0.21, 0.21, 0.26, std('#c4c8d0', { roughness: 0.3, metalness: 0.8 }), wx, 0.33, wz, g, 20); rim.rotation.x = Math.PI / 2;
    const hub = cyl(0.06, 0.06, 0.28, dark, wx, 0.33, wz, g, 10); hub.rotation.x = Math.PI / 2;
    const arch = add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 16, Math.PI), trim), wx, 0.34, sz * (Wd / 2 - 0.0), g); }
  box(0.14, 0.26, Wd - 0.08, trim, L / 2 + 0.05, 0.42, 0, g, 0.06); box(0.14, 0.26, Wd - 0.08, trim, -L / 2 - 0.05, 0.42, 0, g, 0.06);
  box(0.05, 0.16, Wd * 0.46, std('#2a2c32', { roughness: 0.4, metalness: 0.5 }), L / 2 + 0.03, hgt - 0.28, 0, g, 0.02);
  const head = glowMat('#fff6e0', 1.4), tail = glowMat('#ff2a1a', 1.2);
  for (const s of [-1, 1]) { box(0.06, 0.12, 0.38, head, L / 2 + 0.03, hgt - 0.16, s * (Wd / 2 - 0.3), g, 0.02).castShadow = false; box(0.06, 0.2, 0.24, tail, -L / 2 - 0.03, hgt - 0.12, s * (Wd / 2 - 0.2), g, 0.02).castShadow = false;
    box(0.14, 0.1, 0.16, std(o.roofC || body, { roughness: 0.3 }), c1 - 0.1, hgt + 0.1, s * (Wd / 2 + 0.04), g, 0.03);
    for (const dx of [-0.15, 0.8]) box(0.16, 0.035, 0.03, dark, (c0 + c1) / 2 + dx - 0.45, hgt - 0.12, s * (Wd / 2 + 0.0), g, 0.01); }
  const seam = std('#20222a', { roughness: 0.6 }); for (const s of [-1, 1]) for (const dx of [c1 + 0.05, (c0 + c1) / 2 - 0.1, type === 'saloon' ? c0 + 0.05 : c0 + 0.75]) box(0.014, hgt - 0.4, 0.01, seam, dx, (hgt + 0.36) / 2, s * (Wd / 2 + 0.002), g, 0);
  // number plates: white front, yellow rear
  const pf = add(new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.11), std('#fff', { map: PLATE(true, seed), roughness: 0.4 })), L / 2 + 0.125, 0.45, 0, g); pf.rotation.y = Math.PI / 2;
  const pr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.11), std('#fff', { map: PLATE(false, seed), roughness: 0.4 })), -L / 2 - 0.125, 0.45, 0, g); pr.rotation.y = -Math.PI / 2;
  if (police) {   // Battenburg: two rows of blue and fluorescent yellow blocks, POLICE above, wheel arches cut out
    const lvFor = (tu) => canvasTex(2048, 512, (x, W, H) => { x.clearRect(0, 0, W, H); const n = 18, bw = W / n; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { x.fillStyle = (i + j) % 2 ? '#1c3fd0' : '#d6f01e'; x.fillRect(i * bw, H * 0.16 + j * H * 0.26, bw + 1, H * 0.26 + 1); }
      x.fillStyle = '#f4f6f8'; x.fillRect(W * (tu - 0.125), H * 0.2, W * 0.25, H * 0.44); x.fillStyle = '#1c3fd0'; x.font = `800 ${H * 0.3}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', W * tu, H * 0.43);
      x.globalCompositeOperation = 'destination-out'; for (const wx of [-1, 1]) { const px = (wx * (L / 2 - 0.82) + L / 2) / L * W; x.beginPath(); x.arc(px, H * (1 - (0.33 - 0.3) / (hgt - 0.3)), 0.41 / (hgt - 0.3) * H, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; });
    for (const s of [-1, 1]) { const lm = new THREE.MeshStandardMaterial({ map: lvFor(s > 0 ? 0.655 : 0.345), transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const d = add(new THREE.Mesh(new THREE.PlaneGeometry(L, hgt - 0.3), lm), 0, 0.3 + (hgt - 0.3) / 2, s * (Wd / 2 + 0.012), g); if (s < 0) d.rotation.y = Math.PI; d.castShadow = false; d.userData.noInk = true; }
    // bonnet chequer strip, rear chevrons (red and yellow), roof ID
    const chev = canvasTex(512, 256, (x, W, H) => { x.fillStyle = '#d6f01e'; x.fillRect(0, 0, W, H); x.fillStyle = '#e0201e'; for (let i = -4; i < 10; i++) { x.beginPath(); x.moveTo(i * 70, H); x.lineTo(i * 70 + 35, H); x.lineTo(i * 70 + 35 + 130, 0); x.lineTo(i * 70 + 130, 0); x.fill(); } });
    const cv = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.4, 0.4), std('#fff', { map: chev, roughness: 0.4 })), -L / 2 - 0.085, 0.72, 0, g); cv.rotation.y = -Math.PI / 2; cv.castShadow = false;
    const idT = canvasTex(256, 128, (x, W, H) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a1e'; x.font = '800 84px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TV' + (seed % 9 + 1) + '4', W / 2, H / 2 + 4); });
    const rid = add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), std('#fff', { map: idT, roughness: 0.4 })), (c0 + rs + c1 - wsRun) / 2 - 0.4, roof + 0.085, 0, g); rid.rotation.x = -Math.PI / 2; rid.rotation.z = Math.PI / 2; rid.castShadow = false;
    const pT = canvasTex(512, 96, (x, W, H) => { x.fillStyle = '#1c3fd0'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', W / 2, H / 2 + 4); });
    const bon = add(new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.16), std('#fff', { map: pT, roughness: 0.4 })), L / 2 - 0.35, hgt - 0.05, 0, g); bon.rotation.set(-Math.PI / 2, 0, Math.PI / 2); bon.rotateX(-0.2); bon.castShadow = false; bon.position.y = hgt - 0.01;
    // light bar: slim black base, two clear-blue lenses, blue grille lights
    const bar = new THREE.Group(); bar.position.set(c1 - wsRun - 0.25, roof + 0.08, 0); g.add(bar); box(0.3, 0.07, Wd - 0.4, std('#1a1a1e', { roughness: 0.4 }), 0, 0, 0, bar, 0.03);
    const lens = (col) => new THREE.MeshStandardMaterial({ color: '#3a6aff', emissive: '#1a50ff', emissiveIntensity: 0.2, roughness: 0.15, transparent: true, opacity: 0.95 });
    const mL = lens(), mR = lens(); const segW = (Wd - 0.55) / 2;
    box(0.26, 0.1, segW, mL, 0, 0.07, -segW / 2 - 0.03, bar, 0.04).castShadow = false; box(0.26, 0.1, segW, mR, 0, 0.07, segW / 2 + 0.03, bar, 0.04).castShadow = false;
    box(0.24, 0.08, 0.06, std('#e8eef8', { roughness: 0.2 }), 0, 0.07, 0, bar, 0.01);
    const pL = new THREE.PointLight('#2a5aff', 0, 9, 1.4), pR = new THREE.PointLight('#2a5aff', 0, 9, 1.4); pL.position.set(0.2, 0.35, -0.7); pR.position.set(0.2, 0.35, 0.7); bar.add(pL, pR);
    const gL = lens(), gR = lens(); for (const [s, m] of [[-1, gL], [1, gR]]) box(0.04, 0.06, 0.18, m, L / 2 + 0.06, hgt - 0.28, s * 0.5, g, 0.01).castShadow = false;
    g.userData.bar = { mL, mR, pL, pR, gL, gR, ph: o.ph || 0 };
  }
  ink(g, 0.012); g.traverse(m => { if (m.isMesh && m.userData.ink) m.castShadow = false; });
  return g; }
// pulse a police car's light bar (k = 0 off .. 1 on): smooth alternating left/right, grille lights at double rate
export function flash(c, t, k = 1) { const b = c.userData.bar; if (!b) return; const a = 0.5 + 0.5 * Math.sin((t * 1.5 + b.ph) * Math.PI * 2), L = a ** 3, R = (1 - a) ** 3;
  const a2 = 0.5 + 0.5 * Math.sin((t * 3.0 + b.ph) * Math.PI * 2), gl = a2 ** 4, gr = (1 - a2) ** 4;
  b.mL.emissiveIntensity = 0.2 + 7 * L * k; b.mR.emissiveIntensity = 0.2 + 7 * R * k; b.pL.intensity = 9 * L * k; b.pR.intensity = 9 * R * k;
  b.gL.emissiveIntensity = 0.2 + 6 * gl * k; b.gR.emissiveIntensity = 0.2 + 6 * gr * k; }
