// Set for dark story 015 "fake invoice" (007/009/011/013/014 sticky family): the accounts-payable floor of a giant,
// playful Silicon Valley tech company, California, 2013-2015, bright sunny daytime. Generic: no real logos, names or
// brand colour combos. Open-plan floor x -6..6, z -5..5, ceiling 3.4 m: an exposed dark ceiling deck with big round
// ducts painted teal and coral, a yellow cable tray and coloured dome pendants; polished light concrete floor.
// Floor-to-ceiling glass on the z = -5 wall onto a sunny campus (3D lawn, palms, patio umbrellas, bikes and two low
// glass pavilions for parallax, then a painted backdrop of lawns, glass buildings, bikes and golden hills).
// Desk row 1 (z = -1.0): white sit-stand desks at x = -2.2, 0 (HERO), 2.2 (clerk B), 4.4; row 2 (z = -3.3, by the
// windows) at x = -3.3, -1.1, 1.1, 3.3. Clerks sit on the +z side of a desk facing -z (ry = PI). A hanging
// "ACCOUNTS PAYABLE" sign over row 1. Front half (z > 1.6): a lounge rug with beanbags (-x), a ball pit with a slide in
// the (-6, +5) corner, a ping-pong table, colourful hexagon acoustic panels and a big clock on the z = +5 wall, a
// micro-kitchen along the x = +6 wall (glass drinks fridge, fruit bowl, coffee machine, candy jars). The x = -6 wall is a
// violet feature wall with a playful mural, a moss panel and the wall TV over a toy-strewn console.
// Builder adds one child Group to `set`; userData: screen, screenB, tv, windowBg, anchors, cams.
//   screen / screenB / tv = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true (unlit).
//   screen: HERO desk (0, 0, -1.0) main monitor, 0.62 x 0.38 m facing +z (toward the seated clerk), canvas 1280 x 784.
//   screenB: clerk B desk (2.2, 0, -1.0) main monitor, same size and canvas.
//   tv: 1.6 x 0.9 m on the x = -6 wall at (-5.93, 1.75, 0.6) facing +x, canvas 1600 x 900.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014) ----------------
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
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
// playful generic palette (deliberately not any real company's colour set)
const PAL = { teal: '#16c2b0', coral: '#ff6a55', sun: '#ffc63a', violet: '#7d5cf0', pink: '#ff5fa8', lime: '#8fd84a', sky: '#3ab0ff', orange: '#ff9a2a' };
const PALL = Object.values(PAL);

// ---------------- painted textures ----------------
function plasterTex({ base = '#f4f4f0', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,60,100)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// polished concrete: warm light grey, soft mottling, aggregate flecks, saw-cut joints on a 2 m grid (one 2 m repeat)
function concreteTex({ seed = 21 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = '#bfb6a8'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 90, ['rgb(150,140,128)', 'rgb(225,220,210)', 'rgb(190,170,150)'], 0.05, 0.1, 30, 140);
    for (let i = 0; i < 5000; i++) { const a = r(); x.fillStyle = a < 0.4 ? 'rgba(120,115,108,.35)' : a < 0.8 ? 'rgba(255,255,255,.4)' : 'rgba(150,130,110,.4)'; x.fillRect(r() * W, r() * H, 1.5 + r() * 2.5, 1.5 + r() * 2); }
    x.fillStyle = 'rgba(80,76,70,.55)'; hx.fillStyle = '#202020'; x.fillRect(0, 0, W, 3); x.fillRect(0, 0, 3, H); hx.fillRect(0, 0, W, 3); hx.fillRect(0, 0, 3, H); }, { strength: 0.8 });
}
// exposed ceiling: corrugated steel deck painted deep slate, with beam lines
function deckTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { x.fillStyle = '#3a4058'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#323850' : '#434a64'; x.fillRect(0, i * H / 16, W, H / 32); hx.fillStyle = i % 2 ? '#000' : '#fff'; hx.fillRect(0, i * H / 16, W, H / 32); }
  x.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 400; i++) x.fillRect((i * 97) % W, (i * 53) % H, 3, 2); }, { strength: 1.4 }); }
function rugTex() { return canvasTex(1024, 1024, (x, W, H) => { const r = rng(33); x.fillStyle = '#ffe9b8'; x.fillRect(0, 0, W, H);
  const C = [PAL.coral, PAL.teal, PAL.violet, PAL.sun, PAL.pink, PAL.sky];
  for (let i = 0; i < 26; i++) { x.fillStyle = C[i % C.length]; const cx = r() * W, cy = r() * H, s = 50 + r() * 90; const k = i % 3; x.beginPath(); if (k === 0) x.arc(cx, cy, s * 0.6, 0, 7); else if (k === 1) { x.moveTo(cx, cy - s * 0.7); x.lineTo(cx + s * 0.7, cy + s * 0.5); x.lineTo(cx - s * 0.7, cy + s * 0.5); } else { x.save(); x.translate(cx, cy); x.rotate(r() * 3); x.rect(-s * 0.6, -s * 0.2, s * 1.2, s * 0.4); x.restore(); } x.fill(); }
  x.strokeStyle = '#3a2a5a'; x.lineWidth = 14; for (let i = 0; i < 6; i++) { x.beginPath(); const y0 = r() * H; x.moveTo(0, y0); for (let k = 0; k <= 10; k++) x.lineTo(k * W / 10, y0 + Math.sin(k * 1.6 + i) * 40); x.stroke(); }
  for (let i = 0; i < 6000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'; x.fillRect(r() * W, r() * H, 2, 2); }
  x.strokeStyle = PAL.violet; x.lineWidth = 36; x.strokeRect(18, 18, W - 36, H - 36); }); }

// ---------------- painted backdrops and screens ----------------
// a sunny California tech campus from the ground floor: deep blue sky with fluffy clouds, golden-and-green rolling
// hills, low glass office pavilions with coloured fins, lawns with paths, colourful campus bikes, sun umbrellas, tiny
// people, palms and oaks. Backdrop plane 70 x 28 m centred y = 4 at z = -38: eye (y 1.5) at v = 0.59, the lawn line
// (y -0.15) at v = 0.648 (content below that is hidden by the 3D lawn).
export function drawCampus(x, W, H, seed = 15) { const r = rng(seed), hz = H * 0.56, gy = H * 0.648;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#1a6ae0'); g.addColorStop(0.5, '#3f9cf0'); g.addColorStop(0.85, '#9fd6fb'); g.addColorStop(1, '#eaf4f4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,248,214,.45)'; x.beginPath(); x.arc(W * 0.78, H * 0.1, 160, 0, 7); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(W * 0.78, H * 0.1, 66, 0, 7); x.fill();
  for (let i = 0; i < 9; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.24), s = 34 + r() * 46; x.fillStyle = 'rgba(170,200,240,.5)'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.6 + 6, cy - (k % 2) * s * 0.3 + 10, s * 0.7, s * 0.4, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; for (let k = 0; k < 5; k++) { x.beginPath(); x.ellipse(cx + (k - 2) * s * 0.6, cy - (k % 2) * s * 0.3, s * 0.7, s * 0.4, 0, 0, 7); x.fill(); } }
  const ridge = (y0, amp, f, ph) => (u) => y0 - amp * (0.55 + 0.45 * Math.sin(u * f + ph)) - amp * 0.3 * Math.sin(u * f * 2.7 + ph * 2);
  const layer = (fn, col, base = gy) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, base); for (let i = 0; i <= 90; i++) x.lineTo(i * W / 90, fn(i / 90)); x.lineTo(W, base); x.fill(); };
  const far = ridge(hz - 10, 150, 4.6, 0.4), mid = ridge(hz + 20, 110, 6.8, 2.6);
  layer(far, '#9aa6dc'); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, hz - 40, W, 70);
  layer(mid, '#e0b85a'); // golden summer hills with dark oak clumps
  for (let i = 0; i < 120; i++) { const u = r(), yy = mid(u) + 8 + r() * 50; x.fillStyle = r() < 0.5 ? '#4a7a3a' : '#3a6a34'; x.beginPath(); x.ellipse(u * W, yy, 10 + r() * 16, 7 + r() * 7, 0, 0, 7); x.fill(); }
  x.fillStyle = '#7ac85a'; x.fillRect(0, hz + 40, W, H - hz - 40); // lawns
  // low glass pavilions with coloured vertical fins and white roofs
  const BC = [PAL.teal, PAL.coral, PAL.sun, PAL.violet, PAL.sky, PAL.lime, PAL.pink, PAL.orange];
  for (let i = 0; i < 12; i++) { const bx = (i + r() * 0.4) * W / 12 - 20, bw = 150 + r() * 150, bh = 70 + r() * 70, by = hz + 54 + (i % 3) * 8;
    x.fillStyle = '#7fb4dc'; x.fillRect(bx, by - bh, bw, bh); const gg = x.createLinearGradient(0, by - bh, 0, by); gg.addColorStop(0, 'rgba(255,255,255,.55)'); gg.addColorStop(1, 'rgba(40,90,150,.2)'); x.fillStyle = gg; x.fillRect(bx, by - bh, bw, bh);
    x.fillStyle = 'rgba(30,60,110,.35)'; for (let k = 1; k < 3; k++) x.fillRect(bx, by - bh + k * bh / 3, bw, 3);
    x.fillStyle = BC[i % BC.length]; for (let k = 0; k < bw / 22; k++) x.fillRect(bx + 6 + k * 22, by - bh, 6, bh);
    x.fillStyle = '#f6f6f2'; x.fillRect(bx - 8, by - bh - 12, bw + 16, 14); x.fillStyle = '#5ab04a'; x.fillRect(bx - 20, by - 4, bw + 40, 8); }
  // paths, oaks and palms on the lawn
  x.fillStyle = '#efe6d2'; x.beginPath(); x.moveTo(0, gy - 10); x.bezierCurveTo(W * 0.3, gy - 40, W * 0.6, gy - 6, W, gy - 34); x.lineTo(W, gy - 18); x.bezierCurveTo(W * 0.6, gy + 10, W * 0.3, gy - 24, 0, gy + 6); x.fill();
  for (let i = 0; i < 26; i++) { const px = r() * W, py = hz + 70 + r() * 20, s = 0.8 + r() * 0.6; x.fillStyle = '#6a4a30'; x.fillRect(px - 3 * s, py - 30 * s, 6 * s, 30 * s); x.fillStyle = r() < 0.5 ? '#3a8a3a' : '#2e7a34'; x.beginPath(); x.ellipse(px, py - 40 * s, 30 * s, 20 * s, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(px - 8 * s, py - 46 * s, 14 * s, 9 * s, 0, 0, 7); x.fill(); }
  for (let i = 0; i < 22; i++) { const px = (i + r() * 0.7) * W / 22, base = gy - 16 - r() * 30, s = 0.7 + r() * 0.5, ph = (130 + r() * 90) * s, lean = (r() - 0.5) * 16 * s;
    x.strokeStyle = '#7a6050'; x.lineWidth = 4 * s; x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px + lean * 0.3, base - ph * 0.5, px + lean, base - ph); x.stroke();
    x.strokeStyle = ['#2a8a3a', '#3a9a3a', '#1e7a32'][i % 3]; x.lineWidth = 5 * s; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, L = 30 * s; x.beginPath(); x.moveTo(px + lean, base - ph); x.quadraticCurveTo(px + lean + Math.cos(a) * L, base - ph - Math.abs(Math.sin(a)) * L * 0.4, px + lean + Math.cos(a) * L * 1.4, base - ph + L * 0.5); x.stroke(); } }
  // colourful campus bikes, sun umbrellas and tiny people along the path
  const bike = (bx, by, s, c) => { x.strokeStyle = '#1a1a22'; x.lineWidth = 3 * s; for (const o of [-14, 14]) { x.beginPath(); x.arc(bx + o * s, by - 10 * s, 10 * s, 0, 7); x.stroke(); }
    x.strokeStyle = c; x.lineWidth = 4 * s; x.beginPath(); x.moveTo(bx - 14 * s, by - 10 * s); x.lineTo(bx - 2 * s, by - 24 * s); x.lineTo(bx + 10 * s, by - 24 * s); x.lineTo(bx + 14 * s, by - 10 * s); x.moveTo(bx - 2 * s, by - 24 * s); x.lineTo(bx + 2 * s, by - 10 * s); x.lineTo(bx - 14 * s, by - 10 * s); x.stroke(); x.fillStyle = c; x.fillRect(bx + 8 * s, by - 32 * s, 10 * s, 4 * s); };
  for (let i = 0; i < 30; i++) bike(r() * W, gy - 14 - r() * 26, 0.9 + r() * 0.4, BC[Math.floor(r() * BC.length)]);
  for (let i = 0; i < 10; i++) { const ux = r() * W, uy = gy - 24 - r() * 20, c = BC[i % BC.length]; x.fillStyle = '#e8e8e8'; x.fillRect(ux - 2, uy - 46, 4, 46); x.fillStyle = c; x.beginPath(); x.moveTo(ux - 40, uy - 40); x.quadraticCurveTo(ux, uy - 72, ux + 40, uy - 40); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(ux - 22, uy - 18, 44, 6); }
  for (let i = 0; i < 46; i++) { const px = r() * W, py = gy - 12 - r() * 34, c = BC[Math.floor(r() * BC.length)]; x.fillStyle = c; rr(x, px - 7, py - 28, 14, 22, 5); x.fill(); x.fillStyle = '#f6f0e6'; x.beginPath(); x.arc(px, py - 35, 7, 0, 7); x.fill(); x.fillStyle = '#3a3040'; x.fillRect(px - 5, py - 6, 4, 8); x.fillRect(px + 1, py - 6, 4, 8); }
  x.fillStyle = '#6cc04e'; x.fillRect(0, gy + 6, W, H - gy);
}
// default hero monitor: a generic accounts-payable app (inbox of invoices, the selected one open, a big PAY button)
export function drawAP(x, W, H) { x.fillStyle = '#f2f5fa'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2f4a'; x.fillRect(0, 0, W, 64);
  x.fillStyle = PAL.sun; x.beginPath(); x.arc(40, 32, 16, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 30px Poppins'; x.fillText('Payables', 70, 43);
  x.fillStyle = '#ffffff'; x.fillRect(0, 64, W * 0.34, H - 64); x.fillStyle = '#2a2f4a'; x.font = '800 26px Poppins'; x.fillText('INVOICES', 24, 110);
  const rows = ['QUANTA COMPUTER', 'Office Snacks Co', 'Cloud Cables Ltd', 'Bean Bag World', 'Desk Plants Inc', 'Fiber Networks'];
  rows.forEach((t, i) => { const y = 132 + i * 96; if (i === 0) { x.fillStyle = '#ffe9a8'; x.fillRect(0, y, W * 0.34, 90); x.fillStyle = PAL.coral; x.fillRect(0, y, 8, 90); }
    x.fillStyle = '#1a1e30'; fitText(x, t, W * 0.3 - 30, 24, 700); x.fillText(t, 24, y + 38); x.fillStyle = '#7a8296'; x.fillRect(24, y + 56, 120 + (i * 53) % 90, 10); });
  x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(0,0,40,.18)'; x.shadowBlur = 22; x.fillRect(W * 0.37, 90, W * 0.6, H - 120); x.shadowColor = 'transparent';
  x.fillStyle = '#1a1e30'; x.font = '800 46px Poppins'; x.fillText('INVOICE', W * 0.4, 160); x.fillStyle = '#7a8296'; x.font = '700 24px Poppins'; x.fillText('from: QUANTA COMPUTER', W * 0.4, 204);
  for (let i = 0; i < 5; i++) { x.fillStyle = '#d8dde8'; x.fillRect(W * 0.4, 240 + i * 50, W * 0.54, 2); x.fillStyle = '#5a6278'; x.fillRect(W * 0.4, 254 + i * 50, 200 + (i * 61) % 120, 12); x.fillRect(W * 0.86, 254 + i * 50, 70, 12); }
  x.fillStyle = '#1a1e30'; x.font = '800 40px Poppins'; x.fillText('TOTAL  $2,400,000', W * 0.4, 540);
  x.fillStyle = '#22b45a'; rr(x, W * 0.62, 590, W * 0.3, 110, 26); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 60px Poppins'; x.textAlign = 'center'; x.fillText('PAY', W * 0.77, 667); x.textAlign = 'left'; }
// default wall TV: a playful company dashboard (spend this quarter, bars, donut, tiles)
export function drawDash(x, W, H) { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a1e6a'); g.addColorStop(1, '#4a2ab0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = PAL.sun; x.fillRect(0, 0, W, 96); x.fillStyle = '#2a1e6a'; x.font = '800 56px Poppins'; x.fillText('PAYMENTS TODAY', 44, 68);
  x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, 40, 130, W * 0.56, H - 180, 24); x.fill(); const B = [0.4, 0.6, 0.5, 0.8, 0.7, 0.95, 0.85];
  B.forEach((v, i) => { x.fillStyle = [PAL.teal, PAL.coral, PAL.sun, PAL.pink, PAL.sky, PAL.lime, PAL.orange][i]; const bh = v * (H - 300); rr(x, 90 + i * 118, H - 90 - bh, 80, bh, 14); x.fill(); });
  x.lineWidth = 60; const cx = W * 0.8, cy = H * 0.42; [[0, 2.2, PAL.teal], [2.2, 4.0, PAL.coral], [4.0, 6.283, PAL.sun]].forEach(([a, b, c]) => { x.strokeStyle = c; x.beginPath(); x.arc(cx, cy, 140, a, b); x.stroke(); });
  x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText('98%', cx, cy + 18); x.font = '700 28px Poppins'; x.fillText('PAID ON TIME', cx, cy + 230); x.textAlign = 'left'; }
function uiTex(kind, seed = 1) { return canvasTex(512, 300, (x, W, H) => { const r = rng(seed);
  if (kind === 'sheet') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = PAL.teal; x.fillRect(0, 0, W, 26); for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { x.strokeStyle = '#c8d0d8'; x.strokeRect(i * 86, 30 + j * 19, 86, 19); if (r() < 0.7) { x.fillStyle = i === 0 ? '#1a1a28' : '#5a6478'; x.fillRect(i * 86 + 6, 37 + j * 19, 30 + r() * 44, 5); } } x.fillStyle = 'rgba(255,200,60,.5)'; x.fillRect(0, 30 + 6 * 19, W, 19); }
  else if (kind === 'chart') { x.fillStyle = '#f6f8fc'; x.fillRect(0, 0, W, H); x.fillStyle = PAL.violet; x.fillRect(0, 0, W, 30); for (let i = 0; i < 8; i++) { x.fillStyle = PALL[i % PALL.length]; const h = 40 + r() * 190; x.fillRect(30 + i * 58, H - 20 - h, 40, h); } }
  else if (kind === 'chat') { x.fillStyle = '#f2f4f8'; x.fillRect(0, 0, W, H); x.fillStyle = PAL.coral; x.fillRect(0, 0, W, 34); for (let i = 0; i < 6; i++) { const me = i % 2; x.fillStyle = me ? PAL.sky : '#dde2ea'; rr(x, me ? W * 0.4 : 14, 46 + i * 42, W * 0.55, 32, 14); x.fill(); } }
  else if (kind === 'mail') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2f4a'; x.fillRect(0, 0, W, 30); x.fillStyle = '#eef1f6'; x.fillRect(0, 30, 120, H); for (let i = 0; i < 9; i++) { x.fillStyle = i === 1 ? '#fff0b0' : '#ffffff'; x.fillRect(124, 34 + i * 29, W - 128, 27); x.fillStyle = '#1a1a28'; x.fillRect(134, 42 + i * 29, 80 + r() * 60, 6); x.fillStyle = '#8a92a6'; x.fillRect(240, 42 + i * 29, 120 + r() * 120, 6); } }
  else { x.fillStyle = '#1a2038'; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { x.fillStyle = PALL[i % PALL.length]; x.fillRect(14, 16 + i * 23, 60 + r() * 360, 9); } } }); }
function signTex(text, bg, fg, w = 2048, h = 320, sub = '') { return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; rr(x, 0, 0, W, H, 40); x.fill();
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, text, W * 0.88, H * (sub ? 0.46 : 0.6)); x.fillText(text, W / 2, H * (sub ? 0.38 : 0.53)); if (sub) { fitText(x, sub, W * 0.8, H * 0.2, 700); x.fillText(sub, W / 2, H * 0.78); } }); }

// ---------------- reusable props ----------------
function taskChair(p, x, z, ry, col = '#2a4ab0', backH = 0.5) { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.62 }), blk = std('#22242c', { roughness: 0.4, metalness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });   // faces +z at ry 0; seat top 0.48
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, leg = box(0.3, 0.04, 0.05, blk, Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15, g, 0.012); leg.rotation.y = -a; sph(0.03, blk, Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, g, 10, 8); }
  cyl(0.035, 0.035, 0.12, blk, 0, 0.14, 0, g, 12); cyl(0.025, 0.025, 0.22, chrome, 0, 0.3, 0, g, 12); box(0.24, 0.04, 0.24, blk, 0, 0.405, 0, g, 0.01);
  box(0.5, 0.075, 0.48, m, 0, 0.443, 0.02, g, 0.035); box(0.06, 0.1 + backH * 0.48, 0.04, blk, 0, 0.48 + (0.1 + backH * 0.48) / 2, -0.24, g, 0.01);
  const bk = box(0.46, backH, 0.07, m, 0, 0.6 + backH * 0.55, -0.27, g, 0.04); bk.rotation.x = -0.1; box(0.38, Math.min(0.12, backH * 0.3), 0.02, std(shade(col, 0.75), { roughness: 0.7 }), 0, 0.6 + backH * 0.4, -0.23, g, 0.008);
  for (const s of [-1, 1]) { box(0.04, 0.16, 0.04, blk, s * 0.24, 0.56, 0.0, g, 0.01); box(0.06, 0.03, 0.24, blk, s * 0.24, 0.65, 0.02, g, 0.012); }
  return g; }
function mug(p, x, y, z, col = '#ffffff', ry = 0) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3 }); cyl(0.042, 0.038, 0.1, m, 0, 0.05, 0, g, 18); cyl(0.036, 0.036, 0.005, std('#4a2a14', { roughness: 0.2 }), 0, 0.092, 0, g, 16).userData.noInk = true;
  add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), m), 0.045, 0.05, 0, g); return g; }
function bottle(p, x, y, z, col = PAL.teal) { const g = grp(p, x, y, z); cyl(0.036, 0.036, 0.2, std(col, { roughness: 0.3, metalness: 0.4 }), 0, 0.1, 0, g, 16); cyl(0.026, 0.026, 0.04, std('#22242c', { roughness: 0.4 }), 0, 0.22, 0, g, 12); return g; }
function papers(p, x, y, z, ry, n = 4, seed = 1, title = 'INVOICE') { const g = grp(p, x, y, z, ry), r = rng(seed), pm = std('#fbfbf6', { roughness: 0.85 });
  for (let i = 0; i < n; i++) { const s = box(0.21, 0.003, 0.297, pm, (r() - 0.5) * 0.03, 0.002 + i * 0.004, (r() - 0.5) * 0.03, g, 0); s.rotation.y = (r() - 0.5) * 0.25; s.userData.noInk = true; }
  const top = plane(0.2, 0.28, std('#ffffff', { map: canvasTex(200, 280, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e3a8a'; fitText(x, title, w - 30, 30); x.fillText(title, 15, 44); x.fillStyle = '#3a3a48'; for (let i = 0; i < 9; i++) x.fillRect(15, 70 + i * 18, (w - 30) * (0.5 + ((i * 37) % 50) / 100), 6); x.fillStyle = '#22b45a'; x.fillRect(w - 80, h - 40, 60, 20); }), roughness: 0.85 }), 0, 0.004 + n * 0.004, 0, g); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; return g; }
function monitor(p, x, y, z, ry, w, h, tex, col = '#1e2028') { const g = grp(p, x, y, z, ry), blk = std(col, { roughness: 0.38 }), gr = std('#c8ccd4', { roughness: 0.35, metalness: 0.6 });
  box(0.24, 0.015, 0.17, gr, 0, 0.0075, 0, g, 0.006); box(0.05, 0.26, 0.03, gr, 0, 0.15, -0.04, g, 0.01); box(w + 0.04, h + 0.05, 0.03, blk, 0, 0.12 + h / 2 + 0.03, -0.02, g, 0.01);
  box(w * 0.5, h * 0.5, 0.03, blk, 0, 0.12 + h / 2 + 0.03, -0.045, g, 0.01);
  if (tex && tex.isTexture) noInk(plane(w, h, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.12 + h / 2 + 0.035, -0.0045, g)); else if (tex) { tex.mesh.position.set(0, 0.12 + h / 2 + 0.035, -0.0045); g.add(tex.mesh); }
  return g; }
function keyboard(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); box(0.44, 0.02, 0.14, std('#f2f3f6', { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = '#f2f3f6'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = '#c4c8d4'; rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0205, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true;
  box(0.06, 0.025, 0.1, std('#f2f3f6', { roughness: 0.4 }), 0.32, 0.012, 0.01, g, 0.012); return g; }
function succulent(p, x, y, z, pot = PAL.coral, seed = 1) { const g = grp(p, x, y, z), r = rng(seed); cyl(0.06, 0.045, 0.09, std(pot, { roughness: 0.5 }), 0, 0.045, 0, g, 16); cyl(0.055, 0.055, 0.01, std('#4a3424', { roughness: 1 }), 0, 0.088, 0, g, 12);
  const lm = std('#4ab86a', { roughness: 0.5 }); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r(), l = sph(0.022, lm, Math.cos(a) * 0.028, 0.105 + (i % 3) * 0.012, Math.sin(a) * 0.028, g, 8, 6); l.scale.set(0.6, 1.5, 0.6); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  sph(0.02, std('#6ad08a', { roughness: 0.5 }), 0, 0.14, 0, g, 8, 6); return g; }
// desk toys: a rubber duck, a little robot, a rocket, a rainbow stacking toy
function duck(p, x, y, z, ry = 0, s = 1) { const g = grp(p, x, y, z, ry); g.scale.setScalar(s); const yl = std('#ffd21a', { roughness: 0.35 }); sph(0.05, yl, 0, 0.04, 0, g, 14, 10).scale.set(1.2, 0.85, 1); sph(0.032, yl, 0, 0.095, 0.03, g, 12, 8);
  const bk = sph(0.016, std('#ff7a1a', { roughness: 0.35 }), 0, 0.09, 0.062, g, 8, 6); bk.scale.set(1.2, 0.5, 1); for (const s2 of [-1, 1]) sph(0.006, std('#1a1316'), s2 * 0.014, 0.104, 0.056, g, 6, 4); return g; }
function robot(p, x, y, z, ry = 0, col = PAL.sky) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.4 }), w = std('#f4f4f0', { roughness: 0.4 }); box(0.06, 0.07, 0.045, m, 0, 0.06, 0, g, 0.01); box(0.07, 0.05, 0.05, w, 0, 0.125, 0, g, 0.012);
  for (const s of [-1, 1]) { sph(0.008, std('#1a1316'), s * 0.016, 0.13, 0.026, g, 6, 4); box(0.015, 0.025, 0.015, m, s * 0.017, 0.012, 0, g, 0.004); box(0.012, 0.045, 0.012, m, s * 0.04, 0.06, 0, g, 0.004); }
  cyl(0.003, 0.003, 0.03, w, 0, 0.165, 0, g, 6); sph(0.009, std(PAL.coral), 0, 0.182, 0, g, 6, 4); return g; }
function rocket(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); cyl(0.025, 0.03, 0.12, std('#f4f4f0', { roughness: 0.35 }), 0, 0.08, 0, g, 14); cyl(0.0, 0.025, 0.05, std(PAL.coral, { roughness: 0.35 }), 0, 0.165, 0, g, 14);
  sph(0.012, std(PAL.sky, { roughness: 0.2 }), 0, 0.1, 0.025, g, 8, 6); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, f = box(0.006, 0.05, 0.03, std(PAL.coral), Math.cos(a) * 0.03, 0.035, Math.sin(a) * 0.03, g, 0.002); f.rotation.y = -a + Math.PI / 2; } return g; }
function stacker(p, x, y, z) { const g = grp(p, x, y, z); [PAL.violet, PAL.sky, PAL.lime, PAL.sun, PAL.orange, PAL.coral].forEach((c, i) => { const t = add(new THREE.Mesh(new THREE.TorusGeometry(0.04 - i * 0.005, 0.014, 8, 18), std(c, { roughness: 0.35 })), 0, 0.016 + i * 0.024, 0, g); t.rotation.x = Math.PI / 2; });
  cyl(0.008, 0.008, 0.17, std('#f2d27a'), 0, 0.085, 0, g, 8); sph(0.02, std(PAL.pink), 0, 0.17, 0, g, 10, 8); return g; }
function headphones(p, x, y, z, ry = 0, col = PAL.pink) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.4 }); const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 20, Math.PI), m), 0, 0.03, 0, g); b.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const c = cyl(0.035, 0.035, 0.03, std('#22242c', { roughness: 0.4 }), s * 0.075, 0.018, 0, g, 16); } return g; }
function leafyPlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, leafCol = '#3aa84a') { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.22, 0.16, 0.42, std(pot, { roughness: 0.55 }), 0, 0.21, 0, g, 20); cyl(0.225, 0.225, 0.05, std(shade(pot, 0.82), { roughness: 0.55 }), 0, 0.42, 0, g, 20); cyl(0.2, 0.2, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.41, 0, g, 16);
  const trunk = std('#7a5a3a', { roughness: 0.9 }); cyl(0.025, 0.035, 1.0, trunk, 0, 0.9, 0, g, 8);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.11, 0.06, 0.08, 0.2); sh.quadraticCurveTo(0.0, 0.3, -0.08, 0.2); sh.quadraticCurveTo(-0.11, 0.06, 0, 0);
  const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }); const lm = [std(leafCol, { roughness: 0.45, side: THREE.DoubleSide }), std(shade(leafCol, 0.75), { roughness: 0.45, side: THREE.DoubleSide })];
  for (let i = 0; i < 64; i++) { const a = r() * Math.PI * 2, hy = 0.95 + r() * 0.75, rad = 0.06 + r() * 0.3 * (1 - Math.abs(hy - 1.3) * 0.8); const l = add(new THREE.Mesh(lg, lm[i % 2]), Math.cos(a) * rad, hy, Math.sin(a) * rad, g); l.rotation.set(-0.6 - r() * 0.6, -a + Math.PI / 2, (r() - 0.5) * 0.5, 'YXZ'); }
  return g; }
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3, y = 0) { const g = grp(p, x, y, z); g.scale.setScalar(s); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
// a tall California palm: curved ringed trunk, a crown of drooping fronds (alpha-cut leaflets) and a few dead fronds
function palm(p, x, y0, z, ht = 8, seed = 1) { const g = grp(p, x, y0, z), r = rng(seed), lean = (r() - 0.5) * 1.2, leanZ = (r() - 0.5) * 0.8;
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3(lean * t * t, ht * t, leanZ * t * t)); }
  const ringT = canvasTex(512, 64, (c, W, H) => { c.fillStyle = '#9a8068'; c.fillRect(0, 0, W, H); for (let i = 0; i < 64; i++) { c.fillStyle = i % 2 ? '#7a6250' : '#b09a82'; c.fillRect(i * 8, 0, 3, H); } }); ringT.wrapS = ringT.wrapT = THREE.RepeatWrapping;
  add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.17, 10), std('#ffffff', { map: ringT, roughness: 0.9 })), 0, 0, 0, g);
  const top = pts[8], C = grp(g, top.x, top.y, top.z); sph(0.2, std('#7a6a3a', { roughness: 0.9 }), 0, -0.2, 0, C, 10, 8).scale.set(1, 1.3, 1);
  const frondT = (col) => canvasTex(512, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = shade(col, 0.7); c.lineWidth = 5; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
    for (let i = 0; i < 46; i++) { const u = i / 46, L = (H / 2 - 4) * Math.sin(Math.min(1, (u + 0.08)) * Math.PI) ** 0.6; c.strokeStyle = i % 3 ? col : shade(col, 1.15); c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(u * W, H / 2); c.lineTo(u * W + 22, H / 2 + s * L); c.stroke(); } } });
  const mats = ['#2f9a3e', '#3cae48', '#26843a'].map(c => new THREE.MeshStandardMaterial({ map: frondT(c), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 })), dead = new THREE.MeshStandardMaterial({ map: frondT('#b08a4a'), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  const n = 15; for (let i = 0; i < n + 4; i++) { const isDead = i >= n, L = isDead ? 1.8 : 2.4 + r() * 0.7, geo = new THREE.PlaneGeometry(L, 0.75, 14, 1); geo.translate(L / 2, 0, 0); geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position; for (let k = 0; k < pa.count; k++) { const u = pa.getX(k) / L; pa.setY(k, pa.getY(k) + (isDead ? -1.4 * u : 0.5 * u - 1.3 * u * u)); pa.setZ(k, pa.getZ(k) * (1 - 0.3 * u) + Math.abs(pa.getZ(k)) * 0.5 * (isDead ? 0 : 1)); } geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, isDead ? dead : mats[i % 3]); f.userData.noInk = true; f.castShadow = false; const a = i / n * Math.PI * 2 + r() * 0.3; f.rotation.set(0, a, isDead ? -0.9 : (r() - 0.3) * 0.5); f.position.y = isDead ? -0.3 : 0; C.add(f); }
  return g; }
// a squashy beanbag: a sphere slumped onto the floor with a seat dent and a seam ring
function beanbag(p, x, z, col, ry = 0, s = 1) { const geo = new THREE.SphereGeometry(0.5, 28, 18), pa = geo.attributes.position;
  for (let i = 0; i < pa.count; i++) { let X = pa.getX(i), Y = pa.getY(i), Z = pa.getZ(i); Y = Y < 0 ? Y * 0.35 : Y * 0.95; const sp = 1 + Math.max(0, -Y) * 0.6; X *= sp; Z *= sp;
    const d = Math.hypot(X, Z + 0.08); if (Y > 0) Y -= 0.22 * Math.exp(-(d * d) / 0.05) - 0.06 * Math.max(0, -(Z + 0.1)); pa.setXYZ(i, X * 1.05, Y + 0.18, Z); }
  geo.computeVertexNormals(); const g = grp(p, x, 0, z, ry); g.scale.setScalar(s); add(new THREE.Mesh(geo, std(col, { roughness: 0.85 })), 0, 0, 0, g);
  const seam = add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 40), std(shade(col, 0.7), { roughness: 0.9 })), 0, 0.2, 0, g); seam.rotation.x = Math.PI / 2; seam.scale.set(1.05, 1, 1); seam.userData.noInk = true; return g; }
function bike3D(p, x, z, ry, col) { const g = grp(p, x, 0, z, ry), tyre = std('#1a1a22', { roughness: 0.7 }), fr = std(col, { roughness: 0.35, metalness: 0.2 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.3 });
  for (const s of [-1, 1]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 8, 28), tyre), s * 0.52, 0.34, 0, g); for (let k = 0; k < 3; k++) { const sp = box(0.62, 0.008, 0.008, chrome, s * 0.52, 0.34, 0, g, 0); sp.rotation.z = k * Math.PI / 3; sp.userData.noInk = true; } }
  const bar = (ax, ay, bx, by, r = 0.022) => { const L = Math.hypot(bx - ax, by - ay), c = cyl(r, r, L, fr, (ax + bx) / 2, (ay + by) / 2, 0, g, 8); c.rotation.z = Math.atan2(bx - ax, -(by - ay)) + Math.PI; return c; };
  bar(-0.52, 0.34, -0.08, 0.72); bar(-0.52, 0.34, 0.0, 0.34); bar(0.0, 0.34, -0.08, 0.72); bar(-0.08, 0.72, 0.42, 0.74); bar(0.0, 0.34, 0.42, 0.74); bar(0.42, 0.74, 0.52, 0.34); bar(0.42, 0.74, 0.38, 0.95, 0.016);
  box(0.24, 0.04, 0.06, std('#22242c', { roughness: 0.5 }), -0.1, 0.8, 0, g, 0.015); box(0.04, 0.03, 0.5, chrome, 0.38, 0.96, 0, g, 0.01); box(0.24, 0.12, 0.2, std('#d8b47a', { roughness: 0.8 }), 0.6, 0.78, 0, g, 0.01);
  return g; }
function umbrella(p, x, z, col) { const g = grp(p, x, 0, z), w = std('#f4f4f0', { roughness: 0.5 }); cyl(0.4, 0.4, 0.04, w, 0, 0.74, 0, g, 24); cyl(0.04, 0.05, 0.72, w, 0, 0.36, 0, g, 10); cyl(0.22, 0.26, 0.04, w, 0, 0.02, 0, g, 16); cyl(0.02, 0.02, 2.2, w, 0, 1.3, 0, g, 8);
  const can = add(new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.42, 8, 1, true), std(col, { roughness: 0.7, side: THREE.DoubleSide })), 0, 2.25, 0, g); can.userData.noInk = true;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; const c = box(0.42, 0.04, 0.42, std(PALL[(i + 2) % PALL.length], { roughness: 0.5 }), Math.cos(a) * 0.75, 0.45, Math.sin(a) * 0.75, g, 0.03); box(0.04, 0.45, 0.04, w, Math.cos(a) * 0.75, 0.22, Math.sin(a) * 0.75, g, 0.01); }
  return g; }

// ===================================================================================================================
// THE TECH FLOOR. x -6..6, z -5..5, ceiling 3.4. Glass wall z = -5. Hero desk (0, 0, -1.0), clerk B desk (2.2, 0, -1.0).
// ===================================================================================================================
export function buildTech(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'tech'; const U = g.userData, Ht = 3.4;
  const T = { floor: concreteTex(), front: plasterTex({ base: '#ffe2b8', seed: 802 }), side: plasterTex({ base: '#7454e0', seed: 803 }), kit: plasterTex({ base: '#c8f0e4', seed: 804 }), deck: deckTex() };
  const oak = texM(K.planks(THREE, { base: '#e8b878', n: 6, seed: 810, nails: false, butt: false }), { roughness: 0.42 });
  const white = std('#f8f8f6', { roughness: 0.38 }), alu = std('#c8ced8', { metalness: 0.7, roughness: 0.3 }), dalu = std('#3a4050', { metalness: 0.5, roughness: 0.35 }), blk = std('#1c1e26', { roughness: 0.45 });
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false });
  const P = Math.PI;

  // ---- shell: floor, front wall (z = +5), side walls, exposed deck; the z = -5 side is all glass
  tbox(12.4, 0.2, 10.4, T.floor, 2, 0, -0.1, 0, g, { roughness: 0.62 });
  tbox(12.4, Ht + 0.2, 0.2, T.front, 2.4, 0, Ht / 2, 5.1, g);
  tbox(0.2, Ht + 0.2, 10.4, T.side, 2.4, -6.1, Ht / 2, 0, g); tbox(0.2, Ht + 0.2, 10.4, T.kit, 2.4, 6.1, Ht / 2, 0, g);
  tbox(12.4, 0.2, 10.4, T.deck, 1.6, 0, Ht + 0.1, 0, g, { roughness: 0.8 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  const sk = std('#2a2e3a', { roughness: 0.6 }); box(12, 0.1, 0.02, sk, 0, 0.05, 4.99, g, 0.004); box(0.02, 0.1, 10, sk, -5.99, 0.05, 0, g, 0.004); box(0.02, 0.1, 10, sk, 5.99, 0.05, 0, g, 0.004);
  // steel beams under the deck, painted slate like the deck
  for (const z of [-3.6, -0.8, 2.0, 4.6]) box(12, 0.3, 0.16, std('#4a5270', { roughness: 0.6 }), 0, Ht - 0.15, z, g, 0.01).userData.noInk = true;
  // ---- exposed ducts: a big teal trunk (z = -2.2) and a coral trunk (z = +2.9) with round diffusers; yellow cable tray
  { const duct = (z, r, col, y) => { const m = std(col, { roughness: 0.4, metalness: 0.25 }); const d = cyl(r, r, 12, m, 0, y, z, g, 28); d.rotation.z = P / 2;
      for (let i = 0; i < 9; i++) { const c = cyl(r + 0.02, r + 0.02, 0.05, std(shade(col, 0.85), { roughness: 0.4, metalness: 0.3 }), -5.6 + i * 1.4, y, z, g, 28); c.rotation.z = P / 2; }
      for (const x of [-4.2, -1.4, 1.4, 4.2]) { cyl(0.11, 0.11, 0.3, m, x, y - r - 0.1, z, g, 18); cyl(0.2, 0.14, 0.08, std('#f4f4f0', { roughness: 0.4 }), x, y - r - 0.28, z, g, 24); noInk(cyl(0.12, 0.12, 0.01, std('#3a3a44'), x, y - r - 0.325, z, g, 18)); } };
    duct(-2.2, 0.3, PAL.teal, 2.95); duct(3.7, 0.26, PAL.coral, 3.0);
    const ct = std(PAL.sun, { roughness: 0.4, metalness: 0.3 }); box(10, 0.03, 0.34, ct, 1.0, 3.05, 0.6, g, 0.006); for (const s of [-1, 1]) box(10, 0.08, 0.02, ct, 1.0, 3.08, 0.6 + s * 0.16, g, 0.004);
    for (let i = 0; i < 4; i++) { const cb = box(10, 0.035, 0.035, std(['#3a7ae8', '#2a2c34', '#ff5fa8', '#2a2c34'][i], { roughness: 0.5 }), 1.0, 3.085, 0.52 + i * 0.05, g, 0.01); cb.userData.noInk = true; }
    for (let i = 0; i < 5; i++) box(0.012, 0.32, 0.012, dalu, -3 + i * 2, 3.24, 0.6, g, 0).userData.noInk = true; }

  // ---- FLOOR-TO-CEILING GLASS (z = -5): slim dark mullions every 1.5 m, a low transom, a deep sill
  const WF = grp(g, 0, 0, -5); for (let i = 0; i <= 8; i++) box(0.08, Ht, 0.12, dalu, -6 + i * 1.5, Ht / 2, 0, WF, 0.01);
  box(12, 0.08, 0.14, dalu, 0, 0.06, 0, WF, 0.01); box(12, 0.1, 0.14, dalu, 0, Ht - 0.05, 0, WF, 0.01); box(12, 0.05, 0.1, dalu, 0, 2.55, 0, WF, 0.01);
  plane(12, Ht, glass, 0, Ht / 2, 0, WF, 0).castShadow = false;
  snakePlant(g, -5.5, -4.65, 0.8, PAL.sun, 821); snakePlant(g, 5.45, -4.6, 0.85, '#ffffff', 822); leafyPlant(g, -0.05, -4.55, 0.95, PAL.coral, 823, '#3aa84a'); snakePlant(g, 2.2, -4.65, 0.7, PAL.teal, 824);
  // outside: lawn, a path, patio, palms, umbrellas, bikes, two low glass pavilions; painted campus behind
  const OUT = grp(g); box(150, 0.2, 60, std('#6cc04e', { roughness: 1 }), 0, -0.25, -30, OUT, 0).userData.noInk = true;
  { const lawnT = canvasTex(1024, 1024, (x, W, H) => { const r = rng(91); x.fillStyle = '#6cc04e'; x.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { x.fillStyle = i % 2 ? 'rgba(120,210,80,.55)' : 'rgba(80,170,60,.55)'; x.fillRect(0, i * H / 30, W, H / 60); } for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(40,110,40,.35)' : 'rgba(170,230,120,.35)'; x.fillRect(r() * W, r() * H, 2, 4); } });
    lawnT.wrapS = lawnT.wrapT = THREE.RepeatWrapping; lawnT.repeat.set(12, 7); const lp = plane(60, 34, std('#ffffff', { map: lawnT, roughness: 1 }), 0, -0.149, -22, OUT); lp.rotation.x = -P / 2; lp.userData.noInk = true; }
  box(60, 0.06, 2.2, std('#efe6d2', { roughness: 0.9 }), 0, -0.13, -9.0, OUT, 0).userData.noInk = true; box(12.4, 0.12, 1.6, std('#d8d2c6', { roughness: 0.8 }), 0, -0.1, -5.9, OUT, 0).userData.noInk = true;
  for (const [x, z, h, s] of [[-4.6, -7.4, 6.5, 1], [3.8, -7.2, 7.2, 2], [-9.5, -12, 7.8, 3], [8.5, -13, 8.2, 4], [0.6, -16, 8.6, 5], [-3.4, -20, 9.0, 6], [5.6, -21, 8.8, 7]]) palm(OUT, x, -0.15, z, h, s);
  umbrella(OUT, -1.8, -7.0, PAL.coral); umbrella(OUT, 1.6, -7.2, PAL.teal); umbrella(OUT, 6.2, -7.0, PAL.sun);
  bike3D(OUT, -3.0, -9.0, 0.2, PAL.orange); bike3D(OUT, -1.0, -9.6, -0.1, PAL.teal); bike3D(OUT, 2.8, -9.1, 0.3, PAL.violet); bike3D(OUT, 4.6, -9.4, -0.2, PAL.sun);
  { const pav = (x, z, w, h, d, fin) => { const PV = grp(OUT, x, -0.15, z);
      const fac = canvasTex(1024, 512, (c, W2, H2) => { const gr = c.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#bfe4fb'); gr.addColorStop(1, '#6aaee0'); c.fillStyle = gr; c.fillRect(0, 0, W2, H2);
        c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 140, 0); c.lineTo(i * 140 + 60, 0); c.lineTo(i * 140 - 80, H2); c.lineTo(i * 140 - 140, H2); c.fill(); }
        c.fillStyle = '#f6f6f2'; for (let i = 0; i <= 12; i++) c.fillRect(i * W2 / 12 - 4, 0, 8, H2); for (let j = 0; j <= 3; j++) c.fillRect(0, j * H2 / 3 - 6, W2, 12); c.fillStyle = fin; c.fillRect(0, 0, W2, 26); });
      const fm = new THREE.MeshStandardMaterial({ map: fac, roughness: 0.5, emissive: '#3a6a9a', emissiveIntensity: 0.12 }); box(w, h, d, fm, 0, h / 2, 0, PV, 0.02);
      box(w + 0.6, 0.3, d + 0.6, std('#f6f6f2', { roughness: 0.5 }), 0, h + 0.15, 0, PV, 0.02); box(w + 0.62, 0.12, d + 0.62, std(fin, { roughness: 0.5 }), 0, h + 0.02, 0, PV, 0.01); };
    pav(-9, -26, 12, 7, 8, PAL.coral); pav(9, -29, 14, 8.5, 8, PAL.violet); }
  const cam = liveScreen(70, 28, 3584, 1434, (x, W, H) => drawCampus(x, W, H, 15)); cam.mesh.material.toneMapped = true; cam.mesh.position.set(0, 4, -38); g.add(cam.mesh); U.windowBg = cam;
  for (const sd of [-1, 1]) { const th = 0.9, wing = new THREE.Mesh(new THREE.PlaneGeometry(60, 28), cam.mesh.material); wing.position.set(sd * (35 + 30 * Math.cos(th)), 4, -38 + 30 * Math.sin(th)); wing.rotation.y = -sd * th; wing.userData.noInk = true; wing.userData.noCheck = true; g.add(wing); }

  // ---- x = -6 VIOLET FEATURE WALL: a playful mural, a moss panel, the wall TV over a toy console
  { const mural = canvasTex(2048, 1024, (x, W, H) => { x.clearRect(0, 0, W, H); const r = rng(44);
      const C = [PAL.sun, PAL.coral, PAL.teal, PAL.pink, PAL.lime, PAL.sky, '#ffffff'];
      for (let i = 0; i < 40; i++) { x.fillStyle = C[i % C.length]; const cx = r() * W, cy = r() * H, s = 30 + r() * 80; const k = i % 4; x.beginPath();
        if (k === 0) x.arc(cx, cy, s * 0.5, 0, 7); else if (k === 1) { x.lineWidth = 16; x.strokeStyle = C[(i + 2) % C.length]; x.moveTo(cx - s, cy); for (let j = 0; j <= 6; j++) x.lineTo(cx - s + j * s / 3, cy + (j % 2 ? -s * 0.3 : s * 0.3)); x.stroke(); continue; }
        else if (k === 2) { for (let j = 0; j < 10; j++) { const a = -P / 2 + j * P / 5, q = j % 2 ? s * 0.25 : s * 0.6; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } } else { x.rect(cx - s * 0.4, cy - s * 0.4, s * 0.8, s * 0.8); } x.fill(); }
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, u] of [['DREAM BIG.', 0.2], ['SHIP FAST.', 0.8]]) { fitText(x, t, W * 0.3, 120); x.lineWidth = 20; x.strokeStyle = '#2a1e6a'; x.strokeText(t, W * u, H * 0.2); x.fillText(t, W * u, H * 0.2); } });
    noInk(plane(9.0, 2.2, std('#ffffff', { map: mural, transparent: true, roughness: 0.8 }), -5.995, 2.15, 0.4, g, P / 2));
    // moss panel in a wood frame (z -4.2..-2.6)
    const MS = grp(g, -5.98, 1.55, -3.4, P / 2); box(1.7, 1.7, 0.08, oak, 0, 0, 0.04, MS, 0.01); const r = rng(55), mm = [std('#3a9a3a', { roughness: 1 }), std('#5ab84a', { roughness: 1 }), std('#2a7a34', { roughness: 1 })];
    for (let i = 0; i < 110; i++) { const s = sph(0.06 + r() * 0.07, mm[i % 3], (r() - 0.5) * 1.5, (r() - 0.5) * 1.5, 0.09, MS, 8, 6); s.scale.z = 0.5; s.userData.noInk = true; }
    for (let i = 0; i < 12; i++) { const f = sph(0.03, std([PAL.pink, PAL.sun, '#ffffff'][i % 3], { roughness: 0.6 }), (r() - 0.5) * 1.4, (r() - 0.5) * 1.4, 0.15, MS, 8, 6); f.userData.noInk = true; } }
  { const TV = grp(g, -5.94, 1.75, 0.6, P / 2); box(1.68, 0.98, 0.06, blk, 0, 0, 0.03, TV, 0.012); const tv = liveScreen(1.6, 0.9, 1600, 900, drawDash); tv.mesh.position.set(0, 0, 0.0615); TV.add(tv.mesh); U.tv = tv;
    noInk(box(0.06, 0.012, 0.01, glowMat('#3aff8a', 1.2), 0.75, -0.475, 0.065, TV, 0)).castShadow = false; }
  { const CN = grp(g, -5.72, 0, 0.6, P / 2); box(2.2, 0.5, 0.44, white, 0, 0.3, 0, CN, 0.03); for (let i = 0; i < 4; i++) box(0.5, 0.4, 0.012, std([PAL.sun, PAL.teal, PAL.coral, PAL.violet][i], { roughness: 0.45 }), -0.8 + i * 0.535, 0.3, 0.222, CN, 0.01);
    for (const s of [-1, 1]) box(0.05, 0.06, 0.38, blk, s * 1.0, 0.03, 0, CN, 0.006);
    robot(CN, -0.7, 0.55, 0.02, 0.3, PAL.sky); stacker(CN, -0.35, 0.55, 0.0); duck(CN, 0.0, 0.55, 0.05, 0.2, 1.4); rocket(CN, 0.32, 0.55, 0.0, 0.0); succulent(CN, 0.75, 0.55, 0.0, PAL.pink, 3);
    for (let i = 0; i < 5; i++) box(0.04, 0.24, 0.17, std(PALL[i], { roughness: 0.5 }), 0.45 + i * 0.045, 0.67, -0.08, CN, 0.004); }
  leafyPlant(g, -5.55, -1.3, 1.0, PAL.teal, 831, '#3aa84a'); leafyPlant(g, -5.55, 2.15, 0.9, '#ffffff', 832, '#4ab84a');

  // ---- DESKS. Clerk side +z (local z +0.75), monitors at the back. deskSet returns the main monitor's screen (or null).
  const deskSet = (x, z, o = {}) => { const D = grp(g, x, 0, z), r = rng(o.seed || 1); box(1.5, 0.035, 0.75, std('#eeede8', { roughness: 0.6 }), 0, 0.7325, 0, D, 0.012); box(1.5, 0.012, 0.75, std(o.edge || PAL.teal, { roughness: 0.5 }), 0, 0.708, 0, D, 0.004).userData.noInk = true;
    for (const s of [-1, 1]) { box(0.07, 0.68, 0.07, alu, s * 0.66, 0.36, 0, D, 0.01); box(0.07, 0.04, 0.68, alu, s * 0.66, 0.02, 0, D, 0.01); box(0.07, 0.04, 0.6, alu, s * 0.66, 0.7, 0, D, 0.01); }
    box(1.3, 0.05, 0.05, alu, 0, 0.66, -0.2, D, 0.01);
    // felt privacy divider along the back edge
    const fc = o.felt || PAL.violet; box(1.5, 0.4, 0.04, std(fc, { roughness: 0.95 }), 0, 0.95, -0.39, D, 0.015); box(1.5, 0.02, 0.05, alu, 0, 1.16, -0.39, D, 0.004);
    const pins = canvasTex(256, 64, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 5; i++) { c.fillStyle = ['#fff59a', '#ffb8d8', '#bfe8ff', '#c8f08a', '#ffd8a8'][(i + (o.seed || 0)) % 5]; c.save(); c.translate(20 + i * 48, 32); c.rotate((i % 2 - 0.5) * 0.2); c.fillRect(-18, -20, 36, 38); c.fillStyle = 'rgba(40,40,60,.6)'; c.fillRect(-12, -10, 24, 3); c.fillRect(-12, -2, 18, 3); c.restore(); } });
    noInk(plane(0.7, 0.18, std('#ffffff', { map: pins, transparent: true, roughness: 0.9 }), o.main ? 0.38 : -0.35, 0.98, -0.368, D));
    const scr = o.screen || null; monitor(D, 0, 0.75, -0.2, 0, scr ? 0.62 : 0.56, scr ? 0.38 : 0.33, scr || uiTex(o.ui || 'mail', o.seed || 1), o.mcol);
    const sm = o.sideM ?? -1; monitor(D, sm * 0.56, 0.75, -0.13, -sm * 0.5, 0.44, 0.27, uiTex(o.ui2 || 'sheet', (o.seed || 1) + 7));
    keyboard(D, -0.02, 0.75, 0.15); box(0.06, 0.02, 0.1, std('#f2f3f6', { roughness: 0.4 }), 0.3, 0.76, 0.16, D, 0.01);
    papers(D, -sm * 0.5, 0.75, 0.16, 0.2 * sm, 4, o.seed || 1, 'INVOICE'); mug(D, -sm * 0.36, 0.75, -0.08, o.mug || PAL.sun, 1.2); succulent(D, -sm * 0.64, 0.75, -0.26, PALL[(o.seed || 0) % PALL.length], o.seed || 1);
    const toy = (o.seed || 0) % 4; if (toy === 0) duck(D, sm * 0.62, 0.75, 0.2, 0.4); else if (toy === 1) robot(D, sm * 0.62, 0.75, 0.18, -0.3, PALL[(o.seed || 0) % 8]); else if (toy === 2) rocket(D, sm * 0.62, 0.75, 0.18); else stacker(D, sm * 0.62, 0.75, 0.18);
    if (r() < 0.6) bottle(D, -sm * 0.62, 0.75, 0.02, PALL[(o.seed * 3 || 0) % 8]); else headphones(D, -sm * 0.58, 0.75, 0.05, 0.4, PALL[(o.seed || 0) % 8]);
    taskChair(g, x, z + 0.75, P + (o.rot || 0), o.chair || PAL.coral, o.lowBack ? 0.3 : 0.5);
    return scr; };
  const sA = liveScreen(0.62, 0.38, 1280, 784, drawAP), sB = liveScreen(0.62, 0.38, 1280, 784, drawAP);
  U.screen = deskSet(0, -1.0, { screen: sA, main: true, chair: PAL.teal, felt: PAL.violet, edge: PAL.sun, lowBack: true, seed: 1, mug: PAL.coral, sideM: -1 });
  U.screenB = deskSet(2.2, -1.0, { screen: sB, chair: PAL.pink, felt: PAL.sky, edge: PAL.coral, lowBack: true, seed: 2, mug: '#ffffff', sideM: 1 });
  deskSet(-2.2, -1.0, { chair: PAL.sun, felt: PAL.coral, edge: PAL.violet, seed: 3, ui: 'chart', rot: 0.25 }); deskSet(4.4, -1.0, { chair: PAL.violet, felt: PAL.lime, edge: PAL.teal, seed: 4, ui: 'code', rot: -0.2, sideM: 1 });
  [[-3.3, PAL.lime, PAL.teal], [-1.1, PAL.orange, PAL.pink], [1.1, PAL.sky, PAL.sun], [3.3, PAL.coral, PAL.violet]].forEach(([x, ch, f], i) => deskSet(x, -3.3, { chair: ch, felt: f, edge: PALL[(i + 3) % 8], seed: 5 + i, ui: ['chart', 'chat', 'mail', 'code'][i], rot: [0.3, -0.15, 0.2, -0.3][i], sideM: i % 2 ? 1 : -1 }));
  // monitor glow on the seated clerks' faces
  pointLight(set, '#cfe6ff', 0.25, 1.1, 0, 1.15, -0.95, g, 'fixed'); pointLight(set, '#cfe6ff', 0.22, 1.1, 2.2, 1.15, -0.95, g, 'fixed');
  // the hanging ACCOUNTS PAYABLE sign over row 1 (faces +z), and a team pennant string
  { const SG = grp(g, 1.1, 2.78, -1.15); box(2.5, 0.44, 0.06, std(PAL.sun, { roughness: 0.5 }), 0, 0, 0, SG, 0.04); noInk(plane(2.4, 0.36, std('#ffffff', { map: signTex('ACCOUNTS PAYABLE', PAL.sun, '#2a1e6a', 2048, 300), roughness: 0.5 }), 0, 0, 0.032, SG));
    noInk(plane(2.4, 0.36, std('#ffffff', { map: signTex('ACCOUNTS PAYABLE', PAL.sun, '#2a1e6a', 2048, 300), roughness: 0.5 }), 0, 0, -0.032, SG, P));
    for (const s of [-1, 1]) cyl(0.004, 0.004, 0.6, dalu, s * 1.05, 0.5, 0, SG, 4).userData.noInk = true;
    const fl = 14; for (let i = 0; i < fl; i++) { const u = i / (fl - 1), x = -2.6 + u * 7.4, y = 2.42 - Math.sin(u * P) * 0.18; const tri = new THREE.Shape(); tri.moveTo(-0.09, 0); tri.lineTo(0.09, 0); tri.lineTo(0, -0.2); tri.closePath();
      const m = add(new THREE.Mesh(new THREE.ShapeGeometry(tri), std(PALL[i % 8], { roughness: 0.7, side: THREE.DoubleSide })), x - 1.1, y - 2.78, 0.5, SG); m.castShadow = false; }
    const cord = new THREE.CatmullRomCurve3([...Array(15)].map((_, i) => { const u = i / 14; return new THREE.Vector3(-3.7 + u * 7.4, 2.42 - Math.sin(u * P) * 0.18 - 2.78, 0.5); })); noInk(add(new THREE.Mesh(new THREE.TubeGeometry(cord, 40, 0.005, 4), std('#f4f4f0')), 0, 0, 0, SG)); }

  // ---- PENDANTS: coloured dome shades on long cords over the desk rows (glowing undersides)
  for (const [x, z, c] of [[-2.2, -1.25, PAL.coral], [0.6, -1.5, PAL.teal], [2.8, -1.5, PAL.sun], [4.4, -1.25, PAL.pink], [-3.3, -3.4, PAL.sky], [-1.1, -3.4, PAL.sun], [1.1, -3.4, PAL.violet], [3.3, -3.4, PAL.coral], [-2.4, 2.4, PAL.lime], [1.3, 3.6, PAL.coral]]) {
    const yL = 2.35; cyl(0.006, 0.006, Ht - yL - 0.1, blk, x, (Ht + yL + 0.1) / 2, z, g, 4).userData.noInk = true; const sh = add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 10, 0, P * 2, 0, P / 2), std(c, { roughness: 0.4, side: THREE.DoubleSide })), x, yL, z, g); sh.scale.y = 0.7;
    cyl(0.03, 0.03, 0.06, blk, x, yL + 0.17, z, g, 10); noInk(cyl(0.2, 0.2, 0.005, glowMat('#fff4dc', 1.5), x, yL + 0.005, z, g, 24)).castShadow = false; }

  // ---- LOUNGE (front-left): rug, beanbags, a low round table, a ball pit with a slide in the (-6, +5) corner
  { const rug = add(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.02, 48), std('#ffffff', { map: rugTex(), roughness: 1 })), -2.4, 0.01, 2.8, g); rug.userData.noInk = true; rug.castShadow = false;
    beanbag(g, -3.4, 2.2, PAL.coral, 0.8, 1.05); beanbag(g, -1.4, 2.4, PAL.sun, -0.9, 1.0); beanbag(g, -2.0, 3.9, PAL.teal, P, 1.05); beanbag(g, -3.3, 3.6, PAL.violet, 2.4, 0.95);
    const RT = grp(g, -2.4, 0, 2.9); cyl(0.4, 0.4, 0.05, oak, 0, 0.36, 0, RT, 32); for (let i = 0; i < 3; i++) { const a = i / 3 * P * 2, l = cyl(0.02, 0.02, 0.36, std(PAL.sun), Math.cos(a) * 0.25, 0.17, Math.sin(a) * 0.25, RT, 8); }
    mug(RT, -0.12, 0.385, 0.05, PAL.pink); headphones(RT, 0.14, 0.385, -0.06, 0.8, PAL.teal); { const LP = grp(RT, 0.05, 0.385, 0.14, 0.3), sil = std('#c8ccd6', { metalness: 0.7, roughness: 0.3 }); box(0.33, 0.015, 0.23, sil, 0, 0.0075, 0, LP, 0.005); const lid = grp(LP, 0, 0.015, -0.115); lid.rotation.x = -0.35; box(0.33, 0.23, 0.008, sil, 0, 0.115, 0, lid, 0.004); noInk(plane(0.3, 0.2, new THREE.MeshBasicMaterial({ map: uiTex('chat', 6), toneMapped: false }), 0, 0.115, 0.005, lid)); }
    // ball pit: padded walls (x -6..-4.3, z 3.3..5), hundreds of balls
    const BP = grp(g, -5.15, 0, 4.15); const pad = [std(PAL.teal, { roughness: 0.6 }), std(PAL.pink, { roughness: 0.6 })];
    box(1.7, 0.5, 0.18, pad[0], 0, 0.25, -0.76, BP, 0.07); box(0.18, 0.5, 1.7, pad[1], 0.76, 0.25, 0, BP, 0.07); box(1.7, 0.5, 0.12, pad[1], 0, 0.25, 0.79, BP, 0.05); box(0.12, 0.5, 1.7, pad[0], -0.79, 0.25, 0, BP, 0.05);
    for (const [px, pz] of [[-0.76, -0.76], [0.76, -0.76], [0.76, 0.76]]) sph(0.13, std(PAL.sun, { roughness: 0.5 }), px, 0.52, pz, BP, 14, 10);
    const ballG = new THREE.SphereGeometry(0.055, 12, 8), ballM = new THREE.MeshStandardMaterial({ roughness: 0.3 }), N = 520, BI = new THREE.InstancedMesh(ballG, ballM, N), r = rng(66), M4 = new THREE.Matrix4(), col = new THREE.Color();
    for (let i = 0; i < N; i++) { const lay = Math.floor(i / 130); M4.makeTranslation((r() - 0.5) * 1.32, 0.06 + lay * 0.085 + r() * 0.05, (r() - 0.5) * 1.32); BI.setMatrixAt(i, M4); col.set([PAL.coral, PAL.sun, PAL.sky, PAL.lime, PAL.pink, PAL.violet, '#ffffff'][i % 7]); BI.setColorAt(i, col); }
    BI.castShadow = true; BI.receiveShadow = true; BI.userData.noInk = true; BP.add(BI);
    for (const [px, pz, c] of [[1.1, -0.2, PAL.coral], [1.25, 0.35, PAL.sky], [0.95, -0.95, PAL.lime]]) sph(0.055, std(c, { roughness: 0.3 }), px, 0.055, pz, BP, 12, 8);
    // slide from a little tower at x -3.85 down into the pit (along -x)
    const SL = grp(g, -3.75, 0, 4.4); const yel = std(PAL.sun, { roughness: 0.45 }), org = std(PAL.orange, { roughness: 0.35 });
    for (const [px, pz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) cyl(0.04, 0.04, 1.5, std(PAL.sky, { roughness: 0.4 }), px, 0.75, pz, SL, 10);
    box(0.7, 0.06, 0.7, yel, 0, 1.0, 0, SL, 0.02); for (const s of [-1, 1]) box(0.7, 0.04, 0.04, std(PAL.sky), 0, 1.45, s * 0.3, SL, 0.01); box(0.04, 0.04, 0.7, std(PAL.sky), 0.3, 1.45, 0, SL, 0.01);
    const roof = add(new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.4, 4), std(PAL.coral, { roughness: 0.5 })), 0, 1.72, 0, SL); roof.rotation.y = P / 4;
    for (let i = 0; i < 5; i++) box(0.04, 0.04, 0.5, std(PAL.sky), 0.36, 0.18 + i * 0.19, 0, SL, 0.01);
    const sg = grp(SL, -0.35, 1.0, 0); sg.rotation.z = 0.55; box(1.2, 0.04, 0.5, org, -0.6, -0.0, 0, sg, 0.02); for (const s of [-1, 1]) box(1.2, 0.14, 0.04, org, -0.6, 0.07, s * 0.25, sg, 0.02);
    // ping-pong table (front middle)
    const PT = grp(g, 1.3, 0, 3.4); box(2.74, 0.04, 1.525, std('#1a6ad0', { roughness: 0.45 }), 0, 0.74, 0, PT, 0.008); noInk(box(2.74, 0.005, 0.02, std('#ffffff'), 0, 0.762, 0, PT, 0)); for (const s of [-1, 1]) noInk(box(0.02, 0.005, 1.525, std('#ffffff'), s * 1.36, 0.762, 0, PT, 0));
    box(0.02, 0.16, 1.7, std('#f4f4f0', { roughness: 0.8, transparent: true, opacity: 0.85 }), 0, 0.84, 0, PT, 0); for (const s of [-1, 1]) { box(0.05, 0.7, 1.3, std('#2a2c34', { roughness: 0.4 }), s * 1.0, 0.36, 0, PT, 0.01); }
    for (const [px, pz, c] of [[-1.0, 0.4, PAL.coral], [1.05, -0.35, PAL.sky]]) { const pd = grp(PT, px, 0.765, pz); const h = cyl(0.08, 0.08, 0.012, std(c, { roughness: 0.5 }), 0, 0.006, 0, pd, 20); box(0.03, 0.02, 0.1, oak, 0, 0.01, 0.12, pd, 0.008); }
    sph(0.02, std('#ff9a2a', { roughness: 0.3 }), 0.4, 0.78, 0.2, PT, 10, 8); }

  // ---- FRONT WALL (z = +5): hexagon acoustic panels in bright felt, a big clock, a whiteboard
  { const hex = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 6); const r = rng(71);
    const HX = [[-4.0, 1.8], [-3.48, 2.1], [-3.48, 1.5], [-2.96, 1.8], [-2.96, 2.4], [-2.44, 2.1], [-2.44, 1.5], [-1.92, 1.8], [-1.4, 2.1], [-3.48, 2.7], [-2.44, 2.7], [-4.0, 2.4]];
    HX.forEach(([x, y], i) => { const m = add(new THREE.Mesh(hex, std(PALL[(i * 3) % 8], { roughness: 0.95 })), x, y, 4.975, g); m.rotation.x = P / 2; m.rotation.y = P / 2; });
    const ck = grp(g, 1.6, 2.4, 4.985, P); cyl(0.42, 0.42, 0.06, std(PAL.coral, { roughness: 0.4 }), 0, 0, 0, ck, 40).rotation.x = P / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.37, 40), std('#ffffff', { map: canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { const a = i / 12 * P * 2; x.fillStyle = i % 3 ? '#2a1e6a' : PAL.coral; x.fillRect(W / 2 + Math.sin(a) * 210 - 8, H / 2 - Math.cos(a) * 210 - 22, 16, 44); }
      x.lineCap = 'round'; x.strokeStyle = '#2a1e6a'; x.lineWidth = 22; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 120 * Math.sin(2.3 / 12 * 6.283), H / 2 - 120 * Math.cos(2.3 / 12 * 6.283)); x.stroke(); x.lineWidth = 14; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 180 * Math.sin(0.45 * 6.283), H / 2 - 180 * Math.cos(0.45 * 6.283)); x.stroke(); x.fillStyle = PAL.coral; x.beginPath(); x.arc(W / 2, H / 2, 16, 0, 7); x.fill(); }), roughness: 0.4 })), 0, 0, 0.032, ck));
    const WB = grp(g, 3.6, 1.5, 4.98, P); box(1.6, 1.0, 0.04, alu, 0, 0, 0.02, WB, 0.01);
    noInk(plane(1.52, 0.92, std('#ffffff', { map: canvasTex(1520, 920, (x, W, H) => { x.fillStyle = '#fbfcfe'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; x.lineWidth = 9;
      x.strokeStyle = PAL.violet; x.fillStyle = PAL.violet; x.font = '700 84px Poppins'; x.fillText('Q3 GOALS', 60, 120); x.strokeStyle = '#2a2a34'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(90, 230 + i * 150, 22, 0, 7); x.stroke(); x.fillStyle = '#2a2a34'; x.fillRect(140, 220 + i * 150, 400 + (i * 97) % 300, 16); }
      x.strokeStyle = '#22b45a'; x.lineWidth = 12; x.beginPath(); x.moveTo(74, 230); x.lineTo(90, 248); x.lineTo(118, 206); x.stroke(); x.fillStyle = PAL.coral; x.font = '700 70px Poppins'; x.fillText('PAY ON TIME!', 860, 760); x.strokeStyle = PAL.coral; x.beginPath(); x.moveTo(840, 790); x.lineTo(1420, 786); x.stroke(); }), roughness: 0.25 }), 0, 0, 0.042, WB));
    box(1.2, 0.03, 0.07, alu, 0, -0.52, 0.06, WB, 0.006); }
  leafyPlant(g, -0.6, 4.55, 1.05, PAL.sun, 841, '#3aa84a'); snakePlant(g, 5.5, 4.55, 0.9, PAL.violet, 842);

  // ---- MICRO-KITCHEN along x = +6 (z 1.2..4.4): counter, coral tile splash, teal uppers, glass drinks fridge, fruit, coffee
  { const KT = grp(g, 5.68, 0, 2.6, -P / 2);   // local +z faces into the room (-x); local x runs along the wall (toward -z)
    const tiles = canvasTex(1024, 256, (x, W, H) => { x.fillStyle = '#f4f0e8'; x.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 5 === 0 ? PAL.sun : (i * 3 + j) % 7 === 0 ? PAL.teal : PAL.coral; x.fillRect(i * 64 + 3 + (j % 2) * 32, j * 64 + 3, 58, 58); } });
    noInk(plane(2.6, 0.6, std('#ffffff', { map: tiles, roughness: 0.25 }), -0.3, 1.25, -0.3, KT));
    box(2.6, 0.86, 0.62, std('#ffffff', { roughness: 0.4 }), -0.3, 0.45, 0, KT, 0.02); box(2.66, 0.04, 0.66, oak, -0.3, 0.9, 0, KT, 0.01);
    for (let i = 0; i < 5; i++) { box(0.5, 0.7, 0.012, std([PAL.teal, PAL.sun, PAL.teal, PAL.sun, PAL.teal][i], { roughness: 0.4 }), -1.33 + i * 0.52, 0.47, 0.316, KT, 0.01); box(0.16, 0.015, 0.02, alu, -1.33 + i * 0.52, 0.76, 0.33, KT, 0.004); }
    for (let i = 0; i < 4; i++) box(0.62, 0.6, 0.36, std(PAL.teal, { roughness: 0.4 }), -1.25 + i * 0.64, 2.1, -0.12, KT, 0.02);
    // sink + tap
    box(0.5, 0.02, 0.36, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0.5, 0.925, 0.02, KT, 0.01); const tp = cyl(0.015, 0.015, 0.3, alu, 0.5, 1.07, -0.2, KT, 8); const sp = cyl(0.013, 0.013, 0.18, alu, 0.5, 1.21, -0.12, KT, 8); sp.rotation.x = P / 2;
    // coffee machine
    { const CM = grp(KT, -1.2, 0.92, -0.05); box(0.34, 0.44, 0.32, std('#2a2c34', { roughness: 0.35, metalness: 0.3 }), 0, 0.22, 0, CM, 0.03); box(0.3, 0.08, 0.06, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0, 0.3, 0.17, CM, 0.01); noInk(box(0.1, 0.05, 0.005, glowMat('#7ad0ff', 1.2), 0.08, 0.38, 0.162, CM, 0)).castShadow = false; mug(CM, 0, 0.02, 0.12, '#ffffff'); }
    // fruit bowl
    { const FB = grp(KT, -0.45, 0.92, 0.05); const bowl = add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 10, 0, P * 2, P / 2, P / 2), std(PAL.sky, { roughness: 0.35, side: THREE.DoubleSide })), 0, 0.15, 0, FB); bowl.scale.y = 0.75; const r = rng(88);
      for (let i = 0; i < 9; i++) { const a = r() * P * 2, d = r() * 0.1; const k = i % 3; const f = sph(k === 1 ? 0.045 : 0.042, std(['#e8302a', '#ff9a1a', '#8ad04a'][k], { roughness: 0.4 }), Math.cos(a) * d, 0.07 + (i > 5 ? 0.06 : 0), Math.sin(a) * d, FB, 12, 8); }
      for (let i = 0; i < 3; i++) { const bn = add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 16, 1.6), std('#ffd84a', { roughness: 0.5 })), 0.02, 0.14 + i * 0.012, 0, FB); bn.rotation.set(-P / 2 + 0.3, 0, 0.6 + i * 0.25); } }
    // candy jars
    for (let i = 0; i < 3; i++) { const J = grp(KT, 0.05 + i * 0.16, 0.92, -0.18); cyl(0.06, 0.06, 0.24, std('#e8f4ff', { roughness: 0.05, transparent: true, opacity: 0.35 }), 0, 0.12, 0, J, 18); cyl(0.062, 0.062, 0.03, std(PALL[i + 2], { roughness: 0.4 }), 0, 0.255, 0, J, 18);
      const r = rng(90 + i); for (let k = 0; k < 14; k++) noInk(sph(0.018, std(PALL[(k + i) % 8], { roughness: 0.3 }), (r() - 0.5) * 0.07, 0.02 + (k / 14) * 0.16, (r() - 0.5) * 0.07, J, 6, 4)); }
    // tall glass-door drinks fridge (local x +1.4) with lit shelves of coloured cans and bottles
    { const FR = grp(KT, 1.45, 0, -0.02); box(0.78, 1.95, 0.66, std('#2a2c34', { roughness: 0.35, metalness: 0.3 }), 0, 0.975, 0, FR, 0.02); noInk(box(0.66, 1.7, 0.02, glowMat('#eaf6ff', 0.55), 0, 1.0, -0.28, FR, 0)).castShadow = false;
      const r = rng(99); for (let s = 0; s < 5; s++) { const y = 0.25 + s * 0.34; box(0.66, 0.015, 0.5, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, y, 0, FR, 0); for (let k = 0; k < 7; k++) { const c = PALL[(s * 3 + k) % 8], tall = (s + k) % 3 === 0; cyl(0.032, 0.032, tall ? 0.24 : 0.12, std(c, { roughness: 0.3, metalness: 0.3 }), -0.27 + k * 0.09, y + (tall ? 0.12 : 0.06), 0.12, FR, 12); } }
      plane(0.66, 1.7, new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false }), 0, 1.0, 0.335, FR).castShadow = false;
      box(0.04, 0.6, 0.04, alu, -0.3, 1.1, 0.36, FR, 0.01); noInk(plane(0.5, 0.1, std('#ffffff', { map: signTex('DRINKS', PAL.coral, '#ffffff', 512, 100), roughness: 0.5 }), 0, 1.86, 0.337, FR)); }
    // bar stools along the counter
    for (let i = 0; i < 2; i++) { const ST = grp(g, 4.75, 0, 1.7 + i * 0.9); cyl(0.2, 0.2, 0.05, std([PAL.sun, PAL.pink][i], { roughness: 0.5 }), 0, 0.7, 0, ST, 20); cyl(0.025, 0.025, 0.7, alu, 0, 0.35, 0, ST, 8); cyl(0.2, 0.22, 0.02, alu, 0, 0.01, 0, ST, 20); const ft = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 20), alu), 0, 0.3, 0, ST); ft.rotation.x = P / 2; } }
  leafyPlant(g, 5.5, -2.5, 0.95, PAL.pink, 851, '#3aa84a'); leafyPlant(g, 5.5, 0.6, 0.85, PAL.sun, 852, '#4ab84a');

  // ---- lights: bright daylight fill, sunny window wash, warm pendants
  pointLight(set, '#f4f8ff', 0.9, 9, 0, 2.2, 0.6, g, 'fixed'); pointLight(set, '#fff4e0', 0.8, 7, -3.0, 2.2, -2.6, g, 'fixed'); pointLight(set, '#fff4e0', 0.8, 7, 3.0, 2.2, -2.6, g, 'fixed');
  pointLight(set, '#f4f8ff', 0.6, 6, -2.5, 2.2, 3.0, g, 'fixed'); pointLight(set, '#f4f8ff', 0.6, 6, 3.0, 2.2, 3.0, g, 'fixed'); pointLight(set, '#fff0d0', 0.7, 5, 0, 2.0, -4.4, g, 'fixed');
  pointLight(set, '#ffe8c4', 0.5, 2.4, 0.6, 2.1, -1.5, g, 'lamp'); pointLight(set, '#ffe8c4', 0.5, 2.4, 2.8, 2.1, -1.5, g, 'lamp'); pointLight(set, '#ffe8c4', 0.4, 2.4, -2.2, 2.1, -1.25, g, 'lamp');
  ink(g, 0.009); cam.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  U.anchors = { seatH: 0.48, seatA: [0, 0.48, -0.25, P], seatB: [2.2, 0.48, -0.25, P], floorA: [0, 0, -0.25, P], floorB: [2.2, 0, -0.25, P], deskTops: [[0, 0.75, -1.0], [2.2, 0.75, -1.0]],
    screenPos: wp(U.screen.mesh), screenBPos: wp(U.screenB.mesh), tvPos: wp(U.tv.mesh),
    // standing spots (>= 1 m apart, clear of furniture): beside/behind the two clerks and in the aisle
    stand: [[1.1, 0, -0.35, -P / 2], [-1.1, 0, -0.3, P / 2], [0.55, 0, 0.85, P], [3.3, 0, -0.3, -P / 2], [2.8, 0, 0.95, P], [-0.6, 0, 1.3, P * 0.85]],
    standLook: { atHeroScreen: [0.45, 0, -0.35, -2.6], atBScreen: [2.65, 0, -0.35, 2.6] },
    walk: [[-5.0, 0, 0.95], [-1.6, 0, 0.95], [1.1, 0, 0.95], [4.6, 0, 0.95]],   // aisle path along z ~ 0.95 (x -5.0 .. 4.6)
    tvStand: [-4.6, 0, 0.6, -P / 2], tvView: [-3.6, 0, 1.0, -P / 2 - 0.2], kitchen: [4.65, 0, 3.6, P / 2], fridge: [4.5, 0, 1.2, P / 2], window: [0.9, 0, -4.4, P],
    // extras for a bustling floor: seats at the other desks, lounge and ping-pong spots
    extraSeats: [[-2.2, 0.48, -0.25, P + 0.25], [4.4, 0.48, -0.25, P - 0.2], [-3.3, 0.48, -2.55, P + 0.3], [-1.1, 0.48, -2.55, P - 0.15], [1.1, 0.48, -2.55, P + 0.2], [3.3, 0.48, -2.55, P - 0.3]],
    beanbags: [[-3.4, 0.3, 2.2, 0.8], [-1.4, 0.3, 2.4, -0.9], [-2.0, 0.3, 3.9, P], [-3.3, 0.3, 3.6, 2.4]],
    pingPong: [[-0.35, 0, 3.4, P / 2], [2.95, 0, 3.4, -P / 2]], ballPit: [-5.15, 0.25, 4.15],
    extras: [[-4.6, 0, -1.8, 0.6], [5.0, 0, -0.4, -1.6], [-4.4, 0, 1.6, 2.2], [3.9, 0, 2.2, -1.2]] };
  U.cams = {
    wide: { p: [4.7, 2.0, 3.3], l: [-0.8, 1.0, -2.2], fov: 60 },
    desk: { p: [0.62, 1.62, 0.95], l: [-0.06, 0.98, -1.25], fov: 50 },
    face: { p: [0.8, 1.18, -1.4], l: [0.02, 0.92, -0.2], fov: 60 },
    two: { p: [4.0, 1.55, 1.6], l: [1.0, 1.0, -0.9], fov: 52 },
    tv: { p: [-1.75, 1.5, 0.55], l: [-5.95, 1.62, 0.6], fov: 46 },
  };
  return g; }
