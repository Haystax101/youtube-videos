// Ep 056 shots, beats 6-12 (TB(6) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [6]  B1a the investors' room: a glide along five investors round a table (1..5 pop over their heads), John shaking hands
//      B1b on 'borrows' money stacks slide across the table into John's open briefcase
//      B2a the post office: John pushes the cheque into the fat envelope, closes it and slides it across to the clerk on 'posts'
//      B2b close on the counter: John's $10 bill on 'ten', the clerk slaps "+ $10 SHIPPING" on 'dollars', tosses it on 'shipping'
//      -> BLUR FLIGHT (one connected town set): the envelope rides along over the roofs to the cola company's glass HQ
// [7]  B3  (the flight's hold) the exec catches it, peeks at the cheque, laughs, stamps RETURNED on 'straight', flicks it back
//      B4  the plaza: John catches the returned envelope, reads RETURNED, sets his jaw on 'court'
// Sets: prototypes/ricks-look/pepsi1996b.js (mine); cast, jet and cheque from agent A (X.P056 / pepsi1996.js).
import * as PB from '../../prototypes/ricks-look/pepsi1996b.js';
import * as BB from '../../prototypes/ricks-look/browns1951b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, fx, DUR, D2R, cam, P3, FLY } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P056 = X.P056 || {};
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, ...o });
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
// a point in a person's body space (x to its left, y up from the floor, z forward) for o.hl / o.hr, given where it stands
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };
const yawOf = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
X.INSIDE = X.INSIDE || [];
{ const d = Object.getOwnPropertyDescriptor(window, 'QA'); if (!d || d.configurable) { let qa = window.QA; Object.defineProperty(window, 'QA', { configurable: true, get: () => qa, set: (v) => { qa = v; if (v && !v.inside) v.inside = () => X.INSIDE.flatMap(f => f()); } }); } }

// ---------------- agent A's module / cast ----------------
let PJ = X.P056 && X.P056.PJ;
if (!PJ) { try { const src = await (await fetch('../../prototypes/ricks-look/pepsi1996.js', { cache: 'no-store' })).text(); if (/^\s*\/\/\s*READY:/.test(src.split('\n')[0] || '')) PJ = await import('../../prototypes/ricks-look/pepsi1996.js'); } catch (e) { PJ = null; } }
const ROLES = ['john', 'investor:*', 'postman', 'exec', 'judge', 'lawyer', 'lawyer2', 'kid', 'student:0', 'student:1'];
await PJ.loadCast(THREE, P3, ROLES);
const mkp = (role, o) => X.addCast(PJ.person(THREE, X.makeSticky, P3, role, o));
const JOHN = (X.P056 && X.P056.JOHN) || mkp('john');
const INV = [0, 1, 2, 3, 4].map(i => mkp('investor', { i }));
const CLERK = mkp('postman'), EXEC = mkp('exec'), JUDGE = mkp('judge'), LAW = mkp('lawyer'), LAW2 = mkp('lawyer2'), KID = mkp('kid'), EXTRA = [0, 1].map(i => mkp('student', { i }));
const JET = (X.P056 && X.P056.props && X.P056.props.JET) || X.addProp(PJ.jumpJet(THREE));
const P0 = (c, t) => { c.head.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); };

// ---------------- sets ----------------
const ROOM = X.addSet('b_room', PB.investorRoom(THREE)), TOWN = X.addSet('b_town', PB.town(THREE));
const RW = (x, y, z) => wp(ROOM, V(x, y, z)), TW = (x, y, z) => wp(TOWN, V(x, y, z));

// ---------------- props ----------------
const ENV = P_(PB.envelope(THREE)), CHQ = P_(PJ.cheque ? PJ.cheque(THREE, { w: 0.28 }) : PB.chequeB(THREE)), BILL = P_(PB.bill(THREE)), STAMP = P_(BB.stamper(THREE));
const CASE = P_(PJ.briefcase(THREE)), STACKS = [0, 1, 2, 3].map(i => P_(PB.moneyStack(THREE, 4 + (i % 2))));
const NUMS = [1, 2, 3, 4, 5].map(n => { const s = BB.label(THREE, String(n), { fill: '#ffd23a', h: 0.2, strokeW: 34 }); s.material.depthTest = false; s.renderOrder = 9; return X.addProp(s); });
const showSpr = (sp, pos, q) => { sp.visible = q > 0.01; sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(Math.max(1e-3, q)); };
const Q_ = new THREE.Quaternion(), E_ = new THREE.Euler();
const setRot = (o, x, y, z) => { o.rotation.set(x, y, z, 'YXZ'); };
// the cheque goes into the envelope: listed for the contact check while it is fully in
let chequeIn = false; X.INSIDE.push(() => (chequeIn && CHQ.visible && ENV.visible ? [{ item: CHQ, container: ENV }] : []));

// ===================================================================================================================
// [6] "So John finds five investors, borrows the money, and posts Pepsi a cheque. Plus ten dollars for shipping."
const T6 = TB(6), Tfive = wt(6, 'five', 0.12), Tinv = wt(6, 'investors', 0.15), Tbor = wt(6, 'borrows', 0.27), Tmon = wt(6, 'money', 0.37), Tand = wt(6, 'and', 0.47);
const Tposts = wt(6, 'posts', 0.5), Tchq = wt(6, 'cheque', 0.6), Tplus = wt(6, 'Plus', 0.67), Tten = wt(6, 'ten', 0.7), Tdol = wt(6, 'dollars', 0.75), Tship = wt(6, 'shipping', 0.85), T7 = TB(7);
// the investors' room: behind the table (z -0.98, facing +z) I0, I1, John, I2; at the ends I3 (x -2.05) and I4 (x 2.05)
const INVP = [[-1.3, -0.98, 0.15], [-0.45, -0.98, 0.1], [1.3, -0.98, -0.85], [-2.05, 0.1, Math.PI / 2 - 0.3], [2.05, 0.15, -Math.PI / 2 + 0.3]].map(([x, z, y]) => ({ p: RW(x, 0, z), yaw: y }));
const JR = RW(0.45, 0, -0.98), JRY = 0.85, SHAKE = RW(0.88, 1.0, -0.62);
const shakeAt = (t, t0, t1) => SHAKE.clone().add(V(0, 0.035 * Math.sin((t - t0) * 15) * ease(t0, t0 + 0.15, t) * (1 - ease(t1 - 0.15, t1, t)), 0));
const roomPeople = (t, o = {}) => { const sh = o.shake ? shakeAt(t, o.shake[0], o.shake[1]) : null;
  INV.forEach((c, i) => { P0(c, t); const P = INVP[i], h = {};
    if (i === 2 && sh) h.hl = loc(P.p, P.yaw, sh);
    if (o.push && o.push[i]) Object.assign(h, o.push[i](P));
    c.place(cam, P.p, P.yaw, 'idle', o.ex ? o.ex(i) : [[0, 'happy'], [Tinv + 0.1 * i, 'grin']], t, { k2cam: 0, look3d: 0.7, ...h }); });
  P0(JOHN, t); const jh = o.jh || {}; if (sh) jh.hl = loc(JR, JRY, sh);
  JOHN.place(cam, JR, o.jy ?? JRY, 'idle', o.jex || [[0, 'happy'], [Tinv, 'grin']], t, { k2cam: 0, look3d: 0.75, ...jh }); };
// B1a: a glide along the row, numbers popping over each investor's head on 'five ... investors', John shaking hands
{ const t0 = T6, t1 = Tbor;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.4, t), cx = lerp(-1.1, 0.7, k); return { p: RW(cx + lerp(0.6, 0.45, k), lerp(1.72, 1.62, k), lerp(3.9, 2.75, k)), l: RW(cx, lerp(1.12, 1.22, k), -0.7) }; }, 'ms'),
    (u, t) => { roomPeople(t, { shake: [Tfive - 0.2, t1 + 0.5] });
      NUMS.forEach((s, i) => { const T = lerp(Tfive, Tinv + 0.35, i / 4), c = INV[[3, 0, 1, 2, 4][i]]; showSpr(s, c.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.32, 0)), pop(T, t) * 0.75); }); },
    O({ place: 'b_room', xf: true, dofType: 'fs', focusOn: JOHN })); }
// B1b: the money: stacks slide across the table from the investors into John's open briefcase
const CASEP = RW(0.45, 0.76, -0.42), CASEY = 0;
const stackPath = (i, t) => { const from = [RW(-1.25, 0.76, -0.62), RW(-0.42, 0.79, -0.6), RW(1.22, 0.76, -0.62), RW(-1.75, 0.76, 0.1)][i], T0 = Tbor - 0.05 + [0.0, 0.18, 0.32, 0.5][i], T1 = T0 + 0.55;
  const k = smooth(T0, T1, t), to = CASEP.clone().add(V((i % 2 ? 0.07 : -0.07), 0.035 + 0.03 * Math.floor(i / 2), (i < 2 ? -0.04 : 0.04))), p = from.clone().lerp(to, k); p.y += 0.12 * Math.sin(Math.PI * k) * (i === 3 ? 2.2 : 1); return { p, k, T0, T1 }; };
{ const t0 = Tbor, t1 = Tand;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: RW(lerp(0.75, 0.62, k), lerp(1.55, 1.5, k), lerp(1.7, 1.35, k)), l: RW(0.38, lerp(1.08, 1.12, k), -0.55) }; }, 'ms'),
    (u, t) => { const push = {}; [0, 1, 2].forEach(i => { push[i] = (P) => { const s = stackPath(i, t); if (t < s.T0 - 0.25 || t > s.T0 + 0.22) return {}; const tg = s.p.clone().add(V(0, 0.06, 0)); const side = i === 2 ? 'hl' : 'hr'; return { [side]: loc(P.p, P.yaw, tg) }; }; });
      roomPeople(t, { push, jex: [[0, 'surprised'], [Tbor + 0.4, 'grin'], [Tmon, 'laugh']], jh: { hl: loc(JR, 0, CASEP.clone().add(V(-0.26, 0.1, 0.02))), hr: loc(JR, 0, CASEP.clone().add(V(0.26, 0.1, 0.02))) }, jy: 0, ex: (i) => [[0, 'grin'], [Tmon, 'happy']] });
      CASE.visible = true; CASE.position.copy(CASEP); CASE.rotation.set(0, CASEY, 0); CASE.userData.set && CASE.userData.set({ open: 1 });
      STACKS.forEach((s, i) => { const q = stackPath(i, t); s.visible = true; s.position.copy(q.p); s.rotation.set(0, 0.3 * (1 - q.k) * (i % 2 ? 1 : -1), 0); }); },
    O({ place: 'b_room', dofType: 'ms', focusOn: JOHN })); }

// ---- the town: post office counter (x 0, top 1.06), clerk at -x, John at +x; the HQ office at z -43
const TM = TOWN.userData.marks, CT = TM.counter.y;
const CLP = TW(-0.6, 0, -0.95), CLY = Math.PI / 2, JPP = TW(0.66, 0, -0.95), JPY = -Math.PI / 2;
const EXP = TW(0, 0.35, -43.7), DESK = 1.11;
const ENV_FLAT = (o, p, yaw = 0) => { o.position.copy(p); setRot(o, -Math.PI / 2, yaw, 0); };   // lying on its back (front up), long side along x turned by yaw
// B2a: John pushes the cheque into the envelope, closes it, slides it across under the glass on 'posts'; the clerk takes it
const Tin = Tand + 0.05, Tin1 = Tposts + 0.25, Tclose = Tin1 + 0.25, Tslide = Math.max(Tclose + 0.1, Tchq - 0.35), Tslid = Tslide + 0.45;
const envB2 = (t) => { const k = smooth(Tslide, Tslid, t); return TW(lerp(0.22, -0.12, k), CT + 0.02, lerp(-0.92, -0.95, k)); };
{ const t0 = Tand - 0.03, t1 = Tplus - 0.04;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: TW(lerp(-0.02, 0.05, k), lerp(1.76, 1.72, k), lerp(1.35, 1.05, k)), l: TW(lerp(0.45, 0.4, k), lerp(1.48, 1.46, k), -0.92) }; }, 'ms'),
    (u, t) => { const e = envB2(t); ENV.visible = true; ENV_FLAT(ENV, e, 0); ENV.userData.set({ open: 1 - smooth(Tin1, Tclose, t) });
      // the cheque half out of the envelope's mouth (toward +x), pushed in by John's fingers
      const ki = smooth(Tin, Tin1, t), cq = e.clone().add(V(lerp(0.2, 0.0, ki), 0.006, 0)); chequeIn = ki >= 0.999; CHQ.visible = t < Tclose + 0.02; CHQ.position.copy(cq); setRot(CHQ, -Math.PI / 2, 0, 0); CHQ.userData.set && CHQ.userData.set({});
      if (chequeIn) CHQ.visible = false;
      P0(JOHN, t); const push = t < Tin1 + 0.1 ? cq.clone().add(V(0.15, 0.03, 0)) : t < Tslid + 0.1 ? e.clone().add(V(0.12, 0.04, 0)) : TW(0.42, CT + 0.06, -0.85);
      JOHN.place(cam, JPP, JPY, 'idle', [[0, 'focus'], [Tposts, 'smug']], t, { k2cam: 0, look3d: 0.6, hl: loc(JPP, JPY, push), hr: loc(JPP, JPY, TW(0.4, CT + 0.04, -1.2)) });
      P0(CLERK, t); const take = t > Tslid - 0.15 ? e.clone().add(V(-0.12, 0.04, 0)) : null;
      CLERK.place(cam, CLP, CLY, 'idle', [[0, 'neutral'], [Tslid, 'kind']], t, { k2cam: 0, look3d: 0.5, ...(take ? { hr: loc(CLP, CLY, take) } : {}) }); },
    O({ place: 'b_town', sunYaw: 1, focusOn: JOHN })); }
// B2b + flight + B3: the clerk's side of the counter, then the envelope rides over the roofs to the HQ, where the exec
// catches it, peeks at the cheque, laughs, stamps RETURNED on 'straight' and flicks it back on 'back'
const Tf0 = Math.max(Tship + 0.1, T7 - 0.75), Tf1 = Tf0 + 0.8, Tstr = wt(7, 'straight', 0.25), Tback = wt(7, 'back', 0.33), Tso7 = wt(7, 'So', 0.44);
const ENVC = TW(-0.15, CT + 0.02, -0.97), TOSS = TW(-0.25, 1.5, -0.95), CATCH = TW(0, 1.32, -43.33);
const camB2 = (t) => { const k = smooth(Tplus - 0.1, Tf0, t); return { p: TW(lerp(0.75, 0.62, k), lerp(1.72, 1.68, k), lerp(0.75, 0.5, k)), l: TW(lerp(-0.25, -0.25, k), lerp(1.32, 1.34, k), -0.97), fov: 40, dof: X.CAM.DOFPX.ms }; };
const camB3 = (t) => { const k = smooth(Tf1, Tso7, t); return { p: TW(lerp(0.5, 0.35, k), lerp(1.68, 1.64, k), lerp(-40.6, -40.95, k)), l: TW(0.05, 1.5, -43.4), fov: 40, dof: X.CAM.DOFPX.ms }; };
const PATH = FLY.flightPath({ holds: [camB2, camB3], flights: [{ t0: Tf0, t1: Tf1, lift: 9, shape: 'over' }] });
PATH.report && PATH.report();
const Tpick = Tdol + 0.25, Tsl = Tdol + 0.02, Tbill = Tten - 0.1;
const Topen = Tf1 + 0.12, Tpeek = Topen + 0.3, Tlaugh = Tpeek + 0.15, Tslam = Tstr - 0.32, Tst = Tstr, Tflick = Tback + 0.02;
const STAMP_REST = TW(0.3, DESK, -43.32);
const envHQ = (t) => { // world position + rotation of the envelope at the HQ after the catch
  if (t < Tslam) { const k = smooth(Topen, Topen + 0.3, t); return { p: CATCH.clone().add(V(0, 0.06 * k, 0.05 * k)), rx: lerp(-0.2, -0.45, k), lie: 0 }; }
  const k = smooth(Tslam, Tslam + 0.22, t), p = CATCH.clone().add(V(0, 0.06, 0.05)).lerp(TW(0, DESK + 0.02, -43.0), k); if (t < Tflick) return { p, rx: lerp(-0.45, -Math.PI / 2, k), lie: k };
  const f = clamp((t - Tflick) / 0.42), q = TW(0, DESK + 0.02, -43.0).lerp(TW(0.25, 1.75, -38.6), f * f); q.y += 0.5 * Math.sin(Math.PI * f); return { p: q, rx: -Math.PI / 2 + f * 2.5, lie: 1, fly: f }; };
{ const t0 = Tplus - 0.04, s0 = { place: 'b_town', fly: PATH, sunT: t0, sunYaw: 1, noFit: true, dofType: 'ms', focusOn: CLERK, dofSeq: [[Tf0 + 0.4, 'ms']] };
  shot(t0, 'day', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ms'; return f; })(),
    (u, t) => { SH3.focusOn = t > Tf0 + 0.4 ? EXEC : CLERK;
      // the clerk and John at the counter
      P0(CLERK, t); P0(JOHN, t); const atHQ = t > Tf0 + 0.4;
      const slap = ENVC.clone().add(V(0.02, 0.03 + 0.12 * (1 - smooth(Tsl - 0.25, Tsl, t)) * (t < Tsl ? 1 : 0) + (t > Tsl ? 0.06 * smooth(Tsl + 0.05, Tsl + 0.3, t) : 0), 0));
      const lift = smooth(Tpick, Tf0 - 0.02, t), hold = ENVC.clone().lerp(TOSS, lift);
      const ch = t < Tpick - 0.1 ? { hr: loc(CLP, CLY, slap) } : { hr: loc(CLP, CLY, t < Tf0 ? hold.clone().add(V(-0.05, 0.02, 0.06)) : TOSS.clone().add(V(-0.08, 0.15, 0.05))), hl: t < Tf0 ? loc(CLP, CLY, hold.clone().add(V(-0.05, 0.02, -0.08))) : undefined };
      if (!ch.hl) delete ch.hl;
      CLERK.place(cam, CLP, CLY, 'idle', [[0, 'kind'], [Tdol, 'happy'], [Tship, 'grin']], t, { k2cam: 0, look3d: 0.6, ...ch });
      const bk = smooth(Tbill - 0.3, Tbill + 0.15, t), billP = TW(lerp(0.32, 0.12, bk), CT + 0.012 + 0.05 * Math.sin(Math.PI * bk), -0.78);
      JOHN.place(cam, JPP, JPY, 'idle', [[0, 'smug'], [Tdol, 'grin']], t, { k2cam: 0, look3d: 0.6, hl: loc(JPP, JPY, t < Tbill + 0.35 ? billP.clone().add(V(0.05, 0.03, 0)) : TW(0.4, CT + 0.05, -0.8)) });
      BILL.visible = t > Tbill - 0.35 && !atHQ; BILL.position.copy(billP); BILL.rotation.set(0, 0.4, 0);
      // the envelope: on the counter, picked up and tossed, riding the flight, caught at the HQ
      ENV.visible = true; ENV.userData.set({ open: 0, sticker: pop(Tsl, t, 0.12), returned: smooth(Tst - 0.02, Tst + 0.08, t) });
      if (t < Tpick) ENV_FLAT(ENV, ENVC, 0);
      else if (t < Tf0 - 0.08) { ENV.position.copy(hold); setRot(ENV, lerp(-Math.PI / 2, -0.4, lift), 0.0, 0); }
      else if (t < Tf1 + 0.02) { const r = FLY.rideAlong(PATH.camAt, t, Tf0 - 0.08, Tf1 + 0.02, TOSS, CATCH, { ahead: 2.0, height: 6, grow: 0.5, blend: 0.22 }); ENV.position.copy(r.p); ENV.scale.setScalar(r.k); const c = PATH.camAt(t); ENV.lookAt(c.p); ENV.rotateZ(Math.sin((t - Tf0) * 9) * 0.25); }
      else { const e = envHQ(t); ENV.scale.setScalar(1); ENV.position.copy(e.p); setRot(ENV, e.rx, 0, e.fly ? e.fly * 4 : 0); }
      if (t < Tf0 - 0.08) ENV.scale.setScalar(1);
      // the exec at the HQ desk
      P0(EXEC, t); const e = envHQ(Math.max(t, Tf1 + 0.02)), sk = smooth(Tslam - 0.35, Tslam - 0.1, t) * (1 - smooth(Tst + 0.18, Tst + 0.4, t));
      const sY = t < Tslam - 0.35 ? 0 : t < Tst - 0.12 ? 0.25 * smooth(Tslam - 0.35, Tslam - 0.05, t) : t < Tst ? lerp(0.25, 0.04, smooth(Tst - 0.12, Tst, t)) : 0.04 + 0.21 * smooth(Tst + 0.05, Tst + 0.3, t);
      const sp = STAMP_REST.clone().lerp(TW(0.02, DESK + 0.035, -43.0), sk); sp.y += sY; STAMP.visible = true; STAMP.position.copy(sp); STAMP.rotation.set(0, 0.2, 0);
      const exh = {}; if (t > Tf1 - 0.04 && t < Tflick + 0.05) { const ep = t < Tf1 ? CATCH : e.p; exh.hr = loc(EXP, 0, ep.clone().add(V(0.14, 0.0, 0.02))); if (t < Tslam + 0.1 || t > Tst + 0.3) exh.hl = loc(EXP, 0, ep.clone().add(V(-0.14, 0.0, 0.02))); }
      if (sk > 0.02 && t < Tst + 0.35) exh.hl = loc(EXP, 0, sp.clone().add(V(0, 0.15, 0)));
      if (t > Tflick + 0.05) { exh.hr = loc(EXP, 0, TW(0.22, 1.3, -43.25)); }
      EXEC.place(cam, EXP, 0, 'idle', [[0, 'neutral'], [Tpeek, 'surprised'], [Tlaugh, 'laugh'], [Tst + 0.1, 'smug']], t, { k2cam: 0, look3d: 0.55, ...exh });
      // the cheque peeks out of the opened envelope in the exec's hands
      const pk = smooth(Topen, Tpeek, t) * (1 - smooth(Tslam - 0.2, Tslam, t)); CHQ.visible = pk > 0.02; if (CHQ.visible) { CHQ.position.copy(e.p).add(V(0, 0.1 * pk + 0.02, 0.012)); setRot(CHQ, e.rx, 0, 0); } },
    s0); var SH3 = X.S[X.S.length - 1]; }
// B4: the plaza in front of the HQ: John catches the returned envelope, reads RETURNED, sets his jaw on 'court'
const JPL = TW(-2.0, 0.1, -35.2), JPLY = 0.35, Tcourt = wt(7, 'court', 0.9), Ttakes = wt(7, 'takes', 0.6), T8 = TB(8);
{ const t0 = Tso7 - 0.02, t1 = T8;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return { p: TW(lerp(-1.2, -1.45, k), lerp(1.62, 1.6, k), lerp(-32.6, -33.2, k)), l: TW(-2.0, lerp(1.38, 1.42, k), -35.2) }; }, 'ms'),
    (u, t) => { P0(JOHN, t); const c = smooth(t0 - 0.25, t0 + 0.25, t), read = TW(-1.92, 1.32, -34.85), from = TW(-2.3, 1.9, -36.4), ep = from.clone().lerp(read, c); ep.y += 0.3 * Math.sin(Math.PI * c);
      const slap = smooth(Tcourt - 0.25, Tcourt, t), epp = ep.clone().lerp(TW(-1.75, 1.18, -34.9), slap);
      ENV.visible = true; ENV.scale.setScalar(1); ENV.position.copy(epp); setRot(ENV, lerp(-0.25, -0.9, slap), JPLY - 0.2, lerp((1 - c) * 2, 0, c)); ENV.userData.set({ open: 0, sticker: 1, returned: 1 });
      const ex = [[0, 'surprised'], [t0 + 0.45, 'sceptical'], [Ttakes, 'angry'], [Tcourt, 'grit']];
      JOHN.place(cam, JPL, JPLY, 'idle', ex, t, { k2cam: 0, look3d: 0.75, hl: loc(JPL, JPLY, read.clone().lerp(epp, c < 1 ? 0.3 : 1).add(V(-0.13, 0, 0.03))), ...(slap < 0.3 ? { hr: loc(JPL, JPLY, read.clone().lerp(epp, c < 1 ? 0.3 : 1).add(V(0.13, 0, 0.03))) } : {}) });
      // passers-by on the plaza (motion behind him)
      EXTRA.forEach((c, i) => { P0(c, t); const a = TW(i ? 4.5 : -7.5, 0.1, i ? -38.0 : -37.0), b = TW(i ? -6.5 : 3.5, 0.1, i ? -38.6 : -36.6); c.walkTo(cam, a, b, t, t0 - 1.5, t1 + 3.0, yawOf(a, b), 'walk', 'neutral', t, { k2cam: 0.2 }); }); },
    O({ place: 'b_town', dofType: 'ms', focusOn: JOHN, sunYaw: -1 })); }

// ===================================================================================================================
const COURT = X.addSet('b_court', PB.courtroom(THREE)), KIT = X.addSet('b_kitchen', PB.kitchen(THREE));
const CW = (x, y, z) => wp(COURT, V(x, y, z)), KW = (x, y, z) => wp(KIT, V(x, y, z));
const QM = X.addProp(PB.qPop(THREE, '?', { h: 0.7 })); const QSH = X.addProp(PB.inkShield(THREE, QM));
const showQ = (pos, q) => { showSpr(QM, pos, q); QSH.visible = QM.visible; };
const CART = P_(PB.tvCart(THREE)), GAV = P_(PB.gavel(THREE)), BLOCK = P_(PB.block(THREE)), PAPERS = P_(BB.paper(THREE, { title: 'LEONARD v. PEPSICO', club: 'U.S. DISTRICT COURT', name: 'J. LEONARD' }));
const JOKE = X.addProp((() => { const s = PB.label(THREE, 'JOKE!', { fill: '#ff3b30', h: 0.5, strokeW: 40 }); s.material.depthTest = false; s.renderOrder = 10; return s; })());
// the advert on a TV: agent A's painter (the same advert John watched), the price drawn by us when it changes
const adPaint = (tvG, t, o = {}) => { const k = Math.round(t * 15); const price = o.price; tvG.userData.paint(k + '|' + price + '|' + (o.pk ?? 0).toFixed(2), (x, w, h) => { x.save(); x.scale(w / 640, h / 480); PJ.tvAd(x, 640, 480, { mode: 'jet', k: price ? 0 : 1, t }); x.restore();
  if (price) { const s = 1 + 0.25 * (o.pk ?? 0); x.save(); x.translate(w / 2, h * 0.18); x.scale(s, s); const fs = Math.round(w * 0.1); x.fillStyle = 'rgba(10,20,70,.82)'; x.beginPath(); x.roundRect(-w * 0.47, -fs * 0.72, w * 0.94, fs * 1.44, fs * 0.3); x.fill(); x.font = `800 ${fs}px Poppins, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = fs * 0.16; x.strokeStyle = '#17121c'; x.strokeText(price, 0, 0, w * 0.88); x.fillStyle = o.red ? '#ff5a4a' : '#ffd23a'; x.fillText(price, 0, 0, w * 0.88); x.restore(); } }); };

// [8] "So who was right, the student, or the soda company?"  B5: tracking along the counsel tables, John's side to Pepsi's
const T9 = TB(9), Tstu = wt(8, 'student', 0.4), Tsoda = wt(8, 'soda', 0.7), Twho = wt(8, 'who', 0.08);
const CM = COURT.userData.marks;
const SIDE = { john: { p: CW(-1.95, 0, 1.12), yaw: Math.PI + 0.25 }, law2: { p: CW(-1.2, 0, 1.12), yaw: Math.PI + 0.05 }, exec: { p: CW(1.2, 0, 1.12), yaw: Math.PI - 0.05 }, law: { p: CW(1.95, 0, 1.12), yaw: Math.PI - 0.25 } };
const counsel = (t, o = {}) => { const S_ = SIDE, tt = o.tt || {};
  for (const [c, k, ex] of [[JOHN, 'john', o.jex || 'focus'], [LAW2, 'law2', 'focus'], [EXEC, 'exec', o.eex || 'smug'], [LAW, 'law', 'sceptical']]) { if (o.skip && o.skip.includes(k)) continue; P0(c, t); const P = S_[k];
    c.place(cam, P.p, P.yaw, 'idle', ex, t, { k2cam: 0, look3d: o.look ?? 0.6, ...(tt[k] || {}) }); } };
const Tor8 = wt(8, 'or', 0.55);
{ const t0 = T8, t1 = Tor8 - 0.03;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 - 0.2, t1 + 0.3, t), x = lerp(-1.1, -1.6, k); return { p: CW(x + 0.3, 1.75, lerp(-2.2, -2.0, k)), l: CW(x, 1.45, 1.1), fov: 44 }; }, 'fs'),
    (u, t) => { counsel(t, { jex: [[0, 'focus'], [Tstu, 'grin']], eex: 'sceptical' }); },
    O({ place: 'b_court', xf: true, dofType: 'fs', focusOn: JOHN })); }
{ const t0 = Tor8 - 0.03, t1 = T9;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t), x = lerp(0.9, 1.6, k); return { p: CW(x + 0.3, 1.75, lerp(-2.0, -2.2, k)), l: CW(x, 1.5, 1.1), fov: 44 }; }, 'fs'),
    (u, t) => { counsel(t, { jex: 'grin', eex: [[0, 'sceptical'], [Tsoda + 0.1, 'smug']] }); showQ(CW(1.55, 2.35, 1.0), pop(Tsoda + 0.1, t, 0.2) * (1 + 0.05 * Math.sin(t * 5))); },
    O({ place: 'b_court', dofType: 'fs', focusOn: EXEC })); }

// [9] "You see, the judge rules that no sensible person could think the advert was a real offer. A jet landing at school was obviously a joke."
const T10 = TB(10), Tjudge = wt(9, 'judge', 0.12), Trules = wt(9, 'rules', 0.15), Tno = wt(9, 'no', 0.22), Tadv = wt(9, 'advert', 0.48), Treal = wt(9, 'real', 0.58), TA = wt(9, 'A', 0.66), Tjet = wt(9, 'jet', 0.68), Tobv = wt(9, 'obviously', 0.88), Tjoke = wt(9, 'joke', 0.95);
const JP = CW(0, 0.4, -3.35), BT = CM.benchTop, BENCHZ = -2.95;
const judgeAt = (t, ex, o = {}) => { P0(JUDGE, t); JUDGE.place(cam, JP, 0, 'idle', ex, t, { k2cam: 0, look3d: o.look ?? 0.6, ...(o.h || {}) }); };
const papersIn = (t, k = 0) => { const p = CW(0.0, BT + 0.12 + 0.2 * k, BENCHZ + 0.05 + 0.1 * k); PAPERS.visible = true; PAPERS.position.copy(p); setRot(PAPERS, lerp(-1.25, -0.5, k), 0, 0); PAPERS.scale.setScalar(0.75); PAPERS.userData.set({}); return p; };
// B6a: low on the bench, the judge reads the case papers, looks up on 'rules'
{ const t0 = T9, t1 = Tno - 0.02;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return { p: CW(lerp(0.55, 0.4, k), lerp(1.2, 1.28, k), lerp(-0.35, -0.85, k)), l: CW(0, lerp(1.72, 1.76, k), -3.3) }; }, 'ms'),
    (u, t) => { const k = smooth(Tjudge - 0.2, Tjudge + 0.4, t), pp = papersIn(t, k), look = smooth(Trules - 0.1, Trules + 0.2, t);
      judgeAt(t, [[0, 'focus'], [Trules, 'sceptical']], { look: lerp(0.1, 0.65, look), h: { hl: loc(JP, 0, pp.clone().add(V(-0.17, -0.06, 0))), hr: loc(JP, 0, pp.clone().add(V(0.17, -0.06, 0))) } });
      GAV.visible = true; GAV.position.copy(CW(0.62, BT + 0.04, BENCHZ)); GAV.rotation.set(0, 0.5, 0); BLOCK.visible = true; BLOCK.position.copy(CW(0.45, BT, BENCHZ + 0.1)); },
    O({ place: 'b_court', xf: true, dofType: 'ms', focusOn: JUDGE })); }
// B6b: a Pepsi lawyer wheels in the TV cart with the advert; the judge watches
const CART_A = CW(0.15, 0, 0.9), CART_B = CW(0.3, 0, -1.2), Tcart1 = Tadv - 0.15;
const cartAt = (t) => { const k = 1; return { p: CART_A.clone().lerp(CART_B, k), k }; };
const stageCart = (t) => { const c = cartAt(t); CART.visible = true; CART.position.copy(c.p); CART.rotation.set(0, Math.PI, 0); adPaint(CART.userData.tv, t - Tno, { price: '7,000,000 POINTS' }); return c; };
const lawCart = (t) => { const c = cartAt(t), dir = CART_B.clone().sub(CART_A).normalize(), yaw = yawOf(CART_A, CART_B), back = c.p.clone().addScaledVector(dir, -0.0).add(V(0, 0, 0.62)), a = CART_A.clone().add(V(0, 0, 0.62)), b = CART_B.clone().add(V(0, 0, 0.62));
  const h = CART.localToWorld(CART.userData.marks.handle.clone().multiplyScalar(-1).setY(CART.userData.marks.handle.y));
  P0(LAW, t); LAW.walkTo(cam, a, b, c.k, 0.001, 0.999, Math.PI + 0.0, 'idle', 'smug', t, { k2cam: 0, look3d: 0.4, hl: [-0.2, 0.92, 0.42], hr: [0.2, 0.92, 0.42] }); };
{ const t0 = Tno - 0.02, t1 = Treal - 0.08;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: CW(lerp(-1.2, -1.0, k), lerp(1.8, 1.76, k), lerp(2.3, 1.9, k)), l: CW(lerp(0.2, 0.25, k), 1.55, -2.0), fov: 44 }; }, 'fs'),
    (u, t) => { stageCart(t); CART.position.copy(CART_B); P0(LAW, t); const lp = CART_B.clone().add(V(0.55, 0, 0.32)), lyaw = -Math.PI * 0.8, press = smooth(Tno - 0.1, Tno + 0.15, t) * (1 - smooth(Tno + 0.3, Tno + 0.55, t)), btn = CART.localToWorld(V(-0.3, 1.2 - 0.03 * press, 0.02));
      LAW.place(cam, lp, lyaw, 'idle', [[0, 'smug'], [Tadv, 'sceptical']], t, { k2cam: 0, look3d: 0.45, hr: loc(lp, lyaw, btn) });
      judgeAt(t, [[0, 'sceptical'], [Tadv, 'bored']], { look: 0.2, h: { hl: loc(JP, 0, CW(-0.3, BT + 0.02, BENCHZ + 0.1)), hr: loc(JP, 0, CW(0.3, BT + 0.02, BENCHZ + 0.1)) } });
      GAV.visible = true; GAV.position.copy(CW(0.62, BT + 0.04, BENCHZ)); GAV.rotation.set(0, 0.5, 0); BLOCK.visible = true; BLOCK.position.copy(CW(0.45, BT, BENCHZ + 0.1)); },
    O({ place: 'b_court', dofType: 'fs', focusOn: JUDGE })); }
// B6c: over the judge's shoulder onto the TV, then the screen fills the frame on 'A jet landing at school'
{ const t0 = Treal - 0.08, t1 = Tobv - 0.05;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0 + 0.1, TA + 0.5, t), z = smooth(TA, t1, t), sc = CART.userData.tv.userData.screen.getWorldPosition(V(0, 0, 0));
      const p0 = CW(-0.55, 2.05, -3.75), p = p0.clone().lerp(sc.clone().add(V(-0.05, 0.1, -1.15)), k).lerp(sc.clone().add(V(0, 0.02, -0.98)), z); return { p, l: sc.clone().add(V(0, lerp(0.0, 0.0, k), 0)), fov: 40 }; }, 'ms'),
    (u, t) => { const c = stageCart(t); CART.position.copy(CART_B); judgeAt(t, [[0, 'bored'], [Tjet, 'sceptical']], { look: 0.0, h: { hl: loc(JP, 0, CW(-0.3, BT + 0.02, BENCHZ + 0.1)), hr: loc(JP, 0, CW(0.3, BT + 0.02, BENCHZ + 0.1)) } });
      GAV.visible = true; GAV.position.copy(CW(0.62, BT + 0.04, BENCHZ)); GAV.rotation.set(0, 0.5, 0); BLOCK.visible = true; BLOCK.position.copy(CW(0.45, BT, BENCHZ + 0.1)); },
    O({ place: 'b_court', dofType: 'ws', focusOn: null })); }
// B7: the judge raises the gavel and bangs it on 'joke'; JOKE! stamps in
const GHEAD = (k, t) => { const up = CW(0.5, BT + 0.55, BENCHZ - 0.05), down = CW(0.45, BT + 0.075, BENCHZ + 0.1); return up.lerp(down, k); };
{ const t0 = Tobv - 0.05, t1 = T10;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: CW(lerp(-0.35, -0.25, k), lerp(1.5, 1.52, k), lerp(-1.15, -1.35, k)), l: CW(0.2, 1.62, -3.2) }; }, 'ms'),
    (u, t) => { const raise = smooth(t0, Tjoke - 0.3, t), bang = t < Tjoke - 0.12 ? 0 : t < Tjoke ? smooth(Tjoke - 0.12, Tjoke, t) : 1 - 0.35 * smooth(Tjoke + 0.1, Tjoke + 0.4, t), gk = (1 - raise) * 1 + raise * bang;
      const gp = GHEAD(t < Tjoke - 0.12 ? lerp(1, 0, raise) : gk, t); GAV.visible = true; GAV.position.copy(gp); GAV.rotation.set(0, 0.6, lerp(0, 0.35, raise) * (1 - bang)); BLOCK.visible = true; BLOCK.position.copy(CW(0.45, BT, BENCHZ + 0.1));
      const grip = GAV.localToWorld(V(0, 0, -0.22)); judgeAt(t, [[0, 'sceptical'], [Tjoke - 0.2, 'angry'], [Tjoke + 0.25, 'smug']], { look: 0.7, h: { hr: loc(JP, 0, grip), hl: loc(JP, 0, CW(-0.25, BT + 0.02, BENCHZ + 0.1)) } });
      PAPERS.visible = true; PAPERS.position.copy(CW(-0.35, BT + 0.006, BENCHZ + 0.05)); setRot(PAPERS, -Math.PI / 2, 0.2, 0); PAPERS.scale.setScalar(0.75);
      const jk = pop(Tjoke, t, 0.12); const c = cam.position.clone(), f = cam.getWorldDirection(V(0, 0, 0)); JOKE.visible = jk > 0.01; JOKE.position.copy(c.addScaledVector(f, 1.6)).add(V(0, -0.25, 0)); JOKE.scale.copy(JOKE.userData.base).multiplyScalar(Math.max(1e-3, jk * (1 + 0.8 * (1 - ease(Tjoke, Tjoke + 0.12, t))) * 0.55)); JOKE.material.rotation = -0.12; },
    O({ place: 'b_court', dofType: 'ms', focusOn: JUDGE }));
  fx(Tjoke, 'flash', () => CW(0.45, BT + 0.1, BENCHZ + 0.1), 0.5); }

// [10] "It's like suing a cereal company because their tiger never came to your house."
const T11 = TB(11), Tcer = wt(10, 'cereal', 0.2), Tbec = wt(10, 'because', 0.45), Ttig = wt(10, 'tiger', 0.6), Tnev = wt(10, 'never', 0.7), Thouse = wt(10, 'house', 0.92);
const KM = KIT.userData.marks, KCH = KW(0.2, 0, 1.12), KSEAT = 0.49, KYAW = Math.PI;
const BOX = P_(PB.cerealBox(THREE)), BOWL = P_(PB.bowl(THREE)), SPOON = P_(PB.spoon(THREE)), KTV = P_(PB.tv(THREE, { w: 0.6 }));
const fz = (h) => (h && h[2] > 0.02 ? [h[0], h[1], h[2] * 0.55] : h);   // seated: people3d reads the sticky's flat hand depth (x 1/0.55)
const kidSit = (t, ex, o = {}) => { P0(KID, t); o = { ...o, hl: fz(o.hl), hr: fz(o.hr) }; KID.place(cam, KCH, o.yaw ?? KYAW, 'sit', ex, t, { seat: KSEAT, edge: 0.22, k2cam: 0, look3d: o.look ?? 0.7, hl: o.hl || [-0.16, 0.86, 0.3], hr: o.hr || [0.16, 0.86, 0.3] }); };
const kitchenProps = (t, o = {}) => { BOX.visible = true; BOX.position.copy(o.box || KW(-0.05, 0.73, 0.3)); BOX.rotation.set(0, o.boxYaw ?? 0.25, 0); BOWL.visible = true; BOWL.position.copy(KW(0.22, 0.73, 0.62));
  KTV.visible = true; KTV.position.copy(KW(0.7, 0.55, -2.45)); KTV.rotation.set(0, -0.15, 0); if (o.tv) o.tv(KTV); else KTV.userData.paint('off', (x, w, h) => { x.fillStyle = '#1a2a2e'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w * 0.6); g.addColorStop(0, 'rgba(160,200,220,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); };
// B8a: the kid frowns at the cereal box (tiger on the front), the camera pushing in; on 'because' he puts it down and turns to the front door, hopeful
const KQ = X.addProp(PB.qPop(THREE, '?', { h: 0.45 })), Tdoor = Ttig;
{ const t0 = T10, t1 = Tdoor;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return { p: KW(lerp(-0.1, 0.25, k), lerp(1.45, 1.38, k), lerp(-0.85, -0.6, k)), l: KW(lerp(0.1, 0.15, k), lerp(0.98, 1.0, k), 0.95) }; }, 'ms'),
    (u, t) => { const lift = smooth(Tcer - 0.35, Tcer + 0.05, t) * (1 - smooth(Tbec - 0.1, Tbec + 0.25, t)), bp = KW(lerp(-0.05, -0.12, lift), 0.73 + 0.02 * lift, lerp(0.3, 0.62, lift)); kitchenProps(t, { box: bp, boxYaw: 0.25 });
      const g = bp.clone().add(V(0, 0.15, 0)), turn = smooth(Tbec + 0.15, Ttig + 0.05, t);
      kidSit(t, [[0, 'sceptical'], [Tcer + 0.1, 'angry'], [Tbec + 0.2, 'happy']], { yaw: KYAW + 0.5 * turn, look: lerp(lerp(0.6, 0.25, lift), 0.0, turn), hl: lift > 0.02 ? loc(KCH, KYAW, g.clone().add(V(0.14, 0, 0))) : undefined, hr: lift > 0.02 ? loc(KCH, KYAW, g.clone().add(V(-0.14, 0, 0))) : undefined }); },
    O({ place: 'b_kitchen', xf: true, dofType: 'ms', focusOn: KID })); }
// B8b2: the front door: shut, nobody comes; a '?' pops over it
{ const t0 = Tdoor, t1 = T11;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.4, t); return { p: KW(lerp(-0.6, -0.95, k), lerp(1.4, 1.35, k), lerp(0.85, 1.1, k)), l: KW(-3.1, 1.25, 1.9) }; }, 'fs'),
    (u, t) => { kitchenProps(t); kidSit(t, 'sad', { yaw: KYAW + 0.5, look: 0 }); showSpr(KQ, KW(-2.95, 2.35, 1.9), pop(t0 + 0.3, t, 0.2) * 0.9); },
    O({ place: 'b_kitchen', dofType: 'fs', focusOn: null })); }

// [11] "But Pepsi didn't take any chances. They kept the advert, and changed the jet's price to seven hundred million points."
const T12 = TB(12), Tbut = wt(11, 'But', 0.02), Tchan = wt(11, 'chances', 0.25), Tkept = wt(11, 'They', 0.33), Tchg = wt(11, 'and', 0.5), Tseven = wt(11, 'seven', 0.7), Thun = wt(11, 'hundred', 0.78), Tmil = wt(11, 'million', 0.86), Tpts = wt(11, 'points', 0.94);
const EASEL = P_(PB.easel(THREE)), MARKER = P_((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), new THREE.MeshStandardMaterial({ color: '#d8261c', roughness: 0.5 })); m.rotation.z = Math.PI / 2; g.add(m); return g; })());
// B9a: the HQ office: the exec frets in front of the advert's storyboard, grabs a red marker on 'chances' and adds the zeros
const EAS = TW(1.25, 0.35, -42.25), EXP2 = TW(0.62, 0.35, -41.95), EXY2 = 0.75;
{ const t0 = Tbut - 0.02, t1 = Tkept - 0.04;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return { p: TW(lerp(0.05, 0.2, k), lerp(1.7, 1.68, k), lerp(-38.9, -39.3, k)), l: TW(lerp(0.75, 0.82, k), 1.62, -42.2) }; }, 'ms'),
    (u, t) => { EASEL.visible = true; EASEL.position.copy(EAS); EASEL.rotation.set(0, -0.55, 0); const w = smooth(Tchan, t1 + 0.4, t); EASEL.userData.set({ zeros: w });
      const brd = EASEL.userData.board.getWorldPosition(V(0, 0, 0)), mpos = t < Tchan - 0.25 ? TW(0.9, DESK + 0.02, -42.95) : brd.clone().add(V(-0.12 + 0.08 * Math.sin(t * 14), -0.26 + 0.03 * Math.cos(t * 11), 0.14)).lerp(TW(0.9, DESK + 0.02, -42.95), 1 - smooth(Tchan - 0.25, Tchan + 0.05, t));
      MARKER.visible = true; MARKER.position.copy(mpos); MARKER.rotation.set(0, -0.55, 0.4);
      P0(EXEC, t); EXEC.place(cam, EXP2, EXY2 - 0.3, 'idle', [[0, 'worried'], [Tchan, 'focus']], t, { k2cam: 0, look3d: lerp(0.75, 0.3, smooth(Tchan - 0.3, Tchan, t)), hr: t > Tchan - 0.3 ? loc(EXP2, EXY2 - 0.3, mpos) : loc(EXP2, EXY2 - 0.3, TW(0.62, 1.3, -41.75)) });
      ENV.visible = true; ENV.scale.setScalar(1); ENV_FLAT(ENV, TW(-0.3, DESK + 0.02, -43.0), 0.3); ENV.userData.set({ sticker: 1, returned: 1, open: 0 }); },
    O({ place: 'b_town', dofType: 'ms', focusOn: EXEC, sunYaw: 1 })); }
// B9b: the kitchen: the kid eating cereal, the TV still showing the advert
{ const t0 = Tkept - 0.04, t1 = Tchg - 0.03;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.3, t); return { p: KW(lerp(0.45, 0.55, k), lerp(1.12, 1.08, k), lerp(-0.75, -1.0, k)), l: KW(0.68, 0.86, -2.45) }; }, 'ms'),
    (u, t) => { kitchenProps(t, { tv: (tv) => adPaint(tv, t - Tkept + 2, { price: '7,000,000 POINTS' }) }); const sp = KW(0.22, 0.86 + 0.12 * Math.max(0, Math.sin((t - t0) * 6)), 0.75 + 0.1 * Math.max(0, Math.sin((t - t0) * 6)));
      SPOON.visible = true; SPOON.position.copy(sp); SPOON.rotation.set(0.3, Math.PI, 0); kidSit(t, 'happy', { look: 0.25, hl: loc(KCH, KYAW, sp.clone().add(V(0, 0.01, 0.04))) }); },
    O({ place: 'b_kitchen', xf: true, dofType: 'fs', focusOn: null })); }
// B9c: the TV screen: the price climbs from 7,000,000 to 700,000,000, landing on 'points'
const priceAt = (t) => { const k = smooth(Tchg + 0.2, Tpts, t), v = Math.round(7e6 * Math.pow(100, k) / 1e6) * 1e6; return v.toLocaleString('en-US') + ' POINTS'; };
{ const t0 = Tchg - 0.03, t1 = Tseven - 0.1;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1 + 0.4, t), sc = KTV.userData.screen.getWorldPosition(V(0, 0, 0)), f = V(Math.sin(-0.15), 0, Math.cos(-0.15)); return { p: sc.clone().addScaledVector(f, lerp(1.3, 1.05, k)).add(V(0.04, 0.02, 0)), l: sc.clone().add(V(0, lerp(0.0, 0.06, k), 0)) }; }, 'cu'),
    (u, t) => { kitchenProps(t, { tv: (tv) => adPaint(tv, t - Tkept + 2, { price: priceAt(t), pk: 0, red: t > Tchg + 0.25 }) }); },
    O({ place: 'b_kitchen', dofType: 'ws', focusOn: null })); }
// B9c2: the kid's jaw drops, the spoon falls; the TV in the foreground lands on 700,000,000 on 'points'
{ const t0 = Tseven - 0.1, t1 = T12;
  shot(t0, 'in', camT(t0, (t) => { const k = smooth(t0, t1, t); return { p: KW(lerp(0.85, 0.8, k), lerp(1.12, 1.15, k), lerp(-1.8, -1.55, k)), l: KW(lerp(0.45, 0.3, k), 0.98, 0.6) }; }, 'ms'),
    (u, t) => { const land = pop(Tpts, t, 0.12); kitchenProps(t, { tv: (tv) => adPaint(tv, t - Tkept + 2, { price: priceAt(t), pk: land - (t > Tpts + 0.12 ? 1 : 0) * 0 + 0, red: true }) });
      const drop = smooth(Thun, Thun + 0.3, t), sp = KW(0.22, lerp(0.95, 0.755, drop), lerp(0.85, 0.7, drop)); SPOON.visible = true; SPOON.position.copy(sp); SPOON.rotation.set(lerp(0.3, -1.4, drop), Math.PI, lerp(0, 0.6, drop));
      kidSit(t, [[0, 'surprised'], [Thun, 'shock']], { look: 0.45, hl: drop < 0.3 ? loc(KCH, KYAW, sp.clone().add(V(0, 0.01, 0.04))) : [-0.2, 0.95, 0.26], hr: [0.2, 0.93, 0.26] }); },
    O({ place: 'b_kitchen', dofType: 'ms', focusOn: KID })); fx(Tpts, 'sparkle', () => KTV.userData.screen.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0.1)), 0.6); }

// [12] "Fair ruling, or should he have got the jet?"  B10: John on the courthouse steps, a jet roars over; he turns to the lens and shrugs
const Tgot = wt(12, 'got', 0.7), Tfair = wt(12, 'Fair', 0.02);
const CTP = TM.courtLow.clone().add(TOWN.position).add(V(0, 0, 1.4)), CTY = 0.9;
{ const t0 = T12 - 0.03;
  shot(t0, 'day', camT(t0, (t) => { const k = smooth(t0, t0 + 2.6, t); return { p: CTP.clone().add(V(lerp(2.9, 2.5, k), lerp(0.75, 0.85, k), lerp(1.35, 1.15, k))), l: CTP.clone().add(V(0, lerp(1.9, 1.55, k), lerp(-0.1, 0, k))) }; }, 'ms'),
    (u, t) => { const jk = clamp((t - t0 + 0.1) / 2.0), RT = V(0.447, 0, -0.894), jp = CTP.clone().add(V(-17.9, 9.5 + 1.2 * Math.sin(jk * 3), -8.9)).addScaledVector(RT, lerp(26, -30, jk));
      JET.visible = true; JET.position.copy(jp); JET.rotation.set(-0.04, -0.464, -0.15); JET.userData.set && JET.userData.set({ nozzle: 0, glow: 0.8, gear: 0, canopy: 0, t });
      const turn = smooth(Tgot - 0.45, Tgot - 0.05, t), up = 1 - turn;
      P0(JOHN, t); JOHN.place(cam, CTP, CTY, turn > 0.5 ? 'shrug' : 'idle', [[0, 'surprised'], [Tgot - 0.3, 'smug']], t, { k2cam: 0, look3d: lerp(0.0, 0.9, turn) });
      JOHN.puppet.head.rotation.x = -0.6 * up; JOHN.puppet.head.rotation.y = 0.5 * up * (0.4 - jk); },
    O({ place: 'b_town', xf: true, dofType: 'ms', focusOn: JOHN, sunYaw: -1 })); }
X.P056.B = { PB, ROOM, TOWN, COURT, KIT, JET, ENV };
}
