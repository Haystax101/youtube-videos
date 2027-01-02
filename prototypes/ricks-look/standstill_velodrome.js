// READY: arena sprintBike sprintRide clockBoard bell commentary modernCrowd
// standstill_velodrome.js: ep 088 "He Won A Bike Race By Standing Still" (a made-up sprint final). A night-session indoor velodrome for
// match-sprint stories, built on obree1993.js velodrome() (same TRACK, trackAt and board), re-lit darker and warmer for the cinematic bar,
// with a drawn modern crowd, a standstill countdown board, a bell, a commentary desk, a sprint bike and a stand-up track-stand rider pose.
// 1 unit = 1 m, y up. Every setter is a pure function of its arguments (frames render out of order). No real logos, teams or sponsors.
//
//   import * as SV from '../../prototypes/ricks-look/standstill_velodrome.js';
//   SV.arena(T, o)   the velodrome (OB.velodrome) with: darker walls, roof and stand backs; a warm lamp grid; OB's box crowd replaced by
//       modernCrowd on every seat; the clockBoard on the infield beside straight A (marks.clock, faces -x toward the riders); a bell on a
//       post at the finish line (marks.bell); the commentary desk on the infield (marks.comm: where the commentator stands, marks.commYaw:
//       he faces -x toward straight A, so a camera in front of him sees the infield, the far straight and the far stands behind him). userData.indoors = true, userData.bg (dark).
//       userData.crowdSet(level, mood, t) drives the drawn crowd; userData.clock.set({ sec, laps, state: 'run' | 'zero' | 'off' | 'go',
//       label }); userData.bell.ring(t0, t) swings it; update(t, s) calls s.crowd(t) -> [level, mood] when given.
//   SV.TRACK / SV.trackAt   re-exported from obree1993.js (straight A at x = -R, riders go +z; u = metres along the black line).
//   SV.sprintBike(T, { col, accent })   a track sprint bike: OB.homeBike with a real top tube and a front disc; same API as OB's bikes
//       (userData.ride(dist), crank(a), pedal(side), geo). Set it on the boards with SV.place(bike, G, u, v, { dist, roll, pitch }).
//   SV.place(bike, G, u, v, o)   OB.ride plus o.roll (rad, the bike tips toward its right, + = lean to the rider's right) for a wobble.
//   SV.sprintRide(c, bike, t, mode, o)   OB.flatRide for a flat flatcast figure, plus o.stand 0..1 (out of the saddle, the track-stand
//       stance: hips up and forward over the cranks) and o.sway (extra body roll, rad). Same o: cam, look, drop, expr, raise, raiseK, hands.
//   SV.modernCrowd(T, seats, o)   crowd2d.js's drawn crowd redrawn for today: T-shirts, hoodies and team scarves, bare heads, caps and
//       beanies, no ties or period hats. Same API: userData.set(level, mood 'idle' | 'cheer' | 'angry' | 'shock' | 'laugh', t).
import * as OB from './obree1993.js';
import * as K from './kit.js';
import { makeKit } from './interiors.js';

export const TRACK = OB.TRACK, trackAt = OB.trackAt;
const TAU = Math.PI * 2, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const canv = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (f) f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; return t; };
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };

// ================================================================ MODERN DRAWN CROWD (a copy of crowd2d.js, redrawn for today)
const CW = 256, CH = 384, COLS = 8, N = 24, STATES = ['idle', 'cheer', 'angry', 'shock', 'laugh'];
const pick = (r, a) => a[Math.floor(r() * a.length)];
const TOPS = ['#d8261c', '#2457c8', '#f4f2ea', '#ffd23a', '#2f8a4a', '#e86a9a', '#2b2b33', '#ff8a2a', '#7a4ac8', '#4ab8e8', '#8a2430', '#3a4a6a'];
const SKIN = ['#fbeee2', '#f2dcc8', '#e2bf9c', '#c49a74', '#9a6e4c'];
function fan(x, r, st) { const top = pick(r, TOPS), cx = CW / 2, hy = 150, R = 50 + r() * 7, hat = pick(r, ['none', 'none', 'none', 'cap', 'beanie', 'none']), hatC = pick(r, ['#d8261c', '#2457c8', '#2b2b33', '#f4f2ea', '#ffd23a']), w = 62 + r() * 14,
    hood = r() < 0.35, scarf = r() < 0.3 ? pick(r, [['#d8261c', '#f4f2ea'], ['#2457c8', '#f4f2ea'], ['#ffd23a', '#2b2b33']]) : null, hair = pick(r, ['#2a1a12', '#7a4a22', '#b0813e', '#8d8a86', '#1a1214', '#c8742a']), long = r() < 0.32, gl = r() < 0.16, beard = !long && r() < 0.2, skin = pick(r, SKIN);
  x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; const L = (n) => { x.lineWidth = n; x.stroke(); };
  const arm = (pts, c) => { x.beginPath(); x.moveTo(...pts[0]); x.quadraticCurveTo(...pts[1], ...pts[2]); x.strokeStyle = INK; x.lineWidth = 32; x.stroke(); x.strokeStyle = c; x.lineWidth = 21; x.stroke(); x.strokeStyle = INK; x.beginPath(); x.arc(pts[2][0], pts[2][1], 14, 0, 7); x.fillStyle = skin; x.fill(); L(6); };
  const dk = K.shade(top, 0.72), up = st === 'cheer' || st === 'angry', a = r() * 24 - 12, one = r() < 0.4;
  if (!up && st !== 'laugh') { arm([[cx - w + 8, 230], [cx - w - 22, 300], [cx - 26, 340]], dk); arm([[cx + w - 8, 230], [cx + w + 22, 300], [cx + 26, 340]], dk); }
  if (st === 'laugh') { arm([[cx - w + 8, 230], [cx - w - 30, 280], [cx - 30, 312]], dk); arm([[cx + w - 10, 232], [cx + w + 30, 200], [cx + w - 6, 120]], dk); }
  x.beginPath(); x.moveTo(cx - w, CH); x.lineTo(cx - w + 2, 246); x.quadraticCurveTo(cx - w + 6, 200, cx - 24, 196); x.lineTo(cx + 24, 196); x.quadraticCurveTo(cx + w - 6, 200, cx + w - 2, 246); x.lineTo(cx + w, CH); x.closePath(); x.fillStyle = top; x.fill();
  x.save(); x.clip(); x.fillStyle = dk; x.fillRect(cx + w * 0.35, 190, w, 220); x.globalAlpha = 0.16; x.fillStyle = '#fff'; x.fillRect(cx - w, 196, w * 0.35, 200); x.globalAlpha = 1;
  if (hood) { x.fillStyle = dk; x.beginPath(); x.ellipse(cx, 204, 52, 20, 0, 0, 7); x.fill(); x.strokeStyle = '#f4f2ea'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 14, 214); x.lineTo(cx - 16, 262); x.moveTo(cx + 14, 214); x.lineTo(cx + 16, 262); x.stroke(); x.fillStyle = dk; x.fillRect(cx - 40, 300, 80, 44); }
  else { x.fillStyle = K.shade(top, 0.62); x.beginPath(); x.ellipse(cx, 198, 30, 12, 0, 0, Math.PI); x.fill(); if (r() < 0.5) { x.fillStyle = r() < 0.5 ? '#f4f2ea' : '#2b2b33'; x.fillRect(cx - w, 262, 2 * w, 14); } }
  if (scarf) { for (let i = 0; i < 6; i++) { x.fillStyle = scarf[i % 2]; x.fillRect(cx - 44 + i * 15, 192, 15, 26); } x.fillStyle = scarf[0]; x.fillRect(cx + 16, 210, 22, 90); x.fillStyle = scarf[1]; for (let i = 0; i < 4; i++) x.fillRect(cx + 16, 222 + i * 20, 22, 9); }
  x.restore();
  x.beginPath(); x.moveTo(cx - w, CH); x.lineTo(cx - w + 2, 246); x.quadraticCurveTo(cx - w + 6, 200, cx - 24, 196); x.lineTo(cx + 24, 196); x.quadraticCurveTo(cx + w - 6, 200, cx + w - 2, 246); x.lineTo(cx + w, CH); x.strokeStyle = INK; L(7);
  if (up) { const fist = st === 'angry'; if (!one || !fist) arm([[cx - w + 10, 232], [cx - w - 34, 190], [cx - w - 8 + a, 74 + (fist ? 40 : 0)]], dk); arm([[cx + w - 10, 232], [cx + w + 34, 190], [cx + w + 8 + a, 66 + (fist ? 30 : 0)]], dk); }
  if (long) { x.fillStyle = hair; x.beginPath(); x.ellipse(cx, hy + 16, R + 10, R + 12, 0, 0, 7); x.fill(); x.strokeStyle = INK; L(6); }
  const g = x.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, K.shade(skin, 1.04)); g.addColorStop(0.6, skin); g.addColorStop(1, K.shade(skin, 0.82)); x.fillStyle = g; x.beginPath(); x.ellipse(cx, hy, R, R * 0.98, 0, 0, 7); x.fill(); x.strokeStyle = INK; L(8);
  const ex = 18, ey = hy + 2, big = st === 'shock', happy = st === 'cheer' || st === 'laugh';
  for (const s of [-1, 1]) { x.fillStyle = INK; if (big) { x.beginPath(); x.arc(cx + s * ex, ey, 14, 0, 7); x.fillStyle = '#fff'; x.fill(); L(4); x.fillStyle = INK; x.beginPath(); x.arc(cx + s * ex, ey, 5, 0, 7); x.fill(); } else if (happy) { x.beginPath(); x.arc(cx + s * ex, ey + 6, 10, Math.PI * 1.1, Math.PI * 1.9); L(6); } else { x.beginPath(); x.ellipse(cx + s * ex, ey, 6, 9, 0, 0, 7); x.fill(); }
    x.beginPath(); const tt = st === 'angry' ? 10 : big ? -7 : st === 'laugh' ? -6 : -2 + r() * 4; x.moveTo(cx + s * (ex + 13), ey - 18 - tt * 0.5 - (big ? 8 : 0)); x.lineTo(cx + s * (ex - 11), ey - 18 + tt - (big ? 8 : 0)); L(6); }
  const my = hy + 27; x.beginPath();
  if (st === 'laugh') { x.ellipse(cx, my - 2, 20, 15, 0, 0, Math.PI); x.closePath(); x.fillStyle = '#7a1d22'; x.fill(); L(5); x.fillStyle = '#fff'; x.fillRect(cx - 14, my - 2, 28, 5); }
  else if (st === 'cheer') { x.arc(cx, my - 6, 17, 0, Math.PI); x.closePath(); x.fillStyle = '#7a1d22'; x.fill(); L(5); } else if (st === 'angry') { x.ellipse(cx, my, 15, 10, 0, 0, 7); x.fillStyle = '#7a1d22'; x.fill(); L(5); x.fillStyle = '#fff'; x.fillRect(cx - 9, my - 8, 18, 5); } else if (big) { x.ellipse(cx, my, 8, 11, 0, 0, 7); x.fillStyle = '#5a1418'; x.fill(); L(4); } else { x.moveTo(cx - 9, my); x.quadraticCurveTo(cx, my + (r() * 10 - 4), cx + 10, my); L(5); }
  if (beard) { x.fillStyle = hair; x.beginPath(); x.ellipse(cx, my + 14, 30, 14, 0, 0, Math.PI); x.fill(); }
  if (gl) { for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * ex, ey, 13, 0, 7); L(4); } }
  const H = (f) => { x.beginPath(); f(); x.fillStyle = hatC; x.fill(); x.strokeStyle = INK; L(7); }, hb = hy - R * 0.55;
  if (hat === 'cap') { H(() => { x.ellipse(cx, hb + 4, R * 0.9, R * 0.62, 0, Math.PI, 0); x.closePath(); }); H(() => { x.ellipse(cx - R * 0.55, hb + 6, R * 0.6, 10, -0.08, 0, 7); }); }
  else if (hat === 'beanie') { H(() => { x.ellipse(cx, hb + 8, R * 0.95, R * 0.75, 0, Math.PI, 0); x.closePath(); }); x.fillStyle = K.shade(hatC, 0.7); x.fillRect(cx - R * 0.95, hb - 2, R * 1.9, 16); x.beginPath(); x.arc(cx, hb - R * 0.72, 12, 0, 7); x.fillStyle = '#f4f2ea'; x.fill(); x.strokeStyle = INK; L(5); }
  else { x.fillStyle = hair; x.beginPath(); x.ellipse(cx, hy - R * 0.62, R * 0.86, R * 0.46, 0, Math.PI, 0); x.quadraticCurveTo(cx + R * 0.2, hy - R * 0.3, cx - R * 0.86, hy - R * 0.55); x.fill(); x.strokeStyle = INK; L(6); } }
let ATLAS = null;
function atlas(T) { if (ATLAS) return ATLAS; const rows = N * STATES.length / COLS, c = document.createElement('canvas'); c.width = CW * COLS; c.height = CH * rows; const x = c.getContext('2d');
  STATES.forEach((st, s) => { for (let i = 0; i < N; i++) { const k = s * N + i; x.save(); x.translate((k % COLS) * CW, Math.floor(k / COLS) * CH); x.beginPath(); x.rect(2, 2, CW - 4, CH - 2); x.clip(); fan(x, K.rng(880 + i * 37), st); x.restore(); } });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return (ATLAS = { t, rows }); }
export function modernCrowd(T, seats, { seed = 8, tint = [0.98, 0.9, 0.8], dark = [0.36, 0.36, 0.5], size = 1, fill = 0.9 } = {}) {
  const A = atlas(T), n = seats.length, geo = new T.PlaneGeometry(0.84, 1.26).translate(0, 0.5, 0), cell = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); geo.setAttribute('aCell', cell);
  const mat = new T.MeshBasicMaterial({ map: A.t, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCell;').replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (aCell + vec2(uv.x, uv.y)) / vec2(${COLS}.0, ${A.rows}.0);`); };
  const m = new T.InstancedMesh(geo, mat, n), r = K.rng(seed), c = new T.Color(), O = new T.Object3D(), P = seats.map(() => ({ who: Math.floor(r() * N), ph: r() * 6.28, rate: 5 + r() * 4, hot: r(), on: r() < fill, k: (0.94 + r() * 0.14) * size }));
  seats.forEach((s, i) => { const d = s.shade ?? 0, v = 0.9 + r() * 0.16; c.setRGB(...tint.map((q, j) => (q + (dark[j] - q) * d) * v), T.LinearSRGBColorSpace); m.setColorAt(i, c); });
  m.frustumCulled = false; m.castShadow = false; Object.assign(m.userData, { noCheck: true, noFit: true, keep: true, noTone: true, inkClass: 'hidden', noDepth: true }); m.name = 'modern crowd'; m.raycast = () => {};
  const g = new T.Group(); g.add(m); g.userData.mesh = m; g.userData.noTone = true;
  g.userData.set = (level = 0.5, mood = 'idle', t = 0) => { seats.forEach((s, i) => { const p = P[i]; if (!p.on) { O.position.set(s.x, -50, s.z); O.scale.setScalar(1e-4); O.updateMatrix(); m.setMatrixAt(i, O.matrix); return; }
      const on = mood !== 'idle' && p.hot < Math.min(1, level * 1.25), st = !on ? 0 : mood === 'cheer' || mood === 'stand' ? 1 : mood === 'angry' ? 2 : mood === 'shock' ? 3 : 4, a = Math.sin(t * p.rate + p.ph) ** 2;
      const y = on ? (st === 3 ? 0.05 : st === 4 ? 0.06 * a : 0.22 * a) : 0.012 * Math.sin(t * 1.4 + p.ph), sq = on ? 1 + 0.05 * (a - 0.5) : 1, k = st * N + p.who;
      cell.setXY(i, k % COLS, A.rows - 1 - Math.floor(k / COLS)); O.position.set(s.x, s.y + y, s.z); O.rotation.set(0, s.yaw, 0.03 * Math.sin(t * (on ? p.rate * 0.5 : 0.9) + p.ph) * (on ? 2 : 1) + (st === 4 ? 0.08 * Math.sin(t * 9 + p.ph) : 0)); O.scale.set(p.k * (2 - sq), p.k * sq, 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); });
    cell.needsUpdate = true; m.instanceMatrix.needsUpdate = true; };
  g.userData.set(0.4, 'idle', 0); return g; }

// ================================================================ STANDSTILL CLOCK BOARD
export function clockBoard(T) { const g = new T.Group(); g.name = 'standstillBoard'; const k = makeKit(T, g), blk = std(T, '#121218', { roughness: 0.5 }), steel = std(T, '#8a9098', { roughness: 0.35, metalness: 0.6 });
  const W = 3.4, H = 2.0, Y = 3.1, tex = canv(T, 1024, 600); let key = '';
  k.box(W + 0.2, H + 0.2, 0.25, blk, 0, Y, 0, { r: 0.03 }); for (const x of [-1.2, 1.2]) k.box(0.18, Y - H / 2, 0.18, steel, x, (Y - H / 2) / 2, -0.05, { r: 0.02 });
  const face = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(0, Y, 0.13); face.userData.noCheck = face.userData.noTone = true; face.userData.inkClass = 'none'; g.add(face);
  const draw = (st) => { const x = tex.userData.ctx, w = 1024, h = 600; x.fillStyle = '#0a0c16'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
    x.textBaseline = 'middle'; x.textAlign = 'center'; x.font = FONT(64); x.fillStyle = '#9fb8ff'; x.fillText(st.label ?? 'STANDSTILL', w / 2, 80);
    const sec = Math.max(0, Math.ceil(st.sec ?? 30)), zero = st.state === 'zero', go = st.state === 'go';
    x.font = FONT(300, 900); x.fillStyle = go ? '#7dff9a' : zero ? '#ff3b30' : sec <= 5 ? '#ff8a3a' : '#ffd23a';
    x.fillText(go ? 'GO!' : st.state === 'off' ? '--' : `0:${String(sec).padStart(2, '0')}`, w / 2, 300);
    x.fillStyle = '#2457c8'; x.fillRect(40, 468, w - 80, 6); x.font = FONT(72); x.fillStyle = '#f4f2ea'; x.textAlign = 'left'; x.fillText('LAPS', 70, 540); x.textAlign = 'right'; x.fillStyle = '#ffd23a'; x.fillText(String(st.laps ?? 3), w - 70, 540);
    tex.needsUpdate = true; };
  g.userData.set = (st = {}) => { const s = { ...st, sec: st.sec === undefined ? undefined : Math.ceil(st.sec) }, kk = JSON.stringify(s); if (kk === key) return; key = kk; draw(st); };
  g.userData.set({ sec: 30, laps: 3 }); g.userData.faceY = Y; return g; }

// ================================================================ BELL (rung for the last lap)
export function bell(T) { const g = new T.Group(); g.name = 'bell'; const k = makeKit(T, g), brass = std(T, '#d8a83a', { roughness: 0.3, metalness: 0.75 }), steel = std(T, '#3a3e48', { roughness: 0.4, metalness: 0.5 });
  k.cyl(0.05, 0.06, 2.4, steel, 0, 1.2, 0, { seg: 10 }); k.box(0.5, 0.06, 0.06, steel, 0.22, 2.38, 0, { r: 0.01 });
  const sw = new T.Group(); sw.position.set(0.42, 2.36, 0); g.add(sw); sw.userData.keep = true;
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new T.Vector2(0.03 + 0.15 * u * u + 0.02 * u, -0.02 - 0.26 * u)); } const b = new T.Mesh(new T.LatheGeometry(pts, 24), brass); b.material.side = T.DoubleSide; b.castShadow = true; sw.add(b);
  k.sph(0.035, steel, 0, -0.26, 0, { p: sw, seg: 10 });
  g.userData.ring = (t0, t) => { const s = t - t0; sw.rotation.z = s < 0 ? 0 : 0.5 * Math.exp(-s / 0.9) * Math.sin(s * 14); };
  return noChk(g); }

// ================================================================ COMMENTARY DESK (invented, no logos)
export function commentary(T) { const g = new T.Group(); g.name = 'commentary088'; const k = makeKit(T, g), wood = std(T, '#3a2c2a', { roughness: 0.55 }), dk = std(T, '#1a1c24', { roughness: 0.5 }), met = std(T, '#8c909a', { roughness: 0.35, metalness: 0.6 }), fl = std(T, '#24262e', { roughness: 0.85 });
  k.box(3.0, 0.1, 2.2, fl, 0, 0.05, 0, { r: 0.01 }); k.box(3.0, 1.0, 0.06, std(T, '#d8261c', { roughness: 0.6 }), 0, 0.55, 1.08, { r: 0.01 });
  k.box(2.2, 0.05, 0.7, wood, 0, 0.86, 0.5, { r: 0.015 }); k.box(2.2, 0.76, 0.04, dk, 0, 0.44, 0.83, { r: 0.01 });
  const scr = (kind) => canv(T, 512, 320, (x, w, h) => { x.fillStyle = '#0c1020'; x.fillRect(0, 0, w, h); x.font = FONT(30); x.textBaseline = 'middle';
    if (kind === 'lap') { x.fillStyle = '#ffd23a'; x.fillText('SPRINT FINAL', 24, 36); [['RED', '#d8261c'], ['BLUE', '#2457c8']].forEach(([n, c], i) => { x.fillStyle = c; x.fillRect(24, 100 + i * 80, 40, 50); x.fillStyle = '#e8eaf2'; x.font = FONT(44); x.fillText(n, 84, 126 + i * 80); }); }
    else { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9a868'); gr.addColorStop(1, '#8a5a2a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#d8261c'; x.beginPath(); x.arc(200, 180, 34, 0, 7); x.fill(); x.fillStyle = '#2457c8'; x.beginPath(); x.arc(300, 190, 34, 0, 7); x.fill(); x.fillStyle = '#ff3a2e'; x.fillRect(16, 16, 74, 30); x.fillStyle = '#fff'; x.font = FONT(24); x.fillText('LIVE', 24, 32); } });
  const mon = (x, ry, tex) => { const q = k.group(x, 0.89, 0.38, ry); k.box(0.62, 0.4, 0.04, dk, 0, 0.28, 0, { p: q, r: 0.01 }); k.box(0.06, 0.1, 0.06, dk, 0, 0.05, 0.02, { p: q, r: 0.01 }); const s = new T.Mesh(new T.PlaneGeometry(0.58, 0.36), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.set(0, 0.28, -0.025); s.rotation.y = Math.PI; s.userData.noTone = true; s.userData.inkClass = 'none'; q.add(s); };
  mon(-0.62, -0.2, scr('lap')); mon(0.62, 0.2, scr('tv'));
  const mic = k.group(0.1, 0.885, 0.42); k.cyl(0.05, 0.06, 0.015, dk, 0, 0.008, 0, { p: mic }); k.cyl(0.008, 0.008, 0.26, met, 0, 0.14, 0, { p: mic }); const head = k.group(0, 0.28, -0.03, 0, mic); head.rotation.x = -0.6; k.cyl(0.028, 0.024, 0.11, dk, 0, 0.05, 0, { p: head }); k.sph(0.032, std(T, '#2a2c34', { roughness: 0.9 }), 0, 0.11, 0, { p: head });
  const paper = std(T, '#f2efe6', { roughness: 0.9 }); k.box(0.3, 0.006, 0.42, paper, -0.35, 0.888, 0.45, { r: 0, rot: [0, 0.2, 0] }); k.cyl(0.04, 0.035, 0.1, std(T, '#e8e2d6', { roughness: 0.5 }), -0.85, 0.935, 0.5);
  noChk(g); g.userData.marks = { stand: new T.Vector3(0, 0.1, -0.15) }; g.userData.classes = { wood: [wood], metal: [met], paper: [paper], paint: [dk] }; return g; }

// ================================================================ ARENA
// hall textures, so the walls and the roof between the beams are not flat slabs: slate cladding panels with seams, a dim band of high windows and a
// warm stripe (walls); timber planking with a grid of small ceiling lamps (roof). Drawn once, tiled; no words, no logos.
const HT = {};
function hallTex(T, kind) { if (HT[kind]) return HT[kind];
  const tex = kind === 'wall' ? canv(T, 512, 512, (x, w, h) => { const r = K.rng(71); x.fillStyle = '#34405a'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; x.fillRect(i * 64, 0, 64, h); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i * 64, 0, 3, h); x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i * 64 + 3, 0, 2, h); }
      for (let j = 0; j < 4; j++) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, j * 128, w, 3); }
      x.fillStyle = '#1c2232'; x.fillRect(0, 60, w, 70); for (let i = 0; i < 8; i++) { x.fillStyle = '#4a5e80'; x.fillRect(i * 64 + 8, 68, 48, 54); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(i * 64 + 8, 68, 20, 54); }
      x.fillStyle = '#b5683a'; x.fillRect(0, 300, w, 22); x.fillStyle = '#d8dde6'; x.fillRect(0, 326, w, 6); })
    : canv(T, 512, 512, (x, w, h) => { const r = K.rng(72); x.fillStyle = '#5a4636'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,235,200' : '30,15,5'},${0.05 + r() * 0.08})`; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(20,10,4,.45)'; x.fillRect(0, i * 32, w, 2); }
      for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(30,15,5,${0.05 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 10 + r() * 60, 1); }
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const cx = 128 + a * 256, cy = 128 + b * 256; x.fillStyle = '#2a2420'; x.fillRect(cx - 26, cy - 26, 52, 52); x.fillStyle = '#fff2d0'; x.fillRect(cx - 18, cy - 18, 36, 36); } });
  tex.wrapS = tex.wrapT = T.RepeatWrapping; if (kind === 'roof') tex.repeat.set(14, 28); else tex.repeat.set(10, 1.2); tex.anisotropy = 8;
  return (HT[kind] = tex); }
export function arena(T, o = {}) { const G = OB.velodrome(T, o), V = (x, y, z) => new T.Vector3(x, y, z), { R, LS, W } = TRACK, skip = G.userData.skipTone;
  G.name = 'standstillArena';
  // the hall: slate walls, a warm timber roof between the beams, stand faces a touch deeper, so the lit boards carry the frame without a black void overhead
  G.traverse(q => { if (!q.isMesh || !q.material || !q.material.color) return; const m = q.material, n = q.name || '', hex = '#' + m.color.getHexString();
    if (['#2c3a56', '#3d4f74'].includes(hex)) { m.color.set('#ffffff'); m.map = hallTex(T, 'wall'); m.needsUpdate = true; } else if (hex === '#1e2638') { m.color.set('#ffffff'); m.map = hallTex(T, 'roof'); m.needsUpdate = true; } else if (n === 'stand') m.color.multiplyScalar(0.8); });
  // OB's box crowd out; a drawn modern crowd on every seat, the rows higher and under the roof in deeper shade
  G.userData.crowd.visible = false;
  // the infield: a dark blue-grey sports floor with painted court lines and scuffs instead of OB's flat green
  { const tex = canv(T, 1024, 1024, (x, w, h) => { const r = K.rng(31); x.fillStyle = '#34404e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 30, 1 + r() * 3); }
      for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, i * 64, w, 2); } x.strokeStyle = '#e8c040'; x.lineWidth = 6; x.strokeRect(90, 120, w - 180, h - 240); x.strokeStyle = '#d8dde6'; x.beginPath(); x.moveTo(90, h / 2); x.lineTo(w - 90, h / 2); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 110, 0, TAU); x.stroke(); });
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(3, 6);
    G.traverse(q => { if (q.isMesh && q.material && q.material.color && q.material.color.getHexString() === '3f7f5f') { q.material = q.material.clone(); q.material.color.set('#ffffff'); q.material.map = tex; q.material.roughness = 0.55; q.material.needsUpdate = true;
      const g = q.geometry, pos = g.attributes.position, uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[2 * i] = pos.getX(i) / 30; uv[2 * i + 1] = pos.getZ(i) / 60; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); } }); }
  const seats = []; { const rows = 12, N2 = 260; for (let r = 0; r < rows; r++) for (let i = 0; i < N2; i += 2) { const u = i / N2 * TRACK.L, q = trackAt(u, W), off = 1.6 + r * 0.85 + 0.42, y = q.p[1] + 0.6 + r * 0.48 + 0.02;
      seats.push({ x: q.p[0] + q.side[0] * off, y, z: q.p[2] + q.side[2] * off, yaw: Math.atan2(-q.side[0], -q.side[2]), shade: 0.15 + r * 0.05 }); } }
  const CR = modernCrowd(T, seats, { seed: 88 }); G.add(CR); G.userData.crowdSet = (level, mood, t) => CR.userData.set(level, mood, t);
  // the standstill clock on the infield, 4 m in from straight A, facing the riders (-x)
  const CB = clockBoard(T); CB.position.set(-R + 5.2, 0, 1.0); CB.rotation.y = -Math.PI / 2; G.add(CB); skip.push(...CB.children.filter(c => c.material && c.material.isMeshBasicMaterial));
  // the bell on the infield edge at the finish line
  const BL = bell(T); BL.position.set(-R + TRACK.AP + 0.7, 0, 6.0); BL.rotation.y = -Math.PI / 2; G.add(BL);
  // the commentary desk on the infield, 8.5 m in from straight A: the commentator faces the riders (-x) with the far straight and stands behind him
  const CM = commentary(T); CM.position.set(-R + 8.5, 0, -7.0); CM.rotation.y = -Math.PI / 2; G.add(CM);
  // warm lamp pools over the track (the roof lamps, a touch lower and warmer)
  (G.userData.lamps || []).forEach(l => { l.color.set('#ffd7a0'); });
  G.updateMatrixWorld(true);
  Object.assign(G.userData.marks, { clock: V(-R + 5.2, CB.userData.faceY, 1.0), bell: V(-R + TRACK.AP + 0.7, 2.2, 6.0), comm: CM.localToWorld(CM.userData.marks.stand.clone()).sub(G.position), commYaw: -Math.PI / 2, finishU: LS / 2 + 6 });
  Object.assign(G.userData, { indoors: true, bg: new T.Color('#07080e'), clock: CB, bell: BL, comm: CM, classes: { ...(G.userData.classes || {}), ...CM.userData.classes } });
  const up0 = G.userData.update; G.userData.update = (t, s = {}) => { if (s.crowd2) { const [lv, md] = s.crowd2(t); CR.userData.set(lv, md, t); } else CR.userData.set(0.4, 'idle', t); };
  void up0; return G; }

// ================================================================ BIKE AND RIDER
export function sprintBike(T, o = {}) { const g = OB.homeBike(T, { col: o.col ?? '#f4f2ea', accent: o.accent ?? '#d8261c', bars: 'tuck' }), geo = g.userData.geo, fm = std(T, o.col ?? '#f4f2ea', { roughness: 0.3, metalness: 0.15 });
  const a = geo.saddle.clone().add(new T.Vector3(0, -0.1, 0.03)), b = geo.headTop.clone().add(new T.Vector3(0, -0.02, -0.02)), d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(0.02, 0.022, d.length(), 12), fm);
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m);
  // a colour band on the top tube so the two bikes read apart at a glance
  const band = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 0.18, 12), std(T, o.accent ?? '#d8261c', { roughness: 0.4 })); band.position.copy(m.position); band.quaternion.copy(m.quaternion); g.add(band);
  g.name = 'sprintBike'; return g; }
export function place(bike, G, u, v = 0.3, o = {}) { const q = OB.ride(bike, G, u, v, o.dist ?? null); if (o.roll) { bike.rotateZ(-o.roll); } if (o.pitch) bike.rotateX(o.pitch); if (o.yaw) bike.rotateY(o.yaw); bike.updateMatrixWorld(true); return q; }
// OB.flatRide, plus the track stand: out of the saddle (o.stand), the body swaying over the bike (o.sway)
const FMODE = { upright: { lean: 0.32, hands: 'upright' }, tuck: { lean: 0.9, hands: 'tuck' }, superman: { lean: 1.2, hands: 'superman' } };
export function sprintRide(c, bike, t, mode = 'tuck', o = {}) { const T = c.root.position.constructor, Q = c.root.quaternion.constructor, V = (x = 0, y = 0, z = 0) => new T(x, y, z);
  bike.updateMatrixWorld(true); const geo = bike.userData.geo, mw = bike.matrixWorld, W = (v) => v.clone().applyMatrix4(mw), cam = o.cam, st = clamp(o.stand ?? 0);
  const md = typeof mode === 'string' ? FMODE[mode] : { lean: lerp(FMODE[mode.a].lean, FMODE[mode.b].lean, mode.k), hands: mode.k < 0.5 ? FMODE[mode.a].hands : FMODE[mode.b].hands };
  const pos = V(), qb = new Q(), sc = V(); mw.decompose(pos, qb, sc); const fwd = V(0, 0, 1).applyQuaternion(qb), up = V(0, 1, 0).applyQuaternion(qb), yaw = Math.atan2(fwd.x, fwd.z);
  const sad = geo.saddle, rootL = V(0, 0, sad.z + 0.1 + 0.12 * st), rootW = W(rootL), seat = sad.y + 0.01 + 0.06 * st;
  if (cam) { const to = Math.atan2(cam.position.x - rootW.x, cam.position.z - rootW.z), d = Math.atan2(Math.sin(yaw - to), Math.cos(yaw - to)); c.turn = Math.abs(d) > 2.2 ? 0 : 0.35 * Math.sin(d) / Math.max(0.3, Math.abs(Math.sin(d))) * Math.min(1, Math.abs(d) * 2); }
  c.place(cam || null, rootW, yaw, 'sit', o.expr || 'focus', t, { seat, k2cam: 0, fk: 0, still: true });
  const root = c.root, body = c.body, head = c.head; root.position.copy(rootW); root.quaternion.copy(qb); root.updateMatrixWorld(true);
  const hipY = c.legs[0].hip.y, a = lerp(md.lean, 0.95, st) * (1 - 0.35 * (o.drop ?? 0));
  const bend = () => { body.rotation.x += a; body.rotation.z += o.sway ?? 0; body.position.y += hipY * (1 - Math.cos(a)); body.position.z -= hipY * Math.sin(a); head.rotation.x -= a * 0.75 - 0.5 * (o.drop ?? 0); root.updateMatrixWorld(true);
    if (cam) { const lc = body.worldToLocal(cam.position.clone()).sub(head.position); head.rotation.y = clamp(Math.atan2(lc.x, lc.z), -1.35, 1.35) * 0.92 * (o.look ?? 1); head.rotation.y += o.headYaw ?? 0; } root.updateMatrixWorld(true); };
  bend();
  const foot = (side) => { const b = body.worldToLocal(W(bike.userData.pedal(side)).addScaledVector(up, 0.035)); return [b.x, b.y + 0.028, b.z / 0.55]; };
  const fa = foot('l'), fb = foot('r'), fl = fa[0] < fb[0] ? fa : fb, fr = fa[0] < fb[0] ? fb : fa;
  c.pose('sit', t, { seat, fl, fr, still: true }); bend();
  const H = geo.hands[o.hands || md.hands] || geo.hands.upright || geo.hands.tuck, hw = [W(H.l), W(H.r)], rk = o.raiseK ?? 1;
  let L = hw[0].clone(), R = hw[1].clone(); { const lb = body.worldToLocal(L.clone()), rb = body.worldToLocal(R.clone()); if (lb.x > rb.x) { const q = L; L = R; R = q; } }
  if (o.raise && rk > 0) { const s = o.raise === 'l' ? 'l' : 'r', sh = body.localToWorld(c.arms[s].sh.clone()), top = sh.clone().addScaledVector(up, 0.55).addScaledVector(fwd, 0.1);
    if (s === 'l') L.lerp(top, sstep(0, 1, rk)); else R.lerp(top, sstep(0, 1, rk)); }
  if (o.wave && o.wave > 0) { const sh = body.localToWorld(c.arms.r.sh.clone()), side = V(1, 0, 0).applyQuaternion(qb).negate(), wv = sh.clone().addScaledVector(up, 0.25 + 0.08 * Math.sin(t * 9)).addScaledVector(side, 0.35).addScaledVector(fwd, -0.15 + 0.12 * Math.sin(t * 9)); R.lerp(wv, sstep(0, 1, o.wave)); }
  c._hw = { L, R }; c.seat = bike; return c; }
