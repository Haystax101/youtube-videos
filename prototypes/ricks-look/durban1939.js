// READY: kingsmead roller rain board cast1939
// Durban 1939 (the Timeless Test, ep 061 part A): Kingsmead ground, heavy roller, rain, live scoreboard, 1939 cricket cast.
// Same kit as sealand1967.js: painted canvas textures with relief (kit.js paint), bevelled shapes with baked ink normals
// (interiors.js makeKit), MeshStandard materials that tone.js wraps. 1 unit = 1 m, y up. Every update is a pure function of
// its arguments (frames render out of order): nothing accumulates between calls. No real logos, no real ship names.
//
//   import * as DB from '../../prototypes/ricks-look/durban1939.js';
// ---- SET ----
//   await DB.kingsmead(T, o) -> Group (OUTDOOR, env 'day' or 'storm'). Set G.userData.cam = the page camera once (rain follows it).
//     Field centre (0, 0, 0), grass out to the boundary fence (circle r = DB.BOUND). Pitch along z: batter's end stumps at
//     z = -DB.HALF (batter faces +z), bowler's end at z = +DB.HALF. Members' PAVILION on the -x side (front at x = -DB.PAV_X, faces +x)
//     with a clock gable, MEMBERS board, a first-floor BALCONY (floor top y DB.BAL_Y) and a table on it; the big black manual
//     SCOREBOARD behind the -z boundary (faces +z, slightly to -x); low wooden stands with corrugated roofs and white rails round the
//     rest (painted boards GRANDSTAND, TEA ROOM), packed with a 1930s crowd (hats; umbrellas in rain); sight screens at both ends;
//     palms; a green hill with white houses behind. No floodlights, no adverts.
//     G.userData.update(t, s)  pure: resets everything, then applies s.ground = { rain, wet, crowd, mood, umb, board, clock, sweep }
//       (each may be a number / object or fn(t)). The page calls it every frame BEFORE s.act, so a shot may also call the setters below
//       from its act (they win).
//     G.userData.rain(k, t)    rain streaks round the camera (k 0..1) + ripples in the puddles   G.userData.wet(k) darker grass,
//       shiny pitch, puddles grow in      G.userData.crowd(level, mood 'idle' | 'cheer' | 'stand' | 'leave', t, umb 0..1)
//     G.userData.board(o)      the scoreboard: { title, total, wkts, target, rows: [[name, val]], day, dayNext, flip 0..1, hi }
//       (strings or numbers; hi: 'target' draws TARGET in red; flip turns the DAY plate over from day to dayNext). Redraws only on change.
//     G.userData.clock(t)      the pavilion clock's hands (o.clock = fn(t) -> hours, default 11.5 + t / 3600)
//     G.userData.ladderStep(y)  set-local point on the scoreboard ladder at height y (feet), G.userData.boardYaw (board faces this yaw)
//     G.userData.stumps[0 | 1] (0 batter's end, 1 bowler's end): Group with userData { stumps [3], bails [2], rest(), hit(k) }
//     marks (set-local): bat (batter's guard, z -HALF + 1.2), bowl (bowler's release spot), run0 / run1 (the two creases to run
//       between, at x 0.45), keeper, slip, umpire (bowler's end umpire), umpire2 (square leg), board (centre of the board face),
//       dayPlate, pav (pavilion front centre, ground), balcony (balcony floor centre), table (balcony table top centre), gate
//       (pavilion steps foot), field [8] fielders' spots, rollerA / rollerB (roller path along the pitch), stand (a front-row spot).
//     G.userData.sunDir = suggested sun; G.userData.fog.
// ---- PROPS ----
//   DB.roller(T)  the heavy cast-iron roller: drum (r DB.ROLL_R, 1.7 m wide), frame, a long T handle toward -z.
//     userData.at(p, yaw, dist): place it (p world, yaw like a cast root, dist = metres rolled: the drum turns dist / r);
//     userData.grips [3] handle-bar points (roller-local) for the ground staff's hands; userData.handle (local, bar centre).
//   DB.calendar(T, o)  a big tear-off wall/desk calendar on an easel. userData.show(pageText(i), i, peel k): page i on top, page i - 1
//     peeling up and away over the top with k (0 = flat, 1 = gone). pageText(i) -> [top line, big line].
//   DB.liner(T, o)  a 1930s ocean liner (invented name, default 'GOLDEN CAPE'), 150 m long along x (bow +x), waterline y 0, two
//     funnels (userData.funnels: world-ready local points of the funnel tops for smoke fx).
//   DB.pocketWatch(T)  open watch on a chain (userData.hands(t) spins its hands).   DB.docTable(T)  balcony table with a document
//     NO TIME LIMIT and a pen (userData.doc, userData.pen).   DB.scorecard(T) with userData.stamp(k) (red DRAW stamp mark pops on).
//   DB.stamp(T)  rubber stamp.   DB.card(T, text, o) flat text card.   DB.counter(T) big floating number card (userData.set(text)).
// ---- CAST (makeSticky specs; dress(X, c, kind) adds pads, gloves, coats and cap bills after X.addCast) ----
//   DB.batterSpec() (England, navy cap), DB.saBatterSpec() (South Africa, green cap), DB.bowlerSpec() (England, tall, bare head),
//   DB.engCaptainSpec() (older, navy cap; blazer: o.blazer), DB.saCaptainSpec() (green cap), DB.fielderSpec(i) (SA green caps),
//   DB.umpireSpec(i) (white coat, cream hat), DB.staffSpec(i) (ground staff, khaki), DB.fanSpec(i) (1930s spectators).
//   DB.dress(X, c, kind)  kind 'bat' (pads + gloves + cap bill), 'cap' (cap bill), 'ump' (long white coat), 'keeper' (pads + mitts).
//   DB.bat / DB.ball / DB.holdBat / DB.trackPads: cricket1981p.js re-exported.
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import { makeFlag } from './flags.js';
import * as A from './assets.js';
import * as CP from './cricket1981p.js';
import { capBill } from './ballpark1938.js';
export { bat, ball, holdBat, trackPads } from './cricket1981p.js';

const TAU = Math.PI * 2, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sstep = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const sh = K.shade;
const font = (px, w = 800) => `${w} ${px}px Poppins, Arial, sans-serif`;
const C_ = new WeakMap();
const cache = (T, k, f) => { let m = C_.get(T); if (!m) C_.set(T, (m = {})); return (m[k] ??= f()); };
function canvasTex(T, w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; }
const noChk = (o) => { o.traverse(q => { q.userData.noCheck = true; }); return o; };
const keepAll = (o) => { o.traverse(q => { q.userData.keep = true; }); return o; };
const fitText = (x, s, maxW, px, w = 800) => { let f = px; do x.font = font(f--, w); while (x.measureText(s).width > maxW && f > 8); };

export const HALF = 10.06, BOUND = 62, PAV_X = 70, BAL_Y = 4.2, ROLL_R = 0.62, BOARD_Z = -72;

// ================================================================ MATERIALS ==========================================
let T0 = null;
const S = (o) => new T0.MeshStandardMaterial({ roughness: 0.78, ...o });
export function mats(T) { T0 = T; return cache(T, 'mats', () => {
  const tex = (w, h, draw, o = {}) => { const p = K.paint(T, w, h, draw, o); return { map: p.map, normalMap: p.normalMap, normalScale: new T.Vector2(K.NORMAL_SCALE, K.NORMAL_SCALE) }; };
  const boards = (base, seed, o = {}) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, [sh(base, 0.9), sh(base, 1.07)], 0.06, 0.12, 20, 90);
    const n = o.n ?? 8; for (let i = 0; i <= n; i++) { const v = i * h / n; x.fillStyle = 'rgba(30,20,14,.32)'; x.fillRect(0, v, w, 3); hx.fillStyle = '#404040'; hx.fillRect(0, v, w, 4); }
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(60,40,20,${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 30 + r() * 120, 2); } });
  const tin = (base, seed) => tex(512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let u = 0; u < w; u += 16) { const g = x.createLinearGradient(u, 0, u + 16, 0); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.5, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = g; x.fillRect(u, 0, 16, h);
      const q = hx.createLinearGradient(u, 0, u + 16, 0); q.addColorStop(0, '#c0c0c0'); q.addColorStop(0.5, '#404040'); q.addColorStop(1, '#c0c0c0'); hx.fillStyle = q; hx.fillRect(u, 0, 16, h); }
    for (let i = 0; i < 30; i++) { const u = r() * w, v0 = r() * h, L = 40 + r() * 160, g = x.createLinearGradient(0, v0, 0, v0 + L); g.addColorStop(0, 'rgba(150,80,40,.3)'); g.addColorStop(1, 'rgba(150,80,40,0)'); x.fillStyle = g; x.fillRect(u, v0, 4 + r() * 6, L); } });
  const brick = tex(512, 512, (x, hx, w, h) => { const r = K.rng(31); x.fillStyle = '#efe6d2'; x.fillRect(0, 0, w, h); K.blotch(x, w, h, r, 60, ['#e4d8c0', '#f6eedc'], 0.06, 0.12, 20, 80);
    for (let v = 0; v < h; v += 32) { x.fillStyle = 'rgba(120,100,80,.16)'; x.fillRect(0, v, w, 2); hx.fillStyle = '#505050'; hx.fillRect(0, v, w, 3); } });
  const grass = (() => { const t = canvasTex(T, 1024, 1024, (x, w, h) => { const r = K.rng(5); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#5fae3e' : '#6cbc46'; x.fillRect(0, i * h / 8, w, h / 8); }
      for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '30,70,20' : '170,220,120'},${0.05 + r() * 0.08})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 2 + r() * 6); }
      for (let i = 0; i < 50; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); x.fillStyle = `rgba(${r() < 0.5 ? '40,90,30' : '150,190,90'},${0.04 + r() * 0.05})`; x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 90, 20 + r() * 60, r() * 3, 0, TAU); x.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 9); return t; })();
  const pitch = canvasTex(T, 128, 1024, (x, w, h) => { const r = K.rng(7); x.fillStyle = '#d6c58e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '120,100,60' : '240,230,190'},${0.08 + r() * 0.1})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 3); }
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(110,150,70,.55)'); g.addColorStop(0.18, 'rgba(110,150,70,0)'); g.addColorStop(0.82, 'rgba(110,150,70,0)'); g.addColorStop(1, 'rgba(110,150,70,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fbfaf4'; const zc = (z) => h * (0.5 - z / 22); for (const s of [-1, 1]) { x.fillRect(0, zc(s * HALF) - 1.5, w, 3); x.fillRect(0, zc(s * (HALF - 1.22)) - 2, w, 4); for (const u of [0.18, 0.82]) x.fillRect(w * u - 2, Math.min(zc(s * HALF), zc(s * (HALF - 1.22))), 4, h * 1.22 / 22); } });
  return {
    grass: S({ map: grass, color: '#ffffff', roughness: 0.9 }), outer: S({ color: '#4f9a36', roughness: 0.95 }), pitch: S({ map: pitch, roughness: 0.85 }),
    wood: S({ ...boards('#b8875a', 3), roughness: 0.82 }), woodG: S({ ...boards('#2f6a4a', 4, { n: 6 }), roughness: 0.8 }), woodW: S({ ...boards('#efe9dc', 6, { n: 10 }), roughness: 0.8 }), woodD: S({ color: '#6a4228', roughness: 0.7 }),
    tin: S({ ...tin('#9aa0a2', 8), roughness: 0.6, metalness: 0.2 }), tinR: S({ ...tin('#b0483a', 9), roughness: 0.65 }), brick: S({ ...brick, roughness: 0.85 }),
    white: S({ color: '#f4f1e8', roughness: 0.6 }), cream: S({ color: '#efe2c0', roughness: 0.8 }), black: S({ color: '#1c1c20', roughness: 0.6 }), steel: S({ color: '#4a4e54', roughness: 0.45, metalness: 0.5 }),
    iron: S({ color: '#2e3034', roughness: 0.5, metalness: 0.6 }), red: S({ color: '#c8302a', roughness: 0.6 }), green: S({ color: '#2f6a4a', roughness: 0.7 }), glass: S({ color: '#3a4e62', roughness: 0.12, metalness: 0.3, emissive: '#1a2a3a', emissiveIntensity: 0.3 }),
    brass: S({ color: '#d8a84a', roughness: 0.35, metalness: 0.6 }), stump: S({ color: '#f2e6c8', roughness: 0.55 }), bark: S({ color: '#8a6e52', roughness: 0.95 }), frond: S({ color: '#3f8a3a', roughness: 0.7, side: T.DoubleSide }),
    frondL: S({ color: '#5fa848', roughness: 0.7, side: T.DoubleSide }), hill: S({ vertexColors: true, roughness: 0.95, flatShading: true }), wall: S({ color: '#f2ece0', roughness: 0.85 }), roof: S({ color: '#b8503a', roughness: 0.8 }),
    puddle: S({ color: '#6d8496', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.0, depthWrite: false }) }; }); }

// ================================================================ PALMS (solid fronds, no alpha) ====================
function palmTree(T, k, x, z, h, seed) { const M = mats(T), r = K.rng(seed), lean = (r() - 0.5) * 0.25, g = k.group(x, 0, z, r() * TAU);
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new T.Vector3(Math.sin(u * 1.4) * lean * h * 0.6, u * h, 0)); }
  const kk = makeKit(T, g); kk.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, 0.2, 7), M.bark, 0, 0, 0, { ink: 'none' });
  const top = pts[8]; kk.sph(0.38, M.bark, top.x, top.y, top.z, { seg: 8, seg2: 6 });
  const fs = new T.Shape(); fs.moveTo(0, 0); for (let i = 1; i <= 10; i++) { const u = i / 10; fs.lineTo(u * 4.2, 0.55 * Math.sin(u * Math.PI) + (i % 2 ? 0.18 : 0)); } for (let i = 10; i >= 0; i--) { const u = i / 10; fs.lineTo(u * 4.2, -0.55 * Math.sin(u * Math.PI) - (i % 2 ? 0.18 : 0)); }
  const fg = new T.ShapeGeometry(fs, 2); const P = fg.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / 4.2; P.setZ(i, -1.6 * u * u); } fg.rotateX(-Math.PI / 2); fg.computeVertexNormals();
  for (let i = 0; i < 9; i++) { const f = kk.mesh(fg.clone(), i % 2 ? M.frond : M.frondL, top.x, top.y, top.z, { ink: 'none' }); f.rotation.set(0, i / 9 * TAU + r() * 0.3, 0.25 + r() * 0.35, 'YZX'); f.castShadow = true; }
  return g; }

// ================================================================ CROWD (instanced, no textures) =====================
const FAN_TOPS = ['#f2efe6', '#2a3a5a', '#5a4a3a', '#c8b48a', '#6a2a2a', '#3a5a4a', '#e8e0cc', '#8a8a92', '#b85a3a', '#2a2a30', '#d8c8a0', '#4a6a9a'];
const HATS = ['#d8b870', '#2a2628', '#5a4632', '#f2efe6', '#8a6a4a', '#3a3a42'];
function crowdMesh(T, seats) { const M = mats(T), n = seats.length, g = new T.Group(); g.name = 'crowd';
  const body = new T.InstancedMesh(new T.BoxGeometry(0.44, 0.62, 0.3), S({ color: '#ffffff', roughness: 0.8 }), n), head = new T.InstancedMesh(new T.SphereGeometry(0.135, 10, 8), S({ color: '#f6efe8', roughness: 0.7 }), n);
  const hg = (() => { const a = new T.CylinderGeometry(0.26, 0.26, 0.025, 14), b = new T.CylinderGeometry(0.13, 0.14, 0.13, 12); b.translate(0, 0.07, 0); const m = new T.BufferGeometry(); const pos = [], nor = [];
    for (const q of [a.toNonIndexed(), b.toNonIndexed()]) { pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); } m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return m; })();
  const hat = new T.InstancedMesh(hg, S({ color: '#ffffff', roughness: 0.8 }), n), umb = new T.InstancedMesh(new T.ConeGeometry(0.62, 0.32, 10, 1, true), S({ color: '#ffffff', roughness: 0.6, side: T.DoubleSide }), n);
  const c = new T.Color(), r = K.rng(77);
  seats.forEach((s, i) => { s.ph = r() * TAU; s.rate = 5 + r() * 3; s.gone = r(); c.set(FAN_TOPS[Math.floor(r() * FAN_TOPS.length)]); body.setColorAt(i, c); c.set(HATS[Math.floor(r() * HATS.length)]); hat.setColorAt(i, c); c.set(r() < 0.7 ? '#1e1e24' : ['#3a4a7a', '#7a2a2a', '#2a5a3a'][Math.floor(r() * 3)]); umb.setColorAt(i, c); s.hasUmb = r() < 0.7; });
  for (const m of [body, head, hat, umb]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.userData.noCheck = true; m.userData.noFit = true; m.userData.keep = true; m.userData.inkClass = 'silhouette'; g.add(m); }
  const O = new T.Object3D();
  g.userData.set = (level, mood, t, umbK = 0) => { seats.forEach((s, i) => { let y = 0, gone = mood === 'leave' && s.gone < level;
      if (mood === 'cheer') { const a = Math.sin(t * s.rate + s.ph); y = level * 0.12 * a * a; } else if (mood === 'stand') y = 0.32 * level + 0.03 * Math.sin(t * 2 + s.ph); else y = 0.012 * Math.sin(t * 1.3 + s.ph);
      const sc = gone ? 0.0001 : 1; O.position.set(s.x, s.y + 0.36 + y, s.z); O.rotation.set(0, s.yaw, mood === 'cheer' ? 0.06 * Math.sin(t * s.rate * 0.5 + s.ph) * level : 0); O.scale.setScalar(sc); O.updateMatrix(); body.setMatrixAt(i, O.matrix);
      O.position.set(s.x, s.y + 0.82 + y, s.z); O.updateMatrix(); head.setMatrixAt(i, O.matrix); O.position.y += 0.1; O.updateMatrix(); hat.setMatrixAt(i, O.matrix);
      const u = s.hasUmb && !gone ? umbK : 0; O.position.y += 0.42; O.scale.setScalar(Math.max(0.0001, u)); O.updateMatrix(); umb.setMatrixAt(i, O.matrix); });
    for (const m of [body, head, hat, umb]) m.instanceMatrix.needsUpdate = true; umb.visible = umbK > 0; };
  g.userData.set(0.4, 'idle', 0, 0); return g; }

// ================================================================ SCOREBOARD =========================================
export function scoreboard(T, k, root, at = [-22, BOARD_Z, 0.3, 1]) { const M = mats(T), g = k.group(at[0], 0, at[1], at[2]), kk = makeKit(T, g), BW = 14, BH = 8.5, Y0 = 3.2;
  for (const x of [-6, -2, 2, 6]) kk.box(0.4, Y0 + BH, 0.4, M.woodD, x, (Y0 + BH) / 2, -0.4, { r: 0.03 });
  kk.box(BW + 0.6, BH + 0.6, 0.35, M.black, 0, Y0 + BH / 2, 0, { r: 0.04 }); kk.box(BW + 1.2, 0.5, 0.9, M.woodG, 0, Y0 + BH + 0.5, 0, { r: 0.03 }); kk.box(BW + 1.6, 0.18, 1.3, M.tin, 0, Y0 + BH + 0.85, 0, { r: 0.02 });
  kk.box(BW + 0.8, 0.12, 0.7, M.woodW, 0, Y0 - 0.1, 0.3, { r: 0.02 }); kk.box(BW, 2.8, 0.25, M.woodG, 0, 1.6, -0.1, { r: 0.02 }); kk.box(0.9, 2.0, 0.08, M.woodD, 3, 1.0, 0.05, { r: 0.02 });
  // the live face: one canvas (title, total, wickets, target, name rows) + the DAY plate (its own canvas, turns over)
  const tex = canvasTex(T, 1024, 888, () => {}), cv = tex.userData.canvas, x = cv.getContext('2d');
  const face = new T.Mesh(new T.PlaneGeometry(BW - 4.2, BH), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.12 })); face.position.set(-2.1, Y0 + BH / 2, 0.2); g.add(face); face.userData.noCheck = true;
  const dayTex = [0, 1].map(() => canvasTex(T, 256, 320, () => {})), plate = new T.Group(); plate.position.set(BW / 2 - 2.0, Y0 + BH / 2 + 0.6, 0.22); g.add(plate);
  const DPW = 2.9, DPH = 3.6, pf = new T.Mesh(new T.PlaneGeometry(DPW, DPH), new T.MeshStandardMaterial({ map: dayTex[0], roughness: 0.7, emissive: '#ffffff', emissiveMap: dayTex[0], emissiveIntensity: 0.12 }));
  const pb = new T.Mesh(new T.PlaneGeometry(DPW, DPH), new T.MeshStandardMaterial({ map: dayTex[1], roughness: 0.7, emissive: '#ffffff', emissiveMap: dayTex[1], emissiveIntensity: 0.12 })); pb.rotation.x = Math.PI; pf.position.z = 0.01; pb.position.z = -0.01; plate.add(pf, pb);
  const dayLab = new T.Mesh(new T.PlaneGeometry(DPW, 1.1), new T.MeshStandardMaterial({ map: canvasTex(T, 256, 96, (q, w, h) => { q.fillStyle = '#1c1c20'; q.fillRect(0, 0, w, h); q.fillStyle = '#f6f2e6'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = font(70); q.fillText('DAY', w / 2, h / 2 + 4); }), roughness: 0.7 }));
  dayLab.position.set(plate.position.x, plate.position.y + DPH / 2 + 0.75, 0.2); g.add(dayLab);
  // a wooden ladder up the right side of the face, beside the DAY plate (the scoreboard hand stands on it)
  { const lx = 3.15, y0 = Y0 + 0.05, y1 = Y0 + 6.2, z0 = 1.0, z1 = 0.3, L = Math.hypot(y1 - y0, z0 - z1), ang = Math.atan2(z0 - z1, y1 - y0), lg = kk.group(lx, (y0 + y1) / 2, (z0 + z1) / 2, 0), lq = makeKit(T, lg); lg.rotation.x = ang;
    for (const dx of [-0.24, 0.24]) lq.box(0.06, L, 0.07, M.woodD, dx, 0, 0, { r: 0.01 }); for (let y = -L / 2 + 0.3; y < L / 2; y += 0.32) lq.box(0.48, 0.04, 0.05, M.woodD, 0, y, 0, { r: 0.008 }); }
  const ladderStep = (y) => { const z = 1.0 - (y - Y0 - 0.05) / 6.15 * 0.7; g.updateMatrix(); return new T.Vector3(3.15, y, z + 0.12).applyMatrix4(g.matrix); };   // set-local (g is a child of the set root)
  for (const m of [pf, pb, dayLab]) m.userData.noCheck = true; keepAll(plate); face.userData.keep = dayLab.userData.keep = true;
  const plateTxt = (q, w, h, s, red) => { q.clearRect(0, 0, w, h); q.fillStyle = '#1c1c20'; q.fillRect(0, 0, w, h); q.fillStyle = red ? '#d8261c' : '#f6f2e6'; q.fillRect(10, 10, w - 20, h - 20); q.strokeStyle = '#8a8478'; q.lineWidth = 4; q.strokeRect(14, 14, w - 28, h - 28);
    q.fillStyle = red ? '#fff6e8' : '#17121c'; q.textAlign = 'center'; q.textBaseline = 'middle'; fitText(q, String(s), w - 40, Math.round(h * 0.62)); q.fillText(String(s), w / 2, h / 2 + h * 0.03); };
  let lastKey = '', lastDay = '';
  const draw = (o) => { const W_ = 1024, H_ = 888; x.fillStyle = '#1c1c20'; x.fillRect(0, 0, W_, H_); x.fillStyle = '#f6f2e6'; x.textAlign = 'center'; x.textBaseline = 'middle';
    fitText(x, o.title || 'SOUTH AFRICA v ENGLAND', W_ - 80, 64); x.fillText(o.title || 'SOUTH AFRICA v ENGLAND', W_ / 2, 58);
    const num = (s, cx, cy, w, h, red) => { x.save(); x.fillStyle = red ? '#d8261c' : '#f6f2e6'; x.fillRect(cx - w / 2, cy - h / 2, w, h); x.strokeStyle = '#8a8478'; x.lineWidth = 4; x.strokeRect(cx - w / 2 + 5, cy - h / 2 + 5, w - 10, h - 10);
      x.fillStyle = red ? '#fff6e8' : '#17121c'; fitText(x, String(s), w - 24, Math.round(h * 0.7)); x.fillText(String(s), cx, cy + 4); x.restore(); };
    const lab = (s, cx, cy, px = 46, red) => { x.fillStyle = red ? '#ff5a4a' : '#f6f2e6'; x.font = font(px); x.textAlign = 'left'; x.fillText(s, cx, cy); x.textAlign = 'center'; };
    lab('TOTAL', 40, 210, 60); num(o.total ?? '', 500, 210, 330, 170); lab('WKTS', 700, 210, 54); num(o.wkts ?? '', 920, 210, 150, 150);
    let y = 420; if (o.target !== undefined && o.target !== null) { const red = o.hi === 'target'; lab('TARGET', 40, y + 10, 66, red); num(o.target, 500, y + 10, 330, 190, red); y += 230; }
    for (const [nm, v] of (o.rows || [])) { lab(String(nm), 40, y, 56); num(v, 880, y, 220, 140); y += 165; } tex.needsUpdate = true; };
  g.userData.set = (o = {}) => { const key = JSON.stringify([o.title, o.total, o.wkts, o.target, o.rows, o.hi]); if (key !== lastKey) { lastKey = key; draw(o); }
    const d0 = o.day ?? 1, d1 = o.dayNext ?? d0, dk = d0 + '|' + d1; if (dk !== lastDay) { lastDay = dk; plateTxt(dayTex[0].userData.canvas.getContext('2d'), 256, 320, d0); plateTxt(dayTex[1].userData.canvas.getContext('2d'), 256, 320, d1); dayTex[0].needsUpdate = dayTex[1].needsUpdate = true; }
    // flip: the plate turns over about its top edge toward the lens and shows the next number on its back (upright: the back is turned with rotation.x = PI)
    const f = clamp(o.flip ?? 0); const th = Math.PI * sstep(0, 1, f); plate.rotation.x = -th; plate.position.z = 0.22 + 1.9 * Math.sin(th); pb.rotation.set(Math.PI, 0, 0); };
  g.userData.set({ total: 0, wkts: 0, day: 1 });
  g.scale.setScalar(at[3]); g.updateMatrixWorld(true);
  return { g, ladderStep, faceAt: () => face.getWorldPosition(new T.Vector3()), plateAt: () => plate.getWorldPosition(new T.Vector3()), yaw: 0.3 }; }

// ================================================================ STANDS =============================================
function stand(T, k, M, phi, span, o, seats, signs) { const R0 = o.r0 ?? BOUND + 5, rows = o.rows ?? 7, rise = 0.42, dep = 0.85, g = k.group(0, 0, 0, 0), kk = makeKit(T, g);
  const segs = Math.max(2, Math.round(span * R0 / 9)), dA = span / segs;
  for (let s = 0; s < segs; s++) { const a = phi - span / 2 + (s + 0.5) * dA, w = 2 * R0 * Math.sin(dA / 2) + 0.05, cx = Math.sin(a), cz = Math.cos(a), sg = kk.group(0, 0, 0, a), q = makeKit(T, sg);
    // terraces (wooden steps), a back wall, a front wall with the white rail
    for (let i = 0; i < rows; i++) { const d = R0 + i * dep, y = 0.6 + i * rise; q.box(w * (d / R0), y, dep, i % 2 ? M.wood : sh ? M.wood : M.wood, 0, y / 2, d + dep / 2, { r: 0.01 });
      for (let j = 0; j < Math.floor(w / 0.68); j++) { const xx = -w / 2 + 0.34 + j * 0.68 + ((i % 2) * 0.2); if (o.seed && K.rng(o.seed + s * 97 + i * 13 + j)() < (o.empty ?? 0.22)) continue;
        const lp = new T.Vector3(xx * (d / R0), y, d + dep * 0.45); lp.applyAxisAngle(new T.Vector3(0, 1, 0), a); seats.push({ x: lp.x, y: y, z: lp.z, yaw: a + Math.PI }); } }
    const back = R0 + rows * dep, topY = 0.6 + rows * rise;
    q.box(w * (back / R0), topY + 2.6, 0.25, M.woodW, 0, (topY + 2.6) / 2, back + 0.12, { r: 0.01 }); q.box(w, 0.65, 0.12, M.woodW, 0, 0.32, R0 - 0.06, { r: 0.01 });
    q.box(w, 0.07, 0.07, M.white, 0, 1.05, R0 - 0.3, { r: 0.01 }); for (const xx of [-w / 2 + 0.1, 0]) q.box(0.07, 0.45, 0.07, M.white, xx, 0.85, R0 - 0.3, { r: 0.01 });
    if (o.roof) { const fy = topY + 2.2, by = topY + 3.0, frontD = R0 + 0.8; for (const xx of [-w / 2 + 0.15]) { q.box(0.18, fy, 0.18, M.white, xx, fy / 2, frontD, { r: 0.02 }); }
      const L = back - frontD + 1.4, ang = Math.atan2(by - fy, back - frontD), rf = q.box(w + 0.02, 0.08, L / Math.cos(ang), o.red ? M.tinR : M.tin, 0, (fy + by) / 2 + 0.1, (frontD + back) / 2 - 0.2, { r: 0.0 }); rf.rotation.x = -ang;
      q.box(w + 0.02, 0.55, 0.1, o.red ? M.woodG : M.woodW, 0, fy + 0.05, frontD - 0.65, { r: 0.01 }); } }
  if (o.sign) { const a = phi, d = R0 + (o.roof ? 0.1 : -0.12), p = new T.Vector3(Math.sin(a) * d, o.roof ? 0.6 + rows * rise + 2.25 : 0.35, Math.cos(a) * d); signs.push({ text: o.sign, p, yaw: a + Math.PI, w: o.roof ? 6 : 4.2, h: o.roof ? 0.52 : 0.5, y: o.roof ? 0 : 0 }); }
  return g; }
export function paintedSign(T, s) { const tex = canvasTex(T, 1024, Math.round(1024 * s.h / s.w), (x, w, h) => { x.fillStyle = s.bg || '#2f6a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2e6c8'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = s.fg || '#f6f2e6'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, s.text, w - 60, Math.round(h * 0.7)); x.fillText(s.text, w / 2, h / 2 + 4); });
  const m = new T.Mesh(new T.PlaneGeometry(s.w, s.h), new T.MeshStandardMaterial({ map: tex, roughness: 0.75 })); m.position.copy(s.p); m.rotation.y = s.yaw; m.translateZ(0.09); m.userData.noCheck = true; return m; }

// ================================================================ PAVILION ===========================================
export function pavilion(T, k, M, signs, PX = PAV_X) { const g = k.group(-PX, 0, 0, Math.PI / 2), q = makeKit(T, g), W_ = 30, D = 11, H1 = BAL_Y - 0.25, H2 = 3.6; g.updateMatrixWorld(true);   // local +z faces the field
  q.box(W_, H1, D, M.brick, 0, H1 / 2, -D / 2, { r: 0.03 }); q.box(W_ - 4, H2, D - 1, M.brick, 0, H1 + 0.25 + H2 / 2, -D / 2 - 0.5, { r: 0.03 });
  // ground floor: doors and windows facing the field, steps, a members' enclosure of benches in front
  for (let i = -6; i <= 6; i++) { if (i === 0) { q.box(2.2, 2.7, 0.1, M.woodG, 0, 1.35, 0.03, { r: 0.02 }); continue; } q.box(1.4, 1.7, 0.08, M.glass, i * 2.1, 1.7, 0.02, { r: 0.02 }); q.box(1.6, 0.12, 0.2, M.white, i * 2.1, 0.8, 0.08, { r: 0.01 }); }
  for (let s = 0; s < 3; s++) q.box(5 - s * 0.4, 0.2, 0.45, M.white, 0, 0.1 + s * 0.2, 0.9 - s * 0.45, { r: 0.01 });
  // the balcony: a floor slab out over the front, white posts, a rail, and a roof on top
  q.box(W_ + 0.4, 0.25, 3.4, M.woodW, 0, BAL_Y - 0.125, 1.7, { r: 0.02 });
  for (let i = -7; i <= 7; i++) { q.box(0.16, H2 + 0.2, 0.16, M.white, i * 2.1, BAL_Y + (H2 + 0.2) / 2, 3.2, { r: 0.02 }); q.box(0.16, H1, 0.16, M.white, i * 2.1, H1 / 2, 3.2, { r: 0.02 }); }
  q.box(W_, 0.08, 0.1, M.white, 0, BAL_Y + 1.0, 3.25, { r: 0.01 }); q.box(W_, 0.06, 0.08, M.white, 0, BAL_Y + 0.5, 3.25, { r: 0.01 });
  for (let i = -70; i <= 70; i++) if (i % 5) q.box(0.035, 0.95, 0.035, M.white, i * 0.21, BAL_Y + 0.48, 3.25, { r: 0, cast: false });
  for (let i = -5; i <= 5; i++) if (i) { q.box(1.3, 2.0, 0.08, M.glass, i * 2.1, BAL_Y + 1.3, -0.95, { r: 0.02 }); }
  q.box(2.0, 2.5, 0.08, M.woodG, 0, BAL_Y + 1.25, -0.95, { r: 0.02 });
  const rf = q.box(W_ + 1.2, 0.12, 6.2, M.tinR, 0, BAL_Y + H2 + 0.6, 0.6, { r: 0 }); rf.rotation.x = 0.16;
  q.box(W_ - 3.6, 0.12, D - 1, M.tinR, 0, BAL_Y + H2 + 0.3, -D / 2 - 1.2, { r: 0 });
  // centre gable with the clock, a flagpole on top
  const gs = new T.Shape(); gs.moveTo(-4, 0); gs.lineTo(4, 0); gs.lineTo(0, 3.2); gs.closePath(); q.ext(gs, 0.4, M.woodW, 0, BAL_Y + H2 + 0.5, 3.35, { bevel: 0.02 });
  q.box(8.2, 0.5, 0.5, M.woodG, 0, BAL_Y + H2 + 0.35, 3.4, { r: 0.02 });
  const clockY = BAL_Y + H2 + 1.55, CK = q.group(0, clockY, 3.62, 0); const ck = makeKit(T, CK);
  ck.cyl(0.95, 0.95, 0.12, M.black, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 32 });
  const cface = new T.Mesh(new T.CircleGeometry(0.85, 40), new T.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(T, 256, 256, (x, w) => { x.fillStyle = '#f6f0dc'; x.beginPath(); x.arc(w / 2, w / 2, w / 2, 0, TAU); x.fill(); x.fillStyle = INK;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.save(); x.translate(w / 2 + Math.sin(a) * w * 0.4, w / 2 - Math.cos(a) * w * 0.4); x.rotate(a); x.fillRect(-4, -12, 8, i % 3 ? 16 : 26); x.restore(); } }) })); cface.position.z = 0.07; CK.add(cface);
  const hand = (L, w) => { const m = new T.Mesh(new T.BoxGeometry(w, L, 0.03), M.black); m.geometry.translate(0, L / 2 - 0.08, 0); m.position.z = 0.1; CK.add(m); return m; };
  const HH = hand(0.48, 0.09), MH = hand(0.72, 0.06); keepAll(CK); noChk(CK);
  q.cyl(0.06, 0.08, 6, M.white, 0, BAL_Y + H2 + 3.6 + 2.6, 3.2, { seg: 8 });
  signs.push({ text: 'MEMBERS', p: g.localToWorld(new T.Vector3(0, BAL_Y + H2 + 0.35, 3.7)), yaw: Math.PI / 2, w: 5.2, h: 0.46, bg: '#2f6a4a' });
  // members' benches in front of the pavilion
  for (const z of [5.5, 7.0]) for (const x of [-11, -6, 6, 11]) { q.box(4.2, 0.08, 0.45, M.woodG, x, 0.45, z, { r: 0.01 }); q.box(4.2, 0.5, 0.06, M.woodG, x, 0.75, z - 0.24, { r: 0.01 }); for (const dx of [-1.9, 1.9]) q.box(0.08, 0.45, 0.4, M.iron, x + dx, 0.22, z, { r: 0.01 }); }
  return { g, clock: (h) => { HH.rotation.z = -(h % 12) / 12 * TAU; MH.rotation.z = -(h % 1) * TAU; }, flagAt: g.localToWorld(new T.Vector3(0, BAL_Y + H2 + 3.6 + 5.4, 3.2)) }; }

// ================================================================ THE GROUND =========================================
export async function kingsmead(T, o = {}) {
  const M = mats(T), root = new T.Group(); root.name = 'kingsmead'; const k = makeKit(T, root), V = (x, y, z) => new T.Vector3(x, y, z), r = K.rng(o.seed ?? 39), skip = [], seats = [], signs = [];
  // grass (field + beyond the fence), the pitch strip, the boundary fence
  const field = k.mesh(new T.CircleGeometry(BOUND + 4, 96).rotateX(-Math.PI / 2), M.grass, 0, 0, 0, { ink: 'none', cast: false }); field.name = 'outfield grass'; field.userData.keep = true;
  k.mesh(new T.RingGeometry(BOUND + 3.9, 330, 96, 1).rotateX(-Math.PI / 2), M.outer, 0, -0.02, 0, { ink: 'none', cast: false }).userData.noCheck = true;
  const PITCH = k.box(3.05, 0.02, 22, M.pitch, 0, 0.005, 0, { r: 0, ink: 'none', cast: false }); PITCH.name = 'pitch'; PITCH.userData.keep = true;
  { const posts = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU; posts.push([Math.sin(a) * BOUND, Math.cos(a) * BOUND]); }
    for (const [x, z] of posts) k.box(0.08, 0.8, 0.08, M.white, x, 0.4, z, { r: 0.01, cast: false });
    for (const y of [0.4, 0.75]) k.mesh(new T.TorusGeometry(BOUND, 0.035, 5, 200), M.white, 0, y, 0, { rot: [Math.PI / 2, 0, 0], ink: 'none', cast: false }); }
  // sight screens at both ends
  for (const s of [-1, 1]) { const sg = k.group(0, 0, s * (BOUND - 1.5), 0), q = makeKit(T, sg); q.box(9, 3.2, 0.2, M.woodW, 0, 2.0, 0, { r: 0.02 }); for (const x of [-4, 0, 4]) q.box(0.16, 0.4, 0.8, M.woodD, x, 0.2, 0, { r: 0.02 }); }
  // stumps: two sets (rest() / hit(k))
  const stumps = [-1, 1].map((s) => { const g = k.group(0, 0, s * HALF, 0), q = makeKit(T, g), st = [-0.1, 0, 0.1].map(x => q.cyl(0.018, 0.018, 0.71, M.stump, x, 0.355, 0, { seg: 8 })), bl = [-0.055, 0.055].map(x => q.box(0.1, 0.022, 0.022, M.stump, x, 0.722, 0, { r: 0.008 }));
    keepAll(g); g.userData = { stumps: st, bails: bl, rest() { st.forEach((m, i) => { m.position.set([-0.1, 0, 0.1][i], 0.355, 0); m.rotation.set(0, 0, 0); }); bl.forEach((m, i) => { m.position.set([-0.055, 0.055][i], 0.722, 0); m.rotation.set(0, 0, 0); }); },
      hit(kk) { this.rest(); const u = clamp(kk); st[1].rotation.x = -0.5 * u; st[0].rotation.x = -0.3 * u; bl.forEach((m, i) => { m.position.set([-0.055, 0.055][i] + (i ? 0.4 : -0.3) * u, 0.722 + 1.2 * u - 2.2 * u * u, -0.6 * u); m.rotation.set(5 * u, 0, 3 * u * (i ? 1 : -1)); }); } }; return g; });
  // stands round the ground: phi 0 = +z (behind the bowler), 90 = +x, -90 = the pavilion side
  const SPEC = [
    { phi: -40, span: 34, roof: true, sign: 'GRANDSTAND', rows: 8 }, { phi: -4, span: 26, roof: false, rows: 6 }, { phi: 24, span: 30, roof: true, red: true, sign: 'TEA ROOM', rows: 7 },
    { phi: 56, span: 34, roof: true, sign: 'GRANDSTAND', rows: 8 }, { phi: 92, span: 30, roof: false, rows: 6 }, { phi: 124, span: 30, roof: true, red: true, rows: 7 },
    { phi: 152, span: 22, roof: false, rows: 6 }, { phi: 222, span: 26, roof: true, rows: 7, sign: 'GRANDSTAND' }, { phi: 240, span: 14, roof: false, rows: 5 } ];
  SPEC.forEach((s, i) => stand(T, k, M, s.phi * Math.PI / 180, s.span * Math.PI / 180, { ...s, seed: 1000 + i * 77 }, seats, signs));
  // pavilion and scoreboard
  const PV = pavilion(T, k, M, signs), SB = scoreboard(T, k, root);
  // seats for the members' benches in front of the pavilion (world: x = -PAV_X + z_local, z = -x_local)
  for (const zl of [5.5, 7.0]) for (const xl of [-11, -6, 6, 11]) for (let j = -2; j <= 2; j++) if (r() < 0.75) seats.push({ x: -PAV_X + zl + 0.05, y: 0.43, z: -(xl + j * 0.75), yaw: Math.PI / 2 });
  for (const s of signs) root.add(paintedSign(T, s));
  // palms between and behind the stands, a green hill with white houses beyond; toward -x (behind the pavilion) the hill opens onto the sea (the liner's way)
  const hillH = (a, d) => sstep(260, 520, d) * (40 + 55 * (0.5 + 0.5 * Math.sin(a * 3 + 1.2)) + 25 * Math.sin(a * 7.3)) * (1 - sstep(900, 1400, d) * 0.6) * sstep(0.32, 0.62, Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))));
  { const sea = new T.Mesh(new T.PlaneGeometry(2200, 2400).rotateX(-Math.PI / 2), S({ color: '#3a7fb0', roughness: 0.25, metalness: 0.1 })); sea.position.set(-1400, -0.6, 0); sea.name = 'sea water'; sea.userData.keep = sea.userData.noCheck = sea.userData.noFit = true; sea.userData.inkClass = 'occluder'; root.add(sea); skip.push(sea); }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + r() * 0.1, d = 84 + r() * 18; if (Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < 0.3) continue; palmTree(T, k, Math.sin(a) * d, Math.cos(a) * d, 10 + r() * 7, 300 + i); }
  { const g = new T.RingGeometry(260, 1400, 160, 36); g.rotateX(-Math.PI / 2); const P = g.attributes.position, cl = new Float32Array(P.count * 3), cc = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x, z), a = Math.atan2(x, z), hgt = hillH(a, d);
      P.setY(i, hgt - 2); cc.set(hgt > 60 ? '#5a8a4a' : (i % 3 ? '#6a9a4e' : '#5e9248')); cl.set([cc.r, cc.g, cc.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(cl, 3)); const hill = new T.Mesh(g.toNonIndexed(), M.hill); hill.geometry.computeVertexNormals(); hill.userData.keep = hill.userData.noCheck = hill.userData.noFit = true; hill.userData.inkClass = 'silhouette'; root.add(hill);
    const nH = 260, gapK = (a) => sstep(0.32, 0.62, Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2)))), hw = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), M.wall, nH), hr = new T.InstancedMesh(new T.ConeGeometry(0.78, 0.6, 4), M.roof, nH), O = new T.Object3D(); let n = 0;
    for (let i = 0; i < nH; i++) { const a = r() * TAU, d = 290 + r() * 420, x = Math.sin(a) * d, z = Math.cos(a) * d, hgt = hillH(a, d) - 2, s = 5 + r() * 5; if (gapK(a) < 0.9) continue;
      O.position.set(x, hgt + s * 0.2, z); O.rotation.set(0, r() * TAU, 0); O.scale.set(s, s * 0.7, s * 0.8); O.updateMatrix(); hw.setMatrixAt(n, O.matrix); O.position.y = hgt + s * 0.55 + s * 0.3; O.rotation.y += Math.PI / 4; O.scale.set(s * 0.95, s * 0.75, s * 0.95); O.updateMatrix(); hr.setMatrixAt(n, O.matrix); n++; }
    for (const m of [hw, hr]) { m.count = n; m.castShadow = false; m.userData.keep = m.userData.noCheck = m.userData.noFit = true; m.userData.inkClass = 'silhouette'; root.add(m); } }
  // flags on the pavilion and the scoreboard roof (plain invented pennants)
  const FL = [makeFlag(T, { kind: 'white', w: 2.6, h: 1.5, seg: [16, 8], wind: 1.0, seed: 4 })]; FL[0].material.color.set('#2f8a4a'); FL[0].root.position.copy(PV.flagAt); FL[0].root.position.y -= 0.6; root.add(FL[0].root); keepAll(FL[0].root); noChk(FL[0].root);
  // crowd, rain, puddles
  const CROWD = crowdMesh(T, seats); root.add(CROWD);
  const NR = 1400, RAIN = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.55, 0.012), new T.MeshBasicMaterial({ color: '#dfe8f2', transparent: true, opacity: 0.5, depthWrite: false }), NR); RAIN.frustumCulled = false; RAIN.castShadow = false;
  RAIN.userData.noCheck = RAIN.userData.noFit = RAIN.userData.keep = true; RAIN.userData.noDepth = true; RAIN.userData.inkClass = 'hidden'; root.add(RAIN); skip.push(RAIN);
  const RD = [...Array(NR)].map(() => [r(), r(), r(), 0.8 + r() * 0.4]), RO = new T.Object3D();
  const PUD = [[4.2, -6, 1.2], [-3.6, 3.5, 0.9], [4.0, 7.8, 0.8], [-8, -12, 2.2], [9, 4, 2.6], [-5, 18, 1.8], [14, -20, 2.4], [-18, -2, 2.0], [6, 26, 2.2], [-12, 30, 1.6]].map(([x, z, s], i) => {
    const m = new T.Mesh(new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2), M.puddle); m.position.set(x, 0.022 + i * 0.0004, z); m.scale.set(s, 1, s * 0.7); m.name = 'puddle'; m.userData.noCheck = true; m.userData.keep = true; m.castShadow = false; root.add(m);
    const rings = [0, 1, 2].map(j => { const q = new T.Mesh(new T.RingGeometry(0.9, 1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#e8f0f6', transparent: true, opacity: 0, depthWrite: false })); q.position.set(x + (j - 1) * s * 0.3, 0.03, z + ((j * 7) % 3 - 1) * s * 0.2); q.userData.noCheck = q.userData.keep = true; q.name = 'puddle ring'; root.add(q); return q; });
    return { m, rings, s }; });
  // merge the static parts
  mergeStatic(T, root); root.traverse(q => { if (q.isMesh && /^merged/.test(q.name || '')) q.userData.noCheck = true; });   // merged meshes span the ground: their box would hold everybody (check_contact still tests their triangles)
  const U = root.userData; U.marks = {
    bat: V(0.05, 0, -HALF + 1.25), bowl: V(-0.35, 0, HALF - 1.0), run0: V(0.55, 0, -HALF + 1.4), run1: V(0.55, 0, HALF - 1.4), keeper: V(0, 0, -HALF - 3.2), slip: V(-1.6, 0, -HALF - 3.4), umpire: V(0.7, 0, HALF + 1.6), umpire2: V(16, 0, -HALF + 1.2),
    board: SB.faceAt(), dayPlate: SB.plateAt(), pav: V(-PAV_X + 1, 0, 0), balcony: V(-PAV_X + 1.7, BAL_Y, 0), table: V(-PAV_X + 1.9, BAL_Y + 0.78, 0), gate: V(-PAV_X + 4.5, 0, 0),
    field: [V(-8, 0, 8), V(12, 0, 2), V(-14, 0, -6), V(18, 0, 22), V(-22, 0, 24), V(5, 0, -22), V(-4, 0, 30), V(26, 0, -10)], rollerA: V(0, 0, -HALF - 1), rollerB: V(0, 0, HALF + 1), stand: V(Math.sin(1.6) * (BOUND + 5.4), 0.6, Math.cos(1.6) * (BOUND + 5.4)) };
  U.ladderStep = SB.ladderStep; U.boardYaw = 0.3; U.stumps = stumps; U.skipTone = skip; U.fog = ['#c6dbee', 160, 2200]; U.sunDir = new T.Vector3(0.45, 0.72, 0.52).normalize(); U.cam = null;
  let rainK = 0, wetK = 0; const GR0 = new T.Color('#ffffff'), GRW = new T.Color('#9fb4a0'), PI0 = new T.Color('#ffffff'), PIW = new T.Color('#9a9aa0');
  U.rain = (kk, t) => { rainK = clamp(kk); RAIN.visible = rainK > 0.001; if (!RAIN.visible || !U.cam) return; const c = U.cam.position, inv = root.matrixWorld.clone().invert(), cl = c.clone().applyMatrix4(inv), B = 14, H = 12;
    for (let i = 0; i < NR; i++) { const d = RD[i], y = H - ((t * 9 * d[3] + d[1] * H) % H); RO.position.set(cl.x + (d[0] - 0.5) * 2 * B, Math.max(0.3, cl.y - 4) + y - 2, cl.z + (d[2] - 0.5) * 2 * B); RO.rotation.set(0.08, 0, 0.06); RO.scale.set(1, 0.6 + d[3], 1); RO.updateMatrix(); RAIN.setMatrixAt(i, RO.matrix); }
    RAIN.instanceMatrix.needsUpdate = true; RAIN.material.opacity = 0.42 * rainK;
    for (const P of PUD) P.rings.forEach((q, j) => { const u = ((t * 1.6 + j * 0.37 + P.s) % 1); q.scale.setScalar(P.s * (0.15 + 0.5 * u)); q.material.opacity = 0.5 * rainK * (1 - u) * clamp(wetK * 2); }); };
  U.wet = (kk) => { wetK = clamp(kk); M.grass.color.copy(GR0).lerp(GRW, wetK * 0.6); M.pitch.color.copy(PI0).lerp(PIW, wetK * 0.55); M.pitch.roughness = lerp(0.85, 0.12, wetK); M.pitch.metalness = 0.25 * wetK; M.puddle.opacity = 0.8 * sstep(0.1, 0.7, wetK);
    for (const P of PUD) { P.m.visible = wetK > 0.05; const s = P.s * (0.4 + 0.6 * sstep(0.1, 0.9, wetK)); P.m.scale.set(s, 1, s * 0.7); if (wetK < 0.05) P.rings.forEach(q => (q.material.opacity = 0)); } };
  U.crowd = (level, mood, t, umb = 0) => CROWD.userData.set(level, mood || 'idle', t, umb);
  U.board = (b) => SB.g.userData.set(b);
  U.clock = (h) => PV.clock(h);
  const val = (v, t) => (typeof v === 'function' ? v(t) : v);
  U.update = (t, s = {}) => { const gnd = s.ground || {}; stumps.forEach(g => g.userData.rest()); FL[0].update(t);
    const w = val(gnd.wet, t) ?? 0; U.wet(w); U.rain(val(gnd.rain, t) ?? 0, t); U.crowd(val(gnd.crowd, t) ?? 0.45, val(gnd.mood, t) || 'idle', t, val(gnd.umb, t) ?? 0);
    U.board(val(gnd.board, t) || { total: 0, wkts: 0, day: 1 }); U.clock(val(gnd.clock, t) ?? (11.5 + t / 3600)); };
  U.update(0, {});
  return root; }

// ================================================================ PROPS ==============================================
export function roller(T) { const M = mats(T), g = new T.Group(); g.name = 'heavy roller'; const k = makeKit(T, g), drum = new T.Group(); drum.position.y = ROLL_R; g.add(drum); const kd = makeKit(T, drum);
  kd.cyl(ROLL_R, ROLL_R, 1.7, M.iron, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 28 }); for (const x of [-0.86, 0.86]) { kd.cyl(ROLL_R * 1.04, ROLL_R * 1.04, 0.06, M.steel, x, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 28 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kd.box(0.05, ROLL_R * 1.6, 0.08, M.red, x * 1.03, 0, 0, { r: 0.01, rot: [a, 0, 0] }); } }
  kd.cyl(0.08, 0.08, 1.95, M.steel, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 12 });
  for (const x of [-0.98, 0.98]) { k.box(0.08, 0.14, 0.2, M.red, x, ROLL_R, 0, { r: 0.02 }); const a = k.box(0.07, 0.07, 2.25, M.red, x * 0.9, ROLL_R + 0.27, -1.1, { r: 0.015 }); a.rotation.x = 0.3; }
  const HY = ROLL_R + 0.62, HZ = -2.15; k.cyl(0.045, 0.045, 2.3, M.woodD, 0, HY, HZ, { rot: [0, 0, Math.PI / 2], seg: 10 }); for (const x of [-1.15, 1.15]) k.sph(0.06, M.red, x, HY, HZ, { seg: 8 });
  keepAll(g); g.traverse(q => { if (q.isMesh) q.castShadow = true; });
  g.userData.grips = [-0.9, 0, 0.9].map(x => new T.Vector3(x, HY, HZ)); g.userData.handle = new T.Vector3(0, HY, HZ);
  g.userData.at = (p, yaw, dist) => { g.visible = true; g.position.copy(p); g.rotation.set(0, yaw, 0); drum.rotation.x = dist / ROLL_R; g.updateMatrixWorld(true); };
  return g; }

const pageCache = new Map();
function pageTex(T, top, big, o = {}) { const key = top + '|' + big + '|' + (o.red ? 1 : 0); if (pageCache.has(key)) return pageCache.get(key);
  const t = canvasTex(T, 512, 640, (x, w, h) => { x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h); x.fillStyle = o.red ? '#c8261c' : '#2a4a8a'; x.fillRect(0, 0, w, 150); x.fillStyle = '#fbf8f0'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, top, w - 60, 92); x.fillText(top, w / 2, 80);
    x.fillStyle = INK; fitText(x, big, w - 50, 330); x.fillText(big, w / 2, 400); x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 3; x.strokeRect(6, 6, w - 12, h - 12);
    for (let i = 0; i < 9; i++) { x.fillStyle = '#9a9aa0'; x.beginPath(); x.arc(40 + i * 54, 14, 7, 0, TAU); x.fill(); } }); pageCache.set(key, t); return t; }
export function calendar(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'calendar'; const k = makeKit(T, g), W = o.w ?? 1.2, H = o.h ?? 1.5;
  for (const s of [-1, 1]) { const l = k.box(0.06, 2.4, 0.06, M.woodD, s * W * 0.42, 1.15, -0.25, { r: 0.01 }); l.rotation.x = 0.18; } const bl = k.box(0.06, 2.3, 0.06, M.woodD, 0, 1.1, -0.75, { r: 0.01 }); bl.rotation.x = -0.32;
  k.box(W + 0.12, H + 0.12, 0.06, M.woodD, 0, 2.0, -0.05, { r: 0.02 }); k.box(W + 0.2, 0.12, 0.12, M.black, 0, 2.0 + H / 2 + 0.04, 0.0, { r: 0.02 });
  const base = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshStandardMaterial({ roughness: 0.85 })); base.position.set(0, 2.0, 0.0); g.add(base);
  const pg = new T.PlaneGeometry(W, H); pg.translate(0, -H / 2, 0); const peel = new T.Mesh(pg, new T.MeshStandardMaterial({ roughness: 0.85, side: T.FrontSide })); peel.position.set(0, 2.0 + H / 2, 0.012); g.add(peel);
  const stack = k.box(W, 0.03, 0.04, M.white, 0, 2.0 - H / 2 - 0.01, 0.01, { r: 0.005 });
  noChk(g); keepAll(g);
  g.userData.show = (fn, i, kk = 0) => { base.material.map = pageTex(T, ...fn(i)); base.material.needsUpdate = true; const p = clamp(kk); peel.visible = p > 0 && p < 1 && i > 0;
    if (peel.visible) { peel.material.map = pageTex(T, ...fn(i - 1)); peel.material.needsUpdate = true; peel.rotation.set(Math.PI * 0.6 * sstep(0, 1, p), 0, 0.3 * p); peel.position.z = 0.012 + 0.12 * Math.sin(p * Math.PI); peel.position.x = 0.25 * p; peel.material.opacity = 1; } };
  g.userData.show(() => ['MARCH', '3'], 0, 0); return g; }

export function liner(T, o = {}) { const M = mats(T), g = new T.Group(); g.name = 'liner'; const k = makeKit(T, g), L = 150, B = 20;
  const hs = new T.Shape(); hs.moveTo(-L / 2, 0); hs.lineTo(L / 2 - 14, 0); hs.quadraticCurveTo(L / 2, 2, L / 2 + 3, 12); hs.lineTo(-L / 2 + 2, 12); hs.quadraticCurveTo(-L / 2 - 3, 8, -L / 2, 0);
  const hull = k.ext(hs, B, M.black, 0, -4, 0, { bevel: 0.4, curve: 12 }); const band = k.ext(hs, B + 0.1, M.red, 0, -4.6, 0, { bevel: 0.2 }); band.scale.set(1.0, 0.42, 1);
  const hullTex = canvasTex(T, 2048, 128, (x, w, h) => { x.fillStyle = '#1c1c20'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ecd8'; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(120 + i * 20, 54, 4.2, 0, TAU); x.fill(); } x.fillStyle = '#f2ecd8'; x.font = font(52); x.textAlign = 'left'; x.fillText(o.name ?? 'GOLDEN CAPE', 1640, 105); });
  for (const s of [-1, 1]) { const sideM = new T.Mesh(new T.PlaneGeometry(L - 12, 6), new T.MeshStandardMaterial({ map: hullTex, roughness: 0.6 })); sideM.position.set(-4, 5.2, s * (B / 2 + 0.45)); if (s < 0) sideM.rotation.y = Math.PI; g.add(sideM); }
  const deckY = 8; k.box(L - 34, 5, B - 3, M.white, -8, deckY + 2.5, 0, { r: 0.3 }); k.box(L - 60, 4, B - 6, M.white, -10, deckY + 7, 0, { r: 0.3 }); k.box(20, 3, B - 8, M.white, 16, deckY + 10.5, 0, { r: 0.3 });
  const win = canvasTex(T, 1024, 64, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a4e62'; for (let i = 0; i < 40; i++) x.fillRect(10 + i * 25, 18, 16, 28); });
  for (const [y, len, xo] of [[deckY + 2.8, L - 36, -8], [deckY + 7.2, L - 62, -10]]) for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(len, 2.2), new T.MeshStandardMaterial({ map: win, roughness: 0.6 })); m.position.set(xo, y, s * ((y > deckY + 5 ? B - 6 : B - 3) / 2 + 0.32)); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
  const fun = []; for (const x of [-14, 10]) { k.cyl(3.4, 3.8, 13, S({ color: '#e0a83a', roughness: 0.6 }), x, deckY + 15, 0, { seg: 24 }); k.cyl(3.45, 3.45, 2.6, M.black, x, deckY + 21.2, 0, { seg: 24 }); fun.push(new T.Vector3(x, deckY + 23, 0)); }
  for (const x of [-48, 48]) { k.cyl(0.4, 0.5, 26, M.woodD, x, deckY + 13, 0, { seg: 8 }); }
  k.box(1, 0.4, 0.4, M.red, L / 2 + 1, 11.6, 0, { r: 0.1 });
  noChk(g); keepAll(g); g.userData.funnels = fun; g.userData.L = L; return g; }

export function pocketWatch(T) { const M = mats(T), g = new T.Group(); g.name = 'pocket watch'; const k = makeKit(T, g);
  k.cyl(0.05, 0.05, 0.016, M.brass, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 28 }); k.cyl(0.012, 0.012, 0.02, M.brass, 0, 0.056, 0, { seg: 10 }); k.mesh(new T.TorusGeometry(0.014, 0.004, 6, 12), M.brass, 0, 0.074, 0, { ink: 'none' });
  const face = new T.Mesh(new T.CircleGeometry(0.044, 28), new T.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(T, 128, 128, (x, w) => { x.fillStyle = '#fbf6e8'; x.beginPath(); x.arc(64, 64, 64, 0, TAU); x.fill(); x.fillStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.fillRect(64 + Math.sin(a) * 50 - 3, 64 - Math.cos(a) * 50 - 3, 6, 6); } }) }));
  face.position.z = 0.0085; g.add(face); const hs = [0.03, 0.04].map((L, i) => { const m = new T.Mesh(new T.BoxGeometry(0.004 + i * 0.0, L, 0.002), M.black); m.geometry.translate(0, L / 2, 0); m.position.z = 0.0095; g.add(m); return m; });
  const chain = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0, 0.074, 0), new T.Vector3(0.04, 0.16, -0.01), new T.Vector3(0.02, 0.26, 0.0)]), 12, 0.003, 5), M.brass); g.add(chain); g.userData.chain = chain;
  noChk(g); g.userData.hands = (t) => { hs[0].rotation.z = -t * 0.4; hs[1].rotation.z = -t * 4; }; return g; }

const docTexC = new Map();
export function docTable(T) { const M = mats(T), g = new T.Group(); g.name = 'doc table'; const k = makeKit(T, g);
  k.box(1.6, 0.06, 0.9, M.woodD, 0, 0.75, 0, { r: 0.015 }); for (const [x, z] of [[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]]) k.box(0.06, 0.72, 0.06, M.woodD, x, 0.36, z, { r: 0.01 });
  const cloth = k.box(1.62, 0.012, 0.6, S({ color: '#2f6a4a', roughness: 0.9 }), 0, 0.786, 0, { r: 0 });
  const tex = canvasTex(T, 512, 680, (x, w, h) => { x.fillStyle = '#f6efd8'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a2a1a'; x.textAlign = 'center'; x.font = font(40); x.fillText('FIFTH TEST', w / 2, 70); x.font = font(30, 600); x.fillText('SOUTH AFRICA v ENGLAND', w / 2, 118);
    x.fillStyle = '#c8261c'; fitText(x, 'NO TIME LIMIT', w - 50, 92); x.fillText('NO TIME LIMIT', w / 2, 260); x.fillStyle = 'rgba(58,42,26,.5)'; for (let i = 0; i < 8; i++) x.fillRect(60, 340 + i * 30, 392 - (i % 3) * 40, 8);
    x.strokeStyle = '#2a3a6a'; x.lineWidth = 4; x.beginPath(); x.moveTo(70, 620); x.bezierCurveTo(120, 580, 160, 650, 220, 600); x.stroke(); x.beginPath(); x.moveTo(300, 620); x.bezierCurveTo(350, 590, 380, 640, 440, 605); x.stroke(); });
  const doc = new T.Mesh(new T.PlaneGeometry(0.42, 0.56), new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })); doc.rotation.x = -Math.PI / 2; doc.position.set(0, 0.794, 0.05); g.add(doc);
  const pen = new T.Group(); const pk = makeKit(T, pen); pk.cyl(0.007, 0.007, 0.15, M.black, 0, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); pk.cyl(0.003, 0.007, 0.02, M.brass, 0.085, 0, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); pen.position.set(0.3, 0.8, 0.1); g.add(pen);
  noChk(pen); doc.userData.noCheck = true; g.userData.doc = doc; g.userData.pen = pen; return g; }

export function scorecard(T, o = {}) { const g = new T.Group(); g.name = 'scorecard';
  const tex = canvasTex(T, 512, 720, (x, w, h) => { x.fillStyle = '#f6f0dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a3a6a'; x.textAlign = 'center'; x.font = font(40); x.fillText(o.title ?? 'SCORECARD', w / 2, 66); x.fillStyle = 'rgba(42,58,106,.55)';
    for (let i = 0; i < 12; i++) { x.fillRect(40, 120 + i * 46, 260, 10); x.fillRect(380, 120 + i * 46, 80, 10); } });
  const card = new T.Mesh(new T.PlaneGeometry(0.42, 0.59), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, side: T.DoubleSide })); g.add(card);
  const st = new T.Mesh(new T.PlaneGeometry(0.4, 0.17), new T.MeshBasicMaterial({ map: canvasTex(T, 800, 340, (x, w, h) => { x.strokeStyle = x.fillStyle = '#d3202a'; x.lineWidth = 26; x.strokeRect(24, 24, w - 48, h - 48); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(200, 900); x.fillText('DRAW', w / 2, h / 2 + 12); }), transparent: true, depthWrite: false, toneMapped: false }));
  st.position.set(0, -0.02, 0.003); st.rotation.z = 0.22; st.renderOrder = 5; g.add(st); st.visible = false; noChk(g);
  g.userData.stamp = (kk) => { st.visible = kk > 0; const s = kk < 1 ? 1.6 - 0.6 * sstep(0, 1, kk) : 1; st.scale.setScalar(s); st.material.opacity = clamp(kk * 3); }; return g; }
export const stamp = (T) => CP.stampTool({ THREE: T });

export function card(T, text, o = {}) { const w = o.w ?? 1, h = o.h ?? 0.36, tex = canvasTex(T, 1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = o.bg ?? '#ffd23a'; x.strokeStyle = INK; x.lineWidth = 18; x.beginPath(); x.roundRect(12, 12, W - 24, H - 24, 30); x.fill(); x.stroke();
    x.fillStyle = o.fg ?? INK; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, text, W - 90, o.fs ?? Math.round(H * 0.6)); x.fillText(text, W / 2, H / 2 + 6); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6; m.userData.noCheck = true; const g = new T.Group(); g.add(m); g.userData.mesh = m; return g; }
// a big number card whose text changes (redrawn only when the text changes)
export function counter(T, o = {}) { const w = o.w ?? 1, h = o.h ?? 0.42; let last = null; const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 6; m.userData.noCheck = true; const g = new T.Group(); g.add(m);
  g.userData.set = (s) => { s = String(s); if (s === last) return; last = s; x.clearRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, s, c.width - 60, Math.round(c.height * 0.8), 900); x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = INK; x.strokeText(s, c.width / 2, c.height / 2 + 8);
    x.fillStyle = o.fg ?? '#ff3b30'; x.fillText(s, c.width / 2, c.height / 2 + 8); tex.needsUpdate = true; }; g.userData.set(o.text ?? '0'); return g; }

// ================================================================ CAST ===============================================
const WHITE = '#f2efe6', WLEG = '#e6e1d2', NAVY = '#1f2a4a', GREEN = '#1f6a3a';
const whites = (seed, o = {}) => ({ bean: true, seed, costume: { base: WHITE, collar: '#ffffff', buttons: '#d8d2c2', trousers: WHITE, seed, ...(o.costume || {}) }, sleeve: WHITE, legC: WLEG, shoe: '#f6f4ee', ...o, costume: { base: WHITE, collar: '#ffffff', buttons: '#d8d2c2', trousers: WHITE, seed, ...(o.costume || {}) } });
export const batterSpec = (o = {}) => whites(3901, { hat: 'flatcap', hatC: NAVY, hair: '#4a2c18', hairStyle: 'side', brows: 'thick', ...o });
export const saBatterSpec = (o = {}) => whites(3902, { hat: 'flatcap', hatC: GREEN, hair: '#2a1a12', hairStyle: 'side', tache: true, tacheC: '#2a1a12', ...o });
export const bowlerSpec = (o = {}) => whites(3903, { hat: 'none', hair: '#8a5a2a', hairStyle: 'side', brows: 'thick', costume: { stripes: undefined, vest: '#f6f2e8' }, ...o });
export const engCaptainSpec = (o = {}) => whites(3904, { hat: 'flatcap', hatC: NAVY, hair: '#3a2a20', hairStyle: 'side', wide: 1.1, brows: 'thick', browC: '#3a2a20', ...(o.blazer ? { costume: { base: NAVY, coat: NAVY, lapels: '#2c3a62', buttons: '#e0b84a', collar: '#ffffff', trousers: WHITE }, sleeve: NAVY } : {}), ...o });
export const saCaptainSpec = (o = {}) => whites(3905, { hat: 'flatcap', hatC: GREEN, hair: '#5a3a1a', hairStyle: 'side', tache: true, tacheC: '#5a3a1a', wide: 1.04, ...(o.blazer ? { costume: { base: GREEN, coat: GREEN, lapels: '#2a7a4a', buttons: '#e0b84a', collar: '#ffffff', trousers: WHITE }, sleeve: GREEN } : {}), ...o });
export const fielderSpec = (i = 0, o = {}) => whites(3910 + i, { hat: 'flatcap', hatC: GREEN, hair: ['#2a1a12', '#7a4a22', '#4a2c18', '#c8a060'][i % 4], hairStyle: 'side', tache: i % 3 === 1, tacheC: '#2a1a12', ...o });
export const umpireSpec = (i = 0, o = {}) => ({ bean: true, seed: 3920 + i, hat: 'homburg', hatC: '#e8e2d2', trimC: '#2a2a3a', hair: '#c9c6c0', hairStyle: 'side', tache: !i, tacheC: '#c9c6c0', costume: { base: '#eceae4', collar: '#ffffff', cravat: '#2a2a3a', buttons: '#7a7a88', trousers: '#2a2a34', seed: 3920 + i }, sleeve: '#eceae4', legC: '#2a2a34', shoe: '#1a1416', ...o });
export const staffSpec = (i = 0, o = {}) => ({ bean: true, seed: 3930 + i, hat: 'flatcap', hatC: ['#5a4632', '#3a3a42', '#6a5a3a'][i % 3], hair: '#1a1210', hairStyle: 'side', costume: { base: '#a89060', belt: '#5a4632', buttons: '#5a4632', trousers: '#8a7650', seed: 3930 + i }, sleeve: '#a89060', legC: '#8a7650', shoe: '#2a1e16', ...o });
export const fanSpec = (i = 0, o = {}) => ({ bean: true, seed: 3940 + i, hat: ['homburg', 'straw', 'bowler', 'flatcap'][i % 4], hatC: ['#3a3a42', '#d8b870', '#2a2628', '#8a6a4a'][i % 4], hair: '#3a2416', hairStyle: 'side', costume: { base: ['#2a3a5a', '#c8b48a', '#5a4a3a', '#6a2a2a'][i % 4], coat: ['#2a3a5a', '#c8b48a', '#5a4a3a', '#6a2a2a'][i % 4], collar: '#ffffff', cravat: '#c8302a', buttons: '#d8c890', trousers: '#3a3a44', seed: 3940 + i }, sleeve: ['#2a3a5a', '#c8b48a', '#5a4a3a', '#6a2a2a'][i % 4], legC: '#3a3a44', shoe: '#1a1416', ...o });
export function dress(X, c, kind) { const XX = { THREE: X.THREE || X };
  if (kind === 'bat' || kind === 'keeper' || kind === 'pads') CP.pads(XX, c, '#f4f2ea');
  if (kind === 'bat') CP.gloves(XX, c, '#efe9da', 0.052); if (kind === 'keeper') CP.mitts(XX, c, '#e8dcc0');
  if (kind === 'ump') CP.coat(XX, c, '#eceae4');
  if (c.hat && c.spec && c.spec.hat === 'flatcap') capBill(XX.THREE, c, { color: c.spec.hatC });
  return c; }
