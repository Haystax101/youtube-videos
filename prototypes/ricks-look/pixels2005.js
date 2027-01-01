// READY: looks cast GRID (layout, sale order, drawPage / drawHeader / drawBody, fmt$) gridWall laptop monitorTex counterCard popCard letter
//        envelope newspaper priceTag | sets bedroom05 kitchen05 press05 office05  (ep 078, agent A)
// pixels2005.js: ep 078 "The easiest million dollars ever made: he sold pixels" (England, Aug 2005 - Jan 2006), part A. Reusable for any
// "sell tiny pieces of something" / internet-gold-rush story: a student's bedroom, THE GRID (a live page of one million pixels that fills block
// by block with invented little adverts and a $ counter, as a laptop screen, an office monitor or a giant wall), a kitchen, a newspaper print
// room, an open-plan office. Studio-finish sets (plain MeshStandard paint that studio.js lays scanned surfaces over), canvas text, bevelled
// shapes (interiors.js makeKit). 1 unit = 1 m, y up, floor y = 0, every set faces +z (the camera side). Every update / set() is a pure
// function of its arguments (frames render out of order).
// NO real logos, brands or likenesses: every advert on the grid is an invented little logo (pizza slice, guitar, dice, cat, rocket ...) with a
// plain word ("PIZZA", "TUNES"); the page is an invented "ONE MILLION PIXELS" page; the university, the loan and the newspaper are invented.
//
//   import * as PX from '../../prototypes/ricks-look/pixels2005.js';
// ---- LIGHT ----
//   PX.looks(T) -> { bedroom05, kitchen05, press05, office05 } LOOK kinds (Object.assign(X.LOOK, PX.looks(THREE)); X.makeEnv() after).
//     bedroom05: an English late-summer evening, low gold sun through the -x window, the wall screen's blue glow (bounce) behind the desk.
//     kitchen05: bright morning through the back window. press05: warm work lights in a brick print hall. office05: cool daylight, glass front.
// ---- CAST (3D people, generic Rocketbox faces, not likenesses) ----
//   PX.PEOPLE roles: student (THE STUDENT, our hero, 21: 90s windbreaker), mum, friend, reporter, boss (suit; says "Give me a thousand of
//   them, right now!"), worker [3] (office workers). B adds its own (hacker, bidders, kids) with its own module, or reuses these roles.
//   await PX.loadCast(T, P3, ['student', 'mum', 'worker:*']); PX.person(T, makeSticky, P3, role, { i }) -> P3 person (c.qaName = role + i).
// ---- THE GRID ----
//   PX.GRID: the page's fixed layout, 100 x 100 BLOCKS (a block = 10 x 10 pixels = $100), 1,000,000 pixels in all.
//     GRID.ads [{ x, y, w, h (blocks, y down from the top), kind (icon name), word, col, bg, i (sale order index) }] in SALE ORDER:
//     ads[0] is the first block ever sold (the 1 x 1 'rocket' block, A0 / A3), then mum's 'heart' (1 x 1), the friend's 'guitar' (2 x 1),
//     ..., GRID.boss = index of the boss's 1,000-pixel block (5 x 2, 'boss'), and the LAST ad (GRID.ads.at(-1), 5 x 2, 'star') is the final
//     1,000 pixels (the auction). GRID.cum[i] = pixels sold once ads[0..i] are sold (GRID.cum.at(-1) = 1,000,000, cum.at(-2) = 999,000).
//     GRID.soldFor(i) = GRID.cum[i]; GRID.find(kind) -> index.
//   PX.fmt$(n) -> "$1,000,000".
//   Page STATE (the same object for every screen; all optional):
//     { sold: pixels sold 0..1e6 (ads with cum <= sold show; the next one pops in as sold passes into it; pix: true lights it pixel by pixel),
//       money: dollars on the counter (default sold), view: [cx, cy, span] block coords of the grid square's centre and how many blocks
//       across it shows (default [50, 50, 100]; span 3 shows the 10 x 10 pixels inside a block), build: 0..1 (page being made: header types
//       in, then the white grid sweeps down; default 1), hl: [bx, by, bw, bh, k] (a yellow highlight box, k 0..1), note: [text, k] (a label
//       card over the grid), cursor: [bx, by, click 0..1], dark: 0..1 (the page goes black, B's hackers), msg: [text, k] (big centred message
//       over everything, e.g. 'PAY UP'), tick: t (moves the "JUST SOLD" ticker; pass t) }
//   Canvas painters, if you make your own screen: PX.drawPage(ctx, W, H, st) (header band + body), PX.drawHeader(ctx, W, H, st),
//   PX.drawBody(ctx, W, H, st), PX.drawIcon(ctx, kind, cx, cy, r, col), PX.ICONS (names). PX.pagePainter(ctx, X0, Y0, W, H, fill, o): the
//   same page in pixels2005b.js's painter signature (PXB.setPage(PX.pagePainter)); fill 0.999 = all but the auction block.
// ---- PROPS (Groups; X.addProp them) ----
//   PX.gridWall(T, { w = 4.2, h = 2.3 })  THE GIANT WALL SCREEN: a lit page w x h (faces +z, origin at the bottom centre of the screen), a
//                          thin dark bezel. Header strip (counter) drawn at high resolution. userData.set(st); userData.at(bx, by) -> LOCAL
//                          point on the screen (+z 0.01) of grid block coords (bx, by may be fractional); userData.counterAt() local
//                          centre of the $ counter; userData.W / H. The bedroom has one built in (G.userData.wall).
//   PX.laptop(T)           a silver laptop: base 0.34 x 0.24 on y = 0 (origin at the base's centre), user at +z, lid hinged at the back,
//                          screen faces +z (toward the user). userData.set(st) draws the page; userData.lid(a) opens it (rad from flat,
//                          default 1.85); userData.key(u, v) local point on the keyboard (u, v 0..1 from the user's left/front);
//                          userData.pad local trackpad centre; userData.screen(u, v) local point on the screen (u 0..1 left to right, v 0..1
//                          top to bottom); userData.screenMesh.
//   PX.monitorTex(T)       one shared page texture for office monitors: { tex, set(st) }.
//   PX.counterCard(T, { w, h })  a standalone $ counter sign (dark pill, gold digits), faces +z, origin at its centre: userData.set(dollars).
//   PX.popCard(T, text, o) coins2010's floating sign (re-exported): userData.set(text with *red* parts), userData.pop(k).
//   PX.priceTag(T, text)   a yellow luggage tag "$1 EACH" with a string loop at its left end; faces +z, origin at the hole; 0.34 x 0.16.
//   PX.letter(T, kind)     an A4 sheet 0.21 x 0.297 (faces +z, origin at its centre). kind 'uni': "UNIVERSITY OF NORTHBROOK, OFFER OF A
//                          PLACE, CONGRATULATIONS!" (invented). kind 'loan': "STUDENT LOAN" statement with a red "DEBT" stamp.
//   PX.envelope(T)         a long envelope 0.24 x 0.12 (faces +z, origin at its centre), torn open at the top.
//   PX.newspaper(T)        a broadsheet front page 0.38 x 0.56 (faces +z, origin at its centre) "THE DAILY HERALD" (invented), headline
//                          "STUDENT SELLS PIXELS", a picture of the grid, columns. userData.W / H.
// ---- SETS (Groups for X.addSet; userData { indoors, marks, update(t, s), classes, mirror, floorY, bg }) ----
//   await PX.bedroom05(X)  INDOOR, LOOK 'bedroom05'. Room x -2.4..2.4, z -2.0..2.6, height 2.5 (a front wall at z 2.6 with the door and a
//     wardrobe, for reverse shots). THE WALL SCREEN covers the back wall (x -2.1..2.1, y 0.12..2.42, z -1.96): G.userData.wall (gridWall);
//     G.userData.showWall(on) swaps it for the plain back wall (posters, shelf, a pinboard with the university letter) before the page
//     exists. Window in the -x wall (z -1.2..0.2, y 0.9..2.1), evening sun through it. THE DESK stands free facing +z: top y 0.75,
//     x -0.6..0.6, z -1.2..-0.6 (marks.desk = top centre); the LAPTOP on it (G.userData.laptop at marks.laptop, turned PI: the student
//     sits BEHIND the desk facing +z, so its screen faces -z, toward him; a camera in front sees the lid's back); marks.seat (0, 0, -1.35)
//     chair seat y 0.47 (marks.seatY), G.userData.chair (X.SEAT). marks.standR (1.35, 0, -1.55) / marks.standL (-1.35, 0, -1.55): spots
//     in front of the wall beside the desk (facing +z). Bed along the +x wall (marks.bed, top y 0.5), posters, a guitar, shelves, a lamp.
//   await PX.kitchen05(X)  INDOOR, LOOK 'kitchen05'. x -3..3, z -2.4..2.6, height 2.6. Back wall z -2.4: worktop y 0.92 with cupboards, a
//     window (x -0.4..1.2, y 1.15..2.05), kettle, fridge at x -2.4. TABLE marks.table (0, 0.76, 0) 1.4 x 0.9; chairs marks.chairs [behind
//     the table (0, 0, -0.62) facing +z; right end (0.95, 0, 0) facing -x]; G.userData.chairs (groups); seat y 0.47. MUM'S LAPTOP
//     (G.userData.laptop) on the table at marks.laptop, turned so its screen faces +x+z (the person at chairs[0] and a camera at front right
//     both see it); marks.friend (-0.55, 0, -0.75) a standing spot behind mum's left shoulder.
//   await PX.press05(X)    INDOOR, LOOK 'press05'. Brick hall x -5..5, z -4..3, roof 5. THE PRESS along x at z -1.6 (x -3.2..3.2, 2.6 tall):
//     big inking cylinders that turn, the paper web running over them (G.userData.run(t, speed)), a delivery belt of folded papers at
//     +x (marks.belt), paper rolls, a gantry, work lamps. marks.reporter (0.6, 0, 0.6) a standing spot in front of the press (faces +z).
//   await PX.office05(X)   INDOOR, LOOK 'office05'. x -5..5, z -3.5..3, height 3. A back wall z -3.5 with THE OFFICE
//     WALL SCREEN (G.userData.wall, gridWall 3.2 x 1.8, bottom y 0.9, centred x 0); desks with monitors (the shared monitor page,
//     G.userData.monitors.set(st); screens face the worker); marks.workers [3 seated spots in the back row x -1.6, 0, 1.6, z -1.7, facing +z,
//     seat y 0.47; their keyboards at z -1.26] with G.userData.chairs; THE BOSS'S DESK at
//     marks.bossDesk (0, 0.76, 0.9) (1.6 x 0.8, top y 0.76) with papers and a pen pot that jump on a slam (G.userData.slam(k 0..1));
//     marks.boss (0, 0, 0.38) standing behind it facing +z. Windows in the -x wall with a city view.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { popCard as popCard0 } from './coins2010.js';
export const popCard = popCard0;

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const keep = (o) => mark(o, { keep: true });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; if (f) f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; t.userData.ctx = x; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
function txt(x, s, px, X, Y, fill, o = {}) { x.font = font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y, o.max); } x.fillStyle = fill; x.fillText(s, X, Y, o.max); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [o.rx || 0, ry, 0], ...o });
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
function liveTex(T, w, h, draw) { const t = canvasTex(T, w, h); let key = null; t.userData.draw = (st) => { const k = JSON.stringify(st); if (k === key) return; key = k; const x = t.userData.ctx; x.save(); x.clearRect(0, 0, w, h); draw(x, w, h, st); x.restore(); t.needsUpdate = true; }; return t; }
const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
async function put(T, A, root, name, x, y, z, ry = 0, o = {}) { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (!m) return null; m.rotation.y = ry; m.userData.keep = true; if (o.s) m.scale.setScalar(o.s); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(m), c = bb.getCenter(new T.Vector3()); m.position.set(x - c.x, y - bb.min.y, z - c.z); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } catch (e) { return null; } }
function plankFloor(T, base = '#a87a4e', seed = 5, rep = [3, 3], rough = 0.4) { const P = K.planks(T, { base, n: 10, seed, vary: 0.14 }); P.map.repeat.set(...rep); P.normalMap && P.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap || null, roughness: rough }); }
function plasterM(T, base, rep = [3, 2], seed = 3) { const P = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [K.shade(base, 0.9), K.shade(base, 1.06)], 0.04, 0.09, 20, 90);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${0.03 * r()})`; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.5 }); P.map.repeat.set(...rep); P.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap, roughness: 0.9 }); }
function brickM(T, base = '#9a4a34', rep = [4, 3], seed = 9) { const B = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#c8bcae'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 96; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const ox = (j % 2) * bw / 2 + i * bw; x.fillStyle = K.jitter(base, 0.84 + r() * 0.3, (r() - 0.5) * 10); x.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6); hx.fillStyle = '#a8a8a8'; hx.fillRect(ox + 3, j * bh + 3, bw - 6, bh - 6); } }, { strength: 1.4 });
  B.map.repeat.set(...rep); B.normalMap.repeat.set(...rep); return std(T, '#ffffff', { map: B.map, normalMap: B.normalMap, roughness: 0.9 }); }
const lampPanel = (T, k, x, y, z, w = 1.4, d = 0.5, p) => { const g = k.group(x, y, z, 0, p); k.box(w + 0.08, 0.06, d + 0.08, std(T, '#d8d8d4', { roughness: 0.6 }), 0, 0.03, 0, { p: g, r: 0.006, cast: false }); const pn = k.box(w, 0.012, d, basic(T, '#fff4e0'), 0, -0.004, 0, { p: g, r: 0, cast: false }); ghost(pn); return g; };
const poster = (T, k, w, h, draw, x, y, z, ry = 0) => plane(k, T, w, h, printed(T, canvasTex(T, Math.round(512 * Math.min(1, w / h)), Math.round(512 * Math.min(1, h / w)), draw), { rough: 0.7 }), x, y, z, ry);

// ============================================================ LIGHT
export function looks(T) { const vn = (x, y, z) => new T.Vector3(x, y, z).normalize();
  const warm = { tint: [0.99, 0.92, 0.84], amb: '#9a86ac', rim: '#ffdca8', lit: [1.48, 1.24, 1.0], shade: [0.54, 0.46, 0.64], side: 0.3, form: 0.95 };
  const cool = { tint: [0.94, 0.95, 0.98], amb: '#8c94bc', rim: '#f2f6ff', lit: [1.38, 1.36, 1.34], shade: [0.52, 0.52, 0.7], side: 0.28, form: 0.95 };
  return {
    bedroom05: { base: 'dusk', fog: ['#4a4058', 14, 60], exp: 1.02, dir: vn(-1, 0.55, 0.42), sun: [3.6, 2.5, 1.55], amb: [[0.40, 0.38, 0.52], [0.24, 0.18, 0.18]], haze: 0.045,
      windows: [{ c: [-2.4, 1.5, -0.5], u: [0, 0, 0.7], v: [0, 0.6, 0], n: [1, 0, 0], w: 1.4, h: 1.2, col: [1.35, 1.0, 0.72] }], bounce: { p: [0, 1.3, -1.6], col: [0.45, 0.62, 1.1] }, cast: warm, dust: 0.45 },
    kitchen05: { base: 'day', fog: ['#dce4ea', 16, 70], exp: 1.0, dir: vn(0.25, 0.5, 1), sun: [3.3, 3.0, 2.5], amb: [[0.46, 0.46, 0.50], [0.28, 0.24, 0.20]], haze: 0.04,
      windows: [{ c: [0.4, 1.6, -2.4], u: [0.8, 0, 0], v: [0, 0.45, 0], n: [0, 0, 1], w: 1.6, h: 0.9, col: [1.2, 1.18, 1.1] }], bounce: { p: [0, 0.8, 0.2], col: [0.5, 0.4, 0.3] }, cast: warm, dust: 0.35 },
    press05: { base: 'day', fog: ['#c8b8a0', 18, 80], exp: 1.0, dir: vn(0.4, 1, 0.35), sun: [3.2, 2.6, 1.9], amb: [[0.40, 0.36, 0.36], [0.24, 0.18, 0.15]], haze: 0.06,
      windows: [[-3, 4.95, 0], [1.5, 4.95, 0]].map(([x, y]) => ({ c: [x, y, -0.5], u: [1.1, 0, 0], v: [0, 0, 1.0], n: [0, -1, 0], w: 2.2, h: 2.0, col: [1.15, 1.02, 0.85] })), bounce: { p: [0, 0.6, 0.5], col: [0.55, 0.38, 0.22] }, cast: warm, dust: 0.6 },
    office05: { base: 'day', fog: ['#d4dce6', 20, 90], exp: 0.98, dir: vn(-1, 0.55, 0.3), sun: [3.0, 2.95, 2.8], amb: [[0.50, 0.54, 0.62], [0.30, 0.29, 0.30]], haze: 0.03,
      windows: [-1.8, 1.2].map(z => ({ c: [-5, 1.7, z], u: [0, 0, 1.2], v: [0, 0.8, 0], n: [1, 0, 0], w: 2.4, h: 1.6, col: [1.1, 1.14, 1.2] })), bounce: { p: [0, 1.4, -3.0], col: [0.42, 0.5, 0.8] }, cast: cool, dust: 0.25 } }; }

// ============================================================ CAST
export const PEOPLE = { student: 'Male_Adult_17', mum: 'Business_Female_03', friend: 'Male_Adult_14', reporter: 'Female_Adult_01', boss: 'Business_Male_04',
  worker: ['Business_Female_01', 'Business_Male_01', 'Business_Female_04'] };
const SEEDS = { student: 7801, mum: 7802, friend: 7803, reporter: 7804, boss: 7805, worker: 7810 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 7890) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0, o = {}) => { if (o.model) return o.model; const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { if (r.includes('_')) { names.add(r); continue; } const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i, o);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 7890) + i, scale: o.scale, tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : ''); return c; }

// ============================================================ THE GRID: layout and sale order (fixed, seeded)
export const ICONS = ['rocket', 'heart', 'guitar', 'pizza', 'dice', 'cat', 'star', 'fish', 'sun', 'note', 'cup', 'smile', 'bolt', 'planet', 'crown', 'tree', 'flower', 'paw', 'gem', 'moon', 'cake', 'house', 'boss', 'ghost'];
const WORDS = { rocket: 'ZOOM', heart: 'LOVE', guitar: 'TUNES', pizza: 'PIZZA', dice: 'PLAY', cat: 'MEOW', star: 'STARS', fish: 'FISH', sun: 'SUNNY', note: 'MUSIC', cup: 'CAFE', smile: 'SMILE', bolt: 'ZAP', planet: 'SPACE', crown: 'KING', tree: 'GREEN', flower: 'BLOOM', paw: 'PETS', gem: 'GEMS', moon: 'DREAM', cake: 'CAKE', house: 'HOME', boss: 'BUY!', ghost: 'BOO' };
const PAL = [['#e8322e', '#fff4e0'], ['#2a7de1', '#ffffff'], ['#ffc62a', '#2a1e12'], ['#2fb36a', '#ffffff'], ['#8a4ad8', '#fff2ff'], ['#ff7a1c', '#ffffff'], ['#17a8b8', '#ffffff'], ['#e84a9a', '#ffffff'], ['#1e2a5a', '#ffd23a'], ['#f4f0e4', '#e8322e'], ['#3a3a44', '#7af0ff'], ['#a8d83a', '#1e3a12']];
export const GRID = (() => { const r = K.rng(2005), N = 100, occ = new Uint8Array(N * N), ads = [];
  const free = (x, y, w, h) => { if (x + w > N || y + h > N) return false; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (occ[j * N + i]) return false; return true; };
  const take = (x, y, w, h, o = {}) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) occ[j * N + i] = 1; const kind = o.kind || ICONS[Math.floor(r() * (ICONS.length - 2))], p = PAL[Math.floor(r() * PAL.length)];
    const ad = { x, y, w, h, kind, word: WORDS[kind] || 'ADS', bg: o.bg || p[0], col: o.col || p[1], key: o.key ?? r(), pat: Math.floor(r() * 4) }; ads.push(ad); return ad; };
  // the story's blocks first, at fixed spots
  const first = take(47, 41, 1, 1, { kind: 'rocket', bg: '#2a7de1', col: '#ffffff', key: -10 }), mum = take(50, 43, 1, 1, { kind: 'heart', bg: '#e84a9a', col: '#ffffff', key: -9 }), friend = take(44, 44, 2, 1, { kind: 'guitar', bg: '#ffc62a', col: '#2a1e12', key: -8 });
  const boss = take(58, 34, 5, 2, { kind: 'boss', bg: '#1e2a5a', col: '#ffd23a', key: 0.42 }), last = take(31, 57, 5, 2, { kind: 'star', bg: '#8a4ad8', col: '#ffd23a', key: 9 });
  // a few big hero adverts so the wall reads at a glance
  for (let n = 0; n < 60; n++) { const s = [[10, 8], [8, 8], [8, 6], [6, 6], [6, 5], [5, 5], [10, 5], [7, 4]][n % 8], x = Math.floor(r() * (N - s[0])), y = Math.floor(r() * (N - s[1])); if (free(x, y, s[0], s[1])) take(x, y, s[0], s[1]); }
  const SZ = [[1, 1, 30], [2, 1, 14], [1, 2, 10], [2, 2, 16], [3, 2, 8], [2, 3, 6], [3, 3, 8], [4, 2, 5], [4, 4, 5], [5, 3, 3], [6, 4, 2], [5, 5, 2]], TOT = SZ.reduce((s, q) => s + q[2], 0);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (occ[y * N + x]) continue; let q = r() * TOT, s = SZ[0]; for (const z of SZ) { if ((q -= z[2]) < 0) { s = z; break; } }
    let w = s[0], h = s[1]; while (w > 1 && !free(x, y, w, 1)) w--; while (h > 1 && !free(x, y, w, h)) h--; take(x, y, w, h); }
  ads.sort((a, b) => a.key - b.key); ads.forEach((a, i) => (a.i = i)); const cum = []; let s = 0; for (const a of ads) { s += a.w * a.h * 100; cum.push(s); }
  // the boss's block lands about 40% of the way; the star is the auction block, last
  const find = (kind) => ads.findIndex((a) => a.kind === kind);
  return { N, ads, cum, first: 0, mum: ads.indexOf(mum), friend: ads.indexOf(friend), boss: ads.indexOf(boss), last: ads.length - 1, soldFor: (i) => cum[clamp(i, 0, ads.length - 1)], find, total: s }; })();
export const fmt$ = (n) => '$' + Math.round(n).toLocaleString('en-US');
const nSold = (sold) => { const c = GRID.cum; let lo = 0, hi = c.length; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] <= sold) lo = m + 1; else hi = m; } return lo; };   // ads fully sold

// ---- icons: invented little logos in a box of half-size r round (cx, cy) ----
export function drawIcon(x, kind, cx, cy, r, col) { x.save(); x.translate(cx, cy); x.scale(r, r); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 0.16; x.lineJoin = x.lineCap = 'round';
  const P = (pts, f = true) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); f ? x.fill() : x.stroke(); }, C = (a, b, q, f = true) => { x.beginPath(); x.arc(a, b, q, 0, TAU); f ? x.fill() : x.stroke(); };
  switch (kind) {
    case 'rocket': P([[0, -0.9], [0.32, -0.3], [0.32, 0.4], [-0.32, 0.4], [-0.32, -0.3]]); P([[0.32, 0.05], [0.62, 0.55], [0.32, 0.45]]); P([[-0.32, 0.05], [-0.62, 0.55], [-0.32, 0.45]]); x.globalAlpha = 0.8; P([[-0.18, 0.5], [0, 0.95], [0.18, 0.5]]); break;
    case 'heart': x.beginPath(); x.moveTo(0, 0.8); x.bezierCurveTo(-1.1, 0, -0.75, -0.95, 0, -0.35); x.bezierCurveTo(0.75, -0.95, 1.1, 0, 0, 0.8); x.fill(); break;
    case 'guitar': C(-0.25, 0.35, 0.42); C(0.05, 0.02, 0.3); x.save(); x.rotate(-0.78); x.fillRect(-0.07, -1.05, 0.14, 0.95); x.fillRect(-0.14, -1.15, 0.28, 0.2); x.restore(); break;
    case 'pizza': P([[0, 0.85], [-0.75, -0.55], [0.75, -0.55]]); x.fillRect(-0.82, -0.78, 1.64, 0.26); break;
    case 'dice': x.beginPath(); x.roundRect(-0.75, -0.75, 1.5, 1.5, 0.28); x.fill(); x.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[-0.38, -0.38], [0.38, 0.38], [0, 0], [0.38, -0.38], [-0.38, 0.38]]) C(a, b, 0.14); break;
    case 'cat': C(0, 0.15, 0.62); P([[-0.58, -0.05], [-0.5, -0.82], [-0.12, -0.42]]); P([[0.58, -0.05], [0.5, -0.82], [0.12, -0.42]]); break;
    case 'star': x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? 0.38 : 0.9; x.lineTo(q * Math.cos(a), q * Math.sin(a)); } x.closePath(); x.fill(); break;
    case 'fish': x.beginPath(); x.ellipse(-0.1, 0, 0.62, 0.38, 0, 0, TAU); x.fill(); P([[0.4, 0], [0.9, -0.42], [0.9, 0.42]]); break;
    case 'sun': C(0, 0, 0.42); for (let i = 0; i < 8; i++) { const a = i * PI / 4; x.beginPath(); x.moveTo(0.58 * Math.cos(a), 0.58 * Math.sin(a)); x.lineTo(0.88 * Math.cos(a), 0.88 * Math.sin(a)); x.stroke(); } break;
    case 'note': C(-0.35, 0.5, 0.26); C(0.45, 0.35, 0.26); x.fillRect(-0.16, -0.75, 0.13, 1.25); x.fillRect(0.64, -0.9, 0.13, 1.25); P([[-0.16, -0.75], [0.77, -0.9], [0.77, -0.6], [-0.16, -0.45]]); break;
    case 'cup': x.fillRect(-0.55, -0.35, 0.8, 0.9); x.lineWidth = 0.18; x.beginPath(); x.arc(0.3, 0.1, 0.25, -PI / 2, PI / 2); x.stroke(); x.lineWidth = 0.1; for (const a of [-0.35, -0.05]) { x.beginPath(); x.moveTo(a, -0.5); x.quadraticCurveTo(a + 0.15, -0.7, a, -0.9); x.stroke(); } break;
    case 'smile': x.lineWidth = 0.16; C(0, 0, 0.78, false); C(-0.28, -0.2, 0.1); C(0.28, -0.2, 0.1); x.beginPath(); x.arc(0, 0.05, 0.42, 0.3, PI - 0.3); x.stroke(); break;
    case 'bolt': P([[0.15, -0.95], [-0.5, 0.12], [-0.02, 0.12], [-0.2, 0.95], [0.5, -0.15], [0.02, -0.15]]); break;
    case 'planet': C(0, 0, 0.45); x.lineWidth = 0.13; x.beginPath(); x.ellipse(0, 0, 0.9, 0.3, -0.35, 0, TAU); x.stroke(); break;
    case 'crown': P([[-0.8, 0.55], [-0.8, -0.4], [-0.4, 0.05], [0, -0.6], [0.4, 0.05], [0.8, -0.4], [0.8, 0.55]]); break;
    case 'tree': P([[0, -0.9], [0.62, 0.35], [-0.62, 0.35]]); x.fillRect(-0.12, 0.3, 0.24, 0.55); break;
    case 'flower': for (let i = 0; i < 5; i++) { const a = i * TAU / 5; C(0.42 * Math.cos(a), 0.42 * Math.sin(a), 0.3); } x.globalCompositeOperation = 'destination-out'; C(0, 0, 0.18); break;
    case 'paw': C(0, 0.3, 0.38); for (const [a, b] of [[-0.55, -0.2], [-0.2, -0.6], [0.2, -0.6], [0.55, -0.2]]) C(a, b, 0.18); break;
    case 'gem': P([[-0.7, -0.25], [-0.35, -0.7], [0.35, -0.7], [0.7, -0.25], [0, 0.8]]); break;
    case 'moon': C(0, 0, 0.75); x.globalCompositeOperation = 'destination-out'; C(0.35, -0.2, 0.6); break;
    case 'cake': x.fillRect(-0.7, -0.05, 1.4, 0.7); x.fillRect(-0.5, -0.45, 1.0, 0.42); x.fillRect(-0.05, -0.85, 0.1, 0.35); break;
    case 'house': P([[0, -0.85], [0.8, -0.1], [0.55, -0.1], [0.55, 0.75], [-0.55, 0.75], [-0.55, -0.1], [-0.8, -0.1]]); break;
    case 'boss': P([[-0.3, -0.85], [0.3, -0.85], [0.12, -0.55], [0.3, 0.75], [0, 0.95], [-0.3, 0.75], [-0.12, -0.55]]); break;
    case 'ghost': x.beginPath(); x.arc(0, -0.15, 0.6, PI, 0); x.lineTo(0.6, 0.8); x.lineTo(0.3, 0.6); x.lineTo(0, 0.8); x.lineTo(-0.3, 0.6); x.lineTo(-0.6, 0.8); x.closePath(); x.fill(); break;
    default: C(0, 0, 0.6); }
  x.restore(); }
// one advert at canvas rect (X, Y, w, h) (s = px per block); k 0..1 = how far it has landed (a pop with a white flash)
function drawAd(x, a, X, Y, w, h, s, k = 1) { if (k <= 0) return; x.save(); if (k < 1) { const e = k * (1 + 0.4 * Math.sin(k * PI)); x.translate(X + w / 2, Y + h / 2); x.scale(e, e); x.translate(-X - w / 2, -Y - h / 2); }
  x.fillStyle = a.bg; x.fillRect(X, Y, w, h); const m = Math.min(w, h);
  if (m >= 10) { x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = Math.max(1, m * 0.04); x.strokeRect(X + x.lineWidth / 2, Y + x.lineWidth / 2, w - x.lineWidth, h - x.lineWidth); }
  if (m >= 6) { const word = w >= 3.2 * h || (a.w >= 4 && a.h >= 3 && m >= 40) || (m >= 90 && a.w >= 2);
    if (word && w > h * 1.6) { drawIcon(x, a.kind, X + h * 0.5, Y + h / 2, h * 0.36, a.col); txt(x, a.word, Math.min(h * 0.55, (w - h) / (a.word.length * 0.62)), X + h + (w - h) * 0.46, Y + h / 2 + h * 0.03, a.col, { max: w - h * 1.1 }); }
    else if (word) { drawIcon(x, a.kind, X + w / 2, Y + h * 0.42, m * 0.3, a.col); txt(x, a.word, Math.min(h * 0.18, w / (a.word.length * 0.66)), X + w / 2, Y + h * 0.82, a.col, { max: w * 0.92 }); }
    else drawIcon(x, a.kind, X + w / 2, Y + h / 2, m * 0.36, a.col); }
  else { x.fillStyle = a.col; x.globalAlpha = 0.55; if (a.pat === 0) x.fillRect(X, Y + h * 0.6, w, h * 0.25); else if (a.pat === 1) x.fillRect(X + w * 0.3, Y + h * 0.3, w * 0.4, h * 0.4); else if (a.pat === 2) { x.beginPath(); x.moveTo(X, Y + h); x.lineTo(X + w, Y); x.lineTo(X + w, Y + h); x.fill(); } }
  if (k < 1) { x.globalAlpha = 0.85 * (1 - k); x.fillStyle = '#ffffff'; x.fillRect(X, Y, w, h); }
  x.restore(); }
// pixels of a w x h pixel advert in the order they light up one by one (st.pix): from the middle outward
const PO = {}; const pixOrder = (w, h) => (PO[w + 'x' + h] ??= [...Array(w * h).keys()].map(i => [i % w, Math.floor(i / w)]).sort((p, q) => { const d = (v) => Math.hypot(v[0] + 0.5 - w / 2, v[1] + 0.5 - h / 2) + 0.9 * (Math.sin(v[0] * 12.9898 + v[1] * 78.233) * 0.5 + 0.5); return d(p) - d(q); }));
// the full grid, sold out, painted once at FULLPX px per block (the fast path for wide views)
const FULLPX = 24; let FULL = null;
function fullCanvas() { if (FULL) return FULL; const c = document.createElement('canvas'); c.width = c.height = GRID.N * FULLPX; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
  for (const a of GRID.ads) drawAd(x, a, a.x * FULLPX, a.y * FULLPX, a.w * FULLPX, a.h * FULLPX, FULLPX); return (FULL = c); }

// ---- the grid square: (X, Y) top-left, S px across; st as in the header ----
function drawSquare(x, X, Y, S, st) { const [cx, cy, span] = st.view || [50, 50, 100], s = S / span, ox = X + S / 2 - cx * s, oy = Y + S / 2 - cy * s, build = st.build ?? 1, sold = st.sold ?? 0;
  x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip(); x.fillStyle = '#0c1430'; x.fillRect(X, Y, S, S);
  const sweep = clamp((build - 0.35) / 0.65), by = Y + S * sweep; x.fillStyle = '#fbfbf8'; x.fillRect(X, Y, S, by - Y);
  if (sweep > 0) { x.save(); x.beginPath(); x.rect(X, Y, S, by - Y); x.clip();
    // block lines (every block when they are 4 px or more, else every 10), pixel lines inside blocks when blocks are 60 px or more
    const step = s >= 4 ? 1 : 10, a0 = Math.max(0, Math.floor((X - ox) / s)), a1 = Math.min(100, Math.ceil((X + S - ox) / s)), b0 = Math.max(0, Math.floor((Y - oy) / s)), b1 = Math.min(100, Math.ceil((Y + S - oy) / s));
    if (s >= 60) { x.strokeStyle = 'rgba(120,130,160,.35)'; x.lineWidth = 1; x.beginPath(); for (let i = a0 * 10; i <= a1 * 10; i++) { const u = ox + i * s / 10; x.moveTo(u, Y); x.lineTo(u, Y + S); } for (let j = b0 * 10; j <= b1 * 10; j++) { const v = oy + j * s / 10; x.moveTo(X, v); x.lineTo(X + S, v); } x.stroke(); }
    x.strokeStyle = s >= 60 ? 'rgba(60,70,110,.75)' : 'rgba(120,130,160,.45)'; x.lineWidth = s >= 60 ? 2.5 : 1; x.beginPath();
    for (let i = Math.ceil(a0 / step) * step; i <= a1; i += step) { const u = ox + i * s; x.moveTo(u, Y); x.lineTo(u, Y + S); } for (let j = Math.ceil(b0 / step) * step; j <= b1; j += step) { const v = oy + j * s; x.moveTo(X, v); x.lineTo(X + S, v); } x.stroke();
    // sold adverts: the fast path copies from the painted full grid, the close path paints each one
    const n = nSold(sold), prev = n > 0 ? GRID.cum[n - 1] : 0, nx = GRID.ads[n], kN = nx ? clamp((sold - prev) / (nx.w * nx.h * 100)) : 0, F = s < FULLPX * 1.3 ? fullCanvas() : null;
    const one = (a, k) => { const X0 = ox + a.x * s, Y0 = oy + a.y * s, w = a.w * s, h = a.h * s; if (X0 > X + S || Y0 > Y + S || X0 + w < X || Y0 + h < Y) return; if (F && k >= 1) x.drawImage(F, a.x * FULLPX, a.y * FULLPX, a.w * FULLPX, a.h * FULLPX, X0, Y0, w, h); else drawAd(x, a, X0, Y0, w, h, s, k); };
    for (let i = 0; i < n; i++) one(GRID.ads[i], 1);
    if (nx && kN > 0 && st.pix) { const c = Math.round(sold - prev), O = pixOrder(nx.w * 10, nx.h * 10), X0 = ox + nx.x * s, Y0 = oy + nx.y * s, q = s / 10; x.save(); x.beginPath(); for (let i = 0; i < c; i++) { const [a, b] = O[i]; x.rect(X0 + a * q, Y0 + b * q, q + 0.5, q + 0.5); } x.clip(); drawAd(x, nx, X0, Y0, nx.w * s, nx.h * s, s, 1); x.restore();
      if (c > 0 && c < O.length) { const [a, b] = O[c - 1]; x.strokeStyle = '#ffffff'; x.lineWidth = Math.max(2, q * 0.12); x.strokeRect(X0 + a * q, Y0 + b * q, q, q); } }
    else if (nx && kN > 0) one(nx, Math.min(0.999, kN));
    if (s >= 60) { x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < n; i++) { const a = GRID.ads[i]; if (a.w * a.h > 4) continue; for (let q = 1; q < a.w * 10; q++) { const u = ox + a.x * s + q * s / 10; x.moveTo(u, oy + a.y * s); x.lineTo(u, oy + (a.y + a.h) * s); } for (let q = 1; q < a.h * 10; q++) { const v = oy + a.y * s + q * s / 10; x.moveTo(ox + a.x * s, v); x.lineTo(ox + (a.x + a.w) * s, v); } } x.stroke(); }
    x.restore(); }
  if (sweep > 0 && sweep < 1) { x.fillStyle = '#7af0ff'; x.fillRect(X, by - 3, S, 6); }
  // highlight, note, cursor
  if (st.hl && st.hl[4] > 0) { const [bx, bb, bw, bh, k] = st.hl, X0 = ox + bx * s, Y0 = oy + bb * s, pul = 0.5 + 0.5 * Math.sin((st.tick || 0) * 9); x.globalAlpha = k; x.fillStyle = `rgba(255,210,58,${0.18 + 0.14 * pul})`; x.fillRect(X0, Y0, bw * s, bh * s);
    x.strokeStyle = '#ffd23a'; x.lineWidth = Math.max(4, S * 0.008); x.setLineDash([x.lineWidth * 2.4, x.lineWidth * 1.4]); x.lineDashOffset = -(st.tick || 0) * 60; x.strokeRect(X0, Y0, bw * s, bh * s); x.setLineDash([]); x.globalAlpha = 1; }
  if (st.cursor) { const [bx, bb, ck] = st.cursor, u = ox + bx * s, v = oy + bb * s, c = S * 0.055 * (1 - 0.18 * Math.sin(clamp(ck) * PI));
    if (ck > 0 && ck < 1) { x.strokeStyle = `rgba(255,255,255,${1 - ck})`; x.lineWidth = S * 0.006; x.beginPath(); x.arc(u, v, c * (0.3 + 1.4 * ck), 0, TAU); x.stroke(); }
    x.save(); x.translate(u, v); x.scale(c, c); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 1); x.lineTo(0.27, 0.76); x.lineTo(0.45, 1.12); x.lineTo(0.6, 1.05); x.lineTo(0.42, 0.7); x.lineTo(0.75, 0.68); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 0.07; x.strokeStyle = INK; x.stroke(); x.restore(); }
  x.restore();
  if (st.note && st.note[1] > 0) { const [tx, k] = st.note, px = S * 0.075, e = k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; x.save(); x.translate(X + S / 2, Y + S * 0.16); x.scale(e, e); x.font = font(px); const tw = x.measureText(tx).width + px * 1.2;
    rr(x, -tw / 2, -px * 0.85, tw, px * 1.7, px * 0.4); x.fillStyle = '#ffd23a'; x.fill(); x.lineWidth = px * 0.14; x.strokeStyle = INK; x.stroke(); txt(x, tx, px, 0, 0, INK); x.restore(); }
  x.strokeStyle = '#2a3a6a'; x.lineWidth = Math.max(2, S * 0.006); x.strokeRect(X, Y, S, S); }

// ---- header band: title, the $ counter, the price ----
export function drawHeader(x, W, H, st, o = {}) { const cf = o.cf ?? 1; const build = st.build ?? 1, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c2a5c'); g.addColorStop(1, '#101a3c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffd23a'; x.fillRect(0, H - H * 0.05, W, H * 0.05);
  const type = (s, k) => s.slice(0, Math.round(s.length * clamp(k))); const a = clamp(build / 0.35);
  const T1 = type('ONE MILLION PIXELS', a * 1.6), T2 = type('$1 PER PIXEL', a * 1.6 - 0.6);
  txt(x, T1, H * 0.3, W * 0.025, H * 0.47, '#ffffff', { align: 'left', max: W * 0.3 }); txt(x, T2, H * 0.3, W * 0.975, H * 0.47, '#7af0ff', { align: 'right', max: W * 0.26 });
  if (a < 1 && Math.floor((st.tick || 0) * 3) % 2 === 0) { x.font = font(H * 0.3); const tw = x.measureText(T1).width; x.fillStyle = '#ffffff'; x.fillRect(W * 0.025 + tw + 6, H * 0.3, H * 0.04, H * 0.34); }
  // the counter: a dark pill in the middle, gold digits
  const money = st.money ?? st.sold ?? 0, cw = Math.min(W * 0.34, H * 4.2 * cf), ch = H * 0.78, cx = W / 2; rr(x, cx - cw / 2, H * 0.08, cw, ch, ch * 0.22); x.fillStyle = '#060a18'; x.fill(); x.lineWidth = H * 0.035; x.strokeStyle = '#ffd23a'; x.stroke();
  txt(x, 'SOLD', H * 0.13, cx, H * 0.22, '#7af0ff'); txt(x, a >= 1 ? fmt$(money) : '$0', H * 0.5 * Math.min(1, cf * 1.25), cx, H * 0.56, '#ffd23a', { max: cw * 0.9 }); }
// ---- body: the grid square (full height, centred) and two side panels ----
export function drawBody(x, W, H, st) { x.fillStyle = '#0e1838'; x.fillRect(0, 0, W, H); const S = H * 0.94, X = (W - S) / 2, Y = H * 0.03, P = X - W * 0.02;
  if (P > H * 0.18 && (st.build ?? 1) > 0.3) { const lx = W * 0.02 + P / 2, px = Math.min(P * 0.12, H * 0.07), rx = W - lx;
    txt(x, 'BUY A BLOCK', px, lx, H * 0.1, '#ffffff', { max: P * 0.92 }); x.fillStyle = '#fbfbf8'; x.fillRect(lx - px * 1.3, H * 0.17, px * 2.6, px * 2.6); x.strokeStyle = 'rgba(80,90,130,.6)'; x.lineWidth = 1.5; x.beginPath(); for (let i = 1; i < 10; i++) { const d = px * 2.6 * i / 10; x.moveTo(lx - px * 1.3 + d, H * 0.17); x.lineTo(lx - px * 1.3 + d, H * 0.17 + px * 2.6); x.moveTo(lx - px * 1.3, H * 0.17 + d); x.lineTo(lx + px * 1.3, H * 0.17 + d); } x.stroke();
    txt(x, '10 x 10 PIXELS', px * 0.8, lx, H * 0.17 + px * 3.3, '#7af0ff', { max: P * 0.92 }); txt(x, '= $100', px * 1.3, lx, H * 0.17 + px * 4.6, '#ffd23a', { max: P * 0.92 }); txt(x, 'YOUR ADVERT', px * 0.75, lx, H * 0.17 + px * 6.1, '#ffffff', { max: P * 0.92 }); txt(x, '+ A LINK', px * 0.75, lx, H * 0.17 + px * 7.1, '#ffffff', { max: P * 0.92 });
    // "JUST SOLD" ticker: the newest adverts, stepping down as new ones land
    txt(x, 'JUST SOLD', px, rx, H * 0.1, '#ffffff', { max: P * 0.92 }); const n = nSold(st.sold ?? 0), row = px * 1.9;
    x.save(); x.beginPath(); x.rect(rx - P / 2, H * 0.16, P, H * 0.8); x.clip();
    for (let i = 0; i < 8; i++) { const a = GRID.ads[n - 1 - i]; if (!a) break; const y = H * 0.19 + i * row; drawAd(x, a, rx - P * 0.42, y, row * 0.86, row * 0.86, row, 1); txt(x, a.word, px * 0.8, rx + row * 0.35, y + row * 0.43, '#ffffff', { max: P * 0.5 }); txt(x, fmt$(a.w * a.h * 100), px * 0.6, rx + row * 0.35, y + row * 0.8, '#7af0ff', { max: P * 0.5 }); }
    x.restore(); }
  drawSquare(x, X, Y, S, st);
  if (st.dark > 0) { x.fillStyle = `rgba(0,0,0,${0.96 * clamp(st.dark)})`; x.fillRect(0, 0, W, H); }
  if (st.msg && st.msg[1] > 0) { const [tx, k] = st.msg, px = H * 0.16, e = k < 1 ? k * (1 + 0.3 * Math.sin(k * PI)) : 1; x.save(); x.translate(W / 2, H / 2); x.scale(e, e); txt(x, tx, px, 0, 0, '#ff3b30', { stroke: '#000000', lw: px * 0.12, max: W * 0.9 }); x.restore(); } }
export function drawPage(x, W, H, st) { const hb = Math.round(H * 0.16); drawHeader(x, W, hb, st); if (st.dark > 0) { x.fillStyle = `rgba(0,0,0,${0.96 * clamp(st.dark)})`; x.fillRect(0, 0, W, hb); } x.save(); x.translate(0, hb); drawBody(x, W, H - hb, st); x.restore(); }
// B's painter signature (pixels2005b.js setPage / o.page): (ctx, X0, Y0, W, H, fill 0..1, o) with o.zoom (1 whole grid), o.at [u, v] 0..1,
// o.hole 0..1 (the last empty square blinks: fill 0.999 leaves it empty), o.bar === false (the grid square only); any page STATE field passes through.
export function pagePainter(x, X0, Y0, W, H, fill = 1, o = {}) { const z = o.zoom || 1, at = o.at || [0.5, 0.5], L = GRID.ads[GRID.last];
  const st = { sold: fill >= 1 ? GRID.total : Math.min(fill * GRID.total, GRID.cum[GRID.last - 1]), view: [at[0] * 100, at[1] * 100, 100 / z], ...o };
  if (o.hole > 0 && !st.hl) st.hl = [L.x, L.y, L.w, L.h, o.hole];
  x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip(); x.translate(X0, Y0);
  if (o.bar === false) { x.fillStyle = '#0e1838'; x.fillRect(0, 0, W, H); const S = Math.min(W, H); drawSquare(x, (W - S) / 2, (H - S) / 2, S, st); } else drawPage(x, W, H, st); x.restore(); }
const stKey = (st = {}) => { const q = (v, s) => Math.round((v ?? 0) * s) / s; return { sold: Math.round(st.sold ?? 0), money: st.money == null ? null : Math.round(st.money), view: st.view ? st.view.map(v => q(v, 200)) : null, build: q(st.build ?? 1, 60), hl: st.hl ? st.hl.map(v => q(v, 60)) : null, note: st.note ? [st.note[0], q(st.note[1], 30)] : null, cursor: st.cursor ? st.cursor.map(v => q(v, 60)) : null, dark: q(st.dark, 30), msg: st.msg ? [st.msg[0], q(st.msg[1], 30)] : null, tick: q(st.tick, 30), pix: !!st.pix }; };

// ============================================================ SCREENS
export function gridWall(T, o = {}) { const g = new T.Group(); g.name = 'gridWall'; const W = o.w ?? 4.2, H = o.h ?? 2.3, hb = H * (o.hb ?? 0.16), k = makeKit(T, g);
  const hT = liveTex(T, 4096, Math.round(4096 * hb / W), (x, w, h, st) => { drawHeader(x, w, h, st, { cf: o.cf ?? 1 }); if (st.dark > 0) { x.fillStyle = `rgba(0,0,0,${0.96 * st.dark})`; x.fillRect(0, 0, w, h); } });
  const bT = liveTex(T, o.res ?? 3072, Math.round((o.res ?? 3072) * (H - hb) / W), (x, w, h, st) => drawBody(x, w, h, st)); const lum = o.lum ?? 0.86;
  const hm = new T.Mesh(new T.PlaneGeometry(W, hb), basic(T, '#ffffff', { map: hT })); hm.material.color.setScalar(lum); hm.position.set(0, H - hb / 2, 0.012); const bm = new T.Mesh(new T.PlaneGeometry(W, H - hb), basic(T, '#ffffff', { map: bT })); bm.material.color.setScalar(lum); bm.position.set(0, (H - hb) / 2, 0.012);
  mark(hm, { noInk: true, noTone: true, noCheck: true, noContact: true }); mark(bm, { noInk: true, noTone: true, noCheck: true, noContact: true }); g.add(hm, bm);
  k.box(W + 0.1, H + 0.1, 0.03, std(T, '#14161c', { roughness: 0.35, metalness: 0.4 }), 0, H / 2, -0.004, { r: 0.01, cast: false });
  const bh = H - hb, S = bh * 0.94, sx0 = -S / 2, sy0 = bh * 0.03 + S;   // the grid square on the screen (local), top-left
  g.userData = { W, H, set: (st) => { const s = stKey(st); hT.userData.draw(s); bT.userData.draw(s); },
    at: (bx, by, view = [50, 50, 100]) => { const [cx, cy, span] = view, s = S / span; return new T.Vector3(sx0 + S / 2 + (bx - cx) * s, sy0 - S / 2 - (by - cy) * s, 0.02); }, counterAt: () => new T.Vector3(0, H - hb * 0.45, 0.02), square: { x0: sx0, y0: sy0, S } };
  g.userData.set({ sold: 0 }); return g; }
export function laptop(T, o = {}) { const g = new T.Group(); g.name = 'laptop'; const k = makeKit(T, g), shell = std(T, '#c8ccd4', { roughness: 0.32, metalness: 0.6 }), dark = std(T, '#1e2028', { roughness: 0.5 });
  const W = 0.34, D = 0.24; k.box(W, 0.02, D, shell, 0, 0.01, 0, { r: 0.006 }); k.box(W * 0.9, 0.003, D * 0.46, dark, 0, 0.0205, -0.03, { r: 0 }); k.box(0.1, 0.002, 0.065, std(T, '#b0b4bc', { roughness: 0.25, metalness: 0.5 }), 0, 0.0205, 0.075, { r: 0.003 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) k.box(0.02, 0.004, 0.02, std(T, '#2a2c34', { roughness: 0.6 }), -W * 0.42 + i * 0.0255, 0.023, -0.075 + j * 0.024, { r: 0.002, cast: false });
  const lid = new T.Group(); lid.position.set(0, 0.02, -D / 2); g.add(lid); const kd = makeKit(T, lid); kd.box(W, 0.012, D * 0.98, shell, 0, 0.006, D * 0.49, { r: 0.006 });
  // the back of the lid: an invented round pixel badge
  const bt = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#c8ccd4'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { x.fillStyle = ['#e8322e', '#2a7de1', '#ffc62a'][(i + j) % 3]; x.fillRect(86 + i * 29, 86 + j * 29, 26, 26); } });
  const bk = new T.Mesh(new T.PlaneGeometry(0.12, 0.12), printed(T, bt, { rough: 0.35, m: { metalness: 0.4 } })); bk.rotation.x = -PI / 2; bk.position.set(0, 0.0125, D * 0.5); lid.add(bk);
  const tex = liveTex(T, 1024, 640, (x, w, h, st) => drawPage(x, w, h, st)), sw = W * 0.9, sh = sw / 1.6, sm = new T.Mesh(new T.PlaneGeometry(sw, sh), basic(T, '#ffffff', { map: tex })); sm.material.color.setScalar(0.92);
  sm.rotation.x = PI / 2; sm.position.set(0, -0.0008, D * 0.5); lid.add(sm); mark(sm, { noInk: true, noTone: true, noCheck: true, noContact: true });
  const setLid = (a) => { lid.rotation.x = -(a ?? 1.85); g.updateMatrixWorld(true); }; setLid(o.lid);
  g.userData = { set: (st) => tex.userData.draw(stKey(st)), lid: setLid, screenMesh: sm, tex, W, D,
    key: (u, v) => new T.Vector3(-W * 0.42 + u * W * 0.84, 0.026, -0.078 + v * 0.075), pad: new T.Vector3(0, 0.023, 0.075),
    screen: (u, v) => { g.updateMatrixWorld(true); const p = new T.Vector3((u - 0.5) * sw, -0.002, D * 0.5 + (0.5 - v) * sh); return g.worldToLocal(lid.localToWorld(p)); } };
  g.userData.set({ sold: 0, build: 0 }); mark(g, { noCheck: true }); return g; }
export function monitorTex(T) { const tex = liveTex(T, 512, 320, (x, w, h, st) => drawPage(x, w, h, st)); return { tex, set: (st) => tex.userData.draw(stKey(st)) }; }
export function counterCard(T, o = {}) { const g = new T.Group(); g.name = 'counterCard'; const w = o.w ?? 1.0, h = o.h ?? 0.3;
  const tex = liveTex(T, 1024, Math.round(1024 * h / w), (x, W, H, st) => { rr(x, 8, 8, W - 16, H - 16, H * 0.3); x.fillStyle = '#060a18'; x.fill(); x.lineWidth = H * 0.06; x.strokeStyle = '#ffd23a'; x.stroke(); txt(x, fmt$(st.v), H * 0.56, W / 2, H * 0.54, '#ffd23a', { max: W * 0.86 }); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), basic(T, '#ffffff', { map: tex, transparent: true })); g.add(m); mark(g, { noInk: true, noTone: true, noCheck: true, noContact: true });
  g.userData.set = (v) => tex.userData.draw({ v: Math.round(v) }); g.userData.set(0); return g; }
export function priceTag(T, text = '$1 EACH') { const g = new T.Group(); g.name = 'priceTag'; const w = 0.34, h = 0.16;
  const tex = canvasTex(T, 680, 320, (x, W, H) => { x.beginPath(); x.moveTo(90, 10); x.lineTo(W - 20, 10); x.quadraticCurveTo(W - 10, 10, W - 10, 30); x.lineTo(W - 10, H - 30); x.quadraticCurveTo(W - 10, H - 10, W - 20, H - 10); x.lineTo(90, H - 10); x.lineTo(10, H / 2); x.closePath(); x.fillStyle = '#ffd23a'; x.fill(); x.lineWidth = 12; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.arc(70, H / 2, 20, 0, TAU); x.fillStyle = '#6a5a3a'; x.fill(); txt(x, text, 150, W / 2 + 40, H / 2 + 6, INK, { max: W - 150 }); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), basic(T, '#ffffff', { map: tex, transparent: true })); m.position.x = w / 2 - 0.035 * w / 0.34; g.add(m); ghost(g); g.renderOrder = 5; return g; }
export function letter(T, kind = 'uni') { const g = new T.Group(); g.name = 'letter_' + kind;
  const tex = canvasTex(T, 420, 594, (x, w, h) => { x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h); x.fillStyle = INK;
    if (kind === 'uni') { x.fillStyle = '#1e3a7a'; x.beginPath(); x.moveTo(w / 2 - 34, 30); x.lineTo(w / 2 + 34, 30); x.lineTo(w / 2 + 34, 80); x.quadraticCurveTo(w / 2, 118, w / 2 - 34, 80); x.closePath(); x.fill(); txt(x, 'N', 38, w / 2, 66, '#ffd23a');
      txt(x, 'UNIVERSITY OF NORTHBROOK', 24, w / 2, 146, '#1e3a7a'); txt(x, 'OFFER OF A PLACE', 34, w / 2, 210, INK); x.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 7; i++) x.fillRect(48, 256 + i * 26, w - 96 - (i % 3) * 40, 9);
      txt(x, 'CONGRATULATIONS!', 40, w / 2, 470, '#1f9a4a', { max: w - 40 }); txt(x, 'START: SEPTEMBER', 24, w / 2, 526, '#1e3a7a'); }
    else { x.fillStyle = '#d8261c'; x.fillRect(0, 0, w, 86); txt(x, 'STUDENT LOAN', 40, w / 2, 46, '#ffffff'); txt(x, 'STATEMENT', 26, w / 2, 124, INK); x.fillStyle = 'rgba(40,40,60,.35)'; for (let i = 0; i < 5; i++) x.fillRect(48, 160 + i * 26, w - 96 - (i % 2) * 60, 9);
      txt(x, 'YOU WILL OWE', 30, w / 2, 330, INK); txt(x, '\u00a315,000+', 62, w / 2, 392, '#d8261c'); x.save(); x.translate(w / 2, 500); x.rotate(-0.18); x.lineWidth = 8; x.strokeStyle = '#d8261c'; x.strokeRect(-120, -46, 240, 92); txt(x, 'DEBT', 74, 0, 4, '#d8261c'); x.restore(); } });
  const m = new T.Mesh(new T.PlaneGeometry(0.21, 0.297), printed(T, tex, { rough: 0.85, m: { side: T.DoubleSide } })); m.castShadow = true; g.add(m); mark(g, { noCheck: true }); return g; }
export function envelope(T) { const g = new T.Group(); g.name = 'envelope'; const k = makeKit(T, g), m = std(T, '#efe6cf', { roughness: 0.9 });
  k.box(0.24, 0.12, 0.006, m, 0, 0, 0, { r: 0.002 }); const tex = canvasTex(T, 480, 240, (x, w, h) => { x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e3a7a'; x.fillRect(w - 80, 20, 56, 64); x.fillStyle = 'rgba(30,30,40,.55)'; for (let i = 0; i < 3; i++) x.fillRect(150, 110 + i * 28, 200 - i * 30, 10); });
  plane(k, T, 0.236, 0.116, printed(T, tex, { rough: 0.9 }), 0, 0, 0.0035); mark(g, { noCheck: true }); return g; }
export function newspaper(T) { const g = new T.Group(); g.name = 'newspaper'; const W = 0.38, H = 0.56;
  const tex = canvasTex(T, 760, 1120, (x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); txt(x, 'THE DAILY HERALD', 74, w / 2, 70, INK, { max: w - 40 }); x.fillStyle = INK; x.fillRect(24, 118, w - 48, 6); x.fillRect(24, 132, w - 48, 2);
    txt(x, 'STUDENT', 118, w / 2, 222, INK, { max: w - 40 }); txt(x, 'SELLS PIXELS', 102, w / 2, 334, '#c8201c', { max: w - 40 });
    const S = 300, X0 = 40, Y0 = 400; x.fillStyle = '#fbfbf8'; x.fillRect(X0, Y0, S, S); const F = fullCanvas(); for (let i = 0; i < 260; i++) { const a = GRID.ads[i]; x.drawImage(F, a.x * FULLPX, a.y * FULLPX, a.w * FULLPX, a.h * FULLPX, X0 + a.x * S / 100, Y0 + a.y * S / 100, a.w * S / 100, a.h * S / 100); } x.strokeStyle = INK; x.lineWidth = 3; x.strokeRect(X0, Y0, S, S);
    txt(x, 'A DOLLAR A DOT', 28, X0 + S / 2, Y0 + S + 30, INK); x.fillStyle = 'rgba(30,30,40,.5)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 30; i++) x.fillRect(370 + c * 190, 410 + i * 22, 170 - (i % 4) * 12, 8); for (let i = 0; i < 12; i++) x.fillRect(40, 770 + i * 22, 300 - (i % 3) * 20, 8);
    for (let c = 0; c < 3; c++) { x.fillRect(40 + c * 240, 1060, 200, 8); x.fillRect(40 + c * 240, 1082, 180, 8); } txt(x, 'MILLION DOLLAR IDEA?', 40, w / 2, 1030, INK, { max: w - 60 }); });
  const m = new T.Mesh(new T.PlaneGeometry(W, H), printed(T, tex, { rough: 0.9, m: { side: T.DoubleSide } })); m.castShadow = true; g.add(m); mark(g, { noCheck: true }); g.userData.W = W; g.userData.H = H; return g; }

// ============================================================ SETS
function chairAt(T, k, x, z, ry, mats, o = {}) { const c = k.group(x, 0, z, ry); c.userData.keep = true; c.name = 'chair'; const seatY = o.seatY ?? 0.47;   // kept out of mergeStatic: X.SEAT / the checks need the chair as its own group
  if (o.office) { k.box(0.48, 0.07, 0.46, mats.fab, 0, seatY, 0, { p: c, r: 0.03 }); k.box(0.46, 0.5, 0.06, mats.fab, 0, seatY + 0.35, -0.22, { p: c, r: 0.03 }); k.cyl(0.03, 0.03, seatY - 0.06, mats.metal, 0, seatY / 2, 0, { p: c, seg: 10 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, mats.metal, Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15, { p: c, r: 0.01, rot: [0, -a, 0] }); } }
  else { k.box(0.42, 0.04, 0.42, mats.wood, 0, seatY - 0.02, 0, { p: c, r: 0.01 }); for (const sx of [-0.18, 0.18]) for (const sz of [-0.18, 0.18]) k.box(0.035, seatY - 0.04, 0.035, mats.wood, sx, (seatY - 0.04) / 2, sz, { p: c, r: 0.005 }); k.box(0.42, 0.4, 0.03, mats.wood, 0, seatY + 0.24, -0.2, { p: c, r: 0.01 }); }
  return c; }

// ---- the student's bedroom, with THE WALL SCREEN on the back wall ----
export async function bedroom05(X) { const T = X.THREE, A = X.A, g = new T.Group(); g.name = 'bedroom05'; const k = makeKit(T, g), r = K.rng(7805), V = (x, y, z) => new T.Vector3(x, y, z), X0 = -2.4, X1 = 2.4, Z0 = -2.0, Z1 = 2.6, HH = 2.5;
  const floorM = plankFloor(T, '#a47a52', 31, [3, 3], 0.42), wallM = plasterM(T, '#d8cfbe', [3, 1.5], 11), trimM = std(T, '#f2efe6', { roughness: 0.6 }), ceilM = std(T, '#eeeae0', { roughness: 0.95 });
  const wood = std(T, '#8a5a34', { roughness: 0.5 }), woodL = std(T, '#c8a070', { roughness: 0.55 }), metal = std(T, '#2a2a30', { roughness: 0.4, metalness: 0.5 }), fab = std(T, '#2a2a30', { roughness: 0.7 }), cloth = std(T, '#3a5a8a', { roughness: 0.95 }), clothW = std(T, '#ecebe4', { roughness: 0.95 }), card = std(T, '#c8955a', { roughness: 0.9 });
  k.box(X1 - X0 + 0.4, 0.1, Z1 - Z0 + 0.4, floorM, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.08, Z1 - Z0, ceilM, 0, HH + 0.04, (Z0 + Z1) / 2, { r: 0, cast: false });
  const back = k.box(X1 - X0, HH, 0.12, wallM, 0, HH / 2, Z0 - 0.06, { r: 0, cast: false }); void back;
  // -x wall with the window (z -1.2..0.2, y 0.9..2.1); +x wall; the front wall z 2.6 with the door
  const WZ0 = -1.2, WZ1 = 0.2, WY0 = 0.9, WY1 = 2.1, wx = (z0, z1, y0, y1) => k.box(0.12, y1 - y0, z1 - z0, wallM, X0 - 0.06, (y0 + y1) / 2, (z0 + z1) / 2, { r: 0, cast: false });
  wx(Z0, WZ0, 0, HH); wx(WZ1, Z1, 0, HH); wx(WZ0, WZ1, 0, WY0); wx(WZ0, WZ1, WY1, HH); k.box(0.12, HH, Z1 - Z0, wallM, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (const z of [WZ0, WZ1, (WZ0 + WZ1) / 2]) k.box(0.1, WY1 - WY0, 0.07, trimM, X0, (WY0 + WY1) / 2, z, { r: 0.01 }); for (const y of [WY0, WY1]) k.box(0.1, 0.07, WZ1 - WZ0 + 0.07, trimM, X0, y, (WZ0 + WZ1) / 2, { r: 0.01 }); k.box(0.22, 0.05, WZ1 - WZ0 + 0.3, trimM, X0 + 0.08, WY0 - 0.03, (WZ0 + WZ1) / 2, { r: 0.01 });
  const VT = canvasTex(T, 1024, 768, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a78b8'); gr.addColorStop(0.55, '#f0a878'); gr.addColorStop(0.75, '#ffd8a0'); gr.addColorStop(1, '#8a9a6a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const q = K.rng(8);
    for (let i = 0; i < 14; i++) { const bx = i * 80 - 20, bh = 90 + q() * 110; x.fillStyle = ['#8a5a4a', '#9a6a52', '#7a5048'][i % 3]; x.fillRect(bx, h * 0.72 - bh, 74, bh); x.beginPath(); x.moveTo(bx - 4, h * 0.72 - bh); x.lineTo(bx + 37, h * 0.72 - bh - 34); x.lineTo(bx + 78, h * 0.72 - bh); x.fillStyle = '#4a3a3a'; x.fill(); x.fillStyle = 'rgba(255,220,150,.7)'; x.fillRect(bx + 14, h * 0.72 - bh + 30, 16, 20); x.fillRect(bx + 44, h * 0.72 - bh + 30, 16, 20); }
    for (let i = 0; i < 10; i++) { x.fillStyle = ['#4a6a3a', '#5a7a40'][i % 2]; x.beginPath(); x.arc(q() * w, h * 0.74 + q() * 40, 40 + q() * 50, 0, TAU); x.fill(); } });
  const view = new T.Mesh(new T.PlaneGeometry(8, 6), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 3.5, 1.6, -0.5); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view);
  // the back wall, plain: posters, a pinboard, a shelf (hidden behind the screen once the page exists)
  const plain = new T.Group(); g.add(plain); keep(plain); const kp = makeKit(T, plain);
  poster(T, kp, 0.62, 0.88, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1a3a'); gr.addColorStop(1, '#7a2a5a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, h * 0.42, w * 0.28, 0, TAU); x.fill(); txt(x, 'NIGHT BUS', w * 0.13, w / 2, h * 0.82, '#ffffff'); txt(x, 'LIVE', w * 0.09, w / 2, h * 0.92, '#ffd23a'); }, -1.55, 1.55, Z0 + 0.01);
  poster(T, kp, 0.8, 0.56, (x, w, h) => { x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a7de1'; x.beginPath(); x.moveTo(40, h * 0.7); x.bezierCurveTo(w * 0.3, h * 0.2, w * 0.6, h * 0.9, w - 40, h * 0.3); x.lineWidth = 18; x.strokeStyle = '#2a7de1'; x.stroke(); txt(x, 'SURF TRIP', w * 0.1, w / 2, h * 0.16, INK); }, 1.45, 1.75, Z0 + 0.01);
  { const pb = kp.group(0.15, 1.6, Z0 + 0.02); kp.box(0.9, 0.62, 0.02, std(T, '#b8875a', { roughness: 0.95 }), 0, 0, 0, { p: pb, r: 0.005 }); const L = letter(T, 'uni'); L.scale.setScalar(0.9); L.position.set(-0.22, 0.02, 0.013); L.rotation.z = 0.06; pb.add(L);
    for (let i = 0; i < 4; i++) { const n = kp.box(0.13, 0.1, 0.003, std(T, ['#ffe07a', '#9ad0ff', '#ffb0c8', '#b8f0a0'][i]), 0.08 + (i % 2) * 0.17, 0.15 - Math.floor(i / 2) * 0.17, 0.012, { p: pb, r: 0, cast: false }); n.rotation.z = (r() - 0.5) * 0.3; } }
  kp.box(1.1, 0.03, 0.22, wood, -1.3, 1.05, Z0 + 0.11, { r: 0.005 }); for (let i = 0; i < 9; i++) kp.box(0.03 + r() * 0.02, 0.2 + r() * 0.06, 0.16, std(T, ['#a83a2a', '#2a5a8a', '#e8c84a', '#3a7a4a', '#5a3a6a'][i % 5], { roughness: 0.7 }), -1.75 + i * 0.05, 1.18, Z0 + 0.11, { r: 0.004 });
  // THE WALL SCREEN
  const wall = gridWall(T, { w: 4.2, h: 2.3, hb: 0.13, cf: 0.62 }); wall.position.set(0, 0.12, Z0 + 0.04); g.add(wall); keep(wall);
  const showWall = (on) => { wall.visible = !!on; plain.visible = !on; };
  // the front wall with the door and a wardrobe (seen in reverse shots)
  k.box(X1 - X0, HH, 0.12, wallM, 0, HH / 2, Z1 + 0.06, { r: 0, cast: false }); { const dr = k.group(1.4, 0, Z1 - 0.02); k.box(0.86, 2.02, 0.05, std(T, '#f2efe6', { roughness: 0.5 }), 0, 1.01, 0, { p: dr, r: 0.01 }); k.sph(0.03, std(T, '#c8a040', { metalness: 0.8, roughness: 0.3 }), -0.34, 1.0, -0.05, { p: dr }); for (const y of [0.55, 1.45]) k.box(0.62, 0.62, 0.02, std(T, '#e8e4da', { roughness: 0.5 }), 0, y, -0.03, { p: dr, r: 0.01 }); }
  { const wd = k.group(-1.5, 0, Z1 - 0.3); k.box(1.1, 2.0, 0.56, woodL, 0, 1.0, 0, { p: wd, r: 0.01 }); k.box(0.005, 1.9, 0.01, std(T, '#5a3a20'), 0, 1.0, -0.285, { p: wd, r: 0 }); for (const x of [-0.08, 0.08]) k.box(0.02, 0.18, 0.02, metal, x, 1.05, -0.29, { p: wd, r: 0.005 }); }
  poster(T, k, 0.5, 0.7, (x, w, h) => { x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, w, h); txt(x, 'FRESHERS', w * 0.15, w / 2, h * 0.15, '#d8261c'); txt(x, 'WEEK', w * 0.15, w / 2, h * 0.28, '#d8261c'); x.fillStyle = '#2a7de1'; x.beginPath(); x.arc(w / 2, h * 0.62, w * 0.25, 0, TAU); x.fill(); }, 0.35, 1.55, Z1 - 0.01, PI);
  // THE DESK (free-standing, facing +z) with the laptop; his chair behind it
  const DK = V(0, 0.75, -0.9); k.box(1.2, 0.04, 0.6, woodL, DK.x, 0.73, DK.z, { r: 0.01 }); for (const [dx, dz] of [[-0.56, -0.26], [0.56, -0.26], [-0.56, 0.26], [0.56, 0.26]]) k.box(0.05, 0.71, 0.05, metal, DK.x + dx, 0.355, DK.z + dz, { r: 0.008 });
  k.box(1.12, 0.3, 0.02, woodL, DK.x, 0.56, DK.z + 0.28, { r: 0.004 });   // modesty panel (front)
  const LP = laptop(T); LP.position.set(DK.x, 0.75, DK.z - 0.04); LP.rotation.y = PI; g.add(LP); keep(LP);
  k.cyl(0.04, 0.036, 0.1, std(T, '#d8322e', { roughness: 0.3 }), DK.x + 0.42, 0.8, DK.z - 0.1, { seg: 16 }); k.mesh(new T.TorusGeometry(0.026, 0.007, 6, 12), std(T, '#d8322e'), DK.x + 0.465, 0.805, DK.z - 0.1, { ink: 'none', rot: [0, PI / 2, 0] });
  for (let i = 0; i < 3; i++) k.box(0.21, 0.004, 0.29, std(T, '#f8f8f2', { roughness: 0.95 }), DK.x - 0.38 + i * 0.01, 0.752 + i * 0.004, DK.z + 0.05, { r: 0, rot: [0, 0.3 - i * 0.2, 0] });
  { const L = k.group(DK.x - 0.5, 0.75, DK.z + 0.15); k.cyl(0.07, 0.08, 0.02, metal, 0, 0.01, 0, { p: L }); k.cyl(0.01, 0.01, 0.36, metal, 0, 0.19, 0, { p: L, rot: [0, 0, 0.25] }); k.cyl(0.01, 0.01, 0.26, metal, -0.1, 0.42, 0.0, { p: L, rot: [0, 0, -0.9] }); k.cyl(0.03, 0.08, 0.1, std(T, '#2a7de1', { roughness: 0.3, emissive: '#ffe8b0', emissiveIntensity: 0.15 }), 0.06, 0.48, 0, { p: L, rot: [0, 0, -2.3] }); }
  const chair = chairAt(T, k, 0, -1.35, 0, { fab, metal, wood }, { office: true, seatY: 0.47 });
  // the bed along the +x wall, a guitar, a lamp, a rug, a laundry pile, a football
  const BD = V(1.75, 0, 0.9); k.box(1.0, 0.32, 2.0, wood, BD.x, 0.16, BD.z, { r: 0.02 }); k.box(0.94, 0.16, 1.94, clothW, BD.x, 0.4, BD.z, { r: 0.05 }); const duv = k.box(0.98, 0.08, 1.35, cloth, BD.x, 0.5, BD.z + 0.3, { r: 0.04 }); duv.rotation.y = -0.03; k.box(0.6, 0.12, 0.34, clothW, BD.x, 0.52, BD.z - 0.75, { r: 0.05 });
  k.box(1.0, 0.8, 0.06, wood, BD.x, 0.7, BD.z - 1.02, { r: 0.01 });
  await put(T, A, g, 'boombox', -1.9, 0, -1.6, 0.3); await put(T, A, g, 'potted_plant', -2.05, 0, 1.9); await put(T, A, g, 'alarm_clock', 1.6, 0.5, -0.55 + 0.0, -0.4, { s: 0.6 });
  { const gt = k.group(2.2, 0, 1.95, -0.5); k.cyl(0.19, 0.2, 0.08, std(T, '#d8322e', { roughness: 0.25 }), 0, 0.3, 0, { p: gt, rot: [PI / 2, 0, 0] }); k.box(0.05, 0.62, 0.03, wood, 0, 0.72, 0, { p: gt, r: 0.005 }); }
  const rugT = canvasTex(T, 512, 384, (x, w, h) => { x.fillStyle = '#c84a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { x.fillStyle = i % 2 ? '#e8c890' : '#8a2a2a'; x.fillRect(0, i * h / 7 + 10, w, 14); } });
  k.mesh(new T.PlaneGeometry(1.8, 1.2).rotateX(-PI / 2), std(T, '#ffffff', { map: rugT, roughness: 1 }), 0.1, 0.004, 0.5, { ink: 'none', cast: false }).userData.noContact = true;
  for (let i = 0; i < 4; i++) k.box(0.3, 0.05, 0.25, std(T, ['#3a5a8a', '#e8e4dc', '#5a5a5a', '#c84a3a'][i], { roughness: 0.95 }), -1.7 + (r() - 0.5) * 0.3, 0.025 + i * 0.045, 1.1 + (r() - 0.5) * 0.2, { r: 0.02, rot: [0, r() * 2, 0] });
  lampPanel(T, k, 0, HH - 0.07, 0.3, 0.6, 0.6);
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { desk: DK.clone(), laptop: LP.position.clone(), seat: V(0, 0, -1.35), seatY: 0.47, standR: V(1.35, 0, -1.55), standL: V(-1.35, 0, -1.55), bed: V(BD.x, 0.5, BD.z), wallZ: Z0 + 0.06, window: V(X0, 1.5, -0.5) };
  showWall(true);
  return done(g, { kind: 'bedroom05', indoors: true, marks, wall, showWall, laptop: LP, chair, bg: new T.Color('#1e1a24'), floorY: 0, update: () => {},
    classes: { wood: [wood, woodL, floorM, trimM], wall: [wallM, ceilM], cloth: [cloth, clothW, fab], paper: [card], metal: [metal] }, mirror: [floorM] }); }

// ---- mum's kitchen ----
export async function kitchen05(X) { const T = X.THREE, A = X.A, g = new T.Group(); g.name = 'kitchen05'; const k = makeKit(T, g), r = K.rng(7806), V = (x, y, z) => new T.Vector3(x, y, z), X0 = -3, X1 = 3, Z0 = -2.4, Z1 = 2.6, HH = 2.6;
  const tiles = (() => { const t = canvasTex(T, 512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#c8b89a' : '#ece4d2'; x.fillRect(i * 64, j * 64, 64, 64); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 3.5); return std(T, '#ffffff', { map: t, roughness: 0.3 }); })();
  const wallM = plasterM(T, '#e8dcc0', [3, 1.5], 17), splash = std(T, '#ffffff', { roughness: 0.3 }), ceilM = std(T, '#f2efe6', { roughness: 0.95 }), cab = std(T, '#6a8a6a', { roughness: 0.55 }), top = std(T, '#3a3430', { roughness: 0.3 }), wood = std(T, '#b8875a', { roughness: 0.5 }), metal = std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.7 }), white = std(T, '#f4f2ec', { roughness: 0.4 }), trim = std(T, '#f2efe6', { roughness: 0.6 });
  { const st = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,120,130,.4)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); } }); st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(12, 1.2); splash.map = st; }
  k.box(X1 - X0, 0.1, Z1 - Z0, tiles, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.08, Z1 - Z0, ceilM, 0, HH + 0.04, (Z0 + Z1) / 2, { r: 0, cast: false });
  const WX0 = -0.4, WX1 = 1.2, WY0 = 1.15, WY1 = 2.05, wz = (x0, x1, y0, y1) => k.box(x1 - x0, y1 - y0, 0.12, wallM, (x0 + x1) / 2, (y0 + y1) / 2, Z0 - 0.06, { r: 0, cast: false });
  wz(X0, WX0, 0, HH); wz(WX1, X1, 0, HH); wz(WX0, WX1, 0, WY0); wz(WX0, WX1, WY1, HH); for (const x of [X0, X1]) k.box(0.12, HH, Z1 - Z0, wallM, x + (x < 0 ? -0.06 : 0.06), HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (const x of [WX0, WX1, (WX0 + WX1) / 2]) k.box(0.07, WY1 - WY0, 0.1, trim, x, (WY0 + WY1) / 2, Z0, { r: 0.01 }); for (const y of [WY0, WY1]) k.box(WX1 - WX0 + 0.07, 0.07, 0.1, trim, (WX0 + WX1) / 2, y, Z0, { r: 0.01 });
  const VT = canvasTex(T, 1024, 640, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab8ec'); gr.addColorStop(0.6, '#dcecf8'); gr.addColorStop(1, '#9ac07a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const q = K.rng(3);
    for (let i = 0; i < 12; i++) { x.fillStyle = ['#5a8a4a', '#6a9a50', '#4a7a40'][i % 3]; x.beginPath(); x.arc(q() * w, h * 0.62 + q() * 60, 50 + q() * 60, 0, TAU); x.fill(); } x.fillStyle = '#a86a4a'; x.fillRect(w * 0.55, h * 0.4, 220, 160); x.fillStyle = '#6a3a2a'; x.beginPath(); x.moveTo(w * 0.55 - 20, h * 0.4); x.lineTo(w * 0.55 + 110, h * 0.25); x.lineTo(w * 0.55 + 240, h * 0.4); x.fill(); x.fillStyle = '#b8884a'; x.fillRect(0, h * 0.86, w, 14); });
  const view = new T.Mesh(new T.PlaneGeometry(9, 5.6), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.position.set(0.4, 1.6, Z0 - 3.5); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view);
  // worktop run along the back wall, cupboards over it, the fridge, kettle, fruit
  k.box(5.4, 0.86, 0.6, cab, 0.3, 0.43, Z0 + 0.3, { r: 0.01 }); k.box(5.44, 0.05, 0.64, top, 0.3, 0.885, Z0 + 0.32, { r: 0.008 }); k.box(5.4, 0.6, 0.02, splash, 0.3, 1.2, Z0 + 0.01, { r: 0, cast: false });
  for (let i = 0; i < 9; i++) { const x = -2.2 + i * 0.6; k.box(0.56, 0.78, 0.02, cab, x, 0.43, Z0 + 0.61, { r: 0.008 }); k.box(0.12, 0.02, 0.02, metal, x, 0.75, Z0 + 0.63, { r: 0.005 }); }
  for (const x of [-2.2, -1.6, -1.0, 1.75, 2.35]) { k.box(0.56, 0.7, 0.34, cab, x, 2.05, Z0 + 0.17, { r: 0.008 }); k.box(0.02, 0.12, 0.02, metal, x + 0.2, 1.8, Z0 + 0.35, { r: 0.005 }); }
  k.box(0.7, 1.85, 0.66, white, -2.55, 0.925, Z0 + 0.36, { r: 0.03 }); k.box(0.02, 0.5, 0.03, metal, -2.27, 1.4, Z0 + 0.71, { r: 0.005 }); k.box(0.66, 0.01, 0.01, std(T, '#cfcfcf'), -2.55, 1.2, Z0 + 0.7, { r: 0 });
  for (let i = 0; i < 5; i++) { const mg = k.box(0.08, 0.08, 0.005, std(T, ['#e8322e', '#2a7de1', '#ffc62a', '#2fb36a', '#e84a9a'][i]), -2.75 + (i % 3) * 0.2, 1.45 - Math.floor(i / 3) * 0.18, Z0 + 0.7, { r: 0.01, cast: false }); mg.rotation.z = (r() - 0.5) * 0.4; }
  { const kt = k.group(1.6, 0.91, Z0 + 0.3); k.cyl(0.09, 0.1, 0.2, metal, 0, 0.1, 0, { p: kt, seg: 18 }); k.box(0.03, 0.12, 0.04, std(T, '#1e1e24'), -0.11, 0.13, 0, { p: kt, r: 0.01 }); }
  await put(T, A, g, 'fruit_basket', 0.8, 0.91, Z0 + 0.3); await put(T, A, g, 'tea_set', -0.6, 0.91, Z0 + 0.32, 0, { s: 0.6 }); await put(T, A, g, 'potted_plant', 2.6, 0, 2.2);
  { const sk = k.group(0.4, 0.91, Z0 + 0.3); k.box(0.6, 0.02, 0.42, metal, 0, 0.0, 0, { p: sk, r: 0.01 }); k.cyl(0.012, 0.012, 0.3, metal, 0, 0.15, -0.16, { p: sk }); k.cyl(0.01, 0.01, 0.16, metal, 0, 0.3, -0.08, { p: sk, rot: [PI / 2, 0, 0] }); }
  // the table and chairs; mum's laptop turned toward the right end
  const TB = V(0, 0.76, 0); k.box(1.4, 0.05, 0.9, wood, TB.x, 0.735, TB.z, { r: 0.01 }); for (const [dx, dz] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) k.box(0.06, 0.71, 0.06, wood, dx, 0.355, dz, { r: 0.01 });
  const mats = { wood: std(T, '#8a5a34', { roughness: 0.5 }), metal, fab: cab }, c0 = chairAt(T, k, 0, -0.62, 0, mats), c1 = chairAt(T, k, 0.95, 0, -PI / 2, mats); chairAt(T, k, -0.95, 0.1, PI / 2, mats);
  const LP = laptop(T); LP.position.set(0.12, 0.76, -0.12); LP.rotation.y = PI * 0.72; g.add(LP); keep(LP);
  k.cyl(0.04, 0.036, 0.1, white, -0.42, 0.81, 0.05, { seg: 16 }); k.mesh(new T.TorusGeometry(0.026, 0.007, 6, 12), white, -0.375, 0.815, 0.05, { ink: 'none', rot: [0, PI / 2, 0] }); k.box(0.22, 0.004, 0.3, std(T, '#f8f8f2', { roughness: 0.95 }), -0.35, 0.762, -0.18, { r: 0, rot: [0, 0.4, 0] });
  { const cl = k.group(0.6, 2.1, Z1 - 0.02); k.cyl(0.16, 0.16, 0.04, white, 0, 0, 0, { p: cl, rot: [PI / 2, 0, 0], seg: 24 }); } 
  lampPanel(T, k, 0, HH - 0.07, 0, 0.9, 0.5);
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { table: TB.clone(), chairs: [V(0, 0, -0.62), V(0.95, 0, 0)], seatY: 0.47, laptop: LP.position.clone(), friend: V(-0.55, 0, -0.75) };
  return done(g, { kind: 'kitchen05', indoors: true, marks, laptop: LP, chairs: [c0, c1], bg: new T.Color('#2a2620'), floorY: 0, update: () => {},
    classes: { wood: [wood, mats.wood], wall: [wallM, ceilM], paint: [cab, white, trim, splash], marble: [top, tiles], metal: [metal] }, mirror: [tiles] }); }

// ---- the newspaper print hall ----
export async function press05(X) { const T = X.THREE, A = X.A, g = new T.Group(); g.name = 'press05'; const k = makeKit(T, g), r = K.rng(7807), V = (x, y, z) => new T.Vector3(x, y, z), X0 = -5, X1 = 5, Z0 = -4, Z1 = 3, HH = 5;
  const conc = (() => { const P = K.paint(T, 512, 512, (x, hx, w, h) => { const q = K.rng(4); x.fillStyle = '#8a8680'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); K.blotch(x, w, h, q, 60, ['rgb(120,116,110)', 'rgb(150,146,140)'], 0.1, 0.2, 20, 90); }, { strength: 0.6 }); P.map.repeat.set(4, 4); P.normalMap.repeat.set(4, 4); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap, roughness: 0.55 }); })();
  const brick = brickM(T, '#8a4634', [6, 3], 21), steel = std(T, '#3a4a5a', { roughness: 0.4, metalness: 0.6 }), chrome = std(T, '#d8dce4', { roughness: 0.18, metalness: 0.9 }), green = std(T, '#2f6a5a', { roughness: 0.45, metalness: 0.3 }), yel = std(T, '#e8b82a', { roughness: 0.45 }), paper = std(T, '#f4f0e6', { roughness: 0.9 }), ink = std(T, '#15161c', { roughness: 0.35 });
  k.box(X1 - X0, 0.1, Z1 - Z0, conc, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, HH, 0.2, brick, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); for (const x of [X0 - 0.1, X1 + 0.1]) k.box(0.2, HH, Z1 - Z0, brick, x, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, 0.1, Z1 - Z0, std(T, '#4a4a50', { roughness: 0.8 }), 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); for (const x of [-3.5, 0, 3.5]) k.box(0.3, 0.4, Z1 - Z0, steel, x, HH - 0.2, (Z0 + Z1) / 2, { r: 0.01, cast: false });
  k.box(X1 - X0 - 0.2, 0.01, 0.12, yel, 0, 0.005, 0.3, { r: 0, cast: false }); k.box(X1 - X0 - 0.2, 0.01, 0.12, yel, 0, 0.005, -3.0, { r: 0, cast: false });
  // THE PRESS: side frames, cylinders that turn (kept), the paper web as strips with a scrolling print texture
  const PZ = -1.6, rolls = [], webs = [];
  for (const x of [-3.2, -1.1, 1.1, 3.2]) { k.box(0.3, 2.6, 1.3, green, x, 1.3, PZ, { r: 0.03 }); k.box(0.34, 0.2, 1.34, steel, x, 2.5, PZ, { r: 0.02 }); }
  k.box(6.7, 0.25, 1.4, green, 0, 0.12, PZ, { r: 0.02 }); k.box(6.7, 0.12, 0.12, yel, 0, 1.0, PZ + 0.72, { r: 0.01 });
  const webT = canvasTex(T, 256, 1024, (x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); for (let p = 0; p < 4; p++) { const y0 = p * 256; txt(x, 'STUDENT SELLS PIXELS', 18, w / 2, y0 + 30, INK, { max: w - 20 }); x.fillStyle = 'rgba(30,30,40,.5)'; for (let i = 0; i < 14; i++) x.fillRect(16 + (i % 2) * 118, y0 + 60 + Math.floor(i / 2) * 24, 100, 7); x.fillStyle = ['#e8322e', '#2a7de1', '#ffc62a', '#2fb36a'][p]; x.fillRect(16, y0 + 200, 60, 40); } });
  webT.wrapS = webT.wrapT = T.RepeatWrapping;
  const cyl = (x, y, R, L = 1.0) => { const c = new T.Group(); c.position.set(x, y, PZ); g.add(c); keep(c); const kc = makeKit(T, c); kc.cyl(R, R, L, chrome, 0, 0, 0, { p: c, rot: [PI / 2, 0, 0], seg: 28 }); kc.box(R * 0.2, R * 2.02, 0.02, ink, 0, 0, L / 2 + 0.005, { p: c, r: 0 }); kc.cyl(R * 0.3, R * 0.3, L + 0.5, steel, 0, 0, 0, { p: c, rot: [PI / 2, 0, 0], seg: 12 }); rolls.push({ c, R }); return c; };
  for (const [x, y, R] of [[-2.15, 0.7, 0.3], [-2.15, 1.4, 0.3], [-2.15, 2.1, 0.22], [0, 0.7, 0.3], [0, 1.4, 0.3], [0, 2.1, 0.22], [2.15, 0.7, 0.3], [2.15, 1.4, 0.3], [2.15, 2.1, 0.22]]) cyl(x, y, R, 0.95);
  for (const [x0, x1, y] of [[-3.0, -1.3, 1.75], [-0.9, 0.9, 1.75], [1.3, 3.0, 1.75]]) { const m = new T.Mesh(new T.PlaneGeometry(0.9, x1 - x0), new T.MeshStandardMaterial({ map: webT.clone(), roughness: 0.85, side: T.DoubleSide })); m.material.map.wrapS = m.material.map.wrapT = T.RepeatWrapping; m.material.map.needsUpdate = true; m.material.map.repeat.set(1, (x1 - x0) / 1.2); m.rotation.set(-PI / 2, 0, PI / 2); m.position.set((x0 + x1) / 2, y, PZ); m.userData.noCheck = true; m.userData.noContact = true; g.add(m); webs.push(m); }
  // a delivery belt of folded papers at +x, paper rolls, a gantry with lamps, a work bench
  const belt = new T.Group(); g.add(belt); keep(belt); const kb = makeKit(T, belt); kb.box(2.4, 0.08, 0.7, std(T, '#1e1e24', { roughness: 0.7 }), 3.9, 0.9, -0.3, { r: 0.01 }); for (const x of [2.9, 4.9]) kb.box(0.08, 0.9, 0.7, steel, x, 0.45, -0.3, { r: 0.01 });
  const folds = []; for (let i = 0; i < 9; i++) { const f = kb.box(0.3, 0.03, 0.42, paper, 0, 0, 0, { r: 0.004 }); folds.push(f); }
  for (const [x, z] of [[-4.2, 1.6], [-3.5, 2.2], [4.2, 2.0]]) { k.cyl(0.45, 0.45, 0.9, paper, x, 0.45, z, { rot: [0, 0, PI / 2], seg: 28 }); k.cyl(0.12, 0.12, 0.92, std(T, '#8a6a4a'), x, 0.45, z, { rot: [0, 0, PI / 2], seg: 12 }); }
  for (let i = 0; i < 4; i++) { const f = k.box(0.42, 0.18, 0.3, paper, -4.3 + (i % 2) * 0.46, 0.09 + Math.floor(i / 2) * 0.18, -2.8, { r: 0.005 }); f.rotation.y = (r() - 0.5) * 0.2; }
  k.box(6.9, 0.08, 0.08, yel, 0, 3.2, PZ + 0.8, { r: 0.01 }); for (const x of [-3.45, 3.45]) k.box(0.08, 3.2, 0.08, yel, x, 1.6, PZ + 0.8, { r: 0.01 });
  for (const x of [-2.2, 0, 2.2]) { const L = k.group(x, 3.6, 0.2); k.cyl(0.01, 0.01, 1.2, steel, 0, 0.6, 0, { p: L }); k.cyl(0.08, 0.3, 0.22, std(T, '#2a5a4a', { roughness: 0.5 }), 0, 0, 0, { p: L, open: true }); ghost(k.sph(0.09, basic(T, '#fff0c8'), 0, -0.05, 0, { p: L })); }
  { const bn = k.group(-3.4, 0, 0.9); k.box(1.5, 0.05, 0.7, std(T, '#8a6a4a', { roughness: 0.6 }), 0, 0.9, 0, { p: bn, r: 0.01 }); for (const [dx, dz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]]) k.box(0.05, 0.88, 0.05, steel, dx, 0.44, dz, { p: bn, r: 0.005 }); for (let i = 0; i < 4; i++) k.box(0.38, 0.01, 0.56, paper, -0.35 + i * 0.03, 0.93 + i * 0.01, 0, { p: bn, r: 0, rot: [0, (r() - 0.5) * 0.4, 0] }); }
  { const clk = k.group(0, 3.9, Z0 + 0.02); k.cyl(0.3, 0.3, 0.05, std(T, '#f4f2ec'), 0, 0, 0, { p: clk, rot: [PI / 2, 0, 0], seg: 28 }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const run = (t, sp = 1) => { for (const { c, R } of rolls) c.rotation.z = -t * sp * 3.2 / R * 0.35; for (const w of webs) w.material.map.offset.y = (t * sp * 0.9) % 1;
    folds.forEach((f, i) => { const u = ((t * sp * 0.45 + i / 9) % 1), x = 2.9 + u * 2.2; f.position.set(x, 0.96 + 0.0, -0.3 + 0.04 * Math.sin(i * 2.3)); f.rotation.set(0, 0.15 * Math.sin(i * 1.7), 0); f.visible = true; }); };
  run(0);
  const marks = { reporter: V(0.6, 0, 0.6), press: V(0, 1.4, PZ), belt: V(3.9, 0.95, -0.3) };
  return done(g, { kind: 'press05', indoors: true, marks, run, bg: new T.Color('#1e1a16'), floorY: 0, update: (t) => run(t),
    classes: { wall: [brick], stone: [conc], metal: [steel, chrome, green, yel, ink], paper: [paper] }, mirror: [conc] }); }

// ---- the office ----
export async function office05(X) { const T = X.THREE, A = X.A, g = new T.Group(); g.name = 'office05'; const k = makeKit(T, g), r = K.rng(7808), V = (x, y, z) => new T.Vector3(x, y, z), X0 = -5, X1 = 5, Z0 = -3.5, Z1 = 3, HH = 3;
  const carpet = (() => { const P = K.paint(T, 512, 512, (x, hx, w, h) => { const q = K.rng(9); x.fillStyle = '#4a5468'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = q() < 0.5 ? 'rgba(30,34,48,.25)' : 'rgba(120,130,150,.2)'; x.fillRect(q() * w, q() * h, 2, 2); } x.strokeStyle = 'rgba(30,34,48,.3)'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(w, i * 128); x.stroke(); } }, { strength: 0.6 }); P.map.repeat.set(4, 3); P.normalMap.repeat.set(4, 3); return std(T, '#ffffff', { map: P.map, normalMap: P.normalMap, roughness: 0.95 }); })();
  const wallM = plasterM(T, '#e4e6e8', [4, 1.5], 23), ceilM = std(T, '#f2f2f0', { roughness: 0.95 }), deskM = std(T, '#f2f0ea', { roughness: 0.35 }), woodD = std(T, '#5a3a24', { roughness: 0.35 }), metal = std(T, '#8a9098', { roughness: 0.35, metalness: 0.7 }), dark = std(T, '#1e2028', { roughness: 0.4 }), fab = std(T, '#2a3a5a', { roughness: 0.7 }), accent = std(T, '#d8322e', { roughness: 0.5 });
  k.box(X1 - X0, 0.1, Z1 - Z0, carpet, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(X1 - X0, 0.08, Z1 - Z0, ceilM, 0, HH + 0.04, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.12, wallM, 0, HH / 2, Z0 - 0.06, { r: 0, cast: false }); k.box(X1 - X0, 0.5, 0.02, accent, 0, 0.25, Z0 + 0.01, { r: 0, cast: false }); k.box(0.12, HH, Z1 - Z0, wallM, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, cast: false });
  // -x wall: two windows onto the city
  const wx = (z0, z1, y0, y1) => k.box(0.12, y1 - y0, z1 - z0, wallM, X0 - 0.06, (y0 + y1) / 2, (z0 + z1) / 2, { r: 0, cast: false }); wx(Z0, -3.0, 0, HH); wx(-0.6, 0, 0, HH); wx(2.4, Z1, 0, HH); for (const [a, b] of [[-3.0, -0.6], [0, 2.4]]) { wx(a, b, 0, 0.9); wx(a, b, 2.5, HH); for (const z of [a, b, (a + b) / 2]) k.box(0.1, 1.6, 0.06, metal, X0, 1.7, z, { r: 0.005 }); }
  const VT = canvasTex(T, 1024, 640, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7aa8e0'); gr.addColorStop(1, '#d8e6f2'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const q = K.rng(5);
    for (let i = 0; i < 16; i++) { const bx = i * 66 - 10, bh = 160 + q() * 330; x.fillStyle = ['#8a9aaa', '#a8b4c0', '#6a7a8a', '#c0c8d0'][i % 4]; x.fillRect(bx, h - bh, 60, bh); x.fillStyle = 'rgba(230,240,255,.5)'; for (let a = 0; a < 3; a++) for (let b = 0; b < bh / 30 - 1; b++) x.fillRect(bx + 6 + a * 18, h - bh + 10 + b * 30, 12, 16); } });
  const view = new T.Mesh(new T.PlaneGeometry(14, 8), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 5, 2.2, -0.3); mark(view, { noInk: true, noCheck: true, noTone: true, noContact: true }); g.add(view);
  // THE OFFICE WALL SCREEN
  const wall = gridWall(T, { w: 3.2, h: 1.8, res: 2048 }); wall.position.set(0, 0.9, Z0 + 0.05); g.add(wall); keep(wall);
  // two rows of desks with monitors (the shared page), chairs; workers sit at marks.workers facing +z
  const MON = monitorTex(T), mats = { fab, metal, wood: woodD }, chairs = [], wk = [];
  const desk = (x, z, man) => { k.box(1.4, 0.04, 0.7, deskM, x, 0.74, z, { r: 0.008 }); for (const dx of [-0.66, 0.66]) k.box(0.04, 0.72, 0.66, metal, x + dx, 0.36, z, { r: 0.005 }); k.box(1.32, 0.35, 0.02, metal, x, 0.5, z + 0.32, { r: 0.004 });
    const m = k.group(x + 0.05, 0.76, z + 0.12, PI); k.box(0.5, 0.32, 0.03, dark, 0, 0.27, 0, { p: m, r: 0.01 }); k.box(0.06, 0.12, 0.04, dark, 0, 0.06, -0.02, { p: m, r: 0.005 }); k.box(0.22, 0.015, 0.15, dark, 0, 0.0075, -0.02, { p: m, r: 0.005 });
    const sc = new T.Mesh(new T.PlaneGeometry(0.46, 0.2875), basic(T, '#ffffff', { map: MON.tex })); sc.material.color.setScalar(0.9); sc.position.set(0, 0.27, 0.0165); mark(sc, { noInk: true, noTone: true, noCheck: true, noContact: true }); m.add(sc);
    k.box(0.44, 0.015, 0.15, dark, x, 0.767, z - 0.16, { r: 0.004 }); k.cyl(0.035, 0.03, 0.1, std(T, ['#ffffff', '#2a7de1', '#ffc62a'][Math.floor(r() * 3)], { roughness: 0.35 }), x - 0.5, 0.81, z + 0.05, { seg: 14 });
    for (let i = 0; i < 2; i++) k.box(0.21, 0.004, 0.29, std(T, '#f8f8f2', { roughness: 0.95 }), x + 0.42 + i * 0.02, 0.762 + i * 0.004, z + 0.05, { r: 0, rot: [0, 0.3 - i * 0.4, 0] });
    if (man) { chairs.push(chairAt(T, k, x, z - 0.6, 0, mats, { office: true })); wk.push(V(x, 0, z - 0.6)); } else chairAt(T, k, x + 0.1, z - 0.62, 0.3, mats, { office: true }); };
  desk(-1.6, -1.1, true); desk(0, -1.1, true); desk(1.6, -1.1, true); desk(-3.3, -1.1, false); desk(3.3, -1.1, false); desk(-3.0, 1.0, false); desk(3.0, 1.0, false);
  await put(T, A, g, 'potted_plant', -4.5, 0, -3.0); await put(T, A, g, 'potted_plant', 4.5, 0, -3.0); await put(T, A, g, 'office_desk', 4.0, 0, 2.5, PI);
  for (let i = 0; i < 3; i++) for (const x of [-3, 0, 3]) lampPanel(T, k, x, HH - 0.07, -2.2 + i * 1.9, 1.2, 0.4);
  // THE BOSS'S DESK: dark wood, papers and a pen pot that jump when he slams it (kept)
  const BD = V(0, 0.76, 0.9); k.box(1.6, 0.05, 0.8, woodD, BD.x, 0.735, BD.z, { r: 0.01 }); k.box(1.56, 0.68, 0.04, woodD, BD.x, 0.36, BD.z + 0.36, { r: 0.008 }); for (const dx of [-0.76, 0.76]) k.box(0.05, 0.71, 0.76, woodD, dx, 0.355, BD.z, { r: 0.008 });
  const jump = new T.Group(); g.add(jump); keep(jump); const kj = makeKit(T, jump), JP = [];
  { const pp = kj.group(BD.x - 0.6, 0.76, BD.z + 0.05); kj.cyl(0.045, 0.04, 0.11, std(T, '#1e1e24', { roughness: 0.3 }), 0, 0.055, 0, { p: pp, seg: 14 }); for (let i = 0; i < 4; i++) kj.cyl(0.004, 0.004, 0.15, std(T, ['#d8322e', '#2a7de1', '#1e1e24', '#ffc62a'][i]), (i - 1.5) * 0.015, 0.13, (i % 2) * 0.01, { p: pp, rot: [0, 0, (i - 1.5) * 0.12] }); JP.push([pp, 1.0]); }
  for (let i = 0; i < 3; i++) { const pg = kj.group(BD.x - 0.15 + i * 0.05, 0.762 + i * 0.004, BD.z + 0.05); kj.box(0.21, 0.004, 0.29, std(T, '#f8f8f2', { roughness: 0.95 }), 0, 0, 0, { p: pg, r: 0, rot: [0, 0.3 - i * 0.25, 0] }); JP.push([pg, 0.5 + i * 0.2]); }
  { const ph = kj.group(BD.x + 0.55, 0.76, BD.z - 0.05, -0.3); kj.box(0.2, 0.06, 0.18, std(T, '#1e1e24', { roughness: 0.35 }), 0, 0.03, 0, { p: ph, r: 0.02 }); kj.box(0.2, 0.04, 0.05, std(T, '#1e1e24', { roughness: 0.35 }), 0, 0.08, -0.03, { p: ph, r: 0.02 }); JP.push([ph, 0.7]); }
  const JP0 = JP.map(([o]) => o.position.clone());
  const slam = (k_) => { const e = clamp(k_), up = e > 0 && e < 1 ? Math.sin(e * PI) : 0; JP.forEach(([o, s], i) => { o.position.copy(JP0[i]); o.position.y += 0.05 * s * up; o.rotation.z = 0.08 * s * up * (i % 2 ? 1 : -1); }); };
  const bchair = chairAt(T, k, 0, 0.2, 0, mats, { office: true }); void bchair;
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') { m.geometry.computeBoundingBox(); const sz = m.geometry.boundingBox.getSize(new T.Vector3()); m.userData.noCheck = Math.max(sz.x, sz.y, sz.z) > 1.5; } });
  const marks = { workers: wk, seatY: 0.47, bossDesk: BD.clone(), boss: V(0, 0, 0.38), wall: V(0, 1.8, Z0 + 0.05) };
  return done(g, { kind: 'office05', indoors: true, marks, wall, monitors: MON, chairs, bossChair: bchair, slam, bg: new T.Color('#20242c'), floorY: 0, update: () => {},
    classes: { wall: [wallM, ceilM], cloth: [carpet, fab], wood: [woodD], paint: [deskM, accent, dark], metal: [metal] }, mirror: [] }); }
