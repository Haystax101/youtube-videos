// Tropical nature for the "sticky" look (MiloQ-style environments): coconut palms, a jungle island, a surf reef,
// hazy far islands, grass tufts and flowers. 1 unit = 1 m; sea level y = 0 (kit.js makeSea).
//
//   import * as N from '../../prototypes/sticky-look/nature.js';
//   const isl = N.island(THREE, { seed: 3, seaU: SEA.userData.U });   // seaU: shoreline foam rides the same swell as the sea
//   const p = N.palm(THREE, { height: 10, lean: 0.4, seed: 2 });       // leans toward local +x; rotate the group to aim it
//
// Every function returns a THREE.Group, origin at the base centre at sea level unless noted. Textures are painted once
// per module (kit.js paint, with height -> normal maps) and shared by every instance.
import { paint, rng, shade, blotch, brushClumps, foliageTint, FOLIAGE } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CACHE = {};
const once = (k, f) => CACHE[k] || (CACHE[k] = f());
const sstep = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- value noise ----------
function hash3(x, y, z) { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const c = (a, b, d) => hash3(xi + a, yi + b, zi + d);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), fx), x10 = lerp(c(0, 1, 0), c(1, 1, 0), fx), x01 = lerp(c(0, 0, 1), c(1, 0, 1), fx), x11 = lerp(c(0, 1, 1), c(1, 1, 1), fx);
  return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
}
const fbm = (x, y, z) => vnoise(x, y, z) * 0.6 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.1;

function fixNormals(g) { const n = g.attributes.normal; if (!n) return g; for (let i = 0; i < n.count; i++) { const x = n.getX(i), y = n.getY(i), z = n.getZ(i); if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) || x * x + y * y + z * z < 1e-6) n.setXYZ(i, 0, 1, 0); } n.needsUpdate = true; return g; }
function upNormals(THREE, g) { const n = new Float32Array(g.attributes.position.count * 3); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g; }
function shadowAll(g, cast = true, recv = true) { g.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = recv; } }); return g; }
// smooth normals on a non-indexed geometry (keeps its UV seams): average face normals of vertices sharing a position
function smoothNormals(THREE, g) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, acc = new Map(), key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); const a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)); const l = Math.hypot(a[0], a[1], a[2]) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  n.needsUpdate = true; return fixNormals(g);
}
// the sea's vertex swell (kit.js makeSea), so foam and shallows ride the same waves
const SWELL = 'sin(wq.x * 0.21 + uT * 1.1) * 0.09 + sin(wq.z * 0.17 - uT * 0.9) * 0.08 + sin((wq.x + wq.z) * 0.55 + uT * 1.9) * 0.025';
function waveMat(THREE, params, U, key, pulse = 0) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT;
    sh.vertexShader = 'uniform float uT;\nvarying float vPulse;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wq = modelMatrix * vec4(transformed, 1.0); transformed.y += ${SWELL};
      vPulse = sin(uT * 1.3 + wq.x * 0.31 + wq.z * 0.23);`);
    sh.fragmentShader = 'uniform float uT;\nvarying float vPulse;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
      diffuseColor.a *= 1.0 - ${pulse.toFixed(2)} * (0.5 + 0.5 * vPulse);`); };
  m.customProgramCacheKey = () => 'nwave' + key; return m;
}

// ================= TEXTURES =================
// coconut frond: a yellow-green rachis with long tapering leaflets swept toward the tip (tip at v = 1)
function frondTex(THREE, dead = false) {
  return once('frond' + dead, () => paint(THREE, 256, 1024, (x, hx, w, h) => {
    const r = rng(dead ? 17 : 3);
    const cols = dead ? ['#b08a4c', '#9a7440', '#c29c5a', '#8a6634'] : ['#3d8c2c', '#4a9c32', '#56aa38', '#367e28', '#62b23e', '#2f7426'];
    const leaf = (side, y0) => {
      const t = 1 - y0 / h; if (r() < 0.05) return;                                   // 0 at the base .. 1 at the tip; the odd gap
      const L = Math.max(14, w * 0.5 * Math.pow(Math.sin(Math.PI * (0.08 + 0.92 * Math.min(1, t * 1.05))), 0.6) * (0.86 + r() * 0.2));
      const a = 0.42 + t * 0.35 + (r() - 0.5) * 0.12, wb = 6.5 + r() * 2.5 - t * 2.5;
      const bx = w / 2 + side * 3, ex = bx + side * L * Math.cos(a), ey = y0 - L * Math.sin(a), cx = bx + side * L * 0.55 * Math.cos(a), cy = y0 - L * 0.55 * Math.sin(a) + L * 0.12;
      const col = cols[Math.floor(r() * cols.length)];
      const shape = (c) => { c.beginPath(); c.moveTo(bx, y0 - wb); c.quadraticCurveTo(cx, cy - wb * 1.3, ex, ey); c.quadraticCurveTo(cx, cy + wb * 1.3, bx, y0 + wb); c.closePath(); c.fill(); };
      const g = x.createLinearGradient(bx, y0, ex, ey); g.addColorStop(0, shade(col, 0.78)); g.addColorStop(0.6, col); g.addColorStop(1, dead ? shade(col, 1.1) : (r() < 0.25 ? '#a4a848' : shade(col, 1.12)));
      x.fillStyle = g; shape(x); x.strokeStyle = 'rgba(20,50,12,.35)'; x.lineWidth = 0.8; x.stroke();
      x.strokeStyle = dead ? 'rgba(230,200,140,.45)' : 'rgba(210,240,140,.45)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(bx, y0); x.quadraticCurveTo(cx, cy, ex, ey); x.stroke();
      hx.fillStyle = '#b4b4b4'; shape(hx); hx.strokeStyle = '#e8e8e8'; hx.lineWidth = 1.6; hx.beginPath(); hx.moveTo(bx, y0); hx.quadraticCurveTo(cx, cy, ex, ey); hx.stroke();
    };
    for (let y = h - 26; y > 6; y -= 8 + r() * 3) { leaf(-1, y + r() * 3); leaf(1, y + r() * 3); }
    // rachis: a tapering stalk down the middle
    x.fillStyle = dead ? '#8a6a3a' : '#a8b452'; x.beginPath(); x.moveTo(w / 2 - 7, h); x.lineTo(w / 2 - 1.5, 0); x.lineTo(w / 2 + 1.5, 0); x.lineTo(w / 2 + 7, h); x.fill();
    x.fillStyle = 'rgba(255,255,220,.35)'; x.fillRect(w / 2 - 1.5, 0, 2, h);
    hx.fillStyle = '#ffffff'; hx.beginPath(); hx.moveTo(w / 2 - 7, h); hx.lineTo(w / 2 - 1.5, 0); hx.lineTo(w / 2 + 1.5, 0); hx.lineTo(w / 2 + 7, h); hx.fill();
  }, { strength: 2.4 }));
}
// palm bark: four ring scars per tile (grooves at v = k/4), fibre streaks, a lighter lip above each scar
function barkTex(THREE) {
  return once('bark', () => paint(THREE, 256, 512, (x, hx, w, h) => {
    const r = rng(8), base = '#8e8272'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 90, [shade(base, 0.78), shade(base, 1.12), 'rgb(120,120,110)'], 0.08, 0.16, 10, 40);
    for (let i = 0; i < 160; i++) { const u = r() * w, y = r() * h, l = 20 + r() * 70; x.strokeStyle = r() < 0.6 ? 'rgba(60,45,30,.22)' : 'rgba(220,205,180,.18)'; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(u, y); x.lineTo(u + (r() - 0.5) * 4, y + l); x.stroke();
      hx.strokeStyle = r() < 0.5 ? 'rgba(90,90,90,.5)' : 'rgba(170,170,170,.5)'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(u, y); hx.lineTo(u, y + l); hx.stroke(); }
    const band = h / 4;
    for (let k = 0; k <= 4; k++) { const yg = k * band;          // groove (ring scar) at canvas y = yg; the ring above it is canvas y < yg
      const gH = hx.createLinearGradient(0, yg - band, 0, yg); gH.addColorStop(0, 'rgba(128,128,128,0)'); gH.addColorStop(0.75, 'rgba(200,200,200,.6)'); gH.addColorStop(0.93, 'rgba(235,235,235,.9)'); gH.addColorStop(1, 'rgba(40,40,40,1)');
      hx.fillStyle = gH; hx.fillRect(0, yg - band, w, band);
      const gC = x.createLinearGradient(0, yg - band, 0, yg); gC.addColorStop(0, 'rgba(50,35,20,.18)'); gC.addColorStop(0.55, 'rgba(0,0,0,0)'); gC.addColorStop(0.9, 'rgba(235,220,190,.28)'); gC.addColorStop(1, 'rgba(235,220,190,.0)');
      x.fillStyle = gC; x.fillRect(0, yg - band, w, band);
      for (let u = 0; u < w; u += 6) { const d = 2 + r() * 3; x.fillStyle = 'rgba(45,30,18,.85)'; x.fillRect(u, yg - d / 2 + (r() - 0.5) * 2, 6.5, d); hx.fillStyle = '#202020'; hx.fillRect(u, yg - d / 2, 6.5, d); }
      for (let i = 0; i < 5; i++) { const u = r() * w; x.fillStyle = 'rgba(45,30,18,.5)'; x.fillRect(u, yg - 9 - r() * 10, 2, 6 + r() * 8); } }
  }, { strength: 3 }));
}
// leaf-clump skin for the jungle canopies (Ricks look): ~195 painterly brush clumps in four tiers (kit.js brushClumps)
function canopyTex(THREE) {
  return once('canopy', () => paint(THREE, 512, 512, (x, hx, w, h) => brushClumps(x, hx, w, h, rng(12)), { rx: 4, ry: 2, strength: 2.2 }));
}
// a cluster of leaves on a transparent card (for canopy fringes and bushes)
function leafCardTex(THREE) {
  return once('leafcard', () => paint(THREE, 256, 256, (x, hx, w, h) => {
    const r = rng(19), cols = ['#2f6a4a', '#3f8242', '#4f9a3a', '#66ae40', '#7cc046', '#92cc48', '#a8d84a'];
    for (let i = 0; i < 70; i++) { const k = i / 70, a = r() * Math.PI * 2, d = Math.pow(r(), 0.8) * w * 0.3, cx = w / 2 + Math.cos(a) * d, cy = h / 2 + Math.sin(a) * d, L = 16 + r() * 16, rot = a + (r() - 0.5) * 1.2;
      const col = cols[Math.min(6, Math.floor((k * 0.6 + r() * 0.5) * 7))];
      for (const [c, f] of [[x, col], [hx, `rgb(${120 + k * 120},0,0)`]]) { c.save(); c.translate(cx, cy); c.rotate(rot); c.fillStyle = f; c.beginPath(); c.moveTo(-L * 0.3, 0); c.quadraticCurveTo(L * 0.3, -L * 0.42, L, 0); c.quadraticCurveTo(L * 0.3, L * 0.42, -L * 0.3, 0); c.fill(); c.restore(); }
      x.save(); x.translate(cx, cy); x.rotate(rot); x.strokeStyle = 'rgba(16,40,10,.3)'; x.lineWidth = 1; x.stroke(); x.strokeStyle = 'rgba(220,250,160,.18)'; x.beginPath(); x.moveTo(-L * 0.2, 0); x.lineTo(L * 0.85, 0); x.stroke(); x.restore(); }
  }, { strength: 2.2 }));
}
// neutral warm ground (tinted by vertex colours: dry sand, wet sand, jungle floor): grains, ripples, small shells
function groundTex(THREE) {
  return once('ground', () => paint(THREE, 512, 512, (x, hx, w, h) => {
    const r = rng(22), base = '#f3ece0'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 300, [shade(base, 0.86), shade(base, 1.04), 'rgb(220,200,170)'], 0.06, 0.14, 8, 40);
    for (let i = 0; i < 30; i++) { const y = r() * h, ph = r() * 7, u0 = r() * w, ln = 80 + r() * 200, f2 = 0.02 + r() * 0.03; for (const [c, s, lw] of [[x, `rgba(150,125,90,${0.04 + r() * 0.05})`, 3], [hx, 'rgba(150,150,150,.6)', 4]]) { c.strokeStyle = s; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath();
      for (let u = u0; u <= u0 + ln; u += 10) { const v = y + Math.sin(u * f2 + ph) * 7; u === u0 ? c.moveTo(u, v) : c.lineTo(u, v); } c.stroke(); } }
    for (let i = 0; i < 3000; i++) { const u = r() * w, v = r() * h; x.fillStyle = r() < 0.5 ? 'rgba(120,95,60,.1)' : 'rgba(255,255,255,.18)'; x.fillRect(u, v, 1, 1); }
    for (let i = 0; i < 10; i++) { const u = r() * w, v = r() * h, s = 1.2 + r() * 1.8; x.fillStyle = r() < 0.5 ? '#fbf3e6' : '#d8c2a6'; x.beginPath(); x.ellipse(u, v, s, s * 0.7, r() * 3, 0, 7); x.fill();
      x.strokeStyle = 'rgba(120,90,60,.4)'; x.lineWidth = 0.8; x.stroke(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.ellipse(u, v, s, s * 0.7, 0, 0, 7); hx.fill(); }
  }, { strength: 1.1 }));
}
// rock: weathered grey-brown stone with cracks, faint strata and a little lichen
function rockTex(THREE) {
  return once('rock', () => paint(THREE, 512, 512, (x, hx, w, h) => {
    const r = rng(31), base = '#b4aea4'; x.fillStyle = base; x.fillRect(0, 0, w, h);
    blotch(x, w, h, r, 160, [shade(base, 0.72), shade(base, 1.15), 'rgb(120,110,96)', 'rgb(150,150,150)'], 0.1, 0.22, 14, 70);
    for (let i = 0; i < 14; i++) { const y = r() * h; x.fillStyle = `rgba(60,55,50,${0.06 + r() * 0.06})`; x.fillRect(0, y, w, 3 + r() * 8); }
    for (let i = 0; i < 22; i++) { let u = r() * w, v = r() * h; const steps = 5 + Math.floor(r() * 8); x.beginPath(); hx.beginPath(); x.moveTo(u, v); hx.moveTo(u, v);
      for (let s = 0; s < steps; s++) { u += (r() - 0.5) * 40; v += (r() - 0.3) * 30; x.lineTo(u, v); hx.lineTo(u, v); }
      x.strokeStyle = 'rgba(45,38,32,.28)'; x.lineWidth = 1 + r(); x.stroke(); hx.strokeStyle = 'rgba(40,40,40,.7)'; hx.lineWidth = 2.5; hx.stroke();
      x.strokeStyle = 'rgba(230,225,215,.16)'; x.lineWidth = 1; x.save(); x.translate(1.5, 1.5); x.stroke(); x.restore(); }
    for (let i = 0; i < 40; i++) { const u = r() * w, v = r() * h, s = 3 + r() * 9; x.fillStyle = r() < 0.6 ? 'rgba(170,175,110,.35)' : 'rgba(225,222,205,.35)'; x.beginPath(); x.ellipse(u, v, s, s * 0.7, r() * 3, 0, 7); x.fill(); }
  }, { strength: 2.6 }));
}
// broken foam lace, dense at v = 0 and thinning out by v = 1 (horizontally tileable)
function foamLace(THREE) {
  return once('foam', () => { const w = 512, h = 128, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), r = rng(41);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.15)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 1100; i++) { const v = Math.pow(r(), 0.6) * h, u = r() * w, k = v / h, s = 1 + r() * (1.5 + k * 7); x.fillStyle = `rgba(0,0,0,${0.75 + r() * 0.25})`;
      for (const ox of [-w, 0, w]) { x.beginPath(); x.ellipse(u + ox, v, s * (1.3 + r()), s, (r() - 0.5) * 0.8, 0, 7); x.fill(); } }
    x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 60; i++) { const v = r() * h * 0.5, u = r() * w, l = 20 + r() * 60; x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1 + r() * 1.5; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v + (r() - 0.5) * 10, u + l, v + (r() - 0.5) * 6); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; });
}
// spray: a burst of white droplets and mist for splash cards
function sprayTex(THREE) {
  return once('spray', () => { const w = 256, h = 256, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), r = rng(43);
    for (let i = 0; i < 60; i++) { const a = (r() - 0.5) * 1.6, d = Math.pow(r(), 0.8) * h * 0.7, u = w / 2 + Math.sin(a) * d * 0.7, v = h - 20 - Math.cos(a) * d, s = 14 + r() * 30;
      const g = x.createRadialGradient(u, v, 0, u, v, s); g.addColorStop(0, `rgba(255,255,255,${0.22 + r() * 0.2})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(u - s, v - s, s * 2, s * 2); }
    for (let i = 0; i < 160; i++) { const a = (r() - 0.5) * 2, d = Math.pow(r(), 0.6) * h * 0.85, u = w / 2 + Math.sin(a) * d * 0.7, v = h - 20 - Math.cos(a) * d; x.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.4})`; x.beginPath(); x.arc(u, v, 0.8 + r() * 2, 0, 7); x.fill(); }
    const g = x.createLinearGradient(0, h - 30, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, h - 30, w, 30);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
}

// ================= SHARED MATERIALS =================
const mats = (THREE) => once('mats', () => {
  const F = frondTex(THREE), D = frondTex(THREE, true), B = barkTex(THREE), C = canopyTex(THREE), G = groundTex(THREE), R = rockTex(THREE);
  const T = {
    frond: new THREE.MeshStandardMaterial({ map: F.map, normalMap: F.normalMap, normalScale: new THREE.Vector2(0.7, 0.7), alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.62 }),
    dead: new THREE.MeshStandardMaterial({ map: D.map, normalMap: D.normalMap, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.85 }),
    bark: new THREE.MeshStandardMaterial({ map: B.map, normalMap: B.normalMap, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.88 }),
    crown: new THREE.MeshStandardMaterial({ color: '#7a6a3c', map: B.map, normalMap: B.normalMap, roughness: 0.85 }),
    nut: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }),
    canopy: new THREE.MeshStandardMaterial({ map: C.map, normalMap: C.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.78 }),
    leafCard: (() => { const L = leafCardTex(THREE), m = new THREE.MeshStandardMaterial({ map: L.map, normalMap: L.normalMap, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.78 });
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;'); }; m.customProgramCacheKey = () => 'leafcard'; return m; })(),
    trunk: new THREE.MeshStandardMaterial({ color: '#9a8a74', map: B.map, roughness: 0.9 }),
    ground: new THREE.MeshStandardMaterial({ map: G.map, normalMap: G.normalMap, normalScale: new THREE.Vector2(0.8, 0.8), vertexColors: true, roughness: 0.95 }),
    rock: new THREE.MeshStandardMaterial({ map: R.map, normalMap: R.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), vertexColors: true, roughness: 0.82 }),
    grass: new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }),
    petal: new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 }),
  };
  for (const k of ['frond', 'canopy', 'leafCard', 'grass']) foliageTint(THREE, T[k]);   // lit warm / shade cool foliage
  return T;
});

// ================= PALM =================
// trunk along a curve that bends out near the base and straightens toward the crown (lean toward local +x)
function trunkGeo(THREE, H, lean, { radial = 10, ring = 0.3, rows = 2, rBase = 0.21 } = {}) {
  const P = (s) => new THREE.Vector3(H * lean * 0.5 * (1 - (1 - s) * (1 - s)) + H * lean * 0.12 * s * s * s, H * s, 0);
  const N = 240, tab = [0]; for (let i = 1; i <= N; i++) tab.push(tab[i - 1] + P(i / N).distanceTo(P((i - 1) / N)));
  const len = tab[N], sAt = (l) => { let i = 1; while (i < N && tab[i] < l) i++; const k = (l - tab[i - 1]) / (tab[i] - tab[i - 1] || 1); return (i - 1 + k) / N; };
  const ls = []; const nr = Math.max(1, Math.round(len / ring)), rl = len / nr;
  for (let k = 0; k < nr; k++) { ls.push([k * rl, 0.93]); if (rows > 1) ls.push([k * rl + rl * 0.18, 1.04]); if (rows > 2) ls.push([k * rl + rl * 0.6, 1.0]); } ls.push([len, 0.93]);
  const pos = [], uv = [], idx = [], B = new THREE.Vector3(0, 0, 1);
  for (const [l, f] of ls) { const s = sAt(l), p = P(s), t = P(Math.min(1, s + 0.002)).sub(P(Math.max(0, s - 0.002))).normalize(), n = new THREE.Vector3(t.y, -t.x, 0);
    const rr = (rBase * (1 - 0.28 * s) + 0.17 * Math.exp(-l / 0.55)) * f;
    for (let j = 0; j <= radial; j++) { const a = j / radial * Math.PI * 2, wob = 1 + 0.04 * Math.sin(a * 3 + l * 2.3); pos.push(p.x + (Math.cos(a) * n.x) * rr * wob, p.y + Math.cos(a) * n.y * rr * wob, Math.sin(a) * rr * wob); uv.push(j / radial * 2, l / (rl * 4)); } }
  for (let i = 0; i < ls.length - 1; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const top = P(1), tt = P(1).sub(P(0.99)).normalize(); return { g, top, tt };
}
// one arching frond along local +z: leaflets droop from the rachis (an inverted V), tip at v = 1
function frondGeo(THREE, len, width, e0, droop, rows, twist = 0) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= rows; i++) { const t = i / rows, y = len * (t * Math.sin(e0)) - droop * len * t * t, z = len * t * Math.cos(e0) * (1 - 0.12 * t);
    const hw = width / 2 * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.3))), fold = -hw * (0.42 - 0.2 * t), tw = twist * t;
    const side = (s) => [s * hw * Math.cos(tw), y + fold + s * hw * Math.sin(tw), z];
    pos.push(...side(-1), 0, y, z, ...side(1)); uv.push(0, t, 0.5, t, 1, t); }
  for (let i = 0; i < rows; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function palm(THREE, opts = {}) {
  const { seed = 1, lod = 'high' } = opts, r = rng(seed * 7919 + 13), M = mats(THREE);
  const H = opts.height ?? (7 + r() * 6), lean = opts.lean ?? (0.15 + r() * 0.3), hi = lod === 'high';
  const grp = new THREE.Group(); grp.name = 'palm';
  const T = trunkGeo(THREE, H, lean, hi ? { radial: 10, ring: 0.3, rows: 2 } : { radial: 6, ring: 0.6, rows: 1 });
  grp.add(new THREE.Mesh(T.g, M.bark));
  const top = T.top.clone();
  // crown: a fibrous bulb where the fronds start
  const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, hi ? 2 : 0), M.crown); bulb.scale.set(1, 1.25, 1); bulb.position.copy(top).addScaledVector(T.tt, 0.05); grp.add(bulb);
  // fronds: young ones arch upward, old ones droop, one dead hanging frond
  const nF = opts.fronds ?? (hi ? 10 + Math.floor(r() * 3) : 9), geos = [], dgeos = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < nF; i++) { const k = i / nF, len = (hi ? 4.2 : 4.0) + r() * 1.4, old = (i % 3), e0 = [0.95, 0.45, 0.05][old] + (r() - 0.5) * 0.25, droop = [0.35, 0.5, 0.62][old] + r() * 0.1;
    const g = frondGeo(THREE, len, 1.7 + r() * 0.35, e0, droop, hi ? 10 : 5, (r() - 0.5) * 0.5);
    e.set(0, k * Math.PI * 2 + i * 2.39996 * 0.3 + r() * 0.3, 0, 'YXZ'); q.setFromEuler(e); m4.compose(top.clone().add(new THREE.Vector3(0, 0.12 - old * 0.08, 0)), q, new THREE.Vector3(1, 1, 1)); g.applyMatrix4(m4); geos.push(g); }
  if (hi || r() < 0.5) for (let i = 0; i < (hi ? 2 : 1); i++) { const g = frondGeo(THREE, 3.2 + r(), 1.3, -1.1 - r() * 0.3, 0.12, hi ? 6 : 4, 0.3); e.set(0, r() * Math.PI * 2, 0); q.setFromEuler(e); m4.compose(top.clone().add(new THREE.Vector3(0, -0.15, 0)), q, new THREE.Vector3(1, 1, 1)); g.applyMatrix4(m4); dgeos.push(g); }
  grp.add(new THREE.Mesh(mergeGeometries(geos), M.frond)); if (dgeos.length) grp.add(new THREE.Mesh(mergeGeometries(dgeos), M.dead));
  // coconuts hanging under the crown
  const nN = opts.coconuts ?? (hi ? 3 + Math.floor(r() * 4) : 0);
  if (nN) { const ng = [];
    for (let i = 0; i < nN; i++) { const g = new THREE.IcosahedronGeometry(0.14, 1); g.scale(1, 1.12, 0.95); const a = i / nN * Math.PI * 2 + r() * 0.5, c = new THREE.Color(r() < 0.65 ? '#5f7a24' : r() < 0.5 ? '#8a6a2c' : '#a0882e').multiplyScalar(0.85 + r() * 0.3);
      g.translate(top.x + Math.cos(a) * 0.3, top.y - 0.22 - r() * 0.15, top.z + Math.sin(a) * 0.3); const col = []; const p = g.attributes.position; for (let v = 0; v < p.count; v++) { const k = 0.75 + 0.25 * (p.getY(v) - top.y + 0.4) / 0.4; col.push(c.r * k, c.g * k, c.b * k); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); ng.push(smoothNormals(THREE, g)); }
    grp.add(new THREE.Mesh(mergeGeometries(ng), M.nut)); }
  grp.userData.top = top; return shadowAll(grp);
}

// ================= ROCKS =================
// chunky faceted rock: a jittered icosahedron sliced by a few random planes (Synty-style flat facets)
function rockGeo(THREE, seed, { detail = 1, jag = 0.22, cuts = 5, sharp = 0 } = {}) {
  const r = rng(seed * 104729 + 7), g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, o = [r() * 50, r() * 50, r() * 50];
  const planes = []; for (let i = 0; i < cuts; i++) { const v = new THREE.Vector3(r() - 0.5, (r() - 0.3) * 1.2, r() - 0.5).normalize(); planes.push([v, 0.62 + r() * 0.25]); }
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm(v.x * 1.4 + o[0], v.y * 1.4 + o[1], v.z * 1.4 + o[2]); v.multiplyScalar(1 + (n - 0.5) * 2 * jag);
    if (sharp) { const up = Math.max(0, v.y); v.x *= 1 - up * sharp * 0.6; v.z *= 1 - up * sharp * 0.6; v.y *= 1 + up * sharp; }
    for (const [pn, d] of planes) { const k = v.dot(pn); if (k > d) v.addScaledVector(pn, d - k); } p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return fixNormals(g);
}
// colour a rock by world height: wet dark band + algae near the water line, dry pale top
function tintRock(THREE, g, { dry = '#9a948a', wet = '#3a3d3a', algae = '#2f4a30', top = 4 } = {}) {
  const p = g.attributes.position, col = [], D = new THREE.Color(dry), W = new THREE.Color(wet), A = new THREE.Color(algae), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); c.copy(W).lerp(D, sstep(0.25, 1.4, y)); if (y < 0.45) c.lerp(A, 0.55 * (1 - sstep(-0.2, 0.45, y))); c.multiplyScalar(0.9 + 0.2 * sstep(0, top, y)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}
export function rock(THREE, opts = {}) {
  const { seed = 1, size = [1.2, 0.8, 1], sink = 0.25 } = opts, g = rockGeo(THREE, seed, { jag: opts.jag ?? 0.2 });
  g.scale(size[0], size[1], size[2]); g.translate(0, size[1] * (1 - sink * 2), 0); tintRock(THREE, g, { dry: opts.color || '#e0d8cc', wet: opts.wet || '#9a9080', algae: opts.algae || '#8a8a60', top: size[1] * 2 });
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, mats(THREE).rock)); return shadowAll(grp);
}

// ================= GRASS AND FLOWERS =================
function bladeGeo(THREE, r, n, h, spread, base = '#3a6a22', tip = '#a8cc54') {
  const pos = [], col = [], nor = [], idx = [], B = new THREE.Color(base), T = new THREE.Color(tip), c = new THREE.Color();
  for (let b = 0; b < n; b++) { const a = r() * Math.PI * 2, hh = h * (0.55 + r() * 0.6), bend = (0.25 + r() * 0.5) * hh, w = 0.025 + r() * 0.02, ox = (r() - 0.5) * spread, oz = (r() - 0.5) * spread;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, v0 = pos.length / 3, tint = 0.85 + r() * 0.3;
    for (let s = 0; s <= 3; s++) { const t = s / 3, ww = w * (1 - t * 0.85), x = ox + dx * bend * t * t, y = hh * (t - 0.18 * t * t), z = oz + dz * bend * t * t;
      c.copy(B).lerp(T, Math.pow(t, 0.8)).multiplyScalar(tint);
      if (s < 3) { pos.push(x - px * ww, y, z - pz * ww, x + px * ww, y, z + pz * ww); col.push(c.r, c.g, c.b, c.r, c.g, c.b); nor.push(dx * 0.3, 1, dz * 0.3, dx * 0.3, 1, dz * 0.3); }
      else { pos.push(x, y, z); col.push(c.r, c.g, c.b); nor.push(dx * 0.3, 1, dz * 0.3); } }
    for (let s = 0; s < 2; s++) { const a0 = v0 + s * 2; idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); } idx.push(v0 + 4, v0 + 5, v0 + 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.normalizeNormals(); return g;
}
export function grassTuft(THREE, opts = {}) {
  const r = rng((opts.seed ?? 1) * 31 + 5), h = opts.height ?? 0.45, g = bladeGeo(THREE, r, opts.blades ?? 18, h, h * 0.35, opts.base, opts.tip);
  const grp = new THREE.Group(); const m = new THREE.Mesh(g, mats(THREE).grass); m.castShadow = true; m.receiveShadow = true; grp.add(m); return grp;
}
export function flowers(THREE, opts = {}) {
  const r = rng((opts.seed ?? 1) * 53 + 9), h = opts.height ?? 0.4, M = mats(THREE);
  const grp = grassTuft(THREE, { seed: opts.seed, height: h * 0.8, blades: 12 });
  const palette = opts.colors || [['#e8323a', '#ffd24a'], ['#ff7ab0', '#fff0a0'], ['#ffd23a', '#e8701a'], ['#fbf6ee', '#ffc83a']];
  const pal = palette[Math.floor(r() * palette.length)], n = opts.count ?? (3 + Math.floor(r() * 3)), pos = [], col = [], idx = [], P = new THREE.Color(pal[0]), C = new THREE.Color(pal[1]), S = new THREE.Color('#4a7a2a');
  const quad = (a, b, c2, d) => idx.push(a, b, c2, a, c2, d);
  for (let f = 0; f < n; f++) { const x = (r() - 0.5) * h * 0.5, z = (r() - 0.5) * h * 0.5, y = h * (0.7 + r() * 0.45), s = 0.08 + r() * 0.04, tilt = (r() - 0.5) * 0.6, rot = r() * 6;
    let v0 = pos.length / 3; pos.push(x - 0.006, 0, z, x + 0.006, 0, z, x + 0.006, y, z, x - 0.006, y, z); for (let k = 0; k < 4; k++) col.push(S.r, S.g, S.b); quad(v0, v0 + 1, v0 + 2, v0 + 3);
    v0 = pos.length / 3; pos.push(x, y + 0.01, z); col.push(C.r, C.g, C.b);
    for (let k = 0; k < 10; k++) { const a = rot + k / 10 * Math.PI * 2, rr = k % 2 ? s * 0.45 : s, cup = k % 2 ? 0.0 : s * 0.35; pos.push(x + Math.cos(a) * rr, y + cup + Math.cos(a) * tilt * rr, z + Math.sin(a) * rr); const pc = P.clone().multiplyScalar(k % 2 ? 0.8 : 1.05); col.push(pc.r, pc.g, pc.b); }
    for (let k = 0; k < 10; k++) idx.push(v0, v0 + 1 + k, v0 + 1 + (k + 1) % 10); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M.petal); m.castShadow = true; grp.add(m); return grp;
}

// ================= ISLAND =================
// Caribbean island, ~140 x 90 m, origin at its centre at sea level. userData.groundAt(x, z) gives the terrain height,
// userData.shore(angle, d) the local point at normalised distance d (1 = water line) in direction `angle`.
export function island(THREE, opts = {}) {
  const seed = opts.seed ?? 1, r = rng(seed * 7 + 1), M = mats(THREE), A = (opts.size?.[0] ?? 140) / 2, B = (opts.size?.[1] ?? 90) / 2;
  const U = opts.seaU || { uT: { value: 0 } };
  const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  const Rf = (a) => 1 + 0.07 * Math.sin(a * 2 + ph[0]) + 0.06 * Math.sin(a * 3 + ph[1]) + 0.035 * Math.sin(a * 5 + ph[2]) + 0.02 * Math.sin(a * 9 + ph[3]);
  const hillX = (r() - 0.5) * A * 0.5, hillZ = -B * 0.2 + (r() - 0.5) * B * 0.3, hillH = opts.hill ?? (20 + r() * 8), hillS = A * 0.32;
  const normD = (x, z) => { const a = Math.atan2(z / B, x / A); return [Math.hypot(x / A, z / B) / Rf(a), a]; };
  const heightD = (d, x, z) => {
    if (d >= 1) return -Math.min(4, (d - 1) * 22) - 0.02;
    if (d >= 0.8) { const k = (1 - d) / 0.2; return 1.3 * Math.pow(k, 0.85); }
    const bank = 1.3 + 1.2 * sstep(0.8, 0.6, d), hill = hillH * Math.exp(-((x - hillX) ** 2 + (z - hillZ) ** 2) / (2 * hillS * hillS)) * sstep(0.85, 0.45, d);
    return bank + hill + (fbm(x * 0.06, 3, z * 0.06) - 0.5) * 3 * sstep(0.8, 0.6, d); };
  const groundAt = (x, z) => heightD(normD(x, z)[0], x, z);
  const at = (a, d) => { const R = Rf(a) * d; return new THREE.Vector3(Math.cos(a) * R * A, 0, Math.sin(a) * R * B); };
  const grp = new THREE.Group(); grp.name = 'island';

  // --- terrain: polar grid, dense at the beach ---
  const rings = [0.1, 0.25, 0.4, 0.52, 0.62, 0.7, 0.76, 0.8, 0.83, 0.86, 0.89, 0.92, 0.945, 0.965, 0.98, 0.99, 1.0, 1.015, 1.035, 1.07, 1.12, 1.2, 1.3];
  const SEG = 80, pos = [], col = [], uv = [], idx = [];
  const cDry = new THREE.Color('#f6e2b4'), cWet = new THREE.Color('#c9a874'), cSea = new THREE.Color('#b89c6c'), cGrass = new THREE.Color('#8fae4a'), cJung = new THREE.Color('#6a7a3a'), c = new THREE.Color();
  const vert = (x, z, d) => { const y = heightD(d, x, z); pos.push(x, y, z); uv.push(x / 7, z / 7);
    if (d > 1.0) c.copy(cWet).lerp(cSea, sstep(1.0, 1.08, d)); else if (d > 0.93) c.copy(cDry).lerp(cWet, sstep(0.94, 0.995, d)); else if (d > 0.81) c.copy(cDry).multiplyScalar(0.97 + 0.06 * fbm(x * 0.2, 1, z * 0.2)); else c.copy(cJung).lerp(cGrass, sstep(0.72, 0.8, d)).lerp(cDry, sstep(0.79, 0.815, d));
    col.push(c.r, c.g, c.b); };
  vert(0, 0, 0);
  for (const d of rings) for (let j = 0; j < SEG; j++) { const a = j / SEG * Math.PI * 2, R = Rf(a) * d, jit = d < 0.78 ? (hash3(j, d * 50, seed) - 0.5) * 0.02 : 0; vert(Math.cos(a + jit) * R * A, Math.sin(a + jit) * R * B, d); }
  for (let j = 0; j < SEG; j++) idx.push(0, 1 + (j + 1) % SEG, 1 + j);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < SEG; j++) { const a = 1 + i * SEG + j, b = 1 + i * SEG + (j + 1) % SEG, a2 = a + SEG, b2 = b + SEG; idx.push(a, b, a2, b, b2, a2); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, M.ground); terrain.receiveShadow = true; terrain.castShadow = true; grp.add(terrain);

  // --- shallows and surf: rings riding the sea swell ---
  const band = (d0, d1, rows, colorFn, uRep) => { const P = [], C = [], UV = [], I = [];
    for (let i = 0; i <= rows; i++) { const d = lerp(d0, d1, i / rows); for (let j = 0; j <= SEG; j++) { const a = j / SEG * Math.PI * 2, R = Rf(a) * d; P.push(Math.cos(a) * R * A, 0, Math.sin(a) * R * B); UV.push(j / SEG * uRep, i / rows); C.push(...colorFn(i / rows, a)); } }
    for (let i = 0; i < rows; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + 1, a2 = a + SEG + 1, b2 = a2 + 1; I.push(a, b, a2, b, b2, a2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return upNormals(THREE, g); };
  const shallowC = new THREE.Color(opts.shallow || '#5fd8cc');
  const shallow = new THREE.Mesh(band(0.97, 1.32, 5, (k) => [shallowC.r, shallowC.g, shallowC.b, 0.92 * Math.pow(1 - k, 1.4)], 1),
    waveMat(THREE, { vertexColors: true, transparent: true, depthWrite: false, roughness: 0.15, envMapIntensity: 0.8 }, U, 'shallow'));
  shallow.position.y = 0.1; shallow.renderOrder = 1; shallow.receiveShadow = true; grp.add(shallow);
  const circ = Math.PI * (3 * (A + B) - Math.sqrt((3 * A + B) * (A + 3 * B)));
  const foam = new THREE.Mesh(band(0.975, 1.035, 2, (k) => [1, 1, 1, 0.95 * (1 - k * 0.6)], Math.round(circ / 9)),
    waveMat(THREE, { vertexColors: true, map: foamLace(THREE), transparent: true, depthWrite: false, roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.08 }, U, 'foam', 0.35));
  foam.position.y = 0.16; foam.renderOrder = 2; foam.receiveShadow = true; grp.add(foam);
  const foam2 = new THREE.Mesh(band(1.05, 1.1, 1, (k) => [1, 1, 1, 0.5 * (1 - k)], Math.round(circ / 13)), waveMat(THREE, { vertexColors: true, map: foamLace(THREE), transparent: true, depthWrite: false, roughness: 0.9 }, U, 'foam2', 0.8));
  foam2.position.y = 0.14; foam2.renderOrder = 2; grp.add(foam2);

  // --- jungle: instanced leaf-skinned canopies (three shapes) with alpha leaf-cluster cards on their surface that
  //     break the silhouette (the cards take the canopy's own normal, so they shade as one soft mass) ---
  const canopyShape = (s, detail, lobes, nCards) => { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3(), cc = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm(v.x * 1.8 + s, v.y * 1.8, v.z * 1.8 - s); let k = 1 + (n - 0.5) * lobes;
      v.multiplyScalar(k); if (v.y < -0.25) v.y = -0.25 + (v.y + 0.25) * 0.35; v.y *= 0.82; p.setXYZ(i, v.x, v.y, v.z);
      const ao = lerp(0.5, 1.15, sstep(-0.4, 0.75, v.y)) * (0.88 + 0.24 * n); cc.push(ao, ao, ao); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); smoothNormals(THREE, g);
    // cards
    const rc = rng(s * 31 + 7), N = g.attributes.normal, P = [], NN = [], C = [], UV = [], I = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 0, 1), nv = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
    for (let c = 0; c < nCards; c++) { let i; do { i = Math.floor(rc() * p.count); } while (p.getY(i) < -0.05 && rc() < 0.9);
      v.fromBufferAttribute(p, i); nv.fromBufferAttribute(N, i); const ao = g.attributes.color.getX(i) * 1.05, sz = 0.32 + rc() * 0.18;
      q.setFromUnitVectors(up, nv.clone().lerp(new THREE.Vector3(0, 1, 0), 0.25).normalize()); const spin = rc() * 6.28;
      t1.set(Math.cos(spin), Math.sin(spin), 0).applyQuaternion(q); t2.set(-Math.sin(spin), Math.cos(spin), 0).applyQuaternion(q);
      const o = v.clone().addScaledVector(nv, 0.06), b = P.length / 3;
      for (const [a, bb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(o.x + (t1.x * a + t2.x * bb) * sz, o.y + (t1.y * a + t2.y * bb) * sz, o.z + (t1.z * a + t2.z * bb) * sz); NN.push(nv.x, nv.y, nv.z); C.push(ao, ao, ao); UV.push((a + 1) / 2, (bb + 1) / 2); }
      I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); cg.setIndex(I);
    return [g, cg]; };
  const shapes = [canopyShape(1, 2, 0.8, 18), canopyShape(7, 1, 0.6, 12), canopyShape(3, 1, 0.55, 12)];
  const trees = [[], [], []], trunks = [];
  const tryPlace = (spacing, list, sMin, sMax, dMax, limit, bush = false, dMin = 0) => { const cand = [];
    for (let gx = -A; gx <= A; gx += spacing) for (let gz = -B; gz <= B; gz += spacing) { const x = gx + (r() - 0.5) * spacing * 0.9, z = gz + (r() - 0.5) * spacing * 0.9, [d] = normD(x, z); if (d <= dMax && d >= dMin) cand.push([x, z, d, r()]); }
    cand.sort((a, b) => a[3] - b[3]);
    for (const [x, z, d] of cand.slice(0, limit)) {
      const edge = sstep(0.62, dMax, d), s = lerp(sMax, sMin, edge * 0.7) * (0.8 + r() * 0.4), y0 = groundAt(x, z), trunkH = bush ? -s * 0.05 : s * (0.5 + 0.7 * r()) * (0.5 + edge);
      list.push({ x, z, y: y0 + trunkH + s * 0.35, s, ry: r() * 6, hue: r() }); if (!bush && (edge > 0.3 || r() < 0.1)) trunks.push({ x, z, y0, h: trunkH + s * 0.2, r: 0.1 + s * 0.022 }); } };
  tryPlace(10, trees[0], 5, 8, 0.76, opts.bigTrees ?? 40);
  tryPlace(7.5, trees[1], 3.4, 5.2, 0.78, opts.trees ?? 56);
  tryPlace(6, trees[2], 1.4, 2.6, 0.8, opts.bushes ?? 36, true);
  tryPlace(3.2, trees[2], 1.0, 2.0, 0.8, opts.edgeBushes ?? 55, true, 0.68);
  const dummy = new THREE.Object3D();
  trees.forEach((list, k) => { if (!list.length) return; const im = new THREE.InstancedMesh(shapes[k][0], M.canopy, list.length), ic = new THREE.InstancedMesh(shapes[k][1], M.leafCard, list.length);
    im.castShadow = im.receiveShadow = ic.castShadow = ic.receiveShadow = true;
    list.forEach((t, i) => { dummy.position.set(t.x, t.y, t.z); dummy.rotation.set(0, t.ry, 0); dummy.scale.set(t.s, t.s * (0.8 + hash3(i, k, 1) * 0.3), t.s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); ic.setMatrixAt(i, dummy.matrix);
      const h = t.hue; const cc = new THREE.Color(); if (h < 0.1) cc.setHSL(0.17, 0.5, 0.72); else if (h < 0.2) cc.setHSL(0.3, 0.2, 0.55); else cc.setHSL(0.22 + h * 0.07, 0.28 + h * 0.15, 0.6 + (h - 0.5) * 0.16);
      cc.multiplyScalar(1.45); im.setColorAt(i, cc); ic.setColorAt(i, cc); });
    grp.add(im, ic); });
  if (trunks.length) { const tg2 = new THREE.CylinderGeometry(0.7, 1, 1, 6, 1, true); tg2.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(tg2, M.trunk, trunks.length); im.castShadow = true;
    trunks.forEach((t, i) => { dummy.position.set(t.x, t.y0 - 0.3, t.z); dummy.rotation.set((hash3(i, 2, 3) - 0.5) * 0.2, 0, (hash3(i, 4, 5) - 0.5) * 0.2); dummy.scale.set(t.r, t.h + 0.3, t.r); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); grp.add(im); }

  // --- palms along the beach, leaning out to sea, and a few poking out of the jungle ---
  const nP = opts.palms ?? 16;
  for (let i = 0; i < nP; i++) { const a = i / nP * Math.PI * 2 + (r() - 0.5) * 0.25, d = 0.79 + r() * 0.07, p = at(a, d);
    const pl = palm(THREE, { seed: seed * 100 + i, lod: 'low', height: 8 + r() * 5, lean: 0.25 + r() * 0.4 }); const out = new THREE.Vector3(Math.cos(a) / A, 0, Math.sin(a) / B).normalize();
    pl.position.set(p.x, groundAt(p.x, p.z) - 0.1, p.z); pl.rotation.y = Math.atan2(-out.z, out.x) + (r() - 0.5) * 0.7; grp.add(pl); }
  for (let i = 0; i < (opts.junglePalms ?? 5); i++) { const a = r() * Math.PI * 2, d = 0.3 + r() * 0.42, p = at(a, d);
    const pl = palm(THREE, { seed: seed * 300 + i, lod: 'low', height: 13 + r() * 5, lean: 0.08 + r() * 0.15 }); pl.position.set(p.x, groundAt(p.x, p.z), p.z); pl.rotation.y = r() * 6; grp.add(pl); }

  // --- rocks at the water line and on the beach ---
  const rg = [];
  for (let i = 0; i < (opts.rocks ?? 9); i++) { const a = r() * Math.PI * 2, d = 0.93 + r() * 0.1, p = at(a, d), s = 0.8 + r() * 1.8;
    const g = rockGeo(THREE, seed * 50 + i, { jag: 0.2 }); g.scale(s * (1 + r() * 0.6), s * (0.6 + r() * 0.5), s); g.rotateY(r() * 6); g.translate(p.x, groundAt(p.x, p.z) + s * 0.15, p.z); rg.push(g);
    if (r() < 0.6) { const g2 = rockGeo(THREE, seed * 50 + i + 99, { jag: 0.2 }), s2 = s * 0.45; g2.scale(s2, s2 * 0.7, s2); g2.translate(p.x + (r() - 0.5) * s * 2.4, groundAt(p.x, p.z) + s2 * 0.1, p.z + (r() - 0.5) * s * 2.4); rg.push(g2); } }
  if (rg.length) { const g = tintRock(THREE, mergeGeometries(rg), { dry: '#e0d8cc', wet: '#8a8274', algae: '#7a8a5a', top: 3 }); const m = new THREE.Mesh(g, M.rock); m.castShadow = m.receiveShadow = true; grp.add(m); }

  // --- grass tufts along the jungle edge and pebbles on the sand ---
  { const r2 = rng(seed * 91 + 3), tufts = []; for (let i = 0; i < (opts.tufts ?? 64); i++) { const a = r2() * Math.PI * 2, d = 0.74 + Math.pow(r2(), 1.5) * 0.14, p = at(a, d), h = 0.6 + r2() * 0.7;
      const g = bladeGeo(THREE, r2, 7, h, h * 0.5, '#4a7a2a', r2() < 0.3 ? '#c8c860' : '#9ccc50'); g.translate(p.x, groundAt(p.x, p.z) - 0.05, p.z); tufts.push(g); }
    const m = new THREE.Mesh(mergeGeometries(tufts), M.grass); m.castShadow = false; m.receiveShadow = true; grp.add(m);
    const pg = []; for (let i = 0; i < (opts.pebbles ?? 100); i++) { const a = r2() * Math.PI * 2, d = 0.82 + r2() * 0.17, p = at(a, d), s = 0.06 + Math.pow(r2(), 2) * 0.22, g = new THREE.IcosahedronGeometry(1, 0);
      g.scale(s * (1 + r2() * 0.6), s * 0.55, s); g.rotateY(r2() * 6); g.translate(p.x, groundAt(p.x, p.z) + s * 0.1, p.z); pg.push(g); }
    const pm = new THREE.Mesh(tintRock(THREE, mergeGeometries(pg), { dry: '#e6dccc', wet: '#b0a490', algae: '#b0a490', top: 1 }), M.rock); pm.receiveShadow = true; grp.add(pm); }

  grp.userData = { groundAt, shore: at, normD, U, A, B };
  return grp;
}

// ================= REEF =================
// jagged dark rocks breaking the surface with surf foam round them; about 30 x 10 m along local x, origin at the centre.
export function reef(THREE, opts = {}) {
  const seed = opts.seed ?? 1, r = rng(seed * 13 + 2), M = mats(THREE), U = opts.seaU || { uT: { value: 0 } }, Lx = (opts.length ?? 30) / 2, Wz = (opts.width ?? 10) / 2;
  const grp = new THREE.Group(); grp.name = 'reef'; const rocks = [], geos = [];
  const n = opts.rocks ?? 15;
  for (let i = 0; i < n; i++) { const t = (i + r() * 0.8) / n, x = lerp(-Lx, Lx, t), z = (r() - 0.5) * Wz * 1.4 * (1 - Math.abs(t - 0.5)), big = Math.sin(t * Math.PI) * (0.6 + r() * 0.6);
    const h = 0.4 + big * 3.4 * (r() < 0.25 ? 0.35 : 1), s = 1.1 + big * 1.6 + r() * 0.6;
    const g = rockGeo(THREE, seed * 40 + i, { detail: 1, jag: 0.28, cuts: 7, sharp: 0.35 }); g.scale(s * (1 + r() * 0.5), h + 1.5, s * (0.7 + r() * 0.3)); g.rotateY(r() * 6); g.translate(x, h - (h + 1.5) * 0.9, z); geos.push(g); rocks.push({ x, z, s, h }); }
  for (let i = 0; i < (opts.small ?? 12); i++) { const x = (r() - 0.5) * Lx * 2.2, z = (r() - 0.5) * Wz * 2, s = 0.4 + r() * 0.8, h = 0.1 + r() * 0.5;
    const g = rockGeo(THREE, seed * 40 + 100 + i, { detail: 0, jag: 0.3, cuts: 3, sharp: 0.5 }); g.scale(s, h + 0.8, s); g.rotateY(r() * 6); g.translate(x, h - (h + 0.8) * 0.9, z); geos.push(g); rocks.push({ x, z, s: s * 0.8, h }); }
  const rg = tintRock(THREE, mergeGeometries(geos), { dry: opts.dry || '#bcbab4', wet: opts.wet || '#585e5c', algae: '#3e5e44', top: 4 });
  const rm = new THREE.Mesh(rg, M.rock); rm.castShadow = rm.receiveShadow = true; grp.add(rm);
  // foam: a lace ring round each rock, a long surf streak along the reef, spray cards at the big rocks
  const ring = (cx, cz, rin, rout, seg, rep) => { const P = [], C = [], UV = [], I = [];
    for (let i = 0; i <= 2; i++) { const k = i / 2; for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, wob = 1 + 0.18 * Math.sin(a * 3 + cx) + 0.1 * Math.sin(a * 7 + cz), R = lerp(rin, rout, k) * wob;
      P.push(cx + Math.cos(a) * R, 0, cz + Math.sin(a) * R); UV.push(j / seg * rep, k * 0.8); C.push(1, 1, 1, Math.pow(1 - k, 0.6)); } }
    for (let i = 0; i < 2; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, a2 = a + seg + 1, b2 = a2 + 1; I.push(a, b, a2, b, b2, a2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return upNormals(THREE, g); };
  const fg = rocks.map((k) => ring(k.x, k.z, k.s * 1.05, k.s * 1.7 + 1.8, 28, Math.max(2, Math.round(k.s * 2.5))));
  const fm = waveMat(THREE, { vertexColors: true, map: foamLace(THREE), transparent: true, depthWrite: false, roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.3 }, U, 'reeffoam', 0.3);
  const foam = new THREE.Mesh(mergeGeometries(fg), fm); foam.position.y = 0.12; foam.renderOrder = 2; foam.receiveShadow = true; grp.add(foam);
  // a broad lace field over the whole reef (the water churned white between the rocks)
  { const P = [], C = [], UV = [], I = [], nx = 24, nz = 6;
    for (let i = 0; i <= nz; i++) for (let j = 0; j <= nx; j++) { const x = lerp(-Lx - 4, Lx + 4, j / nx), z = lerp(-Wz - 3, Wz + 3, i / nz), e = Math.max(Math.abs(x) / (Lx + 4), Math.abs(z) / (Wz + 3));
      const ee = Math.hypot(x / (Lx + 4), z / (Wz + 3)); P.push(x, 0, z); UV.push(x / 9, z / 4); C.push(1, 1, 1, 0.5 * (1 - sstep(0.3, 0.95, ee)) * (0.6 + 0.4 * vnoise(x * 0.3, z * 0.3, 5))); }
    for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const a = i * (nx + 1) + j, b = a + 1, a2 = a + nx + 1, b2 = a2 + 1; I.push(a, a2, b, b, a2, b2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); upNormals(THREE, g);
    const lace = foamLace(THREE).clone(); lace.wrapT = THREE.RepeatWrapping; lace.needsUpdate = true;
    const m = new THREE.Mesh(g, waveMat(THREE, { vertexColors: true, map: lace, transparent: true, depthWrite: false, roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.08 }, U, 'reeflace', 0.6)); m.position.y = 0.07; m.renderOrder = 1; m.receiveShadow = true; grp.add(m); }
  if (opts.spray !== false) { const sm = new THREE.MeshStandardMaterial({ map: sprayTex(THREE), transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.15 }), sg = [];
    rocks.filter((k) => k.h > 1.2).forEach((k, i) => { for (let c2 = 0; c2 < 3; c2++) { const s = 1.2 + k.h * 0.6 + hash3(i, c2, 9) * 0.8, g = new THREE.PlaneGeometry(s * 1.4, s); g.translate(0, s / 2, 0); g.rotateY(c2 * Math.PI / 3 + hash3(i, 1, 2)); g.translate(k.x + (hash3(i, c2, 3) - 0.5) * k.s, -0.2, k.z + (hash3(i, c2, 4) - 0.5) * k.s); sg.push(g); } });
    if (sg.length) { const m = new THREE.Mesh(mergeGeometries(sg), sm); m.renderOrder = 3; m.userData.noDepth = true; grp.add(m); grp.userData.spray = m; } }
  grp.userData.U = U; return grp;
}

// ================= FAR ISLANDS =================
// cheap hazy silhouettes for the horizon (~250 triangles): a ridged mound, lighter toward the base like haze.
export function farIsland(THREE, opts = {}) {
  const seed = opts.seed ?? 1, r = rng(seed * 17 + 3), W = opts.width ?? 260, D = opts.depth ?? W * 0.45, Hh = opts.height ?? W * 0.18, col = new THREE.Color(opts.color || '#7d9fbd');
  const peaks = [[(r() - 0.5) * 0.6, 1], [(r() - 0.5) * 0.9, 0.55 + r() * 0.3], [(r() - 0.5) * 0.9, 0.35 + r() * 0.3]];
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, v = new THREE.Vector3(), cc = [], haze = new THREE.Color(opts.haze || '#cfe0ee');
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const up = Math.max(0, v.y); let h = 0;
    for (const [px, ph] of peaks) h = Math.max(h, ph * Math.exp(-((v.x - px) ** 2) / 0.12));
    const y = up * Hh * (0.25 + 0.75 * h) * (0.85 + 0.3 * vnoise(v.x * 4 + seed, v.z * 4, 1)); p.setXYZ(i, v.x * W / 2, v.y < 0 ? v.y * 3 : y, v.z * D / 2);
    const k = sstep(0, Hh * 0.7, y); const c = haze.clone().lerp(col, 0.55 + 0.45 * k); cc.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.computeVertexNormals();
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: opts.fog ?? true }))); return grp;
}

// ================= SET DENSITY: FAR LAYER AND FOREGROUND OCCLUDERS =================
// textures/REPORT.md: Ricks / MiloQ wide frames hold 12-16 props in 4-6 depth layers with a blurred foreground occluder;
// 021 had 3-10 props in 3-4 layers, empty top and bottom thirds and never an occluder.
//
// farLayer(): a ring of far detail round a centre: hazy islands with little towns (white walls, terracotta roofs, a
// fort tower, a jetty), sailing ships at 150-700 m and a flock of gulls circling 25-90 m up. Add once; call
// grp.userData.update(t) per frame (gulls flap and circle, ships bob). Everything is MeshStandard so tone.js can wrap
// it (wrapScene) and the scene fog hazes it toward the horizon colour. ~4k triangles, no measurable render cost.
//
//   const FAR = NAT.farLayer(THREE, { seed: 2, avoid: [[-90, -170, 120]] }); scene.add(FAR);  ...  FAR.userData.update(t);
//   opts: centre [x,z] (0,0), islands (4), ships (5), gulls (14), gullCentre [x,y,z], gullRadius (40),
//         avoid: [[x, z, radius], ...] keeps islands / ships off the action and the hero island
export function farLayer(THREE, opts = {}) {
  const r = rng((opts.seed ?? 1) * 211 + 5), grp = new THREE.Group(); grp.name = 'farLayer';
  const [cx, cz] = opts.centre || [0, 0], avoid = opts.avoid || [];
  const free = (x, z, rad) => avoid.every(([ax, az, ar]) => Math.hypot(x - ax, z - az) > ar + rad);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const wall = std('#f2e8d8'), roof = std('#d27a62'), roof2 = std('#c8644a'), stone = std('#c9bcaa'), wood = std('#8a5a2e'), sail = std('#f6efe0', { side: THREE.DoubleSide }), hullC = ['#2f4a78', '#7a3a2a', '#3a3a40', '#2e5a4a'];
  const prepG = (q) => { q = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); return q; };
  const merge = (list, m) => { const g = new THREE.Mesh(mergeGeometries(list.map(prepG)), m); g.castShadow = false; g.receiveShadow = true; return g; };
  // --- islands with towns ---
  const nI = opts.islands ?? 4;
  for (let i = 0, tries = 0; i < nI && tries < 80; tries++) { const a = r() * Math.PI * 2, d = 380 + r() * 420, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, W = 120 + r() * 160;
    if (!free(x, z, W * 0.6)) continue; i++;
    const isl = new THREE.Group(); isl.position.set(x, 0, z); isl.lookAt(cx, 0, cz);   // the town faces the action
    isl.add(farIsland(THREE, { seed: 50 + i * 7, width: W, color: ['#5f8f5a', '#6a9a5e', '#78a060'][i % 3], haze: '#b8d4c8', fog: true }));
    const W2 = [], R2 = [], R3 = [], S2 = [], D = W * 0.45 / 2;
    const nH = 10 + Math.floor(r() * 14);
    for (let k = 0; k < nH; k++) { const hx = (r() - 0.5) * W * 0.55, hz = D * (0.55 + r() * 0.3), w = 4 + r() * 5, h = 3 + r() * 4, dd = 4 + r() * 4;
      const b = new THREE.BoxGeometry(w, h, dd); b.translate(hx, h / 2, hz); W2.push(b);
      const rf = new THREE.ConeGeometry(Math.max(w, dd) * 0.75, h * 0.55, 4, 1); rf.rotateY(Math.PI / 4); rf.scale(w / Math.max(w, dd), 1, dd / Math.max(w, dd)); rf.translate(hx, h + h * 0.27, hz); (r() < 0.5 ? R2 : R3).push(rf); }
    { const tx = (r() - 0.5) * W * 0.3, t = new THREE.CylinderGeometry(4, 5, 16, 10); t.translate(tx, 8, D * 0.7); S2.push(t); const cr = new THREE.CylinderGeometry(5.4, 5.4, 2, 10); cr.translate(tx, 17, D * 0.7); S2.push(cr);
      const jt = new THREE.BoxGeometry(3, 1, 22); jt.translate(tx + 15, 0.6, D + 10); S2.push(jt); }
    isl.add(merge(W2, wall)); if (R2.length) isl.add(merge(R2, roof)); if (R3.length) isl.add(merge(R3, roof2)); isl.add(merge(S2, stone));
    grp.add(isl); }
  // --- ships: cheap sloops / brigs (hull, 1-2 masts, square sails + a jib) ---
  const ships = [], nS = opts.ships ?? 5;
  for (let i = 0, tries = 0; i < nS && tries < 80; tries++) { const a = r() * Math.PI * 2, d = 150 + r() * 550, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, s = 0.9 + r() * 0.6;
    if (!free(x, z, 25)) continue; i++;
    const sh = new THREE.Group(); sh.position.set(x, 0, z); sh.rotation.y = r() * 6; sh.scale.setScalar(s);
    const hs = new THREE.Shape(); hs.moveTo(-8, 2.2); hs.lineTo(9, 2.6); hs.quadraticCurveTo(7, -0.5, 4, -1.4); hs.lineTo(-6, -1.4); hs.quadraticCurveTo(-8.4, 0, -8, 2.2);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 4.6, bevelEnabled: false, curveSegments: 4 }); hg.translate(0, 0, -2.3);
    const hm = new THREE.Mesh(hg, std(hullC[i % hullC.length], { roughness: 0.7 })); sh.add(hm);
    const band = new THREE.Mesh(new THREE.BoxGeometry(17, 0.5, 4.7), std(['#e0b04a', '#f2e8d8', '#b8322a'][i % 3])); band.position.set(0.4, 1.9, 0); sh.add(band);
    const masts = i % 2 ? [[0, 16]] : [[-2.5, 15], [3.5, 17]], MG = [], SG = [];
    for (const [mx, mh] of masts) { const m = new THREE.CylinderGeometry(0.18, 0.25, mh, 6); m.translate(mx, 2 + mh / 2, 0); MG.push(m);
      for (const [y0, y1, w] of [[5, 9.5, 7], [10, 13.5, 5.4]]) { const p = new THREE.PlaneGeometry(1, 1, 4, 4), pp = p.attributes.position;
        for (let k = 0; k < pp.count; k++) { const u = pp.getX(k), v = pp.getY(k); pp.setXYZ(k, 0.42 * Math.cos(u * Math.PI), 2 + (y0 + y1) / 2 + v * (y1 - y0), u * w); }
        p.computeVertexNormals(); p.translate(mx, 0, 0); SG.push(p); } }
    { const p = new THREE.BufferGeometry(), m0 = masts[masts.length - 1][0]; p.setAttribute('position', new THREE.Float32BufferAttribute([m0 + 0.3, 3, 0, 10.5, 3.2, 0, m0 + 0.3, 16, 0], 3)); p.computeVertexNormals(); SG.push(p); }
    sh.add(merge(MG, wood)); sh.add(merge(SG, sail));
    sh.traverse(o => { if (o.isMesh) o.castShadow = false; });
    ships.push({ g: sh, ph: r() * 6 }); grp.add(sh); }
  // --- gulls: white body + wings with dark tips that flap, circling ---
  const gulls = [], nG = opts.gulls ?? 14, gc = opts.gullCentre || [cx, 30, cz], gR = opts.gullRadius ?? 40;
  const tri = (P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
  const bodyGeo = tri([0, 0, 0.35, 0, 0.05, -0.35, 0.5, 0.06, -0.05, 0, 0, 0.35, -0.5, 0.06, -0.05, 0, 0.05, -0.35]), tipGeo = tri([0, 0, 0.18, 0, 0, -0.18, 0.55, -0.02, -0.12]);
  const gw = std('#fbfbf6', { side: THREE.DoubleSide }), gt = std('#3a3c44', { side: THREE.DoubleSide });
  for (let i = 0; i < nG; i++) { const b = new THREE.Group(); b.scale.setScalar(1.1 + r() * 0.5);
    b.add(new THREE.Mesh(bodyGeo, gw));
    const L = new THREE.Group(), Rr = new THREE.Group(); L.position.x = 0.48; Rr.position.x = -0.48; Rr.scale.x = -1; L.add(new THREE.Mesh(tipGeo, gt)); Rr.add(new THREE.Mesh(tipGeo, gt)); b.add(L, Rr);
    b.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noCheck = true; } });
    gulls.push({ g: b, L, Rr, ph: r() * 6, rad: gR * (0.4 + r() * 0.8), h: gc[1] + (r() - 0.5) * 30, w: (0.12 + r() * 0.1) * (r() < 0.5 ? 1 : -1), fl: 5 + r() * 3 }); grp.add(b); }
  grp.userData.update = (t) => {
    for (const q of gulls) { const a = q.ph + t * q.w; q.g.position.set(gc[0] + Math.cos(a) * q.rad, q.h + Math.sin(t * 0.7 + q.ph) * 2, gc[2] + Math.sin(a) * q.rad);
      q.g.rotation.set(0, -a + (q.w > 0 ? 0 : Math.PI), Math.sign(q.w) * 0.25); const f = Math.sin(t * q.fl + q.ph) * 0.45; q.L.rotation.z = f; q.Rr.rotation.z = -f; }
    for (const s of ships) { s.g.position.y = Math.sin(t * 0.8 + s.ph) * 0.15; s.g.rotation.z = Math.sin(t * 0.6 + s.ph) * 0.02; } };
  grp.traverse(o => { if (o.isMesh) o.userData.noFit = true; });   // pages: keep these out of camera-fit / overlap raycasts
  grp.userData.gulls = gulls; grp.userData.ships = ships; grp.userData.update(0); return grp;
}

// foreground occluder: something big and near the lens in the bottom 15-20 % of a wide shot (or one side edge of a
// medium shot), meant to be thrown out of focus by the DOF (nearOn). kinds:
//   'rail'    a bulwark rail with stanchions, belaying pins and a hanging rope (ship sets)
//   'rigging' shroud ropes with ratlines crossing a corner
//   'leaves'  a spray of palm leaves (island sets)
//   'crates'  crates and a barrel (docks, holds)
// userData.place(cam, o) puts it in screen space (call every frame after the camera is set):
//   o = { x: -1..1 NDC, y: -1..1 NDC of the object's base (-1 = bottom edge), dist: metres in front of the lens (0.4-0.6 x
//         focus distance), cover: share of the frame height it reaches up to (default 0.18), scale (overrides cover), yaw }
//   const FG = NAT.occluder(THREE, 'rail'); scene.add(FG);  per frame: FG.visible = !!s.fg; if (s.fg) FG.userData.place(cam, s.fg);
export function occluder(THREE, kind = 'rail', opts = {}) {
  const r = rng(opts.seed ?? 7), grp = new THREE.Group(); grp.name = 'occluder-' + kind; const M = mats(THREE);
  const std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
  const wood = std(opts.wood || '#b27a44'), dark = std('#8a5a2e'), rope = std('#c8a46e');
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = true; grp.add(o); return o; };
  if (kind === 'rail') {
    add(new THREE.BoxGeometry(3.2, 0.12, 0.16), wood, 0, 0.55, 0); add(new THREE.BoxGeometry(3.2, 0.5, 0.06), dark, 0, 0.25, 0.06);
    for (const x of [-1.3, -0.4, 0.5, 1.4]) add(new THREE.BoxGeometry(0.1, 0.6, 0.1), wood, x, 0.27, -0.02);
    for (const x of [-0.9, -0.75, -0.6]) add(new THREE.CylinderGeometry(0.02, 0.025, 0.34, 8), dark, x, 0.7, -0.02);
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(-0.75 + Math.sin(t * 6.2) * 0.08, 0.78 - t * 0.7, -0.08 - Math.cos(t * 6.2) * 0.05)); }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 6), rope);
  } else if (kind === 'rigging') {
    for (let s = 0; s < 3; s++) { const a = new THREE.Vector3(-0.8 + s * 0.35, 2.2, 0), b = new THREE.Vector3(-0.2 + s * 0.6, -0.4, 0), d = b.clone().sub(a), L = d.length();
      const c = add(new THREE.CylinderGeometry(0.02, 0.02, L, 6), rope); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    for (let k = 0; k < 7; k++) { const y = -0.2 + k * 0.32; const c = add(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5), rope, -0.1 - k * 0.08, y, 0); c.rotation.z = Math.PI / 2 + 0.05; }
  } else if (kind === 'leaves') {
    const geos = []; for (let i = 0; i < 5; i++) { const g = frondGeo(THREE, 2.2 + r() * 0.8, 1.0, -0.2 - r() * 0.5, 0.25, 6, (r() - 0.5) * 0.6); g.rotateY(-Math.PI / 2 + (r() - 0.5) * 1.2); g.rotateZ((r() - 0.5) * 0.4); geos.push(g); }
    const m = new THREE.Mesh(mergeGeometries(geos), M.frond); m.castShadow = false; grp.add(m);
  } else if (kind === 'crates') {
    const cr = std('#cf9a64');
    add(new THREE.BoxGeometry(0.75, 0.75, 0.75), cr, -0.5, 0.375, 0).rotation.y = 0.3; add(new THREE.BoxGeometry(0.6, 0.6, 0.6), cr, -0.45, 1.05, 0.05).rotation.y = -0.2;
    add(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16), wood, 0.45, 0.45, 0.1); add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 16), dark, 0.45, 0.2, 0.1); add(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 16), dark, 0.45, 0.7, 0.1);
  }
  grp.traverse(o => { if (o.isMesh) { o.userData.noCheck = true; o.userData.noFit = true; } });
  const V = new THREE.Vector3(), F = new THREE.Vector3(), U = new THREE.Vector3(), R = new THREE.Vector3();
  const bb = new THREE.Box3().setFromObject(grp), objH = Math.max(0.05, bb.max.y - Math.max(0, bb.min.y));
  grp.userData.place = (cam, o = {}) => { const d = o.dist ?? 1.6, x = o.x ?? 0, y = o.y ?? -1; cam.updateMatrixWorld(true);
    cam.getWorldDirection(F); R.setFromMatrixColumn(cam.matrixWorld, 0); U.setFromMatrixColumn(cam.matrixWorld, 1);
    const th = Math.tan(cam.fov * Math.PI / 360), tw = th * cam.aspect; V.copy(cam.position).addScaledVector(F, d).addScaledVector(R, x * tw * d).addScaledVector(U, y * th * d);
    grp.position.copy(V); grp.rotation.set(0, Math.atan2(-F.x, -F.z) + (o.yaw || 0), 0); grp.scale.setScalar(o.scale ?? (o.cover ?? 0.18) * 2 * th * d / objH); };
  return grp;
}
