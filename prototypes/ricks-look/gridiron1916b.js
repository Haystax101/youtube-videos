// gridiron1916b.js: second-half sets and props for ep 074 "This football team lost a game 222-0" (agent B, beats 7-13).
// Studio-finish sets: every set's userData carries kind, classes + mirror for studio.js wrap, indoors, marks, update(t).
// Same kit as brawn2009b.js: bevelled shapes with baked ink normals (interiors.js makeKit), plain matte MeshStandard paint (studio.js
// lays the scanned surfaces over it), canvas text. 1 unit = 1 m, y up, floor y = 0, the camera side is +z, people face +z.
// Every update is a pure function of its arguments (frames render out of order). NO real logos: Georgia Tech is the plain word
// TECH and an invented gold "T" pennant, the newspaper is the invented "THE DAILY GRIDIRON", the trophy is a generic bronze runner.
//
//   import * as GB from '../../prototypes/ricks-look/gridiron1916b.js';
// ---- LIGHT (copy into the page's LOOK table before makeEnv: Object.assign(X.LOOK, GB.looks(THREE, X.LOOK))) ----
//   press16 (the press box: low autumn sun from the front-left rakes in under the roof edge), hoffice16 (Heisman's office: one
//   hard window on the -x wall), garden (a bright suburban afternoon), stage22 (the modern awards night: one hard top spot).
// ---- SETS (Groups for X.addSet) ----
//   GB.pressBox(T)     1916 wooden press box up in the stand, open to the field at +z: counter (top y 1.05, front z 0.95), typewriters,
//     a telegraph key, pennant bunting, a chalk board "TECH v CUMBERLAND", the stand roof and the field far below in front.
//     marks: reporter (stands behind the counter, faces +z), mate (a second reporter typing, left), counter (y, z of the top front).
//     update(t): the bunting flutters, the telegraph lamp blinks.
//   GB.diamond(T, o)   spring 1916 baseball diamond: BP.ballpark (ballpark1938.js) with its sign made plain, plus the 22-0 board in
//     foul ground on the third-base side (marks.board, facing +x) and Cumberland bunting. Home plate at the origin, fair toward -z.
//     marks: all of BP's (home, mound, batter, catcher, ump, dugout ...) and board (board foot centre), cheer [3] (in front of the
//     board), glare [2] (Tech fielders by the board), ringers [2] (two ringers by home), pointer (a Tech fielder pointing at them).
//     userData.board.set({ cum 0..1 (the "22" plate swings down), flash 0..1 }). userData.cam = the page camera (crowd culling).
//   GB.office(T)       Heisman's 1916 office (LOOK hoffice16): panelled walls, a window on the -x wall, the desk (top y 0.78, front
//     z -0.25), a wall calendar (userData.calendar), the "22" card pinned on the wall, a football, a megaphone, a trophy shelf, a
//     gold "T" pennant. marks: coach (behind the desk, faces +z), calendar (centre of its face), card (the pinned card's centre).
//   GB.garden(T, A)    blueridge.js front yard with a finish ribbon on two canes (z 2.4) for the brothers' race.
//     marks: start [2] (little, big), finish [2]. userData.tape.set({ k: 0..1 broken }).
//   GB.lane(T, A)      blueridge.js mountain road (road along x at z -4) with a FINISH banner over the road at x 2 and a
//     "1 MILE" signpost (userData.sign.set({ pop })). The pickup truck is removed. marks: finish (centre of the road under the
//     banner), far (a spot about 50 m back down the road), sign (signpost foot).
//   GB.awards(T)       a modern awards stage (LOOK stage22): stage top y 0.5, an LED wall, trusses with spot cans whose beams sweep,
//     a trapdoor plinth that lifts the trophy (userData.lift(k) 0..1; marks.plinth = top centre at k = 1), a lectern, audience
//     silhouettes in front. Confetti: userData.burst = t0. marks: winner, host, plinth, stageY.
//   GB.fieldStandin(T), GB.boardStandin(T): only for building before agent A's field and scoreboard exist.
// ---- PROPS ----
//   GB.newspaper(T)    a broadsheet front page held open (portrait 0.44 x 0.6, faces +z, origin bottom centre): headline TECH 222
//     CUMBERLAND 0 and the line "BEST PLAY: A RUN THAT LOST SIX YARDS"; userData.set({ under 0..1 }) draws a red pencil line under
//     it. userData.grip = { l, r } (local points at the top corners), userData.line (local centre of the underlined line).
//   GB.pencil(T)       a yellow pencil, origin at the tip, along +y.   GB.notebook(T) a reporter's notebook (origin at the spine).
//   GB.numCard(T)      the white "22" card (0.7 x 0.42, faces +z, origin centre): userData.set({ third 0..1 }) slides the two 2s left
//     and pops a red third 2 in. userData.grip = { l, r }.
//   GB.calendar(T)     a 1916 wall calendar (faces +z, origin top centre): userData.set({ page }) page 0 = MAY ... 5 = OCTOBER;
//     fractional page tears the top sheet off (it flaps away and falls).
//   GB.trophy(T)       a generic bronze stiff-arm runner on a black base (0.62 tall, origin at the base): userData.grip = { l, r }.
//   GB.megaphone(T)    a 1916 card megaphone (origin at the mouthpiece, along +z).
// ---- PEOPLE (makeSticky specs; call GB.dress(T, c, kind) once after makeSticky) ----
//   reporterSpec() (boater, brown suit, bow tie; dress 'boater'), mateSpec(), cumbBallSpec(i) (Cumberland baseball: cream flannel,
//   maroon trim, cap; dress 'cap'), ringerSpec(i) (two big moustached ringers; dress 'cap'), techBallSpec(i) (Tech baseball: grey
//   with gold trim; dress 'cap'), littleSpec(), bigSpec(), winnerSpec() (a modern player in a dark suit), hostSpec(),
//   and stand-ins for agent A's people: playerStandSpec(), heismanStandSpec(), techStandSpec(i).
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import * as BP from './ballpark1938.js';
import * as BR from './blueridge.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - Math.floor(x);
const hash = (i) => frac(Math.sin(i * 127.1 + 311.7) * 43758.5453);
const INKC = '#17121c', MAROON = '#7a1e2c', GOLD = '#d8a82a', CREAM = '#f2ead6';
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const noChk = (g) => { g.traverse(q => (q.userData.noCheck = true)); return g; };
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px) => `800 ${px}px Poppins, Arial Black, sans-serif`;
const serif = (px, w = 800) => `${w} ${px}px Georgia, 'Times New Roman', 'DejaVu Serif', serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.75, ...o.m });
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
// a limb between two points (cylinder with ball ends)
const limb = (T, k, a, b, r, m, o = {}) => { const A0 = V3(T, ...a), B0 = V3(T, ...b), L = A0.distanceTo(B0), q = k.cyl(r, r * (o.taper ?? 1), L, m, 0, 0, 0, { seg: o.seg ?? 12, p: o.p });
  q.position.copy(A0).lerp(B0, 0.5); q.quaternion.setFromUnitVectors(V3(T, 0, 1, 0), B0.clone().sub(A0).normalize()); if (o.ends !== false) { k.sph(r, m, ...a, { p: o.p, seg: 10 }); k.sph(r * (o.taper ?? 1), m, ...b, { p: o.p, seg: 10 }); } return q; };
// fake newsprint lines
const newsLines = (x, x0, y0, w, n, lh = 16, c = 'rgba(40,34,30,.55)') => { x.fillStyle = c; for (let i = 0; i < n; i++) { const ww = w * (i % 7 === 6 ? 0.55 : 0.9 + 0.1 * hash(i + x0)); x.fillRect(x0, y0 + i * lh, ww, lh * 0.42); } };
const wrapText = (x, s, cx, y, maxW, lh) => { const words = s.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { x.fillText(line, cx, yy); line = w; yy += lh; } else line = t; } if (line) x.fillText(line, cx, yy); return yy; };

// ================================================================ LIGHT kinds ===========================================
export function looks(T, LOOK) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize(), out = {};
  const day = LOOK.day || {}, room = LOOK.room || {}, stage = LOOK.stage || {};
  const strip = (q) => { const { key, ...r } = q; void key; return r; };
  out.press16 = { ...strip(day), base: 'day', exp: 0.98, dir: vn(0.55, 0.52, 0.66), sun: [3.6, 3.1, 2.4], amb: [[0.42, 0.44, 0.58], [0.26, 0.22, 0.2]], haze: 0, dust: 0.45,
    cast: { tint: [1.0, 0.93, 0.84], amb: '#9a8aa8', rim: '#ffe2a8', lit: [1.5, 1.3, 1.08], shade: [0.56, 0.48, 0.66], side: 0.28, form: 0.95 } };
  out.hoffice16 = { ...strip(room), base: 'day', fog: ['#c8b8a4', 25, 90], exp: 1.02, dir: vn(-0.85, 0.5, 0.25), sun: [3.6, 2.9, 2.1], amb: [[0.36, 0.30, 0.32], [0.22, 0.16, 0.14]], haze: 0.05, dust: 0.5,
    windows: [{ c: [-3.4, 1.75, -0.9], u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: 1.3, h: 1.5, col: [1.3, 1.1, 0.85] }], bounce: { p: [0, 0.4, 0], col: [0.6, 0.42, 0.26] },
    cast: { tint: [0.99, 0.89, 0.79], amb: '#94809e', rim: '#ffd8a0', lit: [1.48, 1.2, 0.95], shade: [0.5, 0.42, 0.6], side: 0.3, form: 0.95 } };
  out.garden = { ...strip(day), base: 'day', exp: 0.92, dir: vn(0.6, 0.7, 0.4), sun: [3.6, 3.2, 2.5], dust: 0.0 };
  out.stage22 = { ...strip(stage), base: 'night', exp: 1.04, dir: vn(0.35, 1, 0.45), sun: [3.0, 2.85, 2.6], amb: [[0.30, 0.30, 0.52], [0.12, 0.11, 0.2]], haze: 0, dust: 0.35,
    cast: { tint: [0.96, 0.92, 0.9], amb: '#8a80b8', rim: '#ffe8c0', lit: [1.45, 1.36, 1.24], shade: [0.48, 0.44, 0.7], side: 0.3, form: 0.95 } };
  return out; }

// ================================================================ PEOPLE ================================================
const shoe = '#2a1a14';
export const reporterSpec = () => ({ bean: true, seed: 7611, hat: 'bowler', hatC: '#e2c47a', hair: '#5a3a22', hairStyle: 'side', tache: true, tacheC: '#5a3a22', glasses: true, brows: 'thick',
  costume: { base: '#f4f0e6', coat: '#8a6a44', lapels: '#6e5232', cravat: '#c8202c', buttons: '#3a2a1a', trousers: '#7a5c3a', seed: 7611 }, sleeve: '#8a6a44', legC: '#6a4e30', shoe });
export const mateSpec = () => ({ bean: true, seed: 7612, hat: 'homburg', hatC: '#4a4a56', hair: '#2a1a14', hairStyle: 'side', brows: 'thick',
  costume: { base: '#f2f0ea', vest: '#3a3a48', braces: '#c8202c', trousers: '#3a3a48', seed: 7612 }, sleeve: '#f2f0ea', legC: '#3a3a48', shoe });
export const cumbBallSpec = (i = 0, o = {}) => ({ bean: true, seed: 7620 + i, hat: 'flatcap', hatC: MAROON, hair: ['#3a2416', '#c8944a', '#1a1214', '#6a3a1e'][i % 4], hairStyle: 'side', brows: 'thick',
  costume: { base: CREAM, collar: MAROON, buttons: MAROON, belt: MAROON, buckle: '#d8c8a0', trousers: CREAM, seed: 7620 + i }, sleeve: CREAM, legC: MAROON, shoe: '#17121c', ...o });
export const ringerSpec = (i = 0) => cumbBallSpec(4 + i, { seed: 7630 + i, tache: true, tacheC: ['#2a1a12', '#8a4a1e'][i % 2], hair: ['#2a1a12', '#8a4a1e'][i % 2], wide: 1.12, brows: 'thick', browC: ['#2a1a12', '#8a4a1e'][i % 2], stubble: true });
export const techBallSpec = (i = 0, o = {}) => ({ bean: true, seed: 7640 + i, hat: 'flatcap', hatC: GOLD, hair: ['#2a1a12', '#b87a3a', '#4a2e1a'][i % 3], hairStyle: 'side', brows: 'thick',
  costume: { base: '#c4c2bc', collar: GOLD, buttons: GOLD, belt: '#2a2a32', buckle: GOLD, trousers: '#c4c2bc', seed: 7640 + i }, sleeve: '#c4c2bc', legC: GOLD, shoe: '#17121c', ...o });
export const littleSpec = () => ({ bean: true, seed: 7651, hat: 'none', hair: '#c8742a', hairStyle: 'bowl', R: 0.25, top: 1.0, hip: 0.52, costume: { base: '#f0c43a', patch: '#e0453a', trousers: '#3a6ab8', seed: 7651 }, sleeve: '#f0c43a', legC: '#e8c8b0', shoe: '#e0453a' });
export const bigSpec = () => ({ bean: true, seed: 7652, hat: 'none', hair: '#5a3418', hairStyle: 'side', brows: 'thick', R: 0.25, top: 1.18, hip: 0.64, costume: { base: '#2f8ad8', collar: '#ffffff', trousers: '#2a2e3a', seed: 7652 }, sleeve: '#2f8ad8', legC: '#e8c8b0', shoe: '#f4f1ea' });
export const winnerSpec = () => ({ bean: true, seed: 7661, hat: 'none', hair: '#1a1214', hairStyle: 'side', brows: 'thick', costume: { base: '#ffffff', coat: '#1e2440', lapels: '#141830', cravat: '#d8a82a', buttons: '#141830', trousers: '#1e2440', seed: 7661 }, sleeve: '#1e2440', legC: '#1e2440', shoe: '#141418' });
export const hostSpec = () => ({ bean: true, seed: 7662, hat: 'none', hair: '#d8c8b0', hairStyle: 'side', glasses: true, costume: { base: '#ffffff', coat: '#2a1a2e', lapels: '#1a1020', cravat: '#17121c', buttons: '#1a1020', trousers: '#2a1a2e', seed: 7662 }, sleeve: '#2a1a2e', legC: '#2a1a2e', shoe: '#141418' });
// stand-ins for agent A's cast (gridiron1916.js): used only when the page has none
export const playerStandSpec = () => ({ bean: true, seed: 7601, hat: 'aviator', hatC: '#6a4022', hair: '#c8944a', hairStyle: 'side', wide: 0.9, costume: { base: MAROON, patch: '#d8c8a0', trousers: '#c8b88a', seed: 7601 }, sleeve: MAROON, legC: '#7a5a3a', shoe: '#2a1a14' });
export const heismanStandSpec = () => ({ bean: true, seed: 7602, hat: 'flatcap', hatC: '#4a4038', hair: '#5a4a3a', hairStyle: 'side', brows: 'thick', costume: { base: '#f2f0ea', coat: '#3a3430', lapels: '#2a2420', cravat: '#17121c', buttons: '#1a1410', trousers: '#2a2622', seed: 7602 }, sleeve: '#3a3430', legC: '#2a2622', shoe: '#17121c' });
export const techStandSpec = (i = 0) => ({ bean: true, seed: 7603 + i, hat: 'aviator', hatC: '#5a3a1e', hair: '#2a1a12', hairStyle: 'side', wide: 1.12, brows: 'thick', costume: { base: GOLD, patch: '#ffffff', trousers: '#e8e0c8', seed: 7603 + i }, sleeve: GOLD, legC: '#ffffff', shoe: '#17121c' });

// boater: a flat-topped straw hat with a ribbon band, in the hats.js frame (origin = head centre), replacing the stock hat's meshes
function boaterGeo(T) { const g = new T.Group(), k = makeKit(T, g), straw = std(T, '#e6c878', { roughness: 0.85 }), band = std(T, '#1f2f6a', { roughness: 0.6 }), ink = basic(T, INKC);
  const cr = 0.2, h = 0.11, y0 = 0.13; k.cyl(cr, cr * 1.02, h, straw, 0, y0 + h / 2, 0, { seg: 40 }); k.cyl(cr + 0.004, cr + 0.006, 0.04, band, 0, y0 + 0.022, 0, { seg: 40, ink: 'none' });
  k.cyl(0.36, 0.36, 0.014, straw, 0, y0 - 0.004, 0, { seg: 48 }); const rim = new T.Mesh(new T.TorusGeometry(0.36, 0.009, 6, 48).rotateX(PI / 2), straw); rim.position.y = y0 - 0.004; g.add(rim);
  void ink; return g; }
export function dress(T, c, kind) {
  if (kind === 'boater' && c.hat) { const m = c.hat.children[0]; if (m) { m.children.slice().forEach(q => (q.visible = false)); const b = boaterGeo(T); b.traverse(q => (q.userData.noCheck = true)); m.add(b); } }
  if (kind === 'cap') BP.capBill(T, c, {});
  return c; }

// ================================================================ PROPS ================================================
export function newspaper(T) { const g = new T.Group(); g.name = 'newspaper16'; const W = 0.44, H = 0.6, N = 10;
  const draw = (u) => canvasTex(T, 880, 1200, (x, w, h) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h); const r = K.rng(4); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,96,60,${0.03 + r() * 0.05})`; x.fillRect(r() * w, r() * h, 2 + r() * 4, 1 + r() * 2); }
    x.fillStyle = '#1e1a18'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = serif(84); x.fillText('The Daily Gridiron', w / 2, 100);
    x.fillRect(40, 120, w - 80, 5); x.font = serif(24, 600); x.fillText('ATLANTA  ·  SUNDAY, OCTOBER 8, 1916  ·  FIVE CENTS', w / 2, 152); x.fillRect(40, 166, w - 80, 3);
    x.font = serif(104); x.fillText('TECH 222', w / 2, 290); x.fillText('CUMBERLAND 0', w / 2, 400);
    x.fillRect(110, 430, w - 220, 4); x.font = serif(46, 700); const yl = wrapText(x, 'BEST PLAY OF THE DAY: A RUN THAT LOST SIX YARDS', w / 2, 492, w - 120, 56);
    if (u > 0) { x.strokeStyle = '#d0201a'; x.lineWidth = 10; x.lineCap = 'round'; const L = (w - 160) * u; x.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24, px = 80 + L * k, py = yl + 20 + 4 * Math.sin(k * 18); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.beginPath(); for (let i = 0; i <= 24; i++) { const k = i / 24, px = 90 + L * k, py = yl + 34 + 3 * Math.sin(k * 15 + 1); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    // a column photo: the scoreboard, then columns of type
    x.fillStyle = '#3a342e'; x.fillRect(60, 610, 360, 250); x.fillStyle = '#d8d0bc'; x.font = font(78); x.fillText('222', 240, 715); x.fillText('0', 240, 820); x.fillStyle = '#1e1a18'; x.font = serif(22, 600); x.fillText('The board at Grant Field.', 240, 892);
    newsLines(x, 470, 616, 350, 17); newsLines(x, 60, 920, 360, 15); newsLines(x, 470, 920, 350, 15); x.fillRect(445, 610, 2, 540); });
  const TX = [...Array(N + 1)].map((_, i) => draw(i / N));
  const geo = new T.PlaneGeometry(W, H, 10, 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const xx = p.getX(i), yy = p.getY(i); p.setZ(i, 0.025 * Math.cos(xx / W * PI) + 0.012 * (yy / H)); } geo.translate(0, H / 2, 0); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: TX[0], color: '#c8c4bc', roughness: 0.9, side: T.DoubleSide })); m.castShadow = true; m.userData.noInk = false; g.add(m);
  g.userData.set = ({ under = 0 } = {}) => { m.material.map = TX[Math.round(clamp(under) * N)]; };
  g.userData.grip = { l: new T.Vector3(-W * 0.46, H * 0.82, 0.02), r: new T.Vector3(W * 0.46, H * 0.82, 0.02) }; g.userData.line = new T.Vector3(0, H * (1 - 520 / 1200), 0.03); g.userData.lineW = W * 0.82; g.userData.W = W; g.userData.H = H;
  return noChk(g); }

export function pencil(T) { const g = new T.Group(); g.name = 'pencil'; const k = makeKit(T, g); k.cyl(0.0045, 0.0045, 0.15, std(T, '#f2c22a', { roughness: 0.5 }), 0, 0.095, 0, { seg: 6 }); k.cyl(0.0045, 0.0005, 0.02, std(T, '#e8c8a0'), 0, 0.01, 0, { seg: 6, rot: [PI, 0, 0] }); k.cyl(0.005, 0.005, 0.016, std(T, '#e07a8a'), 0, 0.177, 0, { seg: 8 }); return noChk(g); }
export function notebook(T) { const g = new T.Group(); g.name = 'notebook'; const k = makeKit(T, g); const tx = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#f8f4e8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(80,110,170,.5)'; x.lineWidth = 2; for (let y = 40; y < h; y += 24) { x.beginPath(); x.moveTo(10, y); x.lineTo(w - 10, y); x.stroke(); } x.strokeStyle = '#2a2430'; x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); let px = 16, py = 34 + i * 24; x.moveTo(px, py); for (let j = 0; j < 14; j++) { px += 8 + 6 * hash(i * 9 + j); x.lineTo(px, py - 6 * hash(j + i)); } x.stroke(); } x.fillStyle = '#c8201a'; x.font = font(30); x.fillText('-6 YDS!', 40, 230); });
  k.box(0.11, 0.16, 0.012, std(T, '#3a2a22'), 0, 0.08, -0.006, { r: 0.003 }); const pg = new T.Mesh(new T.PlaneGeometry(0.1, 0.15), printed(T, tx)); pg.position.set(0, 0.08, 0.001); g.add(pg); return noChk(g); }

export function numCard(T) { const g = new T.Group(); g.name = 'card22'; const k = makeKit(T, g), W = 0.7, H = 0.42;
  k.box(W, H, 0.012, std(T, '#f6f2e6', { roughness: 0.85 }), 0, 0, -0.006, { r: 0.006 }); k.box(W + 0.02, 0.02, 0.014, std(T, '#c8201a'), 0, H / 2 - 0.04, -0.004, { r: 0.004 });
  const dig = (col) => canvasTex(T, 200, 300, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = serif(300, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = INKC; x.strokeText('2', w / 2, h / 2 + 18); x.fillStyle = col; x.fillText('2', w / 2, h / 2 + 18); });
  const mk = (tex) => { const m = new T.Mesh(new T.PlaneGeometry(0.18, 0.27), new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.3, roughness: 0.7 })); m.userData.noInk = true; m.position.z = 0.002; g.add(m); return m; };
  const black = dig('#1e1a18'), red = dig('#d8201a'), D = [mk(black), mk(black), mk(red)];
  g.userData.set = ({ third = 0 } = {}) => { const s = ease(0, 0.5, third), p = clamp((third - 0.25) / 0.6), pop = p <= 0 ? 0 : p < 0.6 ? p / 0.6 * 1.25 : lerp(1.25, 1, (p - 0.6) / 0.4);
    D[0].position.x = lerp(-0.1, -0.21, s); D[1].position.x = lerp(0.1, 0.0, s); D[2].position.x = 0.21; D[2].visible = pop > 0.01; D[2].scale.setScalar(Math.max(0.001, pop)); D.forEach(d => (d.position.y = -0.01)); };
  g.userData.set({}); g.userData.grip = { l: new T.Vector3(-W / 2 + 0.03, -0.1, 0.01), r: new T.Vector3(W / 2 - 0.03, -0.1, 0.01) }; g.userData.W = W; g.userData.H = H; return noChk(g); }

const MONTHS = ['MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER'];
export function calendar(T) { const g = new T.Group(); g.name = 'calendar16'; const k = makeKit(T, g), W = 0.42, H = 0.58;
  const head = canvasTex(T, 420, 160, (x, w, h) => { x.fillStyle = '#7a1e2c'; x.fillRect(0, 0, w, h); x.fillStyle = '#f6e8c0'; x.font = serif(88, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1916', w / 2, h / 2 + 6); });
  k.box(W + 0.02, 0.16, 0.02, printed(T, head), 0, -0.08, 0.0, { r: 0.004 }); k.cyl(0.008, 0.008, 0.02, std(T, '#c8a040', { metalness: 0.6, roughness: 0.3 }), 0, 0.01, 0.0, { rot: [PI / 2, 0, 0] });
  const pageTex = MONTHS.map((mo, i) => canvasTex(T, 420, 420, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.fillStyle = i === 5 ? '#c8201a' : '#1e1a18'; x.font = serif(mo.length > 6 ? 58 : 74, 900); x.textAlign = 'center'; x.fillText(mo, w / 2, 80);
    x.fillStyle = '#3a342e'; x.font = serif(26, 600); for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const d = r * 7 + c + 1 - (i % 3); if (d > 0 && d <= 31) x.fillText(String(d), 40 + c * 57, 150 + r * 56); }
    if (i === 5) { x.strokeStyle = '#c8201a'; x.lineWidth = 7; x.beginPath(); x.arc(40 + 6 * 57, 150 + 0 * 56 - 9, 25, 0, TAU); x.stroke(); } }));
  const PH = H - 0.16, pg = (tex) => { const geo = new T.PlaneGeometry(W, PH); geo.translate(0, -PH / 2, 0); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.9, side: T.DoubleSide })); m.castShadow = false; m.userData.noInk = true; return m; };
  const under = pg(pageTex[0]), top = pg(pageTex[0]), fly = new T.Group(); under.position.set(0, -0.16, 0.006); g.add(under); fly.position.set(0, -0.16, 0.012); g.add(fly); fly.add(top);
  g.userData.set = ({ page = 0 } = {}) => { const p = clamp(page, 0, 5), n = Math.floor(p), f = p - n; under.material.map = pageTex[Math.min(5, n + (f > 0 ? 1 : 0))]; top.material.map = pageTex[n];
    if (f <= 0) { fly.position.set(0, -0.16, 0.012); fly.rotation.set(0, 0, 0); top.visible = true; return; }
    const a = ease(0, 0.35, f), fall = Math.max(0, f - 0.25); fly.position.set(0.14 * a + 0.5 * fall, -0.16 - 1.4 * fall * fall - 0.05 * a, 0.012 + 0.12 * a + 0.3 * fall); fly.rotation.set(-0.5 * a - 2 * fall, -0.4 * fall, -0.6 * a - 1.6 * fall); top.visible = f < 0.98; };
  g.userData.set({}); g.userData.W = W; g.userData.H = H; return noChk(g); }

export function megaphone(T) { const g = new T.Group(); g.name = 'megaphone16'; const k = makeKit(T, g); k.lathe([[0.03, 0], [0.035, 0.02], [0.16, 0.55], [0.165, 0.56], [0.15, 0.56], [0.025, 0.02]], std(T, '#d8a82a', { roughness: 0.6, side: T.DoubleSide }), 0, 0, 0, { rot: [PI / 2, 0, 0], seg: 28 });
  k.box(0.02, 0.1, 0.02, std(T, '#3a2a1a'), 0, -0.07, 0.12, {}); return noChk(g); }

// generic bronze stiff-arm runner: a football tucked in the right arm, the left arm straight out, mid-stride on a little turf plinth
export function trophy(T) { const g = new T.Group(); g.name = 'trophy22'; const k = makeKit(T, g), br = std(T, '#9a6430', { roughness: 0.26, metalness: 0.92 }), brD = std(T, '#6e4520', { roughness: 0.3, metalness: 0.92 }), blk = std(T, '#16141a', { roughness: 0.35 }), gold = std(T, '#e2b456', { roughness: 0.25, metalness: 0.85 });
  k.box(0.2, 0.12, 0.16, blk, 0, 0.06, 0, { r: 0.01 }); k.box(0.12, 0.02, 0.004, gold, 0, 0.065, 0.081, { r: 0.002 }); k.box(0.17, 0.02, 0.13, brD, 0, 0.13, 0, { r: 0.006 });
  const f = new T.Group(); f.position.set(0, 0.14, 0); f.scale.setScalar(1.0); g.add(f); const fk = makeKit(T, f), L = (a, b, r, m = br, o) => limb(T, fk, a, b, r, m, { p: f, ...o });
  // legs: left knee up forward, right leg pushing back
  L([0.025, 0.24, 0], [0.04, 0.17, 0.07], 0.018); L([0.04, 0.17, 0.07], [0.035, 0.08, 0.05], 0.015); L([0.035, 0.08, 0.05], [0.04, 0.06, 0.09], 0.012);
  L([-0.025, 0.24, 0], [-0.03, 0.14, -0.06], 0.018); L([-0.03, 0.14, -0.06], [-0.03, 0.02, -0.11], 0.015); L([-0.03, 0.02, -0.11], [-0.03, 0.005, -0.075], 0.012);
  // torso leaning forward, shoulders, head with a leather helmet
  const tor = fk.sph(0.05, br, 0, 0.3, 0.02, { seg: 14 }); tor.scale.set(1.05, 1.5, 0.8); tor.rotation.x = 0.35; fk.sph(0.042, br, 0, 0.245, 0.0, { seg: 12 }).scale.set(1.1, 0.8, 0.9);
  fk.sph(0.033, br, 0, 0.41, 0.07, { seg: 14 }); const hel = fk.sph(0.036, brD, 0, 0.42, 0.064, { seg: 14 }); hel.scale.set(1, 0.85, 1.05);
  // left arm: the stiff arm straight forward, flat palm; right arm round the ball
  L([0.05, 0.36, 0.04], [0.07, 0.38, 0.13], 0.013); L([0.07, 0.38, 0.13], [0.08, 0.39, 0.22], 0.011); fk.box(0.028, 0.038, 0.012, br, 0.08, 0.395, 0.232, { r: 0.004, rot: [0.2, 0, 0] });
  L([-0.05, 0.36, 0.03], [-0.07, 0.29, 0.05], 0.013); L([-0.07, 0.29, 0.05], [-0.035, 0.27, 0.09], 0.011); const ball = fk.sph(0.03, brD, -0.04, 0.29, 0.07, { seg: 14 }); ball.scale.set(0.75, 0.75, 1.3); ball.rotation.x = -0.4;
  g.userData.grip = { l: new T.Vector3(-0.11, 0.06, 0.02), r: new T.Vector3(0.11, 0.06, 0.02) }; g.userData.H = 0.62; return noChk(g); }

// ================================================================ SETS =================================================
// ---- the 1916 press box (LOOK press16) ------------------------------------------------------------------------------------
export async function pressBox(T) { const g = new T.Group(); g.name = 'pressbox16'; const k = makeKit(T, g);
  const wood = std(T, '#8a5a34'), woodD = std(T, '#5e3c22'), woodL = std(T, '#b88a58'), paint = std(T, '#e8dcc0'), green = std(T, '#2f5a3a'), iron = std(T, '#3a3a42', { roughness: 0.4, metalness: 0.5 }), brass = std(T, '#c8a040', { roughness: 0.3, metalness: 0.7 }), slate = std(T, '#22282a', { roughness: 0.9 }), cloth = std(T, '#f2ece0', { roughness: 0.95 });
  // floor, back wall (z -2), side walls, roof (y 2.6) with a deep front edge, the counter along the open front
  k.box(7, 0.1, 3.6, woodL, 0, -0.05, -0.2, { r: 0, cls: 'silhouette' });
  for (let i = 0; i < 16; i++) k.box(0.42, 2.6, 0.06, i % 2 ? wood : woodD, -3.15 + i * 0.42, 1.3, -2.03, { r: 0.008, cast: false });
  k.box(7, 0.12, 0.08, woodD, 0, 1.0, -1.98, { r: 0.01, cast: false });
  for (const s of [-1, 1]) { k.box(0.08, 2.6, 3.2, wood, s * 3.4, 1.3, -0.45, { r: 0.01 }); k.box(0.14, 2.7, 0.14, woodD, s * 3.35, 1.35, 1.0, { r: 0.01 }); }
  k.box(7.2, 0.1, 3.6, woodD, 0, 2.65, -0.3, { r: 0.01 }); k.box(7.2, 0.32, 0.12, green, 0, 2.48, 1.12, { r: 0.012 });
  for (let i = 0; i < 9; i++) k.box(0.1, 0.16, 3.4, woodD, -3.2 + i * 0.8, 2.52, -0.3, { r: 0.008, cast: false });
  // the counter: top y 1.05, front z 0.95, a front board with a painted PRESS sign
  k.box(6.6, 0.06, 0.6, woodL, 0, 1.05, 0.65, { r: 0.01 }); k.box(6.6, 1.0, 0.05, wood, 0, 0.5, 0.95, { r: 0.008 }); k.box(6.6, 0.09, 0.1, woodD, 0, 0.98, 0.95, { r: 0.01 });
  const ps = canvasTex(T, 900, 160, (x, w, h) => { x.fillStyle = '#2f5a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2e2b0'; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#f2e2b0'; x.font = serif(96, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRESS', w / 2, h / 2 + 6); });
  k.mesh(new T.PlaneGeometry(1.6, 0.28), printed(T, ps), -1.9, 0.62, 0.98, { ink: 'none' });
  // bunting along the roof front: triangles in maroon / gold / white, fluttering
  const BUNT = []; for (let i = 0; i < 18; i++) { const s = new T.Shape(); s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0, -0.32); s.closePath(); const m = new T.Mesh(new T.ShapeGeometry(s), std(T, [MAROON, GOLD, '#f4f0e6'][i % 3], { side: T.DoubleSide })); m.position.set(-3.1 + i * 0.365, 2.32, 1.2); mark(m, { noCheck: true }); g.add(m); BUNT.push(m); }
  // chalk board on the back wall: TECH v CUMBERLAND, a tally
  const cb = canvasTex(T, 800, 480, (x, w, h) => { x.fillStyle = '#25302c'; x.fillRect(0, 0, w, h); const r = K.rng(7); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; x.fillRect(r() * w, r() * h, 6 + r() * 30, 2); }
    x.fillStyle = '#f2f0e6'; x.font = '700 64px "Comic Sans MS", Poppins, sans-serif'; x.textAlign = 'left'; x.fillText('TECH  v  CUMBERLAND', 40, 90); x.font = '700 50px "Comic Sans MS", Poppins, sans-serif'; x.fillText('OCT 7  GRANT FIELD', 40, 160);
    x.strokeStyle = '#f2f0e6'; x.lineWidth = 6; for (let gI = 0; gI < 7; gI++) { for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(60 + gI * 100 + j * 16, 230); x.lineTo(60 + gI * 100 + j * 16, 300); x.stroke(); } x.beginPath(); x.moveTo(52 + gI * 100, 290); x.lineTo(120 + gI * 100, 240); x.stroke(); }
    x.fillText('TDs ... and more', 40, 380); });
  k.box(1.9, 1.15, 0.05, woodD, 1.6, 1.75, -1.96, { r: 0.01, cast: false }); k.mesh(new T.PlaneGeometry(1.78, 1.04), std(T, '#ffffff', { map: cb, roughness: 0.95 }), 1.6, 1.75, -1.93, { ink: 'none', cast: false });
  // pinned papers, a clock, coat hooks with a coat and a boater, a shelf of ink bottles
  for (let i = 0; i < 6; i++) { const m = k.box(0.22, 0.3, 0.004, cloth, -2.6 + i * 0.3 + 0.05 * Math.sin(i * 3), 1.6 + 0.12 * Math.sin(i * 2.1), -1.98, { r: 0, cast: false }); m.rotation.z = 0.08 * Math.sin(i * 5); }
  { const cl = k.group(-0.3, 2.05, -1.97, 0); const ck = makeKit(T, cl); ck.cyl(0.17, 0.17, 0.05, woodD, 0, 0, 0.02, { rot: [PI / 2, 0, 0], seg: 28 }); const face = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#f6efd8'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.fillStyle = '#1e1a18'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); } x.lineWidth = 8; x.strokeStyle = '#1e1a18'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 + 30); x.moveTo(128, 128); x.lineTo(128 - 20, 128 - 80); x.stroke(); });
    ck.mesh(new T.CircleGeometry(0.15, 28), std(T, '#ffffff', { map: face }), 0, 0, 0.05, { ink: 'none' }); }
  k.box(1.2, 0.04, 0.22, woodD, -2.4, 1.3, -1.88, { r: 0.006 }); for (let i = 0; i < 5; i++) k.cyl(0.03, 0.035, 0.08 + 0.02 * (i % 2), std(T, ['#1f2f6a', '#2a1a12', '#7a1e2c'][i % 3], { roughness: 0.2 }), -2.85 + i * 0.22, 1.36, -1.86, { seg: 12 });
  // on the counter: two typewriters, the telegraph key with a lamp, paper stacks, an ink pot, coffee cups
  const typewriter = (x, z, ry) => { const tg = k.group(x, 1.08, z, ry); const tk = makeKit(T, tg); tk.box(0.36, 0.1, 0.3, iron, 0, 0.05, 0, { r: 0.02 }); tk.box(0.34, 0.06, 0.16, iron, 0, 0.13, -0.08, { r: 0.02, rot: [-0.3, 0, 0] }); tk.cyl(0.03, 0.03, 0.42, slate, 0, 0.19, -0.13, { rot: [0, 0, PI / 2], seg: 14 });
    tk.box(0.26, 0.22, 0.004, cloth, 0, 0.3, -0.15, { r: 0, rot: [-0.25, 0, 0] }); for (let r0 = 0; r0 < 3; r0++) for (let c = 0; c < 9; c++) tk.cyl(0.009, 0.009, 0.012, cloth, -0.12 + c * 0.03, 0.105 + r0 * 0.01, 0.06 + r0 * 0.035 - 0.05, { seg: 8, ink: 'none' }); return tg; };
  typewriter(-1.55, 0.6, 0.1); typewriter(2.2, 0.62, -0.15);
  k.box(0.18, 0.025, 0.1, woodD, 0.95, 1.09, 0.55, { r: 0.004 }); k.box(0.1, 0.015, 0.02, brass, 0.95, 1.12, 0.57, { r: 0.003, rot: [0.15, 0, 0] }); const lamp = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), basic(T, '#ff6a3a')); lamp.position.set(1.06, 1.12, 0.5); ghost(lamp); g.add(lamp);
  for (const [x, z, n] of [[-0.7, 0.5, 6], [1.5, 0.48, 9], [-2.6, 0.55, 4]]) for (let i = 0; i < n; i++) k.box(0.24, 0.004, 0.32, cloth, x + 0.01 * Math.sin(i * 3), 1.085 + i * 0.005, z, { r: 0, rot: [0, 0.1 * Math.sin(i * 7), 0], cast: false });
  k.cyl(0.04, 0.045, 0.09, std(T, '#f4efe2', { roughness: 0.4 }), -2.15, 1.125, 0.45, { seg: 14 }); k.cyl(0.032, 0.035, 0.05, std(T, '#16141c', { roughness: 0.2 }), 0.55, 1.105, 0.42, { seg: 12 });
  // outside: the front of the stand roof falling away, the field far below and the far bleachers (all in front of the booth, toward +z)
  const field = std(T, '#5e8a3a', { roughness: 0.95 }); k.box(160, 0.1, 140, field, 0, -14, 70, { r: 0, cls: 'silhouette', cast: false });
  for (let i = 0; i <= 20; i++) k.box(52, 0.02, 0.18, std(T, '#f2f0e8'), 0, -13.93, 20 + i * 5, { r: 0, cast: false });
  k.box(8, 0.1, 6, std(T, '#3e3a3c'), 0, -0.5, 4.2, { r: 0, rot: [-0.45, 0, 0], cast: false });
  const far = std(T, '#6a6a7a'); for (let i = 0; i < 8; i++) k.box(70, 1.2, 1.4, far, 0, -12 + i * 1.0, 128 + i * 1.4, { r: 0, cast: false });
  const crowdT = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#4a4650'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 1400; i++) { const px = r() * w, py = r() * h; x.fillStyle = ['#e8d0b0', '#2a2830', '#c8202c', '#d8a82a', '#f2f0ea', '#5a5a70'][Math.floor(r() * 6)]; x.beginPath(); x.arc(px, py, 3 + r() * 3, 0, TAU); x.fill(); } });
  crowdT.wrapS = T.RepeatWrapping; crowdT.repeat.set(4, 1); k.mesh(new T.PlaneGeometry(70, 9), std(T, '#ffffff', { map: crowdT, roughness: 1 }), 0, -7.6, 134, { ink: 'none', rot: [0, PI, 0], cast: false });
  g.children.forEach(o => (o.userData.noCheck = o.userData.noCheck ?? false));
  const update = (t) => { BUNT.forEach((b, i) => { b.rotation.x = 0.25 * Math.sin(t * 5 + i * 0.8) + 0.12; b.rotation.y = 0.1 * Math.sin(t * 3.4 + i); }); lamp.material.color.setScalar(Math.sin(t * 13) > 0.2 ? 1 : 0.25); };
  const marks = { reporter: new T.Vector3(0.25, 0, 0.18), mate: new T.Vector3(-1.55, 0, 0.12), counter: new T.Vector3(0, 1.08, 0.95), typer: new T.Vector3(-1.55, 1.08, 0.6) };
  return done(g, { kind: 'pressbox16', indoors: false, update, marks, wind: [], classes: { wood: [wood, woodD, woodL], paint: [paint, green, slate], metal: [iron, brass], cloth: [cloth], soil: [field] }, mirror: [], floorY: 0 }); }

// ---- the 22-0 board (spring 1916): two rows on a wooden frame, CUMBERLAND's "22" plate swings down on a hinge ------------------
function board22(T) { const g = new T.Group(); g.name = 'board22'; const k = makeKit(T, g), wood = std(T, '#2f4a34'), post = std(T, '#6a4a2a'), trim = std(T, '#f2e8cc'), plate = std(T, '#f6f2e6', { roughness: 0.6 });
  for (const s of [-1, 1]) k.box(0.16, 3.6, 0.16, post, s * 1.7, 1.8, -0.08, { r: 0.01 }); k.box(3.7, 2.3, 0.1, wood, 0, 2.5, 0, { r: 0.012 }); k.box(3.8, 0.12, 0.16, trim, 0, 3.7, 0, { r: 0.01 }); k.box(3.8, 0.1, 0.16, trim, 0, 1.32, 0, { r: 0.01 });
  const lab = canvasTex(T, 1480, 920, (x, w, h) => { x.fillStyle = '#2f4a34'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2e8cc'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = serif(96, 900); x.fillText('SPRING 1916', 70, 110); x.font = serif(118, 900); x.fillText('CUMBERLAND', 70, 380); x.fillText('TECH', 70, 700);
    x.strokeStyle = '#f2e8cc'; x.lineWidth = 6; for (const y of [540]) { x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); } x.fillStyle = '#141a16'; x.fillRect(1010, 250, 420, 260); x.fillRect(1010, 580, 420, 260); });
  k.mesh(new T.PlaneGeometry(3.6, 2.24), std(T, '#ffffff', { map: lab, roughness: 0.85 }), 0, 2.5, 0.052, { ink: 'none' });
  const numT = (s) => canvasTex(T, 420, 260, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1e1a18'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#1e1a18'; x.font = serif(220, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + 14); });
  // plates sit in the black slots (board coords: slot centres x 1.0, y 2.72 / 2.07)
  const hinge = k.group(1.0, 2.72 + 0.2, 0.07, 0); const p22 = new T.Mesh(new T.PlaneGeometry(1.0, 0.62), new T.MeshStandardMaterial({ map: numT('22'), roughness: 0.6, side: T.DoubleSide })); p22.position.set(0, -0.31, 0); p22.castShadow = true; hinge.add(p22);
  const p0 = new T.Mesh(new T.PlaneGeometry(1.0, 0.62), new T.MeshStandardMaterial({ map: numT('0'), roughness: 0.6 })); p0.position.set(1.0, 2.07, 0.07); g.add(p0); void plate;
  const glow = new T.Mesh(new T.PlaneGeometry(1.2, 0.8), new T.MeshBasicMaterial({ color: '#fff4c0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); glow.position.set(1.0, 2.72, 0.09); ghost(glow); g.add(glow);
  g.userData.set = ({ cum = 1, flash = 0 } = {}) => { const k2 = clamp(cum), sw = k2 < 1 ? -1.55 * (1 - k2) + 0.25 * Math.sin(k2 * PI) * (1 - k2) : 0; hinge.rotation.x = sw; p22.visible = true; glow.material.opacity = 0.5 * clamp(flash); };
  g.userData.set({}); return noChk(g); }

export function diamond(T, o = {}) { const g = BP.ballpark(T, { seed: o.seed ?? 16 }), k = makeKit(T, g), M = g.userData.marks;
  // the stock sign over the dugout says PHILLY: make it a plain CUMBERLAND
  g.traverse(q => { if (q.isMesh && q.geometry && q.geometry.type === 'PlaneGeometry' && q.geometry.parameters && Math.abs(q.geometry.parameters.width - 2.6) < 1e-3 && Math.abs(q.geometry.parameters.height - 0.5) < 1e-3) {
    q.material = std(T, '#ffffff', { map: canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = MAROON; x.fillRect(0, 0, w, h); x.fillStyle = '#f6ead0'; x.font = serif(130, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CUMBERLAND', w / 2, h / 2 + 8); }), roughness: 0.5 }); } });
  const B = board22(T); B.position.set(-10.5, 0, -4.2); B.rotation.y = PI / 2; g.add(B);
  // maroon and gold bunting on the board posts and a little stand of bats against it
  const bats = []; for (let i = 0; i < 5; i++) { const bt = BP.bat(T); bt.position.set(-10.2, 0.02, -2.2 + i * 0.09); bt.rotation.set(0, 0, -0.18 - 0.03 * i); g.add(bt); bats.push(bt); }
  for (let i = 0; i < 9; i++) { const s = new T.Shape(); s.moveTo(-0.14, 0); s.lineTo(0.14, 0); s.lineTo(0, -0.26); s.closePath(); const m = new T.Mesh(new T.ShapeGeometry(s), std(T, [MAROON, GOLD, '#f4f0e6'][i % 3], { side: T.DoubleSide })); m.position.set(-10.42, 3.88, -5.9 + i * 0.42); m.rotation.y = PI / 2; mark(m, { noCheck: true }); g.add(m); }
  const marks = { ...M, board: V3(T, -10.5, 0, -4.2), cheer: [V3(T, -8.6, 0, -5.4), V3(T, -8.2, 0, -4.1), V3(T, -8.7, 0, -2.9)], glare: [V3(T, -7.2, 0, -6.6), V3(T, -6.6, 0, -1.7)],
    ringers: [V3(T, 1.6, 0, 1.2), V3(T, 2.6, 0, 0.7)], pointer: V3(T, 3.9, 0, -0.9) };
  const ud = g.userData, up0 = ud.update; g.userData = { ...ud, kind: 'diamond16', marks, board: B, classes: { soil: [], wood: [] }, mirror: [], indoors: false, update(t, s) { if (up0) up0.call(g.userData, t, s); } };
  // ballpark's update reads root.userData.cam: keep the reference alive on the new object
  Object.defineProperty(g.userData, 'cam', { get() { return ud.cam; }, set(v) { ud.cam = v; } });
  g.updateMatrixWorld(true); void k; return g; }

// ---- Heisman's office, 1916 (LOOK hoffice16) -----------------------------------------------------------------------------
export async function office(T) { const g = new T.Group(); g.name = 'hoffice16'; const k = makeKit(T, g);
  const floor = std(T, '#7a5232', { roughness: 0.5 }), panel = std(T, '#6a4228'), panelD = std(T, '#4a2c18'), plaster = std(T, '#d8c8a4'), trim = std(T, '#3a2416'), desk = std(T, '#5a3820', { roughness: 0.5 }), leather = std(T, '#3a2a20', { roughness: 0.45 }), brass = std(T, '#c8a040', { roughness: 0.3, metalness: 0.7 }), glass = std(T, '#9ab8d8', { roughness: 0.1 }), rug = std(T, '#7a2a24', { roughness: 0.95 });
  const BZ = -2.3, SX = -3.4; k.box(9, 0.1, 8, floor, 0, -0.05, 0.5, { r: 0, cls: 'silhouette' }); k.box(3.4, 0.012, 2.4, rug, 0.2, 0.006, -0.2, { r: 0, cast: false });
  // back wall: wainscot below, plaster above, picture rail; -x wall with the window (centre z -0.9, y 1.75)
  k.box(9, 1.0, 0.08, panel, 0, 0.5, BZ, { r: 0, cast: false }); k.box(9, 2.4, 0.06, plaster, 0, 2.2, BZ - 0.02, { r: 0, cast: false }); k.box(9, 0.06, 0.1, trim, 0, 1.02, BZ + 0.02, { r: 0.01, cast: false }); k.box(9, 0.05, 0.08, trim, 0, 2.6, BZ + 0.01, { r: 0.01, cast: false });
  for (let i = 0; i < 12; i++) k.box(0.5, 0.7, 0.02, panelD, -4.0 + i * 0.72, 0.5, BZ + 0.05, { r: 0.01, cast: false });
  for (const [z0, z1] of [[-2.4, -1.65], [-0.15, 3]]) k.box(0.08, 3.4, z1 - z0, plaster, SX, 1.7, (z0 + z1) / 2, { r: 0, cast: false }); k.box(0.08, 1.0, 1.5, plaster, SX, 0.5, -0.9, { r: 0, cast: false }); k.box(0.08, 0.9, 1.5, plaster, SX, 2.95, -0.9, { r: 0, cast: false });
  k.box(0.06, 1.5, 1.3, glass, SX - 0.02, 1.75, -0.9, { r: 0, cast: false }); for (const [y, h, z, d] of [[1.0, 0.08, -0.9, 1.5], [2.5, 0.08, -0.9, 1.5], [1.75, 1.5, -1.6, 0.08], [1.75, 1.5, -0.2, 0.08], [1.75, 1.5, -0.9, 0.05], [1.75, 0.05, -0.9, 1.4]]) k.box(0.12, h, d, trim, SX + 0.03, y, z, { r: 0.005, cast: false });
  const view = new T.Mesh(new T.PlaneGeometry(1.4, 1.6), basic(T, '#cfe0f0')); view.position.set(SX - 0.3, 1.75, -0.9); view.rotation.y = PI / 2; ghost(view); g.add(view);
  // the desk (top y 0.78, z -0.6 centre), a leather chair behind, the football, the megaphone, a lamp, papers, an ink stand
  k.box(1.9, 0.06, 0.85, desk, 0.1, 0.78, -0.62, { r: 0.012 }); for (const s of [-1, 1]) k.box(0.5, 0.74, 0.8, desk, 0.1 + s * 0.7, 0.37, -0.62, { r: 0.01 }); k.box(0.9, 0.5, 0.04, desk, 0.1, 0.5, -0.24, { r: 0.008 });
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { k.box(0.4, 0.18, 0.02, panelD, 0.1 + s * 0.7, 0.16 + i * 0.22, -0.21, { r: 0.004 }); k.sph(0.016, brass, 0.1 + s * 0.7, 0.16 + i * 0.22, -0.19); }
  k.box(0.62, 0.9, 0.12, leather, -1.3, 1.15, -1.8, { r: 0.05, rot: [0, 0.35, 0] });   // the chair back, pushed aside (Heisman stands behind the desk)
  const fb = k.sph(0.12, std(T, '#7a4a26', { roughness: 0.5 }), -0.45, 0.88, -0.62, { seg: 18 }); fb.scale.set(0.7, 0.7, 1.15); fb.rotation.y = 0.6; for (let i = 0; i < 4; i++) k.box(0.012, 0.004, 0.05, std(T, '#f4efe2'), -0.45 + 0.02 * i - 0.03, 0.965, -0.62, { r: 0, rot: [0, 0.6 + PI / 2, 0], cast: false });
  { const mg = megaphone(T); mg.position.set(-0.2, 0.97, -0.45); mg.rotation.set(0, -2.4, PI / 2 - 0.1); g.add(mg); }
  { const lp = k.group(-0.65, 0.81, -0.95, 0); const lk = makeKit(T, lp); lk.cyl(0.08, 0.1, 0.03, brass, 0, 0.015, 0, { seg: 16 }); lk.cyl(0.012, 0.012, 0.38, brass, 0, 0.2, 0, { seg: 8 }); lk.cyl(0.08, 0.15, 0.14, std(T, '#2f6a3a', { roughness: 0.3 }), 0, 0.4, 0.05, { seg: 18, rot: [0.3, 0, 0], open: true }); }
  for (let i = 0; i < 5; i++) k.box(0.22, 0.004, 0.3, std(T, '#f2ece0'), 0.2 + 0.02 * Math.sin(i * 2), 0.813 + i * 0.004, -0.55, { r: 0, rot: [0, 0.2 + 0.1 * Math.sin(i * 5), 0], cast: false });
  // the wall: calendar, the pinned "22" card, a gold T pennant, framed team photos, a trophy shelf with cups
  const CAL = calendar(T); CAL.position.set(1.15, 2.1, BZ + 0.06); g.add(CAL);
  const CARD = numCard(T); CARD.position.set(-0.55, 1.75, BZ + 0.06); CARD.rotation.z = -0.05; g.add(CARD); k.sph(0.014, std(T, '#c8201a'), -0.55, 1.93, BZ + 0.075);
  { const pn = new T.Shape(); pn.moveTo(0, 0.22); pn.lineTo(1.0, 0.0); pn.lineTo(0, -0.22); pn.closePath(); const pm = new T.Mesh(new T.ShapeGeometry(pn), std(T, GOLD, { side: T.DoubleSide })); pm.position.set(-2.7, 2.15, BZ + 0.05); g.add(pm); mark(pm, { noCheck: true });
    const tT = canvasTex(T, 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#1e1a18'; x.font = serif(118, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('T', w / 2, h / 2 + 8); }); const tm = new T.Mesh(new T.PlaneGeometry(0.3, 0.3), new T.MeshBasicMaterial({ map: tT, transparent: true, toneMapped: false })); tm.position.set(-2.4, 2.15, BZ + 0.06); g.add(tm); mark(tm, { noCheck: true, noInk: true }); }
  for (const [x, y] of [[-1.9, 1.62], [2.3, 1.7], [2.9, 1.7]]) { k.box(0.5, 0.38, 0.03, trim, x, y, BZ + 0.04, { r: 0.006, cast: false }); const ph = canvasTex(T, 256, 190, (c, w, h) => { c.fillStyle = '#b8a888'; c.fillRect(0, 0, w, h); const r = K.rng(Math.round(x * 10)); for (let i = 0; i < 11; i++) { const cx = 20 + (i % 6) * 42 + (i >= 6 ? 20 : 0), cy = i >= 6 ? 130 : 80; c.fillStyle = '#5a4a3a'; c.fillRect(cx - 12, cy, 24, 50); c.fillStyle = '#e8dcc4'; c.beginPath(); c.arc(cx, cy - 10, 12, 0, TAU); c.fill(); } void r; }); k.mesh(new T.PlaneGeometry(0.42, 0.3), std(T, '#ffffff', { map: ph }), x, y, BZ + 0.057, { ink: 'none', cast: false }); }
  k.box(2.0, 0.05, 0.3, trim, 2.6, 1.15, BZ + 0.15, { r: 0.008 }); for (let i = 0; i < 5; i++) { const cg = k.group(1.85 + i * 0.36, 1.175, BZ + 0.15, 0); const ck = makeKit(T, cg); ck.box(0.1, 0.05, 0.1, std(T, '#1e1a18'), 0, 0.025, 0, { r: 0.006 }); ck.lathe([[0, 0.05], [0.025, 0.05], [0.012, 0.1], [0.012, 0.15], [0.06, 0.2], [0.07, 0.27], [0, 0.27]], i % 2 ? brass : std(T, '#d8d8dc', { roughness: 0.2, metalness: 0.9 }), 0, 0, 0, { seg: 20 }); }
  // a coat stand by the window, a filing cabinet, a waste basket
  { const cs = k.group(-2.7, 0, -1.2, 0); const ck = makeKit(T, cs); ck.cyl(0.025, 0.03, 1.8, trim, 0, 0.9, 0, { seg: 10 }); ck.cyl(0.22, 0.25, 0.04, trim, 0, 0.02, 0, { seg: 16 }); ck.box(0.5, 0.9, 0.24, std(T, '#3a3430'), 0, 1.25, 0.08, { r: 0.08 }); }
  k.box(0.5, 1.3, 0.6, std(T, '#5a5a52', { roughness: 0.4, metalness: 0.3 }), 3.3, 0.65, -1.9, { r: 0.012 }); for (let i = 0; i < 3; i++) k.box(0.2, 0.04, 0.02, brass, 3.3, 1.05 - i * 0.4, -1.59, { r: 0.006 });
  k.cyl(0.16, 0.13, 0.32, std(T, '#8a6a44', { roughness: 0.9 }), 1.3, 0.16, -0.6, { seg: 16, open: true });
  const marks = { coach: new T.Vector3(0.1, 0, -1.2), calendar: new T.Vector3(1.15, 1.81, BZ + 0.07), card: new T.Vector3(-0.55, 1.75, BZ + 0.07), desk: new T.Vector3(0.1, 0.81, -0.62) };
  return done(g, { kind: 'hoffice16', indoors: true, bg: new T.Color('#1a1210'), view, calendar: CAL, card: CARD, marks, wind: [], classes: { wood: [floor, panel, panelD, trim, desk], wall: [plaster], cloth: [rug], metal: [brass], paint: [leather, glass] }, mirror: [floor] }); }

// ---- the garden race (blueridge.js yard + a finish ribbon) ---------------------------------------------------------------
export async function garden(T, A) { const g = await BR.yard(T, A), k = makeKit(T, g), cane = std(T, '#c8a868'), rib = std(T, '#e0302a', { roughness: 0.6, side: T.DoubleSide });
  const FZ = 2.4, HX = 1.25, HY = 0.9; for (const s of [-1, 1]) { k.cyl(0.014, 0.016, 1.2, cane, s * HX, 0.6, FZ, { seg: 8 }); }
  const halves = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * HX, HY, FZ); g.add(h); const m = new T.Mesh(new T.PlaneGeometry(HX, 0.05, 8, 1), rib); m.position.x = -s * HX / 2; h.add(m); mark(h, { noCheck: true, noContact: true }); return { h, m, s }; });
  const tape = { set({ k: kk = 0, t = 0 } = {}) { for (const { h, m, s } of halves) { const b = clamp(kk); h.rotation.set(0, 0, 0); m.scale.x = 1; if (b <= 0) { h.rotation.z = 0.02 * Math.sin(t * 4); continue; } h.rotation.z = -s * (1.35 * ease(0, 0.6, b)) + 0.08 * Math.sin(t * 7) * b; h.rotation.y = s * 0.4 * b; } } };
  // a few garden extras: a washing line with shirts flapping, a ball, a bike on its side, a paddling pool
  const line = std(T, '#f4f0e6'), SH = []; k.cyl(0.03, 0.03, 2, std(T, '#8a8a90', { metalness: 0.5, roughness: 0.4 }), -5.2, 1.0, -0.8, { seg: 8 }); k.cyl(0.03, 0.03, 2, std(T, '#8a8a90', { metalness: 0.5, roughness: 0.4 }), 4.8, 1.0, -0.8, { seg: 8 });
  k.tube([[-5.2, 1.95, -0.8], [0, 1.82, -0.8], [4.8, 1.95, -0.8]], 0.006, line, { cast: false });
  for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.5, 0.6, 4, 4), std(T, ['#f4f0e6', '#3a8ad8', '#e0453a', '#ffd23a', '#f4f0e6', '#5ab85a'][i], { side: T.DoubleSide, roughness: 0.95 })); m.geometry.translate(0, -0.3, 0); m.position.set(-4.0 + i * 1.5 + (i > 2 ? 0.6 : 0), 1.85, -0.8); mark(m, { noCheck: true }); g.add(m); SH.push(m); }
  const ball = k.sph(0.12, std(T, '#e0453a', { roughness: 0.4 }), 3.2, 0.12, 1.4, { seg: 18 }); void ball;
  { const pp = k.group(-3.6, 0, 1.6, 0); const pk = makeKit(T, pp); pk.cyl(0.9, 0.9, 0.25, std(T, '#3ab8e8', { roughness: 0.3 }), 0, 0.125, 0, { seg: 32, open: true }); const w = new T.Mesh(new T.CircleGeometry(0.88, 32).rotateX(-PI / 2), std(T, '#6ad0f0', { roughness: 0.05 })); w.position.y = 0.18; pp.add(w); mark(pp, { noCheck: true }); }
  const ud = g.userData; ud.kind = 'garden16'; ud.tape = tape; ud.marks = { start: [V3(T, -0.55, 0, -1.3), V3(T, 0.55, 0, -1.4)], finish: [V3(T, -0.45, 0, FZ), V3(T, 0.5, 0, FZ)], FZ };
  ud.classes = { ...(ud.classes || {}), wood: [...((ud.classes && ud.classes.wood) || []), cane] };
  const up0 = ud.update; ud.update = (t, s) => { if (up0) up0(t, s); SH.forEach((m, i) => { m.rotation.x = 0.25 * Math.sin(t * 3 + i) + 0.1; m.rotation.y = 0.15 * Math.sin(t * 2.2 + i * 2); }); };
  g.updateMatrixWorld(true); return g; }

// ---- the road race a year later (blueridge.js road + finish banner + 1 MILE sign) -------------------------------------------
export async function lane(T, A) { const g = await BR.road(T, A), k = makeKit(T, g), ud = g.userData; if (ud.truck) { ud.truck.visible = false; g.remove(ud.truck); }
  const post = std(T, '#e8e4da'), wood = std(T, '#7a5a3c'), rib = std(T, '#e0302a', { roughness: 0.6, side: T.DoubleSide });
  // the finish: two poles at the road edges (z -0.6 / -7.4) with a FINISH banner, and a tape across at x 2
  const FX_ = 2.0; for (const z of [-0.55, -7.45]) k.cyl(0.06, 0.07, 3.4, post, FX_, 1.7, z, { seg: 12 });
  const ban = canvasTex(T, 1400, 220, (x, w, h) => { for (let i = 0; i < 28; i++) { x.fillStyle = i % 2 ? '#17121c' : '#ffffff'; x.fillRect(i * 50, 0, 50, 36); x.fillStyle = i % 2 ? '#ffffff' : '#17121c'; x.fillRect(i * 50, h - 36, 50, 36); } x.fillStyle = '#e0302a'; x.fillRect(0, 36, w, h - 72); x.fillStyle = '#ffffff'; x.font = font(130); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FINISH', w / 2, h / 2 + 6); });
  const bm = k.mesh(new T.PlaneGeometry(6.6, 1.0, 12, 1), std(T, '#ffffff', { map: ban, roughness: 0.8, side: T.DoubleSide }), FX_, 3.0, -4.0, { ink: 'none', rot: [0, PI / 2, 0] }); mark(bm, { noCheck: true });
  const halves = [-1, 1].map(s => { const h = new T.Group(); h.position.set(FX_, 0.95, s < 0 ? -0.55 : -7.45); g.add(h); const m = new T.Mesh(new T.PlaneGeometry(3.45, 0.05, 8, 1), rib); m.rotation.y = PI / 2; m.position.z = s < 0 ? -1.725 : 1.725; h.add(m); mark(h, { noCheck: true, noContact: true }); return { h, s }; });
  const tape = { set({ k: kk = 0, t = 0 } = {}) { for (const { h, s } of halves) { const b = clamp(kk); h.rotation.set(0, 0, 0); if (b <= 0) { h.rotation.x = 0.02 * Math.sin(t * 4); continue; } h.rotation.x = s * 1.35 * ease(0, 0.6, b) + 0.08 * Math.sin(t * 7) * b; h.rotation.y = -0.3 * b; } } };
  // the signpost just past the finish, on the far side of the road: a white arrow board "1 MILE" pointing back down the road (-x)
  const SG = new T.Group(); SG.position.set(FX_ + 1.7, 0, -7.7); g.add(SG); const sk = makeKit(T, SG); sk.box(0.12, 2.3, 0.12, wood, 0, 1.15, 0, { r: 0.01 });
  const sT = canvasTex(T, 900, 300, (x, w, h) => { x.fillStyle = '#17121c'; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(150, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(150, h); x.closePath(); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(18, h / 2); x.lineTo(158, 14); x.lineTo(w - 14, 14); x.lineTo(w - 14, h - 14); x.lineTo(158, h - 14); x.closePath(); x.fill(); x.fillStyle = '#17121c'; x.font = font(150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('1 MILE', w / 2 + 60, h / 2 + 8); });
  const SB = new T.Group(); SB.position.set(0, 1.9, 0.07); SG.add(SB); const sb = new T.Mesh(new T.BoxGeometry(1.5, 0.5, 0.04), [std(T, '#e8e4da'), std(T, '#e8e4da'), std(T, '#e8e4da'), std(T, '#e8e4da'), std(T, '#ffffff', { map: sT, roughness: 0.5 }), std(T, '#e8e4da')]); sb.position.x = -0.35; sb.castShadow = true; SB.add(sb); noChk(SG);
  const sign = { set({ pop = 0, t = 0 } = {}) { const p = clamp(pop); SB.scale.setScalar(1 + 0.18 * Math.sin(p * PI)); SB.rotation.z = 0.06 * Math.sin(t * 2.5) * (1 - p) + 0.12 * Math.sin(p * PI * 2) * (1 - p); } };
  // spectators' bunting along the guard rail
  for (let i = 0; i < 26; i++) { const s = new T.Shape(); s.moveTo(-0.14, 0); s.lineTo(0.14, 0); s.lineTo(0, -0.26); s.closePath(); const m = new T.Mesh(new T.ShapeGeometry(s), std(T, ['#e0302a', '#ffd23a', '#3a8ad8', '#ffffff'][i % 4], { side: T.DoubleSide })); m.position.set(-8 + i * 0.6, 1.25, -8.05); mark(m, { noCheck: true }); g.add(m); }
  ud.kind = 'lane16'; ud.tape = tape; ud.sign = sign; ud.marks = { finish: V3(T, FX_, 0.02, -4.0), far: V3(T, -46, 0.02, -3.4), sign: V3(T, FX_ + 1.7, 0, -7.7) };
  ud.classes = { ...(ud.classes || {}), wood: [...((ud.classes && ud.classes.wood) || []), wood], paint: [post] };
  g.updateMatrixWorld(true); return g; }

// ---- the modern awards stage (LOOK stage22) ------------------------------------------------------------------------------
export async function awards(T) { const g = new T.Group(); g.name = 'awards22'; const k = makeKit(T, g), SY = 0.5, BZ = -2.8;
  const stage = std(T, '#1a1822', { roughness: 0.25 }), edge = std(T, '#2a2834'), carpet = std(T, '#3a1a24', { roughness: 0.95 }), steel = std(T, '#8a909a', { roughness: 0.3, metalness: 0.75 }), blk = std(T, '#141218', { roughness: 0.5 }), gold = std(T, '#e2b456', { roughness: 0.3, metalness: 0.7 }), wallM = std(T, '#14121e'), seat = std(T, '#2a2030', { roughness: 0.8 });
  k.box(20, 0.1, 16, carpet, 0, -0.05, 2.5, { r: 0, cls: 'silhouette' });
  k.box(9, SY, 3.8, stage, 0, SY / 2, -0.9, { r: 0.01 }); const led = new T.Mesh(new T.BoxGeometry(9, 0.05, 0.02), basic(T, GOLD)); led.position.set(0, SY - 0.06, 1.01); ghost(led); g.add(led);
  for (let i = 0; i < 3; i++) k.box(2.0, 0.17 * (i + 1), 0.32, edge, 0, 0.085 * (i + 1), 1.5 - i * 0.32, { r: 0.01 });
  k.box(20, 8, 0.2, wallM, 0, 4, BZ - 0.5, { r: 0, cast: false });
  const lw = canvasTex(T, 1536, 768, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#5a3a1a'); gr.addColorStop(1, '#120a08'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e2b456'; for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = PI / 2 + s * (0.3 + i * 0.22), r = 300; x.save(); x.translate(w / 2 + Math.cos(a) * r * 1.5, h * 0.5 + Math.sin(a) * r * 0.85 - 30); x.rotate(a + s * 0.9); x.beginPath(); x.ellipse(0, 0, 46, 16, 0, 0, TAU); x.fill(); x.restore(); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.strokeStyle = '#120a08'; x.font = font(110); x.strokeText('COLLEGE FOOTBALL', w / 2, h * 0.34); x.fillStyle = '#ffffff'; x.fillText('COLLEGE FOOTBALL', w / 2, h * 0.34);
    x.font = font(150); x.strokeText('TROPHY NIGHT', w / 2, h * 0.56); x.fillStyle = '#e2b456'; x.fillText('TROPHY NIGHT', w / 2, h * 0.56); });
  k.mesh(new T.PlaneGeometry(8.0, 4.0), (() => { const m = new T.MeshBasicMaterial({ map: lw, toneMapped: false }); m.color.setScalar(0.9); return m; })(), 0, 2.8, BZ - 0.38, { ink: 'none', cast: false }).userData.noCheck = true;
  const twk = canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(5); for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, s = 2 + r() * 6; x.fillStyle = 'rgba(255,240,200,.9)'; x.beginPath(); x.moveTo(cx, cy - s * 2); x.lineTo(cx + s * 0.5, cy); x.lineTo(cx, cy + s * 2); x.lineTo(cx - s * 0.5, cy); x.fill(); x.beginPath(); x.moveTo(cx - s * 2, cy); x.lineTo(cx, cy + s * 0.5); x.lineTo(cx + s * 2, cy); x.lineTo(cx, cy - s * 0.5); x.fill(); } });
  twk.wrapS = twk.wrapT = T.RepeatWrapping; const twm = new T.Mesh(new T.PlaneGeometry(8.0, 4.0), new T.MeshBasicMaterial({ map: twk, transparent: true, toneMapped: false, depthWrite: false })); twm.position.set(0, 2.8, BZ - 0.37); ghost(twm); g.add(twm);
  // trusses with spot cans; beams are additive cones that sweep
  const truss = (x0, y0, z0, x1, y1, z1) => { const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), d = b.clone().sub(a), L = d.length(); const grp = new T.Group(); grp.position.copy(a); grp.lookAt(b); g.add(grp); const tk = makeKit(T, grp);
    for (const [u, v] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) tk.cyl(0.025, 0.025, L, steel, u, v, L / 2, { rot: [PI / 2, 0, 0], seg: 8, cast: false }); for (let i = 0; i < L / 0.45; i++) tk.cyl(0.012, 0.012, 0.42, steel, 0, 0, i * 0.45 + 0.2, { rot: [0.78, 0, 0], seg: 6, cast: false }); };
  truss(-4.8, 0, BZ + 0.4, -4.8, 5.6, BZ + 0.4); truss(4.8, 0, BZ + 0.4, 4.8, 5.6, BZ + 0.4); truss(-5.0, 5.4, BZ + 0.4, 5.0, 5.4, BZ + 0.4); truss(-5.0, 5.4, 2.6, 5.0, 5.4, 2.6);
  const beamM = new T.MeshBasicMaterial({ color: '#fff2d0', transparent: true, opacity: 0.11, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  const SPOTS = []; for (const [x, z, ph] of [[-3.6, BZ + 0.4, 0], [-1.2, BZ + 0.4, 1.3], [1.2, BZ + 0.4, 2.1], [3.6, BZ + 0.4, 3.0], [-2.4, 2.6, 0.7], [2.4, 2.6, 2.6]]) { const c = k.group(x, 5.1, z, 0); const ck = makeKit(T, c); ck.cyl(0.14, 0.12, 0.34, blk, 0, -0.15, 0, { seg: 14 }); const lens = new T.Mesh(new T.CircleGeometry(0.11, 16), basic(T, '#fff2d8')); lens.position.set(0, -0.33, 0); lens.rotation.x = PI / 2; ghost(lens); c.add(lens);
    const cone = new T.Mesh(new T.ConeGeometry(0.9, 5, 24, 1, true), beamM); cone.geometry.translate(0, -2.5 - 0.33, 0); ghost(cone); cone.renderOrder = 40; c.add(cone); SPOTS.push({ c, ph, z }); }
  // the plinth on a trapdoor (centre stage): lift(k) raises it; marks.plinth = top at k = 1
  const PL = k.group(0, 0, -0.4, 0); PL.userData.keep = true; const plk = makeKit(T, PL); plk.cyl(0.3, 0.34, 1.0, blk, 0, 0.5, 0, { seg: 28 }); plk.cyl(0.33, 0.33, 0.03, gold, 0, 1.0, 0, { seg: 28 }); plk.cyl(0.35, 0.35, 0.03, gold, 0, 0.03, 0, { seg: 28 });
  const lift = (kk) => { PL.position.y = lerp(SY - 1.0, SY + 0.0, clamp(kk)); PL.updateMatrixWorld(true); };
  const ring = new T.Mesh(new T.RingGeometry(0.36, 0.42, 32).rotateX(-PI / 2), basic(T, '#ffd88a')); ring.position.set(0, SY + 0.005, -0.4); ghost(ring); g.add(ring);
  // a lectern stage left, flower stands
  { const lc = k.group(-2.9, SY, -0.3, 0.35); const lk = makeKit(T, lc); lk.box(0.6, 1.1, 0.45, std(T, '#1e1c24', { roughness: 0.3 }), 0, 0.55, 0, { r: 0.02 }); lk.box(0.66, 0.05, 0.5, gold, 0, 1.12, -0.02, { r: 0.01, rot: [0.2, 0, 0] }); lk.tube([[0.15, 1.15, 0], [0.12, 1.35, 0.1], [0.05, 1.42, 0.18]], 0.007, blk, { cast: false }); }
  for (const x of [-4.0, 4.0]) { const fg = k.group(x, SY, 0.4, 0); const fk = makeKit(T, fg); fk.cyl(0.12, 0.16, 0.9, gold, 0, 0.45, 0, { seg: 14 }); for (let i = 0; i < 9; i++) fk.sph(0.09, std(T, ['#f4f0e6', '#e04a6a', '#ffd23a'][i % 3], { roughness: 0.7 }), Math.cos(i * 1.7) * 0.18, 1.0 + 0.1 * Math.sin(i * 2.3), Math.sin(i * 1.7) * 0.18); }
  // the audience: rows of seat backs and silhouetted heads in front of the stage (z 2.4 .. 6), a few phone screens
  const AUD = []; const head = std(T, '#2a2430', { roughness: 0.7 }); for (let row = 0; row < 5; row++) for (let i = 0; i < 16; i++) { const x = -6.4 + i * 0.85 + (row % 2) * 0.42, z = 2.6 + row * 1.0, y = 0.0 + row * 0.18; if (Math.abs(x) < 0.7 && row < 2) continue;
    k.box(0.62, 0.9, 0.1, seat, x, y + 0.45, z + 0.3, { r: 0.03, cast: false }); const hd = k.sph(0.13, head, x, y + 1.18, z + 0.08, { seg: 10 }); hd.scale.set(1, 1.15, 1); k.box(0.42, 0.34, 0.24, head, x, y + 0.94, z + 0.1, { r: 0.08, cast: false }); AUD.push({ hd, ph: i * 1.3 + row * 0.7, y: y + 1.18 }); }
  const phones = []; for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.PlaneGeometry(0.07, 0.12), basic(T, '#d8ecff')); m.position.set(-5 + i * 1.6 + 0.3 * Math.sin(i), 1.45 + 0.18 * (i % 3), 2.5 + (i % 3) * 1.0); ghost(m); g.add(m); phones.push(m); }
  // confetti from two cannons at the stage front, fired at userData.burst
  const NC = 320, conf = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.04), new T.MeshStandardMaterial({ roughness: 0.6, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.15 }), NC); conf.frustumCulled = false; ghost(conf); conf.castShadow = false; g.add(conf);
  const CC = ['#ffd23a', '#e2b456', '#ffffff', '#c8201a', '#f4e4b0'].map(c => new T.Color(c)); for (let i = 0; i < NC; i++) conf.setColorAt(i, CC[i % CC.length]);
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P3 = new T.Vector3(), S3 = new T.Vector3(1, 1, 1);
  const confetti = (t) => { const t0 = g.userData.burst; if (t0 === undefined || t < t0) { conf.visible = false; return; } conf.visible = true;
    for (let i = 0; i < NC; i++) { const s = i % 2 ? 1 : -1, d = hash(i) * 0.4, tau = t - t0 - d; if (tau < 0) { M4.makeScale(0, 0, 0); conf.setMatrixAt(i, M4); continue; }
      let x, y, z; if (i % 4 < 2) { const vx = -s * (0.8 + 2.0 * hash(i + 3)), vy = 5.0 + 2.5 * hash(i + 7), vz = (hash(i + 11) - 0.6) * 2.0, Tu = 0.5 + 0.2 * hash(i + 13), up = Math.min(tau, Tu), down = Math.max(0, tau - Tu);
        x = s * 2.6 + vx * up + 0.2 * Math.sin(tau * 3 + i); y = SY + 0.6 + vy * up - 0.5 * (vy / Tu) * up * up - (0.5 + 0.35 * hash(i + 17)) * down; z = 0.6 + vz * up + 0.12 * Math.cos(tau * 2.3 + i); }
      else { x = (hash(i + 29) - 0.5) * 4.4 + 0.25 * Math.sin(tau * 2.6 + i); z = -1.6 + 2.4 * hash(i + 31) + 0.1 * Math.cos(tau * 2 + i); y = 4.6 + 0.6 * hash(i + 37) - (0.75 + 0.4 * hash(i + 41)) * tau; }
      const floorY = Math.abs(x) < 4.5 && z > -2.8 && z < 1.0 ? SY + 0.004 : 0.004; if (y <= floorY) y = floorY; const land = y <= floorY + 1e-6;
      E.set(land ? -PI / 2 : tau * (3 + 4 * hash(i + 19)) + i, land ? hash(i) * TAU : tau * (2 + 3 * hash(i + 23)), land ? 0 : tau * 1.7); Q.setFromEuler(E); P3.set(x, y, z); M4.compose(P3, Q, S3); conf.setMatrixAt(i, M4); }
    conf.instanceMatrix.needsUpdate = true; };
  const update = (t) => { twk.offset.set(frac(t * 0.03), frac(t * 0.05)); twm.material.opacity = 0.55 + 0.35 * Math.sin(t * 3);
    SPOTS.forEach(({ c, ph, z }) => { const sw = Math.sin(t * 0.9 + ph); c.rotation.set(z > 0 ? -0.35 + 0.08 * Math.sin(t * 0.7 + ph) : 0.2 + 0.1 * Math.cos(t * 0.8 + ph), 0, 0.32 * sw); });
    AUD.forEach(({ hd, ph, y }) => { hd.position.y = y + 0.02 * Math.sin(t * 2.2 + ph); hd.rotation.z = 0.08 * Math.sin(t * 1.3 + ph); }); phones.forEach((m, i) => { m.visible = Math.sin(t * 1.7 + i * 2.1) > -0.4; }); confetti(t); };
  lift(1);
  const marks = { winner: new T.Vector3(0.75, SY, -0.25), host: new T.Vector3(-2.3, SY, -0.1), plinth: new T.Vector3(0, SY + 1.0, -0.4), stageY: SY };
  return done(g, { kind: 'awards22', indoors: true, bg: new T.Color('#08060c'), wind: [], update, lift, marks, plinthG: PL, classes: { paint: [stage, edge, blk, wallM, seat], cloth: [carpet], metal: [steel, gold] }, mirror: [stage] }); }

// ================================================================ STAND-INS (until agent A's gridiron1916.js lands) ==========
export function fieldStandin(T) { const g = new T.Group(); g.name = 'field16s'; const k = makeKit(T, g), grass = std(T, '#5e8a3a', { roughness: 0.95 }), chalk = std(T, '#f2f0e8'), wood = std(T, '#8a5a34'), woodD = std(T, '#5e3c22');
  k.box(120, 0.1, 70, grass, 0, -0.05, 0, { r: 0, cls: 'silhouette', cast: false }); for (let i = -10; i <= 10; i++) k.box(0.12, 0.012, 48.8, chalk, i * 4.57, 0.006, 0, { r: 0, cast: false });
  for (const s of [-1, 1]) { const x = s * 45.7; k.box(0.18, 6, 0.18, chalk, x, 3, -2.8, { r: 0.01 }); k.box(0.18, 6, 0.18, chalk, x, 3, 2.8, { r: 0.01 }); k.box(0.18, 0.18, 5.8, chalk, x, 3, 0, { r: 0.01 }); }
  for (let i = 0; i < 9; i++) k.box(110, 0.4, 0.9, i % 2 ? wood : woodD, 0, 0.4 + i * 0.55, -30 - i * 0.9, { r: 0.01, cast: false });
  const crowdT = canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#4a4650'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 1400; i++) { x.fillStyle = ['#e8d0b0', '#2a2830', '#c8202c', '#d8a82a', '#f2f0ea', '#5a5a70'][Math.floor(r() * 6)]; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 3, 0, TAU); x.fill(); } }); crowdT.wrapS = T.RepeatWrapping; crowdT.repeat.set(6, 1);
  k.mesh(new T.PlaneGeometry(110, 5), std(T, '#ffffff', { map: crowdT }), 0, 3.4, -33, { ink: 'none', rot: [-0.5, 0, 0], cast: false });
  noChk(g); return done(g, { kind: 'field16s', indoors: false, marks: { centre: new T.Vector3(0, 0, 0), board: new T.Vector3(-6, 0, -22), bench: new T.Vector3(8, 0, -20) }, classes: { soil: [grass], wood: [wood, woodD], paint: [chalk] }, mirror: [] }); }
export function boardStandin(T) { const g = new T.Group(); g.name = 'board16s'; const k = makeKit(T, g), wood = std(T, '#2f3a34'), post = std(T, '#6a4a2a');
  for (const s of [-1, 1]) k.box(0.3, 7, 0.3, post, s * 3.4, 3.5, -0.1, { r: 0.01 }); k.box(7.2, 4.0, 0.2, wood, 0, 5.0, 0, { r: 0.02 });
  const CACHE = {}, tex = (a, b) => (CACHE[a + ':' + b] ??= canvasTex(T, 1440, 800, (x, w, h) => { x.fillStyle = '#2f3a34'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2e8cc'; x.font = serif(120, 900); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('TECH', 60, 250); x.fillText('CUMB.', 60, 590); x.fillStyle = '#141a16'; x.fillRect(720, 120, 660, 260); x.fillRect(720, 460, 660, 260); x.fillStyle = '#f6f2e6'; x.font = serif(230, 900); x.textAlign = 'center'; x.fillText(String(a), 1050, 262); x.fillText(String(b), 1050, 602); }));
  const face = new T.Mesh(new T.PlaneGeometry(7.0, 3.9), std(T, '#ffffff', { map: tex(0, 0) })); face.position.set(0, 5.0, 0.11); face.userData.noInk = true; g.add(face);
  g.userData.set = ({ home = 222, away = 0 } = {}) => { face.material.map = tex(home, away); }; g.userData.kind = 'board16s'; return noChk(g); }
