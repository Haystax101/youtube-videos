// Set for dark story 013 "library laptop" (007/009/011 sticky family): a sunny modern branch library in San Francisco,
// October 2013, daytime. One big room x -6..6, z -5..5, ceiling 4 m (cedar slats on glulam beams); a full glass curtain
// wall at z = -5 over a painted SF hillside (houses on a hill, blue sky); colourful book stacks on the other walls and in
// freestanding rows; a fiction section along the window; reading tables with green banker lamps; a returns desk by the
// glass entrance (x = +6); a kids' corner; a periodicals rack; plants and signs.
// HERO: a long oak reading table centred at (0, 0, 0), top y 0.76, running along x. Ross sits on its +z side facing -z
// (toward the window), his silver laptop in front of him, screen facing +z. An agent's chair opposite (z -0.6). Behind
// Ross an aisle between two stacks (x = +-1.4, z 1.9..4.4) where the arguing couple stands.
// Builder adds one child Group to `set`; userData: screen, laptop, laptopLid, anchors, cams. Units metres, y up, floor 0.
// Character facing: anchors' ry assumes a character faces +z at ry = 0 (so Ross is ry = PI).
// Laptop lid: U.laptopLid.rotation.x = U.lidOpen (-0.3, tilted back) .. U.lidClosed (PI/2, shut). Slide the laptop by
// moving U.laptop.position (base centre, y = table top) along z: Ross side z 0.13, agent side about -0.25.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009) ----------------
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
function liveScreen(w, h, cw, chh, draw) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.noInk = true; mesh.userData.noCheck = true;
  return { canvas, ctx, tex, mesh }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };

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
// book spines: one repeat = 1 m of shelf. Bright cloth/paper colours, bands, titles, white call-number stickers; a few
// shorter books leave a dark notch at the top (the run box is the height of the tallest book).
const BOOKPAL = [['#e8453a', '#2a6ad8', '#3cb84a', '#f2b632', '#9a4ad8', '#f4ece0', '#ff7a2a', '#1aa8b8', '#d8326a', '#1e3a8a'],
  ['#ff5a5a', '#ffd23a', '#2ab0e0', '#6ac84a', '#f4f0e6', '#ff8ab8', '#3a5ad8', '#ff9a2a', '#1a8a6a', '#b83aa8'],
  ['#c8302a', '#2a4ab8', '#f6c23a', '#3a9a5a', '#f0e8d8', '#e86a2a', '#6a3ab8', '#20a0b0', '#e84a8a', '#2a2a3a'],
  ['#ff6a3a', '#ffe04a', '#4ac0f0', '#8ad84a', '#ffffff', '#ff4a8a', '#5a4ae8', '#2ac0a0', '#f0a030', '#d83a3a']];
function spineTex(seed, pal) {
  return K.paint(THREE, 1024, 256, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#2a1c18'; x.fillRect(0, 0, W, H); hx.fillStyle = '#202020'; hx.fillRect(0, 0, W, H); let u = 0;
    while (u < W) { const bw = Math.min(W - u, 22 + Math.floor(r() * 30)), top = r() < 0.55 ? 0 : Math.floor(r() * 0.16 * H), c = pal[Math.floor(r() * pal.length)];
      const gr = x.createLinearGradient(u, 0, u + bw, 0); gr.addColorStop(0, shade(c, 0.72)); gr.addColorStop(0.22, shade(c, 1.08)); gr.addColorStop(0.6, c); gr.addColorStop(1, shade(c, 0.66));
      x.fillStyle = gr; x.fillRect(u + 1, top, bw - 2, H - top); hx.fillStyle = '#c8c8c8'; hx.fillRect(u + 2, top, bw - 4, H - top);
      const lt = ['#f4e8c8', '#1a1a22', '#ffd23a', '#ffffff'][Math.floor(r() * 4)], band = r();
      if (band < 0.6) { x.fillStyle = lt; x.fillRect(u + 2, top + 14, bw - 4, 5); x.fillRect(u + 2, H - 40, bw - 4, 4); }
      if (band > 0.4) { x.fillStyle = shade(c, 0.55); x.fillRect(u + 2, top + 30, bw - 4, 26); }
      x.fillStyle = lt; const ty = top + 66, th = H - top - 130; if (th > 30) for (let k = 0; k < 3 + Math.floor(r() * 5); k++) { const ly = ty + r() * th; x.fillRect(u + bw * 0.34, ly, bw * 0.32, 4 + r() * 10); }
      x.fillStyle = '#fbfaf4'; x.fillRect(u + 3, H - 30, bw - 6, 20); x.fillStyle = '#3a3a48'; x.fillRect(u + 6, H - 25, bw - 12, 3); x.fillRect(u + 6, H - 18, (bw - 12) * 0.6, 3);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(u, top, 1.5, H - top);
      u += bw; } }, { strength: 2.0 });
}

// ---------------- painted backdrops and screens ----------------
// sunny San Francisco hillside: blue sky, a fog bank, a far ridge with a radio mast, rows of pastel houses stepping up
// the hill, street trees and a sidewalk at the bottom. Street level (backdrop y = 0) sits at v = H * (1 - 3/20) for a
// 20 m tall plane centred at y = 7.
export function drawSF(x, W, H, seed = 7) { const r = rng(seed), gy = H * (1 - 3 / 20);
  const g = x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#1a6ae0'); g.addColorStop(0.4, '#4aa2f2'); g.addColorStop(0.72, '#a8dcff'); g.addColorStop(1, '#e8f6ff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,250,220,.35)'; x.beginPath(); x.arc(W * 0.8, H * 0.1, 160, 0, 7); x.fill(); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(W * 0.8, H * 0.1, 66, 0, 7); x.fill();
  for (let i = 0; i < 9; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.2), s = 40 + r() * 50; x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.6, cy - (k % 2) * s * 0.3, s * 0.7, s * 0.42, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(150,185,230,.35)'; x.fillRect(cx - s * 1.8, cy + s * 0.12, s * 3.6, s * 0.26); }
  // far ridge with a red-and-white radio mast, a soft fog bank rolling over it
  const rid = (k) => H * (0.5 + 0.04 * Math.sin(k * 3.1 + 1.2) + 0.03 * Math.sin(k * 7.3));
  x.fillStyle = '#7ab0a0'; x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= 40; i++) x.lineTo(i * W / 40, rid(i / 40)); x.lineTo(W, gy); x.fill();
  const mx = W * 0.3, my = rid(0.3); x.strokeStyle = '#e8402a'; x.lineWidth = 7; for (const dx of [-26, 26]) { x.beginPath(); x.moveTo(mx + dx, my); x.lineTo(mx + dx * 0.25, my - 230); x.stroke(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = 5; for (let k = 1; k < 6; k++) { const yy = my - k * 38, s = 26 * (1 - k * 38 / 300); x.beginPath(); x.moveTo(mx - s, yy); x.lineTo(mx + s, yy); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.ellipse(W * (0.45 + i * 0.045), rid(0.45 + i * 0.045) + 10, 120, 40, 0, 0, 7); x.fill(); }
  // the near hill: a long green slope covered with rows of houses
  const hill = (u) => gy - H * (0.27 - 0.12 * Math.pow(Math.abs(u - 0.42) * 1.6, 1.6)) * (u < 0.42 ? 1 : 0.95);
  x.fillStyle = '#5ab84a'; x.beginPath(); x.moveTo(0, gy); for (let i = 0; i <= 60; i++) x.lineTo(i * W / 60, hill(i / 60)); x.lineTo(W, gy); x.fill();
  const HC = ['#ffd2a0', '#a8e0f0', '#ffb0c8', '#f6f0d8', '#c8e8a0', '#ffe070', '#e0c8ff', '#ff9a7a', '#9ad8c8', '#ffffff', '#f4c08a'];
  for (let row = 0; row < 11; row++) { const k = row / 10, sc = 1.0 - k * 0.6, hh = 110 * sc, ww = 64 * sc; let u = -r() * ww;
    while (u < W) { const uu = u / W, base = gy - 22 - (gy - 22 - hill(uu)) * (1 - k) - 6, w2 = ww * (0.85 + r() * 0.5), h2 = hh * (0.8 + r() * 0.4);
      if (base < hill(uu) + h2 * 0.35) { u += w2; continue; }
      const c = HC[Math.floor(r() * HC.length)]; x.fillStyle = shade(c, 0.78); x.fillRect(u, base - h2, w2 + 3, h2); x.fillStyle = c; x.fillRect(u + 2, base - h2, w2 - 2, h2);
      x.fillStyle = '#ffffff'; x.fillRect(u, base - h2 - 6 * sc, w2 + 2, 7 * sc);   // cornice
      if (r() < 0.5) { x.fillStyle = shade(c, 0.9); x.fillRect(u + w2 * 0.15, base - h2 * 0.8, w2 * 0.4, h2 * 0.55); }   // bay
      x.fillStyle = r() < 0.15 ? '#ffe9a8' : '#3a6ab0'; for (let fy = 0; fy < 2; fy++) for (let fx = 0; fx < 2; fx++) x.fillRect(u + w2 * (0.2 + fx * 0.36), base - h2 * (0.78 - fy * 0.4), w2 * 0.22, h2 * 0.22);
      x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(u + w2 * 0.2, base - h2 * 0.78, w2 * 0.22, 3);
      if (r() < 0.35) { x.fillStyle = r() < 0.5 ? '#2a8a3a' : '#3aa84a'; x.beginPath(); x.ellipse(u + w2, base - h2 * 0.2, ww * 0.45, ww * 0.5, 0, 0, 7); x.fill(); }
      u += w2 + 2; } }
  // street level: sidewalk, parked cars, street trees
  x.fillStyle = '#b8b4b0'; x.fillRect(0, gy - 24, W, 30); x.fillStyle = '#d8d4cc'; x.fillRect(0, gy + 6, W, H - gy);
  for (let i = 0; i < 9; i++) { const cx = (i + r() * 0.6) * W / 9, cc = ['#e8402a', '#2a6ad8', '#f6f4ee', '#f2b632', '#3a3a48'][i % 5]; x.fillStyle = cc; rr(x, cx, gy - 56, 130, 40, 12); x.fill(); rr(x, cx + 24, gy - 82, 74, 32, 10); x.fill();
    x.fillStyle = '#9ad4ff'; x.fillRect(cx + 32, gy - 76, 26, 20); x.fillRect(cx + 62, gy - 76, 28, 20); x.fillStyle = '#1a1a22'; for (const wx of [26, 104]) { x.beginPath(); x.arc(cx + wx, gy - 16, 14, 0, 7); x.fill(); } }
  for (let i = 0; i < 12; i++) { const tx = (i + 0.5) * W / 12 + (r() - 0.5) * 40; x.fillStyle = '#6a4a2a'; x.fillRect(tx - 5, gy - 150, 10, 150);
    for (let k = 0; k < 4; k++) { x.fillStyle = ['#2a8a3a', '#3aa84a', '#4ac05a', '#228030'][k]; x.beginPath(); x.ellipse(tx + (k - 1.5) * 24, gy - 170 - (k % 2) * 30, 52, 44, 0, 0, 7); x.fill(); } }
}
// default laptop frame: a 2013 desktop with a browser (dark admin-style page) and a chat window
export function drawLaptop(x, W, H) {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a3aa8'); g.addColorStop(0.6, '#6a3ab8'); g.addColorStop(1, '#e85aa0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(245,245,250,.92)'; x.fillRect(0, 0, W, 34); x.fillStyle = '#1a1a22'; x.font = '700 22px Poppins'; x.fillText('File   Edit   View   History   Bookmarks   Window', 60, 25); x.fillText('3:14 PM', W - 120, 25);
  rr(x, 60, 70, W * 0.66, H - 140, 14); x.fillStyle = '#ececf0'; x.fill(); x.fillStyle = '#d0d0d8'; x.fillRect(60, 70, W * 0.66, 56);
  for (const [i, c] of [[0, '#ff5a52'], [1, '#ffbd2e'], [2, '#28c940']]) { x.fillStyle = c; x.beginPath(); x.arc(92 + i * 30, 98, 10, 0, 7); x.fill(); }
  rr(x, 200, 84, W * 0.66 - 300, 28, 14); x.fillStyle = '#ffffff'; x.fill(); x.fillStyle = '#6a6a78'; x.font = '600 18px Poppins'; x.fillText('http://  ................onion', 222, 104);
  x.fillStyle = '#1c2230'; x.fillRect(60, 126, W * 0.66, H - 196); x.fillStyle = '#3ad86a'; x.font = '800 40px Poppins'; x.fillText('ADMIN', 100, 190);
  for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#263040' : '#2c3850'; x.fillRect(100, 220 + i * 58, W * 0.66 - 80, 50); x.fillStyle = '#e8ecf4'; x.fillRect(120, 238 + i * 58, 200 + (i * 53) % 160, 12); x.fillStyle = '#ffd23a'; x.fillRect(W * 0.66 - 140, 238 + i * 58, 70, 12); }
  rr(x, W * 0.7, 110, W * 0.27, H * 0.62, 14); x.fillStyle = '#ffffff'; x.fill(); x.fillStyle = '#2a6ad8'; x.fillRect(W * 0.7, 110, W * 0.27, 46); x.fillStyle = '#fff'; x.font = '700 22px Poppins'; x.fillText('Chat', W * 0.7 + 20, 141);
  for (let i = 0; i < 6; i++) { const me = i % 2; rr(x, W * 0.7 + (me ? 90 : 16), 180 + i * 64, W * 0.27 - 106, 46, 16); x.fillStyle = me ? '#2a6ad8' : '#e4e6ee'; x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.25)'; rr(x, W * 0.3, H - 58, W * 0.4, 52, 14); x.fill(); const dc = ['#3a9aff', '#ff5a52', '#ffd23a', '#28c940', '#b05aff', '#ff9a2a', '#1ac8c8'];
  dc.forEach((c, i) => { x.fillStyle = c; rr(x, W * 0.3 + 26 + i * 72, H - 52, 40, 40, 10); x.fill(); }); }
function drawMag(x, W, H, seed) { const r = rng(seed), c = ['#e8402a', '#2a6ad8', '#ffd23a', '#1aa8a0', '#ff6aa8', '#7a3ad8', '#ff8a2a'][seed % 7];
  x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.font = `800 ${W * 0.22}px Poppins`; x.textAlign = 'center'; x.fillText(['TIME', 'WIRED', 'LIFE', 'FOOD', 'SPORT', 'NEWS', 'ART'][seed % 7], W / 2, H * 0.17);
  x.fillStyle = shade(c, 0.6); x.beginPath(); x.arc(W / 2, H * 0.55, W * 0.28, 0, 7); x.fill(); x.fillStyle = '#f6e0c8'; x.beginPath(); x.arc(W / 2, H * 0.5, W * 0.16, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) x.fillRect(W * 0.12, H * (0.8 + i * 0.05), W * (0.5 + r() * 0.3), H * 0.025); x.textAlign = 'left'; }
function signTex(text, bg = '#1a3a6a', fg = '#ffffff', w = 1024, h = 256, sub = '') { return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = fg; x.lineWidth = H * 0.04; x.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = H * (sub ? 0.42 : 0.52); x.font = `800 ${fs}px Poppins`; while (x.measureText(text).width > W * 0.86) { fs *= 0.94; x.font = `800 ${fs}px Poppins`; }
  x.fillText(text, W / 2, H * (sub ? 0.4 : 0.53)); if (sub) { x.font = `700 ${H * 0.18}px Poppins`; x.fillText(sub, W / 2, H * 0.75); } }); }

// ---------------- reusable props ----------------
// a run of books as one box: spine texture on the front (+z), page colour elsewhere
function bookRun(p, w, h, d, T, u0, x, y, z, ry, pageMat) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 16; i < 20; i++) uv.setXY(i, u0 + pos.getX(i) + w / 2, (pos.getY(i) + h / 2) / h);   // front: spines
  for (let i = 8; i < 12; i++) uv.setXY(i, u0 + pos.getX(i) + w / 2, 0.42 + (pos.getZ(i) + d / 2) / d * 0.02);   // top: each book's colour
  for (let i = 0; i < 8; i++) uv.setXY(i, u0 + (i < 4 ? w - 0.012 : 0.012), 0.3 + (pos.getY(i) + h / 2) / h * 0.3);   // ends: the end books' covers
  const m = add(new THREE.Mesh(g, [T.mat, T.mat, T.mat, pageMat, T.mat, pageMat]), x, y, z, p); m.rotation.y = ry; return m; }
// a bookcase: length L along local x, height Ht, nS shelves, books on the +z face (and -z when double). End panels coloured.
function stack(p, x, z, ry, L, Ht, nS, double, seed, wood, endMat, BT, pageMat, { fill = 0.9, endSign = null } = {}) {
  const g = grp(p, x, 0, z, ry), r = rng(seed), D = double ? 0.6 : 0.34;
  for (const s of [-1, 1]) box(0.05, Ht, D + 0.02, endMat, s * (L / 2 + 0.025), Ht / 2, 0, g, 0.012);
  box(L + 0.14, 0.05, D + 0.08, endMat, 0, Ht + 0.025, 0, g, 0.012);
  box(L, 0.1, D - 0.04, std('#2a2430', { roughness: 0.5 }), 0, 0.05, 0, g, 0.006);
  box(L, Ht - 0.1, 0.03, wood, 0, Ht / 2 + 0.04, double ? 0 : -D / 2 + 0.03, g, 0.004);
  const nb = Math.max(1, Math.round(L / 0.95)), bw = L / nb; for (let b = 1; b < nb; b++) box(0.03, Ht - 0.1, D - 0.02, wood, -L / 2 + b * bw, Ht / 2 + 0.04, 0, g, 0.006);
  const step = (Ht - 0.16) / nS;
  for (let k = 0; k < nS; k++) { const y0 = 0.1 + k * step; if (k > 0) box(L, 0.025, D - 0.02, wood, 0, y0, 0, g, 0.006);
    for (const sd of double ? [1, -1] : [1]) { if (k === 0) box(L, 0.02, 0.02, endMat, 0, 0.09, sd * (D / 2 - 0.01), g, 0);
      for (let b = 0; b < nb; b++) { let u = -L / 2 + b * bw + 0.03; const u1 = -L / 2 + (b + 1) * bw - 0.03;
        while (u < u1 - 0.06) { const w = Math.min(u1 - u, 0.12 + r() * 0.4), h = (step - 0.05) * (0.62 + r() * 0.3), dd = 0.2 + r() * 0.04;
          if (r() < fill) { const zc = double ? sd * (D / 2 - dd / 2 - 0.015 - r() * 0.02) : D / 2 - dd / 2 - 0.02 - r() * 0.02;
            bookRun(g, w, h, dd, BT[Math.floor(r() * BT.length)], r() * 10, u + w / 2, y0 + 0.0125 + h / 2, zc, sd > 0 ? 0 : Math.PI, pageMat); }
          else if (r() < 0.5) { const lean = box(0.035, (step - 0.05) * 0.8, 0.2, std(BOOKPAL[0][Math.floor(r() * 10)], { roughness: 0.6 }), u + 0.06, y0 + 0.0125 + (step - 0.05) * 0.4, double ? sd * 0.17 : D / 2 - 0.13, g, 0.004); lean.rotation.z = 0.3; }
          u += w + 0.004 + (r() < 0.15 ? 0.05 : 0); } } } }
  if (endSign) for (const s of [-1, 1]) { const sg = plane(D * 0.8, D * 0.8 * 0.5, std('#ffffff', { map: endSign, roughness: 0.5 }), s * (L / 2 + 0.051), Ht - 0.32, 0, g, s * Math.PI / 2); sg.userData.noInk = true; }
  return g; }
function chair(p, x, z, ry, seatCol = '#1aa8a0', wood) { const g = grp(p, x, 0, z, ry), seat = std(seatCol, { roughness: 0.6 });   // faces +z at ry 0; seat top 0.47
  box(0.44, 0.05, 0.42, seat, 0, 0.445, 0, g, 0.02); box(0.42, 0.03, 0.4, wood, 0, 0.41, 0, g, 0.006);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.035, sz < 0 ? 0.9 : 0.41, 0.035, wood, sx * 0.19, sz < 0 ? 0.45 : 0.205, sz * 0.18, g, 0.008);
  box(0.4, 0.15, 0.03, wood, 0, 0.8, -0.18, g, 0.01); box(0.4, 0.04, 0.025, wood, 0, 0.6, -0.18, g, 0.006); box(0.38, 0.025, 0.025, wood, 0, 0.12, 0, g, 0.004);
  return g; }
function bankerLamp(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), brass = std('#e8b43a', { metalness: 0.8, roughness: 0.28 });
  box(0.16, 0.025, 0.11, brass, 0, 0.0125, 0, g, 0.01); cyl(0.012, 0.012, 0.3, brass, 0, 0.16, -0.02, g, 10);
  const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 20, 1, false, 0, Math.PI), std('#18a04a', { roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide })), 0, 0.33, 0, g); sh.rotation.z = Math.PI / 2; sh.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const cap = add(new THREE.Mesh(new THREE.CircleGeometry(0.075, 20, 0, Math.PI), std('#14883e', { side: THREE.DoubleSide })), s * 0.15, 0.33, 0, g); cap.rotation.y = Math.PI / 2; cap.rotation.z = Math.PI / 2; }
  noInk(box(0.28, 0.008, 0.1, glowMat('#fff2c8', 2.4), 0, 0.326, 0, g, 0)).castShadow = false; cyl(0.008, 0.008, 0.08, brass, 0.03, 0.24, 0.04, g, 6);
  return g; }
function leafyPlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, leafCol = '#3aa84a') { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.22, 0.16, 0.42, std(pot, { roughness: 0.55 }), 0, 0.21, 0, g, 20); cyl(0.225, 0.225, 0.05, std(shade(pot, 0.82), { roughness: 0.55 }), 0, 0.42, 0, g, 20); cyl(0.2, 0.2, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.41, 0, g, 16);
  const trunk = std('#7a5a3a', { roughness: 0.9 }); cyl(0.025, 0.035, 1.0, trunk, 0, 0.9, 0, g, 8);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.11, 0.06, 0.08, 0.2); sh.quadraticCurveTo(0.0, 0.3, -0.08, 0.2); sh.quadraticCurveTo(-0.11, 0.06, 0, 0);
  const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }); const lm = [std(leafCol, { roughness: 0.45, side: THREE.DoubleSide }), std(shade(leafCol, 0.75), { roughness: 0.45, side: THREE.DoubleSide })];
  for (let i = 0; i < 64; i++) { const a = r() * Math.PI * 2, hy = 0.95 + r() * 0.75, rad = 0.06 + r() * 0.3 * (1 - Math.abs(hy - 1.3) * 0.8); const l = add(new THREE.Mesh(lg, lm[i % 2]), Math.cos(a) * rad, hy, Math.sin(a) * rad, g); l.rotation.set(-0.6 - r() * 0.6, -a + Math.PI / 2, (r() - 0.5) * 0.5, 'YXZ'); }
  return g; }
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
function tree(p, x, z, s = 1, seed = 1) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed); cyl(0.09, 0.13, 2.4, std('#7a5434', { roughness: 0.9 }), 0, 1.2, 0, g, 8);
  const cols = ['#3aa84a', '#2a8a3a', '#5ac05a']; for (let i = 0; i < 7; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + r() * 0.35, 0), std(cols[i % 3], { roughness: 0.7, flatShading: true })), (r() - 0.5) * 1.3, 2.5 + r() * 1.0, (r() - 0.5) * 1.3, g); m.rotation.set(r() * 3, r() * 3, 0); }
  return g; }
function beanbag(p, x, z, col, s = 1) { const m = sph(0.38 * s, std(col, { roughness: 0.75 }), x, 0.2 * s, z, p, 20, 12); m.scale.set(1, 0.6, 1); const t = sph(0.22 * s, std(shade(col, 1.1), { roughness: 0.75 }), x, 0.42 * s, z - 0.14 * s, p, 16, 10); t.scale.set(1.2, 0.7, 0.8); return m; }
function cart(p, x, z, ry, BT, pageMat) { const g = grp(p, x, 0, z, ry), m = std('#2a6ad8', { roughness: 0.4, metalness: 0.3 });
  for (const y of [0.18, 0.5, 0.82]) box(0.8, 0.025, 0.4, m, 0, y, 0, g, 0.006); for (const sx of [-1, 1]) box(0.03, 0.85, 0.4, m, sx * 0.4, 0.5, 0, g, 0.006);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = cyl(0.04, 0.04, 0.03, std('#1a1a22'), sx * 0.34, 0.04, sz * 0.15, g, 12); w.rotation.x = Math.PI / 2; }
  const r = rng(41); for (const y of [0.19, 0.51]) { let u = -0.37; while (u < 0.32) { const w = 0.1 + r() * 0.15; bookRun(g, w, 0.2 + r() * 0.07, 0.2, BT[Math.floor(r() * BT.length)], r() * 9, u + w / 2, y + 0.0125 + 0.12, 0.05, 0, pageMat); u += w + 0.01; } }
  return g; }

// ===================================================================================================================
// THE LIBRARY. Room x -6..6, z -5..5, ceiling 4. Glass wall at z = -5, entrance doors in the x = +6 wall (z 2.6..4.4).
// ===================================================================================================================
export function buildLibrary(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'library'; const U = g.userData, Ht = 4.0;
  const T = { floor: K.planks(THREE, { base: '#e0a868', n: 8, seed: 501, nails: false, rx: 1, ry: 1 }), left: plasterTex({ base: '#1fa8a0', seed: 502 }), back: plasterTex({ base: '#ff7a5a', seed: 503 }),
    right: plasterTex({ base: '#f6bc3a', seed: 504 }), ceil: plasterTex({ base: '#f4ead8', seed: 505 }), plaza: tileTex({ a: '#e8e2d6', grout: '#b8b0a2', n: 4, seed: 506 }), slat: K.planks(THREE, { base: '#d08a4a', n: 2, seed: 507, nails: false, butt: false }) };
  const BT = [0, 1, 2, 3, 4, 5].map(i => ({ mat: texM(spineTex(600 + i, BOOKPAL[i % 4]), { roughness: 0.6 }) }));
  const pageMat = std('#f2ead6', { roughness: 0.8 });
  const oak = texM(K.planks(THREE, { base: '#d8a060', n: 6, seed: 510, nails: false, butt: false }), { roughness: 0.42 }), oakD = texM(K.planks(THREE, { base: '#b07a44', n: 6, seed: 511, nails: false, butt: false }), { roughness: 0.5 });
  const white = std('#f8f6f0', { roughness: 0.45 }), steel = std('#1a6a7a', { roughness: 0.35, metalness: 0.4 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.22 }), blk = std('#1c1d26', { roughness: 0.45 });
  const endCols = { teal: std('#1aa8a0', { roughness: 0.45 }), red: std('#e8453a', { roughness: 0.45 }), blue: std('#2a6ad8', { roughness: 0.45 }), yellow: std('#f6bc2a', { roughness: 0.45 }), purple: std('#8a4ad8', { roughness: 0.45 }) };

  // ---- shell
  tbox(12.4, 0.2, 10.4, T.floor, 1.6, 0, -0.1, 0, g, { roughness: 0.4 });
  tbox(0.2, Ht + 0.2, 10.4, T.left, 2.4, -6.1, Ht / 2, 0, g);
  for (const [z0, z1, y0, y1] of [[-5.2, 2.6, -0.1, Ht + 0.1], [2.6, 4.4, 2.6, Ht + 0.1], [4.4, 5.2, -0.1, Ht + 0.1]]) tbox(0.2, y1 - y0, z1 - z0, T.right, 2.4, 6.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(12.4, Ht + 0.2, 0.2, T.back, 2.4, 0, Ht / 2, 5.1, g);
  tbox(12.4, 0.2, 10.4, T.ceil, 2, 0, Ht + 0.1, 0, g, { roughness: 1 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting
  box(0.03, 0.12, 10, oakD, -5.985, 0.06, 0, g, 0.005); box(12, 0.12, 0.03, oakD, 0, 0.06, 4.985, g, 0.005); box(0.03, 0.12, 7.6, oakD, 5.985, 0.06, -1.3, g, 0.005);
  // ---- ceiling: glulam beams across x, cedar slats along z between them, drum pendants and skylight-ish glow panels
  const glulam = texM(K.planks(THREE, { base: '#e0a060', n: 5, seed: 512, nails: false, butt: false }), { roughness: 0.5 });
  for (const z of [-3.4, -0.3, 2.8]) box(12, 0.34, 0.26, glulam, 0, Ht - 0.17, z, g, 0.01);
  const slatM = texM(T.slat, { roughness: 0.55 }); const SL = noInk(grp(g)); for (let i = 0; i < 60; i++) { const s = box(0.09, 0.05, 10, slatM, -5.9 + i * 0.2, Ht - 0.06, 0, SL, 0); s.castShadow = false; }
  const drum = std('#ffffff', { roughness: 0.5 }), drumGlow = glowMat('#fff4dc', 2.0);
  for (const [x, z] of [[-3.7, -1.4], [0, -0.05], [3.7, -1.4], [-1.9, -2.6], [1.9, -2.6], [-3.6, 2.0], [4.4, 1.0]]) { cyl(0.004, 0.004, 1.3, blk, x, Ht - 0.65, z, g, 4).userData.noInk = true;
    const d = cyl(0.32, 0.32, 0.26, std(x === 0 ? '#e8453a' : (x < 0 ? '#1aa8a0' : '#f6bc2a'), { roughness: 0.45 }), x, Ht - 1.42, z, g, 28); d.castShadow = false; noInk(cyl(0.29, 0.29, 0.01, drumGlow, x, Ht - 1.556, z, g, 28)).castShadow = false; }

  // ---- GLASS CURTAIN WALL (z = -5): teal steel mullions every 1.5 m, transom at 2.8, a deep sill bench
  const WF = grp(g, 0, 0, -5); for (let i = 0; i <= 8; i++) box(0.1, Ht, 0.16, steel, -6 + i * 1.5, Ht / 2, 0, WF, 0.01);
  for (const y of [0.06, 2.8, Ht - 0.06]) box(12, 0.1, 0.16, steel, 0, y, 0, WF, 0.01);
  const glass = new THREE.MeshStandardMaterial({ color: '#c8e4ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false }); plane(12, Ht, glass, 0, Ht / 2, -0.02, WF).castShadow = false;
  // outside: a plaza, a planter with shrubs, street trees, a lamp post, then the painted hillside
  const OUT = grp(g); tbox(48, 0.1, 13, T.plaza, 1.2, 0, -0.06, -11.6, OUT, { roughness: 0.8 }); OUT.children[0].userData.noInk = true; OUT.children[0].castShadow = false;
  box(9, 0.45, 0.8, std('#c8bca8', { roughness: 0.7 }), 0, 0.225, -6.6, OUT, 0.03); box(8.8, 0.04, 0.6, std('#5a3a24', { roughness: 1 }), 0, 0.45, -6.6, OUT, 0);
  { const r = rng(520); for (let i = 0; i < 16; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.26 + r() * 0.12, 0), std(['#3aa84a', '#2a8a3a', '#6ac84a'][i % 3], { flatShading: true, roughness: 0.7 })), -4.2 + i * 0.56, 0.58, -6.6 + (r() - 0.5) * 0.2, OUT); m.rotation.set(r() * 3, r() * 3, 0); }
    for (let i = 0; i < 10; i++) { const fl = sph(0.06, std(['#ff4a6a', '#ffd23a', '#ffffff'][i % 3], { roughness: 0.5 }), -4 + i * 0.9 + r() * 0.3, 0.78, -6.35, OUT, 8, 6); } }
  tree(OUT, -4.6, -8.5, 1.1, 1); tree(OUT, 0.6, -9.2, 1.25, 2); tree(OUT, 5.2, -8.2, 1.0, 3); tree(OUT, -9.5, -9, 1.2, 4); tree(OUT, 9.8, -9.5, 1.1, 5);
  { const LP = grp(OUT, -2.2, 0, -7.6); cyl(0.05, 0.07, 3.4, std('#1a4a5a', { metalness: 0.4, roughness: 0.4 }), 0, 1.7, 0, LP, 10); box(0.3, 0.12, 0.3, std('#1a4a5a'), 0, 3.45, 0, LP, 0.02); }
  { const BN = grp(OUT, 2.8, 0, -7.4); box(1.6, 0.06, 0.45, std('#c87a3a'), 0, 0.45, 0, BN, 0.01); box(1.6, 0.35, 0.05, std('#c87a3a'), 0, 0.7, -0.2, BN, 0.01); for (const s of [-1, 1]) box(0.06, 0.45, 0.45, std('#2a2a30'), s * 0.7, 0.225, 0, BN, 0.01); }
  const wb = liveScreen(48, 20, 3072, 1280, (x, W, H) => drawSF(x, W, H, 7)); wb.mesh.material.toneMapped = true; wb.mesh.position.set(0, 7, -18); g.add(wb.mesh);
  U.windowBg = { canvas: wb.canvas, ctx: wb.ctx, tex: wb.tex, mesh: wb.mesh, draw: () => {} };
  // the entrance side (x = +6): glass double doors, a plaza and a second painted street beyond
  const DR = grp(g, 6.1, 0, 3.5); box(0.18, 0.1, 1.9, steel, 0, 2.55, 0, DR, 0.01); for (const z of [-0.9, 0, 0.9]) box(0.18, 2.6, 0.08, steel, 0, 1.3, z, DR, 0.01);
  plane(1.8, 2.5, glass, 0, 1.25, 0, DR, Math.PI / 2).castShadow = false; for (const z of [-0.25, 0.25]) { const h = cyl(0.015, 0.015, 0.6, chrome, -0.1, 1.05, z, DR, 8); }
  tbox(8, 0.1, 10, T.plaza, 1.2, 10, -0.06, 3.5, g, { roughness: 0.8 }).userData.noInk = true; tree(g, 8.4, 2.0, 1.0, 9); tree(g, 8.8, 5.6, 1.1, 10);
  const sb = liveScreen(20, 12, 1536, 920, (x, W, H) => drawSF(x, W, H, 31)); sb.mesh.material.toneMapped = true; sb.mesh.position.set(13, 3.6, 3.5); sb.mesh.rotation.y = -Math.PI / 2; g.add(sb.mesh);
  // security gate pedestals inside the doors
  for (const z of [2.95, 4.05]) { box(0.08, 1.4, 0.5, std('#e8eaee', { roughness: 0.3 }), 5.35, 0.7, z, g, 0.03); noInk(box(0.085, 0.04, 0.4, glowMat('#3aff8a', 1.4), 5.35, 1.3, z, g, 0)).castShadow = false; }
  const mat = plane(1.5, 1.8, std('#ffffff', { map: rugTex((x, W, H) => { x.fillStyle = '#2a2a34'; x.fillRect(0, 0, W, H); x.strokeStyle = '#4a4a58'; x.lineWidth = 18; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, i * 80); x.lineTo(W, i * 80); x.stroke(); } }, 21).map, roughness: 0.95 }), 5.25, 0.004, 3.5, g); mat.rotation.x = -Math.PI / 2;

  // ---- big reading-area rug (under the hero and side tables)
  const rug = plane(10.6, 3.6, std('#ffffff', { ...rugTex((x, W, H, r) => { x.fillStyle = '#2a5ab8'; x.fillRect(0, 0, W, H); x.fillStyle = '#f6bc2a'; x.fillRect(36, 36, W - 72, H - 72); x.fillStyle = '#2a5ab8'; x.fillRect(56, 56, W - 112, H - 112);
    const C = ['#1aa8a0', '#ff7a5a', '#f6bc2a', '#3a7ae8']; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { x.fillStyle = C[(i + j) % 4]; const cx = 100 + i * 75, cy = 140 + j * 230; x.beginPath(); x.moveTo(cx, cy - 60); x.lineTo(cx + 30, cy); x.lineTo(cx, cy + 60); x.lineTo(cx - 30, cy); x.fill(); } }, 22), roughness: 0.95 }), 0, 0.005, -1.2, g);
  rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true; rug.material.map.repeat.set(1, 1); if (rug.material.normalMap) rug.material.normalMap.repeat.set(1, 1);

  // ---- HERO TABLE (centre 0,0,0; top 0.76; 2.4 x 0.9 along x), trestle panel legs at x = +-1.0
  const HT = grp(g); box(2.4, 0.05, 0.9, oak, 0, 0.735, 0, HT, 0.012); box(2.4, 0.012, 0.012, oakD, 0, 0.705, 0.44, HT, 0);
  for (const s of [-1, 1]) { box(0.06, 0.66, 0.7, oakD, s * 1.0, 0.38, 0, HT, 0.01); box(0.1, 0.04, 0.82, oakD, s * 1.0, 0.02, 0, HT, 0.01); }
  box(2.0, 0.08, 0.04, oakD, 0, 0.66, 0, HT, 0.006);   // stretcher under the top (clear of knees)
  // power grommet in the middle, with a laptop cable
  cyl(0.045, 0.045, 0.006, std('#2a2a30', { metalness: 0.4, roughness: 0.4 }), 0.3, 0.763, -0.25, HT, 18); for (const s of [-1, 1]) box(0.016, 0.004, 0.01, std('#ffffff'), 0.3 + s * 0.016, 0.767, -0.25, HT, 0);
  bankerLamp(HT, -0.85, 0.76, -0.22, 0);   // one lamp, on the -x end, so the grab cam (from +x) sees past it
  // books, a spiral notepad and a pen on the table (clear of the laptop zone x -0.3..0.3)
  for (const [x, z, ry, n] of [[-0.62, 0.12, 0.2, 3], [0.6, -0.02, -0.15, 2]]) { for (let k = 0; k < n; k++) { const c = BOOKPAL[1][(k * 3 + (x > 0 ? 4 : 1)) % 10]; const b = box(0.2 - k * 0.012, 0.035, 0.27 - k * 0.015, std(c, { roughness: 0.55 }), x, 0.78 + k * 0.036, z, HT, 0.006); b.rotation.y = ry + k * 0.12;
    const pg = box(0.19 - k * 0.012, 0.028, 0.26 - k * 0.015, pageMat, x + 0.004, 0.78 + k * 0.036, z, HT, 0.003); pg.rotation.y = ry + k * 0.12; pg.userData.noInk = true; } }
  { const NP = grp(HT, 0.42, 0.762, 0.22, -0.35); box(0.15, 0.006, 0.21, std('#ffd23a', { roughness: 0.8 }), 0, 0.003, 0, NP, 0.002); const pg = plane(0.14, 0.2, std('#ffffff', { map: canvasTex(140, 200, (x, W, H) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, W, H); x.strokeStyle = '#8ab8e8'; x.lineWidth = 2; for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(0, i * 14); x.lineTo(W, i * 14); x.stroke(); } x.strokeStyle = '#2a2a4a'; x.lineWidth = 3; for (let i = 2; i < 7; i++) { x.beginPath(); x.moveTo(12, i * 14 - 3); x.lineTo(30 + (i * 37) % 90, i * 14 - 5); x.stroke(); } }), roughness: 0.9 }), 0, 0.0065, 0, NP); pg.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 9; i++) { const c = add(new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0018, 4, 10), chrome), -0.065 + i * 0.016, 0.008, -0.103, NP); c.rotation.y = Math.PI / 2; c.userData.noInk = true; }
    const pen = cyl(0.004, 0.004, 0.14, std('#2a6ad8', { roughness: 0.3 }), 0.1, 0.006, 0.02, NP, 8); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5; }
  // ROSS'S CHAIR (faces -z; seat centre 0, 0.47, 0.55) and the AGENT'S CHAIR opposite (faces +z; 0, 0.47, -0.6)
  U.rossChair = chair(g, 0, 0.55, Math.PI, '#e8453a', oakD); U.agentChair = chair(g, 0, -0.6, 0, '#1aa8a0', oakD);
  chair(g, -0.8, -0.62, 0.1, '#f6bc2a', oakD);

  // ---- THE LAPTOP (silver, 0.355 x 0.245; base centre at 0, 0.76, 0.13). Lid pivot at the hinge, screen faces +z.
  const silver = std('#d6dae2', { metalness: 0.75, roughness: 0.3 }), LP = grp(g, 0, 0.76, 0.13); U.laptop = LP;
  box(0.355, 0.016, 0.245, silver, 0, 0.008, 0, LP, 0.006);
  const kbT = canvasTex(512, 220, (x, W, H) => { x.fillStyle = '#c4c8d0'; x.fillRect(0, 0, W, H); for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) { const kw = j === 5 && i > 4 && i < 9 ? 0 : 30; if (!kw) continue; x.fillStyle = '#1a1c22'; rr(x, 10 + i * 35.5, 10 + j * 34, 30, j === 0 ? 18 : 29, 4); x.fill(); }
    x.fillStyle = '#1a1c22'; rr(x, 10 + 5 * 35.5, 10 + 5 * 34, 30 + 3 * 35.5, 29, 4); x.fill(); });
  const kb = plane(0.29, 0.125, std('#ffffff', { map: kbT, roughness: 0.5 }), 0, 0.0165, -0.04, LP); kb.rotation.x = -Math.PI / 2; kb.userData.noInk = true;
  const tp = box(0.11, 0.002, 0.07, std('#cdd1d9', { metalness: 0.6, roughness: 0.25 }), 0, 0.0165, 0.07, LP, 0.004); tp.userData.noInk = true;
  noInk(box(0.006, 0.002, 0.003, glowMat('#ffffff', 1.5), 0.16, 0.012, 0.1225, LP, 0)).castShadow = false;
  const LID = grp(LP, 0, 0.016, -0.1225); U.laptopLid = LID; U.lidOpen = -0.3; U.lidClosed = Math.PI / 2 - 0.02; LID.rotation.x = U.lidOpen;
  box(0.355, 0.245, 0.007, silver, 0, 0.1225, 0.0, LID, 0.005);
  noInk(box(0.345, 0.236, 0.002, std('#0c0c10', { roughness: 0.2 }), 0, 0.1225, 0.0042, LID, 0.002));
  const logo = add(new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), std('#f4f6fa', { metalness: 0.4, roughness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.15 })), 0, 0.13, -0.0037, LID); logo.rotation.y = Math.PI; logo.userData.noInk = true;
  const scr = liveScreen(0.33, 0.206, 1280, 800, drawLaptop); scr.mesh.position.set(0, 0.1245, 0.0055); LID.add(scr.mesh); U.screen = scr; U.drawLaptop = drawLaptop;
  // power cable from the laptop's left side to the grommet
  { const pts = [[-0.18, 0.77, 0.08], [-0.24, 0.762, 0.0], [-0.05, 0.762, -0.2], [0.27, 0.762, -0.25]].map(q => new THREE.Vector3(...q)); const c = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.003, 6), std('#f4f4f4')), 0, 0, 0, g); c.userData.noInk = true; c.castShadow = false; U.cable = c; }

  // ---- THE AISLE behind Ross: two double-sided stacks at x = +-1.4 (z 1.9..4.4, height 2.0)
  const nonfic = signTex('NONFICTION', '#1a3a6a', '#ffffff', 512, 256, '000 - 499'), nonfic2 = signTex('NONFICTION', '#1a3a6a', '#ffffff', 512, 256, '500 - 999');
  stack(g, -1.4, 3.15, Math.PI / 2, 2.5, 2.0, 5, true, 530, oakD, endCols.blue, BT, pageMat, { endSign: nonfic });
  stack(g, 1.4, 3.15, Math.PI / 2, 2.5, 2.0, 5, true, 531, oakD, endCols.red, BT, pageMat, { endSign: nonfic2 });
  stack(g, 2.9, 3.15, Math.PI / 2, 2.5, 2.0, 5, true, 532, oakD, endCols.purple, BT, pageMat, { endSign: signTex('BIOGRAPHY', '#5a2a8a', '#ffffff', 512, 256, 'A - Z') });
  // a step stool and a dropped book at the far end of the aisle
  { const st = cyl(0.2, 0.23, 0.38, std('#f6bc2a', { roughness: 0.45 }), 0.35, 0.19, 4.3, g, 18); cyl(0.17, 0.17, 0.012, std('#2a2a30'), 0.35, 0.385, 4.3, g, 18); }
  // ---- WALL SHELVING: left wall (x = -6), back wall (z = +5)
  for (const [z, L] of [[-3.0, 2.0], [-0.6, 2.6], [1.85, 2.0], [3.95, 1.9]]) stack(g, -5.82, z, Math.PI / 2, L, 2.4, 6, false, 540 + Math.round(z * 10), oakD, endCols.teal, BT, pageMat);
  for (const [x, L] of [[-2.3, 2.4], [0, 1.9], [2.3, 2.4], [4.4, 1.6]]) stack(g, x, 4.82, Math.PI, L, 2.4, 6, false, 560 + Math.round(x * 10), oakD, endCols.yellow, BT, pageMat);
  // ---- FICTION along the window: low double-faced shelves (face +z) with a hanging sign
  for (const [x, L] of [[-4.1, 3.2], [4.1, 3.2]]) stack(g, x, -4.5, 0, L, 1.15, 3, false, 570 + Math.round(x), oakD, endCols.red, BT, pageMat, { endSign: signTex('FICTION', '#c8302a', '#ffffff', 512, 256) });
  { for (const x of [-4.1, 4.1]) { const sg = grp(g, x, 3.0, -4.2); for (const s of [-1, 1]) cyl(0.004, 0.004, 0.66, blk, s * 0.6, 0.66, 0, sg, 4).userData.noInk = true; box(1.5, 0.42, 0.04, std('#c8302a', { roughness: 0.4 }), 0, 0.12, 0, sg, 0.01);
      const t = signTex('FICTION', '#c8302a', '#ffffff', 1024, 256); for (const s of [1, -1]) plane(1.44, 0.36, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.12, s * 0.021, sg, s > 0 ? 0 : Math.PI).userData.noInk = true; } }
  // plants by the window and around the room
  leafyPlant(g, -2.1, -4.5, 1.15, '#ff7a5a', 581, '#3aa84a'); leafyPlant(g, 2.1, -4.5, 1.05, '#1aa8a0', 582, '#4ab84a');
  snakePlant(g, -5.6, 1.1, 1.1, '#f6bc2a', 583); snakePlant(g, 5.6, -0.6, 1.0, '#e8453a', 584); leafyPlant(g, 5.55, 5.0 - 0.6, 0.9, '#2a6ad8', 585, '#3aa84a');

  // ---- SIDE READING TABLES (x = +-3.7, z -1.4) with lamps, chairs and a few books
  for (const sx of [-1, 1]) { const TG = grp(g, sx * 3.7, 0, -1.4); box(2.1, 0.05, 0.9, oak, 0, 0.735, 0, TG, 0.012); for (const s of [-1, 1]) { box(0.06, 0.66, 0.7, oakD, s * 0.88, 0.38, 0, TG, 0.01); box(0.1, 0.04, 0.82, oakD, s * 0.88, 0.02, 0, TG, 0.01); }
    bankerLamp(TG, -0.5, 0.76, 0, 0); bankerLamp(TG, 0.5, 0.76, 0, 0);
    chair(g, sx * 3.7 - 0.5, -1.4 + 0.55, Math.PI, ['#f6bc2a', '#1aa8a0'][sx > 0 ? 1 : 0], oakD); chair(g, sx * 3.7 + 0.5, -1.4 + 0.55, Math.PI, '#e8453a', oakD);
    chair(g, sx * 3.7 - 0.5, -1.4 - 0.55, 0, '#2a6ad8', oakD); chair(g, sx * 3.7 + 0.5, -1.4 - 0.55, 0, '#f6bc2a', oakD);
    for (let k = 0; k < 3; k++) { const b = box(0.19, 0.035, 0.26, std(BOOKPAL[0][(k * 3 + (sx > 0 ? 2 : 5)) % 10], { roughness: 0.55 }), 0.1 * sx, 0.78 + k * 0.036, 0.2, TG, 0.006); b.rotation.y = 0.3 * k; } }
  // ---- RETURNS DESK (x 4.2..4.9, z 0.1..1.9; customer side faces -x), monitor, book drop, cart, hanging sign
  { const RD = grp(g, 4.55, 0, 1.0); box(0.7, 1.0, 1.8, std('#1aa8a0', { roughness: 0.45 }), 0, 0.5, 0, RD, 0.02); box(0.82, 0.05, 1.9, oak, 0, 1.025, 0, RD, 0.012);
    for (let i = 0; i < 6; i++) box(0.012, 0.8, 0.22, std('#9ad8d0', { roughness: 0.5 }), -0.356, 0.48, -0.75 + i * 0.3, RD, 0.004);
    box(0.04, 0.06, 0.4, blk, -0.37, 0.82, 0.55, RD, 0.01); const sl = plane(0.38, 0.14, std('#ffffff', { map: signTex('BOOK DROP', '#1a1a22', '#ffffff', 512, 192), roughness: 0.5 }), -0.371, 0.68, 0.55, RD, -Math.PI / 2); sl.userData.noInk = true;
    const MN = grp(RD, 0.15, 1.05, -0.35, -Math.PI / 2 + 0.25); box(0.12, 0.012, 0.1, blk, 0, 0.006, 0, MN, 0.004); box(0.03, 0.2, 0.03, blk, 0, 0.1, -0.02, MN, 0.006); box(0.46, 0.3, 0.03, blk, 0, 0.3, 0, MN, 0.01);
    noInk(plane(0.43, 0.27, std('#ffffff', { map: canvasTex(256, 160, (x, W, H) => { x.fillStyle = '#eef4fa'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a6ad8'; x.fillRect(0, 0, W, 24); x.fillStyle = '#9aa8b8'; for (let i = 0; i < 7; i++) x.fillRect(14, 36 + i * 16, 120 + (i * 37) % 100, 8); }), emissive: '#ffffff', emissiveIntensity: 0.4 }), 0, 0.3, 0.016, MN));
    for (let k = 0; k < 4; k++) { const b = box(0.2, 0.035, 0.26, std(BOOKPAL[1][(k * 3 + 1) % 10], { roughness: 0.55 }), 0.05, 1.07 + k * 0.036, 0.45, RD, 0.006); b.rotation.y = 0.2 * k; }
    box(0.08, 0.06, 0.08, std('#e8453a', { roughness: 0.4 }), -0.15, 1.08, 0.1, RD, 0.01);   // date stamp
    const sg = grp(g, 4.1, 3.0, 1.0, Math.PI / 2); for (const s of [-1, 1]) cyl(0.004, 0.004, 0.66, blk, s * 0.6, 0.66, 0, sg, 4).userData.noInk = true; box(1.4, 0.4, 0.04, std('#1aa8a0', { roughness: 0.4 }), 0, 0.12, 0, sg, 0.01);
    const t = signTex('RETURNS', '#1aa8a0', '#ffffff', 1024, 256); for (const s of [1, -1]) plane(1.34, 0.34, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.12, s * 0.021, sg, s > 0 ? 0 : Math.PI).userData.noInk = true; }
  cart(g, 3.75, 2.2, Math.PI / 2 + 0.2, BT, pageMat);
  // ---- PERIODICALS RACK (right wall, x = 5.8, z -3.8..-1.9): slanted tiers of magazines facing -x
  { const PR = grp(g, 5.78, 0, -2.85, -Math.PI / 2); box(1.9, 1.7, 0.06, oakD, 0, 0.85, -0.2, PR, 0.01); for (const s of [-1, 1]) box(0.05, 1.7, 0.42, oakD, s * 0.95, 0.85, 0, PR, 0.01);
    for (let k = 0; k < 4; k++) { const y = 0.25 + k * 0.38, tier = grp(PR, 0, y, 0); tier.rotation.x = -0.32; box(1.86, 0.02, 0.34, oak, 0, 0, 0.02, tier, 0.004); box(1.86, 0.06, 0.02, oakD, 0, 0.03, 0.18, tier, 0.004);
      for (let i = 0; i < 5; i++) { const mg = plane(0.28, 0.36, std('#ffffff', { map: canvasTex(280, 360, (x, W, H) => drawMag(x, W, H, k * 5 + i)), roughness: 0.45 }), -0.72 + i * 0.36, 0.19, 0.0, tier); mg.rotation.x = -Math.PI / 2 + 1.25; mg.position.set(-0.72 + i * 0.36, 0.17, 0.0); } }
    const ts = plane(1.2, 0.3, std('#ffffff', { map: signTex('PERIODICALS', '#2a6ad8', '#ffffff', 1024, 256), roughness: 0.5 }), 0, 1.92, -0.16, PR); ts.userData.noInk = true; }
  // ---- KIDS' CORNER (x -5.6..-3.0, z 2.4..4.6): rainbow rug, beanbags, a low book bin, a little table, a big poster
  { const kr = add(new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), std('#ffffff', { map: canvasTex(512, 512, (x, W, H) => { const C = ['#e8453a', '#ff9a2a', '#ffd23a', '#3cb84a', '#2a8ad8', '#8a4ad8']; for (let i = 0; i < 6; i++) { x.fillStyle = C[i]; x.beginPath(); x.arc(W / 2, H / 2, W / 2 * (1 - i / 6.5), 0, 7); x.fill(); } x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(W / 2, H / 2, W * 0.07, 0, 7); x.fill(); }), roughness: 0.95 })), -4.3, 0.007, 3.3, g); kr.rotation.x = -Math.PI / 2; kr.castShadow = false; kr.userData.noInk = true;
    beanbag(g, -4.9, 3.85, '#e8453a'); beanbag(g, -3.65, 3.95, '#ffd23a', 0.9); beanbag(g, -5.1, 2.7, '#2a8ad8', 0.85);
    const KT = grp(g, -4.1, 0, 3.1); cyl(0.38, 0.38, 0.04, std('#3cb84a', { roughness: 0.4 }), 0, 0.5, 0, KT, 28); cyl(0.04, 0.06, 0.48, std('#f6f4ee'), 0, 0.24, 0, KT, 10);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; const s = cyl(0.14, 0.14, 0.04, std(['#ff9a2a', '#2a8ad8', '#e8453a'][i], { roughness: 0.4 }), Math.cos(a) * 0.62, 0.3, Math.sin(a) * 0.62, KT, 18); cyl(0.025, 0.025, 0.28, std('#f6f4ee'), Math.cos(a) * 0.62, 0.14, Math.sin(a) * 0.62, KT, 8); }
    for (let k = 0; k < 2; k++) { const b = box(0.24, 0.025, 0.24, std(['#ffd23a', '#e8453a'][k], { roughness: 0.5 }), 0.05 * k, 0.535 + k * 0.026, 0.0, KT, 0.006); b.rotation.y = k * 0.5; }
    const PO = grp(g, -5.98, 3.05, 3.3, Math.PI / 2); box(1.5, 1.0, 0.03, std('#ffffff'), 0, 0, 0, PO, 0.01); plane(1.42, 0.92, std('#ffffff', { map: canvasTex(768, 512, (x, W, H) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a8ad8'; x.beginPath(); x.arc(W * 0.28, H * 0.58, 150, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * 0.24, H * 0.5, 34, 0, 7); x.arc(W * 0.34, H * 0.5, 34, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.beginPath(); x.arc(W * 0.25, H * 0.51, 14, 0, 7); x.arc(W * 0.35, H * 0.51, 14, 0, 7); x.fill();
      x.fillStyle = '#e8453a'; x.font = '800 150px Poppins'; x.textAlign = 'center'; x.fillText('READ!', W * 0.7, H * 0.55); x.fillStyle = '#1a1a22'; x.font = '700 40px Poppins'; x.fillText('Story time Saturdays', W * 0.7, H * 0.75); }), roughness: 0.55 }), 0, 0, 0.017, PO).userData.noInk = true; }

  // ---- signs: QUIET PLEASE over the aisle and on the back wall; the branch name high on the back wall; posters
  { const QS = grp(g, 0, 2.9, 2.0); for (const s of [-1, 1]) cyl(0.004, 0.004, 0.76, blk, s * 0.7, 0.72, 0, QS, 4).userData.noInk = true; box(1.7, 0.44, 0.04, std('#1a1a22', { roughness: 0.4 }), 0, 0.12, 0, QS, 0.01);
    const t = signTex('QUIET PLEASE', '#1a1a22', '#ffd23a', 1024, 256); for (const s of [1, -1]) plane(1.64, 0.38, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.12, s * 0.021, QS, s > 0 ? 0 : Math.PI).userData.noInk = true; }
  { const BW = plane(4.0, 1.0, std('#ffffff', { map: canvasTex(2048, 512, (x, W, H) => { x.clearRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.font = '800 190px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GLEN PARK BRANCH', W / 2, H * 0.3); x.fillStyle = '#ffd23a'; x.font = '800 150px Poppins'; x.fillText('LIBRARY', W / 2, H * 0.76); }), transparent: true, roughness: 0.5 }), -5.99, 3.2, 0.2, g, Math.PI / 2); BW.userData.noInk = true; }
  { const BW = plane(1.9, 0.5, std('#ffffff', { map: signTex('QUIET PLEASE', '#ffd23a', '#1a1a22', 1024, 256), roughness: 0.5 }), 6 - 0.012, 2.95, -1.9, g, -Math.PI / 2); BW.userData.noInk = true; }
  { const NB = grp(g, -5.98, 2.85, -3.4, Math.PI / 2); box(1.6, 0.9, 0.04, std('#c89a5a', { roughness: 0.9 }), 0, 0, 0, NB, 0.01); const r = rng(590);
    for (let i = 0; i < 7; i++) { const c = ['#ffffff', '#ffd23a', '#ff8ab8', '#9ad8ff', '#c8f08a'][i % 5]; const pp = plane(0.32, 0.26 + r() * 0.1, std('#ffffff', { map: canvasTex(160, 160, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a22'; x.font = '800 26px Poppins'; x.fillText(['EVENTS', 'WIFI', 'BOOK CLUB', 'HELP', 'ESL', 'CHESS', 'FREE'][i], 10, 34); x.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 5; k++) x.fillRect(10, 54 + k * 18, 100 + (k * 23) % 40, 7); }), roughness: 0.7 }), -0.6 + (i % 4) * 0.4, (i < 4 ? 0.18 : -0.2), 0.022 + i * 0.0005, NB);
      pp.rotation.z = (r() - 0.5) * 0.15; pp.userData.noInk = true; sph(0.012, std(['#e8453a', '#2a6ad8'][i % 2]), -0.6 + (i % 4) * 0.4, (i < 4 ? 0.18 : -0.2) + 0.12, 0.03, NB, 8, 6); } }
  // framed posters high on the back wall (above the shelving)
  for (const [x, i] of [[-3.6, 0], [-1.2, 1], [1.2, 2], [3.6, 3]]) { const C = [['#2a6ad8', '#ffd23a'], ['#e8453a', '#ffffff'], ['#1aa8a0', '#ffd23a'], ['#8a4ad8', '#ff9a7a']][i];
    const PO = grp(g, x, 3.15, 4.985, Math.PI); box(1.1, 0.75, 0.03, std('#1a1a22', { roughness: 0.4 }), 0, 0, 0, PO, 0.008);
    plane(1.02, 0.67, std('#ffffff', { map: canvasTex(512, 336, (x2, W, H) => { x2.fillStyle = C[0]; x2.fillRect(0, 0, W, H); x2.fillStyle = C[1]; if (i % 2) { x2.beginPath(); x2.arc(W * 0.3, H * 0.5, 90, 0, 7); x2.fill(); } else { x2.fillRect(W * 0.12, H * 0.2, W * 0.3, H * 0.6); x2.fillStyle = shade(C[0], 0.6); x2.fillRect(W * 0.16, H * 0.24, W * 0.22, H * 0.52); }
      x2.fillStyle = '#ffffff'; x2.font = '800 64px Poppins'; x2.textAlign = 'center'; x2.fillText(['READ', 'LEARN', 'DREAM', 'EXPLORE'][i], W * 0.68, H * 0.56); }), roughness: 0.55 }), 0, 0, 0.017, PO).userData.noInk = true; }
  // a wall clock above the periodicals and a public PC pod by the right wall
  { const CK = grp(g, 5.985, 3.0, -0.6, -Math.PI / 2); cyl(0.26, 0.26, 0.05, std('#e8453a', { roughness: 0.4 }), 0, 0, 0.0, CK, 32).rotation.x = Math.PI / 2;
    const f = add(new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a1a22'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(W / 2 + Math.sin(a) * 104 - 4, H / 2 - Math.cos(a) * 104 - 10, 8, 20); }
      x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.lineWidth = 12; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 60 * Math.sin(3.2 / 12 * 6.283), H / 2 - 60 * Math.cos(3.2 / 12 * 6.283)); x.stroke(); x.lineWidth = 8; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 90 * Math.sin(0.233 * 6.283), H / 2 - 90 * Math.cos(0.233 * 6.283)); x.stroke(); }), roughness: 0.4 })), 0, 0, 0.026, CK); f.userData.noInk = true; }

  // ---- practical lights (bright day fill, warm lamps)
  pointLight(set, '#fff4e0', 2.6, 9.0, 0, 3.2, 1.2, g, 'fixed'); pointLight(set, '#e8f4ff', 2.2, 9.0, 0, 3.0, -3.6, g, 'fixed');          // room fill, window bounce
  pointLight(set, '#fff0d8', 1.8, 7.0, -3.8, 3.0, 2.6, g, 'fixed'); pointLight(set, '#fff0d8', 1.8, 7.0, 3.8, 3.0, 2.0, g, 'fixed'); pointLight(set, '#fff0d8', 1.4, 7.0, 0, 2.6, 3.4, g, 'fixed');
  pointLight(set, '#ffe2a8', 0.9, 1.8, -0.85, 1.0, -0.2, g, 'lamp');   // banker lamp
  pointLight(set, '#cfe6ff', 0.35, 1.0, 0, 1.2, 0.22, g, 'fixed');   // laptop glow on Ross's face
  ink(g, 0.009); wb.mesh.userData.noInk = true; sb.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  U.anchors = { tableTop: [0, 0.76, 0], tableSize: [2.4, 0.9], rossSeat: [0, 0.47, 0.55], rossFloor: [0, 0, 0.55], rossRy: Math.PI, agentSeat: [0, 0.47, -0.6], agentFloor: [0, 0, -0.6], agentRy: 0,
    agentApproach: [-1.6, 0, -1.6], coupleA: [-0.5, 0, 2.3], coupleB: [0.5, 0, 2.3], laptopPos: [0, 0.76, 0.13], laptopAgent: [0, 0.76, -0.24], screenPos: wp(scr.mesh), window: [0, 2.0, -5],
    entrance: [5.4, 0, 3.5], deskStaff: [5.15, 0, 1.0, -Math.PI / 2], deskCustomer: [3.75, 0, 0.6, Math.PI / 2],
    patrons: [[-2.25, 0, 2.7, Math.PI / 2], [2.15, 0, 3.7, -Math.PI / 2], [5.0, 0, -2.6, Math.PI / 2], [-4.0, 0, -3.65, Math.PI], [3.9, 0, -3.65, Math.PI], [-4.3, 0, 2.35, 0], [0.0, 0, 4.05, Math.PI], [-2.2, 0, -3.4, -2.6]],
    patronSeats: [[-4.2, 0.47, -0.85, Math.PI], [-3.2, 0.47, -1.95, 0], [3.2, 0.47, -0.85, Math.PI], [4.2, 0.47, -1.95, 0], [-4.9, 0.3, 3.85, -2.6], [-3.65, 0.3, 3.95, 2.6]] };
  U.cams = {
    wide: { p: [2.3, 2.1, 1.75], l: [-0.9, 0.9, -2.6], fov: 60 },
    ots: { p: [0.8, 1.55, 1.3], l: [-0.02, 0.88, -0.05], fov: 30 },
    face: { p: [0.12, 1.24, -0.75], l: [0.0, 1.12, 0.9], fov: 50 },
    couple: { p: [-0.75, 1.32, -0.35], l: [0.15, 1.35, 2.3], fov: 48 },
    grab: { p: [3.7, 1.5, 0.05], l: [0.0, 1.02, 0.0], fov: 50 },
    screen: { p: [0.0, 1.08, 0.57], l: [0.0, 0.897, -0.024], fov: 60 },
  };
  return g; }
