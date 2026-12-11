// Sets, props and people for the second half of ep 034 "The first Olympic swim was in a freezing sea" (Alfred Hajos,
// Athens 1896; beats 7-13: the mystery, the Danube, the will to live, the bear, the royal dinner, the 1930 pool).
// Same kit as greece.js / hospital.js: painted canvas textures with normal maps (kit.js paint), chunky bevelled shapes with
// baked ink normals (interiors.js makeKit), angular faceted foliage (inkClass 'silhouette'), MeshStandard materials that
// tone.js wraps. 1 unit = 1 m, y up, ground y = 0, people face +z. Every update / set is a pure function of its
// arguments (frames render out of order on 8 machines): nothing accumulates between calls.
//
//   import * as SS from '../../prototypes/ricks-look/seaswim.js';
// ---- SETS (each a Group ready for X.addSet; userData { marks, cams, update(t), skipTone, fog, (indoor: light, sunDir, lamps) }) ----
//   SS.danubeBank(T, o)   OUTDOOR, Budapest 1890s. The river runs along x; the near (Pest) bank is z > 0 at y = 0, the
//          stone quay wall drops to the water (y = -1.3) at z = 0, stone steps lead down into the water at x -1.6 .. 1.6.
//          Cobbled promenade with gas lamps, an iron railing (gap at the steps), a row of chestnut trees, 1890s apartment
//          blocks (painted facades, mansard roofs) at z 16-30. The Chain Bridge crosses at x = -70 (two arched stone towers,
//          chains, hangers); the far bank (z = -300) has a neo-gothic parliament, an embankment and green hills.
//          userData.water (the river mesh: U.uT set by update). marks: steps (top of the steps, quay edge), boy (standing
//          spot on the quay at the steps), float (a point on the water 3 m out), swim (water point 6 m out for the
//          swimmer), bridge (bridge deck centre). cams: wide, boy, swim.
//   SS.trackSet(T, o)     OUTDOOR, an 1890s running track: an orange cinder straight with white lane lines along x (runners
//          run toward +x), a grass infield, a wooden grandstand with bunting and a cheering crowd (crowd cards) behind
//          (z -9 .. -16), flag poles, trees and a finish post pair with a tape at x = 14. userData.update(t, s) bobs the
//          crowd (s.crowd 0..1). marks: lane0..lane3 (z of the lane centres as Vector3 at x = 0), finish. cams: wide.
//   SS.banquetHall(T, o)  INDOOR, the royal palace banquet hall, Athens 1896: white plaster walls with Greek-blue pilasters
//          and a blue-white meander frieze, royal portraits, Greek flags, blue curtains at tall windows, two candle
//          chandeliers, a long table along x (top y 0.78, centre z = 0, 7 m x 1.3 m) laid with a white cloth, candelabra,
//          plates, glasses, a roast, fruit and flowers; chairs behind it. Guests sit BEHIND the table (z = -0.95) facing
//          +z. marks: seats [6] (seat points y 0, sit at seat height 0.5, x -2.75 .. 2.75), table (top centre), glass(i)
//          via userData.glasses[i] (Groups on the table in front of each seat). cams: wide, head.
//   SS.pool1930(T, o)     OUTDOOR, the 1930 swimming stadium on Margaret Island: a 25 x 15 m pool (pool.js poolWater: tiles,
//          caustics, lane lines) with a white deck, a modernist white hall with big glazed bays behind (z -20), a concrete
//          diving tower (platforms 3, 5, 10 m) at the far right corner, stepped stands with a crowd on the right (x > 14),
//          red-white-green flags, park trees. Water level y = 0, deck y = 0.12 (PL.DECK_Y). userData.water (rings(list)
//          per frame). marks: you (near deck, x -3, z 2.2: where the architect stands facing +z), swim [6] (water points
//          for swimmers), tower (top platform front edge), deck. cams: wide, you.
//   SS.beachStandIn(T, o) OUTDOOR stand-in for agent A's 1896 beach (only used if X.P034 is missing): sand sloping into
//          a white-capped sea at z < -6, a rope finish line with Greek flags, a crowd in 1890s clothes. marks: you, rivalA,
//          rivalB, reporter, scale. cams: wide.
//   SS.boatStandIn(T, o)  OUTDOOR stand-in for A's 1896 boat: a big launch deck edge over a white-capped sea.
//          marks: edge (standing spot at the gunwale, facing +z over the water). cams: edge.
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   SS.floatingHat(T)     a black bowler hat on its side with a little wreath of leaves and white flowers tied with a
//          red-white-green ribbon, floating. userData.set(t) bobs and turns it gently (place the Group at the waterline).
//   SS.notepad(T)         a reporter's notepad and pencil; hold in the left hand, pencil in the right.
//   SS.balance(T)         a giant brass balance scale: left pan sign WILL TO LIVE (a big red heart in the pan), right pan
//          sign WIN (a gold medal). userData.set(tilt) tilt -1..1 (+1 = left pan right down). Origin at the floor, 2.6 m tall.
//   SS.blueprint(T, o)    a sheet of blueprint paper with the pool plan drawn in white (o.open 0..1 unrolls it) plus two
//          rolled tubes. userData.set(open). Origin at the sheet's top centre (hold it there with both hands).
//   SS.bear(T, o)         a stylised cartoon brown bear (round ears, dot eyes with glints, a friendly open mouth with a
//          pink tongue, chunky paws, tufted fur): userData.update(t, { gait 'gallop' | 'stand', speed }) gallops in place
//          (move the root yourself at ~ userData.speed m/s along +z, the way it faces). ~1.3 m at the shoulder.
//   SS.hungaryFlag(T, o)  a waving red-white-green flag (flags.js makeFlag with a Hungarian canvas): F.update(t).
// ---- PEOPLE (makeSticky specs) ----
//   SS.boySpec(seed)  13-year-old in a sailor-collar shirt and cap (scale the root ~0.82).
//   SS.reporterSpec(seed)  bowler, check suit, moustache.   SS.princeSpec()  Greek Crown Prince Constantine: dark blue
//   uniform coat with gold buttons and a pale blue sash, moustache.   SS.guestSpec(seed)  1890s evening dress.
//   SS.runnerSpec(seed, o)  1890s athlete: white vest, dark knee shorts.   SS.architectSpec(base)  older YOU, 1930: grey
//   three-piece suit, tie, moustache, receding hair.   SS.swimmer30Spec(seed)  1930s swimmer in a one-piece and rubber cap.
//   SS.youSpec(seed)  stand-in 1896 YOU: red-and-white striped wool costume.   SS.rivalSpec(seed)  grown rival swimmer.

import * as K from './kit.js';
import { makeKit, mergeStatic, paintingTex } from './interiors.js';
import * as PL from './pool.js';
import { makeHat } from './hats.js';
import { makeFlag } from './flags.js';

const TAU = Math.PI * 2;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const sh = K.shade;
const noCheck = (o) => { o.traverse(q => (q.userData.noCheck = true)); return o; };

function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const NS = (T) => new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
const texMat = (T, t, o = {}) => new T.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, normalScale: NS(T), roughness: 0.85, ...o });

// ================================================================ materials / textures =================================
function cobbleTex(T, base = '#b8a98e') { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = sh(base, 0.62); x.fillRect(0, 0, w, h); hx.fillStyle = '#202020'; hx.fillRect(0, 0, w, h);
  const n = 8, s = w / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const cx = (i + 0.5 + (j % 2) * 0.5) * s, cy = (j + 0.5) * s;
    for (const dx of [-w, 0, w]) { x.fillStyle = sh(base, 0.86 + r() * 0.28); x.beginPath(); x.roundRect(cx + dx - s * 0.44, cy - s * 0.4, s * 0.88, s * 0.8, s * 0.22); x.fill();
      hx.fillStyle = `rgb(${170 + r() * 60},0,0)`; hx.beginPath(); hx.roundRect(cx + dx - s * 0.44, cy - s * 0.4, s * 0.88, s * 0.8, s * 0.22); hx.fill();
      x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(cx + dx - s * 0.1, cy - s * 0.15, s * 0.22, s * 0.1, 0, 0, TAU); x.fill(); } } }, { strength: 2 }); }
function ashlarTex(T, base = '#cbbb9c', rows = 4) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#c0c0c0'; hx.fillRect(0, 0, w, h);
  const rh = h / rows; for (let j = 0; j < rows; j++) { let u = (j % 2) * w * 0.25; const bw = w / 2; for (let i = -1; i < 3; i++) { const x0 = u + i * bw; x.fillStyle = sh(base, 0.9 + r() * 0.18); x.fillRect(x0 + 3, j * rh + 3, bw - 6, rh - 6);
      K.blotch(x, w, h, r, 0, ['rgb(0,0,0)'], 0, 0); } x.fillStyle = sh(base, 0.62); x.fillRect(0, j * rh - 3, w, 6); hx.fillStyle = '#303030'; hx.fillRect(0, j * rh - 3, w, 6);
    for (let i = -1; i < 3; i++) { const x0 = u + i * bw; x.fillRect(x0 - 3, j * rh, 6, rh); hx.fillRect(x0 - 3, j * rh, 6, rh); } }
  K.blotch(x, w, h, r, 60, [sh(base, 0.8), sh(base, 1.1)], 0.05, 0.12, 10, 60); }, { strength: 1.8 }); }
function cinderTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#c8603a'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 260, ['rgb(176,80,48)', 'rgb(222,120,72)'], 0.08, 0.18, 4, 24);
  for (let i = 0; i < 3000; i++) { const v = r(); x.fillStyle = v < 0.5 ? 'rgba(90,40,30,.35)' : 'rgba(255,190,140,.35)'; const px = r() * w, py = r() * h; x.fillRect(px, py, 2 + r() * 3, 2 + r() * 3); hx.fillStyle = v < 0.5 ? '#606060' : '#b0b0b0'; hx.fillRect(px, py, 3, 3); } }, { strength: 1.2 }); }
function grassTex(T, base = '#5fae3a') { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(17); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 200, [sh(base, 0.82), sh(base, 1.12)], 0.08, 0.16, 10, 60);
  for (let i = 0; i < 2200; i++) { const px = r() * w, py = r() * h; x.strokeStyle = r() < 0.5 ? 'rgba(40,90,30,.35)' : 'rgba(180,230,120,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 4, py - 5 - r() * 6); x.stroke(); } }, { strength: 0.8 }); }
function plasterT(T, base) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 70, [sh(base, 0.93), sh(base, 1.05)], 0.06, 0.12, 20, 90); }, { strength: 0.8 }); }
// 1890s Pest apartment facade: n floors x m bays of tall windows with white surrounds and pediments, a rusticated ground
// floor with arched shop doors, floor bands, a deep cornice band at the top. Texture covers one whole facade.
function facadeTex(T, base, seed, floors, bays) { return cache(T, 'fac' + base + seed + floors + bays, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 40, [sh(base, 0.92), sh(base, 1.06)], 0.06, 0.12, 20, 80);
  const fh = h / (floors + 0.35), bw = w / bays, trim = sh(base, 1.22), dark = '#3a4a62';
  x.fillStyle = sh(base, 0.85); x.fillRect(0, h - fh, w, fh); for (let i = 0; i < 6; i++) { x.fillStyle = sh(base, 0.72); x.fillRect(0, h - fh + i * fh / 6, w, 2); }
  x.fillStyle = trim; x.fillRect(0, 0, w, fh * 0.35); x.fillStyle = sh(base, 0.7); x.fillRect(0, fh * 0.33, w, 5);
  for (let f = 0; f < floors; f++) { const y0 = fh * 0.35 + f * fh; x.fillStyle = trim; x.fillRect(0, y0 + fh - 6, w, 8); hx.fillStyle = '#b0b0b0'; hx.fillRect(0, y0 + fh - 6, w, 8);
    for (let b = 0; b < bays; b++) { const cx = (b + 0.5) * bw, ww = bw * 0.42, wh = fh * (f === floors - 1 ? 0.62 : 0.58), wy = y0 + fh * 0.2;
      if (f === floors - 1) { x.fillStyle = sh(base, 0.78); x.beginPath(); x.roundRect(cx - ww / 2 - 7, wy + wh * 0.25, ww + 14, wh * 0.85, [30, 30, 0, 0]); x.fill();
        x.fillStyle = dark; x.beginPath(); x.roundRect(cx - ww / 2, wy + wh * 0.3, ww, wh * 0.75, [24, 24, 0, 0]); x.fill(); hx.fillStyle = '#404040'; hx.fillRect(cx - ww / 2, wy + wh * 0.3, ww, wh * 0.75);
        x.fillStyle = 'rgba(160,200,240,.5)'; x.fillRect(cx - ww / 2 + 4, wy + wh * 0.38, ww * 0.35, wh * 0.3); continue; }
      x.fillStyle = trim; x.fillRect(cx - ww / 2 - 8, wy - 8, ww + 16, wh + 16); hx.fillStyle = '#d0d0d0'; hx.fillRect(cx - ww / 2 - 8, wy - 8, ww + 16, wh + 16);
      x.fillStyle = dark; x.fillRect(cx - ww / 2, wy, ww, wh); hx.fillStyle = '#303030'; hx.fillRect(cx - ww / 2, wy, ww, wh);
      x.fillStyle = 'rgba(170,210,250,.55)'; x.fillRect(cx - ww / 2 + 3, wy + 3, ww * 0.4, wh * 0.4); x.fillStyle = trim; x.fillRect(cx - 2, wy, 4, wh); x.fillRect(cx - ww / 2, wy + wh * 0.42, ww, 4);
      if (f % 2 === 0) { x.fillStyle = trim; x.beginPath(); x.moveTo(cx - ww / 2 - 14, wy - 10); x.lineTo(cx, wy - 34); x.lineTo(cx + ww / 2 + 14, wy - 10); x.closePath(); x.fill(); x.strokeStyle = sh(base, 0.7); x.lineWidth = 3; x.stroke(); }
      else { x.fillStyle = trim; x.fillRect(cx - ww / 2 - 14, wy - 18, ww + 28, 10); }
      if (f === 1 && b % 2 === 0) { x.fillStyle = '#2a2a30'; x.fillRect(cx - ww / 2 - 12, wy + wh + 2, ww + 24, 5); for (let q = 0; q < 6; q++) x.fillRect(cx - ww / 2 - 10 + q * (ww + 20) / 5, wy + wh - 18, 3, 22); }
      if (r() < 0.3) { x.fillStyle = ['#d84a3a', '#f2f2e8', '#3a7ad8'][Math.floor(r() * 3)]; x.fillRect(cx - ww / 2 + 2, wy + 2, ww * 0.18, wh * 0.9); } } }
  for (let b = 0; b < bays; b++) { const cx = (b + 0.5) * bw, ww = bw * 0.5, y0 = h - fh * 0.92; x.fillStyle = b % 3 === 1 ? '#5a3a24' : '#2f4a6a'; x.beginPath(); x.roundRect(cx - ww / 2, y0, ww, fh * 0.92, [40, 40, 0, 0]); x.fill();
    x.fillStyle = 'rgba(200,230,255,.35)'; if (b % 3 !== 1) x.fillRect(cx - ww / 2 + 6, y0 + 20, ww - 12, fh * 0.4); x.strokeStyle = trim; x.lineWidth = 6; x.beginPath(); x.roundRect(cx - ww / 2, y0, ww, fh * 0.92, [40, 40, 0, 0]); x.stroke();
    if (b % 3 === 0) { x.fillStyle = ['#c8402e', '#2a8a4a', '#d8a020'][b % 3 === 0 ? (b / 3) % 3 : 0]; x.beginPath(); x.moveTo(cx - ww * 0.7, y0 - 4); x.lineTo(cx + ww * 0.7, y0 - 4); x.lineTo(cx + ww * 0.6, y0 + 26); x.lineTo(cx - ww * 0.6, y0 + 26); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; for (let q = 0; q < 5; q++) x.fillRect(cx - ww * 0.6 + q * ww * 0.3, y0, ww * 0.12, 24); } } }, { strength: 1.4 })); }
// a meander (Greek key) frieze, blue on white, tiling along u
function meanderTex(T) { return cache(T, 'meander', () => { const t = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#f6f4ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5fbf'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14);
  x.strokeStyle = '#1f5fbf'; x.lineWidth = 12; x.lineCap = 'butt'; for (let i = 0; i < 4; i++) { const o = i * 128 + 14, y0 = 30, y1 = 98; x.beginPath(); x.moveTo(o, y1); x.lineTo(o, y0); x.lineTo(o + 84, y0); x.lineTo(o + 84, y1 - 22); x.lineTo(o + 36, y1 - 22); x.lineTo(o + 36, y0 + 22); x.lineTo(o + 60, y0 + 22); x.moveTo(o, y1); x.lineTo(o + 128, y1); x.stroke(); } });
  t.wrapS = T.RepeatWrapping; return t; }); }

function mats(T) { return cache(T, 'mats', () => { const S = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  return { cobble: texMat(T, cobbleTex(T)), ashlar: texMat(T, ashlarTex(T)), quay: texMat(T, ashlarTex(T, '#bfae8e', 3)), cinder: texMat(T, cinderTex(T), { roughness: 0.95 }), grass: texMat(T, grassTex(T), { roughness: 0.95 }),
    sand: texMat(T, K.sandTex(T, { base: '#ecd8a4' }), { roughness: 0.95 }), plasterW: texMat(T, plasterT(T, '#f4f1ea')), plasterC: texMat(T, plasterT(T, '#efe2c4')),
    iron: S('#2e3440', { roughness: 0.5, metalness: 0.3 }), ironG: S('#2f5a4a', { roughness: 0.5, metalness: 0.2 }), gold: S('#e8b84a', { roughness: 0.3, metalness: 0.6 }), brass: S('#d8a83a', { roughness: 0.28, metalness: 0.65 }),
    stone: S('#cdbd9c'), stoneD: S('#a89878'), slate: S('#4a5568', { roughness: 0.6 }), copper: S('#5aa58c', { roughness: 0.6 }), roofR: S('#c8583e'), wood: S('#9a6a3a', { roughness: 0.7 }), woodL: S('#c8955a', { roughness: 0.7 }),
    white: S('#f6f4ee', { roughness: 0.5 }), cloth: S('#fbfaf4', { roughness: 0.9 }), blue: S('#2a62c8', { roughness: 0.6 }), blueL: S('#5a9ae8', { roughness: 0.6 }), red: S('#d8382a', { roughness: 0.55 }), green: S('#2a8a4a', { roughness: 0.6 }),
    bark: S('#6a4a30', { roughness: 0.9 }), leafA: S('#3f8a3a', { roughness: 0.85, flatShading: true }), leafB: S('#5fae3a', { roughness: 0.85, flatShading: true }), leafC: S('#86c84a', { roughness: 0.85, flatShading: true }),
    concrete: S('#e8e4da', { roughness: 0.8 }), glass: S('#8ac8ee', { roughness: 0.15, emissive: '#3a8ac0', emissiveIntensity: 0.2 }), dark: S('#2a2a32'), pink: S('#ff7a9a', { roughness: 0.6 }), cream: S('#f2e6c8'),
    candle: S('#fbf6e6', { roughness: 0.5 }), flame: new T.MeshBasicMaterial({ color: '#ffd870' }), wine: S('#a8142a', { roughness: 0.2 }), silver: S('#e0e4ea', { roughness: 0.2, metalness: 0.8 }),
    china: S('#fbfbf6', { roughness: 0.3 }), roast: S('#b8642a', { roughness: 0.5 }), orange: S('#f08a1c', { roughness: 0.5 }), grape: S('#7a2a8a', { roughness: 0.4 }), velvet: S('#1f4fa8', { roughness: 0.9 }) }; }); }

// angular tree: a trunk and faceted clumps (inkClass silhouette)
function tree(T, k, M, r, x, z, h = 7, R = 2.6, p) { const g = k.group(x, 0, z, r() * TAU, p); k.tube([[0, 0, 0], [0.12, h * 0.4, 0.05], [-0.08, h * 0.7, 0]], 0.18 * h / 7, M.bark, { p: g, segs: 8, radial: 6 });
  const L = [M.leafA, M.leafB, M.leafC]; for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * R * 0.55, y = h * 0.62 + r() * h * 0.38; const m = k.mesh(new T.IcosahedronGeometry(R * (0.42 + r() * 0.22), 0), L[i % 3], Math.cos(a) * d, y, Math.sin(a) * d, { p: g, ink: 'none', cls: 'silhouette' }); m.rotation.set(r() * 3, r() * 3, r() * 3); m.scale.y = 0.8; }
  return g; }
function gasLamp(T, k, M, x, y, z, p) { const g = k.group(x, y, z, 0, p); k.lathe([[0, 0], [0.18, 0], [0.18, 0.12], [0.1, 0.25], [0.07, 0.9], [0.05, 1.0], [0.05, 3.3], [0.08, 3.4], [0, 3.4]], M.ironG, 0, 0, 0, { p: g, seg: 10 });
  k.box(0.5, 0.04, 0.04, M.ironG, 0, 3.15, 0, { p: g, r: 0.01 }); k.lathe([[0, 0], [0.1, 0], [0.2, 0.36], [0.24, 0.42], [0.04, 0.6], [0, 0.66]], M.ironG, 0, 3.4, 0, { p: g, seg: 6 });
  k.cyl(0.16, 0.1, 0.32, cache(T, 'lampG', () => new T.MeshStandardMaterial({ color: '#fff4d0', roughness: 0.3, emissive: '#f0d090', emissiveIntensity: 0.35 })), 0, 3.6, 0, { p: g, seg: 6 }); return g; }
const flagCanvasHU = (w = 512, h = 320) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); ['#d8302a', '#f6f4ee', '#2a8a4a'].forEach((col, i) => { x.fillStyle = col; x.fillRect(0, i * h / 3, w, h / 3 + 1); }); x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, w * 0.03, h); return c; };
export function hungaryFlag(T, o = {}) { const F = makeFlag(T, { kind: 'white', ...o }); const t = new T.CanvasTexture(flagCanvasHU()); t.colorSpace = T.SRGBColorSpace; F.material.map = t; F.material.needsUpdate = true; return F; }

// ================================================================ the Danube bank =====================================
export function danubeBank(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'danubeBank'; const k = makeKit(T, root), r = K.rng(o.seed ?? 4), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const WY = -1.3;
  const water = K.makeSea(T, { size: 1400, color: '#3a96c8', deep: '#3f78b8', crestC: '#e8f6ff', seed: 5, patches: 0.6 }); water.position.set(0, WY, -300); water.userData.noCheck = true; water.userData.noFit = true; root.add(water); skip.push(water);
  // near bank: promenade (cobbles), grass strip with chestnut trees, road, buildings
  k.box(500, 0.3, 40, M.cobble, 0, -0.15, 20, { r: 0, uv: 1.6, cls: 'silhouette', cast: false });
  k.box(500, 0.04, 4, M.grass, 0, 0.02, 8, { r: 0, uv: 3, cls: 'silhouette', cast: false });
  // quay wall: z = 0 face from the water up to the promenade, coping on top; steps cut in at x -1.6..1.6
  for (const [x0, x1] of [[-250, -1.6], [1.6, 250]]) { k.box(x1 - x0, 1.6, 0.8, M.quay, (x0 + x1) / 2, -0.8 + 0.0, -0.4, { r: 0, uv: 1.2, cls: 'silhouette', cast: false }); k.box(x1 - x0, 0.14, 0.95, M.stone, (x0 + x1) / 2, 0.07, -0.35, { r: 0.02, uv: 1 }); }
  { const n = 6, sh_ = (0 - WY) / n; for (let i = 0; i < n; i++) { const y = -sh_ * (i + 1), z = -0.38 * (i + 1); k.box(3.2, 0.1 + sh_ * 0.6, 0.42, M.stone, 0, y + sh_ * 0.2, z + 0.2, { r: 0.02, uv: 1 }); }
    for (const sx of [-1.75, 1.75]) k.box(0.3, 1.6, 2.6, M.quay, sx, -0.6, -1.2, { r: 0.02, uv: 1 }); for (const sx of [-1.75, 1.75]) k.box(0.42, 0.14, 2.7, M.stone, sx, 0.25, -1.2, { r: 0.02 }); }
  // mooring rings and bollards on the coping
  for (let x = -60; x <= 60; x += 7) if (Math.abs(x) > 3) { k.cyl(0.16, 0.2, 0.42, M.iron, x, 0.3, -0.25, { seg: 10 }); k.sph(0.18, M.iron, x, 0.52, -0.25, { s: [1, 0.6, 1] }); }
  // iron railing along the edge (gap at the steps)
  for (const [x0, x1] of [[-80, -2.0], [2.0, 80]]) { const L = x1 - x0, cx = (x0 + x1) / 2; for (const y of [0.55, 1.0]) k.box(L, 0.05, 0.05, M.iron, cx, y, 0.15, { r: 0.01 });
    for (let x = x0; x <= x1 + 0.01; x += 0.3) k.box(0.025, 1.0, 0.025, M.iron, x, 0.55, 0.15, { r: 0 }); for (let x = x0; x <= x1 + 0.01; x += 3) { k.box(0.1, 1.15, 0.1, M.iron, x, 0.58, 0.15, { r: 0.02 }); k.sph(0.07, M.gold, x, 1.2, 0.15, {}); } }
  for (let x = -76; x <= 76; x += 12) if (Math.abs(x) > 3) gasLamp(T, k, M, x + 2.5, 0, 0.75);
  // benches facing the river
  for (const x of [-9, 9, -27, 27]) { const b = k.group(x, 0, 2.2, Math.PI); k.box(1.8, 0.06, 0.45, M.woodL, 0, 0.45, 0, { p: b, r: 0.02 }); k.box(1.8, 0.4, 0.05, M.woodL, 0, 0.75, -0.22, { p: b, r: 0.02 }); for (const sx of [-0.8, 0.8]) k.box(0.06, 0.45, 0.45, M.iron, sx, 0.22, 0, { p: b, r: 0.01 }); }
  for (let x = -90; x <= 90; x += 9) tree(T, k, M, r, x + (r() - 0.5) * 2, 8 + (r() - 0.5) * 0.6, 8 + r() * 2, 3.2 + r() * 0.6);
  // road kerb and apartment blocks
  k.box(500, 0.18, 0.3, M.stone, 0, 0.09, 11.5, { r: 0.02, cast: false });
  { let x = -110, i = 0; const cols = ['#ecd9b0', '#e8c6a0', '#f0e2c4', '#d8c09a', '#e9d2a8', '#f2e8d2']; while (x < 110) { const w = 16 + r() * 8, fl = 4 + (r() < 0.4 ? 1 : 0), h = fl * 3.6 + 1.6, d = 12;
      const b = k.group(x + w / 2, 0, 16 + d / 2, 0); const col = cols[i % cols.length];
      k.box(w, h, d, cache(T, 'bw' + col, () => new T.MeshStandardMaterial({ color: col, roughness: 0.85 })), 0, h / 2, 0, { p: b, r: 0, cls: 'silhouette', cast: false });
      const ft = facadeTex(T, col, 3 + i, fl, Math.max(4, Math.round(w / 3.4)));
      k.mesh(new T.PlaneGeometry(w, h), cache(T, 'fm' + col + i, () => texMat(T, ft, { roughness: 0.85 })), 0, h / 2, -d / 2 - 0.02, { p: b, rot: [0, Math.PI, 0], cast: false, ink: 'none' });
      const roof = new T.Shape(); roof.moveTo(-d / 2, 0); roof.lineTo(d / 2, 0); roof.lineTo(d / 2 - 2.2, 3.2); roof.lineTo(-d / 2 + 2.2, 3.2); roof.closePath();
      k.ext(roof, w, i % 3 === 0 ? M.copper : M.slate, 0, h, 0, { p: b, bevel: 0.05, rot: [0, Math.PI / 2, 0] });
      for (let q = 0; q < Math.floor(w / 4); q++) { const dx = -w / 2 + 2 + q * 4; k.box(1.0, 1.3, 1.2, M.slate, dx, h + 1.1, -d / 2 + 1.6, { p: b, r: 0.03 }); k.box(0.6, 0.7, 0.05, cache(T, 'dorm', () => new T.MeshStandardMaterial({ color: '#f6f0e0', roughness: 0.6 })), dx, h + 1.1, -d / 2 + 0.98, { p: b, r: 0 }); }
      if (r() < 0.5) { k.box(1.0, 2.4, 1.0, cache(T, 'chim', () => new T.MeshStandardMaterial({ color: '#b86a4a', roughness: 0.85 })), w / 2 - 1.5, h + 2.6, 0, { p: b, r: 0.02 }); }
      if (i % 2 === 0) { k.box(w * 0.4, 1.0, 0.4, M.white, 0, h + 0.4, -d / 2 - 0.1, { p: b, r: 0.03 }); }
      x += w + 0.05; i++; } }
  // ---- the Chain Bridge (towers at z -95 and -205, x = BX) ----
  const BX = o.bridgeX ?? -70, DECK = 9;
  { const towerShape = () => { const s = new T.Shape(); s.moveTo(-9, 0); s.lineTo(9, 0); s.lineTo(9, 30); s.lineTo(7, 31.5); s.lineTo(-7, 31.5); s.lineTo(-9, 30); s.closePath(); const hole = new T.Path(); hole.moveTo(-4.2, 0); hole.lineTo(-4.2, 17); hole.absarc(0, 17, 4.2, Math.PI, 0, true); hole.lineTo(4.2, 0); hole.closePath(); s.holes.push(hole); return s; };
    for (const z of [-95, -205]) { const g = k.group(BX, WY - 2, z, Math.PI / 2); k.ext(towerShape(), 7, M.ashlar, 0, 0, 0, { p: g, bevel: 0.2 }); k.box(20, 2, 9, M.stone, 0, 1, 0, { p: g, r: 0.1 });
      k.box(19, 1.2, 7.6, M.stoneD, 0, 30.5, 0, { p: g, r: 0.1 }); k.box(18.4, 1.0, 8.0, M.stone, 0, 24, 0, { p: g, r: 0.1 }); for (const sx of [-6.6, 6.6]) k.box(2.2, 24, 7.4, M.stone, sx, 13, 0, { p: g, r: 0.1 });
      for (const sx of [-5, 0, 5]) k.box(1.4, 3.2, 0.3, M.stoneD, sx, 27, 3.55, { p: g, r: 0.05 }); }
    // deck
    k.box(12, 1.2, 300, M.stoneD, BX, DECK, -150, { r: 0.05, cast: false }); k.box(12.6, 0.4, 300, M.stone, BX, DECK + 0.8, -150, { r: 0.05, cast: false });
    for (const sx of [-6.1, 6.1]) { k.box(0.12, 1.1, 300, M.iron, BX + sx, DECK + 1.4, -150, { r: 0.01, cast: false }); }
    // chains: catenary through anchor - tower top - sag - tower top - anchor; hangers to the deck
    const H = WY - 2 + 31, chainY = (z) => { if (z > -95) return lerp(DECK + 2, H, Math.pow((z - 0) / (-95), 1.6)); if (z < -205) return lerp(DECK + 2, H, Math.pow((z + 300) / (95), 1.6)); const u = (z + 95) / -110; return H - (H - DECK - 3) * 4 * u * (1 - u); };
    for (const sx of [-5.4, 5.4]) { const pts = []; for (let z = 0; z >= -300; z -= 6) pts.push([BX + sx, chainY(z), z]); k.tube(pts, 0.35, M.iron, { segs: 120, radial: 6, cast: false });
      for (let z = -6; z > -300; z -= 6) { const y0 = chainY(z); if (y0 - DECK < 1.6) continue; k.box(0.12, y0 - DECK - 0.6, 0.12, M.iron, BX + sx, (y0 + DECK + 0.6) / 2, z, { r: 0, cast: false }); } }
    for (let i = 0; i < 6; i++) gasLamp(T, k, M, BX + (i % 2 ? 5.6 : -5.6), DECK + 1, -20 - i * 50); }
  // ---- far bank: embankment, parliament, houses, green hills ----
  { const FZ = -300; k.box(900, 3, 40, M.stoneD, 0, WY + 1.4, FZ - 20, { r: 0, cast: false, cls: 'silhouette' }); k.box(900, 0.5, 40, M.grass, 0, WY + 3, FZ - 20, { r: 0, cast: false, cls: 'silhouette' });
    // parliament: long neo-gothic block, red-roofed dome with a spire, rows of pinnacles
    const P = k.group(-190, WY + 3, FZ - 30, 0); const pw = 150, ph = 20, pd = 26;
    const pf = cache(T, 'parlF', () => texMat(T, K.paint(T, 512, 256, (x, hx, w, h) => { x.fillStyle = '#f2ead8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const u = i * w / 40 + 3; x.fillStyle = '#8a9ab8'; x.beginPath(); x.roundRect(u, h * 0.2, w / 40 - 6, h * 0.62, [6, 6, 0, 0]); x.fill(); hx.fillStyle = '#404040'; hx.fillRect(u, h * 0.2, w / 40 - 6, h * 0.62); x.fillStyle = '#e0d4bc'; x.fillRect(u + (w / 40 - 6) / 2 - 1, h * 0.2, 2, h * 0.62); } x.fillStyle = '#d8ccb0'; x.fillRect(0, h * 0.5, w, 4); }, { strength: 1 }), { roughness: 0.85 }));
    k.box(pw, ph, pd, pf, 0, ph / 2, 0, { p: P, r: 0, cast: false, uv: [pw / 4, ph] }); k.box(pw + 1, 4, pd - 6, M.roofR, 0, ph + 2, 0, { p: P, r: 0.3, cast: false });
    for (let i = 0; i <= 30; i++) { const x = -pw / 2 + i * pw / 30; k.cyl(0.5, 0.6, 3, M.cream, x, ph + 1.5, pd / 2, { p: P, seg: 6, cast: false }); k.mesh(new T.ConeGeometry(0.7, 4, 6), M.cream, x, ph + 5, pd / 2, { p: P, cast: false }); }
    for (const sx of [-1, 1]) for (const dx of [10, 40, 64]) { k.box(8, ph + 10, 8, pf, sx * dx, (ph + 10) / 2, pd / 2 + 2, { p: P, r: 0, cast: false, uv: [2, ph + 10] }); k.mesh(new T.ConeGeometry(5.2, 12, 4), M.roofR, sx * dx, ph + 16, pd / 2 + 2, { p: P, cast: false, rot: [0, Math.PI / 4, 0] }); }
    k.cyl(13, 13, 14, pf, 0, ph + 7, 0, { p: P, seg: 16, cast: false }); k.mesh(new T.SphereGeometry(13, 16, 8, 0, TAU, 0, Math.PI / 2), M.roofR, 0, ph + 14, 0, { p: P, cast: false, ink: 'cyl' }); k.mesh(new T.ConeGeometry(2.4, 26, 8), M.cream, 0, ph + 36, 0, { p: P, cast: false });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.mesh(new T.ConeGeometry(0.8, 6, 6), M.cream, Math.cos(a) * 13.2, ph + 17, Math.sin(a) * 13.2, { p: P, cast: false }); }
    // houses along the far bank either side
    for (let i = 0; i < 40; i++) { const x = -420 + i * 21 + r() * 4; if (Math.abs(x + 190) < 90) continue; const w = 14 + r() * 6, h = 10 + r() * 10; const col = ['#f0e2c4', '#e8c6a0', '#f4ead8', '#d8c09a'][i % 4]; k.box(w, h, 12, cache(T, 'fh' + col, () => new T.MeshStandardMaterial({ color: col, roughness: 0.9 })), x, WY + 3 + h / 2, FZ - 26, { r: 0, cast: false });
      k.box(w + 0.6, 3, 10, i % 3 ? M.roofR : M.slate, x, WY + 3 + h + 1.5, FZ - 26, { r: 0.3, cast: false }); }
    // Buda hills with trees and a long palace on the ridge (left, beyond the bridge)
    const hill = new T.CylinderGeometry(160, 260, 70, 14, 2), hp = hill.attributes.position; for (let i = 0; i < hp.count; i++) { const y = hp.getY(i); if (y > 0) { hp.setX(i, hp.getX(i) * (0.9 + 0.2 * Math.sin(i))); hp.setY(i, y + Math.sin(i * 1.7) * 6); } } hill.computeVertexNormals();
    k.mesh(hill, cache(T, 'hillM', () => new T.MeshStandardMaterial({ color: '#5a9a4a', roughness: 1, flatShading: true })), -260, WY + 20, FZ - 230, { ink: 'none', cls: 'silhouette', cast: false });
    const pal = k.group(-250, WY + 55, FZ - 150, 0); k.box(110, 14, 20, M.cream, 0, 7, 0, { p: pal, r: 0, cast: false }); k.box(112, 3, 18, M.copper, 0, 15.5, 0, { p: pal, r: 0.3, cast: false }); k.cyl(9, 9, 10, M.cream, 0, 19, 0, { p: pal, seg: 12, cast: false }); k.mesh(new T.SphereGeometry(9, 12, 6, 0, TAU, 0, Math.PI / 2), M.copper, 0, 24, 0, { p: pal, cast: false, ink: 'cyl' });
    for (let i = 0; i < 50; i++) { const a = r() * TAU, d = 120 + r() * 120; const c = k.mesh(new T.IcosahedronGeometry(9 + r() * 6, 0), [M.leafA, M.leafB][i % 2], -260 + Math.cos(a) * d, WY + 30 + r() * 20, FZ - 230 + Math.sin(a) * d * 0.5, { ink: 'none', cast: false, cls: 'silhouette' }); c.userData.keep = false; } }
  // boats on the river: a moored rowboat and a far paddle steamer
  { const st = k.group(80, WY, -140, 0.2); k.box(36, 2.6, 7, M.white, 0, 0.6, 0, { p: st, r: 0.6 }); k.box(36.4, 0.5, 7.2, M.red, 0, -0.4, 0, { p: st, r: 0.2 }); k.box(16, 2.4, 5, M.white, -2, 3, 0, { p: st, r: 0.2 }); k.cyl(0.9, 0.9, 6, M.dark, 2, 6, 0, { p: st, seg: 12 }); k.box(1.9, 0.6, 1.9, M.red, 2, 8.8, 0, { p: st, r: 0.1 });
    for (const sz of [-1, 1]) k.cyl(3.2, 3.2, 1.2, M.red, 0, 1.6, sz * 4, { p: st, seg: 16, rot: [Math.PI / 2, 0, 0] }); }
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  const update = (t) => { water.userData.U.uT.value = t * 0.8; upd.forEach(f => f(t)); };
  root.userData = { kind: 'danubeBank', skipTone: skip, fog: ['#cfdcec', 90, 1300], update, water, waterY: WY,
    marks: { steps: V(0, 0, 0), boy: V(0.6, 0, 0.45), float: V(2.6, WY, -3.2), swim: V(1.0, WY, -7), bridge: V(BX, DECK + 1, -150) },
    cams: { wide: { p: V(6, 1.6, -2.4), l: V(-20, 4, -30) }, boy: { p: V(4.2, 1.4, -1.6), l: V(0.4, 1.2, 0.4) }, swim: { p: V(3.5, WY + 0.6, -12), l: V(1, WY + 0.4, -7) } } };
  update(0); return root; }

// ================================================================ the 1890s running track ============================
export function trackSet(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'trackSet'; const k = makeKit(T, root), r = K.rng(o.seed ?? 8), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  k.box(400, 0.2, 300, M.grass, 0, -0.1, -60, { r: 0, uv: 3, cls: 'silhouette', cast: false });
  const LW = 1.3, NL = 4, Z0 = -2.6; k.box(220, 0.05, NL * LW + 0.6, M.cinder, 0, 0.025, Z0 + (NL * LW) / 2 - 0.3 + 0.0, { r: 0, uv: 2, cls: 'silhouette', cast: false });
  const lineM = cache(T, 'lineM', () => new T.MeshStandardMaterial({ color: '#fbfaf2', roughness: 0.8 }));
  for (let i = 0; i <= NL; i++) k.box(220, 0.012, 0.06, lineM, 0, 0.056, Z0 + i * LW - 0.0, { r: 0, cast: false, ink: 'none' });
  // finish posts and tape at x = 14
  const FX_ = 14; for (const z of [Z0 - 0.3, Z0 + NL * LW + 0.3]) { k.cyl(0.05, 0.05, 1.6, M.white, FX_, 0.8, z, { seg: 8 }); k.sph(0.07, M.red, FX_, 1.62, z, {}); }
  const tape = k.box(0.02, 0.04, NL * LW + 0.6, M.red, FX_, 1.2, Z0 + NL * LW / 2, { r: 0, keep: true }); tape.userData.noCheck = true;
  // grandstand: wooden stepped stand with a pitched canopy roof on posts, bunting, crowd cards
  const GZ = -6.5; { const rows = 7, x0 = -26, x1 = 26; for (let j = 0; j < rows; j++) k.box(x1 - x0, 0.45 * (j + 1), 0.8, M.woodL, 0, 0.225 * (j + 1), GZ - j * 0.8, { r: 0.01, uv: 1, cast: false });
    k.box(x1 - x0, 4.6, 0.3, M.wood, 0, 2.3 + 0.4, GZ - rows * 0.8 - 0.2, { r: 0, cast: false, cls: 'silhouette' });
    for (let x = x0; x <= x1; x += 6.5) { k.box(0.22, 6.2, 0.22, M.white, x, 3.1, GZ + 0.5, { r: 0.02 }); k.box(0.22, 7.6, 0.22, M.white, x, 3.8, GZ - rows * 0.8, { r: 0.02 }); }
    const roof = new T.Shape(); roof.moveTo(-0.6, 0); roof.lineTo(rows * 0.8 + 1.2, 1.4); roof.lineTo(rows * 0.8 + 1.2, 1.7); roof.lineTo(-0.6, 0.3); roof.closePath();
    k.ext(roof, x1 - x0 + 1, cache(T, 'roofStripe', () => { const t = canvasTex(T, 256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f6f4ee' : '#2a62c8'; x.fillRect(i * w / 8, 0, w / 8, h); } }); t.wrapS = T.RepeatWrapping; t.repeat.set(10, 1); return new T.MeshStandardMaterial({ map: t, roughness: 0.8 }); }), 0, 6.1, GZ + 0.6, { bevel: 0.03, rot: [0, -Math.PI / 2, 0] });
    for (let q = 0; q < 26; q++) { const x = x0 + 1 + q * 2; const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-0.4, 0, 0, 0.4, 0, 0, 0, -0.7, 0], 3)); tri.computeVertexNormals(); const m = k.mesh(tri, [M.blue, M.white, M.red, M.white][q % 4], x, 5.95, GZ + 0.62, { ink: 'none', cast: false }); m.material.side = T.DoubleSide; }
    const crowd = PL.crowdStand(T, { x0: x0 + 0.5, x1: x1 - 0.5, z0: GZ - 0.25, dz: -0.8, y0: 0.45 + 0.02, dy: 0.45, rows: rows - 1, face: 0, fill: 0.9, seed: 14, sp: 0.66 }); root.add(crowd); skip.push(crowd);
    upd.push((t, s) => crowd.userData.update(t, s && s.crowd != null ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : 0.5)); }
  // flagpoles (Greek / Hungarian / British / French / US-style stripes) and trees behind
  const flags = []; for (let i = 0; i < 6; i++) { const x = -24 + i * 9.6, g = k.group(x, 0, GZ - 7.5, 0); k.cyl(0.07, 0.09, 11, M.white, 0, 5.5, 0, { p: g, seg: 8 }); k.sph(0.14, M.gold, 0, 11.1, 0, { p: g });
    const F = i % 2 ? hungaryFlag(T, { w: 2.4, h: 1.5, seed: i }) : makeFlag(T, { kind: ['greek', 'british', 'french'][(i / 2) % 3], w: 2.4, h: 1.5, seed: i }); F.root.position.set(0.05, 10.8, 0); g.add(F.root); g.userData.keep = true; flags.push(F); }
  upd.push((t) => flags.forEach(F => F.update(t)));
  for (let i = 0; i < 26; i++) tree(T, k, M, r, -60 + i * 5 + r() * 2, GZ - 13 - r() * 6, 9 + r() * 3, 3.6);
  for (let i = 0; i < 14; i++) tree(T, k, M, r, -70 + i * 10 + r() * 3, 16 + r() * 8, 8 + r() * 3, 3.4);
  // a hill and a white stadium wall far right
  k.box(60, 2.4, 0.5, M.white, 70, 1.2, -4, { r: 0.05 });
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  root.userData = { kind: 'trackSet', tape, skipTone: skip, fog: ['#d8e6f2', 80, 900], update: (t, s) => upd.forEach(f => f(t, s)),
    marks: { lane0: V(0, 0, Z0 + LW * 0.5), lane1: V(0, 0, Z0 + LW * 1.5), lane2: V(0, 0, Z0 + LW * 2.5), lane3: V(0, 0, Z0 + LW * 3.5), finish: V(FX_, 0, Z0 + NL * LW / 2) },
    cams: { wide: { p: V(10, 1.6, 6), l: V(0, 1.2, -1) } } };
  root.userData.update(0, null); return root; }

// ================================================================ the royal banquet hall =============================
function chandelier(T, k, M, p, x, y, z, R, arms, glows) { const g = k.group(x, y, z, 0, p); k.cyl(0.02, 0.02, 2.0, M.gold, 0, 1.0, 0, { p: g, seg: 6 }); k.lathe([[0, -0.3], [0.12, -0.25], [0.2, 0], [0.12, 0.2], [0.04, 0.35], [0, 0.4]], M.gold, 0, 0, 0, { p: g, seg: 14 });
  k.mesh(new T.TorusGeometry(R, 0.03, 6, 32).rotateX(Math.PI / 2), M.gold, 0, -0.05, 0, { p: g, ink: 'none' });
  for (let i = 0; i < arms; i++) { const a = i / arms * TAU, cx = Math.cos(a) * R, cz = Math.sin(a) * R; k.cyl(0.05, 0.035, 0.06, M.gold, cx, 0.0, cz, { p: g, seg: 8 }); k.cyl(0.025, 0.025, 0.2, M.candle, cx, 0.12, cz, { p: g, seg: 8 });
    const f = k.mesh(new T.SphereGeometry(0.035, 8, 6).scale(1, 1.8, 1), M.flame, cx, 0.27, cz, { p: g, cast: false, ink: 'none' }); f.userData.inkClass = 'hidden'; glows.push(f);
    for (let j = 0; j < 3; j++) k.mesh(new T.OctahedronGeometry(0.035, 0), M.glassC || M.glass, cx * 0.8, -0.2 - j * 0.07, cz * 0.8, { p: g, ink: 'none', cast: false }); }
  return g; }
function candelabrum(T, k, M, p, x, y, z, glows) { const g = k.group(x, y, z, 0, p); k.lathe([[0, 0], [0.1, 0], [0.1, 0.02], [0.04, 0.06], [0.025, 0.4], [0.05, 0.44], [0, 0.46]], M.silver, 0, 0, 0, { p: g, seg: 12 });
  for (const [dx, dy] of [[-0.18, 0.46], [0, 0.56], [0.18, 0.46]]) { if (dx) k.tube([[0, 0.42, 0], [dx * 0.6, 0.38, 0], [dx, dy - 0.02, 0]], 0.012, M.silver, { p: g, segs: 8, radial: 5 });
    k.cyl(0.03, 0.025, 0.04, M.silver, dx, dy, 0, { p: g, seg: 8 }); k.cyl(0.018, 0.018, 0.2, M.candle, dx, dy + 0.12, 0, { p: g, seg: 8 }); const f = k.mesh(new T.SphereGeometry(0.022, 8, 6).scale(1, 1.9, 1), M.flame, dx, dy + 0.26, 0, { p: g, cast: false, ink: 'none' }); f.userData.inkClass = 'hidden'; glows.push(f); }
  return g; }
export function wineGlass(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'wineGlass'; const k = makeKit(T, g); const gl = cache(T, 'glassC', () => new T.MeshStandardMaterial({ color: '#e8f6ff', roughness: 0.05, transparent: true, opacity: 0.5 }));
  k.lathe([[0, 0], [0.04, 0], [0.04, 0.006], [0.006, 0.012], [0.006, 0.08], [0.03, 0.1], [0.04, 0.15], [0.036, 0.19], [0.0, 0.19]], gl, 0, 0, 0, { p: g, seg: 14, ink: 'none' });
  const w = k.lathe([[0, 0.085], [0.028, 0.1], [0.036, 0.135], [0, 0.135]], M.wine, 0, 0, 0, { p: g, seg: 14, ink: 'none' }); g.userData.wine = w; return noCheck(g); }
export function banquetHall(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'banquetHall'; const k = makeKit(T, root), r = K.rng(o.seed ?? 6), skip = [], glows = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const W = 16, D = 11, H = 6.4;
  // floor: blue-white marble checks
  { const t = K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(9); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4f2ec' : '#7aa6dc'; x.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); }
      K.blotch(x, w, h, rr, 80, ['rgb(255,255,255)', 'rgb(190,200,215)'], 0.05, 0.12, 10, 40); hx.fillStyle = '#404040'; for (let i = 0; i <= 4; i++) { hx.fillRect(i * w / 4 - 2, 0, 4, h); hx.fillRect(0, i * h / 4 - 2, w, 4); } }, { strength: 1 });
    k.box(W, 0.1, D + 6, texMat(T, t, { roughness: 0.3 }), 0, -0.05, 3, { r: 0, uv: 2.4, cls: 'silhouette' }); }
  // a blue carpet under the table
  k.box(9.4, 0.02, 4.2, cache(T, 'carpB', () => texMat(T, K.paint(T, 512, 256, (x, hx, w, h) => { x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2d27a'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = '#f6f4ee'; x.lineWidth = 4; x.strokeRect(30, 30, w - 60, h - 60); }, { strength: 0.6 }), { roughness: 0.95 })), 0, 0.01, -0.3, { r: 0, cast: false });
  const plaster = M.plasterW;
  // back wall z = -D/2 + walls, with blue pilasters, meander frieze, portraits, flags, a big window bay on each side
  const backZ = -4.2;
  k.box(W, H, 0.3, plaster, 0, H / 2, backZ - 0.15, { r: 0, uv: 2, cls: 'silhouette', cast: false });
  for (const sx of [-1, 1]) k.box(0.3, H, D, plaster, sx * W / 2, H / 2, backZ + D / 2, { r: 0, uv: 2, cls: 'silhouette', cast: false });
  k.box(W, 0.3, D, plaster, 0, H + 0.15, backZ + D / 2, { r: 0, uv: 2, cls: 'silhouette', cast: false });
  { const mt = meanderTex(T); const fm = new T.MeshStandardMaterial({ map: mt, roughness: 0.6 }); mt.repeat.set(W / 1.6, 1); k.mesh(new T.PlaneGeometry(W, 0.5), fm, 0, H - 0.6, backZ + 0.02, { cast: false, ink: 'none' }); }
  k.box(W, 0.12, 0.2, M.gold, 0, H - 0.3, backZ + 0.08, { r: 0.02 }); k.box(W, 0.9, 0.08, M.blue, 0, 0.45, backZ + 0.04, { r: 0.01 }); k.box(W, 0.06, 0.12, M.gold, 0, 0.92, backZ + 0.06, { r: 0.01 });
  for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) { k.box(0.5, H - 1.1, 0.16, M.blue, x, (H - 1.1) / 2 + 0.25, backZ + 0.08, { r: 0.02 }); k.box(0.7, 0.25, 0.24, M.gold, x, H - 0.98, backZ + 0.1, { r: 0.02 }); k.box(0.66, 0.2, 0.22, M.gold, x, 0.95, backZ + 0.1, { r: 0.02 }); }
  // portraits (king, queen) in gold frames between the pilasters, a big royal crest
  const pt = (kind, x, y, w, h) => { const g = k.group(x, y, backZ + 0.12, 0); k.box(w + 0.24, h + 0.24, 0.1, M.gold, 0, 0, 0, { p: g, r: 0.03 }); k.mesh(new T.PlaneGeometry(w, h), cache(T, 'ptm' + kind, () => new T.MeshStandardMaterial({ map: paintingTex(T, kind).map, roughness: 0.6 })), 0, 0, 0.06, { p: g, cast: false, ink: 'none' }); };
  pt('king', -1.65, 3.3, 1.2, 1.6); pt('queen', 1.65, 3.3, 1.2, 1.6); pt('battle', -4.95, 3.3, 2.0, 1.4); pt('ship', 4.95, 3.3, 2.0, 1.4);
  // crossed Greek flags over the centre pilaster, crown crest
  const flags = []; for (const sx of [-1, 1]) { const F = makeFlag(T, { kind: 'greek', w: 1.4, h: 0.95, seed: sx + 3, wind: 0.25 }); F.root.position.set(sx * 0.08, 4.9, backZ + 0.3); F.root.rotation.set(0, sx < 0 ? Math.PI : 0, sx * -0.55); F.root.userData.keep = true; root.add(F.root); flags.push(F);
    k.cyl(0.02, 0.02, 1.9, M.gold, sx * 0.45, 4.55, backZ + 0.28, { rot: [0, 0, sx * 0.95], seg: 6 }); }
  k.cyl(0.32, 0.28, 0.32, M.gold, 0, 5.3, backZ + 0.25, { seg: 14 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; k.sph(0.06, M.gold, Math.cos(a) * 0.3, 5.5, backZ + 0.25 + Math.sin(a) * 0.05, { seg: 8, seg2: 6 }); } k.sph(0.08, M.red, 0, 5.55, backZ + 0.32, { seg: 10 });
  // windows on the side walls with blue velvet curtains and sunlight
  for (const sx of [-1, 1]) for (const z of [-1.6, 1.6]) { const g = k.group(sx * (W / 2 - 0.16), 0, z, -sx * Math.PI / 2); k.mesh(new T.PlaneGeometry(1.6, 3.4), cache(T, 'winV', () => new T.MeshBasicMaterial({ color: '#d8efff' })), 0, 2.9, 0.02, { p: g, cast: false, ink: 'none' }).userData.inkClass = 'hidden';
    for (const [w_, h_, x_, y_] of [[1.8, 0.12, 0, 4.66], [1.8, 0.12, 0, 1.14], [0.12, 3.6, -0.86, 2.9], [0.12, 3.6, 0.86, 2.9], [0.06, 3.4, 0, 2.9], [1.6, 0.06, 0, 2.6]]) k.box(w_, h_, 0.1, M.white, x_, y_, 0.06, { p: g, r: 0.01 });
    for (const s2 of [-1, 1]) { const cw = 0.7, ch = 4.4, geo = new T.PlaneGeometry(cw, ch, 10, 10), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / cw + 0.5; P.setZ(i, Math.sin(u * TAU * 2) * 0.06); } geo.computeVertexNormals();
      k.mesh(geo, M.velvet, s2 * 1.1, ch / 2 + 0.6, 0.16, { p: g, ink: 'none', cls: 'silhouette' }); } k.box(2.8, 0.3, 0.2, M.gold, 0, 5.0, 0.2, { p: g, r: 0.03 }); }
  // the long table (top y .78), white cloth with a blue runner, chairs behind
  const TL = 7.2, TD = 1.3, TY = 0.78;
  k.box(TL, 0.06, TD, M.wood, 0, TY - 0.03, 0, { r: 0.02 }); k.box(TL + 0.1, 0.012, TD + 0.1, M.cloth, 0, TY + 0.006, 0, { r: 0.004 }); k.box(TL + 0.1, 0.5, 0.02, M.cloth, 0, TY - 0.24, TD / 2 + 0.05, { r: 0 }); k.box(TL + 0.1, 0.5, 0.02, M.cloth, 0, TY - 0.24, -TD / 2 - 0.05, { r: 0 });
  for (const sx of [-1, 1]) k.box(0.02, 0.5, TD + 0.1, M.cloth, sx * (TL / 2 + 0.05), TY - 0.24, 0, { r: 0 });
  k.box(TL - 0.6, 0.004, 0.36, M.blue, 0, TY + 0.014, 0, { r: 0 }); k.box(TL + 0.12, 0.05, 0.02, M.gold, 0, TY - 0.48, TD / 2 + 0.06, { r: 0.005 });
  const seats = []; for (let i = 0; i < 6; i++) { const x = -2.75 + i * 1.1, c = k.group(x, 0, -0.98, 0); seats.push(V(x, 0, -0.98));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.022, 0.022, 0.48, M.gold, sx * 0.2, 0.24, sz * 0.2, { p: c, seg: 6 }); k.box(0.48, 0.06, 0.46, M.velvet, 0, 0.5, 0, { p: c, r: 0.02 });
    const back = new T.Shape(); back.moveTo(-0.24, 0); back.lineTo(0.24, 0); back.lineTo(0.24, 0.7); back.quadraticCurveTo(0, 0.92, -0.24, 0.7); back.closePath(); k.ext(back, 0.05, M.gold, 0, 0.52, -0.24, { p: c, bevel: 0.01 }); k.box(0.38, 0.5, 0.03, M.velvet, 0, 0.88, -0.21, { p: c, r: 0.01 }); }
  // table settings: plates, cutlery, glasses (kept separate so a shot can tip one), candelabra, a roast, fruit, flowers
  const glasses = []; seats.forEach((s, i) => { k.cyl(0.13, 0.11, 0.015, M.china, s.x, TY + 0.02, -0.28, { seg: 18 }); k.cyl(0.1, 0.1, 0.004, cache(T, 'plateRim', () => new T.MeshStandardMaterial({ color: '#2a62c8', roughness: 0.4 })), s.x, TY + 0.029, -0.28, { seg: 18 });
    for (const dx of [-0.18, -0.21, 0.18]) k.box(0.012, 0.004, 0.2, M.silver, s.x + dx, TY + 0.016, -0.28, { r: 0.002 }); const gl = wineGlass(T); gl.position.set(s.x + 0.25, TY + 0.012, -0.12); gl.userData.keep = true; root.add(gl); glasses.push(gl); });
  for (const x of [-3.15, 3.15]) candelabrum(T, k, M, root, x, TY + 0.012, 0.18, glows);
  { const rg = k.group(-1.1, TY + 0.012, 0.15, 0); k.cyl(0.28, 0.24, 0.03, M.silver, 0, 0.015, 0, { p: rg, seg: 20 }); k.sph(0.17, M.roast, 0, 0.1, 0, { p: rg, s: [1.3, 0.75, 0.9] }); for (let i = 0; i < 5; i++) k.sph(0.04, M.green, -0.22 + i * 0.11, 0.05, 0.16, { p: rg, seg: 8, seg2: 6 }); }
  { const fb = k.group(1.7, TY + 0.012, 0.2, 0); k.lathe([[0, 0], [0.08, 0], [0.03, 0.06], [0.03, 0.12], [0.22, 0.16], [0.24, 0.2], [0, 0.2]], M.silver, 0, 0, 0, { p: fb, seg: 16 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.sph(0.06, [M.orange, M.red, M.orange][i % 3], Math.cos(a) * 0.12, 0.25, Math.sin(a) * 0.12, { p: fb, seg: 10, seg2: 8 }); } for (let i = 0; i < 6; i++) k.sph(0.035, M.grape, -0.05 + (i % 3) * 0.04, 0.33 + Math.floor(i / 3) * 0.04, 0.02, { p: fb, seg: 8, seg2: 6 }); }
  // a feast along the front edge (fills the lower frame in seated two-shots): platters, a cake, bread, bottles, fruit
  for (let i = 0; i < 7; i++) { const x = -3.0 + i * 1.0 + (i % 2) * 0.12, z = 0.42; const pg = k.group(x, TY + 0.012, z, 0);
    k.cyl(0.24, 0.2, 0.025, M.silver, 0, 0.012, 0, { p: pg, seg: 20 });
    if (i % 3 === 0) { k.sph(0.13, M.roast, 0, 0.09, 0, { p: pg, s: [1.4, 0.75, 1] }); for (let j = 0; j < 6; j++) k.sph(0.035, j % 2 ? M.green : M.orange, Math.cos(j) * 0.18, 0.04, Math.sin(j) * 0.12, { p: pg, seg: 8, seg2: 6 }); }
    else if (i % 3 === 1) { k.cyl(0.15, 0.16, 0.12, cache(T, 'cakeW', () => new T.MeshStandardMaterial({ color: '#fbf2e0', roughness: 0.6 })), 0, 0.085, 0, { p: pg, seg: 20 }); k.cyl(0.11, 0.12, 0.09, cache(T, 'cakeP', () => new T.MeshStandardMaterial({ color: '#ff9ab8', roughness: 0.6 })), 0, 0.19, 0, { p: pg, seg: 20 }); for (let j = 0; j < 6; j++) k.sph(0.022, M.red, Math.cos(j) * 0.13, 0.15, Math.sin(j) * 0.13, { p: pg, seg: 8, seg2: 6 }); }
    else { for (let j = 0; j < 5; j++) k.sph(0.045, [M.orange, M.grape, M.red][j % 3], Math.cos(j * 1.3) * 0.1, 0.05 + (j > 2 ? 0.06 : 0), Math.sin(j * 1.3) * 0.08, { p: pg, seg: 10, seg2: 8 }); k.box(0.22, 0.07, 0.08, cache(T, 'bread', () => new T.MeshStandardMaterial({ color: '#d89a4a', roughness: 0.7 })), 0.12, 0.05, 0.1, { p: pg, r: 0.03 }); }
    if (i < 6) k.cyl(0.035, 0.04, 0.28, cache(T, 'bottleG', () => new T.MeshStandardMaterial({ color: '#2a6a3a', roughness: 0.2 })), x + 0.5, TY + 0.15, 0.32, { seg: 10 }); }
  for (const x of [-3.2, 2.6]) { const v = k.group(x, TY + 0.012, 0.25, 0); k.lathe([[0, 0], [0.07, 0], [0.09, 0.12], [0.05, 0.22], [0.07, 0.26], [0, 0.26]], M.blueL, 0, 0, 0, { p: v, seg: 14 }); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 0.12; k.sph(0.045, [M.white, M.red, M.pink][i % 3], Math.cos(a) * d, 0.32 + r() * 0.1, Math.sin(a) * d, { p: v, seg: 8, seg2: 6 }); } }
  // two chandeliers, wall sconces, potted palms in the corners, a sideboard with silver at the back
  chandelier(T, k, M, root, -2.4, H - 2.3, -0.2, 0.75, 8, glows).userData.keep = true; chandelier(T, k, M, root, 2.4, H - 2.3, -0.2, 0.75, 8, glows).userData.keep = true;
  for (const x of [-6.6, -3.3, 3.3, 6.6]) { k.box(0.1, 0.4, 0.1, M.gold, x, 2.6, backZ + 0.2, { r: 0.02 }); for (const dx of [-0.15, 0.15]) { k.cyl(0.02, 0.02, 0.16, M.candle, x + dx, 2.9, backZ + 0.28, { seg: 6 }); const f = k.mesh(new T.SphereGeometry(0.02, 8, 6).scale(1, 1.9, 1), M.flame, x + dx, 3.02, backZ + 0.28, { cast: false, ink: 'none' }); f.userData.inkClass = 'hidden'; glows.push(f); } }
  { const sb = k.group(-5.2, 0, backZ + 0.45, 0); k.box(2.4, 0.9, 0.55, M.wood, 0, 0.45, 0, { p: sb, r: 0.03 }); k.box(2.5, 0.05, 0.6, M.white, 0, 0.92, 0, { p: sb, r: 0.01 }); for (let i = 0; i < 3; i++) k.lathe([[0, 0], [0.09, 0], [0.12, 0.12], [0.06, 0.28], [0.08, 0.34], [0, 0.34]], M.silver, -0.7 + i * 0.7, 0.95, 0, { p: sb, seg: 12 }); }
  { const sb = k.group(5.2, 0, backZ + 0.45, 0); k.box(2.4, 0.9, 0.55, M.wood, 0, 0.45, 0, { p: sb, r: 0.03 }); k.box(2.5, 0.05, 0.6, M.white, 0, 0.92, 0, { p: sb, r: 0.01 }); for (let i = 0; i < 4; i++) k.cyl(0.05, 0.05, 0.3, cache(T, 'bottleG', () => new T.MeshStandardMaterial({ color: '#2a6a3a', roughness: 0.2 })), -0.6 + i * 0.4, 1.1, 0, { p: sb, seg: 10 }); }
  for (const sx of [-1, 1]) { const pg = k.group(sx * 7.2, 0, backZ + 0.9, 0); k.lathe([[0, 0], [0.22, 0], [0.3, 0.5], [0.33, 0.6], [0, 0.6]], M.blueL, 0, 0, 0, { p: pg, seg: 14 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; const lf = k.mesh(new T.ConeGeometry(0.12, 1.4, 4), M.leafA, Math.cos(a) * 0.35, 1.3, Math.sin(a) * 0.35, { p: pg, cls: 'silhouette' }); lf.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); } }
  const lamps = []; for (const x of [-2.4, 2.4]) { const L = new T.PointLight('#ffd9a0', 6, 14, 1.5); L.position.set(x, H - 2.6, -0.2); L.userData.k = 1; root.add(L); lamps.push(L); }
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.push(q); if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  const light = { tone: { lit: [1.6, 1.5, 1.3], shade: [0.62, 0.62, 0.74], lift: [0.02, 0.02, 0.03], term: 0.2, lambert: 0.22, sideK: 0.88, spec: 0.35 }, head: [1, 0.97, 0.92],
    env: { hemi: ['#fff2e0', '#8a7a6a', 1.15], sun: ['#ffe8c8', 2.4], fill: 0.45, lamps: 1, envI: 0.25, fog: ['#f0e6d8', 40, 200], exp: 1.0 } };
  const update = (t) => { flags.forEach(F => F.update(t)); glows.forEach((f, i) => { const q = 1 + 0.12 * Math.sin(t * 13 + i * 1.7) + 0.06 * Math.sin(t * 29 + i); f.scale.set(1, q, 1); }); };
  root.userData = { kind: 'banquetHall', indoor: true, light, sunDir: V(-0.45, 0.75, 0.5).normalize(), lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, glasses, tableY: TY,
    marks: { seats, table: V(0, TY, 0) }, cams: { wide: { p: V(0.6, 2.2, 7.5), l: V(0, 1.6, -1) }, head: { p: V(0.3, 1.5, 3.0), l: V(0, 1.4, -1) } } };
  update(0); return root; }

// ================================================================ the 1930 swimming stadium ==========================
export function pool1930(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'pool1930'; const k = makeKit(T, root), r = K.rng(o.seed ?? 3), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const P = PL.POOL, DY = PL.DECK_Y;
  const water = PL.poolWater(T, {}); water.userData.keep = true; root.add(water); skip.push(water);
  const deckM = cache(T, 'deck30', () => texMat(T, K.paint(T, 512, 512, (x, hx, w, h) => { const rr = K.rng(4); x.fillStyle = '#f2ece0'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, rr, 60, ['rgb(228,220,205)', 'rgb(250,248,240)'], 0.06, 0.12, 10, 60);
    x.fillStyle = '#d8cfbc'; hx.fillStyle = '#404040'; for (let i = 0; i <= 4; i++) { x.fillRect(i * w / 4 - 2, 0, 4, h); x.fillRect(0, i * h / 4 - 2, w, 4); hx.fillRect(i * w / 4 - 2, 0, 4, h); hx.fillRect(0, i * h / 4 - 2, w, 4); } }, { strength: 1.2 }), { roughness: 0.6 }));
  for (const [x0, x1, z0, z1] of [[-40, 40, P.z1, 14], [-40, 40, -26, P.z0], [-40, P.x0, P.z0, P.z1], [P.x1, 40, P.z0, P.z1]]) k.box(x1 - x0, 0.3, z1 - z0, deckM, (x0 + x1) / 2, DY - 0.15, (z0 + z1) / 2, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  const tileM = cache(T, 'tile30', () => new T.MeshStandardMaterial({ color: '#7ad0e0', roughness: 0.3 }));
  for (const [w, d, x, z] of [[P.x1 - P.x0, 0.05, 0, P.z1 + 0.025], [P.x1 - P.x0, 0.05, 0, P.z0 - 0.025], [0.05, P.z1 - P.z0, P.x0 - 0.025, (P.z0 + P.z1) / 2], [0.05, P.z1 - P.z0, P.x1 + 0.025, (P.z0 + P.z1) / 2]]) k.box(w, 0.4, d, tileM, x, -0.2, z, { r: 0, cast: false });
  for (const [w, d, x, z] of [[P.x1 - P.x0 + 0.8, 0.4, 0, P.z1 + 0.2], [P.x1 - P.x0 + 0.8, 0.4, 0, P.z0 - 0.2], [0.4, P.z1 - P.z0, P.x0 - 0.2, (P.z0 + P.z1) / 2], [0.4, P.z1 - P.z0, P.x1 + 0.2, (P.z0 + P.z1) / 2]]) k.box(w, 0.06, d, M.white, x, DY + 0.03, z, { r: 0.01 });
  // lane ropes: red / white floats
  for (let i = 1; i < 6; i++) { const z = P.z1 - i * 2.5; for (let x = P.x0 + 0.3; x < P.x1 - 0.2; x += 0.5) k.sph(0.07, (Math.floor((x - P.x0) / 0.5) % 4 < 2) ? M.red : M.white, x, 0.02, z, { seg: 8, seg2: 6, cast: false }); }
  // starting blocks along the near (-x) end, ladders
  for (let i = 0; i < 6; i++) { const z = P.z1 - (i + 0.5) * 2.5; k.box(0.5, 0.5, 0.5, M.white, P.x0 - 0.45, DY + 0.25, z, { r: 0.03 }); k.box(0.3, 0.02, 0.3, M.blue, P.x0 - 0.45, DY + 0.51, z, { r: 0.005 }); }
  for (const x of [-8, 8]) for (const s of [-0.25, 0.25]) k.tube([[x + s, DY, P.z1 + 0.35], [x + s, DY + 0.75, P.z1 + 0.32], [x + s, DY + 0.8, P.z1 - 0.02], [x + s, 0.3, P.z1 - 0.1], [x + s, -0.6, P.z1 - 0.12]], 0.028, M.silver, { segs: 20 });
  // the modernist hall behind the far deck: long white block, a glazed band of tall windows, a tower with a flagpole
  { const g = k.group(0, DY, -24, 0); k.box(64, 9, 6, M.concrete, 0, 4.5, 0, { p: g, r: 0.05, cast: false, cls: 'silhouette' }); k.box(64.6, 0.5, 6.6, M.white, 0, 9.2, 0, { p: g, r: 0.05, cast: false });
    for (let i = 0; i < 14; i++) { const x = -29 + i * 4.45; k.box(3.2, 5.2, 0.1, M.glass, x, 4.6, 3.05, { p: g, r: 0, cast: false }); for (const yy of [2.0, 7.2]) k.box(3.4, 0.14, 0.18, M.white, x, yy, 3.1, { p: g, r: 0.01 }); for (const dx of [-1.6, 0, 1.6]) k.box(0.1, 5.2, 0.16, M.white, x + dx, 4.6, 3.1, { p: g, r: 0.01 }); }
    k.box(64, 1.4, 0.2, M.blue, 0, 0.7, 3.05, { p: g, r: 0.01, cast: false }); k.box(9, 16, 7, M.concrete, -22, 8, 0.5, { p: g, r: 0.05, cast: false });
    for (let i = 0; i < 4; i++) k.box(1.0, 10, 0.12, M.glass, -24.4 + i * 1.6, 9, 4.05, { p: g, r: 0, cast: false }); k.cyl(0.08, 0.08, 6, M.white, -22, 19, 0.5, { p: g, seg: 8 });
    const F = hungaryFlag(T, { w: 3, h: 1.9, seed: 7 }); F.root.position.set(-21.95, 21.8, 0.5 - 24 * 0 ); g.add(F.root); F.root.userData.keep = true; upd.push(t => F.update(t)); }
  // stands with a crowd on the right (x > 14), rising to +x, facing -x; a canopy roof
  { const rows = 8; for (let j = 0; j < rows; j++) k.box(0.8, 0.45 * (j + 1), 22, M.concrete, 15 + j * 0.8, DY + 0.225 * (j + 1), -7, { r: 0.01, cast: false });
    const crowd = PL.crowdStand(T, { x0: -17, x1: 3, z0: 0, dz: 0, y0: 0, dy: 0, rows: 1, fill: 0, seed: 3 }); void crowd;
    // crowd cards on the steps, rotated to face -x: build per row
    for (let j = 0; j < rows - 1; j++) { const c = PL.crowdStand(T, { x0: -17.5, x1: 3.5, z0: 0, dz: 0, y0: 0, dy: 0, rows: 1, face: 0, fill: 0.85, seed: 20 + j, sp: 0.62 });
      const holder = new T.Group(); holder.position.set(15.15 + j * 0.8, DY + 0.45 * (j + 1), -7); holder.rotation.y = -Math.PI / 2; holder.add(c); holder.userData.keep = true; root.add(holder); skip.push(c);
      upd.push((t, s) => c.userData.update(t, s && s.crowd != null ? s.crowd : 0.55)); }
    k.box(0.25, 8, 0.25, M.white, 21.5, DY + 4, -17.5, { r: 0.02 }); k.box(0.25, 8, 0.25, M.white, 21.5, DY + 4, 3.5, { r: 0.02 });
    const roof = k.box(8, 0.25, 22, M.white, 18.5, DY + 8.2, -7, { r: 0.03, cast: false }); roof.rotation.z = 0.12; }
  // diving tower: concrete frame, platforms at 3, 5, 10 m, stairs, rails; a springboard on the deck
  const TW = V(9.5, DY, -17.6);
  { const g = k.group(TW.x, TW.y, TW.z, 0); for (const [sx, sz] of [[-1.4, -1.2], [1.4, -1.2]]) k.box(0.45, 10.2, 0.45, M.concrete, sx, 5.1, sz, { p: g, r: 0.04 });
    k.box(0.5, 10.2, 0.6, M.concrete, 0, 5.1, -1.2, { p: g, r: 0.04 });
    for (const [y, L] of [[3, 2.6], [5, 3.2], [10, 4.2]]) { k.box(2.4, 0.22, L, M.concrete, 0, y, -1.2 + L / 2 - 0.3, { p: g, r: 0.03 }); k.box(2.42, 0.03, L, M.blue, 0, y + 0.12, -1.2 + L / 2 - 0.3, { p: g, r: 0.005 });
      for (const sx of [-1.15, 1.15]) { k.box(0.05, 1.0, L - 0.4, M.silver, sx, y + 0.6, -1.2 + L / 2 - 0.5, { p: g, r: 0.01 }); } }
    for (let i = 0; i < 20; i++) k.box(0.9, 0.06, 0.25, M.concrete, -2.1, 0.5 * i + 0.25, -1.2 + (i % 2) * 0.0, { p: g, r: 0.01 }); k.box(0.06, 10, 0.06, M.silver, -2.55, 5, -1.2, { p: g, r: 0.01 });
    const sb = k.group(-6, 0, 1.0, 0, g); k.box(0.6, 1.0, 0.6, M.concrete, 0, 0.5, -1.6, { p: sb, r: 0.03 }); k.box(0.5, 0.06, 3.2, cache(T, 'springB', () => new T.MeshStandardMaterial({ color: '#f2f0e8', roughness: 0.5 })), 0, 1.05, -0.2, { p: sb, r: 0.02 }); }
  // flags along the far deck, trees behind the hall and on the left (the island park), deck chairs and parasols
  for (let i = 0; i < 6; i++) { const x = -12 + i * 4.8, g = k.group(x, DY, -20.6, 0); k.cyl(0.05, 0.06, 6, M.white, 0, 3, 0, { p: g, seg: 8 }); const F = hungaryFlag(T, { w: 1.6, h: 1.0, seed: i }); F.root.position.set(0.04, 5.9, 0); g.add(F.root); g.userData.keep = true; upd.push(t => F.update(t)); }
  for (let i = 0; i < 26; i++) tree(T, k, M, r, -60 + i * 5 + r() * 2, -32 - r() * 8, 12 + r() * 4, 4.2);
  for (let i = 0; i < 10; i++) tree(T, k, M, r, -22 - r() * 12, -14 + i * 3.2, 9 + r() * 3, 3.4);
  for (let i = 0; i < 5; i++) { const x = -19 + i * 2.2, g = k.group(x, DY, 5.5 + (i % 2) * 0.6, 0.3 - i * 0.12); k.box(0.6, 0.08, 1.5, M.woodL, 0, 0.32, 0, { p: g, r: 0.02, rot: [0.25, 0, 0] }); k.box(0.6, 0.06, 0.6, cache(T, 'dchair' + i, () => new T.MeshStandardMaterial({ color: ['#e8402e', '#2a7ae0', '#ffc81e'][i % 3], roughness: 0.8 })), 0, 0.46, -0.55, { p: g, r: 0.02, rot: [-0.7, 0, 0] }); }
  for (const [x, z, c] of [[-20, 3.5, '#e8402e'], [6.5, 9.5, '#2a7ae0']]) { const g = k.group(x, DY, z, 0); k.cyl(0.03, 0.03, 2.4, M.white, 0, 1.2, 0, { p: g, seg: 6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.mesh(new T.ConeGeometry(1.3, 0.5, 8, 1, true, a, TAU / 8), cache(T, 'para' + c + (i % 2), () => new T.MeshStandardMaterial({ color: i % 2 ? '#f6f4ee' : c, roughness: 0.8, side: T.DoubleSide })), 0, 2.4, 0, { p: g, ink: 'none' }); } }
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; if (q.isMesh && q.material && q.material.transparent) skip.push(q); });
  const update = (t, s) => { root.updateMatrixWorld(true); water.userData.U.uT.value = t; water.userData.U.uO.value.setFromMatrixPosition(root.matrixWorld); upd.forEach(f => f(t, s)); };
  root.userData = { kind: 'pool1930', skipTone: skip, fog: ['#d8e8f4', 80, 700], update, water,
    marks: { you: V(-3, DY, 2.2), deck: V(0, DY, 1), tower: V(TW.x, DY + 10.11, TW.z + 2.4), swim: [V(-5.5, 0, -2.5), V(-1.2, 0, -3.4), V(2.8, 0, -2.6), V(-3.2, 0, -6.0), V(1.0, 0, -7.0), V(5.2, 0, -5.4)] },
    cams: { wide: { p: V(-3, 3.5, 13), l: V(0, 1.5, -8) }, you: { p: V(-1.6, 1.5, 6.2), l: V(-3, 1.4, 2.2) } } };
  update(0, null); return root; }

// ================================================================ stand-ins for A's beach and boat ==================
export function beachStandIn(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'beachStandIn'; const k = makeKit(T, root), r = K.rng(o.seed ?? 2), skip = [], upd = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const sea = K.makeSea(T, { size: 2400, color: '#2f8fd8', deep: '#3a6fd0' }); sea.position.set(0, -0.35, -1100); sea.userData.noCheck = sea.userData.noFit = true; root.add(sea); skip.push(sea);
  const gY = (z) => z < 0 ? z * 0.06 : z * 0.03;
  const sand = new T.PlaneGeometry(200, 60, 40, 24).rotateX(-Math.PI / 2); sand.translate(0, 0, 16); const sp = sand.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, gY(sp.getZ(i))); sand.computeVertexNormals();
  k.mesh(sand, M.sand, 0, 0, 0, { cast: false, ink: 'none', cls: 'silhouette', uv: 2 });
  // surf line: white foam strip
  k.box(200, 0.02, 0.8, cache(T, 'foam', () => new T.MeshStandardMaterial({ color: '#f4fbff', roughness: 0.6 })), 0, -0.33, -5.6, { r: 0, cast: false, ink: 'none' });
  // finish rope line with Greek flags, a crowd behind it, bathing huts
  for (let i = 0; i < 9; i++) { const x = -16 + i * 4, g = k.group(x, gY(5.5), 5.5, 0); k.cyl(0.04, 0.05, 2.4, M.white, 0, 1.2, 0, { p: g, seg: 8 }); const F = makeFlag(T, { kind: 'greek', w: 1.0, h: 0.66, seed: i }); F.root.position.set(0.03, 2.35, 0); g.add(F.root); g.userData.keep = true; upd.push(t => F.update(t)); }
  k.tube([[-16, 1.15, 5.5], [0, 1.0, 5.5], [16, 1.15, 5.5]], 0.025, cache(T, 'rope', () => new T.MeshStandardMaterial({ color: '#d8b880', roughness: 0.9 })), { segs: 30 });
  const crowd = PL.crowdStand(T, { x0: -16, x1: 16, z0: 7.0, dz: 0.75, y0: 0.2, dy: 0.25, rows: 4, face: Math.PI, fill: 0.9, seed: 22, sp: 0.62 }); root.add(crowd); skip.push(crowd);
  upd.push((t, s) => crowd.userData.update(t, s && s.crowd != null ? s.crowd : 0.6));
  for (let i = 0; i < 6; i++) { const x = -30 + i * 12, g = k.group(x, gY(14), 14, 0); k.box(2, 2.4, 2, cache(T, 'hut' + (i % 3), () => new T.MeshStandardMaterial({ color: ['#e8402e', '#2a7ae0', '#f2f0e8'][i % 3], roughness: 0.8 })), 0, 1.2, 0, { p: g, r: 0.03 }); const rf = new T.Shape(); rf.moveTo(-1.2, 0); rf.lineTo(1.2, 0); rf.lineTo(0, 0.9); rf.closePath(); k.ext(rf, 2.2, M.white, 0, 2.4, 0, { p: g, bevel: 0.02 }); }
  root.updateMatrixWorld(true); if (o.merge !== false) mergeStatic(T, root); root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  root.userData = { kind: 'beachStandIn', groundY: gY, skipTone: skip, fog: ['#d4e2f0', 120, 2000], update: (t, s) => { sea.userData.U.uT.value = t; upd.forEach(f => f(t, s)); }, sea,
    marks: { you: V(0, gY(2.2), 2.2), rivalA: V(-1.3, gY(1.0), 1.0), rivalB: V(1.4, gY(0.8), 0.8), reporter: V(1.2, gY(2.6), 2.6), scale: V(-1.6, gY(1.6), 1.6) }, cams: { wide: { p: V(0, 2, 10), l: V(0, 1, 0) } } };
  root.userData.update(0, null); return root; }
export function boatStandIn(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'boatStandIn'; const k = makeKit(T, root), skip = [], V = (x, y, z) => new T.Vector3(x, y, z);
  const sea = K.makeSea(T, { size: 2400, color: '#2f86d0', deep: '#3a6ac8' }); sea.position.set(0, -1.4, 0); sea.userData.noCheck = sea.userData.noFit = true; root.add(sea); skip.push(sea);
  const boat = new T.Group(); root.add(boat); boat.userData.keep = true; const kb = makeKit(T, boat);
  const hull = new T.Shape(); hull.moveTo(-5, 0.4); hull.lineTo(5, 0.4); hull.quadraticCurveTo(5.4, -0.6, 4, -1.6); hull.lineTo(-4, -1.6); hull.quadraticCurveTo(-5.4, -0.6, -5, 0.4); hull.closePath();
  kb.ext(hull, 3.4, cache(T, 'hullW', () => new T.MeshStandardMaterial({ color: '#f2f0e8', roughness: 0.6 })), 0, 0, -1.7, { p: boat, bevel: 0.08 }); kb.box(10.2, 0.14, 0.2, M.wood, 0, 0.45, 0, { p: boat, r: 0.03 }); kb.box(10, 0.1, 3.4, M.woodL, 0, 0.3, -1.7, { p: boat, r: 0.02 });
  kb.box(10.2, 0.3, 0.06, M.red, 0, -1.0, 0.05, { p: boat, r: 0.01 }); kb.cyl(0.35, 0.35, 3, M.dark, 1.5, 1.9, -2.2, { p: boat, seg: 12 }); kb.box(3, 1.6, 1.8, M.white, -1.2, 1.1, -2.4, { p: boat, r: 0.05 });
  const F = makeFlag(T, { kind: 'greek', w: 1.4, h: 0.9, seed: 4 }); kb.cyl(0.04, 0.04, 3, M.wood, -4.6, 1.8, -1.7, { p: boat, seg: 6 }); F.root.position.set(-4.56, 3.25, -1.7); boat.add(F.root);
  root.userData = { kind: 'boatStandIn', skipTone: skip, fog: ['#c8d8e8', 100, 1800], boat, update: (t) => { sea.userData.U.uT.value = t * 1.6; boat.position.y = Math.sin(t * 1.3) * 0.12; boat.rotation.z = Math.sin(t * 1.1) * 0.03; boat.rotation.x = Math.sin(t * 0.9 + 1) * 0.02; F.update(t); },
    marks: { edge: V(0.4, 0.4, -0.3) }, cams: { edge: { p: V(1.4, 0.3, 4.2), l: V(0.4, 1.6, -0.3) } } };
  root.userData.update(0); return root; }

// ================================================================ props ===============================================
export function floatingHat(T) { const M = mats(T), g = new T.Group(); g.name = 'floatingHat'; const k = makeKit(T, g);
  const hat = makeHat(T, 'bowler', {}); const hb = new T.Group(); hb.add(hat); hat.scale.setScalar(0.5); hb.rotation.set(0.5, 0.6, 0.9); hb.position.set(0.42, 0.06, -0.12); g.add(hb);
  const wr = k.group(0.22, 0.02, 0.05, 0); const ring = new T.TorusGeometry(0.2, 0.05, 6, 22).rotateX(Math.PI / 2); k.mesh(ring, M.leafA, 0, 0, 0, { p: wr, ink: 'none', cls: 'silhouette' });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const lf = k.mesh(new T.ConeGeometry(0.045, 0.14, 4), [M.leafA, M.leafB][i % 2], Math.cos(a) * 0.21, 0.03, Math.sin(a) * 0.21, { p: wr, ink: 'none', cls: 'silhouette' }); lf.rotation.set(Math.PI / 2, 0, -a); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2; k.sph(0.035, i % 3 === 0 ? M.red : M.white, Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2, { p: wr, seg: 8, seg2: 6 }); }
  ['#d8302a', '#f6f4ee', '#2a8a4a'].forEach((c, i) => { k.box(0.04, 0.008, 0.18, cache(T, 'rib' + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.7 })), 0.2 + i * 0.04, 0.0, 0.24, { p: wr, r: 0, rot: [0, 0.3, 0] }); });
  g.userData.set = (t) => { hb.position.y = 0.06 + Math.sin(t * 1.6) * 0.02; hb.rotation.z = 1.35 + Math.sin(t * 1.2) * 0.06; wr.position.y = 0.02 + Math.sin(t * 1.6 + 1.1) * 0.02; wr.rotation.set(Math.sin(t * 1.3) * 0.08, t * 0.15, Math.cos(t * 1.1) * 0.06); };
  g.userData.set(0); return noCheck(g); }
export function notepad(T) { const M = mats(T), g = new T.Group(); g.name = 'notepad'; const k = makeKit(T, g);
  const pad = k.group(0, 0, 0, 0, g); k.box(0.13, 0.18, 0.012, cache(T, 'padC', () => new T.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.8 })), 0, 0, 0, { p: pad, r: 0.004 });
  k.mesh(new T.PlaneGeometry(0.12, 0.16), cache(T, 'padP', () => new T.MeshStandardMaterial({ map: canvasTex(T, 128, 170, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9ab8e0'; x.lineWidth = 2; for (let y = 24; y < h; y += 14) { x.beginPath(); x.moveTo(6, y); x.lineTo(w - 6, y); x.stroke(); } x.strokeStyle = '#2a2a3a'; x.lineWidth = 2.5; for (let y = 22; y < 110; y += 14) { x.beginPath(); x.moveTo(10, y); for (let u = 10; u < w - 20 - (y % 3) * 8; u += 6) x.lineTo(u, y - 3 + Math.sin(u * 0.6 + y) * 3); x.stroke(); } }), roughness: 0.8 })), 0, 0, 0.007, { p: pad, cast: false, ink: 'none' });
  const pencil = k.group(0.12, 0, 0.04, 0, g); k.cyl(0.006, 0.006, 0.14, cache(T, 'pencil', () => new T.MeshStandardMaterial({ color: '#f2c02a', roughness: 0.5 })), 0, 0, 0, { p: pencil, seg: 6 }); k.mesh(new T.ConeGeometry(0.006, 0.02, 6), M.woodL, 0, -0.08, 0, { p: pencil, rot: [Math.PI, 0, 0] });
  g.userData.pad = pad; g.userData.pencil = pencil; return noCheck(g); }
// big brass balance with two hanging pans and signboards
export function balance(T) { const M = mats(T), g = new T.Group(); g.name = 'balance'; const k = makeKit(T, g);
  k.cyl(0.42, 0.5, 0.16, M.brass, 0, 0.08, 0, { seg: 20 }); k.lathe([[0, 0], [0.12, 0], [0.08, 0.2], [0.06, 1.9], [0.1, 2.0], [0, 2.05]], M.brass, 0, 0.16, 0, { seg: 14 });
  const beam = k.group(0, 2.2, 0, 0); k.box(2.3, 0.09, 0.09, M.brass, 0, 0, 0, { p: beam, r: 0.03 }); k.sph(0.12, M.brass, 0, 0, 0, { p: beam }); k.mesh(new T.ConeGeometry(0.06, 0.4, 8), M.brass, 0, 0.25, 0, { p: beam });
  const pan = (sx, sign, item) => { const hg = k.group(sx * 1.1, 0, 0, 0, beam); const pg = k.group(0, -1.05, 0, 0, hg);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; k.tube([[0, 1.05, 0], [Math.cos(a) * 0.42, 0.06, Math.sin(a) * 0.42]], 0.008, M.brass, { p: pg, segs: 4, radial: 4 }); }
    k.lathe([[0, 0], [0.45, 0.02], [0.5, 0.1], [0.48, 0.11], [0.43, 0.04], [0, 0.03]], M.brass, 0, 0, 0, { p: pg, seg: 24 });
    const sw = sign === 'WIN' ? 0.7 : 1.5; const sgn = k.group(0, -0.34, 0.1, 0, pg); k.box(sw + 0.06, 0.4, 0.05, M.white, 0, 0, 0, { p: sgn, r: 0.02 }); k.mesh(new T.PlaneGeometry(sw, 0.34), new T.MeshBasicMaterial({ map: canvasTex(T, Math.round(sw * 420), 140, (x, w, h) => { x.fillStyle = sign === 'WIN' ? '#ffd23a' : '#ff4a3a'; x.fillRect(0, 0, w, h); x.font = '800 92px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.strokeStyle = '#17121c'; x.strokeText(sign, w / 2, h / 2 + 4); x.fillStyle = '#ffffff'; x.fillText(sign, w / 2, h / 2 + 4); }), toneMapped: false }), 0, 0, 0.03, { p: sgn, cast: false, ink: 'none' }).userData.inkClass = 'hidden';
    item(pg); return hg; };
  const L = pan(1, 'WILL TO LIVE', (pg) => { const s = new T.Shape(); s.moveTo(0, -0.22); s.bezierCurveTo(-0.38, 0.05, -0.2, 0.32, 0, 0.14); s.bezierCurveTo(0.2, 0.32, 0.38, 0.05, 0, -0.22); k.ext(s, 0.16, cache(T, 'heart', () => new T.MeshStandardMaterial({ color: '#e8202a', roughness: 0.4, emissive: '#600010', emissiveIntensity: 0.2 })), 0, 0.34, 0, { p: pg, bevel: 0.04 }); });
  const R = pan(-1, 'WIN', (pg) => { k.cyl(0.16, 0.16, 0.035, M.gold, 0, 0.3, 0, { p: pg, seg: 24, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.1, 0.1, 0.04, cache(T, 'medalIn', () => new T.MeshStandardMaterial({ color: '#f8d860', roughness: 0.25, metalness: 0.6 })), 0, 0.3, 0.005, { p: pg, seg: 20, rot: [Math.PI / 2, 0, 0] }); k.box(0.08, 0.22, 0.01, M.blue, 0, 0.5, 0, { p: pg, r: 0 }); });
  g.userData.set = (tilt) => { const a = tilt * 0.32; beam.rotation.z = a; L.rotation.z = -a; R.rotation.z = -a; };
  g.userData.set(0); return noCheck(g); }
export function blueprint(T, o = {}) { const g = new T.Group(); g.name = 'blueprint'; const k = makeKit(T, g);
  const tex = canvasTex(T, 512, 360, (x, w, h) => { x.fillStyle = '#2f7ae8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 1; for (let u = 0; u < w; u += 16) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v < h; v += 16) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
    x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.strokeRect(70, 70, 370, 200); x.lineWidth = 2; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(80, 70 + i * 200 / 6); x.lineTo(430, 70 + i * 200 / 6); x.stroke(); }
    x.lineWidth = 3; x.strokeRect(40, 40, 430, 260); x.beginPath(); x.moveTo(440, 300); x.lineTo(480, 300); x.lineTo(480, 160); x.stroke(); x.fillStyle = '#ffffff'; x.font = '800 28px Poppins, sans-serif'; x.fillText('33 m', 230, 62); x.font = '800 22px Poppins, sans-serif'; x.fillText('1930', 400, 340); x.fillText('BUDAPEST', 60, 340);
    x.setLineDash([8, 6]); x.beginPath(); x.arc(470, 110, 26, 0, TAU); x.stroke(); });
  const sheetM = new T.MeshStandardMaterial({ map: tex, roughness: 0.8, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 });
  const W = 0.8, H = 0.56, sheetG = new T.PlaneGeometry(W, H, 1, 20); sheetG.translate(0, -H / 2, 0); const base = Float32Array.from(sheetG.attributes.position.array);
  const sheet = new T.Mesh(sheetG, sheetM); sheet.userData.inkClass = 'hidden'; sheet.castShadow = true; g.add(sheet);
  const roll = k.cyl(0.028, 0.028, W + 0.02, cache(T, 'bpRoll', () => new T.MeshStandardMaterial({ color: '#2a5ac0', roughness: 0.8 })), 0, 0, 0, { p: g, seg: 12, rot: [0, 0, Math.PI / 2] });
  for (let i = 0; i < 2; i++) k.cyl(0.035, 0.035, 0.7, cache(T, 'bpTube', () => new T.MeshStandardMaterial({ color: '#e8ecf4', roughness: 0.8 })), 0.0, 0.02 + i * 0.05, -0.08 - i * 0.03, { p: g, seg: 12, rot: [0, 0, Math.PI / 2 + 0.1 * i] });
  g.userData.tubes = g.children.slice(-2);
  g.userData.set = (open) => { const P = sheetG.attributes.position, a = P.array, L = H * clamp(open);
    for (let i = 0; i < P.count; i++) { const y0 = base[i * 3 + 1]; const d = -y0; if (d <= L) { a[i * 3 + 1] = y0; a[i * 3 + 2] = 0.003 * Math.sin(d * 20); } else { a[i * 3 + 1] = -L; a[i * 3 + 2] = 0; } }
    P.needsUpdate = true; sheetG.computeVertexNormals(); roll.position.set(0, -L, 0.03); roll.visible = open < 0.98; };
  g.userData.set(o.open ?? 1); return noCheck(g); }

// ================================================================ the bear ============================================
function bearFur(T) { return cache(T, 'bearFur', () => K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(8); x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 50, ['rgb(215,210,205)', 'rgb(255,255,255)'], 0.1, 0.22, 14, 40);
  for (let i = 0; i < 700; i++) { const px = r() * w, py = r() * h, l = 5 + r() * 8, a = Math.PI / 2 + (r() - 0.5) * 0.8; x.strokeStyle = r() < 0.5 ? 'rgba(140,130,120,.12)' : 'rgba(255,255,255,.15)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = 'rgba(80,80,80,.35)'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke(); } }, { strength: 0.9, floor: 0 })); }
export function bear(T, o = {}) { const g = new T.Group(); g.name = 'bear'; const k = makeKit(T, g), s = o.scale ?? 1;
  const ft = bearFur(T), fur = new T.MeshStandardMaterial({ color: o.fur || '#9a5a2a', map: ft.map, normalMap: ft.normalMap, normalScale: new T.Vector2(0.45, 0.45), roughness: 0.85 });
  const light = new T.MeshStandardMaterial({ color: '#d8a868', roughness: 0.8 }), black = new T.MeshStandardMaterial({ color: '#1a1416', roughness: 0.35 }), pink = new T.MeshStandardMaterial({ color: '#ff7a8a', roughness: 0.5 }), dark = new T.MeshStandardMaterial({ color: '#3a2214', roughness: 0.6 }), mouthM = new T.MeshStandardMaterial({ color: '#5a1a22', roughness: 0.6 }), white = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.5 });
  const body = k.group(0, 0.95, 0, 0, g); k.sph(1, fur, 0, 0, 0, { p: body, seg: 20, seg2: 14 }).scale.set(0.58, 0.55, 0.85); k.sph(1, fur, 0, 0.12, 0.42, { p: body, seg: 18, seg2: 12 }).scale.set(0.56, 0.58, 0.5); k.sph(1, light, 0, -0.18, 0.5, { p: body, seg: 14, seg2: 10 }).scale.set(0.36, 0.3, 0.3);
  // shaggy tufts along the back for a jagged silhouette
  for (let i = 0; i < 9; i++) { const z = -0.6 + i * 0.15, tf = k.mesh(new T.ConeGeometry(0.09, 0.22, 4), fur, (i % 2 ? 0.08 : -0.08), 0.5 + Math.sin(i * 0.9) * 0.05, z, { p: body, ink: 'none' }); tf.rotation.set(-0.8, 0, (i % 2 ? -0.4 : 0.4)); }
  k.sph(0.12, fur, 0, 0.15, -0.82, { p: body, seg: 10, seg2: 8 });
  const head = k.group(0, 0.35, 0.82, 0, body); k.sph(1, fur, 0, 0, 0, { p: head, seg: 20, seg2: 14 }).scale.set(0.4, 0.37, 0.38);
  k.sph(1, light, 0, -0.1, 0.32, { p: head, seg: 16, seg2: 12 }).scale.set(0.22, 0.17, 0.2); k.sph(0.075, black, 0, -0.02, 0.5, { p: head, seg: 12, seg2: 8 }).scale.set(1.3, 0.85, 1);
  for (const sx of [-1, 1]) { const ear = k.group(sx * 0.27, 0.27, -0.02, 0, head); k.sph(1, fur, 0, 0, 0, { p: ear, seg: 12, seg2: 8 }).scale.set(0.12, 0.12, 0.07); k.sph(1, light, 0, 0, 0.04, { p: ear, seg: 10, seg2: 6 }).scale.set(0.07, 0.07, 0.04);
    const ey = k.group(sx * 0.15, 0.08, 0.33, 0, head); k.sph(1, black, 0, 0, 0, { p: ey, seg: 12, seg2: 8 }).scale.set(0.05, 0.065, 0.035); k.sph(0.018, white, -0.015, 0.022, 0.03, { p: ey, seg: 6, seg2: 4 });
    k.box(0.11, 0.022, 0.02, dark, sx * 0.15, 0.17, 0.33, { p: head, r: 0.008, rot: [0, 0, sx * -0.25] }); }
  const jaw = k.group(0, -0.17, 0.3, 0, head); k.sph(1, mouthM, 0, 0, 0.02, { p: jaw, seg: 12, seg2: 8 }).scale.set(0.15, 0.08, 0.13); k.sph(1, pink, 0, -0.03, 0.1, { p: jaw, seg: 10, seg2: 6 }).scale.set(0.08, 0.03, 0.09); k.sph(1, light, 0, -0.07, 0.02, { p: jaw, seg: 12, seg2: 8 }).scale.set(0.16, 0.06, 0.14);
  for (const sx of [-1, 1]) k.mesh(new T.ConeGeometry(0.018, 0.04, 4), white, sx * 0.08, 0.035, 0.12, { p: jaw, rot: [Math.PI, 0, 0], ink: 'none' });
  // legs: upper + paw, pivots at the hips / shoulders
  const legs = []; for (const [sx, z, front] of [[-1, 0.45, 1], [1, 0.45, 1], [-1, -0.5, 0], [1, -0.5, 0]]) { const lg = k.group(sx * 0.3, 0.88, z, 0, g); k.mesh(new T.CylinderGeometry(0.15, 0.12, 0.7, 12), fur, 0, -0.35, 0, { p: lg }); const paw = k.group(0, -0.75, 0.05, 0, lg); k.sph(1, dark, 0, 0, 0, { p: paw, seg: 12, seg2: 8 }).scale.set(0.16, 0.1, 0.2); for (let i = 0; i < 3; i++) k.sph(0.03, light, -0.07 + i * 0.07, -0.02, 0.18, { p: paw, seg: 6, seg2: 4 }); legs.push({ g: lg, front, sx }); }
  g.scale.setScalar(s); g.userData.speed = 4.2 * s; g.userData.head = head;
  g.userData.update = (t, u = {}) => { const gait = u.gait || 'gallop', f = (u.rate ?? 2.6), a = t * f * TAU;
    if (gait === 'gallop') { body.position.y = 0.95 + Math.abs(Math.sin(a)) * 0.12; body.rotation.x = Math.sin(a) * 0.14; head.rotation.x = -Math.sin(a + 0.6) * 0.12 - 0.05; jaw.rotation.x = 0.25 + Math.sin(a * 2) * 0.08;
      legs.forEach((L) => { const ph = a + (L.front ? 0 : Math.PI) + (L.sx > 0 ? 0.35 : 0); L.g.rotation.x = Math.sin(ph) * 0.75; L.g.position.y = 0.88 + Math.max(0, Math.cos(ph)) * 0.08 + (body.position.y - 0.95); }); }
    else { body.position.y = 0.95 + Math.sin(t * 2) * 0.01; body.rotation.x = 0; head.rotation.x = Math.sin(t * 1.3) * 0.05; jaw.rotation.x = 0.15; legs.forEach(L => { L.g.rotation.x = 0; L.g.position.y = 0.88; }); } };
  g.userData.update(0); return g; }

// ================================================================ people (makeSticky specs) ===========================
export const youSpec = (seed = 34) => ({ seed, hat: 'none', hair: '#3a2416', hairStyle: 'side', costume: { base: '#f6f4ee', stripes: '#d8302a', stripeN: 7, trousers: '#d8302a', seed }, legC: '#86707a', limbC: '#86707a' });
export const rivalSpec = (seed, o = {}) => ({ seed, hat: 'none', hair: o.hair || '#2a1a12', hairStyle: o.hairStyle || 'bowl', tache: true, tacheC: o.hair || '#2a1a12', wide: 1.18, costume: { base: o.base || '#1f2a4a', stripes: o.stripe || null, stripeN: 5, trousers: o.base || '#1f2a4a', seed }, legC: '#86707a' });
export const boySpec = (seed = 13) => ({ seed, hat: 'flatcap', hatC: '#4a5a7a', hair: '#3a2416', hairStyle: 'side', costume: { base: '#f4f2ec', collar: '#2a4a8a', cravat: '#d8302a', trousers: '#2a3a5a', seed }, legC: '#2a3a5a', shoe: '#2a1e16' });
export const reporterSpec = (seed = 77) => ({ seed, hat: 'bowler', hatC: '#3a2a22', tache: true, tacheC: '#5a3a1a', costume: { base: '#f2ecdc', coat: '#a8784a', vest: '#6a4a2a', cravat: '#2a62c8', buttons: '#e8d8a0', seed }, legC: '#6a4a2a', shoe: '#2a1e16' });
export const princeSpec = () => ({ seed: 90, hat: 'none', hair: '#2a1a12', hairStyle: 'side', tache: true, tacheC: '#2a1a12', costume: { base: '#1f3a7a', coat: '#1f3a7a', trim: '#e8c050', buttons: '#f2d27a', sash: '#7ab4f0', collar: '#e8c050', seed: 90 }, legC: '#1a2440', shoe: '#141218' });
export const guestSpec = (seed, o = {}) => { const lady = o.lady ?? seed % 2 === 0; return lady ? { seed, hat: 'none', hair: ['#5a3418', '#2a1a12', '#c08a3a'][seed % 3], hairStyle: 'bun', costume: { base: o.dress || ['#c83a5a', '#3a8a6a', '#8a4ae0'][seed % 3], collar: '#ffffff', buttons: '#f2d27a', seed }, legC: '#3a2a2a' }
  : { seed, hat: 'none', hair: ['#2a1a12', '#5a3418', '#8a8a8a'][seed % 3], hairStyle: 'side', tache: seed % 3 !== 1, tacheC: '#3a2a22', costume: { base: '#f6f4ee', coat: '#1e1c22', vest: '#f2f0e8', cravat: '#17121c', seed }, legC: '#1e1c22' }; };
export const runnerSpec = (seed, o = {}) => ({ seed, hat: 'none', hair: o.hair || ['#2a1a12', '#5a3418', '#c08a3a'][seed % 3], hairStyle: 'side', tache: o.tache ?? seed % 2 === 0, tacheC: '#2a1a12', costume: { base: '#f6f4ee', sash: o.sash || null, trousers: o.shorts || '#1e2a4a', seed }, legC: '#86707a' });
export const architectSpec = (base = {}) => ({ ...base, seed: (base.seed || 34) + 100, hat: 'none', hair: '#7a6a5a', hairStyle: 'side', tache: true, tacheC: '#6a5a4a', costume: { base: '#f4f2ee', coat: '#5a6070', vest: '#5a6070', cravat: '#c8302a', buttons: '#2a2a30', seed: 5 }, legC: '#4a5060', shoe: '#2a1e16' });
export const swimmer30Spec = (seed, o = {}) => ({ seed, hat: 'beanie', hatC: o.cap || ['#e8402e', '#ffffff', '#ffc81e', '#2a7ae0'][seed % 4], hair: '#3a2416', hairStyle: 'bob', costume: { base: o.suit || ['#1f3a7a', '#c8302a', '#1a1a1e', '#2a8a4a'][seed % 4], seed }, legC: '#86707a' });
