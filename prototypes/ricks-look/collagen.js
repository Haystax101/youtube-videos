// Collagen / vitamin C explainer props for the Ricks look (ep 033 "this surgeon gave himself scurvy", beats 8-14: the
// unhealed cut, the collagen ropes that glue a cut shut, the cell factory that needs a vitamin C key, the brick wall with
// no mortar, the 1940 vitamin C drip, the orange juice payoff). Same kit as hospital.js: painted canvas textures,
// chunky bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps.
// 1 unit = 1 m, y up, floor y = 0, fronts face +z. Every set(...) is a pure function of its arguments (frames render
// out of order on 8 machines): nothing accumulates between calls.
//
//   import * as CO from '../../prototypes/ricks-look/collagen.js';
//   CO.skinSection(T, o)   a giant cartoon cross-section of skin (peach epidermis with little hairs, pink dermis with
//                          capillaries, yellow fat globules) split by a cut. userData.set({ weave 0..1, pull 0..1, t })
//                          weave: twisted cream-pink collagen ropes grow across the gap in a criss-cross lattice;
//                          pull: the ropes tighten and drag the two halves together until the cut is a closed seam.
//                          Origin at the floor centre of the block; ~4.2 m wide (o.w), 1.7 m tall, front face z = +0.6.
//                          userData.gapCentre() -> local point in the gap (for labels / effects).
//   CO.collagenRope(T, o)  one twisted three-strand rope along +x, length 1 (scale.x sets the length), radius o.r.
//   CO.cellFactory(T, o)   a pink cell with a little brick factory on it (sawtooth roof, chimney, gears, a red/green
//                          lamp), a keyhole plate holding a big orange VITAMIN C key, and a conveyor belt out to +x that
//                          turns out collagen ropes. userData.set(t, { keyOut: time | null, t0 }) the key is in until
//                          keyOut, then pops up and out; the belt slows to a stop over 0.7 s and ropes made after the key
//                          left come out floppy and broken (pale, thin, snapped). Belt position is an exact integral of
//                          the speed, so it is a pure function of t. userData.keyWorld() -> key bow world position.
//   CO.brickWall(T, o)     a dry-stacked red brick wall (o.cols x o.rows, no mortar: dark gaps between bricks).
//                          userData.set({ n, wobble, topple, t }) n bricks placed so far (float: the next one lowers in),
//                          wobble 0..1 sways the upper rows, topple 0..1 tips the top rows back and tumbles them down onto
//                          a heap behind and beside the wall (never toward +z). userData.slot(i) -> local centre of brick
//                          i (row by row from the bottom left), userData.count.
//   CO.ivStand(T, o)       a 1940 drip: a tall chrome stand on a tripod, an upside-down glass bottle in a wire bail with a
//                          paper VITAMIN C label, a rubber stopper, a glass drip chamber with falling drops and a red
//                          rubber tube. userData.set(t, { to: world point | null, level 0..1, rate drops/s }) runs the
//                          tube with a soft sag to `to` (an arm), drops fall in the chamber. Origin at the floor.
//   CO.ojGlass(T, o)       a big tumbler of orange juice with an orange slice on the rim and a striped paper straw.
//                          Origin at the glass base; o.s scale (1 = 0.2 m tall). userData.set({ level 0..1 }).
//   CO.orange(T, o)        a dimpled orange with a stalk and a leaf (o.r radius, default 0.085). Origin at its centre.
//   CO.chocBar(T, o)       a chocolate bar, half unwrapped from a red and gold wrapper. Origin at its centre, long axis x.
//   CO.backMirror(T, o)    a wall mirror whose "reflection" is a bare back with a surgical seam: userData.set({ gap
//                          0..1 (0 = neat healed line, 1 = gaping), stitches 0..1, t }). Origin at the bottom centre of the
//                          frame, facing +z. Used for the mirror shots (look over your shoulder at the cut).
//   CO.label / CO.inkShield re-exported from hospital.js (Poppins ink labels and their ink occluder card).

import * as K from './kit.js';
import { makeKit } from './interiors.js';
import { label, inkShield } from './hospital.js';
export { label, inkShield };

const TAU = Math.PI * 2;
const INKC = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const fract = (x) => x - Math.floor(x);
const sh = K.shade;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; q.userData.keep = true; }); return o; };
const std = (T, color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const rng = K.rng;

// ------------------------------------------------------------------ textures ---------------------------------------
function dermisTex(T) { return cache(T, 'dermis', () => canvasTex(T, 512, 512, (x, w, h) => { const r = rng(7); x.fillStyle = '#f2849a'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 40, [sh('#f2849a', 0.9), sh('#f2849a', 1.08)], 0.08, 0.16, 20, 70);
  // wavy capillaries and little fibre strokes
  x.strokeStyle = '#d8344a'; x.lineWidth = 9; for (let i = 0; i < 5; i++) { const y0 = 60 + i * 95; x.beginPath(); x.moveTo(-10, y0); for (let u = 0; u <= w + 20; u += 40) x.lineTo(u, y0 + Math.sin(u * 0.03 + i * 2) * 22); x.stroke(); }
  x.strokeStyle = 'rgba(255,220,226,.55)'; x.lineWidth = 4; for (let i = 0; i < 70; i++) { const u = r() * w, v = r() * h, a = r() * 3; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + Math.cos(a) * 20, v + Math.sin(a) * 20 + 8, u + Math.cos(a) * 40, v + Math.sin(a) * 40); x.stroke(); } })); }
function fatTex(T) { return cache(T, 'fat', () => canvasTex(T, 512, 512, (x, w, h) => { const r = rng(9); x.fillStyle = '#f4c43a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { const u = r() * w, v = r() * h, rr = 22 + r() * 30; x.fillStyle = r() < 0.5 ? '#ffe070' : '#ffd84e'; x.beginPath(); x.arc(u, v, rr, 0, TAU); x.fill(); x.strokeStyle = 'rgba(190,130,20,.8)'; x.lineWidth = 5; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(u - rr * 0.35, v - rr * 0.35, rr * 0.25, 0, TAU); x.fill(); } })); }
function epiTex(T) { return cache(T, 'epi', () => canvasTex(T, 512, 128, (x, w, h) => { const r = rng(5); x.fillStyle = '#f8c8a8'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(200,120,100,.45)'; x.lineWidth = 3; for (let i = 0; i < 46; i++) { const u = r() * w, v = r() * h; x.beginPath(); x.ellipse(u, v, 14, 7, 0, 0, TAU); x.stroke(); }
  x.fillStyle = '#e8987a'; x.fillRect(0, 0, w, 14); })); }
function beltTex(T) { return cache(T, 'belt', () => { const t = canvasTex(T, 256, 64, (x, w, h) => { x.fillStyle = '#3a3640'; x.fillRect(0, 0, w, h); x.fillStyle = '#56525e'; for (let u = 0; u < w; u += 32) x.fillRect(u, 0, 12, h); x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); });
  t.wrapS = T.RepeatWrapping; return t; }); }
function keyTex(T) { return cache(T, 'keyTex', () => canvasTex(T, 512, 512, (x, w, h) => { const c = w / 2; x.fillStyle = '#ff9a1c'; x.beginPath(); x.arc(c, c, c - 6, 0, TAU); x.fill();
  // orange peel dimples
  const r = rng(3); x.fillStyle = 'rgba(200,90,0,.25)'; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = r() * (c - 30); x.beginPath(); x.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, 5, 0, TAU); x.fill(); }
  x.lineWidth = 14; x.strokeStyle = INKC; x.beginPath(); x.arc(c, c, c - 10, 0, TAU); x.stroke();
  x.font = '800 300px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 30; x.strokeStyle = INKC; x.strokeText('C', c, c + 52); x.fillStyle = '#ffffff'; x.fillText('C', c, c + 52);
  x.font = '800 74px Poppins, sans-serif'; x.lineWidth = 16; x.strokeText('VITAMIN', c, c - 140); x.fillText('VITAMIN', c, c - 140); })); }
function ivLabelTex(T) { return cache(T, 'ivLabel', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28);
  x.fillStyle = INKC; x.font = '800 96px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VITAMIN', w / 2, 92); x.fillStyle = '#e05a10'; x.font = '800 110px Poppins, sans-serif'; x.fillText('C', w / 2, 190); })); }
function peelTex(T) { return cache(T, 'peel', () => canvasTex(T, 256, 128, (x, w, h) => { const r = rng(12); x.fillStyle = '#ff8a14'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? 'rgba(200,80,0,.35)' : 'rgba(255,190,80,.45)'; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 2, 0, TAU); x.fill(); } })); }
function sliceTex(T) { return cache(T, 'slice', () => canvasTex(T, 256, 256, (x, w, h) => { const c = w / 2; x.fillStyle = '#ff8a14'; x.beginPath(); x.arc(c, c, c - 2, 0, TAU); x.fill(); x.fillStyle = '#fff0c0'; x.beginPath(); x.arc(c, c, c - 16, 0, TAU); x.fill();
  for (let i = 0; i < 10; i++) { const a0 = i / 10 * TAU + 0.06, a1 = (i + 1) / 10 * TAU - 0.06; x.fillStyle = '#ffb02a'; x.beginPath(); x.moveTo(c, c); x.arc(c, c, c - 26, a0, a1); x.closePath(); x.fill(); }
  x.lineWidth = 6; x.strokeStyle = INKC; x.beginPath(); x.arc(c, c, c - 3, 0, TAU); x.stroke(); })); }
function strawTex(T) { return cache(T, 'straw', () => { const t = canvasTex(T, 64, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0302a'; for (let v = -h; v < h * 2; v += 40) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v + 30); x.lineTo(w, v + 48); x.lineTo(0, v + 18); x.fill(); } }); return t; }); }
function wrapperTex(T) { return cache(T, 'wrapper', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#c8202a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.fillRect(0, 24, w, 16); x.fillRect(0, h - 40, w, 16);
  x.font = '800 92px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9a0'; x.fillText('CHOC', w / 2, h / 2 + 4); })); }
function backTex(T) { return cache(T, 'backTex', () => canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#eef2f6'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(120,150,190,.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,150,190,.25)'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }

// ------------------------------------------------------------------ collagen rope ----------------------------------
// three strands twisted round the x axis over length 1; strands alternate cream and pink so the twist reads
export function collagenRope(T, o = {}) { const g = new T.Group(); g.name = 'collagenRope'; const R = o.r ?? 0.07, turns = o.turns ?? 3.2, cols = o.colors || ['#fff1e0', '#ffb8c0', '#ffd8c8'];
  const inner = new T.Group(); g.add(inner);
  for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 48; i++) { const u = i / 48, a = u * turns * TAU + s * TAU / 3; pts.push(new T.Vector3(u, Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5)); }
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 64, R * 0.55, 10, false), std(T, cols[s], { roughness: 0.45, emissive: new T.Color(cols[s]).multiplyScalar(0.12) })); m.castShadow = true; inner.add(m); }
  // rounded caps
  for (const u of [0, 1]) { const c = new T.Mesh(new T.SphereGeometry(R * 1.02, 12, 10), std(T, cols[0], { roughness: 0.45 })); c.position.x = u; c.scale.set(0.5 / (o.capK ?? 1), 1, 1); inner.add(c); }
  noCheck(g); g.userData.R = R; return g; }

// ------------------------------------------------------------------ skin section -----------------------------------
export function skinSection(T, o = {}) { const root = new T.Group(); root.name = 'skinSection'; const k = makeKit(T, root);
  const W = o.w ?? 4.2, D = o.d ?? 1.2, GAP = o.gap ?? 1.0, hw = W / 2, hk = o.hk ?? 1;
  const LY = { fat: [0, 0.55 * hk], derm: [0.55 * hk, 1.4 * hk], epi: [1.4 * hk, 1.4 * hk + 0.3] };   // layer bottoms / tops (o.hk stretches fat and dermis)
  const M = { fat: std(T, '#ffffff', { map: fatTex(T), roughness: 0.5 }), derm: std(T, '#ffffff', { map: dermisTex(T), roughness: 0.5 }), epi: std(T, '#ffffff', { map: epiTex(T), roughness: 0.55 }),
    cut: std(T, '#ff9aa8', { roughness: 0.5 }), hair: std(T, '#6a4228', { roughness: 0.5 }) };
  const halves = [-1, 1].map(sd => { const h = new T.Group(); root.add(h); const hq = makeKit(T, h), w = hw - GAP / 2;
    // the half's inner (cut) face sits at local x = 0; it extends outward along sd
    for (const [nm, [y0, y1]] of Object.entries(LY)) { const r = nm === 'epi' ? 0.06 : 0.03; hq.box(w, y1 - y0, D, M[nm], sd * w / 2, (y0 + y1) / 2, 0, { r }); }
    // rounded lip where the skin is cut (soft pink inner edge, no blood)
    hq.cyl(0.1, 0.1, D * 0.98, M.cut, sd * 0.02, LY.epi[1] - 0.12, 0, { rot: [Math.PI / 2, 0, 0], seg: 14 });
    // little hairs on top
    const r = rng(sd > 0 ? 3 : 4); for (let i = 0; i < 6; i++) { const x = sd * (0.35 + r() * (w - 0.5)), z = (r() - 0.5) * D * 0.7; const hm = hq.cyl(0.01, 0.016, 0.18, M.hair, x, LY.epi[1] + 0.08, z, { seg: 6 }); hm.rotation.z = (r() - 0.5) * 0.6; }
    return { h, sd }; });
  // the collagen ropes: a criss-cross lattice across the gap at three depths of the dermis
  const ROPES = []; const lv = [0.72, 0.98, 1.24].map(y => 0.55 * hk + (y - 0.55) * hk);
  lv.forEach((y, i) => { for (const [dy, z] of [[0.16, 0.36], [-0.16, -0.05], [0.0, 0.2]]) { const rp = collagenRope(T, { r: 0.075, turns: 3 }); root.add(rp); ROPES.push({ rp, ya: y - dy * (i % 2 ? -1 : 1), yb: y + dy * (i % 2 ? -1 : 1), z: z - 0.1, d: ROPES.length }); } });
  const A = new T.Vector3(), B = new T.Vector3(), Dv = new T.Vector3(), X1 = new T.Vector3(1, 0, 0);
  root.userData.set = (q = {}) => { const weave = q.weave ?? 0, pull = q.pull ?? 0, t = q.t ?? 0;
    const gap = lerp(GAP, o.closed ?? 0.3, sstep(0, 1, pull)), squeeze = Math.sin(clamp(pull) * Math.PI) * 0.03;
    halves.forEach(({ h, sd }) => { h.position.x = sd * gap / 2; h.scale.y = 1 - squeeze * 0.4; });
    const n = ROPES.length;
    ROPES.forEach((R, i) => { const k = sstep(i / n * 0.55, i / n * 0.55 + 0.45, weave); R.rp.visible = k > 0.01; if (!R.rp.visible) return;
      A.set(-gap / 2 - 0.12, R.ya, R.z); B.set(gap / 2 + 0.12, R.yb, R.z); Dv.subVectors(B, A); const L = Dv.length();
      R.rp.position.copy(A); R.rp.quaternion.setFromUnitVectors(X1, Dv.normalize()); R.rp.scale.set(Math.max(1e-3, L * k), 1 + 0.08 * Math.sin(t * 7 + i) * (1 - pull), 1); }); };
  root.userData.gapCentre = () => new T.Vector3(0, lv[1], D / 2);
  root.userData.top = LY.epi[1];
  noCheck(root); root.userData.set({}); return root; }

// ------------------------------------------------------------------ cell factory -----------------------------------
// floppy, broken collagen: two thin pale drooping pieces
function floppyRope(T) { const g = new T.Group(); g.name = 'floppyRope'; const m = std(T, '#d8c0bc', { roughness: 0.7 });
  for (const [x0, x1, s] of [[0, 0.36, 1], [0.44, 0.7, -1]]) { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(x0, x1, u); pts.push(new T.Vector3(x, 0.02 + Math.sin(u * Math.PI * 2.5) * 0.03, Math.sin(u * Math.PI * 1.5 + s) * 0.07)); }
    const t = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.028, 6, false), m); t.castShadow = true; g.add(t);
    // frayed ends
    for (const e of [pts[0], pts[12]]) for (let j = 0; j < 3; j++) { const f = new T.Mesh(new T.ConeGeometry(0.012, 0.08, 4), m); f.position.copy(e); f.rotation.z = Math.PI / 2 + (j - 1) * 0.6 * (e === pts[0] ? -1 : 1); g.add(f); } }
  noCheck(g); return g; }
export function cellFactory(T, o = {}) { const root = new T.Group(); root.name = 'cellFactory'; const k = makeKit(T, root);
  const M = { cell: std(T, '#ff8ab0', { roughness: 0.4 }), rim: std(T, '#e8508a', { roughness: 0.45 }), nucleus: std(T, '#9a5ad8', { roughness: 0.4 }),
    brick: std(T, '#f4e6c8', { roughness: 0.7 }), roof: std(T, '#d8402a', { roughness: 0.55 }), trim: std(T, '#2a6ad8', { roughness: 0.5 }), steel: std(T, '#b8c4d2', { roughness: 0.3, metalness: 0.5 }),
    gold: std(T, '#ffc81c', { roughness: 0.3, metalness: 0.4 }), dark: std(T, '#26242c', { roughness: 0.5 }), gear: std(T, '#5ac8e8', { roughness: 0.4 }), window: std(T, '#ffe9a0', { roughness: 0.3, emissive: new T.Color('#ffb84a'), emissiveIntensity: 0.4 }) };
  // the cell: a big flattened pink blob with a darker membrane rim and a purple nucleus behind the factory
  k.mesh(new T.SphereGeometry(2.6, 40, 20), M.cell, 0, -0.2, 0, { s: [1.25, 0.16, 0.8], ink: 'box' });
  k.mesh(new T.TorusGeometry(2.6, 0.12, 10, 64), M.rim, 0, 0.0, 0, { rot: [Math.PI / 2, 0, 0], s: [1.25, 0.8, 1] });
  k.mesh(new T.SphereGeometry(0.75, 28, 18), M.nucleus, -2.0, 0.35, -1.0, { s: [1, 0.7, 1], ink: 'box' });
  for (const [x, z, s] of [[1.9, -1.1, 0.22], [-1.6, -1.6, 0.18], [2.6, -0.4, 0.15], [-2.5, 0.3, 0.2]]) k.mesh(new T.SphereGeometry(s, 14, 10), std(T, ['#7ad86a', '#ffd23a', '#5ac8e8', '#ff6a4a'][Math.floor(x * 7 + 9) % 4]), x, 0.2, z, { s: [1.6, 0.8, 1], ink: 'box' });
  // the factory: a cream brick block with a blue trim, sawtooth red roof, a chimney, lit windows and a hatch on +x
  const F = k.group(-0.55, 0.1, -0.2);
  k.box(1.7, 1.2, 1.2, M.brick, 0, 0.6, 0, { p: F, r: 0.05 }); k.box(1.76, 0.1, 1.26, M.trim, 0, 1.2, 0, { p: F, r: 0.02 }); k.box(1.76, 0.12, 1.26, M.trim, 0, 0.06, 0, { p: F, r: 0.02 });
  for (let i = 0; i < 3; i++) { const sw = new T.Shape(); sw.moveTo(0, 0); sw.lineTo(0.58, 0); sw.lineTo(0.58, 0.42); sw.closePath(); k.ext(sw, 1.2, M.roof, -0.85 + i * 0.58, 1.25, 0, { p: F, bevel: 0.015 }); }
  k.cyl(0.13, 0.16, 0.9, M.roof, -0.5, 1.75, -0.3, { p: F, seg: 14 }); k.cyl(0.17, 0.17, 0.1, M.dark, -0.5, 2.2, -0.3, { p: F, seg: 14 });
  for (const x of [-0.45, 0.35]) { k.box(0.38, 0.34, 0.04, M.window, x, 0.82, 0.61, { p: F, r: 0.02 }); k.box(0.42, 0.04, 0.06, M.trim, x, 0.62, 0.62, { p: F, r: 0.01 }); k.box(0.03, 0.34, 0.05, M.dark, x, 0.82, 0.625, { p: F, r: 0 }); }
  k.box(0.08, 0.5, 0.56, M.dark, 0.86, 0.5, 0.15, { p: F, r: 0.02 });   // hatch on the belt side
  // gears on the front (turn with the belt)
  const gears = []; for (const [x, y, r, d] of [[0.28, 0.32, 0.2, 1], [0.56, 0.42, 0.13, -1]]) { const gg = k.group(x, y, 0.64, 0, F); const ge = new T.Group(); gg.add(ge); const gk = makeKit(T, ge);
    gk.cyl(r, r, 0.06, M.gear, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 20 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; gk.box(0.07, 0.07, 0.06, M.gear, Math.cos(a) * r, Math.sin(a) * r, 0, { r: 0.01, rot: [0, 0, a] }); }
    gk.cyl(r * 0.3, r * 0.3, 0.08, M.dark, 0, 0, 0.01, { rot: [Math.PI / 2, 0, 0], seg: 10 }); gears.push({ ge, r, d }); }
  // status lamp on the roof
  const lampG = std(T, '#3ae86a', { emissive: new T.Color('#3ae86a'), emissiveIntensity: 0.9 }), lampR = std(T, '#ff3a2a', { emissive: new T.Color('#ff3a2a'), emissiveIntensity: 0.9 });
  const lamp = k.sph(0.13, lampG, 0.5, 1.83, 0.2, { p: F, seg: 14 }); k.cyl(0.11, 0.13, 0.08, M.dark, 0.5, 1.72, 0.2, { p: F, seg: 12 });
  // keyhole plate on the front left, the key goes in along -z
  const KP = new T.Vector3(-0.42, 0.42, 0.62); k.box(0.36, 0.44, 0.05, M.gold, KP.x, KP.y, KP.z, { p: F, r: 0.03 }); k.cyl(0.05, 0.05, 0.02, M.dark, KP.x, KP.y + 0.04, KP.z + 0.03, { p: F, rot: [Math.PI / 2, 0, 0], seg: 12 }); k.box(0.04, 0.1, 0.02, M.dark, KP.x, KP.y - 0.04, KP.z + 0.03, { p: F, r: 0 });
  // the key: a big orange disc bow (VITAMIN C face toward +z), a gold shaft into the plate
  const KEY = new T.Group(); F.add(KEY); const kk = makeKit(T, KEY);
  kk.cyl(0.38, 0.38, 0.09, std(T, '#ff8a14', { roughness: 0.45 }), 0, 0.5, 0, { rot: [Math.PI / 2, 0, 0], seg: 36 });
  const face = new T.Mesh(new T.CircleGeometry(0.37, 36), new T.MeshStandardMaterial({ map: keyTex(T), roughness: 0.5 })); face.position.set(0, 0.5, 0.047); KEY.add(face); face.userData.inkClass = 'hidden';
  kk.cyl(0.05, 0.05, 0.42, M.gold, 0, 0.12, 0, { seg: 10 }); kk.box(0.1, 0.06, 0.04, M.gold, 0.06, -0.02, 0, { r: 0.01 }); kk.box(0.08, 0.05, 0.04, M.gold, 0.05, 0.07, 0, { r: 0.01 });
  KEY.userData.home = KP.clone().add(new T.Vector3(0, 0.04, 0.03));
  // the conveyor belt out to +x
  const BL = o.beltLen ?? 2.6, BY = 0.62, BX0 = 0.32, BW = 0.5;
  const bt = beltTex(T).clone(); bt.needsUpdate = true; bt.repeat.set(BL / 0.25, 1); const beltM = new T.MeshStandardMaterial({ map: bt, roughness: 0.6 });
  const belt = k.box(BL, 0.06, BW, beltM, BX0 + BL / 2, BY, 0.15, { r: 0.0, keep: true }); belt.material.map.wrapS = T.RepeatWrapping;
  k.box(BL + 0.1, 0.1, 0.05, M.trim, BX0 + BL / 2, BY - 0.02, 0.15 + BW / 2 + 0.03, { r: 0.015 }); k.box(BL + 0.1, 0.1, 0.05, M.trim, BX0 + BL / 2, BY - 0.02, 0.15 - BW / 2 - 0.03, { r: 0.015 });
  const rollers = []; for (const x of [BX0, BX0 + BL]) { const ro = k.cyl(0.08, 0.08, BW + 0.04, M.steel, x, BY - 0.04, 0.15, { rot: [Math.PI / 2, 0, 0], seg: 14, keep: true }); rollers.push(ro); }
  for (const x of [BX0 + 0.2, BX0 + BL - 0.2]) for (const z of [0.15 - BW / 2 + 0.03, 0.15 + BW / 2 - 0.03]) k.box(0.06, BY - 0.08, 0.06, M.dark, x, (BY - 0.08) / 2 + 0.05, z, { r: 0.01 });
  // a collection crate at the end with finished ropes
  const CR = k.group(BX0 + BL + 0.5, 0.05, 0.15); k.box(0.7, 0.42, 0.62, std(T, '#c88a4e', { roughness: 0.7 }), 0, 0.21, 0, { p: CR, r: 0.02 });
  for (let i = 0; i < 4; i++) { const rp = collagenRope(T, { r: 0.05 }); rp.scale.set(0.62, 1, 1); rp.position.set(-0.31, 0.44, -0.18 + i * 0.12); rp.rotation.y = (i - 1.5) * 0.08; CR.add(rp); }
  // rope items riding the belt
  const SP = 0.85, NI = Math.ceil(BL / SP) + 2, ITEMS = [];
  for (let i = 0; i < NI; i++) { const good = collagenRope(T, { r: 0.07 }); good.scale.set(0.62, 1, 1); root.add(good); const bad = floppyRope(T); root.add(bad); ITEMS.push({ good, bad }); }
  // chimney puffs (geometry, fade when the belt stops)
  const puffM = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0.9 }); const puffs = [];
  for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.SphereGeometry(0.16, 12, 8), puffM.clone()); root.add(p); puffs.push(p); } hidden(new T.Group().add(...puffs));
  puffs.forEach(p => root.add(p));
  const CH = new T.Vector3(-0.55 - 0.5, 0.1 + 2.25, -0.2 - 0.3);
  // belt position s(t): speed 1 m/s (x o.speed) until the key comes out, then a linear ramp to 0 over DEC seconds
  const V0 = o.speed ?? 0.7, DEC = 0.7;
  const sAt = (t, t0, tk) => { const u = Math.max(0, t - t0); if (tk == null || t < tk) return V0 * u; const a = Math.max(0, tk - t0), d = Math.min(t - tk, DEC); return V0 * (a + d - d * d / (2 * DEC)); };
  root.userData.set = (t, q = {}) => { const t0 = q.t0 ?? 0, tk = q.keyOut ?? null; const s = sAt(t, t0, tk) + (q.s0 ?? 1.1), sk = tk == null ? Infinity : sAt(tk, t0, tk) + (q.s0 ?? 1.1);
    const v = tk == null || t < tk ? 1 : clamp(1 - (t - tk) / DEC);
    bt.offset.x = -s / 0.25; rollers.forEach(r => (r.rotation.y = 0)); rollers.forEach(r => { r.rotation.set(Math.PI / 2, s / 0.08, 0); });
    gears.forEach(G => (G.ge.rotation.z = -G.d * s / G.r * 0.5));
    // the key: in, then out (pops up and to the left, spinning a little; never toward the lens)
    const ko = tk == null ? 0 : sstep(tk, tk + 0.35, t), H = KEY.userData.home;
    KEY.position.set(H.x - 0.55 * ko, H.y + 0.15 * Math.sin(ko * Math.PI) + 0.5 * ko, H.z + 0.12 * ko); KEY.rotation.set(0, 0, 0.6 * ko + (tk == null ? 0.0 : 0) );
    KEY.userData.out = ko;
    lamp.material = v > 0.5 ? lampG : lampR;
    // items: item i sits at belt coordinate x = s - i * SP (0 at the hatch); made after the key left -> floppy
    const n0 = Math.floor(s / SP);
    ITEMS.forEach((it, j) => { const i = n0 - j, x = s - i * SP, on = x > 0 && x < BL - 0.05; const floppy = i * SP > sk - 0.05;
      it.good.visible = on && !floppy; it.bad.visible = on && floppy;
      const P = new T.Vector3(BX0 + x - 0.3, BY + 0.03 + 0.07, 0.15); if (it.good.visible) { it.good.position.copy(P); it.good.position.x -= 0.0; it.good.rotation.set(0, 0, 0); }
      if (it.bad.visible) { it.bad.position.set(BX0 + x - 0.32, BY + 0.04, 0.15); } });
    puffs.forEach((p, i) => { const u = fract(t * 0.6 + i / 3); const on = (tk == null || t < tk + DEC) ? 1 : 0; p.visible = on > 0; p.position.copy(CH).add(new T.Vector3(0.25 * u + Math.sin(u * 5 + i) * 0.05, u * 1.0, 0)); p.scale.setScalar(0.5 + u * 1.3); p.material.opacity = 0.9 * (1 - u) * (v > 0.2 ? 1 : v * 5); }); };
  root.userData.plateWorld = () => F.localToWorld(KP.clone());
  root.userData.keyWorld = () => KEY.localToWorld(new T.Vector3(0, 0.5, 0.05));
  root.userData.beltEnd = () => root.localToWorld(new T.Vector3(BX0 + BL, BY + 0.1, 0.15));
  root.userData.hatch = () => root.localToWorld(new T.Vector3(BX0 + 0.1, BY + 0.2, 0.15));
  noCheck(root); root.userData.set(0, {}); return root; }

// ------------------------------------------------------------------ brick wall -------------------------------------
export function brickWall(T, o = {}) { const root = new T.Group(); root.name = 'brickWall';
  const cols = o.cols ?? 6, rows = o.rows ?? 7, BW = o.bw ?? 0.44, BH = o.bh ?? 0.2, BD = o.bd ?? 0.22, G = 0.022;
  const r = rng(o.seed ?? 8), mats = ['#d8402a', '#c8382a', '#e0503a', '#b8302a'].map(c => std(T, c, { roughness: 0.75 }));
  const geo = new T.BoxGeometry(BW, BH, BD); const k = makeKit(T, new T.Group());
  const bricks = [], slots = []; const W = cols * (BW + G);
  for (let j = 0; j < rows; j++) { const off = j % 2 ? (BW + G) / 2 : 0, n = j % 2 ? cols - 1 : cols;
    for (let i = 0; i < n; i++) { const x = -W / 2 + (BW + G) / 2 + off + i * (BW + G), y = BH / 2 + j * (BH + G);
      const b = new T.Group(); root.add(b); const bk = makeKit(T, b); bk.box(BW, BH, BD, mats[Math.floor(r() * mats.length)], 0, 0, 0, { r: 0.025 });
      // a couple of chips/speckles on the face
      bk.box(0.06, 0.03, 0.01, std(T, '#f08a6a'), (r() - 0.5) * BW * 0.6, (r() - 0.5) * BH * 0.4, BD / 2 + 0.003, { r: 0.004, ink: 'none' });
      bricks.push({ b, row: j, sx: r(), sz: r(), sr: r() }); slots.push(new T.Vector3(x, y, 0)); } }
  // a heap target for each brick behind and beside the wall (never toward +z)
  bricks.forEach((B, i) => { const s = slots[i], side = s.x >= 0 ? 1 : -1; B.heap = new T.Vector3(s.x + side * (0.25 + B.sx * 0.9), BH / 2 + (B.row > 4 ? BH : 0) * B.sr, -0.35 - B.sz * 1.1); B.rot = new T.Euler((B.sr - 0.5) * 2.5, (B.sx - 0.5) * 1.5, (B.sz - 0.5) * 2.5); });
  const H = rows * (BH + G);
  root.userData.count = bricks.length; root.userData.slot = (i) => slots[Math.max(0, Math.min(slots.length - 1, i))].clone(); root.userData.height = H; root.userData.width = W;
  root.userData.set = (q = {}) => { const n = q.n ?? bricks.length, wob = q.wobble ?? 0, top = q.topple ?? 0, t = q.t ?? 0, r0 = q.fromRow ?? 2;
    bricks.forEach((B, i) => { const s = slots[i]; B.b.visible = n > i; if (!B.b.visible) return;
      const f = clamp(n - i); const drop = (1 - sstep(0, 1, f)) * 0.45;   // the newest brick lowers into place
      const hk = clamp((B.row - 0.5) / rows); const sway = wob * Math.sin(t * 9 + B.row * 0.5) * hk;
      let p = new T.Vector3(s.x + sway * 0.06 * B.row, s.y + drop, s.z), rx = 0, ry = 0, rz = sway * 0.05 * (B.sr - 0.5) * 2;
      if (top > 0 && B.row >= r0) { const d = (rows - 1 - B.row) * 0.07 + B.sx * 0.05, kk = sstep(d, d + 0.55, top);
        if (kk > 0) { const arc = Math.sin(kk * Math.PI) * 0.35 * (1 + B.row * 0.08); p = p.clone().lerp(B.heap, kk); p.y += arc; rx = -1.2 * kk + B.rot.x * kk * 0.4; ry = B.rot.y * kk; rz = B.rot.z * kk; } }
      B.b.position.copy(p); B.b.rotation.set(rx, ry, rz); }); };
  noCheck(root); root.userData.set({}); return root; }

// ------------------------------------------------------------------ 1940 IV drip -----------------------------------
export function ivStand(T, o = {}) { const root = new T.Group(); root.name = 'ivStand'; const k = makeKit(T, root);
  const M = { chrome: std(T, '#e4ecf4', { roughness: 0.15, metalness: 0.85 }), dark: std(T, '#2a2a32', { roughness: 0.5 }), rubber: std(T, '#c8402a', { roughness: 0.55 }),
    glass: std(T, '#d8f0ff', { roughness: 0.05, transparent: true, opacity: 0.38 }), fluid: std(T, '#ffd070', { roughness: 0.2, transparent: true, opacity: 0.8, emissive: new T.Color('#ffb02a'), emissiveIntensity: 0.15 }) };
  const H = o.h ?? 2.0;
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; k.box(0.42, 0.04, 0.05, M.chrome, Math.cos(a) * 0.2, 0.05, Math.sin(a) * 0.2, { r: 0.01, rot: [0, -a, 0] }); k.sph(0.04, M.dark, Math.cos(a) * 0.4, 0.04, Math.sin(a) * 0.4, { seg: 8 }); }
  k.cyl(0.022, 0.022, H, M.chrome, 0, H / 2, 0, { seg: 10 }); k.sph(0.035, M.chrome, 0, H + 0.01, 0, { seg: 10 });
  k.box(0.36, 0.03, 0.03, M.chrome, 0.16, H - 0.05, 0, { r: 0.008 });
  // the bottle (neck down) in a wire bail hanging from the arm
  const BT = k.group(0.3, H - 0.12, 0); BT.userData.keep = true;
  k.tube([[0, 0.02, 0], [-0.1, -0.1, 0], [-0.12, -0.3, 0]], 0.006, M.chrome, { p: BT }); k.tube([[0, 0.02, 0], [0.1, -0.1, 0], [0.12, -0.3, 0]], 0.006, M.chrome, { p: BT });
  // upright profile (base y 0 .. neck top 0.46), hung neck down: base at -0.06, shoulder -0.36, neck tip -0.52
  const bottle = k.lathe([[0.0, 0.0], [0.11, 0.0], [0.125, 0.02], [0.125, 0.3], [0.1, 0.36], [0.04, 0.4], [0.03, 0.46], [0.0, 0.46]], M.glass, 0, -0.06, 0, { p: BT, seg: 28, ink: 'box' }); bottle.rotation.x = Math.PI; bottle.renderOrder = 3;
  const fluid = k.cyl(0.112, 0.112, 1, M.fluid, 0, -0.3, 0, { p: BT, seg: 24 }); fluid.renderOrder = 2;
  const lab = new T.Mesh(new T.CylinderGeometry(0.128, 0.128, 0.14, 28, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ map: ivLabelTex(T), roughness: 0.7 })); lab.position.set(0, -0.2, 0); BT.add(lab); lab.userData.inkClass = 'hidden';
  k.cyl(0.04, 0.035, 0.06, M.rubber, 0, -0.55, 0, { p: BT, seg: 12 });
  // drip chamber with a falling drop
  const ch = k.cyl(0.03, 0.03, 0.14, M.glass, 0, -0.66, 0, { p: BT, seg: 14 }); ch.renderOrder = 3;
  const drop = k.sph(0.016, std(T, '#ffe08a', { emissive: new T.Color('#ffb02a'), emissiveIntensity: 0.3 }), 0, -0.61, 0, { p: BT, seg: 8 });
  k.cyl(0.028, 0.028, 0.03, M.fluid, 0, -0.72, 0, { p: BT, seg: 12 });
  const tubeM = M.rubber; let tube = new T.Mesh(new T.BufferGeometry(), tubeM); root.add(tube); tube.castShadow = true;
  const P0 = new T.Vector3(), P1 = new T.Vector3();
  root.userData.set = (t, q = {}) => { const lv = q.level ?? 0.8, rate = q.rate ?? 1.6;
    const fh = Math.max(0.01, 0.27 * lv); fluid.scale.y = fh; fluid.position.y = -0.355 + fh / 2;
    const u = fract(t * rate); drop.position.y = -0.6 - u * 0.1; drop.scale.set(1 - u * 0.2, 1 + u * 0.5, 1 - u * 0.2); drop.visible = u < 0.92;
    root.updateMatrixWorld(true); P0.set(0.3, H - 0.12 - 0.74, 0); const A = P0.clone();
    if (q.to) { P1.copy(root.worldToLocal(q.to.clone())); } else P1.set(0.5, 0.9, 0.3);
    const mid = A.clone().lerp(P1, 0.5); mid.y = Math.min(A.y, P1.y) - 0.25; const pts = [A, A.clone().add(new T.Vector3(0, -0.15, 0)), mid, P1.clone().add(new T.Vector3(0, 0.06, 0)), P1];
    tube.geometry.dispose(); tube.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.012, 6, false); };
  root.userData.bottleWorld = () => root.localToWorld(new T.Vector3(0.3, H - 0.4, 0));
  root.userData.dropWorld = () => root.localToWorld(new T.Vector3(0.3, H - 0.12 - 0.66, 0));
  noCheck(root); hidden(tube); tube.userData.inkClass = undefined; root.userData.set(0, {}); return root; }

// ------------------------------------------------------------------ hand props -------------------------------------
export function ojGlass(T, o = {}) { const g = new T.Group(); g.name = 'ojGlass'; const k = makeKit(T, g), s = o.s ?? 1;
  const glass = std(T, '#e8f8ff', { roughness: 0.04, transparent: true, opacity: 0.35 }), juice = std(T, '#ff9a12', { roughness: 0.25, emissive: new T.Color('#ff7a00'), emissiveIntensity: 0.18 });
  const R = 0.07 * s, Hh = 0.2 * s;
  const gm = k.lathe([[R * 0.82, 0], [R * 0.86, 0.012 * s], [R, Hh], [R * 0.94, Hh], [R * 0.78, 0.02 * s], [0, 0.02 * s]], glass, 0, 0, 0, { seg: 28, ink: 'box' }); gm.renderOrder = 3;
  const jm = k.cyl(R * 0.9, R * 0.78, Hh * 0.8, juice, 0, 0.02 * s + Hh * 0.4, 0, { seg: 24 }); jm.renderOrder = 2;
  const top = k.cyl(R * 0.9, R * 0.9, 0.004, std(T, '#ffb43a', { roughness: 0.3 }), 0, 0.02 * s + Hh * 0.8, 0, { seg: 24, ink: 'none' });
  const sl = new T.Mesh(new T.CylinderGeometry(R * 0.55, R * 0.55, 0.012 * s, 24), [std(T, '#ff8a14'), new T.MeshStandardMaterial({ map: sliceTex(T), roughness: 0.5 }), new T.MeshStandardMaterial({ map: sliceTex(T), roughness: 0.5 })]);
  sl.rotation.set(Math.PI / 2, 0, 0.3); sl.position.set(R * 0.9, Hh * 0.95, 0.0); g.add(sl); sl.userData.inkClass = 'hidden';
  const straw = new T.Mesh(new T.CylinderGeometry(0.008 * s, 0.008 * s, Hh * 1.35, 10), new T.MeshStandardMaterial({ map: strawTex(T), roughness: 0.6 })); straw.position.set(-R * 0.35, Hh * 0.75, -R * 0.2); straw.rotation.z = 0.25; g.add(straw);
  noCheck(g); g.userData.set = (q = {}) => { const lv = q.level ?? 1; jm.scale.y = Math.max(0.02, lv); jm.position.y = 0.02 * s + Hh * 0.4 * lv; top.position.y = 0.02 * s + Hh * 0.8 * lv; top.visible = lv > 0.02; };
  g.userData.rim = () => g.localToWorld(new T.Vector3(0, Hh, 0));
  return g; }
export function orange(T, o = {}) { const g = new T.Group(); g.name = 'orange'; const R = o.r ?? 0.085;
  const m = new T.Mesh(new T.SphereGeometry(R, 24, 18), new T.MeshStandardMaterial({ color: '#ffffff', map: peelTex(T), roughness: 0.55 })); m.scale.y = 0.94; m.castShadow = true; g.add(m);
  const st = new T.Mesh(new T.CylinderGeometry(R * 0.08, R * 0.1, R * 0.2, 6), std(T, '#5a3a1a')); st.position.y = R * 0.98; g.add(st);
  const lf = new T.Mesh(new T.SphereGeometry(R * 0.45, 10, 6), std(T, '#3aa83a', { roughness: 0.5 })); lf.scale.set(1, 0.18, 0.45); lf.position.set(R * 0.35, R * 1.02, 0); lf.rotation.z = 0.35; g.add(lf);
  const bk = makeKit(T, new T.Group()); [m, st, lf].forEach(x => { if (!x.geometry.attributes.inkN) bk.mesh(x.geometry, x.material).removeFromParent(); });
  noCheck(g); return g; }
export function chocBar(T, o = {}) { const g = new T.Group(); g.name = 'chocBar'; const k = makeKit(T, g), s = o.s ?? 1;
  const choc = std(T, '#6a3a1e', { roughness: 0.4 }), L = 0.2 * s, Wd = 0.085 * s, Th = 0.016 * s;
  // exposed chocolate half with segment squares
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) k.box(L / 2 / 3 - 0.004 * s, Th, Wd / 2 - 0.004 * s, choc, -L / 2 + (i + 0.5) * L / 2 / 3, Th / 2 + 0.004 * s, -Wd / 4 + j * Wd / 2, { r: 0.003 * s });
  k.box(L / 2, 0.008 * s, Wd, choc, -L / 4, 0.004 * s, 0, { r: 0.002 });
  // wrapper half: red paper with a gold band, a silver foil fringe where it is torn open
  const wr = new T.Mesh(new T.BoxGeometry(L / 2 + 0.006, Th + 0.014 * s, Wd + 0.008), [std(T, '#c8202a'), std(T, '#c8202a'), new T.MeshStandardMaterial({ map: wrapperTex(T), roughness: 0.5 }), std(T, '#c8202a'), new T.MeshStandardMaterial({ map: wrapperTex(T), roughness: 0.5 }), std(T, '#c8202a')]);
  wr.position.set(L / 4, Th / 2 + 0.002, 0); g.add(wr); wr.castShadow = true;
  k.box(0.012 * s, Th + 0.01 * s, Wd + 0.004, std(T, '#e8eef4', { roughness: 0.2, metalness: 0.7 }), 0.002, Th / 2 + 0.002, 0, { r: 0.002 });
  noCheck(g); return g; }

// ------------------------------------------------------------------ back mirror ------------------------------------
// a wall mirror (dark wood frame, gold rim); inside, a fake reflection: a pale wall and you from behind (back of the
// head with slick dark hair, a bare pearly-white bean back like the heads, thin mauve arms, a gown bunched at the waist)
// with a vertical surgical seam with stitches that can gape (soft pink inside, no blood)
export function backMirror(T, o = {}) { const root = new T.Group(); root.name = 'backMirror'; const k = makeKit(T, root);
  const Wm = o.w ?? 0.9, Hm = o.h ?? 1.25, Y0 = o.y ?? 0.9, DZ = 0.24;
  const wood = std(T, '#7a4a26', { roughness: 0.5 }), gold = std(T, '#e8b84a', { roughness: 0.3, metalness: 0.5 });
  k.box(Wm + 0.14, 0.09, 0.09, wood, 0, Y0 - 0.045, 0, { r: 0.02 }); k.box(Wm + 0.14, 0.09, 0.09, wood, 0, Y0 + Hm + 0.045, 0, { r: 0.02 });
  k.box(0.09, Hm + 0.18, 0.09, wood, -Wm / 2 - 0.025, Y0 + Hm / 2, 0, { r: 0.02 }); k.box(0.09, Hm + 0.18, 0.09, wood, Wm / 2 + 0.025, Y0 + Hm / 2, 0, { r: 0.02 });
  k.sph(0.05, gold, 0, Y0 + Hm + 0.12, 0.02, { seg: 10 });
  if (o.stand) { for (const sd of [-1, 1]) { k.box(0.06, Y0 + 0.1, 0.06, wood, sd * (Wm / 2 + 0.025), (Y0 + 0.1) / 2, 0, { r: 0.015 }); k.box(0.08, 0.05, 0.5, wood, sd * (Wm / 2 + 0.025), 0.025, 0, { r: 0.015 }); } }
  else k.box(Wm + 0.2, 0.08, DZ + 0.1, wood, 0, Y0 - 0.1, -DZ / 2 + 0.05, { r: 0.02 });   // a shelf under a wall mirror
  for (const y of [Y0 + 0.012, Y0 + Hm - 0.012]) k.box(Wm, 0.024, 0.03, gold, 0, y, 0.03, { r: 0.006 });
  // the reflection box behind the glass
  const back = new T.Mesh(new T.PlaneGeometry(Wm, Hm), new T.MeshBasicMaterial({ map: backTex(T), toneMapped: false })); back.position.set(0, Y0 + Hm / 2, -DZ); root.add(back); hidden(back);
  for (const sd of [-1, 1]) { const s = new T.Mesh(new T.PlaneGeometry(DZ, Hm), std(T, '#c8dce8', { side: T.DoubleSide })); s.position.set(sd * Wm / 2, Y0 + Hm / 2, -DZ / 2); s.rotation.y = sd * Math.PI / 2; root.add(s); hidden(s); }
  const RB = k.group(0, Y0 - 0.02, -DZ * 0.55); const sc = Hm / 1.25; RB.scale.setScalar(sc);
  const skin = std(T, '#f8f6f2', { roughness: 0.5 }), limb = std(T, '#8a7a90', { roughness: 0.6 }), hair = std(T, '#1a1416', { roughness: 0.4 }), gown = std(T, '#9fd0f0', { roughness: 0.8 });
  k.mesh(new T.CapsuleGeometry(0.26, 0.32, 8, 20), skin, 0, 0.44, 0, { p: RB, s: [1.22, 1, 0.42], ink: 'box' });
  k.mesh(new T.CapsuleGeometry(0.28, 0.06, 6, 20), gown, 0, 0.08, 0, { p: RB, s: [1.24, 1, 0.46], ink: 'box' });
  for (const sd of [-1, 1]) k.tube([[sd * 0.3, 0.68, 0], [sd * 0.4, 0.42, 0.02], [sd * 0.42, 0.14, 0.04]], 0.03, limb, { p: RB, segs: 12 });
  k.cyl(0.06, 0.07, 0.12, skin, 0, 0.8, 0, { p: RB, seg: 12 });
  k.mesh(new T.SphereGeometry(0.25, 28, 18), skin, 0, 1.06, 0, { p: RB, s: [1, 1, 0.45], ink: 'box' });
  k.mesh(new T.SphereGeometry(0.255, 28, 18, 0, Math.PI * 2, 0, 1.75), hair, 0, 1.07, 0.004, { p: RB, s: [1, 1, 0.46], ink: 'box' });
  // shoulder blades and spine (soft lines)
  const ln = basic(T, '#cbbcc6'); for (const sd of [-1, 1]) k.tube([[sd * 0.07, 0.66, 0.112], [sd * 0.17, 0.6, 0.11], [sd * 0.2, 0.5, 0.106]], 0.006, ln, { p: RB, segs: 10 });
  k.tube([[0, 0.72, 0.112], [0, 0.45, 0.112], [0, 0.22, 0.108]], 0.004, ln, { p: RB, segs: 8 });
  // the seam: a vertical cut left of the spine; two lips part by gap; the inside is soft pink
  const SX = -0.12, SY = 0.42, SL = 0.34, SZ = 0.112; const inner = std(T, '#ffb4b8', { roughness: 0.5 }), lip = std(T, '#f4dcd8', { roughness: 0.5 });
  const slit = k.mesh(new T.SphereGeometry(1, 16, 12), inner, SX, SY, SZ - 0.004, { p: RB, s: [0.001, SL / 2, 0.01], ink: 'none' }); slit.userData.keep = true;
  const line = k.mesh(new T.BoxGeometry(0.008, SL * 0.92, 0.004), basic(T, '#a87a8a'), SX, SY, SZ + 0.004, { p: RB, ink: 'none' });
  const lips = [-1, 1].map(sd => { const m = k.mesh(new T.CapsuleGeometry(0.01, SL * 0.86, 4, 8), lip, SX + sd * 0.01, SY, SZ + 0.002, { p: RB, ink: 'none' }); return { m, sd }; });
  const stitches = []; for (let i = 0; i < 6; i++) { const y = SY - SL / 2 + (i + 0.5) * SL / 6; const st = k.box(0.05, 0.006, 0.004, basic(T, '#3a3a5a'), SX, y, SZ + 0.008, { p: RB, r: 0, ink: 'none' }); stitches.push({ st, y }); }
  hidden(RB); noCheck(root);
  root.userData.set = (q = {}) => { const gap = clamp(q.gap ?? 0), stn = q.stitches ?? 1, w = 0.003 + gap * 0.03;
    slit.scale.set(Math.max(0.001, w), SL / 2 * (0.88 + 0.1 * gap), 0.012); slit.visible = gap > 0.02; line.visible = gap < 0.35; line.material.color.set(gap < 0.1 ? '#c8a0ac' : '#a87a8a');
    lips.forEach(L => { L.m.position.x = SX + L.sd * (0.004 + w); L.m.visible = gap > 0.02; });
    stitches.forEach((S, i) => { S.st.visible = i < Math.round(stn * 6); S.st.scale.x = 0.8 + gap * 0.5; }); };
  root.userData.seamWorld = () => RB.localToWorld(new T.Vector3(SX, SY, SZ));
  root.userData.centre = () => root.localToWorld(new T.Vector3(0, Y0 + Hm / 2, 0));
  root.userData.set({}); return root; }
