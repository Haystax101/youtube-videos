// Second-half sets, props and cast for ep 043 "The biggest secret in baseball is mud" (beats 7-13, agent B): the
// 1940s shipping yard (crates of RUBBING MUD jars, a stake-bed truck), the 1950s clubhouse with a wall of invented-team
// pennants that light up one by one, the stylised clay-and-sand "under the lens" cutaway, the pitcher's grip close-up
// (a big hand on a mud-rubbed ball), the comic sandpaper + glue bottle, today's hidden creek (trees, NO TRESPASSING sign,
// buckets, a shovel), the modern clubhouse (lockers, a steel counter, RUBBING MUD tubs, ball baskets), the modern
// stadium (bowl of card crowd, light towers, a giant pitch-tracking board, high-speed camera rigs, a sunken dugout with a
// plain bucket of mud on its step), and stand-ins for agent A's pieces (ball, jar, tub, coach / umpire specs) used until
// ballpark1938.js is READY. Same kit as mojave1947b.js: painted canvas textures with normal maps (kit.js paint),
// bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials that tone.js wraps.
// 1 unit = 1 m, y up. Every update is a pure function of its arguments (frames render out of order).
//
//   import * as BB from '../../prototypes/ricks-look/ballpark1938b.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s, q), marks }) ----
//   BB.shipYard(T)       OUTDOOR ('day'): a brick warehouse with a loading door and a painted sign, crate stacks on pallets,
//          a red 1940s stake-bed truck (bed at y 1.05, along x, rear at x 1.9), barrels, a hand truck, a lamp post.
//          marks: stack (top crate of the pick-up stack), walkA / walkB (worker path), bed (crate spot on the truck bed), crates.
//   BB.clubhouse50(T)    INDOOR: a 1950s clubhouse: panelled wall with 12 invented-team pennants in a 3 x 4 grid, each with a
//          bulb; a long bench, lockers, a table with jars and a basket of balls. update(t, s, { lit: 0..14 (pennant i fades in as lit
//          goes i -> i + 2) }) marks: wall (grid centre), pen(i) via userData.penPos(i), bench (seat centre, y = floor), ump1,
//          ump2 (seat spots), jar (on the bench), table (top centre), you (standing spot by the table).
//   BB.mudMicro(T)       INDOOR: "under the lens": a studio wall with a big brass-rimmed lens disc (r 2.1, centre y 2.3) full of
//          drifting reddish clay flakes and pale sand grains. update(t, s, { clay 0..1, sand 0..1, sticky 0..1, glint })
//          marks: lens (disc centre), clayL (label spot above), sandL (label spot below), grain (a hero grain).
//   BB.hiddenCreek(T, { today })  OUTDOOR ('day'): a sunny South Jersey creek in a pocket of trees: water (y -0.32) along x,
//          dark glossy mud banks, reeds, willows, dragonflies. o.today adds the NO TRESPASSING sign, white buckets (one
//          fills, q.fill 0..1) and a dug mud face. update(t, s, { fill }) marks: dig (wader man spot, far mud flat),
//          bucket, sign, you (near-bank spot for YOU), water.
//   BB.clubModern(T)     INDOOR: a modern clubhouse: navy lockers, LED ceiling, a steel counter with a RUBBING MUD tub, a basket
//          of shiny new balls, a rack of rubbed balls, a shelf of team tubs. marks: attendant, counter, tub, slide (tub start).
//   BB.modernPark(T)     OUTDOOR ('day'): a modern stadium: striped field, diamond, mound, the bowl of card crowd, outfield
//          bleachers, light towers, the giant pitch-tracking board (centre field), a sunken first-base dugout with a
//          bucket of mud on its step and a high-speed camera rig on its roof. update(t, s, { pitch 0..1, cheer, rec })
//          marks: board (screen centre), rig (rig body), lens (front of the hero lens), bucket, step, dugout, mound, plate.
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   ball(T)          stand-in baseball (r 0.037 x o.s): userData.set({ mud 0..1, stain 0..1 }).
//   jar(T, o)        a glass jar of dark mud with a RUBBING MUD label (h 0.2, origin at the base).
//   tub(T, o)        a modern plastic tub with a RUBBING MUD label (o.lid colour, o.open shows the mud; origin at the base).
//   crate(T, o)      a wooden shipping crate stencilled RUBBING MUD with six jar lids showing (0.62 x 0.42 x 0.44, base origin).
//   grip(T)          the pitcher's hand on a mud-rubbed ball (ball r 1 at the origin, fingers over the top toward +z, wrist
//          toward -z): userData.set(t, { k grip 0..1, lift 0..1 (fingertips peel off, sticky strands), mud }).
//   sandpaper(T)     a sheet (0.46 x 0.36, faces +z: the printed back "WORLD'S FINEST SANDPAPER"; -z the grit), base centre origin.
//   glue(T)          a little white glue bottle (origin at the base): userData.set(t, { squeeze 0..1, tip 0..1 }); marks.nozzle.
//   glueBlob(T)      the glossy blob + stream: userData.set(k, from, to) (world points).
//   shovel(T)        a long-handled spade (origin at the top of the handle, blade toward -y; marks.blade), userData.lump(on).
//   bucket(T, o)     a plain galvanised bucket of mud (o.plastic: white 5-gallon), origin at the base.
//   fingerUp(T)      a mitten finger (finger to lips).   qPop(T, text)  a big yellow '?' sprite.
// ---- PEOPLE (makeSticky specs; stand-ins until agent A's specs exist) ----
//   coachSpec(), umpSpec(i), workerSpec(), waderSpec(), attendantSpec().

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const h01 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const INKC = '#17121c';
const FONT = (s, w = 800) => `${w} ${s}px Poppins, Arial Black, sans-serif`;
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const stencil = (x, text, cx, cy, size, color, o = {}) => { x.font = FONT(size); x.textAlign = 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.strokeStyle = o.stroke; x.lineWidth = o.sw ?? size * 0.16; x.strokeText(text, cx, cy); } x.fillStyle = color; x.fillText(text, cx, cy); };

// ---------------------------------------------------------------- textures -----------------------------------------
function woodTex(T, base, seed, o = {}) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.n ?? 6, hor = !!o.hor; for (let i = 0; i < n; i++) { const u = i * (hor ? h : w) / n, S = (hor ? h : w) / n; x.fillStyle = sh(base, 0.9 + r() * 0.2); if (hor) x.fillRect(0, u, w, S); else x.fillRect(u, 0, S, h);
    for (let k = 0; k < 16; k++) { x.strokeStyle = `rgba(60,30,10,${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const s = u + r() * S; if (hor) { x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 6, w * 0.6, s - 6, w, s + 3); } else { x.moveTo(s, 0); x.bezierCurveTo(s + 8, h * 0.3, s - 8, h * 0.6, s + 4, h); } x.stroke(); }
    x.fillStyle = o.seam || 'rgba(40,20,10,.55)'; hx.fillStyle = '#303030'; if (hor) { x.fillRect(0, u, w, o.seamW ?? 3); hx.fillRect(0, u, w, 4); } else { x.fillRect(u, 0, o.seamW ?? 3, h); hx.fillRect(u, 0, 4, h); } } }, { strength: 1.3 }); }
function brickTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#d8c8b0'; x.fillRect(0, 0, w, h); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, h);
  const bh = 32, bw = 86; for (let j = 0; j < h / bh; j++) for (let i = -1; i < w / bw + 1; i++) { const px = i * bw + (j % 2) * bw / 2, py = j * bh; x.fillStyle = ['#b8503a', '#c45a40', '#a84a36', '#c8664a', '#b05a42'][Math.floor(r() * 5)]; x.fillRect(px + 3, py + 3, bw - 6, bh - 6); hx.fillStyle = '#a0a0a0'; hx.fillRect(px + 3, py + 3, bw - 6, bh - 6);
    x.fillStyle = `rgba(255,255,255,${r() * 0.08})`; x.fillRect(px + 3, py + 3, bw - 6, 5); } }, { strength: 1.6 }); }
function grassTex(T, base = '#5cae3a', seed = 3) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 90, [sh(base, 0.88), sh(base, 1.1), sh(base, 0.95)], 0.08, 0.16, 14, 60);
  for (let i = 0; i < 2600; i++) { const px = r() * w, py = r() * h, L = 4 + r() * 7; x.strokeStyle = r() < 0.5 ? sh(base, 1.2) : sh(base, 0.78); x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - L); x.stroke(); hx.strokeStyle = '#c0c0c0'; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px, py - L); hx.stroke(); } }, { strength: 1.1 }); }
function mudTex(T, seed = 5) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#4a2a18'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 120, ['#3e2214', '#5a3420', '#46281a', '#603a22'], 0.12, 0.22, 10, 60);
  for (let i = 0; i < 70; i++) { const px = r() * w, py = r() * h, L = 20 + r() * 50; x.strokeStyle = `rgba(255,230,200,${0.08 + r() * 0.14})`; x.lineWidth = 2 + r() * 3; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + L / 2, py - 6, px + L, py + 2); x.stroke(); hx.strokeStyle = '#b0b0b0'; hx.lineWidth = 6; hx.beginPath(); hx.moveTo(px, py); hx.quadraticCurveTo(px + L / 2, py - 6, px + L, py + 2); hx.stroke(); } }, { strength: 1.4 }); }
function lockerTex(T, base) { return K.paint(T, 256, 512, (x, hx, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  x.strokeStyle = sh(base, 0.6); x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16); hx.strokeStyle = '#303030'; hx.lineWidth = 8; hx.strokeRect(8, 8, w - 16, h - 16);
  for (let i = 0; i < 6; i++) { x.fillStyle = sh(base, 0.55); x.fillRect(w * 0.3, 40 + i * 16, w * 0.4, 6); hx.fillStyle = '#202020'; hx.fillRect(w * 0.3, 40 + i * 16, w * 0.4, 6); }
  x.fillStyle = sh(base, 1.25); x.fillRect(w * 0.78, h * 0.45, 16, 60); }, { strength: 1.2 }); }
function gritTex(T, base = '#d8a060') { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(77); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const px = r() * w, py = r() * h, s = 1 + r() * 3; x.fillStyle = r() < 0.5 ? sh(base, 0.7 + r() * 0.2) : sh(base, 1.1 + r() * 0.25); x.fillRect(px, py, s, s); hx.fillStyle = `rgb(${150 + r() * 100 | 0},${150 + r() * 100 | 0},${150 + r() * 100 | 0})`; hx.fillRect(px, py, s, s); } }, { strength: 2.4 }); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    wood: X(woodTex(T, '#8a5230', 7), { roughness: 0.6 }), woodL: X(woodTex(T, '#c08a52', 8, { n: 4 }), { roughness: 0.65 }), panel: X(woodTex(T, '#9a6038', 9, { n: 5, seamW: 5 }), { roughness: 0.5 }),
    crateW: X(woodTex(T, '#d8b07a', 13, { n: 5, hor: true, seamW: 5 }), { roughness: 0.75 }), brick: X(brickTex(T), { roughness: 0.85 }),
    grass: X(grassTex(T), { roughness: 0.95 }), grassD: X(grassTex(T, '#3f8a34', 5), { roughness: 0.95 }), mud: X(mudTex(T), { roughness: 0.22, metalness: 0.05 }), mudD: S({ color: '#3a2014', roughness: 0.3 }),
    navyL: X(lockerTex(T, '#1f3a7a'), { roughness: 0.4, metalness: 0.3 }), grit: X(gritTex(T), { roughness: 0.95 }),
    concrete: S({ color: '#b4aca0', roughness: 0.85 }), asphalt: S({ color: '#6a6a70', roughness: 0.9 }), plaster: S({ color: '#f2e6cc', roughness: 0.85 }), dirt: S({ color: '#c88a52', roughness: 0.95 }),
    white: S({ color: '#f6f6f2', roughness: 0.4 }), cream: S({ color: '#f4ecd8', roughness: 0.5 }), black: S({ color: '#26242c', roughness: 0.5 }), blackG: S({ color: '#1e1c22', roughness: 0.22 }),
    grey: S({ color: '#9aa4b2', roughness: 0.5 }), greyD: S({ color: '#4a5260', roughness: 0.5 }), steel: S({ color: '#c8d2dc', roughness: 0.25, metalness: 0.7 }), chrome: S({ color: '#eef3f8', roughness: 0.1, metalness: 0.9 }),
    galv: S({ color: '#b8c2c8', roughness: 0.35, metalness: 0.65 }), brass: S({ color: '#e0a83a', roughness: 0.3, metalness: 0.55 }),
    red: S({ color: '#d8302a', roughness: 0.45 }), redD: S({ color: '#a82420', roughness: 0.45 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), orange: S({ color: '#ff7a1a', roughness: 0.45 }),
    blue: S({ color: '#2a5ac8', roughness: 0.45 }), navy: S({ color: '#1f2f6a', roughness: 0.5 }), green: S({ color: '#2f8a4a', roughness: 0.55 }), greenW: S({ color: '#2a7a3a', roughness: 0.5 }),
    seatB: S({ color: '#2a5ad0', roughness: 0.45 }), seatR: S({ color: '#d03a2a', roughness: 0.45 }), pad: S({ color: '#1f4a8a', roughness: 0.7 }), padG: S({ color: '#2a6a3a', roughness: 0.75 }),
    bark: S({ color: '#6a4a30', roughness: 0.9 }), leafA: S({ color: '#4fa83a', roughness: 0.85 }), leafB: S({ color: '#3a8a34', roughness: 0.85 }), leafC: S({ color: '#6ac04a', roughness: 0.85 }), leafD: S({ color: '#2f7a3a', roughness: 0.85 }),
    reed: S({ color: '#8ab04a', roughness: 0.8 }), cattail: S({ color: '#7a4a2a', roughness: 0.8 }), rock: S({ color: '#a8988a', roughness: 0.9 }),
    water: S({ color: '#3a8ab0', roughness: 0.12, metalness: 0.1, emissive: '#1a4a5a', emissiveIntensity: 0.2 }),
    glass: S({ color: '#d8f0ff', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }), glassD: S({ color: '#2a3a4a', roughness: 0.08, metalness: 0.3 }),
    plastic: S({ color: '#f4f4f0', roughness: 0.35 }), rubber: S({ color: '#2a2a2e', roughness: 0.8 }), lens: S({ color: '#1a2a4a', roughness: 0.03, metalness: 0.5, emissive: '#2a4a8a', emissiveIntensity: 0.25 }),
    paper: S({ color: '#f4efe0', roughness: 0.85 }), felt: S({ color: '#e0d6c0', roughness: 0.95 }),
    lampW: basic(T, '#fff6dc'), lampR: basic(T, '#ff3a2a'), lampY: basic(T, '#ffd23a'), screenK: basic(T, '#0c1424'),
  };
  for (const k of ['lampW', 'lampR', 'lampY', 'screenK']) M[k].userData.noTone = true; return M; }); }
export const MATS = mats;

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_CLUB50 = { tone: { lit: [1.62, 1.5, 1.32], shade: [0.58, 0.52, 0.64], lift: [0.02, 0.02, 0.028], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 0.97, 0.9],
  env: { hemi: ['#fff4e0', '#7a6a5a', 1.25], sun: ['#fff0d0', 2.7], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#f0e4d0', 30, 160], exp: 1.0 } };
const LIGHT_MICRO = { tone: { lit: [1.55, 1.5, 1.42], shade: [0.6, 0.56, 0.7], lift: [0.03, 0.03, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.5 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff8ec', '#6a5a7a', 1.3], sun: ['#fff4e0', 2.6], fill: 0.55, lamps: 1, envI: 0.45, fog: ['#bfe0f4', 40, 300], exp: 1.0 } };
const LIGHT_CLUBM = { tone: { lit: [1.55, 1.55, 1.58], shade: [0.56, 0.6, 0.76], lift: [0.02, 0.025, 0.04], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.45 }, head: [1, 0.99, 0.98],
  env: { hemi: ['#f4f8ff', '#5a6a8a', 1.3], sun: ['#ffffff', 2.6], fill: 0.5, lamps: 1, envI: 0.45, fog: ['#e4ecf6', 30, 200], exp: 1.0 } };
export const LIGHTS = { club50: LIGHT_CLUB50, micro: LIGHT_MICRO, clubModern: LIGHT_CLUBM };
const room = (T, name, LIGHT, sunDir) => { const root = new T.Group(); root.name = name; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  return { root, k, V, skip: [], lamps: [], light: JSON.parse(JSON.stringify(LIGHT)), sunDir: sunDir.normalize() }; };
const finish = (T, R, kind, update, marks, extra = {}) => { const { root, light, sunDir, lamps, skip } = R; root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind, indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, marks, ...extra }; return root; };

// ================================================================= PEOPLE ============================================
// stand-ins: agent A's coachSpec / umpSpec replace these when ballpark1938.js is READY
export const coachSpec = (o = {}) => ({ bean: true, seed: 431, hat: 'kepi', hatC: '#1f2f6a', trimC: '#1f2f6a', peak: '#1f2f6a', hair: '#5a3a22', costume: { base: '#c4c0b6', buttons: '#1f2f6a', belt: '#1f2f6a', collar: '#1f2f6a', trousers: '#b8b4aa', seed: 431 }, legC: '#b8b4aa', shoe: '#1e1c22', sleeve: '#c4c0b6', ...o });
export const umpSpec = (i = 0, o = {}) => ({ bean: true, seed: 441 + i, hat: 'kepi', hatC: '#1e1c22', trimC: '#1e1c22', peak: '#1e1c22', hair: ['#3a2416', '#8a5a32', '#2a1a12'][i % 3], tache: i % 2 === 1, tacheC: '#5a3a22', costume: { base: '#22232c', collar: '#ffffff', buttons: '#c8c8d0', cravat: '#1e1c22', trousers: '#2a2a34', seed: 441 + i }, legC: '#2a2a34', shoe: '#1e1c22', sleeve: '#22232c', ...o });
export const workerSpec = (o = {}) => ({ bean: true, seed: 451, hat: 'flatcap', hatC: '#6a5a4a', hair: '#3a2416', costume: { base: '#5a7aa8', braces: '#7a4a2a', buttons: '#e8d8b0', trousers: '#4a4a5a', seed: 451 }, legC: '#4a4a5a', shoe: '#2a1a14', sleeve: '#5a7aa8', ...o });
export const waderSpec = (o = {}) => ({ bean: true, seed: 456, hat: 'beanie', hatC: '#e87a1a', hair: '#6a4a2a', stubble: true, costume: { base: '#c83a2a', vstripes: '#8a2018', braces: '#3a5a32', trousers: '#3f5a32', seed: 456 }, legC: '#3f5a32', shoe: '#2a3a22', sleeve: '#c83a2a', ...o });
export const attendantSpec = (o = {}) => ({ bean: true, seed: 461, hat: 'none', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#1f3a7a', collar: '#ffffff', buttons: '#ffffff', trousers: '#2a2a34', seed: 461 }, legC: '#2a2a34', shoe: '#f4f4f0', sleeve: '#1f3a7a', ...o });
export function fingerUp(T) { const g = new T.Group(); const m = new T.Mesh(new T.CapsuleGeometry(0.022, 0.09, 4, 8), new T.MeshToonMaterial({ color: '#5a5466', emissive: '#2a2632' })); m.position.set(0, 0.07, 0.01); g.add(m); noCheck(g); g.name = 'fingerUp'; return g; }
export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }

// ================================================================= PROPS =============================================
// ---- baseball stand-in (r 0.037 * s): shiny white -> dull cream with mud ----
const ballTex = (T) => cache(T, 'ballTex', () => canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  // the figure-eight seam as two sine lobes in equirect, with red V stitches
  const seam = (u) => h / 2 + Math.sin(u * TAU * 2) * h * 0.26; x.strokeStyle = '#e8e2da'; x.lineWidth = 10; x.beginPath(); for (let i = 0; i <= 200; i++) { const u = i / 200; i ? x.lineTo(u * w, seam(u)) : x.moveTo(0, seam(0)); } x.stroke();
  x.strokeStyle = '#d82a22'; x.lineWidth = 5; for (let i = 0; i < 120; i++) { const u = (i + 0.5) / 120, y = seam(u), dy = (seam(u + 0.002) - seam(u - 0.002)) / 0.004 / w, nx = -dy, L = Math.hypot(nx, 1), px = u * w;
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(px - 4, y + s * 4 / L); x.lineTo(px + 4, y + s * 16 / L + nx * 6); x.stroke(); } } }));
const ballMudTex = (T) => cache(T, 'ballMud', () => canvasTex(T, 512, 256, (x, w, h) => { const r = K.rng(9); x.clearRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,80,50,${0.15 + r() * 0.2})`; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, TAU); x.fill(); } }));
export function ball(T, o = {}) { const g = new T.Group(); g.name = 'ball'; const R = 0.037 * (o.s ?? 1);
  const m = new T.MeshStandardMaterial({ map: ballTex(T), roughness: 0.22, color: '#ffffff' }); const m2 = new T.MeshStandardMaterial({ map: ballMudTex(T), transparent: true, opacity: 0, roughness: 0.85, depthWrite: false, color: '#ffffff' });
  const s = new T.Mesh(new T.SphereGeometry(R, 32, 20), m); g.add(s); const s2 = new T.Mesh(new T.SphereGeometry(R * 1.004, 32, 20), m2); g.add(s2); s2.userData.inkClass = 'hidden';
  const W = new T.Color('#ffffff'), CR = new T.Color('#c4a87e');
  g.userData.set = (q = {}) => { const mud = q.mud ?? 0; m.color.copy(W).lerp(CR, mud); m.roughness = lerp(0.18, 0.8, mud); m2.opacity = 0.9 * mud; };
  g.userData.R = R; noCheck(g); return g; }
// ---- the glass jar of mud ----
const jarLabelTex = (T, text) => cache(T, 'jarL' + text, () => canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8302a'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12);
  stencil(x, text, w / 4, h * 0.5, 54, '#c8302a'); stencil(x, text, w * 3 / 4, h * 0.5, 54, '#c8302a'); }));
export function jar(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'mudJar'; const k = makeKit(T, g), R = o.r ?? 0.075, H = o.h ?? 0.2;
  k.cyl(R * 0.94, R * 0.94, H * 0.82, M.mud, 0, H * 0.41, 0, { seg: 24 }); k.cyl(R, R, H * 0.9, M.glass, 0, H * 0.45, 0, { seg: 24, ink: 'cyl' });
  k.cyl(R * 1.04, R * 1.04, H * 0.12, o.lid ? new T.MeshStandardMaterial({ color: o.lid, roughness: 0.35, metalness: 0.4 }) : M.brass, 0, H * 0.94, 0, { seg: 24 });
  const lab = new T.Mesh(new T.CylinderGeometry(R * 1.01, R * 1.01, H * 0.34, 32, 1, true), new T.MeshStandardMaterial({ map: jarLabelTex(T, o.label || 'RUBBING MUD'), roughness: 0.7 })); lab.position.y = H * 0.46; lab.rotation.y = -Math.PI / 2; g.add(lab); lab.userData.inkClass = 'hidden';
  g.userData.H = H; noCheck(g); return g; }
// ---- modern plastic tub ----
const tubLabelTex = (T) => cache(T, 'tubL', () => canvasTex(T, 1024, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  for (const cx of [w * 0.25, w * 0.75]) { x.fillStyle = '#1f3a7a'; x.beginPath(); x.roundRect(cx - 220, 26, 440, 204, 24); x.fill(); stencil(x, 'RUBBING', cx, 92, 70, '#ffffff'); stencil(x, 'MUD', cx, 170, 80, '#ffd23a'); } }));
export function tub(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'mudTub'; const k = makeKit(T, g), R = o.r ?? 0.17, H = o.h ?? 0.2;
  k.cyl(R, R * 0.9, H, M.plastic, 0, H / 2, 0, { seg: 28 }); const lab = new T.Mesh(new T.CylinderGeometry(R * 0.985, R * 0.915, H * 0.62, 40, 1, true), new T.MeshStandardMaterial({ map: tubLabelTex(T), roughness: 0.5 })); lab.position.y = H * 0.48; lab.rotation.y = -Math.PI / 2; lab.scale.setScalar(1.012); g.add(lab); lab.userData.inkClass = 'hidden';
  const lidM = new T.MeshStandardMaterial({ color: o.lid || '#1f3a7a', roughness: 0.4 });
  if (o.open) { k.cyl(R * 0.95, R * 0.95, 0.02, M.mud, 0, H * 0.92, 0, { seg: 28 }); k.cyl(R * 1.03, R * 1.03, 0.025, lidM, 0, H, 0, { seg: 28, open: true }); }
  else k.cyl(R * 1.04, R * 1.04, 0.035, lidM, 0, H + 0.012, 0, { seg: 28 });
  noCheck(g); return g; }
// ---- wooden shipping crate ----
const crateTex = (T, dest) => cache(T, 'crate' + dest, () => K.paint(T, 1024, 512, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = '#d8b07a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const v = i * h / 4; x.fillStyle = sh('#d8b07a', 0.9 + r() * 0.18); x.fillRect(0, v, w, h / 4); x.fillStyle = 'rgba(70,40,20,.6)'; x.fillRect(0, v, w, 5); hx.fillStyle = '#303030'; hx.fillRect(0, v, w, 6);
    for (let k = 0; k < 10; k++) { x.strokeStyle = `rgba(90,50,20,${0.06 + r() * 0.08})`; x.lineWidth = 2; x.beginPath(); const s = v + r() * h / 4; x.moveTo(0, s); x.bezierCurveTo(w * 0.3, s + 5, w * 0.6, s - 5, w, s + 2); x.stroke(); } }
  for (const ex of [26, w - 26]) { x.fillStyle = sh('#c89a62', 0.9); x.fillRect(ex - 22, 0, 44, h); x.fillStyle = 'rgba(70,40,20,.5)'; x.fillRect(ex - 22, 0, 3, h); x.fillRect(ex + 19, 0, 3, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(ex - 22, 0, 44, h); for (let v = 30; v < h; v += 120) { x.fillStyle = '#4a4040'; x.beginPath(); x.arc(ex, v, 5, 0, TAU); x.fill(); } }
  // stencil (a little worn): RUBBING MUD, and the destination line
  x.globalAlpha = 0.92; stencil(x, 'RUBBING MUD', w / 2, h * 0.42, 118, '#3a1e10'); stencil(x, dest, w / 2, h * 0.74, 60, '#a82420'); x.globalAlpha = 1;
  x.fillStyle = 'rgba(216,176,122,.5)'; for (let i = 0; i < 80; i++) x.fillRect(80 + r() * (w - 160), h * 0.3 + r() * h * 0.55, 3 + r() * 10, 2 + r() * 4); }, { strength: 1.3 }));
export function crate(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'crate'; const k = makeKit(T, g), W = 0.62, H = 0.42, D = 0.44, t = crateTex(T, o.dest || 'AMERICAN LEAGUE');
  const side = new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughness: 0.75 });
  k.box(W, 0.03, D, M.crateW, 0, 0.015, 0, { r: 0.004 }); k.box(W, H, 0.025, side, 0, H / 2, D / 2 - 0.0125, { r: 0.004 }); k.box(W, H, 0.025, side, 0, H / 2, -D / 2 + 0.0125, { r: 0.004, rot: [0, Math.PI, 0] });
  for (const sx of [-1, 1]) k.box(0.025, H, D - 0.05, M.crateW, sx * (W / 2 - 0.0125), H / 2, 0, { r: 0.004 });
  for (const sx of [-1, 1]) k.box(0.04, H + 0.01, 0.035, M.crateW, sx * (W / 2 - 0.03), H / 2, D / 2 + 0.006, { r: 0.006 });
  // straw and six jar lids peeking out of the top
  k.box(W - 0.06, 0.02, D - 0.06, new T.MeshStandardMaterial({ color: '#e8c870', roughness: 0.95 }), 0, H - 0.07, 0, { r: 0.006 });
  const lid = M.brass; for (let i = 0; i < 6; i++) k.cyl(0.06, 0.06, 0.035, lid, -0.18 + (i % 3) * 0.18, H - 0.05, (i < 3 ? -1 : 1) * 0.1, { seg: 16 });
  g.userData.H = H; noCheck(g); return g; }
// ---- the pitcher's hand on the ball (ball r 1 at the origin) ----
export function grip(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'grip'; const V = (x, y, z) => new T.Vector3(x, y, z);
  const skin = new T.MeshToonMaterial({ color: o.skin || '#6a6378', emissive: '#2a2632' }), sleeve = new T.MeshStandardMaterial({ color: o.sleeve || '#c4c0b6', roughness: 0.8 }), trim = new T.MeshStandardMaterial({ color: o.trim || '#1f2f6a', roughness: 0.6 });
  const B = ball(T, { s: 1 / 0.037 }); B.rotation.set(0.3, 1.2, 0.4); g.add(B); keepAll(B);
  // wrist / palm behind the ball (-z), forearm and sleeve going back and down
  const palm = new T.Mesh(new T.SphereGeometry(1, 24, 16), skin); palm.scale.set(0.82, 0.7, 0.42); palm.position.set(0, -0.05, -1.18); g.add(palm);
  const arm = new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 2.6, 18), skin); arm.position.set(0, -0.75, -2.35); arm.rotation.x = -1.0; g.add(arm);
  const slv = new T.Mesh(new T.CylinderGeometry(0.62, 0.66, 2.4, 20), sleeve); slv.position.set(0, -1.55, -3.6); slv.rotation.x = -1.0; g.add(slv);
  const band = new T.Mesh(new T.CylinderGeometry(0.635, 0.635, 0.22, 20), trim); band.position.set(0, -0.98, -2.7); band.rotation.x = -1.0; g.add(band);
  // fingers: tubes along the ball surface (index + middle over the top, ring tucked at the side, thumb underneath)
  const fingers = [], strands = [];
  const fingerG = (n) => new T.TubeGeometry(new T.CatmullRomCurve3(n), 24, 0.17, 10, false);
  const mk = (xo, a0, a1, rr, under = false) => { const f = new T.Mesh(new T.BufferGeometry(), skin); g.add(f); const tip = new T.Mesh(new T.SphereGeometry(0.17, 14, 10), skin); g.add(tip); fingers.push({ f, tip, xo, a0, a1, rr, under }); };
  mk(-0.26, -1.9, 0.62, 1.15); mk(0.26, -1.9, 0.58, 1.15); mk(0.72, -1.7, 0.1, 1.12); mk(0.0, -1.5, 0.2, 1.12, true);
  const strandM = new T.MeshStandardMaterial({ color: '#5a341e', roughness: 0.15, metalness: 0.05 });
  for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8), strandM); g.add(s); s.userData.inkClass = 'hidden'; strands.push(s); }
  const pt = (xo, a, rr, under) => { const yz = Math.sqrt(Math.max(0.05, rr * rr - xo * xo)); return under ? V(xo, -Math.cos(a) * yz, Math.sin(a) * yz) : V(xo, Math.cos(a) * yz, Math.sin(a) * yz); };
  g.userData.set = (t, q = {}) => { const kk = q.k ?? 1, lift = q.lift ?? 0; B.userData.set({ mud: q.mud ?? 1 });
    fingers.forEach((F, i) => { const rr = F.rr + 0.12 * (1 - kk) + (i < 2 ? 0.32 * lift : 0), a1 = F.a1 + 0.12 * kk, pts = [];
      for (let j = 0; j <= 6; j++) { const a = lerp(F.a0, a1, j / 6), r2 = j < 2 ? rr + 0.25 * (2 - j) / 2 : rr; pts.push(pt(F.xo, a, r2, F.under)); }
      F.f.geometry.dispose(); F.f.geometry = fingerG(pts); F.tip.position.copy(pts[6]);
      if (i < 2) for (let s = 0; s < 2; s++) { const S = strands[i * 2 + s], on = lift > 0.05; S.visible = on; if (!on) continue; const a = a1 - 0.18 - s * 0.35, top = pt(F.xo + (s - 0.5) * 0.08, a, rr - 0.15, false), bot = pt(F.xo + (s - 0.5) * 0.08, a, 1.0, false);
        S.position.copy(top).add(bot).multiplyScalar(0.5); const d = top.clone().sub(bot), L = d.length(); S.scale.set(1 - 0.5 * lift, Math.max(0.01, L), 1 - 0.5 * lift); S.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } }); };
  g.userData.set(0, {}); g.userData.ball = B; noCheck(g); return g; }
// ---- sandpaper sheet and glue ----
const sandBackTex = (T) => cache(T, 'sandBack', () => canvasTex(T, 640, 500, (x, w, h) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8302a'; x.fillRect(0, 0, w, 120); x.fillRect(0, h - 70, w, 70);
  stencil(x, "WORLD'S", w / 2, 64, 84, '#ffffff'); stencil(x, 'FINEST', w / 2, 200, 120, '#1f2f6a'); stencil(x, 'SANDPAPER', w / 2, 320, 92, '#1f2f6a'); stencil(x, 'GRIT 9000', w / 2, 418, 58, '#d8302a'); stencil(x, 'EXTRA FINE', w / 2, h - 35, 44, '#ffffff'); }));
export function sandpaper(T) { const M = mats(T), g = new T.Group(); g.name = 'sandpaper'; const W = 0.46, H = 0.36;
  const back = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ map: sandBackTex(T), roughness: 0.8 })); back.position.set(0, H / 2, 0.002); g.add(back);
  const front = new T.Mesh(new T.PlaneGeometry(W, H), M.grit); front.position.set(0, H / 2, -0.002); front.rotation.y = Math.PI; g.add(front);
  const edge = new T.Mesh(new T.BoxGeometry(W, H, 0.003), M.paper); edge.position.set(0, H / 2, 0); edge.scale.set(1.004, 1.004, 1); g.add(edge);
  g.userData.W = W; g.userData.H = H; noCheck(g); return g; }
export function glue(T) { const M = mats(T), g = new T.Group(); g.name = 'glue'; const body = new T.Group(); g.add(body); const k = makeKit(T, body);
  k.lathe([[0.001, 0], [0.05, 0], [0.056, 0.02], [0.056, 0.13], [0.045, 0.16], [0.02, 0.175], [0.001, 0.178]], M.plastic, 0, 0, 0, { seg: 24 });
  const labT = cache(T, 'glueL', () => canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); stencil(x, 'GLUE', w / 4, h / 2, 96, '#d8302a'); stencil(x, 'GLUE', w * 3 / 4, h / 2, 96, '#d8302a'); }));
  const lab = new T.Mesh(new T.CylinderGeometry(0.0575, 0.0575, 0.07, 32, 1, true), new T.MeshStandardMaterial({ map: labT, roughness: 0.5 })); lab.position.y = 0.075; lab.rotation.y = -Math.PI / 2; body.add(lab); lab.userData.inkClass = 'hidden';
  k.cyl(0.024, 0.024, 0.03, M.orange, 0, 0.19, 0, { seg: 14 }); k.cyl(0.004, 0.018, 0.05, M.orange, 0, 0.23, 0, { seg: 12 });
  g.userData.marks = { nozzle: new T.Vector3(0, 0.258, 0) };
  g.userData.set = (t, q = {}) => { const s = q.squeeze ?? 0; body.scale.set(1 + 0.12 * s, 1 - 0.06 * s, 1 - 0.18 * s); g.rotation.z = (q.tip ?? 0) * 2.1; };
  g.userData.nozzleW = () => { g.updateMatrixWorld(true); return body.localToWorld(g.userData.marks.nozzle.clone()); };
  noCheck(g); return g; }
export function glueBlob(T) { const g = new T.Group(); g.name = 'glueBlob'; const m = new T.MeshStandardMaterial({ color: '#fbfbf6', roughness: 0.08, emissive: '#d8e0e8', emissiveIntensity: 0.15 });
  const blob = new T.Mesh(new T.SphereGeometry(1, 20, 12), m); g.add(blob); const str = new T.Mesh(new T.CylinderGeometry(0.006, 0.008, 1, 10), m); g.add(str);
  g.userData.set = (k, from, to, flow) => { const R = 0.055 * Math.cbrt(clamp(k)); blob.visible = k > 0.01; blob.position.copy(to).add(new T.Vector3(0, R * 0.25, 0)); blob.scale.set(Math.max(1e-3, R), Math.max(1e-3, R * 0.45), Math.max(1e-3, R));
    str.visible = (flow ?? 0) > 0.05; if (str.visible) { const d = to.clone().sub(from), L = d.length(); str.position.copy(from).addScaledVector(d, 0.5); str.scale.set(flow, L, flow); str.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); } };
  noCheck(g); return g; }
// ---- the shovel (origin at the top of the handle, the blade at -y) ----
export function shovel(T) { const M = mats(T), g = new T.Group(); g.name = 'shovel'; const k = makeKit(T, g);
  k.cyl(0.018, 0.02, 1.25, M.woodL, 0, -0.62, 0, { seg: 10 }); k.box(0.12, 0.03, 0.03, M.woodL, 0, 0.0, 0, { r: 0.01 });
  const blade = k.box(0.22, 0.28, 0.018, M.steel, 0, -1.38, 0.0, { r: 0.008 }); k.cyl(0.03, 0.022, 0.1, M.steel, 0, -1.22, 0, { seg: 10 });
  const lump = new T.Mesh(new T.SphereGeometry(0.13, 14, 10), M.mud); lump.scale.set(1, 0.55, 0.8); lump.position.set(0, -1.38, 0.06); g.add(lump);
  g.userData.marks = { blade: new T.Vector3(0, -1.4, 0) }; g.userData.lump = (on) => { lump.visible = on; }; noCheck(g); return g; }
// ---- buckets ----
export function bucket(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'bucket'; const k = makeKit(T, g), pl = !!o.plastic, R = pl ? 0.15 : 0.16, H = pl ? 0.38 : 0.3;
  const shell = k.cyl(R, R * 0.82, H, pl ? M.plastic : new T.MeshStandardMaterial({ color: '#aab4bc', roughness: 0.45, metalness: 0.35 }), 0, H / 2, 0, { seg: 28, open: true });
  k.cyl(R * 0.82, R * 0.82, 0.01, pl ? M.plastic : M.galv, 0, 0.005, 0, { seg: 24 });
  for (const y of pl ? [H * 0.3, H * 0.6, H * 0.92] : [H * 0.2, H * 0.95]) k.cyl(R * (1 - 0.18 * (1 - y / H)) + 0.006, R * (1 - 0.18 * (1 - y / H)) + 0.006, 0.014, pl ? M.plastic : M.galv, 0, y, 0, { seg: 28, open: true });
  const fill = new T.Mesh(new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), cache(T, 'bucketMud', () => { const t = mudTex(T, 6); return new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, color: '#8a6a58', roughness: 0.42, envMapIntensity: 0.3 }); })); g.add(fill); fill.userData.noCheck = true;
  const lining = new T.Mesh(new T.CylinderGeometry(R * 0.97, R * 0.8, H * 0.98, 28, 1, true), new T.MeshStandardMaterial({ color: pl ? '#d8d8d4' : '#8a949a', roughness: 0.5, side: T.BackSide })); lining.position.y = H * 0.49; g.add(lining); lining.userData.inkClass = 'hidden';
  k.tube([[-R, H * 0.9, 0], [-R * 0.6, H * 1.45, 0], [0, H * 1.6, 0], [R * 0.6, H * 1.45, 0], [R, H * 0.9, 0]], 0.006, M.greyD, { segs: 16, radial: 6 });
  g.userData.setFill = (f) => { const h = Math.max(0.01, H * 0.93 * clamp(f)), rr = R * (0.82 + 0.18 * h / H) * 0.96; fill.scale.set(rr, 1, rr); fill.position.y = h; fill.visible = f > 0.01; };
  g.userData.setFill(o.fill ?? 0.85); g.userData.H = H; noCheck(g); return g; }

// ================================================================= SETS ==============================================
// ---- foliage helpers (bevelled blobs with ink) ----
function tree(T, k, M, r, x, z, h = 7, R = 2.6, p) { const g = k.group(x, 0, z, r() * TAU, p);
  k.tube([[0, 0, 0], [0.15, h * 0.4, 0.05], [-0.1, h * 0.72, 0]], 0.16 * h / 7, M.bark, { p: g, segs: 8, radial: 6, ink: 'cyl' });
  const L = [M.leafA, M.leafB, M.leafC, M.leafD]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), d = R * (0.25 + r() * 0.45), s = R * (0.5 + r() * 0.3);
    const b = k.mesh(new T.IcosahedronGeometry(s, 1), L[(i + Math.floor(r() * 4)) % 4], Math.cos(a) * d, h * 0.72 + (r() - 0.3) * R * 0.7, Math.sin(a) * d, { p: g, ink: 'box' }); b.scale.set(1, 0.78, 1); }
  k.mesh(new T.IcosahedronGeometry(R * 0.7, 1), M.leafC, 0, h * 0.72 + R * 0.55, 0, { p: g, ink: 'box' }).scale.set(1, 0.75, 1); return g; }
function willow(T, k, M, r, x, z, h = 6, p) { const g = k.group(x, 0, z, r() * TAU, p); k.tube([[0, 0, 0], [0.3, h * 0.45, 0.15], [0.1, h * 0.8, 0]], 0.22 * h / 6, M.bark, { p: g, segs: 8, radial: 7, ink: 'cyl' });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + r() * 0.3, R = 1.6 + r() * 1.1; const s = k.mesh(new T.ConeGeometry(0.5, 3.4 + r(), 6), i % 2 ? M.leafB : M.leafC, Math.cos(a) * R, h * 0.62, Math.sin(a) * R, { p: g, ink: 'cyl' }); s.rotation.set(Math.PI + Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); }
  k.mesh(new T.IcosahedronGeometry(2.0, 1), M.leafB, 0, h * 0.92, 0, { p: g, ink: 'box' }).scale.set(1.2, 0.55, 1.2); return g; }
function reeds(T, k, M, r, x, y, z, n = 8, p) { const g = k.group(x, y, z, r() * TAU, p); for (let q = 0; q < n; q++) { const h = 0.7 + r() * 0.8, bx = (r() - 0.5) * 0.5, bz = (r() - 0.5) * 0.5;
  k.tube([[bx, 0, bz], [bx + 0.04, h * 0.6, bz], [bx + 0.12, h, bz + 0.04]], 0.018, M.reed, { p: g, segs: 6, radial: 4 }); if (q % 3 === 0) k.cyl(0.035, 0.035, 0.2, M.cattail, bx + 0.1, h * 0.86, bz + 0.03, { p: g, seg: 8 }); } return g; }

// ---- 1. the 1940s shipping yard ----
const wallSignTex = (T) => cache(T, 'yardSign', () => canvasTex(T, 1024, 300, (x, w, h) => { x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a82420'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
  stencil(x, 'BASEBALL RUBBING MUD', w / 2, 110, 92, '#a82420'); stencil(x, 'SHIPPING  -  ALL LEAGUES', w / 2, 210, 58, '#1f2f6a'); }));
const truckDoorTex = (T) => cache(T, 'truckDoor', () => canvasTex(T, 512, 256, (x, w, h) => { x.fillStyle = '#d8302a'; x.fillRect(0, 0, w, h); stencil(x, 'JERSEY', w / 2, 90, 80, '#ffd23a', { stroke: '#7a1a14', sw: 10 }); stencil(x, 'FREIGHT CO.', w / 2, 180, 56, '#ffffff'); }));
export function truck40(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'truck40'; const k = makeKit(T, g);   // along +x: rear at x 0, cab at the +x end
  const red = M.red, BY = 1.05;
  // chassis, bed (planks) and stake sides (open at the rear and toward +z so crates read)
  k.box(4.6, 0.25, 1.9, M.black, 2.3, 0.72, 0, { r: 0.03 }); k.box(3.4, 0.1, 2.1, M.wood, 1.7, BY - 0.05, 0, { r: 0.02, uv: 1 });
  for (let i = 0; i <= 5; i++) k.box(0.08, 0.7, 0.08, M.wood, 0.05 + i * 0.66, BY + 0.35, -1.02, { r: 0.015 }); k.box(3.4, 0.12, 0.06, M.wood, 1.7, BY + 0.62, -1.03, { r: 0.015 }); k.box(3.4, 0.12, 0.06, M.wood, 1.7, BY + 0.3, -1.03, { r: 0.015 });
  for (let i = 0; i <= 2; i++) k.box(0.08, 0.7, 0.08, M.wood, 3.35, BY + 0.35, -0.9 + i * 0.9, { r: 0.015 });
  // cab: rounded body, long hood, round fenders, a grille, headlights, windscreen and side windows
  k.box(1.5, 1.3, 1.9, red, 4.15, 1.6, 0, { r: 0.18 }); k.box(1.4, 0.75, 1.5, red, 5.45, 1.25, 0, { r: 0.2 }); k.box(1.45, 0.05, 1.55, M.redD, 5.45, 1.62, 0, { r: 0.02 });
  k.box(0.08, 0.7, 1.1, M.chrome, 6.17, 1.2, 0, { r: 0.03 }); for (let i = 0; i < 7; i++) k.box(0.1, 0.62, 0.03, M.greyD, 6.2, 1.2, -0.45 + i * 0.15, { r: 0.008 });
  for (const sz of [-0.62, 0.62]) { k.sph(0.16, M.chrome, 6.15, 1.42, sz, { seg: 14 }); k.mesh(new T.CircleGeometry(0.12, 18), M.lampW, 6.3, 1.42, sz, { rot: [0, Math.PI / 2, 0], ink: 'none' }); }
  k.box(0.9, 0.55, 0.04, M.glassD, 4.3, 1.95, 0.96, { r: 0.08 }); k.box(0.06, 0.5, 1.5, M.glassD, 4.92, 1.95, 0, { r: 0.04 });
  const door = new T.Mesh(new T.PlaneGeometry(0.9, 0.45), new T.MeshStandardMaterial({ map: truckDoorTex(T), roughness: 0.45 })); door.position.set(4.2, 1.35, 0.957); g.add(door); door.userData.inkClass = 'hidden';
  for (const [x, z] of [[0.9, 1], [0.9, -1], [5.3, 1], [5.3, -1]]) { k.cyl(0.46, 0.46, 0.3, M.rubber, x, 0.46, z * 0.88, { rot: [Math.PI / 2, 0, 0], seg: 22 }); k.cyl(0.2, 0.2, 0.32, M.cream, x, 0.46, z * 0.88, { rot: [Math.PI / 2, 0, 0], seg: 16 });
    const f = k.cyl(0.6, 0.6, 0.42, x > 3 ? red : M.black, x, 0.62, z * 0.9, { rot: [Math.PI / 2, 0, 0], seg: 22, open: false }); f.scale.set(1, 1, 0.55); }
  k.box(0.6, 0.05, 0.25, M.chrome, 4.8, 0.62, 1.0, { r: 0.02 });
  g.userData.BY = BY; return g; }
export function shipYard(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'shipYard'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 21), skip = [];
  { const g = new T.PlaneGeometry(240, 240).rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 60); const m = k.mesh(g, M.concrete, 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette' }); m.userData.noCheck = true; }
  // the warehouse: brick wall z -4.2 with a big loading door, a painted sign, a canopy and lamps; more buildings left and right
  const ZW = -4.2; k.box(26, 9, 0.5, M.brick, 0, 4.5, ZW - 0.25, { r: 0, uv: 1.6, cls: 'silhouette' }); k.box(3.4, 3.4, 0.2, M.black, -0.6, 1.7, ZW + 0.02, { r: 0.02 });
  for (let i = 0; i < 6; i++) k.box(0.6, 3.3, 0.05, M.greyD, -2.0 + i * 0.6 + 0.3, 1.7, ZW + 0.1, { r: 0.01 }); k.box(3.8, 0.22, 0.3, M.greyD, -0.6, 3.5, ZW + 0.15, { r: 0.03 });
  const sign = new T.Mesh(new T.PlaneGeometry(7, 2.05), new T.MeshStandardMaterial({ map: wallSignTex(T), roughness: 0.8 })); sign.position.set(-0.4, 5.6, ZW + 0.03); root.add(sign); sign.userData.inkClass = 'hidden';
  for (const x of [-6.5, 4.5, 8]) { k.box(1.4, 1.8, 0.1, M.glassD, x, 5.6, ZW + 0.03, { r: 0.02 }); k.box(1.6, 0.12, 0.2, M.cream, x, 4.65, ZW + 0.1, { r: 0.02 }); }
  k.box(1.8, 2.6, 0.1, M.greenW, -6.5, 1.3, ZW + 0.06, { r: 0.02 }); k.box(1.4, 0.12, 0.12, M.brass, -6.0, 1.3, ZW + 0.12, { r: 0.02 });
  k.box(18, 0.14, 1.6, M.greenW, 0, 4.0, ZW + 0.8, { r: 0.03 }); for (const x of [-4, 4]) { k.cyl(0.05, 0.05, 0.9, M.black, x, 3.6, ZW + 0.5, { seg: 8 }); const l = k.cyl(0.25, 0.08, 0.2, M.greenW, x, 3.2, ZW + 0.5, { seg: 14 }); }
  k.box(14, 13, 8, M.brick, -22, 6.5, -6, { r: 0, uv: 1.6 }); k.box(12, 11, 8, M.brick, 20, 5.5, -8, { r: 0, uv: 1.6 }); k.box(40, 22, 6, M.concrete, 0, 11, -24, { r: 0 });
  for (let i = 0; i < 8; i++) k.cyl(0.6, 0.6, 9, M.brick, -30 + i * 9, 13 + r() * 4, -26, { seg: 12 });
  // pallets of crates by the door (the pick-up stack is the front-left one)
  const CR = []; const crateAt = (x, y, z, ry, dest) => { const c = crate(T, { dest }); c.position.set(x, y, z); c.rotation.y = ry; root.add(c); CR.push(c); return c; };
  for (const [px, pz, n, dests] of [[-2.6, -2.6, 3, ['CHICAGO', 'DETROIT', 'BOSTON']], [-3.5, -1.5, 2, ['ST. LOUIS', 'NEW YORK']], [-1.4, -3.4, 4, ['CLEVELAND', 'WASHINGTON', 'PHILADELPHIA', 'CHICAGO']]]) {
    k.box(1.3, 0.14, 1.0, M.woodL, px, 0.07, pz, { r: 0.01 }); for (let i = 0; i < n; i++) crateAt(px + (i % 2 ? 0.32 : -0.32) * (n > 1 ? 1 : 0), 0.14 + Math.floor(i / 2) * 0.43, pz + (i % 2) * 0.05, (r() - 0.5) * 0.1, dests[i % dests.length]); }
  const TR = truck40(T); TR.position.set(1.9, 0, -1.6); root.add(TR);
  for (let i = 0; i < 3; i++) crateAt(2.45 + (i % 2) * 0.68, TR.userData.BY, -2.1 + (i > 1 ? 0.55 : 0), 0.02 * i, ['BOSTON', 'NEW YORK', 'DETROIT'][i]);
  // barrels, a hand truck, a lamp post, a hydrant, far telephone poles
  for (const [x, z] of [[-5.2, -3.4], [-5.9, -3.0], [-5.5, -2.4]]) { k.cyl(0.32, 0.32, 0.9, M.wood, x, 0.45, z, { seg: 16 }); for (const y of [0.15, 0.75]) k.cyl(0.335, 0.335, 0.05, M.greyD, x, y, z, { seg: 16 }); }
  { const g = k.group(-4.3, 0, -2.0, 0.4); k.box(0.5, 0.04, 0.3, M.steel, 0, 0.04, 0.1, { p: g, r: 0.01 }); for (const sx of [-0.2, 0.2]) k.cyl(0.02, 0.02, 1.3, M.redD, sx, 0.7, -0.02, { p: g, rot: [-0.15, 0, 0], seg: 8 }); for (const sx of [-0.25, 0.25]) k.cyl(0.13, 0.13, 0.06, M.rubber, sx, 0.13, -0.08, { p: g, rot: [0, 0, Math.PI / 2], seg: 16 }); }
  k.cyl(0.08, 0.12, 4.6, M.black, -8.5, 2.3, 1.5, { seg: 10 }); k.sph(0.3, M.cream, -8.5, 4.8, 1.5, { seg: 14 }); k.cyl(0.2, 0.25, 0.7, M.red, 7.5, 0.35, 0.8, { seg: 12 }); k.sph(0.2, M.red, 7.5, 0.72, 0.8, { seg: 12 });
  for (let i = 0; i < 5; i++) { k.cyl(0.14, 0.18, 10, M.bark, -40 + i * 22, 5, 14, { seg: 8 }); k.box(2.4, 0.14, 0.14, M.bark, -40 + i * 22, 9.2, 14, { r: 0.02 }); }
  for (let i = 0; i < 6; i++) tree(T, k, M, r, -36 + i * 14 + r() * 4, 22 + r() * 6, 8 + r() * 3, 3.2);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const stack = CR[0].position.clone().add(V(0, CR[0].userData.H, 0)), BED = V(1.9 + 0.5, TR.userData.BY, -1.6 + 0.35);
  root.userData = { kind: 'shipYard', skipTone: skip, fog: ['#d8e4f0', 60, 600], update: () => {}, marks: { stack, walkA: V(-1.7, 0, -1.6), walkB: V(1.35, 0, -0.95), bed: BED, truck: V(4, 0, -1.6), door: V(-0.6, 0, ZW) } };
  return root; }

// ---- 2. the 1950s clubhouse with the pennant wall ----
export const TEAMS = [['HAWKS', '#d8302a', '#ffffff'], ['COMETS', '#1f3a8a', '#ffd23a'], ['MINERS', '#2a7a3a', '#ffffff'], ['GULLS', '#ffffff', '#1f6ad0'], ['BARONS', '#6a2a8a', '#ffd23a'], ['FOXES', '#ff7a1a', '#1f2f6a'],
  ['OWLS', '#1e1c22', '#ff7a1a'], ['RIVETS', '#c8a02a', '#1e1c22'], ['LYNX', '#2a8ad0', '#ffffff'], ['KESTRELS', '#a82420', '#ffd23a'], ['BOLTS', '#ffd23a', '#1f2f6a'], ['ACES', '#1f6a6a', '#ffffff']];
const pennantTex = (T, name, bg, fg) => cache(T, 'pen' + name, () => canvasTex(T, 512, 192, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.fillRect(0, 0, 44, h); x.fillStyle = bg === '#ffffff' ? '#e0e0e0' : sh(bg, 0.8); x.fillRect(44, 0, 8, h);
  x.save(); x.translate(250, h / 2); const fs = Math.min(76, 520 / (name.length + 1.2)); stencil(x, name, 0, 4, fs, fg, { stroke: bg === '#ffffff' || bg === '#ffd23a' ? '#1e1c22' : INKC, sw: 6 }); x.restore(); }));
export function clubhouse50(T, o = {}) { const M = mats(T), R = room(T, 'clubhouse50', LIGHT_CLUB50, new T.Vector3(0.5, 0.8, 0.6)), { root, k, V, skip, lamps } = R, r = K.rng(5);
  const ZB = -2.2, HC = 3.6, XL = -4, XR = 4;
  k.box(XR - XL, 0.1, 7, M.concrete, 0, -0.05, 1.2, { r: 0, cls: 'silhouette' }); k.box(XR - XL + 0.4, 0.14, 7, M.plaster, 0, HC + 0.07, 1.2, { r: 0 }); for (let i = 0; i < 5; i++) k.box(0.18, 0.24, 7, M.wood, -3.2 + i * 1.6, HC - 0.12, 1.2, { r: 0.01 }); k.box(XR - XL, HC, 0.12, M.plaster, 0, HC / 2, ZB - 0.06, { r: 0, cls: 'silhouette' });
  k.box(XR - XL, 1.2, 0.04, M.panel, 0, 0.6, ZB + 0.02, { r: 0, uv: 1.2 }); k.box(XR - XL, 0.08, 0.08, M.wood, 0, 1.22, ZB + 0.05, { r: 0.01 }); k.box(XR - XL, 0.12, 0.06, M.wood, 0, HC - 0.3, ZB + 0.04, { r: 0.01 });
  for (const sx of [-1, 1]) k.box(0.12, HC, 4.5, M.plaster, sx * XR, HC / 2, ZB + 2.2, { r: 0, cls: 'silhouette' });
  // pennant grid: 4 columns x 3 rows on the upper wall, each with a little bulb at its pole end
  const PEN = [], penPos = [];
  const shp = new T.Shape(); shp.moveTo(0, -0.17); shp.lineTo(0.95, 0); shp.lineTo(0, 0.17); shp.closePath();
  for (let i = 0; i < 12; i++) { const c = i % 3, rw = Math.floor(i / 3), x = -1.85 + c * 1.4, y = 3.2 - rw * 0.5, [nm, bg, fg] = TEAMS[i];
    const geo = new T.ShapeGeometry(shp); const uv = geo.attributes.uv, p = geo.attributes.position; for (let j = 0; j < uv.count; j++) uv.setXY(j, p.getX(j) / 0.95, (p.getY(j) + 0.17) / 0.34);
    const mat = new T.MeshStandardMaterial({ map: pennantTex(T, nm, bg, fg), roughness: 0.9, side: T.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0, emissiveMap: pennantTex(T, nm, bg, fg) });
    const pm = new T.Mesh(geo, mat); pm.position.set(x, y, ZB + 0.03); pm.rotation.z = -0.06 + (r() - 0.5) * 0.06; root.add(pm); keepAll(pm); const rz = pm.rotation.z;
    k.cyl(0.012, 0.012, 0.42, M.wood, x - 0.01, y, ZB + 0.035, { seg: 6 });
    const bulb = new T.Mesh(new T.SphereGeometry(0.045, 12, 8), new T.MeshBasicMaterial({ color: '#4a4440', toneMapped: false })); bulb.position.set(x - 0.08, y + 0.24, ZB + 0.06); root.add(bulb); hidden(bulb); skip.push(bulb);
    PEN.push({ pm, mat, bulb, rz }); penPos.push(V(x + 0.45, y, ZB + 0.05)); }
  // lockers (left), a coat rack, a clock, a bench (centre), the table (right) with jars and a wire basket of balls
  for (let i = 0; i < 3; i++) { const x = XL + 0.45 + i * 0.62; k.box(0.58, 2.0, 0.5, M.greenW, x, 1.0, ZB + 0.3, { r: 0.015 }); for (let j = 0; j < 5; j++) k.box(0.3, 0.02, 0.01, M.greyD, x, 1.6 + j * 0.05, ZB + 0.555, { r: 0.002 }); k.box(0.04, 0.12, 0.03, M.chrome, x + 0.2, 1.1, ZB + 0.56, { r: 0.008 }); }
  k.box(3.0, 0.08, 0.42, M.woodL, 0.2, 0.45, ZB + 0.55, { r: 0.02 }); for (const sx of [-1.3, 0, 1.3]) k.box(0.08, 0.42, 0.36, M.wood, 0.2 + sx, 0.21, ZB + 0.55, { r: 0.01 });
  for (let i = 0; i < 3; i++) { const x = 2.2 + i * 0.35; k.cyl(0.015, 0.015, 0.2, M.brass, x, 1.75, ZB + 0.1, { rot: [Math.PI / 2, 0, 0], seg: 6 }); }
  { const cg = k.group(2.4, 0, -0.9, 0); k.box(1.4, 0.06, 0.8, M.wood, 0, 0.8, 0, { p: cg, r: 0.02 }); for (const [sx, sz] of [[-0.62, -0.33], [0.62, -0.33], [-0.62, 0.33], [0.62, 0.33]]) k.box(0.06, 0.78, 0.06, M.wood, sx, 0.39, sz, { p: cg, r: 0.01 });
    for (let i = 0; i < 9; i++) k.sph(0.037, M.white, 0.35 + (i % 3) * 0.08, 0.86 + Math.floor(i / 3) * 0.03, -0.18 + Math.floor(i / 3) * 0.06 + (i % 2) * 0.02, { seg: 10, p: cg }); k.cyl(0.16, 0.14, 0.12, M.greyD, 0.43, 0.88, -0.12, { p: cg, seg: 14, open: true }); }
  const JARS = []; for (const [x, z] of [[2.0, -1.12], [2.18, -1.0], [-0.55, ZB + 0.6]]) { const j = jar(T); j.position.set(x, x < 0 ? 0.49 : 0.83, z); root.add(j); keepAll(j); JARS.push(j); }
  // ceiling lamp
  { k.cyl(0.01, 0.01, 0.5, M.black, 0.3, HC - 0.25, -0.2, { seg: 6 }); k.cyl(0.32, 0.08, 0.2, M.greenW, 0.3, HC - 0.55, -0.2, { seg: 18, open: true }); const b = k.sph(0.08, M.lampW, 0.3, HC - 0.62, -0.2, { seg: 12 }); hidden(b); skip.push(b); }
  const dimC = new T.Color('#8a8490'), litC = new T.Color('#ffffff'), offB = new T.Color('#4a4440'), onB = new T.Color('#fff0a0');
  const update = (t, s, q = {}) => { const lit = q.lit ?? 14; PEN.forEach((P, i) => { const kk = clamp((lit - i) / 2); P.pm.rotation.z = P.rz + 0.025 * Math.sin(t * 1.6 + i); P.mat.color.copy(dimC).lerp(litC, kk); P.mat.emissiveIntensity = 0.28 * kk; P.bulb.material.color.copy(offB).lerp(onB, kk); }); };
  update(0, null, {});
  const marks = { wall: V(0.02, 2.45, ZB), bench: V(0.2, 0, ZB + 0.55), ump1: V(-0.35, 0, ZB + 0.5), ump2: V(0.75, 0, ZB + 0.5), jar: V(-0.55, 0.49, ZB + 0.6), table: V(2.4, 0.83, -0.9), you: V(1.5, 0, -0.75) };
  return finish(T, R, 'clubhouse50', update, marks, { penPos: (i) => penPos[i].clone() }); }

// ---- 3. under the lens: clay flakes and sand grains ----
export function mudMicro(T, o = {}) { const M = mats(T), R = room(T, 'mudMicro', LIGHT_MICRO, new T.Vector3(-0.4, 0.8, 0.7)), { root, k, V, skip } = R, r = K.rng(o.seed ?? 8);
  const CY = 2.3, RR = 2.1;
  // the studio: a sky-blue wall with soft dots, a floor, the brass-rimmed lens disc (mud-brown inside)
  const wallT = canvasTex(T, 512, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7ec4f0'); g.addColorStop(1, '#bfe4f8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.25)'; for (let j = 0; j < 22; j++) for (let i = 0; i < 11; i++) { x.beginPath(); x.arc(i * 48 + (j % 2) * 24, j * 48, 6, 0, TAU); x.fill(); } });
  const wall = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshBasicMaterial({ map: wallT, toneMapped: false })); wall.position.set(0, 2.5, -1.6); wall.scale.set(1.6, 1.6, 1); root.add(wall); hidden(wall); skip.push(wall);
  const discT = canvasTex(T, 1024, 1024, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w / 2); g.addColorStop(0, '#a86a40'); g.addColorStop(0.7, '#8a5232'); g.addColorStop(1, '#5a321e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rr = K.rng(4); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '60,30,15' : '230,190,140'},${0.08 + rr() * 0.12})`; x.beginPath(); x.ellipse(rr() * w, rr() * h, 6 + rr() * 22, 3 + rr() * 8, rr() * 3, 0, TAU); x.fill(); } });
  const disc = new T.Mesh(new T.CircleGeometry(RR, 64), new T.MeshBasicMaterial({ map: discT, toneMapped: false })); disc.position.set(0, CY, -1.0); root.add(disc); hidden(disc); skip.push(disc);
  k.mesh(new T.TorusGeometry(RR + 0.06, 0.16, 16, 72), M.brass, 0, CY, -0.95, { ink: 'none' }); k.mesh(new T.TorusGeometry(RR + 0.26, 0.07, 12, 72), M.black, 0, CY, -1.0, { ink: 'none' });
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.box(0.06, 0.18, 0.08, M.black, Math.cos(a) * (RR + 0.4), CY + Math.sin(a) * (RR + 0.4), -1.0, { r: 0.01, rot: [0, 0, a] }); }
  // the floating particles (kept, animated)
  const P = new T.Group(); root.add(P); keepAll(P);
  const clayMs = ['#c87a4a', '#b0603a', '#d8925a', '#a8582e'].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  const flakes = []; const hexS = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.2, rr = 1 + (h01(i) - 0.5) * 0.25; i ? hexS.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : hexS.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } hexS.closePath();
  const hexG = new T.ExtrudeGeometry(hexS, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 1 }); hexG.translate(0, 0, -0.06);
  for (let i = 0; i < 30; i++) { let x, y; do { x = (r() * 2 - 1) * RR * 0.9; y = (r() * 2 - 1) * RR * 0.9; } while (x * x + y * y > RR * RR * 0.72);
    const m = new T.Mesh(hexG, clayMs[i % 4]); const s = 0.17 + r() * 0.13; m.scale.set(s, s * (0.75 + r() * 0.4), s); P.add(m); m.userData.inkClass = undefined;
    flakes.push({ m, x, y: y + CY, z: -0.7 + r() * 0.9, rx: (r() - 0.5) * 1.6, ry: (r() - 0.5) * 1.6, rz: r() * TAU, ph: r() * TAU, s, d: r() }); }
  const sandMs = ['#f4e4a0', '#fff2c0', '#e8c870'].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.05, emissive: '#806a30', emissiveIntensity: 0 }));
  const grains = []; const GP = [[-1.05, 0.55], [0.85, 0.9], [-0.3, -0.6], [1.15, -0.45], [0.2, 1.35], [-1.3, -0.35], [0.35, 0.05]];
  GP.forEach(([x, y], i) => { const g = new T.Mesh(new T.DodecahedronGeometry(1, 0), sandMs[i % 3]); const s = 0.26 + h01(i + 4) * 0.1; g.scale.set(s, s * 0.85, s * 0.9); P.add(g); grains.push({ m: g, x, y: y + CY, z: -0.1 + h01(i) * 0.4, s, ph: h01(i + 9) * TAU }); });
  // sticky goo strands between neighbouring flakes (glossy), off until q.sticky
  const gooM = new T.MeshStandardMaterial({ color: '#8a4a26', roughness: 0.12, metalness: 0.05 }); const goo = [];
  for (let i = 0; i < 14; i++) { const a = flakes[i], b = flakes[(i * 7 + 3) % 30]; const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 8), gooM); P.add(m); m.userData.inkClass = 'hidden'; goo.push({ m, a, b }); }
  const pos = (f, t, q) => { const dr = 0.06 * Math.sin(t * 0.7 + f.ph), st = q.sticky ?? 0; return V(lerp(f.x, f.x * 0.82, st) + dr, lerp(f.y, CY + (f.y - CY) * 0.82, st) + 0.05 * Math.cos(t * 0.6 + f.ph), f.z); };
  const update = (t, s, q = {}) => { const cl = q.clay ?? 1, sd = q.sand ?? 1, st = q.sticky ?? 0;
    flakes.forEach((f, i) => { const kk = clamp(cl * 1.6 - f.d * 0.6), p = pos(f, t, q); f.m.visible = kk > 0.01; f.m.position.copy(p); f.m.rotation.set(f.rx + 0.15 * Math.sin(t * 0.5 + f.ph), f.ry + 0.1 * Math.cos(t * 0.4 + f.ph), f.rz + t * 0.12 * (f.d - 0.5));
      const sc = f.s * kk * (1 + 0.1 * st); f.m.scale.set(Math.max(1e-3, sc), Math.max(1e-3, sc * 0.9), Math.max(1e-3, sc)); });
    clayMs.forEach(m => { m.roughness = lerp(0.6, 0.12, st); });
    grains.forEach((g, i) => { const kk = clamp(sd * 1.5 - i * 0.07), pop = kk * (1 + 0.25 * Math.sin(Math.PI * clamp(kk * 1.2))); g.m.visible = kk > 0.01; g.m.position.set(g.x + 0.03 * Math.sin(t * 0.9 + g.ph), g.y + 0.04 * Math.cos(t * 0.8 + g.ph), g.z + 0.25);
      g.m.rotation.set(t * 0.3 + g.ph, t * 0.4 + g.ph * 2, 0); const sc = g.s * pop; g.m.scale.set(Math.max(1e-3, sc), Math.max(1e-3, sc * 0.85), Math.max(1e-3, sc * 0.9)); });
    sandMs.forEach(m => { m.emissiveIntensity = 0.35 * (q.glint ?? 0); });
    goo.forEach((G, i) => { const on = clamp(st * 1.4 - i * 0.03); G.m.visible = on > 0.02; if (!G.m.visible) return; const a = pos(G.a, t, q), b = pos(G.b, t, q), d = b.clone().sub(a), L = d.length(); if (L > 1.3) { G.m.visible = false; return; }
      const w = 0.035 * on; G.m.position.copy(a).addScaledVector(d, 0.5); G.m.scale.set(w, L, w); G.m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }); };
  update(0, null, {});
  const marks = { lens: V(0, CY, -1.0), clayL: V(-0.9, CY + RR + 0.55, -0.6), sandL: V(0.9, CY - RR - 0.5, -0.6), grain: V(GP[1][0], GP[1][1] + CY, 0.15) };
  return finish(T, R, 'mudMicro', update, marks); }

// ---- 4. the hidden creek (today: NO TRESPASSING sign, buckets, a dug mud face) ----
const noTrespassTex = (T) => cache(T, 'noTres', () => canvasTex(T, 640, 400, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8261c'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28);
  stencil(x, 'NO', w / 2, 100, 110, '#d8261c'); stencil(x, 'TRESPASSING', w / 2, 220, 92, '#d8261c'); stencil(x, 'PRIVATE PROPERTY', w / 2, 320, 50, '#1e1c22'); }));
export function noTrespassSign(T) { const M = mats(T), g = new T.Group(); g.name = 'noTrespass'; const k = makeKit(T, g);
  k.box(0.1, 1.5, 0.1, M.bark, 0, 0.75, -0.03, { r: 0.02 }); k.box(0.86, 0.56, 0.03, M.white, 0, 1.3, 0.03, { r: 0.012 });
  const f = new T.Mesh(new T.PlaneGeometry(0.82, 0.52), new T.MeshStandardMaterial({ map: noTrespassTex(T), roughness: 0.6 })); f.position.set(0, 1.3, 0.047); g.add(f); f.userData.inkClass = 'hidden';
  for (const sx of [-0.36, 0.36]) k.cyl(0.012, 0.012, 0.01, M.greyD, sx, 1.5, 0.05, { rot: [Math.PI / 2, 0, 0], seg: 8 }); noCheck(g); return g; }
function dragonfly(T, M) { const g = new T.Group(); const b = new T.Mesh(new T.CapsuleGeometry(0.012, 0.09, 4, 8), new T.MeshStandardMaterial({ color: '#2a8ad0', roughness: 0.3, metalness: 0.3 })); b.rotation.x = Math.PI / 2; g.add(b);
  const wm = new T.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }); const W = []; for (const s of [-1, 1]) for (const z of [0.015, -0.015]) { const w = new T.Mesh(new T.PlaneGeometry(0.09, 0.022), wm); w.position.set(s * 0.05, 0.01, z); w.rotation.x = -Math.PI / 2; g.add(w); W.push(w); }
  hidden(g); g.userData.flap = (t) => W.forEach((w, i) => { w.rotation.z = Math.sin(t * 60 + i) * 0.5 * (i < 2 ? 1 : -1); }); return g; }
export function hiddenCreek(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'hiddenCreek'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 14), skip = [], today = !!o.today;
  // terrain: the creek bed along x (|z| < 1.0 under water at y -0.32), mud banks to |z| 2.6, grass beyond; the far bank rises into a wooded slope
  const WY = -0.32, hY = (x, z) => { const a = Math.abs(z + 0.15 * Math.sin(x * 0.3)); let y = a < 1.0 ? -0.55 : a < 2.6 ? lerp(-0.55, 0.05, sstep(1.0, 2.6, a)) : 0.05 + (z < 0 ? (a - 2.6) * 0.32 : (a - 2.6) * 0.04);
    return y + 0.05 * Math.sin(x * 1.3 + z * 0.7) + 0.03 * Math.sin(x * 3.1 - z * 2.3); };
  const geo = new T.PlaneGeometry(90, 50, 180, 100).rotateX(-Math.PI / 2), p = geo.attributes.position, col = new Float32Array(p.count * 3), cM = new T.Color('#4a2a18'), cG = new T.Color('#ffffff'), cc = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hY(x, z); p.setY(i, y); const a = Math.abs(z + 0.15 * Math.sin(x * 0.3)), m = 1 - sstep(2.1, 2.9, a + 0.25 * Math.sin(x * 1.7)); cc.copy(cG).lerp(cM, m); col.set([cc.r, cc.g, cc.b], i * 3); }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals(); { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 22, uv.getY(i) * 12); }
  const gm = M.grass.clone(); gm.vertexColors = true; const ground = k.mesh(geo, gm, 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette', keep: true }); ground.userData.noCheck = true;
  // glossy mud overlay strips on both banks (chocolate pudding)
  for (const sz of [-1, 1]) { const g2 = new T.PlaneGeometry(90, 1.7, 180, 6).rotateX(-Math.PI / 2), p2 = g2.attributes.position; for (let i = 0; i < p2.count; i++) { const x = p2.getX(i), z = p2.getZ(i) + sz * 1.75; p2.setZ(i, z); p2.setY(i, hY(x, z) + 0.012); } g2.computeVertexNormals(); const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 40, uv.getY(i));
    const mm = k.mesh(g2, M.mud, 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette' }); mm.userData.noCheck = true; }
  // water with drifting glints
  const wT = canvasTex(T, 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a7a90'); g.addColorStop(0.5, '#3a9ab0'); g.addColorStop(1, '#2a7a90'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rr = K.rng(2); for (let i = 0; i < 160; i++) { x.strokeStyle = `rgba(255,255,255,${0.15 + rr() * 0.3})`; x.lineWidth = 2 + rr() * 3; const cx = rr() * w, cy = rr() * h, L = 15 + rr() * 50; x.beginPath(); x.moveTo(cx - L, cy); x.quadraticCurveTo(cx, cy - 4, cx + L, cy); x.stroke(); } });
  wT.wrapS = wT.wrapT = T.RepeatWrapping; wT.repeat.set(12, 1);
  const water = new T.Mesh(new T.PlaneGeometry(90, 2.6).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: wT, roughness: 0.1, metalness: 0.1, emissive: '#1a4a5a', emissiveIntensity: 0.25, emissiveMap: wT })); water.position.y = WY; root.add(water); keepAll(water); water.userData.noCheck = water.userData.wade = true; skip.push(water);
  // trees: a dense wall behind the far bank and along both sides, willows leaning over the water, bushes, reeds, rocks, a log
  for (let i = 0; i < 46; i++) { const x = -40 + i * 1.8 + r() * 1.2, z = -5.2 - r() * 9; tree(T, k, M, r, x, z, 7 + r() * 5, 2.6 + r() * 1.2).position.y = hY(x, z) - 0.1; }
  for (let i = 0; i < 18; i++) { const x = (r() < 0.5 ? -1 : 1) * (7 + r() * 20), z = 4 + r() * 12; tree(T, k, M, r, x, z, 7 + r() * 4, 2.8 + r()).position.y = 0; }
  for (const [x, z] of [[-6.5, -3.0], [5.8, -3.3], [-9, 3.4], [10, 3.0]]) willow(T, k, M, r, x, z, 5.5 + r() * 1.5).position.y = hY(x, z);
  for (let i = 0; i < 30; i++) { const x = -22 + r() * 44, z = (r() < 0.5 ? -1 : 1) * (2.4 + r() * 0.6); if (Math.abs(x) < 2.6) continue; reeds(T, k, M, r, x, hY(x, z), z, 7); }
  for (let i = 0; i < 26; i++) { const x = -26 + r() * 52, z = -3.2 - r() * 2.2; const b = k.mesh(new T.IcosahedronGeometry(0.7 + r() * 0.6, 1), [M.leafA, M.leafB, M.leafD][i % 3], x, hY(x, z) + 0.35, z, { ink: 'box' }); b.scale.set(1.3, 0.75, 1); }
  for (let i = 0; i < 16; i++) { const x = -18 + r() * 36, z = (r() < 0.5 ? -1 : 1) * (1.0 + r() * 0.5); const rk = k.mesh(new T.DodecahedronGeometry(0.18 + r() * 0.25, 0), M.rock, x, hY(x, z) + 0.05, z, { ink: 'box' }); rk.scale.y = 0.6; rk.rotation.y = r() * 3; }
  k.cyl(0.22, 0.26, 4.2, M.bark, -4.2, hY(-4.2, -1.8) + 0.15, -1.9, { rot: [0, 0.4, Math.PI / 2 - 0.08], seg: 10 });
  if (!today) { const rb = new T.Group(); const rk = makeKit(T, rb); rk.lathe([[0.0, 0], [0.5, 0.02], [0.62, 0.3], [0.64, 0.42]], M.woodL, 0, 0, 0, { seg: 16 }); rb.scale.set(1, 1, 2.6); rb.position.set(4.4, WY - 0.05, 0.2); rb.rotation.y = 0.3; root.add(rb); }
  // today: the NO TRESPASSING sign on the near bank (left), the dug face, buckets on the far mud flat
  let fillB = null;
  if (today) { const sg = noTrespassSign(T); sg.position.set(-1.35, hY(-1.35, -2.45), -2.45); sg.rotation.y = 0.12; root.add(sg);
    { const ch = k.mesh(new T.SphereGeometry(0.7, 16, 10), M.mud, -0.35, hY(-0.35, -2.1) - 0.15, -2.15, { ink: 'none' }); ch.scale.set(1.4, 0.45, 0.7); }
    for (const [x, z, f] of [[1.0, -1.65, 0.9], [1.42, -1.85, 0.7], [-1.55, -1.75, 0.95]]) { const b = bucket(T, { plastic: true, fill: f }); b.position.set(x, hY(x, z) - 0.02, z); b.rotation.y = r() * 3; root.add(b); keepAll(b); }
    fillB = bucket(T, { plastic: true, fill: 0.3 }); fillB.position.set(0.75, hY(0.75, -1.35) - 0.03, -1.35); root.add(fillB); keepAll(fillB); }
  const flies = [0, 1].map(() => { const d = dragonfly(T, M); root.add(d); skip.push(d); return d; });
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, q = {}) => { wT.offset.x = (t * 0.035) % 1; if (fillB) fillB.userData.setFill(q.fill ?? 0.3);
    flies.forEach((d, i) => { const a = t * (0.9 + i * 0.3) + i * 2; d.position.set(Math.sin(a) * 1.6 + (i ? 2.4 : -2.6) + 0.4 * Math.sin(a * 3.1), 0.6 + 0.2 * Math.sin(a * 2.3), 0.6 + Math.cos(a) * 0.6); d.rotation.y = a + Math.PI / 2; d.userData.flap(t); }); };
  update(0, null, {});
  const marks = { dig: V(0.05, hY(0.05, -1.4) - 0.08, -1.4), bucket: V(0.75, hY(0.75, -1.35), -1.35), sign: V(-1.35, hY(-1.35, -2.45), -2.45), you: V(0.2, hY(0.2, 2.05) - 0.03, 2.05), water: V(0, WY, 0), farYou: V(-0.4, hY(-0.4, -2.2), -2.2) };
  root.userData = { kind: 'hiddenCreek', skipTone: skip, fog: ['#d8ecd8', 30, 260], update, marks, hY };
  return root; }

// ---- 5. the modern clubhouse ----
export function clubModern(T, o = {}) { const M = mats(T), R = room(T, 'clubModern', LIGHT_CLUBM, new T.Vector3(0.4, 0.85, 0.55)), { root, k, V, skip } = R, r = K.rng(9);
  const ZB = -2.4, HC = 3.2, XL = -4, XR = 4;
  k.box(XR - XL, 0.1, 7, new T.MeshStandardMaterial({ color: '#3a4a6a', roughness: 0.6 }), 0, -0.05, 1.0, { r: 0, cls: 'silhouette' }); k.box(XR - XL, HC, 0.12, M.white, 0, HC / 2, ZB - 0.06, { r: 0, cls: 'silhouette' });
  k.box(XR - XL, 0.12, 7, M.white, 0, HC + 0.06, 1.0, { r: 0 }); for (let i = 0; i < 3; i++) { const pn = k.box(1.4, 0.03, 0.6, M.lampW, -2.4 + i * 2.4, HC - 0.01, -0.6, { r: 0.005, ink: 'none' }); hidden(pn); skip.push(pn); }
  for (const sx of [-1, 1]) k.box(0.12, HC, 4.5, M.white, sx * XR, HC / 2, ZB + 2.2, { r: 0, cls: 'silhouette' });
  // navy lockers with numbers and a gold stripe along the top
  const numT = (n) => cache(T, 'lockN' + n, () => canvasTex(T, 128, 96, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); stencil(x, String(n), w / 2, h / 2 + 2, 64, '#1f2f6a'); }));
  for (let i = 0; i < 10; i++) { const x = XL + 0.5 + i * 0.78; k.box(0.74, 2.2, 0.55, M.navyL, x, 1.1, ZB + 0.3, { r: 0.012 }); k.box(0.74, 0.1, 0.56, M.yellow, x, 2.25, ZB + 0.3, { r: 0.01 });
    const pl = new T.Mesh(new T.PlaneGeometry(0.22, 0.16), new T.MeshStandardMaterial({ map: numT([7, 12, 21, 33, 4, 18, 9, 27, 15, 44][i]), roughness: 0.5 })); pl.position.set(x, 1.95, ZB + 0.585); root.add(pl); pl.userData.inkClass = 'hidden'; }
  // the shelf of team tubs (coloured lids) above the lockers' right half
  k.box(3.2, 0.05, 0.4, M.steel, 1.9, 2.55, ZB + 0.3, { r: 0.01 }); const LIDS = ['#d8302a', '#1f3a8a', '#2a7a3a', '#ff7a1a', '#6a2a8a', '#ffd23a', '#1e1c22', '#2a8ad0'];
  for (let i = 0; i < 8; i++) { const tb = tub(T, { lid: LIDS[i], r: 0.15, h: 0.18 }); tb.position.set(0.55 + i * 0.38, 2.575, ZB + 0.32); root.add(tb); }
  // the steel counter (centre) with the open tub, a basket of new balls, a rack of rubbed balls, towels
  const CZ = -0.55, CY = 0.92; k.box(2.6, 0.06, 0.8, M.steel, 0, CY, CZ, { r: 0.01 }); k.box(2.5, 0.84, 0.7, M.greyD, 0, CY / 2 - 0.03, CZ, { r: 0.01 });
  { const bk = k.group(-0.75, CY + 0.03, CZ + 0.05, 0); k.cyl(0.2, 0.17, 0.22, M.greyD, 0, 0.11, 0, { p: bk, seg: 16, open: true }); for (let i = 0; i < 9; i++) k.sph(0.037, M.white, -0.09 + (i % 3) * 0.09, 0.2 + (i % 2) * 0.02, -0.09 + Math.floor(i / 3) * 0.09, { p: bk, seg: 12 }); }
  { const rk = k.group(0.72, CY + 0.03, CZ - 0.05, 0); k.box(0.5, 0.03, 0.32, M.woodL, 0, 0.015, 0, { p: rk, r: 0.005 }); const cm = new T.MeshStandardMaterial({ color: '#e6d4b0', roughness: 0.85 }); for (let i = 0; i < 8; i++) k.sph(0.037, cm, -0.18 + (i % 4) * 0.12, 0.065, -0.07 + Math.floor(i / 4) * 0.14, { p: rk, seg: 12 }); }
  k.box(0.3, 0.04, 0.2, M.white, -1.1, CY + 0.05, CZ + 0.2, { r: 0.015 });
  const TUB = tub(T, { open: true }); TUB.position.set(0.05, CY + 0.03, CZ + 0.08); root.add(TUB); keepAll(TUB);
  root.updateMatrixWorld(true);
  const marks = { attendant: V(0.05, 0, CZ - 0.75), counter: V(0, CY + 0.03, CZ), tub: V(0.05, CY + 0.03, CZ + 0.08), slide: V(1.35, CY + 0.03, CZ + 0.15), tubSpot: V(0.48, CY + 0.03, CZ + 0.2) };
  return finish(T, R, 'clubModern', () => {}, marks); }

// ---- 6. the modern stadium ----
const crowdAtlas = (T) => cache(T, 'crowdM', () => canvasTex(T, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const SH = ['#d8302a', '#2a5ad0', '#ffffff', '#ffd23a', '#2a8a4a', '#1f2f6a', '#ff7a1a', '#e05a9a'];
  for (let i = 0; i < 8; i++) { const cx = i * 128 + 64; x.lineWidth = 7; x.strokeStyle = INKC;
    x.fillStyle = SH[i]; x.beginPath(); x.roundRect(cx - 44, 120, 88, 140, [34, 34, 0, 0]); x.fill(); x.stroke();
    if (i % 3 === 1) { x.fillStyle = '#5a5466'; x.beginPath(); x.roundRect(cx + 30, 60, 16, 80, 8); x.fill(); x.stroke(); }
    x.fillStyle = '#fbf8f4'; x.beginPath(); x.ellipse(cx, 76, 40, 46, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = INKC; x.beginPath(); x.arc(cx - 13, 74, 5, 0, TAU); x.arc(cx + 13, 74, 5, 0, TAU); x.fill(); x.lineWidth = 5; x.beginPath(); x.arc(cx, 90, 10, 0.2, Math.PI - 0.2); x.stroke();
    if (i % 2 === 0) { x.lineWidth = 7; x.fillStyle = ['#1f2f6a', '#d8302a', '#1e1c22', '#2a5ad0'][i / 2]; x.beginPath(); x.ellipse(cx, 48, 42, 26, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.roundRect(cx - 6, 40, 56, 12, 6); x.fill(); x.stroke(); } } }));
function crowdCards(T, list) { const geo = new T.PlaneGeometry(0.62, 1.24); geo.translate(0, 0.62, 0); const cell = new T.InstancedBufferAttribute(new Float32Array(list.length), 1); list.forEach((p, i) => cell.setX(i, p.v)); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T), alphaTest: 0.5, side: T.DoubleSide, color: '#f2f2f2' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute float aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vec2((vMapUv.x + aCell) * 0.125, vMapUv.y);'); }; m.customProgramCacheKey = () => 'crowdM043';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = false; mesh.raycast = () => {}; hidden(mesh);
  const Q = new T.Quaternion(), E = new T.Euler(), S3 = new T.Vector3(1, 1, 1), P3 = new T.Vector3(), M4 = new T.Matrix4();
  mesh.userData.update = (t, cheer = 0.3) => { list.forEach((p, i) => { const b = Math.max(0, Math.sin(t * 6 * p.f + p.ph)) * (0.03 + 0.12 * cheer); P3.set(p.x, p.y + b, p.z); E.set(0, p.yaw + 0.08 * Math.sin(t * 1.3 + p.ph), 0.05 * Math.sin(t * 2 + p.ph) * cheer); Q.setFromEuler(E); S3.setScalar(p.s); M4.compose(P3, Q, S3); mesh.setMatrixAt(i, M4); }); mesh.instanceMatrix.needsUpdate = true; };
  mesh.userData.update(0); return mesh; }
const fieldTex = (T) => cache(T, 'field043', () => { const S = 2048, X0 = -150, Z0 = -200, SZ = 300, px = (x) => (x - X0) / SZ * S, pz = (z) => (z - Z0) / SZ * S, m = S / SZ;
  return canvasTex(T, S, S, (x) => { x.fillStyle = '#4fa83a'; x.fillRect(0, 0, S, S);
    for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,40,0,.06)'; x.fillRect(0, i * S / 60, S, S / 60); }
    for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,0)'; x.fillRect(i * S / 60, 0, S / 60, S); }
    const DIRT = '#c8864e'; x.fillStyle = DIRT;
    x.beginPath(); x.arc(px(0), pz(0), 110 * m, Math.PI * 1.25, Math.PI * 1.75); x.arc(px(0), pz(0), 104 * m, Math.PI * 1.75, Math.PI * 1.25, true); x.closePath(); x.fill();   // warning track
    x.save(); x.beginPath(); x.moveTo(px(0), pz(0)); x.arc(px(0), pz(0), 45 * m, Math.PI * 1.25 - 0.06, Math.PI * 1.75 + 0.06); x.closePath(); x.clip(); x.beginPath(); x.arc(px(0), pz(-18.4), 29 * m, 0, TAU); x.fill(); x.restore();
    x.fillStyle = '#58b240'; x.beginPath(); const ins = 1.6; x.moveTo(px(0), pz(-ins * 2.2)); x.lineTo(px(19.4 - ins * 1.4), pz(-19.4)); x.lineTo(px(0), pz(-38.8 + ins * 1.8)); x.lineTo(px(-19.4 + ins * 1.4), pz(-19.4)); x.closePath(); x.fill();
    x.fillStyle = DIRT; x.beginPath(); x.arc(px(0), pz(0), 4.2 * m, 0, TAU); x.fill(); x.beginPath(); x.arc(px(0), pz(-18.4), 2.9 * m, 0, TAU); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 0.12 * m; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(px(0), pz(0)); x.lineTo(px(s * 80), pz(-80)); x.stroke(); }
    for (const s of [-1, 1]) x.strokeRect(px(s * 0.95 - 0.6), pz(-0.9), 1.2 * m, 1.8 * m); }); });
const boardTex = (T) => { const t = canvasTex(T, 1024, 576, () => {}); return t; };
function drawBoard(x, w, h, k, t) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a3a'); g.addColorStop(1, '#0a2a5a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(80,140,220,.25)'; x.lineWidth = 2; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(0, 120 + i * 40); x.lineTo(w, 120 + i * 40); x.stroke(); }
  x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, 86); stencil(x, 'PITCH TRACKER', 300, 46, 58, '#0e1a3a');
  const on = 0.5 + 0.5 * Math.sign(Math.sin(t * 5)); x.fillStyle = on > 0.5 ? '#ff3a2a' : '#7a1a14'; x.beginPath(); x.arc(w - 150, 44, 16, 0, TAU); x.fill(); stencil(x, 'LIVE', w - 80, 46, 40, '#0e1a3a');
  // strike zone (far end) and the plate
  const ZX = 690, ZY = 330, ZW = 150, ZH = 190; x.strokeStyle = '#ffffff'; x.lineWidth = 6; x.strokeRect(ZX - ZW / 2, ZY - ZH / 2, ZW, ZH); x.lineWidth = 2; x.strokeStyle = 'rgba(255,255,255,.5)';
  for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(ZX - ZW / 2 + i * ZW / 3, ZY - ZH / 2); x.lineTo(ZX - ZW / 2 + i * ZW / 3, ZY + ZH / 2); x.stroke(); x.beginPath(); x.moveTo(ZX - ZW / 2, ZY - ZH / 2 + i * ZH / 3); x.lineTo(ZX + ZW / 2, ZY - ZH / 2 + i * ZH / 3); x.stroke(); }
  // the trail: release (far, small, upper left) to the zone, curving down and in
  const P = (u) => ({ x: lerp(340, ZX + 18, u) + Math.sin(u * Math.PI) * 30, y: lerp(150, ZY + 40, u * u * 0.6 + u * 0.4) - Math.sin(u * Math.PI) * 30, r: lerp(7, 24, u * u) });
  const K2 = clamp(k); if (K2 > 0) { for (let i = 0; i <= 40; i++) { const u = i / 40 * K2, p = P(u); x.fillStyle = `rgba(255,${120 + 100 * u | 0},40,${0.25 + 0.6 * u})`; x.beginPath(); x.arc(p.x, p.y, p.r * 0.75, 0, TAU); x.fill(); }
    x.strokeStyle = '#ff5a2a'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 40; i++) { const p = P(i / 40 * K2); i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); } x.stroke();
    const p = P(K2); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); x.strokeStyle = '#d82a22'; x.lineWidth = 3; x.beginPath(); x.arc(p.x - p.r * 0.4, p.y, p.r * 0.7, -0.9, 0.9); x.stroke(); }
  // readouts that count up with the pitch
  const row = (lab, val, y) => { x.textAlign = 'left'; x.font = FONT(30); x.fillStyle = '#8ab8f0'; x.fillText(lab, 40, y); x.font = FONT(62); x.fillStyle = '#ffffff'; x.fillText(val, 40, y + 58); };
  row('VELOCITY', (lerp(0, 97.4, clamp(k * 1.3))).toFixed(1) + ' MPH', 140); row('SPIN', Math.round(lerp(0, 2412, clamp(k * 1.3 - 0.1))).toLocaleString('en-US') + ' RPM', 270); row('BREAK', Math.round(lerp(0, 14, clamp(k * 1.3 - 0.2))) + ' IN', 400);
  if (k >= 1) { stencil(x, 'STRIKE', ZX, ZY + ZH / 2 + 50, 56, '#ffd23a'); } }
export function camRig(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'camRig'; const k = makeKit(T, g);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.018, 0.014, 0.75, M.black, Math.cos(a) * 0.2, 0.34, Math.sin(a) * 0.2, { rot: [Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32], seg: 8 }); }
  k.cyl(0.05, 0.06, 0.12, M.black, 0, 0.72, 0, { seg: 12 }); const head = k.group(0, 0.8, 0, 0, g); keepAll(head);
  k.box(0.32, 0.28, 0.5, M.black, 0, 0.14, 0, { p: head, r: 0.04 }); k.box(0.325, 0.06, 0.505, M.red, 0, 0.2, 0, { p: head, r: 0.02 });
  k.cyl(0.13, 0.12, 0.34, M.black, 0, 0.12, 0.42, { p: head, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.135, 0.135, 0.05, M.greyD, 0, 0.12, 0.38, { p: head, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.165, 0.14, 0.14, M.black, 0, 0.12, 0.64, { p: head, rot: [Math.PI / 2, 0, 0], seg: 24, open: true });
  k.mesh(new T.CircleGeometry(0.11, 24), M.lens, 0, 0.12, 0.6, { p: head, ink: 'none' }); k.cyl(0.02, 0.02, 0.36, M.chrome, 0, 0.33, 0, { p: head, rot: [Math.PI / 2, 0, 0], seg: 8 });
  const scrT = canvasTex(T, 256, 160, (x, w, h) => { x.fillStyle = '#0a1a2a'; x.fillRect(0, 0, w, h); stencil(x, '1000', w / 2, 62, 70, '#3aff7a'); stencil(x, 'FPS', w / 2, 126, 40, '#ffffff'); });
  const scr = new T.Mesh(new T.PlaneGeometry(0.22, 0.14), new T.MeshBasicMaterial({ map: scrT, toneMapped: false })); scr.position.set(0.17, 0.16, -0.05); scr.rotation.y = Math.PI / 2; head.add(scr); hidden(scr);
  const labT = canvasTex(T, 512, 96, (x, w, h) => { x.fillStyle = '#d8302a'; x.fillRect(0, 0, w, h); stencil(x, 'HIGH SPEED', w / 2, h / 2 + 2, 62, '#ffffff'); });
  const lb = new T.Mesh(new T.PlaneGeometry(0.42, 0.08), new T.MeshBasicMaterial({ map: labT, toneMapped: false })); lb.position.set(-0.163, 0.2, 0); lb.rotation.y = -Math.PI / 2; head.add(lb); hidden(lb);
  const tally = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), new T.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false })); tally.position.set(0, 0.3, 0.2); head.add(tally); hidden(tally);
  g.userData.set = (t, q = {}) => { const rec = q.rec ?? 1, b = rec * (0.5 + 0.5 * Math.cos(t * 6)); tally.material.color.setRGB(0.25 + 0.75 * b, 0.08 + 0.1 * b, 0.05); head.rotation.y = q.pan ?? 0; };
  g.userData.marks = { lens: new T.Vector3(0, 0.92, 0.66) }; g.userData.head = head; noCheck(g); return g; }
export function modernPark(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'modernPark'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 31), skip = [];
  const D2R = Math.PI / 180, dir = (phi) => V(Math.sin(phi * D2R), 0, Math.cos(phi * D2R));
  // dugout pose (first-base side), facing the infield
  const DP = dir(110).multiplyScalar(33), DY = Math.atan2(0 - DP.x, -16 - DP.z), DQ = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), DY);
  const dl = (x, y, z) => V(x, y, z).applyQuaternion(DQ).add(DP);
  // ground with a hole for the dugout
  { const sp = new T.Shape(); sp.moveTo(-150, -100); sp.lineTo(150, -100); sp.lineTo(150, 200); sp.lineTo(-150, 200); sp.closePath();   // shape y = -z
    const hole = new T.Path(); const cs = [dl(-5, 0, -1.6), dl(5, 0, -1.6), dl(5, 0, 1.5), dl(-5, 0, 1.5)]; hole.moveTo(cs[0].x, -cs[0].z); for (let i = 1; i < 4; i++) hole.lineTo(cs[i].x, -cs[i].z); hole.closePath(); sp.holes.push(hole);
    const g = new T.ShapeGeometry(sp); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 150) / 300, 1 - (p.getZ(i) + 200) / 300);
    const m = k.mesh(g, new T.MeshStandardMaterial({ map: fieldTex(T), roughness: 0.9 }), 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette' }); m.userData.noCheck = true; }
  // mound, rubber, bases, home plate
  k.cyl(2.7, 2.9, 0.25, M.dirt, 0, 0.0, -18.4, { seg: 32 }); k.box(0.61, 0.04, 0.15, M.white, 0, 0.14, -18.4, { r: 0.01 });
  for (const [x, z] of [[19.4, -19.4], [0, -38.8], [-19.4, -19.4]]) k.box(0.38, 0.08, 0.38, M.white, x, 0.04, z, { r: 0.02, rot: [0, Math.PI / 4, 0] });
  { const s = new T.Shape(); s.moveTo(-0.215, 0); s.lineTo(0.215, 0); s.lineTo(0.215, -0.215); s.lineTo(0, -0.43); s.lineTo(-0.215, -0.215); s.closePath(); k.ext(s, 0.03, M.white, 0, 0.02, 0, { rot: [Math.PI / 2, 0, 0], bevel: 0.005 }); }
  // the main bowl: 14 rows from the first-base to the third-base side, a padded front wall, the upper facade and roof
  const list = []; const ROWS = 14;
  for (let phi = -126; phi < 126; phi += 4) { const aisle = Math.round((phi + 126) / 4) % 9 === 0; for (let i = 0; i < ROWS; i++) { const rr = 35.5 + i * 1.25, y = 1.1 + i * 0.62, d = dir(phi + 2), wTan = rr * 4 * D2R + 0.05;
      const b = k.box(wTan, 0.62, 1.25, aisle ? M.concrete : (i % 7 === 6 ? M.seatR : M.seatB), d.x * rr, y - 0.31, d.z * rr, { r: 0, cast: false }); b.rotation.y = (phi + 2) * D2R;
      if (!aisle) for (let s = 0; s < 3; s++) { const ph = phi + 0.7 + s * 1.3, dd = dir(ph), rr2 = rr - 0.2; list.push({ x: dd.x * rr2, y, z: dd.z * rr2, yaw: ph * D2R + Math.PI, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, s: 0.92 + r() * 0.16 }); } }
    const d = dir(phi + 2); { const w = k.box(35 * 4 * D2R + 0.05, 1.3, 0.4, M.pad, d.x * 34.9, 0.65, d.z * 34.9, { r: 0 }); w.rotation.y = (phi + 2) * D2R; }
    { const f = k.box(53 * 4 * D2R + 0.1, 14, 1.2, M.concrete, d.x * 53.6, 16, d.z * 53.6, { r: 0, cast: false }); f.rotation.y = (phi + 2) * D2R; const bnd = k.box(53 * 4 * D2R + 0.1, 1.6, 1.3, M.navy, d.x * 53.6, 11.5, d.z * 53.6, { r: 0, cast: false }); bnd.rotation.y = (phi + 2) * D2R;
      const gl = k.box(53 * 4 * D2R + 0.1, 1.4, 1.3, M.glassD, d.x * 53.6, 13.6, d.z * 53.6, { r: 0, cast: false }); gl.rotation.y = (phi + 2) * D2R;
      const rf = k.box(53 * 4 * D2R + 1.2, 0.6, 9, M.white, d.x * 50, 23.2, d.z * 50, { r: 0, cast: false }); rf.rotation.y = (phi + 2) * D2R; } }
  // outfield wall and bleachers (centre field = -z), the pitch-tracking board above them
  for (let phi = 132; phi < 228; phi += 3) { const d = dir(phi + 1.5); const w = k.box(112 * 3 * D2R + 0.05, 3.2, 0.6, M.padG, d.x * 112, 1.6, d.z * 112, { r: 0, cast: false }); w.rotation.y = (phi + 1.5) * D2R;
    const y2 = k.box(112 * 3 * D2R + 0.05, 0.2, 0.65, M.yellow, d.x * 112, 3.25, d.z * 112, { r: 0, cast: false }); y2.rotation.y = (phi + 1.5) * D2R;
    for (let i = 0; i < 12; i++) { const rr = 114 + i * 1.3, y = 3.6 + i * 0.66; const b = k.box(rr * 3 * D2R + 0.05, 0.66, 1.3, i % 5 === 4 ? M.seatR : M.seatB, d.x * rr, y - 0.33, d.z * rr, { r: 0, cast: false }); b.rotation.y = (phi + 1.5) * D2R;
      if (Math.abs(phi - 180) > 7) for (let s = 0; s < 3; s++) { const ph = phi + 0.5 + s, dd = dir(ph); list.push({ x: dd.x * (rr - 0.2), y, z: dd.z * (rr - 0.2), yaw: ph * D2R + Math.PI, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, s: 1.1 }); } } }
  const CROWD = crowdCards(T, list); root.add(CROWD); skip.push(CROWD);
  const BZ = -133, BY = 27, BW = 46, BH = 26; k.box(BW + 2.4, BH + 2.4, 1.6, M.black, 0, BY, BZ - 0.8, { r: 0.2, cast: false }); for (const sx of [-14, 14]) k.box(2.2, BY - BH / 2, 2.2, M.concrete, sx, (BY - BH / 2) / 2, BZ - 1.2, { r: 0.05, cast: false });
  const BT = boardTex(T), board = new T.Mesh(new T.PlaneGeometry(BW, BH), new T.MeshBasicMaterial({ map: BT, toneMapped: false })); board.position.set(0, BY, BZ + 0.02); root.add(board); hidden(board); skip.push(board);
  { const t = canvasTex(T, 1024, 96, (x, w, h) => { x.fillStyle = '#1f2f6a'; x.fillRect(0, 0, w, h); stencil(x, 'HOME  0   VISITORS  0   INN 3   BALLS 1   STRIKES 2', w / 2, h / 2 + 2, 44, '#ffd23a'); });
    const rib = new T.Mesh(new T.PlaneGeometry(BW + 2, 2.2), new T.MeshBasicMaterial({ map: t, toneMapped: false })); rib.position.set(0, BY - BH / 2 - 1.6, BZ + 0.05); root.add(rib); hidden(rib); skip.push(rib); }
  // light towers
  for (const [phi, rr] of [[-62, 60], [62, 60], [-150, 122], [150, 122], [-108, 62], [108, 62]]) { const d = dir(phi); k.cyl(0.5, 0.8, 46, M.grey, d.x * rr, 23, d.z * rr, { seg: 10, cast: false });
    const g = k.group(d.x * rr, 47, d.z * rr, phi * D2R + Math.PI); k.box(9, 5, 0.6, M.greyD, 0, 0, 0, { p: g, r: 0.05, cast: false }); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const l = k.mesh(new T.CircleGeometry(0.55, 14), M.lampW, -3.6 + i * 1.45, -1.5 + j * 1.5, 0.32, { p: g, ink: 'none' }); hidden(l); } }
  // the sunken dugout (local +z = toward the infield): floor y -1.1, the front step y -0.55, roof top y 1.5
  const DG = k.group(DP.x, 0, DP.z, DY);
  { const P = { p: DG }; k.box(10, 0.1, 2.6, M.concrete, 0, -1.15, -0.3, { ...P, r: 0 }); k.box(10, 0.85, 0.62, M.concrete, 0, -0.675, 1.19, { ...P, r: 0.01 }); k.box(10, 0.04, 0.64, M.rubber, 0, -0.23, 1.19, { ...P, r: 0.005 });
    k.box(10.2, 0.25, 0.1, M.padG, 0, -0.12, 1.53, { ...P, r: 0.02 }); k.box(10, 2.6, 0.2, M.pad, 0, 0.2, -1.62, { ...P, r: 0 }); for (const sx of [-1, 1]) k.box(0.2, 2.8, 3.3, M.concrete, sx * 5.05, 0.25, -0.05, { ...P, r: 0 });
    k.box(10.4, 0.25, 3.3, M.navy, 0, 1.38, -0.05, { ...P, r: 0.03 }); k.box(10.4, 0.06, 0.06, M.yellow, 0, 1.24, 1.6, { ...P, r: 0.01 });
    k.box(9.2, 0.08, 0.45, M.woodL, 0, -0.65, -1.2, { ...P, r: 0.02 }); for (const sx of [-4, -1.3, 1.3, 4]) k.box(0.08, 0.45, 0.4, M.steel, sx, -0.88, -1.2, { ...P, r: 0.01 });
    // bat rack, helmets, a cooler, cups, towels
    k.box(2.0, 0.1, 0.25, M.wood, -2.6, -0.1, -1.45, { ...P, r: 0.01 }); for (let i = 0; i < 9; i++) k.cyl(0.028, 0.018, 0.85, i % 3 ? M.woodL : M.black, -3.4 + i * 0.2, -0.45, -1.42, { ...P, rot: [0.08, 0, 0], seg: 8 });
    for (let i = 0; i < 6; i++) { const h = k.sph(0.14, i % 2 ? M.navy : M.red, 1.0 + i * 0.4, 0.42, -1.4, { ...P, seg: 14 }); h.scale.set(1, 0.85, 1.1); } k.box(2.6, 0.04, 0.3, M.steel, 2.0, 0.28, -1.45, { ...P, r: 0.01 });
    k.cyl(0.2, 0.2, 0.45, M.orange, 4.2, -0.4, -1.2, { ...P, seg: 18 }); k.cyl(0.21, 0.21, 0.06, M.white, 4.2, -0.15, -1.2, { ...P, seg: 18 }); k.cyl(0.04, 0.04, 0.3, M.white, 3.75, -0.2, -1.45, { ...P, seg: 8 });
    for (const sx of [-1.8, 2.8]) k.box(0.5, 0.03, 0.3, M.white, sx, -0.6, -1.15, { ...P, r: 0.01 });
    for (const sx of [-4.6, 4.6]) { k.cyl(0.03, 0.03, 1.1, M.steel, sx, 0.0, 1.45, { ...P, seg: 8 }); k.cyl(0.03, 0.03, 1.0, M.steel, sx + (sx < 0 ? 0.5 : -0.5), 0.55, 1.45, { ...P, rot: [0, 0, Math.PI / 2], seg: 8 }); } }
  const BK = bucket(T, { fill: 0.85 }); BK.position.copy(dl(1.2, -0.21, 1.12)); root.add(BK); keepAll(BK);
  const RIG = camRig(T), RIG2 = camRig(T); RIG.position.copy(dl(3.6, 1.5, 0.9)); RIG.rotation.y = DY + 0.5; RIG2.position.copy(dl(-3.4, 1.5, 0.9)); RIG2.rotation.y = DY + 0.62; root.add(RIG, RIG2); keepAll(RIG); keepAll(RIG2);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const BX = BT.userData.ctx; let last = '';
  const update = (t, s, q = {}) => { const kk = q.pitch ?? 1, key = kk.toFixed(3) + '|' + (Math.sin(t * 5) > 0); if (key !== last) { last = key; drawBoard(BX, 1024, 576, kk, t); BT.needsUpdate = true; }
    CROWD.userData.update(t, q.cheer ?? 0.3); RIG.userData.set(t, { rec: q.rec ?? 1 }); RIG2.userData.set(t + 0.4, { rec: q.rec ?? 1 }); };
  update(0, null, {});
  root.updateMatrixWorld(true);
  const marks = { board: V(0, BY, BZ), rig: RIG.position.clone().add(V(0, 0.95, 0)), lens: RIG.localToWorld(RIG.userData.marks.lens.clone()), rigYaw: DY + 0.5, bucket: BK.position.clone(), step: dl(0, -0.21, 1.19), dugout: DP.clone(), dugYaw: DY, mound: V(0, 0.12, -18.4), plate: V(0, 0, 0), dl };
  root.userData = { kind: 'modernPark', skipTone: skip, fog: ['#cfe2f4', 160, 2400], update, marks };
  return root; }
