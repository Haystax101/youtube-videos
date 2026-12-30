// READY: pool board swimmers crowd cast1988
// Seoul 1988 (ep 071 "He won Olympic gold swimming underwater for half the race", part A): the Olympic indoor pool seen from
// the deck and from under the water, a cutaway tank for the diagram, the live results board, a 1988 crowd with flags, and the
// swimmer cast with swim poses (backstroke, underwater dolphin kick, the backstroke start and push-off, in the water at the wall).
// Built for the studio finish (067 storm.html page): MeshStandard sets with classes + mirror for studio.js; water, rays, glows
// are MeshBasic / transparent and listed in skipTone. 1 unit = 1 m, y up, WATER at y = 0. Every update and pose is a pure
// function of its arguments (frames render out of order): nothing accumulates between calls. No real logos (national flags only).
//
//   import * as SE from '../../prototypes/ricks-look/seoul1988.js';
// ---- SETS (Groups for X.addSet; userData { indoors, marks, cams, update(t, shot), classes, mirror, floorY, skipTone }) ----
//   SE.hall(T)   the 1988 Olympic indoor pool. Basin SE.POOL: x -25 .. 25 (50 m, lanes run along x), z -20 .. 0, 8 lanes of 2.5 m:
//          lane i (1..8) centre z = SE.laneZ(i) = -(i - 0.5) * 2.5. Start / finish wall (blocks, backstroke grips) at x = -25.
//          Deck top y = SE.DECK_Y (0.12). Near deck z 0 .. 6 (camera side), near stands z 6.6 .. 17 rising to +z (facing -z);
//          far deck z -20 .. -25, far stands z -25.5 .. -36 rising to -z (facing +z). RESULTS BOARD on the -x end wall over the
//          start / finish (centre SE.BOARD = (-30.7, 7.4, -10), faces +x, 14.6 x 7.6 m face). Backstroke flags across the pool at x = -20 and x = 20 (1.9 m up), lane ropes (solid
//          floats, red for the last 5 m and at 15 m), TV camera platforms, officials' chairs, banners, high windows.
//     update(t, s) reads per-shot options from the SHOT object (each a value or fn(t)):
//          s.crowd 0..1 cheer level (default 0.25), s.mood 'idle' | 'cheer' | 'jump', s.empty true = no crowd (dawn training),
//          s.banner 0..1 (the BERKOFF BLASTOFF banner unfurls in the near stands), s.board (see board()), s.waterK (ripple scale).
//          It resets the foam rings and the under-surface ghosts every frame; acts call rings() / ghost() after it.
//     board(o)     o = { title, sub, rows: [[place, lane, name, nation, time]], wr: 0..1 (WR flash on), hi: row index lit }.
//                  Redraws only when the text changes. SE.BOARD_ROWS(...) helps build rows.
//     rings(list)  foam rings on the water [[x, z, r, a]] set-local (max 12)
//     ghost(i, x, z, yaw, k)  i 0..3: a dark swimmer shape gliding UNDER the surface (seen from above), k opacity 0..1
//     marks (set-local Vector3): wallL (start wall centre at water level), block(i) via userData.block(i) (top of lane i's block),
//          grip(i, side) (backstroke grip on block i, side -1 / 1), deck (near deck spot, z 1.6), coach (near deck by lane 3,
//          z 1.4), official (x -24, z 1.2), stand (near stands front row centre), banner (banner centre), board (board centre)
//     cams ({ p, l } set-local): wide (from the near stands over the pool), board (deck level up at the board), wall
//          (over the start wall down at lane 4), deck (near deck along the lanes), dawn (empty pool at dawn)
//   SE.under(T)  the same basin seen from below the surface (same set-local coordinates): tiled floor with the dark lane lines
//          and T ends, end-wall targets, the surface from below (Snell's window, caustics), light rays, specks, bubbles.
//          update(t, s): s.under = { rays: 1 } scales the rays. userData.bubbles (PL.bubbles emitter: register bursts and trails
//          at build time, absolute times, SET-LOCAL points). marks: lane(i) via userData.lane(i, x, depth) -> Vector3. cams: side.
//   SE.tank(T)   the diagram: a long glass tank on a studio stage (dark blue cyc, glossy floor). Water x -7 .. 7, z -0.8 .. 0.8,
//          floor y 0.3, surface y = SE.TANK_Y (2.3). The front glass is a tinted pane: a swimmer inside reads as "under the water".
//          update(t, s) resets; then acts call tank.userData.waves(xs, k, t) (bow wave + wake round a surface swimmer at set-local
//          x = xs, k 0..1 size) and tank.userData.labels(kWaves, kNo, o) (o.xW / o.xN: label x positions; "WAVES" / "NO WAVES"
//          cards pop in; positions default -2 / 2) and tank.userData.arrows(kTop, kUnder, xTop, xUnder, yUnder = 1.45, scaleUnder = 1.6) (speed arrows).
//          marks: top (surface swimmer hip line, y TANK_Y - 0.1), deep (underwater kicker line, y 1.2). cams: front.
// ---- PROPS ----
//   SE.stopwatch(T) (hold it with the hand: userData.grip is the local grip point; userData.set(sec) turns the hand)
//   SE.arrowSign(T, text, o) a big red ink arrow card pointing down with text ("ON TOP"); userData.base scale
//   SE.flagProp(T, kind) a hand flag on a stick ('jp' | 'us' | 'kr' | 'ol' (five plain bands, no rings)); stick bottom at origin
// ---- CAST (makeSticky specs; dress(X, c) after X.addCast) ----
//   SE.suzukiSpec() (red cap, white band), SE.berkoffSpec() (navy cap, tall, big grin), SE.swimmerSpec(i, cap) others,
//   SE.coachSpec() (US coach: navy tracksuit, cap), SE.jcoachSpec() (Japanese coach: red tracksuit), SE.officialSpec(i) (white).
//   SE.dress(T, c, kind)  'swim' (thick legs, no shoes, no contact blobs in water) | 'coach' (stopwatch on a cord) | 'official'
// ---- POSES (call in an act, after any reset; they place the character fully, every frame) ----
//   SE.kick(X, c, hip, dir, t, o)    underwater dolphin kick, streamlined arms, rolled so the face turns toward the camera
//          (o.roll0 extra roll, o.rollK 0..1 how much it turns to the lens, default 0.85, o.rate kicks per s, o.pitch).
//   SE.backstroke(X, c, hip, dir, t, o)  on the back on the surface (hip y ~ -0.1), windmilling arms, flutter kick; returns
//          the two hands' world points (for splashes). o.rate, o.ph, o.lie (recline, default 1.3), o.expr.
//   SE.wallStart(X, c, hip, t, o)    the backstroke start: in the water facing the wall (-x), hands on the grips (o.L / o.R world
//          points), feet on the wall; o.push 0..1 throws him back and down into the glide (o.dir travel, default +x).
//   SE.tread(X, c, p, ry, t, o)      upright in the water to the chest at p (water level point), arms from o.hl / o.hr or o.L / o.R
//          (world), legs hidden; o.bob. Use for "at the wall" and celebrations.
//   SE.inv(c, w)  body-space hand target for a world point (as 067).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as PL from './pool.js';

const TAU = Math.PI * 2, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
export const DECK_Y = 0.12, LANE_W = 2.5, DEPTH = 2.2, TANK_Y = 2.3;
export const POOL = { x0: -25, x1: 25, z0: -20, z1: 0, depth: DEPTH };
export const laneZ = (i) => -(i - 0.5) * LANE_W;
export const BOARD = [-30.7, 7.4, -10];
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghostify = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, inkClass: 'hidden', noContact: true });
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; }
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });

// ================================================================ materials ==========================================
function tileTex(T, { base = '#eae6dc', grout = '#d2cdc0', n = 4, seed = 3, vary = 0.03, str = 1.4 } = {}) {
  return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed), s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = K.jitter(base, 1 + (r() - 0.5) * vary * 2, (r() - 0.5) * 3); x.fillRect(i * s, j * s, s, s); }
    x.fillStyle = grout; hx.fillStyle = '#4a4a4a'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 3, 0, 6, h); x.fillRect(0, i * s - 3, w, 6); hx.fillRect(i * s - 3, 0, 6, h); hx.fillRect(0, i * s - 3, w, 6); } }, { strength: str });
}
function mats(T) { return cache(T, 'mats88', () => { const NS = new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE), S = (o) => new T.MeshStandardMaterial({ roughness: 0.6, ...o });
  const X = (t, o = {}) => S({ map: t.map, normalMap: t.normalMap, normalScale: NS, ...o });
  const deck = tileTex(T, { base: '#e6e0d2', grout: '#c8c0ae', n: 4, seed: 5 }), wallT = tileTex(T, { base: '#dfe8ee', grout: '#c4d0d8', n: 2, seed: 8, str: 1.0 });
  const conc = K.paint(T, 512, 512, (x, hx, w, h) => { x.fillStyle = '#cfd2d4'; x.fillRect(0, 0, w, h); for (let i = 0; i <= 4; i++) { x.fillStyle = 'rgba(80,86,96,.22)'; x.fillRect(0, i * h / 4 - 2, w, 4); hx.fillStyle = '#555'; hx.fillRect(0, i * h / 4 - 2, w, 4); } }, { strength: 1.0 });
  return { deck: X(deck, { roughness: 0.32 }), wall: X(wallT, { roughness: 0.7 }), conc: X(conc, { roughness: 0.85 }),
    white: S({ color: '#f2f4f6', roughness: 0.45 }), steel: S({ color: '#c8d0d8', roughness: 0.35, metalness: 0.5 }), chrome: S({ color: '#e4eaf0', roughness: 0.2, metalness: 0.75 }),
    navy: S({ color: '#1f3466', roughness: 0.5 }), blue: S({ color: '#2a68c8', roughness: 0.45 }), sky: S({ color: '#5aa8e0', roughness: 0.5 }), red: S({ color: '#d8302a', roughness: 0.45 }),
    yellow: S({ color: '#f4c21e', roughness: 0.45 }), green: S({ color: '#2a9a5a', roughness: 0.5 }), orange: S({ color: '#e8742a', roughness: 0.5 }), dark: S({ color: '#2c3038', roughness: 0.55 }),
    black: S({ color: '#1c1e24', roughness: 0.4 }), rubber: S({ color: '#3a3e48', roughness: 0.9 }), wood: S({ color: '#b8875a', roughness: 0.7 }), cream: S({ color: '#ece4d0', roughness: 0.7 }),
    seatA: S({ color: '#e8742a', roughness: 0.45 }), seatB: S({ color: '#2a68c8', roughness: 0.45 }), seatC: S({ color: '#f4c21e', roughness: 0.45 }), seatD: S({ color: '#2a9a5a', roughness: 0.45 }),
    cloth: S({ color: '#2a3a7a', roughness: 0.9 }), glass: S({ color: '#9ac8e8', roughness: 0.08, metalness: 0.1 }) }; }); }

// ================================================================ caustics GLSL (pool.js) ============================
const CAUS = /* glsl */`
float causP(vec2 p, float t) { vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++) { float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten))); }
  c /= 4.0; c = 1.17 - pow(c, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 2.0); }
float caus(vec2 p, float t) { return causP(mod(p, 6.2831853) , t); }
float causU(vec2 p, float t) { return causP(mod(p, 6.2831853) - 250.0, t); }
`;

// ================================================================ lane ropes, flags, blocks ===========================
// solid floats (no alpha): red for the last 5 m at each end and a red band at 15 m (the later rule mark), blue / white between
function laneRope(T, x0, x1, z) { const geo = new T.CylinderGeometry(0.06, 0.06, 0.11, 12).rotateZ(Math.PI / 2), m = std(T, '#ffffff', { roughness: 0.4 });
  const L = x1 - x0, cnt = Math.floor(L / 0.125), mesh = new T.InstancedMesh(geo, m, cnt), M4 = new T.Matrix4(), C = new T.Color();
  for (let i = 0; i < cnt; i++) { const x = x0 + (i + 0.5) * L / cnt, e = Math.min(x - POOL.x0, POOL.x1 - x); M4.makeTranslation(x, 0.025, z); mesh.setMatrixAt(i, M4);
    C.set(e < 5 ? (i % 2 ? '#d8302a' : '#ffffff') : Math.abs(e - 15) < 0.5 ? '#d8302a' : (i % 2 ? '#2a68c8' : (i % 8 < 4 ? '#ffffff' : '#f4c21e'))); mesh.setColorAt(i, C); }
  mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.noCheck = true; mesh.userData.noContact = true; return mesh; }
function pennantLine(T, k, x, z0, z1, y, M) { const g = new T.Group(); const cols = ['#d8302a', '#ffffff', '#2a68c8', '#ffffff'];
  k.tube([[x, y + 0.05, z0], [x, y - 0.06, (z0 + z1) / 2], [x, y + 0.05, z1]], 0.008, M.dark, { p: g, segs: 30, cast: false });
  const n = Math.floor(Math.abs(z1 - z0) / 0.36), mm = cols.map(c => std(T, c, { roughness: 0.7, side: T.DoubleSide }));
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * (z1 - z0) / n, s = new T.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.lineTo(0, -0.34); s.closePath();
    const u = (i + 0.5) / n, dip = -0.11 * Math.sin(Math.PI * u); k.ext(s, 0.012, mm[i % 4], x, y + dip + 0.03, z, { p: g, rot: [0, Math.PI / 2, 0], bevel: 0.002, cast: false }); }
  return g; }
function block(T, k, x, z, lane, M, p) { const g = k.group(x, DECK_Y, z, Math.PI / 2, p);   // faces +x (over the water)
  k.box(0.52, 0.06, 0.56, M.white, 0, 0.74, 0.08, { p: g, r: 0.02, rot: [-0.16, 0, 0] }); k.box(0.5, 0.02, 0.52, M.rubber, 0, 0.78, 0.08, { p: g, r: 0.01, rot: [-0.16, 0, 0] });
  k.box(0.44, 0.72, 0.42, M.blue, 0, 0.36, 0.0, { p: g, r: 0.03 }); k.box(0.46, 0.08, 0.44, M.white, 0, 0.04, 0.0, { p: g, r: 0.02 });
  // backstroke grips: a chrome bar under the front lip, two handles
  k.cyl(0.02, 0.02, 0.5, M.chrome, 0, 0.62, 0.38, { p: g, seg: 10, rot: [0, 0, Math.PI / 2] }); for (const sx of [-1, 1]) k.cyl(0.016, 0.016, 0.16, M.chrome, sx * 0.2, 0.66, 0.31, { p: g, seg: 8, rot: [Math.PI / 2, 0, 0] });
  const num = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f3466'; x.font = '800 96px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(lane), w / 2, h / 2 + 6); });
  const pl = new T.Mesh(new T.PlaneGeometry(0.3, 0.3), std(T, '#ffffff', { map: num, roughness: 0.5 })); pl.position.set(0, 0.38, 0.215); g.add(pl);
  return g; }

// ================================================================ crowd (instanced, no textures) =====================
const SHIRTS = ['#e8402e', '#2a68c8', '#f4c21e', '#f2efe6', '#2a9a5a', '#e86aa0', '#8a4ae0', '#1f3466', '#e8742a', '#5ac8e0', '#ffffff', '#c83a5a'];
const SKIN = ['#f4ece4', '#f0e2d4', '#e8d8c8'], HAIRC = ['#1a1414', '#2a1a12', '#3a2416', '#5a3418', '#1a1414', '#8a6a4a'];
const FLAGK = ['jp', 'us', 'kr', 'ol'];
function flagTex(T, kind) { return cache(T, 'flag_' + kind, () => canvasTex(T, 192, 128, (x, w, h) => {
  if (kind === 'jp') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8102e'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.3, 0, TAU); x.fill(); }
  else if (kind === 'us') { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#b22234'; x.fillRect(0, i * h / 13, w, h / 13 + 1); } x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, w * 0.42, h * 7 / 13); x.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(8 + i * 15 + (j % 2) * 7, 8 + j * 15, 3, 0, TAU); x.fill(); } }
  else if (kind === 'kr') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h / 2); x.fillStyle = '#c60c30'; x.beginPath(); x.arc(0, 0, 30, Math.PI, 0); x.fill(); x.fillStyle = '#003478'; x.beginPath(); x.arc(0, 0, 30, 0, Math.PI); x.fill(); x.fillStyle = '#c60c30'; x.beginPath(); x.arc(-15, 0, 15, 0, TAU); x.fill(); x.fillStyle = '#003478'; x.beginPath(); x.arc(15, 0, 15, 0, TAU); x.fill(); x.restore(); x.fillStyle = '#111'; for (const [a, b] of [[30, 28], [w - 46, 28], [30, h - 44], [w - 46, h - 44]]) for (let i = 0; i < 3; i++) x.fillRect(a, b + i * 6, 16, 4); }
  else { ['#2a68c8', '#f4c21e', '#1a1414', '#2a9a5a', '#e8402e'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, i * h / 5, w, h / 5 + 1); }); }
  x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); })); }
function crowdMesh(T, seats, o = {}) { const n = seats.length, g = new T.Group(); g.name = 'crowd88';
  const body = new T.InstancedMesh(new T.CapsuleGeometry(0.19, 0.3, 3, 10).translate(0, 0.34, 0), std(T, '#ffffff', { roughness: 0.8 }), n);
  const head = new T.InstancedMesh(new T.SphereGeometry(0.14, 12, 10).scale(1.05, 1.08, 1), std(T, '#ffffff', { roughness: 0.6 }), n);
  const hair = new T.InstancedMesh(new T.SphereGeometry(0.147, 12, 8, 0, TAU, 0, Math.PI * 0.5).scale(1.06, 1.0, 1.04), std(T, '#ffffff', { roughness: 0.7 }), n);
  const armG = new T.CapsuleGeometry(0.045, 0.36, 2, 6).translate(0, 0.22, 0), armL = new T.InstancedMesh(armG, std(T, '#ffffff', { roughness: 0.8 }), n), armR = new T.InstancedMesh(armG, std(T, '#ffffff', { roughness: 0.8 }), n);
  const flags = FLAGK.map(k => { const m = new T.InstancedMesh(new T.BoxGeometry(0.42, 0.28, 0.012).translate(0.21, 0, 0), std(T, '#ffffff', { map: flagTex(T, k), roughness: 0.8 }), n); return m; });
  const sticks = new T.InstancedMesh(new T.CylinderGeometry(0.008, 0.008, 0.55, 5).translate(0, 0.27, 0), std(T, '#d8c8a0'), n);
  const c = new T.Color(), r = K.rng(o.seed ?? 77);
  seats.forEach((s, i) => { s.ph = r() * TAU; s.rate = 5 + r() * 3; s.k = r(); s.flag = r() < (o.flags ?? 0.16) ? Math.floor(r() * (o.kinds ?? 4)) : -1; if (s.flag >= 0 && o.mix) s.flag = o.mix[Math.floor(r() * o.mix.length)];
    const sh = SHIRTS[Math.floor(r() * SHIRTS.length)]; body.setColorAt(i, c.set(sh)); armL.setColorAt(i, c.set(sh)); armR.setColorAt(i, c.set(sh)); head.setColorAt(i, c.set(SKIN[Math.floor(r() * 3)])); hair.setColorAt(i, c.set(HAIRC[Math.floor(r() * HAIRC.length)])); });
  const all = [body, head, hair, armL, armR, sticks, ...flags];
  for (const m of all) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; Object.assign(m.userData, { noCheck: true, noFit: true, noContact: true, inkClass: 'silhouette' }); g.add(m); }
  const O = new T.Object3D(), Z = new T.Matrix4().makeScale(0, 0, 0), cnt = FLAGK.map(() => 0);
  // level 0..1; mood 'idle' (small sways, a few clap), 'cheer' (arms up, bounce), 'jump' (stand and jump); all from t
  g.userData.set = (level, mood, t, hide = false) => { cnt.fill(0); const fl = flags.map(() => []);
    seats.forEach((s, i) => { if (hide) { for (const m of all) m.setMatrixAt(i, Z); return; }
      const act = s.k < 0.25 + 0.75 * level, wave = Math.sin(t * s.rate + s.ph), up = mood !== 'idle' && act ? 1 : 0;
      let y = 0.012 * Math.sin(t * 1.3 + s.ph), stand = 0; if (up && mood === 'cheer') y = 0.1 * level * (0.5 + 0.5 * wave) ** 2; if (up && mood === 'jump') { stand = 0.28; y = 0.2 * level * Math.max(0, wave) ** 2; }
      const ry = s.yaw + 0.12 * Math.sin(t * 0.7 + s.ph), cy = Math.cos(ry), sy = Math.sin(ry), sx = (dx, dz) => [s.x + dx * cy + dz * sy, s.z - dx * sy + dz * cy];
      O.position.set(s.x, s.y + y + stand, s.z); O.rotation.set(0, ry, up ? 0.06 * wave * level : 0); O.scale.setScalar(1); O.updateMatrix(); body.setMatrixAt(i, O.matrix);
      O.position.set(s.x, s.y + y + stand + 0.84, s.z); O.rotation.set(0, ry, 0); O.updateMatrix(); head.setMatrixAt(i, O.matrix); hair.setMatrixAt(i, O.matrix);
      for (const [m, sd] of [[armL, -1], [armR, 1]]) { const [ax, az] = sx(sd * 0.2, 0.02); const raise = up ? (2.5 + 0.35 * Math.sin(t * s.rate * 0.8 + s.ph + sd)) : (s.k > 0.85 ? 0.5 + 0.35 * Math.max(0, Math.sin(t * 9 + s.ph)) : 0.15);
        O.position.set(ax, s.y + y + stand + 0.6, az); O.rotation.set(0, ry, -sd * raise, 'YXZ'); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }
      if (s.flag >= 0) { const [ax, az] = sx(0.24, 0.05), wv = up ? 0.5 * Math.sin(t * s.rate * 0.6 + s.ph) : 0.15 * Math.sin(t * 2 + s.ph), hy = s.y + y + stand + (up ? 1.05 : 0.62);
        O.position.set(ax, hy, az); O.rotation.set(0, ry, wv * 0.4); O.updateMatrix(); sticks.setMatrixAt(i, O.matrix);
        O.position.set(ax, hy + 0.42, az); O.rotation.set(0, ry + (s.z > 0 ? Math.PI : 0) * 0 + wv, wv * 0.3); O.updateMatrix(); fl[s.flag].push(O.matrix.clone()); }
      else sticks.setMatrixAt(i, Z); });
    flags.forEach((m, j) => { for (let i = 0; i < n; i++) m.setMatrixAt(i, i < fl[j].length ? fl[j][i] : Z); });
    for (const m of all) m.instanceMatrix.needsUpdate = true; };
  g.userData.set(0.2, 'idle', 0); return g; }
function seatsFor({ x0, x1, z0, dz, y0, dy, rows, sp = 0.62, yaw, seed = 5, fill = 0.9, skip }) { const r = K.rng(seed), out = [];
  for (let j = 0; j < rows; j++) for (let x = x0; x <= x1; x += sp) { if (r() > fill) continue; if (skip && skip(x, j)) continue; out.push({ x: x + (r() - 0.5) * 0.1, y: y0 + j * dy, z: z0 + j * dz + (r() - 0.5) * 0.06, yaw }); }
  return out; }
function stand(T, k, M, { x0, x1, z0, dz, y0, dy, rows, seed = 0 }) { const Wd = x1 - x0, sg = Math.sign(dz), seats = [M.seatA, M.seatB, M.seatC, M.seatD];
  for (let j = 0; j < rows; j++) { const y = y0 + j * dy, z = z0 + j * dz;
    k.box(Wd + 1, y + 0.02, Math.abs(dz), M.conc, (x0 + x1) / 2, (y + 0.02) / 2, z, { r: 0, uv: 2, cls: 'silhouette' });
    k.box(Wd, 0.08, 0.4, seats[(j + seed) % 4], (x0 + x1) / 2, y + 0.42, z + sg * 0.04, { r: 0.03, cast: false });
    k.box(Wd, 0.32, 0.07, seats[(j + seed) % 4], (x0 + x1) / 2, y + 0.62, z + sg * 0.26, { r: 0.03, cast: false }); }
  const zf = z0 - dz * 0.6; k.box(Wd + 1, 0.06, 0.08, M.steel, (x0 + x1) / 2, y0 + 1.0, zf, { r: 0.02, cast: false }); k.box(Wd + 1, y0 + 0.5, 0.22, M.navy, (x0 + x1) / 2, (y0 + 0.5) / 2, zf, { r: 0.01, cast: false });
  for (let x = x0; x <= x1 + 0.01; x += 2.5) k.cyl(0.025, 0.025, 1.0 - 0.0, M.steel, x, y0 + 0.5, zf, { seg: 6, cast: false }); }

// ================================================================ results board ======================================
export const BOARD_ROWS = (list) => list.map(r => r.map(v => v == null ? '' : String(v)));
function boardTex(T) { const tex = canvasTex(T, 1536, 900, () => {}), cv = tex.userData.canvas, x = cv.getContext('2d'); let last = '';
  const draw = (o) => { const key = JSON.stringify(o); if (key === last) return; last = key; const W = cv.width, H = cv.height;
    x.fillStyle = '#0a0c12'; x.fillRect(0, 0, W, H); x.strokeStyle = '#2a2e3a'; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28);
    x.textBaseline = 'middle'; x.font = '800 74px Poppins, sans-serif'; x.fillStyle = '#ffd24a'; x.textAlign = 'center'; x.fillText(o.title || "MEN'S 100 M BACKSTROKE", W / 2, 84);
    x.font = '800 50px Poppins, sans-serif'; x.fillStyle = '#7ad0ff'; x.fillText(o.sub || 'HEAT', W / 2, 158);
    const rows = o.rows || [], y0 = 236, rh = Math.min(78, (H - y0 - 40) / Math.max(1, rows.length));
    rows.forEach((r, i) => { const y = y0 + i * rh + rh / 2, hi = o.hi === i; if (hi) { x.fillStyle = '#ffd24a'; x.fillRect(40, y - rh / 2 + 4, W - 80, rh - 8); }
      x.fillStyle = hi ? '#0a0c12' : '#f4f2e8'; x.font = `800 ${Math.round(rh * 0.66)}px Poppins, sans-serif`; x.textAlign = 'left';
      x.fillText(r[0] || '', 70, y); x.fillText(r[1] || '', 170, y); x.fillText(r[2] || '', 280, y); x.fillText(r[3] || '', 860, y); x.textAlign = 'right'; x.fillText(r[4] || '', W - 220, y);
      if (r[5]) { x.fillStyle = hi ? '#c8102e' : '#ff4a3a'; x.fillText(r[5], W - 70, y); } });
    if (o.wr > 0.5) { x.fillStyle = '#ff3a2a'; x.fillRect(W - 430, 40, 370, 140); x.fillStyle = '#ffffff'; x.font = '800 92px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('W R', W - 245, 112); }
    tex.needsUpdate = true; };
  return { tex, draw }; }

// ================================================================ THE HALL ===========================================
export async function hall(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'hall88'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], P = POOL;
  // ---- water ----
  const water = PL.poolWater(T, { pool: { x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, depth: DEPTH } }); water.userData.keep = true; root.add(water); skip.push(water);
  { const U = water.userData.U; U.uDeep.value.set('#0a7ac8'); U.uShal.value.set('#4ad8e8'); }
  // ---- deck slabs round the basin, gutters, the pool wall ----
  const DY = DECK_Y, XA = -31, XB = 31, ZN = 6.2, ZF = -25;
  for (const [x0, x1, z0, z1] of [[XA, XB, P.z1, ZN], [XA, XB, ZF, P.z0], [XA, P.x0, P.z0, P.z1], [P.x1, XB, P.z0, P.z1]]) k.box(x1 - x0, 0.3, z1 - z0, M.deck, (x0 + x1) / 2, DY - 0.15, (z0 + z1) / 2, { r: 0, uv: 1, cls: 'silhouette' });
  for (const [w, d, x, z] of [[P.x1 - P.x0, 0.05, 0, P.z1 + 0.025], [P.x1 - P.x0, 0.05, 0, P.z0 - 0.025], [0.05, P.z1 - P.z0, P.x0 - 0.025, (P.z0 + P.z1) / 2], [0.05, P.z1 - P.z0, P.x1 + 0.025, (P.z0 + P.z1) / 2]])
    k.box(w, 0.4, d, M.wall, x, -0.2, z, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  { const gr = K.paint(T, 256, 64, (x, hx, w, h) => { x.fillStyle = '#eef0ee'; x.fillRect(0, 0, w, h); for (let u = 4; u < w; u += 16) { x.fillStyle = '#9aa4ac'; x.fillRect(u, 8, 6, h - 16); hx.fillStyle = '#2a2a2a'; hx.fillRect(u, 8, 6, h - 16); } }, { strength: 1.5 });
    const gm = new T.MeshStandardMaterial({ map: gr.map, normalMap: gr.normalMap, roughness: 0.5 }); gm.map.repeat.set(60, 1); gm.normalMap.repeat.set(60, 1);
    for (const z of [P.z1 + 0.16, P.z0 - 0.16]) k.box(P.x1 - P.x0 + 0.6, 0.02, 0.3, gm, 0, DY + 0.006, z, { r: 0, cast: false });
    for (const z of [P.z1 + 0.45, P.z0 - 0.45]) k.box(P.x1 - P.x0 + 1, 0.012, 0.22, M.blue, 0, DY + 0.007, z, { r: 0, cast: false }); }
  // ---- lane ropes, backstroke flags, blocks, grips ----
  const ropes = new T.Group(); ropes.userData.keep = true; root.add(ropes); for (let i = 1; i < 8; i++) ropes.add(laneRope(T, P.x0 + 0.15, P.x1 - 0.15, -i * LANE_W));
  for (const x of [P.x0 + 5, P.x1 - 5]) { root.add(pennantLine(T, k, x, P.z0 - 1.2, P.z1 + 1.2, 1.95, M)); for (const z of [P.z0 - 1.25, P.z1 + 1.25]) k.cyl(0.035, 0.035, 2.1, M.steel, x, DY + 1.05, z, { seg: 8 }); }
  const blocks = []; for (let i = 1; i <= 8; i++) blocks.push(block(T, k, P.x0 - 0.42, laneZ(i), i, M, root));
  // ---- near deck: officials' chairs, a TV camera platform, a towel bench, a pace clock; far deck: judges' table ----
  const chair = (x, z, ry) => { const g = k.group(x, DY, z, ry); k.box(0.46, 0.05, 0.44, M.white, 0, 0.46, 0, { p: g, r: 0.02 }); k.box(0.46, 0.44, 0.05, M.white, 0, 0.72, -0.2, { p: g, r: 0.02 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.015, 0.015, 0.46, M.steel, a * 0.2, 0.23, b * 0.18, { p: g, seg: 6 }); return g; };
  for (const [x, z, ry] of [[-28.4, 1.6, Math.PI / 2], [-28.4, -1.2, Math.PI / 2], [-28.4, -21.4, Math.PI / 2], [26.8, 1.4, -Math.PI / 2], [26.8, -21.4, -Math.PI / 2]]) chair(x, z, ry);
  const tvCam = (x, z, ry, h = 1.6) => { const g = k.group(x, DY, z, ry); k.box(2.2, 0.12, 2.2, M.dark, 0, h, 0, { p: g, r: 0.02 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.08, h, 0.08, M.steel, a, h / 2, b, { p: g, r: 0.01 });
    k.box(2.2, 0.05, 0.05, M.steel, 0, h + 0.9, 1.08, { p: g, r: 0 }); for (const a of [-1.08, 1.08]) k.box(0.05, 0.9, 0.05, M.steel, a, h + 0.45, 1.08, { p: g, r: 0 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.cyl(0.02, 0.02, 1.2, M.dark, Math.cos(a) * 0.3, h + 0.5, Math.sin(a) * 0.3, { p: g, seg: 6, rot: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35] }); }
    k.box(0.42, 0.42, 0.9, M.white, 0, h + 1.25, 0.1, { p: g, r: 0.05 }); k.cyl(0.16, 0.18, 0.5, M.black, 0, h + 1.28, 0.75, { p: g, seg: 20, rot: [Math.PI / 2, 0, 0] }); k.box(0.3, 0.24, 0.3, M.dark, 0, h + 1.52, -0.25, { p: g, r: 0.03 });
    k.box(0.14, 0.1, 0.5, M.dark, 0.32, h + 1.2, -0.45, { p: g, r: 0.02 }); return g; };
  tvCam(-12, 4.4, Math.PI, 1.4); tvCam(14, 4.4, Math.PI, 1.4); tvCam(-28.4, -22.4, Math.PI / 2, 2.2);
  { const b = k.group(6, DY, 4.6, 0); k.box(4.2, 0.08, 0.5, M.wood, 0, 0.44, 0, { p: b, r: 0.02 }); for (const sx of [-1.8, 0, 1.8]) k.box(0.08, 0.42, 0.42, M.steel, sx, 0.21, 0, { p: b, r: 0.01 });
    const tc = ['#e8402e', '#f4c21e', '#2a68c8', '#2a9a5a', '#f2efe6']; for (let i = 0; i < 5; i++) { const t = PL.towelFolded ? PL.towelFolded(T, { color: tc[i] }) : null; if (t) { t.position.set(-1.6 + i * 0.8, 0.48, -0.05); t.rotation.y = (i - 2) * 0.15; b.add(t); } } }
  const pace = PL.paceClock(T, {}); pace.position.set(-22, DY + 2.3, -23.4); pace.userData.keep = true; root.add(pace);
  { const jt = k.group(0, DY, -23, 0); k.box(6, 0.08, 0.8, M.white, 0, 0.76, 0, { p: jt, r: 0.02 }); k.box(6, 0.7, 0.06, M.navy, 0, 0.4, 0.36, { p: jt, r: 0.01 }); for (const x of [-2.8, 2.8]) k.box(0.08, 0.72, 0.7, M.steel, x, 0.36, 0, { p: jt, r: 0.01 }); for (let i = 0; i < 6; i++) k.box(0.36, 0.24, 0.26, M.dark, -2.4 + i * 0.95, 0.92, -0.1, { p: jt, r: 0.02 }); }
  // ---- stands ----
  stand(T, k, M, { x0: -27, x1: 27, z0: 6.9, dz: 0.85, y0: 0.6, dy: 0.5, rows: 12, seed: 0 });
  stand(T, k, M, { x0: -27, x1: 27, z0: -25.9, dz: -0.85, y0: 0.6, dy: 0.55, rows: 12, seed: 2 });
  const BAN = V(-4, 0.6 + 1.6, 6.9 - 0.12);   // banner held over the front rail by two fans in row 0
  const banX0 = BAN.x - 3.2, banX1 = BAN.x + 3.2;
  const seatsN = seatsFor({ x0: -26.5, x1: 26.5, z0: 6.9 + 0.08, dz: 0.85, y0: 0.6 + 0.2, dy: 0.5, rows: 12, yaw: Math.PI, seed: 5, skip: (x, j) => j === 0 && x > banX0 - 0.3 && x < banX1 + 0.3 && Math.abs(x - BAN.x) < 2.6 });
  const seatsF = seatsFor({ x0: -26.5, x1: 26.5, z0: -25.9 - 0.08, dz: -0.85, y0: 0.6 + 0.2, dy: 0.55, rows: 12, yaw: 0, seed: 9 });
  const crowdN = crowdMesh(T, seatsN, { seed: 11, mix: [0, 0, 1, 1, 2, 3] }), crowdF = crowdMesh(T, seatsF, { seed: 23, mix: [0, 1, 2, 2, 3] }); crowdN.userData.keep = crowdF.userData.keep = true; root.add(crowdN, crowdF);
  // the BERKOFF BLASTOFF banner (cloth, opaque): rolls down from a bar held by two fans in row 0
  const banner = new T.Group(); banner.userData.keep = true; banner.position.copy(BAN); root.add(banner);
  const banTex = canvasTex(T, 1536, 320, (x, w, h) => { x.fillStyle = '#f6f2e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1f3466'; x.lineWidth = 22; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#c8102e'; x.fillRect(30, 30, w - 60, 26); x.fillRect(30, h - 56, w - 60, 26);
    x.font = '800 150px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#17121c'; x.strokeText('BERKOFF BLASTOFF!', w / 2, h / 2 + 6); x.fillStyle = '#1f3466'; x.fillText('BERKOFF BLASTOFF!', w / 2, h / 2 + 6); });
  const banCloth = new T.Mesh(new T.PlaneGeometry(6.4, 1.34, 24, 4).translate(0, -0.67, 0), std(T, '#ffffff', { map: banTex, roughness: 0.85, side: T.DoubleSide })); banCloth.rotation.y = Math.PI; banCloth.castShadow = false; mark(banCloth, { noCheck: true, noContact: true }); banner.add(banCloth);
  const banBar = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 6.6, 10).rotateZ(Math.PI / 2), M.wood); mark(banBar, { noCheck: true, noContact: true }); banner.add(banBar);
  const banP0 = banCloth.geometry.attributes.position.array.slice();
  const banHold = seatsFor({ x0: BAN.x - 3.1, x1: BAN.x + 3.1, z0: BAN.z + 0.1, dz: 0.85, y0: 0.6 + 0.2, dy: 0.5, rows: 1, sp: 6.2, yaw: Math.PI, seed: 3, fill: 2 });
  const holders = crowdMesh(T, banHold, { seed: 31, flags: 0 }); holders.userData.keep = true; root.add(holders);
  // ---- walls, windows, roof ----
  const H = 17, WX = 31, Z0 = -37.8, Z1 = 17.8;
  { k.box(2 * WX, H, 0.3, M.wall, 0, H / 2, Z0, { r: 0, uv: 3, cls: 'silhouette', cast: false }); k.box(2 * WX, H, 0.3, M.wall, 0, H / 2, Z1, { r: 0, uv: 3, cls: 'silhouette', cast: false });
    for (const sx of [-1, 1]) k.box(0.3, H, Z1 - Z0, M.wall, sx * WX, H / 2, (Z0 + Z1) / 2, { r: 0, uv: 3, cls: 'silhouette', cast: false });
    // a five-colour band (no rings, no logo) along both long walls under the windows
    for (const [z, ry] of [[Z0 + 0.17, 0], [Z1 - 0.17, Math.PI]]) { const band = canvasTex(T, 2048, 128, (x, w, h) => { ['#2a68c8', '#f4c21e', '#1a1414', '#2a9a5a', '#e8402e'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * w / 5, 0, w / 5 + 1, h); }); });
      const bm = new T.Mesh(new T.PlaneGeometry(2 * WX, 0.8), std(T, '#ffffff', { map: band, roughness: 0.7 })); bm.position.set(0, 15.2, z); bm.rotation.y = ry; root.add(bm); }
    // high windows (bright cards, not shadow casters) and window frames on the +x end wall, where the dawn sun comes in
    const winM = new T.MeshBasicMaterial({ color: '#dff0ff' }); for (let i = 0; i < 6; i++) { const z = -32 + i * 8.6; const w = new T.Mesh(new T.PlaneGeometry(6.4, 4.2), winM); w.position.set(WX - 0.17, 10.6, z); w.rotation.y = -Math.PI / 2; w.userData.inkClass = 'hidden'; root.add(w); skip.push(w);
      k.box(0.2, 0.18, 6.6, M.white, WX - 0.2, 8.45, z, { r: 0.02, cast: false }); k.box(0.2, 0.18, 6.6, M.white, WX - 0.2, 12.75, z, { r: 0.02, cast: false }); for (const dz of [-3.2, 0, 3.2]) k.box(0.2, 4.4, 0.16, M.white, WX - 0.2, 10.6, z + dz, { r: 0.01, cast: false }); }
    // roof slab and trusses
    k.box(2 * WX + 1, 0.3, Z1 - Z0, M.white, 0, H + 0.15, (Z0 + Z1) / 2, { r: 0, cast: false, cls: 'silhouette' });
    for (let i = 0; i < 15; i++) { const x = -WX + 2 + i * 4.3; k.box(0.4, 1.2, Z1 - Z0, M.steel, x, H - 0.6, (Z0 + Z1) / 2, { r: 0.03, cast: false }); }
    for (let j = 0; j < 8; j++) { const z = Z0 + 3 + j * (Z1 - Z0 - 6) / 7; k.box(2 * WX, 0.3, 0.3, M.steel, 0, H - 1.3, z, { r: 0.02, cast: false }); }
    // flood light pods along the trusses: bright discs
    for (let i = 0; i < 6; i++) for (const z of [-24, -10, 4]) { const x = -25 + i * 10; const d = new T.Mesh(new T.CircleGeometry(0.5, 20).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#fffbe8' })); d.position.set(x, H - 1.72, z); d.userData.inkClass = 'hidden'; root.add(d); skip.push(d); k.cyl(0.62, 0.55, 0.3, M.dark, x, H - 1.55, z, { seg: 20, cast: false }); }
    // flags of the nations hanging from the far wall (plain colour fields; Korea, Japan, USA)
    const hk = ['kr', 'jp', 'us', 'ol', 'kr', 'jp', 'us', 'ol'];
    for (let i = 0; i < 8; i++) { const f = new T.Mesh(new T.PlaneGeometry(3.0, 2.0, 8, 4), std(T, '#ffffff', { map: flagTex(T, hk[i]), roughness: 0.85, side: T.DoubleSide })); const pp = f.geometry.attributes.position; for (let q = 0; q < pp.count; q++) pp.setZ(q, Math.sin(pp.getX(q) * 2.1 + i) * 0.07); f.geometry.computeVertexNormals();
      const x = i < 4 ? -27 + i * 3.6 : 16.2 + (i - 4) * 3.6; f.position.set(x, 13.2, Z0 + 0.35); f.castShadow = false; f.userData.inkClass = 'silhouette'; root.add(f); } }
  // ---- results board on the far wall ----
  const BT = boardTex(T); { const g = k.group(BOARD[0], BOARD[1], BOARD[2], Math.PI / 2); k.box(15.4, 8.4, 0.5, M.black, 0, 0, -0.15, { p: g, r: 0.05 }); k.box(15.8, 0.5, 0.8, M.navy, 0, 4.4, 0, { p: g, r: 0.04 }); k.box(15.8, 0.3, 0.8, M.navy, 0, -4.3, 0, { p: g, r: 0.04 });
    const face = new T.Mesh(new T.PlaneGeometry(14.6, 7.6), new T.MeshBasicMaterial({ map: BT.tex, toneMapped: false })); face.position.set(0, 0, 0.12); mark(face, { noCheck: true }); face.userData.inkClass = 'hidden'; g.add(face); skip.push(face);
    const clk = canvasTex(T, 512, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.font = '800 86px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SEOUL 1988', w / 2, h / 2 + 4); });
    const lab = new T.Mesh(new T.PlaneGeometry(4.2, 1.05), new T.MeshBasicMaterial({ map: clk, transparent: true, toneMapped: false })); lab.position.set(0, 4.42, 0.42); ghostify(lab); g.add(lab); skip.push(lab); }
  BT.draw({ rows: [] });
  // ---- ghosts: dark swimmer shapes under the surface, seen from above (blended, not alpha-tested) ----
  const ghTex = canvasTex(T, 256, 96, (x, w, h) => { x.fillStyle = 'rgba(4,24,60,.78)'; x.shadowColor = 'rgba(4,24,60,.8)'; x.shadowBlur = 10;   // head leads at +x (u = 1)
    x.beginPath(); x.ellipse(w * 0.5, h / 2, w * 0.24, h * 0.2, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(w * 0.8, h / 2, h * 0.17, 0, TAU); x.fill();
    x.fillRect(w * 0.84, h / 2 - 5, w * 0.13, 10); x.fillRect(w * 0.08, h / 2 - 13, w * 0.22, 9); x.fillRect(w * 0.08, h / 2 + 4, w * 0.22, 9); });
  const ghosts = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.PlaneGeometry(2.4, 0.9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: ghTex, transparent: true, depthWrite: false, toneMapped: false })); m.position.y = 0.006; m.renderOrder = 2; ghostify(m); m.visible = false; m.userData.keep = true; root.add(m); skip.push(m); return m; });
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.includes(q) || skip.push(q); if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; });
  const val = (v, t) => typeof v === 'function' ? v(t) : v;
  const BAN_ROLL = (kk) => { const p = banCloth.geometry.attributes.position, a = p.array; for (let i = 0; i < p.count; i++) { const y0 = banP0[i * 3 + 1], x0 = banP0[i * 3]; a[i * 3 + 1] = y0 * Math.max(0.02, kk); a[i * 3 + 2] = (1 - kk) * 0.05 * Math.sin(x0 * 3) + 0.04 * Math.sin(x0 * 1.7 + y0 * 2); } p.needsUpdate = true; };
  const U = {
    board: (bo) => BT.draw(bo),
    rings: (list) => water.userData.rings(list),
    ghost: (i, x, z, yaw = 0, kk = 1) => { const g = ghosts[i]; g.visible = kk > 0.01; g.position.set(x, 0.006, z); g.rotation.y = yaw; g.material.opacity = kk; },
    crowd: (level, mood, t, hide) => { crowdN.userData.set(level, mood, t, hide); crowdF.userData.set(level, mood, t, hide); },
    banner: (kk, t) => { banner.visible = kk > 0.001; BAN_ROLL(clamp(kk)); holders.userData.set(1, 'cheer', t, !banner.visible); banner.position.y = BAN.y + 0.06 * Math.sin(t * 6) * kk; banner.rotation.z = 0.02 * Math.sin(t * 3); },
    update(t, s = {}) { root.updateMatrixWorld(true); const WU = water.userData.U; WU.uT.value = t; WU.uO.value.setFromMatrixPosition(root.matrixWorld); water.userData.rings([]); ghosts.forEach(g => (g.visible = false));
      const hide = !!val(s.empty, t); U.crowd(val(s.crowd, t) ?? 0.25, val(s.mood, t) || 'idle', t, hide); U.banner(hide ? 0 : val(s.banner, t) ?? 0, t);
      const bo = val(s.board, t); if (bo) BT.draw(bo);
      ropes.position.y = 0.012 * Math.sin(t * 1.7); ropes.rotation.x = 0.002 * Math.sin(t * 1.3);
      pace.userData.update && pace.userData.update(t, 1); } };
  Object.assign(root.userData, { kind: 'hall88', indoors: true, skipTone: skip, classes: { wall: [M.wall, M.conc, M.white], metal: [M.steel, M.chrome], paint: [M.navy, M.blue, M.red, M.yellow, M.dark, M.black, M.seatA, M.seatB, M.seatC, M.seatD], wood: [M.wood], cloth: [M.cloth] }, mirror: [M.deck], floorY: DECK_Y, wind: [],
    water, ropes, blocks, crowd: [crowdN, crowdF], banner, ...U,
    block: (i) => V(P.x0 - 0.42, DY + 0.8, laneZ(i)),
    grip: (i, sd) => V(P.x0 - 0.42 + 0.31, DY + 0.66, laneZ(i) + sd * 0.2),
    marks: { wallL: V(P.x0, 0, laneZ(4)), deck: V(-6, DY, 1.6), coach: V(-14, DY, 1.5), official: V(-27.4, DY, 1.2), stand: V(0, 0.8, 7.0), banner: BAN.clone(), board: V(...BOARD) },
    cams: { wide: { p: V(20, 9, 8), l: V(-18, 1.5, -10) }, board: { p: V(-19.5, 1.0, -7.4), l: V(-26, 4.5, -9.5) }, wall: { p: V(-26.4, 2.2, laneZ(4) + 0.4), l: V(-24.2, -0.4, laneZ(4)) }, deck: { p: V(-20, 1.6, 2.4), l: V(-10, 0.2, -6) }, dawn: { p: V(20, 3, 3), l: V(0, 0, -8) } } });
  U.update(0, {}); return root;
}

// ================================================================ UNDER THE WATER =====================================
export async function under(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'under88'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [], P = POOL, D = DEPTH;
  const U = { uT: { value: 0 }, uO: { value: new T.Vector3() } };
  const floorT = K.paint(T, 1024, 1024, (x, hx, w, h) => { const n = 8, s = w / n, r = K.rng(21);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = K.jitter('#62bade', 1 + (r() - 0.5) * 0.05); x.fillRect(i * s, j * s, s, s); }
    x.fillStyle = '#a4dcf0'; hx.fillStyle = '#3a3a3a'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 3, 0, 6, h); x.fillRect(0, i * s - 3, w, 6); hx.fillRect(i * s - 3, 0, 6, h); hx.fillRect(0, i * s - 3, w, 6); } }, { strength: 1.4 });
  const causify = (m, amt = 0.9) => { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vCWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = `varying vec3 vCWP; uniform float uT; uniform vec3 uO;\n${CAUS}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 cp = vCWP - uO; float cz = smoothstep(0.12, 0.55, causU(cp.xz * 0.8 + vec2(cp.y * 0.3), uT * 0.55)); float dk = smoothstep(-2.6, 0.0, cp.y); outgoingLight *= mix(0.6, 1.0, dk); outgoingLight += vec3(0.7, 1.0, 1.0) * cz * ${amt.toFixed(2)} * mix(0.7, 1.0, dk) * step(cp.y, -0.05); }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'causify88' + amt; return m; };
  const NS = new T.Vector2(0.45, 0.45);
  const tileM = causify(new T.MeshStandardMaterial({ map: floorT.map, normalMap: floorT.normalMap, normalScale: NS, roughness: 0.4 }), 1.3);
  const wallM = causify(new T.MeshStandardMaterial({ map: floorT.map, normalMap: floorT.normalMap, normalScale: NS, roughness: 0.4, color: '#cfeaff' }), 0.45);
  const laneM = causify(new T.MeshStandardMaterial({ color: '#13254e', roughness: 0.45 }), 0.4);
  const Wd = P.x1 - P.x0, Dd = P.z1 - P.z0;
  floorT.map.repeat.set(1, 1);
  k.box(Wd, 0.2, Dd, tileM, 0, -D - 0.1, (P.z0 + P.z1) / 2, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  for (const [w, h, d, x, z] of [[Wd, D + 0.6, 0.2, 0, P.z0 - 0.1], [Wd, D + 0.6, 0.2, 0, P.z1 + 0.1], [0.2, D + 0.6, Dd, P.x0 - 0.1, (P.z0 + P.z1) / 2], [0.2, D + 0.6, Dd, P.x1 + 0.1, (P.z0 + P.z1) / 2]])
    k.box(w, h, d, wallM, x, -D / 2 + 0.3, z, { r: 0, uv: 1, cls: 'silhouette', cast: false });
  for (let i = 1; i <= 8; i++) { const z = laneZ(i); k.box(Wd - 4, 0.014, 0.25, laneM, 0, -D + 0.007, z, { r: 0, cast: false });
    for (const x of [P.x0 + 2, P.x1 - 2]) k.box(0.25, 0.014, 1.0, laneM, x, -D + 0.007, z, { r: 0, cast: false });
    for (const x of [P.x0 + 0.005, P.x1 - 0.005]) { k.box(0.012, 1.2, 0.25, laneM, x, -1.0, z, { r: 0, cast: false }); k.box(0.012, 0.25, 0.5, laneM, x, -0.45, z, { r: 0, cast: false }); } }
  // lane rope floats seen from below (solid), hanging at the surface
  const ropes = new T.Group(); ropes.userData.keep = true; root.add(ropes); for (let i = 1; i < 8; i++) { const r = laneRope(T, P.x0 + 0.15, P.x1 - 0.15, -i * LANE_W); r.position.y = -0.03; ropes.add(r); }
  // the surface from below
  const surfM = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, fog: false });
  surfM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWP; uniform float uT; uniform vec3 uO;\n${CAUS}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   { vec3 p = vWP - uO, cam = cameraPosition - uO; vec3 d = normalize(p - cam); float up = clamp(d.y, 0.0, 1.0);
     float win = smoothstep(0.6, 0.74, up);
     float cz = caus(p.xz * 0.7, uT * 0.6), cz2 = caus(p.xz * 1.6 + 3.0, uT * 0.8);
     vec3 deep = vec3(0.05, 0.32, 0.6), bright = vec3(0.72, 0.97, 1.0);
     vec3 col = mix(deep * (0.85 + 0.45 * cz), bright * (0.92 + 0.22 * cz2), win);
     col += vec3(0.5, 0.75, 0.8) * smoothstep(0.55, 1.3, cz) * 0.4;
     float dist = length(p - cam); col = mix(col, vec3(0.04, 0.26, 0.55), smoothstep(5.0, 18.0, dist));
     diffuseColor.rgb = col; }`); };
  surfM.customProgramCacheKey = () => 'surfUnder88';
  const surf = new T.Mesh(new T.PlaneGeometry(Wd, Dd).rotateX(Math.PI / 2), surfM); surf.position.set(0, 0, (P.z0 + P.z1) / 2); mark(surf, { noCheck: true, noContact: true, keep: true }); surf.userData.inkClass = 'silhouette'; root.add(surf); skip.push(surf);
  // light rays: additive soft planes hanging from the surface (blended, no alpha test)
  const rayTex = canvasTex(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); });
  const rays = [], r = K.rng(o.seed ?? 7);
  for (let i = 0; i < 70; i++) { const m = new T.MeshBasicMaterial({ map: rayTex, color: '#b8f4ff', transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: true });
    const w = 0.3 + r() * 0.8, hgt = 2.4 + r() * 1.2, g = new T.PlaneGeometry(w, hgt); g.translate(0, -hgt / 2, 0); const ry = new T.Mesh(g, m);
    ry.position.set(P.x0 + 1 + r() * (Wd - 2), 0, P.z0 + 0.5 + r() * (Dd - 1)); ry.rotation.set(0, r() * Math.PI, 0.28); Object.assign(ry.userData, { noCheck: true, noDepth: true, noContact: true, inkClass: 'hidden', ph: r() * TAU, base: 0.14 + r() * 0.12, z0: 0.28, keep: true }); ry.renderOrder = 3; root.add(ry); rays.push(ry); skip.push(ry); }
  // drifting specks (small soft points, one draw)
  const NSP = 900, spG = new T.BufferGeometry(), spP = new Float32Array(NSP * 3), sp0 = [];
  for (let i = 0; i < NSP; i++) sp0.push([P.x0 + r() * Wd, -D + 0.1 + r() * (D - 0.2), P.z0 + r() * Dd, r() * TAU]);
  spG.setAttribute('position', new T.BufferAttribute(spP, 3));
  const spT = canvasTex(T, 32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
  const specks = new T.Points(spG, new T.PointsMaterial({ map: spT, size: 0.035, transparent: true, depthWrite: false, opacity: 0.6, color: '#dff8ff' })); specks.frustumCulled = false; ghostify(specks); specks.userData.keep = true; root.add(specks); skip.push(specks);
  const bub = PL.bubbles(T, 260); bub.userData.keep = true; root.add(bub);
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.includes(q) || skip.push(q); });
  const update = (t, s = {}) => { root.updateMatrixWorld(true); U.uT.value = t; U.uO.value.setFromMatrixPosition(root.matrixWorld); const rk = s.under && s.under.rays != null ? s.under.rays : 1;
    for (const ry of rays) { const d = ry.userData; ry.material.opacity = d.base * rk * (0.65 + 0.35 * Math.sin(t * 0.9 + d.ph)); ry.rotation.z = d.z0 + Math.sin(t * 0.4 + d.ph) * 0.04; }
    for (let i = 0; i < NSP; i++) { const [x, y, z, ph] = sp0[i]; spP[i * 3] = x + Math.sin(t * 0.3 + ph) * 0.15; spP[i * 3 + 1] = y + Math.sin(t * 0.2 + ph * 2) * 0.1; spP[i * 3 + 2] = z + Math.cos(t * 0.25 + ph) * 0.12; } spG.attributes.position.needsUpdate = true;
    ropes.position.y = 0.01 * Math.sin(t * 1.7); bub.userData.update(t); };
  Object.assign(root.userData, { kind: 'under88', indoors: true, skipTone: skip, classes: { paint: [wallM, laneM, tileM] }, mirror: [], floorY: -D, wind: [], update, bubbles: bub, rays, surface: surf,
    lane: (i, x = 0, depth = 0.8) => V(x, -depth, laneZ(i)),
    marks: { floor: V(0, -D, laneZ(4)) }, cams: { side: { p: V(0, -0.9, laneZ(4) + 3), l: V(0, -0.9, laneZ(4)) } } });
  update(0, {}); return root;
}

// ================================================================ THE DIAGRAM TANK ===================================
export async function tank(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'tank88'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), skip = [];
  const X0 = -7, X1 = 7, ZB = -0.8, ZF = 0.8, YF = 0.3, YS = TANK_Y;
  const stageM = std(T, '#2a3466', { roughness: 0.28 }), cycM = std(T, '#1c2a5a', { roughness: 0.8 }), trim = std(T, '#ffd24a', { roughness: 0.4 });
  // stage floor (the mirror) and a curved backdrop
  k.box(30, 0.2, 14, stageM, 0, -0.1, -2, { r: 0, cls: 'silhouette' });
  { const g = new T.CylinderGeometry(9, 9, 30, 32, 1, true, Math.PI * 0.5, Math.PI * 0.5).rotateZ(Math.PI / 2); const m = new T.Mesh(g, std(T, '#1c2a5a', { roughness: 0.85, side: T.DoubleSide })); m.position.set(0, 9, -0.2 + 0); m.rotation.y = 0; m.scale.set(1, 1, 1); }
  k.box(30, 14, 0.3, cycM, 0, 7, -6.5, { r: 0, cls: 'silhouette', cast: false, uv: 3 });
  // soft gradient glow behind the tank (basic, skip tone)
  const glowT = canvasTex(T, 512, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.55, 10, w / 2, h * 0.55, w * 0.55); g.addColorStop(0, 'rgba(90,150,255,.55)'); g.addColorStop(1, 'rgba(90,150,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const glow = new T.Mesh(new T.PlaneGeometry(26, 10), new T.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, toneMapped: false })); glow.position.set(0, 3.2, -6.3); ghostify(glow); glow.userData.keep = true; root.add(glow); skip.push(glow);
  // tank: base plinth, metal frame, tiled back and floor inside
  const tileT = tileTex(T, { base: '#7ac8e8', grout: '#b8e8f8', n: 4, seed: 12, str: 1.2 }), tileM = new T.MeshStandardMaterial({ map: tileT.map, normalMap: tileT.normalMap, roughness: 0.35 });
  k.box(X1 - X0 + 0.6, YF, ZF - ZB + 0.6, M.navy, 0, YF / 2, 0, { r: 0.03 });
  k.box(X1 - X0, 0.04, ZF - ZB, tileM, 0, YF + 0.02, 0, { r: 0, cast: false });
  k.box(X1 - X0, YS - YF + 0.4, 0.06, tileM, 0, (YS + YF + 0.4) / 2, ZB - 0.03, { r: 0, cast: false });
  k.box(X1 - X0 - 1, 0.012, 0.22, std(T, '#13254e'), 0, YF + 0.045, 0, { r: 0, cast: false });
  for (const [x, z] of [[X0, ZF], [X1, ZF], [X0, ZB], [X1, ZB]]) k.box(0.1, YS - YF + 0.5, 0.1, M.steel, x, (YS + YF + 0.5) / 2, z, { r: 0.015 });
  for (const z of [ZF, ZB]) k.box(X1 - X0 + 0.1, 0.1, 0.1, M.steel, 0, YS + 0.5, z, { r: 0.015 });
  for (const x of [X0, X1]) k.box(0.06, YS - YF + 0.4, ZF - ZB, std(T, '#8ad0f0', { roughness: 0.1 }), x, (YS + YF + 0.4) / 2, 0, { r: 0, cast: false });
  k.box(X1 - X0 + 0.6, 0.06, 0.08, trim, 0, YF + 0.03, ZF + 0.31, { r: 0.01, cast: false });
  // a lane rope along the back at the surface (solid floats)
  { const rope = laneRope(T, X0 + 0.1, X1 - 0.1, ZB + 0.12); rope.position.y = YS; rope.userData.keep = true; root.add(rope); }
  // water: the front pane (tinted, transparent) and the top surface (transparent), both displaced by the waves
  const NXs = 140, surfG = new T.PlaneGeometry(X1 - X0, ZF - ZB, NXs, 6).rotateX(-Math.PI / 2), frontG = new T.PlaneGeometry(X1 - X0, YS - YF, NXs, 1);
  surfG.translate(0, YS, 0); frontG.translate(0, (YS + YF) / 2, ZF);
  const surfM = new T.MeshStandardMaterial({ color: '#7ad8f4', roughness: 0.08, metalness: 0.0, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, emissive: '#1a6aa0', emissiveIntensity: 0.25 });
  const frontM = new T.MeshBasicMaterial({ color: '#3aa8e8', transparent: true, opacity: 0.36, depthWrite: false, toneMapped: false });
  const surf = new T.Mesh(surfG, surfM), front = new T.Mesh(frontG, frontM); surf.renderOrder = 5; front.renderOrder = 6; for (const m of [surf, front]) { ghostify(m); m.userData.keep = true; m.userData.noInk = false; root.add(m); skip.push(m); }
  surf.userData.inkClass = 'silhouette';
  const sP0 = surfG.attributes.position.array.slice(), fP0 = frontG.attributes.position.array.slice();
  // the waterline edge on the front pane: a thin bright strip that follows the surface
  const edgeG = new T.PlaneGeometry(X1 - X0, 0.05, NXs, 1); edgeG.translate(0, YS, ZF + 0.004); const edge = new T.Mesh(edgeG, new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); ghostify(edge); edge.userData.keep = true; edge.renderOrder = 7; root.add(edge); skip.push(edge); const eP0 = edgeG.attributes.position.array.slice();
  // labels (cards) and speed arrows
  const card = (text, bg, fg) => { const tx = canvasTex(T, 768, 220, (x, w, h) => { x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = 16; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 40); x.fill(); x.stroke(); x.fillStyle = fg; x.font = '800 120px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 6); });
    const m = new T.Mesh(new T.PlaneGeometry(2.2, 0.63), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); ghostify(m); m.userData.keep = true; m.renderOrder = 8; m.visible = false; root.add(m); skip.push(m); return m; };
  const labW = card('WAVES', '#ff5a3a', '#ffffff'), labN = card('NO WAVES', '#5ae08a', '#17121c');
  const arrow = (col) => { const s = new T.Shape(); s.moveTo(0, -0.12); s.lineTo(0.9, -0.12); s.lineTo(0.9, -0.28); s.lineTo(1.35, 0); s.lineTo(0.9, 0.28); s.lineTo(0.9, 0.12); s.lineTo(0, 0.12); s.closePath();
    const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: col, toneMapped: false, transparent: true })); const ol = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: INK, toneMapped: false })); ol.scale.setScalar(1.08); ol.position.set(-0.05, 0, -0.003); m.add(ol); ghostify(m); m.userData.keep = true; m.renderOrder = 8; m.visible = false; root.add(m); skip.push(m); return m; };
  const arT = arrow('#ffd24a'), arU = arrow('#5ae08a');
  root.updateMatrixWorld(true); mergeStatic(T, root);
  root.traverse(q => { if (q.isMesh && q.name === 'merged') q.userData.noCheck = true; if (q.isMesh && q.material && (q.material.isMeshBasicMaterial || q.material.transparent)) skip.includes(q) || skip.push(q); });
  let wv = { xs: 0, k: 0, t: 0 };
  const H = (x, z, t) => { const ripple = 0.012 * Math.sin(x * 3.1 + t * 1.6) + 0.008 * Math.sin(z * 5 + x * 1.3 - t * 2.1); if (wv.k <= 0) return ripple; const d = x - wv.xs;
    const bow = 0.2 * Math.exp(-((d - 0.55) ** 2) / 0.09), wake = d < 0 ? 0.11 * Math.sin(d * 5.2 + wv.t * 9) * Math.exp(d / 2.6) : 0, dip = -0.08 * Math.exp(-((d + 0.2) ** 2) / 0.2);
    return ripple + wv.k * (bow + wake + dip) * (0.75 + 0.25 * Math.cos(z * 2.2)); };
  const apply = (t) => { const sp = surfG.attributes.position, a = sp.array; for (let i = 0; i < sp.count; i++) { const x = sP0[i * 3], z = sP0[i * 3 + 2]; a[i * 3 + 1] = YS + H(x, z, t); } sp.needsUpdate = true; surfG.computeVertexNormals();
    const fp = frontG.attributes.position, b = fp.array; for (let i = 0; i < fp.count; i++) { const x = fP0[i * 3], y = fP0[i * 3 + 1]; if (y > (YS + YF) / 2) b[i * 3 + 1] = YS + H(x, ZF, t); } fp.needsUpdate = true;
    const ep = edgeG.attributes.position, c = ep.array; for (let i = 0; i < ep.count; i++) { const x = eP0[i * 3], y = eP0[i * 3 + 1]; c[i * 3 + 1] = y + H(x, ZF, t); } ep.needsUpdate = true; };
  const pop = (m, kk, x, y) => { m.visible = kk > 0.01; m.position.set(x, y, ZF + 0.5); const s = kk < 1 ? kk * (1 + 0.25 * Math.sin(kk * Math.PI)) : 1; m.scale.setScalar(Math.max(0.001, s)); };
  const Ud = {
    waves: (xs, kk, t) => { wv = { xs, k: kk, t }; apply(t); },
    labels: (kW, kN, oo = {}) => { pop(labW, kW, oo.xW ?? -2, oo.yW ?? YS + 0.75); pop(labN, kN, oo.xN ?? 2, oo.yN ?? 0.95); },
    arrows: (kT, kU, xT = 0, xU = 0, yU = 1.45, sU = 1.6) => { arT.visible = kT > 0.01; arT.position.set(xT, YS + 0.42, ZF + 0.45); arT.scale.set(Math.max(0.001, kT), 1, 1); arU.visible = kU > 0.01; arU.position.set(xU, yU, ZF + 0.45); arU.scale.set(Math.max(0.001, kU) * sU, sU / 1.6, 1); },
    update(t) { root.updateMatrixWorld(true); wv = { xs: 0, k: 0, t }; apply(t); labW.visible = labN.visible = arT.visible = arU.visible = false; } };
  Object.assign(root.userData, { kind: 'tank88', indoors: true, skipTone: skip, classes: { paint: [M.navy, stageM, cycM, trim], metal: [M.steel], stone: [tileM] }, mirror: [stageM], floorY: 0, wind: [], ...Ud,
    H: (x, z, t) => YS + H(x, z, t),
    marks: { top: V(0, YS - 0.12, 0), deep: V(0, 1.2, 0) }, cams: { front: { p: V(-1.5, 2.0, 9.5), l: V(0, 1.6, 0) } } });
  Ud.update(0); return root;
}

// ================================================================ PROPS ===============================================
export function stopwatch(T) { const g = new T.Group(), k = makeKit(T, g), chrome = std(T, '#e4eaf0', { roughness: 0.2, metalness: 0.7 }), dark = std(T, '#1c1e24', { roughness: 0.4 });
  k.cyl(0.05, 0.05, 0.022, chrome, 0, 0, 0, { p: g, rot: [Math.PI / 2, 0, 0], seg: 24 }); k.cyl(0.012, 0.012, 0.03, chrome, 0, 0.062, 0, { p: g, seg: 10 }); k.cyl(0.018, 0.018, 0.012, chrome, 0, 0.08, 0, { p: g, seg: 12 });
  const faceT = canvasTex(T, 128, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(64, 64, 62, 0, TAU); x.fill(); x.strokeStyle = '#17121c'; x.lineWidth = 3; for (let i = 0; i < 60; i += 5) { const a = i / 60 * TAU; x.beginPath(); x.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); } x.fillStyle = '#c8102e'; x.font = '800 22px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('60', 64, 32); });
  const face = new T.Mesh(new T.CircleGeometry(0.044, 24), new T.MeshBasicMaterial({ map: faceT, toneMapped: false })); face.position.z = 0.0115; g.add(face); mark(face, { noInk: true });
  const hand = new T.Mesh(new T.BoxGeometry(0.004, 0.038, 0.002).translate(0, 0.017, 0), new T.MeshBasicMaterial({ color: '#c8102e', toneMapped: false })); hand.position.z = 0.013; g.add(hand);
  g.userData.set = (sec) => { hand.rotation.z = -sec / 60 * TAU; }; g.userData.grip = new T.Vector3(0, -0.04, 0); mark(g, { noCheck: true }); return g; }
export function arrowSign(T, text = 'ON TOP', o = {}) { const g = new T.Group(); const tx = canvasTex(T, 512, 640, (x, w, h) => { x.lineJoin = 'round'; const sh = () => { x.beginPath(); x.moveTo(150, 250); x.lineTo(362, 250); x.lineTo(362, 430); x.lineTo(470, 430); x.lineTo(256, 620); x.lineTo(42, 430); x.lineTo(150, 430); x.closePath(); };
    sh(); x.lineWidth = 26; x.strokeStyle = INK; x.stroke(); x.fillStyle = o.color || '#ff3b30'; x.fill(); x.fillStyle = '#ffd24a'; x.strokeStyle = INK; x.lineWidth = 20; x.beginPath(); x.roundRect(14, 20, w - 28, 200, 40); x.fill(); x.stroke();
    x.fillStyle = INK; x.font = '800 130px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, 124); });
  const m = new T.Mesh(new T.PlaneGeometry(1.0, 1.25), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthWrite: false })); m.position.y = 0.625; m.renderOrder = 9; g.add(m); ghostify(g); g.userData.base = 1; return g; }
export function flagProp(T, kind = 'jp') { const g = new T.Group(), k = makeKit(T, g); k.cyl(0.01, 0.01, 0.7, std(T, '#d8c8a0'), 0, 0.35, 0, { p: g, seg: 6 }); const f = new T.Mesh(new T.BoxGeometry(0.48, 0.32, 0.01).translate(0.24, 0, 0), std(T, '#ffffff', { map: flagTex(T, kind), roughness: 0.8 })); f.position.y = 0.52; g.add(f); g.userData.cloth = f; mark(g, { noCheck: true }); return g; }

// ================================================================ CAST ================================================
// swimmers: the cap is a smooth painted "helmet" of hair in the cap colour (Ricks hair = a smooth helmet), goggles drawn as
// round rims (face2.js glasses). Pale torso with coloured trunks; thick legs (pool.js) added by dress(); no shoes.
const SW = (seed, cap, trunks, o = {}) => ({ seed, bean: true, hat: 'none', hair: cap, hairStyle: 'bowl', glasses: o.goggles ?? true, brows: o.brows || 'thick', browC: o.browC || '#2a1a12', costume: { base: o.chest || '#eedfd6', trousers: trunks, seed }, limbC: o.limb || '#c8b0b4', legC: o.limb || '#c8b0b4', shoe: o.limb || '#c8b0b4', ...o.spec });
export const suzukiSpec = (o = {}) => SW(7101, '#d8202a', '#c8102e', { brows: 'thick', ...o });
export const berkoffSpec = (o = {}) => SW(7102, '#1f3466', '#1f3466', { brows: 'thick', browC: '#5a3a1a', spec: { wide: 1.06, ...(o.spec || {}) }, ...o });
export const swimmerSpec = (i = 0, o = {}) => SW(7110 + i, o.cap || ['#c8102e', '#f4f2ec', '#2a9a5a', '#f4c21e', '#2a68c8', '#1a1414'][i % 6], o.trunks || ['#1a1414', '#2a68c8', '#2a9a5a', '#c8302a', '#1f3466', '#5a3a8a'][i % 6], o);
export const coachSpec = (o = {}) => ({ seed: 7120, bean: true, hat: 'flatcap', hatC: '#1f3466', hair: '#5a3a24', hairStyle: 'side', brows: 'thick', browC: '#3a2416', tache: true, tacheC: '#4a2c18', costume: { base: '#1f3466', stripes: undefined, collar: '#ffffff', buttons: '#c8102e', trousers: '#1f3466', seed: 7120 }, sleeve: '#1f3466', legC: '#1f3466', shoe: '#f2f2f2', ...o });
export const jcoachSpec = (o = {}) => ({ seed: 7121, bean: true, hat: 'none', hair: '#1a1414', hairStyle: 'side', brows: 'thick', browC: '#1a1414', costume: { base: '#c8102e', collar: '#ffffff', buttons: '#ffffff', trousers: '#c8102e', seed: 7121 }, sleeve: '#c8102e', legC: '#c8102e', shoe: '#f2f2f2', ...o });
export const officialSpec = (i = 0, o = {}) => ({ seed: 7130 + i, bean: true, hat: 'none', hair: ['#3a3a3a', '#1a1414', '#8a8a8a'][i % 3], hairStyle: 'side', brows: 'thick', costume: { base: '#f4f4f0', collar: '#1f3466', buttons: '#1f3466', trousers: '#f4f4f0', seed: 7130 + i }, sleeve: '#f4f4f0', legC: '#f4f4f0', shoe: '#f2f2f2', ...o });
export function dress(T, c, kind = 'swim') {
  if (kind === 'swim') { PL.dressSwimmer(T, c, { suitPaint: false, clip: false, headpiece: false }); c.isSwimmer = true; }
  if (kind === 'coach') { const sw = stopwatch(T); c.stopwatch = sw; }
  return c; }

// ================================================================ POSES ===============================================
// body-space hand target for a world point (067's inverse of sticky's arm mapping)
export const inv = (c, w) => { const p = c.body.worldToLocal(w.clone()), ax = Math.abs(p.x), x = ax < 0.209 ? p.x / 1.045 : Math.sign(p.x) * (ax - 0.049) / 0.8, y = p.y < 0.92 ? p.y - 0.01 : p.y < 1.27 ? 0.9 + (p.y - 0.92) / 0.7 : p.y + 0.13; return [x, y, p.z / 0.55]; };
const yawFor = (dir) => Math.atan2(-dir.x, -dir.z);   // lie pose: the head points along the root's -z
const FZ = 0.55;
function swimLegs(c, fl, fr) { if (c.pool && c.pool.legs) PL.legPose(c, fl, fr); }
function noBlobs(c) { PL.hideShadows(c, true); }
// roll the lying body about its own long axis (through the hips) so the face turns toward the camera
function rollToCam(X, c, hip, ry, o) { const cam = X.cam.position, d = cam.clone().sub(hip), cy = Math.cos(-ry), sy = Math.sin(-ry), lx = d.x * cy + d.z * sy, ly = d.y;
  const lim = o.rollLim ?? 1.25, phi = clamp(Math.atan2(-lx, ly) * (o.rollK ?? 0.85), -lim, lim) + (o.roll0 || 0);
  c.root.rotation.set(0, ry, phi, 'YZX'); c.root.updateMatrixWorld(true); return phi; }
// tilt the flat head in its own plane so the face reads upright on screen (a sideways neck bend; k 0..1 of the way, at most lim rad)
export function uprightHead(X, c, k = 0.75, lim = 1.1) { if (!k) return 0; c.root.updateMatrixWorld(true); const q = c.head.getWorldQuaternion(new X.THREE.Quaternion()), up = new X.THREE.Vector3(0, 1, 0).applyQuaternion(q), nz = new X.THREE.Vector3(0, 0, 1).applyQuaternion(q);
  X.cam.updateMatrixWorld(true); const inv = X.cam.matrixWorldInverse, u = up.clone().transformDirection(inv), n = nz.clone().transformDirection(inv); if (n.z < 0.05) return 0;   // face turned away: leave it
  const ang = Math.atan2(-u.x, u.y), d = clamp(-ang * k, -lim, lim); c.head.rotation.z += d; c.root.updateMatrixWorld(true); return d; }
// underwater dolphin kick: streamlined arms over the head, legs together whipping, a body wave
export function kick(X, c, hip, dir, t, o = {}) { const ry = yawFor(dir), w = (o.rate ?? 2.3) * TAU, a = t * w + (o.ph || 0), s = Math.sin(a), lie = Math.PI / 2 + (o.pitch || 0);
  const ext = o.arms ?? 1, hl = lerp(-0.28, -0.17, ext), hr = lerp(0.28, 0.17, ext), hy = lerp(0.7, 2.08, ext);
  X.place(c, hip, ry, 'lie', o.expr || 'focus', t, { still: true, lie, seat: 0, chin: o.chin ?? 0.05, turn: o.turn ?? 0, hl: o.hl || [hl, hy + 0.02 * s, 0.08], hr: o.hr || [hr, hy - 0.02 * s, 0.08], fl: [-0.05, 0.12 - 0.02 * s, 0.3 * s / FZ * 0.55], fr: [0.05, 0.12 - 0.02 * s, 0.3 * s / FZ * 0.55] });
  c.body.rotation.x += 0.07 * Math.sin(a - 1.2); c.head.rotation.x += 0.04 * Math.sin(a - 2.0);
  swimLegs(c, [-0.05, 0.12, 0.32 * s], [0.05, 0.12, 0.32 * s]); noBlobs(c); rollToCam(X, c, hip, ry, o); uprightHead(X, c, o.upright ?? 0.8); return c; }
// backstroke on the surface: arms windmill (opposite phases), flutter kick, a little body roll with the stroke
export function backstroke(X, c, hip, dir, t, o = {}) { const ry = yawFor(dir), w = (o.rate ?? 0.75) * TAU, a = t * w + (o.ph || 0), lie = o.lie ?? 1.32;
  const arm = (q, sd) => { const sn = Math.sin(q), cs = Math.cos(q), R = 0.7; return [sd * (0.26 + 0.14 * Math.max(0, -sn)), 1.3 + R * cs, (R * sn) / FZ * (sn > 0 ? 1 : 0.6)]; };
  const hl = arm(-a, -1), hr = arm(-a - Math.PI, 1), fk = Math.sin(t * 9 + (o.ph || 0));   // q = -a: in at the top (a = 0 mod 2 pi), pull under, out at the hip, over the top
  X.place(c, hip, ry, 'lie', o.expr || 'focus', t, { still: true, lie, seat: 0, chin: o.chin ?? 0.35, turn: o.turn ?? 0, hl, hr, fl: [-0.08, 0.1, 0.18 * fk], fr: [0.08, 0.1, -0.18 * fk] });
  swimLegs(c, [-0.08, 0.1, 0.18 * fk], [0.08, 0.1, -0.18 * fk]); noBlobs(c);
  rollToCam(X, c, hip, ry, { rollK: o.rollK ?? 0.35, roll0: 0.3 * Math.sin(a) + (o.roll0 || 0), rollLim: 0.9 });
  uprightHead(X, c, o.upright ?? 0.5);
  return [c.handWorld('l', X.V(0, 0, 0)), c.handWorld('r', X.V(0, 0, 0))]; }
// backstroke start: hip p in the water facing the wall (root +z toward -x); o.push 0..1 throws him back into the glide
export function wallStart(X, c, hip, t, o = {}) { const push = clamp(o.push || 0), k = sstep(0, 1, push), ry = -Math.PI / 2, crouch = 0.32 + 0.08 * Math.sin(t * 3) * (1 - k);
  const lie = lerp(0.12, Math.PI / 2, k), p = hip.clone().add(X.V(lerp(0, 1.8, push), lerp(0, -0.55, Math.sin(push * Math.PI * 0.6)), 0));
  const hl0 = o.L ? null : [-0.2, 1.75, 0.5], hr0 = o.R ? null : [0.2, 1.75, 0.5];
  X.place(c, p, ry, 'lie', o.expr || 'focus', t, { still: true, lie, seat: 0, chin: o.chin != null ? lerp(o.chin, 0.05, k) : lerp(0.25, 0.05, k), turn: 0, fl: [-0.12, lerp(0.86 - crouch, 0.12, k), lerp(0.62, 0.0, k) / FZ], fr: [0.12, lerp(0.86 - crouch, 0.12, k), lerp(0.62, 0.0, k) / FZ], hl: hl0 || [-0.2, 1.6, 0.3], hr: hr0 || [0.2, 1.6, 0.3] });
  if (k < 0.35 && (o.L || o.R)) { c.root.updateMatrixWorld(true); const q = { still: true, lie, seat: 0, chin: o.chin != null ? lerp(o.chin, 0.05, k) : lerp(0.25, 0.05, k), turn: 0, fl: [-0.12, 0.86 - crouch, 0.62 / FZ], fr: [0.12, 0.86 - crouch, 0.62 / FZ] }; if (o.L) q.hl = inv(c, o.L); if (o.R) q.hr = inv(c, o.R); c.pose('lie', t, q); }
  else if (k >= 0.35) { const e = sstep(0.35, 0.8, k); c.pose('lie', t, { still: true, lie, seat: 0, chin: 0.05, turn: 0, fl: [-0.06, 0.12, 0], fr: [0.06, 0.12, 0], hl: [lerp(-0.4, -0.07, e), lerp(1.3, 2.0, e), 0.1], hr: [lerp(0.4, 0.07, e), lerp(1.3, 2.0, e), 0.1] }); }
  c.face(o.expr || 'focus', t); { const f = k < 0.35 ? [0.86 - crouch, 0.62 / FZ] : [0.12, 0]; swimLegs(c, [-0.12, f[0], f[1]], [0.12, f[0], f[1]]); } noBlobs(c); c.root.updateMatrixWorld(true); return p; }
// upright in the water to the chest: p = the waterline point under the chin
export function tread(X, c, p, ry, t, o = {}) { const bob = (o.bob ?? 1) * 0.03 * Math.sin(t * 2.4 + (o.ph || 0)), root = p.clone().add(X.V(0, -1.28 + bob + (o.dy || 0), 0));
  const q = { still: o.still ?? true, tuck: true, ...(o.hl ? { hl: o.hl } : {}), ...(o.hr ? { hr: o.hr } : {}), ...(o.pose || {}) };
  X.place(c, root, ry, o.pose_ || 'idle', o.expr || 'neutral', t, q);
  if (o.lean) c.body.rotation.x += o.lean; if (o.tilt) c.head.rotation.z += o.tilt; if (o.nod) c.head.rotation.x += o.nod;
  if (o.L || o.R) { c.root.updateMatrixWorld(true); const q2 = { ...q }; if (o.L) q2.hl = inv(c, o.L); if (o.R) q2.hr = inv(c, o.R); c.pose(o.pose_ || 'idle', t, q2); if (o.lean) c.body.rotation.x += o.lean; if (o.tilt) c.head.rotation.z += o.tilt; if (o.nod) c.head.rotation.x += o.nod; }
  swimLegs(c, null); for (const l of c.legs) { l.tube.visible = false; l.shoe.visible = false; } noBlobs(c); c.root.updateMatrixWorld(true); return c; }
