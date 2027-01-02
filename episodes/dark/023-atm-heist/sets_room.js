// Sets for dark story 023 "ATM heist" (007 courthouse family, sticky look; reskinned from 022): Predator's Istanbul apartment, a winter night in 2013,
// staged bright (buildRoom: hero widescreen U.monitor = U.screen drawn with drawTally, laptop U.laptop = U.screen2 drawn with drawLogin); buildHome below is the unused 021 living room.
// Each builder adds one child Group to `set`; anchors live in that group's userData. Units metres, y up, floor y = 0.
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

// ---------------- screen art (2013 Istanbul) ----------------
// shared: a coarse equirectangular world map (lon, lat outlines) so the dashboard and the corkboard agree
const LANDS = [
  [[-168, 66], [-162, 70], [-140, 70], [-125, 72], [-95, 75], [-80, 73], [-62, 66], [-55, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 26], [-82, 29], [-90, 30], [-97, 27], [-97, 22], [-87, 21], [-88, 15], [-83, 9], [-79, 8], [-86, 13], [-92, 15], [-105, 20], [-110, 24], [-115, 30], [-118, 34], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
  [[-50, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 80], [-70, 77], [-55, 70]],
  [[-79, 8], [-72, 12], [-62, 10], [-50, 0], [-35, -6], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-70, -55], [-74, -50], [-73, -40], [-71, -30], [-70, -18], [-76, -12], [-81, -5], [-80, 0], [-77, 4]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [5, 53], [8, 57], [5, 62], [12, 66], [18, 70], [28, 71], [40, 67], [45, 68], [60, 68], [60, 50], [50, 45], [40, 42], [30, 41], [26, 40], [23, 36], [20, 40], [15, 38], [12, 44], [8, 44], [3, 42], [-1, 37]],
  [[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [11, 33], [20, 32], [32, 31], [34, 28], [38, 20], [43, 12], [51, 12], [45, 2], [40, -5], [40, -15], [35, -24], [32, -29], [27, -34], [20, -35], [18, -30], [12, -17], [13, -8], [9, -1], [9, 4], [4, 6], [-5, 5], [-12, 8], [-15, 11]],
  [[26, 40], [36, 36], [35, 32], [34, 28], [44, 13], [52, 15], [58, 22], [56, 26], [50, 30], [57, 25], [62, 25], [67, 24], [73, 20], [77, 8], [80, 13], [88, 22], [92, 22], [98, 16], [100, 13], [103, 1], [104, 10], [109, 12], [108, 20], [118, 24], [122, 30], [121, 38], [118, 39], [125, 40], [130, 43], [135, 45], [142, 52], [141, 59], [150, 59], [160, 61], [163, 68], [180, 66], [180, 72], [140, 73], [112, 76], [100, 78], [80, 73], [68, 70], [60, 68], [60, 50], [50, 45], [40, 42], [30, 41]],
  [[130, 31], [134, 34], [140, 35], [142, 40], [141, 45], [145, 44], [140, 39], [136, 35], [131, 33]],
  [[-5, 50], [1, 51], [2, 53], [-1, 55], [-2, 58], [-5, 58], [-6, 55], [-3, 54], [-5, 52]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [142, -10], [146, -19], [153, -25], [153, -30], [150, -37], [144, -38], [138, -35], [132, -31], [124, -34], [115, -34], [113, -26]],
  [[109, 1], [118, 7], [119, 1], [116, -4], [110, -3]], [[95, 5], [106, -6], [104, -5], [97, 2]], [[166, -46], [174, -41], [178, -38], [172, -35], [170, -44]],
];
export const CITIES = { 'NEW YORK': [-74, 40.7], TORONTO: [-79.4, 43.7], LONDON: [-0.1, 51.5], MOSCOW: [37.6, 55.8], TOKYO: [139.7, 35.7], DUBAI: [55.3, 25.2], ISTANBUL: [29, 41], BERLIN: [13.4, 52.5],
  CAIRO: [31.2, 30], BOGOTA: [-74, 4.7], BUCHAREST: [26.1, 44.4], COLOMBO: [79.9, 6.9], 'SANTO DOMINGO': [-69.9, 18.5], ROME: [12.5, 41.9], 'MEXICO CITY': [-99.1, 19.4], OSAKA: [135.5, 34.7] };
export function drawWorld(x, X, Y, w, h, { land = '#1d4a6a', edge = '#3aa8d8', grid = 'rgba(58,168,216,.12)' } = {}) {
  const P = (lo, la) => [X + (lo + 170) / 350 * w, Y + (80 - la) / 138 * h];
  x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.strokeStyle = grid; x.lineWidth = Math.max(1, w / 600);
  for (let lo = -150; lo <= 180; lo += 30) { const [a] = P(lo, 0); x.beginPath(); x.moveTo(a, Y); x.lineTo(a, Y + h); x.stroke(); }
  for (let la = -40; la <= 80; la += 20) { const [, b] = P(0, la); x.beginPath(); x.moveTo(X, b); x.lineTo(X + w, b); x.stroke(); }
  x.fillStyle = land; x.strokeStyle = edge; x.lineWidth = Math.max(1.5, w / 420); x.lineJoin = 'round';
  for (const poly of LANDS) { x.beginPath(); poly.forEach(([lo, la], i) => { const [a, b] = P(lo, la); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fill(); x.stroke(); }
  x.restore(); return P; }
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
function fitText(x, s, cx, cy, maxW, px, col, weight = 800, fam = 'Poppins', align = 'center') { x.font = `${weight} ${px}px ${fam}`; const w = x.measureText(s).width; if (w > maxW) { px = px * maxW / w; x.font = `${weight} ${px}px ${fam}`; }
  x.fillStyle = col; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, cx, cy); x.textAlign = 'left'; return px; }
const ROWCITY = ['NEW YORK', 'TOKYO', 'MOSCOW', 'LONDON', 'TORONTO', 'NEW YORK', 'DUBAI', 'BERLIN', 'BUCHAREST', 'NEW YORK', 'CAIRO', 'BOGOTA', 'COLOMBO', 'ROME', 'NEW YORK', 'OSAKA', 'SANTO DOMINGO', 'MEXICO CITY'];
// default hero-monitor frame: the LIVE WITHDRAWAL DASHBOARD. k 0..1 drives the counter, rows and city dots.
// All the chunky content sits in the middle ~47% of the width (900 px of 1920) so a tight portrait insert reads it.
// opts: { k = 0.6, total = 40000000 (value at k = 1), count = 36000 (withdrawals at k = 1), rows: [[city, amount, status], ...] newest first (overrides the generated ones), t: seconds for pulses }
export function drawTally(x, W, H, o = {}) {
  const k = Math.max(0, Math.min(1, o.k ?? 0.6)), total = o.total ?? 40000000, count = o.count ?? 36000, t = o.t ?? k * 37, s = H / 1080, cw = 900 * s * (W / H > 1.6 ? 1 : W / (H * 1.7778)), cx = W / 2, X0 = cx - cw / 2;
  // backdrop
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1430'); bg.addColorStop(1, '#050a1c'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(80,140,255,.07)'; x.lineWidth = 2 * s; for (let gx = 0; gx < W; gx += 48 * s) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); } for (let gy = 0; gy < H; gy += 48 * s) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
  // side panels (decor, outside the central column): card batches, a bar chart and a hex log
  const side = (X, w) => { x.fillStyle = 'rgba(20,40,80,.85)'; rr(x, X, 110 * s, w, H - 140 * s, 18 * s); x.fill(); x.strokeStyle = '#2a5aa8'; x.lineWidth = 3 * s; x.stroke(); };
  const sw = (W - cw) / 2 - 60 * s;
  if (sw > 120 * s) { side(30 * s, sw); side(W - 30 * s - sw, sw);
    fitText(x, 'CARDS LIVE', 30 * s + sw / 2, 160 * s, sw - 30 * s, 40 * s, '#8ab8ff');
    for (let i = 0; i < 9; i++) { const on = i < 3 + Math.round(k * 6), y = 220 * s + i * 82 * s; x.fillStyle = on ? '#123a28' : '#16203a'; rr(x, 50 * s, y, sw - 40 * s, 64 * s, 10 * s); x.fill();
      fitText(x, `CARD ${(4107 + i * 37) % 10000}`.padEnd(10) + (on ? 'ON' : '--'), 70 * s, y + 32 * s, sw - 80 * s, 34 * s, on ? '#4aff8a' : '#5a6a8a', 700, '"DejaVu Sans Mono", monospace', 'left'); }
    fitText(x, 'PER HOUR', W - 30 * s - sw / 2, 160 * s, sw - 30 * s, 40 * s, '#8ab8ff');
    const nb = 10, bw = (sw - 60 * s) / nb; for (let i = 0; i < nb; i++) { const done = i < k * nb, hgt = done ? (120 + ((i * 53) % 7) * 40 + i * 18) * s : 14 * s; x.fillStyle = done ? (i === Math.floor(k * nb) - 1 ? '#ffd23a' : '#2ad87a') : '#22345a'; x.fillRect(W - sw - 0 * s + i * bw, 760 * s - hgt, bw - 8 * s, hgt); }
    x.fillStyle = '#5a7ab8'; x.font = `700 26px "DejaVu Sans Mono", monospace`.replace('26px', `${26 * s}px`); x.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) { let hx = ''; for (let j = 0; j < 4; j++) hx += ((i * 7919 + j * 104729 + Math.floor(t * 3) * 31) % 65536).toString(16).padStart(4, '0').toUpperCase() + ' '; x.fillText(hx.trim(), W - sw - 10 * s, 820 * s + i * 38 * s); } }
  // top bar
  x.fillStyle = '#101e44'; x.fillRect(0, 0, W, 92 * s); x.fillStyle = '#2a5aa8'; x.fillRect(0, 88 * s, W, 4 * s);
  const blink = 0.55 + 0.45 * Math.sin(t * 6); x.fillStyle = `rgba(255,50,60,${blink})`; x.beginPath(); x.arc(X0 + 34 * s, 46 * s, 18 * s, 0, 7); x.fill();
  fitText(x, 'LIVE', X0 + 64 * s, 48 * s, 140 * s, 52 * s, '#ff4a5a', 800, 'Poppins', 'left');
  fitText(x, 'CASH OUT', cx + 40 * s, 48 * s, 380 * s, 56 * s, '#ffffff');
  const hr = Math.floor(k * 10), mn = Math.floor((k * 10 - hr) * 60); fitText(x, `${String(hr).padStart(2, '0')}:${String(mn).padStart(2, '0')}`, X0 + cw - 10 * s, 48 * s, 200 * s, 52 * s, '#ffd23a', 800, '"DejaVu Sans Mono", monospace', 'right');
  // the big total
  x.fillStyle = 'rgba(30,255,120,.07)'; rr(x, X0, 112 * s, cw, 210 * s, 24 * s); x.fill(); x.strokeStyle = '#2ad87a'; x.lineWidth = 4 * s; x.stroke();
  fitText(x, 'TOTAL TAKEN', cx, 148 * s, cw - 40 * s, 40 * s, '#8affb8', 700);
  x.save(); x.shadowColor = 'rgba(60,255,130,.9)'; x.shadowBlur = 30 * s; fitText(x, money(k * total), cx, 240 * s, cw - 50 * s, 150 * s, '#3aff7a'); x.restore();
  fitText(x, money(k * total), cx, 240 * s, cw - 50 * s, 150 * s, '#6aff9a');
  // the world map with glowing city dots
  const MY = 340 * s, MH = 300 * s; x.fillStyle = '#0c1c3a'; rr(x, X0, MY, cw, MH, 20 * s); x.fill();
  const P = drawWorld(x, X0 + 10 * s, MY + 10 * s, cw - 20 * s, MH - 20 * s, { land: '#1e4e78', edge: '#4ab8f0' });
  const nRows = Math.floor(k * 60), active = new Set(); for (let i = Math.max(0, nRows - 14); i < nRows; i++) active.add(ROWCITY[i % ROWCITY.length]);
  const [ix, iy] = P(...CITIES.ISTANBUL);
  for (const [name, ll] of Object.entries(CITIES)) { if (name === 'ISTANBUL') continue; const [a, b] = P(...ll); const on = active.has(name) && k > 0.02;
    if (on) { x.strokeStyle = 'rgba(255,210,60,.35)'; x.lineWidth = 2.5 * s; x.beginPath(); x.moveTo(ix, iy); x.quadraticCurveTo((ix + a) / 2, Math.min(iy, b) - 60 * s, a, b); x.stroke();
      const ph = (t * 1.3 + a * 0.01) % 1; x.strokeStyle = `rgba(80,255,140,${1 - ph})`; x.lineWidth = 4 * s; x.beginPath(); x.arc(a, b, (10 + ph * 34) * s, 0, 7); x.stroke();
      const gl = x.createRadialGradient(a, b, 0, a, b, 26 * s); gl.addColorStop(0, 'rgba(120,255,160,1)'); gl.addColorStop(0.35, 'rgba(60,255,120,.7)'); gl.addColorStop(1, 'rgba(60,255,120,0)'); x.fillStyle = gl; x.beginPath(); x.arc(a, b, 26 * s, 0, 7); x.fill(); }
    x.fillStyle = on ? '#eaffef' : '#4a6a9a'; x.beginPath(); x.arc(a, b, (on ? 8 : 5) * s, 0, 7); x.fill(); }
  x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(ix, iy, 10 * s, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 3 * s; x.stroke();
  // the scrolling rows, newest on top
  let rows = o.rows; if (!rows) { rows = []; for (let i = nRows - 1; i >= Math.max(0, nRows - 5); i--) rows.push([ROWCITY[i % ROWCITY.length], [500, 500, 1000, 500, 800, 500, 400][i % 7], 'APPROVED']); }
  const RY0 = 662 * s, RH = 80 * s;
  rows.slice(0, 5).forEach(([city, amt, st = 'APPROVED'], i) => { const y = RY0 + i * (RH + 3 * s), fresh = i === 0; x.globalAlpha = 1 - i * 0.13;
    x.fillStyle = fresh ? '#183a6a' : '#0f2248'; rr(x, X0, y, cw, RH, 14 * s); x.fill(); if (fresh) { x.strokeStyle = '#ffd23a'; x.lineWidth = 4 * s; x.stroke(); }
    fitText(x, city, X0 + 28 * s, y + RH / 2 + 2 * s, cw * 0.44, 50 * s, '#ffffff', 800, 'Poppins', 'left');
    fitText(x, typeof amt === 'number' ? money(amt) : amt, X0 + cw * 0.58, y + RH / 2 + 2 * s, cw * 0.2, 50 * s, '#ffd23a', 800);
    x.fillStyle = st === 'APPROVED' ? '#1aa84a' : '#c8282a'; rr(x, X0 + cw * 0.71, y + 12 * s, cw * 0.27, RH - 24 * s, 12 * s); x.fill();
    fitText(x, st, X0 + cw * 0.845, y + RH / 2 + 2 * s, cw * 0.25, 38 * s, '#ffffff', 800); });
  x.globalAlpha = 1;
  // a withdrawals counter in the bottom strip
  if (RY0 + 5 * (RH + 3 * s) + 10 * s < H) fitText(x, `WITHDRAWALS  ${Math.round(k * count).toLocaleString('en-US')}`, cx, H - 26 * s, cw, 34 * s, '#8ab8ff', 700, '"DejaVu Sans Mono", monospace');
}
export const drawDesktop = drawTally;
// default laptop frame: a hacking terminal, "PROCESSOR ACCESS" window, WITHDRAWAL LIMIT 500 being changed to UNLIMITED.
// opts.k 0..1: < 0.3 shows "500" with a cursor, 0.3..0.75 types UNLIMITED over the struck-out 500, > 0.75 adds a green SAVED stamp (default 0.6).
export function drawLogin(x, W, H, o = {}) {
  const k = o.k ?? 0.6, t = o.t ?? k * 10, wide = W / H > 1.6 && W >= 1200, cw = wide ? 940 * H / 1080 : W * 0.94, ch = Math.min(H * 0.9, cw * 0.66), X0 = (W - cw) / 2, Y0 = (H - ch) / 2, s = cw / 940;
  x.fillStyle = '#030806'; x.fillRect(0, 0, W, H);
  x.font = `700 ${Math.round(22 * s)}px "DejaVu Sans Mono", monospace`; x.textBaseline = 'middle'; x.fillStyle = 'rgba(60,255,120,.32)';
  for (let i = 0; i * 30 * s < H; i++) { const r = (i * 9301 + 49297) % 233280 / 233280; x.fillText(['> scan 10.4.12.0/24 ... ok', '> auth bypass ...... ok', '> db: card_accounts', '> select * from limits', '> 0x7ff3 a91c 22d0', '> tunnel up'][i % 6] + '  ' + Math.floor(r * 99999), 10 * s, 18 * s + i * 30 * s); }
  // the window
  x.fillStyle = 'rgba(0,0,0,.5)'; rr(x, X0 + 10 * s, Y0 + 14 * s, cw, ch, 16 * s); x.fill();
  x.fillStyle = '#0e1a14'; rr(x, X0, Y0, cw, ch, 16 * s); x.fill(); x.strokeStyle = '#3aff7a'; x.lineWidth = 5 * s; x.stroke();
  x.fillStyle = '#1aa84a'; rr(x, X0, Y0, cw, 84 * s, 16 * s); x.fill(); x.fillRect(X0, Y0 + 60 * s, cw, 24 * s);
  fitText(x, 'PROCESSOR ACCESS', X0 + 30 * s, Y0 + 44 * s, cw * 0.72, 50 * s, '#04140a', 800, 'Poppins', 'left');
  ['#ff5a4a', '#ffd23a'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(X0 + cw - 40 * s - i * 44 * s, Y0 + 42 * s, 14 * s, 0, 7); x.fill(); });
  const lab = (s1, v, y, col = '#bfffd4') => { fitText(x, s1, X0 + 36 * s, y, cw * 0.5, 36 * s, '#5adf8a', 700, '"DejaVu Sans Mono", monospace', 'left'); fitText(x, v, X0 + cw * 0.5, y, cw * 0.46, 36 * s, col, 700, '"DejaVu Sans Mono", monospace', 'left'); };
  lab('ACCOUNT TYPE', 'PREPAID', Y0 + 132 * s); lab('CARDS', '12 SELECTED', Y0 + 180 * s);
  // the hero field
  const FY = Y0 + 230 * s, FH = 150 * s; fitText(x, 'WITHDRAWAL LIMIT', X0 + 36 * s, FY + 24 * s, cw - 72 * s, 44 * s, '#ffffff', 800, 'Poppins', 'left');
  x.fillStyle = '#000000'; rr(x, X0 + 36 * s, FY + 56 * s, cw - 72 * s, FH - 40 * s, 12 * s); x.fill(); x.strokeStyle = k >= 0.3 ? '#ffd23a' : '#3aff7a'; x.lineWidth = 5 * s; x.stroke();
  const fy = FY + 56 * s + (FH - 40 * s) / 2 + 4 * s, cur = Math.sin(t * 8) > 0;
  if (k < 0.3) { const px = fitText(x, '$500', X0 + 64 * s, fy, cw * 0.5, 80 * s, '#ffffff', 800, 'Poppins', 'left'); if (cur) { x.font = `800 ${px}px Poppins`; x.fillStyle = '#3aff7a'; x.fillRect(X0 + 72 * s + x.measureText('$500').width, fy - 36 * s, 10 * s, 72 * s); } }
  else { x.font = `800 ${Math.round(56 * s)}px Poppins`; x.fillStyle = '#8a8a8a'; x.textAlign = 'left'; x.fillText('$500', X0 + 60 * s, fy); const w5 = x.measureText('$500').width; x.strokeStyle = '#ff3a3a'; x.lineWidth = 8 * s; x.beginPath(); x.moveTo(X0 + 52 * s, fy + 4 * s); x.lineTo(X0 + 68 * s + w5, fy - 6 * s); x.stroke();
    const full = 'UNLIMITED', n = Math.max(1, Math.min(full.length, Math.ceil((k - 0.3) / 0.35 * full.length))), str = full.slice(0, n), sx = X0 + 100 * s + w5;
    const px = fitText(x, str, sx, fy, cw - 150 * s - w5, 80 * s, '#ffd23a', 800, 'Poppins', 'left'); if (n < full.length && cur) { x.font = `800 ${px}px Poppins`; x.fillStyle = '#ffd23a'; x.fillRect(sx + x.measureText(str).width + 8 * s, fy - 34 * s, 10 * s, 68 * s); } }
  // apply button / saved stamp
  const BY = FY + FH + 40 * s; x.fillStyle = k > 0.75 ? '#1aa84a' : '#2a3a32'; rr(x, X0 + cw / 2 - 170 * s, BY, 340 * s, 80 * s, 40 * s); x.fill();
  fitText(x, k > 0.75 ? 'SAVED' : 'APPLY', X0 + cw / 2, BY + 42 * s, 300 * s, 48 * s, '#ffffff');
  if (k > 0.75) { x.save(); x.translate(X0 + cw - 160 * s, BY + 40 * s); x.rotate(-0.14); x.strokeStyle = '#3aff7a'; x.lineWidth = 7 * s; rr(x, -130 * s, -42 * s, 260 * s, 84 * s, 12 * s); x.stroke(); fitText(x, 'NO LIMIT', 0, 2 * s, 230 * s, 54 * s, '#3aff7a'); x.restore(); }
}
export const drawSide = drawLogin;
export const drawCode = drawLogin;

function drawTVCartoon(x, W, H) {   // a bright kids' cartoon: sunny meadow, a smiling sun, a friendly dinosaur counting balloons
  const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#36a8ff'); sky.addColorStop(1, '#bfe8ff'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  // rainbow
  ['#ff4a4a', '#ff9a2a', '#ffe14a', '#5ad85a', '#3aa0ff', '#8a5aff'].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 26; x.beginPath(); x.arc(W * 0.72, H * 0.86, 360 - i * 26, Math.PI, 0); x.stroke(); });
  // sun with a face
  x.fillStyle = '#ffd21a'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.save(); x.translate(170, 150); x.rotate(a); x.beginPath(); x.moveTo(90, -16); x.lineTo(140, 0); x.lineTo(90, 16); x.fill(); x.restore(); }
  x.beginPath(); x.arc(170, 150, 84, 0, 7); x.fill(); x.strokeStyle = '#e89a00'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#3a2410'; x.beginPath(); x.arc(142, 136, 9, 0, 7); x.arc(198, 136, 9, 0, 7); x.fill();
  x.lineWidth = 7; x.strokeStyle = '#3a2410'; x.beginPath(); x.arc(170, 160, 34, 0.2, Math.PI - 0.2); x.stroke(); x.fillStyle = '#ff8a6a'; x.beginPath(); x.arc(122, 168, 12, 0, 7); x.arc(218, 168, 12, 0, 7); x.fill();
  // clouds
  x.fillStyle = '#ffffff'; for (const [cx, cy] of [[520, 110], [980, 80]]) for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(cx + k * 46, cy + (k % 2) * 12, 44 + (k % 2) * 14, 0, 7); x.fill(); }
  // hills and flowers
  x.fillStyle = '#5ad84a'; x.beginPath(); x.ellipse(260, H + 120, 620, 330, 0, 0, 7); x.fill(); x.fillStyle = '#3cc23a'; x.beginPath(); x.ellipse(1050, H + 140, 640, 340, 0, 0, 7); x.fill();
  const r = rng(4); for (let i = 0; i < 26; i++) { const fx = r() * W, fy = H - 20 - r() * 150; x.fillStyle = ['#ff4a8a', '#ffe14a', '#ffffff', '#ff8a2a'][i % 4]; for (let k = 0; k < 5; k++) { const a = k / 5 * 7; x.beginPath(); x.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 7, 0, 7); x.fill(); } x.fillStyle = '#ffcc00'; x.beginPath(); x.arc(fx, fy, 6, 0, 7); x.fill(); }
  // dinosaur
  const dx = 560, dy = 520; x.lineWidth = 8; x.strokeStyle = '#1e5a1e'; x.fillStyle = '#7ae05a';
  x.beginPath(); x.moveTo(dx - 110, dy + 40); x.quadraticCurveTo(dx - 260, dy + 30, dx - 300, dy - 30); x.quadraticCurveTo(dx - 220, dy + 80, dx - 90, dy + 100); x.fill(); x.stroke();   // tail
  x.beginPath(); x.ellipse(dx, dy + 40, 150, 120, 0, 0, 7); x.fill(); x.stroke();   // body
  x.fillStyle = '#ffe9a0'; x.beginPath(); x.ellipse(dx + 30, dy + 60, 85, 80, 0, 0, 7); x.fill();
  x.fillStyle = '#7ae05a'; x.beginPath(); x.ellipse(dx + 70, dy - 110, 90, 80, 0, 0, 7); x.fill(); x.stroke();   // head
  x.fillStyle = '#ff7a3a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(dx - 40 + i * 34, dy - 70 - i * 18); x.lineTo(dx - 20 + i * 34, dy - 110 - i * 18); x.lineTo(dx + i * 34, dy - 70 - i * 18); x.fill(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(dx + 60, dy - 130, 26, 0, 7); x.arc(dx + 120, dy - 130, 26, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(dx + 66, dy - 126, 12, 0, 7); x.arc(dx + 126, dy - 126, 12, 0, 7); x.fill();
  x.strokeStyle = '#1e5a1e'; x.beginPath(); x.arc(dx + 92, dy - 92, 36, 0.3, Math.PI - 0.3); x.stroke();
  x.fillStyle = '#7ae05a'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(dx + s * 70, dy + 150, 34, 40, 0, 0, 7); x.fill(); x.stroke(); }
  // balloons + counting banner
  [['#ff4a4a', 1], ['#3aa0ff', 2], ['#ffd21a', 3]].forEach(([c, n], i) => { const bx = 860 + i * 120, by = 250 + (i % 2) * 50; x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, by + 70); x.quadraticCurveTo(bx - 30, by + 200, dx + 140, dy - 20); x.stroke();
    x.fillStyle = c; x.beginPath(); x.ellipse(bx, by, 56, 68, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(bx - 20, by - 26, 12, 20, -0.4, 0, 7); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), bx, by + 4); });
  x.fillStyle = '#ff3a7a'; rr(x, W / 2 - 250, 22, 500, 86, 43); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.stroke(); x.fillStyle = '#ffffff'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText("LET'S COUNT!", W / 2, 68); x.textAlign = 'left';
}
function drawTabletGame(x, W, H, bg = '#ffcf2a') {   // a learning-tablet screen: letters to tap
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc((i * 97) % W, (i * 53) % H, 20 + i * 3, 0, 7); x.fill(); }
  [['A', '#ff4a4a'], ['B', '#3a8aff'], ['C', '#3cc23a']].forEach(([l, c], i) => { const bx = 30 + i * 150, by = 70; x.fillStyle = 'rgba(0,0,0,.18)'; rr(x, bx + 6, by + 8, 120, 130, 22); x.fill(); x.fillStyle = c; rr(x, bx, by, 120, 130, 22); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 96px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, bx + 60, by + 72); });
  x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 14 : 32; x.lineTo(W - 46 + Math.cos(a) * r, 40 + Math.sin(a) * r); } x.fill();
  x.fillStyle = '#7a3aff'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.fillText('TAP THE LETTER!', W / 2, H - 34); x.textAlign = 'left';
}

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
function cloth(p, pts, col, x, z, ry, seed = 1, y = 0.012) { const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 }); geo.rotateX(-Math.PI / 2);
  const r = rng(seed), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const px = pa.getX(i), pz = pa.getZ(i); pa.setY(i, pa.getY(i) + (Math.sin(px * 17 + seed) * Math.cos(pz * 13) * 0.5 + 0.5) * 0.03); } geo.computeVertexNormals();
  const m = add(new THREE.Mesh(geo, std(col, { roughness: 0.92 })), x, y, z, p); m.rotation.y = ry; return m; }
const HOODIE = [[-0.2, 0.25], [-0.08, 0.3], [0.08, 0.3], [0.2, 0.25], [0.46, 0.0], [0.4, -0.06], [0.2, 0.1], [0.2, -0.3], [-0.2, -0.3], [-0.2, 0.1], [-0.4, -0.06], [-0.46, 0.0]];
const JEANS = [[-0.17, 0.4], [0.17, 0.4], [0.2, -0.45], [0.04, -0.45], [0.0, 0.05], [-0.04, -0.45], [-0.2, -0.45]];
const SOCK = [[-0.03, 0.1], [0.03, 0.1], [0.035, -0.04], [0.1, -0.08], [0.09, -0.12], [-0.03, -0.1]];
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
const ledMat = (c, k = 1) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.35 });
function kilimTex(seed = 21) {   // a red Anatolian kilim: borders, a central column of stepped lozenges with hooks
  return rugTex((x, W, H, r) => { x.fillStyle = '#b8202a'; x.fillRect(0, 0, W, H);
    const band = (m, c) => { x.fillStyle = c; x.fillRect(m, m, W - 2 * m, H - 2 * m); };
    band(18, '#1e2a6a'); band(54, '#e8a632'); band(70, '#b8202a'); band(120, '#f2e6cc'); band(134, '#c8282a');
    for (let i = 0; i < 26; i++) { const y = 30 + i * (H - 60) / 26; x.fillStyle = i % 2 ? '#f2e6cc' : '#3aa0a0'; x.beginPath(); x.moveTo(36, y); x.lineTo(48, y + 14); x.lineTo(36, y + 28); x.lineTo(24, y + 14); x.fill(); x.beginPath(); x.moveTo(W - 36, y); x.lineTo(W - 24, y + 14); x.lineTo(W - 36, y + 28); x.lineTo(W - 48, y + 14); x.fill(); }
    for (let i = 0; i < 18; i++) { const xx = 90 + i * (W - 180) / 17; x.fillStyle = i % 2 ? '#1e2a6a' : '#f2e6cc'; x.beginPath(); x.moveTo(xx, 84); x.lineTo(xx + 14, 96); x.lineTo(xx, 108); x.lineTo(xx - 14, 96); x.fill(); x.beginPath(); x.moveTo(xx, H - 84); x.lineTo(xx + 14, H - 96); x.lineTo(xx, H - 108); x.lineTo(xx - 14, H - 96); x.fill(); }
    const loz = (cx, cy, rx, ry, cols) => cols.forEach((c, j) => { const f = 1 - j / cols.length; x.fillStyle = c; x.beginPath(); const n = 6;
      for (let s = 0; s <= n; s++) { x.lineTo(cx + rx * f * s / n, cy - ry * f + ry * f * s / n); x.lineTo(cx + rx * f * (s + 1) / n, cy - ry * f + ry * f * s / n); }   // stepped edge (right half, top)
      x.lineTo(cx, cy + ry * f); x.lineTo(cx - rx * f, cy); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(cx, cy - ry * f); x.lineTo(cx + rx * f, cy); x.lineTo(cx, cy + ry * f); x.lineTo(cx - rx * f, cy); x.closePath(); x.fill(); });
    for (let i = 0; i < 3; i++) { const cy = 290 + i * 222; loz(W / 2, cy, 300, 108, ['#1e2a6a', '#f2e6cc', '#e8a632', '#b8202a', '#3aa0a0', '#f2e6cc']);
      for (const s2 of [-1, 1]) { x.fillStyle = '#1e2a6a'; x.fillRect(W / 2 + s2 * 330 - 12, cy - 12, 24, 24); x.fillRect(W / 2 + s2 * 352 - 4, cy - 40, 8, 80); x.fillRect(W / 2 + s2 * 352 - 4 - (s2 > 0 ? 0 : 0), cy - 44, s2 * 26, 8); x.fillRect(W / 2 + s2 * 352, cy + 36, s2 * 26, 8); } }
    for (let i = 0; i < 4; i++) for (const s2 of [-1, 1]) { const cy = 180 + i * 222; x.fillStyle = '#e8a632'; x.beginPath(); x.moveTo(W / 2 + s2 * 300, cy); x.lineTo(W / 2 + s2 * 330, cy + 30); x.lineTo(W / 2 + s2 * 300, cy + 60); x.lineTo(W / 2 + s2 * 270, cy + 30); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < H; i += 6) x.fillRect(0, i, W, 2); }, seed); }
function mosaicTex() {   // Turkish mosaic lamp glass: dense small tiles in bands (rosettes, zigzags, stars) between brass ribs (emissive)
  return canvasTex(1024, 512, (x, W, H) => { const r = rng(61); x.fillStyle = '#3a2410'; x.fillRect(0, 0, W, H);
    const P = ['#ff3a3a', '#ffb21a', '#2ad8c8', '#2a5aff', '#ff4ab8', '#7aff4a', '#ffe14a', '#ff7a2a'], cols = 96, rows = 48, cw = W / cols, ch = H / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const band = Math.floor(j / 8), u = i % 12, v = j % 8; let c;
      if (band % 2 === 0) { const d = Math.abs(u - 6) + Math.abs(v - 4); c = d < 2 ? P[6] : d < 4 ? P[(band + 0) % 8] : d < 6 ? P[2] : P[3]; }   // rosettes
      else { const z = Math.abs(((u + v * 1.5) % 6) - 3); c = z < 1 ? P[0] : z < 2 ? P[1] : z < 3 ? P[4] : P[5]; }   // zigzags
      x.fillStyle = shade(c, 0.85 + r() * 0.3); x.fillRect(i * cw + 1.2, j * ch + 1.2, cw - 2.4, ch - 2.4); }
    x.fillStyle = '#c89030'; for (let k = 0; k <= 8; k++) x.fillRect(k * W / 8 - 3, 0, 6, H); for (let b = 0; b <= rows; b += 8) x.fillRect(0, b * ch - 3, W, 6);
    x.fillStyle = 'rgba(255,240,200,.25)'; for (let i = 0; i < 80; i++) { x.beginPath(); x.arc(r() * W, r() * H, 1.5 + r() * 2.5, 0, 7); x.fill(); } }); }
// a tulip tea glass (cay) on a red saucer with a little spoon, origin on the table
function teaGlass(p, x, y, z, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  cyl(0.045, 0.04, 0.008, std('#d8202a', { roughness: 0.3 }), 0, 0.004, 0, g, 20); cyl(0.03, 0.03, 0.004, std('#f4f2ee', { roughness: 0.3 }), 0, 0.009, 0, g, 18);
  const prof = [[0.0, 0.01], [0.018, 0.01], [0.02, 0.016], [0.016, 0.04], [0.014, 0.055], [0.019, 0.075], [0.024, 0.098], [0.0225, 0.1]].map(([a, b]) => new THREE.Vector2(a, b));
  noInk(add(new THREE.Mesh(new THREE.LatheGeometry(prof, 20), std('#c8461a', { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88 })), 0, 0, 0, g));
  noInk(cyl(0.022, 0.022, 0.003, std('#9a2a0a', { roughness: 0.1 }), 0, 0.088, 0, g, 18));
  const sp = cyl(0.002, 0.002, 0.1, std('#d8dce4', { metalness: 0.9, roughness: 0.25 }), 0.03, 0.05, 0.0, g, 6); sp.rotation.z = -0.5; return g; }
// a monstera / big-leaf houseplant in a pot, origin on the floor
function bigLeafPlant(p, x, z, s = 1, pot = '#f4f2ee', seed = 7) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g); const r = rng(seed);
  cyl(0.2, 0.15, 0.4, std(pot, { roughness: 0.45 }), 0, 0.2, 0, g, 22); cyl(0.205, 0.205, 0.04, std(shade(pot, 0.85), { roughness: 0.45 }), 0, 0.39, 0, g, 22); cyl(0.185, 0.185, 0.02, std('#3a2618', { roughness: 1 }), 0, 0.39, 0, g, 16);
  const leafT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#2a9a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8ae06a'; c.lineWidth = 5; c.beginPath(); c.moveTo(W / 2, H); c.lineTo(W / 2, 0); c.stroke(); c.lineWidth = 3; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(W / 2, H * i / 7); c.lineTo(0, H * i / 7 - 40); c.moveTo(W / 2, H * i / 7); c.lineTo(W, H * i / 7 - 40); c.stroke(); } });
  const leafM = std('#ffffff', { map: leafT, roughness: 0.5, side: THREE.DoubleSide }), stemM = std('#3a8a2a', { roughness: 0.6 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + r() * 0.5, len = 0.5 + r() * 0.45, tilt = 0.35 + r() * 0.5, L = 0.22 + r() * 0.1;
    const sh = new THREE.Shape(); sh.moveTo(0, 0); const N = 7; for (let k2 = 0; k2 <= N; k2++) { const v = k2 / N, w = Math.sin(v * Math.PI) * L * 0.55; sh.lineTo(w * (k2 % 2 ? 0.78 : 1), v * L); }   // notched edge (fenestrations)
    for (let k2 = N; k2 >= 0; k2--) { const v = k2 / N, w = Math.sin(v * Math.PI) * L * 0.55; sh.lineTo(-w * (k2 % 2 ? 0.78 : 1), v * L); }
    const lg = new THREE.ShapeGeometry(sh); const uv = lg.attributes.uv, pa = lg.attributes.position; for (let k2 = 0; k2 < uv.count; k2++) { uv.setXY(k2, pa.getX(k2) / (L * 1.1) + 0.5, pa.getY(k2) / L); pa.setZ(k2, -Math.pow(Math.abs(pa.getX(k2)) / L, 2) * 0.12); } lg.computeVertexNormals();
    const tip = new THREE.Vector3(Math.cos(a) * Math.sin(tilt) * len, 0.4 + Math.cos(tilt) * len, Math.sin(a) * Math.sin(tilt) * len);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(tip.x * 0.3, tip.y * 0.95, tip.z * 0.3), tip); add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.008, 5, false), stemM), 0, 0, 0, g);
    const lf = add(new THREE.Mesh(lg, leafM), tip.x, tip.y, tip.z, g); lf.rotation.order = 'YXZ'; lf.rotation.set(-0.5 - tilt * 0.6, -a + Math.PI / 2, 0); lf.rotateX(0); }
  return g; }
// an over-ear headphone, lying on the desk
function headphones(p, x, y, z, ry, col = '#e8302a') { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const m = std('#1a1a22', { roughness: 0.4 }), c = std(col, { roughness: 0.35 });
  const band = add(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 24, Math.PI), c), 0, 0.03, 0, g); band.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const cp = cyl(0.045, 0.045, 0.035, m, s * 0.085, 0.022, 0, g, 18); cyl(0.032, 0.032, 0.006, c, s * 0.085, 0.042, 0, g, 16); } return g; }
// a wall-hung nazar (blue glass evil eye) on a cord, faces local +z
function nazar(p, x, y, z, ry, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g);
  [[0.1, '#1a3ac8'], [0.072, '#f4f2ee'], [0.05, '#4ab8ff'], [0.022, '#0a0a14']].forEach(([r0, c], i) => { const d = cyl(r0, r0, 0.012, std(c, { roughness: 0.12, metalness: 0.05 }), 0, 0, 0.006 + i * 0.004, g, 28); d.rotation.x = Math.PI / 2; });
  cyl(0.003, 0.003, 0.24, std('#c8202a'), 0, 0.22, 0, g, 6); for (let i = 0; i < 3; i++) sph(0.016, std(['#1a3ac8', '#ffd23a', '#c8202a'][i], { roughness: 0.2 }), 0, 0.14 + i * 0.05, 0.004, g, 10, 8);
  return g; }
// a hanging string of warm bulbs between points
function bulbString(p, a, b, n, sag, cols, k = 1.6) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20, q = A.clone().lerp(B, u); q.y -= Math.sin(u * Math.PI) * sag; pts.push(q); }
  const cv = new THREE.CatmullRomCurve3(pts); noInk(add(new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.003, 4, false), std('#2a2a2a')), 0, 0, 0, p));
  const mats = cols.map(c => ledMat(c, k)); for (let i = 0; i < n; i++) { const q = cv.getPointAt((i + 0.5) / n); noInk(sph(0.022, mats[i % mats.length], q.x, q.y - 0.03, q.z, p, 10, 8)).castShadow = false; } return mats; }

export function buildRoom(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.7;
  const T = { floor: K.planks(THREE, { base: '#c88a52', n: 7, seed: 16, nails: false, butt: false }), back: plasterTex({ base: '#1f8f86', seed: 12 }), side: plasterTex({ base: '#f6d2a0', seed: 13 }), ceil: plasterTex({ base: '#f6f0e2', seed: 14 }),
    hall: plasterTex({ base: '#e8d0a0', seed: 15 }), oak: K.planks(THREE, { base: '#c8945a', n: 6, seed: 17, nails: false, butt: false }), walnut: K.planks(THREE, { base: '#8a5634', n: 5, seed: 18, nails: false, butt: false }) };
  // ---- shell: parquet floor, teal feature wall (back), warm apricot side and front walls
  tbox(5.4, 0.2, 7.6, T.floor, 1.2, 0, -0.1, 1.2, g, { roughness: 0.55 });
  tbox(5.4, 2.9, 0.2, T.back, 2, 0, 1.35, -2.6, g);
  tbox(0.2, 2.9, 4.8, T.side, 2, -2.6, 1.35, -0.3, g);
  // right wall with a big window (z -1.45..0.25, y 0.8..2.25) and the door opening (z 0.77..1.63, to y 2.05)
  for (const [z0, z1, y0, y1] of [[-2.7, -1.45, -0.1, 2.8], [-1.45, 0.25, -0.1, 0.8], [-1.45, 0.25, 2.25, 2.8], [0.25, 0.77, -0.1, 2.8], [0.77, 1.63, 2.05, 2.8], [1.63, 2.1, -0.1, 2.8]])
    tbox(0.2, y1 - y0, z1 - z0, T.side, 2, 2.6, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(5.4, 0.2, 4.8, T.ceil, 2, 0, Ht + 0.1, -0.3, g, { roughness: 1 });
  tbox(5.4, 2.9, 0.2, T.side, 2, 0, 1.35, 2.1, g);
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#f6f4ee', { roughness: 0.45 }); box(5.0, 0.12, 0.02, white, 0, 0.06, -2.49, g, 0.005); box(0.02, 0.12, 4.5, white, -2.49, 0.06, -0.25, g, 0.005); box(5.0, 0.12, 0.02, white, 0, 0.06, 1.99, g, 0.005);
  for (const [z0, z1] of [[-2.5, -1.45], [-1.45, 0.25], [0.25, 0.77], [1.63, 2.0]]) box(0.02, 0.12, z1 - z0, white, 2.49, 0.06, (z0 + z1) / 2, g, 0.005);
  box(4.96, 0.07, 0.04, white, 0, Ht - 0.035, -2.48, g, 0.008); box(0.04, 0.07, 4.45, white, -2.48, Ht - 0.035, -0.27, g, 0.008); box(0.04, 0.07, 4.45, white, 2.48, Ht - 0.035, -0.27, g, 0.008); box(4.96, 0.07, 0.04, white, 0, Ht - 0.035, 1.98, g, 0.008);
  // ---- ceiling: a Turkish mosaic-glass pendant lamp (lit, colourful) on a brass chain
  { const PL = new THREE.Group(); PL.position.set(0.15, 0, -0.45); g.add(PL); const brass = std('#e0a83a', { metalness: 0.85, roughness: 0.28 });
    cyl(0.07, 0.07, 0.03, brass, 0, Ht - 0.015, 0, PL, 16); for (let i = 0; i < 10; i++) { const l = add(new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 5, 10), brass), 0, Ht - 0.04 - i * 0.026, 0, PL); l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.userData.noInk = true; }
    cyl(0.04, 0.06, 0.05, brass, 0, Ht - 0.31, 0, PL, 16);
    const mt = mosaicTex(); const gm = new THREE.MeshStandardMaterial({ color: '#ffffff', map: mt, emissive: '#ffffff', emissiveMap: mt, emissiveIntensity: 1.1, roughness: 0.25 }); gm.userData.glowK = 1.1; GLOWS.push(gm);
    const gl = add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), gm), 0, Ht - 0.55, 0, PL); gl.castShadow = false; gl.scale.set(1, 1.35, 1);
    cyl(0.06, 0.03, 0.06, brass, 0, Ht - 0.36, 0, PL, 16); cyl(0.03, 0.05, 0.04, brass, 0, Ht - 0.75, 0, PL, 16); cyl(0.004, 0.012, 0.08, brass, 0, Ht - 0.81, 0, PL, 10); sph(0.016, brass, 0, Ht - 0.86, 0, PL, 10, 8); }

  // ---- DESK (front edge z = -1.5, top 0.76, x -0.9..0.9): walnut top on black steel trestles
  const blk = std('#1a1b22', { roughness: 0.42 }), metal = std('#26282e', { metalness: 0.6, roughness: 0.35 }), deskW = texM(T.walnut, { roughness: 0.45 });
  box(1.8, 0.045, 0.78, deskW, 0, 0.7375, -1.89, g, 0.012);
  for (const s of [-1, 1]) { box(0.05, 0.7, 0.05, metal, s * 0.84, 0.36, -1.58, g, 0.008); box(0.05, 0.7, 0.05, metal, s * 0.84, 0.36, -2.2, g, 0.008); box(0.05, 0.05, 0.62, metal, s * 0.84, 0.69, -1.89, g, 0.008); box(0.05, 0.05, 0.62, metal, s * 0.84, 0.05, -1.89, g, 0.008); }
  box(1.63, 0.04, 0.03, metal, 0, 0.5, -2.2, g, 0.006);
  // cable tray and a power strip with plugs under the desk
  box(0.7, 0.04, 0.12, metal, -0.1, 0.66, -2.15, g, 0.006);
  { const PS = new THREE.Group(); PS.position.set(-0.3, 0, -2.25); g.add(PS); box(0.42, 0.04, 0.07, std('#f4f2ee', { roughness: 0.4 }), 0, 0.02, 0, PS, 0.01); noInk(box(0.02, 0.012, 0.012, ledMat('#ff3a2a', 1.5), 0.19, 0.045, 0, PS, 0));
    for (let i = 0; i < 4; i++) box(0.045, 0.04, 0.04, blk, -0.15 + i * 0.09, 0.06, 0, PS, 0.008); }
  // cables: from the monitor down to the tower and the strip, ethernet to the router
  const cab = (pts, col = '#16161c', r = 0.006) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), 30, r, 6, false), std(col, { roughness: 0.5 })), 0, 0, 0, g);
  cab([[0.02, 0.92, -2.2], [0.05, 0.78, -2.26], [0.0, 0.66, -2.16], [-0.25, 0.4, -2.3], [-0.3, 0.06, -2.26]]); cab([[0.06, 0.92, -2.2], [0.2, 0.77, -2.27], [0.45, 0.6, -2.3], [0.62, 0.3, -2.25], [0.62, 0.48, -2.08]]);
  cab([[0.62, 0.8, -2.25], [0.66, 0.7, -2.29], [0.7, 0.3, -2.32], [0.66, 0.4, -2.1]], '#2a6ad8', 0.004); cab([[-0.62, 0.78, -2.0], [-0.7, 0.72, -2.2], [-0.62, 0.4, -2.3], [-0.35, 0.06, -2.26]]);
  cab([[-0.12, 0.06, -2.25], [0.5, 0.012, -2.35], [1.3, 0.012, -2.42], [1.9, 0.012, -2.42], [2.3, 0.3, -2.46]], '#e8e4d8', 0.005);

  // HERO MONITOR: a 2013 slim black widescreen, screen centre (0, 1.17, -2.0), 0.76 x 0.4275 (16:9), facing +z, nothing in front
  const MON = new THREE.Group(); g.add(MON); U.monitorGroup = MON; const bez = std('#16171c', { roughness: 0.32 }), bezE = std('#2c2e36', { roughness: 0.3, metalness: 0.4 });
  box(0.8, 0.47, 0.035, bez, 0, 1.165, -2.025, MON, 0.012); box(0.74, 0.4, 0.05, bezE, 0, 1.17, -2.06, MON, 0.04);
  box(0.16, 0.022, 0.012, bezE, 0, 0.94, -2.0, MON, 0.004); noInk(box(0.012, 0.006, 0.004, ledMat('#4ab8ff', 2), 0.34, 0.942, -2.006, MON, 0)).castShadow = false;
  box(0.07, 0.34, 0.03, metal, 0, 0.93, -2.1, MON, 0.012).rotation.x = 0.06; box(0.32, 0.016, 0.22, metal, 0, 0.768, -2.08, MON, 0.008);
  const scr = liveScreen(0.76, 0.4275, 1920, 1080, drawTally); scr.mesh.position.set(0, 1.17, -2.006); MON.add(scr.mesh); U.monitor = scr; U.screen = scr;
  // the screen's glow spilling on the desk and his face
  const mglow = pointLight(set, '#7ad8ff', 1.7, 2.6, 0, 1.15, -1.55, g, 'fixed');
  // speakers each side of the monitor
  for (const s of [-1, 1]) { const SP = new THREE.Group(); SP.position.set(s * 0.53, 0.76, -2.0); SP.rotation.y = -s * 0.18; g.add(SP); box(0.12, 0.2, 0.13, blk, 0, 0.1, 0, SP, 0.02);
    for (const [y, r0] of [[0.135, 0.032], [0.06, 0.022]]) { const d = cyl(r0, r0, 0.01, std('#3a3c46', { roughness: 0.5 }), 0, y, 0.066, SP, 18); d.rotation.x = Math.PI / 2; const c = cyl(r0 * 0.4, r0 * 0.4, 0.012, std('#f4a83a', { roughness: 0.3 }), 0, y, 0.068, SP, 12); c.rotation.x = Math.PI / 2; } }
  // LAPTOP (left, angled to the chair): silver 2013 notebook; its screen = U.laptop (canvas 1000 x 625)
  const M2 = new THREE.Group(); M2.position.set(-0.62, 0.76, -1.72); M2.rotation.y = 0.55; g.add(M2); const lapM = std('#9ea2ac', { roughness: 0.35, metalness: 0.55 }), lapD = std('#1a1b20', { roughness: 0.4 });
  box(0.36, 0.02, 0.25, lapM, 0, 0.01, 0, M2, 0.008);
  const lkT = canvasTex(360, 250, (c, W, H) => { c.fillStyle = '#8a8e98'; c.fillRect(0, 0, W, H); for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) { c.fillStyle = '#1a1b20'; rr(c, 14 + i * 26, 14 + j * 25, 22, 21, 3); c.fill(); c.fillStyle = '#d8dce4'; c.fillRect(20 + i * 26, 22 + j * 25, 7, 3); } c.fillStyle = '#767a84'; rr(c, W / 2 - 60, H - 100 + 30, 120, 64, 6); c.fill(); });
  const lk = plane(0.34, 0.235, std('#ffffff', { map: lkT, roughness: 0.4 }), 0, 0.0205, 0.005, M2); lk.rotation.x = -Math.PI / 2; lk.userData.noInk = true;
  const LID = new THREE.Group(); LID.position.set(0, 0.02, -0.125); LID.rotation.x = -0.2; M2.add(LID); box(0.36, 0.24, 0.012, lapM, 0, 0.12, -0.006, LID, 0.008); box(0.34, 0.215, 0.003, lapD, 0, 0.123, 0.001, LID, 0.003);
  const scr2 = liveScreen(0.32, 0.2, 1000, 625, drawLogin); scr2.mesh.position.set(0, 0.123, 0.0028); LID.add(scr2.mesh); U.laptop = scr2; U.screen2 = scr2;
  // keyboard (black, white legends, a slim aluminium frame) and a mouse on a bright mouse pad
  const KB = new THREE.Group(); KB.position.set(0, 0.76, -1.7); g.add(KB); U.keyboard = KB;
  box(0.46, 0.022, 0.15, std('#2a2c34', { roughness: 0.35, metalness: 0.4 }), 0, 0.011, 0, KB, 0.008);
  const keyT = canvasTex(64, 64, (x, W, H) => { x.fillStyle = '#16171c'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8ecf4'; x.fillRect(18, 18, 16, 6); });
  const keyG = new RoundedBoxGeometry(0.022, 0.014, 0.022, 2, 0.004), KI = new THREE.InstancedMesh(keyG, std('#ffffff', { map: keyT, roughness: 0.45 }), 81); let ki = 0; const dm = new THREE.Object3D();
  for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { dm.position.set(-0.2 + i * 0.0267, 0.026, -0.052 + j * 0.026); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); }
  dm.position.set(0, 0.026, 0.074); dm.scale.set(6, 1, 1); dm.updateMatrix(); KI.setMatrixAt(ki++, dm.matrix); KI.castShadow = true; KI.userData.noInk = true; KB.add(KI);
  { const padT = canvasTex(256, 200, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#ff3a7a'); gr.addColorStop(1, '#7a3aff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(W * 0.7, H * 0.3, 20 + i * 18, 0, 7); c.stroke(); } });
    const pad = box(0.24, 0.004, 0.2, std('#ffffff', { map: padT, roughness: 0.8 }), 0.38, 0.762, -1.7, g, 0.002); pad.userData.noInk = true; pad.rotation.y = -0.1; }
  const MS = new THREE.Group(); MS.position.set(0.38, 0.764, -1.7); MS.rotation.y = -0.1; g.add(MS); const mb = sph(0.032, std('#1a1b22', { roughness: 0.3 }), 0, 0.012, 0, MS, 20, 12); mb.scale.set(0.9, 0.55, 1.5);
  noInk(box(0.006, 0.006, 0.016, ledMat('#ff3a3a', 1.4), 0, 0.03, -0.012, MS, 0)); U.mouse = MS;
  // energy-drink cans: two open on the desk, one crushed lying, more by the fridge
  can(g, 0.66, 0.76, -1.66, '#3aff6a', 'VOLT', -0.4); can(g, 0.75, 0.76, -1.82, '#ff3a3a', 'RUSH', 0.5); can(g, 0.86, 0.76, -1.6, '#3ab8ff', 'ZAP', 0.2, true).rotation.z = 1.2;
  can(g, -0.8, 0.76, -2.12, '#ffd23a', 'VOLT', 1.0);
  // tea: a tulip glass of cay on its saucer (Istanbul), a smartphone lying face up, headphones
  teaGlass(g, 0.26, 0.76, -1.58, 1.1);
  { const PHN = new THREE.Group(); PHN.position.set(-0.26, 0.762, -1.95); PHN.rotation.y = 0.3; g.add(PHN); box(0.065, 0.008, 0.13, std('#0e0f14', { roughness: 0.2 }), 0, 0.004, 0, PHN, 0.006);
    const pt = plane(0.056, 0.112, new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (c, W, H) => { c.fillStyle = '#122a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.font = '800 44px Poppins'; c.textAlign = 'center'; c.fillText('03:12', W / 2, 70); c.fillStyle = '#3aff7a'; rr(c, 14, 120, W - 28, 50, 10); c.fill(); c.fillStyle = '#062a12'; c.font = '700 22px Poppins'; c.fillText('NEW MSG x 9', W / 2, 152); }), toneMapped: false }), 0, 0.0085, 0, PHN); pt.rotation.x = -Math.PI / 2; pt.userData.noInk = true; }
  headphones(g, 0.72, 0.76, -2.2, 0.3, '#e8302a');
  // notes and a small notebook
  { const nb = box(0.15, 0.012, 0.21, std('#e8643a', { roughness: 0.6 }), 0.5, 0.766, -1.92, g, 0.004); nb.rotation.y = 0.25; const nbp = box(0.14, 0.004, 0.2, std('#fbf8ee', { roughness: 0.8 }), 0.5, 0.774, -1.92, g, 0.002); nbp.rotation.y = 0.25; }
  const note = (txt, col, x, y, rz) => { const m = plane(0.07, 0.07, std('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a3a'; c.font = '700 26px Poppins'; c.textAlign = 'center'; txt.split('|').forEach((t, i) => c.fillText(t, W / 2, 56 + i * 30)); }), roughness: 0.8 }), x, y, -2.006, MON); m.rotation.z = rz; m.userData.noInk = true; return m; };
  note('NYC|GO 9PM', '#ffe14a', -0.445, 1.3, 0.1); note('CALL|THEM', '#ff8ac8', 0.445, 1.32, -0.08);
  // desk lamp (black LED arm, warm head), back-left corner of the desk, aimed at the keyboard
  { const LP = new THREE.Group(); LP.position.set(-0.78, 0.76, -2.2); LP.rotation.y = 0.6; LP.scale.setScalar(1.2); g.add(LP); const lampM = std('#ffb21a', { roughness: 0.32, metalness: 0.2 });
    cyl(0.07, 0.08, 0.025, blk, 0, 0.012, 0, LP, 20); const la = cyl(0.01, 0.01, 0.42, metal, 0.0, 0.22, 0.04, LP, 8); la.rotation.x = 0.2; const lb = cyl(0.01, 0.01, 0.34, metal, 0, 0.47, 0.2, LP, 8); lb.rotation.x = 1.25;
    sph(0.018, metal, 0, 0.42, 0.08, LP, 10, 8); const H2 = new THREE.Group(); H2.position.set(0, 0.5, 0.36); H2.rotation.x = 0.5; LP.add(H2);
    cyl(0.04, 0.085, 0.1, lampM, 0, 0, 0, H2, 22); noInk(cyl(0.075, 0.075, 0.004, glowMat('#fff3c8', 3), 0, -0.052, 0, H2, 22)).castShadow = false;
    pointLight(set, '#ffc070', 1.6, 2.4, 0, 0.36, 0.42, LP, 'lamp'); }
  // a little cactus by the monitor
  { const CP = new THREE.Group(); CP.position.set(0.44, 0.76, -2.25); g.add(CP); cyl(0.045, 0.035, 0.07, std('#2ab8b0', { roughness: 0.5 }), 0, 0.035, 0, CP, 14); const cm = std('#3a9a4a', { roughness: 0.5 }); sph(0.035, cm, 0, 0.11, 0, CP, 12, 10).scale.set(1, 1.7, 1); sph(0.018, cm, 0.04, 0.12, 0, CP, 10, 8).scale.set(1, 1.6, 1); }
  // a router with antennas and blinking lights (back right of the desk)
  { const RT = new THREE.Group(); RT.position.set(0.62, 0.76, -2.25); RT.rotation.y = -0.2; g.add(RT); box(0.2, 0.035, 0.13, std('#f4f2ee', { roughness: 0.35 }), 0, 0.0175, 0, RT, 0.012);
    for (const s of [-1, 1]) { const an = cyl(0.006, 0.006, 0.16, blk, s * 0.08, 0.11, -0.05, RT, 8); an.rotation.z = s * 0.2; }
    U.routerLeds = []; for (let i = 0; i < 5; i++) { const m = ledMat(i < 3 ? '#3aff6a' : '#ffb21a', 1.8); U.routerLeds.push(m); noInk(box(0.012, 0.006, 0.004, m, -0.06 + i * 0.03, 0.022, 0.066, RT, 0)).castShadow = false; } }
  // PC TOWER (black, blue light strip) on the floor right of the desk
  { const PC = new THREE.Group(); PC.position.set(0.62, 0, -2.0); g.add(PC); box(0.2, 0.46, 0.45, blk, 0, 0.24, 0, PC, 0.014); box(0.18, 0.42, 0.012, std('#26272e', { roughness: 0.3 }), 0, 0.24, 0.226, PC, 0.006);
    noInk(box(0.012, 0.36, 0.004, ledMat('#3ab8ff', 2.2), -0.06, 0.24, 0.233, PC, 0)).castShadow = false; cyl(0.016, 0.016, 0.01, std('#3a3c46'), 0.04, 0.42, 0.232, PC, 14).rotation.x = Math.PI / 2;
    noInk(box(0.008, 0.008, 0.004, ledMat('#3aff6a', 2), 0.04, 0.39, 0.233, PC, 0)).castShadow = false; for (let k2 = 0; k2 < 5; k2++) box(0.12, 0.006, 0.004, std('#3a3c46'), 0.02, 0.08 + k2 * 0.02, 0.233, PC, 0); }
  // ---- office chair at (0, -0.95), sitter faces -z: low mesh back (top ~1.0 m) so over-the-shoulder shots stay clear
  const CH = new THREE.Group(); CH.position.set(0, 0, -0.95); g.add(CH); U.chair = CH; const chB = std('#1c1c24', { roughness: 0.5 }), chR = std('#2a8ad8', { roughness: 0.55 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.32, 0.03, 0.05, metal, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15, CH, 0.01); leg.rotation.y = a + Math.PI / 2; sph(0.03, chB, Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, CH, 10, 8); }
  cyl(0.028, 0.035, 0.3, metal, 0, 0.23, 0, CH, 10); box(0.52, 0.09, 0.5, chB, 0, 0.43, 0, CH, 0.04); box(0.44, 0.03, 0.42, chR, 0, 0.485, 0, CH, 0.014);
  const BK = new THREE.Group(); BK.position.set(0, 0.48, 0.25); BK.rotation.x = 0.16; CH.add(BK);
  box(0.06, 0.12, 0.05, metal, 0, 0.05, 0.02, BK, 0.01); box(0.48, 0.46, 0.06, chB, 0, 0.32, 0, BK, 0.05); box(0.4, 0.38, 0.02, chR, 0, 0.32, -0.03, BK, 0.012);
  for (const s of [-1, 1]) { box(0.04, 0.18, 0.04, metal, s * 0.27, 0.56, 0.02, CH, 0.01); box(0.07, 0.03, 0.24, chB, s * 0.27, 0.66, 0.0, CH, 0.012); }
  // ---- red kilim under the chair and in front of the sofa
  { const rg = box(2.5, 0.014, 1.75, [std('#b8202a', { roughness: 0.95 }), std('#b8202a'), texM(kilimTex(21), { roughness: 0.95 }), std('#b8202a'), std('#b8202a'), std('#b8202a')], -0.35, 0.007, -0.45, g, 0); rg.userData.noInk = true; rg.rotation.y = Math.PI / 2 + 0.04; }
  // ---- sofa on the left wall (x -2.5..-1.6, z -0.6..1.3), facing +x: burnt orange with kilim cushions and a blue throw
  { const SF = new THREE.Group(); SF.position.set(-2.05, 0, 0.35); g.add(SF); const sofM = std('#e0622a', { roughness: 0.8 }), sofD = std('#c04e20', { roughness: 0.8 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.025, 0.018, 0.12, std('#6a4428', { roughness: 0.5 }), sx * 0.36, 0.06, sz * 0.88, SF, 10);
    box(0.88, 0.2, 1.9, sofD, 0, 0.22, 0, SF, 0.04); for (const z of [-0.45, 0.45]) box(0.66, 0.14, 0.88, sofM, 0.08, 0.39, z, SF, 0.06);
    box(0.24, 0.5, 1.9, sofM, -0.32, 0.55, 0, SF, 0.08); for (const s of [-1, 1]) box(0.86, 0.26, 0.16, sofD, 0, 0.45, s * 0.95, SF, 0.07);
    const cush = (z, ry, draw, seed) => { const T2 = canvasTex(256, 256, draw); const c = box(0.14, 0.38, 0.38, [std('#ffffff', { map: T2, roughness: 0.85 }), std('#ffffff', { map: T2, roughness: 0.85 }), std('#e8a632'), std('#e8a632'), std('#e8a632'), std('#e8a632')], -0.15, 0.64, z, SF, 0.07); c.rotation.set(0, ry, 0.25); };
    const kc = (bg, a, b) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = a; c.fillRect(0, 0, W, 20); c.fillRect(0, H - 20, W, 20); for (let i = 0; i < 3; i++) { const cy = 60 + i * 68; c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(W / 2, cy - 30); c.lineTo(W / 2 + 70, cy); c.lineTo(W / 2, cy + 30); c.lineTo(W / 2 - 70, cy); c.fill(); } };
    cush(-0.62, 0.1, kc('#1e2a6a', '#e8a632', '#f2e6cc'), 1); cush(0.62, -0.1, kc('#2a9a8a', '#ffd23a', '#c8202a'), 2); cush(0.05, 0.05, kc('#f2e6cc', '#c8202a', '#1e2a6a'), 3);
    cloth(SF, [[-0.3, 0.45], [0.3, 0.45], [0.34, -0.45], [-0.32, -0.45]], '#3a6ad8', 0.08, 0.5, 0.15, 5, 0.46); }
  // laptop bag and a cardboard parcel by the sofa
  { const BG2 = new THREE.Group(); BG2.position.set(-1.45, 0, 1.25); BG2.rotation.y = 0.6; g.add(BG2); box(0.4, 0.3, 0.1, std('#2a2c38', { roughness: 0.7 }), 0, 0.15, 0, BG2, 0.03); const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), std('#e8302a', { roughness: 0.6 })), 0, 0.3, 0, BG2); }
  // ---- floor lamp in the back-left corner (brass stem, orange drum shade)
  { const FL = new THREE.Group(); FL.position.set(-2.2, 0, -1.0); g.add(FL); const brass = std('#e0a83a', { metalness: 0.8, roughness: 0.3 });
    cyl(0.16, 0.18, 0.03, brass, 0, 0.015, 0, FL, 22); cyl(0.012, 0.012, 1.5, brass, 0, 0.77, 0, FL, 8);
    const shd = new THREE.MeshStandardMaterial({ color: '#ff8a2a', emissive: '#ff8a2a', emissiveIntensity: 0.9, roughness: 0.8, side: THREE.DoubleSide }); shd.userData.glowK = 0.9; GLOWS.push(shd);
    const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.3, 28, 1, true), shd), 0, 1.58, 0, FL); sh.castShadow = false;
    pointLight(set, '#ffb060', 1.8, 4.2, 0, 1.45, 0.1, FL, 'lamp'); }
  // ---- bookshelf, back wall left of the desk (x -2.3..-1.2): open walnut shelving, books, binders, a figure, a plant, boxes
  { const SH = new THREE.Group(); SH.position.set(-1.72, 0, -2.3); g.add(SH); const shM = texM(T.oak, { roughness: 0.5 });
    for (const s of [-1, 1]) box(0.03, 1.95, 0.32, shM, s * 0.52, 0.975, 0, SH, 0.006); box(1.07, 1.95, 0.02, std('#e8d8b8', { roughness: 0.7 }), 0, 0.975, -0.15, SH, 0);
    const lv = [0.05, 0.5, 0.92, 1.34, 1.76]; for (const y of lv) box(1.04, 0.03, 0.32, shM, 0, y, 0, SH, 0.006); box(1.07, 0.03, 0.33, shM, 0, 1.95, 0, SH, 0.006);
    books(SH, -0.22, 0.065, 0.02, 0, 0.55, 41); books(SH, 0.2, 0.515, 0.02, 0, 0.6, 42, ['#1e3a8a', '#e8302a', '#f4ece0', '#2a8a5a', '#ffd23a']); books(SH, -0.3, 0.935, 0.02, 0, 0.42, 43); books(SH, 0.1, 1.355, 0.02, 0, 0.7, 44, ['#e8453a', '#2a6ad8', '#f2b632', '#9a4ad8']);
    // binders
    for (let i = 0; i < 5; i++) { const c = ['#e8302a', '#2a6ad8', '#ffd23a', '#2ab84a', '#ff7a2a'][i]; box(0.06, 0.3, 0.24, std(c, { roughness: 0.5 }), 0.25 + i * 0.065, 0.065 + 0.15, 0.02, SH, 0.006); noInk(box(0.04, 0.08, 0.002, std('#ffffff'), 0.25 + i * 0.065, 0.065 + 0.2, 0.142, SH, 0)); }
    figure(SH, -0.4, 0.515, 0.04, '#e8302a', '#f6f2ec', '#1a1a22', 1.3); figure(SH, -0.28, 0.515, 0.06, '#2a6ad8', '#f6f2ec', null, 1.1);
    { const pt = snakePlant(SH, 0.28, 0.0, 0.5, '#2ab8b0', 5); pt.position.y = 0.935; }
    { const tr = cyl(0.11, 0.11, 0.12, std('#c8302a', { roughness: 0.4 }), -0.33, 1.42, 0.0, SH, 18); tr.userData.noInk = false; } teaGlass(SH, -0.1, 1.355, 0.05, 1.2);
    // a router box, an external drive and a stack of spare hard drives on the top shelf
    box(0.3, 0.12, 0.22, std('#2a2c34', { roughness: 0.4 }), -0.2, 1.835, 0.0, SH, 0.012); for (let i = 0; i < 3; i++) box(0.12, 0.025, 0.16, std(['#8a8e98', '#3a3c46', '#c8ccd4'][i], { metalness: 0.5, roughness: 0.35 }), 0.25, 1.79 + i * 0.027, 0.02, SH, 0.004);
    books(SH, 0.25, 1.875, 0.02, 0.0, 0.2, 45);
    // magenta LED strip under the top shelf (colour accent)
    const strip = glowMat('#ff4ac8', 2.2); noInk(box(1.0, 0.012, 0.012, strip, 0, 1.93, 0.14, SH, 0)).castShadow = false; pointLight(set, '#ff5ac8', 0.9, 1.6, 0, 1.75, 0.25, SH, 'fixed'); }
  // ---- MINI FRIDGE right of the desk, cans on top, stickers
  { const FR = new THREE.Group(); FR.position.set(1.3, 0, -2.18); g.add(FR); const fm = std('#d8282a', { roughness: 0.3, metalness: 0.15 });
    box(0.5, 0.84, 0.5, fm, 0, 0.44, 0, FR, 0.04); box(0.48, 0.8, 0.02, std('#e8343a', { roughness: 0.28 }), 0, 0.44, 0.255, FR, 0.03); box(0.03, 0.4, 0.04, std('#e8e8ec', { metalness: 0.8, roughness: 0.25 }), 0.2, 0.5, 0.285, FR, 0.012);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(0.02, 0.02, 0.04, blk, sx * 0.2, 0.02, sz * 0.2, FR, 8);
    const stk = (draw, x0, y0, rz, w = 0.12) => { const m = plane(w, w, std('#ffffff', { map: canvasTex(128, 128, draw), roughness: 0.5, transparent: true }), x0, y0, 0.267, FR); m.rotation.z = rz; m.userData.noInk = true; };
    stk((c, W, H) => { c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(W / 2, H / 2, 60, 0, 7); c.fill(); c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(44, 50, 9, 0, 7); c.arc(84, 50, 9, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1a1a22'; c.beginPath(); c.arc(64, 70, 28, 0.3, Math.PI - 0.3); c.stroke(); }, -0.12, 0.72, 0.2);
    stk((c, W, H) => { c.fillStyle = '#16161e'; rr(c, 6, 30, W - 12, 68, 14); c.fill(); c.fillStyle = '#3aff6a'; c.font = '800 44px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VOLT', W / 2, 66); }, -0.08, 0.45, -0.15, 0.16);
    stk((c, W, H) => { c.fillStyle = '#1a3ac8'; c.beginPath(); c.arc(W / 2, H / 2, 60, 0, 7); c.fill(); c.fillStyle = '#f4f2ee'; c.beginPath(); c.arc(W / 2, H / 2, 42, 0, 7); c.fill(); c.fillStyle = '#4ab8ff'; c.beginPath(); c.arc(W / 2, H / 2, 28, 0, 7); c.fill(); c.fillStyle = '#0a0a14'; c.beginPath(); c.arc(W / 2, H / 2, 13, 0, 7); c.fill(); }, 0.06, 0.25, 0, 0.1);
    can(FR, -0.12, 0.86, 0.05, '#3aff6a', 'VOLT', 0.3); can(FR, -0.02, 0.86, -0.08, '#3aff6a', 'VOLT', 1.3); can(FR, 0.1, 0.86, 0.06, '#ff3a3a', 'RUSH', -0.5); can(FR, 0.04, 0.86, 0.1, '#3ab8ff', 'ZAP', 0.0, true);
    { const pt = snakePlant(FR, 0.15, -0.12, 0.45, '#ffd23a', 9); pt.position.y = 0.86; } }
  // crushed cans and a pizza box on the floor
  can(g, 0.95, 0, -1.3, '#3aff6a', 'VOLT', 0.4, true); can(g, 1.05, 0, -1.45, '#ff3a3a', 'RUSH', 1.7, true);
  { const PZ = new THREE.Group(); PZ.position.set(1.0, 0, -0.55); PZ.rotation.y = 0.4; g.add(PZ); box(0.42, 0.045, 0.42, std('#e8d8b0', { roughness: 0.8 }), 0, 0.0225, 0, PZ, 0.004);
    const pt = plane(0.4, 0.4, std('#ffffff', { map: canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8243a'; c.beginPath(); c.arc(W / 2, H / 2, 74, 0, 7); c.fill(); c.fillStyle = '#e8d8b0'; c.beginPath(); c.arc(W / 2, H / 2, 58, 0, 7); c.fill(); c.fillStyle = '#c8243a'; c.font = '800 36px Poppins'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIZZA', W / 2, H / 2); }), roughness: 0.8 }), 0, 0.046, 0, PZ); pt.rotation.x = -Math.PI / 2; pt.userData.noInk = true; }
  // ---- big monstera in the back-right corner, a snake plant by the sofa
  bigLeafPlant(g, 2.05, -2.05, 1.2, '#f4f2ee', 7); snakePlant(g, -0.68, 1.7, 1.0, '#2ab8b0', 3);
  // ---- CORKBOARD over the desk: world map with pins and red strings out from Istanbul (the plan)
  { const CB = new THREE.Group(); CB.position.set(0, 1.86, -2.485); g.add(CB); box(1.16, 0.6, 0.03, std('#8a5a32', { roughness: 0.5 }), 0, 0, 0, CB, 0.01);
    const corkT = canvasTex(1024, 512, (x, W, H) => { const r = rng(9); x.fillStyle = '#c89a62'; x.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,70,30,.25)' : 'rgba(255,230,180,.25)'; x.fillRect(r() * W, r() * H, 3, 3); }
      x.fillStyle = '#f4f0e4'; x.fillRect(60, 40, W - 120, H - 80); const P = drawWorld(x, 70, 50, W - 140, H - 100, { land: '#7ab8d8', edge: '#2a5a8a', grid: 'rgba(40,80,140,.15)' });
      const [ix, iy] = P(...CITIES.ISTANBUL); x.strokeStyle = '#e8101a'; x.lineWidth = 4;
      for (const n of ['NEW YORK', 'TOKYO', 'MOSCOW', 'LONDON', 'TORONTO', 'DUBAI', 'CAIRO', 'BOGOTA', 'COLOMBO', 'BUCHAREST']) { const [a, b] = P(...CITIES[n]); x.beginPath(); x.moveTo(ix, iy); x.lineTo(a, b); x.stroke(); }
      for (const n of Object.keys(CITIES)) { const [a, b] = P(...CITIES[n]); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.arc(a + 3, b + 4, 11, 0, 7); x.fill(); x.fillStyle = n === 'ISTANBUL' ? '#ffd23a' : '#e8101a'; x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(a - 3, b - 3, 4, 0, 7); x.fill(); }
      // index cards and a photo pinned at the edges
      [[90, 380, '#ffe14a', 'CREWS: 24'], [800, 60, '#ff8ac8', 'CARDS'], [830, 380, '#7dffa0', 'ONE NIGHT']].forEach(([X, Y, c, s2]) => { x.save(); x.translate(X, Y); x.rotate((r() - 0.5) * 0.2); x.fillStyle = c; x.fillRect(0, 0, 150, 90); x.fillStyle = '#1a1a3a'; x.font = '800 28px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s2, 75, 45); x.fillStyle = '#e8101a'; x.beginPath(); x.arc(75, 8, 7, 0, 7); x.fill(); x.restore(); }); });
    noInk(plane(1.12, 0.56, std('#ffffff', { map: corkT, roughness: 0.85 }), 0, 0, 0.017, CB)); }
  // ---- posters (no logos): a neon city poster on the left wall over the sofa, a retro-game poster, a Bosphorus ferry print
  poster(g, -2.49, 1.62, 0.35, Math.PI / 2, 0.9, 0.62, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0a5a'); gr.addColorStop(0.6, '#c83a9a'); gr.addColorStop(1, '#ff9a3a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffe14a'; x.beginPath(); x.arc(W / 2, H * 0.6, 90, Math.PI, 0); x.fill(); x.fillStyle = '#2a0a5a'; for (let i = 0; i < 6; i++) x.fillRect(W / 2 - 100, H * 0.6 - 14 - i * 16, 200, 5);
    x.strokeStyle = '#3af0ff'; x.lineWidth = 3; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(0, H * 0.62 + i * i * 2.4); x.lineTo(W, H * 0.62 + i * i * 2.4); x.stroke(); } for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(W / 2 + i * 12, H * 0.62); x.lineTo(W / 2 + i * 80, H); x.stroke(); }
    x.fillStyle = '#16083a'; for (const [cx, w, h] of [[40, 50, 120], [100, 40, 170], [150, 60, 100], [370, 60, 140], [430, 36, 190], [470, 50, 110]]) x.fillRect(cx, H * 0.62 - h, w, h);
    x.fillStyle = '#ffffff'; x.font = '800 56px Poppins'; x.textAlign = 'center'; x.fillText('NIGHT RUN', W / 2, 74); }, '#16161e');
  poster(g, -2.49, 1.55, -1.75, Math.PI / 2, 0.42, 0.58, (x, W, H) => { x.fillStyle = '#1a1a3a'; x.fillRect(0, 0, W, H); const P = ['#ff3a3a', '#ffd23a', '#3aff6a', '#3ab8ff', '#ff4ac8'];
    const inv = ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000']; inv.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '1') { x.fillStyle = P[j % 5]; x.fillRect(60 + i * 36, 160 + j * 36, 34, 34); } }));
    x.fillStyle = '#ffffff'; x.font = '800 64px Poppins'; x.textAlign = 'center'; x.fillText('LEVEL 99', W / 2, 90); x.fillStyle = '#3aff6a'; x.font = '700 40px "DejaVu Sans Mono", monospace'; x.fillText('INSERT COIN', W / 2, H - 70); });
  // ---- WINDOW on the right wall: white PVC frame, a mullion, sill, sheer + teal drapes, panel radiator below
  const WN = new THREE.Group(); WN.position.set(2.6, 0, -0.6); g.add(WN); const pvc = std('#f6f6f2', { roughness: 0.35 });
  box(0.2, 0.07, 1.72, pvc, 0, 0.8, 0, WN, 0.01); box(0.2, 0.07, 1.72, pvc, 0, 2.25, 0, WN, 0.01); for (const s of [-1, 1]) box(0.2, 1.5, 0.07, pvc, 0, 1.525, s * 0.85, WN, 0.01);
  box(0.08, 1.42, 0.05, pvc, 0, 1.525, 0, WN, 0.01); box(0.08, 0.05, 1.66, pvc, 0, 1.85, 0, WN, 0.01);
  box(0.26, 0.04, 1.86, std('#e8e0d0', { roughness: 0.35 }), -0.2, 0.79, 0, WN, 0.01);
  const wglass = new THREE.MeshStandardMaterial({ color: '#8aa8ff', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.08, depthWrite: false }); const gp = add(new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.42), wglass), 0.01, 1.525, 0, WN); gp.rotation.y = -Math.PI / 2; gp.castShadow = false; gp.userData.noCheck = true; gp.userData.noInk = true;
  { const rod = cyl(0.012, 0.012, 2.5, std('#e0a83a', { metalness: 0.8, roughness: 0.3 }), -0.16, 2.42, 0, WN, 8); rod.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const c = curtain(WN, -0.18, s * 1.02, -Math.PI / 2, 0.42, 2.3, '#1f9a8a', s > 0 ? 2 : 5); c.position.y = 1.25; } }
  teaGlass(WN, -0.18, 0.81, 0.55, 1.1); { const pt = snakePlant(WN, -0.2, -0.55, 0.42, '#e8643a', 8); pt.position.y = 0.81; }
  radiator(g, 2.43, -0.6, -Math.PI / 2, 1.2, 0.5);
  nazar(g, 2.49, 2.3, 1.2, -Math.PI / 2, 0.9);   // the evil eye above the door
  // the painted Istanbul night (backdrop outside the window): sky, crescent moon, the far Asian shore, the lit bridge, the
  // Bosphorus with light reflections, a floodlit mosque (domes + four minarets) on the near shore, foreground rooftops with lit windows
  const nightT = canvasTex(2400, 1543, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H, uz = (z) => (z + 4.1) / 7 * W; const r = rng(77);   // backdrop y 3.55..-0.95, z -4.1..2.9
    const sky = x.createLinearGradient(0, 0, 0, v(1.25)); sky.addColorStop(0, '#120f4a'); sky.addColorStop(0.45, '#2a2a9a'); sky.addColorStop(0.75, '#6a3aa8'); sky.addColorStop(0.92, '#d85a8a'); sky.addColorStop(1, '#ffa05a'); x.fillStyle = sky; x.fillRect(0, 0, W, v(1.2));
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`; x.beginPath(); x.arc(r() * W, r() * v(1.7), 1 + r() * 2.4, 0, 7); x.fill(); }
    { const mx = uz(-0.95), my = v(2.05); x.fillStyle = 'rgba(255,240,200,.18)'; x.beginPath(); x.arc(mx, my, 90, 0, 7); x.fill(); x.fillStyle = '#fff4d0'; x.beginPath(); x.arc(mx, my, 44, 0, 7); x.fill(); x.fillStyle = '#2a2a9a'; x.beginPath(); x.arc(mx + 18, my - 8, 38, 0, 7); x.fill(); }
    // far shore hills with dotted city lights
    x.fillStyle = '#3a2a6a'; x.beginPath(); x.moveTo(0, v(1.2)); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * W, v(1.3 + Math.sin(i * 0.7) * 0.05 + Math.sin(i * 0.23) * 0.06)); x.lineTo(W, v(1.15)); x.lineTo(0, v(1.15)); x.fill();
    for (let i = 0; i < 700; i++) { const px = r() * W, py = v(1.17 + r() * 0.17); x.fillStyle = ['#ffd27a', '#ffffff', '#ffb04a', '#ff8a6a'][i % 4]; x.fillRect(px, py, 3, 3); }
    // the water
    const wg = x.createLinearGradient(0, v(1.17), 0, v(0.75)); wg.addColorStop(0, '#2a2a7a'); wg.addColorStop(1, '#141850'); x.fillStyle = wg; x.fillRect(0, v(1.17), W, v(0.6) - v(1.17));
    // the suspension bridge: two towers, main cables, a deck with colour-changing lights, reflections
    const by = v(1.27), t1 = uz(-2.0), t2 = uz(0.4); x.strokeStyle = '#ffe6a0'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(-50, by - 10); x.quadraticCurveTo((-50 + t1) / 2, by - 20, t1, v(1.78)); x.quadraticCurveTo((t1 + t2) / 2, by + 80, t2, v(1.78)); x.quadraticCurveTo((t2 + W) / 2, by - 20, W + 50, by - 30); x.stroke();
    for (let i = 0; i < 46; i++) { const u = i / 45, px = t1 + (t2 - t1) * u, cy = v(1.78) + (by - v(1.78)) * (1 - Math.pow(2 * u - 1, 2)) * 0.95; x.strokeStyle = 'rgba(255,230,160,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, cy); x.lineTo(px, by); x.stroke(); }
    for (const tx of [t1, t2]) { x.fillStyle = '#e8d8ff'; x.fillRect(tx - 12, v(1.8), 8, by - v(1.8) + 8); x.fillRect(tx + 4, v(1.8), 8, by - v(1.8) + 8); x.fillRect(tx - 12, v(1.62), 24, 6); x.fillStyle = '#ff3a3a'; x.beginPath(); x.arc(tx, v(1.81), 6, 0, 7); x.fill(); }
    const BC = ['#ff3a6a', '#ffd23a', '#3ad8ff', '#8a5aff', '#3aff8a']; for (let i = 0; i < 120; i++) { const px = i / 119 * (W + 100) - 50; x.fillStyle = BC[Math.floor(i / 8) % 5]; x.fillRect(px, by - 4, W / 110, 8);
      x.fillStyle = BC[Math.floor(i / 8) % 5].replace('#', '') && `rgba(${parseInt(BC[Math.floor(i / 8) % 5].slice(1, 3), 16)},${parseInt(BC[Math.floor(i / 8) % 5].slice(3, 5), 16)},${parseInt(BC[Math.floor(i / 8) % 5].slice(5, 7), 16)},.35)`; x.fillRect(px, v(1.15) + (i % 3) * 6, W / 140, 30 + (i % 5) * 18); }
    // a ferry with lit windows on the water
    { const fx = uz(-0.2), fy = v(1.02); x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(fx - 120, fy); x.lineTo(fx + 130, fy); x.lineTo(fx + 100, fy + 30); x.lineTo(fx - 100, fy + 30); x.fill(); x.fillStyle = '#e8e4d8'; x.fillRect(fx - 80, fy - 34, 150, 34); x.fillStyle = '#ffc45a'; for (let i = 0; i < 7; i++) x.fillRect(fx - 72 + i * 21, fy - 26, 13, 16); x.fillStyle = '#1a1a2a'; x.fillRect(fx + 10, fy - 62, 16, 28); x.fillStyle = 'rgba(255,200,100,.35)'; for (let i = 0; i < 9; i++) x.fillRect(fx - 100 + i * 24, fy + 34, 8, 40 + (i % 3) * 20); }
    // reflections shimmer
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,${180 + Math.floor(r() * 60)},120,${0.15 + r() * 0.3})`; x.fillRect(r() * W, v(1.14) + r() * (v(0.75) - v(1.14)), 10 + r() * 30, 3); }
    // the floodlit mosque on the near shore (golden domes, four minarets), centred where the window looks
    const mosque = (cx, base, s) => { const gold = '#ffcc6a', goldD = '#e09a3a'; const glow = x.createRadialGradient(cx, base - 120 * s, 20, cx, base - 120 * s, 420 * s); glow.addColorStop(0, 'rgba(255,200,110,.45)'); glow.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = glow; x.fillRect(cx - 420 * s, base - 540 * s, 840 * s, 560 * s);
      x.fillStyle = goldD; x.fillRect(cx - 250 * s, base - 90 * s, 500 * s, 90 * s); x.fillStyle = gold; x.fillRect(cx - 150 * s, base - 150 * s, 300 * s, 70 * s);
      for (const [dx, rr0, y0] of [[0, 130, 150], [-170, 60, 90], [170, 60, 90], [-100, 50, 150], [100, 50, 150], [-260, 36, 90], [260, 36, 90]]) { x.fillStyle = dx === 0 ? '#ffd88a' : gold; x.beginPath(); x.ellipse(cx + dx * s, base - y0 * s, rr0 * s, rr0 * 0.85 * s, 0, Math.PI, 0); x.fill(); x.fillStyle = goldD; x.fillRect(cx + dx * s - rr0 * s, base - y0 * s, rr0 * 2 * s, 8 * s); x.fillStyle = '#fff0c0'; x.fillRect(cx + dx * s - 2 * s, base - (y0 + rr0 * 0.85 + 26) * s, 4 * s, 26 * s); }
      x.fillStyle = '#a8602a'; for (let i = -4; i <= 4; i++) { x.beginPath(); x.ellipse(cx + i * 50 * s, base - 30 * s, 12 * s, 22 * s, 0, Math.PI, 0); x.fill(); x.fillRect(cx + i * 50 * s - 12 * s, base - 30 * s, 24 * s, 24 * s); }
      for (const dx of [-330, -230, 230, 330]) { const h = (Math.abs(dx) > 300 ? 360 : 420) * s; x.fillStyle = '#ffe2a0'; x.fillRect(cx + dx * s - 9 * s, base - h, 18 * s, h); x.fillStyle = gold; x.fillRect(cx + dx * s - 14 * s, base - h * 0.62, 28 * s, 10 * s); x.fillRect(cx + dx * s - 14 * s, base - h * 0.85, 28 * s, 10 * s);
        x.fillStyle = '#ffd070'; x.beginPath(); x.moveTo(cx + dx * s - 10 * s, base - h); x.lineTo(cx + dx * s, base - h - 70 * s); x.lineTo(cx + dx * s + 10 * s, base - h); x.fill(); } };
    // near shore hill (dark) the mosque sits on
    x.fillStyle = '#20184a'; x.beginPath(); x.moveTo(0, v(0.95)); x.quadraticCurveTo(uz(-1.6), v(1.18), uz(-0.6), v(1.2)); x.quadraticCurveTo(uz(0.6), v(1.18), uz(1.6), v(1.0)); x.lineTo(W, v(0.95)); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    mosque(uz(-0.65), v(1.19), 0.62);
    // a round stone tower with a cone cap on the right (lit), and small domes/houses on the hill
    { const tx = uz(0.55), tb = v(1.05); x.fillStyle = '#e8c890'; x.fillRect(tx - 30, tb - 230, 60, 230); x.fillStyle = '#ffd88a'; x.fillRect(tx - 36, tb - 250, 72, 22); x.fillStyle = '#4a3a7a'; x.beginPath(); x.moveTo(tx - 38, tb - 250); x.lineTo(tx, tb - 330); x.lineTo(tx + 38, tb - 250); x.fill(); x.fillStyle = '#ffc45a'; for (let i = 0; i < 4; i++) x.fillRect(tx - 8, tb - 210 + i * 46, 16, 22); }
    for (let i = 0; i < 70; i++) { const px = r() * W, py = v(0.98 + r() * 0.15); x.fillStyle = r() < 0.5 ? '#ffc45a' : '#ff9a4a'; x.fillRect(px, py, 5, 5); }
    // foreground rooftops: terracotta roofs, pastel walls with lit windows, satellite dishes, chimneys, antennas
    const blocks = []; for (let X0 = -40; X0 < W; ) { const w = 160 + r() * 180; blocks.push([X0, w, 0.55 + r() * 0.35]); X0 += w + 6; }
    for (const [X0, w, top] of blocks) { const T0 = v(top), cols = ['#f2c890', '#e89a7a', '#f4e0b0', '#c8d8a8', '#e8b8c8', '#a8c8e8']; x.fillStyle = shade(cols[Math.floor(r() * cols.length)], 0.85); x.fillRect(X0, T0, w, H - T0);
      x.fillStyle = '#c8502a'; x.beginPath(); x.moveTo(X0 - 10, T0); x.lineTo(X0 + w * 0.5, T0 - 40 - r() * 30); x.lineTo(X0 + w + 10, T0); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 4; k++) x.fillRect(X0, T0 - 6 - k * 9, w, 2);
      const n = Math.max(2, Math.floor(w / 60)); for (let fl = 0; fl < 6; fl++) for (let i = 0; i < n; i++) { const X = X0 + 14 + i * (w - 20) / n, Y = T0 + 18 + fl * 62; if (Y > H) break; const lit = r() < 0.55; x.fillStyle = lit ? (r() < 0.7 ? '#ffc45a' : '#7ad8ff') : '#3a3a6a'; x.fillRect(X, Y, (w - 20) / n - 18, 38); if (lit) { x.fillStyle = 'rgba(255,245,200,.5)'; x.fillRect(X + 3, Y + 3, 8, 32); } }
      if (r() < 0.5) { x.fillStyle = '#d8dce4'; x.beginPath(); x.ellipse(X0 + w * 0.25, T0 - 30, 18, 22, -0.5, 0, 7); x.fill(); x.fillRect(X0 + w * 0.25 - 2, T0 - 20, 4, 20); }
      if (r() < 0.6) { x.fillStyle = '#6a3a2a'; x.fillRect(X0 + w * 0.7, T0 - 60, 18, 40); } if (r() < 0.5) { x.strokeStyle = '#2a2a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(X0 + w * 0.4, T0 - 30); x.lineTo(X0 + w * 0.4, T0 - 110); x.moveTo(X0 + w * 0.4 - 24, T0 - 90); x.lineTo(X0 + w * 0.4 + 24, T0 - 90); x.stroke(); } }
    // a few gulls
    x.strokeStyle = '#f4f2ee'; x.lineWidth = 4; for (const [gx, gy] of [[uz(-1.3), v(1.62)], [uz(-1.15), v(1.55)], [uz(0.0), v(1.7)]]) { x.beginPath(); x.moveTo(gx - 16, gy); x.quadraticCurveTo(gx - 8, gy - 10, gx, gy); x.quadraticCurveTo(gx + 8, gy - 10, gx + 16, gy); x.stroke(); } });
  const bd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: nightT }), 4.0, 1.3, -0.6, g, -Math.PI / 2); bd.userData.noInk = true; bd.userData.noCheck = true;
  pointLight(set, '#ffb070', 1.2, 4, 3.0, 1.9, -0.6, g, 'fixed');   // warm city glow through the window
  pointLight(set, '#8a9aff', 0.9, 3.5, 1.9, 1.7, -0.6, g, 'fixed');   // cool night light off the glass
  // ---- DOOR (right wall, opening z 0.77..1.63): hinge at z = 1.62, swings into the room with rotation.y > 0
  const DP = new THREE.Group(); DP.position.set(2.53, 0, 1.62); g.add(DP); U.door = DP;
  box(0.05, 2.02, 0.84, texM(doorTex('#b8784a'), { roughness: 0.45 }), 0, 1.01, -0.425, DP, 0.008);
  const brassM = std('#e0b04a', { metalness: 0.85, roughness: 0.25 }); for (const s of [-1, 1]) { cyl(0.028, 0.028, 0.012, brassM, s * 0.03, 1.0, -0.77, DP, 14).rotation.z = Math.PI / 2; box(0.03, 0.02, 0.12, brassM, s * 0.05, 1.0, -0.73, DP, 0.006); }
  cyl(0.022, 0.022, 0.012, brassM, -0.03, 1.2, -0.77, DP, 14).rotation.z = Math.PI / 2; cyl(0.008, 0.008, 0.06, brassM, 0, 1.55, -0.42, DP, 10).rotation.z = Math.PI / 2;
  box(0.03, 0.04, 0.05, brassM, -0.035, 1.84, -0.42, DP, 0.006); U.coat = jacket(DP, -0.08, 1.84, -0.42, -Math.PI / 2, '#c8402a');
  for (const [y, h, dz] of [[1.04, 2.08, -0.44], [1.04, 2.08, 0.44]]) box(0.03, h, 0.07, white, 2.49, y, 1.2 + dz, g, 0.008); box(0.03, 0.07, 0.95, white, 2.49, 2.08, 1.2, g, 0.008);
  { const LD = new THREE.Group(); g.add(LD); tbox(1.4, 0.2, 1.6, T.floor, 1.2, 3.4, -0.1, 1.2, LD); tbox(0.2, 2.8, 1.6, T.hall, 2, 4.0, 1.3, 1.2, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 0.4, LD); tbox(1.4, 2.8, 0.2, T.hall, 2, 3.4, 1.3, 2.0, LD); tbox(1.4, 0.2, 1.6, T.ceil, 2, 3.4, 2.7, 1.2, LD);
    box(0.04, 2.0, 0.84, std('#6a4a3a', { roughness: 0.5 }), 3.88, 1.0, 1.2, LD, 0.01); pointLight(set, '#ffd8a0', 1.8, 3, 3.4, 2.3, 1.2, LD, 'lamp'); }
  // shoe mat and shoes inside the door (a Turkish home: shoes off at the door)
  { const mat = box(0.5, 0.012, 0.8, std('#3a6a5a', { roughness: 0.95 }), 2.2, 0.006, 1.2, g, 0); mat.userData.noInk = true;
    for (const [z, c] of [[1.0, '#f4f2ee'], [1.15, '#f4f2ee'], [1.36, '#e8302a'], [1.5, '#e8302a']]) { const sh = box(0.26, 0.08, 0.1, std(c, { roughness: 0.5 }), 2.2, 0.05, z, g, 0.04); box(0.27, 0.025, 0.105, std('#2a2a30'), 2.2, 0.0125, z, g, 0.008); } }
  // ---- front wall (z 2.0, faces -z): dresser with a warm lamp, framed photos and a speaker; a wardrobe; a string of warm bulbs
  { const WD = new THREE.Group(); WD.position.set(-1.55, 0, 1.72); g.add(WD); const wdM = texM(T.oak, { roughness: 0.5 });
    box(1.0, 2.0, 0.56, wdM, 0, 1.0, 0, WD, 0.015); for (const s of [-1, 1]) { box(0.47, 1.8, 0.02, std('#d8a868', { roughness: 0.45 }), s * 0.245, 1.05, -0.285, WD, 0.006); box(0.02, 0.16, 0.03, std('#b8bec8', { metalness: 0.8, roughness: 0.3 }), s * 0.04, 1.1, -0.3, WD, 0.006); }
    for (let i = 0; i < 3; i++) box(0.36, 0.22, 0.32, std(['#e8302a', '#2a6ad8', '#ffd23a'][i], { roughness: 0.6 }), -0.25 + i * 0.27, 2.11, 0.0, WD, 0.02); }
  { const CD = new THREE.Group(); CD.position.set(0.35, 0, 1.78); g.add(CD); const dm2 = texM(T.walnut, { roughness: 0.45 }); box(1.1, 0.8, 0.44, dm2, 0, 0.4, 0, CD, 0.012);
    for (let k = 0; k < 3; k++) { box(1.04, 0.22, 0.012, std('#a06a3e', { roughness: 0.4 }), 0, 0.15 + k * 0.25, -0.222, CD, 0.006); box(0.16, 0.02, 0.02, std('#e0b04a', { metalness: 0.8 }), 0, 0.2 + k * 0.25, -0.235, CD, 0.006); }
    // table lamp with a teal shade
    cyl(0.07, 0.09, 0.22, std('#e8643a', { roughness: 0.3 }), -0.38, 0.91, 0, CD, 20); const ls = new THREE.MeshStandardMaterial({ color: '#2ad8c8', emissive: '#2ad8c8', emissiveIntensity: 0.8, roughness: 0.8, side: THREE.DoubleSide }); ls.userData.glowK = 0.8; GLOWS.push(ls);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.2, 24, 1, true), ls), -0.38, 1.13, 0, CD).castShadow = false; pointLight(set, '#ffd09a', 1.4, 3.2, -0.38, 1.1, -0.15, CD, 'lamp');
    // framed photos
    for (const [x0, w, h, c] of [[-0.08, 0.18, 0.24, '#e8a632'], [0.14, 0.22, 0.16, '#f4f2ee'], [0.36, 0.14, 0.18, '#1a1a22']]) { const PF = new THREE.Group(); PF.position.set(x0, 0.8 + h / 2, 0.05); PF.rotation.set(-0.12, Math.PI, 0); CD.add(PF); box(w, h, 0.02, std(c, { roughness: 0.4 }), 0, 0, 0, PF, 0.004);
      noInk(plane(w - 0.04, h - 0.04, std('#ffffff', { map: canvasTex(128, 128, (cc, W, H) => { const gr = cc.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(0.6, '#ffe0a0'); gr.addColorStop(0.61, '#3a8a4a'); gr.addColorStop(1, '#2a6a3a'); cc.fillStyle = gr; cc.fillRect(0, 0, W, H); cc.fillStyle = '#f6f2ec'; cc.beginPath(); cc.arc(W / 2, H * 0.5, 22, 0, 7); cc.fill(); }), roughness: 0.5 }), 0, 0, 0.011, PF)); }
    teaGlass(CD, 0.48, 0.8, 0.0, 1.0); }
  poster(g, 0.35, 1.68, 1.99, Math.PI, 0.86, 0.56, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(0.5, '#ffd88a'); gr.addColorStop(0.51, '#2a7ab8'); gr.addColorStop(1, '#1a4a8a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);   // a ferry print
    x.fillStyle = '#3a2a5a'; x.beginPath(); x.moveTo(0, H * 0.5); for (let i = 0; i <= 10; i++) x.lineTo(i / 10 * W, H * (0.42 + Math.sin(i) * 0.03)); x.lineTo(W, H * 0.5); x.fill(); x.fillStyle = '#3a2a5a'; x.beginPath(); x.ellipse(W * 0.3, H * 0.4, 30, 24, 0, Math.PI, 0); x.fill(); x.fillRect(W * 0.3 - 60, H * 0.27, 6, H * 0.15); x.fillRect(W * 0.3 + 54, H * 0.27, 6, H * 0.15);
    x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(W * 0.42, H * 0.66); x.lineTo(W * 0.82, H * 0.66); x.lineTo(W * 0.78, H * 0.74); x.lineTo(W * 0.45, H * 0.74); x.fill(); x.fillRect(W * 0.5, H * 0.58, W * 0.24, H * 0.08); x.fillStyle = '#c8243a'; x.fillRect(W * 0.6, H * 0.5, 18, H * 0.08);
    x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 6; i++) x.fillRect(W * 0.05 + i * 80, H * 0.82 + (i % 2) * 20, 50, 4); }, '#e0a83a');
  bulbString(g, [-2.45, 2.55, 1.95], [2.4, 2.55, 1.95], 22, 0.2, ['#ffd27a', '#ffb04a', '#ff7a5a', '#ffe8a0'], 2.0);
  bulbString(g, [-2.45, 2.58, -2.45], [-2.45, 2.58, 0.9], 14, 0.16, ['#ffd27a', '#ffb04a', '#ffe8a0'], 2.0);
  // ---- practical lights: bright warm room, the screen glow, fills
  pointLight(set, '#fff0d8', 2.8, 6.5, 0.15, 1.85, -0.45, g, 'fixed');      // mosaic pendant
  pointLight(set, '#ffe6c8', 2.0, 6.0, 0, 1.7, 1.4, g, 'fixed');            // soft room fill from the front
  pointLight(set, '#ffd8b0', 1.3, 4.0, -1.7, 1.8, 0.3, g, 'fixed');         // fill over the sofa
  ink(g, 0.009);
  U.anchors = { deskTop: [0, 0.76, -1.89], deskFront: -1.5, chair: [0, 0, -0.95], chairSeat: [0, 0.5, -0.95, Math.PI], screen: [0, 1.17, -2.006], monitor: [0, 1.17, -2.006], laptop: [-0.685, 0.9, -1.83], keyboard: [0, 0.76, -1.7], mouse: [0.38, 0.764, -1.7],
    tea: [0.26, 0.76, -1.58], window: [2.5, 1.5, -0.6], windowStand: [1.85, 0, -0.55, Math.PI / 2], door: [2.2, 0, 1.2, -Math.PI / 2], doorway: [2.2, 0, 1.2, -Math.PI / 2], doorHinge: [2.53, 0, 1.62], doorCentreClosed: [2.53, 1.01, 1.195],
    sofaSit: [-1.75, 0, 0.35, Math.PI / 2], fridge: [1.3, 0.86, -2.18], corkboard: [0, 1.86, -2.47], pendant: [0.15, 2.18, -0.45] };
  U.cams = {
    wide: { p: [1.6, 1.9, 1.6], l: [-0.2, 1.0, -1.75], fov: 60 },
    deskFace: { p: [0.62, 1.34, -1.9], l: [0.02, 1.36, -0.95], fov: 64 },
    overShoulder: { p: [0.58, 1.6, -0.42], l: [0.1, 1.12, -2.0], fov: 44 },
    screen: { p: [0, 1.17, -1.32], l: [0, 1.17, -2.006], fov: 52 },
    window: { p: [0.35, 1.5, -0.55], l: [2.6, 1.5, -0.6], fov: 58 },
    door: { p: [0.2, 1.45, 0.4], l: [2.5, 1.2, 1.2], fov: 54 },
    laptop: { p: [-0.3, 1.04, -1.2], l: [-0.685, 0.89, -1.83], fov: 50 },
  };
  return g; }

// ===================================================================================================================
// SET 2: AN AMERICAN FAMILY LIVING ROOM (Washington suburbs, evening, warm lamps). Room x -3..3, z -3..+2.5 (open towards
// +z), ceiling 2.6. Wall TV on the (navy) left wall, cognac sectional along the back wall with a return facing the TV, cable box
// and router in the media console, a window onto a dusk street of colonial houses.
// ===================================================================================================================
function kidsTablet(col = '#2a7ae8', bumper = '#ffd21a', screenBg = '#ffcf2a') {   // chunky learning tablet, upright, face +z, centred at origin (0.30 x 0.27 x 0.045)
  const g = new THREE.Group(); const w = 0.3, h = 0.27, rad = 0.05;
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 + rad, -h / 2); sh.lineTo(w / 2 - rad, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rad); sh.lineTo(w / 2, h / 2 - rad); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - rad, h / 2);
  sh.lineTo(-w / 2 + rad, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rad); sh.lineTo(-w / 2, -h / 2 + rad); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rad, -h / 2);
  const hole = new THREE.Path(); const hw = 0.06, hy = h / 2 - 0.035, hr = 0.013; hole.moveTo(-hw + hr, hy - hr); hole.lineTo(hw - hr, hy - hr); hole.absarc(hw - hr, hy, hr, -Math.PI / 2, Math.PI / 2, false); hole.lineTo(-hw + hr, hy + hr); hole.absarc(-hw + hr, hy, hr, Math.PI / 2, Math.PI * 1.5, false); sh.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 10 }); geo.translate(0, 0, -0.015);
  add(new THREE.Mesh(geo, std(bumper, { roughness: 0.35 })), 0, 0, 0, g);
  box(w - 0.04, h - 0.1, 0.012, std(col, { roughness: 0.3 }), 0, -0.02, 0.022, g, 0.01);
  const T = canvasTex(400, 260, (x, W, H) => drawTabletGame(x, W, H, screenBg)); const scr = add(new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.123), new THREE.MeshStandardMaterial({ map: T, emissive: '#ffffff', emissiveMap: T, emissiveIntensity: 0.55, roughness: 0.2 })), -0.02, -0.005, 0.0295, g); scr.castShadow = false; scr.userData.noInk = true;
  box(0.2, 0.133, 0.004, std('#1a1a22', { roughness: 0.2 }), -0.02, -0.005, 0.027, g, 0.004);
  ['#ff3a3a', '#3aff6a', '#ffd21a'].forEach((c, i) => { const b = cyl(0.012, 0.012, 0.008, std(c, { roughness: 0.3 }), 0.108, 0.04 - i * 0.033, 0.03, g, 14); b.rotation.x = Math.PI / 2; });
  for (let i = 0; i < 3; i++) box(0.025, 0.004, 0.004, std('#1a1a22'), -0.06 + i * 0.04, -0.115, 0.031, g, 0);   // speaker slots
  const star = cyl(0.009, 0.009, 0.006, std('#ff8a2a'), -0.115, 0.085, 0.03, g, 5); star.rotation.x = Math.PI / 2;
  return g; }
export function drawTVShow(x, W, H) {   // default TV frame: an evening nature documentary (sunset canyon), generic lower third
  const sky = x.createLinearGradient(0, 0, 0, H * 0.7); sky.addColorStop(0, '#3a4ab8'); sky.addColorStop(0.5, '#e86a7a'); sky.addColorStop(1, '#ffc46a'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff2c0'; x.beginPath(); x.arc(W * 0.62, H * 0.55, 70, 0, 7); x.fill();
  const mesa = (col, pts) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); pts.forEach(([a, b]) => x.lineTo(a * W, b * H)); x.lineTo(W, H); x.fill(); };
  mesa('#b8503a', [[0, 0.62], [0.12, 0.62], [0.16, 0.5], [0.3, 0.5], [0.33, 0.64], [0.55, 0.66], [0.6, 0.56], [0.74, 0.56], [0.78, 0.66], [1, 0.64]]);
  mesa('#8a3a2a', [[0, 0.78], [0.2, 0.74], [0.26, 0.66], [0.4, 0.66], [0.46, 0.76], [0.7, 0.78], [0.86, 0.7], [1, 0.72]]);
  mesa('#5a2a22', [[0, 0.9], [0.35, 0.86], [0.6, 0.9], [1, 0.84]]);
  x.strokeStyle = '#1a1010'; x.lineWidth = 5; x.beginPath(); x.moveTo(W * 0.3, H * 0.3); x.quadraticCurveTo(W * 0.33, H * 0.27, W * 0.36, H * 0.3); x.quadraticCurveTo(W * 0.39, H * 0.27, W * 0.42, H * 0.3); x.stroke();   // a bird
  x.fillStyle = 'rgba(10,20,50,.85)'; x.fillRect(60, H - 130, 620, 74); x.fillStyle = '#ffc21a'; x.fillRect(60, H - 130, 12, 74);
  x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.textBaseline = 'middle'; x.fillText('CANYON COUNTRY', 92, H - 106); x.font = '600 24px Poppins'; x.fillStyle = '#c8d4f0'; x.fillText('Tonight at 8', 92, H - 74);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '800 30px Poppins'; x.textAlign = 'right'; x.fillText('HD', W - 50, 52); x.textAlign = 'left';
}
export function buildHome(THREE_, set) { THREE = THREE_;
  const g = new THREE.Group(); set.add(g); const U = g.userData, Ht = 2.6;
  const T = { floor: K.planks(THREE, { base: '#b8784a', n: 8, seed: 51, nails: false }), wall: plasterTex({ base: '#efd6a8', seed: 52 }), feat: plasterTex({ base: '#2c4a78', seed: 53 }), ceil: plasterTex({ base: '#f4ead8', seed: 54 }),
    ktile: tileTex({ a: '#f8f8f4', n: 6, seed: 55, brick: true }), kfloor: tileTex({ a: '#e8dccb', grout: '#a89880', n: 4, seed: 56 }), kwall: plasterTex({ base: '#f6e8c8', seed: 57 }) };
  // shell (back wall has a window hole x 1.75..2.85, y 0.75..2.3; right wall a kitchen doorway z 0.2..1.2). TV wall (left) navy.
  tbox(6.4, 0.2, 7.8, T.floor, 1.6, 0, -0.1, 0.6, g, { roughness: 0.45 });
  for (const [x0, x1, y0, y1] of [[-3.2, 1.75, -0.1, 2.7], [1.75, 2.85, -0.1, 0.75], [1.75, 2.85, 2.3, 2.7], [2.85, 3.2, -0.1, 2.7]]) tbox(x1 - x0, y1 - y0, 0.2, T.wall, 2, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, g);
  tbox(0.2, 2.8, 5.7, T.feat, 2, -3.1, 1.3, -0.35, g);
  for (const [z0, z1, y0, y1] of [[-3.2, 0.2, -0.1, 2.7], [0.2, 1.2, 2.05, 2.7], [1.2, 2.5, -0.1, 2.7]]) tbox(0.2, y1 - y0, z1 - z0, T.wall, 2, 3.1, (y0 + y1) / 2, (z0 + z1) / 2, g);
  tbox(6.4, 0.2, 5.7, T.ceil, 2, 0, Ht + 0.1, -0.35, g, { roughness: 1 });
  g.children.forEach(m => (m.userData.noInk = true));
  const white = std('#fbfaf6', { roughness: 0.4 }); box(5.95, 0.14, 0.025, white, 0, 0.07, -2.99, g, 0.005); box(0.025, 0.14, 5.45, white, -2.99, 0.07, -0.25, g, 0.005); box(0.025, 0.14, 3.15, white, 2.99, 0.07, -1.4, g, 0.005); box(0.025, 0.14, 1.3, white, 2.99, 0.07, 1.85, g, 0.005);
  // crown moulding (stepped) all round
  for (const [dy, d] of [[0.04, 0.06], [0.11, 0.035]]) { box(5.95, 0.07, d, white, 0, Ht - dy, -3.0 + d / 2, g, 0.01); box(d, 0.07, 5.45, white, -3.0 + d / 2, Ht - dy, -0.25, g, 0.01); box(d, 0.07, 5.45, white, 3.0 - d / 2, Ht - dy, -0.25, g, 0.01); }
  // wainscoting on the back wall (white panels to a chair rail at 0.92)
  box(4.7, 0.05, 0.04, white, -0.6, 0.92, -2.98, g, 0.01); for (let i = 0; i < 9; i++) { const px = -2.75 + 0.07 + i * 0.5; if (px > 1.6) break; box(0.4, 0.62, 0.012, std('#f4f2ec', { roughness: 0.45 }), px + 0.2, 0.52, -2.993, g, 0.004); }
  // big traditional rug (medallion, red / navy / cream)
  const rugT = rugTex((x, W, H) => { x.fillStyle = '#9a1e2a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e2a5a'; x.fillRect(50, 50, W - 100, H - 100); x.fillStyle = '#e8d6b0'; x.fillRect(80, 80, W - 160, H - 160); x.fillStyle = '#b8283a'; x.fillRect(120, 120, W - 240, H - 240);
    const r = rng(3); x.fillStyle = '#e8c070'; for (let i = 0; i < 60; i++) { const a = r() * 7, d = 180 + r() * 200; x.beginPath(); x.arc(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * 0.8, 10 + r() * 8, 0, 7); x.fill(); }
    x.fillStyle = '#1e2a5a'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 7, d = i % 2 ? 150 : 230; x.lineTo(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d * 0.8); } x.fill();
    x.fillStyle = '#e8d6b0'; x.beginPath(); x.ellipse(W / 2, H / 2, 90, 72, 0, 0, 7); x.fill(); x.fillStyle = '#9a1e2a'; x.beginPath(); x.ellipse(W / 2, H / 2, 46, 36, 0, 0, 7); x.fill();
    x.fillStyle = '#e8d6b0'; for (let i = 0; i < 40; i++) { x.fillRect(64, 70 + i * 22, 8, 8); x.fillRect(W - 72, 70 + i * 22, 8, 8); } }, 61);
  box(2.7, 0.014, 1.9, texM(rugT, { roughness: 0.95 }), -0.2, 0.007, -0.95, g, 0.006);
  // ---- SECTIONAL SOFA (cognac): back run along the back wall facing +z (seats at x -0.9, 0, 0.9; seat top 0.45; sitter z -1.85)
  // and a return along the right side facing -x towards the TV (U.anchors.sofaSeats). Corner seat at (1.92, -2.15).
  const SF = new THREE.Group(); g.add(SF); const sofaM = std('#c8743a', { roughness: 0.8 }), sofaD = std('#a85a28', { roughness: 0.8 }), legM = std('#3a2414', { roughness: 0.4 });
  box(4.3, 0.24, 1.06, sofaD, 0.57, 0.2, -2.22, SF, 0.04); box(4.18, 0.6, 0.26, sofaM, 0.63, 0.6, -2.8, SF, 0.06);   // back run base + back
  box(1.06, 0.24, 2.6, sofaD, 2.06, 0.2, -1.17, SF, 0.04); box(0.26, 0.6, 3.1, sofaM, 2.59, 0.6, -1.25, SF, 0.06);   // return base + back
  box(0.24, 0.62, 1.04, sofaM, -1.46, 0.35, -2.27, SF, 0.08); box(0.26, 0.1, 1.06, sofaM, -1.46, 0.66, -2.27, SF, 0.05);   // left arm
  box(1.3, 0.62, 0.24, sofaM, 2.07, 0.35, 0.42, SF, 0.08); box(1.32, 0.1, 0.26, sofaM, 2.07, 0.66, 0.42, SF, 0.05);   // return end arm
  for (const [lx, lz] of [[-1.46, -2.7], [-1.46, -1.82], [2.6, -2.7], [2.6, 0.45], [1.6, 0.45], [1.6, -1.7]]) cyl(0.03, 0.02, 0.08, legM, lx, 0.04, lz, SF, 10);
  for (const x of [-0.9, 0, 0.9]) { box(0.88, 0.15, 0.92, sofaM, x, 0.375, -2.15, SF, 0.06); const bc = box(0.86, 0.48, 0.2, sofaM, x, 0.72, -2.58, SF, 0.08); bc.rotation.x = -0.14; }
  box(0.92, 0.15, 0.92, sofaM, 1.92, 0.375, -2.15, SF, 0.06); const cb = box(0.86, 0.48, 0.2, sofaM, 1.92, 0.72, -2.58, SF, 0.08); cb.rotation.x = -0.14;
  for (const z of [-1.2, -0.3]) { box(0.92, 0.15, 0.88, sofaM, 2.0, 0.375, z, SF, 0.06); const bc = box(0.2, 0.48, 0.86, sofaM, 2.38, 0.72, z, SF, 0.08); bc.rotation.z = -0.14; }
  for (const x of [-0.45, 0.45, 1.45]) box(0.012, 0.13, 0.9, sofaD, x, 0.38, -2.15, SF, 0.004);   // cushion seams
  const pil = (col, pat, x, z, ry, rx = -0.25) => { const T2 = canvasTex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = pat; c.lineWidth = 10; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 16 + i * 32); c.lineTo(W, 16 + i * 32); c.moveTo(16 + i * 32, 0); c.lineTo(16 + i * 32, H); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 26 + i * 32); c.lineTo(W, 26 + i * 32); c.stroke(); } });
    const p = box(0.4, 0.38, 0.13, std('#ffffff', { map: T2, roughness: 0.85 }), x, 0.68, z, SF, 0.06); p.rotation.set(rx, ry, 0); return p; };
  pil('#9a1e2a', '#1e2a5a', -1.15, -2.38, 0.25); pil('#f2e6cc', '#9a1e2a', 0.62, -2.4, -0.1); pil('#1e2a5a', '#e8c070', 1.75, -2.38, -0.5);
  { const p = pil('#9a1e2a', '#1e2a5a', 2.26, 0.12, Math.PI / 2 + 0.3, 0); p.rotation.z = 0.25; }
  const thr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9a1e2a'; c.lineWidth = 12; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(0, i * 28); c.lineTo(W, i * 28); c.stroke(); } c.strokeStyle = '#1e2a5a'; c.lineWidth = 5; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 28, 0); c.lineTo(i * 28, H); c.stroke(); } });
  box(0.3, 0.04, 0.7, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.72, -2.2, SF, 0.015); box(0.3, 0.45, 0.04, std('#ffffff', { map: thr, roughness: 0.9 }), -1.46, 0.5, -1.72, SF, 0.015);
  U.seats = [[-0.9, 0.45, -1.85], [0, 0.45, -1.85], [0.9, 0.45, -1.85]];
  const SOFA_SEATS = [[1.72, 0.45, -1.2, -Math.PI / 2], [1.72, 0.45, -0.3, -Math.PI / 2]];
  // ---- ARMCHAIR (front left) angled at the TV, a floor lamp beside it
  const AC = new THREE.Group(); AC.position.set(-1.55, 0, 1.25); AC.rotation.y = -2.42; g.add(AC); const acM = std('#2f5a8a', { roughness: 0.8 }), acD = std('#244870', { roughness: 0.8 });
  box(0.86, 0.26, 0.86, acD, 0, 0.21, 0, AC, 0.05); box(0.62, 0.14, 0.7, acM, 0, 0.4, 0.06, AC, 0.06); box(0.86, 0.66, 0.2, acM, 0, 0.62, -0.34, AC, 0.07);
  for (const s of [-1, 1]) { box(0.14, 0.42, 0.82, acM, s * 0.37, 0.45, 0.0, AC, 0.06); for (const z of [-0.36, 0.36]) cyl(0.025, 0.018, 0.08, legM, s * 0.36, 0.04, z, AC, 8); }
  { const T2 = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#e8c070'; c.fillRect(0, 0, W, H); c.fillStyle = '#9a1e2a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) c.fillRect(i * 32, j * 32, 32, 32); });
    const p = box(0.4, 0.36, 0.12, std('#ffffff', { map: T2, roughness: 0.85 }), 0, 0.66, -0.2, AC, 0.06); p.rotation.x = -0.2; }
  const FL = new THREE.Group(); FL.position.set(-2.55, 0, 1.75); g.add(FL); cyl(0.15, 0.17, 0.03, std('#2a2a30', { metalness: 0.5, roughness: 0.3 }), 0, 0.015, 0, FL, 22); cyl(0.012, 0.012, 1.5, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0, 0.75, 0, FL, 8);
  const lsT = canvasTex(256, 64, (x, W, H) => { x.fillStyle = '#fff4dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8c070'; x.fillRect(0, H - 8, W, 8); x.fillRect(0, 0, W, 6); });
  const lsh = new THREE.MeshStandardMaterial({ color: '#fff4dc', map: lsT, emissive: '#ffd890', emissiveIntensity: 1.0, roughness: 0.8, side: THREE.DoubleSide }); lsh.userData.glowK = 1.0; GLOWS.push(lsh);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.28, 28, 1, true), lsh), 0, 1.55, 0, FL).castShadow = false; noInk(sph(0.05, glowMat('#fff2d0', 2.2), 0, 1.5, 0, FL, 10, 8)); pointLight(set, '#ffc880', 2.2, 4.0, 0.2, 1.4, -0.2, FL, 'lamp');
  // ---- COFFEE TABLE at (0, -0.9), top 0.42 (walnut), magazines, mugs, fruit, remote, a candle
  const CT = new THREE.Group(); CT.position.set(0, 0, -0.9); g.add(CT); const oak = texM(K.planks(THREE, { base: '#7a4a2a', n: 4, seed: 58, nails: false, butt: false }), { roughness: 0.35 });
  box(1.1, 0.05, 0.6, oak, 0, 0.395, 0, CT, 0.02); box(0.98, 0.025, 0.48, oak, 0, 0.12, 0, CT, 0.01);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 0.4, 0.05, legM, sx * 0.5, 0.2, sz * 0.25, CT, 0.01);
  for (let i = 0; i < 3; i++) { const mg = box(0.22, 0.008, 0.29, std(['#9a1e2a', '#2f5a8a', '#e8c070'][i], { roughness: 0.6 }), -0.2 + i * 0.04, 0.137 + i * 0.008, 0, CT, 0.002); mg.rotation.y = (i - 1) * 0.2; }
  mug(CT, 0.38, 0.42, -0.12, '#f4f2ee', 0.6); mug(CT, 0.44, 0.42, 0.06, '#2f5a8a', 2.4);
  const bowl = new THREE.Group(); bowl.position.set(-0.36, 0.42, -0.08); CT.add(bowl); cyl(0.13, 0.08, 0.07, std('#f4f2ee', { roughness: 0.3 }), 0, 0.035, 0, bowl, 24);
  for (const [c, x, z, s] of [['#d82a2a', -0.04, 0.02, 0.045], ['#7ad83a', 0.05, -0.02, 0.043], ['#ff9a1a', 0.0, -0.06, 0.045], ['#d82a2a', 0.05, 0.06, 0.04]]) sph(s, std(c, { roughness: 0.35 }), x, 0.085, z, bowl, 14, 10);
  box(0.05, 0.02, 0.17, std('#26262e', { roughness: 0.4 }), 0.16, 0.43, 0.16, CT, 0.008).rotation.y = 0.4;   // TV remote
  const mag = plane(0.21, 0.28, std('#ffffff', { map: canvasTex(210, 280, (x, W, H) => { x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, W, H); x.fillStyle = '#9a1e2a'; x.fillRect(0, 0, W, 56); x.fillStyle = '#ffffff'; x.font = '800 36px Poppins'; x.fillText('HOME', 18, 42);
    x.fillStyle = '#5ab84a'; x.fillRect(18, 80, W - 36, 120); x.fillStyle = '#f4e8c8'; x.fillRect(50, 130, 110, 70); x.fillStyle = '#1e2a5a'; x.beginPath(); x.moveTo(40, 132); x.lineTo(105, 92); x.lineTo(170, 132); x.fill(); x.fillStyle = '#1a1a22'; x.fillRect(18, 220, 150, 10); x.fillRect(18, 240, 110, 10); }), roughness: 0.6 }), -0.02, 0.422, 0.1, CT);
  mag.rotation.set(-Math.PI / 2, 0, 0.3);
  const CD = new THREE.Group(); CD.position.set(0.1, 0.42, -0.14); CT.add(CD); cyl(0.04, 0.04, 0.08, std('#f4ead8', { roughness: 0.6 }), 0, 0.04, 0, CD, 16); noInk(sph(0.012, glowMat('#ffb84a', 3), 0, 0.095, 0, CD, 8, 6)); pointLight(set, '#ffb060', 0.5, 1.2, 0, 0.15, 0, CD, 'lamp');
  // the kids' tablet stays defined (old API) but is hidden: this is an American family's room
  const TB = kidsTablet('#2a7ae8', '#ffd21a', '#ffcf2a'); TB.position.set(-0.08, 0.448, 0.16); TB.rotation.set(-Math.PI / 2 + 0.06, 0, 0.12); CT.add(TB); TB.visible = false; U.tablet = TB;
  // ---- TV on the left wall (facing +x), screen centre (-2.92, 1.35, -0.3), 1.25 x 0.7, over a walnut media console
  const TVG = new THREE.Group(); g.add(TVG);
  box(0.05, 0.76, 1.31, std('#16161c', { roughness: 0.35 }), -2.95, 1.35, -0.3, TVG, 0.012); box(0.04, 0.3, 0.4, std('#2a2a30'), -2.98, 1.35, -0.3, TVG, 0.01);
  noInk(box(0.006, 0.012, 0.03, glowMat('#ff3a2a', 1.4), -2.922, 0.985, 0.25, TVG, 0)).castShadow = false;   // standby LED
  const tv = liveScreen(1.25, 0.7, 1280, 720, drawTVShow); tv.mesh.position.set(-2.92, 1.35, -0.3); tv.mesh.rotation.y = Math.PI / 2; TVG.add(tv.mesh); U.tv = tv;
  pointLight(set, '#a8c0ff', 1.2, 3.2, -2.4, 1.35, -0.3, g, 'fixed');   // TV glow into the room
  const TU = new THREE.Group(); TU.position.set(-2.77, 0, -0.3); g.add(TU); const walnut = texM(K.planks(THREE, { base: '#6a3e22', n: 3, seed: 59, nails: false, butt: false }), { roughness: 0.4 }), unitM = std('#5a3420', { roughness: 0.45 });
  box(0.45, 0.05, 2.0, walnut, 0, 0.505, 0, TU, 0.015); box(0.43, 0.42, 1.96, unitM, 0, 0.27, 0, TU, 0.015); for (const s of [-1, 1]) for (const z of [-0.9, 0.9]) box(0.04, 0.06, 0.04, legM, s * 0.17, 0.03, z, TU, 0.006);
  for (const z of [-0.65, 0.65]) { box(0.012, 0.36, 0.6, std('#6a3e22', { roughness: 0.4 }), 0.22, 0.27, z, TU, 0.008); box(0.012, 0.3, 0.54, std('#7a4a2a', { roughness: 0.4 }), 0.228, 0.27, z, TU, 0.008); box(0.02, 0.1, 0.02, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 0.24, 0.33, z + (z < 0 ? 0.24 : -0.24), TU, 0.006); }
  box(0.38, 0.36, 0.012, std('#2a1a10', { roughness: 0.8 }), 0.0, 0.27, -0.35, TU, 0); box(0.38, 0.36, 0.012, std('#2a1a10', { roughness: 0.8 }), 0.0, 0.27, 0.35, TU, 0); box(0.01, 0.36, 0.7, std('#2a1a10', { roughness: 0.8 }), -0.17, 0.27, 0, TU, 0);
  box(0.36, 0.02, 0.68, unitM, 0.02, 0.27, 0, TU, 0.004);   // inner shelf
  // CABLE BOX + WI-FI ROUTER in the open middle of the console (U.router), blinking LEDs
  const RTG = new THREE.Group(); RTG.position.set(0.0, 0, 0); TU.add(RTG); U.router = RTG; const leds = [];
  const led = (col, x, y, z) => { const m = glowMat(col, 2.2); m.userData.base = 2.2; leds.push(m); noInk(box(0.004, 0.008, 0.014, m, x, y, z, RTG, 0)).castShadow = false; return m; };
  box(0.26, 0.065, 0.42, std('#18181e', { roughness: 0.3 }), 0.04, 0.315, 0, RTG, 0.01); box(0.004, 0.03, 0.16, std('#0a0a0e', { roughness: 0.15 }), 0.172, 0.318, 0.06, RTG, 0);
  noInk(plane(0.15, 0.026, std('#ffffff', { map: canvasTex(192, 36, (x, W, H) => { x.fillStyle = '#060806'; x.fillRect(0, 0, W, H); x.fillStyle = '#4aff6a'; x.font = '800 28px "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8:47', W / 2, H / 2 + 1); }), emissive: '#ffffff', emissiveIntensity: 0.0, roughness: 0.3 }), 0.175, 0.318, 0.06, RTG, Math.PI / 2));
  led('#4aff6a', 0.175, 0.318, -0.09); led('#3a9aff', 0.175, 0.318, -0.12);
  box(0.2, 0.045, 0.3, std('#f4f4f6', { roughness: 0.35 }), 0.04, 0.083, 0.0, RTG, 0.014);   // router (white) on the lower shelf
  for (let i = 0; i < 3; i++) { const ant = cyl(0.007, 0.007, 0.12, std('#f4f4f6', { roughness: 0.35 }), -0.05, 0.16, -0.1 + i * 0.1, RTG, 8); ant.rotation.x = (i - 1) * 0.25; }
  for (let i = 0; i < 6; i++) led(i < 4 ? '#4aff6a' : '#ffb21a', 0.142, 0.085, -0.1 + i * 0.04);
  RTG.userData.leds = leds; RTG.userData.blink = (t) => leds.forEach((m, i) => { const on = i < 2 ? 1 : (Math.sin(t * (9 + i * 3.7) + i * 2.1) > -0.2 ? 1 : 0.08); m.emissiveIntensity = m.userData.glowK * on; });
  pointLight(set, '#6aff9a', 0.25, 0.8, 0.3, 0.2, 0, TU, 'lamp');
  box(0.1, 0.07, 0.9, std('#22222a', { roughness: 0.5 }), 0.05, 0.565, 0, TU, 0.03); noInk(box(0.004, 0.04, 0.8, std('#3a3a44', { roughness: 0.9 }), 0.101, 0.565, 0, TU, 0));   // soundbar
  const ph = new THREE.Group(); ph.position.set(0.0, 0.53, -0.8); TU.add(ph); box(0.02, 0.22, 0.17, std('#c8a050', { metalness: 0.5, roughness: 0.3 }), 0, 0.11, 0, ph, 0.006);
  plane(0.13, 0.18, std('#ffffff', { map: canvasTex(130, 180, (x, W, H) => { x.fillStyle = '#8ad0ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8d6a0'; x.fillRect(0, H * 0.7, W, H); x.fillStyle = '#2f5a8a'; x.fillRect(20, 96, 40, 60); x.fillStyle = '#9a1e2a'; x.fillRect(70, 100, 40, 56); x.fillStyle = '#ffffff'; for (const cx of [40, 90]) { x.beginPath(); x.arc(cx, 80, 18, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke(); } }), roughness: 0.5 }), 0.012, 0.11, 0, ph, Math.PI / 2);
  snakePlant(TU, 0.0, 0.82, 0.5, '#f4f2ee', 12).position.y = 0.53;
  // ---- BIG WINDOW (back wall, x 1.75..2.85, y 0.75..2.3): a dusk street of colonial houses
  const WN = new THREE.Group(); WN.position.set(2.3, 0, -3.1); g.add(WN); const upvc = std('#fbfbf8', { roughness: 0.35 });
  box(1.14, 0.06, 0.2, upvc, 0, 0.75, 0, WN, 0.01); box(1.14, 0.06, 0.2, upvc, 0, 2.3, 0, WN, 0.01); for (const s of [-1, 1]) box(0.06, 1.6, 0.2, upvc, s * 0.55, 1.525, 0, WN, 0.01);
  for (const u of [-0.18, 0.18]) box(0.025, 1.55, 0.05, upvc, u, 1.525, 0, WN, 0.004); for (const v of [1.13, 1.525, 1.92]) box(1.1, 0.025, 0.05, upvc, 0, v, 0, WN, 0.004);   // colonial grilles
  box(1.3, 0.04, 0.26, upvc, 0, 0.74, 0.2, WN, 0.01);
  const duskT = canvasTex(2048, 1316, (x, W, H) => { const v = (y) => (3.55 - y) / 4.5 * H;
    const sky = x.createLinearGradient(0, 0, 0, v(1.2)); sky.addColorStop(0, '#2a2a7a'); sky.addColorStop(0.45, '#8a4aa0'); sky.addColorStop(0.78, '#ff7a6a'); sky.addColorStop(1, '#ffc46a'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const r = rng(8); x.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) x.fillRect(r() * W, r() * v(2.9), 2, 2);
    x.fillStyle = 'rgba(255,170,150,.35)'; for (const [cx, cy, s] of [[420, v(2.9), 160], [1300, v(3.1), 220], [1800, v(2.7), 140]]) { x.beginPath(); x.ellipse(cx, cy, s * 1.6, s * 0.22, 0, 0, 7); x.fill(); }
    // far tree line
    x.fillStyle = '#3a2a4a'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(i * 56, v(1.75) + Math.sin(i * 1.7) * 14, 60, 0, 7); x.fill(); }
    // colonial houses across the street: clapboard siding, black shutters, porch lights, gable roofs
    const house = (cx, w, h, wall, roof, seed) => { const top = v(0.95 + h), base = v(0.95), x0 = cx - w / 2;
      x.fillStyle = roof; x.beginPath(); x.moveTo(x0 - 30, top); x.lineTo(cx, top - w * 0.28); x.lineTo(x0 + w + 30, top); x.fill(); x.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 6; k++) x.fillRect(x0, top - k * 22, w, 3);
      x.fillStyle = '#7a3a2a'; x.fillRect(x0 + w * 0.78, top - w * 0.3, 42, w * 0.2); x.fillStyle = wall; x.fillRect(x0, top, w, base - top); x.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < (base - top) / 16; k++) x.fillRect(x0, top + k * 16, w, 3);
      const rw = rng(seed); for (const [wx, wy] of [[0.15, 0.14], [0.42, 0.14], [0.7, 0.14], [0.15, 0.56], [0.7, 0.56]]) { const X = x0 + w * wx, Y = top + (base - top) * wy, ww = w * 0.15, wh = (base - top) * 0.26, lit = rw() < 0.6;
        x.fillStyle = '#1a1a22'; x.fillRect(X - 26, Y, 20, wh); x.fillRect(X + ww + 6, Y, 20, wh); x.fillStyle = '#f8f6f0'; x.fillRect(X - 5, Y - 5, ww + 10, wh + 10); x.fillStyle = lit ? '#ffc45a' : '#3a4a7a'; x.fillRect(X, Y, ww, wh);
        x.fillStyle = '#f8f6f0'; x.fillRect(X + ww / 2 - 2, Y, 4, wh); x.fillRect(X, Y + wh / 2 - 2, ww, 4); }
      const dx = x0 + w * 0.42, dy = top + (base - top) * 0.5; x.fillStyle = '#f8f6f0'; x.fillRect(dx - 40, dy - 30, w * 0.15 + 80, 22); for (const px of [dx - 34, dx + w * 0.15 + 26]) x.fillRect(px, dy - 10, 12, base - dy + 10);   // porch
      x.fillStyle = '#8a1e2a'; x.fillRect(dx + 10, dy + 4, w * 0.15 - 20, base - dy - 4); const pl = x.createRadialGradient(dx - 10, dy + 20, 2, dx - 10, dy + 20, 70); pl.addColorStop(0, 'rgba(255,220,140,.9)'); pl.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = pl; x.fillRect(dx - 90, dy - 50, 160, 150); };
    house(300, 560, 0.85, '#f4f0e6', '#3a3448', 1); house(1050, 640, 0.95, '#c8d8e8', '#2e2c40', 2); house(1780, 560, 0.8, '#b0503a', '#3a3448', 3);
    // autumn maples, lawns, a driveway with an SUV, a mailbox, sidewalk, street and a streetlight
    for (const [tx, s, c] of [[700, 190, '#e8642a'], [1450, 170, '#d83a2a'], [80, 150, '#ffb02a'], [2000, 160, '#e8642a']]) { x.fillStyle = '#4a3020'; x.fillRect(tx - 14, v(1.6), 28, v(0.55) - v(1.6)); x.fillStyle = c; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(tx + Math.cos(k * 0.9) * s * 0.55, v(1.85) + Math.sin(k * 1.7) * s * 0.35, s * 0.5, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,230,140,.25)'; x.beginPath(); x.arc(tx - s * 0.2, v(1.95), s * 0.35, 0, 7); x.fill(); }
    const lawn = x.createLinearGradient(0, v(0.95), 0, v(0.55)); lawn.addColorStop(0, '#3a8a3a'); lawn.addColorStop(1, '#2a6a32'); x.fillStyle = lawn; x.fillRect(0, v(0.95), W, v(0.55) - v(0.95));
    x.fillStyle = '#8a8a98'; x.beginPath(); x.moveTo(1180, v(0.95)); x.lineTo(1320, v(0.95)); x.lineTo(1400, v(0.55)); x.lineTo(1120, v(0.55)); x.fill();   // driveway
    x.fillStyle = '#1a1a2a'; rr(x, 1140, v(0.8), 260, 120, 24); x.fill(); x.fillStyle = '#2a3a5a'; rr(x, 1160, v(0.9), 220, 60, 16); x.fill(); x.fillStyle = '#ffe8a0'; x.fillRect(1150, v(0.72), 30, 16); x.fillRect(1360, v(0.72), 30, 16);
    x.fillStyle = '#c8c4bc'; x.fillRect(0, v(0.55), W, v(0.45) - v(0.55)); x.fillStyle = '#3a3a4a'; x.fillRect(0, v(0.45), W, H - v(0.45)); x.fillStyle = '#ffd21a'; for (let i = 0; i < 12; i++) x.fillRect(i * 200, v(0.2), 110, 8);
    x.fillStyle = '#2a2a34'; x.fillRect(860, v(0.75), 10, v(0.5) - v(0.75)); x.fillStyle = '#1e2a5a'; rr(x, 838, v(0.85), 56, 34, [16, 16, 2, 2]); x.fill(); x.fillStyle = '#d82a2a'; x.fillRect(888, v(0.92), 6, 24);   // mailbox
    const lx = 560; x.fillStyle = '#20202e'; x.fillRect(lx - 7, v(2.3), 14, v(0.5) - v(2.3)); x.fillRect(lx - 7, v(2.3), 70, 10); const halo = x.createRadialGradient(lx + 60, v(2.26), 4, lx + 60, v(2.26), 240); halo.addColorStop(0, 'rgba(255,230,170,.95)'); halo.addColorStop(1, 'rgba(255,210,150,0)'); x.fillStyle = halo; x.fillRect(lx - 200, v(2.26) - 240, 520, 600); });
  const gd = plane(7, 4.5, new THREE.MeshBasicMaterial({ map: duskT }), 2.3, 1.3, -4.6, g); gd.userData.noInk = true;
  pointLight(set, '#b090ff', 1.6, 5.0, 2.3, 1.4, -2.4, g, 'fixed');   // dusk light through the window
  cyl(0.014, 0.014, 1.9, std('#c8a050', { metalness: 0.7, roughness: 0.3 }), 2.3, 2.42, -2.92, g, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const c = curtain(g, 2.3 + s * 0.82, -2.9, 0, 0.42, 2.3, '#9a2a3a', s + 4); c.geometry.translate(0, -1.15, 0); c.position.y = 2.42; }
  box(0.4, 0.012, 0.12, std('#d8d4cc', { metalness: 0.6, roughness: 0.4 }), 0.6, 0.006, 0.9, g, 0.003);   // floor vent
  // ---- family photos above the sofa (cartoon portraits with pearly faces): beach, graduation, a dog
  const fam = (bg, people, ground = null) => (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (ground) { x.fillStyle = ground; x.fillRect(0, H * 0.7, W, H); } x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(W * 0.8, H * 0.2, W * 0.15, 0, 7); x.fill();
    people.forEach(([px, s, coat, hair, cap]) => { const cx = W * px, cy = H * (0.95 - s * 0.35); x.fillStyle = coat; x.beginPath(); x.ellipse(cx, H * 1.02, W * 0.13 * s, H * 0.32 * s, 0, 0, 7); x.fill();
      x.fillStyle = hair; x.beginPath(); x.ellipse(cx, cy - H * 0.04 * s, W * 0.1 * s, H * 0.09 * s, 0, 0, 7); x.fill(); x.fillStyle = '#fbf8f2'; x.beginPath(); x.ellipse(cx, cy, W * 0.095 * s, H * 0.085 * s, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke();
      if (cap) { x.fillStyle = '#1a1a22'; x.fillRect(cx - W * 0.12 * s, cy - H * 0.13 * s, W * 0.24 * s, H * 0.03 * s); x.fillRect(cx - W * 0.06 * s, cy - H * 0.12 * s, W * 0.12 * s, H * 0.05 * s); x.fillStyle = '#ffc21a'; x.fillRect(cx + W * 0.1 * s, cy - H * 0.11 * s, 3, H * 0.1 * s); }
      x.fillStyle = '#1a1316'; for (const sx of [-1, 1]) { x.beginPath(); x.arc(cx + sx * W * 0.03 * s, cy, 3, 0, 7); x.fill(); } x.beginPath(); x.arc(cx, cy + H * 0.02 * s, W * 0.03 * s, 0.2, Math.PI - 0.2); x.stroke(); }); };
  const frames = [[-0.85, 1.55, 0.5, 0.38, '#c8a050', fam('#5ab8ff', [[0.3, 1, '#9a1e2a', '#6a4426'], [0.55, 1.05, '#2f5a8a', '#2a1a14'], [0.78, 0.7, '#ffd21a', '#c89a5a']], '#f0d8a0')],
    [-0.25, 1.75, 0.36, 0.46, '#1a1a22', fam('#9a1e2a', [[0.5, 1.5, '#1a1a22', '#2a1a14', true]])], [0.3, 1.55, 0.56, 0.4, '#f6f4ee', fam('#7ad86a', [[0.25, 0.9, '#ff8a2a', '#6a4426'], [0.5, 0.7, '#2f5a8a', '#c89a5a'], [0.75, 0.9, '#9a1e2a', '#2a1a14']])],
    [0.95, 1.72, 0.34, 0.34, '#c8a050', (x, W, H) => { x.fillStyle = '#ffc83a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8803a'; x.beginPath(); x.ellipse(W / 2, H * 0.62, W * 0.26, H * 0.24, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(W / 2, H * 0.38, W * 0.2, H * 0.18, 0, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W / 2 + s * W * 0.18, H * 0.4, W * 0.07, H * 0.14, s * 0.3, 0, 7); x.fill(); }
      x.fillStyle = '#1a1316'; for (const s of [-1, 1]) { x.beginPath(); x.arc(W / 2 + s * W * 0.07, H * 0.36, 7, 0, 7); x.fill(); } x.beginPath(); x.ellipse(W / 2, H * 0.46, 14, 10, 0, 0, 7); x.fill(); }],
    [0.3, 2.08, 0.42, 0.2, '#1a1a22', (x, W, H) => { x.fillStyle = '#f4ead8'; x.fillRect(0, 0, W, H); x.fillStyle = '#9a1e2a'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HOME SWEET HOME', W / 2, H / 2); }]];
  for (const [x, y, w, h, fc, d] of frames) poster(g, x, y, -2.985, 0, w, h, d, fc);
  // ---- bookcase (back-left corner, walnut) and an end table with a lamp at the sofa's left arm
  const BK = new THREE.Group(); BK.position.set(-2.55, 0, -2.82); g.add(BK); box(0.8, 1.9, 0.34, unitM, 0, 0.95, 0, BK, 0.012); box(0.74, 1.82, 0.02, std('#3a2416', { roughness: 0.6 }), 0, 0.95, -0.15, BK, 0);
  for (let k = 0; k < 5; k++) { box(0.74, 0.025, 0.3, unitM, 0, 0.06 + k * 0.42, 0.01, BK, 0.004); if (k < 4) books(BK, k % 2 ? -0.12 : 0.1, 0.075 + k * 0.42, 0.03, 0, k % 2 ? 0.45 : 0.5, 70 + k, ['#9a1e2a', '#1e2a5a', '#2f6a4a', '#e8c070', '#f4ece0', '#5a3a2a', '#2f5a8a']); }
  mug(BK, -0.28, 0.075 + 0.42 * 2, 0.03, '#e8c070'); snakePlant(BK, 0.15, 0.03, 0.45, '#f4f2ee', 14).position.y = 1.9;
  { const ph2 = new THREE.Group(); ph2.position.set(0.26, 0.075 + 0.42, 0.03); BK.add(ph2); box(0.16, 0.2, 0.02, std('#c8a050', { metalness: 0.5, roughness: 0.3 }), 0, 0.1, 0, ph2, 0.006); plane(0.12, 0.16, std('#ffffff', { map: canvasTex(120, 160, (x, W, H) => { x.fillStyle = '#5ab8ff'; x.fillRect(0, 0, W, H); x.fillStyle = '#f0d8a0'; x.fillRect(0, H * 0.65, W, H); x.fillStyle = '#fbf8f2'; x.beginPath(); x.arc(60, 70, 24, 0, 7); x.fill(); x.strokeStyle = '#1a1316'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#2f5a8a'; x.fillRect(36, 96, 48, 64); }), roughness: 0.5 }), 0, 0.1, 0.012, ph2); }
  const ET = new THREE.Group(); ET.position.set(-1.92, 0, -2.45); g.add(ET); box(0.5, 0.04, 0.5, walnut, 0, 0.58, 0, ET, 0.01); box(0.46, 0.03, 0.46, unitM, 0, 0.2, 0, ET, 0.006); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.04, 0.58, 0.04, legM, sx * 0.21, 0.29, sz * 0.21, ET, 0.006);
  cyl(0.08, 0.1, 0.28, std('#2f5a8a', { roughness: 0.3 }), 0, 0.74, 0, ET, 20); cyl(0.008, 0.008, 0.12, std('#c8a050', { metalness: 0.7 }), 0, 0.92, 0, ET, 8);
  const tls = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd890', emissiveIntensity: 1.0, roughness: 0.8, side: THREE.DoubleSide }); tls.userData.glowK = 1.0; GLOWS.push(tls);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.22, 28, 1, true), tls), 0, 1.02, 0, ET).castShadow = false; pointLight(set, '#ffc880', 2.2, 4.0, 0, 1.0, 0.25, ET, 'lamp');
  books(ET, 0, 0.215, 0, 0.3, 0.3, 80);
  // ---- ceiling fan with a light kit over the coffee table
  const FN = new THREE.Group(); FN.position.set(0, Ht, -0.9); g.add(FN); const fanM = std('#f4f2ee', { roughness: 0.4 }), bladeM = texM(K.planks(THREE, { base: '#7a4a2a', n: 2, seed: 60, nails: false, butt: false }), { roughness: 0.4 });
  cyl(0.07, 0.07, 0.03, fanM, 0, -0.015, 0, FN, 16); cyl(0.012, 0.012, 0.18, fanM, 0, -0.11, 0, FN, 8); cyl(0.12, 0.1, 0.1, fanM, 0, -0.24, 0, FN, 22);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; const b = box(0.55, 0.012, 0.13, bladeM, Math.cos(a) * 0.38, -0.24, Math.sin(a) * 0.38, FN, 0.01); b.rotation.y = -a; }
  noInk(sph(0.08, glowMat('#fff2d8', 1.4), 0, -0.31, 0, FN, 16, 10)).scale.y = 0.6;
  pointLight(set, '#fff0d8', 1.6, 4.5, 0, 1.9, -0.9, g, 'lamp');
  // ---- right wall: a wall clock and a framed lighthouse painting; kitchen doorway with casing
  const CK = new THREE.Group(); CK.position.set(2.985, 1.95, -1.25); CK.rotation.y = -Math.PI / 2; g.add(CK); cyl(0.2, 0.2, 0.04, std('#5a3420', { roughness: 0.4 }), 0, 0, 0, CK, 32).rotation.x = Math.PI / 2;
  plane(0.34, 0.34, std('#ffffff', { map: canvasTex(256, 256, (x, W, H) => { x.fillStyle = '#fffdf6'; x.beginPath(); x.arc(W / 2, H / 2, W / 2, 0, 7); x.fill(); x.fillStyle = '#1a1a22'; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), W / 2 + Math.cos(a) * 100, H / 2 + Math.sin(a) * 100); }
    x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#1a1a22'; x.beginPath(); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 50, H / 2 + 20); x.moveTo(W / 2, H / 2); x.lineTo(W / 2 + 40, H / 2 - 75); x.stroke(); }), transparent: true, roughness: 0.4 }), 0, 0, 0.022, CK).userData.noInk = true;
  poster(g, 2.985, 1.45, -2.25, -Math.PI / 2, 0.6, 0.8, (x, W, H) => { const sk = x.createLinearGradient(0, 0, 0, H * 0.6); sk.addColorStop(0, '#3a5ab8'); sk.addColorStop(1, '#ffb07a'); x.fillStyle = sk; x.fillRect(0, 0, W, H);
    x.fillStyle = '#2a4a8a'; x.fillRect(0, H * 0.62, W, H); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 8; i++) x.fillRect(40 + i * 50, H * 0.66 + (i % 3) * 30, 60, 5);
    x.fillStyle = '#5a4a3a'; x.beginPath(); x.moveTo(W * 0.4, H * 0.64); x.lineTo(W, H * 0.5); x.lineTo(W, H * 0.68); x.fill();
    x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(W * 0.66, H * 0.56); x.lineTo(W * 0.7, H * 0.22); x.lineTo(W * 0.78, H * 0.22); x.lineTo(W * 0.82, H * 0.56); x.fill(); x.fillStyle = '#c8243a'; for (const yy of [0.3, 0.42]) x.fillRect(W * 0.68, H * yy, W * 0.12, H * 0.05);
    x.fillStyle = '#ffe48a'; x.fillRect(W * 0.7, H * 0.16, W * 0.08, H * 0.06); x.fillStyle = '#1a1a22'; x.beginPath(); x.moveTo(W * 0.68, H * 0.16); x.lineTo(W * 0.74, H * 0.11); x.lineTo(W * 0.8, H * 0.16); x.fill();
    x.fillStyle = 'rgba(255,240,180,.35)'; x.beginPath(); x.moveTo(W * 0.74, H * 0.19); x.lineTo(0, H * 0.08); x.lineTo(0, H * 0.28); x.fill(); }, '#c8a050');
  for (const z of [0.16, 1.24]) box(0.03, 2.1, 0.08, white, 2.985, 1.05, z, g, 0.008); box(0.03, 0.08, 1.16, white, 2.985, 2.09, 0.7, g, 0.008);
  // kitchen glimpse beyond the doorway (x 3.2..5.2, z -0.8..2.2): white shaker cabinets, dark counters, steel fridge
  const KT = new THREE.Group(); g.add(KT);
  tbox(2.0, 0.2, 3.0, T.kfloor, 0.6, 4.2, -0.1, 0.7, KT, { roughness: 0.4 }); tbox(0.2, 2.8, 3.0, T.kwall, 2, 5.3, 1.3, 0.7, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, -0.9, KT); tbox(2.0, 2.8, 0.2, T.kwall, 2, 4.2, 1.3, 2.3, KT); tbox(2.0, 0.2, 3.0, T.ceil, 2, 4.2, 2.7, 0.7, KT);
  const unitK = std('#f6f4ee', { roughness: 0.4 }), worktop = std('#2e2e36', { roughness: 0.2, metalness: 0.2 });
  box(0.6, 0.86, 2.6, unitK, 4.9, 0.43, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) { box(0.012, 0.7, 0.6, std('#ecebe4', { roughness: 0.4 }), 4.595, 0.45, -0.25 + i * 0.64, KT, 0.006); box(0.016, 0.56, 0.46, std('#f8f6f2', { roughness: 0.4 }), 4.588, 0.45, -0.25 + i * 0.64, KT, 0.006); box(0.02, 0.02, 0.14, std('#2a2a30', { metalness: 0.7, roughness: 0.3 }), 4.575, 0.72, -0.25 + i * 0.64, KT, 0.006); }
  box(0.64, 0.04, 2.64, worktop, 4.88, 0.88, 0.7, KT, 0.008); tbox(0.02, 0.55, 2.6, T.ktile, 0.6, 5.19, 1.18, 0.7, KT, { roughness: 0.25 });
  box(0.35, 0.7, 2.6, unitK, 5.02, 1.85, 0.7, KT, 0.01); for (let i = 0; i < 4; i++) box(0.012, 0.62, 0.6, std('#ecebe4'), 4.84, 1.85, -0.25 + i * 0.64, KT, 0.006);
  const kettle = new THREE.Group(); kettle.position.set(4.8, 0.9, 0.3); KT.add(kettle); cyl(0.09, 0.08, 0.26, std('#c8ccd4', { roughness: 0.25, metalness: 0.7 }), 0, 0.13, 0, kettle, 18); box(0.06, 0.03, 0.06, std('#1a1a22'), -0.1, 0.1, 0, kettle, 0.01);   // coffee maker
  box(0.18, 0.16, 0.26, std('#c8ccd4', { metalness: 0.6, roughness: 0.3 }), 4.85, 0.98, 1.0, KT, 0.03); snakePlant(KT, 4.85, 1.5, 0.4, '#e8c070', 15).position.y = 0.9;
  box(0.7, 1.85, 0.66, std('#c8ccd4', { metalness: 0.55, roughness: 0.3 }), 4.9, 0.925, 2.1 - 0.35, KT, 0.03); box(0.02, 0.5, 0.03, std('#e8ecf0', { metalness: 0.8 }), 4.53, 1.2, 1.5, KT, 0.006); box(0.02, 0.5, 0.03, std('#e8ecf0', { metalness: 0.8 }), 4.53, 1.2, 1.62, KT, 0.006);
  for (const [c, y] of [['#9a1e2a', 1.5], ['#e8c070', 1.35], ['#2f5a8a', 1.62]]) box(0.01, 0.07, 0.07, std(c), 4.555, y, 1.95 + (y - 1.5), KT, 0.003);   // fridge magnets
  pointLight(set, '#fff0d8', 2.4, 5, 4.2, 2.3, 0.7, KT, 'lamp');
  // ---- general lighting: warm evening fill from the open front, cool bounce
  pointLight(set, '#ffe8cc', 2.0, 7.0, 0, 1.6, 1.6, g, 'fixed');
  pointLight(set, '#ffd8b0', 1.2, 4, -2.0, 1.8, 0.8, g, 'fixed');
  pointLight(set, '#ffd8b0', 1.4, 4, 1.6, 1.8, -0.8, g, 'fixed');   // on the sofa return
  ink(g, 0.009);
  U.anchors = { seats: U.seats, coffeeTableTop: [0, 0.42, -0.9], tvScreen: [-2.92, 1.35, -0.3], tablet: [-0.08, 0.448, -0.74], window: [2.3, 1.52, -3.0], kitchenDoor: [3.0, 0, 0.7], playMat: [1.45, 0.016, 0.4],
    sofaSeats: SOFA_SEATS, cornerSeat: [1.92, 0.45, -1.85, 0], armchair: [-1.48, 0.45, 1.17, -2.42], router: [-2.72, 0.1, -0.3], cableBox: [-2.73, 0.32, -0.3], tvStand: [-1.7, 0, -0.3, Math.PI / 2], tvGlow: [-2.4, 1.35, -0.3] };
  U.cams = {
    wide: { p: [2.5, 1.9, 1.9], l: [-1.6, 0.9, -0.95], fov: 64 },
    tv: { p: [0.3, 1.35, -0.3], l: [-2.92, 1.35, -0.3], fov: 40 },
    tvRoom: { p: [2.9, 2.05, -0.75], l: [-2.6, 0.95, -0.4], fov: 50 },
    sofa: { p: [-1.45, 1.2, -0.75], l: [1.72, 1.0, -0.75], fov: 48 },
    window: { p: [1.95, 1.6, -0.3], l: [2.3, 1.45, -3.1], fov: 48 },
  };
  return g; }
