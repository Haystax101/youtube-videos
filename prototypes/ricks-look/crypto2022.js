// Crypto-heist props and screen drawers for Sluth Shorts (first used by dark 028 bitcoin couple). Every prop is a Group,
// front toward +z, base on y = 0, stylised (bevelled, chunky, saturated) to sit with the sticky cast and the Blender-baked sets.
//   goldCoin(T, o)         one shiny gold coin lying flat (o.r radius, default 0.022 m); embossed star face
//   coinHeap(T, o)         a loose heap of gold coins (o.n, o.r radius of the heap, o.seed); userData.top = heap height
//   trowel(T)              a garden trowel, blade along -y from the handle (hold by the handle at the origin)
//   bigPot(T, o)           a big terracotta planter with soil (o.plant adds a leafy plant); userData.soilY, userData.rim
//   goldChain(T)           a chunky gold chain with a medallion, to wear: add to c.body (see wearChain)
//   wearChain(c, chain)    hangs a goldChain on a sticky character's chest (parents it to c.body)
//   painting(T, o)         a gold-framed portrait (an invented "famous painting", no real artwork); o.w width (0.42 m)
// Canvas drawers (ctx, ...): drawCoin, drawLock, drawKey, drawBlocks, drawChart, drawATM, drawFile, drawStamp, money.
// Pure functions of their arguments: nothing here keeps time.
import { screenTex } from './crime2020.js';
const C = (T, col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: 0.6, ...o });
const GOLD = (T) => C(T, '#f2b628', { roughness: 0.28, metalness: 0.55, emissive: '#5a3a00', emissiveIntensity: 0.35 });
const fin = (g) => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.noCheck = true; } }); return g; };
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
let coinFaceT = null;
function coinFace(T) { if (coinFaceT) return coinFaceT; const s = screenTex(T, 128, 128), x = s.x; x.fillStyle = '#f6c443'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#b07a10'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke(); x.fillStyle = '#c88f14';
  x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 34; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(44, 38, 16, 7, -0.6, 0, 7); x.fill(); s.t.needsUpdate = true; return (coinFaceT = s.t); }
export function goldCoin(T, o = {}) { const r = o.r ?? 0.022, g = new T.Group(); g.name = 'goldCoin';
  const side = GOLD(T), face = C(T, '#ffffff', { map: coinFace(T), roughness: 0.3, metalness: 0.45, emissive: '#3a2600', emissiveIntensity: 0.3 });
  const m = new T.Mesh(new T.CylinderGeometry(r, r, r * 0.22, 24), [side, face, face]); m.position.y = r * 0.11; g.add(m); return fin(g); }
export function coinHeap(T, o = {}) { const n = o.n ?? 40, R = o.r ?? 0.12, cr = o.coin ?? 0.022, g = new T.Group(), q = rnd(o.seed ?? 5); g.name = 'coinHeap'; let top = 0;
  const side = GOLD(T), face = C(T, '#ffffff', { map: coinFace(T), roughness: 0.3, metalness: 0.45, emissive: '#3a2600', emissiveIntensity: 0.3 }), geo = new T.CylinderGeometry(cr, cr, cr * 0.22, 20);
  for (let i = 0; i < n; i++) { const a = q() * 6.283, d = Math.sqrt(q()) * R, h = (1 - d / R) * R * 0.55 * (0.6 + 0.4 * q());
    const m = new T.Mesh(geo, [side, face, face]); m.position.set(Math.cos(a) * d, cr * 0.11 + h, Math.sin(a) * d); m.rotation.set((q() - 0.5) * 0.9, q() * 6, (q() - 0.5) * 0.9); g.add(m); top = Math.max(top, m.position.y + cr * 0.3); }
  g.userData.top = top; return fin(g); }
export function trowel(T) { const g = new T.Group(); g.name = 'trowel';
  const h = new T.Mesh(new T.CylinderGeometry(0.016, 0.019, 0.12, 12), C(T, '#d8402a', { roughness: 0.5 })); h.position.y = 0.0; g.add(h);
  const f = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.05, 8), C(T, '#9aa3ad', { metalness: 0.6, roughness: 0.3 })); f.position.y = -0.085; g.add(f);
  const shp = new T.Shape(); shp.moveTo(-0.045, 0); shp.quadraticCurveTo(-0.05, -0.09, 0, -0.15); shp.quadraticCurveTo(0.05, -0.09, 0.045, 0); shp.lineTo(-0.045, 0);
  const b = new T.Mesh(new T.ExtrudeGeometry(shp, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }), C(T, '#c3ccd6', { metalness: 0.7, roughness: 0.25 })); b.position.set(0, -0.1, -0.003); g.add(b);
  return fin(g); }
export function bigPot(T, o = {}) { const g = new T.Group(); g.name = 'bigPot'; const H = o.h ?? 0.5, R = o.r ?? 0.27;
  const prof = [[R * 0.7, 0], [R * 0.78, 0.02], [R * 0.95, H * 0.82], [R * 1.05, H * 0.84], [R * 1.07, H], [R * 0.94, H], [R * 0.9, H * 0.9]].map(([a, b]) => new T.Vector2(a, b));
  const pot = new T.Mesh(new T.LatheGeometry(prof, 32), C(T, '#d8693a', { roughness: 0.75, side: T.DoubleSide })); g.add(pot);
  const band = new T.Mesh(new T.CylinderGeometry(R * 0.93, R * 0.9, 0.035, 32, 1, true), C(T, '#2f7fb8', { roughness: 0.6, side: T.DoubleSide })); band.position.y = H * 0.45; band.scale.setScalar(1.03); g.add(band);
  const soilY = H * 0.86; const soil = new T.Mesh(new T.CylinderGeometry(R * 0.9, R * 0.9, 0.03, 32), C(T, '#4a2f20', { roughness: 0.95 })); soil.position.y = soilY - 0.015; g.add(soil);
  const q = rnd(9); for (let i = 0; i < 9; i++) { const c = new T.Mesh(new T.DodecahedronGeometry(0.025 + q() * 0.02, 0), C(T, '#5a3a26', { roughness: 1 })); const a = q() * 6.28, d = q() * R * 0.7; c.position.set(Math.cos(a) * d, soilY, Math.sin(a) * d); c.scale.y = 0.5; g.add(c); }
  if (o.plant) { const st = new T.Mesh(new T.CylinderGeometry(0.012, 0.016, 0.9, 8), C(T, '#4a6a2a')); st.position.set(-R * 0.35, soilY + 0.45, -R * 0.3); g.add(st);
    const lm = C(T, '#3fa04a', { roughness: 0.55, side: T.DoubleSide }), lm2 = C(T, '#2d7f3c', { roughness: 0.55, side: T.DoubleSide });
    for (let i = 0; i < 11; i++) { const l = new T.Mesh(new T.SphereGeometry(0.11, 10, 6), i % 2 ? lm : lm2); l.scale.set(1, 0.18, 0.62); const a = i * 2.4, y = soilY + 0.35 + i * 0.055;
      l.position.set(-R * 0.35 + Math.cos(a) * 0.12, y, -R * 0.3 + Math.sin(a) * 0.12); l.rotation.set(0.5 * Math.sin(a), -a, 0.5); g.add(l); } }
  g.userData.soilY = soilY; g.userData.rim = H; g.userData.R = R; return fin(g); }
export function goldChain(T) { const g = new T.Group(); g.name = 'goldChain'; const m = GOLD(T), lg = new T.TorusGeometry(0.014, 0.0045, 6, 12), N = 15;
  for (let i = 0; i < N; i++) { const u = i / (N - 1), a = Math.PI * (0.08 + 0.84 * u), x = Math.cos(a) * 0.105, y = -Math.sin(a) * 0.15; const l = new T.Mesh(lg, m); l.position.set(x, y, 0); l.rotation.set(0, i % 2 ? Math.PI / 2 : 0, a); g.add(l); }
  const med = new T.Mesh(new T.CylinderGeometry(0.034, 0.034, 0.01, 24), [m, C(T, '#ffffff', { map: coinFace(T), metalness: 0.4, roughness: 0.3 }), m]); med.rotation.x = Math.PI / 2; med.position.set(0, -0.19, 0.004); g.add(med);
  return fin(g); }
export function wearChain(c, chain) { c.body.add(chain); chain.position.set(0, (c.TOP ?? 1.37) - 0.02, 0.062); chain.visible = true; }
export function painting(T, o = {}) { const w = o.w ?? 0.42, h = w * 1.3, g = new T.Group(); g.name = 'painting';
  const s = screenTex(T, 400, 520), x = s.x; drawPortrait(x, 400, 520); s.t.needsUpdate = true;
  const cv = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: s.t, roughness: 0.8 })); cv.position.z = 0.012; g.add(cv);
  const fm = GOLD(T), b = w * 0.1; for (const [px, py, sw, sh] of [[0, h / 2 + b / 2, w + 2 * b, b], [0, -h / 2 - b / 2, w + 2 * b, b], [w / 2 + b / 2, 0, b, h], [-w / 2 - b / 2, 0, b, h]]) {
    const f = new T.Mesh(new T.BoxGeometry(sw, sh, 0.04), fm); f.position.set(px, py, 0.012); g.add(f); }
  const back = new T.Mesh(new T.BoxGeometry(w, h, 0.012), C(T, '#6a4a2a')); g.add(back); g.userData.w = w + 2 * b; g.userData.h = h + 2 * b; return fin(g); }
// an invented old-master portrait: a calm lady with folded hands in front of a hazy landscape
export function drawPortrait(x, w, h) { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7a8a5a'); gr.addColorStop(0.5, '#a8a070'); gr.addColorStop(1, '#4a3a22'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = '#5f7a8a'; x.beginPath(); x.moveTo(0, h * 0.42); x.quadraticCurveTo(w * 0.2, h * 0.3, w * 0.35, h * 0.4); x.lineTo(w * 0.65, h * 0.36); x.quadraticCurveTo(w * 0.85, h * 0.28, w, h * 0.38); x.lineTo(w, h * 0.5); x.lineTo(0, h * 0.5); x.fill();
  x.fillStyle = '#2a1e16'; x.beginPath(); x.ellipse(w * 0.5, h * 0.33, w * 0.2, h * 0.2, 0, 0, 7); x.fill();
  x.fillStyle = '#3a2a1a'; x.beginPath(); x.moveTo(w * 0.15, h); x.quadraticCurveTo(w * 0.2, h * 0.55, w * 0.5, h * 0.52); x.quadraticCurveTo(w * 0.8, h * 0.55, w * 0.85, h); x.fill();
  x.fillStyle = '#e8c49a'; x.beginPath(); x.ellipse(w * 0.5, h * 0.33, w * 0.13, h * 0.15, 0, 0, 7); x.fill(); x.fillRect(w * 0.44, h * 0.44, w * 0.12, h * 0.1);
  x.beginPath(); x.ellipse(w * 0.5, h * 0.82, w * 0.16, h * 0.05, 0, 0, 7); x.fill();
  x.fillStyle = '#3a2416'; x.fillRect(w * 0.42, h * 0.31, w * 0.05, h * 0.012); x.fillRect(w * 0.53, h * 0.31, w * 0.05, h * 0.012);
  x.strokeStyle = '#8a4a3a'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.45, h * 0.405); x.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.55, h * 0.4); x.stroke();
  x.fillStyle = 'rgba(255,240,200,.12)'; x.fillRect(0, 0, w, h); }
// ------------------------------------------------------------------ canvas drawers
export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const font = (x, s, c = '#fff', wt = 800) => { x.font = `${wt} ${s}px Poppins`; x.fillStyle = c; };
// a gold coin with a B and two ticks (drawn, not a font glyph); o.lit adds a glow ring, o.col overrides the gold
export function drawCoin(x, cx, cy, r, o = {}) { x.save(); if (o.lit) { x.fillStyle = 'rgba(255,90,60,.35)'; x.beginPath(); x.arc(cx, cy, r * 1.45, 0, 7); x.fill(); }
  x.fillStyle = o.col || '#f7a619'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.lineWidth = r * 0.1; x.strokeStyle = '#a8650a'; x.stroke();
  x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(cx, cy, r * 0.78, 0, 7); x.fill(); font(x, r * 1.15, '#ffffff'); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(cx, cy); x.rotate(0.22); x.fillStyle = '#fff'; x.fillRect(-r * 0.14, -r * 0.62, r * 0.09, r * 1.24); x.fillRect(r * 0.04, -r * 0.62, r * 0.09, r * 1.24); x.fillText('B', 0, r * 0.06); x.restore();
  x.textBaseline = 'alphabetic'; x.restore(); }
export function drawLock(x, cx, cy, s, col = '#ff3b30') { x.save(); x.strokeStyle = col; x.lineWidth = s * 0.16; x.beginPath(); x.arc(cx, cy - s * 0.2, s * 0.32, Math.PI, 0); x.stroke();
  x.fillStyle = col; x.beginPath(); x.roundRect(cx - s * 0.5, cy - s * 0.2, s, s * 0.8, s * 0.12); x.fill(); x.fillStyle = '#1a0a0a'; x.beginPath(); x.arc(cx, cy + s * 0.12, s * 0.11, 0, 7); x.fill(); x.fillRect(cx - s * 0.04, cy + s * 0.12, s * 0.08, s * 0.25); x.restore(); }
export function drawKey(x, cx, cy, s, col = '#ffd23a') { x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = '#17121c'; x.lineWidth = s * 0.05;
  x.beginPath(); x.arc(-s * 0.32, 0, s * 0.26, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#17121c'; x.beginPath(); x.arc(-s * 0.32, 0, s * 0.09, 0, 7); x.fill();
  x.fillStyle = col; x.fillRect(-s * 0.08, -s * 0.07, s * 0.62, s * 0.14); x.strokeRect(-s * 0.08, -s * 0.07, s * 0.62, s * 0.14); x.fillRect(s * 0.34, s * 0.07, s * 0.08, s * 0.14); x.fillRect(s * 0.46, s * 0.07, s * 0.08, s * 0.1); x.restore(); }
// a chain of blocks scrolling left; k = scroll, lit = index of the block holding "his" coin (or -1)
export function drawBlocks(x, X0, Y0, w, h, o = {}) { const n = o.n ?? 5, bw = w / (n + (n - 1) * 0.35), gap = bw * 0.35, sc = (o.scroll || 0) % 1;
  x.save(); x.beginPath(); x.rect(X0, Y0, w, h); x.clip();
  for (let i = -1; i <= n; i++) { const bx = X0 + (i - sc) * (bw + gap), lit = i === o.lit;
    x.strokeStyle = '#7fc8ff'; x.lineWidth = h * 0.05; if (i < n) { x.beginPath(); x.moveTo(bx + bw, Y0 + h / 2); x.lineTo(bx + bw + gap, Y0 + h / 2); x.stroke(); }
    x.fillStyle = lit ? '#3a1622' : '#16305e'; x.beginPath(); x.roundRect(bx, Y0, bw, h, bw * 0.12); x.fill(); x.lineWidth = h * 0.04; x.strokeStyle = lit ? '#ff4a3a' : '#7fc8ff'; x.stroke();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) drawCoin(x, bx + bw * (0.22 + c * 0.28), Y0 + h * (0.24 + r * 0.26), bw * 0.1, { lit: lit && r === 1 && c === 1, col: lit && r === 1 && c === 1 ? '#ff6a2a' : undefined }); }
  x.restore(); }
// a price chart rising to k (0..1) of the way along
export function drawChart(x, X0, Y0, w, h, k) { x.save(); x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(X0, Y0, w, h); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 3;
  for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(X0, Y0 + h * i / 4); x.lineTo(X0 + w, Y0 + h * i / 4); x.stroke(); }
  const f = (u) => { const base = Math.pow(u, 2.2) * 0.9 + 0.04, wig = 0.05 * Math.sin(u * 23) + 0.03 * Math.sin(u * 51); return Y0 + h - h * Math.min(0.97, base + wig * u); };
  const N = Math.max(2, Math.floor(80 * k)); x.beginPath(); x.moveTo(X0, Y0 + h); for (let i = 0; i <= N; i++) { const u = i / 80; x.lineTo(X0 + u * w, f(u)); } x.lineTo(X0 + N / 80 * w, Y0 + h); x.closePath();
  const gr = x.createLinearGradient(0, Y0, 0, Y0 + h); gr.addColorStop(0, 'rgba(62,224,122,.55)'); gr.addColorStop(1, 'rgba(62,224,122,0)'); x.fillStyle = gr; x.fill();
  x.beginPath(); for (let i = 0; i <= N; i++) { const u = i / 80; i ? x.lineTo(X0 + u * w, f(u)) : x.moveTo(X0 + u * w, f(u)); } x.strokeStyle = '#3ee07a'; x.lineWidth = h * 0.03; x.lineJoin = 'round'; x.stroke();
  const ex = X0 + N / 80 * w, ey = f(N / 80); x.fillStyle = '#3ee07a'; x.beginPath(); x.moveTo(ex, ey - h * 0.1); x.lineTo(ex + h * 0.07, ey); x.lineTo(ex - h * 0.07, ey); x.fill(); x.restore(); }
// a bitcoin cash machine icon pushing out a note (k 0..1)
export function drawATM(x, cx, cy, s, k = 0) { x.save(); x.translate(cx, cy); x.fillStyle = '#f7931a'; x.beginPath(); x.roundRect(-s * 0.35, -s * 0.5, s * 0.7, s, s * 0.06); x.fill(); x.lineWidth = s * 0.03; x.strokeStyle = '#17121c'; x.stroke();
  x.fillStyle = '#16305e'; x.fillRect(-s * 0.25, -s * 0.4, s * 0.5, s * 0.3); drawCoin(x, 0, -s * 0.25, s * 0.11); x.fillStyle = '#17121c'; x.fillRect(-s * 0.2, s * 0.05, s * 0.4, s * 0.04);
  const ny = s * 0.07 + k * s * 0.3; x.fillStyle = '#7fd08a'; x.fillRect(-s * 0.17, s * 0.07, s * 0.34, ny - s * 0.07); x.strokeStyle = '#2f7a3a'; x.strokeRect(-s * 0.17, s * 0.07, s * 0.34, ny - s * 0.07);
  font(x, s * 0.1, '#17121c'); x.textAlign = 'center'; x.fillText('ATM', 0, s * 0.4); x.restore(); }
// a file icon with its name; o.hl highlights it
export function drawFile(x, cx, cy, s, name, o = {}) { x.save(); x.translate(cx, cy); if (o.hl) { x.fillStyle = 'rgba(255,210,58,.35)'; x.beginPath(); x.roundRect(-s * 0.7, -s * 0.72, s * 1.4, s * 1.75, s * 0.1); x.fill(); }
  x.fillStyle = o.col || '#ffffff'; x.beginPath(); x.moveTo(-s * 0.38, -s * 0.5); x.lineTo(s * 0.18, -s * 0.5); x.lineTo(s * 0.38, -s * 0.3); x.lineTo(s * 0.38, s * 0.5); x.lineTo(-s * 0.38, s * 0.5); x.closePath(); x.fill();
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 4; i++) x.fillRect(-s * 0.26, -s * 0.2 + i * s * 0.16, s * 0.52, s * 0.05);
  font(x, s * 0.26, o.hl ? '#ffd23a' : '#ffffff'); x.textAlign = 'center'; x.fillText(name, 0, s * 0.86); x.restore(); }
// a rubber stamp word at (cx, cy), k 0..1 slams it in (scale 1.6 -> 1)
export function drawStamp(x, cx, cy, s, word, k = 1, col = '#ff2a2a', rot = -0.12) { if (k <= 0) return; x.save(); x.translate(cx, cy); x.rotate(rot); const z = 1 + 0.6 * (1 - Math.min(1, k)); x.scale(z, z); x.globalAlpha = Math.min(1, k * 1.5);
  font(x, s, col); x.textAlign = 'center'; x.textBaseline = 'middle'; const tw = x.measureText(word).width; x.lineWidth = s * 0.12; x.strokeStyle = col; x.beginPath(); x.roundRect(-tw / 2 - s * 0.3, -s * 0.72, tw + s * 0.6, s * 1.44, s * 0.15); x.stroke(); x.fillText(word, 0, s * 0.04); x.restore(); }
// a chunky laptop: user side toward +z, screen facing +z, lid tilted back o.tilt (0.26 rad); g.userData.draw(fn, key) repaints the screen
export function laptop(T, o = {}) { const g = new T.Group(); g.name = 'laptop'; const W = o.w ?? 0.36, D = W * 0.68, Hs = W * 0.62, PX = o.px ?? 640, PY = Math.round(PX * 0.62);
  const body = C(T, o.color || '#c9ced6', { metalness: 0.45, roughness: 0.35 });
  const base = new T.Mesh(new T.BoxGeometry(W, 0.018, D), body); base.position.y = 0.009; g.add(base);
  const kb = new T.Mesh(new T.BoxGeometry(W * 0.86, 0.004, D * 0.46), C(T, '#2a2c34')); kb.position.set(0, 0.019, -D * 0.12); g.add(kb);
  const pad = new T.Mesh(new T.BoxGeometry(W * 0.3, 0.003, D * 0.22), C(T, '#aeb4bd')); pad.position.set(0, 0.019, D * 0.3); g.add(pad);
  const lid = new T.Group(); lid.position.set(0, 0.018, -D / 2); lid.rotation.x = -(o.tilt ?? 0.26); g.add(lid);
  const back = new T.Mesh(new T.BoxGeometry(W, Hs, 0.012), body); back.position.set(0, Hs / 2, -0.006); lid.add(back);
  const s = screenTex(T, PX, PY), scr = new T.Mesh(new T.PlaneGeometry(W * 0.92, Hs * 0.88), new T.MeshBasicMaterial({ map: s.t, toneMapped: false })); scr.position.set(0, Hs / 2, 0.0005); scr.userData.noInk = true; lid.add(scr);
  let last = null; g.userData = { s, scr, lid, draw(fn, key) { if (key !== undefined && key === last) return; last = key; fn(s.x, PX, PY); s.t.needsUpdate = true; } };
  return fin(g); }
