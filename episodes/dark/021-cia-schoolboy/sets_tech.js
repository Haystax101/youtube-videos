// Set for dark story 021 "CIA schoolboy" (reskin of 015's tech floor; 007/009/011/013/014 sticky family): a generic US
// phone-and-internet company's customer-care call centre, 2015, bright daytime. Generic: no real logos, names or brand
// colour combos (friendly blues and teals with sunny accents). Open-plan floor x -6..6, z -5..5 under a 3.1 m suspended
// ceiling (0.6 m acoustic tiles, glowing troffers, air diffusers) on blue-grey carpet tiles. Floor-to-ceiling glass on
// the z = -5 wall (half-drawn blinds) onto a suburban office park: hedge, maples, a parking lot of 3D cars and light poles,
// two glass-and-precast office blocks, then a painted backdrop of offices, a parking structure, a flag and wooded hills.
// Desks (white, low fabric partitions: back panel + short side returns, a headset on a stand at every seat, a monitor with
// a customer-care app, a knowledge-base side monitor, mugs, binders, photos): row 1 (z = -1.0) at x = -2.2, 0 (HERO),
// 2.2 (clerk B), 4.4; row 2 (z = -3.3, by the windows) at x = -3.3, -1.1, 1.1, 3.3; row 3 (z = +1.9) at x = -2.2, 0, 2.2.
// Agents sit on the +z side of a desk facing -z (ry = PI). A big hanging double-sided "CUSTOMER CARE" sign over row 1, a
// "WE'RE HERE TO HELP!" banner over row 3 and pennants over row 2. Front-left: a break area (water cooler, snack machine,
// two café tables with chairs); front wall: TODAY'S GOALS whiteboard, clock, EVERY CALL MATTERS poster; x = +6 wall: a
// kitchenette (coffee, fruit, drinks fridge, stools). The x = -6 wall is blue with a wave graphic, a TEAM STARS board and
// the wall queue board over a cabinet with a printer.
// Builder adds one child Group to `set`; userData: screen, screenB, tv, windowBg, headsetA, headsetB, anchors, cams.
//   screen / screenB / tv = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true (unlit).
//   screen: HERO desk (0, 0, -1.0) main monitor, 0.62 x 0.38 m facing +z (toward the seated agent), canvas 1280 x 784,
//     default drawAccount (customer account page). screenB: clerk B desk (2.2, 0, -1.0), same size, canvas and default.
//   tv: the call-queue board, 1.6 x 0.9 m on the x = -6 wall at (-5.93, 1.75, 0.6) facing +x, canvas 1600 x 900 (drawQueue).
//   headsetA / headsetB: Groups (makeHeadset) hanging on stands on the hero / clerk B desks, built in a sticky character's
//     HEAD frame: to wear one, head.add(h); h.position.set(0, 0.1, 0); h.rotation.set(0, 0, 0). makeHeadset(THREE) is
//     exported for extra agents (inked). drawAccount(x, W, H, { name, caller, timer, acct, rows }) and drawQueue(x, W, H,
//     { tiles }) are exported for the page's own screen frames.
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
const PAL = { teal: '#16c2b0', coral: '#ff6a55', sun: '#ffd23a', violet: '#7d5cf0', pink: '#ff5fa8', lime: '#8fd84a', sky: '#3ab0ff', orange: '#ff9a2a' };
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

// ---------------- call-centre painted textures, backdrop and screens (021) ----------------
// friendly generic call-centre palette: blues and teals with sunny accents (deliberately no red brand colour)
const CC = { blue: '#2a6ee0', navy: '#1c3570', teal: '#14b8b0', aqua: '#5ad8e0', sky: '#4ab0ff', sun: '#ffd23a', lime: '#7ccf4a', orange: '#ff9a3a', grape: '#6a6ae8', mint: '#bff0e4' };
const CCL = [CC.blue, CC.teal, CC.sun, CC.sky, CC.lime, CC.orange, CC.grape, CC.aqua];
// office carpet tiles: blue-grey with a darker navy check of quarter-turned tiles, flecks and a teal accent stripe (one 2 m repeat)
function carpetTex({ seed = 31 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), n = 4, s = W / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = (i + j) % 2 ? '#6c80ac' : '#7a90bc'; x.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 26; k++) { x.fillStyle = (i + j) % 2 ? 'rgba(40,55,95,.3)' : 'rgba(170,190,230,.3)'; if ((i + j) % 2) x.fillRect(i * s + k * s / 26, j * s, 3, s); else x.fillRect(i * s, j * s + k * s / 26, s, 3); } }
    for (let i = 0; i < 16000; i++) { const a = r(); x.fillStyle = a < 0.4 ? 'rgba(20,28,50,.4)' : a < 0.85 ? 'rgba(160,180,220,.32)' : 'rgba(40,200,190,.5)'; x.fillRect(r() * W, r() * H, 2, 2); }
    x.fillStyle = 'rgba(20,184,176,.55)'; x.fillRect(0, H * 0.5 - 6, W, 12); hx.fillStyle = '#202020'; for (let i = 0; i <= n; i++) { hx.fillRect(i * s - 1, 0, 2, H); hx.fillRect(0, i * s - 1, W, 2); }
    hx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 9000; i++) hx.fillRect(r() * W, r() * H, 2, 2); }, { strength: 0.9 });
}
// suspended ceiling: 0.6 m fissured acoustic tiles in a white T-bar grid (one 1.2 m repeat = 2 x 2 tiles)
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(41); x.fillStyle = '#e8eaee'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { x.fillStyle = r() < 0.6 ? 'rgba(150,155,170,.45)' : 'rgba(255,255,255,.7)'; x.fillRect(r() * W, r() * H, 2 + r() * 4, 1.5); }
  x.fillStyle = '#fbfbfd'; hx.fillStyle = '#ffffff'; for (const v of [0, W / 2]) { x.fillRect(v, 0, 10, H); x.fillRect(0, v, W, 10); hx.fillRect(v, 0, 10, H); hx.fillRect(0, v, W, 10); }
  x.fillStyle = 'rgba(90,96,110,.5)'; for (const v of [10, W / 2 + 10]) { x.fillRect(v, 0, 2, H); x.fillRect(0, v, W, 2); } }, { strength: 1.0 }); }
// a sunny US suburban office park from the ground floor: blue sky, cumulus, distant wooded hills, mid-rise glass-and-precast
// office blocks, a parking structure, a flag pole, maples and oaks, light poles and rows of parked cars. Plane 70 x 28 m centred
// y = 4 at z = -38 (same mapping as drawCampus: lawn line y -0.15 at v = 0.648).
export function drawOfficePark(x, W, H, seed = 21) { const r = rng(seed), hz = H * 0.56, gy = H * 0.648;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2a74e0'); g.addColorStop(0.55, '#5aaaf2'); g.addColorStop(0.9, '#b4e0fb'); g.addColorStop(1, '#eef6f6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,248,214,.45)'; x.beginPath(); x.arc(W * 0.2, H * 0.09, 150, 0, 7); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(W * 0.2, H * 0.09, 60, 0, 7); x.fill();
  for (let i = 0; i < 10; i++) { const cx = r() * W, cy = H * (0.05 + r() * 0.26), s = 30 + r() * 50; x.fillStyle = 'rgba(160,190,235,.55)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(cx + (k - 2.5) * s * 0.55 + 6, cy - (k % 2) * s * 0.35 + 12, s * 0.7, s * 0.42, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(cx + (k - 2.5) * s * 0.55, cy - (k % 2) * s * 0.35, s * 0.7, s * 0.42, 0, 0, 7); x.fill(); } }
  const ridge = (y0, amp, f, ph) => (u) => y0 - amp * (0.55 + 0.45 * Math.sin(u * f + ph)) - amp * 0.25 * Math.sin(u * f * 2.9 + ph * 2);
  const layer = (fn, col, base = gy) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, base); for (let i = 0; i <= 90; i++) x.lineTo(i * W / 90, fn(i / 90)); x.lineTo(W, base); x.fill(); };
  const far = ridge(hz - 4, 90, 3.8, 0.9), mid = ridge(hz + 26, 60, 7.4, 2.2);
  layer(far, '#8fa8d8'); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, hz - 30, W, 60);
  layer(mid, '#4a8a4a'); for (let i = 0; i < 260; i++) { const u = r(), yy = mid(u) + 4 + r() * 40; x.fillStyle = ['#3a7a3a', '#5a9a44', '#2e6a34', '#6aa84a'][i % 4]; x.beginPath(); x.arc(u * W, yy, 9 + r() * 14, 0, 7); x.fill(); }
  // office blocks: blue-green glass bands between tan precast spandrels, a few with a white crown; one parking structure
  const BG = ['#7ab4d8', '#6aa0c8', '#8ac4d4', '#5a90b8'];
  for (let i = 0; i < 11; i++) { const bw = 180 + r() * 220, bx = (i + r() * 0.3) * W / 11 - 40, fl = 3 + Math.floor(r() * 4), fh = 30, bh = fl * fh + 14, by = hz + 62 + (i % 3) * 6;
    if (i === 6) { x.fillStyle = '#d8d2c4'; x.fillRect(bx, by - 90, bw, 90); x.fillStyle = '#5a5a64'; for (let k = 0; k < 4; k++) x.fillRect(bx + 6, by - 84 + k * 22, bw - 12, 12); x.fillStyle = CC.sun; x.fillRect(bx + bw - 40, by - 110, 26, 30); continue; }
    x.fillStyle = '#e4d8c0'; x.fillRect(bx, by - bh, bw, bh); for (let k = 0; k < fl; k++) { const gy2 = by - bh + 10 + k * fh; const gg = x.createLinearGradient(0, gy2, 0, gy2 + 18); gg.addColorStop(0, '#d6f0ff'); gg.addColorStop(1, BG[i % 4]); x.fillStyle = gg; x.fillRect(bx + 6, gy2, bw - 12, 18);
      x.fillStyle = 'rgba(30,60,90,.35)'; for (let m = 1; m < bw / 26; m++) x.fillRect(bx + 6 + m * 26, gy2, 2, 18); }
    x.fillStyle = i % 3 ? '#cfc4ac' : '#f4f4f0'; x.fillRect(bx - 6, by - bh - 10, bw + 12, 12); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(bx + bw - 22, by - bh, 22, bh); }
  // flag pole with a generic striped flag
  { const fx = W * 0.58, fy = gy - 30; x.fillStyle = '#e8e8ec'; x.fillRect(fx - 3, fy - 230, 6, 230); x.fillStyle = '#d8dce4'; x.beginPath(); x.arc(fx, fy - 232, 6, 0, 7); x.fill();
    for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#d8323a'; x.fillRect(fx + 3, fy - 226 + k * 9, 96, 9); } x.fillStyle = '#2a3a8a'; x.fillRect(fx + 3, fy - 226, 40, 36); }
  // trees, light poles, parked cars
  for (let i = 0; i < 40; i++) { const px = r() * W, py = gy - 6 - r() * 26, s = 0.8 + r() * 0.7; x.fillStyle = '#6a4a30'; x.fillRect(px - 3 * s, py - 30 * s, 6 * s, 30 * s); const c = ['#3a8a3a', '#2e7a34', '#5aa04a', '#4a9440'][i % 4];
    for (let k = 0; k < 4; k++) { x.fillStyle = k === 3 ? 'rgba(255,255,255,.16)' : c; x.beginPath(); x.arc(px + (k - 1) * 12 * s, py - (40 + (k % 2) * 12) * s, (k === 3 ? 10 : 22) * s, 0, 7); x.fill(); } }
  for (let i = 0; i < 14; i++) { const px = (i + 0.5) * W / 14, py = gy - 4; x.fillStyle = '#9aa0aa'; x.fillRect(px - 2, py - 120, 4, 120); x.fillRect(px - 2, py - 120, 24, 5); x.fillStyle = '#f4f4f0'; x.fillRect(px + 14, py - 117, 12, 4); }
  const CARS = ['#f4f4f6', '#c8ccd4', '#2a3a6a', '#1a1c22', '#8a1e24', '#3a7ac8', '#e8e0c8', '#5a6070'];
  for (let i = 0; i < 70; i++) { const px = (i / 70) * W + r() * 10, py = gy - 2 - (i % 2) * 12, s = 0.9 + r() * 0.2; x.fillStyle = CARS[Math.floor(r() * CARS.length)]; rr(x, px - 22 * s, py - 16 * s, 44 * s, 12 * s, 4); x.fill(); rr(x, px - 13 * s, py - 25 * s, 27 * s, 11 * s, 5); x.fill();
    x.fillStyle = 'rgba(40,70,100,.85)'; x.fillRect(px - 10 * s, py - 23 * s, 21 * s, 7 * s); x.fillStyle = '#1a1a1e'; x.fillRect(px - 16 * s, py - 6 * s, 8 * s, 6 * s); x.fillRect(px + 8 * s, py - 6 * s, 8 * s, 6 * s); }
  x.fillStyle = '#6ab84a'; x.fillRect(0, gy + 4, W, H - gy);
}
// default hero monitor (1280 x 784): a generic customer-account page in friendly blue/teal (caller card, account details, a
// big RESET PASSWORD button, an on-call softphone strip with a green timer)
export function drawAccount(x, W, H, o = {}) { const name = o.name || 'Customer Name', T = o.timer || '04:12';
  x.fillStyle = '#eef4fa'; x.fillRect(0, 0, W, H); const hg = x.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, CC.blue); hg.addColorStop(1, CC.teal); x.fillStyle = hg; x.fillRect(0, 0, W, 72);
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(42, 36, 18, 0, 7); x.fill(); x.fillStyle = CC.teal; x.beginPath(); x.arc(42, 36, 9, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.font = '800 32px Poppins'; x.fillText('CareDesk', 74, 48); x.font = '700 22px Poppins'; x.fillText('Customer Accounts', 250, 47);
  x.fillStyle = 'rgba(255,255,255,.25)'; rr(x, W - 340, 16, 310, 40, 20); x.fill(); x.fillStyle = '#ffffff'; x.font = '700 20px Poppins'; x.fillText('Search accounts...', W - 314, 43);
  // left rail: on call
  x.fillStyle = '#ffffff'; x.fillRect(0, 72, 300, H - 72); x.fillStyle = '#22b45a'; rr(x, 20, 96, 260, 128, 18); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 24px Poppins'; x.fillText('ON CALL', 44, 134);
  x.font = '800 56px Poppins'; x.fillText(T, 44, 200); x.fillStyle = '#1c3570'; x.font = '800 22px Poppins'; x.fillText('CALLER', 24, 268);
  x.fillStyle = '#dbe8f6'; rr(x, 20, 282, 260, 64, 12); x.fill(); x.fillStyle = '#1c3570'; fitText(x, o.caller || 'Unknown caller', 230, 22, 700); x.fillText(o.caller || 'Unknown caller', 36, 322);
  ['Verify caller', 'Account notes', 'Billing', 'Devices'].forEach((t, i) => { const y = 380 + i * 82; x.fillStyle = i === 0 ? '#e0f6f4' : '#f4f7fb'; rr(x, 20, y, 260, 66, 12); x.fill(); x.fillStyle = i === 0 ? CC.teal : '#9aa8bc'; x.beginPath(); x.arc(52, y + 33, 14, 0, 7); x.fill(); x.fillStyle = '#2a3450'; x.font = '700 22px Poppins'; x.fillText(t, 78, y + 41); });
  // account card
  x.fillStyle = '#ffffff'; x.shadowColor = 'rgba(0,20,60,.16)'; x.shadowBlur = 24; rr(x, 330, 96, W - 360, H - 126, 22); x.fill(); x.shadowColor = 'transparent';
  x.fillStyle = CC.sky; x.beginPath(); x.arc(410, 170, 46, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(410, 158, 18, 0, 7); x.fill(); x.beginPath(); x.ellipse(410, 200, 30, 18, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#1c2440'; fitText(x, name, W - 560, 44); x.fillText(name, 476, 168); x.fillStyle = '#7a8aa4'; x.font = '700 22px Poppins'; x.fillText('Account  ' + (o.acct || '\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 4471'), 478, 206);
  const rows = o.rows || [['ADDRESS', '1428 Maple Avenue'], ['PHONE', '(555) 014-2290'], ['EMAIL', 'c.name@mailbox.net'], ['PASSWORD', '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022']];
  rows.forEach(([k, v], i) => { const y = 262 + i * 78; x.fillStyle = '#e4ecf6'; x.fillRect(360, y + 54, W - 420, 2); x.fillStyle = '#7a8aa4'; x.font = '800 20px Poppins'; x.fillText(k, 362, y + 18); x.fillStyle = '#1c2440'; fitText(x, v, W - 460, 32, 700); x.fillText(v, 362, y + 46); });
  x.fillStyle = CC.orange; rr(x, W - 470, H - 140, 420, 92, 46); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 38px Poppins'; x.textAlign = 'center'; x.fillText('RESET PASSWORD', W - 260, H - 80); x.textAlign = 'left';
  x.fillStyle = '#e0f6f4'; rr(x, 360, H - 140, 300, 92, 46); x.fill(); x.fillStyle = CC.teal; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.fillText('\u2713 VERIFIED', 510, H - 82); x.textAlign = 'left'; }
// default wall board (1600 x 900): the live call queue (calls waiting, longest wait, agents on calls, service level, a
// row of agent status chips and a satisfaction meter)
export function drawQueue(x, W, H, o = {}) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#13285a'); g.addColorStop(1, '#1c3f86'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const hg = x.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, CC.teal); hg.addColorStop(1, CC.blue); x.fillStyle = hg; x.fillRect(0, 0, W, 104); x.fillStyle = '#ffffff'; x.font = '800 58px Poppins'; x.fillText('LIVE CALL QUEUE', 44, 72);
  x.fillStyle = '#7dff9a'; x.beginPath(); x.arc(W - 70, 52, 18, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 30px Poppins'; x.textAlign = 'right'; x.fillText('LIVE', W - 102, 63); x.textAlign = 'left';
  const T = o.tiles || [['CALLS WAITING', '12', CC.sun], ['LONGEST WAIT', '2:14', CC.orange], ['ON CALLS', '46', CC.lime], ['ANSWERED', '92%', CC.aqua]];
  T.forEach(([k, v, c], i) => { const X = 40 + i * 384, Y = 132; x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, X, Y, 360, 300, 26); x.fill(); x.fillStyle = c; rr(x, X, Y, 360, 18, 9); x.fill();
    x.fillStyle = '#cfe0ff'; x.font = '800 30px Poppins'; x.fillText(k, X + 26, Y + 74); x.fillStyle = c; x.font = '800 150px Poppins'; x.fillText(v, X + 22, Y + 248); });
  x.fillStyle = '#cfe0ff'; x.font = '800 30px Poppins'; x.fillText('AGENTS', 44, 504); const ST = [['ON CALL', '#22b45a'], ['READY', CC.sky], ['WRAP UP', CC.sun], ['ON CALL', '#22b45a'], ['ON CALL', '#22b45a'], ['BREAK', '#9aa8c8']];
  for (let i = 0; i < 12; i++) { const X = 40 + (i % 6) * 256, Y = 528 + Math.floor(i / 6) * 96, [t, c] = ST[(i * 5) % 6]; x.fillStyle = 'rgba(255,255,255,.09)'; rr(x, X, Y, 240, 80, 16); x.fill();
    x.fillStyle = '#f6f2ea'; x.beginPath(); x.arc(X + 40, Y + 40, 24, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.fillRect(X + 32, Y + 36, 4, 7); x.fillRect(X + 44, Y + 36, 4, 7); x.fillStyle = c; rr(x, X + 78, Y + 22, 146, 38, 19); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 22px Poppins'; x.fillText(t, X + 94, Y + 49); }
  x.fillStyle = '#cfe0ff'; x.font = '800 30px Poppins'; x.fillText('HAPPY CUSTOMERS', 44, 790); x.fillStyle = 'rgba(255,255,255,.14)'; rr(x, 44, 812, W - 88, 48, 24); x.fill(); const sg = x.createLinearGradient(44, 0, W - 44, 0); sg.addColorStop(0, CC.teal); sg.addColorStop(1, CC.lime); x.fillStyle = sg; rr(x, 44, 812, (W - 88) * 0.94, 48, 24); x.fill();
  x.fillStyle = '#13285a'; x.font = '800 32px Poppins'; x.fillText('94%  \u263A', (W - 88) * 0.94 - 120, 848); }
function ccUi(kind, seed = 1) { return canvasTex(512, 300, (x, W, H) => { const r = rng(seed);
  if (kind === 'acct') { x.fillStyle = '#eef4fa'; x.fillRect(0, 0, W, H); x.fillStyle = CC.blue; x.fillRect(0, 0, W, 34); x.fillStyle = '#ffffff'; x.fillRect(0, 34, 120, H); x.fillStyle = '#22b45a'; rr(x, 10, 46, 100, 54, 8); x.fill();
    x.fillStyle = '#ffffff'; rr(x, 134, 46, W - 148, H - 60, 12); x.fill(); x.fillStyle = CC.sky; x.beginPath(); x.arc(170, 84, 22, 0, 7); x.fill(); x.fillStyle = '#1c2440'; x.fillRect(204, 72, 150 + r() * 80, 12);
    for (let i = 0; i < 4; i++) { x.fillStyle = '#9aa8bc'; x.fillRect(150, 126 + i * 34, 60, 6); x.fillStyle = '#2a3450'; x.fillRect(150, 138 + i * 34, 120 + r() * 160, 9); } x.fillStyle = CC.orange; rr(x, W - 150, H - 52, 120, 30, 15); x.fill(); }
  else if (kind === 'queue') { x.fillStyle = '#16306a'; x.fillRect(0, 0, W, H); x.fillStyle = CC.teal; x.fillRect(0, 0, W, 34); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(12 + i * 124, 48, 112, 110); x.fillStyle = [CC.sun, CC.orange, CC.lime, CC.aqua][i]; x.fillRect(26 + i * 124, 110, 40 + r() * 50, 30); }
    for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(12, 172 + i * 30, W - 24, 24); x.fillStyle = ['#22b45a', CC.sky, CC.sun][i % 3]; x.fillRect(W - 110, 176 + i * 30, 90, 16); } }
  else if (kind === 'kb') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = CC.teal; x.fillRect(0, 0, W, 34); x.fillStyle = '#1c2440'; x.fillRect(20, 52, 260, 16);
    for (let i = 0; i < 9; i++) { x.fillStyle = i % 4 === 0 ? CC.blue : '#6a7890'; x.fillRect(20, 86 + i * 22, i % 4 === 0 ? 200 : 300 + r() * 160, 8); } x.fillStyle = '#e0f6f4'; x.fillRect(W - 150, 50, 130, 230); }
  else if (kind === 'chat') { x.fillStyle = '#f2f6fa'; x.fillRect(0, 0, W, H); x.fillStyle = CC.sky; x.fillRect(0, 0, W, 34); for (let i = 0; i < 6; i++) { const me = i % 2; x.fillStyle = me ? CC.teal : '#dde6ee'; rr(x, me ? W * 0.4 : 14, 46 + i * 42, W * 0.55, 32, 14); x.fill(); } }
  else { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = CC.grape; x.fillRect(0, 0, W, 26); for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { x.strokeStyle = '#c8d0d8'; x.strokeRect(i * 86, 30 + j * 19, 86, 19); if (r() < 0.7) { x.fillStyle = i === 0 ? '#1a1a28' : '#5a6478'; x.fillRect(i * 86 + 6, 37 + j * 19, 30 + r() * 44, 5); } } x.fillStyle = 'rgba(90,216,224,.4)'; x.fillRect(0, 30 + 6 * 19, W, 19); } }); }

// ---------------- call-centre props ----------------
// A call-centre headset, built in the HEAD's frame of a sticky character so a page can do head.add(h) with h at local
// [0, 0.1, 0]: the band arcs over the flat head (just behind its cut-out, peeking above the hair), padded ear cups face the
// camera at the sides of the oval (x = +-0.27, y = -0.1) and a boom mic curves from the left cup to the mouth (tip at
// [-0.1, -0.215, 0.085]). On a desk it hangs on a stand at the same orientation. ~0.6 m wide, all children of one Group.
export function makeHeadset(THREE_, o = {}) { if (THREE_) THREE = THREE_; const g = new THREE.Group(); g.userData.name = 'headset';
  const shell = std(o.col || '#262a34', { roughness: 0.38, metalness: 0.2 }), pad = std('#3a3e4a', { roughness: 0.9 }), acc = std(o.accent || CC.teal, { roughness: 0.4 }), foam = std('#15161a', { roughness: 1 });
  const m = (geo, mat, x, y, z) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  const arc = new THREE.CatmullRomCurve3([...Array(17)].map((_, i) => { const a = Math.PI * (i / 16); return new THREE.Vector3(-Math.cos(a) * 0.272, -0.075 + Math.sin(a) * 0.235, 0.078); }));
  m(new THREE.TubeGeometry(arc, 40, 0.013, 8), shell, 0, 0, 0);
  const padC = new THREE.CatmullRomCurve3([...Array(9)].map((_, i) => { const a = Math.PI * (0.3 + 0.4 * i / 8); return new THREE.Vector3(-Math.cos(a) * 0.272, -0.075 + Math.sin(a) * 0.235, 0.082); }));
  m(new THREE.TubeGeometry(padC, 16, 0.02, 8), pad, 0, 0, 0);
  for (const s of [-1, 1]) { const cup = m(new THREE.CylinderGeometry(0.058, 0.058, 0.034, 24), shell, s * 0.268, -0.1, 0.062); cup.rotation.x = Math.PI / 2;
    const ring = m(new THREE.TorusGeometry(0.046, 0.008, 6, 24), acc, s * 0.268, -0.1, 0.08); ring.userData.noInk = true;
    const cap = m(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 18), pad, s * 0.268, -0.1, 0.081); cap.rotation.x = Math.PI / 2; cap.userData.noInk = true;
    m(new THREE.BoxGeometry(0.022, 0.05, 0.022), shell, s * 0.27, -0.05, 0.07); }
  const boom = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.26, -0.13, 0.085), new THREE.Vector3(-0.22, -0.2, 0.092), new THREE.Vector3(-0.15, -0.222, 0.092), new THREE.Vector3(-0.115, -0.218, 0.088)]);
  m(new THREE.TubeGeometry(boom, 20, 0.0075, 6), shell, 0, 0, 0); m(new THREE.SphereGeometry(0.02, 14, 10), foam, -0.1, -0.215, 0.088).scale.set(1.25, 1, 1);
  m(new THREE.SphereGeometry(0.006, 8, 6), glowMat('#4aff8a', 1.2), -0.235, -0.082, 0.099).userData.noInk = true;
  if (o.ink !== false) ink(g, 0.006); return g; }
// headset stand for a desk: weighted disc, post and a hook the band hangs on (the headset sits at the stand's local
// [0, 0.075, 0], i.e. worn orientation, band top at 0.31)
function headsetStand(p, x, y, z, ry, hs) { const S = grp(p, x, y, z, ry), m = std('#2c303a', { roughness: 0.4, metalness: 0.3 });
  cyl(0.07, 0.075, 0.016, m, 0, 0.008, -0.03, S, 24); cyl(0.008, 0.008, 0.3, std('#c8ced8', { metalness: 0.7, roughness: 0.3 }), 0, 0.16, -0.03, S, 8); box(0.05, 0.014, 0.04, m, 0, 0.312, -0.01, S, 0.005);
  hs.position.set(0, 0.075, 0); S.add(hs); return S; }
function deskPhone(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#2a2e38', { roughness: 0.45 }); const b = box(0.2, 0.05, 0.18, m, 0, 0.03, 0, g, 0.012); b.rotation.x = -0.18;
  box(0.06, 0.03, 0.17, m, -0.07, 0.07, 0, g, 0.012); noInk(box(0.08, 0.004, 0.05, glowMat('#bfe8ff', 0.9), 0.04, 0.062, -0.04, g, 0)).rotation.x = -0.18;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) noInk(box(0.014, 0.006, 0.012, std('#e8ecf2'), 0.02 + i * 0.022, 0.058 - j * 0.004, 0.0 + j * 0.022, g, 0.002)); return g; }
function photoFrame(p, x, y, z, ry, seed = 1) { const g = grp(p, x, y, z, ry); box(0.13, 0.1, 0.012, std(['#f4f4f0', '#c89a5a', '#2a2e38'][seed % 3], { roughness: 0.5 }), 0, 0.05, 0, g, 0.004);
  const t = canvasTex(130, 100, (c, W, H) => { const r = rng(seed); c.fillStyle = ['#8ad0ff', '#ffd88a', '#a8e8b0'][seed % 3]; c.fillRect(0, 0, W, H); c.fillStyle = '#5ab04a'; c.fillRect(0, H * 0.7, W, H);
    for (let i = 0; i < 2 + seed % 2; i++) { const X = 30 + i * 36; c.fillStyle = CCL[(seed + i) % 8]; c.fillRect(X - 10, 50, 20, 34); c.fillStyle = '#f6f2ea'; c.beginPath(); c.arc(X, 40, 12, 0, 7); c.fill(); c.fillStyle = '#1a1a22'; c.fillRect(X - 5, 38, 3, 4); c.fillRect(X + 3, 38, 3, 4); } });
  noInk(plane(0.11, 0.08, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.05, 0.007, g)); const leg = box(0.02, 0.08, 0.01, std('#2a2e38'), 0, 0.04, -0.03, g, 0.003); leg.rotation.x = 0.4; return g; }
function nameplate(p, x, y, z, ry, name, col = CC.teal) { const g = grp(p, x, y, z, ry); const b = box(0.2, 0.05, 0.03, std(col, { roughness: 0.45 }), 0, 0.025, 0, g, 0.006); b.rotation.x = -0.3;
  const t = noInk(plane(0.18, 0.035, std('#ffffff', { map: signTex(name, '#ffffff', '#1c2440', 512, 100), roughness: 0.5 }), 0, 0.027, 0.017, g)); t.rotation.x = -0.3; return g; }
function binder(p, x, y, z, ry, col = CC.blue, label = 'CALL SCRIPT') { const g = grp(p, x, y, z, ry); box(0.24, 0.045, 0.3, std(col, { roughness: 0.55 }), 0, 0.0225, 0, g, 0.006);
  const t = noInk(plane(0.16, 0.08, std('#ffffff', { map: signTex(label, '#ffffff', col, 512, 220), roughness: 0.6 }), 0, 0.0455, 0, g)); t.rotation.x = -Math.PI / 2; return g; }
function stressBall(p, x, y, z, col = CC.sun) { const g = grp(p, x, y, z); sph(0.03, std(col, { roughness: 0.5 }), 0, 0.03, 0, g, 14, 10); for (const s of [-1, 1]) sph(0.005, std('#1a1316'), s * 0.01, 0.04, 0.026, g, 6, 4);
  const sm = add(new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.0025, 4, 10, Math.PI), std('#1a1316')), 0, 0.027, 0.028, g); sm.rotation.z = Math.PI; sm.userData.noInk = true; return g; }
function waterCooler(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry), w = std('#f4f6f8', { roughness: 0.4 });
  box(0.34, 0.95, 0.34, w, 0, 0.475, 0, g, 0.03); box(0.36, 0.04, 0.36, std('#c8ced8', { metalness: 0.6, roughness: 0.3 }), 0, 0.97, 0, g, 0.01); box(0.24, 0.16, 0.04, std('#dfe4ea', { roughness: 0.4 }), 0, 0.74, 0.17, g, 0.01);
  for (const [s, c] of [[-1, '#3a8af0'], [1, '#e8503a']]) box(0.03, 0.04, 0.03, std(c, { roughness: 0.3 }), s * 0.06, 0.78, 0.2, g, 0.006); box(0.22, 0.02, 0.1, std('#8a929e', { metalness: 0.6 }), 0, 0.6, 0.15, g, 0.004);
  const bt = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.38, 24), new THREE.MeshStandardMaterial({ color: '#7cc8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55 })), 0, 1.2, 0, g); bt.userData.noInk = true;
  noInk(cyl(0.135, 0.135, 0.3, std('#4aa8f0', { roughness: 0.2, transparent: true, opacity: 0.6 }), 0, 1.17, 0, g, 20)); cyl(0.06, 0.15, 0.06, std('#7cc8ff', { roughness: 0.1, transparent: true, opacity: 0.5 }), 0, 1.0, 0, g, 20).userData.noInk = true;
  const cups = cyl(0.04, 0.035, 0.22, std('#ffffff', { roughness: 0.5 }), 0.22, 0.86, 0.0, g, 14); return g; }
function vending(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry); box(0.9, 1.85, 0.8, std(CC.blue, { roughness: 0.35, metalness: 0.2 }), 0, 0.925, 0, g, 0.03);
  noInk(box(0.6, 1.3, 0.02, glowMat('#eaf6ff', 0.5), -0.1, 1.1, 0.4, g, 0)).castShadow = false; const r = rng(77);
  for (let s = 0; s < 5; s++) { const y = 0.55 + s * 0.25; box(0.58, 0.012, 0.1, std('#c8ccd4', { metalness: 0.6 }), -0.1, y, 0.36, g, 0); for (let k = 0; k < 6; k++) box(0.07, 0.15, 0.04, std(CCL[(s * 2 + k) % 8], { roughness: 0.4 }), -0.35 + k * 0.1, y + 0.085, 0.37, g, 0.006).userData.noInk = true; }
  box(0.16, 0.6, 0.03, std('#1c2440', { roughness: 0.3 }), 0.33, 1.25, 0.41, g, 0.01); noInk(box(0.1, 0.06, 0.01, glowMat('#7dff9a', 1.0), 0.33, 1.45, 0.43, g, 0)); box(0.6, 0.18, 0.04, std('#1c2440', { roughness: 0.3 }), -0.1, 0.25, 0.41, g, 0.01);
  plane(0.62, 1.34, new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false }), -0.1, 1.1, 0.42, g).castShadow = false;
  noInk(plane(0.8, 0.16, std('#ffffff', { map: signTex('SNACKS', CC.sun, CC.navy, 512, 100), roughness: 0.5 }), 0, 1.75, 0.405, g)); return g; }
function cafeChair(p, x, z, ry, col) { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.45 }), lg = std('#c8ced8', { metalness: 0.7, roughness: 0.3 });   // faces +z at ry 0, seat 0.45
  box(0.42, 0.04, 0.42, m, 0, 0.45, 0, g, 0.02); const bk = box(0.42, 0.34, 0.04, m, 0, 0.66, -0.2, g, 0.02); bk.rotation.x = -0.1; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.012, 0.012, 0.45, lg, a * 0.18, 0.225, b * 0.18, g, 6); return g; }
function car3D(p, x, z, ry, col, seed = 1) { const g = grp(p, x, -0.15, z, ry), r = rng(seed), body = std(col, { roughness: 0.3, metalness: 0.35 }), gl = std('#2a3e58', { roughness: 0.1, metalness: 0.5 }), tyre = std('#18181c', { roughness: 0.8 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });   // long axis along local x
  const L = 4.3 + r() * 0.4, Wd = 1.8; box(L, 0.62, Wd, body, 0, 0.62, 0, g, 0.12); const cab = box(L * 0.5, 0.5, Wd * 0.86, body, -0.15, 1.15, 0, g, 0.14); box(L * 0.48, 0.42, Wd * 0.88, gl, -0.15, 1.16, 0, g, 0.12);
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const w = cyl(0.34, 0.34, 0.24, tyre, e * L * 0.32, 0.34, s * Wd * 0.44, g, 18); w.rotation.x = Math.PI / 2; const h = cyl(0.2, 0.2, 0.25, chrome, e * L * 0.32, 0.34, s * Wd * 0.44, g, 14); h.rotation.x = Math.PI / 2; h.userData.noInk = true; }
  for (const s of [-1, 1]) { box(0.04, 0.12, 0.34, std('#fff8e0', { roughness: 0.2, emissive: '#fff4d0', emissiveIntensity: 0.2 }), L / 2, 0.72, s * 0.62, g, 0.02); box(0.04, 0.12, 0.3, std('#d8323a', { roughness: 0.3 }), -L / 2, 0.74, s * 0.64, g, 0.02); }
  box(0.05, 0.14, Wd * 0.9, chrome, L / 2 + 0.01, 0.44, 0, g, 0.02); box(0.05, 0.14, Wd * 0.9, chrome, -L / 2 - 0.01, 0.44, 0, g, 0.02); return g; }
function tree3D(p, x, z, s = 1, seed = 1) { const g = grp(p, x, -0.15, z), r = rng(seed); g.scale.setScalar(s); cyl(0.14, 0.2, 2.4, std('#6a4a30', { roughness: 0.9 }), 0, 1.2, 0, g, 8);
  const C = ['#3a8a3a', '#4a9a40', '#2e7a34', '#5aa84a']; for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, d = i ? 0.6 + r() * 0.5 : 0; const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 + r() * 0.5, 1), std(C[i % 4], { roughness: 0.75, flatShading: true })), Math.cos(a) * d, 2.9 + r() * 1.0 + (i ? 0 : 0.6), Math.sin(a) * d, g); b.scale.y = 0.85; }
  return g; }
function lampPost(p, x, z, ry = 0) { const g = grp(p, x, -0.15, z, ry), m = std('#5a606c', { roughness: 0.4, metalness: 0.5 }); cyl(0.2, 0.24, 0.5, std('#c8c4bc', { roughness: 0.8 }), 0, 0.25, 0, g, 12); cyl(0.06, 0.08, 6.5, m, 0, 3.7, 0, g, 10);
  box(0.9, 0.12, 0.3, m, 0.38, 6.9, 0, g, 0.03); noInk(box(0.6, 0.02, 0.2, glowMat('#fff8e0', 0.4), 0.45, 6.83, 0, g, 0)); return g; }

// ===================================================================================================================
// THE CALL CENTRE. x -6..6, z -5..5, ceiling 3.1. Glass wall z = -5. Hero desk (0, 0, -1.0), clerk B desk (2.2, 0, -1.0).
// ===================================================================================================================
export function buildTech(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'tech'; const U = g.userData, Ht = 3.1;
  const T = { floor: carpetTex(), front: plasterTex({ base: '#f2f0ea', seed: 802 }), side: plasterTex({ base: '#2a6ee0', seed: 803 }), kit: plasterTex({ base: '#c8f0e4', seed: 804 }), ceil: ceilTex() };
  const oak = texM(K.planks(THREE, { base: '#e8b878', n: 6, seed: 810, nails: false, butt: false }), { roughness: 0.42 });
  const white = std('#f8f8f6', { roughness: 0.38 }), alu = std('#c8ced8', { metalness: 0.7, roughness: 0.3 }), dalu = std('#3a4050', { metalness: 0.5, roughness: 0.35 }), blk = std('#1c1e26', { roughness: 0.45 });
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false });
  const P = Math.PI;

  // ---- shell: carpet-tile floor, front wall (z = +5), side walls, suspended ceiling; the z = -5 side is all glass
  tbox(12.4, 0.2, 10.4, T.floor, 2, 0, -0.1, 0, g, { roughness: 0.95 });
  tbox(12.4, Ht + 0.2, 0.2, T.front, 2.4, 0, Ht / 2, 5.1, g);
  tbox(0.2, Ht + 0.2, 10.4, T.side, 2.4, -6.1, Ht / 2, 0, g); tbox(0.2, Ht + 0.2, 10.4, T.kit, 2.4, 6.1, Ht / 2, 0, g);
  tbox(12.4, 0.1, 10.4, T.ceil, 1.2, 0, Ht + 0.05, 0, g, { roughness: 0.9, emissive: '#ffffff', emissiveMap: T.ceil.map, emissiveIntensity: 0.5 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  const sk = std('#1c3570', { roughness: 0.6 }); box(12, 0.12, 0.02, sk, 0, 0.06, 4.99, g, 0.004); box(0.02, 0.12, 10, sk, -5.99, 0.06, 0, g, 0.004); box(0.02, 0.12, 10, sk, 5.99, 0.06, 0, g, 0.004);
  // recessed 0.6 x 1.2 troffers (glowing diffuser in a white frame) on the ceiling grid, plus a few round air diffusers
  { const tm = glowMat('#f6faff', 0.85), fr = std('#ffffff', { roughness: 0.4 });
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -4.8 + i * 2.4, z = -3.6 + j * 2.4; box(0.66, 0.03, 1.26, fr, x, Ht - 0.012, z, g, 0.004).userData.noInk = true; noInk(box(0.56, 0.01, 1.16, tm, x, Ht - 0.03, z, g, 0)).castShadow = false;
      for (let k = 1; k < 4; k++) noInk(box(0.56, 0.012, 0.012, fr, x, Ht - 0.036, z - 0.58 + k * 0.29, g, 0)).castShadow = false; }
    for (const [x, z] of [[-3.6, -2.4], [1.2, -2.4], [-1.2, 2.4], [3.6, 2.4]]) { noInk(box(0.56, 0.02, 0.56, fr, x, Ht - 0.015, z, g, 0.004)); for (let k = 0; k < 3; k++) noInk(box(0.44 - k * 0.14, 0.012, 0.44 - k * 0.14, std(k % 2 ? '#dfe3ea' : '#ffffff', { roughness: 0.4 }), x, Ht - 0.03 - k * 0.006, z, g, 0)); } }

  // ---- FLOOR-TO-CEILING GLASS (z = -5): slim dark mullions every 1.5 m, a low transom, a deep sill, half-drawn blinds
  const WF = grp(g, 0, 0, -5); for (let i = 0; i <= 8; i++) box(0.08, Ht, 0.12, dalu, -6 + i * 1.5, Ht / 2, 0, WF, 0.01);
  box(12, 0.08, 0.14, dalu, 0, 0.06, 0, WF, 0.01); box(12, 0.1, 0.14, dalu, 0, Ht - 0.05, 0, WF, 0.01); box(12, 0.05, 0.1, dalu, 0, 2.4, 0, WF, 0.01);
  plane(12, Ht, glass, 0, Ht / 2, 0, WF, 0).castShadow = false;
  { const bl = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(120,120,130,.35)'; c.fillRect(0, i * 16 + 13, W, 3); } }); bl.wrapT = THREE.RepeatWrapping; bl.repeat.set(1, 3);
    for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; const d = [0.5, 0.25, 0.4, 0, 0, 0.3, 0.55, 0.2][i]; noInk(box(1.38, d, 0.02, std('#ffffff', { map: bl, roughness: 0.8 }), -5.25 + i * 1.5, 2.36 - d / 2, 0.12, WF, 0)); noInk(box(1.4, 0.06, 0.06, white, -5.25 + i * 1.5, 2.36, 0.12, WF, 0.01)); } }
  snakePlant(g, -5.5, -4.65, 0.8, CC.sun, 821); snakePlant(g, 5.45, -4.6, 0.85, '#ffffff', 822); leafyPlant(g, -0.05, -4.55, 0.95, CC.teal, 823, '#3aa84a'); snakePlant(g, 2.2, -4.65, 0.7, CC.blue, 824);
  // outside: a patio strip and lawn with a hedge, maples, a parking lot with parked cars and light poles, two office blocks; painted park behind
  const OUT = grp(g); box(150, 0.2, 60, std('#6ab84a', { roughness: 1 }), 0, -0.25, -30, OUT, 0).userData.noInk = true;
  { const lawnT = canvasTex(1024, 1024, (x, W, H) => { const r = rng(91); x.fillStyle = '#6ab84a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { x.fillStyle = i % 2 ? 'rgba(120,210,80,.55)' : 'rgba(80,170,60,.55)'; x.fillRect(0, i * H / 30, W, H / 60); } for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(40,110,40,.35)' : 'rgba(170,230,120,.35)'; x.fillRect(r() * W, r() * H, 2, 4); } });
    lawnT.wrapS = lawnT.wrapT = THREE.RepeatWrapping; lawnT.repeat.set(12, 7); const lp = plane(60, 34, std('#ffffff', { map: lawnT, roughness: 1 }), 0, -0.149, -22, OUT); lp.rotation.x = -P / 2; lp.userData.noInk = true; }
  box(12.4, 0.12, 1.6, std('#d8d2c6', { roughness: 0.8 }), 0, -0.1, -5.9, OUT, 0).userData.noInk = true; box(60, 0.06, 1.6, std('#e8e2d4', { roughness: 0.9 }), 0, -0.13, -8.0, OUT, 0).userData.noInk = true;
  { const hm = [std('#2e7a34', { roughness: 0.8, flatShading: true }), std('#3a8a3a', { roughness: 0.8, flatShading: true })]; for (let i = 0; i < 26; i++) { const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), hm[i % 2]), -13 + i * 1.04, 0.15, -7.0, OUT); b.scale.set(1.3, 0.8, 1); } }
  { const asp = canvasTex(1024, 512, (x, W, H) => { const r = rng(61); x.fillStyle = '#5a5e68'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(30,30,36,.35)' : 'rgba(150,150,160,.3)'; x.fillRect(r() * W, r() * H, 2, 2); }
      x.fillStyle = '#f4f4f0'; for (let i = 0; i <= 20; i++) { x.fillRect(i * W / 20 - 3, 0, 6, H * 0.3); x.fillRect(i * W / 20 - 3, H * 0.62, 6, H * 0.38); } x.fillStyle = CC.sun; x.fillRect(0, H * 0.45, W, 6); });
    const ap = plane(60, 14, std('#ffffff', { map: asp, roughness: 0.9 }), 0, -0.145, -15.8, OUT); ap.rotation.x = -P / 2; ap.userData.noInk = true; }
  { const CAR = ['#f4f4f6', '#c8ccd4', '#2a3a6a', '#1a1c22', '#3a7ac8', '#8a1e24', '#e8e0c8', '#4a7a5a']; let k = 0;
    for (const z of [-11.8, -19.6]) for (let i = 0; i < 12; i++) { if ((i * 7 + k) % 5 === 2) { k++; continue; } car3D(OUT, -8.5 + i * 3.0 + (k % 2) * 0.15, z, P / 2 + (z < -15 ? P : 0), CAR[(i * 3 + k++) % CAR.length], 100 + i + k); } }
  for (const x of [-7.5, -1.5, 4.5, 10.5]) lampPost(OUT, x, -15.8, x < 0 ? 0 : P);
  for (const [x, z, s, sd] of [[-5.0, -9.2, 1.0, 1], [-0.8, -9.4, 1.15, 2], [3.6, -9.1, 0.95, 3], [7.8, -9.3, 1.1, 4], [-9.5, -9.0, 1.1, 5], [-3.2, -22.5, 1.3, 6], [5.2, -23.5, 1.4, 7]]) tree3D(OUT, x, z, s, sd);
  { const blk3 = (x, z, w, fl, d, trim) => { const PV = grp(OUT, x, -0.15, z), h = fl * 3.6;
      const fac = canvasTex(1024, 1024, (c, W2, H2) => { c.fillStyle = '#e4d8c0'; c.fillRect(0, 0, W2, H2); for (let k = 0; k < fl; k++) { const y0 = k * H2 / fl + H2 / fl * 0.22, hh = H2 / fl * 0.6, gr = c.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, '#d6f0ff'); gr.addColorStop(1, '#5a96c0'); c.fillStyle = gr; c.fillRect(0, y0, W2, hh);
          c.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 190, y0); c.lineTo(i * 190 + 70, y0); c.lineTo(i * 190 + 20, y0 + hh); c.lineTo(i * 190 - 50, y0 + hh); c.fill(); }
          c.fillStyle = 'rgba(30,50,80,.45)'; for (let i = 1; i < 16; i++) c.fillRect(i * W2 / 16 - 2, y0, 4, hh); } });
      const fm = new THREE.MeshStandardMaterial({ map: fac, roughness: 0.5, emissive: '#3a5a7a', emissiveIntensity: 0.1 }); box(w, h, d, fm, 0, h / 2, 0, PV, 0.02);
      box(w + 0.4, 0.5, d + 0.4, std(trim, { roughness: 0.5 }), 0, h + 0.25, 0, PV, 0.02); box(w * 0.3, 1.6, d * 0.4, std('#c8c4bc', { roughness: 0.6 }), w * 0.2, h + 1.3, 0, PV, 0.02); };
    blk3(-10, -30, 16, 4, 10, '#f4f4f0'); blk3(10, -33, 18, 5, 10, '#cfc4ac'); }
  const cam = liveScreen(70, 28, 3584, 1434, (x, W, H) => drawOfficePark(x, W, H, 21)); cam.mesh.material.toneMapped = true; cam.mesh.position.set(0, 4, -38); g.add(cam.mesh); U.windowBg = cam; cam.draw = (x, W, H) => drawOfficePark(x, W, H, 21);
  for (const sd of [-1, 1]) { const th = 0.9, wing = new THREE.Mesh(new THREE.PlaneGeometry(60, 28), cam.mesh.material); wing.position.set(sd * (35 + 30 * Math.cos(th)), 4, -38 + 30 * Math.sin(th)); wing.rotation.y = -sd * th; wing.userData.noInk = true; wing.userData.noCheck = true; g.add(wing); }

  // ---- x = -6 BLUE FEATURE WALL: a wave graphic with WE'RE HERE TO HELP!, a TEAM STARS board, the queue board over a cabinet
  { const mural = canvasTex(2048, 1024, (x, W, H) => { x.clearRect(0, 0, W, H);
      for (let k = 0; k < 4; k++) { x.fillStyle = [CC.teal, CC.aqua, CC.sky, '#ffffff'][k]; x.globalAlpha = k === 3 ? 0.35 : 0.9; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) x.lineTo(i * W / 40, H * (0.78 + k * 0.05) - Math.sin(i * 0.4 + k) * 40); x.lineTo(W, H); x.fill(); } x.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { const r = rng(400 + i), cx = r() * W, cy = H * (0.3 + r() * 0.4); x.fillStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(cx, cy, 14 + r() * 30, 0, 7); x.fill(); }
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, "WE'RE HERE TO HELP!", W * 0.9, 150); x.lineWidth = 24; x.strokeStyle = CC.navy; x.strokeText("WE'RE HERE TO HELP!", W * 0.5, H * 0.16); x.fillText("WE'RE HERE TO HELP!", W * 0.5, H * 0.16);
      x.fillStyle = CC.sun; for (const u of [0.07, 0.93]) { x.beginPath(); for (let j = 0; j < 10; j++) { const a = -P / 2 + j * P / 5, q = j % 2 ? 26 : 62; x.lineTo(W * u + Math.cos(a) * q, H * 0.16 + Math.sin(a) * q); } x.fill(); } });
    noInk(plane(9.0, 2.6, std('#ffffff', { map: mural, transparent: true, roughness: 0.8 }), -5.995, 1.6, 0.4, g, P / 2));
    // TEAM STARS cork board (z -4.2..-2.6) with sticky-style staff photos and gold stars
    const MS = grp(g, -5.98, 1.45, -3.4, P / 2); box(1.7, 1.2, 0.05, oak, 0, 0, 0.025, MS, 0.01);
    noInk(plane(1.6, 1.1, std('#ffffff', { map: canvasTex(1024, 704, (x, W, H) => { const r = rng(56); x.fillStyle = '#c89a62'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,80,40,.3)' : 'rgba(240,200,150,.3)'; x.fillRect(r() * W, r() * H, 2, 2); }
      x.fillStyle = CC.navy; rr(x, 220, 16, 584, 96, 20); x.fill(); x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.fillText('TEAM STARS', 512, 88);
      for (let i = 0; i < 6; i++) { const X = 70 + (i % 3) * 310, Y = 150 + Math.floor(i / 3) * 270; x.save(); x.translate(X + 120, Y + 110); x.rotate((r() - 0.5) * 0.12); x.fillStyle = '#ffffff'; x.fillRect(-120, -110, 240, 230);
        x.fillStyle = ['#bfe0ff', '#ffe8a8', '#c8f0d0'][i % 3]; x.fillRect(-104, -96, 208, 160); x.fillStyle = CCL[i % 8]; x.beginPath(); x.ellipse(0, 70, 70, 50, 0, P, 0); x.fill(); x.fillStyle = '#f6f2ea'; x.beginPath(); x.arc(0, -12, 46, 0, 7); x.fill();
        x.fillStyle = ['#1a1210', '#6a3a1a', '#c8a050'][i % 3]; x.beginPath(); x.ellipse(0, -40, 46, 22, 0, P, 0); x.fill(); x.fillStyle = '#1a1a22'; x.fillRect(-18, -14, 7, 10); x.fillRect(12, -14, 7, 10);
        x.strokeStyle = '#1a1a22'; x.lineWidth = 4; x.beginPath(); x.arc(0, 4, 14, 0.2, P - 0.2); x.stroke(); x.fillStyle = '#1c2440'; x.font = '800 26px Poppins'; x.fillText(['TOP CALLER', 'MOST HELPFUL', 'FAST FIXER', 'NICEST VOICE', '5 STARS', 'TEAM SPIRIT'][i], 0, 100); x.restore();
        x.fillStyle = CC.sun; x.beginPath(); for (let j = 0; j < 10; j++) { const a = -P / 2 + j * P / 5, q = j % 2 ? 14 : 32; x.lineTo(X + 225 + Math.cos(a) * q, Y + 10 + Math.sin(a) * q); } x.fill(); } }), roughness: 0.85 }), 0, 0, 0.052, MS)); }
  { const TV = grp(g, -5.94, 1.75, 0.6, P / 2); box(1.68, 0.98, 0.06, blk, 0, 0, 0.03, TV, 0.012); const tv = liveScreen(1.6, 0.9, 1600, 900, drawQueue); tv.mesh.position.set(0, 0, 0.0615); TV.add(tv.mesh); U.tv = tv;
    noInk(box(0.06, 0.012, 0.01, glowMat('#3aff8a', 1.2), 0.75, -0.475, 0.065, TV, 0)).castShadow = false; }
  { const CN = grp(g, -5.72, 0, 0.6, P / 2); box(2.2, 0.7, 0.44, white, 0, 0.36, 0, CN, 0.03); for (let i = 0; i < 4; i++) { box(0.52, 0.6, 0.012, std(i % 2 ? '#e8ecf2' : '#dfe6ee', { roughness: 0.45 }), -0.8 + i * 0.535, 0.37, 0.222, CN, 0.01); box(0.16, 0.02, 0.02, alu, -0.8 + i * 0.535, 0.6, 0.235, CN, 0.004); }
    for (let i = 0; i < 7; i++) box(0.05, 0.28, 0.22, std(CCL[i % 8], { roughness: 0.5 }), -0.95 + i * 0.06, 0.86, -0.04, CN, 0.004); binder(CN, -0.25, 0.72, 0.02, 0.2, CC.teal, 'TRAINING'); mug(CN, 0.2, 0.72, 0.06, CC.sun); succulent(CN, 0.7, 0.72, 0.0, CC.blue, 3);
    // a small printer
    const PR = grp(CN, 0.45, 0.72, -0.02); box(0.4, 0.2, 0.32, std('#eceef2', { roughness: 0.4 }), 0, 0.1, 0, PR, 0.02); box(0.34, 0.02, 0.18, std('#3a3e48'), 0, 0.2, 0.06, PR, 0.004); papers(PR, 0, 0.205, 0.04, 0, 3, 9, 'ACCOUNT'); }
  leafyPlant(g, -5.55, -1.3, 1.0, CC.teal, 831, '#3aa84a'); leafyPlant(g, -5.55, 2.15, 0.9, '#ffffff', 832, '#4ab84a');

  // ---- DESKS. Agent side +z (local z +0.75), monitors at the back, low fabric partitions (back + two short side returns),
  // a headset on a stand at every seat. deskSet returns { screen, headset }.
  const HEADS = [];
  const deskSet = (x, z, o = {}) => { const D = grp(g, x, 0, z), r = rng(o.seed || 1), sd = o.seed || 1; box(1.5, 0.035, 0.75, std('#eeede8', { roughness: 0.6 }), 0, 0.7325, 0, D, 0.012); box(1.5, 0.012, 0.75, std(o.edge || CC.teal, { roughness: 0.5 }), 0, 0.708, 0, D, 0.004).userData.noInk = true;
    for (const s of [-1, 1]) { box(0.07, 0.68, 0.07, alu, s * 0.66, 0.36, 0, D, 0.01); box(0.07, 0.04, 0.68, alu, s * 0.66, 0.02, 0, D, 0.01); box(0.07, 0.04, 0.6, alu, s * 0.66, 0.7, 0, D, 0.01); }
    box(1.3, 0.05, 0.05, alu, 0, 0.66, -0.2, D, 0.01); box(0.42, 0.55, 0.5, std('#d8dce4', { roughness: 0.5 }), -(o.sideM ?? -1) * 0.42, 0.3, -0.05, D, 0.02);   // drawer pedestal
    // fabric partitions: back panel (full width, to 1.18) and short side returns, aluminium caps
    const fc = std(o.felt || '#6a8ad4', { roughness: 0.95 }), cap = alu; box(1.56, 1.12, 0.05, fc, 0, 0.62, -0.4, D, 0.015); box(1.58, 0.03, 0.07, cap, 0, 1.19, -0.4, D, 0.006);
    for (const s of [-1, 1]) { box(0.05, 1.0, 0.42, fc, s * 0.78, 0.56, -0.2, D, 0.012); box(0.07, 0.03, 0.44, cap, s * 0.78, 1.07, -0.2, D, 0.006); }
    const pins = canvasTex(512, 128, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 7; i++) { c.fillStyle = ['#fff59a', '#bfe8ff', '#c8f08a', '#ffd8a8', '#e0d0ff'][(i + sd) % 5]; c.save(); c.translate(30 + i * 68, 64); c.rotate((i % 2 - 0.5) * 0.2); c.fillRect(-28, -30, 56, 56); c.fillStyle = 'rgba(40,40,60,.6)'; c.fillRect(-20, -16, 40, 4); c.fillRect(-20, -4, 30, 4); c.fillRect(-20, 8, 36, 4); c.restore(); } });
    noInk(plane(0.9, 0.22, std('#ffffff', { map: pins, transparent: true, roughness: 0.9 }), o.main ? 0.25 : -0.2, 1.02, -0.372, D));
    if (o.poster) noInk(plane(0.3, 0.22, std('#ffffff', { map: signTex(o.poster, CC.sun, CC.navy, 512, 380), roughness: 0.7 }), o.main ? -0.5 : 0.5, 1.0, -0.372, D));
    const scr = o.screen || null; monitor(D, 0, 0.75, -0.2, 0, scr ? 0.62 : 0.56, scr ? 0.38 : 0.33, scr || ccUi(o.ui || 'acct', sd), o.mcol);
    const sm = o.sideM ?? -1; monitor(D, sm * 0.56, 0.75, -0.13, -sm * 0.5, 0.44, 0.27, ccUi(o.ui2 || 'kb', sd + 7));
    keyboard(D, -0.02, 0.75, 0.15); box(0.06, 0.02, 0.1, std('#f2f3f6', { roughness: 0.4 }), 0.3, 0.76, 0.16, D, 0.01); noInk(box(0.22, 0.004, 0.18, std(o.pad || CC.navy, { roughness: 0.9 }), 0.3, 0.752, 0.16, D, 0));
    const hs = makeHeadset(null, { accent: o.hsAcc || CC.teal, ink: false }); headsetStand(D, -sm * 0.4, 0.75, -0.02, sm * 0.4, hs); HEADS.push(hs);
    mug(D, -sm * 0.58, 0.75, 0.12, o.mug || CC.sun, 1.2); if (r() < 0.7) mug(D, sm * 0.36, 0.75, 0.22, '#ffffff', 0.4);
    photoFrame(D, sm * 0.66, 0.75, -0.22, -sm * 0.4, sd); binder(D, -sm * 0.5, 0.75, 0.25, -sm * 0.15, CCL[sd % 8]);
    if (sd % 3 === 0) stressBall(D, sm * 0.22, 0.75, 0.24, CCL[(sd + 2) % 8]); else if (sd % 3 === 1) succulent(D, -sm * 0.66, 0.75, -0.3, CCL[sd % 8], sd); else bottle(D, -sm * 0.66, 0.75, -0.26, CCL[(sd * 3) % 8]);
    if (o.name) nameplate(D, sm * 0.62, 0.75, 0.04, -sm * 0.3, o.name, CCL[sd % 8]);
    taskChair(g, x, z + 0.75, P + (o.rot || 0), o.chair || CC.blue, o.lowBack ? 0.3 : 0.5);
    return { scr, hs }; };
  const sA = liveScreen(0.62, 0.38, 1280, 784, drawAccount), sB = liveScreen(0.62, 0.38, 1280, 784, drawAccount);
  const dA = deskSet(0, -1.0, { screen: sA, main: true, chair: CC.navy, felt: '#5a7ccc', edge: CC.sun, lowBack: true, seed: 1, mug: CC.orange, sideM: -1, name: 'KAREN', hsAcc: CC.teal, poster: 'SMILE! THEY CAN HEAR IT' });
  const dB = deskSet(2.2, -1.0, { screen: sB, chair: CC.teal, felt: '#4aa8b8', edge: CC.orange, lowBack: true, seed: 2, mug: '#ffffff', sideM: 1, name: 'MIKE', hsAcc: CC.sun });
  U.screen = dA.scr; U.screenB = dB.scr; U.headsetA = dA.hs; U.headsetB = dB.hs; HEADS.length = 0;
  deskSet(-2.2, -1.0, { chair: CC.blue, felt: '#6a8ad4', edge: CC.lime, seed: 3, ui: 'chat', rot: 0.25 }); deskSet(4.4, -1.0, { chair: CC.navy, felt: '#5a7ccc', edge: CC.teal, seed: 4, ui: 'queue', rot: -0.2, sideM: 1 });
  [[-3.3, CC.teal, '#4aa8b8'], [-1.1, CC.blue, '#6a8ad4'], [1.1, CC.navy, '#5a7ccc'], [3.3, CC.teal, '#4aa8b8']].forEach(([x, ch, f], i) => deskSet(x, -3.3, { chair: ch, felt: f, edge: CCL[(i + 3) % 8], seed: 5 + i, ui: ['acct', 'chat', 'acct', 'queue'][i], rot: [0.3, -0.15, 0.2, -0.3][i], sideM: i % 2 ? 1 : -1 }));
  // row 3 (front half, z = +1.9): the agents there sit at z = +2.65 facing -z, so the agent cam sees their faces behind the hero
  [[-2.2, CC.blue, '#6a8ad4'], [0, CC.teal, '#4aa8b8'], [2.2, CC.navy, '#5a7ccc']].forEach(([x, ch, f], i) => deskSet(x, 1.9, { chair: ch, felt: f, edge: CCL[(i + 5) % 8], seed: 9 + i, ui: ['acct', 'kb', 'chat'][i], rot: [0.15, -0.1, 0.2][i], sideM: i % 2 ? 1 : -1, poster: i === 1 ? 'CALL OF THE DAY!' : '' }));
  // monitor glow on the seated agents' faces
  pointLight(set, '#cfe6ff', 0.25, 1.1, 0, 1.15, -0.95, g, 'fixed'); pointLight(set, '#cfe6ff', 0.22, 1.1, 2.2, 1.15, -0.95, g, 'fixed');
  // the big hanging CUSTOMER CARE sign over row 1 (double-sided), and a WE'RE HERE TO HELP! banner over row 3 facing the windows
  { const SG = grp(g, 1.1, 2.55, -1.15); box(2.9, 0.56, 0.08, std(CC.blue, { roughness: 0.45 }), 0, 0, 0, SG, 0.05); box(3.0, 0.06, 0.1, std(CC.teal, { roughness: 0.45 }), 0, -0.3, 0, SG, 0.02);
    const st = signTex('CUSTOMER CARE', CC.blue, '#ffffff', 2048, 380); for (const s of [1, -1]) noInk(plane(2.8, 0.5, std('#ffffff', { map: st, roughness: 0.5 }), 0, 0.01, s * 0.042, SG, s > 0 ? 0 : P));
    for (const s of [-1, 1]) cyl(0.004, 0.004, Ht - 2.55 - 0.28, dalu, s * 1.25, (Ht - 2.55 + 0.28) / 2, 0, SG, 4).userData.noInk = true;
    const BN = grp(g, -1.1, 2.45, 2.25); const bt = signTex("WE'RE HERE TO HELP!", CC.sun, CC.navy, 2048, 300); box(3.4, 0.5, 0.03, std(CC.sun, { roughness: 0.7 }), 0, 0, 0, BN, 0.01); for (const s of [1, -1]) noInk(plane(3.3, 0.44, std('#ffffff', { map: bt, roughness: 0.7 }), 0, 0, s * 0.017, BN, s > 0 ? 0 : P));
    for (const s of [-1, 1]) { cyl(0.012, 0.012, 3.5, alu, 0, 0.27, 0, BN, 6).rotation.z = P / 2; cyl(0.004, 0.004, Ht - 2.72, dalu, s * 1.6, (Ht - 2.45 + 0.27) / 2, 0, BN, 4).userData.noInk = true; }
    // a string of little blue/teal/yellow pennants along row 2 for cheer
    const fl = 16; for (let i = 0; i < fl; i++) { const u = i / (fl - 1), x = -4.4 + u * 8.8, y = 2.55 - Math.sin(u * P) * 0.16; const tri = new THREE.Shape(); tri.moveTo(-0.09, 0); tri.lineTo(0.09, 0); tri.lineTo(0, -0.2); tri.closePath();
      const m = add(new THREE.Mesh(new THREE.ShapeGeometry(tri), std([CC.blue, CC.teal, CC.sun, CC.sky][i % 4], { roughness: 0.7, side: THREE.DoubleSide })), x, y, -2.3, g); m.castShadow = false; }
    noInk(add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(15)].map((_, i) => { const u = i / 14; return new THREE.Vector3(-4.4 + u * 8.8, 2.55 - Math.sin(u * P) * 0.16, -2.3); })), 40, 0.005, 4), std('#f4f4f0')), 0, 0, 0, g)); }

  // ---- BREAK AREA (front-left, x -6..-3.2, z 3.1..5): water cooler, vending machine, two café tables with chairs, a rug
  { const rug = add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.015, 1.9), std('#ffffff', { map: canvasTex(1024, 700, (x, W, H) => { x.fillStyle = CC.mint; x.fillRect(0, 0, W, H); x.fillStyle = CC.teal; for (let i = 0; i < 12; i++) x.fillRect(i * W / 12, 0, W / 36, H); x.strokeStyle = CC.navy; x.lineWidth = 30; x.strokeRect(15, 15, W - 30, H - 30); }), roughness: 1 })), -4.55, 0.008, 4.0, g); rug.userData.noInk = true; rug.castShadow = false;
    for (const [tx, tz, c] of [[-5.1, 3.7, CC.sun], [-3.85, 4.25, CC.sky]]) { const RT = grp(g, tx, 0, tz); cyl(0.36, 0.36, 0.04, std('#f8f8f6', { roughness: 0.35 }), 0, 0.74, 0, RT, 32); cyl(0.37, 0.37, 0.015, std(c, { roughness: 0.4 }), 0, 0.715, 0, RT, 32).userData.noInk = true; cyl(0.04, 0.04, 0.7, alu, 0, 0.37, 0, RT, 10); cyl(0.24, 0.26, 0.03, alu, 0, 0.015, 0, RT, 20);
      mug(RT, -0.1, 0.76, 0.06, c); if (tx < -4) { papers(RT, 0.12, 0.76, -0.05, 0.4, 2, 12, 'MENU'); } else mug(RT, 0.12, 0.76, -0.08, '#ffffff'); }
    cafeChair(g, -5.1, 3.15, 0, CC.teal); cafeChair(g, -5.65, 3.95, P / 2 + 0.2, CC.orange); cafeChair(g, -3.85, 3.7, 0, CC.blue); cafeChair(g, -3.3, 4.5, -P / 2 - 0.3, CC.sun);
    waterCooler(g, -2.75, 4.7, P); vending(g, -5.45, 4.5, P / 2 + 0.0); }

  // ---- FRONT WALL (z = +5): a TODAY'S GOALS whiteboard, a big clock, a call-centre motto poster and acoustic panels
  { const r = rng(71); [[-1.9, 1.9, CC.blue], [-1.2, 1.9, CC.teal], [-1.9, 2.5, CC.sky], [-1.2, 2.5, CC.navy]].forEach(([x, y, c]) => box(0.6, 0.55, 0.05, std(c, { roughness: 0.95 }), x, y, 4.97, g, 0.02));
    const ck = grp(g, 1.0, 2.35, 4.985, P); cyl(0.38, 0.38, 0.06, std(CC.navy, { roughness: 0.4 }), 0, 0, 0, ck, 40).rotation.x = P / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(0.33, 40), std('#ffffff', { map: canvasTex(512, 512, (x, W, H) => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { const a = i / 12 * P * 2; x.fillStyle = i % 3 ? CC.navy : CC.teal; x.fillRect(W / 2 + Math.sin(a) * 210 - 8, H / 2 - Math.cos(a) * 210 - 22, 16, 44); }
      x.lineCap = 'round'; x.strokeStyle = CC.navy; x.lineWidth = 22; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 120 * Math.sin(2.3 / 12 * 6.283), H / 2 - 120 * Math.cos(2.3 / 12 * 6.283)); x.stroke(); x.lineWidth = 14; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 180 * Math.sin(0.45 * 6.283), H / 2 - 180 * Math.cos(0.45 * 6.283)); x.stroke(); x.fillStyle = CC.teal; x.beginPath(); x.arc(W / 2, H / 2, 16, 0, 7); x.fill(); }), roughness: 0.4 })), 0, 0, 0.032, ck));
    const WB = grp(g, 3.0, 1.5, 4.98, P); box(1.8, 1.05, 0.04, alu, 0, 0, 0.02, WB, 0.01);
    noInk(plane(1.72, 0.97, std('#ffffff', { map: canvasTex(1720, 970, (x, W, H) => { x.fillStyle = '#fbfcfe'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; x.lineWidth = 9;
      x.fillStyle = CC.blue; x.font = '700 92px Poppins'; x.fillText("TODAY'S GOALS", 60, 120); x.strokeStyle = '#2a2a34'; ['Answer in 30 seconds', 'Fix it on the first call', 'Be friendly!'].forEach((t, i) => { x.beginPath(); x.arc(90, 250 + i * 150, 24, 0, 7); x.stroke(); x.fillStyle = '#2a2a34'; x.font = '700 64px Poppins'; x.fillText(t, 140, 272 + i * 150); });
      x.strokeStyle = '#22b45a'; x.lineWidth = 12; for (const k of [0, 1]) { x.beginPath(); x.moveTo(72, 250 + k * 150); x.lineTo(90, 270 + k * 150); x.lineTo(120, 222 + k * 150); x.stroke(); }
      x.fillStyle = CC.teal; x.font = '700 80px Poppins'; x.fillText('1,284 CALLS!', 960, 830); x.strokeStyle = CC.teal; x.beginPath(); x.moveTo(940, 862); x.lineTo(1560, 858); x.stroke(); }), roughness: 0.25 }), 0, 0, 0.042, WB));
    box(1.4, 0.03, 0.07, alu, 0, -0.55, 0.06, WB, 0.006);
    const PS = grp(g, -3.2, 1.85, 4.98, P); box(0.95, 1.25, 0.03, std('#1c2440'), 0, 0, 0.015, PS, 0.006); noInk(plane(0.88, 1.18, std('#ffffff', { map: canvasTex(704, 944, (x, W, H) => { const gg = x.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, CC.sky); gg.addColorStop(1, CC.teal); x.fillStyle = gg; x.fillRect(0, 0, W, H);
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W / 2, H * 0.36, 170, 0, 7); x.fill(); x.strokeStyle = CC.navy; x.lineWidth = 22; x.beginPath(); x.arc(W / 2, H * 0.38, 90, 0.25, P - 0.25); x.stroke(); x.fillStyle = CC.navy; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * 56, H * 0.31, 16, 24, 0, 0, 7); x.fill(); }
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; fitText(x, 'EVERY CALL', W * 0.86, 90); x.fillText('EVERY CALL', W / 2, H * 0.72); fitText(x, 'MATTERS', W * 0.86, 110); x.fillText('MATTERS', W / 2, H * 0.86); }), roughness: 0.6 }), 0, 0, 0.032, PS)); }
  leafyPlant(g, 0.25, 4.55, 1.05, CC.sun, 841, '#3aa84a'); snakePlant(g, 5.5, 4.55, 0.9, CC.blue, 842);

  // ---- KITCHENETTE along x = +6 (z 1.2..4.4): counter, blue-and-white tile splash, teal uppers, drinks fridge, fruit, coffee
  { const KT = grp(g, 5.68, 0, 2.6, -P / 2);   // local +z faces into the room (-x); local x runs along the wall (toward -z)
    const tiles = canvasTex(1024, 256, (x, W, H) => { x.fillStyle = '#f4f0e8'; x.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 5 === 0 ? CC.sun : (i * 3 + j) % 4 === 0 ? CC.teal : (i + j) % 2 ? '#ffffff' : CC.sky; x.fillRect(i * 64 + 3 + (j % 2) * 32, j * 64 + 3, 58, 58); } });
    noInk(plane(2.6, 0.6, std('#ffffff', { map: tiles, roughness: 0.25 }), -0.3, 1.25, -0.3, KT));
    box(2.6, 0.86, 0.62, std('#ffffff', { roughness: 0.4 }), -0.3, 0.45, 0, KT, 0.02); box(2.66, 0.04, 0.66, oak, -0.3, 0.9, 0, KT, 0.01);
    for (let i = 0; i < 5; i++) { box(0.5, 0.7, 0.012, std([CC.teal, CC.blue, CC.teal, CC.blue, CC.teal][i], { roughness: 0.4 }), -1.33 + i * 0.52, 0.47, 0.316, KT, 0.01); box(0.16, 0.015, 0.02, alu, -1.33 + i * 0.52, 0.76, 0.33, KT, 0.004); }
    for (let i = 0; i < 4; i++) box(0.62, 0.6, 0.36, std(CC.teal, { roughness: 0.4 }), -1.25 + i * 0.64, 2.1, -0.12, KT, 0.02);
    box(0.5, 0.02, 0.36, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0.5, 0.925, 0.02, KT, 0.01); cyl(0.015, 0.015, 0.3, alu, 0.5, 1.07, -0.2, KT, 8); const sp = cyl(0.013, 0.013, 0.18, alu, 0.5, 1.21, -0.12, KT, 8); sp.rotation.x = P / 2;
    { const CM = grp(KT, -1.2, 0.92, -0.05); box(0.34, 0.44, 0.32, std('#2a2c34', { roughness: 0.35, metalness: 0.3 }), 0, 0.22, 0, CM, 0.03); box(0.3, 0.08, 0.06, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0, 0.3, 0.17, CM, 0.01); noInk(box(0.1, 0.05, 0.005, glowMat('#7ad0ff', 1.2), 0.08, 0.38, 0.162, CM, 0)).castShadow = false; mug(CM, 0, 0.02, 0.12, '#ffffff');
      for (let i = 0; i < 4; i++) mug(KT, -0.85 + i * 0.1, 0.92, 0.12, [CC.sun, '#ffffff', CC.teal, CC.blue][i], i); }
    { const FB = grp(KT, -0.45, 0.92, 0.05); const bowl = add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 10, 0, P * 2, P / 2, P / 2), std(CC.sky, { roughness: 0.35, side: THREE.DoubleSide })), 0, 0.15, 0, FB); bowl.scale.y = 0.75; const r = rng(88);
      for (let i = 0; i < 9; i++) { const a = r() * P * 2, d = r() * 0.1; const k = i % 3; sph(k === 1 ? 0.045 : 0.042, std(['#e8302a', '#ff9a1a', '#8ad04a'][k], { roughness: 0.4 }), Math.cos(a) * d, 0.07 + (i > 5 ? 0.06 : 0), Math.sin(a) * d, FB, 12, 8); } }
    { const FR = grp(KT, 1.45, 0, -0.02); box(0.78, 1.95, 0.66, std('#2a2c34', { roughness: 0.35, metalness: 0.3 }), 0, 0.975, 0, FR, 0.02); noInk(box(0.66, 1.7, 0.02, glowMat('#eaf6ff', 0.55), 0, 1.0, -0.28, FR, 0)).castShadow = false;
      for (let s = 0; s < 5; s++) { const y = 0.25 + s * 0.34; box(0.66, 0.015, 0.5, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, y, 0, FR, 0); for (let k = 0; k < 7; k++) { const c = CCL[(s * 3 + k) % 8], tall = (s + k) % 3 === 0; cyl(0.032, 0.032, tall ? 0.24 : 0.12, std(c, { roughness: 0.3, metalness: 0.3 }), -0.27 + k * 0.09, y + (tall ? 0.12 : 0.06), 0.12, FR, 12); } }
      plane(0.66, 1.7, new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false }), 0, 1.0, 0.335, FR).castShadow = false;
      box(0.04, 0.6, 0.04, alu, -0.3, 1.1, 0.36, FR, 0.01); noInk(plane(0.5, 0.1, std('#ffffff', { map: signTex('DRINKS', CC.blue, '#ffffff', 512, 100), roughness: 0.5 }), 0, 1.86, 0.337, FR)); }
    for (let i = 0; i < 2; i++) { const ST = grp(g, 4.75, 0, 3.2 + i * 0.9); cyl(0.2, 0.2, 0.05, std([CC.sun, CC.teal][i], { roughness: 0.5 }), 0, 0.7, 0, ST, 20); cyl(0.025, 0.025, 0.7, alu, 0, 0.35, 0, ST, 8); cyl(0.2, 0.22, 0.02, alu, 0, 0.01, 0, ST, 20); const ft = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 20), alu), 0, 0.3, 0, ST); ft.rotation.x = P / 2; } }
  leafyPlant(g, 5.5, -2.5, 0.95, CC.blue, 851, '#3aa84a'); leafyPlant(g, 5.5, 0.6, 0.85, CC.sun, 852, '#4ab84a');

  // ---- lights: bright daylight fill from the troffers and the window wall
  pointLight(set, '#f4f8ff', 0.9, 9, 0, 2.2, 0.6, g, 'fixed'); pointLight(set, '#fff4e0', 0.8, 7, -3.0, 2.2, -2.6, g, 'fixed'); pointLight(set, '#fff4e0', 0.8, 7, 3.0, 2.2, -2.6, g, 'fixed');
  pointLight(set, '#f4f8ff', 0.6, 6, -2.5, 2.2, 3.0, g, 'fixed'); pointLight(set, '#f4f8ff', 0.6, 6, 3.0, 2.2, 3.0, g, 'fixed'); pointLight(set, '#fff0d0', 0.7, 5, 0, 2.0, -4.4, g, 'fixed');
  pointLight(set, '#eef4ff', 0.45, 2.6, 0.6, 2.4, -1.5, g, 'lamp'); pointLight(set, '#eef4ff', 0.45, 2.6, 2.8, 2.4, -1.5, g, 'lamp'); pointLight(set, '#eef4ff', 0.4, 2.6, -0.4, 2.4, 1.6, g, 'lamp');
  ink(g, 0.009); cam.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  U.anchors = { seatH: 0.48, seatA: [0, 0.48, -0.25, P], seatB: [2.2, 0.48, -0.25, P], floorA: [0, 0, -0.25, P], floorB: [2.2, 0, -0.25, P], deskTops: [[0, 0.75, -1.0], [2.2, 0.75, -1.0]],
    screenPos: wp(U.screen.mesh), screenBPos: wp(U.screenB.mesh), tvPos: wp(U.tv.mesh), headsetAPos: wp(U.headsetA), headsetBPos: wp(U.headsetB),
    // seated background agents (sit facing their monitors, -z): two in row 3 behind the hero in the agent cams, two in row 2 by the windows
    agentSeats: [[-2.2, 0.48, 2.65, P + 0.15], [0, 0.48, 2.65, P - 0.1], [-1.1, 0.48, -2.55, P - 0.15], [1.1, 0.48, -2.55, P + 0.2]],
    // standing spots (>= 1 m apart, clear of furniture): beside/behind the two agents and in the aisle (z 0.1 .. 1.4)
    stand: [[1.1, 0, -0.3, -P / 2], [-1.1, 0, -0.3, P / 2], [0.55, 0, 0.75, P], [3.3, 0, -0.3, -P / 2], [2.8, 0, 0.9, P], [-0.6, 0, 1.0, P * 0.85]],
    standLook: { atHeroScreen: [0.45, 0, -0.3, -2.6], atBScreen: [2.65, 0, -0.3, 2.6] },
    walk: [[-5.0, 0, 0.8], [-1.6, 0, 0.8], [1.1, 0, 0.8], [4.6, 0, 0.8]],   // aisle path along z ~ 0.8 between rows 1 and 3 (x -5.0 .. 4.6)
    tvStand: [-4.6, 0, 0.6, -P / 2], tvView: [-3.6, 0, 0.9, -P / 2 - 0.2], kitchen: [4.65, 0, 2.3, P / 2], fridge: [4.5, 0, 1.2, P / 2], window: [0.9, 0, -4.4, P],
    // extras for a bustling floor: seats at the other desks, break-area chairs and spots
    extraSeats: [[-2.2, 0.48, -0.25, P + 0.25], [4.4, 0.48, -0.25, P - 0.2], [-3.3, 0.48, -2.55, P + 0.3], [-1.1, 0.48, -2.55, P - 0.15], [1.1, 0.48, -2.55, P + 0.2], [3.3, 0.48, -2.55, P - 0.3], [-2.2, 0.48, 2.65, P + 0.15], [0, 0.48, 2.65, P - 0.1], [2.2, 0.48, 2.65, P + 0.2]],
    beanbags: [[-5.1, 0.45, 3.15, 0], [-5.65, 0.45, 3.95, P / 2 + 0.2], [-3.85, 0.45, 3.7, 0], [-3.3, 0.45, 4.5, -P / 2 - 0.3]],   // (021: the break-area café chairs, seat 0.45)
    pingPong: [[-2.75, 0, 4.1, P], [-2.0, 0, 3.6, -P * 0.75]], ballPit: [-4.5, 0.76, 4.0],   // (021: water-cooler chat spots; the break-area table tops)
    cooler: [-2.75, 0, 4.1, P], vending: [-4.7, 0, 4.5, -P / 2], breakTables: [[-5.1, 0.76, 3.7], [-3.85, 0.76, 4.25]],
    extras: [[-4.6, 0, -1.8, 0.6], [5.0, 0, -0.4, -1.6], [-4.4, 0, 1.6, 2.2], [3.9, 0, 2.6, -1.2]] };
  U.cams = {
    wide: { p: [3.4, 2.15, 4.3], l: [-0.2, 1.05, -1.4], fov: 58 },
    agent: { p: [0.66, 1.36, -1.7], l: [-0.05, 1.22, -0.25], fov: 60 },
    agentClose: { p: [0.75, 1.38, -1.6], l: [0.0, 1.3, -0.25], fov: 38 },
    screen: { p: [0, 1.095, -0.42], l: [0, 1.095, -1.2], fov: 76 },
    floor: { p: [5.4, 2.3, 0.5], l: [-2.0, 1.0, -1.4], fov: 56 },
    board: { p: [-2.5, 1.62, 0.6], l: [-5.95, 1.72, 0.6], fov: 52 },
    // the 015 names, kept so older pages still work
    desk: { p: [0.62, 1.62, 0.95], l: [-0.06, 0.98, -1.25], fov: 50 },
    face: { p: [0.75, 1.38, -1.6], l: [0.0, 1.3, -0.25], fov: 38 },
    two: { p: [4.0, 1.55, 1.2], l: [1.0, 1.0, -0.9], fov: 52 },
    tv: { p: [-2.5, 1.62, 0.6], l: [-5.95, 1.72, 0.6], fov: 52 },
  };
  return g; }
