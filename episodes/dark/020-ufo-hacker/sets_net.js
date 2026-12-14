// Set for dark story 020 "UFO hacker" (reskinned from 017's university network room; 007 sticky family): a US ARMY
// NETWORK OPERATIONS room in Washington, autumn 2001, on a bright day. Room x -3.5..3.5, z -3..3, ceiling 3.0 m (white
// drop tiles with LED panels); blue carpet tiles. Walls are mid-toned and coloured so they read at normal exposure: deep
// teal back wall (z = -3), warm sand window wall (x = -3.5), olive front wall (z = +3).
// - HERO: the VIDEO WALL on the back wall: 3 x 2 panels (2.56 x 1.44 m overall, thin black bezels) showing ONE canvas,
//   centre (0, 1.88, -2.885) facing +z; the "ARMY NETWORK OPERATIONS" sign above it; a credenza under it with a network
//   switch, a conference phone, a radio on its charger, a coffee carafe and cups.
// - Back wall left: a NETWORK ALERT screen; back wall right: a generic gold-and-olive NETWORK DEFENSE star shield plaque
//   (no real insignia) and a clock.
// - Three desks in a row (x -2.1 / -0.55 / 1.0, z 1.1) facing the wall, each with two chunky beige CRT MONITORS (seated
//   person on the +z side facing -z), beige keyboards, phones, coffee cups, papers; office chairs.
// - Window band on x = -3.5 (z -2.45..2.05, y 0.95..2.45) over a Washington-ish view: pale stone and brick buildings,
//   autumn trees (orange, red, gold), a far white domed building and a white obelisk, bright blue sky; a radiator under it.
// - Server rack row (4 racks, gentle slow LEDs) behind a glass partition at x = 2.5 (z -3..1.1), raised floor inside.
// - Front wall: a whiteboard (server names, arrows, "ADMIN PASSWORD: (BLANK)", a circled WHO?), the DOOR (x 1.85), a
//   printer on a cabinet, a coat stand with an olive field jacket.
// Builder `buildNet(THREE, set)` adds one child Group to `set`; userData: wall, desk, alert, whiteboard, door, doorOpen,
//   tick, wallPt, anchors, cams.
//   live screens = { canvas, ctx, tex, mesh, draw }: draw on ctx, then set tex.needsUpdate = true.
//   wall: 2.56 x 1.44 m, canvas 1920 x 1080, unlit, centre (0, 1.88, -2.885) facing +z. Default drawNetStatus (export,
//     takes { k, t }: k 0..1 turns the machines red one by one). drawLogs / drawMap / drawTorPath (017) are still exported
//     ( all draw in 1920 x 1080 space and scale to any canvas). Panel bezels sit at canvas x 640 / 1280
//     and y 540. U.wallPt(px, py) = set-local [x, y, z] of a canvas pixel on the wall.
//   desk: [3] desks (x -2.1, -0.55, 1.0), each [left, right] monitor, 0.56 x 0.35 m, canvas 800 x 500, unlit, facing +z
//     (toward the seated person), screen centres about y 1.07, z 0.93 (turned 0.14 rad toward the middle). Default
//     drawDesk (export, takes { i, mode: 'status' | 'logs' | 'term' | 'graph' | 'mail' | 'map' | 'tor', k, hit }).
//   alert: 1.0 x 0.5625 at (-2.45, 1.72, -2.955) facing +z, canvas 1280 x 720, unlit, drawAlert (takes { head, sub, t };
//     default NETWORK ALERT / UNAUTHORISED ADMIN LOGIN).
//   whiteboard: 2.0 x 1.1 at (-1.55, 1.5, 2.945) facing -z, canvas 2000 x 1100, lit (takes shadows), drawWhiteboard
//     (takes { k }: 0..1 reveals the arrows / circled notes; server names, ADMIN PASSWORD (BLANK), WHO?).
//   door: Group hinged at (1.4, 0, 3.0), leaf toward +x; U.doorOpen(k): 0 shut .. 1 = 95 degrees, opening into the room.
//   tick(t): call each frame (seconds) for the slow, gentle server LED breathing (no flicker).
// Units metres, y up, floor 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007 / 009 / 013 / 014 / 015 / 016) ----------------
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

const CRIM = '#b81f3a', GOLD = '#f4b81e', NAVY = '#16264e', OLIVE = '#3e4e22', OLIVE2 = '#5a6c2a', clamp01 = (v) => Math.max(0, Math.min(1, v));
const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// a generic military-style emblem (no real insignia): gold-bordered olive shield, a navy NETWORK band, a big white star
// in a gold ring, DEFENSE in gold
export function shield(x, cx, cy, s) { x.save(); x.translate(cx, cy);
  const path = (k) => { x.beginPath(); x.moveTo(-s * k, -s * 0.95 * k); x.lineTo(s * k, -s * 0.95 * k); x.lineTo(s * k, s * 0.2 * k); x.quadraticCurveTo(s * k, s * 0.8 * k, 0, s * 1.15 * k); x.quadraticCurveTo(-s * k, s * 0.8 * k, -s * k, s * 0.2 * k); x.closePath(); };
  path(1); x.fillStyle = GOLD; x.fill(); x.lineWidth = s * 0.05; x.strokeStyle = '#7a5a10'; x.stroke(); path(0.86); x.fillStyle = OLIVE2; x.fill(); path(0.78); x.lineWidth = s * 0.02; x.strokeStyle = GOLD; x.stroke();
  x.fillStyle = NAVY; x.fillRect(-s * 0.86, -s * 0.62, s * 1.72, s * 0.3); ctext(x, 'NETWORK', 0, -s * 0.47, s * 1.4, s * 0.22, '#ffffff');
  x.fillStyle = GOLD; x.beginPath(); x.arc(0, s * 0.14, s * 0.4, 0, 7); x.fill(); x.fillStyle = OLIVE; x.beginPath(); x.arc(0, s * 0.14, s * 0.34, 0, 7); x.fill();
  star(x, 0, s * 0.16, s * 0.3, 0.42, '#ffffff'); ctext(x, 'DEFENSE', 0, s * 0.72, s * 1.0, s * 0.2, GOLD); x.restore(); }
// the default wall: the army network status board (title bar, a grid of machines going OFFLINE in red as k rises, a counter)
export function drawNetStatus(x, W, H, { k = 0.25, t = 0 } = {}) { in1920(x, W, H, (W, H) => {
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#13285e'); bg.addColorStop(1, '#1e3e86'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = OLIVE; x.fillRect(0, 0, W, 112); x.fillStyle = GOLD; x.fillRect(0, 106, W, 8); star(x, 64, 58, 40, 0.42, GOLD);
  x.font = '800 54px Poppins'; x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText('ARMY NETWORK  -  WASHINGTON', 124, 58); x.textBaseline = 'alphabetic';
  const NX = 12, NY = 6, n = NX * NY, off = Math.round(n * k); let order = []; { const r = rng(5); order = [...Array(n).keys()].sort(() => r() - 0.5); } const dead = new Set(order.slice(0, off));
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const id = j * NX + i, X = 40 + i * 154 + (i >= 4 ? 12 : 0) + (i >= 8 ? 12 : 0), Y = 146 + j * 128 + (j >= 3 ? 44 : 0), d = dead.has(id);   // rows clear the y 540 bezel
    x.fillStyle = d ? '#e8263a' : '#2a8a5a'; rr(x, X, Y, 136, 112, 16); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; rr(x, X + 8, Y + 6, 120, 24, 10); x.fill();
    x.fillStyle = '#ffffff'; rr(x, X + 38, Y + 14, 60, 42, 6); x.fill(); x.fillStyle = d ? '#7a0a14' : '#0e3a26'; x.fillRect(X + 44, Y + 20, 48, 30); x.fillStyle = '#ffffff'; x.fillRect(X + 58, Y + 58, 20, 8);
    ctext(x, d ? 'OFFLINE' : 'PC ' + String(100 + id), X + 68, Y + 88, 124, 24, '#ffffff', 800); }
  if (k > 0.02) { x.fillStyle = '#ffd21e'; rr(x, 1300, 20, 590, 72, 36); x.fill(); ctext(x, `${Math.max(0, 2000 - Math.round(2000 * k))} ONLINE`, 1595, 57, 550, 46, '#7a0a14'); } }); }
// small icons for the screens
function wifiIcon(x, cx, cy, s, col = '#ffffff', arcs = 3) { x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = s * 0.16;
  for (let i = 1; i <= arcs; i++) { x.beginPath(); x.arc(cx, cy, s * 0.33 * i, -Math.PI * 0.75, -Math.PI * 0.25); x.stroke(); } x.fillStyle = col; x.beginPath(); x.arc(cx, cy, s * 0.13, 0, 7); x.fill(); x.lineCap = 'butt'; }
function warnIcon(x, cx, cy, s) { x.fillStyle = '#ffd21e'; x.strokeStyle = '#1a1a1a'; x.lineWidth = s * 0.09; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx, cy - s * 0.62); x.lineTo(cx + s * 0.62, cy + s * 0.48); x.lineTo(cx - s * 0.62, cy + s * 0.48); x.closePath(); x.fill(); x.stroke(); ctext(x, '!', cx, cy + s * 0.1, s, s * 0.7, '#1a1a1a'); }
function laptopIcon(x, cx, cy, s, col = '#ffffff') { x.fillStyle = col; rr(x, cx - s * 0.6, cy - s * 0.5, s * 1.2, s * 0.78, s * 0.06); x.fill(); x.fillStyle = '#2a6ae0'; x.fillRect(cx - s * 0.5, cy - s * 0.42, s, s * 0.62); x.fillStyle = col; rr(x, cx - s * 0.8, cy + s * 0.3, s * 1.6, s * 0.14, s * 0.06); x.fill(); }
function mailIcon(x, cx, cy, s) { x.fillStyle = '#ffffff'; rr(x, cx - s * 0.7, cy - s * 0.45, s * 1.4, s * 0.9, s * 0.08); x.fill(); x.strokeStyle = CRIM; x.lineWidth = s * 0.09; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - s * 0.62, cy - s * 0.36); x.lineTo(cx, cy + s * 0.08); x.lineTo(cx + s * 0.62, cy - s * 0.36); x.stroke(); }
function onionIcon(x, cx, cy, s) { for (let i = 3; i >= 1; i--) { x.fillStyle = ['#7a3ad8', '#9a5af0', '#c29aff'][3 - i]; x.beginPath(); x.ellipse(cx, cy + s * 0.08, s * 0.24 * i, s * 0.28 * i, 0, 0, 7); x.fill(); } x.fillStyle = '#3cc860'; x.beginPath(); x.ellipse(cx, cy - s * 0.82, s * 0.12, s * 0.2, 0.5, 0, 7); x.fill(); }
// one canvas pixel space: every wall drawer lays out in 1920 x 1080 and scales to the canvas
const in1920 = (x, W, H, fn) => { x.save(); const k = W / 1920; x.scale(k, k); fn(1920, H / k); x.restore(); };

// ---- the WIFI CONNECTION LOG. k 0..1: 0..0.45 the log scrolls and the filter "destination = TOR" is typed; 0.45..0.85 the
// other rows collapse away, leaving the 4 Tor rows; hit: the last Tor row turns red with "STUDENT  E. K." and the
// "EXAM: EMERSON HALL 9:00" tag under the USER column (middle bottom panel). Rows avoid the y 540 bezel at the end.
const LOGROWS = [['08:02:11', 'LAPTOP-3C91', 'STAFF  R. D.', 'COURSE SITE', 0], ['08:03:40', 'PHONE-A27F', 'STUDENT  M. L.', 'VIDEO STREAM', 0], ['08:05:02', 'LAPTOP-77B0', 'STUDENT  J. P.', 'SEARCH', 0],
  ['08:06:55', 'LAPTOP-1D4E', 'STUDENT  ? ?', 'TOR NETWORK', 1], ['08:08:17', 'TABLET-0C3A', 'STAFF  A. C.', 'EMAIL', 0], ['08:09:30', 'PHONE-5E12', 'STUDENT  T. N.', 'SOCIAL', 0], ['08:11:48', 'LAPTOP-9A6C', 'STUDENT  S. W.', 'LIBRARY', 0],
  ['08:13:05', 'LAPTOP-4F2B', 'STAFF  ? ?', 'TOR NETWORK', 1], ['08:15:22', 'PHONE-8B90', 'STUDENT  K. O.', 'MUSIC', 0], ['08:17:09', 'LAPTOP-2E7D', 'STUDENT  L. G.', 'COURSE SITE', 0], ['08:19:44', 'DESKTOP-11A', 'STAFF  P. H.', 'NEWS', 0],
  ['08:21:31', 'LAPTOP-6C05', 'STUDENT  ? ?', 'TOR NETWORK', 1], ['08:23:58', 'PHONE-3F41', 'STUDENT  D. V.', 'VIDEO STREAM', 0], ['08:25:16', 'LAPTOP-0B88', 'STUDENT  R. M.', 'SEARCH', 0], ['08:27:03', 'LAPTOP-E5K1', 'STUDENT  E. K.', 'TOR NETWORK', 2],
  ['08:29:40', 'PHONE-7D2C', 'STAFF  J. B.', 'EMAIL', 0], ['08:31:12', 'LAPTOP-5A3F', 'STUDENT  N. R.', 'COURSE SITE', 0], ['08:33:27', 'TABLET-9F70', 'STUDENT  C. Y.', 'SOCIAL', 0]];
export const LOG_COLS = { time: 44, device: 350, user: 700, dest: 1300 };   // x in 1920 space
export const LOG_HIT = { y0: 636, y1: 732, tagY0: 756, tagY1: 876, tagX0: 664, tagX1: 1262 };   // the hit row and its tag (1920 x 1080 space)
export function drawLogs(x, W, H, { k = 0, hit = false, t = 0 } = {}) { in1920(x, W, H, (W, H) => {
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#eef3fb'); bg.addColorStop(1, '#dfe8f6'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  // title bar
  x.fillStyle = NAVY; x.fillRect(0, 0, W, 112); x.fillStyle = CRIM; x.fillRect(0, 106, W, 8); wifiIcon(x, 70, 74, 64, GOLD);
  x.font = '800 52px Poppins'; x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText('CAMPUS WIFI  CONNECTION LOG', 130, 58);
  x.font = '700 40px Poppins'; x.fillStyle = '#9fc0ff'; x.fillText('MON 16 DEC   07:30 - 08:45', 1330, 58); x.textBaseline = 'alphabetic';
  // filter box
  const q = 'destination = TOR', typed = q.slice(0, Math.round(q.length * sstep(0.04, 0.38, k))), fOn = k > 0.38;
  x.fillStyle = '#ffffff'; rr(x, 40, 134, 1180, 104, 18); x.fill(); x.lineWidth = 6; x.strokeStyle = fOn ? CRIM : '#8aa0c8'; x.stroke();
  x.fillStyle = fOn ? CRIM : '#5a6a8a'; rr(x, 52, 146, 200, 80, 12); x.fill(); ctext(x, 'FILTER', 152, 188, 170, 40, '#ffffff');
  x.font = '700 58px monospace'; x.fillStyle = '#10182e'; x.textBaseline = 'middle'; x.fillText(typed, 284, 190); const tw = x.measureText(typed).width;
  if (k < 0.45 && (Math.floor(t * 2.2) % 2 === 0 || typed.length < q.length)) { x.fillStyle = CRIM; x.fillRect(290 + tw, 156, 7, 68); } x.textBaseline = 'alphabetic';
  // row counter
  const nShow = Math.round(LOGROWS.length + (4 - LOGROWS.length) * sstep(0.45, 0.85, k));
  x.fillStyle = k > 0.84 ? CRIM : NAVY; rr(x, 1250, 134, 630, 104, 18); x.fill(); ctext(x, k > 0.84 ? `${nShow} MATCHES` : `${nShow * 137 + 2306} CONNECTIONS`, 1565, 188, 580, 56, '#ffffff');
  // header
  x.fillStyle = '#2a3e70'; x.fillRect(0, 262, W, 76); for (const [k2, lab] of [['time', 'TIME'], ['device', 'DEVICE'], ['user', 'USER'], ['dest', 'DESTINATION']]) { x.font = '800 44px Poppins'; x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText(lab, LOG_COLS[k2], 301); }
  x.textBaseline = 'alphabetic';
  // rows: scroll, then collapse the non-Tor rows
  const f = sstep(0.45, 0.85, k), RH = 96, Y0 = 348; let y = Y0 - (1 - f) * sstep(0, 0.45, k) * RH * 5.2;
  x.save(); x.beginPath(); x.rect(0, 340, W, H - 340); x.clip();
  LOGROWS.forEach(([tm, dev, user, dest, tor], i) => { const h = tor ? RH : RH * (1 - f); if (h < 1) return; const a = tor ? 1 : 1 - f;
    x.globalAlpha = a; const isHit = hit && tor === 2;
    x.fillStyle = isHit ? '#e8263a' : (tor && k > 0.4 ? '#fff0c0' : (i % 2 ? '#ffffff' : '#e6edf8')); x.fillRect(0, y, W, h);
    if (isHit) { x.fillStyle = '#ffffff'; x.fillRect(0, y, 16, h); }
    x.fillStyle = 'rgba(40,60,110,.25)'; x.fillRect(0, y + h - 3, W, 3);
    if (h > RH * 0.45) { const cy = y + h / 2, ink = isHit ? '#ffffff' : '#141c34'; x.textBaseline = 'middle';
      x.font = '700 50px monospace'; x.fillStyle = ink; x.fillText(tm, LOG_COLS.time, cy); x.fillText(dev, LOG_COLS.device, cy);
      if (tor) { // the user field looks blurred / redacted; the hit row reads STUDENT  E. K.
        x.save(); x.filter = 'blur(9px)'; x.fillStyle = isHit ? 'rgba(255,255,255,.55)' : 'rgba(30,40,80,.5)'; rr(x, LOG_COLS.user - 6, cy - 32, 520, 64, 20); x.fill(); x.restore();
        if (isHit) { x.save(); x.filter = 'blur(3px)'; x.font = '800 52px Poppins'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('STUDENT  E. K.', LOG_COLS.user + 6, cy + 2); x.restore(); x.font = '800 52px Poppins'; x.fillStyle = '#ffffff'; x.fillText('STUDENT  E. K.', LOG_COLS.user, cy); }
        else { x.font = '700 46px Poppins'; x.fillStyle = 'rgba(20,28,52,.55)'; x.fillText(user.split('  ')[0] + '  • •', LOG_COLS.user, cy); } }
      else { x.font = '700 46px Poppins'; x.fillStyle = ink; x.fillText(user, LOG_COLS.user, cy); }
      if (tor) { onionIcon(x, LOG_COLS.dest + 28, cy, 34); x.font = '800 48px Poppins'; x.fillStyle = isHit ? '#ffffff' : '#7a2ad0'; x.fillText(dest, LOG_COLS.dest + 70, cy); }
      else { x.font = '700 46px Poppins'; x.fillStyle = '#3a4a70'; x.fillText(dest, LOG_COLS.dest, cy); } x.textBaseline = 'alphabetic'; }
    x.globalAlpha = 1; y += h; });
  x.restore();
  if (hit) { const T = LOG_HIT; x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(T.tagX0 + 60, T.tagY0); x.lineTo(T.tagX0 + 100, T.y1 - 6); x.lineTo(T.tagX0 + 140, T.tagY0); x.fill();
    x.shadowColor = 'rgba(0,0,0,.3)'; x.shadowBlur = 18; x.fillStyle = '#ffd21e'; rr(x, T.tagX0, T.tagY0, T.tagX1 - T.tagX0, T.tagY1 - T.tagY0, 20); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent';
    x.lineWidth = 7; x.strokeStyle = '#e8263a'; x.stroke(); ctext(x, 'EXAM: EMERSON HALL 9:00', (T.tagX0 + T.tagX1) / 2, (T.tagY0 + T.tagY1) / 2 + 2, T.tagX1 - T.tagX0 - 50, 54, '#c0102a'); } }); }

// ---- CAMPUS MAP: brick buildings round a green yard; four buildings go red with warning icons and EVACUATED tags (k
// reveals them in turn) and the campus wifi icon pulses at the middle.
const MAPB = [[90, 140, 260, 150], [430, 150, 150, 120], [90, 650, 210, 160], [380, 860, 220, 150], [700, 900, 170, 120], [1060, 930, 190, 110], [1380, 930, 160, 120], [1700, 880, 180, 160],
  [1700, 120, 170, 120], [1180, 140, 160, 100], [740, 650, 120, 120], [1100, 640, 120, 110], [1360, 560, 120, 170]];
export const MAP_TARGETS = [['THAYER HALL', 330, 330, 240, 130], ['SCIENCE CENTER', 960, 250, 300, 150], ['SEVER HALL', 1600, 340, 280, 120], ['EMERSON HALL', 1600, 720, 230, 150]];
export function drawMap(x, W, H, { k = 1, t = 0 } = {}) { in1920(x, W, H, (W, H) => {
  x.fillStyle = '#ece4cf'; x.fillRect(0, 0, W, H);
  // lawns and the yard
  x.fillStyle = '#7ccc5a'; rr(x, 520, 400, 860, 420, 40); x.fill(); x.fillStyle = '#9adc72'; rr(x, 560, 440, 780, 340, 30); x.fill();
  for (const [a, b, c, d] of [[30, 420, 420, 180], [1450, 470, 420, 170], [60, 900, 260, 150]]) { x.fillStyle = '#7ccc5a'; rr(x, a, b, c, d, 30); x.fill(); }
  // streets
  x.strokeStyle = '#ffffff'; x.lineWidth = 46; x.lineCap = 'round'; for (const [a, b, c, d] of [[0, 380, 1920, 380], [480, 120, 480, 1080], [1420, 120, 1420, 1080], [0, 860, 1920, 860], [960, 820, 960, 1080]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  x.strokeStyle = '#f4d48a'; x.lineWidth = 6; x.setLineDash([26, 22]); for (const [a, b, c, d] of [[0, 380, 1920, 380], [0, 860, 1920, 860]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.setLineDash([]);
  x.strokeStyle = '#d8c8a0'; x.lineWidth = 14; for (const [a, b, c, d] of [[560, 440, 1340, 780], [560, 780, 1340, 440], [960, 440, 960, 780]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.lineCap = 'butt';
  // trees
  const r = rng(73); for (let i = 0; i < 46; i++) { const tx = 560 + r() * 780, ty = 450 + r() * 320; if (Math.abs(tx - 960) < 60 && Math.abs(ty - 610) < 60) continue; x.fillStyle = 'rgba(30,90,40,.25)'; x.beginPath(); x.arc(tx + 5, ty + 6, 18, 0, 7); x.fill(); x.fillStyle = ['#3aa04a', '#2e8a40', '#55b44e'][i % 3]; x.beginPath(); x.arc(tx, ty, 18, 0, 7); x.fill(); }
  // ordinary buildings (brick with darker roof outline and window dots)
  const bldg = (bx, by, bw, bh, col, ink = '#6a2a18') => { x.fillStyle = 'rgba(40,20,10,.25)'; x.fillRect(bx + 10, by + 12, bw, bh); x.fillStyle = col; x.fillRect(bx, by, bw, bh); x.lineWidth = 6; x.strokeStyle = ink; x.strokeRect(bx, by, bw, bh);
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(bx + 10, by + 10, bw - 20, 10); };
  MAPB.forEach(([a, b, c, d]) => bldg(a, b, c, d, '#d0805a'));
  // targets
  MAP_TARGETS.forEach(([name, cx, cy, bw, bh], i) => { const on = sstep(0.08 + i * 0.18, 0.2 + i * 0.18, k), bx = cx - bw / 2, by = cy - bh / 2;
    bldg(bx, by, bw, bh, on > 0.5 ? '#e8263a' : '#d0805a', on > 0.5 ? '#7a0a14' : '#6a2a18');
    if (on > 0) { x.globalAlpha = on; x.lineWidth = 10; x.strokeStyle = '#ff2a3a'; const p = 16 + 10 * Math.sin(t * 3 + i); x.strokeRect(bx - p, by - p, bw + 2 * p, bh + 2 * p);
      warnIcon(x, cx, cy - 4, 96); x.fillStyle = '#ffffff'; rr(x, cx - 170, cy + bh / 2 + 18, 340, 62, 14); x.fill(); x.lineWidth = 4; x.strokeStyle = '#1a1a1a'; x.stroke(); ctext(x, name, cx, cy + bh / 2 + 50, 320, 40, '#141c34');
      x.fillStyle = '#e8263a'; rr(x, cx - 140, cy + bh / 2 + 86, 280, 54, 27); x.fill(); ctext(x, 'EVACUATED', cx, cy + bh / 2 + 114, 250, 36, '#ffffff'); x.globalAlpha = 1; }
    else { ctext(x, name, cx, cy + bh / 2 + 38, 300, 34, '#5a3020', 700); } });
  // wifi pulse at the yard centre
  const wx = 960, wy = 610; for (let i = 0; i < 3; i++) { const ph = ((t * 0.6 + k * 1.5 + i / 3) % 1); x.strokeStyle = `rgba(30,110,255,${(1 - ph) * 0.8})`; x.lineWidth = 10; x.beginPath(); x.arc(wx, wy, 60 + ph * 220, 0, 7); x.stroke(); }
  x.fillStyle = '#1e6eff'; x.beginPath(); x.arc(wx, wy, 70, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#ffffff'; x.stroke(); wifiIcon(x, wx, wy + 22, 92, '#ffffff');
  x.fillStyle = '#1e6eff'; rr(x, wx - 150, wy + 84, 300, 52, 14); x.fill(); ctext(x, 'CAMPUS WIFI', wx, wy + 111, 280, 34, '#ffffff');
  // title bar and compass
  x.fillStyle = NAVY; x.fillRect(0, 0, W, 104); x.fillStyle = CRIM; x.fillRect(0, 98, W, 8); x.font = '800 54px Poppins'; x.fillStyle = '#ffffff'; x.textBaseline = 'middle'; x.fillText('CAMPUS MAP', 44, 54);
  const nOn = MAP_TARGETS.filter((_, i) => k >= 0.2 + i * 0.18 - 0.06).length; if (nOn) { x.fillStyle = '#e8263a'; rr(x, 1200, 16, 690, 74, 37); x.fill(); x.font = '800 46px Poppins'; x.fillStyle = '#ffffff'; x.fillText(`${nOn} BUILDING${nOn > 1 ? 'S' : ''} EVACUATED`, 1240, 55); }
  x.textBaseline = 'alphabetic'; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(1830, 1000, 50, 0, 7); x.fill(); x.fillStyle = '#e8263a'; x.beginPath(); x.moveTo(1830, 958); x.lineTo(1846, 1000); x.lineTo(1814, 1000); x.fill(); x.fillStyle = '#16264e'; x.beginPath(); x.moveTo(1830, 1042); x.lineTo(1846, 1000); x.lineTo(1814, 1000); x.fill(); }); }

// ---- the TOR PATH diagram: LAPTOP -> CAMPUS WIFI (highlighted) -> RELAY -> RELAY -> RELAY -> EMAIL, one node per panel,
// snaking along the top row and back along the bottom. k 0..1 reveals the hops and runs a packet along them.
export const TOR_NODES = [['LAPTOP', 320, 300], ['CAMPUS WIFI', 960, 300], ['RELAY', 1600, 300], ['RELAY', 1600, 790], ['RELAY', 960, 790], ['EMAIL', 320, 790]];
export function drawTorPath(x, W, H, { k = 1 } = {}) { in1920(x, W, H, (W, H) => {
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#13285e'); g.addColorStop(1, '#23489a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(140,180,255,.12)'; x.lineWidth = 2; for (let i = 0; i < W; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 60) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  const N = TOR_NODES, seg = N.length - 1, prog = k * seg;
  // links
  for (let i = 0; i < seg; i++) { const a = N[i], b = N[i + 1], f = clamp01(prog - i); if (f <= 0) continue; const ex = a[1] + (b[1] - a[1]) * f, ey = a[2] + (b[2] - a[2]) * f;
    x.strokeStyle = i === 0 ? GOLD : '#c29aff'; x.lineWidth = 22; x.lineCap = 'round'; x.setLineDash(i === 0 ? [] : [40, 26]); x.beginPath(); x.moveTo(a[1], a[2]); x.lineTo(ex, ey); x.stroke(); x.setLineDash([]); x.lineCap = 'butt';
    if (f >= 1) { const mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2, an = Math.atan2(b[2] - a[2], b[1] - a[1]); x.save(); x.translate(mx, my); x.rotate(an); x.fillStyle = i === 0 ? GOLD : '#c29aff'; x.beginPath(); x.moveTo(34, 0); x.lineTo(-22, -30); x.lineTo(-22, 30); x.fill(); x.restore(); } }
  // nodes
  N.forEach(([lab, cx, cy], i) => { const on = sstep(i - 0.4, i, prog) || (i === 0 ? 1 : 0); if (on <= 0) return; x.globalAlpha = on;
    const hot = lab === 'CAMPUS WIFI', relay = lab === 'RELAY', w = hot ? 380 : 320, h = 250;
    if (hot) { x.shadowColor = GOLD; x.shadowBlur = 60; } x.fillStyle = hot ? '#ffd21e' : relay ? '#2c1a5a' : '#ffffff'; rr(x, cx - w / 2, cy - h / 2 - 20, w, h, 34); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent';
    x.lineWidth = hot ? 12 : 8; x.strokeStyle = hot ? '#ffffff' : relay ? '#c29aff' : '#1e6eff'; x.stroke();
    if (lab === 'LAPTOP') laptopIcon(x, cx, cy - 40, 120, '#3a4a70'); else if (hot) wifiIcon(x, cx, cy + 10, 150, CRIM); else if (relay) onionIcon(x, cx, cy - 30, 100); else mailIcon(x, cx, cy - 40, 120);
    ctext(x, lab, cx, cy + 74, w - 40, hot ? 60 : 56, hot ? CRIM : relay ? '#ffffff' : '#141c34'); x.globalAlpha = 1; });
  // the packet
  if (k > 0 && k < 1) { const i = Math.min(seg - 1, Math.floor(prog)), f = prog - i, a = N[i], b = N[i + 1]; const px = a[1] + (b[1] - a[1]) * f, py = a[2] + (b[2] - a[2]) * f;
    x.shadowColor = '#ffffff'; x.shadowBlur = 30; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(px, py, 26, 0, 7); x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent'; } }); }

// ---- the NETWORK ALERT side screen
export function drawAlert(x, W, H, { head = 'NETWORK ALERT', sub = 'UNAUTHORISED ADMIN LOGIN', t = 0 } = {}) { const k = W / 1280;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d01c34'); g.addColorStop(1, '#8a0c1e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = -H; i < W; i += 90 * k) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + 45 * k, H); x.lineTo(i + 45 * k + H, 0); x.lineTo(i + H, 0); x.fill(); }
  warnIcon(x, 150 * k, 170 * k, 190 * k); ctext(x, head, 760 * k, 150 * k, 860 * k, 120 * k, '#ffffff');
  x.fillStyle = '#ffffff'; rr(x, 60 * k, 300 * k, W - 120 * k, 150 * k, 24 * k); x.fill(); ctext(x, sub, W / 2, 376 * k, W - 180 * k, 76 * k, '#b0102a');
  x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, H - 170 * k, W, 170 * k); ctext(x, 'REPORT ANY STRANGE ACTIVITY TO SECURITY', W / 2, H - 120 * k, W - 120 * k, 44 * k, '#ffd21e', 800);
  ctext(x, 'SERVERS  •  WORKSTATIONS  •  EMAIL', W / 2, H - 52 * k, W - 120 * k, 44 * k, '#ffffff', 700); }

// ---- the WHITEBOARD (marker): INTRUSION over four server names (ticked boxes), arrows to "ADMIN PASSWORD: (BLANK)" and
// "REMOTE TOOL INSTALLED", a circled WHO?; k reveals the arrows and the circle, then "NETWORK DOWN 24 HRS".
export function drawWhiteboard(x, W, H, { k = 1 } = {}) { const s = W / 2000; x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, W, H);
  const r = rng(5); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,140,170,${0.03 + r() * 0.05})`; x.beginPath(); x.ellipse(r() * W, r() * H, 40 + r() * 140, 10 + r() * 30, r() * 3, 0, 7); x.fill(); }
  const mk = (t, X, Y, fs, col, rot = 0) => { x.save(); x.translate(X * s, Y * s); x.rotate(rot); x.fillStyle = col; x.font = `700 ${fs * s}px Poppins`; x.textBaseline = 'middle'; x.fillText(t, 0, 0); x.restore(); };
  const line = (pts, col, w = 9) => { x.strokeStyle = col; x.lineWidth = w * s; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * s, b * s) : x.moveTo(a * s, b * s))); x.stroke(); };
  const arrow = (x0, y0, x1, y1, col) => { line([[x0, y0], [(x0 + x1) / 2 + 20, (y0 + y1) / 2 - 18], [x1, y1]], col); const an = Math.atan2(y1 - (y0 + y1) / 2 + 18, x1 - (x0 + x1) / 2 - 20); line([[x1 - 40 * Math.cos(an - 0.5), y1 - 40 * Math.sin(an - 0.5)], [x1, y1], [x1 - 40 * Math.cos(an + 0.5), y1 - 40 * Math.sin(an + 0.5)]], col); };
  mk('INTRUSION', 90, 120, 120, '#d0182e', -0.02); line([[90, 190], [740, 180]], '#d0182e', 10);
  ['SERVER  01', 'MAIL  02', 'FILES  03', 'WEB  04'].forEach((n, i) => { const y = 290 + i * 170; line([[100, y - 40], [160, y - 40], [160, y + 20], [100, y + 20], [100, y - 40]], '#16306e', 7); line([[110, y - 10], [128, y + 10], [170, y - 60]], '#16306e', 9);
    mk(n, 210, y - 8, 92, '#16306e', (i % 2 ? 0.01 : -0.012)); });
  mk('ADMIN PASSWORD:', 1110, 200, 84, '#141414', -0.015); mk('(BLANK)', 1240, 320, 100, '#d0182e', -0.01); mk('REMOTE TOOL INSTALLED', 1060, 450, 70, '#7a2ad0', 0.01);
  if (k > 0.2) { arrow(760, 300, 1090, 220, '#d0182e'); arrow(800, 640, 1060, 470, '#d0182e'); }
  if (k > 0.5) { mk('WHO?', 1400, 780, 170, '#d0182e', -0.05); x.strokeStyle = '#d0182e'; x.lineWidth = 12 * s; x.beginPath(); x.ellipse(1610 * s, 775 * s, 290 * s, 150 * s, -0.08, 0.2, Math.PI * 2 + 0.05); x.stroke(); arrow(1450, 500, 1530, 640, '#d0182e'); }
  if (k > 0.8) { mk('NETWORK DOWN 24 HRS', 980, 1000, 72, '#0a7a3a', -0.01); line([[980, 1050], [1780, 1040]], '#0a7a3a', 8); } }

// ---- desk monitors (800 x 500): 'logs' (the log table), 'map', 'tor', 'term' (green terminal), 'graph' (traffic), 'mail'
export function drawDesk(x, W, H, { i = 0, mode = 'graph', k = 1, hit = false, t = 0 } = {}) { const s = W / 800;
  if (mode === 'status') return drawNetStatus(x, W, H, { k: 0.15 + 0.1 * i, t }); if (mode === 'logs') return drawLogs(x, W, H, { k, hit, t }); if (mode === 'map') return drawMap(x, W, H, { k, t }); if (mode === 'tor') return drawTorPath(x, W, H, { k });
  const bar = (title, col) => { x.fillStyle = col; x.fillRect(0, 0, W, 64 * s); ctext(x, title, W / 2, 33 * s, W * 0.86, 36 * s, '#ffffff'); };
  if (mode === 'term') { x.fillStyle = '#0c1220'; x.fillRect(0, 0, W, H); bar('TERMINAL', '#2a3e70');
    const L = ['$ who', 'admin   remote', 'admin   remote', '$ last login', '03:12  ADMIN  ???', '03:14  ADMIN  ???', '$ net status', '$ _'];
    L.forEach((l, j) => { x.font = `700 ${40 * s}px monospace`; x.fillStyle = l.startsWith('$') ? '#7ae0ff' : '#5aff8a'; x.fillText(l, 24 * s, (116 + j * 50) * s); }); return; }
  if (mode === 'mail') { x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, W, H); bar('INBOX', CRIM);
    for (let j = 0; j < 6; j++) { const y = (84 + j * 68) * s, hot = j === 1; x.fillStyle = hot ? '#ffe1e4' : '#ffffff'; x.fillRect(16 * s, y, W - 32 * s, 60 * s); if (hot) { x.fillStyle = CRIM; x.fillRect(16 * s, y, 10 * s, 60 * s); }
      x.fillStyle = hot ? CRIM : '#8a92a4'; x.font = `800 ${28 * s}px Poppins`; x.fillText(hot ? 'URGENT  -  INTRUDER' : ['HELP DESK', 'DUTY ROSTER', 'PATCH NOTICE', 'NETWORK REPORT', 'STAFF NOTICE'][j > 1 ? j - 1 : j], 40 * s, y + 40 * s);
      x.fillStyle = '#b8bfcc'; x.fillRect(W - 180 * s, y + 24 * s, 140 * s, 12 * s); } return; }
  // graph: network traffic with a spike
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); bar(['NETWORK TRAFFIC', 'SERVER LOAD', 'BANDWIDTH'][i % 3], ['#1e6eff', '#0a9a6a', '#7a2ad0'][i % 3]);
  x.strokeStyle = '#e0e6f0'; x.lineWidth = 2 * s; for (let j = 0; j < 6; j++) { x.beginPath(); x.moveTo(30 * s, (110 + j * 62) * s); x.lineTo(W - 30 * s, (110 + j * 62) * s); x.stroke(); }
  const r = rng(11 + i); x.fillStyle = 'rgba(30,110,255,.18)'; x.strokeStyle = ['#1e6eff', '#0a9a6a', '#7a2ad0'][i % 3]; x.lineWidth = 6 * s; x.beginPath(); x.moveTo(30 * s, 440 * s);
  const pts = []; for (let j = 0; j <= 24; j++) { const v = 0.3 + r() * 0.25 + (j === 17 ? 0.4 : 0); pts.push([(30 + j * 30.8) * s, (440 - v * 300) * s]); } pts.forEach(([a, b]) => x.lineTo(a, b)); x.lineTo(W - 30 * s, 440 * s); x.closePath(); x.fill();
  x.beginPath(); pts.forEach(([a, b], j) => (j ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.fillStyle = CRIM; x.beginPath(); x.arc(pts[17][0], pts[17][1], 12 * s, 0, 7); x.fill(); }

// ---- the window view: Washington-ish, autumn 2001, a bright clear day: pale stone and red-brick office buildings, rows of
// autumn trees, a far white domed building and a white obelisk, lawns (generic, no text: the map is mirrored)
function drawDCView(x, W, H, seed = 9) { const r = rng(seed), hz = H * 0.5;
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2a78e0'); g.addColorStop(0.55, '#7ab8f0'); g.addColorStop(1, '#e8f2f6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const sg = x.createRadialGradient(W * 0.62, hz * 0.6, 10, W * 0.62, hz * 0.6, H * 0.4); sg.addColorStop(0, 'rgba(255,248,220,.9)'); sg.addColorStop(0.15, 'rgba(255,240,200,.45)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { const cx = r() * W, cy = H * (0.06 + r() * 0.25), s = 40 + r() * 50; x.fillStyle = 'rgba(255,255,255,.92)'; for (let q = 0; q < 5; q++) { x.beginPath(); x.ellipse(cx + (q - 2) * s * 0.6, cy - (q % 2) * s * 0.3, s * 0.7, s * 0.34, 0, 0, 7); x.fill(); } }
  // far haze buildings
  for (let i = 0; i < 30; i++) { const u = r() * W, w = 50 + r() * 90, h = 24 + r() * 60; x.fillStyle = ['#c8d4e4', '#d4dcea', '#bccadc'][i % 3]; x.fillRect(u, hz - h + 20, w, h); }
  // the white obelisk (far left) and the white domed building (centre), small with distance
  { const ox = W * 0.3, ob = hz + 20; x.fillStyle = '#f4f2ec'; x.beginPath(); x.moveTo(ox - 16, ob); x.lineTo(ox - 11, ob - 300); x.lineTo(ox, ob - 330); x.lineTo(ox + 11, ob - 300); x.lineTo(ox + 16, ob); x.fill(); x.fillStyle = '#d8d6d0'; x.beginPath(); x.moveTo(ox + 2, ob); x.lineTo(ox + 4, ob - 300); x.lineTo(ox, ob - 330); x.lineTo(ox + 11, ob - 300); x.lineTo(ox + 16, ob); x.fill(); }
  { const cx = W * 0.52, b = hz + 30, st = '#f8f6f0', sh = '#dcd8ce';
    x.fillStyle = st; x.fillRect(cx - 330, b - 70, 660, 100); x.fillStyle = sh; x.fillRect(cx - 330, b - 70, 660, 10); for (let i = 0; i < 40; i++) { x.fillStyle = sh; x.fillRect(cx - 320 + i * 16, b - 54, 6, 70); }
    x.fillStyle = st; x.fillRect(cx - 120, b - 120, 240, 60); x.beginPath(); x.moveTo(cx - 130, b - 120); x.lineTo(cx, b - 160); x.lineTo(cx + 130, b - 120); x.fill();
    x.fillStyle = st; x.fillRect(cx - 90, b - 230, 180, 110); for (let i = 0; i < 13; i++) { x.fillStyle = sh; x.fillRect(cx - 84 + i * 14, b - 220, 5, 92); } x.fillStyle = sh; x.fillRect(cx - 96, b - 236, 192, 10);
    x.fillStyle = st; x.beginPath(); x.ellipse(cx, b - 236, 92, 110, 0, Math.PI, 0); x.fill(); x.fillStyle = sh; x.beginPath(); x.ellipse(cx + 28, b - 236, 64, 108, 0, Math.PI * 1.5, 0); x.fill();
    x.strokeStyle = sh; x.lineWidth = 3; for (let i = 1; i < 6; i++) { x.beginPath(); x.ellipse(cx, b - 236, 92 * Math.sin(i / 6 * Math.PI / 2 + 0.2), 110, 0, Math.PI, Math.PI * 1.5); x.stroke(); }
    x.fillStyle = st; x.fillRect(cx - 18, b - 380, 36, 40); x.beginPath(); x.ellipse(cx, b - 380, 18, 20, 0, Math.PI, 0); x.fill(); x.fillRect(cx - 3, b - 420, 6, 24); }
  // nearer office blocks: pale limestone and red brick, rows of windows, flat roofs with little vents
  const rows = [[hz + 90, 0.7, 22], [hz + 190, 1.05, 14]];
  for (const [base, sc, n] of rows) for (let i = 0; i < n; i++) { const u = (i / n) * W + r() * 40, w = (130 + r() * 120) * sc, h = (90 + r() * 80) * sc, top = base - h;
    const col = ['#efe6d4', '#e4d8c0', '#c8644a', '#d8cbb0', '#b8583e'][Math.floor(r() * 5)]; x.fillStyle = col; x.fillRect(u, top, w, h + 300 * sc); x.fillStyle = shade(col, 0.85); x.fillRect(u, top, w, 8 * sc);
    for (let a = 0; a < 4; a++) for (let q = 0; q < Math.floor(w / (24 * sc)); q++) { x.fillStyle = '#4a6a9a'; x.fillRect(u + 8 * sc + q * 24 * sc, top + 18 * sc + a * 30 * sc, 12 * sc, 18 * sc); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(u + 8 * sc + q * 24 * sc, top + 18 * sc + a * 30 * sc, 12 * sc, 4 * sc); }
    if (r() < 0.6) { x.fillStyle = '#a8a8b0'; x.fillRect(u + w * 0.6, top - 14 * sc, 30 * sc, 14 * sc); } }
  // lawn and rows of autumn trees in front
  x.fillStyle = '#5ab84a'; x.fillRect(0, hz + 300, W, H); x.fillStyle = '#4aa83e'; for (let i = 0; i < 30; i++) x.fillRect(r() * W, hz + 300 + r() * 200, 160, 6);
  for (let i = 0; i < 46; i++) { const u = r() * W, b = hz + 290 + r() * 60, s = 0.8 + r() * 0.9; x.fillStyle = '#5a3a24'; x.fillRect(u - 5 * s, b - 70 * s, 10 * s, 70 * s);
    const C = ['#f08a1e', '#e8502a', '#ffc21e', '#d8342a', '#f4a83a', '#7ab83a']; const c = C[Math.floor(r() * C.length)];
    for (let q = 0; q < 6; q++) { x.fillStyle = q < 2 ? shade(c, 0.8) : c; x.beginPath(); x.arc(u + (r() - 0.5) * 60 * s, b - 90 * s - r() * 60 * s, (28 + r() * 18) * s, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255,255,220,.35)'; x.beginPath(); x.arc(u + 10 * s, b - 130 * s, 16 * s, 0, 7); x.fill(); } }
export const drawWinterView = drawDCView;   // old 017 name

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
function keyboard(p, x, y, z, ry = 0, beige = true) { const g = grp(p, x, y, z, ry), bc = beige ? '#e6dcc4' : '#2a2c34'; box(0.44, 0.02, 0.14, std(bc, { roughness: 0.45 }), 0, 0.01, 0, g, 0.006);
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
// a chunky beige CRT monitor: the screen plane keeps 017's place (centre lift + SH / 2, z -0.0015); a beige bezel stands
// proud of it and the deep tube runs back behind; a swivel foot on the desk
function monitor(p, x, y, z, ry, SW, SH, cw, ch, draw, o = {}) { const M = grp(p, x, y, z, ry), bg = std(o.col || '#e6dcc0', { roughness: 0.55 }), bg2 = std('#d4c8a8', { roughness: 0.55 });
  const sy = (o.lift ?? 0.17) + SH / 2, bw = 0.035, chin = Math.max(0.03, sy - SH / 2 - 0.006);
  cyl(0.09, 0.11, 0.012, bg2, 0, 0.006, -0.1, M, 20);
  box(SW + 2 * bw, bw, 0.05, bg, 0, sy + SH / 2 + bw / 2, -0.005, M, 0.008); box(SW + 2 * bw, chin, 0.05, bg, 0, sy - SH / 2 - chin / 2, -0.005, M, 0.008);
  box(bw, SH, 0.05, bg, -SW / 2 - bw / 2, sy, -0.005, M, 0.006); box(bw, SH, 0.05, bg, SW / 2 + bw / 2, sy, -0.005, M, 0.006);
  noInk(box(SW + 0.01, SH + 0.01, 0.01, std('#1a1c22', { roughness: 0.3 }), 0, sy, -0.008, M, 0));
  box(SW + 2 * bw, SH + bw + chin, 0.1, bg, 0, sy + (bw - chin) / 2, -0.08, M, 0.015);
  box(SW * 0.78, SH * 0.92, 0.2, bg2, 0, sy - 0.01, -0.22, M, 0.04); box(SW * 0.56, SH * 0.66, 0.08, bg2, 0, sy - 0.02, -0.34, M, 0.03);
  const s = liveScreen(SW, SH, cw, ch, draw); s.mesh.position.set(0, sy + 0.005, -0.0015); M.add(s.mesh); noInk(box(0.012, 0.006, 0.004, glowMat('#3aff8a', 1.6), SW / 2 - 0.02, sy - SH / 2 - chin / 2, 0.021, M, 0)).castShadow = false; s.group = M; return s; }
// a simple office desk (top y 0.74), w x d, with panel legs and a modesty panel at -z; ry turns it
function desk(p, x, z, ry, w = 1.4, d = 0.72, top = '#f4efe4', leg = '#c8ccd6', ped = null) { const D = grp(p, x, 0, z, ry), tm = std(top, { roughness: 0.42 }), lm = std(leg, { roughness: 0.35, metalness: 0.4 });
  box(w, 0.035, d, tm, 0, 0.7225, 0, D, 0.01); box(w - 0.02, 0.012, d - 0.02, std(shade(top, 0.8)), 0, 0.7, 0, D, 0.004);
  for (const s of [-1, 1]) { box(0.05, 0.7, d - 0.08, lm, s * (w / 2 - 0.06), 0.35, 0, D, 0.01); box(0.08, 0.03, d - 0.02, lm, s * (w / 2 - 0.06), 0.015, 0, D, 0.008); }
  box(w - 0.2, 0.32, 0.02, lm, 0, 0.5, -d / 2 + 0.06, D, 0.006);
  if (ped) { box(0.4, 0.6, d - 0.1, std(ped, { roughness: 0.4 }), w / 2 - 0.32, 0.32, 0.02, D, 0.012); for (let i = 0; i < 3; i++) { box(0.36, 0.17, 0.012, std(shade(ped, 1.1), { roughness: 0.35 }), w / 2 - 0.32, 0.51 - i * 0.19, d / 2 - 0.03, D, 0.005); box(0.12, 0.016, 0.022, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), w / 2 - 0.32, 0.55 - i * 0.19, d / 2 - 0.02, D, 0.005); } }
  return D; }
function deskPhone(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#2a2c34', { roughness: 0.4 }); const b = box(0.2, 0.05, 0.18, m, 0, 0.025, 0, g, 0.015); b.rotation.x = -0.15;
  box(0.06, 0.04, 0.2, m, -0.06, 0.07, 0, g, 0.018); noInk(box(0.08, 0.004, 0.05, glowMat('#9ad8ff', 1.0), 0.04, 0.062, -0.03, g, 0)).rotation.x = -0.15; for (let i = 0; i < 9; i++) noInk(box(0.016, 0.006, 0.014, std('#d8dce4'), 0.02 + (i % 3) * 0.024, 0.058, 0.02 + Math.floor(i / 3) * 0.022, g, 0)); return g; }

// painted textures
function plasterTex({ base = '#f6f1e8', seed = 8 } = {}) {
  return K.paint(THREE, 512, 512, (x, hx, w, h) => { const r = rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, ['rgb(40,40,80)', 'rgb(255,255,255)'], 0.012, 0.03, 20, 70);
    for (let i = 0; i < 3000; i++) { hx.fillStyle = `rgba(${r() < 0.5 ? '255,0,0' : '0,0,0'},.12)`; hx.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.7 });
}
// carpet tiles (0.6 m tiles, alternating pile), 2.4 m repeat
function carpetTex(a = '#3462b0', b = '#2c58a2') { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(41), s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = (i + j) % 2; x.fillStyle = v ? a : b; x.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 14; k++) { x.fillStyle = v ? 'rgba(140,180,255,.2)' : 'rgba(10,30,90,.22)'; if (v) x.fillRect(i * s + k * s / 14, j * s, 3, s); else x.fillRect(i * s, j * s + k * s / 14, s, 3); }
    hx.fillStyle = '#5a5a5a'; hx.fillRect(i * s, j * s, s, 2); hx.fillRect(i * s, j * s, 2, s); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,40,.13)' : 'rgba(200,220,255,.12)'; x.fillRect(r() * W, r() * H, 2, 2); hx.fillStyle = r() < 0.5 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(r() * W, r() * H, 2, 2); } }, { strength: 0.8 }); }
function raisedTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const s = W / 4;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#c8d0dc' : '#bcc6d4'; x.fillRect(i * s, j * s, s, s);
    if ((i === 1 && j === 2) || (i === 3 && j === 0)) { x.fillStyle = '#9aa6b8'; x.fillRect(i * s + 12, j * s + 12, s - 24, s - 24); for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { x.fillStyle = '#4a5262'; x.beginPath(); x.arc(i * s + 20 + a * 9.6, j * s + 20 + b * 9.6, 2.6, 0, 7); x.fill(); } }
    x.strokeStyle = '#6a7282'; x.lineWidth = 3; x.strokeRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); hx.fillStyle = '#202020'; hx.fillRect(i * s, j * s, s, 3); hx.fillRect(i * s, j * s, 3, s); } }, { strength: 1.0 }); }
function ceilTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(77), s = W / 4; x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(120,120,130,.15)'; x.fillRect(r() * W, r() * H, 2, 2); }
  x.fillStyle = '#c0c4cc'; for (let i = 0; i <= 4; i++) { x.fillRect(i * s - 4, 0, 8, H); x.fillRect(0, i * s - 4, W, 8); hx.fillStyle = '#ffffff'; hx.fillRect(i * s - 4, 0, 8, H); hx.fillRect(0, i * s - 4, W, 8); } }, { strength: 0.6 }); }
// red brick (for the rooftops outside), 1 m repeat
function brickTex() { return K.paint(THREE, 512, 512, (x, hx, W, H) => { const r = rng(55); x.fillStyle = '#e8dccc'; x.fillRect(0, 0, W, H); hx.fillStyle = '#000'; hx.fillRect(0, 0, W, H);
  const bh = W / 14, bw = W / 4; for (let j = 0; j < 14; j++) for (let i = -1; i < 5; i++) { const xx = i * bw + (j % 2 ? bw / 2 : 0); x.fillStyle = ['#b84a32', '#c4573a', '#a8442e', '#cc6644'][Math.floor(r() * 4)]; x.fillRect(xx + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#c8c8c8'; hx.fillRect(xx + 3, j * bh + 3, bw - 6, bh - 6); } }, { strength: 1.2 }); }

// extra props
function takeawayCup(p, x, y, z, sleeve = '#b81f3a', ry = 0) { const g = grp(p, x, y, z, ry); cyl(0.042, 0.032, 0.14, std('#ffffff', { roughness: 0.5 }), 0, 0.07, 0, g, 18); cyl(0.044, 0.04, 0.05, std(sleeve, { roughness: 0.7 }), 0, 0.075, 0, g, 18);
  cyl(0.046, 0.046, 0.016, std('#2a2c34', { roughness: 0.4 }), 0, 0.148, 0, g, 18); cyl(0.03, 0.04, 0.012, std('#2a2c34', { roughness: 0.4 }), 0, 0.161, 0, g, 18); return g; }
function headset(p, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry), m = std('#22242c', { roughness: 0.4 }); const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 6, 20, Math.PI), m), 0, 0.02, 0, g); band.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) cyl(0.035, 0.035, 0.025, m, s * 0.08, 0.015, 0, g, 14); return g; }
function stickyNote(p, x, y, z, ry, col = '#ffe14a', rz = 0) { const n = plane(0.07, 0.07, std(col, { roughness: 0.8, side: THREE.DoubleSide }), x, y, z, p, ry); n.rotation.z = rz; n.userData.noInk = true; return n; }

// ===================================================================================================================
// NETWORK OPERATIONS ROOM. x -3.5..3.5, z -3..3, ceiling 3.0. Video wall on z = -3 (facing +z).
// ===================================================================================================================
export function buildNet(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'net'; const U = g.userData, Ht = 3.0, P = Math.PI;
  const X0 = -3.5, X1 = 3.5, Z0 = -3, Z1 = 3;
  const T = { back: plasterTex({ base: '#24788a', seed: 901 }), sand: plasterTex({ base: '#d9ac6c', seed: 902 }), crim: plasterTex({ base: '#5e702c', seed: 903 }), srv: plasterTex({ base: '#34405a', seed: 904 }),
    carpet: carpetTex(), raised: raisedTex(), ceil: ceilTex(), brick: brickTex() };
  const white = std('#fbf8f2', { roughness: 0.45 }), blk = std('#1c1e26', { roughness: 0.4 }), alu = std('#3a4456', { roughness: 0.35, metalness: 0.5 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  const gold = std(GOLD, { metalness: 0.55, roughness: 0.3 }), crim = std(CRIM, { roughness: 0.45 }), navy = std(NAVY, { roughness: 0.45 });
  const oak = texM(K.planks(THREE, { base: '#c98a50', n: 6, seed: 912, nails: false, butt: false }), { roughness: 0.45 });

  // ---- shell
  tbox(7.4, 0.2, 6.4, T.carpet, 2.4, 0, -0.1, 0, g, { roughness: 0.95 });
  tbox(1.0, 0.012, 4.1, T.raised, 2.4, 3.0, 0.006, -0.95, g, { roughness: 0.55 });
  tbox(7.4, Ht + 0.2, 0.2, T.back, 2.4, 0, Ht / 2, Z0 - 0.1, g);                                    // back wall (teal)
  // window wall x = -3.5 (sand) with the window opening z -2.45..2.05, y 0.95..2.45
  const WZ0 = -2.45, WZ1 = 2.05, WY0 = 0.95, WY1 = 2.45;
  for (const [z0, z1, y0, y1] of [[Z0 - 0.2, Z1 + 0.2, -0.1, WY0], [Z0 - 0.2, Z1 + 0.2, WY1, Ht + 0.1], [Z0 - 0.2, WZ0, WY0, WY1], [WZ1, Z1 + 0.2, WY0, WY1]]) tbox(0.2, y1 - y0, z1 - z0, T.sand, 2.4, X0 - 0.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(0.2, Ht + 0.2, 6.4, T.srv, 2.4, X1 + 0.1, Ht / 2, 0, g);                                       // x = +3.5 (server side, slate)
  // front wall z = +3 (olive) with the door opening x 1.4..2.36, y 0..2.2
  const DX0 = 1.4, DX1 = 2.36, DH = 2.2;
  for (const [x0, x1, y0, y1] of [[X0 - 0.2, DX0, -0.1, Ht + 0.1], [DX1, X1 + 0.2, -0.1, Ht + 0.1], [DX0, DX1, DH, Ht + 0.1]]) tbox(x1 - x0, y1 - y0, 0.2, T.crim, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, Z1 + 0.1, g);
  tbox(7.4, 0.2, 6.4, T.ceil, 2.4, 0, Ht + 0.1, 0, g, { roughness: 1, emissive: '#fbf6ec', emissiveIntensity: 0.25 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // skirting and a chair rail on the olive wall
  for (const [w, d, x, z] of [[7, 0.03, 0, Z0 + 0.015], [0.03, 6, X0 + 0.015, 0], [0.03, 1.9, X1 - 0.015, 2.05], [DX0 - X0, 0.03, (X0 + DX0) / 2, Z1 - 0.015], [X1 - DX1, 0.03, (DX1 + X1) / 2, Z1 - 0.015]]) box(w, 0.1, d, white, x, 0.05, z, g, 0.006);
  box(DX0 - X0, 0.05, 0.03, white, (X0 + DX0) / 2, 0.92, Z1 - 0.015, g, 0.006);
  // ceiling: light panels, air vents, a sprinkler or two
  { const lp = glowMat('#fffaf0', 1.25), fr = std('#e8eaee', { roughness: 0.4 }), vent = std('#d8dce4', { roughness: 0.4, metalness: 0.2 });
    for (const [x, z] of [[-2.1, -1.8], [0.0, -1.8], [-2.1, 0.6], [0.0, 0.6], [1.7, 0.6], [-2.1, 2.3], [0.0, 2.3], [1.7, 2.3], [3.0, -1.0]]) { box(0.66, 0.03, 1.26, fr, x, Ht - 0.01, z, g, 0.004).castShadow = false; noInk(box(0.6, 0.012, 1.2, lp, x, Ht - 0.03, z, g, 0)).castShadow = false; }
    for (const [x, z] of [[1.7, -1.8], [-1.05, 1.5]]) { const v = box(0.56, 0.02, 0.56, vent, x, Ht - 0.012, z, g, 0.004); v.castShadow = false; for (let i = 0; i < 5; i++) noInk(box(0.46, 0.006, 0.03, std('#8a92a2'), x, Ht - 0.024, z - 0.2 + i * 0.1, g, 0)).castShadow = false; }
    for (const [x, z] of [[-1.05, -0.6], [1.0, -0.6], [-1.05, 2.9 - 1.4]]) { cyl(0.025, 0.025, 0.02, chrome, x, Ht - 0.012, z, g, 12).castShadow = false; } }

  // =============================== THE VIDEO WALL (hero) ===============================
  const VW = 2.56, VH = 1.44, VY = 1.88, VZ = Z0 + 0.115;
  { const VG = grp(g, 0, VY, Z0); box(VW + 0.12, VH + 0.12, 0.1, blk, 0, 0, 0.05, VG, 0.015);        // frame / mount
    box(VW + 0.16, 0.035, 0.11, alu, 0, VH / 2 + 0.075, 0.05, VG, 0.008); box(VW + 0.16, 0.035, 0.11, alu, 0, -VH / 2 - 0.075, 0.05, VG, 0.008);
    const wall = liveScreen(VW, VH, 1920, 1080, (x, W, H) => drawNetStatus(x, W, H, { k: 0 })); wall.mesh.position.set(0, 0, 0.115); VG.add(wall.mesh); U.wall = wall;
    const bz = std('#0c0e14', { roughness: 0.5 }); for (const u of [-VW / 6, VW / 6]) noInk(box(0.012, VH, 0.004, bz, u, 0, 0.118, VG, 0)).castShadow = false; noInk(box(VW, 0.012, 0.004, bz, 0, 0, 0.118, VG, 0)).castShadow = false;
    noInk(box(0.03, 0.008, 0.004, glowMat('#3aff8a', 1.4), VW / 2 - 0.05, -VH / 2 - 0.035, 0.105, VG, 0)).castShadow = false; }
  U.wallPt = (px, py) => [+((px / 1920 - 0.5) * VW).toFixed(3), +(VY + (0.5 - py / 1080) * VH).toFixed(3), +(Z0 + 0.115).toFixed(3)];
  // sign over the wall: ARMY NETWORK OPERATIONS (olive panel, gold stripes, a gold star, white lettering)
  { const SG = grp(g, 0, 2.8, Z0 + 0.02); box(2.9, 0.26, 0.04, std(OLIVE, { roughness: 0.45 }), 0, 0, 0.02, SG, 0.01);
    noInk(plane(2.86, 0.23, std('#ffffff', { map: canvasTex(2400, 192, (x, W, H) => { x.fillStyle = OLIVE; x.fillRect(0, 0, W, H); x.fillStyle = GOLD; x.fillRect(0, H - 16, W, 16); x.fillRect(0, 0, W, 8);
      star(x, 110, H / 2 - 4, 70, 0.42, GOLD); star(x, W - 110, H / 2 - 4, 70, 0.42, GOLD); ctext(x, 'ARMY NETWORK OPERATIONS', W / 2, H / 2 - 2, W * 0.78, 124, '#ffffff'); }), roughness: 0.5 }), 0, 0, 0.041, SG)); }
  // credenza under the wall: switch, conference phone, radio charger, coffee carafe and cups, binders
  { const CR = grp(g, 0, 0, Z0 + 0.27), cw = 3.0; box(cw, 0.74, 0.5, white, 0, 0.37, 0, CR, 0.015); box(cw + 0.04, 0.035, 0.54, oak, 0, 0.755, 0, CR, 0.008);
    for (let i = 0; i < 5; i++) { box(0.56, 0.6, 0.012, std(i === 2 ? CRIM : '#e6e8ee', { roughness: 0.4 }), -1.2 + i * 0.6, 0.38, 0.256, CR, 0.006); box(0.016, 0.16, 0.02, chrome, -1.2 + i * 0.6 + 0.22, 0.48, 0.268, CR, 0.005); }
    const top = 0.7725;
    { const SW = grp(CR, -1.05, top, -0.06); box(0.5, 0.09, 0.3, std('#2a3040', { roughness: 0.4, metalness: 0.3 }), 0, 0.045, 0, SW, 0.008);
      for (let j = 0; j < 12; j++) { noInk(box(0.026, 0.02, 0.004, std('#10141c'), -0.2 + j * 0.034, 0.05, 0.151, SW, 0)); noInk(box(0.008, 0.006, 0.004, glowMat(j % 3 ? '#3aff6a' : '#ffb21a', 1.6), -0.2 + j * 0.034, 0.072, 0.151, SW, 0)); }
      const cab = ['#1e6eff', '#ffd21e', '#3cc860', CRIM]; for (let j = 0; j < 4; j++) { const c = cyl(0.006, 0.006, 0.5, std(cab[j]), -0.15 + j * 0.06, -0.15, 0.16, SW, 6); c.rotation.x = 0.3; } }
    { const PH = grp(CR, -0.25, top, 0.02); const b = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.05, 3), std('#2a2c34', { roughness: 0.4 })), 0, 0.025, 0, PH); b.rotation.y = 0.3; noInk(cyl(0.03, 0.03, 0.004, glowMat('#3ab0ff', 1.4), 0, 0.052, 0, PH, 14)); }
    { const RD = grp(CR, 0.35, top, -0.05); box(0.16, 0.05, 0.12, blk, 0, 0.025, 0, RD, 0.01); noInk(box(0.012, 0.008, 0.004, glowMat('#3aff6a', 1.6), 0.05, 0.03, 0.061, RD, 0));
      const R1 = grp(RD, 0, 0.05, 0); box(0.065, 0.19, 0.04, std('#22242c', { roughness: 0.4 }), 0, 0.095, 0, R1, 0.012); cyl(0.008, 0.008, 0.14, blk, 0.02, 0.26, 0, R1, 6); noInk(box(0.045, 0.035, 0.004, glowMat('#ffb21a', 1.0), 0, 0.15, 0.021, R1, 0)); }
    { const CF = grp(CR, 0.95, top, -0.02); cyl(0.075, 0.075, 0.24, std('#c8ccd4', { metalness: 0.7, roughness: 0.25 }), 0, 0.12, 0, CF, 20); cyl(0.06, 0.075, 0.04, blk, 0, 0.26, 0, CF, 20); box(0.03, 0.12, 0.03, blk, 0.09, 0.14, 0, CF, 0.008);
      for (let i = 0; i < 4; i++) takeawayCup(CR, 0.62 + (i % 2) * 0.1, top, 0.1 + Math.floor(i / 2) * 0.1 - 0.05, i % 2 ? CRIM : '#1e6eff', i); }
    binders(CR, 1.18, top, -0.05, 0, 4, 921, 0.24); }

  // ---- back wall left: NETWORK ALERT screen; right: the NETWORK DEFENSE shield plaque and a clock
  { const AG = grp(g, -2.45, 1.72, Z0); box(1.08, 0.64, 0.06, blk, 0, 0, 0.03, AG, 0.015); const al = liveScreen(1.0, 0.5625, 1280, 720, drawAlert); al.mesh.position.set(0, 0, 0.062); AG.add(al.mesh); U.alert = al;
    box(0.3, 0.2, 0.04, alu, 0, 0, -0.0, AG, 0.01); }
  { const PL = grp(g, 1.98, 1.62, Z0 + 0.01); const sh = new THREE.Shape(), s = 0.3; sh.moveTo(-s, s * 0.95); sh.lineTo(s, s * 0.95); sh.lineTo(s, -s * 0.2); sh.quadraticCurveTo(s, -s * 0.8, 0, -s * 1.15); sh.quadraticCurveTo(-s, -s * 0.8, -s, -s * 0.2); sh.closePath();
    const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); add(new THREE.Mesh(sg, std('#7a5418', { roughness: 0.5 })), 0, 0, 0, PL);
    const ct = canvasTex(512, 600, (x, W, H) => { x.clearRect(0, 0, W, H); shield(x, W / 2, H * 0.46, W * 0.46); });
    noInk(plane(0.6, 0.703, std('#ffffff', { map: ct, transparent: true, roughness: 0.45 }), 0, -0.06, 0.054, PL));
    const nt = canvasTex(600, 120, (x, W, H) => { x.fillStyle = '#e0b04a'; x.fillRect(0, 0, W, H); ctext(x, 'NETWORK DEFENSE', W / 2, H / 2 + 2, W * 0.9, 64, '#2a1a08'); });
    box(0.62, 0.13, 0.03, std('#5a3a10', { roughness: 0.5 }), 0, -0.58, 0.015, PL, 0.01); noInk(plane(0.58, 0.11, std('#ffffff', { map: nt, metalness: 0.4, roughness: 0.35 }), 0, -0.58, 0.031, PL)); }
  { const CK = grp(g, 1.98, 2.62, Z0 + 0.005), R = 0.17; cyl(R + 0.025, R + 0.025, 0.05, crim, 0, 0, 0.025, CK, 40).rotation.x = P / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(R, 40), std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { const c = W / 2; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 12; i++) { x.save(); x.translate(c, c); x.rotate(i / 12 * P * 2); x.fillStyle = '#14161c'; x.fillRect(-4, -118, 8, i % 3 ? 16 : 26); x.restore(); }
      const hand = (a, L, w, col) => { x.save(); x.translate(c, c); x.rotate(a); x.fillStyle = col; x.fillRect(-w / 2, -L, w, L + 12); x.restore(); };
      hand((8 + 47 / 60) / 12 * P * 2, 62, 10, '#14161c'); hand(47 / 60 * P * 2, 92, 7, '#14161c'); hand(0.6, 100, 3, CRIM); x.fillStyle = CRIM; x.beginPath(); x.arc(c, c, 8, 0, 7); x.fill(); }), roughness: 0.4 })), 0, 0, 0.051, CK)); }

  // =============================== WINDOW (x = -3.5) and the view ===============================
  { const WG = grp(g, X0, 0, 0, P / 2), fm = std('#f2f0ea', { roughness: 0.35 }), wz = (z) => -z;   // local x runs along world -z
    const L0 = wz(WZ1), L1 = wz(WZ0), N = 6;
    box(L1 - L0, 0.07, 0.2, fm, (L0 + L1) / 2, WY0 + 0.035, 0, WG, 0.006); box(L1 - L0, 0.07, 0.2, fm, (L0 + L1) / 2, WY1 - 0.035, 0, WG, 0.006);
    for (let i = 0; i <= N; i++) box(0.07, WY1 - WY0, 0.16, fm, L0 + i * (L1 - L0) / N, (WY0 + WY1) / 2, 0, WG, 0.008);
    for (let i = 0; i < N; i++) box((L1 - L0) / N - 0.06, 0.035, 0.06, fm, L0 + (i + 0.5) * (L1 - L0) / N, WY0 + (WY1 - WY0) * 0.58, 0, WG, 0.004);   // transom bars
    box(L1 - L0 + 0.16, 0.045, 0.3, white, (L0 + L1) / 2, WY0 - 0.02, 0.12, WG, 0.012);   // deep sill
    // blinds pulled most of the way up (stacked slats) with pull cords
    for (let i = 0; i < 3; i++) { const cx = L0 + (i + 0.5) * (L1 - L0) / 3; box((L1 - L0) / 3 - 0.06, 0.18, 0.05, std('#f6f2e6', { roughness: 0.6 }), cx, WY1 - 0.14, 0.08, WG, 0.01); cyl(0.004, 0.004, 0.55, std('#e8e8e8'), cx + 0.6, WY1 - 0.5, 0.11, WG, 4); }
    const gl = new THREE.MeshStandardMaterial({ color: '#d8eeff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.1, depthWrite: false }); const gp = plane(L1 - L0, WY1 - WY0, gl, (L0 + L1) / 2, (WY0 + WY1) / 2, -0.04, WG); gp.castShadow = false; gp.userData.noInk = true;
    // sill dressing: a plant, a stack of manuals, a souvenir snow globe of a white dome
    snakePlant(WG, L0 + 0.5, 0.06, 0.5, '#f4b81e', 931, WY0); binders(WG, L1 - 0.9, WY0, 0.1, 0, 3, 932, 0.22);
    { const SGL = grp(WG, L0 + 1.9, WY0, 0.12); cyl(0.05, 0.06, 0.04, std('#7a4a2a', { roughness: 0.5 }), 0, 0.02, 0, SGL, 16); const glb = sph(0.055, new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }), 0, 0.09, 0, SGL, 18, 12); glb.castShadow = false; glb.userData.noInk = true; noInk(box(0.04, 0.012, 0.03, std('#f4f2ec'), 0, 0.066, 0, SGL, 0.003)); noInk(sph(0.014, std('#f4f2ec'), 0, 0.078, 0, SGL, 12, 8)); }
    // old cast-iron radiator under the window (painted ivory), valve and pipe
    { const RA = grp(WG, (L0 + L1) / 2 - 0.9, 0, 0.16), rm = std('#ece4d0', { roughness: 0.5, metalness: 0.2 }); for (let i = 0; i < 16; i++) box(0.055, 0.66, 0.16, rm, -0.5 + i * 0.066, 0.43, 0, RA, 0.025);
      box(1.08, 0.05, 0.12, rm, 0, 0.1, 0, RA, 0.01); box(1.08, 0.05, 0.12, rm, 0, 0.75, 0, RA, 0.01); for (const s of [-1, 1]) box(0.05, 0.1, 0.1, rm, s * 0.5, 0.05, 0, RA, 0.01);
      cyl(0.022, 0.022, 0.3, chrome, 0.6, 0.15, 0, RA, 10); const vv = cyl(0.04, 0.04, 0.02, crim, 0.6, 0.32, 0, RA, 12); vv.rotation.x = P / 2; } }
  // outside: a stone sill ledge, a lower brick building with a grey slate pitched roof and chimneys, and the painted view
  const OUT = grp(g); { const snow = std('#8a8a98', { roughness: 0.7 });   // (017's snow layers, now slate grey)
    box(0.3, 0.08, 4.7, std('#d8c8b0', { roughness: 0.8 }), X0 - 0.35, WY0 - 0.06, -0.2, OUT, 0.01); box(0.28, 0.05, 4.6, std('#e0d4c0', { roughness: 0.8 }), X0 - 0.35, WY0 + 0.0, -0.2, OUT, 0.02);
    const bm = texM(T.brick, { roughness: 0.85 }); const BW = grp(OUT, -8.5, 0, -0.5); add(new THREE.Mesh(new THREE.BoxGeometry(6, 4, 9), bm), 0, -2.75, 0, BW);
    for (const s of [-1, 1]) { const rf = box(3.35, 0.12, 9.3, std('#5a6a7a', { roughness: 0.6 }), s * 1.5, 0.05, 0, BW, 0.02); rf.rotation.z = s * -0.5; const sn = box(3.3, 0.08, 9.32, snow, s * 1.5 + s * -0.03, 0.13, 0, BW, 0.03); sn.rotation.z = s * -0.5; }
    for (const z of [-3.2, 1.8]) { box(0.5, 1.3, 0.7, bm, 1.6, 0.4, z, BW, 0.02); box(0.6, 0.1, 0.8, std('#d8d0c4'), 1.6, 1.08, z, BW, 0.01); box(0.52, 0.06, 0.72, snow, 1.6, 1.15, z, BW, 0.02); for (const dz of [-0.15, 0.15]) cyl(0.07, 0.07, 0.25, std('#c8583a', { roughness: 0.7 }), 1.6, 1.27, z + dz, BW, 10); }
    BW.traverse(m => { m.castShadow = false; }); }
  const ARC = 2.4, view = liveScreen(1, 1, 4096, 1565, (x, W, H) => drawDCView(x, W, H, 9)); view.mesh.material.toneMapped = true; view.mesh.material.side = THREE.BackSide;
  view.mesh.geometry.dispose(); view.mesh.geometry = new THREE.CylinderGeometry(32, 32, 34, 72, 1, true, Math.PI - ARC / 2, ARC);
  view.tex.wrapS = THREE.RepeatWrapping; view.tex.repeat.x = -1; view.tex.offset.x = 1; view.mesh.position.set(0, 3, 0); view.mesh.rotation.y = P / 2; g.add(view.mesh); U.windowBg = view;

  // =============================== THE DESKS ===============================
  U.desk = []; const DESKX = [-2.1, -0.55, 1.0], DZ = 1.1, chairCols = [NAVY, CRIM, '#1fa3a0'];
  DESKX.forEach((dx, i) => { const DD = desk(g, dx, DZ, 0, 1.36, 0.76, '#f4efe4', '#9aa2b2', ['#1e6eff', CRIM, '#1fa3a0'][i]);
    const pair = [-1, 1].map((s) => { const m = monitor(DD, s * 0.3, 0.74, -0.17 + 0.02, -s * 0.14, 0.56, 0.35, 800, 500, (x, W, H) => drawDesk(x, W, H, { i: i * 2 + (s > 0 ? 1 : 0), mode: [['graph', 'term'], ['status', 'term'], ['mail', 'graph']][i][s > 0 ? 1 : 0] }), { lift: 0.06 }); return m; });
    U.desk.push(pair);
    keyboard(DD, -0.02, 0.74, 0.14); mouse(DD, 0.3, 0.74, 0.16, '#e6dcc0', ['#1e6eff', CRIM, '#1fa3a0'][i]);
    if (i !== 1) deskPhone(DD, i === 0 ? -0.52 : 0.52, 0.74, 0.05, i === 0 ? 0.3 : -0.3); else headset(DD, -0.5, 0.74, 0.1, 0.4);
    takeawayCup(DD, i === 2 ? -0.5 : 0.52, 0.74, 0.24, [CRIM, '#1e6eff', '#3cc860'][i], i); if (i !== 1) mug(DD, i === 0 ? -0.36 : 0.36, 0.74, 0.27, ['#ffd21e', '', '#ffffff'][i], i);
    papers(DD, i === 1 ? 0.5 : -0.12, 0.74, i === 1 ? 0.0 : 0.3, 0.25 - i * 0.2, 3 + i, 940 + i);
    stickyNote(DD, -0.3 - 0.27, 1.02, -0.135, 0.14, ['#ffe14a', '#ff8ab0', '#8ae0ff'][i], 0.1); stickyNote(DD, 0.3 + 0.28, 1.1, -0.135, -0.14, '#ffe14a', -0.12);
    lowChair(g, dx + (i === 1 ? 0 : (i === 0 ? 0.12 : -0.1)), DZ + 0.78, P + (i === 1 ? 0 : (i === 0 ? -0.25 : 0.3)), chairCols[i]); });
  // the analyst's desk: a yellow note pad on the left desk
  { const NP = grp(g, -2.55, 0.74, 1.3, 0.3); box(0.15, 0.01, 0.21, std('#ffe14a', { roughness: 0.8 }), 0, 0.005, 0, NP, 0.003); for (let j = 0; j < 6; j++) noInk(box(0.11, 0.002, 0.004, std('#7a8aa8'), 0, 0.011, -0.07 + j * 0.03, NP, 0)); }
  // floor power/data boxes and cable bundles under the desks
  for (const dx of DESKX) { box(0.2, 0.05, 0.2, std('#8a92a2', { metalness: 0.4, roughness: 0.4 }), dx + 0.4, 0.025, DZ - 0.2, g, 0.01); const cb = cyl(0.025, 0.025, 0.7, blk, dx + 0.4, 0.38, DZ - 0.3, g, 8); cb.rotation.x = 0.05; }

  // =============================== SERVER ROOM behind glass (x = 2.5) ===============================
  const GX = 2.5, GZ0 = Z0, GZ1 = 1.1;
  const glassT = canvasTex(256, 768, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(190,228,255,.18)'; c.fillRect(0, 0, W, H);
    const eg = c.createLinearGradient(0, 0, W, 0); eg.addColorStop(0, 'rgba(90,170,220,.35)'); eg.addColorStop(0.06, 'rgba(90,170,220,0)'); eg.addColorStop(0.94, 'rgba(90,170,220,0)'); eg.addColorStop(1, 'rgba(90,170,220,.35)'); c.fillStyle = eg; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * 0.3, H * 0.3); c.rotate(-0.5); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-12, -500, 26, 1000); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(30, -500, 9, 1000); c.restore();
    const y0 = H * (1 - 1.5 / 3), y1 = H * (1 - 1.25 / 3); c.fillStyle = 'rgba(240,248,255,.6)'; c.fillRect(0, y0, W, y1 - y0); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(8 + i * 16 + (j % 2) * 8, y0 + 10 + j * 15, 4, 0, 7); c.fill(); } });
  const glassM = new THREE.MeshStandardMaterial({ map: glassT, color: '#ffffff', roughness: 0.05, metalness: 0.15, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.6 });
  { const SG = grp(g, GX, 0, 0, -P / 2), xs = [-3.0, -2.0, -1.0, 0.0, 1.1];   // local x = +z (posts at world z -3 .. 1.1)
    box(4.16, 0.08, 0.1, alu, -0.95, 0.04, 0, SG, 0.006); box(4.16, 0.08, 0.1, alu, -0.95, Ht - 0.04, 0, SG, 0.006);
    for (const x of xs) box(0.07, Ht, 0.1, alu, x, Ht / 2, 0, SG, 0.008);
    for (let i = 0; i < xs.length - 1; i++) { const a = xs[i] + 0.035, b = xs[i + 1] - 0.035; const m = plane(b - a, Ht - 0.16, glassM, (a + b) / 2, Ht / 2, 0, SG); m.castShadow = m.receiveShadow = false; m.userData.noInk = true; m.renderOrder = 2;
      const uv = m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (uv.getY(k) * (Ht - 0.16) + 0.08) / 3); }
    // DATA CENTER lettering on the frosted band
    const lt = canvasTex(1200, 120, (x, W, H) => { x.clearRect(0, 0, W, H); ctext(x, 'DATA CENTER  -  AUTHORISED ACCESS ONLY', W / 2, H / 2, W * 0.95, 64, '#16264e'); });
    noInk(plane(1.9, 0.19, new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.4, depthWrite: false }), -0.95, 1.375, 0.012, SG)).castShadow = false; }
  // the rack row (fronts face -x toward the room), cable tray above, blue strip light
  const LEDS = []; { const rm = std('#22252e', { roughness: 0.4, metalness: 0.3 }), PAL = ['#3aff6a', '#3ab0ff', '#ffb21a', '#3aff6a', '#3ab0ff'];
    const ledMats = PAL.map((c, j) => { const m = glowMat(c, 1.8); LEDS.push({ m, ph: j * 1.3, sp: 0.9 + j * 0.23 }); return m; });
    [-2.55, -1.92, -1.29, -0.66].forEach((z, ri) => { const RK = grp(g, 3.05, 0, z, -P / 2); box(0.6, 2.1, 0.86, rm, 0, 1.05, 0, RK, 0.015);
      for (let i = 0; i < 10; i++) { const y = 0.22 + i * 0.18, c = (i + ri) % 3 === 1 ? '#3a3e4a' : '#2c303a'; box(0.52, 0.14, 0.02, std(c, { roughness: 0.4, metalness: 0.4 }), 0, y, 0.44, RK, 0.006);
        for (let j = 0; j < 4; j++) noInk(box(0.018, 0.012, 0.006, ledMats[(i + j + ri) % 5], -0.2 + j * 0.03, y + 0.03, 0.453, RK, 0)).castShadow = false;
        for (let j = 0; j < 8; j++) noInk(box(0.024, 0.05, 0.004, std('#12141a'), 0.0 + j * 0.028, y, 0.452, RK, 0)); }
      for (const s of [-1, 1]) box(0.025, 2.0, 0.03, chrome, s * 0.28, 1.05, 0.45, RK, 0.006);
      noInk(plane(0.3, 0.07, std('#ffffff', { map: canvasTex(300, 70, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); ctext(x, 'RACK  0' + (ri + 1), W / 2, H / 2, W * 0.9, 44, '#16264e'); }) }), 0, 2.03, 0.432, RK)); });
    // cable tray with coloured cables
    { const CT = grp(g, 3.05, 2.55, -1.6); box(0.4, 0.03, 2.6, alu, 0, 0, 0, CT, 0.006); for (const s of [-1, 1]) box(0.02, 0.08, 2.6, alu, s * 0.2, 0.04, 0, CT, 0.004);
      ['#1e6eff', '#ffd21e', '#3cc860', CRIM, '#ff8a2a'].forEach((c, j) => noInk(cyl(0.018, 0.018, 2.56, std(c, { roughness: 0.5 }), -0.12 + j * 0.06, 0.035, 0, CT, 8)).rotation.x = P / 2);
      for (const z of [-1.2, 0, 1.2]) cyl(0.008, 0.008, 0.42, chrome, 0, 0.22, z, CT, 6); }
    noInk(box(0.04, 0.02, 4.0, glowMat('#5ad0ff', 2.0), 2.62, 2.92, -0.95, g, 0)).castShadow = false;
    // a cooling unit at the end of the row and a fire extinguisher
    { const AC = grp(g, 3.15, 0, 0.55, -P / 2); box(0.62, 1.9, 0.7, std('#e8ecf2', { roughness: 0.4 }), 0, 0.95, 0, AC, 0.015); for (let j = 0; j < 9; j++) box(0.5, 0.02, 0.01, std('#8a92a2'), 0, 0.4 + j * 0.06, 0.355, AC, 0.003);
      noInk(box(0.16, 0.08, 0.006, glowMat('#3ab0ff', 1.2), 0, 1.5, 0.356, AC, 0)); } }
  U.tick = (t) => LEDS.forEach(({ m, ph, sp }) => { m.emissiveIntensity = m.userData.glowK * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * sp + ph))); });

  // =============================== FRONT WALL: whiteboard, door, printer, coat stand ===============================
  { const WB = grp(g, -1.55, 1.5, Z1, P); box(2.1, 1.2, 0.04, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.02, WB, 0.012);
    const wb = liveScreen(2.0, 1.1, 2000, 1100, drawWhiteboard, true); wb.mesh.position.set(0, 0, 0.045); WB.add(wb.mesh); U.whiteboard = wb;
    box(1.6, 0.03, 0.08, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, -0.6, 0.05, WB, 0.008);
    ['#141414', '#d0182e', '#16306e', '#0a7a3a'].forEach((c, j) => { const mk = cyl(0.01, 0.01, 0.13, std(c, { roughness: 0.4 }), -0.5 + j * 0.06, -0.57, 0.06, WB, 8); mk.rotation.z = P / 2; });
    box(0.12, 0.04, 0.05, std('#2a2c34'), 0.4, -0.56, 0.06, WB, 0.01); }
  // door (wood, a narrow glass vision panel, a lever handle) hinged at x DX0, swinging into the room
  { const DR = grp(g, DX0, 0, Z1 - 0.04); U.door = DR; const dw = DX1 - DX0 - 0.04, dm = std('#b8783e', { roughness: 0.5 });
    box(dw, DH - 0.02, 0.05, dm, dw / 2 + 0.02, (DH - 0.02) / 2, 0, DR, 0.01);
    for (const y of [0.55, 1.75]) noInk(box(dw - 0.18, 0.012, 0.012, std('#9a6230'), dw / 2 + 0.02, y, -0.028, DR, 0));
    noInk(plane(0.16, 0.7, new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, side: THREE.DoubleSide }), dw - 0.18, 1.45, -0.03, DR));
    const lever = grp(DR, dw - 0.06, 1.02, -0.05); cyl(0.03, 0.03, 0.02, chrome, 0, 0, 0, lever, 12).rotation.x = P / 2; box(0.13, 0.022, 0.022, chrome, -0.06, 0, -0.02, lever, 0.008);
    const sign = canvasTex(500, 200, (x, W, H) => { x.fillStyle = NAVY; x.fillRect(0, 0, W, H); x.fillStyle = GOLD; x.fillRect(0, H - 20, W, 20); ctext(x, 'NETWORK', W / 2, 62, W * 0.86, 64, '#ffffff'); ctext(x, 'OPERATIONS', W / 2, 132, W * 0.86, 56, GOLD); });
    noInk(plane(0.34, 0.136, std('#ffffff', { map: sign, roughness: 0.45 }), dw / 2 + 0.02 - 0.1, 1.5, -0.028, DR, P));
    U.doorOpen = (k) => { DR.rotation.y = Math.max(0, Math.min(1, k)) * 1.66; };
    // frame
    box(0.06, DH + 0.06, 0.24, white, DX0 - 0.03, DH / 2, Z1, g, 0.008); box(0.06, DH + 0.06, 0.24, white, DX1 + 0.03, DH / 2, Z1, g, 0.008); box(DX1 - DX0 + 0.12, 0.06, 0.24, white, (DX0 + DX1) / 2, DH + 0.03, Z1, g, 0.008);
    // corridor beyond the door: a bright pale wall
    noInk(plane(2.0, Ht, std('#e8dcc4', { roughness: 0.8 }), (DX0 + DX1) / 2, Ht / 2, Z1 + 1.2, g, P)).castShadow = false;
    // badge reader and an exit sign
    { const BR = grp(g, DX0 - 0.17, 1.2, Z1 - 0.02, P); box(0.08, 0.13, 0.03, blk, 0, 0, 0, BR, 0.01); noInk(box(0.016, 0.01, 0.006, glowMat('#3aff6a', 2.0), 0, -0.04, 0.016, BR, 0)); }
    { const EX = grp(g, (DX0 + DX1) / 2, DH + 0.24, Z1 - 0.04, P); box(0.36, 0.16, 0.05, white, 0, 0, 0, EX, 0.01); noInk(plane(0.32, 0.12, new THREE.MeshBasicMaterial({ map: canvasTex(320, 120, (x, W, H) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); ctext(x, 'EXIT', W / 2, H / 2 + 3, W * 0.8, 84, '#e8263a'); }), toneMapped: false }), 0, 0, 0.026, EX)); } }
  // printer on a low cabinet in the front-right corner, a paper box and a coat stand with a crimson scarf
  { const PC = grp(g, 3.0, 0, 2.55, P); box(0.7, 0.62, 0.5, std('#e6e8ee', { roughness: 0.4 }), 0, 0.31, 0, PC, 0.012); for (const s of [-1, 1]) box(0.32, 0.54, 0.012, std('#d8dce4', { roughness: 0.4 }), s * 0.17, 0.31, 0.256, PC, 0.005);
    const pr = grp(PC, 0, 0.62, 0); box(0.56, 0.36, 0.46, std('#f4f6f8', { roughness: 0.4 }), 0, 0.18, 0, pr, 0.025); box(0.5, 0.05, 0.42, std('#3a3e4a', { roughness: 0.4 }), 0, 0.385, 0, pr, 0.01);
    box(0.4, 0.1, 0.02, std('#d8dce4'), 0, 0.12, 0.235, pr, 0.006); noInk(box(0.14, 0.07, 0.006, glowMat('#3ab0ff', 1.3), 0.18, 0.3, 0.233, pr, 0)); noInk(box(0.025, 0.012, 0.006, glowMat('#3aff6a', 1.8), 0.18, 0.25, 0.233, pr, 0));
    const sh = box(0.21, 0.004, 0.24, std('#fbfbf6'), 0, 0.22, 0.32, pr, 0); sh.rotation.x = 0.2; sh.userData.noInk = true; box(0.32, 0.02, 0.2, std('#3a3e4a'), 0, 0.2, 0.3, pr, 0.006);
    box(0.4, 0.26, 0.3, std('#c8a878', { roughness: 0.8 }), -0.6, 0.13, 0.05, PC, 0.01); }
  { const CS = grp(g, 2.75, 0, 1.75), cm = std('#3a2a1e', { roughness: 0.5 }); cyl(0.2, 0.22, 0.03, cm, 0, 0.015, 0, CS, 20); cyl(0.02, 0.02, 1.8, cm, 0, 0.9, 0, CS, 10); for (let i = 0; i < 4; i++) { const hk = cyl(0.012, 0.012, 0.18, cm, Math.cos(i * P / 2) * 0.07, 1.72, Math.sin(i * P / 2) * 0.07, CS, 6); hk.rotation.set(Math.sin(i * P / 2) * 0.8, 0, -Math.cos(i * P / 2) * 0.8); }
    // an olive field jacket (simple hanging shape) and a crimson scarf
    const jk = box(0.42, 0.62, 0.16, std(OLIVE2, { roughness: 0.8 }), 0.0, 1.3, 0.12, CS, 0.06); jk.rotation.x = 0.05; noInk(box(0.07, 0.08, 0.005, gold, 0.1, 1.48, 0.205, CS, 0.004));
    const sc = box(0.12, 0.7, 0.03, crim, -0.12, 1.32, -0.08, CS, 0.02); sc.rotation.z = 0.1; for (let j = 0; j < 3; j++) noInk(box(0.12, 0.03, 0.032, std('#f4b81e'), -0.12 + 0.03 * Math.sin(0.1), 1.05 + j * 0.06, -0.08, CS, 0)); }
  // tall plant by the window and a small cart with a projector-less laptop stack
  leafyPlant(g, -3.05, -2.6, 0.85, CRIM, 961, '#3aa84a');
  { const FC = grp(g, -3.15, 0, 2.6, P / 2); box(0.46, 1.1, 0.6, std('#1fa3a0', { roughness: 0.4, metalness: 0.2 }), 0, 0.55, 0, FC, 0.012);
    for (let k = 0; k < 3; k++) { box(0.42, 0.32, 0.012, std('#3ab8b4', { roughness: 0.35, metalness: 0.2 }), 0, 0.2 + k * 0.35, 0.302, FC, 0.006); box(0.14, 0.02, 0.025, chrome, 0, 0.3 + k * 0.35, 0.31, FC, 0.006); noInk(box(0.08, 0.035, 0.004, std('#fbfaf4'), 0, 0.33 + k * 0.35, 0.31, FC, 0)); }
    binders(FC, -0.2, 1.1, -0.05, 0, 4, 962, 0.26); mug(FC, 0.15, 1.1, 0.1, '#f4b81e', 1); }

  // ---- lights: autumn daylight through the window, ceiling panels, the video wall's cool glow on the people
  for (const [x, z] of [[-2.9, -1.2], [-2.9, 1.0]]) pointLight(set, '#ffe6bc', 1.1, 5.5, x, 1.8, z, g, 'fixed');
  for (const [x, z, k] of [[-2.1, 0.6, 0.8], [0.0, 0.6, 0.9], [1.7, 0.6, 0.7], [-2.1, 2.3, 0.6], [0.0, 2.3, 0.6], [-1.0, -1.8, 0.8]]) pointLight(set, '#fff4e4', k, 5.5, x, 2.6, z, g, 'fixed');
  pointLight(set, '#bcd6ff', 1.2, 4.2, 0, 1.9, -2.3, g, 'fixed');      // video wall glow on the standing people
  pointLight(set, '#cfe2ff', 0.35, 1.6, -0.55, 1.15, 1.3, g, 'fixed');  // the analyst's monitors on his face
  pointLight(set, '#5ad0ff', 0.9, 3.5, 3.0, 2.2, -1.2, g, 'fixed');    // server room blue
  pointLight(set, '#ffe8c8', 0.7, 40, -9, 4, 0, g, 'fixed');           // sun fill on the rooftops outside
  ink(g, 0.009); view.mesh.userData.noInk = true;

  // ---- anchors (set-local) and cams
  g.updateMatrixWorld(true); const wp = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); g.worldToLocal(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  const ST = [[-0.9, -1.35], [0.05, -1.6], [0.95, -1.85]].map(([x, z]) => [x, 0, z, face(x, z, x * 0.6, Z0)]);
  U.anchors = { seatH: 0.48,
    techSeat: [-0.55, 0, 1.88, P], techSeatTop: [-0.55, 0.48, 1.88, P], deskSeats: [[-2.1, 0, 1.88, P], [-0.55, 0, 1.88, P], [1.0, 0, 1.88, P]],
    stand: ST, fbi: ST[0], police: ST[1], itLead: ST[2],
    pointAt: [-1.62, 0, -2.25, face(-1.62, -2.25, -0.9, Z0)], pointTarget: U.wallPt(640, 690),
    door: [1.88, 0, 2.45, P], doorOut: [1.88, 0, 3.6, P], doorHinge: [DX0, 0, Z1], whiteboardSpot: [-0.35, 0, 2.3, face(-0.35, 2.3, -1.55, Z1)], printer: [3.0, 0, 1.95, P], window: [-2.95, 0, 0.0, -P / 2],
    wallCentre: [0, VY, Z0 + 0.115], wallSize: [VW, VH], hitRow: U.wallPt(960, 684), hitTag: U.wallPt(963, 816), whiteboard: wp(U.whiteboard.mesh), alert: wp(U.alert.mesh),
    deskScreens: U.desk.map(p => p.map(s => wp(s.mesh))) };
  U.cams = {
    wide: { p: [1.95, 2.05, 2.7], l: [-0.45, 1.4, -2.4], fov: 64 },          // back corner toward the video wall: analyst, standing group, window
    wall: { p: [0, 1.88, 1.5], l: [0, 1.88, -2.9], fov: 60 },              // INSERT: video wall fills the frame width (hide the standing people)
    wallClose: { p: [0.0, 1.66, -0.75], l: [0.0, 1.66, -2.9], fov: 42 },      // INSERT: the hit row's USER field and the EXAM tag (middle-bottom panel)
    faces: { p: [1.78, 1.68, -2.72], l: [-0.35, 1.5, -1.25], fov: 60 },        // the three standing faces lit by the wall, from beside it
    tech: { p: [-0.45, 1.55, 0.3], l: [-0.55, 1.12, 1.88], fov: 46 },         // the analyst's face over his monitors
    whiteboard: { p: [-1.55, 1.55, -0.4], l: [-1.55, 1.45, 2.95], fov: 54 },    // the whiteboard (desk-row chairs at the bottom)
  };
  return g; }
