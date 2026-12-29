// Second-half sets and props for ep 065 "the man who won the lottery 14 times" (beats 7-13, agent B): 1992 America, the draw,
// the investigation, the raffle analogy and the island. Same kit as dia1996b.js: painted canvas textures (kit.js paint), bevelled
// shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps, CC models from the pack (assets.js).
// 1 unit = 1 m, y up, floor y = 0, front +z, the camera side open. Every set / update is a pure function of its arguments.
// No real lottery names, logos, shop chains or brands: the lottery is "STATE LOTTO", shops have invented names.
//
//   import * as LB from '../../prototypes/ricks-look/lotto1992b.js';
// ---- SETS (Groups for X.addSet) ----
//   LB.usMap(T)       INDOOR-lit 3D table map of the USA in a chart-blue sea: fields, mountains, little towns and trees. One eastern
//     state rises and glows (set.state 0..1), a red pin drops on it (pin), a STATE LOTTO tag pops (tag). Out in the Atlantic two
//     towers grow: a ticket stack priced 7,000,000 TICKETS / $7,000,000 (tick 0..1) and a gold jackpot tower $27,000,000, almost
//     four times taller (jack 0..1). A toy airliner flies in from the Pacific (plane 0..1). marks: state, pin, tick, jack, west.
//     userData.set({ t, plane, state, pin, tag, tick, jack, count (0..1 counter roll on the ticket tag) }).
//   LB.shop92(T, A)   INDOOR 1992 corner shop: lino floor, shelves of generic goods, drinks fridge, the counter (top y 0.95, front
//     face z = -0.35) with a ticket terminal printing a nonstop ribbon of tickets into a box, a till, a STATE LOTTO poster, a front
//     window onto the street. marks: clerk (behind the counter, faces +z), terminal, stack (floor spot of the box stack, x +1.4),
//     door. userData.set({ t, stack 0..1 (how many boxes stand on the stack), print 0..1 }).
//   LB.street92(T, A) OUTDOOR a 1992 shopping street: three shopfronts with invented names, pavement (y 0.12), road (z > 3), a
//     delivery van at the kerb, lamps, hydrant, bins. marks: doors[3] (pavement spots in front of each door), van (rear doors).
//   LB.drawStudio(T)  INDOOR 1992 TV draw: blue starry backdrop with a STATE LOTTO sign, a glass ball machine (centre (0, 1.45, -1),
//     radius 0.55) blowing 24 numbered balls, a chute and a rack of six drawn balls, a number board. marks: presenter, machine.
//     userData.set({ t, drawn 0..6 (fractions: the next ball rides the chute) }).
//   LB.motel92(T)     INDOOR the team's motel room: boxes of tickets piled to the ceiling, a TV on a stand showing the drawn numbers,
//     a lamp, a bed edge. marks: mandel (stands, faces +z), tv. userData.set({ t, k (numbers on the TV 0..1) }).
//   LB.office92(T, A) INDOOR the investigators' office: desk, lamp, filing cabinets, blinds, and a wall RULES board (marks.board,
//     faces +z, centre y 1.6): userData.set({ rule5 0..1 }) stamps on a new red line. marks: desk, chair, board, stand.
//   LB.fete(T, A)     OUTDOOR school fete: grass, a brick school, bunting, stalls, the raffle table (marks.table, top y 0.76) with
//     a prize teddy and a RAFFLE sign. marks: table, kid (in front of the table), seller (behind it), prize.
//   LB.beach(T)       OUTDOOR tropical island beach: sand, sea (userData.sea, set({ t })), palms, a lounger (marks.chair {p, yaw},
//     seat height marks.seatH), a parasol, a side table with a coconut drink, far islands.
// ---- PROPS ----
//   LB.ticket(T)      a hand-held lotto slip (0.16 x 0.075 m, face +z, origin centre), thick enough not to flicker.
//   LB.ticketBox(T)   a carton of tickets (0.5 x 0.32 x 0.36, origin floor centre), lid open showing bundled slips.
//   LB.ruleBook(T)    an open binder of rules: userData.set({ flip }) (flip 0.. pages turn one per unit; origin spine bottom).
//   LB.stamp(T)       a rubber stamp (origin at the rubber face, handle up +y).
//   LB.cheque(T, o)   a giant presentation cheque 1.4 x 0.62 (face +z, origin centre); o.amount.
//   LB.bucket(T)      a raffle bucket full of tickets: userData.set({ fill 0..1 }) (origin floor centre, rim y 0.3).
//   LB.armful(T)      a heap of raffle tickets a kid hugs (origin centre).
//   LB.teddy(T)       a big prize teddy with a rosette (origin floor centre, 0.75 m tall).
//   LB.drink(T)       a coconut drink with a straw and umbrella.
//   LB.label / LB.pop  ink label sprites (pop: depthTest off).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { MATS } from './dia1996b.js';
import { palm, farIsland } from './nature.js';
export const label = labelSprite;
export function pop(T, text, o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffffff', h: o.h ?? 0.5, strokeW: o.sw ?? 36, bg: o.bg }); s.material.depthTest = false; s.renderOrder = 9; s.userData.noCheck = s.userData.noFit = true; return s; }

const TAU = Math.PI * 2, INKC = '#17121c';
const C = new WeakMap(), cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const finish = (T, root) => { root.updateMatrixWorld(true); mergeStatic(T, root); root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const screen = (T, w, h, tex) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); m.material.userData.noTone = true; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
const pointLamp = (T, root, lamps, x, y, z, I = 6, R = 12, col = '#ffeed0') => { const L = new T.PointLight(col, I, R, 1.4); L.position.set(x, y, z); root.add(L); lamps.push(L); return L; };
function room(T, k, X0, X1, Z0, Z1, HH, floor, wall, o = {}) { const W = X1 - X0, D = Z1 - Z0, M = MATS(T);
  k.box(W, 0.1, D, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, uv: o.fuv || [W / 2, D / 2] });
  k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z0 - 0.06, { r: 0, uv: [W / 2, HH / 2] });
  if (!o.noL) k.box(0.12, HH, D, wall, X0 - 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] });
  if (!o.noR) k.box(0.12, HH, D, wall, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] });
  if (!o.noCeil) k.box(W, 0.1, D, o.ceil || M.cream, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0 }); }
const S = (T, color, o = {}) => cache(T, 'S' + color + JSON.stringify(o), () => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o }));
const LIT = (o = {}) => ({ tone: { lit: [1.56, 1.48, 1.34], shade: [0.55, 0.55, 0.7], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.38, ...(o.tone || {}) }, head: o.head || [1, 0.96, 0.9],
  env: { hemi: ['#fff6ea', '#5a5a6a', 1.5], sun: ['#fff0d8', 2.5], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#3a4050', 20, 80], exp: 0.84, ...(o.env || {}) } });
const indoor = (T, root, kind, light, sunDir, lamps, marks, extra = {}) => { const V = T.Vector3; root.userData = { kind, indoor: true, light, sunDir: new V(...sunDir).normalize(), lamps, fog: light.env.fog, noClouds: true, marks, ...extra }; return root; };

// ---------------------------------------------------------------- textures ----------------------------------------
function linoTex(T, a = '#e8e2d2', b = '#b84a3a', n = 8) { return cache(T, 'lino' + a + b, () => K.paint(T, 512, 512, (x, hx, w, h) => { const s = w / n; hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); const r = K.rng(4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = sh((i + j) % 2 ? a : b, 0.95 + r() * 0.08); x.fillRect(i * s, j * s, s, s); }
  hx.fillStyle = '#707070'; for (let i = 0; i <= n; i++) { hx.fillRect(i * s - 1, 0, 2, h); hx.fillRect(0, i * s - 1, w, 2); } K.blotch(x, w, h, r, 40, ['rgb(120,110,90)', 'rgb(250,245,230)'], 0.04, 0.08, 20, 80); }, { strength: 0.6 })); }
function plasterTex(T, base, seed = 3) { return cache(T, 'plas' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(base, 0.93), sh(base, 1.05)], 0.05, 0.1, 30, 120); for (let i = 0; i < 3000; i++) { hx.fillStyle = r() < 0.5 ? '#8a8a8a' : '#767676'; hx.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.6 })); }
function panelTex(T, base) { return cache(T, 'pnl' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(9); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { x.fillStyle = sh(base, 0.9 + r() * 0.12); x.fillRect(i * 64 + 2, 0, 60, h); hx.fillStyle = '#404040'; hx.fillRect(i * 64, 0, 3, h); }
  for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; const u = r() * w; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 6, h * 0.3, u - 6, h * 0.6, u + 3, h); x.stroke(); } }, { strength: 1.0 })); }
function grassTex(T) { return cache(T, 'lgrass', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(4); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); x.fillStyle = '#5cad46'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, ['rgb(70,140,50)', 'rgb(120,180,80)', 'rgb(140,170,70)'], 0.05, 0.12, 10, 60);
  for (let i = 0; i < 16000; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.2)' : 'rgba(30,80,30,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 3, v - 4 - r() * 4); x.stroke(); } }, { strength: 0.9 })); }
function pavTex(T, base = '#c9c2b4') { return cache(T, 'lpav' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(8), s = w / 4; x.fillStyle = sh(base, 0.7); x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = sh(base, 0.92 + r() * 0.12); x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); hx.fillStyle = '#9a9a9a'; hx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } K.blotch(x, w, h, r, 30, ['rgb(150,140,130)'], 0.05, 0.1, 10, 40); }, { strength: 1.2 })); }
function roadTex(T) { return cache(T, 'lroad', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(2); x.fillStyle = '#4a4a52'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.1)'; x.fillRect(r() * w, r() * h, 2, 2); } K.blotch(x, w, h, r, 20, ['rgb(60,60,66)'], 0.08, 0.14, 20, 90); }, { strength: 0.6 })); }
function sandTex(T) { return cache(T, 'lsand', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#f2dca8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 120, ['rgb(236,210,150)', 'rgb(250,232,186)', 'rgb(226,196,140)'], 0.08, 0.16, 20, 90);
  for (let i = 0; i < 260; i++) { const u = r() * w, v = r() * h; x.strokeStyle = 'rgba(200,160,100,.22)'; x.lineWidth = 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 30, v - 8, u + 60, v); x.stroke(); hx.strokeStyle = '#9a9a9a'; hx.lineWidth = 4; hx.beginPath(); hx.moveTo(u, v); hx.quadraticCurveTo(u + 30, v - 8, u + 60, v); hx.stroke(); } }, { strength: 0.8 })); }
// a lotto slip: pink, STATE LOTTO in the header, six number panels
function slipDraw(x, w, h, seed = 1) { const r = K.rng(seed); x.fillStyle = '#ffe6ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0306a'; x.fillRect(0, 0, w, h * 0.3);
  stencil(x, 'STATE LOTTO', w / 2, h * 0.16, h * 0.2, '#ffffff'); x.strokeStyle = '#e0306a'; x.lineWidth = Math.max(2, h * 0.02); x.strokeRect(2, 2, w - 4, h - 4);
  for (let i = 0; i < 6; i++) { const cx = w * (0.12 + i * 0.152), cy = h * 0.62; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, h * 0.15, 0, TAU); x.fill(); x.stroke(); stencil(x, String(seed === 0 ? [7, 13, 22, 29, 34, 41][i] : 1 + Math.floor(r() * 44)).padStart(2, '0'), cx, cy + 1, h * 0.15, INKC); }
  x.fillStyle = '#7a4a5a'; for (let i = 0; i < 18; i++) x.fillRect(w * 0.06 + i * w * 0.05, h * 0.86, w * 0.025, h * 0.07); }
const slipTex = (T, seed = 1) => cache(T, 'slip' + seed, () => canvasTex(T, 512, 240, (x, w, h) => slipDraw(x, w, h, seed)));
// the side of a pile of slips: thin pink and white layers
const pileTex = (T) => cache(T, 'pileT', () => { const t = canvasTex(T, 256, 256, (x, w, h) => { const r = K.rng(3); for (let y = 0; y < h; y += 4) { x.fillStyle = r() < 0.5 ? '#ffd6e2' : r() < 0.5 ? '#fff4f6' : '#f6a8c0'; x.fillRect(0, y, w, 4); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; });
const cartonTex = (T) => cache(T, 'lcrt', () => K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, K.rng(4), 20, ['rgb(184,130,74)', 'rgb(226,174,116)'], 0.1, 0.2, 20, 80); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let v = 0; v < h; v += 8) { x.fillStyle = 'rgba(120,76,36,.12)'; x.fillRect(0, v, w, 2); } x.fillStyle = '#e8d6a8'; x.fillRect(0, h * 0.44, w, h * 0.12); stencil(x, 'TICKETS', w / 2, h * 0.75, 34, '#8a2a3a'); }, { strength: 0.6 }));

// ================================================================= PROPS =====================================================
export function ticket(T, seed = 1) { const g = new T.Group(); g.name = 'ticket'; const k = makeKit(T, g), tx = slipTex(T, seed);
  k.box(0.16, 0.075, 0.003, S(T, '#ffe6ee', { roughness: 0.7 }), 0, 0, 0, { r: 0, ink: 'none' });
  const f = new T.Mesh(new T.PlaneGeometry(0.158, 0.073), new T.MeshStandardMaterial({ map: tx, roughness: 0.7, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.12 })); f.position.z = 0.0017; f.userData.inkClass = 'hidden'; g.add(f);
  const b = f.clone(); b.rotation.y = Math.PI; b.position.z = -0.0017; g.add(b); return noCheck(g); }
export function ticketBox(T, o = {}) { const g = new T.Group(); g.name = 'ticketBox'; const k = makeKit(T, g), W = o.w ?? 0.5, H = o.h ?? 0.32, D = o.d ?? 0.36, B = new T.MeshStandardMaterial({ map: cartonTex(T).map, normalMap: cartonTex(T).normalMap, roughness: 0.85 });
  k.box(W, H, D, B, 0, H / 2, 0, { r: 0.01 });
  const pt = pileTex(T), top = new T.MeshStandardMaterial({ map: slipTex(T, 3), roughness: 0.8, emissive: '#ffffff', emissiveMap: slipTex(T, 3), emissiveIntensity: 0.1 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const m = k.box(W * 0.3, 0.06, D * 0.42, new T.MeshStandardMaterial({ map: pt, color: '#ffffff', roughness: 0.8 }), -W * 0.32 + i * W * 0.32, H - 0.02, -D * 0.22 + j * D * 0.44, { r: 0.004, ink: 'none' });
    const tp = new T.Mesh(new T.PlaneGeometry(W * 0.3, D * 0.42), top); tp.rotation.x = -Math.PI / 2; tp.position.set(m.position.x, H + 0.011, m.position.z); tp.userData.inkClass = 'hidden'; g.add(tp); }
  for (const s of [-1, 1]) k.box(W, 0.008, D * 0.45, B, 0, H + 0.06, s * (D / 2 + D * 0.2), { r: 0, rot: [s * -1.1, 0, 0] });   // open flaps
  g.userData.size = [W, H, D]; return noCheck(g); }
// an open ring binder: left / right pages lie in the x-z plane (spine along z at x = 0); a turning page swings over the spine
function pageDraw(x, w, h, n) { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3a6a'; x.font = FONT(44); x.textAlign = 'left'; x.fillText('RULE ' + (n * 2 + 3), 50, 80);
  const r = K.rng(n + 3); x.fillStyle = '#5a6070'; for (let i = 0; i < 15; i++) { const y = 140 + i * 42, len = (0.55 + r() * 0.35) * (w - 100); x.fillRect(50, y, len, 12); if (r() < 0.2) { x.fillStyle = '#1f3a6a'; x.fillRect(50, y, 120, 12); x.fillStyle = '#5a6070'; } } }
export function ruleBook(T) { const g = new T.Group(); g.name = 'ruleBookL'; const k = makeKit(T, g), PW = 0.21, PD = 0.29, cov = S(T, '#1f3a8a', { roughness: 0.5 });
  k.box(PW * 2 + 0.03, 0.012, PD + 0.02, cov, 0, 0.006, 0, { r: 0.004 });
  const texs = [0, 1, 2, 3, 4, 5].map(n => canvasTex(T, 420, 580, (x, w, h) => pageDraw(x, w, h, n)));
  const pg = (tx) => { const m = new T.Mesh(new T.PlaneGeometry(PW, PD), new T.MeshStandardMaterial({ map: tx, roughness: 0.85, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.userData.inkClass = 'hidden'; return m; };
  k.box(PW, 0.02, PD, S(T, '#f4efe0', { roughness: 0.9 }), -PW / 2 - 0.004, 0.022, 0, { r: 0.002, ink: 'none' }); k.box(PW, 0.02, PD, S(T, '#f4efe0', { roughness: 0.9 }), PW / 2 + 0.004, 0.022, 0, { r: 0.002, ink: 'none' });
  const L = pg(texs[0]), R = pg(texs[1]); L.position.set(-PW / 2 - 0.004, 0.033, 0); R.position.set(PW / 2 + 0.004, 0.033, 0); g.add(L, R);
  for (let i = 0; i < 3; i++) k.mesh(new T.TorusGeometry(0.014, 0.003, 6, 14), S(T, '#c8ccd4', { metalness: 0.7, roughness: 0.3 }), 0, 0.034, -0.08 + i * 0.08, { rot: [0, Math.PI / 2, 0], ink: 'none' });
  const hinge = new T.Group(); hinge.position.set(0, 0.035, 0); g.add(hinge); const F = pg(texs[2]); F.position.set(PW / 2 + 0.004, 0, 0); F.material = F.material.clone(); hinge.add(F);
  g.userData.set = ({ flip = 0 } = {}) => { const n = Math.floor(flip), f = flip - n, e = f * f * (3 - 2 * f);
    L.material.map = texs[(n * 2) % 6]; R.material.map = texs[(n * 2 + 3) % 6]; F.material.map = texs[(n * 2 + 1) % 6]; F.visible = f > 0.02 && f < 0.98; hinge.rotation.z = Math.PI * e; F.scale.y = 1; };
  g.userData.set({}); g.userData.size = [PW * 2, PD]; return noCheck(g); }
export function stamp(T) { const g = new T.Group(); g.name = 'stampL'; const k = makeKit(T, g); k.box(0.12, 0.03, 0.08, S(T, '#3a2a24'), 0, 0.015, 0, { r: 0.006 }); k.box(0.115, 0.008, 0.075, S(T, '#c0182a'), 0, 0.004, 0, { r: 0.002 });
  k.cyl(0.018, 0.024, 0.08, S(T, '#7a4a2a'), 0, 0.07, 0, { seg: 12 }); k.sph(0.035, S(T, '#c0182a', { roughness: 0.4 }), 0, 0.125, 0, { seg: 14 }); return noCheck(g); }
export function cheque(T, o = {}) { const g = new T.Group(); g.name = 'chequeL'; const W = o.w ?? 1.4, H = W * 0.44, k = makeKit(T, g);
  const tx = canvasTex(T, 1400, 616, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(1, '#ffe9b8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a7a3a'; x.lineWidth = 18; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = '#e0306a'; x.fillRect(40, 40, 420, 90); stencil(x, 'STATE LOTTO', 250, 86, 54, '#ffffff'); stencil(x, 'FEB 1992', w - 170, 90, 42, '#2a3a5a');
    x.textAlign = 'left'; x.font = FONT(36, 600); x.fillStyle = '#3a4a6a'; x.fillText('PAY TO THE ORDER OF', 60, 210); x.font = FONT(58); x.fillStyle = INKC; x.fillText('THE WINNING TICKET', 60, 280); x.fillRect(56, 296, 760, 4);
    x.fillStyle = '#ffffff'; x.strokeStyle = '#2a7a3a'; x.lineWidth = 8; rr(x, 860, 190, 490, 140, 18); x.fill(); x.stroke(); stencil(x, o.amount || '$27,000,000', 1105, 262, 86, '#d8261c', { max: 460 });
    x.font = FONT(32, 600); x.fillStyle = '#3a4a6a'; x.textAlign = 'left'; x.fillText('TWENTY-SEVEN MILLION DOLLARS', 60, 400); x.fillRect(56, 414, w - 112, 3);
    x.strokeStyle = INKC; x.lineWidth = 5; x.beginPath(); x.moveTo(860, 520); for (let i = 0; i < 12; i++) x.quadraticCurveTo(880 + i * 32, 470 + (i % 2) * 70, 900 + i * 32, 510); x.stroke(); });
  k.box(W, H, 0.02, S(T, '#f0e6c8'), 0, 0, -0.011, { r: 0.006 }); const f = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.1 })); f.position.z = 0.0005; f.userData.inkClass = 'hidden'; g.add(f);
  g.userData.size = [W, H]; return noCheck(g); }
export function bucket(T) { const g = new T.Group(); g.name = 'raffleBucket'; const k = makeKit(T, g), R = 0.17, H = 0.3;
  k.cyl(R, R * 0.8, H, S(T, '#2a7ad8', { roughness: 0.4, side: T.DoubleSide }), 0, H / 2, 0, { seg: 28, open: true }); k.cyl(R * 0.8, R * 0.8, 0.01, S(T, '#2a7ad8'), 0, 0.005, 0, { seg: 24 });
  k.mesh(new T.TorusGeometry(R, 0.01, 6, 28), S(T, '#1a5ab8'), 0, H, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none' });
  // the heap of folded tickets: a mound of small slips; fill moves it down
  const heap = new T.Group(); g.add(heap); const r = K.rng(7), cols = ['#ffd23a', '#ff8ab0', '#8ad0ff', '#b8f08a', '#ffffff'];
  const mats = cols.map(c => S(T, c, { roughness: 0.8 })); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.85, m = new T.Mesh(new T.BoxGeometry(0.045, 0.006, 0.03), mats[i % 5]); m.position.set(Math.cos(a) * d, -0.005 + 0.06 * (1 - d / R) + r() * 0.02, Math.sin(a) * d); m.rotation.set((r() - 0.5) * 0.8, r() * 3, (r() - 0.5) * 0.8); m.castShadow = true; heap.add(m); }
  g.userData.set = ({ fill = 1 } = {}) => { heap.visible = fill > 0.03; heap.position.y = lerp(0.02, H - 0.02, clamp(fill)); heap.scale.setScalar(lerp(0.6, 1, clamp(fill))); };
  g.userData.set({}); return noCheck(g); }
export function armful(T) { const g = new T.Group(); g.name = 'armful'; const r = K.rng(11), cols = ['#ffd23a', '#ff8ab0', '#8ad0ff', '#b8f08a', '#ffffff'], mats = cols.map(c => S(T, c, { roughness: 0.8 }));
  for (let i = 0; i < 110; i++) { const u = r() * TAU, v = Math.acos(2 * r() - 1), d = Math.cbrt(r()); const m = new T.Mesh(new T.BoxGeometry(0.05, 0.007, 0.034), mats[i % 5]); m.position.set(0.15 * d * Math.sin(v) * Math.cos(u), 0.1 * d * Math.cos(v), 0.08 * d * Math.sin(v) * Math.sin(u)); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true; g.add(m); }
  return noCheck(g); }
export function teddy(T) { const g = new T.Group(); g.name = 'teddy'; const k = makeKit(T, g), fur = S(T, '#c88a4a', { roughness: 0.95 }), lt = S(T, '#f0d0a0', { roughness: 0.95 }), dk = S(T, '#17121c', { roughness: 0.3 });
  k.sph(0.2, fur, 0, 0.3, 0, { seg: 18 }); k.sph(0.13, lt, 0, 0.3, 0.1, { seg: 14 }); k.sph(0.16, fur, 0, 0.6, 0, { seg: 18 });
  for (const s of [-1, 1]) { k.sph(0.06, fur, s * 0.12, 0.74, 0, { seg: 10 }); k.sph(0.03, lt, s * 0.12, 0.74, 0.03, { seg: 8 }); k.sph(0.07, fur, s * 0.2, 0.36, 0.06, { seg: 10 }); k.sph(0.08, fur, s * 0.12, 0.1, 0.1, { seg: 10 }); k.sph(0.018, dk, s * 0.055, 0.64, 0.145, { seg: 8 }); }
  k.sph(0.06, lt, 0, 0.56, 0.13, { seg: 10 }); k.sph(0.022, dk, 0, 0.58, 0.185, { seg: 8 });
  k.mesh(new T.TorusGeometry(0.1, 0.02, 6, 20), S(T, '#d8261c'), 0, 0.48, 0.02, { rot: [Math.PI / 2 - 0.2, 0, 0], ink: 'none' });
  const ros = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#1f5ad8'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(w / 2 + Math.cos(i / 16 * TAU) * 90, h / 2 + Math.sin(i / 16 * TAU) * 90, 34, 0, TAU); x.fill(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, h / 2, 86, 0, TAU); x.fill(); stencil(x, '1ST', w / 2, h / 2 - 16, 60, INKC); stencil(x, 'PRIZE', w / 2, h / 2 + 40, 40, INKC); });
  const rp = plane(T, 0.14, 0.14, ros, { alpha: true }); rp.position.set(0.08, 0.36, 0.205); g.add(rp); return noCheck(g); }
export function drink(T) { const g = new T.Group(); g.name = 'drink'; const k = makeKit(T, g); k.sph(0.07, S(T, '#7a4a22', { roughness: 0.9 }), 0, 0.06, 0, { seg: 14 }); k.cyl(0.05, 0.05, 0.004, S(T, '#f4f0e0'), 0, 0.11, 0, { seg: 14, ink: 'none' });
  k.cyl(0.004, 0.004, 0.16, S(T, '#ff4a8a'), 0.02, 0.17, 0, { rot: [0, 0, -0.3], seg: 6 }); k.cyl(0.0001, 0.06, 0.03, S(T, '#ffd23a', { side: T.DoubleSide }), -0.03, 0.22, 0, { rot: [0, 0, 0.4], seg: 8, open: true }); return noCheck(g); }

// a sprite that shows a rolling count over TICKETS (redrawn only when the number changes)
function counterSprite(T, h = 1) { const W = 1100, H = 420, tex = canvasTex(T, W, H), x = tex.userData.ctx; let last = -1;
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(h * W / H, h, 1); s.renderOrder = 6; s.userData.inkClass = 'hidden'; s.userData.base = s.scale.clone();
  s.userData.draw = (n) => { if (n === last) return; last = n; x.clearRect(0, 0, W, H); const txt = n.toLocaleString('en-US');
    for (const [str, y, fs, col] of [[txt, 150, 190, '#ffffff'], ['TICKETS', 330, 130, '#ffd23a']]) { x.font = FONT(fs); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 30; x.strokeText(str, W / 2, y + 12); x.strokeStyle = INKC; x.strokeText(str, W / 2, y); x.fillStyle = col; x.fillText(str, W / 2, y); }
    tex.needsUpdate = true; };
  s.userData.draw(7000000); return s; }

// ================================================================= THE US MAP ===============================================
const mapXZ = (lo, la) => [(lo + 96) * 0.5, -(la - 37.5) * 0.62];
const USA = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-94.8, 49.4], [-89.6, 48.0], [-84.8, 46.6], [-83.5, 46.1], [-82.4, 43.0], [-79.0, 43.3], [-76.3, 44.2], [-74.9, 45.0], [-71.5, 45.0], [-69.2, 47.4], [-67.8, 47.1], [-67.0, 44.8], [-70.0, 43.7], [-70.6, 42.0], [-71.2, 41.5], [-73.9, 40.6], [-74.0, 39.5], [-75.0, 38.8], [-75.9, 37.3], [-76.0, 36.9], [-75.5, 35.3], [-76.5, 34.7], [-78.0, 33.9], [-79.2, 33.2], [-80.9, 32.0], [-81.4, 30.5], [-80.0, 26.9], [-80.4, 25.2], [-81.8, 25.9], [-82.7, 27.8], [-82.9, 29.2], [-84.3, 30.0], [-86.5, 30.4], [-89.4, 30.2], [-89.2, 29.1], [-90.5, 29.1], [-93.8, 29.7], [-95.0, 29.2], [-97.2, 27.6], [-97.4, 25.9], [-99.5, 27.5], [-101.4, 29.8], [-103.0, 29.0], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.3], [-111.0, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34.0], [-120.6, 34.6], [-121.9, 36.6], [-122.5, 37.8], [-123.7, 39.0], [-124.2, 40.4], [-124.2, 42.0], [-124.0, 46.3]];
const VA = [[-83.68, 36.6], [-75.87, 36.55], [-76.3, 37.6], [-77.0, 38.4], [-77.5, 38.9], [-78.4, 39.15], [-79.0, 38.6], [-79.6, 38.3], [-80.3, 37.5], [-81.2, 37.25], [-82.3, 37.2]];
const LAKES = [[-87.6, 47.6, 2.6, 0.55], [-87.0, 43.8, 0.55, 1.9], [-82.4, 44.6, 0.9, 1.1], [-81.2, 42.2, 1.8, 0.35], [-77.9, 43.6, 1.1, 0.3]];
export function usMap(T, o = {}) { const M = MATS(T), root = new T.Group(); root.name = 'usMap'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(65);
  const seaT = K.paint(T, 512, 512, (x, hx, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a86d0'); g.addColorStop(1, '#4a9ee2'); x.fillStyle = g; x.fillRect(0, 0, w, h); const q = K.rng(3);
    for (let i = 0; i < 170; i++) { const u = q() * w, v = q() * h, l = 20 + q() * 40; x.strokeStyle = `rgba(255,255,255,${0.12 + q() * 0.16})`; x.lineWidth = 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 8, u + l, v); x.stroke(); } }, { strength: 0.3, rx: 9, ry: 9 });
  const sea = k.mesh(new T.PlaneGeometry(110, 80).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: seaT.map, roughness: 0.5 }), 0, 0, 0, { cast: false, ink: 'none' }); sea.userData.noCheck = true;
  const shapeOf = (pts) => { const s = new T.Shape(); pts.forEach(([lo, la], i) => { const [x, z] = mapXZ(lo, la); if (!i) s.moveTo(x, -z); else s.lineTo(x, -z); }); s.closePath(); return s; };
  const ex = (s, h, m, y = 0, bev = 0.05) => { const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: bev, bevelSegments: 1, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return k.mesh(g, m, 0, y, 0, { ink: 'box' }); };
  const fields = K.paint(T, 512, 512, (x, hx, w, h) => { const q = K.rng(9), cols = ['#a8c05a', '#c8b868', '#8ab04a', '#d8c278', '#b8c868', '#9ab858']; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = cols[Math.floor(q() * cols.length)]; x.fillRect(i * 64 + (q() - 0.5) * 6, j * 64 + (q() - 0.5) * 6, 66, 66); }
    x.strokeStyle = 'rgba(90,90,40,.45)'; x.lineWidth = 3; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 6, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64 - 6); x.stroke(); } }, { strength: 0.5 });
  fields.map.wrapS = fields.map.wrapT = T.RepeatWrapping;
  const sand = ex(shapeOf(USA), 0.1, S(T, '#f0dca0', { roughness: 0.9 }), 0); sand.scale.set(1.006, 1, 1.006); sand.userData.noCheck = true;
  const land = ex(shapeOf(USA), 0.3, new T.MeshStandardMaterial({ map: fields.map, roughness: 0.9 }), 0); land.userData.noCheck = true;
  { const uv = land.geometry.attributes.uv, p = land.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.1, p.getZ(i) * 0.1); uv.needsUpdate = true; }
  // the western deserts: a sandier wash; the lakes
  { const g = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), S(T, '#dcc27a', { roughness: 0.95 })); const [x, z] = mapXZ(-112, 35.5); g.position.set(x, 0.335, z); g.scale.set(4.2, 1, 3.2); g.userData.noCheck = true; g.userData.inkClass = 'hidden'; root.add(g); }
  for (const [lo, la, a, b] of LAKES) { const [x, z] = mapXZ(lo, la), m = new T.Mesh(new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2), S(T, '#4a9ee2', { roughness: 0.3 })); m.position.set(x, 0.34, z); m.scale.set(a * 0.5, 1, b * 0.62); m.userData.noCheck = true; m.userData.inkClass = 'hidden'; root.add(m); }
  // mountains: the Rockies and the Appalachians (ridge west of the state)
  const peak = (x, z, s, m, snow) => { const q = k.mesh(new T.ConeGeometry(0.45 * s, 0.75 * s, 5), m, x, 0.3 + 0.37 * s, z, { rot: [0, r() * 3, 0] }); q.userData.noCheck = true; if (snow) { const c = k.mesh(new T.ConeGeometry(0.18 * s, 0.3 * s, 5), M.white, x, 0.3 + 0.6 * s, z, { rot: [0, q.rotation.y, 0] }); c.userData.noCheck = true; } };
  const rock = S(T, '#8a7a6a', { roughness: 0.9, flatShading: true }), rockD = S(T, '#6a5e54', { roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) { const [x, z] = mapXZ(-114 + (r() - 0.5) * 5 + i * 0.12, 47 - i * 0.62 + (r() - 0.5) * 0.6); peak(x, z, 0.8 + r() * 0.6, i % 2 ? rock : rockD, r() < 0.6); }
  for (let i = 0; i < 9; i++) { const [x, z] = mapXZ(-84.5 + i * 0.9 + (r() - 0.5) * 0.4, 35.0 + i * 0.75); peak(x, z, 0.45 + r() * 0.2, S(T, '#5a8a4a', { roughness: 0.9, flatShading: true }), false); }
  const inUS = (x, z) => { let c = false; const P = USA.map(([lo, la]) => mapXZ(lo, la)); for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const house = (x, z, s = 1) => { const g = k.group(x, 0.3, z, r() * 0.8); k.box(0.22 * s, 0.16 * s, 0.18 * s, r() < 0.5 ? M.white : M.cream, 0, 0.08 * s, 0, { p: g, r: 0.01 }); k.box(0.24 * s, 0.05 * s, 0.2 * s, r() < 0.6 ? M.redD : M.red, 0, 0.18 * s, 0, { p: g, r: 0.01 }); };
  const leaf = S(T, '#3f8a3a', { roughness: 0.8, flatShading: true }), leaf2 = S(T, '#5aa83f', { roughness: 0.8, flatShading: true }), bark = S(T, '#6a4a2a');
  const tree = (x, z, s = 1) => { k.cyl(0.02 * s, 0.03 * s, 0.14 * s, bark, x, 0.37 * s, z, { seg: 6 }); k.sph(0.11 * s, r() < 0.5 ? leaf : leaf2, x, 0.3 + 0.2 * s, z, { seg: 7, seg2: 5, cls: 'silhouette' }); };
  for (let i = 0; i < 240; i++) { const x = -14 + r() * 28, z = -6.5 + r() * 14; if (!inUS(x, z)) continue; const [vx] = mapXZ(-104, 0); if (x < vx && r() < 0.6) continue; if (r() < 0.3) house(x, z, 0.8 + r() * 0.5); else tree(x, z, 0.7 + r() * 0.5); }
  // cities: clusters of little towers
  for (const [lo, la] of [[-74.0, 40.7], [-87.6, 41.9], [-118.2, 34.1], [-95.4, 29.8], [-122.4, 37.8], [-84.4, 33.7], [-104.9, 39.7], [-90.2, 38.6]]) { const [x, z] = mapXZ(lo, la);
    for (let i = 0; i < 7; i++) { const h = 0.2 + r() * 0.5, m = r() < 0.5 ? M.greyL : M.cream; const q = k.box(0.14, h, 0.14, m, x + (r() - 0.5) * 0.5, 0.3 + h / 2, z + (r() - 0.5) * 0.4, { r: 0.01 }); q.userData.noCheck = true; } }
  { const tx = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'PACIFIC OCEAN', w / 2, h / 2, 100, 'rgba(255,255,255,.85)', {}); }); const p = plane(T, 6.0, 1.5, tx, { alpha: true }); p.rotation.x = -Math.PI / 2; p.position.set(-19, 0.02, 4.5); root.add(p);
    const tx2 = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'ATLANTIC OCEAN', w / 2, h / 2, 100, 'rgba(255,255,255,.85)', {}); }); const p2 = plane(T, 6.0, 1.5, tx2, { alpha: true }); p2.rotation.x = -Math.PI / 2; p2.position.set(17.5, 0.02, 6.5); root.add(p2);
    const tx3 = canvasTex(T, 1024, 256, (x, w, h) => { stencil(x, 'USA', w / 2, h / 2, 170, '#ffffff', { stroke: '#4a6a2a', sw: 22 }); }); const p3 = plane(T, 4.0, 1.0, tx3, { alpha: true }); p3.rotation.x = -Math.PI / 2; const [ux, uz] = mapXZ(-99, 39); p3.position.set(ux, 0.34, uz); root.add(p3); }
  for (let i = 0; i < 8; i++) { const x = (r() < 0.5 ? -22 : 16) + r() * 7, z = -2 + r() * 12; const g = k.group(x, 0, z, r() * 3); k.box(0.36, 0.08, 0.12, M.white, 0, 0.04, 0, { p: g, r: 0.03 }); k.box(0.12, 0.1, 0.08, M.red, -0.04, 0.12, 0, { p: g, r: 0.02 }); }
  finish(T, root);
  // ---- moving parts (kept out of the merge) ----
  const vaS = shapeOf(VA), vaC = VA.reduce((a, [lo, la]) => { const [x, z] = mapXZ(lo, la); return [a[0] + x / VA.length, a[1] + z / VA.length]; }, [0, 0]), STATE = V(vaC[0] + 0.3, 0.3, vaC[1] + 0.05);
  const vaM = new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.5, emissive: '#ff9a1a', emissiveIntensity: 0 }), vaG = new T.Group(); root.add(vaG);
  { const g = new T.ExtrudeGeometry(vaS, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); const m = k.mesh(g, vaM, 0, 0.24, 0, { p: vaG, ink: 'box' }); m.userData.noCheck = true; }
  const pinM = S(T, '#e02a24', { roughness: 0.35, emissive: '#5a0a08', emissiveIntensity: 0.3 }), PIN = new T.Group(); root.add(PIN); k.cyl(0.03, 0.006, 0.8, M.white, 0, 0.4, 0, { p: PIN, seg: 8 }); k.sph(0.18, pinM, 0, 0.86, 0, { p: PIN, seg: 16 });
  const ring = k.mesh(new T.TorusGeometry(0.5, 0.05, 8, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23a', toneMapped: false, transparent: true, depthWrite: false }), STATE.x, 0.5, STATE.z, { cast: false, ink: 'none' }); ring.userData.noCheck = true;
  const TAG = labelSprite(T, 'STATE LOTTO', { fill: '#ffffff', bg: '#e0306a', h: 0.36 }); TAG.userData.noCheck = true; root.add(TAG);
  // the two towers in the Atlantic, east of the state
  const TK = V(STATE.x + 6.2, 0, STATE.z + 1.0), JK = V(STATE.x + 8.6, 0, STATE.z + 1.0), TH = 1.4, JH = TH * 27 / 7;
  const tkG = new T.Group(); tkG.position.copy(TK); root.add(tkG); const pt = pileTex(T).clone(); pt.needsUpdate = true; pt.repeat.set(2, 6);
  const tkMat = new T.MeshStandardMaterial({ map: pt, roughness: 0.8 }), tkTop = new T.MeshStandardMaterial({ map: slipTex(T, 5), roughness: 0.8, emissive: '#ffffff', emissiveMap: slipTex(T, 5), emissiveIntensity: 0.1 });
  const tkB = new T.Mesh(new T.BoxGeometry(1.6, 1, 1.6), [tkMat, tkMat, tkTop, tkMat, tkMat, tkMat]); tkB.castShadow = true; tkB.userData.noCheck = true; tkG.add(tkB);
  k.box(2.0, 0.12, 2.0, S(T, '#e8e2d2'), 0, 0.06, 0, { p: tkG, r: 0.02 });
  const jkG = new T.Group(); jkG.position.copy(JK); root.add(jkG); const gold = S(T, '#ffc21c', { roughness: 0.3, metalness: 0.7 }), goldD = S(T, '#e0a010', { roughness: 0.35, metalness: 0.65 });
  k.box(2.0, 0.12, 2.0, S(T, '#e8e2d2'), 0, 0.06, 0, { p: jkG, r: 0.02 }); const COINS = []; for (let i = 0; i < 40; i++) { const c = k.cyl(0.78, 0.78, JH / 40 * 0.92, i % 2 ? gold : goldD, (r() - 0.5) * 0.06, 0.12 + (i + 0.5) * JH / 40, (r() - 0.5) * 0.06, { p: jkG, seg: 28 }); c.userData.noCheck = true; COINS.push(c); }
  const LT = counterSprite(T, 0.72), LP = labelSprite(T, 'COST $7,000,000', { fill: '#ffffff', bg: '#2a8a4a', h: 0.2 }), LJ = labelSprite(T, '$27,000,000', { fill: '#ffd23a', h: 0.62 }), LJ2 = labelSprite(T, 'JACKPOT', { fill: '#ffffff', bg: '#d8261c', h: 0.4 });
  [LT, LP, LJ, LJ2].forEach(s => { s.userData.noCheck = true; root.add(s); }); [LP, LJ2].forEach(s => { s.material.depthTest = false; s.renderOrder = 8; });
  const show = (s, k01, p) => { s.visible = k01 > 0.01; if (!s.visible) return; s.position.copy(p); s.scale.copy(s.userData.base).multiplyScalar(Math.max(0.001, k01)); };
  // the toy airliner
  const PL = new T.Group(); root.add(PL); { const w = M.white, b = S(T, '#2a5ad8'); k.cyl(0.09, 0.09, 1.0, w, 0, 0, 0, { p: PL, rot: [0, 0, Math.PI / 2], seg: 14 }); k.sph(0.09, w, 0.5, 0, 0, { p: PL, seg: 12 }); k.cyl(0.09, 0.02, 0.25, w, -0.62, 0.02, 0, { p: PL, rot: [0, 0, Math.PI / 2], seg: 12 });
    k.box(0.28, 0.02, 1.2, b, 0.02, -0.02, 0, { p: PL, r: 0.008 }); k.box(0.14, 0.02, 0.4, b, -0.62, 0.04, 0, { p: PL, r: 0.006 }); k.box(0.16, 0.2, 0.02, b, -0.64, 0.14, 0, { p: PL, r: 0.006 }); for (const s of [-1, 1]) k.cyl(0.035, 0.035, 0.14, M.greyL, 0.06, -0.06, s * 0.3, { p: PL, rot: [0, 0, Math.PI / 2], seg: 10 }); }
  noCheck(PL);
  const P0 = V(-7.5, 2.2, 2.2), P1 = V(STATE.x - 1.0, 1.7, STATE.z + 0.6);
  const set = (q = {}) => { const t = q.t ?? 0; seaT.map.offset.set(t * 0.012, t * 0.007);
    const ks = clamp(q.state ?? 0); vaG.position.y = 0.34 * ks + 0.03 * Math.sin(t * 3) * ks; vaM.emissiveIntensity = 0.35 * ks + 0.15 * ks * Math.sin(t * 6);
    const kp = clamp(q.pin ?? 0); PIN.visible = kp > 0; PIN.position.set(STATE.x, 0.3 + vaG.position.y + 3.5 * (1 - kp) ** 2, STATE.z); PIN.rotation.z = 0.08 * Math.sin(t * 5) * kp;
    const ph = (t * 0.9) % 1; ring.visible = kp > 0.95; ring.scale.setScalar(0.6 + 2.2 * ph); ring.material.opacity = 1 - ph; ring.position.y = 0.34 + vaG.position.y;
    show(TAG, q.tag ?? 0, V(STATE.x, 1.75 + vaG.position.y + 0.04 * Math.sin(t * 2.4), STATE.z));
    const kt = clamp(q.tick ?? 0); tkB.visible = kt > 0.005; tkB.scale.set(1, Math.max(0.001, TH * kt), 1); tkB.position.y = 0.12 + TH * kt / 2; pt.repeat.set(2, 6 * Math.max(0.05, kt)); pt.offset.y = 0;
    const cnt = Math.round(7000000 * clamp(q.count ?? kt)); show(LT, kt > 0 ? Math.min(1, kt * 3) : 0, V(TK.x, 0.12 + TH * kt + 0.95, TK.z)); show(LP, clamp(q.price ?? 0), V(TK.x, 0.12 + TH * kt * 0.45, TK.z + 0.95));
    if (LT.visible) LT.userData.draw(cnt);
    const kj = clamp(q.jack ?? 0), nC = kj * 40; COINS.forEach((c, i) => { const f = clamp(nC - i); c.visible = f > 0.01; c.position.y = 0.12 + (i + 0.5) * JH / 40 + 1.2 * (1 - f) ** 2; c.rotation.y = t * 0.6 + i * 0.4; });
    show(LJ, kj > 0.02 ? Math.min(1, (kj - 0.02) * 2.5) : 0, V(JK.x, 0.12 + JH * kj + 1.0, JK.z)); show(LJ2, clamp(q.jlab ?? kj * 3 - 1), V(JK.x, 0.12 + JH * kj * 0.5, JK.z + 0.95));
    const kpl = q.plane ?? -1; PL.visible = kpl >= 0 && kpl < 0.995; if (PL.visible) { const e = kpl, p = P0.clone().lerp(P1, e); p.y = lerp(P0.y, P1.y, e) + 0.6 * Math.sin(Math.PI * e); PL.position.copy(p); const d = P1.clone().sub(P0); PL.rotation.set(0.06 * Math.sin(t * 2), -Math.atan2(d.z, d.x), 0.04 * Math.sin(t * 1.4)); PL.scale.setScalar(lerp(3.2, 1.2, e)); } };
  set({});
  const light = { tone: { lit: [1.5, 1.5, 1.5], shade: [0.72, 0.74, 0.8], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.9, spec: 0.3 }, head: [1, 1, 1],
    env: { hemi: ['#ffffff', '#a8b8d0', 1.5], sun: ['#fff6e8', 2.2], fill: 0.6, lamps: 0, envI: 0.3, fog: ['#123a5a', 200, 600], exp: 0.74 } };
  return indoor(T, root, 'usMap', light, [-0.3, 0.85, 0.4], [], { state: STATE, tick: TK, jack: JK, tickH: TH, jackH: JH, west: P0, planeEnd: P1 }, { set, noSky: true, sky: '#123a5a' }); }

// ================================================================= SHOP GOODS ===============================================
function goodsTex(T, seed) { return cache(T, 'goods' + seed, () => canvasTex(T, 1024, 256, (x, w, h) => { const r = K.rng(seed), cols = ['#e8443a', '#ffd23a', '#2a8ad8', '#4aa83a', '#ff8a2a', '#8a3ad8', '#f4f0e0', '#d8261c', '#1f5a9a'];
  x.fillStyle = '#3a3030'; x.fillRect(0, 0, w, h); let u = 4; while (u < w - 20) { const bw = 26 + r() * 50, bh = h * (0.55 + r() * 0.4), c = cols[Math.floor(r() * cols.length)], c2 = cols[Math.floor(r() * cols.length)];
    x.fillStyle = c; x.fillRect(u, h - bh, bw, bh); x.fillStyle = c2; x.fillRect(u + 3, h - bh * 0.7, bw - 6, bh * 0.28); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(u + 2, h - bh + 2, 4, bh - 4); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(u + bw - 4, h - bh, 4, bh); u += bw + 3; } })); }
function shelfUnit(T, k, p, x, z, ry, W = 1.8, H = 1.9, seed = 1) { const g = k.group(x, 0, z, ry, p), M = MATS(T), D = 0.42;
  k.box(W, H, 0.04, M.greyL, 0, H / 2, -D / 2, { p: g, r: 0.01 }); for (const s of [-1, 1]) k.box(0.04, H, D, M.greyL, s * W / 2, H / 2, 0, { p: g, r: 0.01 });
  for (let i = 0; i < 5; i++) { const y = 0.1 + i * 0.4; k.box(W, 0.03, D, M.white, 0, y, 0, { p: g, r: 0.006 }); if (i < 4) { const tx = goodsTex(T, seed * 10 + i); const m = new T.Mesh(new T.PlaneGeometry(W - 0.06, 0.34), new T.MeshStandardMaterial({ map: tx, roughness: 0.6 })); m.position.set(0, y + 0.19, 0.05); m.userData.inkClass = 'hidden'; g.add(m);
      for (let j = 0; j < 6; j++) k.box(0.22, 0.28 * (0.6 + 0.4 * ((j * 7 + i * 3 + seed) % 5) / 4), 0.22, S(T, ['#e8443a', '#ffd23a', '#2a8ad8', '#4aa83a', '#ff8a2a'][(j + i + seed) % 5], { roughness: 0.5 }), -W / 2 + 0.2 + j * (W - 0.4) / 5, y + 0.02 + 0.14 * (0.6 + 0.4 * ((j * 7 + i * 3 + seed) % 5) / 4), -0.06, { p: g, r: 0.02 }); } }
  return g; }
// the ticket terminal: beige body, a little screen, a slot; the ribbon of tickets curls out of the slot into a box on the floor
export function terminal(T) { const g = new T.Group(); g.name = 'terminal'; const k = makeKit(T, g), M = MATS(T), beige = S(T, '#e6dcc2', { roughness: 0.5 });
  k.box(0.42, 0.22, 0.34, beige, 0, 0.11, 0, { r: 0.03 }); k.box(0.34, 0.2, 0.06, beige, 0, 0.3, -0.12, { r: 0.02, rot: [-0.35, 0, 0] });
  const scrT = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#0a2a1a'; x.fillRect(0, 0, w, h); x.fillStyle = '#4aff8a'; x.font = '700 28px monospace'; x.fillText('PRINTING...', 18, 46); x.fillText('QTY 500', 18, 90); });
  const scr = screen(T, 0.26, 0.13, scrT); scr.position.set(0, 0.315, -0.085); scr.rotation.x = -0.35; g.add(scr);
  for (let i = 0; i < 12; i++) k.box(0.04, 0.012, 0.03, i % 4 === 3 ? S(T, '#d8261c') : M.greyD, -0.12 + (i % 4) * 0.08, 0.225, 0.04 + Math.floor(i / 4) * 0.04, { r: 0.004 });
  k.box(0.2, 0.012, 0.02, M.black, 0, 0.12, 0.172, { r: 0.003 });   // the slot (front, y 0.12)
  const LAMP = k.box(0.03, 0.03, 0.01, new T.MeshBasicMaterial({ color: '#4aff8a', toneMapped: false }), 0.16, 0.19, 0.172, { r: 0, ink: 'none' });
  // the ribbon: 40 segments along a path out of the slot, forward and down to y = -0.95 (the floor if the counter is 0.95 high)
  const tx = slipTex(T, 9).clone(); tx.wrapS = T.RepeatWrapping; tx.needsUpdate = true; const N = 44, Wd = 0.072;
  const pts = []; for (let i = 0; i <= N; i++) { const s = i / N; let p; if (s < 0.3) { const u = s / 0.3; p = [0, 0.12 - u * 0.06 + 0.02 * Math.sin(u * Math.PI), 0.172 + u * 0.5]; } else { const u = (s - 0.3) / 0.7; p = [0.015 * Math.sin(u * 7), 0.06 - u * 0.72, 0.672 + 0.1 * Math.sin(u * Math.PI / 2) + 0.03 * Math.sin(u * 5)]; } pts.push(p); }
  const pos = [], uv = [], ix = []; let acc = 0; pts.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); pos.push(p[0] - Wd / 2, p[1], p[2], p[0] + Wd / 2, p[1], p[2]); uv.push(acc / 0.16, 0, acc / 0.16, 1); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  const rib = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx, roughness: 0.7, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.1 })); rib.userData.inkClass = 'hidden'; rib.castShadow = true; g.add(rib);
  g.userData.set = ({ t = 0, print = 1 } = {}) => { tx.offset.x = -t * 1.6 * print; rib.visible = print > 0; LAMP.visible = Math.sin(t * 18) > 0 || print < 0.5; };
  g.userData.ribbonEnd = new T.Vector3(...pts[N]); return noCheck(g); }
export async function shop92(T, A) { const M = MATS(T), root = new T.Group(); root.name = 'shop92'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -3.4, X1 = 3.4, Z0 = -2.6, Z1 = 4.0, HH = 2.9;
  room(T, k, X0, X1, Z0, Z1, HH, new T.MeshStandardMaterial({ map: linoTex(T).map, normalMap: linoTex(T).normalMap, roughness: 0.4 }), new T.MeshStandardMaterial({ map: plasterTex(T, '#f2e6c8').map, normalMap: plasterTex(T, '#f2e6c8').normalMap, roughness: 0.9 }), { fuv: [3.4, 3.3], ceil: M.white });
  // back wall: shelves of goods behind the counter (cigarette-style racks with plain packs), a STATE LOTTO poster, a clock
  shelfUnit(T, k, root, -1.9, Z0 + 0.25, 0, 1.9, 2.1, 3); shelfUnit(T, k, root, 2.1, Z0 + 0.25, 0, 1.8, 2.1, 5);
  { const tx = canvasTex(T, 600, 840, (x, w, h) => { x.fillStyle = '#e0306a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(20, 20, w - 40, h - 40); x.fillStyle = '#e0306a'; x.fillRect(40, 40, w - 80, 220); stencil(x, 'STATE', w / 2, 110, 96, '#ffffff'); stencil(x, 'LOTTO', w / 2, 210, 110, '#ffffff');
      stencil(x, 'JACKPOT', w / 2, 360, 72, INKC); stencil(x, '$27', w / 2, 500, 190, '#d8261c', { stroke: INKC, sw: 14 }); stencil(x, 'MILLION', w / 2, 640, 80, INKC); stencil(x, 'TICKETS HERE', w / 2, 760, 54, '#1f3a8a'); });
    const p = plane(T, 0.7, 0.98, tx, { glow: 0.12 }); p.position.set(0.1, 1.65, Z0 + 0.01); root.add(p); }
  // the counter: wood front, laminate top; the terminal, a till, a sweets rack
  const CZ = -1.25, CY = 0.95; k.box(4.2, CY, 0.7, new T.MeshStandardMaterial({ map: panelTex(T, '#8a5a34').map, normalMap: panelTex(T, '#8a5a34').normalMap, roughness: 0.6 }), -0.4, CY / 2, CZ, { r: 0.02, uv: [2, 0.5] });
  k.box(4.3, 0.05, 0.8, S(T, '#d8d0c0', { roughness: 0.35 }), -0.4, CY + 0.025, CZ, { r: 0.01 });
  for (let i = 0; i < 5; i++) k.box(0.3, 0.16, 0.22, S(T, ['#ffd23a', '#e8443a', '#2a8ad8', '#ff8a2a', '#4aa83a'][i], { roughness: 0.5 }), -2.1 + i * 0.32, CY + 0.13, CZ + 0.2, { r: 0.02 });
  const till = await A.loadModel('cash_register'); if (till) { till.position.set(-1.0, CY + 0.05, CZ - 0.05); till.rotation.y = 0.15; root.add(till); } else k.box(0.45, 0.3, 0.4, M.greyD, -1.0, CY + 0.2, CZ, { r: 0.04 });
  // the drinks fridge on the left wall, glowing; a magazine rack and a window with the street on the right/front
  { const g = k.group(X0 + 0.4, 0, 1.1, Math.PI / 2); k.box(1.6, 2.1, 0.7, M.greyL, 0, 1.05, 0, { p: g, r: 0.02 }); const tx = goodsTex(T, 77);
    for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.4, 0.4), new T.MeshStandardMaterial({ map: tx, roughness: 0.4, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.35 })); m.position.set(0, 0.35 + i * 0.45, 0.33); m.userData.inkClass = 'hidden'; g.add(m); }
    k.box(1.5, 1.9, 0.02, M.glassW, 0, 1.08, 0.36, { p: g, r: 0, ink: 'none' }); k.box(0.04, 1.9, 0.04, M.chrome, 0, 1.08, 0.37, { p: g, r: 0.01 }); }
  { const g = k.group(X1 - 0.3, 0, 2.0, -Math.PI / 2); k.box(1.2, 1.2, 0.3, M.oakD, 0, 0.6, 0, { p: g, r: 0.02 }); for (let i = 0; i < 3; i++) k.box(1.1, 0.3, 0.04, S(T, ['#ff8a2a', '#2a8ad8', '#e8443a'][i]), 0, 0.3 + i * 0.35, 0.15, { p: g, r: 0.01, rot: [-0.2, 0, 0] }); }
  // ceiling strip lights
  for (const [x, z] of [[-1.5, -0.5], [1.5, -0.5], [-1.5, 2.0], [1.5, 2.0]]) { k.box(1.4, 0.08, 0.22, M.greyL, x, HH - 0.05, z, { r: 0.02 }); const d = k.box(1.3, 0.02, 0.16, M.lamp, x, HH - 0.1, z, { r: 0, ink: 'none' }); d.userData.noCheck = true; pointLamp(T, root, lamps, x, HH - 0.5, z, 4.0, 9); }
  finish(T, root);
  const TERM = terminal(T); TERM.position.set(0.1, CY + 0.05, CZ - 0.12); TERM.rotation.y = 0; root.add(TERM);
  const CATCH = ticketBox(T); CATCH.position.copy(TERM.position).add(TERM.userData.ribbonEnd).setY(0); CATCH.position.z += 0.08; root.add(CATCH);
  // the stack of boxes on the floor at the counter end (shown one by one)
  const STK = []; const SP = V(2.7, 0, 0.35); for (let i = 0; i < 8; i++) { const b = ticketBox(T); b.position.set(SP.x + (i % 2) * 0.54 - 0.27, Math.floor(i / 2) * 0.33, SP.z + (i % 4 > 1 ? 0.02 : 0)); b.rotation.y = ((i * 7) % 5 - 2) * 0.04; root.add(b); STK.push(b); }
  const set = (q = {}) => { const t = q.t ?? 0; TERM.userData.set({ t, print: q.print ?? 1 }); const n = (q.stack ?? 0.5) * STK.length; STK.forEach((b, i) => { b.visible = i < n; }); };
  set({});
  return indoor(T, root, 'shop92', LIT({ env: { fog: ['#c8d8e8', 20, 90] } }), [0.35, 0.85, 0.5], lamps, { clerk: V(0.1, 0, -1.85), terminal: TERM.position.clone(), stack: SP, counterY: CY, counterZ: CZ, catchBox: CATCH.position.clone(), door: V(1.8, 0, 3.6) }, { set, term: TERM }); }

// ================================================================= THE STREET ===============================================
export async function street92(T, A) { const M = MATS(T), root = new T.Group(); root.name = 'street92'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(92);
  const pav = new T.MeshStandardMaterial({ map: pavTex(T).map, normalMap: pavTex(T).normalMap, roughness: 0.85 }), road = new T.MeshStandardMaterial({ map: roadTex(T).map, normalMap: roadTex(T).normalMap, roughness: 0.9 });
  k.box(80, 0.12, 4, pav, 0, 0.06, 1, { r: 0, uv: [40, 2], cast: false }); k.box(80, 0.14, 0.18, S(T, '#a8a49c'), 0, 0.07, 3.05, { r: 0.02 }); k.box(80, 0.02, 30, road, 0, 0.0, 18.1, { r: 0, uv: [40, 15], cast: false });
  for (let i = -10; i < 10; i++) { const d = k.box(2.2, 0.012, 0.14, M.yellow, i * 4, 0.012, 9, { r: 0, ink: 'none', cast: false }); d.userData.noCheck = true; }
  const NAMES = [['OAK STREET MART', '#8a3ad8', '#ffffff'], ['HAPPY DAY FOODS', '#ff8a2a', '#17121c'], ['JOE\'S GROCERY', '#2a8ad8', '#ffffff'], ['MAPLE MARKET', '#1f5a9a', '#ffffff'], ['SUNNY FOOD MART', '#d8261c', '#ffd23a'], ['PARK STREET DELI', '#2a7a3a', '#ffffff']], FRONTS = ['shopfront_wood', 'shopfront_navy', 'shopfront_blue'];
  const doors = []; let x0 = -28;
  for (let i = 0; i < 6; i++) { const m = await A.loadModel(FRONTS[i % 3]); let w = 6, cx = x0 + 3;
    if (m) { root.add(m); m.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(m), sz = bb.getSize(V(0, 0, 0)), c = bb.getCenter(V(0, 0, 0)); w = sz.x; cx = x0 + w / 2; m.position.x += cx - c.x; m.position.z += -0.95 - bb.max.z; m.position.y += 0.12 - bb.min.y; }
    else { k.box(w, 4.6, 6, S(T, NAMES[i][1]), cx, 2.42, -4, { r: 0.02 }); k.box(w * 0.6, 2.2, 0.06, M.glassW, cx - w * 0.15, 1.3, -0.98, { r: 0 }); }
    const [nm, bg, fg] = NAMES[i], tx = canvasTex(T, 1024, 200, (x, ww, hh) => { x.fillStyle = bg; x.fillRect(0, 0, ww, hh); x.strokeStyle = fg; x.lineWidth = 10; x.strokeRect(10, 10, ww - 20, hh - 20); stencil(x, nm, ww / 2, hh / 2 + 4, 104, fg, { max: ww - 60 }); });
    const sg = plane(T, Math.min(w - 0.6, 4.6), 0.8, tx, { glow: 0.1 }); sg.position.set(cx, 3.35, -0.93); sg.userData.sign = i; root.add(sg);
    const lt = canvasTex(T, 360, 240, (x, ww, hh) => { x.fillStyle = '#e0306a'; x.fillRect(0, 0, ww, hh); x.fillStyle = '#ffffff'; x.fillRect(12, 12, ww - 24, hh - 24); stencil(x, 'STATE LOTTO', ww / 2, 80, 48, '#e0306a'); stencil(x, 'SOLD HERE', ww / 2, 160, 50, INKC); });
    const lp = plane(T, 0.6, 0.4, lt, { glow: 0.15 }); lp.position.set(cx - w * 0.2, 1.6, -0.9); root.add(lp);
    doors.push(V(cx + w * 0.25, 0.12, 0.4)); x0 += w + 0.2; }
  // behind: taller brick blocks so the sky line is busy
  for (let i = 0; i < 6; i++) k.box(7 + r() * 3, 9 + r() * 6, 6, S(T, ['#b8604a', '#c8a080', '#8a5a4a', '#d0c0a0'][i % 4], { roughness: 0.9 }), -22 + i * 8.5, 5, -14, { r: 0.04 });
  // street furniture
  for (const [n, x, z, ry] of [['street_lamp_hook', -8.5, 2.75, Math.PI], ['street_lamp_hook', -19, 2.75, Math.PI], ['hydrant_red', -14, 2.6, 0], ['trash_can', -11, 2.7, 0], ['mailbox_us', -16.5, 2.6, 0.2]]) { const m = await A.loadModel(n); if (m) { m.position.set(x, 0.12, z); m.rotation.y = ry; root.add(m); } }
  const VAN = await A.loadModel('van', { color: '#e8e2d2' }); if (VAN) { VAN.position.set(4.2, 0, 4.4); root.add(VAN); } else { k.box(4.9, 1.9, 2.3, M.white, 4.2, 1.0, 4.4, { r: 0.2 }); }
  finish(T, root);
  return Object.assign(root, { userData: { kind: 'street92', marks: { doors, van: V(1.5, 0.12, 3.6), kerb: 3.0 }, fog: ['#c8daf0', 60, 400] } }); }

// ================================================================= THE TV DRAW STUDIO ======================================
function ballTex(T, n) { return cache(T, 'ball' + n, () => canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = ['#ffffff', '#ffd23a', '#ff8ab0', '#8ad0ff'][n % 4]; x.fillRect(0, 0, w, h); for (const cx of [w * 0.25, w * 0.75]) { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, h / 2, 40, 0, TAU); x.fill(); stencil(x, String(n), cx, h / 2 + 2, 48, INKC); } })); }
export const DRAWN = [7, 13, 22, 29, 34, 41];
export function drawStudio(T) { const M = MATS(T), root = new T.Group(); root.name = 'drawStudio'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -5, X1 = 5, Z0 = -3.6, Z1 = 5, HH = 4.4;
  room(T, k, X0, X1, Z0, Z1, HH, S(T, '#1a2a6a', { roughness: 0.25, metalness: 0.2 }), S(T, '#1a1e4a', { roughness: 0.7 }), { ceil: M.greyDD });
  // backdrop: deep blue with stars and a big sign
  const bd = canvasTex(T, 2048, 900, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.4, 60, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#3a5ae8'); g.addColorStop(1, '#0a1240'); x.fillStyle = g; x.fillRect(0, 0, w, h); const q = K.rng(5);
    for (let i = 0; i < 90; i++) { const cx = q() * w, cy = q() * h, s = 6 + q() * 16; x.fillStyle = q() < 0.3 ? '#ffd23a' : '#ffffff'; x.beginPath(); for (let a = 0; a < 10; a++) { const rr2 = a % 2 ? s * 0.4 : s; x.lineTo(cx + rr2 * Math.cos(a * Math.PI / 5), cy + rr2 * Math.sin(a * Math.PI / 5)); } x.fill(); }
    rr(x, w / 2 - 560, 50, 1120, 250, 60); x.fillStyle = '#e0306a'; x.fill(); x.lineWidth = 16; x.strokeStyle = '#ffd23a'; x.stroke(); stencil(x, 'STATE LOTTO', w / 2, 140, 150, '#ffffff', { stroke: INKC, sw: 18 }); stencil(x, 'LIVE DRAW', w / 2, 250, 58, '#ffd23a', { stroke: INKC, sw: 8 }); });
  const back = screen(T, 9.6, 4.2, bd); back.position.set(0, 2.15, Z0 + 0.02); root.add(back);
  // a stepped stage, a podium for the presenter, bulb-lined arches
  k.cyl(2.6, 2.7, 0.18, S(T, '#c0c8e8', { roughness: 0.3 }), 0, 0.09, -1.0, { seg: 48 }); k.cyl(2.0, 2.0, 0.12, S(T, '#e0306a', { roughness: 0.3 }), 0, 0.24, -1.0, { seg: 48 });
  const bulb = new T.MeshBasicMaterial({ color: '#fff4c0', toneMapped: false }); bulb.userData.noTone = true; const BULBS = [];
  for (const s of [-1, 1]) { const cx = s * 3.3; k.box(0.3, 3.4, 0.3, S(T, '#e8e8f0', { roughness: 0.3, metalness: 0.4 }), cx, 1.7, -2.6, { r: 0.04 }); for (let i = 0; i < 10; i++) { const b = k.sph(0.05, bulb, cx + s * 0.16, 0.3 + i * 0.32, -2.45, { seg: 8, keep: true }); b.userData.noCheck = true; BULBS.push(b); } }
  { const g = k.group(1.8, 0.3, -0.4, -0.35); k.box(0.7, 1.05, 0.45, S(T, '#e0306a', { roughness: 0.4 }), 0, 0.52, 0, { p: g, r: 0.04 }); k.box(0.78, 0.06, 0.52, S(T, '#ffd23a', { roughness: 0.3 }), 0, 1.07, 0, { p: g, r: 0.02 }); }
  // the number board on the right: six windows
  const NB = canvasTex(T, 1200, 300), nbM = screen(T, 2.4, 0.6, NB); nbM.position.set(2.45, 2.55, Z0 + 0.06); k.box(2.55, 0.72, 0.06, M.black, 2.45, 2.55, Z0 + 0.03, { r: 0.02 }); root.add(nbM); let nbKey = '';
  const drawNB = (n) => { const x = NB.userData.ctx, w = 1200, h = 300; x.fillStyle = '#0a0a20'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const cx = 110 + i * 196; x.fillStyle = i < n ? '#ffd23a' : '#20204a'; x.beginPath(); x.arc(cx, h / 2, 86, 0, TAU); x.fill(); x.lineWidth = 10; x.strokeStyle = '#ffffff'; x.stroke(); if (i < n) stencil(x, String(DRAWN[i]), cx, h / 2 + 4, 100, INKC); } NB.needsUpdate = true; };
  // the machine: a chrome stand, a glass globe, the chute to a rack on the left
  const MC = V(0, 1.55, -1.0), R = 0.55;
  k.cyl(0.35, 0.5, 0.7, S(T, '#d8dce8', { roughness: 0.2, metalness: 0.8 }), MC.x, 0.65, MC.z, { seg: 28 }); k.cyl(0.18, 0.3, 0.3, S(T, '#e0306a', { roughness: 0.3 }), MC.x, 1.0 + 0.15, MC.z, { seg: 24 });
  k.mesh(new T.TorusGeometry(R + 0.01, 0.025, 8, 48), S(T, '#ffd23a', { roughness: 0.3, metalness: 0.6 }), MC.x, MC.y, MC.z, { ink: 'none' });
  const chute = [[0, MC.y + R, MC.z], [0, MC.y + R + 0.35, MC.z], [-0.4, MC.y + R + 0.55, MC.z], [-1.0, MC.y + R + 0.45, MC.z], [-1.3, MC.y + 0.2, MC.z]];
  k.tube(chute, 0.07, new T.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false }), { segs: 40, radial: 12 });
  const RACK = []; { const g = k.group(-1.75, 0, MC.z, 0); k.box(0.3, MC.y + 0.05, 0.3, S(T, '#d8dce8', { roughness: 0.2, metalness: 0.8 }), 0, (MC.y + 0.05) / 2, 0, { p: g, r: 0.03 }); }
  for (let i = 0; i < 6; i++) RACK.push(V(-1.3 - i * 0.0, MC.y + 0.2 - i * 0.0, MC.z));   // (filled below: a column of balls in the rack)
  // TV camera on a pedestal, lights
  { const g = k.group(-3.0, 0, 2.2, 0.7); k.cyl(0.35, 0.4, 0.15, M.greyD, 0, 0.1, 0, { p: g, seg: 20 }); k.cyl(0.07, 0.07, 1.1, M.greyL, 0, 0.7, 0, { p: g, seg: 12 }); k.box(0.34, 0.32, 0.7, M.greyDD, 0, 1.4, 0, { p: g, r: 0.04 }); k.cyl(0.11, 0.13, 0.3, M.black, 0, 1.4, -0.48, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 }); }
  for (let i = 0; i < 6; i++) { const g = k.group(-3.5 + i * 1.4, HH - 0.6, 1.0, 0); k.cyl(0.14, 0.16, 0.3, M.black, 0, 0, 0, { p: g, rot: [0.6, 0, 0], seg: 14 }); }
  pointLamp(T, root, lamps, 0, 3.4, 1.8, 7, 14, '#fff2ea'); pointLamp(T, root, lamps, -2.6, 2.4, -1.5, 3.5, 7, '#9ab0ff'); pointLamp(T, root, lamps, 2.6, 2.4, -1.5, 3.5, 7, '#ff9ac8');
  finish(T, root);
  const glass = new T.Mesh(new T.SphereGeometry(R, 40, 28), new T.MeshStandardMaterial({ color: '#dff0ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false })); glass.position.copy(MC); glass.userData.inkClass = 'hidden'; glass.userData.noCheck = true; glass.renderOrder = 2; root.add(glass);
  const rim = new T.Mesh(new T.SphereGeometry(R + 0.004, 40, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, side: T.BackSide, depthWrite: false })); rim.position.copy(MC); rim.userData.inkClass = 'hidden'; rim.userData.noCheck = true; root.add(rim);
  const BR = 0.075, BALLS = []; for (let i = 0; i < 24; i++) { const n = i < 6 ? DRAWN[i] : 1 + ((i * 17) % 44); const m = new T.Mesh(new T.SphereGeometry(BR, 18, 12), new T.MeshStandardMaterial({ map: ballTex(T, n), roughness: 0.3 })); m.castShadow = true; m.userData.noCheck = true; m.userData.inkClass = 'hidden'; root.add(m); BALLS.push(m); }
  const curve = new T.CatmullRomCurve3(chute.map(p => V(...p)));
  const set = (q = {}) => { const t = q.t ?? 0, dr = clamp(q.drawn ?? 0, 0, 6), nd = Math.floor(dr), fr = dr - nd;
    BALLS.forEach((b, i) => { const ph = i * 1.71, w1 = 3.1 + (i % 5) * 0.7, w2 = 2.3 + (i % 7) * 0.5, w3 = 2.7 + (i % 3) * 0.9;
      let p = V(Math.sin(t * w1 + ph), Math.sin(t * w2 + ph * 2.1) * 0.9 + 0.1 * Math.sin(t * 9 + i), Math.sin(t * w3 + ph * 0.7)); const L = p.length(); if (L > 1) p.multiplyScalar(1 / L); p.multiplyScalar(R - BR - 0.02).add(MC);
      if (i < nd) p = V(-1.3 - 0.0, MC.y + 0.2 - 0.0, MC.z).add(V(-0.45 + i * 0.0, 0, 0)).add(V(0, -i * 0.16 - 0.05, 0)).setX(-1.75);   // drawn: stacked in the rack column
      else if (i === nd && fr > 0) { const e = fr * fr * (3 - 2 * fr); if (e < 0.15) p.lerp(V(MC.x, MC.y + R - BR, MC.z), e / 0.15); else if (e < 0.85) p = curve.getPoint((e - 0.15) / 0.7); else p = curve.getPoint(1).lerp(V(-1.75, MC.y + 0.2 - nd * 0.16 - 0.05, MC.z), (e - 0.85) / 0.15); }
      b.position.copy(p); b.rotation.set(t * (2 + i % 3), t * (1.5 + i % 4), 0); if (i < nd) b.rotation.set(0, Math.PI / 2 + 0.3, 0); });
    const key = String(nd); if (key !== nbKey) { nbKey = key; drawNB(nd); }
    BULBS.forEach((b, i) => { b.visible = ((Math.floor(t * 6) + i) % 3) !== 0; }); };
  set({});
  return indoor(T, root, 'drawStudio', LIT({ tone: { lit: [1.6, 1.5, 1.6], shade: [0.48, 0.48, 0.78] }, env: { hemi: ['#f0eaff', '#3a3060', 1.5], sun: ['#fff0f0', 2.6], fill: 0.6, fog: ['#1a1a30', 20, 80], exp: 0.84 } }), [0.3, 0.8, 0.55], lamps,
    { presenter: V(1.45, 0.3, -0.05), machine: MC, rack: V(-1.75, MC.y, MC.z), R }, { set }); }

// ================================================================= THE MOTEL ROOM ==========================================
export function motel92(T, o = {}) { const M = MATS(T), root = new T.Group(); root.name = 'motel92'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], r = K.rng(31);
  const X0 = -3.2, X1 = 3.2, Z0 = -2.4, Z1 = 4, HH = 2.6;
  room(T, k, X0, X1, Z0, Z1, HH, new T.MeshStandardMaterial({ map: K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#6a4a3a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); const q = K.rng(2); for (let i = 0; i < 5000; i++) { x.fillStyle = q() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(q() * w, q() * h, 2, 2); } }, { strength: 0.4 }).map, roughness: 0.95 }),
    new T.MeshStandardMaterial({ map: plasterTex(T, '#e8d8b0', 5).map, normalMap: plasterTex(T, '#e8d8b0', 5).normalMap, roughness: 0.9 }), { fuv: [3, 3] });
  // a striped wallpaper band, a framed print, a window with a slatted blind
  k.box(X1 - X0, 0.12, 0.02, S(T, '#a85a3a'), 0, 1.0, Z0 + 0.01, { r: 0 });
  { const g = k.group(-1.6, 1.6, Z0 + 0.02, 0); k.box(1.2, 0.8, 0.04, M.oakD, 0, 0, 0, { p: g, r: 0.01 }); const tx = canvasTex(T, 480, 320, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(1, '#ffd88a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#4a7a3a'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * 0.3, h * 0.55); x.lineTo(w * 0.6, h * 0.75); x.lineTo(w, h * 0.5); x.lineTo(w, h); x.fill(); });
    const p = plane(T, 1.08, 0.68, tx); p.position.z = 0.025; g.add(p); }
  // the boxes of tickets: piled everywhere, to the ceiling at the back
  const box = (x, y, z, ry) => { const b = ticketBox(T); b.position.set(x, y, z); b.rotation.y = ry; root.add(b); };
  for (let c = 0; c < 6; c++) for (let l = 0; l < 7; l++) { if (l > 3 + ((c * 5) % 4)) continue; box(0.3 + c * 0.53, l * 0.33, Z0 + 0.3 + (c % 2) * 0.05, (r() - 0.5) * 0.08); }
  for (let c = 0; c < 3; c++) for (let l = 0; l < 4; l++) box(X0 + 0.4 + c * 0.53, l * 0.33, Z0 + 0.8 + (c % 2) * 0.05, (r() - 0.5) * 0.1);
  for (let c = 0; c < 2; c++) for (let l = 0; l < 3; l++) box(X1 - 0.5, l * 0.33, 0.3 + c * 0.4, Math.PI / 2 + (r() - 0.5) * 0.1);
  // the TV on a stand at the left
  const TVP = V(-1.65, 0, 0.0); { k.box(0.9, 0.62, 0.5, M.oakD, TVP.x, 0.31, TVP.z, { r: 0.02 }); }
  const tvG = new T.Group(); tvG.position.set(TVP.x, 0.62, TVP.z); tvG.rotation.y = 0.5; root.add(tvG); const tk = makeKit(T, tvG);
  tk.box(0.7, 0.55, 0.5, S(T, '#3a3030', { roughness: 0.5 }), 0, 0.275, -0.05, { r: 0.04 }); tk.box(0.5, 0.4, 0.3, S(T, '#2a2424'), 0, 0.27, -0.35, { r: 0.05 }); tk.cyl(0.006, 0.006, 0.4, M.chrome, -0.12, 0.7, -0.15, { rot: [0, 0, 0.5], seg: 6 }); tk.cyl(0.006, 0.006, 0.4, M.chrome, 0.12, 0.7, -0.15, { rot: [0, 0, -0.5], seg: 6 });
  const tvT = canvasTex(T, 512, 384), tvS = screen(T, 0.54, 0.4, tvT); tvS.position.set(-0.03, 0.28, 0.205); tvG.add(tvS); let tvKey = '';
  const drawTV = (t, kk) => { const x = tvT.userData.ctx, w = 512, h = 384, g = x.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.6); g.addColorStop(0, '#3a5ae8'); g.addColorStop(1, '#0a1240'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    stencil(x, 'STATE LOTTO', w / 2, 50, 46, '#ffd23a', { stroke: INKC, sw: 8 }); const n = Math.floor(kk * 6.999); for (let i = 0; i < 6; i++) { const cx = 50 + i * 82, cy = 190; x.fillStyle = i < n ? '#ffd23a' : '#20204a'; x.beginPath(); x.arc(cx, cy, 34, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke(); if (i < n) stencil(x, String(DRAWN[i]), cx, cy + 2, 38, INKC); }
    if (kk >= 0.999) stencil(x, 'JACKPOT WON!', w / 2, 300, 50, '#ffffff', { stroke: '#d8261c', sw: 10 }); x.fillStyle = 'rgba(255,255,255,.06)'; for (let y = (t * 120) % 6; y < h; y += 6) x.fillRect(0, y, w, 2); tvT.needsUpdate = true; };
  // bed edge on the right, a lamp, a phone on the nightstand
  { k.box(1.6, 0.45, 2.0, S(T, '#c8a87a'), 2.0, 0.225, 2.2, { r: 0.05 }); k.box(1.62, 0.1, 2.02, S(T, '#3a5a8a', { roughness: 0.9 }), 2.0, 0.5, 2.2, { r: 0.04 }); }
  { k.box(0.5, 0.55, 0.45, M.oakD, X1 - 0.4, 0.275, 1.0, { r: 0.02 }); k.cyl(0.08, 0.1, 0.35, S(T, '#c8a060'), X1 - 0.4, 0.73, 1.0, { seg: 14 }); k.cyl(0.14, 0.22, 0.25, S(T, '#f4e8c8', { emissive: '#ffe8b0', emissiveIntensity: 0.5 }), X1 - 0.4, 1.0, 1.0, { seg: 16, open: true }); }
  k.box(X1 - X0, 0.12, 0.12, M.white, 0, HH - 0.06, Z0 + 0.06, { r: 0 });
  pointLamp(T, root, lamps, 0, 2.2, 1.2, 4.5, 9); pointLamp(T, root, lamps, X1 - 0.4, 1.2, 1.0, 2.5, 5, '#ffd8a0');
  finish(T, root);
  const set = (q = {}) => { const t = q.t ?? 0, kk = clamp(q.k ?? 0), key = Math.round(t * 15) + '|' + Math.floor(kk * 6.999) + (kk >= 0.999 ? 'w' : ''); if (key !== tvKey) { tvKey = key; drawTV(t, kk); } };
  set({});
  return indoor(T, root, 'motel92', LIT({ tone: { lit: [1.5, 1.38, 1.2] }, head: [1, 0.94, 0.86], env: { fog: ['#3a3040', 20, 80], exp: 0.86 } }), [0.4, 0.85, 0.5], lamps, { mandel: V(-0.35, 0, 0.75), tv: tvG.position.clone().add(V(0, 0.28, 0)), tvYaw: 0.5 }, { set }); }

// ================================================================= THE INVESTIGATORS' OFFICE ===============================
export async function office92(T, A) { const M = MATS(T), root = new T.Group(); root.name = 'office92'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -3.4, X1 = 3.4, Z0 = -2.4, Z1 = 4.4, HH = 2.8;
  room(T, k, X0, X1, Z0, Z1, HH, new T.MeshStandardMaterial({ map: K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#4a5a6a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); const q = K.rng(3); for (let i = 0; i < 5000; i++) { x.fillStyle = q() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; x.fillRect(q() * w, q() * h, 2, 2); } }, { strength: 0.4 }).map, roughness: 0.95 }),
    new T.MeshStandardMaterial({ map: plasterTex(T, '#dfe4dc', 7).map, normalMap: plasterTex(T, '#dfe4dc', 7).normalMap, roughness: 0.9 }), { fuv: [3, 3] });
  k.box(X1 - X0, 0.9, 0.03, new T.MeshStandardMaterial({ map: panelTex(T, '#7a5a3a').map, normalMap: panelTex(T, '#7a5a3a').normalMap, roughness: 0.6 }), 0, 0.45, Z0 + 0.015, { r: 0, uv: [3.4, 0.45] });
  // the window with blinds on the left half of the back wall
  { const g = k.group(-1.9, 1.65, Z0 + 0.03, 0); k.box(1.6, 1.2, 0.06, M.white, 0, 0, 0, { p: g, r: 0.01 }); const sky = canvasTex(T, 256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6aa0e0'); gr.addColorStop(1, '#d8e8f4'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#9aa8b8'; for (let i = 0; i < 6; i++) x.fillRect(i * 44, 120 + (i * 37) % 60, 38, 200); });
    const s = plane(T, 1.48, 1.08, sky, { glow: 0.5 }); s.position.z = 0.035; g.add(s); for (let i = 0; i < 14; i++) k.box(1.5, 0.045, 0.012, S(T, '#f0ece0'), 0, -0.5 + i * 0.075, 0.06, { p: g, r: 0, rot: [0.6, 0, 0] }); }
  // filing cabinets on the right, a coat stand, a water cooler
  for (let i = 0; i < 3; i++) { const x = 1.6 + i * 0.55; k.box(0.5, 1.32, 0.62, S(T, '#7a8a7a', { roughness: 0.45, metalness: 0.3 }), x, 0.66, Z0 + 0.35, { r: 0.015 }); for (let j = 0; j < 4; j++) { k.box(0.44, 0.012, 0.01, M.greyD, x, 0.3 + j * 0.31, Z0 + 0.67, { r: 0 }); k.box(0.1, 0.03, 0.03, M.chrome, x, 0.24 + j * 0.31, Z0 + 0.68, { r: 0.008 }); } }
  for (let i = 0; i < 5; i++) k.box(0.3, 0.06, 0.24, S(T, ['#e8d8a8', '#f4f0e0', '#c8d8e8'][i % 3]), 1.6 + (i % 3) * 0.55, 1.35 + Math.floor(i / 3) * 0.06, Z0 + 0.35, { r: 0.006 });
  // the desk: a big wooden desk, chair behind it, papers, a lamp, a phone
  const DZ = -0.7; { const dm = S(T, '#6e5440', { roughness: 0.9 }); k.box(2.0, 0.06, 0.95, dm, -0.6, 0.76, DZ, { r: 0.01 }); for (const s of [-1, 1]) k.box(0.5, 0.73, 0.9, dm, -0.6 + s * 0.72, 0.365, DZ, { r: 0.01 }); }   // plain matte desk (the scanned metal desk's speckled top shimmered out of focus)
  const lampM = await A.loadModel('desk_lamp'); if (lampM) { lampM.position.set(-1.35, 0.79, DZ - 0.25); lampM.rotation.y = 0.6; root.add(lampM); }
  for (let i = 0; i < 4; i++) k.box(0.22, 0.01, 0.3, S(T, ['#f4efe0', '#e8dcc0', '#dfe6ee', '#f0e6d0'][i]), -1.25 + i * 0.03, 0.795 + i * 0.011, DZ + 0.15 - i * 0.02, { r: 0.002, rot: [0, 0.2 * i - 0.3, 0] });
  // the RULES board on the right of the back wall (canvas; set.rule5 stamps on the last line)
  const BC = V(0.35, 1.65, Z0 + 0.05), BW = 1.5, BH = 1.1; k.box(BW + 0.1, BH + 0.1, 0.05, M.oakD, BC.x, BC.y, BC.z, { r: 0.01 });
  finish(T, root);
  const btx = canvasTex(T, 1200, 880), bm = new T.Mesh(new T.PlaneGeometry(BW, BH), new T.MeshStandardMaterial({ map: btx, roughness: 0.7, emissive: '#ffffff', emissiveMap: btx, emissiveIntensity: 0.12 })); bm.position.set(BC.x, BC.y, BC.z + 0.03); bm.userData.inkClass = 'hidden'; bm.userData.noCheck = true; root.add(bm); let bKey = '';
  const drawB = (k5) => { const x = btx.userData.ctx, w = 1200, h = 880; x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3a8a'; x.fillRect(0, 0, w, 150); stencil(x, 'LOTTERY RULES', w / 2, 80, 92, '#ffffff');
    const L = ['1. TICKETS COST $1 EACH', '2. PICK SIX NUMBERS', '3. ANYONE OVER 18 MAY PLAY', '4. PRIZES MUST BE CLAIMED']; x.textAlign = 'left'; L.forEach((l, i) => { x.font = FONT(60, 700); x.fillStyle = INKC; x.fillText(l, 60, 250 + i * 120); });
    if (k5 > 0) { x.save(); x.globalAlpha = clamp(k5 * 1.5); x.translate(w / 2, 740); const s = 1 + 0.5 * (1 - clamp(k5)); x.scale(s, s); x.fillStyle = '#ffe0e0'; x.fillRect(-560, -70, 1120, 140); x.strokeStyle = '#d8261c'; x.lineWidth = 12; x.strokeRect(-560, -70, 1120, 140); stencil(x, '5. NO BULK BUYING!', 0, 4, 82, '#d8261c'); x.restore(); }
    btx.needsUpdate = true; };
  const set = (q = {}) => { const k5 = clamp(q.rule5 ?? 0), key = k5.toFixed(2); if (key !== bKey) { bKey = key; drawB(k5); } };
  set({});
  pointLamp(T, root, lamps, 0, 2.3, 0.8, 5, 10); pointLamp(T, root, lamps, -1.3, 1.2, DZ, 1.6, 4, '#ffe0a0');
  return indoor(T, root, 'office92', LIT({ head: [1, 0.96, 0.9] }), [-0.35, 0.85, 0.5], lamps, { desk: V(-0.6, 0.79, DZ), chair: V(-0.6, 0, DZ - 0.75), board: BC.clone().add(V(0, 0, 0.03)), boardW: BW, boardH: BH, stand: V(0.9, 0, -0.9) }, { set }); }

// ================================================================= THE SCHOOL FETE ==========================================
export async function fete(T, A) { const M = MATS(T), root = new T.Group(); root.name = 'fete'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(12);
  const grass = new T.MeshStandardMaterial({ map: grassTex(T).map, normalMap: grassTex(T).normalMap, roughness: 0.95 }); grass.map.wrapS = grass.map.wrapT = T.RepeatWrapping; grass.map.repeat.set(8, 8);
  const gm = new T.Mesh(new T.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), grass); gm.receiveShadow = true; gm.userData.inkClass = 'hidden'; gm.userData.noCheck = true; root.add(gm);
  // the school: a long brick block with windows, a clock gable
  const brick = S(T, '#b8604a', { roughness: 0.9 }); k.box(34, 7, 8, brick, 0, 3.5, -22, { r: 0.04 }); k.box(34.4, 0.5, 8.4, S(T, '#e8e0d0'), 0, 7.2, -22, { r: 0.04 }); k.box(6, 3, 8.2, brick, 0, 8.5, -22, { r: 0.04 });
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) { k.box(1.4, 1.5, 0.1, S(T, '#cfe0f0', { roughness: 0.1, metalness: 0.2 }), -15 + i * 2.3, 1.8 + j * 3, -17.95, { r: 0 }); k.box(1.55, 0.12, 0.2, M.white, -15 + i * 2.3, 1.0 + j * 3, -17.9, { r: 0.01 }); }
  k.cyl(1.0, 1.0, 0.12, M.white, 0, 8.6, -17.85, { rot: [Math.PI / 2, 0, 0], seg: 28 });
  // trees along the sides, a fence
  for (let i = 0; i < 12; i++) { const x = (i % 2 ? -1 : 1) * (14 + r() * 8), z = -14 + r() * 20, s = 1 + r() * 0.6; k.cyl(0.2 * s, 0.28 * s, 2.6 * s, S(T, '#6a4a2a'), x, 1.3 * s, z, { seg: 8 }); for (let j = 0; j < 3; j++) k.sph((1.6 - j * 0.3) * s, S(T, j % 2 ? '#3f8a3a' : '#5aa83f', { roughness: 0.8, flatShading: true }), x + (r() - 0.5) * s, (3 + j * 0.8) * s, z + (r() - 0.5) * s, { seg: 7, seg2: 5, cls: 'silhouette' }); }
  // stalls behind, bunting strung across
  for (const [x, z, ry, c] of [[-6.5, -6, 0.25, '#d8261c'], [6.5, -6.5, -0.2, '#1f5ad8'], [0, -10, 0, '#2a8a4a']]) { { const g = k.group(x, 0, z, ry); k.box(3, 0.9, 1, M.oak, 0, 0.45, 0, { p: g, r: 0.02 }); k.box(3.4, 0.1, 1.6, S(T, c), 0, 2.4, 0, { p: g, r: 0.02 }); for (const s of [-1, 1]) k.cyl(0.04, 0.04, 2.4, M.white, s * 1.5, 1.2, 0.5, { p: g, seg: 8 }); } }
  const flagC = ['#d8261c', '#ffd23a', '#1f5ad8', '#2a8a4a', '#ff8ab0', '#ffffff'];
  const bunt = (a, b, n) => { const A_ = V(...a), B_ = V(...b); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = A_.clone().lerp(B_, u); p.y -= 0.6 * Math.sin(Math.PI * u); const s = new T.Shape(); s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0, -0.34); s.closePath(); const f = k.ext(s, 0.01, S(T, flagC[i % 6], { roughness: 0.7 }), p.x, p.y, p.z, { bevel: 0.002, rot: [0, Math.atan2(B_.z - A_.z, B_.x - A_.x) * -1, 0] }); f.userData.noCheck = true; }
    k.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.6, (a[2] + b[2]) / 2], b], 0.008, M.white, { segs: 16, radial: 4 }); };
  for (const s of [-1, 1]) { k.cyl(0.05, 0.05, 3.6, M.white, s * 4.2, 1.8, -1.8, { seg: 8 }); }
  bunt([-4.2, 3.5, -1.8], [4.2, 3.5, -1.8], 22); bunt([-9, 3.2, -7], [9, 3.2, -7], 34);
  // the raffle table: a cloth-covered trestle; a RAFFLE sign on an easel
  const TZ = 0, TY = 0.76; k.box(2.0, 0.05, 0.8, S(T, '#f4f0e0'), 0, TY - 0.025, TZ, { r: 0.01 }); k.box(2.02, 0.68, 0.82, S(T, '#c8202a', { roughness: 0.9 }), 0, TY - 0.36, TZ, { r: 0.01 });
  { const g = k.group(-1.75, 0, -0.75, 0.5); k.box(0.06, 1.5, 0.06, M.oak, -0.3, 0.75, 0, { p: g, r: 0.01 }); k.box(0.06, 1.5, 0.06, M.oak, 0.3, 0.75, 0, { p: g, r: 0.01 }); const tx = canvasTex(T, 600, 600, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20); stencil(x, 'RAFFLE', w / 2, 150, 140, '#d8261c', { stroke: INKC, sw: 10 }); stencil(x, '50c', w / 2, 330, 160, INKC); stencil(x, 'A TICKET', w / 2, 470, 80, INKC); });
    k.box(0.8, 0.8, 0.03, M.white, 0, 1.15, 0.04, { p: g, r: 0.01 }); const p = plane(T, 0.76, 0.76, tx); p.position.set(0, 1.15, 0.06); g.add(p); }
  finish(T, root);
  return Object.assign(root, { userData: { kind: 'fete', marks: { table: V(0, TY, TZ), kid: V(-1.25, 0, 0.12), kidYaw: Math.PI / 2, seller: V(-0.25, 0, -0.78), prize: V(0.1, TY, TZ - 0.12), bucket: V(-0.72, TY, TZ + 0.04) }, fog: ['#cfe0f0', 60, 400] } }); }

// ================================================================= THE BEACH ================================================
export function beach(T) { const M = MATS(T), root = new T.Group(); root.name = 'beach'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(21);
  const sand = new T.MeshStandardMaterial({ map: sandTex(T).map, normalMap: sandTex(T).normalMap, roughness: 0.95 }); sand.map.wrapS = sand.map.wrapT = T.RepeatWrapping; sand.map.repeat.set(10, 10);
  // the beach slopes down toward -z into the sea (sea level y = -0.25 at z = -6)
  const g0 = new T.PlaneGeometry(120, 60, 60, 30).rotateX(-Math.PI / 2); { const p = g0.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 4; const y = z < -6 ? -0.25 - (-6 - z) * 0.12 : (z + 6) * 0.05 - 0.25 + 0.12 * Math.sin(x * 0.3) * Math.sin(z * 0.5) * clamp((z + 4) / 6); const rr = Math.hypot(x, z - 0.6), fl = clamp((rr - 1.6) / 1.4); p.setXYZ(i, x, lerp(-0.02, Math.min(y, 0.5 + 0.1 * Math.sin(x * 0.2)), fl), z); } g0.computeVertexNormals(); }
  const gm = new T.Mesh(g0, sand); gm.position.y = 0.0; gm.receiveShadow = true; gm.userData.inkClass = 'hidden'; gm.userData.noCheck = true; root.add(gm);
  const sea = K.makeSea(T, { size: 900, color: '#2fb8d8', deep: '#1f7ac8', crestC: '#eefcff' }); sea.position.set(0, -0.28, -300); sea.userData.noCheck = true; sea.userData.inkClass = 'hidden'; root.add(sea);
  // palms (left and right of the chair), far islands, rocks
  const PALMS = [[-3.6, -1.0, 7.5, 0.35], [-5.2, 1.4, 9.5, 0.2], [3.8, -0.4, 8.5, -0.3], [6.5, 1.8, 10, -0.2], [-9, 2, 8, 0.4], [10, 0.5, 9, -0.3]];
  for (const [x, z, h, lean] of PALMS) { const p = palm(T, { seed: Math.round(x * 7 + z), height: h, lean: Math.abs(lean) }); p.position.set(x, 0, z); p.rotation.y = lean > 0 ? 0.4 : Math.PI - 0.4; noCheck(p); root.add(p); }
  for (let i = 0; i < 3; i++) { const fi = farIsland(T, { seed: i + 2, width: 60 + i * 30, color: '#6aa08a' }); fi.position.set(-120 + i * 130, -0.3, -260 - i * 40); noCheck(fi); root.add(fi); }
  for (let i = 0; i < 6; i++) { const q = k.mesh(new T.DodecahedronGeometry(0.4 + r() * 0.5, 0), S(T, '#8a8078', { roughness: 0.9, flatShading: true }), -8 + r() * 16, 0.1, 3 + r() * 4, { rot: [r(), r(), r()] }); q.userData.noCheck = true; }
  // the lounger: a low wooden frame, a striped canvas seat (y 0.42) and a reclined back on the -z side? no: back on +z side, he faces -z (the sea)... we face him from the sea side, so he faces +z (toward camera) with the sea behind
  const CH = V(0, 0, 0.4), SEATH = 0.44, wood = S(T, '#c98d54', { roughness: 0.7 }), cloth = new T.MeshStandardMaterial({ map: canvasTex(T, 256, 64, (x, w, h) => { ['#e8443a', '#fffaf0', '#2ab0d8', '#fffaf0'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 64, 0, 64, h); }); }), roughness: 0.8, side: T.DoubleSide });
  const LOUNGER = k.group(CH.x, 0, CH.z, 0); LOUNGER.userData.keep = true; LOUNGER.name = 'lounger';
  { const g = LOUNGER; for (const s of [-1, 1]) { k.box(0.05, 0.05, 0.62, wood, s * 0.3, SEATH - 0.06, 0.05, { p: g, r: 0.01 }); k.box(0.05, SEATH - 0.06, 0.05, wood, s * 0.3, (SEATH - 0.06) / 2, 0.33, { p: g, r: 0.01 }); k.box(0.05, SEATH - 0.06, 0.05, wood, s * 0.3, (SEATH - 0.06) / 2, -0.23, { p: g, r: 0.01 }); k.box(0.05, 0.75, 0.05, wood, s * 0.3, SEATH + 0.3, -0.36, { p: g, r: 0.01, rot: [-0.32, 0, 0] }); k.box(0.06, 0.04, 0.4, wood, s * 0.34, SEATH + 0.2, -0.05, { p: g, r: 0.01 }); }
    k.box(0.56, 0.02, 0.6, cloth, 0, SEATH - 0.03, 0.05, { p: g, r: 0 }); k.box(0.56, 0.7, 0.02, cloth, 0, SEATH + 0.3, -0.38, { p: g, r: 0, rot: [-0.32, 0, 0] }); }
  // the parasol, the side table with the drink
  { const g = k.group(-1.1, 0, -0.2, 0); k.cyl(0.025, 0.025, 2.4, M.white, 0, 1.2, 0, { p: g, seg: 8, rot: [0, 0, 0.12] }); const can = new T.Mesh(new T.ConeGeometry(1.3, 0.5, 12, 1, true), new T.MeshStandardMaterial({ map: canvasTex(T, 512, 64, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fffaf0' : '#e8443a'; x.fillRect(i * w / 12, 0, w / 12, h); } }), roughness: 0.7, side: T.DoubleSide })); can.position.set(-0.28, 2.45, 0); can.rotation.z = 0.12; can.castShadow = true; g.add(can); }
  { k.cyl(0.25, 0.25, 0.03, wood, 0.75, 0.55, 0.45, { seg: 18 }); k.cyl(0.03, 0.03, 0.55, wood, 0.75, 0.275, 0.45, { seg: 8 }); }
  finish(T, root);
  const DR = drink(T); DR.position.set(0.75, 0.565, 0.45); root.add(DR);
  const set = (q = {}) => { sea.userData.U && (sea.userData.U.uT.value = q.t ?? 0); };
  return Object.assign(root, { userData: { kind: 'beach', set, sea, lounger: LOUNGER, marks: { chair: { p: CH.clone().add(V(0, 0, 0.12)), yaw: 0 }, seatH: SEATH, table: V(0.75, 0.57, 0.45), drink: DR, stand: V(0.25, 0, 1.6) }, fog: ['#cfeaf8', 120, 900] } }); }
