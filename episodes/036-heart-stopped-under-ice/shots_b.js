// Ep 036 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB), every value a pure function of t.
// [7]  B1  the rescue helicopter cabin: her friend pumps her chest (CPR), the other friend at her head, fjord sliding past
//      B2  outside: the red-and-white Sea King flies low over the fjord, rotor turning, snowy peaks
//      B3  her pale face on the stretcher; a big thermometer beside her drops to 13.7 °C
// [8]  B4a the operating theatre: a ring of doctors and nurses round her, the bypass machine and its red tubes
//      B4b under the wall clock (spinning through the hours) one shift walks out and the next walks in
// [9]  B5  a doctor stares at the flat monitor; on "again" the line jumps into a heartbeat (BEEP), the team cheers
// [10] B6  the cold tank: icy water rises round a warm brain, which turns icy blue; the heart icon beside it stops
//      B7  the brain sleeps calmly (snowflake) while the OXYGEN NEEDED meter drops almost to empty
// [11] B8  the kitchen: a cook opens the frosty fridge (fresh food), while the plate left out goes green and stinks
// [12] B9  (xf) ICU: she opens her eyes, only her eyes move; her friend at the bedside
//      B10 she walks with a walking frame, a physio holding her arm, smiling
// [13] B11 (xf) the radiology room: in a white coat she studies an X-ray on the light box, turns and smiles
//      B12 he walks in with two coffees, hands her one, they share a smile (a heart pops)
// [14] B13 (xf) back on the sunny slope in ski gear, grinning at the lens, a shrug. Held to the end.
// Reusable sets / props: prototypes/ricks-look/tromso1999.js. Agent A's cast and slope (X.P036) are used when present;
// stand-ins otherwise (switches automatically).
import * as TR from '../../prototypes/ricks-look/tromso1999.js';
import * as HO from '../../prototypes/ricks-look/hospital.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, hold, fx, frame, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = X.P036 || null;
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const setUpd = (G, t, s, q) => { if (G.userData.update) G.userData.update(t, s, q); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const yawOf = (v) => Math.atan2(v.x, v.z);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

// ---------------- cast ----------------
// SHE / HIM / FRIEND: agent A's (X.P036) when registered, else stand-ins (one SHE per look)
const SHE_A = PA?.SHE || null;
const SHE_L = SHE_A ? null : { ski: add(TR.sheSpec('ski')), coat: add(TR.sheSpec('coat')), gown: add(TR.sheSpec('gown')) };
const sheFig = (look) => SHE_A || SHE_L[look];
const dressSHE = (t, look) => { if (PA?.dressSHE) PA.dressSHE(t, look); };
const HIM = PA?.HIM || add(TR.himSpec('ski'));
const FRIEND = PA?.FRIEND || add(TR.friendSpec());
const DOC = [0, 1, 2, 3, 4, 5, 6, 7].map(i => add(TR.doctorSpec(i)));
const LEAD = add(TR.doctorSpec(8, { mask: false }));
const NUR = [0, 1].map(i => add(TR.nurseSpec(i)));
const PHYSIO = add(TR.physioSpec());
const COOK = add(TR.cookSpec());
const SHARED = [...(SHE_A ? [SHE_A] : Object.values(SHE_L)), HIM, FRIEND];

// ---------------- sets ----------------
const CAB = X.addSet('b_cabin', TR.heliCabin(THREE, {}));
const FLY = X.addSet('b_fly', TR.heliFlight(THREE, {}));
const OR = X.addSet('b_or', TR.theatre99(THREE, {}));
const BR = X.addSet('b_brain', TR.brainStage(THREE, {}));
const KIT = X.addSet('b_kitchen', TR.kitchen(THREE, {}));
const WARD = X.addSet('b_ward', HO.ward(THREE, {}));
const RAD = X.addSet('b_rad', TR.radiology(THREE, {}));
let SLOPE = PA?.sets?.slope || null;
if (!SLOPE) SLOPE = X.addSet('b_slope0', TR.slopeStandIn(THREE, {}));
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const SLOPE_N = nameOf(SLOPE);
const at = (G) => (x, y, z) => wp(G, V(x, y, z));
const Pc = at(CAB), Pf = at(FLY), Po = at(OR), Pb = at(BR), Pk = at(KIT), Pw = at(WARD), Pr = at(RAD);
const mkw = (G, n) => wp(G, G.userData.marks[n]);

// ---------------- props ----------------
const THERMO = P_(TR.thermometer(THREE));
const FOIL = P_(TR.foilBlanket(THREE, { w: 0.7, d: 0.55 }));
const FRAME_W = P_(TR.walkFrame(THREE));
const CUPS = [P_(TR.coffee(THREE)), P_(TR.coffee(THREE))];
const HEART = X.addProp(TR.heartPop(THREE));
const PLATE = P_(TR.foodPlate(THREE));
const PEN = P_((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), new THREE.MeshStandardMaterial({ color: '#2a6ad8', roughness: 0.4 })); g.add(m); return g; })());

// ---------------- helpers ----------------
const kneel = (c, p, ry, expr, t, o = {}) => place(c, p, ry, 'kneel', expr, t, { still: true, k2cam: o.k2cam ?? 0.35, ...o });
const sheSay = (t) => 0;

// ===================================================================================================================
// [7] "Her friends pump her chest all the way to hospital in a helicopter. Her body is thirteen point seven degrees."
const CH = mkw(CAB, 'stretcher'), CSEAT = CAB.userData.marks.seat;
const RY_HEAD_W = Math.PI / 2;   // lying with the head toward -x
const pump = (t, T0) => t < T0 ? 0 : Math.pow(Math.abs(Math.sin((t - T0) * Math.PI * 1.75)), 1.5);
// pose twice: once to find the leaned body frame, then with the hands on world targets (hand z is squashed by FZ)
const toHand = (c, w) => { const l = c.body.worldToLocal(w.clone()); return [l.x / 0.8, l.y, l.z / 0.55]; };
const reach = (c, p, ry, pose, expr, t, o, lean, L, R) => { place(c, p, ry, pose, expr, t, o); c.body.rotation.x += lean; c.root.updateMatrixWorld(true);
  const hl = toHand(c, L), hr = toHand(c, R); place(c, p, ry, pose, expr, t, { ...o, hl, hr }); c.body.rotation.x += lean; c.root.updateMatrixWorld(true); };
const cprAt = (t, T0, o = {}) => { const k = pump(t, T0);
  const Y = sheFig('ski'); place(Y, CH, RY_HEAD_W, 'lie', 'sleepy', t, { seat: CSEAT + 0.08, lie: 1.18, chin: 0.2, still: true, hl: [-0.3, 0.9, 0.2], hr: [0.3, 0.9, 0.2] }); dressSHE(t, 'ski');
  Y.root.updateMatrixWorld(true); const chest = Y.body.localToWorld(V(0, 1.02, 0.12)); chest.y -= 0.03 * k;
  reach(FRIEND, Pc(-0.4 + (o.fx || 0), 0, -0.52 + (o.fz || 0)), 0.1, 'kneel', o.fe || [[TB(7), 'focus']], t, { still: true, k2cam: 0.62 }, 0.45 + 0.06 * k, chest.clone().add(V(-0.07, 0, 0)), chest.clone().add(V(0.07, 0.02, 0)));
  if (!o.noHim) { const shL = Y.body.localToWorld(V(-0.26, 1.22, 0.05)), shR = Y.body.localToWorld(V(0.26, 1.22, 0.05));
    reach(HIM, Pc(-1.5, 0, 0.32), Math.PI / 2 + 0.1, 'kneel', o.he || [[TB(7), 'worried']], t, { still: true, k2cam: 0.45 }, 0.3, shL, shR); }
  FOIL.visible = true; FOIL.position.copy(CH).add(V(0.78, CSEAT + 0.02, 0)); FOIL.rotation.set(0, 0, 0);
  return chest; };
// B1: front three-quarter from the open side at her feet: the friend at her chest pumps on 'pump', the other friend
//     holds her shoulders; the fjord slides past the windows
{ const t0 = TB(7), Tp = WT(7, 'pump'), Tc = WT(7, 'chest'), t1 = WT(7, 'hospital');
  shot(t0, 'in', hold(t0, { tg: Pc(-0.95, 0.8, -0.2), w: 2.3, yaw: 62, elev: 16, fov: 50 }, [{ T: Tc - 0.04, f: 14, wMul: 0.9, tg: Pc(-0.9, 0.75, -0.22) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(CAB, t); cprAt(t, Tp - 0.05, { fx: 0.35, fz: -0.3 }); },
    { place: 'b_cabin', dofType: 'ms', focusOn: FRIEND, noDutch: true, noFit: true }); }
// B2: outside: the rescue helicopter flies low along the fjord, nose toward us, rotor a blur, snowy peaks behind
{ const t0 = WT(7, 'hospital'), t1 = WT(7, 'her', 3);
  const H = FLY.userData.heliAt;
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); const p = wp(FLY, H(t)); return frame(p.clone().add(V(0.5, 2.2, 0)), lerp(16, 15, un), 46, 4, 40); },
    (u, t) => { setUpd(FLY, t); },
    { place: 'b_fly', dofType: 'wide', focusOn: null, noDutch: true, noFit: true }); }
// B3: low over her face on the stretcher: pale, eyes shut; the big thermometer beside her head drops to 13.7 on 'thirteen'
{ const t0 = WT(7, 'her', 3), Tb = WT(7, 'body'), Tt = WT(7, 'thirteen'), Ts = WT(7, 'seven'), t1 = TB(8);
  const TP = Pc(-1.15, 0, 0.55);
  shot(t0, 'in', hold(t0, { tg: Pc(-1.0, 0.95, 0.25), w: 1.75, yaw: 80, elev: 12, fov: 40 }, [{ T: Ts - 0.02, f: 12, wMul: 0.92, tg: Pc(-1.0, 1.0, 0.3) }], { push: 0.0018, type: 'ms' }),
    (u, t) => { setUpd(CAB, t); cprAt(t, WT(7, 'pump') - 0.05, { fe: 'focus', noHim: true }); FRIEND.root.visible = false; FOIL.visible = false;
      const k = pop(Tb - 0.1, t, 0.22); THERMO.visible = k > 0.01; THERMO.position.copy(TP); THERMO.rotation.set(0, 1.3, 0); THERMO.scale.setScalar(Math.max(1e-3, k * 0.95));
      THERMO.userData.card.position.set(0, 1.78, 0.06); THERMO.userData.set(lerp(37, 13.7, ease(Tb + 0.05, Tt + 0.2, t))); },
    { place: 'b_cabin', dofType: 'ms', focusOn: null, noDutch: true, noFit: true });
  fx(Ts + 0.2, 'sparkle', () => THERMO.userData.card.getWorldPosition(V(0, 0, 0)).add(V(0, 0.25, 0.1)), 0.5); }

// ===================================================================================================================
// [8] "More than a hundred doctors and nurses take turns working on her for nine hours."
const TABLE = mkw(OR, 'table');
const patientOR = (t) => { const Y = sheFig('gown'); place(Y, Po(0, 0, 0.12), 0, 'lie', 'sleepy', t, { seat: 1.0, lie: 1.38, chin: 0.3, still: true, hl: [-0.2, 0.9, 0.2], hr: [0.2, 0.9, 0.2] }); dressSHE(t, 'gown');
  OR.userData.drape.visible = true; };
const RING = ['ring0', 'ring1', 'ring2', 'ring3', 'ring4', 'ring5'].map(n => mkw(OR, n));
const ringCast = [DOC[0], DOC[1], NUR[0], DOC[2], DOC[3], NUR[1]];
const work = (t, i) => { const a = Math.sin(t * 5.3 + i * 1.9) * 0.04; return { hl: [-0.12, 1.02 + a, 0.36], hr: [0.12, 1.04 - a, 0.38] }; };
const ringAt = (t, only = null, ex = 'focus') => ringCast.forEach((c, i) => { if (only && !only.includes(i)) return; const p = RING[i], ry = yawTo(p, TABLE) * 0.6;
  place(c, p, ry, 'hold', ex, t, { k2cam: 0.7, look: 0.4, ph: i, ...work(t, i) }); });
// B4a: the wide: a ring of teal scrubs round her, masks, hands working; the bypass machine's pumps turn, red tubes run to
//      the table; the flat monitor at the head end; the clock over the doors
{ const t0 = TB(8), Th = WT(8, 'hundred'), Tn = WT(8, 'nurses'), t1 = WT(8, 'take');
  shot(t0, 'in', hold(t0, { tg: Po(0.1, 1.4, -0.6), w: 3.6, yaw: 8, elev: 12, fov: 40 }, [{ T: Th - 0.04, f: 16, wMul: 0.9, tg: Po(0.1, 1.4, -0.6) }], { push: 0.0016, type: 'ws' }),
    (u, t) => { setUpd(OR, t, null, { clockRate: 60, beatT: 1e9 }); patientOR(t); ringAt(t); },
    { place: 'b_or', dofType: 'ws', focusOn: DOC[0], noDutch: true }); }
// B4b: by the doors under the clock (it spins through the hours): the tired shift trudges out to the left, then the
//      fresh shift walks in from the same side toward the table
{ const t0 = TB(8) + (WT(8, 'take') - TB(8)), Tn = WT(8, 'nine'), t1 = TB(9);
  const lane = (z, x0, x1) => [Po(x0, 0, z), Po(x1, 0, z)];
  const OUT = [[DOC[2], lane(0.0, -1.35, -4.3), 0.0, 0.62], [NUR[0], lane(-0.6, -0.95, -3.9), 0.0, 0.72]];
  const IN = [[DOC[4], lane(0.85, -4.3, -1.7), 0.3, 0.95], [DOC[5], lane(1.6, -4.6, -2.9), 0.62, 1.0]];
  shot(t0, 'in', hold(t0, { tg: Po(-2.3, 2.05, 0.2), w: 3.4, yaw: 4, elev: 1, fov: 40 }, [{ T: Tn - 0.04, f: 14, wMul: 0.92, tg: Po(-2.3, 2.15, 0.1) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const rate = lerp(900, 16000, ease(t0, Tn + 0.2, t)); setUpd(OR, t, null, { clockRate: rate, clockT0: t0, beatT: 1e9 }); patientOR(t);
      for (const [c, [a, b], u0, u1] of OUT) X.walkTo(c, a, b, u, u0, u1, -Math.PI / 2, 'slump', 'sleepy', t, { k2cam: 0.6, step: 0.42 });
      for (const [c, [a, b], u0, u1] of IN) { if (u < u0 - 0.02) { c.root.visible = false; continue; } X.walkTo(c, a, b, u, u0, u1, Math.PI / 2, 'hold', [[t0, 'focus'], [Tn, 'grin']], t, { k2cam: 0.65 }); } },
    { place: 'b_or', dofType: 'ms', focusOn: DOC[4], noDutch: true }); }

// ===================================================================================================================
// [9] "So how does a heart start again after two and a half hours?"
// B5: the doctor (mask down) stares at the flat line; on 'again' it jumps into a heartbeat, BEEP, and he and the nurse
//     behind him throw their arms up
{ const t0 = TB(9), Ts = WT(9, 'start'), Ta = WT(9, 'again'), t1 = TB(10);
  const MC = mkw(OR, 'monitorC'), LP = Po(-0.55, 0, -1.25);
  shot(t0, 'in', hold(t0, { tg: MC.clone().lerp(LP.clone().add(V(0, 1.85, 0)), 0.5).add(V(-0.12, -0.05, 0.1)), w: 2.05, yaw: 20, elev: 4, fov: 40 }, [{ T: Ta - 0.04, f: 12, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(OR, t, null, { clockRate: 1, beatT: Ta + 0.02, bpm: 64 }); patientOR(t);
      const up = t > Ta + 0.12;
      place(LEAD, LP, yawTo(LP, MC) * 0.45, up ? 'cheer' : 'chin', [[t0, 'worried'], [Ts, 'focus'], [Ta + 0.1, 'shock'], [Ta + 0.55, 'laugh']], t, { accents: [Ts], look: 0.5, k2cam: 0.6 });
      place(NUR[1], Po(0.85, 0, -1.75), -0.3, up ? 'cheer' : 'hold', [[t0, 'worried'], [Ta + 0.25, 'grin']], t, { look: 0.3, k2cam: 0.7, ph: 2 }); },
    { place: 'b_or', dofType: 'ms', focusOn: LEAD, noDutch: true, noFit: true });
  fx(Ta + 0.05, 'impact', () => mkw(OR, 'monitorC').add(V(0.35, 0.25, 0.25)), 0.5);
  fx(Ta + 0.5, 'sparkle', () => Po(0.3, 2.45, -1.2), 0.6); }

// ===================================================================================================================
// [10] "You see, the icy water cooled her brain before her heart stopped, so it barely needed any oxygen."
const BRN = mkw(BR, 'brain');
const brainQ = (t) => ({ water: ease(WT(10, 'icy') - 0.1, WT(10, 'cooled'), t), cool: ease(WT(10, 'cooled'), WT(10, 'before'), t), stopT: WT(10, 'stopped') + 0.1,
  sleep: ease(WT(10, 'so') + 0.1, WT(10, 'barely'), t), o2: lerp(1, 0.08, ease(WT(10, 'barely'), WT(10, 'needed') + 0.25, t)) });
// B6: the tank and the heart: cold water floods in round the warm brain, the brain turns icy blue, then the heart stops
{ const t0 = TB(10), Tc = WT(10, 'cooled'), Tst = WT(10, 'stopped'), t1 = WT(10, 'so');
  shot(t0, 'in', hold(t0, { tg: Pb(-0.15, 1.05, 0.1), w: 2.7, yaw: 4, elev: 8, fov: 40 }, [{ T: Tc - 0.04, f: 14, wMul: 0.86, tg: Pb(-0.4, 1.1, 0.1) }, { T: Tst - 0.04, f: 14, tg: Pb(0.15, 1.08, 0.1), w: 2.8 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(BR, t, null, brainQ(t)); },
    { place: 'b_brain', xf: true, dofType: 'ms', focusOn: null, noDutch: true, noFit: true });
  fx(WT(10, 'icy') + 0.15, 'sparkle', () => BRN.clone().add(V(0.25, 0.35, 0.3)), 0.5); }
// B7: push in on the sleeping brain (closed eyes, a little smile, a snowflake) and the OXYGEN NEEDED meter draining
{ const t0 = WT(10, 'so'), Tb = WT(10, 'barely'), t1 = TB(11);
  shot(t0, 'in', hold(t0, { tg: Pb(-1.2, 1.1, -0.1), w: 2.95, yaw: 2, elev: 6, fov: 40 }, [{ T: Tb - 0.04, f: 14, wMul: 0.92 }], { push: 0.0018, type: 'ms' }),
    (u, t) => { setUpd(BR, t, null, brainQ(t)); },
    { place: 'b_brain', dofType: 'ms', focusOn: null, noDutch: true, noFit: true });
  fx(Tb + 0.1, 'sparkle', () => BRN.clone().add(V(0.15, 0.35, 0.35)), 0.45); }

// ===================================================================================================================
// [11] "It's like putting food in the fridge so it doesn't go off."
// B8: the kitchen: the cook slides a plate of food into the open, frosty fridge on 'fridge'; behind her the same food
//     left out on the counter goes green, flies buzz, stink lines rise; she glances at it and pinches her nose on 'off'
{ const t0 = TB(11), Tl = WT(11, 'like'), Tf = WT(11, 'fridge'), Td = WT(11, "doesn't"), To = WT(11, 'off'), t1 = TB(12);
  const CP = Pk(0.45, 0, -0.42), FRD = mkw(KIT, 'fridge'), IN = FRD.clone().add(V(0.0, 0.88, -0.18));
  shot(t0, 'in', hold(t0, { tg: Pk(0.72, 1.22, -0.85), w: 2.3, yaw: -16, elev: 8, fov: 40 }, [{ T: To - 0.04, f: 12, wMul: 0.9, tg: Pk(0.45, 1.2, -0.9) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const op = ease(t0 - 0.2, Tl + 0.2, t), rot = ease(WT(11, 'so') - 0.15, To + 0.1, t); setUpd(KIT, t, null, { open: op, rot });
      const push = ease(Tf - 0.35, Tf + 0.1, t), back = ease(Tf + 0.15, Tf + 0.45, t), nose = t > To - 0.12, turn = ease(Td - 0.3, Td, t);
      const ry = lerp(1.05, -0.35, turn);
      const handP = CP.clone().add(V(0.32, 1.12, 0.05)).lerp(IN, push);
      if (!nose && back < 1) { reach(COOK, CP, ry, 'idle', [[t0, 'happy'], [Tf, 'grin'], [Td, 'surprised']], t, { still: true, k2cam: 0.55 }, 0.06 * push, handP.clone().add(V(-0.1, 0, 0)).lerp(CP.clone().add(V(-0.1, 0.95, 0.15)), back), handP.clone().add(V(0.1, 0, 0)).lerp(CP.clone().add(V(0.1, 0.95, 0.15)), back)); }
      else place(COOK, CP, ry, nose ? 'cover' : 'idle', [[t0, 'happy'], [Td, 'surprised'], [To, 'pain']], t, { k2cam: 0.6, look: 0.3, accents: [To] });
      PLATE.visible = true; if (t < Tf + 0.1) PLATE.position.copy(handP).add(V(0, 0.02, 0)); else PLATE.position.copy(IN).add(V(0, 0.02, 0)); PLATE.rotation.set(0, 0, 0); },
    { place: 'b_kitchen', xf: true, dofType: 'ms', focusOn: COOK, noDutch: true, noFit: true });
  fx(WT(11, 'fridge') + 0.15, 'sparkle', () => mkw(KIT, 'fridge').add(V(0, 1.3, 0.2)), 0.55);
  fx(WT(11, 'off') + 0.05, 'steam', () => mkw(KIT, 'plate').add(V(0, 0.3, 0.1)), 0.5); }

// ===================================================================================================================
// [12] "Ten days later she wakes up, paralysed from the neck down. Slowly, it wears off."
const BEDA = mkw(WARD, 'bedA');
// B9: (xf) the ward: she lies propped up in bed, eyes shut; on 'wakes' they open wide and dart about (nothing else moves);
//     her friend at the bedside lights up, then worries on 'paralysed'
{ const t0 = TB(12), Tw = WT(12, 'wakes'), Tp = WT(12, 'paralysed'), t1 = WT(12, 'down');
  const HP = Pw(0.15, 0, -0.85);
  shot(t0, 'in', hold(t0, { tg: Pw(-0.55, 1.25, -1.1), w: 2.0, yaw: 14, elev: 12, fov: 40 }, [{ T: Tp - 0.04, f: 14, wMul: 0.85, tg: Pw(-0.85, 1.15, -1.3) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(WARD, t, null, {}); const Y = sheFig('gown');
      place(Y, BEDA.clone().add(V(0, 0, -0.1)), 0, 'lie', [[t0, 'sleepy'], [Tw, 'surprised'], [Tp, 'worried']], t, { seat: 0.78, lie: 1.05, chin: 0.15, still: true }); dressSHE(t, 'gown');
      place(HIM, HP, -0.55, 'hold', [[t0, 'worried'], [Tw + 0.15, 'happy'], [Tp + 0.1, 'worried']], t, { k2cam: 0.6, look: 0.35, accents: [Tw, Tp] }); },
    { place: 'b_ward', xf: true, dofType: 'ms', focusOn: null, noDutch: true });
  fx(WT(12, 'wakes') + 0.05, 'sparkle', () => BEDA.clone().add(V(0.25, 1.55, -0.6)), 0.4); }
// B10: in front of the beds: she walks with a walking frame, slow and smiling, the physio beside her holding her arm
{ const t0 = WT(12, 'down'), Tw = WT(12, 'wears'), t1 = TB(13);
  const vx = 0.42, x0 = -1.1, YP = (t) => Pw(x0 + vx * (t - t0), 0, 1.55), PP = (t) => Pw(x0 + vx * (t - t0) - 0.95, 0, 1.4);
  shot(t0, 'in', (un) => { const t = t0 + un * (t1 - t0); return frame(YP(t).add(V(-0.3, 1.25, -0.1)), lerp(2.5, 2.35, un), 18, 6, 40); },
    (u, t) => { setUpd(WARD, t, null, {}); const Y = sheFig('gown'), d = vx * (t - t0);
      const ry = Math.PI / 2; place(Y, YP(t), ry, 'idle', [[t0, 'focus'], [Tw, 'grin']], t, { still: true, k2cam: 0.55, hl: [-0.24, 0.86, 0.38], hr: [0.24, 0.86, 0.38] });
      Y.pose('walk', t, { dist: d, dir: ry - Y.root.rotation.y, step: 0.32, hl: [-0.24, 0.86, 0.38], hr: [0.24, 0.86, 0.38] }); dressSHE(t, 'gown');
      FRAME_W.visible = true; FRAME_W.position.copy(YP(t)).add(V(0.42, 0, 0)); FRAME_W.rotation.set(0, ry, 0);
      place(PHYSIO, PP(t), ry, 'idle', [[t0, 'kind'], [Tw, 'happy']], t, { still: true, k2cam: 0.55, hl: [0.2, 1.0, 0.25], hr: [0.24, 1.05, 0.3] });
      PHYSIO.pose('walk', t, { dist: d + 0.2, dir: ry - PHYSIO.root.rotation.y, step: 0.32, hl: [0.22, 1.0, 0.3], hr: [0.3, 1.05, 0.34] }); },
    { place: 'b_ward', dofType: 'ms', focusOn: null, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [13] "She now works at the hospital that thawed her out, and she ended up with one of the friends who pulled her out."
const BOXP = mkw(RAD, 'box'), BOXC = mkw(RAD, 'boxC'), MEET = mkw(RAD, 'meet'), DOOR = mkw(RAD, 'door');
// B11: (xf) the radiology room: in her white coat, beside the glowing light box, she points a pen at the X-rays, then
//      turns to us and smiles on 'thawed'
{ const t0 = TB(13), Tw = WT(13, 'works'), Tt = WT(13, 'thawed'), t1 = WT(13, 'and');
  const SP2 = Pr(0.85, 0, -0.9);
  shot(t0, 'in', hold(t0, { tg: Pr(0.3, 1.5, -1.15), w: 2.4, yaw: 10, elev: 3, fov: 40 }, [{ T: Tt - 0.04, f: 12, wMul: 0.88, tg: Pr(0.55, 1.55, -1.05) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(RAD, t); const Y = sheFig('coat'); const turned = t > Tt - 0.1;
      place(Y, SP2, turned ? 0.1 : -0.55, turned ? 'idle' : 'point', [[t0, 'focus'], [Tt, 'happy']], t, { k2cam: 0.85, look: 0.3, accents: [Tw, Tt], hr: turned ? [0.22, 1.12, 0.32] : [0.24, 0.95, 0.1], hl: turned ? undefined : [-0.52, 1.55, 0.25] }); dressSHE(t, 'coat');
      PEN.visible = true; PEN.position.copy(hw(Y, turned ? 'r' : 'l')).add(V(0, 0.05, 0)); PEN.rotation.set(0.5, Y.root.rotation.y, -0.5); },
    { place: 'b_rad', xf: true, dofType: 'ms', focusOn: sheFig('coat'), noDutch: true, noFit: true }); }
// B12: he walks in from the door with two coffees, stops beside her and holds one out; she takes it, they smile at
//      each other and a heart pops between them on 'friends'
{ const t0 = WT(13, 'and'), To = WT(13, 'one'), Tf = WT(13, 'friends'), t1 = TB(14);
  const SP2 = Pr(0.85, 0, -0.9), HS = Pr(1.95, 0, -0.45), HA = DOOR.clone().add(V(-0.3, 0, -0.6)), Tg = To + 0.35;
  shot(t0, 'in', hold(t0, { tg: SP2.clone().lerp(HS, 0.5).add(V(0, 1.62, 0.05)), w: 2.5, yaw: 6, elev: 4, fov: 40 }, [{ T: Tf - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(RAD, t); const Y = sheFig('coat'); const tu = clamp((t - t0) / (t1 - t0));
      const uA = clamp((WT(13, 'ended') - t0) / (t1 - t0) + 0.05);
      const offer = ease(To - 0.3, To + 0.05, t), given = t > Tg;
      X.walkTo(HIM, HA, HS, tu, 0.0, uA, yawTo(HS, SP2) * 0.5, given ? 'hold' : 'offer', [[t0, 'happy'], [Tf, 'grin']], t, { k2cam: 0.6, k: offer, look: 0.3, hl: [-0.14, 1.1, 0.3], hr: given ? [0.14, 1.1, 0.3] : undefined });
      place(Y, SP2, 0.55, 'hold', [[t0, 'happy'], [To, 'surprised'], [To + 0.4, 'kind'], [Tf, 'grin']], t, { k2cam: 0.6, look: 0.3, accents: [To, Tf], hr: given ? [0.12, 1.12, 0.32] : [0.2, 0.95, 0.1], hl: [-0.2, 0.95, 0.05] }); dressSHE(t, 'coat');
      CUPS[0].visible = true; CUPS[0].position.copy(hw(HIM, 'l')).add(V(0, -0.05, 0)); CUPS[0].rotation.set(0, 0, 0);
      CUPS[1].visible = true; if (given) CUPS[1].position.copy(hw(Y, 'r')).add(V(0, -0.05, 0)); else CUPS[1].position.copy(hw(HIM, 'r')).add(V(0, -0.05, 0)); CUPS[1].rotation.set(0, 0, 0);
      const q = pop(Tf, t); HEART.visible = q > 0.01; const hp = HIM.head.getWorldPosition(V(0, 0, 0)).lerp(Y.head.getWorldPosition(V(0, 0, 0)), 0.5).add(V(0, 0.42 + 0.05 * Math.sin(t * 4), 0.1));
      HEART.position.copy(hp); HEART.scale.copy(HEART.userData.base).multiplyScalar(Math.max(1e-3, 1.7 * q * (1 + 0.08 * Math.sin(t * 9)))); },
    { place: 'b_rad', dofType: 'ms', focusOn: HIM, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [14] "Luckiest woman alive, or toughest? Tell me in the comments."
// B13: (xf) back on the sunny slope where it began: she stands in her ski gear on her skis, grinning at the lens; a shrug on
//      'toughest'. Held to the end.
{ const t0 = TB(14), Tt = WT(14, 'toughest'), Tc = WT(14, 'comments'), t1 = END;
  let SP; if (PA?.PG) SP = PA.PG(-9.6, -29.5); else { SP = wp(SLOPE, V(0, 0, 0)); }
  const vy = PA?.PG ? 192 : 18;
  shot(t0, 'snow', hold(t0, { tg: SP.clone().add(V(0, 1.45, 0)), w: 1.85, yaw: vy, elev: 13, fov: 40 }, [{ T: Tt - 0.04, f: 12, wMul: 0.9 }], { push: 0.0014, type: 'ms' }),
    (u, t) => { if (PA?.props0) PA.props0(); setUpd(SLOPE, t, {}); const Y = sheFig('ski'); const sh = t > Tt - 0.05 && t < Tc + 0.25;
      place(Y, SP, vy * D2R, sh ? 'shrug' : 'hips', [[t0, 'grin'], [Tt, 'smug'], [Tc, 'laugh']], t, { accents: [WT(14, 'alive'), Tt, Tc], look: 0.3, k2cam: 0.9 }); dressSHE(t, 'ski');
      if (PA?.skisOn) PA.skisOn(Y, vy * D2R, { poles: false }); },
    { place: SLOPE_N, xf: true, dofType: 'ms', focusOn: sheFig('ski'), noDutch: true, noFit: true, toneYaw: 110, sunEl: 30 });
  fx(TB(14) + 0.3, 'sparkle', () => SP.clone().add(V(0.6, 2.1, -0.3)), 0.6); }

// A may hide body parts of the shared cast in its own shots (face-only peeks under the ice): restore the parts that were
// visible at build time before each of my shots (place / dress then set their own state)
const BODY0 = []; for (const c of SHARED) { for (const ch of c.body.children) if (ch !== c.head && ch.visible) BODY0.push(ch); for (const ch of c.root.children) if (ch !== c.body && ch.visible) BODY0.push(ch); }
const mine = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
for (const sh of S) { if (!mine.has(sh)) continue; const f = sh.act;
  sh.act = (u, t) => { for (const ch of BODY0) ch.visible = true; for (const c of SHARED) { c.head.rotation.set(0, 0, 0); c.turn = null; } f(u, t); }; }
}
