// Ep 027 shots, beats 0-3 (0 to 17.19 s). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order.
export function build(X) {
const { THREE, scene, cam, DUR, TL, WORDS, V, clamp, lerp, ease, WT, TB, D2R, RY, K, CAM, GR, BST, makeSticky, at, SETS, GD, SR, GM, AT, AN, ST, M_, wp, mk, mki,
  DOG, MAC1, MAC2, BEASTS, beast, leap, biteOn, SAW, SHEET, BANDAGE, std, UNI, KING, KINGB, ASPA, STEW, SERV, DOCS, OLGA, KID, VENIZ, CONST, CROWD, SOLD, CHURCH, CAST,
  frame, place, walkTo, S, shot, HEADUP, hold, fromCam, B2, FX, fx, yawTo, headOf, shinOf } = X;
const FIGHT = mk(GD, 'fight'), PSTART = M_(GD, 'path').start, PEND = M_(GD, 'path').end, PS = wp(GD, PSTART), PE_ = wp(GD, PEND), PERCH = mk(GD, 'perch'), PTOP = mk(GD, 'perchTop');
// the fight spot: dog at +x, monkey 1 at -x, the king steps in from +z
const DOGP = FIGHT.clone().add(V(0.9, 0, 0)), MAC1P = FIGHT.clone().add(V(-0.7, 0, 0)), KINGP = FIGHT.clone().add(V(0.5, 0, 1.3)), M2FROM = FIGHT.clone().add(V(-3.2, 2.2, -2.2));

// ---- 1 HOOK (0-3.3): the strangest moment: the king pulls his dog off one monkey while a second monkey clings to his leg
{ const t0 = 0, Tm = WT(0, 'monkey');
shot(t0, 'day', hold(t0, { tg: KINGP.clone().add(V(-0.3, 1.25, 0)), w: 2.4, yaw: -30, elev: 8, fov: 40 }, [{ T: Tm - 0.05, f: 14, tg: KINGP.clone().add(V(-0.1, 1.3, 0)), w: 1.7, yaw: -40, elev: 6 }], { push: 0.002, type: 'ms' }),
  (u, t) => { place(KING, KINGP, RY(-70), 'grab', t < Tm ? 'shock' : 'pain', t);
    beast(DOG, DOGP, RY(-90), 'fight', t); beast(MAC1, MAC1P, RY(90), 'threat', t);
    const k = ease(0.2, 1.1, t); if (k < 1) leap(MAC2, M2FROM, KINGP.clone().add(V(-0.25, 0.25, 0)), k, t); else biteOn(MAC2, KING, t, -1); },
  { place: 'garden', sunYaw: 50, focusOn: KING, dofType: 'ms', noFit: true });
  fx(1.1, 'impact', shinOf(KING), 0.9); fx(0.5, 'dust', () => DOGP.clone().add(V(0, 0.2, 0)), 1.0); fx(Tm, 'flash', headOf(KING), 0.8); S.at(-1).kicks = [[1.1, 0.6]]; }

// ---- 2 ATHENS, 1920: the young king and his secret wife come down the palace steps; servants bow
{ const t0 = TB(1), Tw = WT(1, 'secret'), A = wp(GD, V(-0.2, 0, -22)), B = wp(GD, V(-0.2, 0, -16.5));
shot(t0, 'day', hold(t0, fromCam(GD, GD.userData.cams.palace, 40, 0.8), [{ T: Tw - 0.05, f: 24, tg: B.clone().add(V(0.5, 1.2, 0)), w: 2.8, yaw: -6, elev: 3 }], { push: 0.0016, type: 'ws' }),
  (u, t) => { const k = ease(t0, Tw + 0.3, t); walkTo(KING, A, B, k, 0, 0.98, 0, 'idle', 'happy', t, { ry0: 0 }); walkTo(ASPA, A.clone().add(V(1.0, 0, 0)), B.clone().add(V(1.0, 0, 0)), k, 0, 0.98, RY(-15), 'idle', 'happy', t, { ry0: 0 });
    SERV.forEach((c, i) => place(c, mki(GD, 'servants', i), M_(GD, 'servantFace')[i], t > Tw ? 'head' : 'attention', t > Tw ? 'surprised' : 'neutral', t + i)); },
  { place: 'garden', sunYaw: 40, focusOn: KING, xf: true, noFit: true, dofSeq: [[0, 'ws'], [Tw, 'ms']] }); }

// ---- 3 TATOI: the king walks the path with Fritz; the dog spots the monkey and goes for it on 'fight'
{ const t0 = TB(2), Tf = WT(2, 'fight'), Td = WT(2, 'shepherd');
shot(t0, 'day', hold(t0, fromCam(GD, GD.userData.cams.path, 40, 1.0), [{ T: Td, f: 26, tg: PS.clone().lerp(PE_, 0.55).add(V(0, 0.6, 0)), w: 2.4, yaw: 35, elev: 4 }, { T: Tf - 0.1, f: 20, ...fromCam(GD, GD.userData.cams.fight, 40, 1.0) }], { push: 0.0016, type: 'ws' }),
  (u, t) => { const k = ease(t0, Tf, t), kp = PS.clone().lerp(PE_, k * 0.9); walkTo(KING, PS, PE_, k * 0.9, 0, 1, yawTo(PS, PE_), 'idle', t < Tf ? 'happy' : 'shock', t);
    if (t < Tf - 0.3) beast(DOG, kp.clone().add(V(0.9, 0, 0.4)), yawTo(PS, PE_), 'walk', t, { speed: 0.8 });
    else { const kk = ease(Tf - 0.3, Tf + 0.4, t); beast(DOG, kp.clone().add(V(0.9, 0, 0.4)).lerp(DOGP, kk), yawTo(kp, MAC1P), kk < 1 ? 'trot' : 'fight', t, { speed: 1.8 }); }
    beast(MAC1, MAC1P, RY(90), t < Tf - 0.4 ? 'sit' : 'threat', t); },
  { place: 'garden', sunYaw: 45, focusOn: KING, xf: true, dofSeq: [[0, 'ws'], [Td, 'ms']] });
  fx(Tf + 0.2, 'dust', () => DOGP.clone().add(V(0, 0.2, 0)), 1.1); }

// ---- 4 THE BITE: he dives in, grabs the dog; the second monkey leaps from the vines and bites on 'teeth'
{ const t0 = TB(3), Tsec = WT(3, 'second'), Tt = WT(3, 'teeth'), Tl = WT(3, 'leg'), K0 = KINGP.clone().add(V(1.4, 0, 2.2));
shot(t0, 'day', hold(t0, fromCam(GD, GD.userData.cams.fight, 40, 1.05), [{ T: Tsec - 0.1, f: 20, tg: KINGP.clone().add(V(-0.3, 0.8, 0)), w: 2.2, yaw: -24, elev: 5 }, { T: Tt - 0.05, f: 12, tg: KINGP.clone().add(V(-0.1, 0.4, 0)), w: 1.1, yaw: -40, elev: 3 }, { T: Tl + 0.25, f: 22, tg: KINGP.clone().add(V(0, 1.2, 0)), w: 2.0, yaw: -30, elev: 3 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const kd = ease(t0, t0 + 0.9, t); if (kd < 1) walkTo(KING, K0, KINGP, kd, 0, 1, yawTo(K0, KINGP), 'run', 'angry', t); else place(KING, KINGP, RY(-70), 'grab', t < Tt ? 'angry' : 'pain', t);
    beast(DOG, DOGP, RY(-90), 'fight', t); beast(MAC1, MAC1P, RY(90), 'threat', t);
    const kl = ease(Tsec - 0.2, Tt, t); if (t < Tsec - 0.2) beast(MAC2, PTOP, yawTo(PTOP, KINGP), 'threat', t); else if (kl < 1) leap(MAC2, PTOP, KINGP.clone().add(V(-0.25, 0.25, 0)), kl, t); else biteOn(MAC2, KING, t, -1);
    place(STEW, mk(GD, 'steward'), yawTo(mk(GD, 'steward'), KINGP), t > Tt ? 'head' : 'point', t > Tt ? 'shock' : 'worried', t); },
  { place: 'garden', sunYaw: 55, focusOn: KING, dofSeq: [[0, 'ws'], [Tsec, 'ms'], [Tt, 'cu'], [Tl + 0.25, 'ms']], xf: false });
  fx(Tt + 0.02, 'impact', shinOf(KING), 1.1); fx(Tt + 0.05, 'flash', shinOf(KING), 0.7); fx(t0 + 0.6, 'dust', () => KINGP.clone().add(V(0, 0.15, 0)), 1.0); fx(Tsec, 'dust', () => PTOP.clone(), 0.8); S.at(-1).kicks = [[Tt, 1.0]]; }
}
