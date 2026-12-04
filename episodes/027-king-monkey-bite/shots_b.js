// Ep 027 shots, beats 4-7 (17.19 to 33.31 s). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
export function build(X) {
const { THREE, scene, cam, DUR, TL, WORDS, V, clamp, lerp, ease, WT, TB, D2R, RY, K, CAM, GR, BST, makeSticky, at, SETS, GD, SR, GM, AT, AN, ST, M_, wp, mk, mki,
  DOG, MAC1, MAC2, BEASTS, beast, leap, biteOn, SAW, SHEET, BANDAGE, std, UNI, KING, KINGB, ASPA, STEW, SERV, DOCS, OLGA, KID, VENIZ, CONST, CROWD, SOLD, CHURCH, CAST,
  frame, place, walkTo, S, shot, HEADUP, hold, fromCam, B2, FX, fx, yawTo, headOf, shinOf } = X;
const FIGHT = mk(GD, 'fight'), PSTART = M_(GD, 'path').start, PEND = M_(GD, 'path').end, PS = wp(GD, PSTART), PE_ = wp(GD, PEND), PERCH = mk(GD, 'perch'), PTOP = mk(GD, 'perchTop');
// ---- sickroom staging: the king sits up in bed against the pillows, legs under the sheet
const BED = mk(SR, 'bed'), BEDHEAD = mk(SR, 'bedHead'), BYAW = M_(SR, 'bedYaw') + Math.PI;   // he faces down the bed (+z local)
function inBed(t, expr, o = {}) { const hip = BEDHEAD.clone().lerp(BED, 0.55).setY(BED.y - 0.05); place(KINGB, hip, BYAW, 'sit', expr, t, { seat: 0.45, still: !!o.still, ...o });
  KINGB.root.position.y = BED.y - 0.45; KINGB.root.rotateX(-(o.lean ?? 0.18)); KINGB.root.updateMatrixWorld(true);
  SHEET.visible = false; SHEET.position.copy(BED).add(V(0, 0.02, 0)); SHEET.position.addScaledVector(V(Math.sin(BYAW), 0, Math.cos(BYAW)), 0.35); SHEET.rotation.set(0, BYAW, 0); }
const DOCP = (i) => mki(SR, 'doctors', i), DOCF = (i) => M_(SR, 'doctorFace')[i];

// ---- 5 DAY 1: doctors wash and bandage the leg; the king smiles it off on 'nothing'
{ const t0 = TB(4), Tw = WT(4, 'wash'), Tn = WT(4, 'nothing');
shot(t0, 'in', hold(t0, fromCam(SR, SR.userData.cams.wide, 40, 1.0), [{ T: Tw - 0.05, f: 26, ...fromCam(SR, SR.userData.cams.wide, 40, 0.62) }], { push: 0.0018, type: 'ws' }),
  (u, t) => { inBed(t, t > Tn - 0.3 ? 'happy' : 'neutral'); place(DOCS[0], DOCP(0), DOCF(0), t > Tw ? 'hold' : 'idle', 'focus', t); place(DOCS[2], DOCP(1).add(V(-0.5, 0, 0.5)), DOCF(1), 'hold', 'kind', t); place(DOCS[1], DOCP(2), DOCF(2), 'hips', 'neutral', t);
    BANDAGE.visible = t > WT(4, 'bandage'); BANDAGE.position.copy(BED).add(V(0, 0.2, 0)).addScaledVector(V(Math.sin(BYAW), 0, Math.cos(BYAW)), 0.7); BANDAGE.rotation.set(Math.PI / 2, BYAW, 0); },
  { place: 'sick', focusOn: KINGB, xf: true, dofSeq: [[0, 'ws'], [Tw, 'ms']] });
  fx(Tw + 0.1, 'splash', () => mk(SR, 'table').add(V(0, 0.15, 0)), 0.6); fx(Tn, 'sparkle', headOf(KINGB), 0.7); }

// ---- 6 WEEK 2: fever; a surgeon lifts a saw on 'cutting', the others shake their heads on 'dares'
{ const t0 = TB(5), Tc = WT(5, 'cutting'), Td = WT(5, 'dares');
shot(t0, 'in', hold(t0, { tg: BEDHEAD.clone().add(V(0, 0.55, 0.3)), w: 2.0, yaw: -28, elev: 2, fov: 40, roll: 6 }, [{ T: Tc - 0.1, f: 26, ...fromCam(SR, SR.userData.cams.bed, 40, 1.15), roll: 0 }], { push: 0.0022, type: 'ms' }),
  (u, t) => { inBed(t, 'pain', { lean: 0.42 }); place(DOCS[0], DOCP(0), DOCF(0), t > Tc ? 'raise' : 'chin', t > Td ? 'worried' : 'focus', t); place(DOCS[1], DOCP(2), DOCF(2), t > Td ? 'head' : 'hips', 'worried', t); place(DOCS[2], DOCP(1).add(V(-0.5, 0, 0.5)), DOCF(1), t > Td ? 'shrug' : 'clutch', 'sad', t);
    SAW.visible = t > Tc - 0.2; const h = DOCS[0].root.localToWorld(V(0.42, 1.12, 0.25)); SAW.position.copy(h); SAW.rotation.set(-0.9, DOCF(0), 0); },
  { place: 'sick', focusOn: KINGB, xf: true, expMul: 0.85, dofSeq: [[0, 'ms'], [Tc, 'ws']] });
  for (let T = t0 + 0.3; T < TB(6) - 0.2; T += 1.1) fx(T, 'steam', () => headOf(KINGB)().add(V(0, 0.45, 0)), 0.7); fx(Tc, 'glow', () => SAW.position.clone(), 0.6); }

// ---- 7 DAY 23: night; his grandmother comes through the door on 'grandmother'; the bed is still
{ const t0 = TB(6), Tg = WT(6, 'grandmother'), Td = WT(6, 'dies'), D0 = mk(SR, 'door'), D1 = D0.clone().lerp(BED, 0.35).setY(D0.y);
shot(t0, 'in', hold(t0, fromCam(SR, SR.userData.cams.door, 40, 1.1), [{ T: Td - 0.2, f: 30, ...fromCam(SR, SR.userData.cams.wide, 40, 1.05) }], { push: 0.0014, type: 'ws' }),
  (u, t) => { inBed(t, t > Td ? 'sleepy' : 'sad', { lean: 0.5, still: t > Td }); const k = ease(Tg - 0.4, Td, t); if (t > Tg - 0.4) walkTo(OLGA, D0, D1, k, 0, 1, yawTo(D0, BED), 'idle', t > Td ? 'sad' : 'worried', t, { pose1: t > Td ? 'clutch' : 'idle' });
    place(DOCS[0], DOCP(0), DOCF(0), 'slump', 'sad', t); place(DOCS[2], DOCP(1).add(V(-0.5, 0, 0.5)), DOCF(1), 'clutch', 'sad', t); },
  { place: 'sick', xf: true, expMul: 0.62, dofType: 'ws' }); }

// ---- 8 THE MYSTERY: back in the garden, the monkey sits on its perch eating grapes as if nothing happened
{ const t0 = TB(7);
shot(t0, 'day', hold(t0, { tg: PTOP.clone().add(V(0, 0.5, 0)), w: 1.3, yaw: 20, elev: 2, fov: 40, roll: -6 }, [{ T: WT(7, 'king') - 0.1, f: 14, wMul: 0.75 }], { push: 0.0024, type: 'ms' }),
  (u, t) => { beast(MAC2, PTOP, RY(15), 'sit', t, { look: RY(25) }); },
  { place: 'garden', sunYaw: 40, xf: true, dofType: 'ms', noFit: true }); }
}
