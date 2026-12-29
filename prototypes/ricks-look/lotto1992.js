// READY: tickets flat60 warehouse cast
// Ep 065 "This man won the lottery 14 times, by buying every ticket", part A sets, props and cast (agent A).
// API (all builders take T = THREE; sets are async and return a Group with userData {indoor, light, sunDir, lamps, marks, update?}):
//   sets:   warehouse (desks+printers, Mandel table at TX=5,TZ=-3 top .76, cork board .showCheques(n|fn), heaps, .fill(k), roller door z=8),
//           flat60 (1960s kitchen, front wall z=2.4: keep cameras z<=2.25; .door.userData.set(k), bulb .glow, papers .slide(k)),
//           lounge (sofa seat .44, TV .tv(t,{show,nums})), street (shopfronts NEWS/LOTTO/CAFE, results board, marks.crowd[5]).
//   people: PEOPLE roles, loadCast(T,P3,['mandel','friend:*','Male_Adult_17']), person(T,makeSticky,P3,role,{i,model}), castSpec.
//   props:  slip/ticket, flutter(.set(t,fn)), heap(.grow k), printer(.run(t,speed)), cheque(.set n), rulebook, pencil, balance(.tilt/.pan),
//           sack, ticketStack, priceTag, tin, coin, bulb(.glow k), cloth, suitcase (origin=handle top), notesBrick, ticketBox.
//   NOTE: catalogue models are always put() with keep=true; mergeStatic misplaces un-kept catalogue models.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as A from './assets.js';
import * as D from './dia1996.js';

export { D };
export const footPose = D.footPose, reach = D.reach, earAt = D.earAt, card = D.card;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
// a catalogue model, its footprint centred on (x, z) and its base at y (some packed models carry an offset in their inner node)
const put = async (root, name, x, y, z, ry = 0, o = {}) => { try { const m = await A.loadModel(name, { fallback: false, ...o }); if (m) { m.rotation.y = ry; m.userData.keep = true;   // never merged: mergeStatic drops the model's own placement (its nodes keep a stale matrixWorld)
    if (o.s) m.scale.setScalar(o.s); m.position.set(0, 0, 0); m.updateMatrixWorld(true);
    const bb = new T0.Box3().setFromObject(m), c = bb.getCenter(new T0.Vector3()); m.position.set(x - c.x, y - bb.min.y, z - c.z); root.add(m); m.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); return m; } } catch (e) { /* model missing: skip */ } return null; };

// ================================================================ CAST ================================================================
export const PEOPLE = { mandel: 'Male_Adult_03', wife: 'Business_Female_03', child: 'Male_Child_01', friend: ['Gardener_Male_01', 'Male_Adult_14', 'Female_Adult_01'],
  investor: ['Business_Male_02', 'Business_Male_05'], helper: ['Male_Adult_06', 'Female_Adult_08', 'Wood_Male_01', 'Business_Male_04'], official: 'Business_Male_03',
  checker: 'Female_Adult_12', loser: ['Male_Adult_09', 'Delivery_Male_01', 'Business_Female_01', 'Male_Adult_01', 'Male_Adult_17'] };
const SEEDS = { mandel: 651, wife: 652, child: 653, friend: 654, investor: 658, helper: 660, official: 666, checker: 667, loser: 670 };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 690) + i, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0, o = {}) => { if (o.model) return o.model; const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { if (r.includes('_')) { names.add(r); continue; } const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
// o.i index into a list role, o.model any Rocketbox name (load it first), o.scale, o.tint
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i, o);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 690) + i, scale: o.scale, tint: o.tint, look3d: o.look3d }); c.role = role; c.qaName = role + (i ? i : ''); return c; }

// ================================================================ MATERIALS / TEXTURES ================================================================
function mats(T) { T0 = T; return cache(T, 'mL', () => ({
  white: S({ color: '#f4f4ef', roughness: 0.45 }), black: S({ color: '#16161a', roughness: 0.5 }), dark: S({ color: '#2a2a30', roughness: 0.6 }), steel: S({ color: '#b8c0c8', roughness: 0.3, metalness: 0.7 }),
  paper: S({ color: '#fbfaf4', roughness: 0.9 }), wood: S({ color: '#8a5a34', roughness: 0.65 }), woodL: S({ color: '#c09060', roughness: 0.6 }), woodD: S({ color: '#5a3a22', roughness: 0.6 }),
  gold: S({ color: '#ffc632', roughness: 0.25, metalness: 0.6 }), red: S({ color: '#d8261c', roughness: 0.5 }), beige: S({ color: '#e4dcc4', roughness: 0.55 }), cream: S({ color: '#efe6cc', roughness: 0.55 }),
  card: S({ color: '#c89a62', roughness: 0.85 }), tape: S({ color: '#d8c49a', roughness: 0.5 }), green: S({ color: '#3f7a4a', roughness: 0.6 }), blue: S({ color: '#2a5ab0', roughness: 0.5 }),
  lamp: new T.MeshBasicMaterial({ color: '#fffbea' }), glass: new T.MeshStandardMaterial({ color: '#cfe4f2', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }),
  concrete: S({ color: '#b4b2aa', roughness: 0.92 }), conDark: S({ color: '#7a7870', roughness: 0.9 }) })); }
// an invented lottery slip (hand-filled, pink) and a printed ticket (white): no real lottery's name or design
function slipTex(T, kind = 'slip', seed = 1) { return cache(T, 'slip|' + kind + seed, () => canvasTex(T, 256, 384, (x, w, h) => { const r = K.rng(seed * 31 + 7);
  if (kind === 'slip') { x.fillStyle = '#ffe2e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8355a'; x.fillRect(0, 0, w, 62); x.fillStyle = '#fff'; x.font = FONT(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LOTTO', w / 2, 33);
    x.strokeStyle = '#e8355a'; x.lineWidth = 2.5; x.font = FONT(15, 700); x.fillStyle = '#e8355a';
    for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const bx = 20 + i * 37, by = 80 + j * 36; x.strokeRect(bx, by, 28, 26); x.fillText(String(j * 6 + i + 1), bx + 14, by + 14); }
    x.strokeStyle = '#1a1a8a'; x.lineWidth = 4; for (let k = 0; k < 6; k++) { const i = Math.floor(r() * 6), j = Math.floor(r() * 8), bx = 20 + i * 37, by = 80 + j * 36; x.beginPath(); x.moveTo(bx + 3, by + 3); x.lineTo(bx + 25, by + 23); x.moveTo(bx + 25, by + 3); x.lineTo(bx + 3, by + 23); x.stroke(); }
    x.strokeStyle = '#e8355a'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); }
  else { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d2a6a'; x.font = FONT(38); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LOTTO', w / 2, 34); x.fillStyle = '#ffc632'; x.fillRect(20, 58, w - 40, 8);
    x.fillStyle = '#2a2a2a'; x.font = '700 21px monospace'; x.textAlign = 'left';
    for (let j = 0; j < 7; j++) { let row = String.fromCharCode(65 + j) + '.'; for (let k = 0; k < 6; k++) row += ' ' + String(1 + Math.floor(r() * 40)).padStart(2, '0'); x.fillText(row, 18, 96 + j * 30); }
    for (let i = 0; i < 46; i++) { const bw = 1 + Math.floor(r() * 4); x.fillRect(22 + i * 4.7, 318, bw, 44); } } })); }
// a collage of slips and tickets for the surface of a heap (opaque)
function heapTex(T) { return cache(T, 'heapTex', () => { const t = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#f2e6dc'; x.fillRect(0, 0, w, h); const r = K.rng(77);
    const srcs = [1, 2, 3, 4].map(i => slipTex(T, i % 2 ? 'slip' : 'ticket', i).userData.canvas);
    for (let n = 0; n < 420; n++) { const cx = r() * w, cy = r() * h, a = r() * TAU, s = 0.28 + r() * 0.12; x.save(); x.translate(cx, cy); x.rotate(a); x.drawImage(srcs[n % 4], -128 * s, -192 * s, 256 * s, 384 * s); x.restore();
      for (const [ox, oy] of [[-w, 0], [w, 0], [0, -h], [0, h]]) if (cx + ox > -80 && cx + ox < w + 80 && cy + oy > -80 && cy + oy < h + 80) { x.save(); x.translate(cx + ox, cy + oy); x.rotate(a); x.drawImage(srcs[n % 4], -128 * s, -192 * s, 256 * s, 384 * s); x.restore(); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); }
// fan-folded printer paper: ticket blocks with perforations, scrolling along v
function streamTex(T) { const base = cache(T, 'streamTex', () => { const t = canvasTex(T, 256, 512, (x, w, h) => { x.fillStyle = '#fbfaf2'; x.fillRect(0, 0, w, h); const r = K.rng(5);
    x.fillStyle = '#b8c0c8'; for (let y = 8; y < h; y += 22) { x.beginPath(); x.arc(10, y, 4, 0, TAU); x.arc(w - 10, y, 4, 0, TAU); x.fill(); }
    for (let b = 0; b < 4; b++) { const y0 = b * 128; x.fillStyle = '#1d2a6a'; x.font = FONT(20); x.fillText('LOTTO', 30, y0 + 26); x.fillStyle = '#333'; x.font = '700 15px monospace';
      for (let j = 0; j < 5; j++) { let row = ''; for (let k = 0; k < 6; k++) row += String(1 + Math.floor(r() * 40)).padStart(2, '0') + ' '; x.fillText(row, 30, y0 + 48 + j * 16); }
      x.strokeStyle = '#9aa0a8'; x.setLineDash([6, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(0, y0 + 127); x.lineTo(w, y0 + 127); x.stroke(); x.setLineDash([]); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t; }); const t = base.clone(); t.needsUpdate = true; return t; }
const paperMat = (T, map, o = {}) => new T.MeshStandardMaterial({ map, roughness: 0.85, ...o });

// ================================================================ PROPS ================================================================
// a single slip / ticket lying flat (x 0.1, z 0.15, origin at its centre); o.kind 'slip' | 'ticket', o.seed
export function slip(T, o = {}) { const g = new T.Group(); g.name = 'slip'; const m = new T.Mesh(new T.BoxGeometry(0.1, 0.0016, 0.15), paperMat(T, slipTex(T, o.kind || 'slip', o.seed || 1)));
  m.castShadow = true; m.receiveShadow = true; g.add(m); noChk(g); return g; }
// many slips at once (instanced, opaque): userData.set(t, fn(i, t) -> [x, y, z, rx, ry, rz] | null) in the group's space
export function flutter(T, n = 60, o = {}) { const g = new T.Group(); g.name = 'flutter'; const geo = new T.BoxGeometry(o.w ?? 0.1, 0.0016, o.d ?? 0.15), out = [];
  for (const [i, kind] of [[0, 'slip'], [1, 'ticket']]) { const im = new T.InstancedMesh(geo, paperMat(T, slipTex(T, kind, 3 + i)), Math.ceil(n / 2)); im.castShadow = true; im.frustumCulled = false; im.count = 0; g.add(im); out.push(im); }
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), SC = new T.Vector3(1, 1, 1);
  g.userData.set = (t, fn) => { const c = [0, 0]; for (let i = 0; i < n; i++) { const q = fn(i, t); if (!q) continue; const im = out[i % 2]; P.set(q[0], q[1], q[2]); Q.setFromEuler(E.set(q[3] || 0, q[4] || 0, q[5] || 0)); SC.setScalar(q[6] ?? 1); M4.compose(P, Q, SC); im.setMatrixAt(c[i % 2]++, M4); }
    out.forEach((im, k) => { im.count = c[k]; im.instanceMatrix.needsUpdate = true; }); };
  noChk(g); return g; }
// a heap of tickets: a lumpy mound (radius r, height h) with a collage skin and loose slips on top; userData.grow(k) 0..1
export function heap(T, o = {}) { const r = o.r ?? 1.2, h = o.h ?? 1.0, seed = o.seed ?? 1, g = new T.Group(); g.name = 'heap'; const geo = new T.SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), n = 1 + 0.1 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed * 2) + 0.05 * Math.sin(y * 9 + a * 5);
    const yy = Math.pow(y, 0.8); P.setXYZ(i, x * n * r, yy * h * (1 + 0.06 * Math.sin(a * 4 + seed)), z * n * r); }
  geo.computeVertexNormals(); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 4, uv.getY(i) * h * 1.6);
  const tex = heapTex(T); const m = new T.Mesh(geo, paperMat(T, tex, { roughness: 0.9 })); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const loose = flutter(T, o.loose ?? 70); g.add(loose); const rr = K.rng(seed * 13);
  const L = [...Array(o.loose ?? 70)].map(() => { const a = rr() * TAU, d = Math.sqrt(rr()) * 0.95; return { a, d, rx: (rr() - 0.5) * 0.8, ry: rr() * TAU }; });
  const hy = (d) => h * Math.pow(Math.sqrt(Math.max(0, 1 - d * d)), 0.8);
  loose.userData.set(0, (i) => { const q = L[i]; return [Math.cos(q.a) * q.d * r, hy(q.d) + 0.004, Math.sin(q.a) * q.d * r, q.rx * (q.d), q.ry, 0]; });
  g.userData.grow = (k) => { k = Math.max(0.001, k); g.scale.set(0.55 + 0.45 * k, k, 0.55 + 0.45 * k); g.visible = k > 0.002; };
  g.userData.r = r; g.userData.h = h; noChk(g); return g; }
// a 1980s dot-matrix printer (0.5 x 0.17 x 0.36, origin at its base centre, front +z) with a stream of fan-fold ticket paper out of the top,
// over the front and down o.drop metres to a folded pile o.out metres in front. userData.run(t, speed): paper scrolls, the head carriage shuttles.
export function printer(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'printer'; const k = makeKit(T, g), drop = o.drop ?? 0.76, out = o.out ?? 0.42;
  k.box(0.5, 0.11, 0.34, M.beige, 0, 0.055, 0, { r: 0.02 }); k.box(0.5, 0.05, 0.16, M.beige, 0, 0.13, -0.09, { r: 0.02 }); const lid = k.box(0.42, 0.012, 0.16, S({ color: '#6a6458', roughness: 0.4, transparent: false }), 0, 0.113, 0.07, { r: 0.004 }); lid.rotation.x = -0.12;
  k.box(0.08, 0.03, 0.01, M.dark, 0.16, 0.08, 0.172, { r: 0.004 }); for (let i = 0; i < 3; i++) k.box(0.014, 0.01, 0.006, i ? M.dark : S({ color: '#3adc5a', emissive: '#2a9a3a', emissiveIntensity: 0.8 }), -0.18 + i * 0.03, 0.08, 0.172, { r: 0 });
  k.cyl(0.018, 0.018, 0.48, M.dark, 0, 0.16, -0.12, { rot: [0, 0, Math.PI / 2], seg: 12 });
  const car = k.box(0.06, 0.03, 0.05, M.dark, 0, 0.125, 0.0, { r: 0.006, keep: true }); car.userData.keep = true;
  // the paper path: up out of the slot, over a curl, down the front, folding on the floor
  const pts = [[0, 0.15, -0.02], [0, 0.24, 0.0], [0, 0.26, 0.09], [0, 0.18, 0.2], [0, 0.02, 0.26], [0, -drop * 0.5, out * 0.75], [0, -drop + 0.06, out]].map(p => new T.Vector3(...p));
  const curve = new T.CatmullRomCurve3(pts), N = 60, W2 = 0.115, pos = [], uvs = [], idx = []; const len = curve.getLength();
  for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u); pos.push(-W2, p.y, p.z, W2, p.y, p.z); uvs.push(0, u * len / 0.36, 1, u * len / 0.36); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); sg.setIndex(idx); sg.computeVertexNormals();
  const tex = streamTex(T), sm = new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide }); const strip = new T.Mesh(sg, sm); strip.castShadow = true; strip.receiveShadow = true; strip.userData.keep = true; strip.userData.inkClass = 'hidden'; g.add(strip);
  // the folded pile on the floor
  const pile = new T.Group(); pile.position.set(0, -drop, out); g.add(pile); pile.userData.keep = true; const pk = makeKit(T, pile);
  for (let i = 0; i < 14; i++) { const b = pk.box(0.23, 0.006, 0.36, M.paper, (hash(i, 2) - 0.5) * 0.02, 0.003 + i * 0.007, 0.02 + (hash(i, 3) - 0.5) * 0.02, { r: 0, cast: true }); b.rotation.y = (hash(i, 4) - 0.5) * 0.08; }
  g.userData.run = (t, speed = 1) => { tex.offset.y = -t * 0.9 * speed; car.position.x = 0.17 * Math.sin(t * TAU * 1.6 * speed); car.position.y = 0.125; pile.scale.y = 1 + 0.25 * ((t * 0.1 * speed) % 1); };
  noChk(g); return g; }
// a jackpot winner's cheque board (0.62 x 0.3, origin at its centre, face +z): userData.set(n) writes the win number
export function cheque(T, o = {}) { const g = new T.Group(); g.name = 'cheque'; const tex = canvasTex(T, 620, 300); let key = '';
  const set = (n) => { if (n === key) return; key = n; const x = tex.userData.ctx, w = 620, h = 300; x.fillStyle = '#f3fbef'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8eed2'; for (let i = 0; i < 30; i++) x.fillRect(0, i * 10, w, 4);
    x.strokeStyle = '#2f7a3a'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#d8261c'; x.font = FONT(86); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('JACKPOT', w / 2, 88);
    x.fillStyle = '#17121c'; x.font = FONT(34, 700); x.textAlign = 'left'; x.fillText('PAY THE WINNER', 34, 170); x.fillStyle = '#2f7a3a'; x.fillRect(34, 196, 340, 5);
    x.fillStyle = '#17121c'; x.font = FONT(64); x.textAlign = 'right'; x.fillText(o.label ?? ('#' + n), w - 34, 226); x.font = FONT(24, 700); x.textAlign = 'left'; x.fillText('$ ★★★,★★★', 34, 250); tex.needsUpdate = true; };
  set(o.n ?? 1); const k = makeKit(T, g); const b = k.box(0.62, 0.3, 0.012, S({ color: '#f3fbef' }), 0, 0, -0.007, { r: 0.004 }); void b;
  const f = new T.Mesh(new T.PlaneGeometry(0.6, 0.29), new T.MeshStandardMaterial({ map: tex, roughness: 0.5 })); f.position.z = 0.0005; g.add(f); g.userData.set = set; noChk(g); return g; }
// a book of lottery rules (0.2 x 0.27 x 0.035, origin at its centre, cover +z)
export function rulebook(T, o = {}) { const g = new T.Group(); g.name = 'rulebook'; const k = makeKit(T, g);
  const tex = canvasTex(T, 300, 400, (x, w, h) => { x.fillStyle = '#9a1c22'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffc632'; x.lineWidth = 8; x.strokeRect(18, 18, w - 36, h - 36); x.fillStyle = '#ffc632'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = FONT(58); x.fillText('LOTTERY', w / 2, 150); x.font = FONT(80); x.fillText('RULES', w / 2, 230); x.font = FONT(28, 700); x.fillText('OFFICIAL', w / 2, 320); });
  k.box(0.2, 0.27, 0.035, S({ color: '#9a1c22', roughness: 0.5 }), 0, 0, 0, { r: 0.006 }); k.box(0.19, 0.26, 0.03, mats(T).paper, 0.006, 0, 0, { r: 0.002 });
  const f = new T.Mesh(new T.PlaneGeometry(0.19, 0.26), new T.MeshStandardMaterial({ map: tex, roughness: 0.5 })); f.position.z = 0.0182; g.add(f); noChk(g); return g; }
// a yellow pencil, origin at the tip, along +y (0.17 long)
export function pencil(T) { const M = mats(T), g = new T.Group(); g.name = 'pencil'; const k = makeKit(T, g); k.cyl(0.0042, 0.0042, 0.14, S({ color: '#ffc81c', roughness: 0.5 }), 0, 0.095, 0, { seg: 6 }); k.cyl(0.0042, 0.0008, 0.022, M.woodL, 0, 0.011, 0, { seg: 6 });
  k.cyl(0.0045, 0.0045, 0.012, M.steel, 0, 0.17, 0, { seg: 8 }); k.cyl(0.0042, 0.0042, 0.01, S({ color: '#f07a9a' }), 0, 0.181, 0, { seg: 8 }); noChk(g); return g; }
// a balance scale (origin at the base bottom centre). userData.tilt(a): the beam tips (a > 0: the -x pan goes down); userData.pan('l'|'r') -> local top-centre of that pan
export function balance(T) { const M = mats(T), g = new T.Group(); g.name = 'balance'; const k = makeKit(T, g), brass = S({ color: '#d8a838', roughness: 0.3, metalness: 0.7 }), H = 0.36, Lb = 0.26, hang = 0.15;
  k.box(0.26, 0.03, 0.15, M.woodD, 0, 0.015, 0, { r: 0.008 }); k.cyl(0.012, 0.016, H, brass, 0, 0.03 + H / 2, 0, { seg: 12 }); k.sph(0.02, brass, 0, 0.03 + H, 0);
  const beam = new T.Group(); beam.position.set(0, 0.03 + H, 0); g.add(beam); beam.userData.keep = true; const bk = makeKit(T, beam); bk.box(2 * Lb, 0.018, 0.018, brass, 0, 0, 0, { r: 0.006 }); bk.cyl(0.004, 0.004, 0.08, brass, 0, 0.05, 0.012, { seg: 6 });
  const pans = {}; for (const [s, sx] of [['l', -1], ['r', 1]]) { const p = new T.Group(); g.add(p); p.userData.keep = true; const pk = makeKit(T, p);
    pk.cyl(0.12, 0.1, 0.018, brass, 0, 0, 0, { seg: 24 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, x0 = Math.cos(a) * 0.1, z0 = Math.sin(a) * 0.1, len = Math.hypot(hang, 0.1);
      const st = pk.cyl(0.0018, 0.0018, len, M.dark, x0 / 2, hang / 2, z0 / 2, { seg: 4, cast: false }); st.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-x0, hang, -z0).normalize()); }
    pans[s] = { p, sx }; }
  g.userData.tilt = (a) => { beam.rotation.z = a; for (const s of ['l', 'r']) { const q = pans[s]; q.p.position.set(q.sx * Lb * Math.cos(a), 0.03 + H + q.sx * Lb * Math.sin(a) - hang, 0); } };
  g.userData.pan = (s) => pans[s].p.position.clone().add(new T.Vector3(0, 0.01, 0)); g.userData.tilt(0); noChk(g); return g; }
// a money sack with a "$" (0.24 tall, origin at the bottom centre)
export function sack(T) { const g = new T.Group(); g.name = 'sack'; const k = makeKit(T, g), cloth = S({ color: '#c8a26a', roughness: 0.95 });
  k.lathe([[0.001, 0], [0.09, 0.01], [0.12, 0.06], [0.12, 0.12], [0.085, 0.18], [0.035, 0.205], [0.03, 0.215], [0.05, 0.25], [0.001, 0.255]], cloth, 0, 0, 0, { seg: 20 }); k.cyl(0.033, 0.033, 0.014, S({ color: '#7a4a2a' }), 0, 0.208, 0, { seg: 12 });
  const tex = canvasTex(T, 128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#2f7a3a'; x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', w / 2, h / 2 + 6); });
  const d = new T.Mesh(new T.PlaneGeometry(0.12, 0.12), new T.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.9 })); d.position.set(0, 0.1, 0.122); d.userData.inkClass = 'hidden'; g.add(d); noChk(g); return g; }
// a little stack of tickets (0.16 x 0.09 x 0.11, origin at the bottom centre) and a price tag on a string
export function ticketStack(T) { const g = new T.Group(); g.name = 'ticketStack'; const k = makeKit(T, g), M = mats(T);
  for (let i = 0; i < 18; i++) { const b = k.box(0.1, 0.0045, 0.15, i % 2 ? M.paper : S({ color: '#ffd0d8' }), (hash(i, 1) - 0.5) * 0.012, 0.0025 + i * 0.005, (hash(i, 2) - 0.5) * 0.012, { r: 0 }); b.rotation.y = (hash(i, 3) - 0.5) * 0.15; }
  const top = new T.Mesh(new T.PlaneGeometry(0.1, 0.15), paperMat(T, slipTex(T, 'ticket', 2))); top.rotation.x = -Math.PI / 2; top.position.y = 0.094; g.add(top); noChk(g); return g; }
export function priceTag(T, text = 'COST') { const g = new T.Group(); g.name = 'priceTag'; const tex = canvasTex(T, 256, 140, (x, w, h) => { x.fillStyle = '#fff6d8'; x.beginPath(); x.moveTo(40, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(40, h); x.lineTo(0, h / 2); x.closePath(); x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke();
    x.beginPath(); x.arc(30, h / 2, 9, 0, TAU); x.stroke(); x.fillStyle = '#d8261c'; x.font = FONT(64); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 150, h / 2 + 4); });
  const m = new T.Mesh(new T.BoxGeometry(0.16, 0.0875, 0.003), [0, 1, 2, 3].map(() => S({ color: '#fff6d8' })).concat([new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }), new T.MeshStandardMaterial({ map: tex, roughness: 0.6 })])); m.castShadow = true; g.add(m); noChk(g); return g; }
// a coin tin (r 0.07, h 0.12, open top, origin at the bottom centre) and a coin (r 0.013, flat)
export function tin(T) { const g = new T.Group(); g.name = 'tin'; const k = makeKit(T, g), M = mats(T); k.cyl(0.07, 0.07, 0.12, S({ color: '#c8302a', roughness: 0.35, metalness: 0.4, side: T.DoubleSide }), 0, 0.06, 0, { seg: 24, open: true }); k.cyl(0.07, 0.07, 0.004, M.steel, 0, 0.002, 0, { seg: 24 });
  k.cyl(0.072, 0.072, 0.008, M.steel, 0, 0.118, 0, { seg: 24, open: true }); k.cyl(0.064, 0.064, 0.02, M.gold, 0, 0.012, 0, { seg: 20 }); noChk(g); return g; }
export function coin(T) { const g = new T.Group(); g.name = 'coin'; makeKit(T, g).cyl(0.013, 0.013, 0.003, S({ color: '#e0b040', roughness: 0.3, metalness: 0.7 }), 0, 0, 0, { seg: 16, rot: [Math.PI / 2, 0, 0] }); noChk(g); return g; }
// a hanging bulb with a shade (origin at the ceiling; bulb 0.6 m below). userData.glow(k) 0..1
export function bulb(T, o = {}) { const g = new T.Group(); g.name = 'bulb'; const k = makeKit(T, g), drop = o.drop ?? 0.6; k.cyl(0.004, 0.004, drop, mats(T).dark, 0, -drop / 2, 0, { seg: 5 });
  k.lathe([[0.03, 0], [0.18, -0.12], [0.2, -0.14], [0.19, -0.13], [0.025, -0.005]], S({ color: '#e8e0b0', roughness: 0.5, side: T.DoubleSide }), 0, -drop + 0.06, 0, { seg: 24 });
  const bm = new T.MeshBasicMaterial({ color: '#d8c8a0' }); const b = new T.Mesh(new T.SphereGeometry(0.045, 16, 12), bm); b.position.y = -drop - 0.03; b.userData.inkClass = 'hidden'; g.add(b);
  g.userData.glow = (kk) => { bm.color.setRGB(0.85 + 0.15 * kk, 0.78 + 0.22 * kk, 0.62 + 0.3 * kk).multiplyScalar(1 + 1.4 * kk); }; g.userData.glow(0); noChk(g); return g; }
// a folded dish cloth (0.18 x 0.012 x 0.14), origin at its bottom centre
export function cloth(T) { const g = new T.Group(); g.name = 'cloth'; makeKit(T, g).box(0.18, 0.012, 0.14, S({ color: '#e8eef8', roughness: 0.95 }), 0, 0.006, 0, { r: 0.004 }); noChk(g); return g; }
// a hard suitcase (0.5 x 0.36 x 0.16), origin at the TOP of the handle (for carrying), body below
export function suitcase(T, col = '#7a4a2a') { const g = new T.Group(); g.name = 'suitcase'; const k = makeKit(T, g), M = mats(T), c = S({ color: col, roughness: 0.6 });
  k.box(0.5, 0.36, 0.16, c, 0, -0.04 - 0.18, 0, { r: 0.02 }); k.box(0.51, 0.02, 0.165, S({ color: K.shade(col, 0.7) }), 0, -0.22, 0, { r: 0.006 }); for (const sx of [-0.18, 0.18]) k.box(0.03, 0.025, 0.17, M.steel, sx, -0.06, 0, { r: 0.004 });
  k.box(0.12, 0.014, 0.025, M.black, 0, -0.007, 0, { r: 0.006 }); for (const sx of [-0.055, 0.055]) k.box(0.014, 0.035, 0.022, M.black, sx, -0.025, 0, { r: 0.004 }); noChk(g); return g; }
// a brick of banknotes (invented design, 0.16 x 0.035 x 0.07, origin at the bottom centre)
export function notesBrick(T) { const g = new T.Group(); g.name = 'notesBrick'; const tex = cache(T, 'noteTex', () => canvasTex(T, 256, 112, (x, w, h) => { x.fillStyle = '#8ac08a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6a3a'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#2f6a3a'; x.font = FONT(60); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$100', w / 2, h / 2 + 4); x.fillStyle = '#f4f4ef'; x.fillRect(w / 2 - 18, 0, 36, h); }));
  const side = S({ color: '#c8dcc0', roughness: 0.9 }), face = new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }); const m = new T.Mesh(new T.BoxGeometry(0.16, 0.035, 0.07), [side, side, face, face, side, side]); m.position.y = 0.0175; m.castShadow = true; g.add(m); noChk(g); return g; }
// a cardboard box of tickets (0.5 x 0.36 x 0.36 default, origin at the bottom centre, open top shows tickets)
export function ticketBox(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'ticketBox'; const k = makeKit(T, g), w = o.w ?? 0.5, h = o.h ?? 0.36, d = o.d ?? 0.36;
  k.box(w, h, d, M.card, 0, h / 2, 0, { r: 0.008 }); k.box(w + 0.004, 0.05, 0.002 + d, M.tape, 0, h - 0.02, 0, { r: 0 });
  const lab = new T.Mesh(new T.PlaneGeometry(w * 0.6, h * 0.35), new T.MeshStandardMaterial({ map: cache(T, 'boxLab', () => canvasTex(T, 256, 128, (x, ww, hh) => { x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, ww, hh); x.fillStyle = '#17121c'; x.font = FONT(44); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('TICKETS', ww / 2, hh / 2 - 14); x.font = FONT(26, 700); x.fillText('10,000', ww / 2, hh / 2 + 30); })), roughness: 0.8 }));
  lab.position.set(0, h * 0.5, d / 2 + 0.002); g.add(lab); noChk(g); return g; }

// ================================================================ ROOMS ================================================================
const LIGHTS = {
  ware: { tone: { lit: [1.42, 1.36, 1.24], shade: [0.56, 0.57, 0.7], lift: [0.025, 0.025, 0.035], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [1, 0.96, 0.9],
    env: { hemi: ['#eef2f8', '#7a6a58', 1.2], sun: ['#fff4e0', 2.3], fill: 0.4, lamps: 1, envI: 0.3, fog: ['#c8ccd0', 30, 160], exp: 1.0 } },
  flat: { tone: { lit: [1.4, 1.24, 1.02], shade: [0.48, 0.45, 0.62], lift: [0.025, 0.02, 0.035], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [1, 0.93, 0.84],
    env: { hemi: ['#f0e2c8', '#5a4434', 1.05], sun: ['#ffe2b0', 2.0], fill: 0.3, lamps: 1.2, envI: 0.25, fog: ['#4a4a5a', 10, 60], exp: 1.0 } },
  lounge: { tone: { lit: [1.34, 1.16, 0.98], shade: [0.42, 0.41, 0.62], lift: [0.025, 0.02, 0.04], term: 0.2, lambert: 0.3, sideK: 0.85, spec: 0.3 }, head: [0.98, 0.9, 0.86],
    env: { hemi: ['#d8c8e0', '#3a3040', 0.95], sun: ['#ffd8a8', 1.8], fill: 0.3, lamps: 1.3, envI: 0.2, fog: ['#2a2a3a', 10, 50], exp: 1.05 } } };
export const LIGHT = LIGHTS;   // per-set light presets (TONE-style), copied into set.userData.light
function backdrop(T, r, top, bot) { const g = new T.SphereGeometry(r, 32, 16), c = new Float32Array(g.attributes.position.count * 3), A0 = new T.Color(top), B0 = new T.Color(bot);
  for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i) / r, k = clamp(y * 1.6 + 0.3), C = B0.clone().lerp(A0, k); c.set([C.r, C.g, C.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'hidden'; m.raycast = () => {}; return m; }
const repTex = (T, w, h, rx, ry, draw) => { const t = canvasTex(T, w, h, draw); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const plane = (T, root, w, h, mat, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; root.add(m); return m; };
// a plain desk (top at y o.h, default 0.74) with four legs, local origin at the floor under its centre
function deskAt(T, root, x, z, o = {}) { const M = mats(T), g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; root.add(g); const k = makeKit(T, g), w = o.w ?? 1.4, d = o.d ?? 0.7, H = o.h ?? 0.74;
  k.box(w, 0.04, d, o.top || M.woodL, 0, H - 0.02, 0, { r: 0.01 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.045, H - 0.04, 0.045, o.leg || M.steel, sx * (w / 2 - 0.05), (H - 0.04) / 2, sz * (d / 2 - 0.05), { r: 0 });
  if (o.modesty) k.box(w - 0.1, 0.4, 0.02, o.leg || M.steel, 0, H - 0.25, d / 2 - 0.04, { r: 0 });   /* on the far side from the sitter */ g.userData.keep = true; return g; }
function chairAt(T, root, x, z, ry = 0, o = {}) { const M = mats(T), g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); const k = makeKit(T, g), c = o.col || M.woodD, sh = o.seat ?? 0.46;
  k.box(0.44, 0.04, 0.42, c, 0, sh - 0.02, 0, { r: 0.01 }); k.box(0.44, 0.42, 0.04, c, 0, sh + 0.25, -0.2, { r: 0.01 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.035, sh - 0.04, 0.035, c, sx * 0.19, (sh - 0.04) / 2, sz * 0.18, { r: 0 });
  g.userData.keep = true; return g; }

// ---------------- the Australian ticket warehouse (1980s) ----------------
//   INDOOR. Shed x -10..10, z -12..8, roof y 7. Roller door in the front wall (z = 8, x -2..2, open) onto a sunny yard (z > 8).
//   Left half: 8 desks (x -7 / -4.6, z -8 / -5.5 / -3 / -0.5), each with a printer streaming paper to the floor; helpers sit at them
//   facing +z (marks.seats[i] = chair spot, marks.deskTop[i]). Right: MANDEL's table (marks.table, top y 0.76, 1.6 x 0.9) with his chair
//   behind it (marks.chair, faces +z), a printer on a side table behind-right (userData.bossPrinter), a cork board behind him (z = -4.4)
//   with 14 cheque spots (3 x 5, y 1.3..3.0) (userData.cheques [14] groups, hidden until shown: userData.showCheques(n | fn(i) -> scale)), ticket heaps
//   all round (userData.heaps) and box stacks on the back and right walls. userData.fill(k) 0..1: heaps and box stacks grow.
//   marks: door (z = 8), outside (camera spot in the yard), table, chair, investor [2] (spots in front of the table, facing -z),
//   official (beside the table), aisle (a point in the central aisle), seats [8], deskTop [8].
export async function warehouse(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'warehouse'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], marks = {};
  const X0 = -10, X1 = 10, Z0 = -12, Z1 = 8, HH = 7;
  const floorT = repTex(T, 512, 512, 10, 10, (x, w, h) => { x.fillStyle = '#b8b4aa'; x.fillRect(0, 0, w, h); const r = K.rng(3); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${90 + r() * 60},${90 + r() * 50},${80 + r() * 40},${0.08 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 2 + r() * 10, 2 + r() * 10); } x.strokeStyle = 'rgba(80,80,80,0.35)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); });
  const tin_ = repTex(T, 256, 256, 1, 1, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#c4ccd4' : '#aab4be'; x.fillRect(i * 16, 0, 16, h); } x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(0, h * 0.5, w, 3); });
  const wallM = (rx, ry) => { const t = tin_.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return S({ map: t, roughness: 0.6, metalness: 0.15 }); };
  plane(T, root, X1 - X0, Z1 - Z0, S({ map: floorT, roughness: 0.9 }), 0, 0, (Z0 + Z1) / 2, -Math.PI / 2).userData.noCheck = true;
  // walls (corrugated), front wall with the door gap; roof with trusses and skylights (the roof casts no shadow: light reads as skylights)
  const T_ = 0.2; k.box(X1 - X0, HH, T_, wallM(8, 1), 0, HH / 2, Z0 - T_ / 2, { r: 0 }); k.box(T_, HH, Z1 - Z0, wallM(8, 1), X0 - T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(T_, HH, Z1 - Z0, wallM(8, 1), X1 + T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 });
  k.box(X1 - 2, HH, T_, wallM(3, 1), (2 + X1) / 2, HH / 2, Z1 + T_ / 2, { r: 0 }); k.box(-2 - X0, HH, T_, wallM(3, 1), (X0 - 2) / 2, HH / 2, Z1 + T_ / 2, { r: 0 }); k.box(4, HH - 4.5, T_, wallM(2, 0.4), 0, (HH + 4.5) / 2, Z1 + T_ / 2, { r: 0 });
  k.box(X1 - X0, 0.1, Z1 - Z0, S({ color: '#8a929a', roughness: 0.7 }), 0, HH + 0.05, (Z0 + Z1) / 2, { r: 0, cast: false });
  for (let z = Z0 + 2; z < Z1; z += 4) { k.box(X1 - X0, 0.3, 0.12, M.dark, 0, HH - 0.3, z, { r: 0, cast: false }); const sk = k.box(1.4, 0.04, 2.2, M.lamp, -5, HH - 0.02, z + 2, { r: 0, cast: false }); sk.userData.inkClass = 'hidden'; const sk2 = k.box(1.4, 0.04, 2.2, M.lamp, 5, HH - 0.02, z + 2, { r: 0, cast: false }); sk2.userData.inkClass = 'hidden'; }
  for (const x of [-2.2, 2.2]) for (let z = Z0 + 2; z < Z1 - 1; z += 4) { k.box(0.22, HH, 0.22, S({ color: '#2a5ab0', roughness: 0.5 }), x, HH / 2, z, { r: 0.01 }); }
  // painted floor lines along the aisle
  for (const x of [-1.5, 1.5]) { const m = k.box(0.1, 0.004, Z1 - Z0 - 1, S({ color: '#f2c21a', roughness: 0.6 }), x, 0.002, (Z0 + Z1) / 2, { r: 0, cast: false, ink: 'none' }); m.userData.noCheck = true; }
  // hanging fluorescent fittings over the desks
  for (const x of [-5.8, 5.2]) for (const z of [-7, -4, -1]) { k.box(1.3, 0.06, 0.18, M.white, x, 3.2, z, { r: 0.01, cast: false }); const tb = k.box(1.2, 0.03, 0.08, M.lamp, x, 3.165, z, { r: 0, cast: false }); tb.userData.inkClass = 'hidden'; k.cyl(0.006, 0.006, HH - 3.2, M.dark, x - 0.5, (HH + 3.2) / 2, z, { seg: 4, cast: false }); k.cyl(0.006, 0.006, HH - 3.2, M.dark, x + 0.5, (HH + 3.2) / 2, z, { seg: 4, cast: false }); }
  // ---- the desks (left) with printers streaming paper; helpers' seats ----
  const printers = [], seats = [], tops = [];
  for (const x of [-7, -4.6]) for (const z of [-8, -5.5, -3, -0.5]) { deskAt(T, root, x, z, { w: 1.5, d: 0.75 }); const ch = chairAt(T, root, x - 0.15, z - 0.6, 0, { col: S({ color: '#3a4a6a', roughness: 0.6 }) }); seats.push({ p: V(x - 0.15, 0, z - 0.6), obj: ch }); tops.push(V(x - 0.15, 0.74, z));
    const pr = printer(T, { drop: 0.74, out: 0.5 }); pr.position.set(x + 0.42, 0.74, z + 0.06); root.add(pr); pr.userData.keep = true; printers.push(pr);
    const rr = K.rng(Math.round((x + 20) * 7 + z * 3)); for (let i = 0; i < 10; i++) { const s0 = slip(T, { kind: i % 3 ? 'slip' : 'ticket', seed: 1 + i % 4 }); s0.position.set(x - 0.6 + rr() * 0.7, 0.742 + i * 0.0017, z - 0.1 + rr() * 0.3); s0.rotation.y = (rr() - 0.5) * 0.8; root.add(s0); } }
  marks.seats = seats.map(s => s.p); marks.seatObj = seats.map(s => s.obj); marks.deskTop = tops;
  // ---- MANDEL's corner (right) ----
  const TX = 5, TZ = -3; deskAt(T, root, TX, TZ, { w: 1.6, d: 0.9, h: 0.76, top: M.wood, leg: M.woodD, modesty: true }); const bossChair = chairAt(T, root, TX, TZ - 0.62, 0, { col: S({ color: '#5a2a2a', roughness: 0.6 }) });
  marks.table = V(TX, 0.76, TZ); marks.chair = V(TX, 0, TZ - 0.62); marks.chairObj = bossChair; marks.investor = [V(TX - 0.45, 0, TZ + 0.95), V(TX + 0.6, 0, TZ + 0.9)]; marks.official = V(TX - 1.0, 0, TZ + 1.1);
  // slips all over the table top
  const TS = flutter(T, 160); TS.position.set(TX, 0.762, TZ); root.add(TS); TS.userData.keep = true; { const rr = K.rng(41); const L = [...Array(160)].map(() => [(rr() - 0.5) * 1.45, rr() * 0.02, (rr() - 0.5) * 0.8, (rr() - 0.5) * 0.05, rr() * TAU, 0]); TS.userData.set(0, (i) => (Math.abs(L[i][0]) < 0.28 && L[i][2] > -0.2 ? null : L[i])); }
  { const sp = new T.Group(); sp.position.set(TX + 1.45, 0, TZ - 0.85); root.add(sp); deskAt(T, sp, 0, 0, { w: 0.7, d: 0.55, h: 0.7 }); const bp = printer(T, { drop: 0.7, out: 0.48 }); bp.position.set(0, 0.7, 0.02); sp.add(bp); bp.userData.keep = true; printers.push(bp); }
  // the cork board with 14 cheque spots (4 x 4 grid minus the two lowest corners)
  const CB = new T.Group(); CB.position.set(TX, 0, TZ - 1.45); root.add(CB); CB.userData.keep = true; { const ck = makeKit(T, CB), cork = S({ map: repTex(T, 256, 256, 3, 2, (x, w, h) => { x.fillStyle = '#b88a5a'; x.fillRect(0, 0, w, h); const r = K.rng(8); for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${100 + r() * 60},${60 + r() * 40},${30 + r() * 20},0.5)`; x.fillRect(r() * w, r() * h, 2, 2); } }), roughness: 0.95 });
    ck.box(2.3, 2.3, 0.05, cork, 0, 2.1, 0, { r: 0.01 }); ck.box(2.4, 0.06, 0.08, M.woodD, 0, 3.26, 0.01, { r: 0.01 }); ck.box(2.4, 0.06, 0.08, M.woodD, 0, 0.94, 0.01, { r: 0.01 }); for (const sx of [-1.17, 1.17]) ck.box(0.07, 3.3, 0.08, M.woodD, sx, 1.65, 0, { r: 0.01 }); }
  // 14 cheque spots: 3 columns x 5 rows, the bottom-middle one left out (behind his head)
  const cheques = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { if (j === 4 && i === 1) continue; const c = cheque(T, { n: cheques.length + 1 }); c.position.set((i - 1) * 0.7, 3.0 - j * 0.42, 0.04); c.rotation.z = (hash(i, j) - 0.5) * 0.08; c.scale.setScalar(0.001); CB.add(c); c.userData.keep = true; cheques.push(c); }
  // ticket heaps
  const heaps = [[2.9, -2.6, 0.9, 0.8, 1], [7.25, -2.0, 1.0, 1.0, 2], [3.6, -7.0, 2.4, 2.8, 3], [7.4, -7.6, 2.6, 3.5, 4], [5.6, -9.6, 2.6, 2.6, 5], [8.6, -1.2, 0.9, 0.7, 6], [-8.6, -10.4, 1.6, 1.6, 7]].map(([x, z, r, h, s]) => { const hp = heap(T, { r, h, seed: s, loose: Math.round(40 + r * 30) }); hp.position.set(x, 0, z); root.add(hp); hp.userData.keep = true; return hp; });
  // box stacks (instanced): back wall and the right wall
  const BOXN = 260, boxGeo = new T.BoxGeometry(0.5, 0.36, 0.36), boxIM = new T.InstancedMesh(boxGeo, S({ color: '#c89a62', roughness: 0.85 }), BOXN); boxIM.castShadow = true; boxIM.receiveShadow = true; boxIM.frustumCulled = false; root.add(boxIM); boxIM.userData.keep = true;
  const boxSpots = []; { const rr = K.rng(12); for (let x = -9.4; x < 9.4; x += 0.56) { if (x > 2.3 && x < 9) continue; const hgt = 3 + Math.floor(rr() * 6); for (let j = 0; j < hgt; j++) boxSpots.push([x + (rr() - 0.5) * 0.04, 0.18 + j * 0.365, -11.6 + (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.1, j]); }
    for (let z = -11; z < 4; z += 0.56) { if (z > -4 && z < 0.5) continue; const hgt = 2 + Math.floor(rr() * 6); for (let j = 0; j < hgt; j++) boxSpots.push([9.55 + (rr() - 0.5) * 0.04, 0.18 + j * 0.365, z, Math.PI / 2 + (rr() - 0.5) * 0.1, j]); } }
  boxSpots.sort((a, b) => a[4] - b[4]); const BN = Math.min(BOXN, boxSpots.length);
  const tapeIM = new T.InstancedMesh(new T.BoxGeometry(0.504, 0.05, 0.364), S({ color: '#d8c49a', roughness: 0.5 }), BOXN); tapeIM.frustumCulled = false; root.add(tapeIM); tapeIM.userData.keep = true;
  const M4 = new T.Matrix4(), Qb = new T.Quaternion(), E = new T.Euler(), Pv = new T.Vector3(), SC = new T.Vector3(1, 1, 1);
  const setBoxes = (kk) => { const n = Math.round(BN * clamp(kk)); for (let i = 0; i < n; i++) { const b = boxSpots[i]; Pv.set(b[0], b[1], b[2]); Qb.setFromEuler(E.set(0, b[3], 0)); M4.compose(Pv, Qb, SC); boxIM.setMatrixAt(i, M4); Pv.y += 0.16; M4.compose(Pv, Qb, SC); tapeIM.setMatrixAt(i, M4); }
    boxIM.count = tapeIM.count = n; boxIM.instanceMatrix.needsUpdate = tapeIM.instanceMatrix.needsUpdate = true; };
  // a water cooler, a wall clock, a "QUIET PLEASE" sign: small life
  { const g = k.group(-9.4, 0, 2.2, Math.PI / 2); const kk = makeKit(T, g); kk.box(0.32, 1.0, 0.32, M.white, 0, 0.5, 0, { r: 0.02 }); kk.cyl(0.13, 0.13, 0.38, S({ color: '#8ac4ec', roughness: 0.1, transparent: true, opacity: 0.7 }), 0, 1.2, 0, { seg: 16 }); }
  { const cf = canvasTex(T, 256, 256, (x, w) => { x.fillStyle = '#fbfaf4'; x.beginPath(); x.arc(w / 2, w / 2, 120, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 10; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2 + Math.sin(a) * 95, w / 2 - Math.cos(a) * 95); x.lineTo(w / 2 + Math.sin(a) * 112, w / 2 - Math.cos(a) * 112); x.stroke(); } x.lineWidth = 9; x.beginPath(); x.moveTo(w / 2, w / 2); x.lineTo(w / 2 + 50, w / 2 - 30); x.moveTo(w / 2, w / 2); x.lineTo(w / 2 - 10, w / 2 - 85); x.stroke(); });
    plane(T, root, 0.5, 0.5, new T.MeshStandardMaterial({ map: cf, roughness: 0.4 }), -3, 4.6, Z0 + 0.01); }
  { const st = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.strokeStyle = INK; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); x.fillStyle = INK; x.font = FONT(70); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FILL IT IN!', w / 2, h / 2 + 4); });
    plane(T, root, 1.6, 0.5, new T.MeshStandardMaterial({ map: st, roughness: 0.6 }), -5.8, 4.2, Z0 + 0.012); }
  // ---- outside: the yard, a low fence, gum trees, a van, a bright sky ----
  plane(T, root, 80, 50, S({ color: '#8a8478', roughness: 0.95 }), 0, -0.005, Z1 + 25, -Math.PI / 2).userData.noCheck = true;
  plane(T, root, 40, 0.01, M.conDark, 0, 0, Z1 + 0.1);
  { const st = canvasTex(T, 1024, 200, (x, w, h) => { x.fillStyle = '#f4f4ef'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f3a8a'; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#1f3a8a'; x.font = FONT(110); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('UNIT 7  ·  TICKETS', w / 2, h / 2 + 6); });
    plane(T, root, 5.2, 1.0, new T.MeshStandardMaterial({ map: st, roughness: 0.6 }), 0, 5.5, Z1 + T_ + 0.01); }
  { const tm = S({ color: '#6a8a5a', roughness: 0.9 }), trunk = S({ color: '#d8ccb8', roughness: 0.8 }); for (const [x, z, s] of [[-12, 22, 1.2], [9, 26, 1.4], [-20, 34, 1.6], [18, 18, 1.1], [26, 34, 1.5]]) { k.cyl(0.18 * s, 0.28 * s, 6 * s, trunk, x, 3 * s, z, { seg: 8 }); for (let i = 0; i < 4; i++) k.sph(1.6 * s, tm, x + Math.sin(i * 2.1) * 1.4 * s, 6.2 * s + (i % 2) * 0.8 * s, z + Math.cos(i * 2.1) * 1.2 * s, { seg: 10, seg2: 8 }); } }
  for (let i = 0; i < 26; i++) k.box(0.06, 1.4, 0.06, M.steel, -26 + i * 2, 0.7, Z1 + 18, { r: 0 }); k.box(52, 0.04, 0.04, M.steel, 0, 1.38, Z1 + 18, { r: 0 });
  await put(root, 'van', 7.5, 0, Z1 + 6, 0.25, { keep: false, color: '#e8e2d0' });
  root.add(backdrop(T, 120, '#3a7ad8', '#cfe2f6'));
  marks.door = V(0, 0, Z1); marks.outside = V(0, 1.6, Z1 + 6); marks.aisle = V(0, 0, -2);
  mergeStatic(T, root);
  let fillK = 1; const fill = (kk) => { fillK = kk; heaps.forEach((h, i) => h.userData.grow(clamp(kk * 1.15 - i * 0.04))); setBoxes(0.25 + 0.75 * kk); TS.visible = kk > 0.2; };
  fill(1);
  root.userData = { marks, indoor: true, light: JSON.parse(JSON.stringify(LIGHTS.ware)), sunDir: V(0.35, 0.82, 0.45).normalize(), lamps, noClouds: true, printers, bossPrinter: printers.at(-1), cheques, heaps, tableSlips: TS, cams: {},
    fill, showCheques: (f) => cheques.forEach((c, i) => { const s = typeof f === 'function' ? f(i) : i < f ? 1 : 0; c.scale.setScalar(Math.max(0.001, s)); c.visible = s > 0.002; }),
    update(t) { printers.forEach((p, i) => p.userData.run(t + i * 0.37, 1)); } };
  root.userData.showCheques(0); return root; }

// ---------------- the 1960s Romanian flat (kitchen-living room) ----------------
//   INDOOR (warm bulb + dusk window). Room x -2.6..2.6, z -2.2..2.4, y 0..2.6. Kitchen table centred at the origin (top y 0.76,
//   1.2 x 0.8, red check oilcloth). MANDEL's chair behind it (marks.chair, faces +z); side chairs at x -0.85 (faces +x) and +0.85 (faces -x)
//   (marks.sideL / sideR, objects marks.sideLObj / sideRObj). The bulb hangs over the table (userData.bulb: glow(k)). Stove at the back right
//   (marks.stove: where the cook stands, faces the stove), window in the back wall (x -1.9..-0.5) onto a block of flats at dusk, a door in
//   the right wall (x 2.6, z 0.6..1.5; userData.door(k) 0 shut .. 1 open into the room), a hallway beyond it. userData.papers: the maths
//   sheets on the table (group, visible by default; userData.papers.userData.slide(k) fans them). marks: table (top centre), chair, sideL,
//   sideR, stove, child (a spot by the cupboard), doorIn (just inside the door), doorOut (in the hall), front (a spot in front of the table).
export async function flat60(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'flat60'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], marks = {};
  const X0 = -2.6, X1 = 2.6, Z0 = -2.2, Z1 = 2.4, HH = 2.6, T_ = 0.14;
  const paper = repTex(T, 256, 256, 6, 3, (x, w, h) => { x.fillStyle = '#9fb48e'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(250,240,210,0.55)'; x.lineWidth = 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + (j % 2) * 32, cy = j * 64; x.beginPath(); x.moveTo(cx, cy - 18); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 18); x.lineTo(cx - 12, cy); x.closePath(); x.stroke(); } });
  const wall = S({ map: paper, roughness: 0.9 }), dado = S({ color: '#6a5a44', roughness: 0.7 }), ceil = S({ color: '#efe8d8', roughness: 0.9 });
  const planks = repTex(T, 256, 256, 4, 4, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = K.shade('#9a6a40', 0.85 + hash(i, 4) * 0.3); x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(40,20,10,0.5)'; x.fillRect(0, i * 32, w, 2); x.fillRect(((i * 97) % 256), i * 32, 2, 32); } });
  plane(T, root, X1 - X0, Z1 - Z0, S({ map: planks, roughness: 0.7 }), 0, 0, (Z0 + Z1) / 2, -Math.PI / 2).userData.noCheck = true;
  k.box(X1 - X0, 0.05, Z1 - Z0, ceil, 0, HH + 0.025, (Z0 + Z1) / 2, { r: 0, cast: false });
  // back wall with the window opening
  const wx0 = -1.9, wx1 = -0.5, wy0 = 0.95, wy1 = 2.05;
  k.box(wx0 - X0, HH, T_, wall, (X0 + wx0) / 2, HH / 2, Z0 - T_ / 2, { r: 0 }); k.box(X1 - wx1, HH, T_, wall, (wx1 + X1) / 2, HH / 2, Z0 - T_ / 2, { r: 0 });
  k.box(wx1 - wx0, wy0, T_, wall, (wx0 + wx1) / 2, wy0 / 2, Z0 - T_ / 2, { r: 0 }); k.box(wx1 - wx0, HH - wy1, T_, wall, (wx0 + wx1) / 2, (HH + wy1) / 2, Z0 - T_ / 2, { r: 0, cast: false });
  // left wall, front wall (behind the camera), right wall with the door gap (z 0.6..1.5, h 2.05)
  k.box(T_, HH, Z1 - Z0, wall, X0 - T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(X1 - X0 + 0.3, HH, T_, wall, 0, HH / 2, Z1 + T_ / 2, { r: 0 });
  k.box(T_, HH, 0.6 - Z0, wall, X1 + T_ / 2, HH / 2, (Z0 + 0.6) / 2, { r: 0 }); k.box(T_, HH, Z1 - 1.5, wall, X1 + T_ / 2, HH / 2, (1.5 + Z1) / 2, { r: 0 }); k.box(T_, HH - 2.05, 0.9, wall, X1 + T_ / 2, (HH + 2.05) / 2, 1.05, { r: 0, cast: false });
  // dado rail and skirting
  for (const [w, d, x, z] of [[X1 - X0, 0.03, 0, Z0 + 0.015], [0.03, Z1 - Z0, X0 + 0.015, (Z0 + Z1) / 2]]) { k.box(w, 0.05, d, dado, x, 0.95, z, { r: 0, cast: false }); k.box(w, 0.12, d, dado, x, 0.06, z, { r: 0, cast: false }); }
  // window: frame, sill, curtains; outside a block of flats at dusk
  { const fx = (wx0 + wx1) / 2, fz = Z0 - 0.03, fr = S({ color: '#f2efe6', roughness: 0.5 }); for (const y of [wy0, wy1, (wy0 + wy1) / 2 + 0.15]) k.box(wx1 - wx0, 0.05, 0.08, fr, fx, y, fz, { r: 0 }); for (const x of [wx0, fx, wx1]) k.box(0.05, wy1 - wy0, 0.08, fr, x, (wy0 + wy1) / 2, fz, { r: 0 });
    k.box(wx1 - wx0 + 0.24, 0.04, 0.24, fr, fx, wy0 - 0.02, Z0 + 0.06, { r: 0 }); const gl = new T.Mesh(new T.PlaneGeometry(wx1 - wx0, wy1 - wy0), M.glass); gl.position.set(fx, (wy0 + wy1) / 2, fz); gl.userData.noCheck = gl.userData.noFit = true; root.add(gl);
    const cur = S({ color: '#b8423a', roughness: 0.9 }); for (const sx of [-1, 1]) { const c = k.box(0.32, 1.35, 0.06, cur, fx + sx * ((wx1 - wx0) / 2 + 0.12), 1.55, Z0 + 0.08, { r: 0.02 }); void c; } k.cyl(0.015, 0.015, wx1 - wx0 + 0.9, M.woodD, fx, 2.24, Z0 + 0.09, { rot: [0, 0, Math.PI / 2], seg: 8 });
    // a pot plant on the sill
    k.cyl(0.07, 0.055, 0.12, S({ color: '#b8603a' }), fx - 0.35, wy0 + 0.06, Z0 + 0.08, { seg: 12 }); k.sph(0.12, S({ color: '#4a7a3a', roughness: 0.9 }), fx - 0.35, wy0 + 0.2, Z0 + 0.08, { seg: 10, seg2: 8 });
    const fac = canvasTex(T, 512, 512, (x, w, h) => { x.fillStyle = '#7e7a86'; x.fillRect(0, 0, w, h); const r = K.rng(5); for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const lit = r() < 0.45; x.fillStyle = lit ? (r() < 0.5 ? '#ffd890' : '#ffeab8') : '#3a3e54'; x.fillRect(20 + i * 82, 20 + j * 62, 52, 38); x.fillStyle = '#6a6672'; x.fillRect(16 + i * 82, 58 + j * 62, 60, 6); } });
    plane(T, root, 16, 16, new T.MeshBasicMaterial({ map: fac, fog: false }), -1.2, 3, -9); }
  root.add(backdrop(T, 60, '#2a3a7a', '#d88a6a'));
  // the door (leaf hinged at z 0.6 on the room side), the hall beyond
  const DOOR = new T.Group(); DOOR.position.set(X1 - 0.02, 0, 0.6); root.add(DOOR); DOOR.userData.keep = true; { const dk = makeKit(T, DOOR), dm = S({ color: '#e8dcc0', roughness: 0.6 }); dk.box(0.045, 2.02, 0.88, dm, 0, 1.01, 0.45, { r: 0.008 }); for (const y of [0.55, 1.45]) dk.box(0.05, 0.6, 0.62, S({ color: '#d8ccb0', roughness: 0.6 }), -0.004, y, 0.45, { r: 0.008 }); dk.sph(0.03, M.gold, -0.06, 1.0, 0.8); }
  { const fr = S({ color: '#e8dcc0', roughness: 0.6 }); k.box(0.16, 0.07, 1.06, fr, X1 - 0.02, 2.08, 1.05, { r: 0 }); for (const z of [0.56, 1.54]) k.box(0.16, 2.1, 0.07, fr, X1 - 0.02, 1.05, z, { r: 0 });
    const hall = S({ color: '#7a6a5a', roughness: 0.9 }); k.box(1.8, 0.04, 2.4, S({ color: '#5a4a3a' }), X1 + 1.0, -0.02, 1.05, { r: 0, cast: false }); k.box(0.1, 2.6, 2.4, hall, X1 + 1.9, 1.3, 1.05, { r: 0 }); k.box(1.8, 2.6, 0.1, hall, X1 + 1.0, 1.3, -0.15, { r: 0 }); k.box(1.8, 2.6, 0.1, hall, X1 + 1.0, 1.3, 2.25, { r: 0 }); k.box(1.8, 0.05, 2.4, hall, X1 + 1.0, 2.62, 1.05, { r: 0, cast: false });
    const hl = new T.PointLight('#ffcf90', 0.5, 4, 1.5); hl.position.set(X1 + 1.0, 2.2, 1.05); hl.userData.k = 0.5; root.add(hl); lamps.push(hl); }
  DOOR.userData.set = (kk) => { DOOR.rotation.y = -1.45 * clamp(kk); };
  // the kitchen table with a check oilcloth; chairs
  const oil = new T.MeshStandardMaterial({ map: repTex(T, 128, 128, 6, 4, (x, w, h) => { x.fillStyle = '#f6f0e2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(200,40,40,0.55)'; x.fillRect(0, 0, w / 2, h); x.fillRect(0, 0, w, h / 2); x.fillStyle = 'rgba(170,20,20,0.35)'; x.fillRect(0, 0, w / 2, h / 2); }), roughness: 0.45 });
  deskAt(T, root, 0, 0, { w: 1.2, d: 0.8, h: 0.76, top: oil, leg: M.woodD }); k.box(1.24, 0.12, 0.84, oil, 0, 0.7, 0, { r: 0.01, cast: false });
  const cMain = chairAt(T, root, 0, -0.6, 0), cL = chairAt(T, root, -0.85, 0.05, Math.PI / 2), cR = chairAt(T, root, 0.85, 0.05, -Math.PI / 2);
  marks.chair = V(0, 0, -0.6); marks.chairObj = cMain; marks.sideL = V(-0.85, 0, 0.05); marks.sideLObj = cL; marks.sideR = V(0.85, 0, 0.05); marks.sideRObj = cR; marks.table = V(0, 0.76, 0);
  // the maths sheets (scribbled sums, "JACKPOT > COST ?"), a cup, a pencil pot
  const mtex = (i) => canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#f8f2de'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,120,200,0.35)'; x.lineWidth = 1.5; for (let y = 30; y < h; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.fillStyle = '#1a2a6a'; x.font = 'italic 700 22px Georgia, serif'; const L = i === 0 ? ['JACKPOT  >  COST ?', '', 'cost = every number', '   x price of 1', '', 'jackpot - cost = ', '        PROFIT !'] : ['40 x 39 x 38 ...', '     ÷ 720', '', '= millions', 'of tickets', '', 'buy them ALL?'];
    L.forEach((s, j) => x.fillText(s, 14, 50 + j * 44)); if (i === 0) { x.strokeStyle = '#c8201a'; x.lineWidth = 4; x.beginPath(); x.ellipse(120, 44, 112, 22, 0, 0, TAU); x.stroke(); } });
  const PAP = new T.Group(); PAP.position.set(0, 0.762, 0); root.add(PAP); PAP.userData.keep = true; const sheets = [0, 1, 1, 0].map((i, j) => { const m = new T.Mesh(new T.BoxGeometry(0.21, 0.002, 0.297), [0, 1].map(() => M.paper).concat([new T.MeshStandardMaterial({ map: mtex(i), roughness: 0.85 }), M.paper, M.paper, M.paper])); m.castShadow = m.receiveShadow = true; PAP.add(m); return m; });
  PAP.userData.slide = (kk) => { const base = [[-0.04, 0, 0.12, 0.1], [0.26, 0.002, 0.02, -0.25], [-0.32, 0.004, 0.05, 0.4], [0.05, 0.006, -0.12, -0.08]]; sheets.forEach((m, j) => { const b = base[j]; m.position.set(b[0] * (0.6 + 0.4 * kk), b[1], b[2]); m.rotation.y = b[3] * (0.5 + 0.5 * kk); }); }; PAP.userData.slide(1);
  { const cup = k.cyl(0.042, 0.036, 0.08, S({ color: '#f4f4ef', roughness: 0.3 }), 0.42, 0.8, -0.22, { seg: 16 }); void cup; k.cyl(0.04, 0.04, 0.003, S({ color: '#6a3a1a' }), 0.42, 0.838, -0.22, { seg: 16, cast: false }); k.cyl(0.035, 0.035, 0.1, S({ color: '#3a5a8a' }), -0.45, 0.81, -0.25, { seg: 12 }); for (let i = 0; i < 3; i++) k.cyl(0.004, 0.004, 0.16, S({ color: '#ffc81c' }), -0.45 + (i - 1) * 0.012, 0.88, -0.25, { seg: 6, rot: [(i - 1) * 0.15, 0, (i - 1) * 0.2] }); }
  // the stove (catalogue model, fallback box) with a pot; the cupboard with plates and a valve radio; a shelf with jars; a picture; a clock
  // a 1960s enamel stove (own build: the catalogue 'stove' rendered away from its node)
  { const g = k.group(1.75, 0, -1.85, 0), kk = makeKit(T, g), en = S({ color: '#f2efe4', roughness: 0.35 }); kk.box(0.62, 0.86, 0.6, en, 0, 0.43, 0, { r: 0.03 }); kk.box(0.5, 0.36, 0.02, S({ color: '#2a2a30', roughness: 0.3 }), 0, 0.42, 0.3, { r: 0.01 });
    kk.box(0.4, 0.03, 0.03, M.steel, 0, 0.66, 0.32, { r: 0.01 }); for (let i = 0; i < 4; i++) kk.cyl(0.022, 0.022, 0.03, M.dark, -0.2 + i * 0.133, 0.77, 0.31, { rot: [Math.PI / 2, 0, 0], seg: 10 });
    for (const [x, z] of [[-0.15, -0.12], [0.15, -0.12], [-0.15, 0.13], [0.15, 0.13]]) kk.cyl(0.08, 0.08, 0.015, M.dark, x, 0.866, z, { seg: 16 }); kk.box(0.62, 0.2, 0.04, en, 0, 0.96, -0.28, { r: 0.01 }); }
  k.cyl(0.13, 0.12, 0.16, S({ color: '#4a6a9a', roughness: 0.4, metalness: 0.3 }), 1.68, 0.96, -1.8, { seg: 16 }); k.cyl(0.135, 0.135, 0.015, S({ color: '#3a5a8a' }), 1.68, 1.045, -1.8, { seg: 16 });
  marks.stove = V(1.45, 0, -1.25); marks.pot = V(1.68, 1.05, -1.8);
  { const g = k.group(-1.95, 0, -1.92, 0); g.userData.keep = true; const kk = makeKit(T, g); kk.box(1.0, 0.9, 0.5, M.wood, 0, 0.45, 0, { r: 0.01 }); for (const sx of [-0.25, 0.25]) kk.box(0.46, 0.8, 0.02, M.woodL, sx, 0.45, 0.255, { r: 0.006 }); kk.box(1.0, 0.8, 0.3, M.wood, 0, 1.55, -0.1, { r: 0.01 });
    kk.box(0.96, 0.02, 0.28, M.woodL, 0, 1.4, -0.08, { r: 0 }); for (let i = 0; i < 5; i++) { const pl = kk.cyl(0.11, 0.11, 0.012, S({ color: i % 2 ? '#f4f4ef' : '#e8d8b0' }), -0.38 + i * 0.19, 1.55, 0.03, { rot: [Math.PI / 2 - 0.2, 0, 0], seg: 18 }); void pl; }
    kk.box(0.38, 0.24, 0.2, M.woodD, 0.2, 1.02, 0.05, { r: 0.03 }); kk.box(0.3, 0.12, 0.005, S({ color: '#e8d8a0' }), 0.2, 1.04, 0.152, { r: 0 }); kk.cyl(0.025, 0.025, 0.02, M.cream, 0.08, 0.95, 0.155, { rot: [Math.PI / 2, 0, 0], seg: 10 }); kk.cyl(0.025, 0.025, 0.02, M.cream, 0.32, 0.95, 0.155, { rot: [Math.PI / 2, 0, 0], seg: 10 }); }
  { const g = k.group(0, 0, 0, 0); g.userData.keep = true; k.box(0.24, 0.02, 1.1, M.woodD, X0 + 0.12, 1.62, 0.4, { r: 0, p: g }); for (let i = 0; i < 6; i++) k.cyl(0.05, 0.05, 0.14 + hash(i, 2) * 0.06, S({ color: ['#c8a040', '#a04030', '#e8e0c0', '#4a7a4a'][i % 4], roughness: 0.4 }), X0 + 0.12, 1.71, -0.05 + i * 0.18, { seg: 12, p: g }); }
  { const pic = canvasTex(T, 256, 200, (x, w, h) => { x.fillStyle = '#7a9ac8'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a8a4a'; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#3a5a3a'; x.beginPath(); x.moveTo(30, h * 0.6); x.lineTo(110, 40); x.lineTo(190, h * 0.6); x.fill(); x.fillStyle = '#f4f4ef'; x.beginPath(); x.moveTo(90, 70); x.lineTo(110, 40); x.lineTo(130, 70); x.fill(); });
    k.box(0.04, 0.5, 0.62, S({ color: '#5a3a22', roughness: 0.6 }), X0 + 0.02, 1.9, 1.5, { r: 0.006 }); plane(T, root, 0.54, 0.42, new T.MeshStandardMaterial({ map: pic, roughness: 0.6 }), X0 + 0.045, 1.9, 1.5, 0, Math.PI / 2); }
  { const cf = canvasTex(T, 128, 128, (x, w) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(64, 64, 60, 0, TAU); x.fill(); x.strokeStyle = INK; x.lineWidth = 6; x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(64, 64); x.lineTo(64, 22); x.moveTo(64, 64); x.lineTo(92, 74); x.stroke(); });
    const c = new T.Mesh(new T.CircleGeometry(0.15, 28), new T.MeshStandardMaterial({ map: cf, roughness: 0.4 })); c.position.set(0.9, 2.05, Z0 + 0.01); root.add(c); }
  // the rug, the bulb, the lamp light; a small stool and wooden blocks for the child
  plane(T, root, 1.8, 1.3, S({ color: '#8a3a3a', roughness: 0.95 }), 0, 0.004, 0.1, -Math.PI / 2).userData.noCheck = true;
  const BULB = bulb(T, { drop: 0.66 }); BULB.position.set(0, HH, 0); root.add(BULB); BULB.userData.keep = true;
  { const l = new T.PointLight('#ffd8a0', 1.6, 7, 1.5); l.position.set(0, HH - 0.72, 0); l.userData.k = 1.6; root.add(l); lamps.push(l); BULB.userData.light = l; }
  for (let i = 0; i < 5; i++) k.box(0.06, 0.06, 0.06, S({ color: ['#d8261c', '#2a5ab0', '#ffc81c', '#3f9a4a', '#f4f4ef'][i] }), 0.98 + (i % 3) * 0.08, 0.03 + Math.floor(i / 3) * 0.06, 0.72 + (i % 2) * 0.05, { r: 0.01 });
  marks.child = V(1.25, 0, 0.95); marks.doorIn = V(2.1, 0, 1.05); marks.doorOut = V(3.4, 0, 1.05); marks.front = V(0, 0, 0.75);
  mergeStatic(T, root);
  root.userData = { marks, indoor: true, light: JSON.parse(JSON.stringify(LIGHTS.flat)), sunDir: V(-0.45, 0.75, 0.5).normalize(), lamps, noClouds: true, bulb: BULB, door: DOOR, papers: PAP, cams: {} };
  return root; }

// ---------------- a living room in the evening (beat 1: one person checks a ticket against the TV draw) ----------------
//   INDOOR. Room x -2.4..2.4, z -2..2.6. Sofa against the back wall (seat centre marks.seat, seat height 0.44, faces +z; object marks.sofa),
//   a TV on a low cabinet facing the sofa (marks.tv: screen centre; userData.tv(t, o) draws the draw: bouncing balls, o.nums), a floor
//   lamp, a window with curtains (night), a rug, a plant.
export async function lounge(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'lounge'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), lamps = [], marks = {};
  const X0 = -2.4, X1 = 2.4, Z0 = -2.0, Z1 = 2.6, HH = 2.5, T_ = 0.14;
  const wp_ = repTex(T, 128, 256, 8, 2, (x, w, h) => { x.fillStyle = '#e4cfa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d4b88e'; x.fillRect(0, 0, 40, h); x.fillStyle = '#c8a878'; x.fillRect(84, 0, 8, h); });
  const wall = S({ map: wp_, roughness: 0.9 });
  plane(T, root, X1 - X0, Z1 - Z0, S({ color: '#6a5040', roughness: 0.8 }), 0, 0, (Z0 + Z1) / 2, -Math.PI / 2).userData.noCheck = true;
  k.box(X1 - X0, 0.05, Z1 - Z0, S({ color: '#efe8d8' }), 0, HH + 0.025, (Z0 + Z1) / 2, { r: 0, cast: false });
  k.box(X1 - X0, HH, T_, wall, 0, HH / 2, Z0 - T_ / 2, { r: 0 }); k.box(T_, HH, Z1 - Z0, wall, X0 - T_ / 2, HH / 2, (Z0 + Z1) / 2, { r: 0 }); k.box(X1 - X0, HH, T_, wall, 0, HH / 2, Z1 + T_ / 2, { r: 0 });
  // right wall with a night window
  const wz0 = -0.6, wz1 = 0.8, wy0 = 0.9, wy1 = 2.0; k.box(T_, HH, wz0 - Z0, wall, X1 + T_ / 2, HH / 2, (Z0 + wz0) / 2, { r: 0 }); k.box(T_, HH, Z1 - wz1, wall, X1 + T_ / 2, HH / 2, (wz1 + Z1) / 2, { r: 0 });
  k.box(T_, wy0, wz1 - wz0, wall, X1 + T_ / 2, wy0 / 2, (wz0 + wz1) / 2, { r: 0 }); k.box(T_, HH - wy1, wz1 - wz0, wall, X1 + T_ / 2, (HH + wy1) / 2, (wz0 + wz1) / 2, { r: 0, cast: false });
  plane(T, root, 6, 4, new T.MeshBasicMaterial({ color: '#1a2450', fog: false }), X1 + 1.5, 1.5, 0.1, 0, -Math.PI / 2);
  { const fr = S({ color: '#f2efe6' }); for (const y of [wy0, wy1]) k.box(0.08, 0.05, wz1 - wz0, fr, X1 + 0.02, y, (wz0 + wz1) / 2, { r: 0 }); for (const z of [wz0, (wz0 + wz1) / 2, wz1]) k.box(0.08, wy1 - wy0, 0.05, fr, X1 + 0.02, (wy0 + wy1) / 2, z, { r: 0 });
    const cur = S({ color: '#3a5a8a', roughness: 0.9 }); for (const sz of [-1, 1]) k.box(0.06, 1.5, 0.36, cur, X1 - 0.08, 1.45, (wz0 + wz1) / 2 + sz * ((wz1 - wz0) / 2 + 0.14), { r: 0.02 }); }
  // the sofa (own build: seat top 0.44)
  { const g = k.group(0, 0, -1.55, 0); const kk = makeKit(T, g), fab = S({ color: '#b8603a', roughness: 0.95 }), fab2 = S({ color: '#a8502e', roughness: 0.95 });
    kk.box(1.9, 0.3, 0.85, fab2, 0, 0.2, 0, { r: 0.05 }); for (const sx of [-0.45, 0.45]) kk.box(0.86, 0.12, 0.7, fab, sx, 0.38, 0.06, { r: 0.05 }); kk.box(1.9, 0.5, 0.2, fab2, 0, 0.6, -0.33, { r: 0.07 }); for (const sx of [-0.85, 0.85]) kk.box(0.2, 0.32, 0.85, fab2, sx, 0.48, 0, { r: 0.07 });
    for (const sx of [-0.45, 0.45]) kk.box(0.8, 0.36, 0.14, fab, sx, 0.66, -0.2, { r: 0.06, rot: [-0.18, 0, 0] }); for (const [sx, sz] of [[-0.85, -0.35], [0.85, -0.35], [-0.85, 0.35], [0.85, 0.35]]) kk.cyl(0.025, 0.018, 0.06, M.woodD, sx, 0.03, sz, { seg: 8 }); marks.sofa = g; g.userData.keep = true; }
  marks.seat = V(0.05, 0, -1.4);
  // the TV on its cabinet: own build so the screen is known (faces -z toward the sofa)
  const TVX = 0.3, TVZ = 1.9, tvTex = canvasTex(T, 320, 240);
  { const g = k.group(TVX, 0, TVZ, Math.PI); g.userData.keep = true; const kk = makeKit(T, g); kk.box(1.1, 0.5, 0.45, M.wood, 0, 0.25, 0, { r: 0.01 }); for (const sx of [-0.27, 0.27]) kk.box(0.5, 0.4, 0.02, M.woodL, sx, 0.25, 0.23, { r: 0.006 });
    kk.box(0.72, 0.54, 0.46, S({ color: '#4a3a2a', roughness: 0.5 }), 0, 0.77, -0.02, { r: 0.03 }); kk.box(0.6, 0.45, 0.02, M.black, -0.04, 0.78, 0.21, { r: 0.02 }); for (let i = 0; i < 2; i++) kk.cyl(0.02, 0.02, 0.02, M.steel, 0.3, 0.9 - i * 0.08, 0.22, { rot: [Math.PI / 2, 0, 0], seg: 10 });
    kk.cyl(0.004, 0.004, 0.35, M.steel, -0.1, 1.2, -0.05, { seg: 4, rot: [0, 0, 0.5] }); kk.cyl(0.004, 0.004, 0.35, M.steel, 0.05, 1.2, -0.05, { seg: 4, rot: [0, 0, -0.5] });
    const sc = new T.Mesh(new T.PlaneGeometry(0.54, 0.4), new T.MeshBasicMaterial({ map: tvTex, toneMapped: false })); sc.position.set(-0.04, 0.78, 0.222); sc.userData.inkClass = 'hidden'; g.add(sc); }
  marks.tv = V(TVX + 0.04, 0.78, TVZ - 0.222);
  const tvl = new T.PointLight('#9ab8ff', 0.6, 4, 1.6); tvl.position.set(TVX, 0.9, TVZ - 0.6); tvl.userData.k = 0.6; root.add(tvl); lamps.push(tvl);
  const COLS = ['#d8261c', '#ffc81c', '#2a8ad8', '#3fb04a', '#f07a1a', '#a040c0'];
  let tvKey = ''; const tv = (t, oo = {}) => { const f = Math.floor(t * 30), nums = oo.nums || [7, 19, 23, 31, 36, 40], show = oo.show ?? 6, key = f + '|' + show; if (key === tvKey) return; tvKey = key; const x = tvTex.userData.ctx, w = 320, h = 240;
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a8a'); gr.addColorStop(1, '#0a1240'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81c'; x.font = FONT(30); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LOTTO DRAW', w / 2, 26);
    // the drum with bouncing balls
    x.strokeStyle = '#cfe4ff'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, 108, 58, 0, TAU); x.stroke(); for (let i = 0; i < 12; i++) { const a = t * (2.1 + i * 0.37) + i * 1.7, rr = 40 * (0.5 + 0.5 * Math.abs(Math.sin(t * 3.1 + i))); x.fillStyle = COLS[i % 6]; x.beginPath(); x.arc(w / 2 + Math.cos(a) * rr, 108 + Math.sin(a * 1.3) * rr, 9, 0, TAU); x.fill(); }
    for (let i = 0; i < 6; i++) { const bx = 34 + i * 50, by = 200; x.fillStyle = i < show ? COLS[i] : '#2a3470'; x.beginPath(); x.arc(bx, by, 20, 0, TAU); x.fill(); if (i < show) { x.fillStyle = '#fff'; x.beginPath(); x.arc(bx, by, 13, 0, TAU); x.fill(); x.fillStyle = INK; x.font = FONT(16); x.fillText(String(nums[i]), bx, by + 1); } }
    x.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = (f % 4); y < h; y += 4) x.fillRect(0, y, w, 1); tvTex.needsUpdate = true; };
  // floor lamp, side table, plant, rug, a framed print, a coffee table with a mug
  { const g = k.group(-1.35, 0, -1.6, 0); g.userData.keep = true; const kk = makeKit(T, g); kk.cyl(0.16, 0.18, 0.03, M.dark, 0, 0.015, 0, { seg: 16 }); kk.cyl(0.012, 0.012, 1.5, M.steel, 0, 0.76, 0, { seg: 8 }); kk.lathe([[0.12, 0], [0.2, -0.26], [0.19, -0.27], [0.11, -0.01]], S({ color: '#f4e6c0', roughness: 0.6, side: T.DoubleSide, emissive: '#ffcf80', emissiveIntensity: 0.5 }), 0, 1.75, 0, { seg: 20 });
    const l = new T.PointLight('#ffc880', 1.2, 5, 1.6); l.position.set(-1.35, 1.45, -1.5); l.userData.k = 1.2; root.add(l); lamps.push(l); }
  { const g = k.group(1.35, 0, -1.6, 0); g.userData.keep = true; const kk = makeKit(T, g); kk.box(0.45, 0.55, 0.45, M.woodD, 0, 0.275, 0, { r: 0.01 }); kk.cyl(0.08, 0.06, 0.2, S({ color: '#2a5a8a' }), 0, 0.65, 0, { seg: 12 }); kk.sph(0.2, S({ color: '#4a8a3a', roughness: 0.9 }), 0, 0.9, 0, { seg: 10, seg2: 8 }); }
  { const g = k.group(0.15, 0, -0.35, 0); g.userData.keep = true; const kk = makeKit(T, g); kk.box(1.0, 0.04, 0.5, M.woodL, 0, 0.4, 0, { r: 0.01 }); for (const [sx, sz] of [[-0.45, -0.2], [0.45, -0.2], [-0.45, 0.2], [0.45, 0.2]]) kk.box(0.04, 0.38, 0.04, M.woodD, sx, 0.19, sz, { r: 0 });
    kk.cyl(0.04, 0.036, 0.09, M.red, 0.3, 0.465, 0.05, { seg: 14 }); kk.box(0.22, 0.02, 0.3, M.paper, -0.25, 0.43, 0.02, { r: 0, rot: [0, 0.3, 0] }); }
  plane(T, root, 2.6, 1.8, S({ color: '#5a6a8a', roughness: 0.95 }), 0.1, 0.004, -0.3, -Math.PI / 2).userData.noCheck = true;
  { const pic = canvasTex(T, 300, 200, (x, w, h) => { x.fillStyle = '#f0a860'; x.fillRect(0, 0, w, h); x.fillStyle = '#e06040'; x.beginPath(); x.arc(w / 2, h * 0.7, 60, Math.PI, 0); x.fill(); x.fillStyle = '#3a4a8a'; x.fillRect(0, h * 0.7, w, h * 0.3); });
    k.box(0.8, 0.56, 0.03, S({ color: '#5a3a22', roughness: 0.6 }), -0.2, 1.65, Z0 + 0.016, { r: 0.006 }); plane(T, root, 0.72, 0.48, new T.MeshStandardMaterial({ map: pic, roughness: 0.6 }), -0.2, 1.65, Z0 + 0.033); }
  mergeStatic(T, root);
  root.userData = { marks, indoor: true, light: JSON.parse(JSON.stringify(LIGHTS.lounge)), sunDir: V(-0.5, 0.7, 0.55).normalize(), lamps, noClouds: true, tv, cams: {} };
  tv(0); return root; }

// ---------------- a high street by day (beat 1: the crowd of losers outside the lotto shop) ----------------
//   OUTDOOR (env 'day'). Shopfronts with their fronts at z = -1 facing +z (x -6.2 news, 0 LOTTO shop, 6.1 cafe), pavement z -1..2.4,
//   kerb at 2.4, road beyond. A results board (A-frame) on the pavement at marks.board. marks.crowd [5]: standing spots facing +z.
export async function street(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'street'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), marks = {};
  const pave = repTex(T, 256, 256, 30, 3, (x, w, h) => { x.fillStyle = '#c8c4bc'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,90,90,0.4)'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); });
  plane(T, root, 60, 3.6, S({ map: pave, roughness: 0.9 }), 0, 0.12, 0.6, -Math.PI / 2).userData.noCheck = true; k.box(60, 0.12, 0.2, M.concrete, 0, 0.06, 2.45, { r: 0.01 });
  plane(T, root, 60, 30, S({ color: '#4a4a50', roughness: 0.92 }), 0, 0, 17.4, -Math.PI / 2).userData.noCheck = true; for (let i = 0; i < 12; i++) { const m = k.box(2.2, 0.004, 0.14, S({ color: '#f4f4ef' }), -26 + i * 5, 0.003, 7.2, { r: 0, cast: false, ink: 'none' }); m.userData.noCheck = true; }
  plane(T, root, 60, 30, S({ color: '#c8c4bc', roughness: 0.9 }), 0, 0.12, -16, -Math.PI / 2).userData.noCheck = true;
  const shops = [['shopfront_blue', -6.2, 'NEWS', '#1f58d6'], ['shopfront_wood', 0, 'LOTTO', '#d8261c'], ['shopfront_navy', 6.1, 'CAFE', '#2f8a4a']];
  for (const [n, x, word, col] of shops) { const m = await put(root, n, x, 0.12, 0, 0, { keep: false }); let d = 6, h = 4.6; if (m) { const bb = new T.Box3().setFromObject(m); d = bb.max.z - bb.min.z; h = bb.max.y; m.position.z += -1 - bb.max.z; }
    else { k.box(5.8, 4.6, 6, S({ color: col }), x, 2.42, -4, { r: 0 }); }
    const st = canvasTex(T, 512, 128, (cx, w, hh) => { cx.fillStyle = col; cx.fillRect(0, 0, w, hh); cx.strokeStyle = '#17121c'; cx.lineWidth = 10; cx.strokeRect(5, 5, w - 10, hh - 10); cx.fillStyle = '#fff'; cx.font = FONT(84); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(word, w / 2, hh / 2 + 4); });
    k.box(3.4, 0.85, 0.08, S({ color: col }), x, 3.55, -0.92, { r: 0.01 }); plane(T, root, 3.3, 0.8, new T.MeshStandardMaterial({ map: st, roughness: 0.5 }), x, 3.55, -0.875); void d; void h; }
  // upper storeys behind (a plain brick band) so the sky line is not just the shop tops
  { const bt = repTex(T, 256, 256, 12, 2, (x, w, h) => { x.fillStyle = '#8a7a6a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { x.fillStyle = K.shade('#a3603a', 0.85 + hash(i, j) * 0.3); x.fillRect(i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26); } });
    k.box(24, 4, 0.5, S({ map: bt, roughness: 0.9 }), 0, 6.6, -3.5, { r: 0 }); for (let i = 0; i < 10; i++) k.box(1.0, 1.4, 0.1, S({ color: '#3a4a6a', roughness: 0.2 }), -10.8 + i * 2.4, 6.8, -3.2, { r: 0.01 }); }
  // the results board, bins, a lamp post, a parked car, trees
  { const g = k.group(-2.4, 0.12, 1.1, 0.2); const kk = makeKit(T, g), bt = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#17121c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc81c'; x.font = FONT(40); x.textAlign = 'center'; x.fillText('RESULTS', w / 2, 60); const n = [4, 11, 18, 27, 33, 39]; n.forEach((v, i) => { const bx = 60 + (i % 3) * 68, by = 130 + Math.floor(i / 3) * 90; x.fillStyle = ['#d8261c', '#2a8ad8', '#3fb04a'][i % 3]; x.beginPath(); x.arc(bx, by, 28, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.font = FONT(30); x.fillText(String(v), bx, by + 11); }); x.fillStyle = '#fff'; x.font = FONT(28); x.fillText('NO WINNER', w / 2, 330); });
    for (const s of [-1, 1]) { const p = kk.box(0.62, 0.9, 0.03, M.woodD, 0, 0.45, s * 0.16, { r: 0.01, rot: [s * 0.18, 0, 0] }); void p; } const f = new T.Mesh(new T.PlaneGeometry(0.54, 0.76), new T.MeshStandardMaterial({ map: bt, roughness: 0.6 })); f.position.set(0, 0.47, 0.2); f.rotation.x = -0.18; g.add(f); marks.board = V(-2.4, 0.12, 1.1); }
  k.cyl(0.25, 0.22, 0.85, S({ color: '#2a4a3a', roughness: 0.6 }), 3.0, 0.55, 1.9, { seg: 14 }); k.cyl(0.07, 0.09, 5, M.dark, -4.2, 2.6, 2.1, { seg: 10 }); k.box(0.9, 0.1, 0.2, M.dark, -3.85, 5.05, 2.1, { r: 0.02 });
  await put(root, 'sedan_green', 8.5, 0, 3.6, 0, { keep: false });
  { const tm = S({ color: '#4a7a3a', roughness: 0.9 }), trunk = S({ color: '#6a4a2a' }); for (const x of [-9.5, 12]) { k.cyl(0.14, 0.2, 3, trunk, x, 1.6, 1.8, { seg: 8 }); k.sph(1.5, tm, x, 3.8, 1.8, { seg: 10, seg2: 8 }); } }
  marks.crowd = [V(-1.55, 0.12, 0.5), V(-0.55, 0.12, 0.95), V(0.45, 0.12, 0.45), V(1.45, 0.12, 0.9), V(2.35, 0.12, 0.35)];
  mergeStatic(T, root);
  root.userData = { marks, cams: {} };
  return root; }
