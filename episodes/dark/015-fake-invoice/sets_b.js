// Sets B for dark story 011 "popcorn bitcoin" (007-courthouse sticky family): Jimmy Zhong's Georgia lake house
// (buildOutside: modern cedar-and-glass house, porch, driveway with his supercar, lawn, pines, a dock on the lake;
// works at NIGHT for the 2019 burglary call and by DAY for the November 2021 raid) and the federal courtroom in New
// York (buildCourt). Plus lambo() (a generic low wedge supercar, no badge), car() (local police cruiser with a light
// bar, or a dark unmarked federal SUV / sedan with hidden red-blue lights) and flash().
// One child Group into `set` per builder; metres, y up, ground y = 0. Anchors and suggested portrait cameras live in
// that group's userData (cams[name] = { p, l, fov, env }; positions relative to the set origin).
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inkMaterial } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind, base } point lights the page scales per lighting (kind 'lamp' follows ENV.lamps)
export const GLOWS = [];    // emissive materials (userData.glowK) the page dims when lamps are off

// lighting presets (same shape as 010's page ENV; sunDir as a Vector3): call makeEnv(THREE) once
export function makeEnv(T) { const V = (x, y, z) => new T.Vector3(x, y, z); return {
  night: { sky: 1, top: '#16256a', mid: '#3456b0', horizon: '#86a4e6', glow: '#dfe8ff', fog: ['#3a4c94', 70, 900], hemi: ['#9ab8ff', '#3a3a6a', 1.75], sun: ['#bcd0ff', 1.9], fill: 0.55, exp: 1.12, sunDir: V(-0.55, 0.42, -0.72), env: 0.75, lamps: 1, sunEl: 38 },
  day: { sky: 1, top: '#2a72dc', mid: '#86c0f2', horizon: '#f4ead2', glow: '#ffe6b4', fog: ['#d6e4f0', 120, 1100], hemi: ['#dceaff', '#9a7a52', 1.45], sun: ['#ffe4b8', 2.9], fill: 0.6, exp: 1.0, sunDir: V(0.45, 0.42, -0.75), env: 0.9, lamps: 0, sunEl: 34 },
  court: { sky: 0, hemi: ['#fff4e4', '#8a6a4a', 1.55], sun: ['#fff0d8', 1.7], fill: 0.5, exp: 0.95, env: 0.7, lamps: 1, sunEl: 40, fog: ['#f0e4d0', 60, 300] } }; }

// ---------------- helpers (010 sets_b conventions) ----------------
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...o });
const texM = (T, o = {}) => std('#ffffff', { ...T, normalScale: new THREE.Vector2(0.9, 0.9), ...o });
function add(m, x = 0, y = 0, z = 0, p) { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => add(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), mat), x, y, z, p);
const cyl = (r1, r2, h, mat, x, y, z, p, seg = 20) => add(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat), x, y, z, p);
const sph = (r, mat, x, y, z, p, ws = 16, hs = 12) => add(new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat), x, y, z, p);
function tbox(w, h, d, T, tile, x, y, z, p, o = {}) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
  const ty = o.tileY || tile; delete o.tileY;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, (px + x) / tile, (pz + z) / tile); else if (nx > 0.5) uv.setXY(i, (pz + z) / tile, (py + y) / ty); else uv.setXY(i, (px + x) / tile, (py + y) / ty); }
  return add(new THREE.Mesh(g, texM(T, o)), x, y, z, p); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const ink = (g, w = 0.012) => { const ms = []; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.noInk && !o.userData.inked && !(o.material && o.material.transparent)) ms.push(o); });
  for (const m of ms) { const sh = new THREE.Mesh(m.geometry, inkMaterial(THREE, w)); sh.castShadow = sh.receiveShadow = false; sh.userData.noInk = sh.userData.ink = true; m.add(sh); m.userData.inked = true; } return g; };
const glowMat = (c, k = 1, o = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4, ...o }); m.userData.glowK = k; GLOWS.push(m); return m; };
const glowTex = (tex, k = 1) => { const m = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: k, roughness: 0.9 }); m.userData.glowK = k; GLOWS.push(m); return m; };
function pointLight(set, color, inten, dist, x, y, z, p, kind = 'lamp') { const l = new THREE.PointLight(color, inten, dist, 1.6); l.position.set(x, y, z); p.add(l); LIGHTS.push({ light: l, set, kind, base: inten }); return l; }
const basic = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
const toonG = {}; function toonMat(col, em = 0.1) { const k = col + em; if (!toonG[k]) { const d = new Uint8Array([130, 130, 130, 255, 200, 200, 200, 255, 255, 255, 255, 255]); const gt = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); gt.needsUpdate = true;
  toonG[k] = new THREE.MeshToonMaterial({ color: col, gradientMap: gt, emissive: new THREE.Color(col).multiplyScalar(em) }); } return toonG[k]; }
const MEMO = {}; const memo = (k, f) => MEMO[k] || (MEMO[k] = f());
const clamp01 = (v) => Math.max(0, Math.min(1, v)); const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function grp(p, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; }
function rep(T, rx, ry) { const c = { map: T.map.clone(), normalMap: T.normalMap && T.normalMap.clone() }; for (const t of [c.map, c.normalMap]) if (t) { t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return c; }
function rod(a, b, r, mat, p, seg = 8) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const m = cyl(r, r, A.distanceTo(B), mat, 0, 0, 0, p, seg); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return m; }
function prism(pts, d, mat, p, bevel = 0.02) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));   // side profile (x, y) extruded along z, centred
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -(d - 2 * bevel) / 2); return add(new THREE.Mesh(g, mat), 0, 0, 0, p); }

// ---------------- painted textures ----------------
function cedarTex({ base = '#c8743a', seed = 11, n = 16 } = {}) {   // horizontal cedar boards, warm and varied
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed), ph = h / n; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { let xs = 0; while (xs < w) { const x1 = Math.min(w, xs + w * (0.3 + r() * 0.5)); x.fillStyle = shade(base, 0.82 + r() * 0.3, r() * 10); x.fillRect(xs, i * ph, x1 - xs, ph);
        for (let g = 0; g < 7; g++) { const yy = i * ph + 3 + r() * (ph - 6); x.strokeStyle = r() < 0.7 ? `rgba(90,40,14,${0.08 + r() * 0.1})` : `rgba(255,220,170,${0.06 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(xs, yy); x.bezierCurveTo(xs + (x1 - xs) * 0.3, yy + (r() - 0.5) * 6, xs + (x1 - xs) * 0.7, yy + (r() - 0.5) * 6, x1, yy); x.stroke(); }
        x.fillStyle = 'rgba(40,16,4,.7)'; x.fillRect(x1 - 2, i * ph, 3, ph); xs = x1; }
      x.fillStyle = 'rgba(255,230,190,.18)'; x.fillRect(0, i * ph + 3, w, 4); x.fillStyle = 'rgba(30,10,2,.75)'; x.fillRect(0, i * ph + ph - 6, w, 6); hx.fillStyle = '#303030'; hx.fillRect(0, i * ph + ph - 6, w, 6); } }, { strength: 2.4 }); }
function stoneTex({ base = '#b8ad9c', seed = 13 } = {}) {   // stacked ledgestone
  return K.paint(THREE, 1024, 1024, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#4a4038'; x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h); let y = 0;
    while (y < h) { const rh = 26 + r() * 46; let xx = -r() * 80; while (xx < w) { const sw = 80 + r() * 200; const c = shade(['#c8bba6', '#a89a86', '#d8ccb4', '#9a8c7a', '#b8a088'][Math.floor(r() * 5)], 0.9 + r() * 0.2);
        x.fillStyle = c; x.beginPath(); x.roundRect(xx + 3, y + 3, sw - 6, rh - 6, 6); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(xx + 6, y + 5, sw - 12, 4);
        hx.fillStyle = `rgb(${150 + r() * 80},0,0)`; hx.beginPath(); hx.roundRect(xx + 3, y + 3, sw - 6, rh - 6, 6); hx.fill(); xx += sw; } y += rh; }
    K.blotch(x, w, h, r, 60, ['rgb(60,50,40)', 'rgb(255,250,240)'], 0.04, 0.08, 20, 60); }, { strength: 2.6 }); }
function paverTex({ base = '#cfc4b2', seed = 15 } = {}) {   // large-format concrete pavers
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#8a8070'; x.fillRect(0, 0, w, h); hx.fillStyle = '#303030'; hx.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const X = i * 256 + (j % 2) * 128, Y = j * 128; for (const ox of [0, -512]) { x.fillStyle = shade(base, 0.9 + r() * 0.14); x.fillRect(X + ox + 3, Y + 3, 250, 122); hx.fillStyle = '#b0b0b0'; hx.fillRect(X + ox + 3, Y + 3, 250, 122); } }
    K.blotch(x, w, h, r, 80, ['rgb(90,80,70)', 'rgb(255,255,250)'], 0.03, 0.07, 10, 50); }, { strength: 1.6 }); }
function grassTex({ base = '#4caa38', seed = 7 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    K.blotch(x, w, h, r, 120, ['rgb(40,110,30)', 'rgb(170,225,90)', 'rgb(200,170,60)'], 0.06, 0.12, 20, 90);
    for (let i = 0; i < 5000; i++) { const px = r() * w, py = r() * h, l = 5 + r() * 8; x.strokeStyle = r() < 0.5 ? 'rgba(190,240,110,.25)' : 'rgba(20,70,20,.25)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - l); x.stroke(); } }, { strength: 1.2 }); }
function asphaltTex({ seed = 5 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = '#5a5c66'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 160, ['rgb(40,40,46)', 'rgb(140,140,150)'], 0.03, 0.08, 20, 120);
    for (let i = 0; i < 4000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.4)`; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.0 }); }
function woodPanelTex({ base = '#7a4a2a', seed = 10 } = {}) {   // raised-panel wainscot (007)
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '40,20,10' : '255,220,180'},${0.05 + r() * 0.07})`; x.lineWidth = 1 + r() * 2; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 20, w * 0.6, y + (r() - 0.5) * 20, w, y + (r() - 0.5) * 10); x.stroke(); }
    const m = 40; for (const [X, Y, Wd, Ht] of [[m, m, w / 2 - 1.5 * m, h - 2 * m], [w / 2 + m / 2, m, w / 2 - 1.5 * m, h - 2 * m]]) {
      x.strokeStyle = 'rgba(30,15,5,.55)'; x.lineWidth = 6; x.strokeRect(X, Y, Wd, Ht); x.strokeStyle = 'rgba(255,220,170,.25)'; x.lineWidth = 3; x.strokeRect(X + 8, Y + 8, Wd - 16, Ht - 16);
      hx.fillStyle = '#a0a0a0'; hx.fillRect(X, Y, Wd, Ht); hx.fillStyle = '#c8c8c8'; hx.fillRect(X + 14, Y + 14, Wd - 28, Ht - 28); } }, { strength: 2.0 }); }
function plasterTex({ base = '#efe2c8', seed = 8 } = {}) { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(170,140,100)', 'rgb(255,255,250)'], 0.012, 0.025, 30, 110); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '120,90,60' : '255,255,255'},.05)`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.6 }); }
function carpetTex() { return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(74); x.fillStyle = '#1f4a78'; x.fillRect(0, 0, w, h);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 128 + 64, cy = j * 128 + 64; x.strokeStyle = 'rgba(230,190,90,.55)'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 40, cy); x.lineTo(cx, cy + 40); x.lineTo(cx - 40, cy); x.closePath(); x.stroke();
    x.fillStyle = '#c8303a'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); x.fillStyle = 'rgba(230,190,90,.5)'; for (const [a, b] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { x.beginPath(); x.arc(i * 128 + a, j * 128 + b, 5, 0, 7); x.fill(); } }
  for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.4 }); }

// the warm interior seen through the big living-room glass: walls, art, shelves, a lamp, a pendant
function interiorTex() { return canvasTex(1536, 768, (x, W, H) => { const r = rng(301);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd89a'); g.addColorStop(0.75, '#f6b870'); g.addColorStop(1, '#c87a3a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // wood slat feature wall on the right, shelves with books and vases
  for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#b8662a' : '#c8763a'; x.fillRect(W * 0.72 + i * 16, 0, 12, H * 0.86); }
  for (const yy of [0.22, 0.42, 0.62]) { x.fillStyle = '#5a2e14'; x.fillRect(W * 0.04, H * yy, W * 0.22, 10); let u = W * 0.05; while (u < W * 0.24) { const bw = 10 + r() * 16, bh = 40 + r() * 40; x.fillStyle = ['#e8453a', '#2a6ad8', '#3cb84a', '#f2b632', '#f4ece0', '#1aa8b8'][Math.floor(r() * 6)]; x.fillRect(u, H * yy - bh, bw, bh); u += bw + 3; if (r() < 0.15) { x.fillStyle = '#f4f0e8'; x.beginPath(); x.ellipse(u + 14, H * yy - 26, 14, 26, 0, 0, 7); x.fill(); u += 34; } } }
  // big abstract painting
  x.fillStyle = '#2a1a10'; x.fillRect(W * 0.34 - 8, H * 0.12 - 8, W * 0.26 + 16, H * 0.36 + 16); x.fillStyle = '#f4ead8'; x.fillRect(W * 0.34, H * 0.12, W * 0.26, H * 0.36);
  for (const [c, a, b, rr] of [['#ff5a3a', 0.4, 0.25, 70], ['#2a7ae8', 0.5, 0.33, 90], ['#ffc21a', 0.56, 0.22, 50], ['#18b4a0', 0.43, 0.38, 46]]) { x.fillStyle = c; x.beginPath(); x.arc(W * a, H * b, rr, 0, 7); x.fill(); }
  // floor and rug, sofa back, coffee table
  x.fillStyle = '#8a4a20'; x.fillRect(0, H * 0.86, W, H * 0.14); x.fillStyle = '#e8dcc8'; x.fillRect(W * 0.2, H * 0.9, W * 0.5, H * 0.1);
  x.fillStyle = '#3a5a8a'; x.beginPath(); x.roundRect(W * 0.28, H * 0.62, W * 0.4, H * 0.26, 24); x.fill(); x.fillStyle = '#4a6a9a'; for (let i = 0; i < 3; i++) { x.beginPath(); x.roundRect(W * 0.295 + i * W * 0.125, H * 0.66, W * 0.115, H * 0.12, 18); x.fill(); }
  x.fillStyle = '#ffb030'; x.beginPath(); x.roundRect(W * 0.31, H * 0.64, 70, 60, 14); x.fill(); x.fillStyle = '#ff6a4a'; x.beginPath(); x.roundRect(W * 0.6, H * 0.64, 70, 60, 14); x.fill();
  // floor lamp glow
  x.fillStyle = '#2a1a10'; x.fillRect(W * 0.12, H * 0.32, 8, H * 0.56); const lg = x.createRadialGradient(W * 0.12, H * 0.3, 10, W * 0.12, H * 0.3, 260); lg.addColorStop(0, 'rgba(255,250,220,.95)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = lg; x.fillRect(0, 0, W * 0.4, H * 0.8);
  x.fillStyle = '#fff4d8'; x.beginPath(); x.moveTo(W * 0.12 - 50, H * 0.33); x.lineTo(W * 0.12 + 50, H * 0.33); x.lineTo(W * 0.12 + 34, H * 0.24); x.lineTo(W * 0.12 - 34, H * 0.24); x.fill();
  // a big TV and pendant lights
  x.fillStyle = '#14161c'; x.fillRect(W * 0.8, H * 0.3, W * 0.15, H * 0.2); const tg = x.createLinearGradient(W * 0.8, H * 0.3, W * 0.95, H * 0.5); tg.addColorStop(0, '#3a8aff'); tg.addColorStop(1, '#7a3aff'); x.fillStyle = tg; x.fillRect(W * 0.805, H * 0.31, W * 0.14, H * 0.18);
  for (const a of [0.42, 0.52, 0.62]) { x.strokeStyle = '#2a1a10'; x.lineWidth = 3; x.beginPath(); x.moveTo(W * a, 0); x.lineTo(W * a, H * 0.08); x.stroke(); const pg = x.createRadialGradient(W * a, H * 0.1, 4, W * a, H * 0.1, 80); pg.addColorStop(0, 'rgba(255,255,230,1)'); pg.addColorStop(1, 'rgba(255,230,160,0)'); x.fillStyle = pg; x.fillRect(W * a - 80, 0, 160, 180); x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(W * a, H * 0.1, 18, 0, 7); x.fill(); }
  const v = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,20,0,.35)'); x.fillStyle = v; x.fillRect(0, 0, W, H); }); }
function bedroomTex(seed = 5) { return canvasTex(1024, 384, (x, W, H) => { const r = rng(seed); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe0a8'); g.addColorStop(1, '#e89a5a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#f4f0ea'; x.beginPath(); x.roundRect(W * 0.3, H * 0.55, W * 0.4, H * 0.3, 12); x.fill(); x.fillStyle = '#3a6ad8'; x.fillRect(W * 0.3, H * 0.7, W * 0.4, H * 0.15); x.fillStyle = '#6a3a1a'; x.fillRect(W * 0.28, H * 0.35, W * 0.44, H * 0.22);
  for (const a of [0.2, 0.8]) { x.fillStyle = '#6a3a1a'; x.fillRect(W * a - 30, H * 0.6, 60, H * 0.3); const lg = x.createRadialGradient(W * a, H * 0.5, 4, W * a, H * 0.5, 120); lg.addColorStop(0, 'rgba(255,250,220,1)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = lg; x.fillRect(W * a - 120, H * 0.2, 240, 200); }
  for (let i = 0; i < 5; i++) { x.fillStyle = ['#ff6a4a', '#18b4a0', '#ffc21a'][i % 3]; x.fillRect(W * (0.05 + i * 0.03), H * 0.2, 20, 40 + r() * 30); } }); }

// ---------------- reusable props ----------------
function pine(p, x, y, z, s = 1, seed = 1) { const r = rng(seed), g = grp(p, x, y, z); g.scale.setScalar(s);   // tall Georgia pine: bare trunk, stacked angular crown
  const bark = std('#7a4a2e', { roughness: 0.95 }); cyl(0.14, 0.24, 7.0, bark, 0, 3.5, 0, g, 7);
  const cols = ['#2f8a3e', '#3a9a44', '#26783a', '#4aa84a']; for (let i = 0; i < 4; i++) { const rr = 1.9 - i * 0.38 + r() * 0.2, hh = 2.2 - i * 0.15; const c = add(new THREE.Mesh(new THREE.ConeGeometry(rr, hh, 7), toonMat(cols[Math.floor(r() * 4)], 0.12)), (r() - 0.5) * 0.2, 5.4 + i * 1.15, (r() - 0.5) * 0.2, g); c.rotation.y = r() * 3; }
  ink(g, 0.025); return g; }
function maple(p, x, y, z, s = 1, seed = 1, cols = ['#ff7a1a', '#e8402a', '#ffb01a', '#ff9a2a']) { const r = rng(seed), g = grp(p, x, y, z); g.scale.setScalar(s); const bark = std('#5a3a28', { roughness: 0.95 });
  cyl(0.16, 0.26, 3.2, bark, 0, 1.6, 0, g, 8); for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); const b = cyl(0.06, 0.11, 1.8, bark, Math.cos(a) * 0.4, 3.4, Math.sin(a) * 0.4, g, 6); b.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, rr = r() * 1.6, yy = 3.8 + r() * 2.2 - rr * 0.3, sz = 0.6 + r() * 0.5; const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(sz, 1), toonMat(cols[Math.floor(r() * cols.length)], 0.14)), Math.cos(a) * rr, yy, Math.sin(a) * rr, g); m.scale.y = 0.85; m.rotation.set(r(), r(), r()); }
  ink(g, 0.022); return g; }
function shrub(p, x, y, z, s = 1, seed = 1, col = '#2f8a3e') { const r = rng(seed), g = grp(p, x, y, z); g.scale.setScalar(s);
  for (let i = 0; i < 5; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.4 + r() * 0.25, 0), toonMat(shade(col, 0.85 + r() * 0.3), 0.1)), (r() - 0.5) * 0.9, 0.35 + r() * 0.25, (r() - 0.5) * 0.6, g); m.rotation.set(r(), r(), r()); }
  ink(g, 0.012); return g; }
function planterBox(p, x, y, z, w, col = '#2a2c30', flowers = ['#ff5a7a', '#ffd23a', '#ffffff']) { const g = grp(p, x, y, z); box(w, 0.55, 0.5, std(col, { roughness: 0.5 }), 0, 0.275, 0, g, 0.03); box(w - 0.08, 0.04, 0.42, std('#4a3020', { roughness: 1 }), 0, 0.54, 0, g, 0.01); const r = rng(Math.round(x * 13 + z * 7));
  for (let i = 0; i < Math.round(w * 6); i++) { const px = (r() - 0.5) * (w - 0.2), pz = (r() - 0.5) * 0.3; const st = cyl(0.012, 0.012, 0.3, std('#3a8a3a'), px, 0.68, pz, g, 5); st.castShadow = false; sph(0.06 + r() * 0.03, toonMat(flowers[i % flowers.length], 0.2), px, 0.84, pz, g, 8, 6); }
  for (let i = 0; i < 4; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), toonMat('#3a9a44', 0.1)), (i / 3 - 0.5) * (w - 0.3), 0.62, 0, g); m.scale.y = 0.7; }
  ink(g, 0.008); return g; }
function lantern(set, p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); const blk = std('#1a1c22', { roughness: 0.4, metalness: 0.4 });   // modern wall sconce: a black box with a warm glowing slot
  box(0.16, 0.42, 0.14, blk, 0, 0, 0.07, g, 0.02); const gl = box(0.1, 0.32, 0.02, glowMat('#ffd890', 2.2), 0, 0, 0.145, g, 0.005); gl.castShadow = false; pointLight(set, '#ffc878', 2.6, 6, 0, 0, 0.5, g); ink(g, 0.006); return g; }
function pathLight(set, p, x, z, light = false) { const g = grp(p, x, 0, z); const blk = std('#1e2026', { roughness: 0.4, metalness: 0.4 }); cyl(0.05, 0.05, 0.5, blk, 0, 0.25, 0, g, 8); cyl(0.11, 0.11, 0.05, blk, 0, 0.56, 0, g, 12);
  const gl = cyl(0.08, 0.08, 0.08, glowMat('#ffe0a0', 2.0), 0, 0.5, 0, g, 12); gl.castShadow = false; if (light) pointLight(set, '#ffcf8a', 1.0, 3.5, 0, 0.6, 0, g); ink(g, 0.006); return g; }
function chairAd(p, x, y, z, ry, col) { const g = grp(p, x, y, z, ry); const m = std(col, { roughness: 0.55 });   // Adirondack chair
  for (let i = 0; i < 5; i++) { const b = box(0.1, 0.9, 0.03, m, -0.24 + i * 0.12, 0.72, -0.25, g, 0.01); b.rotation.x = -0.35; }
  box(0.62, 0.04, 0.5, m, 0, 0.36, 0.02, g, 0.01); for (const s of [-1, 1]) { box(0.14, 0.03, 0.7, m, s * 0.36, 0.62, 0.05, g, 0.01); box(0.05, 0.6, 0.05, m, s * 0.33, 0.3, 0.32, g, 0.01); box(0.05, 0.4, 0.05, m, s * 0.3, 0.2, -0.2, g, 0.01); }
  ink(g, 0.006); return g; }
function mailbox(p, x, z, ry) { const g = grp(p, x, 0, z, ry); box(0.1, 1.05, 0.1, std('#2a2c30'), 0, 0.52, 0, g, 0.01); const b = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.36, 4, 12), std('#1a1c22', { roughness: 0.35, metalness: 0.4 })), 0, 1.15, 0, g); b.rotation.x = Math.PI / 2;
  box(0.03, 0.18, 0.05, std('#e8302a'), 0.18, 1.24, -0.12, g, 0.005); ink(g, 0.008); return g; }
function motorboat(p, x, y, z, ry) { const g = grp(p, x, y, z, ry); const hl = std('#f4f6f8', { roughness: 0.35 }), st = std('#1e6ad8', { roughness: 0.4 });   // small runabout, bow +x
  prism([[-2.3, 0.1], [1.4, 0.1], [2.6, 0.7], [2.5, 0.9], [-2.3, 0.85]], 1.9, hl, g, 0.08); box(4.6, 0.12, 1.96, st, -0.1, 0.55, 0, g, 0.04);
  box(3.0, 0.08, 1.6, std('#e8dcc8', { roughness: 0.8 }), -0.6, 0.9, 0, g, 0.02); box(0.8, 0.5, 0.7, std('#e8e2d6'), -1.6, 1.15, 0, g, 0.06); box(0.6, 0.55, 0.6, std('#e8e2d6'), 0.1, 1.15, 0.4, g, 0.06);
  const ws = box(0.06, 0.4, 1.4, std('#9ad0ff', { roughness: 0.05, metalness: 0.3 }), 0.8, 1.15, 0, g, 0.01); ws.rotation.z = 0.5; box(0.4, 0.7, 0.36, std('#2a2c30'), -2.45, 0.7, 0, g, 0.05); ink(g, 0.012); return g; }
function kayak(p, x, y, z, ry, col = '#ffb01a') { const g = grp(p, x, y, z, ry); const k = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 2.6, 4, 12), std(col, { roughness: 0.4 })), 0, 0, 0, g); k.rotation.z = Math.PI / 2; k.scale.set(0.6, 1, 0.9);
  const c = add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 16), std('#1a1c22')), 0, 0.16, 0, g); c.rotation.x = Math.PI / 2; c.scale.set(1.6, 1, 1); ink(g, 0.008); return g; }
function securityCam(p, x, y, z, ry) { const g = grp(p, x, y, z, ry); const w = std('#f4f4f2', { roughness: 0.4 }); box(0.1, 0.12, 0.06, w, 0, 0, 0.03, g, 0.02); const b = box(0.12, 0.12, 0.28, w, 0, -0.05, 0.2, g, 0.04); b.rotation.x = 0.35;
  cyl(0.04, 0.04, 0.02, std('#1a1c22'), 0, -0.1, 0.34, g, 10).rotation.x = Math.PI / 2 + 0.35; sph(0.012, glowMat('#ff3030', 2), 0.04, -0.03, 0.33, g, 6, 4); ink(g, 0.005); return g; }

// instanced forest of stylised pines (trunks + crowns), heights from hf(x, z)
function forest(p, pts, hf, seed = 1, s0 = 0.9, s1 = 1.5) { const r = rng(seed), n = pts.length;
  const tG = new THREE.CylinderGeometry(0.16, 0.3, 7, 6).translate(0, 3.5, 0);
  const cG = mergeGeometries([0, 1, 2].map(i => new THREE.ConeGeometry(2.0 - i * 0.45, 2.6, 7).translate(0, 5.6 + i * 1.3, 0)));
  const tM = new THREE.InstancedMesh(tG, std('#6a4028', { roughness: 0.95 }), n), cM = new THREE.InstancedMesh(cG, toonMat('#ffffff', 0.12), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); const cols = ['#2f8a3e', '#3a9a44', '#26783a', '#4aa84a', '#1f6a34'];
  pts.forEach(([x, z], i) => { const s = s0 + r() * (s1 - s0); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); m4.compose(new THREE.Vector3(x, hf(x, z) - 0.2, z), q, new THREE.Vector3(s, s * (0.9 + r() * 0.3), s)); tM.setMatrixAt(i, m4); cM.setMatrixAt(i, m4); cM.setColorAt(i, col.set(cols[Math.floor(r() * cols.length)])); });
  for (const m of [tM, cM]) { m.castShadow = m.receiveShadow = true; m.userData.noInk = true; m.frustumCulled = false; p.add(m); } return [tM, cM]; }

// ---------------- the supercar (generic low wedge; front +x, ground y = 0; no badge) ----------------
export function lambo(THREE_, o = {}) { if (THREE_) THREE = THREE_;
  const g = new THREE.Group(); g.userData.name = 'lambo'; const body = o.color || '#8cf000';
  const L = 4.7, Wd = 2.02, paint = new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.25, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 }); paint.userData.env = 1.6;
  const blk = std('#121318', { roughness: 0.45 }), carbon = std('#22242a', { roughness: 0.35, metalness: 0.3 }), glass = std('#101a28', { roughness: 0.04, metalness: 0.75, envMapIntensity: 2.2 }); glass.userData.env = 2.2;
  const ext = (pts, w) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -w / 2); };
  const RW = -1.42, FW = 1.36, wr = 0.37;
  // body side profile with hexagonal wheel arches cut into the bottom edge
  const prof = [[2.30, 0.22], [1.86, 0.20], [1.83, 0.58], [1.62, 0.79], [1.10, 0.79], [0.88, 0.58], [0.85, 0.20], [-0.93, 0.20], [-0.96, 0.60], [-1.18, 0.81], [-1.70, 0.81], [-1.92, 0.60], [-1.95, 0.22],
    [-2.32, 0.30], [-2.40, 0.62], [-2.30, 0.93], [-1.75, 0.97], [-0.9, 0.99], [0.62, 0.92], [1.2, 0.84], [2.18, 0.58], [2.38, 0.38]];
  add(new THREE.Mesh(ext(prof, Wd - 0.12), paint), 0, 0, 0, g);
  // cabin: a long low canopy, windscreen nearly flat, roof and engine-cover louvres
  const cab = [[0.98, 0.86], [-0.02, 1.15], [-0.72, 1.16], [-1.78, 0.96], [-1.6, 0.9], [0.9, 0.86]];
  add(new THREE.Mesh(ext(cab, Wd - 0.56), paint), 0, 0, 0, g);
  const wsh = [[0.88, 0.9], [0.0, 1.11], [-0.66, 1.12], [-1.05, 1.02], [-0.98, 0.92]];   // side window (dark glass) each side
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); wsh.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b))); const m = add(new THREE.Mesh(new THREE.ShapeGeometry(sh), glass), 0, 0, s * ((Wd - 0.56) / 2 + 0.065), g); if (s < 0) { m.rotation.y = Math.PI; m.scale.x = -1; } m.castShadow = false; }
  const wsLen = Math.hypot(1.0, 0.29), wsTilt = Math.atan2(1.0, 0.29); const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.66, wsLen - 0.1), glass), 0.48, 1.035, 0, g); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-wsTilt); ws.castShadow = false;
  for (let i = 0; i < 5; i++) { const lv = box(0.06, 0.03, Wd - 0.8, blk, -1.05 - i * 0.14, 1.06 - i * 0.025, 0, g, 0.008); lv.rotation.z = 0.18; }   // engine louvres
  // side intakes (black triangles behind the doors) and a crease strip; sills
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); [[-0.2, 0.42], [-0.9, 0.46], [-0.9, 0.86], [-0.55, 0.9]].forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
    const m = add(new THREE.Mesh(new THREE.ShapeGeometry(sh), blk), 0, 0, s * (Wd / 2 + 0.002), g); if (s < 0) { m.rotation.y = Math.PI; m.scale.x = -1; } m.castShadow = false;
    box(1.7, 0.05, 0.03, blk, -0.05, 0.27, s * (Wd / 2 - 0.0), g, 0.01); const cr = box(1.4, 0.022, 0.02, carbon, 0.2, 0.62, s * (Wd / 2 + 0.005), g, 0.005); cr.rotation.z = -0.06;
    box(0.2, 0.08, 0.16, paint, 0.75, 0.98, s * (Wd / 2 - 0.12), g, 0.03);   // mirror
    box(0.05, 0.3, 0.02, carbon, 0.55, 0.62, s * (Wd / 2 + 0.006), g, 0.005); }   // door seam
  // wheel wells, tyres, black Y-spoke rims with coloured calipers
  for (const wx of [RW, FW]) for (const s of [-1, 1]) { box(1.0, 0.62, 0.45, blk, wx, 0.5, s * (Wd / 2 - 0.3), g, 0.04);
    const W = grp(g, wx, wr, s * (Wd / 2 - 0.16)); const ty = cyl(wr, wr, 0.3, std('#16161a', { roughness: 0.85 }), 0, 0, 0, W, 28); ty.rotation.x = Math.PI / 2;
    const rim = cyl(wr * 0.7, wr * 0.7, 0.31, std('#1e2026', { metalness: 0.7, roughness: 0.25 }), 0, 0, 0, W, 24); rim.rotation.x = Math.PI / 2;
    const face = grp(W, 0, 0, s * 0.158); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const sp = box(0.05, wr * 0.62, 0.02, std('#3a3e48', { metalness: 0.85, roughness: 0.2 }), Math.cos(a) * wr * 0.3, Math.sin(a) * wr * 0.3, 0, face, 0.008); sp.rotation.z = a - Math.PI / 2; }
    cyl(0.06, 0.06, 0.03, std('#d8dce2', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0.005 * s, face, 10).rotation.x = Math.PI / 2;
    box(0.16, 0.14, 0.05, std(o.caliper || '#ffcf1a', { roughness: 0.4 }), 0.16, 0.12, -s * 0.03, face, 0.02); }
  // nose: black splitter, three dark intakes, Y headlights
  box(0.5, 0.05, Wd - 0.1, carbon, 2.15, 0.17, 0, g, 0.02);
  for (const z of [-0.62, 0, 0.62]) { const it = box(0.06, 0.14, z ? 0.48 : 0.6, blk, 2.36, 0.33, z, g, 0.02); it.rotation.z = 0.35; }
  const head = glowMat('#f4faff', 2.0); for (const s of [-1, 1]) { const a = box(0.42, 0.035, 0.06, head, 2.06, 0.66, s * (Wd / 2 - 0.3), g, 0.01); a.rotation.z = -0.48; const b = box(0.06, 0.035, 0.3, head, 1.95, 0.72, s * (Wd / 2 - 0.42), g, 0.01); b.rotation.y = s * 0.5; a.castShadow = b.castShadow = false;
    box(0.4, 0.1, 0.3, glass, 2.0, 0.66, s * (Wd / 2 - 0.38), g, 0.03).rotation.z = -0.48; }
  // tail: black grille, thin Y tail lights, quad hexagonal exhausts, ducktail
  box(0.05, 0.36, Wd - 0.4, blk, -2.38, 0.6, 0, g, 0.02); for (let i = 0; i < 5; i++) box(0.06, 0.02, Wd - 0.5, carbon, -2.4, 0.46 + i * 0.07, 0, g, 0.005);
  const tail = glowMat('#ff2418', 2.0); for (const s of [-1, 1]) { const t1 = box(0.04, 0.04, 0.5, tail, -2.36, 0.86, s * (Wd / 2 - 0.35), g, 0.01); const t2 = box(0.04, 0.2, 0.04, tail, -2.37, 0.74, s * (Wd / 2 - 0.12), g, 0.01); t1.castShadow = t2.castShadow = false; }
  for (const z of [-0.14, 0.14]) { const e = cyl(0.07, 0.07, 0.14, std('#c8ccd2', { metalness: 0.9, roughness: 0.25 }), -2.4, 0.36, z, g, 6); e.rotation.z = Math.PI / 2; const e2 = cyl(0.05, 0.05, 0.15, blk, -2.41, 0.36, z, g, 6); e2.rotation.z = Math.PI / 2; }
  prism([[-2.42, 0.93], [-2.18, 0.95], [-2.12, 1.0], [-2.5, 1.02]], Wd - 0.3, paint, g, 0.015);
  ink(g, 0.011); g.traverse(m => { if (m.isMesh && m.userData.ink) m.castShadow = false; });
  g.userData.dims = { L, W: Wd, roof: 1.17 }; return g; }

// ---------------- cars: local police cruiser (white + blue, light bar) / unmarked federal (dark, hidden lights) ----------------
const PLATE = (seed) => canvasTex(256, 128, (x, W, H) => { const r = rng(seed); x.fillStyle = '#f8f8f4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#1e3a8a'; x.lineWidth = 6; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#1e3a8a'; x.font = '800 58px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = 'ABCDEFGHJKLMNPRSTVWXYZ'; x.fillText(L[Math.floor(r() * 22)] + L[Math.floor(r() * 22)] + L[Math.floor(r() * 22)] + ' ' + Math.floor(r() * 9) + Math.floor(r() * 9) + Math.floor(r() * 9) + Math.floor(r() * 9), W / 2, H / 2 + 6); });
const CARS = { sedan: { L: 5.0, W: 1.9, hgt: 0.94, roof: 1.48, wr: 0.36, rs: 0.72, ws: 0.92, c1o: 1.3, trunk: 0.9 }, suv: { L: 5.3, W: 2.04, hgt: 1.16, roof: 1.95, wr: 0.42, rs: 0.1, ws: 0.6, c1o: 1.5, trunk: 0.12 } };
export function car(o = {}) { if (o.THREE) THREE = o.THREE;
  const g = new THREE.Group(), police = !!o.police, fed = !!o.unmarked && !police, type = o.type || (fed ? 'suv' : 'sedan'), seed = o.seed || (fed ? 77 : police ? 31 : 7), C = CARS[type];
  const L = C.L, Wd = C.W, hgt = C.hgt, roof = C.roof, base = C.wr * 0.85, body = o.color || (fed ? '#1e2128' : police ? '#f6f7f9' : '#c8302a');
  const ext = (sh, w) => new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 12 }).translate(0, 0, -w / 2);
  const paintM = new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.3, metalness: fed ? 0.35 : 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: fed ? 2.0 : 1.2 }), dark = std('#1a1c22', { roughness: 0.5 }), trim = std(fed ? '#0c0c10' : '#202228', { roughness: 0.45 }), chrome = std('#d8dce2', { metalness: 0.9, roughness: 0.2 });
  const roofM = police ? std('#f6f7f9', { roughness: 0.3 }) : paintM;
  const prof = new THREE.Shape(); prof.moveTo(-L / 2, base); prof.lineTo(-L / 2, hgt - 0.06); prof.quadraticCurveTo(-L / 2 + 0.04, hgt + 0.04, -L / 2 + 0.3, hgt + 0.04); prof.lineTo(L / 2 - 1.0, hgt + 0.02);
  if (type === 'suv') prof.quadraticCurveTo(L / 2 - 0.05, hgt + 0.0, L / 2, hgt - 0.12); else prof.quadraticCurveTo(L / 2 - 0.1, hgt - 0.04, L / 2, hgt - 0.26); prof.lineTo(L / 2, base); prof.closePath();
  add(new THREE.Mesh(ext(prof, Wd - 0.16), paintM), 0, 0, 0, g);
  const rs = C.rs, c0 = -L / 2 + C.trunk, c1 = L / 2 - C.c1o, wsRun = C.ws;
  const cb = new THREE.Shape(); cb.moveTo(c0, hgt); cb.lineTo(c0 + rs, roof); cb.lineTo(c1 - wsRun, roof); cb.lineTo(c1, hgt); cb.closePath(); add(new THREE.Mesh(ext(cb, Wd - 0.36), roofM), 0, 0, 0, g);
  const glass = std(fed ? '#121c2a' : '#1e2c44', { roughness: 0.04, metalness: 0.7, envMapIntensity: 2.0 }); glass.userData.env = 2.0;
  const wsh = new THREE.Shape(); wsh.moveTo(c0 + 0.1, hgt + 0.08); wsh.lineTo(c0 + rs + 0.06, roof - 0.08); wsh.lineTo(c1 - wsRun - 0.04, roof - 0.08); wsh.lineTo(c1 - 0.12, hgt + 0.08); wsh.closePath();
  for (const s of [-1, 1]) { const m = add(new THREE.Mesh(new THREE.ShapeGeometry(wsh), glass), 0, 0, s * (Wd / 2 - 0.07), g); if (s < 0) m.rotation.y = Math.PI, m.scale.x = -1;
    const pil = type === 'sedan' ? [(c0 + c1) / 2 - 0.05] : [(c0 + c1) / 2 + 0.25, c0 + 0.95]; for (const px of pil) box(0.1, roof - hgt - 0.06, 0.02, trim, px, (roof + hgt) / 2, s * (Wd / 2 - 0.055), g, 0); }
  const wsLen = Math.hypot(wsRun, roof - hgt), wsTilt = Math.atan2(wsRun, roof - hgt);
  const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, wsLen - 0.06), glass), c1 - wsRun / 2 + 0.02, (hgt + roof) / 2, 0, g); ws.rotation.set(0, Math.PI / 2, 0); ws.rotateX(-wsTilt);
  const rLen = Math.hypot(rs, roof - hgt), rTilt = Math.atan2(rs, roof - hgt);
  const bw = add(new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.5, rLen - 0.1), glass), c0 + rs / 2 - 0.02, (hgt + roof) / 2 + 0.02, 0, g); bw.rotation.set(0, -Math.PI / 2, 0); bw.rotateX(-rTilt);
  const wr = C.wr; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wx = sx * (L / 2 - (type === 'suv' ? 0.95 : 0.88)), wz = sz * (Wd / 2 - 0.15);
    const tyre = cyl(wr, wr, 0.27, std('#18181c', { roughness: 0.85 }), wx, wr, wz, g, 24); tyre.rotation.x = Math.PI / 2;
    const rim = cyl(wr * 0.62, wr * 0.62, 0.28, fed || police ? std('#3a3e46', { metalness: 0.8, roughness: 0.3 }) : chrome, wx, wr, wz, g, 20); rim.rotation.x = Math.PI / 2;
    const hub = cyl(0.06, 0.06, 0.3, dark, wx, wr, wz, g, 10); hub.rotation.x = Math.PI / 2; add(new THREE.Mesh(new THREE.TorusGeometry(wr + 0.07, 0.05, 6, 16, Math.PI), trim), wx, wr + 0.01, sz * Wd / 2, g); }
  box(0.14, 0.28, Wd - 0.06, trim, L / 2 + 0.05, base + 0.12, 0, g, 0.06); box(0.14, 0.28, Wd - 0.06, trim, -L / 2 - 0.05, base + 0.12, 0, g, 0.06);
  const gH = type === 'suv' ? 0.36 : 0.16; box(0.06, gH, Wd * 0.56, std('#0c0c10', { metalness: 0.6, roughness: 0.3 }), L / 2 + 0.03, hgt - 0.12 - gH / 2, 0, g, 0.02);
  if (type === 'suv') for (let i = 0; i < 3; i++) box(0.07, 0.03, Wd * 0.54, fed ? std('#2a2c32', { metalness: 0.8, roughness: 0.25 }) : chrome, L / 2 + 0.05, hgt - 0.18 - i * 0.12, 0, g, 0.01);
  const head = glowMat('#fff6e0', 1.4), tail = glowMat('#ff2a1a', 1.2);
  for (const s of [-1, 1]) { box(0.06, 0.12, 0.36, head, L / 2 + 0.03, hgt - 0.16, s * (Wd / 2 - 0.26), g, 0.02).castShadow = false; box(0.06, type === 'suv' ? 0.4 : 0.18, 0.22, tail, -L / 2 - 0.03, hgt - 0.12, s * (Wd / 2 - 0.18), g, 0.02).castShadow = false;
    box(0.16, 0.12, 0.16, police ? std('#1a1c22') : paintM, c1 - 0.1, hgt + 0.12, s * (Wd / 2 + 0.05), g, 0.03);
    for (const dx of [-0.15, 0.8]) box(0.16, 0.035, 0.03, fed ? std('#2a2c32') : chrome, (c0 + c1) / 2 + dx - 0.45, hgt - 0.12, s * (Wd / 2 + 0.0), g, 0.01);
    if (type === 'suv') { box(L * 0.55, 0.04, 0.06, dark, (c0 + c1) / 2, roof + 0.05, s * (Wd / 2 - 0.3), g, 0.01); box(1.6, 0.06, 0.18, dark, -0.2, base + 0.05, s * (Wd / 2 + 0.05), g, 0.02); } }
  const seam = std('#202228', { roughness: 0.6 }); for (const s of [-1, 1]) for (const dx of [c1 + 0.05, (c0 + c1) / 2 + (type === 'suv' ? 0.25 : -0.05), type === 'suv' ? c0 + 0.95 : c0 + 0.05]) box(0.014, hgt - base - 0.12, 0.01, seam, dx, (hgt + base) / 2, s * (Wd / 2 + 0.002), g, 0);
  const pr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), std('#fff', { map: PLATE(seed), roughness: 0.4 })), -L / 2 - 0.125, base + 0.4, 0, g); pr.rotation.y = -Math.PI / 2;
  const lens = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.15 });
  if (police) {   // county-style livery (generic): navy lower doors, a blue swoosh, a gold star shield, POLICE; black push bar; roof light bar
    const liv = canvasTex(1024, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#1a2f7a'; x.beginPath(); x.moveTo(0, H * 0.5); x.lineTo(W, H * 0.34); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.fillStyle = '#2f7ae8'; x.beginPath(); x.moveTo(0, H * 0.42); x.lineTo(W, H * 0.26); x.lineTo(W, H * 0.32); x.lineTo(0, H * 0.48); x.fill();
      x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.26}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLICE', W * 0.5, H * 0.72);
      x.fillStyle = '#e8b830'; x.beginPath(); const cx = W * 0.18, cy = H * 0.2; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 13 : 30; x.lineTo(cx + Math.cos(a) * rr * 1.3, cy + Math.sin(a) * rr); } x.fill(); });
    const lm = new THREE.MeshStandardMaterial({ map: liv, transparent: true, roughness: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const s of [-1, 1]) { const d = add(new THREE.Mesh(new THREE.PlaneGeometry(L - 0.4, (hgt - base) + 0.02), lm), 0, (hgt + base) / 2, s * (Wd / 2 + 0.085), g); if (s < 0) d.rotation.y = Math.PI; d.castShadow = false; d.userData.noInk = true; }
    const bar = grp(g, (c0 + rs + c1 - wsRun) / 2, roof + 0.07, 0); box(0.34, 0.08, Wd - 0.3, std('#16171c', { roughness: 0.4 }), 0, 0, 0, bar, 0.03);
    const R1 = lens('#ff1a2a'), B1 = lens('#1a50ff'), R2 = lens('#ff1a2a'), B2 = lens('#1a50ff'), wht = lens('#ffffff');
    const seg = (Wd - 0.4) / 6; for (let i = 0; i < 6; i++) { const zc = -(Wd - 0.4) / 2 + seg * (i + 0.5); const m = i < 3 ? (i % 2 ? R2 : R1) : (i % 2 ? B2 : B1); const l = box(0.3, 0.11, seg - 0.03, m, 0, 0.08, zc, bar, 0.02); l.castShadow = false; }
    box(0.08, 0.06, 0.2, wht, 0.13, 0.08, 0, bar, 0.01).castShadow = false;
    for (const [z, m] of [[-0.5, R1], [0.5, B1]]) box(0.04, 0.05, 0.16, m, L / 2 + 0.11, hgt - 0.3, z, g, 0.01).castShadow = false;   // grille strobes
    const pbm = std('#141418', { roughness: 0.5 }); for (const s of [-1, 1]) box(0.08, 0.5, 0.08, pbm, L / 2 + 0.25, 0.65, s * 0.45, g, 0.02); box(0.08, 0.08, 1.1, pbm, L / 2 + 0.25, 0.88, 0, g, 0.02);
    const pR = new THREE.PointLight('#ff2a3a', 0, 26, 1.3), pB = new THREE.PointLight('#2a5aff', 0, 26, 1.3); pR.position.set(0, 0.5, -0.8); pB.position.set(0, 0.5, 0.8); bar.add(pR, pB);
    g.userData.bar = { R: [R1, R2], B: [B1, B2], pR, pB, ph: o.ph || 0, gain: 1.3 };
  } else if (fed) {   // hidden lights: red (left, -z) and blue (right, +z) in the grille, behind the windscreen, in the mirrors
    const gR = lens('#ff2030'), gB = lens('#2050ff'), dR = lens('#ff2030'), dB = lens('#2050ff');
    for (const [z, m] of [[-0.42, gR], [0.42, gB]]) for (const dy of [0, -0.13]) box(0.04, 0.06, 0.2, m, L / 2 + 0.085, hgt - 0.2 + dy, z, g, 0.01).castShadow = false;
    const dash = grp(g, c1 - wsRun + 0.12, roof - 0.12, 0); box(0.1, 0.07, 0.42, dR, 0, 0, -0.25, dash, 0.02).castShadow = false; box(0.1, 0.07, 0.42, dB, 0, 0, 0.25, dash, 0.02).castShadow = false;
    for (const s of [-1, 1]) box(0.06, 0.05, 0.12, s < 0 ? gR : gB, c1 - 0.1, hgt + 0.12, s * (Wd / 2 + 0.13), g, 0.01).castShadow = false;
    const pR = new THREE.PointLight('#ff2a3a', 0, 10, 1.4), pB = new THREE.PointLight('#2a5aff', 0, 10, 1.4); pR.position.set(L / 2 + 0.6, hgt, -0.6); pB.position.set(L / 2 + 0.6, hgt, 0.6); g.add(pR, pB);
    g.userData.bar = { R: [gR, dR], B: [gB, dB], pR, pB, ph: o.ph || 0, gain: 1 }; }
  ink(g, 0.012); g.traverse(m => { if (m.isMesh && m.userData.ink) m.castShadow = false; });
  g.traverse(m => { if (m.isMesh && m.material && m.material.envMapIntensity > 1) m.material.userData.env = m.material.envMapIntensity; });
  g.userData.dims = { L, W: Wd, roof }; return g; }
// pulse a car's lights (k = 0 off .. 1 on): smooth red / blue alternation, second set at double rate. No-op on plain cars.
export function flash(c, t, k = 1) { const b = c.userData.bar; if (!b) return; const a = 0.5 + 0.5 * Math.sin((t * 1.6 + b.ph) * Math.PI * 2), R = a ** 3, B = (1 - a) ** 3;
  const a2 = 0.5 + 0.5 * Math.sin((t * 3.2 + b.ph) * Math.PI * 2), r2 = a2 ** 4, b2 = (1 - a2) ** 4;
  b.R[0].emissiveIntensity = 0.15 + 8 * R * k; b.B[0].emissiveIntensity = 0.15 + 8 * B * k; b.R[1].emissiveIntensity = 0.15 + 7 * r2 * k; b.B[1].emissiveIntensity = 0.15 + 7 * b2 * k;
  b.pR.intensity = 14 * R * k * b.gain; b.pB.intensity = 16 * B * k * b.gain; }

// ---------------- 1. THE LAKE HOUSE (Georgia) ----------------
// House front wall z = 0 (faces +z), x -8.6 .. 3.6; garage x 3.6 .. 10.4 (door at z -0.45); porch deck x -2.2 .. 2.2, z 0 .. 2.0
// (top y 0.3) with steps to z 2.6; front door hinge x -0.55, z 0 (door.rotation.y > 0 opens inward). Driveway x 3.8 .. 10.2,
// z -0.5 .. 14; forecourt x -4.6 .. 10.2, z 8 .. 14 (cars can stop here); road z 24 .. 30. Lake to the -x side and behind
// (shore about x -15 at z 0, z -20 behind the house), dock from x -14 to -25 at z 4.
const SHORE = [[-14, 90], [-14.5, 20], [-15, 0], [-13, -14], [-8, -20], [6, -23], [30, -26], [90, -30]];
function shoreDist(x, z) { let best = 1e9, sg = 1; for (let i = 0; i < SHORE.length - 1; i++) { const [ax, az] = SHORE[i], [bx, bz] = SHORE[i + 1]; const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
    const u = clamp01(((x - ax) * dx + (z - az) * dz) / l2), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(x - px, z - pz); if (d < best) { best = d; sg = (dx * (z - az) - dz * (x - ax)) > 0 ? -1 : 1; } }
  return best * sg; }   // > 0 in the lake
export function groundH(x, z) { const d = shoreDist(x, z); if (d > 0) { const far = d > 170 ? Math.min(34, (d - 170) * 0.5) * (0.7 + 0.3 * Math.sin(x * 0.03) * Math.cos(z * 0.025)) : 0; return -1.1 * sstep(0, 6, d) + far; }
  const r = Math.hypot(x - 2, z - 2); return r < 40 ? 0 : (r - 40) * 0.04 * (0.6 + 0.4 * Math.sin(x * 0.05 + z * 0.03)); }

export function buildOutside(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'lakeHouse'; const U = g.userData;
  const T = { cedar: cedarTex(), cedarD: cedarTex({ base: '#a8582a', seed: 12, n: 20 }), stone: stoneTex(), pav: paverTex(), grass: grassTex(), asph: asphaltTex(), deck: K.planks(THREE, { base: '#b87a48', n: 10, seed: 81, nails: false, vary: 0.2 }) };
  const alu = std('#26282e', { roughness: 0.4, metalness: 0.5 }), white = std('#f2efe8', { roughness: 0.6 }), conc = std('#d8d2c4', { roughness: 0.85 });
  const clear = new THREE.MeshPhysicalMaterial({ color: '#bfe4ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false, envMapIntensity: 1.6 });
  // ---- ground: one big graded plane (finest near the house), lawn colour, darker lake bed under the water
  { const N = 220, half = 650; const geo = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2); const p = geo.attributes.position, uv = geo.attributes.uv; const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), 2.2) * half;
    const col = []; const cA = new THREE.Color('#ffffff'), cB = new THREE.Color('#7a8a5a'), cF = new THREE.Color('#c8d8a0'), tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)) + 2, z = f(p.getZ(i)) + 2, y = groundH(x, z); p.setXYZ(i, x, y, z); uv.setXY(i, x / 6, -z / 6); const d = shoreDist(x, z);
      tmp.copy(cA); if (d > -1.5 && d < 170) tmp.lerp(cB, sstep(-1.5, 3, d)); if (d > 170) tmp.copy(cF); col.push(tmp.r, tmp.g, tmp.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = add(new THREE.Mesh(geo, texM(T.grass, { vertexColors: true, roughness: 0.95 })), 0, 0, 0, g); m.castShadow = false; m.userData.noInk = true; m.frustumCulled = false; }
  // ---- lake water (calm, animated ripples) and a sandy-stone shore band
  const lake = K.makeSea(THREE, { size: 900, color: '#1f86c8', deep: '#0e4c9a', seed: 19 }); lake.position.set(-200, -0.5, -150); lake.userData.noInk = true; g.add(lake); lake.receiveShadow = true;
  { const r = rng(55); for (let i = 0; i < 60; i++) { const t = r(); const k = Math.floor(t * (SHORE.length - 2)); const [ax, az] = SHORE[k], [bx, bz] = SHORE[k + 1]; const u = r(); const x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (Math.hypot(x, z) > 60) continue;
      const s = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + r() * 0.5, 0), std(['#a89a86', '#c8bca8', '#8a7e70'][i % 3], { roughness: 0.9 })), x + (r() - 0.5) * 1.5, -0.45, z + (r() - 0.5) * 1.5, g); s.scale.y = 0.6; s.rotation.set(r(), r(), r()); } }
  // ---- driveway, forecourt, path, road
  const pavM = texM(rep(T.pav, 1, 1), { roughness: 0.75 });
  tbox(6.4, 0.06, 14.5, T.pav, 2.6, 7.0, 0.03, 6.75, g, { roughness: 0.75 }); tbox(5.8, 0.06, 6, T.pav, 2.6, -1.7, 0.031, 11, g, { roughness: 0.75 });
  tbox(3.6, 0.06, 10, T.pav, 2.6, 7.6, 0.029, 19, g, { roughness: 0.75 });
  for (let i = 0; i < 5; i++) { const s = box(1.1, 0.05, 0.7, conc, 0, 0.04, 3.2 + i * 1.0, g, 0.03); s.rotation.y = (i % 2 ? 0.06 : -0.05); }
  for (const z of [8, 14]) box(15.0, 0.1, 0.16, conc, 2.8, 0.05, z, g, 0.03);
  tbox(150, 0.06, 6, T.asph, 6, 61, 0.0, 27, g, { roughness: 0.9 }); for (let x = -11; x < 130; x += 6) box(3, 0.01, 0.14, std('#ffd23a', { roughness: 0.6 }), x, 0.035, 27, g, 0);
  mailbox(g, 10.9, 23.2, -Math.PI / 2);
  // ---- the HOUSE
  const H = grp(g); H.name = 'house';
  // stone plinth and floor slab
  tbox(12.6, 0.3, 11, T.stone, 2.4, -2.5, 0.15, -5.5, H); tbox(7.0, 0.3, 7.0, T.stone, 2.4, 7.0, 0.15, -3.7, H, { roughness: 0.9 });
  // ground floor: back + side walls (cedar), front wall pieces around the glass and door
  tbox(12.2, 3.1, 0.25, T.cedar, 2.4, -2.5, 1.85, -10.9, H); tbox(0.25, 3.1, 11, T.cedar, 2.4, 3.5, 1.85, -5.4, H); tbox(0.25, 3.1, 11, T.cedar, 2.4, -8.6, 1.85, -5.4, H);
  tbox(1.7, 7.6, 1.0, T.stone, 2.4, -7.9, 3.8, -0.2, H);   // stone chimney / feature wall rising past the roof
  box(1.9, 0.2, 1.2, conc, -7.9, 7.7, -0.2, H, 0.03);
  tbox(2.2, 3.1, 0.25, T.cedar, 2.4, 2.5, 1.85, -0.12, H);   // x 1.4 .. 3.6
  tbox(0.6, 3.1, 0.25, T.cedarD, 2.4, -0.85, 1.85, -0.12, H); tbox(0.3, 3.1, 0.25, T.cedarD, 2.4, 1.25, 1.85, -0.12, H); tbox(1.7, 0.45, 0.25, T.cedarD, 2.4, 0.25, 3.18, -0.12, H);   // door surround, dark cedar
  // the big living-room glass wall x -7.05 .. -1.15 with a warm interior behind (room box + painted back wall + 3D sofa / lamp)
  const LR = grp(H); tbox(6.0, 0.1, 4.0, T.deck, 2, -4.1, 0.32, -2.0, LR, { roughness: 0.6 });
  add(new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.0), glowTex(memo('int', interiorTex), 1.0)), -4.1, 1.8, -3.95, LR).castShadow = false;
  add(new THREE.Mesh(new THREE.PlaneGeometry(6.0, 4.0), glowMat('#f4c88a', 0.35)), -4.1, 3.3, -2.0, LR).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.0), glowMat('#f0b070', 0.45)), -4.1 + s * 2.98, 1.8, -2.0, LR).rotation.y = -s * Math.PI / 2;
  { const so = grp(LR, -4.0, 0.37, -2.6); const sm = std('#ff8a3a', { roughness: 0.75 }); box(2.4, 0.42, 0.9, sm, 0, 0.21, 0, so, 0.12); box(2.4, 0.5, 0.25, sm, 0, 0.6, -0.34, so, 0.1); for (const s of [-1, 1]) box(0.25, 0.6, 0.9, sm, s * 1.2, 0.3, 0, so, 0.1);
    box(1.0, 0.36, 0.6, std('#2a1a10', { roughness: 0.5 }), 0, 0.18, 1.2, so, 0.03); const lp = grp(LR, -6.2, 0.37, -2.8); cyl(0.02, 0.02, 1.6, alu, 0, 0.8, 0, lp, 6); const sh = cyl(0.22, 0.3, 0.34, glowMat('#fff0c8', 1.6), 0, 1.7, 0, lp, 16); sh.castShadow = false;
    for (const x of [-4.8, -3.4]) { cyl(0.006, 0.006, 0.8, alu, x, 2.9, -1.6, LR, 4); const pd = sph(0.16, glowMat('#fff4d8', 2.0), x, 2.45, -1.6, LR, 14, 10); pd.castShadow = false; } }
  pointLight(set, '#ffc888', 3.5, 9, -4.1, 2.6, -1.2, LR); pointLight(set, '#ffd8a0', 2.0, 7, -4.1, 1.6, 1.6, LR);
  { const gl = add(new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.95), clear), -4.1, 1.8, 0.0, H); gl.castShadow = false;
    box(6.0, 0.1, 0.16, alu, -4.1, 0.35, 0.0, H, 0.01); box(6.0, 0.1, 0.16, alu, -4.1, 3.28, 0.0, H, 0.01); for (const x of [-7.05, -5.1, -3.1, -1.15]) box(0.08, 3.0, 0.16, alu, x, 1.8, 0.0, H, 0.01); }
  // foyer behind the front door (seen when it opens): warm walls, console table, art, stair stringer
  { const F = grp(H); tbox(2.2, 0.1, 3.0, T.deck, 2, 0.25, 0.32, -1.6, F, { roughness: 0.6 }); for (const [x, ry] of [[-0.85, Math.PI / 2], [1.35, -Math.PI / 2]]) add(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.0), glowMat('#f2c890', 0.4)), x, 1.8, -1.6, F).rotation.y = ry;
    add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.0), glowMat('#f6d4a0', 0.5)), 0.25, 1.8, -3.05, F).castShadow = false; box(1.2, 0.08, 0.36, std('#3a2214'), 0.25, 1.15, -2.85, F, 0.02); box(0.06, 0.8, 0.3, std('#3a2214'), -0.3, 0.75, -2.85, F, 0.01); box(0.06, 0.8, 0.3, std('#3a2214'), 0.8, 0.75, -2.85, F, 0.01);
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), glowTex(canvasTex(256, 200, (x, W, Hh) => { x.fillStyle = '#18b4a0'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#ffc21a'; x.beginPath(); x.arc(W * 0.6, Hh * 0.45, 50, 0, 7); x.fill(); x.fillStyle = '#ff5a3a'; x.fillRect(20, Hh * 0.6, W * 0.5, 40); }), 0.6)), 0.25, 1.95, -3.03, F);
    sph(0.13, glowMat('#fff4d8', 2.0), 0.25, 2.7, -1.6, F, 12, 8).castShadow = false; pointLight(set, '#ffd0a0', 1.6, 5, 0.25, 2.5, -1.2, F); }
  // the FRONT DOOR: tall walnut pivot door with a long brass pull and a glass sidelight
  const DP = grp(H, -0.55, 0.32, 0.0); U.door = DP; { const dm = texM(rep(T.cedarD, 0.6, 1.2), { roughness: 0.5 }); const leaf = box(1.1, 2.5, 0.07, dm, 0.55, 1.25, 0, DP, 0.01);
    for (let i = 0; i < 6; i++) box(0.9, 0.02, 0.01, std('#4a2410'), 0.55, 0.4 + i * 0.36, 0.04, DP, 0.002); rod([0.95, 0.65, 0.09], [0.95, 1.95, 0.09], 0.02, std('#e0b050', { metalness: 0.9, roughness: 0.2 }), DP); box(0.03, 0.04, 0.06, std('#e0b050', { metalness: 0.9, roughness: 0.2 }), 0.95, 0.68, 0.06, DP, 0.005); box(0.03, 0.04, 0.06, std('#e0b050', { metalness: 0.9, roughness: 0.2 }), 0.95, 1.92, 0.06, DP, 0.005); }
  box(0.08, 2.6, 0.18, alu, -0.6, 1.62, 0.0, H, 0.01); box(1.3, 0.08, 0.18, alu, 0.0, 2.9, 0.0, H, 0.01);
  { const sl = add(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.5), glowMat('#ffd49a', 0.7)), 0.82, 1.6, -0.02, H); sl.castShadow = false; box(0.06, 2.6, 0.18, alu, 0.55, 1.62, 0.0, H, 0.01); box(0.06, 2.6, 0.18, alu, 1.1, 1.62, 0.0, H, 0.01); }
  // house number (generic) and wall sconces either side of the door, doormat
  { const nt = canvasTex(256, 96, (x, W, Hh) => { x.fillStyle = '#1a1c22'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#f2efe8'; x.font = '700 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1 1 8', W / 2, Hh / 2 + 3); });
    add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), std('#fff', { map: nt, roughness: 0.5 })), 2.4, 2.3, 0.02, H); }
  lantern(set, H, -1.0, 2.05, 0.0); lantern(set, H, 1.5, 2.05, 0.0); box(1.0, 0.03, 0.6, std('#3a3030', { roughness: 1 }), 0.0, 0.33, 0.45, H, 0.01);
  // small window right of the door, garage-side corner
  { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), glowTex(memo('bed', () => bedroomTex(7)), 0.9)), 2.55, 1.9, 0.02, H); w.castShadow = false; box(1.3, 0.08, 0.1, alu, 2.55, 2.64, 0.04, H, 0.01); box(1.3, 0.08, 0.1, alu, 2.55, 1.16, 0.04, H, 0.01); }
  securityCam(H, 3.4, 3.1, 0.05, 0.5);
  // upper storey: cantilevered cedar box with a long ribbon window and a second window, flat roof with a thin dark fascia
  const UP = grp(H); tbox(11.8, 3.1, 11.8, T.cedar, 2.4, -3.2, 5.05, -5.0, UP); tbox(12.2, 0.3, 12.2, T.stone, 3, -3.2, 3.5, -5.0, UP, { roughness: 0.9 });
  box(12.8, 0.32, 12.8, std('#1e2026', { roughness: 0.5 }), -3.2, 6.75, -5.0, UP, 0.02); box(12.4, 0.1, 12.4, std('#a8a8a8', { roughness: 0.9 }), -3.2, 6.95, -5.0, UP, 0.01);
  { const ft = 0.92; const rw = add(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.9), glowTex(memo('bed2', () => bedroomTex(11)), 0.9)), -5.6, 5.0, ft, UP); rw.castShadow = false;
    add(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.9), clear), -5.6, 5.0, ft + 0.03, UP).castShadow = false; box(5.8, 0.12, 0.14, alu, -5.6, 3.99, ft, UP, 0.01); box(5.8, 0.12, 0.14, alu, -5.6, 6.01, ft, UP, 0.01); for (const x of [-8.45, -6.55, -4.65, -2.75]) box(0.08, 2.0, 0.14, alu, x, 5.0, ft, UP, 0.01);
    const w2 = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.9), glowTex(memo('int2', interiorTex), 0.8)), 0.6, 5.0, ft, UP); w2.castShadow = false; box(2.8, 0.12, 0.14, alu, 0.6, 3.99, ft, UP, 0.01); box(2.8, 0.12, 0.14, alu, 0.6, 6.01, ft, UP, 0.01); for (const x of [-0.7, 0.6, 1.9]) box(0.08, 2.0, 0.14, alu, x, 5.0, ft, UP, 0.01);
    for (let x = -8.6; x < 2.6; x += 0.5) if (x > -2.6 && x < -0.8) box(0.05, 2.9, 0.08, std('#e8a060', { roughness: 0.6 }), x, 5.05, ft + 0.04, UP, 0.01); }   // vertical fins between the windows
  // side wall windows (lake side, -x) so lake shots see a lit house
  for (const z of [-3, -7.5]) { const w = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.4), glowTex(memo('int3', interiorTex), 0.8)), -8.74, 1.85, z, H); w.rotation.y = -Math.PI / 2; w.castShadow = false; box(0.12, 0.1, 2.8, alu, -8.76, 3.08, z, H, 0.01); box(0.12, 0.1, 2.8, alu, -8.76, 0.62, z, H, 0.01);
    const w2 = add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), glowTex(memo('bed3', () => bedroomTex(13)), 0.8)), -9.12, 5.0, z, H); w2.rotation.y = -Math.PI / 2; w2.castShadow = false; }
  // lake-side deck with glass rail, steps down to the lawn, fire pit with chairs
  { tbox(4.2, 0.2, 10, T.deck, 2, -10.8, 0.25, -5.0, H, { roughness: 0.6 }); for (let z = -10; z <= 0; z += 1.25) cyl(0.04, 0.04, 1.0, alu, -12.85, 0.85, z, H, 6); box(0.08, 0.06, 10, alu, -12.85, 1.37, -5.0, H, 0.01);
    add(new THREE.Mesh(new THREE.PlaneGeometry(10, 0.95), clear), -12.85, 0.85, -5.0, H).rotation.y = Math.PI / 2;
    const fp = grp(g, -10.5, 0, 6.0); cyl(0.7, 0.75, 0.4, std('#8a7e70', { roughness: 0.9 }), 0, 0.2, 0, fp, 16); cyl(0.55, 0.55, 0.05, std('#2a2420'), 0, 0.41, 0, fp, 16); ink(fp, 0.01);
    for (const [a, c] of [[0.3, '#ff5a3a'], [2.2, '#2a8ad8'], [4.0, '#ffc21a']]) chairAd(g, -10.5 + Math.cos(a) * 1.9, 0, 6.0 + Math.sin(a) * 1.9, -a - Math.PI / 2, c); }
  // ---- garage: cedar block with a wide horizontal-slat door, roof terrace with a glass rail and planters
  const GA = grp(g); tbox(6.8, 3.2, 6.5, T.cedarD, 2.4, 7.0, 1.6, -3.75, GA); box(7.2, 0.28, 6.9, std('#1e2026', { roughness: 0.5 }), 7.0, 3.34, -3.75, GA, 0.02);
  { const gd = texM(rep(T.cedar, 2.2, 0.8), { roughness: 0.55 }); box(5.6, 2.55, 0.08, gd, 7.0, 1.3, -0.47, GA, 0.01); box(5.9, 0.14, 0.14, alu, 7.0, 2.64, -0.45, GA, 0.01); for (const s of [-1, 1]) box(0.14, 2.7, 0.14, alu, 7.0 + s * 2.88, 1.33, -0.45, GA, 0.01);
    for (let i = 1; i < 5; i++) box(5.5, 0.025, 0.02, std('#3a1a0a'), 7.0, i * 0.5 + 0.05, -0.42, GA, 0.002); lantern(set, GA, 3.95, 2.3, -0.5); lantern(set, GA, 10.05, 2.3, -0.5); }
  for (let x = 3.8; x <= 10.3; x += 1.08) cyl(0.03, 0.03, 0.9, alu, x, 3.95, -0.7, GA, 6); add(new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.85), clear), 7.0, 3.95, -0.7, GA); box(6.7, 0.05, 0.08, alu, 7.0, 4.42, -0.7, GA, 0.01);
  planterBox(GA, 4.6, 3.48, -1.4, 1.3); planterBox(GA, 9.4, 3.48, -1.4, 1.3, '#2a2c30', ['#ff8a1a', '#ffd23a', '#ff4a3a']);
  // ---- porch: deck, two steps, slim flat canopy on steel posts, pendant light, planters, a bench
  const PO = grp(g); tbox(4.4, 0.3, 2.0, T.deck, 2, 0, 0.15, 1.0, PO, { roughness: 0.6 }); tbox(4.4, 0.2, 0.3, T.deck, 2, 0, 0.1, 2.15, PO, { roughness: 0.6 }); tbox(4.4, 0.1, 0.3, T.deck, 2, 0, 0.05, 2.45, PO, { roughness: 0.6 });
  box(4.8, 0.18, 2.5, std('#1e2026', { roughness: 0.5 }), 0, 3.26, 1.05, PO, 0.02); add(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), texM(rep(T.cedar, 1.5, 0.8), { roughness: 0.6 })), 0, 3.165, 1.05, PO).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) box(0.1, 2.95, 0.1, alu, s * 2.15, 1.78, 2.15, PO, 0.01);
  { cyl(0.006, 0.006, 0.4, alu, 0, 2.95, 1.1, PO, 4); const pd = cyl(0.12, 0.18, 0.22, glowMat('#ffe2a8', 2.4), 0, 2.68, 1.1, PO, 14); pd.castShadow = false; U.porchLight = pointLight(set, '#ffcf8a', 5.0, 9, 0, 2.4, 1.3, PO); }
  planterBox(PO, -1.55, 0.3, 1.5, 0.9, '#2a2c30'); planterBox(PO, 1.6, 0.3, 1.5, 0.8, '#2a2c30', ['#ff8a1a', '#ffd23a', '#ff4a3a']);
  { const bn = grp(PO, -1.6, 0.3, 0.35); const w = std('#c88a4a', { roughness: 0.6 }); box(1.0, 0.06, 0.4, w, 0, 0.45, 0, bn, 0.01); for (const s of [-1, 1]) box(0.06, 0.45, 0.36, alu, s * 0.45, 0.22, 0, bn, 0.01); ink(bn, 0.006); }
  // ---- landscaping: hedges along the facade, boulders, path lights, ornamental grasses, a Japanese maple by the porch
  for (const x of [-6.8, -5.4, -4.0, -2.8]) shrub(g, x, 0.0, 0.9, 0.9 + (x % 2) * 0.05, Math.round(-x * 7));
  for (const x of [2.8]) shrub(g, x, 0, 0.8, 0.8, 9, '#3a9a44');
  for (const [x, z, s] of [[-3.3, 2.6, 0.7], [3.3, 3.4, 0.5], [-6.2, 3.2, 0.9], [11.6, 2.0, 0.8]]) { const b = add(new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), std('#a89a86', { roughness: 0.9 })), x, s * 0.35, z, g); b.scale.y = 0.6; b.rotation.y = x; ink(b, 0.01); }
  for (const z of [3.4, 5.4, 7.4]) { pathLight(set, g, -0.85, z, z === 5.4); pathLight(set, g, 0.85, z, false); }
  for (const z of [1.0, 4.5, 8.0, 11.5]) pathLight(set, g, 3.55, z, z === 4.5);
  maple(g, -3.6, 0, 3.6, 0.55, 3, ['#e8302a', '#ff4a2a', '#c81e2a']);
  // trees: big pines and autumn maples framing the house, a forest behind and beside it
  const near = [[-11.8, -14, 1.2, 'p'], [-6, -15.5, 1.15, 'p'], [1.5, -16, 1.3, 'p'], [9, -14, 1.25, 'p'], [14, -6, 1.2, 'p'], [14.5, 4, 1.1, 'm'], [16.5, 12, 1.25, 'p'], [-12, 14, 1.15, 'p'], [-7.5, 18, 1.0, 'm'], [5, 21.5, 0.9, 'm'], [13.5, 18.5, 1.1, 'p'], [-12.5, -2.5, 0.95, 'm'], [12.4, -11, 1.05, 'm'], [-3, 20.5, 1.2, 'p']];
  near.forEach(([x, z, s, k], i) => (k === 'p' ? pine(g, x, groundH(x, z), z, s, 20 + i) : maple(g, x, groundH(x, z), z, s * 1.1, 40 + i)));
  { const r = rng(77), pts = []; for (let i = 0; i < 1500; i++) { const a = r() * Math.PI * 2, rr = 22 + r() * 260, x = 2 + Math.cos(a) * rr, z = 2 + Math.sin(a) * rr; const d = shoreDist(x, z); if ((d < -3 || d > 175) && !(Math.abs(z - 27) < 6 && Math.abs(x) < 120) && !(x > 2 && x < 12 && z > 8 && z < 30)) pts.push([x, z]); } forest(g, pts, groundH, 5, 0.9, 1.6);
    const mp = []; for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, rr = 24 + r() * 60, x = 2 + Math.cos(a) * rr, z = 2 + Math.sin(a) * rr; if (shoreDist(x, z) < -3 && !(Math.abs(z - 27) < 5)) mp.push([x, z]); }
    const mg = new THREE.IcosahedronGeometry(2.2, 0).translate(0, 4.4, 0), mt = new THREE.CylinderGeometry(0.15, 0.25, 3.4, 6).translate(0, 1.7, 0); const mm = new THREE.InstancedMesh(mergeGeometries([mg, new THREE.IcosahedronGeometry(1.6, 0).translate(1.2, 5.4, 0.4)]), toonMat('#ffffff', 0.15), mp.length), tm = new THREE.InstancedMesh(mt, std('#5a3a28'), mp.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), ac = ['#ff7a1a', '#e8402a', '#ffb01a', '#ff9a2a', '#d8302a', '#f4c21a'];
    mp.forEach(([x, z], i) => { const s = 0.9 + r() * 0.6; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6); m4.compose(new THREE.Vector3(x, groundH(x, z) - 0.1, z), q, new THREE.Vector3(s, s, s)); mm.setMatrixAt(i, m4); tm.setMatrixAt(i, m4); mm.setColorAt(i, c.set(ac[Math.floor(r() * ac.length)])); });
    for (const m of [mm, tm]) { m.castShadow = m.receiveShadow = true; m.userData.noInk = true; m.frustumCulled = false; g.add(m); } }
  // ---- the DOCK: deck on posts into the lake, a boat lift with a runabout, a kayak, two chairs, a dock lamp
  const DK = grp(g); { const dM = texM(rep(T.deck, 2, 1), { roughness: 0.65 }); tbox(11.5, 0.16, 2.0, T.deck, 2, -19.6, 0.1, 4.0, DK, { roughness: 0.65 }); tbox(3.0, 0.16, 6.0, T.deck, 2, -23.9, 0.1, 6.0, DK, { roughness: 0.65 });
    for (let x = -14.2; x >= -25.5; x -= 1.9) for (const s of [-1, 1]) cyl(0.11, 0.11, 2.0, std('#6a4a30', { roughness: 0.9 }), x, -0.8, 4.0 + s * 0.95, DK, 8);
    for (const z of [3.2, 5.2, 7.0, 8.8]) cyl(0.11, 0.11, 2.0, std('#6a4a30', { roughness: 0.9 }), -25.3, -0.8, z, DK, 8);
    motorboat(DK, -20.0, -0.45, 6.4, 0.0); kayak(DK, -17.0, 0.3, 3.6, 0.05); chairAd(DK, -24.4, 0.18, 7.8, Math.PI * 0.75, '#ff5a3a'); chairAd(DK, -23.0, 0.18, 8.2, Math.PI * 0.95, '#2a8ad8');
    const lp = grp(DK, -22.4, 0.18, 3.1); cyl(0.05, 0.05, 1.4, alu, 0, 0.7, 0, lp, 8); const gl = cyl(0.12, 0.12, 0.24, glowMat('#ffe2a8', 2.2), 0, 1.5, 0, lp, 12); gl.castShadow = false; pointLight(set, '#ffcf8a', 3.0, 9, 0, 1.6, 0, lp); ink(DK, 0.01); }
  // ---- night sky: moon and stars (setMode toggles), day clouds
  const NS = grp(g); { const r = rng(91), pos = []; for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.3; pos.push(Math.cos(a) * Math.cos(e) * 1500, 120 + Math.sin(e) * 1500, Math.sin(a) * Math.cos(e) * 1500); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false })); st.frustumCulled = false; st.renderOrder = -6; NS.add(st);
    const moonT = canvasTex(256, 256, (x, W, Hh) => { const gg = x.createRadialGradient(W / 2, Hh / 2, 0, W / 2, Hh / 2, W / 2); gg.addColorStop(0, 'rgba(255,255,240,1)'); gg.addColorStop(0.42, 'rgba(250,250,235,1)'); gg.addColorStop(0.47, 'rgba(220,230,255,.35)'); gg.addColorStop(1, 'rgba(160,180,255,0)'); x.fillStyle = gg; x.fillRect(0, 0, W, Hh);
      x.fillStyle = 'rgba(190,195,210,.5)'; for (const [a, b, rr] of [[110, 100, 18], [150, 140, 12], [120, 155, 9], [95, 130, 7]]) { x.beginPath(); x.arc(a, b, rr, 0, 7); x.fill(); } });
    const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, fog: false, depthWrite: false, transparent: true })); moon.scale.setScalar(150); moon.position.set(-820, 640, -1000); moon.renderOrder = -5; NS.add(moon); }
  const CL = grp(g); { const r = rng(33); for (let i = 0; i < 14; i++) { const c = K.cloud(THREE, { seed: 300 + i, n: 9, size: 18 + r() * 14 }); const a = -Math.PI * 0.2 - r() * Math.PI * 1.4, rr = 500 + r() * 400; c.position.set(Math.cos(a) * rr, 150 + r() * 160, Math.sin(a) * rr); c.lookAt(0, c.position.y, 0); CL.add(c); } }
  U.setMode = (mode) => { const night = mode === 'night'; NS.visible = night; CL.visible = !night; lake.material.color.set(night ? '#1e4e9a' : '#1f86c8'); lake.userData.U.uDeep.value.set(night ? '#0c2a6a' : '#0e4c9a'); };
  U.setMode('day');
  U.update = (t) => { lake.userData.U.uT.value = t; };
  // ---- the supercar on the driveway, nose out towards the forecourt
  const LB = lambo(THREE, { color: '#8cf000' }); LB.position.set(5.4, 0.06, 4.6); LB.rotation.y = -Math.PI / 2 - 0.42; g.add(LB); U.lambo = LB;
  ink(g, 0.012);
  // ---- anchors (set-local) and suggested portrait cameras
  U.anchors = { porchY: 0.3, door: { hinge: [-0.55, 0.32, 0.0], centreClosed: [0, 0.32, 0.0], width: 1.1, opensInwardPositiveRy: true }, doorStep: [0, 0.3, 0.55], porchFront: [0, 0.3, 1.6], steps: [0, 0, 2.7],
    jimmyAtDoor: { p: [0, 0.3, 0.6], ry: 0 }, foyer: [0.25, 0.32, -1.6], window: [-4.1, 1.8, 0.0], living: [-4.1, 0.37, -2.0], porchLight: [0, 2.68, 1.1],
    lambo: { p: [5.4, 0.06, 4.6], ry: -Math.PI / 2 - 0.42, len: 4.7 }, driveway: { x: [3.8, 10.2], z: [-0.5, 14] }, carSpot2: { p: [8.6, 0.06, 4.0], ry: -Math.PI / 2 }, forecourt: { x: [-4.6, 10.2], z: [8, 14] },
    policeArrive: { from: [7.6, 0.06, 30], via: [7.6, 0.06, 16], stop: [2.6, 0.06, 11.4], ry: 2.35 }, officerSpots: [[1.2, 0, 3.2], [-0.4, 0, 2.9]],
    raidCars: [{ p: [-2.4, 0.06, 11.2], ry: 1.95 }, { p: [3.4, 0.06, 12.4], ry: 2.3 }, { p: [8.0, 0.06, 10.8], ry: 1.6 }],
    raidLine: [[-0.75, 0.3, 1.25], [0.75, 0.3, 1.25], [-1.5, 0.1, 2.35], [0.0, 0.1, 2.4], [1.5, 0.1, 2.35], [-0.8, 0, 3.4], [0.8, 0, 3.4]], raidFacing: Math.PI,
    lawn: [-5.5, 0, 6.0], dock: { start: [-14.2, 0.18, 4.0], end: [-25.0, 0.18, 4.0], head: [-23.9, 0.18, 6.0] }, boat: [-20.0, -0.45, 6.4], firePit: [-10.5, 0, 6.0], mailbox: [10.9, 0, 23.2], road: { z: [24, 30] },
    camZone: { x: [-4, 4], z: [3, 14] } };
  U.cams = { wide: { p: [1.2, 2.2, 18.5], l: [3.0, 2.8, 1.0], fov: 50, env: 'day', note: 'house, porch and the supercar' },
    wideNight: { p: [1.2, 2.2, 18.5], l: [3.0, 2.8, 1.0], fov: 50, env: 'night' },
    porch: { p: [0.9, 1.75, 6.6], l: [-0.1, 1.55, 0.4], fov: 40, env: 'night', note: 'front door and porch' },
    lambo: { p: [12.4, 1.7, 13.4], l: [5.0, 0.8, 4.2], fov: 36, env: 'day', note: 'supercar 3/4 front, house behind' },
    police: { p: [-4.2, 1.8, 19.5], l: [1.2, 1.6, 8.0], fov: 46, env: 'night', note: 'cruiser stopped in the forecourt, lights on' },
    raid: { p: [1.1, 1.9, 9.2], l: [0.0, 1.7, 1.2], fov: 44, env: 'day', note: 'agents lined up at the door' },
    lake: { p: [-31, 2.6, 15], l: [-14, 2.2, 0.5], fov: 48, env: 'day', note: 'dock, lake and the lit house side' } };
  set.updateMatrixWorld(true);
  return g; }

// ---------------- 2. THE FEDERAL COURTROOM (New York) ----------------
// Room x -7 .. 7, z -9 .. 9, ceiling 7. Bench at the back (-z): judge platform top y 0.9 (z -8.6 .. -5.9), bench desk front z -5.8,
// clerk desk z -5.0; counsel tables at z -1.0 (prosecution x -2.6, defence x +2.6, chairs face -z); lectern x 0 z -2.4;
// bar rail z 1.6 (gate at x 0); gallery pews z 2.7 .. 8 either side of a centre aisle; tall windows on the left wall (x = -7).
function seal(x, W, H) {   // generic round court seal: navy ring of stars, gold rim, a stylised eagle with a shield (no text)
  const cx = W / 2, cy = H / 2, R = W / 2 - 6; x.fillStyle = '#c89a30'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.fillStyle = '#1c2e6a'; x.beginPath(); x.arc(cx, cy, R - 14, 0, 7); x.fill();
  x.fillStyle = '#f2d27a'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, sx = cx + Math.cos(a) * (R - 40), sy = cy + Math.sin(a) * (R - 40); x.beginPath(); for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 4 : 10; x.lineTo(sx + Math.cos(b) * rr, sy + Math.sin(b) * rr); } x.fill(); }
  x.strokeStyle = '#e8c058'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R - 66, 0, 7); x.stroke(); x.fillStyle = '#7ab0e8'; x.beginPath(); x.arc(cx, cy, R - 70, 0, 7); x.fill();
  const gr = x.createRadialGradient(cx, cy - 40, 10, cx, cy, R - 70); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(0,0,40,.15)'); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, R - 70, 0, 7); x.fill();
  // eagle: spread wings (feathered polygons), body, head, shield
  x.fillStyle = '#6a3e1a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, cy - 10); for (let k = 0; k <= 6; k++) { const u = k / 6; x.lineTo(cx + s * (30 + u * 120), cy - 60 - Math.sin(u * Math.PI * 0.9) * 50 + u * 20); x.lineTo(cx + s * (40 + u * 112), cy - 30 + u * 40); } x.lineTo(cx + s * 30, cy + 30); x.closePath(); x.fill(); }
  x.fillStyle = '#5a3214'; x.beginPath(); x.ellipse(cx, cy + 10, 34, 62, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy - 64, 22, 24, 0, 0, 7); x.fill(); x.fillStyle = '#f2b81a'; x.beginPath(); x.moveTo(cx + 14, cy - 66); x.lineTo(cx + 34, cy - 58); x.lineTo(cx + 14, cy - 54); x.fill();
  x.fillStyle = '#1a1316'; x.beginPath(); x.arc(cx + 8, cy - 68, 3.5, 0, 7); x.fill();
  x.fillStyle = '#f4f0e8'; x.beginPath(); x.moveTo(cx - 30, cy - 18); x.lineTo(cx + 30, cy - 18); x.lineTo(cx + 30, cy + 28); x.quadraticCurveTo(cx, cy + 62, cx - 30, cy + 28); x.closePath(); x.fill();
  x.fillStyle = '#c4282a'; for (let i = 0; i < 4; i++) x.fillRect(cx - 26 + i * 14, cy + 2, 7, 40 - Math.abs(i - 1.5) * 4); x.fillStyle = '#1c2e6a'; x.fillRect(cx - 30, cy - 18, 60, 18);
  x.fillStyle = '#e8c058'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 40, cy + 70, 16, 6, s * 0.4, 0, 7); x.fill(); } }
export const usFlag = () => canvasTex(512, 280, (x, W, H) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f0e8' : '#c4282a'; x.fillRect(0, i * H / 13, W, H / 13 + 1); } x.fillStyle = '#23356e'; x.fillRect(0, 0, W * 0.42, H * 7 / 13);
  x.fillStyle = '#f4f0e8'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { x.beginPath(); x.arc(14 + i * 34 + (j % 2 ? 17 : 0), 10 + j * 15.5, 3.2, 0, 7); x.fill(); } });
function standFlag(p, x, z, tex, h = 2.6) { const g = grp(p, x, 0, z); const brass = std('#c8a050', { metalness: 0.7, roughness: 0.3 }); cyl(0.22, 0.27, 0.1, brass, 0, 0.05, 0, g); cyl(0.025, 0.025, h, brass, 0, h / 2, 0, g, 8);
  const ea = grp(g, 0, h + 0.12, 0); sph(0.06, brass, 0, -0.05, 0, ea, 10, 8); for (const s of [-1, 1]) { const w = box(0.16, 0.08, 0.02, brass, s * 0.08, 0.04, 0, ea, 0.01); w.rotation.z = s * 0.5; }
  const fg = new THREE.PlaneGeometry(1.0, 1.5, 12, 8); const pp = fg.attributes.position; for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) + 0.5, v = pp.getY(i); pp.setZ(i, Math.sin(u * 9) * 0.06 * u); pp.setX(i, pp.getX(i) * (0.55 + 0.45 * (v + 0.75) / 1.5)); } fg.computeVertexNormals();
  const f = add(new THREE.Mesh(fg, std('#ffffff', { map: tex, side: THREE.DoubleSide, roughness: 0.9 })), 0.32, h - 0.85, 0, g); f.rotation.z = -0.08; ink(g, 0.006); return g; }
function frameArt(p, x, y, z, ry, w, h, draw) { const g = grp(p, x, y, z, ry); box(w + 0.14, h + 0.14, 0.06, std('#c8a050', { roughness: 0.35, metalness: 0.6 }), 0, 0, 0, g, 0.015);
  add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: canvasTex(256, Math.round(256 * h / w), draw), roughness: 0.6 })), 0, 0, 0.035, g); return g; }
const portrait = (bg, coat, hair = '#d8d0c0') => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.4, W); g.addColorStop(0, 'rgba(255,240,200,.35)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = coat; x.beginPath(); x.ellipse(W / 2, H * 1.02, W * 0.42, H * 0.38, 0, 0, 7); x.fill(); x.fillStyle = '#f4efe6'; x.beginPath(); x.ellipse(W / 2, H * 0.42, W * 0.22, H * 0.2, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#1a1316'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * W * 0.07, H * 0.42, 4, 7, 0, 0, 7); x.fill(); } x.fillStyle = hair; x.beginPath(); x.ellipse(W / 2, H * 0.28, W * 0.24, H * 0.07, 0, 0, 7); x.fill(); };
function cchair(p, x, y, z, ry, col = '#2a1a14', hi = false) { const g = grp(p, x, y, z, ry); const m = std(col, { roughness: 0.45 }), mt = std('#5a5e66', { metalness: 0.6, roughness: 0.35 });   // leather office chair (faces +z)
  box(0.54, 0.12, 0.52, m, 0, 0.5, 0, g, 0.05); box(0.52, hi ? 0.95 : 0.6, 0.1, m, 0, hi ? 1.05 : 0.86, -0.24, g, 0.05); for (const s of [-1, 1]) box(0.06, 0.06, 0.4, mt, s * 0.29, 0.68, 0.0, g, 0.02);
  cyl(0.03, 0.03, 0.4, mt, 0, 0.27, 0, g, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = box(0.3, 0.03, 0.04, mt, Math.cos(a) * 0.15, 0.05, Math.sin(a) * 0.15, g, 0.01); l.rotation.y = -a; }
  if (hi) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) sph(0.012, std('#c8a050', { metalness: 0.8, roughness: 0.3 }), -0.18 + j * 0.18, 0.75 + i * 0.2, -0.185, g, 6, 4);
  ink(g, 0.006); return g; }
function binder(p, x, y, z, ry, col) { const g = grp(p, x, y, z, ry); box(0.3, 0.05, 0.36, std(col, { roughness: 0.5 }), 0, 0.025, 0, g, 0.008); box(0.28, 0.035, 0.34, std('#f8f6f0', { roughness: 0.8 }), 0.01, 0.025, 0, g, 0.004); return g; }
function mic(p, x, y, z, ry) { const g = grp(p, x, y, z, ry); const bk = std('#1a1c22', { roughness: 0.4 }); box(0.12, 0.025, 0.09, bk, 0, 0.012, 0, g, 0.008); const s = rod([0, 0.02, 0], [0, 0.3, 0.12], 0.007, bk, g); sph(0.022, bk, 0, 0.31, 0.13, g, 8, 6);
  sph(0.008, glowMat('#ff3030', 2), 0.03, 0.026, 0.04, g, 6, 4); return g; }
function nameplate(p, x, y, z, ry, txt) { const t = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e0b84a'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#f2d27a'; c.font = '800 30px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W / 2, H / 2 + 2); });
  const g = grp(p, x, y, z, ry); const pr = prism([[-0.0, 0], [0.04, 0], [0.0, 0.07]], 0.36, std('#2a1a10'), g, 0); pr.rotation.y = -Math.PI / 2; const f = add(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.075), std('#fff', { map: t, roughness: 0.5 })), 0, 0.037, 0.021, g); f.rotation.x = -0.52; return g; }
export function buildCourt(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'court'; const U = g.userData; const Wh = 7, D = 9, Ht = 7;
  const T = { wood: woodPanelTex({ base: '#7a4422', seed: 71 }), wall: plasterTex({ base: '#efe0c0', seed: 72 }), floor: K.planks(THREE, { base: '#a86a38', n: 10, seed: 73, nails: false }), carpet: carpetTex(), ceil: plasterTex({ base: '#e6d2ae', seed: 75 }) };
  const wM = texM(rep(T.wood, 1, 1), { roughness: 0.42 }), wD = std('#5a2e16', { roughness: 0.35 }), wL = std('#8a5028', { roughness: 0.4 }), brass = std('#d8a840', { metalness: 0.8, roughness: 0.25 }), cream = std('#f6eedc', { roughness: 0.55 });
  const wp = (w, h, x, y, z, p, ry = 0) => { const m = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), texM(rep(T.wood, Math.max(1, Math.round(w / 1.4)), 1), { roughness: 0.42 })), x, y, z, p); m.rotation.y = ry; return m; };   // a raised-panel run
  // shell: plank floor, carpeted well, plaster walls with walnut wainscot to 3 m, cornice, coffered ceiling
  tbox(Wh * 2, 0.2, D * 2, T.floor, 3, 0, -0.1, 0, g, { roughness: 0.5 }); tbox(11, 0.02, 7.0, T.carpet, 2.2, 0, 0.01, -2.0, g, { roughness: 0.95 });
  tbox(Wh * 2, Ht, 0.3, T.wall, 3, 0, Ht / 2, -D - 0.15, g); tbox(Wh * 2, Ht, 0.3, T.wall, 3, 0, Ht / 2, D + 0.15, g); for (const s of [-1, 1]) tbox(0.3, Ht, D * 2, T.wall, 3, s * (Wh + 0.15), Ht / 2, 0, g);
  wp(Wh * 2, 3.0, 0, 1.5, -D + 0.04, g); wp(Wh * 2, 3.0, 0, 1.5, D - 0.04, g); for (const s of [-1, 1]) wp(D * 2, 3.0, s * (Wh - 0.04), 1.5, 0, g, Math.PI / 2);
  for (const s of [-1, 1]) { box(0.14, 0.12, D * 2, wD, s * (Wh - 0.08), 3.05, 0, g, 0.02); box(0.24, 0.3, D * 2, cream, s * (Wh - 0.12), Ht - 0.15, 0, g, 0.03); } box(Wh * 2, 0.12, 0.14, wD, 0, 3.05, -D + 0.08, g, 0.02); box(Wh * 2, 0.3, 0.24, cream, 0, Ht - 0.15, -D + 0.12, g, 0.03); box(Wh * 2, 0.12, 0.14, wD, 0, 3.05, D - 0.08, g, 0.02);
  tbox(Wh * 2, 0.3, D * 2, T.ceil, 3, 0, Ht + 0.15, 0, g, { color: '#a88c64' }); { const bm = std('#c8b088', { roughness: 0.8 }); for (let x = -Wh + 2.33; x < Wh - 0.5; x += 2.33) box(0.3, 0.35, D * 2, bm, x, Ht - 0.17, 0, g, 0.03); for (let z = -D + 2.25; z < D - 0.5; z += 2.25) box(Wh * 2, 0.35, 0.3, bm, 0, Ht - 0.17, z, g, 0.03); }
  // pilasters on the side walls above the wainscot
  for (const s of [-1, 1]) for (const z of [-8.2, -3.75, 0.75, 5.25]) { box(0.16, Ht - 3.3, 0.5, cream, s * (Wh - 0.1), 3.1 + (Ht - 3.3) / 2, z, g, 0.03); box(0.24, 0.2, 0.6, cream, s * (Wh - 0.12), Ht - 0.42, z, g, 0.03); }
  // ---- the back wall: tall walnut surround with a pediment, the seal, the US flag (only)
  wp(7.0, 5.4, 0, 2.7, -D + 0.1, g); box(7.4, 0.3, 0.3, wD, 0, 5.5, -D + 0.18, g, 0.03); { const pd = prism([[-3.7, 0], [3.7, 0], [0, 0.7]], 0.3, wL, g, 0.02); pd.position.set(0, 5.65, -D + 0.2); }
  for (const s of [-1, 1]) { cyl(0.18, 0.2, 5.3, wL, s * 3.3, 2.75, -D + 0.3, g, 16); box(0.5, 0.2, 0.5, wD, s * 3.3, 5.4, -D + 0.3, g, 0.02); box(0.5, 0.2, 0.5, wD, s * 3.3, 0.1, -D + 0.3, g, 0.02); }
  { const sg = grp(g, 0, 4.2, -D + 0.2); cyl(0.95, 0.95, 0.08, brass, 0, 0, 0, sg, 48).rotation.x = Math.PI / 2; const f = add(new THREE.Mesh(new THREE.CircleGeometry(0.88, 48), std('#ffffff', { map: canvasTex(512, 512, seal), roughness: 0.5 })), 0, 0, 0.045, sg); f.castShadow = false; }
  standFlag(g, -2.75, -8.1, usFlag(), 2.7).position.y = 0.92;
  // ---- the bench: platform, high front desk with raised panels, judge's high-back chair, clerk desk below, witness box
  const JB = grp(g, 0, 0, 0); box(7.2, 0.9, 2.8, wD, 0, 0.45, -7.25, JB, 0.02); box(7.2, 0.05, 2.8, texM(rep(T.carpet, 2, 1)), 0, 0.92, -7.25, JB, 0.0);
  wp(6.4, 1.8, 0, 0.9, -5.78, JB); box(6.6, 0.1, 0.9, wL, 0, 1.85, -6.1, JB, 0.02); box(6.4, 0.08, 0.6, std('#3a1c0c', { roughness: 0.3 }), 0, 1.5, -6.35, JB, 0.01);
  for (const s of [-1, 1]) { wp(1.0, 1.8, s * 3.2, 0.9, -6.28, JB, Math.PI / 2); }
  const chJ = cchair(JB, 0, 0.9, -7.05, 0, '#3a1810', true); chJ.scale.setScalar(1.3); chJ.position.y = 0.9;
  mic(JB, -0.25, 1.9, -6.0, Math.PI); binder(JB, 0.6, 1.9, -6.1, 0.1, '#2a4a8a'); { const gv = grp(JB, -0.9, 1.9, -6.05); const gb = cyl(0.07, 0.08, 0.03, wD, 0, 0.015, 0, gv, 16); const gh = cyl(0.035, 0.035, 0.14, wL, 0.05, 0.06, 0, gv, 10); gh.rotation.z = Math.PI / 2; cyl(0.008, 0.012, 0.16, wL, 0.05, 0.06, 0.08, gv, 6).rotation.x = Math.PI / 2; }
  { const lm = grp(JB, 1.4, 1.9, -6.15); cyl(0.06, 0.08, 0.04, brass, 0, 0.02, 0, lm, 12); cyl(0.012, 0.012, 0.32, brass, 0, 0.18, 0, lm, 6); const sh = box(0.42, 0.1, 0.16, glowMat('#2a8a4a', 0.4, { roughness: 0.3 }), 0, 0.36, 0, lm, 0.04); sh.material.color.set('#1a6a3a'); }
  box(6.0, 0.2, 1.2, wD, 0, 0.1, -5.0, JB, 0.02); wp(5.6, 1.1, 0, 0.65, -4.44, JB); box(5.8, 0.06, 0.8, wL, 0, 1.22, -4.7, JB, 0.02);   // clerk desk
  for (const x of [-1.6, 1.4]) { const mo = grp(JB, x, 1.25, -4.8, Math.PI); box(0.5, 0.32, 0.03, std('#1a1c22'), 0, 0.3, 0, mo, 0.01); cyl(0.02, 0.02, 0.14, std('#1a1c22'), 0, 0.08, -0.03, mo, 6); }
  cchair(JB, -1.6, 0.2, -5.3, 0, '#2a2a30'); cchair(JB, 1.4, 0.2, -5.3, 0, '#2a2a30');
  { const wb = grp(g, 4.6, 0, -6.4); box(1.8, 0.45, 1.8, wD, 0, 0.225, 0, wb, 0.02); wp(1.8, 1.1, 0, 1.0, 0.86, wb); wp(1.8, 1.1, -0.86, 1.0, 0, wb, Math.PI / 2); box(1.9, 0.06, 0.2, wL, 0, 1.58, 0.86, wb, 0.01); cchair(wb, 0, 0.45, -0.2, 0, '#3a1810'); mic(wb, 0.2, 1.58, 0.82, Math.PI); }
  // ---- jury box (right side), counsel tables, lectern
  { const jb = grp(g, 5.6, 0, -1.2); box(2.4, 0.25, 5.0, wD, 0, 0.125, 0, jb, 0.02); box(1.2, 0.25, 5.0, wD, 0.6, 0.375, 0, jb, 0.02); wp(5.0, 1.0, -1.2, 0.5, 0, jb, Math.PI / 2); box(0.16, 0.06, 5.1, wL, -1.2, 1.02, 0, jb, 0.01);
    for (let i = 0; i < 6; i++) { cchair(jb, -0.4, 0.25, -2.0 + i * 0.8, -Math.PI / 2, '#5a2018'); cchair(jb, 0.6, 0.5, -2.0 + i * 0.8, -Math.PI / 2, '#5a2018'); } }
  const tables = {}; for (const [s, key, col] of [[-1, 'pros', '#2a4a8a'], [1, 'def', '#8a3a2a']]) { const tg = grp(g, s * 2.6, 0, -1.0); tables[key] = tg; box(3.0, 0.07, 1.1, wL, 0, 0.76, 0, tg, 0.02); wp(3.0, 0.68, 0, 0.38, -0.5, tg); for (const sx of [-1, 1]) box(0.08, 0.74, 1.0, wD, sx * 1.42, 0.37, 0, tg, 0.01);
    for (let k = 0; k < 3; k++) { const pp = box(0.22, 0.008, 0.3, std('#f8f6f0', { roughness: 0.8 }), -0.9 + k * 0.5, 0.8, 0.15, tg, 0.002); pp.rotation.y = (k - 1) * 0.18; }
    binder(tg, 0.85, 0.795, 0.05, -0.1, col); binder(tg, 0.85, 0.845, 0.08, 0.05, s < 0 ? '#3a8a5a' : '#c89a3a'); mic(tg, -0.3, 0.795, -0.25, Math.PI); mic(tg, 0.4, 0.795, -0.25, Math.PI);
    { const lp = grp(tg, -1.1, 0.795, -0.1); box(0.34, 0.015, 0.24, std('#9aa0aa', { metalness: 0.6, roughness: 0.3 }), 0, 0.008, 0, lp, 0.005); const sc = box(0.34, 0.22, 0.012, std('#9aa0aa', { metalness: 0.6, roughness: 0.3 }), 0, 0.12, 0.12, lp, 0.005); sc.rotation.x = 0.25; }
    { const jg = grp(tg, 1.25, 0.795, -0.3); cyl(0.07, 0.06, 0.22, new THREE.MeshPhysicalMaterial({ color: '#d8f0ff', roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.55 }), 0, 0.11, 0, jg, 14); cyl(0.04, 0.035, 0.1, std('#e8f4ff', { roughness: 0.1 }), 0.15, 0.05, 0.05, jg, 10); }
    nameplate(tg, 0, 0.795, -0.42, Math.PI, s < 0 ? 'UNITED STATES' : 'DEFENSE');
    for (const dx of [-0.8, 0.0, 0.8]) cchair(tg, dx, 0, 0.85, Math.PI, '#3a2418'); }
  { const lc = grp(g, 0, 0, -2.4); box(0.6, 1.1, 0.45, wL, 0, 0.55, 0, lc, 0.03); const tp = box(0.7, 0.05, 0.55, wD, 0, 1.15, 0, lc, 0.02); tp.rotation.x = -0.2; box(0.8, 0.06, 0.6, wD, 0, 0.03, 0, lc, 0.02); mic(lc, 0.2, 1.18, -0.15, Math.PI); }
  // ---- bar rail with a gate, gallery pews either side of a centre aisle, tall windows, portraits, a clock, doors
  for (let x = -Wh + 0.4; x < Wh - 0.3; x += 0.22) if (Math.abs(x) > 0.55) cyl(0.03, 0.035, 0.85, wL, x, 0.43, 1.6, g, 8);
  box(Wh * 2 - 0.6, 0.1, 0.16, wD, 0, 0.92, 1.6, g, 0.03); box(Wh * 2 - 0.6, 0.06, 0.12, wD, 0, 0.1, 1.6, g, 0.02); for (const s of [-1, 1]) { cyl(0.06, 0.06, 1.1, wD, s * 0.55, 0.55, 1.6, g, 10); sph(0.08, brass, s * 0.55, 1.14, 1.6, g, 10, 8); }
  { const gt = grp(g, -0.5, 0, 1.6, -0.25); box(1.0, 0.75, 0.05, wM, 0.5, 0.5, 0, gt, 0.01); }
  for (let r2 = 0; r2 < 5; r2++) for (const s of [-1, 1]) { const bg = grp(g, s * 3.6, 0, 2.9 + r2 * 1.2); box(5.2, 0.07, 0.45, wL, 0, 0.45, 0, bg, 0.02); box(5.2, 0.55, 0.06, wM, 0, 0.78, 0.25, bg, 0.02); box(5.3, 0.06, 0.1, wD, 0, 1.08, 0.25, bg, 0.01);
    for (const sx of [-1, 1]) { const end = prism([[-0.28, 0], [0.3, 0], [0.3, 1.0], [0.15, 1.1], [-0.28, 0.55]], 0.08, wD, bg, 0.01); end.position.x = sx * 2.62; end.rotation.y = Math.PI / 2; } }
  for (const z of [-6.0, -1.5, 3.0, 7.0]) { const W0 = grp(g, -Wh + 0.16, 0, z); const gl = add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.6), glowTex(canvasTex(128, 320, (x, Ww, Hh) => { const gg = x.createLinearGradient(0, 0, 0, Hh); gg.addColorStop(0, '#bfe4ff'); gg.addColorStop(0.6, '#eaf6ff'); gg.addColorStop(1, '#fff6e0'); x.fillStyle = gg; x.fillRect(0, 0, Ww, Hh);
      x.fillStyle = 'rgba(120,150,190,.35)'; x.fillRect(0, Hh * 0.7, Ww * 0.4, Hh * 0.3); x.fillRect(Ww * 0.55, Hh * 0.6, Ww * 0.45, Hh * 0.4); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.moveTo(10, Hh); x.lineTo(60, 0); x.lineTo(80, 0); x.lineTo(30, Hh); x.fill(); }), 1.1)), 0, 4.6, 0, W0); gl.rotation.y = Math.PI / 2; gl.castShadow = false;
    const fr = cream; box(0.12, 3.8, 0.12, fr, 0.02, 4.6, -0.8, W0, 0.02); box(0.12, 3.8, 0.12, fr, 0.02, 4.6, 0.8, W0, 0.02); box(0.12, 0.12, 1.7, fr, 0.02, 6.45, 0, W0, 0.02); box(0.4, 0.12, 1.9, fr, 0.12, 2.76, 0, W0, 0.02); box(0.1, 3.6, 0.06, fr, 0.03, 4.6, 0, W0, 0.01); for (const y of [3.8, 5.0]) box(0.1, 0.06, 1.5, fr, 0.03, y, 0, W0, 0.01);
    for (const s of [-1, 1]) { const cu = add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 4.0, 10, 1, true), std('#a8202a', { roughness: 0.85, side: THREE.DoubleSide })), 0.22, 4.6, s * 1.0, W0); cu.scale.x = 0.5; }
    box(0.2, 0.2, 2.6, wD, 0.22, 6.68, 0, W0, 0.03); }
  [[-6.6, '#3a5a4a', '#1a1c2a', '#e8e4da'], [-2.4, '#5a3a4a', '#2a1a1a', '#a87a4a'], [2.4, '#3a4a6a', '#1a1c22', '#d8d0c0']].forEach(([z, bg, coat, hair]) => frameArt(g, Wh - 0.1, 4.3, z, -Math.PI / 2, 1.0, 1.3, portrait(bg, coat, hair)));
  { const ck = grp(g, Wh - 0.1, 5.0, 6.0, -Math.PI / 2); cyl(0.36, 0.36, 0.08, wD, 0, 0, 0, ck, 32).rotation.x = Math.PI / 2; const f = add(new THREE.Mesh(new THREE.CircleGeometry(0.31, 32), std('#fff', { map: canvasTex(128, 128, (x, W, H) => { x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1316'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(W / 2 + Math.cos(a) * 52 - 3, H / 2 + Math.sin(a) * 52 - 3, 6, 6); } x.lineWidth = 5; x.strokeStyle = '#1a1316'; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 26, H / 2 - 20); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 - 6, H / 2 - 44); x.stroke(); }) })), 0, 0, 0.045, ck); }
  for (const z of [4.0, -3.3]) { const dg = grp(g, Wh - 0.08, 0, z, -Math.PI / 2); box(1.4, 2.6, 0.08, wM, 0, 1.3, 0, dg, 0.02); box(1.6, 0.16, 0.14, wD, 0, 2.7, 0, dg, 0.02); for (const s of [-1, 1]) box(0.14, 2.7, 0.14, wD, s * 0.78, 1.35, 0, dg, 0.02); sph(0.04, brass, 0.5, 1.1, 0.07, dg, 8, 6); }
  { const ex = grp(g, Wh - 0.12, 3.05, 4.0, -Math.PI / 2); const t = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#c8202a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '800 60px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', W / 2, H / 2 + 3); }); add(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), glowTex(t, 1.2)), 0, 0, 0.02, ex); }
  // ---- lights: brass pendant lanterns down the room plus warm fill
  for (const z of [-6.75, -2.25, 2.25, 6.75]) for (const x of [-3.5, 3.5]) { cyl(0.012, 0.012, 1.3, brass, x, Ht - 0.95, z, g, 6); const lg = grp(g, x, Ht - 1.9, z); cyl(0.28, 0.2, 0.5, glowMat('#fff0d0', 1.4), 0, 0, 0, lg, 8).castShadow = false; cyl(0.32, 0.32, 0.06, brass, 0, 0.28, 0, lg, 8); cyl(0.22, 0.22, 0.05, brass, 0, -0.27, 0, lg, 8); }
  pointLight(set, '#fff0d8', 6, 16, 0, 4.2, -4.5, g, 'fixed'); pointLight(set, '#fff0d8', 5, 16, 0, 4.2, -0.5, g, 'fixed'); pointLight(set, '#fff0d8', 4, 16, 0, 4.2, 5.0, g, 'fixed');
  pointLight(set, '#ffe8c8', 3.0, 7, 0, 3.6, -5.2, g, 'fixed'); pointLight(set, '#dff0ff', 4, 14, -5.4, 4.0, 0.5, g, 'fixed');
  ink(g, 0.012);
  U.tables = tables;
  U.anchors = { floorY: 0, ceiling: Ht, judgeSeat: { floor: [0, 0.9, -7.05], seat: 0.72, ry: 0, faceFront: [0, 2.9, -6.9] }, benchTop: [0, 1.9, -6.1], gavel: [-0.9, 1.9, -6.05], seal: [0, 4.2, -8.75], flag: [-2.75, 0.92, -8.1],
    clerk: [[-1.6, 0.2, -5.3], [1.4, 0.2, -5.3]], witness: { floor: [4.6, 0.45, -6.6], seat: 0.5 },
    defendantStand: { p: [2.2, 0, -0.15], ry: Math.PI }, lawyerStand: { p: [3.25, 0, -0.15], ry: Math.PI }, defenceChairs: [[1.8, 0, -0.15], [2.6, 0, -0.15], [3.4, 0, -0.15]],
    prosecutorStand: { p: [-2.6, 0, -0.15], ry: Math.PI }, prosecutionChairs: [[-3.4, 0, -0.15], [-2.6, 0, -0.15], [-1.8, 0, -0.15]], lectern: [0, 0, -2.0], defenceTableTop: [2.6, 0.795, -1.0],
    bar: { z: 1.6, gate: [0, 0, 1.6] }, aisle: { x: 0, z: [1.6, 8.6] }, gallerySeats: [-1, 1].flatMap(s => [0, 1, 2, 3, 4].flatMap(r => [-1.8, -0.6, 0.6, 1.8].map(dx => [+(s * 3.6 + dx).toFixed(2), 0, +(2.9 + r * 1.2 - 0.05).toFixed(2)]))), gallerySeatH: 0.45 };
  U.cams = { wide: { p: [-1.2, 1.75, 8.3], l: [0.4, 2.2, -5.5], fov: 52, env: 'court', note: 'from the gallery: bench, seal, flag, counsel tables' },
    judge: { p: [0.7, 2.75, -3.0], l: [0, 2.7, -7.0], fov: 30, env: 'court', note: 'judge close (seated root at judgeSeat.floor, seat 0.72)' },
    defendant: { p: [1.0, 1.75, -3.2], l: [2.3, 1.6, -0.15], fov: 34, env: 'court', note: 'defendant standing at the defence table' },
    bench: { p: [0.7, 1.5, 1.0], l: [0, 2.5, -6.5], fov: 44, env: 'court', note: 'over the defence table up to the bench' } };
  set.updateMatrixWorld(true);
  return g; }
