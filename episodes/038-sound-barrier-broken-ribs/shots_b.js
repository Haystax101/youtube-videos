// Ep 038 shots, beats 7-15 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB), every value a pure function of t.
// [7]  B1  the sky: the big silver bomber climbs with the orange rocket plane under its belly; the bomb bay opens on
//          'carries' and on 'drops' the plane falls away like a bomb (a glide follows it down)
// [8]  B3  the orange plane gliding; the four rocket flames light on 'rockets' and it surges forward
//      B4  the cockpit: YOU grips the stick, the cockpit starts to rattle, harder on 'shake'
// [9]  B5  the plane at speed with sound rings spreading from the nose, bunching up ahead of it; a '?' pops on 'sound'
// [10] B6a near the speed of sound the rings pile into a bright stack at the nose
//      B6b the stylised wall of air piles up in front of the nose on 'piles' (snap on 'wall'), the plane rattling
//      B7  the bullet nose slices through on 'slices': the wall splits and sweeps back into a cone
// [11] B8  (xf) the sunny lake: a speedboat rides up over its own bow wave on 'jumping', spray on 'wave'
// [12] B9  the Machmeter: the needle trembles, then passes 1 on 'one' and goes still
//      B10 the cockpit, calm: YOU smiles, blue sky beyond
// [13] B11 (xf) the 1947 office: an officer holds up the TOP SECRET folder, files it in the drawer, shuts it on
//          'Nobody's', finger to his lips
//      B12 the newspaper SOUND BARRIER BROKEN drops onto the desk on 'eight'
// [14] B13a (xf) the base: YOU by the orange plane grins, the crew cheers behind ('fastest man alive')
//      B13b the rib tape under the open jacket on 'ribs', the broom handle raised on 'broom'
//      B13c the nose art "Glamorous Glennis" on 'named', the WIFE steps in beside YOU on 'wife'
// [15] B14 (xf) YOU in the cockpit turns to the lens, eyebrows up. Held to the end.
// Reusable sets / props: prototypes/ricks-look/mojave1947b.js. Agent A's cast, sets and the X-1 (X.P038) are used when
// present; stand-ins otherwise (switches automatically at build time).
import * as MB from '../../prototypes/ricks-look/mojave1947b.js';
import * as MC from '../../prototypes/ricks-look/mactan1960.js';
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, hold, fx, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('italic 800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = X.P038 || null, PS = PA?.sets || {}, PP = PA?.props || {}, PH = PA?.helpers || {};
let MJ = null; try { MJ = await import('../../prototypes/ricks-look/mojave1947.js'); } catch (e) { MJ = null; }
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const add = (spec) => X.addCast(makeSticky(THREE, spec));
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const sst = (a, b, x) => ease(a, b, x);
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const setUpd = (G, t, s, q) => { if (G.userData.update) G.userData.update(t, s, q); };

// ---------------- cast ----------------
const YOU = PA?.YOU || add(MJ ? MJ.youSpec() : MB.youSpec());
const WIFE = PA?.WIFE || add(MJ ? MJ.wifeSpec() : MB.wifeSpec());
const OFFICER = PA?.OFFICER || add(MJ ? MJ.officerSpec() : MB.officerSpec());
const CREW = (PA?.CREW && PA.CREW.length >= 2) ? PA.CREW : [0, 1, 2].map(i => add(MJ ? MJ.crewSpec(i + 4) : MB.crewSpec(i)));
const DRIVER = add(MB.driverSpec());
const SHARED = [YOU, WIFE, OFFICER, ...CREW];
// rib tape for the irony shot: agent A's tape() when YOU carries it, else my painted torso swap
if (MJ && !YOU.userData?.tape && !PA) { try { MJ.tape(THREE, YOU); } catch (e) { /* stand-in */ } }
const TORSO = MB.torsoOf(YOU), MAP0 = TORSO ? TORSO.material.map : null, BAND = YOU.userData?.tape ? null : MB.bandageTex(THREE, YOU);
const FINGER = MB.fingerUp(THREE); OFFICER.hand('r').add(FINGER); FINGER.visible = false;

// ---------------- sets ----------------
// agent A's sets when registered; before that, my own copies built from A's module (same look), else my stand-ins
const SKY_A = !!PS.sky || !!MJ?.sky, SKYG = PS.sky || X.addSet('b_sky', MJ?.sky ? MJ.sky(THREE, {}) : MB.skySet(THREE, {}));
const FY = SKY_A ? 90 : 0, QF = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), FY * D2R);   // flight frame: local +z = the way the planes fly
const COCK = (PS.cockpit && PS.cockpit.userData.marks?.seat) ? PS.cockpit : X.addSet('b_cock', MJ?.cockpit ? MJ.cockpit(THREE, {}) : MB.cockpitStandIn(THREE, {})), COCK_A = COCK.userData.kind === 'cockpit';
if (COCK_A && !COCK.userData.cam) COCK.userData.cam = cam;
const BASE = (PS.base && PS.base.userData.marks?.plane) ? PS.base : X.addSet('b_base', MJ?.base ? MJ.base(THREE, {}) : MB.baseStandIn(THREE, {})), BASE_A = BASE.userData.kind !== 'baseB';
if (BASE_A && !BASE.userData.cam) BASE.userData.cam = cam; if (SKY_A && !SKYG.userData.cam) SKYG.userData.cam = cam;
const PANEL = X.addSet('b_panel', MB.panelSet(THREE, {}));
const LAKE = X.addSet('b_lake', MB.lakeSet(THREE, {}));
const OFFICE = X.addSet('b_office', MB.officeSet(THREE, {}));
const N_SKY = nameOf(SKYG), N_COCK = nameOf(COCK), N_BASE = nameOf(BASE);
const mkw = (G, n) => wp(G, G.userData.marks[n]);
const fp = (x, y, z) => wp(SKYG, V(x, y, z).applyQuaternion(QF));   // flight-frame point (world)
const fq = (pitch = 0, yaw = 0, roll = 0) => QF.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, yaw, roll, 'YXZ')));   // + pitch = nose up (nose is +z)
// my sky streams clouds by the distance flown; agent A's sky streams them at the shot's flow (m/s)
const skyAt = (t, s, dist) => { if (!SKY_A) setUpd(SKYG, t, s, { dist }); };

// ---------------- props ----------------
const BOMB = P_(MB.bomber(THREE));
const X1A = PP.X1 || (MJ?.x1 ? P_(MJ.x1(THREE, {})) : null), X1o = X1A || P_(MB.x1StandIn(THREE));
const QX = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), X1A ? -Math.PI / 2 : 0);   // agent A's X-1 has its nose on +x: turn it onto my +z
const x1L = (v) => X1A ? V(-v.z, v.y, v.x) : v.clone();   // a mark of the X-1 in my nose-+z frame
const X1MK = (n) => x1L((X1o.userData.marks || {})[n] || V(0, 0, 0));
// place the X-1: world position, world quaternion (nose +z frame), and its state
const x1At = (p, q, t, st = {}) => { X1o.visible = true; X1o.position.copy(p); X1o.quaternion.copy(q).multiply(QX);
  if (X1A) X1o.userData.set(t, { rockets: st.rockets ?? 0, shake: st.shake ?? 0, gear: st.gear ?? false, art: st.art ?? false, hatch: 1, lever: 1, cone: st.cone ?? 0 });
  else { X1o.userData.set(t, { rockets: st.rockets ?? 0 }); const a = st.shake ?? 0; if (a) { X1o.position.add(V(0.03 * a * Math.sin(t * 47), 0.05 * a * Math.sin(t * 53 + 1), 0)); X1o.rotateX(0.02 * a * Math.sin(t * 39)); X1o.rotateZ(0.015 * a * Math.sin(t * 45)); } }
  X1o.updateMatrixWorld(true); };
const x1W = (n) => X1o.localToWorld(X1A ? (X1o.userData.marks[n] || V()).clone() : (X1o.userData.marks[n] || V()).clone());
const RINGS = X.addProp(MB.soundRings(THREE, { n: 22 }));
const WALL = X.addProp(MB.airWall(THREE, { n: 7, r: 3.2 }));
const QM = X.addProp(MC.qPop(THREE, '?', { h: 1.6 }));
const BOAT = P_(MB.speedboat(THREE));
const FOLDER = P_(MB.folder(THREE, { w: 0.56, h: 0.7 }));
const PAPER = P_(MB.newspaper47(THREE));
const ART = X1A ? null : P_(MB.noseArt(THREE, { w: 1.5, bend: 0.06 }));
const BROOM = PP.BROOM || (MJ ? P_(MJ.broom(THREE, { cut: 1 })) : null);
// the cockpit: agent A's (marks seat / head / mach, update(t, s) reads s.shake, s.mach) or my stand-in
const SEAT = mkw(COCK, 'seat'), HEAD = COCK.userData.marks.head ? mkw(COCK, 'head') : SEAT.clone().add(V(0, 1.33, 0.05));
const ckCam = (yaw, w = 1.45) => COCK_A ? { tg: HEAD.clone().add(V(0, -0.15, 0.02)), w: 1.0, yaw: yaw * 1.6, elev: 10, fov: 80 } : { tg: HEAD.clone().add(V(0, -0.2, 0)), w, yaw, elev: 9, fov: 50 };
const cockUpd = (t, s, sk, mach) => { if (COCK_A) setUpd(COCK, t, { ...s, shake: sk, mach: mach ?? 0.9, lever: 1, hatch: 1, switches: 4 }); else setUpd(COCK, t, s, { shake: sk }); };
const cockOff = (t, sk) => { if (COCK_A) { const f = COCK.userData.shakeOf; if (f) { const q = f(t, sk); return V(q.dx || 0, q.dy || 0, q.dz || 0); } return V(); } const b = COCK.userData.body; return b ? b.position.clone() : V(); };
const sitYou = (t, expr, o = {}) => { const sk = o.shake ?? 0, off = cockOff(t, sk); if (MJ?.helmet) MJ.helmet(YOU, true); place(YOU, SEAT.clone().add(off), o.ry ?? 0, o.pose || 'sit', expr, t, { seat: o.seat ?? (COCK_A ? 0.56 : 0.48), k2cam: o.k2cam ?? 0.75, look: 0.3, accents: o.accents, hl: o.hl ?? [-0.14, 1.02, 0.36], hr: o.hr ?? [0.14, 1.02, 0.36], still: o.still });
  if (sk) { YOU.head.rotation.z += 0.03 * sk * Math.sin(t * 41); YOU.body.position.x += 0.012 * sk * Math.sin(t * 37); } };

// ===================================================================================================================
// [7] "A bomber carries you up and drops you like a bomb."
// B1: the bomber climbing (8 deg nose up) seen from below and ahead; the bay doors open between 'carries' and 'drops';
//     on 'drops' the orange plane falls away and the camera glides down after it
{ const t0 = TB(7), Tc = WT(7, 'carries'), Td = WT(7, 'drops'), Tb = WT(7, 'bomb'), t1 = TB(8);
  const QB = fq(0.14), HANG = BOMB.userData.marks.hang;
  const dropAt = (t) => { const u = Math.max(0, t - Td); return { y: -3.6 * u * u, z: -1.6 * u * u, p: -0.12 * sst(0, 1.2, u) }; };
  const BO = fp(0, 0, 0), END_X1 = BO.clone().add(HANG.clone().add(V(0, dropAt(t1).y, dropAt(t1).z)).applyQuaternion(QB));
  shot(t0, 'day', hold(t0, { tg: fp(0, -4, 1), w: 38, yaw: 38 + FY, elev: -12, fov: 40 }, [{ T: Td + 0.12, dur: 0.9, tg: END_X1.clone().lerp(BO, 0.25), w: 21, yaw: 30 + FY, elev: -6 }], { push: 0.0016, type: 'ws' }),
    (u, t) => { skyAt(t, null, 70 * t); BOMB.visible = true; BOMB.position.copy(BO); BOMB.quaternion.copy(QB); BOMB.userData.set(t, { bay: ease(Tc - 0.1, Td - 0.05, t) }); BOMB.updateMatrixWorld(true);
      const d = dropAt(t), loc = HANG.clone().add(V(0, d.y, d.z)); x1At(BO.clone().add(loc.applyQuaternion(QB)), QB.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -d.p)), t, {}); },
    { place: N_SKY, dofType: 'ws', focusOn: null, noDutch: true, noFit: true, flow: 70, toneYaw: 30, sunEl: 55 });
  fx(Td + 0.03, 'dust', () => BOMB.localToWorld(HANG.clone().add(V(0, 0.4, 0))), 1.6); }

// ===================================================================================================================
// [8] "You light the rockets, burning alcohol, and the plane starts to shake."
// B3: the plane gliding, seen from behind and to the side; on 'rockets' the four flames light (0.25 s fade-in) and it
//     surges forward (the camera trucks with it)
{ const t0 = TB(8), Tr = WT(8, 'rockets'), Ta = WT(8, 'alcohol'), t1 = WT(8, 'and') - 0.15;
  const ig = (t) => ease(Tr - 0.12, Tr + 0.13, t), surge = (t) => 3.2 * ease(Tr, Tr + 1.6, t);
  shot(t0, 'day', hold(t0, { tg: fp(0, 0.1, -2.0), w: 9.5, yaw: -140 + FY, elev: -4, fov: 40 }, [{ T: Tr + 0.05, dur: 1.4, tg: fp(0, 0.3, 0.8), w: 10 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { const sink = -0.9 * (1 - ease(Tr, Tr + 0.8, t)) * (t - t0); skyAt(t, null, 70 * t + 40 * Math.max(0, t - Tr));
      const k = ig(t), pitch = lerp(-0.05, 0.05, ease(Tr, Tr + 0.9, t)); x1At(fp(0, sink, surge(t)), fq(pitch, 0, 0.02 * Math.sin(t * 1.3)), t, { rockets: k, shake: 0.25 * k }); },
    { place: N_SKY, dofType: 'fs', focusOn: null, noDutch: true, noFit: true, flow: 90, toneYaw: -40, sunEl: 50 });
  fx(Tr - 0.02, 'flash', () => x1W('tail').clone(), 1.2); }
// B4: the cockpit: YOU grips the stick, gritting his teeth; the rattle starts on 'plane' and goes hard on 'shake'
{ const t0 = WT(8, 'and') - 0.15, Tp = WT(8, 'plane'), Ts = WT(8, 'shake'), t1 = TB(9);
  const sk = (t) => 0.25 + 0.4 * ease(Tp - 0.1, Tp + 0.3, t) + 0.35 * ease(Ts - 0.1, Ts + 0.15, t);
  shot(t0, 'in', hold(t0, ckCam(12), [{ T: Ts - 0.04, f: 12, wMul: 0.95 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { const k = sk(t); cockUpd(t, null, k, 0.9 + 0.04 * ease(t0, t1, t)); sitYou(t, [[t0, 'focus'], [Tp, 'worried'], [Ts, 'pain']], { shake: k, accents: [Tp, Ts], hl: [-0.05, 0.86, 0.62], hr: [0.05, 0.9, 0.62] }); },
    { place: N_COCK, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [9] "So how does a plane outrun its own sound?"
// B5: the plane at speed (front three-quarter, slightly below), sound rings spreading from the nose bunch up ahead of
//     it; a big yellow '?' pops on 'sound'
{ const t0 = TB(9), To = WT(9, 'outrun'), Ts = WT(9, 'sound'), t1 = TB(10);
  shot(t0, 'day', hold(t0, { tg: fp(0.3, 0.8, 2.6), w: 10.5, yaw: 36 + FY, elev: -5, fov: 40 }, [{ T: To - 0.04, f: 22, wMul: 0.88, tg: fp(0.3, 0.7, 3.4) }], { push: 0.0016, type: 'fs' }),
    (u, t) => { skyAt(t, null, 140 * t); x1At(fp(0, 0, 0), fq(0.02, 0, 0.03 * Math.sin(t * 1.1)), t, { rockets: 1, shake: 0.35 });
      RINGS.visible = true; RINGS.position.copy(x1W('nose')); RINGS.quaternion.copy(QF); RINGS.userData.set(t, { v: 5.8, c: 7.0, every: 0.24, life: 1.5, t0: t0 - 3, k: ease(t0 - 0.1, t0 + 0.25, t) });
      const q = pop(Ts, t); QM.visible = q > 0.01; QM.position.copy(fp(-1.0, 2.9, 3.6)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.05 * Math.sin(t * 8)))); },
    { place: N_SKY, dofType: 'fs', focusOn: null, noDutch: true, noFit: true, flow: 140, toneYaw: 30, sunEl: 50 }); }

// ===================================================================================================================
// [10] "You see, near the speed of sound, air piles up in front of a plane like a wall. Your bullet shaped plane slices
//       straight through."
// B6a: near the speed of sound the rings pile into a tight bright stack right at the nose (side-front view)
{ const t0 = TB(10), Tn = WT(10, 'near'), t1 = WT(10, 'air');
  shot(t0, 'day', hold(t0, { tg: fp(0.2, 0.5, 3.0), w: 9.5, yaw: 55 + FY, elev: -5, fov: 40 }, [], { push: 0.0022, type: 'fs' }),
    (u, t) => { skyAt(t, null, 150 * t); x1At(fp(0, 0, 0), fq(0.02, 0, 0.02 * Math.sin(t * 1.2)), t, { rockets: 1, shake: 0.45 });
      RINGS.visible = true; RINGS.position.copy(x1W('nose')); RINGS.quaternion.copy(QF); RINGS.userData.set(t, { v: lerp(5.8, 6.85, ease(Tn - 0.2, Tn + 0.8, t)), c: 7.0, every: 0.18, life: 1.4, t0: t0 - 3 }); },
    { place: N_SKY, dofType: 'fs', focusOn: null, noDutch: true, noFit: true, flow: 150, toneYaw: 30, sunEl: 50 }); }
// B6b: the wall of air stacks up in front of the nose on 'piles' (snap zoom on 'wall'); the plane rattles against it
{ const t0 = WT(10, 'air'), Tp = WT(10, 'piles'), Tw = WT(10, 'wall'), t1 = WT(10, 'Your');
  shot(t0, 'day', hold(t0, { tg: fp(0.3, 0.3, 3.8), w: 10, yaw: 36 + FY, elev: -4, fov: 40 }, [{ T: Tw - 0.04, f: 16, wMul: 0.8, tg: fp(0.2, 0.3, 5.0) }], { push: 0.0016, type: 'fs' }),
    (u, t) => { skyAt(t, null, 150 * t); const pile = ease(Tp - 0.25, Tw + 0.1, t); x1At(fp(0, 0, 0), fq(0.02, 0, 0.02 * Math.sin(t * 1.2)), t, { rockets: 1, shake: 0.5 + 0.4 * pile });
      WALL.visible = true; WALL.position.copy(x1W('nose')); WALL.quaternion.copy(QF); WALL.userData.set(t, { pile, split: 0, k: ease(t0 - 0.05, t0 + 0.3, t) }); },
    { place: N_SKY, dofType: 'fs', focusOn: null, noDutch: true, noFit: true, flow: 150, toneYaw: 30, sunEl: 50 }); }
// B7: on 'slices' the nose punches through: the wall splits and sweeps back into a cone; the plane surges forward and
//     steadies; the camera glides with it
{ const t0 = WT(10, 'Your'), Tb = WT(10, 'bullet'), Tsl = WT(10, 'slices'), Tth = WT(10, 'through'), t1 = TB(11);
  const sp = (t) => ease(Tsl - 0.1, Tsl + 0.55, t), fw = (t) => 3.0 * ease(Tsl - 0.1, Tsl + 0.9, t);
  shot(t0, 'day', hold(t0, { tg: fp(0.3, 0.4, 3.0), w: 10.5, yaw: 30 + FY, elev: -4, fov: 40 }, [{ T: Tb - 0.04, f: 14, wMul: 0.82, tg: fp(0.2, 0.3, 3.8) }, { T: Tsl, dur: 0.9, tg: fp(0.3, 0.4, 5.6), w: 15, yaw: 40 + FY }], { push: 0.0016, type: 'fs' }),
    (u, t) => { skyAt(t, null, 150 * t + 60 * Math.max(0, t - Tsl)); const s = sp(t); x1At(fp(0, 0, fw(t)), fq(0.02, 0, 0.02 * Math.sin(t * 1.2)), t, { rockets: 1, shake: 0.9 * (1 - s) + 0.1 });
      WALL.visible = true; WALL.position.copy(fp(0, 0, MB.X1_L / 2 + fw(t) * 0.15)); WALL.quaternion.copy(QF); if (s > 0.01) WALL.position.copy(x1W('nose')); WALL.userData.set(t, { pile: 1, split: s, k: 1 - 0.35 * ease(Tth, t1, t) }); },
    { place: N_SKY, dofType: 'fs', focusOn: null, noDutch: true, noFit: true, flow: 170, toneYaw: 30, sunEl: 50 });
  fx(Tsl + 0.02, 'impact', () => x1W('nose').clone().add(V(0, 0.4, 0)), 1.4); }

// ===================================================================================================================
// [11] "It's like a speedboat jumping over its own wave."
// B8: (xf) the sunny lake: the speedboat races toward camera-right (the camera tracks it); on 'jumping' it rides up and
//     over its own bow wave, the happy driver waving; spray on 'wave'
{ const t0 = TB(11), Tsp = WT(11, 'speedboat'), Tj = WT(11, 'jumping'), Tw = WT(11, 'wave'), t1 = TB(12);
  const RUN = mkw(LAKE, 'run'), VB = 11, bz = (t) => VB * (t - t0), jph = (t) => clamp((t - (Tj - 0.15)) / 1.3);
  const boatPos = (t) => RUN.clone().add(V(0, 0, bz(t)));
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0), b = boatPos(t), push = 1 - 0.1 * ease(t0, t1, t), z = 1 + 0.12 * ease(Tj - 0.3, Tj + 0.5, t);
      const off = V(4.0, 2.0, 10.4).multiplyScalar(push * z); return { p: b.clone().add(off), l: b.clone().add(V(0.0, 0.85 + 0.5 * MB.boatRide(jph(t)).lift, 0.6)), fov: 40 }; },
    (u, t) => { setUpd(LAKE, t); const b = boatPos(t), wy = LAKE.userData.waterY(b.x, b.z, t), j = jph(t), R = MB.boatRide(j);
      BOAT.visible = true; BOAT.position.set(b.x, b.y + wy * 0.6, b.z); BOAT.rotation.set(0.02 * Math.sin(t * 2.1), 0, 0.03 * Math.sin(t * 1.7)); BOAT.userData.set(t, { wave: j, spray: 0.45 + 0.55 * ease(Tw - 0.2, Tw + 0.1, t) * (1 - ease(Tw + 0.4, t1, t)) }); BOAT.updateMatrixWorld(true);
      const hull = BOAT.userData.hull, seat = hull.localToWorld(BOAT.userData.marks.seat.clone()); const up = t > Tj + 0.1;
      place(DRIVER, seat, 0, 'sitHold', [[t0, 'grin'], [Tj + 0.1, 'laugh']], t, { seat: 0.32, k2cam: 0.6, look: 0.25, still: true, hl: [-0.12, 1.0, 0.38], hr: up ? [0.42, 1.78 + 0.05 * Math.sin(t * 9), 0.15] : [0.12, 1.0, 0.38] });
      DRIVER.root.quaternion.copy(hull.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), DRIVER.root.rotation.y)); DRIVER.root.updateMatrixWorld(true); },
    { place: 'b_lake', xf: true, dofType: 'fs', focusOn: DRIVER, noDutch: true, noFit: true, toneYaw: 40, sunEl: 50 }); }

// ===================================================================================================================
// [12] "The needle passes Mach one, and the ride suddenly goes smooth."
// B9: the Machmeter fills the middle of the frame: the needle trembles round .93, sweeps past 1 on 'one' and the panel
//     goes still; snap zoom on 'Mach'
{ const t0 = TB(12), Tpa = WT(12, 'passes'), Tm = WT(12, 'Mach'), To = WT(12, 'one'), t1 = WT(12, 'and') + 0.1;
  const DIAL = mkw(PANEL, 'dial');
  const mach = (t) => { const k = ease(Tpa - 0.1, To + 0.12, t), v = lerp(0.93, 1.06, k), still = ease(To + 0.05, To + 0.3, t); return v + (1 - still) * (0.012 * Math.sin(t * 41) + 0.008 * Math.sin(t * 67)); };
  shot(t0, 'in', hold(t0, { tg: DIAL.clone().add(V(0, 0.02, 0)), w: 0.92, yaw: 0, elev: 2, fov: 40 }, [{ T: Tm - 0.04, f: 14, wMul: 0.86 }], { push: 0.0016, type: 'cu' }),
    (u, t) => { setUpd(PANEL, t, null, { mach: mach(t), shake: 1 - ease(To + 0.05, To + 0.3, t) }); },
    { place: 'b_panel', dofType: 'insert', focusOn: null, noDutch: true, noFit: true });
  fx(To + 0.1, 'sparkle', () => DIAL.clone().add(V(0.16, 0.2, 0.08)), 0.35); }
// B10: the cockpit, calm: the rattle is gone, YOU sits back and smiles, a grin on 'smooth'
{ const t0 = WT(12, 'and') + 0.1, Tr = WT(12, 'ride'), Tsm = WT(12, 'smooth'), t1 = TB(13);
  shot(t0, 'in', hold(t0, ckCam(-12, 1.55), [{ T: Tsm - 0.04, f: 14, wMul: 0.95 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { cockUpd(t, null, 0, 1.06); sitYou(t, [[t0, 'surprised'], [Tr, 'happy'], [Tsm, 'grin']], { accents: [Tr, Tsm], hl: [-0.16, 1.0, 0.34], hr: [0.16, 1.0, 0.34] }); },
    { place: N_COCK, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true });
  fx(WT(12, 'smooth') + 0.05, 'sparkle', () => headW(YOU).add(V(0.38, 0.32, 0.1)), 0.45); }

// ===================================================================================================================
// [13] "But it's top secret. Nobody's told for eight months."
// B11: (xf) the office: the officer beside the filing cabinet holds the TOP SECRET folder up to us on 'top', drops it
//      into the open drawer, slides the drawer shut on 'Nobody's' and puts a finger to his lips
{ const t0 = TB(13), Tt = WT(13, 'top'), Tn = WT(13, 'Nobody\'s'), t1 = WT(13, 'told') - 0.12;
  const OP = mkw(OFFICE, 'officer'), DR = mkw(OFFICE, 'drawer'), CAB = mkw(OFFICE, 'cabinet');
  const Tf = Tn - 0.45, Tc = Tn - 0.12;   // into the drawer, then shut
  shot(t0, 'in', hold(t0, { tg: OP.clone().lerp(CAB, 0.3).add(V(0, 1.4, 0.35)), w: 1.6, yaw: 12, elev: 3, fov: 40 }, [{ T: Tt - 0.04, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const dr = 1 - ease(Tc - 0.05, Tc + 0.28, t); setUpd(OFFICE, t, null, { drawer: dr }); const drop = ease(Tf - 0.1, Tf + 0.3, t), shh = t > Tn - 0.05;
      FINGER.visible = shh;
      const holdUp = !shh && drop < 0.05;
      place(OFFICER, OP, -0.25, 'idle', [[t0, 'sceptical'], [Tt, 'focus'], [Tn, 'smug']], t, { k2cam: 0.75, look: 0.25, accents: [Tt, Tn],
        hl: holdUp ? [-0.22, 1.08, 0.36] : shh ? [-0.25, 0.98, 0.04] : [-0.42, 1.12, 0.36], hr: shh ? [0.05, 1.5, 0.37] : holdUp ? [0.22, 1.08, 0.36] : [lerp(0.22, -0.3, drop), 1.12, 0.4] });
      OFFICER.root.updateMatrixWorld(true);
      // the folder: held up in front of his chest, then lowered into the drawer, which carries it shut
      const held = hw(OFFICER, 'l').lerp(hw(OFFICER, 'r'), 0.5).add(V(0, -0.2, 0.06)), inD = OFFICE.userData.drawerG.localToWorld(V(0, -0.12, 0.05));
      FOLDER.visible = true; FOLDER.userData.open(0);
      if (drop < 1e-3) { FOLDER.position.copy(held).add(V(0, -0.15, 0)); FOLDER.quaternion.copy(cam.quaternion); FOLDER.rotateZ(0.05 * Math.sin(t * 2.2)); }
      else { const p = held.clone().add(V(0, -0.15, 0)).lerp(inD, drop); FOLDER.position.copy(p); FOLDER.quaternion.copy(cam.quaternion).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0)), drop); FOLDER.scale.setScalar(lerp(1, 0.85, drop)); }
      if (drop >= 1) { FOLDER.position.copy(inD.clone().add(V(0, -0.02, 0))); FOLDER.rotation.set(0, 0, 0); } },
    { place: 'b_office', xf: true, dofType: 'ms', focusOn: OFFICER, noDutch: true, noFit: true }); }
// B12: the desk from above: the newspaper drops onto the blotter on 'eight' with a slap: SOUND BARRIER BROKEN
{ const t0 = WT(13, 'told') - 0.12, Te = WT(13, 'eight'), t1 = WT(14, 'fastest');
  const DK = mkw(OFFICE, 'desk').add(V(0.05, 0, 0.16));
  shot(t0, 'in', hold(t0, { tg: DK.clone().add(V(0, 0.02, 0.04)), w: 1.05, yaw: 0, elev: 62, fov: 40 }, [{ T: Te + 0.05, f: 12, wMul: 0.92 }], { push: 0.0014, type: 'cu' }),
    (u, t) => { setUpd(OFFICE, t, null, { drawer: 0 }); const k = ease(t0 + 0.05, Te - 0.02, t), fall = 1 - k;
      PAPER.visible = true; PAPER.position.copy(DK).add(V(0.02, 0.012 + 0.65 * fall * fall, 0.04 + 0.05 * fall)); PAPER.rotation.set(-Math.PI / 2 + 0.25 * fall, 0, 0); PAPER.rotateZ(-0.06 + 2.6 * fall * fall); PAPER.scale.setScalar(1); },
    { place: 'b_office', dofType: 'insert', focusOn: null, noDutch: true, noFit: true });
  fx(WT(13, 'eight') + 0.0, 'dust', () => DK.clone().add(V(0.42, 0.05, 0.38)), 0.4); }

// ===================================================================================================================
// [14] "The fastest man alive got there with broken ribs, a broom handle, and a plane named after the wife he went
//       riding with."
// The orange plane parked on the base apron; YOU beside its nose (on the nose-art side), the crew behind, the wife.
const PLN = mkw(BASE, 'plane'), PLQ = (() => { const q = new THREE.Quaternion(); BASE.getWorldQuaternion(q); return q; })();
const GEAR = X1A ? (MJ?.GEAR_Y ?? 1.18) : 1.25, GY = PLN.y;
// the plane sits nose along base +x for agent A (my frame: nose +z after QX); my stand-in base parks it nose +z as well via the same turn
const PQ = X1A ? PLQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)) : PLQ.clone();
const parkX1 = (t, art = true) => { x1At(PLN.clone().add(V(0, GEAR, 0)), PQ, t, { gear: true, art });
  if (ART) { ART.visible = art; const m = X1o.localToWorld(X1o.userData.marks.art.clone().add(V(0.02, 0, 0))); ART.position.copy(m); ART.quaternion.copy(X1o.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)); ART.updateMatrixWorld(true); } };
// the art side of the plane, in world: out of the skin, along the nose
const ARTW = () => { const a = X1A ? X1o.localToWorld(X1o.userData.marks.art.clone()) : X1o.localToWorld(X1o.userData.marks.art.clone()); return a; };
const SIDE = () => { const n = X1A ? V(0, 0, -1) : V(1, 0, 0); return n.applyQuaternion(X1o.quaternion).setY(0).normalize(); };   // outward from the art side
const FWD = () => V(0, 0, 1).applyQuaternion(PQ).setY(0).normalize();   // the plane's nose direction (world)
const yawOf = (v) => Math.atan2(v.x, v.z) / D2R;
// B13a: YOU beside the nose, hands on hips, grinning at us; three crew cheer behind him
{ const t0 = WT(14, 'fastest'), Tm = WT(14, 'man'), Ta = WT(14, 'alive'), t1 = WT(14, 'broken') - 0.1;
  shot(t0, BASE_A ? 'dust' : 'dust', (un) => { const t = t0 + un * (t1 - t0); parkX1(t); const a = ARTW(), sd = SIDE(), fw = FWD(), you = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, -0.3).setY(GY);
      const c = X.frame(you.clone().addScaledVector(fw, -0.4).add(V(0, 1.25, 0)), 2.7 * (1 - 0.06 * ease(t0, t1, t)) * (1 - 0.08 * ease(Ta - 0.05, Ta + 0.5, t)), yawOf(sd) - 32, 5, 40); return c; },
    (u, t) => { setUpd(BASE, t); parkX1(t); if (MJ?.helmet) MJ.helmet(YOU, true); const a = ARTW(), sd = SIDE(), fw = FWD(), you = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, -0.3).setY(GY);
      place(YOU, you, Math.atan2(sd.x, sd.z) - 0.4, 'hips', [[t0, 'grin'], [Ta, 'happy']], t, { k2cam: 0.8, look: 0.3, accents: [Tm, Ta] });
      CREW.slice(0, 2).forEach((c, i) => { const p = you.clone().addScaledVector(fw, -1.25 - i * 1.1).addScaledVector(sd, -0.35 - i * 0.2).setY(GY); place(c, p, Math.atan2(sd.x, sd.z), 'cheer', [[t0, 'happy'], [Ta + i * 0.1, 'laugh']], t, { k2cam: 0.7, ph: i * 1.3 }); }); },
    { place: N_BASE, xf: true, dofType: 'fs', focusOn: YOU, noDutch: true, noFit: true, toneYaw: 55, sunEl: 34 });
  fx(WT(14, 'alive') + 0.05, 'sparkle', () => headW(YOU).add(V(0.4, 0.35, 0)), 0.5); }
// B13b: closer: on 'ribs' YOU opens his jacket to show the rib tape (a wince-grin), on 'broom' he raises the sawn-off
//       broom handle
{ const t0 = WT(14, 'broken') - 0.1, Tr = WT(14, 'ribs'), Tbr = WT(14, 'broom'), t1 = WT(14, 'plane') - 0.12;
  shot(t0, 'dust', (un) => { const t = t0 + un * (t1 - t0); parkX1(t); const a = ARTW(), sd = SIDE(), fw = FWD(), you = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, -0.3).setY(GY);
      return X.frame(you.clone().add(V(0, 1.36, 0)), 1.75 * (1 - 0.06 * ease(t0, t1, t)) * (1 - 0.1 * ease(Tbr - 0.05, Tbr + 0.4, t)), yawOf(sd) - 26, 4, 40); },
    (u, t) => { setUpd(BASE, t); parkX1(t); if (MJ?.helmet) MJ.helmet(YOU, true); const a = ARTW(), sd = SIDE(), fw = FWD(), you = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, -0.3).setY(GY); const br = t > Tbr - 0.08, open = ease(Tr - 0.25, Tr + 0.05, t);
      if (YOU.userData?.tape) YOU.userData.tape(open, t); else if (BAND && TORSO) { TORSO.material.map = open > 0.5 ? BAND : MAP0; TORSO.material.needsUpdate = true; }
      place(YOU, you, Math.atan2(sd.x, sd.z) - 0.35, 'idle', [[t0, 'happy'], [Tr, 'pain'], [Tr + 0.35, 'grin'], [Tbr, 'laugh']], t, { k2cam: 0.8, look: 0.3, accents: [Tr, Tbr],
        hl: br ? [-0.18, 1.18, 0.3] : [lerp(-0.25, -0.2, open), lerp(0.98, 1.22, open), 0.26], hr: br ? [0.36, 1.78 + 0.03 * Math.sin(t * 6), 0.18] : [0.25, 0.98, 0.05] });
      if (BROOM) { BROOM.visible = br; if (br) { YOU.root.updateMatrixWorld(true); const h = hw(YOU, 'r'); BROOM.position.copy(h).add(V(0, 0.08, 0)); BROOM.quaternion.copy(cam.quaternion); BROOM.rotateZ(-0.35); BROOM.updateMatrixWorld(true); } }
    },
    { place: N_BASE, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true, toneYaw: 55, sunEl: 34 }); }
// B13c: the nose art "Glamorous Glennis" big on 'named'; the camera glides back as the wife steps in beside YOU on 'wife'
{ const t0 = WT(14, 'plane') - 0.12, Tn = WT(14, 'named'), Tw = WT(14, 'wife'), Tri = WT(14, 'riding'), t1 = TB(15);
  shot(t0, 'dust', (un) => { const t = t0 + un * (t1 - t0); parkX1(t); const a = ARTW(), sd = SIDE(), fw = FWD(); const g = ease(Tw - 0.6, Tw + 0.4, t);
      const tg = a.clone().addScaledVector(fw, -0.3).add(V(0, 0.05, 0)).lerp(a.clone().addScaledVector(sd, 1.0).addScaledVector(fw, -0.25).add(V(0, 0.45, 0)), g);
      return X.frame(tg, lerp(2.7, 3.0, g) * (1 - 0.05 * ease(t0, Tn + 0.4, t)), yawOf(sd) - lerp(18, 26, g), lerp(2, 5, g), 40); },
    (u, t) => { setUpd(BASE, t); parkX1(t); if (MJ?.helmet) MJ.helmet(YOU, true); const a = ARTW(), sd = SIDE(), fw = FWD(), you = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, -0.6).setY(GY);
      if (YOU.userData?.tape) YOU.userData.tape(1, t); else if (BAND && TORSO) { TORSO.material.map = BAND; TORSO.material.needsUpdate = true; }
      const w1 = a.clone().addScaledVector(sd, 1.25).addScaledVector(fw, 0.55).setY(GY), w0 = w1.clone().addScaledVector(fw, 2.4);
      place(YOU, you, Math.atan2(sd.x, sd.z) + 0.3, t > Tn - 0.1 ? 'point' : 'idle', [[t0, 'grin'], [Tw, 'happy'], [Tri, 'laugh']], t, { k2cam: 0.75, look: 0.3, accents: [Tn, Tw], hr: t > Tn - 0.1 ? [0.5, 1.4, 0.3] : undefined });
      X.walkTo(WIFE, w0, w1, clamp((t - (Tw - 0.75)) / 0.75), 0, 1, Math.atan2(sd.x, sd.z) - 0.3, 'idle', [[t0, 'happy'], [Tri, 'laugh']], t, { k2cam: 0.75, look: 0.3 });
      if (BROOM) { YOU.root.updateMatrixWorld(true); BROOM.visible = true; const h = hw(YOU, 'l'); BROOM.position.copy(h).add(V(0, -0.1, 0)); BROOM.quaternion.copy(cam.quaternion); BROOM.rotateZ(0.12); BROOM.updateMatrixWorld(true); } },
    { place: N_BASE, dofType: 'fs', focusOn: YOU, noDutch: true, noFit: true, toneYaw: 55, sunEl: 34 }); }

// ===================================================================================================================
// [15] "Brave or reckless? Tell me in the comments."
// B14: (xf) the cockpit: YOU turns from the panel to the lens on 'Brave', eyebrows up; a little shrug on 'reckless'.
//      Held to the end.
{ const t0 = TB(15), Tb = WT(15, 'Brave'), Tr = WT(15, 'reckless'), Tt = WT(15, 'Tell'), t1 = END;
  shot(t0, 'in', hold(t0, ckCam(8, 1.4), [{ T: Tr - 0.04, f: 12, wMul: 0.95 }], { push: 0.0006, type: 'fs' }),
    (u, t) => { cockUpd(t, null, 0, 1.06); const tn = ease(Tb - 0.15, Tb + 0.15, t), sh = t > Tr - 0.05 && t < Tt + 0.4;
      sitYou(t, [[t0, 'focus'], [Tb, 'sceptical'], [Tr, 'surprised'], [Tt + 0.3, 'grin']], { ry: lerp(-0.5, 0, tn), k2cam: lerp(0.3, 0.9, tn), accents: [Tb, Tr], hl: sh ? [-0.46, 1.28, 0.22] : [-0.14, 1.02, 0.36], hr: sh ? [0.46, 1.28, 0.22] : [0.14, 1.02, 0.36] }); },
    { place: N_COCK, xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true });
  fx(TB(15) + 0.4, 'sparkle', () => headW(YOU).add(V(0.4, 0.32, 0.1)), 0.45); }

// A may hide body parts of the shared cast or swap materials in its own shots: restore what was visible at build time
// before each of my shots, reset my per-shot changes (torso map, finger, hats), and drop the props I use.
const BODY0 = []; for (const c of SHARED) { for (const ch of c.body.children) if (ch !== c.head && ch.visible) BODY0.push(ch); for (const ch of c.root.children) if (ch !== c.body && ch.visible) BODY0.push(ch); }
const HATS = SHARED.filter(c => c.hat && c.hat.visible).map(c => c.hat);
const ALLC = [...new Set([...SHARED, DRIVER])];
const mine = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
for (const sh of S) { const f = sh.act;
  if (!mine.has(sh)) { if (TORSO && MAP0 && BAND) sh.act = (u, t) => { if (TORSO.material.map !== MAP0) { TORSO.material.map = MAP0; TORSO.material.needsUpdate = true; } f(u, t); }; continue; }
  sh.act = (u, t) => { for (const ch of BODY0) ch.visible = true; for (const h of HATS) h.visible = true; for (const c of SHARED) { c.head.rotation.set(0, 0, 0); c.turn = null; } for (const c of ALLC) { c.body.scale.set(1, 1, 1); c.body.position.set(0, 0, 0); }
    if (PH.props0) PH.props0(); if (TORSO && MAP0 && TORSO.material.map !== MAP0) { TORSO.material.map = MAP0; TORSO.material.needsUpdate = true; } if (YOU.userData?.tape) YOU.userData.tape(0, t); if (YOU.userData?.look) YOU.userData.look('jacket');
    FINGER.visible = false; FOLDER.scale.setScalar(1); f(u, t); }; }
}
