// Ep 081 shots, beats 0-5 (0 to TB(6) = 36.04 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event
// is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and prop value is a pure function of t. Every act starts with
// reset() (talk, turn, rotations, RB face marks, props, shakos back on), so frames do not depend on render order. Every hold has a camera move
// AND people or props moving. Flat cast (rugby.js people so RB.act / run / tackle work on everyone), studio finish, castLight (the page).
// Sets, cast and props: prototypes/ricks-look/band1982.js (B82). TEST BUILD (skeleton): see the shot list below once filled.
// Registered EARLY on X.P081 for shots_b.js (read it there; build order is A then B):
//   { B82 (module), RB (rugby.js), sets { FIELD }, names { field: 'band82' },
//     cast { RUNNER (bears no. 26, the hero), THROW [4] (bears 5, 12, 33, 8), REDS [8] (red players; REDS[0] the kicker), TROMB (the trombonist),
//       BAND [22] (band members; BAND[i].userData.inst = their instrument prop or null), all },
//     props { BALL, SHAKOS [5] (loose flying shakos), INST [..] (every instrument), TBONE (the trombonist's trombone), LTB (a loose flying trombone) },
//     helpers { reset, fw (set-local -> world), dolly, arcC, camT, wt, O, put, lin, snap, E, hand, bandAt(i, tc) (where band member i is at
//       choreography time tc), dress (helmets on: runs after every act), stub(t0, t1) }, T { beat word times } }
import * as B82 from '../../prototypes/ricks-look/band1982.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const RB = await import('../../prototypes/ricks-look/rugby.js'); await RB.init(X);
const PA = (X.P081 = X.P081 || {}); PA.B82 = B82; PA.RB = RB;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 40 }; };
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 40, e = false) => { let k = lin(ta, tb, t); if (e) k = k * k * (3 - 2 * k); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const snap = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
let DT = 0; const setDT = (v) => { DT = v; };   // story-time offset: expression keys are in story time tc, faces run on shot time t
const E = (e) => (Array.isArray(e) ? (DT ? e.map(([a, x]) => [a - DT, x]) : e) : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0));

// ---------------------------------------------------------------- light: a low November afternoon sun (from +x +z, behind the usual camera)
const vn = (x, y, z) => V(x, y, z).normalize();
Object.assign(X.LOOK, {
  band82: { base: 'day', sky: ['#3f74c4', '#80aee4', '#dce6ee', '#fff2d8'], fog: ['#d8dce0', 110, 900], exp: 0.93, dir: vn(0.42, 0.52, 0.74), sun: [3.7, 3.1, 2.3], amb: [[0.52, 0.56, 0.74], [0.32, 0.29, 0.22]], haze: 0,
    cast: { tint: [1.0, 0.94, 0.85], amb: '#a49cc4', rim: '#ffe8b8', lit: [1.52, 1.36, 1.12], shade: [0.58, 0.52, 0.72], side: 0.27, form: 0.92 }, clouds: 'day', dust: 0.25, mist: '#ffffff' } });
X.makeEnv && X.makeEnv();

// ---------------------------------------------------------------- the set (registered first, so B can build on it)
const FIELD = X.SETS.band82 || X.addSet('band82', await B82.stadium(X));
FIELD.userData.cam = cam;
const fw = (x, y, z) => wp(FIELD, V(x, y, z)), FM = FIELD.userData.marks;
PA.sets = { FIELD }; PA.names = { field: 'band82' };

// ---------------------------------------------------------------- cast
const P = (spec, name, o = {}) => { const c = RB.person({ rich: X.RICH, ...spec }, { num: o.num, prop: name }); c.qaName = name; return c; };
const RUNNER = B82.dressPlayer(X, P(B82.playerSpec82('bears', 0, { seed: 8226, wide: 1.2 }), 'runner', { num: 26 }), 'bears');
const THROW = [5, 12, 33, 8].map((n, i) => B82.dressPlayer(X, P(B82.playerSpec82('bears', i + 1), 'throw' + i, { num: n }), 'bears'));
const REDS = [44, 9, 71, 52, 21, 30, 17, 60].map((n, i) => B82.dressPlayer(X, P(B82.playerSpec82('reds', i), 'red' + i, { num: n }), 'reds'));
const TROMB = B82.dressBand(THREE, P(B82.bandSpec(0, { seed: 8111, wide: 0.96, glasses: false, brows: 'thick' }), 'trombonist'));
const NBAND = 22, BAND = Array.from({ length: NBAND }, (_, i) => B82.dressBand(THREE, P(B82.bandSpec(i + 1), 'band' + i)));
const PLAYERS = [RUNNER, ...THROW, ...REDS], ALL = [RUNNER, ...THROW, ...REDS, TROMB, ...BAND];
PA.cast = { RUNNER, THROW, REDS, TROMB, BAND, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const BALL = P_(await B82.football82(X));
const KINDS = ['trombone', 'trumpet', 'tuba', 'trombone', 'trumpet', 'bassdrum', 'trombone', 'trumpet', 'tuba', 'trumpet', 'trombone', 'bassdrum', 'trumpet', 'trombone', 'tuba', 'trumpet', 'trombone', 'trumpet', 'bassdrum', 'trombone', 'trumpet', 'tuba'];
const INST = BAND.map((c, i) => { const p = P_(B82.instrument(THREE, KINDS[i % KINDS.length])); c.userData.inst = p; return p; });
const TBONE = P_(B82.instrument(THREE, 'trombone')); TROMB.userData.inst = TBONE;
const LTB = P_(B82.instrument(THREE, 'trombone'));
const SHAKOS = [0, 1, 2, 3, 4].map(() => P_(B82.shako(THREE)));
const MYPROPS = [BALL, ...INST, TBONE, LTB, ...SHAKOS];
PA.props = { BALL, SHAKOS, INST, TBONE, LTB };
X.INSIDE = X.INSIDE || [];

// every act starts from a clean cast: no talk, no turn, no leftover rotations, face marks off, shakos on, props at rest
const reset = () => { RB.clean(); for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); if (c.userData.shako) c.userData.shako.visible = true; }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } BALL.userData.glow(0); };
const dress = () => { for (const c of PLAYERS) B82.wearHelmet(c); };
X.afterAct = [...(X.afterAct || []), dress];
// sticky face2cam turns a person's back to the camera in one frame once the camera is over ~126 deg round (and drops the profile
// turn from sin(d) to 0). Replace it on this cast with a continuous one: the turn-to-camera and the profile fade out between 95 and 120 deg.
for (const c of ALL) { const own0 = c.face2cam.bind(c); c.face2cam = (cm, k = 0.8) => { const r = c.root, P = r.getWorldPosition(new THREE.Vector3()), own = r.rotation.y, to = Math.atan2(cm.position.x - P.x, cm.position.z - P.z);
  const d = Math.atan2(Math.sin(own - to), Math.cos(own - to)), a = Math.abs(d), w = 1 - clamp((a - 1.66) / 0.43), w2 = w * w * (3 - 2 * w), kk = k * w2;
  if (c.turn == null) c.turn = Math.sin(d) * w2; r.rotation.y = own - d * kk; own0(cm, 0); return r.rotation.y; }; }
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
// stand / play: Q from RB.standQ, the instrument placed from the body, then the hands on its grips
// RB.mixQ takes B's facing as soon as k > 0: turn the facing over the blend too (no yaw snap when a run eases into a stand)
const MQ = (A, B, k) => { const R = RB.mixQ(A, B, k); if (k > 0 && k < 1 && A.dir && B.dir && A.dir.isVector3 && B.dir.isVector3) { const a = Math.atan2(A.dir.x, A.dir.z), b = Math.atan2(B.dir.x, B.dir.z); let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const g = a + d * k; R.dir = new THREE.Vector3(Math.sin(g), 0, Math.cos(g)); } return R; };
// flat people flip when the camera is right behind them: fade the turn-to-camera out as the camera goes round behind
const k2c = (Q) => { const d = Q.dir && Q.dir.isVector3 ? Q.dir : null; if (!d) return 0.86; const v = new THREE.Vector3(cam.position.x - Q.p.x, 0, cam.position.z - Q.p.z); if (v.lengthSq() < 1e-6) return 0.86; v.normalize(); const dot = (d.x * v.x + d.z * v.z) / (Math.hypot(d.x, d.z) || 1); return 0.86 * clamp((dot + 0.6) / 0.6); };
const play = (c, Q, ex, t, o = {}) => { if (o.k2cam === undefined) o = { ...o, k2cam: k2c(Q) }; RB.act(c, Q, E(ex), t, o); const inst = c.userData.inst; if (!inst || o.noInst) return c;
  const g = B82.hold(THREE, c, inst, { play: o.play ?? 0.5 + 0.5 * Math.sin(t * 5 + (o.ph || 0)), p: o.ip, r: o.ir }); RB.act(c, { ...Q, hands: [g.L, g.R] }, E(ex), t, o); B82.hold(THREE, c, inst, { play: o.play ?? 0.5 + 0.5 * Math.sin(t * 5 + (o.ph || 0)), p: o.ip, r: o.ir }); return c; };

// ================================================================ words
const T_RUNNING = wt(0, 'running', 0.28), T_THIS = wt(0, 'This', 0.62), T_IN = TB(1) - 0.04, T_PLAYED = wt(1, 'played', 0.42), T_SINGLE = wt(1, 'single', 0.88), T_ONE1 = wt(1, 'One', 0.72);
const T_FOUR2 = wt(2, 'Four', 0.0), T_THE2 = wt(2, 'The', 0.2), T_KICKED = wt(2, 'kicked', 0.3), T_OTHER = wt(2, 'The', 0.42, 2), T_PLAY2 = wt(2, 'play', 0.6), T_TO2 = wt(2, 'to', 0.68);
const T_SO = TB(3) - 0.04, T_SIDE = wt(3, 'sideways', 0.11), T_AGAIN = wt(3, 'again', 0.25), T_AGAIN2 = wt(3, 'again', 0.32, 2), T_ANYONE = wt(3, 'anyone', 0.43), T_TACKLED = wt(3, 'tackled', 0.5), T_ALLOWED = wt(3, 'allowed', 0.67), T_NEVER = wt(3, 'never', 0.84), T_FORWARD = wt(3, 'forward', 0.9);
const T_AFTER = TB(4) - 0.04, T_FOUR4 = wt(4, 'four', 0.06), T_MARCHING = wt(4, 'marching', 0.33), T_THOUGHT = wt(4, 'thought', 0.45), T_OVER = wt(4, 'over', 0.62), T_AND4 = wt(4, 'and', 0.73), T_POURED = wt(4, 'poured', 0.76);
const T_BUT = TB(5) - 0.04, T_ALIVE = wt(5, 'alive', 0.14), T_WAIT = wt(5, 'Wait', 0.22), T_ONE5 = wt(5, 'One', 0.44), T_THROW5 = wt(5, 'throw', 0.5), T_RUNNERW = wt(5, 'runner', 0.57), T_THROUGH = wt(5, 'through', 0.66), T_AND5 = wt(5, 'and', 0.78, 2), T_FLAT = wt(5, 'flattened', 0.8);
const END = TB(6) - 0.04;
const BOARD0 = { reds: 20, bears: 19, clock: '0:04', qtr: 4 }, BOARD00 = { ...BOARD0, clock: '0:00' };
const PX = V(1, 0, 0), NX = V(-1, 0, 0), PZ = V(0, 0, 1), NZ = V(0, 0, -1);
const d3 = (x, z) => V(x, 0, z).normalize();
const es = ease, bob = (t, ph = 0, a = 0.02) => a * Math.sin(t * 7 + ph);

// ---------------------------------------------------------------- chips: the script's 1982 comes from the page; the throws count here
const chips = [[T_SIDE, T_SIDE + 0.95, 'THROW *1*'], [T_AGAIN, T_AGAIN + 0.72, 'THROW *2*'], [T_ANYONE, T_ANYONE + 0.9, 'THROW *3*'], [T_FOUR4, T_FOUR4 + 1.0, 'THROW *4*'], [T_THROW5, T_THROW5 + 1.0, 'THROW *5*']];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of chips) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.12) * clamp((b - t) / 0.15)]; return prev ? prev(t) : null; }; }
// the hook label stays up over the first two shots, then the scoreboard's clock takes over
X.hookLabel = (t) => ({ html: '<b>4</b> SECONDS LEFT', show: t < T_THIS - 0.02, scale: 0.7 + 0.3 * clamp(t / 0.18) });

// ---------------------------------------------------------------- the rule graphic (overlay, anchored to world points): arrows + words
const RULE = { on: 0, side: null, fwd: null };   // side / fwd: [from, to] world points this frame, k 0..1
const arrow2d = (ctx, a, b, col, k, w = 26) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) * k, an = Math.atan2(dy, dx); ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(an); ctx.lineJoin = 'round';
  const hd = Math.min(70, L * 0.45), sh = Math.max(0, L - hd); ctx.beginPath(); ctx.moveTo(0, -w / 2); ctx.lineTo(sh, -w / 2); ctx.lineTo(sh, -w * 1.5); ctx.lineTo(L, 0); ctx.lineTo(sh, w * 1.5); ctx.lineTo(sh, w / 2); ctx.lineTo(0, w / 2); ctx.closePath();
  ctx.lineWidth = 16; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
const word2d = (ctx, s, x, y, col, k, ic) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 76px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 150; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -58, w, 116, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-w / 2 + 62, 0, 38, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath();
  if (ic === 'ok') { ctx.moveTo(-w / 2 + 44, 2); ctx.lineTo(-w / 2 + 58, 18); ctx.lineTo(-w / 2 + 82, -14); } else { ctx.moveTo(-w / 2 + 48, -14); ctx.lineTo(-w / 2 + 76, 14); ctx.moveTo(-w / 2 + 76, -14); ctx.lineTo(-w / 2 + 48, 14); } ctx.stroke();
  ctx.fillStyle = '#17121c'; ctx.fillText(s, 38, 4); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); if (!RULE.side && !RULE.fwd) return; const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H]; };
  if (RULE.side) { const [a, b, k] = RULE.side, A = pr(a), Bp = pr(b); arrow2d(ctx, A, Bp, '#35c24a', k); word2d(ctx, 'SIDEWAYS OK', X.W / 2, 560, '#2aa63c', k * 1.2, 'ok'); }
  if (RULE.fwd) { const [a, b, k] = RULE.fwd, A = pr(a), Bp = pr(b); arrow2d(ctx, A, Bp, '#ff4636', k); word2d(ctx, 'FORWARD NO', X.W / 2, 1520, '#e0261c', k * 1.2, 'no'); } }; }

// ---------------------------------------------------------------- poses shared by every shot
const runStop = (p, dir, dist, k, o = {}) => MQ(RB.runQ(p, dir, dist, o), RB.standQ(p, dir, o.stand || {}), k);
const kickQ = (p, d, k) => { const K = [[0, 0.05, 0], [0.3, -0.05, 0], [0.41, -0.55, 0.42], [0.5, 0.44, 0.1], [0.6, 0.72, 0.72], [0.68, 0.66, 1.12], [0.82, 0.66, 1.1], [0.95, 0.4, 0.0], [1, 0.4, 0]]; let i = 0; while (i < K.length - 2 && k > K[i + 1][0]) i++;
  const q = es(K[i][0], K[i + 1][0], k), foot = [lerp(K[i][1], K[i + 1][1], q), lerp(K[i][2], K[i + 1][2], q), 0.07], back = es(0.28, 0.41, k), th = es(0.44, 0.64, k) * (1 - es(0.84, 1, k));
  return { p, dir: d, hx: 0.05 * back, hy: 0.785, roll: lerp(0.1, -0.2, back) - 0.12 * th, knee: 1, headRoll: -0.1 + 0.1 * th, feet: [[0.02, 0, -0.06], foot], hands: [{ b: [-0.44, 0.1 + 0.2 * th, 0.1] }, { b: [0.44, 0.02 - 0.1 * th, 0.1] }] }; };
// knocked flat: from standing at p (facing `toward`, where the hit comes from) to on the back `away` from it. k 0..1 over ~0.7 s
const flatQ = (p, toward, k, t, o = {}) => { const d = toward.clone().setY(0).normalize(), f = es(0, 0.55, k), up = Math.sin(PI * clamp(k / 0.7)) * 0.16 * (1 - clamp(k)), back = -0.9 * f, at = o.fall ? p.clone().addScaledVector(o.fall.clone().setY(0).normalize(), -back) : p.clone().addScaledVector(d, back), squirm = k >= 1 ? 0.03 * Math.sin(t * 5) : 0;
  const FA = { p: at, dir: d, roll: lerp(0.0, -1.3, f) + squirm, hy: lerp(0.78, 0.175, f * f) + up, headRoll: -0.12 - 0.12 * f, knee: 1, elbow: 1, feet: [{ h: [0.2, -0.74 + 0.03 * squirm, 0.05] }, { h: [0.36, -0.52, -0.05] }], hands: o.hands || [{ b: [-0.42, 0.42 + 0.05 * Math.sin(t * 9), 0.1] }, { b: [0.42, 0.36 - 0.05 * Math.sin(t * 9), 0.1] }] };
  return MQ(o.from || RB.standQ(p, d), FA, es(0, o.blend || 0.12, k)); };
// a celebrating / waiting band member at a spot (plays, or instrument raised), marking time
const MARK = (t, ph, a = 0.07) => { const s = Math.sin(t * 6.4 + ph); return [[0.02, Math.max(0, s) * a, 0.06], [-0.02, Math.max(0, -s) * a, -0.06]]; };
const CARRY = { trombone: { ip: [0.18, 1.32, 0.24], ir: [-1.25, 0.15, 0] }, trumpet: { ip: [0.18, 1.26, 0.26], ir: [-0.9, 0.1, 0] }, tuba: {}, bassdrum: {} };
const RAISE = { trombone: { ip: [0.26, 1.78, 0.14], ir: [-1.35, 0.1, 0.05] }, trumpet: { ip: [0.28, 1.86, 0.14], ir: [-1.2, 0.1, 0] }, tuba: { ip: [0.02, 1.12, 0.3], ir: [0, 0, 0.25] }, bassdrum: {} };
const LA = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const HP = (c, o) => ({ ip: (o && o.ip) || c.userData.inst.userData.hold.p, ir: (o && o.ir) || c.userData.inst.userData.hold.r });   // instrument placement, hold default filled in
const GM = (c, a, b, k) => { const A = HP(c, a), B = HP(c, b); return { ip: LA(A.ip, B.ip, k), ir: LA(A.ir, B.ir, k) }; };   // eased blend of two placements
const PL = (t, ph, w) => lerp(0.5 + 0.5 * Math.sin(t * 5 + ph), 0.5 + 0.5 * Math.sin(t * 11 + ph), w);   // playing: steady -> celebrating
const upW = (i, tc) => { const f = (((i + tc * 0.7) % 3) + 3) % 3; return es(0, 0.2, f) * (1 - es(0.8, 1, f)); };   // instrument up one beat in three, eased
const TD = V(-0.77, 0, 0.64).normalize();   // the trombonist waiting in the end zone: towards the runner's side, opened to the cameras
const MIDP = { ip: [0.3, 1.02, 0.24], ir: [-0.2, 0.3, 0.2] }, SEEP = { ip: [0.36, 1.42, 0.16], ir: [-1.4, 0.05, 0.12] };
const toCam = (p) => { const d = V(cam.position.x - p.x, 0, cam.position.z - p.z); return d.lengthSq() < 1e-6 ? PZ.clone() : d.normalize(); };   // face the camera (the flat cast flips when seen from behind)
const kindOf = (c) => (c.userData.inst ? c.userData.inst.userData.kind : null);

// trapezoid ease 0..1: speed up over a, steady, slow down over b (continuous position and speed)
const trap = (u, a, b) => { u = clamp(u); const m = 1 - a / 2 - b / 2; return (u < a ? u * u / (2 * a) : u > 1 - b ? m - (1 - u) * (1 - u) / (2 * b) : u - a / 2) / m; };
// ---------------------------------------------------------------- the band: home block on the -z track, spots on the field, a run between
const HOMEX = (c, n) => 31.5 + c * (13 / (n - 1)), HOMEZ = [-30.6, -29.6, -28.6, -27.6];
const SPOTS = [
  [[34, -12.2], [37.5, -11.6], [41, -12.4], [44.5, -11.8], [46.7, -12.6], [51.5, -11.7]],
  [[35.5, -7.6], [39, -7.2], [42.5, -7.8], [46, -7.3], [50.0, -7.6], [53, -7.1]],
  [[36, -4.4], [40.2, -2.55], [41.3, -0.7], [45.5, -4.6], [51.5, -6.0], [53.4, -3.6]],
  [[33.5, 3.6], [37, 4.1], [40.5, 3.5], [44, 4.2]] ];
const BROW = [], BI = []; { let i = 0; SPOTS.forEach((row, r) => row.forEach((s, c) => { BROW[i] = { r, c, n: row.length + (r === 3 ? 1 : 0), spot: s }; i++; })); }
BROW.forEach((b) => { b.home = [HOMEX(b.c, b.n), HOMEZ[b.r]]; b.ts = [27.75, 27.6, 27.45, 27.3][b.r] + b.c * 0.035; const D = Math.hypot(b.spot[0] - b.home[0], b.spot[1] - b.home[1]); b.dur = D / 7.0; b.te = b.ts + b.dur; b.D = D; });
const BL = 13, BR = 14, TOSS = [9, 10];   // the burst pair (spots 40.2,-2.95 and 41.3,-0.25) and two hat tossers
// the trombonist: front row right end; runs on, stops for his line, jogs to the end zone
const TH = [44.5, -27.6], TMID = [47.75, -9.6], TEND = [50.0, -1.6], T_TS = 27.3, T_TM = 29.95, T_T2 = 31.66, T_TE = 32.85;
// the ball carrier's line and the last run
const RUNZ = -1.6, rx = (tc) => 30.5 + 8 * (tc - 32.27), T_HIT = 33.55, T_FLAT0 = 34.62, XB = rx(T_HIT), XF = rx(T_FLAT0);
const runnerX = (tc) => { if (tc <= T_FLAT0) return rx(tc); const u = Math.min(0.43, tc - T_FLAT0); return XF + 8 * u - 9.3 * u * u; };

function bandMember(i, tc, t, o = {}) { const c = BAND[i], b = BROW[i], kind = kindOf(c), H = fw(b.home[0], 0, b.home[1]), Sp = fw(b.spot[0], 0, b.spot[1]), ph = i * 1.7;
  const ex = o.ex || (tc < 25.9 ? [[-9, ['happy', 'focus', 'grin'][i % 3]]] : tc < 33.6 ? [[-9, ['laugh', 'grin', 'happy'][i % 3]]] : [[-9, ['shock', 'surprised', 'panic'][i % 3]]]);
  if (i === BL || i === BR) { if (tc >= T_HIT - 0.02) return burstMember(i, tc, t); }
  if (tc < b.ts) { // at home: playing and marking time until 'thought', then instruments up
    const cheer = es(T_THOUGHT + 0.05 * b.c, T_THOUGHT + 0.3 + 0.05 * b.c, tc), Q = RB.standQ(H, PZ, { feet: MARK(t, ph, 0.07 * (1 - cheer)), hy: 0.795 + bob(t, ph, 0.012) + 0.04 * cheer * Math.max(0, Math.sin(t * 8 + ph)) });
    return play(c, Q, ex, t, { ph, turn: 0, play: PL(t, ph, cheer), ...GM(c, null, RAISE[kind], cheer) }); }
  const dir = Sp.clone().sub(H), D = dir.length(); dir.normalize();
  if (tc < b.te) { const u = (tc - b.ts) / b.dur, s = D * trap(u, 0.12, 0.12), p = H.clone().addScaledVector(dir, s);
    const st = 1 - es(0, 0.1, u), sp = es(0.86, 1, u), Cr = CARRY[kind] || {};
    let Q = RB.runQ(p, dir, s, { ph: i * 0.13, lean: 0.18 }); if (st > 0) Q = MQ(Q, RB.standQ(p, dir), st); if (sp > 0) Q = MQ(Q, RB.standQ(p, toCam(Sp)), sp);
    const uE = upW(i, b.te), G = GM(c, GM(c, RAISE[kind], Cr, 1 - st), GM(c, null, RAISE[kind], uE), sp);
    return play(c, Q, [[-9, 'laugh']], t, { ph, turn: 0, play: lerp(lerp(0.2, PL(t, ph, 1), st), PL(t, ph, uE), sp), ...G }); }
  // at the spot: celebrating (instrument up or playing), hat tossers throw their shakos up
  const uw = upW(i, tc), Q = RB.standQ(Sp, toCam(Sp), { feet: MARK(t, ph, 0.05), hy: 0.795 + 0.03 * Math.max(0, Math.sin(t * 8 + ph)) });
  if (TOSS.includes(i)) { const j = TOSS.indexOf(i), t0 = 33.95 + 0.15 * j, k = tc - t0; if (k > -0.35 && k < 0.5) { const arm = es(-0.35, -0.05, k) * (1 - es(0.15, 0.45, k)); Q.hands = [null, { b: [0.32, 0.55 * arm + 0.05, 0.1] }]; }
    if (k > 0 && k < 1.4) { const q = k / 1.4; c.userData.shako.visible = false; put(SHAKOS[3 + j], Sp.clone().add(V(0.25 * Math.sin(q * 3), 2.0 + 5.6 * q - 5.6 * q * q, 0)), [q * 10 * (j ? 1 : -1), q * 4, q * 2], 1); } }
  return play(c, Q, ex, t, { ph, turn: 0, play: PL(t, ph, uw), ...GM(c, null, RAISE[kind], uw) }); }
// the two the runner splits: knocked left and right, hats and instruments flying
// props knocked loose start from exactly where they were worn / held this frame (position, turn and scale), then fly
const grab = (o) => { o.updateMatrixWorld(true); return { p: o.getWorldPosition(new THREE.Vector3()), q: o.getWorldQuaternion(new THREE.Quaternion()), s: o.getWorldScale(new THREE.Vector3()) }; };
const flyFrom = (o, S, dp, spin, ks, minY) => { o.visible = true; o.position.copy(S.p).add(dp); if (o.position.y < minY) o.position.y = minY; o.quaternion.copy(S.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...spin))); o.scale.copy(S.s).lerp(new THREE.Vector3(1, 1, 1), ks); o.updateMatrixWorld(true); };
const letGo = (gL, gR, e, t) => [{ mix: [gL, { b: [-0.42, 0.42 + 0.05 * Math.sin(t * 9), 0.1] }, e] }, { mix: [gR, { b: [0.42, 0.36 - 0.05 * Math.sin(t * 9), 0.1] }, e] }];
function burstMember(i, tc, t) { const c = BAND[i], b = BROW[i], Sp = fw(b.spot[0], 0, b.spot[1]), k = (tc - T_HIT) / 0.75, away = i === BL ? d3(0.4, -1) : d3(0.5, 1), ph = i * 1.7;
  // this frame's pre-hit pose first (standing at the spot, playing): where the hands, hat and instrument start from
  bandMember(i, T_HIT - 0.03, t); const inst = c.userData.inst, S0 = c.userData.shako ? grab(c.userData.shako) : null, I0 = inst ? grab(inst) : null, gL = hand(c, 'l'), gR = hand(c, 'r'), e = es(0, 0.35, k);
  const Qs = RB.standQ(Sp, toCam(Sp), { feet: MARK(t, ph, 0.05), hy: 0.795 + 0.03 * Math.max(0, Math.sin(t * 8 + ph)) });
  const Q = flatQ(Sp, toCam(Sp), clamp(k), t, { from: Qs, blend: 0.35, fall: away }); if (e < 1) Q.hands = letGo(gL, gR, e, t);   // keeps facing us: only the fall goes away from the runner
  RB.act(c, Q, E([[-9, 'shock'], [T_HIT + 0.35, 'pain']]), t, { turn: 0.2 * e, k2cam: k2c(Q) });
  if (c.userData.shako) c.userData.shako.visible = false; const q = clamp((tc - T_HIT) / 1.25), sg = i === BL ? 1 : -1;
  if (S0) flyFrom(SHAKOS[i === BL ? 0 : 1], S0, away.clone().multiplyScalar(2.2 * q).add(V(0.6 * q, 3.2 * q - 3.15 * q * q, 0)), [q * 9 * sg, q * 3, q * 5], es(0, 0.25, q), 0.06);
  if (I0) { const q2 = clamp((tc - T_HIT) / 0.95); flyFrom(inst, I0, away.clone().multiplyScalar(2.6 * q2).add(V(-0.8 * q2, 2.4 * q2 - 2.2 * q2 * q2, 0)), [q2 * 7, -q2 * 4 * sg, q2 * 3], 0, 0.1); }
  return c; }
// the trombonist at story time tc
function trombonist(tc, t, o = {}) { const c = TROMB, H = fw(TH[0], 0, TH[1]), M = fw(TMID[0], 0, TMID[1]), Ep = fw(TEND[0], 0, TEND[1]);
  if (tc < T_TS) { const cheer = es(T_THOUGHT, T_THOUGHT + 0.3, tc), Q = RB.standQ(H, PZ, { feet: MARK(t, 0.4, 0.07 * (1 - cheer)), hy: 0.795 + 0.03 * cheer * Math.max(0, Math.sin(t * 8)) });
    return play(c, Q, tc < T_THOUGHT ? [[-9, 'focus'], [25.5, 'happy']] : [[-9, 'grin'], [T_OVER, 'laugh']], t, { ph: 0.4, turn: 0, play: PL(t, 0.4, cheer), ...GM(c, null, RAISE.trombone, cheer) }); }
  const leg = (A, B, t0, t1, tc, ex, lean, S0, S1, p0, p1, tu1, dE = PZ) => { const dir = B.clone().sub(A), D = dir.length(); dir.normalize(); const u = clamp((tc - t0) / (t1 - t0)), s = D * trap(u, 0.12, 0.15), p = A.clone().addScaledVector(dir, Math.min(D, s));
    let Q = RB.runQ(p, dir, s, { ph: 0.3, lean }); const st = 1 - es(0, 0.1, u), sp = es(0.82, 1, u); if (st > 0) Q = MQ(Q, RB.standQ(p, dir), st); if (sp > 0) Q = MQ(Q, RB.standQ(p, dE), sp); return play(c, Q, ex, t, { turn: tu1 * sp, play: lerp(lerp(0.2, p0, st), p1, sp), ...GM(c, GM(c, S0, CARRY.trombone, 1 - st), S1, sp) }); };
  if (tc < T_TM) return leg(H, M, T_TS, T_TM, tc, [[-9, 'laugh']], 0.18, RAISE.trombone, MIDP, PL(t, 0.4, 1), 0.15, 0.5);
  if (tc < T_T2) { // stops; looks round; turns to us: "Wait, who's got the ball?"
    c.setTalk(X.talk('trombonist')); const Q = RB.standQ(M, PZ, { hy: 0.795 + 0.01 * Math.sin(t * 5), headRoll: 0.08 * Math.sin(t * 3) });
    return play(c, Q, [[-9, 'happy'], [29.7, 'sceptical'], [T_WAIT - 0.02, 'worried'], [30.75, 'realise'], [31.2, 'panic']], t, { ...MIDP, play: 0.15, turn: lerp(0.5, 0, es(29.8, 30.15, tc)) }); }
  if (tc < T_TE) return leg(M, Ep, T_T2, T_TE, tc, [[-9, 'worried']], 0.14, MIDP, MIDP, 0.15, 0.1, 0, TD);
  // live (not the hook replay): he flinches half a step back from the runner's line (34.0-34.4), so the runner stays on the camera side of him through the hit
  const Ew = (o.live ?? true) ? Ep.clone().add(V(0, 0, -0.3 * es(34.0, 34.4, tc))) : Ep;
  if (tc < T_FLAT0) { // waiting in the end zone; sees the runner coming: trombone up by his face
    const sees = es(33.9, 34.2, tc), Q = RB.standQ(Ew, TD, { hy: 0.795 + 0.008 * Math.sin(t * 5) - 0.03 * sees, headRoll: 0.05 * Math.sin(t * 2) + 0.08 * sees });
    return play(c, Q, [[-9, 'sceptical'], [33.3, 'worried'], [33.95, 'surprised'], [34.2, 'shock']], t, { ...GM(c, MIDP, SEEP, sees), play: 0.1 + 0.3 * sees * (0.5 + 0.5 * Math.sin(t * 13)), turn: 0.15 * sees, k2cam: 0.86 }); }
  // flattened: from this frame's pre-hit pose (trombone up by his face), knocked back and away from the runner's line over ~0.25 s
  const k = (tc - T_FLAT0) / 0.7, e = es(0, 0.35, k), FALL = V(0.7, 0, -0.7);
  const Qw = RB.standQ(Ew, TD, { hy: 0.765 + 0.008 * Math.sin(t * 5), headRoll: 0.05 * Math.sin(t * 2) + 0.08 });
  play(c, Qw, 'shock', t, { ...SEEP, play: 0.1 + 0.3 * (0.5 + 0.5 * Math.sin(t * 13)), turn: 0.15, k2cam: 0.86 }); const gL = hand(c, 'l'), gR = hand(c, 'r'), S0 = grab(c.userData.shako), I0 = grab(TBONE);
  const Q = flatQ(Ew, TD, clamp(k), t, { from: Qw, blend: 0.35, fall: FALL }); if (e < 1) Q.hands = letGo(gL, gR, e, t);
  RB.act(c, Q, E([[-9, 'shock'], [T_FLAT0 + 0.3, 'pain'], [35.3, 'sad']]), t, { turn: lerp(0.15, 0.2, e), k2cam: 0.86 }); c.userData.shako.visible = false;
  const q = clamp((tc - T_FLAT0) / 1.1); flyFrom(SHAKOS[2], S0, V(1.6 * q, 2.6 * q - 3.4 * q * q, 0.3 * q), [q * 8, q * 2, q * 6], es(0, 0.25, q), 0.06);
  const q2 = clamp((tc - T_FLAT0) / 0.9); flyFrom(TBONE, I0, V(1.9 * q2, 2.2 * q2 - 3.45 * q2 * q2, -0.6 * q2), [q2 * 6, q2 * 2, q2 * 3], 0, 0.12);
  if (tc - T_FLAT0 < 0.35) X.touch(c, RUNNER); return c; }
// the runner's last run at story time tc (>= 32.27: he has the ball once it reaches him)
function runner(tc, t, o = {}) { const x = runnerX(tc), p = fw(x, 0, RUNZ + ((o.live ?? true) ? 0.4 * es(34.0, 34.45, tc) : 0) + 1.5 * es(T_FLAT0, 35.05, tc)), dist = x - 20, got = tc >= 32.6;
  const ex = [[-9, 'focus'], [32.6, 'angry'], [T_FLAT0 + 0.4, 'surprised'], [35.3, 'laugh']];
  if (tc < 35.05) { let Q = RB.runQ(p, PX, dist, { lean: tc > T_FLAT0 ? 0.26 - 0.3 * es(T_FLAT0, 35.0, tc) : 0.26 }); const burst = Math.exp(-Math.pow((tc - T_HIT) / 0.12, 2)) * 0.18; Q.roll += burst;
    if (got) { const r2 = es(32.6, 32.85, tc); Q.hands = [{ mix: [[0.5, 0.1, 0.14], Q.hands[0], r2] }, { mix: [[0.48, -0.04, 0.18], [0.16, -0.25, 0.13], r2] }]; } else { const r = es(32.15, 32.45, tc); if (r > 0) Q.hands = [{ mix: [Q.hands[0], [0.5, 0.1, 0.14], r] }, { mix: [Q.hands[1], [0.48, -0.04, 0.18], r] }]; }
    const sp = es(34.75, 35.05, tc); if (sp > 0) Q = MQ(Q, RB.standQ(p, PZ, { hands: [[0.16, -0.25, 0.13], [0.16, -0.25, 0.13]] }), sp);
    RB.act(RUNNER, Q, E(ex), t); if (got) RB.carry(BALL, RUNNER, 'r', PX); return RUNNER; }
  // stops over the trombonist, the ball up in both hands, jumping
  const k = es(35.05, 35.4, tc), hop = 0.24 * Math.max(0, Math.sin((tc - 35.2) * 9)) * k, S = RB.standQ(p, PZ, { hands: [[0.16, -0.25, 0.13], [0.16, -0.25, 0.13]] });
  const U = { p, dir: PZ, hy: 0.795, lift: hop, feet: [[0.03, hop * 0.5, 0.13], [-0.03, hop * 0.5, -0.13]], hands: [{ b: [-0.14, 0.62, 0.12] }, { b: [0.14, 0.62, 0.12] }], headRoll: 0.06 * Math.sin(t * 4) };
  RB.act(RUNNER, MQ(S, U, k), E(ex), t); const a = hand(RUNNER, 'l').add(hand(RUNNER, 'r')).multiplyScalar(0.5); BALL.visible = true; BALL.position.copy(a.add(V(0, 0.05, 0))); BALL.rotation.set(0, 0, 0.3); BALL.updateMatrixWorld(true); return RUNNER; }
// the last throw: T3 pitches to the runner on 'throw' and is hit by the kicker
const P5 = fw(31.1, 0, -4.6), K5 = (tc) => (tc - 31.86) / 1.4;   // k = 0 (run -> tackle) falls on the A5c cut
function lastThrow(tc, t) { const k = K5(tc);
  if (k < 0) { const x = 31.1 - 1.9 + 3.8 * (tc - 31.86); RB.run(THROW[3], fw(x, 0, -4.6), PX, x, 'focus', t, { ball: BALL }); RB.run(REDS[0], fw(31.1 + 2.4 - 3.8 * (tc - 31.86), 0, -4.6), NX, 40 - tc * 3.8, 'angry', t); return; }
  RB.tackle(THROW[3], REDS[0], P5, PX, Math.min(1, k), t, { ball: tc < T_THROW5 ? BALL : null, exprA: tc < T_THROW5 ? 'focus' : k < 0.86 ? 'shock' : 'pain' });
  if (tc >= T_THROW5 && tc < 32.6) { const a = hand(THROW[3], 'r'), b0 = hand(RUNNER, 'l').add(hand(RUNNER, 'r')).multiplyScalar(0.5); RB.flyBall(BALL, a, b0, (tc - T_THROW5) / (32.6 - T_THROW5), { arc: 0.5, spiral: true }); } }
// everybody at story time tc (climax, 31.8 .. 37.5): band, trombonist, runner, the last throw, reds who ran on
function climax(tc, t, o = {}) { setDT(tc - t); for (let i = 0; i < NBAND; i++) if (!o.only || o.only.includes(i)) bandMember(i, tc, t); trombonist(tc, t, { live: !o.noThrow }); if (tc >= 31.8) runner(tc, t, { live: !o.noThrow });
  if (tc < 34.2 && !o.noThrow) lastThrow(tc, t); redsOn(tc, t); if (Math.abs(tc - T_HIT) < 0.2) X.touch(RUNNER, BAND[BL], BAND[BR]); setDT(0); }
// three red players run on from their sideline after 'poured', then celebrate
const RON = [[5, [30, 26.2], [31.5, 11.5]], [6, [34.5, 26.6], [35.5, 12.6]], [7, [38.5, 26.1], [39.2, 11.2]]];
function redsOn(tc, t) { RON.forEach(([ri, a, b], j) => { const c = REDS[ri], A = fw(a[0], 0, a[1]), B = fw(b[0], 0, b[1]), t0 = T_POURED + 0.1 + 0.2 * j, t1 = t0 + 2.6; if (tc < 26.5) return;
  const dir = B.clone().sub(A), D = dir.length(); dir.normalize(); const u = clamp((tc - t0) / (t1 - t0)), s = D * trap(u, 0.12, 0.12), p = A.clone().addScaledVector(dir, s);
  if (u <= 0) return RB.act(c, RB.standQ(A, NZ, { hands: [{ b: [-0.3, 0.5, 0.1] }, { b: [0.3, 0.5, 0.1] }], elbowsOut: true }), 'laugh', t);
  if (u < 1) { let Q = RB.runQ(p, dir, s, { ph: j * 0.3 }); const st = 1 - es(0, 0.1, u), sp = es(0.86, 1, u); if (st > 0) Q = MQ(Q, RB.standQ(A, NZ, { hands: [{ b: [-0.3, 0.5, 0.1] }, { b: [0.3, 0.5, 0.1] }], elbowsOut: true }), st); if (sp > 0) Q = MQ(Q, RB.standQ(p, toCam(B)), sp); return RB.act(c, Q, 'laugh', t); }
  { const d = toCam(B); RB.jump(c, B, t, tc > 34.2 ? 'shock' : 'laugh', { ph: j * 0.31, yaw: Math.atan2(d.x, d.z) }); } }); }

// ================================================================ [0] THE HOOK (a flash-forward of the last run, slowed)
const H0 = (t) => 33.47 + 0.5 * t;                                                                   // A0a: burst at 0.16 s
const H1r = (s) => { const rp = (x, x0, x1) => clamp((x - x0) / (x1 - x0)); let v = 0.312 + (0.05 - 0.312) * rp(s, 2.26, 2.34); return v + (1 - v) * rp(s, 2.71, 2.79); };   // story-time rate: ~0.3 -> 0.05 (thumbnail hold 2.34-2.71) -> 1, eased (no speed jump)
const H1 = (t) => { const n = 240, h = (t - T_RUNNING) / n; let tc = H0(T_RUNNING); for (let k = 0; k < n; k++) tc += H1r(T_RUNNING + (k + 0.5) * h) * h; return tc; };   // A0b: the hit (tc 34.62) lands at ~2.86 on 'band'
const H2 = (t) => H1(T_THIS) + (t - T_THIS);                                                          // A0c: real time
{ // A0a FRAME 1: low in front of the runner as he splits the row; hats and trombones fly by 0.5 s
  shot(0, 'band82', camT(0, (t) => { const x = runnerX(H0(t)); return { p: fw(Math.min(x + 4.3, 48.6 - 0.15 * Math.max(0, x - 44.3)), 0.42, RUNZ + 0.1), l: fw(x, 1.0, RUNZ), fov: 42 }; }), (u, t) => { climax(H0(t), t, { noThrow: true }); },
    O({ place: 'band82', half: 6, focusOn: RUNNER, dofType: 'ms', board: BOARD00, crowd: { cheer: 0.8, stand: 0.6 } }));
  fx(0.16, 'impact', () => fw(XB + 0.2, 1.35, RUNZ), 1.0);
  // A0b THUMBNAIL: the runner's face and the trombonist's shocked face with his trombone (both at z -1.6, both sharp, held ~2.2-2.7 s); then the hit on 'band'
  shot(T_RUNNING, 'band82', camT(T_RUNNING, (t) => snap(dolly(fw, t, T_RUNNING, T_THIS, [52.5, 1.5, 2.1], [52.2, 1.47, 1.85], [49.1, 1.45, RUNZ], [49.25, 1.42, RUNZ], 44), t, 2.86, 4, 0.1)), (u, t) => { climax(H1(t), t, { noThrow: true }); },
    O({ place: 'band82', half: 6, focusOn: TROMB, dofType: 'ws', board: BOARD00, crowd: { cheer: 0.8, stand: 0.6 }, kicks: [[2.86, 7]] }));
  fx(2.86, 'impact', () => fw(XF + 0.3, 1.3, RUNZ + 0.2), 1.1);
  // A0c: pull back and up over the end zone: the trombonist flat, the runner jumping, the band scattered; the board reads 0:00
  shot(T_THIS, 'band82', camT(T_THIS, (t) => dolly(fw, t, T_THIS, T_IN, [43.6, 1.0, -0.5], [40.6, 2.7, 1.3], [53, 2.85, -1.4], [53.5, 3.3, -1.5], 50), 'ws'), (u, t) => { climax(H2(t), t, { noThrow: true }); },
    O({ place: 'band82', half: 10, focusOn: RUNNER, dofType: 'ws', board: BOARD00, crowd: { cheer: 0.9, stand: 0.9 } }));
}

// ================================================================ [1] 1982: the stadium, the rivals, the score
const LINE = (t, ph) => ({ hy: 0.6 + 0.012 * Math.sin(t * 6 + ph), roll: 0.55 });
{ // A1a (crossfade, chip 1982): crane across the packed bowl; the band plays on the track; the teams line up for the kickoff
  shot(T_IN, 'band82', camT(T_IN, (t) => dolly(fw, t, T_IN, T_PLAYED, [-4, 21, 30], [9, 14, 27], [30, 3, -24], [36, 2, -27], 42, true), 'ws'), (u, t) => {
    for (let i = 0; i < NBAND; i++) bandMember(i, 20, t); trombonist(20, t);
    REDS.slice(0, 6).forEach((c, j) => RB.act(c, RB.standQ(fw(10.5, 0, -11 + j * 4.4), NX, { feet: MARK(t, j, 0.05) }), 'stern', t));
    [RUNNER, ...THROW].forEach((c, j) => RB.act(c, RB.standQ(fw(-9 + (j % 2) * 3, 0, -8 + j * 4), PX, { feet: MARK(t, j + 2, 0.05) }), 'focus', t)); },
    O({ place: 'band82', half: 14, xf: true, focusOn: null, dofType: 'ws', board: BOARD0, crowd: (t) => ({ cheer: 0.55 + 0.2 * Math.sin(t * 1.3), stand: 0.2 }) }));
  // A1b: a line of scrimmage: reds and bears crouched face to face; snap in on 'biggest'
  const T_BIG = wt(1, 'biggest', 0.55);
  shot(T_PLAYED, 'band82', camT(T_PLAYED, (t) => snap(dolly(fw, t, T_PLAYED, T_ONE1, [0.5, 0.95, 7.8], [-0.3, 0.95, 7.1], [0.15, 0.8, 0.2], [-0.15, 0.8, 0.2], 45), t, T_BIG, 5)), (u, t) => {
    const set = es(T_PLAYED + 0.1, T_PLAYED + 0.4, t), go = t > T_BIG + 0.35 ? es(T_BIG + 0.35, T_BIG + 0.6, t) : 0;
    [[REDS[1], -0.8, -1.2], [REDS[2], -0.8, 0.2], [REDS[3], -0.8, 1.6]].forEach(([c, x, z], j) => RB.act(c, MQ(RB.standQ(fw(x - 0.2, 0, z), PX), { p: fw(x, 0, z), dir: PX, ...LINE(t, j), feet: [[-0.25, 0, 0.12], [-0.55, 0, -0.12]], hands: [{ b: [-0.1, -0.55 + 0.02 * Math.sin(t * 5 + j), 0.2] }, { b: [0.3, -0.62, 0.15] }] }, set), [[-9, 'angry'], [T_BIG, 'stern']], t));
    [[THROW[0], 0.8, -1.1], [RUNNER, 0.8, 0.3], [THROW[1], 0.8, 1.7]].forEach(([c, x, z], j) => RB.act(c, MQ(RB.standQ(fw(x + 0.2, 0, z), NX), { p: fw(x, 0, z), dir: NX, ...LINE(t, j + 3), feet: [[-0.25, 0, 0.12], [-0.55, 0, -0.12]], hands: [{ b: [0.1, -0.55 + 0.02 * Math.sin(t * 5 + j), 0.2] }, { b: [-0.3, -0.62, 0.15] }] }, set), [[-9, 'focus'], [T_BIG + 0.1, 'angry']], t)); },
    O({ place: 'band82', half: 4, focusOn: RUNNER, board: BOARD0, crowd: (t) => ({ cheer: 0.6, stand: 0.3 }), roll: -4 }));
  // A1c: low under the board: two red players jump in front of it; push in to the clock on 'Four'
  shot(T_ONE1, 'band82', camT(T_ONE1, (t) => { const a = dolly(fw, t, T_ONE1, T_FOUR2, [43.5, 1.1, -2.8], [44.5, 1.2, -2.6], [60, 5, -0.5], [61, 5.6, -0.5], 44), u1 = lin(T_FOUR2 - 0.05, T_THE2 - 0.04, t), k = 0.55 * u1 + 0.45 * u1 * u1;
    return { p: a.p.clone().lerp(fw(50, 6, 1.2), k), l: a.l.clone().lerp(FIELD.localToWorld(FM.board.clone().add(V(0, 1.6, 0))), k), fov: lerp(44, 36, k) }; }, "ms"), (u, t) => {
    { const a = fw(51.5, 0, 1.6), b = fw(52.6, 0, -0.9), da = toCam(a), db = toCam(b); RB.jump(REDS[4], a, t, 'laugh', { ph: 0.1, yaw: Math.atan2(da.x, da.z) }); RB.jump(REDS[5], b, t, 'grin', { ph: 0.55, yaw: Math.atan2(db.x, db.z) }); }
    RB.act(REDS[6], RB.standQ(fw(55, 0, 3.2), PZ, { hands: [{ b: [-0.3, 0.55 + 0.05 * Math.sin(t * 9), 0.1] }, { b: [0.3, 0.55 - 0.05 * Math.sin(t * 9), 0.1] }], elbowsOut: true }), 'laugh', t); },
    O({ place: 'band82', half: 7, focusOn: null, dofType: 'ws', board: (t) => ({ ...BOARD0, flash: t > T_SINGLE && t < T_SINGLE + 0.5 ? 0.5 + 0.5 * Math.sin(t * 30) : 0 }), crowd: { cheer: 0.95, stand: 0.7 } }));
}

// ================================================================ [2] the kickoff and the catch
const TEE = fw(9.14, 0, 0);
{ // A2a: low behind the tee: the red kicker runs in and kicks on 'kicked'
  const kt0 = T_KICKED - 0.32, kt1 = T_KICKED + 0.55;
  shot(T_THE2 - 0.04, 'band82', camT(T_THE2 - 0.04, (t) => dolly(fw, t, T_THE2 - 0.04, T_OTHER, [11.0, 0.34, 2.9], [10.6, 0.36, 3.0], [9.5, 0.8, 0.1], [9.2, 0.9, 0.1], 40)), (u, t) => {
    const runK = clamp((t - (kt0 - 0.55)) / 0.55), x0 = 9.14 + 0.5 + 2.4, p = fw(lerp(x0, 9.14 + 0.5, runK), 0, 0.1);
    let Q = RB.runQ(p, NX, runK * 2.4, { lean: 0.2 }); if (t >= kt0 - 0.15) Q = MQ(Q, kickQ(fw(9.14 + 0.5, 0, 0.1), NX, 0.3), es(kt0 - 0.15, kt0, t)); if (t >= kt0) Q = kickQ(fw(9.14 + 0.5, 0, 0.1), NX, lerp(0.3, 1, clamp((t - kt0) / (kt1 - kt0 + 0.3))));
    RB.act(REDS[0], Q, [[-9, 'focus'], [T_KICKED, 'angry']], t);
    const bt = t - T_KICKED; if (bt < 0) put(BALL, fw(9.14, 0.16, 0.1), [0, 0, PI / 2 - 0.2], 1); else RB.flyBall(BALL, fw(9.14, 0.16, 0.1), fw(-8, 1.2, 1.6), clamp(bt / 2.1), { arc: 9, spin: 3 });
    [1, 2, 3].forEach((ri, j) => { const z = [-3.2, 5.2, -6.4][j], x = 10.6 - Math.max(0, t - T_KICKED + 0.1) * 6; RB.run(REDS[ri], fw(x, 0, z), NX, 30 - x, 'angry', t); }); },
    O({ place: 'band82', half: 5, focusOn: REDS[0], board: BOARD0, crowd: (t) => ({ cheer: t > T_KICKED ? 0.9 : 0.4, stand: 0.5 }) }));
  fx(T_KICKED + 0.02, 'dust', () => fw(9.2, 0.15, 0.2), 0.8);
  // A2b: very low in front of the runner as the ball drops into his arms on 'play', then he sets off
  const C0 = T_OTHER, CP = fw(-8, 0, 1.6);
  shot(C0, 'band82', camT(C0, (t) => dolly(fw, t, C0, T_TO2, [-5.2, 0.32, 3.2], [-4.8, 0.45, 2.6], [-7.5, 1.95, 1.6], [-7.6, 1.25, 1.6], 42)), (u, t) => {
    const k = (t - C0) / 1.62;
    if (k < 1) RB.catchBall(RUNNER, CP, PX, k, t, { ball: BALL, from: fw(-3, 9, 1.6), arc: 0.6, expr: k < 0.7 ? [[-9, 'focus']] : [[-9, 'grin']] });
    else { const s = 3 * (t - C0 - 1.62) * (t - C0 - 1.62) + 0.01; RB.act(RUNNER, MQ({ ...RB.runQ(CP.clone().add(V(s, 0, 0)), PX, s), hands: [[0.12, -0.24, 0.1], [0.16, -0.25, 0.13]] }, RB.runQ(CP.clone().add(V(s, 0, 0)), PX, s), 0), [[-9, 'angry']], t); RB.carry(BALL, RUNNER, 'r', PX); }
    [[THROW[0], -5, -3.5], [THROW[1], -3.6, 4.5]].forEach(([c, x, z], j) => RB.act(c, RB.standQ(fw(x, 0, z), PX, { feet: MARK(t, j, 0.08), hands: [{ b: [-0.3, 0.1, 0.2] }, { b: [0.3, 0.1, 0.2] }] }), 'focus', t));
    [1, 2, 3].forEach((ri, j) => { const z = [-3.2, 3.4, -6.4][j], x = 10.6 - (t - T_KICKED + 0.1) * 6; RB.run(REDS[ri], fw(x, 0, z), NX, 30 - x, 'angry', t); }); },
    O({ place: 'band82', half: 5, focusOn: RUNNER, board: BOARD0, crowd: { cheer: 0.8, stand: 0.6 } }));
  // A2c: high behind the runner: the whole field ahead of him, the reds charging, the far end zone; crane up
  shot(T_TO2, 'band82', camT(T_TO2, (t) => { const x = -8 + 6.2 * (t - T_TO2), k = es(T_TO2, T_SO, t); return { p: fw(x - 4.6 - 1.2 * k, 2.6 + 1.6 * k, 2.8), l: fw(x + 12, 0.4, 0.2), fov: 44 }; }, 'ws'), (u, t) => {
    const s = 6.2 * (t - T_TO2), p = fw(-8 + s, 0, 1.6); RB.run(RUNNER, p, PX, s, 'angry', t, { ball: BALL });
    [[THROW[0], -3.5, -3.2], [THROW[1], 4.0, 4.5], [THROW[2], -2.5, 7.6], [THROW[3], -1.5, -7]].forEach(([c, dx, z], j) => RB.run(c, fw(-8 + s + dx, 0, z), PX, s + j, 'focus', t));
    [1, 2, 3, 4, 5].forEach((ri, j) => { const z = [-3.2, 3.4, -6.4, 7.5, 0.4][j], x = 2.5 + j * 1.3 - (t - T_TO2) * 6.2; RB.run(REDS[ri], fw(x, 0, z), NX, 30 - x, 'angry', t); }); },
    O({ place: 'band82', half: 14, focusOn: RUNNER, dofType: 'ws', board: BOARD0, crowd: { cheer: 0.8, stand: 0.6 } }));
}

// ================================================================ [3] sideways, again and again; the rule
// a carrier's line for these shots: x advances at 5.2 m/s from X3 at T_SO; each player runs on his own z
const X3 = -3, xc = (t) => X3 + 5.2 * (t - T_SO);
const lateral = (from, to, t0, t1, t) => { const a = hand(from, 'r').add(hand(from, 'l')).multiplyScalar(0.5), b = hand(to, 'l').add(hand(to, 'r')).multiplyScalar(0.5); RB.flyBall(BALL, a, b, clamp((t - t0) / (t1 - t0)), { arc: 0.45, spiral: true }); };
const reach = (Q, r) => { if (r > 0) Q.hands = [{ mix: [Q.hands[0], [0.5, 0.1, 0.14], r] }, { mix: [Q.hands[1], [0.48, -0.04, 0.18], r] }]; return Q; };
const pitchQ = (Q, k) => { if (k > 0) Q.hands = [{ mix: [Q.hands[0], [0.2, 0.0, 0.38], k] }, { mix: [Q.hands[1], [0.28, -0.05, 0.42], k] }]; return Q; };
const cam3 = (t0) => camT(t0, (t) => ({ p: fw(xc(t) + 7.6, 0.44, -1.0), l: fw(xc(t) - 0.4, 1.0, -1.0), fov: 47 }));
{ // A3a: low ahead of the play: the runner pitches sideways to THROW[0] on 'sideways'; a red dives and misses
  const t1 = T_SIDE + 0.4;
  shot(T_SO, 'band82', cam3(T_SO), (u, t) => {
    const x = xc(t), pitch = es(T_SIDE - 0.2, T_SIDE, t) * (1 - es(T_SIDE + 0.15, T_SIDE + 0.45, t));
    const QR = pitchQ(RB.runQ(fw(x + 0.2 - Math.max(0, t - T_SIDE) * 1.2, 0, 0.2), PX, x * 1.1, {}), pitch); if (t < T_SIDE) QR.hands[1] = [0.16, -0.25, 0.13]; RB.act(RUNNER, QR, [[-9, 'angry'], [T_SIDE, 'grin']], t);
    const Q0 = reach(RB.runQ(fw(x - 0.6, 0, -2.2), PX, x, { ph: 0.4 }), es(T_SIDE - 0.2, T_SIDE + 0.1, t) * (1 - es(t1, t1 + 0.2, t))); if (t >= t1) Q0.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[0], Q0, [[-9, 'focus'], [t1, 'grin']], t);
    if (t < T_SIDE) RB.carry(BALL, RUNNER, 'r', PX); else if (t < t1) lateral(RUNNER, THROW[0], T_SIDE, t1, t); else RB.carry(BALL, THROW[0], 'r', PX);
    const dk = (t - (T_SIDE - 0.1)) / 0.9; if (dk < 0) RB.run(REDS[1], fw(x + 3.2 - 0, 0, 2.4 - 1.2 * (t - T_SO)), d3(-1, -0.4), 20 - t * 5, 'angry', t); else RB.dive(REDS[1], fw(xc(T_SIDE - 0.1) + 3.2, 0, 2.4 - 1.2 * (T_SIDE - 0.1 - T_SO)), fw(xc(T_SIDE - 0.1) + 1.0, 0, 1.2), Math.min(1, dk), d3(-1, -0.4), t, { expr: [[-9, 'angry'], [T_SIDE + 0.5, 'pain']] });
    RB.run(THROW[1], fw(x - 3.2, 0, 1.6), PX, x + 3, 'focus', t); },
    O({ place: 'band82', half: 6, focusOn: THROW[0], board: BOARD0, crowd: { cheer: 0.7, stand: 0.5 } }));
  // A3b: keep trucking: THROW[0] to THROW[1] on 'again', THROW[1] to THROW[2] on 'anyone'; each hit as he lets go
  const A2 = T_AGAIN, A3 = T_ANYONE, fl = 0.4;
  shot(T_AGAIN - 0.42, 'band82', cam3(T_AGAIN - 0.42), (u, t) => { const x = xc(t);
    // THROW[0] carries, pitches on 'again', then RED[2] takes him down
    const P2 = fw(xc(A2 - 0.46) - 0.6 + 1.9, 0, -2.2), k2 = (t - (A2 - 0.46)) / 1.3;
    if (k2 < 0) { const Q = RB.runQ(fw(x - 0.6, 0, -2.2), PX, x, { ph: 0.4 }); Q.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[0], Q, 'focus', t); RB.carry(BALL, THROW[0], 'r', PX); RB.run(REDS[2], P2.clone().add(V(2.4 + 4 * (A2 - 0.46 - t), 0, 0)), NX, 30 - t * 4, 'angry', t); }
    else RB.tackle(THROW[0], REDS[2], P2, PX, Math.min(1, k2), t, { ball: t < A2 ? BALL : null });
    // THROW[1] on z +0.4: reaches, catches, carries, pitches on 'anyone', then RED[3]
    const P3 = fw(xc(A3 - 0.46) - 0.9 + 1.9, 0, 0.4), k3 = (t - (A3 - 0.46)) / 1.3;
    if (k3 < 0) { const Q = reach(RB.runQ(fw(x - 0.9, 0, 0.4), PX, x + 1, { ph: 0.1 }), es(A2 - 0.2, A2 + 0.1, t) * (1 - es(A2 + fl, A2 + fl + 0.2, t))); if (t >= A2 + fl) Q.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[1], Q, 'focus', t); RB.run(REDS[3], P3.clone().add(V(2.4 + 4 * (A3 - 0.46 - t), 0, 0)), NX, 30 - t * 4, 'angry', t); }
    else RB.tackle(THROW[1], REDS[3], P3, PX, Math.min(1, k3), t, { ball: t < A3 ? BALL : null });
    if (t >= A2 && t < A2 + fl) lateral(THROW[0], THROW[1], A2, A2 + fl, t); else if (t >= A2 + fl && t < A3) { if (k3 < 0) RB.carry(BALL, THROW[1], 'r', PX); }
    // THROW[2] on z -2.9: reaches on 'anyone', catches
    const Q2 = reach(RB.runQ(fw(x - 1.0, 0, -2.9), PX, x + 2, { ph: 0.7 }), es(A3 - 0.2, A3 + 0.1, t) * (1 - es(A3 + fl, A3 + fl + 0.2, t))); if (t >= A3 + fl) Q2.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[2], Q2, [[-9, 'focus'], [A3 + fl, 'grin']], t);
    if (t >= A3 && t < A3 + fl) lateral(THROW[1], THROW[2], A3, A3 + fl, t); else if (t >= A3 + fl) RB.carry(BALL, THROW[2], 'r', PX); },
    O({ place: 'band82', half: 6, focusOn: THROW[1], board: BOARD0, crowd: { cheer: 0.8, stand: 0.6 } }));
  fx(A2 + 0.03, 'impact', () => fw(xc(A2 - 0.46) + 1.5, 0.95, -2.2), 0.8);
  // A3c THE RULE: high over the play; THROW[2] runs with THROW[3] beside him; SIDEWAYS OK on 'allowed', FORWARD NO on 'never'
  const R0 = T_TACKLED + 0.02;
  shot(R0, 'band82', camT(R0, (t) => { const x = xc(t); return { p: fw(x - 7.0 + 0.5 * (t - R0), 5.6 + 0.25 * (t - R0), -1.2), l: fw(x + 1.0, 0.3, -1.2), fov: 58 }; }), (u, t) => { const x = xc(t);
    const Q = RB.runQ(fw(x - 1.0, 0, -2.3), PX, x + 2, { ph: 0.7 }); Q.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[2], Q, 'focus', t); RB.carry(BALL, THROW[2], 'r', PX);
    RB.run(THROW[3], fw(x - 1.2, 0, -0.1), PX, x + 1, 'grin', t); RB.run(REDS[4], fw(x + 6.5 - 2.2 * (t - R0), 0, -4.4), NX, 40 - t * 2, 'angry', t); RB.run(REDS[5], fw(x + 8.0 - 2.4 * (t - R0), 0, 1.2), NX, 41 - t * 2, 'angry', t);
    const a = fw(x - 1.0, 0.9, -2.3), kS = es(T_ALLOWED - 0.1, T_ALLOWED + 0.3, t), kF = es(T_NEVER - 0.1, T_NEVER + 0.3, t);
    RULE.side = kS > 0 ? [a.clone().add(V(0, 0, 0.45)), fw(x - 1.2, 0.9, -0.5), kS] : null; RULE.fwd = kF > 0 ? [a.clone().add(V(0.5, 0, 0)), fw(x + 3.0, 0.9, -2.3), kF] : null; },
    O({ place: 'band82', half: 9, focusOn: THROW[2], dofType: 'ws', board: BOARD0, crowd: { cheer: 0.75, stand: 0.5 } }));
  { const s = X.S.at(-1), a = s.act; s.act = (u, t) => { RULE.side = RULE.fwd = null; return a(u, t); }; }
  }
// every act outside A3c clears the rule graphic
{ const clear = () => { RULE.side = RULE.fwd = null; }; X.afterAct.unshift((t, s) => { if (!(t >= T_TACKLED && t < T_AFTER)) clear(); }); }

// ================================================================ [4] the fourth throw; the band thinks it's over; the band pours on
{ // A4a: low ahead: THROW[2] pitches to THROW[3] on 'four', RED[4] takes him
  const A4 = T_FOUR4, fl = 0.4, x4 = (t) => 14 + 5.0 * (t - T_AFTER);
  shot(T_AFTER, 'band82', camT(T_AFTER, (t) => ({ p: fw(x4(t) + 7.8, 0.44, -1.1), l: fw(x4(t) - 0.6, 1.0, -1.1), fov: 47 })), (u, t) => { const x = x4(t);
    const P4 = fw(x4(A4 - 0.46) - 1.0 + 1.9, 0, -2.9), k4 = (t - (A4 - 0.46)) / 1.3;
    if (k4 < 0) { const Q = RB.runQ(fw(x - 1.0, 0, -2.9), PX, x + 2, { ph: 0.7 }); Q.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[2], Q, 'focus', t); RB.carry(BALL, THROW[2], 'r', PX); RB.run(REDS[4], P4.clone().add(V(2.4 + 4 * (A4 - 0.46 - t), 0, 0)), NX, 30 - t * 4, 'angry', t); }
    else RB.tackle(THROW[2], REDS[4], P4, PX, Math.min(1, k4), t, { ball: t < A4 ? BALL : null });
    const Q3 = reach(RB.runQ(fw(x - 1.2, 0, 0.6), PX, x + 1, { ph: 0.2 }), es(A4 - 0.2, A4 + 0.1, t) * (1 - es(A4 + fl, A4 + fl + 0.2, t))); if (t >= A4 + fl) Q3.hands[1] = [0.16, -0.25, 0.13]; RB.act(THROW[3], Q3, [[-9, 'focus'], [A4 + fl, 'grin']], t);
    if (t >= A4 && t < A4 + fl) lateral(THROW[2], THROW[3], A4, A4 + fl, t); else if (t >= A4 + fl) RB.carry(BALL, THROW[3], 'r', PX);
    RB.run(RUNNER, fw(x - 4.5, 0, 3.0), PX, x, 'focus', t); RB.run(REDS[5], fw(x - 6, 0, -5.5), PX, x + 0.4, 'angry', t); },
    O({ place: 'band82', half: 6, focusOn: THROW[3], board: BOARD0, crowd: { cheer: 0.85, stand: 0.6 } }));
  fx(A4 + 0.04, 'impact', () => fw(x4(A4 - 0.46) + 1.1, 0.95, -2.5), 0.8);
  // A4b: the band on the track in front of the stands, playing; on 'thought' / 'over' instruments go up; the trombonist sharp at the front
  shot(T_MARCHING - 0.03, 'band82', camT(T_MARCHING - 0.03, (t) => dolly(fw, t, T_MARCHING - 0.03, T_AND4, [46.2, 1.55, -23.9], [45.5, 1.58, -24.1], [43.9, 1.5, -27.9], [43.5, 1.5, -28.0], 40)), (u, t) => {
    for (let i = 0; i < NBAND; i++) bandMember(i, t, t); trombonist(t, t); },
    O({ place: 'band82', half: 6, focusOn: TROMB, board: BOARD0, crowd: (t) => ({ cheer: 0.7 + 0.25 * es(T_THOUGHT, T_OVER, t), stand: 0.5 + 0.4 * es(T_THOUGHT, T_OVER, t) }) }));
  // A4c: high and wide from the +z side: the band pours on in rows; three red players run on too
  shot(T_AND4, 'band82', camT(T_AND4, (t) => dolly(fw, t, T_AND4, T_BUT, [39.5, 5.8, -4.5], [39.8, 5.2, -5.5], [38.5, 0.8, -22], [39, 0.8, -20], 46), 'ws'), (u, t) => {
    for (let i = 0; i < NBAND; i++) bandMember(i, t, t); trombonist(t, t); redsOn(t, t);
    { const x = 14 + 5.0 * (t - T_AFTER); RB.run(THROW[3], fw(Math.min(x, 26), 0, -4.6), PX, x, 'focus', t, { ball: BALL }); } },
    O({ place: 'band82', half: 14, focusOn: null, dofType: 'ws', board: BOARD0, crowd: { cheer: 0.95, stand: 0.9 } }));
}

// ================================================================ [5] the ball is alive; "Wait, who's got the ball?"; the last throw; the run
{ // A5a: low: THROW[3] weaves with the ball as band members run on past him; the ball glows on 'alive'
  const x5 = (t) => 27.0 + 2.2 * (t - T_BUT), z5 = (t) => -4.6 + 0.7 * Math.sin((t - T_BUT) * 3.2);
  shot(T_BUT, 'band82', camT(T_BUT, (t) => dolly(fw, t, T_BUT, T_WAIT - 0.1, [31.6, 0.45, 1.6], [32.2, 0.45, 1.3], [29.0, 1.0, -5.5], [30.8, 1.0, -5.5], 48)), (u, t) => {
    const p = fw(x5(t), 0, z5(t)), d = d3(2.2, 2.24 * Math.cos((t - T_BUT) * 3.2)); RB.run(THROW[3], p, d, x5(t) * 1.2, [[-9, 'focus'], [T_ALIVE, 'grin']], t, { ball: BALL }); BALL.userData.glow(es(T_ALIVE - 0.1, T_ALIVE + 0.2, t));
    for (let i = 0; i < NBAND; i++) bandMember(i, t, t); trombonist(t, t); redsOn(t, t);
    RB.run(REDS[0], fw(x5(t) - 4.4, 0, -6.2), PX, x5(t), 'angry', t); RB.run(RUNNER, fw(x5(t) - 3.2, 0, RUNZ), PX, x5(t) + 0.5, 'focus', t); },
    O({ place: 'band82', half: 6, focusOn: THROW[3], board: BOARD0, crowd: { cheer: 0.95, stand: 0.9 } }));
  // A5b: close on the trombonist: he stops, looks round and turns to us: "Wait, who's got the ball?"
  shot(T_WAIT - 0.1, 'band82', camT(T_WAIT - 0.1, (t) => snap(dolly(fw, t, T_WAIT - 0.1, T_ONE5, [48.15, 1.62, -6.6], [48.05, 1.6, -6.95], [47.75, 1.52, -9.6], [47.75, 1.52, -9.6], 40), t, wt(5, 'ball', 0.42, 2), 4)), (u, t) => {
    for (let i = 0; i < NBAND; i++) bandMember(i, t, t); trombonist(t, t); },
    O({ place: 'band82', half: 4, focusOn: TROMB, board: BOARD0, crowd: { cheer: 0.95, stand: 0.9 } }));
  // A5c: low ahead: THROW[3] pitches to the runner on 'throw' and the kicker flattens him; the runner takes off
  shot(T_ONE5 - 0.04, 'band82', camT(T_ONE5 - 0.04, (t) => { const x = Math.max(36.5, runnerX(t) + 4.6); return { p: fw(x, 0.45, -1.2), l: fw(x - 5.0, 1.0, -3.2 + 1.5 * es(32.3, 32.9, t)), fov: 48 }; }), (u, t) => { climax(t, t); },
    O({ place: 'band82', half: 6, focusOn: RUNNER, board: BOARD0, crowd: { cheer: 0.95, stand: 0.9 } }));
  fx(32.43, 'impact', () => fw(31.5, 0.95, -4.2), 0.8);
  // A5d: low from the side: the runner splits the row on 'through', hats and a trombone fly
  shot(T_RUNNERW + 0.28, 'band82', camT(T_RUNNERW + 0.28, (t) => { const x = runnerX(t); return { p: fw(x + 2.2, 0.42, 3.0), l: fw(x - 0.3, 1.0, RUNZ), fov: 44 }; }), (u, t) => { climax(t, t); },
    O({ place: 'band82', half: 6, focusOn: RUNNER, board: BOARD0, crowd: { cheer: 0.95, stand: 0.9 } }));
  fx(T_HIT + 0.01, 'impact', () => fw(XB + 0.2, 1.35, RUNZ), 1.0);
  // A5e: low at the end zone: the trombonist flattened on 'flattened'; the runner stands over him, ball up
  shot(T_AND5 - 0.04, 'band82', camT(T_AND5 - 0.04, (t) => dolly(fw, t, T_AND5 - 0.04, END, [53.4, 0.55, 3.4], [53.9, 0.8, 4.0], [49.8, 1.0, RUNZ + 0.3], [50.7, 0.7, RUNZ + 0.5], 44)), (u, t) => { climax(t, t); },
    O({ place: 'band82', half: 6, focusOn: TROMB, board: BOARD00, crowd: (t) => ({ cheer: 0.95, stand: 0.9 }), kicks: [[T_FLAT0, 7]] }));
  fx(T_FLAT0 + 0.01, 'impact', () => fw(XF + 0.3, 1.3, RUNZ + 0.2), 1.1); fx(T_FLAT0 + 0.3, 'dust', () => fw(XF + 1.2, 0.15, RUNZ), 0.9);
}
PA.T = { T_HIT, T_FLAT0, T_THROW5, END }; PA.helpers_climax = { climax, bandMember, trombonist, runner, runnerX };

PA.helpers = { reset, fw, dolly, arcC, camT, wt, O, put, lin, snap, E, hand, dress, play,
  stub: (t0, t1) => shot(t0, 'band82', camT(t0, (t) => dolly(fw, t, t0, t1, [44, 1.6, 6], [45, 1.6, 5.5], [50, 1.2, 0], [50, 1.2, 0], 40)), (u, t) => { RB.jump(RUNNER, fw(51, 0, 0), t, 'laugh'); }, O({ place: 'band82', half: 6, xf: true, focusOn: RUNNER, board: { ...BOARD0, clock: '0:00', msg: 'TOUCHDOWN' }, crowd: { cheer: 0.9, stand: 0.8 } })) };
}
