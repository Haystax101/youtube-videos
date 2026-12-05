// Ep 028 shots, beats 8-12 (TB(8) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// The explanation (aerial Amazon mouth + plume), a fifth of the world's river water (pie), the fresh layer riding on the
// salt (tank), cream in coffee (cafe), the 1500 caravel, the Sweet Sea payoff. Reusable sets: prototypes/ricks-look/amazonia.js.
// shotplan.md rules: every narrated verb acted on its word, faces front three-quarter, subjects big, clean foreground,
// ~2 shots a sentence, xf only on place / time changes, held shots with a slow push and snap bursts, no whips.
import * as AZ from '../../prototypes/ricks-look/amazonia.js';
import * as PR from '../../prototypes/ricks-look/props.js';
export async function build(X) {
const { THREE, cam, V, clamp, lerp, ease, WT, TB, D2R, RY, makeSticky, M_, wp, mk, std, place, walkTo, S, shot, hold, fromCam, fx, yawTo, headOf, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
// a world point -> the hand target place() wants (o.hl / o.hr are in body space, z squashed by .55, y bent by handY)  (from ep 027)
const handFor = (c, p) => { c.root.updateMatrixWorld(true); const l = c.body.worldToLocal(p.clone()), sx = Math.sign(l.x) || 1;
  const y = l.y < 0.9 ? l.y - 0.01 : (l.y < 1.27 ? (l.y - 0.29) / 0.7 : l.y + 0.13); return [Math.abs(l.x) > 0.12 ? sx * (Math.abs(l.x) - 0.1) / 0.8 : l.x * 0.1 / 0.12 / 0.8, y, l.z / 0.55]; };
// place, then place again with a hand on a world point (the first call sets the body so handFor is right)
const placeH = (c, p, ry, pose, expr, t, o, side, P) => { place(c, p, ry, pose, expr, t, o); place(c, p, ry, pose, expr, t, { ...o, still: true, [side === 'l' ? 'hl' : 'hr']: handFor(c, P) }); };
const seq = (t, list) => { let v = list[0][1]; for (const [tt, x] of list) if (t >= tt) v = x; return v; };

// ---------------- sets ----------------
const AM = X.addSet('amazon', AZ.amazonMouth(THREE, {}));
const PIE = X.addSet('pie', AZ.riverPie(THREE, {}));
const TANK = X.addSet('tank', AZ.layerTank(THREE, {}));
const CAFE = X.addSet('cafe', AZ.cafe(THREE, {}));
const LAND = mk(AM, 'landing'), MOUTH = mk(AM, 'mouth');

// ---------------- cast ----------------
const CAPT = X.addCast(makeSticky(THREE, { seed: 81, costume: { base: '#8a1f2a', vest: '#2a2230', sash: '#e8b84a', buttons: '#e8c86a' }, hat: 'none', beard: '#3a2416', tache: true, tacheC: '#3a2416', boots: '#2a1a14' }));
const HAT = AZ.plumedHat(THREE, {}); CAPT.head.add(HAT); HAT.position.set(0, 0.22, 0.06);
const HAT2 = X.addProp(AZ.plumedHat(THREE, {}));   // the hat in his raised hand
const SAIL = X.addCast(makeSticky(THREE, { seed: 82, costume: { base: '#e8dcc0', belt: '#6a3a1a', trousers: '#3f5a7a' }, hat: 'knit', hatC: '#c8322a' }));
const CREW = [X.addCast(makeSticky(THREE, { seed: 83, costume: { base: '#2f6a9a', belt: '#5a3a1a', trousers: '#d8c8a0' }, hat: 'bandana' })),
  X.addCast(makeSticky(THREE, { seed: 84, costume: { base: '#d8a040', belt: '#5a3a1a', trousers: '#4a4058' }, hat: 'knit', hatC: '#2a5a9a' }))];
const BAR = X.addCast(makeSticky(THREE, { seed: 85, costume: { base: '#f6f3ec', vest: '#2a7a5a', buttons: '#f2c43a' }, hat: 'none', hair: '#3a2416', hairStyle: 'bun' }));

// ---------------- props ----------------
const BOAT = X.addProp(PR.rowboat(THREE, { paint: '#e8402e', band: '#f6efe0' })); BOAT.scale.setScalar(5); BOAT.userData.s0 = 5;
const PIN = X.addProp(AZ.pinSprite(THREE, { text: 'YOU', h: 170 }));
const LAMZ = X.addProp(AZ.labelSprite(THREE, 'AMAZON', { h: 110, fill: '#ffd23a' }));
const SHIP = X.addProp(AZ.caravel(THREE, {})); SHIP.traverse(o => { o.userData.noCheck = true; });
const SD = SHIP.userData, DECK = SD.DECK;
const BUCK = X.addProp(PR.bucket(THREE, {})); BUCK.traverse(o => { o.userData.noCheck = true; });
{ const w = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24).rotateX(-Math.PI / 2), std('#c08440', { roughness: 0.15 })); w.position.y = 0.25; BUCK.add(w); }
const ROPE = X.addProp(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), std('#c8a46e'))); ROPE.userData.noCheck = true;
const CUP = X.addProp(PR.pewterCup(THREE, { wine: false })); CUP.traverse(o => { o.userData.noCheck = true; });
const BANNER = X.addProp(AZ.marDulce(THREE, { w: 3.6, h: 1.1 }));
const rope = (a, b) => { ROPE.visible = true; const d = b.clone().sub(a); ROPE.position.copy(a).add(b).multiplyScalar(0.5); ROPE.scale.set(1, d.length(), 1); ROPE.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
const faceCam = (o) => { o.rotation.y = Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z); };
const mug = CAFE.userData.mug, jug = CAFE.userData.jug, MUGP = mk(CAFE, 'mug');
const toLocal = (o, p) => o.parent.worldToLocal(p.clone());

// the caravel at sea in the plume, heading for the river mouth (-z); it sails slowly forward and rolls on the swell
const SHIP0 = mk(AM, 'caravel');
const ship = (t, speed = 2.2) => { SHIP.visible = true; SHIP.position.copy(SHIP0).add(V(0, 0.05 * Math.sin(t * 1.1), -speed * (t - TB(11)))); SHIP.rotation.set(0.012 * Math.sin(t * 0.9), Math.PI / 2, 0.02 * Math.sin(t * 1.2)); SD.update(t); SHIP.updateMatrixWorld(true); };
const SW = (x, y, z) => SHIP.localToWorld(V(x, y, z));

// ================= [8] "You see, you were floating on the Amazon. It pours a fifth of all the river water on Earth far out to sea."
// B1 "You see, you were floating on the Amazon": the big aerial: jungle coast, the brown plume over blue sea, YOU pinned in the brown; glide toward the mouth
{ const t0 = TB(8), Ta = WT(8, 'Amazon'), t1 = WT(8, 'It');
  const BP = mk(AM, 'boat'), base = { tg: wp(AM, V(130, 0, 330)), w: 1050, yaw: 14, elev: 27, fov: 50 };
shot(t0, 'day', hold(t0, base, [{ T: t0 + 0.15, dur: t1 - t0 - 0.1, tg: wp(AM, V(60, 0, 130)), w: 860, elev: 25 }, { T: Ta - 0.05, f: 14, wMul: 0.9 }], { push: 0.001, type: 'ws' }),
  (u, t) => { AM.userData.setFront(2200); BOAT.visible = true; BOAT.scale.setScalar(13); BOAT.position.copy(BP).add(V(0, 0.1 * Math.sin(t * 2), 0)); BOAT.rotation.set(0, 0.6, 0.03 * Math.sin(t * 1.7));
    PIN.visible = true; PIN.position.copy(BP).add(V(0, 26 + 10 * Math.abs(Math.sin(t * 3.2)) * (1 - ease(t0, t0 + 0.9, t)), 0)); PIN.scale.copy(PIN.userData.base).multiplyScalar(ease(t0 - 0.05, t0 + 0.25, t));
    LAMZ.visible = t > Ta - 0.1; LAMZ.position.copy(wp(AM, V(40, 40, -330))); LAMZ.scale.copy(LAMZ.userData.base).multiplyScalar(ease(Ta - 0.1, Ta + 0.15, t) * (1 + 0.03 * Math.sin(t * 5))); },
  { place: 'amazon', xf: true, dofType: 'ws', noFit: true });
  fx(t0 + 0.05, 'sparkle', () => BP.clone().add(V(0, 40, 0)), 60); fx(Ta, 'sparkle', () => wp(AM, V(40, 40, -330)), 120); }

// B2 "It pours a fifth of all the river water on Earth": the pie of all the world's river water; the brown Amazon slice fills and slides out: 1/5
{ const t0 = WT(8, 'It'), Tp = WT(8, 'pours'), Tf = WT(8, 'fifth'), Ta = WT(8, 'all'), t1 = WT(8, 'Earth') - 0.05;
  const base = fromCam(PIE, PIE.userData.cams.wide, 40), PU = PIE.userData;
shot(t0, 'day', hold(t0, base, [{ T: Tf - 0.05, f: 14, wMul: 0.8, tg: mk(PIE, 'slice').add(V(0, 0.4, 0)) }, { T: Ta, dur: t1 - Ta, wMul: 1.18, tg: mk(PIE, 'centre').add(V(0, 0.3, 0)) }], { push: 0.0015, type: 'fs' }),
  (u, t) => { const fill = ease(Tp - 0.1, Tf + 0.05, t), pour = ease(t0, Tp, t) * (1 - ease(Tf + 0.1, Tf + 0.35, t));
    PU.update(t, { fill, pour, pop: ease(Tf, Tf + 0.3, t) }); PU.labels.LO.visible = t > Ta - 0.05; PU.labels.LO.scale.copy(PU.labels.LO.userData.base).multiplyScalar(ease(Ta - 0.05, Ta + 0.15, t)); },
  { place: 'pie', xf: true, dofType: 'ws', noFit: true });
  fx(Tf + 0.05, 'impact', () => mk(PIE, 'slice').add(V(0, 0.5, 0)), 1.2); fx(Tf + 0.2, 'sparkle', () => mk(PIE, 'slice').add(V(0.4, 1.3, 0)), 1.4); }

// B3 "far out to sea": back over the sea, low: the brown front pushes out across the blue toward us
{ const t0 = WT(8, 'Earth') - 0.05, t1 = TB(9);
  const base = { tg: wp(AM, V(520, 0, 1750)), w: 1500, yaw: 62, elev: 26, fov: 50 };
shot(t0, 'day', hold(t0, base, [{ T: t0 + 0.05, dur: t1 - t0, wMul: 0.92, tg: wp(AM, V(560, 0, 1900)) }], { push: 0.001, type: 'ws' }),
  (u, t) => { AM.userData.setFront(lerp(1250, 2350, ease(t0 - 0.1, t1 + 0.1, t))); },
  { place: 'amazon', xf: true, dofType: 'ws', noFit: true }); }

// ================= [9] "Fresh water is lighter than salt water, so it rides on top of the ocean in a thin layer."
// B4 "Fresh water is lighter than salt water": the tank: brown fresh water pours in from the bank on the left and floats; LIGHTER arrows
{ const t0 = TB(9), Tl = WT(9, 'lighter'), Ts = WT(9, 'salt'), t1 = WT(9, 'so');
  const base = { tg: wp(TANK, V(-0.7, 2.25, 0)), w: 4.4, yaw: 4, elev: 6, fov: 40 }, TU = TANK.userData;
shot(t0, 'day', hold(t0, base, [{ T: Tl - 0.05, f: 14, w: 3.0, tg: mk(TANK, 'left').add(V(0.9, -0.4, 0)) }, { T: Ts - 0.05, f: 16, w: 4.0, tg: mk(TANK, 'centre').add(V(-0.3, 0.4, 0)) }], { push: 0.0015, type: 'fs' }),
  (u, t) => { TU.update(t, { k: lerp(0.04, 0.3, ease(t0, t1, t)), pour: 1, arrows: ease(Tl - 0.1, Tl + 0.2, t) }); },
  { place: 'tank', xf: true, dofType: 'ws', noFit: true });
  fx(Tl, 'sparkle', () => mk(TANK, 'left').add(V(0.8, 0.8, 0.5)), 0.6); }
// B5 "so it rides on top of the ocean in a thin layer": the fresh layer slides right across the top, the little boat riding on it; THIN LAYER
{ const t0 = WT(9, 'so'), Tr = WT(9, 'rides'), Tt = WT(9, 'thin'), t1 = TB(10);
  const TU = TANK.userData, SURF = TU.size.SURF;
shot(t0, 'day', hold(t0, { tg: wp(TANK, V(-0.5, SURF - 0.1, 0)), w: 3.4, yaw: 14, elev: 6, fov: 40 }, [{ T: Tr, dur: Tt - Tr, tg: wp(TANK, V(0.3, SURF - 0.05, 0)), w: 3.2 }, { T: Tt - 0.05, f: 14, w: 2.6, tg: wp(TANK, V(0.6, SURF - 0.45, 0)) }], { push: 0.0015, type: 'ms' }),
  (u, t) => { TU.update(t, { k: lerp(0.3, 0.97, ease(Tr - 0.15, Tt, t)), pour: 1 - ease(Tt, t1, t) * 0.6, arrows: 0, thin: ease(Tt - 0.05, Tt + 0.2, t) }); },
  { place: 'tank', dofType: 'ws', noFit: true });
  fx(Tt, 'sparkle', () => wp(TANK, V(1.3, SURF + 0.2, 0.6)), 0.5); }

// ================= [10] "It's like cream poured into coffee. It sits on top for ages before it mixes in."
const BP0 = mk(CAFE, 'barista'), MT = () => MUGP.clone().add(V(0, mug.userData.H * 2.0, 0));   // mug top (scale 2)
const holdJug = (t, P, tilt) => { jug.position.copy(toLocal(jug, P)); jug.rotation.set(0, 0, -tilt); };
// B6 "It's like cream poured into coffee": the barista tips the cream jug over the glass mug of black coffee; the cream pours in
{ const t0 = TB(10), Tc = WT(10, 'cream'), Tp = WT(10, 'poured'), Tco = WT(10, 'coffee'), t1 = WT(10, 'It');
shot(t0, 'in', hold(t0, { tg: BP0.clone().add(V(-0.12, 1.36, 0.25)), w: 1.55, yaw: 18, elev: 15, fov: 40 }, [{ T: Tp - 0.05, f: 14, w: 1.1, tg: MUGP.clone().add(V(0.2, 0.45, -0.05)) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { const up = ease(t0 + 0.1, Tp - 0.05, t), tilt = ease(Tp - 0.1, Tp + 0.15, t) * 1.25 * (1 - ease(t1 - 0.25, t1, t));
    const rest = BP0.clone().add(V(-0.32, 1.15, 0.35)), over = MT().add(V(-0.1, 0.13, 0.03)), P = rest.lerp(over, up);
    placeH(BAR, BP0, 0, 'idle', [[t0, 'happy'], [Tc, 'focus'], [Tco, 'smug']], t, {}, 'r', P);
    holdJug(t, hw(BAR, 'r').add(V(0.02, -0.08, 0.02)), tilt);
    const pour = ease(Tp, Tp + 0.08, t) * (1 - ease(t1 - 0.3, t1 - 0.1, t)); mug.userData.set({ cream: ease(Tp + 0.05, t1 - 0.2, t), pour }); },
  { place: 'cafe', xf: true, focusOn: BAR, dofType: 'ms' });
  fx(Tp + 0.15, 'splash', () => MT(), 0.18); }
// B7 "It sits on top for ages": insert of the glass: a thick white layer floating on the black coffee
{ const t0 = WT(10, 'It'), Ts = WT(10, 'sits'), Ta = WT(10, 'ages'), t1 = WT(10, 'before');
shot(t0, 'in', hold(t0, { tg: MUGP.clone().add(V(0, 0.2, 0)), w: 0.6, yaw: 8, elev: 6, fov: 40 }, [{ T: Ts - 0.05, f: 14, w: 0.44, tg: MUGP.clone().add(V(0, 0.22, 0)) }, { T: Ta, f: 16, wMul: 0.9 }], { push: 0.0016, type: 'insert' }),
  (u, t) => { mug.userData.set({ cream: 1 }); holdJug(t, MUGP.clone().add(V(0.4, 0, -0.1)), 0); place(BAR, BP0, 0, 'hips', 'smug', t, { calm: true }); },
  { place: 'cafe', dofType: 'insert', noFit: true });
  fx(Ts + 0.1, 'sparkle', () => MT().add(V(0.08, 0.02, 0.1)), 0.12); }
// B8 "before it mixes in": she stirs with a spoon; the cream swirls into milky brown; she lifts it and sips, delighted
{ const t0 = WT(10, 'before'), Tm = WT(10, 'mixes'), Ti = WT(10, 'in'), t1 = TB(11);
shot(t0, 'in', hold(t0, { tg: BP0.clone().add(V(-0.14, 1.28, 0.3)), w: 1.2, yaw: 16, elev: 8, fov: 40 }, [{ T: Tm - 0.05, f: 12, wMul: 0.86 }], { push: 0.002, type: 'ms' }),
  (u, t) => { const stir = Math.max(0, t - t0 - 0.05) * 2.4, mix = ease(Tm - 0.15, Ti + 0.05, t), lift = ease(Ti + 0.02, t1 - 0.02, t);
    holdJug(t, MUGP.clone().add(V(0.4, 0, -0.1)), 0);
    if (lift < 0.01) { const a = stir * Math.PI * 2, P = MT().add(V(Math.cos(a) * 0.04, 0.12, Math.sin(a) * 0.04)); placeH(BAR, BP0, 0, 'idle', [[t0, 'focus'], [Tm, 'surprised']], t, {}, 'r', P); mug.position.copy(toLocal(mug, MUGP)); }
    else { const P = MUGP.clone().lerp(headOf(BAR)().add(V(0.06, -0.38, 0.22)), lift); placeH(BAR, BP0, 0, 'idle', 'happy', t, {}, 'r', P.clone().add(V(0.08, 0.12, 0))); mug.position.copy(toLocal(mug, P)); }
    mug.userData.set({ cream: 1, mix, stir, spoon: lift < 0.01 ? 1 : 0 }); },
  { place: 'cafe', focusOn: BAR, dofType: 'ms' });
  fx(Tm + 0.1, 'sparkle', () => MT().add(V(0, 0.05, 0.05)), 0.15); fx(Ti + 0.2, 'sparkle', () => headOf(BAR)().add(V(0.25, 0.2, 0)), 0.3); }

// ================= [11] "Five hundred years ago, a Spanish captain found this fresh water at sea and followed it to land."  (label 1500)
// B9 "Five hundred years ago": a Spanish caravel under full sail, red crosses, ploughing through the brown water
{ const t0 = TB(11), t1 = WT(11, 'a');
shot(t0, 'day', (un) => { const t = t0 + un; ship(t); const c = SW(1.5, 6.5, 0); return X.frame(c, lerp(21, 18, clamp(un / (t1 - t0))), 128, 6, 40); },
  (u, t) => { ship(t); [CAPT, SAIL, ...CREW].forEach((c, i) => place(c, SW([-3.2, 3.6, 0.5, -1.5][i], DECK, [0.6, -0.5, 1.0, -1.0][i]), RY(-90), i ? 'idle' : 'hips', 'neutral', t + i, { calm: true })); },
  { place: 'amazon', xf: true, dofType: 'fs', noFit: true });
  S.at(-1).camf.sec = true;
  fx(t0 + 0.3, 'splash', () => SW(SD.Ls / 2 + 0.5, 0.3, 0), 1.2); }
// B10 "a Spanish captain found this fresh water at sea": on deck, a sailor hauls up a bucket of brown sea; the captain tastes it from his palm: fresh!
const RX = -1.2, RZ = SD.hw(-1.2);
{ const t0 = WT(11, 'a'), Tc = WT(11, 'captain'), Tf = WT(11, 'found'), Tfr = WT(11, 'fresh'), Tw = WT(11, 'water'), t1 = WT(11, 'and');
  const tgL = V(RX, DECK + 1.5, RZ - 0.6);
shot(t0, 'day', (un) => { const t = t0 + un; ship(t); const f = X.frame(SW(tgL.x, tgL.y, tgL.z), lerp(2.6, 2.3, clamp(un / 1.2)) * (t > Tfr - 0.05 ? lerp(1, 0.72, ease(Tfr - 0.05, Tfr + 0.35, t)) : 1), -90 + 26, 4, 40); return f; },
  (u, t) => { ship(t);
    // the sailor hauls the bucket up hand over hand, then sets it on the rail cap
    const SP = SW(RX + 0.55, DECK, RZ - 0.62), up = ease(t0, Tc + 0.35, t), BK = SW(RX + 0.15, lerp(DECK - 1.2, SD.TOPB + 0.02, up), RZ + lerp(0.45, 0.05, up));
    BUCK.visible = true; BUCK.position.copy(BK); BUCK.rotation.set(0, 0.3, 0.1 * (1 - up) * Math.sin(t * 6)); BUCK.scale.setScalar(1.3);
    const pull = Math.sin((t - t0) * 9) * (1 - ease(Tc + 0.2, Tc + 0.4, t));
    if (up < 0.98) { place(SAIL, SP, RY(-90), 'idle', 'focus', t, { still: true, hl: [-0.18, 1.2 + pull * 0.18, 0.35], hr: [0.18, 1.2 - pull * 0.18, 0.35] }); rope(BK.clone().add(V(0, 0.55, 0)), hw(SAIL, 'l')); }
    else { place(SAIL, SP, RY(-90), 'point', [[Tc, 'smug'], [Tw, 'grin']], t, {}); ROPE.visible = false; }
    // the captain dips his hand in on 'found', brings it to his lips on 'fresh', eyes wide
    const CP = SW(RX - 0.55, DECK, RZ - 0.6), dip = ease(Tf - 0.2, Tf + 0.05, t), sip = ease(Tfr - 0.25, Tfr, t);
    const IN = BK.clone().add(V(0, 0.33, 0)), MO = () => headOf(CAPT)().add(SW(0, 0, 0).sub(SW(0, 0, -0.3))).add(V(0, -0.3, 0));
    place(CAPT, CP, RY(-90), 'idle', [[t0, 'neutral'], [Tc, 'focus'], [Tfr + 0.05, 'shock'], [Tw + 0.3, 'grin']], t, {});
    if (dip > 0.01) { const P = sip > 0 ? IN.clone().lerp(MO(), sip) : CAPT.handWorld('r', V(0, 0, 0)).lerp(IN, dip); placeH(CAPT, CP, RY(-90), 'idle', [[t0, 'neutral'], [Tc, 'focus'], [Tfr + 0.05, 'shock'], [Tw + 0.3, 'grin']], t, {}, 'r', P); } },
  { place: 'amazon', focusOn: CAPT, dofType: 'ms', noFit: true });
  S.at(-1).camf.sec = true;
  fx(Tc + 0.35, 'splash', () => BUCK.position.clone().add(V(0, 0.45, 0)), 0.35); fx(Tfr + 0.05, 'impact', () => headOf(CAPT)().add(V(0, 0.35, 0)), 0.5); fx(Tw + 0.1, 'sparkle', () => headOf(CAPT)().add(V(0.3, 0.25, 0)), 0.4); }
// B11 "and followed it to land": the caravel runs on through the brown water toward the jungle coast; the captain points ahead from the bow, the crew cheer
{ const t0 = WT(11, 'and'), Tfo = WT(11, 'followed'), Tl = WT(11, 'land'), t1 = TB(12);
// camera out over the water just ahead of the bow, low and a little to starboard, looking back up at him: head and torso
// big, the red-cross sails, crew and sky behind; he swings his arm out to point past the lens at the land ahead
const CX = SD.Ls / 2 - 1.55;
shot(t0, 'day', (un) => { const t = t0 + un, k = ease(t0, t1, t); ship(t); const c = SW(CX, DECK + 1.72, 0.05); return X.frame(c, lerp(1.75, 1.55, k) * (t > Tl - 0.05 ? lerp(1, 0.88, ease(Tl - 0.05, Tl + 0.25, t)) : 1), 180 - 32, lerp(15, 17, k), 62); },
  (u, t) => { ship(t); const pt = t > Tfo - 0.12, Y = 0;
    place(CAPT, SW(CX, DECK + Y, 0.05), RY(180 - 30), pt ? 'point' : 'hips', [[t0, 'grin'], [Tfo, 'focus'], [Tl, 'happy']], t, pt ? { hr: [lerp(0.3, 0.7, ease(Tfo - 0.12, Tfo + 0.15, t)), lerp(1.2, 1.74, ease(Tfo - 0.12, Tfo + 0.15, t)), 0.42] } : {});
    place(SAIL, SW(CX - 2.3, DECK, -0.55), RY(180 - 10), t > Tfo + 0.1 ? 'cheer' : 'wave', 'grin', t, { ph: 1 });
    place(CREW[0], SW(CX - 2.9, DECK, 0.75), RY(180 - 30), t > Tl - 0.1 ? 'cheer' : 'point', 'happy', t + 0.4, { ph: 2 });
    place(CREW[1], SW(CX - 4.2, DECK, -0.2), RY(180 - 15), 'cheer', 'grin', t + 0.8, { ph: 3 }); },
  { place: 'amazon', xf: false, focusOn: CAPT, dofType: 'ms', noFit: true });
  S.at(-1).camf.sec = true;
  fx(Tl, 'sparkle', () => headOf(CAPT)().add(V(0.4, 0.3, 0)), 0.6); fx(Tl + 0.2, 'sparkle', () => headOf(CREW[0])().add(V(0.3, 0.3, 0)), 0.5); }

// ================= [12] "He named the river the Sweet Sea. The biggest river on Earth was found by a sailor tasting the ocean."
const gnd = (p) => { const l = AM.worldToLocal(p.clone()); p.y = AM.userData.heightAt(l.x, l.z) + AM.position.y; return p; };
const CPL = gnd(LAND.clone().add(V(1.6, 0, 0))), CRY = RY(-90);
// B12 "He named the river the Sweet Sea": on the river bank, jungle and macaws; he lifts his hat high and MAR DULCE unfurls over the river
{ const t0 = TB(12), Tn = WT(12, 'named'), Tsw = WT(12, 'Sweet'), t1 = WT(12, 'The', 3);
  const base = fromCam(AM, AM.userData.cams.landing, 40);
// big MS on him raising the hat on 'named'; on 'Sweet' the camera eases up and out to the MAR DULCE banner unfurling
// right above him, square to the lens and fully readable
const YW = -76, AW = V(-Math.sin((YW * Math.PI / 180)), 0, -Math.cos((YW * Math.PI / 180))), BNP = CPL.clone().add(AW.clone().multiplyScalar(0.9)).add(V(0, 3.25, 0));
shot(t0, 'day', hold(t0, { ...base, tg: CPL.clone().add(V(0, 1.85, 0)), w: 1.85, yaw: YW, elev: 6 }, [{ T: Tn - 0.05, f: 12, wMul: 0.9 }, { T: Tsw - 0.1, dur: 0.45, tg: CPL.clone().add(V(0, 2.55, 0)).add(AW.clone().multiplyScalar(0.5)), w: 4.1, elev: 8 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const up = ease(Tn - 0.1, Tn + 0.25, t); HAT.visible = up < 0.05;
    if (up >= 0.05) { place(CAPT, CPL, CRY, 'raise', [[t0, 'smug'], [Tsw, 'happy']], t, { hr: [0.3, lerp(1.2, 1.84, up), 0.2] }); HAT2.visible = true; HAT2.position.copy(hw(CAPT, 'r')).add(V(0, 0.08, 0)); faceCam(HAT2); HAT2.rotation.z = -0.3; HAT2.scale.set(1, 1, 0.42); }
    else place(CAPT, CPL, CRY, 'hips', 'smug', t, {});
    const bk = ease(Tsw - 0.15, Tsw + 0.35, t); BANNER.visible = bk > 0.01; BANNER.position.copy(BNP).add(V(0, 0.04 * Math.sin(t * 2), 0)); BANNER.rotation.set(0, (YW * Math.PI / 180), 0.02 * Math.sin(t * 1.5)); BANNER.userData.setK(bk, t); },
  { place: 'amazon', xf: true, focusOn: CAPT, dofType: 'ws', sunYaw: -1, noFit: true });
  fx(Tn + 0.2, 'sparkle', () => hw(CAPT).add(V(0, 0.35, 0)), 0.5); fx(Tsw + 0.25, 'sparkle', () => BNP.clone().add(V(0, 0.4, 1.9)), 0.8); fx(Tsw + 0.4, 'sparkle', () => BNP.clone().add(V(0, 0.4, -1.9)), 0.8); }
// B13 "The biggest river on Earth": high over the whole vast river mouth, jungle either side, the plume pouring out to sea (slow push)
{ const t0 = WT(12, 'The', 3), t1 = WT(12, 'was');
shot(t0, 'day', hold(t0, { tg: wp(AM, V(-40, 0, -200)), w: 1150, yaw: -30, elev: 30, fov: 50 }, [{ T: t0 + 0.1, dur: t1 - t0, wMul: 0.82, elev: 27 }], { push: 0, type: 'ws' }),
  (u, t) => { AM.userData.setFront(2600); place(CAPT, CPL, CRY, 'point', 'grin', t, {}); BANNER.visible = true; BANNER.userData.setK(1, t); HAT.visible = true; },
  { place: 'amazon', dofType: 'ws', noFit: true });
  fx(t0 + 0.9, 'sparkle', () => wp(AM, V(0, 60, -200)), 90); }
// B14 "was found by a sailor tasting the ocean.": CU at the water's edge: he dips a cup in the river, sips it, and breaks into a big satisfied grin to the end
{ const t0 = WT(12, 'was'), Ts = WT(12, 'sailor'), Tt = WT(12, 'tasting'), To = WT(12, 'ocean');
  const KP = gnd(LAND.clone().add(V(2.4, 0, 0.6)));
shot(t0, 'day', hold(t0, { tg: KP.clone().add(V(0, 1.6, 0)), w: 1.45, yaw: -90 + 22, elev: 3, fov: 40 }, [{ T: Tt - 0.05, f: 14, wMul: 0.84, tg: KP.clone().add(V(0, 1.68, 0)) }], { push: 0.002, type: 'cu' }),
  (u, t) => { HAT.visible = true; const E = [[t0, 'focus'], [Tt + 0.1, 'happy'], [To, 'grin']];
    const dip = ease(t0, t0 + 0.3, t) * (1 - ease(Ts - 0.3, Ts, t)), sip = ease(Tt - 0.2, Tt + 0.05, t) * (1 - ease(To + 0.05, To + 0.3, t));
    const low = [0.3, 0.55, 0.45], chest = [0.2, 1.12, 0.4], mouth = [0.1, 1.42, 0.31], P = dip > 0 ? low.map((v, i) => lerp(chest[i], v, dip)) : chest.map((v, i) => lerp(v, mouth[i], sip));
    place(CAPT, KP, CRY, 'idle', E, t, { hr: P, still: sip > 0.1 });
    CUP.visible = true; CUP.scale.setScalar(2.0); CUP.position.copy(hw(CAPT, 'r')).add(V(0, -0.07, 0)); faceCam(CUP); CUP.rotation.z = sip * 0.6; },
  { place: 'amazon', focusOn: CAPT, dofType: 'cu', sunYaw: -1, noFit: true });
  fx(To, 'sparkle', () => headOf(CAPT)().add(V(0.32, 0.22, 0)), 0.45); fx(To + 0.25, 'sparkle', () => headOf(CAPT)().add(V(-0.3, 0.3, 0)), 0.35); }
}
