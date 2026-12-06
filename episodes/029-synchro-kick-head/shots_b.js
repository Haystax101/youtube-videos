// Ep 029 shots, beats 8-13 (TB(8) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// The mystery (the empty pool), "You see": inches apart (formation from above), the eggbeater kick and a teammate thrown
// out of the water, blind underwater with no helmets, the analogy (a dance routine in the dark with hammer feet), the
// payoff (the team boss at the press podium; the whole team with ice packs, still smiling) and the CTA.
// Reusable sets: prototypes/ricks-look/synchro.js (studio, press room, formation, mallets, helmet, ice pack) and
// prototypes/ricks-look/pool.js (agent A: the pool hall, underwater view, swimmers; imported read-only).
// shotplan.md rules: every narrated verb acted on its word, faces front three-quarter, subjects big, clean foreground,
// ~2 shots a sentence, xf only on place / time changes, held shots with a slow push and snap bursts, no whips.
import * as SY from '../../prototypes/ricks-look/synchro.js';
import * as AZ from '../../prototypes/ricks-look/amazonia.js';
import { wordsTrack } from '../../prototypes/ricks-look/sticky.js';
import * as PL from '../../prototypes/ricks-look/pool.js';
export async function build(X) {
const { THREE, cam, V, clamp, lerp, ease, WT, TB, D2R, RY, makeSticky, M_, wp, mk, std, place, walkTo, S, shot, hold, fromCam, fx, yawTo, headOf, DUR, WORDS } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const seq = (t, list) => { let v = list[0][1]; for (const [tt, x] of list) if (t >= tt) v = x; return v; };
const footW = (c, i) => c.legs[i].shoe.getWorldPosition(V(0, 0, 0));
const kick = (T, g = 1) => { S.at(-1).kicks = [...(S.at(-1).kicks || []), [T, g]]; };

// ---------------- sets ----------------
const STU = X.addSet('studio', SY.danceStudio(THREE, {}));
const PRESS = X.addSet('press', SY.pressRoom(THREE, {}));
const FORM = X.addSet('formation', SY.formationTop(THREE, {}));

// ---------------- cast ----------------
const LEO = [['#ff3a9a', '#ffd23a'], ['#2ad0c8', '#ff3a9a'], ['#ffd23a', '#8a5aff'], ['#8a5aff', '#2ad0c8']];
const DANCERS = LEO.map(([base, st], i) => X.addCast(makeSticky(THREE, { seed: 90 + i, costume: { base, sash: st }, hat: 'none', hair: ['#3a2416', '#1a1416', '#7a3a1a', '#2a1a14'][i], hairStyle: 'bun', legC: '#3a2a3a' })));
const HF = DANCERS.map((c, i) => SY.hammerFeet(THREE, c, { color: ['#e8402e', '#2a6ad8', '#e8402e', '#2a6ad8'][i] }));
const BOSS = X.addCast(makeSticky(THREE, { seed: 95, costume: { base: '#f6f3ec', coat: '#d8263a', lapels: '#b01c2c' }, hat: 'none', hair: '#5a3424', hairStyle: 'bun' }));
const BOSS_TALK = wordsTrack(WORDS, 'narrator');

// ---------------- props ----------------
const FL = [0, 1, 2, 3, 4].map(() => X.addProp(SY.flashSprite(THREE, { h: 1.2 })));

// ---------------- the pool (agent A's sets: reuse them; build them here only while shots_a.js is a stub) ----------------
const HALL = X.SETS.pool || X.addSet('pool', PL.poolHall(THREE, {}));
const UNDER = X.SETS.poolUnder || X.addSet('poolUnder', PL.poolUnder(THREE, {}));
const HW = HALL.userData.water, BUB = UNDER.userData.bubbles.userData;
const HP = (x, y, z) => wp(HALL, V(x, y, z)), UP = (x, y, z) => wp(UNDER, V(x, y, z));
const toHall = (w) => HALL.worldToLocal(w.clone());
// the team: YOU (team[0]) and five teammates in the team suit, nose clips, gelatin buns with headpieces
const PA = X.P029;   // agent A's cast (YOU, TEAM[0] = the flyer, ...): the same people keep their faces across the video
const TEAM = PA ? [PA.YOU, PA.TEAM[1], PA.TEAM[2], PA.TEAM[3], PA.TEAM[0], PA.TEAM[4]] : [0, 1, 2, 3, 4, 5].map(i => { const c = makeSticky(THREE, PL.swimmerSpec(120 + i, { suit: 0 })); PL.dressSwimmer(THREE, c, { suit: 0 }); return X.addCast(c); });
// props agent A hangs on these people (hand props, YOU's towel): hidden in this part's shots
const AEXTRA = TEAM.flatMap(c => [...c.hand('r').children, ...c.hand('l').children, ...c.body.children.filter(q => q.isGroup && q !== c.head && !q.userData.isHat && q.children.length && !q.userData.ours)]);
const YOU = TEAM[0];
const ICE = TEAM.map((c, i) => { const g = SY.icePack(THREE, { color: '#3aa8ff' }); c.head.add(g); g.position.set(0.02, c.R * 1.0, 0.04); g.rotation.set(0.32, 0, [0.16, -0.12, 0.1, -0.16, 0.14, -0.1][i]); g.visible = false; return g; });
const PLA = TEAM.map(c => { const g = SY.plaster(THREE, { s: 0.9 }); c.head.add(g); g.position.set(-0.1, 0.12, 0.072); g.visible = false; return g; });
const TOW = TEAM.map((c, i) => { const g = PL.towel(THREE, { color: ['#ff5aa0', '#2ad0c8', '#ffd23a', '#8a5aff', '#ff8a2a', '#2a8aff'][i] }); g.userData.ours = true; c.body.add(g); g.position.set(0, 1.0, 0); g.visible = false; return g; });
const ICE_HAND = [0.27, 1.96, 0.16];   // right hand up holding the ice pack on the head
const kit = (on = {}) => { AEXTRA.forEach(o => (o.visible = false)); TEAM.forEach((c, i) => { ICE[i].visible = !!on.ice && (on.ice === true || on.ice.includes(i)); ICE[i].scale.setScalar(on.iceS ?? 2.2); PLA[i].visible = !!on.plaster && on.plaster.includes(i); TOW[i].visible = !!on.towel; if (c.pool) { if (c.pool.cheeks) c.pool.cheeks.visible = !!on.cheeks; } PL.hideShadows(c, !!on.wet); }); };
const CLIP = X.addProp(SY.floatClip(THREE, {})); CLIP.scale.setScalar(2.1);
const vig = () => { VIG.visible = true; VIG.userData.fit(cam); DEEP.visible = true; DEEP.position.copy(UP(0, -1.5, -6.4)); };
const VIG = X.addProp(SY.waterVignette(THREE, { centre: 0, mid: 0.12, edge: 0.7 }));
const DEEP = X.addProp(SY.deepWater(THREE, {}));
const HELM = X.addProp(SY.helmet(THREE, { color: '#e8322a' })); HELM.scale.setScalar(1.5);
const XS = X.addProp(SY.xSprite(THREE, { h: 0.62 }));
const ARCS = [0, 1, 2].map(() => X.addProp(SY.kickArcs(THREE, { h: 0.55 })));
const SPL = X.addProp(PL.splash(THREE, { seed: 5 }));

// ===================================================================================================================
// [8] "So how does such a graceful sport hit this hard?"
// B1: the empty, still pool after practice: one nose clip left floating on the water; slow push; on 'hard' it bobs and a
// ripple runs out (and a small camera kick)
{ const t0 = TB(8), Tg = WT(8, 'graceful'), Th = WT(8, 'hard'), t1 = TB(9);
  const CP = V(0.6, 0, -5.0), CW = HP(CP.x, 0.07, CP.z);
// right at the waterline, close: the clip fills the middle, turquoise water all round, the empty hall soft behind
shot(t0, 'in', hold(t0, { tg: CW.clone().add(V(0, 0.03, 0)), w: 0.5, yaw: 14, elev: 5, fov: 40 }, [{ T: Th - 0.04, f: 12, wMul: 0.8, tg: CW.clone().add(V(0, 0.05, 0)) }], { push: 0.0022, type: 'cu' }),
  (u, t) => { const bob = 0.006 * Math.sin(t * 2.2) - 0.018 * (t > Th ? Math.exp(-(t - Th) * 4) * Math.sin((t - Th) * 18) : 0);
    CLIP.visible = true; CLIP.position.copy(CW).add(V(0, bob, 0)); CLIP.rotation.set(-0.35 + 0.06 * Math.sin(t * 1.7), 0.55 + (t - t0) * 0.05, 0.25 + 0.06 * Math.sin(t * 1.3));
    // it floats: a slow ring always spreading out from it, a fast set on 'hard'
    const rings = []; for (let i = 0; i < 3; i++) { const a = ((t - t0) * 0.5 + i / 3) % 1; rings.push([CP.x, CP.z, 0.06 + a * 0.35, 0.8 * (1 - a)]); }
    if (t > Th - 0.02) for (let i = 0; i < 3; i++) { const a = t - Th - i * 0.15; if (a > 0) rings.push([CP.x, CP.z, 0.07 + a * 0.8, Math.max(0, 1 - a * 0.9)]); }
    HW.userData.rings(rings); },
  { place: 'pool', xf: true, dofType: 'cu', noFit: true, crowd: 0, clock: 0.5, clockAt: V(9, 0.12, -17) });
  kick(Th, 0.5); fx(Th + 0.02, 'impact', () => CW.clone().add(V(0, 0.07, 0)), 0.07); fx(Tg + 0.1, 'sparkle', () => CW.clone().add(V(0.05, 0.07, 0.02)), 0.04); }

// ===================================================================================================================
// [9] "You see, the swimmers stay inches apart, ..."
// B2 "You see, the swimmers stay inches apart": straight down on the formation; the ring closes to inches on 'stay', the
// yellow ruler + INCHES label pop between two heads on 'inches'
const LINCH = X.addProp(AZ.labelSprite(THREE, 'INCHES', { h: 0.42, fill: '#ffd23a' }));
{ const t0 = TB(9), Ts = WT(9, 'stay'), Ti = WT(9, 'inches'), t1 = WT(9, 'and');
  const base = { tg: wp(FORM, V(0, 0, 0.3)), w: 5.4, yaw: 0, elev: 84, fov: 40 };
shot(t0, 'day', hold(t0, base, [{ T: Ts - 0.05, dur: 0.5, w: 4.0 }, { T: Ti - 0.03, f: 14, w: 3.4, tg: wp(FORM, V(0, 0, -0.75)) }], { push: 0.0015, type: 'ws' }),
  (u, t) => { const tight = ease(Ts - 0.15, Ts + 0.35, t), rk = ease(Ti - 0.05, Ti + 0.2, t);
    FORM.userData.update(t, null, { tight, spin: (t - Ti) * 0.2 - 0.39, ruler: rk, kick: 0.5 * (1 - tight) + 0.15 });
    const R = FORM.userData.marks.ruler; LINCH.visible = rk > 0.01; LINCH.position.copy(wp(FORM, V(0, 0.4, -2.05))); LINCH.scale.copy(LINCH.userData.base).multiplyScalar(rk * (1 + 0.04 * Math.sin(t * 6))); },
  { place: 'formation', xf: true, dofType: 'ws', noFit: true });
  fx(Ts + 0.25, 'sparkle', () => wp(FORM, V(-1.2, 0.3, 1.0)), 0.6); fx(Ti + 0.1, 'impact', () => wp(FORM, FORM.userData.marks.ruler).add(V(0, 0.2, 0)), 0.5); }

// B3a "and their kicks are strong enough": underwater, three swimmers fully under, treading with the eggbeater kick: legs
// circling, white motion arcs round the shins, bubbles churning; snap in to the legs on 'strong'
{ const t0 = WT(9, 'and'), Ts = WT(9, 'strong'), t1 = WT(9, 'to');
  const XS3 = [-0.95, 0, 0.95], R0 = (i) => UP(XS3[i], -0.75 - 1.6 - (i === 1 ? 0.12 : 0), -3.4 + (i === 1 ? 0.25 : 0));
shot(t0, 'in', hold(t0, { tg: UP(0, -1.45, -3.3), w: 3.0, yaw: 10, elev: 2, fov: 40 }, [{ T: Ts - 0.04, f: 12, wMul: 0.78, tg: UP(0, -1.75, -3.2) }], { push: 0.0018, type: 'ws' }),
  (u, t) => { kit({ wet: true, cheeks: true }); vig();
    [TEAM[1], YOU, TEAM[2]].forEach((c, i) => { const eb = PL.eggbeater(t * (t > Ts ? 1.5 : 1), i * 1.3, t > Ts ? 1.5 : 1.1), sc = PL.scull(t, i, 1);
      place(c, R0(i), 0, 'idle', [[t0, 'focus'], [Ts, 'grin']], t, { still: true, ...eb, ...sc });
      const A = ARCS[i]; A.visible = true; A.position.copy(R0(i)).add(V(0, 0.34, 0.25)); A.material.rotation = -t * (t > Ts ? 9 : 6) * (i % 2 ? 1 : -1); A.scale.copy(A.userData.base).multiplyScalar(t > Ts ? 1.25 : 1); }); },
  { place: 'poolUnder', xf: true, dofType: 'ws', focusOn: YOU });
  [0, 1, 2].forEach(i => BUB.trail(() => V(XS3[i], -2.0, -3.3), t0, t1, 10, { spread: 0.3, size: 0.06 }));
  fx(Ts + 0.05, 'impact', () => R0(1).add(V(0.15, 0.3, 0.3)), 0.3); }
// B3b "to throw a person out of the water": above the water, low from the deck edge: three bases under the flyer launch
// her on 'throw'; she rockets out of the water, arms up, to well above their heads on 'out', splash and the crowd cheering
{ const t0 = WT(9, 'to'), Tt = WT(9, 'throw'), To = WT(9, 'out'), t1 = TB(10);
  const C0 = V(0, 0, -3.4), BX = [-0.95, 0.95, 0];
shot(t0, 'in', hold(t0, { tg: HP(0, 0.75, -3.4), w: 2.5, yaw: -16, elev: 4, fov: 40 }, [{ T: Tt, dur: To - Tt + 0.3, tg: HP(0, 1.75, -3.6), w: 2.7, elev: 2 }], { push: 0.0015, type: 'ws' }),
  (u, t) => { kit({ wet: true }); const up = ease(Tt - 0.05, To + 0.1, t), fall = ease(To + 0.5, t1 + 0.6, t);
    // the bases: heads above water, arms thrusting up on 'throw'
    [TEAM[1], TEAM[2], TEAM[3]].forEach((c, i) => { const P = PL.inWater(HP(BX[i], 0, -3.4 + (i === 2 ? 0.6 : 0)), 0.32), push = ease(Tt - 0.15, Tt + 0.1, t);
      place(c, P, 0, push > 0.5 ? 'cheer' : 'idle', [[t0, 'focus'], [Tt, 'grin']], t, push > 0.5 ? { ...PL.eggbeater(t, i) } : { ...PL.eggbeater(t, i), hl: [-0.3, 1.5, 0.3], hr: [0.3, 1.5, 0.3] }); });
    // the flyer: from crouched at the surface to her apex, arms up
    const y = lerp(-1.2, 1.45, Math.sin(Math.PI / 2 * up)) - 1.2 * fall * fall;
    place(TEAM[4], HP(0, y, -3.95), 0, 'cheer', [[t0, 'focus'], [Tt, 'grin']], t, { still: true, fl: [-0.08, 0.05, 0.02], fr: [0.08, 0.05, 0.02] });
    SPL.visible = true; SPL.position.copy(HP(0, 0, -4.1)); SPL.userData.set(clamp((t - Tt + 0.05) / 0.9), 1.4);
    HW.userData.rings(PL.ringsFor(HALL, [TEAM[1], TEAM[2], TEAM[3]], 0.3, 0.8)); },
  { place: 'pool', xf: true, dofType: 'ws', noFit: true, clockAt: V(9, 0.12, -17), crowd: (t) => 0.2 + 0.8 * ease(WT(9, 'throw'), WT(9, 'out'), t) });
  kick(Tt + 0.05, 0.8); fx(Tt + 0.05, 'impact', () => HP(0, 0.4, -3.8), 0.7); fx(To + 0.05, 'sparkle', () => headOf(TEAM[4])().add(V(0.4, 0.3, 0)), 0.5); fx(To + 0.25, 'sparkle', () => headOf(TEAM[4])().add(V(-0.4, 0.1, 0)), 0.4); }

// ===================================================================================================================
// [10] "Under the surface they can't see each other, and there are no helmets."
// B4a "Under the surface they can't see each other": underwater MS: two swimmers, eyes squeezed shut, cheeks puffed,
// drift sideways toward each other; on 'other' their heads bonk (a small impact and a bubble burst)
const UA = (x) => UP(x, -0.85 - 1.6, -3.0);
// floating, not standing: both drift with a slow shared lean and rock, arms drifting up, bubbles leaking from their mouths
const floatTilt = (c, t, ph) => { c.root.rotateZ(0.13 + 0.05 * Math.sin(t * 1.3 + ph)); c.root.rotateX(0.05 * Math.sin(t * 0.9 + ph)); c.root.updateMatrixWorld(true); };
const driftArms = (t, ph, sd = 1) => ({ hl: [-0.55 - 0.05 * Math.sin(t * 1.7 + ph), 1.35 + 0.16 * Math.sin(t * 1.4 + ph), 0.3], hr: [0.55 + 0.05 * Math.sin(t * 1.5 + ph + 1), 1.4 + 0.16 * Math.sin(t * 1.2 + ph + 2), 0.3] });
const mouthAt = (x, tb, ph) => { const a = 0.13 + 0.05 * Math.sin(tb * 1.3 + ph); return V(x - 1.6 * Math.sin(a), -0.85 - 1.6 + 1.6 * Math.cos(a) - 0.14, -2.85); };   // set-local mouth of a floater at UA(x)
{ const t0 = TB(10), Tc = WT(10, 'can\'t'), To = WT(10, 'other'), t1 = WT(10, 'and');
shot(t0, 'in', hold(t0, { tg: UP(0, -0.95, -3.0), w: 1.95, yaw: 8, elev: 2, fov: 40 }, [{ T: To - 0.05, f: 10, wMul: 0.86 }], { push: 0.002, type: 'ms' }),
  (u, t) => { kit({ wet: true, cheeks: true }); vig(); const k = ease(t0, To, t), bounce = ease(To, To + 0.25, t);
    const dx = lerp(0.98, 0.37, k) + 0.12 * bounce;
    place(TEAM[1], UA(-dx), 0, 'idle', [[t0, 'pain'], [To + 0.02, 'shock']], t, { still: true, ...PL.eggbeater(t * 0.6, 0, 0.6), ...driftArms(t, 0) }); floatTilt(TEAM[1], t, 0);
    place(YOU, UA(dx), 0, 'idle', [[t0, 'pain'], [To + 0.02, 'shock']], t, { still: true, ...PL.eggbeater(t * 0.6, 2, 0.6), ...driftArms(t, 2) }); floatTilt(YOU, t, 0.4); },
  { place: 'poolUnder', xf: true, dofType: 'ms', focusOn: YOU });
  const DX = (tb) => lerp(0.98, 0.37, ease(t0, To, tb)) + 0.12 * ease(To, To + 0.25, tb);   // (bubbles update before the shot places anyone: mouths from the same formula)
  BUB.trail((tb) => mouthAt(-DX(tb), tb, 0), t0, t1, 9, { spread: 0.06, size: 0.07, rise: 1.0 }); BUB.trail((tb) => mouthAt(DX(tb), tb, 0.4), t0, t1, 9, { spread: 0.06, size: 0.07, rise: 1.0 });
  BUB.emit(V(0, -0.8, -2.95), To, { n: 18, spread: 0.2, size: 0.07 }); kick(To, 0.5); fx(To + 0.01, 'impact', () => UA(0).add(V(-0.15, 1.75, 0.2)), 0.35); }
// B4b "and there are no helmets": a red football helmet sinks down between them; on 'no' a big red X stamps over it;
// they shrug at the lens
{ const t0 = WT(10, 'and'), Tn = WT(10, 'no'), t1 = TB(11);
shot(t0, 'in', hold(t0, { tg: UP(0, -0.85, -3.0), w: 2.1, yaw: 6, elev: 3, fov: 40 }, [{ T: Tn - 0.04, f: 10, wMul: 0.85, tg: UP(0, -0.7, -3.0) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { kit({ wet: true, cheeks: false }); vig();
    place(TEAM[1], UA(-0.66), 0, t > Tn ? 'shrug' : 'idle', [[t0, 'surprised'], [Tn, 'sad']], t, { ...PL.eggbeater(t * 0.6, 0, 0.6), ...(t > Tn ? {} : driftArms(t, 0)) }); floatTilt(TEAM[1], t, 0);
    place(YOU, UA(0.66), 0, t > Tn ? 'shrug' : 'idle', [[t0, 'surprised'], [Tn, 'worried']], t, { ...PL.eggbeater(t * 0.6, 2, 0.6), ...(t > Tn ? {} : driftArms(t, 2)) }); floatTilt(YOU, t, 0.4);
    const s = ease(t0 - 0.1, Tn, t); HELM.visible = true; HELM.position.copy(UP(0, lerp(0.15, -0.62, s), -2.9)); HELM.rotation.set(0.25 + 0.15 * Math.sin(t * 2.5), 0.3 + 0.6 * s, 0.12 * Math.sin(t * 3));
    const x = ease(Tn - 0.02, Tn + 0.1, t); XS.visible = x > 0.01; XS.position.copy(HELM.position).add(V(0, 0, 0.35)); XS.scale.copy(XS.userData.base).multiplyScalar(lerp(1.8, 1, x) * (x > 0 ? 1 : 0)); XS.material.opacity = x; },
  { place: 'poolUnder', dofType: 'ms', focusOn: YOU });
  BUB.trail(() => UNDER.worldToLocal(HELM.position.clone()).add(V(0, 0.2, 0)), t0, t1, 12, { spread: 0.15, size: 0.05 });
  BUB.trail((tb) => mouthAt(-0.66, tb, 0), t0, t1, 7, { spread: 0.06, size: 0.06, rise: 1.0 }); BUB.trail((tb) => mouthAt(0.66, tb, 0.4), t0, t1, 7, { spread: 0.06, size: 0.06, rise: 1.0 });
  kick(Tn, 0.5); fx(Tn + 0.02, 'impact', () => UP(0, -0.5, -2.5), 0.5); }

// ===================================================================================================================
// [11] "It's like a dance routine in the dark, where everyone's feet are hammers."
// the routine: a kick line in sync (a 0.9 s count), arms V up and out; with hammer feet the kicks become stomps
const SL = STU.userData.marks.line.map(p => wp(STU, p));
const dance = (c, i, t, o = {}) => { const P = 0.9, a = (t / P) % 1, side = Math.floor(t / P) % 2 ? 1 : -1, up = Math.sin(Math.PI * clamp(a / 0.55)) ** 1.4;
  const kx = side * (0.1 + up * 0.22), fk = [kx, 0.05 + up * (o.hk ?? 0.7), up * 0.4], fs = [-side * 0.1, 0.05, 0];
  const arm = Math.sin(t * TAU / P / 2); const hl = [-0.55, 2.0 + 0.1 * arm, 0.12], hr = [0.55, 2.0 - 0.1 * arm, 0.12];
  return { fl: side < 0 ? fk : fs, fr: side < 0 ? fs : fk, hl, hr, still: true, footDown: a > 0.55 && a < 0.62, side }; };
const TAU = Math.PI * 2;
// B5a "It's like a dance routine in the dark": four dancers in leotards kick in sync under the one spotlight; on 'dark'
// the room lights drop away and only the spot is left
{ const t0 = TB(11), Td = WT(11, 'dark'), t1 = WT(11, 'where');
  const base = { tg: wp(STU, V(0, 1.1, 0.5)), w: 3.6, yaw: 10, elev: 4, fov: 40 };
shot(t0, 'in', hold(t0, base, [{ T: Td - 0.05, f: 16, wMul: 0.88 }], { push: 0.0018, type: 'ws' }),
  (u, t) => { const dk = ease(Td - 0.1, Td + 0.25, t); studioDark(dk, t);
    DANCERS.forEach((c, i) => { const d = dance(c, i, t); place(c, SL[i], 0, 'idle', [[t0, 'grin'], [Td, 'happy']], t, d); HF[i].set(0); }); },
  { place: 'studio', xf: true, dofType: 'ws' });
  fx(t0 + 0.3, 'sparkle', () => SL[0].clone().add(V(-0.2, 2.2, 0)), 0.4); fx(Td + 0.1, 'sparkle', () => SL[3].clone().add(V(0.3, 2.2, 0)), 0.4); }
function studioDark(dk, t) { const L = STU.userData.light; L.tone.lit = [lerp(1.35, 0.42, dk), lerp(1.22, 0.36, dk), lerp(1.3, 0.66, dk)]; L.tone.shade = [lerp(0.6, 0.18, dk), lerp(0.48, 0.12, dk), lerp(0.75, 0.38, dk)];
  L.env.hemi[2] = lerp(1.0, 0.2, dk); STU.userData.update(t, null, { dark: dk }); }
// B5b "where everyone's feet are hammers": low, two dancers full figure; on 'feet' their shoes grow into big mallets, on
// 'hammers' they stomp (impacts, camera kick); the left one's high kick swings a mallet over her neighbour, who ducks
{ const t0 = WT(11, 'where'), Tf = WT(11, 'feet'), Th = WT(11, 'hammers'), t1 = TB(12);
  const A = SL[1], B = SL[2], mid = A.clone().add(B).multiplyScalar(0.5);
  const base = { tg: mid.clone().add(V(0, 1.35, 0.1)), w: 2.1, yaw: 14, elev: 3, fov: 40 };
shot(t0, 'in', hold(t0, base, [{ T: Tf - 0.03, f: 12, wMul: 0.86, tg: mid.clone().add(V(0, 1.12, 0.1)) }, { T: Th + 0.05, f: 12, wMul: 1.14, tg: mid.clone().add(V(0, 1.3, 0.1)) }], { push: 0.0016, type: 'fs' }),
  (u, t) => { studioDark(1, t); const g = ease(Tf - 0.05, Tf + 0.2, t);
    [DANCERS[1], DANCERS[2]].forEach((c, j) => { const i = j + 1; HF[i].set(g);
      if (t < Th) { const d = dance(c, i, t, { hk: lerp(0.55, 0.3, g) }); place(c, i === 1 ? A : B, 0, 'idle', [[t0, 'grin'], [Tf + 0.1, 'surprised']], t, d); return; }
      // stomp on 'hammers', then: A kicks high (her mallet swings over B's head), B ducks
      const st = ease(Th - 0.25, Th - 0.05, t) * (1 - ease(Th - 0.05, Th + 0.02, t));
      if (i === 1) { const k = ease(Th + 0.06, Th + 0.26, t) * (1 - ease(Th + 0.5, Th + 0.64, t)); place(c, A, RY(10), 'idle', [[Th, 'grin'], [Th + 0.3, 'happy']], t, { still: true, fl: [-0.1, 0.05, 0], fr: [0.1 + 0.65 * k, 0.05 + st * 0.35 + k * 1.05, 0.2 + k * 0.25], hl: [-0.5, 1.7, 0.1], hr: [0.45, 1.55, 0.2] }); }
      else { const dk = ease(Th + 0.1, Th + 0.24, t); if (dk > 0.05) place(c, B, 0, 'kneel', [[Th + 0.12, 'shock']], t, { still: true, hl: [-0.24, 1.72, 0.12], hr: [0.24, 1.72, 0.12] });
        else place(c, B, 0, 'idle', [[Th, 'grin'], [Th + 0.12, 'shock']], t, { still: true, fl: [-0.1, 0.05 + st * 0.35, 0.1 * st], fr: [0.1, 0.05, 0], hl: [-0.5, 1.6, 0.1], hr: [0.5, 1.6, 0.1] }); } }); },
  { place: 'studio', dofType: 'ms', focusOn: DANCERS[1] });
  kick(Th, 1.4); fx(Tf + 0.12, 'sparkle', () => footW(DANCERS[1], 0).add(V(-0.1, 0.25, 0.1)), 0.35); fx(Tf + 0.12, 'sparkle', () => footW(DANCERS[2], 1).add(V(0.1, 0.25, 0.1)), 0.35);
  fx(Th, 'impact', () => footW(DANCERS[1], 1).add(V(0, 0.08, 0.1)), 0.55); fx(Th, 'impact', () => footW(DANCERS[2], 0).add(V(0, 0.08, 0.1)), 0.55); fx(Th, 'dust', () => footW(DANCERS[2], 0), 0.4);
  fx(Th + 0.24, 'impact', () => headOf(DANCERS[2])().add(V(0, 0.3, 0.1)), 0.35); }

// ===================================================================================================================
// [12] "One national team boss said every single athlete will get a concussion. And they all keep smiling."
// B6a "One national team boss said every": the boss at the podium, mic bouquet, camera flashes popping; she leans in on 'every'
{ const t0 = TB(12), Tb = WT(12, 'boss'), Ts = WT(12, 'said'), Te = WT(12, 'every'), t1 = WT(12, 'single');
  const SP = wp(PRESS, M_(PRESS, 'speaker'));
  const base = { tg: SP.clone().add(V(0.2, 1.36, 0.2)), w: 1.75, yaw: 10, elev: 4, fov: 40 };
shot(t0, 'in', hold(t0, base, [{ T: Te - 0.05, f: 12, wMul: 0.88, tg: SP.clone().add(V(0.2, 1.48, 0.1)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const lean = ease(Te - 0.1, Te + 0.1, t); BOSS.setTalk((tt) => tt > Ts - 0.05 && tt < t1 + 0.4 ? BOSS_TALK(tt) : 0);
    place(BOSS, SP, 0, t > Te - 0.1 ? 'point' : 'hold', [[t0, 'neutral'], [Ts, 'focus'], [Te, 'smug']], t, t > Te - 0.1 ? { hr: [0.36, 1.5, 0.45], accents: [Tb, Ts] } : { hl: [-0.3, 1.04, 0.38], hr: [0.3, 1.04, 0.38], accents: [Tb, Ts] });
    BOSS.body.rotation.x += 0.08 * lean;
    // flashes: 5 cameras off the front edges pop in turn
    const FT = [t0 + 0.15, t0 + 0.55, Tb + 0.05, Ts + 0.1, Te + 0.02], FP = [V(-0.75, 1.9, 1.2), V(0.8, 1.2, 1.3), V(-0.85, 1.2, 1.1), V(0.7, 2.0, 1.2), V(-0.6, 1.6, 1.4)];
    FL.forEach((f, i) => { const k = (t - FT[i]) * 30; f.visible = k >= 0 && k < 5; if (f.visible) { f.position.copy(SP).add(FP[i]); f.scale.copy(f.userData.base).multiplyScalar(k < 1 ? 1.2 : 1.2 * (1 - k / 5)); } }); },
  { place: 'press', xf: true, dofType: 'ms', focusOn: BOSS, noFit: true });
  fx(Te + 0.05, 'sparkle', () => headOf(BOSS)().add(V(0.35, 0.25, 0)), 0.4); }

// B6b "single athlete will get a concussion": the whole team lined up on the deck in towels, every one holding an ice pack
// on her head; on 'concussion' they wobble, dizzy stars pop over every head, and they keep grinning
const LINE = [-0.85, 0, 0.85], who_ = [TEAM[1], YOU, TEAM[2]];
{ const t0 = WT(12, 'single'), Ta = WT(12, 'athlete'), Tc = WT(12, 'concussion'), t1 = WT(12, 'And');
  const who = [TEAM[1], YOU, TEAM[2]], LP = (i) => HP(LINE[i], PL.DECK_Y, 1.1 + (i === 1 ? 0.25 : 0));
// MS from the stands side, a little high, looking back over them at the pool: turquoise water behind, no crowd
shot(t0, 'in', hold(t0, { tg: HP(-0.3, 1.5, 1.2), w: 1.65, yaw: 10, elev: 19, fov: 40 }, [{ T: t0 + 0.05, dur: Tc - t0, tg: HP(0.25, 1.58, 1.2) }, { T: Tc - 0.04, f: 12, wMul: 0.88 }], { push: 0.0012, type: 'ms' }),
  (u, t) => { kit({ ice: true, towel: true, iceS: 2.6 }); const wob = ease(Tc - 0.05, Tc + 0.2, t);
    who.forEach((c, i) => { const P = LP(i); if (wob > 0.01) place(c, P, 0, 'sway', [[t0, 'grin'], [Tc + 0.05 + i * 0.03, 'happy']], t, { ph: i * 1.7, still: true, hr: ICE_HAND });
      else place(c, P, 0, 'idle', [[t0, 'grin']], t, { ph: i, hr: ICE_HAND, accents: [Ta + i * 0.05] }); }); },
  { place: 'pool', xf: true, dofType: 'ms', noFit: true, crowd: 0.1, focusOn: YOU, clockAt: V(9, 0.12, -17) });
  [0, 1, 2].forEach(i => { fx(Tc + 0.05 + i * 0.06, 'impact', () => headOf(who_[i])().add(V(0.12, 0.36, 0.15)), 0.3); fx(Tc + 0.22 + i * 0.06, 'sparkle', () => headOf(who_[i])().add(V(0.3, 0.3, 0.15)), 0.22); fx(Tc + 0.4 + i * 0.06, 'sparkle', () => headOf(who_[i])().add(V(-0.28, 0.34, 0.15)), 0.2); }); }
// B7 "And they all keep smiling": back in the water for the final pose: the whole team, ice packs still on, giant identical
// grins, jazz hands up, sparkles, the crowd on its feet
const FIN = [[-1.9, -3.6], [-0.95, -3.2], [0, -2.9], [0.95, -3.2], [1.9, -3.6]];
const finPos = (i) => PL.inWater(HP(FIN[i][0], 0, FIN[i][1]), 0.5);
const FINW = [TEAM[2], TEAM[1], YOU, TEAM[3], TEAM[4]];
{ const t0 = WT(12, 'And'), Ts = WT(12, 'smiling'), t1 = TB(13);
shot(t0, 'in', hold(t0, { tg: HP(0, 0.85, -3.1), w: 2.7, yaw: -12, elev: 5, fov: 40 }, [{ T: Ts - 0.04, f: 12, wMul: 0.82, tg: HP(0, 0.85, -3.0) }], { push: 0.0018, type: 'ws' }),
  (u, t) => { kit({ ice: true, wet: true, iceS: 2.0 }); const up = ease(t0, t0 + 0.35, t);
    FINW.forEach((c, i) => { const jz = Math.sin(t * 9 + i) * 0.05;
      place(c, finPos(i).add(V(0, 0.05 * Math.sin(t * 3 + i), 0)), 0, 'idle', [[t0, 'grin']], t, { still: true, ...PL.eggbeater(t, i), hl: [-0.55 - jz, lerp(1.2, 1.95, up), 0.15], hr: i === 2 ? ICE_HAND : [0.55 + jz, lerp(1.2, 1.95, up), 0.15] }); });
    HW.userData.rings(PL.ringsFor(HALL, FINW, 0.32, 0.9)); },
  { place: 'pool', xf: true, dofType: 'ws', noFit: true, crowd: 1, clockAt: V(9, 0.12, -17) });
  fx(t0 + 0.3, 'sparkle', () => headOf(FINW[0])().add(V(0.3, 0.3, 0)), 0.35); fx(Ts, 'sparkle', () => headOf(FINW[4])().add(V(-0.3, 0.35, 0)), 0.35); fx(Ts + 0.1, 'sparkle', () => headOf(YOU)().add(V(0.35, 0.3, 0)), 0.3); fx(Ts + 0.3, 'sparkle', () => headOf(FINW[1])().add(V(-0.3, 0.2, 0)), 0.3); }

// ===================================================================================================================
// [13] "Comment what you want to know next."
// B8: hold on YOU in the water, ice pack on, the biggest grin, slow push to the end
{ const t0 = TB(13), Tk = WT(13, 'know');
shot(t0, 'in', hold(t0, { tg: finPos(2).add(V(0, 1.5, 0)), w: 1.45, yaw: 12, elev: 4, fov: 40 }, [], { push: 0.0028, type: 'cu' }),
  (u, t) => { kit({ ice: true, wet: true, iceS: 1.8 });
    FINW.forEach((c, i) => place(c, finPos(i).add(V(0, 0.05 * Math.sin(t * 3 + i), 0)), 0, 'idle', [[t0, i === 2 ? 'grin' : 'grin'], [Tk, i === 2 ? 'happy' : 'grin']], t, { still: i !== 2, ...PL.eggbeater(t, i), hl: [-0.55, 1.95, 0.15], hr: i === 2 ? ICE_HAND : [0.55, 1.95, 0.15] }));
    HW.userData.rings(PL.ringsFor(HALL, FINW, 0.32, 0.9)); },
  { place: 'pool', dofType: 'cu', noFit: true, focusOn: YOU, crowd: 0.7, clockAt: V(9, 0.12, -17) });
  fx(t0 + 0.25, 'sparkle', () => headOf(YOU)().add(V(0.32, 0.28, 0)), 0.22); fx(Tk, 'sparkle', () => headOf(YOU)().add(V(-0.3, 0.32, 0)), 0.2); }
}
