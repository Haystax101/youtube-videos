// Ep 034 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time order.
// [7]  B1  the beach: two big grown rivals stare at the dripping teenager in disbelief; a "?" pops.
// [8]  B2a (xf) Budapest, the Danube: the boy (13) alone at the top of the quay steps, the Chain Bridge and the parliament
//      across the river; AGE 13 pops. B2b low by the water: his father's bowler and a little wreath float past below him.
//      B3  the boy swims hard up the river toward us, determined.
// [9]  B4a the beach: you in a blanket tell a reporter, who scribbles; a giant balance pops up behind you on 'will'.
//      B4b the WILL TO LIVE pan slams down on 'beat', WIN flies up on 'win'.
// [10] B5  a track race: a runner sprints to the tape with a cartoon bear right behind him, the pack scattering.
// [11] B6  (xf) the royal banquet: the Crown Prince leans in and asks; CROWN PRINCE pops. B7 you answer deadpan, the
//      guests laugh, one knocks over his wine.
// [12] B8a (xf) Budapest 1930: older you at the pool unrolls the blueprint; B8b the pool full of swimmers, a diver.
// [13] B9  (xf) back on the 1896 boat edge: you look down at the waves, then at us, eyebrows up. Hold to the end.
// Reusable sets / props: prototypes/ricks-look/seaswim.js. Agent A's cast and bay (X.P034) are used when present; stand-ins
// otherwise (A's athens1896.js specs if it loads, else seaswim.js stand-ins). Every value is a pure function of t.
import * as SS from '../../prototypes/ricks-look/seaswim.js';
import * as PL from '../../prototypes/ricks-look/pool.js';
import * as HO from '../../prototypes/ricks-look/hospital.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, mk, wp, place, walkTo, shot, hold, fx, headOf, yawTo, frame, DUR, S, D2R } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
let AT = null; try { AT = await import('../../prototypes/ricks-look/athens1896.js'); } catch (e) { AT = null; }
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const LABS = [];
const lab = (text, o = {}) => { const s = HO.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#17121c', bg: o.bg === undefined ? '#ffd23a' : o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = HO.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; LABS.push(s); return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); s.userData.shieldCard.visible = s.visible; };
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const PA = X.P034 || null;
const bare = () => { if (PA && PA.props0) PA.props0(); };
const fn = (f, d) => (typeof f === 'function' ? f : d);

// ---------------- cast ----------------
const YSPEC = (AT && fn(AT.youSpec, null) && AT.youSpec()) || SS.youSpec();
const YOU = PA?.YOU_G || PA?.YOU || X.addCast(makeSticky(THREE, YSPEC));
const YB = PA?.YOU?.spec || YSPEC;
const rivalSp = (i) => (AT && typeof AT.rivalSpec === 'function') ? AT.rivalSpec(i) : SS.rivalSpec(40 + i, i ? { base: '#2a2a32', stripe: '#f2f0e8', hair: '#5a3418', hairStyle: 'side' } : { base: '#1f3a6a' });
const RIV = [0, 2].map(i => PA?.RIVALS?.[i] || X.addCast(makeSticky(THREE, rivalSp(i)))); if (!PA?.RIVALS) RIV.forEach(c => c.root.scale.setScalar(1.1));
const REP = X.addCast(makeSticky(THREE, SS.reporterSpec()));
const BOY = X.addCast(makeSticky(THREE, SS.boySpec())); BOY.root.scale.setScalar(0.82);
const BOYS = X.addCast(makeSticky(THREE, { ...SS.boySpec(), hat: 'none', costume: { base: '#f6f4ee', stripes: '#2a4a8a', stripeN: 6, trousers: '#2a4a8a', seed: 13 } })); BOYS.root.scale.setScalar(0.82); PL.hideShadows(BOYS);
const YDIN = X.addCast(makeSticky(THREE, { ...YB, hat: 'none', costume: { base: '#f6f4ee', coat: '#1e1c22', vest: '#f6f4ee', cravat: '#17121c', buttons: '#2a2a30', seed: 3 }, legC: '#1e1c22', shoe: '#141218', drawExtra: undefined, faceKey: undefined }));
const ARCH = X.addCast(makeSticky(THREE, SS.architectSpec(YB)));
const RUN = [X.addCast(makeSticky(THREE, SS.runnerSpec(51, { sash: '#d8302a', tache: false }))), X.addCast(makeSticky(THREE, SS.runnerSpec(52, { shorts: '#5a2a2a' }))), X.addCast(makeSticky(THREE, SS.runnerSpec(53, { shorts: '#2a4a2a' })))];
const PRINCE = X.addCast(makeSticky(THREE, SS.princeSpec()));
const GUE = [X.addCast(makeSticky(THREE, SS.guestSpec(2, { lady: true }))), X.addCast(makeSticky(THREE, SS.guestSpec(1, { lady: false }))), X.addCast(makeSticky(THREE, SS.guestSpec(4, { lady: true, dress: '#e8a020' })))];
const SWIM = [0, 1, 2, 3].map(i => { const c = makeSticky(THREE, SS.swimmer30Spec(60 + i)); PL.hideShadows(c); return X.addCast(c); });
const DIVER = X.addCast(makeSticky(THREE, SS.swimmer30Spec(66, { cap: '#ffffff', suit: '#c8302a' })));
const BEAR = X.addBeast(SS.bear(THREE, {}));

// ---------------- sets ----------------
// the 1896 beach (A's bay when present) and the boat
const findSet = (kind) => Object.values(X.SETS).find(g => g.userData.kind === kind) || null;
let BAY = PA?.W || PA?.sets?.bay || null;
let BEACH = BAY, BEACH_OWN = false;
if (!BEACH) { BEACH = X.addSet('b_beach', SS.beachStandIn(THREE, {})); BEACH_OWN = true; }
const BEN = nameOf(BEACH), BM = BEACH.userData.marks;
const bpt = (xl, zl) => PA?.G ? PA.G(xl, zl) : wp(BEACH, V(xl, BEACH.userData.groundY(zl), zl));   // a world point on the sand
const B0 = BEACH_OWN ? V(BM.you.x, 0, BM.you.z) : (BM.beachYou ? V(BM.beachYou.x, 0, BM.beachYou.z) : V(2.5, 0, 2));
const SO = PA?.so ? PA.so({ seaC: V(0, 0, -22), seaAmp: 0.7 }) : {};
// beach staging frame: the camera looks along the beach from yaw BA (crowd on the left, sea on the right); stage(sx, sz) is
// a sand point sx to screen-right and sz toward the camera from B0; people face the lens at yaw BA
const BA = BEACH_OWN ? 96 : 14, BAR = BA * D2R, BR_ = V(Math.cos(BAR), 0, -Math.sin(BAR)), BZ_ = V(Math.sin(BAR), 0, Math.cos(BAR));
if (!BEACH_OWN) B0.set(0.6, 0, 2.9);
const stage = (sx, sz) => { const q = B0.clone().addScaledVector(BR_, sx).addScaledVector(BZ_, sz); return bpt(q.x, q.z); };   // A's sea options (spread into beach / boat shots)
const DAN = X.addSet('b_danube', SS.danubeBank(THREE, {}));
const TRK = X.addSet('b_track', SS.trackSet(THREE, {}));
const HALL = X.addSet('b_hall', SS.banquetHall(THREE, {}));
const POOL = X.addSet('b_pool', SS.pool1930(THREE, {}));
let BOATSET = BAY, BOAT = PA?.props?.BOAT || null, BOAT_OWN = false;
if (!BAY || !BOAT || !PA?.ride) { BOATSET = X.addSet('b_boat', SS.boatStandIn(THREE, {})); BOAT_OWN = true; BOAT = null; }
const BON = nameOf(BOATSET);

// ---------------- props ----------------
const QM = X.addProp(HO.label(THREE, '?', { h: 0.62, fill: '#ffffff', stroke: '#17121c' })); QM.material.depthTest = false; QM.renderOrder = 41;
const QSH = X.addProp(HO.inkShield(THREE, QM));
const L_13 = lab('AGE 13', { h: 0.32 });
const L_CP = lab('CROWN PRINCE', { h: 0.2 });
const L_1930 = lab('1930', { h: 0.3 });
const HAT = X.addProp(SS.floatingHat(THREE));
const PAD = X.addProp(SS.notepad(THREE));
const SCALE = X.addProp(SS.balance(THREE));
const BP = X.addProp(SS.blueprint(THREE, {}));
const BL_AT = !!(AT && typeof AT.blanket === 'function'); const BLANKET = X.addProp(BL_AT ? AT.blanket(THREE) : PL.towel(THREE, { color: '#8a5a3a', stripe: '#f2e6c8' }));
const SPL = [0, 1, 2].map(i => X.addProp(PL.splash(THREE, { seed: 3 + i })));
const STREAM = X.addProp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 1, 8), new THREE.MeshStandardMaterial({ color: '#a8142a', roughness: 0.2 })); m.position.y = -0.5; g.add(m); g.userData.noCheck = true; m.userData.noCheck = true; return g; })());
const PUDDLE = X.addProp((() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#a8142a', roughness: 0.25 })); m.userData.noCheck = true; m.userData.inkClass = 'hidden'; return m; })());
const blanketOn = (c) => { BLANKET.visible = true; c.root.updateMatrixWorld(true); c.body.updateMatrixWorld(true);
  c.body.getWorldPosition(BLANKET.position); c.body.getWorldQuaternion(BLANKET.quaternion); BLANKET.position.add(V(0, (BL_AT ? 0 : 1.37) * c.root.scale.y, 0).applyQuaternion(BLANKET.quaternion)); BLANKET.scale.setScalar(c.root.scale.x); };
const setUpd = (G, t, s) => { if (G.userData.update) G.userData.update(t, s); };

// ===================================================================================================================
// [7] "So how did a teenager beat grown men in water that cold?"
// B1: the beach just after the finish: you in the middle, dripping, hands on knees then up straight, grinning tiredly;
//     the two big grown rivals either side and a step behind turn to stare at you, shocked; "?" pops over on 'how'.
{ const t0 = TB(7), Th = WT(7, 'how'), Tt = WT(7, 'teenager'), Tg = WT(7, 'grown'), Tc = WT(7, 'cold'), t1 = TB(8);
  const PY = stage(0, 0), PA_ = stage(-1.2, -1.0), PB_ = stage(1.25, -1.1);
shot(t0, 'day', hold(t0, { tg: PY.clone().add(V(0, 1.5, 0)).addScaledVector(BZ_, -0.4), w: 3.4, yaw: BA, elev: 13, fov: 40 }, [{ T: Tg - 0.04, f: 12, wMul: 0.88 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); if (BEACH_OWN) setUpd(BEACH, t, { crowd: 0.7 });
    const up = ease(Th, Th + 0.5, t);
    place(YOU, PY, BAR, up > 0.5 ? 'hips' : 'slump', [[t0, 'sleepy'], [Tt, 'grin']], t, { accents: [Tt] });
    place(RIV[0], PA_, BAR + 0.6, 'idle', [[t0, 'surprised'], [Tg, 'shock']], t, { accents: [Th, Tg], look: 0.4 });
    place(RIV[1], PB_, BAR - 0.6, 'head', [[t0, 'shock'], [Tc, 'sceptical']], t, { accents: [Tg], look: 0.4 });
    const q = pop(Th, t); QM.visible = q > 0.01; QM.position.copy(PY).add(V(0, 2.75, 0)).addScaledVector(BZ_, -0.6); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.08 * Math.sin(t * 6)))); QSH.visible = QM.visible; },
  { place: BEN, dofType: 'ms', focusOn: YOU, noDutch: true, ...SO, crowd: 0.7 });
}

// ===================================================================================================================
// [8] "You see, when you were thirteen, your father drowned in the Danube river, and you decided to become a strong swimmer."
const DM = DAN.userData.marks, WY = DAN.userData.waterY;
const BOYP = mk(DAN, 'boy');
const hatAt = (t) => wp(DAN, V(1.25 + 0.14 * (t - TB(8)), WY + 0.12, -3.9 - 0.03 * (t - TB(8))));
const hatOn = (t) => { HAT.visible = true; HAT.position.copy(hatAt(t)); HAT.rotation.set(0, 0, 0); HAT.userData.set(t); };
// B2a: (xf) the quay at the Danube, the Chain Bridge and the parliament across the river behind; the boy at the top of
//      the steps looks down at the water, sad; AGE 13 pops on 'thirteen'
{ const t0 = TB(8), Tth = WT(8, 'thirteen'), t1 = WT(8, 'father');
shot(t0, 'day', hold(t0, { tg: BOYP.clone().add(V(-0.2, 1.1, -0.3)), w: 2.4, yaw: 38, elev: 6, fov: 40 }, [{ T: Tth - 0.04, f: 14, wMul: 0.86 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { setUpd(DAN, t); hatOn(t);
    place(BOY, BOYP, yawTo(BOYP, hatAt(t)) * 0.85, 'idle', [[t0, 'sad']], t, { calm: true, look: 0.5 });
    showLab(L_13, BOYP.clone().add(V(-0.55, 1.95, -0.2)), pop(Tth, t)); },
  { place: 'b_danube', xf: true, dofType: 'ms', focusOn: BOY, noDutch: true });
}
// B2b: low by the water: the bowler and the wreath float past in the foreground, the boy above on the quay looks down at
//      them, his head bowed on 'drowned'
{ const t0 = WT(8, 'father'), Td = WT(8, 'drowned'), Tdn = WT(8, 'Danube'), t1 = WT(8, 'and');
  const camT = BOYP.clone().add(V(-0.1, 0.35, -1.3));
  const cP = wp(DAN, V(2.6, WY + 0.7, -7.2)), cL = wp(DAN, V(1.2, -0.5, -1.0));
shot(t0, 'day', (un) => { const k = ease(0, 1, un) * 0.06 + 0.05 * ease(Tdn - 0.05, Tdn + 0.4, t0 + un * (t1 - t0)); return { p: cP.clone().lerp(cL, k), l: cL.clone(), fov: 38 }; },
  (u, t) => { setUpd(DAN, t); hatOn(t);
    place(BOY, BOYP, yawTo(BOYP, hatAt(t)), 'clutch', [[t0, 'sad'], [Td, 'sad']], t, { calm: true, look: 0.3 });
    BOY.head.rotation.x += 0.12 * ease(Td, Td + 0.4, t); },
  { place: 'b_danube', dofType: 'ws', focusOn: BOY, noDutch: true, noFit: true });
}
// B3: the boy swims hard up the river toward us, a front crawl through the chop, determined; the bridge behind him
{ const t0 = WT(8, 'and'), Td = WT(8, 'decided'), Ts = WT(8, 'strong'), t1 = TB(9);
  const SW0 = mk(DAN, 'swim'), dirC = V(0.63, 0, 0.78).normalize(), RATE = 5.2;
  const swimAt = (t) => SW0.clone().addScaledVector(dirC, 0.55 * (t - t0));
  const boyRoot = (t) => { const p = swimAt(t); p.y = WY + 0.42 - 1.60 * 0.82 + Math.sin(t * RATE) * 0.03; return p; };
shot(t0, 'day', hold(t0, { tg: swimAt(t0 + 1.2).add(V(0, 0.55, 0)), w: 1.9, yaw: 39, elev: 4, fov: 40 }, [{ T: Ts - 0.04, f: 14, wMul: 0.86 }], { push: 0.002, type: 'ms' }),
  (u, t) => { setUpd(DAN, t);
    const a = t * RATE, s = Math.sin(a), c = Math.cos(a);
    place(BOYS, boyRoot(t), Math.atan2(dirC.x, dirC.z), 'idle', [[t0, 'focus'], [Ts, 'angry']], t, { still: true, hr: [0.3, 1.55 + 0.42 * s, 0.38 + 0.18 * c], hl: [-0.3, 1.55 - 0.42 * s, 0.38 - 0.18 * c] });
    PL.hideShadows(BOYS); BOYS.root.rotation.x = 0.18;
    SPL.forEach((sp, i) => { const side = i === 0 ? 1 : -1, ph = ((a + (side > 0 ? 0 : Math.PI)) / (2 * Math.PI) + 0.25) % 1, k = clamp(ph * 2.2);
      sp.visible = i < 2 && ph < 0.45; if (!sp.visible) return; BOYS.root.updateMatrixWorld(true); const hp = BOYS.root.localToWorld(V(side * 0.3, 1.6, 0.55)); hp.y = WY + 0.02; sp.position.copy(hp); sp.userData.set(k, 0.35); }); },
  { place: 'b_danube', dofType: 'ms', focusOn: BOYS, noDutch: true, noFit: true });
}

// ===================================================================================================================
// [9] "Later you admit your will to live completely beat your desire to win."
const PY9 = stage(0.25, 0.3), PR9 = stage(1.45, 0.4), PS9 = stage(-2.1, -0.4);
const scaleAt = (k, tilt) => { SCALE.visible = k > 0.01; SCALE.position.copy(PS9); SCALE.rotation.set(0, BAR + 0.12, 0); SCALE.scale.setScalar(Math.max(1e-3, k)); SCALE.userData.set(tilt); };
const reporter = (t, t0, expr) => { const k = (Math.sin(t * 9) > 0.2 ? 1 : 0) * 0.03;
  place(REP, PR9, BAR - 0.55, 'hold', expr, t, { hl: [-0.12, 1.12, 0.3], hr: [0.06 + k, 1.16 + k, 0.36], calm: true });
  PAD.visible = true; PAD.position.copy(hw(REP, 'l')).add(V(0, 0.08, 0.02)); PAD.rotation.set(-0.6, REP.root.rotation.y, 0);
  PAD.userData.pencil.position.copy(PAD.worldToLocal(hw(REP, 'r'))).add(V(0, 0.05, 0.03)); };
// B4a: you in a blanket on the beach, talking to a reporter with a notepad who scribbles; the big balance pops up behind
//      you on 'will' with WILL TO LIVE and WIN hanging level
{ const t0 = TB(9), Tl = WT(9, 'later'), Ta = WT(9, 'admit'), Tw = WT(9, 'will'), t1 = WT(9, 'completely');
shot(t0, 'day', hold(t0, { tg: PY9.clone().lerp(PR9, 0.5).add(V(0, 1.4, 0)), w: 2.9, yaw: BA, elev: 12, fov: 40 }, [{ T: Tw - 0.04, dur: 0.7, tg: PY9.clone().lerp(PS9, 0.45).add(V(0, 1.6, 0)), w: 4.0 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { bare(); if (BEACH_OWN) setUpd(BEACH, t, { crowd: 0.25 });
    place(YOU, PY9, BAR + 0.35, 'clutch', [[t0, 'kind'], [Tw, 'happy']], t, { accents: [Ta, Tw], talk: (t > Ta - 0.1 && t < t1) ? 0.6 + 0.4 * Math.sin(t * 17) : 0 });
    blanketOn(YOU); reporter(t, t0, [[t0, 'focus'], [Tw, 'surprised']]);
    scaleAt(pop(Tw, t, 0.22), 0); },
  { place: BEN, dofType: 'ms', focusOn: YOU, noDutch: true, sunYaw: -1, ...SO, crowd: 0.25 });
}
// B4b: closer on the balance beside you: on 'beat' the WILL TO LIVE pan swings down hard and WIN flies up; you nod
{ const t0 = WT(9, 'completely'), Tb = WT(9, 'beat'), Tdz = WT(9, 'desire'), Twn = WT(9, 'win'), t1 = TB(10);
shot(t0, 'day', hold(t0, { tg: PS9.clone().lerp(PY9, 0.4).add(V(0, 1.6, 0)), w: 4.4, yaw: BA + 4, elev: 11, fov: 40 }, [{ T: Tb - 0.03, f: 10, wMul: 0.92 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { bare(); if (BEACH_OWN) setUpd(BEACH, t, { crowd: 0.25 });
    const k = ease(Tb - 0.05, Tb + 0.25, t), bounce = Math.exp(-Math.max(0, t - Tb - 0.25) * 5) * Math.sin(Math.max(0, t - Tb - 0.25) * 18) * 0.12 * (t > Tb + 0.25 ? 1 : 0);
    scaleAt(1, k + bounce + 0.05 * ease(Twn - 0.1, Twn + 0.2, t));
    place(YOU, PY9, BAR - 0.3, t > Tb ? 'nod' : 'clutch', [[t0, 'happy'], [Tb, 'grin'], [Twn, 'smug']], t, { accents: [Tb, Twn] });
    blanketOn(YOU); reporter(t, t0, [[t0, 'surprised']]); },
  { place: BEN, dofType: 'ms', focusOn: YOU, noDutch: true, sunYaw: -1, ...SO, crowd: 0.25 });
  fx(Tb + 0.22, 'sparkle', () => SCALE.localToWorld(V(-1.2, 1.4, 0.3)), 0.8); }

// ===================================================================================================================
// [10] "It's like winning a race because a bear is chasing you."
// B5: the track: the lead runner sprints toward us, the bear galloping right behind him, the pack falling back;
//     the camera tracks along; he bursts through the tape on 'you'
{ const t0 = TB(10), Tbe = WT(10, 'bear'), Tch = WT(10, 'chasing'), Ty = WT(10, 'you'), t1 = TB(11);
  const L1 = mk(TRK, 'lane1'), L2 = mk(TRK, 'lane2'), FIN = mk(TRK, 'finish'), VS = 6.2;
  const xAt = (t) => FIN.x - VS * (Ty - t) + 0.3;
  const runP = (t, lane, off) => V(xAt(t) - off, 0, lane.z);
  const camf = (un) => { const t = t0 + un * (t1 - t0); const tg = runP(t, L1, 1.0).add(V(0, 1.2, 0.2)); const c = frame(tg.add(V(-0.4, 0, 0)), 3.4 - 0.4 * ease(Tbe - 0.05, Tbe + 0.5, t), 60, 4, 40); return c; };
shot(t0, 'day', camf,
  (u, t) => { setUpd(TRK, t, { crowd: 0.8 }); const run = (c, p, expr, ph = 0) => { place(c, p, Math.PI / 2, 'idle', expr, t, { still: true }); c.pose('run', t, { dist: p.x - TRK.position.x + ph, dir: 0, step: 0.95 }); };
    run(RUN[0], runP(t, L1, 0), [[t0, 'shock'], [Ty, 'grin']]);
    BEAR.visible = true; BEAR.position.copy(runP(t, L1, 2.3)).add(V(0, 0, -0.15)); BEAR.rotation.set(0, Math.PI / 2, 0); BEAR.userData.update(t, { gait: 'gallop', rate: 2.4 });
    run(RUN[1], runP(t, L2, 5.5 + 1.8 * (t - t0)), [[t0, 'shock']], 0.4);
    run(RUN[2], runP(t, L1, 7.5 + 2.2 * (t - t0)).add(V(0, 0, -1.3)), [[t0, 'worried']], 0.8);
    const tape = TRK.userData.tape; tape.visible = xAt(t) < FIN.x + 0.1; },
  { place: 'b_track', dofType: 'ms', focusOn: RUN[0], noDutch: true, noFit: true });
  fx(WT(10, 'race') + 0.05, 'dust', () => runP(WT(10, 'race') + 0.05, mk(TRK, 'lane1'), 2.6), 0.9);
  fx(Ty + 0.05, 'sparkle', () => mk(TRK, 'finish').add(V(0, 1.4, 0)), 0.9); }

// ===================================================================================================================
// [11] "At dinner, the Crown Prince asks where you learned to swim so well. You answer, in the water."
const SEATS = HALL.userData.marks.seats.map(s => wp(HALL, s)), TY = HALL.userData.tableY;
const SP = SEATS[2], SY = SEATS[3];
const glasses = HALL.userData.glasses;
const sit = (c, p, ry, expr, t, o = {}) => place(c, p, ry, 'sit', expr, t, { seat: 0.5, ...o });
const guests = (t, expr, o = {}) => { sit(GUE[0], SEATS[1], 0.25, expr[0], t, { hl: [-0.2, 0.95, 0.4], hr: [0.2, 0.95, 0.4], ...(o.g0 || {}) }); sit(GUE[1], SEATS[4], -0.3, expr[1], t, { hl: [-0.2, 0.95, 0.4], hr: [0.22, 0.95, 0.4], ...(o.g1 || {}) }); sit(GUE[2], SEATS[5], -0.4, expr[2], t, { hl: [-0.18, 0.95, 0.38], hr: [0.18, 0.95, 0.38], ...(o.g2 || {}) }); };
const glassesRest = () => glasses.forEach(g => { g.rotation.set(0, 0, 0); g.position.y = TY + 0.012; });
// B6: (xf) the banquet hall: the Crown Prince in his blue uniform leans toward you and asks, a hand out; CROWN PRINCE pops
{ const t0 = TB(11), Tc = WT(11, 'crown'), Ta = WT(11, 'asks'), Tl = WT(11, 'learned'), Tw = WT(11, 'well'), t1 = WT(11, 'you', 2);
  const talkP = (t) => (t > Ta - 0.05 && t < Tw + 0.25) ? 0.55 + 0.45 * Math.sin(t * 19) : 0;
shot(t0, 'in', hold(t0, { tg: SP.clone().lerp(SY, 0.5).add(V(0, 1.15, 0.45)), w: 2.7, yaw: -4, elev: 18, fov: 40 }, [{ T: Tc - 0.04, f: 14, wMul: 0.86, tg: SP.clone().lerp(SY, 0.4).add(V(0, 1.38, 0.25)) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { setUpd(HALL, t); glassesRest(); const lean = ease(Ta - 0.3, Ta + 0.2, t);
    sit(PRINCE, SP, 0.55 * lean + 0.1, [[t0, 'happy'], [Ta, 'kind']], t, { hl: [-0.2, 0.95, 0.4], hr: [lerp(0.2, 0.42, lean), lerp(0.95, 1.25, lean), 0.42], talk: talkP(t), accents: [Ta, Tl] });
    PRINCE.body.rotation.x += 0.12 * lean; PRINCE.body.rotation.z -= 0.1 * lean;
    sit(YDIN, SY, -0.35, [[t0, 'neutral'], [Ta, 'sceptical']], t, { hl: [-0.2, 0.95, 0.4], hr: [0.2, 0.95, 0.4], accents: [Tw] });
    guests(t, [[[t0, 'happy']], [[t0, 'smug']], [[t0, 'kind']]]);
    showLab(L_CP, SP.clone().add(V(-0.1, 2.25, 0.1)), pop(Tc, t) * (1 - ease(Tw - 0.2, Tw, t))); },
  { place: 'b_hall', xf: true, dofType: 'ms', focusOn: PRINCE, noDutch: true });
  fx(Tc + 0.05, 'sparkle', () => SP.clone().add(V(0.05, 1.7, 0.3)), 0.6); }
// B7: closer on you: a deadpan shrug-grin "in the water"; the Prince and the guests burst out laughing, the gent knocks his
//     wine glass over and the wine runs across the cloth
{ const t0 = WT(11, 'you', 2), Ti = WT(11, 'in'), Tw = WT(11, 'water'), t1 = TB(12);
  const G = glasses[4];
shot(t0, 'in', hold(t0, { tg: SY.clone().add(V(0.45, 1.15, 0.45)), w: 2.3, yaw: 6, elev: 17, fov: 40 }, [{ T: Tw - 0.03, f: 10, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { setUpd(HALL, t); glassesRest(); const L = ease(Tw + 0.05, Tw + 0.25, t);
    const shr = ease(Ti - 0.15, Ti + 0.1, t);
    sit(YDIN, SY, 0, [[t0, 'smug'], [Ti, 'grin']], t, { talk: (t > Ti - 0.05 && t < Tw + 0.35) ? 0.55 + 0.45 * Math.sin(t * 18) : 0, accents: [Ti], hl: [lerp(-0.2, -0.48, shr), lerp(0.95, 1.28, shr), 0.36], hr: [lerp(0.2, 0.48, shr), lerp(0.95, 1.28, shr), 0.36] });
    YDIN.head.rotation.z += 0.1 * shr;
    sit(PRINCE, SP, 0.35, [[t0, 'surprised'], [Tw + 0.1, 'laugh']], t, { hl: [-0.2, 0.95, 0.4], hr: [0.2, 0.95, 0.4] }); PRINCE.body.rotation.x -= 0.12 * L;
    guests(t, [[[t0, 'surprised'], [Tw + 0.1, 'laugh']], [[t0, 'surprised'], [Tw, 'laugh']], [[t0, 'neutral'], [Tw + 0.15, 'laugh']]], { g1: { hl: [-0.25, lerp(0.95, 1.05, L), lerp(0.4, 0.55, L)] } });
    GUE[1].body.rotation.x -= 0.15 * L;
    // the gent's glass (in front of seat 4) tips over on 'water' and wine runs out across the cloth
    const tip = ease(Tw + 0.1, Tw + 0.35, t); G.rotation.set(0, 0, 1.45 * tip); const gw = G.getWorldPosition(V(0, 0, 0));
    const pour = clamp((t - Tw - 0.3) / 0.6); STREAM.visible = tip > 0.9 && pour < 1; STREAM.position.copy(gw).add(V(-0.17, 0.02, 0)); STREAM.scale.set(1, 0.02 + 0.01 * (1 - pour), 1);
    const pr = 0.05 + 0.22 * Math.sqrt(clamp((t - Tw - 0.3) / 0.9)); PUDDLE.visible = t > Tw + 0.3; PUDDLE.position.copy(gw).add(V(-0.2, 0.004, 0.02)); PUDDLE.position.y = wp(HALL, V(0, TY + 0.016, 0)).y; PUDDLE.scale.set(pr * 1.4, 1, pr); },
  { place: 'b_hall', dofType: 'ms', focusOn: YDIN, noDutch: true });
}

// ===================================================================================================================
// [12] "The boy who nearly froze in the sea grew up to design a famous swimming pool in Budapest."
const PM = POOL.userData.marks, YP = mk(POOL, 'you'), DY = PL.DECK_Y;
const swimmers = (t, cheer = 0) => { const W = POOL.userData.water, rings = [];
  SWIM.forEach((c, i) => { const p = wp(POOL, PM.swim[i]), ph = i * 1.7; const root = p.clone(); root.y = POOL.position.y + 0.32 - 1.6 + Math.sin(t * 2.2 + ph) * 0.04;
    const ry = yawTo(p, YP) * 0.6 + (i % 2 ? 0.3 : -0.3); const wave = (i + Math.floor(t * 0.7)) % 3 === 0 || cheer > 0.5;
    place(c, root, ry, wave ? 'wave' : 'idle', [[0, i % 2 ? 'happy' : 'grin']], t, { still: true, ...(wave ? {} : PL.scull(t, ph, 1, 1.0)) }); PL.hideShadows(c);
    rings.push([PM.swim[i].x, PM.swim[i].z, 0.3, 1]); });
  W.userData.rings(rings); };
// B8a: (xf) Budapest, 1930: older you, an architect in a grey suit, at the poolside unrolls the blueprint of the pool,
//      proud; swimmers splash behind; 1930 pops on 'grew'
{ const t0 = TB(12), Tb = WT(12, 'boy'), Tf = WT(12, 'froze'), Tg = WT(12, 'grew'), t1 = WT(12, 'design');
shot(t0, 'day', hold(t0, { tg: YP.clone().add(V(0.1, 1.5, 0)), w: 2.3, yaw: 14, elev: 6, fov: 40 }, [{ T: Tg - 0.04, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { setUpd(POOL, t, { crowd: 0.4 }); swimmers(t);
    const op = ease(Tb - 0.1, Tf + 0.2, t);
    place(ARCH, YP, 0.12, 'hold', [[t0, 'kind'], [Tg, 'smug']], t, { hl: [-0.3, 1.55, 0.36], hr: [0.3, 1.55, 0.36], accents: [Tg] });
    BP.visible = true; const a = hw(ARCH, 'l'), b = hw(ARCH, 'r'); BP.position.copy(a).lerp(b, 0.5).add(V(0, 0.04, 0.05)); BP.rotation.set(-0.15, ARCH.root.rotation.y, 0); BP.userData.set(op);
    BP.userData.tubes.forEach(q => (q.visible = false));
    showLab(L_1930, YP.clone().add(V(-0.7, 2.35, 0)), pop(Tg, t)); },
  { place: 'b_pool', xf: true, dofType: 'ms', focusOn: ARCH, noDutch: true, sunYaw: 1 });
  fx(Tf + 0.1, 'sparkle', () => YP.clone().add(V(0.0, 1.3, 0.45)), 0.6); }
// B8b: the pool: you turn and sweep a hand at it, the blueprints rolled under your arm; swimmers wave, a diver springs off
//      the ten-metre tower on 'famous' and drops in; the crowd cheers
{ const t0 = WT(12, 'design'), Tf = WT(12, 'famous'), Tbu = WT(12, 'Budapest'), t1 = TB(13);
  const TWR = mk(POOL, 'tower'), ENT = TWR.clone().add(V(-0.6, 0, 4.2)); ENT.y = POOL.position.y;
shot(t0, 'day', hold(t0, { tg: YP.clone().add(V(1.4, 1.1, -1.4)), w: 3.8, yaw: -24, elev: 3, fov: 40 }, [{ T: Tf - 0.05, f: 26, wMul: 1.35, tg: YP.clone().add(V(2.6, 1.7, -3.2)) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { setUpd(POOL, t, { crowd: (tt) => 0.45 + 0.5 * ease(Tf + 0.6, Tf + 1.0, tt) }); swimmers(t, ease(Tbu, Tbu + 0.3, t));
    place(ARCH, YP, 0.35, 'offer', [[t0, 'happy'], [Tbu, 'grin']], t, { k: 0.8, accents: [Tf] });
    BP.visible = true; BP.position.copy(hw(ARCH, 'l')).add(V(0.04, 0.02, 0.06)); BP.rotation.set(0, ARCH.root.rotation.y, 1.4); BP.userData.set(0); BP.userData.tubes.forEach(q => (q.visible = true));
    // the diver: stands at the edge, springs on 'famous', a straight dive arc into the water
    const k = clamp((t - Tf) / 1.15), fly = t > Tf;
    const pos = TWR.clone().lerp(ENT, k); pos.y = lerp(TWR.y, ENT.y - 0.6, k * k) + 1.3 * Math.sin(Math.PI * Math.min(1, k * 2.2)) * (k < 0.45 ? 1 : 0.0) * 0.6;
    if (k < 1) { place(DIVER, fly ? pos : TWR, Math.PI * 0.1, fly ? 'idle' : 'idle', [[0, 'grin']], t, { still: true, hl: [-0.2, 1.95, 0.2], hr: [0.2, 1.95, 0.2] }); if (fly) { DIVER.root.rotation.x = Math.PI * 0.9 * clamp(k * 1.6); DIVER.root.position.y += 0.9 * clamp(k * 1.6); } }
    const sk = clamp((t - Tf - 1.1) / 0.7); SPL[2].visible = sk > 0 && sk < 1; if (SPL[2].visible) { SPL[2].position.copy(ENT); SPL[2].userData.set(sk, 1.4); } },
  { place: 'b_pool', dofType: 'ws', focusOn: ARCH, noDutch: true, sunYaw: 1 });
  fx(Tbu + 0.05, 'sparkle', () => mk(POOL, 'you').add(V(1.2, 1.9, -1.0)), 0.9); }

// ===================================================================================================================
// [13] "Would you have jumped off that boat?"
// B9: (xf) back on the 1896 boat: you stand at the rail in your striped costume, glance down at the rearing waves, then
//     turn to us with your eyebrows up. Held to the end.
{ const t0 = TB(13), Tw = WT(13, 'would'), Tj = WT(13, 'jumped'), Tb = WT(13, 'boat'), t1 = END;
  if (BOAT_OWN) {
    const BS = BOATSET, ED = () => BS.userData.boat.localToWorld(BS.userData.marks.edge.clone());
shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); BS.userData.update(t); BS.updateMatrixWorld(true); const e = ED(); const f = frame(e.clone().add(V(0, 1.2, 0)), 2.7, 8, 9, 40); return f; },
  (u, t) => { bare(); setUpd(BS, t); BS.updateMatrixWorld(true); const e = ED(); const look = ease(Tj - 0.1, Tj + 0.25, t);
    place(YOU, e, 0, 'idle', [[t0, 'worried'], [Tj, 'sceptical'], [Tb, 'surprised']], t, { accents: [Tj, Tb], look: 0.4, hl: [-0.24, 0.98, 0.02], hr: [0.24, 0.98, 0.02] });
    YOU.head.rotation.x += 0.22 * (1 - look); YOU.root.rotation.z = BS.userData.boat.rotation.z; },
  { place: BON, xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true });
  } else {
    // A's steam launch riding the bay swell: you at the starboard rail facing out over the water (boat-frame +x)
    const s0 = PA.so({}), ride = (t) => PA.ride(t, 0, -95, Math.PI / 2, s0, {});
    // port rail (deck x -1.2) faces +z of the set: you stand just inside it facing +z, the camera out over the water
    const ED = (t) => ride(t).deck(-0.95, 0.6, 0);
shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0); const e = ED(t); return frame(e.clone().add(V(0, 1.35, 0)), 2.6, -14, 6, 40); },
  (u, t) => { bare(); BOAT.visible = true; const e = ED(t); const look = ease(Tj - 0.1, Tj + 0.25, t);
    place(YOU, e, 0.1, 'idle', [[t0, 'worried'], [Tj, 'sceptical'], [Tb, 'surprised']], t, { accents: [Tj, Tb], look: 0.4 });
    YOU.head.rotation.x += 0.22 * (1 - look); },
  { place: nameOf(BAY), xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true, ...s0 });
  }
}
// keep label shields in step and reset things I pose on shared objects in every one of my shots
const mine = S.filter(s => s.t >= TB(7) - 1e-6); for (const sh of mine) { const f = sh.act; sh.act = (u, t) => { BOYS.root.rotation.x = 0; DIVER.root.rotation.x = 0; YOU.root.rotation.z = 0; f(u, t); for (const L of LABS) L.userData.shieldCard.visible = L.visible; QSH.visible = QM.visible; }; }
}
