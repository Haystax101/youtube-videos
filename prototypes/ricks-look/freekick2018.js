// READY: looks pitch kitSpec KITS ball spray wallQ lieQ kickQ diveQ standQ2 cup
// freekick2018.js: ep 086 "Why This Defender Lies Down At Every Free Kick" (a made-up cup final; the real Inter v Barcelona block, 2018, is the
// twist). Reusable football pieces for the flat-cast studio-finish page (085 race.html lineage). 1 unit = 1 m, y up, grass y = 0. Every update
// is a pure function of its arguments (frames render out of order). NO real clubs, crests, sponsors or kits: two invented sides, HARBOUR (red
// shirts, white shorts: the defending team) and ROVERS (sky blue, navy shorts: the attackers); plain words only on boards.
//
//   import * as FK from '../../prototypes/ricks-look/freekick2018.js';
// ---- LIGHT ----
//   Object.assign(X.LOOK, FK.looks(V)); X.makeEnv();   kinds: 'final' (late afternoon, low warm sun raking from +z-x across the goal end, exp 0.8),
//   'night18' (floodlit night, cool, for a real night match).
// ---- THE GROUND ----
//   await FK.pitch(X, { night }) -> Group (already X.addSet('fk86' | o.name)). dia1996.js stadium (pitch 105 x 68 along x, goals at x = +-52.5,
//     touchlines z = +-34, four roofed stands, pylons, boards, scoreboard on the -x end roof facing +x) with: its box crowd swapped for the modern
//     drawn card crowd (ballpark1938 crowdCards) on every stand; a turf.js ground (dark mown stripes, scuffs, real blades near the lens) painted
//     with the pitch lines; a penalty spot; corner flags. The story end is the -x goal.
//     marks: ball (the free-kick spot, 22.4 m out, a little right of centre: (-30.1, 0, 1.2)), wall [4] (wall places, 9.15 m toward goal, facing +x),
//       lie (where the man lies behind the wall, 0.9 m goalward of it), keeper (goal line), goal (-52.5, 0, 0), postNear / postFar (z = -3.66 / +3.66),
//       striker (3.2 m behind the ball on the run-up line), bench (touchline, z = -35).
//     G.userData: cam (set it once: crowd cards face it, turf blades follow it), score.set({ homeName, awayName, home, away, min }),
//       update(t, s): s.crowd = { cheer 0..1, stand 0..1, hush 0..1 } or fn(t).  classes/skipTone for ST.wrap.
// ---- PROPS ----
//   FK.ball(T)   white ball with dark panels (dia1996), r 0.11, origin at its bottom. userData.roll(dist, yaw) spins it along a path.
//   FK.spray(T)  the referee's vanishing-spray line in front of the wall (white foam dashes, 4 m along z) + a foam ring round the ball spot:
//     userData.set(k 0..1 fade, t). Origin at the line centre; ring at userData.ring (move it to the ball).
//   FK.cup(T)    a big silver cup on a dark plinth (0.9 m tall trophy, plinth 1 m), origin at the plinth base.
// ---- CAST (specs for rugby.js RB.person: shirt, number, shorts, socks) ----
//   FK.kitSpec(team, i, o)  team 'harbour' | 'rovers' | 'keeper' | 'navy' (plain navy, for the real 2018 case: no club colours) | 'ref'. i varies hair,
//     beard and face. Add rich: X.RICH in o. RB.person(FK.kitSpec('harbour', 2, { rich }), { num: 4 }).
// ---- POSES (Qs for RB.act; combine with weight.js act() for timing) ----
//   FK.standQ2(p, face, o)        standing, facing the world yaw `face`; o.hands
//   FK.wallQ(p, face, jump, t)    standing in a wall, hands crossed low; jump 0..1 = crouch (0..0.25), up (0.25..0.65, feet 0.45 m off the grass),
//                                 land (0.65..1); returns the Q
//   FK.lieQ(p, along, face, o)    lying flat on his side on the grass, body along the world direction `along` (head that way), front toward
//                                 world yaw `face`; o.prop 0..1 props the head up on an elbow; o.curl 0..1 knees up (hit); o.up 0..1 gets up to a kneel
//   FK.kickQ(p, dir, k)           a planted kick toward dir: k 0..0.45 wind back, 0.5 contact (right boot at the ball, p + dir*0.15), then follow-through
//   FK.diveQ(p, side, k, o)       keeper dive toward world direction side: k 0..1 (0.45 full stretch in the air, 1 down on the grass); o.hi hand height
import * as D from './dia1996.js';
import * as BP from './ballpark1938.js';
import { makeTurf } from './turf.js';
import { makeKit } from './interiors.js';
import * as K from './kit.js';

const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const es = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ================================================================ LIGHT
export function looks(V) { const vn = (x, y, z) => V(x, y, z).normalize();
  return {
    final: { base: 'day', sky: ['#3a6fc0', '#7eabdc', '#d6d6d2', '#ffd9a0'], fog: ['#b8b4b0', 80, 700], exp: 0.80, dir: vn(-0.55, 0.42, 0.72), sun: [4.2, 3.0, 1.85], amb: [[0.30, 0.36, 0.60], [0.22, 0.20, 0.15]], haze: 0,
      cast: { tint: [1.36, 1.24, 1.10], amb: '#b2aad0', rim: '#ffd89a', lit: [1.26, 1.08, 0.88], shade: [0.54, 0.52, 0.74], side: 0.18, form: 0.6 }, clouds: 'golden', dust: 0, mist: '#ffe0b0' },
    night18: { base: 'night', sky: ['#070b1c', '#121c3c', '#24345e', '#3c5284'], fog: ['#1c2848', 60, 500], exp: 0.95, dir: vn(0.35, 0.8, 0.45), sun: [2.6, 2.7, 3.0], amb: [[0.26, 0.32, 0.56], [0.12, 0.13, 0.22]], haze: 0,
      cast: { tint: [1.12, 1.16, 1.28], amb: '#8088c4', rim: '#dce8ff', lit: [1.12, 1.14, 1.28], shade: [0.42, 0.44, 0.70], side: 0.22, form: 0.7 }, clouds: 'night', dust: 0, mist: '#4c68a4' } }; }

// ================================================================ THE GROUND
const L2 = 52.5;
export const MARKS = (V) => { const ball = V(-30.1, 0, 1.2), gx = -L2, wx = ball.x - 9.15;
  return { ball, wall: [0.3, 0.95, 1.6, 2.25].map(z => V(wx, 0, z)), lie: V(wx - 0.95, 0, 1.25), keeper: V(gx + 0.6, 0, -0.9), goal: V(gx, 0, 0), postNear: V(gx, 0, -3.66), postFar: V(gx, 0, 3.66),
    striker: V(ball.x + 3.0, 0, ball.z + 1.9), bench: V(-20, 0, -35) }; };
// the pitch lines painted on the turf canvas (origin at the turf centre, px per metre, canvas +y = world +z)
function paintLines(x, px, cx) { const X = (v) => (v - cx) * px, Z = (v) => v * px, lw = 0.12 * px; x.save(); x.strokeStyle = 'rgba(246,244,232,.92)'; x.lineWidth = lw; x.lineCap = 'butt';
  const R = (x0, z0, x1, z1) => x.strokeRect(X(Math.min(x0, x1)), Z(Math.min(z0, z1)), Math.abs(x1 - x0) * px, Math.abs(z1 - z0) * px);
  R(-L2, -34, L2, 34); x.beginPath(); x.moveTo(X(0), Z(-34)); x.lineTo(X(0), Z(34)); x.stroke();
  for (const s of [-1, 1]) { R(s * L2, -20.16, s * (L2 - 16.5), 20.16); R(s * L2, -9.16, s * (L2 - 5.5), 9.16);
    const a = Math.acos(5.5 / 9.15); x.beginPath(); x.arc(X(s * (L2 - 11)), Z(0), 9.15 * px, s < 0 ? -a : PI - a, s < 0 ? a : PI + a); x.stroke();
    x.fillStyle = 'rgba(246,244,232,.95)'; x.beginPath(); x.arc(X(s * (L2 - 11)), Z(0), 0.13 * px, 0, TAU); x.fill();
    for (const sz of [-1, 1]) { x.beginPath(); x.arc(X(s * L2), Z(sz * 34), 1 * px, 0, TAU); x.stroke(); } }
  x.beginPath(); x.arc(X(0), Z(0), 9.15 * px, 0, TAU); x.stroke(); x.fillStyle = 'rgba(246,244,232,.95)'; x.beginPath(); x.arc(X(0), Z(0), 0.15 * px, 0, TAU); x.fill();
  // wear: the goalmouth and the penalty spot worn to earth, studs and scuffs round the free-kick spot
  const r = K.rng(86); for (let i = 0; i < 90; i++) { const gx = -L2 + 1 + r() * 5, gz = (r() - 0.5) * 9; const q = x.createRadialGradient(X(gx), Z(gz), 0, X(gx), Z(gz), (0.5 + r()) * px); q.addColorStop(0, 'rgba(110,88,52,.55)'); q.addColorStop(1, 'rgba(110,88,52,0)'); x.fillStyle = q; x.fillRect(X(gx) - 2 * px, Z(gz) - 2 * px, 4 * px, 4 * px); }
  for (let i = 0; i < 160; i++) { const gx = -31 + (r() - 0.5) * 14, gz = 1 + (r() - 0.5) * 9; x.fillStyle = `rgba(${r() < 0.5 ? '70,58,34' : '30,48,18'},${0.15 + r() * 0.2})`; x.fillRect(X(gx), Z(gz), (0.04 + r() * 0.12) * px, (0.02 + r() * 0.06) * px); }
  x.restore(); }
function crowdList(stands, r) { const list = []; for (const so of stands) { const c = Math.cos(so.ry), s = Math.sin(so.ry);
  for (let row = 0; row < so.rows; row++) for (let lx = -so.len / 2 + 0.5; lx < so.len / 2 - 0.4; lx += 0.72) { if (((lx + so.len / 2) % 15) < 1.1) continue; if (r() > 0.93) continue;
    const ly = 1.15 + row * 0.42 + 0.02, lz = -row * 0.8 - 0.42, wx = so.x + lx * c + lz * s, wz = so.z - lx * s + lz * c;
    list.push({ x: wx + (r() - 0.5) * 0.12, y: ly, z: wz, v: Math.floor(r() * 8), ph: r() * TAU, f: 0.7 + r() * 0.6, c: r(), s: 0.9 + r() * 0.14, flip: r() < 0.5, sit: true }); } } return list; }
export async function pitch(X, o = {}) { const T = X.THREE, V = (x, y, z) => new T.Vector3(x, y, z); const g = D.stadium(T, {}); g.name = o.name || 'fk86';
  // the dia1996 grass bands, lines and box crowd go; turf and drawn cards replace them
  g.traverse(q => { if (!q.isMesh || !q.material || Array.isArray(q.material)) return; const m = q.material;
    if (m.map && Math.abs(m.roughness - 0.93) < 1e-3) q.visible = false; if (m.color && m.color.getHexString() === 'f6f6f0' && Math.abs(m.roughness - 0.8) < 1e-3 && !m.map) q.visible = false; });
  for (const c of g.userData.crowd) c.visible = false;
  const stands = [{ x: 0, z: 39.3, ry: PI, len: 118, rows: 20 }, { x: 0, z: -39.3, ry: 0, len: 118, rows: 22 }, { x: -59, z: 0, ry: PI / 2, len: 74, rows: 18 }, { x: 59, z: 0, ry: -PI / 2, len: 74, rows: 18 }];
  const CR = BP.crowdCards(T, crowdList(stands, K.rng(8601)), { modern: true }); CR.userData.keep = true; g.add(CR);
  const cx = -8, TF = makeTurf(T, { size: 124, res: 4096, seed: 86, stripe: 105 / 18, colA: '#3f6a1e', colB: '#4f7c26', macro: (x, px) => paintLines(x, px, cx), max: 16000, height: 0.08 });
  TF.group.position.set(cx, 0.014, 0); TF.group.traverse(q => { q.userData.keep = true; q.userData.noCheck = true; }); g.add(TF.group);
  // corner flags
  const k = makeKit(T, g), pole = new T.MeshStandardMaterial({ color: '#f2efe6', roughness: 0.5 }), flagM = new T.MeshStandardMaterial({ color: '#ffd23a', roughness: 0.7, side: T.DoubleSide }), FLAGS = [];
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { const p = k.group(sx * L2, 0, sz * 34, 0); const kk = makeKit(T, p); kk.cyl(0.02, 0.02, 1.55, pole, 0, 0.775, 0, { seg: 8 });
    const f = new T.Mesh(new T.PlaneGeometry(0.42, 0.3, 6, 1), flagM); f.position.set(0.21, 1.38, 0); f.userData.keep = true; f.userData.noCheck = true; f.castShadow = true; p.add(f); FLAGS.push(f); p.userData.keep = true; }
  const marks = MARKS(V); const U = g.userData; Object.assign(U, { marks, turf: TF, crowdCards: CR, cam: null, indoors: false, floorY: 0.02, skipTone: [CR, TF.blades], mirror: [],
    classes: { soil: TF.classes.soil, paper: TF.classes.paper } });
  const up0 = U.update; U.update = (t, s = {}) => { const q = s && s.crowd ? (typeof s.crowd === 'function' ? s.crowd(t) : s.crowd) : {}; if (U.cam) { TF.update(U.cam, g.position, t); CR.userData.update(t, U.cam.position, q); }
    for (const [i, f] of FLAGS.entries()) { const p = f.geometry.attributes.position; if (!f.userData.p0) f.userData.p0 = p.array.slice(); const p0 = f.userData.p0; for (let j = 0; j < p.count; j++) { const u = (p0[j * 3] + 0.21) / 0.42; p.setZ(j, Math.sin(u * 4 - t * 5 + i) * 0.05 * u); } p.needsUpdate = true; } };
  X.addSet(g.name, g); return g; }

// ================================================================ PROPS
export function ball(T) { const b = D.ball(T); b.traverse(q => { q.userData.noCheck = true; }); return b; }
export function spray(T) { const g = new T.Group(); g.name = 'spray'; const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d'); const r = K.rng(33);
  for (let i = 0; i < 46; i++) { const u = 10 + i * 22 + r() * 6; if (i % 2) continue; for (let j = 0; j < 14; j++) { x.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; x.beginPath(); x.arc(u + r() * 18, 32 + (r() - 0.5) * 20, 3 + r() * 7, 0, TAU); x.fill(); } }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const m = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 });
  const line = new T.Mesh(new T.PlaneGeometry(4.2, 0.2).rotateX(-PI / 2).rotateY(PI / 2), m); line.position.y = 0.03; g.add(line);
  const rc = document.createElement('canvas'); rc.width = rc.height = 256; const y = rc.getContext('2d'); for (let i = 0; i < 70; i++) { const a = r() * TAU; y.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; y.beginPath(); y.arc(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100, 5 + r() * 8, 0, TAU); y.fill(); }
  const rt = new T.CanvasTexture(rc); rt.colorSpace = T.SRGBColorSpace; const rm = new T.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, opacity: 0.9 }); const ring = new T.Mesh(new T.PlaneGeometry(0.6, 0.6).rotateX(-PI / 2), rm); ring.position.y = 0.031; g.add(ring);
  g.traverse(q => { q.userData.noCheck = true; q.userData.noFit = true; q.userData.inkClass = 'hidden'; q.castShadow = false; });
  g.userData.ring = ring; g.userData.set = (k = 1) => { m.opacity = 0.9 * clamp(k); rm.opacity = 0.9 * clamp(k); }; return g; }
export function cup(T) { const g = new T.Group(); g.name = 'cup'; const k = makeKit(T, g), sil = new T.MeshStandardMaterial({ color: '#d8dce4', roughness: 0.18, metalness: 0.9 }), dark = new T.MeshStandardMaterial({ color: '#1c1a24', roughness: 0.5 }), rib = new T.MeshStandardMaterial({ color: '#c8202a', roughness: 0.6 });
  k.box(0.7, 1.0, 0.7, dark, 0, 0.5, 0, { r: 0.02 }); k.cyl(0.16, 0.2, 0.12, dark, 0, 1.06, 0, { seg: 24 });
  const prof = [[0.0, 0], [0.13, 0], [0.13, 0.03], [0.05, 0.08], [0.04, 0.28], [0.07, 0.34], [0.2, 0.44], [0.25, 0.62], [0.24, 0.76], [0.26, 0.8], [0.0, 0.8]].map(([a, b]) => new T.Vector2(a, b));
  const body = new T.Mesh(new T.LatheGeometry(prof, 40), sil); body.position.y = 1.12; body.castShadow = true; g.add(body);
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(0.11, 0.022, 10, 24, PI * 1.3), sil); h.position.set(s * 0.26, 1.78, 0); h.rotation.z = s > 0 ? -PI * 0.65 : PI * 0.35; g.add(h); }
  for (const s of [-1, 1]) k.box(0.05, 0.36, 0.01, rib, s * 0.1, 1.6, 0.235, { r: 0, rot: [0, 0, s * 0.35] });
  return g; }

// ================================================================ CAST
export const KITS = {
  harbour: { base: '#c51f2a', trim: '#f4f0e6', shorts: '#f4f0e6', sock: '#c51f2a', band: '#f4f0e6', num: '#ffffff', stroke: '#6e0c14' },
  rovers: { base: '#4ea3dd', trim: '#16285a', shorts: '#16285a', sock: '#4ea3dd', band: '#16285a', num: '#16285a', stroke: '#e8f4ff' },
  keeper: { base: '#a7d42a', trim: '#17121c', shorts: '#17121c', sock: '#a7d42a', band: '#17121c', num: '#17121c', stroke: '#e8ffb0' },
  navy: { base: '#1d2c5e', trim: '#0f1430', shorts: '#1d2c5e', sock: '#1d2c5e', band: '#0f1430', num: '#ffffff', stroke: '#0f1430' },
  navyB: { base: '#b8c4d4', trim: '#44506a', shorts: '#44506a', sock: '#b8c4d4', band: '#44506a', num: '#44506a', stroke: '#f0f4fa' },
  ref: { base: '#f3d634', trim: '#17121c', shorts: '#17121c', sock: '#17121c', band: '#f3d634', cord: true } };
const HAIR = ['#2a1a12', '#7a4a2c', '#c8944a', '#1a1214', '#5a3420', '#e0c070', '#8a4a24', '#3a2416'], STY = ['side', 'bowl', 'side', 'bun', 'side', 'bowl', 'side', 'bob'];
export function kitSpec(team = 'harbour', i = 0, o = {}) { const kit = KITS[team] || KITS.harbour, h = HAIR[i % 8];
  return { bean: true, steam: false, tints: false, seed: 8600 + i * 7 + team.length * 31, hat: 'none', hair: h, hairStyle: STY[i % 8], brows: 'thick', browC: h, beard: i % 4 === 1 ? h : null, stubble: i % 4 === 2, wide: [1.0, 1.1, 0.96, 1.06][i % 4],
    costume: { base: kit.base, seed: 8600 + i }, sleeve: kit.base, sleeveR: 0.036, sleeveTo: 0.42, legC: '#a89098', shoe: '#17121c', handR: 1.9, kit, ...o }; }

// ================================================================ POSES (Qs for rugby.js act)
const yawV = (T, yaw) => new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
export function standQ2(T, p, face, o = {}) { return { p, dir: yawV(T, face), hy: 0.795, feet: [[0.02, 0, 0.14], [-0.02, 0, -0.14]], hands: o.hands || [[-0.02, -0.5, 0.06], [0.04, -0.49, 0.06]], headTilt: o.nod || 0, ...o.q }; }
export function wallQ(T, p, face, jump = 0, t = 0, o = {}) { const cr = es(0, 0.25, jump) * (1 - es(0.25, 0.4, jump)) + 0.8 * es(0.72, 0.8, jump) * (1 - es(0.8, 1, jump)), up = es(0.22, 0.42, jump) * (1 - es(0.55, 0.72, jump)), air = 0.45 * up;
  const sway = 0.01 * Math.sin(t * 3.1 + (o.ph || 0));
  return { p: p.clone().add(new T.Vector3(0, air, 0)), dir: yawV(T, face), hy: 0.795 - 0.14 * cr + sway, roll: 0.06 * cr - 0.04 * up, feet: [[0.02, 0.12 * up, 0.13], [-0.02, 0.12 * up, -0.13]],
    hands: [[0.16, -0.5 + 0.03 * cr, -0.16], [0.16, -0.52 + 0.03 * cr, 0.16]], headTilt: -0.05 * up + 0.08 * cr, elbow: 1 }; }
// lying on the side: body along `along` (world yaw the head points), front toward world yaw `face`. RB.act rolls the body toward dir, so dir = along.
export function lieQ(T, p, along, face, o = {}) { const prop = o.prop ?? 0.4, curl = o.curl ?? 0, upk = o.up ?? 0, d = yawV(T, along), f = yawV(T, face);
  const roll = lerp(1.42 - 0.18 * prop, 0.25, es(0, 1, upk)), hy = lerp(0.2 + 0.04 * prop, 0.42, es(0, 1, upk));
  return { p, dir: d, yaw: face, roll, hy, hx: lerp(-0.55, 0, upk), feet: [[lerp(-1.25 + 0.45 * curl, -0.15, upk), 0.07 + 0.1 * curl, 0.12], [lerp(-1.2 + 0.55 * curl, 0.05, upk), 0.08 + 0.08 * curl, -0.08]], knee: -1,
    hands: [{ h: [lerp(0.55, 0.3, upk), -0.12 - 0.12 * prop, 0.18] }, { h: [lerp(0.45, 0.35, upk), 0.1 + 0.05 * prop, 0.28] }], headRoll: -0.35 * (1 - upk), headTilt: 0.05, elbow: 1, ...o.q }; }
export function kickQ(T, p, dir, k, o = {}) { const d = dir.isVector3 ? dir : yawV(T, dir), back = es(0.1, 0.45, k) * (1 - es(0.45, 0.55, k)), thru = es(0.45, 0.62, k), settle = es(0.75, 1, k);
  const fx = lerp(lerp(0.0, -0.55, back), lerp(0.15, 0.75, thru), es(0.4, 0.5, k)) * (1 - 0.35 * settle), fy = 0.05 + 0.3 * back + lerp(0, 0.55, thru) * (1 - 0.8 * settle);
  return { p, dir: d, hy: 0.78 - 0.06 * es(0.35, 0.5, k), roll: -0.12 * back + 0.14 * thru * (1 - settle), feet: [[-0.1, 0, 0.2], [fx, fy, -0.02]], knee: 1,
    hands: [[-0.1, -0.2 + 0.25 * thru, 0.45], [0.12 + 0.2 * back, -0.32, -0.35]], headTilt: 0.12, elbow: -1 }; }
export function diveQ(T, p, side, k, o = {}) { const s = side.isVector3 ? side.clone().normalize() : yawV(T, side), go = es(0.05, 0.45, k), land = es(0.55, 1, k), air = 0.55 * Math.sin(PI * clamp(k / 0.75)) * (1 - land);
  return { p: p.clone().addScaledVector(s, 1.6 * go).add(new T.Vector3(0, air, 0)), dir: s, roll: lerp(0.15, 1.35, go), hy: lerp(0.72, 0.3, go), feet: [[-0.55 * go, -air + 0.1 * go, 0.12], [-0.6 * go, -air + 0.2 * go, -0.1]], knee: -1,
    hands: [[0.55 * go, lerp(-0.4, 0.35, go) + (o.hi || 0), 0.15], [0.62 * go, lerp(-0.4, 0.42, go) + (o.hi || 0), -0.1]], headRoll: 0.2 * go, elbow: 1 }; }
