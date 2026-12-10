// Set for dark story 016 "Lottery rig" (007/009/011/013/014/015 sticky family): the headquarters of a (fictional-brand)
// multi-state lottery association in Iowa, 2010, on a bright summer-ish day. One connected open-plan space x -6..6,
// z -4.5..4.5, ceiling 3.0 m (white drop-tile ceiling with glowing light panels). Three zones:
// 1. THE GLASS DRAW ROOM (hero), back-left corner x -6..-2.8, z -4.5..-1.5: solid back and left walls (mint), glass on
//    z = -1.5 (front, with the glass DOOR x -3.85..-2.95, hinge at x -2.95) and x = -2.8 (side). Grey raised-floor
//    tiles. Desk centred (-4.4, 0, -3.95), top y 0.75: the DRAW COMPUTER (beige tower with tamper tape, right of the
//    monitor) and the hero monitor facing +z toward the operator, who sits at (-4.5, 0, -3.15) facing -z (ry = PI).
//    A big analog WALL CLOCK on the left wall (x = -6) at (-5.97, 2.1, -2.7) facing +x; two ceiling SECURITY CAMERAS in
//    the front corners with red LEDs aimed at the desk; a server rack, a printer cart, a DRAW PROCEDURE poster, a badge
//    reader by the door and the door sign "DRAW ROOM / TWO-PERSON RULE".
// 2. OFFICE FLOOR: the security director's desk (-1.7, 0, -3.6) beside the glass with a big CCTV monitor; a 4-desk pod
//    (x 1.2 / 2.8, z -3.6 / -2.2); windows on the back wall (x -2.5..5.7) over a lawn, trees and a painted office-park
//    and city view; a big TV on the x = +6 wall over a credenza; a water cooler, a lottery ball machine, plants, filing
//    cabinets; a poster wall on the x = -6 wall (front half).
// 3. CLAIMS COUNTER (front, z > 1.5): a royal-blue star feature wall at z = +4.5 with the JACKPOT board (LED board in a
//    marquee-bulb frame), the claims counter along z = 3.3 (x 1.2..4.0) with a bell, a giant novelty cheque on an
//    easel, rope posts, and frosted entrance doors on the x = +6 wall.
// Builder adds one child Group to `set`; userData: screen, cctv, office, tv, board, cheque, windowBg, clock, setClock,
//   cams3d, door, doorOpen, anchors, cams.
//   live screens = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true (all unlit).
//   screen: draw-room hero monitor 0.72 x 0.44 m facing +z, centre about (-4.5, 1.17, -4.12), canvas 1280 x 784,
//     default drawRNG (export, takes { nums, red, hot, code, clock }).
//   cctv: security desk monitor 0.86 x 0.48 facing +z, centre about (-1.7, 1.13, -3.82), canvas 960 x 540, default
//     drawCCTV (export, takes { mode: 'room' | 'store', time, label, seed }).
//   office: [4] pod monitors 0.54 x 0.32, canvas 800 x 480 (drawOffice).
//   tv: 1.9 x 1.07 on the x = +6 wall at (5.93, 1.72, -1.3) facing -x, canvas 1280 x 720, default drawTV.
//   board: 2.2 x 1.0 LED board on the z = +4.5 wall at (2.6, 2.05, 4.37) facing -z, canvas 1280 x 582, default
//     drawBoard (export, takes { amount, status: 'UNCLAIMED' | 'CLAIM REFUSED' | 'CLAIMED' | '', head }).
//   cheque: novelty cheque 1.5 x 0.7 on the easel (lit), canvas 1500 x 700, drawCheque (takes { payee, amount }).
//   clock: Group of the wall clock; U.setClock(h, m, s = 0) turns its hands (default 2:31).
//   cams3d: [2] pivot Groups of the ceiling cameras (their +z points at the desk); cams3d[i].userData.led = LED mesh.
//   door: Group hinged at (-2.95, 0, -1.5), leaf toward -x; U.doorOpen(k): k 0 shut .. 1 = 95 degrees, swinging out
//     into the office (+z).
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
function liveScreen(w, h, cw, chh, draw, lit = false) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mat = lit ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 }) : new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); mesh.userData.noInk = true; mesh.userData.noCheck = true; mesh.receiveShadow = lit;
  return { canvas, ctx, tex, mesh, draw }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const fitText = (x, t, maxW, fs, wt = 800) => { x.font = `${wt} ${fs}px Poppins`; while (x.measureText(t).width > maxW && fs > 8) { fs *= 0.94; x.font = `${wt} ${fs}px Poppins`; } return fs; };
const ctext = (x, t, cx, cy, maxW, fs, col, wt = 800) => { x.fillStyle = col; fitText(x, t, maxW, fs, wt); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; };
const star = (x, cx, cy, R, r0 = 0.45, col = '#ffc81e') => { x.fillStyle = col; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? R * r0 : R; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); };
// a lottery ball with a number (white or red), drawn with a soft highlight
export function ball(x, cx, cy, R, n, red = false, gold = false) {
  if (gold) { const gg = x.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.5); gg.addColorStop(0, 'rgba(255,214,58,.9)'); gg.addColorStop(1, 'rgba(255,214,58,0)'); x.fillStyle = gg; x.beginPath(); x.arc(cx, cy, R * 1.5, 0, 7); x.fill(); }
  const g = x.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R); if (red) { g.addColorStop(0, '#ff7a6a'); g.addColorStop(0.55, '#e8262a'); g.addColorStop(1, '#a8141c'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f2f2f6'); g.addColorStop(1, '#c4c8d4'); }
  x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,20,40,.55)'; x.lineWidth = R * 0.06; x.stroke();
  if (!red) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, R * 0.62, 0, 7); x.fill(); x.strokeStyle = '#d8dce6'; x.lineWidth = R * 0.04; x.stroke(); }
  ctext(x, String(n), cx, cy + R * 0.05, R * 1.05, R * 0.82, red ? '#ffffff' : '#141a2e'); }
// the brand mark: a red ball with a gold star and the word LOTTO
export function logo(x, cx, cy, s, light = true) { x.fillStyle = '#e8262a'; x.beginPath(); x.arc(cx, cy, s, 0, 7); x.fill(); x.strokeStyle = '#ffc81e'; x.lineWidth = s * 0.12; x.stroke();
  star(x, cx, cy + s * 0.04, s * 0.72, 0.45, '#ffc81e'); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - s * 0.4, cy - s * 0.5, s * 0.22, s * 0.12, -0.6, 0, 7); x.fill();
  x.fillStyle = light ? '#ffffff' : '#14205a'; fitText(x, 'LOTTO', s * 3.2, s * 1.05); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('LOTTO', cx + s * 1.25, cy + s * 0.08); x.textBaseline = 'alphabetic'; }

// ---------------- painted textures ----------------
function plasterTex({ base = '#f6f1e8', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(60,60,100)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// royal-blue brand wall with small gold stars (0.8 m repeat)
function brandWallTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(91); x.fillStyle = '#1d4fc4'; x.fillRect(0, 0, W, H); K.blotch(x, W, H, r, 30, ['rgb(10,30,120)', 'rgb(90,140,255)'], 0.03, 0.06, 30, 80);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 128 + (j % 2 ? 64 : 0) + 32, cy = j * 128 + 64; star(x, cx, cy, 16, 0.45, '#ffc81e'); hx.fillStyle = '#b0b0b0'; hx.beginPath(); hx.arc(cx, cy, 14, 0, 7); hx.fill(); } }, { strength: 0.5 }); }
// blue carpet tiles (0.6 m tiles, alternate pile direction), 2.4 m repeat
function carpetTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(41), s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = (i + j) % 2; x.fillStyle = v ? '#3866c4' : '#2f5ab6'; x.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 14; k++) { x.fillStyle = v ? 'rgba(120,170,255,.22)' : 'rgba(10,30,90,.22)'; if (v) x.fillRect(i * s + k * s / 14, j * s, 3, s); else x.fillRect(i * s, j * s + k * s / 14, s, 3); }
    hx.fillStyle = '#5a5a5a'; hx.fillRect(i * s, j * s, s, 2); hx.fillRect(i * s, j * s, 2, s); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,40,.13)' : 'rgba(200,220,255,.12)'; x.fillRect(r() * W, r() * H, 2, 2); hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.8 }); }
// raised-floor tiles: light grey 0.6 m squares, dark seams, a perforated vent tile now and then (2.4 m repeat)
function raisedTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#e4e8ee' : '#dbe0e8'; x.fillRect(i * s, j * s, s, s);
    if ((i === 1 && j === 2) || (i === 3 && j === 0)) { x.fillStyle = '#b8c0cc'; x.fillRect(i * s + 12, j * s + 12, s - 24, s - 24); for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { x.fillStyle = '#5a6272'; x.beginPath(); x.arc(i * s + 20 + a * 9.6, j * s + 20 + b * 9.6, 2.6, 0, 7); x.fill(); } }
    x.strokeStyle = '#8a92a2'; x.lineWidth = 3; x.strokeRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); hx.fillStyle = '#202020'; hx.fillRect(i * s, j * s, s, 3); hx.fillRect(i * s, j * s, 3, s); } }, { strength: 1.0 }); }
// drop ceiling: 0.6 m white tiles with grey T-bar rails, fine speckle
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77), s = W / 4; x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(120,120,130,.15)'; x.fillRect(r() * W, r() * H, 2, 2); }
  x.fillStyle = '#c8ccd4'; for (let i = 0; i <= 4; i++) { x.fillRect(i * s - 4, 0, 8, H); x.fillRect(0, i * s - 4, W, 8); hx.fillStyle = '#ffffff'; hx.fillRect(i * s - 4, 0, 8, H); hx.fillRect(0, i * s - 4, W, 8); } }, { strength: 0.6 }); }

// ---------------- screens and boards ----------------
// the draw computer: the RANDOM NUMBER GENERATOR window. nums: 5 white balls, red: the hot ball; hot: winning glow;
// code: 0..1 (or true) shows the code editor with the secret lines in red over the right part of the screen.
export function drawRNG(x, W, H, { nums = [4, 15, 23, 31, 38], red = 9, hot = false, code = 0, clock = '11/23/2010   14:31:07', status = 'DRAW COMPLETE' } = {}) {
  const k = W / 1280; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#163a96'); g.addColorStop(1, '#2a6ae0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(255,255,255,.04)'; star(x, ((i * 137) % 13) / 13 * W, ((i * 71) % 11) / 11 * H, 40 * k, 0.45, 'rgba(255,255,255,.05)'); }
  x.fillStyle = '#0a1844'; x.fillRect(0, 0, W, 78 * k); logo(x, 52 * k, 39 * k, 24 * k);
  ctext(x, 'RNG DRAW SYSTEM', 420 * k, 40 * k, 330 * k, 34 * k, '#9ac4ff', 700);
  x.fillStyle = '#16285e'; rr(x, W - 470 * k, 14 * k, 450 * k, 50 * k, 12 * k); x.fill(); ctext(x, 'CLOCK  ' + clock, W - 245 * k, 40 * k, 420 * k, 28 * k, '#ffd23a', 700);
  ctext(x, hot ? 'WINNING NUMBERS' : 'RANDOM NUMBER GENERATOR', W / 2, 150 * k, W * 0.86, 66 * k, hot ? '#ffd23a' : '#ffffff');
  x.fillStyle = hot ? 'rgba(255,214,58,.2)' : 'rgba(255,255,255,.14)'; rr(x, 70 * k, 220 * k, W - 140 * k, 290 * k, 36 * k); x.fill(); x.strokeStyle = hot ? '#ffd23a' : 'rgba(255,255,255,.5)'; x.lineWidth = 5 * k; x.stroke();
  const R = 78 * k, y0 = 352 * k; nums.forEach((n, i) => ball(x, (178 + i * 172) * k, y0, R, n, false, hot)); ball(x, (178 + 5 * 172) * k + 20 * k, y0, R, red, true, hot);
  x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(1006 * k, 270 * k); x.lineTo(1006 * k, 440 * k); x.stroke();
  ctext(x, 'HOT BALL', 1038 * k, 470 * k, 200 * k, 28 * k, '#ffb0a8', 700);
  x.fillStyle = '#3cc860'; rr(x, 70 * k, 560 * k, 520 * k, 84 * k, 42 * k); x.fill(); ctext(x, status, 330 * k, 603 * k, 470 * k, 40 * k, '#ffffff');
  x.fillStyle = 'rgba(10,24,68,.6)'; rr(x, 640 * k, 560 * k, W - 710 * k, 84 * k, 20 * k); x.fill(); x.font = `700 ${30 * k}px monospace`; x.fillStyle = '#9ac4ff'; x.fillText('SEED 0x5F3A 91C2 7D04', 670 * k, 614 * k);
  x.fillStyle = 'rgba(10,24,68,.85)'; x.fillRect(0, H - 70 * k, W, 70 * k); for (let i = 0; i < 5; i++) { x.fillStyle = ['#ffd23a', '#3cc860', '#e8262a', '#ffffff', '#5ab4ff'][i]; rr(x, (24 + i * 62) * k, H - 56 * k, 42 * k, 42 * k, 9 * k); x.fill(); }
  ctext(x, 'MULTI-STATE DRAW  #2010-1229', W - 300 * k, H - 35 * k, 520 * k, 26 * k, '#c8d8ff', 700);
  const cv = code === true ? 1 : +code || 0; if (cv > 0) {
    const L = [['seed = clock.read();', 0], ['rng.init(seed);', 0], ['', 0], ['if (isSpecialDate(today)) {', 1], ['   seed = knownSeed(today);', 1], ['   rng.init(seed);', 1], ['}', 1], ['', 0], ['draw = rng.pick(5, 1, 39);', 0], ['hot  = rng.pick(1, 1, 19);', 0]];
    const px = W * 0.38, py = 96 * k, pw = W * 0.6, ph = H - 190 * k; x.shadowColor = 'rgba(0,0,30,.6)'; x.shadowBlur = 30 * k; x.fillStyle = '#1c1e2c'; rr(x, px, py, pw, ph, 18 * k); x.fill(); x.shadowColor = 'transparent';
    x.fillStyle = '#2c3044'; rr(x, px, py, pw, 56 * k, [18 * k, 18 * k, 0, 0]); x.fill(); for (let i = 0; i < 3; i++) { x.fillStyle = ['#ff5f57', '#ffbd2e', '#28c840'][i]; x.beginPath(); x.arc(px + (30 + i * 30) * k, py + 28 * k, 10 * k, 0, 7); x.fill(); }
    ctext(x, 'rng_draw.c', px + pw / 2, py + 29 * k, pw * 0.4, 26 * k, '#c8ccdc', 700);
    const n = Math.ceil(L.length * Math.min(1, cv)); for (let i = 0; i < n; i++) { const [t, bad] = L[i], yy = py + (100 + i * 48) * k;
      if (bad) { x.fillStyle = 'rgba(232,38,42,.35)'; x.fillRect(px + 8 * k, yy - 34 * k, pw - 16 * k, 46 * k); x.fillStyle = '#ff3b30'; x.fillRect(px + 8 * k, yy - 34 * k, 8 * k, 46 * k); }
      x.font = `700 ${30 * k}px monospace`; x.fillStyle = '#6a7090'; x.fillText(String(i + 1).padStart(2, ' '), px + 26 * k, yy); x.fillStyle = bad ? '#ffd8d0' : (t.startsWith('if') || t === '}' ? '#c89aff' : '#9ae0ff'); x.fillText(t, px + 84 * k, yy); } } }
// grainy CCTV still. mode 'room' = the draw room from a ceiling corner; 'store' = a convenience store counter
export function drawCCTV(x, W, H, { mode = 'room', time = '11-20-2010  14:31:07', label = '', seed = 3, figure = true } = {}) {
  const r = rng(seed), k = W / 960; x.fillStyle = '#1e2620'; x.fillRect(0, 0, W, H);
  const c = (v) => `rgb(${Math.round(v * 0.86)},${Math.round(v * 0.98)},${Math.round(v * 0.84)})`;
  if (mode === 'room') {
    x.fillStyle = c(150); x.fillRect(0, 0, W, H * 0.62); x.fillStyle = c(110); x.beginPath(); x.moveTo(0, H * 0.62); x.lineTo(W, H * 0.55); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.fillStyle = c(175); x.beginPath(); x.moveTo(W * 0.62, 0); x.lineTo(W, 0); x.lineTo(W, H * 0.55); x.lineTo(W * 0.62, H * 0.6); x.fill();
    x.strokeStyle = c(200); x.lineWidth = 4 * k; x.beginPath(); x.arc(W * 0.82, H * 0.22, 46 * k, 0, 7); x.stroke(); x.beginPath(); x.moveTo(W * 0.82, H * 0.22); x.lineTo(W * 0.82, H * 0.22 - 32 * k); x.moveTo(W * 0.82, H * 0.22); x.lineTo(W * 0.82 + 22 * k, H * 0.22 + 8 * k); x.stroke();
    x.fillStyle = c(80); x.beginPath(); x.moveTo(W * 0.14, H * 0.6); x.lineTo(W * 0.66, H * 0.56); x.lineTo(W * 0.74, H * 0.68); x.lineTo(W * 0.2, H * 0.74); x.fill(); x.fillStyle = c(60); x.fillRect(W * 0.2, H * 0.74, W * 0.02, H * 0.2); x.fillRect(W * 0.71, H * 0.68, W * 0.02, H * 0.2);
    x.fillStyle = c(40); x.fillRect(W * 0.32, H * 0.36, W * 0.2, H * 0.2); x.fillStyle = c(190); x.fillRect(W * 0.335, H * 0.38, W * 0.17, H * 0.15); x.fillStyle = c(170); x.fillRect(W * 0.56, H * 0.38, W * 0.06, H * 0.2);
    if (figure) { x.fillStyle = c(55); x.beginPath(); x.ellipse(W * 0.44, H * 0.78, W * 0.07, H * 0.16, 0, 0, 7); x.fill(); x.fillStyle = c(205); x.beginPath(); x.arc(W * 0.44, H * 0.6, W * 0.055, 0, 7); x.fill(); x.fillStyle = c(45); x.beginPath(); x.arc(W * 0.44, H * 0.585, W * 0.056, Math.PI, 0); x.fill(); }
  } else {
    x.fillStyle = c(165); x.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) { x.fillStyle = c(95); x.fillRect(W * 0.04, H * (0.08 + j * 0.13), W * 0.42, H * 0.03); for (let i = 0; i < 12; i++) { x.fillStyle = c(120 + ((i * 37 + j * 11) % 90)); x.fillRect(W * (0.05 + i * 0.034), H * (0.0 + j * 0.13), W * 0.026, H * 0.08); } }
    x.fillStyle = c(90); x.beginPath(); x.moveTo(W * 0.5, H * 0.62); x.lineTo(W, H * 0.55); x.lineTo(W, H * 0.72); x.lineTo(W * 0.5, H * 0.8); x.fill(); x.fillStyle = c(130); x.beginPath(); x.moveTo(W * 0.5, H * 0.8); x.lineTo(W, H * 0.72); x.lineTo(W, H); x.lineTo(W * 0.5, H); x.fill();
    x.fillStyle = c(60); x.fillRect(W * 0.72, H * 0.42, W * 0.1, H * 0.15); x.fillStyle = c(200); x.fillRect(W * 0.73, H * 0.44, W * 0.08, H * 0.1);
    if (figure) { x.fillStyle = c(50); x.beginPath(); x.ellipse(W * 0.6, H * 0.8, W * 0.11, H * 0.24, 0.1, 0, 7); x.fill(); x.fillStyle = c(40); x.beginPath(); x.arc(W * 0.58, H * 0.47, W * 0.065, 0, 7); x.fill(); x.fillStyle = c(150); x.beginPath(); x.ellipse(W * 0.585, H * 0.5, W * 0.042, H * 0.07, 0, 0, 7); x.fill(); x.fillStyle = c(30); x.fillRect(W * 0.52, H * 0.43, W * 0.13, H * 0.03); }
  }
  for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = `rgba(${v < 0.5 ? '0,0,0' : '230,255,230'},${0.06 + r() * 0.12})`; x.fillRect(r() * W, r() * H, 2 * k, 2 * k); }
  for (let y = 0; y < H; y += 4 * k) { x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, y, W, 1.6 * k); }
  const vg = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  x.font = `700 ${30 * k}px monospace`; x.fillStyle = '#f4f4e8'; x.fillText(label || (mode === 'room' ? 'CAM 02  DRAW ROOM' : 'CAM 1  REGISTER'), 24 * k, 44 * k); x.fillText(time, W - 400 * k, H - 24 * k);
  x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(W - 120 * k, 36 * k, 11 * k, 0, 7); x.fill(); x.fillStyle = '#f4f4e8'; x.fillText('REC', W - 100 * k, 46 * k); }
// the office TV: a local news frame with a CCTV inset (default: the store video and "WHO BOUGHT IT?")
export function drawTV(x, W, H, { head = 'WHO BOUGHT THE TICKET?', ticker = 'JACKPOT STILL UNCLAIMED  +++  LOTTERY RELEASES STORE VIDEO  +++  ', mode = 'store', t = 0 } = {}) {
  const k = W / 1280; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0e3a8a'); g.addColorStop(1, '#2a8ae0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(60 * k, 60 * k); drawCCTV(x, 760 * k, 430 * k, { mode, time: '12-29-2010  15:24:51' }); x.restore(); x.strokeStyle = '#ffffff'; x.lineWidth = 8 * k; x.strokeRect(60 * k, 60 * k, 760 * k, 430 * k);
  logo(x, 900 * k, 110 * k, 34 * k); ctext(x, 'LIVE', 1150 * k, 110 * k, 140 * k, 40 * k, '#ff3b30');
  x.fillStyle = '#ffd23a'; rr(x, 860 * k, 200 * k, 370 * k, 260 * k, 18 * k); x.fill(); ctext(x, '$16.5M', 1045 * k, 290 * k, 330 * k, 92 * k, '#14205a'); ctext(x, 'JACKPOT', 1045 * k, 390 * k, 300 * k, 50 * k, '#c8262a');
  x.fillStyle = '#c8262a'; x.fillRect(0, 520 * k, W, 110 * k); ctext(x, head, W / 2, 575 * k, W * 0.9, 70 * k, '#ffffff');
  x.fillStyle = '#0a1844'; x.fillRect(0, 630 * k, W, 90 * k); x.fillStyle = '#ffd23a'; x.font = `800 ${40 * k}px Poppins`; const tw = x.measureText(ticker).width; const off = (t * 160 * k) % tw; x.textBaseline = 'middle'; x.fillText(ticker + ticker + ticker, -off, 676 * k); x.textBaseline = 'alphabetic'; }
// LED jackpot board in a marquee frame
export function drawBoard(x, W, H, { amount = '$16,500,000', status = 'UNCLAIMED', head = 'HOT LOTTO JACKPOT' } = {}) { const k = W / 1280;
  x.fillStyle = '#07080e'; x.fillRect(0, 0, W, H); for (let j = 0; j < H; j += 8 * k) for (let i = 0; i < W; i += 8 * k) { x.fillStyle = '#141824'; x.fillRect(i, j, 5 * k, 5 * k); }
  x.shadowColor = '#ffb020'; x.shadowBlur = 20 * k; star(x, 120 * k, 82 * k, 40 * k); star(x, W - 120 * k, 82 * k, 40 * k); ctext(x, head, W / 2, 84 * k, W * 0.7, 74 * k, '#ffd23a');
  x.globalAlpha = status === 'CLAIM REFUSED' ? 0.3 : 1; x.shadowColor = '#ff9a1a'; x.shadowBlur = 34 * k; ctext(x, amount, W / 2, 268 * k, W * 0.92, 210 * k, '#ffb428'); x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent';
  for (let i = 0; i < W; i += 8 * k) { x.fillStyle = 'rgba(7,8,14,.55)'; x.fillRect(i + 5 * k, 160 * k, 3 * k, 220 * k); } for (let j = 160 * k; j < 380 * k; j += 8 * k) { x.fillStyle = 'rgba(7,8,14,.55)'; x.fillRect(0, j + 5 * k, W, 3 * k); }
  if (status === 'CLAIM REFUSED') { x.save(); x.translate(W / 2, 290 * k); x.rotate(-0.08); x.strokeStyle = '#ff2a2a'; x.lineWidth = 16 * k; rr(x, -470 * k, -95 * k, 940 * k, 190 * k, 24 * k); x.stroke(); x.fillStyle = 'rgba(255,42,42,.18)'; x.fill(); x.shadowColor = '#ff2a2a'; x.shadowBlur = 24 * k; ctext(x, 'CLAIM REFUSED', 0, 6 * k, 860 * k, 130 * k, '#ff3a30'); x.restore(); }
  else if (status) { const col = status === 'CLAIMED' ? '#3cff6a' : '#ff5a3a'; x.shadowColor = col; x.shadowBlur = 20 * k; x.strokeStyle = col; x.lineWidth = 8 * k; rr(x, W / 2 - 300 * k, 420 * k, 600 * k, 110 * k, 55 * k); x.stroke(); ctext(x, status, W / 2, 476 * k, 540 * k, 70 * k, col); x.shadowBlur = 0; x.shadowColor = 'transparent'; } }
function drawOffice(x, W, H, i = 0) { const k = W / 800; x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, W, H); x.fillStyle = ['#1d4fc4', '#2a9a6a', '#e8662a', '#7a4ad8'][i % 4]; x.fillRect(0, 0, W, 52 * k); logo(x, 34 * k, 26 * k, 16 * k);
  if (i % 2 === 0) { const vals = [0.4, 0.62, 0.5, 0.82, 0.7, 0.95, 0.6]; vals.forEach((v, j) => { x.fillStyle = j === 5 ? '#ffc81e' : '#3a7ae8'; x.fillRect((60 + j * 66) * k, H - 50 * k - v * 300 * k, 44 * k, v * 300 * k); }); x.fillStyle = '#c8ccd6'; x.fillRect(50 * k, H - 48 * k, 470 * k, 4 * k);
    for (let j = 0; j < 5; j++) { x.fillStyle = '#ffffff'; rr(x, 560 * k, (80 + j * 74) * k, 210 * k, 60 * k, 10 * k); x.fill(); x.fillStyle = '#8a92a4'; x.fillRect(578 * k, (100 + j * 74) * k, 120 * k, 10 * k); x.fillStyle = '#1a1a28'; x.fillRect(578 * k, (118 + j * 74) * k, 80 * k, 10 * k); } }
  else { for (let j = 0; j < 10; j++) { x.fillStyle = j % 2 ? '#ffffff' : '#e8eef8'; x.fillRect(30 * k, (70 + j * 38) * k, W - 60 * k, 38 * k); for (let c = 0; c < 5; c++) { x.fillStyle = c === 0 ? '#1a1a28' : '#8a92a4'; x.fillRect((44 + c * 150) * k, (84 + j * 38) * k, (60 + ((j * 7 + c * 13) % 50)) * k, 10 * k); } }
    x.fillStyle = '#ffc81e'; x.fillRect(30 * k, 184 * k, W - 60 * k, 38 * k); x.fillStyle = '#1a1a28'; x.fillRect(44 * k, 198 * k, 120 * k, 10 * k); } }
export function drawCheque(x, W, H, { payee = '', amount = '$16,500,000.00' } = {}) { const k = W / 1500;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff8dc'); g.addColorStop(1, '#ffe9a8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(200,150,40,.18)'; x.lineWidth = 2 * k; for (let i = -H; i < W; i += 22 * k) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }
  x.fillStyle = '#1d4fc4'; x.fillRect(0, 0, W, 120 * k); logo(x, 80 * k, 60 * k, 40 * k); ctext(x, 'OFFICIAL JACKPOT CHEQUE', W * 0.66, 62 * k, W * 0.55, 54 * k, '#ffd23a');
  x.fillStyle = '#14205a'; x.font = `800 ${46 * k}px Poppins`; x.fillText('PAY TO THE', 60 * k, 230 * k); x.fillText('ORDER OF', 60 * k, 284 * k);
  x.fillStyle = '#14205a'; x.fillRect(330 * k, 286 * k, 700 * k, 6 * k); if (payee) ctext(x, payee, 680 * k, 250 * k, 660 * k, 60 * k, '#c8262a');
  x.fillStyle = '#ffffff'; rr(x, 1080 * k, 190 * k, 370 * k, 120 * k, 14 * k); x.fill(); x.strokeStyle = '#14205a'; x.lineWidth = 7 * k; x.stroke(); ctext(x, amount, 1265 * k, 252 * k, 340 * k, 60 * k, '#14205a');
  x.fillStyle = '#14205a'; x.font = `700 ${40 * k}px Poppins`; x.fillText('Sixteen million five hundred thousand dollars', 60 * k, 400 * k); x.fillRect(60 * k, 418 * k, 1100 * k, 4 * k);
  for (let i = 0; i < 6; i++) ball(x, (110 + i * 120) * k, 560 * k, 50 * k, [4, 15, 23, 31, 38, 9][i], i === 5);
  x.fillStyle = '#14205a'; x.fillRect(900 * k, 600 * k, 520 * k, 5 * k); x.font = `700 ${28 * k}px Poppins`; x.fillText('AUTHORISED SIGNATURE', 980 * k, 650 * k);
  x.strokeStyle = '#1d4fc4'; x.lineWidth = 6 * k; x.beginPath(); x.moveTo(930 * k, 590 * k); x.bezierCurveTo(1000 * k, 520 * k, 1040 * k, 620 * k, 1100 * k, 560 * k); x.bezierCurveTo(1150 * k, 510 * k, 1200 * k, 600 * k, 1300 * k, 560 * k); x.stroke(); }
// colourful lottery posters for the poster wall
function drawPoster(x, W, H, i) { const P = [
    ['#e8262a', '#ffd23a', 'HOT LOTTO', 'JACKPOT', '$16.5 MILLION'], ['#1d4fc4', '#ffffff', 'PLAY', 'TODAY!', 'DRAWS WED & SAT'], ['#2aa86a', '#ffe85a', 'SCRATCH', '& WIN', 'INSTANT PRIZES'],
    ['#7a3ad8', '#ffd23a', 'MEGA', 'STARS', '5 + 1 BALLS'], ['#ff8a1a', '#ffffff', 'DRAW', 'TONIGHT', '9:00 PM']][i % 5];
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[0]); g.addColorStop(1, shade(P[0], 0.7)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W / 2, H * 0.42); for (let q = 0; q < 16; q++) { x.rotate(Math.PI / 8); x.fillStyle = q % 2 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,0)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-W * 0.2, -H); x.lineTo(W * 0.2, -H); x.fill(); } x.restore();
  logo(x, W * 0.18, H * 0.08, W * 0.07); ctext(x, P[2], W / 2, H * 0.24, W * 0.86, W * 0.24, P[1]); ctext(x, P[3], W / 2, H * 0.42, W * 0.86, W * 0.2, '#ffffff');
  for (let b = 0; b < 3; b++) ball(x, W * (0.27 + b * 0.23), H * 0.62, W * 0.1, [7, 21, 9][b], b === 2);
  x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, H * 0.8, W, H * 0.13); ctext(x, P[4], W / 2, H * 0.865, W * 0.86, W * 0.1, P[1]); }
// window view: an Iowa office park on a bright day (lawns, trees, parking, a far small downtown skyline)
function drawView(x, W, H, seed = 5) { const r = rng(seed), hz = H * 0.56;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#3f86e0'); g.addColorStop(0.6, '#8cc6f4'); g.addColorStop(1, '#e4f2fa'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.32), s = 40 + r() * 60; x.fillStyle = 'rgba(255,255,255,.95)'; for (let q = 0; q < 6; q++) { x.beginPath(); x.ellipse(cx + (q - 2.5) * s * 0.55, cy - (q % 2) * s * 0.3, s * 0.68, s * 0.38, 0, 0, 7); x.fill(); } x.fillStyle = 'rgba(150,180,230,.35)'; x.fillRect(cx - s * 1.9, cy + s * 0.14, s * 3.8, s * 0.18); }
  // a small far skyline (generic towers, a gold dome) in haze
  { const b = hz + 8; const T = [[0.3, 40, 120, '#b8cce4'], [0.33, 34, 190, '#a8c0dc'], [0.36, 50, 150, '#c4d4e8'], [0.4, 30, 230, '#9cb4d4'], [0.43, 44, 170, '#b4c8e0'], [0.47, 36, 130, '#c8d8ea'], [0.5, 28, 100, '#b8cce4']];
    for (const [u, w, h, c] of T) { x.fillStyle = c; x.fillRect(W * u, b - h, w, h); x.fillStyle = 'rgba(255,255,255,.35)'; for (let j = 0; j < h / 14; j++) x.fillRect(W * u + 4, b - h + 6 + j * 14, w - 8, 4); }
    x.fillStyle = '#e8c860'; x.beginPath(); x.ellipse(W * 0.565, b - 70, 34, 40, 0, Math.PI, 0); x.fill(); x.fillStyle = '#d8e2ee'; x.fillRect(W * 0.565 - 46, b - 70, 92, 70); }
  const ridge = (y0, amp, f, ph) => (u) => y0 - amp * (0.55 + 0.45 * Math.sin(u * f + ph));
  const layer = (fn, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 90; i++) x.lineTo(i * W / 90, fn(i / 90)); x.lineTo(W, H); x.fill(); };
  layer(ridge(hz + 14, 18, 7, 1), '#8cc87a'); for (let i = 0; i < 140; i++) { const u = r(), yy = hz + 6 + r() * 30; x.fillStyle = ['#3a8a4a', '#2e7a42', '#4a9a52'][i % 3]; x.beginPath(); x.ellipse(u * W, yy, 18 + r() * 16, 14 + r() * 8, 0, 0, 7); x.fill(); }
  layer(ridge(hz + 52, 10, 5, 3), '#7cc25a'); x.fillStyle = '#6ab84a'; x.fillRect(0, hz + 90, W, H);
  // parking lot strip with painted cars
  x.fillStyle = '#9aa2ae'; x.fillRect(0, hz + 110, W, 70); x.fillStyle = '#ffffff'; for (let i = 0; i < W; i += 60) x.fillRect(i, hz + 112, 4, 30);
  for (let i = 0; i < 40; i++) { const u = r() * W; x.fillStyle = ['#e8262a', '#ffffff', '#1d4fc4', '#ffd23a', '#3a3a44', '#2aa86a'][i % 6]; rr(x, u, hz + 124, 46, 22, 8); x.fill(); x.fillStyle = '#8ac8f0'; x.fillRect(u + 10, hz + 127, 22, 8); }
  for (let i = 0; i < 30; i++) { const u = r() * W, s = 0.8 + r() * 0.8; x.fillStyle = '#6a4a2a'; x.fillRect(u - 4, hz + 150 - 40 * s, 8, 40 * s); x.fillStyle = ['#3a9a4a', '#2e8a40', '#5aae52'][i % 3]; x.beginPath(); x.moveTo(u, hz + 150 - 120 * s); x.lineTo(u + 36 * s, hz + 150 - 30 * s); x.lineTo(u - 36 * s, hz + 150 - 30 * s); x.fill(); } }

// ---------------- reusable props ----------------
// low-backed task chair (faces +z at ry 0; seat top 0.48; back top 0.86)
function lowChair(p, x, z, ry, col = '#e8453a') { const g = grp(p, x, 0, z, ry), m = std(col, { roughness: 0.6 }), blk = std('#22242c', { roughness: 0.4, metalness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, leg = box(0.3, 0.04, 0.05, blk, Math.cos(a) * 0.15, 0.09, Math.sin(a) * 0.15, g, 0.012); leg.rotation.y = -a; sph(0.03, blk, Math.cos(a) * 0.29, 0.035, Math.sin(a) * 0.29, g, 10, 8); }
  cyl(0.035, 0.035, 0.12, blk, 0, 0.14, 0, g, 12); cyl(0.025, 0.025, 0.22, chrome, 0, 0.3, 0, g, 12); box(0.24, 0.04, 0.24, blk, 0, 0.405, 0, g, 0.01);
  box(0.5, 0.075, 0.48, m, 0, 0.443, 0.02, g, 0.035); box(0.05, 0.2, 0.035, blk, 0, 0.56, -0.24, g, 0.01);
  const bk = box(0.46, 0.24, 0.07, m, 0, 0.74, -0.27, g, 0.04); bk.rotation.x = -0.12; box(0.36, 0.06, 0.02, std(shade(col, 0.78), { roughness: 0.7 }), 0, 0.7, -0.23, g, 0.008);
  for (const s of [-1, 1]) { box(0.04, 0.16, 0.04, blk, s * 0.24, 0.55, 0.02, g, 0.01); box(0.06, 0.03, 0.26, blk, s * 0.24, 0.64, 0.04, g, 0.012); }
  return g; }
function mug(p, x, y, z, col = '#ffffff', ry = 0) { const g = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3 }); cyl(0.042, 0.038, 0.1, m, 0, 0.05, 0, g, 18); cyl(0.036, 0.036, 0.005, std('#4a2a14', { roughness: 0.2 }), 0, 0.092, 0, g, 16).userData.noInk = true;
  add(new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 14), m), 0.045, 0.05, 0, g); return g; }
function papers(p, x, y, z, ry, n = 4, seed = 1, draw = null) { const g = grp(p, x, y, z, ry), r = rng(seed), pm = std('#fbfbf6', { roughness: 0.85 });
  for (let i = 0; i < n; i++) { const s = box(0.21, 0.003, 0.297, pm, (r() - 0.5) * 0.03, 0.002 + i * 0.004, (r() - 0.5) * 0.03, g, 0); s.rotation.y = (r() - 0.5) * 0.25; s.userData.noInk = true; }
  const top = plane(0.2, 0.28, std('#ffffff', { map: canvasTex(210, 297, draw || ((c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d4fc4'; c.fillRect(0, 0, W, 26); for (let i = 0; i < 12; i++) { c.fillStyle = i % 4 === 0 ? '#1a1a28' : '#9aa0b0'; c.fillRect(16, 46 + i * 19, 120 + ((i * 37 + seed * 11) % 60), 7); } })), roughness: 0.85 }), 0, 0.004 + n * 0.004, 0, g); top.rotation.x = -Math.PI / 2; top.userData.noInk = true; return g; }
function keyboard(p, x, y, z, ry = 0, beige = false) { const g = grp(p, x, y, z, ry), bc = beige ? '#e6dcc4' : '#2a2c34'; box(0.44, 0.02, 0.14, std(bc, { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
  const t = canvasTex(440, 140, (c, W, H) => { c.fillStyle = bc; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { c.fillStyle = beige ? ((j === 4 && i > 4 && i < 10) ? '#f6f0e0' : '#f2ead6') : ((j === 4 && i > 4 && i < 10) ? '#e8eaee' : '#d8dce4'); rr(c, 8 + i * 28.5, 10 + j * 25, 24, 21, 4); c.fill(); if (beige) { c.strokeStyle = '#b8ac90'; c.lineWidth = 1.5; c.stroke(); } } });
  const k = plane(0.42, 0.13, std('#ffffff', { map: t, roughness: 0.5 }), 0, 0.0205, 0, g); k.rotation.x = -Math.PI / 2; k.userData.noInk = true; return g; }
function mouse(p, x, y, z, col = '#2a2c34', pad = '#1d4fc4') { const MS = grp(p, x, y, z); sph(0.032, std(col, { roughness: 0.4 }), 0, 0.012, 0, MS, 14, 10).scale.set(0.9, 0.5, 1.4); box(0.2, 0.004, 0.17, std(pad, { roughness: 0.8 }), 0, 0.002, 0, MS, 0.004).userData.noInk = true; return MS; }
function binders(p, x, y, z, ry, n = 5, seed = 2, h = 0.3) { const g = grp(p, x, y, z, ry), r = rng(seed); let u = 0; for (let i = 0; i < n; i++) { const w = 0.05 + r() * 0.03, c = ['#1d4fc4', '#e8453a', '#2ab0e0', '#ffd23a', '#3cb84a', '#ffffff', '#ff8a2a'][Math.floor(r() * 7)];
  box(w, h, 0.26, std(c, { roughness: 0.45 }), u + w / 2, h / 2, 0, g, 0.006); noInk(box(w * 0.7, 0.08, 0.005, std('#ffffff'), u + w / 2, h * 0.66, 0.131, g, 0)); noInk(cyl(0.012, 0.012, 0.006, std('#2a2a30'), u + w / 2, h * 0.25, 0.131, g, 10)).rotation.x = Math.PI / 2; u += w + 0.004; } return g; }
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
function framed(p, x, y, z, ry, w, h, draw, frame = '#e0b04a', cw = 512) { const g = grp(p, x, y, z, ry); box(w + 0.08, h + 0.08, 0.04, std(frame, { roughness: 0.35, metalness: frame === '#e0b04a' ? 0.5 : 0 }), 0, 0, 0.02, g, 0.008);
  noInk(plane(w, h, std('#ffffff', { map: canvasTex(cw, Math.round(cw * h / w), draw), roughness: 0.6 }), 0, 0, 0.041, g)); return g; }
// a monitor on a stand (screen faces +z at ry 0), screen centre at y0 + sy
function monitor(p, x, y, z, ry, SW, SH, cw, ch, draw, o = {}) { const M = grp(p, x, y, z, ry), dgr = std(o.col || '#2a2e38', { roughness: 0.4, metalness: 0.3 }), blk = std('#16181e', { roughness: 0.4 });
  const sy = (o.lift ?? 0.17) + SH / 2; box(0.26, 0.015, 0.19, dgr, 0, 0.0075, 0, M, 0.006); box(0.055, sy - 0.02, 0.03, dgr, 0, (sy - 0.02) / 2, -0.05, M, 0.01);
  box(SW + 0.04, SH + 0.045, 0.035, blk, 0, sy, -0.02, M, 0.012); box(SW * 0.5, SH * 0.5, 0.04, blk, 0, sy, -0.05, M, 0.012);
  const s = liveScreen(SW, SH, cw, ch, draw); s.mesh.position.set(0, sy + 0.005, -0.0015); M.add(s.mesh); noInk(box(0.012, 0.006, 0.004, glowMat('#3aff8a', 1.6), SW / 2 - 0.02, sy - SH / 2 - 0.012, 0.0, M, 0)).castShadow = false; s.group = M; return s; }
// a simple office desk (top y 0.74), w x d, with panel legs and a modesty panel at -z; ry turns it
function desk(p, x, z, ry, w = 1.4, d = 0.72, top = '#f4efe4', leg = '#c8ccd6', ped = null) { const D = grp(p, x, 0, z, ry), tm = std(top, { roughness: 0.42 }), lm = std(leg, { roughness: 0.35, metalness: 0.4 });
  box(w, 0.035, d, tm, 0, 0.7225, 0, D, 0.01); box(w - 0.02, 0.012, d - 0.02, std(shade(top, 0.8)), 0, 0.7, 0, D, 0.004);
  for (const s of [-1, 1]) { box(0.05, 0.7, d - 0.08, lm, s * (w / 2 - 0.06), 0.35, 0, D, 0.01); box(0.08, 0.03, d - 0.02, lm, s * (w / 2 - 0.06), 0.015, 0, D, 0.008); }
  box(w - 0.2, 0.32, 0.02, lm, 0, 0.5, -d / 2 + 0.06, D, 0.006);
  if (ped) { box(0.4, 0.6, d - 0.1, std(ped, { roughness: 0.4 }), w / 2 - 0.32, 0.32, 0.02, D, 0.012); for (let i = 0; i < 3; i++) { box(0.36, 0.17, 0.012, std(shade(ped, 1.1), { roughness: 0.35 }), w / 2 - 0.32, 0.51 - i * 0.19, d / 2 - 0.03, D, 0.005); box(0.12, 0.016, 0.022, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), w / 2 - 0.32, 0.55 - i * 0.19, d / 2 - 0.02, D, 0.005); } }
  return D; }
function deskPhone(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#2a2c34', { roughness: 0.4 }); const b = box(0.2, 0.05, 0.18, m, 0, 0.025, 0, g, 0.015); b.rotation.x = -0.15;
  box(0.06, 0.04, 0.2, m, -0.06, 0.07, 0, g, 0.018); noInk(box(0.08, 0.004, 0.05, glowMat('#9ad8ff', 1.0), 0.04, 0.062, -0.03, g, 0)).rotation.x = -0.15; for (let i = 0; i < 9; i++) noInk(box(0.016, 0.006, 0.014, std('#d8dce4'), 0.02 + (i % 3) * 0.024, 0.058, 0.02 + Math.floor(i / 3) * 0.022, g, 0)); return g; }
// faceted (low-poly) tree for the lawn outside
function facetTree(p, x, z, s = 1, seed = 1) { const g = grp(p, x, 0, z); g.scale.setScalar(s); const r = rng(seed); cyl(0.12, 0.18, 1.6, std('#7a5232', { roughness: 0.9, flatShading: true }), 0, 0.8, 0, g, 6);
  const C = ['#3aa04a', '#2e8a40', '#55b44e']; for (let i = 0; i < 3; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 - i * 0.2, 0), std(C[i], { roughness: 0.8, flatShading: true })), (r() - 0.5) * 0.5, 1.9 + i * 0.6, (r() - 0.5) * 0.5, g); m.rotation.set(r() * 3, r() * 3, 0); } return g; }

// ===================================================================================================================
// LOTTERY HQ. x -6..6, z -4.5..4.5, ceiling 3.0. Draw room x -6..-2.8, z -4.5..-1.5 (glass on z = -1.5 and x = -2.8).
// ===================================================================================================================
export function buildHQ(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'hq'; const U = g.userData, Ht = 3.0, P = Math.PI;
  const T = { wall: plasterTex({ base: '#f8f3ea', seed: 801 }), mint: plasterTex({ base: '#d4eee4', seed: 802 }), teal: plasterTex({ base: '#1fa39c', seed: 803 }), yell: plasterTex({ base: '#ffd45a', seed: 804 }),
    brand: brandWallTex(), carpet: carpetTex(), raised: raisedTex(), ceil: ceilTex(), wood: K.planks(THREE, { base: '#dcaa6c', n: 6, seed: 811, nails: false, butt: false }) };
  const oak = texM(K.planks(THREE, { base: '#d89a5a', n: 6, seed: 812, nails: false, butt: false }), { roughness: 0.45 });
  const white = std('#fbf8f2', { roughness: 0.45 }), blk = std('#1e2028', { roughness: 0.4 }), alu = std('#2e3644', { roughness: 0.35, metalness: 0.5 }), brass = std('#e0b04a', { metalness: 0.75, roughness: 0.3 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  const gold = std('#ffc81e', { metalness: 0.55, roughness: 0.3 }), red = std('#e8262a', { roughness: 0.45 }), blue = std('#1d4fc4', { roughness: 0.45 });

  // ---- shell: floors (wood everywhere, carpet in the office, raised tiles in the draw room), walls, ceiling
  tbox(12.4, 0.2, 9.4, T.wood, 1.6, 0, -0.1, 0, g, { roughness: 0.5 });
  tbox(8.6, 0.01, 5.4, T.carpet, 2.4, 1.6, 0.005, -1.7, g, { roughness: 0.95 });
  tbox(3.2, 0.012, 3.0, T.raised, 2.4, -4.4, 0.006, -3.0, g, { roughness: 0.55 });
  // back wall z = -4.5: solid behind the draw room (mint inside), window band x -2.5..5.7, y 0.8..2.6 for the office
  const BZ = -4.6, WX0 = -2.5, WX1 = 5.7, WY0 = 0.8, WY1 = 2.6;
  tbox(3.4, Ht + 0.2, 0.2, T.mint, 2.4, -4.5, Ht / 2, BZ, g); tbox(0.3, Ht + 0.2, 0.2, T.wall, 2.4, -2.65, Ht / 2, BZ, g);
  for (const [x0, x1, y0, y1] of [[-2.5, 6.2, -0.1, WY0], [-2.5, 6.2, WY1, Ht + 0.1], [WX1, 6.2, WY0, WY1]]) tbox(x1 - x0, y1 - y0, 0.2, T.wall, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, BZ, g);
  tbox(0.2, Ht + 0.2, 3.2, T.mint, 2.4, -6.1, Ht / 2, -3.0, g); tbox(0.2, Ht + 0.2, 6.2, T.yell, 2.4, -6.1, Ht / 2, 1.5, g);   // x = -6: mint (draw room) / yellow poster wall
  // x = +6: teal TV wall with the entrance doors (z 2.2..3.6, y 0..2.3)
  for (const [z0, z1, y0, y1] of [[-4.7, 2.2, -0.1, Ht + 0.1], [3.6, 4.7, -0.1, Ht + 0.1], [2.2, 3.6, 2.3, Ht + 0.1]]) tbox(0.2, y1 - y0, z1 - z0, T.teal, 2.4, 6.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(6.0, Ht + 0.2, 0.2, T.wall, 2.4, -3.1, Ht / 2, 4.6, g); tbox(6.2, Ht + 0.2, 0.2, T.brand, 1.6, 3.0, Ht / 2, 4.6, g);   // z = +4.5: white (left) / royal-blue brand wall (right)
  tbox(12.4, 0.2, 9.4, T.ceil, 2.4, 0, Ht + 0.1, 0, g, { roughness: 1, emissive: '#fbf6ec', emissiveIntensity: 0.3 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting on the walls
  for (const [w, d, x, z] of [[3.2, 0.03, -4.4, -4.49], [8.7, 0.03, 1.6, -4.49], [0.03, 9, -5.99, 0], [0.03, 6.6, 5.99, -1.2], [0.03, 0.9, 5.99, 4.05], [12, 0.03, 0, 4.49]]) box(w, 0.1, d, white, x, 0.05, z, g, 0.006);
  // ceiling light panels (glowing) on the 0.6 m grid
  { const lp = glowMat('#fffaf0', 1.25), fr = std('#e8eaee', { roughness: 0.4 });
    for (const [x, z] of [[-4.4, -3.0], [-1.0, -3.0], [2.0, -3.0], [5.0, -3.0], [-1.0, 0.0], [2.0, 0.0], [5.0, 0.0], [-4.4, 0.6], [-4.0, 3.0], [-1.0, 3.0], [2.0, 3.0], [5.0, 3.0]]) { box(0.66, 0.03, 1.26, fr, x, Ht - 0.01, z, g, 0.004).castShadow = false; noInk(box(0.6, 0.012, 1.2, lp, x, Ht - 0.03, z, g, 0)).castShadow = false; } }

  // ---- BACK WINDOWS (office): mullions, sill, glass, blinds pulled up; lawn, trees and painted view outside
  { const WG = grp(g, 0, 0, 0), fm = std('#e8ecf2', { roughness: 0.35, metalness: 0.2 });
    box(WX1 - WX0, 0.06, 0.24, fm, (WX0 + WX1) / 2, WY0 + 0.03, BZ, WG, 0.006); box(WX1 - WX0, 0.06, 0.24, fm, (WX0 + WX1) / 2, WY1 - 0.03, BZ, WG, 0.006);
    for (let x = WX0; x <= WX1 + 0.01; x += (WX1 - WX0) / 6) box(0.07, WY1 - WY0, 0.12, fm, x, (WY0 + WY1) / 2, BZ, WG, 0.008);
    box(WX1 - WX0 + 0.1, 0.04, 0.3, white, (WX0 + WX1) / 2, WY0, -4.42, WG, 0.01);
    for (let i = 0; i < 6; i++) { const cx = WX0 + (i + 0.5) * (WX1 - WX0) / 6; box((WX1 - WX0) / 6 - 0.1, 0.16, 0.05, std('#f4f4f0', { roughness: 0.6 }), cx, WY1 - 0.12, -4.45, WG, 0.01); cyl(0.004, 0.004, 0.5, std('#e8e8e8'), cx + 0.4, WY1 - 0.45, -4.43, WG, 4); }
    const gl = new THREE.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false }); plane(WX1 - WX0, WY1 - WY0, gl, (WX0 + WX1) / 2, (WY0 + WY1) / 2, BZ - 0.02, WG).castShadow = false;
    snakePlant(WG, 4.9, -4.35, 0.55, '#ffd23a', 821, WY0 + 0.02); snakePlant(WG, -1.9, -4.35, 0.5, '#e8262a', 822, WY0 + 0.02); }
  const OUT = grp(g); { const lawn = plane(60, 30, std('#6ab84a', { roughness: 0.95 }), 0, -0.6, -20, OUT); lawn.rotation.x = -P / 2; lawn.userData.noInk = true;
    const walk = plane(60, 1.6, std('#d8d0c0', { roughness: 0.9 }), 0, -0.59, -5.8, OUT); walk.rotation.x = -P / 2; walk.userData.noInk = true;
    for (let i = 0; i < 18; i++) { const hb = box(0.7, 0.55, 0.7, std(i % 2 ? '#3a9a48' : '#2e8a40', { roughness: 0.85, flatShading: true }), -8 + i * 0.9, -0.35, -6.9, OUT, 0.15); }
    for (const [x, z, s, sd] of [[-1.5, -11, 1.4, 1], [2.2, -13, 1.7, 2], [5.6, -10.5, 1.3, 3], [8.5, -15, 1.8, 4], [-5, -15, 1.6, 5], [0.4, -19, 2.0, 6], [3.8, -21, 2.0, 7]]) facetTree(OUT, x, z, s, sd).position.y = -0.6;
    for (const x of [-3, 4]) { cyl(0.05, 0.06, 4.5, std('#5a6272', { metalness: 0.5, roughness: 0.4 }), x, 1.6, -9, OUT, 8); box(0.6, 0.1, 0.25, std('#5a6272', { metalness: 0.5, roughness: 0.4 }), x + 0.25, 3.85, -9, OUT, 0.02); } }
  const ARC = 2.4, view = liveScreen(1, 1, 4096, 1565, (x, W, H) => drawView(x, W, H, 5)); view.mesh.material.toneMapped = true; view.mesh.material.side = THREE.BackSide;
  view.mesh.geometry.dispose(); view.mesh.geometry = new THREE.CylinderGeometry(32, 32, 34, 72, 1, true, Math.PI - ARC / 2, ARC);
  view.tex.wrapS = THREE.RepeatWrapping; view.tex.repeat.x = -1; view.tex.offset.x = 1; view.mesh.position.set(1.6, 3, 0); g.add(view.mesh); U.windowBg = view;

  // =============================== 1. THE GLASS DRAW ROOM ===============================
  const DX0 = -6, DX1 = -2.8, DZ0 = -4.5, DZ1 = -1.5;
  // glass texture: light-blue tint, two diagonal highlight streaks, darker edges and a frosted dotted band at 1.0..1.2 m
  const glassT = canvasTex(256, 768, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(190,228,255,.2)'; c.fillRect(0, 0, W, H);
    const eg = c.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, 'rgba(90,170,220,.35)'); eg.addColorStop(0.06, 'rgba(90,170,220,0)'); eg.addColorStop(0.94, 'rgba(90,170,220,0)'); eg.addColorStop(1, 'rgba(90,170,220,.35)'); c.fillStyle = eg; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * 0.3, H * 0.3); c.rotate(-0.5); c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(-12, -500, 26, 1000); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(30, -500, 9, 1000); c.restore();
    c.save(); c.translate(W * 0.78, H * 0.72); c.rotate(-0.5); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-8, -300, 16, 600); c.restore();
    const y0 = H * (1 - 1.22 / 3), y1 = H * (1 - 1.02 / 3); c.fillStyle = 'rgba(240,248,255,.55)'; c.fillRect(0, y0, W, y1 - y0); c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(8 + i * 16 + (j % 2) * 8, y0 + 8 + j * 15, 4, 0, 7); c.fill(); } });
  const glassM = new THREE.MeshStandardMaterial({ map: glassT, color: '#ffffff', roughness: 0.05, metalness: 0.15, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.6 });
  const pane = (p, x0, x1, y0, y1) => { const m = plane(x1 - x0, y1 - y0, glassM, (x0 + x1) / 2, (y0 + y1) / 2, 0, p); m.castShadow = false; m.receiveShadow = false; m.userData.noInk = true; m.renderOrder = 2;
    const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * (y1 - y0) + y0) / 3); return m; };
  // a glass wall in a local frame: x along the wall, facing +z; posts at the given x list; door gap (x0, x1) optional
  const glassWall = (p, xs, door) => { const W0 = xs[0], W1 = xs[xs.length - 1];
    box(W1 - W0 + 0.06, 0.08, 0.1, alu, (W0 + W1) / 2, 0.04, 0, p, 0.006); box(W1 - W0 + 0.06, 0.08, 0.1, alu, (W0 + W1) / 2, Ht - 0.04, 0, p, 0.006); box(W1 - W0 + 0.06, 0.05, 0.08, alu, (W0 + W1) / 2, 2.2, 0, p, 0.006);
    for (const x of xs) box(0.07, Ht, 0.1, alu, x, Ht / 2, 0, p, 0.008);
    for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 0.035, b = xs[i + 1] - 0.035; if (door && a >= door[0] - 0.05 && b <= door[1] + 0.05) { pane(p, a, b, 2.225, Ht - 0.08); continue; } pane(p, a, b, 0.08, 2.175); pane(p, a, b, 2.225, Ht - 0.08); } };
  // front glass z = -1.5 (posts at x -6 .. -2.8, door between -3.85 and -2.95)
  { const FG = grp(g, 0, 0, DZ1); glassWall(FG, [-6, -5.0, -3.92, -2.88], [-3.92, -2.88]);
    // the glass door: aluminium frame with a tall glass leaf, a push bar and the sign plate; hinged at x -2.95
    const DR = grp(g, -2.95, 0, DZ1); U.door = DR; const dw = 0.94;
    box(0.05, 2.12, 0.05, alu, -0.03, 1.08, 0, DR, 0.006); box(0.05, 2.12, 0.05, alu, -dw + 0.03, 1.08, 0, DR, 0.006); box(dw, 0.06, 0.05, alu, -dw / 2, 2.13, 0, DR, 0.006); box(dw, 0.12, 0.05, alu, -dw / 2, 0.08, 0, DR, 0.006);
    pane(DR, -dw + 0.05, -0.05, 0.14, 2.1).position.z = 0;
    for (const s of [-1, 1]) { box(0.03, 0.5, 0.03, chrome, -dw + 0.14, 1.05, s * 0.06, DR, 0.006); for (const y of [0.82, 1.28]) box(0.03, 0.03, 0.07, chrome, -dw + 0.14, y, s * 0.035, DR, 0.004); }
    const sign = canvasTex(600, 380, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8262a'; x.fillRect(0, 0, W, 120); ctext(x, 'DRAW ROOM', W / 2, 64, W * 0.86, 84, '#ffffff');
      ctext(x, 'TWO-PERSON RULE', W / 2, 172, W * 0.86, 56, '#14205a'); ctext(x, 'AUTHORISED STAFF ONLY', W / 2, 236, W * 0.8, 34, '#3a3e4a', 700); x.fillStyle = '#ffc81e'; x.fillRect(0, H - 90, W, 90); logo(x, 170, H - 45, 30, false); x.strokeStyle = '#14205a'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, H - 10); });
    for (const s of [-1, 1]) { const sp = plane(0.42, 0.266, std('#ffffff', { map: sign, roughness: 0.5 }), -dw / 2, 1.5, s * 0.03, DR); sp.rotation.y = s > 0 ? 0 : P; sp.userData.noInk = true; }
    U.doorOpen = (k) => { DR.rotation.y = Math.max(0, Math.min(1, k)) * 1.66; };
    // badge reader beside the door (office side) and a red "DRAW IN PROGRESS" light above the door
    { const BR = grp(g, -2.72, 1.25, DZ1 + 0.07); box(0.09, 0.14, 0.03, blk, 0, 0, 0, BR, 0.01); noInk(box(0.05, 0.05, 0.005, std('#3a3e4a'), 0, 0.02, 0.016, BR, 0)); noInk(box(0.02, 0.012, 0.006, glowMat('#3aff6a', 2.2), -0.02, -0.045, 0.016, BR, 0)); noInk(box(0.02, 0.012, 0.006, glowMat('#ff2a2a', 1.2), 0.02, -0.045, 0.016, BR, 0)); }
    { const LT = grp(g, -3.42, 2.48, DZ1 + 0.08); box(0.6, 0.18, 0.06, blk, 0, 0, 0, LT, 0.02); noInk(plane(0.54, 0.13, new THREE.MeshBasicMaterial({ map: canvasTex(540, 130, (x, W, H) => { x.fillStyle = '#c8141c'; x.fillRect(0, 0, W, H); x.shadowColor = '#ffd0c0'; x.shadowBlur = 12; ctext(x, 'DRAW IN PROGRESS', W / 2, H / 2 + 3, W * 0.9, 62, '#fff4ec'); }), toneMapped: false }), 0, 0, 0.031, LT)); } }
  // side glass x = -2.8: local x runs along world -z (local x = -z), local +z faces +x (the office)
  { const SG = grp(g, DX1, 0, 0, P / 2); glassWall(SG, [1.5, 2.5, 3.5, 4.5]); }
  // inner corner of the glass L: a slightly thicker post
  box(0.1, Ht, 0.1, alu, DX1, Ht / 2, DZ1, g, 0.01);

  // ---- draw room furniture: desk with the draw computer and the hero monitor
  const DKX = -4.4, DKZ = -3.95, D = grp(g, DKX, 0, DKZ);
  { const tm = std('#eef0f4', { roughness: 0.4 }), lm = std('#5a6272', { roughness: 0.35, metalness: 0.5 });
    box(1.7, 0.04, 0.8, tm, 0, 0.73, 0, D, 0.012); box(1.66, 0.012, 0.76, std('#1d4fc4'), 0, 0.705, 0, D, 0.004);
    for (const s of [-1, 1]) { box(0.06, 0.7, 0.7, lm, s * 0.8, 0.35, 0, D, 0.01); box(0.1, 0.03, 0.78, lm, s * 0.8, 0.015, 0, D, 0.008); } box(1.5, 0.36, 0.02, lm, 0, 0.5, -0.33, D, 0.006);
    // locked drawer pedestal (left) with a key lock
    box(0.42, 0.62, 0.66, std('#c8ccd6', { roughness: 0.35, metalness: 0.3 }), -0.5, 0.32, 0.02, D, 0.012); for (let i = 0; i < 3; i++) { box(0.38, 0.18, 0.012, std('#dfe2ea', { roughness: 0.35 }), -0.5, 0.52 - i * 0.2, 0.355, D, 0.005); box(0.12, 0.016, 0.022, chrome, -0.5, 0.56 - i * 0.2, 0.365, D, 0.005); } cyl(0.015, 0.015, 0.01, brass, -0.38, 0.6, 0.364, D, 10).rotation.x = P / 2; }
  const SW = 0.72, SH = 0.44; const scr = monitor(D, -0.1, 0.75, -0.18, 0, SW, SH, 1280, 784, drawRNG, { lift: 0.2, col: '#c8c4b8' }); U.screen = scr;
  keyboard(D, -0.1, 0.75, 0.2, 0, true); mouse(D, 0.26, 0.75, 0.2, '#e6dcc4', '#e8262a');
  // the DRAW COMPUTER: a beige tower on the desk (right), front bays, power LED, vents and red-white tamper tape
  { const TW = grp(D, 0.56, 0.75, -0.08, -0.12), bg = std('#e6dcc4', { roughness: 0.5 }), bg2 = std('#d4c8ac', { roughness: 0.5 });
    box(0.22, 0.46, 0.46, bg, 0, 0.23, 0, TW, 0.012); box(0.205, 0.44, 0.02, bg2, 0, 0.23, 0.232, TW, 0.008);
    for (let i = 0; i < 3; i++) { box(0.17, 0.045, 0.012, std(i === 0 ? '#c4b898' : '#ece4d0', { roughness: 0.45 }), 0, 0.4 - i * 0.055, 0.243, TW, 0.004); } noInk(box(0.1, 0.008, 0.004, blk, 0, 0.4, 0.25, TW, 0));
    cyl(0.018, 0.018, 0.012, bg2, 0, 0.18, 0.244, TW, 16).rotation.x = P / 2; noInk(cyl(0.008, 0.008, 0.006, glowMat('#3aff6a', 2.4), 0, 0.18, 0.251, TW, 10)).rotation.x = P / 2; noInk(box(0.014, 0.006, 0.004, glowMat('#ffb21a', 2.0), 0.05, 0.13, 0.244, TW, 0));
    for (let i = 0; i < 6; i++) noInk(box(0.14, 0.006, 0.004, std('#a89c80'), 0, 0.06 + i * 0.014, 0.244, TW, 0));
    const tape = canvasTex(256, 48, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e8262a'; c.beginPath(); c.moveTo(i * 20, 0); c.lineTo(i * 20 + 20, 0); c.lineTo(i * 20 + 8, H); c.lineTo(i * 20 - 12, H); c.fill(); } c.fillStyle = '#ffffff'; c.fillRect(70, 10, 116, 28); ctext(c, 'SEALED', 128, 25, 108, 24, '#e8262a'); });
    for (const s of [-1, 1]) { const tp = plane(0.36, 0.06, std('#ffffff', { map: tape, roughness: 0.5 }), s * 0.1115, 0.27, 0.0, TW); tp.rotation.set(0, s * P / 2, 0); tp.userData.noInk = true; }
    noInk(plane(0.08, 0.05, std('#ffffff', { map: canvasTex(160, 100, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'RNG-1', W / 2, 36, W * 0.8, 34, '#14205a'); ctext(c, 'DRAW PC', W / 2, 74, W * 0.8, 22, '#e8262a', 700); }) }), 0.055, 0.3, 0.2436, TW));
    // cables down the back
    for (const [x, c] of [[-0.05, '#1e2028'], [0.03, '#3a3e4a']]) { const cb = cyl(0.008, 0.008, 0.8, std(c), x, -0.3, -0.25, TW, 6); cb.rotation.x = 0.15; } }
  // desk bits: the draw log binder, a clipboard sign-in sheet, a pen, a mug, a desk lamp
  { const BN = grp(D, -0.62, 0.75, 0.22, 0.15); box(0.3, 0.06, 0.28, red, 0, 0.03, 0, BN, 0.008); noInk(box(0.24, 0.052, 0.27, std('#fbfbf6', { roughness: 0.85 }), 0.01, 0.03, 0, BN, 0)); box(0.3, 0.008, 0.28, red, 0, 0.064, 0, BN, 0.003);
    noInk(plane(0.2, 0.08, std('#ffffff', { map: canvasTex(200, 80, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'DRAW LOG', W / 2, H / 2, W * 0.86, 30, '#e8262a'); }) }), 0, 0.069, 0.03, BN)).rotation.x = -P / 2; }
  { const CB = grp(D, 0.18, 0.75, 0.26, -0.25); box(0.23, 0.008, 0.32, std('#b8864a', { roughness: 0.5 }), 0, 0.004, 0, CB, 0.004); box(0.08, 0.02, 0.03, chrome, 0, 0.014, -0.14, CB, 0.004);
    noInk(plane(0.2, 0.26, std('#ffffff', { map: canvasTex(200, 260, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'SIGN IN', W / 2, 26, W * 0.8, 22, '#14205a'); for (let i = 0; i < 8; i++) { c.fillStyle = '#c8ccd6'; c.fillRect(12, 50 + i * 26, W - 24, 2); if (i < 3) { c.strokeStyle = '#1d4fc4'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 44 + i * 26); c.bezierCurveTo(40, 30 + i * 26, 60, 50 + i * 26, 90, 40 + i * 26); c.stroke(); } } }), roughness: 0.8 }), 0, 0.0095, 0.01, CB)).rotation.x = -P / 2; }
  mug(D, -0.36, 0.75, 0.3, '#ffd23a', 2.2);
  { const LA = grp(D, -0.72, 0.75, -0.25), lm = std('#1d4fc4', { roughness: 0.35 }); cyl(0.075, 0.085, 0.025, lm, 0, 0.0125, 0, LA, 18);
    const a1 = cyl(0.011, 0.011, 0.38, lm, 0.03, 0.2, 0.05, LA, 8); a1.rotation.set(0.25, 0, -0.18); sph(0.018, chrome, 0.065, 0.375, 0.095, LA, 10, 8);
    const a2 = cyl(0.011, 0.011, 0.3, lm, 0.15, 0.42, 0.12, LA, 8); a2.rotation.set(0.1, 0, -1.15); const hd = grp(LA, 0.28, 0.46, 0.14); hd.rotation.z = -0.5;
    cyl(0.035, 0.08, 0.12, lm, 0, -0.05, 0, hd, 18); noInk(cyl(0.074, 0.074, 0.004, glowMat('#fff0c8', 2.0), 0, -0.112, 0, hd, 16)).castShadow = false; }
  lowChair(g, -4.5, -3.15, P, '#e8262a');
  // server rack (back-left corner) with blinking unit LEDs
  { const RK = grp(g, -5.62, 0, -3.95, P / 2), rm = std('#22252e', { roughness: 0.4, metalness: 0.3 });
    box(0.62, 2.0, 0.7, rm, 0, 1.0, 0, RK, 0.015); for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.19, c = i % 3 === 1 ? '#3a3e4a' : '#2c303a'; box(0.54, 0.15, 0.02, std(c, { roughness: 0.4, metalness: 0.4 }), 0, y, 0.355, RK, 0.006);
      for (let j = 0; j < 4; j++) noInk(box(0.018, 0.012, 0.006, glowMat(['#3aff6a', '#3ab0ff', '#ffb21a', '#3aff6a'][(i + j) % 4], 2.0), -0.2 + j * 0.03, y + 0.03, 0.368, RK, 0)); for (let j = 0; j < 8; j++) noInk(box(0.025, 0.06, 0.004, std('#14161c'), 0.0 + j * 0.03, y, 0.367, RK, 0)); }
    for (const s of [-1, 1]) box(0.025, 1.9, 0.03, chrome, s * 0.29, 1.0, 0.36, RK, 0.006); }
  // a small printer cart (right of the desk, back wall)
  { const PC = grp(g, -3.25, 0, -4.15), cm = std('#c8ccd6', { roughness: 0.35, metalness: 0.4 }); box(0.5, 0.03, 0.42, cm, 0, 0.7, 0, PC, 0.006); box(0.5, 0.03, 0.42, cm, 0, 0.25, 0, PC, 0.006); for (const [x, z] of [[-0.23, -0.19], [0.23, -0.19], [-0.23, 0.19], [0.23, 0.19]]) { box(0.03, 0.7, 0.03, cm, x, 0.36, z, PC, 0.006); sph(0.025, blk, x, 0.025, z, PC, 8, 6); }
    const pr = grp(PC, 0, 0.715, 0); box(0.42, 0.2, 0.36, std('#eef0f4', { roughness: 0.4 }), 0, 0.1, 0, pr, 0.02); box(0.3, 0.012, 0.2, std('#3a3e4a'), 0, 0.206, -0.03, pr, 0.004); noInk(box(0.04, 0.004, 0.02, glowMat('#3ab0ff', 1.6), 0.15, 0.202, 0.14, pr, 0));
    const pp = box(0.21, 0.004, 0.2, std('#fbfbf6'), 0, 0.12, 0.25, pr, 0); pp.rotation.x = -0.15; pp.userData.noInk = true; for (let i = 0; i < 4; i++) box(0.24, 0.05, 0.3, std(i % 2 ? '#ffffff' : '#ffd23a', { roughness: 0.6 }), 0, 0.27 + i * 0.052, 0, PC, 0.006); }
  // back wall inside: DRAW PROCEDURE poster and a fire extinguisher; left wall: the big WALL CLOCK
  framed(g, -4.4, 1.85, -4.49, 0, 0.72, 0.52, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#1d4fc4'; x.fillRect(0, 0, W, H * 0.2); ctext(x, 'DRAW PROCEDURE', W / 2, H * 0.1, W * 0.86, H * 0.12, '#ffffff');
    const L = ['1  TWO STAFF PRESENT', '2  CAMERAS RECORDING', '3  CHECK SEALS', '4  RUN THE DRAW', '5  SIGN THE LOG']; L.forEach((t, i) => { x.fillStyle = i === 1 ? '#e8262a' : '#ffc81e'; x.beginPath(); x.arc(W * 0.1, H * (0.31 + i * 0.14), H * 0.045, 0, 7); x.fill(); x.fillStyle = '#14205a'; fitText(x, t, W * 0.75, H * 0.075); x.fillText(t, W * 0.17, H * (0.335 + i * 0.14)); }); }, '#2e3644', 720);
  { const FE = grp(g, -5.75, 0, -4.32); cyl(0.08, 0.08, 0.5, red, 0, 0.45, 0, FE, 16); sph(0.08, red, 0, 0.7, 0, FE, 16, 8).scale.y = 0.5; box(0.05, 0.08, 0.04, blk, 0, 0.78, 0, FE, 0.01); box(0.12, 0.02, 0.03, blk, 0.05, 0.82, 0, FE, 0.006); noInk(plane(0.1, 0.16, std('#ffffff'), 0, 0.45, 0.081, FE)); box(0.2, 0.06, 0.12, std('#c8ccd6', { metalness: 0.5 }), 0, 0.2, -0.06, FE, 0.01); }
  // the WALL CLOCK: big analog face on the left wall at (-5.97, 2.1, -2.7), facing +x
  { const CK = grp(g, -5.97, 2.1, -2.7, P / 2); U.clock = CK; const R = 0.32;
    cyl(R + 0.035, R + 0.035, 0.07, std('#e8262a', { roughness: 0.35 }), 0, 0, 0.035, CK, 48).rotation.x = P / 2;
    add(new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.016, 8, 48), chrome), 0, 0, 0.072, CK);
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(R, 48), std('#ffffff', { map: canvasTex(512, 512, (x, W, H) => { const c = W / 2; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L = i % 5 ? 14 : 30, w = i % 5 ? 4 : 10; x.save(); x.translate(c, c); x.rotate(a); x.fillStyle = '#14161c'; x.fillRect(-w / 2, -238, w, L); x.restore(); }
      for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ctext(x, String(i), c + Math.sin(a) * 172, c - Math.cos(a) * 172 + 4, 90, i % 3 ? 52 : 66, i % 3 ? '#14161c' : '#e8262a'); }
      logo(x, c - 62, c + 92, 18, false); ctext(x, 'QUARTZ', c, c - 92, 120, 20, '#8a8e9a', 700); }), roughness: 0.35 })), 0, 0, 0.0715, CK));
    const hand = (len, w, col, z, tail = 0.05) => { const hg = grp(CK, 0, 0, z); const geo = new THREE.BoxGeometry(w, len + tail, 0.008); geo.translate(0, (len - tail) / 2, 0); add(new THREE.Mesh(geo, std(col, { roughness: 0.4 })), 0, 0, 0, hg).castShadow = false; return hg; };
    const hH = hand(0.17, 0.032, '#14161c', 0.08), hM = hand(0.255, 0.022, '#14161c', 0.088), hS = hand(0.27, 0.008, '#e8262a', 0.096, 0.07);
    noInk(cyl(0.022, 0.022, 0.012, std('#e8262a'), 0, 0, 0.1, CK, 16)).rotation.x = P / 2;
    U.setClock = (h, m, s = 0) => { hH.rotation.z = -((h % 12) + m / 60) / 12 * P * 2; hM.rotation.z = -(m + s / 60) / 60 * P * 2; hS.rotation.z = -s / 60 * P * 2; }; U.setClock(2, 31, 7); }
  // ceiling SECURITY CAMERAS in the two front corners, aimed at the desk; red LEDs
  U.cams3d = []; { const tgt = new THREE.Vector3(DKX, 0.95, DKZ), up = new THREE.Vector3(0, 1, 0), hm = std('#f4f4f2', { roughness: 0.35 }), dm = std('#3a3e4a', { roughness: 0.4, metalness: 0.3 });
    for (const [x, z] of [[-3.05, -1.72], [-5.78, -1.72]]) { const base = grp(g, x, Ht, z); cyl(0.06, 0.06, 0.02, hm, 0, -0.01, 0, base, 16); cyl(0.014, 0.014, 0.16, dm, 0, -0.09, 0, base, 8); sph(0.026, dm, 0, -0.17, 0, base, 10, 8);
      const pos = new THREE.Vector3(x, Ht - 0.17, z), PV = grp(g, pos.x, pos.y, pos.z); PV.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(tgt, pos, up));
      box(0.1, 0.1, 0.26, hm, 0, -0.02, 0.06, PV, 0.025); box(0.13, 0.015, 0.3, hm, 0, 0.04, 0.09, PV, 0.006); box(0.1, 0.06, 0.03, dm, 0, -0.02, -0.08, PV, 0.01);
      cyl(0.038, 0.038, 0.03, dm, 0, -0.02, 0.2, PV, 16).rotation.x = P / 2; noInk(cyl(0.028, 0.028, 0.004, std('#0a1830', { roughness: 0.05, metalness: 0.8 }), 0, -0.02, 0.217, PV, 16)).rotation.x = P / 2;
      const led = noInk(sph(0.011, glowMat('#ff1a1a', 3.2), 0.035, 0.012, 0.192, PV, 10, 8)); led.castShadow = false; PV.userData.led = led; U.cams3d.push(PV); } }

  // =============================== 2. OFFICE FLOOR ===============================
  // the security director's desk beside the glass: big CCTV monitor, a small second screen, radio, nameplate
  { const SD = desk(g, -1.7, -3.65, 0, 1.4, 0.74, '#f4efe4', '#c8ccd6', '#1d4fc4');
    const cc = monitor(SD, -0.12, 0.74, -0.18, 0, 0.86, 0.48, 960, 540, drawCCTV, { lift: 0.15 }); U.cctv = cc;
    const s2 = monitor(SD, 0.5, 0.74, -0.12, -0.35, 0.34, 0.22, 600, 380, (x, W, H) => drawOffice(x, W, H, 1), { lift: 0.12 }); U.side = s2;
    keyboard(SD, -0.1, 0.74, 0.18); mouse(SD, 0.25, 0.74, 0.2); mug(SD, -0.55, 0.74, 0.22, '#e8262a', 1.0); papers(SD, 0.48, 0.74, 0.2, 0.2, 4, 3);
    { const NP = grp(SD, -0.42, 0.74, 0.3); const nb = box(0.24, 0.07, 0.05, std('#2e3644', { metalness: 0.5, roughness: 0.3 }), 0, 0.035, 0, NP, 0.006); nb.rotation.x = -0.4; noInk(plane(0.22, 0.05, std('#ffffff', { map: canvasTex(440, 100, (c, W, H) => { c.fillStyle = '#e0b04a'; c.fillRect(0, 0, W, H); ctext(c, 'SECURITY DIRECTOR', W / 2, H / 2 + 2, W * 0.9, 46, '#14161c'); }), metalness: 0.5, roughness: 0.3 }), 0, 0.037, 0.028, NP)).rotation.x = -0.4; }
    { const RD = grp(SD, -0.62, 0.74, -0.1); box(0.06, 0.16, 0.035, blk, 0, 0.08, 0, RD, 0.01); cyl(0.006, 0.006, 0.12, blk, 0.018, 0.22, 0, RD, 6); noInk(box(0.04, 0.03, 0.004, glowMat('#ffb21a', 1.2), 0, 0.12, 0.019, RD, 0)); } }
  lowChair(g, -1.75, -2.85, P, '#1d4fc4');
  // the desk pod (4 desks, two facing each other) with monitors, phones, papers
  U.office = []; { const cols = ['#ffd23a', '#2aa86a', '#e8662a', '#7a4ad8'];
    [[1.2, -3.6, 0], [2.8, -3.6, 0], [1.2, -2.15, P], [2.8, -2.15, P]].forEach(([x, z, ry], i) => { const DD = desk(g, x, z, ry, 1.5, 0.72, '#f4efe4', '#c8ccd6', i % 2 ? '#e8662a' : '#2aa86a');
      const s = monitor(DD, -0.1, 0.74, -0.16, 0, 0.54, 0.32, 800, 480, (c, W, H) => drawOffice(c, W, H, i)); U.office.push(s);
      keyboard(DD, -0.1, 0.74, 0.16); mouse(DD, 0.22, 0.74, 0.17, '#2a2c34', cols[i]); deskPhone(DD, 0.48, 0.74, -0.08, -0.3); papers(DD, -0.52, 0.74, 0.1, 0.3, 3 + i, 10 + i); mug(DD, 0.48, 0.74, 0.22, cols[(i + 1) % 4], i);
      if (i === 1) snakePlant(DD, -0.56, -0.2, 0.42, '#1d4fc4', 31, 0.74); if (i === 2) binders(DD, 0.3, 0.74, -0.22, 0, 4, 33, 0.26);
      lowChair(g, x + (ry ? -0.1 : -0.1) * (ry ? -1 : 1), z + (ry ? -0.75 : 0.75), ry ? 0 : P, cols[i]); });
    // a blue fabric divider between the facing desks with a yellow top rail
    box(3.1, 0.42, 0.05, std('#2e5ab6', { roughness: 0.9 }), 2.0, 0.96, -2.88, g, 0.01); box(3.12, 0.03, 0.07, std('#ffc81e', { roughness: 0.4 }), 2.0, 1.18, -2.88, g, 0.006); }
  // the TV wall (x = +6): big TV over a low credenza with trophies and a ball-machine model; a clock-free poster each side
  { const TVG = grp(g, 5.93, 1.72, -1.3, -P / 2); box(2.0, 1.17, 0.06, blk, 0, 0, -0.01, TVG, 0.02); const tv = liveScreen(1.9, 1.07, 1280, 720, drawTV); tv.mesh.position.set(0, 0, 0.022); TVG.add(tv.mesh); U.tv = tv;
    noInk(box(0.03, 0.01, 0.004, glowMat('#3aff8a', 1.4), 0.9, -0.57, 0.022, TVG, 0)); box(0.5, 0.3, 0.05, std('#2e3644', { metalness: 0.4 }), 0, 0, -0.06, TVG, 0.01);
    const CR = grp(g, 5.72, 0, -1.3, -P / 2), cm = std('#ffffff', { roughness: 0.4 }); box(2.2, 0.62, 0.45, cm, 0, 0.33, 0, CR, 0.012); box(2.24, 0.03, 0.48, oak, 0, 0.655, 0, CR, 0.006);
    for (let i = 0; i < 4; i++) { box(0.52, 0.5, 0.012, std(['#e8262a', '#ffc81e', '#1d4fc4', '#2aa86a'][i], { roughness: 0.4 }), -0.81 + i * 0.54, 0.33, 0.228, CR, 0.006); cyl(0.015, 0.015, 0.02, chrome, -0.81 + i * 0.54 + 0.2, 0.44, 0.24, CR, 10).rotation.x = P / 2; }
    for (const [x, h] of [[-0.85, 0.3], [-0.6, 0.22]]) { const TR = grp(CR, x, 0.67, 0); box(0.12, 0.05, 0.12, std('#2a2c34'), 0, 0.025, 0, TR, 0.006); cyl(0.012, 0.012, h * 0.5, gold, 0, 0.05 + h * 0.25, 0, TR, 8); const cup = cyl(0.07, 0.03, h * 0.4, gold, 0, 0.05 + h * 0.5 + h * 0.2, 0, TR, 14); for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), gold), s * 0.08, 0.05 + h * 0.75, 0, TR); }
    { const BM = grp(CR, 0.75, 0.67, 0.02); box(0.22, 0.1, 0.22, red, 0, 0.05, 0, BM, 0.02); cyl(0.02, 0.02, 0.06, chrome, 0, 0.13, 0, BM, 8); const gm = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false }); const gs = sph(0.14, gm, 0, 0.3, 0, BM, 24, 16); gs.castShadow = false;
      const r = rng(12); for (let i = 0; i < 14; i++) noInk(sph(0.025, std(['#ffffff', '#e8262a', '#ffc81e', '#1d4fc4'][i % 4], { roughness: 0.3 }), (r() - 0.5) * 0.16, 0.2 + r() * 0.12, (r() - 0.5) * 0.16, BM, 10, 8)); }
    snakePlant(CR, 0.2, 0.05, 0.5, '#ffc81e', 51, 0.67); }
  // the big LOTTERY BALL MACHINE by the windows (x 5.1, z -3.7): red stand, glass drum, coloured balls, output chute
  { const BM = grp(g, 5.05, 0, -3.65, -0.6); box(0.7, 0.85, 0.7, red, 0, 0.425, 0, BM, 0.03); box(0.76, 0.06, 0.76, gold, 0, 0.88, 0, BM, 0.015);
    noInk(plane(0.5, 0.36, std('#ffffff', { map: canvasTex(500, 360, (x, W, H) => { x.fillStyle = '#e8262a'; x.fillRect(0, 0, W, H); logo(x, 120, 120, 70); ctext(x, 'DRAW MACHINE', W / 2, 290, W * 0.86, 56, '#ffd23a'); }), roughness: 0.5 }), 0, 0.48, 0.352, BM));
    cyl(0.06, 0.08, 0.16, chrome, 0, 0.99, 0, BM, 16); const gm = new THREE.MeshStandardMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.24, roughness: 0.04, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const gs = sph(0.42, gm, 0, 1.5, 0, BM, 32, 22); gs.castShadow = false; gs.userData.noInk = true; for (const a of [0, P / 2]) { const rg = add(new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.016, 8, 48), chrome), 0, 1.5, 0, BM); rg.rotation.y = a; }
    const r = rng(17); for (let i = 0; i < 26; i++) { const a = r() * P * 2, rad = r() * 0.32, h = 1.14 + r() * r() * 0.4; const bb = sph(0.05, std(['#ffffff', '#e8262a', '#ffc81e', '#1d4fc4', '#2aa86a'][i % 5], { roughness: 0.25 }), Math.cos(a) * rad, h, Math.sin(a) * rad, BM, 14, 10); }
    const ch = cyl(0.045, 0.045, 0.5, gm, 0.3, 1.1, 0.25, BM, 12); ch.rotation.set(0.5, 0, -0.6); ch.castShadow = false; ch.userData.noInk = true; for (let i = 0; i < 3; i++) sph(0.045, std(['#ffffff', '#e8262a', '#ffc81e'][i], { roughness: 0.25 }), 0.4 + i * 0.03, 0.94 - i * 0.02, 0.38 + i * 0.05, BM, 14, 10);
    box(0.2, 0.08, 0.16, gold, 0.48, 0.9, 0.46, BM, 0.02); }
  // water cooler near the TV (5.55, 0.95)
  { const WC = grp(g, 5.6, 0, 0.75, -P / 2); box(0.34, 1.0, 0.34, std('#f4f6f8', { roughness: 0.4 }), 0, 0.5, 0, WC, 0.03); box(0.3, 0.2, 0.012, std('#d8dde4', { roughness: 0.4 }), 0, 0.75, 0.172, WC, 0.006);
    for (const [x, c] of [[-0.06, '#1d6ae0'], [0.06, '#e8262a']]) { box(0.04, 0.05, 0.05, std(c, { roughness: 0.35 }), x, 0.78, 0.19, WC, 0.01); } box(0.22, 0.03, 0.12, std('#c8ccd6', { metalness: 0.4 }), 0, 0.6, 0.15, WC, 0.006);
    cyl(0.16, 0.16, 0.42, std('#7ac4f4', { roughness: 0.1, metalness: 0.1 }), 0, 1.23, 0, WC, 24); cyl(0.165, 0.165, 0.02, std('#a8dcff', { roughness: 0.1 }), 0, 1.1, 0, WC, 24); cyl(0.165, 0.165, 0.02, std('#a8dcff', { roughness: 0.1 }), 0, 1.36, 0, WC, 24); cyl(0.07, 0.16, 0.06, std('#7ac4f4', { roughness: 0.1 }), 0, 1.47, 0, WC, 24);
    noInk(box(0.04, 0.3, 0.004, std('#e0f4ff', { roughness: 0.1 }), -0.08, 1.25, 0.158, WC, 0)).rotation.y = -0.4; cyl(0.03, 0.03, 0.22, std('#ffffff', { roughness: 0.5 }), 0.2, 0.75, 0.0, WC, 12); }
  leafyPlant(g, 5.55, 1.6, 0.85, '#1d4fc4', 61, '#3aa84a'); leafyPlant(g, -5.5, -0.95, 0.8, '#ffc81e', 62, '#2e9a42');
  // filing cabinets along the poster wall (x = -6) and the POSTER WALL above them
  for (const [z, c] of [[0.0, '#2aa86a'], [0.56, '#1d4fc4'], [1.12, '#e8262a']]) { const FC = grp(g, -5.68, 0, z, P / 2); box(0.5, 1.32, 0.6, std(c, { roughness: 0.4, metalness: 0.2 }), 0, 0.66, 0, FC, 0.012);
    for (let k = 0; k < 4; k++) { box(0.46, 0.29, 0.012, std(shade(c, 1.1), { roughness: 0.35, metalness: 0.2 }), 0, 0.18 + k * 0.32, 0.302, FC, 0.006); box(0.14, 0.02, 0.025, chrome, 0, 0.26 + k * 0.32, 0.31, FC, 0.006); noInk(box(0.08, 0.035, 0.004, std('#fbfaf4'), 0, 0.3 + k * 0.32, 0.31, FC, 0)); } }
  { const tp = grp(g, -5.68, 1.32, 0.56, P / 2); binders(tp, -0.25, 0, -0.1, 0, 5, 71, 0.28); mug(tp, 0.15, 0, 0.05, '#ffd23a', 1); snakePlant(tp, -0.2 + 0.85, 0.05, 0.5, '#e8262a', 72); }
  [[-0.7, 1.95, 0.6, 0.86], [0.0, 2.1, 0.5, 0.7], [0.62, 2.0, 0.56, 0.8], [1.25, 2.12, 0.5, 0.7], [1.95, 1.95, 0.66, 0.92], [2.85, 1.75, 0.8, 1.12], [3.75, 2.0, 0.6, 0.86]].forEach(([z, y, w, h], i) => framed(g, -5.99, y, z, P / 2, w, h, (x, W, H) => drawPoster(x, W, H, i), i % 2 ? '#14161c' : '#ffffff', 400));
  // a low bench and a plant under the big posters
  { const BE = grp(g, -5.6, 0, 3.0, P / 2); box(1.4, 0.08, 0.42, oak, 0, 0.45, 0, BE, 0.02); for (const s of [-1, 1]) box(0.06, 0.42, 0.38, blk, s * 0.62, 0.21, 0, BE, 0.01); box(0.4, 0.08, 0.36, std('#e8262a', { roughness: 0.8 }), -0.3, 0.53, 0, BE, 0.03); }
  leafyPlant(g, -5.5, 4.05, 0.9, '#e8262a', 63, '#3aa84a');
  // the LOTTO wall logo on the white front wall (z = +4.5, left part) with 3D gold stars
  { const LG = grp(g, -2.9, 2.15, 4.49, P); box(2.6, 0.9, 0.05, std('#ffffff', { roughness: 0.4 }), 0, 0, 0.025, LG, 0.02);
    noInk(plane(2.5, 0.8, std('#ffffff', { map: canvasTex(1250, 400, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); logo(x, 190, H / 2 - 20, 130, false); ctext(x, 'MULTI-STATE LOTTERY HEADQUARTERS', W / 2 + 60, H - 40, W * 0.86, 44, '#1d4fc4', 700); }), roughness: 0.5 }), 0, 0, 0.051, LG));
    for (const [x, y, s] of [[1.45, 0.3, 0.12], [1.6, -0.15, 0.08], [-1.45, 0.32, 0.09]]) { const sh = new THREE.Shape(); for (let q = 0; q < 10; q++) { const a = P / 2 + q * P / 5, rr2 = q % 2 ? s * 0.45 : s; q ? sh.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : sh.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), gold), x, y, 0.05, LG); } }

  // =============================== 3. CLAIMS COUNTER ===============================
  // JACKPOT board on the brand wall: LED panel in a gold frame ringed with marquee bulbs
  { const BG = grp(g, 2.6, 2.2, 4.49, P), BW = 2.2, BH = 1.0;
    box(BW + 0.34, BH + 0.34, 0.08, red, 0, 0, 0.04, BG, 0.04); box(BW + 0.12, BH + 0.12, 0.1, gold, 0, 0, 0.05, BG, 0.02); box(BW + 0.02, BH + 0.02, 0.11, blk, 0, 0, 0.05, BG, 0.006);
    const bd = liveScreen(BW, BH, 1280, 582, drawBoard); bd.mesh.position.set(0, 0, 0.111); BG.add(bd.mesh); U.board = bd;
    const bulbOn = glowMat('#fff2b0', 2.6), bulbB = glowMat('#ffd060', 1.4); let n = 0; const ring = (x, y) => { noInk(sph(0.028, n++ % 2 ? bulbOn : bulbB, x, y, 0.09, BG, 10, 8)).castShadow = false; };
    for (let i = 0; i <= 14; i++) { const x = -BW / 2 - 0.08 + i * (BW + 0.16) / 14; ring(x, BH / 2 + 0.085); ring(x, -BH / 2 - 0.085); } for (let i = 1; i < 6; i++) { const y = -BH / 2 - 0.085 + i * (BH + 0.17) / 6; ring(-BW / 2 - 0.085, y); ring(BW / 2 + 0.085, y); }
    // PRIZE CLAIMS sign on the brand wall right of the board
    const HS = grp(g, 4.75, 2.3, 4.47, P); box(1.5, 0.3, 0.04, std('#ffc81e', { roughness: 0.4 }), 0, -0.05, 0, HS, 0.02);
    const hsT = canvasTex(750, 150, (x, W, H) => { x.fillStyle = '#ffc81e'; x.fillRect(0, 0, W, H); ctext(x, 'PRIZE CLAIMS', W / 2 + 40, H / 2 + 4, W * 0.7, 92, '#14205a'); star(x, 70, H / 2, 46, 0.45, '#e8262a'); });
    { const pl = plane(1.44, 0.27, std('#ffffff', { map: hsT, roughness: 0.5 }), 0, -0.05, 0.021, HS); pl.userData.noInk = true; } }
  // the counter along z = 3.3 (x 1.2..4.0): brand front panel, wood top, a low glass guard, bell, clerk monitor, receipt printer
  { const CX = 2.6, CZ = 3.3, CW = 2.8, CC = grp(g, CX, 0, CZ);
    box(CW, 1.0, 0.6, white, 0, 0.5, 0, CC, 0.02); box(CW + 0.06, 0.05, 0.68, oak, 0, 1.025, 0, CC, 0.01); box(CW, 0.08, 0.04, std('#1d4fc4'), 0, 0.06, -0.31, CC, 0.006);
    const fp = canvasTex(1400, 450, (x, W, H) => { x.fillStyle = '#1d4fc4'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffc81e'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 40, W, 40); for (let i = 0; i < 9; i++) star(x, 80 + i * 155, H / 2, 46, 0.45, i % 2 ? '#ffc81e' : '#ffffff'); x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 9; i++) x.fillRect(150 + i * 155, 60, 6, H - 120); });
    noInk(plane(CW - 0.04, 0.88, std('#ffffff', { map: fp, roughness: 0.5 }), 0, 0.5, -0.303, CC, P));
    const gm = new THREE.MeshStandardMaterial({ map: glassT, color: '#ffffff', roughness: 0.05, transparent: true, depthWrite: false, side: THREE.DoubleSide }); for (const x of [-1.0, 0.0, 1.0]) { const gp = plane(0.92, 0.42, gm, x, 1.26, 0.05, CC); gp.userData.noInk = true; gp.castShadow = false; } for (const x of [-1.38, -0.5, 0.5, 1.38]) box(0.03, 0.44, 0.03, chrome, x, 1.26, 0.05, CC, 0.006);
    box(CW, 0.025, 0.04, chrome, 0, 1.48, 0.05, CC, 0.006);
    { const BL = grp(CC, -0.45, 1.05, -0.2); cyl(0.06, 0.07, 0.015, blk, 0, 0.0075, 0, BL, 18); sph(0.055, brass, 0, 0.015, 0, BL, 20, 10, ).scale.y = 0.85; noInk(cyl(0.008, 0.012, 0.03, chrome, 0, 0.075, 0, BL, 8)); }
    { const RS = grp(CC, 0.55, 1.05, -0.2, 0.2); box(0.18, 0.03, 0.14, std('#ffffff', { roughness: 0.5 }), 0, 0.015, 0, RS, 0.006); noInk(plane(0.16, 0.12, std('#ffffff', { map: canvasTex(160, 120, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); ctext(c, 'CLAIM FORM', W / 2, 18, W * 0.9, 18, '#e8262a'); for (let i = 0; i < 6; i++) { c.fillStyle = '#9aa0b0'; c.fillRect(12, 38 + i * 13, W - 24 - (i % 3) * 20, 4); } }) }), 0, 0.032, 0, RS)).rotation.x = -P / 2;
      cyl(0.005, 0.005, 0.14, blk, 0.12, 0.035, 0.03, RS, 6).rotation.set(P / 2, 0, 0.6); }
    const cm = monitor(CC, 0.9, 1.05, 0.12, P, 0.48, 0.3, 640, 400, (x, W, H) => drawOffice(x, W, H, 3), { lift: 0.12 }); U.counterScreen = cm;
    { const PR = grp(CC, -0.9, 1.05, 0.15); box(0.16, 0.12, 0.2, std('#2a2c34', { roughness: 0.4 }), 0, 0.06, 0, PR, 0.02); const sl = box(0.07, 0.002, 0.1, std('#ffffff'), 0, 0.12, -0.11, PR, 0); sl.rotation.x = -0.6; sl.userData.noInk = true; }
    keyboard(CC, 0.55, 1.05, 0.2, P); mug(CC, -0.3, 1.05, 0.2, '#1d4fc4', 2); papers(CC, 0.0, 1.05, 0.15, 0.1, 3, 41);
    lowChair(g, CX + 0.55, CZ + 0.62, P, '#ffc81e'); }
  // the giant novelty cheque on a wooden easel (left of the counter, turned toward the room)
  { const EZ = grp(g, 0.25, 0, 3.55, 2.62), wd = std('#b8864a', { roughness: 0.55 });
    for (const s of [-1, 1]) { const lg = box(0.05, 1.9, 0.04, wd, s * 0.55, 0.95, 0, EZ, 0.01); lg.rotation.z = -s * 0.08; lg.rotation.x = -0.1; } const bl = box(0.04, 1.8, 0.04, wd, 0, 0.88, -0.38, EZ, 0.01); bl.rotation.x = 0.28;
    box(1.4, 0.06, 0.12, wd, 0, 0.78, 0.07, EZ, 0.01); box(0.4, 0.04, 0.05, wd, 0, 1.68, 0.0, EZ, 0.008);
    const CQ = grp(EZ, 0, 1.17, 0.07); CQ.rotation.x = -0.1; box(1.54, 0.74, 0.03, std('#ffffff', { roughness: 0.5 }), 0, 0, -0.01, CQ, 0.01);
    const cq = liveScreen(1.5, 0.7, 1500, 700, drawCheque, true); cq.mesh.position.set(0, 0, 0.0065); CQ.add(cq.mesh); U.cheque = cq; }
  // rope posts: brass posts with red velvet ropes, a queue from the entrance toward the counter
  { const ropeM = std('#c8141c', { roughness: 0.8 }); const PTS = [[3.6, 1.85], [4.6, 1.85], [4.6, 2.95], [5.5, 1.85]];
    for (const [x, z] of PTS) { const PO = grp(g, x, 0, z); cyl(0.15, 0.17, 0.04, brass, 0, 0.02, 0, PO, 20); cyl(0.025, 0.025, 0.92, brass, 0, 0.48, 0, PO, 12); sph(0.045, brass, 0, 0.96, 0, PO, 14, 10); }
    for (const [a, b] of [[0, 1], [1, 2], [1, 3]]) { const A = new THREE.Vector3(PTS[a][0], 0.9, PTS[a][1]), B = new THREE.Vector3(PTS[b][0], 0.9, PTS[b][1]), M = A.clone().lerp(B, 0.5); M.y -= 0.16;
      const cv = new THREE.QuadraticBezierCurve3(A, M, B); add(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.022, 8), ropeM), 0, 0, 0, g); } }
  // frosted ENTRANCE doors on the x = +6 wall (z 2.2..3.6), daylight glowing through
  { const EN = grp(g, 5.99, 0, 2.9, -P / 2); box(1.44, 0.08, 0.14, alu, 0, 2.27, 0, EN, 0.006); for (const x of [-0.7, 0, 0.7]) box(0.07, 2.3, 0.14, alu, x, 1.15, 0, EN, 0.006);
    const dT = canvasTex(320, 1000, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#d8ecf8'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,180,120,.25)'; c.fillRect(0, H * 0.7, W, H * 0.3);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.save(); c.translate(W * 0.4, H * 0.3); c.rotate(-0.5); c.fillRect(-14, -400, 26, 800); c.restore(); c.fillStyle = '#1d4fc4'; c.fillRect(0, H * 0.43, W, 70); ctext(c, 'ENTRANCE', W / 2, H * 0.43 + 36, W * 0.8, 44, '#ffffff'); });
    const dm = new THREE.MeshStandardMaterial({ map: dT, emissive: '#ffffff', emissiveMap: dT, emissiveIntensity: 0.55, roughness: 0.2 }); dm.userData.glowK = 0.55; GLOWS.push(dm);
    for (const x of [-0.35, 0.35]) { noInk(plane(0.62, 2.2, dm, x, 1.12, 0.02, EN)); box(0.03, 0.45, 0.03, chrome, x + (x < 0 ? 0.24 : -0.24), 1.05, 0.08, EN, 0.006); } }
  // waiting chairs by the entrance and a plant in the corner
  for (const z of [3.9]) for (const x of [4.6, 5.15]) { const CH = grp(g, x, 0, z, P), cm2 = std('#e8262a', { roughness: 0.6 }); box(0.46, 0.07, 0.44, cm2, 0, 0.45, 0, CH, 0.03); box(0.46, 0.4, 0.06, cm2, 0, 0.7, -0.2, CH, 0.03); for (const [a, b] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) cyl(0.014, 0.014, 0.42, chrome, a, 0.21, b, CH, 6); }
  leafyPlant(g, 0.85, 4.1, 0.75, '#1d4fc4', 64, '#3aa84a');

  // ---- lights: daylight from the windows, the ceiling panels, the draw room, the board and TV glow
  pointLight(set, '#fff6e6', 1.3, 8, 1.6, 2.0, -3.8, g, 'fixed'); pointLight(set, '#e8f2ff', 0.8, 7, -1.2, 1.8, -3.6, g, 'fixed'); pointLight(set, '#e8f2ff', 0.8, 7, 4.6, 1.8, -3.6, g, 'fixed');
  for (const [x, z, k] of [[-4.4, -3.0, 1.0], [-4.3, -2.0, 0.5], [1.8, -0.6, 0.9], [4.6, -0.6, 0.8], [-1.6, 0.6, 0.8], [-4.0, 2.4, 0.8], [2.6, 2.4, 1.0], [5.0, 3.0, 0.7]]) pointLight(set, '#fff4e4', k, 6, x, 2.6, z, g, 'fixed');
  pointLight(set, '#ffeccc', 0.5, 1.6, -4.9, 1.2, -3.75, g, 'lamp');        // draw-room desk lamp pool
  pointLight(set, '#bfe0ff', 0.3, 1.3, -4.5, 1.2, -3.6, g, 'fixed');        // hero monitor glow on the operator's face
  pointLight(set, '#ffd890', 0.6, 2.4, 2.6, 2.1, 3.9, g, 'lamp');           // marquee bulbs on the clerk
  pointLight(set, '#bfe0ff', 0.4, 2.5, 5.3, 1.7, -1.3, g, 'fixed');         // TV glow on the coworkers
  pointLight(set, '#d8ecff', 0.6, 30, 1.6, 3, -8, g, 'fixed');               // fill on the lawn outside
  ink(g, 0.009); view.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  U.anchors = { seatH: 0.48,
    drawSeat: [-4.5, 0.48, -3.15, P], drawSeatFloor: [-4.5, 0, -3.15, P], drawStand: [-3.55, 0, -3.2, face(-3.55, -3.2, -4.4, -4.0)], drawStandTalk: [-3.55, 0, -3.2, face(-3.55, -3.2, -4.5, -3.15)],
    drawDesk: [DKX, 0.75, DKZ], screenCentre: wp(U.screen.mesh), screenSize: [SW, SH], tower: [-3.84, 0.98, -4.03], clock: wp(U.clock), cam3dA: wp(U.cams3d[0]), cam3dB: wp(U.cams3d[1]),
    drawDoorIn: [-3.42, 0, -2.1, P], drawDoorOut: [-3.42, 0, -0.85, P], drawDoorHinge: [-2.95, 0, -1.5], drawRoomMid: [-4.6, 0, -2.3, -2.6],
    secSeat: [-1.75, 0.48, -2.85, P], secSeatFloor: [-1.75, 0, -2.85, P], secStand: [-0.75, 0, -3.0, face(-0.75, -3.0, -1.6, -3.8)], cctvCentre: wp(U.cctv.mesh),
    podSeats: [[1.1, 0.48, -2.85, P], [2.7, 0.48, -2.85, P], [1.3, 0.48, -1.4, 0], [2.9, 0.48, -1.4, 0]],
    tvCentre: wp(U.tv.mesh), tvSpots: [[4.35, 0, -2.25, face(4.35, -2.25, 5.95, -1.3)], [4.05, 0, -1.15, face(4.05, -1.15, 5.95, -1.3)], [4.45, 0, -0.1, face(4.45, -0.1, 5.95, -1.3)]],
    cooler: [5.0, 0, 0.75, P / 2],
    clerk: [2.6, 0, 3.92, P], claimant: [2.6, 0, 2.62, 0], claimantSide: [3.65, 0, 2.45, -0.3], counterTop: [2.6, 1.05, 3.3], bell: [2.15, 1.07, 3.1], boardCentre: wp(U.board.mesh), cheque: wp(U.cheque.mesh),
    entrance: [5.55, 0, 2.9, -P / 2], entranceIn: [5.0, 0, 2.6, -P / 2 - 0.4], lobbyMid: [1.0, 0, 0.6, P], extras: [[-0.6, 0, 1.0, 2.6], [0.6, 0, -0.5, -2.2], [3.5, 0, 0.6, 2.0], [-3.6, 0, 2.2, 0.6]] };
  U.cams = {   // insert cams (screen, tower, cctv, board) are framed for shots that hide or move the nearby people
    glassWide: { p: [-1.05, 1.62, 0.55], l: [-4.3, 1.25, -3.45], fov: 54 },     // through the glass from the office: door sign, operator, clock
    overShoulder: { p: [-3.72, 1.56, -2.45], l: [-4.55, 1.12, -4.15], fov: 46 }, // behind the seated operator onto the hero monitor
    screen: { p: [-4.5, 1.2, -2.6], l: [-4.5, 1.17, -4.12], fov: 42 },         // INSERT: hero monitor ~90% of frame width (hide the operator)
    clock: { p: [-4.75, 1.8, -2.05], l: [-5.97, 2.1, -2.7], fov: 36 },           // the wall clock
    ceilCam: { p: [-4.0, 2.0, -2.75], l: [-3.05, 2.68, -1.72], fov: 46 },        // up at the ceiling camera, office beyond the glass
    tower: { p: [-3.35, 1.4, -3.35], l: [-3.86, 0.98, -4.05], fov: 42 },         // INSERT: the sealed draw computer (move the visitor)
    cctv: { p: [-1.6, 1.36, -2.6], l: [-1.82, 1.12, -3.82], fov: 44 },          // INSERT: the CCTV monitor on the security desk
    tv: { p: [2.1, 1.62, 1.25], l: [5.5, 1.45, -1.35], fov: 58 },               // coworkers' backs and the office TV
    tvFaces: { p: [5.55, 1.6, -0.35], l: [4.2, 1.45, -1.6], fov: 58 },          // the coworkers' faces from beside the TV
    claims: { p: [0.1, 1.62, 1.2], l: [2.8, 1.45, 3.55], fov: 58 },            // claims counter two-shot, jackpot board behind
    board: { p: [2.6, 2.05, 1.25], l: [2.6, 2.2, 4.45], fov: 62 },                // jackpot board close (clerk's head at the bottom edge)
    chequeCam: { p: [1.65, 1.35, 1.15], l: [0.3, 1.17, 3.5], fov: 52 },         // the novelty cheque on its easel
    officeWide: { p: [4.6, 1.85, 2.4], l: [-1.5, 1.2, -2.9], fov: 58 },         // the whole floor toward the glass room
  };
  return g; }
