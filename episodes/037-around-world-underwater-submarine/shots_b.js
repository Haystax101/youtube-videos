// Ep 037 shots, beats 7-14 (TB(7) to the end). Owner: agent B. build(X) pushes this part's shots with X.shot() in time
// order, every event keyed to words (WT / TB), every value a pure function of t.
// [7]  B1  the bunk room: YOU lying in the middle bunk takes a huge breath (chest swells), puzzled; a '?' pops on 'surfacing'
// [8]  B2  the reactor room: the core port glows blue on 'reactor'; the NO AIR NEEDED sign lights on 'no'; the engineer's
//          thumbs up on 'air'
//      B3  the moonlit night sea: the sail just awash; on 'raise' the snorkel mast slides up; on 'suck' air swirls dive in
// [9]  B4  the comic queue: four sailors share one long bendy snorkel hose from the ceiling, the mouthpiece passing down
//          the line on the words; each one takes a big happy breath in turn
// [10] B5  (xf) Mactan from the sea: turquoise water, palms, huts; a glide to the white Magellan obelisk on 'Magellan'
//      B6  the teenage fisherman paddling his outrigger canoe; the periscope pops up beside him on 'spots'; he freezes
// [11] B7  YOU at the periscope raises a 1960 camera to the eyepiece: click and flash on 'him'
//      B8  the round periscope view (crosshairs) of the frozen fisherman; on 'thinks' a thought bubble pops above him with
//          a cartoon sea serpent whose head is a periscope
// [12] B10 (xf) the homecoming harbour: the sub at the pier, sailors on deck, a waving crowd, flags, WELCOME HOME
//      B11 the 1960 press room: the president at the podium with the microphones gestures at the route map; flashbulbs
// [13] B11b the newsboy on the pier holds up the paper: AROUND THE WORLD UNDER THE SEA!
//      B12 (xf) the Mactan beach: the fisherman, arms wide, tells two friends; the sea-monster bubble above him
// [14] B13 (xf) YOU at the periscope turns from the eyepiece to the lens, eyebrows up. Held to the end.
// Reusable sets / props: prototypes/ricks-look/mactan1960.js. Agent A's cast and sets (X.P037) are used when present;
// stand-ins otherwise (switches automatically).
import * as MC from '../../prototypes/ricks-look/mactan1960.js';
import * as AT from '../../prototypes/ricks-look/athens1896.js';
import * as TR6 from '../../prototypes/ricks-look/triton1960.js';   // read-only: agent A's sub constants
export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, makeSticky, wp, place, shot, hold, fx, frame, DUR, S, D2R, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = X.P037 || null;
const END = DUR;
const pop = (T, t, d = 0.18) => { const k = ease(T - 0.04, T + d, t); return k * (1 + 0.22 * Math.exp(-Math.max(0, t - T - d) * 7) * (k >= 1 ? 1 : 0)); };
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const add = (spec, dx = true) => { const c = makeSticky(THREE, spec); if (dx) TR6.dress(THREE, c, 'sailor'); return X.addCast(c); };   // agent A's sailor cap rim, same crew look
const setUpd = (G, t, s, q) => { if (G.userData.update) G.userData.update(t, s, q); };
const hw = (c, s = 'r') => c.handWorld(s, V(0, 0, 0));
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));

// ---------------- cast ----------------
const YOU = PA?.YOU || add(TR6.youSpec());
const CREWA = PA?.CREW || [];
const SN = [4, 5, 6, 0].map(i => add(TR6.crewSpec(i)));          // the snorkel queue (agent A's crew looks, other seeds)
const SLEEPER = add(TR6.crewSpec(7));
const ENG = add(MC.engineerSpec());
const FISH = PA?.FISHER || add(TR6.fishermanSpec(), false);   // agent A's fisherman (he is in the hook) when registered
const FR = [0, 1].map(i => add(MC.friendSpec(i), false));
const PRES = add(MC.presidentSpec(), false); MC.tie(PRES, '#c8302a');
const PHOTO = [0, 1].map(i => add(MC.photogSpec(i), false));
const NEWSB = add(MC.newsboySpec(), false);
const BAND = [0, 1, 2].map(i => add(MC.bandSpec(i)));
const SHARED = [YOU, ...CREWA, ...(PA?.FISHER ? [FISH] : [])];
const THUMB = MC.thumbUp(THREE); ENG.hand('r').add(THUMB);

// ---------------- sets ----------------
const BUNK = X.addSet('b_bunk', MC.bunkRoom(THREE, {}));
const REACT = X.addSet('b_reactor', MC.reactorRoom(THREE, {}));
const NIGHT = X.addSet('b_night', MC.nightSea(THREE, {})); NIGHT.userData.cam = cam;
const HALL = X.addSet('b_hall', MC.snorkelHall(THREE, {}));
const ISLE = X.addSet('b_mactan', MC.mactan(THREE, {}));
let CONN = PA?.sets?.control || null, CONN_MINE = false;
if (!CONN || !CONN.userData.marks?.peri) { CONN = X.addSet('b_conn0', MC.connStandIn(THREE, {})); CONN_MINE = true; }
const HARB = X.addSet('b_harbour', MC.harbourHome(THREE, {})); HARB.userData.cam = cam;
const PRESS = X.addSet('b_press', MC.pressRoom(THREE, {}));
const nameOf = (g) => Object.keys(X.SETS).find(k => X.SETS[k] === g);
const CONN_N = nameOf(CONN);
const at = (G) => (x, y, z) => wp(G, V(x, y, z));
const mkw = (G, n) => wp(G, G.userData.marks[n]);
const Pb = at(BUNK), Pr = at(REACT), Pn = at(NIGHT), Ph = at(HALL), Pi = at(ISLE), Ph2 = at(HARB), Pp = at(PRESS);

// ---------------- props ----------------
const QM = X.addProp(MC.qPop(THREE, '?', { h: 0.42 }));
const CAMR = P_(MC.camera1960(THREE));
const CAMP = [P_(MC.camera1960(THREE)), P_(MC.camera1960(THREE))];
const CANOE = P_(MC.outrigger(THREE));
const BUB = X.addProp(MC.thoughtBubble(THREE));
const MASK = X.addProp(MC.periscopeMask(THREE));
const PAPER = P_(MC.newspaper(THREE));
const BULBS = [X.addProp(MC.flashBulb(THREE)), X.addProp(MC.flashBulb(THREE))];
const TUBA = P_(AT.tuba(THREE));
const TRUMP = P_(AT.trumpet(THREE));

// ---------------- helpers ----------------
// periscope spot in the control room: agent A's column (marks.peri = column foot, eyepiece at y 1.62, z +0.39) or the stand-in's
const PERI = CONN_MINE ? { spot: mkw(CONN, 'peri'), eye: mkw(CONN, 'eye') } : { spot: mkw(CONN, 'peri').add(V(0, 0, 0.62)), eye: mkw(CONN, 'peri').add(V(0, 1.62, 0.42)) };
// the submarine: agent A's prop (TR6.submarine) or the stand-in (same convention: bow +x, hull axis y 0, marks, set(t, q))
const SUBP = PA?.props?.SUB || P_(MC.subStandIn(THREE));
const SUB_A = !!PA?.props?.SUB, SM = SUBP.userData.marks, SAIL_C = SUB_A ? (TR6.SAIL_X0 + TR6.SAIL_X1) / 2 : SUBP.userData.sailX, SAIL_L = SUB_A ? TR6.SAIL_X1 - TR6.SAIL_X0 : 14;
const SAIL_TOP = SUB_A ? TR6.SAIL_TOP : SM.sailTop.y, DECK_Y = SUB_A ? TR6.DECK_Y : SUBP.userData.deckY;
const placeSub = (G, x, y, z, yaw, t, q) => { SUBP.visible = true; SUBP.position.copy(wp(G, V(x, y, z))); SUBP.rotation.set(0, yaw, 0); SUBP.userData.set(t, q); SUBP.updateMatrixWorld(true); };
// the canoe on the swell: position / yaw / roll, and the paddler sitting in it
const CANOE_AT = mkw(ISLE, 'canoe'), CANOE_RY = Math.PI + 0.45;   // bow toward the sea-side cameras, outriggers spread left and right
const canoeAt = (t) => { const sy = ISLE.userData.seaY; const p = CANOE_AT.clone(); p.y += sy(CANOE_AT.x, CANOE_AT.z, t) + 0.02; CANOE.visible = true; CANOE.position.copy(p);
  CANOE.rotation.set(0.03 * Math.sin(t * 1.3), CANOE_RY + 0.03 * Math.sin(t * 0.5), 0.05 * Math.sin(t * 1.7)); CANOE.updateMatrixWorld(true); return p; };
const fisherInCanoe = (t, expr, o = {}) => { canoeAt(t); const seat = CANOE.localToWorld(V(0, 0, -0.25));
  const paddling = o.paddle ?? false, a = t * 4.2, sw = Math.sin(a);
  const hl = paddling ? [0.12 + 0.05 * sw, 1.2 + 0.12 * sw, 0.32] : (o.hl || [-0.4, 1.35, 0.3]), hr = paddling ? [0.42 + 0.03 * sw, 0.78 + 0.1 * sw, 0.3 + 0.25 * sw] : (o.hr || [0.4, 1.35, 0.3]);
  place(FISH, seat, CANOE_RY + (o.dry ?? 0), 'sitHold', expr, t, { seat: 0.32, still: !!o.still, k2cam: o.k2cam ?? 0.7, look: 0.3, hl, hr, accents: o.accents });
  const pad = CANOE.userData.paddle; pad.visible = true;
  if (paddling || o.holdPaddle) { const L = hw(FISH, 'l'), R = hw(FISH, 'r'), d = R.clone().sub(L).normalize(); CANOE.worldToLocal(L); CANOE.worldToLocal(R); const dl = R.clone().sub(L).normalize();
    pad.position.copy(L).lerp(R, 0.5); pad.quaternion.setFromUnitVectors(V(0, 1, 0), dl.clone().negate()); pad.position.addScaledVector(dl, 0.15); }
  else { pad.position.set(0.3, 0.42, 0.6); pad.rotation.set(Math.PI / 2 - 0.1, 0, 0.1); } };

// ===================================================================================================================
// [7] "So how do you breathe for two months without surfacing?"
// B1: the bunk room: YOU sits on his footlocker in front of the bunks (a shipmate asleep in the bunk behind); on
//     'breathe' his chest swells with one huge breath, then he lets it out, puzzled; on 'surfacing' a yellow '?' pops
{ const t0 = TB(7), Tb = WT(7, 'breathe'), Tm = WT(7, 'months'), Ts = WT(7, 'surfacing');
  const LK = mkw(BUNK, 'locker'), LO = mkw(BUNK, 'lowL');
  shot(t0, 'in', hold(t0, { tg: LK.clone().add(V(-0.1, 1.3, 0.1)), w: 2.0, yaw: 14, elev: 4, fov: 40 }, [{ T: Ts - 0.04, f: 14, wMul: 0.9, tg: LK.clone().add(V(0.0, 1.38, 0.1)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const br = ease(Tb - 0.05, Tb + 0.45, t) * (1 - ease(Tm + 0.15, Ts - 0.05, t)), q2 = t > Ts - 0.1;
      place(YOU, LK, 0.1, 'sit', [[t0, 'focus'], [Tb, 'surprised'], [Tm + 0.2, 'focus'], [Ts, 'sceptical']], t, { seat: 0.45, k2cam: 0.85, look: 0.3, accents: [Tm, Ts], hl: q2 ? [0.02, 1.08, 0.3] : [-0.16, 1.18 + 0.05 * br, 0.3], hr: q2 ? [0.07, 1.48, 0.34] : [0.16, 1.16 + 0.05 * br, 0.3] });
      YOU.body.scale.set(1 + 0.09 * br, 1 + 0.04 * br, 1 + 0.14 * br);
      place(SLEEPER, LO.clone().add(V(0.2, 0, 0)), Math.PI / 2, 'lie', 'sleepy', t, { seat: 0.1, lie: 1.4, chin: 0.2, still: true, toss: 0.4 });
      const q = pop(Ts + 0.02, t); QM.visible = q > 0.01; QM.position.copy(headW(YOU)).add(V(0.36, 0.42, 0.1)); QM.scale.copy(QM.userData.base).multiplyScalar(Math.max(1e-3, q * (1 + 0.05 * Math.sin(t * 8)))); },
    { place: 'b_bunk', dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [8] "You see, the nuclear reactor needs no air, and at night you raise a tube to suck in fresh air."
// B2: the reactor room: the engineer beside the glowing vessel points at the core on 'reactor'; the NO AIR NEEDED sign
//     lights up on 'no' and he turns to us with a thumbs up on 'air'
{ const t0 = TB(8), Tr = WT(8, 'reactor'), Tn = WT(8, 'no'), Ta = WT(8, 'air'), t1 = WT(8, 'and');
  const EP = mkw(REACT, 'eng'), CORE = mkw(REACT, 'core');
  shot(t0, 'in', hold(t0, { tg: Pr(-0.75, 1.85, -0.7), w: 2.95, yaw: 10, elev: 4, fov: 40 }, [{ T: Tr - 0.04, f: 16, wMul: 0.92, tg: Pr(-0.45, 1.75, -0.7) }, { T: Ta - 0.04, f: 14, wMul: 0.92, tg: Pr(-0.85, 1.85, -0.7) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(REACT, t, null, { sign: ease(Tn - 0.05, Tn + 0.12, t), glow: ease(Tr - 0.1, Tr + 0.3, t) }); const up = t > Ta - 0.1;
      THUMB.visible = up; place(ENG, EP, up ? 0.15 : 0.7, up ? 'idle' : (t > Tr - 0.15 ? 'point' : 'idle'), [[t0, 'happy'], [Tr, 'kind'], [Ta, 'grin']], t, { k2cam: 0.7, look: 0.3, accents: [Tr, Ta], hr: up ? [0.4, 1.62, 0.32] : undefined }); },
    { place: 'b_reactor', dofType: 'ms', focusOn: ENG, noDutch: true, noFit: true });
  fx(WT(8, 'no') + 0.1, 'sparkle', () => mkw(REACT, 'sign').add(V(0.75, 0.4, 0.1)), 0.55); }
// B3: night: the moon, the sea, the sail awash; on 'raise' the snorkel mast slides up out of the sail, on 'suck' curly
//     air wisps spiral in and dive into its head
{ const t0 = WT(8, 'and'), Tr = WT(8, 'raise'), Ts = WT(8, 'suck'), Tf = WT(8, 'fresh'), t1 = TB(9);
  // the sub with its sail centre at the set origin and the sail top 1.6 m above the water
  const SX = -SAIL_C, SY = 1.6 - SAIL_TOP, HEADL = V(SM.snorkTop.x + SX, SM.snorkTop.y + SY, SM.snorkTop.z);
  shot(t0, 'in', hold(t0, { tg: Pn(HEADL.x * 0.5, 3.4, 0), w: 13, yaw: 28, elev: 5, fov: 40 }, [{ T: Ts - 0.04, f: 18, wMul: 0.72, tg: Pn(HEADL.x, HEADL.y - 0.6, 0) }], { push: 0.0016, type: 'fs' }),
    (u, t) => { const ra = ease(Tr - 0.05, Tr + 0.55, t); placeSub(NIGHT, SX, SY, 0, 0, t, { snorkel: ra, peri: 0.35, prop: 0.6 });
      setUpd(NIGHT, t, null, { sail: V(0, 0, 0), sailL: SAIL_L, head: HEADL, air: ease(Ts - 0.1, Ts + 0.3, t) }); },
    { place: 'b_night', xf: true, dofType: 'ws', focusOn: null, noDutch: true, noFit: true }); }

// ===================================================================================================================
// [9] "It's like a whole ship full of people breathing through one snorkel."
// B4: the queue of four sailors under one hose: the mouthpiece passes down the line (front to back) on the words; the one
//     breathing beams (cheeks full, eyes shut), the others wait their turn with puffed-out held breaths
{ const t0 = TB(9), T1 = WT(9, 'full'), T2 = WT(9, 'breathing'), T3 = WT(9, 'snorkel'), t1 = TB(10);
  const Q = [0, 1, 2, 3].map(i => mkw(HALL, 'q' + i));
  const turn = (t) => { const ks = [t0 - 1, T1, T2, T3]; let i = 0; for (let j = 0; j < 4; j++) if (t >= ks[j]) i = j; const k = ease(ks[i], ks[i] + 0.28, t); return { i, k }; };
  const mouthOf = (c) => { const h = headW(c), d = cam.position.clone().sub(h).setY(0).normalize(); return h.add(V(0, -0.12, 0)).addScaledVector(d, 0.24); };
  shot(t0, 'in', hold(t0, { tg: Q[0].clone().lerp(Q[1], 0.5).add(V(0, 1.55, 0)), w: 2.7, yaw: -18, elev: 6, fov: 40 }, [{ T: T2 - 0.04, f: 20, wMul: 1.1, tg: Q[1].clone().lerp(Q[2], 0.5).add(V(0, 1.5, 0)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const { i, k } = turn(t);
      SN.forEach((c, j) => { const on = j === i, done = j < i; const ex = on ? 'laugh' : done ? 'happy' : 'worried';
        place(c, Q[j], -0.3, on ? 'hold' : done ? 'hips' : 'idle', ex, t, { k2cam: 0.75, look: 0.3, ph: j * 1.7, hl: on ? [-0.08, 1.42, 0.36] : undefined, hr: on ? [0.08, 1.4, 0.36] : undefined });
        c.body.scale.set(on ? 1 + 0.07 * Math.sin(Math.PI * clamp((t - (j ? [T1, T2, T3][j - 1] : t0)) * 1.4)) : 1, 1, 1); });
      SN.forEach(c => c.root.updateMatrixWorld(true));
      const m0 = mouthOf(SN[Math.max(0, i - 1)]), m1 = mouthOf(SN[i]); const m = i === 0 ? m1 : m0.lerp(m1, k); m.y += Math.sin(Math.PI * k) * (i ? 0.18 : 0);
      HALL.userData.hose(m, 0); },
    { place: 'b_hall', xf: true, dofType: 'ms', focusOn: SN[0], noDutch: true, noFit: true }); }

// ===================================================================================================================
// [10] "Halfway round, near the spot where Magellan was killed, a teenage fisherman in a wooden canoe spots your periscope."
// B5: (xf) Mactan from the water: turquoise sea, white sand, palms and nipa huts; on 'Magellan' a glide to the obelisk
{ const t0 = TB(10), Tm = WT(10, 'Magellan'), Tk = WT(10, 'killed'), t1 = WT(10, 'a');
  const MON = mkw(ISLE, 'monument');
  shot(t0, 'day', hold(t0, { tg: Pi(2, 6, 12), w: 46, yaw: 196, elev: 6, fov: 40 }, [{ T: Tm - 0.04, f: 26, w: 15, tg: MON.clone().add(V(-0.5, 5.6, 0)), yaw: 192, elev: 7 }], { push: 0.0016, type: 'ws' }),
    (u, t) => { setUpd(ISLE, t, null, { peri: 0 }); },
    { place: 'b_mactan', xf: true, dofType: 'ws', focusOn: null, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 }); }
// B6: the fisherman paddles his outrigger; the periscope slides up out of the water to his left on 'spots': he freezes,
//     eyes huge, paddle in mid-air
const PERI_AT = (() => { const c = mkw(ISLE, 'canoe'); return V(c.x - ISLE.position.x + 2.5, 0, c.z + 2.2); })();   // set-local: beside him, a little beyond
{ const t0 = WT(10, 'a'), Tt = WT(10, 'teenage'), Tc = WT(10, 'canoe'), Tsp = WT(10, 'spots'), Tp = WT(10, 'periscope'), t1 = Tp;
  shot(t0, 'day', hold(t0, { tg: CANOE_AT.clone().add(V(1.05, 1.45, 0.8)), w: 3.7, yaw: 194, elev: 5, fov: 40 }, [{ T: Tsp - 0.04, f: 16, wMul: 0.9, tg: CANOE_AT.clone().add(V(0.9, 1.5, 0.6)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { const pk = ease(Tsp - 0.75, Tsp - 0.05, t); if (PA?.helpers?.periAt) { setUpd(ISLE, t, null, { peri: 0 }); PA.helpers.periAt(ISLE, PERI_AT.x, PERI_AT.z, pk, t, 2.6); } else setUpd(ISLE, t, null, { peri: pk, periAt: PERI_AT, periYaw: 0.9 }); const fr = t > Tsp - 0.05;
      fisherInCanoe(t, [[t0, 'happy'], [Tsp, 'shock']], { paddle: !fr, holdPaddle: fr, still: fr, dry: fr ? 0.6 : 0, k2cam: 0.75, hl: [-0.1, 1.3, 0.35], hr: [0.35, 1.2, 0.38] }); },
    { place: 'b_mactan', dofType: 'fs', focusOn: FISH, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 });
  fx(Tsp + 0.08, 'impact', () => headW(FISH).add(V(0.35, 0.35, 0)), 0.5); }

// ===================================================================================================================
// [11] "You photograph him through the periscope. He thinks he's just met a sea monster."
// B7: the control room: YOU at the periscope, one hand on the handle, lifts the 1960 camera to the eyepiece on
//     'photograph': click and flash on 'him'
{ const t0 = WT(10, 'periscope'), Tph = WT(11, 'photograph'), Th = WT(11, 'him'), t1 = WT(11, 'through');
  const SP = PERI.spot.clone().add(V(0.62, 0, 0.1)), EYE = PERI.eye.clone();
  shot(t0, 'in', hold(t0, { tg: SP.clone().add(V(-0.3, 0, 0)).setY(EYE.y - 0.05), w: 2.05, yaw: 24, elev: 3, fov: 40 }, [{ T: Th - 0.04, f: 12, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { if (CONN_MINE) setUpd(CONN, t); else if (PA.controlUpdate) PA.controlUpdate(t); const lift = ease(Tph - 0.25, Tph + 0.2, t);
      const ry = yawTo(SP, EYE) * 0.5;
      place(YOU, SP, ry, 'idle', [[t0, 'focus'], [Tph, 'grin'], [Th + 0.1, 'happy']], t, { k2cam: 0.7, look: 0.25, accents: [Tph], hl: [lerp(-0.42, -0.72, lift), 1.42 + 0.12 * lift, 0.24], hr: [lerp(0.1, -0.48, lift), lerp(1.0, 1.52, lift), lerp(0.3, 0.3, lift)] });
      YOU.root.updateMatrixWorld(true); const a = hw(YOU, 'l'), b = hw(YOU, 'r'); CAMR.visible = true; CAMR.position.copy(a).lerp(b, 0.5).add(V(0, 0.02, 0)); CAMR.rotation.set(0, yawTo(SP, EYE) + Math.PI * 0.0, 0);
      CAMR.lookAt(EYE.clone().setY(CAMR.position.y)); },
    { place: CONN_N, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true });
  fx(WT(11, 'him') + 0.02, 'flash', () => CAMR.userData.flashAt(), 0.6); }
// B8: the periscope view: through the round window with crosshairs, the fisherman frozen in his canoe staring straight at
//     us; on 'thinks' a thought bubble pops above him: a green sea serpent whose head is a periscope
{ const t0 = WT(11, 'through'), Tth = WT(11, 'thinks'), Tm = WT(11, 'monster'), t1 = TB(12);
  const VIEW = (() => { const c = CANOE_AT.clone(), pa = wp(ISLE, PERI_AT.clone()), d = pa.clone().sub(c).setY(0).normalize(); return c.clone().addScaledVector(d, 17).setY(2.3); })();
  shot(t0, 'day', (un) => { const t = t0 + un * (t1 - t0), z = ease(Tth - 0.1, Tth + 0.45, t), f = CANOE_AT.clone().add(V(-0.3 * z, 1.25 + 0.45 * z, 0));
      return { p: VIEW.clone().add(V(0.03 * Math.sin(t * 1.6), 0.04 * Math.sin(t * 1.2), 0)), l: f, fov: lerp(13, 21, z) * (1 - 0.06 * ease(Tm - 0.05, Tm + 0.35, t)) }; },
    (u, t) => { setUpd(ISLE, t, null, { peri: 0 }); const q = pop(Tth, t, 0.25);
      fisherInCanoe(t, [[t0, 'shock'], [Tth + 0.2, 'surprised']], { holdPaddle: true, still: true, k2cam: 0.95, dry: Math.atan2(Math.sin(yawTo(CANOE_AT, VIEW) - CANOE_RY), Math.cos(yawTo(CANOE_AT, VIEW) - CANOE_RY)) });
      BUB.position.copy(headW(FISH)).add(V(-0.75, 1.0, 0)); BUB.userData.set(t, q * 0.62, cam, headW(FISH).add(V(-0.1, 0.25, 0)));
      MASK.visible = true; MASK.userData.fit(cam, 1); },
    { place: 'b_mactan', dofType: 'fs', focusOn: FISH, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 });
  fx(Tth + 0.15, 'sparkle', () => BUB.position.clone().add(V(0.9, 0.5, 0)), 0.5); }

// ===================================================================================================================
// [12] "Two months later you're home, and the president tells the world."
// B10: (xf) the homecoming: from the water off the pier: the sub alongside with the crew lined on deck, the waving crowd
//      on the pier, flags and bunting, WELCOME HOME on the sheds, the navy band at the front playing
const PY = 1.6;
{ const t0 = TB(12), Th = WT(12, 'home'), t1 = WT(12, 'the');
  const BP = mkw(HARB, 'band');
  shot(t0, 'day', hold(t0, { tg: Ph2(2, 8.5, 6), w: 26, yaw: 200, elev: 11, fov: 40 }, [{ T: Th - 0.04, f: 18, wMul: 0.9 }], { push: 0.0018, type: 'ws' }),
    (u, t) => { setUpd(HARB, t, null, { cheer: 1 }); bandAt(t); const SB = HARB.userData.marks.sub; placeSub(HARB, SB.x - 14 - SAIL_C, HARB.userData.DECK - DECK_Y, SB.z, 0, t, { flag: true, prop: 0 }); },
    { place: 'b_harbour', xf: true, dofType: 'ws', focusOn: null, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 }); }
function bandAt(t) { const BP = mkw(HARB, 'band'); BAND.forEach((c, i) => { const p = BP.clone().add(V(i * 1.05 - 1.05, 0, (i % 2) * 0.25)); place(c, p, Math.PI, i === 1 ? 'hold' : 'drink', 'happy', t, { k2cam: 0.6, ph: i * 2, look: 0.2 }); });
  BAND[0].root.updateMatrixWorld(true); TRUMP.visible = true; TRUMP.position.copy(hw(BAND[0], 'r')); TRUMP.rotation.set(-0.2 + 0.05 * Math.sin(t * 5), BAND[0].root.rotation.y, 0);
  BAND[1].root.updateMatrixWorld(true); TUBA.visible = true; TUBA.position.copy(hw(BAND[1], 'r').lerp(hw(BAND[1], 'l'), 0.5)).add(V(0, -0.15, 0)); TUBA.rotation.set(0, BAND[1].root.rotation.y + Math.PI / 2, 0.05 * Math.sin(t * 4));
  const c2 = BAND[2]; c2.root.updateMatrixWorld(true); }
// B11: the press room: the president at the podium speaks into the microphones, raises an arm to the route map on
//      'world'; the photographers' flashbulbs fire on 'tells' and 'world'
{ const t0 = WT(12, 'the'), Tt = WT(12, 'tells'), Tw = WT(12, 'world'), t1 = TB(13);
  const POD = mkw(PRESS, 'podium');
  shot(t0, 'in', hold(t0, { tg: POD.clone().add(V(0, 1.95, 0.2)), w: 2.6, yaw: 6, elev: 3, fov: 40 }, [{ T: Tw - 0.04, f: 14, wMul: 0.9 }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(PRESS, t); const g = t > Tw - 0.1;
      place(PRES, POD, 0, g ? 'pointup' : 'hold', [[t0, 'happy'], [Tt, 'grin']], t, { k2cam: 0.85, look: 0.3, accents: [Tt, Tw], talk: 0.5 + 0.5 * Math.sin(t * 17), hl: g ? [-0.2, 1.0, 0.3] : [-0.22, 1.12, 0.32], hr: g ? undefined : [0.22, 1.12, 0.32] });
      const PPOS = [Pp(-1.3, 0, 0.95), Pp(1.35, 0, 1.05)];
      PHOTO.forEach((c, i) => { place(c, PPOS[i], i ? -0.75 : 0.75, 'hold', 'focus', t, { k2cam: 0.35, ph: i * 3, hl: [-0.1, 1.55, 0.3], hr: [0.1, 1.55, 0.3] }); c.root.updateMatrixWorld(true);
        const cp = hw(c, 'l').lerp(hw(c, 'r'), 0.5); CAMP[i].visible = true; CAMP[i].position.copy(cp); CAMP[i].lookAt(POD.clone().add(V(0, 1.6, 0)));
        const T = i ? Tw : Tt, k = clamp(1 - (t - T) / 0.18) * (t >= T ? 1 : 0); BULBS[i].visible = k > 0.01; BULBS[i].position.copy(CAMP[i].userData.flashAt()); BULBS[i].scale.setScalar(0.9 * k + 1e-3); }); },
    { place: 'b_press', dofType: 'ms', focusOn: PRES, noDutch: true, noFit: true });
  fx(WT(12, 'tells') + 0.02, 'flash', () => CAMP[0].userData.flashAt(), 0.5);
  fx(WT(12, 'world') + 0.02, 'flash', () => CAMP[1].userData.flashAt(), 0.5); }

// ===================================================================================================================
// [13] "The most secret voyage on Earth had one witness, and he thought it was a sea monster."
// B11b: on the pier the newsboy holds up the front page, shouting: AROUND THE WORLD UNDER THE SEA!
{ const t0 = TB(13), Ts = WT(13, 'secret'), Te = WT(13, 'Earth'), t1 = WT(13, 'one');
  const NP = mkw(HARB, 'news');
  shot(t0, 'day', hold(t0, { tg: NP.clone().add(V(0.05, 1.45, -0.2)), w: 2.0, yaw: 186, elev: 14, fov: 40 }, [{ T: Ts - 0.04, f: 16, wMul: 0.9, tg: NP.clone().add(V(0.0, 1.42, -0.2)) }], { push: 0.0016, type: 'ms' }),
    (u, t) => { setUpd(HARB, t, null, { cheer: 0.6 }); const ry = Math.PI; const SB = HARB.userData.marks.sub; placeSub(HARB, SB.x + 8 - SAIL_C, HARB.userData.DECK - DECK_Y, SB.z, 0, t, { flag: true, prop: 0 });
      place(NEWSB, NP, ry, 'idle', [[t0, 'shock'], [Te, 'grin']], t, { k2cam: 0.8, look: 0.25, accents: [Ts, Te], talk: 0.6 + 0.4 * Math.sin(t * 15), hr: [0.5, 1.5, 0.3], hl: [-0.25, 1.0, 0.2] });
      NEWSB.root.updateMatrixWorld(true); const h = hw(NEWSB, 'r'), CR = V(1, 0, 0).applyQuaternion(cam.quaternion); PAPER.visible = true;
      PAPER.position.copy(h).addScaledVector(CR, -0.2).add(V(0, -0.22, 0)); PAPER.quaternion.copy(cam.quaternion); PAPER.rotateZ(0.06 + 0.03 * Math.sin(t * 3.1)); PAPER.rotateY(0.18 + 0.04 * Math.sin(t * 2.3)); },
    { place: 'b_harbour', dofType: 'ms', focusOn: NEWSB, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 }); }
// B12: (xf) the Mactan beach: the fisherman stands by his canoe telling two friends, arms wide; on 'thought' the sea-monster
//      bubble pops above him; on 'monster' his arms go up and the friends laugh
{ const t0 = WT(13, 'one'), Tth = WT(13, 'thought'), Tm = WT(13, 'monster', 1), t1 = TB(14);
  const B = mkw(ISLE, 'beach'), F0 = mkw(ISLE, 'friend0'), F1 = mkw(ISLE, 'friend1');
  const FP = B.clone().add(V(-0.7, 0, -1.0)), A0 = B.clone().add(V(0.5, 0, -0.4)), A1 = B.clone().add(V(-1.85, 0, -0.1));
  shot(t0, 'day', hold(t0, { tg: FP.clone().lerp(A0, 0.4).add(V(-0.3, 1.85, 0)), w: 3.5, yaw: 196, elev: 5, fov: 40 }, [{ T: Tm - 0.04, f: 16, wMul: 0.9 }], { push: 0.0016, type: 'fs' }),
    (u, t) => { setUpd(ISLE, t, null, { peri: 0 }); CANOE.visible = false; const wide = t < Tm - 0.1;
      place(FISH, FP, Math.PI + 0.3, wide ? 'shrug' : 'cheer', [[t0, 'shock'], [Tth, 'grin'], [Tm, 'laugh']], t, { k2cam: 0.8, look: 0.3, accents: [WT(13, 'witness'), Tth], talk: 0.5 + 0.5 * Math.sin(t * 16), hl: wide ? [-0.62, 1.32, 0.18] : undefined, hr: wide ? [0.62, 1.32, 0.18] : undefined });
      place(FR[0], A0, Math.PI - 0.6, 'hips', [[t0, 'surprised'], [Tm + 0.1, 'laugh']], t, { k2cam: 0.6, look: 0.3, ph: 1 });
      place(FR[1], A1, Math.PI + 0.8, 'chin', [[t0, 'sceptical'], [Tm + 0.15, 'laugh']], t, { k2cam: 0.6, look: 0.3, ph: 2 });
      const q = pop(Tth, t, 0.25); BUB.position.copy(headW(FISH)).add(V(0.1, 1.2, 0)); BUB.userData.set(t, q * 0.9, cam, headW(FISH).add(V(0, 0.25, 0))); },
    { place: 'b_mactan', xf: true, dofType: 'fs', focusOn: FISH, noDutch: true, noFit: true, toneYaw: 120, sunEl: 40 });
  fx(WT(13, 'thought') + 0.15, 'sparkle', () => BUB.position.clone().add(V(-0.9, 0.5, 0)), 0.5); }

// ===================================================================================================================
// [14] "Would you have stayed underwater for two months?"
// B13: (xf) the control room: YOU at the periscope eyepiece turns to the lens on 'you', eyebrows up, a small shrug on
//      'months'. Held to the end.
{ const t0 = TB(14), Ty = WT(14, 'you'), Tm = WT(14, 'months'), t1 = END;
  const SP = PERI.spot.clone().add(V(0.3, 0, 0.05)), EYE = PERI.eye.clone();
  shot(t0, 'in', hold(t0, { tg: SP.clone().add(V(-0.1, 1.62, 0.05)), w: 1.7, yaw: 40, elev: 3, fov: 40 }, [{ T: Tm - 0.04, f: 12, wMul: 0.92 }], { push: 0.0014, type: 'ms' }),
    (u, t) => { if (CONN_MINE) setUpd(CONN, t); else if (PA.controlUpdate) PA.controlUpdate(t); const tn = ease(Ty - 0.15, Ty + 0.15, t), sh = t > Tm - 0.05;
      place(YOU, SP, lerp(yawTo(SP, EYE) * 0.9, 0.15, tn), sh ? 'shrug' : 'idle', [[t0, 'focus'], [Ty, 'sceptical'], [Tm, 'surprised']], t, { k2cam: lerp(0.35, 0.9, tn), look: 0.3, accents: [Ty, Tm], hl: sh ? undefined : [-0.3, 1.5, 0.28], hr: sh ? undefined : [0.0, 1.5, 0.32] }); },
    { place: CONN_N, xf: true, dofType: 'ms', focusOn: YOU, noDutch: true, noFit: true });
  fx(TB(14) + 0.35, 'sparkle', () => headW(YOU).add(V(0.4, 0.3, 0.1)), 0.45); }

// A may hide body parts of the shared cast in its own shots: restore the parts that were visible at build time before
// each of my shots, and reset my per-shot body scales
const BODY0 = []; for (const c of SHARED) { for (const ch of c.body.children) if (ch !== c.head && ch.visible) BODY0.push(ch); for (const ch of c.root.children) if (ch !== c.body && ch.visible) BODY0.push(ch); }
const ALLC = [YOU, ...SN, SLEEPER, ENG, FISH, ...FR, PRES, ...PHOTO, NEWSB, ...BAND];
const mine = new Set(S.filter(s => s.t >= TB(7) - 1e-6));
for (const sh of S) { if (!mine.has(sh)) continue; const f = sh.act;
  sh.act = (u, t) => { for (const ch of BODY0) ch.visible = true; for (const c of SHARED) { c.head.rotation.set(0, 0, 0); c.turn = null; } for (const c of ALLC) c.body.scale.set(1, 1, 1);
    if (PA?.helpers?.props0) PA.helpers.props0(); HALL.userData.hose(null); THUMB.visible = false; MASK.visible = false; f(u, t); }; }
}
