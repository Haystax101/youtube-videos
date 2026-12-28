// Second-half sets and props for ep 046 "The shortest player in baseball history" (beats 7-14, agent B). Same kit as
// rink1959b.js: painted canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit),
// MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments.
// No real logos: the paper, the league office and the card are invented designs.
//
//   import * as BB from '../../prototypes/ricks-look/browns1951b.js';
// ---- SETS (Groups for X.addSet) ----
//   BB.leagueOffice(T)  INDOOR: a 1951 league office: parquet floor, cream walls with green wainscot, a big oak desk at
//     z -1.25..-0.5 (top y 0.78), a framed LEAGUE OFFICE board, pennants, a clock, filing cabinets, a window. The queue
//     of players runs from the desk toward +z. marks: official (behind the desk, faces +z), deskTop, slot (the paper
//     spot at the desk's front edge), queue(i) (i-th player, faces -z), camLine (x of the side tracking line).
//   BB.playground(T)  OUTDOOR ('day'): grass, a big oak, a slide, swings (they swing), a sandbox, a see-saw, bushes, a
//     picket fence, houses beyond and a RULES board (userData.rule(k): the new line NO HIDING IN POCKETS stamps on).
//     marks: tree (trunk centre), seeker (counting spot, faces the tree = -z), slide, bush, sandbox, board.
// ---- PROPS ----
//   BB.newspaper(T, o) portrait page 0.8 x 1.06 (front +z, origin at its centre; o.headline [2 lines], o.sub, o.date).
//   BB.paper(T, o) a contract sheet 0.42 x 0.56 lying in its x-y plane (front +z): userData.set({ stamp: 'VOID' |
//     'APPROVED', k 0..1 (stamp ink), name }). o.name, o.title.
//   BB.stamper(T) a rubber stamp, origin at the pad's face, handle up +y (0.17 tall).
//   BB.bigCard(T) a giant 1951 baseball card (2.2 x 3.0 x 0.5, origin at its bottom centre, front +z): a shadow-box
//     window (marks.stand: where Eddie stands inside it, y = shelf top) and a stats back (-z):
//     userData.set({ perfect 0..1 (gold PERFECT stamp), outs 0..1 (the OUTS 0 ring) }).
//   BB.countBoard(T) a floating BALL counter (1.5 x 0.62, faces +z): userData.set({ n 0..4, k 0..1 flip, text }).
//   BB.zoneB(T) a stand-in glowing strike-zone box: userData.set({ w, h, d, y0, glow, red }).
//   BB.cakeB(T) a stand-in giant "50" cake on a trailer (long axis x, tow bar toward +x): userData.set({ lid 0..1,
//     roll (m travelled: the wheels turn) }); marks.inside (floor inside the cake), marks.top (y of the rim).
//   BB.hatProp(T, i) a thrown fan's hat. BB.qPop, BB.label, BB.inkShield.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { makeHat } from './hats.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const SERIF = (s, w = 800) => `${w} ${s}px Georgia, 'Times New Roman', serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }

function woodTex(T, base, seed, o = {}) { return cache(T, 'woodB' + base + (o.parq ? 'p' : ''), () => K.paint(T, 512, o.parq ? 512 : 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  if (o.parq) { const s = 64; for (let j = 0; j < h / s; j++) for (let i = 0; i < w / s; i++) { const vert = (i + j) % 2; x.fillStyle = sh(base, 0.86 + r() * 0.25); x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.strokeStyle = 'rgba(70,40,15,.25)'; x.lineWidth = 2;
      for (let k = 1; k < 4; k++) { x.beginPath(); if (vert) { x.moveTo(i * s + k * s / 4, j * s); x.lineTo(i * s + k * s / 4, j * s + s); } else { x.moveTo(i * s, j * s + k * s / 4); x.lineTo(i * s + s, j * s + k * s / 4); } x.stroke(); }
      hx.fillStyle = '#a0a0a0'; hx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); } return; }
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); }
  x.fillStyle = 'rgba(40,20,10,.5)'; x.fillRect(0, 0, w, 3); x.fillRect(0, h - 3, w, 3); }, { strength: 1.2 })); }
function grassTex(T) { return cache(T, 'grassB', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4), base = '#5cbf4a'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 80, [sh(base, 0.86), sh(base, 1.1), sh(base, 0.95)], 0.1, 0.2, 20, 80);
  for (let i = 0; i < 3000; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.35)' : 'rgba(30,90,30,.3)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 4, v - 5 - r() * 6); x.stroke(); hx.fillStyle = '#c0c0c0'; hx.fillRect(u, v - 4, 1.5, 5); } }, { strength: 1.0 })); }
function plasterTex(T, base) { return cache(T, 'plas' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.94), sh(base, 1.04)], 0.1, 0.2, 10, 50); }, { strength: 0.5 })); }

function mats(T) { return cache(T, 'matsB', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    parq: X(woodTex(T, '#b8834a', 3, { parq: true }), { roughness: 0.55 }), oak: X(woodTex(T, '#9a6030', 7), { roughness: 0.5 }), oakD: X(woodTex(T, '#6a3e1e', 9), { roughness: 0.55 }), plank: X(woodTex(T, '#d8a868', 11), { roughness: 0.75 }),
    wall: X(plasterTex(T, '#f1e4c6'), { roughness: 0.9 }), wains: S({ color: '#2f6a4a', roughness: 0.6 }), ceil: S({ color: '#f6efe0', roughness: 0.9 }), green: S({ color: '#2a7a3a', roughness: 0.55 }),
    grass: X(grassTex(T), { roughness: 0.95 }), sand: S({ color: '#ecd08a', roughness: 0.95 }), bark: S({ color: '#7a4a2a', roughness: 0.9 }), leaf: S({ color: '#3fa34a', roughness: 0.8 }), leafD: S({ color: '#2e8a3e', roughness: 0.8 }), leafL: S({ color: '#6ac455', roughness: 0.8 }),
    red: S({ color: '#e0322a', roughness: 0.45 }), redD: S({ color: '#a8221e', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), blue: S({ color: '#2a68d0', roughness: 0.45 }), orange: S({ color: '#ff7a1a', roughness: 0.45 }),
    white: S({ color: '#f8f6f0', roughness: 0.5 }), cream: S({ color: '#f4ead0', roughness: 0.6 }), brown: S({ color: '#5a3418', roughness: 0.55 }), steel: S({ color: '#9aa4b2', roughness: 0.35, metalness: 0.6 }), black: S({ color: '#1e1e24', roughness: 0.4 }),
    grey: S({ color: '#8a929e', roughness: 0.6 }), filing: S({ color: '#6f7f68', roughness: 0.45, metalness: 0.2 }), glassW: S({ color: '#cfe8ff', roughness: 0.1, emissive: '#bcdcff', emissiveIntensity: 0.6 }),
    rubber: S({ color: '#c8262a', roughness: 0.8 }), brass: S({ color: '#d8a83a', roughness: 0.3, metalness: 0.7 }), lamp: new T.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }),
    icing: S({ color: '#fff6fa', roughness: 0.35 }), pink: S({ color: '#ff8ab4', roughness: 0.4 }), blueI: S({ color: '#7ac8ff', roughness: 0.4 }), tyre: S({ color: '#26262c', roughness: 0.85 }),
    house: [S({ color: '#e8d2a8', roughness: 0.8 }), S({ color: '#c8e0f0', roughness: 0.8 }), S({ color: '#f0c0a8', roughness: 0.8 }), S({ color: '#f4f0e4', roughness: 0.8 })], roof: S({ color: '#8a3a2a', roughness: 0.7 }), roofB: S({ color: '#4a5a7a', roughness: 0.7 }),
  };
  M.lamp.userData.noTone = true; return M; }); }
export const MATS = mats;

// ================================================================= NEWSPAPER =========================================
function halftone(x, x0, y0, w, h, draw) { x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip(); x.fillStyle = '#d8d2c2'; x.fillRect(x0, y0, w, h);
  const g = document.createElement('canvas'); g.width = w; g.height = h; const gx = g.getContext('2d'); gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h); draw(gx, w, h);
  const d = gx.getImageData(0, 0, w, h).data, st = 7; x.fillStyle = '#2a2622';
  for (let j = 0; j < h; j += st) for (let i = (j / st) % 2 ? st / 2 : 0; i < w; i += st) { const v = 1 - d[(j * w + i) * 4] / 255; if (v > 0.03) { x.beginPath(); x.arc(x0 + i, y0 + j, st * 0.62 * Math.sqrt(v), 0, TAU); x.fill(); } }
  x.strokeStyle = '#2a2622'; x.lineWidth = 4; x.strokeRect(x0, y0, w, h); x.restore(); }
function textLines(x, x0, y0, w, h, r, lh = 14) { x.fillStyle = 'rgba(40,36,32,.55)'; for (let y = y0; y < y0 + h; y += lh) { const L = y + lh >= y0 + h ? w * (0.3 + r() * 0.4) : w * (0.88 + r() * 0.12); x.fillRect(x0, y, L, lh * 0.42); } }
export function newspaper(T, o = {}) { const g = new T.Group(); g.name = 'newspaper'; const W = 0.8, H = 1.06;
  const front = canvasTex(T, 840, 1112, (x, w, h) => { const r = K.rng(o.seed ?? 3); x.fillStyle = '#f2ead6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(150,120,70,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 20 + r() * 80, 2 + r() * 6); }
    stencil(x, o.mast || 'THE ST. LOUIS EVENING STAR', w / 2, 70, 64, '#1e1a18', { font: SERIF(64, 900), max: w - 60 });
    x.fillStyle = '#1e1a18'; x.fillRect(30, 112, w - 60, 6); x.fillRect(30, 152, w - 60, 3);
    stencil(x, o.date || 'MONDAY, AUGUST 20, 1951', 40, 134, 26, '#1e1a18', { align: 'left', font: SERIF(26, 700) }); stencil(x, 'FINAL  5c', w - 40, 134, 26, '#1e1a18', { align: 'right', font: SERIF(26, 700) });
    const hl = o.headline || ['LEAGUE BANS', 'LITTLE BATTER'];
    hl.forEach((l, i) => stencil(x, l, w / 2, 230 + i * 118, 118, '#120e0c', { font: FONT(118, 800), max: w - 50 }));
    x.fillRect(30, 230 + hl.length * 118 - 40, w - 60, 4);
    stencil(x, o.sub || "Gaedel's contract cancelled the very next day", w / 2, 230 + hl.length * 118 + 2, 34, '#1e1a18', { font: SERIF(34, 700), max: w - 70 });
    // the photo: a tiny batter crouched at the plate, the catcher and the umpire behind him (a halftone cut)
    const py = 230 + hl.length * 118 + 40, ph = 400;
    halftone(x, 40, py, 470, ph, (q, pw, phh) => { const grd = q.createLinearGradient(0, 0, 0, phh); grd.addColorStop(0, '#9a9a9a'); grd.addColorStop(0.55, '#d8d8d8'); grd.addColorStop(1, '#6a6a6a'); q.fillStyle = grd; q.fillRect(0, 0, pw, phh);
      q.fillStyle = '#5a5a5a'; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc(i * 13, 120 + Math.sin(i) * 8, 9, 0, TAU); q.fill(); }
      const fig = (cx, base, s, crouch) => { q.fillStyle = '#1a1a1a'; q.beginPath(); q.ellipse(cx, base - 150 * s, 24 * s, 26 * s, 0, 0, TAU); q.fill(); q.beginPath(); q.roundRect(cx - 34 * s, base - 125 * s, 68 * s, crouch ? 70 * s : 90 * s, 14 * s); q.fill(); q.fillRect(cx - 26 * s, base - (crouch ? 60 : 40) * s, 18 * s, (crouch ? 60 : 40) * s); q.fillRect(cx + 8 * s, base - (crouch ? 60 : 40) * s, 18 * s, (crouch ? 60 : 40) * s); };
      fig(150, 330, 0.95, true); q.strokeStyle = '#1a1a1a'; q.lineWidth = 6; q.beginPath(); q.moveTo(178, 230); q.lineTo(215, 160); q.stroke();
      fig(310, 330, 1.25, true); fig(400, 330, 1.45, false); q.fillStyle = '#f8f8f8'; q.beginPath(); q.ellipse(240, 340, 60, 10, 0, 0, TAU); q.fill(); });
    stencil(x, 'At bat: 3 ft 7 in.', 275, py + ph + 24, 24, '#1e1a18', { font: SERIF(24, 700) });
    textLines(x, 540, py, w - 580, ph + 30, r); textLines(x, 40, py + ph + 52, 220, h - py - ph - 90, r); textLines(x, 290, py + ph + 52, 220, h - py - ph - 90, r); textLines(x, 540, py + ph + 52, w - 580, h - py - ph - 90, r);
    x.strokeStyle = 'rgba(40,36,32,.6)'; x.lineWidth = 2; for (const cx of [275, 525]) { x.beginPath(); x.moveTo(cx, py + ph + 44); x.lineTo(cx, h - 30); x.stroke(); }
    x.strokeStyle = '#1e1a18'; x.lineWidth = 3; x.strokeRect(14, 14, w - 28, h - 28); });
  const back = canvasTex(T, 420, 556, (x, w, h) => { const r = K.rng(8); x.fillStyle = '#ece2cc'; x.fillRect(0, 0, w, h); textLines(x, 20, 20, 180, h - 40, r, 9); textLines(x, 220, 20, 180, h * 0.45, r, 9); x.fillStyle = '#c8bca0'; x.fillRect(220, h * 0.5, 180, h * 0.45 - 20); stencil(x, 'ACE COLA', 310, h * 0.72, 34, '#8a2a20'); });
  const mf = new T.MeshStandardMaterial({ map: front, roughness: 0.92 }), mb = new T.MeshStandardMaterial({ map: back, roughness: 0.92 });
  const pf = new T.Mesh(new T.PlaneGeometry(W, H), mf); pf.position.z = 0.002; const pb = new T.Mesh(new T.PlaneGeometry(W, H), mb); pb.rotation.y = Math.PI; pb.position.z = -0.002;
  for (const p of [pf, pb]) { p.userData.inkClass = 'hidden'; p.userData.noCheck = true; p.userData.keep = true; p.castShadow = true; g.add(p); }
  g.userData.size = [W, H]; return g; }

// ================================================================= CONTRACT / STAMPS ==================================
function stampMark(x, cx, cy, text, color, size, rot, k) { if (k <= 0) return; x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = k; const s = 1 + 0.5 * (1 - k);
  x.scale(s, s); x.font = FONT(size); const tw = x.measureText(text).width; x.strokeStyle = color; x.lineWidth = size * 0.12; x.beginPath(); x.roundRect(-tw / 2 - size * 0.3, -size * 0.72, tw + size * 0.6, size * 1.44, size * 0.18); x.stroke();
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, size * 0.05);
  x.globalCompositeOperation = 'destination-out'; const r = K.rng(text.length * 7 + 3); for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; x.beginPath(); x.arc((r() - 0.5) * (tw + size * 0.6), (r() - 0.5) * size * 1.44, 1 + r() * size * 0.05, 0, TAU); x.fill(); } x.restore(); }
export function paper(T, o = {}) { const g = new T.Group(); g.name = 'contract'; const W = o.w ?? 0.42, H = o.h ?? 0.56;
  const tex = canvasTex(T, 600, 800, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const kk = [q.stamp, Math.round(clamp(q.k ?? 0) * 20), q.name].join('|'); if (kk === key) return; key = kk; const w = 600, h = 800, r = K.rng(5);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = o.color || '#fbf6e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a3a'; x.lineWidth = 6; x.strokeRect(18, 18, w - 36, h - 36); x.lineWidth = 2; x.strokeRect(30, 30, w - 60, h - 60);
    stencil(x, o.title || "PLAYER'S CONTRACT", w / 2, 92, 46, '#2a1e14', { font: SERIF(46, 900), max: w - 90 }); stencil(x, o.club || 'ST. LOUIS BASEBALL CLUB', w / 2, 146, 28, '#5a3418', { font: SERIF(28, 700) });
    x.fillStyle = '#2a1e14'; x.fillRect(70, 176, w - 140, 3);
    stencil(x, 'PLAYER:', 74, 236, 28, '#2a1e14', { align: 'left', font: SERIF(28, 700) }); stencil(x, q.name ?? o.name ?? 'EDWARD GAEDEL', 210, 236, 40, '#1a2a6a', { align: 'left', font: FONT(40, 800), max: w - 260 });
    x.fillStyle = 'rgba(40,30,20,.5)'; for (let y = 290; y < 560; y += 26) x.fillRect(74, y, (w - 148) * (y > 530 ? 0.5 : 0.9 + r() * 0.1), 8);
    x.strokeStyle = '#2a1e14'; x.lineWidth = 2; for (const sx of [74, 330]) { x.beginPath(); x.moveTo(sx, 680); x.lineTo(sx + 196, 680); x.stroke(); }
    stencil(x, 'PLAYER', 172, 704, 20, '#2a1e14', { font: SERIF(20, 700) }); stencil(x, 'CLUB', 428, 704, 20, '#2a1e14', { font: SERIF(20, 700) });
    x.strokeStyle = '#1a2a6a'; x.lineWidth = 4; for (const sx of [80, 336]) { x.beginPath(); x.moveTo(sx, 668); for (let i = 1; i <= 12; i++) x.lineTo(sx + i * 15, 668 - Math.sin(i * 1.9 + sx) * 16 - (i % 3) * 3); x.stroke(); }
    if (q.stamp === 'VOID') stampMark(x, w / 2, 430, 'VOID', '#d8261c', 150, -0.32, clamp(q.k ?? 0));
    if (q.stamp === 'APPROVED') stampMark(x, w / 2, 470, 'APPROVED', '#1f8a3a', 92, -0.22, clamp(q.k ?? 0));
    tex.needsUpdate = true; };
  draw({}); const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.userData.keep = true; m.castShadow = true; g.add(m);
  g.userData.set = draw; g.userData.size = [W, H]; return g; }
export function stamper(T) { const M = mats(T), g = new T.Group(); g.name = 'stamper'; const k = makeKit(T, g);
  k.box(0.1, 0.012, 0.07, M.rubber, 0, 0.006, 0, { r: 0.002 }); k.box(0.11, 0.035, 0.08, M.oak, 0, 0.03, 0, { r: 0.006 }); k.cyl(0.012, 0.016, 0.08, M.oakD, 0, 0.087, 0, { seg: 10 }); k.sph(0.03, M.redD, 0, 0.14, 0, { seg: 14 });
  noCheck(g); return g; }

// ================================================================= BIG CARD ==========================================
export function bigCard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'bigCard'; const k = makeKit(T, g), W = 2.2, H = 3.0, D = 0.5, SIDE = 0.2, TOP = 0.26, BOT = 0.66;
  const ft = canvasTex(T, 880, 1200, (x, w, h) => { const s = w / W; x.fillStyle = '#f6ecd2'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#5a3418'; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18); x.fillRect(0, 0, 18, h); x.fillRect(w - 18, 0, 18, h);
    x.fillStyle = '#ff7a1a'; x.fillRect(30, 30, w - 60, 10); x.fillRect(30, h - 40, w - 60, 10);
    // nameplate (bottom band) and team banner
    const by = h - BOT * s; x.fillStyle = '#5a3418'; x.beginPath(); x.roundRect(50, by + 22, w - 100, BOT * s - 80, 24); x.fill();
    stencil(x, o.name || 'EDDIE GAEDEL', w / 2, by + 94, 92, '#ffffff', { max: w - 160 }); stencil(x, o.role || 'ST. LOUIS  \u2022  NO. 1/8  \u2022  1951', w / 2, by + 178, 42, '#ffc81c', { max: w - 160 });
    stencil(x, '\u2605', 90, 64, 52, '#ff7a1a'); stencil(x, '\u2605', w - 90, 64, 52, '#ff7a1a'); stencil(x, o.top || 'BASEBALL STARS', w / 2, 64, 44, '#5a3418');
  });
  ft.flipY = true;
  const shape = new T.Shape(); shape.moveTo(-W / 2, 0); shape.lineTo(W / 2, 0); shape.lineTo(W / 2, H); shape.lineTo(-W / 2, H); shape.closePath();
  const hole = new T.Path(); hole.moveTo(-W / 2 + SIDE, BOT); hole.lineTo(-W / 2 + SIDE, H - TOP); hole.lineTo(W / 2 - SIDE, H - TOP); hole.lineTo(W / 2 - SIDE, BOT); hole.closePath(); shape.holes.push(hole);
  const fg = new T.ShapeGeometry(shape, 2); { const p = fg.attributes.position, uv = fg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, p.getY(i) / H); }
  const front = new T.Mesh(fg, new T.MeshStandardMaterial({ map: ft, roughness: 0.55 })); front.position.z = D / 2 + 0.002; front.userData.inkClass = 'hidden'; g.add(front);
  // the frame's depth: inner reveal walls and the outer edge band
  k.box(W, D, 0.02, M.brown, 0, 0, 0, { r: 0, rot: [Math.PI / 2, 0, 0], cast: false }).position.set(0, 0.01, 0); k.box(W, 0.02, D, M.brown, 0, H - 0.01, 0, { r: 0 });
  for (const sx of [-1, 1]) k.box(0.02, H, D, M.brown, sx * (W / 2 - 0.01), H / 2, 0, { r: 0 });
  k.box(W - 2 * SIDE, 0.04, D - 0.05, M.cream, 0, BOT - 0.02, 0.0, { r: 0 }); k.box(W - 2 * SIDE, 0.02, D - 0.05, M.cream, 0, H - TOP + 0.01, 0, { r: 0 });
  for (const sx of [-1, 1]) k.box(0.02, H - TOP - BOT, D - 0.05, M.cream, sx * (W / 2 - SIDE + 0.01), (H - TOP + BOT) / 2, 0, { r: 0 });
  k.box(W - 0.04, BOT - 0.04, D - 0.06, M.cream, 0, BOT / 2, 0, { r: 0 }); k.box(W - 0.04, TOP - 0.03, D - 0.06, M.cream, 0, H - TOP / 2, 0, { r: 0 });
  // the window's backdrop: a sunny sky over a ballpark wall
  const bt = canvasTex(T, 700, 820, (x, w, h) => { const grd = x.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#3a8ae8'); grd.addColorStop(0.62, '#9ad0ff'); grd.addColorStop(0.62, '#2f7a3a'); grd.addColorStop(1, '#4aa04a'); x.fillStyle = grd; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,255,255,.9)'; const cx = 80 + i * 150, cy = 120 + (i % 2) * 70; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(cx + j * 26, cy - (j % 2) * 14, 30, 0, TAU); x.fill(); } }
    x.fillStyle = '#1f5a2a'; x.fillRect(0, h * 0.5, w, h * 0.12); for (let i = 0; i < 30; i++) { x.fillStyle = ['#e8d0a0', '#d8302a', '#ffffff', '#1f3a8a'][i % 4]; x.beginPath(); x.arc(i * 24 + 10, h * 0.5 + 6, 8, 0, TAU); x.fill(); }
    // sun rays
    x.globalAlpha = 0.15; x.fillStyle = '#fff6c0'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(w / 2, h * 0.35); x.arc(w / 2, h * 0.35, w, i * TAU / 12, i * TAU / 12 + 0.18); x.fill(); } x.globalAlpha = 1; });
  const bd = new T.Mesh(new T.PlaneGeometry(W - 2 * SIDE, H - TOP - BOT), new T.MeshStandardMaterial({ map: bt, roughness: 0.8 })); bd.position.set(0, (H - TOP + BOT) / 2, -D / 2 + 0.035); bd.userData.inkClass = 'hidden'; g.add(bd);
  // the back: stats (redrawn on change)
  const back = canvasTex(T, 880, 1200, () => {}), bx = back.image.getContext('2d'); let key = '';
  const drawBack = (q) => { const kk = [Math.round(clamp(q.perfect ?? 0) * 24), Math.round(clamp(q.outs ?? 0) * 24)].join('|'); if (kk === key) return; key = kk; const x = bx, w = 880, h = 1200;
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#e9d6ac'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a3418'; x.fillRect(0, 0, w, 20); x.fillRect(0, h - 20, w, 20); x.fillRect(0, 0, 20, h); x.fillRect(w - 20, 0, 20, h);
    x.fillStyle = '#ff7a1a'; x.beginPath(); x.roundRect(50, 50, w - 100, 190, 24); x.fill(); stencil(x, 'EDDIE GAEDEL', w / 2, 118, 92, '#ffffff', { max: w - 150 }); stencil(x, 'HEIGHT 3 FT 7 IN  \u2022  BATS RIGHT', w / 2, 200, 36, '#3a1e0c');
    stencil(x, 'CAREER RECORD', w / 2, 316, 56, '#5a3418'); x.fillStyle = '#5a3418'; x.fillRect(80, 356, w - 160, 6);
    const rows = [['GAMES', '1'], ['TIMES AT BAT', '1'], ['WALKS', '1'], ['OUTS', '0'], ['ON BASE', '100%']];
    rows.forEach(([a, b], i) => { const y = 430 + i * 104; x.fillStyle = i % 2 ? 'rgba(90,52,24,.08)' : 'rgba(255,255,255,.35)'; x.fillRect(80, y - 48, w - 160, 96);
      stencil(x, a, 110, y, 54, '#2a1e14', { align: 'left' }); stencil(x, b, w - 110, y, 72, b === '0' ? '#d8261c' : '#2a1e14', { align: 'right' }); });
    const ok = clamp(q.outs ?? 0); if (ok > 0) { x.save(); x.strokeStyle = '#d8261c'; x.lineWidth = 12; x.beginPath(); x.ellipse(w - 132, 430 + 3 * 104, 70, 56, -0.1, -Math.PI / 2, -Math.PI / 2 + TAU * ok); x.stroke(); x.restore(); }
    const pk = clamp(q.perfect ?? 0); if (pk > 0) { x.save(); x.translate(w / 2, 1010); x.rotate(-0.12); x.globalAlpha = Math.min(1, pk * 1.4); const s = 1 + 0.8 * (1 - pk); x.scale(s, s);
      x.fillStyle = '#ffc81c'; x.strokeStyle = '#8a5a10'; x.lineWidth = 12; x.beginPath(); x.roundRect(-330, -95, 660, 190, 30); x.fill(); x.stroke(); stencil(x, 'PERFECT', 0, 8, 150, '#8a2a10', { max: 600 }); x.restore(); }
    back.needsUpdate = true; };
  drawBack({});
  const bk = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: back, roughness: 0.6 })); bk.rotation.y = Math.PI; bk.position.set(0, H / 2, -D / 2 - 0.002); bk.userData.inkClass = 'hidden'; g.add(bk);
  noCheck(g); keepAll(g);
  g.userData = { set: drawBack, marks: { stand: new T.Vector3(0, BOT, 0.02) }, size: [W, H, D] }; return g; }

// ================================================================= BALL COUNTER / ZONE ================================
export function countBoard(T) { const g = new T.Group(); g.name = 'countBoard'; const W = 1.5, H = 0.62;
  const tex = canvasTex(T, 750, 310, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const n = q.n ?? 0, kk = [n, Math.round(clamp(q.k ?? 1) * 12), q.text || ''].join('|'); if (kk === key) return; key = kk; const w = 750, h = 310;
    x.clearRect(0, 0, w, h); x.fillStyle = '#17121c'; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 46); x.fill(); x.fillStyle = '#1f3a8a'; x.beginPath(); x.roundRect(20, 20, w - 40, h - 40, 36); x.fill();
    const kq = clamp(q.k ?? 1), s = 1 + 0.25 * Math.sin(Math.PI * kq) ; x.save(); x.translate(250, 128); x.scale(s, s); stencil(x, q.text || 'BALL', 0, 0, 118, '#ffffff', { stroke: '#17121c', sw: 18 }); x.restore();
    x.save(); x.translate(560, 128); x.scale(s, s); stencil(x, String(n), 0, 0, 150, '#ffd23a', { stroke: '#17121c', sw: 20 }); x.restore();
    for (let i = 0; i < 4; i++) { const on = i < n - 1 || (i === n - 1 && kq > 0.3); x.fillStyle = on ? '#4af07a' : '#0e1a3a'; x.strokeStyle = '#17121c'; x.lineWidth = 8; x.beginPath(); x.arc(205 + i * 112, 240, 30, 0, TAU); x.fill(); x.stroke(); }
    tex.needsUpdate = true; };
  draw({ n: 0 }); const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthTest: false })); m.renderOrder = 8; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; m.userData.noFit = true; g.add(m);
  g.userData.set = draw; g.userData.mesh = m; return g; }
export function zoneB(T) { const g = new T.Group(); g.name = 'zoneB'; const fill = new T.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, side: T.DoubleSide }), edge = new T.MeshBasicMaterial({ color: '#fff08a', toneMapped: false, transparent: true });
  const box = new T.Mesh(new T.BoxGeometry(1, 1, 1), fill); g.add(box); const E = []; for (let i = 0; i < 12; i++) { const e = new T.Mesh(new T.BoxGeometry(1, 1, 1), edge); g.add(e); E.push(e); }
  g.traverse(o => { o.userData.inkClass = 'hidden'; o.userData.noCheck = true; o.userData.noFit = true; o.castShadow = false; o.renderOrder = 7; });
  g.userData.set = (q) => { const w = q.w ?? 0.43, h = Math.max(0.004, q.h ?? 0.6), d = q.d ?? 0.43, y0 = q.y0 ?? 0.5, gl = q.glow ?? 1, th = q.th ?? 0.014;
    box.scale.set(w, h, d); box.position.set(0, y0 + h / 2, 0); fill.opacity = 0.22 * gl; fill.color.set(q.red ? '#ff5a3a' : '#ffe14a'); edge.opacity = gl; edge.color.set(q.red ? '#ff8a6a' : '#fff08a');
    let i = 0; for (const sy of [0, 1]) for (const sz of [-1, 1]) { const e = E[i++]; e.scale.set(w + th, th, th); e.position.set(0, y0 + sy * h, sz * d / 2); }
    for (const sy of [0, 1]) for (const sx of [-1, 1]) { const e = E[i++]; e.scale.set(th, th, d + th); e.position.set(sx * w / 2, y0 + sy * h, 0); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const e = E[i++]; e.scale.set(th, h, th); e.position.set(sx * w / 2, y0 + h / 2, sz * d / 2); } };
  g.userData.set({}); return g; }

// ================================================================= CAKE STAND-IN =====================================
export function cakeB(T) { const M = mats(T), g = new T.Group(); g.name = 'cakeB'; const k = makeKit(T, g), BED = 0.62;
  k.box(2.6, 0.16, 1.7, M.oak, 0, BED - 0.08, 0, { r: 0.02 }); k.box(2.7, 0.08, 1.8, M.red, 0, BED - 0.2, 0, { r: 0.02 }); k.box(1.4, 0.06, 0.08, M.steel, 1.95, 0.42, 0, { r: 0.01 }); k.sph(0.06, M.steel, 2.65, 0.42, 0);
  const wheels = []; for (const sx of [-0.8, 0.8]) for (const sz of [-1, 1]) { const w = new T.Group(); w.position.set(sx, 0.3, sz * 0.92); g.add(w); const wk = makeKit(T, w); wk.cyl(0.3, 0.3, 0.16, M.tyre, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 20 }); wk.cyl(0.16, 0.16, 0.18, M.white, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 12 }); wk.box(0.05, 0.36, 0.19, M.red, 0, 0, 0, { r: 0 }); keepAll(w); wheels.push(w); }
  const icingDS = new T.MeshStandardMaterial({ color: '#fff6fa', roughness: 0.35, side: T.DoubleSide });
  const tier = (r0, r1, y, h, col, rIn) => { k.mesh(new T.CylinderGeometry(r1, r0, h, 40, 1, true), icingDS, 0, y + h / 2, 0, {});
    const ring = new T.Mesh(new T.RingGeometry(rIn, r1, 40), icingDS); ring.rotation.x = -Math.PI / 2; ring.position.y = y + h; g.add(ring);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; k.sph(0.07, col, Math.cos(a) * r1, y + h - 0.02, Math.sin(a) * r1, { seg: 8 }); k.sph(0.06, i % 2 ? M.pink : M.blueI, Math.cos(a) * r0, y + 0.04, Math.sin(a) * r0, { seg: 8 }); } };
  tier(0.98, 0.96, BED, 0.72, M.pink, 0.82); tier(0.84, 0.82, BED + 0.72, 0.62, M.blueI, 0.7); tier(0.72, 0.7, BED + 1.34, 0.5, M.pink, 0.66);
  const TOPY = BED + 1.84;
  const lid = new T.Group(); lid.position.y = TOPY; g.add(lid); const lk = makeKit(T, lid); lk.cyl(0.72, 0.72, 0.08, M.icing, 0, 0.04, 0, { seg: 40 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; lk.cyl(0.025, 0.025, 0.26, i % 2 ? M.blueI : M.pink, Math.cos(a) * 0.4, 0.21, Math.sin(a) * 0.4, { seg: 8 }); lk.sph(0.035, M.yellow, Math.cos(a) * 0.4, 0.37, Math.sin(a) * 0.4, { seg: 8 }); }
  keepAll(lid);
  // "50" on the front (+z) and back
  const t50 = cache(T, 'cake50', () => canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); stencil(x, '50', w / 2, h / 2, 230, '#ff5a8a', { stroke: '#ffffff', sw: 26 }); }));
  for (const sz of [1, -1]) { const p = new T.Mesh(new T.PlaneGeometry(0.9, 0.45), new T.MeshBasicMaterial({ map: t50, transparent: true, alphaTest: 0.3, toneMapped: false })); p.position.set(0, BED + 0.38, sz * 0.985); if (sz < 0) p.rotation.y = Math.PI; p.userData.inkClass = 'hidden'; g.add(p); }
  noCheck(g);
  g.userData = { marks: { inside: new T.Vector3(0, BED, 0), top: TOPY, bed: BED }, lid, set(q = {}) { const l = clamp(q.lid ?? 0);
    lid.position.set(1.7 * l, lerp(TOPY, 0.045, l * l) + 1.1 * Math.sin(Math.PI * l), 0.35 * l); lid.rotation.set(0, 0, -TAU * l);
    const rl = q.roll ?? 0; wheels.forEach(w => (w.rotation.z = -rl / 0.3)); } };
  return g; }

// ================================================================= HATS ==============================================
export function hatProp(T, i = 0) { const kinds = ['flatcap', 'bowler', 'homburg', 'flatcap', 'bowler'], cols = ['#6a5a4a', '#2a2226', '#8a6a4a', '#3a4a6a', '#5a3a2a'];
  const g = new T.Group(); const h = makeHat(T, kinds[i % kinds.length], { color: cols[i % cols.length], hatC: cols[i % cols.length] }); h.scale.setScalar(1.0); g.add(h); noCheck(g); g.userData.inkClass = 'hidden'; return g; }

// ================================================================= LEAGUE OFFICE =====================================
const LIGHT_OFFICE = { tone: { lit: [1.6, 1.5, 1.34], shade: [0.6, 0.56, 0.66], lift: [0.03, 0.025, 0.03], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff4e0', '#b8a890', 1.4], sun: ['#fff0d0', 2.4], fill: 0.6, lamps: 1, envI: 0.35, fog: ['#e8dcc4', 30, 120], exp: 0.7 } };
export const LIGHTS = { office: LIGHT_OFFICE };
export function leagueOffice(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'leagueOffice'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 21), lamps = [], skip = [];
  const X0 = -3.4, X1 = 4.4, Z0 = -3.0, Z1 = 10, HH = 3.5;
  k.box(X1 - X0, 0.1, Z1 - Z0, M.parq, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false, uv: [1.2, 1.2] });
  k.box(X1 - X0, 0.1, Z1 - Z0, M.ceil, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  const wallZ = (z, x0, x1) => { k.box(x1 - x0, HH, 0.16, M.wall, (x0 + x1) / 2, HH / 2, z, { r: 0, cast: false }); k.box(x1 - x0, 1.0, 0.04, M.wains, (x0 + x1) / 2, 0.5, z + Math.sign(-z) * 0.1, { r: 0.005 }); k.box(x1 - x0, 0.06, 0.08, M.oakD, (x0 + x1) / 2, 1.02, z + Math.sign(-z) * 0.12, { r: 0.01 }); };
  const wallX = (x, z0, z1) => { k.box(0.16, HH, z1 - z0, M.wall, x, HH / 2, (z0 + z1) / 2, { r: 0, cast: false }); k.box(0.04, 1.0, z1 - z0, M.wains, x - Math.sign(x) * 0.1, 0.5, (z0 + z1) / 2, { r: 0.005 }); k.box(0.08, 0.06, z1 - z0, M.oakD, x - Math.sign(x) * 0.12, 1.02, (z0 + z1) / 2, { r: 0.01 }); };
  wallZ(Z0, X0, X1); wallZ(Z1, X0, X1); wallX(X0, Z0, Z1); wallX(X1, Z0, Z1);
  // the desk (top y 0.78, z -1.25 .. -0.5, x -1.0 .. 1.0) with drawers, in-trays, an ink pad, a lamp and a nameplate
  { k.box(2.1, 0.06, 0.8, M.oak, 0, 0.75, -0.88, { r: 0.015 }); k.box(2.0, 0.66, 0.06, M.oakD, 0, 0.39, -0.5, { r: 0.01 }); for (const sx of [-1, 1]) k.box(0.5, 0.7, 0.74, M.oakD, sx * 0.72, 0.36, -0.88, { r: 0.012 });
    for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) k.box(0.4, 0.17, 0.02, M.oak, sx * 0.72, 0.15 + j * 0.21, -0.49, { r: 0.008 });
    for (const sx of [-1, 1]) { k.box(0.42, 0.06, 0.32, M.brass, sx * 0.72, 0.81, -1.0, { r: 0.006 }); for (let i = 0; i < 6; i++) k.box(0.36, 0.008, 0.26, M.cream, sx * 0.72 + (r() - 0.5) * 0.02, 0.83 + i * 0.01, -1.0, { r: 0, ink: 'none' }); }
    k.box(0.16, 0.025, 0.11, M.black, -0.32, 0.79, -0.72, { r: 0.005 }); k.box(0.13, 0.01, 0.08, M.rubber, -0.32, 0.803, -0.72, { r: 0.002, ink: 'none' });
    const lp = k.group(0.55, 0.78, -1.1, 0); k.cyl(0.08, 0.1, 0.03, M.brass, 0, 0.015, 0, { p: lp }); k.cyl(0.012, 0.012, 0.36, M.brass, 0, 0.2, 0, { p: lp }); k.cyl(0.05, 0.14, 0.12, M.green, 0, 0.4, 0.02, { p: lp, open: true }); const b = k.sph(0.04, M.lamp, 0, 0.37, 0.02, { p: lp }); b.userData.noCheck = true;
    const np = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#2a1e14'; x.fillRect(0, 0, w, h); stencil(x, 'LEAGUE OFFICIAL', w / 2, h / 2 + 2, 52, '#ffd060'); });
    const pl = new T.Mesh(new T.PlaneGeometry(0.5, 0.095), new T.MeshStandardMaterial({ map: np, roughness: 0.4 })); pl.position.set(0, 0.6, -0.465); pl.userData.inkClass = 'hidden'; root.add(pl); }
  // back wall: the big LEAGUE OFFICE board, pennants, a clock, a framed photo; a flag stand; filing cabinets
  { const bt = canvasTex(T, 1400, 360, (x, w, h) => { x.fillStyle = '#1f3a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b04a'; x.lineWidth = 14; x.strokeRect(16, 16, w - 32, h - 32); stencil(x, 'THE LEAGUE OFFICE', w / 2, h * 0.42, 140, '#ffd060', { max: w - 80 }); stencil(x, 'ALL NEW PLAYERS MUST BE APPROVED', w / 2, h * 0.78, 58, '#f4ead0', { max: w - 100 }); });
    const bd = new T.Mesh(new T.PlaneGeometry(3.6, 0.93), new T.MeshStandardMaterial({ map: bt, roughness: 0.5 })); bd.position.set(0, 2.55, Z0 + 0.1); bd.userData.inkClass = 'hidden'; root.add(bd); k.box(3.75, 1.06, 0.06, M.oakD, 0, 2.55, Z0 + 0.07, { r: 0.01 });
    const PN = [['HAWKS', '#d8302a'], ['COMETS', '#1f3a8a'], ['MINERS', '#2a7a3a'], ['GULLS', '#1f6ad0'], ['BARONS', '#6a2a8a'], ['FOXES', '#ff7a1a'], ['BEARS', '#5a3418'], ['OWLS', '#17121c']];
    PN.forEach(([n, c], i) => { const t = cache(T, 'pn' + n, () => canvasTex(T, 384, 128, (x, w, h) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h / 2); x.lineTo(0, h); x.closePath(); x.fill(); stencil(x, n, w * 0.36, h / 2, 40, '#ffffff', { max: w * 0.6 }); }));
      const p = new T.Mesh(new T.PlaneGeometry(0.9, 0.3), new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.8, side: T.DoubleSide })); const side = i < 4 ? -1 : 1, j = i % 4;
      p.position.set(side * (2.15 + (j % 2) * 0.0) + (side < 0 ? -0.1 : 0.1), 2.95 - j * 0.42, Z0 + 0.1); p.rotation.z = -0.08 * side; p.userData.inkClass = 'hidden'; root.add(p); });
    const ck = k.group(3.2, 2.7, Z0 + 0.1, 0); k.cyl(0.26, 0.26, 0.06, M.brown, 0, 0, 0.03, { p: ck, rot: [Math.PI / 2, 0, 0], seg: 28 }); const ct = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * 116, 128 - Math.cos(a) * 116); x.stroke(); } x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 60); x.moveTo(128, 128); x.lineTo(180, 128); x.stroke(); });
    const cf = new T.Mesh(new T.CircleGeometry(0.23, 28), new T.MeshStandardMaterial({ map: ct, roughness: 0.5 })); cf.position.set(0, 0, 0.065); ck.add(cf); cf.userData.inkClass = 'hidden';
    for (const x of [-3.0, -2.45]) { k.box(0.5, 1.35, 0.6, M.filing, x, 0.675, Z0 + 0.42, { r: 0.02 }); for (let j = 0; j < 3; j++) { k.box(0.42, 0.36, 0.02, M.filing, x, 0.25 + j * 0.42, Z0 + 0.73, { r: 0.01 }); k.box(0.12, 0.03, 0.03, M.brass, x, 0.36 + j * 0.42, Z0 + 0.75, { r: 0.005 }); } }
    for (let i = 0; i < 4; i++) k.box(0.32, 0.03, 0.24, M.cream, -2.72 + (r() - 0.5) * 0.3, 1.37 + i * 0.03, Z0 + 0.42, { r: 0, ink: 'none' }); }
  // left wall: tall windows (bright panes), radiators; right side: a bench and coat stand along the queue
  for (const z of [0.6, 4.2, 7.8]) { k.box(0.06, 1.9, 1.5, M.glassW, X0 + 0.1, 1.95, z, { r: 0, cast: false, ink: 'none' }); k.box(0.12, 2.06, 1.66, M.white, X0 + 0.08, 1.95, z, { r: 0.01, cast: false }); k.box(0.1, 0.06, 1.5, M.white, X0 + 0.14, 1.95, z, { r: 0 }); k.box(0.1, 1.9, 0.06, M.white, X0 + 0.14, 1.95, z, { r: 0 });
    k.box(0.18, 0.6, 1.2, M.grey, X0 + 0.22, 0.42, z, { r: 0.04 }); }
  for (const z of [2.4, 6.0]) { k.box(0.42, 0.06, 1.8, M.oak, X1 - 0.4, 0.46, z, { r: 0.01 }); for (const dz of [-0.8, 0.8]) k.box(0.36, 0.44, 0.06, M.oakD, X1 - 0.4, 0.22, z + dz, { r: 0.005 }); }
  // ceiling globes
  for (const z of [-0.5, 3.5, 7.5]) { const g = k.group(0.2, HH - 0.6, z, 0); k.cyl(0.01, 0.01, 0.6, M.black, 0, 0.3, 0, { p: g, seg: 4, ink: 'none', cast: false }); const b = k.sph(0.22, M.lamp, 0, 0, 0, { p: g, cast: false }); b.userData.noCheck = true;
    const L = new T.PointLight('#fff0d0', 0, 14, 1.2); L.position.set(0.2, HH - 0.8, z); L.userData.k = 6; root.add(L); lamps.push(L); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(LIGHT_OFFICE));
  const marks = { official: V(0, 0, -1.62), deskTop: V(0, 0.78, -0.88), slot: V(0, 0.785, -0.66), queue: (i) => V((i % 2 ? 0.07 : -0.05) + (i > 0 ? 0.05 * Math.sin(i * 1.7) : 0), 0, -0.12 + i * 0.92), camLine: 2.6 };
  root.userData = { kind: 'leagueOffice', indoor: true, light, sunDir: V(-0.6, 0.7, 0.4).normalize(), lamps, skipTone: skip, fog: light.env.fog, noClouds: true, marks };
  return root; }

// ================================================================= PLAYGROUND ========================================
function treeBig(T, k, M, x, z, s, r) { const g = k.group(x, 0, z, 0); k.cyl(0.26 * s, 0.4 * s, 3.2 * s, M.bark, 0, 1.6 * s, 0, { p: g, seg: 12 });
  for (const [a, L] of [[0.7, 1.4], [-0.9, 1.2], [2.4, 1.3]]) { const b = k.cyl(0.09 * s, 0.14 * s, L * s, M.bark, Math.cos(a) * 0.4 * s, 2.9 * s, Math.sin(a) * 0.4 * s, { p: g, seg: 8 }); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); }
  const lv = [M.leaf, M.leafD, M.leafL]; for (let i = 0; i < 12; i++) { const a = r() * TAU, d = (0.3 + r() * 1.5) * s, rr = (0.9 + r() * 0.8) * s; k.mesh(new T.IcosahedronGeometry(rr, 1), lv[i % 3], Math.cos(a) * d, (3.6 + r() * 1.6) * s, Math.sin(a) * d, { p: g, ink: 'none', cast: true }); }
  return g; }
export function playground(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'playground'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 14), upd = [], skip = [];
  k.box(220, 0.2, 220, M.grass, 0, -0.1, 0, { r: 0, cast: false, uv: [6, 6] });
  treeBig(T, k, M, 0, -2.2, 1.0, r);
  // slide (-3.6, -1.6): ladder, platform, red chute toward +z
  { const g = k.group(-3.8, 0, -1.4, 0.35); for (const sx of [-0.3, 0.3]) for (const sz of [-0.3, 0.3]) k.cyl(0.035, 0.035, 1.8, M.steel, sx, 0.9, sz - 0.9, { p: g, seg: 8 }); k.box(0.7, 0.06, 0.7, M.yellow, 0, 1.8, -0.9, { p: g, r: 0.01 });
    for (let j = 0; j < 6; j++) k.cyl(0.02, 0.02, 0.6, M.steel, 0, 0.3 + j * 0.28, -1.28, { p: g, seg: 6, rot: [0, 0, Math.PI / 2] }); for (const sx of [-0.3, 0.3]) k.cyl(0.03, 0.03, 2.0, M.steel, sx, 1.0, -1.32, { p: g, seg: 8 });
    const ch = k.box(0.6, 0.05, 2.6, M.red, 0, 0.95, 0.5, { p: g, r: 0.01 }); ch.rotation.x = 0.62; for (const sx of [-0.3, 0.3]) { const sd = k.box(0.04, 0.16, 2.6, M.redD, sx, 1.02, 0.5, { p: g, r: 0.01 }); sd.rotation.x = 0.62; } }
  // swings (3.8, -2.6): A-frame and two swinging seats
  { const g = k.group(3.9, 0, -2.6, -0.3); for (const sx of [-1.4, 1.4]) for (const sz of [-0.5, 0.5]) { const p = k.cyl(0.04, 0.04, 2.5, M.blue, sx, 1.2, sz * 0.55, { p: g, seg: 8 }); p.rotation.x = sz * 0.42; }
    k.cyl(0.05, 0.05, 2.9, M.blue, 0, 2.34, 0, { p: g, seg: 8, rot: [0, 0, Math.PI / 2] });
    [-0.6, 0.6].forEach((x, i) => { const sw = new T.Group(); sw.position.set(x, 2.3, 0); g.add(sw); const sk = makeKit(T, sw); for (const dx of [-0.2, 0.2]) sk.cyl(0.008, 0.008, 1.8, M.steel, dx, -0.9, 0, { seg: 4, ink: 'none' }); sk.box(0.46, 0.04, 0.2, M.red, 0, -1.8, 0, { r: 0.01 }); keepAll(sw); noCheck(sw);
      upd.push((t) => { sw.rotation.x = 0.42 * Math.sin(t * 2.3 + i * 1.9); }); }); }
  // sandbox, see-saw, bushes, bench, a ball
  { k.box(2.0, 0.22, 0.12, M.plank, -2.4, 0.11, 0.4, { r: 0.01 }); k.box(2.0, 0.22, 0.12, M.plank, -2.4, 0.11, 2.3, { r: 0.01 }); for (const x of [-3.4, -1.4]) k.box(0.12, 0.22, 2.0, M.plank, x, 0.11, 1.35, { r: 0.01 }); k.box(1.9, 0.16, 1.8, M.sand, -2.4, 0.08, 1.35, { r: 0.05, cast: false });
    k.sph(0.12, M.blue, -2.0, 0.27, 1.1); k.box(0.2, 0.16, 0.2, M.red, -2.9, 0.24, 1.6, { r: 0.03 });
    const ss = k.group(2.6, 0, 1.0, 0.5); k.box(0.2, 0.42, 0.2, M.oakD, 0, 0.21, 0, { p: ss, r: 0.02 }); const bm = new T.Group(); bm.position.set(0, 0.44, 0); ss.add(bm); const bk = makeKit(T, bm); bk.box(2.8, 0.07, 0.24, M.yellow, 0, 0, 0, { r: 0.01 }); keepAll(bm); upd.push((t) => { bm.rotation.z = 0.22 * Math.sin(t * 1.6); });
    for (const [x, z, s] of [[1.8, -3.6, 1.0], [2.6, -3.9, 0.8], [-1.8, -4.2, 0.9], [-5.6, -3.4, 1.1], [5.8, 0.8, 0.9], [-6.2, 1.2, 1.0]]) for (let i = 0; i < 4; i++) k.mesh(new T.IcosahedronGeometry((0.5 + r() * 0.3) * s, 1), [M.leaf, M.leafD, M.leafL][i % 3], x + (r() - 0.5) * 0.8 * s, (0.45 + r() * 0.2) * s, z + (r() - 0.5) * 0.5 * s, { ink: 'none' });
    const bn = k.group(-5.6, 0, 2.8, 1.2); k.box(1.6, 0.05, 0.42, M.plank, 0, 0.45, 0, { p: bn, r: 0.01 }); k.box(1.6, 0.3, 0.05, M.plank, 0, 0.75, -0.2, { p: bn, r: 0.01 }); for (const sx of [-0.7, 0.7]) k.box(0.06, 0.45, 0.4, M.black, sx, 0.22, 0, { p: bn, r: 0.01 }); }
  // rules board (1.9, -1.0), facing +z a little toward the camera side
  const rt = canvasTex(T, 800, 640, () => {}), rx = rt.image.getContext('2d'); let rkey = '';
  const drawRules = (kk) => { const q = Math.round(clamp(kk) * 16); if (q === rkey) return; rkey = q; const x = rx, w = 800, h = 640, k2 = q / 16;
    x.globalAlpha = 1; x.fillStyle = '#2a6a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4ead0'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28);
    stencil(x, 'PLAYGROUND RULES', w / 2, 80, 70, '#ffd23a', { max: w - 60 }); x.fillStyle = '#f4ead0'; x.fillRect(60, 124, w - 120, 4);
    ['1. NO PUSHING', '2. TAKE TURNS', '3. NO PEEKING'].forEach((l, i) => stencil(x, l, 70, 186 + i * 82, 56, '#ffffff', { align: 'left', max: w - 120 }));
    if (k2 > 0) { x.save(); x.translate(w / 2, 520); x.rotate(-0.05); const s = 1 + 0.9 * (1 - k2); x.scale(s, s); x.globalAlpha = Math.min(1, k2 * 1.6); x.fillStyle = '#ffd23a'; x.beginPath(); x.roundRect(-360, -54, 720, 108, 18); x.fill(); stencil(x, '4. NO HIDING IN POCKETS!', 0, 4, 56, '#d8261c', { max: 690 }); x.restore(); }
    rt.needsUpdate = true; };
  drawRules(0);
  const BRD = k.group(2.1, 0, -1.2, -0.45); for (const sx of [-0.62, 0.62]) k.box(0.09, 2.0, 0.09, M.oakD, sx, 1.0, -0.03, { p: BRD, r: 0.01 }); k.box(1.36, 1.1, 0.06, M.oakD, 0, 1.45, -0.06, { p: BRD, r: 0.015 });
  { const bp = new T.Mesh(new T.PlaneGeometry(1.25, 1.0), new T.MeshStandardMaterial({ map: rt, roughness: 0.6 })); bp.position.set(0, 1.45, -0.025); bp.userData.inkClass = 'hidden'; bp.userData.keep = true; BRD.add(bp); }
  // picket fence, houses with roofs, more trees beyond
  for (let x = -22; x <= 22; x += 0.3) k.box(0.12, 1.0, 0.04, M.white, x, 0.5, -8, { r: 0.01, cast: false }); for (const y of [0.3, 0.8]) k.box(44, 0.08, 0.04, M.white, 0, y, -8.04, { r: 0, cast: false });
  for (let i = 0; i < 9; i++) { const x = -24 + i * 6 + (r() - 0.5) * 1.5, z = -15 - r() * 4, w = 4.6, h = 3.6 + r() * 2.4; k.box(w, h, 5, M.house[i % 4], x, h / 2, z, { r: 0.03 }); const rf = k.mesh(new T.ConeGeometry(w * 0.78, 2.0, 4), i % 2 ? M.roof : M.roofB, x, h + 1.0, z, {}); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 1.08);
    for (const dx of [-1.1, 1.1]) k.box(0.9, 0.9, 0.04, M.glassW, x + dx, h * 0.62, z + 2.52, { r: 0, ink: 'none', cast: false }); k.box(0.9, 1.8, 0.04, M.oakD, x, 0.9, z + 2.52, { r: 0.01 }); }
  for (let i = 0; i < 12; i++) { const x = -30 + i * 5.5 + r() * 2, z = -24 - r() * 8; treeBig(T, k, M, x, z, 0.9 + r() * 0.5, r); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const marks = { tree: V(0, 0, -2.2), seeker: V(0.05, 0, -1.55), slide: V(-3.4, 0, -0.6), bush: V(1.9, 0, -3.1), sandbox: V(-2.4, 0, 1.35), board: V(2.1, 0, -1.2), boardYaw: -0.45 };
  root.userData = { kind: 'playground', fog: ['#cfe6f6', 60, 600], marks, skipTone: skip, rule: drawRules, update(t) { upd.forEach(f => f(t)); } };
  return root; }
