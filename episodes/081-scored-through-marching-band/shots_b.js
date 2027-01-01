// Ep 081 shots, beats 6-11 (TB(6) = 36.04 s to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order, every
// event keyed to words (WT / TB, with fractional fallbacks), every pose, camera and prop value a pure function of t (frames render out of
// order), every act starts from a clean cast (resetAll: talk, turn, head/body/root rotation, props, set state, then agent A's reset).
// Flat Ricks cast, studio finish, castLight (the page).
// [6]  B6a (crossfade) the radio booth: the caller in his headset, hunched over the big mic, LEAPS up on 'Bears' screaming "The Bears have
//      won!" (mouth.json 'caller'), fist in the air, the chair rolls back; snap in on 'won'.  B6b (2nd 'The') over his shoulder: he bounces
//      beside the spotter, the crowd below and the far stand erupt.
// [7]  B7 (crossfade) the end zone after the play: the referee among scattered band members and players scratches his head; a "?" pops
//      on 'why'; the runner celebrates behind.
// [8]  B8a (crossfade, the replay) high: the glowing ball path draws through the band as the runner carries it; green rings pop under the
//      band members on 'never' (chip NO *TOUCH*).  B8b ('And') the referee explains, finger up, pointing back at the play.
//      B8c ("he'd") low: the referee signals TOUCHDOWN, both arms up on 'touchdown'; snap in.  B8d ('because') the red players who ran on
//      from their sideline, red rings under them (chip *REDS* ON THE FIELD).
// [9]  B9a (crossfade) the park pitch: a footballer celebrates, arms up, backing toward his own goal while the ball is still rolling.
//      B9b ('and') he stands in his own net, still celebrating; the ball rolls past him into it on 'own', the net bulges, his face drops.
// [10] B10a (crossfade) the stadium: the blue players jump in the end zone, the camera cranes up to the board: 19 flips to 25 on
//      'twenty-five'.  B10b ('And', crossfade, today) a living room: two fans argue in front of the replay on the TV.
//      B10c ('one') the TV: the replay zooms on the knee near the grass, a ring draws round it, DOWN? pops on 'knee'.
// [11] B11 (crossfade) the end zone: the trombonist sits up with his bent trombone and looks at the lens; chip FAIR, OR *CANCEL* IT?
// Sets and props: prototypes/ricks-look/band1982b.js (mine): the booth, the pitch, the den, the end-zone stand-in, the headset, mics, the bent
// trombone, the ball path, rings, "?". Agent A's stadium, board, cast, instruments and shakos come from X.P081 (shots_a.js); stand-ins only
// if they are missing. On A's field my end-zone frame E(x, y, z) is: origin the BEARS goal line centre (A x = GL), +z back up the field
// (A -x), x = A's z. The trombonist lies at E(-0.6, 0, -1.5) = A (47.22, 0, -0.6), head toward the end line.
import * as BB from '../../prototypes/ricks-look/band1982b.js';
import { inv as inv0 } from '../../prototypes/ricks-look/brawn2009.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
let resetAll = () => {};
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { resetAll(); return act(u, t); }, opts);
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const camT = (t0, fn, type = 'ms', dof) => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; if (dof !== undefined) c.dof = dof; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P_, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P_[0] - L[0], rz = P_[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P_[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const mixCam = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k) });
const snapIn = (c, t, w, d = 5) => { c.fov = (c.fov ?? 40) - d * ease(w - 0.06, w + 0.1, t); return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const showAt = (o, p, rx = 0, ry = 0, rz = 0, s = 1) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); o.updateMatrixWorld(true); return o; };
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.root.rotation.set(0, 0, 0); };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const bump = (t, hits, len = 0.22) => { let a = 0; for (const h of hits) if (t >= h && t < h + len) a = Math.max(a, Math.sin((t - h) / len * Math.PI)); return a; };
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));
const inv = (c, w) => inv0(c, w);
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(ps, t, q); adj(); } return c; };
// walking without walkTo: legs from the distance covered (a pure function of t), the stride along the travel direction after the cheat to camera
const walkAt = (c, p, yaw, dist, ex, t, o = {}) => { const g = o.run ? 'run' : 'walk'; X.place(c, p, yaw, g, E(ex), t, { still: true, dist, dir: 0, ...o }); const dir = Math.atan2(Math.sin(yaw - c.root.rotation.y), Math.cos(yaw - c.root.rotation.y));
  const q = { ...o, dist, dir }; if (o.L) q.hl = inv(c, typeof o.L === 'function' ? o.L() : o.L); if (o.R) q.hr = inv(c, typeof o.R === 'function' ? o.R() : o.R); c.pose(g, t, q); c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.root.updateMatrixWorld(true); return c; };
X.INSIDE = X.INSIDE || [];
const RICH = X.RICH;

// ---------------------------------------------------------------- agent A's part (X.P081), stand-ins otherwise
const P = X.P081 || {};
const pk = (...keys) => { for (const k of keys) { const v = k.split('.').reduce((o, q) => (o == null ? o : o[q]), P); if (v) return v; } return null; };
const RB = P.RB || await import('../../prototypes/ricks-look/rugby.js'); await RB.init(X);
const B82 = P.B82 || await import('../../prototypes/ricks-look/band1982.js').catch(() => null);
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: RICH, ...spec })); c.qaName = name; return c; };
const rbp = (spec, name, num) => { const c = RB.person({ rich: RICH, ...spec }, { num, prop: name }); c.qaName = name; return c; };

// my light kinds on the page's LOOK table (the page builds ENV from LOOK after the modules)
if (X.LOOK) { const add = BB.looks(THREE, X.LOOK); for (const [k, q] of Object.entries(add)) if (!X.LOOK[k]) X.LOOK[k] = q; }
X.makeEnv && X.makeEnv();
const L_PRESS = X.LOOK.press82 ? 'press82' : 'day', L_PITCH = X.LOOK.pitch ? 'pitch' : 'day', L_DEN = X.LOOK.den82 ? 'den82' : 'room';

// the field: A's stadium (the BEARS end zone at +x), else my end-zone stand-in
let FIELD = pk('sets.FIELD'), MINEF = false;
if (!FIELD) { FIELD = X.addSet('b_endzone', BB.endZone(THREE)); MINEF = true; }
FIELD.userData.cam = FIELD.userData.cam || cam;
const FN = Object.entries(X.SETS).find(([, s]) => s === FIELD)[0];
const L_FIELD = !MINEF && X.LOOK.band82 ? 'band82' : (X.LOOK.field82 ? 'field82' : 'day');
const GL = B82 ? B82.GL : 45.72;
const EW = MINEF ? (x, y, z) => wp(FIELD, V(x, y, z)) : (x, y, z) => wp(FIELD, V(GL - z, y, x));   // my end-zone frame -> world
const D = MINEF ? (dx, dz) => V(dx, 0, dz).normalize() : (dx, dz) => V(-dz, 0, dx).normalize();     // a direction in that frame -> world
const YW = MINEF ? (ry) => ry : (ry) => ry - PI / 2;                                                     // a yaw in that frame -> world
const EO = MINEF ? (x, y, z) => V(x, y, z) : (x, y, z) => V(-z, y, x);                                  // an offset in that frame -> world
// the board: A's (set({ reds, bears, clock, qtr, flash, msg }) through the shot's `board` option), or mine
const BOARDW = wp(FIELD, FIELD.userData.marks.board);
const boardOpt = (f) => (MINEF ? {} : { board: f });
const myBoard = (q) => { if (MINEF) FIELD.userData.state({ cheer: q.cheer ?? 0.5, stand: q.stand ?? 0.5, board: { home: q.bears, away: q.reds, clock: q.clock } }); };

// A's cast (RB people) or stand-ins
const C_ = pk('cast') || {};
const RUNNER = C_.RUNNER || rbp(BB.playerStandSpec('blue', 0), 'b_runner', 26);
const THROW = (C_.THROW && C_.THROW.length >= 3) ? C_.THROW : [1, 2, 3].map(i => rbp(BB.playerStandSpec('blue', i), 'b_throw' + i, 10 + i));
const REDS = (C_.REDS && C_.REDS.length >= 8) ? C_.REDS : [0, 1, 2, 3, 4, 5, 6, 7].map(i => rbp(BB.playerStandSpec('red', i), 'b_red' + i, 40 + i));
const TROMB = C_.TROMB || rbp(BB.tromStandSpec(), 'b_tromb');
const BAND = (C_.BAND && C_.BAND.length >= 12) ? C_.BAND : Array.from({ length: 12 }, (_, i) => rbp(BB.bandStandSpec(i), 'b_band' + i));
const play = pk('helpers.play') || ((c, Q, ex, t, o = {}) => RB.act(c, Q, E(ex), t, o));
const SHAKOS = pk('props.SHAKOS') || [0, 1, 2, 3].map(() => P_(BB.shako(THREE)));
const BALLF = pk('props.BALL') || P_(BB.football(THREE));
const THEIRS = [RUNNER, ...THROW, ...REDS, TROMB, ...BAND];

// my own people
const CALLER = mk(BB.callerSpec(), 'b_caller'); BB.headset(THREE, CALLER);
const SPOT = BB.dress(THREE, mk(BB.spotterSpec(), 'b_spotter'), 'cap');
const REF = BB.dress(THREE, mk(BB.refSpec(), 'b_ref'), 'cap');
const FOOT = mk(BB.footballerSpec(), 'b_footballer');
const FANS = [0, 1].map(i => BB.dress(THREE, mk(BB.fanSpec(i), 'b_fan' + i), 'cap'));
const MINE = [CALLER, SPOT, REF, FOOT, ...FANS];

// my sets
const PRESS = X.addSet('b_press', BB.pressBox(THREE)), PU = PRESS.userData, PM = PU.marks, PW = (x, y, z) => wp(PRESS, V(x, y, z)); PU.cam = cam;
const PITCH = X.addSet('b_pitch', await BB.pitch(THREE, X.A)), QU = PITCH.userData, QW = (x, y, z) => wp(PITCH, V(x, y, z));
const DEN = X.addSet('b_den', BB.den(THREE)), DU = DEN.userData, DM = DU.marks, DW = (x, y, z) => wp(DEN, V(x, y, z));

// props
const MIC = P_(BB.handMic(THREE)), TBB = P_(BB.trombone(THREE)), BALLS = P_(BB.soccerBall(THREE)), QM = P_(BB.qmark(THREE));
const PATHPTS = [[5.5, 11], [3.8, 7.6], [1.4, 5.2], [0.5, 2.6], [-0.5, 0.3], [-0.8, -2.6]].map(([x, z]) => V(x, 0.06, z));
const PATH = P_(BB.ballPath(THREE, PATHPTS.map(p => EW(p.x, p.y, p.z).sub(FIELD.position)))); const PATHO = FIELD.position.clone();
const GR = [0, 1, 2, 3, 4].map(() => P_(BB.ring(THREE, '#5af07a'))), RR = [0, 1, 2, 3].map(() => P_(BB.ring(THREE, '#ff4a3a')));
const PROPS_B = [MIC, TBB, BALLS, QM, PATH, ...GR, ...RR];
resetAll = () => { const r = pk('helpers.reset'); if (r) r(); else RB.clean(); for (const c of [...MINE, ...(r ? [] : THEIRS)]) { P0(c); c.setTalk(null); c.turn = null; }
  for (const p of PROPS_B) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } PATH.position.copy(PATHO); TBB.userData.set({}); PATH.userData.set({ k: 0 }); PU.state({}); QU.state({}); DU.state({}); };

// chips: mine in my range (and nothing else there), then A's / the page's labels before it
const CHIPS = [];
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, txt] of CHIPS) if (t >= a - 0.05 && t < b) return [txt, clamp((t - a + 0.05) / 0.15) * clamp((b - t) / 0.2)]; if (t >= TB(6) - 0.04) return ['', 0]; return prev ? prev(t) : null; }; }

// the aftermath in the end zone (B7, B8b, B8c, B10a, B11 backgrounds): band members scattered and confused, players celebrating or arguing
const SCAT = [[-2.6, -2.2], [2.9, -3.4], [-1.5, -5.4], [4.8, 0.6], [-4.4, 1.4], [0.8, -6.8], [-5.8, -4.4], [6.0, -2.0], [3.6, 5.2], [-3.2, 5.6]];
const aftermath = (t, o = {}) => { const skip = o.skip || [];
  SCAT.forEach(([x, z], i) => { if (skip.includes(i)) return; const c = BAND[i % BAND.length], look = Math.sin(t * (0.9 + 0.13 * i) + i * 1.7), dir = D(Math.sin(i * 2.1 + 0.4 * look), Math.cos(i * 2.1 + 0.4 * look) + 0.6);
    play(c, RB.standQ(EW(x, 0, z), dir, { roll: 0.05 * Math.sin(t * 2 + i) }), [[-9, ['worried', 'surprised', 'sceptical', 'panic'][i % 4]], [TB(7) + 0.9 * (i % 3), ['sceptical', 'worried', 'shock'][i % 3]]], t, { ph: i, play: 0.3 + 0.3 * Math.sin(t * 1.5 + i), turn: 0.6 * look }); });
  if (!o.noRunner) RB.jump(RUNNER, EW(-0.9, 0, -4.6), t, 'laugh', { ph: 0.3, dir: D(0, 1) });
  [[THROW[0], -3.8, -7.4, 0.1], [THROW[1], -2.2, -8.0, 0.55]].forEach(([c, x, z, ph]) => RB.jump(c, EW(x, 0, z), t, 'laugh', { ph, dir: D(0, 1) }));
  [[REDS[1], 7.2, 3.4], [REDS[2], -7.0, -0.6], [REDS[3], 2.4, -8.6]].forEach(([c, x, z], i) => RB.act(c, RB.standQ(EW(x, 0, z), D(-x * 0.1, 1), { roll: 0.08 * Math.sin(t * 1.7 + i) }), [[-9, 'angry'], [TB(7) + 0.6 + 0.4 * i, 'shock'], [TB(8) + 0.5 * i, 'angry']], t, { turn: 0.4 * Math.sin(t * 1.3 + i) })); };
const REFP = [1.3, 0, 2.8];

// ================================================================ [6] the booth: "The Bears have won! The Bears have won!"
const t6 = { the: wt(6, 'The', 0.0), bears: wt(6, 'Bears', 0.1), won: wt(6, 'won', 0.35), the2: wt(6, 'The', 0.55, 2), bears2: wt(6, 'Bears', 0.63, 2), won2: wt(6, 'won', 0.85, 2) };
const CP = PM.caller, leap = t6.bears - 0.1;
// the caller: hunched at the mic, leaps on 'Bears', the fist goes up; the mic stays in his right hand at his mouth
const caller = (t, o = {}) => { const k = ease(leap, leap + 0.22, t), hop = 0.24 * Math.sin(PI * clamp((t - leap) / 0.42)) * (t > leap && t < leap + 0.42 ? 1 : 0) + 0.09 * bump(t, [t6.won - 0.05, t6.won2 - 0.05], 0.32) + (o.bounce ? 0.07 * Math.sin(t * 9) ** 2 : 0);
  const p = PW(CP.x + (o.dx || 0), hop, CP.z + 0.05 * k), up = ease(leap + 0.05, leap + 0.35, t), pump = 0.06 * Math.sin(t * 11) * up;
  CALLER.setTalk(X.talk('caller'));
  pose(CALLER, p, o.ry ?? 0, 'idle', [[-9, 'focus'], [t6.the - 0.02, 'surprised'], [leap + 0.15, 'laugh'], [t6.won + 0.1, 'panic'], [t6.won + 0.45, 'laugh'], [t6.the2, 'surprised'], [t6.bears2 + 0.1, 'laugh'], [t6.won2 + 0.15, 'panic']], t,
    { lean: lerp(0.32, -0.08, k) + 0.03 * Math.sin(t * 7), tilt: 0.06 * Math.sin(t * 3.1) + 0.05 * up * Math.sin(t * 8), nod: 0.06 * bump(t, [t6.won, t6.won2], 0.3), k2cam: o.k2cam,
      L: () => (up < 0.02 ? headW(CALLER, 0.0).add(V(-0.3, 0.02, 0.05)) : headW(CALLER, 0).add(V(lerp(-0.3, -0.36, up), lerp(0.02, 0.5, up) + pump, 0.12))),
      R: () => headW(CALLER, -0.02).add(V(0.13, -0.24, 0.24)) });
  const h = hand(CALLER, 'r'), mouth = headW(CALLER, -0.1).add(V(0.02, 0, 0.16)), ax = mouth.clone().sub(h).normalize();
  MIC.visible = true; MIC.position.copy(h); MIC.quaternion.setFromUnitVectors(V(0, 1, 0), ax); MIC.updateMatrixWorld(true);
  PU.state({ t, cheer: o.cheer ?? lerp(0.25, 1, ease(t6.bears, t6.won + 0.3, t)), stand: lerp(0.2, 1, ease(t6.bears, t6.won2, t)), chair: 0.45 * ease(leap, leap + 0.4, t) }); };
{ const a = TB(6) - 0.02, b = t6.the2 - 0.06;
  shot(a, L_PRESS, camT(a, (t) => snapIn(arcC(PW, t, a, b, [CP.x, 1.52, CP.z], [CP.x + 0.2, 1.62, CP.z + 3.05], 0.14, 0.08, { fov: 40 }), t, t6.won, 5), 'ms'), (u, t) => {
    caller(t);
    pose(SPOT, PW(PM.spotter.x + 0.2, 0, PM.spotter.z), -0.3, 'idle', [[-9, 'focus'], [t6.bears, 'shock'], [t6.won, 'laugh']], t, { tilt: 0.05 * Math.sin(t * 2.6), lean: 0.1 - 0.12 * ease(t6.bears, t6.won, t) });
  }, O({ place: 'b_press', xf: true, focusOn: CALLER }));
  fx(t6.won + 0.04, 'sparkle', () => headW(CALLER, 0.45).add(V(-0.3, 0, 0.15)), 0.6); }
// [6b] over the shoulder, the window and the crowd behind: he bounces beside the spotter, the stands go wild
{ const a = t6.the2 - 0.06, b = TB(7) - 0.02;
  shot(a, L_PRESS, camT(a, (t) => arcC(PW, t, a, b, [-0.45, 1.45, -0.25], [1.9, 1.55, -1.55], -0.12, 0.08, { fov: 46 }), 'ms'), (u, t) => {
    caller(t, { bounce: true, ry: 1.2, cheer: 1, dx: 0.05 });
    const sp = PW(-1.05, 0, -0.3);
    pose(SPOT, sp, 1.0, 'cheer', [[-9, 'laugh'], [t6.won2 - 0.1, 'happy'], [t6.won2 + 0.2, 'laugh']], t, { dy: 0.05 * Math.sin(t * 8 + 1) ** 2, tilt: 0.06 * Math.sin(t * 4) });
  }, O({ place: 'b_press', focusOn: CALLER }));
  fx(t6.won2 + 0.05, 'sparkle', () => headW(CALLER, 0.5).add(V(-0.2, 0, 0.1)), 0.6); }

// ================================================================ [7] the referee among the wreckage: "?"
const t7 = { so: wt(7, 'So', 0.02), why: wt(7, 'why', 0.08), td: wt(7, 'touchdown', 0.3), band: wt(7, 'band', 0.75), count: wt(7, 'count', 0.87) };
const refScratch = (t) => { const p = EW(...REFP), sc = ease(TB(7) + 0.05, t7.why - 0.1, t), rub = 0.035 * Math.sin(t * 15) * sc;
  return pose(REF, p, YW(-0.15), 'idle', [[-9, 'sceptical'], [t7.why, 'surprised'], [t7.td + 0.05, 'sceptical'], [t7.band, 'worried'], [t7.count, 'realise']], t, { tilt: 0.1 * Math.sin(t * 1.9) + 0.06 * sc, nod: 0.04 * Math.sin(t * 2.7),
    R: () => headW(REF, 0.2).add(EO(lerp(0.3, 0.17, sc) + rub, lerp(-0.6, 0, sc), 0.02)), L: () => headW(REF, -0.62).add(EO(-0.22, 0, 0.18)) }); };
{ const a = TB(7) - 0.02, b = TB(8) - 0.02, R3 = REFP;
  shot(a, L_FIELD, camT(a, (t) => arcC(EW, t, a, b, [R3[0] - 0.1, 1.45, R3[2]], [R3[0] + 0.85, 1.6, R3[2] + 3.6], 0.16, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    myBoard({ bears: 25, reds: 20, clock: '0:00' }); aftermath(t); refScratch(t);
    const pop = ease(t7.why - 0.05, t7.why + 0.16, t) * (1 + 0.15 * bump(t, [t7.why + 0.1], 0.3)), q = headW(REF, 0.55).add(D(0.35, 0)).add(V(0, 0.06 * Math.sin(t * 4), 0));
    if (pop > 0.01) { showAt(QM, q, 0, 0, 0, 0.55 * pop); QM.quaternion.copy(cam.quaternion); QM.rotateZ(0.12 * Math.sin(t * 3)); QM.updateMatrixWorld(true); }
  }, O({ place: FN, xf: true, focusOn: REF, ...boardOpt({ reds: 20, bears: 25, clock: '0:00', qtr: 4 }), crowd: { cheer: 0.8, stand: 0.8 } })); }

// ================================================================ [8] you see: the ball path, the referee's reasoning, the red players
const t8 = { see: wt(8, 'see', 0.03), band: wt(8, 'band', 0.08), never: wt(8, 'never', 0.12), touched: wt(8, 'touched', 0.16), ball: wt(8, 'ball', 0.2), and: wt(8, 'And', 0.26), referee: wt(8, 'referee', 0.29), runner: wt(8, 'runner', 0.41),
  hadnt: wt(8, "hadn't", 0.44), scored: wt(8, 'scored', 0.48), hed: wt(8, "he'd", 0.55), td: wt(8, 'touchdown', 0.63), anyway: wt(8, 'anyway', 0.68), because: wt(8, 'because', 0.75), other: wt(8, 'other', 0.79), players: wt(8, 'players', 0.86), run: wt(8, 'run', 0.9), too: wt(8, 'too', 0.95) };
// [8a] the replay: the path draws through the band behind the runner, rings pop under the band members on 'never'
{ const a = TB(8) - 0.02, b = t8.and - 0.04, r0 = a + 0.1, r1 = t8.and - 0.2, PU8 = PATH.userData, LEN = PU8.len;
  const kAt = (t) => clamp((t - r0) / (r1 - r0)), pathW = (k) => PU8.at(k).add(PATHO);
  const sides = [0.2, 0.34, 0.5, 0.64, 0.8].map((k, i) => { const p = pathW(k), p2 = pathW(Math.min(1, k + 0.02)), d = p2.clone().sub(p).setY(0).normalize(), n = V(-d.z, 0, d.x).multiplyScalar(i % 2 ? 1.7 : -1.7); return p.clone().add(n).setY(0); });
  shot(a, L_FIELD, camT(a, (t) => { const k = ease(a, b, t); return { p: EW(lerp(9.4, 8.4, k), lerp(7.0, 6.4, k), lerp(8.6, 7.2, k)), l: EW(lerp(2.6, 0.0, k), 0.3, lerp(6.6, 1.0, k)), fov: 44 }; }, 'ws'), (u, t) => {
    myBoard({ bears: 19, reds: 20, clock: '0:00' }); const k = kAt(t); PATH.visible = true; PU8.set({ k, glow: bump(t, [r1], 0.5) });
    const d0 = k * LEN, pp = pathW(k).setY(0), pn = pathW(Math.min(1, k + 0.01)).setY(0), dir = pn.clone().sub(pp); if (dir.lengthSq() < 1e-6) dir.copy(D(0, -1));
    if (k < 0.999) RB.run(RUNNER, pp, dir, d0, 'focus', t, { ball: BALLF }); else RB.jump(RUNNER, pp, t, 'laugh', { dir: D(0, 1) });
    sides.forEach((p, i) => { const c = BAND[i], look = Math.sin(t * 1.3 + i); play(c, RB.standQ(p, D(0.3 * look, 1)), [[-9, 'surprised'], [t8.never + 0.1 * i, 'sceptical']], t, { ph: i, turn: 0.5 * look });
      const rk = clamp((t - (t8.never - 0.05 + 0.08 * i)) / 0.3); if (rk > 0) { showAt(GR[i], p.clone().add(V(0, 0.01, 0))); GR[i].userData.set({ k: rk, pulse: t + i }); } });
  }, O({ place: FN, xf: true, dofType: 'ws', focusOn: RUNNER, ...boardOpt({ reds: 20, bears: 19, clock: '0:00', qtr: 4 }), crowd: { cheer: 0.5, stand: 0.6 } }));
  fx(r1, 'glow', () => pathW(1).add(V(0, 0.5, 0)), 0.9); CHIPS.push([t8.never - 0.05, t8.and - 0.08, 'NO *TOUCH*']); }
// [8b] the referee explains: finger up on 'referee', points back at the play on 'runner', wags on "hadn't"
{ const a = t8.and - 0.04, b = t8.hed - 0.04, R3 = REFP;
  shot(a, L_FIELD, camT(a, (t) => arcC(EW, t, a, b, [R3[0], 1.5, R3[2]], [R3[0] - 0.8, 1.58, R3[2] + 3.0], -0.3, 0.14, { fov: 40 }), 'ms'), (u, t) => {
    myBoard({ bears: 25, reds: 20, clock: '0:00' }); aftermath(t);
    const up = ease(t8.referee - 0.2, t8.referee + 0.05, t) * (1 - ease(t8.runner - 0.2, t8.runner, t)), pt = ease(t8.runner - 0.15, t8.runner + 0.1, t) * (1 - ease(t8.hadnt - 0.1, t8.hadnt + 0.05, t)), wag = ease(t8.hadnt - 0.1, t8.hadnt + 0.05, t), w = 0.05 * Math.sin(t * 16) * wag, beat = 0.09 * Math.sin(t * 6.5), sway = 0.08 * Math.sin(t * 2.3);
    pose(REF, EW(...R3), YW(0.2), 'idle', [[-9, 'stern'], [t8.referee, 'focus'], [t8.runner, 'sceptical'], [t8.hadnt, 'stern'], [t8.scored, 'grin']], t, { tilt: 0.1 * Math.sin(t * 2.2), nod: 0.08 * bump(t, [t8.referee, t8.hadnt, t8.scored], 0.3) + 0.04 * Math.sin(t * 5), lean: 0.05 * Math.sin(t * 1.6), roll: sway,
      R: () => headW(REF, 0).add(EO(lerp(0.34, 0.42, Math.max(up, wag)) + w + beat * (1 - Math.max(up, wag)), lerp(-0.4, 0.28, Math.max(up, wag)) + beat, 0.16)),
      L: () => headW(REF, 0).add(EO(lerp(-0.34, -0.55, pt) - 0.06 * Math.sin(t * 4.1), lerp(-0.45, -0.05, pt) + 0.08 * Math.sin(t * 4.1 + 1), lerp(0.18, 0.0, pt))) });
  }, O({ place: FN, focusOn: REF, ...boardOpt({ reds: 20, bears: 25, clock: '0:00', qtr: 4 }), crowd: { cheer: 0.6, stand: 0.7 } })); }
// [8c] low: TOUCHDOWN, both arms straight up on 'touchdown'
{ const a = t8.hed - 0.04, b = t8.because - 0.05, R3 = REFP, sig = t8.td - 0.12;
  shot(a, L_FIELD, camT(a, (t) => snapIn(arcC(EW, t, a, b, [R3[0], 1.85, R3[2]], [R3[0] + 0.7, 0.75, R3[2] + 3.7], 0.14, 0.08, { fov: 44 }), t, t8.td, 4), 'ms'), (u, t) => {
    myBoard({ bears: 25, reds: 20, clock: '0:00' }); aftermath(t, { skip: [8, 9] });
    const k = ease(sig - 0.25, sig + 0.12, t), sh = 0.02 * Math.sin(t * 9) * k;
    pose(REF, EW(...R3), YW(-0.1), 'idle', [[-9, 'focus'], [sig - 0.1, 'stern'], [sig + 0.15, 'grin'], [t8.anyway, 'happy']], t, { tilt: 0.04 * Math.sin(t * 2), nod: -0.08 * k, dy: 0.02 * k,
      R: () => headW(REF, lerp(-0.6, 0.58, k) + sh).add(EO(lerp(0.28, 0.44, k), 0, lerp(0.12, 0.05, k))), L: () => headW(REF, lerp(-0.6, 0.58, k) - sh).add(EO(lerp(-0.28, -0.44, k), 0, lerp(0.12, 0.05, k))) });
  }, O({ place: FN, focusOn: REF, ...boardOpt({ reds: 20, bears: 25, clock: '0:00', qtr: 4, msg: 'TOUCHDOWN' }), crowd: (t) => ({ cheer: 0.6 + 0.4 * ease(sig, sig + 0.3, t), stand: 0.9 }) }));
  fx(sig + 0.16, 'sparkle', () => headW(REF, 0.75), 0.7); }
// [8d] the red players who ran on from their sideline, red rings under them
{ const a = t8.because - 0.05, b = TB(9) - 0.02, RUN = [[27.5, 7.2, 14.5, 6.0], [28.5, 11.5, 16.0, 12.0], [27.0, 16.0, 17.2, 17.5], [29.0, 3.4, 18.2, 1.6]], sp = 4.4;
  shot(a, L_FIELD, camT(a, (t) => { const k = ease(a, b, t); return { p: EW(lerp(13.5, 11.5, k), 1.7, lerp(18.8, 18.2, k)), l: EW(lerp(21.0, 18.6, k), 1.0, lerp(10.5, 10.0, k)), fov: 44 }; }, 'ws'), (u, t) => {
    myBoard({ bears: 25, reds: 20, clock: '0:00' });
    RUN.forEach(([x0, z0, x1, z1], i) => { const c = REDS[4 + i], A0 = EW(x0, 0, z0), B0 = EW(x1, 0, z1), L = A0.distanceTo(B0), tt = t - (a - 0.5 - 0.15 * i), k = clamp(tt * sp / L), p = A0.clone().lerp(B0, k), dir = B0.clone().sub(A0);
      RB.run(c, p, dir, k * L, [[-9, 'angry'], [t8.players + 0.1 * i, 'grin']], t, { ph: i * 0.3 });
      const rk = clamp((t - (t8.other - 0.1 + 0.1 * i)) / 0.3); if (rk > 0) { showAt(RR[i], p.clone().add(V(0, 0.01, 0))); RR[i].userData.set({ k: rk, pulse: t + i }); } });
    // the red bench on the sideline behind them, waving them on
    [REDS[1], REDS[2]].forEach((c, i) => RB.jump(c, EW(26.0 + i * 0.9, 0, 9.5 + i * 3.6), t, 'laugh', { ph: 0.4 * i, dir: D(-1, 0.2) }));
  }, O({ place: FN, dofType: 'ws', focusOn: REDS[5], ...boardOpt({ reds: 20, bears: 25, clock: '0:00', qtr: 4 }), crowd: { cheer: 0.9, stand: 0.9 } }));
  CHIPS.push([t8.other - 0.1, TB(9) - 0.08, '*REDS* ON THE FIELD']); }

// ================================================================ [9] the analogy: celebrating early, then standing in your own net
const t9 = { like: wt(9, 'like', 0.03), cel: wt(9, 'celebrating', 0.1), goal: wt(9, 'goal', 0.25), before: wt(9, 'before', 0.33), ball: wt(9, 'ball', 0.43), and: wt(9, 'and', 0.6), standing: wt(9, 'standing', 0.7), own: wt(9, 'own', 0.86), net: wt(9, 'net', 0.92) };
// the ball: rolls from the field toward the goal, past him, into the net by 'own' (pure function of t)
const bIn = t9.own + 0.05, BA = V(2.2, 0.11, 7.0), BZ = V(0.6, 0.11, -1.6), BT0 = TB(9) - 0.4;
const ballAt = (t) => { if (t <= bIn) return BA.clone().lerp(BZ, clamp((t - BT0) / (bIn - BT0))); const s = t - bIn; return BZ.clone().add(V(-0.05 * s, 0, -0.35 * (1 - Math.exp(-s * 5)))); };
const rollBall = (t) => { const p = ballAt(t); showAt(BALLS, QW(p.x, p.y, p.z)); BALLS.userData.spin.rotation.set(-p.z / 0.11, 0, p.x / 0.11); };
// the footballer: walks backwards toward his goal with both arms up, then stands in the net
const FA = V(0.9, 0, 5.0), FB = V(-0.15, 0, -0.4), wEnd = t9.and + 0.35;
const footAt = (t) => { const k = clamp((t - (TB(9) - 0.3)) / (wEnd - (TB(9) - 0.3))), p = FA.clone().lerp(FB, k), L = FA.distanceTo(FB), wave = 0.05 * Math.sin(t * 10);
  const arms = { L: () => headW(FOOT, 0.42).add(V(-0.32 + wave, 0.04 * Math.sin(t * 8), 0.08)), R: () => headW(FOOT, 0.42).add(V(0.32 - wave, 0.04 * Math.sin(t * 8 + 1), 0.08)) };
  const shock = ease(t9.own + 0.1, t9.own + 0.35, t), down = { L: () => headW(FOOT, lerp(0.42, -0.2, shock)).add(V(-0.3, 0, lerp(0.08, 0.22, shock))), R: () => headW(FOOT, lerp(0.42, -0.2, shock)).add(V(0.3, 0, lerp(0.08, 0.22, shock))) };
  const ex = [[-9, 'happy'], [t9.cel, 'laugh'], [t9.goal + 0.2, 'grin'], [t9.before + 0.1, 'laugh'], [t9.and, 'grin'], [t9.standing + 0.1, 'laugh'], [t9.own + 0.12, 'shock'], [t9.net + 0.2, 'panic']];
  const yaw = Math.atan2(FB.x - FA.x, FB.z - FA.z);
  void yaw; if (t < wEnd) { const q = { still: true, dist: k * L, dir: PI }; X.place(FOOT, QW(p.x, 0, p.z), 0.15, 'walk', E(ex), t, q); q.dir = PI - FOOT.root.rotation.y + 0.15 * 0; q.hl = inv(FOOT, arms.L()); q.hr = inv(FOOT, arms.R()); FOOT.pose('walk', t, q); FOOT.head.rotation.z += 0.06 * Math.sin(t * 5); FOOT.root.updateMatrixWorld(true); return FOOT; }
  return pose(FOOT, QW(FB.x, 0, FB.z), 0, 'idle', ex, t, { ...(shock > 0 ? down : arms), tilt: 0.06 * Math.sin(t * 4), nod: 0.2 * shock, dy: 0.02 * Math.sin(t * 9) ** 2 * (1 - shock) }); };
{ const a = TB(9) - 0.02, b = t9.and - 0.04;
  shot(a, L_PITCH, camT(a, (t) => arcC(QW, t, a, b, [0.8, 1.2, 3.4], [1.6, 1.35, 7.6], 0.16, 0.12, { fov: 42 }), 'ms'), (u, t) => {
    footAt(t); rollBall(t); QU.state({});
  }, O({ place: 'b_pitch', xf: true, focusOn: FOOT })); CHIPS.push([t9.cel - 0.05, t9.and - 0.08, 'TOO *EARLY*']); }
{ const a = t9.and - 0.04, b = TB(10) - 0.02;
  shot(a, L_PITCH, camT(a, (t) => snapIn(arcC(QW, t, a, b, [0.1, 1.15, -0.6], [0.9, 1.05, 3.6], -0.14, 0.1, { fov: 44 }), t, t9.own + 0.08, 4), 'ms'), (u, t) => {
    footAt(t); rollBall(t); const bl = t > bIn ? Math.exp(-(t - bIn) * 3) * Math.sin(Math.min(PI / 2, (t - bIn) * 14)) : 0; QU.state({ bulge: bl, at: [0.55, 0.15] });
  }, O({ place: 'b_pitch', focusOn: FOOT }));
  fx(bIn + 0.02, 'impact', () => QW(0.6, 0.35, -1.7), 0.7); CHIPS.push([t9.own - 0.05, TB(10) - 0.06, 'OWN *NET*']); }

// ================================================================ [10] 25-20; still arguing about a knee
const t10 = { final: wt(10, 'final', 0.03), score: wt(10, 'score', 0.1), tf: wt(10, 'twenty-five', 0.2), to: wt(10, 'to', 0.3), twenty: wt(10, 'twenty', 0.33), and: wt(10, 'And', 0.45), people: wt(10, 'people', 0.48), argue: wt(10, 'argue', 0.6),
  one: wt(10, 'one', 0.7), knee: wt(10, 'knee', 0.8), down: wt(10, 'down', 0.9) };
// [10a] the blue players celebrate; the camera cranes up to the board, 19 flips to 25 on 'twenty-five'
{ const a = TB(10) - 0.02, b = t10.and - 0.04, flip = t10.tf - 0.05;
  const bstate = (t) => ({ reds: 20, bears: t < flip ? 19 : 25, clock: '0:00', qtr: 4, msg: 'FINAL', flash: Math.max(bump(t, [flip], 0.5), t > flip + 0.4 ? 0.55 * Math.sin((t - flip) * 5) ** 2 : 0) });
  shot(a, L_FIELD, camT(a, (t) => { const k = ease(a + 0.1, flip + 0.15, t), c0 = { p: EW(0.6, 1.15, 7.2), l: EW(0.2, 1.5, 1.6), fov: 42 }, c1 = { p: EW(0.9, 1.6 + 0.9 * clamp(t - flip), 9.0 - 2.2 * clamp(t - flip)), l: BOARDW.clone().add(EO(3.4 * ease(flip + 0.2, flip + 1.5, t), 0, 0)), fov: 40 - 3 * clamp(t - flip) }; return mixCam(c0, c1, k); }, 'ws'), (u, t) => {
    myBoard({ ...bstate(t) });
    [[RUNNER, -0.9, 1.4, 0.0], [THROW[0], 1.0, 2.4, 0.45], [THROW[1], 2.4, 0.8, 0.2], [THROW[2], -2.7, 2.9, 0.7]].forEach(([c, x, z, ph]) => RB.jump(c, EW(x, 0, z), t, 'laugh', { ph, dir: D(0, 1) }));
    aftermath(t, { noRunner: true, skip: [3, 4, 8, 9] });
  }, O({ place: FN, xf: true, dofType: 'ws', focusOn: RUNNER, ...boardOpt(bstate), crowd: { cheer: 1, stand: 1 } }));
  fx(flip + 0.05, 'flash', () => BOARDW.clone().add(V(0, 0, 2)), 1.4); }
// [10b] the den, today: two fans argue in front of the paused replay
{ const a = t10.and - 0.04, b = t10.one - 0.05, L0 = DM.fanL, R0 = DM.fanR;
  shot(a, L_DEN, camT(a, (t) => arcC(DW, t, a, b, [0, 1.42, 0.3], [0.25, 1.55, 3.3], 0.14, 0.1, { fov: 40 }), 'ms'), (u, t) => {
    DU.state({ t, replay: { zoom: 0, ring: 0, down: 0 } });
    const jab = 0.05 * Math.sin(t * 13), pt = ease(a + 0.1, t10.people, t);
    pose(FANS[1], DW(R0.x, 0, R0.z), -0.55, 'idle', [[-9, 'angry'], [t10.people, 'stern'], [t10.argue, 'angry'], [t10.argue + 0.4, 'shock']], t, { tilt: 0.07 * Math.sin(t * 3.1), lean: 0.06,
      R: () => headW(FANS[1], 0.05).add(V(lerp(0.3, 0.45, pt) + jab, lerp(-0.5, 0.15, pt), lerp(0.1, -0.2, pt))), L: () => headW(FANS[1], -0.6).add(V(-0.25, 0, 0.18)) });
    const no = ease(t10.people - 0.2, t10.argue, t), sw = 0.08 * Math.sin(t * 9) * no;
    pose(FANS[0], DW(L0.x, 0, L0.z), 0.55, 'idle', [[-9, 'sceptical'], [t10.people + 0.1, 'angry'], [t10.argue + 0.2, 'laugh'], [t10.argue + 0.5, 'angry']], t, { tilt: -0.06 * Math.sin(t * 2.7), nod: 0.05 * Math.sin(t * 6) * no,
      L: () => headW(FANS[0], lerp(-0.6, -0.05, no)).add(V(-0.34 - sw, 0, 0.2)), R: () => headW(FANS[0], lerp(-0.6, -0.05, no)).add(V(0.34 + sw, 0, 0.2)) });
  }, O({ place: 'b_den', xf: true, focusOn: FANS[1] })); CHIPS.push([t10.and, t10.one - 0.08, 'TODAY']); }
// [10c] the TV: the replay zooms on the knee, the ring draws, DOWN? pops on 'knee'
{ const a = t10.one - 0.05, b = TB(11) - 0.02, T_ = DM.tv, aim = [T_.x + 0.04, T_.y - 0.05, T_.z];
  shot(a, L_DEN, camT(a, (t) => { const k = ease(a, b, t); return { p: DW(aim[0] + 0.05, aim[1] + 0.02, aim[2] + lerp(2.6, 2.05, k)), l: DW(...aim), fov: 40 }; }, 'insert'), (u, t) => {
    DU.state({ t, replay: { zoom: ease(a, t10.knee, t), ring: clamp((t - (t10.knee - 0.2)) / 0.35), down: clamp((t - (t10.knee - 0.05)) / 0.3) } });
  }, O({ place: 'b_den', dofType: 'insert' })); }

// ================================================================ [11] the trombonist sits up with his bent trombone
const t11 = { fair: wt(11, 'Fair', 0.03), td: wt(11, 'touchdown', 0.15), or: wt(11, 'or', 0.4), should: wt(11, 'should', 0.5), canc: wt(11, 'cancelled', 0.75) };
const TP = V(-0.6, 0, -1.5);
{ const a = TB(11) - 0.02, b = DUR, up0 = a + 0.05, up1 = a + 0.6;
  const EX11 = [[-9, 'pain'], [up0 + 0.3, 'surprised'], [t11.td, 'sad'], [t11.or + 0.1, 'worried'], [t11.canc, 'resigned'], [t11.canc + 0.35, 'sceptical']];
  shot(a, L_FIELD, camT(a, (t) => arcC(EW, t, a, b, [TP.x + 0.05, 0.7, TP.z + 0.3], [TP.x + 0.6, 0.6, TP.z + 3.1], 0.16, 0.12, { fov: 40 }), 'ms'), (u, t) => {
    myBoard({ bears: 25, reds: 20, clock: '0:00' }); aftermath(t, { skip: [0, 2] });
    const s = ease(up0, up1, t), lift = ease(t11.or - 0.2, t11.or + 0.15, t), shrug = bump(t, [t11.canc - 0.05], 0.6);
    const po = { lie: lerp(1.35, 0.42, s), seat: 0.13, chin: lerp(0.5, 0.0, s), tilt: 0.08 * Math.sin(t * 2.4) + 0.06 * shrug };
    pose(TROMB, EW(TP.x, 0, TP.z), YW(0), 'lie', EX11, t, po);
    // the bent trombone: lifted off the grass beside him into both hands, bell up, toward the lens on 'or'
    TBB.userData.set({ bend: 1 }); TROMB.body.updateMatrixWorld(true);
    const rest = EW(TP.x + 1.4, 0.06, TP.z + 0.3), held = TROMB.body.localToWorld(V(0.02, lerp(0.9, 0.97, lift) + 0.03 * shrug, lerp(0.3, 0.36, lift))), kt = ease(up0 + 0.15, up1 + 0.1, t), hp = rest.clone().lerp(held, kt).add(V(0, 0.45 * Math.sin(PI * kt), 0));
    TBB.visible = true; TBB.position.copy(hp); TBB.quaternion.copy(cam.quaternion); TBB.rotateY(PI / 2 + 0.12 * Math.sin(t * 1.3)); TBB.rotateX(-lerp(0.1, 0.35, lift)); TBB.translateZ(-0.12); TBB.updateMatrixWorld(true);
    pose(TROMB, EW(TP.x, 0, TP.z), YW(0), 'lie', EX11, t, { ...po, L: () => TBB.userData.gripAt('l'), R: () => TBB.userData.gripAt('r') });
    if (TROMB.userData.shako) TROMB.userData.shako.visible = false;
    SHAKOS.slice(0, 3).forEach((h, i) => { const [x, z] = [[0.5, -0.7], [-1.6, -0.6], [0.9, -2.9]][i]; showAt(h, EW(TP.x + x, 0.0, TP.z + z), PI / 2 - 0.2 * i, 0.5 * i, 0); });
  }, O({ place: FN, xf: true, focusOn: TROMB, ...boardOpt({ reds: 20, bears: 25, clock: '0:00', qtr: 4, msg: 'FINAL' }), crowd: { cheer: 0.7, stand: 0.8 } }));
  fx(up0 + 0.2, 'dust', () => EW(TP.x, 0.1, TP.z - 0.2), 0.6); CHIPS.push([t11.fair - 0.05, DUR + 1, 'FAIR, OR *CANCEL* IT?']); }
}
