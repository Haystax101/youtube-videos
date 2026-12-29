// Ep 059 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t. Every hold has a linear
// camera move (tracking, arc or push), so measure.py never counts it as still.
// [7]  B1a tracking alongside the hero, running everywhere and nowhere: the ball rolls straight past him
//      B1b ('His') two team mates: one with his head in his hands, one covering his eyes
//      B1c ('embarrassing') front row of the home stand: fans wincing
// [8]  B2a the fourth official lifts the board, red 33 on 'substituted'; the hero stops and points at himself
//      B2b ('Off') he trudges off toward the touchline (33 on his back), past the manager; the scoreboard reads 0-2
// [9]  B3 (crossfade) the dressing room: the calendar flips fourteen days; the manager tears the contract on 'signing' and drops
//      it in the bin on 'released'; the empty peg behind him
// [10] B4a (crossfade) the office: the manager at a big checklist, his pen runs down five empty boxes on 'nobody checked'
//      B4b ('because') close on the desk phone, he glances at it, pleased      B4c ('being') he shrugs to the lens
// [11] B5a (crossfade) a cockpit: a nervous man in a captain's cap jabs random buttons
//      B5b ('someone') the handset swings on its cord in front of him; the warning lamps flash on 'great at flying'
// [12] B6a (crossfade) a modern TV studio: the video wall, 53 MINUTES pops on 'fifty', a replay of the air kick loops
//      B6b ('People') the presenter and her co-host crack up
// [13] B7 (crossfade) back on the 1996 pitch: the hero alone at the touchline turns to the lens, slow arc, held to the end
// Sets and props: prototypes/ricks-look/dia1996b.js (mine: dressing room, cockpit, studio, contract, bin, calendar, checklist,
// handset, pilot cap, scarves; plus stand-ins for agent A's stadium, office, board and ball). The stadium, the office, the hero,
// the manager, the team mates, the fourth official, the kit and the board are agent A's (X.P059 from shots_a.js / dia1996.js);
// until A's module is there, stand-ins keep the page running.
import * as DB from '../../prototypes/ricks-look/dia1996b.js';
import { repaint as repaintOB } from '../../prototypes/ricks-look/obree1993.js';   // plain one-colour clothes for my own extras
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam, P3 } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P059 = X.P059 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the framing P.
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth (x 1/0.55)
const Y_ = (o, p, rx = 0, ry = 0, rz = 0) => { o.visible = true; o.position.copy(p); o.rotation.set(rx, ry, rz); };
const lerpV = (a, b, k) => a.clone().lerp(b, k);
X.INSIDE = X.INSIDE || [];

// ---------------- agent A's stadium, office, cast, kit and board (X.P059 from shots_a.js; else dia1996.js directly) ----------------
const PA = X.P059, D = PA.D || await import('../../prototypes/ricks-look/dia1996.js');
const FB = { fanA: 'Female_Adult_01', fanB: 'Delivery_Male_01', fanC: 'Female_Adult_12', pilot: 'Business_Male_04', presenter: 'Business_Female_03' };
const pick = (...names) => { for (const n of names) { if (PA.cast && PA.cast[n]) return PA.cast[n]; if (PA[n]) return PA[n]; } return null; };
await D.loadCast(THREE, P3, ['dia', 'manager', 'mate:0', 'mate:1', 'fourth']); await P3.load(THREE, [...new Set(Object.values(FB))]);
const spec = (seed) => ({ bean: true, seed, hat: 'none', hair: '#3a2a22', hairStyle: 'side', costume: { base: '#3f5a7a' } });
let seedN = 5900;
const mine = (role, o = {}) => { const n = o.model || FB[role], seed = ++seedN; const c = X.addCast(P3.person(THREE, X.makeSticky(THREE, spec(seed)), n, { seed, scale: o.scale ?? 1 })); c.role = role; c.qaName = role; return c; };
const theirs = (role, i = 0) => X.addCast(D.person(THREE, X.makeSticky, P3, role, { i }));
const HERO = pick('DIA', 'HERO') || theirs('dia');
const MAN = pick('MANAGER', 'MAN') || theirs('manager');
const MATES = (pick('MATES') || []).length >= 2 ? pick('MATES') : [theirs('mate', 0), theirs('mate', 1)];
const FOURTH = pick('FOURTH') || theirs('fourth');
const FANS = [mine('fanA'), mine('fanB'), mine('fanC')];
const PILOT = mine('pilot'), PRES = mine('presenter');
DB.scarfOn(THREE, FANS[0], ['#d8261c', '#f4f4ef']); DB.scarfOn(THREE, FANS[1], ['#d8261c', '#17121c']); DB.scarfOn(THREE, FANS[2], ['#d8261c', '#f4f4ef']);
repaintOB(THREE, FANS[1], '#c8201a', 'fanB'); repaintOB(THREE, PILOT, '#1c2848', 'pilot'); DB.pilotCap(THREE, PILOT);

// ---------------- sets ----------------
const setOf = (keys, mk) => { for (const k of keys) { const n = PA.names && PA.names[k]; if (n && X.SETS[n]) return [X.SETS[n], n]; } for (const [n, g] of Object.entries(X.SETS)) if (keys.some(k => g.name === k)) return [g, n]; return mk(); };
const [STADIUM, STNAME] = setOf(['stadium'], () => [X.addSet('b_stadium', D.stadium(THREE)), 'b_stadium']);
const [OFFICE, OFNAME] = await (async () => { for (const k of ['office']) { const n = PA.names && PA.names[k]; if (n && X.SETS[n]) return [X.SETS[n], n]; } for (const [n, g] of Object.entries(X.SETS)) if (g.name === 'office') return [g, n]; return [X.addSet('b_office', await D.office(THREE)), 'b_office']; })();
const DRESS = X.addSet('b_dressing', DB.dressing(THREE)), COCK = X.addSet('b_cockpit', DB.cockpit(THREE)), STU = X.addSet('b_studio', DB.studio(THREE));
// pitch frame: origin on the main-stand touchline under the fourth official's spot (A's stadium: z = +34), x along the line,
// -z into the pitch, +z toward the main stand
const PF = { o: V(0, 0, STADIUM.userData.W2 ?? 34), yaw: 0 };
const PW = (x, y, z) => wp(STADIUM, V(PF.o.x + x, PF.o.y + y, PF.o.z + z));
const PY = (ry) => ry + PF.yaw;
const DW = (x, y, z) => wp(DRESS, V(x, y, z)), CW = (x, y, z) => wp(COCK, V(x, y, z)), SW = (x, y, z) => wp(STU, V(x, y, z));
const DM = DRESS.userData.marks, CM = COCK.userData.marks, SM = STU.userData.marks, OM = OFFICE.userData.marks;
const scoreboard = (q) => { const sb = STADIUM.userData.score; if (sb && sb.set) sb.set(q); };
const OUT = PA.env || (X.ENV.nov ? 'nov' : 'day');   // the outdoor env agent A's stadium shots use (November overcast)

// ---------------- props ----------------
const BALL = P_(D.ball(THREE));
const BOARD = P_(D.subBoard(THREE));
const CONTRACT = P_(DB.contract(THREE)), BIN = P_(DB.bin(THREE)), CAL = P_(DB.calendar(THREE)), CHECK = P_(DB.checklist(THREE)), HANDSET = P_(DB.handset(THREE));
const PEN = P_(D.pen(THREE));

// =====================================================================================================================
// [7] "He runs everywhere, and nowhere. His team mates said it was embarrassing to watch."
const T7 = TB(7), T8 = TB(8), Truns = wt(7, 'runs', 0.05), Tnowhere = wt(7, 'nowhere', 0.32), THis = wt(7, 'His', 0.43), Temb = wt(7, 'embarrassing', 0.72), Twatch = wt(7, 'watch', 0.92);
// B1a: tracking alongside him at running pace; he weaves about, the ball rolls past under his nose the other way
const t1a = THis - 0.1, VX = 2.6, X0r = -4.2, ZR = -19;
// one continuous leg (a waypoint switch restarts walkTo's stride phase and makes the arms jump), at a steady jog, slightly diagonal
const RUNP = [[T7 - 0.3, X0r - VX * 0.3, ZR + 1.2], [t1a + 0.5, X0r + VX * (t1a + 0.5 - T7), ZR - 0.4]];
const heroRun = (t) => { const a = RUNP[0], b = RUNP[1], dx = b[1] - a[1], dz = b[2] - a[2], D = Math.hypot(dx, dz), e = 0.7 / D, dt = b[0] - a[0];
  return { a: PW(a[1] - dx * e, 0, a[2] - dz * e), b: PW(b[1] + dx * e, 0, b[2] + dz * e), u0: a[0] - dt * e, u1: b[0] + dt * e, ry: Math.atan2(dx, dz) + PF.yaw }; };
// walkTo eases position with smoothstep over the leg: feed it the inverse so he covers ground at a constant speed (the camera tracks at VX)
const unEase = (t, u0, u1) => { const y = clamp((t - u0) / (u1 - u0)); return u0 + (u1 - u0) * (0.5 - Math.sin(Math.asin(1 - 2 * y) / 3)); };
const runZ = (x) => lerp(RUNP[0][2], RUNP[1][2], (x - RUNP[0][1]) / (RUNP[1][1] - RUNP[0][1]));
const Tball = lerp(T7, Tnowhere, 0.62);   // the ball crosses his path just in front of him (camera side)
const BV = 7.5, ballAt = (t) => { const x = X0r + VX * (Tball - T7) - BV * (t - Tball), z = runZ(X0r + VX * (Tball - T7)) + 0.55 - 0.25 * (t - Tball); return { p: PW(x, 0, z), d: -BV * (t - Tball) }; };
const ballOn = (t) => { const b = ballAt(t); Y_(BALL, b.p, 0, 0, 0); BALL.userData.roll(b.d, PY(Math.PI / 2)); };
{ const t0 = T7;
  shot(t0, OUT, camT(t0, (t) => { const xc = X0r + VX * (t - T7) - 0.15, k = clamp((t - t0) / (t1a - t0)); return { p: PW(xc + lerp(0.7, -0.3, k), lerp(1.2, 1.4, k), ZR + 5.0), l: PW(xc, 1.0, ZR + 0.2), fov: 38 }; }, 'ms'),
    (u, t) => { const s = heroRun(t); P0(HERO); HERO.walkTo(cam, s.a, s.b, unEase(t, s.u0, s.u1), s.u0, s.u1, s.ry, 'idle', [[0, 'focus'], [Tnowhere - 0.1, 'worried']], t, { run: true, k2cam: 0, look3d: lerp(0.1, 0.5, smooth(Tnowhere - 0.2, Tnowhere + 0.2, t)) });
      ballOn(t); },
    O({ place: STNAME, xf: false, focusOn: HERO, crowd: { cheer: 0.25 } }));
  fx(Tball + 0.1, 'dust', () => { const x = X0r + VX * (Tball + 0.1 - T7); return PW(x, 0.05, runZ(x)); }, 0.5); }
// B1b: two team mates, staggered: one with both hands on his head, one with a hand over his eyes; the hero runs about behind them
const MA = PW(-0.55, 0, ZR - 1.2), MB = PW(0.35, 0, ZR - 2.6), MAY = PY(0.2), MBY = PY(-0.35);
const matesAct = (t) => { const k = smooth(THis - 0.15, THis + 0.25, t), hA = MA.clone().add(V(0, 1.72, 0)), hB = MB.clone().add(V(0, 1.6, 0));
  P0(MATES[0]); MATES[0].place(cam, MA, MAY, 'idle', [[0, 'worried'], [THis + 0.2, 'pain']], t, { k2cam: 0, look3d: 0.35, hl: loc(MA, MAY, lerpV(MA.clone().addScaledVector(RIGHT(MAY), 0.25).add(V(0, 1.0, 0.0)), hA.clone().addScaledVector(RIGHT(MAY), 0.1).add(V(0, 0.1, 0)), k)), hr: loc(MA, MAY, lerpV(MA.clone().addScaledVector(RIGHT(MAY), -0.25).add(V(0, 1.0, 0.0)), hA.clone().addScaledVector(RIGHT(MAY), -0.1).add(V(0, 0.1, 0)), k)) });
  MATES[0].puppet.head.rotation.x = 0.15 * k;
  const k2 = smooth(THis + 0.05, THis + 0.4, t), eye = hB.clone().addScaledVector(FWD(MBY), 0.13);
  P0(MATES[1]); MATES[1].place(cam, MB, MBY, 'idle', [[0, 'sad'], [THis + 0.3, 'pain']], t, { k2cam: 0, look3d: 0.3, hr: loc(MB, MBY, lerpV(MB.clone().addScaledVector(RIGHT(MBY), -0.22).add(V(0, 0.95, 0.05)), eye.clone().addScaledVector(RIGHT(MBY), -0.02), k2)) }); };
const HRB = (t) => { const a = PW(3.5, 0, ZR - 6), b = PW(-3.5, 0, ZR - 7.5); return { a, b, ry: Math.atan2(b.x - a.x, b.z - a.z) }; };
{ const t0 = t1a, t1 = Temb - 0.1, L = [-0.15, 1.45, ZR - 1.8];
  shot(t0, OUT, camT(t0, (t) => arcC(PW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 0.9, 1.6, L[2] + 4.6], 0.3, 0.2), 'ms'),
    (u, t) => { matesAct(t); const r = HRB(t); P0(HERO); HERO.walkTo(cam, r.a, r.b, t, t0 - 0.2, t1 + 0.4, r.ry, 'idle', 'worried', t, { run: true, k2cam: 0, look3d: 0.2 }); },
    O({ place: STNAME, focusOn: MATES[0], crowd: { cheer: 0.1 } })); }
// B1c: home fans on the walkway in front of the main stand wince (one behind her hands, one hand to his brow)
const FAN = [[19.7, 4.45], [20.6, 4.6], [21.6, 4.4]].map(([x, z], i) => ({ p: PW(x, 0, z), yaw: PY(-2.45 + (i - 1) * 0.12) }));
const fansAct = (t) => { const k = smooth(Temb - 0.1, Temb + 0.3, t);
  FAN.forEach((f, i) => { const c = FANS[i], hp = f.p.clone().add(V(0, 1.58, 0)).addScaledVector(FWD(f.yaw), 0.14); P0(c);
    if (i === 0) c.place(cam, f.p, f.yaw, 'idle', [[0, 'worried'], [Temb, 'shock']], t, { k2cam: 0.3, look3d: 0.45, hl: loc(f.p, f.yaw, lerpV(f.p.clone().addScaledVector(RIGHT(f.yaw), 0.22).add(V(0, 0.95, 0.1)), hp.clone().addScaledVector(RIGHT(f.yaw), 0.11).addScaledVector(FWD(f.yaw), -0.08).add(V(0, -0.08, 0)), k)), hr: loc(f.p, f.yaw, lerpV(f.p.clone().addScaledVector(RIGHT(f.yaw), -0.22).add(V(0, 0.95, 0.1)), hp.clone().addScaledVector(RIGHT(f.yaw), -0.11).addScaledVector(FWD(f.yaw), -0.08).add(V(0, -0.08, 0)), k)) });
    else if (i === 1) c.place(cam, f.p, f.yaw, 'idle', [[0, 'sceptical'], [Temb + 0.05, 'pain']], t, { k2cam: 0.2, look3d: 0.4, hr: loc(f.p, f.yaw, lerpV(f.p.clone().addScaledVector(RIGHT(f.yaw), -0.22).add(V(0, 0.95, 0.1)), hp.clone().add(V(0, 0.12, 0)), k)) });
    else c.place(cam, f.p, f.yaw, 'idle', [[0, 'surprised'], [Temb + 0.1, 'worried']], t, { k2cam: 0.25, look3d: 0.5, hl: loc(f.p, f.yaw, f.p.clone().addScaledVector(RIGHT(f.yaw), 0.12).addScaledVector(FWD(f.yaw), 0.2).add(V(0, 1.42, 0))), hr: loc(f.p, f.yaw, f.p.clone().addScaledVector(RIGHT(f.yaw), -0.12).addScaledVector(FWD(f.yaw), 0.2).add(V(0, 1.42, 0))) });
  }); };
{ const t0 = Temb - 0.1, t1 = T8, L = [20.6, 1.5, 4.5];
  shot(t0, OUT, camT(t0, (t) => arcC(PW, t, t0 - 0.2, t1 + 0.2, L, [L[0] - 3.6, 1.6, L[2] - 1.1], -0.28, 0.2), 'ms'),
    (u, t) => { fansAct(t); }, O({ place: STNAME, focusOn: FANS[1], crowd: { cheer: 0 } })); }

// [8] "So the substitute gets substituted. Off he comes, before the final whistle."
const Tsub = wt(8, 'substitute', 0.1), Tsubd = wt(8, 'substituted', 0.27), TOff = wt(8, 'Off', 0.45), Tbefore = wt(8, 'before', 0.68), Tfinal = wt(8, 'final', 0.8), T9 = TB(9);
// B2a: from the pitch: the fourth official lifts the board, red 33; the hero jogs up to the touchline, sees it, points at himself
const F4 = (STADIUM.userData.marks.fourth ? wp(STADIUM, STADIUM.userData.marks.fourth) : PW(0, 0, 1.3)), F4Y = PY(Math.PI - 0.2), HSTOP = PW(1.3, 0, -0.55), HSY = PY(Math.PI + 0.4);
const boardAt = (t) => { const up = smooth(Tsub - 0.35, Tsub + 0.1, t); return F4.clone().addScaledVector(FWD(F4Y), lerp(0.32, 0.26, up)).add(V(0, lerp(0.55, 1.2, up), 0)); };   // the handle bottom
const fourthAct = (t) => { const bp = boardAt(t); Y_(BOARD, bp, 0, F4Y, 0); BOARD.updateMatrixWorld(true); BOARD.userData.set({ off: 33, on: 12, k: smooth(Tsub - 0.1, Tsub + 0.05, t) });
  const g = BOARD.userData.grips.map(q => BOARD.localToWorld(q.clone()));
  P0(FOURTH); FOURTH.place(cam, F4, F4Y, 'idle', [[0, 'focus']], t, { k2cam: 0, look3d: 0.1, grip: 0.8, hl: loc(F4, F4Y, g[0]), hr: loc(F4, F4Y, g[1]) }); };
const HA0 = PW(4.8, 0, -1.7), Tstop = Tsub + 0.05, HWY = Math.atan2(HSTOP.x - HA0.x, HSTOP.z - HA0.z);
{ const t0 = T8, t1 = TOff - 0.05, L = [0.65, 1.42, 0.25];
  shot(t0, OUT, camT(t0, (t) => arcC(PW, t, t0 - 0.2, t1 + 0.2, L, [1.2, 1.62, -5.1], -0.5, 0.22, { dl: [-0.3, 0, 0] }), 'ms'),
    (u, t) => { fourthAct(t); P0(HERO); const pt = smooth(Tsubd - 0.2, Tsubd + 0.15, t), chest = HSTOP.clone().add(V(0, 1.3, 0)).addScaledVector(FWD(HSY), 0.12);
      if (t < Tstop) HERO.walkTo(cam, HA0, HSTOP, t, T8 - 0.7, Tstop, HWY, 'idle', 'focus', t, { run: true, k2cam: 0, look3d: 0.2 });
      else { const ry = HWY + (((HSY - HWY + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * smooth(Tstop, Tstop + 0.4, t);
        HERO.place(cam, HSTOP, ry, 'idle', [[0, 'focus'], [Tsubd - 0.1, 'surprised']], t, { k2cam: 0.1, look3d: 0.3, ...(pt > 0.01 ? { hr: loc(HSTOP, ry, lerpV(HSTOP.clone().addScaledVector(RIGHT(ry), -0.22).add(V(0, 0.95, 0.05)), chest, pt)) } : {}) }); } },
    O({ place: STNAME, focusOn: HERO, crowd: { cheer: 0.15 } }));
  fx(Tsub + 0.05, 'glow', () => boardAt(Tsub + 0.1).add(V(0, 0.62, 0)), 0.5); }
// B2b: he trudges off toward the home dugout, 33 on his back, past the manager, who doesn't look at him
const MSPOT = PW(-7.3, 0, 1.55), MSY = PY(Math.PI + 0.35), WA = PW(-1.5, 0, -4.0), WB = PW(-6.0, 0, 2.2);
{ const t0 = TOff - 0.05, t1 = T9;
  shot(t0, OUT, camT(t0, (t) => { const k = clamp((t - t0) / (t1 - t0)); return { p: PW(lerp(0.9, -2.6, k), lerp(1.75, 1.65, k), lerp(-7.4, -3.4, k)), l: PW(lerp(-3.4, -6.4, k), 1.45, lerp(-1.6, 1.4, k)), fov: 38 }; }, 'ms'),
    (u, t) => { scoreboard({ home: 0, away: 2, min: 85 }); P0(HERO); HERO.walkTo(cam, WA, WB, t, t0 - 0.3, t1 + 0.4, Math.atan2(WB.x - WA.x, WB.z - WA.z), 'idle', 'sad', t, { k2cam: 0, look3d: 0 }); HERO.puppet.head.rotation.x = 0.3;
      P0(MAN); MAN.place(cam, MSPOT, MSY, 'idle', [[0, 'angry'], [Tbefore, 'sceptical']], t, { k2cam: 0.25, look3d: 0.2 }); MAN.puppet.head.rotation.y = 0.3 * smooth(Tbefore - 0.3, Tbefore + 0.3, t); },
    O({ place: STNAME, focusOn: HERO, dofType: 'fs', crowd: { cheer: 0 } })); }

// [9] "Two weeks after signing, he was released."
const TTwo = wt(9, 'Two', 0.02), Tweeks = wt(9, 'weeks', 0.12), Tsign = wt(9, 'signing', 0.32), Thew = wt(9, 'he', 0.53), Trel = wt(9, 'released', 0.65), T10 = TB(10);
// B3: the dressing room: calendar flips 22 Nov -> 6 Dec; the manager tears the contract on 'signing', drops it in the bin on 'released'
const DS = DM.stand.clone().add(DRESS.position), DSY = -0.35, BINP = DM.bin.clone().add(DRESS.position), CALP = DM.calendar.clone().add(DRESS.position);
const calDay = (t) => 22 + 14 * smooth(TTwo - 0.05, Tsign - 0.05, t);
const tearK = (t) => smooth(Tsign - 0.05, Tsign + 0.22, t), dropK = (t) => smooth(Thew - 0.05, Trel + 0.05, t), fallK = (t) => clamp((t - Trel - 0.02) / 0.3);
const halfAt = (t, s) => { const tk = tearK(t), dk = dropK(t), fk = fallK(t), chest = DS.clone().addScaledVector(FWD(DSY), 0.36).add(V(0, 1.3, 0)), over = BINP.clone().add(V(s * 0.05, 0.95, 0));
  const held = chest.clone().addScaledVector(RIGHT(DSY), -s * (0.004 + 0.16 * tk)).add(V(0, 0.05 * tk, 0)), p = held.lerp(over, dk);
  const ry = DSY + dk * 0.6 * s, xa = V(Math.cos(ry), 0, -Math.sin(ry));
  if (fk > 0) p.lerp(BINP.clone().add(V(0, 0.17, 0)).addScaledVector(xa, -s * 0.0225), fk * fk);   // ends leaning upright inside, centred on the bin's axis
  return { p, ry, rz: s * 0.35 * tk * (1 - dk), rx: lerp(-0.1, -0.35 * (s < 0 ? 1 : -1), fk) }; };
const dressAct = (t) => { Y_(BIN, BINP, 0, 0, 0); Y_(CAL, CALP, 0, 0, 0); CAL.userData.set({ day: calDay(t) });
  const [HL, HR] = CONTRACT.userData.halves; CONTRACT.visible = true; CONTRACT.position.set(0, 0, 0); CONTRACT.rotation.set(0, 0, 0);
  for (const [h, s] of [[HL, -1], [HR, 1]]) { const q = halfAt(t, s); h.position.copy(q.p); h.rotation.order = 'YXZ'; h.rotation.set(q.rx, q.ry + Math.PI * 0 , q.rz); }
  const hands = [-1, 1].map(s => { const q = halfAt(t, s), edge = q.p.clone().addScaledVector(RIGHT(DSY), -s * 0.08).add(V(0, 0.09, 0)), rest = DS.clone().addScaledVector(RIGHT(DSY), -s * 0.24).add(V(0, 0.92, 0.05));
    return lerpV(edge, rest, smooth(Trel + 0.02, Trel + 0.45, t)); });
  P0(MAN); MAN.place(cam, DS, DSY, 'idle', [[0, 'sceptical'], [Tsign - 0.1, 'angry'], [Trel + 0.2, 'smug']], t, { k2cam: 0.1, look3d: lerp(0.15, 0.5, smooth(Trel, Trel + 0.4, t)), grip: 0.75, hl: loc(DS, DSY, hands[0]), hr: loc(DS, DSY, hands[1]) });
  MAN.puppet.head.rotation.x = 0.28 * (1 - smooth(Trel, Trel + 0.4, t)); MAN.puppet.head.rotation.y = 0.35 * dropK(t) * (1 - smooth(Trel, Trel + 0.4, t)); };
X.INSIDE.push(() => (CONTRACT.visible && fallK(X.__t ?? 0) >= 1 ? CONTRACT.userData.halves.map(h => ({ item: h, container: BIN })) : []));
{ const t0 = T9, t1 = T10, L = [1.3, 1.4, -1.4];
  shot(t0, 'in', camT(t0, (t) => arcC(DW, t, t0 - 0.2, t1 + 0.2, L, [L[0] - 0.1, 1.45, L[2] + 4.0], -0.4, 0.2, { dl: [0.15, -0.05, 0] }), 'ms'),
    (u, t) => { X.__t = t; dressAct(t); }, O({ place: 'b_dressing', xf: true, focusOn: MAN }));
  fx(Tsign + 0.05, 'impact', () => DS.clone().addScaledVector(FWD(DSY), 0.4).add(V(0, 1.4, 0)), 0.35); }

// [10] "You see, nobody checked, because who would lie about being the best player in the world?"
const Tnobody = wt(10, 'nobody', 0.11), Tchecked = wt(10, 'checked', 0.24), Tbecause = wt(10, 'because', 0.35), Twho = wt(10, 'who', 0.44), Tlie = wt(10, 'lie', 0.52), Tbeing = wt(10, 'being', 0.6), Tbest = wt(10, 'best', 0.7), Tworld = wt(10, 'world', 0.9), T11 = TB(11);
// office spots: the easel beside the desk, the manager standing between them
const OEZ = wp(OFFICE, V(1.3, 0, -1.5)), OEY = -0.45;   // A's office: desk at (-0.9, -1.15), tactics board on the +x wall
const OMAN = wp(OFFICE, V(0.52, 0, -1.12)), OMY = 0.45;   // between the desk (local x -1.9..0.1, z -1.62..-0.68) and the easel
const PHONEP = wp(OFFICE, OM.deskPhone || V(-0.35, 0.79, -1.1));
const boxW = (i) => { const B = CHECK.userData.board, x0 = -B.w / 2 + (60 + 42) / 720 * B.w, y = B.y + B.h / 2 - (250 + i * 140) / 920 * B.h; return CHECK.localToWorld(V(x0, y, B.z + 0.02)); };
const easel = () => { Y_(CHECK, OEZ, 0, OEY, 0); CHECK.updateMatrixWorld(true); };
const penAt = (t) => { const run = smooth(Tnobody - 0.1, Tchecked + 0.25, t), f = run * 4, i = Math.min(3, Math.floor(f)), fr = f - i, a = boxW(i), b = boxW(i + 1), p = a.clone().lerp(b, smooth(0.25, 0.85, fr));
  const tap = Math.max(0, Math.sin(fr * Math.PI * 2)) * 0.03, out = CHECK.localToWorld(V(0, 0, 1)).sub(CHECK.localToWorld(V(0, 0, 0))).normalize(); return p.addScaledVector(out, 0.05 + tap); };
{ const t0 = T10, t1 = Tbecause - 0.05, Lw = OEZ.clone().lerp(OMAN, 0.62).sub(OFFICE.position), L = [Lw.x, 1.35, Lw.z];
  const OW = (x, y, z) => wp(OFFICE, V(x, y, z));
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, L, [L[0] - 0.7, 1.75, L[2] + 2.3], 0.3, 0.2), 'ms'),
    (u, t) => { easel(); const pp = penAt(t), out = CHECK.localToWorld(V(0, 0, 1)).sub(CHECK.localToWorld(V(0, 0, 0))).normalize(); Y_(PEN, pp, 0, 0, 0); PEN.lookAt(pp.clone().sub(out));
      P0(MAN); MAN.place(cam, OMAN, OMY, 'idle', [[0, 'focus'], [Tchecked, 'sceptical']], t, { k2cam: 0, look3d: 0.15, grip: 0.8, hr: loc(OMAN, OMY, pp.clone().addScaledVector(out, 0.07)) }); MAN.puppet.head.rotation.y = -0.2; },
    O({ place: OFNAME, xf: true, focusOn: MAN })); }
// B4b: across the desk: he stands at the end of it, a hand resting by the phone, and smiles at it
const DSK = wp(OFFICE, V(0.42, 0, -1.2)), DSKY = -0.9;
{ const t0 = Tbecause - 0.05, t1 = Tbeing - 0.05, Lw = PHONEP.clone().lerp(DSK, 0.55).sub(OFFICE.position), L = [Lw.x, 1.18, Lw.z];
  const OW = (x, y, z) => wp(OFFICE, V(x, y, z));
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 0.2, 1.38, L[2] + 2.1], -0.32, 0.2), 'ms'),
    (u, t) => { easel(); P0(MAN); MAN.place(cam, DSK, DSKY, 'idle', [[0, 'focus'], [Twho, 'smug']], t, { k2cam: 0.1, look3d: lerp(0.1, 0.5, smooth(Twho, Twho + 0.4, t)), grip: 0.3, hr: loc(DSK, DSKY, wp(OFFICE, V(0.02, 0.81, -1.08))) });
      MAN.puppet.head.rotation.x = 0.22 * (1 - smooth(Twho, Twho + 0.4, t)); },
    O({ place: OFNAME, focusOn: MAN })); }
// B4c: he shrugs to the lens; the empty checklist behind him
{ const t0 = Tbeing - 0.05, t1 = T11, Lw = OMAN.clone().sub(OFFICE.position), L = [Lw.x + 0.25, 1.42, Lw.z];
  const OW = (x, y, z) => wp(OFFICE, V(x, y, z));
  shot(t0, 'in', camT(t0, (t) => arcC(OW, t, t0 - 0.2, t1 + 0.2, L, [L[0] - 0.85, 1.62, L[2] + 2.1], -0.3, 0.22), 'ms'),
    (u, t) => { easel(); const k = smooth(Tbeing + 0.05, Tbest + 0.05, t) * (1 - 0.35 * smooth(Tworld, Tworld + 0.4, t)), ry = OMY - 0.3, side = (sg) => OMAN.clone().addScaledVector(RIGHT(ry), sg * lerp(0.2, 0.42, k)).addScaledVector(FWD(ry), lerp(0.08, 0.3, k)).add(V(0, lerp(0.88, 1.1, k), 0));
      P0(MAN); MAN.place(cam, OMAN, ry, 'idle', [[0, 'kind'], [Tbest - 0.1, 'smug']], t, { k2cam: 0.6, look3d: 0.8, grip: 0.1, hl: loc(OMAN, ry, side(1)), hr: loc(OMAN, ry, side(-1)) }); MAN.puppet.head.rotation.z = 0.14 * k; },
    O({ place: OFNAME, focusOn: MAN })); }

// [11] "It's like getting a job as a pilot because someone rang up and said you were great at flying."
const Tjob = wt(11, 'job', 0.2), Tpilot = wt(11, 'pilot', 0.33), Tsomeone = wt(11, 'someone', 0.5), Trang = wt(11, 'rang', 0.58), Tsaid = wt(11, 'said', 0.7), Tgreat = wt(11, 'great', 0.82), Tfly = wt(11, 'flying', 0.92), T12 = TB(12);
const SEAT = CM.seat.p.clone().add(COCK.position), SY = CM.seat.yaw, BTN = CM.buttons.map(b => b.clone().add(COCK.position));
// both hands jab the glareshield buttons (left half / middle): a new random pair every 0.36 s (pure: hashed from the step)
const OVH = BTN.filter(b => b.y - COCK.position.y > 1.0 && b.x - COCK.position.x < -0.5), PED = BTN.filter(b => b.y - COCK.position.y > 1.0 && b.x - COCK.position.x > -0.4 && b.x - COCK.position.x < 0.12);
const tapAt = (t, hand) => { const L = hand ? PED : OVH, per = hand ? 0.34 : 0.42, ph = (t + (hand ? 0.17 : 0)) / per, i = Math.floor(ph), f = ph - i;
  const pick = (n) => { const s = Math.sin(n * 12.9898 + (hand ? 7 : 1) * 78.233) * 43758.5453; return L[Math.floor((s - Math.floor(s)) * L.length)]; };
  const a = pick(i), b = pick(i + 1), m = smooth(0.45, 0.95, f), p = a.clone().lerp(b, m); p.y += 0.05 * Math.sin(Math.PI * m) + 0.012 * (1 - Math.min(1, f / 0.2)); return p; };
const pilotAct = (t, ex, o = {}) => { COCK.userData.set({ t, warn: o.warn ?? 0, roll: o.roll ?? 0 });
  const hl = tapAt(t, 1), hr = tapAt(t, 0); /* hl = the person's right hand (sticky convention) */ P0(PILOT); PILOT.place(cam, SEAT, SY, 'sit', ex, t, { seat: CM.seatH, edge: 0.2, k2cam: 0, look3d: o.look ?? 0.25, hl: fz(loc(SEAT, SY, hl)), hr: fz(loc(SEAT, SY, hr)) });
  PILOT.puppet.head.rotation.y = 0.35 * Math.sin(t * 3.1) * (o.dart ?? 1); PILOT.puppet.head.rotation.x = -0.15; PILOT.seat = null; };
const handsetAt = (t) => { const a = 0.32 * Math.sin((t - Tsomeone) * 2 * Math.PI * 0.62) * Math.exp(-Math.max(0, t - Tsomeone) * 0.25) + 0.05, HS = CM.handset.clone().add(COCK.position); return { p: HS, a }; };
// B5a: from the right seat: the captain jabs at random buttons
{ const t0 = T11, t1 = Tsomeone - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [-0.45, 1.22, -0.18], [0.34, 1.12, -0.72], 0.48, 0.22, { fov: 58 }), 'ms'),
    (u, t) => { pilotAct(t, [[0, 'worried'], [Tpilot, 'focus'], [Tpilot + 0.5, 'worried']], { look: 0.35 }); const h = handsetAt(T11); Y_(HANDSET, h.p, 0, 0, 0); HANDSET.userData.swing(0.05); },
    O({ place: 'b_cockpit', xf: true, focusOn: PILOT })); }
// B5b: the handset swings in front of him; warning lamps flash and the screens go red on 'great at flying'
{ const t0 = Tsomeone - 0.05, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [-0.55, 1.3, -0.2], [0.16, 1.46, -0.8], -0.12, 0.1, { fov: 58 }), 'ms'),
    (u, t) => { const w = smooth(Tgreat - 0.1, Tgreat + 0.1, t); pilotAct(t, [[0, 'worried'], [Tgreat, 'shock']], { warn: w, roll: 0.25 * w * Math.sin(t * 1.3), look: lerp(0.3, 0.7, w), dart: 1 - 0.7 * w });
      const h = handsetAt(t); Y_(HANDSET, h.p, 0, 0, 0); HANDSET.userData.swing(h.a, 0.1 * Math.sin(t * 2.1)); },
    O({ place: 'b_cockpit', focusOn: PILOT, expMul: 1 }));
  fx(Tgreat + 0.02, 'flash', () => SEAT.clone().add(V(0.15, 1.35, -0.45)), 0.25); }

// [12] "He played fifty three minutes in the Premier League. People still talk about them today."
const Tplayed = wt(12, 'played', 0.04), Tfifty = wt(12, 'fifty', 0.09), Tmin = wt(12, 'minutes', 0.22), TPeople = wt(12, 'People', 0.57), Ttalk = wt(12, 'talk', 0.68), Ttoday = wt(12, 'today', 0.86), T13 = TB(13);
const PRP = SM.presenter.clone().add(STU.position), PRY = -0.45;
const studioAct = (t, o = {}) => { STU.userData.set({ t: t - T12, k: ease(Tfifty - 0.05, Tfifty + 0.35, t) });
  const wallP = SM.wall.clone().add(STU.position).add(V(1.6, 0.6, 0)), g = o.point ?? 0, sh = PRP.clone().add(V(0, 1.42, 0)).addScaledVector(RIGHT(PRY), 0.18);
  const ry = o.yaw ?? PRY; P0(PRES); PRES.place(cam, PRP, ry, o.laugh ? 'laugh' : 'idle', o.prEx || [[0, 'happy']], t, { k2cam: o.k2c ?? 0.3, look3d: o.look ?? 0.5, ...(g > 0.01 ? { hl: loc(PRP, ry, lerpV(PRP.clone().addScaledVector(RIGHT(ry), 0.24).add(V(0, 0.95, 0.06)), sh.clone().addScaledVector(wallP.clone().sub(sh).normalize(), 0.5), g)) } : {}) }); };
// B6a: the video wall: 53 MINUTES pops on 'fifty'; the replay loops; the presenter beside it points up at it
{ const t0 = T12, t1 = TPeople - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(SW, t, t0 - 0.2, t1 + 0.2, [2.3, 2.0, -2.6], [4.1, 1.75, 2.1], 0.36, 0.28, { dl: [-0.4, 0, 0] }), 'fs'),
    (u, t) => { studioAct(t, { point: smooth(Tplayed, Tfifty, t), prEx: [[0, 'happy'], [Tmin, 'grin']], look: 0.35 }); },
    O({ place: 'b_studio', xf: true, focusOn: PRES, dofType: 'fs' }));
  fx(Tfifty + 0.05, 'sparkle', () => SM.wall.clone().add(STU.position).add(V(1.66, 0.9, 0.3)), 1.0); }
// B6b: closer: the presenter cracks up, the replay looping on the wall behind her
{ const t0 = TPeople - 0.05, t1 = T13, L = [SM.presenter.x - 0.05, 1.5, SM.presenter.z];
  shot(t0, 'in', camT(t0, (t) => arcC(SW, t, t0 - 0.2, t1 + 0.2, L, [L[0] + 1.15, 1.6, L[2] + 2.5], -0.28, 0.2), 'ms'),
    (u, t) => { studioAct(t, { laugh: t > Ttalk - 0.2, prEx: [[0, 'grin'], [Ttalk - 0.1, 'laugh']], look: 0.6, k2c: 0.6, yaw: 0.25 }); },
    O({ place: 'b_studio', focusOn: PRES }));
  fx(Ttalk, 'sparkle', () => PRP.clone().add(V(0.25, 1.95, 0.2)), 0.5); }

// [13] "Would you have let him on the pitch?"  B7: the hero alone at the touchline turns to the lens; slow arc, held to the end
const Tlet = wt(13, 'let', 0.45), HP = PW(3.0, 0, -0.9), HY0 = PY(-0.3), HY1 = PY(2.55);
{ const t0 = T13, L = [3.0, 1.5, -0.9];
  shot(t0, OUT, camT(t0, (t) => arcC(PW, t, t0 - 0.1, DUR + 0.3, L, [L[0] + 0.9, 1.62, L[2] - 2.6], -0.44, 0.2, { dl: [0.15, 0, 0], fov: 40 }), 'ms'),
    (u, t) => { const turn = smooth(t0 + 0.05, t0 + 0.7, t);
      P0(HERO); HERO.place(cam, HP, lerp(HY0, HY1, turn), 'idle', [[0, 'sad'], [t0 + 0.5, 'kind'], [Tlet, 'smug']], t, { k2cam: 0.5 * turn, look3d: lerp(0.1, 0.85, turn) }); },
    O({ place: STNAME, xf: true, focusOn: HERO, crowd: { cheer: 0 } })); }
X.P059.B = { DB, DRESS, COCK, STU };
}
