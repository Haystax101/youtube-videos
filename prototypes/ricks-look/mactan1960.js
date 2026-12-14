// Second-half sets, props and cast for ep 037 "They sailed around the world underwater" (USS Triton, Operation Sandblast,
// 1960; beats 7-14): the crew bunk room, the glowing reactor room (NO AIR NEEDED), the moonlit night sea with the sail
// awash and the snorkel mast sucking in air, the comic queue of sailors sharing one bendy snorkel, the tropical island of
// Mactan (palms, turquoise water, the white Magellan obelisk, nipa huts, an outrigger canoe), the periscope popping up,
// the round periscope view with crosshairs, a 1960 press camera with a flash, the cartoon sea-serpent thought bubble,
// the homecoming harbour (crowds, flags, band, WELCOME HOME), the 1960 press room (podium, microphones, flashbulbs, the
// world map with the route) and the newspaper AROUND THE WORLD UNDER THE SEA. Same kit as tromso1999.js: painted canvas
// textures with normal maps (kit.js paint), chunky bevelled shapes with baked ink normals (interiors.js makeKit),
// MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up, floor y = 0, people face +z, the camera side (+z) of
// every room is open. Bright and saturated. Every update is a pure function of its arguments (frames render out of order).
//
//   import * as MC from '../../prototypes/ricks-look/mactan1960.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s, q), marks, cams }) ----
//   MC.bunkRoom(T)     INDOOR: a submarine berthing space: three-high steel bunks along x against the back wall (z -0.9),
//          blue curtains, reading lamps, lockers, sea bags, overhead pipes with red / yellow valve wheels, green and red
//          panel lights, a green footlocker in front of the centre stack. marks: bunk / bunkL / bunkR (top bunks), mid,
//          low (centre stack, the low one open), lowL (mattress-top centres, y = top), locker (floor point; seat 0.45).
//   MC.reactorRoom(T)  INDOOR: the reactor compartment: a big rounded reactor vessel behind a yellow-and-black rail with a
//          round port glowing Cherenkov blue (rods pulse), pipes in red / green / blue, gauges whose needles swing, a big
//          sign NO AIR NEEDED (crossed-out flame) that lights up (q.sign 0..1), a radiation sign. update(t, s, { sign, glow })
//          marks: eng (engineer's spot left of the vessel, facing +z), sign (sign centre), core (port centre).
//   MC.nightSea(T)  INDOOR-lit outdoor (own moonlit light): a starry navy sky with a big moon, a moonlit sea (y 0) with
//          a glitter path. The sub is a prop the shot places (sail awash). update(t, s, { sail (set-local sail centre at the
//          waterline), sailL, head (set-local snorkel head), air 0..1 }): foam round the sail, curly air wisps spiralling
//          into the head. Set userData.cam = the page camera (sky, moon and glitter follow it).
//   MC.snorkelHall(T)  INDOOR: a crowded sub passageway (pipes, bunks, lockers, lights) with a ceiling hatch from which one
//          long bendy striped snorkel hose comes down; userData.hose(mouth Vector3 world | null) bends it to a mouth.
//          marks: q0..q4 (queue spots, front to back, facing +z), hatch (hose top).
//   MC.mactan(T)       OUTDOOR (env 'day'): Mactan island: turquoise sea (z < 0), white sand beach rising toward +z,
//          palms, nipa huts on stilts, the white Magellan obelisk on its stepped plinth, green hills, fishing canoes
//          pulled up, nets on poles, gulls. update(t, s, { peri 0..1, periAt Vector3 local }) raises the periscope
//          (userData.peri) out of the water. userData.seaY(x, z, t) water height. marks: canoe (sea spot for the canoe),
//          peri (periscope spot), monument, beach (story spot on the sand), friend0..2, wide (a camera target).
//   MC.connStandIn(T)  INDOOR: a stand-in control-room corner: the periscope column with handles and eyepiece, dial
//          panels, pipes, red / green lights (used only until agent A's control room exists). marks: peri (operator spot,
//          facing +z with the eyepiece in front of his face), column.
//   MC.harbourHome(T)  OUTDOOR (env 'day'): the homecoming harbour: a concrete pier along x (top y 1.6) with bollards,
//          the submarine's berth at marks.sub (place the sub prop there with its deck at userData.DECK) with sailors lined on deck, a waving card crowd, flags and bunting, a WELCOME HOME
//          banner, sheds, a crane, hills and far ships, gulls. update(t, s, { cheer }) marks: pier (front of the crowd),
//          band, news (newsboy spot), sub.
//   MC.pressRoom(T)    INDOOR: 1960 press room: blue drapes, a big world map with the dotted route and a sub icon, two
//          flags, a podium with a gold star and a cluster of microphones. update(t, s) marks: podium (speaker spot behind
//          it), photoL / photoR (photographer spots), map.
// ---- PROPS (Groups, every mesh userData.noCheck) ----
//   subStandIn(T)       a 90 m stylised nuclear submarine (bow +x), hull axis at y = 0 (agent A's TR6.submarine convention):
//          userData.marks { sailTop, snorkTop, periTop, deckFwd }, deckY, set(t, { snorkel 0..1 }).
//   periscope(T)        the periscope head and tube (origin at the waterline, 2.4 m above it), foam ring.
//   outrigger(T)        a wooden dugout canoe with bamboo outriggers (bow +z, seat y 0.32), userData.paddle (Group).
//   camera1960(T)       a 1960 press camera with a flash reflector (origin at the body centre, lens toward +z).
//   thoughtBubble(T)    a white cloud bubble with a sky inside and a cartoon green sea serpent whose head is a
//          periscope; userData.set(t, k, cam, from) pops it (k 0..1), faces the camera, trailing puffs toward `from`.
//   periscopeMask(T)    the round periscope view overlay (black surround, crosshairs, ticks): userData.fit(cam, k).
//   newspaper(T)        a 1960 broadsheet front page AROUND THE WORLD UNDER THE SEA (0.62 x 0.86, faces +z).
//   qPop(T, text)       a yellow '?' / '!' pop sprite (labelSprite); flashBulb(T) an additive flash glow.
//   airSign / thumb helpers: thumbUp(T) a mitten thumb to add to a hand.
// ---- PEOPLE (makeSticky specs) ----
//   sailorSpec(i, o), youSpec(), engineerSpec(), fisherSpec(), friendSpec(i), presidentSpec(), photogSpec(i),
//   newsboySpec(), bandSpec(i).  MC.dixie(c) turns a white beanie into a US Navy 'dixie cup' cap (call after makeSticky).
//   MC.tie(c, color) paints a tie on the torso.

import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as NA from './nature.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { gulls as gullFlock } from './amazon.js';
export const label = labelSprite;
export { inkShield };

const TAU = Math.PI * 2;
const C = new WeakMap();
const cache = (T, k, f) => { let m = C.get(T); if (!m) C.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const fract = (x) => x - Math.floor(x);
const INKC = '#17121c';
const FONT = (s) => `800 ${s}px Poppins, Arial Black, sans-serif`;
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noDepth = true; q.userData.keep = true; q.userData.noCheck = true; q.userData.noFit = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const noCheck = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const mergedNoCheck = (root) => { root.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; }); };
const canvasTex = (T, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { canvas: c, ctx: x }; return t; };
const basic = (T, color, o = {}) => new T.MeshBasicMaterial({ color, toneMapped: false, ...o });
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

// ---------------------------------------------------------------- textures -----------------------------------------
function plateTex(T, base, seed, o = {}) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.n ?? 2; for (let i = 0; i <= n; i++) { const u = i * w / n; x.fillStyle = sh(base, 0.78); x.fillRect(u - 2, 0, 4, h); x.fillRect(0, u - 2, w, 4); hx.fillStyle = '#404040'; hx.fillRect(u - 2, 0, 4, h); hx.fillRect(0, u - 2, w, 4);
    for (let v = 12; v < h; v += 28) { x.fillStyle = sh(base, 1.18); x.beginPath(); x.arc(u + 9, v, 3.2, 0, TAU); x.fill(); hx.fillStyle = '#e0e0e0'; hx.beginPath(); hx.arc(u + 9, v, 3.2, 0, TAU); hx.fill(); } }
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.03})`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 2); } }, { strength: 1.5 }); }
function deckTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(8); x.fillStyle = '#5a6472'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const cx = i * 32 + 16 + (j % 2) * 16, cy = j * 32 + 16; x.fillStyle = '#6e7888'; x.save(); x.translate(cx, cy); x.rotate(j % 2 ? 0.7 : -0.7); x.fillRect(-11, -3, 22, 6); x.restore();
    hx.fillStyle = '#d0d0d0'; hx.save(); hx.translate(cx, cy); hx.rotate(j % 2 ? 0.7 : -0.7); hx.fillRect(-11, -3, 22, 6); hx.restore(); }
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.06})`; x.fillRect(r() * w, r() * h, 4, 4); } }, { strength: 1.4 }); }
function fabricTex(T, base, seed) { return K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 32) { const g = x.createLinearGradient(u, 0, u + 32, 0); g.addColorStop(0, sh(base, 0.8)); g.addColorStop(0.5, sh(base, 1.12)); g.addColorStop(1, sh(base, 0.8)); x.fillStyle = g; x.fillRect(u, 0, 32, h);
    const hg = hx.createLinearGradient(u, 0, u + 32, 0); hg.addColorStop(0, '#404040'); hg.addColorStop(0.5, '#d0d0d0'); hg.addColorStop(1, '#404040'); hx.fillStyle = hg; hx.fillRect(u, 0, 32, h); }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 1, 3); } }, { strength: 1.2 }); }
function thatchTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#c89a52'; x.fillRect(0, 0, w, h); hx.fillStyle = '#606060'; hx.fillRect(0, 0, w, h);
  for (let row = 0; row < 8; row++) { const y0 = row * 64; for (let i = 0; i < 220; i++) { const u = r() * w, L = 30 + r() * 40; x.strokeStyle = [sh('#c89a52', 0.75), sh('#d8b068', 1.05), '#e8c47a', sh('#b8883e', 0.9)][i % 4]; x.lineWidth = 2 + r() * 2; x.beginPath(); x.moveTo(u, y0 + r() * 10); x.lineTo(u + (r() - 0.5) * 6, y0 + L); x.stroke();
    hx.strokeStyle = r() < 0.5 ? '#c0c0c0' : '#707070'; hx.lineWidth = 2; hx.beginPath(); hx.moveTo(u, y0); hx.lineTo(u, y0 + L); hx.stroke(); }
    x.fillStyle = 'rgba(60,40,20,.35)'; x.fillRect(0, y0 + 58, w, 6); } }, { strength: 1.8 }); }
function bambooTex(T) { return K.paint(T, 256, 256, (x, hx, w, h) => { x.fillStyle = '#d8b870'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let u = 0; u < w; u += 21) { x.fillStyle = sh('#d8b870', 0.8 + (u % 3) * 0.1); x.fillRect(u, 0, 18, h); x.fillStyle = 'rgba(90,60,20,.5)'; x.fillRect(u, 0, 2, h); for (let v = 30 + (u % 40); v < h; v += 80) { x.fillStyle = '#9a7a3a'; x.fillRect(u, v, 18, 4); hx.fillStyle = '#e0e0e0'; hx.fillRect(u, v, 18, 4); } } }, { strength: 1.4 }); }
function concreteTex(T) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(41); x.fillStyle = '#c8c4b8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 120, ['#b8b4a8', '#d6d2c6'], 0.05, 0.12, 10, 40); x.strokeStyle = 'rgba(80,70,60,.35)'; x.lineWidth = 3; for (const u of [0, 256]) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.moveTo(0, u); x.lineTo(w, u); x.stroke(); hx.strokeStyle = '#303030'; hx.lineWidth = 4; hx.beginPath(); hx.moveTo(u, 0); hx.lineTo(u, h); hx.moveTo(0, u); hx.lineTo(w, u); hx.stroke(); } }, { strength: 1.2 }); }

function mats(T) { return cache(T, 'mats', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o }), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  const M = {
    hull: S({ color: '#3a4256', roughness: 0.35, metalness: 0.15 }), hullD: S({ color: '#283044', roughness: 0.4 }), antifoul: S({ color: '#b8342a', roughness: 0.5 }),
    plateG: X(plateTex(T, '#b8c8c0', 3), { roughness: 0.45 }), plateC: X(plateTex(T, '#e8e2d0', 4), { roughness: 0.45 }), plateB: X(plateTex(T, '#9ab8d8', 5), { roughness: 0.45 }), plateY: X(plateTex(T, '#e8d8a8', 6), { roughness: 0.45 }),
    deck: X(deckTex(T), { roughness: 0.5, metalness: 0.2 }), curtain: X(fabricTex(T, '#2a6ad8', 7), { roughness: 0.85, side: T.DoubleSide }), drape: X(fabricTex(T, '#1f3f9a', 9), { roughness: 0.85 }),
    thatch: X(thatchTex(T), { roughness: 0.9 }), bamboo: X(bambooTex(T), { roughness: 0.7 }), concrete: X(concreteTex(T), { roughness: 0.85 }), sand: X(K.sandTex(T, { base: '#f4e4b8', seed: 5 }), { roughness: 0.95 }),
    wood: X(K.planks(T, { base: '#9a6a3a', n: 4, seed: 33, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.7 }), woodL: X(K.planks(T, { base: '#c8945a', n: 5, seed: 34, butt: false, nails: false, w: 512, h: 512 }), { roughness: 0.65 }),
    white: S({ color: '#f6f6f2', roughness: 0.4 }), cream: S({ color: '#f4ecd8', roughness: 0.5 }), grey: S({ color: '#9aa4b2', roughness: 0.5 }), greyD: S({ color: '#4a5260', roughness: 0.5 }), greyL: S({ color: '#c8d0da', roughness: 0.45 }),
    steel: S({ color: '#b8c4d2', roughness: 0.28, metalness: 0.6 }), chrome: S({ color: '#e8eef4', roughness: 0.12, metalness: 0.85 }), black: S({ color: '#26242c', roughness: 0.5 }), brass: S({ color: '#e0a83a', roughness: 0.3, metalness: 0.55 }),
    red: S({ color: '#e0302a', roughness: 0.45 }), redD: S({ color: '#a81c20', roughness: 0.5 }), orange: S({ color: '#ff7a1c', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }),
    green: S({ color: '#2fae5a', roughness: 0.45 }), greenD: S({ color: '#1f7a42', roughness: 0.5 }), blue: S({ color: '#2a6ad8', roughness: 0.45 }), blueL: S({ color: '#8ac8f4', roughness: 0.45 }), navy: S({ color: '#1f2f6a', roughness: 0.5 }),
    mattress: S({ color: '#e8ecf2', roughness: 0.8 }), blanket: S({ color: '#3a5aa8', roughness: 0.85 }), khaki: S({ color: '#c8b078', roughness: 0.7 }), bag: S({ color: '#e8dcb8', roughness: 0.85 }),
    leaf: S({ color: '#3aa84a', roughness: 0.6 }), leafD: S({ color: '#1f7a3a', roughness: 0.65 }), stone: S({ color: '#f4f2ec', roughness: 0.55 }), stoneS: S({ color: '#dcd8cc', roughness: 0.6 }),
    rubber: S({ color: '#2c2a30', roughness: 0.75 }), net: S({ color: '#d8c8a0', roughness: 0.9, transparent: true, opacity: 0.85, side: T.DoubleSide }),
    glass: S({ color: '#cfeeff', roughness: 0.04, transparent: true, opacity: 0.22, depthWrite: false }),
    lampG: basic(T, '#3aff7a'), lampR: basic(T, '#ff3a2a'), lampY: basic(T, '#ffd23a'), lampW: basic(T, '#fff6dc'), lampB: basic(T, '#7ae8ff'),
  };
  for (const k of ['lampG', 'lampR', 'lampY', 'lampW', 'lampB']) M[k].userData.noTone = true; return M; }); }

// ---------------------------------------------------------------- lighting -----------------------------------------
const LIGHT_SUB = { tone: { lit: [1.62, 1.52, 1.36], shade: [0.56, 0.54, 0.66], lift: [0.02, 0.02, 0.028], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 0.97, 0.92],
  env: { hemi: ['#fff4e4', '#7a7a8a', 1.15], sun: ['#fff0d8', 2.6], fill: 0.42, lamps: 1, envI: 0.3, fog: ['#e8e0d4', 30, 160], exp: 1.0 } };
const LIGHT_REACTOR = { tone: { lit: [1.36, 1.56, 1.66], shade: [0.46, 0.56, 0.72], lift: [0.02, 0.03, 0.04], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.4 }, head: [0.94, 1.0, 1.02],
  env: { hemi: ['#eaf8ff', '#6a8098', 1.15], sun: ['#f0fbff', 2.5], fill: 0.45, lamps: 1, envI: 0.3, fog: ['#d8eef6', 30, 160], exp: 1.0 } };
const LIGHT_NIGHT = { tone: { lit: [0.95, 1.05, 1.5], shade: [0.3, 0.33, 0.62], lift: [0.012, 0.014, 0.04], term: 0.2, lambert: 0.25, sideK: 0.86, spec: 0.5 }, head: [0.86, 0.88, 1.0],
  env: { hemi: ['#a8b8ff', '#2a3468', 1.25], sun: ['#e0e8ff', 2.4], fill: 0.35, lamps: 1, envI: 0.35, fog: ['#2a3a7a', 120, 1400], exp: 1.0 } };
const LIGHT_PRESS = { tone: { lit: [1.6, 1.52, 1.4], shade: [0.52, 0.52, 0.68], lift: [0.02, 0.02, 0.03], term: 0.18, lambert: 0.25, sideK: 0.86, spec: 0.38 }, head: [1, 0.98, 0.95],
  env: { hemi: ['#fff8ec', '#7a7a8a', 1.15], sun: ['#fff4e0', 2.6], fill: 0.42, lamps: 1, envI: 0.3, fog: ['#e4e0e8', 30, 160], exp: 1.0 } };
export const LIGHTS = { sub: LIGHT_SUB, reactor: LIGHT_REACTOR, night: LIGHT_NIGHT, press: LIGHT_PRESS };
const room = (T, name, LIGHT, sunDir) => { const root = new T.Group(); root.name = name; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z);
  return { root, k, V, skip: [], lamps: [], light: JSON.parse(JSON.stringify(LIGHT)), sunDir: sunDir.normalize() }; };
const finish = (T, R, kind, update, marks, cams, extra = {}) => { const { root, light, sunDir, lamps, skip } = R; root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  root.userData = { kind, indoor: true, light, sunDir, lamps, skipTone: skip, fog: light.env.fog, noClouds: true, update, marks, cams, ...extra }; return root; };
const glowPlane = (T, k, w, h, mat, x, y, z, skip, o = {}) => { const m = k.mesh(new T.PlaneGeometry(w, h), mat, x, y, z, { ink: 'none', cast: false, ...o }); hidden(m); skip.push(m); return m; };

// ---------------------------------------------------------------- shared interior dressing -------------------------
function pipeRun(T, k, M, y, z, x0, x1, mat, r = 0.05) { k.cyl(r, r, x1 - x0, mat, (x0 + x1) / 2, y, z, { rot: [0, 0, Math.PI / 2], seg: 10 }); for (let x = x0 + 0.4; x < x1; x += 1.1) k.cyl(r * 1.5, r * 1.5, 0.06, M.steel, x, y, z, { rot: [0, 0, Math.PI / 2], seg: 10 }); }
function valveWheel(T, k, M, x, y, z, mat, r = 0.16, rot = [0, 0, 0]) { const g = k.group(x, y, z, 0); g.rotation.set(...rot); k.mesh(new T.TorusGeometry(r, r * 0.14, 8, 20), mat, 0, 0, 0, { p: g });
  for (let i = 0; i < 4; i++) k.box(r * 1.9, r * 0.12, r * 0.12, mat, 0, 0, 0, { p: g, r: 0.005, rot: [0, 0, i * Math.PI / 4] }); k.cyl(r * 0.25, r * 0.25, r * 0.4, M.steel, 0, 0, -r * 0.2, { p: g, rot: [Math.PI / 2, 0, 0], seg: 10 }); return g; }
function gauge(T, k, M, x, y, z, r, skip, o = {}) { const g = k.group(x, y, z, 0); k.cyl(r * 1.15, r * 1.15, 0.05, M.brass, 0, 0, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 24 });
  const face = canvasTex(T, 256, 256, (x2, w) => { x2.fillStyle = o.face || '#fbf8ec'; x2.beginPath(); x2.arc(128, 128, 124, 0, TAU); x2.fill(); x2.strokeStyle = INKC; x2.lineWidth = 6;
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5; x2.beginPath(); x2.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); x2.lineTo(128 + Math.cos(a) * (i % 5 ? 86 : 74), 128 + Math.sin(a) * (i % 5 ? 86 : 74)); x2.stroke(); }
    x2.strokeStyle = '#e0302a'; x2.lineWidth = 12; x2.beginPath(); x2.arc(128, 128, 94, Math.PI * 1.9, Math.PI * 2.25); x2.stroke(); });
  const f = k.mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ map: face, toneMapped: false }), 0, 0, 0.03, { p: g, ink: 'none', cast: false }); f.material.userData.noTone = true; hidden(f); skip.push(f);
  const nd = new T.Group(); nd.position.set(0, 0, 0.04); g.add(nd); keepAll(nd); const n = new T.Mesh(new T.BoxGeometry(r * 0.08, r * 0.85, 0.01).translate(0, r * 0.38, 0), basic(T, INKC)); nd.add(n); hidden(n); skip.push(n);
  g.userData.needle = nd; return g; }

// ================================================================= PEOPLE ============================================
const SHIRT = '#6a9ad8', DUNG = '#2a3e72';
export const sailorSpec = (i = 0, o = {}) => ({ seed: 140 + i, hat: 'beanie', hatC: '#fbfbf8', hair: ['#2a1a12', '#6a3a1e', '#1a1214', '#b07a3a'][i % 4], hairStyle: ['side', 'bowl', 'side', 'bowl'][i % 4],
  costume: { base: [SHIRT, '#5a8ad0', '#78a6e0', SHIRT][i % 4], buttons: '#e8eef4', trousers: DUNG, belt: '#2a2228', seed: 140 + i }, legC: DUNG, shoe: '#1a1414', ...o });
export const youSpec = () => sailorSpec(0, { seed: 137, hair: '#6a3a1e', R: 0.27, top: 1.42 });
export const engineerSpec = () => ({ seed: 151, hat: 'beanie', hatC: '#fbfbf8', hair: '#2a1a12', hairStyle: 'side', costume: { base: '#f2f2ec', buttons: '#c8d0da', belt: '#3a5aa8', trousers: '#f2f2ec', patch: '#ffd23a', seed: 151 }, legC: '#e8e8e2', shoe: '#2a2a34' });
export const fisherSpec = () => ({ seed: 162, hat: 'none', hair: '#1a1214', hairStyle: 'bowl', costume: { base: '#ff8a2a', collar: '#ffd23a', trousers: '#2a5ab8', seed: 162 }, legC: '#c89a7a', shoe: '#8a5a3a' });
export const friendSpec = (i = 0) => [
  { seed: 165, hat: 'none', hair: '#1a1214', hairStyle: 'side', costume: { base: '#2aa6a8', collar: '#ffffff', trousers: '#f4ecd8', seed: 165 }, legC: '#c89a7a', shoe: '#8a5a3a' },
  { seed: 167, hat: 'none', hair: '#1a1214', hairStyle: 'bowl', costume: { base: '#ffd23a', collar: '#e0302a', trousers: '#3a3a5a', seed: 167 }, legC: '#c89a7a', shoe: '#8a5a3a' },
  { seed: 169, hat: 'none', hair: '#2a1a12', hairStyle: 'bun', costume: { base: '#ff5a8a', collar: '#ffffff', seed: 169 }, legC: '#c89a7a', shoe: '#8a5a3a' }][i % 3];
export const presidentSpec = () => ({ seed: 171, hat: 'none', hair: '#e4e0d8', hairStyle: 'side', R: 0.27, top: 1.42, costume: { base: '#ffffff', coat: '#4a5468', lapels: '#3a4256', buttons: '#2a2e3a', collar: '#ffffff', seed: 171 }, legC: '#3a4256', shoe: '#1a1414' });
export const photogSpec = (i = 0) => ({ seed: 175 + i, hat: 'homburg', hatC: ['#5a4a3a', '#3a3a4a'][i % 2], hair: '#2a1a12', costume: { base: ['#8a6a4a', '#5a6a8a'][i % 2], buttons: '#d8c8a0', belt: '#2a2228', seed: 175 + i }, legC: '#3a3a4a', shoe: '#1a1414' });
export const newsboySpec = () => ({ seed: 181, hat: 'flatcap', hatC: '#6a5a4a', hair: '#b07a3a', hairStyle: 'bowl', costume: { base: '#f4ecd8', braces: '#c8302a', trousers: '#5a4a3a', seed: 181 }, legC: '#5a4a3a', shoe: '#3a2a22' });
export const bandSpec = (i = 0) => ({ seed: 185 + i, hat: 'beanie', hatC: '#fbfbf8', hair: '#2a1a12', costume: { base: '#1f2f6a', neckerchief: '#1a1a2a', buttons: '#f0c040', trousers: '#1f2f6a', seed: 185 + i }, legC: '#1f2f6a', shoe: '#1a1414' });
// a white beanie becomes a US Navy 'dixie cup': a low round crown with a flared, rolled-up brim
export function dixie(c) { const h = c.hat; if (!h) return c; const m = h.children[0]; if (!m || !m.children) return c; const [dm, rg] = m.children;
  if (dm) { dm.scale.y *= 0.62; dm.position.y += 0.02; } if (rg) { rg.scale.set(rg.scale.x * 1.13, rg.scale.y * 1.5, rg.scale.z * 1.13); rg.position.y -= 0.004; } return c; }
// the torso mesh's 512 canvas (the costume)
function torsoCanvas(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
export function tie(c, color = '#c8302a') { const tm = torsoCanvas(c); if (!tm) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S = cv.width, cx = S / 2;
  x.fillStyle = color; x.beginPath(); x.moveTo(cx - 16, 14); x.lineTo(cx + 16, 14); x.lineTo(cx + 22, 250); x.lineTo(cx, 290); x.lineTo(cx - 22, 250); x.closePath(); x.fill(); x.strokeStyle = 'rgba(26,19,22,.6)'; x.lineWidth = 4; x.stroke();
  x.fillStyle = sh(color, 0.8); x.fillRect(cx - 16, 14, 32, 26); tm.material.map.needsUpdate = true; return c; }
// a mitten thumb sticking up (add to c.hand('r') for a thumbs up)
export function thumbUp(T) { const g = new T.Group(); const m = new T.Mesh(new T.CapsuleGeometry(0.028, 0.07, 4, 8), new T.MeshToonMaterial({ color: '#5a5466', emissive: '#2a2632' })); m.position.set(0, 0.07, 0.01); g.add(m); noCheck(g); return g; }

// ================================================================= PROPS ============================================
// a stylised 1960 nuclear submarine: a long rounded hull (bow +x), a tall sail with fairwater planes, a flat deck
export function subStandIn(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'subStandIn'; const k = makeKit(T, g);
  const L = o.L ?? 90, R = o.R ?? 5;
  const prof = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = -L / 2 + u * L; let r = R; if (u > 0.86) r = R * Math.sqrt(Math.max(0, 1 - ((u - 0.86) / 0.14) ** 2)) * 0.98 + 0.02; if (u < 0.3) r = R * (0.25 + 0.75 * sstep(0, 0.3, u)); prof.push([Math.max(0.05, r), y]); }
  prof[0][0] = 0.05; prof[40][0] = 0.01;
  const hull = k.lathe(prof, M.hull, 0, 0, 0, { seg: 40 }); hull.rotation.z = -Math.PI / 2;
  const deckY = R * 0.92; k.box(L * 0.62, 0.25, R * 0.75, M.deck, L * 0.06, deckY, 0, { r: 0.08, uv: 1.5 });
  // the sail (rounded, raked front), fairwater planes, masts
  const sx = L * 0.16, sw = 2.8, sH = 7.5, sL = 14;
  const shp = new T.Shape(); shp.moveTo(-sL / 2, 0); shp.lineTo(sL / 2 - 1.5, 0); shp.quadraticCurveTo(sL / 2 + 0.6, 0.2, sL / 2, sH * 0.6); shp.lineTo(sL / 2 - 1.2, sH); shp.lineTo(-sL / 2 + 1.0, sH); shp.quadraticCurveTo(-sL / 2, sH - 0.2, -sL / 2, sH - 1.5); shp.closePath();
  k.ext(shp, sw, M.hull, sx, deckY, 0, { bevel: 0.25, curve: 6 });
  for (const s of [-1, 1]) k.box(3.2, 0.22, 3.4, M.hullD, sx + 3.4, deckY + sH * 0.72, s * (sw / 2 + 1.6), { r: 0.1 });
  k.cyl(0.32, 0.32, 1.4, M.hullD, sx + 2.2, deckY + sH + 0.7, 0, { seg: 12 }); k.cyl(0.22, 0.22, 2.0, M.hullD, sx - 1.5, deckY + sH + 1.0, 0, { seg: 10 }); k.box(0.6, 0.9, 0.4, M.hullD, sx - 4, deckY + sH + 0.45, 0, { r: 0.1 });
  // stern planes and rudder
  for (const s of [-1, 1]) k.box(4.2, 0.25, 3.2, M.hullD, -L / 2 + 5, 0, s * 3.2, { r: 0.1 }); k.box(4.2, 6, 0.3, M.hullD, -L / 2 + 5, 0.5, 0, { r: 0.1 });
  // white draught marks near the bow (no names or numbers)
  for (let i = 0; i < 4; i++) k.box(0.6, 0.12, 0.05, M.white, L / 2 - 8, -1 + i * 0.8, R * 0.98, { r: 0.01 });
  // the snorkel mast (slides up out of the sail top: set(t, { snorkel 0..1 }))
  const mast = new T.Group(); g.add(mast); keepAll(mast); const mk2 = makeKit(T, mast), mm = new T.MeshStandardMaterial({ color: '#4a5468', roughness: 0.35, metalness: 0.3 });
  mk2.cyl(0.28, 0.32, 5, mm, 0, -2.5, 0, { seg: 16 }); mk2.box(0.9, 0.6, 0.7, mm, 0, 0.3, 0, { r: 0.14 }); mk2.cyl(0.32, 0.32, 0.3, M.greyD, 0, 0.75, 0, { seg: 16 });
  for (let i = 0; i < 5; i++) mk2.box(0.92, 0.05, 0.05, M.black, 0, 0.12 + i * 0.09, 0.36, { r: 0.01 });
  const MX = sx - 4.0, top = deckY + sH;
  noCheck(g); g.traverse(q => { if (q.isMesh) q.castShadow = true; });
  const marks = { sailTop: new T.Vector3(sx, top, 0), snorkTop: new T.Vector3(MX, top + 4.0, 0), periTop: new T.Vector3(sx + 2.2, top + 2.5, 0), deckFwd: new T.Vector3(L * 0.3, deckY, 0) };
  g.userData = { marks, deckY, L, R, sailX: sx, sailTop: marks.sailTop, set(t, q = {}) { const k = q.snorkel ?? 0; mast.visible = k > 0.001; mast.position.set(MX, top + lerp(-1.0, 3.2, k), 0); } };
  g.userData.set(0, {}); return g; }

// the periscope head poking up (origin at the waterline): a tube, the angled head with a lens, a foam ring
export function periscope(T) { const M = mats(T), g = new T.Group(); g.name = 'periscope'; const k = makeKit(T, g);
  const pm = new T.MeshStandardMaterial({ color: '#8a96a8', roughness: 0.35, metalness: 0.25 });
  k.cyl(0.16, 0.2, 2.6, pm, 0, 1.0, 0, { seg: 16 }); k.cyl(0.2, 0.16, 0.12, M.steel, 0, 2.3, 0, { seg: 16 });
  const hd = k.box(0.34, 0.42, 0.5, pm, 0, 2.55, 0.06, { r: 0.12 }); k.cyl(0.11, 0.11, 0.06, M.black, 0, 2.6, 0.32, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  const lens = k.cyl(0.08, 0.08, 0.02, new T.MeshBasicMaterial({ color: '#8ad8ff', toneMapped: false }), 0, 2.6, 0.35, { rot: [Math.PI / 2, 0, 0], seg: 16, ink: 'none' }); hidden(lens);
  for (let i = 0; i < 3; i++) k.box(0.36, 0.03, 0.03, M.steel, 0, 1.6 + i * 0.25, 0.17, { r: 0.005 });
  const foam = new T.Mesh(new T.TorusGeometry(0.42, 0.12, 8, 24).rotateX(Math.PI / 2).scale(1, 0.4, 1.4), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 })); foam.position.set(0, 0.05, -0.15); g.add(foam); keepAll(foam);
  const wake = new T.Mesh(new T.PlaneGeometry(1.4, 3.2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: wakeTex(T), transparent: true, depthWrite: false, toneMapped: false })); wake.position.set(0, 0.08, -1.7); g.add(wake); hidden(wake);
  noCheck(g); g.userData.foam = foam; g.userData.wake = wake; return g; }
function wakeTex(T) { return cache(T, 'wakeTex', () => canvasTex(T, 128, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const v = i / 60, s = 1 - v; x.fillStyle = `rgba(255,255,255,${0.75 * s})`; const sp = 10 + v * 50;
  for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + sd * sp * 0.9, v * h, 6 * s + 2, 5, 0, 0, TAU); x.fill(); } } })); }

// a dugout outrigger canoe (bangka): a narrow dark-wood hull, two bamboo floats on curved crossbeams, a paddle
export function outrigger(T) { const M = mats(T), g = new T.Group(); g.name = 'outrigger'; const k = makeKit(T, g);
  const hw = new T.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.7 }), hp = new T.MeshStandardMaterial({ color: '#2a8ad8', roughness: 0.5 }), hr = new T.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.6 });
  const L = 4.6, prof = []; for (let i = 0; i <= 24; i++) { const u = i / 24, y = -L / 2 + u * L, r = 0.34 * Math.pow(Math.sin(Math.PI * u), 0.55) + 0.02; prof.push([r, y]); }
  const hull = k.lathe(prof, hw, 0, 0.12, 0, { seg: 18 }); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.8);
  const paint = k.lathe(prof.map(([r, y]) => [r * 1.01, y]), hp, 0, 0.12, 0, { seg: 18 }); paint.rotation.x = Math.PI / 2; paint.scale.set(1, 1, 0.8);
  // only the upper strakes are painted: a thin rim band (blue) and a white bow stripe
  paint.visible = false;
  k.box(0.62, 0.06, L * 0.86, hp, 0, 0.36, 0, { r: 0.03 }); for (const s of [-1, 1]) k.box(0.05, 0.12, L * 0.8, hr, s * 0.31, 0.3, 0, { r: 0.02 });
  k.box(0.52, 0.04, 0.3, M.woodL, 0, 0.3, -0.25, { r: 0.01 });
  for (const z of [-1.2, 1.2]) { k.tube([[-2.0, 0.12, z], [-1.0, 0.62, z], [0, 0.52, z], [1.0, 0.62, z], [2.0, 0.12, z]], 0.04, M.bamboo, { segs: 24 }); }
  for (const s of [-1, 1]) { k.cyl(0.07, 0.07, 3.4, M.bamboo, s * 2.0, 0.08, 0, { rot: [Math.PI / 2, 0, 0], seg: 10 }); for (const z of [-1.7, 1.7]) k.cyl(0.07, 0.02, 0.3, M.bamboo, s * 2.0, 0.08, z + Math.sign(z) * 0.15, { rot: [Math.PI / 2 * Math.sign(z), 0, 0], seg: 8 }); }
  const pad = new T.Group(); g.add(pad); keepAll(pad); const pk = makeKit(T, pad); pk.cyl(0.02, 0.02, 1.5, M.woodL, 0, 0, 0, { seg: 8 }); pk.box(0.16, 0.42, 0.03, M.woodL, 0, -0.9, 0, { r: 0.04 });
  noCheck(g); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); g.userData.paddle = pad; g.userData.seat = 0.32; return g; }

// a 1960 press camera: black leatherette body, chrome lens, a flash reflector dish with a bulb on the side
export function camera1960(T) { const M = mats(T), g = new T.Group(); g.name = 'camera1960'; const k = makeKit(T, g);
  k.box(0.2, 0.15, 0.12, M.black, 0, 0, 0, { r: 0.02 }); k.box(0.2, 0.03, 0.12, M.chrome, 0, 0.09, 0, { r: 0.01 }); k.cyl(0.05, 0.055, 0.09, M.black, 0, 0, 0.1, { rot: [Math.PI / 2, 0, 0], seg: 16 });
  k.cyl(0.04, 0.04, 0.012, M.chrome, 0, 0, 0.147, { rot: [Math.PI / 2, 0, 0], seg: 16 }); const ln = k.cyl(0.032, 0.032, 0.006, new T.MeshBasicMaterial({ color: '#5ab8ff', toneMapped: false }), 0, 0, 0.152, { rot: [Math.PI / 2, 0, 0], seg: 16, ink: 'none' }); hidden(ln);
  k.box(0.03, 0.03, 0.03, M.chrome, 0.07, 0.11, 0.02, { r: 0.005 });
  const fl = k.group(0.15, 0.05, 0.03, 0); k.box(0.03, 0.12, 0.03, M.chrome, 0, -0.04, 0, { p: fl, r: 0.008 }); k.cyl(0.03, 0.09, 0.05, M.chrome, 0, 0.06, 0.03, { p: fl, rot: [Math.PI / 2, 0, 0], seg: 18, open: true });
  const bulb = k.sph(0.025, new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 0, 0.06, 0.04, { p: fl, seg: 10 }); hidden(bulb);
  noCheck(g); g.userData.bulb = bulb; g.userData.flashAt = () => bulb.getWorldPosition(new T.Vector3()); return g; }

// a big additive flash glow (flashbulbs)
export function flashBulb(T) { const tex = cache(T, 'flashTex', () => canvasTex(T, 256, 256, (x, w) => { const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,250,220,.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; x.beginPath(); x.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); x.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); x.stroke(); } }));
  const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); s.renderOrder = 8; hidden(s); return s; }

export function qPop(T, text = '?', o = {}) { const s = labelSprite(T, text, { fill: o.fill || '#ffd23a', h: o.h ?? 0.5, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; }

// ---- the cartoon sea serpent with a periscope for a head, in a thought bubble ----
function serpent(T, k, p, M) { const body = new T.MeshStandardMaterial({ color: '#3fbf4a', roughness: 0.45 }), belly = new T.MeshStandardMaterial({ color: '#d8f07a', roughness: 0.5 }), fin = new T.MeshStandardMaterial({ color: '#ff8a2a', roughness: 0.5 });
  const segs = []; const N = 3; for (let i = 0; i < N; i++) { const hump = new T.Group(); p.add(hump); keepAll(hump);
    const pts = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI; pts.push(new T.Vector3(Math.cos(a) * -0.32, Math.sin(a) * 0.36, 0)); }
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.09, 12, false), body); hump.add(m);
    for (let j = 2; j < 11; j += 3) { const a = j / 12 * Math.PI, sp = new T.Mesh(new T.ConeGeometry(0.035, 0.1, 6), fin); sp.position.set(Math.cos(a) * -0.32 * 1.25, Math.sin(a) * 0.36 * 1.25, 0); sp.rotation.z = a - Math.PI / 2; hump.add(sp); }
    hump.position.set(-0.75 + i * 0.5, 0, 0); hump.scale.setScalar(0.85 - i * 0.12); segs.push(hump); }
  // the neck rises as a periscope tube; the head is a periscope head with big cartoon eyes and a grin
  const head = new T.Group(); p.add(head); keepAll(head); head.position.set(0.55, 0, 0);
  const neck = new T.Mesh(new T.CylinderGeometry(0.075, 0.1, 0.8, 14), new T.MeshStandardMaterial({ color: '#7a8698', roughness: 0.35, metalness: 0.3 })); neck.position.y = 0.4; head.add(neck);
  const hb = new T.Mesh(new T.BoxGeometry(0.22, 0.24, 0.34), neck.material); hb.position.set(0, 0.86, 0.05); head.add(hb);
  for (const s of [-1, 1]) { const ew = new T.Mesh(new T.SphereGeometry(0.075, 14, 10), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); ew.position.set(s * 0.065, 1.0, 0.18); ew.scale.z = 0.5; head.add(ew);
    const pu = new T.Mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: INKC, toneMapped: false })); pu.position.set(s * 0.06, 0.99, 0.22); pu.scale.z = 0.4; head.add(pu); }
  const lens = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.03, 16).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#8ad8ff', toneMapped: false })); lens.position.set(0, 0.82, 0.235); head.add(lens);
  const grin = new T.Mesh(new T.TorusGeometry(0.06, 0.012, 6, 16, Math.PI), new T.MeshBasicMaterial({ color: INKC, toneMapped: false })); grin.position.set(0, 0.76, 0.23); grin.rotation.z = Math.PI; head.add(grin);
  head.traverse(q => { if (q.isMesh) q.castShadow = false; });
  return { segs, head }; }
export function thoughtBubble(T) { const M = mats(T), g = new T.Group(); g.name = 'thoughtBubble'; const k = makeKit(T, g);
  const W = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, emissive: '#d8e0f0', emissiveIntensity: 0.25 });
  const inner = new T.Group(); g.add(inner); keepAll(inner);
  // the puffy rim
  const n = 16; for (let i = 0; i < n; i++) { const a = i / n * TAU, rx = 1.08, ry = 0.8, r = 0.2 + 0.05 * Math.sin(i * 2.7); const s = k.sph(r, W, Math.cos(a) * rx, Math.sin(a) * ry, -0.05, { p: inner, seg: 16, ink: 'cyl' }); s.scale.z = 0.35; }
  // the picture inside: sky-to-sea gradient disc
  const pic = canvasTex(T, 512, 400, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab8ff'); gr.addColorStop(0.55, '#bfe8ff'); gr.addColorStop(0.56, '#1fb8c8'); gr.addColorStop(1, '#0f7ab8'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ffffff'; for (const [cx, cy] of [[110, 70], [380, 110]]) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(cx + (j - 1.5) * 26, cy + Math.abs(j - 1.5) * 6, 24 - Math.abs(j - 1.5) * 5, 0, TAU); x.fill(); }
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5; for (let i = 0; i < 14; i++) { const u = (i * 97) % w, v = 250 + (i * 53) % 140; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 15, v - 10, u + 30, v); x.stroke(); } });
  const disc = new T.Mesh(new T.CircleGeometry(1, 40).scale(1.05, 0.78, 1), new T.MeshBasicMaterial({ map: pic, toneMapped: false })); disc.position.z = -0.12; inner.add(disc); hidden(disc);
  const sp = new T.Group(); sp.position.set(0.05, -0.42, 0.0); inner.add(sp); keepAll(sp); const S = serpent(T, k, sp, M); sp.scale.setScalar(0.85);
  const waves = []; for (let i = 0; i < 4; i++) { const wv = new T.Mesh(new T.TorusGeometry(0.16, 0.035, 6, 14, Math.PI), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); wv.position.set(-0.6 + i * 0.4, -0.38, 0.06); inner.add(wv); hidden(wv); waves.push(wv); }
  const puffs = [0, 1, 2].map(i => { const p = k.sph(0.13 - i * 0.03, W, 0, 0, 0, { seg: 12, ink: 'cyl' }); p.scale.z = 0.4; keepAll(p); return p; });
  noCheck(g); g.traverse(q => { if (q.isMesh) q.castShadow = false; });
  const V = new T.Vector3(), Q = new T.Quaternion();
  // k 0..1 pop; the bubble (its world centre = g.position) faces the camera; puffs trail toward `from` (world)
  g.userData.set = (t, kk, cam, from) => { g.visible = kk > 0.002; if (!g.visible) return; if (cam) { cam.getWorldQuaternion(Q); g.quaternion.copy(Q); }
    const s = Math.max(1e-3, kk * (1 + 0.04 * Math.sin(t * 3))); inner.scale.setScalar(s);
    S.segs.forEach((h, i) => { h.position.y = 0.05 * Math.sin(t * 5 - i * 1.2); }); S.head.rotation.z = 0.12 * Math.sin(t * 3.1); S.head.position.y = 0.04 * Math.sin(t * 5 - 3.6);
    waves.forEach((w, i) => { w.position.x = -0.6 + i * 0.4 + 0.06 * Math.sin(t * 2 + i); });
    puffs.forEach((p, i) => { if (!from) { p.visible = false; return; } p.visible = kk > 0.3 + i * 0.15; g.updateMatrixWorld(true); const a = g.worldToLocal(from.clone()); const u = 0.3 + i * 0.22; V.set(a.x * u, a.y * u, a.z * u + 0.05); p.position.copy(V); p.scale.set(1, 1, 0.4); }); };
  g.userData.inner = inner; return g; }

// ---- the periscope view overlay: black surround, a round window with crosshairs and ticks (fixed to the camera) ----
export function periscopeMask(T) { const tex = cache(T, 'periMask', () => canvasTex(T, 1080, 1920, (x, w, h) => { const cx = w / 2, cy = 880, R = 500;
  x.fillStyle = '#0a0c14'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over';
  const vg = x.createRadialGradient(cx, cy, R * 0.75, cx, cy, R); vg.addColorStop(0, 'rgba(10,12,20,0)'); vg.addColorStop(1, 'rgba(10,12,20,.75)'); x.fillStyle = vg; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
  x.strokeStyle = '#2a3040'; x.lineWidth = 26; x.beginPath(); x.arc(cx, cy, R + 8, 0, TAU); x.stroke(); x.strokeStyle = '#5a6478'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R + 22, 0, TAU); x.stroke();
  x.strokeStyle = 'rgba(20,24,30,.9)'; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx - 60, cy); x.moveTo(cx + 60, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy - 60); x.moveTo(cx, cy + 60); x.lineTo(cx, cy + R); x.stroke();
  x.lineWidth = 4; for (let i = -9; i <= 9; i++) { if (!i) continue; const d = i * 50, L = i % 2 ? 14 : 28; x.beginPath(); x.moveTo(cx + d, cy - L); x.lineTo(cx + d, cy + L); x.moveTo(cx - L, cy + d); x.lineTo(cx + L, cy + d); x.stroke(); }
  x.beginPath(); x.arc(cx, cy, 60, 0, TAU); x.stroke();
  x.fillStyle = '#9aa4b8'; x.font = FONT(40); x.textAlign = 'center'; x.fillText('BEARING 090', cx, cy + R + 110); x.fillText('RANGE 50', cx, cy - R - 70); }));
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
  m.renderOrder = 20; m.frustumCulled = false; hidden(m);
  const tint = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: '#5ad8c8', transparent: true, opacity: 0.08, depthTest: false, depthWrite: false, toneMapped: false, fog: false, blending: T.AdditiveBlending })); tint.renderOrder = 19; tint.frustumCulled = false; hidden(tint);
  const g = new T.Group(); g.add(tint, m); g.name = 'periMask'; g.userData.noCheck = true;
  const F = new T.Vector3();
  g.userData.fit = (cam, k = 1) => { const d = 0.3, hh = 2 * d * Math.tan(cam.fov * Math.PI / 360), ww = hh * cam.aspect; cam.getWorldDirection(F); g.position.copy(cam.position).addScaledVector(F, d); g.quaternion.copy(cam.quaternion);
    const s = lerp(1.6, 1, k); m.scale.set(ww * s, hh * s, 1); tint.scale.set(ww, hh, 1); g.updateMatrixWorld(true); };
  return g; }

// ---- the 1960 broadsheet front page ----
export function newspaper(T) { const tex = cache(T, 'paper', () => canvasTex(T, 1024, 1420, (x, w, h) => { x.fillStyle = '#f4efe0'; x.fillRect(0, 0, w, h);
  const r = K.rng(77); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(120,100,70,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = INKC; x.textAlign = 'center'; x.font = '800 92px Georgia, "Times New Roman", serif'; x.fillText('THE DAILY GLOBE', w / 2, 110);
  x.fillRect(40, 136, w - 80, 6); x.font = '700 30px Georgia, serif'; x.fillText('EXTRA  ·  1960  ·  FIVE CENTS', w / 2, 178); x.fillRect(40, 196, w - 80, 3);
  x.font = FONT(150); const L = ['AROUND THE', 'WORLD UNDER', 'THE SEA!']; L.forEach((l, i) => { x.fillStyle = i === 2 ? '#c8202c' : INKC; x.fillText(l, w / 2, 350 + i * 158); });
  // the photo: the sub's sail cutting the sea
  const py = 700, ph = 400; x.fillStyle = '#6a8aa8'; x.fillRect(60, py, w - 120, ph); const sg = x.createLinearGradient(0, py, 0, py + ph * 0.55); sg.addColorStop(0, '#c8d8e4'); sg.addColorStop(1, '#a8bccc'); x.fillStyle = sg; x.fillRect(60, py, w - 120, ph * 0.55);
  x.fillStyle = '#4a6a88'; x.fillRect(60, py + ph * 0.55, w - 120, ph * 0.45); x.fillStyle = '#26303a'; x.beginPath(); x.moveTo(300, py + ph * 0.6); x.lineTo(820, py + ph * 0.6); x.quadraticCurveTo(880, py + ph * 0.66, 820, py + ph * 0.7); x.lineTo(240, py + ph * 0.7); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(470, py + ph * 0.6); x.lineTo(500, py + ph * 0.26); x.lineTo(640, py + ph * 0.26); x.lineTo(660, py + ph * 0.6); x.closePath(); x.fill(); x.fillRect(440, py + ph * 0.36, 260, 10);
  x.strokeStyle = '#f4f8fc'; x.lineWidth = 6; x.beginPath(); x.moveTo(840, py + ph * 0.66); x.quadraticCurveTo(900, py + ph * 0.6, 960, py + ph * 0.64); x.stroke();
  x.strokeStyle = INKC; x.lineWidth = 4; x.strokeRect(60, py, w - 120, ph);
  x.font = '700 34px Georgia, serif'; x.fillStyle = INKC; x.fillText('Navy sub circles the globe without surfacing', w / 2, py + ph + 52);
  x.textAlign = 'left'; x.fillStyle = 'rgba(40,32,28,.55)'; for (let c = 0; c < 3; c++) for (let l = 0; l < 7; l++) { const lw = 260 + r() * 30; x.fillRect(60 + c * 310, 1200 + l * 28, lw, 10); }
  x.fillStyle = INKC; x.fillRect(40, h - 40, w - 80, 4); }));
  const g = new T.Group(); g.name = 'newspaper';
  const geo = new T.PlaneGeometry(0.62, 0.86, 8, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.02 * Math.cos(p.getX(i) / 0.31 * Math.PI / 2)); geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); m.castShadow = true; g.add(m); noCheck(g); m.userData.inkClass = 'world'; return g; }

// ================================================================= SETS =============================================
// ---- the berthing space: three-high bunks ----
export function bunkRoom(T, o = {}) { const M = mats(T), R = room(T, 'bunkRoom', LIGHT_SUB, new T.Vector3(0.4, 0.8, 0.55)), { root, k, V, skip, lamps } = R;
  const ZB = -1.0, HC = 2.45;
  k.box(9, 0.1, 6, M.deck, 0, -0.05, 1.5, { r: 0, uv: 1.4, cls: 'silhouette' });
  k.box(9, HC, 0.12, M.plateC, 0, HC / 2, ZB - 0.06, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(9, 0.12, 2.6, M.plateC, 0, HC + 0.06, ZB + 1.3, { r: 0, uv: 1.2, cls: 'silhouette' });
  // overhead pipes, valve wheels, cable trays
  pipeRun(T, k, M, HC - 0.12, ZB + 0.2, -4.5, 4.5, M.red, 0.045); pipeRun(T, k, M, HC - 0.22, ZB + 0.36, -4.5, 4.5, M.green, 0.04); pipeRun(T, k, M, HC - 0.1, ZB + 0.55, -4.5, 4.5, M.yellow, 0.035);
  k.box(9, 0.04, 0.3, M.steel, 0, HC - 0.3, ZB + 0.75, { r: 0.01 }); for (let i = 0; i < 9; i++) k.cyl(0.015, 0.015, 9, [M.red, M.blue, M.black][i % 3], 0, HC - 0.27, ZB + 0.63 + i * 0.03, { rot: [0, 0, Math.PI / 2], seg: 6 });
  valveWheel(T, k, M, -3.3, HC - 0.4, ZB + 0.2, M.red, 0.14, [0, 0, 0]); valveWheel(T, k, M, 3.4, HC - 0.42, ZB + 0.36, M.yellow, 0.12, [0, 0, 0]);
  // bunk stacks along x
  const ys = [0.38, 1.02, 1.66], BL = 2.0, BD = 0.76, X0 = [-2.25, 0, 2.25];
  const bunkTop = (i, j) => V(X0[i], ys[j] + 0.12, ZB + 0.12 + BD / 2);
  X0.forEach((x, i) => { for (const sx of [-1, 1]) k.box(0.06, HC - 0.1, 0.06, M.steel, x + sx * (BL / 2 + 0.05), (HC - 0.1) / 2, ZB + 0.12 + BD - 0.03, { r: 0.01 });
    ys.forEach((y, j) => { k.box(BL, 0.06, BD, M.steel, x, y, ZB + 0.12 + BD / 2, { r: 0.015 }); k.box(BL - 0.06, 0.12, BD - 0.06, M.mattress, x, y + 0.08, ZB + 0.12 + BD / 2, { r: 0.05 });
      k.box(BL * 0.55, 0.05, BD - 0.04, [M.blanket, M.khaki, M.blanket][(i + j) % 3], x + BL * 0.2, y + 0.165, ZB + 0.12 + BD / 2, { r: 0.03 });
      k.box(0.36, 0.1, BD * 0.6, M.white, x - BL / 2 + 0.25, y + 0.19, ZB + 0.12 + BD / 2, { r: 0.05 });
      k.box(BL, 0.05, 0.04, M.steel, x, y + 0.25, ZB + 0.12 + BD - 0.02, { r: 0.01 });
      // reading lamp on the back wall, a little shelf
      k.box(0.14, 0.08, 0.1, M.greyD, x - BL / 2 + 0.3, y + 0.5, ZB + 0.08, { r: 0.02 }); glowPlane(T, k, 0.1, 0.04, M.lampW, x - BL / 2 + 0.3, y + 0.455, ZB + 0.14, skip, { rot: [Math.PI / 2, 0, 0] });
      // curtains: partly drawn on the others (the hero bunk is open)
      if (!(i === 1 && j === 0)) { const cw = 0.5 + ((i * 3 + j) % 3) * 0.25; k.box(cw, 0.5, 0.03, M.curtain, x + BL / 2 - cw / 2 - 0.04, y + 0.42, ZB + 0.12 + BD + 0.02, { r: 0.01 }); }
      k.cyl(0.012, 0.012, BL, M.chrome, x, y + 0.66, ZB + 0.12 + BD + 0.02, { rot: [0, 0, Math.PI / 2], seg: 6 }); }); });
  // pinned photos and a calendar on the wall by the hero bunk; sea bags; lockers at the side; panel lights
  for (const [x, y, c] of [[0.4, 1.42, '#f4d8a8'], [0.62, 1.4, '#a8d0f4'], [0.84, 1.43, '#f4b8c8']]) k.box(0.16, 0.12, 0.01, new T.MeshStandardMaterial({ color: c, roughness: 0.6 }), x, y, ZB + 0.01, { r: 0.002 });
  const FL = V(0.1, 0, ZB + 1.55); k.box(0.95, 0.4, 0.5, M.greenD, FL.x, 0.2, FL.z, { r: 0.04 }); k.box(0.99, 0.06, 0.54, M.green, FL.x, 0.42, FL.z, { r: 0.02 }); for (const sx of [-0.3, 0.3]) k.box(0.1, 0.08, 0.03, M.brass, FL.x + sx, 0.32, FL.z + 0.26, { r: 0.01 });
  for (const [x, z, c] of [[-3.9, 0.3, M.bag], [-3.6, 0.7, M.khaki], [3.9, 0.5, M.bag]]) { k.cyl(0.2, 0.22, 0.6, c, x, 0.3, z, { seg: 14 }); k.sph(0.2, c, x, 0.6, z, { seg: 12 }); }
  for (const x of [-4.1, 4.1]) { k.box(0.6, 1.9, 0.5, M.plateB, x, 0.95, ZB + 0.3, { r: 0.03 }); for (let j = 0; j < 4; j++) k.box(0.4, 0.03, 0.02, M.greyD, x, 0.5 + j * 0.4, ZB + 0.56, { r: 0.005 }); }
  for (const [x, y, m] of [[-3.5, 1.9, M.lampG], [-3.3, 1.9, M.lampR], [3.5, 1.7, M.lampG]]) { k.box(0.12, 0.12, 0.06, M.greyD, x, y, ZB + 0.03, { r: 0.02 }); glowPlane(T, k, 0.07, 0.07, m, x, y, ZB + 0.065, skip); }
  for (const x of [-2.25, 0, 2.25]) { k.box(0.7, 0.05, 0.25, M.grey, x, HC - 0.03, 0.4, { r: 0.02 }); const p = glowPlane(T, k, 0.6, 0.18, M.lampW, x, HC - 0.06, 0.4, skip); p.rotation.x = Math.PI / 2; }
  { const L = new T.PointLight('#fff0d8', 2.4, 7, 1.5); L.position.set(0.2, 1.9, 0.9); L.userData.k = 2.4; root.add(L); lamps.push(L); }
  return finish(T, R, 'bunkRoom', () => {}, { bunk: bunkTop(1, 2), bunkL: bunkTop(0, 2), bunkR: bunkTop(2, 2), mid: bunkTop(1, 1), low: bunkTop(1, 0), lowL: bunkTop(0, 0), locker: V(FL.x, 0, FL.z), seat: 0.45 }, {}); }

// ---- the reactor compartment ----
export function reactorRoom(T, o = {}) { const M = mats(T), R = room(T, 'reactorRoom', LIGHT_REACTOR, new T.Vector3(-0.4, 0.8, 0.55)), { root, k, V, skip, lamps } = R;
  const ZB = -2.2, HC = 3.4;
  k.box(10, 0.1, 7, M.deck, 0, -0.05, 1.0, { r: 0, uv: 1.4, cls: 'silhouette' }); k.box(10, HC, 0.12, M.plateG, 0, HC / 2, ZB - 0.06, { r: 0, uv: 1.4, cls: 'silhouette' });
  // the vessel: a big rounded tank with a dome, bands, a round port showing the glowing core
  const VX = 0.6, VZ = ZB + 1.1, vr = 1.05;
  k.cyl(vr, vr, 2.2, M.plateB, VX, 1.35, VZ, { seg: 32 }); k.sph(vr, M.plateB, VX, 2.45, VZ, { seg: 32, ink: 'cyl' }).scale.y = 0.55; k.cyl(vr * 0.9, vr, 0.25, M.greyD, VX, 0.12, VZ, { seg: 32 });
  for (const y of [0.55, 2.3]) k.cyl(vr + 0.03, vr + 0.03, 0.14, M.yellow, VX, y, VZ, { seg: 32 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.box(0.06, 2.0, 0.06, M.steel, VX + Math.sin(a) * (vr + 0.02), 1.4, VZ + Math.cos(a) * (vr + 0.02), { r: 0.01, rot: [0, a, 0] }); }
  k.cyl(0.55, 0.55, 0.16, M.chrome, VX, 1.45, VZ + vr + 0.02, { rot: [Math.PI / 2, 0, 0], seg: 28 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.cyl(0.035, 0.035, 0.06, M.brass, VX + Math.cos(a) * 0.49, 1.45 + Math.sin(a) * 0.49, VZ + vr + 0.11, { rot: [Math.PI / 2, 0, 0], seg: 8 }); }
  const coreT = canvasTex(T, 256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, '#e8ffff'); g.addColorStop(0.4, '#5ae0ff'); g.addColorStop(1, '#1a6ad8'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) x.fillRect(48 + i * 36, 30, 16, 196); x.strokeStyle = 'rgba(10,40,90,.6)'; x.lineWidth = 4; for (let i = 0; i < 5; i++) x.strokeRect(48 + i * 36, 30, 16, 196); });
  const coreM = new T.MeshBasicMaterial({ map: coreT, toneMapped: false }); coreM.userData.noTone = true; const core = glowPlane(T, k, 0.86, 0.86, coreM, VX, 1.45, VZ + vr + 0.11, skip); core.geometry = new T.CircleGeometry(0.43, 32);
  const halo = glowPlane(T, k, 2.2, 2.2, new T.MeshBasicMaterial({ map: cache(T, 'haloTex', () => canvasTex(T, 256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(120,230,255,.75)'); g.addColorStop(1, 'rgba(120,230,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); })), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), VX, 1.45, VZ + vr + 0.14, skip); halo.scale.setScalar(1.3);
  // radiation sign on the vessel
  const radT = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.strokeStyle = INKC; x.lineWidth = 10; x.stroke(); x.fillStyle = '#c8187a';
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 96, a - 0.5, a + 0.5); x.closePath(); x.fill(); } x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(128, 128, 28, 0, TAU); x.fill(); x.fillStyle = '#c8187a'; x.beginPath(); x.arc(128, 128, 18, 0, TAU); x.fill(); });
  { const s = k.mesh(new T.CircleGeometry(0.22, 24), new T.MeshStandardMaterial({ map: radT, roughness: 0.5 }), VX - 0.62, 2.0, VZ + 0.83, { ink: 'none', cast: false }); s.rotation.y = -0.6; }
  // pipes in from both sides, valves, gauges
  for (const [y, m, r] of [[3.0, M.red, 0.1], [3.22, M.green, 0.08], [0.9, M.blue, 0.1]]) { k.cyl(r, r, 3.4, m, VX - 2.7, y, VZ - 0.3, { rot: [0, 0, Math.PI / 2], seg: 14 }); k.cyl(r, r, 3.4, m, VX + 2.7, y, VZ - 0.3, { rot: [0, 0, Math.PI / 2], seg: 14 }); }
  for (const x of [-3.6, 3.9]) { k.cyl(0.12, 0.12, HC, M.steel, x, HC / 2, ZB + 0.3, { seg: 12 }); valveWheel(T, k, M, x, 1.3, ZB + 0.5, x < 0 ? M.red : M.yellow, 0.22, [0, 0, 0]); }
  const gauges = [gauge(T, k, M, -2.4, 1.85, ZB + 0.05, 0.2, skip), gauge(T, k, M, -1.85, 1.85, ZB + 0.05, 0.2, skip), gauge(T, k, M, 3.0, 2.0, ZB + 0.05, 0.22, skip)];
  // a console with dials and coloured lights beside the engineer
  k.box(1.4, 1.0, 0.6, M.plateB, -2.2, 0.5, ZB + 0.4, { r: 0.04 }); k.box(1.42, 0.06, 0.66, M.greyD, -2.2, 1.02, ZB + 0.4, { r: 0.02 });
  const lightsC = []; for (let i = 0; i < 6; i++) { const m = [M.lampG, M.lampR, M.lampY][i % 3]; lightsC.push(glowPlane(T, k, 0.08, 0.08, m, -2.75 + i * 0.22, 0.8, ZB + 0.71, skip)); }
  // the safety rail
  for (let i = 0; i < 7; i++) { const x = VX - 1.8 + i * 0.6; k.cyl(0.03, 0.03, 0.95, M.steel, x, 0.48, VZ + vr + 0.45, { seg: 8 }); }
  const railT = canvasTex(T, 512, 32, (x, w, h) => { for (let u = -h; u < w; u += 40) { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); } for (let u = -h; u < w + h; u += 40) { x.fillStyle = INKC; x.beginPath(); x.moveTo(u, 0); x.lineTo(u + 20, 0); x.lineTo(u + 20 - h, h); x.lineTo(u - h, h); x.closePath(); x.fill(); } });
  railT.wrapS = T.RepeatWrapping; railT.repeat.set(3, 1); k.box(3.8, 0.08, 0.08, new T.MeshStandardMaterial({ map: railT, roughness: 0.5 }), VX, 0.95, VZ + vr + 0.45, { r: 0.02 }); k.box(3.8, 0.05, 0.05, M.steel, VX, 0.55, VZ + vr + 0.45, { r: 0.01 });
  // the big sign NO AIR NEEDED with a crossed-out flame
  const signT = canvasTex(T, 1024, 560, (x, w, h) => { x.fillStyle = '#1fae5a'; rr(x, 8, 8, w - 16, h - 16, 50); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 16; rr(x, 30, 30, w - 60, h - 60, 36); x.stroke();
    x.save(); x.translate(200, 280); x.fillStyle = '#ff8a2a'; x.beginPath(); x.moveTo(0, 120); x.bezierCurveTo(-110, 100, -110, -10, -30, -120); x.bezierCurveTo(-30, -40, 20, -60, 30, -110); x.bezierCurveTo(110, -20, 110, 100, 0, 120); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(0, 110); x.bezierCurveTo(-50, 95, -55, 30, -10, -20); x.bezierCurveTo(0, 20, 30, 10, 30, -10); x.bezierCurveTo(60, 50, 50, 100, 0, 110); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 26; x.beginPath(); x.arc(0, 0, 140, 0, TAU); x.stroke(); x.strokeStyle = '#e0302a'; x.lineWidth = 30; x.beginPath(); x.moveTo(-100, -100); x.lineTo(100, 100); x.stroke(); x.restore();
    x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = FONT(170); x.fillText('NO AIR', 660, 250); x.font = FONT(150); x.fillText('NEEDED', 660, 420); });
  const SX = -1.65, SY = 2.4, SZ = ZB + 0.06; k.box(1.52, 0.84, 0.06, M.greyD, SX, SY, SZ, { r: 0.04 });
  const signM = new T.MeshBasicMaterial({ map: signT, toneMapped: false }); signM.userData.noTone = true; const sign = glowPlane(T, k, 1.42, 0.78, signM, SX, SY, SZ + 0.04, skip);
  const signG = glowPlane(T, k, 2.4, 1.4, new T.MeshBasicMaterial({ color: '#5aff8a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), SX, SY, SZ + 0.03, skip);
  // ceiling lamps (caged), side panels
  for (const x of [-2.5, 0.6, 3.4]) { k.box(0.5, 0.08, 0.5, M.grey, x, HC - 0.05, 0.3, { r: 0.03 }); const p = glowPlane(T, k, 0.4, 0.4, M.lampW, x, HC - 0.1, 0.3, skip); p.rotation.x = Math.PI / 2; }
  for (const x of [-4.6, 4.6]) k.box(0.2, HC, 3, M.plateB, x, HC / 2, ZB + 1.4, { r: 0.02, cls: 'silhouette' });
  { const L = new T.PointLight('#bff4ff', 3.0, 8, 1.5); L.position.set(VX, 1.5, VZ + vr + 1.2); L.userData.k = 3.0; root.add(L); lamps.push(L); }
  const update = (t, s, q = {}) => { const gl = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + (q.glow || 0) * 0.25; core.scale.setScalar(1 + 0.02 * Math.sin(t * 9)); halo.material.opacity = 0.6 * gl; halo.scale.setScalar(0.95 + 0.12 * gl);
    gauges.forEach((g2, i) => { g2.userData.needle.rotation.z = -0.6 + 0.35 * Math.sin(t * (1.3 + i * 0.7) + i) + 0.06 * Math.sin(t * 11 + i); });
    lightsC.forEach((l, i) => { l.visible = Math.sin(t * (2 + i * 0.9) + i * 2) > -0.4; });
    const sg = q.sign ?? 1; sign.material.color.setScalar(0.55 + 0.45 * sg); signG.material.opacity = 0.35 * sg * (0.85 + 0.15 * Math.sin(t * 12)); };
  return finish(T, R, 'reactorRoom', update, { eng: V(-0.62, 0, ZB + 1.75), sign: V(SX, SY, SZ + 0.05), core: V(VX, 1.45, VZ + vr + 0.11), vessel: V(VX, 0, VZ) }, {}); }

// ---- the night sea: starry sky dome, a big moon, moonlit sea, glitter path, the sail awash, the snorkel mast ----
function nightSky(T) { const moonDir = new T.Vector3(-0.5, 0.24, -1).normalize();
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { md: { value: moonDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 md; varying vec3 vD; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){ float y = clamp(vD.y, -0.2, 1.0); vec3 hor = vec3(0.05,0.09,0.36), mid = vec3(0.014,0.03,0.16), top = vec3(0.004,0.008,0.07);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.12, y)); c = mix(c, top, smoothstep(0.1, 0.6, y)); if (y < 0.0) c = hor;
        float s = max(dot(vD, md), 0.0); c += vec3(0.25,0.3,0.6) * (pow(s, 14.0) * 0.35 + pow(s, 120.0) * 0.4);
        vec3 q = floor(vD * 260.0); float st = h(q); float tw = step(0.9965, st) * smoothstep(0.02, 0.2, y); c += vec3(1.0, 0.97, 0.9) * tw * (0.6 + 0.4 * h(q + 3.1));
        gl_FragColor = vec4(c, 1.0); }` });
  const dome = new T.Mesh(new T.SphereGeometry(1700, 48, 24), m); dome.frustumCulled = false; dome.renderOrder = -9; hidden(dome);
  const moonT = canvasTex(T, 512, 512, (x) => { const g = x.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(230,236,255,.55)'); g.addColorStop(0.42, 'rgba(200,214,255,.25)'); g.addColorStop(1, 'rgba(160,180,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.fillStyle = '#fbf6e4'; x.beginPath(); x.arc(256, 256, 96, 0, TAU); x.fill(); x.fillStyle = 'rgba(200,190,160,.6)'; for (const [a, b, r] of [[226, 230, 22], [290, 270, 16], [250, 300, 12], [300, 220, 10], [210, 280, 9]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); }
    x.strokeStyle = INKC; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 96, 0, TAU); x.stroke(); });
  const moon = new T.Sprite(new T.SpriteMaterial({ map: moonT, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); moon.renderOrder = -8; hidden(moon);
  return { dome, moon, moonDir }; }
export function nightSea(T, o = {}) { const M = mats(T), R = room(T, 'nightSea', LIGHT_NIGHT, new T.Vector3(-0.42, 0.55, -0.6)), { root, k, V, skip, lamps } = R;
  const sea = K.makeSea(T, { size: 3000, color: '#2a4ab0', deep: '#16286e', crestC: '#b8ccff', seed: 14 }); sea.userData.noCheck = true; sea.userData.noFit = true; root.add(sea); skip.push(sea);
  const SK = nightSky(T); root.add(SK.dome, SK.moon); skip.push(SK.dome, SK.moon);
  // the glitter path toward the moon (follows the camera)
  const glitT = canvasTex(T, 256, 1024, (x, w, h) => { const r = K.rng(5); x.clearRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = r(), sp = 0.15 + 0.85 * (1 - v), u = w / 2 + (r() - 0.5) * w * sp * 0.8, L = 4 + r() * 22 * sp; const a = (0.25 + r() * 0.6) * Math.min(1, v * 3) * Math.min(1, (1 - v) * 1.5);
    const g = x.createLinearGradient(u - L, 0, u + L, 0); g.addColorStop(0, 'rgba(220,230,255,0)'); g.addColorStop(0.5, `rgba(235,240,255,${a})`); g.addColorStop(1, 'rgba(220,230,255,0)'); x.fillStyle = g; x.fillRect(u - L, (1 - v) * h, 2 * L, 1.5 + r() * 2); } });
  const glit = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glitT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); glit.renderOrder = 2; root.add(glit); hidden(glit); skip.push(glit);
  // the bow wave round the sail (q.sail, set-local): foam rings; the sub itself is a prop placed by the shot
  const foamM = new T.MeshStandardMaterial({ color: '#e8eeff', roughness: 0.8, transparent: true, opacity: 0.9 }); const foams = [];
  for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.TorusGeometry(1, 0.18, 6, 32).rotateX(Math.PI / 2), foamM); f.scale.set(7.6 + i * 1.2, 0.5, 1.8 + i * 0.5); f.position.set(0, 0.02, 0); root.add(f); keepAll(f); noCheck(f); foams.push(f); }
  // air swirls: curly white wind wisps that spiral in and dive into the mast head
  const wispT = canvasTex(T, 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = INKC; x.lineWidth = 26; const path = () => { x.beginPath(); x.moveTo(16, 70); x.bezierCurveTo(70, 24, 140, 104, 190, 62); x.arc(204, 58, 24, Math.PI, Math.PI * 2.6); }; path(); x.stroke(); x.strokeStyle = '#f4f8ff'; x.lineWidth = 13; path(); x.stroke(); });
  const wisps = []; for (let i = 0; i < 8; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: wispT, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 5; root.add(s); hidden(s); skip.push(s); wisps.push({ s, ph: i / 8, a0: i * 2.39996, r0: 1.8 + (i % 3) * 0.5 }); }
  const P = new T.Vector3(), CL = new T.Vector3();
  const update = (t, s, q = {}) => { sea.userData.U.uT.value = t; const cam = root.userData.cam; if (cam) root.worldToLocal(CL.copy(cam.position));
    if (cam) SK.dome.position.copy(CL); SK.moon.position.copy(cam ? CL : V(0, 3, 30)).addScaledVector(SK.moonDir, 1200); SK.moon.scale.set(230, 230, 1);
    // glitter: a long strip from the camera toward the moon's azimuth
    if (cam) { const az = Math.atan2(SK.moonDir.x, SK.moonDir.z), L = 900; glit.position.set(CL.x + Math.sin(az) * L / 2, 0.08, CL.z + Math.cos(az) * L / 2); glit.rotation.y = az; glit.scale.set(46, 1, L); }
    const sc = q.sail || V(0, 0, 0), sl = q.sailL ?? 15; foams.forEach((f, i) => { f.position.set(sc.x, 0.02, sc.z); f.scale.x = sl / 2 + i * 1.2 + 0.25 * Math.sin(t * 1.6 + i); f.material.opacity = 0.75 - i * 0.2; });
    const air = q.air ?? 0; const hp = (q.head || V(0, 4, 0)).clone().add(V(0, 0.35, 0.4));
    wisps.forEach((w, i) => { const u = fract(t * 0.55 + w.ph), vis = air > 0.02; w.s.visible = vis && u < 0.92; if (!vis) return; const rad = w.r0 * (1 - u) + 0.2, ang = w.a0 + u * 3.2, y = 2.0 * (1 - u) * (1 - u) + 0.25;
      w.s.position.set(hp.x + Math.cos(ang) * rad, hp.y + y, hp.z + Math.sin(ang) * rad * 0.6); const sc = (0.9 + 0.8 * (1 - u)) * air; w.s.scale.set(sc, sc * 0.5, 1); w.s.material.rotation = -ang + Math.PI / 2; w.s.material.opacity = Math.min(1, (0.92 - u) * 6) * Math.min(1, u * 8); }); };
  return finish(T, R, 'nightSea', update, { sea: V(0, 0, 0) }, {}, { noClouds: true }); }

// ---- the passageway with the one bendy snorkel hose ----
export function snorkelHall(T, o = {}) { const M = mats(T), R = room(T, 'snorkelHall', LIGHT_SUB, new T.Vector3(0.45, 0.8, 0.5)), { root, k, V, skip, lamps } = R;
  const ZB = -2.6, HC = 2.5;
  k.box(9, 0.1, 7, M.deck, 0, -0.05, 0.6, { r: 0, uv: 1.4, cls: 'silhouette' }); k.box(9, HC, 0.12, M.plateC, 0, HC / 2, ZB - 0.06, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(9, 0.12, 4, M.plateC, 0, HC + 0.06, -0.6, { r: 0, uv: 1.2, cls: 'silhouette' });
  pipeRun(T, k, M, HC - 0.12, ZB + 0.2, -4.5, 4.5, M.red, 0.05); pipeRun(T, k, M, HC - 0.24, ZB + 0.38, -4.5, 4.5, M.blue, 0.04); pipeRun(T, k, M, HC - 0.1, ZB + 0.6, -4.5, 4.5, M.yellow, 0.035);
  // bunks and lockers along the back
  for (const x of [-3.2, -1.0]) for (const y of [0.4, 1.05, 1.7]) { k.box(2.0, 0.06, 0.7, M.steel, x, y, ZB + 0.45, { r: 0.015 }); k.box(1.94, 0.12, 0.64, M.mattress, x, y + 0.08, ZB + 0.45, { r: 0.05 }); k.box(1.0, 0.05, 0.66, M.blanket, x + 0.4, y + 0.16, ZB + 0.45, { r: 0.03 }); const cw = 0.6 + (y * 10 % 3) * 0.2; k.box(cw, 0.48, 0.03, M.curtain, x + 1 - cw / 2, y + 0.42, ZB + 0.82, { r: 0.01 }); }
  for (let i = 0; i < 4; i++) { const x = 0.9 + i * 0.62; k.box(0.58, 2.0, 0.5, [M.plateB, M.plateG][i % 2], x, 1.0, ZB + 0.3, { r: 0.02 }); for (let j = 0; j < 3; j++) k.box(0.36, 0.03, 0.02, M.greyD, x, 0.6 + j * 0.55, ZB + 0.56, { r: 0.004 }); k.box(0.04, 0.12, 0.03, M.chrome, x + 0.2, 1.1, ZB + 0.57, { r: 0.005 }); }
  valveWheel(T, k, M, 3.7, 1.4, ZB + 0.12, M.red, 0.18); valveWheel(T, k, M, -4.1, 1.6, ZB + 0.12, M.yellow, 0.14);
  for (const [x, y, m] of [[3.4, 2.0, M.lampG], [3.6, 2.0, M.lampR], [-3.9, 2.1, M.lampG]]) { k.box(0.12, 0.12, 0.06, M.greyD, x, y, ZB + 0.03, { r: 0.02 }); glowPlane(T, k, 0.07, 0.07, m, x, y, ZB + 0.065, skip); }
  // the ceiling hatch the hose comes down from (left of the queue), with a sign FRESH AIR
  const HX = 2.5, HZ = 0.5; k.cyl(0.42, 0.42, 0.12, M.steel, HX, HC - 0.02, HZ, { seg: 24 }); k.cyl(0.32, 0.32, 0.16, M.black, HX, HC - 0.06, HZ, { seg: 24 }); valveWheel(T, k, M, HX - 0.5, HC - 0.12, HZ, M.red, 0.12, [Math.PI / 2, 0, 0]);
  const faT = canvasTex(T, 512, 160, (x, w, h) => { x.fillStyle = '#2a8ad8'; rr(x, 6, 6, w - 12, h - 12, 30); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; rr(x, 18, 18, w - 36, h - 36, 22); x.stroke(); x.fillStyle = '#ffffff'; x.font = FONT(92); x.textAlign = 'center'; x.fillText('FRESH AIR', w / 2, 112); });
  { const sm = new T.MeshBasicMaterial({ map: faT, toneMapped: false }); sm.userData.noTone = true; k.box(1.36, 0.46, 0.04, M.greyD, -1.0, 2.0, ZB + 0.03, { r: 0.03 }); glowPlane(T, k, 1.28, 0.4, sm, -1.0, 2.0, ZB + 0.06, skip); }
  for (const x of [-2.6, 0.4, 3.0]) { k.box(0.7, 0.05, 0.25, M.grey, x, HC - 0.03, 0.3, { r: 0.02 }); const p = glowPlane(T, k, 0.6, 0.18, M.lampW, x, HC - 0.06, 0.3, skip); p.rotation.x = Math.PI / 2; }
  { const L = new T.PointLight('#fff0d8', 2.4, 8, 1.5); L.position.set(0.5, 2.0, 1.2); L.userData.k = 2.4; root.add(L); lamps.push(L); }
  // the hose: a striped yellow tube (TubeGeometry recomputed into a fixed vertex buffer each frame) + a mouthpiece
  const hoseT = canvasTex(T, 64, 512, (x, w, h) => { for (let v = 0; v < h; v += 32) { x.fillStyle = '#ffc81c'; x.fillRect(0, v, w, 22); x.fillStyle = '#1a1a22'; x.fillRect(0, v + 22, w, 10); } }); hoseT.wrapS = hoseT.wrapT = T.RepeatWrapping; hoseT.repeat.set(1, 6);
  const NS = 60, RS = 10; const mkCurve = (pts) => new T.CatmullRomCurve3(pts);
  let hg = new T.TubeGeometry(mkCurve([V(0, 0, 0), V(1, 0, 0), V(2, 0, 0)]), NS, 0.075, RS, false);
  const hose = new T.Mesh(hg, new T.MeshStandardMaterial({ map: hoseT, roughness: 0.45 })); hose.castShadow = true; root.add(hose); keepAll(hose); noCheck(hose); hose.frustumCulled = false;
  const mouth = new T.Group(); root.add(mouth); keepAll(mouth); const mk = makeKit(T, mouth); mk.cyl(0.085, 0.06, 0.12, M.black, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 14 }); mk.box(0.12, 0.05, 0.03, M.rubber, 0, 0, 0.07, { r: 0.015 }); noCheck(mouth);
  const TOP = V(HX, HC - 0.1, HZ);
  const hoseFn = (mw, lift = 0) => { if (!mw) { hose.visible = mouth.visible = false; return; } hose.visible = mouth.visible = true; const m = root.worldToLocal(mw.clone());
    const dir = m.clone().sub(TOP); const mid1 = TOP.clone().add(V(0, -0.6, 0.1)), mid2 = TOP.clone().lerp(m, 0.6).add(V(0, -0.45 - lift, 0.3)), end = m.clone().add(V(0.12, -0.12, 0.16));
    const c = mkCurve([TOP, mid1, mid2, end.clone().add(V(0, -0.12, 0.1)), m]); const ng = new T.TubeGeometry(c, NS, 0.075, RS, false);
    hose.geometry.attributes.position.array.set(ng.attributes.position.array); hose.geometry.attributes.normal.array.set(ng.attributes.normal.array); hose.geometry.attributes.position.needsUpdate = hose.geometry.attributes.normal.needsUpdate = true; hose.geometry.computeBoundingSphere(); ng.dispose();
    mouth.position.copy(m); mouth.lookAt(root.localToWorld(end.clone().add(V(0, 0, 1)))); mouth.rotation.set(0, Math.atan2(dir.x, -dir.z) * 0 , 0); };
  const marks = { hatch: TOP }; for (let i = 0; i < 5; i++) marks['q' + i] = V(1.3 - i * 0.62, 0, 1.3 - i * 0.82);
  const R2 = finish(T, R, 'snorkelHall', () => {}, marks, {}); R2.userData.hose = hoseFn; return R2; }

// ---- Mactan island ----
function nipaHut(T, k, M, p, x, z, ry, s = 1) { const g = k.group(x, 0, z, ry, p); g.scale.setScalar(s);
  for (const sx of [-1.4, 1.4]) for (const sz of [-1.1, 1.1]) k.cyl(0.09, 0.1, 1.4, M.bamboo, sx, 0.7, sz, { p: g, seg: 8 });
  k.box(3.2, 0.12, 2.6, M.woodL, 0, 1.4, 0, { p: g, r: 0.03 }); k.box(3.0, 1.5, 2.4, M.bamboo, 0, 2.2, 0, { p: g, r: 0.03, uv: 1 });
  k.box(0.7, 1.1, 0.04, M.wood, 0.5, 2.0, 1.22, { p: g, r: 0.02 }); k.box(0.6, 0.5, 0.04, new T.MeshStandardMaterial({ color: '#3a2a1a', roughness: 0.9 }), -0.8, 2.3, 1.22, { p: g, r: 0.02 });
  const sp = new T.Shape(); sp.moveTo(-1.9, 0); sp.lineTo(1.9, 0); sp.lineTo(0, 1.9); sp.closePath(); k.ext(sp, 3.8, M.thatch, 0, 2.9, 0, { p: g, bevel: 0.04, rot: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 4; i++) k.box(0.2, 0.06, 0.8, M.bamboo, -0.6 + i * 0.05, 0.3 + i * 0.36, 1.7 - i * 0.12, { p: g, r: 0.01 }); return g; }
function obelisk(T, k, M, p, x, z, y0) { const g = k.group(x, y0, z, 0.3, p);
  k.box(4.2, 0.5, 4.2, M.stoneS, 0, 0.25, 0, { p: g, r: 0.04 }); k.box(3.4, 0.5, 3.4, M.stone, 0, 0.75, 0, { p: g, r: 0.04 }); k.box(2.4, 1.4, 2.4, M.stone, 0, 1.7, 0, { p: g, r: 0.05 }); k.box(2.6, 0.2, 2.6, M.stoneS, 0, 2.5, 0, { p: g, r: 0.03 });
  const sh = new T.Shape(); sh.moveTo(-0.75, 0); sh.lineTo(0.75, 0); sh.lineTo(0.42, 9.2); sh.lineTo(-0.42, 9.2); sh.closePath(); const ob = k.ext(sh, 1.5, M.stone, 0, 2.6, 0, { p: g, bevel: 0.03 }); ob.geometry.scale(1, 1, 1);
  const cap = new T.ConeGeometry(0.62, 0.9, 4); cap.rotateY(Math.PI / 4); k.mesh(cap, M.stone, 0, 2.6 + 9.65, 0, { p: g, ink: 'cyl' });
  k.box(1.0, 0.6, 0.05, M.brass, 0, 1.75, 1.22, { p: g, r: 0.02 });
  for (const [sx, sz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) { k.cyl(0.08, 0.08, 0.9, M.black, sx, 0.45, sz, { p: g, seg: 8 }); k.sph(0.1, M.brass, sx, 0.95, sz, { p: g, seg: 8 }); }
  for (const s of [-1, 1]) { k.tube([[-2.4, 0.8, s * 2.4], [0, 0.55, s * 2.4], [2.4, 0.8, s * 2.4]], 0.025, M.black, { p: g, segs: 12 }); k.tube([[s * 2.4, 0.8, -2.4], [s * 2.4, 0.55, 0], [s * 2.4, 0.8, 2.4]], 0.025, M.black, { p: g, segs: 12 }); }
  return g; }
export function mactan(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'mactan'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], r = K.rng(o.seed ?? 61);
  const sea = K.makeSea(T, { size: 4000, color: '#1fc8c0', deep: '#1a7ad0', crestC: '#f0fcff', seed: 19 }); sea.userData.noCheck = true; sea.userData.noFit = true; root.add(sea); skip.push(sea);
  // sand: a wide beach rising from under the water (z -8) to a dune top (z 22); then grass
  const sandY = (z) => z < -8 ? -1.2 : z < 22 ? lerp(-1.2, 1.6, sstep(-8, 22, z)) : 1.6;
  const bg = new T.PlaneGeometry(360, 60, 90, 30).rotateX(-Math.PI / 2); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 10; p.setZ(i, z); p.setY(i, sandY(z) + 0.15 * Math.sin(x * 0.15) * sstep(0, 10, z)); } bg.computeVertexNormals(); }
  const beach = k.mesh(bg, M.sand, 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette' }); beach.userData.noCheck = true;
  const grass = k.box(360, 2, 120, new T.MeshStandardMaterial({ color: '#4fae3a', roughness: 0.9 }), 0, 0.6, 99, { r: 0, cast: false, cls: 'silhouette' }); grass.userData.noCheck = true;
  // shallows: a lighter turquoise band over the drowned sand near the water line
  const shT = canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(120,240,230,0)'); g.addColorStop(0.6, 'rgba(140,248,236,.55)'); g.addColorStop(0.9, 'rgba(240,255,250,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const shallow = new T.Mesh(new T.PlaneGeometry(360, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, toneMapped: false })); shallow.position.set(0, 0.2, -3); root.add(shallow); hidden(shallow); skip.push(shallow);
  // palms along the beach; bushes; rocks
  const palms = []; for (let i = 0; i < 26; i++) { const x = -70 + i * 5.6 + (r() - 0.5) * 3, z = 10 + r() * 16; if (Math.abs(x - 14) < 5 && z < 20) continue; const p = NA.palm(T, { seed: 40 + i, height: 8 + r() * 5, lean: 0.15 + r() * 0.35 }); p.position.set(x, sandY(z) - 0.1, z); p.rotation.y = r() * TAU; root.add(p); palms.push(p); }
  for (let i = 0; i < 30; i++) { const x = -80 + r() * 160, z = 22 + r() * 12; const b = k.sph(1.2 + r() * 1.4, r() < 0.5 ? M.leaf : M.leafD, x, sandY(z) + 0.4, z, { seg: 10, ink: 'cyl' }); b.scale.y = 0.7; }
  for (let i = 0; i < 6; i++) { const sz = 0.8 + r() * 0.9, rk = NA.rock(T, { seed: 70 + i, size: [sz * 1.3, sz * 0.8, sz] }); const x = (i < 3 ? -60 : 40) + r() * 20, z = 4 + r() * 4; rk.position.set(x, sandY(z), z); root.add(rk); }
  // the huts, canoes pulled up, nets
  const huts = [[-16, 16, 0.25], [-8, 19, -0.15], [24, 17, -0.3], [33, 20, 0.1], [-26, 20, 0.3]]; for (const [x, z, ry] of huts) nipaHut(T, k, M, root, x, z, ry, 1.0).position.y = sandY(z) - 0.05;
  for (const [x, z, ry] of [[-4, 4.5, 1.2], [5, 5.0, -1.5], [-12, 6, 1.1]]) { const c = outrigger(T); c.position.set(x, sandY(z) + 0.05, z); c.rotation.y = ry; root.add(c); c.userData.paddle.visible = false; }
  for (const x of [-20, -17]) { k.cyl(0.05, 0.05, 2.2, M.bamboo, x, sandY(9) + 1.1, 9, { seg: 6 }); } { const n = k.box(3, 1.6, 0.02, M.net, -18.5, sandY(9) + 1.3, 9, { r: 0, ink: 'none', cast: false }); n.userData.noCheck = true; }
  // the white Magellan obelisk on the shore
  const MON = V(14, sandY(14), 14); obelisk(T, k, M, root, MON.x, MON.z, MON.y - 0.1);
  // green hills and far islands
  const hillM = new T.MeshStandardMaterial({ color: '#3f9a3a', roughness: 0.95 }), hillD = new T.MeshStandardMaterial({ color: '#5aa8a0', roughness: 0.95 });
  for (let i = 0; i < 9; i++) { const x = -140 + i * 36 + r() * 12, z = 90 + r() * 40, h = 20 + r() * 26; const m = k.sph(h * 1.6, i % 2 ? hillM : hillD, x, -h * 0.9, z, { seg: 18, ink: 'cyl', cls: 'silhouette' }); m.scale.y = 0.75; m.userData.noCheck = true; }
  for (let i = 0; i < 4; i++) { const x = -500 + i * 330, z = -900 - r() * 200, h = 30 + r() * 30; const m = k.sph(h * 2.5, hillD, x, -h * 1.4, z, { seg: 16, ink: 'cyl', cls: 'silhouette' }); m.scale.y = 0.6; m.userData.noCheck = true; }
  const fl = gullFlock(T, 7, { r: 16, h: 14, seed: 4 }); fl.position.set(0, 0, 8); root.add(fl); keepAll(fl); skip.push(fl);
  // the periscope (raised by update)
  const peri = periscope(T); root.add(peri); keepAll(peri); peri.visible = false;
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const seaY = (x, z, t) =>   // world x, z (the sea shader displaces in world space)
    Math.sin(x * 0.21 + t * 1.1) * 0.09 + Math.sin(z * 0.17 - t * 0.9) * 0.08 + Math.sin((x + z) * 0.55 + t * 1.9) * 0.025;
  const update = (t, s, q = {}) => { sea.userData.U.uT.value = t; fl.userData.update && fl.userData.update(t);
    const pk = q.peri ?? 0; peri.visible = pk > 0.001; if (peri.visible) { const a = q.periAt || V(-6, 0, -36); peri.position.set(a.x, -2.7 + 2.75 * pk + seaY(a.x + root.position.x, a.z + root.position.z, t) * 0.5, a.z); peri.rotation.set(0.02 * Math.sin(t * 1.7), q.periYaw ?? 0, 0.02 * Math.sin(t * 1.3));
      peri.userData.foam.position.y = 2.7 - 2.75 * pk + 0.05; peri.userData.foam.scale.set(1 + 0.1 * Math.sin(t * 4), 0.4, 1.4); peri.userData.wake.position.y = 2.7 - 2.75 * pk + 0.08; peri.userData.wake.visible = pk > 0.9; } };
  root.userData = { kind: 'mactan', skipTone: skip, fog: ['#cfe8f4', 200, 3000], update, peri, seaY, sandY, marks: { canoe: V(-2, 0, -34), peri: V(-9, 0, -46), monument: MON, beach: V(2, sandY(6), 6), friend0: V(3.2, sandY(6.6), 6.6), friend1: V(1.0, sandY(7.4), 7.4), friend2: V(4.3, sandY(7.6), 7.6), wide: V(4, 4, 10) }, cams: {} };
  return root; }

// ---- stand-in control-room corner with the periscope column ----
export function connStandIn(T, o = {}) { const M = mats(T), R = room(T, 'connStandIn', LIGHT_SUB, new T.Vector3(0.4, 0.8, 0.55)), { root, k, V, skip, lamps } = R;
  const ZB = -1.8, HC = 2.6;
  k.box(9, 0.1, 6, M.deck, 0, -0.05, 1.0, { r: 0, uv: 1.4, cls: 'silhouette' }); k.box(9, HC, 0.12, M.plateG, 0, HC / 2, ZB - 0.06, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(9, 0.12, 4, M.plateG, 0, HC + 0.06, -0.4, { r: 0, uv: 1.2, cls: 'silhouette' });
  pipeRun(T, k, M, HC - 0.14, ZB + 0.2, -4.5, 4.5, M.red, 0.05); pipeRun(T, k, M, HC - 0.26, ZB + 0.38, -4.5, 4.5, M.green, 0.04);
  for (let i = 0; i < 4; i++) { const x = -3.2 + i * 1.6; k.box(1.4, 1.6, 0.3, M.plateB, x, 1.25, ZB + 0.15, { r: 0.03 }); for (let j = 0; j < 3; j++) gauge(T, k, M, x - 0.42 + j * 0.42, 1.65, ZB + 0.32, 0.15, skip);
    for (let j = 0; j < 5; j++) glowPlane(T, k, 0.07, 0.07, [M.lampG, M.lampR, M.lampY, M.lampG, M.lampB][(i + j) % 5], x - 0.5 + j * 0.25, 1.1, ZB + 0.31, skip); k.box(1.2, 0.3, 0.04, M.greyD, x, 0.75, ZB + 0.31, { r: 0.02 }); }
  const PX = 0.25, PZ = -0.2; k.cyl(0.13, 0.13, HC, M.chrome, PX, HC / 2, PZ, { seg: 20 }); k.cyl(0.24, 0.24, 0.08, M.steel, PX, 0.04, PZ, { seg: 20 });
  k.box(0.38, 0.32, 0.34, M.greyD, PX, 1.62, PZ + 0.2, { r: 0.06 }); k.cyl(0.07, 0.07, 0.08, M.black, PX, 1.66, PZ + 0.4, { rot: [Math.PI / 2, 0, 0], seg: 14 });
  for (const s of [-1, 1]) { k.cyl(0.03, 0.03, 0.34, M.steel, PX + s * 0.34, 1.52, PZ + 0.2, { rot: [0, 0, Math.PI / 2], seg: 8 }); k.cyl(0.045, 0.045, 0.2, M.black, PX + s * 0.5, 1.52, PZ + 0.2, { rot: [0, 0, Math.PI / 2], seg: 10 }); }
  for (const x of [-2.5, 0.3, 3.0]) { k.box(0.7, 0.05, 0.25, M.grey, x, HC - 0.03, 0.4, { r: 0.02 }); const p = glowPlane(T, k, 0.6, 0.18, M.lampW, x, HC - 0.06, 0.4, skip); p.rotation.x = Math.PI / 2; }
  { const L = new T.PointLight('#fff0d8', 2.4, 7, 1.5); L.position.set(0.6, 1.9, 1.2); L.userData.k = 2.4; root.add(L); lamps.push(L); }
  return finish(T, R, 'connStandIn', () => {}, { peri: V(PX, 0, PZ + 0.62), column: V(PX, 0, PZ), eye: V(PX, 1.66, PZ + 0.44) }, {}); }

// ---- the homecoming harbour ----
function flagCloth(T, draw, w, h) { const tex = canvasTex(T, 384, 256, draw); const geo = new T.PlaneGeometry(w, h, 16, 8); geo.translate(w / 2, 0, 0);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.7, side: T.DoubleSide })); const P0 = geo.attributes.position.array.slice(); m.userData.wave = (t, ph = 0) => { const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], a = x / w; p.setZ(i, 0.16 * w * a * Math.sin(t * 6 - x * 3.2 + ph) + 0.05 * w * a * Math.sin(t * 9.3 - x * 5 + y * 2 + ph)); p.setY(i, y - 0.04 * a * w * (1 + Math.sin(t * 2 + ph))); } p.needsUpdate = true; geo.computeVertexNormals(); };
  keepAll(m); noCheck(m); return m; }
const usFlag = (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8202c'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#1f2f7a'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#ffffff';
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const cx = 14 + i * 25 + (j % 2) * 12, cy = 14 + j * 25; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rr2 = q % 2 ? 3.5 : 8; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.fill(); } };
const navyFlag = (x, w, h) => { x.fillStyle = '#1f3f9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(w / 2, h / 2, 60, 0, TAU); x.fill(); x.fillStyle = '#1f3f9a'; x.beginPath(); x.arc(w / 2, h / 2, 44, 0, TAU); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r2 = q % 2 ? 16 : 38; x.lineTo(w / 2 + Math.cos(a) * r2, h / 2 + Math.sin(a) * r2); } x.closePath(); x.fill(); };
function crowd60Atlas(T) { return cache(T, 'crowd60', () => canvasTex(T, 1024, 512, (x) => { const V8 = [
    { body: '#e84a5a', skirt: '#e84a5a', hat: 'none', hair: '#5a3a22' }, { body: SHIRT, hat: 'dixie', legs: DUNG }, { body: '#5a6a8a', hat: 'fedora', legs: '#3a3a4a' }, { body: '#ffd23a', skirt: '#ffd23a', hat: 'pill', hair: '#c88a3a' },
    { body: '#2aa6a8', hat: 'none', legs: '#f4ecd8', kid: true }, { body: '#f4f4f0', hat: 'dixie', legs: '#f4f4f0' }, { body: '#ff8ab0', skirt: '#ff8ab0', hat: 'none', hair: '#2a1a12' }, { body: '#8a6a4a', hat: 'fedora', legs: '#4a3a2a' }];
  for (let v = 0; v < 8; v++) for (let row = 0; row < 2; row++) { const S = V8[v], up = row === 1; x.save(); x.translate(v * 128, row * 256); if (S.kid) { x.translate(64, 256); x.scale(0.8, 0.8); x.translate(-64, -256); }
    const limb = (pts) => { x.strokeStyle = INKC; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    if (S.skirt) { x.beginPath(); x.moveTo(36, 150); x.lineTo(92, 150); x.lineTo(110, 222); x.lineTo(18, 222); x.closePath(); x.fillStyle = S.skirt; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke(); limb([[52, 244], [54, 220]]); limb([[76, 244], [74, 220]]); }
    else { x.strokeStyle = INKC; x.lineWidth = 22; x.beginPath(); x.moveTo(54, 244); x.lineTo(56, 176); x.moveTo(74, 244); x.lineTo(72, 176); x.stroke(); x.strokeStyle = S.legs || '#3a3a4a'; x.lineWidth = 12; x.stroke(); }
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = S.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke();
    if (S.hat === 'dixie') { x.fillStyle = '#1f2f6a'; x.beginPath(); x.moveTo(44, 104); x.lineTo(84, 104); x.lineTo(64, 132); x.closePath(); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    if (up) { limb([[40, 118], [26, 80], [22, 44]]); limb([[88, 118], [104, 80], [108, 44]]); if (v % 2) { x.fillStyle = '#c8202c'; x.fillRect(104, 18, 22, 14); x.fillStyle = '#ffffff'; x.fillRect(104, 24, 22, 4); x.fillStyle = '#1f2f7a'; x.fillRect(104, 18, 9, 8); x.strokeStyle = INKC; x.lineWidth = 2; x.strokeRect(104, 18, 22, 14); } else { x.fillStyle = '#ffffff'; x.fillRect(100, 28, 18, 14); x.strokeStyle = INKC; x.lineWidth = 3; x.strokeRect(100, 28, 18, 14); } }
    else { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 120], [84, 160], [68, 168]]); }
    if (S.hair) { x.fillStyle = S.hair; x.beginPath(); x.ellipse(64, 82, 42, 38, 0, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = INKC; x.stroke(); }
    x.beginPath(); x.ellipse(64, 86, 34, 31, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INKC; x.stroke();
    x.fillStyle = INKC; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 12, 86, 4.5, 6, 0, 0, TAU); x.fill(); }
    x.lineWidth = 4; x.beginPath(); if (up) { x.ellipse(64, 103, 9, 8, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else { x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); }
    x.lineWidth = 5; x.strokeStyle = INKC;
    if (S.hat === 'dixie') { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(64, 58, 30, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 54, 22, 13, 0, Math.PI, 0); x.fill(); x.stroke(); }
    if (S.hat === 'fedora') { x.fillStyle = '#4a3a2a'; x.fillRect(26, 58, 76, 8); x.strokeRect(26, 58, 76, 8); x.beginPath(); x.moveTo(40, 60); x.lineTo(44, 34); x.quadraticCurveTo(64, 28, 84, 34); x.lineTo(88, 60); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#c8302a'; x.fillRect(40, 50, 48, 6); }
    if (S.hat === 'pill') { x.fillStyle = '#ffffff'; x.fillRect(46, 44, 36, 14); x.strokeRect(46, 44, 36, 14); }
    x.restore(); } })); }
function crowdCards(T, list) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowd60Atlas(T), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 1.0 - aCell.y)) * vec2(0.125, 0.5);'); };
  m.customProgramCacheKey = () => 'crowd1960';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), S = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, cheer = 0) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, 40);
    list.forEach((p, i) => { const up = p.c < cheer ? 1 : 0, j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.14 : Math.sin(t * 1.4 * p.f + p.ph) * 0.01;
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z); E.set(0, yaw, Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * up)); Q.setFromEuler(E);
      P.set(p.x, p.y + j, p.z); const s = dc < 4 ? 1e-4 : p.s; S.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, S); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, up); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  return mesh; }
export function harbourHome(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'harbourHome'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], r = K.rng(o.seed ?? 71);
  const sea = K.makeSea(T, { size: 4000, color: '#2a8ad0', deep: '#1a5ab8', crestC: '#eaf6ff', seed: 23 }); sea.userData.noCheck = true; sea.userData.noFit = true; root.add(sea); skip.push(sea);
  const PY = 1.6;   // pier top
  k.box(120, PY + 2, 16, M.concrete, 0, PY / 2 - 1, 8, { r: 0.05, uv: 3 }); k.box(120, 0.3, 0.4, M.stoneS, 0, PY + 0.15, 0.2, { r: 0.05 });
  for (let i = 0; i < 12; i++) { const x = -55 + i * 10; k.cyl(0.25, 0.3, 0.5, M.black, x, PY + 0.25, 1.0, { seg: 12 }); k.cyl(0.36, 0.36, 0.1, M.black, x, PY + 0.55, 1.0, { seg: 12 }); }
  for (let i = 0; i < 12; i++) k.cyl(0.35, 0.35, 3, M.wood, -55 + i * 10 + 5, -0.5, -0.2, { seg: 10 });
  // the sub alongside
  const SUBZ = -6.6;   // the sub itself is a prop placed by the shot at marks.sub with its deck at y DECK (0.9)
  // mooring lines
  for (const x of [-30, 30]) k.tube([[x, PY + 0.5, 1.0], [x * 0.97, 0.9, -2.2], [x * 0.94, 1.0, SUBZ + 2]], 0.04, M.cream, { segs: 12 });
  // crew lined up on deck (cards) + a gangway
  const list = []; for (let i = 0; i < 22; i++) list.push({ x: -26 + i * 2.2 + (i > 9 ? 3 : 0), y: 0.95, z: SUBZ + 1.0, s: 0.95, v: i % 2 ? 1 : 5, c: r(), f: 0.8 + r() * 0.5, ph: r() * 6, flip: r() < 0.5 });
  k.box(1.2, 0.1, 6.6, M.steel, 8, 1.3, -2.6, { r: 0.02, rot: [0.08, 0, 0] }); for (const s of [-1, 1]) k.box(0.05, 0.6, 6.6, M.white, 8 + s * 0.6, 1.6, -2.6, { r: 0.01, rot: [0.08, 0, 0] });
  // the crowd on the pier
  for (let row = 0; row < 7; row++) for (let i = 0; i < 34; i++) { const x = -40 + i * 2.1 + (row % 2) * 1.0 + (r() - 0.5) * 0.6, z = 3.2 + row * 1.5 + (r() - 0.5) * 0.4; if (Math.abs(x - 8) < 2.6 && row < 2) continue; list.push({ x, y: PY, z, s: 0.92 + r() * 0.16, v: Math.floor(r() * 8), c: r(), f: 0.8 + r() * 0.6, ph: r() * 6, flip: r() < 0.5 }); }
  const CROWD = crowdCards(T, list); root.add(CROWD); skip.push(CROWD);
  // flags on poles along the pier edge, bunting, the banner
  const flags = []; for (let i = 0; i < 6; i++) { const x = -34 + i * 13; k.cyl(0.07, 0.09, 8, M.white, x, PY + 4, 2.0, { seg: 10 }); k.sph(0.15, M.brass, x, PY + 8.05, 2.0, { seg: 10 });
    const f = flagCloth(T, (xx, w, h) => (i % 2 ? navyFlag : usFlag)(xx, w, h), 2.4, 1.5); f.position.set(x, PY + 7.1, 2.0); root.add(f); flags.push(f); }
  const bunt = []; for (let s = 0; s < 5; s++) { const x0 = -34 + s * 13, x1 = x0 + 13; for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = lerp(x0, x1, u), y = PY + 7.4 - 1.3 * Math.sin(u * Math.PI);
    const tri = new T.Mesh(new T.ConeGeometry(0.28, 0.6, 3).rotateX(Math.PI), new T.MeshStandardMaterial({ color: ['#c8202c', '#ffffff', '#1f3f9a'][i % 3], roughness: 0.7 })); tri.position.set(x, y - 0.3, 2.0); tri.scale.z = 0.15; root.add(tri); keepAll(tri); noCheck(tri); bunt.push(tri); }
    k.tube([[x0, PY + 7.4, 2.0], [(x0 + x1) / 2, PY + 6.1, 2.0], [x1, PY + 7.4, 2.0]], 0.015, M.black, { segs: 12 }); }
  // the sheds behind, with the WELCOME HOME banner; a crane; hills; far ships
  for (let i = 0; i < 4; i++) { const x = -45 + i * 26; k.box(22, 9, 12, [M.plateC, M.plateB, M.plateY, M.plateG][i], x, PY + 4.5, 22, { r: 0.1, uv: 2.5 }); const rf = new T.Shape(); rf.moveTo(-6.5, 0); rf.lineTo(6.5, 0); rf.lineTo(0, 3); rf.closePath(); k.ext(rf, 22.4, M.redD, x, PY + 9, 22, { bevel: 0.05, rot: [0, Math.PI / 2, 0] });
    for (let j = 0; j < 4; j++) k.box(3, 4, 0.1, M.greyD, x - 7.5 + j * 5, PY + 2.2, 15.95, { r: 0.03 }); }
  const banT = canvasTex(T, 1536, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202c'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26); x.fillStyle = '#1f2f7a'; x.font = FONT(170); x.textAlign = 'center'; x.fillText('WELCOME HOME!', w / 2, 190); });
  const ban = k.mesh(new T.PlaneGeometry(21, 3.5), new T.MeshStandardMaterial({ map: banT, roughness: 0.7 }), 2, PY + 12.2, 15.8, { ink: 'none', rot: [0, Math.PI, 0] }); ban.userData.noCheck = true;
  for (const x of [-8.7, 12.7]) k.cyl(0.12, 0.12, 13, M.white, x, PY + 6.5, 15.7, { seg: 8 });
  { const g = k.group(40, PY, 28, -0.4); k.box(1.5, 22, 1.5, M.yellow, 0, 11, 0, { p: g, r: 0.05 }); k.box(18, 1.2, 1.2, M.yellow, -6, 22, 0, { p: g, r: 0.05 }); k.box(3, 3, 3, M.redD, 2, 21, 0, { p: g, r: 0.1 }); k.cyl(0.04, 0.04, 10, M.black, -14, 17, 0, { p: g, seg: 4 }); }
  const hillM = new T.MeshStandardMaterial({ color: '#5a9a5a', roughness: 0.95 }); for (let i = 0; i < 7; i++) { const x = -260 + i * 90 + r() * 30, z = 160 + r() * 60, h = 30 + r() * 30; const m = k.sph(h * 1.8, hillM, x, -h * 0.9, z, { seg: 16, ink: 'cyl', cls: 'silhouette' }); m.scale.y = 0.6; m.userData.noCheck = true; }
  for (let i = 0; i < 3; i++) { const g = k.group(-200 + i * 140, 0, -260 - i * 40, 0.2); k.box(60, 6, 9, M.grey, 0, 2, 0, { p: g, r: 0.3 }); k.box(16, 8, 7, M.greyL, -6, 8, 0, { p: g, r: 0.2 }); k.box(3, 8, 3, M.greyD, 6, 10, 0, { p: g, r: 0.2 }); }
  const fl = gullFlock(T, 8, { r: 20, h: 16, seed: 9 }); fl.position.set(0, 0, 0); root.add(fl); keepAll(fl); skip.push(fl);
  root.updateMatrixWorld(true); mergeStatic(T, root); mergedNoCheck(root);
  const update = (t, s, q = {}) => { sea.userData.U.uT.value = t; fl.userData.update && fl.userData.update(t); const cam = root.userData.cam; CROWD.userData.update(t, cam ? cam.position : null, q.cheer ?? 0.7);
    flags.forEach((f, i) => f.userData.wave(t, i * 1.3)); bunt.forEach((b, i) => { b.rotation.x = 0.25 * Math.sin(t * 4 + i * 0.7); }); };
  root.userData = { kind: 'harbourHome', skipTone: skip, fog: ['#cfe0f2', 200, 2600], update, DECK: 0.9, marks: { pier: V(10, PY, 2.6), band: V(7, PY, 2.4), news: V(40, PY, 2.6), sub: V(0, 0, SUBZ) }, cams: {} };
  return root; }

// ---- the 1960 press room ----
export function pressRoom(T, o = {}) { const M = mats(T), R = room(T, 'pressRoom', LIGHT_PRESS, new T.Vector3(0.35, 0.8, 0.55)), { root, k, V, skip, lamps } = R;
  const ZB = -2.4, HC = 3.6;
  k.box(10, 0.1, 7, M.woodL, 0, -0.05, 1.0, { r: 0, uv: 1.2, cls: 'silhouette' }); k.box(10, HC, 0.12, M.drape, 0, HC / 2, ZB - 0.06, { r: 0, uv: [0.5, 3.6], cls: 'silhouette' });
  k.box(10, 0.3, 0.2, M.brass, 0, HC - 0.15, ZB + 0.06, { r: 0.04 });
  // the world map with the dotted route round the globe and a sub icon
  const mapT = canvasTex(T, 1536, 768, (x, w, h) => { x.fillStyle = '#7ac8f0'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; for (let u = 0; u <= w; u += 96) { x.beginPath(); x.moveTo(u, 0); x.lineTo(u, h); x.stroke(); } for (let v = 0; v <= h; v += 96) { x.beginPath(); x.moveTo(0, v); x.lineTo(w, v); x.stroke(); }
    const land = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h))); x.closePath(); x.fillStyle = '#f4d88a'; x.fill(); x.strokeStyle = INKC; x.lineWidth = 5; x.stroke(); };
    land([[0.08, 0.12], [0.28, 0.08], [0.32, 0.2], [0.26, 0.32], [0.22, 0.44], [0.18, 0.4], [0.12, 0.3], [0.06, 0.22]]);   // N America
    land([[0.24, 0.5], [0.3, 0.48], [0.34, 0.58], [0.3, 0.78], [0.27, 0.86], [0.25, 0.7], [0.22, 0.56]]);                  // S America
    land([[0.44, 0.12], [0.56, 0.1], [0.58, 0.22], [0.5, 0.26], [0.45, 0.22]]);                                              // Europe
    land([[0.45, 0.3], [0.56, 0.3], [0.6, 0.42], [0.56, 0.66], [0.52, 0.7], [0.48, 0.52], [0.43, 0.4]]);                     // Africa
    land([[0.58, 0.1], [0.86, 0.1], [0.9, 0.24], [0.8, 0.36], [0.72, 0.4], [0.64, 0.32], [0.58, 0.24]]);                     // Asia
    land([[0.8, 0.6], [0.9, 0.58], [0.92, 0.7], [0.84, 0.74], [0.79, 0.68]]);                                                // Australia
    x.setLineDash([22, 16]); x.strokeStyle = '#e0302a'; x.lineWidth = 12; x.beginPath(); const route = [[0.34, 0.4], [0.33, 0.62], [0.3, 0.9], [0.46, 0.78], [0.6, 0.72], [0.72, 0.6], [0.8, 0.46], [0.76, 0.44], [0.66, 0.56], [0.56, 0.74], [0.42, 0.62], [0.38, 0.42], [0.34, 0.4]];
    route.forEach(([a, b], i) => (i ? x.lineTo(a * w, b * h) : x.moveTo(a * w, b * h))); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#26303a'; x.save(); x.translate(0.785 * w, 0.46 * h); x.beginPath(); x.ellipse(0, 0, 50, 14, 0, 0, TAU); x.fill(); x.fillRect(-12, -30, 24, 22); x.restore();
    x.strokeStyle = INKC; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); });
  k.box(3.7, 1.95, 0.08, M.woodL, 0, 2.3, ZB + 0.06, { r: 0.04 }); const mapM = new T.MeshStandardMaterial({ map: mapT, roughness: 0.6 }); k.mesh(new T.PlaneGeometry(3.5, 1.75), mapM, 0, 2.3, ZB + 0.11, { ink: 'none', cast: false });
  // flags on poles at either side
  const flags = []; for (const [x, f] of [[-2.4, usFlag], [2.4, navyFlag]]) { k.cyl(0.04, 0.04, 3.0, M.brass, x, 1.5, ZB + 0.5, { seg: 10 }); k.sph(0.08, M.brass, x, 3.05, ZB + 0.5, { seg: 10 }); k.cyl(0.3, 0.3, 0.06, M.brass, x, 0.03, ZB + 0.5, { seg: 16 });
    const fc = flagCloth(T, f, 1.2, 0.8); fc.position.set(x, 2.55, ZB + 0.5); fc.rotation.y = x < 0 ? 0.2 : Math.PI - 0.2; root.add(fc); flags.push(fc); }
  // the podium with a gold star and the cluster of microphones
  const PZ = 0.15; k.box(0.9, 1.15, 0.55, M.wood, 0, 0.575, PZ, { r: 0.05 }); k.box(1.0, 0.06, 0.65, M.woodL, 0, 1.17, PZ - 0.02, { r: 0.02, rot: [0.18, 0, 0] });
  const sealT = canvasTex(T, 256, 256, (x) => { x.fillStyle = '#1f3f9a'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.strokeStyle = '#ffd23a'; x.lineWidth = 12; x.stroke(); x.fillStyle = '#ffd23a'; x.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, r2 = q % 2 ? 34 : 80; x.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2); } x.closePath(); x.fill(); });
  k.mesh(new T.CircleGeometry(0.24, 28), new T.MeshStandardMaterial({ map: sealT, roughness: 0.4 }), 0, 0.68, PZ + 0.285, { ink: 'none', cast: false });
  const mics = new T.Group(); mics.position.set(0, 1.18, PZ + 0.22); root.add(mics); const mk3 = makeKit(T, mics);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.28, g = mk3.group(Math.sin(a) * 0.12, 0, 0, 0, mics); g.rotation.set(-0.85 - (i % 2) * 0.12, a, 0); mk3.cyl(0.01, 0.01, 0.2, M.chrome, 0, 0.1, 0, { p: g, seg: 6 });
    mk3.cyl(0.045, 0.04, 0.12, i % 2 ? M.chrome : M.black, 0, 0.24, 0, { p: g, seg: 12 }); mk3.box(0.1, 0.04, 0.02, [M.red, M.blue, M.yellow, M.white, M.red][i], 0, 0.16, 0.04, { p: g, r: 0.005 }); }
  // chairs of the press in rows (seen in wides), a ceiling lamp row
  for (let i = 0; i < 3; i++) { k.box(0.8, 0.05, 0.25, M.grey, -2.6 + i * 2.6, HC - 0.03, 0.6, { r: 0.02 }); const p = glowPlane(T, k, 0.7, 0.2, M.lampW, -2.6 + i * 2.6, HC - 0.06, 0.6, skip); p.rotation.x = Math.PI / 2; }
  { const L = new T.PointLight('#fff4e0', 2.6, 8, 1.5); L.position.set(0, 2.4, 1.6); L.userData.k = 2.6; root.add(L); lamps.push(L); }
  const update = (t) => { flags.forEach((f, i) => f.userData.wave(t * 0.4, i * 2)); };
  return finish(T, R, 'pressRoom', update, { podium: V(0, 0, PZ - 0.55), photoL: V(-1.55, 0, 0.75), photoR: V(1.6, 0, 0.9), map: V(0, 2.3, ZB + 0.11), mics: V(0, 1.4, PZ + 0.25) }, {}); }
