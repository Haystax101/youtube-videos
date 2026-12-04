// Ep 027 shots, beats 8-13 (33.31 s to the end). Owner: agent C. build(X) pushes this part's shots with X.shot() in time order.
export function build(X) {
const { THREE, scene, cam, DUR, TL, WORDS, V, clamp, lerp, ease, WT, TB, D2R, RY, K, CAM, GR, BST, makeSticky, at, SETS, GD, SR, GM, AT, AN, ST, M_, wp, mk, mki,
  DOG, MAC1, MAC2, BEASTS, beast, leap, biteOn, SAW, SHEET, BANDAGE, std, UNI, KING, KINGB, ASPA, STEW, SERV, DOCS, OLGA, KID, VENIZ, CONST, CROWD, SOLD, CHURCH, CAST,
  frame, place, walkTo, S, shot, HEADUP, hold, fromCam, B2, FX, fx, yawTo, headOf, shinOf } = X;
const FIGHT = mk(GD, 'fight'), PSTART = M_(GD, 'path').start, PEND = M_(GD, 'path').end, PS = wp(GD, PSTART), PE_ = wp(GD, PEND), PERCH = mk(GD, 'perch'), PTOP = mk(GD, 'perchTop');
// ---- 9 YOU SEE: the bite cut-away: germs pour in, multiply and stream along the blood vessel
{ const t0 = TB(8), Tg = WT(8, 'germs'), Tb = WT(8, 'blood'), Ta = WT(8, 'antibiotics');
shot(t0, 'day', hold(t0, fromCam(GM, GM.userData.cams.wide, 40, 1.0), [{ T: Tg - 0.05, f: 20, ...fromCam(GM, GM.userData.cams.bite, 40, 1.0) }, { T: Tb - 0.1, f: 26, ...fromCam(GM, GM.userData.cams.wide, 40, 0.9) }], { push: 0.0016, type: 'insert' }),
  (u, t) => { GM.userData.update(t, { k: ease(t0, Ta + 0.3, t) }); },
  { place: 'germ', xf: true, dofType: 'insert', noFit: true });
  fx(Ta, 'impact', () => mk(GM, 'vessel').add(V(0, 0.2, 0.5)), 0.8); }

// ---- 10 THE ANALOGY: a kid on the garden bench with a cut finger that turns red and hot; blowing on it doesn't help
{ const t0 = TB(9), Tr = WT(9, 'red'), Tc = WT(9, 'cool'), BP = mk(GD, 'bench');
shot(t0, 'day', hold(t0, { tg: BP.clone().add(V(0, 1.05, 0)), w: 2.1, yaw: (M_(GD, 'benchYaw') / D2R) + 15, elev: 3, fov: 40 }, [{ T: Tr - 0.05, f: 14, wMul: 0.72 }], { push: 0.002, type: 'ms' }),
  (u, t) => { place(KID, BP, M_(GD, 'benchYaw'), 'sit', t > Tc ? 'pain' : (t > Tr ? 'worried' : 'sceptical'), t, { seat: 0.45 }); },
  { place: 'garden', sunYaw: 40, focusOn: KID, xf: true, dofType: 'ms' });
  fx(Tr, 'glow', () => KID.root.localToWorld(V(0.18, 0.95, 0.25)), 0.7); fx(Tr + 0.4, 'glow', () => KID.root.localToWorld(V(0.18, 0.95, 0.25)), 0.9); fx(Tc, 'steam', () => KID.root.localToWorld(V(0.18, 1.05, 0.25)), 0.6); }

// ---- 11 NOVEMBER 1920: the vote; the prime minister slumps on 'loses'; the old king waves from a balcony on 'home'
{ const CONSTYAW = 70; const t0 = TB(10), Tv = WT(10, 'votes'), Tl = WT(10, 'loses'), Th = WT(10, 'exiled'), cr = M_(AT, 'crowd'), cf = M_(AT, 'crowdFace');
shot(t0, 'day', hold(t0, fromCam(AT, AT.userData.cams.table, 40, 1.4), [{ T: Tl - 0.05, f: 16, tg: mk(AT, 'table').add(V(0, 1.5, 0)), w: 2.2, yaw: 8, elev: 2 }, { T: Th - 0.1, f: 30, ...fromCam(AT, AT.userData.cams.wide, 40, 1.0) }], { push: 0.0016, type: 'ws' }),
  (u, t) => { place(VENIZ, mk(AT, 'table').add(V(0, 0, -0.9)), 0, t > Tl ? 'slump' : 'hips', t > Tl ? 'sad' : 'smug', t);
    if (t > Th - 0.2) place(CONST, wp(AT, cr[0]), RY(fromCam(AT, AT.userData.cams.wide).yaw), t > Th + 0.3 ? 'wave' : 'attention', 'grin', t);
    CROWD.forEach((c, i) => { if (!cr[i + 2]) return; place(c, wp(AT, cr[i + 2]), cf[i + 2] ?? 0, t > Th + 0.3 ? (i % 2 ? 'cheer' : 'wave') : (i % 3 ? 'idle' : 'point'), t > Th ? 'grin' : (t > Tl ? 'surprised' : 'neutral'), t + i * 0.37, { calm: true }); }); },
  { place: 'athens', sunYaw: 40, focusOn: VENIZ, xf: true, dofSeq: [[0, 'ws'], [Tl, 'ms'], [Th, 'ws']] });
  fx(Tv, 'impact', () => mk(AT, 'ballot').add(V(0, 0.4, 0)), 0.6); fx(Th + 0.4, 'sparkle', () => mk(AT, 'balcony').add(V(0, 2.2, 0)), 1.0); }

// ---- 12 1922: the retreat along a dusty Anatolian road, smoke over the burning fields; impact on 'crushed'
{ const t0 = TB(11), Tc = WT(11, 'crushed'), rd = M_(AT === null ? AN : AN, 'road');
shot(t0, 'dust', hold(t0, fromCam(AN, AN.userData.cams.road, 40, 1.0), [{ T: Tc - 0.1, f: 30, ...fromCam(AN, AN.userData.cams.wide, 40, 1.0) }], { push: 0.0014, type: 'ws' }),
  (u, t) => { SOLD.forEach((c, i) => { const a = wp(AN, rd[Math.min(rd.length - 1, i + 1)]), b = wp(AN, rd[Math.min(rd.length - 1, i + 3)]); walkTo(c, a.clone().add(V((i % 2 - 0.5) * 1.2, 0, 0)), b.clone().add(V((i % 2 - 0.5) * 1.2, 0, 0)), ease(t0, DUR, t), 0, 1, yawTo(a, b), 'idle', i % 2 ? 'worried' : 'sad', t + i); }); },
  { place: 'anatolia', sunYaw: 40, xf: true, dofType: 'ws', noFit: true, smoke: true });
  fx(Tc, 'impact', () => mk(AN, 'gun').add(V(0, 1, 0)), 1.6); fx(Tc + 0.05, 'smoke', () => mk(AN, 'gun').add(V(0, 0.6, 0)), 1.6); S.at(-1).kicks = [[Tc, 0.9]]; }

// ---- 13 THE PAYOFF: Churchill at his desk; glide down to the page on 'quarter'
{ const t0 = TB(12), Tq = WT(12, 'quarter'), Tm = WT(12, "monkey's");
shot(t0, 'in', hold(t0, fromCam(ST, ST.userData.cams.desk, 40, 1.15), [{ T: Tq - 0.1, f: 26, ...fromCam(ST, ST.userData.cams.page, 40, 1.0) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { place(CHURCH, mk(ST, 'desk'), 0, 'sit', t > Tq ? 'smug' : 'focus', t, { seat: 0.48 }); },
  { place: 'study', focusOn: CHURCH, xf: true, dofSeq: [[0, 'ms'], [Tq, 'insert']] });
// ---- 14 on "monkey's bite": back to the garden, the monkey bares its teeth at the camera; it holds through the CTA
shot(Tm - 0.1, 'day', hold(Tm - 0.1, { tg: PTOP.clone().add(V(0, 0.45, 0)), w: 1.05, yaw: 14, elev: 2, fov: 40 }, [{ T: Tm + 0.5, f: 10, wMul: 0.8 }], { push: 0.0022, type: 'cu' }),
  (u, t) => { beast(MAC2, PTOP, RY(14), t < WT(13, 'Comment') ? 'threat' : 'sit', t, { look: RY(0) }); },
  { place: 'garden', sunYaw: 40, xf: true, dofType: 'cu', noFit: true });
  fx(Tm + 0.35, 'impact', () => PTOP.clone().add(V(0, 0.5, 0.3)), 0.8); S.at(-1).kicks = [[Tm + 0.35, 0.5]]; }
}
