// Agent A, beats 0-5 of 062: the hook in the armchair, the 1987 deal, the price, the sandwich trip, the strangers, ten thousand flights.
// Everything is keyed to words (T, WT). Sets, props and people: prototypes/ricks-look/airpass1987.js. Shared with shots_b.js through X.P062.
import * as AP from '../../prototypes/ricks-look/airpass1987.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, FLY, fx } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
X.P062 = X.P062 || {}; X.P062.AP = AP;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
const DOF = X.CAM.DOFPX;
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof ?? 0 }; };
// a world point as a person's root-local hand target (people3d o.hl / o.hr)
const loc = (p, yaw, w) => { const d = w.clone().sub(p), c = Math.cos(yaw), s = Math.sin(yaw); return [d.x * c - d.z * s, d.y, d.x * s + d.z * c]; };

// ---------------- sets ----------------
const CB = X.addSet('cabin', AP.cabin(THREE)), AIR = X.addSet('airport', AP.airport1987(THREE));
const OFF = X.addSet('office', AP.office1987(THREE)), JD = X.addSet('jetdoor', AP.jetDoor(THREE)), CAN = X.addSet('canada', AP.canada(THREE)), DEL = X.addSet('deli', await AP.deli(THREE, X.A)), OPS = X.addSet('ops', AP.opsRoom(THREE));
const OW = (x, y, z) => wp(OFF, V(x, y, z)), JW = (x, y, z) => wp(JD, V(x, y, z)), NW = (x, y, z) => wp(CAN, V(x, y, z)), DW = (x, y, z) => wp(DEL, V(x, y, z)), PW = (x, y, z) => wp(OPS, V(x, y, z));
const CW = (x, y, z) => wp(CB, V(x, y, z)), AW = (x, y, z) => wp(AIR, V(x, y, z)), ST = CB.userData.seats;

// ---------------- cast ----------------
await AP.loadCast(THREE, X.P3, ['traveller', 'traveller08', 'crew', 'crew2', 'clerk', 'sales', 'friend', 'stranger', 'mourner', 'passenger:*', 'cook']);
const mk = (role, o) => X.addCast(AP.person(THREE, X.makeSticky, X.P3, role, o));
const HERO = mk('traveller'), CREW = mk('crew'), CLERK = mk('clerk'), SALES = mk('sales'), FRIEND = mk('friend'), STRANGER = mk('stranger'), MOURNER = mk('mourner'), COOK = mk('cook');
// the same man over the years (beat 5): summer, Christmas, 2008
const YEARS_MEN = [mk('traveller', { tag: '_summer', wear: ['straw', 'shades'], paint: AP.suit('#d8b67a', '#1f9aa0') }), mk('traveller', { tag: '_xmas', wear: ['santa'], paint: AP.suit('#a01f30', '#2f8a4a') }), mk('traveller08')];
const PAX = [0, 1, 2, 3, 4].map((i) => mk('passenger', { i }));
const ALL = [HERO, CREW, CLERK, SALES, FRIEND, STRANGER, MOURNER, COOK, ...PAX, ...YEARS_MEN];

// ---------------- props ----------------
const TK = X.addProp(AP.goldTicket(THREE)), GLASS = X.addProp(AP.champagne(THREE)), TRAY = X.addProp(AP.tray(THREE)), PASS = X.addProp(AP.boardingPass(THREE)), YEARS = X.addProp(AP.yearPages(THREE));
const GLOBE = X.addProp(AP.globe(THREE, { r: 0.29 })), CASH = X.addProp(AP.cashPile(THREE, { n: 60, s: 1.35 })), CASH2 = X.addProp(AP.cashPile(THREE, { n: 48, cols: 2, rows: 2, s: 1.35, seed: 8 })), CHQ = X.addProp(AP.cheque(THREE)), SAND = X.addProp(AP.sandwich(THREE)), WREATH = X.addProp(AP.wreath(THREE)), JET = X.addProp(AP.airliner(THREE, { gear: false }));
const PASSES = [0, 1, 2, 3].map(() => X.addProp(AP.boardingPass(THREE)));
Object.assign(X.P062, { sets: { cabin: CB, airport: AIR, office: OFF, jetdoor: JD, canada: CAN, deli: DEL, ops: OPS }, names: { cabin: 'cabin', airport: 'airport', office: 'office', jetdoor: 'jetdoor', canada: 'canada', deli: 'deli', ops: 'ops' }, HERO, CREW, CLERK, SALES, FRIEND, STRANGER, MOURNER, COOK, PAX, cast: ALL, HERO08: YEARS_MEN[2], YEARS_MEN, props: { TK, GLASS, TRAY, PASS, GLOBE, CASH, CASH2, CHQ, SAND, WREATH, JET } });

// ---------------- helpers ----------------
const props0 = () => { for (const c of ALL) { c.body.rotation.set(0, 0, 0); if (c.puppet && c.puppet.head) c.puppet.head.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); } CB.userData.reset(); AIR.userData.board(0); JD.userData.ok(0); OPS.userData.lines(0); OPS.userData.count(0); OPS.userData.stamps(0); GLOBE.scale.setScalar(1); TK.scale.setScalar(1); TK.userData.cut(0); };
// put a flat prop so it faces the lens: centre at p, tilt (roll) in radians, turned off the lens by yaw / pitch
const toLens = (o, p, roll = 0, yaw = 0, pitch = 0) => { o.visible = true; o.position.copy(p); o.lookAt(cam.position); o.rotateY(yaw); o.rotateX(pitch); o.rotateZ(roll); };
const camAxes = () => { const m = cam.matrixWorld.elements; return { r: V(m[0], m[1], m[2]), u: V(m[4], m[5], m[6]), f: V(-m[8], -m[9], -m[10]) }; };
// the ticket in a hand: held by its corner / edge. at = [u, v] of the grip on the card (-0.5..0.5)
const ticketIn = (c, side, at = [0.42, -0.3], o = {}) => { const h = c.handWorld(side), A = camAxes(), w = TK.userData.w * (o.s ?? 1), hh = TK.userData.h * (o.s ?? 1); TK.scale.setScalar(o.s ?? 1); toLens(TK, h, o.roll ?? 0, o.yaw ?? 0, o.pitch ?? 0); TK.updateMatrixWorld(true);
  TK.position.copy(h).sub(V(at[0] * w, at[1] * hh, 0).applyQuaternion(TK.quaternion)).addScaledVector(A.f, -(o.near ?? 0.035)); };
const glassIn = (c, side, o = {}) => { const h = c.handWorld(side); GLASS.visible = true; GLASS.scale.setScalar(1.25 * (o.s ?? 1.25)); GLASS.rotation.set(0, 0, 0); GLASS.quaternion.setFromAxisAngle(camAxes().f, o.tilt ?? 0); GLASS.position.copy(h).add(V(0, -0.075, 0)).addScaledVector(camAxes().f, -0.02); };
X.P062.helpers = { props0, toLens, camAxes, ticketIn, glassIn, arcC, loc, raw, lin, pop, S_, wt, CW, AW };

// ---------------- key times ----------------
const T = { twenty0: wt(0, 'twenty-one', 0.21), single0: wt(0, 'single', 0.42), ticket0: wt(0, 'ticket', 0.47), This0: wt(0, 'This', 0.57), did0: wt(0, 'did', 0.63), until0: wt(0, 'until', 0.68), wanted0: wt(0, 'wanted', 0.85),
  b1: TB(1), and1: wt(1, 'and', 0.23), selling1: wt(1, 'selling', 0.43), crazy1: wt(1, 'crazy', 0.54), pay1: wt(1, 'Pay', 0.61), once1: wt(1, 'once', 0.64), fly1: wt(1, 'fly', 0.71), anywhere1: wt(1, 'anywhere', 0.79),
  b2: TB(2), quarter2: wt(2, 'quarter', 0.09), dollars2: wt(2, 'dollars', 0.26), so2: wt(2, 'So', 0.34), buys2: wt(2, 'buys', 0.41), then2: wt(2, 'Then', 0.51), even2: wt(2, 'even', 0.61), so22: wt(2, 'so', 0.72, 2), friend2: wt(2, 'friend', 0.93),
  b3: TB(3), bus3: wt(3, 'bus', 0.28), he3: wt(3, 'He', 0.4, 2), canada3: wt(3, 'Canada', 0.53), just3: wt(3, 'just', 0.65), pick3: wt(3, 'pick', 0.74), sandwich3: wt(3, 'sandwich', 0.87),
  b4: TB(4), gives4: wt(4, 'gives', 0.03), seat4: wt(4, 'seat', 0.17), to4: wt(4, 'to', 0.21), One4: wt(4, 'One', 0.48), get4: wt(4, 'get', 0.69), his4: wt(4, 'his', 0.76, 2), funeral4: wt(4, 'funeral', 0.86),
  b5: TB(5), twenty5: wt(5, 'twenty-one', 0.07), taken5: wt(5, 'taken', 0.26), around5: wt(5, 'around', 0.33), thousand5: wt(5, 'thousand', 0.45), thats5: wt(5, "That's", 0.6), one5: wt(5, 'one', 0.73), day5: wt(5, 'day', 0.93), b6: TB(6) };
X.P062.T = T;
const fit = (b, MIN = 1.1) => { const r = b.slice(); for (let i = 1; i < r.length - 1; i++) r[i] = Math.max(r[i], r[i - 1] + MIN); for (let i = r.length - 2; i > 0; i--) r[i] = Math.min(r[i], r[i + 1] - MIN); return r; };

// ================= BEAT 0: "Try flying first class for twenty-one years on a single ticket. This man did, until the airline wanted it back."
const B0 = fit([0, T.This0 - 0.05, T.until0 - 0.03, T.b1]);
const HK = { swivel: -0.95, recline: 0.75 }, A0 = ST['0a'].position;
const hookChair = () => { ST['0b'].visible = false; ST['0a'].userData.set(HK); };
{ const t0 = B0[0], t1 = B0[1];
  const near = (t) => ease(T.single0 - 0.1, T.ticket0 + 0.2, t);
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0, t1, [A0.x + 0.03, 1.08, A0.z + 0.2], [A0.x + 1.13, 1.2, A0.z + 1.75], 0.6, 0.3, { fov: 38, dl: [0, 0.13, 0] })),
    (u, t) => { props0(); hookChair(); const n = near(t), sp = t < T.twenty0 - 0.1 ? 0 : 6 * clamp((t - T.twenty0 + 0.1) / (T.single0 + 0.1 - T.twenty0 + 0.1)); CB.userData.set({ sky: sp, scroll: t * 7 });
      const br = 0.012 * Math.sin(t * 3.1), rise = ease(-0.5, 0.35, t), take = ease(0.35, 0.75, t), dn = ease(1.05, 1.5, t);
      const cx = lerp(-0.5, -0.36, ease(-0.4, 0.4, t)) - 0.6 * ease(0.8, 1.3, t), tr = HB(cx, 1.12, 0.5), g0 = tr.clone().add(V(0, 0.11, 0)), gh = HB(-0.3, lerp(1.24, 0.72, dn) + br, lerp(0.46, 0.3, dn));
      AP.seated(cam, HERO, ST['0a'], t, { expr: window.EXF ? window.EXF(t) : 'beam', hrw: HB(0.1, lerp(0.9, 0.975, rise) + br, 0.52), hlw: t < 0.35 ? g0.clone().lerp(HB(-0.4, 0.95, 0.4), 0.5 * (1 - ease(0, 0.35, t))) : g0.clone().lerp(gh, take), look3d: 0.8, grip: 0.7, lean: -0.3, nod: 0.05 });
      ticketIn(HERO, 'r', [0.4, -0.25], { s: 0.92, roll: 0.07 + 0.03 * Math.sin(t * 2.3) });
      TRAY.visible = t < 1.3; TRAY.position.copy(tr); TRAY.rotation.set(0, 0, 0); if (t < 0.4) { GLASS.visible = true; GLASS.scale.setScalar(1.55); GLASS.rotation.set(0, 0, 0); GLASS.position.copy(tr).add(V(0, 0.014, 0)); } else glassIn(HERO, 'l');
      { const cp = HB(-1.02 + (cx < -0.5 ? cx + 0.5 : 0), 0, 0.16), cy = Math.atan2(tr.x - cp.x, tr.z - cp.z); if (t < 1.3) CREW.place(cam, cp, cy, 'idle', 'happy', t, { still: true, k2cam: 0, look3d: 0.4, hl: loc(cp, cy, HB(cx - 0.12, 1.09, 0.47)), grip: 0.2 }); }
      YEARS.visible = t > T.twenty0 - 0.25; if (YEARS.visible) { const k = clamp((t - T.twenty0) / (T.single0 - 0.1 - T.twenty0)), q = HERO.root.localToWorld(V(-0.3, 1.24, 0.14)); toLens(YEARS, q, 0.03); YEARS.userData.set(21 * k); YEARS.scale.setScalar(Math.max(0.001, 0.76 * pop(T.twenty0 - 0.25, t) * (1 - ease(T.single0 + 0.05, T.single0 + 0.25, t)))); }
      if (n > 0) { const A = camAxes(), to = cam.position.clone().addScaledVector(A.f, 1.3).addScaledVector(A.u, -0.05); TK.position.lerp(to, 0.95 * n); } },
    S_('cabin', { focusOn: HERO, dofType: 'ws' })); }

fx(T.ticket0, 'sparkle', () => TK.position.clone().addScaledVector(camAxes().r, 0.2).addScaledVector(camAxes().u, 0.1), 0.16);
// body-space point of the swivelled hook chair -> world
const HB = (x, y, z) => { const a = Math.PI / 2 + HK.swivel; return CW(A0.x + x * Math.cos(a) + z * Math.sin(a), y, A0.z - x * Math.sin(a) + z * Math.cos(a)); };
// A1b ('This man did' - 'until'): close on him from the other side: he raises the glass to us, the ticket tucked against his chest
{ const t0 = B0[1], t1 = B0[2];
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [A0.x + 0.12, 1.12, A0.z + 0.24], [A0.x + 1.5, 1.2, A0.z + 1.4], -0.4, 0.3, { fov: 36, dof: DOF.fs, dl: [0, 0.09, 0] })),
    (u, t) => { props0(); hookChair(); CB.userData.set({ sky: 0, scroll: t * 7 }); const up = ease(t0 + 0.05, T.did0 + 0.05, t);
      AP.seated(cam, HERO, ST['0a'], t, { expr: 'beam', hlw: HB(-0.27, lerp(0.95, 1.2, up), lerp(0.35, 0.4, up)), hrw: HB(0.2, 0.98, 0.36), look3d: 0.85, lean: -0.2, nod: -0.12 * up });
      glassIn(HERO, 'l', { tilt: 0.12 * up }); ticketIn(HERO, 'r', [0.4, -0.3], { s: 0.66, roll: 0.05 }); },
    S_('cabin', { focusOn: HERO, dofType: 'fs' }));
  }
// A1c ('until' - beat 1): the airline's crimson sleeve comes in from the aisle side, grabs the other end of the ticket and tugs; he hangs on
{ const t0 = B0[2], t1 = B0[3], TG = T.wanted0;
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [A0.x + 0.05, 1.07, A0.z + 0.26], [A0.x + 1.32, 1.26, A0.z + 2.05], 0.45, 0.32, { fov: 39, dof: 0, dl: [0, 0.05, 0] })),
    (u, t) => { props0(); hookChair(); CB.userData.set({ sky: 0, scroll: t * 7 }); const g = ease(t0 + 0.05, t0 + 0.5, t), pull = ease(TG - 0.05, TG + 0.25, t), tug = 0.045 * Math.sin((t - TG) * 11) * pull;
      const c = HB(lerp(-0.02, -0.09, pull) + tug, 1.0 + 0.012 * Math.sin(t * 9) * pull, 0.5), ax = HB(1, 0, 0).sub(HB(0, 0, 0));
      AP.seated(cam, HERO, ST['0a'], t, { expr: [[0, 'beam'], [t0 + 0.35, 'surprised'], [TG + 0.05, 'gulp']], hrw: c.clone().addScaledVector(ax, 0.23), hlw: c.clone().addScaledVector(ax, 0.04).add(V(0, -0.15, 0)), look3d: 0.6, lean: -0.1 - 0.12 * pull, turn: -0.25 * g, grip: 0.9 });
      TK.visible = true; TK.position.copy(c); TK.lookAt(cam.position); TK.rotateZ(0.05 * Math.sin((t - TG) * 11) * pull);
      const h = c.clone().addScaledVector(ax, lerp(-0.85, -0.235, g)), cp = HB(lerp(-1.3, -0.92, g) + 0.5 * tug, 0, 0.42), cy = Math.atan2(h.x - cp.x, h.z - cp.z); CLERK.place(cam, cp, cy, 'idle', 'angry', t, { still: true, k2cam: 0, look3d: 0.15, hl: loc(cp, cy, h), grip: 0.9 }); },
    S_('cabin', { focusOn: HERO, dofType: 'ws' }));
  fx(TG + 0.02, 'impact', () => TK.position.clone().addScaledVector(camAxes().r, -0.25).addScaledVector(camAxes().f, -0.05), 0.17); }

// ================= BEAT 1 (1987): "He's a businessman from Chicago, and American Airlines is selling something crazy. Pay once, and fly first class anywhere, forever."
const B1 = fit([T.b1, T.and1 - 0.05, wt(1, 'something', 0.48) - 0.04, T.pay1 - 0.08, T.anywhere1 - 0.12, T.b2], 0.85);
X.LABELEND = { ...(X.LABELEND || {}), 1: B1[1] };   // the 1987 chip goes before her face is under it
const chairOff = () => { OFF.userData.chairs.sales.visible = false; }, chairOn = () => { OFF.userData.chairs.sales.visible = true; };
// A2a: he strides up to the desk with Chicago behind him, straightening his tie
{ const t0 = B1[0], t1 = B1[1];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.52, -1.75], [0.42, 1.54, 0.42], -0.3, 0.14, { fov: 38, dof: DOF.fs })),
    (u, t) => { props0(); chairOff(); const k = ease(t0 - 0.3, t0 + 0.75, t), p = OW(lerp(-0.5, -0.04, k), 0, lerp(-2.3, -1.72, k)), tie = ease(t0 + 0.35, t0 + 0.75, t), w = 0.03 * Math.sin(t * 7) * tie;
      HERO.place(cam, p, 0.12, 'idle', [[0, 'happy'], [t0 + 0.6, 'beam']], t, { still: true, k2cam: 0.3, hr: [lerp(0.24, 0.05, tie) + w, lerp(0.95, 1.33, tie), lerp(0.16, 0.2, tie)], hl: [lerp(-0.24, -0.03, tie) + w, lerp(0.95, 1.2, tie), lerp(0.16, 0.2, tie)], grip: 0.7 }); },
    S_('office', { xf: true, focusOn: HERO, dofType: 'fs' })); }
// A2b ('and'): the saleswoman behind the desk slides the golden ticket across to us on 'selling'
const SM = OFF.userData.marks;
const slideAt = (t) => ease(T.selling1 - 0.1, T.selling1 + 0.45, t);
const salesDesk = (t, k, o = {}) => { chairOff(); const p = OW(0.02, 0, -1.36), q = lerp(-0.86, -0.57, k); TK.visible = true; TK.position.copy(OW(0.02, 0.798, q)); TK.rotation.set(-Math.PI / 2 + 0.02, 0, 0.1 * (1 - k)); const z = Math.min(q - 0.12, -0.78);
  SALES.place(cam, p, 0, 'idle', o.expr || [[0, 'kind'], [T.selling1, 'beam']], t, { still: true, k2cam: 0.1, look3d: 0.85, hr: loc(p, 0, OW(0.14, 0.835, z)), hl: loc(p, 0, OW(-0.3, 0.83, -0.95)), grip: 0.1 }); SALES.body.rotation.x = 0.1 + 0.08 * k; };
{ const t0 = B1[1], t1 = B1[2];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.13, -0.95], [-0.38, 1.66, 0.95], 0.3, 0.14, { fov: 39, dof: 0 })),
    (u, t) => { props0(); salesDesk(t, slideAt(t)); }, S_('office', { focusOn: SALES, dofType: 'ws' })); }
// A2c ('crazy'): she whips it up to the lens, glinting, and beams over the top of it
{ const t0 = B1[2], t1 = B1[3];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.02, 1.3, -1.2], [0.3, 1.44, 0.72], -0.25, 0.14, { fov: 38, dof: 0 })),
    (u, t) => { props0(); chairOff(); const k = ease(t0 - 0.15, t0 + 0.3, t), p = OW(0.02, 0, -1.36), c = OW(0.03, lerp(0.95, 1.17, k), lerp(-0.85, -0.88, k)), w = 0.225 * 0.95; toLens(TK, c, 0.05 * Math.sin(t * 7), 0.16 * Math.sin((t - t0) * 5), -0.7 * (1 - k)); TK.scale.setScalar(0.95);
      SALES.place(cam, p, 0, 'idle', 'beam', t, { still: true, k2cam: 0.1, look3d: 0.85, hl: loc(p, 0, c.clone().add(V(-w, -0.05, -0.03))), hr: loc(p, 0, c.clone().add(V(w, -0.05, -0.03))), grip: 0.75 }); },
    S_('office', { focusOn: SALES, dofType: 'ws' }));
  fx(T.crazy1 + 0.12, 'sparkle', () => TK.position.clone().add(V(0.2, 0.12, 0.05)), 0.2); }
// A2d ('Pay once'): from above: he leans in and slaps ONE cheque down next to the ticket
{ const t0 = B1[3], t1 = B1[4], TH = Math.max(T.once1 - 0.02, t0 + 0.25);
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [-0.05, 1.0, -0.85], [0.25, 1.98, 0.78], -0.3, 0.12, { fov: 41, dof: 0 })),
    (u, t) => { props0(); chairOff(); TK.visible = true; TK.scale.setScalar(0.62); TK.position.copy(OW(0.14, 0.798, -0.42)); TK.rotation.set(-Math.PI / 2, 0, -0.1);
      const dn = ease(TH - 0.22, TH, t), q = OW(-0.1, lerp(1.25, 0.8, dn * dn), lerp(-0.72, -0.66, dn)); CHQ.visible = true; CHQ.position.copy(q); CHQ.rotation.set(-Math.PI / 2 + 0.7 * (1 - dn), 0, 0.08);
      const p = OW(-0.02, 0, -1.36), hh = q.clone().add(V(0.17, 0.035, -0.07)); HERO.place(cam, p, 0, 'idle', [[0, 'focus'], [TH, 'happy']], t, { still: true, k2cam: 0.1, look3d: 0.8, hr: loc(p, 0, hh), hl: [-0.3, 1.0, 0.3], grip: 0.1 }); HERO.body.rotation.x = 0.06 + 0.12 * dn; },
    S_('office', { focusOn: HERO, dofType: 'ws' }));
  fx(TH + 0.01, 'impact', () => CHQ.position.clone().add(V(0.22, 0.08, 0.06)), 0.2); }
// A2e ('anywhere, forever'): the globe spins on the desk, flight arcs shoot out of Chicago; his face lights up above it
{ const t0 = B1[4], t1 = B1[5];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.3, -0.8], [-0.25, 1.5, 1.3], 0.3, 0.14, { fov: 42, dof: 0 })),
    (u, t) => { props0(); chairOff(); const k = lin(t0, t1, t); GLOBE.visible = true; GLOBE.position.copy(OW(0.13, 0.79, -0.62)); GLOBE.scale.setScalar(0.84); GLOBE.rotation.set(0, 0, 0); GLOBE.userData.set({ spin: -0.35 + 3.4 * k, arcs: ease(t0 - 0.1, t1 - 0.2, t) });
      const p = OW(-0.2, 0, -1.18); HERO.place(cam, p, 0.1, 'idle', [[0, 'surprised'], [t0 + 0.5, 'beam']], t, { still: true, k2cam: 0.2, look3d: 0.6, hl: [-0.24, lerp(1.05, 1.32, ease(t0, t0 + 0.4, t)), 0.36], hr: [0.24, 1.0, 0.4], grip: 0.1 }); },
    S_('office', { focusOn: HERO, dofType: 'ws' }));
  }

// ================= BEAT 2 ($250,000): "It costs a quarter of a million dollars. So he buys it. Then he pays even more, so he can always bring a friend."
const B2 = fit([T.b2, T.so2 - 0.05, T.then2 - 0.05, T.so22 - 0.05, T.b3]);
X.LABELEND[2] = B2[1];
// A3a: bundles thump down on the desk in front of him, the pile climbs to his chin; he peers over it
{ const t0 = B2[0], t1 = B2[1];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.28, -0.75], [0.4, 1.42, 1.18], -0.3, 0.14, { fov: 41, dof: 0 })),
    (u, t) => { props0(); chairOff(); CASH.visible = true; CASH.position.copy(OW(0, 0.79, -0.6)); CASH.scale.setScalar(0.8); CASH.rotation.set(0, 0.06, 0); const n = 5 + 60 * ease(t0 - 0.35, T.dollars2 + 0.25, t); CASH.userData.set(n);
      const p = OW(0.0, 0, -1.3), k = ease(T.quarter2, T.dollars2, t); HERO.place(cam, p, 0, 'idle', [[0, 'happy'], [T.quarter2 + 0.1, 'surprised'], [T.dollars2, 'gulp']], t, { still: true, k2cam: 0.2, look3d: 0.6, hl: [-0.52, 0.9, 0.42], hr: [0.52, 0.9, 0.42], grip: 0.1 }); HERO.body.rotation.x = 0.12 - 0.14 * k; },
    S_('office', { focusOn: HERO, dofType: 'ws' }));
  fx(T.dollars2 + 0.02, 'dust', () => OW(0.38, 0.88, -0.3), 0.32); }
// A3b ('So he buys it'): the saleswoman's hand gives him the ticket; he snatches it to his chest and beams
{ const t0 = B2[1], t1 = B2[2], TT = T.buys2;
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [0.0, 1.38, -1.5], [-0.45, 1.46, 0.22], 0.28, 0.16, { fov: 38, dof: 0 })),
    (u, t) => { props0(); chairOff(); const k = ease(TT - 0.05, TT + 0.35, t), p = OW(0.0, 0, -1.6), c = OW(lerp(0.26, 0.0, k), lerp(1.26, 1.24, k), lerp(-1.2, -1.24, k)), W = 0.225 * 0.8, g = ease(t0 - 0.1, TT - 0.05, t);
      HERO.place(cam, p, 0, 'idle', [[0, 'happy'], [TT, 'beam']], t, { still: true, k2cam: 0.3, look3d: 0.75, hr: loc(p, 0, c.clone().add(V(W * k + (1 - k) * -0.12, -0.05, -0.03))), hl: [-W, lerp(1.0, 1.2, k), lerp(0.3, 0.34, k)], grip: 0.8 });
      TK.visible = true; TK.scale.setScalar(0.8); TK.position.copy(c); TK.lookAt(cam.position); TK.rotateZ(lerp(-0.25, 0.05 * Math.sin(t * 6), k));
      const out = ease(TT + 0.1, TT + 0.5, t), h = c.clone().add(V(0.22, -0.02, -0.03)).lerp(OW(0.75, 1.15, -1.15), out), cp = OW(1.02, 0, -1.25), cy = Math.atan2(h.x - cp.x, h.z - cp.z); if (out < 1) SALES.place(cam, cp, cy, 'idle', 'happy', t, { still: true, k2cam: 0, look3d: 0.4, hr: loc(cp, cy, h), grip: 0.8 }); },
    S_('office', { focusOn: HERO, dofType: 'ws' }));
  }
// A3c ('Then he pays even more'): a second pile thumps down beside the first on 'even'; he shoves it forward, grinning, the ticket in his fist
{ const t0 = B2[2], t1 = B2[3];
  shot(t0, 'in', raw(t0, (t) => arcC(OW, t, t0 - 0.1, t1 + 0.1, [-0.09, 1.26, -0.75], [-0.46, 1.5, 1.3], 0.3, 0.14, { fov: 42, dof: 0 })),
    (u, t) => { props0(); chairOff(); CASH.visible = CASH2.visible = true; CASH.position.copy(OW(-0.3, 0.79, -0.6)); CASH.rotation.set(0, 0.06, 0); CASH.scale.setScalar(0.52); CASH.userData.set(65); CASH2.position.copy(OW(0.2, 0.79, -0.56)); CASH2.rotation.set(0, -0.12, 0); CASH2.scale.setScalar(0.66); CASH2.userData.set(56 * ease(T.even2 - 0.35, T.even2 + 0.35, t));
      const p = OW(0.0, 0, -1.3); HERO.place(cam, p, 0, 'idle', 'beam', t, { still: true, k2cam: 0.2, look3d: 0.7, hl: [-0.28, 1.36 + 0.04 * Math.sin(t * 8), 0.38], hr: [0.3, 1.05, 0.3], grip: 0.8 }); ticketIn(HERO, 'l', [0.1, -0.42], { roll: 0.08 + 0.08 * Math.sin(t * 6), s: 0.62 }); },
    S_('office', { focusOn: HERO, dofType: 'ws' }));
  }
// A3d ('so he can always bring a friend'): the cabin: he waves at the empty seat beside him; on 'friend' a delighted friend drops into it
{ const t0 = B2[3], t1 = B2[4], TF = Math.min(T.friend2, t1 - 0.45);
  const PR = { swivel: -0.12, recline: 0.35 };
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [0.18, 1.03, -1.17], [3.25, 1.46, 0.35], -0.2, 0.14, { fov: 42, dof: 0 })),
    (u, t) => { props0(); CB.userData.set({ sky: 0, scroll: t * 1.4, side: true }); ST['0a'].userData.set({ swivel: 0.12, recline: 0.35 }); ST['0b'].userData.set({ swivel: -0.12, recline: 0.35 }); const pt = ease(t0 + 0.2, t0 + 0.6, t);
      AP.seated(cam, HERO, ST['0a'], t, { expr: 'beam', hrw: undefined, hl: [lerp(-0.3, -0.42, pt), lerp(0.75, 1.0, pt) + 0.04 * Math.sin(t * 7) * pt, 0.38], hr: [0.2, 0.95, 0.4], turn: -0.3 * pt, look3d: 0.7, grip: 0.2 });
      ticketIn(HERO, 'r', [0.25, -0.38], { s: 0.72, roll: 0.08 });
      const f = clamp((t - TF) / 0.2), y = 0.75 * (1 - f * f), bo = f >= 1 ? 0.05 * Math.exp(-(t - TF - 0.2) * 7) * Math.sin((t - TF - 0.2) * 16) : 0;
      if (t >= TF) { AP.seated(cam, FRIEND, ST['0b'], t, { expr: [[0, 'surprised'], [TF + 0.18, 'beam']], hl: [-0.36, 1.3 - 0.1 * f, 0.3], hr: [0.2, 1.22 - 0.1 * f, 0.36], look3d: 0.8, grip: 0.1 }); FRIEND.root.position.y += y + Math.max(0, bo); FRIEND.dropY = y; } },
    S_('cabin', { xf: true, focusOn: HERO, dofType: 'ws' }));
  fx(TF + 0.04, 'dust', () => CW(0.2, 0.6, -0.86), 0.4); }

// ================= BEAT 3: "And he uses it like a bus pass. He flies to Canada just to pick up a sandwich."
const B3 = fit([T.b3, T.he3 - 0.14, wt(3, 'to', 0.69, 2) - 0.02, T.b4]);
// A4a: he strolls down the jet bridge to the plane's door and taps the ticket on a bus-style reader: green light
{ const t0 = B3[0], t1 = B3[1], TP = Math.max(T.bus3, t0 + 0.7);
  const rd = JD.userData.marks.reader;
  shot(t0, 'in', raw(t0, (t) => arcC(JW, t, t0 - 0.1, t1 + 0.1, [0.24, 1.3, 0.0], [-0.12, 1.5, 2.75], 0.3, 0.12, { fov: 40, dof: 0 })),
    (u, t) => { props0(); JD.userData.ok(ease(TP, TP + 0.08, t)); const a = JW(-0.05, 0, -2.6), b = JW(0.0, 0, 0.12), ta = t0 - 0.35, tb = TP - 0.08; const rk = ease(TP - 0.35, TP, t) * (1 - ease(TP + 0.3, TP + 0.6, t)), sway = 0.03 * Math.sin(t * 6);
      if (t < tb) HERO.walkTo(cam, a, b, clamp((t - ta) / (tb - ta)), 0, 1, 0, 'idle', 'happy', t, { k2cam: 0.1, look3d: 0.7, run: false, hr: [lerp(0.26, 0.32, rk), lerp(1.12, 1.2, rk) + sway, lerp(0.34, 0.42, rk)] });
      else HERO.place(cam, b, 0, 'idle', [[0, 'happy'], [TP, 'beam']], t, { still: true, k2cam: 0.1, look3d: 0.7, hr: [lerp(0.26, 0.32, rk), lerp(1.12, 1.2, rk) + sway * 0.5, lerp(0.34, 0.42, rk)] });
      ticketIn(HERO, 'r', [0.28, -0.4], { s: 0.72, roll: 0.05 + 0.15 * rk });
      const cp = JW(-0.98, 0, 0.55); CREW.place(cam, cp, 0.75, 'idle', [[0, 'kind'], [TP, 'beam']], t, { still: true, k2cam: 0.2, look3d: 0.45, hr: [0.3, lerp(1.0, 1.15, ease(TP, TP + 0.4, t)), 0.35], grip: 0.1 }); },
    S_('jetdoor', { xf: true, focusOn: HERO, dofType: 'ws' }));
  fx(TP + 0.02, 'sparkle', () => JW(0.56, 1.36, 0.55), 0.24); }
// A4b ('He flies to Canada'): the airliner sweeps over the pines and the maple leaf flag
{ const t0 = B3[1], t1 = B3[2];
  shot(t0, 'day', raw(t0, (t) => { const k = lin(t0 - 0.1, t1 + 0.1, t); return { p: NW(lerp(-2.2, 0.2, k), lerp(8.0, 8.8, k), 14), l: NW(lerp(-0.6, 0.6, k), lerp(12.2, 11.6, k), -20), fov: 48, dof: 0 }; }, 'ws'),
    (u, t) => { props0(); const k = lin(t0 - 0.15, t1 + 0.15, t); JET.visible = true; JET.position.copy(NW(lerp(-19, 7, k), lerp(23, 18, k), lerp(-52, -21, k))); JET.rotation.set(0.12, -0.72, -0.06); JET.userData.fans.forEach((f) => (f.rotation.x = t * 17)); },
    S_('canada', { xf: true, dofType: 'ws', sunYaw: 1, toneYaw: 60 })); }
// A4c ('just to pick up a sandwich'): the deli: he takes one sandwich off the plate on 'pick', spins round and marches back, biting it on 'sandwich'
{ const t0 = B3[2], t1 = B3[3], TK3 = Math.max(T.pick3, t0 + 0.35), TS = TK3 + 0.28, DM = DEL.userData.marks;
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.1, t1 + 0.1, t); return arcC(DW, t, t0 - 0.1, t1 + 0.1, [-0.35, 1.34, -0.5], [0.25, 1.5, 1.95], -0.26, 0.1, { fov: 41, dof: 0, dl: [0.1, 0.02, 0.35] }); }),
    (u, t) => { props0(); const p0 = wp(DEL, DM.customer), p1 = DW(-0.3, 0, 0.3), pl = wp(DEL, DM.plate), tk = ease(TK3 - 0.25, TK3, t), up = ease(TK3 + 0.02, TS + 0.25, t), bite = ease(T.sandwich3 + 0.05, T.sandwich3 + 0.3, t), wk = clamp((t - TS) / (t1 + 0.15 - TS));
      const yaw = lerp(2.55, 0.15, ease(TK3 + 0.05, TS + 0.3, t)), p = p0.clone().lerp(p1, wk);
      COOK.place(cam, wp(DEL, DM.cook), 0.15, 'idle', [[0, 'kind'], [TS, 'surprised']], t, { still: true, k2cam: 0.1, look3d: 0.4, hr: [0.25, 1.05, 0.35], hl: [-0.25, 1.05, 0.35], grip: 0.2 });
      const mouth = [0.05, lerp(1.24, 1.47, bite), lerp(0.38, 0.23, bite)];
      const h0 = loc(p, yaw, pl.clone().add(V(0.02, 0.06, 0.05))), h = up <= 0 ? h0.map((v, i) => lerp([0.25, 1.0, 0.2][i], v, tk)) : mouth.map((v, i) => lerp(h0[i], v, up));
      const o = { k2cam: 0, look3d: 0.55, hr: h, grip: 0.5, still: true }, ex = [[0, 'happy'], [T.sandwich3 + 0.1, 'laugh'], [T.sandwich3 + 0.42, 'happy']];
      if (t < TS) HERO.place(cam, p0, yaw, 'idle', ex, t, o); else HERO.walkTo(cam, p0, p1, wk, 0, 1, 0.15, 'idle', ex, t, { ...o, ry0: yaw, run: false });
      SAND.visible = true; if (t < TK3) { SAND.position.copy(pl); SAND.rotation.set(0, 0.15, 0); } else { const hw = HERO.handWorld('r'), k = ease(TK3, TK3 + 0.12, t); SAND.position.copy(pl).lerp(hw.clone().addScaledVector(camAxes().r, -0.09).addScaledVector(camAxes().f, -0.04).add(V(0, -0.08, 0)), k); SAND.lookAt(cam.position.x, SAND.position.y, cam.position.z); SAND.rotateZ(0.12); } },
    S_('deli', { xf: true, focusOn: HERO, dofType: 'ws' }));
  fx(TK3 + 0.05, 'sparkle', () => wp(DEL, DM.plate).add(V(0, 0.3, 0.1)), 0.2); }

// ================= BEAT 4: "He gives his spare seat to strangers at the airport. One of them was trying to get to his father's funeral."
const B4 = fit([T.b4, T.to4 - 0.05, T.One4 - 0.05, T.his4 - 0.08, T.b5]);
const LG = AIR.userData.marks.lounge;
// A5a: gate lounge: he holds out his spare boarding pass, she takes it, astonished
{ const t0 = B4[0], t1 = B4[1], TG = Math.max(T.gives4, t0 + 0.15) + 0.3;
  shot(t0, 'in', raw(t0, (t) => arcC(AW, t, t0 - 0.1, t1 + 0.1, [LG.x, 1.36, LG.z], [LG.x - 0.3, 1.46, LG.z + 2.85], 0.26, 0.12, { fov: 39, dof: 0 })),
    (u, t) => { props0(); const gv = ease(t0 - 0.2, TG - 0.1, t), bk = ease(TG + 0.12, TG + 0.5, t), a = AW(LG.x - 0.4, 0, LG.z), b = AW(LG.x + 0.42, 0, LG.z - 0.05), m = AW(LG.x + 0.02, 1.2, LG.z + 0.3), mine = m.clone().add(V(-0.1, 0, 0)), hers = m.clone().add(V(0.1, 0, 0)).lerp(AW(LG.x + 0.32, 1.28, LG.z + 0.32), bk);
      const ya = 0.75, yb = -0.75; HERO.place(cam, a, ya, 'idle', 'beam', t, { still: true, k2cam: 0, look3d: 0.4, hr: loc(a, ya, mine.clone().lerp(AW(LG.x - 0.2, 1.0, LG.z + 0.3), (1 - gv) * 0.8 + bk * 0.8)), grip: 0.6 });
      STRANGER.place(cam, b, yb, 'idle', [[0, 'neutral'], [t0 + 0.2, 'surprised'], [TG + 0.35, 'beam']], t, { still: true, k2cam: 0, look3d: 0.45, hl: loc(b, yb, AW(LG.x + 0.3, 1.0, LG.z + 0.28).lerp(hers, ease(t0 + 0.05, TG, t))), grip: 0.6 });
      const h1 = HERO.handWorld('r'), h2 = STRANGER.handWorld('l'); toLens(PASS, h1.clone().add(V(0.1, 0.03, 0.03)).lerp(h2.clone().add(V(-0.09, 0.05, 0.03)), ease(TG - 0.05, TG + 0.1, t)), 0.08); PASS.scale.setScalar(1.15); },
    S_('airport', { xf: true, focusOn: STRANGER, dofType: 'ws' }));
  }
// A5b ('to strangers at the airport'): a track along the bench: one stranger after another holds up a boarding pass
{ const t0 = B4[1], t1 = B4[2], BM = AIR.userData.marks.bench, ord = [0, 1, 2, 3];
  shot(t0, 'in', raw(t0, (t) => { const k = lin(t0 - 0.05, t1 + 0.05, t); return { p: AW(lerp(BM[0].x + 0.5, BM[2].x + 0.55, k), 1.3, BM[0].z + 2.75), l: AW(lerp(BM[0].x + 0.7, BM[2].x + 0.4, k), 1.08, BM[0].z), fov: 38, dof: 0 }; }),
    (u, t) => { props0(); ord.forEach((i) => { const p = AW(BM[i].x, 0, BM[i].z + 0.02), tu = t0 - 0.35 + 0.26 * i, up = ease(tu, tu + 0.3, t); AP.sitAt(cam, PAX[i], p, 0, t, { seat: 0.45, edge: 0.22, expr: [[0, 'neutral'], [tu + 0.1, 'beam']], look3d: 0.8, hr: [lerp(0.16, 0.2, up), lerp(0.55, 0.9, up) + 0.02 * Math.sin(t * 7 + i), lerp(0.3, 0.36, up)], hl: [-0.17, 0.6, 0.3], grip: 0.6 }); PAX[i].seat = AIR.userData.benches[0];
        const ps = PASSES[i], h = PAX[i].handWorld('r'); toLens(ps, h.clone().add(V(-0.06, 0.05, 0.03)), 0.1); ps.scale.setScalar(1.05); }); },
    S_('airport', { dofType: 'ws' })); }
// A5c ('One of them'): the mourner: dark coat, a small wreath; he takes the pass, his eyes fill
{ const t0 = B4[2], t1 = B4[3], TG = t0 + 0.55;
  shot(t0, 'in', raw(t0, (t) => arcC(AW, t, t0 - 0.1, t1 + 0.1, [LG.x - 0.03, 1.36, LG.z], [LG.x - 0.2, 1.44, LG.z + 2.95], 0.24, 0.16, { fov: 38, dof: 0 })),
    (u, t) => { props0(); const a = AW(LG.x - 0.5, 0, LG.z + 0.05), b = AW(LG.x + 0.36, 0, LG.z), ya = 0.95, yb = -0.35, gv = ease(t0 - 0.1, TG - 0.1, t), m = AW(LG.x - 0.02, 1.2, LG.z + 0.34), bk = ease(TG + 0.1, TG + 0.5, t);
      HERO.place(cam, a, ya, 'idle', 'kind', t, { still: true, k2cam: 0, look3d: 0.3, hr: loc(a, ya, AW(LG.x - 0.25, 1.0, LG.z + 0.3).lerp(m.clone().add(V(-0.09, 0, 0)), gv)), grip: 0.6 });
      MOURNER.place(cam, b, yb, 'idle', [[0, 'sad'], [TG + 0.2, 'worried'], [TG + 0.6, 'kind']], t, { still: true, k2cam: 0, look3d: 0.5, hl: loc(b, yb, AW(LG.x + 0.2, 1.0, LG.z + 0.32).lerp(m.clone().add(V(0.1, 0, 0)), ease(t0 + 0.05, TG, t)).lerp(AW(LG.x + 0.16, 1.16, LG.z + 0.34), bk)), hr: [0.08, 0.98, 0.32], grip: 0.6 }); MOURNER.head.rotation.x = 0.22 * (1 - bk);
      toLens(PASS, HERO.handWorld('r').add(V(0.09, 0.03, 0.03)).lerp(MOURNER.handWorld('l').add(V(-0.07, 0.05, 0.03)), ease(TG - 0.05, TG + 0.1, t)), 0.08); PASS.scale.setScalar(1.1); toLens(WREATH, MOURNER.handWorld('r').add(V(0.0, -0.14, 0.05)), 0); WREATH.scale.setScalar(0.9); },
    S_('airport', { focusOn: MOURNER, dofType: 'ws' })); }
// A5d ("his father's funeral"): side by side in first class at sunset, the wreath on his lap, the traveller's hand on his own heart
{ const t0 = B4[3], t1 = B4[4];
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0 - 0.1, t1 + 0.1, [0.18, 1.05, -1.24], [2.7, 1.42, 0.15], -0.24, 0.14, { fov: 42, dof: 0 })),
    (u, t) => { props0(); CB.userData.set({ sky: 1, scroll: t * 1.2 }); ST['0a'].userData.set({ swivel: 0.12, recline: 0.3 }); ST['0b'].userData.set({ swivel: -0.12, recline: 0.3 }); const pat = ease(t0 - 0.1, t0 + 0.4, t);
      AP.seated(cam, MOURNER, ST['0b'], t, { expr: [[0, 'sad'], [t0 + 0.6, 'kind']], hl: [-0.12, 0.72, 0.4], hr: [0.12, 0.72, 0.4], look3d: 0.55, nod: 0.12, grip: 0.4 }); toLens(WREATH, MOURNER.root.localToWorld(V(0, MOURNER.root.worldToLocal(CW(0, 0.78, 0)).y, 0.45)), 0, 0, -0.5);
      AP.seated(cam, HERO, ST['0a'], t, { expr: 'kind', hl: [lerp(-0.2, 0.0, pat), lerp(0.75, 1.06, pat), lerp(0.36, 0.22, pat)], hr: [0.2, 0.68, 0.34], look3d: 0.35, turn: -0.35, nod: 0.12 * pat, grip: 0.2 }); },
    S_('cabin', { xf: true, focusOn: MOURNER, dofType: 'ws' })); }

// ================= BEAT 5 (10,000 FLIGHTS): "After twenty-one years, he's taken around ten thousand flights. That's more than one every single day."
const B5 = fit([T.b5, T.around5 - 0.15, T.b6]);
// A6a: the same armchair, the years flick by: new suit, new season, new sky every half second, the ticket always in his hand; grey-haired by the end
{ const t0 = B5[0], t1 = B5[1], MEN = [HERO, ...YEARS_MEN], n = 4;
  const seg = (t) => Math.min(n - 1, Math.floor(n * clamp((t - t0) / (t1 - t0))));
  shot(t0, 'in', raw(t0, (t) => arcC(CW, t, t0, t1, [A0.x + 0.04, 1.14, A0.z + 0.2], [A0.x + 1.65, 1.28, A0.z + 1.8], 0.42, 0.2, { fov: 38, dof: 0 })),
    (u, t) => { props0(); hookChair(); const i = seg(t), k = clamp((t - t0) / (t1 - t0)) * n; CB.userData.set({ sky: [0, 0, 2, 1][i] + 0.0, scroll: t * 5 }); const c = MEN[i], b = Math.sin(clamp((k - i) * 2.5) * Math.PI) * 0.03;
      AP.seated(cam, c, ST['0a'], t, { expr: 'beam', hrw: HB(0.17, 0.95 + b, 0.45), hlw: HB(-0.3, 1.16 + b, 0.42), look3d: 0.8, grip: 0.7, lean: -0.22 }); ticketIn(c, 'r', [0.4, -0.25], { s: 0.8, roll: 0.06 }); glassIn(c, 'l', { tilt: [0, 0.15, -0.1, 0.1][i] }); },
    S_('cabin', { focusOn: HERO, dofType: 'ws' })); }
// A6b ('around ten thousand flights'): the lit world map: red flight lines multiply while the counter rolls to 10,000; a blur flight along the wall to the
// calendar, where a plane is stamped into every single day, the grey-haired traveller showing it off
{ const t0 = B5[1], t1 = B5[2], F0 = Math.max(T.thats5 + 0.05, t0 + 0.9), F1 = F0 + 0.55, CX = 3.6;
  const h0 = (t) => { const k = lin(t0 - 0.1, F0 + 0.3, t); return { p: PW(lerp(-1.1, 0.35, k), lerp(2.25, 2.0, k), lerp(6.5, 4.9, k)), l: PW(lerp(-0.3, 0.12, k), lerp(2.06, 1.96, k), 0), fov: 46, dof: 0 }; };
  const h1 = (t) => { const k = lin(F1 - 0.4, t1 + 0.1, t); return { p: PW(lerp(CX + 0.6, CX + 0.05, k), lerp(2.0, 1.92, k), lerp(4.3, 3.9, k)), l: PW(lerp(CX + 0.12, CX + 0.08, k), 1.86, 0), fov: 46, dof: 0 }; };
  const PATH = FLY.flightPath({ holds: [h0, h1], flights: [{ t0: F0, t1: F1, lift: 0.1, shape: 'arc', fov: 3, dip: 0.0 }] });
  shot(t0, 'in', (() => { const f = (s) => PATH.camAt(t0 + s); f.sec = true; f.type = 'ws'; return f; })(),
    (u, t) => { props0(); const k = lin(t0, T.thousand5 + 0.25, t); OPS.userData.lines(Math.pow(k, 2.2)); OPS.userData.count(Math.min(10000, 10000 * Math.pow(k, 1.7))); OPS.userData.stamps(33 * lin(F1 - 0.2, t1 - 0.25, t));
      const b = 0.03 * Math.sin(t * 6); YEARS_MEN[2].place(cam, PW(CX + 0.62, 0, 1.0), -0.12, 'idle', 'beam', t, { still: true, k2cam: 0.2, look3d: 0.7, hl: [-0.3, 1.32 + b, 0.3], hr: [0.24, 1.0, 0.3], grip: 0.2 }); },
    S_('ops', { xf: true, fly: PATH, sunT: t0, dofType: 'ws' }));
  }
X.P062.bounds = { B0, B1, B2, B3, B4, B5 }; X.P062.HB = HB; X.P062.hookChair = hookChair;
}
