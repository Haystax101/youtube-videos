// Sets for dark story 024 "Slot phone" (007 courthouse family, sticky look; reskinned from 023's sets_room.js): the St. Petersburg
// LAB where the crew cracked old slot machines' number generators, a winter night, staged bright (buildRoom = buildLab).
// Hero widescreen U.monitor (= U.screen) is drawn with drawLab (modes 'video' / 'calc' / 'send'); the laptop U.laptop (= U.screen2)
// with drawLaptop; the whiteboard U.board with drawLabBoard. Each builder adds one child Group to `set`; anchors live in that
// group's userData. Units metres, y up, floor y = 0. Character facing: anchors' ry assumes a character faces +z at ry = 0.
import * as K from '../../../prototypes/sticky-look/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addInk } from '../../../prototypes/smol-look/bighead.js';

let THREE; const rng = K.rng, shade = K.shade;
export const LIGHTS = [];   // { light, set, kind: 'lamp' | 'fixed', base }
export const GLOWS = [];    // emissive materials (userData.glowK)

// ---------------- helpers (as 007) ----------------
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
// a live screen: CanvasTexture on an unlit plane (toneMapped off so it reads crisp and bright)
function liveScreen(w, h, cw, chh, draw) { const canvas = document.createElement('canvas'); canvas.width = cw; canvas.height = chh; const ctx = canvas.getContext('2d'); draw(ctx, cw, chh);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); mesh.userData.noInk = true; mesh.userData.noCheck = true;
  return { canvas, ctx, tex, mesh }; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };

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
function doorTex(base = '#f4f2ec') {   // four-panel door
  return K.paint(THREE, 512, 1024, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
    for (const [X, Y, Wd, Ht] of [[70, 80, 160, 380], [282, 80, 160, 380], [70, 540, 160, 400], [282, 540, 160, 400]]) {
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 10; x.strokeRect(X, Y, Wd, Ht); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 4; x.strokeRect(X + 9, Y + 9, Wd - 18, Ht - 18);
      hx.fillStyle = '#505050'; hx.fillRect(X, Y, Wd, Ht); hx.fillStyle = '#707070'; hx.fillRect(X + 14, Y + 14, Wd - 28, Ht - 28); } }, { strength: 2.4 });
}
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
function fitText(x, s, cx, cy, maxW, px, col, weight = 800, fam = 'Poppins', align = 'center') { x.font = `${weight} ${px}px ${fam}`; const w = x.measureText(s).width; if (w > maxW) { px = px * maxW / w; x.font = `${weight} ${px}px ${fam}`; }
  x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, cx, cy); x.textAlign = 'left'; return px; }

// ---------------- screen art (the St. Petersburg lab) ----------------
// Every drawer lays out in a 1920 x 1080 space scaled to the canvas height and centred, so a 16:10 laptop or a 4:3 monitor
// crops the decorative edges only. All chunky content sits in the middle ~900 px (x 510..1410) for tight portrait inserts.
const MONO = '"DejaVu Sans Mono", monospace';
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const in1080 = (x, W, H, fn) => { const s = H / 1080; x.save(); x.translate((W - 1920 * s) / 2, 0); x.scale(s, s); fn(); x.restore(); };
// a slot-machine reel symbol centred at (cx, cy), size u (about the symbol height)
export function reelSymbol(x, kind, cx, cy, u) { x.save(); x.translate(cx, cy); x.lineJoin = 'round';
  if (kind === '7') { x.font = `800 ${u * 1.15}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = u * 0.12; x.strokeStyle = '#7a0a10'; x.strokeText('7', 0, u * 0.05); x.fillStyle = '#e8141e'; x.fillText('7', 0, u * 0.05); x.lineWidth = u * 0.04; x.strokeStyle = '#ffd23a'; x.strokeText('7', 0, u * 0.05); }
  else if (kind === 'BAR') { x.fillStyle = '#14141a'; rr(x, -u * 0.62, -u * 0.26, u * 1.24, u * 0.52, u * 0.08); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = u * 0.05; x.stroke();
    x.font = `800 ${u * 0.36}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.fillText('BAR', 0, u * 0.02); }
  else if (kind === 'cherry') { x.strokeStyle = '#2a8a2a'; x.lineWidth = u * 0.07; x.beginPath(); x.moveTo(-u * 0.2, u * 0.05); x.quadraticCurveTo(-u * 0.05, -u * 0.35, u * 0.15, -u * 0.42); x.moveTo(u * 0.22, u * 0.12); x.quadraticCurveTo(u * 0.18, -u * 0.2, u * 0.15, -u * 0.42); x.stroke();
    x.fillStyle = '#3ab83a'; x.beginPath(); x.ellipse(u * 0.28, -u * 0.42, u * 0.16, u * 0.07, -0.4, 0, 7); x.fill();
    for (const [a, b] of [[-0.22, 0.2], [0.24, 0.26]]) { x.fillStyle = '#c8101e'; x.beginPath(); x.arc(a * u, b * u, u * 0.2, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc((a - 0.07) * u, (b - 0.07) * u, u * 0.05, 0, 7); x.fill(); } }
  else if (kind === 'bell') { x.fillStyle = '#ffc21e'; x.strokeStyle = '#9a5a0a'; x.lineWidth = u * 0.05; x.beginPath(); x.moveTo(-u * 0.38, u * 0.28); x.quadraticCurveTo(-u * 0.32, -u * 0.42, 0, -u * 0.44); x.quadraticCurveTo(u * 0.32, -u * 0.42, u * 0.38, u * 0.28); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#9a5a0a'; x.beginPath(); x.arc(0, u * 0.34, u * 0.08, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(-u * 0.2, -u * 0.25, u * 0.06, u * 0.4); }
  else if (kind === 'star') { x.fillStyle = '#2a7aff'; x.strokeStyle = '#0a2a7a'; x.lineWidth = u * 0.05; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r0 = q % 2 ? u * 0.2 : u * 0.46; x.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); } x.closePath(); x.fill(); x.stroke(); }
  else if (kind === 'plum') { x.fillStyle = '#8a2ad8'; x.beginPath(); x.ellipse(0, u * 0.05, u * 0.34, u * 0.38, 0, 0, 7); x.fill(); x.fillStyle = '#3ab83a'; x.beginPath(); x.ellipse(u * 0.1, -u * 0.36, u * 0.14, u * 0.06, -0.5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(-u * 0.12, -u * 0.08, u * 0.07, 0, 7); x.fill(); }
  x.restore(); }
export const SYMS = ['7', 'cherry', 'BAR', 'bell', 'star', 'plum', 'cherry', 'BAR'];
// one reel window column: symbols moving down at offset `off` (in symbols); blur 0..1 smears them vertically
function reelColumn(x, X, Y, w, h, off, blur = 0) { x.save(); rr(x, X, Y, w, h, w * 0.06); x.clip();
  const bg = x.createLinearGradient(X, Y, X, Y + h); bg.addColorStop(0, '#9a9488'); bg.addColorStop(0.18, '#fbf6e8'); bg.addColorStop(0.82, '#fbf6e8'); bg.addColorStop(1, '#9a9488'); x.fillStyle = bg; x.fillRect(X, Y, w, h);
  const step = h / 3, u = Math.min(w * 0.7, step * 0.8), f = off - Math.floor(off);
  for (let i = -1; i <= 3; i++) { const idx = ((Math.floor(off) - i) % SYMS.length + SYMS.length) % SYMS.length, cy = Y + step * (i + 0.5) + f * step;
    if (blur > 0.05) { x.globalAlpha = 0.28; for (let j = 0; j < 5; j++) reelSymbol(x, SYMS[idx], X + w / 2, cy + (j - 2) * step * 0.16 * blur, u); x.globalAlpha = 1; } else reelSymbol(x, SYMS[idx], X + w / 2, cy, u); }
  const sh = x.createLinearGradient(X, Y, X, Y + h); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(0.25, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = sh; x.fillRect(X, Y, w, h);
  x.restore(); }
// a stylised upright slot machine front, filmed (used in the phone-video frame), drawn in box X, Y, w, h
function machineFront(x, X, Y, w, h, { off = [0.3, 1.6, 2.9], blur = 0, t = 0, finger = 0 } = {}) {
  // casino background: warm bokeh, patterned carpet at the bottom
  const bg = x.createLinearGradient(0, Y, 0, Y + h); bg.addColorStop(0, '#3a1030'); bg.addColorStop(0.6, '#6a1a3a'); bg.addColorStop(1, '#2a0a20'); x.fillStyle = bg; x.fillRect(X, Y, w, h);
  const r = rng(5); for (let i = 0; i < 40; i++) { const bx = X + r() * w, by = Y + r() * h * 0.55, br = 14 + r() * 40; const gl = x.createRadialGradient(bx, by, 0, bx, by, br); const c = ['255,200,90', '255,90,160', '90,200,255', '255,150,60'][i % 4]; gl.addColorStop(0, `rgba(${c},.55)`); gl.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gl; x.fillRect(bx - br, by - br, br * 2, br * 2); }
  // the cabinet (slightly in perspective: wider at the bottom)
  const cx = X + w / 2, cw = w * 0.82, top = Y + h * 0.04, bot = Y + h * 1.02;
  x.fillStyle = '#b0101a'; x.beginPath(); x.moveTo(cx - cw * 0.46, top); x.lineTo(cx + cw * 0.46, top); x.lineTo(cx + cw * 0.52, bot); x.lineTo(cx - cw * 0.52, bot); x.fill();
  x.fillStyle = '#ffc83a'; x.fillRect(cx - cw * 0.47, top + h * 0.2, cw * 0.94, h * 0.012); x.fillRect(cx - cw * 0.49, top + h * 0.6, cw * 0.98, h * 0.012);
  // topper sign
  const tg = x.createLinearGradient(0, top, 0, top + h * 0.18); tg.addColorStop(0, '#ffe27a'); tg.addColorStop(1, '#ff9a1a'); x.fillStyle = tg; rr(x, cx - cw * 0.42, top + h * 0.02, cw * 0.84, h * 0.16, h * 0.03); x.fill();
  x.save(); x.font = `800 ${h * 0.1}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = h * 0.012; x.strokeStyle = '#7a0a10'; x.strokeText('LUCKY 7', cx, top + h * 0.105); x.fillStyle = '#e8141e'; x.fillText('LUCKY 7', cx, top + h * 0.105); x.restore();
  for (let i = 0; i < 14; i++) { const a = i / 14, lx = cx - cw * 0.42 + a * cw * 0.84; x.fillStyle = (i + Math.floor(t * 2)) % 2 ? '#fff6c8' : '#ff5a3a'; x.beginPath(); x.arc(lx + cw * 0.03, top + h * 0.02, h * 0.008, 0, 7); x.fill(); }
  // reel window with three reels and a pay line
  const RX = cx - cw * 0.38, RY = top + h * 0.24, RW = cw * 0.76, RH = h * 0.3; x.fillStyle = '#1a1a22'; rr(x, RX - 10, RY - 10, RW + 20, RH + 20, 16); x.fill();
  for (let i = 0; i < 3; i++) reelColumn(x, RX + i * RW / 3 + 4, RY, RW / 3 - 8, RH, off[i], blur);
  x.strokeStyle = 'rgba(255,40,40,.85)'; x.lineWidth = 5; x.beginPath(); x.moveTo(RX - 8, RY + RH / 2); x.lineTo(RX + RW + 8, RY + RH / 2); x.stroke();
  // button deck: BET, MAX, and the big SPIN button
  const BY = top + h * 0.66; x.fillStyle = '#2a2a34'; rr(x, cx - cw * 0.44, BY, cw * 0.88, h * 0.1, 14); x.fill();
  [['BET', '#2a7aff', -0.3], ['MAX', '#ffc21e', -0.08]].forEach(([s2, c, dx]) => { x.fillStyle = c; rr(x, cx + dx * cw - cw * 0.08, BY + h * 0.022, cw * 0.16, h * 0.056, 10); x.fill(); x.fillStyle = '#10101a'; x.font = `800 ${h * 0.028}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s2, cx + dx * cw, BY + h * 0.05); });
  const sx = cx + cw * 0.24, sy = BY + h * 0.05; x.fillStyle = '#16c84a'; x.beginPath(); x.ellipse(sx, sy, cw * 0.13, h * 0.034, 0, 0, 7); x.fill(); x.fillStyle = '#8affb0'; x.beginPath(); x.ellipse(sx, sy - h * 0.008, cw * 0.1, h * 0.02, 0, 0, 7); x.fill();
  x.fillStyle = '#063a16'; x.font = `800 ${h * 0.03}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SPIN', sx, sy);
  // the player's index finger frozen just above SPIN, reaching in from the bottom right (finger 0..1 fades it in)
  if (finger > 0) { x.save(); x.globalAlpha = finger; x.translate(sx + cw * 0.02, sy - h * 0.012); x.rotate(-0.5); x.fillStyle = '#f2c8a8'; x.strokeStyle = '#8a5a48'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(-24, 40); x.lineTo(-22, 300); x.lineTo(60, 520); x.lineTo(150, 520); x.lineTo(70, 300); x.lineTo(24, 40); x.quadraticCurveTo(0, -12, -24, 40); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#fbe4d4'; rr(x, -14, 6, 28, 34, 10); x.fill(); x.strokeStyle = 'rgba(138,90,72,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(-18, 120); x.lineTo(18, 120); x.moveTo(-18, 210); x.lineTo(18, 214); x.stroke(); x.restore(); }
  // coin tray
  x.fillStyle = '#c8ccd4'; rr(x, cx - cw * 0.3, top + h * 0.84, cw * 0.6, h * 0.07, 10); x.fill(); x.fillStyle = '#5a5e6a'; rr(x, cx - cw * 0.26, top + h * 0.855, cw * 0.52, h * 0.04, 8); x.fill();
}
const recDot = (x, X, Y, t, s = 1) => { const a = 0.75 + 0.25 * Math.sin(t * 3); x.fillStyle = `rgba(255,40,50,${a})`; x.beginPath(); x.arc(X, Y, 18 * s, 0, 7); x.fill(); fitText(x, 'REC', X + 30 * s, Y + 2 * s, 140 * s, 46 * s, '#ffffff', 800, 'Poppins', 'left'); };
const phoneIcon = (x, cx, cy, h, col = '#ffffff', scr = '#2a7aff') => { const w = h * 0.52; x.fillStyle = col; rr(x, cx - w / 2, cy - h / 2, w, h, h * 0.1); x.fill(); x.fillStyle = scr; rr(x, cx - w / 2 + h * 0.05, cy - h / 2 + h * 0.1, w - h * 0.1, h * 0.74, h * 0.04); x.fill(); x.fillStyle = scr; x.beginPath(); x.arc(cx, cy + h * 0.42, h * 0.035, 0, 7); x.fill(); };
const NUMS = (i, j) => String((i * 7919 + j * 104729 + 31337) % 1000000).padStart(6, '0');
// ---- HERO MONITOR: drawLab(x, W, H, { mode, k, t, player })
//   'video' a phone-video frame of a slot machine's spinning reels, REC dot, timecode and FRAME counter (k drives the frame number)
//   'calc'  number columns scrolling and a progress bar to PATTERN FOUND (k 0..1; at k >= 1 the green PATTERN FOUND banner)
//   'send'  SEND TIMING, a phone icon and PRESS IN 0.25 s (k counts down from o.from = 2 s to 0, then PRESS NOW); o.secs overrides
export function drawLab(x, W, H, o = {}) { const mode = o.mode || 'video', k = clamp01(o.k ?? 0.6), t = o.t ?? k * 8, player = o.player || 'PLAYER 3';
  x.fillStyle = '#0a1024'; x.fillRect(0, 0, W, H);
  in1080(x, W, H, () => {
    // backdrop grid + app chrome
    const bg = x.createLinearGradient(0, 0, 0, 1080); bg.addColorStop(0, '#0e1a3e'); bg.addColorStop(1, '#070c20'); x.fillStyle = bg; x.fillRect(-600, 0, 3120, 1080);
    x.strokeStyle = 'rgba(90,150,255,.07)'; x.lineWidth = 2; for (let gx = -600; gx < 2520; gx += 48) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 1080); x.stroke(); } for (let gy = 0; gy < 1080; gy += 48) { x.beginPath(); x.moveTo(-600, gy); x.lineTo(2520, gy); x.stroke(); }
    const side = (X, w, title, col) => { x.fillStyle = 'rgba(22,40,84,.9)'; rr(x, X, 120, w, 900, 18); x.fill(); x.strokeStyle = col; x.lineWidth = 3; x.stroke(); fitText(x, title, X + w / 2, 166, w - 30, 38, col); };
    if (mode === 'video') {
      fitText(x, 'INCOMING VIDEO', 960, 56, 880, 64, '#ffffff'); x.fillStyle = '#2a7aff'; rr(x, 560, 96, 800, 8, 4); x.fill();
      // side decor: a filmstrip of frames (left) and a reel log (right)
      side(60, 400, 'FRAMES', '#8ab8ff'); for (let i = 0; i < 6; i++) { const y = 210 + i * 132; x.fillStyle = '#1a1a26'; rr(x, 90, y, 340, 112, 10); x.fill(); x.save(); rr(x, 100, y + 8, 320, 96, 6); x.clip(); machineFront(x, 100, y - 50, 320, 260, { off: [i * 0.37, i * 0.61 + 1, i * 0.29 + 2], blur: 0.6, t }); x.restore(); fitText(x, String(Math.floor(k * 900) - 5 + i).padStart(4, '0'), 412, y + 92, 120, 26, '#ffd23a', 700, MONO, 'right'); }
      side(1460, 400, 'REEL LOG', '#8ab8ff'); x.font = `700 34px ${MONO}`; x.textBaseline = 'middle'; for (let i = 0; i < 18; i++) { x.fillStyle = i === 17 ? '#ffd23a' : '#6a8ad8'; x.fillText(`${String(i * 7 + Math.floor(t * 6)).padStart(4, '0')}  ${NUMS(i + Math.floor(t * 6), 3).slice(0, 4)}`, 1490, 220 + i * 44); }
      // the phone video (portrait, as filmed), centred
      const VX = 600, VY = 124, VW = 720, VH = 930; x.fillStyle = '#000000'; rr(x, VX - 12, VY - 12, VW + 24, VH + 24, 26); x.fill();
      x.save(); rr(x, VX, VY, VW, VH, 16); x.clip(); const spin = o.spin ?? 1;
      machineFront(x, VX, VY, VW, VH, { off: [t * 9 * spin + 0.3, t * 11 * spin + 1.6, t * 13 * spin + 2.9], blur: spin ? 1 : 0, t, finger: o.finger ?? 0.9 });
      // phone camera overlay: REC, timecode, frame counter, scrubber
      x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(VX, VY, VW, 92); recDot(x, VX + 44, VY + 46, t);
      const sec = Math.floor(k * 30), fr = Math.floor(k * 900); fitText(x, `00:${String(sec).padStart(2, '0')}:${String(fr % 30).padStart(2, '0')}`, VX + VW - 28, VY + 48, 300, 46, '#ffffff', 700, MONO, 'right'); fitText(x, player, VX + VW / 2, VY + 48, 200, 36, '#ffd23a', 800);
      x.fillStyle = 'rgba(0,0,0,.72)'; rr(x, VX + 110, VY + VH - 150, VW - 220, 96, 48); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 4; x.stroke();
      fitText(x, `FRAME ${String(fr).padStart(4, '0')}`, VX + VW / 2, VY + VH - 100, VW - 270, 62, '#ffd23a', 800, MONO);
      x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(VX + 40, VY + VH - 30, VW - 80, 8); x.fillStyle = '#ff3a4a'; x.fillRect(VX + 40, VY + VH - 30, (VW - 80) * k, 8); x.beginPath(); x.arc(VX + 40 + (VW - 80) * k, VY + VH - 26, 14, 0, 7); x.fill();
      // corner brackets of the phone viewfinder
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 6; for (const [a, b, sx, sy] of [[VX + 30, VY + 120, 1, 1], [VX + VW - 30, VY + 120, -1, 1], [VX + 30, VY + VH - 190, 1, -1], [VX + VW - 30, VY + VH - 190, -1, -1]]) { x.beginPath(); x.moveTo(a, b + sy * 60); x.lineTo(a, b); x.lineTo(a + sx * 60, b); x.stroke(); }
      x.restore();
    } else if (mode === 'calc') {
      const found = k >= 0.999;
      fitText(x, found ? 'PATTERN FOUND' : 'CRACKING THE PATTERN', 960, 56, 880, 62, found ? '#4aff8a' : '#ffd23a'); x.fillStyle = found ? '#1ac85a' : '#ffb21a'; rr(x, 560, 96, 800, 8, 4); x.fill();
      side(60, 400, 'SPIN TIMES', '#8ab8ff'); x.font = `700 34px ${MONO}`; x.textBaseline = 'middle'; for (let i = 0; i < 18; i++) { x.fillStyle = '#6a8ad8'; x.fillText(`${(12.04 + i * 0.37 + Math.floor(t * 4) * 0.37).toFixed(2)} s`, 110, 220 + i * 44); }
      side(1460, 400, 'GUESSES', '#8ab8ff'); for (let i = 0; i < 18; i++) { const hit = i === 9 && k > 0.6; x.fillStyle = hit ? '#4aff8a' : '#6a8ad8'; x.fillText(`#${String(i + 1 + Math.floor(k * 4000)).padStart(5, '0')}  ${hit ? 'MATCH' : 'NO'}`, 1490, 220 + i * 44); }
      // four columns of numbers scrolling up, the centre row lit as the match locks in
      const CX = [575, 790, 1005, 1220], heads = ['SPIN', 'REEL 1', 'REEL 2', 'REEL 3'], RY0 = 230, RH = 64, scroll = found ? 0 : t * 3;
      x.fillStyle = 'rgba(16,30,70,.95)'; rr(x, 520, 128, 880, 760, 20); x.fill(); x.strokeStyle = '#2a5aa8'; x.lineWidth = 3; x.stroke();
      heads.forEach((s2, j) => fitText(x, s2, CX[j] + 70, 172, 200, 40, '#8ab8ff', 800));
      x.save(); rr(x, 530, 200, 860, 680, 14); x.clip(); const f = scroll - Math.floor(scroll);
      for (let i = -1; i < 11; i++) { const row = i + Math.floor(scroll), y = RY0 + i * RH - f * RH + 20; const mid = Math.abs(y - (RY0 + 5 * RH + 20)) < RH / 2;
        if (mid) { x.fillStyle = found ? 'rgba(40,220,110,.35)' : 'rgba(255,210,60,.18)'; x.fillRect(530, y - RH / 2, 860, RH); }
        for (let j = 0; j < 4; j++) { const v = j === 0 ? String(row * 37 + 1200).padStart(6, '0') : NUMS(row, j); fitText(x, v, CX[j] + 70, y, 210, 50, mid ? (found ? '#eaffef' : '#ffe68a') : '#c8d8ff', 700, MONO); } }
      x.restore();
      // the progress bar
      const PY = 910; x.fillStyle = '#16244c'; rr(x, 540, PY, 840, 70, 35); x.fill(); x.strokeStyle = found ? '#4aff8a' : '#ffd23a'; x.lineWidth = 4; x.stroke();
      const pg = x.createLinearGradient(540, 0, 1380, 0); pg.addColorStop(0, '#1ac85a'); pg.addColorStop(1, '#8aff4a'); x.fillStyle = found ? '#1ac85a' : pg; rr(x, 548, PY + 8, Math.max(54, 824 * k), 54, 27); x.fill();
      fitText(x, found ? '100 %' : `${Math.floor(k * 100)} %`, 960, PY + 37, 300, 44, '#ffffff', 800);
      fitText(x, found ? 'PREDICTED: NEXT WIN' : 'MATCHING FRAMES TO THE CODE', 960, 1030, 860, 40, found ? '#4aff8a' : '#8ab8ff', 700);
      if (found) { x.save(); x.shadowColor = 'rgba(40,255,120,.9)'; x.shadowBlur = 40; x.fillStyle = '#0c3a1e'; rr(x, 540, 400, 840, 250, 30); x.fill(); x.restore(); x.strokeStyle = '#4aff8a'; x.lineWidth = 8; rr(x, 540, 400, 840, 250, 30); x.stroke();
        x.strokeStyle = '#4aff8a'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(610, 520); x.lineTo(660, 575); x.lineTo(750, 465); x.stroke(); x.lineCap = 'butt';
        fitText(x, 'PATTERN', 1060, 478, 560, 100, '#ffffff'); fitText(x, 'FOUND', 1060, 584, 560, 100, '#4aff8a'); }
    } else if (mode === 'send') {
      const from = o.from ?? 2.0, secs = o.secs ?? Math.max(0, from * (1 - k)), now = secs <= 0.004;
      const bg2 = x.createRadialGradient(960, 520, 50, 960, 520, 700); bg2.addColorStop(0, now ? '#0e5a2a' : '#123a8a'); bg2.addColorStop(1, '#070c20'); x.fillStyle = bg2; x.fillRect(-600, 0, 3120, 1080);
      side(60, 400, 'PLAYERS', '#8ab8ff'); ['PLAYER 1', 'PLAYER 2', 'PLAYER 3', 'PLAYER 4'].forEach((p2, i) => { const on = p2 === player; x.fillStyle = on ? '#1aa84a' : '#16203a'; rr(x, 90, 220 + i * 120, 340, 96, 14); x.fill(); fitText(x, p2, 260, 268 + i * 120, 300, 40, on ? '#ffffff' : '#6a7aa8', 800); });
      side(1460, 400, 'SIGNAL', '#8ab8ff'); for (let i = 0; i < 5; i++) { x.fillStyle = i < 4 ? '#4aff8a' : '#2a3a5a'; x.fillRect(1530 + i * 60, 520 - i * 60, 40, 80 + i * 60); }
      x.save(); x.shadowColor = 'rgba(80,160,255,.9)'; x.shadowBlur = 30; fitText(x, 'SEND TIMING', 960, 120, 880, 128, '#ffffff'); x.restore(); fitText(x, 'SEND TIMING', 960, 120, 880, 128, '#ffffff');
      // the phone with outgoing signal arcs
      phoneIcon(x, 960, 390, 250, '#f4f6fa', now ? '#1ac85a' : '#2a7aff'); x.strokeStyle = '#ffd23a'; x.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const ph = ((t * 0.8 + i / 3) % 1), a = 1 - ph; x.globalAlpha = 0.35 + 0.65 * a; x.lineWidth = 16; x.beginPath(); x.arc(960, 390, 170 + i * 56, -0.55, 0.55); x.stroke(); x.beginPath(); x.arc(960, 390, 170 + i * 56, Math.PI - 0.55, Math.PI + 0.55); x.stroke(); } x.globalAlpha = 1; x.lineCap = 'butt';
      fitText(x, player, 960, 390, 110, 26, '#ffffff', 800);
      // the countdown
      x.fillStyle = now ? '#e8141e' : 'rgba(0,0,0,.55)'; rr(x, 540, 560, 840, 330, 34); x.fill(); x.strokeStyle = now ? '#ffffff' : '#ffd23a'; x.lineWidth = 7; x.stroke();
      if (now) { fitText(x, 'PRESS', 960, 660, 780, 130, '#ffffff'); fitText(x, 'NOW', 960, 800, 780, 150, '#ffe14a'); }
      else { fitText(x, 'PRESS IN', 960, 630, 760, 84, '#ffffff'); x.save(); x.shadowColor = 'rgba(255,210,60,.8)'; x.shadowBlur = 30; fitText(x, `${secs.toFixed(2)} s`, 960, 780, 780, 190, '#ffd23a', 800, MONO); x.restore(); }
      // timing bar: the needle runs to the green press window
      const BY = 940; x.fillStyle = '#16244c'; rr(x, 540, BY, 840, 56, 28); x.fill(); x.fillStyle = '#1ac85a'; rr(x, 1260, BY + 6, 112, 44, 22); x.fill();
      const nx = 560 + (1310 - 560) * clamp01(1 - secs / Math.max(0.01, from)); x.fillStyle = '#ffffff'; rr(x, nx - 9, BY - 18, 18, 92, 9); x.fill();
      fitText(x, 'SPIN WINDOW', 1316, BY + 80, 260, 30, '#4aff8a', 700);
    }
  }); }
export const drawScreen = drawLab;
// ---- LAPTOP (second analyst): a messenger with the players. o.k 0..1 reveals the messages; o.mode 'chat' (default) or any drawLab mode
const CHAT = [['in', 'VIDEO SENT  -  MACHINE 14'], ['out', 'GOT IT. WAIT.'], ['in', 'READY'], ['out', 'PRESS IN 0.25 s'], ['in', 'WIN !!!']];
export function drawLaptop(x, W, H, o = {}) { if (o.mode && o.mode !== 'chat') return drawLab(x, W, H, o); const k = clamp01(o.k ?? 0.6), player = o.player || 'PLAYER 3';
  x.fillStyle = '#e8eef8'; x.fillRect(0, 0, W, H);
  in1080(x, W, H, () => { x.fillStyle = '#eef2fa'; x.fillRect(-600, 0, 3120, 1080);
    x.fillStyle = '#2a6ad8'; x.fillRect(-600, 0, 3120, 130); phoneIcon(x, 600, 65, 90, '#ffffff', '#2a6ad8'); fitText(x, player, 680, 52, 560, 54, '#ffffff', 800, 'Poppins', 'left'); fitText(x, 'ST. LOUIS  -  ONLINE', 680, 100, 560, 30, '#cfe0ff', 700, 'Poppins', 'left');
    x.fillStyle = '#4aff8a'; x.beginPath(); x.arc(1320, 65, 16, 0, 7); x.fill();
    const n = Math.max(1, Math.round(k * CHAT.length)); let y = 180;
    CHAT.slice(0, n).forEach(([who, s2], i) => { const out = who === 'out', hl = s2.startsWith('PRESS') || s2.startsWith('WIN'); x.font = '800 54px Poppins'; const tw = Math.min(700, x.measureText(s2).width + 70), bx = out ? 1380 - tw : 540;
      x.fillStyle = out ? (hl ? '#ffd23a' : '#2a6ad8') : (hl ? '#1ac85a' : '#ffffff'); rr(x, bx, y, tw, 120, 34); x.fill(); if (!out && !hl) { x.strokeStyle = '#c8d2e4'; x.lineWidth = 3; x.stroke(); }
      fitText(x, s2, bx + tw / 2, y + 62, tw - 50, 54, out ? (hl ? '#2a1a00' : '#ffffff') : (hl ? '#ffffff' : '#1a2440'), 800); y += 150; });
    x.fillStyle = '#ffffff'; rr(x, 540, 960, 840, 90, 45); x.fill(); x.strokeStyle = '#c8d2e4'; x.lineWidth = 3; x.stroke(); fitText(x, 'Message', 600, 1006, 400, 38, '#9aa6bc', 700, 'Poppins', 'left'); });
}
export const drawLogin = drawLaptop;
// ---- WHITEBOARD (marker, lit): THE PATTERN, rows of reel numbers with the repeats circled, a cycle sketch, SEED = TIME ?
export function drawLabBoard(x, W, H, o = {}) { const s = W / 2000, k = clamp01(o.k ?? 1); x.fillStyle = '#fbfcfd'; x.fillRect(0, 0, W, H); x.save(); x.scale(s, s);
  const r = rng(17); x.fillStyle = 'rgba(120,140,170,.08)'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(r() * 2000, r() * 950, 90 + r() * 160, 18 + r() * 30, r() * 3, 0, 7); x.fill(); }
  const mk = (s2, X, Y, px, col, rot = 0, al = 'left') => { x.save(); x.translate(X, Y); x.rotate(rot); x.font = `700 ${px}px "Comic Sans MS", Poppins`; x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s2, 0, 0); x.restore(); };
  mk('THE PATTERN', 1000, 90, 120, '#d0182e', -0.015, 'center'); x.strokeStyle = '#d0182e'; x.lineWidth = 9; x.beginPath(); x.moveTo(640, 160); x.quadraticCurveTo(1000, 176, 1360, 156); x.stroke();
  const rows = ['17  42  08  93  61  25', '88  17  42  08  93  61', '25  88  17  42  08  93']; rows.forEach((s2, i) => mk(s2, 110, 290 + i * 120, 84, i === 1 ? '#16306e' : '#141414', (i - 1) * 0.008));
  // the circled repeat "17 42 08" in each row (k reveals)
  if (k > 0.3) { x.strokeStyle = '#d0182e'; x.lineWidth = 8; [[110, 290], [262, 410], [414, 530]].forEach(([X, Y], i) => { x.beginPath(); x.ellipse(X + 205, Y, 225, 62, -0.02, 0, 7); x.stroke(); });
    x.beginPath(); x.moveTo(560, 330); x.lineTo(700, 380); x.moveTo(710, 450); x.lineTo(850, 500); x.stroke(); }
  // a sketched repeating cycle (saw-tooth) with tick marks
  x.strokeStyle = '#0a7a3a'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 4; i++) { const X = 1220 + i * 160; x.moveTo(X, 520); x.lineTo(X + 150, 290); x.lineTo(X + 150, 520); } x.stroke();
  x.strokeStyle = '#141414'; x.lineWidth = 5; x.beginPath(); x.moveTo(1200, 540); x.lineTo(1900, 540); x.moveTo(1200, 540); x.lineTo(1200, 260); x.stroke(); mk('REPEATS', 1560, 600, 54, '#0a7a3a', 0, 'center');
  if (k > 0.6) { mk('SEED  =  TIME ?', 180, 760, 96, '#16306e', -0.02); x.strokeStyle = '#d0182e'; x.lineWidth = 8; x.beginPath(); x.moveTo(160, 830); x.lineTo(900, 820); x.stroke(); }
  if (k > 0.8) { mk('0.25 s', 1250, 780, 110, '#d0182e', 0.03); x.strokeStyle = '#d0182e'; x.lineWidth = 7; x.beginPath(); x.ellipse(1440, 780, 230, 90, 0.03, 0, 7); x.stroke(); mk('PRESS', 1720, 900, 60, '#141414', 0.03, 'center'); }
  x.restore(); }
export const drawWhiteboard = drawLabBoard;
// ---------------- reusable props ----------------
function books(p, x, y, z, ry, w, seed, cols = ['#e8453a', '#2a6ad8', '#3cb84a', '#f2b632', '#9a4ad8', '#f4ece0', '#ff7a2a', '#1aa8b8']) {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); let u = -w / 2;
  while (u < w / 2 - 0.05) { const bw = 0.03 + r() * 0.035, bh = 0.17 + r() * 0.09, c = cols[Math.floor(r() * cols.length)]; const b = box(bw, bh, 0.17, std(c, { roughness: 0.6 }), u + bw / 2, bh / 2, 0, g, 0.004);
    box(bw + 0.002, 0.012, 0.172, std(shade(c, 1.4), { roughness: 0.5 }), u + bw / 2, bh * 0.75, 0, g, 0); if (r() < 0.12) { b.rotation.z = 0.18; } u += bw + 0.003; } return g; }
function poster(p, x, y, z, ry, w, h, draw, frame = null) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  if (frame) box(w + 0.05, h + 0.05, 0.03, std(frame, { roughness: 0.4 }), 0, 0, 0, g, 0.008);
  const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), std('#ffffff', { map: canvasTex(512, Math.round(512 * h / w), draw), roughness: 0.55 })), 0, 0, frame ? 0.017 : 0.004, g); m.castShadow = false;
  if (!frame) for (const [sx, sy] of [[-1, 1], [1, 1]]) box(0.04, 0.012, 0.006, std('#e8e0c8'), sx * (w / 2 - 0.03), sy * (h / 2 - 0.01), 0.006, g, 0);   // tape
  return g; }
function can(p, x, y, z, col = '#3aff6a', label = 'ZAP', ry = 0, lying = false) { const T = canvasTex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = '#16161e'; c.fillRect(0, H * 0.18, W, H * 0.64);
    c.fillStyle = col; c.font = '800 70px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(W / 2, H / 2); c.rotate(-0.12); c.fillText(label, 0, 0); c.restore(); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(20, H * 0.7); c.lineTo(W - 20, H * 0.66); c.stroke(); });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const al = std('#cfd4dc', { metalness: 0.8, roughness: 0.3 });
  const b = cyl(0.033, 0.033, 0.135, std('#ffffff', { map: T, metalness: 0.35, roughness: 0.35 }), 0, 0.0675, 0, g, 18); cyl(0.028, 0.033, 0.014, al, 0, 0.142, 0, g, 18); cyl(0.03, 0.028, 0.008, al, 0, 0.004, 0, g, 18);
  if (lying) { g.rotation.set(Math.PI / 2, 0, ry); g.position.y = y + 0.033; } return g; }
// flat-lay cloth (hoodie, jeans, socks) from a 2D outline, with gentle folds
function snakePlant(p, x, z, s = 1, pot = '#e8643a', seed = 3) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const r = rng(seed);
  cyl(0.15, 0.11, 0.3, std(pot, { roughness: 0.6 }), 0, 0.15, 0, g, 18); cyl(0.155, 0.155, 0.04, std(shade(pot, 0.85), { roughness: 0.6 }), 0, 0.29, 0, g, 18); cyl(0.135, 0.135, 0.02, std('#4a3424', { roughness: 1 }), 0, 0.29, 0, g, 14);
  const leafT = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#2f8a3a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#1e6a2a' : '#5ab84a'; c.fillRect(0, i * 19, W, 7); } c.fillStyle = '#e8e070'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); });
  for (let i = 0; i < 9; i++) { const h = 0.45 + r() * 0.45, sh = new THREE.Shape(); sh.moveTo(-0.035, 0); sh.quadraticCurveTo(-0.05, h * 0.5, 0, h); sh.quadraticCurveTo(0.05, h * 0.5, 0.035, 0); sh.closePath();
    const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false }); const uv = lg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 8 + 0.5, uv.getY(k) / h);
    const a = i / 9 * Math.PI * 2 + r(); const l = add(new THREE.Mesh(lg, std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide })), Math.cos(a) * 0.06, 0.28, Math.sin(a) * 0.06, g); l.rotation.set(Math.sin(a) * 0.25, -a, Math.cos(a) * 0.2 * (r() - 0.5)); }
  return g; }
function figure(p, x, y, z, body, head = '#f6f2ec', hat = null, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);   // a little vinyl collectible
  cyl(0.035, 0.035, 0.01, std('#1a1a22'), 0, 0.005, 0, g, 16); box(0.05, 0.07, 0.035, std(body, { roughness: 0.4 }), 0, 0.045, 0, g, 0.015); const hd = sph(0.045, std(head, { roughness: 0.35 }), 0, 0.12, 0, g); hd.scale.set(1.15, 1, 1);
  for (const sx of [-1, 1]) sph(0.007, std('#14141a'), sx * 0.017, 0.125, 0.041, g, 8, 6); if (hat) { const ht = cyl(0.04, 0.052, 0.035, std(hat, { roughness: 0.4 }), 0, 0.16, 0, g, 16); }
  return g; }
function radiator(p, x, z, ry, w = 1.0, h = 0.55) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std('#f6f4f0', { roughness: 0.35 });
  const n = Math.round(w / 0.06); for (let i = 0; i < n; i++) box(0.045, h, 0.07, m, -w / 2 + 0.03 + i * (w / n), 0.12 + h / 2, 0, g, 0.015);
  box(w, 0.03, 0.03, m, 0, 0.15, 0, g, 0.01); box(w, 0.03, 0.03, m, 0, 0.1 + h, 0, g, 0.01); cyl(0.02, 0.02, 0.06, std('#d8d8dc', { metalness: 0.7, roughness: 0.3 }), w / 2 + 0.04, 0.14, 0, g, 10); cyl(0.03, 0.03, 0.05, std('#f0f0f0'), w / 2 + 0.04, 0.19, 0, g, 12);
  return g; }
function curtain(p, x0, z0, ry, w, h, col, seed = 1) {   // a pleated drape hanging from y=top downwards (local +x across, faces +z)
  const geo = new THREE.PlaneGeometry(w, h, 28, 4); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const u = pa.getX(i), v = pa.getY(i); pa.setZ(i, Math.sin(u / w * Math.PI * 9 + seed) * 0.035 * (1 + (0.5 - v / h) * 0.4)); } geo.computeVertexNormals();
  const T = canvasTex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const g = c.createLinearGradient(i * W / 9, 0, (i + 1) * W / 9, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(0.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(i * W / 9, 0, W / 9, H); }
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, H - 14, W, 6); });
  const m = add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.85, side: THREE.DoubleSide })), x0, 0, z0, p); m.rotation.y = ry; return m; }
function mug(p, x, y, z, col, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std(col, { roughness: 0.3 });
  cyl(0.04, 0.036, 0.095, m, 0, 0.0475, 0, g, 18); cyl(0.034, 0.034, 0.005, std('#6a3a1a', { roughness: 0.2 }), 0, 0.088, 0, g, 16); const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.008, 8, 14), m), 0.045, 0.05, 0, g); return g; }

// a hanging winter jacket (navy parka) on a hook, local +z = its front, top at y
const ledMat = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.35 });
function headphones(p, x, y, z, ry, col = '#e8302a') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std('#1a1a22', { roughness: 0.4 }), c = std(col, { roughness: 0.35 });
  const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24, Math.PI), c), 0, 0.03, 0, g); band.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const cp = cyl(0.045, 0.045, 0.035, m, s * 0.085, 0.022, 0, g, 18); cyl(0.032, 0.032, 0.006, c, s * 0.085, 0.042, 0, g, 16); } return g; }
// a wall-hung nazar (blue glass evil eye) on a cord, faces local +z
// a hanging string of warm bulbs between points
function bulbString(p, a, b, n, sag, cols, k = 1.6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20, q = A.clone().lerp(B, u); q.y -= Math.sin(u * Math.PI) * sag; pts.push(q); }
  const cv = new THREE.CatmullRomCurve3(pts); noInk(add(new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.003, 4, false), std('#2a2a2a')), 0, 0, 0, p));
  const mats = cols.map(c => ledMat(c, k)); for (let i = 0; i < n; i++) { const q = cv.getPointAt((i + 0.5) / n); noInk(sph(0.022, mats[i % mats.length], q.x, q.y - 0.03, q.z, p, 10, 8)).castShadow = false; } return mats; }

function jacket(p, x, y, z, ry, col = '#2a3a6a') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const pts = [[-0.07, 0.0], [0.07, 0.0], [0.2, -0.05], [0.26, -0.12], [0.3, -0.6], [0.21, -0.62], [0.2, -0.24], [0.19, -0.72], [-0.19, -0.72], [-0.2, -0.24], [-0.21, -0.62], [-0.3, -0.6], [-0.26, -0.12], [-0.2, -0.05]];
  const sh = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? sh.lineTo(a, b) : sh.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  const T = canvasTex(600, 720, (c, W, H) => { const X = (u) => (u + 0.3) / 0.6 * W, Y = (v) => -v / 0.72 * H; c.fillStyle = col; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 8; i++) c.fillRect(0, Y(-0.12 - i * 0.075), W, 10);   // quilting
    c.fillStyle = '#c8ccd4'; c.fillRect(X(-0.006), Y(-0.04), X(0.006) - X(-0.006), Y(-0.72) - Y(-0.04));   // zip
    c.fillStyle = '#e8a63a'; c.fillRect(X(-0.07), Y(0), X(0.07) - X(-0.07), Y(-0.06));   // collar lining
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X(-0.16), Y(-0.48), X(-0.05) - X(-0.16), 10); c.fillRect(X(0.05), Y(-0.48), X(0.16) - X(0.05), 10); });
  T.wrapS = T.wrapT = THREE.RepeatWrapping; T.repeat.set(1 / 0.6, 1 / 0.72); T.offset.set(0.5, 1.0);
  add(new THREE.Mesh(geo, std('#ffffff', { map: T, roughness: 0.8 })), 0, 0, 0, g);
  const hood = sph(0.12, std(shade(col, 0.85), { roughness: 0.8 }), 0, -0.02, -0.03, g, 14, 10); hood.scale.set(1.1, 0.7, 0.6);
  return g; }
// ===================================================================================================================
// SET 1: PREDATOR'S APARTMENT, Istanbul, a winter night in 2013, staged BRIGHT (a Turkish mosaic-glass pendant, warm lamps,
// a teal feature wall, a red kilim, the cyan-green glow of the dashboard). Room x -2.5..2.5 (inner faces), z -2.5..+2.0, ceiling 2.7.
// Desk centred on the back wall: hero 2013 widescreen U.monitor (= U.screen; canvas 1920 x 1080, drawTally), the laptop on its left
// U.laptop (= U.screen2; canvas 1000 x 625, drawLogin). Corkboard world map with pins and red strings over the desk. A big window
// on the right wall onto the night Istanbul skyline (floodlit mosque domes and minarets, the lit Bosphorus bridge, the water).
// Sofa on the left wall, bookshelf back-left, mini fridge back-right, door on the right wall towards the front.
// ===================================================================================================================

// ---------------- lab props ----------------
const grp = (p, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
const tube = (p, pts, col, r = 0.006, seg = 30) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), seg, r, 6, false), std(col, { roughness: 0.5 })), 0, 0, 0, p);
// a reel strip texture: symbols stacked on cream, wraps around a cylinder (u around)
function reelTex(seed = 1) { return canvasTex(1024, 256, (x, W, H) => { const r = rng(seed); x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, W, H); const n = 8, o0 = Math.floor(r() * 8);
  for (let i = 0; i < n; i++) { const s = SYMS[(i + o0) % SYMS.length]; x.save(); x.translate((i + 0.5) * W / n, H / 2); x.rotate(Math.PI / 2); reelSymbol(x, s, 0, 0, W / n * 0.78); x.restore(); x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(i * W / n, 0, 3, H); }
  x.fillStyle = '#c8c0a8'; x.fillRect(0, 0, W, 14); x.fillRect(0, H - 14, W, 14); }); }
// the logic board: green PCB, gold traces, black chips with silkscreen, an EPROM with a white "RNG" label (the pattern's source)
function pcbTex(seed = 3, label = 'RNG') { return canvasTex(1024, 640, (x, W, H) => { const r = rng(seed); x.fillStyle = '#1e7a3e'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#d8b04a'; x.lineWidth = 4; for (let i = 0; i < 70; i++) { let px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 4; j++) { if (r() < 0.5) px += (r() - 0.5) * 300; else py += (r() - 0.5) * 220; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = '#e8c860'; for (let i = 0; i < 160; i++) { x.beginPath(); x.arc(r() * W, r() * H, 5, 0, 7); x.fill(); }
  const chip = (X, Y, w, h, s2, lab = false) => { x.fillStyle = '#c8ccd4'; for (let i = 0; i < Math.floor(w / 18); i++) { x.fillRect(X + 8 + i * 18, Y - 10, 8, 12); x.fillRect(X + 8 + i * 18, Y + h - 2, 8, 12); }
    x.fillStyle = '#16161c'; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(X, Y, w, 6); x.fillStyle = '#2a2a30'; x.beginPath(); x.arc(X + 14, Y + h / 2, 7, 0, 7); x.fill();
    if (lab) { x.fillStyle = '#fbfbf4'; x.fillRect(X + w * 0.18, Y + h * 0.15, w * 0.64, h * 0.7); x.fillStyle = '#d0182e'; x.font = `800 ${h * 0.42}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s2, X + w / 2, Y + h / 2 + 2); }
    else { x.fillStyle = '#d8dce4'; x.font = `700 ${Math.min(26, h * 0.3)}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s2, X + w / 2, Y + h / 2); } };
  chip(120, 90, 300, 110, label, true); chip(520, 90, 200, 90, 'Z80'); chip(780, 100, 160, 80, 'U12'); chip(120, 300, 160, 80, 'U7'); chip(340, 300, 240, 90, 'U9'); chip(660, 290, 260, 100, 'CPU');
  for (let i = 0; i < 6; i++) chip(120 + i * 140, 470, 110, 60, 'U' + (20 + i));
  for (let i = 0; i < 14; i++) { const cx = r() * W, cy = r() * H; x.fillStyle = ['#2a5ad8', '#ffd23a', '#e8302a'][i % 3]; x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(cx - 4, cy - 4, 4, 0, 7); x.fill(); }
  x.fillStyle = '#f4f2ee'; x.font = `700 26px ${MONO}`; x.textAlign = 'left'; x.fillText('REV 3  1998', 30, H - 26); x.fillStyle = '#d8b04a'; x.fillRect(W - 40, 0, 40, H); for (let i = 0; i < 30; i++) { x.fillStyle = '#b8902a'; x.fillRect(W - 36, 10 + i * 21, 32, 12); } }); }
// a slant-top slot machine on the bench, faces +z, origin bottom centre. o: col, trim, open (door angle, rad; 0 = shut),
// title, seed, board (pcb label), hinge ('left' default | 'right'). Returns { g, door (hinge group), reels, hinge, setOpen(rad) }.
function slotMachine(p, x, y, z, ry, o = {}) { const { col = '#d01a26', trim = '#ffc83a', open = 0, title = 'LUCKY 7', seed = 1, art = '#ff9a1a' } = o;
  const M = grp(p, x, y, z, ry), W = 0.56, D = 0.46, Hh = 0.92, body = std(col, { roughness: 0.32, metalness: 0.25 }), tr = std(trim, { roughness: 0.25, metalness: 0.7 }), inner = std('#c8ccd4', { roughness: 0.55, metalness: 0.3 }), blk = std('#1a1b22', { roughness: 0.45 });
  // shell (open front): back, sides, top, bottom; chrome edge trims; side gold stripe
  box(W, Hh, 0.02, body, 0, Hh / 2, -D / 2 + 0.01, M, 0.006); for (const s of [-1, 1]) { box(0.025, Hh, D, body, s * (W / 2 - 0.0125), Hh / 2, 0, M, 0.006); box(0.004, Hh * 0.7, 0.05, tr, s * (W / 2 + 0.001), Hh * 0.45, 0.05, M, 0); box(0.026, 0.018, D, tr, s * (W / 2 - 0.0125), 0.01, 0, M, 0.004); }
  box(W, 0.025, D, body, 0, Hh - 0.0125, 0, M, 0.006); box(W, 0.05, D, blk, 0, 0.025, 0, M, 0.006);
  noInk(plane(W - 0.05, Hh - 0.08, inner, 0, Hh / 2, -D / 2 + 0.021, M));
  // topper sign box: glowing title
  { const TP = grp(M, 0, Hh, -0.04); box(W + 0.02, 0.22, 0.3, body, 0, 0.11, 0, TP, 0.02); box(W + 0.03, 0.02, 0.31, tr, 0, 0.005, 0, TP, 0.004); box(W + 0.03, 0.02, 0.31, tr, 0, 0.215, 0, TP, 0.004);
    const tt = canvasTex(512, 200, (c, Wc, Hc) => { const g2 = c.createLinearGradient(0, 0, 0, Hc); g2.addColorStop(0, '#fff2a0'); g2.addColorStop(1, art); c.fillStyle = g2; c.fillRect(0, 0, Wc, Hc);
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#ff3a3a'; c.beginPath(); c.arc(16 + i * 32, 12, 8, 0, 7); c.fill(); c.beginPath(); c.arc(16 + i * 32, Hc - 12, 8, 0, 7); c.fill(); }
      c.font = '800 96px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#7a0a10'; c.strokeText(title, Wc / 2, Hc / 2 + 4); c.fillStyle = '#e8141e'; c.fillText(title, Wc / 2, Hc / 2 + 4); c.lineWidth = 3; c.strokeStyle = '#ffe14a'; c.strokeText(title, Wc / 2, Hc / 2 + 4); });
    const tm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tt, emissive: '#ffffff', emissiveMap: tt, emissiveIntensity: 0.9, roughness: 0.3 }); tm.userData.glowK = 0.9; GLOWS.push(tm);
    noInk(plane(W - 0.04, 0.18, tm, 0, 0.11, 0.152, TP)); }
  // inside: reel assembly (three drums on a bracket, stepper motors), the logic board, power supply, coin hopper, harness
  const reels = []; { const RA = grp(M, 0, 0.6, -0.04); box(0.46, 0.03, 0.22, inner, 0, -0.115, 0, RA, 0.004); box(0.46, 0.24, 0.015, inner, 0, 0, -0.105, RA, 0.004);
    for (let i = 0; i < 3; i++) { const rt = reelTex(seed * 7 + i); const rm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: rt, emissive: '#ffffff', emissiveMap: rt, emissiveIntensity: 0.32, roughness: 0.45 }); rm.userData.glowK = 0.32; GLOWS.push(rm);
      const R = grp(RA, -0.14 + i * 0.14, 0, 0.0); const dr = cyl(0.095, 0.095, 0.11, [rm, std('#3a3c46'), std('#3a3c46')], 0, 0, 0, R, 40); dr.rotation.z = Math.PI / 2; dr.rotation.x = (seed + i) * 0.7; reels.push(dr);
      const mo = cyl(0.03, 0.03, 0.04, blk, 0.068, 0, 0, R, 14); mo.rotation.z = Math.PI / 2; } }
  { const PB = grp(M, 0, 0.3, -D / 2 + 0.035); const pm = std('#ffffff', { map: pcbTex(seed * 3 + 1, o.board || 'RNG'), roughness: 0.5 }); box(0.42, 0.26, 0.012, [std('#1e7a3e'), std('#1e7a3e'), std('#1e7a3e'), std('#1e7a3e'), pm, std('#1e7a3e')], 0, 0, 0, PB, 0.003);
    for (const [cx, cy, w, h] of [[-0.11, 0.06, 0.12, 0.045], [0.02, 0.07, 0.08, 0.035], [-0.12, -0.07, 0.065, 0.03], [0.07, -0.02, 0.1, 0.04]]) noInk(box(w, h, 0.012, blk, cx, cy, 0.012, PB, 0.002));
    for (let i = 0; i < 3; i++) cyl(0.012, 0.012, 0.03, std(['#2a5ad8', '#ffd23a', '#e8302a'][i]), 0.16, 0.08 - i * 0.05, 0.02, PB, 10).rotation.x = Math.PI / 2;
    noInk(box(0.016, 0.01, 0.004, glowMat('#3aff6a', 1.8), 0.17, -0.1, 0.01, PB, 0)).castShadow = false; noInk(box(0.016, 0.01, 0.004, glowMat('#ff3a2a', 1.8), 0.14, -0.1, 0.01, PB, 0)).castShadow = false; }
  box(0.14, 0.12, 0.2, std('#b8bec8', { metalness: 0.7, roughness: 0.3 }), -0.17, 0.11, -0.07, M, 0.008); for (let i = 0; i < 5; i++) noInk(box(0.1, 0.006, 0.004, blk, -0.17, 0.08 + i * 0.016, 0.031, M, 0));
  { const HP = grp(M, 0.12, 0.05, 0.02); box(0.2, 0.14, 0.2, std('#3a3c46', { metalness: 0.5, roughness: 0.4 }), 0, 0.07, 0, HP, 0.01); const cm = std('#e8b830', { metalness: 0.85, roughness: 0.25 }); for (let i = 0; i < 14; i++) { const c = cyl(0.014, 0.014, 0.004, cm, -0.07 + (i % 5) * 0.035, 0.145 + Math.floor(i / 5) * 0.004, -0.06 + (i * 37 % 7) * 0.02, HP, 12); c.rotation.set(0.3 * (i % 3), 0, 0.2 * (i % 2)); } }
  const hc = ['#e8302a', '#ffd23a', '#2a6ad8', '#3cb84a', '#ff7a2a', '#f4f2ee'];
  hc.forEach((c, i) => tube(M, [[-0.24, 0.12 + i * 0.02, D / 2 - 0.02], [-0.22, 0.25 + i * 0.03, 0.05], [-0.1 + i * 0.03, 0.42, -0.16], [-0.14 + i * 0.05, 0.5, -0.08]], c, 0.005));
  // the coin tray on the body
  box(0.3, 0.05, 0.07, std('#c8ccd4', { metalness: 0.8, roughness: 0.25 }), 0, 0.075, D / 2 + 0.035, M, 0.012);
  // the FRONT DOOR, hinged on the left edge, swings out towards +z then -x as `open` grows
  const hs = o.hinge === 'right' ? 1 : -1, DH = grp(M, hs * W / 2, 0, D / 2); DH.rotation.y = hs * open; const DR = grp(DH, hs > 0 ? -W : 0, 0, 0); const dz = 0.016, art2 = std(col, { roughness: 0.3, metalness: 0.25 });
  const pan = (w, h, cx, cy, mat) => box(w, h, 0.03, mat, cx, cy, dz, DR, 0.006);
  pan(W, 0.12, W / 2, 0.16, art2); pan(W, 0.04, W / 2, 0.45, art2); pan(W, 0.06, W / 2, 0.89, art2); pan(0.05, 0.42, 0.025, 0.68, art2); pan(0.05, 0.42, W - 0.025, 0.68, art2);
  // belly glass art (lower) and pay glass (upper) with the reel window hole between them
  const belly = canvasTex(512, 220, (c, Wc, Hc) => { const g2 = c.createLinearGradient(0, 0, 0, Hc); g2.addColorStop(0, '#2a0a4a'); g2.addColorStop(1, '#8a1a6a'); c.fillStyle = g2; c.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 3; i++) reelSymbol(c, '7', Wc * (0.25 + i * 0.25), Hc * 0.5, Hc * 0.7); c.strokeStyle = '#ffd23a'; c.lineWidth = 8; c.strokeRect(6, 6, Wc - 12, Hc - 12); });
  const pay = canvasTex(512, 200, (c, Wc, Hc) => { c.fillStyle = '#0a1a5a'; c.fillRect(0, 0, Wc, Hc); c.strokeStyle = '#ffd23a'; c.lineWidth = 6; c.strokeRect(5, 5, Wc - 10, Hc - 10);
    [['7  7  7', '1000'], ['BAR BAR BAR', '100'], ['ANY BAR', '20']].forEach(([a, b], i) => { c.font = '800 40px Poppins'; c.fillStyle = '#ffffff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(a, 30, 44 + i * 56); c.textAlign = 'right'; c.fillStyle = '#ffd23a'; c.fillText(b, Wc - 30, 44 + i * 56); }); });
  const bm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: belly, emissive: '#ffffff', emissiveMap: belly, emissiveIntensity: 0.55, roughness: 0.2 }); bm.userData.glowK = 0.55; GLOWS.push(bm);
  const pm2 = new THREE.MeshStandardMaterial({ color: '#ffffff', map: pay, emissive: '#ffffff', emissiveMap: pay, emissiveIntensity: 0.55, roughness: 0.2 }); pm2.userData.glowK = 0.55; GLOWS.push(pm2);
  box(W - 0.02, 0.2, 0.01, std('#1a1b22'), W / 2, 0.1 + 0.01, dz - 0.01, DR, 0.002); noInk(plane(W - 0.04, 0.15, bm, W / 2, 0.12, dz + 0.0155, DR));
  noInk(plane(W - 0.1, 0.13, pm2, W / 2, 0.795, dz + 0.0155, DR)); pan(W, 0.03, W / 2, 0.715, tr);
  // reel window: chrome surround + glass with the red pay line
  for (const [w, h, cx, cy] of [[0.46, 0.015, W / 2, 0.705], [0.46, 0.015, W / 2, 0.48], [0.015, 0.24, 0.05, 0.59], [0.015, 0.24, W - 0.05, 0.59]]) box(w, h, 0.034, tr, cx, cy, dz + 0.002, DR, 0.003);
  noInk(box(0.44, 0.006, 0.004, glowMat('#ff2a2a', 1.4), W / 2, 0.593, dz + 0.017, DR, 0)).castShadow = false;
  const gl = plane(0.44, 0.22, new THREE.MeshStandardMaterial({ color: '#cfe4ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false }), W / 2, 0.593, dz + 0.012, DR); gl.userData.noInk = true; gl.userData.noCheck = true;
  // the button deck (sloped) with BET, MAX and the big SPIN button
  { const BD = grp(DR, W / 2, 0.3, dz + 0.04); BD.rotation.x = -0.35; box(W, 0.1, 0.12, std('#2a2a34', { roughness: 0.4 }), 0, 0, 0, BD, 0.012); box(W + 0.004, 0.012, 0.124, tr, 0, 0.05, 0, BD, 0.003);
    [['#2a7aff', -0.18], ['#ffc21e', -0.08], ['#ff7a2a', 0.02]].forEach(([c, dx]) => noInk(box(0.07, 0.022, 0.045, glowMat(c, 0.9), dx, 0.058, 0.01, BD, 0.008)));
    const sb = noInk(cyl(0.04, 0.04, 0.025, glowMat('#22e05a', 1.1), 0.17, 0.06, 0.01, BD, 24)); cyl(0.046, 0.046, 0.012, tr, 0.17, 0.05, 0.01, BD, 24);
    box(0.05, 0.03, 0.012, tr, -0.2, 0.0, 0.062, BD, 0.004); }
  // inside face of the door: light sheet metal, a yellow SERVICE label, an inspection sheet, a lock bar and a harness to the buttons
  noInk(plane(W - 0.03, Hh - 0.05, std('#b8c0cc', { roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide }), W / 2, Hh / 2, dz - 0.016, DR, Math.PI));
  noInk(plane(0.16, 0.06, std('#ffffff', { map: canvasTex(256, 96, (c, Wc, Hc) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, Wc, Hc); c.fillStyle = '#1a1a22'; c.fillRect(0, 0, Wc, 10); c.fillRect(0, Hc - 10, Wc, 10); fitText(c, 'SERVICE', Wc / 2, Hc / 2 + 2, Wc - 20, 54, '#1a1a22'); }), roughness: 0.5 }), W * 0.6, 0.82, dz - 0.018, DR, Math.PI));
  noInk(plane(0.13, 0.17, std('#ffffff', { map: canvasTex(128, 168, (c, Wc, Hc) => { c.fillStyle = '#fbfbf4'; c.fillRect(0, 0, Wc, Hc); c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, Wc, 26); c.fillStyle = '#1a1a22'; for (let i = 0; i < 9; i++) c.fillRect(10, 40 + i * 13, 60 + (i * 37) % 48, 4); }), roughness: 0.7 }), W * 0.32, 0.6, dz - 0.018, DR, Math.PI));
  box(W - 0.1, 0.025, 0.02, std('#2a2c34', { metalness: 0.6 }), W / 2, 0.44, dz - 0.03, DR, 0.004); cyl(0.02, 0.02, 0.03, tr, W - 0.05, 0.4, dz - 0.03, DR, 14).rotation.x = Math.PI / 2;
  hc.slice(0, 4).forEach((c, i) => tube(DR, [[0.03, 0.2 + i * 0.012, dz - 0.03], [W * 0.3, 0.26 + i * 0.01, dz - 0.04], [W * 0.62, 0.3, dz - 0.035], [W * 0.66 + i * 0.02, 0.33, dz - 0.02]], c, 0.004));
  return { g: M, door: DH, reels, hinge: hs > 0 ? 'right' : 'left', setOpen: (k) => { DH.rotation.y = hs * k; } }; }
// a clamp work lamp (orange enamel shade), clamped at origin to a surface, aimed by ry / tilt
function clampLamp(set, p, x, y, z, ry, tilt = 0.9, inten = 1.4, col = '#ff8a1a') { const L = grp(p, x, y, z, ry), m = std(col, { roughness: 0.3, metalness: 0.2 }), mt = std('#2a2c34', { metalness: 0.6, roughness: 0.35 });
  box(0.05, 0.06, 0.06, mt, 0, 0.0, 0, L, 0.006); cyl(0.008, 0.008, 0.42, mt, 0, 0.24, 0, L, 8); const a2 = cyl(0.008, 0.008, 0.32, mt, 0, 0.5, 0.12, L, 8); a2.rotation.x = 1.0;
  const H2 = grp(L, 0, 0.58, 0.26); H2.rotation.x = tilt; cyl(0.03, 0.09, 0.12, m, 0, 0, 0, H2, 22); noInk(cyl(0.08, 0.08, 0.004, glowMat('#fff2c8', 3), 0, -0.062, 0, H2, 22)).castShadow = false;
  const l = pointLight(set, '#ffc070', inten, 2.6, 0, -0.2, 0.1, H2, 'lamp'); return L; }
// an enamel industrial pendant (deep green shade, warm bulb) hanging from y top to drop
function pendant(set, p, x, z, top, drop, col = '#1f7a5a', inten = 2.2) { const P = grp(p, x, 0, z); cyl(0.004, 0.004, drop, std('#1a1a1a'), 0, top - drop / 2, 0, P, 6);
  const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.24, 0.16, 28, 1, true), std(col, { roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide })), 0, top - drop - 0.06, 0, P); sh.castShadow = false;
  cyl(0.05, 0.05, 0.05, std(col, { roughness: 0.3 }), 0, top - drop + 0.03, 0, P, 16); noInk(sph(0.05, glowMat('#fff0c8', 2.6), 0, top - drop - 0.1, 0, P, 14, 10)).castShadow = false;
  pointLight(set, '#ffd49a', inten, 5.0, 0, top - drop - 0.2, 0, P, 'lamp'); return P; }
// a Russian samovar (brass urn, tap, teapot on top) on its tray, origin at the tray
function samovar(p, x, y, z, ry = 0, s = 1) { const S = grp(p, x, y, z, ry); S.scale.setScalar(s); const br = std('#e8a83a', { metalness: 0.85, roughness: 0.22 }), dk = std('#2a1a10', { roughness: 0.4 });
  box(0.36, 0.012, 0.3, br, 0, 0.006, 0, S, 0.004); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sph(0.018, br, a * 0.07, 0.03, b * 0.07, S, 10, 8);
  cyl(0.06, 0.09, 0.05, br, 0, 0.06, 0, S, 24); const prof = [[0.0, 0], [0.11, 0], [0.13, 0.04], [0.135, 0.12], [0.12, 0.2], [0.09, 0.24], [0.05, 0.25]].map(([a, b]) => new THREE.Vector2(a, b));
  add(new THREE.Mesh(new THREE.LatheGeometry(prof, 32), br), 0, 0.085, 0, S); for (const sx of [-1, 1]) { const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 14, Math.PI), dk), sx * 0.14, 0.27, 0, S); h.rotation.z = sx * Math.PI / 2; }
  const tp = cyl(0.008, 0.008, 0.07, br, 0, 0.13, 0.15, S, 8); tp.rotation.x = Math.PI / 2; box(0.03, 0.02, 0.02, dk, 0, 0.14, 0.185, S, 0.004);
  // teapot on the crown, painted with red flowers
  const pt = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { c.fillStyle = '#d0182e'; c.beginPath(); c.arc(25 + i * 52, 64, 18, 0, 7); c.fill(); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(25 + i * 52, 64, 6, 0, 7); c.fill(); c.fillStyle = '#2a8a3a'; c.beginPath(); c.ellipse(45 + i * 52, 84, 10, 5, 0.5, 0, 7); c.fill(); } c.fillStyle = '#1a3ac8'; c.fillRect(0, 0, W, 10); c.fillRect(0, H - 10, W, 10); });
  const tpg = grp(S, 0, 0.35, 0); sph(0.07, std('#ffffff', { map: pt, roughness: 0.25 }), 0, 0.05, 0, tpg, 22, 14).scale.set(1, 0.8, 1); cyl(0.02, 0.03, 0.02, std('#f4f2ee', { roughness: 0.25 }), 0, 0.1, 0, tpg, 14);
  const sp = cyl(0.01, 0.016, 0.07, std('#f4f2ee', { roughness: 0.25 }), 0.08, 0.06, 0, tpg, 10); sp.rotation.z = -0.9; return S; }
// a tea glass in a metal holder (podstakannik)
function teaHolder(p, x, y, z, s = 1) { const T = grp(p, x, y, z); T.scale.setScalar(s); const nk = std('#d8dce4', { metalness: 0.9, roughness: 0.25 });
  cyl(0.036, 0.03, 0.06, nk, 0, 0.03, 0, T, 18); const gl = cyl(0.032, 0.03, 0.1, std('#b8481a', { roughness: 0.06, transparent: true, opacity: 0.85 }), 0, 0.055, 0, T, 18); gl.userData.noInk = true;
  const h = add(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 12, Math.PI), nk), 0.038, 0.04, 0, T); h.rotation.z = -Math.PI / 2; const sp = cyl(0.002, 0.002, 0.13, nk, 0.012, 0.09, 0, T, 6); sp.rotation.z = -0.25; return T; }
// a stack of open-front parts bins (red / blue / yellow) on a shelf, faces +z
function partsBins(p, x, y, z, ry, n = 4, cols = ['#e8302a', '#2a6ad8', '#ffc21e', '#2ab84a'], seed = 1) { const B = grp(p, x, y, z, ry); const r = rng(seed);
  for (let i = 0; i < n; i++) { const c = cols[i % cols.length], m = std(c, { roughness: 0.4 }); const X = -((n - 1) * 0.15) / 2 + i * 0.15; box(0.14, 0.12, 0.22, m, X, 0.06, 0, B, 0.01);
    noInk(box(0.12, 0.05, 0.02, std(shade(c, 0.8), { roughness: 0.4 }), X, 0.035, 0.115, B, 0.004)); noInk(box(0.06, 0.025, 0.003, std('#fbfbf4'), X, 0.04, 0.126, B, 0));
    for (let j = 0; j < 4; j++) sph(0.012, std(['#c8ccd4', '#e8b830', '#1a1b22'][Math.floor(r() * 3)], { metalness: 0.7, roughness: 0.3 }), X - 0.03 + r() * 0.06, 0.12, -0.05 + r() * 0.1, B, 8, 6); }
  return B; }
// a spare reel drum standing on its side, and a coil of cable
function spareReel(p, x, y, z, ry, seed) { const R = grp(p, x, y, z, ry); const rt = reelTex(seed); const d = cyl(0.09, 0.09, 0.1, [std('#ffffff', { map: rt, roughness: 0.45 }), std('#3a3c46'), std('#3a3c46')], 0, 0.09, 0, R, 32); d.rotation.z = Math.PI / 2; cyl(0.03, 0.03, 0.04, std('#1a1b22'), 0.07, 0.09, 0, R, 12).rotation.z = Math.PI / 2; return R; }
function cableCoil(p, x, y, z, col = '#ffc21e', r0 = 0.09) { const C = grp(p, x, y, z); for (let i = 0; i < 5; i++) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(r0 - i * 0.004, 0.008, 6, 26), std(col, { roughness: 0.5 })), 0, 0.008 + i * 0.014, 0, C); t.rotation.x = Math.PI / 2; } return C; }
// an oscilloscope (green trace screen), faces +z
function scope(p, x, y, z, ry) { const O = grp(p, x, y, z, ry); box(0.34, 0.2, 0.3, std('#d8d4c8', { roughness: 0.4 }), 0, 0.1, 0, O, 0.015); box(0.35, 0.21, 0.02, std('#3a3c46', { roughness: 0.4 }), 0, 0.1, 0.15, O, 0.006);
  const st = canvasTex(256, 192, (c, W, H) => { c.fillStyle = '#04140a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,255,120,.25)'; c.lineWidth = 1; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * W / 10, 0); c.lineTo(i * W / 10, H); c.stroke(); } for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); }
    c.strokeStyle = '#5aff8a'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= W; i += 2) { const v = Math.floor(i / 32) % 2 ? 0.3 : 0.7; c.lineTo(i, H * v); } c.stroke(); });
  noInk(plane(0.15, 0.11, new THREE.MeshBasicMaterial({ map: st, toneMapped: false }), -0.07, 0.11, 0.161, O)); for (let i = 0; i < 6; i++) cyl(0.012, 0.012, 0.015, std(['#1a1b22', '#e8302a', '#ffc21e'][i % 3]), 0.06 + (i % 2) * 0.05, 0.16 - Math.floor(i / 2) * 0.045, 0.165, O, 12).rotation.x = Math.PI / 2;
  return O; }
// a desk office chair (low mesh back), sitter faces -z at ry 0, seat top ~0.5
function officeChair(p, x, z, ry, accent = '#2a8ad8') { const CH = grp(p, x, 0, z, ry), chB = std('#1c1c24', { roughness: 0.5 }), chR = std(accent, { roughness: 0.55 }), metal = std('#26282e', { metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.32, 0.03, 0.05, metal, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15, CH, 0.01); leg.rotation.y = a + Math.PI / 2; sph(0.03, chB, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, CH, 10, 8); }
  cyl(0.028, 0.035, 0.3, metal, 0, 0.23, 0, CH, 10); box(0.52, 0.09, 0.5, chB, 0, 0.43, 0, CH, 0.04); box(0.44, 0.03, 0.42, chR, 0, 0.485, 0, CH, 0.014);
  const BK = grp(CH, 0, 0.48, 0.25); BK.rotation.x = 0.16; box(0.06, 0.12, 0.05, metal, 0, 0.05, 0.02, BK, 0.01); box(0.48, 0.46, 0.06, chB, 0, 0.32, 0, BK, 0.05); box(0.4, 0.38, 0.02, chR, 0, 0.32, -0.03, BK, 0.012);
  for (const s of [-1, 1]) { box(0.04, 0.18, 0.04, metal, s * 0.27, 0.56, 0.02, CH, 0.01); box(0.07, 0.03, 0.24, chB, s * 0.27, 0.66, 0.0, CH, 0.012); } return CH; }
// keyboard with instanced keys (centre origin, on the desk top), mouse on a bright pad
function keyboard(p, x, y, z, ry = 0) { const KB = grp(p, x, y, z, ry); box(0.46, 0.022, 0.15, std('#2a2c34', { roughness: 0.35, metalness: 0.4 }), 0, 0.011, 0, KB, 0.008);
  const keyT = canvasTex(64, 64, (c, W, H) => { c.fillStyle = '#16171c'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8ecf4'; c.fillRect(18, 18, 16, 6); });
  const KI = new THREE.InstancedMesh(new RoundedBoxGeometry(0.022, 0.014, 0.022, 2, 0.004), std('#ffffff', { map: keyT, roughness: 0.45 }), 81); let ki = 0; const dm = new THREE.Object3D();
  for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { dm.position.set(-0.2 + i * 0.0267, 0.026, -0.052 + j * 0.026); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); }
  dm.position.set(0, 0.026, 0.074); dm.scale.set(6, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); KI.castShadow = true; KI.userData.noInk = true; KB.add(KI); return KB; }
function mousePad(p, x, y, z, ry = 0, a = '#ff3a7a', b = '#7a3aff') { const G = grp(p, x, y, z, ry); const padT = canvasTex(256, 200, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(W * 0.7, H * 0.3, 20 + i * 18, 0, 7); c.stroke(); } });
  noInk(box(0.24, 0.004, 0.2, std('#ffffff', { map: padT, roughness: 0.8 }), 0, 0.002, 0, G, 0.002)); const mb = sph(0.032, std('#1a1b22', { roughness: 0.3 }), 0, 0.016, 0, G, 20, 12); mb.scale.set(0.9, 0.55, 1.5); return G; }
// a phone on a little stand, screen faces +z, drawn with draw(ctx, W, H) (canvas 360 x 720)
function phoneStand(p, x, y, z, ry, draw) { const P = grp(p, x, y, z, ry); box(0.08, 0.012, 0.07, std('#2a2c34', { roughness: 0.4 }), 0, 0.006, 0, P, 0.004); const T = grp(P, 0, 0.012, -0.01); T.rotation.x = -0.25;
  box(0.07, 0.14, 0.008, std('#0e0f14', { roughness: 0.2 }), 0, 0.07, 0, T, 0.006); const s = liveScreen(0.062, 0.124, 360, 720, draw); s.mesh.position.set(0, 0.07, 0.0045); T.add(s.mesh); return s; }

// the painted St. Petersburg winter night outside the window: a canal running away to a vanishing point between pastel
// embankment facades with lit windows and snowy cornices, an arched bridge with glowing lamps, a cathedral with striped onion
// domes and a gold spire at the far end, falling snow. Painted on a 2400 x 1500 canvas (plane 8 x 5 m, z -4.3..3.7, y -1..4).
function drawPiterNight(x, W, H) { const r = rng(91), VX = 1050, VY = 790, HW = 1100, GY = 900;
  const P = (s, f, h = 0) => [VX + s * HW * f, VY + GY * f - h * f];
  // sky
  const sky = x.createLinearGradient(0, 0, 0, VY + 40); sky.addColorStop(0, '#0c1248'); sky.addColorStop(0.4, '#22268a'); sky.addColorStop(0.72, '#5a3aa0'); sky.addColorStop(0.9, '#c8608a'); sky.addColorStop(1, '#ff9a6a'); x.fillStyle = sky; x.fillRect(0, 0, W, VY + 40);
  for (let i = 0; i < 9; i++) { const cx = r() * W, cy = 150 + r() * 400; const g = x.createRadialGradient(cx, cy, 10, cx, cy, 260); g.addColorStop(0, 'rgba(160,140,220,.22)'); g.addColorStop(1, 'rgba(160,140,220,0)'); x.fillStyle = g; x.fillRect(cx - 260, cy - 260, 520, 520); }
  // the cathedral at the far end: brick body, white trim, five striped onion domes and a gold tent spire
  { const cx = VX + 20, base = VY + 30, s = 1.0; const glow = x.createRadialGradient(cx, base - 200, 20, cx, base - 200, 520); glow.addColorStop(0, 'rgba(255,190,120,.5)'); glow.addColorStop(1, 'rgba(255,160,100,0)'); x.fillStyle = glow; x.fillRect(cx - 520, base - 720, 1040, 760);
    x.fillStyle = '#c8583a'; x.fillRect(cx - 190 * s, base - 150 * s, 380 * s, 150 * s); x.fillStyle = '#f4ead8'; for (let i = 0; i < 7; i++) { x.fillRect(cx - 180 * s + i * 58 * s, base - 140 * s, 10 * s, 140 * s); } x.fillRect(cx - 195 * s, base - 156 * s, 390 * s, 10 * s);
    x.fillStyle = '#ffd27a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(cx - 150 * s + i * 60 * s, base - 70 * s, 12 * s, 26 * s, 0, Math.PI, 0); x.fill(); x.fillRect(cx - 162 * s + i * 60 * s, base - 70 * s, 24 * s, 40 * s); }
    // the tent spire (gold) in the middle
    x.fillStyle = '#e8b04a'; x.beginPath(); x.moveTo(cx - 46 * s, base - 150 * s); x.lineTo(cx, base - 470 * s); x.lineTo(cx + 46 * s, base - 150 * s); x.fill(); x.fillStyle = '#ffe28a'; x.beginPath(); x.moveTo(cx - 10 * s, base - 160 * s); x.lineTo(cx, base - 460 * s); x.lineTo(cx + 6 * s, base - 160 * s); x.fill();
    const onion = (ox, oy, R, a, b) => { x.save(); x.beginPath(); x.moveTo(ox - R, oy); x.bezierCurveTo(ox - R * 1.35, oy - R * 1.2, ox - R * 0.2, oy - R * 1.5, ox, oy - R * 2.3); x.bezierCurveTo(ox + R * 0.2, oy - R * 1.5, ox + R * 1.35, oy - R * 1.2, ox + R, oy); x.closePath(); x.fillStyle = a; x.fill(); x.clip();
      x.strokeStyle = b; x.lineWidth = R * 0.32; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(ox + i * R * 0.5 - R, oy + R * 0.2); x.quadraticCurveTo(ox + i * R * 0.5 + R * 0.6, oy - R, ox + i * R * 0.2, oy - R * 2.3); x.stroke(); } x.restore();
      x.fillStyle = '#ffe28a'; x.fillRect(ox - 3, oy - R * 2.3 - 40, 6, 40); x.fillRect(ox - 14, oy - R * 2.3 - 30, 28, 5); x.fillStyle = '#f4ead8'; x.fillRect(ox - R * 0.8, oy, R * 1.6, R * 1.2); };
    onion(cx - 140 * s, base - 200 * s, 34 * s, '#2aa86a', '#f4f2ee'); onion(cx + 140 * s, base - 200 * s, 34 * s, '#2a6ad8', '#ffd23a'); onion(cx - 80 * s, base - 260 * s, 28 * s, '#e8b04a', '#c86a1a'); onion(cx + 86 * s, base - 250 * s, 30 * s, '#d0302a', '#2aa86a'); onion(cx + 210 * s, base - 180 * s, 26 * s, '#ffd23a', '#2a6ad8'); }
  // far city band with dotted lights at the horizon
  x.fillStyle = '#2a2058'; x.fillRect(0, VY - 10, W, 60); for (let i = 0; i < 500; i++) { x.fillStyle = ['#ffd27a', '#ffffff', '#ffb04a'][i % 3]; x.fillRect(r() * W, VY - 6 + r() * 50, 3, 3); }
  // the canal: dark blue water with snow floes and lamp reflections
  { const [a1, b1] = P(-1, 1.3), [a2] = P(1, 1.3); x.fillStyle = '#16205a'; x.beginPath(); x.moveTo(VX - 6, VY + 40); x.lineTo(VX + 6, VY + 40); x.lineTo(a2, b1); x.lineTo(a1, b1); x.fill();
    for (let i = 0; i < 120; i++) { const f = 0.08 + Math.pow(r(), 0.8) * 1.1, s0 = (r() - 0.5) * 1.8; const [px, py] = P(s0, f); x.fillStyle = `rgba(230,240,255,${0.25 + r() * 0.35})`; x.beginPath(); x.ellipse(px, py, (20 + r() * 50) * f, (4 + r() * 6) * f, 0, 0, 7); x.fill(); } }
  // embankments and facades on both sides, far to near
  const COLS = ['#f2c84a', '#8ad8b8', '#f2a8b8', '#9ac8f0', '#f4e0b0', '#e8a060', '#c8e88a'];
  for (const side of [-1, 1]) { const blocks = []; let f = 0.06; while (f < 1.35) { const df = 0.05 + f * 0.28; blocks.push([f, f + df, 1500 + r() * 700, COLS[Math.floor(r() * COLS.length)]]); f += df; }
    for (const [fa, fb, h, col] of blocks) { const q = (u, vv) => { const ff = fa + (fb - fa) * u; return P(side * 1.32, ff, vv * h); };
      // facade
      const c0 = q(0, 0), c1 = q(1, 0), c2 = q(1, 1), c3 = q(0, 1); x.fillStyle = col; x.beginPath(); x.moveTo(...c0); x.lineTo(...c1); x.lineTo(...c2); x.lineTo(...c3); x.fill();
      x.fillStyle = 'rgba(30,20,80,.25)'; x.beginPath(); x.moveTo(...c0); x.lineTo(...c1); x.lineTo(...c2); x.lineTo(...c3); x.fill();
      // snowy cornice and roof
      const rf = (u) => P(side * (1.32 + 0.12), fa + (fb - fa) * u, h + 90); x.fillStyle = '#3a4a7a'; x.beginPath(); x.moveTo(...c3); x.lineTo(...c2); x.lineTo(...rf(1)); x.lineTo(...rf(0)); x.fill(); x.strokeStyle = '#f4f8ff'; x.lineWidth = Math.max(2, 16 * (fa + fb) / 2); x.beginPath(); x.moveTo(...c3); x.lineTo(...c2); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = Math.max(1, 8 * fa); x.beginPath(); x.moveTo(...rf(0)); x.lineTo(...rf(1)); x.stroke();
      // windows: 5 floors, lit warm or cool, white trims
      const nc = Math.max(2, Math.round((fb - fa) * 26)); for (let fl = 0; fl < 5; fl++) for (let i = 0; i < nc; i++) { const u0 = (i + 0.22) / nc, u1 = (i + 0.78) / nc, v0 = 0.12 + fl * 0.17, v1 = v0 + 0.1; const lit = r() < 0.62;
        const w0 = q(u0, v0), w1 = q(u1, v0), w2 = q(u1, v1), w3 = q(u0, v1); x.fillStyle = lit ? (r() < 0.8 ? '#ffd27a' : '#9ae0ff') : '#2a2a5a'; x.beginPath(); x.moveTo(...w0); x.lineTo(...w1); x.lineTo(...w2); x.lineTo(...w3); x.fill();
        if (fa > 0.25) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = Math.max(1, 3 * fa); x.beginPath(); x.moveTo(...w0); x.lineTo(...w1); x.stroke(); } }
      // the granite embankment with snow, iron railing and lamp posts
      const e0 = P(side, fa, 0), e1 = P(side, fb, 0), e2 = P(side * 1.32, fb, 0), e3 = P(side * 1.32, fa, 0), k0 = P(side, fa, 70), k1 = P(side, fb, 70);
      x.fillStyle = '#8a8aa8'; x.beginPath(); x.moveTo(...e0); x.lineTo(...e1); x.lineTo(...k1); x.lineTo(...k0); x.fill(); x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(...k0); x.lineTo(...k1); x.lineTo(...P(side * 1.32, fb, 70)); x.lineTo(...P(side * 1.32, fa, 70)); x.fill();
      x.strokeStyle = '#1a1a2a'; x.lineWidth = Math.max(1, 5 * fa); const rl0 = P(side * 1.02, fa, 160), rl1 = P(side * 1.02, fb, 160); x.beginPath(); x.moveTo(...rl0); x.lineTo(...rl1); x.stroke(); for (let i = 0; i <= 6; i++) { const u = i / 6, a0 = P(side * 1.02, fa + (fb - fa) * u, 70), a1 = P(side * 1.02, fa + (fb - fa) * u, 160); x.beginPath(); x.moveTo(...a0); x.lineTo(...a1); x.stroke(); }
      { const pb = P(side * 1.04, fa, 70), pt = P(side * 1.04, fa, 420); x.lineWidth = Math.max(1.5, 8 * fa); x.beginPath(); x.moveTo(...pb); x.lineTo(...pt); x.stroke(); const gR = 140 * fa; const g = x.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], gR); g.addColorStop(0, 'rgba(255,230,160,1)'); g.addColorStop(0.2, 'rgba(255,200,110,.75)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(pt[0] - gR, pt[1] - gR, gR * 2, gR * 2);
        x.fillStyle = 'rgba(255,200,110,.35)'; const [wx, wy] = P(side * 0.92, fa, 0); x.fillRect(wx - 10 * fa, wy, 20 * fa, 260 * fa); } } }
  // the arched bridge across the canal (f = 0.32) with four lamps and its reflection
  { const f = 0.32, a = P(-1.1, f, 0), b = P(1.1, f, 0), top = P(0, f, 240), deck0 = P(-1.12, f, 300), deck1 = P(1.12, f, 300);
    x.fillStyle = '#9a8ab0'; x.beginPath(); x.moveTo(deck0[0], deck0[1]); x.lineTo(deck1[0], deck1[1]); x.lineTo(b[0], b[1]); x.quadraticCurveTo(top[0], top[1] - 120 * f, a[0], a[1]); x.closePath(); x.fill();
    x.fillStyle = '#eef4ff'; x.fillRect(deck0[0], deck0[1] - 14 * f, deck1[0] - deck0[0], 18 * f); x.strokeStyle = '#1a1a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(deck0[0], deck0[1] - 70 * f); x.lineTo(deck1[0], deck1[1] - 70 * f); x.stroke();
    for (let i = 0; i <= 28; i++) { const px = deck0[0] + (deck1[0] - deck0[0]) * i / 28; x.beginPath(); x.moveTo(px, deck0[1] - 14 * f); x.lineTo(px, deck0[1] - 70 * f); x.stroke(); }
    for (const s of [-0.95, -0.32, 0.32, 0.95]) { const pb = P(s, f, 300), pt = P(s, f, 560); x.lineWidth = 4; x.beginPath(); x.moveTo(...pb); x.lineTo(...pt); x.stroke(); const g = x.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], 60); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(0.25, 'rgba(255,200,110,.8)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(pt[0] - 60, pt[1] - 60, 120, 120);
      x.fillStyle = 'rgba(255,200,110,.3)'; x.fillRect(pt[0] - 5, a[1] + 6, 10, 120); } }
  // falling snow
  for (let i = 0; i < 900; i++) { const px = r() * W, py = r() * H, s0 = 1 + r() * 3.5; x.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`; x.beginPath(); x.arc(px, py, s0, 0, 7); x.fill(); } }

// ===================================================================================================================
// THE ST. PETERSBURG LAB (2009-2014), a converted workshop / office at night, staged BRIGHT. Room x -3..3, z -2.5..2.4, ceiling 2.9.
// Back wall (z = -2.5) exposed red brick; the other walls Soviet two-tone (teal gloss below 1.4 m, warm cream above).
// - DESK A (hero) on the back wall at x -1.2: the hero widescreen U.monitor (canvas 1920 x 1080, drawLab), a side monitor
//   U.monitor2 (1280 x 720, drawLab 'calc'), keyboard, an orange desk lamp, a phone on a stand (U.phoneA, 360 x 720).
// - DESK B against the left side, analyst faces +x: laptop U.laptop (1000 x 625, drawLaptop), a phone on a stand (U.phoneB).
// - WORKBENCH on the back wall x 0.15..2.85 (top 0.63): three old slot machines; U.machines[0,1] doors open (circuit boards,
//   reels, harness), U.machines[2] shut and lit. Clamp lamps, a red tool chest with an oscilloscope by the bench.
// - WHITEBOARD over the bench U.board (2000 x 1000, lit, drawLabBoard). Shelves of machine parts on the left wall, a samovar
//   on a tea cabinet, a window on the right wall onto the snowy canal night, cast-iron radiator under it.
// Builder adds one child Group to `set`; userData: monitor (= screen), monitor2, laptop (= screen2), phoneA, phoneB, board,
//   machines [{ g, door, reels }], anchors, cams. Screens are { canvas, ctx, tex, mesh }: draw, then tex.needsUpdate = true.
// ===================================================================================================================
export function buildRoom(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); g.userData.name = 'lab'; const U = g.userData, Ht = 2.9, P = Math.PI, X0 = -3, X1 = 3, Z0 = -2.5, Z1 = 3.3, SPLIT = 1.4;
  const T = { floor: K.planks(THREE, { base: '#d8a468', n: 7, seed: 241, nails: false, butt: false }), brick: tileTex({ a: '#cc6446', grout: '#ecdcc4', n: 8, seed: 242, w: 1024, brick: true }),
    teal: plasterTex({ base: '#1d8a7e', seed: 243 }), cream: plasterTex({ base: '#f4d8a4', seed: 244 }), ceil: plasterTex({ base: '#f4eee2', seed: 245 }), oak: K.planks(THREE, { base: '#c8945a', n: 6, seed: 246, nails: false, butt: false }),
    walnut: K.planks(THREE, { base: '#8a5634', n: 5, seed: 247, nails: false, butt: false }), block: K.planks(THREE, { base: '#d8a060', n: 9, seed: 248, nails: false, butt: true }) };
  const white = std('#f6f4ee', { roughness: 0.45 }), blk = std('#1a1b22', { roughness: 0.42 }), metal = std('#26282e', { metalness: 0.6, roughness: 0.35 }), chrome = std('#c8ccd4', { metalness: 0.8, roughness: 0.25 });
  // ---- shell
  tbox(6.4, 0.2, 6.2, T.floor, 1.2, 0, -0.1, 0.4, g, { roughness: 0.55 });
  tbox(6.4, Ht + 0.2, 0.2, T.brick, 1.0, 0, Ht / 2, Z0 - 0.1, g, { roughness: 0.85 });
  const wall2 = (pieces, fn) => pieces.forEach(([a0, a1, y0, y1]) => { if (y0 < SPLIT) fn(a0, a1, y0, Math.min(y1, SPLIT), T.teal, { roughness: 0.35 }); if (y1 > SPLIT) fn(a0, a1, Math.max(y0, SPLIT), y1, T.cream, {}); });
  wall2([[Z0 - 0.2, Z1 + 0.2, -0.1, Ht + 0.1]], (a0, a1, y0, y1, Tx, o) => tbox(0.2, y1 - y0, a1 - a0, Tx, 2, X0 - 0.1, (y0 + y1) / 2, (a0 + a1) / 2, g, o));
  const WZ0 = -1.3, WZ1 = 0.7, WY0 = 0.85, WY1 = 2.35;
  wall2([[Z0 - 0.2, WZ0, -0.1, Ht + 0.1], [WZ0, WZ1, -0.1, WY0], [WZ0, WZ1, WY1, Ht + 0.1], [WZ1, Z1 + 0.2, -0.1, Ht + 0.1]], (a0, a1, y0, y1, Tx, o) => tbox(0.2, y1 - y0, a1 - a0, Tx, 2, X1 + 0.1, (y0 + y1) / 2, (a0 + a1) / 2, g, o));
  wall2([[X0 - 0.2, X1 + 0.2, -0.1, Ht + 0.1]], (a0, a1, y0, y1, Tx, o) => tbox(a1 - a0, y1 - y0, 0.2, Tx, 2, (a0 + a1) / 2, (y0 + y1) / 2, Z1 + 0.1, g, o));
  tbox(6.4, 0.2, 6.2, T.ceil, 2, 0, Ht + 0.1, 0.4, g, { roughness: 1 });
  g.children.forEach(m => { m.userData.noInk = true; m.castShadow = false; });
  // dark red dado line at the colour split, skirting
  const dado = std('#8a1a22', { roughness: 0.4 }); box(0.02, 0.04, Z1 - Z0, dado, X0 + 0.01, SPLIT, (Z0 + Z1) / 2, g, 0.004); box(X1 - X0, 0.04, 0.02, dado, 0, SPLIT, Z1 - 0.01, g, 0.004);
  for (const [z0, z1] of [[Z0, WZ0], [WZ1, Z1]]) box(0.02, 0.04, z1 - z0, dado, X1 - 0.01, SPLIT, (z0 + z1) / 2, g, 0.004);
  box(0.02, 0.1, Z1 - Z0, white, X0 + 0.01, 0.05, (Z0 + Z1) / 2, g, 0.004); box(0.02, 0.1, Z1 - Z0, white, X1 - 0.01, 0.05, (Z0 + Z1) / 2, g, 0.004); box(X1 - X0, 0.1, 0.02, white, 0, 0.05, Z1 - 0.01, g, 0.004);
  // ceiling: two painted steel I-beams, a cable tray and conduit
  { const bm = std('#2a4a9a', { roughness: 0.4, metalness: 0.4 }); for (const z of [-1.2, 0.9]) { box(X1 - X0, 0.025, 0.18, bm, 0, Ht - 0.0125, z, g, 0.004); box(X1 - X0, 0.2, 0.025, bm, 0, Ht - 0.12, z, g, 0.004); box(X1 - X0, 0.025, 0.18, bm, 0, Ht - 0.2, z, g, 0.004); }
    const ct = std('#b8bec8', { metalness: 0.6, roughness: 0.35 }); box(0.25, 0.04, Z1 - Z0, ct, 2.0, Ht - 0.32, (Z0 + Z1) / 2, g, 0.004); for (const s of [-1, 1]) box(0.01, 0.06, Z1 - Z0, ct, 2.0 + s * 0.125, Ht - 0.3, (Z0 + Z1) / 2, g, 0);
    ['#e8302a', '#ffd23a', '#2a6ad8', '#1a1b22'].forEach((c, j) => noInk(cyl(0.012, 0.012, Z1 - Z0, std(c, { roughness: 0.5 }), 1.93 + j * 0.045, Ht - 0.285, (Z0 + Z1) / 2, g, 6)).rotation.x = P / 2);
    noInk(cyl(0.014, 0.014, Z1 - Z0, chrome, -2.85, Ht - 0.08, (Z0 + Z1) / 2, g, 8)).rotation.x = P / 2; }
  // enamel pendants: over desk A, over the bench, over desk B
  pendant(set, g, -1.4, -1.55, Ht, 0.8, '#1f7a5a', 1.9); pendant(set, g, -0.6, 0.45, Ht, 0.85, '#2a6ad8', 1.7);
  // a ceiling track with three black spot cans aimed at the bench
  { const tk = std('#1a1b22', { roughness: 0.4, metalness: 0.4 }); box(2.4, 0.03, 0.04, tk, 1.15, Ht - 0.015, -1.45, g, 0.006); for (const x of [0.3, 1.15, 2.0]) { const SP = grp(g, x, Ht - 0.03, -1.45); SP.rotation.x = 0.7; cyl(0.045, 0.05, 0.13, tk, 0, -0.08, 0, SP, 16); noInk(cyl(0.042, 0.042, 0.004, glowMat('#fff0c8', 2.6), 0, -0.147, 0, SP, 16)).castShadow = false; } pointLight(set, '#ffe2b8', 1.6, 3.6, 1.15, 2.2, -1.75, g, 'lamp'); }

  // =============================== DESK A (hero) at x -1.2 ===============================
  const DA = grp(g, -1.4, 0, 0); const deskW = texM(T.walnut, { roughness: 0.45 });
  box(1.6, 0.045, 0.78, deskW, 0, 0.7375, -1.89, DA, 0.012);
  for (const s of [-1, 1]) { box(0.05, 0.7, 0.05, metal, s * 0.74, 0.36, -1.58, DA, 0.008); box(0.05, 0.7, 0.05, metal, s * 0.74, 0.36, -2.2, DA, 0.008); box(0.05, 0.05, 0.62, metal, s * 0.74, 0.69, -1.89, DA, 0.008); box(0.05, 0.05, 0.62, metal, s * 0.74, 0.05, -1.89, DA, 0.008); }
  box(1.43, 0.04, 0.03, metal, 0, 0.5, -2.2, DA, 0.006);
  // HERO MONITOR: screen centre (-1.4, 1.17, -2.006) set-local, 0.76 x 0.4275, facing +z, nothing in front of it
  { const MON = grp(DA); U.monitorGroup = MON; const bez = std('#16171c', { roughness: 0.32 }), bezE = std('#2c2e36', { roughness: 0.3, metalness: 0.4 });
    box(0.8, 0.47, 0.035, bez, 0, 1.165, -2.025, MON, 0.012); box(0.74, 0.4, 0.05, bezE, 0, 1.17, -2.06, MON, 0.04);
    box(0.16, 0.022, 0.012, bezE, 0, 0.94, -2.0, MON, 0.004); noInk(box(0.012, 0.006, 0.004, ledMat('#4ab8ff', 2), 0.34, 0.942, -2.006, MON, 0)).castShadow = false;
    box(0.07, 0.34, 0.03, metal, 0, 0.93, -2.1, MON, 0.012).rotation.x = 0.06; box(0.32, 0.016, 0.22, metal, 0, 0.768, -2.08, MON, 0.008);
    const scr = liveScreen(0.76, 0.4275, 1920, 1080, (x, W, H) => drawLab(x, W, H, { mode: 'video' })); scr.mesh.position.set(0, 1.17, -2.006); MON.add(scr.mesh); U.monitor = scr; U.screen = scr; }
  pointLight(set, '#7ad8ff', 1.8, 2.6, 0, 1.15, -1.55, DA, 'fixed');   // the screen's glow on the desk and the analyst's face
  // side monitor (left, angled to the chair): number columns
  { const M2 = grp(DA, -0.62, 0.76, -1.98, 0.5); const bez = std('#16171c', { roughness: 0.32 }); box(0.5, 0.3, 0.03, bez, 0, 0.33, 0, M2, 0.01); box(0.05, 0.2, 0.03, metal, 0, 0.12, -0.03, M2, 0.008); box(0.2, 0.014, 0.15, metal, 0, 0.007, -0.03, M2, 0.006);
    const s2 = liveScreen(0.464, 0.261, 1280, 720, (x, W, H) => drawLab(x, W, H, { mode: 'calc', k: 0.45 })); s2.mesh.position.set(0, 0.33, 0.0155); M2.add(s2.mesh); U.monitor2 = s2; }
  U.keyboard = keyboard(DA, 0, 0.76, -1.7); U.mouse = mousePad(DA, 0.38, 0.76, -1.7, -0.1);
  U.phoneA = phoneStand(DA, 0.46, 0.76, -1.98, -0.25, (x, W, H) => { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); machineFront(x, 0, 30, W, H - 60, { off: [0.2, 1.4, 2.7], blur: 1, t: 1 }); recDot(x, 40, 60, 0, 0.8); });
  // the orange desk lamp, back-right, aimed at the keyboard
  { const LP = grp(DA, -0.74, 0.76, -2.28, 0.6); LP.scale.setScalar(1.2); const lampM = std('#ff8a1a', { roughness: 0.32, metalness: 0.2 });
    cyl(0.07, 0.08, 0.025, blk, 0, 0.012, 0, LP, 20); const la = cyl(0.01, 0.01, 0.42, metal, 0.0, 0.22, 0.04, LP, 8); la.rotation.x = 0.2; const lb = cyl(0.01, 0.01, 0.34, metal, 0, 0.47, 0.2, LP, 8); lb.rotation.x = 1.25;
    sph(0.018, metal, 0, 0.42, 0.08, LP, 10, 8); const H2 = grp(LP, 0, 0.5, 0.36); H2.rotation.x = 0.5; cyl(0.04, 0.085, 0.1, lampM, 0, 0, 0, H2, 22); noInk(cyl(0.075, 0.075, 0.004, glowMat('#fff3c8', 3), 0, -0.052, 0, H2, 22)).castShadow = false;
    pointLight(set, '#ffc070', 1.5, 2.4, 0, 0.36, 0.42, LP, 'lamp'); }
  teaHolder(DA, -0.36, 0.76, -1.58, 1.1);
  { const nb = box(0.17, 0.012, 0.23, std('#2a6ad8', { roughness: 0.6 }), 0.7, 0.766, -1.66, DA, 0.004); nb.rotation.y = -0.2;
    const np = plane(0.16, 0.22, std('#ffffff', { map: canvasTex(256, 352, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a8c8e8'; c.lineWidth = 2; for (let i = 1; i < 14; i++) { c.beginPath(); c.moveTo(0, i * 25); c.lineTo(W, i * 25); c.stroke(); }
      c.fillStyle = '#16306e'; c.font = '700 24px "DejaVu Sans Mono", monospace'; for (let i = 0; i < 12; i++) c.fillText(NUMS(i, 2).slice(0, 2) + ' ' + NUMS(i, 3).slice(0, 2) + ' ' + NUMS(i, 1).slice(0, 2), 20, 20 + i * 25); c.strokeStyle = '#d0182e'; c.lineWidth = 4; c.beginPath(); c.ellipse(80, 132, 70, 18, 0, 0, 7); c.stroke(); }), roughness: 0.8 }), 0.7, 0.7735, -1.66, DA);
    np.rotation.set(-P / 2, 0, 0.2); np.userData.noInk = true; }
  { const PR = grp(DA, -0.5, 0.76, -1.75, 0.15); for (let i = 0; i < 6; i++) { const sh = box(0.21, 0.003, 0.297, std('#fbfbf6', { roughness: 0.85 }), (i % 2) * 0.01, 0.002 + i * 0.004, 0, PR, 0); sh.rotation.y = (i - 3) * 0.03; sh.userData.noInk = true; }
    const top = plane(0.2, 0.28, std('#ffffff', { map: canvasTex(256, 360, (c, W, H) => { c.fillStyle = '#fbfbf6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a22'; c.font = '700 16px "DejaVu Sans Mono", monospace'; for (let i = 0; i < 18; i++) c.fillText(`${String(i * 13 + 400).padStart(5, '0')}  ${NUMS(i, 4)}  ${NUMS(i, 5).slice(0, 3)}`, 16, 24 + i * 18); c.fillStyle = 'rgba(255,230,60,.55)'; c.fillRect(10, 24 + 8 * 18 - 14, W - 20, 18); }), roughness: 0.85 }), 0, 0.027, 0, PR); top.rotation.x = -P / 2; top.userData.noInk = true; }
  headphones(DA, -0.18, 0.76, -2.22, 0.3, '#e8302a');
  // PC tower under the desk, power strip, cables
  { const PC = grp(DA, 0.52, 0, -2.0); box(0.2, 0.46, 0.45, blk, 0, 0.24, 0, PC, 0.014); noInk(box(0.012, 0.36, 0.004, ledMat('#3ab8ff', 2.2), -0.06, 0.24, 0.233, PC, 0)).castShadow = false; noInk(box(0.008, 0.008, 0.004, ledMat('#3aff6a', 2), 0.04, 0.39, 0.233, PC, 0)).castShadow = false; for (let k2 = 0; k2 < 5; k2++) box(0.12, 0.006, 0.004, std('#3a3c46'), 0.02, 0.08 + k2 * 0.02, 0.233, PC, 0); }
  tube(DA, [[0.02, 0.92, -2.2], [0.05, 0.78, -2.26], [0.0, 0.66, -2.16], [0.25, 0.4, -2.3], [0.45, 0.3, -2.2]], '#16161c', 0.006); tube(DA, [[-0.6, 0.9, -2.05], [-0.62, 0.72, -2.3], [-0.3, 0.3, -2.35], [0.45, 0.2, -2.2]], '#16161c', 0.006);
  tube(DA, [[0.46, 0.77, -1.98], [0.55, 0.74, -2.2], [0.6, 0.4, -2.3], [0.52, 0.1, -2.2]], '#f4f2ee', 0.003);
  U.chairA = officeChair(DA, 0, -0.95, 0, '#ff7a2a');
  // a red-and-navy rug under desk A's chair
  { const rg = box(1.7, 0.012, 1.3, [std('#a81e2a'), std('#a81e2a'), texM(rugTex((x, W, H, r) => { x.fillStyle = '#a81e2a'; x.fillRect(0, 0, W, H); const b = (m, c) => { x.fillStyle = c; x.fillRect(m, m, W - 2 * m, H - 2 * m); }; b(30, '#1e2a6a'); b(70, '#e8a632'); b(86, '#a81e2a'); b(150, '#f2e6cc'); b(166, '#c8282a');
      for (let i = 0; i < 5; i++) { const cy = 260 + i * 120; x.fillStyle = i % 2 ? '#1e2a6a' : '#e8a632'; x.beginPath(); x.moveTo(W / 2, cy - 50); x.lineTo(W / 2 + 200, cy); x.lineTo(W / 2, cy + 50); x.lineTo(W / 2 - 200, cy); x.fill(); } }, 251), { roughness: 0.95 }), std('#a81e2a'), std('#a81e2a'), std('#a81e2a')], -1.4, 0.006, -1.0, g, 0); rg.userData.noInk = true; }

  // =============================== DESK B (centre-left; the analyst faces +x, his back to the left wall) ===============================
  const DB = grp(g, -0.1, 0, 0.45); const lam = std('#f4efe4', { roughness: 0.42 });
  box(0.7, 0.04, 1.3, lam, 0, 0.74, 0, DB, 0.01); box(0.72, 0.02, 1.32, std('#e8643a', { roughness: 0.4 }), 0, 0.715, 0, DB, 0.004);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.72, 0.04, chrome, sx * 0.31, 0.36, sz * 0.6, DB, 0.006);
  box(0.02, 0.4, 1.2, std('#e8643a', { roughness: 0.4 }), 0.33, 0.45, 0, DB, 0.004);   // modesty panel on the room side
  // the laptop, facing -x (toward the seated analyst); base centre at x -1.68
  { const M2 = grp(DB, -0.13, 0.76, 0, -P / 2); const lapM = std('#9ea2ac', { roughness: 0.35, metalness: 0.55 }), lapD = std('#1a1b20', { roughness: 0.4 });
    box(0.36, 0.02, 0.25, lapM, 0, 0.01, 0, M2, 0.008);
    const lkT = canvasTex(360, 250, (c, W, H) => { c.fillStyle = '#8a8e98'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) { c.fillStyle = '#1a1b20'; rr(c, 14 + i * 26, 14 + j * 25, 22, 21, 3); c.fill(); c.fillStyle = '#d8dce4'; c.fillRect(20 + i * 26, 22 + j * 25, 7, 3); } c.fillStyle = '#767a84'; rr(c, W / 2 - 60, H - 70, 120, 64, 6); c.fill(); });
    const lk = plane(0.34, 0.235, std('#ffffff', { map: lkT, roughness: 0.4 }), 0, 0.0205, 0.005, M2); lk.rotation.x = -P / 2; lk.userData.noInk = true;
    const LID = grp(M2, 0, 0.02, -0.125); LID.rotation.x = -0.2; box(0.36, 0.24, 0.012, lapM, 0, 0.12, -0.006, LID, 0.008); box(0.34, 0.215, 0.003, lapD, 0, 0.123, 0.001, LID, 0.003);
    const s3 = liveScreen(0.32, 0.2, 1000, 625, (x, W, H) => drawLaptop(x, W, H, { k: 0.6 })); s3.mesh.position.set(0, 0.123, 0.0028); LID.add(s3.mesh); U.laptop = s3; U.screen2 = s3; }
  pointLight(set, '#bcdcff', 1.1, 2.0, -0.45, 1.05, 0, DB, 'fixed');   // laptop glow on analyst B
  U.phoneB = phoneStand(DB, -0.12, 0.76, -0.38, -P / 2 + 0.45, (x, W, H) => { x.fillStyle = '#12214a'; x.fillRect(0, 0, W, H); phoneIcon(x, W / 2, 200, 220, '#ffffff', '#1ac85a'); fitText(x, 'CALLING', W / 2, 400, W - 40, 64, '#ffffff'); fitText(x, 'PLAYER 3', W / 2, 480, W - 40, 50, '#8ab8ff', 700); x.fillStyle = '#e8302a'; x.beginPath(); x.arc(W / 2, 620, 50, 0, 7); x.fill(); });
  mousePad(DB, -0.12, 0.76, 0.32, -P / 2, '#2ad8c8', '#2a6ad8'); headphones(DB, 0.15, 0.76, 0.45, 1.2, '#ffd23a'); mug(DB, 0.18, 0.76, -0.5, '#e8302a', 0.6); teaHolder(DB, 0.05, 0.76, 0.2, 1.05);
  { const nb = box(0.15, 0.012, 0.21, std('#ffd23a', { roughness: 0.6 }), 0.15, 0.766, -0.15, DB, 0.004); nb.rotation.y = 0.4; } can(DB, 0.22, 0.76, 0.05, '#3aff6a', 'VOLT', 0.4);
  { const ph = box(0.065, 0.008, 0.13, std('#0e0f14', { roughness: 0.2 }), 0.1, 0.764, -0.62, DB, 0.006); ph.rotation.y = 0.7; } { const ph = box(0.065, 0.008, 0.13, std('#e8e8ec', { roughness: 0.2 }), -0.02, 0.764, -0.6, DB, 0.006); ph.rotation.y = -0.3; }
  tube(DB, [[0.02, 0.77, -0.05], [0.2, 0.76, -0.1], [0.32, 0.7, -0.2], [0.34, 0.3, -0.3], [0.3, 0.02, -0.5]], '#f4f2ee', 0.004);
  U.chairB = officeChair(g, -1.0, 0.45, -P / 2, '#2a8ad8');

  // a teal-and-gold rug under desk B, a box of reels and a coil of cable on the floor in front
  { const rg = box(1.9, 0.012, 1.5, [std('#1d8a7e'), std('#1d8a7e'), texM(rugTex((x, W, H, r) => { x.fillStyle = '#1d8a7e'; x.fillRect(0, 0, W, H); const b = (m, c) => { x.fillStyle = c; x.fillRect(m, m, W - 2 * m, H - 2 * m); }; b(30, '#e8a632'); b(54, '#1d8a7e'); b(120, '#f2e6cc'); b(136, '#2a3a8a');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = 260 + i * 170, cy = 260 + j * 170; x.fillStyle = (i + j) % 2 ? '#e8a632' : '#c8282a'; x.beginPath(); x.moveTo(cx, cy - 60); x.lineTo(cx + 60, cy); x.lineTo(cx, cy + 60); x.lineTo(cx - 60, cy); x.fill(); } }, 261), { roughness: 0.95 }), std('#1d8a7e'), std('#1d8a7e'), std('#1d8a7e')], -0.55, 0.006, 0.5, g, 0); rg.userData.noInk = true; rg.rotation.y = 0.05; }
  { const FB = grp(g, 1.05, 0, 1.55, 0.4); box(0.5, 0.32, 0.4, std('#c8a070', { roughness: 0.8 }), 0, 0.16, 0, FB, 0.01); for (const s of [-1, 1]) { const fl = box(0.5, 0.01, 0.2, std('#d8b07a', { roughness: 0.8 }), 0, 0.33, s * 0.28, FB, 0.003); fl.rotation.x = s * 0.5; } for (let i = 0; i < 2; i++) spareReel(FB, -0.1 + i * 0.16, 0.24, 0, 0.2, 500 + i); }
  cableCoil(g, 0.45, 0.0, 1.15, '#e8302a', 0.12); cableCoil(g, 1.6, 0.0, 0.9, '#2a6ad8', 0.1);
  // =============================== THE WORKBENCH and the slot machines ===============================
  { const BN = grp(g, 1.15, 0, -2.12), frm = std('#2a5ad8', { roughness: 0.4, metalness: 0.4 }); box(2.7, 0.06, 0.76, texM(T.block, { roughness: 0.5 }), 0, 0.6, 0, BN, 0.01);
    for (const sx of [-1.3, 0, 1.3]) for (const sz of [-0.33, 0.33]) box(0.06, 0.57, 0.06, frm, sx, 0.285, sz, BN, 0.008); box(2.66, 0.05, 0.05, frm, 0, 0.12, 0.33, BN, 0.006); box(2.66, 0.05, 0.05, frm, 0, 0.12, -0.33, BN, 0.006);
    box(2.6, 0.025, 0.66, std('#c8a070', { roughness: 0.6 }), 0, 0.15, 0, BN, 0.004);
    // under the bench: a machine's spare cabinet door, a crate of reels, a cable reel
    { const CR = grp(BN, -0.85, 0.162, 0.0); box(0.5, 0.22, 0.4, std('#c8a070', { roughness: 0.7 }), 0, 0.11, 0, CR, 0.01); for (let i = 0; i < 3; i++) spareReel(CR, -0.14 + i * 0.14, 0.13, 0, 0, 300 + i); }
    { const CR2 = grp(BN, 0.5, 0.162, 0.05); cyl(0.17, 0.17, 0.04, std('#e8302a', { roughness: 0.5 }), 0, 0.17, -0.1, CR2, 24).rotation.x = P / 2; cyl(0.17, 0.17, 0.04, std('#e8302a', { roughness: 0.5 }), 0, 0.17, 0.1, CR2, 24).rotation.x = P / 2; const cc = cyl(0.12, 0.12, 0.17, std('#ffd23a', { roughness: 0.5 }), 0, 0.17, 0, CR2, 24); cc.rotation.x = P / 2; }
    box(0.5, 0.36, 0.3, std('#ffd23a', { roughness: 0.6 }), 1.0, 0.36, 0.1, BN, 0.02); }
  U.machines = [slotMachine(g, 0.04, 0.63, -2.21, 0.05, { col: '#d01a26', open: 2.6, title: 'LUCKY 7', seed: 1, board: 'RNG' }),
    slotMachine(g, 1.1, 0.63, -2.21, 0, { col: '#1e4ad0', trim: '#ffd23a', open: 2.6, hinge: 'right', title: 'STAR 7', seed: 2, art: '#5ac8ff', board: 'RNG' }),
    slotMachine(g, 2.25, 0.63, -2.2, -0.08, { col: '#d89a1a', trim: '#f4f2ee', open: 0, title: 'CHERRY', seed: 3, art: '#ff6a8a', board: 'U3' })];
  // bench tools in front of the machines: a board pulled out with test clips, a multimeter, screwdrivers, pliers, a soldering station
  { const BT = grp(g, -0.35, 0.63, 0); const pb = box(0.3, 0.008, 0.19, [std('#1e7a3e'), std('#1e7a3e'), std('#ffffff', { map: pcbTex(77, 'RNG'), roughness: 0.5 }), std('#1e7a3e'), std('#1e7a3e'), std('#1e7a3e')], 1.06, 0.006, -1.85, BT, 0.002); pb.rotation.y = 0.25;
    for (const [c, a, b] of [['#e8302a', [1.0, 0.02, -1.86], [1.2, 0.12, -1.9]], ['#1a1b22', [1.1, 0.02, -1.82], [1.22, 0.1, -1.88]]]) tube(BT, [a, [(a[0] + b[0]) / 2, 0.16, -1.8], b, [1.3, 0.05, -1.95]], c, 0.004);
    { const MM = grp(BT, 0.95, 0, -1.82, 0.4); box(0.09, 0.03, 0.17, std('#ffc21e', { roughness: 0.5 }), 0, 0.015, 0, MM, 0.012); noInk(plane(0.06, 0.04, new THREE.MeshBasicMaterial({ map: canvasTex(128, 80, (c, W, H) => { c.fillStyle = '#b8c8a0'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '700 44px "DejaVu Sans Mono", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('5.02', W / 2, H / 2); }), toneMapped: false }), 0, 0.031, -0.04, MM)).rotation.x = -P / 2; cyl(0.022, 0.022, 0.008, blk, 0, 0.032, 0.03, MM, 14); }
    for (let i = 0; i < 3; i++) { const SD = grp(BT, 1.86 + i * 0.03, 0, -1.84, 0.3 + i * 0.25); const hd = cyl(0.011, 0.011, 0.09, std(['#e8302a', '#ffd23a', '#2a6ad8'][i], { roughness: 0.4 }), 0, 0.011, 0, SD, 10); hd.rotation.x = P / 2; const sh = cyl(0.003, 0.003, 0.1, chrome, 0, 0.011, 0.09, SD, 6); sh.rotation.x = P / 2; }
    { const SS = grp(BT, 0.25, 0, -2.3, 0.3); box(0.14, 0.08, 0.13, std('#2a5ad8', { roughness: 0.4 }), 0, 0.04, 0, SS, 0.01); noInk(box(0.06, 0.025, 0.003, glowMat('#ff3a2a', 1.4), 0, 0.05, 0.066, SS, 0)); const ir = cyl(0.006, 0.004, 0.2, chrome, 0.06, 0.18, 0.02, SS, 8); ir.rotation.z = -0.6; cyl(0.012, 0.012, 0.08, std('#ffd23a'), 0.0, 0.12, 0.02, SS, 10).rotation.z = -0.6; } }
  clampLamp(set, g, 1.82, 0.63, -2.38, -0.15, 0.95, 1.3, '#2ab8a0');
  pointLight(set, '#ffe0b0', 1.3, 2.6, 0.57, 1.2, -1.35, g, 'fixed');   // bench work light into the open cabinets
  // red rolling tool chest with an oscilloscope, in the corner right of the bench
  { const TC = grp(g, 2.74, 0, -2.15, -0.15), rc = std('#d01a26', { roughness: 0.3, metalness: 0.3 }); box(0.52, 0.86, 0.5, rc, 0, 0.48, 0, TC, 0.012);
    for (let i = 0; i < 6; i++) { box(0.48, 0.12, 0.012, std('#e8242e', { roughness: 0.3, metalness: 0.3 }), 0, 0.15 + i * 0.13, 0.252, TC, 0.004); box(0.3, 0.015, 0.02, chrome, 0, 0.19 + i * 0.13, 0.262, TC, 0.004); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.035, 0.035, 0.03, blk, sx * 0.2, 0.035, sz * 0.2, TC, 12).rotation.z = P / 2;
    box(0.54, 0.02, 0.52, blk, 0, 0.92, 0, TC, 0.006); partsBins(TC, 0, 0.93, 0.0, 0, 3, ['#2a6ad8', '#ffc21e', '#2ab84a'], 9); cableCoil(TC, 0.12, 1.06, -0.12, '#2a6ad8', 0.07); }
  scope(g, 0.57, 0.63, -2.3, 0.0); tube(g, [[0.66, 0.73, -2.14], [0.7, 0.8, -1.98], [0.72, 0.66, -1.86]], '#ffd23a', 0.004); tube(g, [[0.5, 0.73, -2.14], [0.55, 0.78, -1.98], [0.66, 0.65, -1.88]], '#2a6ad8', 0.004);

  // =============================== WHITEBOARD over the bench ===============================
  { const WB = grp(g, 1.15, 2.3, Z0); box(2.08, 1.08, 0.04, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0.02, WB, 0.012);
    const wb = liveScreen(2.0, 1.0, 2000, 1000, drawLabBoard); wb.mesh.material = new THREE.MeshStandardMaterial({ map: wb.tex, roughness: 0.4 }); wb.mesh.position.set(0, 0, 0.045); WB.add(wb.mesh); U.board = wb; U.whiteboard = wb;
    box(1.4, 0.03, 0.07, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 0, -0.55, 0.05, WB, 0.006); ['#141414', '#d0182e', '#16306e', '#0a7a3a'].forEach((c, j) => { const mk = cyl(0.01, 0.01, 0.13, std(c, { roughness: 0.4 }), -0.4 + j * 0.06, -0.52, 0.06, WB, 8); mk.rotation.z = P / 2; }); }
  // a wall clock and a calendar on the brick left of the whiteboard
  { const CK = grp(g, -2.4, 2.35, Z0 + 0.005), R = 0.16; cyl(R + 0.025, R + 0.025, 0.05, std('#e8302a', { roughness: 0.4 }), 0, 0, 0.025, CK, 36).rotation.x = P / 2;
    noInk(add(new THREE.Mesh(new THREE.CircleGeometry(R, 36), std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { const c = W / 2; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { x.save(); x.translate(c, c); x.rotate(i / 12 * P * 2); x.fillStyle = '#14161c'; x.fillRect(-4, -118, 8, i % 3 ? 16 : 26); x.restore(); }
      const hand = (a, L, w) => { x.save(); x.translate(c, c); x.rotate(a); x.fillStyle = '#14161c'; x.fillRect(-w / 2, -L, w, L + 12); x.restore(); }; hand((2 + 10 / 60) / 12 * P * 2, 62, 10); hand(10 / 60 * P * 2, 92, 7); }), roughness: 0.4 })), 0, 0, 0.051, CK)); }
  poster(g, -0.55, 2.15, Z0 + 0.01, 0, 0.42, 0.56, (x, W, H) => { x.fillStyle = '#f4f0e4'; x.fillRect(0, 0, W, H); x.fillStyle = '#d0182e'; x.fillRect(0, 0, W, 120); x.fillStyle = '#ffffff'; x.font = '800 72px Poppins'; x.textAlign = 'center'; x.fillText('2014', W / 2, 90);
    x.fillStyle = '#1a1a22'; x.font = '700 30px Poppins'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const d = j * 7 + i + 1; if (d <= 31) { x.fillStyle = (i > 4) ? '#d0182e' : '#1a1a22'; x.fillText(String(d), 40 + i * 72, 190 + j * 90); } }
    x.strokeStyle = '#d0182e'; x.lineWidth = 6; x.beginPath(); x.arc(40 + 3 * 72, 180 + 2 * 90, 30, 0, 7); x.stroke(); });

  // =============================== LEFT WALL: parts shelves, tea cabinet with the samovar ===============================
  { const SH = grp(g, -2.78, 0, -1.72, P / 2), shM = std('#5a6a7a', { roughness: 0.4, metalness: 0.5 });
    for (const s of [-1, 1]) for (const d of [-1, 1]) box(0.035, 2.05, 0.035, shM, s * 0.64, 1.025, d * 0.18, SH, 0.004);
    const lv = [0.08, 0.5, 0.92, 1.34, 1.76, 2.04]; for (const y of lv) box(1.32, 0.025, 0.4, std('#8a98a8', { roughness: 0.45, metalness: 0.4 }), 0, y, 0, SH, 0.004);
    partsBins(SH, -0.3, 0.093, 0.04, 0, 4, undefined, 1); partsBins(SH, 0.36, 0.093, 0.04, 0, 3, ['#ffc21e', '#e8302a', '#2a6ad8'], 2);
    partsBins(SH, -0.36, 0.935, 0.04, 0, 3, ['#2a6ad8', '#2ab84a', '#ffc21e'], 3); for (let i = 0; i < 3; i++) spareReel(SH, 0.2 + i * 0.14, 0.935, 0.02, 0, 400 + i);
    // logic boards in pink anti-static bags, standing
    for (let i = 0; i < 6; i++) { const b = box(0.012, 0.26, 0.3, std(i % 2 ? '#ff7ab8' : '#c8ccd8', { roughness: 0.3, metalness: i % 2 ? 0 : 0.5 }), -0.5 + i * 0.05, 0.645, 0.0, SH, 0.004); b.rotation.z = (i - 3) * 0.06; }
    { const pb = box(0.3, 0.012, 0.22, [std('#1e7a3e'), std('#1e7a3e'), std('#ffffff', { map: pcbTex(55, 'U9'), roughness: 0.5 }), std('#1e7a3e'), std('#1e7a3e'), std('#1e7a3e')], 0.3, 0.52, 0.0, SH, 0.002); pb.rotation.x = -0.6; }
    cableCoil(SH, 0.5, 0.52, 0.02, '#e8302a', 0.08);
    // labelled cardboard boxes
    const lbox = (X, Y, w, h, s2, col = '#c8a070') => { box(w, h, 0.32, std(col, { roughness: 0.8 }), X, Y + h / 2, 0, SH, 0.01); noInk(plane(w * 0.7, h * 0.4, std('#ffffff', { map: canvasTex(256, 120, (c, W, H) => { c.fillStyle = '#fbfbf4'; c.fillRect(0, 0, W, H); fitText(c, s2, W / 2, H / 2, W - 20, 70, '#1a1a22'); }), roughness: 0.7 }), X, Y + h / 2, 0.161, SH)); };
    lbox(-0.38, 1.36, 0.42, 0.3, 'REELS'); lbox(0.1, 1.36, 0.4, 0.26, 'BOARDS', '#d8b07a'); cableCoil(SH, 0.48, 1.36, 0.0, '#ffd23a', 0.09);
    lbox(-0.35, 1.785, 0.5, 0.24, 'MOTORS', '#c89a60'); books(SH, 0.25, 1.785, 0.03, 0, 0.6, 251, ['#1e3a8a', '#e8302a', '#f4ece0', '#2a8a5a', '#ffd23a']);
    box(0.4, 0.3, 0.32, std('#e8e4d8', { roughness: 0.5 }), 0.3, 2.2, 0, SH, 0.02); noInk(box(0.3, 0.22, 0.01, std('#2a3a2a', { roughness: 0.2 }), 0.3, 2.2, 0.165, SH, 0.02)); }
  { const TC = grp(g, -2.78, 0, -0.62, P / 2), wm = texM(T.oak, { roughness: 0.45 }); box(0.62, 0.74, 0.42, wm, 0, 0.37, 0, TC, 0.012); for (const s of [-1, 1]) { box(0.29, 0.6, 0.012, std('#b8783e', { roughness: 0.4 }), s * 0.15, 0.38, 0.212, TC, 0.004); cyl(0.012, 0.012, 0.02, std('#e0b04a', { metalness: 0.8 }), s * 0.03, 0.5, 0.225, TC, 10).rotation.x = P / 2; }
    box(0.5, 0.01, 0.34, std('#f4f2ee', { roughness: 0.8 }), 0, 0.745, 0, TC, 0.003);
    samovar(TC, -0.08, 0.75, -0.02, 0.3, 1.0); teaHolder(TC, 0.2, 0.75, 0.1, 1.0); teaHolder(TC, 0.24, 0.75, -0.06, 1.0);
    { const PL = grp(TC, 0.17, 0.75, 0.0); cyl(0.07, 0.07, 0.01, std('#f4f2ee', { roughness: 0.3 }), 0.1, 0.005, -0.12, PL, 20); for (let i = 0; i < 4; i++) { const s = add(new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.009, 8, 16), std('#d8a050', { roughness: 0.6 })), 0.1 + (i % 2) * 0.03 - 0.015, 0.02 + Math.floor(i / 2) * 0.012, -0.12 + (i * 0.02 - 0.03), PL); s.rotation.x = P / 2 + 0.2 * i; } } }
  poster(g, -2.99, 1.95, 0.6, P / 2, 0.6, 0.8, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#d0182e'); gr.addColorStop(1, '#ff7a2a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);   // a retro rocket poster over desk B
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(W * 0.7, H * 0.25, 70, 0, 7); x.fill(); x.fillStyle = '#f4f2ee'; x.save(); x.translate(W * 0.45, H * 0.55); x.rotate(-0.6); x.beginPath(); x.moveTo(0, -200); x.quadraticCurveTo(60, -100, 50, 80); x.lineTo(-50, 80); x.quadraticCurveTo(-60, -100, 0, -200); x.fill();
    x.fillStyle = '#1e2a6a'; x.beginPath(); x.arc(0, -60, 24, 0, 7); x.fill(); x.fillStyle = '#1e2a6a'; x.beginPath(); x.moveTo(-50, 40); x.lineTo(-100, 120); x.lineTo(-50, 80); x.fill(); x.beginPath(); x.moveTo(50, 40); x.lineTo(100, 120); x.lineTo(50, 80); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(-30, 90); x.lineTo(0, 200); x.lineTo(30, 90); x.fill(); x.restore();
    x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.fillText('TO THE STARS', W / 2, H - 50); }, '#1a1a22');
  { const pt = snakePlant(g, -2.7, 1.75, 0.95, '#ffd23a', 252); } jacket(g, -2.97, 1.9, 1.55, P / 2, '#2a3a6a');

  // =============================== RIGHT WALL: the window onto the canal, radiator ===============================
  { const WN = grp(g, X1, 0, (WZ0 + WZ1) / 2), fm = std('#f6f6f2', { roughness: 0.35 }), L = WZ1 - WZ0;
    // jambs with depth (thick old walls), sill, outer frame with mullion and transom, a small vent pane (fortochka)
    box(0.36, 0.07, L + 0.06, fm, 0.05, WY0 + 0.035, 0, WN, 0.01); box(0.36, 0.07, L + 0.06, fm, 0.05, WY1 - 0.035, 0, WN, 0.01); for (const s of [-1, 1]) box(0.36, WY1 - WY0, 0.06, fm, 0.05, (WY0 + WY1) / 2, s * L / 2, WN, 0.01);
    box(0.06, WY1 - WY0 - 0.1, 0.06, fm, 0.12, (WY0 + WY1) / 2, 0, WN, 0.01); box(0.06, 0.05, L - 0.06, fm, 0.12, 1.95, 0, WN, 0.01); box(0.05, 0.36, 0.05, fm, 0.12, 2.14, -L / 4, WN, 0.008);
    box(0.4, 0.04, L + 0.2, white, -0.12, WY0 - 0.01, 0, WN, 0.01);
    const gl = plane(L - 0.06, WY1 - WY0 - 0.1, new THREE.MeshStandardMaterial({ color: '#8aa8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.08, depthWrite: false }), 0.13, (WY0 + WY1) / 2, 0, WN, -P / 2); gl.userData.noInk = true; gl.userData.noCheck = true;
    // frost in the bottom corners of the panes
    const fr = canvasTex(512, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const r2 = rng(5); for (let i = 0; i < 300; i++) { const px = r2() * W, py = H - Math.pow(r2(), 2) * H * 0.4; c.fillStyle = `rgba(240,248,255,${0.15 + r2() * 0.3})`; c.beginPath(); c.arc(px, py, 4 + r2() * 14, 0, 7); c.fill(); } });
    for (const s of [-1, 1]) { const f = plane(L / 2 - 0.08, 0.5, new THREE.MeshStandardMaterial({ map: fr, transparent: true, depthWrite: false, roughness: 0.6 }), 0.115, WY0 + 0.3, s * L / 4, WN, -P / 2); f.userData.noInk = true; f.userData.noCheck = true; }
    // snow on the outside sill and a little drift
    box(0.3, 0.06, L + 0.2, std('#d8c8b0', { roughness: 0.8 }), 0.35, WY0 - 0.04, 0, WN, 0.01); box(0.28, 0.05, L + 0.1, std('#f8fbff', { roughness: 0.85 }), 0.36, WY0 + 0.01, 0, WN, 0.025);
    // sill dressing: a geranium, a jar of sweets, a stack of manuals
    { const pt = snakePlant(WN, -0.16, -0.6, 0.38, '#e8302a', 253); pt.position.y = WY0 + 0.01; } { const j = cyl(0.05, 0.05, 0.12, std('#cfe4ff', { transparent: true, opacity: 0.5, roughness: 0.05 }), -0.16, WY0 + 0.07, 0.4, WN, 18); j.userData.noInk = true; for (let i = 0; i < 6; i++) sph(0.018, std(['#e8302a', '#ffd23a', '#2ab84a'][i % 3], { roughness: 0.3 }), -0.16 + (i % 2) * 0.02 - 0.01, WY0 + 0.03 + i * 0.015, 0.4 + (i % 3) * 0.015 - 0.015, WN, 8, 6); }
    // curtains: heavy mustard drapes pulled to the sides
    { const rod = cyl(0.012, 0.012, L + 0.9, std('#e0a83a', { metalness: 0.8, roughness: 0.3 }), -0.14, WY1 + 0.15, 0, WN, 8); rod.rotation.x = P / 2; for (const s of [-1, 1]) { const c = curtain(WN, -0.16, s * (L / 2 + 0.24), -P / 2, 0.42, 2.35, '#e8a632', s > 0 ? 2 : 5); c.position.y = WY1 + 0.12 - 1.175; } } }
  // cast-iron radiator under the window
  { const RA = grp(g, X1 - 0.14, 0, (WZ0 + WZ1) / 2, -P / 2), rm = std('#ece4d0', { roughness: 0.5, metalness: 0.2 }); for (let i = 0; i < 16; i++) box(0.055, 0.6, 0.15, rm, -0.5 + i * 0.066, 0.42, 0, RA, 0.025);
    box(1.08, 0.05, 0.11, rm, 0, 0.12, 0, RA, 0.01); box(1.08, 0.05, 0.11, rm, 0, 0.71, 0, RA, 0.01); cyl(0.022, 0.022, 0.3, chrome, 0.6, 0.15, 0, RA, 10); const vv = cyl(0.04, 0.04, 0.02, std('#d0182e'), 0.6, 0.32, 0, RA, 12); vv.rotation.x = P / 2;
    cyl(0.02, 0.02, 2.0, std('#ece4d0', { roughness: 0.5 }), 0.68, 1.1, -0.05, RA, 8); }
  // the view: painted canal night on a far plane, cool light through the glass
  { const nightT = canvasTex(2400, 1500, drawPiterNight); const bd = plane(8, 5, new THREE.MeshBasicMaterial({ map: nightT }), 6.5, 1.5, -0.3, g, -P / 2); bd.userData.noInk = true; bd.userData.noCheck = true; bd.castShadow = bd.receiveShadow = false;
    // nearby rooftop with snow just under the window line
    const rf = box(1.6, 0.1, 6, std('#5a6a8a', { roughness: 0.6 }), 4.2, 0.3, -0.3, g, 0.02); rf.rotation.z = 0.35; rf.castShadow = false; const sn = box(1.58, 0.06, 6.02, std('#f4f8ff', { roughness: 0.85 }), 4.2, 0.37, -0.3, g, 0.03); sn.rotation.z = 0.35; sn.castShadow = false; }
  pointLight(set, '#8aa0ff', 1.1, 3.6, 2.4, 1.7, -0.3, g, 'fixed'); pointLight(set, '#ffb070', 0.6, 3.0, 3.6, 1.4, -0.3, g, 'fixed');
  // front wall: coat hooks with a fur hat and scarf, a fuse box, a fire extinguisher
  { const FB = grp(g, 1.6, 1.6, Z1 - 0.01, P); box(0.4, 0.5, 0.12, std('#8a98a8', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0.06, FB, 0.01); noInk(box(0.08, 0.08, 0.004, std('#ffd23a'), 0, 0.15, 0.122, FB, 0)); }
  { const FE = grp(g, 2.7, 0, Z1 - 0.15); cyl(0.07, 0.07, 0.45, std('#d0182e', { roughness: 0.3 }), 0, 0.25, 0, FE, 16); cyl(0.03, 0.04, 0.06, blk, 0, 0.5, 0, FE, 10); }
  bulbString(g, [X0 + 0.05, 2.62, Z0 + 0.05], [X0 + 0.05, 2.62, 1.6], 16, 0.14, ['#ffd27a', '#ffb04a', '#ff7a5a', '#ffe8a0'], 2.0);
  // ---- practical lights
  pointLight(set, '#ffe6c8', 1.8, 6.5, 0.2, 2.1, 1.2, g, 'fixed');   // warm room fill from the front
  pointLight(set, '#ffd8b0', 1.0, 4.0, -2.2, 1.9, -1.2, g, 'fixed');  // fill over the shelves
  ink(g, 0.009);
  // ---- anchors (set-local) and cams
  const face = (x, z, tx, tz) => +Math.atan2(tx - x, tz - z).toFixed(3);
  U.anchors = { seatH: 0.5,
    seatA: [-1.4, 0, -0.95, P], seatB: [-1.0, 0, 0.45, P / 2], seats: [[-1.4, 0, -0.95, P], [-1.0, 0, 0.45, P / 2]],
    handsA: { hl: [-0.14, 1.07, 0.68], hr: [0.14, 1.07, 0.68] }, handsB: { hl: [-0.14, 1.07, 0.66], hr: [0.14, 1.07, 0.66] },   // character-local, pose 'sit' seat 0.5
    benchStand: [0.62, 0, -1.15, P], benchStand2: [1.62, 0, -1.3, face(1.62, -1.3, 1.4, -2.2)], windowStand: [2.35, 0, -0.3, P / 2], shelfStand: [-2.2, 0, -1.6, -P / 2], samovarStand: [-2.2, 0, -0.62, -P / 2],
    monitor: [-1.4, 1.17, -2.006], screen: [-1.4, 1.17, -2.006], monitor2: [-2.02, 1.09, -1.97], laptop: [-0.105, 0.88, 0.45], phoneA: [-0.94, 0.83, -1.99], phoneB: [-0.22, 0.83, 0.07],
    keyboard: [-1.4, 0.76, -1.7], deskTopA: [-1.4, 0.76, -1.89], deskTopB: [-0.1, 0.76, 0.45], benchTop: [1.15, 0.63, -2.12], machines: [[0.04, 0.63, -2.21], [1.1, 0.63, -2.21], [2.25, 0.63, -2.2]],
    machineBoards: [[0.04, 0.93, -2.4], [1.1, 0.93, -2.4]], whiteboard: [1.15, 2.3, -2.455], window: [3.0, 1.6, -0.3], samovar: [-2.7, 0.75, -0.54] };
  U.cams = {
    wide: { p: [2.45, 1.95, 3.15], l: [-0.32, 1.02, -0.72], fov: 68 },               // the lab: analyst B at the laptop (foreground), analyst A at the hero monitor, the opened machines
    deskFace: { p: [-0.82, 1.34, -1.9], l: [-1.38, 1.36, -0.95], fov: 64 },      // analyst A's face lit by the monitor, from the desk side
    deskFaceB: { p: [0.05, 1.36, 1.0], l: [-0.97, 1.3, 0.45], fov: 60 },         // analyst B's face over the laptop lid
    overShoulder: { p: [-0.8, 1.6, -0.42], l: [-1.32, 1.12, -2.0], fov: 44 },    // over analyst A's right shoulder, the hero monitor readable
    screen: { p: [-1.4, 1.17, -1.32], l: [-1.4, 1.17, -2.006], fov: 52 },         // INSERT: the hero monitor's middle (hide analyst A)
    machines: { p: [0.57, 1.5, -0.15], l: [0.57, 1.05, -2.2], fov: 62 },         // the two opened machines on the bench, close (insides, open doors)
    machineClose: { p: [0.9, 1.12, -1.25], l: [1.1, 0.95, -2.3], fov: 50 },    // INSERT: inside the blue machine: reels, logic board with the RNG chip
    board: { p: [1.15, 1.95, 1.1], l: [1.15, 2.2, -2.45], fov: 54 },              // the whiteboard over the machines
    window: { p: [1.2, 1.55, -0.75], l: [3.0, 1.6, -0.75], fov: 58 },             // the window onto the snowy canal (left pane)
  };
  return g; }
export const buildLab = buildRoom;
