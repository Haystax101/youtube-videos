// Set for dark story 024 "Slot phone" (007/016/023 sticky family): the RIVERBOAT ROYALE casino gaming floor (generic,
// invented name), St. Louis, June 2014. Bright, saturated, warm: crimson-and-gold patterned carpet, gold-lit coffered
// ceiling with chandeliers, rows of glowing slot machines, a roped walkway to the entrance, black CCTV domes.
// Room x -11.5..10, z -6..9.5, ceiling Ht 3.6 (walkway vault 4.3 over x 2.6..7.0).
// HERO BANK A: machines facing +z along z = 0 at x = 0, -0.78 ... -5.46; the HERO SLOT (U.slot) is the END machine at
//   x = 0 (open space on its +x side, so side and CCTV cameras see past it). Back-to-back row behind (z -0.56, faces -z).
// BANK B faces it across a 2.7 m aisle (front at z 3.11, faces -z) with its own back row (front z 4.21, faces +z).
// BANK C: five machines along x = 9.0 facing -x. WALKWAY: x 2.6..7.0 (centre 4.8), gold-and-navy runner from the
//   ENTRANCE (glass doors in the z = 9.5 wall under the RIVERBOAT ROYALE marquee, mirrored pillars at x 2.6 / 7.0) to
//   z -6, brass stanchions + red velvet ropes. PIT (x -6.6..-9.2): roulette (z 2.2) and blackjack (z -1.6) under pit
//   lamps. -x wall: the LUCKY LOUNGE bar with neon (z 2.0..6.6) and the CASHIER cage (z -4.6..0.7).
// Hero slot (older upright): base cabinet with a door art panel and coin tray, slanted button deck with a chunky lit
//   SPIN button, LED credit meter, the big reel screen (tilted back 0.1 rad), top glass, round topper and candle.
//   U.slot.userData = { screen, meter, top, press(k), glow(k), theme, spin: the SPIN cap mesh }
//   screen: { canvas 1040 x 800, ctx, tex, mesh } 0.52 x 0.40 m, faces +z; draw with drawReels then tex.needsUpdate = true.
//   meter: { canvas 512 x 96 } LED strip 0.44 x 0.083 m below the screen; draw with drawMeter.
//   press(k) 0..1 pushes the SPIN cap in (24 mm); glow(k) 0..1 = payout glow (gold bezel, side bars, a warm light).
// U.tick(t): smooth topper / marquee pulses (< 1 Hz, no flicker). Call every frame.
// Exports: buildCasino, drawReels, drawMeter, drawSym, LIGHTS, GLOWS.
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014 / 015) ----------------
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
const noShadow = (o) => { o.traverse(m => { m.castShadow = false; }); return o; };
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const otext = (x, t, cx, cy, maxW, fs, col, oc, ow, wt = 800) => { fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = oc; x.lineWidth = ow; x.strokeText(t, cx, cy); x.fillStyle = col; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const pad2 = (n) => String(n).padStart(2, '0');
// a catenary between two points (sag metres), n+1 points
const cat = (a, b, sag, n = 16) => { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } return out; };

// ---------------- painted textures ----------------
// casino carpet: 2 m repeat, 4 x 4 cells; crimson ground, gold diamond lattice, gold-orange medallions with teal hearts,
// purple stars at the lattice crossings, darker red swirls. Big shapes, no speckle.
function carpetTex({ base = '#b3122c', seed = 23 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), s = W / 4; x.fillStyle = base; x.fillRect(0, 0, W, H);
    // dark-red swirls
    x.strokeStyle = shade(base, 0.72); x.lineWidth = 10; x.lineCap = 'round';
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let q = 0; q < 4; q++) { const cx = i * s + (q % 2 ? 0.25 : 0.75) * s, cy = j * s + (q < 2 ? 0.25 : 0.75) * s; x.beginPath(); x.arc(cx, cy, s * 0.13, q * 1.6, q * 1.6 + 3.6); x.stroke(); x.beginPath(); x.arc(cx + s * 0.06, cy, s * 0.05, q * 1.6 + 2, q * 1.6 + 5.5); x.stroke(); }
    // gold diamond lattice through the cell edges' midpoints
    const lat = (lw, c) => { x.strokeStyle = c; x.lineWidth = lw; for (let k = -4; k <= 8; k++) { x.beginPath(); x.moveTo(k * s - s / 2, -10); x.lineTo(k * s - s / 2 + H + 20, H + 10); x.stroke(); x.beginPath(); x.moveTo(k * s - s / 2, H + 10); x.lineTo(k * s - s / 2 + H + 20, -10); x.stroke(); } };
    x.save(); x.translate(0, 0); lat(18, '#7a0a1c'); lat(9, '#f2b632'); lat(3, '#ffe28a'); x.restore();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = (i + 0.5) * s, cy = (j + 0.5) * s;
      // medallion
      x.fillStyle = '#7a0a1c'; x.beginPath(); x.arc(cx, cy, s * 0.3, 0, 7); x.fill();
      x.fillStyle = '#f2b632'; x.beginPath(); x.arc(cx, cy, s * 0.27, 0, 7); x.fill(); x.fillStyle = base; x.beginPath(); x.arc(cx, cy, s * 0.22, 0, 7); x.fill();
      for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; x.fillStyle = p % 2 ? '#ff8a1a' : '#ffc83a'; x.beginPath(); x.ellipse(cx + Math.cos(a) * s * 0.12, cy + Math.sin(a) * s * 0.12, s * 0.085, s * 0.035, a, 0, 7); x.fill(); }
      x.fillStyle = '#1aa8a0'; x.beginPath(); x.arc(cx, cy, s * 0.06, 0, 7); x.fill(); x.fillStyle = '#ffe28a'; x.beginPath(); x.arc(cx, cy, s * 0.025, 0, 7); x.fill();
      hx.fillStyle = '#9a9a9a'; hx.beginPath(); hx.arc(cx, cy, s * 0.27, 0, 7); hx.fill();
      // purple four-point star at the crossing (cell corner)
      const sx = i * s, sy = j * s; x.fillStyle = '#f2b632'; x.beginPath(); for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4, rr_ = p % 2 ? s * 0.05 : s * 0.13; x.lineTo(sx + Math.cos(a) * rr_, sy + Math.sin(a) * rr_); } x.fill();
      x.fillStyle = '#5a1a9a'; x.beginPath(); for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4, rr_ = p % 2 ? s * 0.035 : s * 0.095; x.lineTo(sx + Math.cos(a) * rr_, sy + Math.sin(a) * rr_); } x.fill(); }
    // edge-wrapped stars (corner copies)
    for (let i = 0; i <= 4; i++) for (const j of [0, 4]) { const sx = i * s, sy = j * s; x.fillStyle = '#5a1a9a'; x.beginPath(); for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4, rr_ = p % 2 ? s * 0.035 : s * 0.095; x.lineTo(sx + Math.cos(a) * rr_, sy + Math.sin(a) * rr_); } x.fill(); }
    // pile: faint broad blotches
    K.blotch(x, W, H, r, 40, ['rgb(60,0,10)', 'rgb(255,200,160)'], 0.03, 0.06, 40, 120);
    for (let i = 0; i < 2000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},.15)`; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.6 });
}
// walkway runner: u across the width (one repeat), v along the length (2 m repeat): crimson borders, gold rails, navy field with gold stars
function runnerTex() {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { x.fillStyle = '#16205a'; x.fillRect(0, 0, W, H);
    for (const [u0, u1, c] of [[0, 0.1, '#a8102a'], [0.9, 1, '#a8102a'], [0.1, 0.125, '#f2b632'], [0.875, 0.9, '#f2b632'], [0.14, 0.15, '#ffd86a'], [0.85, 0.86, '#ffd86a']]) { x.fillStyle = c; x.fillRect(u0 * W, 0, (u1 - u0) * W, H); }
    for (let i = 0; i < 8; i++) { x.fillStyle = '#f2b632'; x.beginPath(); x.moveTo(0.05 * W, i * 64); x.lineTo(0.08 * W, i * 64 + 32); x.lineTo(0.05 * W, i * 64 + 64); x.lineTo(0.02 * W, i * 64 + 32); x.fill(); x.beginPath(); x.moveTo(0.95 * W, i * 64); x.lineTo(0.98 * W, i * 64 + 32); x.lineTo(0.95 * W, i * 64 + 64); x.lineTo(0.92 * W, i * 64 + 32); x.fill(); }
    // navy field: a gold diamond trellis and stars
    x.strokeStyle = '#2a3a8a'; x.lineWidth = 6; for (let k = -6; k < 12; k++) { x.beginPath(); x.moveTo(0.16 * W + k * 64, 0); x.lineTo(0.16 * W + k * 64 + H, H); x.stroke(); x.beginPath(); x.moveTo(0.16 * W + k * 64, H); x.lineTo(0.16 * W + k * 64 + H, 0); x.stroke(); }
    x.fillStyle = '#16205a'; x.fillRect(0, 0, 0.15 * W, H); x.fillRect(0.85 * W, 0, 0.15 * W, H);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const cx = W * (0.34 + i * 0.32), cy = (j + 0.5 + (i ? 0.5 : 0)) * H / 4 % H; x.fillStyle = '#f2b632'; x.beginPath(); for (let p = 0; p < 10; p++) { const a = p * Math.PI / 5 - Math.PI / 2, rr_ = p % 2 ? 16 : 40; x.lineTo(cx + Math.cos(a) * rr_, cy + Math.sin(a) * rr_); } x.fill(); x.fillStyle = '#ff5a3a'; x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fill(); }
    hx.fillStyle = '#a0a0a0'; hx.fillRect(0, 0, 0.1 * W, H); hx.fillRect(0.9 * W, 0, 0.1 * W, H); }, { strength: 0.6, ry: 1 });
}
// crimson damask wall
function damaskTex({ base = '#7a1028', seed = 31 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, W, H); const c = shade(base, 1.22);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const cx = (i + 0.5 + (j % 2) * 0.5) * W / 2 % W, cy = (j + 0.5) * H / 2; x.fillStyle = c;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(cx, cy - 100); x.bezierCurveTo(cx + sx * 80, cy - 70, cx + sx * 60, cy + 10, cx + sx * 20, cy + 20); x.bezierCurveTo(cx + sx * 70, cy + 40, cx + sx * 40, cy + 100, cx, cy + 110); x.lineTo(cx, cy - 100); x.fill(); }
      x.fillStyle = '#d8a23a'; x.beginPath(); x.arc(cx, cy, 10, 0, 7); x.fill(); hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.arc(cx, cy, 60, 0, 7); hx.fill(); }
    K.blotch(x, W, H, r, 20, ['rgb(40,0,10)', 'rgb(255,200,180)'], 0.03, 0.05, 30, 90); }, { strength: 0.5 });
}
// dark plum ceiling plaster
function ceilTex() { return K.paint(THREE, 256, 256, (x, hx, W, H) => { const r = rng(5); x.fillStyle = '#3a1430'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 20, ['rgb(20,0,20)', 'rgb(120,60,90)'], 0.04, 0.08, 20, 60); }, { strength: 0.3 }); }
// a mirror finish painted with warm defocused casino lights (reads as a mirror without reflecting the sky)
function mirrorTex(seed = 3) { return canvasTex(256, 512, (x, W, H) => { const r = rng(seed); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1426'); g.addColorStop(0.5, '#5a2a3a'); g.addColorStop(1, '#3a1a22'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { const cx = r() * W, cy = r() * H, rad = 8 + r() * 26, c = ['255,200,90', '255,90,90', '120,200,255', '255,140,220', '255,240,200'][Math.floor(r() * 5)]; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, `rgba(${c},.9)`); gr.addColorStop(0.6, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(W * 0.1, 0); x.lineTo(W * 0.35, 0); x.lineTo(W * 0.05, H); x.lineTo(-W * 0.2, H); x.fill(); }); }

// ---------------- reel symbols ----------------
const STRIP = ['seven', 'cherry', 'bar', 'bell', 'bar2', 'lemon', 'plum', 'bar3', 'cherry', 'bell', 'seven', 'lemon', 'bar', 'plum', 'cherry', 'bar2'];
// draw one symbol centred at cx, cy in a cell of size s (chunky, dark outlines)
export function drawSym(x, id, cx, cy, s) { const O = '#1a0a12', lw = s * 0.06; x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  if (id === 'seven') { x.font = `800 ${s * 1.0}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = O; x.lineWidth = s * 0.16; x.strokeText('7', cx, cy + s * 0.04);
    x.strokeStyle = '#ffffff'; x.lineWidth = s * 0.07; x.strokeText('7', cx, cy + s * 0.04); const g = x.createLinearGradient(0, cy - s * 0.4, 0, cy + s * 0.4); g.addColorStop(0, '#ff5a4a'); g.addColorStop(1, '#c8061a'); x.fillStyle = g; x.fillText('7', cx, cy + s * 0.04);
    x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(cx - s * 0.2, cy - s * 0.34, s * 0.3, s * 0.05); }
  else if (id === 'cherry') { x.strokeStyle = O; x.lineWidth = s * 0.1; x.beginPath(); x.moveTo(cx - s * 0.2, cy + s * 0.12); x.quadraticCurveTo(cx - s * 0.05, cy - s * 0.25, cx + s * 0.08, cy - s * 0.36); x.moveTo(cx + s * 0.2, cy + s * 0.16); x.quadraticCurveTo(cx + s * 0.16, cy - s * 0.15, cx + s * 0.08, cy - s * 0.36); x.stroke();
    x.strokeStyle = '#3aa83a'; x.lineWidth = s * 0.05; x.stroke();
    x.fillStyle = '#3ac84a'; x.strokeStyle = O; x.lineWidth = lw; x.beginPath(); x.ellipse(cx + s * 0.2, cy - s * 0.34, s * 0.14, s * 0.06, -0.4, 0, 7); x.fill(); x.stroke();
    for (const [dx, dy] of [[-0.2, 0.2], [0.2, 0.24]]) { x.fillStyle = '#e8102a'; x.beginPath(); x.arc(cx + dx * s, cy + dy * s, s * 0.17, 0, 7); x.fill(); x.lineWidth = lw; x.stroke(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(cx + (dx - 0.06) * s, cy + (dy - 0.06) * s, s * 0.05, s * 0.03, -0.6, 0, 7); x.fill(); } }
  else if (id.startsWith('bar')) { const n = id === 'bar' ? 1 : +id[3], h = s * 0.22, gap = s * 0.05, tot = n * h + (n - 1) * gap;
    for (let i = 0; i < n; i++) { const y = cy - tot / 2 + i * (h + gap); x.fillStyle = O; rr(x, cx - s * 0.42, y - s * 0.02, s * 0.84, h + s * 0.04, s * 0.06); x.fill(); x.fillStyle = '#1a1a2a'; rr(x, cx - s * 0.38, y, s * 0.76, h, s * 0.04); x.fill();
      x.font = `800 ${h * 0.86}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText('BAR', cx, y + h * 0.54); } }
  else if (id === 'bell') { const g = x.createLinearGradient(cx - s * 0.3, 0, cx + s * 0.3, 0); g.addColorStop(0, '#ffe25a'); g.addColorStop(0.5, '#ffb81a'); g.addColorStop(1, '#d8820a'); x.fillStyle = g; x.strokeStyle = O; x.lineWidth = lw;
    x.beginPath(); x.moveTo(cx - s * 0.36, cy + s * 0.22); x.quadraticCurveTo(cx - s * 0.28, cy + s * 0.1, cx - s * 0.26, cy - s * 0.1); x.quadraticCurveTo(cx - s * 0.24, cy - s * 0.38, cx, cy - s * 0.38); x.quadraticCurveTo(cx + s * 0.24, cy - s * 0.38, cx + s * 0.26, cy - s * 0.1); x.quadraticCurveTo(cx + s * 0.28, cy + s * 0.1, cx + s * 0.36, cy + s * 0.22); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#d8820a'; x.beginPath(); x.arc(cx, cy + s * 0.3, s * 0.08, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - s * 0.12, cy - s * 0.12, s * 0.04, s * 0.14, 0.2, 0, 7); x.fill(); }
  else if (id === 'lemon') { x.fillStyle = '#ffe21a'; x.strokeStyle = O; x.lineWidth = lw; x.beginPath(); x.moveTo(cx - s * 0.4, cy); x.quadraticCurveTo(cx - s * 0.3, cy - s * 0.3, cx, cy - s * 0.3); x.quadraticCurveTo(cx + s * 0.3, cy - s * 0.3, cx + s * 0.4, cy); x.quadraticCurveTo(cx + s * 0.3, cy + s * 0.3, cx, cy + s * 0.3); x.quadraticCurveTo(cx - s * 0.3, cy + s * 0.3, cx - s * 0.4, cy); x.fill(); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(cx - s * 0.1, cy - s * 0.12, s * 0.12, s * 0.04, -0.2, 0, 7); x.fill(); }
  else if (id === 'plum') { x.fillStyle = '#8a2ad8'; x.strokeStyle = O; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy + s * 0.05, s * 0.3, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#5a0a9a'; x.lineWidth = s * 0.03; x.beginPath(); x.arc(cx + s * 0.05, cy + s * 0.05, s * 0.22, -1.2, 1.2); x.stroke();
    x.fillStyle = '#3ac84a'; x.strokeStyle = O; x.lineWidth = lw; x.beginPath(); x.ellipse(cx + s * 0.12, cy - s * 0.28, s * 0.14, s * 0.06, -0.5, 0, 7); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - s * 0.12, cy - s * 0.06, s * 0.06, s * 0.1, 0.4, 0, 7); x.fill(); }
  x.restore(); }
const fmt = (n) => Math.round(n).toLocaleString('en-US');
// the hero reel screen (landscape, e.g. 1040 x 800): header, 3 classic reels with a payline, bottom bar CREDITS / BET / WIN.
// spin: reels blurred, scrolling with k; win: payline lit, big WIN banner and amount; stops = strip index on the payline per reel.
export function drawReels(x, W, H, { spin = false, k = 0, win = false, credits = 1250, bet = 5, amount, stops, title = 'LUCKY STAR 7s', c1 = '#c4102a', c2 = '#ffb81a' } = {}) {
  const u = W / 1040; stops = stops || (win ? [0, 10, 0] : [3, 7, 1]); amount = amount ?? 1000;
  x.save(); const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, shade(c1, 0.55)); bg.addColorStop(0.5, c1); bg.addColorStop(1, shade(c1, 0.4)); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // rays behind the reels
  x.save(); x.translate(W / 2, H * 0.46); for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.fillStyle = i % 2 ? 'rgba(255,220,120,.10)' : 'rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.13); x.lineTo(W, W * 0.13); x.fill(); } x.restore();
  // header
  const hh = H * 0.15; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, W, hh); otext(x, title, W / 2, hh * 0.54, W * 0.8, hh * 0.72, c2, '#1a0a12', 14 * u);
  for (let i = 0; i < 22; i++) { x.fillStyle = i % 2 ? '#fff2b0' : c2; x.beginPath(); x.arc((i + 0.5) * W / 22, hh, 7 * u, 0, 7); x.fill(); }
  // reel windows
  const top = hh + H * 0.04, rh = H * 0.6, gap = W * 0.03, rw = (W - gap * 4) / 3, s = rh / 2.1;
  x.fillStyle = '#1a0a12'; rr(x, gap * 0.5, top - 12 * u, W - gap, rh + 24 * u, 22 * u); x.fill(); x.fillStyle = c2; rr(x, gap * 0.5 + 6 * u, top - 6 * u, W - gap - 12 * u, rh + 12 * u, 18 * u); x.fill();
  for (let i = 0; i < 3; i++) { const rx = gap + i * (rw + gap);
    x.save(); rr(x, rx, top, rw, rh, 14 * u); x.clip();
    const g = x.createLinearGradient(0, top, 0, top + rh); g.addColorStop(0, '#9a9488'); g.addColorStop(0.18, '#f4efe2'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(0.82, '#f4efe2'); g.addColorStop(1, '#9a9488'); x.fillStyle = g; x.fillRect(rx, top, rw, rh);
    const pos = stops[i] + (spin ? k * (14 + i * 5) + i * 0.37 : 0), base = Math.floor(pos), fr = pos - base;
    for (let j = -2; j <= 2; j++) { const id = STRIP[((base + j) % STRIP.length + STRIP.length) % STRIP.length], cy = top + rh / 2 + (j - fr) * s * 1.0;
      if (spin) { x.globalAlpha = 0.22; for (let q = -3; q <= 3; q++) drawSym(x, id, rx + rw / 2, cy + q * s * 0.09, s * 0.82); x.globalAlpha = 1; }
      else drawSym(x, id, rx + rw / 2, cy, s * 0.82); }
    if (spin) { x.fillStyle = 'rgba(255,255,255,.28)'; for (let q = 0; q < 6; q++) x.fillRect(rx + rw * (0.12 + q * 0.15), top, rw * 0.03, rh); }
    const sh = x.createLinearGradient(0, top, 0, top + rh); sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(0.22, 'rgba(0,0,0,0)'); sh.addColorStop(0.78, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = sh; x.fillRect(rx, top, rw, rh);
    x.restore(); x.strokeStyle = '#1a0a12'; x.lineWidth = 6 * u; rr(x, rx, top, rw, rh, 14 * u); x.stroke(); }
  // payline
  const py = top + rh / 2; x.strokeStyle = win ? '#fff25a' : 'rgba(232,16,42,.85)'; x.lineWidth = (win ? 12 : 6) * u; if (win) { x.shadowColor = '#ffe25a'; x.shadowBlur = 30 * u; }
  x.beginPath(); x.moveTo(gap * 0.6, py); x.lineTo(W - gap * 0.6, py); x.stroke(); x.shadowBlur = 0;
  for (const sx of [-1, 1]) { const ax = sx < 0 ? 4 * u : W - 4 * u; x.fillStyle = win ? '#fff25a' : '#e8102a'; x.beginPath(); x.moveTo(ax, py - 22 * u); x.lineTo(ax - sx * 26 * u, py); x.lineTo(ax, py + 22 * u); x.fill(); }
  // bottom bar
  const by = top + rh + 18 * u, bh = H - by; x.fillStyle = '#0c0610'; x.fillRect(0, by, W, bh); x.fillStyle = c2; x.fillRect(0, by, W, 5 * u);
  const cell = (lab, val, cx, w, col) => { ctext(x, lab, cx, by + bh * 0.3, w, bh * 0.26, '#c8b8d8', 700); ctext(x, val, cx, by + bh * 0.68, w, bh * 0.44, col); };
  cell('CREDITS', fmt(credits), W * 0.24, W * 0.4, '#ffe25a'); cell('BET', fmt(bet), W * 0.55, W * 0.18, '#ffffff'); cell('WIN', win ? fmt(amount) : '0', W * 0.82, W * 0.3, win ? '#3aff7a' : '#ffffff');
  // WIN banner
  if (win) { const cy = top + rh * 0.5; x.save(); x.translate(W / 2, cy); x.rotate(-0.06);
    x.fillStyle = 'rgba(20,0,10,.55)'; rr(x, -W * 0.44, -rh * 0.26, W * 0.88, rh * 0.52, 30 * u); x.fill();
    const bgW = x.createLinearGradient(0, -rh * 0.24, 0, rh * 0.24); bgW.addColorStop(0, '#ffe25a'); bgW.addColorStop(1, '#ff8a1a'); x.fillStyle = bgW; rr(x, -W * 0.42, -rh * 0.24, W * 0.84, rh * 0.48, 26 * u); x.fill(); x.strokeStyle = '#1a0a12'; x.lineWidth = 8 * u; x.stroke();
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; x.fillStyle = i % 2 ? '#ffffff' : '#e8102a'; x.beginPath(); x.arc(Math.cos(a) * W * 0.4, Math.sin(a) * rh * 0.22, 7 * u, 0, 7); x.fill(); }
    otext(x, 'WIN!', 0, -rh * 0.07, W * 0.7, rh * 0.3, '#e8102a', '#ffffff', 16 * u); otext(x, fmt(amount) + ' CREDITS', 0, rh * 0.15, W * 0.74, rh * 0.13, '#1a0a12', '#ffffff', 8 * u); x.restore(); }
  x.restore(); }
// LED credit meter (512 x 96): CREDIT / BET / PAID in red seven-segment style
export function drawMeter(x, W, H, { credits = 1250, bet = 5, win = 0 } = {}) { const u = W / 512; x.fillStyle = '#0a0406'; x.fillRect(0, 0, W, H);
  const seg = (t, cx, w, lab) => { ctext(x, lab, cx, H * 0.2, w, H * 0.2, '#ff8a6a', 700); x.save(); x.shadowColor = '#ff2a1a'; x.shadowBlur = 10 * u; ctext(x, t, cx, H * 0.64, w, H * 0.56, '#ff3a26'); x.restore(); };
  x.fillStyle = 'rgba(255,40,30,.08)'; for (let i = 0; i < W; i += 6 * u) x.fillRect(i, 0, 2 * u, H);
  seg(String(Math.round(credits)).padStart(5, '0'), W * 0.22, W * 0.36, 'CREDIT'); seg(String(bet), W * 0.55, W * 0.14, 'BET'); seg(String(Math.round(win)).padStart(4, '0'), W * 0.82, W * 0.28, 'PAID');
  x.strokeStyle = '#3a2a2a'; x.lineWidth = 4 * u; x.strokeRect(2 * u, 2 * u, W - 4 * u, H - 4 * u); }
// top-glass art (512 x 320): sunburst, bulb border, title, three symbols
function drawTopGlass(x, W, H, th) { const g = x.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, W * 0.6); g.addColorStop(0, shade(th.c2, 1.1)); g.addColorStop(0.45, th.c1); g.addColorStop(1, shade(th.c1, 0.4)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H * 0.6); for (let i = 0; i < 20; i++) { x.rotate(Math.PI / 10); x.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.16); x.lineTo(W, W * 0.16); x.fill(); } x.restore();
  for (let i = 0; i < 16; i++) for (const yy of [12, H - 12]) { x.fillStyle = (i % 2) ? '#fff6c8' : th.c2; x.beginPath(); x.arc(14 + i * (W - 28) / 15, yy, 7, 0, 7); x.fill(); }
  for (let i = 1; i < 9; i++) for (const xx of [12, W - 12]) { x.fillStyle = (i % 2) ? '#fff6c8' : th.c2; x.beginPath(); x.arc(xx, 12 + i * (H - 24) / 9, 7, 0, 7); x.fill(); }
  const words = th.name.split(' '); if (words.length > 1 && th.name.length > 10) { otext(x, words.slice(0, -1).join(' '), W / 2, H * 0.24, W * 0.84, H * 0.22, '#ffffff', '#1a0a12', 10); otext(x, words[words.length - 1], W / 2, H * 0.48, W * 0.84, H * 0.26, th.c2, '#1a0a12', 12); }
  else otext(x, th.name, W / 2, H * 0.36, W * 0.86, H * 0.32, '#ffffff', '#1a0a12', 12);
  (th.syms || ['seven', 'seven', 'seven']).forEach((id, i) => drawSym(x, id, W * (0.3 + i * 0.2), H * 0.76, H * 0.3)); }
// base-door art (512 x 470): paytable on a dark panel
function drawDoor(x, W, H, th) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(th.c1, 0.5)); g.addColorStop(1, shade(th.c1, 0.25)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = th.c2; x.lineWidth = 8; x.strokeRect(14, 14, W - 28, H - 28); otext(x, 'PAYS', W / 2, 58, W * 0.5, 50, th.c2, '#1a0a12', 8);
  const rows = [[['seven', 'seven', 'seven'], '1000'], [['bar3', 'bar3', 'bar3'], '200'], [['bar', 'bar', 'bar'], '50'], [['cherry', 'cherry', 'cherry'], '20']];
  rows.forEach(([ss, v], j) => { const y = 120 + j * 86; ss.forEach((id, i) => drawSym(x, id, 70 + i * 74, y, 64)); ctext(x, v, W * 0.8, y, W * 0.3, 46, '#ffffff'); }); }
// round topper face (256 x 256)
function drawTopper(x, W, H, th) { const g = x.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W / 2); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, th.c2); g.addColorStop(1, th.c1); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -24); x.lineTo(W, 24); x.fill(); } x.restore();
  drawSym(x, th.topSym || 'seven', W / 2, H * 0.44, W * 0.5); otext(x, th.top || 'LUCKY', W / 2, H * 0.8, W * 0.7, H * 0.16, '#ffffff', '#1a0a12', 8); }
// neon lettering on a transparent canvas: white-hot core, coloured tube, glow
function drawNeon(x, W, H, t, col, fs = H * 0.6, font = 'Poppins', wt = 800) { x.clearRect(0, 0, W, H); x.font = `${wt} ${fs}px ${font}`; while (x.measureText(t).width > W * 0.92 && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px ${font}`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.shadowColor = col; x.shadowBlur = fs * 0.35; x.strokeStyle = col; x.lineWidth = fs * 0.1; x.strokeText(t, W / 2, H / 2); x.strokeText(t, W / 2, H / 2);
  x.shadowBlur = fs * 0.12; x.strokeStyle = shade(col, 1.0, 120); x.lineWidth = fs * 0.045; x.strokeText(t, W / 2, H / 2); x.shadowBlur = 0; }

// ---------------- machine themes ----------------
const HERO = { name: 'LUCKY STAR 7s', c1: '#c4102a', c2: '#ffb81a', body: '#6a0a1e', trim: '#e8b23a', top: 'LUCKY', topSym: 'seven', syms: ['seven', 'seven', 'seven'] };
const THEMES = [
  { name: 'DIAMOND RUSH', c1: '#1a4ad8', c2: '#5ae8ff', body: '#1a2a5a', trim: '#c8d8f0', top: 'RUSH', topSym: 'bell', syms: ['bar3', 'seven', 'bar3'] },
  { name: 'CHERRY BLAST', c1: '#d81a7a', c2: '#ffd23a', body: '#4a0a2a', trim: '#ffb8d8', top: 'BLAST', topSym: 'cherry', syms: ['cherry', 'cherry', 'cherry'] },
  { name: 'GOLD BAR BONANZA', c1: '#b8780a', c2: '#ffe25a', body: '#3a2a10', trim: '#ffe28a', top: 'GOLD', topSym: 'bar3', syms: ['bar', 'bar2', 'bar3'] },
  { name: 'WILD BELLS', c1: '#1a9a4a', c2: '#ffe25a', body: '#0a3a24', trim: '#b8f0c8', top: 'WILD', topSym: 'bell', syms: ['bell', 'bell', 'bell'] },
  { name: 'STAR SPIN', c1: '#7a2ad8', c2: '#ffb8ff', body: '#2a1050', trim: '#e0c8ff', top: 'SPIN', topSym: 'plum', syms: ['plum', 'seven', 'plum'] },
  { name: 'FIRE 7s', c1: '#ff5a1a', c2: '#ffe25a', body: '#4a1a0a', trim: '#ffc88a', top: 'FIRE', topSym: 'seven', syms: ['seven', 'seven', 'seven'] },
  { name: 'RUBY REELS', c1: '#e8102a', c2: '#ffffff', body: '#3a0a14', trim: '#ffb0b8', top: 'RUBY', topSym: 'cherry', syms: ['cherry', 'bar', 'cherry'] },
  { name: 'LEMON DROP', c1: '#e8b80a', c2: '#3aff8a', body: '#3a3a0a', trim: '#fff0a0', top: 'DROP', topSym: 'lemon', syms: ['lemon', 'lemon', 'lemon'] },
];

// ---------------- the slot machine ----------------
const MAT = {}; const PULSE = [];   // PULSE: { m, ph, base } smooth topper pulses driven by U.tick
const TM = {};
function themeMats(th) { if (TM[th.name]) return TM[th.name]; const o = {};
  o.body = std(th.body, { roughness: 0.32, metalness: 0.3 }); o.body2 = std(shade(th.body, 1.35), { roughness: 0.35, metalness: 0.25 }); o.trim = std(th.trim, { roughness: 0.25, metalness: 0.7 });
  const basic = (draw, w, h) => new THREE.MeshBasicMaterial({ map: canvasTex(w, h, draw), toneMapped: false, color: '#f0f0f0' });
  o.top = basic((x, W, H) => drawTopGlass(x, W, H, th), 512, 320); o.door = new THREE.MeshStandardMaterial({ map: canvasTex(512, 470, (x, W, H) => drawDoor(x, W, H, th)), roughness: 0.3, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 });
  o.door.emissiveMap = o.door.map; o.door.emissiveIntensity = 0.55; o.door.emissive.set('#ffffff');
  o.topper = basic((x, W, H) => drawTopper(x, W, H, th), 256, 256);
  o.bulbA = glowMat(th.c2, 1.6); o.bulbB = glowMat('#fff6d8', 1.6); PULSE.push({ m: o.bulbA, ph: 0 }, { m: o.bulbB, ph: Math.PI });
  o.side = glowMat(th.c1, 1.4); PULSE.push({ m: o.side, ph: th.name.length * 0.7, slow: 1 });
  o.signFace = basic((x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(th.c1, 1.1)); g.addColorStop(1, shade(th.c1, 0.55)); x.fillStyle = g; x.fillRect(0, 0, W, H); otext(x, th.name, W / 2, H / 2, W * 0.9, H * 0.6, '#ffffff', '#1a0a12', 8); x.strokeStyle = th.c2; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8); }, 512, 128);
  return (TM[th.name] = o); }
const BTN = [['BET 1', '#3a8aff'], ['MAX BET', '#ff3a3a'], ['LINES', '#3ae86a'], ['CASH OUT', '#ffd23a']];
function machine(p, x, z, ry, th, o = {}) { const hero = !!o.hero, M = grp(p, x, 0, z, ry), m = themeMats(th), seed = o.seed || 1, r = rng(seed); M.userData.name = hero ? 'heroSlot' : 'slot';
  const chrome = MAT.chrome, blk = MAT.blk;
  // plinth, base cabinet, chrome corner strips, door art in a chrome frame, coin tray, lock
  box(0.6, 0.07, 0.46, blk, 0, 0.035, -0.02, M, 0.01);
  box(0.68, 0.76, 0.54, m.body, 0, 0.45, 0, M, 0.025);
  for (const sx of [-1, 1]) box(0.03, 0.76, 0.03, chrome, sx * 0.335, 0.45, 0.262, M, 0.008);
  noInk(plane(0.5, 0.4, m.door, 0, 0.5, 0.272, M));
  box(0.54, 0.024, 0.02, chrome, 0, 0.712, 0.275, M, 0.006); box(0.54, 0.024, 0.02, chrome, 0, 0.288, 0.275, M, 0.006); for (const sx of [-1, 1]) box(0.024, 0.44, 0.02, chrome, sx * 0.258, 0.5, 0.275, M, 0.006);
  box(0.44, 0.07, 0.12, chrome, 0, 0.15, 0.31, M, 0.015); box(0.38, 0.03, 0.09, blk, 0, 0.18, 0.318, M, 0.008);
  cyl(0.013, 0.013, 0.012, chrome, 0.21, 0.765, 0.276, M, 12).rotation.x = Math.PI / 2;
  // slanted button deck (front edge lowered)
  const Dk = grp(M, 0, 0.845, 0.25); Dk.rotation.x = 0.2;
  box(0.7, 0.07, 0.23, m.body2, 0, 0, 0.08, Dk, 0.02); box(0.7, 0.022, 0.022, chrome, 0, -0.012, 0.195, Dk, 0.006);
  BTN.forEach(([lab, c], i) => { const bx = -0.28 + i * 0.1; const bm = MAT['btn' + i] || (MAT['btn' + i] = glowMat(c, 0.9)); box(0.08, 0.024, 0.052, chrome, bx, 0.037, 0.085, Dk, 0.006); box(0.07, 0.022, 0.044, bm, bx, 0.05, 0.085, Dk, 0.008);
    if (hero) { const lt = noInk(plane(0.064, 0.038, new THREE.MeshBasicMaterial({ map: canvasTex(160, 96, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); ctext(x, lab, W / 2, H / 2, W * 0.9, 40, '#1a0a12'); }), toneMapped: false }), bx, 0.0615, 0.085, Dk)); lt.rotation.x = -Math.PI / 2; } });
  const spinG = grp(Dk, 0.215, 0.066, 0.085); box(0.16, 0.026, 0.1, chrome, 0.215, 0.04, 0.085, Dk, 0.01);
  const spinCap = box(hero ? 0.134 : 0.12, 0.046, hero ? 0.078 : 0.07, hero ? (MAT.spinHero || (MAT.spinHero = glowMat('#ff2a1a', 1.25))) : (MAT.spin || (MAT.spin = glowMat('#ff3a1a', 1.0))), 0, 0, 0, spinG, 0.018);
  { const lt = noInk(plane(hero ? 0.11 : 0.1, hero ? 0.058 : 0.052, MAT.spinLabel || (MAT.spinLabel = new THREE.MeshBasicMaterial({ map: canvasTex(256, 136, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff6a3a'); g.addColorStop(1, '#e8101a'); x.fillStyle = g; rr(x, 0, 0, W, H, 30); x.fill(); otext(x, 'SPIN', W / 2, H / 2 + 4, W * 0.82, 92, '#fff6c8', '#6a0a0a', 12); }), toneMapped: false, transparent: true, alphaTest: 0.5 })), 0, 0.0235, 0, spinG)); lt.rotation.x = -Math.PI / 2; }
  // meter riser
  box(0.68, 0.22, 0.48, m.body, 0, 0.94, -0.03, M, 0.02);
  let meter = null; if (hero) { meter = liveScreen(0.44, 0.083, 512, 96, (x, W, H) => drawMeter(x, W, H)); meter.mesh.position.set(0, 0.965, 0.212); M.add(meter.mesh); }
  else noInk(plane(0.4, 0.075, MAT.meter || (MAT.meter = new THREE.MeshBasicMaterial({ map: canvasTex(512, 96, (x, W, H) => drawMeter(x, W, H, { credits: 340, bet: 3, win: 0 })), toneMapped: false })), 0, 0.965, 0.212, M));
  for (const sx of [-1, 1]) { const sp = cyl(0.03, 0.03, 0.01, MAT.grille, sx * 0.27, 0.965, 0.212, M, 16); sp.rotation.x = Math.PI / 2; }
  // screen housing + tilted reel screen in a chrome bezel with a payout-glow frame
  box(0.68, 0.62, 0.46, m.body, 0, 1.35, -0.06, M, 0.025);
  const S = grp(M, 0, 1.36, 0.215); S.rotation.x = -0.1;
  box(0.64, 0.54, 0.05, blk, 0, 0, -0.03, S, 0.012);
  for (const sy of [-1, 1]) box(0.58, 0.03, 0.022, chrome, 0, sy * 0.215, 0.0, S, 0.006); for (const sx of [-1, 1]) box(0.03, 0.46, 0.022, chrome, sx * 0.275, 0, 0, S, 0.006);
  const gb = hero ? new THREE.MeshStandardMaterial({ color: '#ffc83a', emissive: '#ffb81a', emissiveIntensity: 0.5, roughness: 0.3 }) : m.trim;
  for (const sy of [-1, 1]) noInk(box(0.62, 0.014, 0.014, gb, 0, sy * 0.238, -0.004, S, 0)); for (const sx of [-1, 1]) noInk(box(0.014, 0.49, 0.014, gb, sx * 0.297, 0, -0.004, S, 0));
  let screen = null;
  if (hero) { screen = liveScreen(0.52, 0.4, 1040, 800, (x, W, H) => drawReels(x, W, H, { title: th.name, c1: th.c1, c2: th.c2 })); screen.mesh.position.z = 0.006; S.add(screen.mesh); }
  else { const st = [Math.floor(r() * 16), Math.floor(r() * 16), Math.floor(r() * 16)]; noInk(plane(0.52, 0.4, new THREE.MeshBasicMaterial({ map: canvasTex(320, 246, (x, W, H) => drawReels(x, W, H, { title: th.name, c1: th.c1, c2: th.c2, stops: st, credits: Math.floor(r() * 900 + 40), bet: 1 + Math.floor(r() * 5) })), toneMapped: false, color: '#e8e8e8' }), 0, 0, 0.006, S)); }
  // front corner light bars (smooth pulse; on the hero they swell with glow())
  const barM = hero ? new THREE.MeshStandardMaterial({ color: th.c1, emissive: th.c1, emissiveIntensity: 1.2, roughness: 0.4 }) : m.side;
  for (const sx of [-1, 1]) noInk(cyl(0.013, 0.013, 0.82, barM, sx * 0.345, 1.25, 0.19, M, 10));
  // top box with lit glass art
  box(0.66, 0.42, 0.44, m.body, 0, 1.87, -0.08, M, 0.025); noInk(plane(0.58, 0.34, m.top, 0, 1.87, 0.142, M));
  box(0.68, 0.03, 0.03, chrome, 0, 2.075, 0.13, M, 0.008); box(0.68, 0.03, 0.03, m.trim, 0, 1.665, 0.17, M, 0.008);
  // topper: round lit sign with a bulb ring, or a name-sign box
  const kind = o.topper || (hero ? 'round' : ['round', 'sign', 'round', 'crown'][seed % 4]);
  if (kind === 'round' || kind === 'crown') { box(0.09, 0.12, 0.06, chrome, 0, 2.13, -0.08, M, 0.01); const d = cyl(0.21, 0.21, 0.06, m.body, 0, 2.36, -0.08, M, 36); d.rotation.x = Math.PI / 2;
    const f = noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.185, 40), m.topper), 0, 2.36, -0.048, M)); f.castShadow = false;
    const bg = MAT.bulbGeo || (MAT.bulbGeo = new THREE.SphereGeometry(0.014, 10, 8)); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; const b = new THREE.Mesh(bg, i % 2 ? m.bulbA : m.bulbB); b.position.set(Math.cos(a) * 0.2, 2.36 + Math.sin(a) * 0.2, -0.045); b.userData.noInk = true; M.add(b); }
    if (kind === 'crown') for (let i = 0; i < 5; i++) { const cx = -0.16 + i * 0.08; const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), m.trim), cx, 2.6 - Math.abs(i - 2) * 0.02, -0.08, M); c.castShadow = false; } }
  else { box(0.62, 0.2, 0.2, m.body, 0, 2.19, -0.1, M, 0.02); noInk(plane(0.58, 0.15, m.signFace, 0, 2.19, 0.002, M)); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(MAT.bulbGeo || (MAT.bulbGeo = new THREE.SphereGeometry(0.014, 10, 8)), i % 2 ? m.bulbA : m.bulbB); b.position.set(-0.28 + i * 0.07, 2.3, 0.0); b.userData.noInk = true; M.add(b); } }
  // candle (tower light) at the back corner
  { const cx = 0.25, cz = -0.22; cyl(0.03, 0.034, 0.04, chrome, cx, 2.1, cz, M, 14); cyl(0.026, 0.026, 0.07, MAT.candleR, cx, 2.155, cz, M, 14).userData.noInk = true; cyl(0.026, 0.026, 0.06, MAT.candleW, cx, 2.22, cz, M, 14).userData.noInk = true; sph(0.026, chrome, cx, 2.255, cz, M, 12, 6); }
  if (hero) { const sideM = new THREE.MeshStandardMaterial({ map: canvasTex(300, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shade(th.c1, 0.6)); gr.addColorStop(1, shade(th.c1, 0.3)); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#ff8a1a' : '#ffd23a'; x.beginPath(); x.moveTo(0, H - i * 22); x.quadraticCurveTo(W * 0.5, H - 200 - i * 40, W, H - i * 22); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }
      x.save(); x.translate(W / 2, H * 0.42); x.rotate(-Math.PI / 2); otext(x, th.name, 0, 0, H * 0.7, W * 0.46, th.c2, '#1a0a12', 12); x.restore(); drawSym(x, 'seven', W / 2, H * 0.1, W * 0.6);
      x.strokeStyle = th.c2; x.lineWidth = 10; x.strokeRect(8, 8, W - 16, H - 16); }), roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.4 }); sideM.emissiveMap = sideM.map;
    const sp = noInk(plane(0.46, 1.9, sideM, 0.342, 1.1, -0.04, M, Math.PI / 2)); sp.scale.x = 1; }
  M.userData.theme = th;
  if (hero) { const U = M.userData; U.screen = screen; U.meter = meter; U.spin = spinCap; U.spinGroup = spinG;
    const gl = new THREE.PointLight('#ffb84a', 0, 2.2, 1.6); gl.position.set(0, 1.25, 0.7); M.add(gl); U.glowLight = gl;
    U.press = (k) => { spinG.position.y = 0.066 - 0.024 * Math.max(0, Math.min(1, k)); };
    U.glow = (k) => { k = Math.max(0, Math.min(1, k)); gb.emissiveIntensity = 0.5 + 2.6 * k; barM.emissiveIntensity = 1.2 + 2.2 * k; gl.intensity = 2.2 * k; }; }
  return M; }
// a chrome slot stool with a tufted red seat and a low curved back (back toward +z of its group); seat top at y SEAT
const SEAT = 0.66;
function stool(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry), ch = MAT.chrome; cyl(0.23, 0.25, 0.035, ch, 0, 0.018, 0, g, 28); cyl(0.034, 0.034, 0.58, ch, 0, 0.32, 0, g, 14);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.011, 8, 28), ch), 0, 0.3, 0, g); ring.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const a = i * 2.09; const s = box(0.16, 0.012, 0.012, ch, Math.cos(a) * 0.09, 0.3, Math.sin(a) * 0.09, g, 0); s.rotation.y = -a; }
  cyl(0.2, 0.19, 0.1, MAT.seat, 0, SEAT - 0.05, 0, g, 28); cyl(0.205, 0.205, 0.02, ch, 0, SEAT - 0.1, 0, g, 28);
  const bk = add(new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.16, 18, 1, true, -1.0, 2.0), MAT.seat), 0, SEAT + 0.17, 0, g); bk.material.side = THREE.DoubleSide;
  for (const a of [-0.9, 0.9]) cyl(0.012, 0.012, 0.18, ch, Math.sin(a) * 0.2, SEAT + 0.04, Math.cos(a) * 0.2, g, 8);
  g.traverse(o => (o.userData.noCheck = true)); return g; }

// ---------------- floor furniture ----------------
function chandelier(set, p, x, y, z, s = 1) { const g = grp(p, x, y, z); g.scale.setScalar(s); const brass = MAT.brass;
  cyl(0.02, 0.02, 0.9, brass, 0, 0.45, 0, g, 8); cyl(0.1, 0.05, 0.12, brass, 0, 0.0, 0, g, 16); sph(0.07, brass, 0, -0.42, 0, g, 14, 10);
  const tiers = [[0.62, -0.08, 26], [0.45, -0.22, 20], [0.27, -0.34, 14]];
  const cg = MAT.crystalGeo || (MAT.crystalGeo = new THREE.OctahedronGeometry(0.028, 0)); let n = 0; tiers.forEach(([R, ty, k]) => (n += k * 2));
  const inst = new THREE.InstancedMesh(cg, MAT.crystal, n); inst.userData.noInk = true; inst.castShadow = false; const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1.8, 1); let i = 0;
  for (const [R, ty, k] of tiers) { const ring = add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.014, 6, 40), brass), 0, ty, 0, g); ring.rotation.x = Math.PI / 2; ring.castShadow = false;
    for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; const arm = box(R, 0.014, 0.014, brass, Math.cos(a) * R / 2, ty + 0.02, Math.sin(a) * R / 2, g, 0); arm.rotation.y = -a; arm.castShadow = false; }
    for (let j = 0; j < k; j++) { const a = j / k * Math.PI * 2; for (const dy of [-0.05, -0.12]) { mm.compose(new THREE.Vector3(Math.cos(a + (dy < -0.1 ? Math.PI / k : 0)) * R, ty + dy, Math.sin(a + (dy < -0.1 ? Math.PI / k : 0)) * R), q, sc); inst.setMatrixAt(i++, mm); } }
    const nb = Math.round(k / 2); for (let j = 0; j < nb; j++) { const a = j / nb * Math.PI * 2; cyl(0.012, 0.012, 0.06, MAT.cream, Math.cos(a) * R, ty + 0.045, Math.sin(a) * R, g, 6).castShadow = false; const b = sph(0.022, MAT.flame, Math.cos(a) * R, ty + 0.09, Math.sin(a) * R, g, 8, 6); b.userData.noInk = true; b.castShadow = false; } }
  g.add(inst); pointLight(set, '#ffe2b0', 1.25, 7.5, x, y - 0.25, z, p, 'fixed'); return g; }
function stanchion(p, x, z) { const b = MAT.brass; cyl(0.15, 0.16, 0.03, b, x, 0.015, z, p, 20); cyl(0.022, 0.022, 0.92, b, x, 0.48, z, p, 10); sph(0.042, b, x, 0.96, z, p, 12, 8); cyl(0.03, 0.03, 0.03, b, x, 0.9, z, p, 10); }
function rope(p, a, b) { const pts = cat([a[0], 0.88, a[1]], [b[0], 0.88, b[1]], 0.16, 14); const t = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 8, false), MAT.velvet), 0, 0, 0, p); t.castShadow = false; }
function ropeLine(p, x, zs) { zs.forEach((z, i) => { stanchion(p, x, z); if (i && zs[i] - zs[i - 1] < 2.0) rope(p, [x, zs[i - 1]], [x, z]); }); }
function dome(p, x, y, z, big = false) { const g = grp(p, x, y, z); const r = big ? 0.15 : 0.13; cyl(r + 0.035, r + 0.035, 0.05, MAT.blkG, 0, -0.025, 0, g, 24);
  add(new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MAT.dome), 0, -0.05, 0, g);
  const led = sph(0.008, MAT.led, r * 0.7, -0.05 - r * 0.35, 0, g, 8, 6); led.userData.noInk = true; return g; }
function barStool(p, x, z) { const g = grp(p, x, 0, z); const ch = MAT.chrome; cyl(0.2, 0.22, 0.03, ch, 0, 0.015, 0, g, 18); cyl(0.03, 0.03, 0.72, ch, 0, 0.39, 0, g, 10);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 6, 20), ch), 0, 0.32, 0, g); ring.rotation.x = Math.PI / 2; cyl(0.19, 0.18, 0.09, MAT.seat, 0, 0.77, 0, g, 18); g.traverse(o => (o.userData.noCheck = true)); return g; }
function chipStack(p, x, y, z, col, n) { for (let i = 0; i < n; i++) { const c = cyl(0.02, 0.02, 0.0045, MAT['chip' + col], x, y + 0.0025 + i * 0.0048, z, p, 12); c.castShadow = false; c.userData.noInk = true; } }
function roulette(set, p, x, z) { const g = grp(p, x, 0, z), wood = MAT.wood;
  for (const dz of [-0.75, 0.75]) box(0.7, 0.72, 0.5, wood, 0, 0.36, dz, g, 0.02);
  box(1.24, 0.08, 2.5, wood, 0, 0.8, 0, g, 0.03); box(1.3, 0.06, 2.56, MAT.rail, 0, 0.86, 0, g, 0.03);
  const felt = noInk(plane(1.1, 1.55, std('#ffffff', { map: canvasTex(512, 720, (x, W, H) => { x.fillStyle = '#0e7a3a'; x.fillRect(0, 0, W, H); const cw = W * 0.6 / 3, ch = H * 0.86 / 13, x0 = W * 0.2, y0 = H * 0.04;
      x.fillStyle = '#0e9a4a'; x.fillRect(x0, y0, cw * 3, ch); ctext(x, '0', x0 + cw * 1.5, y0 + ch / 2, cw, ch * 0.7, '#ffffff');
      const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
      for (let n = 1; n <= 36; n++) { const c = (n - 1) % 3, rr_ = Math.floor((n - 1) / 3) + 1, X = x0 + c * cw, Y = y0 + rr_ * ch; x.fillStyle = RED.has(n) ? '#d8102a' : '#14141c'; x.beginPath(); x.ellipse(X + cw / 2, Y + ch / 2, cw * 0.34, ch * 0.4, 0, 0, 7); x.fill(); ctext(x, String(n), X + cw / 2, Y + ch / 2 + 1, cw * 0.6, ch * 0.5, '#ffffff'); }
      x.strokeStyle = '#ffffff'; x.lineWidth = 3; for (let c = 0; c <= 3; c++) { x.beginPath(); x.moveTo(x0 + c * cw, y0); x.lineTo(x0 + c * cw, y0 + 13 * ch); x.stroke(); } for (let rr_ = 0; rr_ <= 13; rr_++) { x.beginPath(); x.moveTo(x0, y0 + rr_ * ch); x.lineTo(x0 + 3 * cw, y0 + rr_ * ch); x.stroke(); }
      const sw = W * 0.15; ['1-18', 'EVEN', 'RED', 'BLACK', 'ODD', '19-36'].forEach((t, i) => { const Y = y0 + ch + i * ch * 2; x.strokeRect(x0 - sw, Y, sw, ch * 2); if (t === 'RED' || t === 'BLACK') { x.fillStyle = t === 'RED' ? '#d8102a' : '#14141c'; x.beginPath(); x.moveTo(x0 - sw / 2, Y + ch * 0.4); x.lineTo(x0 - sw * 0.15, Y + ch); x.lineTo(x0 - sw / 2, Y + ch * 1.6); x.lineTo(x0 - sw * 0.85, Y + ch); x.fill(); } else { x.save(); x.translate(x0 - sw / 2, Y + ch); x.rotate(-Math.PI / 2); ctext(x, t, 0, 0, ch * 1.7, sw * 0.5, '#ffffff'); x.restore(); } });
      ['1st 12', '2nd 12', '3rd 12'].forEach((t, i) => { const Y = y0 + ch + i * ch * 4; x.strokeRect(x0 - sw * 2, Y, sw, ch * 4); x.save(); x.translate(x0 - sw * 1.5, Y + ch * 2); x.rotate(-Math.PI / 2); ctext(x, t, 0, 0, ch * 3, sw * 0.5, '#ffffff'); x.restore(); }); }), roughness: 0.95 }), 0, 0.891, -0.35, g)); felt.rotation.x = -Math.PI / 2;
  // wheel at the +z end
  const wz = 0.82; cyl(0.42, 0.4, 0.1, wood, 0, 0.93, wz, g, 36); const wt = noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (x, W, H) => { const c = W / 2; x.fillStyle = '#5a2a10'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 37; i++) { const a0 = i / 37 * Math.PI * 2, a1 = (i + 1) / 37 * Math.PI * 2; x.fillStyle = i === 0 ? '#0e9a4a' : i % 2 ? '#d8102a' : '#14141c'; x.beginPath(); x.moveTo(c, c); x.arc(c, c, W * 0.48, a0, a1); x.fill(); }
      x.fillStyle = '#c8a050'; x.beginPath(); x.arc(c, c, W * 0.36, 0, 7); x.fill(); x.fillStyle = '#7a4a1a'; x.beginPath(); x.arc(c, c, W * 0.3, 0, 7); x.fill(); x.strokeStyle = '#ffe28a'; x.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; x.beginPath(); x.moveTo(c, c); x.lineTo(c + Math.cos(a) * W * 0.3, c + Math.sin(a) * W * 0.3); x.stroke(); } }), roughness: 0.35, metalness: 0.2 })), 0, 0.982, wz, g)); wt.rotation.x = -Math.PI / 2;
  add(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 12), MAT.brass), 0, 1.04, wz, g); for (const ry of [0, Math.PI / 2]) { const b = box(0.2, 0.014, 0.014, MAT.brass, 0, 1.09, wz, g, 0); b.rotation.y = ry; }
  // chips on the layout
  const r = rng(77); for (let i = 0; i < 9; i++) chipStack(g, -0.3 + r() * 0.6, 0.892, -1.0 + r() * 1.2, ['R', 'B', 'G', 'Y', 'P'][i % 5], 2 + Math.floor(r() * 6));
  for (const dz of [-1.0, -0.3, 0.4]) stool(g, 0.95, dz, Math.PI / 2).scale.setScalar(0.92);
  return g; }
function blackjack(set, p, x, z, ry) { const g = grp(p, x, 0, z, ry), wood = MAT.wood;   // curved player side toward local +z, dealer at local z -0.45
  cyl(0.28, 0.34, 0.74, wood, 0, 0.37, 0.3, g, 20);
  add(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.07, 40, 1, false, -Math.PI / 2, Math.PI), wood), 0, 0.8, 0, g);
  box(2.0, 0.07, 0.12, wood, 0, 0.8, -0.04, g, 0.01);
  const railT = add(new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.055, 8, 40, Math.PI), MAT.rail), 0, 0.85, 0, g); railT.rotation.x = Math.PI / 2;
  const felt = noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.93, 40, Math.PI, Math.PI), std('#ffffff', { map: canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#1a6ad8'; x.fillRect(0, 0, W, H); const c = W / 2;
      x.strokeStyle = '#ffe28a'; x.lineWidth = 4; x.beginPath(); x.arc(c, c, W * 0.36, 0, Math.PI); x.stroke(); ctext(x, 'BLACKJACK PAYS 3 TO 2', c, c + W * 0.2, W * 0.6, 26, '#ffe28a'); ctext(x, 'DEALER MUST DRAW TO 16', c, c + W * 0.13, W * 0.5, 18, '#ffffff', 700);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (0.12 + i * 0.152); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.beginPath(); x.arc(c + Math.cos(a) * W * 0.42, c + Math.sin(a) * W * 0.42, 22, 0, 7); x.stroke(); } }), roughness: 0.95 })), 0, 0.838, 0, g)); felt.rotation.x = -Math.PI / 2;
  // dealer chip rack and a few cards
  box(0.5, 0.04, 0.14, MAT.blkG, 0, 0.86, 0.1, g, 0.01); ['R', 'B', 'G', 'Y', 'P', 'R', 'B'].forEach((c, i) => { const ch = cyl(0.019, 0.019, 0.12, MAT['chip' + c], -0.2 + i * 0.066, 0.885, 0.1, g, 10); ch.rotation.z = Math.PI / 2; ch.userData.noInk = true; });
  const cardM = MAT.card || (MAT.card = std('#ffffff', { map: canvasTex(64, 96, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#d8102a'; x.font = '800 40px Poppins'; x.fillText('A', 8, 42); x.beginPath(); x.arc(40, 66, 12, 0, 7); x.fill(); }), roughness: 0.6 }));
  const r = rng(51); for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.17); const cd = noInk(plane(0.06, 0.09, cardM, Math.cos(a) * 0.55 * (i % 2 ? 1 : -1) * 0.8, 0.842, Math.sin(a) * 0.55, g)); cd.rotation.x = -Math.PI / 2; cd.rotation.z = r() - 0.5; chipStack(g, Math.cos(a) * 0.72 * (i % 2 ? 1 : -1) * 0.8, 0.84, Math.sin(a) * 0.72, ['R', 'G', 'B', 'Y', 'P'][i], 3 + i); }
  for (let i = 0; i < 4; i++) { const a = Math.PI * (0.2 + i * 0.2); const s = stool(g, -Math.cos(a) * 1.35, Math.sin(a) * 1.35, Math.atan2(-Math.cos(a), Math.sin(a))); s.scale.setScalar(0.92); }
  return g; }
function pitLamp(set, p, x, z, len = 1.9) { const g = grp(p, x, 2.62, z); for (const dx of [-len / 2.6, len / 2.6]) cyl(0.008, 0.008, 3.6 - 2.62 - 0.1, MAT.brass, dx, (3.6 - 2.62) / 2 + 0.05, 0, g, 6).castShadow = false;
  box(len, 0.2, 0.7, MAT.rail, 0, 0, 0, g, 0.02); const face = MAT.pitFace || (MAT.pitFace = new THREE.MeshBasicMaterial({ map: canvasTex(512, 64, (x, W, H) => { x.fillStyle = '#8a0a1a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd86a'; x.fillRect(0, 4, W, 3); x.fillRect(0, H - 7, W, 3); ctext(x, 'RIVERBOAT  ROYALE', W / 2, H / 2 + 1, W * 0.8, 34, '#ffe28a'); }), toneMapped: false }));
  for (const sz of [-1, 1]) noInk(plane(len - 0.04, 0.15, face, 0, 0, sz * 0.352, g, sz < 0 ? Math.PI : 0)); noShadow(noInk(box(len - 0.1, 0.02, 0.6, MAT.lampPanel, 0, -0.105, 0, g, 0)));
  pointLight(set, '#fff0d4', 1.1, 4.0, x, 2.3, z, p, 'fixed'); return g; }

// ---------------- the casino ----------------
export function buildCasino(THREE_, set) { THREE = THREE_; for (const k in MAT) delete MAT[k]; for (const k in TM) delete TM[k]; PULSE.length = 0;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'casino'; const U = g.userData, P = Math.PI, Ht = 3.6, HV = 4.3, X0 = -11.5, X1 = 10, Z0 = -6, Z1 = 9.5, WX = 4.8, WA = 2.6, WB = 7.0;
  Object.assign(MAT, { chrome: std('#ece6dc', { metalness: 0.75, roughness: 0.22 }), blk: std('#16141c', { roughness: 0.4 }), blkG: std('#0c0c10', { roughness: 0.2, metalness: 0.3 }), brass: std('#e8b84a', { metalness: 0.85, roughness: 0.25 }),
    gold: std('#f2b632', { metalness: 0.6, roughness: 0.3 }), grille: std('#2a2a30', { roughness: 0.6 }), velvet: std('#c4102a', { roughness: 0.75 }), wood: std('#7a3a1a', { roughness: 0.4 }), rail: std('#1e1418', { roughness: 0.35 }), cream: std('#fff4e0', { roughness: 0.5 }),
    seat: std('#ffffff', { roughness: 0.45, map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#d0182a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.22)'; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(28 + i * 50, 28 + j * 50, 6, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 50, 0); x.lineTo(i * 50 + 50, H); x.stroke(); } }) }),
    dome: new THREE.MeshStandardMaterial({ color: '#1a1a22', roughness: 0.08, metalness: 0.5 }), led: glowMat('#ff2a1a', 2.0), flame: glowMat('#ffe6a8', 2.2), lampPanel: glowMat('#fff4dc', 1.6),
    crystal: new THREE.MeshStandardMaterial({ color: '#fff8f0', emissive: '#ffe2b8', emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.2 }),
    candleR: glowMat('#ff2a2a', 1.6), candleW: glowMat('#fff6e0', 1.4) });
  for (const k of ['chrome', 'brass', 'gold', 'dome', 'blkG']) MAT[k].userData.env = 0.3;   // page scales envMapIntensity by userData.env: keeps the day-sky env from turning chrome blue indoors
  for (const [k, c] of [['R', '#e8102a'], ['B', '#1a4ad8'], ['G', '#1a9a4a'], ['Y', '#ffd23a'], ['P', '#8a2ad8']]) MAT['chip' + k] = std(c, { roughness: 0.4 });
  const T = { carpet: carpetTex(), wall: damaskTex(), ceil: ceilTex() };

  // ---- shell: carpet, damask walls with a gold dado, plum ceiling
  tbox(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, T.carpet, 2.0, (X0 + X1) / 2, -0.1, (Z0 + Z1) / 2, g, { roughness: 0.92 });
  for (const [w, h, d, x, z] of [[X1 - X0 + 0.4, HV + 0.2, 0.2, (X0 + X1) / 2, Z0 - 0.1], [0.2, HV + 0.2, Z1 - Z0 + 0.4, X0 - 0.1, (Z0 + Z1) / 2], [0.2, HV + 0.2, Z1 - Z0 + 0.4, X1 + 0.1, (Z0 + Z1) / 2]]) tbox(w, h, d, T.wall, 1.6, x, h / 2 - 0.1, z, g, { roughness: 0.8 });
  // front wall (z = Z1) with the entrance opening x 3.2..6.4, y 0..3.0
  tbox(3.2 - X0, HV + 0.2, 0.2, T.wall, 1.6, (X0 + 3.2) / 2, HV / 2, Z1 + 0.1, g, { roughness: 0.8 }); tbox(X1 - 6.4, HV + 0.2, 0.2, T.wall, 1.6, (6.4 + X1) / 2, HV / 2, Z1 + 0.1, g, { roughness: 0.8 });
  tbox(3.2, HV - 3.0, 0.2, T.wall, 1.6, 4.8, (HV + 3.0) / 2, Z1 + 0.1, g, { roughness: 0.8 });
  tbox(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 0.4, T.ceil, 2.0, (X0 + X1) / 2, HV + 0.05, (Z0 + Z1) / 2, g, { roughness: 0.9 });     // vault ceiling (and everything above the drop)
  // the drop ceiling at Ht everywhere except the walkway vault
  tbox(WA - X0, 0.1, Z1 - Z0, T.ceil, 2.0, (X0 + WA) / 2, Ht + 0.05, (Z0 + Z1) / 2, g, { roughness: 0.9 }); tbox(X1 - WB, 0.1, Z1 - Z0, T.ceil, 2.0, (WB + X1) / 2, Ht + 0.05, (Z0 + Z1) / 2, g, { roughness: 0.9 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // gold dado rail + dark skirting round the walls; gold vault fascias with a glowing cove line
  const cove = glowMat('#ffc86a', 1.5);
  for (const [w, x, z, ry] of [[X1 - X0, (X0 + X1) / 2, Z0 + 0.01, 0], [Z1 - Z0, X0 + 0.01, (Z0 + Z1) / 2, P / 2], [Z1 - Z0, X1 - 0.01, (Z0 + Z1) / 2, -P / 2], [X1 - X0, (X0 + X1) / 2, Z1 - 0.01, P]]) { const B = grp(g, x, 0, z, ry);
    noInk(box(w, 0.06, 0.04, MAT.gold, 0, 1.1, 0, B, 0)); noInk(box(w, 0.16, 0.03, MAT.rail, 0, 0.08, 0, B, 0)); noInk(box(w, 0.1, 0.05, MAT.gold, 0, Ht - 0.05, 0, B, 0)); }
  for (const x of [WA, WB]) { noShadow(noInk(box(0.12, HV - Ht, Z1 - Z0, MAT.gold, x, (Ht + HV) / 2, (Z0 + Z1) / 2, g, 0))); noShadow(noInk(box(0.05, 0.05, Z1 - Z0, cove, x + (x === WA ? 0.09 : -0.09), Ht + 0.06, (Z0 + Z1) / 2, g, 0))); }
  // coffers: glowing amber panels in gold frames (drop ceiling), a long lit panel run down the vault
  const panel = glowMat('#ffe6bc', 0.32), can = glowMat('#fff8ec', 1.6), cofF = std('#a8701e', { metalness: 0.6, roughness: 0.35 });
  const coffer = (x, z, s, y) => { noShadow(noInk(box(s - 0.2, 0.02, s - 0.2, panel, x, y - 0.012, z, g, 0))); for (const [w, d, dx, dz] of [[s, 0.12, 0, s / 2], [s, 0.12, 0, -s / 2], [0.12, s, s / 2, 0], [0.12, s, -s / 2, 0]]) noShadow(noInk(box(w, 0.1, d, cofF, x + dx, y - 0.05, z + dz, g, 0))); noShadow(noInk(cyl(0.09, 0.09, 0.02, can, x, y - 0.03, z, g, 16))); };
  for (let x = X0 + 1.2; x < WA - 0.9; x += 2.2) for (let z = Z0 + 1.2; z < Z1 - 0.8; z += 2.2) coffer(x, z, 1.7, Ht);
  for (let z = Z0 + 1.2; z < Z1 - 0.8; z += 2.2) coffer(8.5, z, 1.6, Ht);
  for (let z = Z0 + 0.8; z < Z1 - 0.6; z += 2.2) coffer(WX, z, 1.9, HV);

  // ---- slot banks
  const allSlots = []; const seats = [];
  const bank = (z, ry, n, th0, seed, withStools) => { for (let i = 0; i < n; i++) { const x = -0.78 * i, hero = (z === 0 && i === 0 && ry === 0), th = hero ? HERO : THEMES[(i + th0) % THEMES.length];
    const M = machine(g, x, z, ry, th, { hero, seed: seed + i * 7 }); allSlots.push(M); if (hero) U.slot = M;
    if (withStools) { const sz = z + Math.cos(ry) * 0.85; stool(g, x, sz, ry); if (!hero) seats.push([x, SEAT, +sz.toFixed(3), ry + P]); } } };
  bank(0, 0, 8, 0, 11, true); bank(-0.56, P, 8, 3, 41, false); bank(3.38, P, 8, 5, 71, true); bank(3.94, 0, 8, 2, 101, false);
  for (let i = 0; i < 5; i++) { const M = machine(g, 9.0, -3.4 + i * 0.78, -P / 2, THEMES[(i + 4) % THEMES.length], { seed: 131 + i * 7 }); allSlots.push(M); stool(g, 9.0 - 0.85, -3.4 + i * 0.78, -P / 2); }
  // bank end plinths with a lit end sign (bank A's hero end is left open on purpose: side and CCTV views look past it)
  for (const [x, z, th] of [[-5.86, -0.28, THEMES[0]], [-5.86, 3.66, THEMES[2]], [0.42, 3.66, THEMES[5]]]) { const E = grp(g, x, 0, z, x < 0 ? -P / 2 : P / 2);
    box(1.3, 1.9, 0.08, MAT.rail, 0, 0.95, 0, E, 0.02); noInk(plane(1.1, 0.5, themeMats(th).signFace, 0, 1.55, 0.045, E)); noInk(box(1.3, 0.04, 0.1, MAT.gold, 0, 1.9, 0, E, 0)); noInk(box(1.3, 0.12, 0.1, MAT.blk, 0, 0.06, 0, E, 0)); }
  // hanging bank signs over A and B (A's stops short of the hero machine)
  const bankSign = (x0, x1, z, t1, c) => { const w = x1 - x0, S = grp(g, (x0 + x1) / 2, 2.95, z); box(w, 0.4, 0.26, MAT.rail, 0, 0, 0, S, 0.03); noInk(box(w + 0.02, 0.04, 0.28, MAT.gold, 0, 0.2, 0, S, 0)); noInk(box(w + 0.02, 0.04, 0.28, MAT.gold, 0, -0.2, 0, S, 0));
    const face = new THREE.MeshBasicMaterial({ map: canvasTex(1024, 96, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shade(c, 1.2)); gr.addColorStop(1, shade(c, 0.6)); x.fillStyle = gr; x.fillRect(0, 0, W, H); otext(x, t1, W / 2, H / 2 + 2, W * 0.9, 66, '#fff6c8', '#1a0a12', 8); }), toneMapped: false });
    for (const sz of [-1, 1]) noInk(plane(w - 0.06, 0.32, face, 0, 0, sz * 0.132, S, sz < 0 ? P : 0)); for (const dx of [-w / 2 + 0.2, w / 2 - 0.2]) noShadow(cyl(0.008, 0.008, Ht - 3.15, MAT.chrome, dx, 0.2 + (Ht - 3.15) / 2, 0, S, 6)); };
  bankSign(-5.6, -0.7, -0.28, 'HOT REELS  \u2605  CLASSIC SLOTS  \u2605  HOT REELS', '#c4102a'); bankSign(-5.6, -0.2, 3.66, 'WIN BIG  \u2605  LUCKY 7s  \u2605  WIN BIG', '#1a4ad8');

  // ---- walkway runner, brass stanchions and velvet ropes
  { const rn = runnerTex(); rn.map.repeat.set(1, (Z1 - Z0) / 2); rn.normalMap.repeat.set(1, (Z1 - Z0) / 2);
    const m = noInk(plane(WB - WA, Z1 - Z0, std('#ffffff', { ...rn, roughness: 0.9 }), WX, 0.006, (Z0 + Z1) / 2, g)); m.rotation.x = -P / 2; m.receiveShadow = true; }
  ropeLine(g, WA - 0.05, [-5.2, -3.6, -2.0, -0.4, 3.6, 5.2, 6.8]); ropeLine(g, WB + 0.05, [-5.2, -3.6, -2.0, -0.4, 1.2, 4.4, 6.0, 7.6]);

  // ---- entrance: mirrored pillars, glass doors onto a warm evening porte-cochere, the RIVERBOAT ROYALE marquee
  const mirror = (seed) => new THREE.MeshStandardMaterial({ map: mirrorTex(seed), roughness: 0.08, metalness: 0.4, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 });
  const pillar = (x, z, h, seed) => { const Pg = grp(g, x, 0, z); const mm = mirror(seed); mm.emissiveMap = mm.map; mm.emissiveIntensity = 0.35;
    box(0.56, 0.3, 0.56, MAT.gold, 0, 0.15, 0, Pg, 0.02); box(0.5, h - 0.6, 0.5, mm, 0, h / 2, 0, Pg, 0.005); box(0.56, 0.3, 0.56, MAT.gold, 0, h - 0.15, 0, Pg, 0.02);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) noInk(box(0.03, h - 0.6, 0.03, MAT.gold, sx * 0.25, h / 2, sz * 0.25, Pg, 0)); return Pg; };
  pillar(2.85, Z1 - 0.32, Ht + 0.7, 3); pillar(6.75, Z1 - 0.32, Ht + 0.7, 5); pillar(1.5, -3.2, Ht, 7); pillar(-6.4, 5.6, Ht, 9); pillar(-6.4, -2.8, Ht, 11); pillar(8.2, 6.4, Ht, 13);
  { const sky = noInk(plane(6, 4.2, new THREE.MeshBasicMaterial({ map: canvasTex(768, 540, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H * 0.7); gr.addColorStop(0, '#3a5ad8'); gr.addColorStop(0.55, '#ff8ab0'); gr.addColorStop(1, '#ffc87a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      x.fillStyle = '#3a2a4a'; x.fillRect(0, H * 0.16, W, 26); for (let i = 0; i < 24; i++) { x.fillStyle = '#fff2b0'; x.beginPath(); x.arc(i * W / 23, H * 0.16 + 32, 6, 0, 7); x.fill(); }
      for (const cx of [W * 0.1, W * 0.9]) { x.fillStyle = '#5a3a5a'; x.fillRect(cx - 14, H * 0.16, 28, H * 0.6); }
      x.fillStyle = '#8a8aa8'; x.fillRect(0, H * 0.74, W, H * 0.26); x.fillStyle = '#ffd86a'; for (let i = 0; i < 8; i++) x.fillRect(i * 100 + 20, H * 0.86, 50, 6);
      for (const [cx, c] of [[W * 0.3, '#e8302a'], [W * 0.68, '#2a6ad8']]) { x.fillStyle = c; rr(x, cx - 90, H * 0.6, 180, 70, 24); x.fill(); x.fillStyle = '#1a1a2a'; rr(x, cx - 60, H * 0.56, 120, 40, 14); x.fill(); x.fillStyle = '#111'; for (const dx of [-55, 55]) { x.beginPath(); x.arc(cx + dx, H * 0.72, 18, 0, 7); x.fill(); } x.fillStyle = '#fff6c8'; x.fillRect(cx + 70, H * 0.63, 18, 10); } }), toneMapped: false, color: '#e8e8e8' }), 4.8, 1.9, Z1 + 1.6, g, P)); sky.castShadow = false; }
  { const glass = new THREE.MeshStandardMaterial({ color: '#e8f4ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.14, depthWrite: false });
    const leaves = []; for (let i = 0; i < 4; i++) { const hx = 3.2 + (i < 2 ? 0 : 3.2) , dir = i < 2 ? 1 : -1, off = (i % 2) * 0.8; const L = grp(g, hx + dir * off, 0, Z1 - 0.02); const leaf = grp(L, 0, 0, 0);
      const w = 0.8 * dir; box(0.05, 2.9, 0.06, MAT.brass, dir * 0.025, 1.45, 0, leaf, 0.006); box(0.05, 2.9, 0.06, MAT.brass, w - dir * 0.025, 1.45, 0, leaf, 0.006); box(Math.abs(w), 0.08, 0.06, MAT.brass, w / 2, 0.04, 0, leaf, 0.006); box(Math.abs(w), 0.08, 0.06, MAT.brass, w / 2, 2.88, 0, leaf, 0.006);
      plane(Math.abs(w) - 0.06, 2.8, glass, w / 2, 1.45, 0, leaf).castShadow = false; box(0.03, 0.5, 0.05, MAT.brass, w - dir * 0.12, 1.1, -0.06, leaf, 0.01); leaves.push([L, dir]); }
    U.doorOpen = (k) => { k = Math.max(0, Math.min(1, k)); leaves.forEach(([L, dir], i) => { L.rotation.y = -dir * k * 1.3; }); };
    box(3.4, 0.14, 0.3, MAT.brass, 4.8, 3.02, Z1 - 0.02, g, 0.02); }
  { const mm = noInk(plane(1.6, 3.2, std('#ffffff', { map: canvasTex(320, 640, (x, W, H) => { x.fillStyle = '#a8102a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffd23a'; x.lineWidth = 14; x.strokeRect(14, 14, W - 28, H - 28); otext(x, 'WELCOME', W / 2, H * 0.22, W * 0.8, 52, '#ffd23a', '#5a0a10', 6); for (let i = 0; i < 5; i++) { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W / 2, H * 0.4 + i * 70, 16, 0, 7); x.fill(); } }), roughness: 0.95 }), 4.8, 0.01, Z1 - 1.7, g)); mm.rotation.x = -P / 2; mm.rotation.z = P; }
  // marquee over the doors
  { const M = grp(g, 4.8, 3.65, Z1 - 0.12); box(4.6, 1.0, 0.16, MAT.rail, 0, 0, 0, M, 0.03);
    noInk(plane(4.4, 0.86, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 200, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d8102a'); gr.addColorStop(1, '#7a0a1a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
      // paddle wheel emblem
      for (const cx of [90, W - 90]) { x.strokeStyle = '#ffd23a'; x.lineWidth = 8; x.beginPath(); x.arc(cx, H / 2, 58, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, H / 2, 18, 0, 7); x.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * 18, H / 2 + Math.sin(a) * 18); x.lineTo(cx + Math.cos(a) * 70, H / 2 + Math.sin(a) * 70); x.stroke(); } }
      otext(x, 'RIVERBOAT ROYALE', W / 2, H * 0.44, W * 0.7, 96, '#fff6c8', '#3a0a10', 12); ctext(x, 'CASINO  \u2605  HOTEL  \u2605  OPEN 24 HOURS', W / 2, H * 0.82, W * 0.6, 26, '#ffd23a', 700); }), toneMapped: false }), 0, 0, 0.082, M));
    const bA = glowMat('#ffe28a', 2.0), bB = glowMat('#fff6e0', 2.0); PULSE.push({ m: bA, ph: 0, slow: 1 }, { m: bB, ph: P, slow: 1 }); const bg = new THREE.SphereGeometry(0.026, 10, 8);
    for (let i = 0; i < 30; i++) for (const yy of [-0.47, 0.47]) { const b = new THREE.Mesh(bg, i % 2 ? bA : bB); b.position.set(-2.24 + i * 4.48 / 29, yy, 0.1); b.userData.noInk = true; M.add(b); } }

  // ---- the pit: roulette and blackjack under pit lamps
  roulette(set, g, -7.9, 2.3); pitLamp(set, g, -7.9, 2.3, 2.2); blackjack(set, g, -7.6, -1.5, P / 2); pitLamp(set, g, -7.75, -1.5, 1.6);
  // ---- the LUCKY LOUNGE bar on the -x wall
  { const B = grp(g, 0, 0, 0), zc = 4.3, L = 4.6, xf = -9.8;
    box(0.62, 1.04, L, std('#ffffff', { map: canvasTex(512, 128, (x, W, H) => { x.fillStyle = '#a8102a'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(0,0,0,.25)'; for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(16 + i * 32 + (j % 2) * 16, 22 + j * 40, 5, 0, 7); x.fill(); } }), roughness: 0.5 }), xf - 0.31, 0.52, zc, B, 0.03);
    box(0.84, 0.07, L + 0.1, MAT.wood, xf - 0.32, 1.07, zc, B, 0.02); noInk(box(0.03, 0.03, L, glowMat('#2ae8ff', 1.8), xf + 0.06, 1.0, zc, B, 0)); cyl(0.025, 0.025, L, MAT.brass, xf + 0.18, 0.22, zc, B, 10).rotation.x = P / 2;
    for (let i = 0; i < 4; i++) barStool(B, xf + 0.55, zc - 1.6 + i * 1.05);
    // back bar: cabinet, backlit bottle shelves, mirror strip
    box(0.5, 0.95, L, MAT.wood, X0 + 0.25, 0.475, zc, B, 0.02); box(0.56, 0.05, L, MAT.rail, X0 + 0.28, 0.97, zc, B, 0.01);
    noInk(plane(L - 0.2, 1.3, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 300, (x, W, H) => { const gr = x.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#ff3ab8'); gr.addColorStop(0.5, '#7a3aff'); gr.addColorStop(1, '#2ad8ff'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 12; i++) x.fillRect(i * 90, 0, 30, H); }), toneMapped: false, color: '#c8c8c8' }), X0 + 0.04, 1.65, zc, B, P / 2));
    const BC = ['#2a9a3a', '#c86a1a', '#e8e8f0', '#8a1a1a', '#1a5ab8', '#e8c83a', '#5a2a1a'], bmat = BC.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 })), r = rng(91);
    const bg1 = new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10), bg2 = new THREE.CylinderGeometry(0.012, 0.03, 0.1, 10);
    for (const sy of [1.2, 1.72]) { noInk(box(0.24, 0.025, L - 0.2, std('#d8f0ff', { roughness: 0.1, metalness: 0.2 }), X0 + 0.15, sy, zc, B, 0)); for (let z = zc - L / 2 + 0.25; z < zc + L / 2 - 0.2; z += 0.11 + r() * 0.04) { const m = bmat[Math.floor(r() * BC.length)], h = 0.85 + r() * 0.5;
      const b1 = new THREE.Mesh(bg1, m); b1.scale.y = h; b1.position.set(X0 + 0.15, sy + 0.0125 + 0.1 * h, z); b1.userData.noInk = true; B.add(b1); const b2 = new THREE.Mesh(bg2, m); b2.position.set(X0 + 0.15, sy + 0.0125 + 0.2 * h + 0.05, z); b2.userData.noInk = true; B.add(b2); } }
    // neon: LUCKY LOUNGE + a cocktail glass
    const neon = canvasTex(1024, 200, (x, W, H) => drawNeon(x, W, H, 'LUCKY LOUNGE', '#ff3ab8', 130)); const nm = new THREE.MeshBasicMaterial({ map: neon, transparent: true, toneMapped: false, depthWrite: false });
    noInk(plane(3.2, 0.62, nm, X0 + 0.06, 2.75, zc - 0.3, B, P / 2)).renderOrder = 3;
    const ck = canvasTex(256, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.lineJoin = 'round'; for (const [lw, c, b] of [[16, '#2ae8ff', 30], [6, '#d8ffff', 8]]) { x.shadowColor = '#2ae8ff'; x.shadowBlur = b; x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(40, 50); x.lineTo(216, 50); x.lineTo(128, 140); x.closePath(); x.moveTo(128, 140); x.lineTo(128, 210); x.moveTo(80, 216); x.lineTo(176, 216); x.stroke(); } x.fillStyle = '#ffe25a'; x.shadowColor = '#ffe25a'; x.beginPath(); x.arc(180, 40, 14, 0, 7); x.fill(); });
    noInk(plane(0.8, 0.8, new THREE.MeshBasicMaterial({ map: ck, transparent: true, toneMapped: false, depthWrite: false }), X0 + 0.06, 2.72, zc + 1.95, B, P / 2)).renderOrder = 3;
    noInk(box(0.04, 0.04, L, glowMat('#ff3ab8', 1.8), X0 + 0.1, 2.32, zc, B, 0)); pointLight(set, '#ff9ad8', 1.1, 5, -9.9, 2.3, zc, g, 'fixed'); }
  // ---- the CASHIER cage on the -x wall
  { const C = grp(g, 0, 0, 0), z0 = -4.6, z1 = 0.7, zc = (z0 + z1) / 2, L = z1 - z0, xf = -10.3;
    tbox(0.6, 1.1, L, T.wall, 1.6, xf - 0.3, 0.55, zc, C); box(0.72, 0.06, L + 0.06, std('#f4ece0', { roughness: 0.2, metalness: 0.1 }), xf - 0.3, 1.13, zc, C, 0.01); noInk(box(0.03, 0.05, L, MAT.gold, xf + 0.01, 1.0, zc, C, 0));
    // grille: brass bars except three teller windows
    const wins = [zc - 1.7, zc, zc + 1.7], bars = []; for (let z = z0 + 0.06; z < z1; z += 0.085) if (!wins.some(w => Math.abs(z - w) < 0.42)) bars.push(z);
    const barI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 8), MAT.brass, bars.length); bars.forEach((z, i) => barI.setMatrixAt(i, new THREE.Matrix4().makeTranslation(xf - 0.05, 1.81, z))); barI.userData.noInk = true; C.add(barI);
    box(0.08, 0.06, L, MAT.brass, xf - 0.05, 2.47, zc, C, 0.01); box(0.08, 0.05, L, MAT.brass, xf - 0.05, 1.18, zc, C, 0.01);
    wins.forEach((w, i) => { for (const s of [-1, 1]) box(0.06, 1.3, 0.06, MAT.brass, xf - 0.05, 1.81, w + s * 0.42, C, 0.01); noInk(plane(0.4, 0.16, new THREE.MeshBasicMaterial({ map: canvasTex(200, 80, (x, W, H) => { x.fillStyle = '#1a0a12'; x.fillRect(0, 0, W, H); ctext(x, 'WINDOW ' + (i + 1), W / 2, H / 2, W * 0.9, 34, '#3aff7a'); }), toneMapped: false }), xf - 0.01, 2.32, w, C, P / 2)); });
    // fascia with the sign, the lit back office
    box(0.3, 0.75, L + 0.1, MAT.rail, xf - 0.1, 2.85, zc, C, 0.02); noInk(plane(L - 0.4, 0.5, new THREE.MeshBasicMaterial({ map: canvasTex(1024, 110, (x, W, H) => { x.fillStyle = '#2a0a14'; x.fillRect(0, 0, W, H); x.save(); x.shadowColor = '#ffb81a'; x.shadowBlur = 18; otext(x, 'CASHIER', W / 2, H / 2 + 3, W * 0.5, 80, '#ffe28a', '#7a4a0a', 6); x.restore(); for (let i = 0; i < 26; i++) { x.fillStyle = '#ffe28a'; x.beginPath(); x.arc(20 + i * 39, 10, 4, 0, 7); x.fill(); x.beginPath(); x.arc(20 + i * 39, H - 10, 4, 0, 7); x.fill(); } }), toneMapped: false }), xf + 0.055, 2.85, zc, C, P / 2));
    noInk(plane(L, 2.4, std('#fff0c8', { emissive: '#ffe0a0', emissiveIntensity: 0.35, roughness: 0.7 }), X0 + 0.02, 1.3, zc, C, P / 2));
    for (const w of wins) { box(0.5, 0.75, 0.6, std('#d8d2c8', { roughness: 0.4 }), X0 + 0.3, 0.375, w, C, 0.02); box(0.04, 0.22, 0.3, MAT.blk, X0 + 0.45, 1.27, w, C, 0.01); noInk(plane(0.27, 0.18, new THREE.MeshBasicMaterial({ color: '#3a8ad8', toneMapped: false }), X0 + 0.474, 1.27, w, C, P / 2)); }
    pointLight(set, '#fff0c8', 1.1, 5, -10.4, 2.3, zc, g, 'fixed'); }
  // ---- back wall (z = Z0): a lit HIGH LIMIT arch and wall sconces; front wall sconces
  { const H = grp(g, -2.6, 0, Z0 + 0.02); box(3.2, 3.0, 0.1, MAT.rail, 0, 1.5, 0, H, 0.02); noInk(plane(2.6, 2.4, std('#ffd49a', { emissive: '#ffb84a', emissiveIntensity: 0.55, roughness: 0.6 }), 0, 1.25, 0.06, H));
    noInk(plane(2.6, 0.4, new THREE.MeshBasicMaterial({ map: canvasTex(768, 120, (x, W, H) => { x.fillStyle = '#16205a'; x.fillRect(0, 0, W, H); otext(x, 'HIGH LIMIT ROOM', W / 2, H / 2 + 2, W * 0.86, 76, '#ffe28a', '#1a0a12', 6); }), toneMapped: false }), 0, 2.75, 0.07, H)); }
  const sconce = (x, z, ry) => { const S = grp(g, x, 2.1, z, ry); box(0.18, 0.3, 0.05, MAT.gold, 0, 0, 0.025, S, 0.01); const sh = cyl(0.11, 0.07, 0.2, std('#fff0d8', { emissive: '#ffd49a', emissiveIntensity: 1.1, roughness: 0.6 }), 0, 0.1, 0.16, S, 16); sh.userData.noInk = true; };
  for (const x of [-9.5, -5.8, 0.8, 8.6]) sconce(x, Z0 + 0.02, 0); for (const x of [-9.5, -6.5, -3.5, -0.5, 1.6, 8.0]) sconce(x, Z1 - 0.02, P); for (const z of [-4.5, -1.5, 1.5, 4.5, 7.5]) sconce(X1 - 0.02, z, -P / 2);

  // ---- chandeliers (walkway vault, aisle) and the black CCTV domes
  chandelier(set, g, WX, HV - 0.9, -3.2, 1.0); chandelier(set, g, WX, HV - 0.9, 1.4, 1.0); chandelier(set, g, WX, HV - 0.9, 6.0, 1.05); chandelier(set, g, -3.1, Ht - 0.62, 1.78, 0.7);
  const domes = [[2.4, Ht, -1.1, true], [-2.0, Ht, 1.78], [-5.0, Ht, 1.78], [-2.3, Ht, -3.3], [-2.3, Ht, 6.8], [WX, HV, -0.8], [WX, HV, 3.8], [WX, HV, 8.2], [-8.6, Ht, 0.4], [-8.8, Ht, 4.4], [8.5, Ht, 0.9], [1.6, Ht, 6.3]];
  const domeG = domes.map(([x, y, z, big]) => dome(g, x, y, z, big)); U.cctvDome = domeG[0];

  // ---- lights (all steady): warm key on the hero machine, aisles, walkway, entrance, coloured machine glow
  pointLight(set, '#fff0dc', 1.5, 4.5, 1.0, 2.5, 1.7, g, 'fixed');
  pointLight(set, '#ffe8cc', 1.25, 6, -1.8, 3.2, 1.75, g, 'fixed'); pointLight(set, '#ffe8cc', 1.25, 6, -4.8, 3.2, 1.75, g, 'fixed');
  pointLight(set, '#ffe8cc', 1.0, 7, -2.5, 3.2, -3.3, g, 'fixed'); pointLight(set, '#ffe8cc', 1.0, 7, -2.5, 3.2, 6.8, g, 'fixed');
  pointLight(set, '#ffe8d0', 1.0, 4.5, WX, 2.7, 8.4, g, 'fixed'); pointLight(set, '#ffe8cc', 0.9, 6, 8.2, 3.0, -0.8, g, 'fixed');
  pointLight(set, '#ff6a9a', 0.55, 2.6, -1.4, 1.4, 1.3, g, 'fixed'); pointLight(set, '#6a8aff', 0.55, 2.6, -4.0, 1.4, 1.3, g, 'fixed'); pointLight(set, '#ffb84a', 0.5, 2.6, -2.7, 1.4, 2.5, g, 'fixed');
  ink(g, 0.009);

  // ---- smooth pulses (topper bulbs, light bars, marquee): < 1 Hz, sinusoidal, never on/off
  U.tick = (t) => { for (const p of PULSE) { const f = p.slow ? 0.25 : 0.45; p.m.emissiveIntensity = p.m.userData.glowK * (0.74 + 0.26 * Math.sin(t * 2 * P * f + p.ph)); } };
  U.slots = allSlots;

  // ---- anchors (set-local) and cams
  g.updateWorldMatrix(true, true); const loc = (o, v = new THREE.Vector3()) => { o.localToWorld(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  const SU = U.slot.userData; SU.press(0); g.updateWorldMatrix(true, true);
  const lens = loc(domeG[0], new THREE.Vector3(0, -0.27, 0));
  const lanes = [3.3, 4.3, 5.3, 6.3];
  U.anchors = {
    stool: [0, SEAT, 0.85, P],                                   // the player's stool in front of the hero slot (faces the machine, -z)
    standAtSlot: [0.8, 0, 0.8, -2.3],                            // standing beside the hero slot, turned toward it
    fingerTarget: loc(SU.spinGroup, new THREE.Vector3(0, 0.075, 0)),   // just above the SPIN cap
    spinButton: loc(SU.spinGroup), screenCenter: loc(SU.screen.mesh), phoneAtScreen: loc(SU.screen.mesh, new THREE.Vector3(0.04, -0.02, 0.16)), meter: loc(SU.meter.mesh),
    entranceStart: lanes.map((x, i) => [x, 0, 8.9 - (i % 2) * 0.25, P]), entranceEnd: lanes.map((x, i) => [x, 0, 4.4 - (i % 2) * 0.25, P]), entranceOutside: lanes.map((x) => [x, 0, Z1 + 1.0, P]), lanes,
    guardSpots: [[2.2, 0, 8.2, 2.75], [7.4, 0, 8.2, -2.75]], guardInside: [[2.15, 0, 4.2, 1.9], [7.45, 0, 4.2, -1.9]],
    cashier: [-10.95, 0, -2.0, P / 2], cashierCustomer: [-9.75, 0, -2.0, -P / 2], bartender: [-10.6, 0, 4.0, P / 2], dealer: [-8.05, 0, -1.5, P / 2],
    seats, cctvLens: lens, cctvDome: loc(domeG[0]),
    extras: [[-3.2, 0, 1.75, 0.6], [-1.6, 0, 2.0, -2.4], [-4.4, 0, 1.6, 2.0], [-7.0, 0, 0.6, -1.2], [-9.2, 0, 3.2, -P / 2], [-2.6, 0, -2.6, 0.3], [5.6, 0, -2.6, 0.2], [-2.0, 0, 5.4, 2.6]] };
  U.cams = {
    wide: { p: [3.4, 2.4, 2.9], l: [-1.5, 1.1, 0.05], fov: 58 },
    player: { p: [1.95, 1.62, 1.72], l: [0.05, 1.3, 0.55], fov: 46 },
    screen: { p: [0.0, 1.28, 1.28], l: [0.02, 1.1, 0.24], fov: 55 },
    button: { p: [0.6, 1.1, 0.56], l: [0.19, 0.95, 0.37], fov: 36 },
    cctv: { p: lens, l: [0.0, 1.15, 0.7], fov: 52 },
    entrance: { p: [WX, 1.7, -1.4], l: [WX, 1.4, 7.0], fov: 52 },
    aisle: { p: [1.7, 1.55, 1.15], l: [-8.0, 1.25, 2.3], fov: 50 },
  };
  return g; }
