// Ep 064 shots, beats 0-6 (0 to TB(7)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event hangs on a
// spoken word (wt = WT with a fractional fallback) and every animated value is a pure function of t.
// Shared with shots_b.js on X.P064: { SJ, HILL, EDDIE, JUMP [4], SK (Eddie's skis), JSK [4], G (Eddie's gear.set), JG [4], SPRAY, RIDE, helpers { wt, raw, lin, arcC, HW, S_, pop }, sets }
import * as SJ from '../../prototypes/ricks-look/skijump1988.js';
import * as SA from '../../prototypes/ricks-look/skijump1988a.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot, cam, DUR, fx } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ws') => { const f = (sec) => fn(t0 + sec); f.sec = true; f.type = type; return f; };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1; };
// orbit of the eye P about the look point L (set coords via W): dAz radians across [ta, tb], push = share of the distance closed
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38, dof: o.dof, roll: o.roll }; };

// ---------------- the hill, cast and gear (READY for shots_b.js) ----------------
const HILL = X.SETS.hill || X.addSet('hill', await SJ.skiHill(THREE)), HU = HILL.userData, HW = (x, y, z) => wp(HILL, V(x, y, z));
const mk = (name, spec, sc = 1) => { const c = X.addCast(X.makeSticky(THREE, spec)); c.qaName = name; c.root.scale.setScalar(sc); return c; };
const EDDIE = mk('eddie', SJ.eddieSpec()), EG = SJ.dress(THREE, EDDIE, { helmet: '#ffffff', stripe: '#2f7fe0', glasses: true, frame: '#f6b3c0', tache: '#c0662a', goggles: '#ffffff', strap: '#2f7fe0' });
const JUMP = [0, 1, 2, 3].map(i => mk('jumper' + i, SJ.jumperSpec(i))), JG = JUMP.map((c, i) => SJ.dress(THREE, c, SJ.jumperGear(i)));
const SK = X.addProp(SJ.skis(THREE, { color: '#e8372c', stripe: '#ffffff', tip: '#ffc928', boot: '#6a3f9a', bootK: 1.35 })), JSK = ['#ffcf24', '#e8322a', '#ff7a2a', '#2468d8'].map((c, i) => X.addProp(SJ.skis(THREE, { color: c, stripe: ['#24365f', '#ffd23a', '#ffffff', '#ffffff'][i], tip: '#ffffff' })));
const SPRAY = X.addProp(SJ.spray(THREE));
const dirW = (d) => V(d[0], d[1], d[2]);
// RIDE: Eddie's jump as pure functions. inrun(z), air(k, metres) -> { p: world feet, dir }
const RIDE = { inrun: (z) => ({ p: HW(0, SJ.heightAt(z) + 0.02, z), dir: dirW(SJ.dirAt(z)) }), air: (k, d = 71, up = 2) => { const f = SJ.flight(k, d, up); return { p: HW(...f.p), dir: dirW(f.dir) }; }, ground: (z) => ({ p: HW(0, SJ.heightAt(z) + 0.02, z), dir: dirW(SJ.dirAt(z)) }) };
X.P064 = { SJ, HILL, EDDIE, EG, JUMP, JG, SK, JSK, SPRAY, RIDE, helpers: { wt, raw, lin, arcC, HW, S_, pop, mk } };
// READY: skiHill eddie jumper skis pose

// ---------------- key times ----------------
const T = { worst0: wt(0, 'worst', 0.2), Oly0: wt(0, 'Olympics', 0.44), And0: wt(0, 'And', 0.59), crowd0: wt(0, 'crowd', 0.68), went0: wt(0, 'went', 0.74), wild0: wt(0, 'wild', 0.8), b1: TB(1) };

// ================= 0 HOOK =================
{ const b = T.And0 - 0.08, KA = 0.25, kf = (t) => lerp(KA, 0.985, lin(0, b, t));
  HU.crowd(0.7);
  shot(0, 'ski', raw(0, (t) => { const f = RIDE.air(kf(t), 71, 7), q = lin(0, b, t), az = lerp(-12, -36, q) * Math.PI / 180, R = lerp(2.7, 3.15, q), L = f.p.clone().add(V(0.0, 1.02, 0.18));
      return { p: L.clone().add(V(Math.sin(az) * R, -0.35 + 0.5 * q, Math.cos(az) * R)), l: L.clone().add(V(0, 0.12, 0)), fov: 62, dof: 0 }; }, 'fs'),
    (u, t) => { HU.crowd(0.75); const f = RIDE.air(kf(t), 71, 7), w = ease(T.worst0 - 0.1, T.worst0 + 0.15, t);
      SJ.jumpPose(X, EDDIE, SK, 'fly', { ...f, t, wind: 1, windPh: 0.75, wob: 0.55 + 0.45 * w, tilt: -0.14, lean: 0.72, headTilt: 0.05, expr: 'grin' }); EG.set({ t, helmet: true, glasses: true, goggles: 0, fog: 0.5, eyes: 'big', gaze: [0.2 * Math.sin(t * 5), -0.5], noBlink: true }); },
    S_('hill', { sunYaw: 1, toneYaw: 60, shadowHalf: 60 }));
  // the landing: down out of the sky onto the slope, a bump, snow everywhere
  const Z71 = SJ.distZ(71), tl = b + 0.42, c = Math.max(b + 0.95, Math.min(T.went0 - 0.04, T.b1 - 1.1)), land = (t) => { if (t < tl) return RIDE.air(1 - (tl - t) * 0.36, 71, 3); const s = t - tl; return RIDE.ground(Z71 + 15.5 * s); };
  shot(b, 'ski', raw(b, (t) => { const f = land(t), q = lin(b, c, t), g = RIDE.ground(f.p.z), L = V(f.p.x, lerp(f.p.y, g.p.y, 0.12) + 1.12, f.p.z); return { p: V(L.x + lerp(1.5, 0.7, q), L.y - lerp(0.75, 0.15, q), L.z + lerp(4.3, 3.5, q)), l: L, fov: 54, dof: 0 }; }, 'fs'),
    (u, t) => { HU.crowd(0.95); const f = land(t); if (t < tl) SJ.jumpPose(X, EDDIE, SK, 'fly', { ...f, t, wind: 1, windPh: 0.7, wob: 1, expr: 'grin', lean: lerp(0.62, 0.2, lin(b, tl, t)), legLean: 0.1 }); else SJ.jumpPose(X, EDDIE, SK, 'land', { ...f, t, k: lin(tl, tl + 0.55, t), wob: 0.5 * (1 - lin(tl + 0.3, tl + 0.9, t)), expr: 'grin' }); EG.set({ t, glasses: true, fog: 0.5, eyes: 'big', gaze: [0, t < tl ? -0.8 : 0], noBlink: true });
      if (t >= tl) SPRAY.userData.set(t, (q) => land(Math.max(tl, q)).p, { from: tl, amt: 1.25, h: 1.2, wide: 1.9, life: 0.5, back: dirW(SJ.dirAt(Z71)).multiplyScalar(5.5) }); }, S_('hill', { toneYaw: 60, shadowHalf: 60 }));
  fx(tl, 'impact', () => land(tl + 0.02).p.clone().add(V(-0.5, 0.15, 0.3)), 0.8);
  // the out-run: he slides up to us, arms in the air, and the stand behind him goes mad
  const zs = (t) => 176 + 9 * (1 - (1 - lin(c, T.b1 + 0.3, t)) ** 2);
  shot(c, 'ski', raw(c, (t) => { const q = lin(c, T.b1, t), f = RIDE.ground(zs(t)), L = f.p.clone().add(V(-0.1, 1.42, 0)), az = lerp(72, 32, q) * Math.PI / 180, R = lerp(3.5, 2.75, q); return { p: L.clone().add(V(Math.sin(az) * R, -0.25, Math.cos(az) * R)), l: L.clone().add(V(0, -0.02, 0)), fov: 50, dof: 5 }; }, 'ms'),
    (u, t) => { HU.crowd(1); const f = RIDE.ground(zs(t)); SJ.jumpPose(X, EDDIE, SK, 'slide', { ...f, t, armsUp: 1, wob: 0.25, expr: 'grin' }); EG.set({ t, glasses: true, fog: 0.5, eyes: 'big', gaze: [0, 0.3] }); SPRAY.userData.set(t, (q) => RIDE.ground(zs(q)).p, { amt: 0.7 * (1 - lin(c, T.b1, t)), h: 0.5, wide: 1.2 }); }, S_('hill', { toneYaw: 60, shadowHalf: 60 })); }

// ---------------- sets, cast and props of beats 1-4 ----------------
const ROOM = X.addSet('terrace', SA.terraceRoom(THREE)), CAR = X.addSet('carPark', SA.carPark(THREE)), WARD = X.addSet('finnWard', SA.finnWard(THREE)), RU = ROOM.userData, CU = CAR.userData, WU = WARD.userData;
const R = (x, y, z) => wp(ROOM, V(x, y, z)), C = (x, y, z) => wp(CAR, V(x, y, z)), D = (x, y, z) => wp(WARD, V(x, y, z));
const WORK = { costume: { base: '#fff6e4', collar: '#5aa8f0', apron: '#ffffff', buttons: '#ffc62e', trousers: '#fff6e4', seed: 645 }, sleeve: '#5aa8f0', limbC: '#4f97de', legC: '#d9cfba', shoe: '#8a5230' };
const EW = mk('eddie_work', SJ.eddieSpec(WORK)), EWG = SJ.dress(THREE, EW, { helmet: null, glasses: true, frame: '#f6b3c0', tache: '#c0662a' });
const TROW = SA.trowel(THREE), HAWK = SA.hawk(THREE), POCK = SA.pockets(THREE), LETT = SA.letter(THREE), SPL = SA.splatLayer(THREE, EW);
EW.hand('r').add(TROW); EW.hand('l').add(HAWK); EW.body.add(POCK); EW.hand('l').add(LETT); TROW.position.set(0.03, -0.02, 0.05); HAWK.position.set(0, -0.02, 0.05);
const LETN = X.addProp(SA.letter(THREE)), SOCK = X.addProp(SA.sockLeg(THREE)), GBOOT = X.addProp(SA.giantBoot(THREE)), FEET = X.addProp(SA.feetSocks(THREE)), LENS = X.addProp(SA.lensFog(THREE));
const ball = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: '#4f97de', roughness: 0.6 })); m.castShadow = true; return X.addProp(SJ.quiet(m)); }, rod = () => { const g = new THREE.CylinderGeometry(0.024, 0.024, 1, 12); g.translate(0, 0.5, 0); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#5aa8f0', roughness: 0.6 })); return X.addProp(SJ.quiet(m)); };
const HB = [ball(), ball()], AR = [rod(), rod()], UPV = V(0, 1, 0);
const armTo = (i, from, to) => { HB[i].visible = AR[i].visible = true; HB[i].position.copy(to); AR[i].position.copy(to); const d = from.clone().sub(to); AR[i].quaternion.setFromUnitVectors(UPV, d.clone().normalize()); AR[i].scale.set(1, d.length(), 1); };
// what Eddie-in-work-clothes holds and wears this frame (everything off by default)
const kit = (t, o = {}) => { TROW.visible = !!o.trowel; HAWK.visible = !!o.hawk; LETT.visible = !!o.letter; POCK.userData.set(o.pock || 0); SPL.set(o.splat || 0); EWG.set({ t, helmet: false, glasses: o.glasses ?? true, fog: o.fog || 0, eyes: o.eyes === undefined ? 'big' : o.eyes, gaze: o.gaze || [0, 0], noBlink: o.noBlink }); };
const stand = (c, p, ry, pose, expr, t, o = {}) => { c.place(cam, p, ry, pose, expr, t, { still: true, ...o }); if (o.lean) c.body.rotation.z += o.lean; };
// hand numbers for a world point (inverse of sticky.js arm()): call after place()
const reach = (c, w) => { const q = c.root.worldToLocal(w.clone()), s = Math.sign(q.x) || 1; return [s * Math.max(0.05, (Math.abs(q.x) - 0.1) / 0.8), q.y > 1.27 ? q.y + 0.13 : q.y + 0.05, q.z / 0.55]; };
const orb = (W, t, ta, tb, L, P, dAz, push, o) => arcC(W, t, ta, tb, L, P, dAz * Math.PI / 180, push, o);

// ================= 1 HIS NAME'S EDDIE =================
{ const t0 = T.b1, wal = wt(1, 'walls', 0.27), Eng = wt(1, 'England', 0.33), mon = wt(1, 'money', 0.55), dec = wt(1, 'decided', 0.68), Oly = wt(1, 'Olympics', 0.88), t1 = TB(2);
  const a1 = wal - 0.12, a2 = Math.max(Eng + 0.75, mon - 0.72), a3 = mon + 0.72, a4 = Math.max(a3 + 0.8, Math.min(Oly - 0.35, t1 - 1.25)), kk = (t) => lerp(0.36, 0.66, lin(t0, a1, t));
  const ctr = (t) => RU.tipAt(kk(t)).x - 0.5;
  shot(t0, 'in', raw(t0, (t) => { const x = ctr(t), q = lin(t0, a1, t); return { p: R(x + lerp(1.0, 0.35, q), 1.55, lerp(2.15, 1.75, q)), l: R(x + 0.12, 1.6, -0.85), fov: 52, dof: 4 }; }, 'ms'), (u, t) => { RU.swathe(kk(t)); RU.tv(t); const x = ctr(t), p = R(x, 0.55, -0.85); stand(EW, p, 0.3, 'walk', 'grin', t, { dir: Math.PI / 2, dist: (x + 2) * 0.62, step: 0.42 }); const tip = R(...RU.tipAt(kk(t)).toArray()); const h = reach(EW, tip); EW.pose('walk', t, { dir: Math.PI / 2, dist: (x + 2) * 0.62, step: 0.42, hr: h, hl: [-0.36, 1.12, 0.34] }); kit(t, { trowel: true, hawk: true, gaze: [0.4, 0.1] }); }, S_('terrace', { xf: true }));
  // a dollop drops on his face: splat over one lens, England's terraces in the window behind him
  const hit = Math.min(a1 + 0.42, a2 - 0.6);
  shot(a1, 'in', raw(a1, (t) => orb(R, t, a1, a2, [-1.12, 2.05, -0.85], [-0.62, 1.98, 0.75], 13, 0.12, { fov: 46, dof: 3 }), 'cu'), (u, t) => { RU.swathe(0.66); RU.tv(t); const j = t < hit ? 0 : Math.exp(-(t - hit) * 7) * 0.07; stand(EW, R(-1.12, 0.55 - j, -0.85), 0.05, 'hold', [[0, 'happy'], [hit, 'surprised'], [hit + 0.6, 'grin']], t, { hl: [-0.36, 1.12, 0.34], hr: [0.5, lerp(1.95, 1.4, ease(hit + 0.2, hit + 0.7, t)), 0.1], lean: 0.03 * Math.sin(t * 3) }); kit(t, { trowel: true, hawk: true, splat: t < hit ? 0 : lerp(0.5, 1, lin(hit, hit + 0.1, t)), gaze: t < hit ? [0.1, 0.9] : [0.35 * Math.sin((t - hit) * 6), 0.2], noBlink: true }); }, S_('terrace'));
  fx(hit, 'dust', () => EW.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.1, 0.16)), 0.5);
  // almost no money: both pockets inside out, a big shrug
  const pk = mon - 0.3;
  shot(a2, 'in', raw(a2, (t) => orb(R, t, a2, a3, [0.4, 1.0, 0.55], [-0.25, 1.0, 3.5], 11, 0.16, { fov: 40, dof: 4 }), 'ms'), (u, t) => { RU.swathe(0.66); RU.tv(t); const k = pop(pk, t, 0.2), sh = ease(mon + 0.18, mon + 0.42, t); stand(EW, R(0.4, 0, 0.55), 0, 'idle', [[0, 'neutral'], [pk, 'worried'], [mon + 0.25, 'grin']], t, { hl: [lerp(-0.24, -0.46, k), lerp(0.94, 0.84, k) + 0.4 * sh, 0.16], hr: [lerp(0.24, 0.46, k), lerp(0.94, 0.84, k) + 0.4 * sh, 0.16], lean: 0.05 * sh * Math.sin(t * 4) }); EW.head.rotation.z += 0.12 * sh; kit(t, { pock: k, splat: 1, gaze: [0, t < mon + 0.2 ? -0.7 : 0] }); }, S_('terrace'));
  fx(pk + 0.04, 'dust', () => EW.root.localToWorld(V(0.3, 0.72, 0.3)), 0.42);
  // decided: the telly, a jumper sails across it; Eddie's face rises beside it, trowel out at the screen
  shot(a3, 'in', raw(a3, (t) => { const q = lin(a3, a4, t); return { p: R(1.5 + 0.22 * q, 2.36, 0.62 - 0.55 * q), l: R(1.86, 2.3, -1.2), fov: 44, dof: 3 }; }, 'cu'), (u, t) => { RU.swathe(0.66); RU.tv(t); }, S_('terrace'));
  const gl = Oly - 0.1;
  shot(a4, 'in', raw(a4, (t) => orb(R, t, a4, t1, [1.46, 2.0, -0.8], [0.95, 1.85, 2.2], 11, 0.1, { fov: 52, dof: 4 }), 'ms'), (u, t) => { RU.swathe(0.66); RU.tv(t); const k = ease(gl - 0.15, gl + 0.1, t), x = 0.98; stand(EW, R(x, 0.55 + 0.05 * Math.abs(Math.sin((t - gl) * 6)) * k, -0.8), 0.35, 'idle', [[0, 'surprised'], [gl, 'grin']], t, { hl: [-0.34, lerp(1.0, 1.75, k), 0.2], hr: [lerp(0.3, 0.5, k), lerp(1.0, 1.72, k), 0.12], lean: -0.06 * k }); kit(t, { trowel: true, splat: 1, gaze: [0.9, 0.45], noBlink: true }); }, S_('terrace'));
  fx(Oly + 0.05, 'sparkle', () => EW.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.3, 0.1)), 0.7); }

// ================= 2 MUM'S CAR, SIX PAIRS OF SOCKS =================
{ const t0 = TB(2), boo = wt(2, 'boots', 0.34), big = wt(2, 'big', 0.6), wear = wt(2, 'wear', 0.77), sok = wt(2, 'socks', 0.93), t1 = TB(3), b1 = boo - 0.12, b2 = wear - 0.22;
  const hd = CU.marks.headAt, Y0 = -0.13;
  shot(t0, 'lampnight', raw(t0, (t) => { const q = lin(t0, b1, t); return { p: C(lerp(0.5, 0.05, q), lerp(1.75, 1.55, q), lerp(6.2, 3.2, q)), l: C(lerp(-0.7, -0.6, q), lerp(1.45, 1.4, q), 0), fov: 46, dof: 4 }; }, 'ms'), (u, t) => { const br = Math.sin(t * 3.1); stand(EW, C(hd.x + 0.1, Y0 + 0.012 * br, hd.z), 0.1, 'hold', 'sleepy', t, { tuck: true, hl: [-0.02, 1.02, 0.1], hr: [0.1, 1.06, 0.2] }); EW.head.rotation.z = -0.34 + 0.03 * br; EW.head.position.x += 0.05; EWG.set({ t, helmet: false, glasses: true, eyes: 'big', shut: true, fog: 0 }); TROW.visible = HAWK.visible = LETT.visible = false; POCK.userData.set(0); SPL.set(0); FEET.visible = true; FEET.position.copy(C(0.36, 1.12, 0.86)); FEET.rotation.set(-0.12, 0, 0.1 * Math.sin(t * 2.2)); SK.userData.put(C(...CU.marks.skiAt.toArray()), CU.marks.skiDir, { gap: 0.16, noBoot: true }); }, S_('carPark', { xf: true, shadowHalf: 14, toneYaw: 40 }));
  fx(t0 + 0.55, 'steam', () => C(-0.45, 1.75, 0.95), 0.5);
  // borrowed boots: his foot goes in and rattles about, the boot nearly up to his chest
  const BX = C(-0.42, 0, 2.2), S1 = 1.02;
  shot(b1, 'lampnight', raw(b1, (t) => orb(C, t, b1, b2, [-0.16, 0.94, 2.1], [0.2, 1.15, 6.4], 24, 0.26, { fov: 40, dof: 4 }), 'ms'), (u, t) => { const k = ease(wt(2, 'borrowed', 0.42) - 0.15, wt(2, 'borrowed', 0.42) + 0.25, t), w = Math.sin(t * 9) * 0.1 * ease(big - 0.3, big, t); GBOOT.visible = true; GBOOT.position.copy(BX).add(V(-0.1, 0, 0.15)); GBOOT.scale.setScalar(S1); GBOOT.rotation.set(0, Math.PI - 0.3, w * 0.6); stand(EW, C(0.35, 0, 2.24), -0.2, 'sit', [[0, 'happy'], [big - 0.1, 'worried']], t, { seat: 0.53, edge: 0.2, hl: [-0.62, 1.12, 0.35], hr: [-0.12, 1.06, 0.5], lean: 0.05 }); EW.seat = CAR; kit(t, { gaze: [-0.6, -0.8] }); }, S_('carPark', { shadowHalf: 14, toneYaw: 40 }));
  // sock after sock after sock, then the boot
  const s0 = wear - 0.02, s1 = Math.min(sok + 0.02, t1 - 0.42), on = (t) => { const n = 6 * lin(s0, s1, t), i = Math.floor(n); return Math.min(6, i + ease(0, 0.8, n - i)); };
  shot(b2, 'lampnight', raw(b2, (t) => { const q = lin(b2, t1, t), dn = ease(s1 + 0.05, t1, t); return { p: C(lerp(0.0, -0.6, q), lerp(0.86, 1.0, q), lerp(4.15, 4.0, q) + 0.95 * dn), l: C(-0.76 + 0.12 * dn, 0.68 - 0.06 * dn, 2.2), fov: 40, dof: 4 }; }, 'cu'), (u, t) => { const dn = ease(s1 + 0.04, t1 - 0.06, t), n = on(t); GBOOT.visible = true; GBOOT.scale.setScalar(1); GBOOT.rotation.set(0, 0, 0); GBOOT.position.copy(C(-0.95, 0, 2.1)).add(V(lerp(0.0, 0, dn), lerp(-0.72, 0, dn), 0)); SOCK.visible = true; SOCK.position.copy(C(-0.9, lerp(0.42, 0.13, dn), 2.1)); SOCK.rotation.set(0, 0, lerp(0.05, 0.0, dn) - 0.22 * Math.sin(dn * Math.PI)); SOCK.scale.setScalar(lerp(1, 0.72, Math.min(1, dn * 2.2))); SOCK.position.x -= 0.13 * Math.sin(Math.min(1, dn * 1.15) * Math.PI); SOCK.userData.set({ on: n });  GBOOT.visible = dn > 0.01; SOCK.updateMatrixWorld(true); const tp = SOCK.localToWorld(SOCK.userData.top(Math.max(0.05, n))), up = C(-0.93, 1.95, 2.1); tp.lerp(GBOOT.position.clone().add(V(0, 0.9, 0.1)), dn); for (const i of [0, 1]) armTo(i, up.clone().add(V((i ? 0.55 : -0.6), 0.3, 0.2)), tp.clone().add(V((i ? 1 : -1) * lerp(0.12, 0.3, dn), 0, lerp(0.09, 0.14, dn)))); }, S_('carPark', { shadowHalf: 14, toneYaw: 40 }));
 }

// ================= 3 THICK GLASSES, FOG =================
const TOP = HU.marks.top, TY = TOP.y;
{ const t0 = TB(3), thk = wt(3, 'thick', 0.2), glas = wt(3, 'glasses', 0.24), gog = wt(3, 'goggles', 0.45), ste = wt(3, 'steam', 0.56), so = wt(3, 'So', 0.64), mtn = wt(3, 'mountain', 0.82), fog = wt(3, 'fog', 0.94), t1 = TB(4);
  const c1 = wt(3, 'And', 0.33) - 0.08, c2 = so - 0.06, c3 = Math.min(mtn - 0.1, t1 - 1.0), P0 = HW(4.4, TY, -95.4), hp = [4.4, TY + 1.5, -95.4];
  const face = (t, ex, hl, hr, tilt = 0) => { stand(EDDIE, P0, -Math.PI / 2 + 0.35, 'idle', ex, t, { hl, hr, k2cam: 0.94 }); EDDIE.head.rotation.z += tilt; };
  const gk = (t) => ease(thk - 0.1, glas + 0.06, t);
  shot(t0, 'ski', raw(t0, (t) => orb(HW, t, t0, c1, hp, [2.55, TY + 1.42, -94.75], 26, 0.2, { fov: 44, dof: 3 }), 'cu'), (u, t) => { HU.benchTip(0); const k = gk(t), y = lerp(1.24, 1.76, k), dn = ease(glas + 0.14, glas + 0.4, t), gr = t < thk - 0.1 ? 0.1 * Math.sin(t * 9) : 0; face(t, t < glas ? 'sceptical' : 'grin', [lerp(-0.13, -0.3, dn) + gr, lerp(y, 1.0, dn), 0.34], [lerp(0.13, 0.3, dn) + gr, lerp(y, 1.0, dn), 0.34], t < thk ? 0.09 * Math.sin(t * 6) : 0); EG.set({ t, helmet: true, glasses: true, goggles: 2, eyes: k > 0.9 ? 'big' : null, glOff: [0, lerp(-0.36, 0, k), lerp(0.1, 0, k)], glRot: 0.25 * (1 - k), gaze: [0.3 * Math.sin(t * 7), 0], noBlink: t < glas + 0.4 }); }, S_('hill', { xf: true, toneYaw: 45 }));
  fx(glas + 0.08, 'sparkle', () => EDDIE.head.getWorldPosition(V(0, 0, 0)).add(V(-0.12, 0.18, 0.2)), 0.55);
  // goggles on top; two breaths and everything goes white
  const br1 = Math.max(gog + 0.36, ste - 0.24), br2 = Math.max(br1 + 0.3, ste + 0.12), fg = (t) => 0.52 * ease(br1, br1 + 0.22, t) + 0.46 * ease(br2, br2 + 0.25, t);
  const gh = (t) => ease(gog - 0.42, gog - 0.14, t) * (1 - ease(gog + 0.12, gog + 0.36, t));
  shot(c1, 'ski', raw(c1, (t) => orb(HW, t, c1, c2, [4.4, TY + 1.5, -95.4], [2.9, TY + 1.5, -96.3], 26, 0.24, { fov: 44, dof: 3 }), 'cu'), (u, t) => { HU.benchTip(0); const k = ease(gog - 0.12, gog + 0.16, t), puff = Math.max(0, Math.sin(clamp((t - br1) / 0.24) * Math.PI)) + Math.max(0, Math.sin(clamp((t - br2) / 0.24) * Math.PI)); face(t, [[0, 'grin'], [br1 - 0.05, 'shock'], [br2 + 0.25, 'worried']], [lerp(-0.3, -0.16, gh(t)), lerp(1.0, 1.98, gh(t)), 0.32], [lerp(0.3, 0.16, gh(t)), lerp(1.0, 1.98, gh(t)), 0.32]); EDDIE.head.scale.setScalar(1 + 0.025 * puff); EG.set({ t, helmet: true, glasses: true, goggles: 2 - k, fog: fg(t), ggFog: fg(t), eyes: 'big', gaze: [0.35 * Math.sin(t * 6), 0], noBlink: true }); }, S_('hill', { toneYaw: 45 }));
  fx(br1, 'steam', () => EDDIE.head.getWorldPosition(V(0, 0, 0)).add(V(-0.25, -0.16, 0.15)), 0.62); fx(br2, 'steam', () => EDDIE.head.getWorldPosition(V(0, 0, 0)).add(V(-0.25, -0.12, -0.2)), 0.62);
  // through his eyes: the drop, dissolving to white
  const bar = HU.marks.bar;
  shot(c2, 'ski', raw(c2, (t) => { const q = lin(c2, c3, t); return { p: HW(0.35 * Math.sin(t * 2.2), bar.y + 1.15, bar.z - 0.2 + 1.5 * q), l: HW(0.35 * Math.sin(t * 2.2) + 0.6 * Math.sin(t * 1.7), bar.y - 14 - 5 * q, bar.z + 26), fov: 66, dof: 0 }; }, 'fs'), (u, t) => { HU.crowd(0.5); const w = ease(c2 + 0.3, c3 - 0.05, t); LENS.userData.set(cam, lerp(0.42, 0.95, w), t); X.scene.fog.color.set('#e8f1fb'); X.scene.fog.near = lerp(60, 1, w); X.scene.fog.far = lerp(900, 34, w); }, S_('hill', { toneYaw: 60, shadowHalf: 60, inkFade: (t) => { const w = ease(c2 + 0.3, c3 - 0.05, t); return [lerp(120, 4, w), lerp(400, 26, w)]; } }));
  // he pats about for the start bar
  shot(c3, 'ski', raw(c3, (t) => orb(HW, t, c3, t1, [0.15, bar.y + 0.62, bar.z], [1.25, bar.y + 0.6, bar.z + 2.7], 22, 0.2, { fov: 46, dof: 3 }), 'ms'), (u, t) => { const s = lin(c3, t1 - 0.25, t), gx = 0.62 + 0.2 * Math.sin(s * 9), gy = lerp(1.02, 0.7, ease(0.6, 1, s)) + 0.09 * Math.abs(Math.sin(s * 12)) * (1 - ease(0.6, 0.95, s)); SJ.jumpPose(X, EDDIE, SK, 'sit', { p: HW(0, SJ.heightAt(SJ.START_Z) + 0.02, SJ.START_Z), dir: dirW(SJ.dirAt(SJ.START_Z)), t, expr: 'worried', headTilt: 0.08 * Math.sin(t * 3), hands: [[-0.5, 1.15 + 0.1 * Math.sin(t * 5), 0.45], [gx, gy, 0.12]] }); EG.set({ t, helmet: true, glasses: true, goggles: 1, fog: 0.95, ggFog: 0.98, eyes: 'big' }); }, S_('hill', { toneYaw: 45 })); }

// ================= 4 THE LETTER, THE FINNISH WARD =================
const PT = [['#9fd0f0', '#3a2a22', 'side', 'thin'], ['#ffd27a', '#c9c9d2', 'side', 'bushy'], ['#b8e0a0', '#8a4a22', 'bob', 'thin']].map(([g, h, st, b], i) => mk('patient' + i, { seed: 701 + i * 4, bean: true, hat: 'none', hair: h, hairStyle: st, brows: b, tache: i === 1, tacheC: '#c9c9d2', smudge: false, costume: { base: g, collar: '#ffffff', buttons: '#ffffff', trousers: g, seed: 701 + i }, sleeve: g, limbC: K_shade(g), shoe: '#ffffff' }));
function K_shade(c) { return X.K.shade(c, 0.82); }
const NURSE = mk('nurse', { seed: 721, bean: true, hat: 'none', hair: '#e0a040', hairStyle: 'bun', brows: 'thin', smudge: false, costume: { base: '#4aa6e8', collar: '#ffffff', apron: '#ffffff', buttons: '#ffffff', trousers: null, seed: 721 }, sleeve: '#4aa6e8', limbC: '#3f8fcc', legC: '#f0e2d6', shoe: '#ffffff' });
{ const { nurseCap } = await import('../../prototypes/ricks-look/clinic1939.js'); nurseCap(THREE).userData.fit(NURSE); }
const LUMP = ['#ff7a6a', '#ffc62e', '#5aa8f0', '#e8543a'].map(c => X.addProp(SA.blanketLump(THREE, 1.0, c)));
{ const t0 = TB(4), slp = wt(4, 'sleeping', 0.16), bed = wt(4, 'bed', 0.28), hos = wt(4, 'hospital', 0.4), ill = wt(4, 'ill', 0.55), cant = wt(4, "can't", 0.67), hot = wt(4, 'hotel', 0.77), im = wt(4, "I'm", 0.84), oly = wt(4, 'Olympics', 0.93), t1 = TB(5);
  const say = X.TL.beats[4].words.find(w => w.speaker === 'eddie'), T5 = (say ? say.s : im) - 0.1, d1 = hos + 0.62 < ill ? ill - 0.12 : hos + 0.5, d2 = cant - 0.1; EW.setTalk(X.wordsTrack ? X.wordsTrack(X.WORDS, 'eddie') : null);
  const B = [0, 1, 2, 3].map(i => WU.marks.bed(i)), SY = WU.marks.top, bedP = (i, z = 0.62) => D(B[i].x, 0, B[i].z + z);
  const sitUp = (c, i, ex, t, o = {}) => { stand(c, bedP(i), 0, 'sit', ex, t, { seat: SY, tuck: true, hl: [-0.18, 1.02, 0.3], hr: [0.18, 1.02, 0.3], ...o }); c.seat = WARD; };
  const beds = (n = 4) => LUMP.forEach((l, i) => { l.visible = i < n; l.position.copy(D(B[i].x, SY, B[i].z + 1.36)); });
  const pats = (t, look) => PT.forEach((c, i) => { sitUp(c, i, look ? [[0, 'sceptical'], [look, i === 1 ? 'shock' : 'surprised']] : i === 1 ? 'bored' : 'sceptical', t, { lean: 0.03 * Math.sin(t * 2 + i) }); });
  const nX = B[3].x + 0.98;
  // the nurse hurries down the ward with a letter
  const d0 = Math.max(t0 + 0.9, slp - 0.12), nx = (t) => lerp(-1.1, 1.5, lin(t0 - 0.1, d0 + 0.1, t));
  shot(t0, 'in', raw(t0, (t) => { const q = lin(t0, d0, t), x = nx(t); return { p: D(x + lerp(0.75, 0.35, q), 1.55, lerp(3.35, 3.0, q)), l: D(x + 0.1, 1.28, 0.25), fov: 50, dof: 4 }; }, 'ms'), (u, t) => { beds(); pats(t); sitUp(EW, 3, 'sleepy', t); kit(t, { }); EWG.set({ t, helmet: false, glasses: true, eyes: 'big', shut: true }); const x = nx(t); stand(NURSE, D(x, 0, 0.25), 0.5, 'walk', 'grin', t, { dir: Math.PI / 2, dist: (x + 3) * 0.8, step: 0.46, hl: [-0.3, 1.05, 0.2], hr: [0.44, 1.62, 0.3] }); LETN.visible = true; LETN.scale.setScalar(0.85); LETN.position.copy(NURSE.hand('r').getWorldPosition(V(0, 0, 0))).add(V(0.04, 0.14, 0.02)); LETN.quaternion.copy(cam.quaternion); LETN.rotateZ(-0.16 + 0.08 * Math.sin(t * 9)); }, S_('finnWard', { xf: true }));
  // the end bed: he is asleep in it, in his work clothes
  const dm = Math.min(d1 - 0.9, Math.max(d0 + 0.9, wt(4, 'Finnish', 0.36) - 0.1)), asleep = (t) => { const br = Math.sin(t * 3); sitUp(EW, 3, 'sleepy', t, { hl: [-0.12, 0.98, 0.3], hr: [0.12, 0.98, 0.3] }); EW.head.rotation.z = -0.3 + 0.05 * br; EW.head.position.y -= 0.02 - 0.012 * br; kit(t); EWG.set({ t, helmet: false, glasses: true, eyes: 'big', shut: true }); };
  shot(d0, 'in', raw(d0, (t) => { const q = lin(d0, dm, t), e = 1 - (1 - Math.min(1, q * 2.6)) ** 3; return { p: D(lerp(0.9, 1.9, e) + 1.5 * q, 1.62, lerp(1.7, 1.25, e) - 0.15 * q), l: D(lerp(1.35, 3.06, e) + 0.1 * q, 1.24, -1.75), fov: 50, dof: 4 }; }, 'ms'), (u, t) => { beds(); pats(t); asleep(t); }, S_('finnWard'));
  // along the row, past the neighbours who can't stop staring at him
  shot(dm, 'in', raw(dm, (t) => { const q = lin(dm, d1, t); return { p: D(lerp(-1.0, 0.75, q), 1.62, lerp(1.75, 1.2, q)), l: D(lerp(1.15, 2.75, q), 1.2, -1.75), fov: 54, dof: 4 }; }, 'ms'), (u, t) => { beds(); pats(t); PT.forEach(c => { c.head.rotation.z -= 0.1; }); asleep(t); }, S_('finnWard'));
  fx(bed + 0.1, 'steam', () => EW.head.getWorldPosition(V(0, 0, 0)).add(V(-0.3, 0.22, 0.15)), 0.5);
  // he isn't ill: he beams, the neighbours stare
  shot(d1, 'in', raw(d1, (t) => orb(D, t, d1, d2, [2.22, 1.22, -1.75], [1.75, 1.5, 2.55], 20, 0.2, { fov: 60, dof: 4 }), 'ms'), (u, t) => { beds(); pats(t); sitUp(PT[2], 2, 'sceptical', t, { lean: -0.2 }); PT[2].root.position.x += 0.1; const k = ease(d1 + 0.1, d1 + 0.35, t); sitUp(EW, 3, [[0, 'surprised'], [ill, 'grin']], t, { hl: [-0.3, lerp(1.0, 1.35, k), 0.3], hr: [0.45 + 0.06 * Math.sin(t * 9) * k, lerp(1.0, 1.72, k), 0.15] }); kit(t, { gaze: [-0.7, 0] }); }, S_('finnWard'));
  // the letter
  shot(d2, 'in', raw(d2, (t) => orb(D, t, d2, T5, [3.56, 1.3, -1.6], [3.0, 1.42, 1.45], 12, 0.14, { fov: 50, dof: 3 }), 'ms'), (u, t) => { beds(); pats(t); const g = Math.min(hot - 0.1, d2 + 0.55), k = ease(d2, g, t), r = ease(g + 0.05, g + 0.3, t); stand(NURSE, D(nX, 0, -1.0), -0.5, 'idle', 'happy', t, { hl: [-0.46, 1.4, 0.35], hr: [0.24, 0.98, 0.2] }); sitUp(EW, 3, [[0, 'surprised'], [g, 'shock'], [hot + 0.1, 'grin']], t, { hl: [-0.16, lerp(1.0, 1.08, r), 0.42], hr: [lerp(0.2, 0.46, k) - 0.26 * r, lerp(1.0, 1.3, k) - 0.2 * r, 0.4] }); kit(t, { letter: false, gaze: t < g ? [0.8, 0] : [-0.1, -0.8], noBlink: true }); LETN.visible = true; const a = NURSE.hand('l').getWorldPosition(V(0, 0, 0)), b = EW.root.localToWorld(V(0.02, 0.98, 0.4)); LETN.scale.setScalar(0.85); LETN.position.lerpVectors(a, b, r).add(V(0, 0.1, 0.03)); LETN.quaternion.copy(cam.quaternion); LETN.rotateZ(0.1 - 0.2 * r); LETN.rotateX(-0.25); }, S_('finnWard'));
  fx(Math.min(hot - 0.1, d2 + 0.55) + 0.3, 'sparkle', () => LETN.position.clone().add(V(0.14, 0.22, 0.1)), 0.55);
  // up on the bed: "I'm going to the Olympics!"
  shot(T5, 'in', raw(T5, (t) => orb(D, t, T5, t1, [3.32, 2.02, -1.4], [2.85, 1.62, 1.35], 12, 0.14, { fov: 54, dof: 4 }), 'ms'), (u, t) => { beds(3); pats(t, T5 + 0.1); const j = Math.max(0, 1 - (t - T5) / 0.16), b = Math.abs(Math.sin((t - T5) * 6.5)) * 0.09, y = SY + 0.03 + b - 0.3 * j; stand(EW, D(B[3].x, y, B[3].z + 1.15), 0, 'cheer', 'grin', t, { hl: [-0.52, 1.92, 0.1], hr: [0.52, 1.9, 0.1], lean: 0.05 * Math.sin(t * 6.5), k2cam: 0.96 }); EW.seat = WARD; kit(t, { letter: false, noBlink: true }); LETN.visible = true; LETN.scale.setScalar(0.85); LETN.position.copy(EW.hand('r').getWorldPosition(V(0, 0, 0))).add(V(0.05, 0.12, 0.02)); LETN.quaternion.copy(cam.quaternion); LETN.rotateZ(-0.25 + 0.12 * Math.sin(t * 7)); stand(NURSE, D(nX + 0.12, 0, -0.85), -0.5, 'cheer', 'grin', t, { hl: [-0.4, 1.5, 0.2], hr: [0.4, 1.5, 0.2] }); }, S_('finnWard')); }

// ================= 5 BIRDS ON A WIRE =================
{ const t0 = TB(5), ev = wt(5, 'everyone', 0.16), bird = wt(5, 'bird', 0.44), ed = wt(5, "Eddie's", 0.52), hv = wt(5, 'heavier', 0.7), them = wt(5, 'them', 0.93), t1 = TB(6), e1 = ed - 0.1, U = [-0.05, 0.93, 1.91, 2.89], UE = 4.05;
  const tipT = hv - 0.02, q = (t) => { const k = clamp((t - tipT) / 0.22); return k <= 0 ? 0 : k < 1 ? k * k * 1.08 : 1 + 0.08 * Math.exp(-(t - tipT - 0.22) * 9) * Math.cos((t - tipT - 0.22) * 22); };
  const perch = (c, i, u, tq, ex, t, o = {}) => { const s = HU.marks.seat(u, tq); stand(c, HW(s.x - 0.02, s.y - 0.56, s.z), -Math.PI / 2, 'sit', ex, t, { seat: 0.6, ...o }); const dy = Math.max(0, TY - (s.y - 0.56)), f = 0.12 + dy - c.body.position.y; c.pose('sit', t, { seat: 0.6, ...o, fl: [-0.12, f, 0.62], fr: [0.12, f, 0.62] }); c.seat = HU.plank; };
  const birds = (t, tq, look) => JUMP.forEach((c, i) => { const hop = tq > 0 ? Math.max(0, Math.sin(clamp((t - tipT - 0.05) / 0.3) * Math.PI)) * 0.1 * (4 - i) / 4 : 0; perch(c, i, U[i], tq, look ? [[0, 'bored'], [tipT, 'shock'], [tipT + 0.55, i % 2 ? 'sceptical' : 'stern']] : i % 2 ? 'bored' : 'smug', t, { hl: [-0.14, 0.9, 0.42], hr: [0.14, 0.9, 0.42] }); c.root.position.y += hop; c.head.rotation.z += look && t > tipT ? -0.12 : 0.05 * Math.sin(t * 2.4 + i * 1.6); JG[i].set({ t, helmet: true, glasses: false, goggles: i % 2 ? 2 : 2, fog: 0 }); });
  const bz = HU.marks.bench.z;
  shot(t0, 'ski', raw(t0, (t) => { const k = lin(t0, e1, t); return { p: HW(lerp(4.2, 5.0, k), TY + lerp(1.5, 1.2, k), bz + lerp(3.4, 1.7, k)), l: HW(9.2, TY + 1.16, bz + lerp(0.75, 1.4, k)), fov: 48, dof: 4 }; }, 'ms'), (u, t) => { HU.benchTip(0); birds(t, 0, false); }, S_('hill', { xf: true, toneYaw: 40 }));
  const e2 = Math.max(tipT + 0.5, Math.min(wt(5, 'any', 0.8) - 0.08, t1 - 0.75)), benchAct = (u, t) => { const k = q(t); HU.benchTip(k); birds(t, k, true); const d = ease(tipT - 0.3, tipT, t); if (d < 1) { const s = HU.marks.seat(UE, 0); stand(EDDIE, HW(lerp(s.x - 0.75, s.x - 0.05, d), TY - 0.0, s.z), -Math.PI / 2, d > 0.3 ? 'sit' : 'idle', 'happy', t, { seat: lerp(0.8, 0.6, d), hl: [-0.42, 1.2, 0.1], hr: [0.42, 1.2, 0.1] }); EDDIE.seat = HU.plank; } else perch(EDDIE, 4, UE, k, [[0, 'happy'], [tipT, 'surprised'], [tipT + 0.45, 'grin']], t, { hl: [-0.44, 1.05 + 0.5 * Math.max(0, 1 - (t - tipT) * 2.4), 0.15], hr: [0.44, 1.05 + 0.5 * Math.max(0, 1 - (t - tipT) * 2.4), 0.15] }); EG.set({ t, helmet: true, glasses: true, goggles: 0, fog: 0.4, eyes: 'big', gaze: [t > tipT + 0.4 ? -0.8 : 0, 0] }); };
  shot(e1, 'ski', raw(e1, (t) => { const k = lin(e1, e2, t); return { p: HW(lerp(4.5, 5.2, k), TY + lerp(1.15, 0.95, k), bz + lerp(1.9, 4.5, k)), l: HW(9.2, TY + lerp(1.05, 0.95, k), bz + lerp(2.55, 3.55, k)), fov: 52, dof: 4 }; }, 'ms'), benchAct, S_('hill', { toneYaw: 40 }));
  // from his sunken end: the whole row, tipped up in the air, looks down at him
  shot(e2, 'ski', raw(e2, (t) => { const k = lin(e2, t1, t); return { p: HW(lerp(5.4, 7.0, k), TY + lerp(1.2, 1.5, k), bz + lerp(5.3, 5.75, k)), l: HW(9.0, TY + 0.98, bz + lerp(3.1, 3.35, k)), fov: 59, dof: 4 }; }, 'ms'), benchAct, S_('hill', { toneYaw: 40 }));
  fx(tipT + 0.16, 'dust', () => HW(8.9, TY + 0.15, bz + 4.9), 0.75); }

// ================= 6 AND OFF HE GOES =================
// let go -> chase down the in-run -> beside him over the lip -> he hangs in the sky. The flight ends exactly where shots_b.js picks it up:
// RIDE.air(k, 71, 1.5) with k growing 1 / 2.4 a second and touching down at 'lands' + 0.2.
{ const t0 = TB(6) - 0.06, off = wt(6, 'off', 0.09), t1 = TB(7), la = wt(7, 'lands', 0.05) + 0.2, Z0 = SJ.START_Z, room = t1 - t0, f0 = Math.max(off - 0.02, t0 + 0.32), h0 = t1 - Math.max(0.5, 0.42 * room), f1 = lerp(f0, h0, 0.54), lip = h0 - 0.2;
  const kAir = (t) => Math.max(0, 1 + (t - la) / 2.4), kh = kAir(h0), fly1 = (t) => (t - lip) * 0.62;
  const z1 = (t) => { const s = lin(f0, f1, t); return Z0 + 2 + 38 * (0.45 * s + 0.55 * s * s); }, z2 = (t) => lerp(-24, 0, lin(f1, lip, t)), gear = (t, o = {}) => EG.set({ t, helmet: true, glasses: true, goggles: 0, fog: 0.6, eyes: 'big', gaze: [0, -0.3], noBlink: true, ...o });
  const ride = (z, t, ph = 'crouch', o = {}) => { SJ.jumpPose(X, EDDIE, SK, ph, { ...RIDE.inrun(Math.min(z, 0)), t, expr: 'shock', ...o }); gear(t); };
  const bar = HU.marks.bar;
  shot(t0, 'ski', raw(t0, (t) => { const k = lin(t0, f0, t); return { p: HW(1.6 - 0.5 * k, bar.y + 0.3 - 0.3 * k, bar.z + 3.2), l: HW(0, bar.y + 0.42 - 0.35 * k * k, bar.z + 0.6 * k * k), fov: 50, dof: 3 }; }, 'ms'), (u, t) => { const k = ease(off - 0.2, f0, t); ride(Z0 + 0.9 * k * k, t, 'sit', { hands: [[lerp(-0.42, -0.55, k), lerp(0.72, 1.5, k), 0.1], [lerp(0.42, 0.55, k), lerp(0.72, 1.55, k), 0.1]], expr: 'worried' }); }, S_('hill', { toneYaw: 45 }));
  shot(f0, 'ski', raw(f0, (t) => { const z = z1(t), k = lin(f0, f1, t); return { p: HW(lerp(0.3, 1.1, k), SJ.heightAt(z - lerp(2.9, 4.1, k)) + lerp(1.3, 1.75, k), z - lerp(2.9, 4.1, k)), l: HW(0, SJ.heightAt(z + 5) + 0.7, z + 5), fov: lerp(58, 68, k), dof: 0 }; }, 'fs'), (u, t) => { HU.crowd(0.8); ride(z1(t), t); SPRAY.userData.set(t, (q) => RIDE.inrun(z1(q)).p, { from: f0, amt: 0.6, h: 0.4, wide: 0.9, life: 0.35 }); }, S_('hill', { toneYaw: 60, shadowHalf: 60 }));
  // beside him: crouched, crouched, then the edge runs out
  shot(f1, 'ski', raw(f1, (t) => { const a = t > lip, f = a ? RIDE.air(fly1(t), 71, 1.5) : null, w = a ? f.p : RIDE.inrun(z2(t)).p, k = lin(f1, h0, t); return { p: V(w.x + lerp(1.7, 2.3, k), w.y + lerp(1.5, 0.5, k), w.z + lerp(3.9, 3.0, k)), l: V(w.x, w.y + lerp(0.75, 1.15, k), w.z), fov: 56, dof: 0 }; }, 'fs'), (u, t) => { HU.crowd(0.9); if (t <= lip) { const k = lin(lip - 0.13, lip, t); ride(z2(t), t, k > 0 ? 'takeoff' : 'crouch', { k }); } else { SJ.jumpPose(X, EDDIE, SK, 'fly', { ...RIDE.air(fly1(t), 71, 1.5), t, wind: ease(lip, h0, t), windPh: 0.4 - h0 * 10.5, wob: 0.4, lean: 0.6, expr: 'shock' }); gear(t); } SPRAY.userData.set(t, (q) => RIDE.inrun(Math.min(0, z2(q))).p, { from: f1 - 0.4, to: lip, amt: 0.6, h: 0.4, wide: 0.9, life: 0.35 }); }, S_('hill', { toneYaw: 60, shadowHalf: 60 }));
  // hanging in the sky: from right under his skis, swinging round and out to the side B's landing opens on
  shot(h0, 'ski', raw(h0, (t) => { const f = RIDE.air(kAir(t), 71, 1.5), q = lin(h0, t1, t), az = lerp(-6, 62, q) * Math.PI / 180, R = lerp(2.5, 3.2, q), L = f.p.clone().add(V(0, lerp(0.75, 0.95, q), 0.1)); return { p: L.clone().add(V(Math.sin(az) * R, lerp(-1.55, -0.75, q), Math.cos(az) * R)), l: L, fov: 60, dof: 0, roll: lerp(0.05, -0.06, q) }; }, 'fs'), (u, t) => { HU.crowd(1); SJ.jumpPose(X, EDDIE, SK, 'fly', { ...RIDE.air(kAir(t), 71, 1.5), t, wind: 1, windPh: 0.4 - h0 * 10.5, wob: 0.75, lean: 0.6, expr: [[0, 'shock'], [h0 + 0.5, 'grin']] }); gear(t); }, S_('hill', { sunYaw: 1, toneYaw: 60, shadowHalf: 60 })); }
}
