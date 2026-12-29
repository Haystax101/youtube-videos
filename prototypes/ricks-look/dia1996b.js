// Second-half sets and props for ep 059 "the worst Premier League player" (Ali Dia, 1996; beats 7-13, agent B). Same kit as
// obree1993b.js: painted canvas textures (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard
// materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of its arguments. Generic people only; no real
// crests, sponsors, club, league, airline or broadcaster marks anywhere: the home side is plain red-and-white stripes, signs are
// invented words, the studio is plain colour and type.
//
//   import * as DB from '../../prototypes/ricks-look/dia1996b.js';
// ---- SETS (Groups for X.addSet) ----
//   DB.dressing(T)  INDOOR: a 1990s home dressing room. Tiled floor, cream painted brick with a red band, a slatted bench along the
//     back wall (z -2.2, seat y 0.45) under a row of pegs (marks.pegs[i] world-local peg tips, y 1.78): striped shirts hang on all
//     but marks.emptyPeg (a 33 plate above it). A wall calendar spot (marks.calendar, on the back wall, faces +z), a bin spot
//     (marks.bin, floor), the manager's spot by the bin (marks.stand, faces +z). Kit bags, boots, towels, a tactics board, strip lights.
//   DB.cockpit(T)  INDOOR: an airliner flight deck (no airline marks). Captain's seat marks.seat {p, yaw: Math.PI (faces -z)} seat
//     height marks.seatH; panel buttons marks.buttons [world-local points on the panel faces]; marks.handset (the cradle pivot on the
//     left side wall); bright sky and cloud tops outside the windscreen. userData.set({ t, warn 0..1, roll }) flashes the master
//     caution lamps (2.2 Hz), turns the screens red and tilts the attitude display.
//   DB.studio(T)  INDOOR: a modern TV studio: dark glossy floor with light strips, a curved desk, a 3 x 2 video wall (z -4.2) whose
//     picture is userData.set({ t, k }) (k 0..1 pops the big 53 MINUTES in; a replay of an air kick loops below it), a pedestal
//     camera, a light truss. marks.presenter (stands, faces +z), marks.cohost (sits behind the desk, faces +z), marks.wall (centre).
//   DB.pitchStandIn(T) OUTDOOR: a plain 1990s pitch with one stand (crowd cards) and a dugout: only used until agent A's stadium
//     is on the page. marks: touch (touchline z = 0, x along it), dugout, board (fourth official's spot), stand.
//   DB.officeStandIn(T) INDOOR: a plain manager's office (desk, phone, window): only used until agent A's office is there.
//     marks.chair {p, yaw}, desk (top centre), easel.
// ---- PROPS ----
//   DB.contract(T)  a one-month contract, tearable: userData.halves [L, R] (Groups; origin at the middle of the tear edge, sheet in
//     the x-y plane facing +z, L extends -x, R +x). Put both at the same spot with no rotation and it reads as one whole sheet.
//   DB.bin(T)       a dented steel bin (origin floor centre, rim y 0.5, inner radius 0.17); userData.inner (radius, depth).
//   DB.calendar(T)  a wall calendar NOVEMBER 1996: userData.set({ day }) day = 12.0 shows the 12th; fractions flip the page up.
//   DB.checklist(T) a flip chart on an easel: CHECKLIST, five empty boxes (TRIAL, REFERENCES, MEDICAL, PHONE BACK, WATCH HIM PLAY).
//     userData.set({ pen 0..1 }) unused rows stay empty: nothing is ever ticked. Origin floor centre, faces +z.
//   DB.handset(T)   a beige interphone handset on a curly cord: origin at the cord's top (the pivot); hangs along -y.
//     userData.swing(a) swings it about z by a radians.
//   DB.pilotCap(T, person) a captain's cap fitted on a 3D person's head bone (rigid, follows the head). Call once per person.
//   DB.scarfOn(T, person, cols) a knitted two-colour scarf on a 3D person's neck bone.
//   DB.boardStandIn(T) an LED substitution board: userData.set({ off, on }) (red / green two-digit numbers). Origin at the handle.
//   DB.ballStandIn(T) a black-and-white football (radius 0.11, origin centre).
//   DB.label / DB.pop as obree1993b (ink label sprites; pop: depthTest off, for lens-locked words).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { crowd50 } from './court1950b.js';
export const label = labelSprite;
export function pop(T, text, o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffffff', h: o.h ?? 0.5, strokeW: o.sw ?? 36 }); s.material.depthTest = false; s.material.alphaTest = 0.5; s.renderOrder = 9; s.userData.noCheck = s.userData.noFit = true; return s; }

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const HAND = (s) => `700 ${s}px 'Comic Sans MS', 'Segoe Print', Poppins, sans-serif`;
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = o.font || FONT(size); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy, o.max); } x.fillStyle = color; x.fillText(text, cx, cy, o.max); };
const plane = (T, w, h, tex, o = {}) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.6, transparent: !!o.alpha, alphaTest: o.alpha ? 0.4 : 0, side: o.double ? T.DoubleSide : T.FrontSide, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow ?? 0 }));
  m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const screen = (T, w, h, tex) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); m.material.userData.noTone = true; m.userData.inkClass = 'hidden'; m.userData.noCheck = true; return m; };
const roundRect = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };

// ---------------------------------------------------------------- textures ----------------------------------------
function brickTex(T, base, seed = 5) { return cache(T, 'brickD' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 96; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const ox = (j % 2) * bw / 2, c = sh(base, 0.95 + r() * 0.08); x.fillStyle = c; x.fillRect(i * bw + ox + 2, j * bh + 2, bw - 4, bh - 4); hx.fillStyle = '#a8a8a8'; hx.fillRect(i * bw + ox + 3, j * bh + 3, bw - 6, bh - 6); }
  x.fillStyle = 'rgba(0,0,0,.05)'; for (let j = 0; j <= h / bh; j++) x.fillRect(0, j * bh - 2, w, 4); K.blotch(x, w, h, r, 30, [sh(base, 0.92), sh(base, 1.04)], 0.06, 0.12, 20, 60); }, { strength: 1.0 })); }
function tileTex(T, base, seed = 8, n = 8) { return cache(T, 'tileD' + base + n, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n; hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.fillStyle = sh(base, 0.94 + r() * 0.1); x.fillRect(i * s, j * s, s, s); }
  x.fillStyle = 'rgba(40,40,50,.45)'; hx.fillStyle = '#505050'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 2, 0, 4, h); x.fillRect(0, i * s - 2, w, 4); hx.fillRect(i * s - 2, 0, 4, h); hx.fillRect(0, i * s - 2, w, 4); } }, { strength: 0.8 })); }
function woodTex(T, base, seed) { return cache(T, 'woodD' + base, () => K.paint(T, 512, 128, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let k = 0; k < 24; k++) { x.strokeStyle = `rgba(70,40,15,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = r() * h; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 2); x.stroke(); } }, { strength: 1.2 })); }
function grassTex(T) { return cache(T, 'grassD', () => K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(4); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#4f9a3c' : '#5cad46'; x.fillRect(0, i * h / 4, w, h / 4); }
  K.blotch(x, w, h, r, 90, ['rgb(70,130,50)', 'rgb(110,170,80)', 'rgb(120,110,70)'], 0.05, 0.12, 10, 60);
  for (let i = 0; i < 16000; i++) { const u = r() * w, v = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(220,255,170,.2)' : 'rgba(30,80,30,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (r() - 0.5) * 3, v - 4 - r() * 4); x.stroke(); } }, { strength: 0.9 })); }
function stripeTex(T, a = '#e0222a', b = '#f7f5f0', n = 2) { return cache(T, 'strD' + a + b + n, () => { const t = canvasTex(T, 64, 16, (x, w, h) => { for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / n, 0, w / n, h); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; return t; }); }
function carpetTex(T, base) { return cache(T, 'carpD' + base, () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(3); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.06)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 0.5 })); }

function mats(T) { return cache(T, 'matsD', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    brick: X(brickTex(T, '#efe6d2'), { roughness: 0.9 }), tile: X(tileTex(T, '#9fb4c8'), { roughness: 0.4 }), tileW: X(tileTex(T, '#f2f2ee', 9, 6), { roughness: 0.35 }),
    oak: X(woodTex(T, '#b47c44', 7), { roughness: 0.5 }), oakD: X(woodTex(T, '#6e4020', 9), { roughness: 0.55 }), grass: X(grassTex(T), { roughness: 0.95 }),
    carpet: X(carpetTex(T, '#3a4a6a'), { roughness: 0.95 }), carpetB: X(carpetTex(T, '#2a3040'), { roughness: 0.95 }),
    white: S({ color: '#f8f6f0', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.4 }), steel: S({ color: '#b8c2d0', roughness: 0.28, metalness: 0.7 }), chrome: S({ color: '#e4e8ee', roughness: 0.15, metalness: 0.9 }),
    red: S({ color: '#e0222a', roughness: 0.45 }), redD: S({ color: '#8a1e1e', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.42 }), blue: S({ color: '#1f5ad8', roughness: 0.42 }), navy: S({ color: '#1a2450', roughness: 0.5 }),
    orange: S({ color: '#ff7a1a', roughness: 0.45 }), green: S({ color: '#2a8a4a', roughness: 0.5 }), grey: S({ color: '#8a929e', roughness: 0.6 }), greyL: S({ color: '#c8ccd4', roughness: 0.55 }), greyD: S({ color: '#3a3f4a', roughness: 0.5 }),
    greyDD: S({ color: '#24272e', roughness: 0.45 }), panel: S({ color: '#3c4350', roughness: 0.55 }), panelL: S({ color: '#58606e', roughness: 0.5 }), cream: S({ color: '#f4ead2', roughness: 0.6 }), beige: S({ color: '#d8c8a4', roughness: 0.45 }),
    paper: S({ color: '#fbf8f0', roughness: 0.85, side: T.DoubleSide }), rubber: S({ color: '#202024', roughness: 0.8 }), gold: S({ color: '#ffc21c', roughness: 0.25, metalness: 0.75 }),
    leather: S({ color: '#3a2a22', roughness: 0.55 }), seatBlue: S({ color: '#2a3a5a', roughness: 0.7 }), glossy: S({ color: '#1a1e2c', roughness: 0.12, metalness: 0.2 }), glossyB: S({ color: '#20305a', roughness: 0.2, metalness: 0.3 }),
    towel: S({ color: '#f2f0ea', roughness: 0.95 }), bag: S({ color: '#22242c', roughness: 0.7 }), bagR: S({ color: '#c0182a', roughness: 0.7 }),
    glassW: S({ color: '#cfe8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.15, depthWrite: false }),
    lamp: new T.MeshBasicMaterial({ color: '#fff6e0', toneMapped: false }), ledB: new T.MeshBasicMaterial({ color: '#4aa8ff', toneMapped: false }), ledM: new T.MeshBasicMaterial({ color: '#ff3a8a', toneMapped: false }),
  };
  for (const k of ['lamp', 'ledB', 'ledM']) M[k].userData.noTone = true; return M; }); }
export const MATS = mats;

const L_DRESS = { tone: { lit: [1.62, 1.52, 1.34], shade: [0.56, 0.56, 0.7], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.35 }, head: [1, 0.96, 0.9],
  env: { hemi: ['#fff6ea', '#5a5a6a', 1.5], sun: ['#fff0d8', 2.5], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#3a4050', 20, 80], exp: 0.82 } };
const L_COCK = { tone: { lit: [1.66, 1.6, 1.5], shade: [0.5, 0.54, 0.74], lift: [0.03, 0.035, 0.055], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.4 }, head: [1, 0.97, 0.95],
  env: { hemi: ['#eaf4ff', '#4a4a5a', 1.5], sun: ['#fff6e8', 2.8], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#a8c8f0', 30, 400], exp: 0.8 } };
const L_STUDIO = { tone: { lit: [1.6, 1.5, 1.6], shade: [0.48, 0.48, 0.78], lift: [0.035, 0.03, 0.06], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.45 }, head: [1, 0.95, 0.95],
  env: { hemi: ['#f0eaff', '#3a3060', 1.5], sun: ['#fff0f0', 2.6], fill: 0.6, lamps: 1, envI: 0.45, fog: ['#1a1a30', 20, 80], exp: 0.82 } };
const L_OFFICE = { tone: { lit: [1.55, 1.45, 1.3], shade: [0.5, 0.52, 0.68], lift: [0.03, 0.03, 0.045], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.35 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#f4ecdc', '#4a4a5a', 1.4], sun: ['#fff0d8', 2.3], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#3a4050', 20, 80], exp: 0.85 } };
function room(T, k, M, X0, X1, Z0, Z1, HH, floor, wall, o = {}) { const W = X1 - X0, D = Z1 - Z0;
  k.box(W, 0.1, D, floor, (X0 + X1) / 2, -0.05, (Z0 + Z1) / 2, { r: 0, uv: o.fuv || [W / 2, D / 2] });
  k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z0 - 0.06, { r: 0, uv: [W / 2, HH / 2] }); k.box(0.12, HH, D, wall, X0 - 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] }); k.box(0.12, HH, D, wall, X1 + 0.06, HH / 2, (Z0 + Z1) / 2, { r: 0, uv: [D / 2, HH / 2] });
  if (o.front) k.box(W, HH, 0.12, wall, (X0 + X1) / 2, HH / 2, Z1 + 0.06, { r: 0, uv: [W / 2, HH / 2] });
  if (!o.noCeil) k.box(W, 0.1, D, o.ceil || M.cream, (X0 + X1) / 2, HH + 0.05, (Z0 + Z1) / 2, { r: 0 }); }
const pointLamp = (T, root, lamps, x, y, z, I = 6, R = 12, col = '#ffeed0') => { const L = new T.PointLight(col, I, R, 1.4); L.position.set(x, y, z); root.add(L); lamps.push(L); return L; };
// a T-shirt outline (origin at the collar, hangs along -y), extruded; front UVs in metres so a stripe texture repeats
function shirtGeo(T, o = {}) { const s = new T.Shape(), w = o.w ?? 0.52, h = o.h ?? 0.7, sl = o.sl ?? 0.2;
  s.moveTo(-0.08, 0); s.quadraticCurveTo(0, -0.06, 0.08, 0); s.lineTo(0.2, -0.02); s.lineTo(w / 2 + sl * 0.55, -0.12); s.lineTo(w / 2 + sl * 0.3, -0.27); s.lineTo(w / 2 - 0.02, -0.2); s.lineTo(w / 2 - 0.03, -h); s.lineTo(-w / 2 + 0.03, -h); s.lineTo(-w / 2 + 0.02, -0.2); s.lineTo(-w / 2 - sl * 0.3, -0.27); s.lineTo(-w / 2 - sl * 0.55, -0.12); s.lineTo(-0.2, -0.02); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -0.025); return g; }
function shirt(T, k, M, p, x, y, z, ry = 0, num = null) { const g = k.group(x, y, z, ry, p), tex = stripeTex(T).clone(); tex.needsUpdate = true; tex.repeat.set(1 / 0.17, 1);
  const m = new T.Mesh(shirtGeo(T), new T.MeshStandardMaterial({ map: tex, roughness: 0.75 })); m.castShadow = m.receiveShadow = true; m.position.y = -0.04; g.add(m);
  // the collar trim, black cuffs
  k.box(0.17, 0.03, 0.06, M.black, 0, -0.035, 0.0, { p: g, r: 0.01 });
  k.cyl(0.006, 0.006, 0.05, M.chrome, 0, 0.0, 0, { p: g, seg: 6 });   // the hanger hook
  k.box(0.46, 0.014, 0.014, M.oakD, 0, -0.06, 0.03, { p: g, r: 0.004, rot: [0, 0, 0] });
  if (num) { const t = canvasTex(T, 128, 128, (c, w, h) => { stencil(c, num, w / 2, h / 2 + 4, 96, '#17121c', { stroke: '#ffffff', sw: 10 }); }); const pl = plane(T, 0.14, 0.14, t, { alpha: true }); pl.position.set(0.1, -0.24, 0.042); g.add(pl); }
  return g; }

// ================================================================= THE DRESSING ROOM =================================
export function dressing(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'diaDressing'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 59), lamps = [];
  const X0 = -3.6, X1 = 3.6, Z0 = -2.5, Z1 = 4.5, HH = 3.0;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.tile, M.brick, { fuv: [2.4, 2.4], ceil: M.white });
  // a red band and a white tiled dado round the walls
  k.box(X1 - X0, 0.16, 0.02, M.red, 0, 1.15, Z0 + 0.01, { r: 0 }); k.box(X1 - X0, 0.04, 0.02, M.black, 0, 1.25, Z0 + 0.012, { r: 0 });
  for (const s of [X0, X1]) { k.box(0.02, 0.16, Z1 - Z0, M.red, s + (s < 0 ? 0.01 : -0.01), 1.15, (Z0 + Z1) / 2, { r: 0 }); }
  k.box(X1 - X0, 1.07, 0.02, M.tileW, 0, 0.535, Z0 + 0.02, { r: 0, uv: [3.6, 0.55] });
  // the bench along the back wall: slats on steel legs, a shelf under it with boots
  const BZ = -2.2, BY = 0.45;
  for (let i = 0; i < 4; i++) k.box(X1 - X0 - 0.4, 0.035, 0.08, M.oak, 0, BY - 0.02, BZ - 0.16 + i * 0.1, { r: 0.008 });
  for (let i = 0; i < 6; i++) { const x = X0 + 0.5 + i * (X1 - X0 - 1) / 5; k.box(0.05, BY - 0.04, 0.05, M.steel, x, (BY - 0.04) / 2, BZ + 0.12, { r: 0.006 }); k.box(0.05, 0.05, 0.4, M.steel, x, BY - 0.06, BZ, { r: 0.006 }); }
  k.box(X1 - X0 - 0.4, 0.03, 0.3, M.oakD, 0, 0.12, BZ - 0.05, { r: 0.006 });
  // back rail and pegs; shirts on all but the empty one
  k.box(X1 - X0 - 0.4, 0.14, 0.04, M.oak, 0, 1.82, Z0 + 0.04, { r: 0.01 });
  const pegs = [], EMPTY = 5, NUMS = ['2', '5', '7', '9', '11', '33', '14'];
  for (let i = 0; i < 7; i++) { const x = X0 + 0.6 + i * 0.75; const p = V(x, 1.8, Z0 + 0.16); pegs.push(p);
    k.cyl(0.018, 0.018, 0.12, M.chrome, x, 1.8, Z0 + 0.1, { rot: [Math.PI / 2 - 0.25, 0, 0], seg: 8 }); k.sph(0.026, M.chrome, x, 1.815, Z0 + 0.16, { seg: 10 });
    const plate = canvasTex(T, 128, 64, (c, w, h) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17121c'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); stencil(c, NUMS[i], w / 2, h / 2 + 3, 44, '#c0182a'); });
    const pl = plane(T, 0.16, 0.08, plate); pl.position.set(x, 1.98, Z0 + 0.065); root.add(pl);
    if (i !== EMPTY) shirt(T, k, M, root, x, 1.79, Z0 + 0.12, (r() - 0.5) * 0.1, null);
    else { const t = k.box(0.42, 0.012, 0.012, M.chrome, x, 1.72, Z0 + 0.14, { r: 0.004 }); }   // an empty wire hanger
  }
  // kit bags, boots, towels, water bottles along the bench
  for (const [x, m] of [[-2.9, M.bag], [-1.2, M.bagR], [1.9, M.bag], [2.9, M.bagR]]) { k.box(0.55, 0.28, 0.3, m, x, BY + 0.14, BZ - 0.02, { r: 0.1 }); k.box(0.36, 0.03, 0.04, M.black, x, BY + 0.29, BZ - 0.02, { r: 0.012 }); }
  for (let i = 0; i < 7; i++) { const x = X0 + 0.7 + i * 0.95 + r() * 0.2; for (const s of [-1, 1]) { const b = k.group(x + s * 0.06, 0.15, BZ - 0.05 + r() * 0.05, (r() - 0.5) * 0.4); k.box(0.09, 0.07, 0.27, M.black, 0, 0.035, 0, { p: b, r: 0.03 }); k.box(0.09, 0.012, 0.27, M.white, 0, 0.005, 0, { p: b, r: 0.004 }); } }
  for (const x of [-2.2, 0.3, 2.35]) { k.box(0.4, 0.06, 0.32, M.towel, x, BY + 0.03, BZ + 0.02, { r: 0.03 }); }
  for (const x of [-0.5, -0.38, 1.25]) { k.cyl(0.035, 0.035, 0.2, M.red, x, BY + 0.1, BZ + 0.1, { seg: 12 }); k.cyl(0.018, 0.025, 0.04, M.white, x, BY + 0.22, BZ + 0.1, { seg: 10 }); }
  // the left wall: a tactics board with magnets; a massage table; the right wall: a wall clock and a door
  { const g = k.group(X0 + 0.05, 1.6, -0.2, Math.PI / 2); k.box(1.8, 1.1, 0.05, M.greyD, 0, 0, 0, { p: g, r: 0.02 });
    const bt = canvasTex(T, 512, 320, (c, w, h) => { c.fillStyle = '#3a9a4a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, h - 28); c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w / 2, h - 14); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 40, 0, TAU); c.stroke(); c.strokeRect(14, h / 2 - 70, 60, 140); c.strokeRect(w - 74, h / 2 - 70, 60, 140);
      const rr = K.rng(2); for (let i = 0; i < 10; i++) { c.fillStyle = '#e0222a'; c.beginPath(); c.arc(60 + rr() * 180, 40 + rr() * 240, 12, 0, TAU); c.fill(); c.strokeStyle = '#17121c'; c.lineWidth = 3; c.stroke(); } c.strokeStyle = '#ffd23a'; c.lineWidth = 6; c.beginPath(); c.moveTo(140, 200); c.quadraticCurveTo(260, 120, 360, 160); c.stroke(); });
    const pl = plane(T, 1.7, 1.0, bt); pl.position.set(0, 0, 0.03); g.add(pl); }
  { const g = k.group(-2.2, 0, 1.3, 0.2); k.box(0.7, 0.08, 1.9, M.navy, 0, 0.72, 0, { p: g, r: 0.04 }); k.box(0.7, 0.05, 0.4, M.navy, 0, 0.8, -0.75, { p: g, r: 0.03 }); for (const s of [-1, 1]) for (const z of [-0.8, 0.8]) k.box(0.05, 0.68, 0.05, M.steel, s * 0.3, 0.34, z, { p: g, r: 0.006 }); k.box(0.5, 0.08, 0.45, M.towel, 0, 0.8, 0.5, { p: g, r: 0.03 }); }
  { const g = k.group(X1 - 0.05, 0, 1.8, -Math.PI / 2); k.box(1.0, 2.15, 0.06, M.oakD, 0, 1.075, 0, { p: g, r: 0.01 }); k.box(1.1, 2.25, 0.04, M.greyD, 0, 1.12, -0.02, { p: g, r: 0.01 }); k.sph(0.035, M.chrome, 0.38, 1.0, 0.06, { p: g, seg: 10 }); }
  { const g = k.group(X1 - 0.04, 2.35, -0.6, -Math.PI / 2); k.cyl(0.2, 0.2, 0.05, M.black, 0, 0, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(0.18, 0.18, 0.052, M.white, 0, 0, 0.002, { p: g, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.box(0.012, 0.13, 0.01, M.black, 0, 0.05, 0.03, { p: g, r: 0.002 }); k.box(0.1, 0.012, 0.01, M.black, 0.04, 0, 0.032, { p: g, r: 0.002 }); }
  // strip lights
  for (const [x, z] of [[-1.8, -0.5], [1.8, -0.5], [-1.8, 2.2], [1.8, 2.2]]) { k.box(1.4, 0.08, 0.22, M.greyL, x, HH - 0.05, z, { r: 0.02 }); const d = k.box(1.3, 0.02, 0.16, M.lamp, x, HH - 0.1, z, { r: 0, ink: 'none' }); d.userData.noCheck = true; pointLamp(T, root, lamps, x, HH - 0.5, z, 4.5, 9); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_DRESS));
  root.userData = { kind: 'diaDressing', indoor: true, light, sunDir: V(0.35, 0.85, 0.4).normalize(), lamps, fog: light.env.fog, noClouds: true,
    marks: { pegs, emptyPeg: pegs[EMPTY].clone(), calendar: V(1.4, 2.66, Z0 + 0.03), bin: V(1.55, 0, -1.55), stand: V(0.95, 0, -1.05), bench: { z: BZ, y: BY } } };
  return root; }

// ================================================================= THE COCKPIT =======================================
function skyTex(T) { return cache(T, 'skyD', () => canvasTex(T, 1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a6ad8'); g.addColorStop(0.55, '#8cc4f4'); g.addColorStop(0.62, '#e8f4ff'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = K.rng(11); for (let i = 0; i < 70; i++) { const cx = r() * w, cy = h * (0.6 + r() * 0.4), s = 30 + r() * 90; x.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; x.beginPath(); x.ellipse(cx, cy, s * 1.8, s * 0.6, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(190,210,235,.35)'; x.beginPath(); x.ellipse(cx, cy + s * 0.35, s * 1.6, s * 0.25, 0, 0, TAU); x.fill(); } })); }
function pfdDraw(x, w, h, t, warn, roll, kind) { x.fillStyle = '#0a0d14'; x.fillRect(0, 0, w, h);
  if (kind === 0) { x.save(); x.beginPath(); x.rect(20, 20, w - 40, h - 40); x.clip(); x.translate(w / 2, h / 2); x.rotate(roll); const p = 30 * Math.sin(t * 0.9) * warn;
    x.fillStyle = '#2a7ae0'; x.fillRect(-w, -h * 2 + p, w * 2, h * 2); x.fillStyle = '#9a6a3a'; x.fillRect(-w, p, w * 2, h * 2); x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.beginPath(); x.moveTo(-w, p); x.lineTo(w, p); x.stroke();
    for (let i = -3; i <= 3; i++) if (i) { x.beginPath(); x.moveTo(-40, p - i * 36); x.lineTo(40, p - i * 36); x.stroke(); } x.restore();
    x.strokeStyle = '#ffd23a'; x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2 - 110, h / 2); x.lineTo(w / 2 - 40, h / 2); x.lineTo(w / 2 - 30, h / 2 + 18); x.moveTo(w / 2 + 110, h / 2); x.lineTo(w / 2 + 40, h / 2); x.lineTo(w / 2 + 30, h / 2 + 18); x.stroke();
    x.fillStyle = 'rgba(40,40,60,.85)'; x.fillRect(20, 20, 60, h - 40); x.fillRect(w - 80, 20, 60, h - 40); x.fillStyle = '#ffffff'; x.font = FONT(26, 700); x.textAlign = 'center'; for (let i = 0; i < 6; i++) { x.fillText(String(240 + i * 10 - Math.round(t * 3) % 10), 50, h - 50 - i * 40); x.fillText(String(31 + i), w - 50, h - 50 - i * 40); } }
  else if (kind === 1) { x.strokeStyle = '#3aff6a'; x.lineWidth = 3; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(w / 2, h - 30, i * 70, Math.PI, TAU); x.stroke(); } x.fillStyle = '#ff3aff'; x.beginPath(); x.moveTo(w / 2, 60); x.lineTo(w / 2 + 120, h * 0.35); x.lineTo(w / 2 + 60, h * 0.7); x.lineTo(w / 2, h - 30); x.lineTo(w / 2 + 3, h - 30); x.lineTo(w / 2 + 63, h * 0.7); x.lineTo(w / 2 + 123, h * 0.35); x.lineTo(w / 2 + 3, 60); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(w / 2, h - 60); x.lineTo(w / 2 - 16, h - 24); x.lineTo(w / 2 + 16, h - 24); x.fill(); x.fillStyle = '#3affff'; x.font = FONT(22, 700); x.textAlign = 'left'; x.fillText('WPT 1', 30, 50); x.fillText('GS 452', 30, 80); }
  else { for (let i = 0; i < 4; i++) { const cx = 90 + (i % 2) * (w / 2 - 20), cy = 90 + Math.floor(i / 2) * (h / 2 - 30), v = 0.55 + 0.25 * Math.sin(t * 0.7 + i) * warn + 0.2 * (i % 2); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.beginPath(); x.arc(cx + 40, cy + 20, 56, Math.PI * 0.75, Math.PI * 2.25); x.stroke();
    x.strokeStyle = warn > 0.5 && i === 1 ? '#ff3a30' : '#3aff6a'; x.lineWidth = 10; x.beginPath(); x.arc(cx + 40, cy + 20, 56, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * clamp(v))); x.stroke(); x.fillStyle = '#ffffff'; x.font = FONT(24, 700); x.textAlign = 'center'; x.fillText(String(Math.round(v * 100)), cx + 40, cy + 30); } }
  if (warn > 0.01) { const on = Math.floor(t * 2.2 * 2) % 2 === 0; if (on) { x.fillStyle = `rgba(255,30,30,${0.85 * clamp(warn * 2)})`; x.fillRect(20, h - 80, w - 40, 60); x.fillStyle = '#ffffff'; x.font = FONT(38); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kind === 2 ? 'ENGINE?' : kind === 1 ? 'WHERE?' : 'WARNING', w / 2, h - 50); x.textBaseline = 'alphabetic'; } } }
export function cockpit(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'diaCockpit'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 77), lamps = [];
  // floor, the back bulkhead with a door, side walls with side windows; the captain sits left (x -0.5) facing -z
  k.box(2.4, 0.1, 3.2, M.carpetB, 0, -0.05, 0.2, { r: 0, uv: [2, 2] });
  k.box(2.4, 2.2, 0.08, M.greyL, 0, 1.1, 1.8, { r: 0 }); k.box(0.7, 1.9, 0.04, M.grey, 0, 0.95, 1.75, { r: 0.01 });
  const skyT = skyTex(T), skyM = new T.MeshBasicMaterial({ map: skyT, toneMapped: false }); skyM.userData.noTone = true;
  const sky = new T.Mesh(new T.CylinderGeometry(14, 14, 16, 48, 1, true, Math.PI * 0.5, Math.PI * 1.0), skyM); sky.material.side = T.BackSide; sky.position.set(0, 1.0, 0); sky.userData.noCheck = sky.userData.noFit = true; sky.userData.inkClass = 'hidden'; root.add(sky);
  for (const s of [-1, 1]) { const x = s * 1.15;
    k.box(0.08, 0.95, 2.6, M.greyL, x, 0.47, 0.0, { r: 0 }); k.box(0.08, 0.6, 2.6, M.greyL, x, 1.95, 0.0, { r: 0 }); k.box(0.08, 0.7, 1.2, M.greyL, x, 1.3, 0.85, { r: 0 });
    k.box(0.1, 0.72, 0.08, M.greyD, x, 1.3, -1.25, { r: 0.02 }); k.box(0.1, 0.72, 0.08, M.greyD, x, 1.3, 0.25, { r: 0.02 }); k.box(0.1, 0.06, 1.5, M.greyD, x, 0.95, -0.5, { r: 0.02 }); k.box(0.1, 0.06, 1.5, M.greyD, x, 1.65, -0.5, { r: 0.02 });
    // side console with a tray and a tiller wheel
    k.box(0.3, 0.12, 1.2, M.panel, x - s * 0.18, 0.78, -0.4, { r: 0.02 }); k.cyl(0.07, 0.07, 0.03, M.black, x - s * 0.2, 0.86, -0.75, { seg: 16 }); }
  // the windscreen frame: three panes each side over the glareshield
  const GZ = -1.35; k.box(2.4, 0.1, 0.5, M.greyD, 0, 1.92, GZ + 0.05, { r: 0.02 }); for (const x of [-1.1, -0.42, 0, 0.42, 1.1]) k.box(0.07, 0.75, 0.08, M.greyD, x, 1.55, GZ - 0.05, { r: 0.015, rot: [-0.25, 0, 0] });
  for (const s of [-1, 1]) { const g = new T.Mesh(new T.PlaneGeometry(0.7, 0.72), M.glassW); g.position.set(s * 0.71, 1.55, GZ - 0.06); g.rotation.x = -0.25; g.userData.noCheck = g.userData.noFit = true; g.userData.inkClass = 'hidden'; root.add(g); }
  // the nose below the windscreen (outside shape), the glareshield and the main panel
  k.box(2.3, 0.1, 0.45, M.greyDD, 0, 1.2, GZ + 0.28, { r: 0.03 });
  const panel = k.group(0, 0.98, GZ + 0.48, 0); panel.rotation.x = -0.32;
  k.box(2.3, 0.42, 0.06, M.panel, 0, 0, 0, { p: panel, r: 0.02 });
  const SCR = [], buttons = [], overhead = [];
  for (const [x, kind] of [[-0.82, 0], [-0.46, 1], [0, 2], [0.46, 1], [0.82, 0]]) { const tex = canvasTex(T, 384, 320); const m = screen(T, 0.3, 0.25, tex); m.position.set(x, 0.0, 0.036); panel.add(m); SCR.push({ tex, kind }); k.box(0.33, 0.28, 0.02, M.black, x, 0, 0.026, { p: panel, r: 0.008 }); }
  // the glareshield control strip: knobs, button rows, two MASTER lamps each side
  const strip = k.group(0, 1.24, GZ + 0.48, 0);
  k.box(1.8, 0.1, 0.12, M.panelL, 0, 0, 0, { p: strip, r: 0.015 });
  for (let i = 0; i < 18; i++) { const x = -0.72 + i * 0.085; if (Math.abs(x) < 0.12) continue; k.box(0.045, 0.035, 0.03, i % 4 ? M.greyL : M.white, x, 0.0, 0.065, { p: strip, r: 0.006 }); buttons.push(V(x, 1.24, GZ + 0.48 + 0.08)); }
  for (const x of [-0.25, 0.25]) k.cyl(0.03, 0.03, 0.04, M.black, x, 0.0, 0.07, { p: strip, rot: [Math.PI / 2, 0, 0], seg: 14 });
  const WARN = []; for (const x of [-0.95, -0.85, 0.85, 0.95]) { const mm = new T.MeshBasicMaterial({ color: x < -0.9 || x > 0.9 ? '#ff2a20' : '#ffb020', toneMapped: false }); mm.userData.noTone = true; const b = k.box(0.07, 0.05, 0.03, mm, x, 1.25, GZ + 0.56, { r: 0.008, ink: 'none' }); b.userData.noCheck = true; WARN.push(mm); }
  // the pedestal between the seats: thrust levers, radios, keypads
  { const g = k.group(0, 0, -0.35, 0); k.box(0.45, 0.72, 1.1, M.panel, 0, 0.36, 0, { p: g, r: 0.03 }); k.box(0.42, 0.04, 1.05, M.panelL, 0, 0.74, 0, { p: g, r: 0.01 });
    for (const s of [-1, 1]) { k.box(0.03, 0.16, 0.03, M.greyL, s * 0.06, 0.84, -0.35, { p: g, r: 0.008, rot: [0.35, 0, 0] }); k.box(0.1, 0.04, 0.05, M.black, s * 0.06, 0.92, -0.38, { p: g, r: 0.015 }); }
    for (let i = 0; i < 2; i++) { const tex = canvasTex(T, 256, 200, (c, w, h) => { c.fillStyle = '#0a0d14'; c.fillRect(0, 0, w, h); c.fillStyle = '#3aff6a'; c.font = FONT(24, 700); for (let j = 0; j < 5; j++) c.fillText(['FLT PLAN', 'PERF', 'FUEL 12.4', 'RTE 1', 'HOLD'][j], 20, 40 + j * 34); }); const m = screen(T, 0.17, 0.13, tex); m.rotation.x = -Math.PI / 2 + 0.35; m.position.set(-0.1 + i * 0.2, 0.765, 0.05); g.add(m);
      for (let j = 0; j < 12; j++) { const b = k.box(0.025, 0.012, 0.022, M.greyL, -0.16 + i * 0.2 + (j % 4) * 0.04, 0.766, 0.16 + Math.floor(j / 4) * 0.035, { p: g, r: 0.004 }); buttons.push(V(-0.16 + i * 0.2 + (j % 4) * 0.04, 0.78, -0.35 + 0.16 + Math.floor(j / 4) * 0.035)); } } }
  // the overhead panel: switch rows
  { const g = k.group(0, 2.02, -0.6, 0); g.rotation.x = 0.35; k.box(1.2, 0.05, 1.1, M.panel, 0, 0, 0, { p: g, r: 0.02 });
    for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const m = (i + j) % 5 === 0 ? M.white : M.greyL; k.box(0.05, 0.03, 0.03, m, -0.48 + i * 0.12, -0.035, -0.42 + j * 0.16, { p: g, r: 0.005 }); }
    g.updateMatrixWorld(true); for (let j = 1; j < 5; j++) for (let i = 0; i < 4; i++) overhead.push(g.localToWorld(V(-0.48 + i * 0.12, -0.06, -0.42 + j * 0.16)).sub(root.position)); }
  // two seats facing -z; yokes in front of them
  const seat = (x) => { const g = k.group(x, 0, -0.12, 0); k.box(0.52, 0.12, 0.5, M.seatBlue, 0, 0.48, 0, { p: g, r: 0.05 }); k.box(0.52, 0.75, 0.12, M.seatBlue, 0, 0.95, 0.28, { p: g, r: 0.05, rot: [0.12, 0, 0] }); k.box(0.3, 0.2, 0.1, M.seatBlue, 0, 1.42, 0.33, { p: g, r: 0.04 });
    k.box(0.36, 0.4, 0.36, M.greyD, 0, 0.21, 0, { p: g, r: 0.03 }); for (const s of [-1, 1]) k.box(0.06, 0.05, 0.38, M.greyD, s * 0.3, 0.7, 0.02, { p: g, r: 0.02 }); return g; };
  seat(-0.52); seat(0.52);
  for (const x of [-0.52, 0.52]) { const g = k.group(x, 0, -0.7, 0); k.cyl(0.03, 0.03, 0.5, M.greyD, 0, 0.45, 0, { p: g, seg: 10 }); k.box(0.36, 0.04, 0.04, M.black, 0, 0.72, 0, { p: g, r: 0.015 }); for (const s of [-1, 1]) k.box(0.04, 0.12, 0.04, M.black, s * 0.17, 0.76, 0, { p: g, r: 0.015 }); }
  // the handset cradle on the left side wall
  const HS = V(-0.8, 1.86, -0.3); k.box(0.12, 0.05, 0.16, M.beige, HS.x, HS.y + 0.04, HS.z, { r: 0.015 }); k.box(0.06, 0.16, 0.06, M.greyD, HS.x, HS.y + 0.13, HS.z, { r: 0.01 });   // the handset cradle under the overhead panel's left edge
  pointLamp(T, root, lamps, 0, 1.9, -0.1, 3.5, 6, '#fff4e8'); pointLamp(T, root, lamps, -0.5, 1.5, -0.9, 1.6, 3, '#dfefff');
  const WL = new T.PointLight('#ff2a1a', 0, 3.2, 1.6); WL.position.set(-0.3, 1.3, -0.72); root.add(WL);   // the warning glow on the captain (not in lamps: set() drives it)
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_COCK)); let key = '';
  root.userData = { kind: 'diaCockpit', indoor: true, light, sunDir: V(-0.3, 0.8, -0.5).normalize(), lamps, fog: light.env.fog, noClouds: true,
    set(q = {}) { const t = q.t ?? 0, warn = q.warn ?? 0, roll = q.roll ?? 0, on = warn > 0.01 && Math.floor(t * 2.2 * 2) % 2 === 0; WARN.forEach((m, i) => m.color.set(on ? (i === 0 || i === 3 ? '#ff2a20' : '#ffb020') : (i === 0 || i === 3 ? '#4a1410' : '#4a3410'))); WL.intensity = warn * (on ? 5 : 0.5);
      const kk = (Math.round(t * 30)) + '|' + warn.toFixed(2) + '|' + roll.toFixed(3); if (kk === key) return; key = kk; SCR.forEach((s, i) => { const c = s.tex.userData.ctx; pfdDraw(c, 384, 320, t + i * 0.3, warn, roll * (i < 2 ? 1 : -1), s.kind); s.tex.needsUpdate = true; }); },
    marks: { seat: { p: V(-0.52, 0, -0.12), yaw: Math.PI }, seatH: 0.54, buttons, overhead, handset: HS, yoke: V(-0.52, 0.74, -0.7), glare: V(0, 1.24, GZ + 0.56) } };
  root.userData.set({});
  return root; }

// ================================================================= THE TV STUDIO =====================================
function wallDraw(x, w, h, t, k) { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a1050'); g.addColorStop(1, '#3a0a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(120,160,255,.18)'; x.lineWidth = 3; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(-200 + i * 140 + (t * 40) % 140, h); x.lineTo(i * 140 + (t * 40) % 140 + 200, 0); x.stroke(); }
  // the replay box (left 55 %): a looping air kick
  const bx = 60, by = 70, bw = w * 0.5, bh = h - 140; x.save(); roundRect(x, bx, by, bw, bh, 18); x.clip();
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#4f9a3c' : '#5cad46'; x.fillRect(bx + i * bw / 8, by, bw / 8 + 1, bh); }
  x.fillStyle = '#c8c8c8'; x.fillRect(bx, by, bw, bh * 0.28); for (let i = 0; i < 40; i++) { x.fillStyle = ['#e0222a', '#f7f5f0', '#30323a'][i % 3]; x.beginPath(); x.arc(bx + 12 + i * bw / 40, by + bh * 0.16 + (i % 2) * 10, 10, 0, TAU); x.fill(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = 4; x.beginPath(); x.moveTo(bx, by + bh * 0.82); x.lineTo(bx + bw, by + bh * 0.82); x.stroke();
  const P = 1.7, ph = ((t % P) + P) % P / P, swing = Math.sin(clamp((ph - 0.25) / 0.35) * Math.PI), fx0 = bx + bw * 0.42, fy = by + bh * 0.8;
  const ballX = bx + bw * (1.05 - 0.9 * ph), ballY = fy - 14;   // the ball rolls right to left, under the boot
  x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(fx0, fy + 6, 70, 12, 0, 0, TAU); x.fill();
  // the player: striped shirt, black shorts, one leg swinging through the air
  const hip = [fx0, fy - 150], leg = (a, col) => { x.strokeStyle = col; x.lineWidth = 26; x.beginPath(); x.moveTo(hip[0], hip[1]); const kx = hip[0] + Math.sin(a) * 70, ky = hip[1] + Math.cos(a) * 70; x.lineTo(kx, ky); x.lineTo(kx + Math.sin(a * 1.3) * 70, ky + Math.cos(a * 1.3) * 70); x.stroke(); x.fillStyle = '#17121c'; x.beginPath(); x.arc(kx + Math.sin(a * 1.3) * 74, ky + Math.cos(a * 1.3) * 74, 14, 0, TAU); x.fill(); };
  leg(-0.15, '#5a3a2a'); leg(-0.9 + 1.9 * swing, '#5a3a2a');
  x.fillStyle = '#17121c'; x.fillRect(hip[0] - 34, hip[1] - 20, 68, 40);
  x.save(); x.translate(hip[0], hip[1] - 20); x.rotate(-0.15 * swing); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#f7f5f0' : '#e0222a'; x.fillRect(-40 + i * 16, -110, 16, 110); } x.strokeStyle = '#17121c'; x.lineWidth = 5; x.strokeRect(-40, -110, 80, 110);
  x.fillStyle = '#5a3a2a'; x.beginPath(); x.arc(0, -140, 30, 0, TAU); x.fill(); x.restore();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ballX, ballY, 15, 0, TAU); x.fill(); x.fillStyle = '#17121c'; x.beginPath(); x.arc(ballX + 4, ballY - 3, 6, 0, TAU); x.fill(); x.strokeStyle = '#17121c'; x.lineWidth = 3; x.beginPath(); x.arc(ballX, ballY, 15, 0, TAU); x.stroke();
  if (swing > 0.6) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 6; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(hip[0], hip[1], 150 + i * 14, 0.3, 1.2); x.stroke(); } }
  x.restore(); x.strokeStyle = '#ffffff'; x.lineWidth = 6; roundRect(x, bx, by, bw, bh, 18); x.stroke();
  x.fillStyle = '#e0222a'; roundRect(x, bx + 18, by + 18, 170, 52, 10); x.fill(); stencil(x, 'REPLAY', bx + 103, by + 46, 34, '#ffffff');
  // the big number (right)
  const cx = bx + bw + (w - bx - bw) / 2, s = k < 1 ? 0.6 + 0.4 * k + 0.12 * Math.sin(k * Math.PI) : 1; x.save(); x.globalAlpha = clamp(k * 3); x.translate(cx, h * 0.42); x.scale(s, s);
  stencil(x, '53', 0, 0, 330, '#ffd23a', { stroke: INKC, sw: 34 }); stencil(x, 'MINUTES', 0, 210, 108, '#ffffff', { stroke: INKC, sw: 18 }); x.restore();
  x.globalAlpha = clamp((k - 0.5) * 3); stencil(x, 'TOTAL CAREER', cx, h * 0.88, 50, '#ff8ac0', { stroke: INKC, sw: 10 }); x.globalAlpha = 1; }
export function studio(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'diaStudio'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  const X0 = -6, X1 = 6, Z0 = -4.6, Z1 = 6, HH = 5.2;
  room(T, k, M, X0, X1, Z0, Z1, HH, M.glossy, M.greyDD, { ceil: M.greyDD });
  // light strips in the floor, a raised round stage
  for (let i = 0; i < 7; i++) { const d = k.box(10, 0.012, 0.04, i % 2 ? M.ledB : M.ledM, 0, 0.006, -3.5 + i * 1.3, { r: 0, ink: 'none' }); d.userData.noCheck = true; }
  k.cyl(3.7, 3.8, 0.12, M.glossyB, 0, 0.06, -1.0, { seg: 64 }); const ring = k.cyl(3.81, 3.81, 0.02, M.ledB, 0, 0.11, -1.0, { seg: 64, ink: 'none', open: true }); ring.userData.noCheck = true;
  // the video wall: 3 x 2 panels with thin bezels; one picture across them
  const WW = 6.4, WH = 3.6, WY = 0.5 + WH / 2, WZ = -4.3;
  k.box(WW + 0.3, WH + 0.3, 0.2, M.black, 0, WY, WZ - 0.1, { r: 0.02 });
  const tex = canvasTex(T, 1600, 900), wall = screen(T, WW, WH, tex); wall.position.set(0, WY, WZ + 0.005); root.add(wall);
  for (const x of [-WW / 6, WW / 6]) { const b = k.box(0.025, WH, 0.01, M.black, x, WY, WZ + 0.012, { r: 0, ink: 'none' }); b.userData.noCheck = true; }
  { const b = k.box(WW, 0.025, 0.01, M.black, 0, WY, WZ + 0.012, { r: 0, ink: 'none' }); b.userData.noCheck = true; }
  // side panels with light columns
  for (const s of [-1, 1]) { k.box(1.6, 4.4, 0.3, M.greyD, s * 4.6, 2.2, -3.9, { r: 0.04, rot: [0, -s * 0.35, 0] }); for (let i = 0; i < 3; i++) { const d = k.box(0.08, 4.0, 0.02, i === 1 ? M.ledM : M.ledB, s * 4.6 + s * (i - 1) * 0.4 * Math.cos(0.35), 2.2, -3.72 + (i - 1) * 0.4 * Math.sin(0.35) * s, { r: 0, ink: 'none', rot: [0, -s * 0.35, 0] }); d.userData.noCheck = true; } }
  // the curved desk (front faces +z), glossy top, a light strip along the front
  { const R = 2.2, a0 = -0.55, a1 = 0.55, g = k.group(0, 0, -2.6, 0); const sh = new T.Shape(); sh.absarc(0, 0, R + 0.35, a0 + Math.PI / 2, a1 + Math.PI / 2, false); sh.absarc(0, 0, R - 0.35, a1 + Math.PI / 2, a0 + Math.PI / 2, true);
    const top = new T.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 32 }); top.rotateX(Math.PI / 2); const tm = k.mesh(top, M.white, 0, 0.82, 0, { p: g });
    const fr = new T.Mesh(new T.CylinderGeometry(R + 0.3, R + 0.3, 0.76, 48, 1, true, a0, a1 - a0), M.glossyB); fr.position.set(0, 0.42, 0); fr.rotation.y = 0; g.add(fr); fr.castShadow = fr.receiveShadow = true;
    const led = new T.Mesh(new T.CylinderGeometry(R + 0.31, R + 0.31, 0.04, 48, 1, true, a0, a1 - a0), M.ledM); led.position.set(0, 0.7, 0); led.userData.noCheck = true; led.userData.inkClass = 'hidden'; g.add(led);
    // mugs, papers, a tablet
    for (const [x, z] of [[-0.6, 2.3], [0.7, 2.25]]) { k.cyl(0.04, 0.035, 0.1, M.white, x, 0.93, z, { p: g, seg: 14 }); k.box(0.21, 0.006, 0.29, M.paper, x + 0.25, 0.885, z - 0.02, { p: g, r: 0.002, rot: [0, 0.2, 0] }); } }
  // stools behind the desk
  const stool = (x, z) => { k.cyl(0.22, 0.22, 0.06, M.black, x, 0.72, z, { seg: 20 }); k.cyl(0.03, 0.03, 0.7, M.chrome, x, 0.36, z, { seg: 8 }); k.cyl(0.25, 0.25, 0.02, M.chrome, x, 0.01, z, { seg: 20 }); k.box(0.4, 0.3, 0.05, M.black, x, 1.0, z - 0.22, { r: 0.02 }); };
  stool(-0.75, -1.35);
  // a pedestal camera on the right, a light truss overhead with lamps
  { const g = k.group(3.6, 0, 1.8, -0.6); k.cyl(0.35, 0.4, 0.15, M.greyD, 0, 0.1, 0, { p: g, seg: 20 }); k.cyl(0.07, 0.07, 1.1, M.greyL, 0, 0.7, 0, { p: g, seg: 12 }); k.box(0.32, 0.3, 0.6, M.greyDD, 0, 1.4, 0, { p: g, r: 0.04 }); k.box(0.3, 0.22, 0.04, M.black, 0, 1.45, 0.33, { p: g, r: 0.02 });
    k.cyl(0.09, 0.11, 0.25, M.black, 0, 1.4, -0.42, { p: g, rot: [Math.PI / 2, 0, 0], seg: 16 }); const tally = k.box(0.05, 0.03, 0.03, M.ledM, 0, 1.58, 0.2, { p: g, r: 0, ink: 'none' }); tally.userData.noCheck = true; }
  for (const z of [-2.5, 0.5, 3.0]) { k.box(11, 0.15, 0.15, M.grey, 0, HH - 0.5, z, { r: 0.02 }); for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; const g = k.group(x, HH - 0.8, z, 0); k.cyl(0.14, 0.16, 0.3, M.black, 0, 0, 0, { p: g, rot: [0.6, 0, 0], seg: 14 }); const d = k.cyl(0.12, 0.12, 0.01, M.lamp, 0, -0.1, 0.14, { p: g, rot: [0.6, 0, 0], seg: 14, ink: 'none' }); d.userData.noCheck = true; } }
  pointLamp(T, root, lamps, 0, 3.5, 1.5, 7, 14, '#fff2ea'); pointLamp(T, root, lamps, -3, 2.5, -2, 4, 8, '#7a9aff'); pointLamp(T, root, lamps, 3, 2.5, -2, 4, 8, '#ff7ab0'); pointLamp(T, root, lamps, 0, 2.6, -3.4, 3, 6, '#c8b0ff');
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_STUDIO)); let key = '';
  root.userData = { kind: 'diaStudio', indoor: true, light, sunDir: V(0.3, 0.8, 0.55).normalize(), lamps, fog: light.env.fog, noClouds: true,
    set(q = {}) { const t = q.t ?? 0, kk = q.k ?? 1, kk2 = Math.round(t * 30) + '|' + kk.toFixed(3); if (kk2 === key) return; key = kk2; wallDraw(tex.userData.ctx, 1600, 900, t, kk); tex.needsUpdate = true; },
    marks: { presenter: V(3.35, 0.12, -1.35), cohost: { p: V(-0.75, 0, -1.35), yaw: 0 }, stoolH: 0.75, wall: V(0, WY, WZ), desk: V(0, 0.88, -0.3) } };
  root.userData.set({ t: 0, k: 1 });
  return root; }

// ================================================================= STAND-INS (until agent A's sets land) =============
export function pitchStandIn(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'diaPitchSI'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(5), skip = [];
  const g = new T.Mesh(new T.PlaneGeometry(110, 80), M.grass.clone()); g.material.map = M.grass.map.clone(); g.material.map.wrapS = g.material.map.wrapT = T.RepeatWrapping; g.material.map.repeat.set(10, 1); g.material.map.needsUpdate = true; g.rotation.x = -Math.PI / 2; g.position.set(0, 0, -36); g.receiveShadow = true; g.userData.inkClass = 'hidden'; root.add(g);
  const line = (w, d, x, z) => { const m = k.box(w, 0.01, d, M.white, x, 0.006, z, { r: 0, ink: 'none', cast: false }); m.userData.noCheck = true; };
  line(105, 0.12, 0, -0.06); line(0.12, 68, 0, -34); line(0.12, 68, -52.5, -34);
  // the stand behind the touchline (toward +z): steps of crowd, a roof, a front wall of plain boards
  const crowd = []; { const z0 = 6, y0 = 1.0, rows = 16, rise = 0.42, run = 0.8;
    for (let j = 0; j < rows; j++) k.box(80, y0 + (j + 1) * rise, run, j % 2 ? M.grey : M.greyD, 0, (y0 + (j + 1) * rise) / 2, z0 + j * run + run / 2, { r: 0 });
    for (let j = 0; j < rows; j++) { const n = 120; for (let i = 0; i < n; i++) { if (r() < 0.05) continue; crowd.push({ x: -38 + i * 76 / n + (r() - 0.5) * 0.2, y: y0 + (j + 1) * rise, z: z0 + j * run + 0.25, s: 0.92 + r() * 0.12, v: Math.floor(r() * 8), c: r(), c2: r(), gx: i / n, f: 0.8 + r() * 0.5, ph: r() * TAU, flip: r() < 0.5, ry: Math.PI }); } }
    k.box(80, 0.3, 14, M.greyD, 0, y0 + rows * rise + 4.5, z0 + rows * run / 2 - 1, { r: 0 }); }
  const cm = crowd50(T, crowd, { modern: false }); cm.rotation.y = 0; root.add(cm); skip.push(cm);
  { const bt = canvasTex(T, 2048, 64, (x, w, h) => { const cols = ['#e0222a', '#ffffff', '#1f5ad8', '#ffc81c']; for (let i = 0; i < 16; i++) { x.fillStyle = cols[i % 4]; x.fillRect(i * w / 16, 0, w / 16, h); stencil(x, ['GO REDS', 'SAINTS ROW', 'MATCHDAY', 'HOME'][i % 4], i * w / 16 + w / 32, h / 2, 34, i % 4 === 1 || i % 4 === 3 ? '#17121c' : '#ffffff', { max: w / 16 - 10 }); } });
    const b = plane(T, 76, 0.9, bt); b.position.set(0, 0.45, 5.6); b.rotation.y = Math.PI; root.add(b); k.box(76, 1.0, 0.1, M.greyD, 0, 0.5, 5.7, { r: 0 }); }
  // the dugout: a perspex shell on a concrete base
  { const g = k.group(-6, 0, 3.6, Math.PI); k.box(5, 0.3, 1.4, M.grey, 0, 0.15, 0, { p: g, r: 0.02 }); k.box(5, 1.9, 0.1, M.navy, 0, 1.25, 0.65, { p: g, r: 0.02 }); k.box(5, 0.1, 1.5, M.navy, 0, 2.2, 0, { p: g, r: 0.02 }); for (const s of [-1, 1]) k.box(0.1, 1.9, 1.4, M.navy, s * 2.45, 1.25, 0, { p: g, r: 0.02 });
    for (let i = 0; i < 8; i++) k.box(0.5, 0.45, 0.45, M.red, -2.1 + i * 0.6, 0.52, 0.3, { p: g, r: 0.03 }); }
  // floodlight pylons beyond the corners
  for (const x of [-48, 48]) { k.box(0.8, 34, 0.8, M.greyL, x, 17, 14, { r: 0.05 }); k.box(6, 3, 0.6, M.greyD, x, 35, 14, { r: 0.05 }); }
  // a scoreboard on the stand roof
  const sbt = canvasTex(T, 512, 160); const sb = screen(T, 6, 1.9, sbt); sb.position.set(14, 12.2, 15.5); sb.rotation.y = Math.PI; root.add(sb); k.box(6.4, 2.2, 0.3, M.black, 14, 12.2, 15.7, { r: 0.02 });
  let sk = ''; const setSB = (q) => { const kk = JSON.stringify(q); if (kk === sk) return; sk = kk; const x = sbt.userData.ctx; x.fillStyle = '#101014'; x.fillRect(0, 0, 512, 160); stencil(x, 'HOME', 110, 50, 44, '#ffffff'); stencil(x, 'AWAY', 400, 50, 44, '#ffffff'); stencil(x, `${q.home ?? 0}`, 110, 115, 70, '#ffd23a'); stencil(x, `${q.away ?? 0}`, 400, 115, 70, '#ffd23a'); stencil(x, `${q.min ?? ''}'`, 256, 110, 46, '#ff6a4a'); sbt.needsUpdate = true; };
  setSB({ home: 0, away: 0, min: 1 });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'diaPitchSI', skipTone: skip, scoreboard: { set: setSB }, crowd: cm,
    update(t, s) { const cq = (s && s.crowd) ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : {}; cm.userData.update(t, null, cq); },
    marks: { touch: V(0, 0, 0), dugout: V(-6, 0, 3.0), board: V(-2.5, 0, 1.2), stand: V(0, 1.0, 6) } };
  return root; }
export function officeStandIn(T) { const M = mats(T), root = new T.Group(); root.name = 'diaOfficeSI'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [];
  room(T, k, M, -3, 3, -2.5, 4, 2.7, M.carpet, M.brick, { ceil: M.white });
  k.box(1.6, 0.05, 0.8, M.oakD, 0, 0.76, -1.2, { r: 0.01 }); k.box(1.5, 0.7, 0.05, M.oakD, 0, 0.38, -1.55, { r: 0.01 });
  k.box(0.22, 0.08, 0.2, M.black, 0.5, 0.82, -1.15, { r: 0.02 });
  const win = new T.Mesh(new T.PlaneGeometry(1.6, 1.0), new T.MeshBasicMaterial({ color: '#a8c0d0', toneMapped: false })); win.material.userData.noTone = true; win.position.set(-1.2, 1.6, -2.43); win.userData.noCheck = true; win.userData.inkClass = 'hidden'; root.add(win);
  pointLamp(T, root, lamps, 0, 2.3, 0, 5, 9);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const light = JSON.parse(JSON.stringify(L_OFFICE));
  root.userData = { kind: 'diaOfficeSI', indoor: true, light, sunDir: V(-0.3, 0.8, 0.5).normalize(), lamps, fog: light.env.fog, noClouds: true,
    marks: { chair: { p: V(0, 0, -1.85), yaw: 0 }, chairH: 0.48, desk: V(0, 0.785, -1.2), easel: V(1.25, 0, -1.05), phone: V(0.5, 0.82, -1.15) } };
  return root; }

// ================================================================= PROPS =============================================
export function contract(T) { const M = mats(T), g = new T.Group(); g.name = 'contract'; const W = 0.21, H = 0.297;
  const tex = canvasTex(T, 420, 594, (x, w, h) => { x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0182a'; x.fillRect(0, 0, w, 14); stencil(x, 'PLAYER', w / 2, 62, 40, '#17121c'); stencil(x, 'CONTRACT', w / 2, 108, 46, '#17121c');
    x.fillStyle = '#ffd23a'; roundRect(x, 90, 140, 240, 50, 10); x.fill(); stencil(x, 'ONE MONTH', w / 2, 166, 34, '#17121c');
    x.fillStyle = 'rgba(23,18,28,.35)'; for (let i = 0; i < 11; i++) x.fillRect(40, 220 + i * 24, i % 4 === 3 ? 200 : 340, 7);
    x.strokeStyle = '#17121c'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 520); x.lineTo(200, 520); x.moveTo(240, 520); x.lineTo(380, 520); x.stroke();
    x.strokeStyle = '#1a3aa8'; x.lineWidth = 4; x.beginPath(); x.moveTo(50, 512); x.bezierCurveTo(80, 470, 100, 540, 130, 500); x.bezierCurveTo(150, 480, 170, 520, 190, 495); x.stroke();
    x.beginPath(); x.moveTo(250, 510); x.bezierCurveTo(270, 480, 300, 530, 320, 498); x.lineTo(370, 505); x.stroke(); });
  // jagged tear down the middle: x offsets per height
  const N = 12, jag = []; { const r = K.rng(33); for (let i = 0; i <= N; i++) jag.push((r() - 0.5) * 0.018 + (i % 2 ? 0.006 : -0.006)); }
  const half = (side) => { const s = new T.Shape(), x0 = side < 0 ? -W / 2 : W / 2; s.moveTo(0 + jag[0], H / 2); s.lineTo(x0, H / 2); s.lineTo(x0, -H / 2); s.lineTo(jag[N], -H / 2); for (let i = N - 1; i >= 0; i--) s.lineTo(jag[i], -H / 2 + (i / N) * H); s.closePath();
    const geo = new T.ShapeGeometry(s); const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.userData.inkClass = 'hidden'; const gg = new T.Group(); gg.add(m); gg.name = 'contractHalf'; return gg; };
  const L = half(-1), R = half(1); g.add(L, R); g.userData.halves = [L, R]; g.userData.size = [W, H]; return noCheck(g); }
export function bin(T) { const M = mats(T), g = new T.Group(); g.name = 'bin'; const k = makeKit(T, g), R = 0.19, H = 0.5, mat = new T.MeshStandardMaterial({ color: '#9aa4b2', roughness: 0.35, metalness: 0.6, side: T.DoubleSide });
  k.cyl(R, R * 0.86, H, mat, 0, H / 2, 0, { seg: 28, open: true }); k.cyl(R * 0.86, R * 0.86, 0.01, mat, 0, 0.006, 0, { seg: 28 }); const rim = new T.Mesh(new T.TorusGeometry(R, 0.012, 8, 32), M.steel); rim.rotation.x = Math.PI / 2; rim.position.y = H; g.add(rim);
  for (let i = 0; i < 3; i++) { const b = k.sph(0.06 + i * 0.01, M.paper, (i - 1) * 0.07, 0.06 + i * 0.02, (i % 2 - 0.5) * 0.08, { seg: 7, seg2: 5 }); b.scale.set(1, 0.8, 1.1); }
  g.userData.inner = { r: R * 0.86 - 0.01, depth: H }; return g; }
function calDay(x, w, h, d) { const dec = d > 30; x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h); x.fillStyle = dec ? '#1f5ad8' : '#c0182a'; x.fillRect(0, 0, w, 64); stencil(x, dec ? 'DECEMBER 1996' : 'NOVEMBER 1996', w / 2, 34, 34, '#ffffff');
  stencil(x, String(dec ? d - 30 : d), w / 2, h * 0.52, 190, '#17121c'); stencil(x, ['FRI', 'SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU'][(d - 1) % 7], w / 2, h * 0.86, 44, '#c0182a'); }
export function calendar(T) { const M = mats(T), g = new T.Group(); g.name = 'calendar'; const k = makeKit(T, g), W = 0.42, H = 0.5;
  k.box(W + 0.04, H + 0.04, 0.012, M.oakD, 0, -H / 2, -0.006, { r: 0.004 }); k.box(W, 0.03, 0.02, M.black, 0, -0.005, 0.01, { r: 0.006 }); k.sph(0.012, M.chrome, 0, 0.03, 0.006, { seg: 8 });
  const texs = {}; const tx = (d) => (texs[d] ??= canvasTex(T, 300, 360, (x, w, h) => calDay(x, w, h, d)));
  const mk = (z) => { const geo = new T.PlaneGeometry(W, H); geo.translate(0, -H / 2, 0); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tx(1), roughness: 0.8, side: T.DoubleSide })); m.position.z = z; m.userData.inkClass = 'hidden'; m.castShadow = true; g.add(m); return m; };
  const under = mk(0.004), flip = mk(0.008);
  g.userData.set = (q = {}) => { const day = q.day ?? 1, d = Math.floor(day), f = day - d; under.material.map = tx(d + (f > 0.001 ? 1 : 0)); flip.material.map = tx(d); flip.visible = f > 0.001 && f < 0.999;
    if (f > 0.999 || f <= 0.001) under.material.map = tx(f > 0.999 ? d + 1 : d); flip.rotation.x = -f * Math.PI * 0.95; flip.position.z = 0.008 + 0.03 * Math.sin(f * Math.PI); };
  g.userData.set({ day: 1 }); return noCheck(g); }
export function checklist(T) { const M = mats(T), g = new T.Group(); g.name = 'checklist'; const k = makeKit(T, g), W = 0.9, H = 1.15, Y = 1.25;
  // the easel: three legs, a ledge
  for (const [x, rz] of [[-0.36, -0.06], [0.36, 0.06]]) k.box(0.04, 1.95, 0.04, M.oakD, x, 0.97, 0.06, { r: 0.008, rot: [0.08, 0, rz] }); k.box(0.04, 1.9, 0.04, M.oakD, 0, 0.93, -0.32, { r: 0.008, rot: [-0.3, 0, 0] });
  k.box(1.0, 0.04, 0.1, M.oakD, 0, Y - H / 2 - 0.02, 0.1, { r: 0.008 }); k.box(W + 0.06, H + 0.04, 0.02, M.greyL, 0, Y, 0.05, { r: 0.006 });
  const tex = canvasTex(T, 720, 920, (x, w, h) => { x.fillStyle = '#fbfbf6'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5ad8'; x.fillRect(0, 0, w, 20);
    stencil(x, 'CHECKLIST', w / 2, 96, 92, '#17121c'); x.strokeStyle = '#c0182a'; x.lineWidth = 8; x.beginPath(); x.moveTo(110, 150); x.lineTo(w - 110, 150); x.stroke();
    const rows = ['TRIAL', 'REFERENCES', 'MEDICAL', 'PHONE BACK', 'WATCH HIM PLAY']; rows.forEach((s, i) => { const y = 250 + i * 140; x.strokeStyle = '#17121c'; x.lineWidth = 9; x.strokeRect(60, y - 42, 84, 84); stencil(x, s, 175, y + 2, 60, '#17121c', { align: 'left', font: HAND(64), max: w - 200 }); }); });
  const pl = plane(T, W, H, tex); pl.position.set(0, Y, 0.065); g.add(pl); g.userData.board = { y: Y, w: W, h: H, z: 0.065 };
  return noCheck(g); }
export function handset(T) { const M = mats(T), g = new T.Group(); g.name = 'handset'; const k = makeKit(T, g), arm = new T.Group(); g.add(arm);
  const pts = []; const L = 0.42, turns = 18; for (let i = 0; i <= 260; i++) { const u = i / 260, a = u * turns * TAU; pts.push([0.012 * Math.cos(a), -u * L, 0.012 * Math.sin(a)]); }
  k.tube(pts, 0.0035, M.beige, { p: arm, segs: 520, radial: 5 });
  const hs = k.group(0, -L - 0.11, 0, 0, arm); k.box(0.055, 0.22, 0.04, M.beige, 0, 0, 0, { p: hs, r: 0.018 }); for (const s of [-1, 1]) k.cyl(0.032, 0.032, 0.035, M.beige, 0, s * 0.1, 0.02, { p: hs, rot: [Math.PI / 2, 0, 0], seg: 14 });
  for (let i = 0; i < 4; i++) k.sph(0.004, M.black, (i % 2 - 0.5) * 0.012, 0.1 + (i < 2 ? 0.006 : -0.006), 0.038, { p: hs, seg: 5 });
  g.userData.swing = (a, b = 0) => { arm.rotation.set(b, 0, a); }; return noCheck(g); }
// a captain's cap on a 3D person: fitted once against the rest pose, parented to the head bone so it turns with the real head
export function pilotCap(T, c, o = {}) { const M = mats(T), cap = new T.Group(); cap.name = 'pilotCap'; const k = makeKit(T, cap), navy = new T.MeshStandardMaterial({ color: '#16203e', roughness: 0.55 }), white = new T.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.5 });
  const R = o.r ?? 0.13; k.cyl(R * 1.18, R, 0.06, white, 0, 0.075, -0.01, { seg: 28 }); k.cyl(R, R * 0.98, 0.055, navy, 0, 0.03, 0, { seg: 28 }); k.cyl(R * 1.005, R * 1.005, 0.016, M.gold, 0, 0.03, 0, { seg: 28, open: true });
  const peak = new T.Mesh(new T.CylinderGeometry(R * 1.02, R * 1.02, 0.008, 28, 1, false, -0.95, 1.9), new T.MeshStandardMaterial({ color: '#0a0a10', roughness: 0.2, metalness: 0.3 })); peak.position.set(0, 0.005, 0.03); peak.rotation.x = 0.18; peak.scale.set(1, 1, 1.15); cap.add(peak);
  k.box(0.05, 0.035, 0.01, M.gold, 0, 0.045, R + 0.002, { r: 0.004 });
  cap.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } });
  // rest pose: the head bone's world frame and the head's top
  c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.updateMatrixWorld(true); const HB = c.bones.Head, hp = new T.Vector3(); HB.updateMatrixWorld(true);
  const top = HB.localToWorld(new T.Vector3(o.up ?? 14.2, o.fwd ?? 1.2, 0)); cap.position.copy(top); cap.rotation.set(o.tilt ?? -0.12, 0, 0); cap.updateMatrixWorld(true);
  const local = new T.Matrix4().copy(HB.matrixWorld).invert().multiply(cap.matrixWorld); HB.add(cap); cap.matrix.copy(local); cap.matrix.decompose(cap.position, cap.quaternion, cap.scale); cap.matrixAutoUpdate = true;
  return cap; }
export function scarfOn(T, c, cols = ['#e0222a', '#f7f5f0'], o = {}) { const tex = canvasTex(T, 64, 16, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = cols[i % 2]; x.fillRect(i * w / 8, 0, w / 8, h); } }); tex.wrapS = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.95 }), s = new T.Group(); s.name = 'scarf';
  const ring = new T.Mesh(new T.TorusGeometry(0.085, 0.032, 10, 24), m); ring.rotation.x = Math.PI / 2 + 0.25; ring.scale.set(1.05, 1.25, 1); s.add(ring);
  const tail = new T.Mesh(new T.BoxGeometry(0.075, 0.34, 0.022), m); tail.position.set(0.05, -0.17, 0.09); tail.rotation.z = 0.08; s.add(tail);
  s.traverse(q => { if (q.isMesh) { q.castShadow = true; q.userData.noCheck = true; } });
  c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0); c.root.updateMatrixWorld(true); const NB = c.bones.Neck; const at = NB.localToWorld(new T.Vector3(o.up ?? 1, o.fwd ?? 1, 0)); s.position.copy(at); s.updateMatrixWorld(true);
  const local = new T.Matrix4().copy(NB.matrixWorld).invert().multiply(s.matrixWorld); NB.add(s); local.decompose(s.position, s.quaternion, s.scale); return s; }
export function boardStandIn(T) { const M = mats(T), g = new T.Group(); g.name = 'subBoardSI'; const k = makeKit(T, g), tex = canvasTex(T, 512, 256);
  k.box(0.62, 0.34, 0.06, M.black, 0, 0.22, 0, { r: 0.02 }); k.box(0.05, 0.22, 0.04, M.greyD, 0, -0.05, 0, { r: 0.01 }); const s = screen(T, 0.56, 0.28, tex); s.position.set(0, 0.22, 0.032); g.add(s);
  let key = ''; g.userData.set = (q = {}) => { const kk = (q.off ?? '') + '|' + (q.on ?? '') + '|' + (q.lit ?? 1); if (kk === key) return; key = kk; const x = tex.userData.ctx; x.fillStyle = '#060608'; x.fillRect(0, 0, 512, 256);
    if (q.lit ?? 1) { stencil(x, String(q.off ?? ''), 128, 128, 170, '#ff2a20'); stencil(x, String(q.on ?? ''), 384, 128, 170, '#2aff5a'); } tex.needsUpdate = true; };
  g.userData.set({ off: '', on: '' }); return noCheck(g); }
export function ballStandIn(T) { const tex = canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#17121c'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = (i + (j % 2) * 0.5) * w / 6, cy = (j + 0.5) * h / 3; x.beginPath(); for (let a = 0; a < 5; a++) x.lineTo(cx + 12 * Math.cos(a * TAU / 5), cy + 12 * Math.sin(a * TAU / 5)); x.fill(); } });
  const m = new T.Mesh(new T.SphereGeometry(0.11, 24, 16), new T.MeshStandardMaterial({ map: tex, roughness: 0.4 })); m.castShadow = true; const g = new T.Group(); g.name = 'ballSI'; g.add(m); return noCheck(g); }
