// READY: suit helmet club sock ball cast (SHEPARD_SPEC SUIT_SPEC MITCHELL_SPEC dressSuit spaceHelmet wearHelmet holdHelmet clubHead scoopHandle club
//   sock golfBall putter scoopTool cash pen checklist scale tvCamera rock)  SETS: office71 shop71 crew71 pad71
// apollo1971.js: ep 073 "He hid a golf club in his sock and took it to the moon" (Apollo 14, Feb 1971), part A (agent A).
// Studio-finish sets for the 072 brawn.html lineage (here moon.html): Groups with userData { kind, indoors, marks, update(t, s), classes, mirror,
// floorY, skipTone, wind, bg }. 1 unit = 1 m, y up, floor y = 0, the camera side of a room is +z (open). Every setter is a pure function of its
// arguments (frames render out of order). NO NASA logos, mission patches or brand names: plain words only ("DIRECTOR", "PRO SHOP", "EVERY GRAM
// COUNTS", "APOLLO 14" is allowed as plain text). Hand props are sized about 1.3x real so they read in the flat cast's small hands.
//
//   import * as AP from '../../prototypes/ricks-look/apollo1971.js';
// ---- CAST (makeSticky specs: X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec }))) ----
//   SHEPARD_SPEC   Alan Shepard on Earth (47, brown receding hair, navy flight jacket, grey trousers)
//   SUIT_SPEC      Shepard in the 1971 moon suit (white, white boots; his face, a white comms cap). After addCast: AP.dressSuit(THREE, c, { commander: true })
//   MITCHELL_SPEC  the second moonwalker in the same suit (dressSuit(THREE, c) without commander stripes)
//   GILRUTH_SPEC   the boss (60s, stern, glasses, grey hair, brown 1970s suit with a wide tie), PRO_SPEC (golf pro: cheerful, golf flat cap,
//                  yellow knit shirt), techSpec(i) (i 0..3: white coveralls, ties, glasses on some)
//   AP.dressSuit(T, c, o)  adds to c.body: neck ring, life-support backpack, chest control box, red/blue hose connectors, a hip POUCH
//                  (c.suit.pouch: Group, open top, the sock goes in it; c.suit.pouchMouth() world point of its opening) and white gloves on
//                  both hands. o.commander: red bands on the helmet hood (spaceHelmet o.commander too).
// ---- HELMET (drawn in head coordinates with fit.js headHalf / faceTurn / warpX, worn with fit.js wear(): the face opening, the clear bubble
//      and the gold visor slide with the face on every turn while the white shell stays on the head's outline; the f1car.js makeHelmet method) ----
//   const H = X.addProp(AP.spaceHelmet(T, { commander: true }));   // one Group: white shell (red crown band if commander), dark lip, clear bubble, gold visor
//   each frame AFTER placing the person:  AP.wearHelmet(c, H, up)   up 1 = gold visor lifted (a gold band under the brow, face clear), 0 = visor down
//   in a hand / on a shelf:               AP.holdHelmet(H, worldPos, ry, X.scene)   (its own shape with real depth)
// ---- PROPS (Groups; X.addProp them; userData.grip = local hand point) ----
//   AP.clubHead(T)     the 6-iron head, chrome. Local origin = middle of the blade; toe +x, face +z, hosel up (+y). userData.len 0.13
//   AP.scoopHandle(T)  the moon-tool handle (aluminium tube 0.78 m with a black grip, a socket at the bottom). Origin = top of the grip, shaft
//                      along -y. userData.grip (0,-0.06,0) one-hand point, userData.socket (0,-0.78,0) where a head clicks on
//   AP.club(T)         handle + head as ONE prop: userData.head(on) shows / hides the fitted head (on = 0..1: slides up the last 6 cm and
//                      clicks), userData.headObj (the head Mesh group, for fx / QA), userData.tip() local point of the club face, userData.grip
//   AP.scoopTool(T)    the same handle with the sample scoop (a small pan) on the end: userData.scoopTip local point
//   AP.sock(T)         a white tube sock (red / blue bands at the cuff), 0.42 m. Origin = middle of the cuff opening, the foot hangs down -y.
//                      userData.set({ fill 0..1 (bulge of the contents), sway radians }), userData.mouth (0,0,0), userData.inner(k) local point k
//                      of the way down inside (0 = cuff, 1 = toe). It is the QA.inside container (the Group itself).
//   AP.golfBall(T)     r 0.027 (1.3x), dimpled.     AP.putter(T) (origin = grip top, head at -0.86 y)     AP.cash(T) a fold of plain green bills
//   AP.pen(T)          a silver pen (0.16)          AP.rock(T, seed) a grey moon-rock sample (about 0.09)
//   AP.checklist(T)    wall board "EVERY GRAM COUNTS" with 6 lines: userData.set({ ticks: 0..6 (fractional draws the next tick) })
//   AP.scale(T)        1971 platform scale with a big dial facing +z: userData.set({ kg }) moves the needle; top of the tray at y 0.30 (local)
//   AP.tvCamera(T)     a boxy 1971 colour TV camera on a tripod (lens +z, lens height 1.25), userData.tally(on) red light
// ---- SETS (Groups for X.addSet; LOOK kinds of the same name are in moon.html) ----
//   AP.office71(T, A)  INDOOR, LOOK 'office71': the director's office. Room x -5..5, z -4..4.5, height 3.0. Back wall (z -4) wide window
//     (x -2.6..2.6, y 0.95..2.55) on a view of the space centre with a white rocket; venetian blinds in its top third. Wood panelling,
//     brown carpet. Gilruth's metal desk marks.desk (top centre y 0.79, long axis x, he stands at marks.boss behind it facing +z, visitors at
//     marks.visitor in front facing -z). Putting strip on the carpet: marks.puttFrom (ball start) -> marks.cup (the hole), along +x.
//     userData.update(t, s): s.blinds (0..1 open) the slats tilt.
//   AP.shop71(T, A)    INDOOR, LOOK 'shop71': a golf pro shop. x -4..4, z -3.5..3.5, height 2.9; window in the +x wall. Workbench island
//     marks.bench (top y 0.92, long axis x), vice marks.vice (jaws centre), the pro stands at marks.pro (behind it, faces +z). A tray of grey
//     rock samples marks.tray. Back wall: pegboard with club heads and tools, iron racks, golf bags, a ball bin, "PRO SHOP" board.
//   AP.crew71(T, A)    INDOOR, LOOK 'crew71': the crew suit-up room. x -6..6, z -4..4, height 3.0, high window in the -x wall.
//     LEFT (x < 0): lockers on the back wall (marks.locker = the open one), bench marks.bench (seat y 0.45), suit-up recliner, helmet shelf;
//     marks.suitUp (where Shepard stands, faces +z), marks.walkA -> marks.walkB (a technician's path behind him, along +x).
//     RIGHT (x > 0): weigh table marks.scaleTable (top y 0.86) with AP.scale built in (userData.scale), the checklist board (userData.checklist)
//     on the back wall above it, a technician at marks.weigher (behind the table, faces +z); the lunar tool rack on the back wall at
//     marks.rack (labels SCOOP / HAMMER / TONGS / RAKE / CORE TUBE; marks.hook = the empty SCOOP hook), technician marks.racker.
//   AP.pad71(T, A)     OUTDOOR, LOOK 'pad71': launch complex at dawn. Concrete road along z toward the camera, scrub, fence, lamp posts,
//     a generic white moon rocket (110 m, black roll bands, no logos) beside its red steel tower at marks.rocket (0, 0, -230).
//     marks.walkA -> marks.walkB (Shepard's walk toward +z), marks.sign ("LAUNCH COMPLEX").
// ---- helpers ----
//   AP.inv(c, worldPoint) -> body-space hand target (as brawn2009.js inv).
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import { wear, headHalf, faceTurn, warpX } from './fit.js';

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
const printed = (T, tex, o = {}) => new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, ...o.m });
const V = (T, x, y, z) => new T.Vector3(x, y, z);
function txt(x, s, px, X, Y, fill, o = {}) { x.font = font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); }
function board(T, w, h, bg, lines, o = {}) { return canvasTex(T, w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 14; x.strokeRect((o.bw || 14) / 2, (o.bw || 14) / 2, w - (o.bw || 14), h - (o.bw || 14)); } for (const [s, y, px, c, xx] of lines) txt(x, s, px, xx ?? w / 2, y, c || INK); }); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [o.rx || 0, ry, 0], ...o });
function floorTex(T, base, seed = 3, o = {}) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < (o.n ?? 9000); i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(40,30,30,${0.04 + r() * 0.07})` : `rgba(255,255,255,${0.04 + r() * 0.06})`; const s = 1 + r() * (o.s ?? 3); x.fillRect(r() * w, r() * h, s, s); }
  if (o.tiles) { x.strokeStyle = 'rgba(40,40,50,.28)'; hx.strokeStyle = '#5a5a5a'; x.lineWidth = hx.lineWidth = 3; for (let i = 0; i <= o.tiles; i++) for (const c of [x, hx]) { c.beginPath(); c.moveTo(0, i * h / o.tiles); c.lineTo(w, i * h / o.tiles); c.stroke(); c.beginPath(); c.moveTo(i * w / o.tiles, 0); c.lineTo(i * w / o.tiles, h); c.stroke(); } } }, { strength: 0.8, rx: 1, ry: 1 }); }
function panelTex(T, base = '#8a5a36', seed = 4) { return canvasTex(T, 1024, 512, (x, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const u = i * w / 16; x.fillStyle = `rgba(${r() < 0.5 ? '40,20,10' : '255,220,180'},${0.05 + r() * 0.08})`; x.fillRect(u, 0, w / 16, h); x.fillStyle = 'rgba(30,14,6,.55)'; x.fillRect(u, 0, 3, h); }
  for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(40,20,8,${0.04 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; const u = r() * w; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 8 * r(), h * 0.3, u - 8 * r(), h * 0.7, u + 4 * r(), h); x.stroke(); } }); }
const lampPanel = (T, k, x, y, z, w = 1.2, d = 0.3, p) => { const g = k.group(x, y, z, 0, p); k.box(w + 0.08, 0.08, d + 0.08, std(T, '#d8d6d0', { roughness: 0.5 }), 0, 0.04, 0, { p: g, r: 0.01, cast: false }); const pn = k.box(w, 0.02, d, basic(T, '#fff6e0'), 0, -0.005, 0, { p: g, r: 0, cast: false }); ghost(pn); return pn; };
export const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };

// ============================================================ CAST SPECS
export const SUIT_W = '#d6d3ca', SUIT_LINE = '#c9c6be', RED = '#d8261c', BLUE = '#2a5ab8';
const shirt = (seed, base, collar, o = {}) => ({ seed, bean: true, costume: { base, collar, buttons: collar, trousers: o.trousers || '#2a2e3a', seed, ...(o.costume || {}) }, sleeve: o.sleeve || base, legC: o.trousers || '#2a2e3a', shoe: o.shoe || '#22202a', ...o.rest });
const SHEP_FACE = { hat: 'none', hair: '#6a4a30', hairStyle: 'side', brows: 'thick', browC: '#4a3220', wide: 1.04 };
export const SHEPARD_SPEC = shirt(7301, '#26385e', '#f2efe6', { trousers: '#5a5e68', costume: { belt: '#1a1a22', buckle: '#d8c890', vstripes: undefined }, rest: { ...SHEP_FACE } });
export const SUIT_SPEC = { seed: 7301, bean: true, ...SHEP_FACE, hairStyle: 'side', costume: { base: SUIT_W, collar: SUIT_W, belt: SUIT_LINE, buckle: '#9aa2b0', trousers: SUIT_W, seed: 7301 }, sleeve: SUIT_W, legC: SUIT_W, limbC: '#cfccc3', shoe: '#d8d4cc', boots: '#d8d5cd', steam: false };
export const MITCHELL_SPEC = { ...SUIT_SPEC, seed: 7302, hair: '#7a5236', hairStyle: 'bowl', browC: '#5a3a22', wide: 0.98, costume: { ...SUIT_SPEC.costume, seed: 7302 } };
export const GILRUTH_SPEC = { seed: 7303, bean: true, costume: { base: '#8a2a22', coat: '#6a4a30', shirt: '#f2efe6', lapels: '#523a24', buttons: '#c8b080', trousers: '#5a4028', seed: 7303 }, sleeve: '#6a4a30', legC: '#5a4028', shoe: '#2a1a12', hat: 'none', hair: '#c8c4bc', hairStyle: 'side', brows: 'thick', browC: '#8a8478', glasses: true, wide: 1.12, R: 0.28 };
export const PRO_SPEC = shirt(7304, '#f2c83a', '#ffffff', { trousers: '#3a5a3a', shoe: '#f2efe6', rest: { hat: 'flatcap', hatC: '#c89a52', hair: '#a8743a', hairStyle: 'side', brows: 'thick', browC: '#6a4a2a', wide: 1.08 } });
export const techSpec = (i = 0, o = {}) => ({ ...shirt(7310 + i, '#f4f2ec', ['#2a4a8a', '#8a2a22', '#2a2a30', '#2a6a4a'][i % 4], { trousers: '#f4f2ec', shoe: '#2a2a30', costume: { buttons: '#c8c4bc', shirt: '#f4f2ec' }, rest: { hat: 'none', hair: ['#2a1a12', '#8a8a8a', '#a8743a', '#1a1414'][i % 4], hairStyle: ['side', 'bowl', 'side', 'bob'][i % 4], brows: 'thick', browC: '#2a1a12', glasses: i % 2 === 1, tache: i === 2, tacheC: '#6a4a2a', wide: [1, 1.06, 0.96, 1.02][i % 4] } }), ...o });

// ---- the suit: things on the body (neck ring, backpack, chest box, connectors, a hip pouch, gloves)
function torsoR(c, y) { if (!c._torsoR) { let tor = null; c.body.traverse(o => { if (!tor && o.isMesh && o.geometry && o.geometry.type === 'LatheGeometry') tor = o; }); const P = tor.geometry.attributes.position, bins = new Map();
  for (let i = 0; i < P.count; i++) { const b = Math.round(P.getY(i) * 50), r = Math.hypot(P.getX(i), P.getZ(i)); bins.set(b, Math.max(bins.get(b) || 0, r)); } c._torsoR = { bins, fz: tor.scale.z, y0: tor.position.y }; }
  const { bins } = c._torsoR; let b = Math.round(y * 50); while (!bins.has(b) && b > -100) b--; return bins.get(b) || 0.2; }
export function dressSuit(T, c, o = {}) { if (c.suit) return c.suit; const g = new T.Group(), k = makeKit(T, g), fz = (torsoR(c, 1.2), c._torsoR.fz);
  const white = std(T, SUIT_W, { roughness: 0.85 }), grey = std(T, '#b8b6ae', { roughness: 0.7 }), alu = std(T, '#c8ccd4', { roughness: 0.3, metalness: 0.7 }), blue = std(T, BLUE, { roughness: 0.4, metalness: 0.3 }), red = std(T, RED, { roughness: 0.4, metalness: 0.3 }), dark = std(T, '#2a2a30', { roughness: 0.5 });
  let top = 0; c.body.traverse(q => { if (q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry') { q.geometry.computeBoundingBox(); top = q.geometry.boundingBox.max.y; } });
  const front = (y) => torsoR(c, y) * fz;
  // neck ring (the helmet locks onto it)
  { const r = Math.max(0.12, torsoR(c, top - 0.02) * 0.92); const ring = k.mesh(new T.TorusGeometry(r, 0.018, 10, 32), blue, 0, top + 0.005, 0, { rot: [PI / 2, 0, 0], ink: 'none' }); ring.scale.set(1, fz * 1.1, 1); }
  // life-support backpack on the back, with a top box and a hose
  { const y = top - 0.28, z = -front(y) - 0.08; k.box(0.42, 0.5, 0.16, white, 0, y, z, { r: 0.04 }); k.box(0.36, 0.12, 0.12, grey, 0, y + 0.3, z + 0.01, { r: 0.03 }); k.box(0.44, 0.04, 0.17, grey, 0, y - 0.12, z, { r: 0.01 }); }
  // chest control box with knobs, and the four hose connectors (red / blue)
  { const y = top - 0.22, z = front(y); k.box(0.24, 0.12, 0.07, white, 0, y, z + 0.02, { r: 0.015 }); k.box(0.2, 0.03, 0.01, dark, 0, y + 0.02, z + 0.058, { r: 0.004 });
    for (let i = 0; i < 3; i++) k.cyl(0.012, 0.012, 0.02, i === 1 ? red : alu, -0.06 + i * 0.06, y - 0.03, z + 0.058, { rot: [PI / 2, 0, 0], seg: 10 });
    const y2 = top - 0.4, z2 = front(y2); [[-0.1, blue], [-0.05, red], [0.05, blue], [0.1, red]].forEach(([x, m]) => k.cyl(0.02, 0.02, 0.035, m, x, y2, z2 + 0.012, { rot: [PI / 2, 0, 0], seg: 12 })); }
  // hip pouch on his left (viewer's right) front: an open-top bag the sock goes into
  const pouch = new T.Group(); pouch.name = 'suitPouch'; { const y = top - 0.62, z = front(y) - 0.01, x = 0.13; pouch.position.set(x, y, z + 0.035); pouch.rotation.y = 0.35; g.add(pouch);
    const pk = makeKit(T, pouch), W = 0.13, H = 0.2, D = 0.075, th = 0.008;
    pk.box(W, th, D, white, 0, -H / 2, 0, { r: 0.003 }); pk.box(W, H, th, white, 0, 0, D / 2, { r: 0.003 }); pk.box(W, H, th, white, 0, 0, -D / 2, { r: 0.003 }); pk.box(th, H, D, white, -W / 2, 0, 0, { r: 0.003 }); pk.box(th, H, D, white, W / 2, 0, 0, { r: 0.003 });
    pk.box(W + 0.01, 0.025, th + 0.004, grey, 0, H / 2 - 0.02, D / 2 + 0.002, { r: 0.003 }); pouch.userData.mouth = new T.Vector3(0, H / 2, 0); pouch.userData.depth = H; }
  // gloves: bigger white mitts with blue fingertips over the tiny hands
  for (const s of ['l', 'r']) { const h = c.arms[s].hand, gl = new T.Mesh(new T.SphereGeometry(0.03, 14, 10).scale(1, 1.15, 0.85), white); gl.castShadow = true; h.add(gl);
    const tip = new T.Mesh(new T.SphereGeometry(0.031, 14, 8, 0, TAU, 0, PI * 0.32).scale(1, 1.15, 0.85), blue); tip.rotation.x = PI; gl.add(tip); mark(gl, { noCheck: true }); }
  // commander bands round the backpack top
  if (o.commander) k.box(0.37, 0.03, 0.125, red, 0, top - 0.28 + 0.3, -front(top - 0.28) - 0.08 + 0.01, { r: 0.006 });
  mark(g, { noCheck: true }); c.body.add(g);
  c.suit = { group: g, pouch, pouchMouth: () => pouch.localToWorld(pouch.userData.mouth.clone()), pouchAt: (k) => pouch.localToWorld(new T.Vector3(0, pouch.userData.mouth.y - k * pouch.userData.depth * 0.9, 0)) };
  return c.suit; }

// ============================================================ THE HELMET (drawn in head coordinates with fit.js: the face opening, clear bubble and
// gold visor slide with the face on every turn, the shell stays on the outline; same method as f1car.js makeHelmet)
export function spaceHelmet(T, o = {}) { const R = o.R ?? 0.27, g = new T.Group(), parts = []; g.name = 'helmet';
  const Z = 0.055 + 0.012, AX = 0.25, AY = 0.222, YC = -0.012, HB = 0.078;   // face frame z, the opening ellipse (half axes, centre y), bubble height
  const OX = headHalf(R, 0) + 0.065, OYT = 0.95 * R + 0.075, OYB = 0.95 * R + 0.06;   // the shell's outer outline (a rounded oval round the head)
  const OUT = (a) => { const c = Math.cos(a), s = Math.sin(a), e = 0.82; return [Math.sign(c) * Math.abs(c) ** e * OX, Math.sign(s) * Math.abs(s) ** e * (s > 0 ? OYT : OYB)]; };
  const INN = (a) => [Math.cos(a) * AX, YC + Math.sin(a) * AY];
  const edgeAt = (y) => { const s = clamp(y / (y > 0 ? OYT : OYB), -1, 1); return Math.max(0.05, OX * Math.pow(Math.max(0, 1 - Math.abs(s) ** (2 / 0.82)), 0.82 / 2)); };
  const zB = (x, y) => { const r2 = (x / AX) ** 2 + ((y - YC) / AY) ** 2; return Z + 0.004 + HB * Math.sqrt(Math.max(0, 1 - r2)); };
  const addGrid = (pos, nu, nv, mat, follow = 1, colors = null, back = false) => { const ix = [], edge = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const v = j * (nu + 1) + i; back ? ix.push(v, v + 1, v + nu + 1, v + 1, v + nu + 2, v + nu + 1) : ix.push(v, v + nu + 1, v + 1, v + 1, v + nu + 1, v + nu + 2); }
    for (let i = 0; i < pos.length; i += 3) edge.push(Math.max(edgeAt(pos[i + 1]), Math.abs(pos[i]) + 0.005));
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (colors) geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4)); geo.setIndex(ix); geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat); m.castShadow = !colors; m.frustumCulled = false; g.add(m); const P = { geo, fit: new Float32Array(pos), edge: new Float32Array(edge), follow, key: '', mesh: m }; parts.push(P); return P; };
  const ring = (nu, nv, f) => { const pos = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu * TAU + PI / 2, j / nv)); return pos; };
  // the white shell (with the commander's red band over the crown), a dark padded lip round the opening
  const cv = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = SUIT_W; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 8; i++) x.fillRect(0, i * h / 8, w, 3); if (o.commander) { x.fillStyle = RED; x.fillRect(w * 0.44, 0, w * 0.12, h * 0.22); } });
  const shellM = std(T, '#ffffff', { map: cv, roughness: 0.6, side: T.DoubleSide }), lipM = std(T, '#3a3a44', { roughness: 0.8, side: T.DoubleSide }), backM = std(T, '#e8e6e0', { roughness: 0.7, side: T.DoubleSide });
  const shell = addGrid(ring(72, 10, (a, v) => { const A_ = OUT(a), B_ = INN(a), k = v * 0.94, x = lerp(A_[0], B_[0], k), y = lerp(A_[1], B_[1], k); return [x, y, Z + 0.004 + 0.05 * Math.sqrt(clamp(1 - (1 - v) ** 2.2))]; }), 72, 10, shellM);
  { const p = shell.geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + p.getX(i) / 0.8; uv[i * 2 + 1] = 0.5 + p.getY(i) / 0.8; } shell.geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
  addGrid(ring(72, 3, (a, v) => { const A_ = OUT(a), B_ = INN(a), k = 0.94 + 0.06 * v, x = lerp(A_[0], B_[0], k), y = lerp(A_[1], B_[1], k); return [x, y, Z + 0.054 - 0.03 * v]; }), 72, 3, lipM);
  // the back of the shell (behind the head, it does not slide)
  addGrid(ring(48, 8, (a, v) => { const A_ = OUT(a), r = Math.cos(v * PI / 2); return [A_[0] * r, A_[1] * r, Z - 0.03 - 0.12 * Math.sin(v * PI / 2)]; }), 48, 8, backM, 0, null, true);
  // the clear bubble: faint glass, brighter at its rim, two glints (vertex colours with alpha)
  { const nu = 64, nv = 10, pos = [], col = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * TAU + PI / 2, k = j / nv, x = Math.cos(a) * AX * (1 - k), y = YC + Math.sin(a) * AY * (1 - k); pos.push(x, y, zB(x, y)); const rim = (1 - k) ** 3, gl = Math.exp(-((x + 0.11) ** 2 + (y - 0.12) ** 2) / 0.0012) + 0.7 * Math.exp(-((x - 0.15) ** 2 + (y + 0.13) ** 2) / 0.0005); col.push(0.9 + 0.1 * gl, 0.95 + 0.05 * gl, 1, Math.min(0.9, 0.04 + 0.42 * rim + 0.75 * gl)); }
    const P = addGrid(pos, nu, nv, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }), 1, col); P.mesh.renderOrder = 3; P.mesh.userData.noInk = true; P.mesh.userData.noDepth = true; }
  // the gold visor: a cap of the bubble from the top of the opening down to `low`; lifted it is a thin gold band under the shell's brow
  const VU = 40, VV = 8; const vis = addGrid(new Array((VU + 1) * (VV + 1) * 3).fill(0), VU, VV, std(T, '#e8b23a', { roughness: 0.16, metalness: 1.0, envMapIntensity: 1.8, side: T.DoubleSide }));
  let cover = -1; const setCover = (c) => { c = Math.round(clamp(c) * 100) / 100; if (c === cover) return; cover = c; const top = YC + AY * 0.995, low = lerp(YC + AY * 0.62, YC - AY * 0.995, c), f = vis.fit;
    for (let j = 0; j <= VV; j++) for (let i = 0; i <= VU; i++) { const y = lerp(top, low, j / VV), hw = AX * Math.sqrt(Math.max(0, 1 - ((y - YC) / AY) ** 2)) * 1.01, x = (i / VU * 2 - 1) * hw, n = (j * (VU + 1) + i) * 3; f[n] = x; f[n + 1] = y; f[n + 2] = zB(x * 0.99, y) + 0.005; vis.edge[n / 3] = Math.max(edgeAt(y), Math.abs(x) + 0.005); }
    vis.key = ''; vis.geo.attributes.position.array.set(f); vis.geo.attributes.position.needsUpdate = true; vis.geo.computeVertexNormals(); };
  setCover(0);
  g.traverse(q => { if (q.isMesh) { q.userData.noCheck = true; q.userData.noFit = true; q.userData.noContact = true; } });
  const u = g.userData; u.parts = parts; u.cover = setCover;
  u.fit = (c) => { const f = faceTurn(c), key = f.s.toFixed(4) + f.q.toFixed(3); for (const p of parts) { if (p.key === key) continue; p.key = key; const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, p.follow ? warpX(p.fit[i * 3], p.edge[i], f.s, f.q) : p.fit[i * 3], p.fit[i * 3 + 1], p.fit[i * 3 + 2]); a.needsUpdate = true; } };
  u.rest = () => { for (const p of parts) { if (p.key === 'rest') continue; p.key = 'rest'; const a = p.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, p.fit[i * 3], p.fit[i * 3 + 1], (p.fit[i * 3 + 2] - 0.05) * 2.4); a.needsUpdate = true; } };
  return g; }
// on the head (after placing the person): up 1 = gold visor lifted (face clear through the bubble), 0 = visor down
export function wearHelmet(c, H, up = 1) { H.userData.cover(1 - up); wear(c, H); }
// at rest (in a hand, on a bench): its own shape, real depth
export function holdHelmet(H, pos, ry = 0, scene = null) { if (scene && H.parent !== scene) scene.add(H); H.userData.cover(0); H.userData.rest(); H.visible = true; H.position.copy(pos); H.rotation.set(0, ry, 0); H.scale.setScalar(1); H.updateMatrixWorld(true); return H; }

// ============================================================ PROPS
const CHROME = (T) => std(T, '#dfe3ea', { roughness: 0.18, metalness: 0.9 }), IRON = (T) => std(T, '#4c525c', { roughness: 0.32, metalness: 0.55, envMapIntensity: 1.2 });
export function clubHead(T) { const g = new T.Group(); g.name = 'clubHead'; const k = makeKit(T, g), m = IRON(T), L = 0.15, Hh = 0.07;
  // blade: a shape in x (toe +x) / y, extruded along z (thin), the sole thicker
  const sh = new T.Shape(); sh.moveTo(-L / 2, -Hh / 2); sh.lineTo(L / 2 - 0.01, -Hh / 2); sh.quadraticCurveTo(L / 2 + 0.008, -Hh / 2 + 0.01, L / 2 + 0.002, Hh / 2 - 0.004); sh.quadraticCurveTo(L / 2 - 0.01, Hh / 2 + 0.006, L / 2 - 0.03, Hh / 2 - 0.004); sh.lineTo(-L / 2 + 0.004, Hh / 2 - 0.018); sh.lineTo(-L / 2, -Hh / 2);
  k.ext(sh, 0.012, m, 0, 0, 0, { bevel: 0.003 }); k.box(L - 0.01, 0.012, 0.022, m, 0, -Hh / 2 + 0.006, -0.004, { r: 0.004 });
  const face = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#8a929e'; x.fillRect(0, 0, w, h); x.fillStyle = '#1e2228'; for (let i = 0; i < 9; i++) x.fillRect(w * 0.14, h * (0.22 + i * 0.07), w * 0.66, 4); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0, 0, w, h * 0.12); txt(x, '6', 40, w * 0.86, h * 0.72, '#2a2e36'); });
  const fp = k.mesh(new T.PlaneGeometry(L * 0.9, Hh * 0.8), printed(T, face, { rough: 0.25, m: { metalness: 0.6 } }), 0.004, -0.002, 0.0095, { ink: 'none', cast: false }); fp.userData.noCheck = true;
  k.cyl(0.0085, 0.0075, 0.06, m, -L / 2 + 0.006, Hh / 2 + 0.012, -0.002, { rot: [0, 0, 0.2], seg: 12 });
  g.userData = { len: L, top: new T.Vector3(-L / 2 + 0.0, Hh / 2 + 0.04, 0) }; return g; }
export function scoopHandle(T, o = {}) { const g = new T.Group(); g.name = o.name || 'scoopHandle'; const k = makeKit(T, g), alu = std(T, '#c8ccd4', { roughness: 0.32, metalness: 0.75 }), grip = std(T, '#22222a', { roughness: 0.8 }), Lh = o.len ?? 0.78;
  k.cyl(0.016, 0.016, 0.17, grip, 0, -0.085, 0, { seg: 14 }); for (let i = 0; i < 5; i++) k.cyl(0.0175, 0.0175, 0.008, grip, 0, -0.02 - i * 0.032, 0, { seg: 14 });
  k.cyl(0.011, 0.011, Lh - 0.17, alu, 0, -0.17 - (Lh - 0.17) / 2, 0, { seg: 12 }); k.cyl(0.015, 0.015, 0.03, alu, 0, -0.42, 0, { seg: 12 }); k.cyl(0.016, 0.014, 0.05, alu, 0, -Lh + 0.02, 0, { seg: 12 });
  g.userData = { grip: new T.Vector3(0, -0.07, 0), grip2: new T.Vector3(0, -0.24, 0), socket: new T.Vector3(0, -Lh, 0), len: Lh }; return g; }
export function club(T) { const g = scoopHandle(T, { name: 'club' }), h = clubHead(T), S = g.userData.socket; const hold = new T.Group(); g.add(hold); hold.add(h);
  h.rotation.set(0, 0, -0.2); h.position.set(h.userData.len / 2 - 0.004, -0.035, 0);   // hosel up into the socket, blade out toward +x
  hold.position.copy(S); g.userData.headObj = hold;
  g.userData.head = (on = 1) => { hold.visible = on > 0; hold.position.set(S.x, S.y - 0.06 * (1 - clamp(on)), S.z); };
  g.userData.tip = () => hold.localToWorld(new T.Vector3(0.075, -0.035, 0.01)); return g; }
export function scoopTool(T) { const g = scoopHandle(T, { name: 'scoopTool' }), k = makeKit(T, g), alu = std(T, '#b8bec8', { roughness: 0.35, metalness: 0.7 }), S = g.userData.socket;
  const pan = new T.Group(); pan.position.copy(S); g.add(pan); const pk = makeKit(T, pan);
  pk.box(0.1, 0.005, 0.08, alu, 0, -0.03, 0.03, { r: 0.002 }); pk.box(0.1, 0.035, 0.005, alu, 0, -0.012, -0.008, { r: 0.002 }); for (const s of [-1, 1]) pk.box(0.005, 0.03, 0.08, alu, s * 0.05, -0.016, 0.03, { r: 0.002 }); pk.cyl(0.012, 0.012, 0.04, alu, 0, -0.01, -0.005, { seg: 10 });
  g.userData.pan = pan; g.userData.scoopTip = new T.Vector3(0, S.y - 0.025, 0.04); return g; }
export function sock(T) { const g = new T.Group(); g.name = 'sock'; const L = 0.42, R0 = 0.05;
  const tex = canvasTex(T, 256, 512, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 3, h); for (const [y, c] of [[0.92, RED], [0.87, BLUE], [0.82, RED]]) { x.fillStyle = c; x.fillRect(0, h * y, w, h * 0.03); } x.fillStyle = 'rgba(180,170,150,.35)'; x.fillRect(0, 0, w, h * 0.1); });
  const prof = (fill) => { const P = []; const n = 22; for (let i = 0; i <= n; i++) { const v = i / n, y = -v * L; let r = R0 * (1 + 0.04 * Math.sin(v * 9)); if (v > 0.35) r *= 1 + 0.35 * fill * Math.sin(clamp((v - 0.35) / 0.6) * PI); if (v > 0.9) r *= Math.sqrt(Math.max(0, 1 - ((v - 0.9) / 0.1) ** 2)) * 0.98 + 0.02; P.push(new T.Vector2(Math.max(0.003, r), y)); } return P; };
  const outer = new T.Mesh(new T.LatheGeometry(prof(0), 24), std(T, '#ffffff', { map: tex, roughness: 0.95, side: T.DoubleSide })); outer.castShadow = true; g.add(outer);
  const cuff = new T.Mesh(new T.TorusGeometry(R0 * 1.02, 0.006, 6, 24), std(T, '#f6f4ee', { roughness: 0.95 })); cuff.rotation.x = PI / 2; g.add(cuff);
  const geo0 = outer.geometry; let fill0 = 0;
  g.userData = { mouth: new T.Vector3(0, 0, 0), len: L, r: R0, inner: (k) => new T.Vector3(0, -clamp(k) * L * 0.86 - 0.01, 0),
    set({ fill = 0, sway = 0 } = {}) { if (Math.abs(fill - fill0) > 1e-3) { fill0 = fill; const ng = new T.LatheGeometry(prof(fill), 24); outer.geometry.dispose(); outer.geometry = ng; } outer.rotation.z = sway; } };
  void geo0; return g; }
export function golfBall(T) { const tex = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,120,130,.28)'; for (let j = 0; j < 10; j++) for (let i = 0; i < 22; i++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * w / 22, (j + 0.5) * h / 10, 3.2, 0, TAU); x.fill(); } });
  const m = new T.Mesh(new T.SphereGeometry(0.027, 20, 14), std(T, '#ffffff', { map: tex, roughness: 0.4 })); m.castShadow = true; const g = new T.Group(); g.name = 'golfBall'; g.add(m); g.userData.r = 0.027; return g; }
export function putter(T) { const g = new T.Group(); g.name = 'putter'; const k = makeKit(T, g), m = CHROME(T), grip = std(T, '#2a1a12', { roughness: 0.8 });
  k.cyl(0.015, 0.013, 0.24, grip, 0, -0.12, 0, { seg: 12 }); k.cyl(0.008, 0.008, 0.64, m, 0, -0.24 - 0.32, 0, { seg: 10 }); k.box(0.12, 0.03, 0.03, std(T, '#9aa0a8', { roughness: 0.3, metalness: 0.8 }), 0.04, -0.875, 0, { r: 0.006 });
  g.userData = { grip: new T.Vector3(0, -0.05, 0), grip2: new T.Vector3(0, -0.2, 0), face: new T.Vector3(0.04, -0.875, 0.016) }; return g; }
export function cash(T) { const g = new T.Group(); g.name = 'cash'; const tex = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#cfe0c0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a6a3a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); txt(x, '$1', 54, w * 0.2, h / 2, '#2a5a2a'); txt(x, '$1', 54, w * 0.8, h / 2, '#2a5a2a'); x.fillStyle = '#8ab07a'; x.beginPath(); x.ellipse(w / 2, h / 2, 34, 40, 0, 0, TAU); x.fill(); });
  for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.BoxGeometry(0.2, 0.002, 0.09), [0, 1, 2, 3, 4, 5].map(f => f === 2 ? std(T, '#ffffff', { map: tex, roughness: 0.8 }) : std(T, '#b8d0a8', { roughness: 0.8 }))); m.position.set(i * 0.012, i * 0.003, i * 0.008); m.rotation.y = (i - 1) * 0.12; m.castShadow = true; g.add(m); }
  g.userData.grip = new T.Vector3(-0.06, 0.004, 0); return g; }
export function pen(T) { const g = new T.Group(); g.name = 'pen'; const k = makeKit(T, g); k.cyl(0.007, 0.007, 0.16, CHROME(T), 0, 0, 0, { rot: [0, 0, PI / 2], seg: 10 }); k.cyl(0.0075, 0.0075, 0.04, std(T, '#1a1a22'), 0.06, 0, 0, { rot: [0, 0, PI / 2], seg: 10 }); k.box(0.05, 0.004, 0.003, CHROME(T), 0.04, 0.009, 0, { r: 0.001 }); return g; }
export function rock(T, seed = 1) { const r = K.rng(seed), geo = new T.IcosahedronGeometry(0.045, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const s = 0.75 + 0.45 * r(); p.setXYZ(i, p.getX(i) * s * 1.2, p.getY(i) * s * 0.75, p.getZ(i) * s); } geo.computeVertexNormals();
  const m = new T.Mesh(geo, std(T, ['#7a7874', '#8a8680', '#6a6864'][seed % 3], { roughness: 0.95, flatShading: true })); m.castShadow = true; const g = new T.Group(); g.name = 'rock'; g.add(m); return g; }
export function checklist(T) { const g = new T.Group(); g.name = 'checklist'; const k = makeKit(T, g), W = 1.3, H = 0.95, cv = document.createElement('canvas'); cv.width = 768; cv.height = 560; const x = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const ITEMS = ['CAMERA', 'SAMPLE BAGS', 'MAP', 'TONGS', 'FLASHLIGHT', 'PEN'];
  k.box(W + 0.06, H + 0.06, 0.03, std(T, '#6a4a2a', { roughness: 0.6 }), 0, 0, -0.016, { r: 0.008 }); const face = plane(k, T, W, H, new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0, 0.001); face.userData.noCheck = true;
  let key = ''; const draw = (ticks) => { const kk = ticks.toFixed(2); if (kk === key) return; key = kk; x.fillStyle = '#f6f2e4'; x.fillRect(0, 0, 768, 560); x.fillStyle = '#1f3a6a'; x.fillRect(0, 0, 768, 92); txt(x, 'EVERY GRAM COUNTS', 54, 384, 48, '#ffffff');
    ITEMS.forEach((s, i) => { const y = 130 + i * 70; x.strokeStyle = INK; x.lineWidth = 5; x.strokeRect(40, y - 24, 46, 46); txt(x, s, 38, 112, y, '#2a2a30', { align: 'left' }); txt(x, ['1.9 KG', '0.4 KG', '0.1 KG', '0.6 KG', '0.3 KG', '12 G'][i], 34, 720, y, '#5a5a62', { align: 'right' });
      const f = clamp(ticks - i); if (f > 0) { x.strokeStyle = '#c8261c'; x.lineWidth = 9; x.beginPath(); x.moveTo(44, y); const a = clamp(f * 2), b = clamp(f * 2 - 1); x.lineTo(44 + 18 * a, y + 18 * a); if (b > 0) x.lineTo(62 + 40 * b, y + 18 - 52 * b); x.stroke(); } }); tex.needsUpdate = true; };
  draw(0); g.userData = { set({ ticks = 0 } = {}) { draw(ticks); }, W, H }; return g; }
export function scale(T) { const g = new T.Group(); g.name = 'scale'; const k = makeKit(T, g), body = std(T, '#5a7a8a', { roughness: 0.45, metalness: 0.2 }), chrome = CHROME(T), dark = std(T, '#22222a');
  k.box(0.5, 0.06, 0.4, body, 0, 0.03, 0, { r: 0.015 }); k.box(0.1, 0.18, 0.08, body, 0, 0.15, -0.12, { r: 0.01 }); k.box(0.46, 0.012, 0.36, chrome, 0, 0.29, 0, { r: 0.004 }); for (const s of [-1, 1]) k.box(0.46, 0.03, 0.01, chrome, 0, 0.305, s * 0.18, { r: 0.003 });
  // the dial: a drum standing at the back, facing +z
  const dial = k.group(0, 0.5, -0.14); k.cyl(0.17, 0.17, 0.07, body, 0, 0, 0, { p: dial, rot: [PI / 2, 0, 0], seg: 28 }); const face = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#f8f6ee'; x.beginPath(); x.arc(128, 128, 124, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 3;
    for (let i = 0; i <= 40; i++) { const a = -PI * 0.75 + i / 40 * PI * 1.5, r0 = i % 5 ? 100 : 88; x.beginPath(); x.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); x.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); x.stroke(); } txt(x, 'KG', 28, 128, 178, '#2a2a30'); for (let i = 0; i <= 4; i++) { const a = -PI * 0.75 + i / 4 * PI * 1.5; txt(x, String(i * 2), 22, 128 + Math.sin(a) * 70, 128 - Math.cos(a) * 70, '#2a2a30'); } });
  const fm = k.mesh(new T.CircleGeometry(0.15, 32), new T.MeshBasicMaterial({ map: face, toneMapped: false }), 0, 0, 0.036, { p: dial, ink: 'none', cast: false }); fm.userData.noCheck = true;
  k.mesh(new T.TorusGeometry(0.155, 0.01, 8, 32), chrome, 0, 0, 0.036, { p: dial, ink: 'none' });
  const needle = new T.Group(); needle.position.set(0, 0, 0.042); dial.add(needle); const nm = new T.Mesh(new T.BoxGeometry(0.008, 0.13, 0.004), basic(T, '#c8261c')); nm.position.y = 0.055; needle.add(nm); const hub = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.01, 12), dark); hub.rotation.x = PI / 2; needle.add(hub); mark(needle, { noCheck: true });
  g.userData = { trayY: 0.3, set({ kg = 0 } = {}) { needle.rotation.z = -(-PI * 0.75 + clamp(kg / 8) * PI * 1.5); } }; g.userData.set({ kg: 0 }); return g; }
export function tvCamera(T) { const g = new T.Group(); g.name = 'tvCamera'; const k = makeKit(T, g), grey = std(T, '#c8c8c4', { roughness: 0.5 }), dark = std(T, '#2a2a30', { roughness: 0.45 }), chrome = CHROME(T), gold = std(T, '#d8a83a', { roughness: 0.3, metalness: 0.8 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4, leg = k.cyl(0.012, 0.01, 1.2, chrome, Math.sin(a) * 0.22, 0.56, Math.cos(a) * 0.22, { seg: 8 }); leg.rotation.set(Math.cos(a) * 0.19, 0, -Math.sin(a) * 0.19); }
  k.cyl(0.03, 0.03, 0.08, dark, 0, 1.13, 0, { seg: 10 }); k.box(0.2, 0.15, 0.32, grey, 0, 1.25, 0, { r: 0.02 }); k.box(0.21, 0.03, 0.33, gold, 0, 1.33, 0, { r: 0.008 }); k.cyl(0.05, 0.055, 0.12, dark, 0, 1.25, 0.21, { rot: [PI / 2, 0, 0], seg: 18 }); k.cyl(0.045, 0.045, 0.01, std(T, '#3a5a8a', { roughness: 0.05, metalness: 0.5 }), 0, 1.25, 0.272, { rot: [PI / 2, 0, 0], seg: 18 }); k.cyl(0.006, 0.006, 0.6, chrome, 0.06, 1.0, -0.2, { rot: [0.9, 0, 0], seg: 6 });
  const tl = k.sph(0.012, basic(T, '#ff2a1a'), 0.07, 1.33, 0.16); ghost(tl);
  g.userData = { lens: new T.Vector3(0, 1.25, 0.27), tally(on) { tl.material.color.set(on ? '#ff2a1a' : '#4a1a16'); } }; return g; }

// ============================================================ SETS
const sky71 = (T, kind) => canvasTex(T, 2048, 640, (x, w, h) => { const r = K.rng(kind.length * 7 + 3), gr = x.createLinearGradient(0, 0, 0, h); if (kind === 'dawn') { gr.addColorStop(0, '#7a9ccc'); gr.addColorStop(0.55, '#f0c89a'); gr.addColorStop(0.75, '#ffe2b0'); } else { gr.addColorStop(0, '#5c96dc'); gr.addColorStop(0.7, '#cfe4f6'); } gr.addColorStop(1, '#eef4f8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(r() * w, 60 + r() * 160, 120 + r() * 120, 16 + r() * 10, 0, 0, TAU); x.fill(); }
  // flat land, low buildings, a big boxy assembly hall, a far white rocket with its tower
  x.fillStyle = '#9aa88a'; x.fillRect(0, h * 0.82, w, h * 0.18); x.fillStyle = '#7a8a6a'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * w, h * 0.83, 14 + r() * 22, PI, TAU); x.fill(); }
  x.fillStyle = '#c8ccd0'; x.fillRect(w * 0.12, h * 0.52, w * 0.12, h * 0.31); x.fillStyle = '#a8acb2'; x.fillRect(w * 0.12, h * 0.52, w * 0.12, 10); x.fillStyle = '#5a6a8a'; x.fillRect(w * 0.17, h * 0.6, w * 0.025, h * 0.23);
  for (let i = 0; i < 6; i++) { x.fillStyle = ['#d8d4cc', '#c4c8cc', '#e0dcd2'][i % 3]; x.fillRect(w * (0.3 + i * 0.07), h * (0.74 - (i % 2) * 0.03), w * 0.05, h * 0.1); }
  const rx = w * 0.72; x.fillStyle = '#b84a2a'; x.fillRect(rx - 64, h * 0.24, 30, h * 0.59); for (let y = h * 0.26; y < h * 0.82; y += 22) x.fillRect(rx - 76, y, 54, 4);
  x.fillStyle = '#f4f2ee'; x.fillRect(rx - 16, h * 0.3, 32, h * 0.53); x.fillStyle = '#1a1a1e'; for (const y of [0.5, 0.62, 0.74]) x.fillRect(rx - 16, h * y, 32, h * 0.02); x.fillRect(rx - 16, h * 0.78, 16, h * 0.05); x.fillStyle = '#f4f2ee'; x.beginPath(); x.moveTo(rx - 10, h * 0.3); x.lineTo(rx, h * 0.2); x.lineTo(rx + 10, h * 0.3); x.fill(); x.fillRect(rx - 1.5, h * 0.12, 3, h * 0.09); });
export async function office71(T, A) { const g = new T.Group(); g.name = 'office71'; const k = makeKit(T, g), X0 = -5, X1 = 5, Z0 = -4, Z1 = 4.5, HH = 3.0;
  const F = floorTex(T, '#7a5236', 21, { n: 16000, s: 2 }), carpet = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.95 }); F.map.repeat.set(5, 4); F.normalMap.repeat.set(5, 4);
  const PT = panelTex(T, '#8a5a36', 5); PT.wrapS = T.RepeatWrapping; PT.repeat.set(3, 1); const wood = std(T, '#ffffff', { map: PT, roughness: 0.55 }), plaster = std(T, '#e8dcc4', { roughness: 0.85 }), trim = std(T, '#5a3a22', { roughness: 0.5 }), steel = std(T, '#6a7480', { roughness: 0.45, metalness: 0.4 }),
    green = std(T, '#3a7a3a', { roughness: 0.95 }), dark = std(T, '#2a2622', { roughness: 0.5 }), cream = std(T, '#efe6d2', { roughness: 0.6 }), brass = std(T, '#c8a050', { roughness: 0.3, metalness: 0.8 }), leather = std(T, '#5a2a1a', { roughness: 0.55 }), chrome = CHROME(T), red = std(T, RED, { roughness: 0.6 }), blue = std(T, '#1f3a6a', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 3, carpet, 0, -0.05, (Z0 + Z1) / 2 + 1.5, { r: 0, cast: false });
  // back wall with the window opening (x -2.6..2.6, y 0.95..2.55), panelling to dado height everywhere, plaster above
  const WX = 2.6, WY = [0.95, 2.55];
  k.box(X1 - WX, HH, 0.16, plaster, (X1 + WX) / 2, HH / 2, Z0 - 0.08, { r: 0, cast: false }); k.box(X1 - WX, HH, 0.16, plaster, -(X1 + WX) / 2, HH / 2, Z0 - 0.08, { r: 0, cast: false }); k.box(2 * WX, WY[0], 0.16, plaster, 0, WY[0] / 2, Z0 - 0.08, { r: 0, cast: false }); k.box(2 * WX, HH - WY[1], 0.16, plaster, 0, (HH + WY[1]) / 2, Z0 - 0.08, { r: 0, cast: false });
  for (const [w, x] of [[X1 - WX, (X1 + WX) / 2], [X1 - WX, -(X1 + WX) / 2], [2 * WX, 0]]) k.box(w, x === 0 ? WY[0] : 1.9, 0.03, wood, x, (x === 0 ? WY[0] : 1.9) / 2, Z0 + 0.015, { r: 0, cast: false });
  for (const sx of [-1, 1]) k.box(0.12, WY[1] - WY[0] + 0.1, 0.12, trim, sx * WX, (WY[0] + WY[1]) / 2, Z0 + 0.02, { r: 0.01, cast: false }); k.box(2 * WX + 0.2, 0.1, 0.22, trim, 0, WY[0], Z0 + 0.06, { r: 0.01, cast: false }); k.box(2 * WX + 0.2, 0.1, 0.12, trim, 0, WY[1], Z0 + 0.02, { r: 0.01, cast: false });
  for (let i = 1; i < 4; i++) k.box(0.05, WY[1] - WY[0], 0.05, trim, -WX + i * WX / 2, (WY[0] + WY[1]) / 2, Z0 - 0.02, { r: 0.005, cast: false });
  const VT = sky71(T, 'day'), view = new T.Mesh(new T.PlaneGeometry(14, 4.4), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.position.set(0, 1.6, Z0 - 2.6); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  // venetian blinds in the top third of the window (slats tilt with update)
  const slats = []; for (let i = 0; i < 9; i++) { const s = k.box(2 * WX - 0.1, 0.004, 0.05, cream, 0, WY[1] - 0.06 - i * 0.055, Z0 + 0.05, { r: 0, cast: true }); slats.push(s); } k.box(2 * WX, 0.06, 0.08, cream, 0, WY[1] - 0.02, Z0 + 0.06, { r: 0.01, cast: false });
  // side walls (no shadows), panelled to 1.9 m, a ceiling with lamp panels
  for (const sx of [X0, X1]) { k.box(0.16, HH, Z1 - Z0 + 3, plaster, sx + Math.sign(sx) * 0.08, HH / 2, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.03, 1.9, Z1 - Z0 + 3, wood, sx - Math.sign(sx) * 0.015, 0.95, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.06, 0.06, Z1 - Z0 + 3, trim, sx - Math.sign(sx) * 0.03, 1.92, (Z0 + Z1 + 3) / 2, { r: 0.01, cast: false }); }
  k.box(X1 - X0, 0.08, Z1 - Z0 + 3, std(T, '#f0ece2', { roughness: 0.9 }), 0, HH + 0.04, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  for (const [x, z] of [[-2.4, -2.2], [2.4, -2.2], [-2.4, 1.0], [2.4, 1.0]]) lampPanel(T, k, x, HH - 0.08, z, 1.2, 0.5);
  // the desk (model or a metal desk by hand), chair, things on it
  const DK = new T.Vector3(0, 0.79, -2.3);
  { const dm = A ? await A.loadModel('office_desk').catch(() => null) : null;
    if (dm) { dm.position.set(DK.x, 0, DK.z); dm.rotation.y = PI; g.add(dm); }   // the model's drawers face -z: turn it so the visitor side (+z) has the plain front
    else { k.box(1.9, 0.04, 0.9, steel, DK.x, 0.77, DK.z, { r: 0.01 }); k.box(1.86, 0.7, 0.04, steel, DK.x, 0.4, DK.z + 0.42, { r: 0.01 }); for (const sx of [-0.78, 0.78]) k.box(0.36, 0.72, 0.84, steel, DK.x + sx, 0.37, DK.z, { r: 0.01 }); }
    const top = DK.y; k.box(1.8, 0.012, 0.8, std(T, '#3a5a3a', { roughness: 0.7 }), DK.x, top + 0.006, DK.z, { r: 0.003, cast: false });
    // name plate, phone, in-tray with papers, a model rocket on a stand, a pen set, an ashtray
    const np = board(T, 256, 64, '#3a2a1a', [['DIRECTOR', 34, 34, '#e8c870']]); k.box(0.3, 0.07, 0.03, std(T, '#3a2a1a'), DK.x + 0.15, top + 0.04, DK.z + 0.32, { r: 0.005, rot: [-0.25, 0, 0] }); plane(k, T, 0.28, 0.06, printed(T, np), DK.x + 0.15, top + 0.043, DK.z + 0.337, 0, { rx: -0.25 });
    const ph = k.group(DK.x - 0.62, top + 0.012, DK.z - 0.05, 0.3); k.box(0.2, 0.07, 0.22, dark, 0, 0.035, 0, { p: ph, r: 0.02 }); k.box(0.22, 0.04, 0.06, dark, 0, 0.09, -0.04, { p: ph, r: 0.02 }); k.cyl(0.035, 0.035, 0.01, cream, 0, 0.072, 0.04, { p: ph, rot: [0.4, 0, 0] });
    const tr = k.group(DK.x + 0.6, top + 0.012, DK.z - 0.1, -0.15); k.box(0.34, 0.05, 0.26, brass, 0, 0.025, 0, { p: tr, r: 0.005 }); for (let i = 0; i < 4; i++) k.box(0.3, 0.004, 0.22, cream, 0.01 * i, 0.03 + i * 0.006, 0.005 * i, { p: tr, r: 0 });
    const mr = k.group(DK.x - 0.25, top + 0.012, DK.z - 0.28, 0); k.cyl(0.05, 0.06, 0.02, dark, 0, 0.01, 0, { p: mr }); k.cyl(0.004, 0.004, 0.08, chrome, 0, 0.06, 0, { p: mr }); k.cyl(0.018, 0.018, 0.34, cream, 0, 0.28, 0, { p: mr, seg: 12 }); k.cyl(0.0, 0.018, 0.08, cream, 0, 0.49, 0, { p: mr, seg: 12 }); for (const y of [0.18, 0.28]) k.cyl(0.0185, 0.0185, 0.012, dark, 0, y, 0, { p: mr, seg: 12 });
    k.cyl(0.06, 0.05, 0.025, std(T, '#6a8a9a', { roughness: 0.2, metalness: 0.3 }), DK.x + 0.3, top + 0.025, DK.z - 0.25, { seg: 16 });
    // the boss's chair behind
    const ch = k.group(DK.x - 0.85, 0, DK.z - 1.0, 0.5); k.box(0.56, 0.1, 0.52, leather, 0, 0.48, 0, { p: ch, r: 0.04 }); k.box(0.56, 0.7, 0.1, leather, 0, 0.92, -0.24, { p: ch, r: 0.05 }); k.cyl(0.03, 0.03, 0.4, chrome, 0, 0.24, 0, { p: ch }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.box(0.3, 0.03, 0.04, chrome, Math.sin(a) * 0.14, 0.04, Math.cos(a) * 0.14, { p: ch, rot: [0, a + PI / 2, 0], r: 0.008 }); } }
  // visitor chairs in front of the desk (kept to the sides so people stand there)
  for (const sx of [-1.3, 1.35]) { const ch = k.group(sx, 0, DK.z + 1.25, sx < 0 ? 0.5 : -0.5); k.box(0.5, 0.08, 0.48, leather, 0, 0.45, 0, { p: ch, r: 0.03 }); k.box(0.5, 0.45, 0.07, leather, 0, 0.72, -0.22, { p: ch, r: 0.03 }); for (const a of [-0.22, 0.22]) for (const b of [-0.2, 0.2]) k.cyl(0.015, 0.015, 0.42, chrome, a, 0.21, b, { p: ch, seg: 8 }); }
  // bookshelves (right wall), filing cabinets, a flag on a pole, framed rocket pictures, a clock, a coat stand, a plant
  { const x = X1 - 0.22; for (let j = 0; j < 5; j++) k.box(0.4, 0.03, 2.4, trim, x, 0.3 + j * 0.42, -1.4, { r: 0.004 }); k.box(0.4, 2.1, 0.04, trim, x, 1.05, -2.6, { r: 0.004 }); k.box(0.4, 2.1, 0.04, trim, x, 1.05, -0.2, { r: 0.004 });
    const r = K.rng(11); for (let j = 0; j < 4; j++) { let z = -2.55; while (z < -0.3) { const w = 0.03 + r() * 0.05, h = 0.26 + r() * 0.1; k.box(0.24, h, w, [red, blue, std(T, '#3a5a3a'), cream, std(T, '#8a6a3a')][Math.floor(r() * 5)], x + 0.02, 0.32 + j * 0.42 + h / 2, z + w / 2, { r: 0.003, cast: false }); z += w + 0.004; if (r() < 0.08) z += 0.15; } } }
  for (let i = 0; i < 2; i++) { const fx = X0 + 0.35, fz = -3.3 + i * 0.52; k.box(0.5, 1.32, 0.5, std(T, '#7a8a7a', { roughness: 0.45, metalness: 0.2 }), fx, 0.66, fz, { r: 0.01 }); for (let j = 0; j < 4; j++) { k.box(0.02, 0.28, 0.44, std(T, '#6a7a6a', { roughness: 0.45 }), fx + 0.255, 0.18 + j * 0.32, fz, { r: 0.004 }); k.box(0.02, 0.03, 0.12, chrome, fx + 0.27, 0.26 + j * 0.32, fz, { r: 0.004 }); } }
  { const fp = k.group(X1 - 0.6, 0, Z0 + 0.6); k.cyl(0.02, 0.02, 2.3, brass, 0, 1.15, 0, { p: fp }); k.cyl(0.15, 0.18, 0.05, brass, 0, 0.025, 0, { p: fp }); k.sph(0.04, brass, 0, 2.33, 0, { p: fp });
    const flagT = canvasTex(T, 380, 200, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f2ee' : '#b8261c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#1f3a6a'; x.fillRect(0, 0, w * 0.4, h * 7 / 13); x.fillStyle = '#f4f2ee'; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(12 + i * 24, 10 + j * 20, 3.5, 0, TAU); x.fill(); } });
    const fl = new T.Mesh(new T.PlaneGeometry(0.75, 0.5, 12, 4), std(T, '#ffffff', { map: flagT, roughness: 0.8, side: T.DoubleSide })); const P = fl.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getX(i) + 0.375) / 0.75; P.setZ(i, Math.sin(u * 5) * 0.05 * u); P.setY(i, P.getY(i) - u * u * 0.25); } fl.geometry.computeVertexNormals(); fl.position.set(-0.39, 1.85, 0); fl.rotation.y = -0.5; fl.castShadow = true; fp.add(fl); }
  const pic = (x, z, ry, kind) => { const t = canvasTex(T, 256, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, kind ? '#1a2a5a' : '#7aa8dc'); gr.addColorStop(1, kind ? '#3a4a7a' : '#e8d8c0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f2ee'; c.fillRect(w / 2 - 14, h * 0.2, 28, h * 0.6); c.fillStyle = '#1a1a1e'; c.fillRect(w / 2 - 14, h * 0.5, 28, 8); c.beginPath(); c.moveTo(w / 2 - 14, h * 0.2); c.lineTo(w / 2, h * 0.1); c.lineTo(w / 2 + 14, h * 0.2); c.fillStyle = '#f4f2ee'; c.fill(); c.fillStyle = 'rgba(255,200,120,.8)'; c.beginPath(); c.ellipse(w / 2, h * 0.86, 40, 18, 0, 0, TAU); c.fill(); });
    const f = k.group(x, 1.55, z, ry); k.box(0.46, 0.56, 0.03, trim, 0, 0, 0, { p: f, r: 0.006, cast: false }); plane(k, T, 0.38, 0.48, printed(T, t), 0, 0, 0.017, 0, { p: f }); };
  pic(-3.4, Z0 + 0.03, 0, 0); pic(3.6, Z0 + 0.03, 0, 1); pic(X0 + 0.03, -0.6, PI / 2, 1); pic(X0 + 0.03, 0.4, PI / 2, 0);
  { const cl = k.group(-3.6, 2.45, Z0 + 0.04); k.cyl(0.17, 0.17, 0.04, cream, 0, 0, 0, { p: cl, rot: [PI / 2, 0, 0], seg: 24 }); k.mesh(new T.TorusGeometry(0.17, 0.015, 6, 24), brass, 0, 0, 0.02, { p: cl, ink: 'none' }); k.box(0.012, 0.12, 0.005, dark, 0.02, 0.04, 0.025, { p: cl, rot: [0, 0, -0.4], r: 0 }); k.box(0.01, 0.08, 0.005, dark, -0.02, 0.02, 0.025, { p: cl, rot: [0, 0, 1.1], r: 0 }); }
  { const pl = A ? await A.loadModel('potted_plant').catch(() => null) : null; if (pl) { pl.position.set(X0 + 0.5, 0, 2.6); g.add(pl); } }
  { const st = k.group(X1 - 0.5, 0, 2.0); k.cyl(0.025, 0.025, 1.8, trim, 0, 0.9, 0, { p: st }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.box(0.4, 0.03, 0.04, trim, Math.sin(a) * 0.16, 0.03, Math.cos(a) * 0.16, { p: st, rot: [0, a + PI / 2, 0], r: 0.008 }); k.box(0.16, 0.025, 0.025, trim, Math.sin(a) * 0.08, 1.7, Math.cos(a) * 0.08, { p: st, rot: [0, a + PI / 2, -0.5], r: 0.006 }); }
    k.box(0.36, 0.5, 0.12, std(T, '#3a4a6a', { roughness: 0.9 }), 0.12, 1.42, 0.04, { p: st, r: 0.05 }); }
  // the putting strip on the carpet (Shepard's practice), its hole and flag pin
  const PZ = 1.7, PX = [-4.2, -0.9]; k.box(PX[1] - PX[0] + 0.3, 0.012, 0.5, green, (PX[0] + PX[1]) / 2, 0.006, PZ, { r: 0.004, cast: false });
  const CUP = new T.Vector3(PX[1] - 0.25, 0.012, PZ); { const h = k.cyl(0.05, 0.05, 0.004, basic(T, '#0e0e10'), CUP.x, 0.0135, CUP.z, { seg: 24, cast: false }); h.userData.noCheck = true; const pin = k.cyl(0.004, 0.004, 0.42, chrome, CUP.x, 0.22, CUP.z - 0.02, { seg: 6 }); pin.userData.noCheck = true;
    const fg = k.mesh(new T.PlaneGeometry(0.12, 0.08), std(T, RED, { side: T.DoubleSide }), CUP.x + 0.06, 0.39, CUP.z - 0.02, { ink: 'none' }); fg.userData.noCheck = true; }
  // a golf bag in the corner by the putting strip (his own clubs)
  { const gb = A ? await A.loadModel('golf_bag').catch(() => null) : null; if (gb) { gb.position.set(-4.5, 0, 2.6); gb.rotation.y = 0.6; g.add(gb); } }
  const marks = { desk: DK.clone(), boss: new T.Vector3(DK.x, 0, DK.z - 0.92), visitor: new T.Vector3(DK.x + 0.15, 0, DK.z + 0.85), puttFrom: new T.Vector3(PX[0] + 0.55, 0.012 + 0.027, PZ), cup: CUP.clone(), putter: new T.Vector3(PX[0] + 0.3, 0, PZ - 0.45), window: new T.Vector3(0, 1.75, Z0) };
  const update = (t, s = {}) => { const b = typeof s.blinds === 'function' ? s.blinds(t) : (s.blinds ?? 0.6); slats.forEach(q => { q.rotation.x = lerp(1.3, 0.15, b); }); };
  return done(g, { kind: 'office71', indoors: true, bg: new T.Color('#2a1e18'), view, update, marks, floorY: 0, classes: { wood: [wood, trim, leather], wall: [plaster], metal: [steel, chrome, brass], cloth: [carpet, green], paint: [dark, cream, red, blue] }, mirror: [] }); }

export async function shop71(T, A) { const g = new T.Group(); g.name = 'shop71'; const k = makeKit(T, g), X0 = -4, X1 = 4, Z0 = -3.5, Z1 = 3.5, HH = 2.9;
  const F = K.planks(T, { base: '#b08050', n: 10, seed: 9, nails: false }), floorM = std(T, '#ffffff', { map: F.map || F, roughness: 0.5 }); if (F.map) F.map.repeat.set(3, 3);
  const wall = std(T, '#e8e0c8', { roughness: 0.85 }), greenW = std(T, '#2f5a3a', { roughness: 0.8 }), wood = std(T, '#9a6a3a', { roughness: 0.55 }), dark = std(T, '#2a2622', { roughness: 0.5 }), steel = std(T, '#5a6470', { roughness: 0.4, metalness: 0.5 }), chrome = CHROME(T), peg = std(T, '#c8a878', { roughness: 0.8 }), red = std(T, RED, { roughness: 0.5 }), cream = std(T, '#f4efe0', { roughness: 0.6 }), vice = std(T, '#3a5a8a', { roughness: 0.45, metalness: 0.3 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 3, floorM, 0, -0.05, (Z0 + Z1) / 2 + 1.5, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.16, wall, 0, HH / 2, Z0 - 0.08, { r: 0, cast: false }); k.box(X1 - X0, 1.0, 0.03, greenW, 0, 0.5, Z0 + 0.015, { r: 0, cast: false });
  k.box(0.16, HH, Z1 - Z0 + 3, wall, X0 - 0.08, HH / 2, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.03, 1.0, Z1 - Z0 + 3, greenW, X0 + 0.015, 0.5, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  // +x wall with a window (z -1.8..0.6, y 1.0..2.3)
  const WZ = [-1.8, 0.6], WY = [1.0, 2.3]; k.box(0.16, HH, WZ[0] - Z0, wall, X1 + 0.08, HH / 2, (Z0 + WZ[0]) / 2, { r: 0, cast: false }); k.box(0.16, HH, Z1 + 3 - WZ[1], wall, X1 + 0.08, HH / 2, (WZ[1] + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.16, WY[0], WZ[1] - WZ[0], wall, X1 + 0.08, WY[0] / 2, (WZ[0] + WZ[1]) / 2, { r: 0, cast: false }); k.box(0.16, HH - WY[1], WZ[1] - WZ[0], wall, X1 + 0.08, (HH + WY[1]) / 2, (WZ[0] + WZ[1]) / 2, { r: 0, cast: false });
  for (const z of WZ) k.box(0.1, WY[1] - WY[0], 0.08, wood, X1 - 0.02, (WY[0] + WY[1]) / 2, z, { r: 0.01, cast: false }); k.box(0.24, 0.06, WZ[1] - WZ[0] + 0.1, wood, X1 - 0.06, WY[0], (WZ[0] + WZ[1]) / 2, { r: 0.01, cast: false }); k.box(0.06, 0.05, WZ[1] - WZ[0], wood, X1 - 0.02, (WY[0] + WY[1]) / 2, (WZ[0] + WZ[1]) / 2, { r: 0.005, cast: false });
  const VT = sky71(T, 'day'), view = new T.Mesh(new T.PlaneGeometry(10, 3.2), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = -PI / 2; view.position.set(X1 + 1.8, 1.6, -0.6); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.08, Z1 - Z0 + 3, std(T, '#f0ece2', { roughness: 0.9 }), 0, HH + 0.04, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  // the workbench island (pro behind it, facing +z)
  const BN = new T.Vector3(0, 0.92, -0.9); { k.box(2.4, 0.07, 0.8, wood, BN.x, 0.885, BN.z, { r: 0.01 }); for (const sx of [-1.12, 1.12]) for (const sz of [-0.34, 0.34]) k.box(0.07, 0.85, 0.07, wood, BN.x + sx, 0.425, BN.z + sz, { r: 0.006 }); k.box(2.3, 0.04, 0.7, wood, BN.x, 0.2, BN.z, { r: 0.006 });
    // a box of club heads and a can on the low shelf, a rag, scattered heads and screws on top
    k.box(0.4, 0.18, 0.3, std(T, '#b8945a', { roughness: 0.9 }), BN.x - 0.7, 0.31, BN.z, { r: 0.01 }); k.cyl(0.07, 0.07, 0.16, red, BN.x + 0.6, 0.3, BN.z + 0.1, { seg: 14 }); k.box(0.24, 0.01, 0.18, std(T, '#c8b89a', { roughness: 1 }), BN.x + 0.85, 0.925, BN.z + 0.18, { r: 0.004, rot: [0, 0.4, 0], cast: false });
    for (let i = 0; i < 3; i++) { const h = clubHead(T); h.position.set(BN.x - 0.95 + i * 0.16, 0.925, BN.z - 0.22 + (i % 2) * 0.06); h.rotation.set(-PI / 2, 0, 0.3 * i); h.scale.setScalar(0.95); g.add(h); }
    for (let i = 0; i < 6; i++) k.cyl(0.004, 0.004, 0.025, chrome, BN.x - 0.3 + i * 0.03, 0.93, BN.z + 0.25 - (i % 2) * 0.02, { rot: [PI / 2, 0, 0.3 * i], seg: 6 }); }
  const VC = new T.Vector3(BN.x + 0.35, BN.y + 0.12, BN.z + 0.12); { const vg = k.group(VC.x, BN.y, VC.z); k.box(0.2, 0.06, 0.16, vice, 0, 0.03, 0, { p: vg, r: 0.01 }); k.box(0.06, 0.12, 0.12, vice, -0.07, 0.11, 0, { p: vg, r: 0.008 }); k.box(0.06, 0.12, 0.12, vice, 0.07, 0.11, 0, { p: vg, r: 0.008 }); k.cyl(0.01, 0.01, 0.26, chrome, 0.16, 0.12, 0, { p: vg, rot: [0, 0, PI / 2], seg: 8 }); k.sph(0.016, chrome, 0.29, 0.12, 0, { p: vg }); }
  const TRAY = new T.Vector3(BN.x - 0.55, BN.y + 0.005, BN.z + 0.12); { const tg = k.group(TRAY.x, TRAY.y, TRAY.z); k.box(0.36, 0.02, 0.26, steel, 0, 0.01, 0, { p: tg, r: 0.004 }); for (const [w, d, x, z] of [[0.36, 0.01, 0, 0.13], [0.36, 0.01, 0, -0.13], [0.01, 0.26, 0.18, 0], [0.01, 0.26, -0.18, 0]]) k.box(w, 0.05, d, steel, x, 0.035, z, { p: tg, r: 0.002 });
    for (let i = 0; i < 6; i++) { const r = rock(T, i + 2); r.position.set(-0.12 + (i % 3) * 0.12, 0.04, -0.06 + Math.floor(i / 3) * 0.11); r.scale.setScalar(0.7); tg.add(r); } const lb = board(T, 256, 64, '#f4efe0', [['ROCK SAMPLES', 32, 28, '#2a2a30']]); plane(k, T, 0.3, 0.07, printed(T, lb), 0, 0.04, 0.136, 0, { p: tg }); }
  // pendant lamp over the bench
  { const lg = k.group(BN.x, HH, BN.z); k.cyl(0.005, 0.005, 0.9, dark, 0, -0.45, 0, { p: lg, seg: 6 }); k.cyl(0.08, 0.26, 0.18, std(T, '#2f5a3a', { roughness: 0.5, side: T.DoubleSide }), 0, -0.98, 0, { p: lg, open: true, seg: 20 }); const b = k.sph(0.06, basic(T, '#fff2cc'), 0, -1.02, 0, { p: lg }); ghost(b); }
  // back wall: pegboard with club heads, wrenches, grips; racks of irons; golf bags; a ball bin; the PRO SHOP board
  { const pegT = canvasTex(T, 512, 256, (c, w, h) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,24,10,.45)'; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) c.fillRect(i, j, 3, 3); });
    plane(k, T, 3.0, 1.3, printed(T, pegT), -0.6, 1.75, Z0 + 0.02); const r = K.rng(5);
    for (let i = 0; i < 8; i++) { const h = clubHead(T); h.position.set(-1.9 + i * 0.34, 2.15, Z0 + 0.06); h.rotation.set(0, 0, 0.25); g.add(h); k.cyl(0.004, 0.004, 0.06, chrome, -1.93 + i * 0.34, 2.2, Z0 + 0.04, { rot: [PI / 2, 0, 0], seg: 6 }); }
    for (let i = 0; i < 7; i++) k.box(0.025, 0.2 + r() * 0.12, 0.015, [chrome, red, dark, steel][i % 4], -1.8 + i * 0.4, 1.55, Z0 + 0.05, { r: 0.004, rot: [0, 0, (r() - 0.5) * 0.3] });
    for (let i = 0; i < 9; i++) k.cyl(0.016, 0.016, 0.24, dark, -1.9 + i * 0.3, 1.25, Z0 + 0.05, { seg: 10 }); }
  { const im = A ? await A.loadModel('golf_iron').catch(() => null) : null; const rackX = 2.2;
    k.box(1.4, 0.05, 0.3, wood, rackX, 1.0, Z0 + 0.2, { r: 0.006 }); k.box(1.4, 0.05, 0.3, wood, rackX, 0.3, Z0 + 0.2, { r: 0.006 });
    for (let i = 0; i < 9; i++) { const x = rackX - 0.6 + i * 0.15; if (im) { const c = im.clone(); c.rotation.set(0, 0, PI / 2 + 0.06); c.position.set(x, 0.66, Z0 + 0.2); g.add(c); } else { k.cyl(0.007, 0.007, 0.9, chrome, x, 0.7, Z0 + 0.2, { seg: 6 }); } } }
  { const gb = A ? await A.loadModel('golf_bag').catch(() => null) : null; if (gb) for (const [x, z, ry] of [[-3.4, -2.8, 0.4], [-2.9, -3.0, -0.2], [3.4, 1.8, -1.2]]) { const c = gb.clone(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); } }
  { const bx = k.group(-3.2, 0, 0.6); k.cyl(0.32, 0.28, 0.6, std(T, '#6a4a2a', { roughness: 0.7 }), 0, 0.3, 0, { p: bx, seg: 18 }); const r = K.rng(3); for (let i = 0; i < 40; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.26; const b = k.sph(0.025, cream, Math.cos(a) * d, 0.6 + r() * 0.04, Math.sin(a) * d, { p: bx }); b.castShadow = false; } }
  { const bt = board(T, 1024, 256, '#2f5a3a', [['PRO SHOP', 128, 120, '#f4e8c0']], { border: '#e8c060', bw: 14 }); plane(k, T, 2.4, 0.6, printed(T, bt), -0.6, 2.62, Z0 + 0.025); }
  { const ct = k.group(-2.9, 0, -1.0); k.box(1.0, 0.95, 0.6, wood, 0, 0.475, 0, { p: ct, r: 0.01 }); k.box(1.04, 0.04, 0.64, std(T, '#e8dcc0', { roughness: 0.3 }), 0, 0.97, 0, { p: ct, r: 0.008 }); k.box(0.34, 0.24, 0.3, dark, 0.15, 1.11, -0.05, { p: ct, r: 0.02 }); k.box(0.3, 0.1, 0.02, cream, 0.15, 1.2, 0.105, { p: ct, r: 0.004 });
    for (let i = 0; i < 4; i++) { const b = golfBall(T); b.position.set(-0.3 + i * 0.06, 1.017, 0.18); ct.add(b); } }
  const marks = { bench: BN.clone(), vice: VC.clone(), pro: new T.Vector3(BN.x + 0.05, 0, BN.z - 0.68), tray: TRAY.clone(), front: new T.Vector3(BN.x, 0, BN.z + 0.9) };
  return done(g, { kind: 'shop71', indoors: true, bg: new T.Color('#1e1a14'), view, marks, floorY: 0, classes: { wood: [floorM, wood, peg], wall: [wall, greenW], metal: [steel, chrome, vice], paint: [dark, red, cream] }, mirror: [floorM] }); }

export async function crew71(T, A) { const g = new T.Group(); g.name = 'crew71'; const k = makeKit(T, g), X0 = -6, X1 = 6, Z0 = -4, Z1 = 4, HH = 3.0;
  const F = floorTex(T, '#c8ccc4', 31, { tiles: 4 }), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: 0.3 }); F.map.repeat.set(6, 4); F.normalMap.repeat.set(6, 4);
  const wall = std(T, '#dfe6e0', { roughness: 0.8 }), dado = std(T, '#6a8a8a', { roughness: 0.6 }), locker = std(T, '#5a7a9a', { roughness: 0.45, metalness: 0.25 }), steel = std(T, '#6a7480', { roughness: 0.4, metalness: 0.5 }), chrome = CHROME(T), wood = std(T, '#a8784a', { roughness: 0.55 }), white = std(T, SUIT_W, { roughness: 0.8 }), dark = std(T, '#2a2a30', { roughness: 0.5 }), cream = std(T, '#f4efe0', { roughness: 0.6 }), red = std(T, RED, { roughness: 0.5 }), blue = std(T, BLUE, { roughness: 0.5 }), vinyl = std(T, '#3a5a7a', { roughness: 0.5 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 3, floorM, 0, -0.05, (Z0 + Z1) / 2 + 1.5, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.16, wall, 0, HH / 2, Z0 - 0.08, { r: 0, cast: false }); k.box(X1 - X0, 1.0, 0.03, dado, 0, 0.5, Z0 + 0.015, { r: 0, cast: false });
  // -x wall with a high window (z -2.5..0.5, y 1.8..2.7), +x wall plain
  const WZ = [-2.5, 0.5], WY = [1.8, 2.7]; k.box(0.16, HH, WZ[0] - Z0, wall, X0 - 0.08, HH / 2, (Z0 + WZ[0]) / 2, { r: 0, cast: false }); k.box(0.16, HH, Z1 + 3 - WZ[1], wall, X0 - 0.08, HH / 2, (WZ[1] + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.16, WY[0], WZ[1] - WZ[0], wall, X0 - 0.08, WY[0] / 2, (WZ[0] + WZ[1]) / 2, { r: 0, cast: false }); k.box(0.16, HH - WY[1], WZ[1] - WZ[0], wall, X0 - 0.08, (HH + WY[1]) / 2, (WZ[0] + WZ[1]) / 2, { r: 0, cast: false });
  k.box(0.03, 1.0, Z1 - Z0 + 3, dado, X0 + 0.015, 0.5, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); for (const z of WZ) k.box(0.1, WY[1] - WY[0], 0.08, steel, X0 + 0.02, (WY[0] + WY[1]) / 2, z, { r: 0.01, cast: false }); k.box(0.1, 0.05, WZ[1] - WZ[0], steel, X0 + 0.02, (WY[0] + WY[1]) / 2, (WZ[0] + WZ[1]) / 2, { r: 0.005, cast: false });
  const VT = sky71(T, 'day'), view = new T.Mesh(new T.PlaneGeometry(10, 3.2), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = PI / 2; view.position.set(X0 - 1.8, 2.0, -1.0); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(0.16, HH, Z1 - Z0 + 3, wall, X1 + 0.08, HH / 2, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.03, 1.0, Z1 - Z0 + 3, dado, X1 - 0.015, 0.5, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  k.box(X1 - X0, 0.08, Z1 - Z0 + 3, std(T, '#f0ece2', { roughness: 0.9 }), 0, HH + 0.04, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  for (const [x, z] of [[-3, -2], [3, -2], [-3, 1.2], [3, 1.2]]) lampPanel(T, k, x, HH - 0.08, z, 1.4, 0.3);
  // LEFT: lockers (6 along the back wall, the 3rd open with a suit hanging and a shelf), a bench, a recliner, the helmet shelf
  const LX = (i) => -5.3 + i * 0.62; let openDoor = null;
  for (let i = 0; i < 6; i++) { const x = LX(i), lg = k.group(x, 0, Z0 + 0.3); k.box(0.6, 1.95, 0.02, locker, 0, 1.0, -0.27, { p: lg, r: 0 }); for (const s of [-1, 1]) k.box(0.02, 1.95, 0.55, locker, s * 0.3, 1.0, 0, { p: lg, r: 0.002 }); k.box(0.6, 0.02, 0.55, locker, 0, 1.97, 0, { p: lg, r: 0.002 }); k.box(0.6, 0.1, 0.55, dark, 0, 0.05, 0, { p: lg, r: 0.002 });
    const name = board(T, 256, 64, '#f4efe0', [[['CDR', 'LMP', 'CMP', 'BACKUP', 'SPARE', 'SPARE'][i], 32, 30, '#2a2a30']]);
    if (i === 2) { const d = k.group(-0.3, 0, 0.275, -1.9, lg); k.box(0.58, 1.84, 0.02, locker, 0.29, 1.0, 0, { p: d, r: 0.004 }); openDoor = d; k.box(0.5, 0.02, 0.5, locker, 0, 1.6, -0.02, { p: lg, r: 0.002 }); k.cyl(0.008, 0.008, 0.5, chrome, 0, 1.75, -0.02, { p: lg, rot: [0, 0, PI / 2], seg: 6 });
      k.box(0.36, 0.7, 0.14, white, 0, 1.25, -0.05, { p: lg, r: 0.05 }); k.box(0.16, 0.05, 0.12, white, 0, 1.62, -0.04, { p: lg, r: 0.02 }); k.box(0.2, 0.12, 0.16, std(T, '#6a5a3a'), 0.1, 1.67, -0.05, { p: lg, r: 0.02 });
      plane(k, T, 0.2, 0.05, printed(T, name), 0.29, 1.82, 0.012, 0, { p: d }); }
    else { k.box(0.58, 1.84, 0.02, locker, 0, 1.0, 0.275, { p: lg, r: 0.004 }); for (let j = 0; j < 5; j++) k.box(0.3, 0.012, 0.005, dark, 0, 1.6 + j * 0.04, 0.287, { p: lg, r: 0 }); k.box(0.03, 0.12, 0.02, chrome, 0.22, 1.0, 0.29, { p: lg, r: 0.004 }); plane(k, T, 0.2, 0.05, printed(T, name), 0, 1.82, 0.287, 0, { p: lg }); } }
  const BEN = new T.Vector3(-3.6, 0.45, -2.4); k.box(2.6, 0.06, 0.4, wood, BEN.x, 0.42, BEN.z, { r: 0.01 }); for (const sx of [-1.1, 0, 1.1]) k.box(0.06, 0.4, 0.3, steel, BEN.x + sx, 0.2, BEN.z, { r: 0.004 });
  { const tw = k.box(0.5, 0.06, 0.3, cream, BEN.x - 0.8, 0.48, BEN.z, { r: 0.02, rot: [0, 0.2, 0] }); void tw; const sh = k.box(0.12, 0.12, 0.26, white, BEN.x + 0.9, 0.51, BEN.z, { r: 0.04 }); void sh; }
  { const lc = A ? await A.loadModel('lounge_chair').catch(() => null) : null; if (lc) { lc.position.set(-1.0, 0, -1.6); lc.rotation.y = -0.7; g.add(lc); } else { const rc = k.group(-1.0, 0, -1.6, -0.7); k.box(0.7, 0.12, 1.4, vinyl, 0, 0.45, 0, { p: rc, r: 0.05, rot: [-0.15, 0, 0] }); k.box(0.7, 0.8, 0.12, vinyl, 0, 0.85, -0.7, { p: rc, r: 0.05, rot: [-0.4, 0, 0] }); } }
  // helmet shelf above the bench: two bubble domes on stands
  { k.box(1.6, 0.04, 0.32, steel, -3.4, 2.15, Z0 + 0.18, { r: 0.004 }); for (const x of [-3.9, -2.9]) { const d = k.sph(0.16, new T.MeshStandardMaterial({ color: '#cfe4f4', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.35 }), x, 2.33, Z0 + 0.18, { seg: 20 }); d.userData.noCheck = true; k.cyl(0.13, 0.13, 0.04, blue, x, 2.19, Z0 + 0.18, { seg: 20 }); } }
  // hoses and a cooling unit on a trolley
  { const tr = k.group(-0.3, 0, -3.3); k.box(0.6, 0.7, 0.45, std(T, '#c8ccd0', { roughness: 0.45, metalness: 0.3 }), 0, 0.45, 0, { p: tr, r: 0.02 }); for (const sx of [-0.25, 0.25]) for (const sz of [-0.18, 0.18]) k.cyl(0.04, 0.04, 0.03, dark, sx, 0.04, sz, { p: tr, rot: [0, 0, PI / 2], seg: 10 }); k.box(0.4, 0.08, 0.01, dark, 0, 0.62, 0.23, { p: tr, r: 0.004 });
    k.tube([[-0.15, 0.6, 0.23], [-0.3, 0.3, 0.6], [-0.7, 0.1, 0.9], [-1.1, 0.05, 1.0]], 0.022, blue, { p: tr }); k.tube([[0.15, 0.6, 0.23], [0.1, 0.25, 0.7], [-0.4, 0.06, 1.1], [-0.8, 0.04, 1.3]], 0.022, red, { p: tr }); }
  // RIGHT: the weigh table with the scale and packed items, the checklist board, the tool rack
  const ST_ = new T.Vector3(2.0, 0.86, -2.7); { k.box(1.6, 0.05, 0.75, steel, ST_.x, 0.835, ST_.z, { r: 0.008 }); for (const sx of [-0.75, 0.75]) for (const sz of [-0.32, 0.32]) k.box(0.05, 0.81, 0.05, steel, ST_.x + sx, 0.405, ST_.z + sz, { r: 0.004 }); k.box(1.5, 0.03, 0.65, steel, ST_.x, 0.25, ST_.z, { r: 0.004 }); }
  const SC = scale(T); SC.position.set(ST_.x - 0.1, ST_.y, ST_.z); g.add(SC);
  // the packed things on the tray: a camera, sample bags, a map, a flashlight (the pen is a separate prop the technician lifts off)
  { const ty = ST_.y + SC.userData.trayY, tg = k.group(SC.position.x, ty, SC.position.z); k.box(0.14, 0.1, 0.1, dark, -0.12, 0.05, -0.05, { p: tg, r: 0.015 }); k.cyl(0.035, 0.035, 0.06, chrome, -0.12, 0.05, 0.03, { p: tg, rot: [PI / 2, 0, 0], seg: 14 });
    k.box(0.12, 0.03, 0.16, std(T, '#e8dcb0', { roughness: 0.9 }), 0.06, 0.015, -0.04, { p: tg, r: 0.01, rot: [0, 0.3, 0] }); k.box(0.11, 0.025, 0.15, std(T, '#e8dcb0', { roughness: 0.9 }), 0.07, 0.042, -0.03, { p: tg, r: 0.01, rot: [0, -0.2, 0] });
    k.cyl(0.02, 0.022, 0.16, std(T, '#2a3a5a'), 0.14, 0.022, 0.09, { p: tg, rot: [0, 0, PI / 2], seg: 10 }); }
  { const ck = checklist(T); ck.position.set(ST_.x - 0.1, 1.75, Z0 + 0.06); g.add(ck); g.userData_ck = ck; }
  // the lunar tool rack on the back wall: a board with labelled hooks
  const RK = new T.Vector3(4.6, 1.5, Z0 + 0.05); const HOOKS = ['SCOOP', 'HAMMER', 'TONGS', 'RAKE', 'CORE TUBE'];
  { const rt = canvasTex(T, 1024, 640, (x, w, h) => { x.fillStyle = '#e8e4d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3a6a'; x.fillRect(0, 0, w, 90); txt(x, 'MOON TOOLS', 60, w / 2, 48, '#ffffff'); HOOKS.forEach((s, i) => { const u = (i + 0.5) * w / 5; x.fillStyle = '#2a2a30'; x.fillRect(u - 70, h - 86, 140, 52); txt(x, s, 26, u, h - 60, '#ffffff'); x.strokeStyle = 'rgba(40,40,50,.25)'; x.lineWidth = 4; x.setLineDash([10, 8]); x.strokeRect(u - 40, 120, 80, h - 230); x.setLineDash([]); }); });
    k.box(2.06, 1.36, 0.04, wood, RK.x, RK.y, RK.z - 0.02, { r: 0.01, cast: false }); plane(k, T, 2.0, 1.25, printed(T, rt), RK.x, RK.y, RK.z + 0.002);
    HOOKS.forEach((s, i) => { const x = RK.x - 1.0 + (i + 0.5) * 0.4; k.cyl(0.008, 0.008, 0.07, chrome, x, RK.y + 0.48, RK.z + 0.035, { rot: [PI / 2, 0, 0], seg: 6 });
      if (i === 1) { k.cyl(0.01, 0.01, 0.42, std(T, '#c8ccd4', { metalness: 0.7, roughness: 0.3 }), x, RK.y + 0.24, RK.z + 0.07, { seg: 8 }); k.box(0.12, 0.05, 0.05, steel, x, RK.y + 0.02, RK.z + 0.07, { r: 0.01 }); }
      if (i === 2) { for (const s2 of [-1, 1]) k.cyl(0.007, 0.007, 0.6, chrome, x + s2 * 0.012, RK.y + 0.16, RK.z + 0.07, { seg: 6, rot: [0, 0, s2 * 0.04] }); }
      if (i === 3) { k.cyl(0.01, 0.01, 0.55, std(T, '#c8ccd4', { metalness: 0.7, roughness: 0.3 }), x, RK.y + 0.19, RK.z + 0.07, { seg: 8 }); k.box(0.16, 0.06, 0.02, chrome, x, RK.y - 0.1, RK.z + 0.07, { r: 0.004 }); }
      if (i === 4) { k.cyl(0.02, 0.02, 0.5, chrome, x, RK.y + 0.2, RK.z + 0.07, { seg: 10 }); } }); }
  { const cb = board(T, 1024, 200, '#1f3a6a', [['SUIT ROOM', 100, 110, '#ffffff']]); plane(k, T, 2.2, 0.43, printed(T, cb), -3.4, 2.6, Z0 + 0.02); }
  const marks = { locker: new T.Vector3(LX(2), 0, Z0 + 0.3), bench: BEN.clone(), suitUp: new T.Vector3(-3.3, 0, -1.2), walkA: new T.Vector3(-5.2, 0, -1.95), walkB: new T.Vector3(-1.8, 0, -1.95), scaleTable: ST_.clone(), scale: SC.position.clone(), weigher: new T.Vector3(ST_.x + 0.15, 0, ST_.z - 0.7),
    rack: RK.clone(), hook: new T.Vector3(RK.x - 1.0 + 0.2, RK.y + 0.48, RK.z + 0.07), racker: new T.Vector3(RK.x - 0.95, 0, RK.z + 0.75), trayTop: new T.Vector3(SC.position.x, ST_.y + SC.userData.trayY, SC.position.z) };
  const ck = g.userData_ck; delete g.userData_ck;
  const update = (t, s = {}) => { if (s.ticks !== undefined) ck.userData.set({ ticks: typeof s.ticks === 'function' ? s.ticks(t) : s.ticks }); if (s.kg !== undefined) SC.userData.set({ kg: typeof s.kg === 'function' ? s.kg(t) : s.kg }); };
  return done(g, { kind: 'crew71', indoors: true, bg: new T.Color('#1a2024'), view, update, marks, scale: SC, checklist: ck, lockerDoor: openDoor, floorY: 0, classes: { wood: [wood], wall: [wall, dado], metal: [steel, chrome, locker], paint: [dark, cream, red, blue, white, vinyl] }, mirror: [floorM] }); }

// ---- the moon rocket (generic: white stages, black roll bands, no logos) and its tower
export function rocket(T) { const g = new T.Group(); g.name = 'rocket71'; const k = makeKit(T, g), white = std(T, '#f2f0ea', { roughness: 0.55 }), black = std(T, '#1c1c20', { roughness: 0.6 }), grey = std(T, '#8a8c90', { roughness: 0.5, metalness: 0.3 }), red = std(T, '#b8402a', { roughness: 0.7 });
  const seg = 32; k.cyl(5, 5, 42, white, 0, 6 + 21, 0, { seg }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; k.box(1.6, 11, 4, white, Math.sin(a) * 6.2, 9, Math.cos(a) * 6.2, { rot: [0, a, 0], r: 0.3 }); k.box(0.4, 3.5, 2.6, black, Math.sin(a) * 7.0, 5.5, Math.cos(a) * 7.0, { rot: [0, a, 0], r: 0.1 }); k.cyl(1.2, 1.9, 5, grey, Math.sin(a) * 3, 3.5, Math.cos(a) * 3, { seg: 16 }); }
  k.cyl(1.4, 2.0, 5, grey, 0, 3.5, 0, { seg: 16 });
  // roll pattern: black quarter panels in bands
  for (const [y, h] of [[12, 8], [36, 6]]) for (let i = 0; i < 4; i += 2) k.mesh(new T.CylinderGeometry(5.03, 5.03, h, 8, 1, true, i * PI / 2, PI / 2), black, 0, y, 0, { ink: 'none' });
  k.cyl(5, 5, 1, black, 0, 47.5, 0, { seg }); k.cyl(5, 5, 24, white, 0, 48 + 12, 0, { seg }); k.cyl(5, 3.3, 3, white, 0, 73.5, 0, { seg }); k.cyl(3.3, 3.3, 17, white, 0, 75 + 8.5, 0, { seg }); k.mesh(new T.CylinderGeometry(3.33, 3.33, 3, 8, 1, true, 0, PI / 2), black, 0, 78, 0, { ink: 'none' });
  k.cyl(2.0, 3.3, 8, white, 0, 92 + 4, 0, { seg }); k.cyl(1.9, 2.0, 3.5, std(T, '#d8d4cc', { roughness: 0.4, metalness: 0.4 }), 0, 101.75, 0, { seg }); k.cyl(0.0, 1.9, 4, white, 0, 105.5, 0, { seg }); k.cyl(0.25, 0.25, 8, red, 0, 111, 0, { seg: 8 }); k.cyl(0.6, 0.6, 2, red, 0, 116, 0, { seg: 10 }); k.cyl(0, 0.6, 2, red, 0, 118, 0, { seg: 10 });
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.box(0.12, 5, 0.12, red, Math.sin(a) * 0.7, 108.5, Math.cos(a) * 0.7, { rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12], r: 0 }); }
  // plain text down the side
  const tt = canvasTex(T, 128, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(PI / 2); txt(x, 'UNITED STATES', 92, 0, 0, '#1c1c20', { w: 800 }); x.restore(); });
  const tp = k.mesh(new T.PlaneGeometry(2.6, 20), new T.MeshStandardMaterial({ map: tt, transparent: true, roughness: 0.6 }), 0, 32, 5.05, { ink: 'none', cast: false }); tp.userData.noCheck = true;
  // the base: a platform on legs
  k.box(24, 2, 24, grey, 0, 1, 0, { r: 0.2 }); return g; }
export function tower(T) { const g = new T.Group(); g.name = 'tower71'; const k = makeKit(T, g), red = std(T, '#b8402a', { roughness: 0.7 }), grey = std(T, '#8a8c90', { roughness: 0.6 });
  const Hh = 120, W = 12; for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.8, Hh, 0.8, red, sx * W / 2, Hh / 2, sz * W / 2, { r: 0 });
  for (let y = 4; y < Hh; y += 6) { for (const sz of [-1, 1]) k.box(W, 0.5, 0.5, red, 0, y, sz * W / 2, { r: 0 }); for (const sx of [-1, 1]) k.box(0.5, 0.5, W, red, sx * W / 2, y, 0, { r: 0 }); for (const sz of [-1, 1]) k.box(Math.hypot(W, 6), 0.3, 0.3, red, 0, y + 3, sz * W / 2, { rot: [0, 0, Math.atan2(6, W)], r: 0 }); }
  for (const y of [30, 52, 78, 98]) k.box(10, 1.2, 2.4, grey, -W / 2 - 5, y, 0, { r: 0.1 });
  k.box(14, 3, 6, red, 0, Hh + 1.5, 0, { r: 0.2 }); return g; }
export async function pad71(T, A) { const g = new T.Group(); g.name = 'pad71'; const k = makeKit(T, g);
  const S = K.sandTex(T, { base: '#d8c49a', seed: 4 }), sand = std(T, '#ffffff', { map: S.map || S, roughness: 1 }); if (S.map) S.map.repeat.set(60, 60);
  const C = floorTex(T, '#b8b4aa', 41, { tiles: 2, n: 14000 }), conc = std(T, '#ffffff', { map: C.map, normalMap: C.normalMap, normalScale: new T.Vector2(0.4, 0.4), roughness: 0.85 }); C.map.repeat.set(2, 40); C.normalMap.repeat.set(2, 40);
  const scrub = std(T, '#7a8a4a', { roughness: 1 }), steel = std(T, '#6a7480', { roughness: 0.5, metalness: 0.4 }), white = std(T, '#f2f0ea', { roughness: 0.6 }), dark = std(T, '#2a2a30'), yel = std(T, '#e8c040', { roughness: 0.6 });
  k.box(1200, 0.1, 1200, sand, 0, -0.05, -300, { r: 0, cast: false });
  k.box(6, 0.04, 260, conc, 0, 0.02, -100, { r: 0, cast: false }); for (let z = 20; z > -220; z -= 6) k.box(0.15, 0.045, 2.4, yel, 0, 0.022, z, { r: 0, cast: false });
  k.box(60, 0.05, 60, conc, 0, 0.03, -230, { r: 0, cast: false });
  // scrub tufts and low bushes
  { const r = K.rng(17); for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 120, z = 12 - r() * 230; if (Math.abs(x) < 4.5) continue; const s = 0.25 + r() * 0.7, m = k.sph(s, scrub, x, s * 0.35, z, { seg: 7, seg2: 5 }); m.scale.y = 0.5; m.castShadow = s > 0.5; m.userData.noContact = true; } }
  // a fence along the road, lamp posts, a sign
  for (let z = 14; z > -120; z -= 3) { for (const sx of [-1, 1]) k.cyl(0.04, 0.04, 1.8, steel, sx * 9, 0.9, z, { seg: 6 }); } for (const sx of [-1, 1]) for (const y of [0.6, 1.2, 1.75]) k.box(0.02, 0.02, 134, steel, sx * 9, y, -53, { r: 0 });
  for (let z = 10; z > -200; z -= 26) for (const sx of [-1, 1]) { k.cyl(0.08, 0.1, 8, steel, sx * 5, 4, z, { seg: 8 }); k.box(1.4, 0.12, 0.3, steel, sx * 4.4, 8, z, { r: 0.02 }); const l = k.box(0.5, 0.06, 0.22, basic(T, '#fff4d0'), sx * 4.1, 7.93, z, { r: 0 }); ghost(l); }
  { const sg = board(T, 1024, 320, '#f4f2ee', [['LAUNCH COMPLEX', 110, 150, '#1f3a6a'], ['AUTHORISED CREW ONLY', 210, 62, '#b8261c']], { border: '#1f3a6a', bw: 16 }); const s = k.group(-4.5, 0, -2.0, 0.5); for (const sx of [-0.9, 0.9]) k.cyl(0.05, 0.05, 1.6, steel, sx, 0.8, 0, { p: s, seg: 8 }); k.box(2.2, 0.7, 0.05, white, 0, 1.5, 0, { p: s, r: 0.01 }); plane(k, T, 2.1, 0.65, printed(T, sg), 0, 1.5, 0.03, 0, { p: s }); }
  // a crew van parked by the road
  { const v = k.group(5.2, 0, -9, 0.1); k.box(2.0, 1.6, 4.6, white, 0, 1.2, 0, { p: v, r: 0.15 }); k.box(1.9, 0.6, 1.0, std(T, '#7aa0c8', { roughness: 0.1, metalness: 0.3 }), 0, 1.7, 2.0, { p: v, r: 0.08 }); k.box(2.02, 0.18, 4.62, std(T, '#1f3a6a'), 0, 1.0, 0, { p: v, r: 0.02 }); for (const sx of [-1, 1]) for (const sz of [-1.5, 1.5]) k.cyl(0.36, 0.36, 0.25, dark, sx * 0.95, 0.36, sz, { p: v, rot: [0, 0, PI / 2], seg: 16 }); }
  const RP = new T.Vector3(0, 0, -230); const rk = rocket(T); rk.position.copy(RP); g.add(rk); const tw = tower(T); tw.position.set(RP.x - 20, 0, RP.z - 2); g.add(tw);
  // far flat skyline and low buildings (painted view at the horizon)
  const VT = sky71(T, 'dawn'), view = new T.Mesh(new T.PlaneGeometry(1600, 500), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false, transparent: true, opacity: 0.0 })); view.visible = false; g.add(view);
  const marks = { rocket: RP.clone(), walkA: new T.Vector3(0.6, 0, -6.2), walkB: new T.Vector3(0.6, 0, -1.6), sign: new T.Vector3(-4.5, 0, -2) };
  return done(g, { kind: 'pad71', indoors: false, marks, floorY: 0, classes: { stone: [conc], soil: [sand], metal: [steel], paint: [white, dark, yel, scrub] }, mirror: [] }); }
