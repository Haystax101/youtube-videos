// READY: stadium kitSpec dressKit bottle ball GZ GW GH GD SPOT KIT
// penalty2024.js: ep 087 "The Greatest Goalkeeper Cheat Sheet Was A Water Bottle" (Euro 2024 quarter-final shoot-out, England v Switzerland).
// A modern football stadium end for a penalty shoot-out, in the studio-finish flat-cast look. 1 unit = 1 m, y up, grass y = 0.
// NO real logos, badges, sponsors, kit makers or stadium names: plain invented kits in the two countries' colours (England white and navy,
// Switzerland red and white), boards that only say QUARTER-FINAL / PENALTIES, a plain score screen. Every setter is a pure function of its
// arguments (frames render out of order): call U.update(t, shot) every frame (the page does), and U.net / U.score from the act.
//
//   import * as PN from '../../prototypes/ricks-look/penalty2024.js';
//   const G = await PN.stadium(X);  X.addSet('pen24', G); G.userData.cam = cam (the turf blades and crowd cards read it)
//   Axes: the goal line is z = GZ (-20), goal mouth x -GW..GW (3.66), crossbar y GH (2.44), the net 2 m deep behind it (z GZ-2). The pitch runs
//     toward +z: penalty spot SPOT (0, 0, GZ + 11), six-yard box to z GZ+5.5, penalty box to z GZ+16.5 (x +-20.16), the D, halfway z GZ+52.5.
//     Boards along z GZ-4.2; the home stand behind the goal rises from z GZ-7 (28 rows, front y 1.4), roof above with floodlights; side stands
//     at x +-40; far stand beyond z GZ+110. Keeper faces +z: HIS left is +x, his right -x.
//   G.userData: marks { spot, line (keeper's spot on the line), bottle (where the bottle lies, beside the keeper's right post, behind the line),
//       halfway, fanS (Swiss fan, front row left of the goal, seat), fanE (England fan, front row right, seat), screen },
//     update(t, s): s.ground = { crowd: { eng: [level, mood], sui: [level, mood] } | fn(t), score: {...} | fn(t), net: { at: [x, y], k } | fn(t) }
//       mood: 'idle' | 'cheer' | 'angry' | 'shock'. score: { eng, sui, pens: [['e', 1], ['s', 0], ...] } (1 scored, 0 missed).
//     classes, skipTone, fog, turf.
//   kitSpec(kit, i, o)  makeSticky spec for a player in kit 'eng' | 'sui' | 'engGK' | 'suiGK' (long sleeves, plain shirt with a trim collar)
//   dressKit(T, c, kit) shorts and socks over the legs (+ gloves for keepers). Call c.userData.fit() after every pose.
//   ball(T)             a match ball (r 0.11)
//   bottle(T)           the keeper's squeeze bottle with the paper sheet wrapped round it: userData.hi(i) yellow marker on line i (or null),
//                       LINES = the notes, as the real bottle read them (verified lines only). marks.top (cap), front toward +z.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { makeTurf } from './turf.js';
import { cloth } from './sticky.js';
import { inkMaterial } from '../smol-look/bighead.js';
import { soccerBall } from './band1982b.js';

export const GZ = -20, GW = 3.66, GH = 2.44, GD = 2.0, SPOT = [0, 0, GZ + 11];
const INK = '#17121c', TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const FONT = (s, w = 800) => `${w} ${s}px Poppins, "Arial Black", sans-serif`;
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const canv = (T, w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.userData.canvas = c; return t; };

// ================================================================ KITS (invented, plain)
export const KIT = {
  eng: { shirt: '#f3f1ec', trim: '#1b2a5c', shorts: '#1b2a5c', sock: '#f3f1ec', band: '#1b2a5c' },
  sui: { shirt: '#c8182a', trim: '#f4f2ee', shorts: '#f4f2ee', sock: '#c8182a', band: '#f4f2ee' },
  engGK: { shirt: '#f2a51e', trim: '#1c1a22', shorts: '#1c1a22', sock: '#f2a51e', band: '#1c1a22', gloves: '#f4f2ee' },
  suiGK: { shirt: '#4a9a3a', trim: '#142a12', shorts: '#142a12', sock: '#4a9a3a', band: '#142a12', gloves: '#f2f0e8' } };
const HAIRS = ['#2a1a12', '#3a2416', '#c8944a', '#1a1214', '#6a3a1e', '#8a5a2a'];
export const kitSpec = (kit, i = 0, o = {}) => { const k = KIT[kit]; return { bean: true, seed: 8700 + i * 7, hat: 'none', hair: HAIRS[i % HAIRS.length], hairStyle: ['side', 'bowl', 'side', 'bob'][i % 4], brows: 'thick', browC: '#2a1a12',
  costume: { base: k.shirt, trim: k.trim, seed: 8700 + i }, sleeve: k.shirt, sleeveR: 0.034, sleeveTo: 0.9, legC: '#86707a', shoe: '#16141a', limbC: '#dccac8', handR: 1.9, steam: false, ...o }; };
// shorts and socks: tubes that follow the leg (copied from 051's dressPlayer, no names or numbers); gloves on keepers
const ringC = (tube, i, out) => { const a = tube.geometry.attributes.position.array, b = i * 27; let x = 0, y = 0, z = 0; for (let j = 0; j < 8; j++) { x += a[b + j * 3]; y += a[b + j * 3 + 1]; z += a[b + j * 3 + 2]; } return out.set(x / 8, y / 8, z / 8); };
function sleeveTube(T, r0, r1, mat, rings = 9, rad = 10) { const N = rings * (rad + 1), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), idx = []; for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(idx); g.boundingSphere = new T.Sphere(new T.Vector3(), 3);
  const m = new T.Mesh(g, mat), k = new T.Mesh(g, inkMaterial(T, 0.006, 0.6)); k.userData.noInk = k.userData.ink = true; m.frustumCulled = k.frustumCulled = false; m.add(k); const p = new T.Vector3(), t = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), tmp = new T.Vector3();
  m.userData.update = (A, M, B, t0, t1) => { c.copy(M).multiplyScalar(2).addScaledVector(A, -0.5).addScaledVector(B, -0.5); n.set(0, 0, 1);
    for (let i = 0; i < rings; i++) { const u = t0 + (t1 - t0) * i / (rings - 1), w = 1 - u; p.copy(A).multiplyScalar(w * w).addScaledVector(c, 2 * w * u).addScaledVector(B, u * u); t.copy(c).sub(A).multiplyScalar(2 * w).addScaledVector(tmp.copy(B).sub(c), 2 * u); if (t.lengthSq() < 1e-10) t.set(0, 1, 0); t.normalize(); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(t, -t.x); n.normalize(); b.crossVectors(t, n);
      const r = r0 + (r1 - r0) * i / (rings - 1); for (let j = 0; j <= rad; j++) { const a = j / rad * TAU, ca = Math.cos(a), sa = Math.sin(a), o = (i * (rad + 1) + j) * 3, x = n.x * ca + b.x * sa, y = n.y * ca + b.y * sa, z = n.z * ca + b.z * sa; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; P[o] = p.x + x * r; P[o + 1] = p.y + y * r; P[o + 2] = p.z + z * r; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return m; }
export function dressKit(T, c, kit) { const s = KIT[kit], sh = cloth(T, s.shorts), so = cloth(T, s.sock), bd = cloth(T, s.band), A = new T.Vector3(), M = new T.Vector3(), B = new T.Vector3();
  const L = c.legs.map(() => { const a = sleeveTube(T, 0.064, 0.058, sh), b = sleeveTube(T, 0.036, 0.03, so), e = sleeveTube(T, 0.0375, 0.0372, bd, 3); c.body.add(a, b, e); return [a, b, e]; });
  for (const l of L) for (const m of l) mark(m, { noCheck: true });
  if (s.gloves) for (const h of ['l', 'r']) { const g = new T.Group(), m = cloth(T, s.gloves), k = inkMaterial(T, 0.008, 0.6), add = (geo, px, py, pz, rz = 0) => { const q = new T.Mesh(geo, m), e = new T.Mesh(geo, k); e.userData.noInk = e.userData.ink = true; q.add(e); q.position.set(px, py, pz); q.rotation.z = rz; g.add(q); return q; }, sg = h === 'l' ? 1 : -1;
    add(new T.SphereGeometry(0.062, 18, 14).scale(1, 1.15, 0.55), 0, 0.01, 0.01); add(new T.CapsuleGeometry(0.02, 0.05, 6, 10), sg * 0.055, 0.03, 0.02, -sg * 0.6); add(new T.CylinderGeometry(0.05, 0.052, 0.05, 14), 0, -0.06, 0); mark(g, { noCheck: true }); c.hand(h).add(g); }
  c.userData = c.userData || {}; c.userData.fit = () => c.legs.forEach((l, i) => { ringC(l.tube, 0, A); ringC(l.tube, 5, M); ringC(l.tube, 10, B); A.y += 0.02; L[i][0].userData.update(A, M, B, 0, 0.28); L[i][1].userData.update(A, M, B, 0.58, 0.97); L[i][2].userData.update(A, M, B, 0.56, 0.6); }); return c; }
export const ball = (T) => soccerBall(T, 0.11);

// ================================================================ THE BOTTLE
export const LINES = [['AKANJI', 'DIVE LEFT'], ['SCHAR', 'FAKE RIGHT - DIVE LEFT'], ['SHAQIRI', 'DIVE LEFT'], ['AMDOUNI', 'HOLD - DIVE LEFT - GO! (LOW)']];
export function bottle(T) { const g = new T.Group(); g.name = 'bottle087'; const k = makeKit(T, g), R = 0.042, Hb = 0.24;
  const body = std(T, '#2a2c34', { roughness: 0.4 }), cap = std(T, '#f2f0ea', { roughness: 0.5 }), dark = std(T, '#16141a', { roughness: 0.6 });
  k.cyl(R, R * 0.96, Hb, body, 0, Hb / 2, 0, { seg: 28 }); k.cyl(R * 0.98, R, 0.03, dark, 0, Hb + 0.012, 0, { seg: 28 }); k.cyl(R * 0.55, R * 0.7, 0.03, cap, 0, Hb + 0.04, 0, { seg: 20 }); k.cyl(0.008, 0.012, 0.035, cap, 0, Hb + 0.07, 0, { seg: 10 });
  // the sheet: white paper taped round it, the notes in black marker (front of the sheet faces +z). hi(i) draws a yellow marker over line i
  const W = 1024, H = 640; let hiK = ''; const tex = canv(T, W, H, () => {});
  const draw = (hi) => { const key = String(hi); if (key === hiK) return; hiK = key; const x = tex.userData.canvas.getContext('2d'); x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(120,130,160,.35)'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 96 + i * 108); x.lineTo(W, 96 + i * 108); x.stroke(); }
    x.fillStyle = 'rgba(200,190,150,.55)'; x.fillRect(0, 0, 60, H); x.fillRect(W - 60, 0, 60, H);   // tape at the seam (the back)
    const L0 = W / 2 - 300; x.textBaseline = 'middle'; x.textAlign = 'left';
    LINES.forEach(([n, d], i) => { const y = 120 + i * 130; if (hi === i) { x.fillStyle = 'rgba(255,214,30,.85)'; x.beginPath(); x.roundRect(L0 - 24, y - 52, 660, 104, 18); x.fill(); }
      x.fillStyle = '#17121c'; x.font = FONT(64, 900); x.fillText(n + ':', L0, y - 16, 600); x.fillStyle = '#b8141e'; x.font = FONT(d.length > 14 ? 40 : 52, 800); x.fillText(d, L0 + 8, y + 32, 600); });
    tex.needsUpdate = true; };
  draw(null); const sheet = new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }); sheet.name = 'bottleSheet';
  const sg = new T.CylinderGeometry(R * 1.02, R * 0.985, 0.16, 48, 1, true); { const uv = sg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + 0.25) % 1.0001); }   // the middle of the sheet faces +z
  const sm = k.mesh(sg, sheet, 0, 0.115, 0, { ink: 'none', cast: false }); sm.rotation.y = 0;
  g.userData = { hi: draw, marks: { top: new T.Vector3(0, Hb + 0.09, 0), mid: new T.Vector3(0, 0.12, 0) }, cls: 'paper' }; mark(g, { noCheck: true }); return g; }

// ================================================================ THE CROWD (modern fans, drawn): England white, Switzerland red
const CW = 256, CH = 384, COLS = 8, NF = 24, STATES = ['idle', 'cheer', 'angry', 'shock'];
const pick = (r, a) => a[Math.floor(r() * a.length)];
function fan(x, r, st, team) { const cx = CW / 2, hy = 150, R = 50 + r() * 7, w = 62 + r() * 14;
  const eng = team === 'eng' ? r() < 0.86 : r() < 0.12, shirt = eng ? pick(r, ['#f3f1ec', '#f3f1ec', '#f3f1ec', '#1b2a5c', '#c8182a']) : pick(r, ['#c8182a', '#c8182a', '#d4283a', '#f4f2ee', '#2b2b33']), trim = eng ? '#1b2a5c' : '#f4f2ee';
  const hat = pick(r, ['none', 'none', 'none', 'bucket', 'cap', 'none']), hatC = eng ? pick(r, ['#f3f1ec', '#1b2a5c']) : pick(r, ['#c8182a', '#f4f2ee']), hair = pick(r, ['#2a1a12', '#5a3a1e', '#c8944a', '#1a1214', '#8a8a8a', '#d6b070']), paint = r() < 0.3;
  const L = (n) => { x.lineWidth = n; x.stroke(); }; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK;
  const arm = (pts, c) => { x.beginPath(); x.moveTo(...pts[0]); x.quadraticCurveTo(...pts[1], ...pts[2]); x.strokeStyle = INK; x.lineWidth = 32; x.stroke(); x.strokeStyle = c; x.lineWidth = 21; x.stroke(); x.strokeStyle = INK; x.beginPath(); x.arc(pts[2][0], pts[2][1], 14, 0, 7); x.fillStyle = '#efe6dc'; x.fill(); L(6); };
  const dk = K.shade(shirt, 0.72), up = st === 'cheer' || st === 'angry', a = r() * 24 - 12, cover = st === 'shock' && r() < 0.5;
  if (!up && !cover) { arm([[cx - w + 8, 230], [cx - w - 22, 300], [cx - 26, 340]], dk); arm([[cx + w - 8, 230], [cx + w + 22, 300], [cx + 26, 340]], dk); }
  const torso = () => { x.beginPath(); x.moveTo(cx - w, CH); x.lineTo(cx - w + 2, 246); x.quadraticCurveTo(cx - w + 6, 200, cx - 24, 196); x.lineTo(cx + 24, 196); x.quadraticCurveTo(cx + w - 6, 200, cx + w - 2, 246); x.lineTo(cx + w, CH); };
  torso(); x.closePath(); x.fillStyle = shirt; x.fill(); x.save(); x.clip(); x.fillStyle = dk; x.fillRect(cx + w * 0.35, 190, w, 220); x.fillStyle = trim; x.beginPath(); x.moveTo(cx - 30, 194); x.lineTo(cx, 230); x.lineTo(cx + 30, 194); x.lineTo(cx + 20, 194); x.lineTo(cx, 214); x.lineTo(cx - 20, 194); x.fill();
  if (r() < 0.35) { x.fillStyle = eng ? '#c8182a' : '#f4f2ee'; x.fillRect(cx - w, 200, w * 2, 22); }   // scarf
  x.restore(); torso(); x.strokeStyle = INK; L(7);
  if (up) { const fist = st === 'angry'; arm([[cx - w + 10, 232], [cx - w - 34, 190], [cx - w - 8 + a, 74 + (fist ? 40 : 0)]], dk); arm([[cx + w - 10, 232], [cx + w + 34, 190], [cx + w + 8 + a, 66 + (fist ? 30 : 0)]], dk); }
  const g = x.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, '#fffaf1'); g.addColorStop(0.6, '#f6eee4'); g.addColorStop(1, '#cfc2cc'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, hy, R, R * 0.98, 0, 0, 7); x.fill(); x.strokeStyle = INK; L(8);
  if (paint) { x.save(); x.beginPath(); x.ellipse(cx, hy, R - 4, R * 0.98 - 4, 0, 0, 7); x.clip(); if (eng) { x.fillStyle = '#c8182a'; x.fillRect(cx + R * 0.32, hy - R, 14, 2 * R); x.fillRect(cx + R * 0.32 - 30, hy + 8, 74, 14); } else { x.fillStyle = '#c8182a'; x.fillRect(cx + R * 0.2, hy + 2, 36, 36); x.fillStyle = '#fff'; x.fillRect(cx + R * 0.2 + 14, hy + 8, 8, 24); x.fillRect(cx + R * 0.2 + 6, hy + 16, 24, 8); } x.restore(); }
  const ex = 18, ey = hy + 2, big = st === 'shock'; x.fillStyle = INK;
  for (const s of [-1, 1]) { if (big) { x.beginPath(); x.arc(cx + s * ex, ey, 14, 0, 7); x.fillStyle = '#fff'; x.fill(); L(4); x.fillStyle = INK; x.beginPath(); x.arc(cx + s * ex, ey, 5, 0, 7); x.fill(); } else if (st === 'cheer') { x.beginPath(); x.arc(cx + s * ex, ey + 6, 10, PI * 1.1, PI * 1.9); L(6); } else { x.beginPath(); x.arc(cx + s * ex, ey, 7, 0, 7); x.fill(); }
    x.beginPath(); const tt = st === 'angry' ? 10 : st === 'shock' ? -7 : -2 + r() * 4; x.moveTo(cx + s * (ex + 13), ey - 18 - tt * 0.5 - (big ? 8 : 0)); x.lineTo(cx + s * (ex - 11), ey - 18 + tt - (big ? 8 : 0)); L(6); }
  const my = hy + 27; x.beginPath(); if (st === 'cheer') { x.arc(cx, my - 6, 17, 0, PI); x.closePath(); x.fillStyle = '#7a1d22'; x.fill(); L(5); } else if (st === 'angry') { x.ellipse(cx, my, 15, 10, 0, 0, 7); x.fillStyle = '#7a1d22'; x.fill(); L(5); x.fillStyle = '#fff'; x.fillRect(cx - 9, my - 8, 18, 5); } else if (big) { x.ellipse(cx, my, 8, 11, 0, 0, 7); x.fillStyle = '#5a1418'; x.fill(); L(4); } else { x.moveTo(cx - 12, my); x.quadraticCurveTo(cx, my + 5, cx + 12, my); L(5); }
  const hb = hy - R * 0.55; if (hat === 'none') { x.fillStyle = hair; x.beginPath(); x.ellipse(cx, hy - R * 0.62, R * 0.86, R * 0.46, 0, PI, 0); x.quadraticCurveTo(cx + R * 0.2, hy - R * 0.3, cx - R * 0.86, hy - R * 0.55); x.fill(); x.strokeStyle = INK; L(6); }
  else if (hat === 'bucket') { x.beginPath(); x.moveTo(cx - R * 1.25, hb + 10); x.lineTo(cx - R * 0.8, hb - 40); x.quadraticCurveTo(cx, hb - 58, cx + R * 0.8, hb - 40); x.lineTo(cx + R * 1.25, hb + 10); x.closePath(); x.fillStyle = hatC; x.fill(); x.strokeStyle = INK; L(7); }
  else { x.beginPath(); x.ellipse(cx, hb - 4, R * 0.9, 42, 0, PI, 0); x.lineTo(cx + R * 1.5, hb); x.lineTo(cx - R * 0.9, hb); x.fillStyle = hatC; x.fill(); x.strokeStyle = INK; L(7); }
  if (cover) { arm([[cx - w + 10, 232], [cx - w - 20, 200], [cx - 22, hy - 4]], dk); arm([[cx + w - 10, 232], [cx + w + 20, 200], [cx + 22, hy - 4]], dk); } }
const ATL = {};
function fanAtlas(T, team) { if (ATL[team]) return ATL[team]; const rows = NF * STATES.length / COLS, c = document.createElement('canvas'); c.width = CW * COLS; c.height = CH * rows; const x = c.getContext('2d');
  STATES.forEach((st, s) => { for (let i = 0; i < NF; i++) { const k = s * NF + i; x.save(); x.translate((k % COLS) * CW, Math.floor(k / COLS) * CH); x.beginPath(); x.rect(2, 2, CW - 4, CH - 2); x.clip(); fan(x, K.rng(700 + i * 31 + (team === 'eng' ? 0 : 5000)), st, team); x.restore(); } });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return (ATL[team] = { t, rows }); }
// instanced fan cards (same contract as crowd2d.js drawnCrowd): set(level 0..1, mood, t)
function fans(T, seats, team, { seed = 7, tint = [0.98, 0.92, 0.84], dark = [0.36, 0.38, 0.52], size = 1 } = {}) {
  const A = fanAtlas(T, team), n = seats.length, geo = new T.PlaneGeometry(0.84, 1.26).translate(0, 0.5, 0), cell = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); geo.setAttribute('aCell', cell);
  const mat = new T.MeshBasicMaterial({ map: A.t, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCell;').replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (aCell + vec2(uv.x, uv.y)) / vec2(${COLS}.0, ${A.rows}.0);`); };
  mat.customProgramCacheKey = () => 'fans087' + team;
  const m = new T.InstancedMesh(geo, mat, n), r = K.rng(seed), c = new T.Color(), O = new T.Object3D(), P = seats.map(() => ({ who: Math.floor(r() * NF), ph: r() * 6.28, rate: 5 + r() * 4, hot: r(), k: (0.94 + r() * 0.14) * size }));
  seats.forEach((s, i) => { const d = s.shade ?? 0, v = 0.9 + r() * 0.16; c.setRGB(...tint.map((q, j) => (q + (dark[j] - q) * d) * v), T.LinearSRGBColorSpace); m.setColorAt(i, c); });
  m.frustumCulled = false; m.castShadow = false; Object.assign(m.userData, { noCheck: true, noFit: true, keep: true, noTone: true, inkClass: 'hidden', noDepth: true }); m.raycast = () => {}; m.name = 'fans ' + team;
  const g = new T.Group(); g.add(m); g.userData.noTone = true; let last = '';
  g.userData.set = (level = 0.5, mood = 'idle', t = 0) => { const key = level.toFixed(3) + mood + t.toFixed(4); if (key === last) return; last = key;
    seats.forEach((s, i) => { const p = P[i], on = mood !== 'idle' && p.hot < Math.min(1, level * 1.25), st = !on ? 0 : mood === 'cheer' ? 1 : mood === 'angry' ? 2 : 3, a = Math.sin(t * p.rate + p.ph) ** 2;
      const y = on ? (st === 3 ? 0.05 : 0.22 * a) : 0.012 * Math.sin(t * 1.4 + p.ph), sq = on ? 1 + 0.05 * (a - 0.5) : 1, k = st * NF + p.who;
      cell.setXY(i, k % COLS, A.rows - 1 - Math.floor(k / COLS)); O.position.set(s.x, s.y + y, s.z); O.rotation.set(0, s.yaw, 0.03 * Math.sin(t * (on ? p.rate * 0.5 : 0.9) + p.ph) * (on ? 2 : 1)); O.scale.set(p.k * (2 - sq), p.k * sq, 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); });
    cell.needsUpdate = true; m.instanceMatrix.needsUpdate = true; };
  g.userData.set(0.4, 'idle', 0); return g; }
// players standing arm in arm on the halfway line (cards, far away): full figures in the two kits
function lineCards(T, list) { const W = 192, H = 448, tex = canv(T, W * 4, H, (x) => { for (let i = 0; i < 4; i++) { const k = i < 2 ? KIT.eng : KIT.sui, cx = i * W + W / 2; x.save(); x.translate(cx, 0);
    x.strokeStyle = INK; x.lineWidth = 6; x.fillStyle = '#86707a'; for (const s of [-1, 1]) { x.fillRect(s * 22 - 9, 300, 18, 120); } x.fillStyle = k.sock; for (const s of [-1, 1]) { x.fillRect(s * 22 - 12, 350, 24, 74); x.strokeRect(s * 22 - 12, 350, 24, 74); }
    x.fillStyle = k.shorts; x.beginPath(); x.roundRect(-52, 250, 104, 70, 12); x.fill(); x.stroke(); x.fillStyle = k.shirt; x.beginPath(); x.roundRect(-58, 120, 116, 150, 40); x.fill(); x.stroke();
    x.fillStyle = k.shirt; for (const s of [-1, 1]) { x.save(); x.translate(s * 56, 136); x.rotate(s * 0.9); x.beginPath(); x.roundRect(-14, 0, 28, 100, 12); x.fill(); x.stroke(); x.restore(); }
    x.fillStyle = '#f6eee4'; x.beginPath(); x.ellipse(0, 78, 44, 46, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = HAIRS[i + 1]; x.beginPath(); x.ellipse(0, 52, 40, 24, 0, PI, 0); x.fill(); x.stroke(); x.restore(); } });
  const geo = new T.PlaneGeometry(0.82, 1.9).translate(0, 0.95, 0), cell = new T.InstancedBufferAttribute(new Float32Array(list.length), 1); geo.setAttribute('aCell', cell);
  const mat = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: T.DoubleSide }); mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vec2((aCell + uv.x) / 4.0, uv.y);'); }; mat.customProgramCacheKey = () => 'line087';
  const m = new T.InstancedMesh(geo, mat, list.length), O = new T.Object3D(); m.frustumCulled = false; Object.assign(m.userData, { noCheck: true, noFit: true, keep: true, noTone: true, inkClass: 'hidden', noDepth: true }); m.raycast = () => {};
  m.userData.set = (t) => { list.forEach((p, i) => { cell.setX(i, p.v); O.position.set(p.x, 0.02 * Math.sin(t * 2 + i), p.z); O.rotation.set(0, p.yaw, 0.03 * Math.sin(t * 1.3 + i * 1.7)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); cell.needsUpdate = true; m.instanceMatrix.needsUpdate = true; };
  m.userData.set(0); return m; }

// ================================================================ THE STADIUM
export async function stadium(X, o = {}) { const T = X.THREE, root = new T.Group(); root.name = 'pen24'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 2024);
  // ---- the pitch: real turf with mown bands across, chalk lines, a worn goalmouth and penalty spot, stud scuffs
  const inBox6 = (x, z) => Math.abs(x) < 4.5 && z > GZ - 0.4 && z < GZ + 2.6, spotW = (x, z) => Math.hypot(x, z - SPOT[2]) < 0.9;
  const bare = (x, z) => (Math.abs(z - GZ) < 0.09 && Math.abs(x) < 24 ? 1 : 0) || (inBox6(x, z) ? 0.5 + 0.3 * Math.sin(x * 3.1) * Math.sin(z * 2.3) : 0) || (spotW(x, z) ? 0.6 : 0);
  const TF = makeTurf(T, { size: 120, res: 4096, seed: 87, stripe: 5.5, colA: '#3f6a1c', colB: '#4f7c24', bare, macro: (x, px, rr, blob) => {
    const Z = (z) => z * px, Xp = (v) => v * px, lw = 0.12 * px;
    const chalk = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0) * px, n = Math.ceil(L / 3); for (let i = 0; i < n; i++) { const u = (i + rr()) / n, X_ = Xp(x0 + (x1 - x0) * u), Y_ = Z(z0 + (z1 - z0) * u); if (rr() < 0.06) continue; x.fillStyle = `rgba(240,242,232,${0.72 + rr() * 0.25})`; x.beginPath(); x.arc(X_ + (rr() - 0.5) * 1.5, Y_ + (rr() - 0.5) * 1.5, lw * 0.55, 0, 7); x.fill(); } };
    const arc = (cx, cz, R, a0, a1) => { const n = 80; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; chalk(cx + R * Math.sin(a), cz + R * Math.cos(a), cx + R * Math.sin(b), cz + R * Math.cos(b)); } };
    // worn brown goalmouth and spot, stud scuffs round the box
    for (let i = 0; i < 420; i++) blob(Xp((rr() - 0.5) * 7), Z(GZ + rr() * rr() * 3.2), (0.15 + rr() * 0.45) * px, rr() < 0.6 ? 'rgba(104,78,44,1)' : 'rgba(70,56,30,1)', 0.45);
    for (let i = 0; i < 90; i++) blob(Xp((rr() - 0.5) * 1.6), Z(SPOT[2] + (rr() - 0.5) * 1.6), (0.1 + rr() * 0.3) * px, 'rgba(96,72,40,1)', 0.5);
    for (let i = 0; i < 160; i++) blob(Xp((rr() - 0.5) * 10), Z(SPOT[2] + 0.5 + rr() * 9), (0.06 + rr() * 0.2) * px, 'rgba(92,80,40,1)', 0.35);
    for (let i = 0; i < 40; i++) blob(Xp((rr() - 0.5) * 60), Z(GZ + 10 + rr() * 60), (3 + rr() * 6) * px, 'rgba(16,34,14,1)', 0.16);
    chalk(-34, GZ, 34, GZ); for (const s of [-1, 1]) { chalk(s * 9.16, GZ, s * 9.16, GZ + 5.5); chalk(s * 20.16, GZ, s * 20.16, GZ + 16.5); chalk(s * 34, GZ, s * 34, 60); }
    chalk(-9.16, GZ + 5.5, 9.16, GZ + 5.5); chalk(-20.16, GZ + 16.5, 20.16, GZ + 16.5); const aD = Math.acos(5.5 / 9.15); arc(0, SPOT[2], 9.15, -aD, aD);
    for (let i = 0; i < 24; i++) { x.fillStyle = 'rgba(244,244,236,.9)'; x.beginPath(); x.arc(0, Z(SPOT[2]), 0.11 * px, 0, 7); x.fill(); }
    chalk(-34, GZ + 52.5, 34, GZ + 52.5); arc(0, GZ + 52.5, 9.15, -PI, PI); } });
  root.add(TF.group);
  k.mesh(new T.RingGeometry(84, 400, 64, 1).rotateX(-PI / 2), std(T, '#33561a', { roughness: 0.95 }), 0, -0.03, 0, { ink: 'none', cast: false }).userData.noCheck = true;
  k.mesh(new T.PlaneGeometry(130, 90).rotateX(-PI / 2), std(T, '#3a6420', { roughness: 0.95 }), 0, -0.02, 105, { ink: 'none', cast: false }).userData.noCheck = true;
  // ---- the goal: white posts and bar, back stanchions, a box net that bulges
  const white = std(T, '#f2f2ee', { roughness: 0.35 }), steel = std(T, '#c8ccd2', { roughness: 0.4, metalness: 0.5 });
  const PR = 0.06; for (const s of [-1, 1]) k.cyl(PR, PR, GH + PR, white, s * (GW + PR), (GH + PR) / 2, GZ, { seg: 18 }); k.cyl(PR, PR, 2 * (GW + 2 * PR), white, 0, GH + PR, GZ, { seg: 18, rot: [0, 0, PI / 2] });
  const BH = 2.1; for (const s of [-1, 1]) { k.cyl(0.025, 0.025, BH, steel, s * (GW + 0.1), BH / 2, GZ - GD, { seg: 8 }); k.box(0.04, 0.04, GD, steel, s * (GW + 0.1), 0.02, GZ - GD / 2, { r: 0 }); const L = Math.hypot(GD, GH - BH); k.cyl(0.022, 0.022, L, steel, s * (GW + 0.1), (GH + BH) / 2, GZ - GD / 2, { seg: 8, rot: [Math.atan2(GD, GH - BH) - PI / 2, 0, 0] }); }
  k.cyl(0.022, 0.022, 2 * GW + 0.2, steel, 0, BH, GZ - GD, { seg: 8, rot: [0, 0, PI / 2] }); k.box(2 * GW + 0.2, 0.04, 0.04, steel, 0, 0.02, GZ - GD, { r: 0 });
  const netT = canv(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#f4f4f0'; x.lineWidth = 5; for (let i = -16; i <= 32; i++) { x.beginPath(); x.moveTo(i * w / 16, 0); x.lineTo(i * w / 16 + h, h); x.stroke(); x.beginPath(); x.moveTo(i * w / 16, 0); x.lineTo(i * w / 16 - h, h); x.stroke(); } }, { rep: true });
  const netM = (rx, ry) => { const t = netT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.08, depthWrite: false, side: T.DoubleSide, roughness: 0.9 }); };
  const backG = new T.PlaneGeometry(2 * GW + 0.2, BH, 30, 10); backG.translate(0, BH / 2, 0); const back = new T.Mesh(backG, netM(7.4 / 0.13 / 4, BH / 0.13 / 4)); back.position.set(0, 0, GZ - GD); root.add(back);
  const roofL = Math.hypot(GD, GH - BH), roofG = new T.PlaneGeometry(2 * GW + 0.2, roofL, 30, 8), roof = new T.Mesh(roofG, netM(7.4 / 0.13 / 4, roofL / 0.13 / 4)); roof.position.set(0, (GH + BH) / 2 + 0.02, GZ - GD / 2); roof.rotation.x = -PI / 2 + Math.atan2(GH - BH, GD); root.add(roof);
  const sides = [-1, 1].map((s) => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0, GH); sh.lineTo(GD, BH); sh.lineTo(GD, 0); sh.closePath(); const sg = new T.ShapeGeometry(sh, 4); const uv = sg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, sg.attributes.position.getX(i) / 0.52, sg.attributes.position.getY(i) / 0.52); const m = new T.Mesh(sg, netM(1, 1)); m.rotation.y = PI / 2; m.position.set(s * (GW + 0.1), 0, GZ); root.add(m); return m; });
  for (const m of [back, roof, ...sides]) { mark(m, { noInk: true, noCheck: true, noFit: true, keep: true, noContact: true }); m.castShadow = true; m.renderOrder = 3; }
  const bp0 = backG.attributes.position.array.slice(), rp0 = roofG.attributes.position.array.slice();
  const net = (at, kk) => { const p = backG.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = bp0[i * 3], y0 = bp0[i * 3 + 1], d = Math.hypot(x0 - at[0], y0 - at[1]), f = Math.exp(-(d * d) / 0.36) * clamp(y0 / 0.3) * clamp((BH - y0) / 0.25) * clamp((GW + 0.1 - Math.abs(x0)) / 0.3); p.setZ(i, -0.62 * kk * f); } p.needsUpdate = true; backG.computeVertexNormals();
    const q = roofG.attributes.position; for (let i = 0; i < q.count; i++) { const x0 = rp0[i * 3], y0 = rp0[i * 3 + 1], f = Math.exp(-((x0 - at[0]) ** 2) / 0.5) * clamp((y0 + roofL / 2) / roofL) * Math.sin(clamp((y0 + roofL / 2) / roofL) * PI) * clamp(at[1] / GH); q.setZ(i, 0.25 * kk * f); } q.needsUpdate = true; roofG.computeVertexNormals(); };
  // ---- LED boards behind the goal line and round the corners (plain words only), photographers' strip of dark grass behind
  const boardT = canv(T, 2048, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0c1a4a'); g.addColorStop(0.5, '#143070'); g.addColorStop(1, '#0c1a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.font = FONT(84, 900); x.textBaseline = 'middle'; x.textAlign = 'center'; const W4 = w / 4; ['QUARTER-FINAL', 'PENALTIES', 'QUARTER-FINAL', 'PENALTIES'].forEach((s, i) => { x.fillStyle = i % 2 ? '#ffd23a' : '#ffffff'; x.fillText(s, W4 * (i + 0.5), h / 2 + 4, W4 - 40); });
    x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h); }, { rep: true });
  const boardM = new T.MeshBasicMaterial({ map: boardT, color: new T.Color(0.72, 0.72, 0.78) }); boardM.name = 'ledBoard'; const bdk = std(T, '#1a1c24', { roughness: 0.6 });
  const BZ = GZ - 4.2; for (let i = -6; i < 6; i++) { const x0 = i * 5 + 2.5; k.box(5, 0.9, 0.18, bdk, x0, 0.45, BZ - 0.1, { r: 0.01 }); const f = k.mesh(new T.PlaneGeometry(4.94, 0.84), boardM, x0, 0.45, BZ + 0.001, { ink: 'none', cast: false }); mark(f, { noTone: true, noCheck: true }); const uv = f.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, uv.getX(j) * 0.5 + (i & 1) * 0.5); }
  k.mesh(new T.PlaneGeometry(64, 3).rotateX(-PI / 2), std(T, '#2f4a1c', { roughness: 1 }), 0, 0.004, BZ - 1.6, { ink: 'none', cast: false }).userData.noCheck = true;
  // ---- stands: a steep bowl behind the goal and along both sides; dark roof with floodlight rows; concrete stairs; seat rows
  const conc = std(T, '#8e8a86', { roughness: 0.92 }), concD = std(T, '#5e5b5c', { roughness: 0.92 }), seatR = std(T, '#7a1c24', { roughness: 0.6 }), seatW = std(T, '#c9c6c0', { roughness: 0.6 }), roofM = std(T, '#2a2c34', { roughness: 0.8 }), roofU = std(T, '#1c1d24', { roughness: 0.9 });
  const SEATS = { eng: [], sui: [] }, NR = 28, DZ = 0.8, DY = 0.46, Y0 = 1.4;
  // behind the goal: rows along x, facing +z; the Swiss block on the left (x < -14, as the camera sees it from the pitch: keeper's right)
  const SZ0 = GZ - 7; k.box(96, Y0, 0.4, concD, 0, Y0 / 2, SZ0 + 0.2, { r: 0, cast: false });
  for (let i = 0; i < NR; i++) { const z = SZ0 - i * DZ, y = Y0 + i * DY; k.box(96, DY, DZ, conc, 0, y - DY / 2, z - DZ / 2, { r: 0, cast: false, ink: 'none' });
    for (let xx = -46; xx < 46; xx += 0.72) { if (Math.abs(((xx + 46) % 14.4) - 7.2) < 0.55) continue; if (r() < 0.06) continue; const sui = xx < -14 + 3 * Math.sin(i * 0.5); (sui ? SEATS.sui : SEATS.eng).push({ x: xx + (r() - 0.5) * 0.12, y: y - 0.05, z: z - 0.42, yaw: 0, shade: clamp((i - 14) / 14) * 0.8 }); } }
  k.box(96, 8, 0.5, concD, 0, Y0 + NR * DY + 4, SZ0 - NR * DZ - 0.25, { r: 0, cast: false });
  // side stands along x = +-40 (rows outward), facing the pitch
  const XS = 40; for (const s of [-1, 1]) { k.box(0.4, Y0, 130, concD, s * (XS - 0.2), Y0 / 2, 38, { r: 0, cast: false });
    for (let i = 0; i < 22; i++) { const x0 = s * (XS + i * DZ), y = Y0 + i * DY; k.box(DZ, DY, 130, conc, x0 + s * DZ / 2, y - DY / 2, 38, { r: 0, cast: false, ink: 'none' });
      for (let zz = GZ - 6; zz < 100; zz += 0.75) { if (Math.abs(((zz + 60) % 15) - 7.5) < 0.55) continue; if (r() < 0.08) continue; const sui = s < 0 && zz < GZ + 18; (sui ? SEATS.sui : SEATS.eng).push({ x: x0 + s * 0.42, y: y - 0.05, z: zz + (r() - 0.5) * 0.12, yaw: -s * PI / 2, shade: clamp((i - 10) / 12) * 0.8 }); } }
    k.box(0.5, 10, 130, concD, s * (XS + 22 * DZ + 0.25), Y0 + 22 * DY + 5, 38, { r: 0, cast: false }); }
  // far stand (a block of cards only, it is always far and soft)
  for (let i = 0; i < 20; i++) { const z = GZ + 112 + i * DZ, y = Y0 + i * DY; k.box(84, DY, DZ, conc, 0, y - DY / 2, z + DZ / 2, { r: 0, cast: false, ink: 'none' }); for (let xx = -40; xx < 40; xx += 0.8) { if (r() < 0.08) continue; SEATS.eng.push({ x: xx, y: y - 0.05, z: z + 0.42, yaw: PI, shade: 0.3 + 0.4 * i / 20 }); } }
  // roofs: dark slabs over every stand with a floodlight row along the front edge (warm, bright enough to bloom a little)
  const lampM = new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.4, 2.0), toneMapped: false }); lampM.name = 'flood';
  const roofSlab = (w, d, x, y, z, ry) => { const g = k.group(x, y, z, ry), q = makeKit(T, g); q.box(w, 0.6, d, roofM, 0, 0.3, -d / 2, { r: 0, cast: false }); q.box(w, 0.05, d, roofU, 0, -0.02, -d / 2, { r: 0, cast: false, ink: 'none' }); q.box(w, 1.2, 0.5, roofM, 0, -0.3, -0.25, { r: 0, cast: false });
    for (let xx = -w / 2 + 2; xx < w / 2 - 1; xx += 3.2) { const l = q.box(1.6, 0.5, 0.2, lampM, xx, -0.7, 0.05, { r: 0.02, cast: false, ink: 'none' }); mark(l, { noTone: true, noCheck: true }); } };
  roofSlab(100, 24, 0, Y0 + NR * DY + 8.5, SZ0 - 4, 0); roofSlab(140, 22, -XS - 4, Y0 + 22 * DY + 10, 38, -PI / 2); roofSlab(140, 22, XS + 4, Y0 + 22 * DY + 10, 38, PI / 2); roofSlab(90, 20, 0, Y0 + 20 * DY + 9, GZ + 116, PI);
  // stairs between the blocks (lighter strips), railings along the front
  k.box(96, 0.05, 0.05, steel, 0, Y0 + 1.0, SZ0 + 0.05, { r: 0, cast: false }); for (let xx = -47; xx <= 47; xx += 2) k.box(0.04, 1.0, 0.04, steel, xx, Y0 + 0.5, SZ0 + 0.05, { r: 0, cast: false });
  // big flags hung on the front wall behind the goal (plain: St George cross, Swiss cross, red-white bands)
  const flagT = (kind) => canv(T, 512, 256, (x, w, h) => { if (kind === 0) { x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8182a'; x.fillRect(w / 2 - 28, 0, 56, h); x.fillRect(0, h / 2 - 28, w, 56); } else if (kind === 1) { x.fillStyle = '#c8182a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(w / 2 - 24, h / 2 - 80, 48, 160); x.fillRect(w / 2 - 80, h / 2 - 24, 160, 48); } else { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#1b2a5c' : '#f4f2ee'; x.fillRect(i * w / 8, 0, w / 8, h); } } });
  const FLAGS = []; [[-30, 1], [-20, 1], [-6, 0], [8, 2], [20, 0], [32, 0]].forEach(([fx, kind]) => { const g = new T.PlaneGeometry(4.2, 1.2, 12, 2), m = k.mesh(g, std(T, '#ffffff', { map: flagT(kind), side: T.DoubleSide, roughness: 0.8 }), fx, Y0 - 0.5, SZ0 + 0.43, { ink: 'none', cast: false }); m.userData.keep = true; m.userData.noCheck = true; m.userData.p0 = g.attributes.position.array.slice(); FLAGS.push(m); });
  // ---- the score screen high in the corner behind the goal (faces +z), and one on the far roof (faces -z)
  const scoreT = canv(T, 1024, 512, () => {}); let lastS = '';
  const drawScore = (s) => { const key = JSON.stringify(s); if (key === lastS) return; lastS = key; const x = scoreT.userData.canvas.getContext('2d'), w = 1024, h = 512; x.fillStyle = '#07080e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 2, h);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(64); x.fillStyle = '#cfd6e8'; x.fillText('PENALTIES', w / 2, 62);
    x.font = FONT(96, 900); x.fillStyle = '#ffffff'; x.fillText('ENG', 190, 200); x.fillText('SUI', w - 190, 200); x.fillStyle = '#ffd23a'; x.font = FONT(150, 900); x.fillText(`${s.eng ?? 0} - ${s.sui ?? 0}`, w / 2, 204);
    const pens = s.pens || []; for (const [team, row] of [['e', 0], ['s', 1]]) { const P = pens.filter(p => p[0] === team); for (let i = 0; i < 5; i++) { const cx = 300 + i * 106, cy = 340 + row * 96; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.fillStyle = i < P.length ? (P[i][1] ? '#2fd45a' : '#ff3b30') : '#262a36'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#4a5068'; x.stroke(); }
      x.font = FONT(54); x.fillStyle = '#cfd6e8'; x.fillText(team === 'e' ? 'ENG' : 'SUI', 150, 342 + row * 96); }
    scoreT.needsUpdate = true; };
  drawScore({}); const scrM = new T.MeshBasicMaterial({ map: scoreT, color: new T.Color(0.85, 0.85, 0.85) });
  const scr = (x, y, z, ry) => { const g = k.group(x, y, z, ry), q = makeKit(T, g); q.box(12.6, 6.6, 0.5, roofM, 0, 0, -0.3, { r: 0.05, cast: false }); const f = q.mesh(new T.PlaneGeometry(12, 6), scrM, 0, 0, 0.0, { ink: 'none', cast: false }); mark(f, { noTone: true, noCheck: true }); };
  scr(26, Y0 + NR * DY + 3.5, SZ0 - NR * DZ + 1.2, 0); scr(0, Y0 + 20 * DY + 5.5, GZ + 112.2, PI);
  // ---- the players arm in arm on the halfway line, and the referee's assistant near the box
  const LINE = []; for (let i = 0; i < 20; i++) { const eng = i < 10; LINE.push({ x: (eng ? -11.5 : 1.5) + (i % 10) * 0.95 + (r() - 0.5) * 0.1, z: GZ + 52.5 + (r() - 0.5) * 0.3, yaw: PI, v: (eng ? 0 : 2) + (i % 2) }); }
  const LC = lineCards(T, LINE); root.add(LC);
  // ---- the crowds
  const CE = fans(T, SEATS.eng, 'eng', { seed: 41 }), CS = fans(T, SEATS.sui, 'sui', { seed: 43 }); root.add(CE, CS);
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });
  const U = root.userData; U.turf = TF; U.net = net; U.score = drawScore;
  U.classes = { soil: TF.classes.soil, paper: [...TF.classes.paper], paint: [white, bdk, roofM], metal: [steel], stone: [conc, concD], cloth: [seatR, seatW, roofU] };
  U.skipTone = [CE, CS, LC]; U.fog = ['#a8b4c4', 90, 900]; U.cam = null;
  U.marks = { spot: V(...SPOT), line: V(0, 0, GZ + 0.15), bottle: V(GW + 0.55, 0, GZ - 0.5), halfway: V(0, 0, GZ + 52.5), fanS: V(-19.44, Y0 - 0.05, SZ0 - 0.42), fanE: V(14.4, Y0 - 0.05, SZ0 - 0.42), screen: V(26, Y0 + NR * DY + 3.5, SZ0 - NR * DZ + 1.5), Y0, SZ0 };
  // the two seats the speaking fans take are left empty in the card crowd
  for (const who of ['fanS', 'fanE']) { const m = U.marks[who], list = who === 'fanS' ? SEATS.sui : SEATS.eng; for (const s of list) if (Math.abs(s.x - m.x) < 1.2 && Math.abs(s.z - m.z) < 0.5) s.y = -50; }
  const val = (v, t) => (typeof v === 'function' ? v(t) : v);
  U.update = (t, s = {}) => { const gnd = s.ground || {}, cr = val(gnd.crowd, t) || {}, e = cr.eng || [0.45, 'idle'], su = cr.sui || [0.45, 'idle']; CE.userData.set(e[0], e[1], t); CS.userData.set(su[0], su[1], t); LC.userData.set(t);
    drawScore(val(gnd.score, t) || {}); const nt = val(gnd.net, t); net(nt ? nt.at : [0, 1], nt ? nt.k : 0);
    for (const f of FLAGS) { const p = f.geometry.attributes.position, p0 = f.userData.p0; for (let i = 0; i < p.count; i++) p.setZ(i, p0[i * 3 + 2] + 0.06 * Math.sin(t * 2.2 + p0[i * 3] * 1.3 + f.position.x)); p.needsUpdate = true; }
    if (U.cam) TF.update(U.cam, root.position, t); };
  U.update(0, {}); return root; }
