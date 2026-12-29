// Ep 047 shots, beats 6-14 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [6]  B1a the side stand booing (thumbs down), the camera trucking along it;  B1b two front-row fans: one shouts through his
//          hands, one throws a paper cup on 'throw', programmes and cups rain onto the court;  B2 tracking along the front
//          row: a fan lifts his newspaper on 'reading', one asleep, one reading, the upper stand half newspapers
// [7]  B3a the scoreboard: the game clock ticks 0:07 -> 0:06 on 'six';  B3b Foust cuts to the basket, takes the pass on
//          'finally', lays it in over Mikan's arms on 'shoots' (the camera tracking ahead of him);  B4a the board flips
//          17 -> 19 on 'nineteen';  B4b the Pistons celebrate, Mikan stunned, the camera glides up to the board where a
//          LOWEST SCORE EVER ribbon drops on 'lowest'
// [8]  B5a a lonely newspaper tumbles across the empty court (tracking low);  B5b it settles, BORING! reads, '?' on 'saving'
// [9]  B6a the stand empties, seats going bare in a sweep;  B6b front-row fans stomp off;  B7 (xf) Biasone's office: he reads
//          box scores, looks up on 'Biasone', sits on 'sat' and scribbles
// [10] B8a-c the chalkboard: 48 MIN = 2,880 SEC / ÷ 120 SHOTS / = 24 SEC written on the words, the answer circled
// [11] B9a (xf) a red 24 clock lowers onto the backboard and lights on 'clock';  B9b a player dribbles while it counts 24 -> 0;
//          B9c BZZT at 0, the ref takes the ball and hands it to the other team on 'lose'
// [12] B10a (xf) the quiz set, BOB slaps his buzzer on 'buzzer';  B10b ANNE hesitates while the dial counts down;  B10c BZZT,
//          red X, the host points to BOB
// [13] B11a (xf) 1954: players racing end to end under the shot clocks;  B11b the board races 79 -> 93, +14 on 'fourteen';
//          B11c (xf) a bright modern arena, a fast break and a dunk under the glowing clock;  B12 (xf) back to the 1950 frozen game
// [14] B13 the Pistons player from the hook, holding the ball, shrugging to the lens; the crowd behind split BOO / CHEER.
// Sets: CB.court (1950 / modern / quiz) from prototypes/ricks-look/court1950b.js; agent A's arena / cast through X.P047 or
// court1950.js once READY (stand-ins until then).
import * as CB from '../../prototypes/ricks-look/court1950b.js';
import { fanSpec } from '../../prototypes/ricks-look/ballpark1938.js';
import * as BB from '../../prototypes/ricks-look/browns1951b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, fx, DUR, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const NB = X.TL.beats.length;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const yawOf = (d) => Math.atan2(d.x, d.z);
const O = (o = {}) => { const q = { dofType: 'ms', noDutch: true, noFit: true, ...o }; if (q.crowd) { const f = q.crowd; q.crowd = (t) => { const c = typeof f === 'function' ? f(t) : f; return PA_ && PA_.sets.arena === X.SETS[q.place] ? { ...c, bored: c.sleep ?? 0 } : c; }; if (PA_ && PA_.sets.arena === X.SETS[q.place] && (q.crowd(0).gone || 0) >= 1) q.crowdOff = true; } return q; };
const PA_ = X.P047 && X.P047.sets && X.P047.sets.arena && X.P047.cast ? X.P047 : null;
const Vl = (a, b, k) => a.clone().lerp(b, k);

// ---------------- agent A's module (READY) / X.P047 / stand-ins ----------------
let A1 = null;
try { const src = await (await fetch('../../prototypes/ricks-look/court1950.js', { cache: 'no-store' })).text(); if (/^\s*\/\/\s*READY:/.test(src.split('\n')[0] || '')) A1 = await import('../../prototypes/ricks-look/court1950.js'); } catch (e) { A1 = null; }
const P = X.P047 || null;
const pk = (...keys) => { if (!P) return null; for (const k of keys) { const v = k.split('.').reduce((o, q) => (o == null ? o : o[q]), P); if (v) return v; } return null; };

// ---------------- sets ----------------
const AR = X.addSet('b_court', CB.court(THREE, { shotClocks: true })), N_AR = 'b_court'; AR.userData.cam = cam;
const MOD = X.addSet('b_modern', CB.court(THREE, { modern: true, seed: 48 })), N_MOD = 'b_modern'; MOD.userData.cam = cam;
const QZ = X.addSet('b_quiz', CB.quizSet(THREE)), N_QZ = 'b_quiz';
const OFF = X.addSet('b_office', BB.leagueOffice(THREE)), N_OFF = 'b_office';
const PA = PA_;   // agent A's arena + cast (shots_a.js ran first)
const G1 = PA ? PA.sets.arena : AR, N1 = PA ? PA.names.arena : N_AR; G1.userData.cam = G1.userData.cam || cam;
const AW1 = (x, y, z) => wp(G1, V(x, y, z));
const AW = (x, y, z) => wp(AR, V(x, y, z)), MW = (x, y, z) => wp(MOD, V(x, y, z)), QW = (x, y, z) => wp(QZ, V(x, y, z)), OW = (x, y, z) => wp(OFF, V(x, y, z));
const clocks = (G, on) => (G.userData.clocks || []).forEach(c => (c.visible = on));
const RIMX = CB.RIM_X, RIMY = CB.RIM_Y, SEAT = CB.SEAT_H, FZ0 = CB.STAND_Z + 0.3;   // my front-row bench: seat centre z (+z stand), seat top y
// front-row fans: on my bench (b_court), or on the first step of A's +z stand (seat 1.25, legs tucked behind its front wall)
const FROW = (G) => (PA && G === G1 ? { y: 0.8, z: 10.66, tuck: true } : { y: 0, z: FZ0, tuck: false });
const FZ = FROW(G1).z, FY = FROW(G1).y;
// scoreboard: mine (split-flap, hanging) or A's end-wall board
const score1 = (q) => { if (!PA) return AR.userData.score(q); const cur = { l: 'FT WAYNE', r: 'MINNEAPOLIS', ls: q.h, rs: q.a, clock: q.clock, text: (q.banner || 0) > 0.4 ? 'LOWEST SCORE EVER' : q.final ? 'FINAL' : '4TH QTR' };
  if (q.hPrev !== undefined && (q.k ?? 1) < 1) G1.userData.board(cur, clamp(q.k), { ...cur, ls: q.hPrev, text: '4TH QTR' }); else G1.userData.board(cur, 1); };
const crowd1 = (f) => (t) => { const q = typeof f === 'function' ? f(t) : f; return PA ? { ...q, bored: q.sleep ?? q.bored ?? 0 } : q; };

// ---------------- cast ----------------
const mkC = async (spec, o = {}) => { const c = X.addCast(makeSticky(THREE, spec)); if (spec._cb) CB.vest(THREE, c); if (o.scale) c.root.scale.setScalar(o.scale); return c; };
const AC = PA ? PA.cast : null;
const HOLDER = AC ? AC.H : await mkC(CB.pistonSpec(0));
const FOUST = AC ? AC.P[1] : await mkC(CB.pistonSpec(1, { _cb: { text: 'FW', num: '14', color: '#ffffff', stroke: '#17121c' } }));
const PASSER = AC ? AC.P[0] : await mkC(CB.pistonSpec(2)), PIST3 = AC ? AC.P[2] : await mkC(CB.pistonSpec(3));
const MSC = 1.14;
const MIKAN = AC ? AC.MK : await mkC(CB.mikanSpec(), { scale: MSC }); const MIKAN_S = MIKAN.root.scale.x || 1;
const LAK = AC ? AC.L.slice(0, 2) : await Promise.all([0, 1].map(i => mkC(CB.lakerSpec(i))));
const REF = AC ? AC.REF : await mkC(CB.refSpec());
const FANS = await Promise.all([0, 1, 2, 3, 4, 5].map(i => mkC(fanSpec(i + 1))));
const BIAS = await mkC(A1 && A1.biasoneSpec ? A1.biasoneSpec() : CB.biasoneSpec());
const HOST = await mkC(CB.hostSpec()), CON = await Promise.all([0, 1].map(i => mkC(CB.contestantSpec(i))));
const MODP = await Promise.all([0, 1, 2].map(i => mkC(CB.modernSpec(i, i < 2 ? 'BLUE' : 'RED'))));

// ---------------- props ----------------
const BALL = X.addProp(CB.basketball(THREE, { r: 0.125 })), BR = 0.125;
const CUPS = [0, 1, 2].map(i => P_(CB.cup(THREE, i))), PROGS = [0, 1, 2].map(i => P_(CB.programme(THREE, i)));
const PAPERS = [0, 1].map(() => P_(CB.newspaper(THREE, { w: 0.56 })));
const BIGPAPER = P_(CB.newspaper(THREE, { w: 0.9 }));
const QM = X.addProp(CB.qPop(THREE, '?', { h: 0.62 })); const QSH = X.addProp(CB.inkShield(THREE, QM));
const showQ = (pos, q, h = 1) => { QM.visible = q > 0.01; QM.position.copy(pos); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * h)); QSH.visible = QM.visible; };

// ---------------- moves ----------------
const scaleOf = (c) => c.root.scale.x || 1;
const stroll = (c, p, yaw, dist, t, expr, o = {}) => { c.root.visible = true; c.root.position.copy(p); c.root.rotation.set(0, yaw, 0); c.face2cam(cam, o.k2cam ?? 0.55);
  c.pose(o.run ? 'run' : 'walk', t, { dir: 0, dist: dist / scaleOf(c), step: o.step, ...o }); c.face(expr, t, 0, o); c.root.updateMatrixWorld(true); };
const ballAt = (p, t, spin = 0) => { BALL.visible = true; BALL.position.copy(p); BALL.userData.set({ rx: spin * 1.0, rz: spin * 0.4 }); };
const holdBall = (c, t) => { c.root.updateMatrixWorld(true); const a = hw(c, 'l'), b = hw(c, 'r'), m = a.lerp(b, 0.5), f = V(0, 0, 1).applyQuaternion(c.root.quaternion); ballAt(m.addScaledVector(f, 0.05), t); };
const HOLDP = { hl: [-0.15, 1.08, 0.3], hr: [0.15, 1.08, 0.3] };   // both hands on the ball at the chest
const arc = (a, b, t0, t1, t, h = 0.6) => { const k = clamp((t - t0) / (t1 - t0)), p = Vl(a, b, k); p.y += h * Math.sin(Math.PI * k); return p; };
const sitFan = (c, x, t, expr, o = {}) => { const G = o.G || G1, F = FROW(G); place(c, wp(G, V(x, F.y, F.z)), Math.PI + (o.yaw || 0), o.pose || 'sit', expr, t, { seat: SEAT, edge: F.tuck ? 0.12 : 0.16, tuck: F.tuck, k2cam: o.k2cam ?? 0.5, ph: o.ph ?? x, ...o }); };

// ===================================================================================================================
// [6] "Seven thousand fans boo, shout, and throw things. Some start reading their newspapers."
const T6 = TB(6), Tshout = wt(6, 'shout', 0.3), Tthrow = wt(6, 'throw', 0.45), Tsome = wt(6, 'Some', 0.6), Tread = wt(6, 'reading', 0.75), T7 = TB(7);
const crowdBoo = (t) => ({ boo: 0.72, cheer: 0.0, paper: 0.06, sleep: 0.02, stand: 0.25 });
const booers = (t, o = {}) => { const xs = o.xs || [-4.4, -3.4, -2.3, -1.3, -0.3, 0.8];
  FANS.forEach((c, i) => { const x = xs[i]; if (x === undefined) { c.root.visible = false; return; } const sh = Math.sin(t * 9 + i * 1.7) * 0.05;
    sitFan(c, x, t, i % 3 === 1 ? 'angry' : 'shock', { hl: [-0.36, 0.98 + sh, 0.34], hr: [0.36, 0.98 - sh, 0.34], ph: i, still: true }); }); };
// B1a: the stand booing, trucking along it
{ const t0 = T6, t1 = Tshout;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.3, t1 + 0.3, t); return { p: AW1(lerp(-5.0, -2.4, k), 1.9 + FY * 0.4, 5.0), l: AW1(lerp(-4.0, -1.5, k), 3.4, 15.5) }; }, 'fs'),
    (u, t) => { clocks(AR, false); booers(t); }, O({ place: N1, dofType: 'wide', crowd: crowdBoo })); }
// B1b: two fans close: a shout through cupped hands, a cup thrown on 'throw'; programmes and cups rain onto the court
const THROWS = [{ a: null, b: AW1(-0.6, 0.05, 6.2), t0: Tthrow, d: 0.62, h: 1.0, o: CUPS[0] }, { a: AW1(0.9, 3.2, 13.6), b: AW1(1.4, 0.02, 7.0), t0: Tthrow + 0.12, d: 0.9, h: 1.2, o: PROGS[0] },
  { a: AW1(-2.6, 2.8, 12.8), b: AW1(-1.9, 0.05, 6.6), t0: Tthrow + 0.3, d: 0.85, h: 1.0, o: CUPS[1] }, { a: AW1(-0.2, 4.2, 15.0), b: AW1(0.2, 0.02, 7.4), t0: Tthrow + 0.45, d: 1.0, h: 1.2, o: PROGS[1] }];
const thrower = (t) => { const k = ease(Tthrow - 0.38, Tthrow + 0.1, t), a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
  return [0.3 - b * 0.08, 1.02 + a * 0.48 - b * 0.2, 0.2 - 0.32 * a + b * 0.62]; };
const rain = (t, c) => THROWS.forEach((q, i) => { const o = q.o; if (t < q.t0 - 0.02) { o.visible = false; if (i === 0 && c) { c.root.updateMatrixWorld(true); o.visible = true; o.position.copy(hw(c, 'r')).add(V(0, 0.05, 0)); o.rotation.set(0, 0, 0); } return; }
  const a = q.a || q._a, tau = t - q.t0; if (!a) { o.visible = false; return; } o.visible = true;
  if (tau < q.d) { o.position.copy(arc(a, q.b, q.t0, q.t0 + q.d, t, q.h)); o.rotation.set(tau * 9 + i, tau * 6, tau * 4); }
  else { const s = Math.min(0.5, (tau - q.d)) * 0.6; o.position.copy(q.b).add(V(s * 0.6, 0, s * 0.2)); o.rotation.set(Math.PI / 2, i, 0); } });
{ const t0 = Tshout, t1 = Tsome, XA = -1.7, XB = -0.8;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: AW1(lerp(-0.6, -0.9, k), 1.05 + FY, lerp(7.0, 7.2, k)), l: AW1(lerp(-1.25, -1.2, k), 1.12 + FY, FZ) }; }, 'ms'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false));
      const sh = Math.sin(t * 8) * 0.02; sitFan(FANS[0], XA, t, [[t0, 'angry'], [Tshout + 0.15, 'shock']], { hl: [-0.14, 1.42 + sh, 0.3], hr: [0.14, 1.42 + sh, 0.3], still: true, k2cam: 0.55, yaw: 0.25 });
      sitFan(FANS[1], XB, t, [[t0, 'angry'], [Tthrow + 0.1, 'grin']], { hr: thrower(t), hl: [-0.3, 0.9, 0.3], still: true, k2cam: 0.5, yaw: -0.2 });
      sitFan(FANS[2], 0.15, t, 'angry', { hl: [-0.36, 1.0, 0.34], hr: [0.36, 1.0 + Math.sin(t * 9) * 0.05, 0.34], still: true, k2cam: 0.4 });
      FANS[1].root.updateMatrixWorld(true); if (!THROWS[0]._a || t < Tthrow) THROWS[0]._a = hw(FANS[1], 'r'); rain(t, FANS[1]); },
    O({ place: N1, dofType: 'ms', focusOn: FANS[0], crowd: crowdBoo }));
  fx(Tthrow + 0.62, 'impact', () => THROWS[0].b.clone().add(V(0, 0.05, 0)), 0.3); }
// B2: tracking along the front row: a fan lifts his newspaper on 'reading', one asleep, one reading; the upper stand reading too
const readPaper = (c, paper, t, lift) => { c.root.updateMatrixWorld(true); const a = hw(c, 'l'), b = hw(c, 'r'), m = a.lerp(b, 0.5); paper.visible = true; paper.position.copy(m).add(V(0, 0.2 - 0.06 * (1 - lift), 0)).addScaledVector(V(0, 0, 1).applyQuaternion(c.root.quaternion), 0.06 + 0.16 * (1 - lift));
  paper.rotation.set(-0.15 - 0.9 * (1 - lift), c.root.rotation.y, 0); paper.userData.curl(0.35); };
{ const t0 = Tsome, t1 = T7;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: AW1(lerp(2.55, 3.35, k), 1.15 + FY, 6.4), l: AW1(lerp(2.85, 3.25, k), 1.1 + FY, FZ) }; }, 'ms'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false));
      const lift = smooth(Tread - 0.3, Tread + 0.1, t);
      sitFan(FANS[3], 2.25, t, [[t0, 'bored'], [Tread, 'sleepy']], { hl: [-0.24, lerp(0.82, 1.08, lift), 0.36], hr: [0.24, lerp(0.82, 1.08, lift), 0.36], still: true, k2cam: 0.5 }); readPaper(FANS[3], PAPERS[0], t, lift);
      sitFan(FANS[4], 3.1, t, 'sleepy', { pose: 'slump', seat: SEAT, still: true, k2cam: 0.5 }); FANS[4].pose('sit', t, { seat: SEAT, edge: FROW(G1).tuck ? 0.12 : 0.16, tuck: FROW(G1).tuck, hl: [-0.2, 0.72, 0.22], hr: [0.2, 0.72, 0.22] }); FANS[4].face('sleepy', t); FANS[4].head.rotation.z = 0.32 + 0.03 * Math.sin(t * 1.3); FANS[4].head.rotation.x = 0.12;
      sitFan(FANS[5], 3.95, t, 'bored', { hl: [-0.24, 1.08, 0.36], hr: [0.24, 1.08, 0.36], still: true, k2cam: 0.45 }); readPaper(FANS[5], PAPERS[1], t, 1); },
    O({ place: N1, dofType: 'ms', focusOn: FANS[3], crowd: (t) => ({ boo: 0.3, paper: 0.35 * ease(Tsome - 0.2, Tread + 0.3, t) + 0.05, sleep: 0.12, cheer: 0, stand: 0.1 }) }));
  fx(Tread + 0.4, 'steam', () => headW(FANS[4]).add(V(0.25, 0.3, -0.1)), 0.35); }

// ===================================================================================================================
// [7] "With six seconds left, Fort Wayne finally shoots, and wins nineteen to eighteen. The lowest score in history."
const Tsix = wt(7, 'six', 0.05), Tfort = wt(7, 'Fort', 0.18), Tfin = wt(7, 'finally', 0.27), Tshoots = wt(7, 'shoots', 0.37), Twins = wt(7, 'wins', 0.46), T19 = wt(7, 'nineteen', 0.5), T18 = wt(7, 'eighteen', 0.6), TThe = wt(7, 'The', 0.7), Tlow = wt(7, 'lowest', 0.74), T8 = TB(8);
const gameClock = (t) => { const s = Math.max(0, Math.ceil(6 + (Tsix - t) - 1e-6)); return '0:' + String(s).padStart(2, '0'); };
const BOARD = AR.userData.board, BP0 = AR.userData.marks.board, BD = BOARD.userData.size[2], EB = PA ? G1.userData.marks.endBoard : null;
const BW = (x, y, z) => (EB ? AW1(EB.x + Math.max(0.05, Math.abs(z) - BD / 2) * 0.95, EB.y + y * 0.9, EB.z - x * (z < 0 ? -1 : 1)) : AW1(BP0.x + x, BP0.y + y, BP0.z + z));
const score7 = (t) => ({ h: 19, hPrev: 17, a: 18, k: clamp((t - T19 + 0.05) / 0.4) * (t > T19 - 0.05 ? 1 : 0), clock: gameClock(t), period: 4, banner: smooth(Tlow - 0.05, Tlow + 0.35, t) });
const score17 = (t) => ({ h: 17, a: 18, clock: gameClock(t), period: 4 });
// B3a: the board: 0:07 -> 0:06 on 'six'; the camera cranes in toward it from the far stand
{ const t0 = T7, t1 = Tfort;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.3, t); return { p: BW(lerp(1.4, 0.6, k), lerp(-1.6, -0.9, k), lerp(15.5, 12.6, k)), l: BW(0, -0.1, BD / 2) }; }, 'fs'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1(score17(t)); },
    O({ place: N1, dofType: 'fs', crowd: () => ({ boo: 0.5, paper: 0.15, cheer: 0.1, stand: 0.4 }) }));
  fx(Tsix + 0.02, 'sparkle', () => BW(0, -0.6, BD / 2 + 0.1), 0.8); }
// B3b: Foust cuts to the basket, takes the pass on 'finally', lays it in over Mikan's reach on 'shoots'
const F0 = AW1(6.4, 0, -4.6), F1 = AW1(10.0, 0, -2.2), F2 = AW1(11.75, 0, -0.85);   // run line: start, catch, take-off
const Tcatch = Tfin + 0.38, Tjump = Tshoots - 0.22, Tland = Tshoots + 0.42, Trim = Tshoots + 0.12, Tnet = Trim + 0.32;
const foustAt = (t) => { const a = smooth(Tfort - 0.5, Tcatch, t) * 0.7 + 0.3 * clamp((t - Tfort + 0.5) / (Tcatch - Tfort + 0.5)); const p1 = Vl(F0, F1, clamp(a)); const b = clamp((t - Tcatch) / (Tjump - Tcatch)); return b > 0 ? Vl(F1, F2, b) : p1; };
const foustDist = (t) => { const p = foustAt(t); return F0.distanceTo(F1) * clamp((t - Tfort + 0.5) / (Tcatch - Tfort + 0.5)) + (t > Tcatch ? F1.distanceTo(p) : 0); };
const jumpY = (t) => { const k = clamp((t - Tjump) / (Tland - Tjump)); return 0.75 * Math.sin(Math.PI * k); };
const RIMW = AW1(RIMX, RIMY, 0);
const PASS0 = AW1(7.6, 0, 2.8);
const mikanAt = (t) => Vl(AW1(9.0, 0, 0.9), AW1(10.85, 0, -0.15), smooth(Tfin - 0.3, Tjump + 0.1, t));
const stageLayup = (t) => { // returns ball world pos
  const fp = foustAt(t), yaw = t < Tcatch ? yawOf(F1.clone().sub(F0)) : yawOf(F2.clone().sub(F1)), air = t > Tjump && t < Tland;
  if (!air && t < Tjump) stroll(FOUST, fp, yaw, foustDist(t), t, [[Tfort - 1, 'focus'], [Tcatch, 'grin']], { run: true, k2cam: 0.5, step: 0.8, ...(t > Tcatch ? { hl: [-0.14, 1.1, 0.32], hr: [0.14, 1.1, 0.32] } : {}) });
  else { const lift = air ? jumpY(t) : 0, hk = clamp((t - Tjump) / (Trim - Tjump)); place(FOUST, fp.clone().add(V(0, lift, 0)), yaw - 0.5 * hk, 'idle', t > Tnet ? 'laugh' : 'focus', t, { still: true, k2cam: 0.45, hr: [0.18, lerp(1.2, 2.25, hk), lerp(0.32, 0.42, hk)], hl: [-0.2, lerp(1.1, 1.6, hk), 0.3], fl: [-0.1, 0.05 + 0.3 * (air ? 1 : 0) * Math.sin(Math.PI * clamp((t - Tjump) / (Tland - Tjump))), 0.15], fr: [0.1, 0.05, -0.05] }); }
  // Mikan slides across, arms up, a beat late
  const mp = mikanAt(t), up = smooth(Tjump - 0.2, Tshoots + 0.1, t); place(MIKAN, mp, yawOf(fp.clone().sub(mp)), 'idle', [[Tfort - 1, 'focus'], [Tshoots, 'shock']], t, { still: true, k2cam: 0.35, hl: [-0.36, lerp(1.25, 2.05, up), 0.3], hr: [0.36, lerp(1.25, 2.1, up), 0.32] });
  // the passer (who has stood holding it all night) whips it across on 'finally'
  place(PASSER, PASS0, yawOf(F1.clone().sub(PASS0)), 'idle', 'grin', t, { still: true, k2cam: 0.4, hl: [-0.15, 1.1, 0.32], hr: t < Tfin ? [0.15, 1.1, 0.32] : [0.2, 1.3, 0.55] });
  let bp;
  if (t < Tfin) { holdBall(PASSER, t); return BALL.position.clone(); }
  if (t < Tcatch) { PASSER.root.updateMatrixWorld(true); const a = PASS0.clone().add(V(0, 1.15, 0)).addScaledVector(F1.clone().sub(PASS0).normalize(), 0.4); FOUST.root.updateMatrixWorld(true); const b = hw(FOUST, 'l').lerp(hw(FOUST, 'r'), 0.5); bp = arc(a, b, Tfin, Tcatch, t, 0.25); ballAt(bp, t, t * 8); return bp; }
  FOUST.root.updateMatrixWorld(true);
  if (t < Trim) { const h = hw(FOUST, 'r'); bp = h.add(V(0, 0.1, 0)); if (t > Tjump) bp.lerp(RIMW.clone().add(V(0, 0.12, 0)), smooth(Tshoots - 0.05, Trim, t)); ballAt(bp, t, t * 6); return bp; }
  // through the net and down
  const k = clamp((t - Trim) / (Tnet - Trim)); bp = RIMW.clone().add(V(0, 0.12 - 0.62 * k * k, 0)); if (t > Tnet) { const tau = t - Tnet; bp = RIMW.clone().add(V(-0.3 * tau, Math.max(BR, RIMY - 0.5 - 4.9 * tau * tau) - RIMY, 0.2 * tau)); }
  ballAt(bp, t, t * 5); return bp; };
{ const t0 = Tfort, t1 = Twins;
  shot(t0, 'in', camT(t0, (t) => { const fp = foustAt(t), k = smooth(t0, Tshoots + 0.2, t), up = smooth(Tjump - 0.3, Trim + 0.2, t);
      const p = AW1(lerp(15.4, 15.0, k), lerp(1.4, 1.75, up), lerp(2.9, 2.4, k));
      return { p, l: fp.clone().add(V(-0.3, lerp(1.15, 1.9, up), 0.85)).lerp(RIMW.clone().add(V(0, -0.4, 0)), 0.45 * up) }; }, 'fs'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1(score17(t)); stageLayup(t);
      place(LAK[0], AW1(8.4, 0, -0.6), yawOf(PASS0.clone().sub(AW1(8.4, 0, -0.6))), 'idle', 'surprised', t, { k2cam: 0.3 }); },
    O({ place: N1, dofType: 'fs', focusOn: FOUST, crowd: (t) => ({ boo: 0.3 * (1 - ease(Tshoots, Tshoots + 0.4, t)), cheer: 0.2 + 0.5 * ease(Tshoots, Tshoots + 0.4, t), stand: 0.3 + 0.5 * ease(Tshoots, Tnet, t), paper: 0.05 }) }));
  fx(Tnet - 0.05, 'sparkle', () => RIMW.clone().add(V(0, -0.35, 0)), 0.7); }
// B4a: the board flips 17 -> 19 on 'nineteen' (a low angle from the -z side, pushing in)
{ const t0 = Twins, t1 = T18;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: BW(lerp(-1.6, -0.9, k), lerp(-3.6, -2.6, k), -lerp(13.6, 11.6, k)), l: BW(0, -0.15, -BD / 2) }; }, 'fs'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1({ ...score7(t), banner: 0 }); },
    O({ place: N1, dofType: 'fs', crowd: () => ({ cheer: 0.45, boo: 0.3, stand: 0.6 }) }));
  fx(T19 + 0.15, 'flash', () => BW(-1.3, 0.1, -BD / 2 - 0.2), 0.8); }
// B4b: the Pistons celebrate, Mikan stunned; the camera glides up to the board as LOWEST SCORE EVER drops on 'lowest'
const CEL = AW1(10.6, 0, -0.9);
const LOWB = X.addProp((() => { const sp = CB.label(THREE, 'LOWEST SCORE EVER', { fill: '#d8262c', bg: '#ffd23a', h: 0.24, strokeW: 30 }); sp.material.depthTest = false; sp.renderOrder = 9; return sp; })());
{ const t0 = T18, t1 = T8, Tg0 = Math.min(Tlow - 0.55, t0 + 0.75), Tg1 = Tlow + 0.15;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t), a = lerp(-0.25, 0.2, k), r = lerp(5.6, 5.0, k), c = CEL.clone().add(V(-0.6, 0, 0.3));
      return { p: c.clone().add(V(-Math.cos(a) * r, lerp(1.4, 2.0, k), -Math.sin(a) * r - 2.2)), l: c.clone().add(V(0, lerp(1.35, 1.75, k), 0)) }; }, 'ms'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1(score7(t));
      const jump = (i) => Math.max(0, Math.sin(t * 9 + i * 2.1)) * 0.22;
      place(FOUST, CEL.clone().add(V(0, jump(0), 0)), -1.3, 'cheer', 'laugh', t, { k2cam: 0.55, ph: 0 });
      place(PASSER, CEL.clone().add(V(-0.95, jump(1), 0.75)), -1.9, 'cheer', 'grin', t, { k2cam: 0.5, ph: 1 });
      place(PIST3, CEL.clone().add(V(-1.0, jump(2), -0.85)), -1.0, 'cheer', 'happy', t, { k2cam: 0.5, ph: 2 });
      place(MIKAN, CEL.clone().add(V(1.3, 0, 0.7)), -2.4, 'head', 'shock', t, { k2cam: 0.6, still: true });
      BALL.visible = false; const q = pop(Tlow, t, 0.22); LOWB.visible = q > 0.01; LOWB.position.copy(CEL).add(V(-0.6, 2.55, 0.3)); LOWB.scale.copy(LOWB.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.03 * Math.sin(t * 8)))); },
    O({ place: N1, dofType: 'ms', focusOn: FOUST, crowd: (t) => ({ cheer: 0.5, boo: 0.35, stand: 0.8 }) }));
  fx(T18 + 0.1, 'sparkle', () => headW(FOUST).add(V(0.2, 0.3, 0)), 0.6); fx(Tlow + 0.1, 'sparkle', () => CEL.clone().add(V(-0.6, 3.1, 0.3)), 1.1); }

// ===================================================================================================================
// [8] "So how did the most boring game ever end up saving basketball?"   a lonely newspaper on the empty court
const Tend = wt(8, 'end', 0.55), Tsave = wt(8, 'saving', 0.75), T9 = TB(9);
const NP0 = AW1(-7.2, 0, 2.6), NP1 = AW1(-0.4, 0, 0.9), NPS = AW1(0.35, 0, 0.75);
const npPath = (t) => { const k = clamp((t - T8 + 0.4) / (Tend - T8 + 0.4)), p = Vl(NP0, NP1, k), hop = Math.abs(Math.sin(k * Math.PI * 4.2)) * 0.32 * (1 - 0.4 * k); p.y = 0.2 + hop; return { p, k }; };
const emptyCrowd = () => ({ gone: 1.2, cheer: 0, boo: 0 });
const stageNews = (t) => { BIGPAPER.visible = true; BIGPAPER.userData.curl(0);
  if (t < Tend) { const { p, k } = npPath(t); BIGPAPER.position.copy(p); BIGPAPER.rotation.set(k * 9.5, 0.9 + 0.25 * Math.sin(k * 7), Math.sin(k * 11) * 0.5, 'YXZ'); BIGPAPER.userData.curl(0.4 * Math.sin(k * 13)); return; }
  const k = smooth(Tend, Tend + 0.55, t), p = Vl(NP1, NPS, k); p.y = lerp(0.2, 0.004, k); BIGPAPER.position.copy(p);
  BIGPAPER.rotation.set(lerp(-1.2, -Math.PI / 2, k), lerp(0.9, 0.12 + Math.PI, k), 0, 'YXZ'); BIGPAPER.userData.curl(0.25 * (1 - k)); };
// B5a: tracking low beside the tumbling paper, the empty stands behind
{ const t0 = T8, t1 = Tend;
  shot(t0, 'in', camT(t0, (t) => { const { p } = npPath(t); return { p: V(p.x, 0, p.z).add(V(-2.0, 0.8, -3.6)), l: V(p.x, 0, p.z).add(V(0.5, 0.45, 0)) }; }, 'fs'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1({ h: 19, a: 18, clock: '0:00', period: 4 }); stageNews(t); },
    O({ place: N1, dofType: 'fs', crowd: emptyCrowd })); }
// B5b: it settles; the camera cranes up over it so BORING! reads; '?' on 'saving'
{ const t0 = Tend, t1 = T9;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, Tsave + 0.3, t); return { p: NPS.clone().add(V(lerp(-0.6, -0.15, k), lerp(0.7, 1.85, k), lerp(-1.6, -0.95, k))), l: NPS.clone().add(V(0.02, 0.0, lerp(0.15, 0.08, k))) }; }, 'insert'),
    (u, t) => { clocks(AR, false); FANS.forEach(c => (c.root.visible = false)); score1({ h: 19, a: 18, clock: '0:00', period: 4 }); stageNews(t);
      showQ(NPS.clone().add(V(0.55, 0.42, 0.15)), pop(Tsave, t) * (1 + 0.04 * Math.sin(t * 9)), 0.55); },
    O({ place: N1, dofType: 'cu', crowd: emptyCrowd })); }

// ===================================================================================================================
// [9] "You see, games like this were driving fans away. So a team owner named Danny Biasone sat down and did the maths."
const Tdrive = wt(9, 'driving', 0.25), Taway = wt(9, 'away', 0.35), TSo9 = wt(9, 'So', 0.42), TDanny = wt(9, 'Danny', 0.6), TBias = wt(9, 'Biasone', 0.68), Tsat = wt(9, 'sat', 0.75), Tmaths = wt(9, 'maths', 0.92), T10 = TB(10);
const goneAt = (t) => 0.85 * smooth(T9 - 0.2, Taway + 0.4, t);
// B6a: the stand empties, bare seats spreading along it
{ const t0 = T9, t1 = Tdrive;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.3, t1 + 0.3, t); return { p: AW(lerp(2.6, 5.0, k), 0.95, 5.6), l: AW(lerp(3.6, 5.8, k), 3.2, 15.5) }; }, 'fs'),
    (u, t) => { clocks(AR, false); AR.userData.score({ h: 19, a: 18, clock: '0:00', period: 4 }); },
    O({ place: N_AR, dofType: 'wide', crowd: (t) => ({ boo: 0.25, paper: 0.15, sleep: 0.1, gone: goneAt(t) }) })); }
// B6b: front-row fans get up and stomp off along the front of the stand
const LEAVE = [0, 1, 2].map(i => ({ x: 4.2 + i * 0.95, T: Tdrive + 0.05 + (2 - i) * 0.2 }));
const leaver = (c, q, t, i) => { if (t < q.T) { sitFan(c, q.x, t, 'angry', { G: AR, hl: [-0.3, 0.95, 0.3], hr: [0.3, 0.95, 0.3], k2cam: 0.5 }); return; }
  const d = Math.max(0, t - q.T) * 1.05, p = AW(q.x + 0.25 + d, 0, FZ0 - 0.85); stroll(c, p, Math.PI / 2, d, t, i === 1 ? 'sad' : 'angry', { k2cam: 0.55, step: 0.5 }); };
{ const t0 = Tdrive, t1 = TSo9;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: AW(lerp(10.6, 10.2, k), 1.35, lerp(6.4, 6.8, k)), l: AW(lerp(5.4, 6.0, k), 1.05, FZ0 - 0.5) }; }, 'ms'),
    (u, t) => { clocks(AR, false); AR.userData.score({ h: 19, a: 18, clock: '0:00', period: 4 }); LEAVE.forEach((q, i) => leaver(FANS[i], q, t, i)); },
    O({ place: N_AR, dofType: 'ms', focusOn: FANS[1], crowd: (t) => ({ boo: 0.25, paper: 0.15, sleep: 0.1, gone: 0.85 * smooth(Tdrive - 0.6, TSo9 + 0.2, t) }) })); }
// B7: Biasone's office: agent A's office1950 (desk, chair, window, chalkboard) when registered; else the league-office stand-in
const AOFF = PA && PA.CT && PA.CT.office1950 ? X.addSet('b_office50', PA.CT.office1950(THREE)) : null, N_BO = AOFF ? 'b_office50' : N_OFF, BOG = AOFF || OFF;
const BOW = (v) => wp(BOG, v), BOM = BOG.userData.marks;
const BSTAND = AOFF ? BOW(V(BOM.desk.x + 1.45, 0, BOM.desk.z - 0.35)) : OW(OFF.userData.marks.official.x - 0.15, 0, OFF.userData.marks.official.z);
const DESK = AOFF ? BOW(BOM.desk) : OW(OFF.userData.marks.deskTop.x, OFF.userData.marks.deskTop.y, OFF.userData.marks.deskTop.z);
const SEATP = AOFF ? BOW(V(BOM.seat.x, 0, BOM.seat.z - 0.1)) : null, SEATH = AOFF ? BOM.seat.y : 0.48, SHEETP = AOFF ? BOW(BOM.sheet) : DESK.clone().add(V(0.05, 0.012, 0.18));
// A's office merges its chair into the static mesh, so the overlap check can't treat it as Biasone's seat: mark the small
// merged pieces around the chair (seat, back, legs) noCheck. Only pieces under 1.2 m whose centre is within 0.8 m of the seat.
if (AOFF) { AOFF.updateMatrixWorld(true); const cw = BOW(V(BOM.seat.x, BOM.seat.y, BOM.seat.z)), bb = new THREE.Box3(), c = V(0, 0, 0), sz = V(0, 0, 0);
  AOFF.traverse(o => { if (!o.isMesh) return; bb.setFromObject(o); if (bb.isEmpty()) return; bb.getCenter(c); bb.getSize(sz);
    if (Math.max(sz.x, sz.y, sz.z) < 1.2 && c.distanceTo(cw) < 0.8) o.traverse(m => { m.userData.noCheck = true; }); }); }
const SHEET = P_(BB.paper(THREE, { title: 'BOX SCORE', club: 'FT WAYNE 19  MINNEAPOLIS 18', name: 'FINAL' })), PENCIL = P_((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 8), new THREE.MeshStandardMaterial({ color: '#ffc81c', roughness: 0.5 })); m.rotation.x = Math.PI / 2; g.add(m); return g; })());
const bias = (t, mode) => { const look = smooth(TBias - 0.25, TBias + 0.1, t), wr = mode === 'write' ? Math.sin(t * 14) * 0.03 : 0;
  if (mode === 'read') { place(BIAS, BSTAND, -0.4, 'idle', [[t - 9, 'focus'], [TBias, 'smug']], t, { k2cam: lerp(0.4, 0.7, look), still: true, hl: [-0.16, 1.3, 0.36], hr: [0.16, 1.3, 0.36] }); BIAS.root.updateMatrixWorld(true);
    const m = hw(BIAS, 'l').lerp(hw(BIAS, 'r'), 0.5); SHEET.visible = true; SHEET.scale.setScalar(0.8); SHEET.position.copy(m).add(V(0, 0.08, 0.04)); SHEET.rotation.set(-0.5 + 0.35 * look, 0, 0); SHEET.userData.set({}); PENCIL.visible = false; return; }
  if (SEATP) { place(BIAS, SEATP, 0, 'sit', 'focus', t, { seat: SEATH, edge: 0.05, k2cam: 0.5, still: true, hr: [0.1 + wr, 0.95 + wr * 0.3, 0.5], hl: [-0.2, 0.9, 0.45] }); }
  else { place(BIAS, BSTAND, 0, 'lean', 'focus', t, { k2cam: 0.5, still: true, hr: [0.12 + wr, 0.92, 0.62 + wr * 0.5], hl: [-0.22, 0.86, 0.5] }); BIAS.body.rotation.x = 0.3; }
  BIAS.root.updateMatrixWorld(true); SHEET.visible = true; SHEET.scale.setScalar(1); SHEET.position.copy(SHEETP).add(V(0, 0.004, 0)); SHEET.rotation.set(-Math.PI / 2, 0, 0.1); PENCIL.visible = true; PENCIL.position.copy(hw(BIAS, 'r')); PENCIL.rotation.set(0.6, 0.3, 0); };
const BC = DESK.clone().setY(0);   // the desk on the floor; cameras in front of it (+z)
{ const t0 = TSo9, t1 = TDanny;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.4, t); return { p: BC.clone().add(V(lerp(2.4, 1.9, k), 1.6, lerp(4.2, 3.4, k))), l: BC.clone().add(V(lerp(1.15, 1.35, k), 1.3, -0.4)) }; }, 'fs'),
    (u, t) => { bias(t, 'read'); }, O({ place: N_BO, xf: true, dofType: 'fs', focusOn: BIAS })); }
{ const t0 = TDanny, t1 = T10;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t), d = 1; return { p: BC.clone().add(V(lerp(1.0, 0.7, k), lerp(1.65, 1.5, d), lerp(3.1, 2.7, k))), l: BC.clone().add(V(-0.1, lerp(1.3, 0.95, d), -0.5)) }; }, 'ms'),
    (u, t) => { bias(t, 'write'); }, O({ place: N_BO, dofType: 'ms', focusOn: BIAS }));
  fx(TBias + 0.05, 'sparkle', () => headW(BIAS).add(V(0.25, 0.3, 0)), 0.5); }

// ===================================================================================================================
// [10] "A forty eight minute game, about a hundred and twenty shots. That's one shot every twenty four seconds."
const T48 = wt(10, 'forty', 0.03), Tgame10 = wt(10, 'game', 0.2), Tabout = wt(10, 'about', 0.25), Thund = wt(10, 'hundred', 0.35), Tshots10 = wt(10, 'shots', 0.5), TThats = wt(10, "That's", 0.57), Tone = wt(10, 'one', 0.62), Ttw = wt(10, 'twenty', 0.75, 2), Tfour = wt(10, 'four', 0.82), Tsec = wt(10, 'seconds', 0.88), T11 = TB(11);
const MB = P_(CB.mathsBoard(THREE)), MBP = OW(0.4, 0, 9.3), MBY = Math.PI;   // faces -z, toward the desk
MB.position.copy(MBP); MB.rotation.set(0, MBY, 0); MB.updateMatrixWorld(true);
const mathsK = (t) => ({ a: smooth(T48 - 0.05, Tgame10 + 0.3, t), b: smooth(Thund - 0.25, Tshots10 + 0.3, t), c: smooth(Tone - 0.05, Tfour + 0.05, t), ring: smooth(Tfour + 0.05, Tsec + 0.45, t) });
const mbW = (v) => { MB.updateMatrixWorld(true); return MB.localToWorld(v.clone()); };
const writer = (t) => { const q = mathsK(t); MB.visible = true; MB.position.copy(MBP); MB.rotation.set(0, MBY, 0); MB.userData.set(q);
  // which line is being written now: the chalk tip
  let tip, line = 0; if (t < Thund - 0.25) { tip = MB.userData.chalk(0, q.a); } else if (t < Tone - 0.05) { tip = MB.userData.chalk(1, q.b); line = 1; } else if (q.ring <= 0) { tip = MB.userData.chalk(2, q.c); line = 2; } else { tip = MB.userData.ringAt(q.ring); line = 3; }
  const tw = mbW(tip.clone().add(V(0, 0, 0.04))), point = line === 3, stand = mbW(point ? V(1.6, 0, 0.55) : V(clamp(tip.x + 0.42, -1.2, 1.95), 0, 0.36));
  if (point) { place(BIAS, stand, MBY + Math.PI - 1.3, 'point', 'grin', t, { k2cam: 0.85, accents: [Tsec] }); return tw; }
  place(BIAS, stand, MBY + Math.PI - 1.15, 'idle', [[T10 - 1, 'focus'], [Tsec, 'grin']], t, { k2cam: 0.75, still: true }); BIAS.root.updateMatrixWorld(true);
  const lh = BIAS.root.worldToLocal(tw.clone()); BIAS.pose('idle', t, { hr: [lh.x, lh.y, lh.z], hl: [-0.24, 0.95, 0.1] }); BIAS.face2cam(cam, 0.75);
  BIAS.root.updateMatrixWorld(true); return tw; };
const mbFace = (x, y, d) => mbW(V(x, y, d));
{ const t0 = T10, t1 = Tabout, y = MB.userData.lineY(0);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: mbFace(lerp(-0.4, 0.1, k), 1.75, lerp(8.4, 7.8, k)), l: mbFace(lerp(-0.3, 0.05, k), 1.75, 0) }; }, 'fs'),
    (u, t) => { writer(t); }, O({ place: N_OFF, xf: !!AOFF, dofType: 'fs', focusOn: BIAS })); }
{ const t0 = Tabout, t1 = TThats, y = MB.userData.lineY(1);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: mbFace(lerp(0.55, 0.4, k), 1.7, lerp(9.4, 9.0, k)), l: mbFace(lerp(0.45, 0.4, k), 1.65, 0) }; }, 'fs'),
    (u, t) => { writer(t); }, O({ place: N_OFF, dofType: 'fs', focusOn: BIAS })); }
{ const t0 = TThats, t1 = Ttw, y = MB.userData.lineY(2);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: mbFace(lerp(0.3, 0.5, k), 1.7, lerp(9.0, 8.6, k)), l: mbFace(lerp(0.35, 0.45, k), 1.6, 0) }; }, 'fs'),
    (u, t) => { writer(t); }, O({ place: N_OFF, dofType: 'fs', focusOn: BIAS })); }
{ const t0 = Ttw, t1 = T11, y = MB.userData.lineY(2);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: mbFace(lerp(0.5, 0.4, k), y + 0.4, lerp(8.8, 8.2, k)), l: mbFace(0.45, y + 0.3, 0) }; }, 'fs'),
    (u, t) => { writer(t); }, O({ place: N_OFF, dofType: 'fs', focusOn: BIAS }));
  fx(Tsec + 0.35, 'sparkle', () => mbFace(0.9, MB.userData.lineY(2) + 0.35, 0.1), 0.9); fx(Tsec + 0.5, 'sparkle', () => mbFace(-0.9, MB.userData.lineY(2) - 0.2, 0.1), 0.7); }

// ===================================================================================================================
// [11] "So the league adds a clock. Shoot within twenty four seconds, or lose the ball."
const Tadds = wt(11, 'adds', 0.18), Tclock = wt(11, 'clock', 0.28), Tshoot11 = wt(11, 'Shoot', 0.36), Tor = wt(11, 'or', 0.76), Tlose = wt(11, 'lose', 0.82), T12 = TB(12);
const SC = (AR.userData.clocks || [])[1], SC_Y0 = SC ? SC.position.y : 3.9;
const clockDrop = (t) => { if (!SC) return; clocks(AR, false); SC.visible = true; SC.position.y = SC_Y0 + 4.5 * (1 - smooth(Tadds - 0.55, Tadds + 0.15, t)); };
const secAt = (t) => 24 * (1 - smooth(Tshoot11 + 0.25, Tor, t));
const scW = () => { SC.updateMatrixWorld(true); return SC.localToWorld(V(0, 0.4, 0.2)); };
// B9a: the red clock lowers onto the backboard and lights on 'clock'
{ const t0 = T11, t1 = Tshoot11;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: AW(lerp(6.2, 6.9, k), lerp(1.5, 1.8, k), lerp(3.2, 2.6, k)), l: AW(RIMX + 0.2, lerp(4.0, 3.7, k), 0) }; }, 'fs'),
    (u, t) => { clockDrop(t); SC.userData.set({ sec: 24, off: t < Tclock, flash: t > Tclock ? Math.max(0, 1 - (t - Tclock) / 0.35) * 0.6 : 0 }); AR.userData.score({ h: 0, a: 0, clock: '12:00', period: 1 }); },
    O({ place: N_AR, xf: true, dofType: 'fs', crowd: () => ({ cheer: 0.35, boo: 0, stand: 0.2 }) }));
  fx(Tadds + 0.15, 'impact', () => scW(), 0.5); fx(Tclock + 0.02, 'flash', () => scW(), 0.7); }
// B9b: a Laker dribbles while it counts 24 -> 0 (the clock big at the top of the frame)
const DR0 = AW(8.9, 0, -0.45), DR1 = AW(9.35, 0, -0.6);
const drPos = (t) => Vl(DR0, DR1, smooth(Tshoot11 - 0.3, Tor + 0.6, t));
const dribble = (c, p, yaw, t, o = {}) => { const a = (t * 2.6) % 1, down = Math.sin(a * Math.PI); place(c, p, yaw, 'idle', o.expr || 'focus', t, { still: true, k2cam: o.k2cam ?? 0.45, hr: [0.3, 0.86 - 0.12 * down, 0.42], hl: [-0.26, 0.98, 0.22] });
  c.root.updateMatrixWorld(true); const hp = c.root.localToWorld(V(0.3 * scaleOf(c), 0.0, 0.42 * scaleOf(c))); hp.y = BR + (0.74 - BR) * (1 - down); ballAt(hp, t, t * 7); };
const stage11 = (t) => { clockDrop(t); SC.position.y = SC_Y0; const s = secAt(t), z = t >= Tor; SC.userData.set({ sec: s, flash: z ? 0.5 + 0.5 * Math.sign(Math.sin((t - Tor) * 18)) : 0 });
  const p = drPos(t); if (t < Tor + 0.15) dribble(LAK[0], p, -Math.PI / 2 + 0.35, t, { expr: t > Tor ? 'shock' : 'smug' });
  if (t < Tor) place(HOLDER, p.clone().add(V(0.7, 0, -1.0)), -0.6, 'idle', 'focus', t, { still: true, k2cam: 0.35, hl: [-0.42, 1.25 + 0.04 * Math.sin(t * 6), 0.3], hr: [0.42, 1.25 - 0.04 * Math.sin(t * 6), 0.3] });
  AR.userData.score({ h: 2, a: 0, clock: '11:3' + Math.floor(clamp(9 - (t - T11), 0, 9)), period: 1 }); };
{ const t0 = Tshoot11, t1 = Tor;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t), p = drPos(t); return { p: AW(lerp(4.4, 5.0, k), 1.7, lerp(2.6, 2.2, k)), l: AW(lerp(10.4, 10.6, k), 2.4, -0.4) }; }, 'fs'),
    (u, t) => { stage11(t); }, O({ place: N_AR, dofType: 'fs', focusOn: LAK[0], crowd: () => ({ cheer: 0.4, stand: 0.25 }) })); }
// B9c: BZZT at 0; the ref whistles, takes the ball on 'lose' and hands it to the other team
const Ttake = Tlose - 0.05, Tgive = Tlose + 0.35;
{ const t0 = Tor, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t), p = drPos(t); return { p: p.clone().add(V(lerp(-1.2, -0.7, k), 1.55, 5.0)), l: p.clone().add(V(-0.55, 1.2, 0.4)) }; }, 'ms'),
    (u, t) => { stage11(t); const p = drPos(t), rp = p.clone().add(V(-0.2, 0, 1.1)), hp = p.clone().add(V(-1.25, 0, 0.35));
      place(LAK[0], p, -Math.PI / 2 + 0.6, t < Ttake ? 'idle' : 'shrug', [[t0, 'shock'], [Ttake, 'sad']], t, { k2cam: 0.5, still: true, ...(t < Ttake ? HOLDP : {}) });
      place(REF, rp, -0.4, t < Ttake ? 'raise' : 'idle', [[t0, 'angry'], [Tgive, 'neutral']], t, { k2cam: 0.6, accents: [Tor], ...(t >= Ttake ? { hr: [0.3, 1.2, 0.4], hl: [-0.25, 1.15, 0.38] } : {}) });
      place(HOLDER, hp, Math.PI / 2 + 0.4, 'idle', t > Tgive ? 'grin' : 'surprised', t, { k2cam: 0.5, still: true, ...HOLDP });
      if (t < Ttake) holdBall(LAK[0], t); else if (t < Tgive) { REF.root.updateMatrixWorld(true); ballAt(hw(REF, 'r').lerp(hw(REF, 'l'), 0.5).add(V(0, 0.05, 0)), t); } else { HOLDER.root.updateMatrixWorld(true); REF.root.updateMatrixWorld(true); const b = hw(HOLDER, 'l').lerp(hw(HOLDER, 'r'), 0.5); ballAt(arc(hw(REF, 'r'), b, Tgive, Tgive + 0.3, t, 0.2), t, t * 6); } },
    O({ place: N_AR, dofType: 'ms', focusOn: REF, crowd: (t) => ({ cheer: 0.3, boo: 0.3, stand: 0.25 }) }));
  fx(Tor + 0.03, 'flash', () => scW(), 0.6); fx(Tor + 0.05, 'impact', () => headW(REF).add(V(0.25, 0.1, 0)), 0.4); }

// ===================================================================================================================
// [12] "It's like a quiz show buzzer. Answer in time, or your turn is over."
const QM_ = QZ.userData.marks, Tbuzz = wt(12, 'buzzer', 0.28), Tans = wt(12, 'Answer', 0.42), Tor12 = wt(12, 'or', 0.65), Tturn = wt(12, 'turn', 0.72), T13 = TB(13);
const dialN = (t) => Math.max(0, 10 * (1 - (t - T12) / (Tturn - T12)));
const quiz = (t) => { const bz = t >= Tturn ? Math.max(0, 1 - (t - Tturn) / 0.9) : 0; QZ.userData.set({ n: dialN(t), buzz: bz > 0 ? 0.4 + 0.6 * (Math.sin((t - Tturn) * 20) > 0 ? 1 : 0) * bz : 0, lit: t > Tturn + 0.35 ? 'B' : '' });
  const host = QW(QM_.host.x, 0, QM_.host.z), late = t > Tturn + 0.15;
  place(HOST, host, QM_.hostYaw, late ? 'point' : 'idle', late ? 'grin' : 'happy', t, { k2cam: 0.5, accents: [Tbuzz, Tturn + 0.2], ...(late ? { hr: [0.5, 1.5, 0.45] } : { hr: [0.2, 1.15, 0.36], hl: [-0.2, 1.1, 0.36] }) });
  const fret = t > Tans - 0.2 && t < Tturn;
  place(CON[0], QW(QM_.podA.x, 0, QM_.podA.z), 0.15, t >= Tturn ? 'slump' : fret ? 'chin' : 'idle', t >= Tturn ? 'sad' : fret ? 'worried' : 'focus', t, { k2cam: 0.55, still: fret, accents: [Tbuzz] });
  place(CON[1], QW(QM_.podB.x, 0, QM_.podB.z), -0.15, late ? 'cheer' : 'idle', late ? 'laugh' : 'smug', t, { k2cam: 0.55, ph: 1 }); };
{ const t0 = T12, t1 = Tans;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: QW(lerp(2.8, 1.2, k), lerp(2.2, 1.9, k), lerp(7.2, 6.2, k)), l: QW(lerp(-0.6, -0.9, k), lerp(2.0, 1.8, k), -1.2) }; }, 'fs'),
    (u, t) => { quiz(t); }, O({ place: N_QZ, xf: true, dofType: 'fs', focusOn: HOST }));
  fx(Tbuzz + 0.02, 'sparkle', () => QW(0, 3.25, -3.8), 1.0); }
{ const t0 = Tans, t1 = Tor12;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t), A_ = QW(QM_.podA.x, 0, QM_.podA.z); return { p: A_.clone().add(V(lerp(1.1, 0.8, k), 1.8, lerp(3.2, 2.6, k))), l: A_.clone().add(V(0.25, 1.8, 0)) }; }, 'ms'),
    (u, t) => { quiz(t); }, O({ place: N_QZ, dofType: 'ms', focusOn: CON[0] }));
  fx(Tans + 0.3, 'steam', () => headW(CON[0]).add(V(0.25, 0.3, 0)), 0.35); }
{ const t0 = Tor12, t1 = T13;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: QW(lerp(-1.6, 0.4, k), 1.8, lerp(4.8, 5.2, k)), l: QW(lerp(-1.0, -0.2, k), 1.9, -1.2) }; }, 'fs'),
    (u, t) => { quiz(t); }, O({ place: N_QZ, dofType: 'fs', focusOn: CON[0] }));
  fx(Tturn + 0.02, 'flash', () => QW(0, 3.25, -3.8), 1.2); fx(Tturn + 0.4, 'sparkle', () => headW(CON[1]).add(V(0.2, 0.3, 0)), 0.6); }

// ===================================================================================================================
// [13] "The very next season, scoring jumps by fourteen points a game. Every game you watch today runs on that clock,
//       because of the night nobody played."
const Tscoring = wt(13, 'scoring', 0.15), T14p = wt(13, 'fourteen', 0.27), TEvery = wt(13, 'Every', 0.44), Ttoday = wt(13, 'today', 0.58), Tclock13 = wt(13, 'clock', 0.71), Tbecause = wt(13, 'because', 0.75), T14 = TB(14);
const BWm = (x, y, z) => AW(BP0.x + x, BP0.y + y, BP0.z + z);
const PLUS = X.addProp((() => { const s = CB.label(THREE, '+14', { fill: '#4af07a', h: 1.1, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return s; })());
// B11a (xf) 1954: players racing end to end under the shot clocks, the camera tracking alongside
const raceX = (t, t0, x0, v) => x0 + v * (t - t0);
const racer = (c, G, x, z, t, o = {}) => { const p = wp(G, V(x, 0, z)); if (o.dribble) { const a = (t * 3.6) % 1, down = Math.sin(a * Math.PI); stroll(c, p, Math.PI / 2, x, t, o.expr || 'focus', { run: true, step: 0.85, k2cam: 0.45, hr: [0.3, 0.86 - 0.12 * down, 0.45] });
    c.root.updateMatrixWorld(true); const hp = c.root.localToWorld(V(0.3, 0, 0.62)); hp.y = BR + (0.74 - BR) * (1 - down); ballAt(hp, t, t * 9); }
  else stroll(c, p, Math.PI / 2, x + (o.ph || 0), t, o.expr || 'focus', { run: true, step: 0.85, k2cam: 0.45 }); };
{ const t0 = T13, t1 = Tscoring, x0 = -3.0, v = 4.6;
  shot(t0, 'in', camT(t0, (t) => { const x = raceX(t, t0, x0, v); return { p: AW(x + 1.0, 1.5, -5.4), l: AW(x + 0.45, 1.2, -0.5) }; }, 'fs'),
    (u, t) => { clocks(AR, true); AR.userData.shot(Math.max(1, 24 - (t - t0) * 1.0)); const x = raceX(t, t0, x0, v);
      racer(LAK[0], AR, x, -0.5, t, { dribble: true, expr: 'grin' }); racer(LAK[1], AR, x - 0.9, 1.3, t, { ph: 0.3 }); racer(HOLDER, AR, x - 1.6, -1.4, t, { ph: 0.6, expr: 'angry' }); racer(PIST3, AR, x - 2.4, 0.6, t, { ph: 0.1, expr: 'angry' });
      AR.userData.score({ h: 61, a: 64, clock: '7:12', period: 3 }); },
    O({ place: N_AR, xf: true, dofType: 'fs', focusOn: LAK[0], crowd: () => ({ cheer: 0.7, stand: 0.5 }) })); }
// B11b: the board: POINTS PER GAME, last season 79, this season racing up to 93; +14 on 'fourteen'
{ const t0 = Tscoring, t1 = TEvery;
  const val = (t) => 79 + 14 * smooth(t0 + 0.1, T14p, t);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.2, t); return { p: BWm(lerp(1.2, 0.5, k), lerp(-1.9, -1.2, k), lerp(16.4, 14.8, k)), l: BWm(0.2, -0.3, BD / 2) }; }, 'fs'),
    (u, t) => { clocks(AR, true); AR.userData.shot(14); const v = val(t), n = Math.floor(v), fr = v - n;
      AR.userData.score({ names: ['1953-54', '1954-55'], mid: ['POINTS', 'A GAME'], h: 79, a: Math.min(93, n + (fr > 0.5 ? 1 : 0)), aPrev: Math.min(93, n), k: n >= 93 ? 1 : clamp(fr * 2) });
      const q = pop(T14p, t, 0.2); PLUS.visible = q > 0.01; PLUS.position.copy(BWm(1.9, 1.9, BD / 2 + 0.6)); PLUS.scale.copy(PLUS.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.04 * Math.sin(t * 9)))); },
    O({ place: N_AR, dofType: 'fs', crowd: () => ({ cheer: 0.75, stand: 0.6 }) }));
  fx(T14p + 0.05, 'flash', () => BWm(1.9, 0.2, BD / 2 + 0.2), 0.9); fx(T14p + 0.25, 'sparkle', () => BWm(2.6, 2.0, BD / 2 + 0.5), 0.9); }
// B11c (xf): the bright modern arena: a fast break, the shot clock glowing over the basket
{ const t0 = TEvery, t1 = Ttoday, x0 = 2.0, v = 5.4;
  shot(t0, 'in', camT(t0, (t) => { const x = raceX(t, t0, x0, v); return { p: MW(x + 1.5, 1.35, -4.8), l: MW(x + 0.4, 1.2, -0.3) }; }, 'fs'),
    (u, t) => { clocks(MOD, true); MOD.userData.shot(Math.max(1, 9 - (t - t0) * 1.0)); const x = raceX(t, t0, x0, v);
      racer(MODP[0], MOD, x, -0.3, t, { dribble: true, expr: 'grin' }); racer(MODP[1], MOD, x - 0.8, 1.6, t, { ph: 0.4 }); racer(MODP[2], MOD, x - 1.5, -1.6, t, { ph: 0.2, expr: 'angry' }); },
    O({ place: N_MOD, xf: true, dofType: 'fs', focusOn: MODP[0], crowd: () => ({ cheer: 0.8, stand: 0.7 }) })); }
// B11d: low under the basket: the dunk on 'clock', the glowing clock above
const Tdunk = Tclock13 - 0.05, DK0 = MW(9.6, 0, -0.9), DK1 = MW(11.9, 0, -0.25);
{ const t0 = Ttoday, t1 = Tbecause;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: MW(lerp(14.4, 14.7, k), 0.75, lerp(4.6, 4.2, k)), l: MW(lerp(RIMX - 1.7, RIMX - 0.8, smooth(t0, Tdunk, t)), lerp(1.7, 2.4, k), -0.4) }; }, 'fs'),
    (u, t) => { clocks(MOD, true); const sc = Math.max(1, 6 - (t - t0)); MOD.userData.shot(sc);
      const k = smooth(t0 - 0.2, Tdunk - 0.25, t), p = Vl(DK0, DK1, k), air = clamp((t - (Tdunk - 0.3)) / 0.75), up = Math.sin(Math.PI * air) * 0.9 * (air > 0 && air < 1 ? 1 : 0);
      const RIMM = MW(RIMX, RIMY, 0);
      if (t < Tdunk - 0.3) { stroll(MODP[0], p, yawOf(DK1.clone().sub(DK0)), k * 2.4, t, 'focus', { run: true, step: 0.85, k2cam: 0.5, hl: [-0.14, 1.1, 0.32], hr: [0.14, 1.1, 0.32] }); holdBall(MODP[0], t); }
      else { const hk = smooth(Tdunk - 0.3, Tdunk, t); place(MODP[0], p.clone().add(V(0, up, 0)), yawOf(DK1.clone().sub(DK0)) - 0.4 * hk, 'idle', t > Tdunk ? 'laugh' : 'focus', t, { still: true, k2cam: 0.45, hr: [0.12, lerp(1.2, 2.35, hk), lerp(0.3, 0.45, hk)], hl: [-0.12, lerp(1.2, 2.2, hk), 0.35] });
        MODP[0].root.updateMatrixWorld(true); const bp = t < Tdunk ? hw(MODP[0], 'r').add(V(0, 0.12, 0)) : RIMM.clone().add(V(0, -0.5 * clamp((t - Tdunk) / 0.25) - Math.max(0, t - Tdunk - 0.25) * 2.5, 0)); bp.y = Math.max(BR, bp.y); ballAt(bp, t, t * 6); }
      place(MODP[2], MW(10.6, 0, 1.4), -2.4, 'idle', 'shock', t, { k2cam: 0.4, still: true, hl: [-0.4, 1.9, 0.3], hr: [0.4, 1.9, 0.3] }); },
    O({ place: N_MOD, dofType: 'fs', focusOn: MODP[0], crowd: () => ({ cheer: 0.9, stand: 0.9 }) }));
  fx(Tdunk + 0.02, 'impact', () => MW(RIMX, RIMY, 0), 0.6); fx(Tdunk + 0.08, 'sparkle', () => MW(RIMX, RIMY + 0.4, 0), 0.8); }
// B12 (xf): back to 1950, the night nobody played: the Pistons player holding the ball, Mikan waving, the clock ticking
const HOLD_P = PA ? AW1(PA.helpers.STALL.H[0], 0, PA.helpers.STALL.H[1]) : AW1(-7.5, 0, 0.35), MIK_P = AW1(-8.4, 0, -0.75);
const frozen = (t, o = {}) => { if (PA) { PA.helpers.stall(t, { mkEx: 'angry' }); return; } const w = Math.sin(t * 5);
  place(HOLDER, HOLD_P, -Math.PI / 2 + 0.55, 'idle', o.expr || 'smug', t, { k2cam: 0.55, still: true, ...HOLDP }); holdBall(HOLDER, t);
  place(MIKAN, MIK_P, Math.PI / 2 - 0.2, 'idle', 'angry', t, { k2cam: 0.4, still: true, hl: [-0.5, 1.7 + 0.12 * w, 0.25], hr: [0.5, 1.7 - 0.12 * w, 0.25] }); };
{ const t0 = Tbecause, t1 = T14;
  if (PA && PA.hook) { const tl = (t) => t - t0 + 1.6; shot(t0, 'in', camT(t0, (t) => { const b = PA.hook.cam(tl(t)); return X.frame(b.tg, b.w * 1.05, b.yaw - 12 * smooth(t0, t1, t), b.elev ?? 4, b.fov ?? 40); }, 'fs'), (u, t) => { PA.hook.act(tl(t)); }, O({ place: N1, xf: true, dofType: 'fs', focusOn: HOLDER, crowd: PA.hook.crowd })); }
  else shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t), a = lerp(-0.55, 0.15, k), c = HOLD_P.clone().add(V(-0.4, 0, -0.2)); return { p: c.clone().add(V(Math.sin(a) * 4.8, 1.55, Math.cos(a) * 4.8)), l: c.clone().add(V(0, 1.4, 0)) }; }, 'fs'),
    (u, t) => { clocks(AR, false); frozen(t); score1({ h: 13, a: 15, clock: '5:' + String(Math.floor(clamp(42 - (t - t0) * 1, 0, 59))).padStart(2, '0'), period: 4 }); },
    O({ place: N1, xf: true, dofType: 'fs', focusOn: HOLDER, crowd: () => ({ boo: 0.5, paper: 0.2, sleep: 0.08, stand: 0.2 }) })); }

// ===================================================================================================================
// [14] "Would you have booed, or cheered the plan?"   the holder shrugs to the lens; behind him BOO | CHEER
const Tbooed = wt(14, 'booed', 0.3), Tcheer = wt(14, 'cheered', 0.6);
const SIGNS = [CB.placard(THREE, 'BOO!', '#d8262c', '#ffffff'), CB.placard(THREE, 'CHEER!', '#2a9a4a', '#ffffff')].map(P_);
{ const t0 = T14, C14 = AW1(0.2, 0, 6.2);
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, DUR, t); return { p: C14.clone().add(V(lerp(0.55, 0.25, k), 1.45, lerp(-3.9, -3.3, k))), l: C14.clone().add(V(0.15, 1.45, 0.6)) }; }, 'ms'),
    (u, t) => { clocks(AR, false); score1({ h: 19, a: 18, clock: '0:00', period: 4 });
      const sh = t > Tbooed - 0.1; place(HOLDER, C14, Math.PI, sh ? 'shrug' : 'idle', [[t0, 'smug'], [Tbooed, 'grin']], t, { k2cam: 0.75, accents: [Tbooed, Tcheer], ...(sh ? {} : HOLDP) });
      HOLDER.root.updateMatrixWorld(true); if (sh) ballAt(hw(HOLDER, 'r').add(V(0, 0.14, 0)), t); else holdBall(HOLDER, t);
      [[1.1, 0, Tbooed], [-1.3, 1, Tcheer]].forEach(([x, i, T]) => { const up = smooth(T - 0.25, T + 0.05, t), c = FANS[i], wv = Math.sin(t * 7 + i) * 0.05;
        sitFan(c, x, t, i ? 'laugh' : 'angry', { hr: [0.12, lerp(0.95, 1.75, up) + wv, 0.32], hl: [-0.12, lerp(0.95, 1.7, up) + wv, 0.32], still: true, k2cam: 0.5 });
        c.root.updateMatrixWorld(true); const s = SIGNS[i]; s.visible = true; s.position.copy(hw(c, 'r').lerp(hw(c, 'l'), 0.5)).add(V(0, -0.25, 0)); s.rotation.set(0, Math.PI + 0.1 * Math.sin(t * 3 + i), 0.12 * Math.sin(t * 6 + i)); }); },
    O({ place: N1, xf: true, dofType: 'ms', focusOn: HOLDER, crowd: (t) => ({ split: true, stand: 0.5 }) }));
  fx(Tbooed + 0.05, 'impact', () => AW1(1.1, 2.1 + FY, FZ - 0.2), 0.4); fx(Tcheer + 0.05, 'sparkle', () => AW1(-1.3, 2.2 + FY, FZ - 0.2), 0.6); }

// ---------------- per-shot reset of shared state; QA ----------------
const MINE = new Set(X.S.filter(s => s.t >= T6 - 1e-6));
const MYCAST = [HOLDER, FOUST, PASSER, PIST3, MIKAN, ...LAK, REF, ...FANS, BIAS, HOST, ...CON, ...MODP];
for (const sh of X.S) { const f = sh.act; if (!MINE.has(sh)) continue;
  sh.act = (u, t) => { for (const c of MYCAST) { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.hat) c.hat.visible = true; }
    MIKAN.root.scale.setScalar(MIKAN_S); if (PA && PA.helpers && PA.helpers.props0) PA.helpers.props0(); QM.visible = QSH.visible = false; f(u, t); }; }
X.B047 = { AR, MOD, QZ };
if (window.BDBG) { const M = X.S.filter(s => s.t >= T6 - 1e-6); console.error('BSHOTS ' + M.map((s, i) => s.t.toFixed(2) + '+' + (((M[i + 1] ? M[i + 1].t : DUR) - s.t).toFixed(2))).join(' ')); }
}
