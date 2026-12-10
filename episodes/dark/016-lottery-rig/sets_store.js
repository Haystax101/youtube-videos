// Set for dark story 016 "Lottery rig" (007/009/011/013/014/015 sticky family): the QUICK STOP convenience store and gas
// station shop in Des Moines, Iowa, a few days before Christmas 2010, on a snowy blue-hour evening. Bright, cheerful,
// fluorescent-lit. Room x -5.2..4.4, z -4..4, ceiling 3.0 (drop tiles with troffer lights); cream-and-teal vinyl tiles with
// red accents; cream walls with a red-and-yellow brand band. FRONT (z = +4) is a glass storefront (aluminium mullions, a
// brick knee wall, window posters, an OPEN sign, Christmas lights) with a glass double door at x 0.3..1.7; outside a snowy
// forecourt (3D canopy, two pump islands, a red car nose-in, an ice chest, a price sign) and a painted blue-hour Iowa
// backdrop (snowy houses with lit windows and Christmas lights, a water tower, pines, street lamps).
// CHECKOUT COUNTER on the +x side: front face x = 2.1, top y 0.96, z -0.6..2.8. On it (customer side, z low to high): a
// table-top Christmas tree, the LOTTERY TERMINAL (screen + ticket printer, faces -x toward the customer) at z 0.45, a gum
// and lighter impulse tray, the REGISTER (POS screen toward the clerk, green pole display toward the customer, pin pad) at
// z 1.55, the instant scratch-card dispenser at z 2.35. A candy rack hangs on the counter front. Behind the clerk (x 3.8..4.4)
// a back-bar cabinet, a generic cigarette "power wall", the HOT LOTTO JACKPOT LED sign above it, the CCTV MONITOR on the
// cabinet (z -0.2), and up in the front-right ceiling corner the CCTV box camera aimed at the customer spot (red LED).
// Middle: two snack gondolas along z (x -3.2 and -1.2) with readable packaging; left wall: six glowing drinks fridges and an
// ATM; back wall: food counter with coffee station, hot dog roller and slushie machine under menu boards. Christmas tree
// in the front-left corner, tinsel and light strings on the back bar, counter and windows.
// Builder adds one child Group to `set`; userData: terminal, jackpotSign, cctvMon, ticket, ticketGroup, ticketOut, cctvCam,
//   cctvLed, door, doorOpen, windowBg, anchors, cams.
//   terminal / jackpotSign / cctvMon / ticket / windowBg = { canvas, ctx, tex, mesh, draw }: draw on ctx, then tex.needsUpdate = true.
//   terminal: 0.27 x 0.18 m screen facing -x (toward the customer), canvas 600 x 400 (unlit); default drawTerminal.
//   jackpotSign: 1.5 x 0.55 m LED board on the back-bar wall facing -x, canvas 1024 x 376 (unlit); default drawJackpot.
//   cctvMon: 0.3 x 0.225 m monitor screen on the back-bar cabinet facing -x, canvas 640 x 480 (unlit); default drawCCTV.
//   ticket: the printed ticket in the terminal, 0.08 x 0.12, canvas 400 x 600 (lit); default drawTicket.
//   ticketOut(k): k 0 = inside the printer (hidden) .. 1 = fully out of the front slot, lying on the counter lip.
//   cctvCam: Group of the ceiling camera (its +z is the lens axis); cctvLed: its red LED material (glowK).
//   door: Group of the opening (right) glass door leaf, hinge at (1.7, 0, 4.0), swings out; doorOpen(k) 0 shut .. 1 = 95 deg.
// Exports: buildStore, drawTicket, makeTicketProp, drawJackpot, drawTerminal, drawCCTV, drawDusk, LIGHTS, GLOWS.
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
function plasterTex({ base = '#fbf1dc', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(120,100,80)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// vinyl composition tiles: 4 x 4 tiles of 0.3 m per 1.2 m repeat, cream / pale teal checker, one red and one teal accent tile
function tileTex({ seed = 41 } = {}) {
  return K.paint(THREE, 1024, 1024, (x, hx, W, H) => { const r = rng(seed), s = W / 4;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * s, Y = j * s; let c = (i + j) % 2 ? '#fbf5e6' : '#dcefee'; if (i === 0 && j === 0) c = '#e2463a'; if (i === 2 && j === 2) c = '#2aa8a0';
      x.fillStyle = c; x.fillRect(X, Y, s, s);
      for (let q = 0; q < 50; q++) { x.fillStyle = `rgba(${r() < 0.5 ? '150,130,110' : '255,255,255'},${0.06 + r() * 0.1})`; x.beginPath(); x.ellipse(X + r() * s, Y + r() * s, 3 + r() * 12, 2 + r() * 6, r() * 3, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(X + 10, Y + 10, s * 0.55, 5);
      x.strokeStyle = 'rgba(90,80,70,.55)'; x.lineWidth = 3; x.strokeRect(X + 1.5, Y + 1.5, s - 3, s - 3); hx.fillStyle = '#202020'; hx.fillRect(X, Y, s, 3); hx.fillRect(X, Y, 3, s); } }, { strength: 0.9 });
}
// drop ceiling: 2 x 2 tiles of 0.6 m per 1.2 m repeat, white fissured tiles in a pale grey T-bar grid
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77), s = W / 2; x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(150,145,135,${0.12 + r() * 0.18})`; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); hx.fillStyle = '#505050'; hx.fillRect(r() * W, r() * H, 2, 2); }
  x.fillStyle = '#d8dadc'; for (let k = 0; k < 2; k++) { x.fillRect(k * s, 0, 8, H); x.fillRect(0, k * s, W, 8); } hx.fillStyle = '#ffffff'; for (let k = 0; k < 2; k++) { hx.fillRect(k * s, 0, 8, H); hx.fillRect(0, k * s, W, 8); } }, { strength: 0.6 }); }
function brickTex() { return K.paint(THREE, 512, 256, (x, hx, W, H) => { const r = rng(91); x.fillStyle = '#e8e0d4'; x.fillRect(0, 0, W, H); const bw = 64, bh = 32;
  for (let j = 0; j < H / bh; j++) for (let i = -1; i < W / bw + 1; i++) { const X = i * bw + (j % 2) * bw / 2, Y = j * bh; x.fillStyle = ['#b8442e', '#c4502e', '#a83c2a', '#cc5a38'][Math.floor(r() * 4)]; x.fillRect(X + 3, Y + 3, bw - 6, bh - 6); hx.fillStyle = '#c0c0c0'; hx.fillRect(X + 3, Y + 3, bw - 6, bh - 6); } }, { strength: 1.4 }); }

// ---------------- the story screens ----------------
// the Hot Lotto ticket (portrait 400 x 600): pink header with the flame logo, five numbers and the red HOT BALL, draw date, barcode
export function drawTicket(x, W, H, { nums = [3, 8, 17, 19, 30], hot = 6, date = 'DEC 29 2010', bought = '12/23/10', price = '$1.00' } = {}) { const k = W / 400;
  x.fillStyle = '#fffdf8'; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 150 * k); g.addColorStop(0, '#ff5a8a'); g.addColorStop(1, '#ffb0c8'); x.fillStyle = g; x.fillRect(0, 0, W, 150 * k);
  for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(i * 52 * k, 150 * k, 22 * k, 0, 7); x.fill(); }
  // flame mark + logo
  const fl = (cx, cy, s, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx, cy - 60 * s); x.bezierCurveTo(cx + 40 * s, cy - 20 * s, cx + 40 * s, cy + 30 * s, cx, cy + 40 * s); x.bezierCurveTo(cx - 40 * s, cy + 30 * s, cx - 38 * s, cy - 10 * s, cx - 10 * s, cy - 30 * s); x.bezierCurveTo(cx - 6 * s, cy - 10 * s, cx + 4 * s, cy - 10 * s, cx, cy - 60 * s); x.fill(); };
  fl(60 * k, 78 * k, 0.9 * k, '#ff6a1a'); fl(60 * k, 88 * k, 0.55 * k, '#ffd23a');
  otext(x, 'HOT LOTTO', 236 * k, 62 * k, 260 * k, 64 * k, '#ffffff', '#c4123a', 12 * k); ctext(x, 'STATE LOTTERY  *  ONE PLAY', 236 * k, 118 * k, 270 * k, 20 * k, '#7a0a2a', 700);
  ctext(x, 'DRAW  ' + date, W / 2, 186 * k, W * 0.86, 28 * k, '#1a1a22');
  x.strokeStyle = '#c4123a'; x.lineWidth = 3 * k; x.setLineDash([8 * k, 6 * k]); x.beginPath(); x.moveTo(20 * k, 212 * k); x.lineTo(W - 20 * k, 212 * k); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#1a1a22'; fitText(x, 'A.', 60 * k, 34 * k); x.fillText('A.', 18 * k, 270 * k);
  nums.forEach((n, i) => { const cx = (76 + i * 58) * k, cy = 258 * k; x.fillStyle = '#ffffff'; x.strokeStyle = '#1a1a22'; x.lineWidth = 4 * k; x.beginPath(); x.arc(cx, cy, 25 * k, 0, 7); x.fill(); x.stroke(); ctext(x, pad2(n), cx, cy + 2 * k, 40 * k, 28 * k, '#1a1a22'); });
  x.fillStyle = '#e8222a'; x.beginPath(); x.arc(200 * k, 340 * k, 36 * k, 0, 7); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 6 * k; x.stroke(); ctext(x, pad2(hot), 200 * k, 342 * k, 52 * k, 36 * k, '#ffffff');
  ctext(x, 'HOT BALL', 200 * k, 396 * k, 200 * k, 24 * k, '#c4123a');
  x.fillStyle = '#3a3a48'; fitText(x, 'x', 100, 20 * k, 700); x.textAlign = 'left'; x.fillText(bought + '   ' + price, 22 * k, 440 * k); x.textAlign = 'right'; x.fillText('TERM 0417', W - 22 * k, 440 * k); x.textAlign = 'left';
  // barcode + serial
  const r = rng(29); let bx = 28 * k; while (bx < W - 28 * k) { const bw = (1 + Math.floor(r() * 3)) * 2.4 * k; x.fillStyle = '#111'; x.fillRect(bx, 470 * k, bw, 80 * k); bx += bw + (1 + Math.floor(r() * 3)) * 2.4 * k; }
  ctext(x, '0417-2260-1189-5530-12', W / 2, 570 * k, W * 0.86, 20 * k, '#1a1a22', 700);
  x.fillStyle = '#ff5a8a'; x.fillRect(0, H - 10 * k, W, 10 * k); }
// a small hand prop: the ticket, 0.08 x 0.12 m, double sided, faces +z (hold it in p.hand('r'))
export function makeTicketProp(THREE_, o = {}) { if (THREE_) THREE = THREE_; const g = new THREE.Group(); g.userData.name = 'ticketProp';
  const t = canvasTex(400, 600, (x, W, H) => drawTicket(x, W, H, o)); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide }));
  m.userData.noInk = true; m.castShadow = true; g.add(m); g.userData.tex = t; return g; }
// the LED jackpot board (1024 x 376): flames + HOT LOTTO, JACKPOT, the amount in big red LED figures on a dot grid
export function drawJackpot(x, W, H, { amount = '$16.5 MILLION', top = 'HOT LOTTO', mid = 'JACKPOT' } = {}) { const k = W / 1024;
  x.fillStyle = '#0c0a14'; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 120 * k); g.addColorStop(0, '#ff3a2a'); g.addColorStop(1, '#ff9a1a'); x.fillStyle = g; x.fillRect(0, 0, W, 118 * k);
  for (let i = 0; i < 16; i++) { const cx = i * 68 * k + 20 * k, s = (0.6 + ((i * 37) % 10) / 25) * k; x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(cx, 118 * k); x.quadraticCurveTo(cx + 30 * s, 80 * k, cx + 10 * s, 40 * k + (i % 3) * 10 * k); x.quadraticCurveTo(cx + 40 * s, 76 * k, cx + 60 * s, 118 * k); x.fill(); }
  otext(x, top, W / 2, 62 * k, W * 0.8, 86 * k, '#ffffff', '#7a0a10', 14 * k);
  ctext(x, mid, W / 2, 158 * k, W * 0.6, 46 * k, '#ffd23a');
  // LED amount: glow pass then the figures, then a dot mask
  x.save(); x.shadowColor = '#ff2a1a'; x.shadowBlur = 30 * k; ctext(x, amount, W / 2, 262 * k, W * 0.92, 150 * k, '#ff3a26'); x.restore(); ctext(x, amount, W / 2, 262 * k, W * 0.92, 150 * k, '#ff5a40');
  x.fillStyle = 'rgba(12,10,20,.55)'; for (let yy = 136 * k; yy < H; yy += 9 * k) x.fillRect(0, yy, W, 3 * k); for (let xx = 0; xx < W; xx += 9 * k) x.fillRect(xx, 136 * k, 3 * k, H);
  x.strokeStyle = '#3a3a48'; x.lineWidth = 10 * k; x.strokeRect(5 * k, 5 * k, W - 10 * k, H - 10 * k); }
// the lottery terminal screen (600 x 400): game header, the five picks + hot ball, PRINTING bar (o.k 0..1)
export function drawTerminal(x, W, H, { nums = [3, 8, 17, 19, 30], hot = 6, k: pk = 0.6, status = 'PRINTING TICKET' } = {}) { const k = W / 600;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a4ab8'); g.addColorStop(1, '#2a8ae8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#e8222a'; x.fillRect(0, 0, W, 78 * k); otext(x, 'HOT LOTTO', W / 2, 40 * k, W * 0.8, 50 * k, '#ffffff', '#7a0a10', 8 * k);
  ctext(x, 'QUICK PICK  x1   $1.00', W / 2, 112 * k, W * 0.8, 28 * k, '#ffffff', 700);
  nums.forEach((n, i) => { const cx = (78 + i * 92) * k, cy = 190 * k; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, 36 * k, 0, 7); x.fill(); x.strokeStyle = '#0a2a6a'; x.lineWidth = 5 * k; x.stroke(); ctext(x, pad2(n), cx, cy + 2 * k, 54 * k, 38 * k, '#0a2a6a'); });
  x.fillStyle = '#e8222a'; x.beginPath(); x.arc(W / 2, 278 * k, 38 * k, 0, 7); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 6 * k; x.stroke(); ctext(x, pad2(hot), W / 2, 280 * k, 54 * k, 40 * k, '#ffffff');
  x.fillStyle = 'rgba(0,0,0,.3)'; rr(x, 60 * k, 336 * k, W - 120 * k, 40 * k, 20 * k); x.fill(); x.fillStyle = '#3aff8a'; rr(x, 60 * k, 336 * k, (W - 120 * k) * Math.max(0.08, Math.min(1, pk)), 40 * k, 20 * k); x.fill();
  ctext(x, status, W / 2, 357 * k, W * 0.6, 22 * k, '#0a2a1a'); }
// the CCTV monitor (640 x 480): a grainy high-angle greyscale view of the counter, CAM 02, timestamp, REC
export function drawCCTV(x, W, H, { time = '12-23-2010  15:24:07', cam = 'CAM 02  REGISTER', man = true } = {}) { const k = W / 640, r = rng(5);
  x.fillStyle = '#5a6066'; x.fillRect(0, 0, W, H);
  // floor tiles in perspective, counter, terminal, register
  x.strokeStyle = 'rgba(30,34,40,.5)'; x.lineWidth = 2 * k; for (let i = -6; i < 14; i++) { x.beginPath(); x.moveTo(i * 60 * k, H); x.lineTo(W * 0.5 + (i - 4) * 26 * k, 0); x.stroke(); } for (let j = 0; j < 9; j++) { const y = H - j * j * 7 * k - j * 20 * k; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.fillStyle = '#8a8e94'; x.beginPath(); x.moveTo(W * 0.56, 0); x.lineTo(W, 0); x.lineTo(W, H * 0.92); x.lineTo(W * 0.74, H); x.lineTo(W * 0.62, H * 0.5); x.closePath(); x.fill();
  x.fillStyle = '#a8acb2'; x.beginPath(); x.moveTo(W * 0.56, 0); x.lineTo(W * 0.64, 0); x.lineTo(W * 0.68, H * 0.5); x.lineTo(W * 0.8, H); x.lineTo(W * 0.74, H); x.lineTo(W * 0.62, H * 0.5); x.closePath(); x.fill();
  x.fillStyle = '#2a2e34'; x.fillRect(W * 0.66, H * 0.18, 70 * k, 56 * k); x.fillStyle = '#d0d4da'; x.fillRect(W * 0.67, H * 0.2, 50 * k, 30 * k); x.fillStyle = '#3a3e44'; x.fillRect(W * 0.72, H * 0.62, 90 * k, 70 * k);
  if (man) { // the man from above: shoulders in a dark jacket, a hood, a cap brim
    const cx = W * 0.4, cy = H * 0.52; x.fillStyle = '#2a2c30'; x.beginPath(); x.ellipse(cx - 10 * k, cy + 70 * k, 110 * k, 70 * k, -0.3, 0, 7); x.fill();
    x.fillStyle = '#3a3c42'; x.beginPath(); x.ellipse(cx, cy, 58 * k, 64 * k, -0.3, 0, 7); x.fill(); x.fillStyle = '#1e2024'; x.beginPath(); x.ellipse(cx + 18 * k, cy - 12 * k, 44 * k, 40 * k, -0.3, 0, 7); x.fill();
    x.fillStyle = '#c8c0b8'; x.beginPath(); x.ellipse(cx + 54 * k, cy - 24 * k, 18 * k, 24 * k, -0.3, 0, 7); x.fill();
    x.strokeStyle = '#2a2c30'; x.lineWidth = 22 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + 40 * k, cy + 50 * k); x.lineTo(W * 0.62, cy + 10 * k); x.stroke(); x.lineCap = 'butt'; }
  // grain + scanlines + vignette
  const id = x.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) + (r() - 0.5) * 36; d[i] = l * 0.92; d[i + 1] = l * 1.0; d[i + 2] = l * 0.95; } x.putImageData(id, 0, 0);
  x.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 4 * k) x.fillRect(0, y, W, 1.5 * k);
  const vg = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  x.font = `700 ${30 * k}px Poppins`; x.fillStyle = '#ffffff'; x.shadowColor = '#000'; x.shadowBlur = 4 * k; x.fillText(cam, 22 * k, 44 * k); x.fillText(time, 22 * k, H - 24 * k);
  x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(W - 120 * k, 36 * k, 11 * k, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillText('REC', W - 100 * k, 46 * k); x.shadowBlur = 0; }

// ---------------- painted backdrop: a snowy blue-hour Iowa street across the road ----------------
// Curved backdrop (radius 34, 34 m tall, centred y 3, 2.9 rad around +z): eye level (y 1.4) at v = 0.547.
export function drawDusk(x, W, H, seed = 7) { const r = rng(seed), hz = H * 0.547;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#16307e'); g.addColorStop(0.35, '#2f5cc4'); g.addColorStop(0.68, '#7a8ae4'); g.addColorStop(0.88, '#e89ac4'); g.addColorStop(1, '#ffc49a'); x.fillStyle = g; x.fillRect(0, 0, W, hz + 4);
  for (let i = 0; i < 160; i++) { const sy = r() * hz * 0.55; x.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, sy, 1 + r() * 2.2, 0, 7); x.fill(); }
  x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(W * 0.3, hz * 0.3, 40, 0, 7); x.fill(); x.fillStyle = '#2a50b4'; x.beginPath(); x.arc(W * 0.3 + 18, hz * 0.3 - 10, 36, 0, 7); x.fill();
  for (let i = 0; i < 7; i++) { const cx = r() * W, cy = hz * (0.12 + r() * 0.4), s = 50 + r() * 60; x.fillStyle = 'rgba(150,140,220,.35)'; for (let kq = 0; kq < 6; kq++) { x.beginPath(); x.ellipse(cx + (kq - 2.5) * s * 0.55, cy - (kq % 2) * s * 0.25, s * 0.7, s * 0.26, 0, 0, 7); x.fill(); } }
  // snowy ground below the horizon
  const sg = x.createLinearGradient(0, hz, 0, H); sg.addColorStop(0, '#dfe6fa'); sg.addColorStop(0.3, '#eef2fc'); sg.addColorStop(1, '#f8faff'); x.fillStyle = sg; x.fillRect(0, hz, W, H - hz);
  // far tree line, a water tower, pines
  x.fillStyle = '#4a5a9a'; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 120; i++) { const u = i / 120; x.lineTo(u * W, hz - 30 - 22 * Math.abs(Math.sin(u * 47)) - 12 * Math.sin(u * 13)); } x.lineTo(W, hz); x.fill();
  { const cx = W * 0.62, b = hz - 30; x.strokeStyle = '#5a6aa8'; x.lineWidth = 8; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 60, b); x.lineTo(cx + s * 26, b - 200); x.stroke(); } x.lineWidth = 5; for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(cx - 55 + j * 10, b - 30 - j * 60); x.lineTo(cx + 55 - j * 10, b - 30 - j * 60); x.stroke(); }
    x.fillStyle = '#c8d4f4'; x.beginPath(); x.ellipse(cx, b - 240, 90, 58, 0, 0, 7); x.fill(); x.fillStyle = '#e8eefc'; x.beginPath(); x.ellipse(cx, b - 284, 70, 20, 0, 0, 7); x.fill(); x.fillStyle = '#a8b4e0'; x.fillRect(cx - 90, b - 236, 180, 8);
    x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(cx, b - 310, 7, 0, 7); x.fill(); }
  const pine = (px, py, s) => { x.fillStyle = '#1e5a5a'; for (let kq = 0; kq < 3; kq++) { x.beginPath(); x.moveTo(px, py - (60 + kq * -14) * s - kq * 30 * s); x.lineTo(px + (34 - kq * 8) * s, py - kq * 30 * s); x.lineTo(px - (34 - kq * 8) * s, py - kq * 30 * s); x.fill(); }
    x.fillStyle = '#ffffff'; for (let kq = 0; kq < 3; kq++) { x.beginPath(); x.moveTo(px, py - 60 * s - kq * 16 * s + 6 * s); x.lineTo(px + 10 * s, py - 42 * s - kq * 16 * s); x.lineTo(px - 10 * s, py - 42 * s - kq * 16 * s); x.fill(); } };
  // a row of houses: pastel sidings, snowy gables, lit windows, coloured Christmas lights along the eaves
  const FC = ['#f6d27a', '#9ad0f0', '#f2b8b0', '#c8e8b8', '#f8e6c8', '#d8c4f0', '#ffb070', '#b8e0e0'];
  for (let row = 0; row < 3; row++) { const y0 = hz + 8 + row * 26, sc = 0.7 + row * 0.35; let u = -r() * 120;
    while (u < W) { const w = (180 + r() * 160) * sc, fh = (80 + r() * 40) * sc, rh = (60 + r() * 30) * sc, fc = FC[Math.floor(r() * FC.length)], top = y0 - fh;
      if (r() < 0.25) { pine(u + w * 0.5, y0, sc * 1.6); u += w * 0.7; continue; }
      x.fillStyle = shade(fc, 0.85); x.fillRect(u, top, w, fh); x.fillStyle = fc; x.fillRect(u + 6 * sc, top, w - 12 * sc, fh);
      x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 2; for (let yy = top + 8 * sc; yy < y0; yy += 9 * sc) { x.beginPath(); x.moveTo(u, yy); x.lineTo(u + w, yy); x.stroke(); }
      x.fillStyle = '#3a4a7a'; x.beginPath(); x.moveTo(u - 10 * sc, top); x.lineTo(u + w / 2, top - rh); x.lineTo(u + w + 10 * sc, top); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(u - 12 * sc, top + 2); x.lineTo(u + w / 2, top - rh - 4 * sc); x.lineTo(u + w + 12 * sc, top + 2); x.lineTo(u + w + 2 * sc, top + 6 * sc); x.lineTo(u + w / 2, top - rh + 12 * sc); x.lineTo(u, top + 6 * sc); x.fill();
      for (const wu of [0.22, 0.62]) { x.fillStyle = '#ffffff'; x.fillRect(u + w * wu - 3 * sc, top + fh * 0.25 - 3 * sc, 46 * sc, 42 * sc); x.fillStyle = r() < 0.8 ? '#ffd65a' : '#ffb04a'; x.fillRect(u + w * wu, top + fh * 0.25, 40 * sc, 36 * sc); x.fillStyle = '#ffffff'; x.fillRect(u + w * wu + 18 * sc, top + fh * 0.25, 4 * sc, 36 * sc); }
      x.fillStyle = '#7a3a2a'; x.fillRect(u + w * 0.44, y0 - 50 * sc, 26 * sc, 50 * sc); x.fillStyle = '#2a8a4a'; x.beginPath(); x.arc(u + w * 0.44 + 13 * sc, y0 - 34 * sc, 8 * sc, 0, 7); x.fill();
      const LC = ['#ff3a3a', '#3aff6a', '#3a8aff', '#ffd23a', '#ff8a2a'];
      for (let q = 0; q <= 14; q++) { const qq = q / 14, lx = u - 8 * sc + (w + 16 * sc) * qq, ly = top + 4 * sc - (qq < 0.5 ? qq * 2 : (1 - qq) * 2) * (rh - 6 * sc); x.fillStyle = LC[q % 5]; x.shadowColor = LC[q % 5]; x.shadowBlur = 10; x.beginPath(); x.arc(lx, ly, 3.5 * sc, 0, 7); x.fill(); } x.shadowBlur = 0;
      x.fillStyle = '#ffffff'; x.fillRect(u - 4, y0 - 4 * sc, w + 8, 10 * sc);
      u += w + (10 + r() * 30) * sc; } }
  // street lamps with warm glow
  for (let i = 0; i < 9; i++) { const lx = (i + 0.4) * W / 9, b = hz + 110; x.fillStyle = '#2a3050'; x.fillRect(lx - 3, b - 170, 6, 170); x.fillRect(lx - 3, b - 170, 30, 6);
    const gl = x.createRadialGradient(lx + 26, b - 160, 2, lx + 26, b - 160, 60); gl.addColorStop(0, 'rgba(255,220,150,.95)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = gl; x.beginPath(); x.arc(lx + 26, b - 160, 60, 0, 7); x.fill(); }
  // the road and snowbanks in front of the houses
  x.fillStyle = '#9aa4c8'; x.fillRect(0, hz + 116, W, 46); x.fillStyle = '#ffffff'; for (let i = 0; i < W; i += 90) x.fillRect(i, hz + 136, 46, 5);
  x.fillStyle = '#f6f8ff'; x.beginPath(); x.moveTo(0, hz + 162); for (let i = 0; i <= 60; i++) x.lineTo(i * W / 60, hz + 166 + Math.sin(i * 1.7) * 6); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }

// ---------------- product textures (cached) ----------------
const BAGS = [['#e8302a', '#ffd23a', 'CRUNCH'], ['#2a6ad8', '#ffffff', 'ZESTY'], ['#ffd23a', '#e8302a', 'POP!'], ['#3cb84a', '#ffffff', 'SOUR'], ['#ff8a2a', '#1a1a22', 'NACHO'], ['#8a4ad8', '#ffd23a', 'CHEEZ'], ['#1a1a22', '#ff4a3a', 'HOT!'], ['#2ab0e0', '#ffffff', 'SALTY']];
const BOXES = [['#e8302a', '#ffffff', 'COOKIES'], ['#ffd23a', '#2a4ab8', 'CRACKERS'], ['#2a8a4a', '#ffffff', 'MINTS'], ['#ff7aa8', '#ffffff', 'GUMMIES'], ['#2a4ab8', '#ffd23a', 'DONUTS'], ['#ff8a2a', '#ffffff', 'PRETZELS']];
const DRINKS = [['#e8302a', '#ffffff', 'COLA'], ['#3cb84a', '#ffffff', 'LIME'], ['#ff8a2a', '#ffffff', 'ORANGE'], ['#2a6ad8', '#ffffff', 'BLUE'], ['#ffd23a', '#e8302a', 'LEMON'], ['#8a4ad8', '#ffffff', 'GRAPE'], ['#1a1a22', '#3aff6a', 'VOLT']];
const CACHE = {};
function bagMat(i) { const k = 'bag' + i; if (CACHE[k]) return CACHE[k]; const [c, t, w] = BAGS[i];
  const tx = canvasTex(128, 192, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = shade(c, 0.78); x.fillRect(0, 0, W, 18); x.fillRect(0, H - 14, W, 14); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < W; i += 8) { x.fillRect(i, 2, 3, 12); x.fillRect(i, H - 12, 3, 9); }
    x.fillStyle = t; x.beginPath(); x.ellipse(W / 2, 74, 56, 32, -0.12, 0, 7); x.fill(); ctext(x, w, W / 2, 74, 100, 34, c);
    for (const [u, v, a] of [[0.3, 0.72, 0.3], [0.55, 0.76, -0.4], [0.72, 0.68, 0.8]]) { x.fillStyle = '#f2b13a'; x.beginPath(); x.ellipse(W * u, H * v, 22, 15, a, 0, 7); x.fill(); x.strokeStyle = '#b87a1a'; x.lineWidth = 2; x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(16, 20, 10, H - 36); });
  return (CACHE[k] = std('#ffffff', { map: tx, roughness: 0.32, metalness: 0.15 })); }
function boxMat(i) { const k = 'box' + i; if (CACHE[k]) return CACHE[k]; const [c, t, w] = BOXES[i];
  const tx = canvasTex(160, 128, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = t; x.beginPath(); x.moveTo(0, H * 0.62); x.lineTo(W, H * 0.4); x.lineTo(W, H * 0.58); x.lineTo(0, H * 0.8); x.fill(); ctext(x, w, W / 2, H * 0.26, W * 0.9, 34, t);
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(W * 0.75, H * 0.78, 18, 0, 7); x.fill(); x.fillStyle = '#c8823a'; x.beginPath(); x.arc(W * 0.75, H * 0.78, 13, 0, 7); x.fill(); });
  return (CACHE[k] = std('#ffffff', { map: tx, roughness: 0.5 })); }
function drinkMat(i, kind = 'bottle') { const k = kind + i; if (CACHE[k]) return CACHE[k]; const [c, t, w] = DRINKS[i];
  // lathe UVs: u around, v along the profile from the base (0) to the cap (1)
  const tx = canvasTex(256, 256, (x, W, H) => { if (kind === 'bottle') { x.fillStyle = shade(c, 1.05); x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 0, W, H * 0.15);
      x.fillStyle = '#ffffff'; x.fillRect(0, H * 0.3, W, H * 0.34); x.fillStyle = c; x.fillRect(0, H * 0.33, W, H * 0.28); ctext(x, w, W * 0.25, H * 0.47, W * 0.45, 40, t); ctext(x, w, W * 0.75, H * 0.47, W * 0.45, 40, t); x.fillStyle = shade(c, 0.6); x.fillRect(0, 0, W, H * 0.07); }
    else { x.fillStyle = c; x.fillRect(0, 0, W, H); x.fillStyle = '#d8dce4'; x.fillRect(0, 0, W, H * 0.1); x.fillRect(0, H * 0.9, W, H * 0.1); x.fillStyle = t; x.fillRect(0, H * 0.55, W, H * 0.1); ctext(x, w, W * 0.25, H * 0.38, W * 0.45, 46, t); ctext(x, w, W * 0.75, H * 0.38, W * 0.45, 46, t); } });
  return (CACHE[k] = std('#ffffff', { map: tx, roughness: kind === 'bottle' ? 0.22 : 0.3, metalness: kind === 'can' ? 0.45 : 0.05 })); }
let GEO = null;
function geos() { if (GEO) return GEO;
  const bottle = new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.036, 0.01], [0.036, 0.15], [0.03, 0.18], [0.014, 0.215], [0.013, 0.24], [0.015, 0.242], [0.015, 0.26], [0, 0.262]].map(([a, b]) => new THREE.Vector2(a, b)), 10);
  return (GEO = { bag: new RoundedBoxGeometry(0.15, 0.22, 0.07, 2, 0.03), box: new RoundedBoxGeometry(0.16, 0.13, 0.09, 1, 0.008), tall: new RoundedBoxGeometry(0.14, 0.24, 0.07, 1, 0.008),
    bottle, can: new THREE.CylinderGeometry(0.033, 0.033, 0.122, 12), candy: new RoundedBoxGeometry(0.13, 0.028, 0.035, 1, 0.006) }); }
const item = (geo, mat, x, y, z, p, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = false; m.receiveShadow = true; p.add(m); return m; };
function stripMat() { if (CACHE.strip) return CACHE.strip; const tx = canvasTex(1024, 32, (x, W, H) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { x.fillStyle = '#ffffff'; x.fillRect(i * 128 + 20, 4, 70, H - 8); x.fillStyle = i % 3 ? '#1a1a22' : '#e8302a'; x.font = '800 20px Poppins'; x.fillText('$' + (1 + (i * 37) % 4) + '.' + ['99', '49', '29', '79'][i % 4], i * 128 + 26, H - 9); } });
  tx.wrapS = THREE.RepeatWrapping; return (CACHE.strip = std('#ffffff', { map: tx, roughness: 0.5 })); }

// ---------------- reusable props ----------------
// snack gondola along z, shelves on both faces (+x and -x), kick plate, pegboard spine, a hanging aisle sign above
function gondola(p, x, z0, z1, seed = 1, sign = 'SNACKS', kinds = ['bag', 'bag', 'box', 'tall']) { const g = grp(p, x, 0, (z0 + z1) / 2), L = z1 - z0, r = rng(seed), G = geos(), h = 1.45;
  const metal = std('#f4f4f0', { roughness: 0.45, metalness: 0.2 }), red = std('#e2463a', { roughness: 0.5 });
  box(0.94, 0.13, L, red, 0, 0.065, 0, g, 0.012); box(0.05, h, L, std('#ece8de', { roughness: 0.6 }), 0, h / 2, 0, g, 0.004);
  for (let i = 0; i <= Math.round(L); i++) box(0.07, h + 0.02, 0.04, metal, 0, (h + 0.02) / 2, -L / 2 + 0.02 + i * (L - 0.04) / Math.round(L), g, 0.006);
  box(0.12, 0.06, L, metal, 0, h + 0.03, 0, g, 0.01);
  const SH = [0.15, 0.53, 0.91, 1.29];
  for (const s of [-1, 1]) SH.forEach((y, si) => { box(0.42, 0.024, L - 0.02, metal, s * 0.235, y, 0, g, 0.004);
    const st = noInk(plane(L - 0.04, 0.042, stripMat(), s * 0.448, y - 0.004, 0, g, s * Math.PI / 2)); st.material = st.material.clone(); st.material.map = st.material.map.clone(); st.material.map.repeat.x = L / 2; st.material.map.needsUpdate = true;
    const kind = kinds[(si + (s > 0 ? 1 : 0) + seed) % kinds.length]; let u = -L / 2 + 0.06;
    while (u < L / 2 - 0.08) { const yb = y + 0.012;
      if (kind === 'bag') { const m = item(G.bag, bagMat(Math.floor(r() * BAGS.length)), s * 0.33, yb + 0.11, u + 0.075, g, s * Math.PI / 2); m.rotation.z = (r() - 0.5) * 0.08; m.rotation.x = s * -0.12; u += 0.165; }
      else if (kind === 'box') { const mt = boxMat(Math.floor(r() * BOXES.length)), n = 1 + Math.floor(r() * 2); for (let q = 0; q < n; q++) item(G.box, mt, s * 0.36, yb + 0.065 + q * 0.13, u + 0.08, g, s * Math.PI / 2); u += 0.175; }
      else { item(G.tall, boxMat(Math.floor(r() * BOXES.length)), s * 0.36, yb + 0.12, u + 0.07, g, s * Math.PI / 2); u += 0.155; } } });
  // hanging aisle sign
  const sT = canvasTex(512, 128, (c, W, H) => { c.fillStyle = '#2a4ab8'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.fillRect(0, H - 18, W, 18); ctext(c, sign, W / 2, H / 2 - 6, W * 0.86, 70, '#ffffff'); });
  const SG = grp(g, 0, 2.45, 0, 0); box(1.1, 0.3, 0.03, std('#2a4ab8'), 0, 0, 0, SG, 0.01); for (const s of [-1, 1]) { noInk(plane(1.04, 0.26, std('#ffffff', { map: sT, roughness: 0.5 }), 0, 0, s * 0.017, SG, s > 0 ? 0 : Math.PI)); cyl(0.004, 0.004, 0.42, std('#c8ccd4', { metalness: 0.8 }), s * 0.4, 0.36, 0, SG, 6); }
  return g; }
// Christmas light string along a curve: thin green wire + bulbs (shared glow materials)
let BULBS = null;
function lights(p, pts, n, off = 0) { if (!BULBS) BULBS = ['#ff2a2a', '#2aff5a', '#3a8aff', '#ffd21a', '#ff7a1a', '#ff4ad8'].map(c => glowMat(c, 2.0));
  const curve = new THREE.CatmullRomCurve3(pts), wire = noInk(add(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(8, n * 2), 0.0035, 4), std('#1e4a2a')), 0, 0, 0, p)); wire.castShadow = false;
  const bg = new THREE.SphereGeometry(0.014, 8, 6); for (let i = 0; i < n; i++) { const q = curve.getPointAt((i + 0.5) / n); const b = new THREE.Mesh(bg, BULBS[(i + off) % BULBS.length]); b.position.set(q.x, q.y - 0.016, q.z); b.scale.set(1, 1.45, 1); b.userData.noInk = true; p.add(b); } }
// tinsel garland: a chunky shiny tube
let TINS = null;
function tinsel(p, pts, col = 'gold', rad = 0.028) { if (!TINS) { TINS = {}; for (const [k, c1, c2] of [['gold', '#ffd23a', '#b8821a'], ['red', '#ff3a3a', '#a8121a'], ['green', '#3ad85a', '#1a7a2a'], ['silver', '#ffffff', '#9aa4b8']]) {
    const t = canvasTex(64, 64, (x, W, H) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(0, i * 4, W, 4); } for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect((i * 37) % W, (i * 53) % H, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 1);
    TINS[k] = std('#ffffff', { map: t, metalness: 0.6, roughness: 0.28, emissive: c1, emissiveIntensity: 0.12 }); } }
  const m = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, rad, 6), TINS[col]), 0, 0, 0, p); m.castShadow = false; return m; }
// an angular Christmas tree (stacked low-poly cones), snow tips, ornaments, a glowing star, gifts underneath
function xmasTree(p, x, z, s = 1, seed = 5, gifts = true) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed);
  const gm = std('#1e8a4a', { roughness: 0.6, flatShading: true }), gm2 = std('#2aa85a', { roughness: 0.6, flatShading: true });
  cyl(0.06, 0.08, 0.3, std('#7a4a2a', { roughness: 0.9 }), 0, 0.15, 0, g, 8); cyl(0.22, 0.18, 0.2, std('#e2463a', { roughness: 0.5 }), 0, 0.1, 0, g, 8);
  const T = [[0.62, 0.62, 0.55], [0.5, 0.56, 0.9], [0.38, 0.5, 1.22], [0.25, 0.42, 1.5]];
  T.forEach(([rad, h, y], i) => { const c = add(new THREE.Mesh(new THREE.ConeGeometry(rad, h, 9), i % 2 ? gm2 : gm), 0, y, 0, g); c.rotation.y = i * 0.35; });
  const OC = ['#e8302a', '#ffd23a', '#3a8aff', '#ff7aa8', '#ffffff', '#8a4ad8'];
  for (let i = 0; i < 34; i++) { const ti = Math.floor(r() * 4), [rad, h, y] = T[ti], v = r(), a = r() * Math.PI * 2, rr2 = rad * (1 - v) * 0.92 + 0.02; sph(0.035, std(OC[i % OC.length], { roughness: 0.2, metalness: 0.4 }), Math.cos(a) * rr2, y - h / 2 + v * h * 0.9 - 0.01, Math.sin(a) * rr2, g, 10, 8).castShadow = false; }
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, yy = 0.35 + u * 1.25, rad = 0.62 * (1 - u) + 0.08; pts.push(new THREE.Vector3(Math.cos(u * 22) * rad, yy, Math.sin(u * 22) * rad)); } lights(g, pts, 46, seed);
  const star = new THREE.Shape(); for (let q = 0; q < 10; q++) { const a = Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? 0.05 : 0.12; q ? star.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : star.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
  const sg = new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }); sg.translate(0, 0, -0.015); add(new THREE.Mesh(sg, glowMat('#ffd23a', 1.6)), 0, 1.84, 0, g).castShadow = false;
  if (gifts) for (const [gx, gz, w, h2, c, rc] of [[0.42, 0.25, 0.3, 0.22, '#e8302a', '#ffd23a'], [-0.35, 0.35, 0.26, 0.3, '#2a6ad8', '#ffffff'], [0.05, 0.5, 0.22, 0.16, '#3cb84a', '#e8302a'], [-0.5, -0.1, 0.2, 0.2, '#ffd23a', '#e8302a']]) {
    const GB = grp(g, gx, 0, gz, r() * 0.8); box(w, h2, w, std(c, { roughness: 0.5 }), 0, h2 / 2, 0, GB, 0.01); noInk(box(w + 0.006, h2 + 0.006, 0.04, std(rc, { roughness: 0.4 }), 0, h2 / 2, 0, GB, 0)); noInk(box(0.04, h2 + 0.006, w + 0.006, std(rc, { roughness: 0.4 }), 0, h2 / 2, 0, GB, 0));
    for (const s2 of [-1, 1]) { const bw = sph(0.04, std(rc, { roughness: 0.4 }), s2 * 0.035, h2 + 0.02, 0, GB, 8, 6); bw.scale.set(1.2, 0.6, 0.7); } }
  return g; }
// a stylised sedan, front toward +z at ry 0 (headlights on)
function car(p, x, z, ry, col = '#d8322a') { const g = grp(p, x, 0, z, ry), body = std(col, { roughness: 0.25, metalness: 0.35 }), dk = std('#1a1c24', { roughness: 0.5 }), chrome = std('#d8dce4', { metalness: 0.85, roughness: 0.2 }), glass = std('#2a3e6a', { roughness: 0.08, metalness: 0.6 }), snow = std('#f8fbff', { roughness: 0.9 });
  box(1.8, 0.5, 4.5, body, 0, 0.58, 0, g, 0.16); box(1.82, 0.14, 4.56, dk, 0, 0.36, 0, g, 0.06);
  box(1.56, 0.5, 2.2, glass, 0, 1.06, -0.25, g, 0.12); box(1.6, 0.08, 1.9, body, 0, 1.33, -0.3, g, 0.04); for (const s of [-1, 1]) for (const zz of [0.82, -1.32]) box(0.08, 0.5, 0.1, body, s * 0.76, 1.08, zz, g, 0.02);
  box(1.5, 0.08, 1.7, snow, 0, 1.4, -0.3, g, 0.04); box(1.5, 0.06, 1.2, snow, 0, 0.86, 1.55, g, 0.03); box(1.6, 0.05, 0.5, snow, 0, 0.86, -1.95, g, 0.02);
  for (const s of [-1, 1]) for (const zz of [1.4, -1.45]) { const w = cyl(0.33, 0.33, 0.24, dk, s * 0.84, 0.33, zz, g, 16); w.rotation.z = Math.PI / 2; const hc = cyl(0.17, 0.17, 0.25, chrome, s * 0.86, 0.33, zz, g, 12); hc.rotation.z = Math.PI / 2; }
  box(1.0, 0.2, 0.06, dk, 0, 0.62, 2.24, g, 0.02); for (let i = 0; i < 3; i++) noInk(box(0.9, 0.02, 0.02, chrome, 0, 0.56 + i * 0.06, 2.27, g, 0));
  for (const s of [-1, 1]) { noShadow(noInk(box(0.32, 0.13, 0.05, glowMat('#fff6d0', 2.2), s * 0.66, 0.66, 2.24, g, 0.02))); noShadow(noInk(box(0.3, 0.12, 0.05, glowMat('#ff2a1a', 1.6), s * 0.68, 0.66, -2.25, g, 0.02))); box(0.08, 0.1, 0.16, body, s * 0.95, 0.98, 0.8, g, 0.02); }
  box(1.86, 0.14, 0.12, std('#b8bcc8', { metalness: 0.6, roughness: 0.3 }), 0, 0.42, 2.26, g, 0.04); noInk(plane(0.32, 0.16, std('#ffffff', { map: canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, W, H); ctext(c, 'IOWA', W / 2, 24, W, 22, '#1a4ab8'); ctext(c, '417 TIP', W / 2, 76, W * 0.9, 56, '#1a1a22'); }) }), 0, 0.42, 2.33, g));
  return g; }
// fuel pump (faces +z and -z), on an island running along x
function pump(p, x, z, seed = 1) { const g = grp(p, x, 0, z), wh = std('#f8f6f0', { roughness: 0.4 }), red = std('#e2302a', { roughness: 0.45 }), dk = std('#2a2c34', { roughness: 0.45 });
  box(1.9, 0.22, 1.0, std('#c8c8c0', { roughness: 0.8 }), 0, 0.11, 0, g, 0.04); for (const s of [-1, 1]) { cyl(0.08, 0.08, 1.0, std('#ffd23a', { roughness: 0.5 }), s * 0.85, 0.6, 0, g, 10); }
  box(0.8, 1.7, 0.5, wh, 0, 1.07, 0, g, 0.04); box(0.84, 0.3, 0.54, red, 0, 1.82, 0, g, 0.04); box(0.82, 0.08, 0.52, std('#ffd23a', { roughness: 0.4 }), 0, 1.64, 0, g, 0.02);
  const scr = canvasTex(256, 192, (c, W, H) => { c.fillStyle = '#123a2a'; c.fillRect(0, 0, W, H); ctext(c, 'REGULAR', W / 2, 30, W * 0.8, 26, '#9aff9a', 700); ctext(c, '2.99', W / 2, 92, W * 0.8, 76, '#3aff6a'); ctext(c, 'PAY INSIDE', W / 2, 160, W * 0.8, 24, '#ffd23a', 700); });
  const head = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); otext(c, 'QUICK STOP', W / 2, H / 2, W * 0.9, 48, '#ffffff', '#7a0a10', 6); });
  for (const s of [-1, 1]) { noInk(plane(0.4, 0.3, new THREE.MeshBasicMaterial({ map: scr, toneMapped: false }), 0, 1.3, s * 0.253, g, s > 0 ? 0 : Math.PI)); noInk(plane(0.78, 0.28, std('#ffffff', { map: head, roughness: 0.4 }), 0, 1.82, s * 0.273, g, s > 0 ? 0 : Math.PI));
    for (const xx of [-0.28, 0.28]) { box(0.1, 0.2, 0.08, dk, xx, 0.95, s * 0.28, g, 0.02); const hose = add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 16, Math.PI), dk), xx, 0.74, s * 0.32, g); hose.rotation.z = Math.PI; hose.rotation.y = Math.PI / 2; } }
  return g; }

// ===================================================================================================================
// THE STORE. x -5.2..4.4, z -4..4, ceiling 3.0. Front glass wall z = +4 with the door x 0.3..1.7.
// ===================================================================================================================
export function buildStore(THREE_, set) { THREE = THREE_; GEO = null; BULBS = null; TINS = null; for (const k in CACHE) delete CACHE[k];
  const g = new THREE.Group(); set.add(g); g.userData.name = 'store'; const U = g.userData, Ht = 3.0, P = Math.PI, X0 = -5.2, X1 = 4.4, Z0 = -4, Z1 = 4;
  const T = { floor: tileTex(), wall: plasterTex({ base: '#fbf0d6', seed: 901 }), wallB: plasterTex({ base: '#d8f0ec', seed: 902 }), ceil: ceilTex(), brick: brickTex() };
  const oak = texM(K.planks(THREE, { base: '#d89a5a', n: 6, seed: 912, nails: false, butt: false }), { roughness: 0.45 });
  const white = std('#fbf8f2', { roughness: 0.45 }), blk = std('#1e2028', { roughness: 0.4 }), dgr = std('#3a3e48', { roughness: 0.4, metalness: 0.4 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }),
    alu = std('#5a5e68', { metalness: 0.6, roughness: 0.35 }), red = std('#e2302a', { roughness: 0.45 }), yel = std('#ffd23a', { roughness: 0.45 }), teal = std('#2aa8a0', { roughness: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false });
  const acryl = new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false });

  // ---- shell: floor, walls, drop ceiling
  tbox(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, T.floor, 1.2, (X0 + X1) / 2, -0.1, 0, g, { roughness: 0.5 });
  tbox(X1 - X0 + 0.4, Ht + 0.2, 0.2, T.wallB, 2.4, (X0 + X1) / 2, Ht / 2, Z0 - 0.1, g, { roughness: 0.8 });
  tbox(0.2, Ht + 0.2, Z1 - Z0 + 0.4, T.wall, 2.4, X0 - 0.1, Ht / 2, 0, g, { roughness: 0.8 }); tbox(0.2, Ht + 0.2, Z1 - Z0 + 0.4, T.wall, 2.4, X1 + 0.1, Ht / 2, 0, g, { roughness: 0.8 });
  tbox(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 0.4, T.ceil, 1.2, (X0 + X1) / 2, Ht + 0.05, 0, g, { roughness: 1, emissive: '#fbf6ea', emissiveIntensity: 0.3 });
  // front: brick knee wall (y 0..0.45) and the transom band (y 2.45..3.0)
  tbox(0.3 - X0, 0.45, 0.25, T.brick, 1.0, (X0 + 0.3) / 2, 0.225, Z1 + 0.02, g); tbox(X1 - 1.7, 0.45, 0.25, T.brick, 1.0, (1.7 + X1) / 2, 0.225, Z1 + 0.02, g);
  tbox(X1 - X0 + 0.4, 0.55, 0.25, T.wall, 2.4, (X0 + X1) / 2, 2.725, Z1 + 0.02, g, { roughness: 0.8 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // brand band (red with a yellow pinstripe) round the three solid walls, skirting
  for (const [w, d, x, z, ry] of [[X1 - X0, 0.02, (X0 + X1) / 2, Z0 + 0.012, 0], [Z1 - Z0, 0.02, X0 + 0.012, 0, P / 2], [Z1 - Z0, 0.02, X1 - 0.012, 0, -P / 2]]) {
    const B = grp(g, x, 0, z, ry); noInk(box(w, 0.22, d, red, 0, 2.66, 0, B, 0)); noInk(box(w, 0.04, d + 0.006, yel, 0, 2.52, 0, B, 0)); noInk(box(w, 0.12, d + 0.01, std('#2a6a5a', { roughness: 0.5 }), 0, 0.06, 0, B, 0)); }
  // drop-ceiling troffers (glowing panels) in rows
  const panel = glowMat('#f6fbff', 1.55), trim = std('#e8eaee', { roughness: 0.4 });
  for (const x of [-4.0, -2.2, -0.3, 1.3, 3.2]) for (const z of [-2.7, -0.9, 0.9, 2.7]) { noShadow(noInk(box(0.62, 0.04, 1.22, trim, x, Ht - 0.012, z, g, 0))); noShadow(noInk(box(0.56, 0.02, 1.16, panel, x, Ht - 0.034, z, g, 0))); }
  for (let i = 0; i < 5; i++) { noShadow(noInk(box(0.26, 0.02, 0.26, std('#e8eaee'), -4.3 + i * 2.1, Ht - 0.01, 0, g, 0))); }   // air diffusers

  // ---- STOREFRONT (z = 4): mullions, glass, door, posters, OPEN sign, lights
  const FZ = Z1 - 0.02, mull = [X0 + 0.04, -3.4, -1.6, 0.3, 1.0, 1.7, 3.05, X1 - 0.04];
  for (const mx of mull) box(0.07, 2.0, 0.12, alu, mx, 1.45, FZ, g, 0.01);
  box(X1 - X0, 0.08, 0.14, alu, (X0 + X1) / 2, 2.45, FZ, g, 0.01); box(0.3 - X0, 0.07, 0.14, alu, (X0 + 0.3) / 2, 0.47, FZ, g, 0.01); box(X1 - 1.7, 0.07, 0.14, alu, (1.7 + X1) / 2, 0.47, FZ, g, 0.01);
  plane(0.3 - X0, 1.96, glass, (X0 + 0.3) / 2, 1.47, FZ, g).castShadow = false; plane(X1 - 1.7, 1.96, glass, (1.7 + X1) / 2, 1.47, FZ, g).castShadow = false;
  // door: fixed left leaf x 0.3..1.0, opening right leaf x 1.0..1.7 hinged at x 1.7, swings out (+z)
  const doorLeaf = (G, w, sz) => { box(w, 0.1, 0.05, alu, w / 2, 0.06, 0, G, 0.008); box(w, 0.1, 0.05, alu, w / 2, 2.35, 0, G, 0.008); box(0.06, 2.4, 0.05, alu, 0.03, 1.2, 0, G, 0.008); box(0.06, 2.4, 0.05, alu, w - 0.03, 1.2, 0, G, 0.008);
    plane(w - 0.1, 2.2, glass, w / 2, 1.2, 0, G).castShadow = false; for (const s2 of [-1, 1]) { box(w - 0.18, 0.04, 0.04, chrome, w / 2, 1.0, s2 * 0.06, G, 0.015); for (const s of [0.14, w - 0.14]) box(0.03, 0.03, 0.05, chrome, s, 1.0, s2 * 0.035, G, 0.006); }
    noInk(plane(w * 0.6, 0.1, std('#ffffff', { map: canvasTex(256, 48, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); ctext(c, 'PUSH', W / 2, H / 2, W * 0.8, 34, '#ffffff'); }), roughness: 0.5 }), w / 2, 1.3, sz * 0.028, G, sz < 0 ? P : 0)); };
  { const DL = grp(g, 0.3, 0, FZ); doorLeaf(DL, 0.7, -1); const DR = grp(g, 1.7, 0, FZ); const leaf = grp(DR, 0, 0, 0, P); doorLeaf(leaf, 0.7, 1); U.door = DR;
    U.doorOpen = (k) => { DR.rotation.y = Math.max(0, Math.min(1, k)) * 1.66; }; }
  // red rubber entry mat inside the door
  { const mt = plane(1.3, 0.9, std('#ffffff', { map: canvasTex(520, 360, (c, W, H) => { c.fillStyle = '#b8222a'; c.fillRect(0, 0, W, H); c.fillStyle = '#9a1a22'; for (let i = 0; i < W; i += 14) c.fillRect(i, 0, 6, H); c.strokeStyle = '#ffd23a'; c.lineWidth = 10; c.strokeRect(18, 18, W - 36, H - 36); otext(c, 'WELCOME', W / 2, H / 2, W * 0.8, 96, '#ffd23a', '#5a0a10', 8); }), roughness: 0.95 }), 1.0, 0.007, 3.42, g); mt.rotation.x = -P / 2; mt.rotation.z = P; mt.receiveShadow = true; mt.userData.noInk = true; }
  // window posters (stuck on the inside of the glass, facing in) and the OPEN neon
  const poster = (x, y, w, h, draw) => { const m = noInk(plane(w, h, std('#ffffff', { map: canvasTex(Math.round(512 * w / Math.max(w, h)), Math.round(512 * h / Math.max(w, h)), draw), roughness: 0.6 }), x, y, FZ - 0.008, g, P)); m.receiveShadow = true; return m; };
  poster(-2.5, 1.5, 0.9, 1.1, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H * 0.3); otext(c, 'LOTTERY', W / 2, H * 0.15, W * 0.9, 80, '#ffffff', '#7a0a10', 8); ctext(c, 'SOLD', W / 2, H * 0.42, W * 0.9, 70, '#e2302a'); ctext(c, 'HERE', W / 2, H * 0.58, W * 0.9, 70, '#e2302a');
    c.fillStyle = '#2a4ab8'; rr(c, W * 0.12, H * 0.7, W * 0.76, H * 0.22, 20); c.fill(); ctext(c, 'HOT LOTTO', W / 2, H * 0.81, W * 0.7, 46, '#ffffff'); });
  poster(-4.3, 2.05, 0.8, 0.6, (c, W, H) => { c.fillStyle = '#2a8ae8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc((i * 97) % W, (i * 61) % H, 6, 0, 7); c.fill(); } otext(c, 'COLD', W / 2, H * 0.3, W * 0.8, 110, '#ffffff', '#0a2a6a', 10); otext(c, 'DRINKS', W / 2, H * 0.68, W * 0.9, 96, '#ffd23a', '#0a2a6a', 10); });
  poster(2.4, 1.7, 0.8, 0.8, (c, W, H) => { c.fillStyle = '#3a2214'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W * 0.3, H * 0.35); c.lineTo(W * 0.7, H * 0.35); c.lineTo(W * 0.64, H * 0.8); c.lineTo(W * 0.36, H * 0.8); c.fill(); c.fillStyle = '#e2302a'; c.fillRect(W * 0.33, H * 0.5, W * 0.34, H * 0.1);
    otext(c, 'HOT COFFEE', W / 2, H * 0.17, W * 0.9, 64, '#ffd23a', '#000', 6); otext(c, '99¢', W / 2, H * 0.9, W * 0.6, 60, '#ffffff', '#000', 6); });
  poster(3.75, 1.2, 0.5, 0.36, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e2302a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16); ctext(c, 'WE CARD', W / 2, H * 0.4, W * 0.8, 80, '#1a1a22'); ctext(c, 'UNDER 27', W / 2, H * 0.72, W * 0.7, 40, '#e2302a'); });
  { const OP = grp(g, -0.65, 1.95, FZ - 0.08, P), neon = (pts, c) => { const tb = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), false, 'catmullrom', 0), 40, 0.012, 6); const m = add(new THREE.Mesh(tb, glowMat(c, 2.4)), 0, 0, 0, OP); m.castShadow = false; m.userData.noInk = true; };
    noInk(box(0.86, 0.36, 0.02, std('#1a1c24', { roughness: 0.4 }), 0, 0, -0.03, OP, 0.01));
    const tx = canvasTex(512, 200, (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, W, H); c.save(); c.shadowColor = '#ff2a4a'; c.shadowBlur = 24; otext(c, 'OPEN', W / 2, H / 2 + 4, W * 0.8, 150, '#ffd8e0', '#ff2a4a', 18); c.restore(); });
    const om = noInk(plane(0.78, 0.3, new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }), 0, 0, -0.012, OP)); om.renderOrder = 2;
    neon([[-0.4, -0.16], [0.4, -0.16], [0.4, 0.16], [-0.4, 0.16], [-0.4, -0.16]], '#3a8aff'); }
  // snowflake decals on the glass corners
  { const sf = canvasTex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineWidth = 12; c.translate(W / 2, H / 2); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -110); c.moveTo(0, -60); c.lineTo(-30, -88); c.moveTo(0, -60); c.lineTo(30, -88); c.stroke(); } });
    const sm = new THREE.MeshBasicMaterial({ map: sf, transparent: true, depthWrite: false, opacity: 0.9 });
    for (const [x, y, s] of [[-4.9, 2.2, 0.3], [-3.0, 0.75, 0.22], [-1.9, 2.25, 0.2], [0.05, 0.7, 0.24], [2.0, 2.2, 0.22], [3.3, 0.8, 0.26], [4.1, 2.15, 0.2]]) { const m = noInk(plane(s, s, sm, x, y, FZ - 0.012, g, P)); m.renderOrder = 2; } }
  // Christmas light strings swagged along the top of the glass, and a tinsel garland
  for (let i = 0; i < mull.length - 1; i++) { const a = mull[i], b = mull[i + 1]; lights(g, cat([a, 2.4, FZ - 0.09], [b, 2.4, FZ - 0.09], 0.16), Math.round((b - a) * 9), i * 2); }
  tinsel(g, cat([X0 + 0.1, 2.58, FZ - 0.14], [X1 - 0.1, 2.58, FZ - 0.14], 0.03, 40).map((v, i) => v.setY(v.y - Math.abs(Math.sin(i * 0.785)) * 0.1)), 'red', 0.03);

  // ---- outside: sidewalk, overhang and fascia sign, forecourt (canopy, pumps, car, ice chest, price sign), painted backdrop
  const OUT = grp(g);
  { tbox(X1 - X0 + 2, 0.16, 2.2, plasterTex({ base: '#cfd2d8', seed: 931 }), 2, (X0 + X1) / 2, 0.0, Z1 + 1.2, OUT, { roughness: 0.85 }).userData.noInk = true;
    const lot = plane(80, 40, std('#ffffff', { map: canvasTex(1024, 512, (c, W, H) => { const r = rng(9); c.fillStyle = '#f4f7fe'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '170,180,220' : '255,255,255'},.35)`; c.beginPath(); c.ellipse(r() * W, r() * H, 10 + r() * 40, 4 + r() * 10, 0, 0, 7); c.fill(); }
      c.fillStyle = '#8a92b0'; for (let i = 0; i < 6; i++) { c.globalAlpha = 0.55; c.fillRect(W * 0.38 + i * 9, 0, 3, H); c.fillRect(W * 0.6 - i * 9, 0, 3, H); } c.globalAlpha = 1; }), roughness: 0.9 }), 0, 0.005, Z1 + 21, OUT); lot.rotation.x = -P / 2; lot.receiveShadow = true; lot.userData.noInk = true;
    // parking stripes in front of the store
    for (const sx of [-3.8, -1.2, 3.0]) noInk(box(0.1, 0.01, 4.2, std('#ffd23a', { roughness: 0.6 }), sx, 0.012, Z1 + 4.5, OUT, 0));
    // roof overhang with snow + icicles, and the QUICK STOP fascia facing the lot
    box(X1 - X0 + 1, 0.12, 1.6, white, (X0 + X1) / 2, 3.1, Z1 + 0.7, OUT, 0.02).castShadow = false; box(X1 - X0 + 1, 0.12, 1.5, std('#f8fbff', { roughness: 0.9 }), (X0 + X1) / 2, 3.22, Z1 + 0.72, OUT, 0.05).castShadow = false;
    const fas = canvasTex(2048, 220, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.fillRect(0, H - 34, W, 16); otext(c, 'QUICK STOP', W * 0.5, H * 0.44, W * 0.5, 150, '#ffffff', '#7a0a10', 14); ctext(c, 'FUEL  *  FOOD  *  LOTTERY', W * 0.2, H * 0.46, W * 0.3, 48, '#ffd23a'); ctext(c, 'OPEN 24 HOURS', W * 0.82, H * 0.46, W * 0.3, 52, '#ffd23a'); });
    box(X1 - X0 + 1, 0.62, 0.12, red, (X0 + X1) / 2, 2.82, Z1 + 1.5, OUT, 0.02).castShadow = false; noInk(plane(X1 - X0 + 0.9, 0.58, std('#ffffff', { map: fas, roughness: 0.5, emissive: '#ffffff', emissiveMap: fas, emissiveIntensity: 0.35 }), (X0 + X1) / 2, 2.82, Z1 + 1.565, OUT));
    { const ic = std('#e8f4ff', { roughness: 0.1, transparent: true, opacity: 0.85 }); const r = rng(3); for (let i = 0; i < 40; i++) { const c2 = add(new THREE.Mesh(new THREE.ConeGeometry(0.02 + r() * 0.015, 0.1 + r() * 0.25, 5), ic), X0 - 0.4 + i * (X1 - X0 + 0.8) / 40 + r() * 0.1, 2.38 - r() * 0.1, Z1 + 1.52, OUT); c2.rotation.x = P; c2.castShadow = false; } }
    for (const [x] of [[X0 - 0.1], [X1 + 0.1]]) box(0.25, 3.0, 0.25, std('#c8c0b4', { roughness: 0.8 }), x, 1.5, Z1 + 1.4, OUT, 0.02);
    // ice chest by the window
    { const IC = grp(OUT, -3.3, 0.08, Z1 + 0.55); box(1.3, 0.95, 0.7, std('#f8fbff', { roughness: 0.3 }), 0, 0.475, 0, IC, 0.03); box(1.34, 0.08, 0.74, std('#2a6ad8', { roughness: 0.4 }), 0, 0.98, 0, IC, 0.02); box(1.2, 0.1, 0.6, std('#f8fbff', { roughness: 0.9 }), 0, 1.05, 0, IC, 0.04);
      noInk(plane(1.0, 0.5, std('#ffffff', { map: canvasTex(400, 200, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); otext(c, 'ICE', W / 2, H * 0.48, W * 0.8, 150, '#2a8ae8', '#0a2a6a', 10); }), roughness: 0.4 }), 0, 0.5, 0.355, IC)); }
    { const TC = grp(OUT, 2.5, 0.08, Z1 + 0.6); cyl(0.26, 0.24, 0.9, std('#2a6a5a', { roughness: 0.5 }), 0, 0.45, 0, TC, 12); cyl(0.3, 0.3, 0.12, std('#2a6a5a', { roughness: 0.5 }), 0, 0.96, 0, TC, 12); cyl(0.26, 0.28, 0.06, std('#f8fbff', { roughness: 0.9 }), 0, 1.05, 0, TC, 12); }
    car(OUT, -1.8, Z1 + 4.7, P, '#d8322a');
    // canopy over two pump islands
    { const CY = grp(OUT, 0, 0, 16); box(16, 0.7, 7, white, 0, 5.0, 0, CY, 0.04).castShadow = false; box(15.6, 0.12, 6.6, std('#f8fbff', { roughness: 0.9 }), 0, 5.4, 0, CY, 0.06).castShadow = false;
      const ct = canvasTex(2048, 180, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd23a'; c.fillRect(0, H * 0.78, W, H * 0.1); for (const u of [0.25, 0.75]) otext(c, 'QUICK STOP', W * u, H * 0.42, W * 0.36, 120, '#ffffff', '#7a0a10', 12); });
      for (const s of [-1, 1]) noInk(plane(15.9, 0.66, std('#ffffff', { map: ct, roughness: 0.5, emissive: '#ffffff', emissiveMap: ct, emissiveIntensity: 0.45 }), 0, 5.0, s * 3.52, CY, s > 0 ? 0 : P));
      for (const x of [-4, 0, 4]) for (const z of [-1.6, 1.6]) noShadow(noInk(box(1.4, 0.04, 0.8, glowMat('#fffaf0', 1.8), x, 4.64, z, CY, 0)));
      for (const x of [-3, 3]) { box(0.36, 4.7, 0.36, std('#f4f2ec', { roughness: 0.5 }), x, 2.35, 0, CY, 0.03); noInk(box(0.38, 0.5, 0.38, red, x, 0.25, 0, CY, 0.03)); pump(CY, x, 0, x > 0 ? 2 : 1); } }
    // tall price sign
    { const PS = grp(OUT, 7.5, 0, 10); box(0.3, 6.0, 0.3, std('#c8ccd4', { metalness: 0.5, roughness: 0.4 }), 0, 3.0, 0, PS, 0.03);
      const pt = canvasTex(512, 640, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H * 0.3); otext(c, 'QUICK STOP', W / 2, H * 0.15, W * 0.9, 90, '#ffffff', '#7a0a10', 10); c.fillStyle = '#1a1c24'; c.fillRect(0, H * 0.3, W, H * 0.7);
        for (const [i, n, p2] of [[0, 'REGULAR', '2.99'], [1, 'PLUS', '3.09'], [2, 'DIESEL', '3.29']]) { ctext(c, n, W * 0.28, H * (0.42 + i * 0.2), W * 0.45, 40, '#ffffff', 700); ctext(c, p2, W * 0.73, H * (0.42 + i * 0.2), W * 0.45, 110, '#ff3a2a'); } });
      box(2.1, 2.6, 0.3, red, 0, 6.8, 0, PS, 0.04); for (const s of [-1, 1]) noInk(plane(2.0, 2.5, new THREE.MeshBasicMaterial({ map: pt, toneMapped: false }), 0, 6.8, s * 0.155, PS, s > 0 ? 0 : P)); }
    // snowbanks along the lot edges
    { const sn = std('#f8fbff', { roughness: 0.9 }); const r = rng(13); for (let i = 0; i < 22; i++) { const s = sph(0.6 + r() * 0.8, sn, (i < 11 ? -1 : 1) * (8 + r() * 3), 0, Z1 + 2 + (i % 11) * 2.2, OUT, 10, 6); s.scale.set(1.6, 0.45, 1.2); s.castShadow = false; } } }
  const ARC = 2.9, dusk = liveScreen(1, 1, 4096, 1565, (x, W, H) => drawDusk(x, W, H, 7)); dusk.mesh.material.toneMapped = true; dusk.mesh.material.side = THREE.BackSide;
  dusk.mesh.geometry.dispose(); dusk.mesh.geometry = new THREE.CylinderGeometry(34, 34, 34, 72, 1, true, -ARC / 2, ARC);
  dusk.tex.wrapS = THREE.RepeatWrapping; dusk.tex.repeat.x = -1; dusk.tex.offset.x = 1; dusk.mesh.position.set(0, 3, 0); g.add(dusk.mesh); U.windowBg = dusk;

  // ---- CHECKOUT COUNTER: front face x 2.1, top y 0.96, z -0.6..2.8 (clerk side x > 2.75)
  const CX0 = 2.1, CX1 = 2.75, CZ0 = -0.6, CZ1 = 2.8, CT = 0.96, ccx = (CX0 + CX1) / 2, ccz = (CZ0 + CZ1) / 2, CL = CZ1 - CZ0;
  { box(CX1 - CX0, CT - 0.04, CL, std('#f4efe4', { roughness: 0.5 }), ccx, (CT - 0.04) / 2, ccz, g, 0.012); box(CX1 - CX0 + 0.06, 0.04, CL + 0.06, oak, ccx - 0.03, CT - 0.02, ccz, g, 0.008);
    // front face panels: red laminate with a yellow pinstripe, steel kick plate
    noInk(box(0.012, 0.5, CL - 0.04, red, CX0 - 0.006, 0.55, ccz, g, 0)); noInk(box(0.016, 0.04, CL - 0.04, yel, CX0 - 0.008, 0.28, ccz, g, 0)); noInk(box(0.014, 0.12, CL - 0.04, chrome, CX0 - 0.007, 0.06, ccz, g, 0));
    for (let i = 1; i < 4; i++) noInk(box(0.02, 0.62, 0.03, std('#c4282a', { roughness: 0.45 }), CX0 - 0.01, 0.52, CZ0 + i * CL / 4, g, 0));
    noInk(plane(0.78, 0.26, std('#ffffff', { map: canvasTex(600, 200, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e2302a'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); otext(c, 'QUICK STOP', W / 2, H * 0.4, W * 0.84, 84, '#e2302a', '#7a0a10', 4); ctext(c, 'THANK YOU!  HAPPY HOLIDAYS', W / 2, H * 0.78, W * 0.84, 34, '#2a6a5a'); }), roughness: 0.5 }), CX0 - 0.014, 0.62, 0.675, g, -P / 2));
    // counter return to the back bar (closing the clerk area at z -0.6) and a flip-up flap
    box(4.36 - CX1, CT - 0.04, 0.5, std('#f4efe4', { roughness: 0.5 }), (CX1 + 4.36) / 2, (CT - 0.04) / 2, CZ0 + 0.25, g, 0.012); box(4.36 - CX1, 0.04, 0.54, oak, (CX1 + 4.36) / 2, CT - 0.02, CZ0 + 0.25, g, 0.008);
    // candy rack hanging on the counter front (customer side), three sloped tiers of bars
    { const CR = grp(g, CX0 - 0.14, 0, 1.95, -P / 2), G = geos(), r = rng(71); for (let tI = 0; tI < 3; tI++) { const y = 0.4 + tI * 0.17, d = 0.06 + tI * 0.02; box(0.9, 0.012, 0.16, chrome, 0, y, -d, CR, 0.002); noInk(box(0.9, 0.035, 0.008, yel, 0, y + 0.012, 0.08 - d, CR, 0));
      for (let i = 0; i < 6; i++) { const mt = bagMat(Math.floor(r() * BAGS.length)); for (let q = 0; q < 3; q++) { const m = item(G.candy, mt, -0.37 + i * 0.148, y + 0.022 + q * 0.03, -d + 0.02, CR); m.rotation.x = -0.25; } } }
      for (const s of [-1, 1]) box(0.02, 0.62, 0.2, chrome, s * 0.46, 0.6, -0.08, CR, 0.004); }
  }
  // a table-top Christmas tree on the counter's back corner
  xmasTree(g, 2.5, -0.38, 0.27, 17, false).position.y = CT;
  // ---- LOTTERY TERMINAL on the counter at z 0.45, faces -x (local +z = toward the customer)
  { const TR = grp(g, 2.33, CT, 0.45, -P / 2), shell = std('#2a3a5a', { roughness: 0.35, metalness: 0.2 }), shell2 = std('#3a4e74', { roughness: 0.35, metalness: 0.2 });
    box(0.36, 0.13, 0.3, shell, 0, 0.065, 0, TR, 0.02); noInk(box(0.37, 0.025, 0.305, red, 0, 0.1, 0, TR, 0.004)); noInk(box(0.37, 0.01, 0.306, yel, 0, 0.085, 0, TR, 0.002));
    box(0.12, 0.012, 0.04, blk, 0, 0.131, -0.05, TR, 0.004);   // bet-slip reader slot on top
    box(0.16, 0.03, 0.02, blk, 0.0, 0.055, 0.155, TR, 0.006);   // ticket slot (front)
    noInk(box(0.11, 0.006, 0.006, std('#0a0a0e'), 0, 0.055, 0.166, TR, 0));
    // screen pod on a neck, tilted back toward the customer
    const SP = grp(TR, 0, 0.13, -0.06); box(0.06, 0.12, 0.05, shell2, 0, 0.06, 0, SP, 0.01); const HD = grp(SP, 0, 0.12, 0.01); HD.rotation.x = -0.28;
    box(0.31, 0.22, 0.045, shell, 0, 0.11, 0, HD, 0.016); const scr = liveScreen(0.27, 0.18, 600, 400, drawTerminal); scr.mesh.position.set(0, 0.112, 0.0236); HD.add(scr.mesh); U.terminal = scr;
    // the play-here topper sign on the pod
    const top = canvasTex(400, 120, (c, W, H) => { const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#ff3a2a'); gg.addColorStop(1, '#ff9a1a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); otext(c, 'PLAY HOT LOTTO', W / 2, H / 2 + 2, W * 0.9, 56, '#ffffff', '#7a0a10', 8); });
    box(0.31, 0.075, 0.03, shell2, 0, 0.26, -0.005, HD, 0.008); noInk(plane(0.29, 0.065, new THREE.MeshBasicMaterial({ map: top, toneMapped: false }), 0, 0.26, 0.0106, HD));
    noShadow(noInk(box(0.012, 0.012, 0.004, glowMat('#3aff6a', 2.2), 0.13, 0.02, 0.023, HD, 0)));
    // ticket: a Group at the slot; the 0.08 x 0.12 ticket lies along +z (top end out first)
    const TK = grp(TR, 0, 0.056, 0.03); U.ticketGroup = TK; const tk = liveScreen(0.08, 0.12, 400, 600, drawTicket, true); tk.mesh.material.side = THREE.DoubleSide; tk.mesh.rotation.set(-P / 2, 0, 0); tk.mesh.position.z = 0.075; tk.mesh.castShadow = true; TK.add(tk.mesh); U.ticket = tk;
    U.ticketOut = (k) => { k = Math.max(0, Math.min(1, k)); TK.visible = k > 0.01; TK.position.z = 0.03 + k * 0.12; TK.position.y = 0.056 - Math.max(0, k - 0.7) * 0.03; TK.rotation.x = 0.1 * Math.min(1, k * 1.4) + Math.max(0, k - 0.7) * 0.25; };
    U.ticketOut(0);
    // bet-slip holder beside the terminal
    { const BS = grp(TR, 0.27, 0, 0.02); box(0.1, 0.12, 0.08, acryl, 0, 0.06, 0, BS, 0); for (let i = 0; i < 3; i++) noInk(box(0.085, 0.1, 0.002, std(['#ff9ab8', '#ffd23a', '#9ad8ff'][i], { roughness: 0.8 }), 0, 0.06, -0.025 + i * 0.022, BS, 0)); }
  }
  // ---- impulse tray (gum, lighters) at z 1.0, the REGISTER at z 1.55
  { const IT = grp(g, 2.22, CT, 1.0), G = geos(), r = rng(81); box(0.2, 0.05, 0.36, chrome, 0, 0.025, 0, IT, 0.006); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const m = item(G.candy, bagMat(Math.floor(r() * BAGS.length)), -0.05 + j * 0.1, 0.06, -0.15 + i * 0.06, IT); m.rotation.y = P / 2; m.scale.set(0.5, 1.2, 1.2); }
    for (let i = 0; i < 5; i++) cyl(0.011, 0.011, 0.075, std(['#e8302a', '#3a8aff', '#ffd23a', '#3cb84a', '#ff7aa8'][i], { roughness: 0.3 }), -0.11 + 0.0, 0.09, -0.12 + i * 0.06, IT, 8); }
  { const RG = grp(g, 2.47, CT, 1.62), beige = std('#d8d2c4', { roughness: 0.45 });
    box(0.44, 0.12, 0.42, beige, 0, 0.06, 0, RG, 0.012); noInk(box(0.006, 0.07, 0.36, std('#c8c0b0'), -0.222, 0.05, 0, RG, 0)); box(0.08, 0.02, 0.012, chrome, -0.226, 0.06, 0, RG, 0.004);
    // POS monitor toward the clerk (+x)
    const PM = grp(RG, 0.06, 0.12, -0.06, P / 2); box(0.06, 0.18, 0.04, dgr, 0, 0.09, -0.03, PM, 0.008); const ph = grp(PM, 0, 0.2, 0); ph.rotation.x = -0.2; box(0.34, 0.26, 0.05, blk, 0, 0.1, 0, ph, 0.012);
    noInk(plane(0.31, 0.22, new THREE.MeshBasicMaterial({ map: canvasTex(310, 220, (c, W, H) => { c.fillStyle = '#e8eef8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a4ab8'; c.fillRect(0, 0, W, 26); ctext(c, 'SALE', 40, 13, 70, 18, '#fff'); const C = ['#3cb84a', '#ffd23a', '#e8302a', '#2a8ae8', '#ff8a2a', '#8a4ad8'];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { c.fillStyle = C[(i + j * 2) % 6]; rr(c, 150 + i * 52, 36 + j * 58, 46, 50, 6); c.fill(); } c.fillStyle = '#ffffff'; c.fillRect(8, 36, 132, 140); c.fillStyle = '#5a6070'; for (let i = 0; i < 5; i++) c.fillRect(14, 46 + i * 24, 60 + (i * 17) % 50, 8); c.fillStyle = '#1a1a22'; c.font = '800 20px Poppins'; c.fillText('$1.00', 30, 200); }), toneMapped: false }), 0, 0.1, 0.0256, ph));
    // keyboard on the drawer, receipt printer, customer pole display (green VFD) toward the customer (-x)
    { const kb = box(0.3, 0.02, 0.12, std('#2a2c34'), 0.08, 0.13, 0.1, RG, 0.004); kb.rotation.y = P / 2; }
    { const RP = grp(RG, 0.05, 0.12, 0.27); box(0.15, 0.11, 0.18, std('#2a2c34', { roughness: 0.4 }), 0, 0.055, 0, RP, 0.012); noInk(box(0.06, 0.002, 0.1, white, -0.0, 0.112, 0.0, RP, 0)); }
    { const PD = grp(RG, -0.12, 0.12, -0.17, -P / 2); cyl(0.015, 0.015, 0.3, dgr, 0, 0.15, 0, PD, 8); box(0.24, 0.08, 0.05, blk, 0, 0.33, 0, PD, 0.01);
      noInk(plane(0.21, 0.055, new THREE.MeshBasicMaterial({ map: canvasTex(320, 84, (c, W, H) => { c.fillStyle = '#04140c'; c.fillRect(0, 0, W, H); c.fillStyle = '#3affb0'; c.font = '700 30px Poppins'; c.fillText('LOTTO  1.00', 14, 34); c.fillText('TOTAL  1.00', 14, 72); }), toneMapped: false }), 0, 0.33, 0.026, PD)); }
    // card pin pad on the customer edge
    { const PP = grp(g, 2.2, CT, 1.95, -P / 2); box(0.09, 0.03, 0.16, std('#2a2c34'), 0, 0.015, 0, PP, 0.008); const pk = box(0.08, 0.14, 0.03, std('#2a2c34'), 0, 0.09, -0.02, PP, 0.008); pk.rotation.x = -0.4;
      noInk(plane(0.06, 0.04, new THREE.MeshBasicMaterial({ map: canvasTex(120, 80, (c, W, H) => { c.fillStyle = '#8ad0f4'; c.fillRect(0, 0, W, H); ctext(c, 'SWIPE', W / 2, H / 2, W * 0.8, 26, '#0a2a6a'); }), toneMapped: false }), 0, 0.12, 0.0, PP)).position.set(0, 0.12, -0.004); }
  }
  // ---- INSTANT TICKET dispenser at z 2.35 (acrylic case, 2 rows x 5 games), faces -x
  { const SD = grp(g, 2.4, CT, 2.38, -P / 2), r = rng(55); box(0.66, 0.03, 0.3, blk, 0, 0.015, 0, SD, 0.006); box(0.66, 0.03, 0.3, blk, 0, 0.43, 0, SD, 0.006); for (const s of [-1, 1]) box(0.02, 0.44, 0.3, blk, s * 0.32, 0.22, 0, SD, 0.004);
    box(0.64, 0.4, 0.01, red, 0, 0.22, -0.14, SD, 0); noInk(plane(0.56, 0.3, std('#ffffff', { map: canvasTex(480, 260, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e2302a'; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16); otext(c, 'SCRATCH', W / 2, H * 0.36, W * 0.8, 84, '#e2302a', '#7a0a10', 4); otext(c, '& WIN!', W / 2, H * 0.7, W * 0.8, 84, '#2a4ab8', '#0a1a4a', 4); }), roughness: 0.5 }), 0, 0.22, -0.1465, SD, P)); plane(0.62, 0.38, acryl, 0, 0.22, 0.152, SD).castShadow = false;
    const G = [['LUCKY 7s', '#e8302a', '#ffd23a'], ['FROSTY CASH', '#2a8ae8', '#ffffff'], ['GOLD RUSH', '#ffb21a', '#7a4a0a'], ['MERRY MONEY', '#2aa84a', '#e8302a'], ['CASH BLAST', '#8a4ad8', '#ffd23a'], ['$100 GRAND', '#1a1a22', '#3aff8a'], ['JINGLE BUCKS', '#e8302a', '#ffffff'], ['BINGO', '#ff7aa8', '#2a4ab8'], ['HOT 5s', '#ff6a1a', '#ffffff'], ['SNOW DAY', '#9ad8ff', '#1a4ab8']];
    G.forEach(([n, c, t], i) => { const col = i % 5, row = Math.floor(i / 5), x = -0.24 + col * 0.12, y = 0.31 - row * 0.19;
      noInk(plane(0.105, 0.15, std('#ffffff', { map: canvasTex(140, 200, (cx, W, H) => { cx.fillStyle = c; cx.fillRect(0, 0, W, H); cx.fillStyle = t; for (let q = 0; q < 6; q++) { cx.beginPath(); cx.arc(20 + (q % 3) * 50, 120 + Math.floor(q / 3) * 40, 14, 0, 7); cx.fill(); } cx.fillStyle = 'rgba(255,255,255,.85)'; cx.fillRect(10, 10, W - 20, 70); ctext(cx, n, W / 2, 45, W - 26, 30, c); cx.fillStyle = '#c8ccd4'; cx.fillRect(10, 175, W - 20, 16); }), roughness: 0.6 }), x, y, 0.13, SD));
      noInk(box(0.03, 0.022, 0.012, std('#ffd23a'), x, y - 0.088, 0.14, SD, 0)); });
    const hdr = canvasTex(500, 80, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); otext(c, 'INSTANT TICKETS', W / 2, H / 2 + 2, W * 0.9, 50, '#e2302a', '#7a0a10', 3); });
    box(0.66, 0.1, 0.03, red, 0, 0.5, 0.14, SD, 0.008); noInk(plane(0.62, 0.08, std('#ffffff', { map: hdr, roughness: 0.5 }), 0, 0.5, 0.157, SD)); }
  // a donation jar and a small stack of bet slips
  { const DJ = grp(g, 2.2, CT, 2.85 - 0.18); cyl(0.05, 0.05, 0.14, acryl, 0, 0.07, 0, DJ, 14); for (let i = 0; i < 6; i++) noInk(box(0.04, 0.012, 0.02, std(['#3cb84a', '#ffd23a', '#c8c0a0'][i % 3]), (i % 2 - 0.5) * 0.03, 0.01 + i * 0.012, (i % 3 - 1) * 0.015, DJ, 0)); cyl(0.052, 0.052, 0.012, red, 0, 0.144, 0, DJ, 14); }
  // tinsel along the counter's front lip and a light string under it
  tinsel(g, cat([CX0 - 0.03, CT - 0.05, CZ0 + 0.05], [CX0 - 0.03, CT - 0.05, CZ1 - 0.05], 0.05, 30).map((v, i) => v.setY(v.y - Math.abs(Math.sin(i * 0.52)) * 0.07)), 'gold', 0.024);

  // ---- BACK BAR (x 3.8..4.4): cabinet, cigarette power wall, jackpot sign, CCTV monitor, a radio, tinsel
  { const BX = 4.1, BZ0 = CZ0 + 0.5, BZ1 = Z1 - 0.12, bl = BZ1 - BZ0, bz = (BZ0 + BZ1) / 2;
    box(0.58, 0.92, bl, std('#2a6a5a', { roughness: 0.45 }), BX, 0.46, bz, g, 0.012); box(0.62, 0.04, bl + 0.02, oak, BX - 0.02, 0.94, bz, g, 0.008);
    for (let i = 0; i < 5; i++) { noInk(box(0.012, 0.74, bl / 5 - 0.04, std('#3a8a7a', { roughness: 0.4 }), BX - 0.296, 0.46, BZ0 + (i + 0.5) * bl / 5, g, 0)); box(0.03, 0.12, 0.02, chrome, BX - 0.31, 0.62, BZ0 + (i + 0.5) * bl / 5 + 0.2, g, 0.004); }
    // power wall: z 0.2..3.6, y 1.2..2.12, generic packs in rows behind lips
    const PZ0 = 0.32, PZ1 = 3.6, pl = PZ1 - PZ0, pz = (PZ0 + PZ1) / 2;
    box(0.3, 1.0, pl + 0.06, std('#1a1c24', { roughness: 0.4 }), 4.26, 1.66, pz, g, 0.01);
    const packT = canvasTex(1024, 128, (c, W, H) => { const PC = [['#e8302a', '#ffffff'], ['#2a6ad8', '#ffffff'], ['#ffd23a', '#1a1a22'], ['#3cb84a', '#ffffff'], ['#8a4ad8', '#ffffff'], ['#f4f4f4', '#e8302a'], ['#ff8a2a', '#ffffff'], ['#1a1a22', '#ffd23a']], L2 = ['SMOOTH', 'BOLD', 'MILD', 'MENTHOL', 'GOLD', 'SILVER', 'BLUE', 'ULTRA'];
      for (let i = 0; i < 16; i++) { const [bg, fg] = PC[(i * 5) % 8], X = i * 64; c.fillStyle = '#ffffff'; c.fillRect(X + 3, 4, 58, 120); c.fillStyle = bg; c.fillRect(X + 3, 4, 58, 58); c.fillStyle = fg; c.beginPath(); c.arc(X + 32, 34, 12, 0, 7); c.fill(); ctext(c, L2[i % 8], X + 32, 84, 52, 14, '#1a1a22'); c.fillStyle = bg; c.fillRect(X + 3, 104, 58, 10); } });
    packT.wrapS = THREE.RepeatWrapping; packT.repeat.x = pl / 1.6; const packM = std('#ffffff', { map: packT, roughness: 0.4 });
    for (let j = 0; j < 5; j++) { const y = 1.23 + j * 0.18; noInk(plane(pl, 0.13, packM, 4.105, y + 0.07, pz, g, -P / 2)); box(0.08, 0.025, pl, chrome, 4.08, y, pz, g, 0.004); noInk(plane(pl, 0.024, stripMat(), 4.038, y, pz, g, -P / 2)); }
    // jackpot LED sign (1.5 x 0.55) above the power wall, centred z 1.4, facing -x
    { const JS = grp(g, 4.3, 2.5, 1.4, -P / 2); box(1.62, 0.66, 0.14, std('#2a2c34', { roughness: 0.4, metalness: 0.3 }), 0, 0, 0, JS, 0.02); const js = liveScreen(1.5, 0.55, 1024, 376, drawJackpot); js.mesh.position.z = 0.0712; JS.add(js.mesh); U.jackpotSign = js;
      for (const s of [-1, 1]) cyl(0.006, 0.006, 0.28, chrome, s * 0.6, 0.45, 0, JS, 6); pointLight(set, '#ff5a3a', 0.35, 1.6, 4.0, 2.4, 1.4, g, 'lamp'); }
    // CCTV monitor on the cabinet near the counter return (z -0.08), facing -x and a little toward the counter
    { const MN = grp(g, 4.12, 0.96, -0.02, -P / 2 + 0.35), cm = std('#3a3c44', { roughness: 0.45 });
      box(0.4, 0.32, 0.3, cm, 0, 0.17, -0.05, MN, 0.03); box(0.3, 0.24, 0.12, cm, 0, 0.17, -0.24, MN, 0.03); box(0.36, 0.014, 0.012, std('#2a2c34'), 0, 0.012, 0.1, MN, 0.003);
      const mn = liveScreen(0.3, 0.225, 640, 480, drawCCTV); mn.mesh.position.set(0, 0.18, 0.1012); MN.add(mn.mesh); U.cctvMon = mn;
      noShadow(noInk(box(0.012, 0.012, 0.004, glowMat('#3aff6a', 2.2), 0.16, 0.035, 0.1, MN, 0)));
      for (let i = 0; i < 3; i++) cyl(0.008, 0.008, 0.01, std('#8a8e98'), 0.06 + i * 0.03, 0.035, 0.105, MN, 8).rotation.x = P / 2; }
    // a radio and a clerk's mug on the cabinet; a lottery results printout taped up
    { const RA = grp(g, 4.15, 0.96, 3.2, -P / 2); box(0.3, 0.14, 0.1, std('#c4282a', { roughness: 0.4 }), 0, 0.07, 0, RA, 0.02); noInk(cyl(0.04, 0.04, 0.005, std('#2a2c34'), -0.07, 0.07, 0.052, RA, 16)).rotation.x = P / 2; noInk(box(0.1, 0.03, 0.004, std('#ffd23a'), 0.07, 0.09, 0.051, RA, 0)); cyl(0.004, 0.004, 0.3, chrome, 0.12, 0.28, 0, RA, 6).rotation.z = 0.4; }
    { const MG = grp(g, 4.05, 0.96, 2.7); cyl(0.042, 0.038, 0.1, std('#2aa8a0', { roughness: 0.3 }), 0, 0.05, 0, MG, 16); add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), std('#2aa8a0')), 0.045, 0.05, 0, MG); }
    // tinsel swags + lights along the top of the power wall
    tinsel(g, cat([4.08, 2.13, PZ0], [4.08, 2.13, PZ1], 0.0, 30).map((v, i) => v.setY(v.y - Math.abs(Math.sin(i * 0.42)) * 0.12)), 'green', 0.026);
    lights(g, cat([4.06, 2.16, PZ0], [4.06, 2.16, PZ1], 0.0, 30).map((v, i) => v.setY(v.y - Math.abs(Math.sin(i * 0.42 + 0.6)) * 0.1)), 34, 3);
    // SMILE sign by the camera corner
    { const sm = noInk(plane(0.5, 0.34, std('#ffffff', { map: canvasTex(500, 340, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a22'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); ctext(c, 'SMILE!', W / 2, H * 0.26, W * 0.8, 84, '#e2302a');
      c.fillStyle = '#1a1a22'; rr(c, W * 0.3, H * 0.44, W * 0.32, H * 0.2, 10); c.fill(); c.beginPath(); c.arc(W * 0.66, H * 0.54, 22, 0, 7); c.fill(); ctext(c, "YOU'RE ON CAMERA", W / 2, H * 0.83, W * 0.84, 42, '#1a1a22'); }), roughness: 0.5 }), X1 - 0.012, 2.25, 3.0, g, -P / 2)); sm.receiveShadow = true; }
  }
  // ---- CCTV box camera in the front-right ceiling corner, aimed at the customer's head
  { const CC = grp(g, 4.12, 2.72, 3.62); U.cctvCam = CC; const cream = std('#ecebe4', { roughness: 0.35 }), dk = std('#2a2c34', { roughness: 0.35 });
    // ceiling mount + arm (in the set frame, not aimed)
    box(0.14, 0.03, 0.14, cream, 0.12, Ht - 2.72 - 0.015, -0.05, CC, 0.008); cyl(0.018, 0.018, 0.24, cream, 0.12, Ht - 2.72 - 0.14, -0.05, CC, 10);
    const AIM = grp(CC, 0, 0, 0); g.updateWorldMatrix(true, true);
    { const tgt = new THREE.Vector3(1.42, 1.55, 1.0); g.localToWorld(tgt); AIM.lookAt(tgt); }
    box(0.12, 0.11, 0.28, cream, 0, 0, 0, AIM, 0.02); box(0.16, 0.012, 0.34, cream, 0, 0.065, 0.02, AIM, 0.004);     // housing + sunshield
    for (const s of [-1, 1]) box(0.008, 0.05, 0.3, cream, s * 0.075, 0.04, 0.02, AIM, 0.002);
    const ln = cyl(0.045, 0.045, 0.04, dk, 0, -0.005, 0.15, AIM, 20); ln.rotation.x = P / 2;
    const gl2 = cyl(0.036, 0.036, 0.006, std('#0a1430', { roughness: 0.05, metalness: 0.8 }), 0, -0.005, 0.172, AIM, 20); gl2.rotation.x = P / 2; gl2.userData.noInk = true;
    noInk(sph(0.008, std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.1 }), 0.014, 0.008, 0.175, AIM, 8, 6)).castShadow = false;
    const led = glowMat('#ff1a1a', 3.0); U.cctvLed = led; noShadow(noInk(sph(0.009, led, 0.04, 0.03, 0.142, AIM, 10, 8)));
    noInk(sph(0.022, std('#ff2a2a', { emissive: '#ff2a2a', emissiveIntensity: 1.2, transparent: true, opacity: 0.25, depthWrite: false }), 0.04, 0.03, 0.142, AIM, 10, 8)).castShadow = false;
    const ball = sph(0.03, cream, 0, 0.0, -0.16, AIM, 12, 8); const cable = cyl(0.007, 0.007, 0.3, dk, 0.0, -0.06, -0.2, AIM, 6); cable.rotation.x = 0.8;
    U.cctvAim = AIM; }

  // ---- LEFT WALL: six drinks fridges with glowing interiors (z -3.7..0.9), an ATM at z 1.7
  { const FX = X0 + 0.38, FZ0 = -3.7, n = 6, dw = 0.76, fh = 2.2, G = geos(), r = rng(33);
    const fr = grp(g, FX, 0, FZ0 + n * dw / 2); box(0.76, 0.12, n * dw + 0.1, blk, 0, 0.06, 0, fr, 0.01); box(0.76, 0.3, n * dw + 0.1, std('#e2302a', { roughness: 0.45 }), 0, fh + 0.15, 0, fr, 0.01);
    const hdr = canvasTex(2048, 120, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); for (const u of [0.18, 0.5, 0.82]) otext(c, 'ICE COLD DRINKS', W * u, H / 2 + 4, W * 0.3, 80, '#ffffff', '#7a0a10', 8); });
    noInk(plane(n * dw, 0.26, std('#ffffff', { map: hdr, roughness: 0.4, emissive: '#ffffff', emissiveMap: hdr, emissiveIntensity: 0.4 }), 0.385, fh + 0.15, 0, fr, P / 2));
    const inner = std('#f4f8ff', { roughness: 0.5, emissive: '#eaf4ff', emissiveIntensity: 0.5 }); box(0.04, fh - 0.12, n * dw, inner, -0.34, fh / 2 + 0.06, 0, fr, 0).userData.noInk = true;
    const led = glowMat('#f4faff', 1.8);
    for (let i = 0; i <= n; i++) { const z = -n * dw / 2 + i * dw; box(0.1, fh, 0.05, blk, 0.33, fh / 2 + 0.06, z, fr, 0.008); noShadow(noInk(box(0.02, fh - 0.2, 0.03, led, 0.28, fh / 2 + 0.06, z, fr, 0))); }
    box(0.1, 0.06, n * dw, blk, 0.33, fh + 0.03, 0, fr, 0.008);
    for (let i = 0; i < n; i++) { const zc = -n * dw / 2 + (i + 0.5) * dw;
      plane(dw - 0.06, fh - 0.08, glass, 0.38, fh / 2 + 0.06, zc, fr, P / 2).castShadow = false; box(0.03, 0.7, 0.03, chrome, 0.43, 1.2, zc + (i % 2 ? -1 : 1) * (dw / 2 - 0.08), fr, 0.01);
      for (let j = 0; j < 5; j++) { const y = 0.22 + j * 0.4; box(0.6, 0.015, dw - 0.06, std('#d8dce4', { metalness: 0.4, roughness: 0.4 }), 0.0, y, zc, fr, 0.002).castShadow = false; noInk(plane(dw - 0.06, 0.022, stripMat(), 0.302, y - 0.004, zc, fr, P / 2));
        const di = (i * 2 + j * 3) % DRINKS.length, can = (i + j) % 3 === 2;
        for (let q = 0; q < 7; q++) { const zz = zc - dw / 2 + 0.08 + q * (dw - 0.16) / 6; for (const xx of [0.2]) item(can ? G.can : G.bottle, drinkMat((di + (q > 3 ? 1 : 0)) % DRINKS.length, can ? 'can' : 'bottle'), xx, y + 0.008 + (can ? 0.061 : 0), zz, fr, r() * 6); } } }
    pointLight(set, '#eaf4ff', 0.7, 3.2, X0 + 1.1, 1.4, FZ0 + n * dw / 2, g, 'fixed'); }
  { const AT = grp(g, X0 + 0.35, 0, 1.4, P / 2), body = std('#3a4e74', { roughness: 0.35, metalness: 0.3 }); box(0.6, 1.5, 0.55, body, 0, 0.75, 0, AT, 0.03); box(0.62, 0.22, 0.6, std('#2aa8a0', { roughness: 0.4 }), 0, 1.6, 0, AT, 0.03);
    noInk(plane(0.56, 0.18, std('#ffffff', { map: canvasTex(400, 128, (c, W, H) => { c.fillStyle = '#2aa8a0'; c.fillRect(0, 0, W, H); otext(c, 'ATM', W / 2, H / 2, W * 0.6, 90, '#ffffff', '#0a3a3a', 6); }), roughness: 0.4, emissive: '#2aa8a0', emissiveIntensity: 0.3 }), 0, 1.6, 0.302, AT));
    const hd = grp(AT, 0, 1.2, 0.2); hd.rotation.x = -0.25; box(0.46, 0.34, 0.1, std('#2a2c34'), 0, 0, 0, hd, 0.02); noInk(plane(0.3, 0.22, new THREE.MeshBasicMaterial({ map: canvasTex(300, 220, (c, W, H) => { c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, W, H); ctext(c, 'WELCOME', W / 2, H * 0.4, W * 0.8, 44, '#ffffff'); ctext(c, 'INSERT CARD', W / 2, H * 0.7, W * 0.8, 26, '#ffd23a', 700); }), toneMapped: false }), 0, 0.02, 0.051, hd));
    box(0.5, 0.04, 0.22, std('#2a2c34'), 0, 0.92, 0.36, AT, 0.008); for (let i = 0; i < 12; i++) noInk(box(0.035, 0.008, 0.03, std('#d8dce4'), -0.06 + (i % 3) * 0.045, 0.945, 0.3 + Math.floor(i / 3) * 0.04, AT, 0)); box(0.2, 0.02, 0.03, blk, 0.12, 1.02, 0.27, AT, 0.004); }

  // ---- SNACK GONDOLAS along z
  gondola(g, -3.2, -2.9, 0.9, 3, 'CHIPS', ['bag', 'bag', 'bag', 'box']); gondola(g, -1.2, -2.9, 0.9, 5, 'CANDY & COOKIES', ['box', 'tall', 'bag', 'box']);
  // endcaps facing the front (z 0.9): holiday tins and candy-cane buckets, a HOLIDAY TREATS card
  for (const [ex, seed] of [[-3.2, 1], [-1.2, 2]]) { const EC = grp(g, ex, 0, 1.12), r = rng(seed + 40); box(0.94, 0.12, 0.42, red, 0, 0.06, 0, EC, 0.01);
    for (let j = 0; j < 3; j++) { box(0.9, 0.022, 0.38, std('#f4f4f0', { metalness: 0.2, roughness: 0.45 }), 0, 0.2 + j * 0.4, 0, EC, 0.004);
      for (let i = 0; i < 4; i++) { const c = ['#e8302a', '#2aa84a', '#ffd23a', '#2a6ad8', '#ffffff'][Math.floor(r() * 5)]; const tn = cyl(0.08, 0.08, 0.14, std(c, { roughness: 0.25, metalness: 0.5 }), -0.33 + i * 0.22, 0.29 + j * 0.4, 0.02, EC, 14); cyl(0.082, 0.082, 0.02, std('#ffffff', { roughness: 0.3, metalness: 0.5 }), -0.33 + i * 0.22, 0.37 + j * 0.4, 0.02, EC, 14); } }
    const cc = canvasTex(400, 200, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); for (let i = -4; i < 14; i++) { c.fillStyle = '#e8302a'; c.beginPath(); c.moveTo(i * 40, 0); c.lineTo(i * 40 + 20, 0); c.lineTo(i * 40 - 60, H); c.lineTo(i * 40 - 80, H); c.fill(); }
      c.fillStyle = '#2aa84a'; rr(c, 30, 40, W - 60, H - 80, 20); c.fill(); otext(c, 'HOLIDAY TREATS', W / 2, H / 2, W * 0.76, 50, '#ffffff', '#0a3a1a', 6); });
    box(0.9, 0.42, 0.03, std('#ffffff'), 0, 1.5, -0.12, EC, 0.01); noInk(plane(0.86, 0.4, std('#ffffff', { map: cc, roughness: 0.5 }), 0, 1.5, -0.103, EC)); }

  // ---- BACK WALL (z -4): food counter with coffee station, hot dog roller, slushie machine; menu boards above
  { const FZ2 = Z0 + 0.32, FC = grp(g, 1.4, 0, FZ2); box(3.9, 0.9, 0.62, std('#2a6a5a', { roughness: 0.45 }), 0, 0.45, 0, FC, 0.012); box(3.96, 0.04, 0.66, oak, 0, 0.92, 0.01, FC, 0.008);
    for (let i = 0; i < 6; i++) noInk(box(0.6, 0.7, 0.012, std('#3a8a7a', { roughness: 0.4 }), -1.6 + i * 0.64, 0.46, 0.316, FC, 0));
    // coffee brewer (two pots on warmers) at x -1.4, three airpots, cup stacks and lids
    { const CB = grp(FC, -1.45, 0.94, -0.05), ss = std('#c8ccd4', { metalness: 0.7, roughness: 0.3 }); box(0.5, 0.6, 0.38, ss, 0, 0.3, -0.04, CB, 0.02); box(0.52, 0.05, 0.42, blk, 0, 0.62, -0.02, CB, 0.01);
      for (const s of [-1, 1]) { box(0.16, 0.08, 0.04, blk, s * 0.12, 0.5, 0.17, CB, 0.008); const pot = grp(CB, s * 0.12, 0.02, 0.12); cyl(0.065, 0.075, 0.16, std('#3a1a0a', { roughness: 0.15 }), 0, 0.09, 0, pot, 16); cyl(0.07, 0.07, 0.04, s > 0 ? std('#ff8a2a', { roughness: 0.4 }) : blk, 0, 0.19, 0, pot, 16); box(0.02, 0.1, 0.06, blk, 0.0, 0.11, 0.085, pot, 0.006); noShadow(noInk(box(0.02, 0.01, 0.004, glowMat('#ff3a2a', 2), s * 0.12, 0.56, 0.192, CB, 0))); }
      for (let i = 0; i < 3; i++) { const AP = grp(FC, -0.95 + i * 0.22, 0.94, -0.06); cyl(0.07, 0.075, 0.38, std(['#1a1a22', '#e2302a', '#2a6ad8'][i], { roughness: 0.3, metalness: 0.3 }), 0, 0.19, 0, AP, 16); cyl(0.05, 0.065, 0.06, blk, 0, 0.41, 0, AP, 14); box(0.04, 0.03, 0.06, blk, 0, 0.27, 0.08, AP, 0.006);
        noInk(plane(0.1, 0.05, std('#ffffff', { map: canvasTex(160, 80, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, ['BOLD', 'DECAF', 'HAZELNUT'][i], W / 2, H / 2, W * 0.9, 34, '#1a1a22'); }) }), 0, 0.2, 0.0755, AP)); }
      for (let i = 0; i < 3; i++) { const cs = grp(FC, -0.25 + i * 0.12, 0.94, 0.08); for (let q = 0; q < 6; q++) cyl(0.045, 0.035, 0.1, std(i === 1 ? '#e2302a' : '#ffffff', { roughness: 0.6 }), 0, 0.05 + q * 0.03, 0, cs, 14); } }
    // hot dog roller with a sneeze guard at x 0.55
    { const HD = grp(FC, 0.55, 0.94, 0.0), ss = std('#d8dce4', { metalness: 0.75, roughness: 0.28 }); box(0.62, 0.12, 0.46, ss, 0, 0.06, 0, HD, 0.015); box(0.58, 0.03, 0.42, std('#9aa0ac', { metalness: 0.7, roughness: 0.3 }), 0, 0.125, 0, HD, 0.006);
      const dog = std('#c8542a', { roughness: 0.35 }), dg2 = std('#a8401e', { roughness: 0.35 });
      for (let i = 0; i < 9; i++) { const z = -0.17 + i * 0.0425; const ro = cyl(0.016, 0.016, 0.54, chrome, 0, 0.15, z, HD, 10); ro.rotation.z = P / 2; ro.castShadow = false;
        if (i % 2 === 0 || i === 7) { const d = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.17, 4, 10), i % 4 ? dog : dg2), -0.1 + (i % 3) * 0.08, 0.183, z, HD); d.rotation.z = P / 2; d.castShadow = false; } }
      plane(0.6, 0.3, acryl, 0, 0.3, 0.24, HD).rotation.x = -0.4; box(0.62, 0.02, 0.16, ss, 0, 0.42, 0.13, HD, 0.004); for (const s of [-1, 1]) box(0.02, 0.3, 0.2, ss, s * 0.3, 0.27, 0.14, HD, 0.004);
      noShadow(noInk(box(0.04, 0.02, 0.004, glowMat('#ffb21a', 2), 0.22, 0.06, 0.232, HD, 0)));
      noInk(plane(0.5, 0.12, std('#ffffff', { map: canvasTex(500, 120, (c, W, H) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, W, H); otext(c, 'HOT DOGS  2 FOR $3', W / 2, H / 2 + 2, W * 0.9, 56, '#e2302a', '#7a0a10', 3); }), roughness: 0.5 }), 0, 0.06, 0.232, HD)).position.z = 0.233; }
    // condiment pumps and napkin box
    { for (let i = 0; i < 3; i++) { const CP = grp(FC, 1.08 + i * 0.12, 0.94, 0.06); cyl(0.045, 0.045, 0.16, std(['#e2302a', '#ffd23a', '#3cb84a'][i], { roughness: 0.35 }), 0, 0.08, 0, CP, 12); cyl(0.012, 0.012, 0.08, blk, 0, 0.2, 0, CP, 8); box(0.06, 0.012, 0.02, blk, 0, 0.24, 0.02, CP, 0.004); } box(0.14, 0.1, 0.1, std('#ffffff'), 1.1, 0.99, -0.16, FC, 0.01); }
    // slushie machine at x 1.65: two bowls (red, blue) on a base, a lit FROZEN header
    { const SL = grp(FC, 1.65, 0.94, -0.02), base = std('#2a2c34', { roughness: 0.4 }); box(0.5, 0.24, 0.5, base, 0, 0.12, 0, SL, 0.02);
      for (const [s, c] of [[-1, '#ff2a4a'], [1, '#2a8aff']]) { cyl(0.1, 0.1, 0.38, std(c, { roughness: 0.25, emissive: c, emissiveIntensity: 0.35 }), s * 0.12, 0.44, 0.0, SL, 18).userData.noInk = true; cyl(0.115, 0.115, 0.42, acryl, s * 0.12, 0.45, 0, SL, 18);
        cyl(0.118, 0.118, 0.05, std('#e8eaee', { roughness: 0.3 }), s * 0.12, 0.68, 0, SL, 18); box(0.05, 0.08, 0.04, std('#e8eaee'), s * 0.12, 0.2, 0.25, SL, 0.008); cyl(0.008, 0.008, 0.08, blk, s * 0.12, 0.27, 0.26, SL, 6).rotation.x = -0.6; }
      box(0.5, 0.18, 0.5, red, 0, 0.8, 0, SL, 0.02); noInk(plane(0.46, 0.15, std('#ffffff', { map: canvasTex(400, 130, (c, W, H) => { const gg = c.createLinearGradient(0, 0, W, 0); gg.addColorStop(0, '#2a8aff'); gg.addColorStop(1, '#ff2a6a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); otext(c, 'FROZEN', W / 2, H / 2, W * 0.86, 84, '#ffffff', '#1a1a5a', 8); }), roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.25 }), 0, 0.8, 0.252, SL)); }
    // menu boards on the wall above
    const menu = (x, w, title, rows, c1) => { const MB = grp(g, x, 1.95, Z0 + 0.03); box(w + 0.06, 0.66, 0.04, blk, 0, 0, 0, MB, 0.01); noInk(plane(w, 0.6, std('#ffffff', { map: canvasTex(Math.round(500 * w / 0.9), 330, (c, W, H) => { c.fillStyle = '#1a1c24'; c.fillRect(0, 0, W, H); c.fillStyle = c1; c.fillRect(0, 0, W, 84); otext(c, title, W / 2, 44, W * 0.9, 58, '#ffffff', '#000', 4);
      rows.forEach(([n, p2], i) => { c.font = '700 30px Poppins'; c.fillStyle = '#ffffff'; c.fillText(n, 24, 140 + i * 56); c.textAlign = 'right'; c.fillStyle = '#ffd23a'; c.font = '800 32px Poppins'; c.fillText(p2, W - 24, 140 + i * 56); c.textAlign = 'left'; }); }), roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.2 }), 0, 0, 0.021, MB)); };
    menu(0.0, 1.0, 'FRESH COFFEE', [['SMALL', '99¢'], ['MEDIUM', '$1.29'], ['LARGE', '$1.59'], ['REFILL', '69¢']], '#7a4a2a'); menu(1.95, 0.9, 'HOT FOOD', [['HOT DOG', '$1.69'], ['2 HOT DOGS', '$3.00'], ['NACHOS', '$2.49'], ['PRETZEL', '$1.49']], '#e2302a');
    menu(3.05, 0.7, 'FROZEN', [['16 OZ', '89¢'], ['32 OZ', '$1.29'], ['44 OZ', '$1.59']], '#2a6ad8');
    lights(g, cat([-0.6, 2.42, Z0 + 0.06], [3.5, 2.42, Z0 + 0.06], 0.2, 30), 36, 1);
    // EMPLOYEES ONLY door in the back-right corner
    { const ED = grp(g, 3.95, 0, Z0 + 0.02); box(0.96, 2.14, 0.06, std('#d8d2c4', { roughness: 0.5 }), 0, 1.07, 0, ED, 0.01); box(0.86, 2.06, 0.03, std('#e8e2d4', { roughness: 0.45 }), 0, 1.03, 0.03, ED, 0.006); cyl(0.03, 0.03, 0.06, chrome, 0.32, 1.02, 0.06, ED, 12).rotation.x = P / 2;
      noInk(plane(0.4, 0.12, std('#ffffff', { map: canvasTex(400, 120, (c, W, H) => { c.fillStyle = '#e2302a'; c.fillRect(0, 0, W, H); ctext(c, 'EMPLOYEES ONLY', W / 2, H / 2, W * 0.9, 46, '#ffffff'); }) }), 0, 1.6, 0.0465, ED)); }
    pointLight(set, '#fff2dc', 0.8, 4, 1.4, 2.2, Z0 + 1.2, g, 'fixed'); }

  // ---- the big Christmas tree in the front-left corner; a wet-floor-free mop of tinsel along the fridge header
  xmasTree(g, -4.35, 3.1, 1.0, 11, true); pointLight(set, '#ffd8a0', 0.5, 2.5, -4.0, 1.4, 2.8, g, 'lamp');
  tinsel(g, cat([X0 + 0.78, 2.47, -3.7], [X0 + 0.78, 2.47, 0.86], 0.0, 30).map((v, i) => v.setY(v.y - Math.abs(Math.sin(i * 0.52)) * 0.12)), 'silver', 0.026);
  // paper snowflakes hanging from the ceiling over the main aisle
  { const sf = canvasTex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.translate(W / 2, H / 2); for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.fillRect(-8, -120, 16, 120); c.beginPath(); c.moveTo(0, -70); c.lineTo(-36, -100); c.lineTo(-28, -108); c.lineTo(0, -84); c.lineTo(28, -108); c.lineTo(36, -100); c.fill(); } c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill(); });
    const sm = new THREE.MeshStandardMaterial({ map: sf, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.15 });
    for (const [x, y, z, ry] of [[0.6, 2.55, -2.2, 0.3], [0.2, 2.45, -0.5, 1.2], [0.9, 2.6, 1.6, 0.6], [-2.2, 2.62, 2.4, 2.0], [0.4, 2.5, 3.0, 0.9]]) { cyl(0.002, 0.002, Ht - y - 0.15, std('#ffffff'), x, (Ht + y + 0.15) / 2, z, g, 4).userData.noInk = true; const m = noInk(plane(0.3, 0.3, sm, x, y, z, g, ry)); m.castShadow = true; } }

  // ---- lights: fluorescent fill (fixed), warm accents (lamp)
  for (const [x, z] of [[-3.4, -2.0], [-1.2, -2.0], [1.2, -2.0], [-3.4, 1.2], [-1.2, 1.2], [1.0, 1.2], [3.3, 1.2], [3.3, -1.6], [1.2, 3.2], [-2.4, 3.2]]) pointLight(set, '#f6f8ff', 0.75, 5.5, x, 2.7, z, g, 'fixed');
  pointLight(set, '#fff4e0', 0.6, 2.4, 1.5, 1.9, 1.0, g, 'fixed');          // key on the customer spot
  pointLight(set, '#fff0e0', 0.45, 2.2, 3.3, 1.9, 1.0, g, 'fixed');         // key on the clerk
  pointLight(set, '#bfe0ff', 0.22, 0.9, 1.95, 1.25, 0.45, g, 'fixed');      // terminal glow on the customer's hands
  pointLight(set, '#fff8f0', 1.4, 14, 0, 4.4, 16, g, 'fixed'); pointLight(set, '#fff2e0', 0.8, 9, -1.6, 2.6, Z1 + 2.8, g, 'fixed');   // canopy and storefront spill outside
  pointLight(set, '#dfe8ff', 0.6, 30, 0, 6, 26, g, 'fixed');               // a touch of fill on the lot
  ink(g, 0.009); dusk.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateWorldMatrix(true, true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  U.ticketOut(1); g.updateWorldMatrix(true, true); const tkOut = wp(U.ticket.mesh); U.ticketOut(0); g.updateWorldMatrix(true, true);
  const lens = new THREE.Vector3(0, -0.005, 0.24); U.cctvAim.localToWorld(lens); g.worldToLocal(lens);
  U.anchors = { counterTop: CT, clerk: [3.15, 0, 1.0, -P / 2], customer: [1.42, 0, 1.0, P / 2], customerTicket: [1.5, 0, 0.55, P / 2],
    doorOutside: [1.35, 0, 5.4, P], doorInside: [1.35, 0, 3.2, P], doorStep: [1.35, 0, 4.4, P], aisle: [-2.2, 0, -0.9, -P / 2], aisleMid: [-2.2, 0, 0.4, P],
    mainAisle: [0.5, 0, -0.8, P / 2], fridge: [-3.95, 0, -1.4, -P / 2], foodCounter: [0.4, 0, -2.85, P], atm: [-4.0, 0, 1.4, -P / 2],
    terminal: [2.33, CT, 0.45], terminalScreen: wp(U.terminal.mesh), ticketSlot: wp(U.ticketGroup), ticketOutPos: tkOut, register: [2.47, CT, 1.62],
    jackpotSign: wp(U.jackpotSign.mesh), cctvMon: wp(U.cctvMon.mesh), cctvCam: wp(U.cctvCam), cctvLens: [+lens.x.toFixed(3), +lens.y.toFixed(3), +lens.z.toFixed(3)], scratchCase: [2.4, CT, 2.38],
    extras: [[-2.0, 0, -2.4, 0.4], [0.4, 0, 2.2, 2.6], [-3.9, 0, -0.2, -P / 2]] };
  const L2 = U.anchors.cctvLens;
  U.cams = {
    wide: { p: [-0.25, 2.25, -3.7], l: [2.0, 1.15, 2.3], fov: 62 },
    two: { p: [2.05, 1.8, -2.9], l: [2.28, 1.4, 1.0], fov: 54 },
    ots: { p: [-1.25, 1.85, 2.75], l: [2.45, 1.5, 0.85], fov: 42 },
    cctv: { p: [L2[0] - 0.02, L2[1] - 0.02, L2[2] - 0.03], l: [1.55, 1.3, 1.0], fov: 60 },
    terminal: { p: [1.6, 1.36, 0.8], l: [2.27, 1.08, 0.43], fov: 36 },
    ticket: { p: [1.78, 1.36, 0.52], l: [tkOut[0], tkOut[1], tkOut[2]], fov: 30 },
    cctvCam: { p: [3.25, 2.3, 2.75], l: [4.12, 2.72, 3.62], fov: 32 },
    jackpot: { p: [0.6, 2.25, 1.05], l: [4.25, 2.45, 1.4], fov: 44 },
    monitor: { p: [3.35, 1.4, 0.75], l: [4.08, 1.12, 0.03], fov: 34 },
    door: { p: [0.3, 1.65, -0.9], l: [1.1, 1.3, 4.0], fov: 52 },
    outside: { p: [1.2, 1.7, 9.6], l: [1.0, 1.45, 4.0], fov: 52 },
    aisle: { p: [-2.2, 1.62, 2.6], l: [-2.2, 1.15, -2.5], fov: 54 },
  };
  return g; }
