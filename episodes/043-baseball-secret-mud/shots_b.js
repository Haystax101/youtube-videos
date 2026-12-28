// Ep 043 shots, beats 7-13 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB, with fractional fallbacks), every value a pure function of t.
// [7]  B1a (xf) the 1940s shipping yard: a worker carries a RUBBING MUD crate to the truck and lifts it onto the bed
//      B1b (xf) the 1950s clubhouse: a wall of invented-team pennants lights up one by one ('By' .. 'every')
//      B1c umpires on the clubhouse bench rubbing balls from a jar ('every team in the majors')
// [8]  B2  (xf) the creek: YOU holds the jar of mud up to the light; a big '?' pops on 'special'
// [9]  B3a (xf, zoom-in) under the lens: clay flakes drift in, CLAY on 'clay'
//      B3b closer: sand grains pop among the flakes on 'grains', SAND on 'sand'
//      B4  (xf) the mound: a pitcher holds the dull mud-rubbed ball up by his face (grin on 'sticky'), then winds up
//          and throws it on 'grip'
// [10] B5a (xf) the clubhouse: YOU holds up THE WORLD'S FINEST SANDPAPER on 'sandpaper'
//      B5b the table: a little glue bottle tips over the sheet and squirts a blob on 'glue'
// [11] B6a (xf) today: the hidden creek behind trees, NO TRESPASSING; a man in waders digging
//      B6b closer: he digs by hand on 'digs' and dumps the mud into a bucket on 'hand'
//      B7  (xf) the modern clubhouse: an attendant rubs a ball; a RUBBING MUD tub slides in on 'tub'
// [12] B8a (xf) the modern stadium: the giant board draws the pitch trail ('tracks' .. 'pitch')
//      B8b the high-speed camera rig on the dugout roof (snap on 'cameras')
//      B8c glide down into the dugout to the plain bucket of mud on the step ('bucket')
// [13] B9  (xf) the creek: YOU turns to the lens with the jar, eyebrows up, finger to lips on 'secret'. Held to the end.
// Reusable sets / props: prototypes/ricks-look/ballpark1938b.js; agent A's ballpark1938.js (creek, ballpark, coach /
// umpire specs, baseball, mudJar, mudTub) when READY, my stand-ins otherwise.
import * as BB from '../../prototypes/ricks-look/ballpark1938b.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, hold, fx, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
let BP = null; try { const m = await import('../../prototypes/ricks-look/ballpark1938.js'); if (m.coachSpec && m.creek) BP = m; } catch (e) { BP = null; }
const END = DUR;
// word time with a fallback (fraction of the beat) in case the final voice tokenises a word differently
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < X.TL.beats.length ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const mkw = (G, n) => wp(G, G.userData.marks[n]);
const setUpd = (G, t, s, q) => { if (G.userData.update) G.userData.update(t, s, q); };
const camQ = () => cam.quaternion.clone();
const faceCam = (o, p) => { o.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); };
const lab = (text, o = {}) => { const s = BB.label(THREE, text, { h: o.h ?? 0.3, fill: o.fill || '#17121c', bg: o.bg === undefined ? '#ffd23a' : o.bg, stroke: o.stroke }); s.material.depthTest = false; s.renderOrder = o.order ?? 40; X.addProp(s); const sh = BB.inkShield(THREE, s); X.addProp(sh); s.userData.shieldCard = sh; return s; };
const showLab = (s, pos, q) => { s.visible = q > 0.01; s.position.copy(pos); s.scale.copy(s.userData.base).multiplyScalar(Math.max(1e-3, q)); const sh = s.userData.shieldCard; sh.visible = s.visible; };

// ---------------- cast ----------------
const YOU = add(BP ? BP.coachSpec() : BB.coachSpec()); if (BP) { BP.uniform(THREE, YOU); BP.dressCoach(THREE, YOU); }
const look = (l) => { if (YOU.userData?.look) YOU.userData.look(l); };
const UMPS = [0, 1].map(i => add(BP ? BP.umpSpec(i + 1) : BB.umpSpec(i)));
const WORKER = add(BB.workerSpec()), WADER = add(BB.waderSpec()), ATT = add(BB.attendantSpec());
const FINGER = BB.fingerUp(THREE); YOU.hand('r').add(FINGER); FINGER.visible = false;
const SHOVEL = BB.shovel(THREE); WADER.root.add(SHOVEL);

// ---------------- sets ----------------
const YARD = X.addSet('b_yard', BB.shipYard(THREE));
const CLUB = X.addSet('b_club', BB.clubhouse50(THREE));
const MICRO = X.addSet('b_micro', BB.mudMicro(THREE));
const HIDE = X.addSet('b_hide', BB.hiddenCreek(THREE, { today: true }));
const CLUBM = X.addSet('b_clubm', BB.clubModern(THREE));
const PARKM = X.addSet('b_parkm', BB.modernPark(THREE));
const CREEK = X.SETS.a_creek || X.addSet('b_creek', BP ? BP.creek(THREE, {}) : BB.hiddenCreek(THREE, {})), N_CREEK = Object.keys(X.SETS).find(k => X.SETS[k] === CREEK);
if (!CREEK.userData.cam) CREEK.userData.cam = cam;
const PARK = X.SETS.a_park || (BP ? X.addSet('b_park', BP.ballpark(THREE, {})) : PARKM), N_PARK = Object.keys(X.SETS).find(k => X.SETS[k] === PARK);
if (!PARK.userData.cam) PARK.userData.cam = cam;

// ---------------- props ----------------
const mkJar = () => P_(BP ? BP.mudJar(THREE, {}) : BB.jar(THREE));
const CRATE = P_(BB.crate(THREE, { dest: 'AMERICAN LEAGUE' }));
const JAR = mkJar(), JARB = mkJar();
const BALLS = [0, 1].map(() => P_(BP ? BP.baseball(THREE, { r: 0.045 }) : BB.ball(THREE, { s: 1.2 })));
const setBall = (b, q) => { if (b.userData.set) b.userData.set(q); };
const PAPER = P_(BB.sandpaper(THREE)), PAPER2 = P_(BB.sandpaper(THREE)), GLUE = P_(BB.glue(THREE)), BLOB = P_(BB.glueBlob(THREE));
const TUBS = P_(BP ? BP.mudTub(THREE, {}) : BB.tub(THREE, { lid: '#d8302a' }));
const QM = X.addProp(BB.qPop(THREE, '?', { h: 0.62 })); const QSH = X.addProp(BB.inkShield(THREE, QM));
const L_CLAY = lab('CLAY', { h: 0.5 }), L_SAND = lab('SAND', { h: 0.5 });

// ===================================================================================================================
// [7] "Soon the whole American League wants it. By the nineteen fifties, every team in the majors does."
// B1a: the shipping yard: the worker carries a crate from the stack to the truck and lifts it onto the bed
{ const t0 = TB(7), Ta = wt(7, 'American', 0.15), Tl = wt(7, 'League', 0.32), Tw = wt(7, 'wants', 0.4), t1 = wt(7, 'By', 0.5);
  const A = mkw(YARD, 'walkA'), B = mkw(YARD, 'walkB'), BED = mkw(YARD, 'bed'), u0 = 0.04, u1 = clamp((Tl - t0) / (t1 - t0)), Tup0 = Tl + 0.05, Tup1 = Math.max(Tup0 + 0.35, Tw + 0.05);
  shot(t0, 'day', hold(t0, { tg: A.clone().lerp(B, 0.55).add(V(0.15, 1.15, 0)), w: 3.3, yaw: 22, elev: 5, fov: 40 }, [{ T: Ta + 0.05, dur: 0.9, tg: B.clone().add(V(0.35, 1.2, 0)), w: 2.9 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { const lift = ease(Tup0, Tup1, t), done = t >= Tup1 + 0.02, yawT = Math.atan2(BED.x - B.x, BED.z - B.z);
      const carryH = (dz) => [[-0.3, 1.05, dz], [0.3, 1.05, dz]];
      if (!done) { const [hl, hr] = carryH(0.32 + 0.2 * lift);
        X.walkTo(WORKER, A, B, u, u0, u1, yawT, 'hold', [[t0, 'focus'], [Tl, 'grit']], t, { k2cam: 0.55, look: 0.2, hl: [hl[0], hl[1] + 0.4 * lift, hl[2]], hr: [hr[0], hr[1] + 0.4 * lift, hr[2]] });
        WORKER.root.updateMatrixWorld(true); const mid = hw(WORKER, 'l').lerp(hw(WORKER, 'r'), 0.5).add(V(0, -0.2, 0)); const p = mid.lerp(BED, ease(Tup0 + 0.1, Tup1, t));
        CRATE.visible = true; CRATE.position.copy(p); CRATE.rotation.set(0, WORKER.root.rotation.y, 0); }
      else { place(WORKER, B, yawT - 0.6, 'hips', [[Tup1, 'happy']], t, { k2cam: 0.7, look: 0.25, accents: [Tw] }); CRATE.visible = true; CRATE.position.copy(BED); CRATE.rotation.set(0, yawT, 0); } },
    { place: 'b_yard', xf: true, dofType: 'fs', focusOn: WORKER, noDutch: true, noFit: true, toneYaw: 35, sunEl: 45 });
  fx(Tup1 + 0.02, 'dust', () => BED.clone().add(V(0, 0.05, 0.25)), 0.6); }
// B1b: the clubhouse pennant wall lights up one by one; the umpires rub balls on the bench below
const CW = mkw(CLUB, 'wall'), CB = mkw(CLUB, 'bench');
const umpsRub = (t, expr, o = {}) => { UMPS.forEach((c, i) => { const p = mkw(CLUB, i ? 'ump2' : 'ump1'), w = 7 + i * 1.3, a = t * w + i * 1.7;
    place(c, p, (i ? -0.2 : 0.2), 'sit', expr[i], t, { seat: 0.5, k2cam: 0.7, look: 0.25, ph: i * 1.1, accents: o.accents, hl: [-0.1 + 0.035 * Math.sin(a), 1.0 + 0.03 * Math.cos(a), 0.34], hr: [0.1 - 0.035 * Math.sin(a), 1.0 - 0.03 * Math.cos(a), 0.34] });
    c.root.updateMatrixWorld(true); const b = BALLS[i]; b.visible = true; b.position.copy(hw(c, 'l').lerp(hw(c, 'r'), 0.5).add(V(0, 0.02, 0.02))); b.rotation.set(t * 3 + i, t * 2, 0); setBall(b, { mud: clamp(0.45 + 0.4 * Math.sin(t * 0.3 + i)) }); });
  JARB.visible = true; JARB.position.copy(mkw(CLUB, 'jar')); faceCam(JARB, JARB.position); if (JARB.userData.set) JARB.userData.set({ lid: 0, fill: 0.85 }); };
{ const t0 = wt(7, 'By', 0.5), Tn = wt(7, 'nineteen', 0.55), Te = wt(7, 'every', 0.75), t1 = Math.max(t0 + 1.6, Te + 0.22);
  const lit = (t) => 14 * clamp((t - (t0 + 0.12)) / Math.max(0.6, Te - t0 - 0.05));
  shot(t0, 'in', hold(t0, { tg: CW.clone().add(V(0, -0.35, 0)), w: 4.0, yaw: 6, elev: -2, fov: 40 }, [{ T: Tn + 0.05, f: 18, wMul: 0.92 }], { push: 0.0018, type: 'fs' }),
    (u, t) => { setUpd(CLUB, t, null, { lit: lit(t) }); },
    { place: 'b_club', xf: true, dofType: 'ws', focusOn: null, noDutch: true, noFit: true });
  fx(Te + 0.02, 'sparkle', () => CLUB.userData.penPos(11).applyMatrix4(CLUB.matrixWorld).add(V(0, 0.15, 0.1)), 0.7); }
// B1c: the two umpires on the bench rubbing balls, pennants glowing behind
{ const t0 = Math.max(wt(7, 'By', 0.5) + 1.6, wt(7, 'every', 0.75) + 0.22), Tm = wt(7, 'majors', 0.9), t1 = TB(8);
  shot(t0, 'in', hold(t0, { tg: CB.clone().add(V(0.0, 1.32, 0.1)), w: 2.25, yaw: 10, elev: 4, fov: 40 }, [{ T: Tm - 0.04, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(CLUB, t, null, { lit: 14 }); umpsRub(t, [[[t0, 'focus'], [Tm, 'smug']], [[t0, 'happy'], [Tm, 'grin']]], { accents: [Tm] }); },
    { place: 'b_club', dofType: 'ms', focusOn: UMPS[0], noDutch: true, noFit: true }); }

// ===================================================================================================================
// [8] "So what makes this one creek's mud so special?"
// B2: the creek: YOU holds the jar up to the light, studying it; the '?' pops on 'special'
const BANK = mkw(CREEK, 'bank');
{ const t0 = TB(8), Tm = wt(8, 'mud', 0.62), Tsp = wt(8, 'special', 0.8), t1 = TB(9);
  shot(t0, 'day', hold(t0, { tg: BANK.clone().add(V(0.1, 1.5, 0)), w: 2.2, yaw: -16, elev: 3, fov: 40 }, [{ T: Tm - 0.04, f: 16, wMul: 0.88, tg: BANK.clone().add(V(0.2, 1.62, 0)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(CREEK, t, null); look('shirt'); const up = ease(t0, t0 + 0.45, t);
      place(YOU, BANK, -0.25, 'idle', [[t0, 'focus'], [Tm, 'sceptical'], [Tsp, 'surprised']], t, { k2cam: 0.6, look: 0.2, accents: [Tm, Tsp], hr: [lerp(0.3, 0.5, up), lerp(1.2, 1.78, up), 0.34], hl: [-0.24, 0.98, 0.1] });
      YOU.root.updateMatrixWorld(true); JAR.visible = true; JAR.position.copy(hw(YOU, 'r')).add(V(0.02, 0.02, 0.05)); faceCam(JAR, JAR.position); JAR.rotateZ(0.08 * Math.sin(t * 1.7)); if (JAR.userData.set) JAR.userData.set({ lid: 1, fill: 1 });
      const q = pop(Tsp, t); QM.visible = q > 0.01; QM.position.copy(JAR.position).add(V(0.05, 0.62, 0)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.05 * Math.sin(t * 8)))); QSH.visible = QM.visible; },
    { place: N_CREEK, xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true, toneYaw: -40, sunEl: 40 }); }

// ===================================================================================================================
// [9] "You see, it's super fine clay with tiny grains of sand in it. The clay goes sticky, and the sand adds grip."
const LENS = mkw(MICRO, 'lens');
const micro = (t, q) => setUpd(MICRO, t, null, q);
// B3a: under the lens (zoom-dissolve in): the clay flakes drift in; CLAY pops on 'clay'
{ const t0 = TB(9), Tc = wt(9, 'clay', 0.25), t1 = wt(9, 'tiny', 0.31);
  shot(t0, 'in', hold(t0, { tg: LENS.clone().add(V(0, 0.25, 0)), w: 6.0, yaw: 0, elev: 2, fov: 40 }, [{ T: Tc - 0.03, f: 18, wMul: 0.9 }], { push: 0.0018, type: 'fs', zin: 1.3 }),
    (u, t) => { micro(t, { clay: ease(t0 + 0.1, Tc + 0.1, t), sand: 0, sticky: 0 }); showLab(L_CLAY, mkw(MICRO, 'clayL'), pop(Tc, t)); },
    { place: 'b_micro', xf: true, dofType: 'fs', focusOn: null, noDutch: true, noFit: true }); }
// B3b: closer: the pale sand grains pop in among the flakes on 'grains', glinting; SAND pops on 'sand'
{ const t0 = wt(9, 'tiny', 0.31), Tg = wt(9, 'grains', 0.38), Ts = wt(9, 'sand', 0.42), t1 = wt(9, 'clay', 0.6, 2) - 0.08;
  shot(t0, 'in', hold(t0, { tg: LENS.clone().add(V(0, 0.1, 0.2)), w: 5.2, yaw: -4, elev: 3, fov: 40 }, [{ T: Ts - 0.03, f: 16, wMul: 0.92 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { micro(t, { clay: 1, sand: ease(Tg - 0.12, Tg + 0.45, t), sticky: 0, glint: ease(Ts - 0.1, Ts + 0.1, t) * (1 - 0.6 * ease(Ts + 0.4, t1, t)) });
      showLab(L_CLAY, mkw(MICRO, 'clayL').add(V(0.3, -0.15, 0.5)), 1); showLab(L_SAND, mkw(MICRO, 'sandL').add(V(-0.4, 0.2, 0.5)), pop(Ts, t)); },
    { place: 'b_micro', dofType: 'fs', focusOn: null, noDutch: true, noFit: true });
  fx(wt(9, 'sand', 0.42) + 0.03, 'sparkle', () => mkw(MICRO, 'grain').add(V(0.25, 0.25, 0.2)), 0.8); }
// B4: the ballpark mound, medium: the pitcher holds the dull mud-rubbed ball up by his face, rolling it in his fingers
//     (a tacky grin on 'sticky'), then on 'grip' winds up and throws it confidently; the ball leaves his hand and flies
//     off toward home (screen left, never at the lens)
const PBALL = P_(BP ? BP.baseball(THREE, { r: 0.075 }) : BB.ball(THREE, { s: 2 }));
const PIT = add(BP ? BP.playerSpec(1) : BB.umpSpec(0)); if (BP && BP.uniform) BP.uniform(THREE, PIT, { text: 'VISITORS', color: '#c8202c', fs: 40 });
{ const t0 = wt(9, 'clay', 0.6, 2) - 0.08, Tst = wt(9, 'sticky', 0.72), Tgr = wt(9, 'grip', 0.95), t1 = TB(10);
  const MO = wp(PARK, PARK.userData.marks.mound), Tw0 = Tgr - 0.62, Tw1 = Tgr + 0.16, Trel = Tw0 + 0.85 * (Tw1 - Tw0);
  const kAt = (t) => clamp((t - Tw0) / (Tw1 - Tw0));
  const pose = (t) => { const k = kAt(t), r = Math.sin(t * 6) * 0.015;
    if (t < Tw0) place(PIT, MO, 0, 'idle', [[t0, 'focus'], [Tst, 'grin']], t, { k2cam: 0.7, look: 0.2, accents: [Tst], hr: [0.34 + r, 1.62, 0.3], hl: [0.12, 1.4 + r, 0.34] });
    else place(PIT, MO, 0, 'throw', [[Tw0, 'focus'], [Tgr + 0.1, 'grin']], t, { k, k2cam: 0.65, look: 0.15, still: true }); PIT.root.updateMatrixWorld(true); };
  shot(t0, 'day', hold(t0, { tg: MO.clone().add(V(0.1, 1.35, 0)), w: 2.1, yaw: 58, elev: 6, fov: 40 }, [{ T: Tst - 0.04, f: 14, wMul: 0.9 }, { T: Tgr - 0.3, dur: 0.6, wMul: 1.15 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(PARK, t, { crowd: { cheer: 0.2 + 0.5 * ease(Tgr, Tgr + 0.4, t) } }); const b = PBALL; b.visible = true; setBall(b, { mud: 1 });
      if (t < Trel) { pose(t); b.position.copy(hw(PIT, 'r')).add(V(0, 0.05, 0.03)); b.rotation.set(t * 2, t, 0); }
      else { pose(Trel); const R0 = hw(PIT, 'r'), dt = t - Trel; pose(t); b.position.copy(R0).add(V(-3.5 * dt, 0.6 * dt - 2.0 * dt * dt, 9 * dt)); b.rotation.set(dt * 40, 0, 0); } },
    { place: N_PARK, xf: true, dofType: 'ms', focusOn: PIT, noDutch: true, noFit: true, toneYaw: 30, sunEl: 50 });
  fx(Trel + 0.02, 'dust', () => MO.clone().add(V(0.1, 0.05, 0.3)), 0.5); }

// ===================================================================================================================
// [10] "It's like the world's finest sandpaper, with a little bit of glue on it."
// B5a: the clubhouse: YOU holds up THE WORLD'S FINEST SANDPAPER beside his grin, raising it on 'sandpaper'
const YS = mkw(CLUB, 'you'), TBL = mkw(CLUB, 'table');
{ const t0 = TB(10), Tf = wt(10, 'finest', 0.3), Tsp = wt(10, 'sandpaper', 0.36), t1 = wt(10, 'with', 0.53);
  shot(t0, 'in', hold(t0, { tg: YS.clone().add(V(0.15, 1.55, 0)), w: 2.1, yaw: 14, elev: 3, fov: 40 }, [{ T: Tsp - 0.04, f: 16, wMul: 0.86, tg: YS.clone().add(V(0.28, 1.65, 0)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(CLUB, t, null, { lit: 14 }); look('uniform'); const k = lerp(0.35, 1, ease(Tsp - 0.15, Tsp + 0.15, t));
      place(YOU, YS, 0.2, 'offer', [[t0, 'smug'], [Tf, 'grin'], [Tsp, 'laugh']], t, { k, k2cam: 0.75, look: 0.25, accents: [Tf, Tsp] });
      YOU.root.updateMatrixWorld(true); PAPER.visible = true; PAPER.position.copy(hw(YOU, 'r')).add(V(0.04, -0.12, 0.04)); faceCam(PAPER, PAPER.position); PAPER.rotateZ(-0.12 + 0.04 * Math.sin(t * 2.3)); },
    { place: 'b_club', xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true }); }
// B5b: the table: the sheet lies grit-up; the little glue bottle tips over it on 'little' and squirts a blob on 'glue'
{ const t0 = wt(10, 'with', 0.53), Tli = wt(10, 'little', 0.6), Tg = wt(10, 'glue', 0.8), t1 = TB(11);
  const SP = TBL.clone().add(V(-0.12, 0.002, -0.12)), BLOBP = SP.clone().add(V(0.02, 0.004, 0.17)), GB = SP.clone().add(V(0.33, 0.0, 0.12));
  shot(t0, 'in', hold(t0, { tg: SP.clone().add(V(0.06, 0.08, 0.16)), w: 0.78, yaw: 8, elev: 42, fov: 40 }, [{ T: Tg - 0.04, f: 14, wMul: 0.85, tg: BLOBP.clone().add(V(0.05, 0.05, 0)) }], { push: 0.0016, type: 'insert' }),
    (u, t) => { setUpd(CLUB, t, null, { lit: 14 }); PAPER2.visible = true; PAPER2.position.copy(SP); PAPER2.rotation.set(Math.PI / 2, 0, 0);
      const tip = ease(Tli - 0.2, Tg - 0.12, t), sq = ease(Tg - 0.08, Tg + 0.12, t) * (1 - 0.6 * ease(Tg + 0.35, t1, t));
      GLUE.visible = true; GLUE.position.copy(GB).add(V(-0.05 * tip, 0.12 * tip, 0)); GLUE.rotation.set(0, 0, 0); GLUE.userData.set(t, { tip: tip * 0.62, squeeze: sq }); GLUE.updateMatrixWorld(true);
      const blob = ease(Tg - 0.02, Tg + 0.45, t), flow = clamp(sq * 1.2) * (1 - ease(Tg + 0.45, Tg + 0.6, t)); BLOB.visible = true; BLOB.userData.set(blob, GLUE.userData.nozzleW(), BLOBP, flow); },
    { place: 'b_club', dofType: 'insert', focusOn: null, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [11] "Today, the family you handed it to still digs it by hand from a secret spot, and every team gets a tub."
// The wader man's dig cycle (period P, the blade bottoms out on 'digs'); the shovel rides in his root frame
const DIG = mkw(HIDE, 'dig'), BKT = mkw(HIDE, 'bucket'), P_DIG = 1.5;
const Tdig = wt(11, 'digs', 0.4);
const fr = (x) => ((x % 1) + 1) % 1;
const KEYS = [[0, [0.12, 1.25, 0.25], [0.05, 0.35, 0.78]], [0.35, [0.1, 0.92, 0.38], [0.02, -0.15, 0.75]], [0.6, [0.15, 1.15, 0.22], [0.12, 0.55, 0.66]], [0.85, [0.28, 1.2, 0.08], [0.62, 0.48, 0.25]], [1, [0.12, 1.25, 0.25], [0.05, 0.35, 0.78]]];
const digPose = (t) => { const ph = fr((t - Tdig) / P_DIG + 0.35); let i = 0; while (i < KEYS.length - 2 && ph > KEYS[i + 1][0]) i++; const [a, Ha, Ba] = KEYS[i], [b, Hb, Bb] = KEYS[i + 1], k = ease(a, b, ph);
  return { ph, H: V(lerp(Ha[0], Hb[0], k), lerp(Ha[1], Hb[1], k), lerp(Ha[2], Hb[2], k)), B: V(lerp(Ba[0], Bb[0], k), lerp(Ba[1], Bb[1], k), lerp(Ba[2], Bb[2], k)) }; };
const dumps = (t) => Math.max(0, Math.floor((t - Tdig) / P_DIG + 0.35 - 0.85) + 1);
const digAt = (t, expr) => { const yaw = Math.atan2(BKT.x - DIG.x, BKT.z - DIG.z) - Math.PI / 2; const { ph, H, B } = digPose(t), d = B.clone().sub(H).normalize();
  place(WADER, DIG, yaw, 'idle', expr, t, { k2cam: 0.25, look: 0.15, still: true, hr: [H.x, H.y, H.z], hl: [H.x + d.x * 0.5, H.y + d.y * 0.5, H.z + d.z * 0.5] });
  WADER.body.rotation.x += 0.22 * Math.sin(Math.PI * clamp(ph / 0.6)); SHOVEL.visible = true; SHOVEL.position.copy(H); SHOVEL.quaternion.setFromUnitVectors(V(0, -1, 0), d); SHOVEL.userData.lump(ph > 0.36 && ph < 0.86);
  setUpd(HIDE, t, null, { fill: clamp(0.3 + 0.14 * dumps(t), 0, 0.9) }); };
// B6a: (xf) today: the hidden creek: the NO TRESPASSING sign by the trees, the man in waders digging on the far bank
{ const t0 = TB(11), Tf = wt(11, 'family', 0.12), t1 = wt(11, 'still', 0.38);
  const SG = mkw(HIDE, 'sign');
  shot(t0, 'day', hold(t0, { tg: DIG.clone().lerp(SG, 0.42).add(V(0, 1.05, 0)), w: 3.9, yaw: 8, elev: 6, fov: 40 }, [{ T: Tf + 0.05, dur: 0.9, tg: DIG.clone().lerp(SG, 0.3).add(V(0, 1.1, 0)), w: 3.3 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { digAt(t, 'focus'); },
    { place: 'b_hide', xf: true, dofType: 'fs', focusOn: WADER, noDutch: true, noFit: true, toneYaw: 40, sunEl: 48 }); }
// B6b: closer on the dig: the blade bites on 'digs', the mud goes into the bucket; a grin on 'secret'
{ const t0 = wt(11, 'still', 0.38), Th = wt(11, 'hand', 0.55), Tse = wt(11, 'secret', 0.65), t1 = wt(11, 'and', 0.72);
  shot(t0, 'day', hold(t0, { tg: DIG.clone().lerp(BKT, 0.35).add(V(0, 1.12, 0.1)), w: 2.3, yaw: 14, elev: 6, fov: 40 }, [{ T: Th - 0.04, f: 16, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { digAt(t, [[t0, 'focus'], [Tse, 'grin']]); },
    { place: 'b_hide', dofType: 'ms', focusOn: WADER, noDutch: true, noFit: true, toneYaw: 40, sunEl: 48 });
  fx(Tdig + 0.02, 'dust', () => WADER.root.localToWorld(V(0.03, 0.0, 0.78)), 0.45); }
// B7: (xf) the modern clubhouse: the attendant rubs a ball over the open tub; a RUBBING MUD tub slides in on 'gets'
{ const t0 = wt(11, 'and', 0.72), Tg = wt(11, 'gets', 0.88), Ttb = wt(11, 'tub', 0.95), t1 = TB(12);
  const AT = mkw(CLUBM, 'attendant'), SL = mkw(CLUBM, 'slide'), TS = mkw(CLUBM, 'tubSpot');
  shot(t0, 'in', hold(t0, { tg: AT.clone().add(V(0.12, 1.4, 0.35)), w: 2.15, yaw: 12, elev: 5, fov: 40 }, [{ T: Ttb - 0.04, f: 14, wMul: 0.88, tg: AT.clone().lerp(TS, 0.45).add(V(0, 1.25, 0.3)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const a = t * 7.5;
      place(ATT, AT, 0.05, 'idle', [[t0, 'focus'], [Ttb, 'happy']], t, { k2cam: 0.75, look: 0.2, accents: [Ttb], hl: [-0.1 + 0.04 * Math.sin(a), 1.12 + 0.03 * Math.cos(a), 0.36], hr: [0.1 - 0.04 * Math.sin(a), 1.12 - 0.03 * Math.cos(a), 0.36] });
      ATT.root.updateMatrixWorld(true); const b = BALLS[0]; b.visible = true; b.position.copy(hw(ATT, 'l').lerp(hw(ATT, 'r'), 0.5).add(V(0, 0.02, 0.03))); b.rotation.set(t * 3, t * 2, 0); setBall(b, { mud: lerp(0.2, 0.9, ease(t0, t1, t)) });
      const s = ease(Tg - 0.25, Ttb + 0.02, t); TUBS.visible = true; TUBS.position.copy(SL).lerp(TS, s); TUBS.rotation.set(0, -0.3 + 0.3 * s, 0); if (TUBS.userData.set) TUBS.userData.set({ lid: 1 }); },
    { place: 'b_clubm', xf: true, dofType: 'ms', focusOn: ATT, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [12] "Baseball tracks every pitch with high speed cameras, but it still can't replace your bucket of mud."
const BOARD = mkw(PARKM, 'board'), RIGP = mkw(PARKM, 'rig'), BUCK = mkw(PARKM, 'bucket'), DY = PARKM.userData.marks.dugYaw / D2R, RY0 = PARKM.userData.marks.rigYaw / D2R;
// B8a: (xf) the modern stadium: the giant board draws the pitch trail from 'tracks' to 'pitch'
{ const t0 = TB(12), Ttr = wt(12, 'tracks', 0.12), Tp = wt(12, 'pitch', 0.26), t1 = wt(12, 'with', 0.3);
  shot(t0, 'day', hold(t0, { tg: BOARD.clone().add(V(0, -6, 0)), w: 58, yaw: 0, elev: 3, fov: 40 }, [{ T: Tp - 0.04, f: 16, wMul: 0.86, tg: BOARD.clone().add(V(0, -3, 0)) }], { push: 0.0016, type: 'ws' }),
    (u, t) => { setUpd(PARKM, t, null, { pitch: ease(Ttr - 0.05, Tp + 0.25, t), cheer: 0.25 + 0.5 * ease(Tp + 0.2, Tp + 0.5, t) }); },
    { place: 'b_parkm', xf: true, dofType: 'ws', focusOn: null, noDutch: true, noFit: true, toneYaw: 30, sunEl: 50 }); }
// B8b: the high-speed camera rig on the dugout roof, front three-quarter, tally blinking; snap on 'cameras'
{ const t0 = wt(12, 'with', 0.3), Tc = wt(12, 'cameras', 0.4), t1 = wt(12, 'still', 0.6);
  shot(t0, 'day', hold(t0, { tg: RIGP.clone().add(V(0, -0.05, 0)), w: 1.45, yaw: RY0 + 38, elev: 6, fov: 40 }, [{ T: Tc - 0.04, f: 14, wMul: 0.84 }], { push: 0.0016, type: 'cu' }),
    (u, t) => { setUpd(PARKM, t, null, { pitch: 1, cheer: 0.3, rec: 1 }); },
    { place: 'b_parkm', dofType: 'insert', focusOn: null, noDutch: true, noFit: true, toneYaw: 40, sunEl: 50 }); }
// B8c: tight on the plain bucket of mud on the dugout step (bench and helmets behind), settling lower and closer so the
//      bucket fills 40-60 % of the frame by 'can't'; a sparkle on 'bucket'
{ const t0 = wt(12, 'still', 0.6), Tc = wt(12, "can't", 0.63), Tb = wt(12, 'bucket', 0.78), t1 = TB(13);
  shot(t0, 'day', hold(t0, { tg: BUCK.clone().add(V(0, 0.3, 0)), w: 0.8, yaw: DY + 16, elev: 24, fov: 40 }, [{ at: 0, dur: clamp(Tc - t0 + 0.05, 0.25, 0.6), tg: BUCK.clone().add(V(0, 0.2, 0)), w: 0.62, elev: 26 }], { push: 0.0012, type: 'fs' }),
    (u, t) => { setUpd(PARKM, t, null, { pitch: 1, cheer: 0.3, rec: 1 }); },
    { place: 'b_parkm', dofType: 'insert', focusOn: null, noDutch: true, noFit: true, toneYaw: 40, sunEl: 55 });
  fx(Tb + 0.12, 'sparkle', () => BUCK.clone().add(V(0.13, 0.36, 0.05)), 0.22); }

// ===================================================================================================================
// [13] "Would you have kept the spot a secret too?"
// B9: (xf) the creek: YOU turns from the water to the lens with the jar on 'Would', eyebrows up; finger to lips on
//     'secret', a sly smile. Held to the end.
{ const t0 = TB(13), Tw = wt(13, 'Would', 0.02), Tk = wt(13, 'kept', 0.3), Ts = wt(13, 'secret', 0.7), t1 = END;
  shot(t0, 'day', hold(t0, { tg: BANK.clone().add(V(0.05, 1.5, 0)), w: 2.05, yaw: 14, elev: 3, fov: 40 }, [{ T: Ts - 0.04, f: 14, wMul: 0.92 }], { push: 0.0008, type: 'ms' }),
    (u, t) => { setUpd(CREEK, t, null); look('shirt'); const tn = ease(Tw - 0.1, Tw + 0.3, t), sh = t > Ts - 0.06;
      FINGER.visible = sh;
      place(YOU, BANK, lerp(-0.9, 0.05, tn), 'idle', [[t0, 'focus'], [Tw, 'surprised'], [Tk, 'sceptical'], [Ts, 'smug']], t, { k2cam: lerp(0.25, 0.9, tn), look: 0.2, accents: [Tk, Ts],
        hr: sh ? [0.05, 1.62, 0.36] : [0.26, 1.0, 0.2], hl: [-0.22, 1.2, 0.36] });
      YOU.root.updateMatrixWorld(true); JAR.visible = true; JAR.position.copy(hw(YOU, 'l')).add(V(0, -0.06, 0.04)); faceCam(JAR, JAR.position); if (JAR.userData.set) JAR.userData.set({ lid: 1, fill: 1 }); },
    { place: N_CREEK, xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true, toneYaw: -35, sunEl: 40 });
  fx(wt(13, 'secret', 0.7) + 0.1, 'sparkle', () => headW(YOU).add(V(0.4, 0.3, 0.1)), 0.45); }

// my shots: reset what other shots may have changed on the shared props / my cast before each act
const mine = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
for (const sh of S) { if (!mine.has(sh)) continue; const f = sh.act;
  sh.act = (u, t) => { FINGER.visible = false; SHOVEL.visible = false; for (const c of [YOU, ...UMPS, WORKER, WADER, ATT]) { c.head.rotation.set(0, 0, 0); c.body.scale.set(1, 1, 1); }
    showLab(L_CLAY, V(), 0); showLab(L_SAND, V(), 0); QSH.visible = false; f(u, t); }; }
}
