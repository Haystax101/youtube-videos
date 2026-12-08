// Piano sets and props for the Ricks look (ep 031 "why pianos fell from the sky", beats 5-10: the mystery, the reasons,
// the 1940s New York piano works, the metal diagram, the care-package analogy, the weight, the 1942 ban). Same kit as
// fram.js / amazonia.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink
// normals (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up, floor y = 0. Set
// builders return a THREE.Group with userData { marks, cams, update(t, s, o), skipTone, fog, noClouds, (indoor, light,
// sunDir, lamps) }. Every update is a pure function of t and its options (frames render out of order).
//
//   import * as PI from '../../prototypes/ricks-look/piano.js';
//   PI.upright(THREE, { color: 'olive' | 'black', label: 'STEINWAY', tall })  an upright piano, origin at the floor centre,
//            keys facing +z. Plain gold serif label on the nameboard (no logo). userData: W, H, D, KY (key height),
//            keys (Vector3 middle of the keyboard), lock (fallboard point for a padlock), front (z of the case front).
//   const Q = PI.hqTent(THREE, {})   OUTDOOR: a jungle clearing with a big open-fronted olive HQ tent: a trestle map
//            table (painted Pacific map, pins, compass, mug), a field radio, a hanging lantern, crates, sandbags, palms,
//            a heap of scrap pots and pans on a crate marked SCRAP, and in the clearing to the right a big balance scale.
//            Q.userData.update(t, s, { tilt }) tilt (radians, + = left pan down, right pan up) sets the scale beam.
//            marks: general (behind the table, facing +z), table (table top centre), scrap (top of the scrap heap),
//            scale (scale post foot), steps [3] (tops of three crate steps right of the right pan, highest first), crowd (a clear patch for a crowd, facing +z).
//            Q.userData.pan(side, tilt) -> set-local Vector3 of the top centre of the left (-1) / right (+1) platform.
//            cams: table, scale, crowd.
//   const C = PI.cotTent(THREE, {})  INDOOR (night, lamp-lit): inside a small canvas tent: an army cot with an olive
//            blanket, a footlocker, a crate table with a hurricane lamp (warm light), a helmet, socks drying on a line,
//            rain-dark night through the open flap. marks: cot (seat point on the cot, facing +z). cams: cot.
//            C.userData.update(t) sways the lamp and the socks.
//   const F = PI.works(THREE, {})    INDOOR (day): a 1940s New York piano works in one long brick hall with tall
//            factory windows (painted city view), timber racks, green enamel pendant lamps, steel beams, plank floor.
//            Three zones along x: the office corner (x ~ -8: desk with a piano drawing, filing cabinet, a polished black
//            upright to padlock), the piano bay (x ~ 0: the olive G.I. piano on a dolly, benches with clamps, glue pot,
//            a pump sprayer and a bucket), the war floor (x ~ +8: glider-wing jig, a stack of plain coffins).
//            marks: piano (G.I. piano origin), w1 / w2 (workers beside it), bench (bench top, left), desk (desk-top
//            drawing centre), official / boss (behind / beside the desk), black (black piano origin), lock (its
//            padlock point), wingA / wingB (glider-wing carry path), coffins (stack front centre).
//            cams: bay, office, floor.  F.userData.piano / .black are the two piano groups.
//   const D = PI.metalDiagram(THREE, {})  INDOOR (bright): a blueprint-blue wall and a stage: two cut-away pianos, a big
//            black NORMAL one with a gold iron plate and 10 iron bars, and the small olive G.I. one with 10 bars.
//            D.userData.update(t, s, { fly, label, glow }) fly 0..1 throws nine of the G.I. bars (and its plate) away
//            (each bar's flight is a pure function of fly); label 0..1 pops "1/10 METAL"; glow 0..1 lights the normal
//            piano's metal. marks: normal, gi (piano origins), label. cams: front.
//   const H = PI.kitchen(THREE, {})  INDOOR (sunny): a 1940s home kitchen: checker lino, mint cabinets, a white
//            enamel stove, a sink under a gingham-curtained window, a wall calendar, a radio, and a table with a huge
//            brown-paper care parcel (cookies tin, socks, a jar of jam). H.userData.update(t, s, { flaps, tape })
//            flaps 0..1 folds the parcel lid shut; tape 0..1 runs the tape strip across the top.
//            H.userData.tapeEnd(k) -> local point at the end of the tape strip. marks: mum (behind the table, facing +z),
//            parcel (parcel top centre). cams: table.
//   Props (each a Group, origin at its base unless noted):
//     PI.modelPlane(THREE)      a tiny olive twin-engine cargo plane (nose +x), about 0.3 m long.
//     PI.modelPiano(THREE)      a tiny olive upright (0.18 m wide).
//     PI.sprayer(THREE)         a pump insect sprayer (tank +x nozzle), held at its pump handle (origin).
//     PI.bugs(THREE, { n })     cartoon bugs (ink sprites) that scatter: userData.update(t, k, at) k 0..1 flee progress.
//     PI.splash(THREE)          a bucket throw of water in geometry (no fx sprite): userData.update(k, from, to)
//                               k 0..1 (0..0.55 flight, then the burst and beads running down), from / to world points.
//     PI.gliderWing(THREE)      a 6 m wooden glider wing (spruce ribs and spars, half skinned in doped fabric),
//                               long axis x, origin at its centre, chord along z.
//     PI.coffinStack(THREE)     plain wooden coffins: four stacked flat and two stood up (no bodies, no crosses).
//     PI.stamp(THREE)           a big rubber stamp (red rubber base, wooden handle), origin at the rubber face.
//     PI.imprint(THREE)         the red "BANNED" stamp mark (a plane facing +y), userData.base scale.
//     PI.padlock(THREE)         a big brass padlock with a chain, origin at the lock body; userData.setShut(k).
//     PI.photo(THREE)           a small framed photo of home (mum in front of a house), facing +z.
//     PI.thoughtBubble(THREE, { h })  a thought bubble sprite with a family singing round a piano at home.
//     PI.scrapHeap(THREE)       pots, pans, kettles and tins in a heap (origin at the heap's base).
//     PI.general / worker / boss / official / mum (THREE, makeSticky, { seed })  Ricks figures (add with X.addCast).
//   PI.questionSprite, PI.label (= amazonia labelSprite) re-exported for convenience.

import * as K from './kit.js';
import { makeKit, mergeStatic, plasterTex } from './interiors.js';
import * as N from './nature.js';
import { labelSprite } from './amazonia.js';
import { questionSprite } from './fram.js';
import * as WAR from './war.js';
export { questionSprite };
export const label = labelSprite;

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const INKC = '#17121c';
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
// merged static scenery: one bounding box spans many far-apart pieces, so the overlap check would flag anyone in the
// room; standing spots are kept clear by the marks instead (pieces people touch stay unmerged via keep)
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const spriteOf = (T, tex, h, aspect = 1, o = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true, fog: false, toneMapped: false }));
  s.scale.set(h * aspect, h, 1); s.renderOrder = o.order ?? 6; if (o.center) s.center.set(...o.center); hidden(s); s.userData.base = s.scale.clone(); return s; };
const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', `,${a})`);
const sstep01 = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// An ink shield for a world-space label sprite: an invisible camera-facing card with the label's alpha shape that only
// the ink pre-pass sees (depthFunc Never: it draws nothing and writes no depth in the colour pass). As an 'occluder' it
// hides the world ink behind the label, so line art of whatever passes behind it (strings, flying parts, a snap zoom
// sliding edges under it) never draws over the label or blinks through it; the DOF also reads the label's own depth.
export function inkShield(T, spr) {
  const m = new T.MeshBasicMaterial({ map: spr.material.map, alphaTest: 0.5, colorWrite: false, depthWrite: true, depthFunc: T.NeverDepth, side: T.DoubleSide });
  const card = new T.Mesh(new T.PlaneGeometry(1, 1), m); card.userData.inkClass = 'occluder'; card.userData.noCheck = card.userData.noFit = true; card.castShadow = card.receiveShadow = false;
  card.frustumCulled = false; card.renderOrder = spr.renderOrder; card.userData.keep = true; spr.userData.shield = card;
  const q = new T.Quaternion(), pq = new T.Quaternion();
  // pose at draw time from the camera actually rendering (call sync(card) after toggling the sprite: visibility can't
  // change here, as the render list is already built)
  card.onBeforeRender = (_r, _s, cam) => { card.position.copy(spr.position); card.scale.set(Math.max(1e-4, spr.scale.x), Math.max(1e-4, spr.scale.y), 1);
    card.position.x += (0.5 - spr.center.x) * spr.scale.x; card.position.y += (0.5 - spr.center.y) * spr.scale.y;
    if (card.parent) card.parent.getWorldQuaternion(pq).invert(); else pq.identity(); cam.getWorldQuaternion(q); card.quaternion.copy(pq.multiply(q)); card.updateMatrixWorld(true); };
  card.userData.sync = () => { card.visible = spr.visible && spr.scale.y > 1e-3; }; return card; }
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';

// ---------------------------------------------------------------- materials ----------------------------------------
function paintFlat(T, base, seed, o = {}) { return K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.08)], 0.05, 0.1, 10, 50);
  for (let i = 0; i < (o.strokes ?? 30); i++) { x.strokeStyle = rgba(r() < 0.5 ? sh(base, 0.88) : sh(base, 1.1), 0.08); x.lineWidth = 2 + r() * 5; const u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 30 + r() * 60, v + (r() - 0.5) * 6); x.stroke(); } }, { strength: 0.8 }); }
function canvasClothTex(T, base, seed) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.86), sh(base, 1.1)], 0.06, 0.12, 20, 90);
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},.05)`; x.fillRect(r() * w, r() * h, 3, 1); }
  for (const u of [0, w / 2]) { x.fillStyle = rgba(sh(base, 0.75), 0.6); x.fillRect(u, 0, 4, h); hx.fillStyle = '#606060'; hx.fillRect(u - 2, 0, 8, h); x.fillStyle = rgba(sh(base, 0.7), 0.5); for (let v = 4; v < h; v += 14) x.fillRect(u + 9, v, 2, 6); } }, { strength: 1.2 }); }
function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.8, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const pl = (base, seed, n = 4, o = {}) => K.planks(T, { base, n, seed, butt: false, nails: false, w: 512, h: 512, ...o });
  const M = {
    olive: X(paintFlat(T, '#6f7d34', 3), { roughness: 0.5 }), oliveD: X(paintFlat(T, '#55622a', 4), { roughness: 0.55 }),
    lacquer: S({ color: '#22202a', roughness: 0.16, metalness: 0.1 }), lacquerD: S({ color: '#16141c', roughness: 0.2 }),
    ivory: S({ color: '#f8f3e2', roughness: 0.35 }), keyB: S({ color: '#1c1a20', roughness: 0.3 }), felt: S({ color: '#b8262c', roughness: 0.9 }),
    gold: S({ color: '#e2b040', roughness: 0.3, metalness: 0.55 }), brass: S({ color: '#e0b24a', roughness: 0.28, metalness: 0.6 }), iron: S({ color: '#34323a', roughness: 0.45, metalness: 0.5 }),
    steel: S({ color: '#aab4c2', roughness: 0.3, metalness: 0.55 }), chrome: S({ color: '#dfe4ea', roughness: 0.15, metalness: 0.85 }),
    wood: X(pl('#c08a4e', 11)), woodL: X(pl('#e2b878', 12)), woodD: X(pl('#7a4a2a', 13), { roughness: 0.55 }), spruce: X(pl('#f0d29a', 14, 6), { roughness: 0.7 }),
    floor: X(K.planks(T, { base: '#b98a58', n: 8, seed: 15, nails: true }), { roughness: 0.75 }),
    canvasO: X(canvasClothTex(T, '#7a8a3e', 21), { roughness: 0.95, side: T.DoubleSide }), canvasK: X(canvasClothTex(T, '#c8b27a', 22), { roughness: 0.95, side: T.DoubleSide }),
    white: S({ color: '#f6f3ec', roughness: 0.5 }), cream: S({ color: '#f2e6c8', roughness: 0.6 }), red: S({ color: '#d8322a', roughness: 0.5 }), black: S({ color: '#26242c', roughness: 0.55 }),
    mint: X(paintFlat(T, '#8fd6b8', 31), { roughness: 0.45 }), yellow: S({ color: '#f4c21c', roughness: 0.45 }), blue: S({ color: '#2a66c8', roughness: 0.5 }), green: S({ color: '#2f8a4a', roughness: 0.5 }),
    enamel: S({ color: '#2f8a5a', roughness: 0.3, side: T.DoubleSide }), card: X(paintFlat(T, '#c48e54', 41), { roughness: 0.85 }), tape: S({ color: '#e8c888', roughness: 0.45 }),
    rubber: S({ color: '#2c2a30', roughness: 0.7 }), sandbag: X(canvasClothTex(T, '#c4a46a', 23), { roughness: 0.95 }),
    water: new T.MeshStandardMaterial({ color: '#56c0ff', roughness: 0.12, metalness: 0.0, emissive: '#1a78c8', emissiveIntensity: 0.35 }),
    lamp: S({ color: '#fff4d8', emissive: '#ffd890', emissiveIntensity: 1.2, roughness: 0.3 }), glass: S({ color: '#bfe0f0', roughness: 0.08, transparent: true, opacity: 0.35 }),
    leaf: X(K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(51); x.fillStyle = '#3f8a3a'; x.fillRect(0, 0, w, h); K.brushClumps(x, hx, w, h, r, { n: 160, tiers: ['#1f5a2a', '#2f7a3a', '#3f9a3a', '#6ab83a', '#9ad04a'] }); }, { strength: 1.6 }), { flatShading: true, roughness: 0.9 }),
  };
  M.canvasO.userData.toneWarm = 0.5; M.canvasK.userData.toneWarm = 0.6;
  M.water.userData.noTone = true;
  return M; }); }

// ---------------------------------------------------------------- piano ----------------------------------------------
function keysTex(T) { return cache(T, 'keys', () => canvasTex(T, 1024, 128, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); const n = 52;
  for (let i = 0; i <= n; i++) { x.fillStyle = 'rgba(60,50,50,.75)'; x.fillRect(i * w / n - 1, 0, 2, h); }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, w, h); })); }
function nameTex(T, text, base) { return cache(T, 'name' + text + base, () => canvasTex(T, 1024, 160, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  x.font = `bold 112px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; const sp = 10; x.letterSpacing = sp + 'px';
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText(text, w / 2 + 4, h / 2 + 8); const g = x.createLinearGradient(0, 20, 0, h - 20); g.addColorStop(0, '#fff0a8'); g.addColorStop(0.5, '#f0c040'); g.addColorStop(1, '#b07a18');
  x.fillStyle = g; x.fillText(text, w / 2, h / 2 + 4); x.strokeStyle = 'rgba(90,60,10,.6)'; x.lineWidth = 2; x.strokeText(text, w / 2, h / 2 + 4); })); }
export function upright(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'upright'; const k = makeKit(T, g);
  const black = o.color === 'black', body = black ? M.lacquer : M.olive, trim = black ? M.lacquerD : M.oliveD;
  const W = 1.42, H = o.tall ? 1.3 : 1.04, D = 0.58, KY = 0.74, z0 = -D / 2, zf = D / 2 - 0.1;   // zf: front of the lower case
  k.box(W + 0.02, 0.07, D, trim, 0, 0.035, 0, { r: 0.01 });
  k.box(W, KY - 0.1, D - 0.1, body, 0, 0.07 + (KY - 0.1) / 2, -0.05, { r: 0.012 });
  k.box(W - 0.42, KY - 0.32, 0.02, trim, 0, 0.42, zf + 0.0, { r: 0.008 }); k.box(W - 0.5, KY - 0.4, 0.02, body, 0, 0.42, zf + 0.012, { r: 0.008 });
  // keybed and keys
  k.box(W - 0.12, 0.06, 0.26, body, 0, KY - 0.03, zf + 0.08, { r: 0.008 });
  k.box(W - 0.16, 0.025, 0.16, new T.MeshStandardMaterial({ map: keysTex(T), roughness: 0.35 }), 0, KY + 0.012, zf + 0.12, { r: 0 });
  { const n = 52, kw = (W - 0.16) / n, x0 = -(W - 0.16) / 2; for (let i = 0; i < n - 1; i++) if ('ACDFG'.includes('ABCDEFG'[i % 7])) k.box(kw * 0.55, 0.022, 0.095, M.keyB, x0 + (i + 1) * kw, KY + 0.034, zf + 0.085, { r: 0.004, cast: false }); }
  k.box(W - 0.16, 0.012, 0.012, M.felt, 0, KY + 0.03, zf + 0.04, { r: 0 });
  // cheeks either side of the keyboard
  for (const sd of [-1, 1]) k.box(0.07, 0.17, 0.3, body, sd * (W / 2 - 0.035), KY + 0.05, zf + 0.06, { r: 0.02 });
  // upper case and nameboard with the gold serif name
  const UZ = zf - 0.06; k.box(W, H - KY - 0.05, UZ - z0, body, 0, (KY + 0.02 + H - 0.03) / 2, (z0 + UZ) / 2, { r: 0.012 });
  k.box(W - 0.14, 0.12, 0.03, trim, 0, KY + 0.085, UZ + 0.015, { r: 0.008 });
  if (o.label !== null) { const nt = nameTex(T, o.label || 'STEINWAY', black ? '#16141c' : '#55622a'); const nm = k.mesh(new T.PlaneGeometry(0.72, 0.1125), new T.MeshStandardMaterial({ map: nt, roughness: 0.4, emissive: '#ffffff', emissiveMap: nt, emissiveIntensity: 0.18 }), 0, KY + 0.088, UZ + 0.032, { ink: 'none', cast: false }); nm.userData.inkClass = 'hidden'; }
  // music desk and top
  k.box(W - 0.5, 0.2, 0.025, trim, 0, KY + 0.3, UZ + 0.02, { r: 0.006, rot: [-0.18, 0, 0] });
  k.box(W + 0.04, 0.04, UZ - z0 + 0.04, trim, 0, H, (z0 + UZ) / 2, { r: 0.012 });
  if (!black) for (const sd of [-1, 1]) { k.box(0.03, 0.035, 0.3, M.iron, sd * (W / 2 + 0.05), KY - 0.16, -0.05, { r: 0.008 }); for (const zz of [-0.17, 0.07]) k.box(0.05, 0.03, 0.03, M.iron, sd * (W / 2 + 0.025), KY - 0.16, zz, { r: 0.006 }); }
  else { k.box(W - 0.3, 0.025, 0.02, M.brass, 0, 0.1, zf + 0.02, { r: 0.006 }); for (const sd of [-1, 1]) k.cyl(0.035, 0.035, 0.03, M.brass, sd * (W / 2 - 0.1), 0.02, 0.15, { seg: 12 }); }
  g.userData = { W, H, D, KY, keys: new T.Vector3(0, KY + 0.03, zf + 0.12), lock: new T.Vector3(0, KY + 0.05, UZ + 0.06), front: zf + 0.2, top: new T.Vector3(0, H, (z0 + UZ) / 2) };
  return g; }
// the G.I. piano: agent A's war.js armyPiano (same model as the camp's) with this module's userData names added
export function giPiano(T) { if (!WAR.armyPiano) return upright(T, { color: 'olive' }); const p = WAR.armyPiano(T, {}), U = p.userData, sz = U.size || { w: 1.37, h: 1.02, d: 0.6 };
  U.W = sz.w; U.H = sz.h; U.D = sz.d; U.KY = U.keyY; U.keys = new T.Vector3(0, U.keyY, U.keyZ - 0.06); U.front = U.keyZ; U.top = new T.Vector3(0, sz.h, 0); U.lock = new T.Vector3(0, U.keyY + 0.04, U.keyZ - 0.12); return p; }

// ---------------------------------------------------------------- textures -----------------------------------------
function mapTex(T) { return cache(T, 'map', () => K.paint(T, 1024, 640, (x, hx, w, h) => { const r = K.rng(61); x.fillStyle = '#7cc4e8'; x.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, ['rgb(100,180,226)', 'rgb(140,206,240)'], 0.1, 0.2, 30, 120);
  x.strokeStyle = 'rgba(40,90,140,.35)'; x.lineWidth = 2; for (let u = 0; u < w; u += 80) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 80) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
  const isl = (cx, cy, s, n = 9) => { x.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = s * (0.7 + 0.5 * r()); x.lineTo(cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = '#e8d08a'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 4; x.stroke();
    x.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = s * (0.45 + 0.3 * r()); x.lineTo(cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr); } x.closePath(); x.fillStyle = '#5aa84a'; x.fill(); };
  isl(180, 160, 70, 12); isl(760, 120, 50); isl(560, 420, 90, 14); isl(860, 480, 40); isl(300, 470, 34); isl(420, 250, 26); isl(650, 270, 22); isl(120, 520, 30);
  x.strokeStyle = '#d8261c'; x.lineWidth = 9; x.setLineDash([22, 14]); x.beginPath(); x.moveTo(170, 200); x.quadraticCurveTo(380, 120, 540, 380); x.stroke(); x.beginPath(); x.moveTo(760, 160); x.quadraticCurveTo(720, 360, 600, 400); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#d8261c'; for (const [a, b] of [[540, 380], [600, 400]]) { x.beginPath(); x.arc(a, b, 14, 0, TAU); x.fill(); }
  x.fillStyle = '#17121c'; x.font = '800 40px Poppins, sans-serif'; x.fillText('PACIFIC', 380, 590);
  x.strokeStyle = '#8a6a3a'; x.lineWidth = 16; x.strokeRect(0, 0, w, h); }, { strength: 0.8 })); }
function brickTex(T, base = '#b4533c') { return cache(T, 'brick' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7), rows = 16, ch = h / rows, bw = w / 6;
  x.fillStyle = '#d8ccb4'; x.fillRect(0, 0, w, h); hx.fillStyle = '#383838'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const u = i * bw + (j % 2) * bw / 2, v = j * ch, c = K.jitter(base, 0.86 + r() * 0.24, (r() - 0.5) * 10);
    x.fillStyle = c; x.fillRect(u + 3, v + 3, bw - 6, ch - 6); x.fillStyle = 'rgba(255,220,190,.18)'; x.fillRect(u + 3, v + 3, bw - 6, 4); hx.fillStyle = `rgb(${190 + r() * 40},0,0)`; hx.fillRect(u + 4, v + 4, bw - 8, ch - 8); }
  K.blotch(x, w, h, r, 20, [sh(base, 0.75)], 0.05, 0.1, 30, 120); }, { strength: 2.0 })); }
function cityTex(T) { return cache(T, 'city', () => canvasTex(T, 512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa8f0'); g.addColorStop(0.55, '#a8d8fa'); g.addColorStop(1, '#f6e8c8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = K.rng(77); x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const u = r() * w, v = 100 + r() * 300; for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(u + j * 30, v + (j % 2) * 8, 40, 22, 0, 0, TAU); x.fill(); } }
  const cols = ['#c86a4a', '#b8584a', '#d89a6a', '#a8705a', '#c8a888', '#9a8a8a'];
  for (let i = 0; i < 9; i++) { const bw = 60 + r() * 70, bx = i * 60 - 20 + r() * 20, top = 380 + r() * 300; x.fillStyle = cols[i % cols.length]; x.fillRect(bx, top, bw, h - top); x.strokeStyle = 'rgba(40,30,40,.5)'; x.lineWidth = 3; x.strokeRect(bx, top, bw, h - top);
    x.fillStyle = 'rgba(250,240,200,.75)'; for (let v = top + 20; v < h - 30; v += 34) for (let u = bx + 10; u < bx + bw - 14; u += 20) x.fillRect(u, v, 9, 16);
    if (i % 3 === 1) { const tx = bx + bw * 0.5, ty = top - 70; x.fillStyle = '#8a5a3a'; x.fillRect(tx - 22, ty, 44, 50); x.beginPath(); x.moveTo(tx - 26, ty); x.lineTo(tx, ty - 30); x.lineTo(tx + 26, ty); x.fill(); x.fillStyle = '#5a3a2a'; for (const s of [-16, 16]) x.fillRect(tx + s - 2, ty + 50, 4, 22); } } })); }
function blueprintTex(T) { return cache(T, 'bp', () => canvasTex(T, 768, 1024, (x, w, h) => { x.fillStyle = '#2a5ab8'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2; for (let u = 0; u < w; u += 48) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 48) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
  x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.strokeRect(150, 300, 470, 420); x.strokeRect(150, 520, 470, 46); x.strokeRect(190, 340, 390, 160);
  x.lineWidth = 4; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(210 + i * 30, 350); x.lineTo(240 + i * 30, 490); x.stroke(); }
  x.setLineDash([12, 10]); x.beginPath(); x.moveTo(150, 770); x.lineTo(620, 770); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#ffffff'; x.font = '800 54px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('UPRIGHT PIANO', w / 2, 200); x.font = '600 34px Poppins, sans-serif'; x.fillText('MODEL 1942', w / 2, 250); x.fillText('58 IN', w / 2, 820);
  x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.strokeRect(20, 20, w - 40, h - 40); })); }
function bannedTex(T) { return cache(T, 'banned', () => canvasTex(T, 1024, 400, (x, w, h) => { x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.rotate(-0.08);
  x.strokeStyle = '#e0201c'; x.lineWidth = 34; x.beginPath(); x.roundRect(-460, -150, 920, 300, 40); x.stroke(); x.lineWidth = 10; x.beginPath(); x.roundRect(-420, -112, 840, 224, 26); x.stroke();
  x.fillStyle = '#e0201c'; x.font = '800 210px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BANNED', 0, 12); x.restore();
  const r = K.rng(5); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 7, 0, TAU); x.fill(); } })); }
// a little Ricks-style figure painted in 2D (white oval head, dot eyes, bean body) for photos and bubbles
function tinyFig(x, cx, cy, s, body, o = {}) { x.lineWidth = Math.max(2, s * 0.06); x.strokeStyle = INKC;
  x.fillStyle = body; x.beginPath(); x.ellipse(cx, cy + s * 1.05, s * 0.55, s * 0.75, 0, 0, TAU); x.fill(); x.stroke();
  if (o.apron) { x.fillStyle = '#f6f2e6'; x.beginPath(); x.roundRect(cx - s * 0.3, cy + s * 0.75, s * 0.6, s * 0.85, s * 0.1); x.fill(); x.stroke(); }
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy, s * 0.62, s * 0.56, 0, 0, TAU); x.fill(); x.stroke();
  if (o.hair) { x.fillStyle = o.hair; x.beginPath(); x.ellipse(cx, cy - s * 0.32, s * 0.6, s * 0.3, 0, Math.PI, TAU); x.fill(); x.stroke(); if (o.bun) { x.beginPath(); x.arc(cx, cy - s * 0.66, s * 0.2, 0, TAU); x.fill(); x.stroke(); } }
  x.fillStyle = INKC; for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(cx + sx * s * 0.18, cy - s * 0.02, s * 0.055, s * 0.075, 0, 0, TAU); x.fill(); }
  x.beginPath(); if (o.sing) { x.ellipse(cx, cy + s * 0.25, s * 0.12, s * 0.14, 0, 0, TAU); x.fillStyle = '#8a2030'; x.fill(); x.stroke(); } else { x.arc(cx, cy + s * 0.14, s * 0.16, 0.2, Math.PI - 0.2); x.stroke(); } }
function photoTex(T) { return cache(T, 'photo', () => canvasTex(T, 512, 400, (x, w, h) => { x.fillStyle = '#f6f0e0'; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 30, 0, h - 30); g.addColorStop(0, '#8ec8f0'); g.addColorStop(0.6, '#d8eef8'); g.addColorStop(0.61, '#7ac25a'); g.addColorStop(1, '#5aa84a'); x.fillStyle = g; x.fillRect(28, 28, w - 56, h - 70);
  x.lineWidth = 5; x.strokeStyle = INKC; x.fillStyle = '#f4f0e6'; x.fillRect(250, 120, 200, 150); x.strokeRect(250, 120, 200, 150); x.fillStyle = '#c83a2a'; x.beginPath(); x.moveTo(236, 124); x.lineTo(350, 50); x.lineTo(464, 124); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#5ab0e8'; for (const u of [275, 395]) { x.fillRect(u, 150, 34, 34); x.strokeRect(u, 150, 34, 34); } x.fillStyle = '#7a4a2a'; x.fillRect(335, 200, 32, 70); x.strokeRect(335, 200, 32, 70);
  x.fillStyle = '#f8f8f8'; for (let u = 240; u < 470; u += 22) { x.fillRect(u, 255, 10, 30); }
  tinyFig(x, 150, 200, 54, '#d8506a', { hair: '#7a3a22', bun: true, apron: true });
  x.strokeStyle = 'rgba(120,100,60,.4)'; x.lineWidth = 3; x.strokeRect(28, 28, w - 56, h - 70); })); }
function bubbleTex(T) { return cache(T, 'bubble', () => canvasTex(T, 900, 900, (x, w, h) => { const cx = 520, cy = 360;
  // three trailing puffs to the lower left, then the cloud
  x.lineWidth = 12; x.strokeStyle = INKC; x.fillStyle = '#ffffff';
  for (const [a, b, r] of [[90, 840, 22], [150, 760, 34], [230, 660, 50]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.stroke(); }
  x.beginPath(); for (let i = 0; i < 12; i++) { const a0 = i / 12 * TAU, a1 = (i + 1) / 12 * TAU, rx = 360, ry = 300; const px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry, qx = cx + Math.cos(a1) * rx, qy = cy + Math.sin(a1) * ry, mx = cx + Math.cos((a0 + a1) / 2) * rx * 1.18, my = cy + Math.sin((a0 + a1) / 2) * ry * 1.18;
    if (!i) x.moveTo(px, py); x.quadraticCurveTo(mx, my, qx, qy); } x.closePath(); x.fill(); x.stroke();
  // inside: a warm living room, a family round an upright piano, singing
  x.save(); x.beginPath(); x.ellipse(cx, cy, 330, 270, 0, 0, TAU); x.clip();
  const g = x.createLinearGradient(0, 100, 0, 640); g.addColorStop(0, '#f6c86a'); g.addColorStop(1, '#e8945a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c8603a'; x.fillRect(0, 520, w, 200); x.lineWidth = 6; x.strokeStyle = INKC;
  // (big shapes so it reads at phone size when the bubble is about a third of the frame) a window, then the family standing
  // behind an upright piano, heads above it, all singing toward us; mum at the keys in front left
  x.fillStyle = '#f6eedc'; x.fillRect(300, 120, 150, 120); x.strokeRect(300, 120, 150, 120); x.fillStyle = '#8ec8f0'; x.fillRect(314, 134, 122, 92); x.fillStyle = '#f6eedc'; x.fillRect(371, 134, 8, 92);
  x.fillStyle = '#ffe8a0'; x.beginPath(); x.moveTo(690, 110); x.lineTo(740, 110); x.lineTo(760, 170); x.lineTo(670, 170); x.closePath(); x.fill(); x.stroke();
  tinyFig(x, 330, 300, 74, '#3a6ab8', { hair: '#4a3a2a', sing: true });      // dad
  tinyFig(x, 470, 270, 70, '#f2b83a', { hair: '#c87a3a', sing: true });      // big sister
  tinyFig(x, 615, 280, 72, '#3a9a5a', { hair: '#b8b8b8', sing: true });      // grandad
  tinyFig(x, 750, 320, 62, '#c84a8a', { hair: '#2a2228', sing: true });      // little brother
  // the piano (dark wood), wide, across the lower middle
  x.fillStyle = '#6a3a1e'; x.fillRect(300, 380, 420, 190); x.strokeRect(300, 380, 420, 190); x.fillStyle = '#4a2410'; x.fillRect(285, 366, 450, 26); x.strokeRect(285, 366, 450, 26);
  x.fillStyle = '#f6eedc'; x.fillRect(450, 396, 120, 52); x.strokeRect(450, 396, 120, 52);
  x.fillStyle = '#ffffff'; x.fillRect(312, 462, 396, 40); x.strokeRect(312, 462, 396, 40); x.fillStyle = INKC; for (let i = 0; i < 20; i++) if (i % 7 !== 2 && i % 7 !== 6) x.fillRect(326 + i * 19.5, 462, 9, 24);
  tinyFig(x, 230, 430, 70, '#d8506a', { hair: '#7a3a22', bun: true, sing: true });      // mum at the keys, front left
  // music notes
  x.fillStyle = INKC; for (const [a, b] of [[400, 170], [560, 150], [700, 230], [230, 270]]) { x.beginPath(); x.ellipse(a, b, 20, 15, -0.4, 0, TAU); x.fill(); x.fillRect(a + 15, b - 72, 7, 72); x.fillRect(a + 15, b - 72, 30, 12); }
  x.restore(); x.lineWidth = 12; x.strokeStyle = INKC; x.beginPath(); x.ellipse(cx, cy, 330, 270, 0, 0, TAU); x.stroke(); })); }
function bugTex(T, kind) { return cache(T, 'bug' + kind, () => canvasTex(T, 256, 256, (x, w, h) => { x.translate(128, 128); x.lineWidth = 9; x.strokeStyle = INKC;
  for (const sd of [-1, 1]) for (const a of [-0.5, 0, 0.5]) { x.beginPath(); x.moveTo(sd * 30, a * 60); x.quadraticCurveTo(sd * 70, a * 80, sd * 90, a * 110 + 20); x.stroke(); }
  x.fillStyle = kind ? '#3a2a5a' : '#6a3a1e'; x.beginPath(); x.ellipse(0, 10, 46, 64, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -50); x.lineTo(0, 72); x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, -60, 34, 26, 0, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = INKC; for (const sd of [-1, 1]) { x.beginPath(); x.arc(sd * 12, -62, 7, 0, TAU); x.fill(); }
  x.beginPath(); x.arc(0, -46, 10, 0.2, Math.PI - 0.2, true); x.stroke();
  for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 10, -84); x.quadraticCurveTo(sd * 30, -120, sd * 50, -112); x.stroke(); } })); }
function mistTex(T) { return cache(T, 'mist', () => canvasTex(T, 256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 120); g.addColorStop(0, 'rgba(240,255,240,.9)'); g.addColorStop(1, 'rgba(240,255,240,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(255,255,255,.9)'; const r = K.rng(3); for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(128 + (r() - 0.5) * 160, 128 + (r() - 0.5) * 160, 3 + r() * 4, 0, TAU); x.fill(); } })); }

// ---------------------------------------------------------------- small props --------------------------------------
export function modelPlane(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g);
  k.cyl(0.028, 0.02, 0.3, M.olive, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 14 }); k.sph(0.028, M.olive, 0.15, 0, 0, { s: [1.2, 1, 1] });
  k.box(0.07, 0.008, 0.38, M.olive, 0.02, -0.005, 0, { r: 0.003 }); k.box(0.05, 0.006, 0.14, M.olive, -0.14, 0.01, 0, { r: 0.002 }); k.box(0.05, 0.06, 0.006, M.olive, -0.14, 0.035, 0, { r: 0.002 });
  for (const sd of [-1, 1]) { k.cyl(0.014, 0.012, 0.07, M.oliveD, 0.06, -0.008, sd * 0.09, { rot: [0, 0, Math.PI / 2], seg: 10 }); k.box(0.004, 0.06, 0.008, M.iron, 0.097, -0.008, sd * 0.09, { r: 0 }); }
  k.box(0.012, 0.012, 0.012, M.white, 0.03, 0.006, 0.12, { r: 0 }); k.box(0.012, 0.012, 0.012, M.white, 0.03, 0.006, -0.12, { r: 0 });
  noCheck(g); return g; }
export function modelPiano(T) { const p = giPiano(T); p.scale.setScalar(0.13); const g = new T.Group(); g.add(p); noCheck(g); return g; }
export function sprayer(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g);
  k.cyl(0.07, 0.07, 0.22, M.red, 0.17, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 18 }); k.cyl(0.072, 0.072, 0.02, M.chrome, 0.06, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 18 }); k.cyl(0.072, 0.072, 0.02, M.chrome, 0.28, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 18 });
  k.cyl(0.03, 0.03, 0.3, M.chrome, -0.1, 0.02, 0, { rot: [0, 0, Math.PI / 2], seg: 12 }); k.cyl(0.012, 0.012, 0.08, M.iron, 0.31, 0.06, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); k.cyl(0.02, 0.008, 0.05, M.brass, 0.36, 0.06, 0, { rot: [0, 0, -Math.PI / 2], seg: 10 });
  const handle = new T.Group(); g.add(handle); k.box(0.03, 0.1, 0.03, M.woodD, 0, 0, 0, { p: handle, r: 0.01 }); k.cyl(0.008, 0.008, 0.16, M.chrome, 0.08, 0, 0, { p: handle, rot: [0, 0, Math.PI / 2] });
  g.userData = { nozzle: new T.Vector3(0.39, 0.06, 0), handle }; noCheck(g); return g; }
export function bugs(T, o = {}) { const g = new T.Group(), n = o.n ?? 7, r = K.rng(o.seed ?? 9), B = [];
  for (let i = 0; i < n; i++) { const s = spriteOf(T, bugTex(T, i % 2), o.h ?? 0.16); s.material = s.material.clone(); B.push({ s, a: r() * TAU, d: 1.2 + r() * 1.4, ph: r() * 6, off: new T.Vector3((r() - 0.5) * 0.8, (r() - 0.5) * 0.5, 0.05) }); g.add(s); }
  g.userData.update = (t, k, at) => { for (const b of B) { const kk = clamp(k * 1.2 - b.ph * 0.02); b.s.position.copy(at).add(b.off).add(new T.Vector3(Math.cos(b.a) * b.d * kk, Math.sin(b.a) * b.d * 0.5 * kk + 0.05 * Math.sin(t * 25 + b.ph), 0.1));
    b.s.material.rotation = Math.cos(b.a) > 0 ? -Math.PI / 2 + 0.25 * Math.sin(t * 30 + b.ph) : Math.PI / 2 + 0.25 * Math.sin(t * 30 + b.ph); b.s.material.opacity = 1 - sstep(0.75, 1, k); b.s.visible = k < 1; } };
  return g; }
// water thrown from a bucket in geometry: a chain of glossy blobs along an arc, a crown burst on the target and beads
// that run down its face. update(k, from, to): k 0..0.55 flight, 0.55..1 burst and beads (pure function of k)
export function splash(T) { const M = mats(T), g = new T.Group(); g.name = 'splash'; const blobs = [], drops = [], beads = [], r = K.rng(17);
  const sg = new T.SphereGeometry(1, 16, 12); for (let i = 0; i < 16; i++) { const m = new T.Mesh(sg, M.water); m.castShadow = false; g.add(m); blobs.push({ m, lag: i / 16 * 0.22, s: 0.07 + 0.06 * Math.sin(i / 15 * Math.PI) }); }
  for (let i = 0; i < 14; i++) { const m = new T.Mesh(sg, M.water); g.add(m); drops.push({ m, a: r() * Math.PI - Math.PI / 2, v: 1.4 + r() * 1.6, up: 1 + r() * 1.6, s: 0.025 + r() * 0.03 }); }
  for (let i = 0; i < 16; i++) { const m = new T.Mesh(sg, M.water); m.scale.set(0.035, 0.045, 0.02); g.add(m); beads.push({ m, x: (r() - 0.5) * 1.1, y: 0.2 + r() * 0.75, v: 0.06 + r() * 0.18 }); }
  const crown = new T.Mesh(new T.CylinderGeometry(1, 0.4, 1, 20, 1, true), M.water); crown.rotation.x = Math.PI / 2; g.add(crown);
  g.traverse(q => { q.userData.noCheck = true; q.userData.keep = true; });
  const P = new T.Vector3(), D = new T.Vector3();
  g.userData.update = (k, from, to, face = new T.Vector3(0, 0, 1)) => { const fk = clamp(k / 0.55);
    for (const b of blobs) { const u = clamp(fk * 1.25 - b.lag); b.m.visible = u > 0 && u < 1 && k < 0.6; if (!b.m.visible) continue; P.copy(from).lerp(to, u); P.y += Math.sin(u * Math.PI) * 0.55; b.m.position.copy(P); const st = 1 + u * 0.6; b.m.scale.set(b.s * st * 1.4, b.s * st, b.s * st); }
    const bk = clamp((k - 0.55) / 0.3); crown.visible = bk > 0 && bk < 1; if (crown.visible) { crown.position.copy(to).addScaledVector(face, 0.05); crown.lookAt(D.copy(crown.position).add(face)); crown.rotateX(Math.PI / 2); const s = 0.15 + bk * 0.7; crown.scale.set(s, 0.25 * (1 - bk) + 0.05, s); }
    for (const d of drops) { const u = clamp((k - 0.55) / 0.4); d.m.visible = u > 0 && u < 1; if (!d.m.visible) continue; const tt = u * 0.6; d.m.position.copy(to).add(new T.Vector3(Math.sin(d.a) * d.v * tt, d.up * tt - 4.9 * tt * tt, Math.cos(d.a) * 0.6 * tt + 0.1)); d.m.scale.setScalar(d.s * (1 - u * 0.4)); }
    for (const b of beads) { const u = clamp((k - 0.6) / 0.4); b.m.visible = u > 0; if (!b.m.visible) continue; b.m.position.copy(to).add(new T.Vector3(b.x, b.y - 0.55 - b.v * u * 1.6, 0.0)).addScaledVector(face, 0.03); } };
  return g; }
export function gliderWing(T) { const M = mats(T), g = new T.Group(); g.name = 'gliderWing'; const k = makeKit(T, g), L = 6, c0 = 1.35, c1 = 0.7;
  const chord = (x) => lerp(c0, c1, Math.abs(x) / (L / 2));
  const fabric = new T.MeshStandardMaterial({ color: '#e8c070', roughness: 0.7, side: T.DoubleSide });
  for (const zz of [0.32, -0.12]) k.box(L, 0.07, 0.06, M.woodL, 0, 0, zz, { r: 0.01 });
  k.cyl(0.05, 0.05, L, M.woodL, 0, 0, 0.5, { rot: [0, 0, Math.PI / 2], seg: 10 });
  for (let i = 0; i <= 14; i++) { const x = -L / 2 + i * L / 14, c = chord(x); const sh2 = new T.Shape(); sh2.moveTo(0, 0); sh2.bezierCurveTo(0.02, 0.08, 0.25 * c, 0.1, c, 0.0); sh2.bezierCurveTo(0.25 * c, -0.03, 0.02, -0.04, 0, 0);
    const m = k.ext(sh2, 0.055, M.woodL, x, 0, 0.55, { bevel: 0.006 }); m.rotation.set(0, Math.PI / 2, 0); m.scale.set(1, 1.6, 1); }
  k.box(L * 0.96, 0.03, 0.06, M.woodL, 0, 0, 0.55 - c1 - 0.05, { r: 0.008 });
  // the inboard half skinned in doped fabric (top surface)
  const sk = new T.Mesh(new T.PlaneGeometry(L * 0.55, 1.05, 8, 1), fabric); sk.rotation.x = -Math.PI / 2; sk.position.set(-L * 0.225, 0.075, -0.05); sk.castShadow = true; g.add(sk);
  k.box(L * 0.55, 0.012, 0.16, M.woodL, -L * 0.225, 0.06, 0.48, { r: 0.004 });
  g.userData = { L }; return g; }
function coffin(T, k, M, x, y, z, rot, s = 1) { const sh2 = new T.Shape(); const W = 0.56 * s, w0 = 0.36 * s, w1 = 0.28 * s, L = 1.9 * s, sL = 0.5 * s;
  sh2.moveTo(-w1 / 2, 0); sh2.lineTo(w1 / 2, 0); sh2.lineTo(W / 2, L - sL); sh2.lineTo(w0 / 2, L); sh2.lineTo(-w0 / 2, L); sh2.lineTo(-W / 2, L - sL); sh2.closePath();
  const m = k.ext(sh2, 0.42 * s, M.wood, x, y, z, { bevel: 0.012 }); m.rotation.set(...rot);
  const lid = new T.Shape(); const e = 0.05 * s; lid.moveTo(-w1 / 2 + e, e); lid.lineTo(w1 / 2 - e, e); lid.lineTo(W / 2 - e, L - sL); lid.lineTo(w0 / 2 - e, L - e); lid.lineTo(-w0 / 2 + e, L - e); lid.lineTo(-W / 2 + e, L - sL); lid.closePath();
  const l = k.ext(lid, 0.03, M.woodD, 0, 0, 0.22 * s, { bevel: 0.008, p: m }); return m; }
export function coffinStack(T) { const M = mats(T), g = new T.Group(); g.name = 'coffins'; const k = makeKit(T, g);
  for (let i = 0; i < 4; i++) coffin(T, k, M, (i % 2) * 0.06 - 0.03, 0.21 + i * 0.44, 0.95 - (i % 2) * 0.06, [-Math.PI / 2, 0, 0], 1);
  coffin(T, k, M, -0.85, 0.02, -0.35, [0, 0.25, 0], 1); coffin(T, k, M, 0.95, 0.02, -0.4, [0, -0.2, 0], 1);
  return g; }
export function stamp(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g);
  k.box(0.36, 0.04, 0.16, M.red, 0, 0.02, 0, { r: 0.008 }); k.box(0.38, 0.08, 0.18, M.woodD, 0, 0.08, 0, { r: 0.015 }); k.cyl(0.03, 0.04, 0.16, M.woodL, 0, 0.2, 0, { seg: 12 }); k.sph(0.07, M.woodL, 0, 0.31, 0, { s: [1, 0.8, 1] });
  noCheck(g); return g; }
export function imprint(T) { const m = new T.Mesh(new T.PlaneGeometry(1, 0.39), new T.MeshBasicMaterial({ map: bannedTex(T), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; const g = new T.Group(); g.add(m); hidden(g); g.userData.base = g.scale.clone(); return g; }
export function padlock(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g);
  k.box(0.2, 0.17, 0.08, M.brass, 0, 0, 0, { r: 0.03 }); k.cyl(0.018, 0.018, 0.02, M.iron, 0, -0.03, 0.045, { rot: [Math.PI / 2, 0, 0], seg: 10 });
  const sk = new T.Group(); g.add(sk); const ring = new T.Mesh(new T.TorusGeometry(0.065, 0.017, 10, 24, Math.PI), M.steel); ring.position.y = 0.085; sk.add(ring); for (const sd of [-1, 1]) { const b = new T.Mesh(new T.CylinderGeometry(0.017, 0.017, 0.05, 10), M.steel); b.position.set(sd * 0.065, 0.06, 0); sk.add(b); }
  sk.traverse(q => { if (q.isMesh) q.castShadow = true; });
  // a chain of links running out either side
  for (let i = 0; i < 12; i++) { const sd = i < 6 ? -1 : 1, j = i % 6; const l = new T.Mesh(new T.TorusGeometry(0.035, 0.011, 8, 14), M.steel); l.position.set(sd * (0.07 + j * 0.055), 0.15 - j * 0.006, 0); l.rotation.set(0, j % 2 ? Math.PI / 2 : 0, Math.PI / 2); l.castShadow = true; g.add(l); }
  g.userData.setShut = (k2) => { sk.position.y = 0.06 * (1 - k2); sk.rotation.y = (1 - k2) * 0.9; };
  noCheck(g); return g; }
export function photo(T) { const M = mats(T), g = new T.Group(), k = makeKit(T, g); k.box(0.24, 0.19, 0.012, M.woodD, 0, 0, 0, { r: 0.004 });
  const p = k.mesh(new T.PlaneGeometry(0.21, 0.165), new T.MeshStandardMaterial({ map: photoTex(T), roughness: 0.5, emissive: '#ffffff', emissiveMap: photoTex(T), emissiveIntensity: 0.25 }), 0, 0, 0.008, { ink: 'none', cast: false }); p.userData.inkClass = 'hidden';
  noCheck(g); return g; }
export function thoughtBubble(T, o = {}) { return spriteOf(T, bubbleTex(T), o.h ?? 1, 1, { center: [0.1, 0.05] }); }
export function scrapHeap(T, o = {}) { const M = mats(T), g = new T.Group(), k = makeKit(T, g), r = K.rng(o.seed ?? 4);
  const metals = [M.steel, M.chrome, M.iron, M.brass, new T.MeshStandardMaterial({ color: '#c8402a', roughness: 0.4, metalness: 0.3 }), new T.MeshStandardMaterial({ color: '#3a6ac8', roughness: 0.4, metalness: 0.3 })];
  for (let i = 0; i < 22; i++) { const a = r() * TAU, d = Math.pow(r(), 0.7) * 0.45, y = 0.06 + (0.45 - d) * 0.6 * r(), m = metals[i % metals.length], x = Math.cos(a) * d, z = Math.sin(a) * d * 0.7, kind = i % 4;
    const rot = [r() * 1.2 - 0.6, r() * TAU, r() * 1.2 - 0.6];
    if (kind === 0) { const p = k.lathe([[0.001, 0], [0.12, 0], [0.13, 0.05], [0.125, 0.05], [0.115, 0.008], [0.001, 0.008]], m, x, y, z, { rot, seg: 20 }); k.box(0.2, 0.02, 0.03, M.black, 0.12, 0.03, 0, { p, r: 0.008 }); }
    else if (kind === 1) k.cyl(0.08, 0.075, 0.13, m, x, y, z, { rot, seg: 16 });
    else if (kind === 2) { const p = k.sph(0.09, m, x, y, z, { s: [1, 0.85, 1], rot }); k.cyl(0.015, 0.025, 0.09, m, 0.09, 0.03, 0, { p, rot: [0, 0, -0.9], seg: 8 }); }
    else k.cyl(0.04, 0.04, 0.1, m, x, y, z, { rot, seg: 12 }); }
  return g; }

// ---------------------------------------------------------------- characters ---------------------------------------
export const general = (T, makeSticky, o = {}) => makeSticky(T, { seed: o.seed ?? 51, hat: 'kepi', hatC: '#6c6a3c', trimC: '#e8c050', costume: { base: '#6f6a3e', coat: '#5f6034', buttons: '#e8c050', belt: '#5a3a22', trousers: '#6a6440', seed: 51 }, legC: '#4a4630', boots: '#2a2220' });
export const worker = (T, makeSticky, o = {}) => makeSticky(T, { seed: o.seed ?? 61, hat: 'flatcap', hatC: o.cap || '#5a6a8a', costume: { base: o.shirt || '#4a7ac8', apron: o.apron || '#c8a070', trousers: '#4a4050', seed: o.seed ?? 61 }, legC: '#3a3040' });
export const boss = (T, makeSticky, o = {}) => makeSticky(T, { seed: o.seed ?? 71, hat: 'none', hair: '#c8c4c0', hairStyle: 'side', costume: { base: '#f4f0e6', vest: '#7a3a2a', buttons: '#e8c050', trousers: '#3a3040', seed: 71 }, legC: '#3a3040' });
export const official = (T, makeSticky, o = {}) => makeSticky(T, { seed: o.seed ?? 81, hat: 'homburg', costume: { base: '#f4f0e6', coat: '#4a4a58', lapels: '#3a3a46', cravat: '#c8302a', trousers: '#4a4a58', seed: 81 }, legC: '#3a3a46' });
export const mum = (T, makeSticky, o = {}) => makeSticky(T, { seed: o.seed ?? 91, hat: 'none', hair: '#8a3a22', hairStyle: 'bun', costume: { base: '#e8607a', apron: '#f6f2e6', seed: 91 }, legC: '#6a4a50', shoe: '#7a2a2a' });

// ---------------------------------------------------------------- jungle surround -----------------------------------
function jungleRing(T, root, k, M, o = {}) { const r = K.rng(o.seed ?? 3), cx = o.cx ?? 0, cz = o.cz ?? 0;
  const gt = K.paint(T, 512, 512, (x, hx, w, h) => { const q = K.rng(9); x.fillStyle = '#5aa83a'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, q, 60, ['rgb(120,90,50)', 'rgb(70,150,50)', 'rgb(110,190,60)'], 0.2, 0.4, 20, 90);
    for (let i = 0; i < 1400; i++) { const u = q() * w, v = q() * h; x.strokeStyle = q() < 0.5 ? 'rgba(40,110,40,.5)' : 'rgba(150,210,80,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(u, v); x.lineTo(u + (q() - 0.5) * 6, v - 8 - q() * 8); x.stroke(); hx.strokeStyle = '#bbb'; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u, v - 8); hx.stroke(); } }, { strength: 1.4 });
  gt.map.wrapS = gt.map.wrapT = gt.normalMap.wrapS = gt.normalMap.wrapT = T.RepeatWrapping; gt.map.repeat.set(30, 30); gt.normalMap.repeat.set(30, 30);
  const ground = k.mesh(new T.CircleGeometry(90, 48), new T.MeshStandardMaterial({ map: gt.map, normalMap: gt.normalMap, roughness: 0.9 }), cx, 0, cz, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false }); ground.userData.inkClass = 'silhouette';
  // muddy paths (wet, glossy)
  const mudT = K.sandTex(T, { base: '#8a5a32', seed: 6 }), mudM = new T.MeshStandardMaterial({ map: mudT.map, normalMap: mudT.normalMap, roughness: 0.3 });
  for (const [x, z, sx, sz, ry] of o.mud || []) { const m = k.mesh(new T.CircleGeometry(1, 28), mudM, cx + x, 0.012, cz + z, { ink: 'none', cast: false }); m.rotation.set(-Math.PI / 2, 0, ry); m.scale.set(sx, sz, 1); m.userData.inkClass = 'hidden'; }
  // palms and jungle trees behind, bushes in a ring
  for (let i = 0; i < (o.palms ?? 12); i++) { const a = (o.a0 ?? Math.PI * 0.8) + i / (o.palms ?? 12) * (o.arc ?? Math.PI * 1.4), d = (o.r0 ?? 11) + r() * 10; const p = N.palm(T, { seed: i + 3, height: 7 + r() * 5, lean: 0.1 + r() * 0.25, lod: d < 16 ? 'high' : 'low' });
    p.position.set(cx + Math.sin(a) * d, 0, cz + Math.cos(a) * d); p.rotation.y = r() * TAU; root.add(p); }
  const bush = (x, y, z, s) => { const m = k.mesh(new T.IcosahedronGeometry(s, 1), M.leaf, x, y, z, { ink: 'none' }); m.scale.set(1.2, 0.8, 1); m.rotation.y = r() * TAU; };
  for (let i = 0; i < (o.bushes ?? 40); i++) { const a = (o.a0 ?? Math.PI * 0.8) + r() * (o.arc ?? Math.PI * 1.4), d = (o.r0 ?? 11) - 2 + r() * 12, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; bush(x, 0.3, z, 0.6 + r() * 0.8); }
  for (let i = 0; i < 26; i++) { const a = (o.a0 ?? Math.PI * 0.8) + i / 26 * (o.arc ?? Math.PI * 1.4), d = 26 + r() * 8, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; const h = 6 + r() * 6;
    k.cyl(0.25, 0.35, h, new T.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.9 }), x, h / 2, z, { seg: 8 }); for (let j = 0; j < 3; j++) bush(x + (r() - 0.5) * 3, h + r() * 2, z + (r() - 0.5) * 3, 2 + r() * 1.5); }
  return ground; }

// ---------------------------------------------------------------- HQ tent + scale (outdoor) -------------------------
export function hqTent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'hqTent'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  jungleRing(T, root, k, M, { seed: 5, mud: [[0, 3.5, 3, 1.6, 0.2], [9, 2, 4, 2, -0.3], [4, 6, 2, 4, 0.6]], a0: Math.PI * 0.55, arc: Math.PI * 1.9, r0: 12, cx: 3 });
  // tent: back wall z = -2.6, side walls x = +-3.2, ridge y = 3.3, open front with a propped fly to z = 2.4
  const TW = 6.4, ZB = -2.6, ZF = 1.6, RY = 3.3, EY = 2.1;
  k.box(TW, EY + 0.2, 0.04, M.canvasO, 0, (EY + 0.2) / 2, ZB, { r: 0, uv: 2 });
  { const sh2 = new T.Shape(); sh2.moveTo(-TW / 2, 0); sh2.lineTo(TW / 2, 0); sh2.lineTo(TW / 2, EY); sh2.lineTo(0, RY); sh2.lineTo(-TW / 2, EY); sh2.closePath(); k.ext(sh2, 0.04, M.canvasO, 0, 0, ZB - 0.02, { bevel: 0, uv: 2 }); }
  for (const sd of [-1, 1]) { k.box(0.04, EY, ZF - ZB, M.canvasO, sd * TW / 2, EY / 2, (ZF + ZB) / 2, { r: 0, uv: 2 }); }
  // roof: two slopes from the ridge to the eaves, the front fly continues out over the poles
  const slope = Math.hypot(TW / 2, RY - EY), ang = Math.atan2(RY - EY, TW / 2);
  for (const sd of [-1, 1]) k.box(slope + 0.2, 0.04, ZF - ZB + 1.0, M.canvasO, sd * TW / 4, (RY + EY) / 2 + 0.03, (ZF + ZB) / 2 + 0.5, { r: 0, rot: [0, 0, -sd * ang], uv: 2 });
  for (const sd of [-1, 1]) { k.cyl(0.05, 0.05, EY + 0.1, M.woodD, sd * (TW / 2 + 0.05), (EY + 0.1) / 2, ZF + 0.95, { seg: 8 }); }
  k.cyl(0.06, 0.06, RY + 0.1, M.woodD, 0, (RY + 0.1) / 2, ZB + 0.08, { seg: 8 }); k.cyl(0.05, 0.05, ZF - ZB + 1.0, M.woodD, 0, RY - 0.05, (ZF + ZB) / 2 + 0.5, { rot: [Math.PI / 2, 0, 0], seg: 8 });
  // floor: duckboards
  k.box(TW - 0.2, 0.06, ZF - ZB - 0.1, M.wood, 0, 0.03, (ZF + ZB) / 2, { r: 0.01, uv: 1.2 });
  // map on the back wall, and a big chalkboard of arrows
  const mt = mapTex(T); k.mesh(new T.PlaneGeometry(2.6, 1.62), new T.MeshStandardMaterial({ map: mt.map, normalMap: mt.normalMap, roughness: 0.8 }), -0.2, 1.75, ZB + 0.04, { ink: 'box', cast: false });
  // the map table (trestle) at the centre
  const TY = 0.86; k.box(2.2, 0.06, 1.0, M.woodD, 0, TY - 0.03, 0, { r: 0.012 }); k.mesh(new T.PlaneGeometry(2.1, 0.92), new T.MeshStandardMaterial({ map: mt.map, roughness: 0.8 }), 0, TY + 0.002, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false });
  for (const sd of [-1, 1]) { k.box(0.06, TY - 0.06, 0.06, M.woodD, sd * 0.95, (TY - 0.06) / 2, 0.4, { r: 0.01, rot: [0, 0, sd * 0.06] }); k.box(0.06, TY - 0.06, 0.06, M.woodD, sd * 0.95, (TY - 0.06) / 2, -0.4, { r: 0.01, rot: [0, 0, sd * 0.06] }); k.box(0.05, 0.05, 0.86, M.woodD, sd * 0.95, 0.3, 0, { r: 0.01 }); }
  for (const [x, z, c] of [[-0.6, 0.1, M.red], [0.2, -0.2, M.red], [0.5, 0.2, M.blue], [-0.2, 0.3, M.yellow]]) { k.cyl(0.006, 0.006, 0.07, M.steel, x, TY + 0.035, z, { seg: 6 }); k.sph(0.022, c, x, TY + 0.075, z); }
  k.cyl(0.05, 0.045, 0.1, M.white, -0.85, TY + 0.05, -0.32, { seg: 14 }); k.cyl(0.08, 0.08, 0.02, M.brass, 0.8, TY + 0.01, -0.3, { seg: 18 });
  // field radio on a crate (right) and ammo crates, a hanging lantern, sandbags outside
  { const c = k.box(0.7, 0.6, 0.5, M.wood, 2.3, 0.3, -1.8, { r: 0.02 }); k.box(0.6, 0.4, 0.35, M.oliveD, 2.3, 0.8, -1.8, { r: 0.02 }); for (let i = 0; i < 3; i++) k.cyl(0.03, 0.03, 0.03, M.black, 2.1 + i * 0.15, 0.85, -1.62, { rot: [Math.PI / 2, 0, 0], seg: 10 }); k.cyl(0.006, 0.006, 1.2, M.iron, 2.5, 1.6, -1.9, { seg: 6 }); }
  { const L = new T.Group(); L.position.set(0, RY - 0.45, 0.2); root.add(L); const lk = makeKit(T, L); lk.cyl(0.08, 0.1, 0.18, M.glass, 0, 0, 0, { seg: 12, cast: false }); lk.cyl(0.11, 0.11, 0.03, M.oliveD, 0, 0.1, 0, { seg: 12 }); lk.cyl(0.11, 0.11, 0.03, M.oliveD, 0, -0.1, 0, { seg: 12 }); lk.sph(0.04, M.lamp, 0, 0, 0, { cast: false }); lk.cyl(0.005, 0.005, 0.4, M.iron, 0, 0.3, 0, { seg: 4 }); keepAll(L); }
  for (let i = 0; i < 2; i++) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) { const sb = k.mesh(new T.SphereGeometry(1, 12, 8), M.sandbag, sd * (TW / 2 + 0.6 + j * 0.62), 0.16 + i * 0.28, ZF + 1.3, { ink: 'none' }); sb.scale.set(0.32, 0.15, 0.22); }
  // the scrap heap on a crate beside the table (left), with a painted sign
  { const c = k.box(0.8, 0.5, 0.6, M.wood, -1.75, 0.25, -0.3, { r: 0.02 }); const hp = scrapHeap(T, {}); hp.position.set(-1.75, 0.5, -0.3); root.add(hp);
    const sg = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8261c'; x.font = '800 110px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SCRAP', w / 2, h / 2 + 6); });
    const sgm = k.mesh(new T.PlaneGeometry(0.7, 0.22), new T.MeshStandardMaterial({ map: sg, roughness: 0.8 }), -1.75, 0.27, 0.005, { ink: 'box', cast: false }); }
  // ---- the balance scale in the clearing at x = 9: a post, a beam, two hanging platforms (left 1.6 m, right 1.9 m wide),
  // and three crate steps to the right of the right platform for people to hop from (o.noSteps: marks only, no boxes)
  const SX = 9, SZ = -0.5, PIV = 3.4, ARM = o.arm ?? 1.85, CH = 2.4;
  const scale = new T.Group(); scale.position.set(SX, 0, SZ); root.add(scale); const sk2 = makeKit(T, scale);
  sk2.box(1.2, 0.2, 0.9, M.woodD, 0, 0.1, 0, { r: 0.03 }); sk2.box(0.24, PIV - 0.2, 0.24, M.woodD, 0, PIV / 2, 0, { r: 0.03 }); sk2.cyl(0.13, 0.13, 0.34, M.brass, 0, PIV, 0, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  sk2.box(0.5, 0.06, 0.4, M.brass, 0, 0.23, 0, { r: 0.01 });
  const beam = new T.Group(); beam.position.set(0, PIV, 0.2); scale.add(beam); const bk = makeKit(T, beam); bk.box(ARM * 2 + 0.24, 0.16, 0.12, M.red, 0, 0, 0, { r: 0.03 }); bk.box(0.12, 0.55, 0.08, M.brass, 0, 0.2, 0.02, { r: 0.02 }); for (const sd of [-1, 1]) bk.sph(0.08, M.brass, sd * ARM, 0, 0);
  const PWs = [1.5, 2.0], PDs = [1.4, 1.8];   // right pan big enough for three GIs about 0.85 m apart
  const pans = [-1, 1].map((sd, i) => { const p = new T.Group(); scale.add(p); const pk = makeKit(T, p), pw = PWs[i], pd = PDs[i]; pk.box(pw, 0.1, pd, M.brass, 0, 0.05, 0, { r: 0.02 }); pk.box(pw - 0.08, 0.02, pd - 0.08, M.wood, 0, 0.105, 0, { r: 0 });
    // four upright rods to a frame above head height, then short chains converge on the beam hook (clear of heads)
    const ty = CH + 0.1, FY = ty - 0.26, hx = pw / 2 - 0.05, hz = pd / 2 - 0.05;
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x0 = cx * hx, z0 = cz * hz; pk.cyl(0.016, 0.016, FY - 0.1, M.iron, x0, (FY + 0.1) / 2, z0, { seg: 6 });
      const len = Math.hypot(x0, ty - FY, z0); const c = pk.cyl(0.012, 0.012, len, M.iron, x0 / 2, (ty + FY) / 2, z0 / 2, { seg: 5 }); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-x0, ty - FY, -z0).normalize()); }
    pk.box(hx * 2 + 0.04, 0.04, 0.04, M.iron, 0, FY, -hz); pk.box(hx * 2 + 0.04, 0.04, 0.04, M.iron, 0, FY, hz); pk.box(0.04, 0.04, hz * 2, M.iron, -hx, FY, 0); pk.box(0.04, 0.04, hz * 2, M.iron, hx, FY, 0);
    keepAll(p); return p; });
  keepAll(beam);
  const steps = []; for (let i = 0; i < 3; i++) { const h = 0.95 - i * 0.32, x = SX + ARM + PWs[1] / 2 + 0.42 + i * 0.66; if (!o.noSteps) { k.box(0.6, h, 0.8, M.wood, x, h / 2, SZ + 0.25, { r: 0.02 }); k.box(0.62, 0.04, 0.82, M.oliveD, x, h - 0.02, SZ + 0.25, { r: 0.01 }); } steps.push(V(x, h, SZ + 0.25)); }
  const piano = giPiano(T); scale.add(piano); keepAll(piano);
  const panAt = (sd, tilt) => V(sd * ARM * Math.cos(tilt), PIV + sd * ARM * Math.sin(tilt) - CH - 0.1, 0.2);   // pan origin (scale-local)
  const pan = (sd, tilt) => panAt(sd, tilt).add(V(SX, 0.11, SZ));
  // flowers, crates and a jeep-free clearing for a crowd at x = 0..3, z = 4
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, op = {}) => { const tilt = op.tilt ?? 0.2; beam.rotation.z = tilt;
    pans.forEach((p, i) => { const sd = i ? 1 : -1; p.position.copy(panAt(sd, tilt)); });
    piano.position.copy(panAt(-1, tilt)).add(V(0, 0.11, 0)); };
  update(0);
  root.userData = { kind: 'hqTent', skipTone: skip, fog: ['#cfe0c8', 30, 260], update, pan, piano, beam,
    marks: { general: V(0, 0, -0.75), table: V(0, TY, 0), scrap: V(-1.75, 0.95, -0.3), scale: V(SX, 0, SZ), steps, crowd: V(1.5, 0, 4.5) },
    cams: { table: { p: V(0, 1.6, 3.6), l: V(0, 1.4, -0.6) }, scale: { p: V(SX, 2.2, 9), l: V(SX, 1.8, SZ) } } };
  return root; }

// ---------------------------------------------------------------- night cot tent (indoor) ---------------------------
export function cotTent(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'cotTent'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = { tone: { lit: [1.7, 1.32, 0.86], shade: [0.26, 0.28, 0.6], lift: [0.012, 0.012, 0.04], term: 0.22, lambert: 0.35, sideK: 0.85, spec: 0.3 }, head: [1, 0.86, 0.68],
    env: { hemi: ['#8a9aff', '#3a2a3a', 0.8], sun: ['#ffc880', 2.4], fill: 0.25, lamps: 1, envI: 0.18, fog: ['#2a2a5a', 30, 160], exp: 1.05 } };
  const sunDir = new T.Vector3(0.75, 0.6, 0.45).normalize();
  const W = 5.4, D = 5, RY = 3.6, EY = 2.0;
  k.box(W, 0.06, D, M.wood, 0, -0.03, 0, { r: 0, uv: 1.2, cls: 'silhouette' });
  // A-frame canvas: ridge along x, slopes down to the eaves at z = +-D/2... the camera side (+z) slope is cut away
  const slope = Math.hypot(D / 2, RY - EY), ang = Math.atan2(RY - EY, D / 2);
  k.box(W, 0.04, slope + 0.1, M.canvasK, 0, (RY + EY) / 2, -D / 4, { r: 0, rot: [ang, 0, 0], uv: 2, cls: 'silhouette' });
  k.box(W, EY, 0.04, M.canvasK, 0, EY / 2, -D / 2, { r: 0, uv: 2, cls: 'silhouette' });
  { const sh2 = new T.Shape(); sh2.moveTo(-D / 2, 0); sh2.lineTo(D / 2, 0); sh2.lineTo(D / 2, EY); sh2.lineTo(0, RY); sh2.lineTo(-D / 2, EY); sh2.closePath();
    const hole = new T.Path(); hole.moveTo(-0.6, 0.02); hole.lineTo(0.6, 0.02); hole.lineTo(0.3, 1.9); hole.lineTo(-0.3, 1.9); hole.closePath();
    for (const sd of [-1, 1]) { const s2 = sh2.clone ? sh2 : sh2; if (sd > 0) sh2.holes = [hole]; const m = k.ext(sh2, 0.04, M.canvasK, sd * W / 2, 0, 0, { bevel: 0, uv: 2, cls: 'silhouette' }); m.rotation.y = Math.PI / 2; sh2.holes = []; } }
  // night outside the flap (right wall): deep blue with rain streaks
  { const nt = canvasTex(T, 256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1450'); g.addColorStop(0.7, '#2a3a8a'); g.addColorStop(1, '#1a3a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#0a2a1a'; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(i * 40, 380, 50, 80, 0, 0, TAU); x.fill(); } x.strokeStyle = 'rgba(200,220,255,.45)'; x.lineWidth = 2; const r = K.rng(3); for (let i = 0; i < 90; i++) { const u = r() * w, v = r() * h; x.beginPath(); x.moveTo(u, v); x.lineTo(u - 4, v + 26); x.stroke(); } });
    const nm = k.mesh(new T.PlaneGeometry(1.4, 2.0), new T.MeshBasicMaterial({ map: nt, fog: false }), W / 2 + 0.5, 1.0, 0, { ink: 'none', cast: false }); nm.rotation.y = -Math.PI / 2; hidden(nm); skip.push(nm); }
  k.cyl(0.04, 0.04, W, M.woodD, 0, RY - 0.03, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); for (const sd of [-1, 1]) k.cyl(0.04, 0.04, RY, M.woodD, sd * (W / 2 - 0.1), RY / 2, 0, { seg: 8 });
  // the cot (along x) at the back, olive blanket, pillow
  const CZ = -0.6, CY = 0.44;
  k.box(2.0, 0.06, 0.8, M.canvasO, 0, CY - 0.03, CZ, { r: 0.02 }); for (const sd of [-1, 1]) k.box(2.1, 0.05, 0.05, M.woodL, 0, CY - 0.06, CZ + sd * 0.4, { r: 0.01 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.box(0.04, CY - 0.06, 0.04, M.woodL, sx * 0.92, (CY - 0.06) / 2, CZ + sz * 0.34, { r: 0.008, rot: [0, 0, sx * sz * 0.25] });
  k.box(1.1, 0.08, 0.82, M.oliveD, 0.45, CY + 0.03, CZ, { r: 0.03 }); k.box(0.42, 0.12, 0.5, M.white, -0.75, CY + 0.06, CZ - 0.05, { r: 0.05 });
  // footlocker, crate table with the lamp, helmet, mess tin, a pin-up-free letter pile
  k.box(0.9, 0.42, 0.45, M.oliveD, 1.5, 0.21, -1.4, { r: 0.02 }); k.box(0.92, 0.04, 0.47, M.iron, 1.5, 0.43, -1.4, { r: 0.01 });
  k.box(0.55, 0.6, 0.45, M.wood, -1.5, 0.3, -0.9, { r: 0.02 });
  { const g = new T.Group(); g.position.set(-1.5, 0.6, -0.9); root.add(g); const lk = makeKit(T, g); lk.cyl(0.1, 0.1, 0.04, M.red, 0, 0.02, 0, { seg: 14 }); lk.cyl(0.07, 0.09, 0.2, M.glass, 0, 0.14, 0, { seg: 14, cast: false }); lk.sph(0.045, M.lamp, 0, 0.13, 0, { cast: false }); lk.cyl(0.05, 0.08, 0.05, M.red, 0, 0.27, 0, { seg: 14 }); keepAll(g);
    const L = new T.PointLight('#ffb060', 6, 8, 1.4); L.position.set(-1.5, 0.95, -0.5); L.userData.k = 6; root.add(L); lamps.push(L);
    const glow = spriteOf(T, mistTex(T), 0.7); glow.material.color.set('#ffc070'); glow.material.blending = T.AdditiveBlending; glow.material.opacity = 0.5; glow.position.set(-1.5, 0.74, -0.85); root.add(glow); skip.push(glow); }
  { const hm = k.mesh(new T.SphereGeometry(0.17, 16, 10, 0, TAU, 0, Math.PI / 2), M.oliveD, 1.25, 0.44, -1.35, { ink: 'none' }); hm.scale.set(1.1, 0.85, 1.2); }
  // clothes line with socks along the back
  const socks = []; { const y0 = 1.7; k.cyl(0.006, 0.006, 3.6, M.rope ?? M.iron, 0, y0, -1.55, { rot: [0, 0, Math.PI / 2], seg: 4 });
    for (let i = 0; i < 4; i++) { const sg = new T.Group(); sg.position.set(-1.2 + i * 0.75, y0, -1.55); root.add(sg); const sk = makeKit(T, sg); const c = i % 2 ? M.oliveD : M.cream; sk.box(0.09, 0.3, 0.04, c, 0, -0.15, 0, { r: 0.03 }); sk.box(0.16, 0.08, 0.04, c, 0.04, -0.3, 0, { r: 0.03 }); keepAll(sg); socks.push(sg); } }
  // photos pinned on the back canvas
  const ph = photo(T); ph.position.set(0.4, 1.25, -1.95); ph.scale.setScalar(1.3); root.add(ph); keepAll(ph);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'cotTent', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true,
    update: (t) => { socks.forEach((s, i) => { s.rotation.z = 0.06 * Math.sin(t * 1.7 + i * 1.3); }); lamps[0].userData.k = 6 * (1 + 0.04 * Math.sin(t * 13) + 0.03 * Math.sin(t * 21.7)); },
    marks: { cot: V(0.1, 0, CZ + 0.05), seat: CY + 0.04 }, cams: { cot: { p: V(0.3, 1.2, 2.4), l: V(0.1, 1.0, CZ) } } };
  return root; }

// ---------------------------------------------------------------- the piano works (indoor) --------------------------
export function works(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'works'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = { tone: { lit: [1.62, 1.5, 1.3], shade: [0.48, 0.42, 0.52], lift: [0.02, 0.014, 0.016], term: 0.16, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.96, 0.9],
    env: { hemi: ['#fff0dc', '#7a5a48', 1.0], sun: ['#ffe8c8', 2.5], fill: 0.3, lamps: 1, envI: 0.25, fog: ['#e8d0b0', 30, 160], exp: 1.0 } };
  const sunDir = new T.Vector3(-0.35, 0.6, 0.72).normalize();
  const W = 24, D = 9, H = 6.2, ZB = -D / 2 + 0.5;
  const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), bt = brickTex(T), brickM = new T.MeshStandardMaterial({ map: bt.map, normalMap: bt.normalMap, normalScale: NS, roughness: 0.85 });
  k.box(W, 0.1, D + 14, M.floor, 0, -0.05, 7, { r: 0, uv: 1.6, cls: 'silhouette' });
  // back wall with tall windows (city view cards) between brick piers
  const city = cityTex(T), cityM = new T.MeshBasicMaterial({ map: city, fog: false });
  const nWin = 7, bay = W / nWin;
  for (let i = 0; i < nWin; i++) { const x = -W / 2 + bay * (i + 0.5);
    k.box(bay - 2.0, 1.2, 0.3, brickM, x, 0.6, ZB, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(bay - 2.0, H - 4.6, 0.3, brickM, x, 4.6 + (H - 4.6) / 2, ZB, { r: 0, uv: 1.2, cls: 'silhouette' });
    k.box(1.0, H, 0.4, brickM, x - bay / 2 + 0.5, H / 2, ZB, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(1.0, H, 0.4, brickM, x + bay / 2 - 0.5, H / 2, ZB, { r: 0, uv: 1.2, cls: 'silhouette' });
    const v = k.mesh(new T.PlaneGeometry(bay - 2.0, 3.4), cityM, x, 2.9, ZB - 0.12, { ink: 'none', cast: false }); hidden(v); skip.push(v);
    for (let j = 0; j <= 3; j++) k.box(bay - 2.0, 0.05, 0.06, M.green, x, 1.2 + j * 3.4 / 3, ZB + 0.12, { r: 0.008 }); for (let j = 0; j <= 4; j++) k.box(0.05, 3.4, 0.06, M.green, x - (bay - 2) / 2 + j * (bay - 2) / 4, 2.9, ZB + 0.12, { r: 0.008 });
    k.box(bay - 1.8, 0.12, 0.45, new T.MeshStandardMaterial({ color: '#d8ccb4', roughness: 0.8 }), x, 1.18, ZB + 0.15, { r: 0.01 }); }
  for (const sd of [-1, 1]) k.box(0.3, H, D, brickM, sd * W / 2, H / 2, 0, { r: 0, uv: 1.2, cls: 'silhouette' });
  // ceiling beams (steel I-beams) and pendant lamps
  for (let i = 0; i < 6; i++) { const x = -W / 2 + 2 + i * (W - 4) / 5; k.box(0.22, 0.4, D, M.iron, x, H - 0.2, 0, { r: 0.01 }); }
  k.box(W, 0.3, 0.2, M.iron, 0, H - 0.15, 1.0, { r: 0.01 });
  for (const x of [-8.5, -3, 2.5, 8]) for (const z of [1.2]) { k.cyl(0.008, 0.008, 2.0, M.iron, x, H - 1.0, z, { seg: 4 }); k.lathe([[0.03, 0], [0.32, -0.22], [0.34, -0.25], [0.03, -0.03]], M.enamel, x, H - 2.0, z, { seg: 22 });
    const b = k.sph(0.07, new T.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false }), x, H - 2.18, z, { cast: false }); hidden(b); skip.push(b);
    const L = new T.PointLight('#ffd8a0', 3, 9, 1.5); L.position.set(x, H - 2.3, z); L.userData.k = 3; root.add(L); lamps.push(L); }
  // timber racks along the back wall between windows (planks on brackets)
  for (const x of [-9.5, -4, 4.5, 10]) { for (let j = 0; j < 4; j++) { k.box(2.2, 0.05, 0.5, M.iron, x, 0.9 + j * 0.55, ZB + 0.55, { r: 0.005 }); for (let q = 0; q < 3; q++) k.box(2.1 - q * 0.2, 0.06, 0.12, [M.woodL, M.wood, M.spruce][q], x + q * 0.05, 0.96 + j * 0.55 + q * 0.06, ZB + 0.45 + q * 0.1, { r: 0.006 }); } }
  // ---- piano bay (x ~ 0): the G.I. piano on a dolly, benches, clamps, glue pot, sprayer, bucket
  const piano = giPiano(T); piano.position.set(0, 0.14, 0); root.add(piano); keepAll(piano);
  k.box(1.6, 0.06, 0.8, M.woodD, 0, 0.1, 0, { r: 0.01 }); for (const sx of [-0.7, 0.7]) for (const sz of [-0.3, 0.3]) k.cyl(0.05, 0.05, 0.05, M.iron, sx, 0.035, sz, { rot: [0, 0, Math.PI / 2], seg: 12 });
  const bench = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(2.4, 0.1, 0.8, M.woodL, 0, 0.9, 0, { p: g, r: 0.012 }); for (const sx of [-1.1, 1.1]) for (const sz of [-0.33, 0.33]) k.box(0.08, 0.85, 0.08, M.woodD, sx, 0.43, sz, { p: g, r: 0.01 }); k.box(2.3, 0.05, 0.7, M.woodD, 0, 0.25, 0, { p: g, r: 0.01 });
    // clamps, a mallet, chisels, a plane, a pot of glue with a brush
    for (const cx of [-0.8, -0.2]) { k.box(0.04, 0.34, 0.04, M.iron, cx, 1.12, -0.2, { p: g, r: 0.006 }); k.box(0.3, 0.04, 0.04, M.iron, cx + 0.13, 1.28, -0.2, { p: g, r: 0.006 }); k.box(0.3, 0.04, 0.04, M.iron, cx + 0.13, 0.97, -0.2, { p: g, r: 0.006 }); k.cyl(0.012, 0.012, 0.2, M.woodL, cx + 0.25, 1.2, -0.2, { p: g, seg: 6 }); }
    k.box(0.6, 0.12, 0.3, M.spruce, -0.5, 1.01, -0.2, { p: g, r: 0.01 });
    k.box(0.28, 0.08, 0.09, M.woodD, 0.5, 0.99, 0.15, { p: g, r: 0.02 }); k.cyl(0.015, 0.015, 0.3, M.woodL, 0.5, 0.99, 0.3, { p: g, rot: [Math.PI / 2, 0, 0], seg: 6 });
    k.box(0.26, 0.08, 0.08, M.iron, 0.9, 0.99, -0.15, { p: g, r: 0.02 }); k.box(0.1, 0.06, 0.04, M.woodD, 0.9, 1.06, -0.15, { p: g, r: 0.01 });
    for (let i = 0; i < 3; i++) k.box(0.22, 0.015, 0.025, M.steel, 0.1 + i * 0.05, 0.96, 0.25, { p: g, r: 0.004, rot: [0, 0.3 + i * 0.1, 0] }); return g; };
  bench(-2.6, -0.8, 0.2); bench(2.8, -0.9, -0.2);
  { const gp = k.cyl(0.11, 0.1, 0.16, M.iron, -1.85, 1.03, -0.65, { seg: 16 }); k.cyl(0.095, 0.095, 0.01, new T.MeshStandardMaterial({ color: '#c8901a', roughness: 0.25 }), -1.85, 1.1, -0.65, { seg: 16 }); k.cyl(0.012, 0.012, 0.32, M.woodL, -1.82, 1.2, -0.65, { seg: 6, rot: [0, 0, 0.35] }); }
  // half-built piano cases in the back, sawhorses, sawdust
  for (const [x, z, ry, c] of [[-1.5, -3.0, 0.1, M.olive], [1.6, -3.1, -0.15, M.spruce]]) { const g = k.group(x, 0, z, ry); k.box(1.4, 1.0, 0.1, c, 0, 0.6, -0.25, { p: g, r: 0.01 }); for (const sd of [-1, 1]) k.box(0.08, 1.0, 0.6, c, sd * 0.66, 0.6, 0, { p: g, r: 0.01 }); k.box(1.4, 0.08, 0.6, c, 0, 0.12, 0, { p: g, r: 0.01 }); }
  for (const [x, z] of [[-1.2, 1.6], [1.0, -1.9], [3.8, 0.8]]) { const m = k.mesh(new T.CircleGeometry(0.5, 16), new T.MeshStandardMaterial({ color: '#f2d8a0', roughness: 1 }), x, 0.006, z, { ink: 'none', cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(1.4, 0.8, 1); m.userData.inkClass = 'hidden'; }
  // ---- office corner (x ~ -8): desk with the drawing, cabinet, the polished black upright, framed posters
  const DX = -8.2, DZ = 0.2, DY = 0.8;
  { k.box(1.8, 0.07, 0.95, M.woodD, DX, DY - 0.035, DZ, { r: 0.015 }); for (const sd of [-1, 1]) k.box(0.5, DY - 0.07, 0.85, M.woodD, DX + sd * 0.62, (DY - 0.07) / 2, DZ, { r: 0.012 });
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) k.box(0.4, 0.18, 0.02, M.wood, DX + sd * 0.62, 0.15 + i * 0.22, DZ + 0.43, { r: 0.008 });
    const bp = k.mesh(new T.PlaneGeometry(0.75, 1.0), new T.MeshStandardMaterial({ map: blueprintTex(T), roughness: 0.8 }), DX + 0.05, DY + 0.003, DZ + 0.02, { ink: 'none', cast: false }); bp.rotation.set(-Math.PI / 2, 0, 0.12); bp.userData.inkClass = 'hidden';
    k.cyl(0.08, 0.1, 0.03, M.green, DX - 0.7, DY + 0.015, DZ - 0.25, { seg: 14 }); k.cyl(0.012, 0.012, 0.4, M.brass, DX - 0.7, DY + 0.2, DZ - 0.25, { seg: 6 }); k.lathe([[0.02, 0], [0.15, -0.1], [0.16, -0.12], [0.02, -0.02]], M.enamel, DX - 0.6, DY + 0.42, DZ - 0.2, { seg: 18, rot: [0, 0, -0.5] });
    k.box(0.22, 0.1, 0.16, M.black, DX + 0.72, DY + 0.05, DZ - 0.3, { r: 0.02 }); k.box(0.28, 0.04, 0.06, M.black, DX + 0.72, DY + 0.13, DZ - 0.3, { r: 0.02 });
    k.box(0.55, 1.3, 0.55, M.green, DX - 2.2, 0.65, ZB + 0.6, { r: 0.02 }); for (let i = 0; i < 4; i++) k.box(0.1, 0.03, 0.02, M.chrome, DX - 2.2, 0.25 + i * 0.3, ZB + 0.89, { r: 0.006 });
    for (const [x, y] of [[DX - 0.8, 3.0], [DX + 1.2, 3.0]]) { k.box(1.0, 0.8, 0.05, M.woodD, x, y, ZB + 0.25, { r: 0.01 }); const pm = k.mesh(new T.PlaneGeometry(0.85, 0.65), new T.MeshStandardMaterial({ map: photoTex(T), roughness: 0.6 }), x, y, ZB + 0.28, { ink: 'none', cast: false }); pm.userData.inkClass = 'hidden'; } }
  const black = upright(T, { color: 'black', tall: true }); black.position.set(DX + 2.5, 0, DZ - 1.2); black.rotation.y = -0.35; root.add(black); keepAll(black);
  // ---- war floor (x ~ +8): glider-wing jig, a fuselage frame, coffins
  const coffins = coffinStack(T); coffins.position.set(9.6, 0, -1.9); coffins.rotation.y = -0.15; root.add(coffins);
  { const g = k.group(6.8, 0, -2.6, 0.05); for (const sx of [-2.4, 0, 2.4]) { k.box(0.12, 1.6, 0.12, M.woodD, sx, 0.8, 0, { p: g, r: 0.01 }); } k.box(5.2, 0.1, 0.14, M.woodD, 0, 1.55, 0, { p: g, r: 0.01 });
    const w2 = gliderWing(T); w2.position.set(0, 1.75, 0.2); w2.scale.setScalar(0.85); g.add(w2); }
  for (let i = 0; i < 5; i++) k.box(1.2, 0.05, 0.2, M.spruce, 11 - i * 0.05, 0.03 + i * 0.05, 1.4, { r: 0.006, rot: [0, 0.2 * i, 0] });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind: 'works', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, piano, black, update: () => {},
    marks: { piano: V(0, 0.14, 0), w1: V(-1.05, 0, 0.6), w2: V(1.1, 0, 0.6), bench: V(-2.6, 0.95, -0.8), desk: V(DX + 0.05, DY, DZ + 0.02), official: V(DX - 0.1, 0, DZ - 0.85), boss: V(DX + 1.25, 0, DZ - 0.2),
      black: black.position.clone(), lock: black.localToWorld(black.userData.lock.clone()), lockN: new T.Vector3(Math.sin(-0.35), 0, Math.cos(-0.35)), wingA: V(4.0, 0, 1.4), wingB: V(10.5, 0, 1.4), coffins: V(9.6, 0, -1.9) },
    cams: { bay: { p: V(0, 1.6, 4.5), l: V(0, 1.1, 0) }, office: { p: V(DX, 1.7, 4), l: V(DX, 1.2, DZ) }, floor: { p: V(8, 2, 7), l: V(8, 1.2, -1) } } };
  return root; }

// ---------------------------------------------------------------- the metal diagram (indoor) -----------------------
export function metalDiagram(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'metalDiagram'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = { tone: { lit: [1.55, 1.5, 1.42], shade: [0.6, 0.56, 0.7], lift: [0.02, 0.02, 0.03], term: 0.2, lambert: 0.3, sideK: 0.86, spec: 0.35 }, head: [1, 0.97, 0.94],
    env: { hemi: ['#e8f0ff', '#8a7a6a', 1.1], sun: ['#ffffff', 2.4], fill: 0.4, lamps: 0, envI: 0.3, fog: ['#3a6ac8', 40, 200], exp: 1.0 } };
  const sunDir = new T.Vector3(0.45, 0.7, 0.55).normalize();
  // blueprint wall and a pale stage
  const bpw = canvasTex(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#2f62c4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 2; for (let u = 0; u < w; u += 32) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); x.beginPath(); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 3; for (let u = 0; u < w; u += 160) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); x.beginPath(); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); } });
  bpw.wrapS = bpw.wrapT = T.RepeatWrapping; bpw.repeat.set(3, 2);
  const wall = k.mesh(new T.PlaneGeometry(14, 9), new T.MeshStandardMaterial({ map: bpw, roughness: 0.9 }), 0, 3.5, -1.2, { ink: 'none', cast: false }); wall.userData.inkClass = 'silhouette';
  k.box(14, 0.2, 10, M.floor, 0, -0.1, 3.6, { r: 0, uv: 1.4, cls: 'silhouette' }); k.box(14, 0.05, 0.08, M.gold, 0, 0.0, 1.4, { r: 0.01 });
  // a cut-away piano: case (sides, back soundboard, top, bottom, keys) with the iron frame inside
  const cut = (x, H, Wd, black) => { const g = k.group(x, 0, 0, 0); const body = black ? M.lacquer : M.olive, D = 0.55, KY = 0.62 * H / 1.04;
    k.box(Wd, H, 0.06, M.spruce, 0, H / 2, -D / 2, { p: g, r: 0.01 }); for (const sd of [-1, 1]) k.box(0.08, H, D, body, sd * (Wd / 2 - 0.04), H / 2, 0, { p: g, r: 0.012 });
    k.box(Wd + 0.04, 0.06, D + 0.04, body, 0, H, 0, { p: g, r: 0.012 }); k.box(Wd, 0.1, D, body, 0, 0.05, 0, { p: g, r: 0.01 });
    k.box(Wd - 0.16, 0.06, 0.3, body, 0, KY - 0.03, D / 2 + 0.05, { p: g, r: 0.008 }); k.box(Wd - 0.18, 0.025, 0.16, new T.MeshStandardMaterial({ map: keysTex(T), roughness: 0.35 }), 0, KY + 0.012, D / 2 + 0.1, { p: g, r: 0 });
    for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) k.box(0.025, 0.02, 0.09, M.keyB, -(Wd - 0.18) / 2 + (i + 1) * (Wd - 0.18) / 19, KY + 0.034, D / 2 + 0.07, { p: g, r: 0.004 });
    // strings (thin bright lines) over the soundboard
    const SL = (H - 0.1 - (KY + 0.12)) / Math.cos(0.18) - 0.02, SY = (KY + 0.12 + H - 0.1) / 2;   // strings fit between the keybed and the lid
    for (let i = 0; i < 26; i++) { const xx = -Wd / 2 + 0.16 + i * (Wd - 0.32) / 25; k.box(0.008, SL, 0.008, M.chrome, xx, SY, -D / 2 + 0.12, { p: g, r: 0, rot: [0, 0, 0.18], cast: false }); }
    return { g, D, KY }; };
  const NX = -0.84, GX = 0.84, NH = 1.5, GH = 1.04;
  const NP = cut(NX, NH, 1.5, true), GP = cut(GX, GH, 1.42, false);
  // NORMAL: a big gold cast-iron plate with holes, and ten iron bars; G.I.: ten iron bars (nine fly away) and a small plate
  const plate = (W2, H2, y0) => { const s = new T.Shape(); s.moveTo(-W2 / 2, 0); s.lineTo(W2 / 2, 0); s.lineTo(W2 / 2, H2 * 0.55); s.quadraticCurveTo(W2 / 2, H2, W2 * 0.05, H2); s.lineTo(-W2 / 2, H2); s.closePath();
    for (const [hx, hy, hr] of [[-0.25, 0.3, 0.09], [0.2, 0.28, 0.08], [-0.25, 0.7, 0.07], [0.05, 0.55, 0.06]]) { const p = new T.Path(); p.absellipse(hx * W2, hy * H2, hr * W2, hr * W2 * 1.2, 0, TAU, false); s.holes.push(p); } return s; };
  const nPlate = k.ext(plate(1.25, NH - 0.75, 0), 0.05, M.gold, NX, 0.68, -0.1, { bevel: 0.015, keep: true });
  const gPlate = k.ext(plate(1.18, GH - 0.62, 0), 0.04, M.gold, GX, 0.6, -0.1, { bevel: 0.012, keep: true });
  const nBars = [], gBars = [];
  const bars = (x0, Wd, y0, H2, arr) => { for (let i = 0; i < 10; i++) { const x = x0 - Wd / 2 + 0.1 + i * (Wd - 0.2) / 9; const b = k.box(0.055, H2, 0.05, M.iron, x, y0 + H2 / 2, -0.03, { r: 0.012, keep: true }); arr.push({ m: b, p0: b.position.clone(), r0: b.rotation.clone() }); } };
  bars(NX, 1.3, 0.72, NH - 0.86, nBars); bars(GX, 1.22, 0.64, GH - 0.74, gBars);
  // labels
  const nL = labelSprite(T, 'NORMAL', { h: 0.2, fill: '#17121c', bg: '#ffffff' }), gL = labelSprite(T, 'ARMY', { h: 0.2, fill: '#17121c', bg: '#b8e07a' }), tL = labelSprite(T, '1/10 METAL', { h: 0.26, fill: '#17121c', bg: '#ffd23a' });
  nL.position.set(NX, NH + 0.25, 0.2); gL.position.set(GX, NH + 0.25, 0.2); tL.position.set(GX, GH + 0.25, 0.5);
  [nL, gL, tL].forEach((s, i) => { s.material.depthTest = false; s.renderOrder = 30 + i; root.add(s); skip.push(s); const sh = inkShield(T, s); root.add(sh); skip.push(sh); });
  const glowS = spriteOf(T, mistTex(T), 1.8); glowS.material.color.set('#ffe080'); glowS.material.blending = T.AdditiveBlending; glowS.position.set(NX, 1.0, 0.1); root.add(glowS); skip.push(glowS);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, op = {}) => { const fly = op.fly ?? 0, lb = op.label ?? 0;
    gBars.forEach((b, i) => { if (i === 4) { b.m.position.copy(b.p0); b.m.rotation.copy(b.r0); b.m.visible = true; return; }
      const j = i < 4 ? i : i - 1, u = clamp(fly * 1.6 - j * 0.07), sd = i < 4 ? -1 : 1, tt = u * u * 0.9;   // eased in: bars lift off, no first-frame jump
      const sc = 1 - sstep01(0.6, 1.0, u); b.m.visible = sc > 0.001; b.m.scale.setScalar(Math.max(0.001, sc));
      b.m.position.set(b.p0.x + sd * (0.4 + j * 0.12) * tt * 3, b.p0.y + 3.2 * tt - 3.0 * tt * tt + 0.3 * u, b.p0.z + 0.6 * tt); b.m.rotation.set(0, 0, sd * u * u * (2.5 + j * 0.4)); });
    { const sc = 1 - sstep01(0.6, 1.0, fly); gPlate.visible = sc > 0.001; gPlate.scale.setScalar(Math.max(0.001, sc)); } gPlate.position.set(GX, 0.6 + 2.6 * fly * fly, -0.1 - 0.4 * fly); gPlate.rotation.set(fly * 0.6, 0, -fly * 0.9);
    tL.visible = lb > 0.01; tL.scale.copy(tL.userData.base).multiplyScalar(lb * (1 + 0.25 * Math.exp(-lb * 3) * (lb < 1 ? 1 : 0)));
    glowS.visible = (op.glow ?? 0) > 0.01; glowS.material.opacity = 0.55 * (op.glow ?? 0); nL.visible = gL.visible = op.names ?? true;
    for (const s of [nL, gL, tL]) s.userData.shield.userData.sync(); };
  update(0);
  root.userData = { kind: 'metalDiagram', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update,
    marks: { normal: V(NX, 0, 0), gi: V(GX, 0, 0), label: tL.position.clone() }, cams: { front: { p: V(0, 1.3, 6), l: V(0, 1.0, 0) } } };
  return root; }

// ---------------------------------------------------------------- 1940s kitchen (indoor) -----------------------------
export function kitchen(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'kitchen'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], lamps = [];
  const light = { tone: { lit: [1.62, 1.52, 1.3], shade: [0.55, 0.47, 0.55], lift: [0.02, 0.016, 0.016], term: 0.16, lambert: 0.25, sideK: 0.86, spec: 0.35 }, head: [1, 0.97, 0.92],
    env: { hemi: ['#fff2e0', '#8a6a5a', 1.05], sun: ['#fff0d0', 2.6], fill: 0.35, lamps: 1, envI: 0.25, fog: ['#f0d8b8', 30, 160], exp: 1.0 } };
  const sunDir = new T.Vector3(-0.55, 0.6, 0.6).normalize();
  const W = 6, D = 4.4, H = 3.0, NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const lino = K.paint(T, 512, 512, (x, hx, w, h) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#f4ead2' : '#c8382e'; x.fillRect(i * s, j * s, s, s); hx.fillStyle = '#606060'; hx.fillRect(i * s, j * s, 2, s); hx.fillRect(i * s, j * s, s, 2); } }, { strength: 0.8 });
  k.box(W, 0.1, D, new T.MeshStandardMaterial({ map: lino.map, normalMap: lino.normalMap, normalScale: NS, roughness: 0.4 }), 0, -0.05, 0, { r: 0, uv: 2.4, cls: 'silhouette' });
  const paper = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#fbe9a8'; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += 64) for (let v = 0; v < h; v += 64) { const a = u + ((v / 64) % 2) * 32; x.fillStyle = '#e8705a'; x.beginPath(); x.arc(a + 16, v + 20, 7, 0, TAU); x.fill(); x.fillStyle = '#5aa86a'; x.beginPath(); x.ellipse(a + 26, v + 30, 6, 3, 0.6, 0, TAU); x.fill(); } }, { strength: 0.5 });
  const paperM = new T.MeshStandardMaterial({ map: paper.map, normalMap: paper.normalMap, normalScale: NS, roughness: 0.85 });
  k.box(W, H - 1.1, 0.12, paperM, 0, 1.1 + (H - 1.1) / 2, -D / 2, { r: 0, uv: 1.6, cls: 'silhouette' }); k.box(W, 1.1, 0.14, M.mint, 0, 0.55, -D / 2, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(W, 0.06, 0.2, M.white, 0, 1.12, -D / 2 + 0.04, { r: 0.01 });
  for (const sd of [-1, 1]) { k.box(0.12, H - 1.1, D, paperM, sd * W / 2, 1.1 + (H - 1.1) / 2, 0, { r: 0, uv: 1.6, cls: 'silhouette' }); k.box(0.14, 1.1, D, M.mint, sd * W / 2, 0.55, 0, { r: 0, uv: 1.2, cls: 'silhouette' }); }
  // window with gingham curtains and a sunny garden (back wall, left)
  { const view = canvasTex(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5ab0f0'); g.addColorStop(0.6, '#c8e8fa'); g.addColorStop(0.62, '#6ac04a'); g.addColorStop(1, '#4a9a3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#3f8a3a'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(40 + i * 110, 300, 60, 0, TAU); x.fill(); } x.fillStyle = '#f8f8f8'; for (let u = 0; u < w; u += 30) x.fillRect(u, 330, 14, 60); x.fillRect(0, 345, w, 8); x.fillStyle = '#e84a6a'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(20 + i * 42, 410, 9, 0, TAU); x.fill(); } });
    const vm = k.mesh(new T.PlaneGeometry(1.4, 1.1), new T.MeshBasicMaterial({ map: view, fog: false }), -1.3, 1.75, -D / 2 + 0.07, { ink: 'none', cast: false }); hidden(vm); skip.push(vm);
    for (const [w, h, x, y] of [[1.55, 0.08, -1.3, 2.33], [1.55, 0.08, -1.3, 1.18], [0.08, 1.2, -2.04, 1.75], [0.08, 1.2, -0.56, 1.75], [1.4, 0.05, -1.3, 1.75], [0.05, 1.1, -1.3, 1.75]]) k.box(w, h, 0.08, M.white, x, y, -D / 2 + 0.1, { r: 0.01 });
    const ging = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(220,40,50,.55)'; for (let i = 0; i < 8; i++) { x.fillRect(i * 16, 0, 8, h); x.fillRect(0, i * 16, w, 8); } }); ging.wrapS = ging.wrapT = T.RepeatWrapping; ging.repeat.set(2, 3);
    for (const sd of [-1, 1]) { const c = k.box(0.42, 0.75, 0.04, new T.MeshStandardMaterial({ map: ging, roughness: 0.9 }), -1.3 + sd * 0.62, 1.98, -D / 2 + 0.17, { r: 0.02 }); } k.box(1.7, 0.04, 0.04, M.chrome, -1.3, 2.38, -D / 2 + 0.17, { r: 0.01 }); }
  // cabinets, counter and sink under the window, stove right, wall cupboards, shelf with a radio, calendar
  { const cz = -D / 2 + 0.38; k.box(3.4, 0.86, 0.6, M.mint, -0.9, 0.43, cz, { r: 0.015 }); k.box(3.5, 0.05, 0.66, M.white, -0.9, 0.885, cz + 0.02, { r: 0.01 });
    for (let i = 0; i < 5; i++) { k.box(0.6, 0.7, 0.02, M.mint, -2.4 + i * 0.68, 0.43, cz + 0.31, { r: 0.008 }); k.box(0.12, 0.025, 0.03, M.chrome, -2.4 + i * 0.68, 0.7, cz + 0.33, { r: 0.006 }); }
    k.box(0.8, 0.05, 0.45, M.chrome, -1.3, 0.9, cz, { r: 0.01 }); k.cyl(0.015, 0.015, 0.3, M.chrome, -1.3, 1.05, cz - 0.2, { seg: 8 }); k.cyl(0.012, 0.012, 0.2, M.chrome, -1.3, 1.2, cz - 0.1, { rot: [Math.PI / 2, 0, 0], seg: 8 });
    // stove
    k.box(1.0, 0.92, 0.66, M.white, 1.7, 0.46, cz, { r: 0.04 }); k.box(1.02, 0.3, 0.12, M.white, 1.7, 1.06, cz - 0.28, { r: 0.03 }); for (const sx of [-0.25, 0.25]) for (const sz of [-0.12, 0.14]) k.cyl(0.11, 0.11, 0.02, M.black, 1.7 + sx, 0.93, cz + sz, { seg: 18 });
    k.box(0.7, 0.4, 0.02, M.black, 1.7, 0.45, cz + 0.33, { r: 0.01 }); k.box(0.5, 0.03, 0.04, M.chrome, 1.7, 0.7, cz + 0.36, { r: 0.008 }); for (let i = 0; i < 4; i++) k.cyl(0.025, 0.025, 0.03, M.black, 1.35 + i * 0.23, 1.1, cz - 0.21, { rot: [Math.PI / 2, 0, 0], seg: 10 });
    k.cyl(0.13, 0.12, 0.16, M.red, 1.45, 1.02, cz - 0.1, { seg: 16 }); k.cyl(0.02, 0.02, 0.15, M.black, 1.6, 1.07, cz - 0.1, { rot: [0, 0, Math.PI / 2], seg: 6 });
    k.box(2.0, 0.7, 0.35, M.mint, 1.6, 2.25, -D / 2 + 0.25, { r: 0.015 }); for (let i = 0; i < 3; i++) k.box(0.62, 0.62, 0.02, M.mint, 0.95 + i * 0.66, 2.25, -D / 2 + 0.43, { r: 0.008 });
    k.box(0.9, 0.04, 0.26, M.woodL, 2.4, 1.55, -D / 2 + 0.2, { r: 0.006 }); k.box(0.38, 0.26, 0.2, M.woodD, 2.45, 1.7, -D / 2 + 0.2, { r: 0.05 }); k.cyl(0.07, 0.07, 0.02, M.cream, 2.4, 1.7, -D / 2 + 0.31, { rot: [Math.PI / 2, 0, 0], seg: 16 });
    const cal = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8382e'; x.fillRect(0, 0, w, 120); x.fillStyle = '#ffffff'; x.font = '800 84px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('1943', w / 2, 92); x.fillStyle = '#4a4050'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) x.fillRect(20 + j * 32, 150 + i * 40, 20, 22); });
    k.mesh(new T.PlaneGeometry(0.42, 0.59), new T.MeshStandardMaterial({ map: cal, roughness: 0.8 }), 0.25, 1.9, -D / 2 + 0.07, { ink: 'box', cast: false }); }
  // pendant lamp
  { k.cyl(0.006, 0.006, 0.8, M.iron, 0, H - 0.4, 0.3, { seg: 4 }); k.lathe([[0.02, 0], [0.25, -0.18], [0.26, -0.2], [0.02, -0.02]], new T.MeshStandardMaterial({ color: '#f6f0e0', roughness: 0.4, side: T.DoubleSide }), 0, H - 0.8, 0.3, { seg: 24 });
    const L = new T.PointLight('#ffe0b0', 1.6, 6, 1.6); L.position.set(0, H - 1.05, 0.3); L.userData.k = 1.6; root.add(L); lamps.push(L); }
  // the table and the huge parcel with flaps, the tape strip; a cookie tin, socks and a jam jar beside it
  const TY = 0.78; k.box(1.9, 0.06, 1.0, M.woodL, 0, TY - 0.03, 0.2, { r: 0.015 }); for (const sx of [-0.85, 0.85]) for (const sz of [-0.3, 0.7]) k.box(0.07, TY - 0.06, 0.07, M.woodL, sx, (TY - 0.06) / 2, sz, { r: 0.012 });
  const PW = 0.92, PD = 0.62, PH = 0.46, PX = 0.3, PZ = 0.22, py = TY;
  const parcel = new T.Group(); parcel.position.set(PX, py, PZ); root.add(parcel); const pk = makeKit(T, parcel);
  pk.box(PW, PH, PD, M.card, 0, PH / 2, 0, { r: 0.012 });
  const lab = canvasTex(T, 512, 300, (x, w, h) => { x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8382e'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#17121c'; x.font = '800 54px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('TO MY BOY', w / 2, 110); x.font = '800 44px Poppins, sans-serif'; x.fillStyle = '#2a56b8'; x.fillText('SOUTH PACIFIC', w / 2, 200); x.fillStyle = '#17121c'; x.font = '600 30px Poppins, sans-serif'; x.fillText('LOVE, MUM', w / 2, 262); });
  pk.mesh(new T.PlaneGeometry(0.56, 0.33), new T.MeshStandardMaterial({ map: lab, roughness: 0.8 }), 0, PH * 0.5, PD / 2 + 0.003, { ink: 'none', cast: false }).userData.inkClass = 'hidden';
  // string cross on the front
  pk.box(0.012, PH + 0.004, 0.012, new T.MeshStandardMaterial({ color: '#e8dcc0' }), -0.36, PH / 2, PD / 2 + 0.006, { r: 0 });
  // contents peeking out (cookies tin, socks) under the flaps
  pk.cyl(0.2, 0.2, 0.1, M.blue, -0.18, PH - 0.02, -0.05, { seg: 20 }); pk.box(0.3, 0.08, 0.12, M.red, 0.22, PH - 0.01, 0.05, { r: 0.04 });
  const flaps = []; for (const [ax, sd] of [['z', -1], ['z', 1], ['x', -1], ['x', 1]]) { const hg = new T.Group(); parcel.add(hg); const fk = makeKit(T, hg); const along = ax === 'z';
    if (along) { hg.position.set(0, PH, sd * PD / 2); fk.box(PW - 0.02, 0.012, PD / 2, M.card, 0, 0, -sd * PD / 4, { r: 0.004 }); } else { hg.position.set(sd * PW / 2, PH, 0); fk.box(PW / 2 - 0.02, 0.01, PD - 0.04, M.card, -sd * PW / 4, -0.004, 0, { r: 0.004 }); }
    hg.userData = { ax, sd }; flaps.push(hg); keepAll(hg); }
  const tape = new T.Group(); parcel.add(tape); { const tk = makeKit(T, tape); tk.box(1, 0.004, 0.09, M.tape, 0.5, 0, 0, { r: 0 }); keepAll(tape); } tape.position.set(-PW / 2 - 0.02, PH + 0.015, 0);
  const tapeOver = new T.Group(); parcel.add(tapeOver); { const tk = makeKit(T, tapeOver); tk.box(0.004, 0.2, 0.09, M.tape, 0, -0.1, 0, { r: 0 }); keepAll(tapeOver); } tapeOver.position.set(-PW / 2 - 0.012, PH + 0.015, 0);
  keepAll(parcel);
  { const g = k.group(-0.62, TY, 0.45); const gk = makeKit(T, g); gk.cyl(0.13, 0.13, 0.1, M.blue, 0, 0.05, 0, { seg: 20 }); gk.cyl(0.135, 0.135, 0.02, M.yellow, 0, 0.1, 0, { seg: 20 });
    for (let i = 0; i < 3; i++) gk.cyl(0.04, 0.04, 0.012, new T.MeshStandardMaterial({ color: '#d89a4a', roughness: 0.8 }), 0.2 + i * 0.03, 0.006 + i * 0.012, 0.1, { seg: 12 });
    gk.box(0.22, 0.07, 0.1, M.oliveD, 0.72, 0.035, 0.3, { r: 0.03 }); gk.box(0.22, 0.07, 0.1, M.cream, 0.74, 0.1, 0.32, { r: 0.03 });
    gk.cyl(0.05, 0.05, 0.11, new T.MeshStandardMaterial({ color: '#b82a4a', roughness: 0.2 }), -0.06, 0.055, 0.22, { seg: 14 }); gk.cyl(0.055, 0.055, 0.025, M.white, -0.06, 0.12, 0.22, { seg: 14 }); }
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, op = {}) => { const f = op.flaps ?? 0, tp = op.tape ?? 0;
    flaps.forEach((hg, i) => { const { ax, sd } = hg.userData, kk = ax === 'x' ? clamp(f * 2) : clamp(f * 2 - 1), open = 1 - kk;
      if (ax === 'z') hg.rotation.set(sd * open * (sd < 0 ? 1.45 : 2.2), 0, 0); else hg.rotation.set(0, 0, -sd * open * 2.0); });
    tape.visible = tapeOver.visible = tp > 0.01; tape.scale.set(Math.max(0.001, tp * (PW + 0.04)), 1, 1); };
  update(0);
  root.userData = { kind: 'kitchen', indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, parcel,
    tapeEnd: (kk) => V(PX - PW / 2 - 0.02 + kk * (PW + 0.04), py + PH + 0.03, PZ),
    marks: { mum: V(0.3, 0, -0.5), parcel: V(PX, py + PH, PZ) }, cams: { table: { p: V(0.2, 1.6, 3.2), l: V(0.1, 1.2, 0) } } };
  return root; }
