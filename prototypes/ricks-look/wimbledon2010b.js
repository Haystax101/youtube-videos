// Second-half sets and props for ep 057 "This tennis match lasted three days and broke the scoreboard" (beats 7-13, agent B).
// Same kit as pepsi1996b.js: painted canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit),
// MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments.
// No real logos or crests anywhere: the club colours are a generic dark green and purple, the boards carry only plain words.
//
//   import * as WB from '../../prototypes/ricks-look/wimbledon2010b.js';
// ---- SETS (Groups for X.addSet) ----
//   WB.courtB(T, o)  (ep 057 itself uses agent A's wimbledon2010.js grassCourt; this is a standalone alternative with its own stand)
//     OUTDOOR: a small outside grass court (Court 18 feel). Court centred on the origin, long axis z (baselines
//     z +-11.885, doubles sidelines x +-5.485), the net along x at z 0. Dark green canvas walls at z +-16.5 and x -9.6, a steep
//     small stand on +x (x 10..16, rows rising, crowd cards + 3D fans in front), ivy wall behind it, trees beyond. The umpire's
//     high chair at x -6.7 z 0 (platform y 1.5, faces +x), the players' chairs and umbrellas at x -6.6 z +-2.6, the old electronic
//     scoreboard (WB.oldBoard) on a frame at x -11.2 z 6.5 facing +x, the hand-turned board (WB.manualBoard) at x 8.9 z -8 facing -x,
//     a bronze plaque on the stand wall (x 9.75, z 4, facing -x). marks: ump (platform), board, manual, plaque, stand {x0, rise, run},
//     clock (the courtside clock post at x 8.9 z 8.5). userData.crowd(q) sets what the crowd cards do; userData.board / manual / clock.
//   WB.stadium(T)  OUTDOOR: today's big show court: the same grass court in a deep oval bowl of crowd, a roof ring, a giant screen
//     (WB.bigScreen) on a gantry over the -z end (centre y 9.5, z -27). marks: screen.
//   WB.clubRoom(T)  INDOOR: a wood-panelled committee room: green carpet, honours boards, portraits, a window onto a court, a big
//     wall calendar (marks.calendar, facing +z) and a TV on a sideboard (marks.tv). marks: official {p}.
//   WB.livingRoom(T)  INDOOR: an evening living room: a round table (top 0.74, centre marks.table) with four chairs (seat 0.46,
//     marks.seats[i] {p, yaw}), a sideboard (top 0.85) for the pizza boxes (marks.side), a wall clock (WB.wallClock, marks.clock).
// ---- PROPS ----
//   WB.oldBoard(T) the 2010 courtside board: names, sets and games in yellow lamps. userData.set({ a, b, glitch 0..1, dark 0..1, t }).
//   WB.manualBoard(T) a green hand-turned board with hung number plates: set({ a, b, aPrev, bPrev, ka, kb }) (k flips old->new).
//   WB.bigScreen(T) set({ t, mode: 'score'|'tiebreak', k }).
//   WB.clockFace(T) a big round courtside clock on a post; set({ hours (0..11+), t }) spins the hands, an HOURS counter under it.
//   WB.wallClock(T) set({ spin }) a living-room wall clock whose hands spin.
//   WB.ruleBook(T) a fat red leather book, TRADITION in gold on the front (+z). WB.calendar(T) set({ year, flip 0..1 }) wall
//   calendar; WB.calPage(T, year) one torn-off page. WB.boardGame(T) set({ t }) a board with a looping track, pieces and dice.
//   WB.pizzaBox(T, i). WB.plaque(T). WB.tennisBall(T). WB.racket(T) (origin at the grip end, head toward +y, face normal +z).
//   WB.placard(T, text, bg). WB.qPop(T, text). WB.scorePop(T, text) a big pop-up score sprite.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { crowd50, placard as placard50 } from './court1950b.js';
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
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const screenMat = (T, tex) => new T.MeshBasicMaterial({ map: tex, toneMapped: false });
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }
export function scorePop(T, text, o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffffff', h: o.h ?? 0.6, strokeW: 40 }); s.material.depthTest = false; s.renderOrder = 9; return s; }
export const placard = (T, text, bg, fg) => placard50(T, text, bg, fg);

// ---------------------------------------------------------------- textures ----------------------------------------
function plasterTex(T, base, seed = 12) { return cache(T, 'plasW' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.95), sh(base, 1.04)], 0.1, 0.2, 10, 50); }, { strength: 0.5 })); }
function woodTex(T, base, seed) { return cache(T, 'woodW' + base, () => K.paint(T, 512, 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.2 })); }
function panelTex(T, base) { return cache(T, 'panelW' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(40,20,8,.35)'; x.lineWidth = 5; x.strokeRect(18, 18, w - 36, h - 36); hx.strokeStyle = '#b0b0b0'; hx.lineWidth = 10; hx.strokeRect(18, 18, w - 36, h - 36); const r = K.rng(3);
  for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(70,40,15,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.0 })); }
function carpetTex(T, base) { return cache(T, 'carpW' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.4 })); }
function canvasWallTex(T, base = '#1f5a36') { return cache(T, 'cwall' + base, () => K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(21); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 30, [sh(base, 0.9), sh(base, 1.08)], 0.08, 0.16, 20, 60); x.fillStyle = '#5a2a78'; x.fillRect(0, h * 0.82, w, h * 0.06); x.fillStyle = '#e8e4d8'; x.fillRect(0, h * 0.88, w, h * 0.015);
  hx.fillStyle = '#9a9a9a'; for (let i = 0; i < 8; i++) hx.fillRect(i * 64, 0, 3, h); x.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 8; i++) x.fillRect(i * 64, 0, 3, h * 0.82); }, { strength: 0.8 })); }
function ivyTex(T) { return cache(T, 'ivy', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(8); x.fillStyle = '#244f2c'; x.fillRect(0, 0, w, h); hx.fillStyle = '#707070'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { const u = r() * w, v = r() * h, s = 6 + r() * 9; x.fillStyle = ['#2f6a3a', '#3f8a40', '#4f9a3a', '#1e4a28', '#5aa844'][Math.floor(r() * 5)]; x.beginPath(); x.ellipse(u, v, s, s * 0.7, r() * TAU, 0, TAU); x.fill(); hx.fillStyle = `rgb(${150 + r() * 80 | 0},${150 + r() * 80 | 0},${150 + r() * 80 | 0})`; hx.beginPath(); hx.arc(u, v, s * 0.6, 0, TAU); hx.fill(); } }, { strength: 1.6 })); }
function concreteTex(T, base = '#d8d2c4') { return cache(T, 'conc' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.93), sh(base, 1.05)], 0.1, 0.2, 10, 40); }, { strength: 0.7 })); }
// the court: mowing stripes, white lines, worn brown patches behind both baselines (x -10..10, z -18..18 on a 1024 x 1844 canvas)
function courtTex(T, o = {}) { return cache(T, 'courtT' + (o.fresh ? 'f' : ''), () => K.paint(T, 1024, 1844, (x, hx, w, h) => { const r = K.rng(4), S = w / 20, X = (m) => (m + 10) * S, Z = (m) => (m + 18) * S;
  const g0 = '#4fae46', g1 = '#62c052'; for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? g0 : g1; x.fillRect(0, i * h / 18, w, h / 18 + 1); } hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 120, [sh(g0, 0.9), sh(g1, 1.06)], 0.05, 0.12, 10, 50);
  for (let i = 0; i < 9000; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.22)' : 'rgba(30,90,30,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 3, v - 4 - r() * 4); x.stroke(); }
  if (!o.fresh) for (const zs of [-1, 1]) { // worn baseline patches: brown earth in the middle, thinning outward
    for (let i = 0; i < 260; i++) { const a = r() * TAU, rr = Math.pow(r(), 0.7), u = X((r() - 0.5) * 6.5 * rr), v = Z(zs * (11.885 + (r() - 0.35) * 2.8 * rr)); x.fillStyle = `rgba(${150 + r() * 30 | 0},${110 + r() * 20 | 0},${70 + r() * 15 | 0},${0.25 + 0.4 * (1 - rr)})`; x.beginPath(); x.ellipse(u, v, 8 + r() * 22, 5 + r() * 14, a, 0, TAU); x.fill(); }
    for (let i = 0; i < 90; i++) { const u = X((r() - 0.5) * 4.5), v = Z(zs * (11.885 + (r() - 0.4) * 1.6)); x.fillStyle = `rgba(165,125,80,${0.35 + r() * 0.3})`; x.beginPath(); x.ellipse(u, v, 10 + r() * 16, 6 + r() * 10, r() * TAU, 0, TAU); x.fill(); } }
  x.strokeStyle = '#fbfbf4'; x.lineWidth = 0.05 * S; x.lineCap = 'butt';
  const L = (a, b, c, d) => { x.beginPath(); x.moveTo(X(a), Z(b)); x.lineTo(X(c), Z(d)); x.stroke(); };
  L(-5.485, -11.885, 5.485, -11.885); L(-5.485, 11.885, 5.485, 11.885); L(-5.485, -11.885, -5.485, 11.885); L(5.485, -11.885, 5.485, 11.885);
  L(-4.115, -11.885, -4.115, 11.885); L(4.115, -11.885, 4.115, 11.885); L(-4.115, -6.4, 4.115, -6.4); L(-4.115, 6.4, 4.115, 6.4); L(0, -6.4, 0, 6.4); L(0, -11.885, 0, -11.6); L(0, 11.885, 0, 11.6);
  hx.strokeStyle = '#a8a8a8'; hx.lineWidth = 0.05 * S; }, { strength: 0.9 })); }

function mats(T) { return cache(T, 'matsW', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    court: X(courtTex(T), { roughness: 0.95 }), courtNew: X(courtTex(T, { fresh: true }), { roughness: 0.95 }),
    grass: S({ color: '#4fa844', roughness: 0.95 }), grassD: S({ color: '#3f8f3a', roughness: 0.95 }), cwall: X(canvasWallTex(T), { roughness: 0.9 }), ivy: X(ivyTex(T), { roughness: 0.9 }),
    conc: X(concreteTex(T), { roughness: 0.85 }), concD: X(concreteTex(T, '#a8a49a'), { roughness: 0.85 }),
    dgreen: S({ color: '#1f5a36', roughness: 0.55 }), dgreenD: S({ color: '#163f28', roughness: 0.55 }), purple: S({ color: '#5a2a78', roughness: 0.5 }), cream: S({ color: '#f1ead6', roughness: 0.6 }),
    white: S({ color: '#f8f6f0', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.4 }), steel: S({ color: '#aab4c2', roughness: 0.3, metalness: 0.6 }), brass: S({ color: '#d8a83a', roughness: 0.3, metalness: 0.7 }), bronze: S({ color: '#a8743a', roughness: 0.35, metalness: 0.7 }),
    net: new T.MeshStandardMaterial({ color: '#1a1a1e', roughness: 0.8, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }),
    oak: X(woodTex(T, '#a8703a', 7), { roughness: 0.5 }), oakD: X(woodTex(T, '#6e4020', 9), { roughness: 0.55 }), panel: X(panelTex(T, '#7a4a26'), { roughness: 0.55 }), panelL: X(panelTex(T, '#b88450'), { roughness: 0.55 }),
    carpetG: X(carpetTex(T, '#2f6a3e'), { roughness: 0.95 }), carpetR: X(carpetTex(T, '#9a3a3a'), { roughness: 0.95 }), wallC: X(plasterTex(T, '#f1e4c6'), { roughness: 0.9 }), wallT: X(plasterTex(T, '#cfe0d0'), { roughness: 0.9 }), wallB: X(plasterTex(T, '#3a4a78'), { roughness: 0.9 }),
    red: S({ color: '#e0322a', roughness: 0.45 }), redD: S({ color: '#8a1e1e', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), blue: S({ color: '#1f5ad8', roughness: 0.42 }), navy: S({ color: '#1a2450', roughness: 0.5 }), teal: S({ color: '#2ab0a8', roughness: 0.45 }),
    orange: S({ color: '#ff7a1a', roughness: 0.45 }), green: S({ color: '#2a8a4a', roughness: 0.5 }), grey: S({ color: '#8a929e', roughness: 0.6 }), greyL: S({ color: '#c8ccd4', roughness: 0.55 }), greyD: S({ color: '#4a505c', roughness: 0.5 }),
    leaf: S({ color: '#3f8f3a', roughness: 0.8 }), leafD: S({ color: '#2a6a32', roughness: 0.8 }), leafL: S({ color: '#6ab848', roughness: 0.8 }), bark: S({ color: '#6a4a2a', roughness: 0.9 }),
    cardboard: S({ color: '#d8b07a', roughness: 0.85 }), paper: S({ color: '#fbf8f0', roughness: 0.85 }), felt: S({ color: '#e8f040', roughness: 0.9 }), umbrella: S({ color: '#1f5a36', roughness: 0.6, side: T.DoubleSide }), umbrellaP: S({ color: '#5a2a78', roughness: 0.6, side: T.DoubleSide }),
    seatG: S({ color: '#2a6a3e', roughness: 0.5 }), seatP: S({ color: '#6a3a8a', roughness: 0.5 }), seatB: S({ color: '#2a4ab0', roughness: 0.5 }),
    glassW: S({ color: '#bfe2ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }),
    lamp: new T.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }), dark: new T.MeshBasicMaterial({ color: '#0a0c10' }),
  };
  M.lamp.userData.noTone = true; return M; }); }
export const MATS = mats;

const tree = (T, k, M, x, z, s = 1, r = Math.random) => { const g = k.group(x, 0, z, r() * TAU); k.cyl(0.18 * s, 0.26 * s, 3.2 * s, M.bark, 0, 1.6 * s, 0, { p: g, seg: 8 });
  for (let i = 0; i < 4; i++) { const m = k.mesh(new T.IcosahedronGeometry((1.6 + r() * 0.7) * s, 0), [M.leaf, M.leafD, M.leafL][i % 3], (r() - 0.5) * 1.6 * s, (3.6 + r() * 1.6) * s, (r() - 0.5) * 1.6 * s, { p: g, ink: 'hard' }); m.rotation.set(r(), r(), r()); } return g; };

// crowd card list for a stand: rows along `along` (axis 'z' or 'x'), rising away from the court
function standCrowd(list, r, { x0, z0, x1, z1, rows, rise, run, dir, hole }) { // dir: unit [dx, dz] away from the court
  for (let j = 0; j < rows; j++) { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.62);
    for (let i = 0; i < n; i++) { if (r() < 0.06) continue; const u = (i + 0.5 + (r() - 0.5) * 0.2) / n, x = lerp(x0, x1, u) + dir[0] * (j * run + 0.25), z = lerp(z0, z1, u) + dir[1] * (j * run + 0.25), y = (j + 1) * rise; if (hole && j < hole.rows && z > hole.z0 && z < hole.z1) continue;
      list.push({ x, y, z, s: 0.92 + r() * 0.12, v: Math.floor(r() * 8), c: r(), c2: r(), gx: u, f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5 }); } } }
// stepped concrete rows with bench seats
function standSteps(k, M, { x0, z0, x1, z1, rows, rise, run, dir }, seatM) { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (let j = 0; j < rows; j++) { const d = j * run + run / 2, x = cx + dir[0] * d, z = cz + dir[1] * d; const g = k.group(x, 0, z, ry);
    k.box(L, (j + 1) * rise, run, j % 2 ? M.conc : M.concD, 0, (j + 1) * rise / 2, 0, { p: g, r: 0.01 }); k.box(L - 0.1, 0.26, 0.3, seatM, 0, (j + 1) * rise + 0.13, run / 2 - 0.2, { p: g, r: 0.02 }); } }

// ================================================================= THE COURT =========================================
export function courtB(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'courtB'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 57), skip = [];
  // ground: the painted court on a slab, plain grass round it
  { const m = new T.Mesh(new T.PlaneGeometry(20, 36), M.court); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.receiveShadow = true; m.userData.inkClass = 'hidden'; root.add(m);
    const g = new T.Mesh(new T.PlaneGeometry(220, 220), M.grassD); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; g.userData.inkClass = 'hidden'; root.add(g); }
  // the net: posts at x +-6.4, a sagging mesh, white tape and the centre strap
  { for (const s of [-1, 1]) { k.cyl(0.045, 0.05, 1.07, M.dgreen, s * 6.4, 0.535, 0, { seg: 12 }); k.cyl(0.06, 0.06, 0.05, M.dgreen, s * 6.4, 1.08, 0, { seg: 12 }); }
    const geo = new T.PlaneGeometry(12.8, 1.07, 40, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const xx = p.getX(i), yy = p.getY(i) + 0.535, top = 1.07 - 0.156 * (1 - Math.pow(xx / 6.4, 2)); p.setY(i, yy / 1.07 * top); } geo.computeVertexNormals();
    const tex = canvasTex(T, 1024, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(20,20,24,1)'; x.lineWidth = 2; for (let i = 0; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
    tex.wrapS = T.RepeatWrapping; tex.repeat.set(4, 1); const nm = new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: T.DoubleSide, roughness: 0.9, color: '#2a2a30' });
    const net = new T.Mesh(geo, nm); net.userData.inkClass = 'hidden'; net.userData.noFit = true; net.name = 'net'; root.add(net);
    const pts = []; for (let i = 0; i <= 20; i++) { const xx = -6.4 + 12.8 * i / 20; pts.push([xx, 1.07 - 0.156 * (1 - Math.pow(xx / 6.4, 2)) + 0.02, 0]); } k.tube(pts, 0.03, M.white, { radial: 6, segs: 40 });
    k.box(0.05, 0.9, 0.012, M.white, 0, 0.46, 0, { r: 0.002 }); }
  // walls: dark green canvas round three sides (purple band), the stand on +x
  { const wall = (x, z, w, ry, h = 2.2) => { const g = k.group(x, 0, z, ry); k.box(w, h, 0.12, M.cwall, 0, h / 2, 0, { p: g, r: 0.01, uv: [w / 2, h] }); k.box(w, 0.08, 0.18, M.dgreenD, 0, h + 0.04, 0, { p: g, r: 0.01 }); return g; };
    wall(0, -16.5, 20, 0); wall(0, 16.5, 20, Math.PI); wall(-9.6, 0, 33, Math.PI / 2); wall(9.6, 0, 33, -Math.PI / 2, 1.1);
    // stand on +x: 9 steep rows, ivy-covered back wall, a roof canopy over the back rows
    standSteps(k, M, { x0: 10.0, z0: -15, x1: 10.0, z1: 15, rows: 9, rise: 0.42, run: 0.9, dir: [1, 0] }, M.seatG);
    k.box(0.4, 8, 32, M.ivy, 18.4, 4, 0, { r: 0.02 }); k.box(3.2, 0.18, 32, M.dgreen, 17.0, 6.9, 0, { r: 0.02 }); for (const z of [-15, -7.5, 0, 7.5, 15]) k.cyl(0.08, 0.08, 2.6, M.dgreenD, 15.6, 5.6, z, { seg: 8 });
    for (const s of [-1, 1]) k.box(8.6, 4.2, 0.3, M.cwall, 14.1, 2.1, s * 15.2, { r: 0.02 });
    // a low stand behind the far (-z) wall
    standSteps(k, M, { x0: -9, z0: -17.2, x1: 9, z1: -17.2, rows: 5, rise: 0.42, run: 0.75, dir: [0, -1] }, M.seatP);
    k.box(19, 4.5, 0.4, M.ivy, 0, 2.25, -21.4, { r: 0.02 }); }
  // trees, a clubhouse roof and a neighbouring court's walls beyond, for depth
  { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, R = 30 + r() * 14; tree(T, k, M, Math.cos(a) * R * 0.9, Math.sin(a) * R * 1.1, 1.2 + r() * 0.6, r); }
    const ch = k.group(-26, 0, -10, 0.3); k.box(10, 6, 14, M.cream, 0, 3, 0, { p: ch, r: 0.04 }); k.box(11, 0.4, 15, M.dgreen, 0, 6.2, 0, { p: ch, r: 0.04 }); for (let i = 0; i < 5; i++) k.box(0.1, 1.4, 1.2, M.glassW, 5.05, 3.5, -5 + i * 2.5, { p: ch, r: 0, ink: 'none' });
    k.box(0.12, 2.2, 30, M.cwall, -24, 1.1, 22, { r: 0.01 }); }
  // the umpire's chair: x -6.7, platform 1.5, faces +x; the players' chairs, umbrellas, towels, ball cans
  const UMP = V(-6.75, 1.5, 0);
  { const g = k.group(UMP.x, 0, UMP.z, Math.PI / 2); for (const s of [-1, 1]) for (const zz of [-1, 1]) k.box(0.06, 1.5, 0.06, M.dgreen, s * 0.32, 0.75, zz * 0.3, { p: g, r: 0.01 });
    for (const y of [0.4, 0.8, 1.15]) k.box(0.7, 0.04, 0.06, M.dgreen, 0, y, 0.33, { p: g, r: 0.008 }); k.box(0.78, 0.06, 0.78, M.dgreen, 0, 1.5, 0, { p: g, r: 0.012 });
    k.box(0.62, 0.08, 0.5, M.dgreenD, 0, 1.95, -0.08, { p: g, r: 0.02 }); k.box(0.62, 0.62, 0.06, M.dgreen, 0, 2.25, -0.34, { p: g, r: 0.02 }); for (const s of [-1, 1]) k.box(0.05, 0.22, 0.4, M.dgreen, s * 0.37, 2.1, -0.12, { p: g, r: 0.01 });
    
    for (const zs of [-1, 1]) { const b = k.group(-6.7, 0, zs * 2.6, Math.PI / 2); for (const xx of [-0.35, 0.35]) { k.box(0.46, 0.05, 0.44, M.dgreen, xx, 0.46, 0, { p: b, r: 0.012 }); k.box(0.46, 0.45, 0.05, M.dgreen, xx, 0.72, -0.2, { p: b, r: 0.012 }); for (const s of [-1, 1]) for (const z2 of [-1, 1]) k.box(0.035, 0.45, 0.035, M.dgreenD, xx + s * 0.19, 0.225, z2 * 0.18, { p: b, r: 0.004 }); }
      k.box(0.36, 0.02, 0.24, M.white, -0.35, 0.49, 0.02, { p: b, r: 0.006 }); k.cyl(0.035, 0.035, 0.24, M.teal, 0.75, 0.12, 0.1, { p: b, seg: 10 }); k.cyl(0.035, 0.035, 0.24, M.purple, 0.85, 0.12, -0.05, { p: b, seg: 10 });
      const u = k.group(-7.7, 0, zs * 2.6, 0); k.cyl(0.03, 0.03, 2.3, M.steel, 0, 1.15, 0, { p: u, seg: 8 }); k.mesh(new T.ConeGeometry(1.3, 0.45, 8, 1, true), zs > 0 ? M.umbrella : M.umbrellaP, 0, 2.35, 0, { p: u, ink: 'hard' }); } }
  // the old electronic scoreboard on its frame
  const board = oldBoard(T); board.position.set(-11.2, 3.6, 6.5); board.rotation.y = Math.PI / 2; root.add(board);
  { const g = k.group(-11.2, 0, 6.5, Math.PI / 2); for (const s of [-1, 1]) k.box(0.16, 3.8, 0.16, M.dgreenD, s * 1.7, 1.9, -0.35, { p: g, r: 0.01 }); }
  // the hand-turned board on the +x side
  const manual = manualBoard(T); manual.position.set(8.9, 0, -8); manual.rotation.y = -Math.PI / 2; root.add(manual);
  // the courtside clock on a post (x 8.9, z 8.5, faces -x)
  const clock = clockFace(T); clock.position.set(8.9, 0, 8.5); clock.rotation.y = -Math.PI / 2; root.add(clock);
  // the bronze plaque on the stand's front wall
  const pl = plaque(T); pl.position.set(9.52, 0.62, 4); pl.rotation.y = -Math.PI / 2; root.add(pl);
  // the crowd: cards on the +x stand and the far stand (3D fans stand in front where the shots need them)
  const crowd = []; standCrowd(crowd, r, { x0: 10.0, z0: -14.6, x1: 10.0, z1: 14.6, rows: 9, rise: 0.42, run: 0.9, dir: [1, 0], hole: o.hole || { rows: 2, z0: -2.4, z1: 2.4 } }); standCrowd(crowd, r, { x0: -8.6, z0: -17.2, x1: 8.6, z1: -17.2, rows: 5, rise: 0.42, run: 0.75, dir: [0, -1] });
  const crowdMesh = crowd50(T, crowd, { modern: true }); root.add(crowdMesh); skip.push(crowdMesh);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  let CQ = {}; const camRef = { cam: null };
  root.userData = { kind: 'courtB', skipTone: skip, board, manual, clock, plaque: pl, camRef,
    crowd(q) { CQ = q || {}; },
    update(t, s) { const cq = (s && s.crowd) ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : CQ; crowdMesh.userData.update(t, camRef.cam ? camRef.cam.position : null, cq); },
    marks: { ump: UMP, board: V(-11.2, 3.6, 6.5), manual: V(8.9, 0, -8), clock: V(8.9, 0, 8.5), plaque: V(9.52, 0.62, 4), stand: { x0: 10.0, rise: 0.42, run: 0.9 } } };
  return root; }

// ================================================================= THE MODERN STADIUM ================================
export function stadium(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'stadium'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 77), skip = [];
  { const m = new T.Mesh(new T.PlaneGeometry(20, 36), M.courtNew); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.receiveShadow = true; m.userData.inkClass = 'hidden'; root.add(m);
    const g = new T.Mesh(new T.PlaneGeometry(220, 220), M.grass); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; g.userData.inkClass = 'hidden'; root.add(g); }
  for (const s of [-1, 1]) k.cyl(0.045, 0.05, 1.07, M.dgreen, s * 6.4, 0.535, 0, { seg: 12 }); k.box(12.8, 0.9, 0.02, M.net, 0, 0.5, 0, { r: 0, ink: 'none' }); k.box(12.8, 0.06, 0.04, M.white, 0, 0.95, 0, { r: 0.005 });
  // the oval bowl: 22 rows in rings of segments, purple and green seats, a crowd card on most seats
  const crowd = [], RX = 15, RZ = 23, ROWS = 22, RISE = 0.48, RUN = 0.85, N = 64;
  for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, am = (a0 + a1) / 2; if (Math.abs(Math.sin(am)) < 0.12 && Math.cos(am) < 0) { /* keep a gap under the screen */ }
    for (let j = 0; j < ROWS; j += 2) { const R0 = 1 + j * RUN / RX, ex = Math.cos(am) * RX * (1 + j * RUN / RX), ez = Math.sin(am) * RZ * (1 + j * RUN / RZ), len = Math.hypot(Math.cos(a1) - Math.cos(a0), Math.sin(a1) - Math.sin(a0)) * Math.max(RX, RZ) * 1.1 * (1 + j * 0.05);
      k.box(len, (j + 2) * RISE, RUN * 2, j % 4 ? M.conc : M.concD, ex, (j + 2) * RISE / 2, ez, { r: 0.01, rot: [0, -am + Math.PI / 2, 0] }); }
    for (let j = 0; j < ROWS; j++) { const n = 4; for (let q = 0; q < n; q++) { if (r() < 0.05) continue; const a = lerp(a0, a1, (q + 0.5) / n), x = Math.cos(a) * (RX + j * RUN + 0.3), z = Math.sin(a) * (RZ + j * RUN + 0.3);
      crowd.push({ x, y: (j + 1) * RISE, z, s: 0.95 + r() * 0.1, v: Math.floor(r() * 8), c: r(), c2: r(), gx: i / N, f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5 }); } } }
  // the roof ring and its trusses
  { const ring = new T.Mesh(new T.TorusGeometry(1, 0.05, 6, 64), M.white); ring.scale.set(RX + 21, RZ + 21, 30); ring.rotation.x = Math.PI / 2; ring.position.y = ROWS * RISE + 2.5; root.add(ring);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.box(0.4, 0.5, 12, M.white, Math.cos(a) * (RX + 16), ROWS * RISE + 3, Math.sin(a) * (RZ + 16), { rot: [0, -a + Math.PI / 2, 0], r: 0.02 }); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box(1.0, ROWS * RISE + 3, 1.0, M.greyL, Math.cos(a) * (RX + ROWS * RUN + 1.5), (ROWS * RISE + 3) / 2, Math.sin(a) * (RZ + ROWS * RUN + 1.5), { r: 0.03 }); } }
  // advertising-free courtside: green boards with a purple band, line judges' chairs
  { for (const s of [-1, 1]) { k.box(18, 0.9, 0.12, M.cwall, 0, 0.45, s * 19.5, { r: 0.01 }); k.box(0.12, 0.9, 36, M.cwall, s * 11, 0.45, 0, { r: 0.01 }); } }
  const screen = bigScreen(T); screen.position.set(0, 9.5, -27.5); root.add(screen);
  { k.box(0.5, 9.5, 0.5, M.greyD, -4.4, 4.75, -28, { r: 0.02 }); k.box(0.5, 9.5, 0.5, M.greyD, 4.4, 4.75, -28, { r: 0.02 }); }
  const crowdMesh = crowd50(T, crowd, { modern: true }); root.add(crowdMesh); skip.push(crowdMesh);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const camRef = { cam: null };
  root.userData = { kind: 'stadium', skipTone: skip, screen, camRef, update(t, s) { const cq = (s && s.crowd) ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : { cheer: 0.3 }; crowdMesh.userData.update(t, camRef.cam ? camRef.cam.position : null, cq); },
    marks: { screen: V(0, 9.5, -27.5) } };
  return root; }

// ================================================================= INDOOR ROOMS ======================================
const L_CLUB = { tone: { lit: [1.62, 1.48, 1.24], shade: [0.6, 0.54, 0.64], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.96, 0.9],
  env: { hemi: ['#ffeccc', '#6a5a4a', 1.5], sun: ['#ffe6c0', 2.6], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#5a4a40', 20, 90], exp: 0.78 } };
const L_HOME = { tone: { lit: [1.66, 1.46, 1.16], shade: [0.6, 0.52, 0.66], lift: [0.035, 0.028, 0.04], term: 0.2, lambert: 0.26, sideK: 0.86, spec: 0.4 }, head: [1, 0.94, 0.86],
  env: { hemi: ['#ffe4c0', '#5a4a5a', 1.45], sun: ['#ffd8a8', 2.5], fill: 0.5, lamps: 1.2, envI: 0.3, fog: ['#3a3040', 20, 90], exp: 0.78 } };
function room(T, k, M, X0, X1, Z0, Z1, HH, floor, wall, o = {}) { const W = X1 - X0, D = Z1 - Z0;
  k.box(W, 0.1, D, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, uv: o.fuv || [W / 2, D / 2] });
  k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z0 - 0.06, { r: 0, uv: [W / 2, HH / 2] }); k.box(0.12, HH, D, wall, X0 - 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] }); k.box(0.12, HH, D, wall, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] });
  k.box(W, 0.1, D, M.cream, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0 });
  if (o.skirt) { k.box(W, 0.12, 0.03, o.skirt, (X0 + X1) / 2, 0.06, Z0 + 0.015, { r: 0.004 }); k.box(0.03, 0.12, D, o.skirt, X0 + 0.015, 0.06, (Z0 + Z1) / 2, { r: 0.004 }); k.box(0.03, 0.12, D, o.skirt, X1 - 0.015, 0.06, (Z0 + Z1) / 2, { r: 0.004 }); } }
function lampsAt(T, root, k, M, pts, HH, lamps, I = 6) { for (const [x, z] of pts) { k.cyl(0.25, 0.32, 0.12, M.cream, x, HH - 0.1, z, { seg: 16 }); const d = k.cyl(0.24, 0.24, 0.01, M.lamp, x, HH - 0.165, z, { seg: 16, ink: 'none' }); d.userData.noCheck = true;
  const L = new T.PointLight('#ffe8c0', I, 9, 1.6); L.position.set(x, HH - 0.4, z); root.add(L); lamps.push(L); } }

export function clubRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'clubRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -3.6, X1 = 3.6, Z0 = -2.6, Z1 = 5, HH = 3.2;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.carpetG, M.wallC, { skirt: M.oakD });
  // panelling to dado height on all walls, a cornice
  k.box(X1 - X0, 1.25, 0.06, M.panel, 0, 0.625, Z0 + 0.03, { r: 0.005, uv: [3.6, 1] }); for (const s of [X0, X1]) k.box(0.06, 1.25, Z1 - Z0, M.panel, s + (s < 0 ? 0.03 : -0.03), 0.625, (Z0 + Z1) / 2, { r: 0.005, uv: [3.8, 1] });
  k.box(X1 - X0, 0.08, 0.1, M.oakD, 0, 1.27, Z0 + 0.05, { r: 0.01 }); k.box(X1 - X0, 0.14, 0.14, M.cream, 0, HH - 0.07, Z0 + 0.07, { r: 0.01 });
  // honours boards (gold names, no crest), two portraits, a window onto a court
  { const hb = canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#2a1a10'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8a83a'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); stencil(x, 'CHAMPIONS', w / 2, 70, 52, '#e8c060', { font: SERIF(52) });
      for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(232,192,96,.75)'; x.fillRect(60, 130 + i * 34, 80, 12); x.fillRect(170, 130 + i * 34, 220 + (i * 37) % 80, 12); } });
    const a = plane(T, 1.0, 1.25, hb); a.position.set(-2.3, 2.05, Z0 + 0.02); root.add(a); const b = plane(T, 1.0, 1.25, hb); b.position.set(2.4, 2.05, Z0 + 0.02); root.add(b);
    const por = (cx, col) => { const t = canvasTex(T, 256, 320, (x, w, h) => { x.fillStyle = '#5a4a3a'; x.fillRect(0, 0, w, h); x.fillStyle = col; x.beginPath(); x.ellipse(w / 2, h * 0.95, w * 0.42, h * 0.38, 0, 0, TAU); x.fill(); x.fillStyle = '#e8c8a8'; x.beginPath(); x.ellipse(w / 2, h * 0.42, w * 0.2, h * 0.2, 0, 0, TAU); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(w * 0.44, h * 0.6, w * 0.12, h * 0.1); x.strokeStyle = '#d8a83a'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16); });
      const p = plane(T, 0.55, 0.7, t); p.position.set(X0 + 0.02, 2.1, cx); p.rotation.y = Math.PI / 2; root.add(p); };
    por(-0.6, '#2a3a5a'); por(0.6, '#3a2a2a');
    const wn = canvasTex(T, 512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6aa8ea'); g.addColorStop(0.55, '#cfe6fb'); g.addColorStop(0.56, '#3f8f3a'); g.addColorStop(1, '#5fbf4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1f5a36'; x.fillRect(0, h * 0.5, w, h * 0.08); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.2, h); x.lineTo(w * 0.35, h * 0.62); x.lineTo(w * 0.7, h * 0.62); x.lineTo(w * 0.85, h); x.stroke(); });
    const wp = plane(T, 1.6, 1.2, wn, { glow: 0.5 }); wp.position.set(X1 - 0.02, 1.95, 1.6); wp.rotation.y = -Math.PI / 2; root.add(wp); k.box(0.12, 1.3, 1.7, M.white, X1 - 0.04, 1.95, 1.6, { r: 0.01 }); }
  // a sideboard with a small TV (marks.tv), a desk, a leather chair, a trophy
  { k.box(1.6, 0.85, 0.5, M.oakD, 1.6, 0.425, Z0 + 0.3, { r: 0.015 }); k.box(1.64, 0.04, 0.54, M.oak, 1.6, 0.87, Z0 + 0.3, { r: 0.008 });
    k.box(1.6, 0.06, 0.9, M.oak, -1.8, 0.74, 0.2, { r: 0.01 }); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.06, 0.72, 0.06, M.oakD, -1.8 + s * 0.72, 0.36, 0.2 + z * 0.38, { r: 0.008 });
    k.box(0.6, 0.5, 0.6, M.redD, -1.8, 0.45, -0.65, { r: 0.08 }); k.box(0.6, 0.7, 0.15, M.redD, -1.8, 0.95, -0.9, { r: 0.06 });
    const tr = k.group(-2.3, 0.77, 0.3, 0); k.cyl(0.06, 0.08, 0.06, M.oakD, 0, 0.03, 0, { p: tr, seg: 12 }); k.lathe([[0, 0], [0.02, 0], [0.02, 0.1], [0.09, 0.2], [0.1, 0.32], [0, 0.32]], M.brass, 0, 0.06, 0, { p: tr, seg: 20 }); }
  const cal = calendar(T); cal.position.set(-0.2, 1.9, Z0 + 0.04); root.add(cal);
  lampsAt(T, root, k, M, [[-1.2, 0.6], [1.2, 0.6], [0, 3]], HH, lamps);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_CLUB));
  root.userData = { kind: 'clubRoom', indoor: true, light, sunDir: V(0.7, 0.6, 0.4).normalize(), lamps, fog: light.env.fog, noClouds: true, calendar: cal,
    marks: { official: V(0.6, 0, 0.6), calendar: V(-0.2, 1.9, Z0 + 0.04), tv: V(1.6, 0.89, Z0 + 0.3), desk: V(-1.8, 0.77, 0.2) } };
  return root; }

export function livingRoom(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'livingRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -3.4, X1 = 3.4, Z0 = -2.6, Z1 = 4.5, HH = 2.7;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.oak, M.wallT, { skirt: M.white, fuv: [3, 3] });
  // a rug, the round table and four chairs
  const TC = V(0, 0.74, 0.2);
  { const rug = k.cyl(1.7, 1.7, 0.012, M.carpetR, 0, 0.006, 0.2, { seg: 32, ink: 'none' }); rug.userData.noCheck = true;
    k.cyl(0.62, 0.62, 0.05, M.oak, TC.x, 0.715, TC.z, { seg: 32 }); k.cyl(0.07, 0.1, 0.7, M.oakD, TC.x, 0.35, TC.z, { seg: 12 }); k.cyl(0.32, 0.36, 0.04, M.oakD, TC.x, 0.02, TC.z, { seg: 20 }); }
  const seats = []; [Math.PI, Math.PI + 0.8, Math.PI - 0.8].forEach((a, i) => { const R = 0.98, p = V(TC.x + Math.sin(a) * R, 0, TC.z + Math.cos(a) * R), yaw = Math.atan2(-Math.sin(a), -Math.cos(a));
    seats.push({ p, yaw }); const g = k.group(p.x, 0, p.z, yaw); k.box(0.46, 0.06, 0.44, M.oak, 0, 0.43, 0, { p: g, r: 0.015 }); k.box(0.44, 0.5, 0.05, M.oak, 0, 0.75, -0.2, { p: g, r: 0.015 });
    for (const s of [-1, 1]) for (const zz of [-1, 1]) k.box(0.04, 0.42, 0.04, M.oakD, s * 0.19, 0.21, zz * 0.18, { p: g, r: 0.005 }); });
  // sideboard (pizza boxes go here), a sofa along the back wall, a standard lamp, shelves, a window onto the night
  { k.box(1.3, 0.85, 0.48, M.oakD, 2.4, 0.425, -1.3, { r: 0.015 }); k.box(1.34, 0.04, 0.52, M.oak, 2.4, 0.87, -1.3, { r: 0.008 });
    const so = k.group(-1.2, 0, Z0 + 0.5, 0); k.box(2.2, 0.42, 0.8, M.navy, 0, 0.21, 0, { p: so, r: 0.06 }); k.box(2.2, 0.6, 0.22, M.navy, 0, 0.62, -0.3, { p: so, r: 0.08 }); for (const s of [-1, 1]) k.box(0.22, 0.6, 0.8, M.navy, s * 1.0, 0.4, 0, { p: so, r: 0.08 });
    k.box(0.5, 0.4, 0.14, M.yellow, -0.5, 0.6, -0.12, { p: so, r: 0.06 }); k.box(0.5, 0.4, 0.14, M.teal, 0.5, 0.6, -0.12, { p: so, r: 0.06 });
    const sl = k.group(X0 + 0.5, 0, 2.6, 0); k.cyl(0.18, 0.22, 0.04, M.greyD, 0, 0.02, 0, { p: sl, seg: 12 }); k.cyl(0.015, 0.015, 1.55, M.brass, 0, 0.8, 0, { p: sl, seg: 8 }); k.cyl(0.18, 0.25, 0.3, M.cream, 0, 1.6, 0, { p: sl, seg: 16, open: true });
    for (let i = 0; i < 3; i++) { k.box(1.2, 0.03, 0.26, M.oak, X1 - 0.14, 1.2 + i * 0.4, 1.9, { r: 0.005, rot: [0, Math.PI / 2, 0] }); for (let j = 0; j < 7; j++) k.box(0.2, 0.26 + (j % 3) * 0.04, 0.04 + (j % 2) * 0.02, [M.red, M.blue, M.yellow, M.green, M.purple, M.orange, M.teal][j], X1 - 0.16, 1.35 + i * 0.4, 1.45 + j * 0.13, { r: 0.004 }); }
    const nt = canvasTex(T, 384, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1240'); g.addColorStop(1, '#3a3a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h); const r = K.rng(4); x.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) x.fillRect(r() * w, r() * h * 0.7, 2, 2); x.fillStyle = '#fff6c8'; x.beginPath(); x.arc(w * 0.7, h * 0.25, 26, 0, TAU); x.fill(); x.fillStyle = '#1a1a3a'; for (let i = 0; i < 6; i++) x.fillRect(i * 70, h * 0.7 - (i % 3) * 30, 60, h); x.fillStyle = '#ffd860'; for (let i = 0; i < 14; i++) x.fillRect(10 + (i * 53) % 360, h * 0.78 + (i % 4) * 18, 10, 12); });
    const wnd = plane(T, 1.3, 1.1, nt, { glow: 0.6 }); wnd.position.set(1.0, 1.6, Z0 + 0.02); root.add(wnd); k.box(1.42, 1.22, 0.06, M.white, 1.0, 1.6, Z0 + 0.0, { r: 0.01 }); k.box(1.42, 0.05, 0.1, M.white, 1.0, 1.6, Z0 + 0.04, { r: 0.005 }); k.box(0.05, 1.22, 0.1, M.white, 1.0, 1.6, Z0 + 0.04, { r: 0.005 });
    for (const s of [-1, 1]) k.box(0.35, 1.6, 0.06, M.purple, 1.0 + s * 0.88, 1.6, Z0 + 0.08, { r: 0.03 }); }
  const clk = wallClock(T); clk.position.set(-1.2, 1.95, Z0 + 0.05); root.add(clk);
  lampsAt(T, root, k, M, [[0, 0.2], [0, 3.0]], HH, lamps, 5);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_HOME));
  root.userData = { kind: 'livingRoom', indoor: true, light, sunDir: V(-0.5, 0.75, 0.45).normalize(), lamps, fog: light.env.fog, noClouds: true, clock: clk,
    marks: { table: TC, seats, seat: 0.46, side: V(2.4, 0.89, -1.3), clock: V(-1.2, 1.95, Z0 + 0.05) } };
  return root; }

// ================================================================= BOARDS AND SCREENS ================================
// lamp-dot digits (the 2010 board): each character drawn as a grid of round yellow bulbs
const DOTS = { '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'], ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'] };
function dotText(x, s, cx, cy, d, o = {}) { const ch = String(s).split(''), wC = 6 * d, x0 = cx - ch.length * wC / 2; ch.forEach((c, i) => { const g = DOTS[c] || DOTS[' ']; for (let row = 0; row < 7; row++) for (let col = 0; col < 5; col++) {
  const on = g[row][col] === '1', px = x0 + i * wC + col * d + d / 2, py = cy - 3.5 * d + row * d + d / 2; const bad = o.glitch && o.r() < o.glitch * 0.5; const lit = bad ? !on : on;
  x.fillStyle = lit ? (o.col || '#ffd23a') : 'rgba(80,70,40,.35)'; x.beginPath(); x.arc(px, py, d * 0.38, 0, TAU); x.fill(); if (lit) { x.fillStyle = 'rgba(255,255,220,.7)'; x.beginPath(); x.arc(px - d * 0.1, py - d * 0.1, d * 0.14, 0, TAU); x.fill(); } } }); }
export function oldBoard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'oldBoard'; const k = makeKit(T, g), W = 3.6, H = 2.3;
  k.box(W + 0.2, H + 0.2, 0.35, M.dgreen, 0, 0, -0.2, { r: 0.03 });
  const tex = canvasTex(T, 1024, 654, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const gl = clamp(q.glitch ?? 0), dk = clamp(q.dark ?? 0), kk = [q.a, q.b, Math.round(gl * 8), Math.round(dk * 10), gl > 0 ? Math.floor((q.t ?? 0) * 12) : 0, q.sets || ''].join('|'); if (kk === key) return; key = kk; const w = 1024, h = 654, r = K.rng(Math.floor((q.t ?? 0) * 12) + 7);
    x.fillStyle = '#0f2a1a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a5a3a'; x.lineWidth = 10; x.strokeRect(10, 10, w - 20, h - 20);
    stencil(x, 'GAMES', w * 0.78, 64, 44, '#e8e4d8'); stencil(x, 'SETS', w * 0.52, 64, 44, '#e8e4d8');
    const rows = [[o.nameA || 'ISNER', q.setsA ?? '2', q.a], [o.nameB || 'MAHUT', q.setsB ?? '2', q.b]];
    rows.forEach(([n, s, gm], i) => { const y = 220 + i * 250; stencil(x, n, 60, y, 82, '#f4f0e4', { align: 'left', font: FONT(82) }); dotText(x, s, w * 0.52, y, 20, { glitch: gl, r }); dotText(x, String(gm), w * 0.78, y, 26, { glitch: gl, r }); });
    if (gl > 0) { for (let i = 0; i < 10 * gl; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '255,60,40' : '120,255,160'},${0.25 + r() * 0.4})`; x.fillRect(0, r() * h, w, 4 + r() * 22); } x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(tex.image, (r() - 0.5) * 40 * gl, 0); x.restore(); }
    if (dk > 0) { x.fillStyle = `rgba(4,8,6,${dk})`; x.fillRect(0, 0, w, h); }
    tex.needsUpdate = true; };
  draw({ a: 0, b: 0 }); const scr = new T.Mesh(new T.PlaneGeometry(W, H), screenMat(T, tex)); scr.position.z = 0.0; scr.userData.inkClass = 'hidden'; scr.userData.noCheck = true; g.add(scr);
  g.userData.set = (q) => draw(q); g.userData.screen = scr; g.userData.size = [W, H]; return g; }

// hand-turned board: green wood, white plates hung on hooks, flipped by hand. origin at the foot centre, face +z.
export function manualBoard(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'manualBoard'; const k = makeKit(T, g), W = 2.0, H = 1.3, Y = 1.25;
  for (const s of [-1, 1]) k.box(0.09, Y + H, 0.09, M.dgreenD, s * (W / 2 - 0.1), (Y + H) / 2, -0.08, { r: 0.01 });
  k.box(W, H, 0.06, M.dgreen, 0, Y + H / 2, 0, { r: 0.012 }); k.box(W + 0.08, 0.08, 0.1, M.dgreenD, 0, Y + H + 0.04, 0, { r: 0.01 });
  const head = canvasTex(T, 512, 300, (x, w, h) => { x.fillStyle = '#1f5a36'; x.fillRect(0, 0, w, h); stencil(x, o.nameA || 'ISNER', 120, 92, 46, '#f4f0e4'); stencil(x, o.nameB || 'MAHUT', 390, 92, 46, '#f4f0e4'); x.fillStyle = '#5a2a78'; x.fillRect(0, h - 22, w, 10); stencil(x, 'FINAL SET', w / 2, 30, 30, '#d8c8f0'); });
  const hp = plane(T, W - 0.06, H * 0.32, head); hp.position.set(0, Y + H - H * 0.16 - 0.02, 0.032); g.add(hp);
  // four plates (two digits per player), each a box whose front texture shows a digit; a flipping plate is a separate hinge
  const plateTex = (d) => cache(T, 'plate' + d, () => canvasTex(T, 128, 180, (x, w, h) => { x.fillStyle = '#f8f6ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8c4b8'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); stencil(x, String(d), w / 2, h * 0.54, 150, '#17121c'); }));
  const PW = 0.3, PH = 0.42, slots = [-0.72, -0.4, 0.4, 0.72].map(px => new T.Vector3(px, Y + 0.38, 0.06)), plates = [], flaps = [];
  for (const s of slots) { const m = new T.Mesh(new T.BoxGeometry(PW, PH, 0.02), [M.white, M.white, M.white, M.white, new T.MeshStandardMaterial({ map: plateTex(0), roughness: 0.6 }), M.white]); m.position.copy(s); m.userData.inkClass = 'hidden'; m.userData.noCheck = true; g.add(m); plates.push(m);
    k.cyl(0.012, 0.012, 0.04, M.steel, s.x, s.y + PH / 2 + 0.02, 0.05, { rot: [Math.PI / 2, 0, 0], seg: 6 });
    const h = new T.Group(); h.position.set(s.x, s.y + PH / 2, s.z + 0.02); g.add(h); const f = new T.Mesh(new T.BoxGeometry(PW, PH, 0.02), [M.white, M.white, M.white, M.white, new T.MeshStandardMaterial({ map: plateTex(0), roughness: 0.6 }), new T.MeshStandardMaterial({ map: plateTex(0), roughness: 0.6 })]); f.position.y = -PH / 2; f.userData.inkClass = 'hidden'; f.userData.noCheck = true; h.add(f); flaps.push({ h, f }); }
  const dig = (n) => { const s = String(n).padStart(2, ' '); return [s[0] === ' ' ? 0 : +s[0], +s[1]]; };
  g.userData.set = (q) => { const A = dig(q.a), B = dig(q.b), Ap = dig(q.aPrev ?? q.a), Bp = dig(q.bPrev ?? q.b), now = [...A, ...B], prev = [...Ap, ...Bp], kk = [q.ka ?? 1, q.ka ?? 1, q.kb ?? 1, q.kb ?? 1];
    now.forEach((d, i) => { const kf = clamp(kk[i]), changing = prev[i] !== d && kf < 1; plates[i].material[4].map = plateTex(changing ? prev[i] : d); plates[i].material[4].needsUpdate = true;
      const fl = flaps[i]; fl.h.visible = changing && kf > 0; if (fl.h.visible) { // the new plate swings down from above the board onto the hook
        fl.h.rotation.x = -(1 - kf) * Math.PI * 0.35; fl.f.material[4].map = plateTex(d); fl.f.material[5].map = plateTex(d); fl.f.material[4].needsUpdate = true; if (kf > 0.98) plates[i].material[4].map = plateTex(d); } }); };
  g.userData.set({ a: 0, b: 0 }); g.userData.slots = slots; g.userData.plateH = PH; return noCheck(g); }

export function bigScreen(T) { const M = mats(T), g = new T.Group(); g.name = 'bigScreen'; const k = makeKit(T, g), W = 9, H = 6;
  k.box(W + 0.5, H + 0.5, 0.6, M.black, 0, 0, -0.35, { r: 0.05 });
  const tex = canvasTex(T, 1280, 854, () => {}), x = tex.image.getContext('2d'); let key = '';
  const draw = (q) => { const t = q.t ?? 0, kq = clamp(q.k ?? 0), kk = [q.mode, Math.round(kq * 20), Math.floor(t * 15)].join('|'); if (kk === key) return; key = kk; const w = 1280, h = 854;
    const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1a2a6a'); bg.addColorStop(1, '#0a1230'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(120,180,255,.15)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const yy = (i * 50 + t * 60) % h; x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); }
    // the score strip: two players, games 6-6
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect(90, 60, w - 180, 220, 24); x.fill();
    stencil(x, 'PLAYER A', 140, 120, 56, '#1a2a6a', { align: 'left' }); stencil(x, 'PLAYER B', 140, 220, 56, '#1a2a6a', { align: 'left' }); stencil(x, '6', w - 200, 120, 86, '#5a2a78'); stencil(x, '6', w - 200, 220, 86, '#5a2a78');
    x.fillStyle = '#1f8a4a'; x.fillRect(w - 300, 70, 8, 200);
    if (q.mode === 'tiebreak') { const s = 0.6 + 0.4 * kq + 0.08 * Math.exp(-Math.max(0, kq - 1)) * Math.sin(t * 20) * (kq < 1 ? 1 : 0), pulse = 1 + 0.03 * Math.sin(t * 8); x.save(); x.translate(w / 2, h * 0.7); x.scale(s * pulse, s * pulse); x.globalAlpha = kq;
      x.fillStyle = '#ffd23a'; x.strokeStyle = INKC; x.lineWidth = 12; x.beginPath(); x.roundRect(-480, -110, 960, 220, 40); x.fill(); x.stroke(); stencil(x, 'TIE BREAK', 0, 8, 150, '#d8261c', { stroke: INKC, sw: 14 }); x.restore(); }
    else stencil(x, 'FINAL SET', w / 2, h * 0.7, 110, '#ffffff', { stroke: INKC, sw: 10 });
    tex.needsUpdate = true; };
  draw({ mode: 'score' }); const scr = new T.Mesh(new T.PlaneGeometry(W, H), screenMat(T, tex)); scr.userData.inkClass = 'hidden'; scr.userData.noCheck = true; g.add(scr);
  g.userData.set = (q) => draw(q); g.userData.screen = scr; return g; }

// a big round courtside clock on a post (origin at the foot, face +z, centre y 3.0), an HOURS counter below
export function clockFace(T) { const M = mats(T), g = new T.Group(); g.name = 'clockFace'; const k = makeKit(T, g), R = 0.7, Y = 3.0;
  k.cyl(0.08, 0.1, Y - 0.5, M.dgreenD, 0, (Y - 0.5) / 2, -0.12, { seg: 10 }); k.cyl(R + 0.08, R + 0.08, 0.16, M.dgreen, 0, Y, -0.04, { rot: [Math.PI / 2, 0, 0], seg: 40 });
  const face = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.beginPath(); x.arc(256, 256, 250, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 10; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, L = i % 5 ? 14 : 34; x.lineWidth = i % 5 ? 4 : 12; x.beginPath(); x.moveTo(256 + Math.sin(a) * (232 - L), 256 - Math.cos(a) * (232 - L)); x.lineTo(256 + Math.sin(a) * 232, 256 - Math.cos(a) * 232); x.stroke(); }
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; stencil(x, String(i), 256 + Math.sin(a) * 168, 262 - Math.cos(a) * 168, 52, INKC, { font: SERIF(52) }); } });
  const f = new T.Mesh(new T.CircleGeometry(R, 48), new T.MeshStandardMaterial({ map: face, roughness: 0.5 })); f.position.set(0, Y, 0.045); f.userData.inkClass = 'hidden'; f.userData.noCheck = true; g.add(f);
  const hand = (len, wid, col, z) => { const h = new T.Group(); h.position.set(0, Y, z); g.add(h); const m = new T.Mesh(new T.BoxGeometry(wid, len, 0.012), new T.MeshStandardMaterial({ color: col, roughness: 0.4 })); m.position.y = len / 2 - 0.06; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; h.add(m); return h; };
  const hh = hand(R * 0.55, 0.05, '#17121c', 0.06), mh = hand(R * 0.85, 0.03, '#17121c', 0.07), sh2 = hand(R * 0.9, 0.012, '#d8261c', 0.08); k.cyl(0.04, 0.04, 0.03, M.brass, 0, Y, 0.09, { rot: [Math.PI / 2, 0, 0], seg: 12 });
  const ctex = canvasTex(T, 512, 160, () => {}), cx = ctex.image.getContext('2d'); let key = '';
  const cnt = new T.Mesh(new T.PlaneGeometry(1.5, 0.47), screenMat(T, ctex)); cnt.position.set(0, Y - R - 0.4, 0.03); cnt.userData.inkClass = 'hidden'; cnt.userData.noCheck = true; g.add(cnt); k.box(1.6, 0.55, 0.08, M.dgreenD, 0, Y - R - 0.4, -0.03, { r: 0.01 });
  g.userData.set = (q) => { const hrs = q.hours ?? 0; hh.rotation.z = -hrs / 12 * TAU; mh.rotation.z = -hrs * TAU; sh2.rotation.z = -hrs * 60 * TAU / 4;
    const lbl = Math.floor(hrs) + ' HRS ' + String(Math.floor((hrs % 1) * 60)).padStart(2, '0') + ' MIN'; if (lbl !== key) { key = lbl; cx.fillStyle = '#0f2a1a'; cx.fillRect(0, 0, 512, 160); stencil(cx, lbl, 256, 84, 62, '#ffd23a', { max: 480 }); ctex.needsUpdate = true; } };
  g.userData.set({ hours: 0 }); g.userData.faceY = Y; return noCheck(g); }

export function wallClock(T) { const M = mats(T), g = new T.Group(); g.name = 'wallClock'; const k = makeKit(T, g), R = 0.22;
  k.cyl(R + 0.03, R + 0.03, 0.05, M.oakD, 0, 0, 0.025, { rot: [Math.PI / 2, 0, 0], seg: 32 });
  const face = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(128, 128, 122, 0, TAU); x.fill(); x.strokeStyle = INKC; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 8; x.beginPath(); x.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); x.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); x.stroke(); } });
  const f = new T.Mesh(new T.CircleGeometry(R, 32), new T.MeshStandardMaterial({ map: face, roughness: 0.5 })); f.position.z = 0.052; f.userData.inkClass = 'hidden'; f.userData.noCheck = true; g.add(f);
  const hand = (len, wid, z) => { const h = new T.Group(); h.position.z = z; g.add(h); const m = new T.Mesh(new T.BoxGeometry(wid, len, 0.008), new T.MeshStandardMaterial({ color: '#17121c', roughness: 0.4 })); m.position.y = len / 2 - 0.02; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; h.add(m); return h; };
  const hh = hand(R * 0.55, 0.022, 0.058), mh = hand(R * 0.85, 0.014, 0.062);
  g.userData.set = (q) => { const s = q.spin ?? 0; mh.rotation.z = -s * TAU; hh.rotation.z = -s * TAU / 12; }; return noCheck(g); }

// ================================================================= SMALL PROPS =======================================
export function ruleBook(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'ruleBookT'; const k = makeKit(T, g), W = 0.3, H = 0.4, D = 0.09;
  const cover = canvasTex(T, 384, 512, (x, w, h) => { x.fillStyle = '#8a1e22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8c060'; x.lineWidth = 10; x.strokeRect(22, 22, w - 44, h - 44); x.lineWidth = 3; x.strokeRect(36, 36, w - 72, h - 72);
    stencil(x, o.title || 'TRADITION', w / 2, h * 0.42, 62, '#f4d27a', { font: SERIF(62), max: w - 80 }); stencil(x, 'RULES OF PLAY', w / 2, h * 0.56, 28, '#f4d27a', { font: SERIF(28, 700) }); stencil(x, 'EST. 1877', w / 2, h * 0.84, 26, '#f4d27a', { font: SERIF(26, 700) }); });
  const pages = new T.MeshStandardMaterial({ color: '#f4ecd6', roughness: 0.9 }), cm = new T.MeshStandardMaterial({ map: cover, roughness: 0.55 }), back = new T.MeshStandardMaterial({ color: '#8a1e22', roughness: 0.55 });
  const b = new T.Mesh(new T.BoxGeometry(W, H, D), [pages, back, pages, pages, cm, back]); b.castShadow = true; b.userData.inkClass = 'hidden'; g.add(b);
  k.box(0.02, H + 0.01, D + 0.012, M.redD, -W / 2 - 0.004, 0, 0, { r: 0.006 }); g.userData.size = [W, H, D]; return noCheck(g); }

// a wall calendar: a big year header and a month grid; set({ year, flip }) — flip 0..1 lifts the top page away
export function calendar(T) { const M = mats(T), g = new T.Group(); g.name = 'calendar'; const W = 0.9, H = 1.15;
  const pageTex = (y) => cache(T, 'cal' + y, () => canvasTex(T, 360, 460, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5a36'; x.fillRect(0, 0, w, 150); x.fillStyle = '#5a2a78'; x.fillRect(0, 150, w, 14);
    stencil(x, String(y), w / 2, 80, 110, '#ffffff', { stroke: INKC, sw: 10 }); stencil(x, 'JUNE', w / 2, 196, 34, INKC);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const n = j * 7 + i - 1; if (n < 0 || n > 29) continue; x.fillStyle = (n === 21 || n === 22 || n === 23) ? '#d8261c' : '#4a4a52'; x.font = FONT(26, 700); x.textAlign = 'center'; x.fillText(String(n + 1), 30 + i * 50, 250 + j * 44); }
    x.strokeStyle = '#c8c4b8'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); }));
  const base = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: pageTex(2010), roughness: 0.8 })); base.userData.inkClass = 'hidden'; base.userData.noCheck = true; g.add(base);
  const hinge = new T.Group(); hinge.position.set(0, H / 2, 0.006); g.add(hinge); const top = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: pageTex(2010), roughness: 0.8, side: T.DoubleSide })); top.position.y = -H / 2; top.userData.inkClass = 'hidden'; top.userData.noCheck = true; hinge.add(top);
  const bar = new T.Mesh(new T.BoxGeometry(W + 0.04, 0.05, 0.03), M.brass); bar.position.set(0, H / 2, 0.01); g.add(bar);
  g.userData.set = (q) => { const y = q.year ?? 2010, f = clamp(q.flip ?? 0); base.material.map = pageTex(f > 0 ? y + 1 : y); top.material.map = pageTex(y); top.visible = f > 0 && f < 1; hinge.rotation.x = -f * 2.4; base.material.needsUpdate = top.material.needsUpdate = true; if (f >= 1) base.material.map = pageTex(y + 1); };
  g.userData.pageTex = pageTex; g.userData.size = [W, H]; return noCheck(g); }
export function calPage(T, year) { const g = new T.Group(); g.name = 'calPage'; const c = calendar(T); const tex = c.userData.pageTex(year);
  const m = new T.Mesh(new T.PlaneGeometry(0.9, 1.15), new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide })); m.userData.inkClass = 'hidden'; m.castShadow = true; g.add(m); return noCheck(g); }

// a family board game: a square board with a long looping track, four pawns, two dice. origin at the board's centre (lying flat)
export function boardGame(T) { const M = mats(T), g = new T.Group(); g.name = 'boardGame'; const k = makeKit(T, g), S = 0.56;
  const tex = canvasTex(T, 768, 768, (x, w, h) => { x.fillStyle = '#f4ecd6'; x.fillRect(0, 0, w, h); const cols = ['#e0322a', '#ffc81c', '#2a8a4a', '#1f5ad8', '#ff7a1a', '#7a4ad0'];
    for (let ring = 0; ring < 4; ring++) { const m = 50 + ring * 80, n = 12 - ring * 2; for (let side = 0; side < 4; side++) for (let i = 0; i < n; i++) { const L = w - 2 * m, s = L / n, u = m + i * s, cc = cols[(i + side + ring) % 6];
      let px, py; if (side === 0) { px = u; py = m; } else if (side === 1) { px = w - m - s; py = u; } else if (side === 2) { px = w - u - s; py = h - m - s; } else { px = m; py = h - u - s; }
      x.fillStyle = cc; x.fillRect(px + 3, py + 3, s - 6, s - 6); x.strokeStyle = INKC; x.lineWidth = 3; x.strokeRect(px + 3, py + 3, s - 6, s - 6); } }
    x.fillStyle = '#1f5a36'; x.beginPath(); x.arc(w / 2, h / 2, 70, 0, TAU); x.fill(); stencil(x, 'FINISH?', w / 2, h / 2 + 4, 34, '#ffffff', { stroke: INKC, sw: 6 }); x.strokeStyle = INKC; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  const b = new T.Mesh(new T.BoxGeometry(S, 0.012, S), [M.cream, M.cream, new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }), M.cream, M.cream, M.cream]); b.position.y = 0.006; b.castShadow = true; b.userData.inkClass = 'hidden'; g.add(b);
  const pawns = [M.red, M.yellow, M.green, M.blue].map((m) => { const p = new T.Group(); g.add(p); const kk = makeKit(T, p); kk.lathe([[0, 0], [0.016, 0], [0.016, 0.006], [0.008, 0.018], [0.006, 0.03], [0, 0.03]], m, 0, 0, 0, { seg: 12 }); kk.sph(0.009, m, 0, 0.036, 0, { seg: 10 }); return p; });
  const dice = [0, 1].map(() => { const d = new T.Group(); g.add(d); const kk = makeKit(T, d); kk.box(0.022, 0.022, 0.022, M.white, 0, 0, 0, { r: 0.004 }); for (const [a, b2, c] of [[0, 0, 0.0115], [0.0115, 0.005, 0.005], [-0.005, 0.0115, -0.005]]) kk.sph(0.0028, M.black, a, b2, c, { seg: 6 }); return d; });
  // the outer ring path for pawns: u 0..1 around the board
  const track = (u) => { const m = 0.25 * S / 6.2, L = S / 2 - 0.05, q = ((u % 1) + 1) % 1 * 4, side = Math.floor(q), f = q - side; const pts = [[-L, -L], [L, -L], [L, L], [-L, L], [-L, -L]]; const a = pts[side], c = pts[side + 1]; return [lerp(a[0], c[0], f), lerp(a[1], c[1], f)]; };
  g.userData.set = (q) => { const t = q.t ?? 0; pawns.forEach((p, i) => { const hop = Math.floor(t * 1.6 + i * 0.37), f = (t * 1.6 + i * 0.37) % 1, u = (i * 0.23 + (hop + Math.min(1, f * 2.5)) * 0.04); const [px, pz] = track(u); p.position.set(px + (i % 2) * 0.012, 0.012 + Math.sin(Math.min(1, f * 2.5) * Math.PI) * 0.03, pz + (i > 1 ? 0.012 : 0)); });
    const roll = q.roll ?? -1; dice.forEach((d, i) => { const k2 = roll < 0 ? 1 : clamp(roll), base = [0.08 + i * 0.04, 0.12 - i * 0.03]; d.position.set(lerp(-0.2, base[0], k2), 0.023 + 0.06 * Math.abs(Math.sin(k2 * Math.PI * 3)) * (1 - k2), lerp(0.25, base[1], k2)); d.rotation.set((1 - k2) * 9 + i, (1 - k2) * 6 + i * 2, (1 - k2) * 7); }); };
  g.userData.set({ t: 0 }); g.userData.size = S; return noCheck(g); }

export function pizzaBox(T, i = 0) { const M = mats(T), g = new T.Group(); g.name = 'pizzaBox'; const S = 0.4, Hh = 0.045;
  const top = cache(T, 'pz' + (i % 3), () => canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#e8c890'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,80,30,.4)'; x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20);
    x.fillStyle = ['#d8261c', '#1f8a4a', '#1f5ad8'][i % 3]; x.beginPath(); x.arc(w / 2, h / 2 - 10, 62, 0, TAU); x.fill(); stencil(x, 'PIZZA', w / 2, h / 2 - 8, 40, '#ffffff'); stencil(x, 'HOT & FRESH', w / 2, h * 0.82, 22, '#6a3a1a'); }));
  const m = new T.Mesh(new T.BoxGeometry(S, Hh, S), [M.cardboard, M.cardboard, new T.MeshStandardMaterial({ map: top, roughness: 0.85 }), M.cardboard, M.cardboard, M.cardboard]); m.position.y = Hh / 2; m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m); g.userData.h = Hh; return noCheck(g); }

export function plaque(T) { const M = mats(T), g = new T.Group(); g.name = 'plaque'; const k = makeKit(T, g), W = 1.0, H = 0.55;
  k.box(W + 0.06, H + 0.06, 0.04, M.bronze, 0, 0, 0, { r: 0.01 });
  const tex = canvasTex(T, 640, 352, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#c89048'); gr.addColorStop(1, '#8a5a28'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3a18'; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28);
    stencil(x, 'THE LONGEST MATCH', w / 2, 70, 46, '#3a2410', { font: SERIF(46) }); stencil(x, '22 - 24 JUNE 2010', w / 2, 140, 34, '#3a2410', { font: SERIF(34, 700) }); stencil(x, '6-4  3-6  6-7  7-6  70-68', w / 2, 210, 40, '#3a2410', { font: SERIF(40) }); stencil(x, '11 HOURS 5 MINUTES', w / 2, 280, 34, '#3a2410', { font: SERIF(34, 700) }); });
  const p = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.5 })); p.position.z = 0.022; p.userData.inkClass = 'hidden'; g.add(p); return noCheck(g); }

export function tennisBall(T, o = {}) { const g = new T.Group(); g.name = 'tennisBallB'; const R = o.r ?? 0.034;
  const tex = cache(T, 'tball', () => canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#d8ec3a'; x.fillRect(0, 0, w, h); const r = K.rng(2); for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,200,.25)' : 'rgba(120,140,20,.2)'; x.fillRect(r() * w, r() * h, 2, 2); }
    x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64 * w, v = h / 2 + Math.sin(i / 64 * TAU * 2) * h * 0.28; i ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); }));
  const m = new T.Mesh(new T.SphereGeometry(R, 18, 12), new T.MeshStandardMaterial({ map: tex, roughness: 0.9 })); m.castShadow = true; m.userData.inkClass = 'hidden'; g.add(m); return noCheck(g); }
export function racket(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'racketB'; const k = makeKit(T, g);
  k.cyl(0.016, 0.014, 0.2, M.black, 0, 0.1, 0, { seg: 8 }); k.cyl(0.009, 0.009, 0.16, o.col ? new T.MeshStandardMaterial({ color: o.col, roughness: 0.4 }) : M.white, -0.025, 0.27, 0, { rot: [0, 0, 0.22], seg: 6 }); k.cyl(0.009, 0.009, 0.16, o.col ? new T.MeshStandardMaterial({ color: o.col, roughness: 0.4 }) : M.white, 0.025, 0.27, 0, { rot: [0, 0, -0.22], seg: 6 });
  const ring = new T.Mesh(new T.TorusGeometry(1, 0.012, 6, 32), o.col ? new T.MeshStandardMaterial({ color: o.col, roughness: 0.4 }) : M.white); ring.scale.set(0.125, 0.16, 1); ring.position.y = 0.5; ring.userData.inkClass = 'hidden'; g.add(ring);
  const st = canvasTex(T, 128, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(240,240,230,.9)'; x.lineWidth = 2; for (let i = 0; i < w; i += 9) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 9) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
  const s = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ map: st, transparent: true, side: T.DoubleSide, depthWrite: false })); s.scale.set(0.118, 0.152, 1); s.position.y = 0.5; s.userData.inkClass = 'hidden'; g.add(s);
  return noCheck(g); }
