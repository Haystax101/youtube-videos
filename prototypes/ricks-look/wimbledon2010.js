// READY: grassCourt tennisBall racket gamesTally (also: COURT PEOPLE loadCast person castSpec whites holdRacket ballTrail serveAt
//   serveBall rallyBall hudPlace HOOK HOOK_CAM hookCam hookStage label)
// 2010 grass-court tennis sets, props and cast for ep 057 "This tennis match lasted three days and broke the scoreboard" (part A).
// An OUTSIDE GRASS COURT in the spirit of a small club show court (Court 18 feel): NO real club logo, crest or sponsor; the
// accents are invented dark green and purple. The scoreboard is a generic LED-style board (no maker's name). People are rigged
// 3D Rocketbox people (MIT), generic, NOT likenesses; the players' clothes are repainted tennis white (whites()).
// 1 unit = 1 m, y up. Every update is a pure function of its arguments (frames render out of order).
//
//   import * as WB from '../../prototypes/ricks-look/wimbledon2010.js';
// ---- SET ----
//   WB.grassCourt(T, o) OUTDOOR (any page env: day / golden / gloom / night). Court centred at the origin, long axis z
//     (baselines z = +-11.885, doubles sidelines x = +-5.485, singles +-4.115, net along x at z = 0). Worn brown baseline patches,
//     mown stripes, crisp white lines. Dark green walls round the grass (x +-9.6, z +-18.3) with a purple top band and ivy, a net
//     with posts, the umpire's high chair at x -7.3 (seat faces +x), players' chairs and drinks either side of it, a steep stand
//     along +x (8 rows) and small stands at both ends, card crowd (summer hats), trees, a cream club pavilion behind +z.
//     SCOREBOARD at the -z end (left of centre, face toward +z, above the back wall): two rows (names, SETS, GAMES).
//       G.userData.board.set({ names: ['ISNER', 'MAHUT'], sets: [2, 2], games: [59, 59], serve: 0|1|-1, glitch 0..1, dark 0..1, t })
//       (redraws only when the look changes; glitch scrambles strips and digits, dark fades it to black). Shorthands:
//       G.userData.score(sets, games, o) / .freeze(k, t) / .dark(k).
//     TECH PLATFORM behind the scoreboard (open air, below and behind the board): a desk with three monitors that mirror the board
//       face (marks.tech: the technician's spot, faces -z toward a camera behind; marks.techCam: a camera spot).
//     COVERS: G.userData.cover(k, t): a green tarp pulled from the -z baseline toward +z (k 0..1 of the court), leading edge at
//       G.userData.coverEdge(k) (z); billows. Hidden at k = 0.
//     update(t, s): s.crowd = { cheer, sign, bored, stand, fill } (0..1 shares; fill = how many seats are taken, default 1; near = no cards within this many metres of the camera, default 3.5) or
//       fn(t) -> that. Rows: sitting and clapping / cheering (arms and hats up) / placards ("WE WANT", "MORE!") / bored (yawning).
//       Set G.userData.cam = the page camera once (cards turn to it and vanish within 3.5 m of it).
//     marks (set-local): centre, serveA (deuce side of the -z baseline: the hook server, faces +z), serveB (+z baseline), umpire
//       (umpire chair platform, sit with seat 0.5, faces +x), chairA / chairB (players' chairs), gate (the players' gate in the -x
//       wall at z = -6), board (scoreboard face centre), tech, techCam, standX (front row of the +x stand), kids [4] (ball kids'
//       spots: net posts and baseline corners), judges [2].
// ---- PROPS ----
//   WB.tennisBall(T, o)  yellow felt ball with a white seam (o.r radius, default 0.045: a 1.3x read-on-a-phone cheat).
//   WB.ballTrail(T, o)   a thin tapering ribbon: userData.set(points[], cam) (points newest first; hidden with < 2 points).
//   WB.racket(T, o)      0.685 m racket: origin at the grip, +y toward the head, string face normal +z. o.frame colour.
//   WB.holdRacket(R, grip, headDir, faceN)  places it from world vectors.
//   WB.gamesTally(T)     an on-screen graphic (a Sprite with depthTest off): two rows of game chips, optional badge.
//     userData.set({ names, a, b, popA, popB (0..1 scale of the newest chip), slots (7), badge: text, badgeK 0..1, cross 0..1,
//       tick 0|1|-1 (row that has won the set: green tick), note: small text under the rows, noteK })
//     WB.hudPlace(spr, cam, sx, sy, h): pins a sprite to the screen (sx, sy in -1..1, h = share of frame height); call after the camera.
// ---- CAST (3D people; people3d.js) ----
//   WB.PEOPLE role -> Rocketbox model: tall (Male_Adult_01, scale 1.13: the very tall server), player2 (Male_Adult_14), umpire
//     (Business_Male_02, navy blazer), ballKid [2] (Male_Child_01, Female_Child_01: repainted purple), lineJudge [2]
//     (Business_Female_01, Business_Male_03), fan [4] (Female_Adult_01, Male_Adult_06, Female_Adult_08, Male_Adult_09), tech
//     (Delivery_Male_01: check shirt), ground [2] (Gardener_Male_01, Wood_Male_01: groundstaff).
//   await WB.loadCast(T, P3, ['tall', 'player2', 'fan:*'])   WB.person(T, makeSticky, P3, role, o) (whites applied for players).
// ---- MOTION ----
//   WB.serveAt(t, TH, o) -> { hl, hr, head (racket head dir, body space), face, lean, toss (ball pos, body space, before contact) }
//     a right-hander's serve keyed to the contact time TH (body space: x right, y up, z forward). Swing speed is kept under the
//     steady-motion jolt limit (people3d.js) so the arm never smears.
//   WB.serveBall(t, TH, from, to, o) world pos of a served ball (toss from the server's hand, then a fast flat arc to `to`).
//   WB.rallyBall(t, hits[]) world pos of a ball in a rally: hits = [{ t, p (V3) }], straight-ish arcs with a bounce between.
// ---- HOOK ----
//   WB.HOOK, WB.HOOK_CAM, WB.hookCam(G, tl), WB.hookStage(tl, ctx): frame 1: the exhausted tall server mid-serve on the worn
//     baseline, ball in the air, the 59-59 scoreboard behind him. ctx = { G, server, racket, ball, trail, cam, TH }.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { label as sbLabel } from './browns1951.js';
export const label = sbLabel;

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
const sh = K.shade;
const INK = '#17121c';
const FONT = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; if (draw) draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const hidden = (o) => { o.traverse(q => { q.userData.inkClass = 'hidden'; q.userData.noCheck = true; q.userData.noFit = true; q.userData.keep = true; }); return o; };
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.7, ...o });

export const COURT = { HX: 5.485, HXS: 4.115, HZ: 11.885, SL: 6.40, EX: 9.6, EZ: 18.3, WALL: 2.3, SIDE: 1.05 };
const GREEN = '#1d4a33', GREEN_D = '#143626', PURPLE = '#5b2a86';

function mats(T) { T0 = T; return cache(T, 'mWB', () => {
  const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE);
  const canvasW = K.paint(T, 512, 256, (x, hx, w, h) => { const r = K.rng(11); x.fillStyle = GREEN; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = sh(GREEN, 0.86 + r() * 0.24); x.fillRect(r() * w, r() * h, 2 + r() * 4, 1 + r() * 2); }
    for (let i = 0; i < 9; i++) { hx.fillStyle = '#9a9a9a'; hx.fillRect(i * w / 9, 0, 3, h); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i * w / 9, 0, 3, h); } }, { strength: 0.8 });
  const stoneT = K.paint(T, 256, 256, (x, hx, w, h) => { const r = K.rng(5); x.fillStyle = '#c8c4b8'; x.fillRect(0, 0, w, h); hx.fillStyle = '#909090'; hx.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = sh('#c8c4b8', 0.85 + r() * 0.3); x.fillRect(r() * w, r() * h, 3, 3); } }, { strength: 0.6 });
  return {
    canvas: S({ map: canvasW.map, normalMap: canvasW.normalMap || null, normalScale: NS, roughness: 0.9 }), green: S({ color: GREEN, roughness: 0.55 }), greenD: S({ color: GREEN_D, roughness: 0.6 }),
    greenL: S({ color: '#2f6a48', roughness: 0.55 }), purple: S({ color: PURPLE, roughness: 0.5 }), white: S({ color: '#f6f6f0', roughness: 0.5 }), line: S({ color: '#ffffff', roughness: 0.6 }),
    cream: S({ color: '#efe4c8', roughness: 0.75 }), stone: S({ map: stoneT.map, roughness: 0.9 }), seat: S({ color: '#24583c', roughness: 0.5 }), seatD: S({ color: '#1a3f2b', roughness: 0.55 }),
    steel: S({ color: '#aab2ba', roughness: 0.35, metalness: 0.6 }), dark: S({ color: '#23262c', roughness: 0.5 }), black: S({ color: '#141418', roughness: 0.45 }),
    wood: S({ color: '#a8743e', roughness: 0.6 }), woodD: S({ color: '#6a4424', roughness: 0.65 }), roof: S({ color: '#3f5f4a', roughness: 0.7 }), glass: S({ color: '#6f94b8', roughness: 0.15, metalness: 0.3 }),
    leaf: S({ color: '#3d7d36', roughness: 0.9 }), leafD: S({ color: '#2c5f2a', roughness: 0.9 }), trunk: S({ color: '#6a4a32', roughness: 0.9 }), gravel: S({ color: '#b9ad94', roughness: 0.95 }),
    towel: S({ color: '#f4f2ec', roughness: 0.95 }), towelP: S({ color: '#6d3a96', roughness: 0.95 }), bottle: S({ color: '#c8e8ff', roughness: 0.15, metalness: 0.05 }), cap: S({ color: '#2a8a4a', roughness: 0.4 }),
    tarp: S({ color: '#5fae7a', roughness: 0.3, side: T.DoubleSide }), net: S({ color: '#1a1a1e', roughness: 0.8, side: T.DoubleSide, alphaTest: 0.5, transparent: false }),
    felt: S({ color: '#d8f03a', roughness: 0.95 }), crt: S({ color: '#30323a', roughness: 0.4 }), cable: S({ color: '#202024', roughness: 0.6 }),
  }; }); }

// ================================================================ CAST ================================================================
export const PEOPLE = { tall: 'Male_Adult_01', player2: 'Male_Adult_14', umpire: 'Business_Male_02', ballKid: ['Male_Child_01', 'Female_Child_01'], lineJudge: ['Business_Female_01', 'Business_Male_03'],
  fan: ['Female_Adult_01', 'Male_Adult_06', 'Female_Adult_08', 'Male_Adult_09'], tech: 'Delivery_Male_01', ground: ['Gardener_Male_01', 'Wood_Male_01'] };
const SEEDS = { tall: 571, player2: 572, umpire: 573, ballKid: 580, lineJudge: 585, fan: 590, tech: 598, ground: 600 };
const SCALE = { tall: 1.13, player2: 1.02, ballKid: 1.0 };
const PAINT = { tall: '#f7f7f2', player2: '#f7f7f2', ballKid: '#3f2c78' };
export const castSpec = (role, i = 0) => ({ bean: true, seed: (SEEDS[role] || 610) + i, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#f4f4f0' } });
const modelOf = (role, i = 0) => { const m = PEOPLE[role]; return Array.isArray(m) ? m[i % m.length] : m; };
export async function loadCast(T, P3, roles) { const names = new Set(); for (const r of roles) { const [role, i] = r.split(':'); if (i === '*') [].concat(PEOPLE[role]).forEach(n => names.add(n)); else names.add(modelOf(role, +(i || 0))); } await P3.load(T, [...names]); }
export function person(T, makeSticky, P3, role, o = {}) { const i = o.i || 0, model = modelOf(role, i);
  const c = P3.person(T, makeSticky(T, castSpec(role, i)), model, { seed: (SEEDS[role] || 610) + i, scale: o.scale ?? SCALE[role], tint: o.tint, look3d: o.look3d }); c.role = role;
  const paint = o.paint ?? PAINT[role]; if (paint) whites(T, c, paint, model); return c; }
// repaint the clothes of a person (every non-skin pixel of the body texture) in one colour, keeping the fabric shading:
// tennis whites for the players, a purple kit for the ball kids.
export function whites(T, c, colour = '#f7f7f2', key = '') { const col = new T.Color(colour), cr = col.r, cg = col.g, cb = col.b;
  c.root.traverse(o => { if (!o.isSkinnedMesh || o.material.name !== 'body' || !o.material.map) return; const m = o.material, src = m.map;
    const tex = cache(T, 'paint|' + key + '|' + colour, () => { const img = src.image, w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h), p = d.data, light = cr + cg + cb > 2.4;
      for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2]; if (r + g + b < 24) continue;   // atlas background
        const hue = r > g && g >= b ? 60 * (g - b) / Math.max(1, r - b) : 99, skin = r > 55 && r - b > 30 && hue < 27 && g > r * 0.45; if (skin) continue;
        const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, s = light ? 0.8 + 0.2 * Math.sqrt(l) : 0.55 + 0.6 * Math.sqrt(l);
        p[i] = Math.min(255, cr * 255 * s); p[i + 1] = Math.min(255, cg * 255 * s); p[i + 2] = Math.min(255, cb * 255 * s); }
      x.putImageData(d, 0, 0); const t = new T.CanvasTexture(cv); t.colorSpace = src.colorSpace; t.flipY = src.flipY; t.wrapS = src.wrapS; t.wrapT = src.wrapT; t.anisotropy = 8; return t; });
    m.map = tex; m.needsUpdate = true; });
  return c; }

// ================================================================ CROWD CARDS ================================================================
// atlas 8 variants x 4 rows: 0 sitting / clapping, 1 cheering (arms and hats up, mouth open), 2 PLACARD held up ("WE WANT" /
// "MORE!"), 3 bored (yawning, a hand at the mouth). Summer crowd: panamas, sunhats, caps, pastel shirts. cell 128 x 256.
const NR = 4;
const FANS = [
  { body: '#f2f0ea', hat: 'panama', hatC: '#efe0b0', band: '#2a3a6a' }, { body: '#7ab8e8', hat: 'sunhat', hatC: '#f6eed0', band: '#e0508a', dress: true }, { body: '#e86a5a', hat: 'cap', hatC: '#ffffff' },
  { body: '#f6d24a', hat: 'none', hair: '#3a2416', dress: true }, { body: '#9ad08a', hat: 'panama', hatC: '#e8d8a8', band: PURPLE }, { body: '#ffffff', hat: 'none', hair: '#8a5a2a' },
  { body: '#e88ab8', hat: 'sunhat', hatC: '#ffffff', band: '#2a8a4a', dress: true }, { body: '#3a5aa8', hat: 'cap', hatC: '#2a8a4a' }];
const SIGNS = ['WE WANT', 'MORE!', 'MORE!', 'WE WANT', 'MORE!', 'WE WANT', 'MORE!', 'MORE!'];
function crowdAtlas(T) { return cache(T, 'crowdWB', () => canvasTex(T, 1024, 256 * NR, (x) => {
  for (let v = 0; v < 8; v++) for (let row = 0; row < NR; row++) { const Sv = FANS[v]; x.save(); x.translate(v * 128, row * 256);
    const limb = (pts, c = '#f2d6c0') => { x.strokeStyle = INK; x.lineWidth = 12; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.strokeStyle = c; x.lineWidth = 6; x.stroke(); };
    const up = row === 1, sign = row === 2, bored = row === 3;
    limb([[54, 244], [56, 180]], '#c8b8a8'); limb([[74, 244], [72, 180]], '#c8b8a8');
    if (Sv.dress) { x.beginPath(); x.moveTo(36, 150); x.lineTo(92, 150); x.lineTo(102, 214); x.lineTo(26, 214); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    x.beginPath(); x.ellipse(64, 150, 30, 52, 0, Math.PI, 0); x.lineTo(30, 186); x.lineTo(98, 186); x.closePath(); x.fillStyle = Sv.body; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (!Sv.dress) { x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(50, 102); x.lineTo(64, 120); x.lineTo(78, 102); x.closePath(); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(74, 110, 20, 74);
    if (up) { limb([[40, 118], [26, 80], [22, 46]]); limb([[88, 118], [104, 80], [108, 46]]); }
    if (sign) { limb([[40, 118], [26, 84], [30, 40]]); limb([[88, 118], [102, 84], [98, 40]]); }
    // head
    x.beginPath(); x.ellipse(64, 84, 36, 33, 0, 0, TAU); x.fillStyle = '#fbfbf8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    if (Sv.hair && Sv.hat === 'none') { x.fillStyle = Sv.hair; x.beginPath(); x.ellipse(64, 66, 34, 16, 0, Math.PI, 0); x.fill(); x.stroke(); }
    x.fillStyle = INK; x.strokeStyle = INK;
    if (bored) { x.lineWidth = 4; for (const s2 of [-1, 1]) { x.beginPath(); x.moveTo(64 + s2 * 12 - 6, 84); x.lineTo(64 + s2 * 12 + 6, 84); x.stroke(); } x.beginPath(); x.ellipse(64, 104, 9, 12, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); }
    else { for (const s2 of [-1, 1]) { x.beginPath(); x.ellipse(64 + s2 * 12, 84, 4.5, 6, 0, 0, TAU); x.fill(); } }
    x.lineWidth = 4; x.beginPath(); if (up || sign) { x.ellipse(64, 103, 8, 7, 0, 0, TAU); x.fillStyle = '#7a2a3a'; x.fill(); x.stroke(); } else if (!bored) { x.moveTo(54, 100); x.quadraticCurveTo(64, 108, 74, 100); x.stroke(); }
    if (!up && !sign && !bored) { limb([[42, 120], [44, 160], [60, 166]]); limb([[86, 120], [84, 160], [68, 166]]); }
    if (bored) { limb([[42, 120], [44, 160], [60, 168]]); limb([[86, 122], [92, 140], [74, 108]]); x.fillStyle = '#f2d6c0'; x.beginPath(); x.ellipse(72, 106, 9, 8, 0, 0, TAU); x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); }
    // hats (lifted in the cheering row)
    x.lineWidth = 5; x.strokeStyle = INK; const lift = up && Sv.hat !== 'cap' && Sv.hat !== 'none', hy = lift ? -40 : 0, hx = lift ? 38 : 0;
    x.save(); x.translate(hx, hy);
    if (Sv.hat === 'panama') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 62, 44, 9, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(42, 62); x.lineTo(45, 40); x.quadraticCurveTo(64, 32, 83, 40); x.lineTo(86, 62); x.closePath(); x.fill(); x.stroke(); x.fillStyle = Sv.band; x.fillRect(43, 52, 42, 8); }
    if (Sv.hat === 'sunhat') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 64, 54, 12, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.ellipse(64, 60, 30, 22, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.fillStyle = Sv.band; x.fillRect(35, 52, 58, 7); }
    if (Sv.hat === 'cap') { x.fillStyle = Sv.hatC; x.beginPath(); x.ellipse(64, 62, 36, 26, 0, Math.PI, 0); x.fill(); x.stroke(); x.beginPath(); x.ellipse(84, 64, 26, 6, 0, 0, TAU); x.fill(); x.stroke(); }
    x.restore();
    if (sign) { x.save(); x.translate(64, 30); x.rotate((v % 3 - 1) * 0.08); x.fillStyle = '#ffffff'; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.rect(-58, -26, 116, 46); x.fill(); x.stroke();
      x.fillStyle = v % 2 ? '#d8261c' : PURPLE; x.font = FONT(SIGNS[v].length > 5 ? 22 : 30); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(SIGNS[v], 0, -2, 106); x.restore(); }
    x.restore(); } })); }
function crowdCards(T, list) { const geo = new T.PlaneGeometry(0.9, 1.8); geo.translate(0, 0.9, 0);
  const cell = new T.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute('aCell', cell);
  const m = new T.MeshBasicMaterial({ map: crowdAtlas(T), alphaTest: 0.5, side: T.DoubleSide, color: '#ffffff' });
  m.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec2 aCell;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vMapUv = (vMapUv + vec2(aCell.x, ${(NR - 1).toFixed(1)} - aCell.y)) * vec2(0.125, ${(1 / NR).toFixed(6)});`); };
  m.customProgramCacheKey = () => 'crowdWB';
  const mesh = new T.InstancedMesh(geo, m, list.length); mesh.frustumCulled = false; mesh.userData.noCheck = mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), Sc = new T.Vector3(), inv = new T.Matrix4(), lc = new T.Vector3();
  mesh.userData.update = (t, camW, q = {}) => { mesh.updateMatrixWorld(true); inv.copy(mesh.matrixWorld).invert(); if (camW) lc.copy(camW).applyMatrix4(inv); else lc.set(0, 3, 0);
    const sign = q.sign ?? 0, bored = q.bored ?? 0, cheer = q.cheer ?? 0.12, stand = q.stand ?? 0, fill = q.fill ?? 1, near = q.near ?? 3.5;
    list.forEach((p, i) => { const c = p.c; let row = 0, a = sign; if (c < a) row = 2; else if (c < (a += bored * (1 - sign))) row = 3; else if (c < a + cheer * (1 - a)) row = 1;
      const act = row === 1 || row === 2, j = row === 1 ? Math.max(0, Math.sin(t * 7 * p.f + p.ph)) * 0.12 : row === 2 ? Math.abs(Math.sin(t * 4.5 * p.f + p.ph)) * 0.1 : Math.sin(t * 1.4 * p.f + p.ph) * 0.012;
      const st = act ? clamp(stand * 1.3 - c * 0.3) : 0, sink = -0.5 * (1 - st);
      const yaw = Math.atan2(lc.x - p.x, lc.z - p.z), dc = Math.hypot(lc.x - p.x, lc.z - p.z, lc.y - p.y), roll = row === 2 ? Math.sin(t * 4.5 * p.f + p.ph) * 0.09 : row === 3 ? 0.08 * Math.sin(t * 0.7 + p.ph) : Math.sin(t * 2.2 * p.f + p.ph) * (0.03 + 0.05 * (act ? 1 : 0));
      E.set(0, yaw, roll); Q.setFromEuler(E); P.set(p.x, p.y + j + sink, p.z); const s = dc < near || p.e > fill ? 1e-4 : p.s; Sc.set(s * (p.flip ? -1 : 1), s, s); M4.compose(P, Q, Sc); mesh.setMatrixAt(i, M4); cell.setXY(i, p.v, row); });
    mesh.instanceMatrix.needsUpdate = true; cell.needsUpdate = true; };
  mesh.userData.update(0, null, {}); return mesh; }

// ================================================================ SCOREBOARD FACE ================================================================
const BW = 1024, BH = 600;
function drawBoard(x, st) { const t = st.t || 0, gl = st.glitch || 0, dk = st.dark || 0, names = st.names || ['ISNER', 'MAHUT'], sets = st.sets || [0, 0], games = st.games || [0, 0];
  x.save(); x.fillStyle = '#0f2418'; x.fillRect(0, 0, BW, BH); x.strokeStyle = '#2f6a48'; x.lineWidth = 10; x.strokeRect(10, 10, BW - 20, BH - 20);
  x.fillStyle = '#ffffff'; x.font = FONT(46); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COURT 18', BW / 2, 62);
  x.font = FONT(40); x.fillStyle = '#b8d8c0'; x.fillText('SETS', 640, 132); x.fillText('GAMES', 860, 132);
  x.fillStyle = '#2f6a48'; x.fillRect(30, 160, BW - 60, 4); x.fillRect(560, 160, 4, 400); x.fillRect(720, 160, 4, 400);
  const rnd = (i) => hash(i, Math.floor(t * 15));
  [0, 1].forEach(r => { const y = 260 + r * 200; x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = FONT(100); x.fillText(names[r], 92, y, 450);
    if (st.serve === r) { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(56, y, 17, 0, TAU); x.fill(); }
    x.textAlign = 'center'; x.fillStyle = '#ffd23a'; x.font = FONT(150); x.fillText(String(sets[r]), 640, y + 6);
    let g = String(games[r]); if (gl > 0.25) g = g.split('').map((ch, i) => (rnd(r * 7 + i) < gl * 0.6 ? '0123456789#?'[Math.floor(rnd(r * 13 + i + 3) * 12)] : ch)).join('');
    x.font = FONT(g.length > 2 ? 150 : 190); x.fillText(g, 860, y + 6, 280); });
  x.restore();
  if (gl > 0) { // scrambled strips, colour blocks, scan noise
    const cv = x.canvas, n = 14; for (let i = 0; i < n; i++) { if (rnd(i + 40) > 0.25 + gl * 0.6) continue; const y = Math.floor(rnd(i + 60) * BH), hh = 8 + rnd(i + 80) * 50 * gl, dx = (rnd(i + 90) - 0.5) * 260 * gl;
      x.drawImage(cv, 0, y, BW, hh, dx, y, BW, hh); }
    for (let i = 0; i < 10 * gl; i++) { x.fillStyle = ['#ff3a6a', '#3affb0', '#ffffff', '#3a8aff'][i % 4]; x.globalAlpha = 0.5 + 0.5 * rnd(i + 120); x.fillRect(rnd(i + 130) * BW, rnd(i + 140) * BH, 20 + rnd(i + 150) * 160 * gl, 4 + rnd(i + 160) * 14); }
    x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < BH; y += 6) x.fillRect(0, y, BW, 2); }
  if (dk > 0) { x.fillStyle = `rgba(4,8,6,${clamp(dk)})`; x.fillRect(0, 0, BW, BH); } }
function boardFace(T) { const tex = canvasTex(T, BW, BH); let key = '';
  const set = (st = {}) => { const k = JSON.stringify([st.names, st.sets, st.games, st.serve, +(st.glitch || 0).toFixed(2), +(st.dark || 0).toFixed(2), st.glitch > 0 ? Math.floor((st.t || 0) * 15) : 0]); if (k === key) return; key = k; drawBoard(tex.userData.ctx, st); tex.needsUpdate = true; };
  set({}); return { tex, set }; }

// ================================================================ SET ================================================================
function courtTex(T) { return cache(T, 'courtWB', () => { const W = 1024, H = 2048, { EX, EZ } = COURT; return canvasTex(T, W, H, (x) => { const r = K.rng(21), px = (X) => (X + EX) / (2 * EX) * W, pz = (Z) => (Z + EZ) / (2 * EZ) * H;
  x.fillStyle = '#5aa83c'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 24; i++) { x.fillStyle = i % 2 ? '#62b444' : '#4f9a36'; x.fillRect(0, i * H / 24, W, H / 24 + 1); }   // mown bands across the court
  for (let i = 0; i < 26000; i++) { x.fillStyle = sh('#5aa83c', 0.82 + r() * 0.36); x.globalAlpha = 0.35; x.fillRect(r() * W, r() * H, 1.5, 3 + r() * 3); } x.globalAlpha = 1;
  // worn baseline patches (day two of the championships): dusty brown in front of and behind each baseline centre, and a path to the net
  for (const sd of [-1, 1]) { const zc = sd * COURT.HZ; for (let i = 0; i < 46; i++) { const ox = (r() - 0.5) * 6.2 * (1 - r() * 0.3), oz = (r() - 0.35) * 2.6 * sd, rr = 0.5 + r() * 1.3; const g = x.createRadialGradient(px(ox), pz(zc + oz), 0, px(ox), pz(zc + oz), rr * W / (2 * EX));
      g.addColorStop(0, 'rgba(170,140,88,0.55)'); g.addColorStop(0.6, 'rgba(150,140,80,0.3)'); g.addColorStop(1, 'rgba(120,140,70,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    for (let i = 0; i < 14; i++) { const oz = zc - sd * (1.5 + r() * 4.5), ox = (r() - 0.5) * 1.6; const g = x.createRadialGradient(px(ox), pz(oz), 0, px(ox), pz(oz), 0.9 * W / (2 * EX)); g.addColorStop(0, 'rgba(160,150,90,0.3)'); g.addColorStop(1, 'rgba(160,150,90,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    for (let i = 0; i < 2400; i++) { const ox = (r() - 0.5) * 5, oz = zc + (r() - 0.4) * 2.2 * sd; x.fillStyle = r() < 0.5 ? 'rgba(120,96,60,.5)' : 'rgba(196,170,120,.45)'; x.fillRect(px(ox), pz(oz), 2, 2); } } }); }); }
function ivyTex(T) { return cache(T, 'ivyWB', () => canvasTex(T, 512, 256, (x, w, h) => { const r = K.rng(31); x.clearRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const cx = r() * w, cy = h * (0.25 + 0.75 * Math.pow(r(), 0.6)), s = 5 + r() * 9; x.fillStyle = sh(['#2f6a2a', '#3d7d36', '#4f8f3a', '#27552a'][i % 4], 0.85 + r() * 0.3);
    x.beginPath(); x.moveTo(cx, cy - s); x.quadraticCurveTo(cx + s, cy - s * 0.2, cx, cy + s * 0.6); x.quadraticCurveTo(cx - s, cy - s * 0.2, cx, cy - s); x.fill(); } })); }
function netTex(T) { return cache(T, 'netWB', () => { const t = canvasTex(T, 256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#141418'; x.lineWidth = 2.2; for (let i = 0; i <= w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j <= h; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(12.8 / 2.05, 1); return t; }); }
function signTex(T, txt, o = {}) { return canvasTex(T, o.w ?? 512, o.h ?? 128, (x, w, h) => { x.fillStyle = o.bg ?? GREEN; x.fillRect(0, 0, w, h); x.fillStyle = o.ink ?? '#ffffff'; x.font = FONT(o.fs ?? 70); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 3, w - 30); }); }
function tree(T, k, x, z, s, M) { k.cyl(0.2 * s, 0.28 * s, 3.4 * s, M.trunk, x, 1.7 * s, z, { seg: 8 }); const r = K.rng(Math.round(x * 13 + z * 7));
  for (let i = 0; i < 6; i++) k.sph((1.5 + r() * 0.8) * s, i % 2 ? M.leaf : M.leafD, x + (r() - 0.5) * 1.8 * s, (4.0 + r() * 1.8) * s, z + (r() - 0.5) * 1.8 * s, { seg: 10, seg2: 8, ink: 'box' }); }

export function grassCourt(T, o = {}) { const M = mats(T), root = new T.Group(); root.name = 'grassCourt'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], upd = [];
  const { HX, HXS, HZ, SL, EX, EZ, WALL, SIDE } = COURT;
  // ---- ground: the grass enclosure (painted), surround gravel and lawn ----
  if (!o.noGround) { const g = new T.PlaneGeometry(2 * EX, 2 * EZ);   // noGround: the page lays its own grass (turf.js)
    g.rotateX(-Math.PI / 2); k.mesh(g, S({ map: courtTex(T), roughness: 0.95 }), 0, 0, 0, { ink: 'none', cast: false, cls: 'silhouette' }); }
  k.box(140, 0.1, 140, M.leafD, 0, -0.06, 0, { r: 0, ink: 'none', cast: false });
  // ---- lines (crisp boxes) ----
  const LW = 0.05, ln = (x0, z0, x1, z1, w = LW) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, lx = Math.abs(x1 - x0) || w, lz = Math.abs(z1 - z0) || w; k.box(lx + (x0 === x1 ? 0 : w), 0.006, lz + (z0 === z1 ? 0 : w), M.line, cx, 0.004, cz, { r: 0, ink: 'none', cast: false }); };
  for (const sd of [-1, 1]) { ln(-HX, sd * HZ, HX, sd * HZ, 0.1); ln(sd * HX, -HZ, sd * HX, HZ); ln(sd * HXS, -HZ, sd * HXS, HZ); ln(-HXS, sd * SL, HXS, sd * SL); ln(0, sd * HZ, 0, sd * (HZ - 0.1)); }
  ln(0, -SL, 0, SL);
  // ---- net: posts, sagging mesh, white tape, centre strap ----
  const NX = HX + 0.914, NY0 = 1.07, NYC = 0.914, netY = (x) => lerp(NYC, NY0, Math.pow(Math.abs(x) / NX, 1.6));
  for (const sd of [-1, 1]) { k.cyl(0.04, 0.045, NY0 + 0.04, M.green, sd * NX, (NY0 + 0.04) / 2, 0, { seg: 12 }); k.sph(0.05, M.green, sd * NX, NY0 + 0.05, 0, { seg: 10 }); k.cyl(0.02, 0.02, 0.06, M.steel, sd * NX, 0.5, 0.06, { rot: [Math.PI / 2, 0, 0], seg: 8 }); }
  { const N = 40, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const x = -NX + 2 * NX * i / N, top = netY(x); pos.push(x, top - 0.05, 0, x, 0.03, 0); uv.push(i / N, 1, i / N, 0); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = M.net.clone(); m.map = netTex(T); m.alphaMap = null; const mesh = k.mesh(g, m, 0, 0, 0, { ink: 'none', cast: false, keep: true }); mesh.userData.noFit = true; mesh.userData.noCheck = true;
    const pts = []; for (let i = 0; i <= 20; i++) { const x = -NX + 2 * NX * i / 20; pts.push([x, netY(x) - 0.025, 0]); } k.tube(pts, 0.03, M.white, { segs: 60, radial: 6, cast: false });
    k.box(0.05, NYC - 0.03, 0.012, M.white, 0, (NYC - 0.03) / 2, 0, { r: 0, ink: 'none' }); }
  // ---- walls round the grass: dark green canvas, purple top band, ivy on the long sides ----
  // tall dark backdrops behind the baselines, low walls along the sides (the side stands look over them)
  const wall = (x0, z0, x1, z1, Hh = WALL) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), g = k.group((x0 + x1) / 2, 0, (z0 + z1) / 2, -a);
    k.box(L, Hh, 0.18, M.canvas, 0, Hh / 2, 0, { p: g, r: 0.01, cls: 'silhouette' }); k.box(L, 0.12, 0.22, M.purple, 0, Hh - 0.06, 0, { p: g, r: 0.01 }); k.box(L, 0.08, 0.26, M.greenD, 0, Hh + 0.04, 0, { p: g, r: 0.01 }); return g; };
  wall(-EX, -EZ, EX, -EZ); wall(-EX, EZ, EX, EZ); wall(-EX, -EZ, -EX, EZ, SIDE); wall(EX, -EZ, EX, EZ, SIDE);
  // the players' gate in the -x wall at z = -6 (a darker inset door, open a little)
  k.box(0.06, SIDE - 0.1, 1.4, M.greenD, -EX + 0.12, (SIDE - 0.1) / 2, -6, { r: 0.01 });
  // ivy over the -x wall and the ends (planes with leaf cut-outs, standing just proud of the canvas)
  { const im = new T.MeshStandardMaterial({ map: ivyTex(T), alphaTest: 0.5, roughness: 0.9, side: T.DoubleSide });
    for (const [x, z, ry, L, Hh] of [[-EX + 0.1, -12, Math.PI / 2, 9, SIDE], [-EX + 0.1, 11, Math.PI / 2, 12, SIDE], [-6.5, EZ - 0.1, Math.PI, 5, WALL], [6.8, -EZ + 0.1, 0, 5, WALL]]) { const p = k.mesh(new T.PlaneGeometry(L, Hh + 0.3), im, x, (Hh + 0.3) / 2 - 0.1, z, { rot: [0, ry, 0], ink: 'none', cast: false }); p.userData.noCheck = true; p.userData.noFit = true; } }
  // small white court number plates on the end walls
  for (const sd of [-1, 1]) { const p = k.mesh(new T.PlaneGeometry(0.9, 0.45), S({ map: signTex(T, '18', { w: 256, h: 128, fs: 92 }), roughness: 0.6 }), 7.4 * sd, 1.5, -sd * (EZ - 0.1), { rot: [0, sd > 0 ? 0 : Math.PI, 0], ink: 'none', cast: false }); p.userData.noCheck = true; }
  // ---- umpire's high chair (x -7.3, z 0, seat facing +x) + players' chairs, drinks, towels ----
  const UX = -7.3, UPLAT = 1.45;
  { const g = k.group(UX, 0, 0, Math.PI / 2);
    for (const [sx, sz] of [[-0.42, -0.35], [0.42, -0.35], [-0.42, 0.42], [0.42, 0.42]]) k.box(0.07, UPLAT, 0.07, M.green, sx, UPLAT / 2, sz, { p: g, r: 0.01 });
    for (const y of [0.45, 0.95]) { k.box(0.9, 0.05, 0.05, M.green, 0, y, -0.35, { p: g, r: 0.01 }); k.box(0.9, 0.05, 0.05, M.green, 0, y, 0.42, { p: g, r: 0.01 }); }
    k.box(1.0, 0.08, 1.45, M.green, 0, UPLAT, 0.18, { p: g, r: 0.015 }); k.box(0.7, 0.06, 0.7, M.seatD, 0, UPLAT + 0.45, -0.2, { p: g, r: 0.02 });
    k.box(0.6, 0.45, 0.06, M.seatD, 0, UPLAT + 0.75, -0.52, { p: g, r: 0.02 }); for (const sx of [-0.32, 0.32]) k.box(0.05, 0.75, 0.05, M.green, sx, UPLAT + 0.38, -0.5, { p: g, r: 0.01 });
    k.box(1.0, 0.55, 0.05, M.green, 0, UPLAT + 0.3, 0.88, { p: g, r: 0.012 }); k.box(0.5, 0.04, 0.3, M.greenD, 0, UPLAT + 0.6, 0.76, { p: g, r: 0.01 });   // the front panel and a little desk
    for (let i = 0; i < 5; i++) k.box(0.5, 0.04, 0.06, M.steel, 0, 0.25 + i * 0.27, -0.62, { p: g, r: 0.01 }); for (const sx of [-0.25, 0.25]) k.box(0.04, UPLAT + 0.1, 0.05, M.steel, sx, (UPLAT + 0.1) / 2, -0.6, { p: g, r: 0.01 });
    g.traverse(q => { q.userData.keep = true; }); }   // kept as separate boxes, so the overlap check judges the seat and backrest one by one
  const chair = (x, z, ry) => { const g = k.group(x, 0, z, ry); k.box(0.5, 0.06, 0.48, M.seat, 0, 0.46, 0, { p: g, r: 0.02 }); k.box(0.5, 0.5, 0.05, M.seat, 0, 0.75, -0.23, { p: g, r: 0.02 });
    for (const [sx, sz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) k.box(0.04, 0.46, 0.04, M.dark, sx, 0.23, sz, { p: g, r: 0.005 }); return g; };
  for (const sd of [-1, 1]) { const z = sd * 1.35, g = chair(-6.7, z, Math.PI / 2); k.box(0.5, 0.05, 0.4, M.towel, 0.02, 0.5, 0.02, { p: g, r: 0.02 }).userData.noCheck = true;   // a folded towel: soft, the sitter squashes it
    k.box(0.12, 0.5, 0.42, M.towelP, 0, 0.75, -0.2, { p: g, r: 0.02 }); g.traverse(q => { q.userData.keep = true; });
    for (let i = 0; i < 3; i++) { k.cyl(0.035, 0.035, 0.24, M.bottle, -7.25, 0.12, z + sd * 0.42 - i * 0.09 * sd, { seg: 10 }); k.cyl(0.02, 0.02, 0.04, M.cap, -7.25, 0.26, z + sd * 0.42 - i * 0.09 * sd, { seg: 8 }); }
    k.box(0.45, 0.35, 0.32, M.purple, -7.0, 0.18, z + sd * 0.72, { r: 0.03 }); k.box(0.46, 0.04, 0.33, M.green, -7.0, 0.37, z + sd * 0.72, { r: 0.01 }); }
  // line judges' chairs at the far corners and ball kids' spots (marks)
  chair(EX - 0.6, -HZ - 2.2, -Math.PI / 2 - 0.5); chair(-EX + 0.6, HZ + 2.2, Math.PI / 2 - 0.5);
  // ---- stands ----
  const SD = { D: 0.8, DY: 0.42 };
  const list = [], R = K.rng(77);
  const stand = (x0, x1, z0, dir, N, axis, Y0 = 0.35) => { // axis 'x': rows run along z (stand on the x side, rising toward dir*x); 'z': rows run along x
    for (let i = 0; i < N; i++) { const off = i * SD.D, y = Y0 + i * SD.DY;
      if (axis === 'x') { const x = x0 + dir * (off + SD.D / 2), L = x1 - z0; k.box(SD.D, y, L, M.stone, x, y / 2, (x1 + z0) / 2, { r: 0, cls: 'silhouette' }); k.box(0.36, 0.06, L, M.seat, x - dir * 0.12, y + 0.04, (x1 + z0) / 2, { r: 0.015 });
        for (let j = 0; j < Math.floor(L / 0.62); j++) if (R() > 0.04) list.push({ x: x + dir * 0.05, y: y - 0.2, z: z0 + 0.31 + j * 0.62 + (R() - 0.5) * 0.08, v: Math.floor(R() * 8), ph: R() * TAU, f: 0.7 + R() * 0.6, c: R(), e: R(), s: 0.95 + R() * 0.1, flip: R() < 0.5 }); }
      else { const z = z0 + dir * (off + SD.D / 2), L = x1 - x0; k.box(L, y, SD.D, M.stone, (x0 + x1) / 2, y / 2, z, { r: 0, cls: 'silhouette' }); k.box(L, 0.06, 0.36, M.seat, (x0 + x1) / 2, y + 0.04, z - dir * 0.12, { r: 0.015 });
        for (let j = 0; j < Math.floor(L / 0.62); j++) if (R() > 0.04) list.push({ x: x0 + 0.31 + j * 0.62 + (R() - 0.5) * 0.08, y: y - 0.2, z: z + dir * 0.05, v: Math.floor(R() * 8), ph: R() * TAU, f: 0.7 + R() * 0.6, c: R(), e: R(), s: 0.95 + R() * 0.1, flip: R() < 0.5 }); } }
    // back wall and a rail
    if (axis === 'x') { const xb = x0 + dir * (N * SD.D + 0.1), L = x1 - z0; k.box(0.2, Y0 + N * SD.DY + 1.4, L, M.greenD, xb, (Y0 + N * SD.DY + 1.4) / 2, (x1 + z0) / 2, { r: 0.01 }); }
    else { const zb = z0 + dir * (N * SD.D + 0.1), L = x1 - x0; k.box(L, Y0 + N * SD.DY + 1.4, 0.2, M.greenD, (x0 + x1) / 2, (Y0 + N * SD.DY + 1.4) / 2, zb, { r: 0.01 }); } };
  // +x long stand (rows along z, from z -16 to 16), rising toward +x
  stand(EX + 0.25, 16.5, -16.5, 1, 8, 'x');
  // -z end: a small stand on the right part (x 1.2 .. 9.4); the scoreboard sits on the left part
  stand(1.2, 9.4, -EZ - 0.25, -1, 5, 'z', 1.9);
  // +z end: a small stand across most of it
  stand(-7.5, 7.5, EZ + 0.25, 1, 4, 'z', 1.9);
  const CROWD = crowdCards(T, list); root.add(CROWD); skip.push(CROWD);
  // ---- scoreboard: -z end, left of centre, above the back wall ----
  const SBX = -4.3, SBY = 3.85, SBZ = -EZ - 0.55, SBW = 4.6, SBH = SBW * BH / BW;
  const face = boardFace(T);
  { const g = k.group(SBX, SBY, SBZ, 0); g.userData.keep = true;
    k.box(SBW + 0.36, SBH + 0.36, 0.5, M.greenD, 0, 0, -0.25, { p: g, r: 0.04 }); k.box(SBW + 0.5, 0.16, 0.6, M.purple, 0, SBH / 2 + 0.2, -0.22, { p: g, r: 0.02 });
    const fm = new T.MeshStandardMaterial({ map: face.tex, emissiveMap: face.tex, emissive: new T.Color('#ffffff'), emissiveIntensity: 0.85, roughness: 0.4 });
    const f = k.mesh(new T.PlaneGeometry(SBW, SBH), fm, 0, 0, 0.012, { p: g, ink: 'none', cast: false }); f.userData.noCheck = true; skip.push(f); root.userData.boardMesh = f; }
  for (const sx of [-1.6, 1.6]) k.box(0.22, SBY - SBH / 2, 0.22, M.dark, SBX + sx, (SBY - SBH / 2) / 2, SBZ - 0.3, { r: 0.01 });
  for (let i = 0; i < 4; i++) k.box(3.4, 0.06, 0.06, M.steel, SBX, 0.6 + i * 0.5, SBZ - 0.3, { r: 0 });
  // ---- tech platform behind the board (open air): desk, three monitors mirroring the face, cables, a stool ----
  const TZ = SBZ - 1.6;
  k.box(4.6, 0.12, 3.4, M.wood, SBX, 0.06, TZ - 0.6, { r: 0.01 });
  { const g = k.group(SBX, 0, SBZ - 0.75, 0); g.userData.keep = true;
    k.box(2.6, 0.06, 0.7, M.woodD, 0, 0.95, 0, { p: g, r: 0.01 }); for (const sx of [-1.2, 1.2]) k.box(0.06, 0.95, 0.6, M.woodD, sx, 0.475, 0, { p: g, r: 0.005 });
    const mons = []; for (const [sx, ry] of [[-0.8, -0.25], [0, 0], [0.8, 0.25]]) { const m = k.group(sx, 0.98, 0.02, -ry, g); k.box(0.62, 0.48, 0.5, M.crt, 0, 0.26, 0.05, { p: m, r: 0.04 });
      const sm = new T.MeshBasicMaterial({ map: face.tex, toneMapped: false }); const s = k.mesh(new T.PlaneGeometry(0.52, 0.52 * BH / BW), sm, 0, 0.28, -0.205, { p: m, rot: [0, Math.PI, 0], ink: 'none', cast: false }); s.userData.noCheck = true; skip.push(s); mons.push(s); }
    k.box(0.5, 0.03, 0.18, M.dark, 0.0, 0.99, -0.22, { p: g, r: 0.005 });   // keyboard
    k.tube([[-1.0, 0.95, 0.3], [-1.3, 0.4, 0.4], [-1.6, 0.1, 0.0], [-1.8, 2.0, 0.2]], 0.02, M.cable, { segs: 20, p: g }); k.tube([[1.0, 0.95, 0.3], [1.4, 0.5, 0.45], [1.5, 2.5, 0.3]], 0.02, M.cable, { segs: 20, p: g }); }
  // ---- surroundings: trees, a cream pavilion behind +z with a green roof and a (logo-free) clock, hedges ----
  for (const [x, z, s] of [[-17, -15, 1.3], [-15, 4, 1.4], [-13.5, 15, 1.2], [-16, -22, 1.5], [6, -27, 1.4], [14, -24, 1.3], [21, -6, 1.6], [21, 10, 1.5], [-6, 29, 1.2], [13, 30, 1.3], [-20, -2, 1.6]]) tree(T, k, x, z, s, M);
  { const zb = 27; k.box(30, 7, 8, M.cream, 0, 3.5, zb + 4, { r: 0.03, cls: 'silhouette' }); const roof = new T.CylinderGeometry(0.01, 18, 3.2, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.15, 1, 0.35); k.mesh(roof, M.roof, 0, 8.6, zb + 4);
    for (let i = 0; i < 9; i++) { const x = -12 + i * 3; k.box(1.4, 1.8, 0.08, M.glass, x, 4.6, zb - 0.02, { r: 0, ink: 'none' }); k.box(1.6, 0.1, 0.12, M.white, x, 3.65, zb, { r: 0.01 }); k.box(0.3, 1.8, 0.1, M.green, x - 0.85, 4.6, zb, { r: 0.01 }); k.box(0.3, 1.8, 0.1, M.green, x + 0.85, 4.6, zb, { r: 0.01 }); }
    const c = k.mesh(new T.CircleGeometry(0.8, 28), S({ color: '#ffffff', roughness: 0.4 }), 0, 7.3, zb - 0.05, { rot: [0, Math.PI, 0], ink: 'none', cast: false }); c.userData.noCheck = true; k.box(0.05, 0.6, 0.03, M.black, 0, 7.5, zb - 0.08, { r: 0, ink: 'none' }); k.box(0.45, 0.05, 0.03, M.black, -0.2, 7.3, zb - 0.08, { r: 0, ink: 'none' }); }
  for (const sd of [-1, 1]) k.box(1.2, 1.1, 40, M.leafD, sd * 12.5, 0.55, 0, { r: 0.25 });
  mergeStatic(T, root);
  // ---- covers (a pure function of k) ----
  const COV = (() => { const NXc = 18, NZc = 40, g = new T.PlaneGeometry(1, 1, NXc, NZc); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, M.tarp); m.userData.keep = true; m.userData.noCheck = true; m.castShadow = true; m.receiveShadow = true; root.add(m); return { m, g, p0: g.attributes.position.array.slice() }; })();
  const coverEdge = (kk) => -HZ - 1.2 + (2 * HZ + 2.4) * clamp(kk);
  const cover = (kk, t = 0) => { COV.m.visible = kk > 0.002; if (!COV.m.visible) return; const z0 = -HZ - 1.2, z1 = coverEdge(kk), p = COV.g.attributes.position.array, P0 = COV.p0;
    for (let i = 0; i < p.length; i += 3) { const u = P0[i] + 0.5, v = P0[i + 2] + 0.5, x = (u - 0.5) * (2 * HXS + 2.6), z = lerp(z0, z1, v), lead = sstep(0.8, 1, v); p[i] = x; p[i + 2] = z;
      p[i + 1] = 0.03 + lead * (0.25 + 0.12 * Math.sin(x * 1.3 + t * 5)) * (kk < 0.999 ? 1 : 0.2) + 0.02 * Math.sin(z * 2.1 + x * 0.7); }
    COV.g.attributes.position.needsUpdate = true; COV.g.computeVertexNormals(); };
  cover(0);
  const marks = { centre: V(0, 0, 0), serveA: V(-0.7, 0, -HZ - 0.25), serveB: V(0.7, 0, HZ + 0.25), umpire: V(UX, UPLAT + 0.04, 0.03), chairA: V(-6.7, 0, -1.35), chairB: V(-6.7, 0, 1.35), seatY: 0.55, gate: V(-EX + 0.4, 0, -6),
    board: V(SBX, SBY, SBZ), tech: V(SBX, 0.12, SBZ - 1.55), techCam: V(SBX + 0.6, 1.55, SBZ - 4.6), standX: V(EX + 0.65, 0.35, 0),
    kids: [V(-NX - 0.2, 0, 0.6), V(NX + 0.2, 0, -0.6), V(-HX - 0.6, 0, -HZ - 3.0), V(HX + 0.6, 0, -HZ - 3.0)], judges: [V(EX - 0.6, 0, -HZ - 2.2), V(-EX + 0.6, 0, HZ + 2.2)], netY };
  const board = { set: face.set };
  root.userData = Object.assign(root.userData, { marks, kind: 'grassCourt', crowd: CROWD, skipTone: skip, cam: null, board, cover, coverEdge,
    score(sets, games, oo = {}) { face.set({ sets, games, ...oo }); }, freeze(kk, t) { face.set({ glitch: kk, t }); }, dark(kk) { face.set({ dark: kk }); },
    update(t, s = {}) { const cam = root.userData.cam; const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); CROWD.visible = !s.crowdOff; if (CROWD.visible) CROWD.userData.update(t, cam ? cam.position : null, q); for (const f of upd) f(t, s); } });
  root.updateMatrixWorld(true); return root; }

// ================================================================ PROPS ================================================================
export function tennisBall(T, o = {}) { const M = mats(T), r = o.r ?? 0.045, g = new T.Group(); g.name = 'tennisBall';
  const tex = cache(T, 'ballT', () => canvasTex(T, 256, 128, (x, w, h) => { x.fillStyle = '#d8f03a'; x.fillRect(0, 0, w, h); const rr = K.rng(4); for (let i = 0; i < 900; i++) { x.fillStyle = sh('#d8f03a', 0.9 + rr() * 0.2); x.fillRect(rr() * w, rr() * h, 2, 2); }
    x.strokeStyle = '#ffffff'; x.lineWidth = 7; x.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, px = u * w, py = h / 2 + Math.sin(u * TAU * 2) * h * 0.28; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }));
  const m = new T.Mesh(new T.SphereGeometry(r, 18, 12), S({ map: tex, roughness: 0.95, emissive: new T.Color('#3a4a00'), emissiveIntensity: 0.35 })); m.castShadow = true; g.add(m); g.userData.spin = m; return noChk(g); }
export function ballTrail(T, o = {}) { const N = o.n ?? 10, w = o.w ?? 0.05, g = new T.BufferGeometry(), pos = new Float32Array(N * 2 * 3), al = new Float32Array(N * 2), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('alpha', new T.BufferAttribute(al, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(o.color ?? '#f4ffb0') } },
    vertexShader: 'attribute float alpha; varying float va; void main(){ va = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 c; varying float va; void main(){ gl_FragColor = vec4(c, va * 0.7); }' });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.noDepth = true; mesh.userData.noCheck = true; mesh.userData.noFit = true; mesh.userData.inkClass = 'hidden'; mesh.raycast = () => {};
  const a = new T.Vector3(), b = new T.Vector3(), side = new T.Vector3();
  mesh.userData.set = (pts, cam) => { mesh.visible = pts.length > 1; if (!mesh.visible) return; mesh.updateMatrixWorld(true); const inv = mesh.matrixWorld.clone().invert();
    for (let i = 0; i < N; i++) { const p = pts[Math.min(i, pts.length - 1)], q = pts[Math.min(i + 1, pts.length - 1)] || p; a.copy(q).sub(p); b.copy(cam.position).sub(p); side.copy(a).cross(b).normalize(); const ww = w * (1 - i / N);
      if (!isFinite(side.x) || a.lengthSq() < 1e-8) side.set(0, ww, 0); else side.multiplyScalar(ww);
      const L = p.clone().add(side).applyMatrix4(inv), Rr = p.clone().sub(side).applyMatrix4(inv); pos.set([L.x, L.y, L.z], i * 6); pos.set([Rr.x, Rr.y, Rr.z], i * 6 + 3); al[i * 2] = al[i * 2 + 1] = (1 - i / (N - 1)) * (i < pts.length ? 1 : 0); }
    g.attributes.position.needsUpdate = true; g.attributes.alpha.needsUpdate = true; g.computeBoundingSphere(); };
  return mesh; }
export function racket(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'racket'; const k = makeKit(T, g), fr = S({ color: o.frame ?? '#f2f2f2', roughness: 0.35 }), ac = S({ color: o.accent ?? '#d8261c', roughness: 0.4 }), blk = M.black;
  const HW = 0.128, HL = 0.165, HC = 0.685 - 0.08 - HL;   // head half width / half length, head centre (above the grip point)
  { const shape = new T.Shape(), hole = new T.Path(); shape.absellipse(0, 0, HW + 0.012, HL + 0.012, 0, TAU, false, 0); hole.absellipse(0, 0, HW - 0.004, HL - 0.004, 0, TAU, true, 0); shape.holes.push(hole);
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2, curveSegments: 40 }); geo.translate(0, 0, -0.012); k.mesh(geo, fr, 0, HC, 0, { ink: 'box' });
    const s2 = new T.Shape(), h2 = new T.Path(); s2.absellipse(0, 0, HW + 0.0135, HL + 0.0135, 0, TAU, false, 0); h2.absellipse(0, 0, HW + 0.006, HL + 0.006, 0, TAU, true, 0); s2.holes.push(h2);
    const g2 = new T.ExtrudeGeometry(s2, { depth: 0.012, bevelEnabled: false, curveSegments: 40 }); g2.translate(0, 0, -0.006); k.mesh(g2, ac, 0, HC, 0, { ink: 'none' }); }
  { const st = cache(T, 'stringsT', () => canvasTex(T, 128, 160, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#f6f2e4'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { const px = 4 + i * (w - 8) / 15; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); } for (let j = 0; j < 19; j++) { const py = 4 + j * (h - 8) / 18; x.beginPath(); x.moveTo(0, py); x.lineTo(w, py); x.stroke(); } }));
    const sg = new T.CircleGeometry(1, 40); sg.scale(HW, HL, 1); const sm = new T.MeshStandardMaterial({ map: st, alphaMap: null, transparent: false, alphaTest: 0.4, side: T.DoubleSide, roughness: 0.6 });
    const s = k.mesh(sg, sm, 0, HC, 0, { ink: 'none', cast: false }); s.userData.noFit = true; }
  // throat (open V), shaft, grip
  k.tube([[-HW * 0.55, HC - HL * 0.9, 0], [-0.03, HC - HL - 0.07, 0], [-0.012, 0.2, 0]], 0.011, fr, { segs: 12 }); k.tube([[HW * 0.55, HC - HL * 0.9, 0], [0.03, HC - HL - 0.07, 0], [0.012, 0.2, 0]], 0.011, fr, { segs: 12 });
  k.cyl(0.016, 0.017, 0.1, fr, 0, 0.17, 0, { seg: 8 }); k.cyl(0.0185, 0.0185, 0.22, S({ color: '#f6f6f0', roughness: 0.85 }), 0, 0.02, 0, { seg: 8 }); k.cyl(0.02, 0.02, 0.02, blk, 0, -0.085, 0, { seg: 8 });
  g.userData.marks = { head: new T.Vector3(0, HC, 0), tip: new T.Vector3(0, HC + HL, 0) }; return noChk(g); }
export function holdRacket(R, grip, headDir, faceN) { const y = headDir.clone().normalize(), z = faceN.clone().addScaledVector(y, -faceN.dot(y)).normalize(), x = y.clone().cross(z);
  const m = new R.matrix.constructor().makeBasis(x, y, z); R.position.copy(grip); R.quaternion.setFromRotationMatrix(m); R.visible = true; }

// ---- the on-screen games tally (a sprite: depthTest off, pinned to the screen with hudPlace) ----
const TW_ = 1024, TH_ = 520;
function drawTally(x, st) { const names = st.names || ['ISNER', 'MAHUT'], slots = st.slots ?? 7; x.clearRect(0, 0, TW_, TH_);
  x.save(); x.fillStyle = '#1a1430'; x.strokeStyle = INK; x.lineWidth = 10; x.beginPath(); x.roundRect(10, 10, TW_ - 20, 340, 40); x.fill(); x.stroke();
  x.strokeStyle = PURPLE; x.lineWidth = 6; x.beginPath(); x.roundRect(24, 24, TW_ - 48, 312, 30); x.stroke();
  [0, 1].forEach(r => { const y = 100 + r * 150, n = r ? st.b : st.a, pop = r ? (st.popB ?? 1) : (st.popA ?? 1);
    x.fillStyle = '#ffffff'; x.font = FONT(58); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(names[r], 52, y + 4, 230);
    for (let i = 0; i < slots; i++) { const cx = 330 + i * 92, filled = i < n, s = filled && i === n - 1 ? pop : 1; x.lineWidth = 6; x.strokeStyle = INK;
      if (!filled) { x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(cx, y, 34, 0, TAU); x.fill(); continue; }
      if (s <= 0) continue; x.save(); x.translate(cx, y); x.scale(s, s); x.fillStyle = st.chipC?.[r] ?? '#ffd23a'; x.beginPath(); x.arc(0, 0, 38, 0, TAU); x.fill(); x.stroke();
      x.fillStyle = INK; x.font = FONT(40); x.textAlign = 'center'; x.fillText(String(i + 1), 0, 3); x.restore(); }
    if (st.tick === r) { x.save(); x.translate(330 + slots * 92 - 20, y); x.fillStyle = '#2ad06a'; x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 36, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.beginPath(); x.moveTo(-16, 0); x.lineTo(-4, 13); x.lineTo(18, -14); x.stroke(); x.restore(); } });
  if (st.badge && (st.badgeK ?? 1) > 0) { const k = st.badgeK ?? 1, s = k < 1 ? k * (1 + 0.3 * Math.sin(k * Math.PI)) : 1; x.save(); x.translate(TW_ / 2, 432); x.scale(s, s); x.font = FONT(68); const tw = x.measureText(st.badge).width + 80;
    x.fillStyle = st.badgeC ?? '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.roundRect(-tw / 2, -50, tw, 100, 28); x.fill(); x.stroke(); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(st.badge, 0, 4);
    const c = st.cross || 0; if (c > 0) { x.strokeStyle = '#e8261c'; x.lineWidth = 22; x.lineCap = 'round'; const L = tw / 2 + 10; x.beginPath(); x.moveTo(-L, 40); x.lineTo(-L + 2 * L * clamp(c * 2), 40 - 80 * clamp(c * 2)); x.stroke();
      if (c > 0.5) { const c2 = clamp(c * 2 - 1); x.beginPath(); x.moveTo(-L, -40); x.lineTo(-L + 2 * L * c2, -40 + 80 * c2); x.stroke(); } } x.restore(); }
  x.restore(); }
// a camera-facing plane, not a sprite: inkClass 'occluder' with an alpha cut, so the world's ink lines stop at its edge instead of
// running across it (sprites are left out of the ink pre-pass). Use it with dof 0 in the shot (it sits 1.2 m from the lens).
export function gamesTally(T) { const tex = canvasTex(T, TW_, TH_), m = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.5, transparent: false, depthTest: false, toneMapped: false, side: T.DoubleSide }), s = new T.Mesh(new T.PlaneGeometry(1, 1), m);
  s.renderOrder = 30; s.userData.inkClass = 'occluder'; s.userData.noCheck = true; s.userData.noFit = true; s.castShadow = false; s.receiveShadow = false; s.frustumCulled = false; s.raycast = () => {}; s.name = 'gamesTally';
  s.userData.aspect = TW_ / TH_; let key = '';
  s.userData.set = (st = {}) => { const k = JSON.stringify(st, (kk, v) => (typeof v === 'number' ? +v.toFixed(3) : v)); if (k !== key) { key = k; drawTally(tex.userData.ctx, st); tex.needsUpdate = true; } return s; };
  s.userData.set({ a: 0, b: 0 }); return s; }
// pin a sprite (or any object) to the screen: sx, sy in -1..1 (NDC), h = its height as a share of the frame height. After the camera is set.
export function hudPlace(spr, cam, sx, sy, h, d = 1.2) { cam.updateMatrixWorld(true); const th = Math.tan(cam.fov * Math.PI / 360), fh = 2 * d * th, asp = cam.aspect, a = spr.userData.aspect || 1;
  const p = new spr.position.constructor(sx * th * asp * d, sy * th * d, -d).applyMatrix4(cam.matrixWorld); spr.position.copy(p); if (!spr.isSprite) spr.quaternion.copy(cam.quaternion); spr.scale.set(h * fh * a, h * fh, 1); spr.visible = true; return spr; }

// ================================================================ MOTION ================================================================
// keyframed body-space serve (right-handed: racket in the model's right hand = the sticky's `hl`, x < 0; toss with `hr`, x > 0)
const SK = [ // [time rel. to contact, hl (racket hand), hr (toss hand), head dir, lean]
  [-1.2, [-0.3, 1.0, 0.32], [0.26, 1.0, 0.34], [0.15, 0.25, 1], 0.05],
  [-0.75, [-0.42, 0.95, 0.1], [0.24, 1.25, 0.36], [-0.2, -0.6, -0.4], 0.02],
  [-0.45, [-0.48, 1.5, -0.1], [0.16, 2.1, 0.32], [-0.3, 0.75, -0.6], -0.12],
  [-0.22, [-0.38, 1.45, -0.25], [0.2, 1.75, 0.36], [0.05, -1, -0.25], -0.18],
  [0, [-0.16, 2.1, 0.34], [0.28, 1.2, 0.34], [0.05, 1, 0.3], 0.06],
  [0.28, [0.0, 1.35, 0.5], [0.3, 1.05, 0.3], [0.3, -0.3, 1], 0.26],
  [0.6, [0.3, 0.95, 0.38], [0.3, 1.0, 0.25], [0.6, -0.75, 0.25], 0.2],
  [1.2, [-0.3, 1.0, 0.32], [0.26, 1.0, 0.34], [0.15, 0.25, 1], 0.08]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// keyframes [[t, v3, v3, ...], ...] -> a C1 curve (Catmull-Rom tangents on uneven times): hands keep their speed through a key,
// so no joint changes speed in a jump (tools/check_steady.cjs)
function keyAt(K_, u, col) { const n = K_.length; u = clamp(u, K_[0][0], K_[n - 1][0]); let i = 0; while (i < n - 2 && u > K_[i + 1][0]) i++;
  const A = K_[i], B = K_[i + 1], h = B[0] - A[0], s = (u - A[0]) / h, P = K_[Math.max(0, i - 1)], N = K_[Math.min(n - 1, i + 2)];
  const tan = (L, R, l, r) => (r[0] === l[0] ? 0 : (R - L) / (r[0] - l[0]));
  const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
  return [0, 1, 2].map(j => { const a = A[col][j], b = B[col][j], ma = i === 0 ? 0 : tan(P[col][j], b, P, B), mb = i + 2 > n - 1 ? 0 : tan(a, N[col][j], A, N); return h00 * a + h10 * h * ma + h01 * b + h11 * h * mb; }); }
export function serveAt(t, TH, o = {}) { const u = clamp(t - TH, SK[0][0], SK.at(-1)[0]); let i = 0; while (i < SK.length - 2 && u > SK[i + 1][0]) i++;
  const A = SK[i], B = SK[i + 1], k = sstep(0, 1, (u - A[0]) / (B[0] - A[0])), hd = keyAt(SK, u, 3), n = Math.hypot(...hd) || 1, hs = o.hs ?? 1, Y = (v) => [v[0], v[1] * hs, v[2]];
  const tossK = clamp((u + 0.55) / 0.55), ty = u < -0.55 ? null : 2.05 + 4.6 * (u + 0.55) - 4.9 * (u + 0.55) * (u + 0.55) * 1.6;   // ball leaves the hand at -0.55, apex ~3.0 m, met at 0
  return { hl: Y(keyAt(SK, u, 1)), hr: Y(keyAt(SK, u, 2)), head: hd.map(v => v / n), face: [0, 0.2, 1], lean: lerp(A[4], B[4], k), toss: ty === null ? null : [lerp(0.16, -0.08, tossK), ty, lerp(0.34, 0.62, tossK)] }; }
// world position of a served ball: in the toss (given in world by the caller as tossW) until TH, then a flat fast arc to `to` over dur
export function serveBall(t, TH, tossW, contactW, to, dur = 0.55) { if (t <= TH) return tossW; const k = clamp((t - TH) / dur), p = contactW.clone().lerp(to, k); p.y = lerp(contactW.y, to.y, k) + Math.sin(k * Math.PI) * 0.25 - k * k * 0.4; if (k >= 1) { const e = t - TH - dur; p.addScaledVector(to.clone().sub(contactW).setY(0).normalize(), e * 12); p.y = to.y + Math.max(0, Math.sin(Math.min(e, 0.5) / 0.5 * Math.PI)) * 0.9; } return p; }
// a rally: hits [{ t, p }] (world). Between two hits the ball flies with one bounce at 70 % of the way (height h).
export function rallyBall(t, hits, o = {}) { if (t <= hits[0].t) return hits[0].p.clone(); let i = 0; while (i < hits.length - 2 && t > hits[i + 1].t) i++; const A = hits[i], B = hits[i + 1], k = clamp((t - A.t) / (B.t - A.t)), kb = o.bounce ?? 0.68, h = o.h ?? 1.1;
  const p = A.p.clone().lerp(B.p, k); if (k < kb) { const q = k / kb; p.y = lerp(A.p.y, 0.035, q) + Math.sin(q * Math.PI) * h * 0.6; } else { const q = (k - kb) / (1 - kb); p.y = lerp(0.035, B.p.y, q) + Math.sin(q * Math.PI) * h * 0.5; } return p; }

// ================================================================ HOOK ================================================================
// frame 1: the tall server on the worn -z baseline (deuce side), front three-quarter from inside the court, low; the 59-59 board above
// and behind his left shoulder; the ball already rising in the toss (contact at ctx.TH, default 0.5 s).
export const HOOK = { server: [0.75, 0, -COURT.HZ - 0.25], ry: 0.45 };
export const HOOK_CAM = { tg: [0.0, 1.9, -12.0], w: 2.8, yaw: 28, elev: -4, fov: 38 };
export function hookCam(G, tl) { const Vc = G.position.constructor, k = clamp(tl / 2.0, -1, 1);
  return { tg: G.localToWorld(new Vc(HOOK_CAM.tg[0] + 0.05 * k, HOOK_CAM.tg[1] - 0.05 * k, HOOK_CAM.tg[2])), w: HOOK_CAM.w - 0.25 * k, yaw: HOOK_CAM.yaw - 2 * k, elev: HOOK_CAM.elev + 1.0 * k, fov: HOOK_CAM.fov }; }
// the hook's stage as one pure function of tl (seconds from frame 1). ctx = { G, server, racket, ball, trail, cam, TH (contact, 0.5),
// expr, board: { sets, games } }. Returns { ball: world pos, contact: world pos }.
export function hookStage(tl, ctx) { const { G, server: P, racket: R, ball: B, trail: TR, cam } = ctx, TH = ctx.TH ?? 0.5, Vc = G.position.constructor, W = (a) => G.localToWorld(new Vc(a[0], a[1], a[2]));
  const hs = ctx.hs ?? 1, sv = serveAt(tl, TH, { hs }), pos = W(ctx.pos || HOOK.server), ry = ctx.ry ?? HOOK.ry, after = clamp((tl - TH - 0.55) / 0.6);
  P.body.rotation.set(0, 0, 0); P.place(cam, pos, ry, 'idle', ctx.expr || [[0, 'grit'], [TH + 0.7, 'pain']], tl, { still: true, k2cam: 0.25, look3d: 0.45, hl: sv.hl, hr: sv.hr, grip: 0.6 });
  P.body.rotation.x = sv.lean + 0.12 * after; if (P.puppet && P.puppet.head) P.puppet.head.rotation.x = -0.55 * sstep(-0.9, -0.45, tl - TH) * (1 - sstep(0.0, 0.35, tl - TH));
  const L = (v) => (P.toW3 ? P.toW3(v) : P.root.localToWorld(new Vc(v[0], v[1], v[2])));   // flat cast (flatcast.js): the frame the hands were keyed in
  const grip = P.isFlat ? P.handWorld('l') : L(sv.hl), hd = L(sv.head).sub(P.root.position).normalize(), fn = L(sv.face).sub(P.root.position).normalize(); if (R) holdRacket(R, grip, hd, fn);
  const svC = serveAt(TH, TH, { hs }), cg = L(svC.hl), ch = L(svC.head).sub(P.root.position).normalize(), contact = cg.clone().addScaledVector(ch, 0.5);
  const toss = (tt) => { const s = serveAt(tt, TH, { hs }); if (!s.toss) return L(s.hr).add(new Vc(0, 0.04, 0)); const u = tt - TH, q = clamp((u + 0.55) / 0.55), h0 = L([s.hr[0], 2.05, s.hr[2]]);
    const p = h0.clone().lerp(contact, q); p.y = 2.05 + 4.0 * (u + 0.55) - 4.9 * (u + 0.55) * (u + 0.55) + (contact.y - 2.75) * q; return p; };
  const to = W(ctx.to || [1.9, 0.1, 5.6]), at = (tt) => serveBall(tt, TH, toss(tt), contact, to, 0.42);
  const bp = at(tl); if (B) { B.visible = true; B.position.copy(bp); B.userData.spin.rotation.set(tl * 20, tl * 13, 0); }
  if (TR) { const pts = []; if (tl > TH - 0.02) for (let i = 0; i < 8; i++) pts.push(at(tl - i * 0.012)); TR.userData.set(pts, cam); }
  if (ctx.board && G.userData.score) G.userData.score(ctx.board.sets ?? [2, 2], ctx.board.games ?? [59, 59], { serve: 0, names: ctx.board.names });
  return { ball: bp, contact }; }
// a groundstroke keyed to its hit time (body space, right-hander). side 'fore' | 'back'.
const FK = { fore: [[-0.6, [-0.2, 1.0, 0.35], [0.12, 1.0, 0.38], [0.1, 0.3, 1]], [-0.3, [-0.55, 1.12, -0.18], [0.35, 1.2, 0.3], [-0.4, 0.35, -1]], [0, [-0.32, 1.02, 0.46], [0.36, 1.15, 0.2], [-1, 0.12, 0.25]],
  [0.3, [0.25, 1.45, 0.3], [0.35, 1.1, 0.15], [0.4, 0.6, -0.7]], [0.8, [-0.2, 1.0, 0.35], [0.12, 1.0, 0.38], [0.1, 0.3, 1]]],
  back: [[-0.6, [-0.2, 1.0, 0.35], [0.12, 1.0, 0.38], [0.1, 0.3, 1]], [-0.3, [0.2, 1.1, 0.14], [0.28, 1.1, 0.14], [0.4, 0.35, -1]], [0, [0.2, 1.02, 0.46], [0.14, 1.05, 0.32], [1, 0.12, 0.25]],
  [0.3, [-0.25, 1.45, 0.3], [0.05, 1.15, 0.3], [-0.4, 0.6, -0.7]], [0.8, [-0.2, 1.0, 0.35], [0.12, 1.0, 0.38], [0.1, 0.3, 1]]] };
export function strokeAt(t, TH, side = 'fore') { const K_ = FK[side], u = clamp(t - TH, K_[0][0], K_.at(-1)[0]);
  const hd = keyAt(K_, u, 3), n = Math.hypot(...hd) || 1; return { hl: keyAt(K_, u, 1), hr: keyAt(K_, u, 2), head: hd.map(v => v / n), face: [0, 0.15, 1] }; }
export const READY_POSE = { hl: [-0.2, 1.0, 0.35], hr: [0.12, 1.0, 0.38], head: [0.1, 0.3, 1].map(v => v / Math.hypot(0.1, 0.3, 1)), face: [0, 0.15, 1] };
export function bottle(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'bottle'; const k = makeKit(T, g); k.cyl(0.035, 0.035, 0.22, M.bottle, 0, 0.11, 0, { seg: 12 }); k.cyl(0.036, 0.036, 0.07, M.purple, 0, 0.12, 0, { seg: 12, ink: 'none' }); k.cyl(0.018, 0.022, 0.04, M.cap, 0, 0.24, 0, { seg: 8 }); return noChk(g); }
export function towel(T) { const M = mats(T), g = new T.Group(); g.name = 'towel'; const k = makeKit(T, g); k.box(0.5, 0.03, 0.3, M.towel, 0, 0, 0, { r: 0.012 }); k.box(0.5, 0.032, 0.04, M.towelP, 0, 0, 0.1, { r: 0.01, ink: 'none' }); return noChk(g); }
