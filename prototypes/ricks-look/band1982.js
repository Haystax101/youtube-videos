// READY: stadium scoreboard82 boardAt shako instrument hold bandSpec dressBand playerSpec82 dressPlayer football82 ball layout (ep 081, agent A)
// band1982.js: ep 081 "He scored a touchdown through a marching band" (a college game, 1982), part A. Studio-finish flat-cast pieces for the
// 076-style page (episodes/081-scored-through-marching-band/band.html). 1 unit = 1 m, y up, grass y = 0. Every update / set() is a pure
// function of its arguments (frames render out of order). NO real people, teams, logos or marks: two invented college sides, the blue-and-gold
// BEARS (gold stripe helmets, a plain gold number) and the plain red REDS (white numbers, no crest); the band is the REDS' band (red jackets,
// white cross belts, white shakos with a red plume). Board and end zones say plain words only.
//
//   import * as B82 from '../../prototypes/ricks-look/band1982.js';
// ---- THE STADIUM ----
//   await B82.stadium(X)  OUTDOOR set 'band82' (LOOK 'band82' is added by shots_a.js: a low November afternoon sun from +z+x).
//     Long axis x, midfield x = 0. GOAL LINES x = +-B82.GL (45.72), END LINES x = +-B82.EL (54.86), SIDELINES z = +-B82.SL (24.38). Chalk every
//     5 yards (B82.YD5 = 4.572) with yard numbers 10..50 (readable from +z at z = +15.2 and from -z at z = -15.2), hash marks, thick goal lines.
//     END ZONES painted: +x (x 45.72..54.86) navy with BEARS in gold; -x red with REDS in white. Yellow one-post goal posts on the end lines
//     (uprights z +-2.82, crossbar y 3.05, tops y 9.2, base post behind the line at x +-(EL + 1.9)).
//     A red running track from the sideline to the parapet (|z| 27.4..32, |x| to 63 + rounded corners); the concrete BOWL rises all round from
//     the parapet (inner rounded rectangle half-sizes 63 x 32, corner radius 18; 24 rows, row depth 0.86, rise 0.44, front row y 1.75) packed with
//     a modern card crowd (aisles every ~14 m). Team benches: BEARS on the -z sideline (z -27, x -12..12, seat y 0.46, face +z), REDS on +z.
//     THE SCOREBOARD (electronic, amber bulbs on black) stands on the rim behind the +x end, facing -x: marks.board (face centre, 20 x 9.6,
//     centre y 20.5). A press box on the -z rim (marks.pressBox, windows toward +z). Hills with trees beyond.
//     marks: goalE (45.72, 0, 0), goalW, zoneE (50.3, 0, 0) end-zone centre, tee (9.14, 0, 0) the REDS' kickoff spot (they kick toward -x),
//       catchAt (-8, 0, 1), bandHome (38, 0, -29.2) front-centre of the band's block on the -z track, benchB / benchR, board, pressBox, mid.
//     update(t, s): s.crowd = { cheer 0..1, hush 0..1, stand 0..1 } or fn(t); s.board = board state or fn(t) (see scoreboard82 set).
//     Set G.userData.cam = the page camera once: crowd cards face it and hide within 3.5 m.
// ---- PROPS ----
//   B82.scoreboard82(T)   the electronic board on its own (faces +z, origin at the face centre, 20 x 9.6). userData.set({ reds, bears, clock
//     ('0:04'), qtr, flash 0..1 (the whole board blinks brighter), msg (a word under the clock, e.g. 'KICKOFF'), home: 'REDS' }).
//   B82.boardAt(track, t)  track = [[time, { ...state }], ...] -> the state in force at t (states merge forward).
//   B82.shako(T, o)       a loose white shako with a red plume (origin at the rim centre, up +y, peak toward +z). { color, plume, trim }.
//   B82.instrument(T, kind)  'trombone' | 'tuba' | 'bassdrum' | 'trumpet'. Group; userData: { kind, hold: body-space { p: [x, y, z], r: [rx, ry, rz] }
//     where it sits when played, grips: { l: Vector3, r: Vector3 } (instrument-local hand spots; trombone r rides the slide), play(k 0..1 slide /
//     beat), mallets?: [Group, Group] }. trombone: 1.15 m long along +z, bell at the far end... see hold() for placing.
//   B82.hold(T, c, inst, o)   puts inst in front of c.body (o.p / o.r override the played spot; o.play 0..1) and returns { L, R } world grip points:
//     pass them as hands to RB.act (Q.hands = [L, R]) or as inv() targets; call it after the character's first pose of the frame, then pose again.
//   await B82.football82(X)  the ball (G16.football: the CC0 american_football model, long axis x) with userData.glow(on 0..1) a soft halo.
// ---- CAST (specs for rugby.js RB.person, so RB.act / run / tackle work on everyone) ----
//   B82.bandSpec(i, o)   band member i (red jacket, white cross belts, gold buttons, black trousers with a red stripe; a face per i).
//   B82.dressBand(T, c)  after RB.person: adds the worn shako (c.userData.shako; hide it when the loose one flies).
//   B82.playerSpec82('bears' | 'reds', i, o)   football players: big shoulders, long gold (bears) or white (reds) trousers; RB.person(spec, { num }).
//   B82.dressPlayer(X, c, team)  makes a helmet (f1car makeHelmet shell, visor off, grey face-mask bars, gold stripe for the bears) for c:
//     c.userData.helmet. Every frame after posing: B82.wearHelmet(c) (fit.js wear; does nothing while c is hidden).
//   B82.layout(rows, cols, o) -> [{ r, c, x, z }] a block of band spots (o.dx 1.5, o.dz 1.15, o.x0, o.z0, rows go toward +z).
import * as K from './kit.js';
import { makeKit, mergeStatic } from './interiors.js';
import * as BP from './ballpark1938.js';
import * as G16 from './gridiron1916.js';
import { makeHelmet } from './f1car.js';
import { wear } from './fit.js';

const TAU = Math.PI * 2, PI = Math.PI, INK = '#17121c';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const std = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.78, ...o });
const basic = (T, c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
const mark = (o, d) => { o.traverse(q => Object.assign(q.userData, d)); return o; };
const ghost = (o) => mark(o, { noInk: true, noDepth: true, noCheck: true, noFit: true, noTone: true, noContact: true, inkClass: 'hidden' });
const keep = (o) => mark(o, { keep: true });
const canvasTex = (T, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.canvas = c; return t; };
const done = (g, o) => { g.userData = { marks: {}, skipTone: [], classes: {}, mirror: [], wind: [], ...o }; g.updateMatrixWorld(true); return g; };
const font = (px, w = 800) => `${w} ${px}px Poppins, "Arial Black", sans-serif`;
function txt(x, s, px, X, Y, fill, o = {}) { x.font = o.font || font(px, o.w); x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.stroke) { x.lineWidth = o.lw || px * 0.18; x.strokeStyle = o.stroke; x.strokeText(s, X, Y, o.max); } x.fillStyle = fill; x.fillText(s, X, Y, o.max); }
const V3 = (T, x, y, z) => new T.Vector3(x, y, z);
export const GL = 45.72, SL = 24.38, YD5 = 4.572, EL = 54.86;
export const NAVY = '#1c2f6e', BLUE = '#2446a8', GOLD = '#f2b31c', RED = '#c8142a', BANDRED = '#b3121f', WHITE = '#f4f2ee';

// ============================================================ textures
function grassTex(T, seed = 5) { return K.paint(T, 1024, 1024, (x, hx, w, h) => { const r = K.rng(seed);
  for (const [u0, c] of [[0, '#4f8a34'], [0.5, '#5f9a3e']]) { x.fillStyle = c; x.fillRect(u0 * w, 0, w / 2, h); }
  for (let i = 0; i < 26000; i++) { const px = r() * w, py = r() * h, l = 3 + r() * 9, a = -0.4 + r() * 0.8, v = r(); x.strokeStyle = v < 0.45 ? `rgba(30,64,20,${0.18 + r() * 0.2})` : v < 0.92 ? `rgba(140,190,90,${0.12 + r() * 0.16})` : `rgba(160,150,80,${0.16 + r() * 0.16})`;
    x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a) * l, py - Math.cos(a) * l); x.stroke(); hx.strokeStyle = v < 0.45 ? '#5a5a5a' : '#a8a8a8'; hx.lineWidth = 1.5; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.sin(a) * l, py - Math.cos(a) * l); hx.stroke(); }
  for (let i = 0; i < 30; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(120,110,60,.12)'); g.addColorStop(1, 'rgba(120,110,60,0)'); x.save(); x.translate(r() * w, r() * h); x.scale(40 + r() * 90, 30 + r() * 60); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } }, { strength: 1.6 }); }
function concreteTex(T, base = '#b8b2a6', seed = 11) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = base; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(60,55,50,${0.05 + 0.08 * r()})` : `rgba(255,255,250,${0.04 + 0.06 * r()})`; const s = 1 + r() * 3; x.fillRect(r() * w, r() * h, s, s); hx.fillStyle = v < 0.5 ? '#6a6a6a' : '#9a9a9a'; hx.fillRect(r() * w, r() * h, s, s); }
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(70,60,50,${0.04 + 0.05 * r()})`; x.fillRect(r() * w, 0, 3 + r() * 20, h); }
  x.fillStyle = 'rgba(40,36,32,.35)'; x.fillRect(0, 0, w, 3); hx.fillStyle = '#404040'; hx.fillRect(0, 0, w, 3); for (let i = 0; i < 4; i++) { x.fillRect(i * w / 4, 0, 2, h); hx.fillRect(i * w / 4, 0, 2, h); } }, { strength: 1.2 }); }
function trackTex(T, seed = 13) { return K.paint(T, 512, 512, (x, hx, w, h) => { const r = K.rng(seed); x.fillStyle = '#a24a36'; x.fillRect(0, 0, w, h); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) { const v = r(); x.fillStyle = v < 0.5 ? `rgba(80,30,20,${0.12 + 0.12 * r()})` : `rgba(230,150,120,${0.08 + 0.1 * r()})`; x.fillRect(r() * w, r() * h, 2, 2); hx.fillStyle = v < 0.5 ? '#606060' : '#a0a0a0'; hx.fillRect(r() * w, r() * h, 2, 2); }
  x.fillStyle = 'rgba(250,246,236,.85)'; for (const v of [0.25, 0.75]) x.fillRect(0, v * h - 2, w, 4); }, { strength: 1.0 }); }

// ============================================================ the scoreboard
function bulbs(x, w, h, pitch = 7) { x.save(); x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; x.beginPath(); for (let j = 0; j < h; j += pitch) for (let i = 0; i < w; i += pitch) { x.moveTo(i + pitch / 2 + pitch * 0.38, j + pitch / 2); x.arc(i + pitch / 2, j + pitch / 2, pitch * 0.38, 0, TAU); } x.fill(); x.restore(); }
function drawBoard(x, w, h, q) { x.fillStyle = '#0c0c10'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2b31c'; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28);
  // lit layer: draw the text on its own canvas, punch it into bulbs, lay it over dim bulbs
  const L = document.createElement('canvas'); L.width = w; L.height = h; const y = L.getContext('2d'), k = 1 + 0.35 * (q.flash || 0);
  const amb = `rgb(${Math.min(255, 255 * k)},${Math.min(255, 176 * k)},${Math.min(255, 52 * k)})`, wh = `rgb(${Math.min(255, 240 * k)},${Math.min(255, 236 * k)},${Math.min(255, 220 * k)})`, rd = `rgb(${Math.min(255, 255 * k)},${Math.min(255, 60 * k)},${Math.min(255, 60 * k)})`;
  txt(y, q.home || 'REDS', 104, w * 0.25, 112, rd, { font: font(104) }); txt(y, q.away || 'BEARS', 104, w * 0.75, 112, wh, { font: font(104) });
  txt(y, String(q.reds ?? 20), 230, w * 0.25, 290, amb, { font: font(230) }); txt(y, String(q.bears ?? 19), 230, w * 0.75, 290, amb, { font: font(230) });
  txt(y, 'TIME', 58, w * 0.5, 96, wh, { font: font(58) }); txt(y, q.clock ?? '0:04', 120, w * 0.5, 190, amb, { font: font(120) }); txt(y, 'QTR ' + (q.qtr ?? 4), 52, w * 0.5, 300, wh, { font: font(52) });
  if (q.msg) txt(y, q.msg, 64, w * 0.5, 420, rd, { font: font(64) });
  bulbs(y, w, h, 7);
  x.globalAlpha = 0.14; for (let j = 0; j < h; j += 7) for (let i = 0; i < w; i += 7) { x.fillStyle = '#5a4a2a'; x.fillRect(i + 2, j + 2, 3, 3); } x.globalAlpha = 1; x.drawImage(L, 0, 0); }
export function scoreboard82(T) { const g = new T.Group(); g.name = 'scoreboard82'; const k = makeKit(T, g), FW = 20, FH = 9.6;
  const tex = canvasTex(T, 1000, 480, (x, w, h) => drawBoard(x, w, h, {})), face = new T.Mesh(new T.PlaneGeometry(FW, FH), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.02; face.userData.noInk = face.userData.noTone = true; g.add(face);
  const frame = std(T, '#2a2c34', { roughness: 0.6, metalness: 0.3 }); k.box(FW + 0.8, FH + 0.8, 0.6, frame, 0, 0, -0.32, { r: 0.05 });
  k.box(FW + 1.2, 1.4, 0.7, std(T, NAVY, { roughness: 0.6 }), 0, FH / 2 + 1.0, -0.2, { r: 0.05 });
  const top = canvasTex(T, 1024, 72, (x, w, h) => { x.fillStyle = NAVY; x.fillRect(0, 0, w, h); txt(x, 'MEMORIAL FIELD', 48, w / 2, h / 2 + 2, GOLD, { font: font(48) }); }); const tm = new T.Mesh(new T.PlaneGeometry(FW + 1.1, 1.3), new T.MeshStandardMaterial({ map: top, roughness: 0.6 })); tm.position.set(0, FH / 2 + 1.0, 0.16); tm.userData.noInk = true; g.add(tm);
  for (const sx of [-6, 6]) k.box(0.7, 12, 0.7, frame, sx, -FH / 2 - 6, -0.6, { r: 0.04 });
  mark(g, { noCheck: true }); let key = '';
  g.userData.set = (q = {}) => { const kk = JSON.stringify(q); if (kk === key) return; key = kk; const c = tex.userData.canvas; drawBoard(c.getContext('2d'), c.width, c.height, q); tex.needsUpdate = true; };
  g.userData.W = FW; g.userData.H = FH; return g; }
export function boardAt(track, t) { let s = {}; for (const [tt, q] of track) if (t >= tt) s = { ...s, ...q }; return s; }

// ============================================================ the bowl: a rounded rectangle swept outward, row by row
function rrPath(ax, az, rc, n = 10) { const P = []; const arc = (cx, cz, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; P.push([cx + rc * Math.cos(a), cz + rc * Math.sin(a)]); } };
  arc(ax - rc, az - rc, 0); arc(-ax + rc, az - rc, PI / 2); arc(-ax + rc, -az + rc, PI); arc(ax - rc, -az + rc, 1.5 * PI); P.push(P[0]); return P; }
function sweep(T, ax, az, rc, rows, fn) {   // fn(i) -> { d0, d1, y0, y1 } a band offset d0..d1 outward at heights y0 (inner) .. y1 (outer)
  const pos = [], uv = [], idx = []; let base = 0;
  for (let i = 0; i < rows; i++) { const q = fn(i), A = rrPath(ax + q.d0, az + q.d0, rc + q.d0), B = rrPath(ax + q.d1, az + q.d1, rc + q.d1); let s = 0;
    for (let j = 0; j < A.length; j++) { if (j) s += Math.hypot(A[j][0] - A[j - 1][0], A[j][1] - A[j - 1][1]); pos.push(A[j][0], q.y0, A[j][1], B[j][0], q.y1, B[j][1]); uv.push(s / 3, 0, s / 3, Math.max(0.3, Math.hypot(q.d1 - q.d0, q.y1 - q.y0) / 3)); if (j) { const a = base + (j - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    base += A.length * 2; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

export async function stadium(X, o = {}) { const T = X.THREE, g = new T.Group(); g.name = 'band82'; const k = makeKit(T, g), r = K.rng(1982), V = (x, y, z) => V3(T, x, y, z);
  // ---- ground
  const G = grassTex(T); G.map.repeat.set(300 / (2 * YD5), 240 / (2 * YD5)); G.normalMap.repeat.copy(G.map.repeat); const grassM = std(T, '#ffffff', { map: G.map, normalMap: G.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.95 });
  const ground = k.mesh(new T.PlaneGeometry(300, 240).rotateX(-PI / 2), grassM, 0, 0, 0, { ink: 'none', cast: false }); ground.userData.noCheck = true; ground.name = 'ground';
  // ---- end zones (painted turf: a colour wash over the grass, words along z)
  const zoneTex = (col, word, ink) => canvasTex(T, 512, 1280, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -20; i < 40; i++) { x.save(); x.translate(0, i * 64); x.rotate(-0.6); x.fillRect(0, 0, 900, 16); x.restore(); }
    x.save(); x.translate(w / 2, h / 2); x.rotate(-PI / 2); txt(x, word, 300, 0, 10, ink, { font: font(300), stroke: INK, lw: 22, max: h * 0.8 }); x.restore(); });
  for (const [s, col, word, ink] of [[1, NAVY, 'BEARS', GOLD], [-1, RED, 'REDS', WHITE]]) { const m = new T.MeshStandardMaterial({ map: zoneTex(col, word, ink), roughness: 0.95, transparent: true, opacity: 0.93, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const z = k.mesh(new T.PlaneGeometry(EL - GL, 2 * SL).rotateX(-PI / 2).rotateY(s > 0 ? PI : 0), m, s * (GL + EL) / 2, 0.005, 0, { ink: 'none', cast: false }); ghost(z); z.userData.noContact = true; }
  // ---- chalk
  const chalk = std(T, '#f8f6ee', { roughness: 0.9 }); const line = (w, d, x, z) => { const m = k.box(w, 0.008, d, chalk, x, 0.007, z, { r: 0, cast: false }); m.userData.noCheck = m.userData.noContact = true; return m; };
  for (let i = -10; i <= 10; i++) line(i === -10 || i === 10 ? 0.2 : 0.12, 2 * SL, i * YD5, 0); for (const s of [-1, 1]) { line(2 * EL + 0.12, 0.14, 0, s * SL); line(0.14, 2 * SL, s * EL, 0); }
  for (let i = -49; i <= 49; i++) { if (i % 5 === 0) continue; for (const z of [-SL + 0.3, -6.1, 6.1, SL - 0.3]) line(0.08, 0.6, i * 0.9144, z); }
  // yard numbers (10 20 30 40 50 40 ...), flat on the grass, upright when seen from that sideline
  const numTex = (n) => canvasTex(T, 256, 160, (x, w, h) => { txt(x, String(n), 150, w / 2, h / 2 + 6, '#f8f6ee', { font: font(150) }); });
  const numM = {}; for (let i = -4; i <= 4; i++) { const n = 50 - Math.abs(i) * 10, key = n; numM[key] ??= new T.MeshStandardMaterial({ map: numTex(n), transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 });
    for (const s of [-1, 1]) { const m = k.mesh(new T.PlaneGeometry(2.6, 1.6).rotateX(-PI / 2).rotateY(s > 0 ? PI : 0), numM[key], i * 2 * YD5, 0.009, s * (SL - 9.1), { ink: 'none', cast: false }); ghost(m); m.userData.noContact = true; } }
  // ---- goal posts (yellow, one post behind each end line)
  const postM = std(T, '#f2cc1a', { roughness: 0.45 }), padM = std(T, BLUE, { roughness: 0.9 });
  for (const s of [-1, 1]) { const bx = s * (EL + 1.9); k.cyl(0.13, 0.15, 3.3, postM, bx, 1.65, 0, { seg: 14 }); k.cyl(0.24, 0.24, 2.0, padM, bx, 1.0, 0, { seg: 14 });
    k.tube([[bx, 3.2, 0], [bx, 3.5, 0], [s * (EL + 0.7), 3.5, 0], [s * EL, 3.1, 0]], 0.11, postM, { segs: 16 }); k.cyl(0.09, 0.09, 5.64, postM, s * EL, 3.05, 0, { rot: [PI / 2, 0, 0], seg: 12 });
    for (const z of [-2.82, 2.82]) k.cyl(0.07, 0.07, 6.2, postM, s * EL, 3.05 + 3.1, z, { seg: 10 }); }
  // ---- the track and the bowl
  const AX = 63, AZ = 32, RC = 18, NR = o.rows ?? 24, DZ = 0.86, DY = 0.44, Y0 = 1.75;
  const TR = trackTex(T); TR.map.repeat.set(30, 1); TR.normalMap.repeat.set(30, 1); TR.map.wrapS = TR.normalMap.wrapS = T.RepeatWrapping; const trackM = std(T, '#ffffff', { map: TR.map, normalMap: TR.normalMap, roughness: 0.9 });
  { const geo = sweep(T, AX, AZ, RC, 1, () => ({ d0: -4.6, d1: 0, y0: 0.012, y1: 0.012 })); const m = k.mesh(geo, trackM, 0, 0, 0, { ink: 'none', cast: false }); m.userData.noCheck = true; m.name = 'track'; }
  const CT = concreteTex(T); for (const t of [CT.map, CT.normalMap]) { t.wrapS = t.wrapT = T.RepeatWrapping; } const concM = std(T, '#ffffff', { map: CT.map, normalMap: CT.normalMap, roughness: 0.92 }), concD = std(T, '#8c877e', { map: CT.map, roughness: 0.95 });
  const wallM = std(T, NAVY, { roughness: 0.7 });
  { const treads = sweep(T, AX, AZ, RC, NR, (i) => ({ d0: i * DZ, d1: (i + 1) * DZ, y0: Y0 + i * DY, y1: Y0 + i * DY })); k.mesh(treads, concM, 0, 0, 0, { ink: 'none', cast: false });
    const risers = sweep(T, AX, AZ, RC, NR, (i) => ({ d0: i * DZ, d1: i * DZ, y0: Y0 + (i - 1) * DY, y1: Y0 + i * DY })); k.mesh(risers, concD, 0, 0, 0, { ink: 'none', cast: false });
    const front = sweep(T, AX, AZ, RC, 1, () => ({ d0: 0, d1: 0, y0: 0, y1: Y0 - DY + 0.02 })); k.mesh(front, wallM, 0, 0, 0, { ink: 'none', cast: false });
    const cap = sweep(T, AX, AZ, RC, 1, () => ({ d0: -0.18, d1: 0, y0: Y0 - DY + 0.02, y1: Y0 - DY + 0.02 })); k.mesh(cap, concM, 0, 0, 0, { ink: 'none', cast: false });
    const back = sweep(T, AX, AZ, RC, 1, () => ({ d0: NR * DZ, d1: NR * DZ, y0: Y0 + (NR - 1) * DY, y1: Y0 + (NR - 1) * DY + 3.2 })); k.mesh(back, concD, 0, 0, 0, { ink: 'none', cast: false });
    const rim = sweep(T, AX, AZ, RC, 1, () => ({ d0: NR * DZ, d1: NR * DZ + 0.6, y0: Y0 + (NR - 1) * DY + 3.2, y1: Y0 + (NR - 1) * DY + 3.2 })); k.mesh(rim, concM, 0, 0, 0, { ink: 'none', cast: false });
    // the outside of the bowl, seen from the hills side in wides
    const outer = sweep(T, AX, AZ, RC, 1, () => ({ d0: NR * DZ + 0.6, d1: NR * DZ + 0.6, y0: -1, y1: Y0 + (NR - 1) * DY + 3.2 })); outer.index.array.reverse(); k.mesh(outer, concD, 0, 0, 0, { ink: 'none', cast: false }); }
  // a low blue rail along the front of the stands
  { const P = rrPath(AX - 0.1, AZ - 0.1, RC - 0.1, 10); for (let j = 1; j < P.length; j++) { const a = P[j - 1], b = P[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; k.box(L, 0.06, 0.06, wallM, (a[0] + b[0]) / 2, Y0 + 0.55, (a[1] + b[1]) / 2, { r: 0, cast: false, rot: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }); } }
  // ---- the crowd: cards on every row, gaps for aisles and where the band and the board stand
  const list = []; for (let i = 0; i < NR; i++) { const P = rrPath(AX + i * DZ + 0.42, AZ + i * DZ + 0.42, RC + i * DZ + 0.42, 14); let s = 0;
    for (let j = 1; j < P.length; j++) { const a = P[j - 1], b = P[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let u = 0; u < L; u += 0.74) { const ss = s + u; if (ss % 14 < 1.3) continue; if (r() > 0.9) continue; const x = lerp(a[0], b[0], u / L), z = lerp(a[1], b[1], u / L);
      if (x > 64 && Math.abs(z) < 13 && i > 8) continue;   // under the scoreboard legs
      list.push({ x: x + (r() - 0.5) * 0.15, y: Y0 + i * DY + 0.02, z, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.92 + r() * 0.12, flip: r() < 0.5, sit: true }); } s += L; } }
  const CROWD = BP.crowdCards(T, list, { modern: true }); g.add(CROWD); keep(CROWD); const skip = [CROWD];
  // ---- flags on the rim
  BP.bat(T);   // ballpark1938's materials are made on first use of one of its props
  const PEN = []; { const P = rrPath(AX + NR * DZ + 0.3, AZ + NR * DZ + 0.3, RC + NR * DZ + 0.3, 6); for (let j = 0; j < P.length - 1; j += 2) { const [x, z] = P[j]; if (x > 60 && Math.abs(z) < 14) continue; const y = Y0 + (NR - 1) * DY + 3.2; k.cyl(0.05, 0.05, 5, std(T, '#d8d8dc', { metalness: 0.5, roughness: 0.4 }), x, y + 2.5, z, { seg: 6 });
    const p = BP.pennant(T, { color: j % 4 ? GOLD : BLUE, w: 2.2, h: 1.0, ph: j }); p.position.set(x, y + 4.5, z); p.rotation.y = Math.atan2(-x, -z) + PI / 2; g.add(p); keep(p); PEN.push(p); } }
  // ---- the scoreboard on the +x rim, facing -x
  const SB = scoreboard82(T), SBP = V(AX + NR * DZ + 1.5, 20.5, 0); SB.position.copy(SBP); SB.rotation.y = -PI / 2; g.add(SB); keep(SB); SB.userData.set({ reds: 20, bears: 19, clock: '0:04', qtr: 4 });
  // ---- the press box on the -z rim (windows toward the field)
  const PB = V(0, Y0 + (NR - 1) * DY + 3.2, -(AZ + NR * DZ - 1.5)); { const pb = k.group(PB.x, PB.y, PB.z); const glass = std(T, '#2a3a52', { roughness: 0.15, metalness: 0.4 }), side = std(T, '#d8d4ca', { roughness: 0.8 });
    k.box(34, 4.2, 5, side, 0, 2.1, -1.5, { p: pb, r: 0.05, cast: false }); k.box(33, 1.9, 0.08, glass, 0, 2.5, 1.02, { p: pb, r: 0, cast: false }); for (let i = -8; i <= 8; i++) k.box(0.12, 2.0, 0.12, side, i * 2.05, 2.5, 1.06, { p: pb, r: 0, cast: false });
    k.box(35, 0.5, 6, std(T, NAVY, { roughness: 0.6 }), 0, 4.45, -1.5, { p: pb, r: 0.05, cast: false }); }
  // ---- benches on the sidelines
  const benchM = std(T, '#d8d8dc', { metalness: 0.5, roughness: 0.4 }), benchS = std(T, BLUE, { roughness: 0.6 }), benchR = std(T, RED, { roughness: 0.6 });
  for (const [z, m] of [[-27.2, benchS], [27.2, benchR]]) for (let i = 0; i < 4; i++) { const x = -9 + i * 6; k.box(5, 0.08, 0.42, m, x, 0.46, z, { r: 0.02 }); for (const dx of [-2.2, 0, 2.2]) k.box(0.08, 0.44, 0.36, benchM, x + dx, 0.22, z, { r: 0.01 }); }
  // water coolers, a kicking net, cones on the track edges
  for (const [x, z, c] of [[-14, -27.6, '#e8a020'], [14, 27.6, '#e8a020'], [-15.2, -27.6, '#2a8a3a']]) { k.cyl(0.24, 0.24, 0.55, std(T, c, { roughness: 0.4 }), x, 0.3, z, { seg: 16 }); k.cyl(0.25, 0.25, 0.08, std(T, WHITE), x, 0.6, z, { seg: 16 }); }
  // ---- beyond the bowl: hills with trees
  const hillM = std(T, '#5e7a3e', { roughness: 0.95, flatShading: true }), hillD = std(T, '#48663a', { roughness: 0.95, flatShading: true }), treeM = std(T, '#3e5a30', { roughness: 0.95, flatShading: true }), trunk = std(T, '#5a4030');
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * 0.2, d = 190 + r() * 60, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d; if (z < 0) { const h = 30 + r() * 40; k.mesh(new T.ConeGeometry(70 + r() * 40, h, 7), i % 2 ? hillM : hillD, x, h / 2 - 4, z, { ink: 'none', cast: false }); } }
  for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 120 + r() * 60, x = Math.cos(a) * d * 1.25, z = Math.sin(a) * d; const s = 3 + r() * 3; k.cyl(0.3 * s / 4, 0.4 * s / 4, s, trunk, x, s / 2, z, { seg: 5, cast: false }); k.mesh(new T.IcosahedronGeometry(s * 0.9, 0), treeM, x, s * 1.5, z, { ink: 'none', cast: false }); }
  g.updateMatrixWorld(true); mergeStatic(T, g); g.children.forEach(m => { if (m.isMesh && m.name === 'merged') m.userData.noCheck = true; });
  const marks = { goalE: V(GL, 0, 0), goalW: V(-GL, 0, 0), zoneE: V((GL + EL) / 2, 0, 0), tee: V(9.14, 0, 0), catchAt: V(-8, 0, 1), bandHome: V(38, 0, -29.2), benchB: V(0, 0.46, -27.2), benchR: V(0, 0.46, 27.2),
    board: SBP.clone(), pressBox: PB.clone(), mid: V(0, 0, 0), standFront: V(0, Y0, -AZ) };
  const U = done(g, { kind: 'band82', indoors: false, marks, board: SB, crowd: CROWD, cam: null, skipTone: skip, floorY: 0, classes: { paint: [postM, wallM, benchS, benchR], cloth: [padM], soil: [grassM, trackM], stone: [concM, concD], metal: [benchM] }, mirror: [] }).userData;
  U.update = (t, s = {}) => { const q = typeof s.crowd === 'function' ? s.crowd(t) : (s.crowd || {}); CROWD.userData.update(t, U.cam ? U.cam.position : (X.cam && X.cam.position), q); PEN.forEach(p => p.userData.update(t));
    if (s.board) SB.userData.set(typeof s.board === 'function' ? s.board(t) : s.board); };
  U.cam = X.cam || null; return g; }

// ============================================================ hats and instruments
let RAMP = null; function toon(T, c) { if (!RAMP) { const d = new Uint8Array(7 * 4); [70, 255, 255, 255, 255, 255, 255].forEach((v, i) => d.set([v, v, v, 255], i * 4)); RAMP = new T.DataTexture(d, 7, 1, T.RGBAFormat); RAMP.minFilter = RAMP.magFilter = T.NearestFilter; RAMP.needsUpdate = true; }
  const col = new T.Color(c); return new T.MeshToonMaterial({ color: col.clone().multiplyScalar(0.36), emissive: col.clone().multiplyScalar(0.7), gradientMap: RAMP }); }
// the shako: a tall white drum with a black peak, a gold band and chin strap, a red plume. origin = rim centre; height 0.36
export function shako(T, o = {}) { const g = new T.Group(); g.name = 'shako'; const k = makeKit(T, g), W = toon(T, o.color || WHITE), Gd = toon(T, o.trim || GOLD), Bk = toon(T, '#22202a'), Pl = toon(T, o.plume || RED);
  k.lathe([[0.001, 0.36], [0.2, 0.36], [0.215, 0.34], [0.2, 0.06], [0.205, 0.0], [0.001, 0.0]], W, 0, 0, 0, { seg: 28 });
  k.cyl(0.208, 0.208, 0.05, Gd, 0, 0.04, 0, { seg: 28 }); k.cyl(0.218, 0.218, 0.025, Gd, 0, 0.35, 0, { seg: 28 });
  k.mesh(new T.CylinderGeometry(0.2, 0.2, 0.014, 28, 1, false, -PI * 0.42, PI * 0.84).scale(1, 1, 0.9), Bk, 0, 0.005, 0.05, { rot: [0.32, 0, 0] });
  k.mesh(new T.CircleGeometry(0.05, 20), Gd, 0, 0.19, 0.212, { ink: 'none' }); k.mesh(new T.CircleGeometry(0.03, 20), Pl, 0, 0.19, 0.214, { ink: 'none' });
  const pl = k.mesh(new T.SphereGeometry(0.07, 14, 10), Pl, 0, 0.5, 0.05, { ink: 'none' }); pl.scale.set(1, 2.1, 1);
  k.cyl(0.012, 0.012, 0.1, Gd, 0, 0.39, 0.05, { seg: 6 });
  mark(g, { noCheck: true }); g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); return g; }
function brass(T) { return std(T, '#e6b13c', { roughness: 0.28, metalness: 0.85 }); }
export function instrument(T, kind) { const g = new T.Group(); g.name = 'inst-' + kind; const k = makeKit(T, g), B = brass(T), Bd = std(T, '#b8862a', { roughness: 0.35, metalness: 0.8 }), V = (x, y, z) => V3(T, x, y, z), U = g.userData;
  U.kind = kind; U.cls = 'metal';
  if (kind === 'trombone') {   // along +z: mouthpiece at the origin, the bell section back over the shoulder is skipped (flat cast): bell at +z 0.62, slide to +z 1.05
    k.cyl(0.012, 0.012, 0.62, B, 0, 0, 0.31, { rot: [PI / 2, 0, 0], seg: 8 }); k.cyl(0.012, 0.012, 0.5, B, 0.07, 0, 0.27, { rot: [PI / 2, 0, 0], seg: 8 });
    k.cyl(0.014, 0.11, 0.2, B, 0.07, 0, 0.6, { rot: [PI / 2, 0, 0], seg: 20, open: true }); k.mesh(new T.TorusGeometry(0.11, 0.012, 6, 24), Bd, 0.07, 0, 0.7, { ink: 'none' });
    k.cyl(0.016, 0.02, 0.05, Bd, 0, 0, -0.02, { rot: [PI / 2, 0, 0], seg: 10 });
    const slide = k.group(0, -0.11, 0); for (const x of [-0.03, 0.03]) k.cyl(0.013, 0.013, 0.72, B, x, 0, 0.36, { rot: [PI / 2, 0, 0], seg: 8, p: slide }); k.mesh(new T.TorusGeometry(0.03, 0.013, 6, 12, PI), B, 0, 0, 0.72, { p: slide, rot: [PI / 2, 0, 0], ink: 'none' });
    k.box(0.08, 0.016, 0.016, Bd, 0, 0, 0.42, { p: slide, r: 0.004 }); k.box(0.016, 0.11, 0.016, Bd, 0, 0.055, 0.05, { r: 0.004 });
    U.slide = slide; U.grips = { l: V(0.0, 0.0, 0.16), r: V(0, -0.11, 0.42) }; U.hold = { p: [0.03, 1.5, 0.18], r: [0.12, 0.55, 0] };
    U.play = (k01) => { slide.position.z = 0.05 + 0.32 * k01; U.grips.r.set(0, -0.11, 0.42 + slide.position.z); }; U.play(0); }
  if (kind === 'tuba') {   // upright: body along y, bell opening up at y 0.55; held at the chest
    k.lathe([[0.001, -0.2], [0.13, -0.2], [0.15, -0.1], [0.13, 0.25], [0.09, 0.4], [0.16, 0.5], [0.24, 0.56], [0.24, 0.58], [0.2, 0.58], [0.001, 0.5]], B, 0, 0, 0, { seg: 24 });
    k.mesh(new T.TorusGeometry(0.11, 0.025, 8, 20), Bd, 0.0, 0.0, 0.14, { ink: 'none' }); for (const x of [-0.04, 0, 0.04]) k.cyl(0.015, 0.015, 0.12, Bd, x, 0.08, 0.16, { seg: 8 });
    U.grips = { l: V(-0.1, 0.02, 0.12), r: V(0.04, 0.12, 0.17) }; U.hold = { p: [0.02, 1.02, 0.3], r: [0, 0, 0.1] }; U.play = () => {}; }
  if (kind === 'trumpet') {
    k.cyl(0.01, 0.01, 0.34, B, 0, 0, 0.17, { rot: [PI / 2, 0, 0], seg: 8 }); k.cyl(0.012, 0.07, 0.14, B, 0, 0, 0.4, { rot: [PI / 2, 0, 0], seg: 18, open: true }); k.box(0.05, 0.08, 0.1, Bd, 0, 0.04, 0.14, { r: 0.01 }); k.cyl(0.01, 0.01, 0.2, B, 0, -0.04, 0.16, { rot: [PI / 2, 0, 0], seg: 8 });
    U.grips = { l: V(0, -0.04, 0.2), r: V(0, 0.06, 0.13) }; U.hold = { p: [0.04, 1.5, 0.2], r: [0.15, 0.5, 0] }; U.play = () => {}; }
  if (kind === 'bassdrum') {   // axis along x, in front of the belly; two mallets
    const shell = std(T, WHITE, { roughness: 0.6 }), headM = std(T, '#f0ead8', { roughness: 0.9 }), hoop = std(T, RED, { roughness: 0.5 });
    k.cyl(0.33, 0.33, 0.3, shell, 0, 0, 0, { rot: [0, 0, PI / 2], seg: 28 }); for (const s of [-1, 1]) { k.cyl(0.345, 0.345, 0.04, hoop, s * 0.16, 0, 0, { rot: [0, 0, PI / 2], seg: 28 }); k.mesh(new T.CircleGeometry(0.33, 28), headM, s * 0.171, 0, 0, { rot: [0, s * PI / 2, 0], ink: 'none' }); }
    const mal = [-1, 1].map(s => { const m = k.group(s * 0.3, 0.05, 0.05); k.cyl(0.01, 0.01, 0.34, Bd, 0, 0.17, 0, { p: m, seg: 6 }); k.sph(0.045, std(T, '#f4f0e6'), 0, 0.34, 0, { p: m }); return m; });
    U.mallets = mal; U.grips = { l: V(-0.36, 0.05, 0.06), r: V(0.36, 0.05, 0.06) }; U.hold = { p: [0, 1.0, 0.36], r: [0, 0, 0] };
    U.play = (k01) => { mal.forEach((m, i) => { const a = i ? k01 : 1 - k01; m.rotation.z = (i ? -1 : 1) * (0.2 + 0.9 * a); m.position.set((i ? 1 : -1) * 0.36, 0.05, 0.06); }); }; U.play(0); }
  mark(g, { noCheck: true }); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
// put inst in front of c.body (played spot, or o.p / o.r body-space overrides) and return the world grips { L, R }
export function hold(T, c, inst, o = {}) { const U = inst.userData, p = o.p || U.hold.p, r = o.r || U.hold.r; inst.visible = true; if (U.play) U.play(o.play ?? 0);
  c.body.updateMatrixWorld(true); inst.position.copy(c.body.localToWorld(V3(T, p[0], p[1], p[2])));
  const q = new T.Quaternion(); c.body.getWorldQuaternion(q); inst.quaternion.copy(q).multiply(new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2])));
  inst.scale.setScalar(o.s ?? 1); inst.updateMatrixWorld(true); return { L: inst.localToWorld(U.grips.l.clone()), R: inst.localToWorld(U.grips.r.clone()) }; }

// ============================================================ cast
const HAIR = ['#3a2416', '#7a4a2c', '#c8944a', '#5a3420', '#e0c070', '#8a4a24', '#2a1c16', '#a8743a', '#1a1214', '#6a4028', '#b85a2a', '#3a2a22'];
export function bandSpec(i = 0, o = {}) { return { bean: true, steam: false, tints: false, seed: 8100 + i * 7, hat: 'none', hair: null, brows: 'thick', browC: HAIR[i % 12], glasses: i % 7 === 3, tache: i % 9 === 5, tacheC: HAIR[i % 12],
  wide: [1.0, 0.94, 1.06, 0.98, 1.1, 0.92][i % 6], costume: { base: BANDRED, collar: WHITE, buttons: GOLD, cross: WHITE, trousers: '#1e1c24', belt: WHITE, buckle: GOLD, seed: 8100 + i }, sleeve: BANDRED, legC: '#1e1c24', shoe: '#17121c', ...o }; }
// the worn shako: in head space, squashed like the page's hats, sitting on the brow
export function dressBand(T, c, o = {}) { const s = shako(T, o); s.position.set(0, (c.R || 0.27) * 0.46, 0.066); s.scale.set(1.18, 1.12, 0.34); c.head.add(s); c.userData.shako = s;
  // white cross belts painted over the jacket: two thin bands on the torso
  const bm = new T.MeshBasicMaterial({ color: WHITE }); for (const sgn of [-1, 1]) { const b = new T.Mesh(new T.PlaneGeometry(0.06, 0.62), bm); b.position.set(0, (c.TOP || 1.37) - 0.36, 0.2); b.rotation.z = sgn * 0.5; b.userData.noInk = b.userData.noCheck = true; c.body.add(b); }
  return c; }
export function playerSpec82(team = 'bears', i = 0, o = {}) { const b = team === 'bears';
  return { bean: true, steam: false, tints: false, seed: (b ? 8200 : 8300) + i * 5, hat: 'none', hair: HAIR[(i + (b ? 2 : 7)) % 12], hairStyle: 'side', brows: 'thick', stubble: i % 3 === 1, wide: [1.24, 1.18, 1.3, 1.2, 1.26][i % 5],
    costume: { base: b ? BLUE : RED, seed: (b ? 8200 : 8300) + i }, sleeve: b ? BLUE : RED, legC: b ? GOLD : WHITE, shoe: '#17121c',
    kit: b ? { base: BLUE, trim: GOLD, long: GOLD, num: GOLD, stroke: INK } : { base: RED, trim: WHITE, long: WHITE, num: WHITE, stroke: INK }, ...o }; }
export function dressPlayer(X, c, team = 'bears') { const b = team === 'bears', h = makeHelmet(X, b ? NAVY : RED, { trim: b ? GOLD : WHITE, accent: b ? GOLD : RED });
  h.children.slice(7).forEach(m => { m.visible = false; });   // no racing visor or pivots on a football helmet
  const T = X.THREE, bar = new T.MeshStandardMaterial({ color: '#9aa0aa', roughness: 0.4, metalness: 0.6 });
  const cage = new T.Group(); for (const y of [-0.2, -0.26]) { const m = new T.Mesh(new T.TorusGeometry(0.2, 0.012, 6, 24, PI * 0.78), bar); m.rotation.set(0, 0, PI + PI * 0.11); m.scale.set(1.08, 0.55, 1); m.position.set(0, y + 0.08, 0.14); cage.add(m); }
  for (const s of [-1, 1]) { const m = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.14, 6), bar); m.position.set(s * 0.19, -0.1, 0.13); m.rotation.z = s * 0.35; cage.add(m); }
  cage.traverse(q => { q.userData.noCheck = true; }); h.add(cage); c.userData.helmet = h; c.head.add(h); return c; }
export function wearHelmet(c) { const h = c.userData.helmet; if (!h || !c.root.visible) return; wear(c, h); }
export async function football82(X) { const b = await G16.football(X); const T = X.THREE, glow = new T.Mesh(new T.SphereGeometry(0.34, 16, 12), new T.MeshBasicMaterial({ color: '#fff2a0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  glow.userData.noInk = glow.userData.noCheck = glow.userData.noTone = true; glow.renderOrder = 5; b.add(glow); b.userData.glow = (k) => { glow.material.opacity = 0.35 * clamp(k); glow.visible = k > 0.01; }; b.userData.glow(0); return b; }
export function layout(rows, cols, o = {}) { const dx = o.dx ?? 1.5, dz = o.dz ?? 1.15, x0 = o.x0 ?? 0, z0 = o.z0 ?? 0, out = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ r, c, x: x0 + (c - (cols - 1) / 2) * dx + (r % 2 ? dx * 0.25 : 0), z: z0 + r * dz }); return out; }
