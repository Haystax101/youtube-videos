// READY: factory rulesRoom court melbourne teamCar castSpecs coin rulebook (also: handover ruler roller packBox champagne trophy papers torch
//   dressStaff ROSS_SPEC BUTTON_SPEC rivalSpec staffSpec officialSpec execSpec judgeSpec engineerSpec inv carHole)
// brawn2009.js: ep 072 "A Formula One team sold for one pound won the world title with a hole in its car" (Brawn GP 2009), part A (agent A).
// Studio-finish sets (userData { indoors, marks, update(t, s), classes, mirror, floorY, skipTone, wind, view }) for the 071 pool.html page
// (here brawn.html), plain MeshStandard paint that studio.js lays scanned surfaces over, canvas text, bevelled shapes (interiors.js makeKit).
// 1 unit = 1 m, y up, floor y = 0. Every update / pose / prop setter is a pure function of its arguments (frames render out of order).
// NO real team names, liveries, logos or sponsors: the hero car is WHITE with fluorescent yellow-green accents (numbers 22 / 23); boards say
// plain words ("RACE BAY", "THE TEAM", "TECHNICAL CHECK", "COURT OF APPEAL"); the only name on a car is the painted plain word "BRAWN".
//
//   import * as BR from '../../prototypes/ricks-look/brawn2009.js';
// ---- SETS (Groups for X.addSet) ----
//   BR.factory(T, A)   INDOOR, LOOK 'factory' (or 'factoryOff'): the team's race bay. Hall x -14..14, z -9..7 (camera side +z, open), roof 7.5.
//     High windows in the -x wall (centres z -5.2 / 0 / 5.2, y 4.7): the sun rakes in across the glossy grey floor toward +x.
//     Car bay painted on the floor round marks.car (0, 0, -2.4) (put a BR.teamCar there, nose +x). Back wall (z -9), left to right:
//     TROPHY CABINET (x -12.8..-9.4, one long shelf, marks.trophy[0..6] = slot tops, y 1.42, faces +z), WALL TV (marks.tv, 3.6 x 2.0, faces +z),
//     tyre racks, workbenches with monitors and tool chests (x 3..13). Right wall (x 14): tool board, parts shelves.
//     Ross's desk: marks.desk (top centre, y 0.76; 1.6 x 0.8, long axis x), marks.ross (stands behind it, faces +z), marks.exec (in front of it, faces -z).
//     marks.staff[0..7] standing spots round the car and the benches; marks.box (bench-top spot for the packing box, y 0.9), marks.engineer (by the
//     monitors, faces +z), marks.door (roller door, right wall).
//     userData.lamps(k)  rows of ceiling lamps lit: 5 = all, 0 = none; fractional k dims the row that is going (rows go out back to front)
//     userData.tv(mode, t) 'race' (a generic race on screen) | 'quit' (red / white "WE QUIT") | 'off' | 'logo' (plain "THE TEAM")
//     userData.update(t, s): s.lamps (number or fn(t)), s.tv (string or fn(t)), s.monitors (scroll). Call order: the page calls update before the act.
//   BR.rulesRoom(T, A) INDOOR, LOOK 'rules': the technical-check bay. x -8..8, z -6..5, windows in the +x wall. A steel reference plate with an
//     engraved grid (marks.car (1.2, 0, -1.6), car nose +x), a measuring gantry over it, a long table (marks.table, top y 0.8, long axis x) for the
//     rule book, wall boards "TECHNICAL CHECK" and car-outline templates. marks.official (behind the table, faces +z), marks.kneel (by the car's
//     +z side, faces -z toward the car floor).
//   BR.court(T, A) INDOOR, LOOK 'court': a modern appeal court, wood panels, blue carpet. x -8..8, z -7..6.5, height 6, tall windows in the +x
//     wall. JUDGES' BENCH at the back: platform z -7..-4.6 top y 0.6, desk front z -4.6 (desk top y 1.55); marks.judges[0..2] = chair seat
//     centres (seat y 1.08, they face +z), marks.gavel (block on the desk). Parties' tables at z -1.6: marks.tableL / tableR (top y 0.76) with
//     chairs marks.chairsL[0..2] / chairsR[0..2] (seat y 0.47, face -z). Bar rail z 0.2 with a gate at x 0. Public benches z 1.6..5 either
//     side of the aisle. ENTRY: double doors in the front wall (z 6.45, x -1.1..1.1, 2.7 high): userData.doors(k) 0 shut .. 1 open (swing in, -z).
//     marks.doorIn (just inside the doors), marks.aisle (aisle at z 2), marks.witness (stand beside the bench, x 4.2, z -3.6).
//   BR.melbourne(X)   OUTDOOR, LOOK 'melb': pits1998.js (rain OFF, dry asphalt, no umbrellas, warm sun) plus a PODIUM in the pit lane (marks.podium[0..2]
//     step tops: 0 = winner (x 20.0, y 1.2), 1 = second, 2 = third; faces -z toward the pit wall) with a backdrop board "MELBOURNE / RACE 1".
//     All pits1998 marks and API (crowd, marshalFlag, setLights, gantry, extras; its mirror(on) is renamed setMirror) are on userData; track z -9..3, cars run +x, finish x 0.
// ---- CARS ----
//   await BR.teamCar(X, kind, o)  kind 'brawn' (white, yellow-green, #22) | 'brawn2' (#23) | 'honda' (white with red, the 2008 car) | 'red' | 'navy' |
//     'sky' | 'silver' (white-silver with teal, the later team). Returns makeF1's Group (drive / sitIn / steer as f1car.js) plus
//     userData.hole(k, t)  the glowing hole in the floor just ahead of the rear wheels and the tunnel behind it (k 0..1; air streaks flow out
//       of the diffuser while k > 0). userData.hole2(k, t) lights a SECOND, upper tunnel (for the double diffuser, agent B).
//     userData.decal(k)  the plain word "BRAWN" painted on both sidepods, revealed in reading order (k 0..1; on the +z side back to front) (brawn cars only).
// ---- PROPS (Groups; X.addProp them; hand points userData.grip are local) ----
//   BR.coin(T)      a big gold one-pound coin (r 0.055), userData.flip(t, t0, from, to, o) puts it on a flip arc from world `from` (t0) landing at `to`
//                   (o.land seconds after t0) and spinning down; it lies flat on `to` after. Call after the hand is posed.
//   BR.handover(T)  the sale papers (A4 sheets, a red "SOLD" stamp, a pen) flat on a desk: userData.set({ stamp: 0..1 })
//   BR.rulebook(T, o) the giant rule book (0.62 x 0.44 x 0.16 closed; o.scale): userData.set({ open 0..1, page 0..N (turning, fractional), slam 0..1 })
//                   Pages show car outlines with dimension rulers; userData.pageTex(i) gives a page texture (B can draw the "MAX SIZE" box on it).
//   BR.ruler(T)     a long yellow measuring rule (1.6 m), grip at one end   BR.roller(T) paint roller   BR.torch(T) inspection torch (lit beam)
//   BR.packBox(T)   cardboard box with flaps: userData.set({ flaps 0..1 (closed at 1) })   BR.champagne(T) bottle: userData.spray(t, k)
//   BR.trophy(T, kind) a gold cup (kind 0..2 shapes; base on y 0)   BR.papers(T) a handful of court papers (grip at the middle)
// ---- CAST (makeSticky specs; pass { rich: X.RICH, ...spec }; dressStaff(T, c) adds ID lanyards) ----
//   ROSS_SPEC (team boss, 60s, glasses, grey hair, big, white team shirt with yellow-green), BUTTON_SPEC (race suit, white / yellow-green; use with
//   f1car makeHelmet('#f4f3ee', { trim: '#c6f01e' })), RUBENS_SPEC (second driver), rivalSpec(i) (0 red, 1 navy, 2 sky team shirts; bosses),
//   staffSpec(i, era) era 'honda' (white with red) | 'brawn' (white with yellow-green), officialSpec(i) (navy blazer), execSpec() (grey suit, red tie),
//   judgeSpec(i) (black robe), engineerSpec() (young, team shirt; give him f1 headset via B's own prop).
//   BR.inv(c, worldPoint) -> body-space hand target (as seoul1988.js inv).
import * as K from './kit.js';
import { makeKit } from './interiors.js';
import { makeF1 } from './f1car.js';
import * as PITS from './pits1998.js';

const TAU = Math.PI * 2, INK = '#17121c';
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
export const GREEN = '#c6f01e', WHITE = '#f4f3ee', REDT = '#d8202a';
export const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
function txt(x, s, px, X, Y, fill, o = {}) { x.font = font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y); } x.fillStyle = fill; x.fillText(s, X, Y); }

// ============================================================ CAST SPECS
const shirt = (seed, base, collar, o = {}) => ({ seed, bean: true, costume: { base, collar, buttons: collar, trousers: o.trousers || '#2a2e3a', seed, ...(o.costume || {}) }, sleeve: o.sleeve || base, legC: o.trousers || '#2a2e3a', shoe: o.shoe || '#22202a', ...o.rest });
export const ROSS_SPEC = { ...shirt(7201, WHITE, GREEN, { trousers: '#2a2e3a', rest: { hat: 'none', hair: '#c8c4bc', hairStyle: 'side', brows: 'thick', browC: '#8a8478', glasses: true, wide: 1.12, R: 0.285 } }) };
export const BUTTON_SPEC = { seed: 7202, bean: true, hat: 'none', hair: '#6a4a2a', hairStyle: 'side', brows: 'thick', browC: '#4a3018', costume: { base: WHITE, collar: GREEN, belt: GREEN, buckle: '#d9d9e2', trousers: WHITE, seed: 7202, stripes: undefined }, sleeve: WHITE, legC: WHITE, shoe: '#f4f1ea' };
export const RUBENS_SPEC = { ...BUTTON_SPEC, seed: 7203, hair: '#2a1a12', hairStyle: 'bowl', browC: '#1a1210', costume: { ...BUTTON_SPEC.costume, seed: 7203 } };
const RIVAL = [['#d3151b', '#ffffff'], ['#1c2a5a', '#f4c21e'], ['#4aa8e8', '#ffffff']];
export const rivalSpec = (i = 0, o = {}) => { const [b, c] = RIVAL[i % 3]; return { ...shirt(7210 + i, b, c, { trousers: '#24262e', rest: { hat: 'none', hair: ['#8a8a8a', '#3a2416', '#c8c0b0'][i % 3], hairStyle: ['side', 'bowl', 'side'][i % 3], brows: 'thick', browC: '#2a1a12', tache: i === 1, tacheC: '#3a2416', wide: [1.1, 1.0, 1.04][i % 3] } }), ...o }; };
export const staffSpec = (i = 0, era = 'honda', o = {}) => { const tr = era === 'honda' ? REDT : GREEN, hair = ['#2a1a12', '#6a4a2a', '#1a1414', '#a8743a', '#3a2416', '#8a8a8a', '#5a3418', '#1a1414'][i % 8];
  return { ...shirt(7220 + i, WHITE, tr, { trousers: ['#2a2e3a', '#3a3e48', '#22262e'][i % 3], rest: { hat: i % 4 === 3 ? 'flatcap' : 'none', hatC: '#2a2e3a', hair, hairStyle: ['side', 'bowl', 'bob', 'side', 'bowl', 'bun', 'side', 'bowl'][i % 8], brows: 'thick', browC: '#2a1a12', tache: i % 5 === 1, tacheC: hair, wide: [1, 1.06, 0.96, 1.02][i % 4] } }), ...o }; };
export const officialSpec = (i = 0, o = {}) => ({ ...shirt(7240 + i, '#1f2a4a', '#f2f2f2', { trousers: '#3a3e4a', costume: { lapels: '#17203a', shirt: '#f2f2f2', buttons: '#d0b050' }, rest: { hat: 'none', hair: ['#5a5a5a', '#2a1a12'][i % 2], hairStyle: 'side', brows: 'thick', browC: '#2a2a2a', glasses: i % 2 === 0 } }), ...o });
export const execSpec = (o = {}) => ({ ...shirt(7250, '#5a6070', '#f2f2f2', { trousers: '#4a5060', costume: { lapels: '#4a5060', shirt: '#f2f2f2', buttons: '#2a2a2a' }, rest: { hat: 'none', hair: '#1a1414', hairStyle: 'side', brows: 'thick', browC: '#1a1414' } }), ...o });
export const judgeSpec = (i = 0, o = {}) => ({ ...shirt(7260 + i, '#1a1820', '#f4f2ec', { trousers: '#1a1820', costume: { collar: '#f4f2ec', shirt: '#f4f2ec', buttons: '#1a1820' }, rest: { hat: 'none', hair: ['#d8d4cc', '#5a5a5a', '#3a2416'][i % 3], hairStyle: ['side', 'bob', 'bowl'][i % 3], brows: 'thick', browC: '#4a4a4a', glasses: i === 1 } }), ...o });
export const engineerSpec = (o = {}) => ({ ...staffSpec(5, 'brawn'), seed: 7270, hair: '#a8743a', hairStyle: 'bowl', tache: false, wide: 0.96, ...o });
// a lanyard ID card on the chest (staff); call once after X.addCast
export function dressStaff(T, c) { if (c.br09) return; c.br09 = true; const g = new T.Group(), k = makeKit(T, g); k.box(0.07, 0.09, 0.006, std(T, '#f4f2ec', { roughness: 0.5 }), 0, 1.02, 0.2, { r: 0.004, cast: false }); k.box(0.05, 0.03, 0.007, std(T, '#2a6ad8'), 0, 1.04, 0.202, { r: 0.002, cast: false });
  g.traverse(q => { q.userData.noCheck = true; }); c.body.add(g); }

// ============================================================ PROPS
export function coin(T) { const g = new T.Group(); g.name = "coin"; const R = 0.07, H = 0.014;
  const face = canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createRadialGradient(100, 90, 10, 128, 128, 130); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(0.6, '#f0c040'); gr.addColorStop(1, '#b88a1c'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#a07818'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); txt(x, '£1', 116, 128, 136, '#a87c16'); txt(x, '£1', 116, 124, 130, '#ffe680'); });
  const gold = std(T, '#e8b830', { roughness: 0.28, metalness: 0.85 }), fm = new T.MeshStandardMaterial({ map: face, roughness: 0.3, metalness: 0.7 });
  const m = new T.Mesh(new T.CylinderGeometry(R, R, H, 40), [gold, fm, fm]); m.castShadow = true; g.add(m); g.userData.r = R; g.userData.h = H;
  // flip: hand point `from` at t0, lands on `to` at t0 + land, then wobbles flat (Euler's disk) for 0.5 s
  g.userData.flip = (t, t0, from, to, o = {}) => { const land = o.land ?? 0.45, up = o.up ?? 0.5, u = t - t0; g.visible = true;
    if (u <= 0) { g.position.copy(from); g.rotation.set(0, 0, 0); return 'hand'; }
    if (u < land) { const k = u / land; g.position.lerpVectors(from, to, k); g.position.y = lerp(from.y, to.y + H / 2, k) + 4 * up * k * (1 - k); g.rotation.set(u * (o.spin ?? 26), 0, 0.3); return 'air'; }
    const w = u - land, a = 0.22 * Math.exp(-w * 7) * (1 - ease(0.45, 0.6, w)); g.position.copy(to); g.position.y += H / 2 + Math.abs(Math.sin(a)) * R * 0.9; g.rotation.set(a * Math.cos(w * 40), w * 9 * Math.exp(-w * 3), a * Math.sin(w * 40)); return 'down'; };
  return g; }

export function handover(T) { const g = new T.Group(); g.name = 'handover'; const k = makeKit(T, g);
  const page = canvasTex(T, 512, 724, (x, w, h) => { x.fillStyle = '#f8f6ef'; x.fillRect(0, 0, w, h); txt(x, 'SALE OF', 52, w / 2, 70, '#2a2a34'); txt(x, 'THE RACING TEAM', 44, w / 2, 130, '#2a2a34');
    x.fillStyle = '#c8c6be'; for (let i = 0; i < 12; i++) x.fillRect(60, 200 + i * 30, w - 120 - (i % 3) * 60, 8); txt(x, 'PRICE:  £1', 50, w / 2, 590, '#b8241c'); x.fillStyle = '#2a2a34'; x.fillRect(80, 660, 160, 4); x.fillRect(w - 240, 660, 160, 4); });
  const stampT = canvasTex(T, 512, 256, (x, w, h) => { x.translate(w / 2, h / 2); x.rotate(-0.2); x.strokeStyle = '#d81e1e'; x.lineWidth = 18; x.beginPath(); x.roundRect(-200, -90, 400, 180, 20); x.stroke(); txt(x, 'SOLD', 150, 0, 8, '#d81e1e'); });
  for (let i = 0; i < 3; i++) k.mesh(new T.PlaneGeometry(0.21, 0.297).rotateX(-Math.PI / 2), printed(T, page, { rough: 0.9 }), -0.006 * i, 0.001 + i * 0.0012, 0.004 * i, { ink: 'none', cast: false, rot: [0, 0.06 * i - 0.05, 0] });
  const st = new T.Mesh(new T.PlaneGeometry(0.16, 0.08).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: stampT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); st.position.set(0.0, 0.0048, 0.06); mark(st, { noInk: true, noCheck: true, noFit: true, noTone: true }); g.add(st);
  k.cyl(0.005, 0.005, 0.14, std(T, '#1a1a24', { roughness: 0.3 }), 0.13, 0.006, 0.02, { rot: [0, 0, Math.PI / 2], seg: 8 });
  g.userData.set = ({ stamp = 1 } = {}) => { st.visible = stamp > 0.01; st.material.opacity = clamp(stamp * 2); const s = stamp < 0.5 ? 1.4 - 0.8 * stamp : 1; st.scale.set(s, 1, s); };
  g.traverse(q => (q.userData.noCheck = true)); g.userData.set({}); return g; }

// the giant rule book: closed 0.62 x 0.44 (x, z) x 0.16 thick, spine at -x; open folds the cover over to -x
export function rulebook(T, o = {}) { const g = new T.Group(); g.name = 'rulebook'; const S = o.scale ?? 1, PW = 0.6 * S, PD = 0.42 * S, TH = 0.15 * S, k = makeKit(T, g), N = 8;
  const cov = std(T, '#1d3f7a', { roughness: 0.5 }), gold = std(T, '#d8b24a', { roughness: 0.3, metalness: 0.5 }), paper = std(T, '#f2ecdc', { roughness: 0.9 });
  const coverT = canvasTex(T, 512, 360, (x, w, h) => { x.fillStyle = '#1d3f7a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8b24a'; x.lineWidth = 8; x.strokeRect(20, 20, w - 40, h - 40); txt(x, 'THE RULES', 74, w / 2, 130, '#f2d27a'); txt(x, 'OF RACING', 46, w / 2, 210, '#f2d27a'); txt(x, '2009', 40, w / 2, 290, '#ffffff'); });
  // pages: car outlines (side / top) with dimension lines and rulers
  const pages = [...Array(N)].map((_, i) => canvasTex(T, 512, 360, (x, w, h) => { x.fillStyle = '#f6f0e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8cfb8'; for (let j = 0; j < 4; j++) x.fillRect(30, 300 + (j % 2) * 18, w - 60 - j * 40, 6);
    txt(x, 'ARTICLE ' + (3 + i) + '.' + (1 + i % 4), 26, 30, 30, '#b8241c', { align: 'left' }); const top = i % 2 === 1; x.save(); x.translate(w / 2, 160); x.strokeStyle = '#2a3a6a'; x.lineWidth = 5; x.beginPath();
    if (!top) { x.moveTo(-200, 40); x.lineTo(200, 40); x.lineTo(205, 10); x.lineTo(120, 0); x.lineTo(60, -40); x.lineTo(20, -60); x.lineTo(-40, -40); x.lineTo(-150, -30); x.lineTo(-190, -70); x.lineTo(-215, -70); x.lineTo(-215, 30); x.closePath(); x.stroke();
      for (const cx of [-140, 140]) { x.beginPath(); x.arc(cx, 40, 34, 0, TAU); x.stroke(); } }
    else { x.moveTo(-210, -24); x.lineTo(210, -8); x.lineTo(210, 8); x.lineTo(-210, 24); x.closePath(); x.stroke(); for (const [cx, cy] of [[-140, -58], [-140, 58], [140, -54], [140, 54]]) x.strokeRect(cx - 26, cy - 16, 52, 32); x.strokeRect(-230, -60, 26, 120); x.strokeRect(200, -50, 22, 100); }
    x.strokeStyle = '#b8241c'; x.lineWidth = 3; for (const [y, a, b] of [[88, -215, 215], [-100, -60, 120]]) { x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.moveTo(a, y - 10); x.lineTo(a, y + 10); x.moveTo(b, y - 10); x.lineTo(b, y + 10); x.stroke(); }
    x.font = font(20); x.fillStyle = '#b8241c'; x.textAlign = 'center'; x.fillText(['4800 MM', '1800 MM', '950 MM', '1400 MM', '500 MM', '175 MM', '330 MM', '600 KG'][i], 0, 112); x.fillText(['MAX', 'MAX', 'MIN', 'MAX', 'MAX', 'MAX', 'MAX', 'MIN'][i], 30, -116);
    x.fillStyle = '#e8c84a'; x.fillRect(-230, -148, 460, 16); x.fillStyle = '#2a2a2a'; for (let q = 0; q <= 46; q++) x.fillRect(-230 + q * 10, -148, 2, q % 5 ? 6 : 12); x.restore(); }));
  g.userData.pageTex = (i) => pages[((i % N) + N) % N];
  // body: back cover + page block (fixed), front cover on a hinge at the spine (-x edge)
  const base = new T.Group(); g.add(base); const kb = makeKit(T, base);
  kb.box(PW, 0.012 * S, PD, cov, 0, 0.006 * S, 0, { r: 0.004 }); const block = kb.box(PW * 0.97, TH - 0.02 * S, PD * 0.96, paper, 0.004, TH / 2, 0, { r: 0.003 });
  kb.box(0.03 * S, TH + 0.004, PD, cov, -PW / 2, TH / 2, 0, { r: 0.008 });
  // the open spread: two page planes on top of the block (visible when open)
  const L = new T.Mesh(new T.PlaneGeometry(PW * 0.96, PD * 0.94).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: pages[0], roughness: 0.9 })), R_ = new T.Mesh(L.geometry, new T.MeshStandardMaterial({ map: pages[1], roughness: 0.9 }));
  // open = the block shows its top page (R_) and the front cover lies to the -x side showing the left page (L)
  R_.position.set(0.004, TH + 0.0015, 0); base.add(R_); mark(R_, { noInk: true });
  const hinge = new T.Group(); hinge.position.set(-PW / 2, TH, 0); base.add(hinge); const kh = makeKit(T, hinge);
  kh.box(PW, 0.012 * S, PD, cov, PW / 2, 0.006 * S, 0, { r: 0.004 }); const cv = kh.mesh(new T.PlaneGeometry(PW * 0.94, PD * 0.92).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: coverT, roughness: 0.5 }), PW / 2, 0.0125 * S, 0, { ink: 'none' });
  L.rotation.x = Math.PI; L.position.set(PW / 2, -0.0015, 0); hinge.add(L); mark(L, { noInk: true });
  // a turning page (hinged at the spine), shows page i on its front and i + 1 behind
  const tp = new T.Group(); tp.position.set(-PW / 2 + 0.01, TH + 0.003, 0); base.add(tp);
  const geoP = new T.PlaneGeometry(PW * 0.95, PD * 0.93, 10, 1).translate(PW * 0.475, 0, 0).rotateX(-Math.PI / 2), pp = geoP.attributes.position, p0 = Float32Array.from(pp.array);
  const tf = new T.Mesh(geoP, new T.MeshStandardMaterial({ map: pages[1], roughness: 0.9, side: T.FrontSide })), tb = new T.Mesh(geoP, new T.MeshStandardMaterial({ map: pages[2], roughness: 0.9, side: T.BackSide })); tp.add(tf, tb); mark(tp, { noInk: true });
  g.userData.set = ({ open = 0, page = 0 } = {}) => { const a = Math.PI * ease(0, 1, open); hinge.rotation.z = a; cv.visible = a < Math.PI / 2 + 0.2; L.visible = a > Math.PI / 2 - 0.2;
    const pi = Math.floor(page), f = page - pi, turning = open > 0.98 && f > 0.001 && f < 0.999;
    L.material.map = pages[(2 * pi) % N]; R_.material.map = pages[(2 * pi + 1 + (f >= 0.999 ? 2 : 0)) % N]; tp.visible = turning;
    if (turning) { const k = ease(0, 1, f); tp.rotation.z = Math.PI * k; tf.material.map = pages[(2 * pi + 1) % N]; tb.material.map = pages[(2 * pi + 2) % N]; R_.material.map = pages[(2 * pi + 3) % N];
      for (let i = 0; i < pp.count; i++) { const x = p0[i * 3]; pp.setY(i, 0.04 * S * Math.sin(Math.PI * x / (PW * 0.95)) * Math.sin(Math.PI * k)); } pp.needsUpdate = true; geoP.computeVertexNormals(); } };
  Object.assign(g.userData, { PW, PD, TH }); g.traverse(q => (q.userData.noCheck = true)); g.userData.set({}); return g; }

export function ruler(T, len = 1.6) { const g = new T.Group(); g.name = 'ruler'; const k = makeKit(T, g);
  const tex = canvasTex(T, 2048, 64, (x, w, h) => { x.fillStyle = '#f4c81e'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; for (let i = 0; i <= 160; i++) x.fillRect(i * w / 160, 0, 3, i % 10 ? (i % 5 ? 14 : 24) : 40); x.font = font(22); for (let i = 1; i < 16; i++) x.fillText(String(i * 10), i * w / 16 + 4, 56); });
  k.box(len, 0.012, 0.06, printed(T, tex, { rough: 0.4 }), len / 2, 0, 0, { r: 0.003 }); g.userData.grip = new T.Vector3(0.05, 0.012, 0); g.traverse(q => (q.userData.noCheck = true)); return g; }
export function roller(T) { const g = new T.Group(); g.name = 'roller'; const k = makeKit(T, g), m = std(T, '#2a2a34', { roughness: 0.4 });
  k.cyl(0.018, 0.018, 0.22, std(T, '#c8a060'), 0, -0.11, 0, { seg: 10 }); k.tube([[0, 0, 0], [0, 0.04, 0.03], [0, 0.06, 0.12]], 0.006, m); k.cyl(0.035, 0.035, 0.2, std(T, GREEN, { roughness: 0.9 }), 0, 0.06, 0.12, { rot: [0, 0, Math.PI / 2], seg: 16 });
  g.userData.grip = new T.Vector3(0, -0.12, 0); g.userData.head = new T.Vector3(0, 0.06, 0.12); g.traverse(q => (q.userData.noCheck = true)); return g; }
export function torch(T) { const g = new T.Group(); g.name = 'torch'; const k = makeKit(T, g); k.cyl(0.018, 0.022, 0.2, std(T, '#26242c', { roughness: 0.4 }), 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 12 }); k.cyl(0.026, 0.026, 0.01, basic(T, '#fff8d8'), 0, 0, 0.105, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  const beam = new T.Mesh(new T.ConeGeometry(0.22, 1.4, 20, 1, true).translate(0, -0.7, 0).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  beam.position.z = 0.11; ghost(beam); g.add(beam); g.userData.beam = beam; g.traverse(q => (q.userData.noCheck = true)); return g; }
export function packBox(T) { const g = new T.Group(); g.name = 'packBox'; const k = makeKit(T, g), card = std(T, '#c49a62', { roughness: 0.9 }), W = 0.5, D = 0.36, H = 0.34, tape = std(T, '#d8c08a', { roughness: 0.6 });
  k.box(W, 0.01, D, card, 0, 0.005, 0, { r: 0 }); for (const s of [-1, 1]) { k.box(W, H, 0.01, card, 0, H / 2, s * D / 2, { r: 0 }); k.box(0.01, H, D, card, s * W / 2, H / 2, 0, { r: 0 }); }
  const tx = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#c49a62'; x.fillRect(0, 0, w, h); txt(x, 'THIS WAY UP', 26, w / 2, 40, '#5a3a1a'); txt(x, '↑ ↑', 44, w / 2, 90, '#5a3a1a'); });
  k.mesh(new T.PlaneGeometry(0.3, 0.15), printed(T, tx, { rough: 0.9 }), 0, H * 0.55, D / 2 + 0.006, { ink: 'none', cast: false });
  // contents peeking out: a folded team shirt and a helmet bag
  k.box(0.3, 0.06, 0.22, std(T, WHITE, { roughness: 0.9 }), -0.05, H - 0.06, 0, { r: 0.02 }); k.box(0.12, 0.1, 0.1, std(T, '#2a2a34', { roughness: 0.8 }), 0.14, H - 0.05, 0.02, { r: 0.03 });
  const flaps = [[0, D / 4, W, D / 2, 'x', 1], [0, -D / 4, W, D / 2, 'x', -1]].map(([x, z, w, d, ax, s]) => { const h = new T.Group(); h.position.set(0, H, s * D / 2); g.add(h); const kk = makeKit(T, h); kk.box(w, 0.008, d, card, 0, 0, -s * d / 2, { r: 0 }); h.userData.s = s; return h; });
  g.userData.set = ({ flaps: f = 0 } = {}) => { for (const h of flaps) h.rotation.x = h.userData.s * (-2.3 + 2.3 * ease(0, 1, f)) * -1; };
  g.userData.size = [W, H, D]; g.traverse(q => (q.userData.noCheck = true)); g.userData.set({}); return g; }
export function champagne(T) { const g = new T.Group(); g.name = 'champagne'; const k = makeKit(T, g), glass = std(T, '#1e4a2a', { roughness: 0.15, metalness: 0.1 }), foil = std(T, '#e8c040', { roughness: 0.3, metalness: 0.7 });
  k.lathe([[0, 0], [0.042, 0], [0.044, 0.02], [0.044, 0.2], [0.03, 0.26], [0.014, 0.3], [0.015, 0.34], [0, 0.34]], glass, 0, 0, 0, { seg: 20 }); k.lathe([[0.03, 0.24], [0.016, 0.3], [0.017, 0.345], [0, 0.35]], foil, 0, 0, 0, { seg: 20 });
  k.mesh(new T.CylinderGeometry(0.0445, 0.0445, 0.08, 20, 1, true), std(T, '#f4ecd8', { roughness: 0.6 }), 0, 0.12, 0, { ink: 'none' });
  // spray: a cone of droplets out of the neck (+y), pure function of t
  const N = 140, pos = new Float32Array(N * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const spr = new T.Points(geo, new T.PointsMaterial({ color: '#fff8e0', size: 0.035, transparent: true, opacity: 0.9, depthWrite: false })); ghost(spr); spr.frustumCulled = false; g.add(spr);
  const R = K.rng(9), seeds = [...Array(N)].map(() => [R(), R(), R(), R()]);
  g.userData.spray = (t, k2 = 1) => { spr.visible = k2 > 0.02; for (let i = 0; i < N; i++) { const [a, b, c, d] = seeds[i], life = 0.5 + 0.3 * d, age = ((t * 1.0 + a * life) % life) / life, sp = 3.2 * k2, an = b * TAU, rr = 0.25 * c;
    pos[i * 3] = Math.cos(an) * rr * age * 1.6; pos[i * 3 + 1] = 0.35 + sp * age * life - 2.5 * (age * life) ** 2; pos[i * 3 + 2] = Math.sin(an) * rr * age * 1.6; } geo.attributes.position.needsUpdate = true; spr.material.opacity = 0.85 * k2; };
  g.userData.grip = new T.Vector3(0, 0.12, 0); g.traverse(q => (q.userData.noCheck = true)); return g; }
export function trophy(T, kind = 0) { const g = new T.Group(); g.name = 'trophy'; const k = makeKit(T, g), gold = std(T, '#e8b830', { roughness: 0.25, metalness: 0.85 }), base = std(T, '#2a2430', { roughness: 0.4 });
  k.box(0.16, 0.06, 0.16, base, 0, 0.03, 0, { r: 0.01 });
  const P = [[[0, 0.06], [0.05, 0.06], [0.05, 0.08], [0.018, 0.1], [0.016, 0.2], [0.06, 0.24], [0.1, 0.32], [0.11, 0.4], [0.1, 0.41], [0, 0.34]], [[0, 0.06], [0.06, 0.06], [0.03, 0.09], [0.02, 0.17], [0.07, 0.2], [0.075, 0.3], [0.06, 0.36], [0.09, 0.4], [0, 0.42]], [[0, 0.06], [0.045, 0.06], [0.02, 0.12], [0.02, 0.22], [0.09, 0.25], [0.12, 0.34], [0.11, 0.35], [0, 0.3]]][kind % 3];
  k.lathe(P, gold, 0, 0, 0, { seg: 24 }); if (kind % 3 !== 2) for (const s of [-1, 1]) k.tube([[s * 0.08, 0.36, 0], [s * 0.15, 0.33, 0], [s * 0.13, 0.25, 0], [s * 0.05, 0.24, 0]], 0.01, gold, { segs: 16 });
  g.traverse(q => (q.userData.noCheck = true)); return g; }
export function papers(T) { const g = new T.Group(); g.name = 'papers'; const k = makeKit(T, g), pg = canvasTex(T, 256, 362, (x, w, h) => { x.fillStyle = '#f8f6ef'; x.fillRect(0, 0, w, h); txt(x, 'PROTEST', 40, w / 2, 40, '#b8241c'); x.fillStyle = '#b8b6ae'; for (let i = 0; i < 10; i++) x.fillRect(24, 80 + i * 26, w - 48 - (i % 3) * 30, 6); });
  for (let i = 0; i < 3; i++) k.mesh(new T.PlaneGeometry(0.21, 0.297), printed(T, pg, { rough: 0.9, m: { side: T.DoubleSide } }), 0.004 * i, 0, -0.003 * i, { ink: 'none', rot: [0, 0, 0.05 * i] });
  g.userData.grip = new T.Vector3(0, -0.1, 0); g.traverse(q => (q.userData.noCheck = true)); return g; }

// ============================================================ CARS
const LIVERY = { brawn: [WHITE, GREEN, '#15151c', '22'], brawn2: [WHITE, GREEN, '#15151c', '23'], honda: [WHITE, REDT, '#15151c', '16'], red: ['#d3151b', '#ffffff', '#15151c', '3'], navy: ['#1c2a5a', '#f4c21e', '#15151c', '15'], sky: ['#4aa8e8', '#ffffff', '#1c2a5a', '7'], silver: ['#c8ccd4', '#2a2d33', '#15151c', '6'] };
let GLOWT = null; const glowTex = (T) => GLOWT ??= canvasTex(T, 128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
export async function teamCar(X, kind = 'brawn', o = {}) { const T = X.THREE, [body, trim, accent, number] = LIVERY[kind] || LIVERY.brawn;
  const car = await makeF1(X, { body, trim, accent, number: o.number || number }); car.name = 'car_' + kind; const U = car.userData, ch = U.chassis;
  // ---- the hole and the tunnels, at the rear of the floor (car space: rear axle x -1.45, floor underside y ~0.05)
  const H = new T.Group(); H.name = 'hole'; ch.add(H); const add = (m) => { ghost(m); m.renderOrder = 7; H.add(m); return m; };
  const hm = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, map: glowTex(T), toneMapped: false, side: T.DoubleSide });
  const holeM = add(new T.Mesh(new T.PlaneGeometry(0.42, 0.9), hm('#d8ff40', 0))); holeM.rotation.x = -Math.PI / 2; holeM.rotation.z = Math.PI / 2; holeM.position.set(-1.05, 0.075, 0);
  const tun = (y, c) => { const g = new T.Group(); g.position.set(-2.05, y, 0); H.add(g); const m = add(new T.Mesh(new T.PlaneGeometry(0.75, 0.24), hm(c, 0))); m.rotation.y = Math.PI / 2; m.position.x = -0.32; g.add(m);
    const s = add(new T.Mesh(new T.PlaneGeometry(0.6, 0.6), hm(c, 0))); s.position.set(-0.42, 0, 0); s.userData.bill = true; g.add(s); g.userData.parts = [m, s]; return g; };
  const T1 = tun(0.14, '#c8ff50'), T2 = tun(0.36, '#fff060');
  // air streaks out of the diffuser: thin bright lines that run back and fade (pure function of t)
  const NS = 18, SG = new T.BufferGeometry(), SP = new Float32Array(NS * 6); SG.setAttribute('position', new T.BufferAttribute(SP, 3)); const STR = new T.LineSegments(SG, new T.LineBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  add(STR); STR.frustumCulled = false; const rs = K.rng(5), SS = [...Array(NS)].map(() => [rs(), rs(), rs()]);
  const streak = (t, k, y0, y1) => { for (let i = 0; i < NS; i++) { const [a, b, c] = SS[i], u = ((t * 1.6 + a) % 1), x0 = -2.0 - u * 1.8, z = (b - 0.5) * 1.0, y = lerp(y0, y1, c) + u * 0.12; SP.set([x0, y, z, x0 - 0.35 - 0.2 * c, y + 0.02, z], i * 6); } SG.attributes.position.needsUpdate = true; };
  const tunSet = (g, k, t) => { g.visible = k > 0.01; const p = 0.85 + 0.15 * Math.sin(t * 9); g.userData.parts[0].material.opacity = 0.85 * k * p; g.userData.parts[1].material.opacity = 0.55 * k * p; const cam = X.cam; if (cam) { g.userData.parts[1].quaternion.copy(cam.quaternion); g.userData.parts[1].quaternion.premultiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(g.matrixWorld)).invert()); } };
  let k1 = 0, k2 = 0;
  U.hole = (k, t = 0) => { k1 = k; holeM.visible = k > 0.01; holeM.material.opacity = k * (0.9 + 0.1 * Math.sin(t * 11)); car.updateMatrixWorld(true); tunSet(T1, k, t); STR.visible = Math.max(k1, k2) > 0.01; STR.material.opacity = 0.75 * Math.max(k1, k2); streak(t, k, 0.1, k2 > 0.01 ? 0.42 : 0.22); };
  U.hole2 = (k, t = 0) => { k2 = k; car.updateMatrixWorld(true); tunSet(T2, k, t); STR.visible = Math.max(k1, k2) > 0.01; STR.material.opacity = 0.75 * Math.max(k1, k2); streak(t, k, 0.1, 0.42); };
  U.hole(0); U.hole2(0);
  // ---- the painted word on the sidepods: a decal fitted to the body by raycasting, revealed front (+x) to back
  if (kind === 'brawn' || kind === 'brawn2' || o.decal) { const tex = canvasTex(T, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); txt(x, 'BRAWN', 200, w / 2, h / 2 + 8, '#15151c', { stroke: GREEN, lw: 26 }); });
    car.updateMatrixWorld(true); const meshes = []; ch.traverse(q => { if (q.isMesh && q.material && q.material === U.mats.paint) meshes.push(q); }); const rc = new T.Raycaster(), inv_ = new T.Matrix4().copy(ch.matrixWorld).invert();
    const NX = 24, NY = 6, x0 = -0.85, x1 = 0.55, y0 = 0.3, y1 = 0.6; const uK = { value: 0 };
    for (const s of [1, -1]) { const P = [], UV = [], I = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = lerp(x0, x1, i / NX), y = lerp(y0, y1, j / NY), from = ch.localToWorld(new T.Vector3(x, y, s * 2)), dir = ch.localToWorld(new T.Vector3(x, y, 0)).sub(from).normalize();
        rc.set(from, dir); const h = rc.intersectObjects(meshes, false)[0]; let p = h ? h.point.clone().applyMatrix4(inv_) : new T.Vector3(x, y, s * 0.45); if (h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(inv_); p.addScaledVector(n, 0.006); }
        P.push(p.x, p.y, p.z); UV.push(s > 0 ? i / NX : 1 - i / NX, j / NY); if (i < NX && j < NY) { const a = j * (NX + 1) + i; I.push(...(s > 0 ? [a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1] : [a, a + NX + 2, a + 1, a, a + NX + 1, a + NX + 2])); } }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.computeVertexNormals();
      const m = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
      m.onBeforeCompile = (sh) => { sh.uniforms.uK = uK; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK;').replace('#include <map_fragment>', `#include <map_fragment>\n { float r = vMapUv.x; diffuseColor.a *= smoothstep(r - 0.02, r + 0.02, uK * 1.04); }`); };
      m.customProgramCacheKey = () => 'brDecal' + s; const me = new T.Mesh(geo, m); me.renderOrder = 4; mark(me, { noInk: true, noCheck: true, noFit: true, noTone: true }); ch.add(me); }
    U.decal = (k) => { uK.value = clamp(k); }; U.decal(o.decal === false ? 0 : 1); }
  else U.decal = () => {};
  return car; }

// ============================================================ shared set pieces
const lamp = (T, k, mOn, mOff, x, y, z, p) => { const g = k.group(x, y, z, 0, p); k.box(2.4, 0.1, 0.34, std(T, '#3a3e48', { roughness: 0.5 }), 0, 0.05, 0, { p: g, r: 0.01, cast: false }); const pn = k.box(2.3, 0.02, 0.26, mOn, 0, -0.005, 0, { p: g, r: 0, cast: false }); ghost(pn); pn.userData.noTone = true; return pn; };
function viewTex(T, kind = 'trees') { return canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb2ec'); gr.addColorStop(0.7, '#d8ecfa'); gr.addColorStop(1, '#f4f8fc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); const r = K.rng(kind.length);
  for (let i = 0; i < 26; i++) { const cx = r() * w, cy = h * (0.62 + r() * 0.2), rr = 40 + r() * 70; x.fillStyle = ['#7aa860', '#6a9a54', '#8ab870'][i % 3]; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); }
  x.fillStyle = '#9aa88a'; x.fillRect(0, h * 0.8, w, h * 0.2); x.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(r() * w, 40 + r() * 120, 90 + r() * 80, 18, 0, 0, TAU); x.fill(); } }); }
function floorTex(T, base = '#b4b8c0', seed = 3) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(40,44,56,${0.05 + r() * 0.08})` : `rgba(255,255,255,${0.05 + r() * 0.08})`; const s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s); }
  x.strokeStyle = 'rgba(60,64,76,.25)'; hx.strokeStyle = '#5a5a5a'; x.lineWidth = hx.lineWidth = 3; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(0, i * h / 2); x.lineTo(w, i * h / 2); x.stroke(); hx.beginPath(); hx.moveTo(0, i * h / 2); hx.lineTo(w, i * h / 2); hx.stroke(); } }, { strength: 0.8, rx: 1, ry: 1 }); }
function board(T, w, h, bg, lines, o = {}) { return canvasTex(T, w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); if (o.border) { x.strokeStyle = o.border; x.lineWidth = o.bw || 14; x.strokeRect(o.bw / 2 || 7, o.bw / 2 || 7, w - (o.bw || 14), h - (o.bw || 14)); } for (const [s, y, px, c, xx] of lines) txt(x, s, px, xx ?? w / 2, y, c || '#17121c'); }); }
const plane = (k, T, w, h, mat, x, y, z, ry = 0, o = {}) => k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, rot: [0, ry, 0], ...o });

// ============================================================ THE FACTORY
export async function factory(T, A, o = {}) { const g = new T.Group(); g.name = 'factory09'; const k = makeKit(T, g), X0 = -14, X1 = 14, Z0 = -9, Z1 = 7, HH = 7.5;
  const F = floorTex(T, '#b9bcc4', 11), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: 0.28 }); F.map.repeat.set(7, 4); F.normalMap.repeat.set(7, 4);
  const wallM = std(T, '#e6e4de', { roughness: 0.8 }), dadoM = std(T, '#4a505c', { roughness: 0.6 }), steel = std(T, '#2c3440', { roughness: 0.5, metalness: 0.4 }), alu = std(T, '#c4cad2', { roughness: 0.35, metalness: 0.6 }), dark = std(T, '#26282e', { roughness: 0.5 }),
    yel = std(T, '#f2c81e', { roughness: 0.5 }), wood = std(T, '#a8784a', { roughness: 0.6 }), rubber = std(T, '#22222a', { roughness: 0.85 }), green = std(T, GREEN, { roughness: 0.5 }), red = std(T, REDT, { roughness: 0.5 }), white = std(T, '#f4f2ec', { roughness: 0.5 }), glass = std(T, '#a8c8e0', { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.35 }), chrome = std(T, '#dfe4ea', { roughness: 0.2, metalness: 0.8 });
  k.box(X1 - X0, 0.1, Z1 - Z0 + 4, floorM, 0, -0.05, (Z0 + Z1) / 2 + 2, { r: 0, cast: false });
  // painted floor: car bay outline, walkway lines, hatched zone by the door
  const line = (w, d, x, z, m = yel) => k.box(w, 0.006, d, m, x, 0.003, z, { r: 0, cast: false });
  { const cx = 0, cz = -2.4, bw = 6.6, bd = 3.4; line(bw, 0.1, cx, cz - bd / 2); line(bw, 0.1, cx, cz + bd / 2); line(0.1, bd, cx - bw / 2, cz); line(0.1, bd, cx + bw / 2, cz); }
  line(X1 - X0 - 1, 0.08, 0, 1.0); line(X1 - X0 - 1, 0.08, 0, -6.0); for (let i = 0; i < 6; i++) k.box(0.12, 0.006, 1.2, yel, 11 + i * 0.4, 0.003, 3.6, { r: 0, cast: false, rot: [0, 0.6, 0] });
  // walls (no shadows): back z0, left x0 with three window openings, right x1
  k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(X1 - X0, 1.2, 0.04, dadoM, 0, 0.6, Z0 + 0.02, { r: 0, cast: false });
  const WZ = [-5.2, 0, 5.2], WY = [3.3, 6.1], WW = 3.4;
  { let z = Z0; for (const wz of WZ) { const a = wz - WW / 2; k.box(0.2, HH, a - z, wallM, X0 - 0.1, HH / 2, (z + a) / 2, { r: 0, cast: false }); z = wz + WW / 2; } k.box(0.2, HH, Z1 + 3 - z, wallM, X0 - 0.1, HH / 2, (z + Z1 + 3) / 2, { r: 0, cast: false });
    for (const wz of WZ) { k.box(0.2, WY[0], WW, wallM, X0 - 0.1, WY[0] / 2, wz, { r: 0, cast: false }); k.box(0.2, HH - WY[1], WW, wallM, X0 - 0.1, (HH + WY[1]) / 2, wz, { r: 0, cast: false });
      for (const [w, h, y, z] of [[0.12, WY[1] - WY[0], (WY[0] + WY[1]) / 2, wz - WW / 2], [0.12, WY[1] - WY[0], (WY[0] + WY[1]) / 2, wz + WW / 2], [0.08, WY[1] - WY[0], (WY[0] + WY[1]) / 2, wz], [0.08, 0.08, (WY[0] + WY[1]) / 2, wz]]) k.box(0.16, h, w, steel, X0 - 0.05, y, z, { r: 0.005, cast: false });
      k.box(0.16, 0.08, WW, steel, X0 - 0.05, (WY[0] + WY[1]) / 2, wz, { r: 0.005, cast: false }); k.box(0.3, 0.06, WW + 0.2, steel, X0 + 0.05, WY[0], wz, { r: 0.01, cast: false }); } }
  k.box(X1 - X0 + 0.4, 0.2, 0.2, wallM, 0, 0, Z1 + 3, { r: 0, cast: false }).visible = false;
  k.box(0.2, HH, Z1 - Z0 + 3, wallM, X1 + 0.1, HH / 2, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.04, 1.2, Z1 - Z0 + 3, dadoM, X1 - 0.02, 0.6, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  const VT = viewTex(T, 'factory'); const view = new T.Mesh(new T.PlaneGeometry(22, 8), new T.MeshBasicMaterial({ map: VT, toneMapped: false, fog: false })); view.rotation.y = Math.PI / 2; view.position.set(X0 - 1.6, 4.7, 0); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  // roof: trusses, purlins, lamp rows (5 rows along z)
  k.box(X1 - X0, 0.1, Z1 - Z0 + 3, std(T, '#d8d8d4', { roughness: 0.9 }), 0, HH + 0.05, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  for (let x = -12; x <= 12; x += 4) { k.box(0.14, 0.5, Z1 - Z0 + 3, steel, x, HH - 0.3, (Z0 + Z1 + 3) / 2, { r: 0.01, cast: false }); k.box(0.3, HH, 0.3, steel, x, HH / 2, Z0 + 0.15, { r: 0.01, cast: false }); }
  const lampOn = basic(T, '#fffbea'), lampOff = basic(T, '#6a6e78'), LZ = [-7.2, -4.4, -1.6, 1.2, 4.0], rows = LZ.map(z => [-9, -3, 3, 9].map(x => lamp(T, k, new T.MeshBasicMaterial({ color: '#fffbea', toneMapped: false }), lampOff, x, HH - 0.7, z)));
  // the back wall: trophy cabinet, TV, tyre racks, benches
  // trophy cabinet: wooden case, glass front, one long shelf (7 slots) at y 1.42 with a light strip
  const TC = [-11.1, Z0 + 0.38]; const nCab = g.children.length; k.box(3.4, 2.3, 0.06, wood, TC[0], 1.15, TC[1] - 0.27, { r: 0.01 }); for (const sx of [-1.68, 1.68]) k.box(0.06, 2.3, 0.56, wood, TC[0] + sx, 1.15, TC[1] - 0.02, { r: 0.01 }); k.box(3.42, 0.08, 0.58, wood, TC[0], 2.3, TC[1] - 0.02, { r: 0.01 }); k.box(3.42, 0.3, 0.58, wood, TC[0], 0.15, TC[1] - 0.02, { r: 0.01 }); k.box(3.2, 0.06, 0.42, white, TC[0], 1.39, TC[1], { r: 0.008 }); k.box(3.2, 0.06, 0.42, white, TC[0], 0.6, TC[1], { r: 0.008 });
  k.box(3.24, 1.9, 0.02, dark, TC[0], 1.25, TC[1] - 0.235, { r: 0, cast: false }); const ts = k.box(3.1, 0.02, 0.05, basic(T, '#fff4d8'), TC[0], 2.18, TC[1] + 0.12, { r: 0, cast: false }); ghost(ts);
  const plaqueT = board(T, 1024, 96, '#2a2430', [['RACE WINS', 50, 56, '#e8c040']]); plane(k, T, 3.0, 0.28, printed(T, plaqueT), TC[0], 2.35, TC[1] + 0.21);
  const cab = new T.Group(); cab.name = 'trophyCase'; g.children.slice(nCab).filter(m => m.isMesh && m !== ts).forEach(m => cab.add(m)); g.add(cab);   // the case as one group (window.QA.inside container)
  const trophySlots = [...Array(7)].map((_, i) => new T.Vector3(TC[0] - 1.35 + i * 0.45, 1.42, TC[1]));
  for (let i = 0; i < 4; i++) { const tr = trophy(T, i); tr.position.set(TC[0] - 1.2 + i * 0.8, 0.63, TC[1]); tr.scale.setScalar(1.4); g.add(tr); }   // older trophies on the lower shelf
  // the TV
  const TVP = new T.Vector3(-6.0, 3.5, Z0 + 0.1); k.box(3.8, 2.2, 0.12, dark, TVP.x, TVP.y, TVP.z, { r: 0.03, cast: false });
  const tvC = document.createElement('canvas'); tvC.width = 768; tvC.height = 432; const tvX = tvC.getContext('2d'), tvT = new T.CanvasTexture(tvC); tvT.colorSpace = T.SRGBColorSpace;
  const tvM = new T.Mesh(new T.PlaneGeometry(3.6, 2.03), new T.MeshBasicMaterial({ map: tvT, toneMapped: false })); tvM.position.set(TVP.x, TVP.y, TVP.z + 0.065); mark(tvM, { noInk: true, noCheck: true, noTone: true }); g.add(tvM);
  let tvKey = ''; const tv = (mode = 'race', t = 0) => { const key = mode === 'race' ? mode + Math.floor(t * 15) : mode; if (key === tvKey) return; tvKey = key; const x = tvX, w = 768, h = 432;
    if (mode === 'off') { x.fillStyle = '#16181e'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(40, 30, 300, 120); }
    else if (mode === 'quit') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = REDT; x.fillRect(0, 0, w, 70); x.fillRect(0, h - 70, w, 70); txt(x, 'NEWS', 40, 70, 36, '#ffffff'); txt(x, 'WE QUIT', 170, w / 2, h / 2 + 6, REDT, { stroke: '#7a0a10', lw: 6 }); txt(x, 'CAR MAKER LEAVES THE SPORT', 32, w / 2, h - 35, '#ffffff'); }
    else if (mode === 'logo') { x.fillStyle = '#16181e'; x.fillRect(0, 0, w, h); txt(x, 'THE TEAM', 110, w / 2, h / 2, WHITE, { stroke: GREEN, lw: 10 }); }
    else { const u = (t * 0.9) % 1; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aa8e8'); gr.addColorStop(0.45, '#cfe4f4'); gr.addColorStop(0.46, '#4a8a3a'); gr.addColorStop(0.6, '#5a6068'); gr.addColorStop(1, '#3a3e46'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#f4f4f4'; for (let i = 0; i < 8; i++) x.fillRect(((i * 120 - u * 960) % 960 + 960) % 960 - 100, 300, 60, 8);
      const cx = 380 + Math.sin(t * 2) * 30; x.fillStyle = WHITE; x.beginPath(); x.ellipse(cx, 300, 120, 26, 0, 0, TAU); x.fill(); x.fillStyle = REDT; x.fillRect(cx - 120, 296, 240, 8); x.fillStyle = '#1a1a1a'; for (const d of [-80, 80]) { x.beginPath(); x.arc(cx + d, 318, 24, 0, TAU); x.fill(); }
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0, 0, 220, 50); txt(x, 'LAP 12', 30, 110, 26, '#ffffff'); }
    tvT.needsUpdate = true; };
  tv('race', 0);
  // tyre racks
  for (let r = 0; r < 3; r++) { const x = -1.4 + r * 1.1; k.box(1.0, 0.05, 0.8, steel, x, 0.05, Z0 + 0.6, { r: 0.004 }); for (const sx of [-0.48, 0.48]) k.box(0.05, 2.6, 0.05, steel, x + sx, 1.3, Z0 + 0.25, { r: 0.004 });
    for (let j = 0; j < 4; j++) { k.cyl(0.33, 0.33, 0.3, rubber, x, 0.24 + j * 0.31, Z0 + 0.6, { seg: 24 }); k.cyl(0.2, 0.2, 0.31, alu, x, 0.24 + j * 0.31, Z0 + 0.6, { seg: 16 }); } }
  // benches with monitors (telemetry), tool chests
  const monC = document.createElement('canvas'); monC.width = 512; monC.height = 256; const monX = monC.getContext('2d'), monT = new T.CanvasTexture(monC); monT.colorSpace = T.SRGBColorSpace; let monKey = '';
  const monitors = (t) => { const key = Math.floor(t * 10); if (key === monKey) return; monKey = key; const x = monX; x.fillStyle = '#0e1626'; x.fillRect(0, 0, 512, 256); x.lineWidth = 3;
    for (const [c, a, f] of [['#c6f01e', 40, 0.06], ['#40c8ff', 25, 0.11], ['#ff6a4a', 18, 0.04]]) { x.strokeStyle = c; x.beginPath(); for (let i = 0; i < 512; i += 6) { const v = Math.sin((i + t * 120) * f) * a + Math.sin((i + t * 60) * f * 2.3) * a * 0.4; x.lineTo(i, 128 + v); } x.stroke(); }
    x.fillStyle = '#ffffff'; x.font = font(22); x.fillText('SPEED  ' + (280 + Math.floor(20 * Math.sin(t * 3))) + ' KM/H', 16, 30); monT.needsUpdate = true; };
  monitors(0); const monM = new T.MeshBasicMaterial({ map: monT, toneMapped: false });
  for (const bx of [4.2, 8.2, 12.0]) { const z = Z0 + 0.55; k.box(3.2, 0.06, 0.9, wood, bx, 0.9, z, { r: 0.01 }); for (const sx of [-1.5, 1.5]) for (const sz of [-0.38, 0.38]) k.box(0.06, 0.88, 0.06, steel, bx + sx, 0.44, z + sz, { r: 0.004 });
    k.box(3.1, 0.04, 0.8, steel, bx, 0.25, z, { r: 0.004 }); k.box(3.2, 1.2, 0.03, std(T, '#5a606c', { roughness: 0.7 }), bx, 1.6, Z0 + 0.02, { r: 0, cast: false });
    for (let i = 0; i < 9; i++) { const tx = bx - 1.4 + i * 0.34; k.box(0.03, 0.22 + (i % 3) * 0.06, 0.02, [chrome, red, dark][i % 3], tx, 1.9 - (i % 3) * 0.03, Z0 + 0.06, { r: 0.004 }); }
    for (const mx of [-0.8, 0.8]) { k.box(0.72, 0.44, 0.04, dark, bx + mx, 1.25, z - 0.1, { r: 0.01 }); const s = plane(k, T, 0.66, 0.38, monM, bx + mx, 1.25, z - 0.077); mark(s, { noInk: true, noCheck: true, noTone: true }); k.box(0.06, 0.3, 0.06, dark, bx + mx, 1.03, z - 0.12, { r: 0.004 }); }
    k.box(0.4, 0.03, 0.15, dark, bx, 0.945, z + 0.2, { r: 0.004 }); k.box(0.5, 0.12, 0.3, std(T, '#3a5a8a', { roughness: 0.5 }), bx - 1.2, 0.99, z + 0.1, { r: 0.02 }); }
  for (const cx of [-8.4, -7.6]) { k.box(0.72, 1.05, 0.5, std(T, '#2d3138', { roughness: 0.45 }), cx, 0.6, Z0 + 0.5, { r: 0.015 }); for (let i = 0; i < 6; i++) k.box(0.6, 0.012, 0.02, chrome, cx, 0.25 + i * 0.15, Z0 + 0.76, { r: 0.004 }); for (const sx of [-0.28, 0.28]) k.cyl(0.04, 0.04, 0.04, rubber, cx + sx, 0.04, Z0 + 0.5, { rot: [0, 0, Math.PI / 2], seg: 10 }); }
  const boardT = board(T, 1024, 256, '#2a2e38', [['RACE BAY', 128, 120, WHITE]], { border: GREEN, bw: 16 }); plane(k, T, 4.4, 1.1, printed(T, boardT), 8.2, 5.2, Z0 + 0.02);
  // right wall: tool board, parts shelves, roller door
  { const x = X1 - 0.02; const pegT = canvasTex(T, 512, 256, (c, w, h) => { c.fillStyle = '#8a929e'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(30,30,40,.4)'; for (let i = 8; i < w; i += 16) for (let j = 8; j < h; j += 16) c.fillRect(i, j, 3, 3); });
    plane(k, T, 4, 2, printed(T, pegT), x, 1.9, -5.5, -Math.PI / 2); for (let i = 0; i < 12; i++) { const z = -7.2 + i * 0.3; k.box(0.03, 0.3 + (i % 4) * 0.06, 0.04, [chrome, red, dark, yel][i % 4], x - 0.05, 2.1, z, { r: 0.006 }); }
    for (let j = 0; j < 4; j++) { k.box(0.6, 0.04, 3.4, steel, x - 0.32, 0.4 + j * 0.6, -1.4, { r: 0.004 }); for (let i = 0; i < 5; i++) k.box(0.42, 0.3, 0.5, [std(T, '#3a5a8a'), std(T, '#c8ccd4'), std(T, '#2a2a30')][(i + j) % 3], x - 0.32, 0.58 + j * 0.6, -2.8 + i * 0.68, { r: 0.02 }); }
    k.box(0.08, 4.4, 4.6, std(T, '#9aa2ac', { roughness: 0.5, metalness: 0.3 }), x - 0.04, 2.2, 3.6, { r: 0, cast: false }); for (let i = 0; i < 18; i++) k.box(0.1, 0.03, 4.6, steel, x - 0.06, 0.2 + i * 0.24, 3.6, { r: 0, cast: false }); }
  // spare nose cone and a front wing on trestles, a wheel gun on a trolley (dressing)
  { const wg = k.group(6.0, 0, 1.9, -0.2); k.box(1.9, 0.05, 0.6, std(T, '#f4f3ee', { roughness: 0.3 }), 0, 0.82, 0, { p: wg, r: 0.02 }); k.box(0.04, 0.3, 0.6, std(T, '#2a2a34'), -0.95, 0.9, 0, { p: wg, r: 0.01 }); k.box(0.04, 0.3, 0.6, std(T, '#2a2a34'), 0.95, 0.9, 0, { p: wg, r: 0.01 });
    for (const s of [-0.7, 0.7]) { k.box(0.06, 0.8, 0.06, steel, s, 0.4, -0.2, { p: wg, r: 0.004 }); k.box(0.06, 0.8, 0.06, steel, s, 0.4, 0.2, { p: wg, r: 0.004 }); } }
  // Ross's desk: steel frame, wood top, laptop, mug, lamp
  const DK = new T.Vector3(-0.6, 0.76, 1.8); { k.box(1.6, 0.04, 0.8, wood, DK.x, 0.74, DK.z, { r: 0.01 }); for (const sx of [-0.75, 0.75]) for (const sz of [-0.35, 0.35]) k.box(0.04, 0.72, 0.04, steel, DK.x + sx, 0.36, DK.z + sz, { r: 0.004 });
    const lap = k.group(DK.x - 0.5, 0.76, DK.z - 0.1, 0.35); k.box(0.34, 0.015, 0.24, dark, 0, 0.008, 0, { p: lap, r: 0.004 }); const scr = k.box(0.34, 0.22, 0.012, dark, 0, 0.12, -0.12, { p: lap, r: 0.004, rot: [-0.25, 0, 0] });
    k.cyl(0.04, 0.035, 0.09, white, DK.x + 0.58, 0.805, DK.z - 0.22, { seg: 14 }); }
  // ---- marks
  const marks = { car: new T.Vector3(0, 0, -2.4), desk: DK.clone(), ross: new T.Vector3(DK.x, 0, DK.z - 0.62), exec: new T.Vector3(DK.x + 0.1, 0, DK.z + 0.66), tv: TVP.clone().setZ(TVP.z + 0.07), trophy: trophySlots, trophyCase: new T.Vector3(TC[0], 0, TC[1]),
    staff: [[-2.6, -1.0], [2.4, -1.0], [3.1, -3.9], [-3.0, -4.0], [4.6, -7.4], [8.0, -7.4], [-6.0, -6.8], [1.0, 0.4]].map(([x, z]) => new T.Vector3(x, 0, z)), box: new T.Vector3(6.0, 0.845, 1.9), engineer: new T.Vector3(8.0, 0, -7.6), door: new T.Vector3(X1, 0, 3.6), windows: WZ.map(z => new T.Vector3(X0, 4.7, z)) };
  let tvMode = 'race';
  const update = (t, s = {}) => { const L = typeof s.lamps === 'function' ? s.lamps(t) : (s.lamps ?? 5); rows.forEach((r, i) => { const v = clamp(L - (rows.length - 1 - i)); r.forEach(p => { p.material.color.set('#fffbea').multiplyScalar(lerp(0.12, 5, v * v)); }); });
    const m = typeof s.tv === 'function' ? s.tv(t) : (s.tv || 'race'); tv(m, t); monitors(t); };
  return done(g, { kind: 'factory09', indoors: true, trophyCase: cab, bg: new T.Color('#1a1e28'), view, update, marks, tv, lamps: (L) => update(0, { lamps: L }), floorY: 0, classes: { wood: [wood], wall: [wallM, dadoM], metal: [steel, alu, chrome], paint: [dark, yel, green, red, white, rubber] }, mirror: [floorM] }); }

// ============================================================ THE RULES ROOM (technical check)
export async function rulesRoom(T, A) { const g = new T.Group(); g.name = 'rules09'; const k = makeKit(T, g), X0 = -8, X1 = 8, Z0 = -6, Z1 = 5, HH = 5;
  const F = floorTex(T, '#7c828e', 21), floorM = std(T, '#ffffff', { map: F.map, normalMap: F.normalMap, normalScale: new T.Vector2(0.3, 0.3), roughness: 0.35 }); F.map.repeat.set(4, 3); F.normalMap.repeat.set(4, 3);
  const wallM = std(T, '#dfe3ea', { roughness: 0.8 }), blue = std(T, '#1f3f7a', { roughness: 0.5 }), steel = std(T, '#3a4250', { roughness: 0.45, metalness: 0.5 }), plateM = std(T, '#b8bec8', { roughness: 0.25, metalness: 0.6 }), white = std(T, '#f4f2ec', { roughness: 0.6 }), dark = std(T, '#26282e', { roughness: 0.5 }), wood = std(T, '#8a6a4a', { roughness: 0.55 });
  k.box(X1 - X0 + 2, 0.1, Z1 - Z0 + 4, floorM, 0, -0.05, (Z0 + Z1) / 2 + 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, 0.2, wallM, 0, HH / 2, Z0 - 0.1, { r: 0, cast: false }); k.box(X1 - X0, 0.9, 0.04, blue, 0, 0.45, Z0 + 0.02, { r: 0, cast: false });
  k.box(0.2, HH, Z1 - Z0 + 3, wallM, X0 - 0.1, HH / 2, (Z0 + Z1 + 3) / 2, { r: 0, cast: false }); k.box(0.04, 0.9, Z1 - Z0 + 3, blue, X0 + 0.02, 0.45, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  const WZ = [-3.5, 1.5], WY = [2.6, 4.6], WW = 2.6; { let z = Z0; for (const wz of WZ) { const a = wz - WW / 2; k.box(0.2, HH, a - z, wallM, X1 + 0.1, HH / 2, (z + a) / 2, { r: 0, cast: false }); z = wz + WW / 2; } k.box(0.2, HH, Z1 + 3 - z, wallM, X1 + 0.1, HH / 2, (z + Z1 + 3) / 2, { r: 0, cast: false });
    for (const wz of WZ) { k.box(0.2, WY[0], WW, wallM, X1 + 0.1, WY[0] / 2, wz, { r: 0, cast: false }); k.box(0.2, HH - WY[1], WW, wallM, X1 + 0.1, (HH + WY[1]) / 2, wz, { r: 0, cast: false }); k.box(0.14, 0.08, WW, steel, X1, (WY[0] + WY[1]) / 2, wz, { r: 0.004, cast: false }); k.box(0.14, WY[1] - WY[0], 0.08, steel, X1, (WY[0] + WY[1]) / 2, wz, { r: 0.004, cast: false }); } }
  k.box(0.04, 0.9, Z1 - Z0 + 3, blue, X1 - 0.02, 0.45, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  const view = new T.Mesh(new T.PlaneGeometry(16, 6), new T.MeshBasicMaterial({ map: viewTex(T, 'rules'), toneMapped: false, fog: false })); view.rotation.y = -Math.PI / 2; view.position.set(X1 + 1.4, 3.4, -1); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.1, Z1 - Z0 + 3, std(T, '#e8e8e6', { roughness: 0.9 }), 0, HH + 0.05, (Z0 + Z1 + 3) / 2, { r: 0, cast: false });
  for (const z of [-4, -1, 2]) for (const x of [-4, 0, 4]) { const p = k.box(1.6, 0.03, 0.5, basic(T, '#fffaf0'), x, HH - 0.02, z, { r: 0, cast: false }); ghost(p); }
  // the reference plate with an engraved grid, the measuring gantry
  const CAR = new T.Vector3(1.2, 0, -1.6); const gridT = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#b8bec8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(30,40,60,.45)'; x.lineWidth = 2; for (let i = 0; i <= w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 32) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    x.strokeStyle = '#d82a1e'; x.lineWidth = 6; x.strokeRect(40, 60, w - 80, h - 120); txt(x, 'REFERENCE PLANE', 30, w / 2, 30, '#2a3448'); });
  k.box(6.4, 0.04, 2.8, printed(T, gridT, { rough: 0.3, m: { metalness: 0.5 } }), CAR.x, 0.02, CAR.z, { r: 0.004 });
  for (const sx of [-3.0, 3.0]) { k.box(0.14, 2.6, 0.14, std(T, '#f2c81e', { roughness: 0.4 }), CAR.x + sx, 1.3, CAR.z - 1.6, { r: 0.01 }); } k.box(6.2, 0.16, 0.16, std(T, '#f2c81e', { roughness: 0.4 }), CAR.x, 2.6, CAR.z - 1.6, { r: 0.01 });
  for (let i = 0; i < 5; i++) k.box(0.04, 0.5, 0.04, steel, CAR.x - 2 + i, 2.3, CAR.z - 1.6, { r: 0.004 });
  // wall boards: TECHNICAL CHECK, templates with car outlines, a weight display
  plane(k, T, 4.6, 1.0, printed(T, board(T, 1024, 220, '#1f3f7a', [['TECHNICAL CHECK', 115, 96, '#ffffff']], { border: '#f2c81e', bw: 14 })), 1.2, 4.0, Z0 + 0.02);
  const tmplT = canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a3a6a'; x.lineWidth = 6; x.beginPath(); x.moveTo(40, 190); x.lineTo(470, 190); x.lineTo(470, 160); x.lineTo(340, 140); x.lineTo(260, 90); x.lineTo(190, 110); x.lineTo(80, 120); x.lineTo(50, 80); x.lineTo(30, 80); x.lineTo(30, 180); x.closePath(); x.stroke(); for (const c of [110, 400]) { x.beginPath(); x.arc(c, 190, 36, 0, TAU); x.stroke(); } txt(x, 'MAX', 26, 450, 40, '#d82a1e'); });
  for (const [x, y] of [[-5.6, 2.6], [-3.4, 2.6], [-5.6, 1.5]]) { k.box(1.9, 0.98, 0.04, steel, x, y, Z0 + 0.02, { r: 0.01, cast: false }); plane(k, T, 1.8, 0.9, printed(T, tmplT), x, y, Z0 + 0.05); }
  const wT = board(T, 512, 200, '#101418', [['WEIGHT', 50, 40, '#8ad0ff'], ['605 KG', 135, 90, '#c6f01e']]); k.box(1.3, 0.56, 0.08, dark, 5.6, 2.6, Z0 + 0.05, { r: 0.02, cast: false }); const wm = plane(k, T, 1.2, 0.47, basic(T, '#ffffff', { map: wT }), 5.6, 2.6, Z0 + 0.1); mark(wm, { noInk: true, noTone: true });
  // the long table for the rule book (top y 0.8), two chairs, a clipboard
  const TB = new T.Vector3(-2.6, 0.8, 1.8); k.box(2.4, 0.05, 0.9, wood, TB.x, 0.775, TB.z, { r: 0.012 }); for (const sx of [-1.1, 1.1]) for (const sz of [-0.38, 0.38]) k.box(0.05, 0.75, 0.05, steel, TB.x + sx, 0.375, TB.z + sz, { r: 0.004 });
  k.box(0.24, 0.01, 0.32, std(T, '#8a6a3a'), TB.x + 0.85, 0.805, TB.z + 0.1, { r: 0.003 }); k.box(0.2, 0.004, 0.27, white, TB.x + 0.85, 0.812, TB.z + 0.12, { r: 0 });
  // tool trolley, cones, a tyre on the floor
  { const tg = k.group(-5.8, 0, -2.6, 0.3); k.box(0.8, 0.04, 0.5, steel, 0, 0.85, 0, { p: tg, r: 0.004 }); k.box(0.8, 0.04, 0.5, steel, 0, 0.35, 0, { p: tg, r: 0.004 }); for (const sx of [-0.38, 0.38]) for (const sz of [-0.23, 0.23]) k.box(0.03, 0.85, 0.03, steel, sx, 0.43, sz, { p: tg, r: 0.003 });
    for (let i = 0; i < 4; i++) k.box(0.06, 0.04, 0.3, [dark, std(T, '#d82a1e'), std(T, '#f2c81e'), dark][i], -0.28 + i * 0.18, 0.89, 0, { p: tg, r: 0.008 }); }
  for (const [x, z] of [[-1.8, -0.1], [4.4, -0.1]]) k.cyl(0.04, 0.16, 0.42, std(T, '#ff7a1c', { roughness: 0.5 }), x, 0.21, z, { seg: 16 });
  const marks = { car: CAR.clone(), table: TB.clone(), official: new T.Vector3(TB.x, 0, TB.z - 0.65), kneel: new T.Vector3(CAR.x - 0.3, 0, CAR.z + 1.25), gantry: new T.Vector3(CAR.x, 2.6, CAR.z - 1.6) };
  return done(g, { kind: 'rules09', indoors: true, bg: new T.Color('#1a1e28'), view, update: () => {}, marks, floorY: 0, classes: { wood: [wood], wall: [wallM], metal: [steel, plateM], paint: [blue, white, dark] }, mirror: [floorM] }); }

// ============================================================ THE COURTROOM
export async function court(T, A) { const g = new T.Group(); g.name = 'court09'; const k = makeKit(T, g), X0 = -8, X1 = 8, Z0 = -7, Z1 = 6.5, HH = 6;
  const carpet = K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = '#2a4a7a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '10,20,40' : '120,150,200'},${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 2, 2); } x.strokeStyle = 'rgba(200,170,90,.3)'; x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20); }, { strength: 1.0 });
  const floorM = std(T, '#ffffff', { map: carpet.map, normalMap: carpet.normalMap, roughness: 0.95 }); carpet.map.repeat.set(6, 5); carpet.normalMap.repeat.set(6, 5);
  const woodF = std(T, '#8a5a34', { roughness: 0.32 }), panel = std(T, '#9a6a40', { roughness: 0.5 }), panelD = std(T, '#6a4426', { roughness: 0.5 }), plaster = std(T, '#ece2cc', { roughness: 0.85 }), leather = std(T, '#5a1e22', { roughness: 0.5 }), green = std(T, '#2f5a3e', { roughness: 0.6 }), brass = std(T, '#d0a040', { roughness: 0.3, metalness: 0.7 }), dark = std(T, '#26242c', { roughness: 0.5 }), white = std(T, '#f4f2ec', { roughness: 0.6 });
  k.box(X1 - X0, 0.1, Z1 - Z0, floorM, 0, -0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  // walls: wood panels to 2.4 m, plaster above; windows in the +x wall
  const wallRun = (len, x, z, ry) => { const w = k.group(x, 0, z, ry); k.box(len, HH, 0.2, plaster, 0, HH / 2, -0.1, { p: w, r: 0, cast: false }); k.box(len, 2.4, 0.06, panel, 0, 1.2, 0.03, { p: w, r: 0, cast: false }); k.box(len, 0.1, 0.1, panelD, 0, 2.42, 0.06, { p: w, r: 0.01, cast: false }); k.box(len, 0.16, 0.08, panelD, 0, 0.08, 0.06, { p: w, r: 0.01, cast: false });
    for (let u = -len / 2 + 0.6; u < len / 2 - 0.3; u += 1.2) k.box(0.9, 1.6, 0.03, panelD, u, 1.25, 0.075, { p: w, r: 0.01, cast: false }); return w; };
  wallRun(X1 - X0, 0, Z0, 0); wallRun(Z1 - Z0, X0, (Z0 + Z1) / 2, Math.PI / 2);
  // front wall with the double doors (z1, facing -z), door opening x -1.1..1.1, h 2.7
  { const DW = 1.1, DH = 2.7; for (const [x0, x1] of [[X0, -DW], [DW, X1]]) { const w = k.group((x0 + x1) / 2, 0, Z1, Math.PI); k.box(x1 - x0, HH, 0.2, plaster, 0, HH / 2, -0.1, { p: w, r: 0, cast: false }); k.box(x1 - x0, 2.4, 0.06, panel, 0, 1.2, 0.03, { p: w, r: 0, cast: false }); k.box(x1 - x0, 0.1, 0.1, panelD, 0, 2.42, 0.06, { p: w, r: 0.01, cast: false }); }
    k.box(2 * DW, HH - DH, 0.2, plaster, 0, (HH + DH) / 2, Z1 + 0.1, { r: 0, cast: false }); for (const s of [-1, 1]) k.box(0.14, DH + 0.1, 0.3, panelD, s * (DW + 0.07), (DH + 0.1) / 2, Z1, { r: 0.01, cast: false }); k.box(2 * DW + 0.4, 0.16, 0.3, panelD, 0, DH + 0.08, Z1, { r: 0.01, cast: false });
    const sign = board(T, 512, 128, '#2a2430', [['COURT 1', 64, 64, '#e8c040']]); plane(k, T, 1.0, 0.25, printed(T, sign), 0, DH + 0.5, Z1 - 0.03, Math.PI);
    // the hall beyond the doors: bright corridor
    k.box(4, 3.2, 0.1, std(T, '#f4ecd8', { roughness: 0.8 }), 0, 1.6, Z1 + 2.2, { r: 0, cast: false }); k.box(4, 0.06, 2.2, std(T, '#c8b89a', { roughness: 0.5 }), 0, -0.02, Z1 + 1.1, { r: 0, cast: false });
    const hallL = new T.Mesh(new T.PlaneGeometry(2.2, 2.7), basic(T, '#fff6e4')); hallL.position.set(0, 1.35, Z1 + 2.14); ghost(hallL); g.add(hallL); }
  const doorL = new T.Group(), doorR = new T.Group(); doorL.position.set(-1.1, 0, 6.42); doorR.position.set(1.1, 0, 6.42); g.add(doorL, doorR);
  for (const [d, s] of [[doorL, 1], [doorR, -1]]) { const kd = makeKit(T, d); kd.box(1.08, 2.66, 0.06, panel, s * 0.55, 1.34, 0, { r: 0.01 }); for (const y of [0.75, 1.95]) kd.box(0.8, 0.9, 0.02, panelD, s * 0.55, y, -0.035, { r: 0.008 }); kd.box(0.3, 0.4, 0.015, std(T, '#cfe0ea', { roughness: 0.1 }), s * 0.55, 1.95, -0.05, { r: 0 }); kd.box(0.04, 0.3, 0.04, brass, s * 0.95, 1.1, -0.07, { r: 0.01 }); }
  // +x wall with windows
  { const WZ = [-4.0, 0.5, 5.0], WY = [2.9, 5.5], WW = 1.7; let z = Z0; for (const wz of WZ) { const a = wz - WW / 2; k.box(0.2, HH, a - z, plaster, X1 + 0.1, HH / 2, (z + a) / 2, { r: 0, cast: false }); z = wz + WW / 2; } k.box(0.2, HH, Z1 - z, plaster, X1 + 0.1, HH / 2, (z + Z1) / 2, { r: 0, cast: false });
    for (const wz of WZ) { k.box(0.2, WY[0], WW, plaster, X1 + 0.1, WY[0] / 2, wz, { r: 0, cast: false }); k.box(0.2, HH - WY[1], WW, plaster, X1 + 0.1, (HH + WY[1]) / 2, wz, { r: 0, cast: false }); k.box(0.14, 0.07, WW, white, X1, (WY[0] + WY[1]) / 2, wz, { r: 0.004, cast: false }); k.box(0.14, WY[1] - WY[0], 0.07, white, X1, (WY[0] + WY[1]) / 2, wz, { r: 0.004, cast: false }); k.box(0.3, 0.06, WW + 0.2, white, X1 - 0.08, WY[0], wz, { r: 0.008, cast: false }); }
    k.box(0.06, 2.4, Z1 - Z0, panel, X1 - 0.03, 1.2, (Z0 + Z1) / 2, { r: 0, cast: false }); k.box(0.1, 0.1, Z1 - Z0, panelD, X1 - 0.06, 2.42, (Z0 + Z1) / 2, { r: 0.01, cast: false }); }
  const view = new T.Mesh(new T.PlaneGeometry(18, 7), new T.MeshBasicMaterial({ map: viewTex(T, 'court'), toneMapped: false, fog: false })); view.rotation.y = -Math.PI / 2; view.position.set(X1 + 1.5, 4.2, 0); mark(view, { noInk: true, noCheck: true, noTone: true }); g.add(view);
  k.box(X1 - X0, 0.1, Z1 - Z0, plaster, 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false }); for (let z = -6; z <= 6; z += 3) k.box(X1 - X0, 0.3, 0.3, panelD, 0, HH - 0.15, z, { r: 0.01, cast: false });
  for (const z of [-4.5, -0.5, 3.5]) for (const x of [-4, 0, 4]) { k.cyl(0.03, 0.03, 1.2, brass, x, HH - 0.6, z, { seg: 6, cast: false }); const b = k.sph(0.22, basic(T, '#fff2d0'), x, HH - 1.25, z, { cast: false }); ghost(b); }
  // the judges' bench: platform, panelled front, desk, three high-backed chairs, a plaque on the wall
  k.box(12, 0.6, 2.4, panelD, 0, 0.3, -5.8, { r: 0.01 }); k.box(9, 1.55, 0.2, panel, 0, 0.775, -4.6, { r: 0.012 }); for (let x = -4; x <= 4; x += 1.1) k.box(0.9, 1.1, 0.03, panelD, x, 0.8, -4.49, { r: 0.008 });
  k.box(9.2, 0.07, 0.75, woodF, 0, 1.585, -4.85, { r: 0.012 }); k.box(9, 0.05, 0.5, green, 0, 1.6, -4.95, { r: 0.004 });
  const judges = [-2.2, 0, 2.2].map(x => { const c = k.group(x, 0.6, -5.75, 0); k.box(0.62, 0.08, 0.56, leather, 0, 0.48, 0, { p: c, r: 0.03 }); k.box(0.66, 1.4, 0.1, leather, 0, 1.15, -0.3, { p: c, r: 0.04 }); k.box(0.06, 0.45, 0.06, dark, -0.25, 0.22, 0.2, { p: c, r: 0.01 }); k.box(0.06, 0.45, 0.06, dark, 0.25, 0.22, 0.2, { p: c, r: 0.01 }); return new T.Vector3(x, 1.08, -5.7); });
  const plq = board(T, 1024, 300, '#3a2a20', [['COURT OF APPEAL', 110, 96, '#e8c040'], ['THE RULES OF RACING', 220, 54, '#f4e8c8']], { border: '#d0a040', bw: 16 }); k.box(4.4, 1.35, 0.06, panelD, 0, 3.6, Z0 + 0.06, { r: 0.02, cast: false }); plane(k, T, 4.2, 1.23, printed(T, plq), 0, 3.6, Z0 + 0.1);
  // gavel block and gavel on the bench (the gavel is a separate prop for B: marks.gavel)
  k.cyl(0.08, 0.09, 0.04, woodF, 0.5, 1.64, -4.7, { seg: 20 });
  // parties' tables and chairs
  const tbl = (cx) => { k.box(2.8, 0.05, 0.9, woodF, cx, 0.74, -1.6, { r: 0.012 }); k.box(2.7, 0.62, 0.04, panel, cx, 0.42, -1.18, { r: 0.006 }); for (const sx of [-1.3, 1.3]) k.box(0.08, 0.72, 0.8, panel, cx + sx, 0.36, -1.6, { r: 0.008 }); for (let i = 0; i < 3; i++) k.box(0.21, 0.004, 0.297, white, cx - 0.9 + i * 0.85, 0.767, -1.7, { r: 0, rot: [0, 0.1 * (i - 1), 0] });
    const seats = [-0.9, 0, 0.9].map(dx => { const c = k.group(cx + dx, 0, -0.75, 0); k.box(0.5, 0.06, 0.48, leather, 0, 0.45, 0, { p: c, r: 0.03 }); k.box(0.5, 0.55, 0.06, leather, 0, 0.78, 0.22, { p: c, r: 0.03 }); for (const sx of [-0.21, 0.21]) for (const sz of [-0.2, 0.2]) k.box(0.04, 0.44, 0.04, dark, sx, 0.22, sz, { p: c, r: 0.006 }); return new T.Vector3(cx + dx, 0.48, -0.75); }); return seats; };
  const chairsL = tbl(-3.2), chairsR = tbl(3.2);
  // the bar rail with a gate, public benches
  for (const [x0, x1] of [[-7.6, -0.6], [0.6, 7.6]]) { k.box(x1 - x0, 0.06, 0.12, woodF, (x0 + x1) / 2, 0.95, 0.2, { r: 0.01 }); for (let x = x0; x <= x1 + 0.01; x += 0.35) k.box(0.04, 0.92, 0.04, panel, x, 0.46, 0.2, { r: 0.006 }); }
  for (const z of [1.8, 2.9, 4.0, 5.1]) for (const s of [-1, 1]) { const cx = s * 4.1; k.box(6.4, 0.06, 0.42, woodF, cx, 0.45, z, { r: 0.012 }); k.box(6.4, 0.5, 0.06, woodF, cx, 0.75, z + 0.22, { r: 0.01 }); for (const sx of [-3.0, 0, 3.0]) k.box(0.06, 0.44, 0.4, panel, cx + sx, 0.22, z, { r: 0.006 }); }
  // flags on poles (plain colours), a clock
  for (const [x, c] of [[-5.6, '#2a4a7a'], [5.6, '#6a1e22']]) { k.cyl(0.025, 0.025, 2.6, brass, x, 1.9, -5.4, { seg: 8 }); k.cyl(0.18, 0.22, 0.06, dark, x, 0.63, -5.4, { seg: 14 }); const f = new T.Mesh(new T.PlaneGeometry(0.7, 1.0), std(T, c, { roughness: 0.8, side: T.DoubleSide })); f.position.set(x + 0.37, 2.6, -5.4); f.castShadow = true; f.userData.noCheck = true; g.add(f); }
  const marks = { judges, gavel: new T.Vector3(0.5, 1.66, -4.7), bench: new T.Vector3(0, 1.585, -4.85), tableL: new T.Vector3(-3.2, 0.765, -1.6), tableR: new T.Vector3(3.2, 0.765, -1.6), chairsL, chairsR,
    doorIn: new T.Vector3(0, 0, 5.6), aisle: new T.Vector3(0, 0, 2.0), gate: new T.Vector3(0, 0, 0.2), witness: new T.Vector3(4.2, 0, -3.6), doors: new T.Vector3(0, 0, 6.42) };
  const doors = (kk) => { const a = 1.6 * ease(0, 1, kk); doorL.rotation.y = -a; doorR.rotation.y = a; };
  doors(0);
  return done(g, { kind: 'court09', indoors: true, bg: new T.Color('#1e1a18'), view, update: () => {}, doors, marks, floorY: 0, classes: { wood: [woodF, panel, panelD], wall: [plaster], cloth: [floorM, green], metal: [brass], paint: [leather, dark, white] }, mirror: [woodF] }); }

// ============================================================ MELBOURNE (pits1998, dry and sunny) + podium
export async function melbourne(X) { const T = X.THREE, G = await PITS.buildPits(X), U = G.userData;
  U.rain.visible = false; U.rain.userData.level(0); U.mirror(false); U.setMirror = U.mirror; U.mirror = []; U.marshalFlag(null);   // the page reads userData.mirror as studio.js's list of mirror materials
  // dry ground: patch the wet-ground shader (no puddles, no sheen, lighter asphalt)
  G.traverse(o => { if (!o.isMesh || !o.material || o.material.name !== 'wetGround') return; const m = o.material, prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace('vec3 cT = vec3(0.062, 0.074, 0.108), cP = vec3(0.105, 0.122, 0.165)', 'vec3 cT = vec3(0.155, 0.158, 0.172), cP = vec3(0.2, 0.205, 0.22)')
      .replace('float pud = smoothstep(0.575, 0.60, pd) * asph;', 'float pud = 0.0;').replace('float rim = (smoothstep(0.55, 0.575, pd) - smoothstep(0.575, 0.60, pd)) * asph;', 'float rim = 0.0;').replace('float k = gRefl * fr;', 'float k = 0.0;'); };
    m.customProgramCacheKey = () => 'dryGround2009'; m.needsUpdate = true; });
  // no umbrellas (they ride on the fence crowd): the DoubleSide vertex-coloured dome mesh
  G.children.forEach(o => { if (o.isMesh && o.material && o.material.vertexColors && o.material.side === T.DoubleSide && o.userData.tick && o.geometry.index && !o.material.map) o.visible = false; });
  if (U.BK && U.BK.userData.lit) { U.BK.userData.lit.value = 1.12; U.BK.userData.tint.value.set('#fff4e2'); }
  // podium in the pit lane in front of garages 13-14 (x ~20), facing -z
  const P = new T.Group(); P.name = 'podium'; G.add(P); const k = makeKit(T, P), wht = std(T, '#f4f3ee', { roughness: 0.5 }), dk = std(T, '#22242c', { roughness: 0.5 }), gr = std(T, GREEN, { roughness: 0.5 }), PX = 20, PZ = 9.6;
  const steps = [[0, 1.2], [-1.25, 0.85], [1.25, 0.6]].map(([dx, h]) => { k.box(1.2, h, 1.1, wht, PX + dx, h / 2, PZ, { r: 0.02 }); k.box(1.22, 0.06, 1.12, dk, PX + dx, h - 0.03, PZ, { r: 0.01 }); return new T.Vector3(PX + dx, h, PZ); });
  const num = (n, x, h) => { const t = board(T, 128, 128, '#f4f3ee', [[String(n), 66, 100, '#22242c']]); plane(k, T, 0.4, 0.4, printed(T, t), x, h * 0.55, PZ - 0.56, Math.PI); };
  num(1, PX, 1.2); num(2, PX - 1.25, 0.85); num(3, PX + 1.25, 0.6);
  const bd = board(T, 1536, 512, '#1a1e2c', [['RACE 1', 150, 170, '#ffffff'], ['MELBOURNE', 350, 150, GREEN]], { border: '#ffffff', bw: 18 }); k.box(5.0, 2.0, 0.1, dk, PX, 2.9, PZ + 0.75, { r: 0.02 }); plane(k, T, 4.8, 1.6, printed(T, bd), PX, 2.9, PZ + 0.69, Math.PI);
  for (const sx of [-2.4, 2.4]) k.box(0.1, 3.9, 0.1, dk, PX + sx, 1.95, PZ + 0.75, { r: 0.01 }); k.box(3.9, 0.02, 1.3, gr, PX, 0.01, PZ - 1.2, { r: 0, cast: false });
  P.traverse(q => { if (q.isMesh) q.userData.noCheck = q.userData.noCheck ?? false; });
  U.marks.podium = steps; U.podiumMats = [wht, dk, gr]; U.indoors = false; U.classes = { paint: [wht, dk, gr] }; U.wind = [];
  return G; }
