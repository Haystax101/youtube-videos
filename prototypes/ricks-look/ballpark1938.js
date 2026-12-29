// READY: ballpark umpRoom creek baseball mudJar coachSpec umpSpec
// 1920s-30s baseball sets for the Ricks look (ep 043 "the biggest secret in baseball is mud", part A). No real team names
// or logos: the home team is the invented "PHILLY". Same kit as mojave1947.js: painted canvas textures with relief
// (kit.js paint), bevelled shapes with baked ink normals (interiors.js makeKit), MeshStandard materials (tone.js wraps
// them). 1 unit = 1 m, y up. Every update is a pure function of its arguments (frames render out of order).
//
//   import * as BP from '../../prototypes/ricks-look/ballpark1938.js';
// ---- SETS (Groups for X.addSet; userData { kind, indoor?, light?, sunDir?, lamps?, skipTone, fog, noClouds?, update(t, s), marks, cam }) ----
//   Set G.userData.cam = the page camera once (crowd cards turn to it and are culled near it).
//   BP.ballpark(T, o)  OUTDOOR (env 'day'): a bright 1930s ballpark. HOME PLATE at the origin; the pitcher's mound at
//     (0, 0.25, -18.4) (mound top y 0.25); 1B (19.4, 0, -19.4), 2B (0, 0, -38.8), 3B (-19.4, 0, -19.4). Fair territory is
//     toward -z. A dark-green wooden double-deck-look grandstand wraps behind home (radius 17..29 from home, angles
//     -122..122 deg measured from +z), packed with a hat-wearing card crowd, a roof with posts and pennants; a home dugout
//     on the 1B side (marks.dugout: the coach's spot in front of it, facing the field ... see marks.dugoutYaw); an
//     outfield fence (r 98) with invented ad boards, bleachers and a hand-turned scoreboard in centre field; rooftops and
//     a water tower beyond. o.modern = true: blue seats, a giant video scoreboard, four light towers, TV camera rigs.
//     update(t, s): flags and pennants wave; crowd: s.crowd = { cheer 0..1 (fraction cheering), hush 0..1 (fraction
//       with hands to their faces), stand 0..1 (how far they have stood up) } or fn(t) -> that object.
//     marks (set-local): home, mound (top centre, y 0.25), rubber, first, second, third, batter (right-handed batter's
//       feet, stands facing +x toward the plate, looks -z at the pitcher), catcher (crouch spot, faces -z), ump (behind
//       the catcher, faces -z), dugout (coach spot in front of the dugout), dugoutYaw (yaw to face out of the dugout at
//       the field), bench [3] (dugout bench seats, y = seat height), deck (on-deck circle), standFront (front-row crowd
//       centre behind home), camRigs [2] (modern only: tripod camera spots).
//     G.userData.dugoutAt(x, z) -> world-free set-local Vector3 for a spot in dugout-local coordinates (x along the
//       bench, z toward the field).
//   BP.umpRoom(T)   INDOOR (warm bulb + window light): the umpires' room under the stands: painted block walls, a sloping
//     ceiling of stand joists, a big table, a wooden crate of NEW white balls, shoe-polish tins, a tobacco pouch, a rag,
//     a spittoon, lockers with coats and caps, a mirror, a 1920 calendar, a bench, a hanging bulb, a high window.
//     marks: ump (stands behind the table facing +z), table (table-top centre), crate (crate centre top), polish, pouch,
//     dirtPail (a pail of field dirt on the table), row [5] (table-top spots in a row, left to right as seen from +z),
//     bench (seat centre), mirror.
//   BP.creek(T, o)  OUTDOOR (env 'day' or 'golden'): a sunny South Jersey creek: the water runs along x (z -2.4 .. -9,
//     surface y = WATER_Y), a glossy chocolate-brown mud bank on the near side sloping up to grass (z > 1), reeds,
//     cattails, willows and oaks, a far bank with trees, lily pads, a rowboat pulled up, dragonflies, sun glints.
//     o.today = true adds a NO TRESPASSING sign and thicker trees round the secret spot.
//     update(t, s): water ripples and glints, dragonflies, reeds sway.  G.userData.groundY(x, z) -> set-local ground
//     height (mud / grass; the creek bed under water).
//     marks: bank (YOU on the mud bank near the water, y on the ground), dig (the scoop spot at the water's edge, y on
//       the mud surface), wade (shallow water spot, y on the bed), boat, sign (o.today), path (grass behind).
// ---- PROPS ----
//   BP.baseball(T, o)  -> Group (origin at the ball centre, radius o.r default 0.05: a bit big so it reads in sticky
//     hands). userData.set({ mud 0..1 (shiny white -> dull cream, matte), wet 0..1 (dark wet mud smears on top),
//     stain 0..1 (tobacco / polish blotches + scratches), spin (rad, about the ball's x axis) }). userData.r.
//   BP.mudJar(T, { label = 'RUBBING MUD', fill = 1 }) -> Group (glass jar, origin at the base centre, 0.2 tall, label faces
//     +z). userData.set({ lid 0..1 (1 = screwed on; 0 = off and hidden), fill 0..1 }). userData.marks.top (mouth centre).
//   BP.mudTub(T, { label }) -> Group (modern white plastic tub, origin at base, 0.22 tall, label +z). userData.set({ lid 0..1 }).
//   BP.ballBag(T) (an umpire's ball bag; add to c.body at BP.BAG_AT), BP.bat(T) (origin at the knob, barrel along +y,
//   0.86 long), BP.polishTin(T, { open }) (black SHOE POLISH tin), BP.pouch(T) (tobacco pouch), BP.mudGlob(T) (a dark
//   glossy blob of mud for a hand / ball), BP.docBag(T) (a black doctor's bag), BP.stretcher (tug.js), BP.pennant(T, o),
//   BP.label / BP.inkShield (amazonia labelSprite / piano inkShield).
// ---- CAST (makeSticky specs) ----
//   BP.coachSpec() (YOU, Lena Blackburne: lanky, grey wool coach uniform with navy trim and a navy cap),
//   BP.umpSpec(i) (dark blue-black suit, cap, white collar; i varies face), BP.playerSpec(i) (even i: home PHILLY cream
//   uniform with navy trim; odd i: visitors' grey with red trim), BP.fanSpec(i) (1930s fans: fedoras / boaters),
//   BP.docSpec() (a team doctor in a white coat), BP.youngSpec() (young YOU, a boy in shirt and rolled trousers).
//   BP.uniform(T, c, { text, color }) paints jersey lettering (call once after makeSticky for players / coach).
//   BP.dressCoach(T, c) adds c.userData.look('uniform' | 'shirt'): 'shirt' = white shirtsleeves with braces and rolled
//     grey trousers (creek scenes), by MATERIAL SWAP; call it at the start of every act that shows the coach.
//   BP.BAG_AT: body-local spot for the ball bag on the right hip.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { labelSprite } from './amazonia.js';
import { inkShield } from './piano.js';
import { usFlag } from './triton1960.js';
import { stretcher } from './tug.js';
export const label = labelSprite;
export { inkShield, usFlag, stretcher };

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const cloneTex = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = T0.RepeatWrapping; c.repeat.set(rx, ry); return c; };
const glowC = new Map();
const GL = (T, c, i = 1.4) => { const k = c + i; if (!glowC.has(k)) glowC.set(k, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 })); return glowC.get(k); };

// ================================================================ TEXTURES ===========================================
function grassTex(T) { return cache(T, 'grass', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(7), base = '#4fae3a'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 60, [sh(base, 0.9), sh(base, 1.08), 'rgb(120,196,70)'], 0.06, 0.14, 20, 90);
  for (let i = 0; i < 5000; i++) { const u = r() * w, v = r() * h, l = 3 + r() * 6, a = -Math.PI / 2 + (r() - 0.5) * 0.9; x.strokeStyle = r() < 0.5 ? 'rgba(170,230,110,.28)' : 'rgba(30,90,30,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = r() < 0.5 ? '#c0c0c0' : '#404040'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); hx.stroke(); } }, { strength: 0.8 })); }
// mowing stripes for the whole field (one big canvas; u along x, v along z, 1 px = 0.4 m)
function stripeTex(T) { return cache(T, 'stripes', () => canvasTex(T, 512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 16; i += 2) { x.fillStyle = 'rgba(255,255,220,1)'; x.fillRect(0, i * h / 16, w, h / 16); } })); }
function dirtTex(T, base = '#c98a52', seed = 9) { return cache(T, 'dirt' + base, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 80, [sh(base, 0.86), sh(base, 1.1), sh(base, 0.94)], 0.08, 0.18, 14, 70);
  for (let i = 0; i < 2600; i++) { const u = r() * w, v = r() * h, s2 = 1 + r() * 2.5; x.fillStyle = r() < 0.5 ? 'rgba(255,230,190,.3)' : 'rgba(90,50,25,.25)'; x.fillRect(u, v, s2, s2); hx.fillStyle = r() < 0.5 ? '#d0d0d0' : '#303030'; hx.fillRect(u, v, s2, s2); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(120,70,35,.18)'; x.lineWidth = 2 + r() * 4; x.beginPath(); const u = r() * w, v = r() * h; x.moveTo(u, v); x.quadraticCurveTo(u + 20, v + 10, u + 40 + r() * 60, v + (r() - 0.5) * 20); x.stroke(); } }, { strength: 1.2 })); }
function woodTex(T, base = '#2f6a46', seed = 5, o = {}) { return cache(T, 'wood' + base + seed, () => K.paint(T, 256, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  const n = o.boards ?? 4; for (let i = 0; i <= n; i++) { const u = i * w / n; x.fillStyle = 'rgba(15,25,20,.45)'; x.fillRect(u - 2, 0, 4, h); hx.fillStyle = '#202020'; hx.fillRect(u - 3, 0, 6, h); }
  for (let i = 0; i < 50; i++) { const u = r() * w; x.strokeStyle = `rgba(${r() < 0.5 ? '10,20,10' : '255,250,220'},${0.05 + r() * 0.08})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + (r() - 0.5) * 16, h / 3, u + (r() - 0.5) * 16, h * 2 / 3, u + (r() - 0.5) * 8, h); x.stroke(); }
  for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,250,230,.08)'; x.fillRect(r() * w, r() * h, 6 + r() * 20, 2); } }, { strength: 0.9 })); }
function blockTex(T, base = '#efe6cf', low = '#3f7a5a') { return cache(T, 'block' + base + low, () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(4); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h);
  x.fillStyle = low; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, h * 0.62, w, 6);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const u = (i + (j % 2) * 0.5) * w / 4, v = j * h / 8; x.strokeStyle = 'rgba(60,50,40,.22)'; x.lineWidth = 3; x.strokeRect(u, v, w / 4, h / 8); hx.strokeStyle = '#3a3a3a'; hx.lineWidth = 5; hx.strokeRect(u, v, w / 4, h / 8); }
  K.blotch(x, w, h, r, 40, [sh(base, 0.9), sh(base, 1.05)], 0.05, 0.1, 20, 80); }, { strength: 0.9 })); }
function textTex(T, lines, o = {}) { return canvasTex(T, o.w ?? 1024, o.h ?? 256, (x, w, h) => { x.fillStyle = o.bg ?? '#f8f4e6'; x.fillRect(0, 0, w, h); if (o.border !== false) { const b = o.bw ?? 14; x.strokeStyle = o.ink ?? INK; x.lineWidth = b; x.strokeRect(b, b, w - 2 * b, h - 2 * b); }
  const L = Array.isArray(lines) ? lines : [lines], fs = o.fs ?? Math.min(h * 0.62 / L.length, 200); x.fillStyle = o.ink ?? INK; x.font = FONT(fs); x.textAlign = 'center'; x.textBaseline = 'middle';
  L.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * fs * 1.08, w * 0.9)); }); }
const ADS = [['ACE COLA', '#d8282a', '#ffffff'], ['HOT DOGS 10c', '#ffd23a', '#d8282a'], ['BUCK\'S SHAVE', '#1f4ab0', '#ffffff'], ['PEANUTS!', '#ffffff', '#2a7a3a'], ['GOLD TOP MILK', '#2a7a3a', '#ffd23a'], ['ZIPPO GUM', '#ff7a1a', '#17121c']];
function adTex(T, i) { const [txt, bg, fg] = ADS[i % ADS.length]; return cache(T, 'ad' + i, () => textTex(T, txt, { bg, ink: fg, w: 1024, h: 256, fs: 120, bw: 16 })); }

function mats(T) { T0 = T; return cache(T, 'm', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap || null, normalScale: NS, ...o });
  return {
    grass: X(grassTex(T), { roughness: 0.9 }), dirt: X(dirtTex(T), { roughness: 0.95 }), dirtD: X(dirtTex(T, '#b5743e', 11), { roughness: 0.95 }),
    standG: X(woodTex(T, '#2f6a46', 5), { roughness: 0.7 }), standGD: X(woodTex(T, '#245638', 6), { roughness: 0.75 }), standB: X(woodTex(T, '#2a5ab8', 7), { roughness: 0.55 }),
    fence: X(woodTex(T, '#2a7a4a', 8, { boards: 6 }), { roughness: 0.7 }), wood: X(woodTex(T, '#b98048', 9), { roughness: 0.7 }), woodD: X(woodTex(T, '#7a4a26', 10), { roughness: 0.75 }), woodL: X(woodTex(T, '#d8a868', 12), { roughness: 0.7 }),
    roof: S({ color: '#e8e2d2', roughness: 0.6 }), roofR: S({ color: '#c8402e', roughness: 0.55 }), white: S({ color: '#f6f4ee', roughness: 0.5 }), chalk: S({ color: '#fbfbf6', roughness: 0.8 }), cream: S({ color: '#f2e8d0', roughness: 0.6 }),
    red: S({ color: '#d8282a', roughness: 0.45 }), navy: S({ color: '#1f2f5a', roughness: 0.5 }), yellow: S({ color: '#ffc81c', roughness: 0.45 }), green: S({ color: '#2f8a4a', roughness: 0.5 }), blue: S({ color: '#1f4aa8', roughness: 0.45 }),
    steel: S({ color: '#aab4c0', roughness: 0.32, metalness: 0.6 }), chrome: S({ color: '#e4eaf0', roughness: 0.15, metalness: 0.85 }), dark: S({ color: '#2a2a32', roughness: 0.5 }), black: S({ color: '#1e1e24', roughness: 0.4 }),
    brick: X(K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#b4523a'; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); const r = K.rng(3); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const u = (i + (j % 2) * 0.5) * w / 8, v = j * h / 16; x.fillStyle = sh('#b4523a', 0.85 + r() * 0.3); x.fillRect(u + 2, v + 2, w / 8 - 4, h / 16 - 4); hx.strokeStyle = '#303030'; hx.lineWidth = 4; hx.strokeRect(u, v, w / 8, h / 16); } }, { strength: 0.9 }), { roughness: 0.85 }),
    bark: S({ color: '#6a4a32', roughness: 0.9 }), leaf: S({ color: '#4f9a3a', roughness: 0.85, flatShading: true }), leafD: S({ color: '#2f6a3a', roughness: 0.85, flatShading: true }), leafL: S({ color: '#8cc84a', roughness: 0.85, flatShading: true }), willow: S({ color: '#7cb84a', roughness: 0.85, side: T.DoubleSide }),
    reed: S({ color: '#6aa84a', roughness: 0.8, side: T.DoubleSide }), reedD: S({ color: '#4a8a3a', roughness: 0.8, side: T.DoubleSide }), cattail: S({ color: '#6a3a1e', roughness: 0.8 }),
    mud: S({ color: '#5a2e14', roughness: 0.14, metalness: 0.0 }), mudL: S({ color: '#6a4224', roughness: 0.3 }), glass: S({ color: '#e8f6f8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false }),
    tin: S({ color: '#c8ccd0', roughness: 0.3, metalness: 0.7 }), leather: S({ color: '#4a2a1a', roughness: 0.5 }), canvas: S({ color: '#d8c8a0', roughness: 0.85 }),
  }; }); }

// ================================================================ CROWD CARDS =======================================
// atlas 8 variants x 3 rows (0 sitting / clapping, 1 cheering: hats and arms up, 2 hushed: hands to the mouth); cell 128 x 256
const CROWD30 = [
  { body: '#3a3a48', hat: 'fedora', hatC: '#5a5a66', tie: '#c8202c' }, { body: '#6a4a3a', hat: 'boater', tie: '#1f3f8a' }, { body: '#f2f0ea', hat: 'flatcap', hatC: '#8a7a5a', tie: '#2a7a3a', shirt: true },
  { body: '#5a7ad8', hat: 'cloche', hatC: '#d8282a', dress: true }, { body: '#2a3a5a', hat: 'fedora', hatC: '#8a6a4a', tie: '#ffd23a' }, { body: '#f6e8c8', hat: 'boater', tie: '#c8202c', shirt: true },
  { body: '#d8402e', hat: 'cloche', hatC: '#2a3a6a', dress: true }, { body: '#4a4a3a', hat: 'flatcap', hatC: '#3a3a44', tie: '#f6f2ea' }];
const CROWDMOD = [
  { body: '#1f4ab0', hat: 'cap', hatC: '#1f2f5a' }, { body: '#d8282a', hat: 'none', hair: '#3a2416' }, { body: '#f6f6f2', hat: 'cap', hatC: '#d8282a' }, { body: '#ffd23a', hat: 'none', hair: '#8a4a22', dress: true },
  { body: '#2a8a4a', hat: 'cap', hatC: '#1f2f5a' }, { body: '#f6f6f2', hat: 'none', hair: '#1a1214' }, { body: '#ff7a9a', hat: 'cap', hatC: '#ffffff', dress: true }, { body: '#3a3a48', hat: 'cap', hatC: '#d8282a' }];
function crowdAtlas(T, modern) { return cache(T, 'crowd38' + (modern ? 'm' : ''), () => canvasTex(T, 1024, 768, (x) => { x.lineJoin = 'round'; x.lineCap = 'round'; const VAR = modern ? CROWDMOD : CROWD30;
  for (let v = 0; v < 8; v++) for (let row = 0; row < 3; row++) { const Sv = VAR[v]; x.save(); x.translate(v * 128, row * 256);
    const limb = (pts) => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = '#a28a96'; x.lineWidth = 6; x.stroke(); };
    const up = row === 1, hush = row === 2;
    limb([[54, 244], [56, 180]]); limb([[74, 244], [72, 180]]);
    if (Sv.dress) { x.beginPath(); x.moveTo(36, 150); x.lineTo(92, 150); x.lineTo(102, 214); x.lineTo(26, 214); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (!Sv.dress && !modern) { x.fillStyle = Sv.shirt ? '#f6f2ea' : '#ffffff'; x.beginPath(); x.moveTo(50, 100); x.lineTo(64, 132); x.lineTo(78, 100); x.closePath(); x.fill(); x.fillStyle = Sv.tie; x.fillRect(60, 104, 8, 26); }
    if (modern && !Sv.dress) { x.fillStyle = 'rgba(255,255,255,.9)'; x.font = FONT(28); x.textAlign = 'center'; x.fillText(String(10 + v * 3), 64, 160); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    if (up) { limb([[40, 118], [26, 80], [22, 46]]); limb([[88, 118], [104, 80], [108, 46]]); }
    else if (hush) { limb([[42, 120], [40, 140], [56, 104]]); limb([[86, 120], [90, 140], [72, 106]]); }
    else { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 120], [84, 160], [68, 168]]); }
    // head
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (Sv.hair && Sv.hat === 'none') { x.fillStyle = Sv.hair; x.beginPath(); x.ellipse(64, 66, 34, 16, 0, Math.PI, 0); x.fill(); x.stroke(); }
    x.fillStyle = INK; const ey = hush ? 82 : 86; for (const s2 of [-1, 1]) { x.beginPath(); x.ellipse(64 + s2 * 12, ey, hush ? 5.5 : 4.5, hush ? 7.5 : 6, 0, 0, TAU); x.fill(); }
    x.lineWidth = 4; x.beginPath(); if (up) { x.ellipse(64, 103, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else if (!hush) { x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); }
    if (hush) { x.fillStyle = '#efe6ee'; x.beginPath(); x.ellipse(64, 104, 18, 10, 0, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }   // hands at the mouth
    if (v % 4 === 1 && !Sv.dress) { x.fillStyle = '#3a2a22'; x.beginPath(); x.ellipse(64, 97, 13, 4, 0, 0, TAU); x.fill(); }
    // hats (held up in the cheering row for the men)
    x.lineWidth = 5; x.strokeStyle = INK; const hy = up && !Sv.dress && Sv.hat !== 'cap' ? -34 : 0, hx = up && !Sv.dress && Sv.hat !== 'cap' ? 40 : 0;
    x.save(); x.translate(hx, hy);
    if (Sv.hat === 'fedora') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 60, 42, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, 60); x.lineTo(44, 36); x.quadraticCurveTo(64, 28, 84, 36); x.lineTo(88, 60); x.closePath(); x.fill(); x.stroke(); x.fillStyle = INK; x.fillRect(42, 50, 44, 7); }
    if (Sv.hat === 'boater') { x.fillStyle = '#e8c878'; x.fillRect(24, 56, 80, 9); x.strokeRect(24, 56, 80, 9); x.fillRect(40, 38, 48, 20); x.strokeRect(40, 38, 48, 20); x.fillStyle = Sv.tie; x.fillRect(40, 48, 48, 7); }
    if (Sv.hat === 'flatcap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(60, 58, 38, 18, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(78, 62, 26, 7, 0, 0, TAU); x.fill(); x.stroke(); }
    if (Sv.hat === 'cloche') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 66, 40, 34, 0, Math.PI, 0); x.lineTo(104, 72); x.lineTo(24, 72); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffffff'; x.fillRect(28, 60, 72, 6); }
    if (Sv.hat === 'cap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 62, 36, 26, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 64, 26, 6, 0, 0, TAU); x.fill(); x.stroke(); }
    x.restore();
    if (up && !Sv.dress && Sv.hat !== 'cap') { x.fillStyle = 'rgba(0,0,0,0)'; }
    x.restore(); } })); }
export function crowdCards(T, list, o = {}) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T, o.modern), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, 2.0 - aCell.y)) * vec2(0.125, 0.33333);'); };
  m.customProgramCacheKey = () => 'crowd1938' + (o.modern ? 'm' : '');
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), Sc = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, q = {}) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, -40);
    const cheer = q.cheer ?? 0.15, hush = q.hush ?? 0, stand = q.stand ?? 0;
    list.forEach((p, i) => { const row = p.c < hush ? 2 : p.c < hush + cheer * (1 - hush) ? 1 : 0, up = row === 1;
      const j = up ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 : Math.sin(t * 1.4 * p.f + p.ph) * 0.012;
      const st = p.sit ? clamp(stand * 1.3 - p.c * 0.3) : 1, sink = p.sit ? -0.5 * (1 - st) : 0;
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z); E.set(0, yaw, Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * (up ? 1 : 0))); Q.setFromEuler(E);
      P.set(p.x, p.y + j + sink, p.z); const s = dc < 3.5 ? 1e-4 : p.s; Sc.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, Sc); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, row); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  mesh.userData.update(0, null, {}); return mesh; }

// ================================================================ SMALL PIECES ======================================
// a waving pennant (triangle, hoist at x 0, fly toward +x); userData.update(t)
export function pennant(T, o = {}) { const w = o.w ?? 1.6, h = o.h ?? 0.6, g = new T.BufferGeometry(), NX = 8, pos = [], idx = [], uv = [];
  for (let i = 0; i <= NX; i++) { const u = i / NX, hh = h * (1 - u) / 2; pos.push(u * w, hh, 0, u * w, -hh, 0); uv.push(u, 1, u, 0); if (i < NX) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tex = o.text ? canvasTex(T, 512, 192, (x, W, H) => { x.fillStyle = o.color ?? '#d8282a'; x.fillRect(0, 0, W, H); x.fillStyle = o.ink ?? '#ffffff'; x.font = FONT(80); x.textBaseline = 'middle'; x.fillText(o.text, 40, H / 2, W * 0.6); }) : null;
  const m = new T.Mesh(g, S({ color: tex ? '#ffffff' : (o.color ?? '#d8282a'), map: tex, side: T.DoubleSide, roughness: 0.8 })); m.userData.keep = true; m.userData.noCheck = true; m.castShadow = false;
  const p0 = pos.slice(), ph = o.ph ?? 0;
  m.userData.update = (t) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = p0[i * 3], u = x0 / w; p.setZ(i, Math.sin(u * 5 - t * (o.speed ?? 6) + ph) * 0.16 * u * w * 0.5); p.setY(i, p0[i * 3 + 1] - 0.05 * u * u * w); } p.needsUpdate = true; g.computeVertexNormals(); };
  m.userData.update(0); return m; }
function treeBlob(T, k, x, y, z, s, r, M, o = {}) { const g = k.group(x, y, z, r() * TAU); const lv = [M.leaf, M.leafD, M.leafL];
  k.cyl(0.12 * s, 0.2 * s, 2.6 * s, M.bark, 0, 1.3 * s, 0, { p: g, seg: 8 });
  for (let i = 0; i < (o.n ?? 7); i++) { const a = r() * TAU, d = (0.4 + r() * 0.9) * s, rr = (0.8 + r() * 0.7) * s; k.mesh(new T.IcosahedronGeometry(rr, 1), lv[i % 3], Math.cos(a) * d, (2.6 + r() * 1.4) * s, Math.sin(a) * d, { p: g, ink: 'none', cast: !!o.cast }); }
  if (o.willow) for (let i = 0; i < 26; i++) { const a = r() * TAU, d = (1.1 + r() * 0.6) * s, L = (1.6 + r() * 1.2) * s; k.box(0.12 * s, L, 0.03, M.willow, Math.cos(a) * d, (3.2 * s) - L / 2, Math.sin(a) * d, { p: g, r: 0, ink: 'none', cast: false, rot: [0, -a, 0] }); }
  return g; }

// ================================================================ BALLPARK ===========================================
const STAND = { R0: 17, D: 0.85, N: 14, Y0: 1.5, DY: 0.45, A0: -122, A1: 122 };
export function ballpark(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'ballpark38'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 38), skip = [], upd = [], modern = !!o.modern;
  const D2R = Math.PI / 180, at = (th, rad, y = 0) => V(Math.sin(th * D2R) * rad, y, Math.cos(th * D2R) * rad);
  // ---- the field ----
  { const gt = grassTex(T), m = S({ map: cloneTex(gt.map, 90, 90), normalMap: cloneTex(gt.normalMap, 90, 90), normalScale: new T.Vector2(0.4, 0.4), roughness: 0.9 });
    let fg = new T.PlaneGeometry(600, 600); const HL = o.hole;   // o.hole { x0, x1, z0, z1 }: no ground there (another set fills it)
    if (HL) { const sh = new T.Shape([[-300, -300], [300, -300], [300, 300], [-300, 300]].map(([a, b]) => new T.Vector2(a, b))); sh.holes.push(new T.Path([[HL.x0, -HL.z1], [HL.x0, -HL.z0], [HL.x1, -HL.z0], [HL.x1, -HL.z1]].map(([a, b]) => new T.Vector2(a, b))));
      fg = new T.ShapeGeometry(sh); const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 600 + 0.5, uv.getY(i) / 600 + 0.5); }
    const f = k.mesh(fg, m, 0, 0, 0, { ink: 'none', rot: [-Math.PI / 2, 0, 0], cast: false, keep: true }); f.userData.inkClass = 'silhouette'; f.userData.noCheck = true;
    // mowing stripes (a translucent multiply-ish overlay)
    const st = new T.Mesh(new T.PlaneGeometry(200, 200, o.hole ? 100 : 1, o.hole ? 100 : 1), new T.MeshBasicMaterial({ map: stripeTex(T), color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false }));
    st.rotation.x = -Math.PI / 2; st.rotation.z = Math.PI / 4; st.position.set(0, 0.004, -60); hidden(st); root.add(st); skip.push(st);
    if (HL) { st.updateMatrixWorld(true); const g = st.geometry, ix = [...g.index.array], P3 = g.attributes.position, q = new T.Vector3(), out = []; for (let i = 0; i < ix.length; i += 3) { q.set(0, 0, 0); for (let j = 0; j < 3; j++) q.add(new T.Vector3().fromBufferAttribute(P3, ix[i + j])); q.divideScalar(3).applyMatrix4(st.matrixWorld); if (q.x < HL.x0 - 1 || q.x > HL.x1 + 1 || q.z < HL.z0 - 1 || q.z > HL.z1 + 1) out.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(out); } }
  const flat = (shape, mat, y, o2 = {}) => { const g = new T.ShapeGeometry(shape, 48); g.rotateX(-Math.PI / 2); const dt = mat.map ? null : null; const m = k.mesh(g, mat, 0, y, 0, { ink: 'none', cast: false, ...o2 }); m.userData.noCheck = true;
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 6, uv.getY(i) / 6); return m; };
  { // infield dirt: home -> along both foul lines -> an arc round the mound (r 29) behind second
    const s = new T.Shape(), MC = 18.4, R = 29, a0 = Math.atan2(27.5 - MC, 27.5); s.moveTo(0, -2.5); s.lineTo(2.5, 0); s.lineTo(27.5, 27.5);
    s.absarc(0, MC, R, a0, Math.PI - a0, false); s.lineTo(-2.5, 0); s.closePath(); flat(s, M.dirt, 0.012);
    const gq = new T.Shape(); gq.moveTo(0, 3.3); gq.lineTo(16.1, 19.4); gq.lineTo(0, 35.5); gq.lineTo(-16.1, 19.4); gq.closePath(); flat(gq, M.grass, 0.02);
    const hc = new T.Shape(); hc.absarc(0, 0, 4.2, 0, TAU, false); flat(hc, M.dirt, 0.026);
    // the mound: a low dome
    k.lathe([[0, 0.27], [0.6, 0.26], [1.6, 0.18], [2.4, 0.07], [2.8, 0.0], [0, 0.0]].reverse(), M.dirt, 0, 0.0, -18.4, { seg: 40, ink: 'none', cast: false }).userData.noCheck = true;
    k.box(0.61, 0.03, 0.15, M.chalk, 0, 0.27, -18.1, { r: 0.005, ink: 'none', cast: false });
    // bases, home plate, chalk lines, batter's boxes, on-deck circles
    for (const [x, z] of [[19.4, -19.4], [0, -38.8], [-19.4, -19.4]]) k.box(0.4, 0.09, 0.4, M.white, x, 0.05, z, { r: 0.02, rot: [0, Math.PI / 4, 0] });
    { const hp = new T.Shape(); hp.moveTo(-0.22, -0.22); hp.lineTo(0.22, -0.22); hp.lineTo(0.22, 0.0); hp.lineTo(0, 0.22); hp.lineTo(-0.22, 0); hp.closePath(); const g = new T.ExtrudeGeometry(hp, { depth: 0.03, bevelEnabled: false }); g.rotateX(Math.PI / 2); k.mesh(g, M.white, 0, 0.06, 0, { ink: 'none', cast: false }); }
    for (const sd of [-1, 1]) { const L = 105, d = V(sd * Math.SQRT1_2, 0, -Math.SQRT1_2); const c = d.clone().multiplyScalar(L / 2); k.box(0.09, 0.012, L, M.chalk, c.x, 0.034, c.z, { r: 0, ink: 'none', cast: false, rot: [0, -sd * Math.PI / 4 + 0, 0] }); }
    for (const sd of [-1, 1]) { const cx = sd * 0.95; for (const [w, d2, x, z] of [[1.22, 0.06, cx, -0.9], [1.22, 0.06, cx, 0.9], [0.06, 1.86, cx - 0.61, 0], [0.06, 1.86, cx + 0.61, 0]]) k.box(w, 0.012, d2, M.chalk, x, 0.036, z, { r: 0, ink: 'none', cast: false }); }
    for (const sd of [-1, 1]) { const g = new T.RingGeometry(0.72, 0.8, 32); g.rotateX(-Math.PI / 2); k.mesh(g, M.chalk, sd * 9, 0.03, 6.5, { ink: 'none', cast: false }).userData.noCheck = true; }
    // the warning track
    const wt = new T.Shape(); wt.absarc(0, 0, 98, Math.PI / 4 - 0.02, Math.PI * 3 / 4 + 0.02, false); wt.absarc(0, 0, 93, Math.PI * 3 / 4 + 0.02, Math.PI / 4 - 0.02, true); flat(wt, M.dirtD, 0.01); }
  // ---- the grandstand behind home: segments of a stepped extruded profile round home ----
  const standM = modern ? M.standB : M.standG, RE = STAND.R0 + STAND.N * STAND.D, YTOP = STAND.Y0 + (STAND.N - 1) * STAND.DY;
  { const prof = new T.Shape(); prof.moveTo(STAND.R0, 0); for (let i = 0; i < STAND.N; i++) { const y = STAND.Y0 + i * STAND.DY; prof.lineTo(STAND.R0 + i * STAND.D, y); prof.lineTo(STAND.R0 + (i + 1) * STAND.D, y); }
    prof.lineTo(RE, YTOP + 1.6); prof.lineTo(RE + 0.4, YTOP + 1.6); prof.lineTo(RE + 0.4, 0); prof.closePath();
    const dA = 6, nSeg = Math.round((STAND.A1 - STAND.A0) / dA);
    for (let i = 0; i < nSeg; i++) { const th = STAND.A0 + (i + 0.5) * dA, wid = 2 * (RE + 0.5) * Math.sin(dA * D2R / 2) + 0.05;
      const g = new T.ExtrudeGeometry(prof, { depth: wid, bevelEnabled: false }); g.translate(0, 0, -wid / 2);
      const m = k.mesh(g, standM, 0, 0, 0, { rot: [0, th * D2R - Math.PI / 2, 0], ink: 'box' }); m.userData.inkClass = 'silhouette'; const uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) / 2, uv.getY(q) / 2);
      // front wall ad panels (every other segment) and a white rail along the front
      const fp = at(th, STAND.R0 - 0.02, 0.75); if (i % 2 === 0) { const pm = k.mesh(new T.PlaneGeometry(wid * 1.9, 0.9), S({ map: adTex(T, (i / 2) % ADS.length), roughness: 0.6 }), fp.x, 0.78, fp.z, { ink: 'none', rot: [0, th * D2R + Math.PI, 0], cast: false }); pm.userData.noCheck = true; }
      const rp = at(th, STAND.R0 + 0.1, STAND.Y0 + 0.5); k.box(wid, 0.06, 0.06, M.white, rp.x, rp.y, rp.z, { r: 0, rot: [0, th * D2R, 0], cast: false });
      // roof posts and the roof slab
      const pr = STAND.R0 + 6 * STAND.D, py = STAND.Y0 + 6 * STAND.DY;
      if (i % 2 === 0) { const pp = at(th, pr, 0); k.cyl(0.1, 0.12, YTOP + 3.6 - py, M.white, pp.x, py + (YTOP + 3.6 - py) / 2, pp.z, { seg: 8 }); }
      const rc = at(th, (pr + RE) / 2 + 0.3, YTOP + 3.6); k.box(wid + 0.02, 0.22, RE - pr + 1.6, modern ? M.white : M.roofR, rc.x, rc.y, rc.z, { r: 0, rot: [-0.08, th * D2R, 0], cls: 'silhouette' });
      const fa = at(th, pr - 0.5, YTOP + 3.35); k.box(wid + 0.02, 0.5, 0.08, M.white, fa.x, fa.y, fa.z, { r: 0, rot: [0, th * D2R, 0], cast: false });
      if (i % 3 === 1) { const pp = at(th, RE - 1.2, YTOP + 3.7); k.cyl(0.03, 0.03, 2.4, M.white, pp.x, pp.y + 1.2, pp.z, { seg: 6, cast: false });
        const pn = pennant(T, { color: ['#d8282a', '#ffd23a', '#1f4ab0', '#ffffff'][i % 4], w: 1.4, h: 0.55, ph: i * 0.7 }); pn.position.set(pp.x, pp.y + 2.3, pp.z); pn.rotation.y = th * D2R + 0.6; root.add(pn); upd.push((t) => pn.userData.update(t)); } }
    // the end walls of the stand (stepped profile, closed)
    for (const th of [STAND.A0, STAND.A1]) { const g = new T.ExtrudeGeometry(prof, { depth: 0.3, bevelEnabled: false }); g.translate(0, 0, -0.15); k.mesh(g, M.standGD, 0, 0, 0, { rot: [0, th * D2R - Math.PI / 2, 0] }); }
    // a big flag over home on the roof
    { const pp = at(0, RE + 0.2, YTOP + 3.8); k.cyl(0.06, 0.08, 6, M.white, pp.x, pp.y + 3, pp.z, { seg: 8 }); const f = usFlag(T, { w: 2.6, h: 1.4 }); f.position.set(pp.x, pp.y + 5.8, pp.z); f.rotation.y = Math.PI / 2 + 0.4; root.add(f); upd.push((t) => f.userData.update(t)); } }
  // ---- the home dugout on the first-base side (group: local +z faces the field, x along the bench) ----
  const DG = { x: 14.2, z: -1.6, yaw: -135 * D2R };
  const dug = k.group(DG.x, 0, DG.z, DG.yaw);   // local +z toward the field
  { const g = dug, W = 7.5; k.box(W, 0.12, 2.6, S({ color: '#a8a090', roughness: 0.9 }), 0, 0.06, -0.3, { p: g, r: 0, cast: false });
    k.box(W + 0.3, 2.7, 0.25, M.standGD, 0, 1.35, -1.7, { p: g, r: 0.02 }); for (const sd of [-1, 1]) k.box(0.25, 2.7, 2.8, M.standGD, sd * (W / 2 + 0.05), 1.35, -0.3, { p: g, r: 0.02 });
    k.box(W + 0.5, 0.18, 3.0, modern ? M.white : M.standG, 0, 2.75, -0.25, { p: g, r: 0.02 }); k.box(W + 0.5, 0.3, 0.1, M.white, 0, 2.6, 1.22, { p: g, r: 0.01, cast: false });
    k.box(W, 0.9, 0.16, M.standG, 0, 0.45, 1.05, { p: g, r: 0.02 }); k.box(W, 0.08, 0.3, M.white, 0, 0.93, 1.05, { p: g, r: 0.01 });
    const sign = k.mesh(new T.PlaneGeometry(2.6, 0.5), S({ map: textTex(T, 'PHILLY', { bg: '#1f2f5a', ink: '#ffffff', w: 1024, h: 200, fs: 150, bw: 12 }), roughness: 0.5 }), 0, 2.6, 1.28, { p: g, ink: 'none' }); sign.userData.noCheck = true;
    k.box(W - 0.6, 0.08, 0.5, M.woodL, 0, 0.5, -1.25, { p: g, r: 0.01 }); for (const x of [-3, -1, 1, 3]) k.box(0.08, 0.46, 0.4, M.woodD, x, 0.25, -1.25, { p: g, r: 0.01 });
    // bat rack with bats, a water bucket and dipper, a ball bag, gloves on the bench
    for (let i = 0; i < 7; i++) { const b = bat(T); b.position.set(-3.4 + i * 0.16, 0.12, -1.48); b.rotation.set(-0.08, 0, (i - 3) * 0.02); keepAll(b); noChk(b); g.add(b); }
    k.box(1.3, 0.08, 0.12, M.woodD, -2.9, 0.95, -1.5, { p: g, r: 0.01 });
    k.cyl(0.17, 0.14, 0.32, M.woodD, 3.2, 0.16, -0.9, { p: g, seg: 14 }); k.cyl(0.155, 0.155, 0.02, S({ color: '#4a9ad8', roughness: 0.1 }), 3.2, 0.31, -0.9, { p: g, seg: 14, ink: 'none' });
    for (const [x, c] of [[1.6, '#8a4a22'], [2.2, '#6a3a1a']]) { const gv = k.sph(0.11, S({ color: c, roughness: 0.6 }), x, 0.6, -1.2, { p: g }); gv.scale.set(1, 0.55, 1.1); } }
  const dugoutAt = (x, z) => dug.localToWorld(V(x, 0, z)).sub(root.position);
  // ---- the outfield fence, bleachers, scoreboard ----
  { const RF = 98, H = 3.2, dA = 3; for (let th = 135; th < 225; th += dA) { const c = at(th + dA / 2, RF + 0.2, H / 2), wid = 2 * RF * Math.sin(dA * D2R / 2) + 0.06; k.box(wid, H, 0.3, M.fence, c.x, c.y, c.z, { r: 0, rot: [0, (th + dA / 2) * D2R, 0], cls: 'silhouette', uv: 2 });
      if (Math.round((th - 135) / dA) % 2 === 0) { const pc = at(th + dA / 2, RF - 0.01, 1.7); const pm = k.mesh(new T.PlaneGeometry(wid * 0.95, 1.2), S({ map: adTex(T, Math.round(th / dA) % ADS.length), roughness: 0.6 }), pc.x, pc.y, pc.z, { ink: 'none', rot: [0, (th + dA / 2) * D2R + Math.PI, 0], cast: false }); pm.userData.noCheck = true; } }
    for (const th of [135, 225]) { const p = at(th, RF - 0.3, 0); k.cyl(0.14, 0.16, 16, M.yellow, p.x, 8, p.z, { seg: 10 }); }
    // bleachers behind the fence
    const bp = new T.Shape(); bp.moveTo(0, 0); for (let i = 0; i < 9; i++) { bp.lineTo(i * 0.8, 3.4 + i * 0.45); bp.lineTo((i + 1) * 0.8, 3.4 + i * 0.45); } bp.lineTo(7.6, 0); bp.closePath();
    for (let th = 138; th < 222; th += 6) { if (Math.abs(th + 3 - 180) < 12) continue; const wid = 2 * 106 * Math.sin(3 * D2R) + 0.05, g = new T.ExtrudeGeometry(bp, { depth: wid, bevelEnabled: false }); g.translate(RF + 0.6, 0, -wid / 2); k.mesh(g, M.standGD, 0, 0, 0, { rot: [0, (th + 3) * D2R - Math.PI / 2, 0] }); }
    // the scoreboard in centre field
    if (!modern) { const c = at(180, RF + 3, 0), g = k.group(c.x, 0, c.z, 0); k.box(18, 9, 0.6, M.fence, 0, 7.5, 0, { p: g, r: 0.02, cls: 'silhouette' }); for (const sd of [-1, 1]) k.box(0.5, 12, 0.5, M.standGD, sd * 8.5, 6, -0.4, { p: g, r: 0.02 });
      const sb = canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#245a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f6f2e6'; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#f6f2e6'; x.font = FONT(44); x.textAlign = 'center';
        for (let i = 1; i <= 9; i++) x.fillText(String(i), 240 + i * 72, 90); x.fillText('R', 960, 90); x.textAlign = 'left'; x.fillText('VISITORS', 40, 190); x.fillText('PHILLY', 40, 300);
        const sc = [[0, 1, 0, 0, 2, 0, 0], [1, 0, 0, 3, 0, 1, 0]]; x.textAlign = 'center'; sc.forEach((row, j) => row.forEach((v, i) => { x.fillStyle = '#1a2a22'; x.fillRect(240 + (i + 1) * 72 - 28, 150 + j * 110, 56, 62); x.fillStyle = '#ffffff'; x.fillText(String(v), 240 + (i + 1) * 72, 196 + j * 110); }));
        x.fillStyle = '#ffd23a'; x.fillText('3', 960, 196); x.fillText('5', 960, 306); x.fillStyle = '#f6f2e6'; x.font = FONT(40); x.fillText('BALL  STRIKE  OUT', w / 2, 440); });
      k.mesh(new T.PlaneGeometry(16.4, 8.2), S({ map: sb, roughness: 0.6 }), 0, 7.5, 0.31, { p: g, ink: 'none' }).userData.noCheck = true;
      const ck = k.group(0, 13.2, 0.3, 0, g); k.cyl(1.5, 1.5, 0.3, M.white, 0, 0, 0, { p: ck, rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(1.3, 1.3, 0.32, M.cream, 0, 0, 0.02, { p: ck, rot: [Math.PI / 2, 0, 0], seg: 28, ink: 'none' });
      const f = usFlag(T, { w: 2.4, h: 1.3 }); k.cyl(0.05, 0.06, 5, M.white, 6.5, 13.5, 0, { p: g, seg: 8 }); f.position.copy(g.localToWorld(V(6.5, 15.8, 0))); f.rotation.y = 0.6; root.add(f); upd.push((t) => f.userData.update(t)); }
    else { const c = at(180, RF + 6, 0), g = k.group(c.x, 0, c.z, 0); k.box(34, 16, 1.2, M.black, 0, 14, 0, { p: g, r: 0.05, cls: 'silhouette' }); for (const sd of [-1, 1]) k.box(1.2, 8, 1.2, M.steel, sd * 12, 4, -0.5, { p: g, r: 0.02 });
      const vb = canvasTex(T, 1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a2a6a'); gr.addColorStop(1, '#1a5ad8'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = FONT(110); x.textAlign = 'center'; x.fillText('PITCH  98 MPH', w / 2, 170); x.font = FONT(64); x.fillStyle = '#ffd23a'; x.fillText('SPIN 2450 RPM', w / 2, 290); x.fillStyle = '#ffffff'; x.fillText('PHILLY 3  -  VISITORS 2', w / 2, 420); });
      const scr = k.mesh(new T.PlaneGeometry(32, 14), new T.MeshStandardMaterial({ map: vb, emissive: '#ffffff', emissiveMap: vb, emissiveIntensity: 0.9, roughness: 0.4 }), 0, 14, 0.62, { p: g, ink: 'none' }); scr.userData.noCheck = true; skip.push(scr); } }
  // ---- light towers and TV camera rigs (modern) ----
  const camRigs = [];
  if (modern) { for (const th of [-70, 70, 150, 210]) { const rad = th > 100 ? 104 : RE + 4, p = at(th, rad, 0), g = k.group(p.x, 0, p.z, th * D2R + Math.PI), Ht = 42;
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.16, 0.25, Ht, M.steel, dx * 0.9, Ht / 2, dz * 0.9, { p: g, seg: 6 });
      k.box(9, 4.2, 0.5, M.dark, 0, Ht + 2, 0, { p: g, r: 0.05 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) k.cyl(0.42, 0.42, 0.3, GL(T, '#fff8e8', 1.6), -3.85 + j * 1.1, Ht + 0.6 + i * 1.0, 0.3, { p: g, seg: 12, rot: [Math.PI / 2, 0, 0], ink: 'none', cast: false }); }
    for (const [x, z, ry] of [[-6.5, 9, 0.5], [16.5, 2.5, -0.9]]) { const rg = cameraRig(T); rg.position.set(x, 0, z); rg.rotation.y = Math.PI + ry; keepAll(rg); noChk(rg); root.add(rg); camRigs.push(V(x, 0, z)); } }
  // ---- beyond the park: rooftops, a water tower, trees ----
  { for (let i = 0; i < 26; i++) { const th = 112 + r() * 136, rad = 150 + r() * 90, p = at(th, rad, 0), w = 14 + r() * 22, h = 8 + r() * 22; k.box(w, h, w * 0.7, i % 3 ? M.brick : M.cream, p.x, h / 2, p.z, { r: 0, rot: [0, th * D2R, 0], uv: 6 }); }
    const wtp = at(205, 140, 0); for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.cyl(0.18, 0.18, 22, M.woodD, wtp.x + dx, 11, wtp.z + dz, { seg: 6 });
    k.cyl(4, 4, 6, M.woodL, wtp.x, 25, wtp.z, { seg: 18 }); k.cyl(0.3, 4.4, 2.6, M.roofR, wtp.x, 29.3, wtp.z, { seg: 18 });
    for (let i = 0; i < 30; i++) { const th = 100 + r() * 160, p = at(th, 120 + r() * 30, 0); treeBlob(T, k, p.x, 0, p.z, 2.2 + r() * 1.5, r, M, { n: 5 }); } }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // overlap QA: the diagonal dugout walls merge into meshes whose boxes swallow people standing in front of the dugout
  { const sp = []; for (let x = -4; x <= 4; x += 1) for (const z of [1.6, 2.4, 3.2, 4.0]) for (const y of [0.4, 0.9, 1.4]) sp.push(dugoutAt(x, z).setY(y)); qaFree(T, root, sp); }
  // ---- crowd cards: the grandstand rows, the bleachers ----
  const list = [];
  for (let i = 0; i < STAND.N; i++) { const rad = STAND.R0 + (i + 0.55) * STAND.D, y = STAND.Y0 + i * STAND.DY - 0.2, step = 0.78 / rad / D2R;
    for (let th = STAND.A0 + 1; th < STAND.A1 - 1; th += step) { if (r() > 0.9) continue; const p = at(th + (r() - 0.5) * step * 0.3, rad + (r() - 0.5) * 0.1, y); list.push({ x: p.x, y, z: p.z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.92 + r() * 0.12, flip: r() < 0.5, sit: true }); } }
  for (let i = 0; i < 9; i++) { const rad = 98.6 + (i + 0.55) * 0.8, y = 3.4 + i * 0.45 - 0.2; for (let th = 139; th < 221; th += 0.9 / rad / D2R) { if (Math.abs(th - 180) < 9 || r() > 0.7) continue; const p = at(th, rad, y); list.push({ x: p.x, y, z: p.z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 1, flip: r() < 0.5, sit: true }); } }
  const CROWD = crowdCards(T, list, { modern }); root.add(CROWD); skip.push(CROWD);
  const marks = { home: V(0, 0, 0), mound: V(0, 0.25, -18.4), rubber: V(0, 0.27, -18.1), first: V(19.4, 0, -19.4), second: V(0, 0, -38.8), third: V(-19.4, 0, -19.4),
    batter: V(-0.95, 0.03, 0.05), catcher: V(0, 0.03, 1.15), ump: V(0.15, 0.03, 2.05), dugout: dugoutAt(0.4, 2.3), dugoutYaw: DG.yaw, bench: [-2.2, 0, 2.2].map(x => dugoutAt(x, -1.25).setY(0.54)),
    deck: V(9, 0.03, 6.5), standFront: V(0, STAND.Y0, STAND.R0 + 0.5), camRigs };
  root.userData = { kind: 'ballpark38', skipTone: skip, fog: modern ? ['#cfe0f2', 180, 2600] : ['#d4e4f2', 180, 2600], marks, cam: null, crowd: CROWD, dugoutAt,
    update(t, s = {}) { const cam = root.userData.cam; const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); CROWD.visible = !s.crowdOff; if (CROWD.visible) CROWD.userData.update(t, cam ? cam.position : null, q); for (const f of upd) f(t, s); } };
  return root; }
export function cameraRig(T) { const M = mats(T), g = new T.Group(); g.name = 'cameraRig'; const k = makeKit(T, g);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.025, 0.03, 1.5, M.black, Math.sin(a) * 0.32, 0.72, Math.cos(a) * 0.32, { seg: 6, rot: [Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4] }); }
  k.cyl(0.05, 0.05, 0.3, M.dark, 0, 1.5, 0, { seg: 8 }); k.box(0.36, 0.34, 0.6, M.dark, 0, 1.78, 0, { r: 0.04 }); k.cyl(0.11, 0.14, 0.62, M.black, 0, 1.8, 0.58, { seg: 16, rot: [Math.PI / 2, 0, 0] }); k.cyl(0.12, 0.12, 0.04, S({ color: '#3a6ab0', roughness: 0.05, metalness: 0.4 }), 0, 1.8, 0.9, { seg: 16, rot: [Math.PI / 2, 0, 0], ink: 'none' });
  k.box(0.22, 0.16, 0.04, GL(T, '#5ad8ff', 1.2), 0.25, 1.86, -0.2, { r: 0.01, rot: [0, 0.6, 0] }); k.sph(0.025, GL(T, '#ff2a2a', 2), 0, 1.98, 0.2, {}); return g; }

// ================================================================ UMPIRES' ROOM ======================================
export const LIGHT_UMP = { tone: { lit: [1.62, 1.44, 1.14], shade: [0.58, 0.52, 0.66], lift: [0.03, 0.025, 0.035], term: 0.2, lambert: 0.28, sideK: 0.86, spec: 0.38 }, head: [1, 0.95, 0.88],
  env: { hemi: ['#ffe8cc', '#6a5a6a', 1.4], sun: ['#ffe6c0', 2.6], fill: 0.5, lamps: 1, envI: 0.35, fog: ['#5a4a40', 20, 90], exp: 1.0 } };
const indoorUD = (T, LT, lamps, skip, marks, update, sunDir, extra = {}) => ({ indoor: true, light: JSON.parse(JSON.stringify(LT)), sunDir: sunDir.clone().normalize(), lamps, skipTone: skip, fog: LT.env.fog, noClouds: true, marks, update, cam: null, ...extra });
const qaFree = (T, root, spots, seats = []) => { root.updateMatrixWorld(true); root.traverse((m) => { if (!m.isMesh || m.userData.keep) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld), sz = bb.getSize(new T.Vector3());
  const big = [sz.x, sz.y, sz.z].filter((d) => d > 1.0).length >= 2; if (seats.some((p) => bb.containsPoint(root.localToWorld(p.clone()))) || big && spots.some((p) => bb.containsPoint(root.localToWorld(p.clone())))) m.userData.noCheck = true; }); };
export function umpRoom(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'umpRoom'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 71), skip = [], lamps = [];
  const W = 7, ZB = -2.6, D = 8, H = 3.0;
  const wallT = blockTex(T), wallM = S({ map: cloneTex(wallT.map, 1, 1), normalMap: cloneTex(wallT.normalMap, 1, 1), normalScale: new T.Vector2(0.4, 0.4), roughness: 0.8 });
  const fl = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#9a8a74'; x.fillRect(0, 0, w, h); const r2 = K.rng(3); K.blotch(x, w, h, r2, 60, ['rgb(140,124,104)', 'rgb(168,150,128)'], 0.1, 0.2, 20, 90); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(40,30,20,.3)'; x.fillRect(0, i * h / 4, w, 3); x.fillRect(i * w / 4, 0, 3, h); } }, { strength: 0.6 });
  k.box(W, 0.1, D, S({ map: cloneTex(fl.map, 3, 3), normalMap: cloneTex(fl.normalMap, 3, 3), roughness: 0.9 }), 0, -0.05, ZB + D / 2, { r: 0, cls: 'silhouette' });
  k.box(W, H, 0.2, wallM, 0, H / 2, ZB, { r: 0, cls: 'silhouette', uv: 2.8 }); for (const sd of [-1, 1]) k.box(0.2, H, D, wallM, sd * W / 2, H / 2, ZB + D / 2, { r: 0, cls: 'silhouette', uv: 2.8 });
  // the sloping underside of the stands: joists and planks
  { const g = k.group(0, H + 0.2, ZB + D / 2, 0); g.rotation.x = 0.16; k.box(W, 0.08, D + 1, M.woodD, 0, 0.1, 0, { p: g, r: 0, cls: 'silhouette' }); for (let z = -D / 2; z <= D / 2; z += 0.9) k.box(W, 0.22, 0.14, M.wood, 0, -0.05, z, { p: g, r: 0.01 }); }
  // a high window with bright day (field light) behind the ump, left
  { const vt = canvasTex(T, 512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ab8f0'); gr.addColorStop(1, '#d8ecfc'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#4fae3a'; x.fillRect(0, h * 0.7, w, h * 0.3); x.fillStyle = '#2f6a46'; for (let i = 0; i < 6; i++) x.fillRect(i * 90, h * 0.45, 70, h * 0.25); });
    const view = k.mesh(new T.PlaneGeometry(1.8, 0.8), new T.MeshBasicMaterial({ map: vt, fog: false, toneMapped: false }), -1.7, 2.35, ZB + 0.11, { ink: 'none', cast: false }); hidden(view); skip.push(view);
    for (const [w, h, x, y] of [[2.0, 0.1, -1.7, 2.8], [2.0, 0.1, -1.7, 1.9], [0.1, 0.9, -2.7, 2.35], [0.1, 0.9, -0.7, 2.35], [0.06, 0.8, -1.7, 2.35]]) k.box(w, h, 0.12, M.white, x, y, ZB + 0.14, { r: 0.01 }); }
  // lockers on the right of the back wall with coats and caps; a mirror; a calendar
  { for (let i = 0; i < 4; i++) { const x = 0.9 + i * 0.62; k.box(0.58, 2.0, 0.5, S({ color: '#5a7a9a', roughness: 0.4, metalness: 0.3 }), x, 1.0, ZB + 0.36, { r: 0.015 }); for (let j = 0; j < 4; j++) k.box(0.34, 0.03, 0.01, M.dark, x, 1.75 - j * 0.05, ZB + 0.615, { r: 0, ink: 'none' }); k.box(0.04, 0.12, 0.03, M.chrome, x + 0.2, 1.1, ZB + 0.62, { r: 0.005 }); }
    for (const [x, c] of [[0.6, '#22232c'], [3.4, '#22232c']]) { k.box(0.42, 0.9, 0.16, S({ color: c, roughness: 0.7 }), x - 0.32, 1.45, ZB + 0.2, { r: 0.08 }); }
    const mi = k.group(-0.2, 1.7, ZB + 0.13, 0); k.box(0.62, 0.82, 0.04, M.woodD, 0, 0, 0, { p: mi, r: 0.01 }); k.mesh(new T.PlaneGeometry(0.52, 0.72), S({ color: '#cfe2ec', roughness: 0.05, metalness: 0.7 }), 0, 0, 0.025, { p: mi, ink: 'none' }).userData.noCheck = true;
    const cal = canvasTex(T, 256, 360, (x, w, h) => { x.fillStyle = '#fbf6e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8282a'; x.fillRect(0, 0, w, 90); x.fillStyle = '#ffffff'; x.font = FONT(64); x.textAlign = 'center'; x.fillText('1920', w / 2, 70); x.fillStyle = INK; x.font = FONT(22, 600);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) x.fillText(String(j * 7 + i + 1 > 31 ? '' : j * 7 + i + 1), 24 + i * 34, 140 + j * 44); });
    k.mesh(new T.PlaneGeometry(0.4, 0.56), S({ map: cal, roughness: 0.7 }), -3.38, 1.6, -0.6, { ink: 'none', rot: [0, Math.PI / 2, 0] }).userData.noCheck = true;
    const pen = pennant(T, { color: '#1f2f5a', text: 'PHILLY', w: 1.3, h: 0.45 }); pen.position.set(-3.36, 2.3, 0.4); pen.rotation.y = Math.PI / 2; pen.userData.update(0); root.add(pen); }
  // the big table with the crate of new balls, polish tins, tobacco pouch, a rag, a pail of field dirt
  const TB = { x: 0, z: -0.6, y: 0.82 };
  { k.box(2.4, 0.08, 1.0, M.wood, TB.x, TB.y - 0.04, TB.z, { r: 0.015 }); for (const [dx, dz] of [[-1.1, -0.42], [1.1, -0.42], [-1.1, 0.42], [1.1, 0.42]]) k.box(0.08, TB.y - 0.08, 0.08, M.woodD, TB.x + dx, (TB.y - 0.08) / 2, TB.z + dz, { r: 0.01 });
    // the crate of new balls (front-left of the table)
    const cg = k.group(-0.78, TB.y, TB.z - 0.12, 0.12); k.box(0.62, 0.3, 0.44, M.woodL, 0, 0.15, 0, { p: cg, r: 0.015 }); for (const y of [0.08, 0.22]) k.box(0.64, 0.04, 0.46, M.wood, 0, y, 0, { p: cg, r: 0.005, cast: false });
    const cl = k.mesh(new T.PlaneGeometry(0.5, 0.12), S({ map: textTex(T, 'NEW BALLS', { bg: '#f2e2b8', ink: '#c8202c', w: 512, h: 128, fs: 80, bw: 6 }), roughness: 0.7 }), 0, 0.17, 0.225, { p: cg, ink: 'none' }); cl.userData.noCheck = true;
    const bm = S({ color: '#ffffff', roughness: 0.12, emissive: '#ffffff', emissiveIntensity: 0.12, map: ballTex(T) }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.sph(0.05, bm, -0.24 + i * 0.12, 0.33 + ((i + j) % 2) * 0.02, -0.13 + j * 0.13, { p: cg, seg: 14, cast: false });
    // a pail of field dirt (right)
    const pg = k.group(0.85, TB.y, TB.z - 0.15, 0); k.cyl(0.15, 0.12, 0.24, M.tin, 0, 0.12, 0, { p: pg, seg: 18, open: true }); k.cyl(0.14, 0.14, 0.02, M.dirt, 0, 0.2, 0, { p: pg, seg: 18, ink: 'none' }); k.mesh(new T.TorusGeometry(0.15, 0.008, 6, 24, Math.PI), M.steel, 0, 0.24, 0, { p: pg, ink: 'none', rot: [0, 0, 0] });
    // polish tins and the pouch, a rag
    for (const [x, z, open] of [[0.35, -0.82, true], [0.55, -0.92, false]]) { const tn = polishTin(T, { open }); tn.position.set(x, TB.y, z); keepAll(tn); noChk(tn); root.add(tn); }
    const pc = pouch(T); pc.position.set(-0.25, TB.y, -0.92); pc.rotation.y = 0.4; keepAll(pc); noChk(pc); root.add(pc);
    k.box(0.32, 0.015, 0.22, S({ color: '#d8c8a8', roughness: 0.95 }), 0.1, TB.y + 0.008, -0.85, { r: 0.005, rot: [0, 0.3, 0], ink: 'none' });
    // the spittoon on the floor (brass) and a bench by the side wall
    k.lathe([[0, 0], [0.16, 0], [0.2, 0.08], [0.17, 0.2], [0.09, 0.24], [0.13, 0.3], [0.12, 0.3], [0.07, 0.25]], S({ color: '#e0b04a', roughness: 0.25, metalness: 0.7 }), 1.5, 0, 0.3, { seg: 20 });
    k.box(0.4, 0.06, 2.4, M.woodL, 3.1, 0.46, 0.4, { r: 0.01 }); for (const z of [-0.6, 1.4]) k.box(0.34, 0.44, 0.08, M.woodD, 3.1, 0.22, z, { r: 0.01 }); }
  // the hanging bulb over the table
  { k.cyl(0.006, 0.006, 0.7, M.black, 0, H - 0.3, TB.z, { seg: 5, cast: false }); k.cyl(0.05, 0.26, 0.16, S({ color: '#2f7a5a', roughness: 0.4, side: T.DoubleSide }), 0, H - 0.68, TB.z, { seg: 18, open: true }); k.sph(0.07, GL(T, '#fff2c8', 2.6), 0, H - 0.76, TB.z, { cast: false });
    const L = new T.PointLight('#ffe2b0', 2.4, 10, 1.3); L.position.set(0, H - 0.9, TB.z + 0.3); L.userData.k = 2.4; root.add(L); lamps.push(L); const L2 = new T.PointLight('#e8f0ff', 1.0, 10, 1.4); L2.position.set(-1.7, 2.2, ZB + 1.0); L2.userData.k = 1.0; root.add(L2); lamps.push(L2); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  qaFree(T, root, [V(0, 1.0, -1.45), V(0, 1.4, -1.45)], [V(3.1, 0.5, 0.4)]);
  const marks = { ump: V(0, 0, -1.45), table: V(TB.x, TB.y, TB.z), crate: V(-0.78, TB.y + 0.35, TB.z - 0.12), polish: V(0.35, TB.y, -0.82), pouch: V(-0.25, TB.y, -0.92), dirtPail: V(0.85, TB.y + 0.2, TB.z - 0.15),
    row: [-0.5, -0.25, 0, 0.25, 0.5].map(x => V(x, TB.y + 0.05, TB.z + 0.28)), bench: V(3.1, 0.49, 0.4), mirror: V(-0.2, 1.7, ZB + 0.15), zb: ZB };
  root.userData = indoorUD(T, LIGHT_UMP, lamps, skip, marks, () => {}, V(-0.45, 0.8, 0.5), { kind: 'umpRoom' });
  return root; }

// ================================================================ CREEK ==============================================
export const WATER_Y = -0.32;
// near bank height (z > -2.4): mud from the water's edge up to z ~1.4, then grass rising to z 12; the bed under the water
export function creekY(x, z) { const wob = 0.15 * Math.sin(x * 0.31) + 0.08 * Math.sin(x * 0.77 + 1.3);
  if (z < -9.2 + wob) return lerp(-0.62, 0.35, sstep(-9.2 + wob, -12.5, z));   // far bank
  if (z < -2.4 + wob) return -0.62;
  return lerp(-0.62, -0.25, sstep(-2.4 + wob, -1.6 + wob, z)) + 0.27 * sstep(-1.6 + wob, 1.6 + wob, z) + 0.45 * sstep(1.6, 12, z); }
function mudTex(T) { return cache(T, 'mudT', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(19), base = '#4a2a16'; x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 70, ['rgb(96,58,32)', 'rgb(58,32,18)', 'rgb(110,70,40)'], 0.1, 0.22, 14, 80);
  for (let i = 0; i < 90; i++) { const u = r() * w, v = r() * h, rr = 8 + r() * 36; const g = hx.createRadialGradient(u, v, 0, u, v, rr); g.addColorStop(0, r() < 0.5 ? '#d0d0d0' : '#404040'); g.addColorStop(1, 'rgba(128,128,128,0)'); hx.fillStyle = g; hx.fillRect(u - rr, v - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(255,220,180,.12)'; x.lineWidth = 2 + r() * 3; x.beginPath(); const u = r() * w, v = r() * h; x.arc(u, v, 6 + r() * 20, r() * 3, r() * 3 + 1.5); x.stroke(); }
  for (let i = 0; i < 400; i++) { x.fillStyle = 'rgba(255,240,220,.2)'; x.fillRect(r() * w, r() * h, 2, 2); } }, { strength: 1.4, blur: 2 })); }
function waterTex(T) { return cache(T, 'waterT', () => K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(12); x.fillStyle = '#3a9ab8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  K.blotch(x, w, h, r, 50, ['rgb(60,170,190)', 'rgb(40,130,160)', 'rgb(90,190,200)'], 0.1, 0.2, 30, 120);
  for (let i = 0; i < 160; i++) { const u = r() * w, v = r() * h, l = 20 + r() * 60; x.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.25})`; x.lineWidth = 2 + r() * 2; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + l / 2, v - 4, u + l, v); x.stroke(); hx.strokeStyle = '#e0e0e0'; hx.lineWidth = 4; hx.beginPath(); hx.moveTo(u, v); hx.quadraticCurveTo(u + l / 2, v - 4, u + l, v); hx.stroke(); } }, { strength: 1.0, blur: 1.6 })); }
function heightPlane(T, x0, x1, z0, z1, nx, nz, fy) { const g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, fy(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 4, p.getZ(i) / 4); return g; }
export function creek(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'creek'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 43), skip = [], upd = [], today = !!o.today, X0 = o.x0 ?? -60, NZ = o.nearZ ?? 40, CF = o.clearFar;   // o.x0 / o.nearZ trim the left and near edges, o.clearFar [x0, x1] + o.houseX open a view of the farmhouse, o.clearNear keeps the near trees off |x| < clearNear (camera flights)
  const NS = new T.Vector2(0.6, 0.6);
  // ground: grass (near bank above the mud, far bank), the glossy mud band, the creek bed
  { const gt = grassTex(T), gm = S({ map: cloneTex(gt.map, 1, 1), normalMap: cloneTex(gt.normalMap, 1, 1), normalScale: NS, roughness: 0.9 });
    const near = k.mesh(heightPlane(T, X0, 60, -0.4, NZ, o.nearZ != null ? 420 : 240, o.nearZ != null ? 200 : 100, (x, z) => creekY(x, z) + (z > 0.45 + 0.35 * Math.sin(x * 0.55) + 0.2 * Math.sin(x * 1.37 + 1) ? 0.012 : -0.06)), gm, 0, 0, 0, { ink: 'none', cast: false, keep: true }); near.userData.inkClass = 'silhouette'; near.userData.noCheck = true;
    const far = k.mesh(heightPlane(T, X0, 60, -60, -10.5, 120, 40, (x, z) => creekY(x, z) + 0.012 + (z < -14 ? 0.4 * sstep(-14, -30, z) : 0)), gm, 0, 0, 0, { ink: 'none', cast: false, keep: true }); far.userData.inkClass = 'silhouette'; far.userData.noCheck = true;
    const mt = mudTex(T), mm = S({ map: cloneTex(mt.map, 1, 1), normalMap: cloneTex(mt.normalMap, 1, 1), normalScale: new T.Vector2(1.2, 1.2), roughness: 0.18, metalness: 0.05, color: '#ffffff' });
    const mud = k.mesh(heightPlane(T, X0, 60, -3.0, 2.0, 240, 40, (x, z) => creekY(x, z)), mm, 0, 0, 0, { ink: 'none', cast: false, keep: true }); mud.userData.noCheck = true;
    const fmud = k.mesh(heightPlane(T, X0, 60, -12.5, -8.6, 240, 24, (x, z) => creekY(x, z) - 0.005), mm, 0, 0, 0, { ink: 'none', cast: false, keep: true }); fmud.userData.noCheck = true;
    const bed = k.mesh(new T.PlaneGeometry(60 - X0, 12).rotateX(-Math.PI / 2), M.mudL, (60 + X0) / 2, -0.6, -5.8, { ink: 'none', cast: false, keep: true }); bed.userData.noCheck = true; }
  // the water: a gently moving sheet with ripples and glints
  const wt = waterTex(T), wm = S({ map: cloneTex(wt.map, 18, 2), normalMap: cloneTex(wt.normalMap, 18, 2), normalScale: new T.Vector2(0.7, 0.7), roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.88, color: '#ffffff', emissive: '#0c4a60', emissiveIntensity: 0.15 });
  { const w = new T.Mesh(new T.PlaneGeometry(60 - X0, 11, 1, 1).rotateX(-Math.PI / 2), wm); w.position.set((60 + X0) / 2, WATER_Y, -5.8); w.userData.wade = true; w.receiveShadow = true; w.userData.keep = true; w.userData.noCheck = true; w.userData.noFit = true; w.userData.inkClass = 'hidden'; root.add(w);
    upd.push((t) => { wm.map.offset.set(t * 0.012, Math.sin(t * 0.4) * 0.01); wm.normalMap.offset.set(-t * 0.02, t * 0.008); }); }
  // glints: little star sprites that twinkle on the water (pure in t)
  { const gt = cache(T, 'glint', () => canvasTex(T, 64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,240,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(30, 4, 4, 56); x.fillRect(4, 30, 56, 4); }));
    const gl = []; for (let i = 0; i < 40; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })); const px = (r() - 0.5) * 40, pz = -3 - r() * 5.5; s.position.set(px, WATER_Y + 0.02, pz); s.scale.setScalar(0.18); hidden(s); root.add(s); skip.push(s); gl.push({ s, ph: r() * TAU, f: 1.5 + r() * 2 }); }
    upd.push((t) => { const cam = root.userData.cam; gl.forEach(G => { const a = Math.max(0, Math.sin(t * G.f + G.ph)); G.s.material.opacity = a * a * 0.9; const sc = 0.1 + 0.16 * a; G.s.scale.setScalar(sc); if (cam) { const d = cam.position.distanceTo(root.localToWorld(G.s.position.clone())); if (d < 2.5) G.s.material.opacity = 0; } }); }); }
  // lily pads with a flower or two
  { const lm = S({ color: '#3f9a3a', roughness: 0.5, side: T.DoubleSide }); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 40, z = -6.5 - r() * 2.4; if (Math.abs(x) < 3 && z > -7) continue; const g = new T.CircleGeometry(0.22 + r() * 0.14, 16, 0.35, TAU - 0.35); g.rotateX(-Math.PI / 2); const m = k.mesh(g, lm, x, WATER_Y + 0.012, z, { ink: 'none', cast: false, rot: [0, r() * TAU, 0] }); m.userData.noCheck = true;
    if (i % 5 === 0) k.sph(0.07, S({ color: '#ff9ac8', roughness: 0.5 }), x + 0.05, WATER_Y + 0.06, z, { seg: 8 }); } }
  // reeds and cattails in clumps along both banks (not on the dig spot / camera side centre)
  const sway = [];
  { const reedClump = (x, z, n, s) => { const g = new T.Group(); g.position.set(x, creekY(x, z) - 0.05, z); g.userData.keep = true; root.add(g); sway.push({ g, ph: r() * TAU });
      for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * 0.35 * s, hh = (1.0 + r() * 0.9) * s; const m = new T.Mesh(new T.ConeGeometry(0.025 * s, hh, 4), r() < 0.5 ? M.reed : M.reedD); m.position.set(Math.cos(a) * d, hh / 2, Math.sin(a) * d); m.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); m.userData.noCheck = true; m.castShadow = false; g.add(m);
        if (i % 4 === 0) { const c = new T.Mesh(new T.CylinderGeometry(0.035 * s, 0.035 * s, 0.22 * s, 8), M.cattail); c.position.set(m.position.x, hh * 0.92, m.position.z); c.rotation.copy(m.rotation); c.userData.noCheck = true; g.add(c); } }
      for (let i = 0; i < 4; i++) { const bl = new T.Mesh(new T.PlaneGeometry(0.08 * s, (0.9 + r() * 0.6) * s), M.reed); bl.geometry.translate(0, 0.45 * s, 0); bl.rotation.set((r() - 0.5) * 0.5, r() * TAU, 0); bl.userData.noCheck = true; g.add(bl); } return g; };
    for (let i = 0; i < 26; i++) { const x = -26 + i * 2 + (r() - 0.5) * 1.2; if (x > -4.5 && x < 4) continue; reedClump(x, -2.2 - r() * 0.6, 7 + Math.floor(r() * 5), 1 + r() * 0.3); }
    for (let i = 0; i < 30; i++) { const x = -30 + i * 2 + (r() - 0.5) * 1.2; reedClump(x, -9.6 - r() * 0.8, 8 + Math.floor(r() * 5), 1.1 + r() * 0.4); }
    for (const [x, z] of [[-4.2, 0.4], [4.6, 0.9], [-6.5, 1.8]]) reedClump(x, z, 9, 0.9); }
  // trees: willows on both banks, oaks behind; a far tree line
  { for (const [x, z, s, wl] of [[-9, -12.5, 1.5, true], [-2, -14, 1.7, false], [6, -12.8, 1.4, true], [13, -14.5, 1.8, false], [-15, -15, 1.9, false], [20, -13, 1.5, true], [-11, 5.5, 1.5, true], [12, 6, 1.6, false], [-22, 7, 1.8, false], [24, 4, 1.7, true]]) if (x > X0 + 1 && !(z < 0 && CF && x > CF[0] && x < CF[1]) && !(z > 0 && Math.abs(x) < (o.clearNear ?? 0)))
      treeBlob(T, k, x, creekY(x, z), z, s, r, M, { willow: wl, n: 8, cast: true });
    for (let i = 0; i < 40; i++) { const x = -70 + i * 3.5 + (r() - 0.5) * 2, z = -22 - r() * 14; if (x < X0 - 12 || (CF && x > CF[0] && x < CF[1])) continue; treeBlob(T, k, x, creekY(x, z) + 0.4, z, 1.8 + r() * 1.2, r, M, { n: 5 }); }
    for (let i = 0; i < 24; i++) { const x = -60 + i * 5 + (r() - 0.5) * 2, z = 16 + r() * 14; if (o.nearZ != null) continue; treeBlob(T, k, x, creekY(x, z), z, 1.8 + r(), r, M, { n: 5 }); }
    if (today) for (const [x, z] of [[-5.5, 3.5], [5.5, 3.2], [-3.8, -12], [3.2, -11.8], [8, 2.5]]) treeBlob(T, k, x, creekY(x, z), z, 1.5, r, M, { n: 9, cast: true }); }
  // grass tufts and wildflowers on the bank
  { const fm = [S({ color: '#ffd23a', roughness: 0.6 }), S({ color: '#ffffff', roughness: 0.6 }), S({ color: '#c87ae8', roughness: 0.6 })];
    for (let i = 0; i < 140; i++) { const x = (r() - 0.5) * 50, z = 1.8 + r() * 12; if (Math.abs(x) < 1.6 && z < 4) continue; const y = creekY(x, z); for (let j = 0; j < 3; j++) { const m = k.mesh(new T.ConeGeometry(0.03, 0.3 + r() * 0.2, 3), M.reedD, x + (r() - 0.5) * 0.15, y + 0.15, z + (r() - 0.5) * 0.15, { ink: 'none', cast: false, rot: [(r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5] }); m.userData.noCheck = true; }
      if (i % 3 === 0) k.sph(0.04, fm[i % 3], x, y + 0.32, z, { seg: 6, cast: false }); } }
  // a small rowboat pulled up on the mud, left; a rope to a stake
  { const bx = -6.2, bz = -1.2, g = k.group(bx, creekY(bx, bz) + 0.12, bz, 0.35); const hm = S({ color: '#2f6ab0', roughness: 0.5 }), im = M.woodL;
    const hull = new T.Shape(); hull.moveTo(-1.6, 0); hull.quadraticCurveTo(-1.2, 0.62, 0, 0.62); hull.quadraticCurveTo(1.2, 0.62, 1.7, 0); hull.quadraticCurveTo(1.2, -0.62, 0, -0.62); hull.quadraticCurveTo(-1.2, -0.62, -1.6, 0);
    const outer = k.ext(hull, 0.42, hm, 0, 0.12, 0, { rot: [Math.PI / 2, 0, 0], bevel: 0.03 }); const inner = new T.Shape(); inner.moveTo(-1.45, 0); inner.quadraticCurveTo(-1.1, 0.52, 0, 0.52); inner.quadraticCurveTo(1.1, 0.52, 1.55, 0); inner.quadraticCurveTo(1.1, -0.52, 0, -0.52); inner.quadraticCurveTo(-1.1, -0.52, -1.45, 0);
    k.ext(inner, 0.04, im, 0, 0.3, 0, { p: g, rot: [Math.PI / 2, 0, 0], bevel: 0 }); g.add(outer); outer.position.set(0, 0.12, 0); k.box(0.24, 0.05, 1.0, im, -0.3, 0.38, 0, { p: g, r: 0.01 }); k.box(0.24, 0.05, 0.9, im, 0.7, 0.38, 0, { p: g, r: 0.01 });
    k.box(3.2, 0.06, 0.06, M.white, 0.05, 0.36, 0.6, { p: g, r: 0.01, rot: [0, 0, 0], cast: false }); k.box(3.2, 0.06, 0.06, M.white, 0.05, 0.36, -0.6, { p: g, r: 0.01, cast: false });
    k.cyl(0.03, 0.03, 2.4, M.woodD, 0.2, 0.42, 0.2, { p: g, seg: 6, rot: [0, 0, Math.PI / 2 - 0.1] }); }
  // a weathered fence post line and path behind (grass), an old bucket
  { for (let i = 0; i < 9; i++) { const x = -16 + i * 4, z = 10 + Math.sin(i) * 0.4; k.cyl(0.07, 0.08, 1.2, M.woodD, x, creekY(x, z) + 0.6, z, { seg: 7 }); if (i < 8) k.box(4, 0.08, 0.05, M.woodD, x + 2, creekY(x, z) + 0.95, z, { r: 0.01, rot: [0, -0.05, 0] }); }
    if (o.bucket !== false) { const bk = k.group(2.4, creekY(2.4, 1.4), 1.4, 0); k.cyl(0.16, 0.12, 0.3, M.tin, 0, 0.15, 0, { p: bk, seg: 16, open: true }); k.cyl(0.13, 0.13, 0.02, M.mud, 0, 0.22, 0, { p: bk, seg: 16, ink: 'none' }); } }
  // the childhood farmhouse on the far bank (white clapboard, red roof, porch), a red barn beside it
  if (o.house !== false && !today) { const hx = o.houseX ?? 7.5, hz = -21, g = k.group(hx, creekY(hx, hz) + 0.35, hz, -0.25), wall = S({ map: cache(T, 'clap', () => canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); for (let v = 0; v < h; v += 16) { x.fillStyle = 'rgba(60,50,60,.25)'; x.fillRect(0, v, w, 3); } })), roughness: 0.7 });
    k.box(6, 3.4, 4.5, wall, 0, 1.7, 0, { p: g, r: 0.02, uv: 2 }); const rf = new T.Shape(); rf.moveTo(-3.4, 0); rf.lineTo(0, 2.4); rf.lineTo(3.4, 0); rf.closePath(); k.ext(rf, 5.0, M.roofR, 0, 3.4, 0, { p: g, bevel: 0.04 });
    for (const x of [-1.8, 1.8]) for (const y of [1.3, 2.7]) { k.box(0.8, 0.9, 0.08, S({ color: '#5a8ad8', roughness: 0.1, emissive: '#2a4a8a', emissiveIntensity: 0.3 }), x, y, 2.27, { p: g, r: 0.01 }); for (const sd of [-1, 1]) k.box(0.3, 0.95, 0.06, M.green, x + sd * 0.58, y, 2.28, { p: g, r: 0.01 }); }
    k.box(1.0, 2.0, 0.1, S({ color: '#c8402e', roughness: 0.5 }), 0, 1.0, 2.27, { p: g, r: 0.02 }); k.box(6.4, 0.15, 1.6, M.woodL, 0, 0.1, 3.0, { p: g, r: 0.01 }); k.box(6.6, 0.12, 1.8, M.roofR, 0, 2.6, 3.0, { p: g, r: 0.01, rot: [0.12, 0, 0] }); for (const x of [-3, -1, 1, 3]) k.cyl(0.07, 0.07, 2.5, M.white, x, 1.3, 3.7, { p: g, seg: 8 });
    k.box(1.0, 1.8, 0.7, M.brick, 1.8, 4.2, -0.6, { p: g, r: 0.02 });
    const bg = k.group(hx + 9, creekY(hx + 9, hz - 3) + 0.35, hz - 3, -0.4); const barnW = S({ map: cache(T, 'barn', () => canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#c8402e'; x.fillRect(0, 0, w, h); for (let u = 0; u < w; u += 22) { x.fillStyle = 'rgba(40,10,10,.3)'; x.fillRect(u, 0, 3, h); } })), roughness: 0.75 });
    k.box(5, 3.6, 6, barnW, 0, 1.8, 0, { p: bg, r: 0.02, uv: 2 }); const br = new T.Shape(); br.moveTo(-2.8, 0); br.lineTo(-1.8, 1.6); br.lineTo(0, 2.4); br.lineTo(1.8, 1.6); br.lineTo(2.8, 0); br.closePath(); k.ext(br, 6.4, M.dark, 0, 3.6, 0, { p: bg, bevel: 0.03 });
    k.box(2.0, 2.4, 0.08, M.white, 0, 1.2, 3.02, { p: bg, r: 0.01, rot: [0, 0, 0] }); }
  if (today) { const sx = -2.6, sz = 2.6, g = k.group(sx, creekY(sx, sz), sz, 0.25); k.cyl(0.05, 0.06, 1.6, M.woodD, 0, 0.8, 0, { p: g, seg: 7 });
    const st = k.mesh(new T.PlaneGeometry(0.9, 0.55), S({ map: textTex(T, ['NO', 'TRESPASSING'], { bg: '#ffd23a', ink: '#17121c', w: 512, h: 320, fs: 90, bw: 14 }), roughness: 0.6 }), 0, 1.35, 0.07, { p: g, ink: 'none', rot: [0, 0, 0.05] }); st.userData.noCheck = true;
    k.box(0.94, 0.59, 0.05, M.woodD, 0, 1.35, 0.03, { p: g, r: 0.01, rot: [0, 0, 0.05] }); }
  mergeStatic(T, root); root.updateMatrixWorld(true);
  // dragonflies: blue bodies, glassy wings, Lissajous paths over the water (pure in t)
  const flies = []; { const bm = S({ color: '#1f8ad8', roughness: 0.3, metalness: 0.3, emissive: '#0a3a6a', emissiveIntensity: 0.3 }), wmM = new T.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false });
    for (let i = 0; i < 6; i++) { const g = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(0.012, 0.008, 0.16, 6), bm); b.rotation.x = Math.PI / 2; g.add(b); const h = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), bm); h.position.z = 0.09; g.add(h);
      const wings = []; for (const sd of [-1, 1]) for (const zz of [0.03, -0.0]) { const w = new T.Mesh(new T.PlaneGeometry(0.12, 0.03), wmM); w.geometry.translate(0.06, 0, 0); w.position.set(0, 0.01, zz); w.scale.x = sd; g.add(w); wings.push(w); }
      g.traverse(q => { q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; q.castShadow = false; }); root.add(g); flies.push({ g, wings, cx: (r() - 0.5) * 8, cz: -2.5 - r() * 4, ax: 1 + r() * 1.5, az: 0.6 + r(), f: 0.3 + r() * 0.3, ph: r() * TAU, y: 0.3 + r() * 0.5 }); } }
  const groundY = (x, z) => creekY(x, z);
  const marks = { bank: V(0.2, creekY(0.2, 0.25), 0.25), dig: V(0.25, creekY(0.25, -1.55), -1.55), wade: V(-1.4, -0.6, -3.4), boat: V(-6.2, creekY(-6.2, -1.2), -1.2), sign: V(-2.6, creekY(-2.6, 2.6), 2.6), path: V(0, creekY(0, 6), 6), bucket: V(2.4, creekY(2.4, 1.4), 1.4) };
  root.userData = { kind: 'creek', skipTone: skip, fog: ['#d8ecd0', 60, 900], marks, cam: null, groundY,
    update(t, s = {}) { for (const f of upd) f(t, s); for (const R of sway) R.g.rotation.set(Math.sin(t * 1.3 + R.ph) * 0.035, 0, Math.sin(t * 1.1 + R.ph * 1.7) * 0.05);
      const cam = root.userData.cam;
      for (const F of flies) { const a = t * F.f + F.ph, x = F.cx + Math.sin(a) * F.ax + 0.3 * Math.sin(a * 3.1), z = F.cz + Math.sin(a * 1.7) * F.az, y = WATER_Y + F.y + 0.08 * Math.sin(a * 5);
        F.g.position.set(x, y, z); const dx = Math.cos(a) * F.ax + 0.93 * Math.cos(a * 3.1), dz = 1.7 * Math.cos(a * 1.7) * F.az; F.g.rotation.set(0, Math.atan2(dx, dz), 0);
        const fl = Math.sin(t * 60 + F.ph) * 0.6; F.wings.forEach((w, i) => { w.rotation.z = (i < 2 ? 1 : -1) * fl * (w.scale.x); });
        F.g.visible = !(cam && cam.position.distanceTo(root.localToWorld(F.g.position.clone())) < 1.2); } } };
  return root; }

// ================================================================ PROPS ==============================================
// baseball leather: white with the red figure-8 stitches (equirect map; u = longitude, v = latitude)
function ballTex(T) { return cache(T, 'ballT', () => canvasTex(T, 1024, 512, (x, w, h) => { x.fillStyle = '#fbfaf4'; x.fillRect(0, 0, w, h); const r = K.rng(8);
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '200,190,170' : '255,255,255'},${0.15 + r() * 0.2})`; x.fillRect(r() * w, r() * h, 2, 2); }
  const a = 0.7, b = 0.3, P = (t) => { const X3 = a * Math.cos(t) + b * Math.cos(3 * t), Y3 = a * Math.sin(t) - b * Math.sin(3 * t), Z3 = 2 * Math.sqrt(a * b) * Math.sin(2 * t); return [X3, Y3, Z3]; };
  const UV = ([X3, Y3, Z3]) => [((Math.atan2(X3, Z3) / TAU + 0.5) % 1) * w, (0.5 - Math.asin(clamp(Y3, -1, 1)) / Math.PI) * h];
  const N = 700; x.strokeStyle = 'rgba(160,30,30,.35)'; x.lineWidth = 5; let prev = UV(P(0)); for (let i = 1; i <= N; i++) { const c = UV(P(i / N * TAU)); if (Math.abs(c[0] - prev[0]) < w / 3) { x.beginPath(); x.moveTo(prev[0], prev[1]); x.lineTo(c[0], c[1]); x.stroke(); } prev = c; }
  x.strokeStyle = '#d8262a'; x.lineWidth = 6; for (let i = 0; i < 108; i++) { const t = i / 108 * TAU, p = P(t), q = P(t + 0.01), c = UV(p), d = UV(q); let dx = d[0] - c[0], dy = d[1] - c[1]; if (Math.abs(dx) > w / 3) continue; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const nx = -dy, ny = dx, sc = 1 / Math.max(0.25, Math.cos(Math.asin(clamp(p[1], -1, 1)))); for (const s2 of [-1, 1]) { x.beginPath(); x.moveTo(c[0] + nx * 4 * sc, c[1] + ny * 4); x.lineTo(c[0] + (nx * 14 * s2 + dx * 8) * sc, c[1] + ny * 14 * s2 + dy * 8); x.stroke(); } } })); }
function wetTex(T) { return cache(T, 'wetT', () => canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(31); for (let i = 0; i < 60; i++) { const u = r() * w, v = h * 0.15 + r() * h * 0.7, rr = 10 + r() * 34; x.fillStyle = `rgba(${70 + r() * 30},${40 + r() * 16},${20},${0.6 + r() * 0.35})`; x.beginPath(); x.ellipse(u, v, rr * 1.6, rr, r() * 3, 0, TAU); x.fill(); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(255,230,200,.35)'; x.lineWidth = 3; x.beginPath(); const u = r() * w, v = r() * h; x.arc(u, v, 6 + r() * 10, 0, 2); x.stroke(); } })); }
function stainTex(T) { return cache(T, 'stainT', () => canvasTex(T, 512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); const r = K.rng(37); for (let i = 0; i < 26; i++) { const u = r() * w, v = h * 0.1 + r() * h * 0.8, rr = 8 + r() * 30; x.fillStyle = r() < 0.5 ? `rgba(30,22,20,${0.55 + r() * 0.3})` : `rgba(110,70,28,${0.5 + r() * 0.3})`; x.beginPath(); x.ellipse(u, v, rr * 1.4, rr, r() * 3, 0, TAU); x.fill(); }
  x.strokeStyle = 'rgba(60,40,30,.8)'; x.lineWidth = 2.5; for (let i = 0; i < 40; i++) { const u = r() * w, v = r() * h, l = 10 + r() * 40, a = r() * TAU; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); }
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.5; for (let i = 0; i < 20; i++) { const u = r() * w, v = r() * h, l = 10 + r() * 30, a = r() * TAU; x.beginPath(); x.moveTo(u + 2, v + 2); x.lineTo(u + 2 + Math.cos(a) * l, v + 2 + Math.sin(a) * l); x.stroke(); } })); }
export function baseball(T, o = {}) { mats(T); const g = new T.Group(); g.name = 'baseball'; const R = o.r ?? 0.05, spin = new T.Group(); g.add(spin);
  const W0 = new T.Color('#ffffff'), CR = new T.Color('#d8c49a');
  const bm = S({ map: ballTex(T), color: '#ffffff', roughness: 0.1, metalness: 0.0, envMapIntensity: 1.6 }); const ball = new T.Mesh(new T.SphereGeometry(R, 32, 20), bm); ball.castShadow = true; spin.add(ball);
  const wetM = S({ map: wetTex(T), transparent: true, opacity: 0, roughness: 0.12, depthWrite: false, color: '#ffffff' }), wet = new T.Mesh(new T.SphereGeometry(R * 1.006, 32, 20), wetM); wet.castShadow = false; spin.add(wet);
  const stM = S({ map: stainTex(T), transparent: true, opacity: 0, roughness: 0.7, depthWrite: false, color: '#ffffff' }), st = new T.Mesh(new T.SphereGeometry(R * 1.01, 32, 20), stM); st.castShadow = false; spin.add(st);
  g.traverse(q => { q.userData.noCheck = true; q.userData.keep = true; q.userData.inkClass = q.userData.inkClass || 'silhouette'; }); wet.userData.inkClass = st.userData.inkClass = 'hidden';
  g.userData.r = R;
  g.userData.set = (s = {}) => { const mud = clamp(s.mud ?? 0), wk = clamp(s.wet ?? 0), sk = clamp(s.stain ?? 0); bm.color.copy(W0).lerp(CR, mud); bm.roughness = lerp(0.1, 0.85, mud); bm.envMapIntensity = lerp(1.6, 0.4, mud);
    wetM.opacity = wk; wet.visible = wk > 0.01; stM.opacity = sk; st.visible = sk > 0.01; spin.rotation.x = s.spin ?? 0; spin.rotation.y = s.spinY ?? 0; };
  g.userData.set({}); return g; }
export function mudJar(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'mudJar'; const k = makeKit(T, g), R = 0.075, H = 0.17;
  const mudG = new T.Group(); g.add(mudG); mudG.userData.keep = true; const mud = k.cyl(R * 0.93, R * 0.9, 1, M.mud, 0, 0.5, 0, { p: mudG, seg: 24, ink: 'none' });
  const top = k.mesh(new T.CircleGeometry(R * 0.92, 24).rotateX(-Math.PI / 2), M.mud, 0, 1, 0, { p: mudG, ink: 'none' });
  const glass = k.cyl(R, R, H, M.glass, 0, H / 2, 0, { seg: 28, open: true, ink: 'none', cast: false }); glass.renderOrder = 2; glass.userData.inkClass = 'hidden';
  k.cyl(R * 0.98, R * 0.98, 0.006, M.glass, 0, 0.003, 0, { seg: 28, ink: 'none', cast: false }).userData.inkClass = 'hidden';
  k.mesh(new T.TorusGeometry(R * 0.96, 0.006, 6, 28).rotateX(Math.PI / 2), M.glass, 0, H + 0.004, 0, { ink: 'none', cast: false }).userData.inkClass = 'hidden';
  const lid = k.group(0, H, 0, 0); lid.userData.keep = true; k.cyl(R * 1.04, R * 1.04, 0.03, S({ color: '#d8b040', roughness: 0.3, metalness: 0.7 }), 0, 0.015, 0, { p: lid, seg: 28 });
  const lt = textTex(T, (o.label ?? 'RUBBING MUD').split(' ').length > 1 ? (o.label ?? 'RUBBING MUD').split(' ') : [o.label ?? 'RUBBING MUD'], { bg: '#f6ecd0', ink: '#7a2a1a', w: 512, h: 300, fs: 96, bw: 10 });
  const lab = new T.Mesh(new T.CylinderGeometry(R * 1.012, R * 1.012, H * 0.5, 24, 1, true, -1.15, 2.3), S({ map: lt, roughness: 0.7, side: T.DoubleSide })); lab.position.y = H * 0.5; lab.userData.noCheck = true; g.add(lab);
  // the label's u runs round the cylinder; flip so the text reads from +z
  g.traverse(q => { q.userData.noCheck = true; });
  g.userData.marks = { top: new T.Vector3(0, H, 0) }; g.userData.H = H; g.userData.R = R;
  g.userData.set = (s = {}) => { const f = clamp(s.fill ?? o.fill ?? 1), l = clamp(s.lid ?? 1); mudG.visible = f > 0.02; mud.scale.y = Math.max(0.001, f * H * 0.92); mud.position.y = f * H * 0.46 + 0.006; top.position.y = f * H * 0.92 + 0.007; lid.visible = l > 0.01; lid.position.y = H + 0.12 * (1 - l); lid.rotation.y = (1 - l) * 2; };
  g.userData.set({}); return g; }
export function mudTub(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'mudTub'; const k = makeKit(T, g), H = 0.22;
  const pl = S({ color: '#f6f6f2', roughness: 0.35 }); k.lathe([[0, 0], [0.15, 0], [0.17, H], [0.175, H], [0.18, H - 0.01]], pl, 0, 0, 0, { seg: 32 }); k.cyl(0.165, 0.165, 0.01, M.mud, 0, H - 0.03, 0, { seg: 32, ink: 'none' });
  const lid = k.group(0, H, 0, 0); lid.userData.keep = true; k.cyl(0.185, 0.185, 0.03, S({ color: '#1f4ab0', roughness: 0.4 }), 0, 0.015, 0, { p: lid, seg: 32 });
  const lt = textTex(T, (o.label ?? 'RUBBING MUD').split(' '), { bg: '#ffffff', ink: '#7a2a1a', w: 512, h: 300, fs: 100, bw: 0, border: false });
  const lab = new T.Mesh(new T.CylinderGeometry(0.168, 0.162, H * 0.55, 32, 1, true, -1.0, 2.0), S({ map: lt, roughness: 0.5, side: T.DoubleSide })); lab.position.y = H * 0.5; g.add(lab);
  g.traverse(q => { q.userData.noCheck = true; }); g.userData.H = H;
  g.userData.set = (s = {}) => { const l = clamp(s.lid ?? 1); lid.visible = l > 0.01; lid.position.y = H + 0.15 * (1 - l); lid.rotation.z = (1 - l) * 0.6; }; g.userData.set({}); return g; }
export const BAG_AT = [0.2, 0.86, 0.12];
export function ballBag(T) { const M = mats(T), g = new T.Group(); g.name = 'ballBag'; const k = makeKit(T, g); const b = k.sph(0.11, S({ color: '#22232c', roughness: 0.6 }), 0, 0, 0, { seg: 14 }); b.scale.set(0.8, 1, 0.55); k.box(0.17, 0.03, 0.1, M.dark, 0, 0.09, 0, { r: 0.01 }); return noChk(g); }
export function bat(T) { const M = mats(T), g = new T.Group(); g.name = 'bat'; const k = makeKit(T, g); k.lathe([[0, 0], [0.026, 0], [0.026, 0.012], [0.014, 0.02], [0.015, 0.3], [0.024, 0.5], [0.034, 0.72], [0.035, 0.84], [0.025, 0.86], [0, 0.862]], M.woodL, 0, 0, 0, { seg: 14 }); k.cyl(0.0155, 0.0155, 0.16, M.black, 0, 0.1, 0, { seg: 10, ink: 'none' }); return noChk(g); }
export function polishTin(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'polishTin'; const k = makeKit(T, g);
  const lt = canvasTex(T, 256, 256, (x, w, h) => { x.fillStyle = '#17121c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e0b04a'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); x.fillStyle = '#e0b04a'; x.font = FONT(44); x.textAlign = 'center'; x.fillText('SHOE', 128, 112); x.fillText('POLISH', 128, 162); });
  k.cyl(0.06, 0.06, 0.035, M.black, 0, 0.0175, 0, { seg: 24 }); if (o.open) { k.cyl(0.055, 0.055, 0.004, S({ color: '#0a0a0e', roughness: 0.15 }), 0, 0.036, 0, { seg: 24, ink: 'none' }); const lid = k.cyl(0.062, 0.062, 0.012, M.black, 0.1, 0.006, 0.04, { seg: 24 }); k.mesh(new T.CircleGeometry(0.058, 24).rotateX(-Math.PI / 2), S({ map: lt, roughness: 0.4 }), 0.1, 0.0125, 0.04, { ink: 'none' }); }
  else { k.cyl(0.062, 0.062, 0.012, M.black, 0, 0.04, 0, { seg: 24 }); k.mesh(new T.CircleGeometry(0.058, 24).rotateX(-Math.PI / 2), S({ map: lt, roughness: 0.4 }), 0, 0.0465, 0, { ink: 'none' }); } return noChk(g); }
export function pouch(T) { const M = mats(T), g = new T.Group(); g.name = 'pouch'; const k = makeKit(T, g); const b = k.sph(0.07, S({ color: '#8a5a2a', roughness: 0.7 }), 0, 0.035, 0, { seg: 14 }); b.scale.set(1.3, 0.5, 0.9);
  const lt = textTex(T, 'TOBACCO', { bg: '#f2e2b8', ink: '#7a2a1a', w: 512, h: 128, fs: 80, bw: 6 }); k.mesh(new T.PlaneGeometry(0.11, 0.03), S({ map: lt, roughness: 0.7 }), 0, 0.055, 0.03, { ink: 'none', rot: [-0.9, 0, 0] }); k.mesh(new T.TorusGeometry(0.02, 0.004, 5, 12), M.leather, 0.07, 0.04, 0, { ink: 'none' }); return noChk(g); }
export function mudGlob(T) { const M = mats(T), g = new T.Group(); g.name = 'mudGlob'; const k = makeKit(T, g); for (const [x, y, z, s] of [[0, 0, 0, 0.05], [0.03, 0.012, 0.01, 0.034], [-0.026, 0.008, -0.01, 0.03], [0.008, 0.03, 0.004, 0.026]]) k.sph(s, M.mud, x, y, z, { seg: 12 }); return noChk(g); }
export function docBag(T) { const M = mats(T), g = new T.Group(); g.name = 'docBag'; const k = makeKit(T, g); k.box(0.36, 0.22, 0.17, S({ color: '#1e1a1c', roughness: 0.45 }), 0, 0.11, 0, { r: 0.06 }); k.box(0.37, 0.03, 0.18, M.dark, 0, 0.215, 0, { r: 0.012 }); k.mesh(new T.TorusGeometry(0.06, 0.012, 6, 14, Math.PI), M.dark, 0, 0.23, 0, { ink: 'none' }); k.box(0.04, 0.03, 0.01, S({ color: '#e0b04a', roughness: 0.3, metalness: 0.7 }), 0, 0.2, 0.09, { r: 0.004 }); return noChk(g); }

// ================================================================ CAST ===============================================
const NAVY = '#1f2f5a', GREYW = '#c4c2ba', CREAMW = '#f2ecdc';
export const coachSpec = (o = {}) => ({ bean: true, seed: 431, hat: 'flatcap', hatC: NAVY, hair: '#6a4a2a', hairStyle: 'side', wide: 0.94, costume: { base: GREYW, collar: NAVY, buttons: NAVY, belt: NAVY, buckle: '#d8c8a0', trousers: GREYW, seed: 431 }, sleeve: GREYW, legC: NAVY, shoe: '#17121c', ...o });
export const umpSpec = (i = 0, o = {}) => ({ bean: true, seed: 440 + i, hat: 'flatcap', hatC: '#1a1a22', hair: ['#3a2a22', '#8a6a4a', '#1a1214'][i % 3], hairStyle: 'side', tache: i % 2 === 0, tacheC: ['#3a2a22', '#8a6a4a', '#1a1214'][i % 3], brows: 'thick',
  costume: { base: '#22232c', collar: '#ffffff', cravat: '#17121c', buttons: '#c8b070', trousers: '#22232c', seed: 440 + i }, sleeve: '#22232c', legC: '#22232c', shoe: '#17121c', ...o });
const PH = [{ hair: '#3a2416' }, { hair: '#c8944a', tache: true, tacheC: '#a8743a' }, { hair: '#1a1214' }, { hair: '#6a3a1e' }, { hair: '#e8c060' }, { hair: '#2a1a12', tache: true, tacheC: '#2a1a12' }];
export const playerSpec = (i = 0, o = {}) => { const home = i % 2 === 0, base = home ? CREAMW : '#b8bcc4', trim = home ? NAVY : '#c8202c';
  return { bean: true, seed: 450 + i, hat: 'flatcap', hatC: trim, hairStyle: 'side', ...PH[i % PH.length], costume: { base, collar: trim, buttons: trim, belt: trim, buckle: '#d8c8a0', trousers: base, seed: 450 + i }, sleeve: base, legC: trim, shoe: '#17121c', ...o }; };
const FANS = [{ hat: 'homburg', hatC: '#5a5a66', costume: { base: '#3a3a48', collar: '#ffffff', cravat: '#c8202c' } }, { hat: 'straw', hatC: '#e8c878', costume: { base: '#6a4a3a', collar: '#ffffff', cravat: '#1f3f8a' } }, { hat: 'flatcap', hatC: '#8a7a5a', costume: { base: '#f2f0ea', braces: '#c8202c' } }, { hat: 'bowler', hatC: '#2a2628', costume: { base: '#2a3a5a', collar: '#ffffff', cravat: '#ffd23a' } }];
export const fanSpec = (i = 0, o = {}) => { const F = FANS[i % FANS.length]; return { bean: true, seed: 470 + i, hair: '#3a2a22', hairStyle: 'side', tache: i % 3 === 1, hat: F.hat, hatC: F.hatC, costume: { trousers: '#4a4a58', seed: 470 + i, ...F.costume }, sleeve: F.costume.base, legC: '#4a4a58', shoe: '#2a1a14', ...o }; };
export const docSpec = (o = {}) => ({ bean: true, seed: 481, hat: 'none', hair: '#d8d4cc', hairStyle: 'side', glasses: true, tache: true, tacheC: '#cfcac0', costume: { base: '#b8d2ee', coat: '#fbfbf8', buttons: '#d0d0c8', cravat: '#c83a2a', trousers: '#3a3a4c', seed: 481 }, sleeve: '#fbfbf8', legC: '#3a3a4c', shoe: '#2a1a14', ...o });
export const youngSpec = (o = {}) => ({ bean: true, seed: 482, hat: 'flatcap', hatC: '#8a6a4a', hair: '#8a5a2a', hairStyle: 'side', R: 0.25, top: 1.12, hip: 0.6, costume: { base: '#f6f2ea', braces: '#c8402e', trousers: '#5a6a8a', seed: 482 }, sleeve: '#f6f2ea', legC: '#e8c8b0', shoe: '#5a3a22', ...o });
function torsoOf(c) { let torso = null; c.body.traverse(q => { if (!torso && q.isMesh && q.geometry && q.geometry.type === 'LatheGeometry' && q.material && q.material.map && q.material.map.image && q.material.map.image.width === 512) torso = q; }); return torso; }
// jersey lettering across the chest (the torso canvas front is u = 0.5)
export function uniform(T, c, o = {}) { const tm = torsoOf(c); if (!tm) return c; const cv = tm.material.map.image, x = cv.getContext('2d'), S2 = cv.width, txt = o.text ?? 'PHILLY';
  x.save(); x.font = FONT(o.fs ?? 62); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = o.stroke ?? '#ffffff'; x.fillStyle = o.color ?? NAVY;
  x.translate(S2 / 2, o.y ?? 200); x.scale(1, 1.15); x.strokeText(txt, 0, 0, 230); x.fillText(txt, 0, 0, 230); x.restore();
  if (o.pin !== false) { x.fillStyle = 'rgba(20,20,40,.22)'; for (let u = 0; u < S2; u += 22) x.fillRect(u, 0, 2, S2); }
  tm.material.map.needsUpdate = true; return c; }
function shirtTex(T) { return cache(T, 'shirt38', () => { const S2 = 512, cv = document.createElement('canvas'); cv.width = cv.height = S2; const x = cv.getContext('2d'), r = K.rng(5);
  x.fillStyle = '#f8f6ee'; x.fillRect(0, 0, S2, S2); for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + r() * 0.03})`; x.fillRect(r() * S2, r() * S2, 2 + r() * 4, 1); }
  x.fillStyle = '#e8e4d8'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(S2 / 2, 6); x.lineTo(S2 / 2 + s * 62, 0); x.lineTo(S2 / 2 + s * 50, 64); x.closePath(); x.fill(); x.strokeStyle = 'rgba(26,19,22,.5)'; x.lineWidth = 4; x.stroke(); }
  x.fillStyle = '#c8402e'; for (const s of [-1, 1]) x.fillRect(S2 / 2 + s * 72 - 13, 0, 26, 430);
  x.fillStyle = '#d0cec4'; for (let y = 120; y < 380; y += 50) { x.beginPath(); x.arc(S2 / 2, y, 8, 0, 7); x.fill(); }
  x.fillStyle = GREYW; x.fillRect(0, 430, S2, S2 - 430); x.fillStyle = '#5a3a22'; x.fillRect(0, 416, S2, 26);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; return t; }); }
// c.userData.look('uniform' | 'shirt'): swaps the torso map and the sleeve / shoulder-cap MATERIALS (setLight re-tints the
// stock ones each shot, so never recolour them). Call it at the start of every act that shows the coach.
export function dressCoach(T, c) { c.userData = c.userData || {}; const torso = torsoOf(c), map0 = torso.material.map;
  const armMeshes = ['l', 'r'].flatMap(s => [c.arms[s] && c.arms[s].sleeve, c.arms[s] && c.arms[s].cap]).filter(Boolean).map(m => [m, m.material]); const ALT = new Map();
  c.userData.look = (look = 'uniform') => { const tex = look === 'shirt' ? shirtTex(T) : map0; if (torso.material.map !== tex) { torso.material.map = tex; torso.material.needsUpdate = true; } if (tex !== map0) tex.offset.copy(map0.offset);
    for (const [mesh, m0] of armMeshes) { if (look !== 'shirt') { if (mesh.material !== m0) mesh.material = m0; continue; }
      let am = ALT.get(m0.uuid); if (!am) { const col = new T.Color('#f8f6ee'); am = m0.clone(); am.map = null; am.color.copy(col).multiplyScalar(0.5); if (am.emissive) am.emissive.copy(col).multiplyScalar(0.5); ALT.set(m0.uuid, am); }
      if (mesh.material !== am) mesh.material = am; }
    c.root.updateMatrixWorld(true); };
  return c; }
// a baseball-cap bill for a sticky's flat cap: a flat crescent under the crown, facing the lens with the head card
// (call once after makeSticky; o.color = the cap colour; it follows the hat when it flies off)
export function capBill(T, c, o = {}) { if (!c.hat) return c; const R = c.R || 0.245, w = R * (o.w ?? 1.55), h = R * (o.h ?? 0.3), s = new T.Shape();
  s.moveTo(-w / 2, 0); s.quadraticCurveTo(0, h * 0.35, w / 2, 0); s.quadraticCurveTo(w * 0.42, -h * 0.9, 0, -h); s.quadraticCurveTo(-w * 0.42, -h * 0.9, -w / 2, 0);
  const col = new T.Color(o.color ?? c.spec.hatC ?? '#1f2f5a').multiplyScalar(0.78);
  const m = new T.Mesh(new T.ShapeGeometry(s, 16), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }));
  const ink = new T.Mesh(new T.ShapeGeometry(s, 16).scale(1.08, 1.25, 1), new T.MeshBasicMaterial({ color: '#17121c', side: T.DoubleSide }));
  m.position.set(0, (o.y ?? -0.13), (o.z ?? 0.22)); ink.position.set(0, (o.y ?? -0.13) + h * 0.04, (o.z ?? 0.22) - 0.004);
  for (const q of [m, ink]) { q.userData.noCheck = true; q.userData.noInk = true; q.castShadow = false; c.hat.add(q); }
  c.userData = c.userData || {}; c.userData.bill = m; return c; }
