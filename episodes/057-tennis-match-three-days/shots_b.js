// Ep 057 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order,
// every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [7]  B1a dusk on the outside court: the groundsman hangs the last 9 on the hand-turned board (59-59), the light going
//      B1b the stand on its feet, arms up, WE WANT MORE placards pumping on 'we want more'
// [8]  B2a (crossfade + BLUR FLIGHT, dusk -> day 3) high over the court, flying down to the tall player: the forehand on 'breaks'
//      B2b the opponent at the net lunges, the ball zips past him on 'wins'
//      B2c the tall player drops to his knees, arms up; 70 - 68 pops on 'seventy' / 'sixty eight'
// [9]  B3a the courtside clock spins to 11 HRS 05 MIN on 'eleven hours'     B3b the umpire in his high chair scratches his head, '?'
// [10] B4a committee room: an official in a blazer clutches the TRADITION book    B4b the wall calendar tears 2010 -> 2018
//      B4c the official by a TV showing the 2018 marathon (26-24) puts the book down and shrugs on 'gave in'
// [11] B5a a family round a board game that never ends (wall clock spinning, pizza boxes piling)   B5b polite, exhausted faces
// [12] B6 (crossfade + BLUR FLIGHT) today's stadium: the big screen slams TIE BREAK on 'tie break'
//      B7a the bronze plaque for the record, UNBREAKABLE on 'never'     B7b the old scoreboard glitches at 47-47 and dies on 'can'
// [13] B8 the two players shake hands over the net and turn to the lens; held to the end
// Sets and props: prototypes/ricks-look/wimbledon2010b.js (mine: stadium, committee room, living room, hand-turned board, clock, plaque,
// book, calendar, board game, pizza boxes). The court, players, umpire, groundsman, ball kid, fans, rackets and ball are agent A's
// (X.P057 from shots_a.js / wimbledon2010.js), so the court looks the same in both halves.
import * as WB from '../../prototypes/ricks-look/wimbledon2010b.js';
import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
import { cheatYaw } from '../../prototypes/ricks-look/flatcast.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, cam, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P057 = X.P057 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// steady arc + push about a look point (set-local coords): constant speed from ta to tb, centred (k = 0.5) on the old framing P.
// dAz radians of orbit round the vertical through L, push = fraction of the distance closed over the move, dl = look-point drift
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov }; };
// flat heads are about twice the size of the 3D ones: close framings pull back along the same line (k) and lift (dy) (075's pullC)
const pullC = (c, k = 1, dy = 0) => { c.p.sub(c.l).multiplyScalar(k).add(c.l); c.p.y += dy; c.l.y += dy; return c; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const FWD = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), RIGHT = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw));   // a person's own right
const P0 = (c) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };
const showSpr = (sp, pos, q) => { sp.visible = q > 0.01; sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(Math.max(1e-3, q)); };
const lastShot = () => X.S[X.S.length - 1];
const fz = (h) => h;   // flat cast: hand targets are true points in the person's frame, seated or not (the old people3d depth fix is gone)
// a sprite locked to the lens: py = pixel row of its centre (1920 tall), px = pixel column; d metres in front
const lensAt = (px, py, d = 1.6) => { const f = cam.getWorldDirection(V(0, 0, 0)), up = V(0, 1, 0).applyQuaternion(cam.quaternion), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), hh = d * Math.tan(cam.fov * Math.PI / 360), hw = hh * X.W / X.H;
  return cam.position.clone().addScaledVector(f, d).addScaledVector(up, hh * (1 - 2 * py / X.H)).addScaledVector(rt, hw * (2 * px / X.W - 1)); };
X.INSIDE = X.INSIDE || [];
{ const d = Object.getOwnPropertyDescriptor(window, 'QA'); if (!d || d.configurable) { let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); } }

// ---------------- agent A's court, players, umpire, groundsman, ball kid, fans, racket and ball (X.P057, wimbledon2010.js) ----------------
const PA = X.P057; if (!PA || !PA.G || !PA.TALL) throw new Error('shots_b.js needs shots_a.js (X.P057) first');
const WA = PA.WB, G = PA.G, GM = G.userData.marks; G.userData.cam = cam;
const TALL = PA.TALL, OPP = PA.P2, UMP = PA.UMP, GRND = PA.GROUND[0], BKID = PA.KIDS[0];
// flat cast (stick figures, FLATSPEC in shots_a.js): the official, the board-game family, two more fans for the stand
const OFF = PA.flat('official'), DAD = PA.flat('dad'), MUM = PA.flat('mum'), KID = PA.flat('kid');
const FANS = [PA.FANS[0], PA.flat('fan', 1), PA.FANS[1], PA.flat('fan', 3)];

// ---------------- sets (the court is agent A's 'a_court'; my rooms and today's stadium) ----------------
const STAD = X.addSet('b_stadium', WB.stadium(THREE)), CLUB = X.addSet('b_club', WB.clubRoom(THREE)), HOME = X.addSet('b_home', WB.livingRoom(THREE));
STAD.userData.camRef.cam = cam;
const CW = (x, y, z) => wp(G, V(x, y, z)), SW = (x, y, z) => wp(STAD, V(x, y, z)), KW = (x, y, z) => wp(CLUB, V(x, y, z)), HW = (x, y, z) => wp(HOME, V(x, y, z));
const SCREEN = STAD.userData.screen, CAL = CLUB.userData.calendar, WCLK = HOME.userData.clock;
// my court furniture, placed once on A's court: the hand-turned board (+x side, faces -x), the courtside clock, the bronze plaque on the +x wall
const fixed = (o, p, ry) => { o.position.copy(p); o.rotation.set(0, ry, 0); o.updateMatrixWorld(true); return o; };
// ---------------- props ----------------
const RK1 = PA.props.RK1, RK2 = PA.props.RK2, BALL = PA.props.BALL;
const BOOK = P_(WB.ruleBook(THREE)), GAME = P_(WB.boardGame(THREE));
const PLACARDS = [P_(WB.placard(THREE, 'WE WANT MORE!', '#5a2a78')), P_(WB.placard(THREE, 'MORE!', '#1f8a4a'))];
const PAGES = [0, 1, 2, 3].map(i => P_(WB.calPage(THREE, 2010 + i)));
const PIZZA = [...Array(22)].map((_, i) => P_(WB.pizzaBox(THREE, i)));
const TV = P_(PB.tv(THREE, { w: 0.62 }));
const MAN = fixed(P_(WB.manualBoard(THREE)), CW(8.9, 0, -8), -Math.PI / 2), CLOCK = fixed(P_(WB.clockFace(THREE)), CW(8.9, 0, 8.5), -Math.PI / 2), PLAQ = fixed(P_(WB.plaque(THREE)), CW(9.48, 1.2, 4), -Math.PI / 2);
const Q1 = X.addProp(WB.qPop(THREE, '?', { h: 0.55 })), QSH = X.addProp(WB.inkShield(THREE, Q1));
const S70 = X.addProp(WB.scorePop(THREE, '70', { fill: '#ffd23a', h: 0.32 })), SDASH = X.addProp(WB.scorePop(THREE, '-', { fill: '#ffffff', h: 0.22 })), S68 = X.addProp(WB.scorePop(THREE, '68', { fill: '#ffffff', h: 0.32 }));
const UNBR = X.addProp(WB.scorePop(THREE, 'UNBREAKABLE', { fill: '#ff3b30', h: 0.16 }));
const Y_ = (o, x, y, z, ry = 0) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); };
// a racket in a hand: grip at the hand point, head pointing along dir
const QU = new THREE.Quaternion(), UPV = V(0, 1, 0);
const holdRacket = (rk, hand, dir, roll = 0) => { rk.visible = true; rk.position.copy(hand); QU.setFromUnitVectors(UPV, dir.clone().normalize()); rk.quaternion.copy(QU); rk.rotateY(roll); };

// ---------------- the tennis: ball path, forehand swing ----------------
const T8 = TB(8), Tbreaks = wt(8, 'breaks', 0.33), Twins = wt(8, 'wins', 0.47), Tseventy = wt(8, 'seventy', 0.65), Tsixty = wt(8, 'sixty', 0.86), T9 = TB(9);
const TP = CW(1.6, 0, 11.3), TPY = Math.PI;                                                   // the tall player on his baseline, facing -z
const shoulderOf = (p, yaw, sc = 1.1) => p.clone().add(V(0, 1.42 * sc, 0)).addScaledVector(RIGHT(yaw), 0.2);
// swing angle phi about the shoulder (0 = straight ahead, + = his right), height above the ground
const swing = (t, Th) => { if (t < Th - 0.65) return { phi: 0.35, h: 1.0, ready: 1 };
  if (t < Th - 0.15) { const k = smooth(Th - 0.65, Th - 0.15, t); return { phi: lerp(0.35, 2.1, k), h: lerp(1.0, 1.15, k), ready: 1 - k }; }
  if (t < Th + 0.25) { const k = smooth(Th - 0.15, Th + 0.25, t); return { phi: lerp(2.1, -1.7, k), h: lerp(1.15, 1.0, Math.sin(k * Math.PI)) + 0.45 * k, ready: 0 }; }
  const k = smooth(Th + 0.4, Th + 1.0, t); return { phi: lerp(-1.7, 0.35, k), h: lerp(1.45, 1.0, k), ready: k }; };
const swingHand = (p, yaw, t, Th, sc = 1.1) => { const s = swing(t, Th), S = shoulderOf(p, yaw, sc), d = FWD(yaw).multiplyScalar(Math.cos(s.phi)).addScaledVector(RIGHT(yaw), Math.sin(s.phi));
  const hand = S.clone().addScaledVector(d, 0.5).setY(p.y + s.h); const head = d.clone().add(V(0, 0.35 + 0.4 * s.ready, 0)).addScaledVector(FWD(yaw), 0.5 * s.ready).normalize(); return { hand, head, s }; };
// the winner: in from the far court, a bounce in front of him, struck on 'breaks', past the opponent on 'wins', bouncing deep
const CONTACT = (() => { const s = swingHand(TP, TPY, Tbreaks, Tbreaks); return s.hand.clone().addScaledVector(s.head, 0.5); })();
const PASS = CW(-2.85, 0.55, -3.0), BNC = CW(-3.5, 0, -6.8), END = CW(-4.3, 0.7, -10.5);
const seg = (a, b, k, h) => { const p = a.clone().lerp(b, k); p.y += h * Math.sin(Math.PI * k); return p; };
const ballAt = (t) => { const tin0 = Tbreaks - 1.05, tb = Tbreaks - 0.38, Tw = Math.max(Twins, Tbreaks + 0.3);
  if (t < tin0) return null; const B0 = CW(-2.2, 1.6, -9), B1 = CW(CONTACT.x - G.position.x - 0.15, 0, CONTACT.z - G.position.z - 2.6);
  if (t < tb) return seg(B0, B1, (t - tin0) / (tb - tin0), 0.9); if (t < Tbreaks) return seg(B1, CONTACT, (t - tb) / (Tbreaks - tb), 0.25);
  if (t < Tw) return seg(CONTACT, PASS, (t - Tbreaks) / (Tw - Tbreaks), 0.35); if (t < Tw + 0.22) return seg(PASS, BNC, (t - Tw) / 0.22, 0.05); if (t < Tw + 0.7) return seg(BNC, END, (t - Tw - 0.22) / 0.48, 0.6); return null; };
const showBall = (t) => { const p = ballAt(t); BALL.visible = !!p; if (p) { BALL.position.copy(p); BALL.rotation.set(t * 30, t * 17, 0); } };

// =====================================================================================================================
// [7] "At fifty nine all, it gets dark again. The crowd chants, we want more."
const T7 = TB(7), Tfifty = wt(7, 'fifty', 0.05), Tnine = wt(7, 'nine', 0.15), Tdark = wt(7, 'dark', 0.38), TThe = wt(7, 'The', 0.56), Tchants = wt(7, 'chants', 0.69), Twe = wt(7, 'we', 0.78), Twant = wt(7, 'want', 0.84), Tmore = wt(7, 'more', 0.9);
// B1a: the hand-turned board. Slots (board local x -0.72 -0.4 | 0.4 0.72) at y 1.63; the board faces -x, local x -> world +z
const plateWorld = (i, k) => { const s = MAN.userData.slots[i], PH = MAN.userData.plateH, a = -(1 - k) * Math.PI * 0.35; return MAN.localToWorld(V(s.x, s.y + PH / 2 - PH / 2 * Math.cos(a), s.z + 0.02 - PH / 2 * Math.sin(a))); };
const GP = CW(8.32, 0, -6.45), GPY = -2.05,   // (flat cast: 0.4 m to the side of the plate, so the reaching arm shows beside him, not behind his head)
      Thang0 = Tnine - 0.45, Thang1 = Tnine + 0.05;
{ const t0 = T7, t1 = TThe - 0.03;
  shot(t0, 'gloom', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [8.6, 1.61, -7.1], [4.85, 1.73, -3.95], 0.38, 0.3, { dl: [0, 0, 0.55] }), 'ms'),
    (u, t) => { MAN.visible = true; const kb = smooth(Thang0, Thang1, t); MAN.userData.set({ a: 59, b: 59, aPrev: 59, bPrev: 58, ka: 1, kb: t < Thang0 ? 0.001 : kb });
      const reach = t > Thang0 - 0.2 && t < Thang1 + 0.25, plate = plateWorld(3, Math.max(0.001, kb)), hand = plate.clone().add(V(-0.05, -0.05, 0.13));
      P0(GRND); const GP2 = GP.clone().add(V(-0.15, 0, 0.75)), Ts0 = Thang1 + 0.3, Ts1 = Ts0 + 0.7, ex1 = [[0, 'focus'], [Tnine + 0.2, 'smug'], [Tdark, 'worried']], rk = smooth(Thang0 - 0.4, Thang0 - 0.05, t) * (1 - smooth(Thang1 + 0.05, Thang1 + 0.4, t)), o1 = { k2cam: 0, look3d: reach ? 0.15 : 0.65, hl: [lerp(-0.27, loc(GP, GPY, hand)[0], rk), lerp(0.76, loc(GP, GPY, hand)[1], rk), lerp(0.02, loc(GP, GPY, hand)[2], rk)] };   // the hand rises from his side to the plate and back (no jump)
      if (t < Ts0) GRND.place(cam, GP, GPY, 'idle', ex1, t, o1); else GRND.walkTo(cam, GP, GP2, t, Ts0, Ts1, -1.75, 'idle', ex1, t, { k2cam: 0, look3d: 0.6, ry0: GPY, step: GP.distanceTo(GP2) / 2 });   // two steps: the feet meet as he stops
      SH1a.expMul = lerp(1.3, 1.0, smooth(Tdark - 0.2, Tdark + 0.6, t)); },
    O({ place: 'a_court', xf: true, dofType: 'ms', focusOn: GRND, sunYaw: 1, crowd: (t) => ({ cheer: 0.25, stand: 0.2 }) })); var SH1a = lastShot(); }
// B1b: the stand: four 3D fans in the front rows (the crowd cards leave them a hole), two placards pumping on the chant
const FANP = [[10.47, 0.35, -1.05], [10.47, 0.35, 0.05], [11.27, 0.77, -0.5], [11.27, 0.77, 0.65]].map(([x, y, z]) => CW(x, y, z)), FANY = -Math.PI / 2;
const pumpAt = (t, ph) => { let v = 0; for (const T of [Twe, Twant, Tmore]) v = Math.max(v, Math.exp(-Math.pow((t - T - ph) / 0.12, 2))); return v; };
{ const t0 = TThe - 0.03, t1 = TB(8);
  shot(t0, 'gloom', camT(t0, (t) => { const k = smooth(t0, t1 + 0.2, t); return { p: CW(lerp(5.1, 5.3, k), lerp(1.7, 1.75, k), lerp(-0.9, -0.1, k)), l: CW(10.6, lerp(1.95, 2.0, k), lerp(-0.65, -0.35, k)), fov: 40 }; }, 'fs'),
    (u, t) => { const up = smooth(TThe - 0.2, Tchants, t);
      FANS.forEach((c, i) => { P0(c); const P = FANP[i]; if (i === 0 || i === 2) { const pl = PLACARDS[i ? 1 : 0], pk = pumpAt(t, 0.04 * i), py = P.y + 0.75 + 0.12 * up + 0.15 * pk, pp = P.clone().addScaledVector(FWD(FANY), 0.28).addScaledVector(RIGHT(FANY), 0.26).setY(py);
          pl.visible = true; pl.position.copy(pp); pl.rotation.set(0, FANY, 0.06 * Math.sin(t * 3 + i));
          c.place(cam, P, FANY, 'idle', [[0, 'happy'], [Tchants, 'grin'], [Twe, 'laugh']], t, { k2cam: 0.3, look3d: 0.4, hl: loc(P, FANY, pp.clone().add(V(0, 0.15, 0))), hr: loc(P, FANY, pp.clone().add(V(0, 0.4, 0))) }); }
        else c.place(cam, P, FANY, up > 0.5 ? 'cheer' : 'idle', [[0, 'happy'], [Twe, 'laugh']], t, { k2cam: 0.3, look3d: 0.4 }); });
      SH1b.expMul = 1.1; },
    O({ place: 'a_court', dofType: 'fs', focusOn: FANS[1], sunYaw: 1, crowd: (t) => ({ fill: 0.8, sign: 0.25 * smooth(TThe - 0.2, Tchants, t), cheer: 0.3 + 0.5 * smooth(TThe - 0.2, Tchants, t), stand: smooth(TThe - 0.3, Tchants, t) }) })); var SH1b = lastShot(); }

// [8] "On the third day, Isner finally breaks through, and wins the final set seventy games to sixty eight."
// B2a: crossfade into day three high over the court, then a blur flight down to the tall player for the forehand on 'breaks'
const OPPA = CW(-1.6, 0, -11.6);
const Tf0 = T8 + 0.38, Tf1 = Math.min(Tf0 + 0.65, Tbreaks - 0.7);
const camA = (t) => { const k = smooth(T8, Tf0 + 0.3, t); return { p: CW(lerp(-4.5, -4.2, k), 11.5, lerp(-27, -26, k)), l: CW(1, 0, lerp(2, 2.6, k)), fov: 40 }; };
const camB = (t) => { const k = smooth(Tf1, Twins, t); return { p: CW(lerp(-0.35, -0.55, k), lerp(1.45, 1.4, k), lerp(7.7, 7.9, k)), l: CW(lerp(1.75, 1.9, k), 1.32, 11.1), fov: 40, dof: X.CAM.DOFPX.ms }; };
const PATH1 = FLY.flightPath({ holds: [camA, camB], flights: [{ t0: Tf0, t1: Tf1, lift: 3, shape: 'arc' }] });
const tallSwing = (t, o = {}) => { const s = swingHand(TP, TPY, t, Tbreaks); P0(TALL);
  const two = s.s.ready > 0.5, offH = two ? s.hand.clone().addScaledVector(s.head, 0.12) : shoulderOf(TP, TPY).addScaledVector(FWD(TPY), 0.35).addScaledVector(RIGHT(TPY), -0.55).setY(TP.y + 1.1);
  TALL.place(cam, TP, TPY, 'idle', o.ex || [[0, 'focus'], [Tbreaks - 0.1, 'grit'], [Tbreaks + 0.5, 'focus']], t, { k2cam: 0, look3d: o.look ?? 0.35, hl: loc(TP, TPY, s.hand), hr: loc(TP, TPY, offH) });
  holdRacket(RK1, TALL.handWorld('l'), s.head); };
{ const t0 = T8;
  shot(t0, 'day', (() => { const f = (s) => PATH1.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { tallSwing(t); showBall(t);
      P0(OPP); const side = Math.sin(t * 2.2) * 0.35; OPP.place(cam, OPPA.clone().add(V(side, 0, 0)), 0, 'idle', 'focus', t, { k2cam: 0, look3d: 0.2, hl: [-0.25, 1.0, 0.35], hr: [0.15, 1.0, 0.35] });
      const oh = OPP.root.localToWorld(V(0.25, 1.0, 0.38)); holdRacket(RK2, oh, V(0.1, 1, 0.6)); },
    O({ place: 'a_court', xf: true, fly: PATH1, sunT: Tf1 + 0.2, sunYaw: 1, dofType: 'ms', focusOn: TALL, crowd: { cheer: 0.25 } })); }
// B2b: the opponent at the net lunges to his right; the ball zips past him on 'wins'
const OPPN = CW(-0.8, 0, -2.9), OPPL = CW(-1.75, 0, -3.05), Tl0 = Twins - 0.42, Tl1 = Twins - 0.12;
{ const t0 = Twins - 0.42, t1 = Tseventy - 0.05;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return pullC({ p: CW(lerp(0.35, 0.25, k), lerp(1.15, 1.1, k), lerp(-0.4, -0.55, k)), l: CW(lerp(-1.3, -1.65, k), 0.85, -3.0) }, 1.35, 0.1); }, 'ms'),
    (u, t) => { showBall(t); P0(OPP); const lunge = smooth(Tl0, Tl1, t), ball = ballAt(Math.min(t, Twins)) || PASS, reachT = PASS.clone().add(V(0.25, 0.05, 0.1));
      const hand = OPPN.clone().add(V(0.15, 1.05, 0.35)).lerp(reachT, smooth(Tl0, Twins, t));
      // flat cast: a side-step lunge facing the lens (legs step along the travel, one full stride, so the feet meet as it ends), then he
      // sinks into the low kneel over 0.18 s (no pose jump)
      const lp = OPPN.clone().lerp(OPPL, lunge), dv = OPPL.clone().sub(OPPN), D = dv.length(), ty = Math.atan2(dv.x, dv.z), kq = 0.85 * smooth(Tl1, Tl1 + 0.18, t);
      if (t < Tl1) { const ry = cheatYaw(cam, lp, 0.3, OPP.k2); OPP.place(cam, lp, 0.3, 'run', [[0, 'focus'], [Tl0, 'grit']], t, { k2cam: 0, look3d: 0.3, dist: lunge * D, step: D, dir: Math.atan2(Math.sin(ty - ry), Math.cos(ty - ry)), hl: loc(lp, 0.3, hand) }); }
      else OPP.place(cam, OPPL, 0.3, 'kneel', [[0, 'grit'], [Twins + 0.15, 'shock']], t, { k2cam: 0, look3d: 0.45, q: kq, fr: [0.11, 0.05 + 0.36 * kq, -0.8 * kq], hl: loc(OPPL, 0.3, hand) });
      const hw = OPP.handWorld('l'); holdRacket(RK2, hw, reachT.clone().sub(hw).normalize().add(V(-0.4, 0.2, 0)).normalize());
      P0(TALL); TALL.place(cam, TP, TPY, 'idle', 'focus', t, { k2cam: 0, look3d: 0.1 }); RK1.visible = false; },
    O({ place: 'a_court', dofType: 'ms', focusOn: OPP, sunYaw: 1, crowd: (t) => ({ cheer: 0.3 + 0.6 * smooth(Twins, Twins + 0.3, t), stand: smooth(Twins, Twins + 0.5, t) }) })); }
// B2c: the tall player drops to his knees, arms up; '70' pops on 'seventy', '- 68' on 'sixty eight'; a ball kid sprints behind
const TK = CW(1.4, 0, 10.6), TKY = Math.PI + 0.25, Tdrop = Tseventy - 0.05;
{ const t0 = Tseventy - 0.05, t1 = T9;
  shot(t0, 'day', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [1.35, 0.98, 10.6], [0.0, 1.2, 7.2], 0.4, 0.22, { rise: -0.1 }), 'ms'),
    (u, t) => { P0(TALL); const up = smooth(Tdrop + 0.1, Tdrop + 0.5, t), S0 = TK.clone().add(V(0, 1.1, 0));
      const hl = S0.clone().addScaledVector(RIGHT(TKY), 0.38).add(V(0, lerp(0.0, 0.5, up), 0)).addScaledVector(FWD(TKY), 0.15), hr = S0.clone().addScaledVector(RIGHT(TKY), -0.38).add(V(0, lerp(0.0, 0.5, up), 0)).addScaledVector(FWD(TKY), 0.15);
      TALL.place(cam, TK, TKY, t < Tdrop ? 'idle' : 'kneel', [[0, 'surprised'], [Tdrop + 0.15, 'laugh']], t, { k2cam: 0, look3d: 0.7, q: 0.85, fr: [0.11, 0.36, -0.68], hl: loc(TK, TKY, hl), hr: loc(TK, TKY, hr) });
      RK1.visible = true; RK1.position.copy(TK.clone().addScaledVector(RIGHT(TKY), 0.55).addScaledVector(FWD(TKY), 0.45).setY(TK.y + 0.012)); RK1.rotation.set(-Math.PI / 2, 0, 0.9);
      const a = CW(-4.5, 0, 15.6), b = CW(4.5, 0, 15.6); P0(BKID); BKID.walkTo(cam, a, b, t, t0 + 0.1, t1 + 0.4, Math.PI / 2, 'run', 'happy', t, { k2cam: 0.2, run: true });
      // the score, locked to the lens in the label band (free by now): 70 on 'seventy', - 68 on 'sixty eight'
      showSpr(S70, lensAt(290, 335), pop(Tseventy, t, 0.14) * 0.75); showSpr(SDASH, lensAt(540, 335), pop(Tsixty - 0.05, t, 0.1) * 0.75); showSpr(S68, lensAt(790, 335), pop(Tsixty, t, 0.14) * 0.75); },
    O({ place: 'a_court', dofType: 'ms', focusOn: TALL, sunYaw: -1, crowd: { cheer: 0.9, stand: 1 } })); }

// [9] "Eleven hours of tennis. So why did nobody just change the rule?"
const T10 = TB(10), Thours = wt(9, 'hours', 0.15), TSo9 = wt(9, 'So', 0.38), Twhy = wt(9, 'why', 0.44), Tnobody = wt(9, 'nobody', 0.55), Trule = wt(9, 'rule', 0.9);
// B3a: the courtside clock: the hands race round to eleven hours, the counter landing on 11 HRS 05 MIN
{ const t0 = T9, t1 = Twhy - 0.1;
  shot(t0, 'day', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [8.85, 2.2, 8.5], [4.72, 2.47, 6.82], 0.36, 0.32), 'ms'),
    (u, t) => { CLOCK.visible = true; const k = smooth(t0 + 0.05, Thours + 0.15, t); CLOCK.userData.set({ hours: 11.0833 * k }); },
    O({ place: 'a_court', xf: true, dofType: 'ms', focusOn: null, sunYaw: 1, crowd: { cheer: 0.2 } }));
  fx(Thours + 0.35, 'sparkle', () => CW(8.8, 3.0, 8.5), 0.6); }
// B3b: low on the umpire's high chair: he scratches his head on 'nobody', a '?' pops on 'why' and grows on 'rule'
const UMPP = wp(G, GM.umpire).add(V(0.2, 0, 0)), UMPY = Math.PI / 2;
{ const t0 = Twhy - 0.1, t1 = T10;
  shot(t0, 'day', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [-7.2, 2.52, 0], [-4.65, 2.17, -1.7], -0.5, 0.2, { dl: [0, 0.15, 0] }), 'ms'),
    (u, t) => { P0(UMP); UMP.seat = PA.UCHAIR; const sc = smooth(Tnobody - 0.3, Tnobody, t) * (1 - smooth(Trule + 0.1, Trule + 0.4, t)), hp = UMPP.clone().add(V(0.05, 1.3, 0));
      const lift = 0.04 * Math.sin((t - Tnobody) * 9), hr = true ? { hl: fz([-lerp(0.2, 0.42, sc), lerp(0.85, 1.12, sc) + lift, lerp(0.3, 0.36, sc)]), hr: fz([lerp(0.2, 0.42, sc), lerp(0.85, 1.12, sc) - lift, lerp(0.3, 0.36, sc)]) } : {};   // palms up: why?
      UMP.place(cam, UMPP, UMPY, 'sit', [[0, 'focus'], [Twhy, 'sceptical'], [Tnobody, 'surprised'], [Trule, 'worried']], t, { seat: 0.6, k2cam: 0, look3d: lerp(0.2, 0.75, smooth(Twhy - 0.2, Twhy + 0.2, t)), ...hr });
      UMP.puppet.head.rotation.z = 0.12 * smooth(Twhy, Twhy + 0.3, t);
      const q = pop(Twhy, t, 0.2) * (0.75 + 0.35 * smooth(Trule - 0.1, Trule + 0.15, t)) * (1 + 0.04 * Math.sin(t * 6)); showSpr(Q1, hp.clone().add(V(0.15, 0.55, 0.1)), q); QSH.visible = Q1.visible; },
    O({ place: 'a_court', dofType: 'ms', focusOn: UMP, sunYaw: -1, crowd: { cheer: 0.15 } })); }

// [10] "You see, Wimbledon loved its old tradition. It took eight more years, and another endless match, before they finally gave in."
const T11 = TB(11), Tloved = wt(10, 'loved', 0.15), Ttrad = wt(10, 'tradition', 0.25), TIt = wt(10, 'It', 0.35), Ttook = wt(10, 'took', 0.38), Tyears = wt(10, 'years', 0.47), Tendless = wt(10, 'endless', 0.63), Tfinally = wt(10, 'finally', 0.83), Tgave = wt(10, 'gave', 0.92);
// B4a: the official hugs the TRADITION book on 'loved', holds it out on 'tradition' and shakes his head
const OFP = KW(0.55, 0, 0.55), OFY = 0.2;
{ const t0 = T10, t1 = TIt - 0.04;
  shot(t0, 'in', camT(t0, (t) => pullC(arcC(KW, t, t0 - 0.2, t1 + 0.2, [0.5, 1.39, 0.55], [0.15, 1.56, 3.0], 0.45, 0.3), 1.3, 0.05), 'ms'),
    (u, t) => { P0(OFF); const hug = smooth(Tloved - 0.3, Tloved + 0.1, t) * (1 - smooth(Ttrad - 0.25, Ttrad + 0.05, t)), out = smooth(Ttrad - 0.25, Ttrad + 0.1, t);
      const bp = OFP.clone().add(V(0, lerp(1.0, 1.08, hug) + 0.08 * out, 0)).addScaledVector(FWD(OFY), lerp(0.46, 0.36, hug) + 0.12 * out);   // below the flat figure's big head, clear of the legs
      Y_(BOOK, bp.x, bp.y, bp.z, OFY); BOOK.rotation.x = lerp(-0.2, 0.05, out) + 0.15 * hug;
      OFF.place(cam, OFP, OFY, 'idle', [[0, 'smug'], [Tloved, 'happy'], [Ttrad + 0.15, 'smug']], t, { k2cam: 0, look3d: 0.7, hl: loc(OFP, OFY, bp.clone().addScaledVector(RIGHT(OFY), 0.15)), hr: loc(OFP, OFY, bp.clone().addScaledVector(RIGHT(OFY), -0.15)) });
      OFF.puppet.head.rotation.y = 0.28 * Math.sin((t - Ttrad - 0.15) * 14) * smooth(Ttrad + 0.1, Ttrad + 0.25, t) * (1 - smooth(Ttrad + 0.6, Ttrad + 0.8, t)); },
    O({ place: 'b_club', xf: true, dofType: 'ms', focusOn: OFF })); }
// B4b: the wall calendar: eight pages torn off and flung toward the lens, 2010 -> 2018
const Tc0 = Ttook - 0.02, Tc1 = Math.min(Tyears + 0.6, Tendless - 0.35), FLIP = (Tc1 - Tc0) / 8;
const calAt = (t) => { const n = clamp(Math.floor((t - Tc0) / FLIP), 0, 8), f = n >= 8 ? 0 : clamp(((t - Tc0) - n * FLIP) / FLIP); return { year: 2010 + n, flip: t < Tc0 ? 0 : f }; };
const CALW = CAL.position.clone().add(CLUB.position);
{ const t0 = TIt - 0.04, t1 = Tendless - 0.05;
  shot(t0, 'in', camT(t0, (t) => arcC(KW, t, t0 - 0.2, t1 + 0.2, [-0.2, 1.9, -2.56], [-0.05, 1.87, 1.3], 0.42, 0.28, { dl: [0.35, 0.1, 0] }), 'ms'),
    (u, t) => { const c = calAt(t); CAL.userData.set(c);
      PAGES.forEach((pg, j) => { // page n (year 2010 + n) leaves when flip n ends, flies forward and spins; four props cycle
        let best = -1; for (let n = j; n < 8; n += 4) { const T = Tc0 + (n + 1) * FLIP; if (t >= T - 0.02 && t < T + 0.75) best = n; } pg.visible = best >= 0; if (best < 0) return;
        const T = Tc0 + (best + 1) * FLIP, k = clamp((t - T) / 0.75); pg.children[0].material.map = CAL.userData.pageTex(2010 + best); pg.children[0].material.needsUpdate = true;
        const side = (best % 2 ? 1 : -1) * (0.4 + 0.15 * (best % 3)); pg.position.copy(CALW).add(V(side * k * 1.4, 0.35 * Math.sin(k * 2.2) - 0.6 * k * k, 0.06 + 0.9 * k)); pg.rotation.set(-0.6 * k - 0.2, side * 2.5 * k, side * 1.6 * k); pg.scale.setScalar(1); }); },
    O({ place: 'b_club', dofType: 'ms', focusOn: null, expMul: 0.6 })); }   // expMul: the white calendar pages read blown out (check_bright)
// B4c: the official by the TV (the 2018 marathon, 26-24, still going): he puts the book down on 'finally' and shrugs on 'gave in'
const TVP = KW(1.55, 0.89, -2.3), OFP2 = KW(0.6, 0, -1.8), OFY2 = 0.35;   // flat cast: backed up to the sideboard so the book goes down at his side
const tvPaint = (t) => TV.userData.paint('m' + Math.floor(t * 8), (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a6a3a'); g.addColorStop(1, '#4fae46'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(10,20,40,.88)'; x.beginPath(); x.roundRect(60, 120, w - 120, 520, 40); x.fill(); x.font = '800 96px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#ffd23a'; x.fillText('2018', w / 2, 220); x.fillStyle = '#ffffff'; x.font = '800 230px Poppins, sans-serif'; x.fillText('26-24', w / 2, 420); x.font = '800 64px Poppins, sans-serif'; x.fillStyle = '#ff6a5a';
  x.fillText((Math.floor(t * 8) % 2 ? 'STILL ' : 'STILL ') + 'GOING...', w / 2, 580); x.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < h; y += 4) x.fillRect(0, y, w, 2); });
{ const t0 = Tendless - 0.05, t1 = T11;
  shot(t0, 'in', camT(t0, (t) => pullC(arcC(KW, t, t0 - 0.2, t1 + 0.2, [1.02, 1.25, -1.9], [-0.47, 1.49, 1.32], 0.34, 0.3), 1.25, 0.1), 'ms'),
    (u, t) => { TV.visible = true; TV.position.copy(TVP); TV.rotation.set(0, 0.0, 0); tvPaint(t);
      P0(OFF); const down = smooth(Tfinally - 0.35, Tfinally + 0.05, t), rest = KW(1.0, 0.935, -2.15), held = OFP2.clone().add(V(0, 0.95, 0)).addScaledVector(FWD(OFY2), 0.36), bp = held.clone().lerp(rest, down);
      Y_(BOOK, bp.x, bp.y, bp.z, OFY2); BOOK.rotation.x = lerp(-0.2, -Math.PI / 2, down);
      const onBook = (sg) => loc(OFP2, OFY2, bp.clone().addScaledVector(RIGHT(OFY2), 0.15 * sg).add(V(0, down * 0.04, 0))), off = smooth(Tfinally + 0.15, Tfinally + 0.45, t), sh = smooth(Tgave - 0.2, Tgave + 0.08, t);
      const side = (sg) => [sg * lerp(0.27, 0.46, sh), lerp(0.74, 1.16, sh), lerp(0.06, 0.26, sh)], mixL = (a, b, k) => a.map((v, j) => lerp(v, b[j], k)), let1 = smooth(Tfinally - 0.5, Tfinally - 0.25, t);
      const top = loc(OFP2, OFY2, bp.clone().add(V(0, 0.05, 0)));   // flat cast: the sideboard hand carries the book down, the other lets go first; then book -> sides -> palms up (a shrug), one path
      const hands = { hl: mixL(onBook(1), side(-1), Math.max(let1, off)), hr: mixL(mixL(onBook(-1), top, let1), side(1), off) };
      const turn = smooth(t0 + 0.2, t0 + 0.6, t) * (1 - smooth(Tfinally - 0.5, Tfinally - 0.1, t));
      OFF.place(cam, OFP2, OFY2 + 0.5 * turn, 'idle', [[0, 'worried'], [Tfinally, 'sad'], [Tgave + 0.1, 'kind']], t, { k2cam: 0, look3d: lerp(0.7, 0.05, turn), ...hands }); { const lean = down * (1 - smooth(Tfinally + 0.15, Tfinally + 0.5, t)); OFF.body.rotation.x = 0.1 * lean; OFF.head.rotation.z = 0.1 * lean; } OFF.head.rotation.z = 0.12 * sh; },
    O({ place: 'b_club', dofType: 'ms', focusOn: OFF })); }

// [11] "It's like a board game with no way to finish, and everyone too polite to stop."
const T12 = TB(12), Tboard = wt(11, 'board', 0.13), Tfinish = wt(11, 'finish', 0.42), Tand11 = wt(11, 'and', 0.54), Tpolite = wt(11, 'polite', 0.77), Tstop = wt(11, 'stop', 0.92);
const HS = HOME.userData.marks.seats, TC = HOME.userData.marks.table.clone().add(HOME.position), STACK = HW(-1.35, 0, -1.05);
// (the small kid sits forward on his chair, shins clear of its front)
const sitAt = (c, i, t, ex, o = {}) => { P0(c); const P = HS[i], p0 = P.p.clone().add(HOME.position), d = p0.clone().sub(TC).setY(0).normalize(), p = p0.clone().addScaledVector(d, c === KID ? -0.12 : 0), yaw = P.yaw, sd = V(d.z, 0, -d.x), onT = (k) => loc(p, yaw, TC.clone().addScaledVector(d, c === KID ? 0.5 : 0.36).addScaledVector(sd, k * 0.2).add(V(0, 0.02, 0)));
  c.place(cam, p, yaw, 'sit', ex, t, { seat: 0.46, edge: 0.22, k2cam: 0, look3d: o.look ?? 0.6, hl: fz(o.hl ? (o.hlK !== undefined ? onT(1).map((v, j) => lerp(v, o.hl[j], o.hlK)) : o.hl) : onT(1)), hr: fz(o.hr || onT(-1)) }); };   // o.hlK blends from the table to o.hl (no jump)
const nPizza = (t) => Math.round(lerp(9, 22, smooth(T11 - 0.3, T12 - 0.2, t)));
const homeProps = (t) => { GAME.visible = true; GAME.position.copy(TC).add(V(0, 0.0, 0)); GAME.rotation.set(0, 0.2, 0); GAME.userData.set({ t: t - T11, roll: smooth(Tboard, Tboard + 0.55, t) });
  WCLK.userData.set({ spin: (t - T11) * 1.6 });
  const n = nPizza(t), dropT = (i) => lerp(T11 - 0.3, T12 - 0.2, (i - 9) / 13); PIZZA.forEach((b, i) => { b.visible = i < n || (i === n && t > dropT(n) - 0.25); if (!b.visible) return; let y = i * 0.046; if (i >= n) y += 0.6 * (1 - smooth(dropT(n) - 0.25, dropT(n), t));
    b.position.copy(STACK).add(V(0.015 * Math.sin(i * 2.3), y, 0.015 * Math.cos(i * 1.7))); b.rotation.set(0, 0.12 * Math.sin(i * 1.9), 0); }); };
// B5a: wide: dad (back to the wall), mum and the kid round the table; dice roll on 'board game', the clock racing, boxes piling
{ const t0 = T11, t1 = Tand11 - 0.03;
  shot(t0, 'in', camT(t0, (t) => arcC(HW, t, t0 - 0.2, t1 + 0.2, [0.07, 0.92, -0.25], [0.37, 1.97, 3.5], 0.42, 0.28, { fov: 48, rise: -0.15 }), 'fs'),
    (u, t) => { homeProps(t); const roll = smooth(Tboard - 0.35, Tboard, t) * (1 - smooth(Tboard + 0.05, Tboard + 0.3, t));
      sitAt(DAD, 0, t, [[0, 'kind'], [Tfinish, 'bored']], { look: 0.55 }); sitAt(MUM, 1, t, [[0, 'kind'], [Tfinish, 'sleepy']], { look: 0.35 });
      sitAt(KID, 2, t, [[0, 'happy'], [Tboard + 0.4, 'grin'], [Tfinish, 'bored']], { look: 0.4, hlK: roll, hl: true ? loc(HS[2].p.clone().add(HOME.position), HS[2].yaw, TC.clone().add(V(0.22, 0.12 + 0.08 * roll, -0.05)).lerp(HS[2].p.clone().add(HOME.position).setY(0.58 + 0.08 * roll), 0.25)) : null }); },
    O({ place: 'b_home', xf: true, dofType: 'fs', focusOn: DAD })); }
// B5b: closer on dad and mum: polite smiles, heavy eyelids, dad's head nodding off on 'polite'
{ const t0 = Tand11 - 0.03, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => pullC(arcC(HW, t, t0 - 0.2, t1 + 0.2, [-0.4, 1.12, -0.62], [0.7, 1.5, 2.3], -0.36, 0.25), 1.3, 0.08), 'ms'),
    (u, t) => { homeProps(t); const nod = smooth(Tpolite - 0.2, Tpolite + 0.2, t) * (1 - smooth(Tstop, Tstop + 0.25, t));
      sitAt(DAD, 0, t, [[0, 'kind'], [Tpolite - 0.2, 'sleepy'], [Tstop, 'kind']], { look: 0.85 }); DAD.puppet.head.rotation.x = 0.2 * nod;
      sitAt(MUM, 1, t, [[0, 'sleepy'], [Tpolite, 'kind']], { look: 0.85 }); sitAt(KID, 2, t, 'bored', { look: 0.2 }); },
    O({ place: 'b_home', dofType: 'ms', focusOn: MUM })); }

// [12] "Today every final set has a tie break. So this record can never be broken. But the scoreboard can."
const T13 = TB(13), Ttie = wt(12, 'tie', 0.33), TSo12 = wt(12, 'So', 0.42), Tnever = wt(12, 'never', 0.6), TBut = wt(12, 'But', 0.76), Tsb = wt(12, 'scoreboard', 0.82), Tcan = wt(12, 'can', 0.92, 2);
// B6: crossfade into today's stadium, high and wide, then a blur flight in to the big screen; TIE BREAK slams in on 'tie break'
const Tg0 = T12 + 0.4, Tg1 = Math.min(Tg0 + 0.65, Ttie - 0.45);
const camC = (t) => { const k = smooth(T12, Tg0 + 0.3, t); return { p: SW(lerp(-3, -2.5, k), 17, lerp(34, 33, k)), l: SW(0, 3, -6), fov: 42 }; };
const camD = (t) => { const k = smooth(Tg1 - 0.6, TSo12 + 1.0, t); return { p: SW(lerp(1.6, -1.4, k), lerp(6.3, 7.4, k), lerp(1.5, -6.0, k)), l: SW(lerp(0.4, -0.4, k), 8.4, -27.5), fov: 40, dof: 0 }; };
const PATH2 = FLY.flightPath({ holds: [camC, camD], flights: [{ t0: Tg0, t1: Tg1, lift: 2.5, shape: 'arc' }] });
{ const t0 = T12;
  shot(t0, 'day', (() => { const f = (s) => PATH2.camAt(t0 + s); f.sec = true; f.type = 'ws'; return f; })(),
    (u, t) => { SCREEN.userData.set({ t, mode: t > Ttie - 0.05 ? 'tiebreak' : 'score', k: smooth(Ttie - 0.05, Ttie + 0.2, t) }); },
    O({ place: 'b_stadium', xf: true, fly: PATH2, sunT: Tg1 + 0.2, sunYaw: 1, dofType: 'ws', focusOn: null, crowd: (t) => ({ cheer: 0.3 + 0.6 * smooth(Ttie, Ttie + 0.3, t), stand: smooth(Ttie, Ttie + 0.4, t) }) }));
  fx(Ttie + 0.05, 'flash', () => SW(0, 8.6, -27), 1.6); }
// B7a: back on the old court: the bronze plaque for the record; UNBREAKABLE stamps on 'never'
{ const t0 = TSo12 - 0.03, t1 = TBut - 0.12;
  shot(t0, 'day', camT(t0, (t) => arcC(CW, t, t0 - 0.2, t1 + 0.2, [9.5, 1.22, 4.0], [6.72, 1.37, 3.37], 0.42, 0.3), 'ms'),
    (u, t) => { PLAQ.visible = true; const k = pop(Tnever, t, 0.12); UNBR.visible = k > 0.01; if (UNBR.visible) { UNBR.position.copy(lensAt(540, 1100, 1.6)); UNBR.scale.copy(UNBR.userData.base).multiplyScalar(Math.max(1e-3, 0.5 * k * (1 + 0.6 * (1 - ease(Tnever, Tnever + 0.12, t))))); UNBR.material.rotation = -0.1; } },
    O({ place: 'a_court', xf: true, dofType: 'ms', focusOn: null, sunYaw: -1, crowd: { cheer: 0.3 } }));
  fx(Tnever, 'sparkle', () => CW(9.4, 1.4, 3.7), 0.4); }
// B7b: the old scoreboard flickers 47-47, glitches on 'scoreboard', sparks and goes dark on 'can'
{ const t0 = TBut - 0.12, t1 = T13;
  shot(t0, 'day', camT(t0, (t) => { const k = clamp((t - t0 + 0.2) / (t1 - t0 + 0.4)); return { p: CW(lerp(-2.9, -4.9, k), lerp(2.95, 3.25, k), lerp(-2.4, -5.6, k)), l: CW(lerp(-4.0, -4.5, k), 3.7, -18.85) }; }, 'ws'),
    (u, t) => { G.userData.board.set({ names: ['ISNER', 'MAHUT'], sets: [2, 2], games: [47, 47], t, glitch: smooth(Tsb - 0.1, Tsb + 0.15, t) * (1 - smooth(Tcan, Tcan + 0.08, t)), dark: smooth(Tcan, Tcan + 0.1, t) }); },
    O({ place: 'a_court', dofType: 'ws', focusOn: null, sunYaw: 1, crowd: { cheer: 0.2 } }));
  fx(Tsb + 0.05, 'sparkle', () => CW(-3.0, 4.8, -18.5), 0.8); fx(Tcan, 'smoke', () => CW(-4.0, 5.0, -18.6), 1.0); fx(Tcan, 'flash', () => CW(-4.3, 3.9, -18.6), 1.0); }

// [13] "Proud tradition, or a silly rule?"  B8: the handshake over the net, both turning to the lens; held to the end
const Tor = wt(13, 'or', 0.45), Tsilly = wt(13, 'silly', 0.65);
// B8 net stand-in: A's net is an alpha-tested canvas texture; while the camera arcs, its thin strings alias and drop out for a frame
// (QA vanish at 62.4). In B8 only, the same mesh draws with a blended, mipmapped copy of its material (no alpha test, out of the ink
// pre-pass), chosen by a getter keyed to an empty prop that poseShot hides every frame and B8's act shows: a pure function of t.
const NETON = P_(new THREE.Group());
{ let net = null; G.traverse(o => { const m = o.material; if (!net && o.isMesh && m && !Array.isArray(m) && m.alphaTest > 0 && m.map && m.map.image && m.map.image.width === 256 && m.map.image.height === 64) net = o; });
  if (net) { const MA = net.material, MB = MA.clone(); MB.alphaTest = 0; MB.transparent = true;
    { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#141418'; x.lineWidth = 3.4;   // same 8 px cells, fatter strings: they keep their weight down the mip chain
      for (let i = 0; i <= 256; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 64); x.stroke(); } for (let j = 0; j <= 64; j += 8) { x.beginPath(); x.moveTo(0, j); x.lineTo(256, j); x.stroke(); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.copy(MA.map.repeat); tx.offset.copy(MA.map.offset); MB.map = tx; } MB.depthWrite = false; MB.needsUpdate = true;
    Object.defineProperty(net, 'material', { configurable: true, get: () => (NETON.visible ? MB : MA), set: () => {} }); }
  else console.warn('B8: net mesh not found'); }
const HT = CW(-0.25, 0, 0.5), HTY = Math.PI - 0.55, HO = CW(0.25, 0, -0.5), HOY = 0.55, SHAKE = CW(0.0, 1.08, 0.0);
{ const t0 = T13;
  shot(t0, 'day', camT(t0, (t) => pullC(arcC(CW, t, t0 - 0.1, DUR + 0.3, [0, 1.36, 0], [4.25, 1.5, 1.35], 0.62, 0.22, { dl: [0, 0, -0.45] }), 1.25, 0.2), 'ms'),
    (u, t) => { const turn = smooth(t0 + 0.55, t0 + 1.05, t), pump = 0.035 * Math.sin((t - t0) * 13) * (1 - smooth(Tor, Tor + 0.2, t)), sh = SHAKE.clone().add(V(0, pump, 0));
      P0(TALL); TALL.place(cam, HT, HTY, 'idle', [[0, 'kind'], [t0 + 0.5, 'happy']], t, { k2cam: 0.3 * turn, look3d: lerp(0.1, 0.85, turn), hl: loc(HT, HTY, sh.clone().add(V(0.0, 0, 0.04))) });
      P0(OPP); OPP.place(cam, HO, HOY, 'idle', [[0, 'kind'], [t0 + 0.55, 'happy'], [Tor, 'smug']], t, { k2cam: 0.3 * turn, look3d: lerp(0.1, 0.85, turn), hl: loc(HO, HOY, sh.clone().add(V(0.0, 0, -0.04))) });
      RK1.visible = false; RK2.visible = false; NETON.visible = true; },
    O({ place: 'a_court', xf: true, dofType: 'ms', focusOn: TALL, sunYaw: 1, crowd: (t) => ({ cheer: 0.7, stand: 0.8 }) })); }
X.P057.B = { WB, STAD, CLUB, HOME };
}
