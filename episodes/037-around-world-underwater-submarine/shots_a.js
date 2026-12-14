// Ep 037 shots, beats 0-6 (0 to TB(7)): the hook (the huge sub gliding through blue water; a periscope rising out of a
// tropical sea with a fisherman's canoe far off), 1960 at the navy pier (YOU up the gangway with a sea bag; the giant
// sub), the test cruise (crates past the TEST CRUISE board; the captain and the quartermaster over a sealed TOP SECRET
// envelope), the announcement (the captain on the intercom; the mess freezes then cheers; the sub dives), the Magellan
// route on the glowing globe, DAY 6 (the sub in the deep; kidney stones in sickbay; the reactor alarm and the depth finder
// dying in the engine room), and off South America (the warship off a green coast; only the tower poking out of the waves
// with the hull dark below; the sick sailor rowed across in a whaleboat). Owner: agent A. build(X) pushes this part's
// shots with X.shot() in time order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Sets: prototypes/ricks-look/triton1960.js (TR6). Registered for shots_b.js on X.P037 (built before any shot code):
//   X.P037 = { TR6, YOU, CAPTAIN, QM, SICK, MEDIC, CREW [6], FISHER, cast (all of them),
//     sets { control, mess, sickbay, engine, harbour, ocean, surface }, names { same keys -> X.SETS names },
//     props { SUB, GLOBE, WHALEBOAT, WARSHIP, CANOE, MIC, CAMERA, SEABAG, ENVELOPE, MUG, CRATES [2] },
//     helpers { P(set, x, y, z) set-local -> world, props0() (resets heads / talk: call first in every act using this cast),
//       subAt(set, x, y, z, yaw, t, masts, pitch) (show + place the SUB prop; masts = { peri, snorkel, radar, flag, prop }),
//       periAt(set, x, z, k, t, yaw) (place the SUB deep so its periscope head pokes out of the water at set-local (x, z):
//         k 0 = head 1.2 m under, 1 = head 1.3 m up; returns the world head point), seaY(set, x, z, t, amp) (surface water
//         height, world y), boatAt(set, boat, x, z, yaw, t, amp) (rides a prop on the swell; returns its matrix-updated
//         group), hand(c, side, prop, off) (puts a prop at a hand), look(c, yaw, pitch), E(expr) } }
import * as TR6 from '../../prototypes/ricks-look/triton1960.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, shot, hold, fx, cam } = X, S = X.S;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }

// ---------------- sets ----------------
const add = (name, f) => X.SETS[name] || X.addSet(name, f());
const OC = add('a_ocean', () => TR6.ocean(THREE, {})); OC.userData.cam = cam;
const SF = add('a_surface', () => TR6.surface(THREE, {})); SF.userData.cam = cam;
const HB = add('a_harbour', () => TR6.harbour(THREE, {})); HB.userData.cam = cam;
const CR = add('a_control', () => TR6.control(THREE, {})); CR.userData.cam = cam;
const MS = add('a_mess', () => TR6.mess(THREE, {})); MS.userData.cam = cam;
const SB = add('a_sickbay', () => TR6.sickbay(THREE, {})); SB.userData.cam = cam;
const EN = add('a_engine', () => TR6.engine(THREE, {})); EN.userData.cam = cam;
const P = (g, x, y, z) => wp(g, V(x, y, z));

// ---------------- cast ----------------
const sailor = (spec) => X.addCast(TR6.dress(THREE, makeSticky(THREE, spec)));
const YOU = sailor(TR6.youSpec()), CAPTAIN = X.addCast(makeSticky(THREE, TR6.captainSpec())), QM = X.addCast(makeSticky(THREE, TR6.qmSpec()));
const SICK = X.addCast(makeSticky(THREE, TR6.sickSpec())), MEDIC = sailor(TR6.medicSpec()), FISHER = X.addCast(makeSticky(THREE, TR6.fishermanSpec()));
const CREW = [0, 1, 2, 3, 4, 5].map(i => sailor(TR6.crewSpec(i)));
const ALL = [YOU, CAPTAIN, QM, SICK, MEDIC, FISHER, ...CREW];

// ---------------- props ----------------
const SUB = X.addProp(TR6.submarine(THREE, {})), GLOBE = X.addProp(TR6.globe(THREE, {})), WHALEBOAT = X.addProp(TR6.whaleboat(THREE, {})), WARSHIP = X.addProp(TR6.warship(THREE));
const CANOE = X.addProp(TR6.canoe(THREE)), MIC = X.addProp(TR6.mic(THREE)), CAMERA = X.addProp(TR6.camera60(THREE)), SEABAG = X.addProp(TR6.seabag(THREE)), ENVELOPE = X.addProp(TR6.envelope(THREE)), MUG = X.addProp(TR6.mug(THREE));
const CRATES = [0, 1].map(i => X.addProp(TR6.crate(THREE, { s: 0.55, color: i ? '#a87a4a' : '#c89a62', stencil: 'USN' })));
[SUB, WARSHIP, WHALEBOAT, CANOE, GLOBE, MIC, SEABAG, ENVELOPE, MUG, CAMERA, ...CRATES].forEach(o => o.traverse(q => { q.userData.noCheck = true; }));

// ---------------- helpers ----------------
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o = {}) => X.place(c, p, ry, pose, E(ex), t, o);
const wk = (c, a, b, u, u0, u1, ry, pose, ex, t, o = {}) => X.walkTo(c, a, b, u, u0, u1, ry, pose, E(ex), t, o);
const look = (c, y = 0, x = 0) => { c.head.rotation.y = clamp(y, -0.55, 0.55); c.head.rotation.x = x; c.root.updateMatrixWorld(true); };
const props0 = () => { for (const c of ALL) { c.head.rotation.set(0, 0, 0); c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); if (c.setTalk) c.setTalk(null); } };
const S_ = (place, o = {}) => ({ place, noFit: true, ...o });
const subAt = (G, x, y, z, yaw, t, s = {}, pitch = 0) => { SUB.visible = true; SUB.position.copy(P(G, x, y, z)); SUB.rotation.set(0, yaw, pitch); SUB.userData.set(t, s); SUB.updateMatrixWorld(true); return SUB; };
const PERI_L = SUB.userData.marks.periTop.clone();   // periscope head (peri 1) in sub-local
const periAt = (G, x, z, k, t, yaw = 0) => { const hy = lerp(-1.2, 1.3, k), ax = hy - PERI_L.y;   // axis y so the head (peri 1) sits at hy
  const c = Math.cos(yaw), s = Math.sin(yaw), ox = PERI_L.x * c + PERI_L.z * s, oz = -PERI_L.x * s + PERI_L.z * c; subAt(G, x - ox, ax, z - oz, yaw, t, { peri: 1, peri2: 0 }); return P(G, x, hy, z); };
const seaY = (G, x, z, t, amp = 1) => G.position.y + G.userData.seaH(x, z, t, amp);
const boatAt = (G, B, x, z, yaw, t, amp = 1, o = {}) => { const h = G.userData.seaH(x, z, t, amp), e = 1.2, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const hx = G.userData.seaH(x + cy * e, z - sy * e, t, amp) - G.userData.seaH(x - cy * e, z + sy * e, t, amp), hz = G.userData.seaH(x + sy * e, z + cy * e, t, amp) - G.userData.seaH(x - sy * e, z - cy * e, t, amp);
  B.visible = true; B.position.copy(P(G, x, h * (o.heave ?? 0.85) + (o.dy ?? 0), z)); B.rotation.set(0, 0, 0, 'YXZ'); B.rotation.order = 'YXZ'; B.rotation.set(-Math.atan2(hz, 2 * e) * (o.roll ?? 0.6), yaw, Math.atan2(hx, 2 * e) * (o.pitch ?? 0.6)); B.updateMatrixWorld(true); return B; };
const hand = (c, side, prop, off = V(0, 0, 0), rot = null) => { c.root.updateMatrixWorld(true); const h = c.handWorld(side, V(0, 0, 0)); prop.visible = true; prop.position.copy(h).add(off); if (rot) prop.rotation.set(...rot); prop.updateMatrixWorld(true); return h; };
const camF = (fn, type) => { const f = (u) => fn(u); f.sec = true; f.type = type; return f; };
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));

X.P037 = { TR6, YOU, CAPTAIN, QM, SICK, MEDIC, CREW, FISHER, cast: ALL,
  sets: { control: CR, mess: MS, sickbay: SB, engine: EN, harbour: HB, ocean: OC, surface: SF },
  names: { control: 'a_control', mess: 'a_mess', sickbay: 'a_sickbay', engine: 'a_engine', harbour: 'a_harbour', ocean: 'a_ocean', surface: 'a_surface' },
  props: { SUB, GLOBE, WHALEBOAT, WARSHIP, CANOE, MIC, CAMERA, SEABAG, ENVELOPE, MUG, CRATES },
  helpers: { P, props0, subAt, periAt, seaY, boatAt, hand, look, E } };

// ---------------- key times ----------------
const T = { Sail: WT(0, 'Sail'), world0: WT(0, 'world'), coming: WT(0, 'coming'), up0: WT(0, 'up'), only0: WT(0, 'only'), one0: WT(0, 'one'), person: WT(0, 'person'), sees: WT(0, 'sees'),
  b1: TB(1), nineteen: WT(1, 'nineteen'), sixty: WT(1, 'sixty'), youre1: WT(1, "You're"), sailor1: WT(1, 'sailor'), giant: WT(1, 'giant'), american: WT(1, 'American'), nuclear: WT(1, 'nuclear'), submarine: WT(1, 'submarine'),
  b2: TB(2), crew2: WT(2, 'crew'), normal: WT(2, 'normal'), test: WT(2, 'test'), trip: WT(2, 'trip'), almost: WT(2, 'Almost'), nobody: WT(2, 'nobody'), knows: WT(2, 'knows'), real: WT(2, 'real'), plan: WT(2, 'plan'),
  b3: TB(3), captain3: WT(3, 'captain'), announces: WT(3, 'announces'), youre3: WT(3, "You're"), world3: WT(3, 'world'), nonstop: WT(3, 'nonstop'), entirely: WT(3, 'entirely'), underwater3: WT(3, 'underwater'),
  b4: TB(4), follow: WT(4, 'follow'), route: WT(4, 'route'), explorer: WT(4, 'explorer'), magellan: WT(4, 'Magellan'),
  b5: TB(5), awful: WT(5, 'awful'), day5: WT(5, 'day'), sailor5: WT(5, 'sailor'), gets: WT(5, 'gets'), kidney: WT(5, 'kidney'), stones: WT(5, 'stones'), a5: WT(5, 'a', 2), reactor: WT(5, 'reactor'), breaks: WT(5, 'breaks'), depth: WT(5, 'depth'), finder: WT(5, 'finder'), dies: WT(5, 'dies'),
  b6: TB(6), south: WT(6, 'South'), america: WT(6, 'America'), only6: WT(6, 'only'), tower: WT(6, 'tower'), pokes: WT(6, 'pokes'), waves6: WT(6, 'waves'), and6: WT(6, 'and'), rowed: WT(6, 'rowed'), across: WT(6, 'across'), warship6: WT(6, 'warship'), b7: TB(7) };

// ================= BEAT 0: "Sail around the world without ever coming up, and only one person sees you." ===============
// A1 (0 - 'only'): deep blue-turquoise water with light shafts and fish: the huge black submarine glides toward the lens,
// its bow sliding past on the right; a snap zoom on "world".
const subX1 = (t) => -78 + 7.5 * t;   // sub centre x (set-local, moving +x)
{ const t0 = 0, C = V(16, -6.5, 30);
  shot(t0, 'in', camF((u) => { const t = t0 + u, z = ease(T.world0 - 0.05, T.world0 + 0.2, t), sx = subX1(t), l = P(OC, sx + 30 - 6 * z, 7.5 - z * 2.5, 0), p = P(OC, C.x + 2.5 * u, C.y + 0.4 * u, C.z - 1.0 * u); return { p, l, fov: 40 - 6 * z }; }, 'ws'),
  (u, t) => { props0(); subAt(OC, subX1(t), 0, 0, 0, t, { prop: 1.6 }); },
  S_('a_ocean', { dofType: 'ws' })); }
// A2 ('only' - beat 1): a sparkling turquoise tropical sea: a periscope rises out of the water right in front of the lens;
// far off a fisherman sits in his little outrigger canoe; on "sees" the periscope head turns toward him.
const FISH0 = { x: 10, z: 3.2 };
{ const t0 = T.only0, t1 = T.b1;
  shot(t0, 'day', hold(t0, { tg: P(SF, 1.2, 0.9, 1.0), w: 3.6, yaw: 258, elev: 7, fov: 40 }, [{ T: T.one0 - 0.03, f: 12, w: 3.0, tg: P(SF, 1.0, 1.0, 0.9) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const k = ease(t0 - 0.05, T.person + 0.1, t) * 0.92 + 0.08 + 0.02 * Math.sin(t * 2.2), tr = ease(T.sees - 0.1, T.sees + 0.3, t);
    const head = periAt(SF, 0, 0.25, k, t, 0); const pm = SUB.userData.masts.peri; pm.rotation.y = lerp(-0.5, 1.15, tr); SUB.updateMatrixWorld(true);
    const B = boatAt(SF, CANOE, FISH0.x, FISH0.z, RY(-80), t, 0.35); const seat = B.localToWorld(CANOE.userData.seat.clone());
    pl(FISHER, seat.clone().add(V(0, -0.2, 0)), RY(-100), 'sit', [[0, 'neutral'], [T.sees, 'surprised']], t, { seat: 0.42, k2cam: 0.5 }); },
  S_('a_surface', { dofType: 'ms', toneYaw: 110, sunEl: 40, seaC: V(0, 0, 0), amp: 0.22, tint: 0.45, foam: [{ x: 0, z: 0.25, r: 0.55, k: 0.9 }] }));
  fx(T.person + 0.12, 'sparkle', () => P(SF, 0.25, 1.35, 0.5), 0.35); }

// ================= BEAT 1: "It's nineteen sixty. You're a sailor on a giant new American nuclear submarine." (1960) ======
// A3 (beat 1 - "You're"): the 1960 navy pier: the long black sub moored alongside, flag flying on the sail, sailors walking
// the pier, crates, cranes, warehouses, gulls.
const SUBP = TR6.SUB_Y, SUBZ = TR6.SUB_Z, PY = TR6.PIER_Y;
const subHarbour = (t, o = {}) => subAt(HB, 0, SUBP + Math.sin(t * 0.9) * 0.04, SUBZ, 0, t, { flag: true, prop: 0, radar: 0.6, ...o });
{ const t0 = T.b1, t1 = T.youre1;
  shot(t0, 'day', hold(t0, { tg: P(HB, 15, 6.5, -4), w: 32, yaw: 198, elev: 9, fov: 40 }, [{ T: T.sixty - 0.03, f: 16, w: 28 }], { push: 0.001, type: 'ws' }),
  (u, t) => { props0(); subHarbour(t); const k = (t - t0) / (t1 - t0 + 0.4);
    wk(CREW[0], P(HB, -6, PY, 3.2), P(HB, 1.5, PY, 3.4), k, 0, 1, RY(90), 'idle', 'happy', t, { step: 0.55 });
    wk(CREW[1], P(HB, 12, PY, 6.8), P(HB, 6, PY, 6.6), k, 0, 1, RY(-90), 'idle', 'grin', t, { step: 0.55 });
    pl(CREW[2], P(HB, 18, SUBP + TR6.DECK_Y, SUBZ + 0.4), RY(20), 'wave', 'happy', t);
    pl(CREW[3], P(HB, 24.6, SUBP + TR6.SAIL_TOP - 0.35, SUBZ), RY(-10), 'idle', 'happy', t); },
  S_('a_harbour', { xf: true, dofType: 'ws', toneYaw: 45, sunEl: 40, amp: 0.12 })); }
// A4 ("You're" - 'giant'): YOU strides down the gangway toward the lens with a white sea bag, grinning; the pier behind.
{ const t0 = T.youre1, t1 = T.american, GT = HB.userData.marks.gangTop, GB = HB.userData.marks.gangBot, A = GT.clone().lerp(GB, 0.18), B = GT.clone().lerp(GB, 0.62);
  shot(t0, 'day', hold(t0, { tg: P(HB, 2.0, PY + 1.55, -2.3), w: 2.4, yaw: 166, elev: 2, fov: 40 }, [{ T: T.sailor1 - 0.03, f: 12, w: 2.05, tg: P(HB, 2.0, PY + 1.6, -2.7) }], { push: 0.0015, type: 'ms' }),
  (u, t) => { props0(); subHarbour(t); const k = clamp((t - t0) / (t1 - t0 + 0.5));
    wk(YOU, wp(HB, A), wp(HB, B), k, 0, 1, RY(180), 'idle', [[0, 'happy'], [T.sailor1, 'grin']], t, { step: 0.6, hl: [-0.42, 0.98, 0.1] });
    hand(YOU, 'l', SEABAG, V(0, -0.74, 0)); SEABAG.rotation.set(0, 0, 0.08);
    wk(CREW[0], P(HB, -3, PY, 3.6), P(HB, 4, PY, 3.6), k, 0, 1, RY(90), 'idle', 'happy', t, { step: 0.55 }); },
  S_('a_harbour', { focusOn: YOU, dofType: 'ms', toneYaw: 100, sunEl: 40, amp: 0.12 }));
  fx(T.sailor1 + 0.1, 'sparkle', () => headW(YOU).add(V(0.35, 0.3, 0.1)), 0.4); }
// A5 ('giant' - beat 2): low over the water by the bow: the giant hull and the tall sail tower over the lens, a sailor
// waving from the bridge; snap zoom up the sail on "nuclear".
{ const t0 = T.american, t1 = T.b2;
  shot(t0, 'day', hold(t0, { tg: P(HB, 22, 5.2, SUBZ), w: 13, yaw: 238, elev: -6, fov: 40 }, [{ T: T.nuclear - 0.03, f: 14, w: 9.5, tg: P(HB, 21, 6.8, SUBZ) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); subHarbour(t, { peri: 0.4 });
    pl(CREW[3], P(HB, 24.6, SUBP + TR6.SAIL_TOP - 0.35, SUBZ + 0.2), RY(-60), 'wave', 'grin', t);
    wk(CREW[2], P(HB, 34, SUBP + TR6.DECK_Y, SUBZ - 0.2), P(HB, 31, SUBP + TR6.DECK_Y, SUBZ - 0.2), clamp((t - t0) / (t1 - t0)), 0, 1, RY(-90), 'idle', 'happy', t, { step: 0.5 }); },
  S_('a_harbour', { dofType: 'ws', toneYaw: 50, sunEl: 35, amp: 0.12, roll: -4 })); }

// ================= BEAT 2: "The crew thinks it's a normal test trip. Almost nobody knows the real plan." ==============
// A6 (beat 2 - 'Almost'): on the pier, two relaxed sailors carry crates past the TEST CRUISE board toward the gangway,
// a third leans on a crate stack and waves; the sub's sail behind.
{ const t0 = T.b2, t1 = T.almost;
  shot(t0, 'day', hold(t0, { tg: P(HB, -6.3, PY + 2.2, 6.0), w: 4.6, yaw: 8, elev: 4, fov: 40 }, [{ T: T.test - 0.03, f: 12, w: 4.0, tg: P(HB, -6.4, PY + 2.4, 5.8) }], { push: 0.0012, type: 'ms' }),
  (u, t) => { props0(); subHarbour(t); const k = clamp((t - t0) / (t1 - t0 + 0.3));
    const c0 = [-7.8, 6.3], c1 = [-5.0, 6.2];
    wk(CREW[0], P(HB, c0[0], PY, c0[1]), P(HB, c1[0], PY, c1[1]), k, 0, 1, RY(90), 'hold', [[0, 'happy'], [T.normal, 'grin']], t, { step: 0.5 }); hand(CREW[0], 'r', CRATES[0], V(-0.1, -0.12, 0.08)); CRATES[0].rotation.set(0, 0.2, 0);
    wk(CREW[1], P(HB, c0[0] - 1.4, PY, c0[1] + 0.5), P(HB, c1[0] - 1.4, PY, c1[1] + 0.5), k, 0, 1, RY(90), 'hold', [[0, 'kind']], t, { step: 0.5, ph: 0.7 }); hand(CREW[1], 'r', CRATES[1], V(-0.1, -0.12, 0.08)); CRATES[1].rotation.set(0, -0.1, 0);
    pl(CREW[4], P(HB, -9.6, PY, 3.6), RY(25), 'wave', [[0, 'happy'], [T.trip, 'laugh']], t); },
  S_('a_harbour', { dofType: 'ms', focusOn: CREW[0], toneYaw: 110, sunEl: 40, amp: 0.12 })); }
// A7 ('Almost' - beat 3): the control room: the captain lifts a sealed TOP SECRET envelope; he and the quartermaster
// share a look ("knows"); on "real plan" the captain turns to the lens with a finger to his lips.
{ const t0 = T.almost, t1 = T.b3, zb = CR.userData.marks.zb, CP = P(CR, -2.3, 0, zb + 2.35), QP = P(CR, -3.55, 0, zb + 2.35);
  shot(t0, 'in', hold(t0, { tg: P(CR, -2.9, 1.5, zb + 2.35), w: 2.7, yaw: 4, elev: 2, fov: 40 }, [{ T: T.nobody - 0.03, f: 12, w: 2.25, tg: P(CR, -2.85, 1.55, zb + 2.35) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const up = ease(t0 - 0.05, t0 + 0.3, t), sh = ease(T.real - 0.1, T.real + 0.15, t);
    pl(CAPTAIN, CP, RY(-25), 'idle', [[0, 'focus'], [T.knows, 'smug'], [T.real, 'smug']], t, { still: true, hl: [-0.2, lerp(0.95, 1.3, up), 0.32], hr: sh > 0 ? [lerp(0.2, 0.06, sh), lerp(1.3, 1.6, sh), 0.32] : [0.2, lerp(0.95, 1.3, up), 0.32] });
    const lh = CAPTAIN.handWorld('l', V(0, 0, 0)), rh = CAPTAIN.handWorld('r', V(0, 0, 0)), ep = sh > 0 ? lh.clone().add(V(0.12, 0.02, 0.04)) : lh.clone().lerp(rh, 0.5);
    ENVELOPE.visible = true; ENVELOPE.position.copy(ep).add(V(0, 0.02, 0.05)); ENVELOPE.rotation.set(Math.PI / 2, 0, 0); ENVELOPE.rotateY(0); ENVELOPE.updateMatrixWorld(true);
    look(CAPTAIN, t > T.knows && t < T.real ? -0.35 : 0, 0);
    pl(QM, QP, RY(30), 'idle', [[0, 'surprised'], [T.knows, 'smug']], t, { still: true, hr: [0.25, 1.0, 0.28], hl: [-0.2, 1.0, 0.25] }); QM.body.rotation.z = -0.06 * up; look(QM, t > T.knows - 0.1 ? 0.4 : 0.2, 0);
    pl(CREW[5], P(CR, 0.4, 0, zb + 0.7), RY(-20), 'idle', 'focus', t, { calm: true }); },
  S_('a_control', { focusOn: CAPTAIN, dofType: 'ms' })); }

// ================= BEAT 3: "Then the captain announces it. You're going around the world, nonstop, entirely underwater."
// A8 (beat 3 - "You're"): the captain lifts the intercom mic on its curly cord and announces; the ballast board glows behind.
{ const t0 = T.b3, t1 = T.youre3, zb = CR.userData.marks.zb, CP = P(CR, -2.15, 0, zb + 3.95);
  shot(t0, 'in', hold(t0, { tg: P(CR, -1.9, 1.55, zb + 3.95), w: 2.2, yaw: -10, elev: 3, fov: 40 }, [{ T: T.announces - 0.03, f: 12, w: 1.85 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const up = ease(t0 - 0.1, T.captain3 + 0.1, t);
    CAPTAIN.setTalk((tt) => (tt > T.announces - 0.05 ? 0.35 + 0.35 * Math.abs(Math.sin(tt * 13)) : 0));
    pl(CAPTAIN, CP, RY(15), 'idle', [[0, 'focus'], [T.announces, 'grin']], t, { still: true, hr: [0.1, lerp(1.0, 1.5, up), lerp(0.25, 0.34, up)] });
    hand(CAPTAIN, 'r', MIC, V(-0.02, -0.04, 0.03)); MIC.rotation.set(0, 0, 0);
    pl(CREW[5], P(CR, 0.8, 0, zb + 2.15), RY(-35), 'idle', [[0, 'neutral'], [T.announces + 0.2, 'surprised']], t, { calm: true });
    pl(CREW[4], P(CR, 2.4, 0, zb + 2.45), RY(-40), 'idle', [[0, 'focus'], [T.announces + 0.4, 'surprised']], t, { calm: true }); },
  S_('a_control', { focusOn: CAPTAIN, dofType: 'ms' })); }
// A9 ("You're" - 'entirely'): the mess: the crew freeze at the table under the speaker, mugs in the air, YOU in front;
// on "nonstop" they explode into a cheer.
{ const t0 = T.youre3, t1 = T.entirely, zb = MS.userData.marks.zb, tz = zb + 1.7 - 0.85, ch = T.nonstop - 0.05;
  shot(t0, 'in', hold(t0, { tg: P(MS, 0.15, 1.4, zb + 2.4), w: 3.2, yaw: 0, elev: 3, fov: 40 }, [{ T: ch, f: 8, w: 2.8 }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); const c = t >= ch;
    const seats = [[-2.05, CREW[0], 'surprised', 0], [-0.95, CREW[1], 'shock', 1], [1.05, CREW[2], 'surprised', 2], [2.15, CREW[3], 'shock', 3]];
    for (const [x, ch2, ex, i] of seats) pl(ch2, P(MS, x, 0, tz), RY(-x * 6), c ? 'cheer' : 'sit', [[0, ex], [ch, i % 2 ? 'laugh' : 'grin']], t, { seat: 0.46, still: !c, ph: i, hr: c ? undefined : (i === 1 ? [0.18, 1.3, 0.3] : undefined) });
    if (!c) { hand(CREW[1], 'r', MUG, V(0, -0.02, 0.02)); }
    pl(YOU, P(MS, 0.15, 0, zb + 2.75), RY(0), c ? 'cheer' : 'idle', [[0, 'shock'], [ch, 'grin']], t, { still: !c, hr: c ? undefined : [0.22, 1.25, 0.3] });
    if (c) { YOU.body.position.y += 0.1 * Math.abs(Math.sin((t - ch) * 7)); YOU.root.updateMatrixWorld(true); } },
  S_('a_mess', { focusOn: YOU, dofType: 'ms' }));
  fx(T.nonstop + 0.02, 'sparkle', () => headW(YOU).add(V(0.4, 0.35, 0.1)), 0.5); }
// A10 ('entirely' - beat 4): out at sea: the sub slides under the big swell, the deck going under, the sail last, foam.
{ const t0 = T.entirely, t1 = T.b4, sz = (t) => lerp(-3.2, -12.6, ease(t0, t1 + 0.4, t)), sx = (t) => -30 + 6 * (t - t0);
  const foamOf = (t) => { const y = sz(t), F = []; if (y + TR6.SAIL_TOP > -0.5) F.push({ x: sx(t) + 19, z: 0, r: 8.5, k: 0.9 }); for (let x = -30; x <= 40; x += 10) if (y + TR6.DECK_Y > -1.4) F.push({ x: sx(t) + x, z: 0, r: 4.5, k: 0.7 }); return F; };
  shot(t0, 'day', hold(t0, { tg: P(SF, -10, 2.5, 0), w: 38, yaw: 24, elev: 6, fov: 40 }, [], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); subAt(SF, sx(t), sz(t), 0, 0, t, { prop: 2 }, -0.035); },
  S_('a_surface', { dofType: 'ws', toneYaw: 120, sunEl: 40, seaC: V(-6, 0, 0), amp: 0.8, foam: foamOf })); }

// ================= BEAT 4: "You follow the route of the explorer Magellan." =============================================
// A11 (beat 4 - beat 5): the glowing globe: the red dotted route draws itself from home round South America, the little
// sub icon leading; on "explorer" a little sailing ship joins the route; snap zoom on "Magellan".
const routeK = (t) => lerp(0.02, 0.42, ease(T.b4 - 0.1, T.magellan + 0.5, t));
const spinFor = (kk) => { const p = GLOBE.userData.routeAt(kk); return -Math.atan2(p.x, p.z) - 0.25; };
{ const t0 = T.b4, t1 = T.b5, zb = CR.userData.marks.zb, G0 = P(CR, -2.7, 0, zb + 2.6), GC = G0.clone().add(V(0, TR6.GLOBE_Y, 0));
  const globeSet = (t) => { GLOBE.visible = true; GLOBE.position.copy(G0); GLOBE.rotation.set(0, 0, 0); const kk = routeK(t);
    GLOBE.userData.set(t, { spin: spinFor(kk * 0.92 + 0.02), route: kk + 0.015, sub: kk, ship: t >= T.explorer - 0.05 ? Math.max(0, kk - 0.06) : -1, glow: 1 }); GLOBE.updateMatrixWorld(true); return kk; };
  shot(t0, 'in', camF((u) => { const t = t0 + u, kk = globeSet(t), sp = GLOBE.userData.spinG.localToWorld(GLOBE.userData.routeAt(kk)), z = ease(T.magellan - 0.05, T.magellan + 0.3, t);
    const tg = GC.clone().lerp(sp, 0.35 + 0.4 * z); return hold(t0, { tg, w: 2.5 - 0.8 * z, yaw: 0, elev: -10, fov: 40 }, [], { push: 0.0016, type: 'insert' })(u); }, 'insert'),
  (u, t) => { props0(); GLOBE.visible = true; GLOBE.position.copy(G0); GLOBE.rotation.set(0, 0, 0); const kk = routeK(t);
    GLOBE.userData.set(t, { spin: spinFor(kk * 0.92 + 0.02), route: kk + 0.015, sub: kk, ship: t >= T.explorer - 0.05 ? Math.max(0, kk - 0.06) : -1, glow: 1 }); GLOBE.updateMatrixWorld(true); },
  S_('a_control', { dofType: 'insert' }));
  fx(T.magellan + 0.1, 'sparkle', () => { const sp = GLOBE.userData.spinG; return sp.children.filter(c => c.isSprite)[0].getWorldPosition(V(0, 0, 0)).add(V(0.1, 0.12, 0.05)); }, 0.3); }

// ================= BEAT 5: "Then, on one awful day, a sailor gets kidney stones, a reactor breaks, and the depth finder
// dies." (DAY 6) =========================================================================================================
// A12 (beat 5 - 'sailor'): deep water, darker blue: the sub glides by overhead, a slow push from below (dutch).
{ const t0 = T.b5, t1 = T.sailor5, sx = (t) => -40 + 6 * (t - t0);
  shot(t0, 'in', camF((u) => { const t = t0 + u, sx0 = sx(t); return { p: P(OC, sx0 + 34 - 2 * u, -16 + 0.5 * u, 26 - 1.5 * u), l: P(OC, sx0 + 8, 1.5, 0), fov: 40, roll: -0.08 }; }, 'ws'),
  (u, t) => { props0(); subAt(OC, sx(t), 0, 0, 0, t, { prop: 1.2 }); },
  S_('a_ocean', { xf: true, dofType: 'ws', shafts: 0.6, fish: 0.6 })); }
// A13 ('sailor' - 'a' reactor): sickbay: a sailor on the bottom bunk doubles over clutching his side ("gets kidney
// stones"); the corpsman hurries in and bends over him.
{ const t0 = T.sailor5, t1 = T.a5, zb = SB.userData.marks.zb, SP = P(SB, -0.95, 0, zb + 0.85), MA = P(SB, 2.0, 0, zb + 2.0), MB = P(SB, 0.25, 0, zb + 1.5);
  shot(t0, 'in', hold(t0, { tg: P(SB, -0.15, 1.25, zb + 1.3), w: 3.0, yaw: 6, elev: 4, fov: 40 }, [{ T: T.kidney - 0.03, f: 10, w: 2.5, tg: P(SB, -0.45, 1.2, zb + 1.25) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const p = ease(T.gets - 0.1, T.gets + 0.15, t), rk = Math.sin(t * 6) * 0.04 * p;
    pl(SICK, SP, RY(10), 'sit', [[0, 'worried'], [T.gets, 'pain']], t, { seat: 0.47, still: true, hl: [lerp(-0.3, 0.05, p), lerp(0.75, 1.05, p), 0.28], hr: [lerp(0.3, 0.22, p), lerp(0.75, 0.98, p), lerp(0.28, 0.12, p)] });
    SICK.body.rotation.x += 0.18 * p + rk; SICK.body.rotation.z += 0.08 * p; SICK.root.updateMatrixWorld(true);
    const k = clamp((t - t0) / (t1 - t0));
    wk(MEDIC, MA, MB, k, 0.12, 0.6, RY(-55), 'idle', [[0, 'worried']], t, { step: 0.55, hl: k > 0.6 ? [-0.42, 1.25, 0.32] : undefined }); if (k > 0.6) { MEDIC.body.rotation.x += 0.12; MEDIC.root.updateMatrixWorld(true); } },
  S_('a_sickbay', { focusOn: SICK, dofType: 'ms' }));
  fx(T.kidney + 0.05, 'impact', () => SICK.root.localToWorld(V(0.2, 0.95, 0.25)), 0.4); }
// A14 ('a' reactor - beat 6): the engine room: the red alarm beacon whirls on "reactor", the room flashes red, the engineer
// jumps; on "depth" the camera glides to the green depth finder; on "dies" it pops, sparks and goes black.
{ const t0 = T.a5, t1 = T.b6, zb = EN.userData.marks.zb, DFp = wp(EN, EN.userData.marks.depth);
  shot(t0, 'in', camF((u) => { const t = t0 + u, k = ease(T.depth - 0.12, T.finder + 0.08, t), a = hold(t0, { tg: P(EN, -0.1, 1.75, zb + 1.8), w: 4.9, yaw: 10, elev: 3, fov: 40 }, [], { push: 0.0014, type: 'ms' })(u),
      b = hold(t0, { tg: DFp.clone().add(V(-0.05, -0.22, 0)), w: 1.6, yaw: 8, elev: 2, fov: 40 }, [], { push: 0.0016, type: 'insert' })(u);
    return { p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov, b.fov, k) }; }, 'ms'),
  (u, t) => { props0(); const j = ease(T.reactor, T.reactor + 0.12, t);
    pl(YOU, P(EN, 0.45, 0, zb + 3.2), RY(-20), 'idle', [[0, 'focus'], [T.reactor + 0.05, 'shock']], t, { still: true, hl: j > 0 ? [-0.45, lerp(0.8, 1.55, j), 0.2] : undefined, hr: j > 0 ? [0.45, lerp(0.8, 1.55, j), 0.2] : undefined });
    YOU.body.position.y += 0.12 * Math.sin(Math.PI * clamp((t - T.reactor) / 0.35)); YOU.root.updateMatrixWorld(true); },
  S_('a_engine', { dofType: 'ms', dofSeq: [[T.depth, 'insert']], alarm: (t) => ease(T.reactor - 0.08, T.reactor + 0.05, t), depthDead: T.dies + 0.05, glow: 1, kicks: [[T.dies + 0.05, 0.5]] }));
  fx(T.dies + 0.05, 'impact', () => DFp.clone().add(V(0.12, 0.1, 0.12)), 0.35); fx(T.dies + 0.1, 'smoke', () => DFp.clone().add(V(0.05, 0.25, 0.1)), 0.35); }

// ================= BEAT 6: "Off South America, only the tower pokes out of the waves, and he's rowed across to a warship."
const WAR0 = { x: 70, z: -190, yaw: RY(8) }, warAt = (t) => { WARSHIP.visible = true; WARSHIP.position.copy(P(SF, WAR0.x, 0.25 * Math.sin(t * 0.6), WAR0.z)); WARSHIP.rotation.set(0.006 * Math.sin(t * 0.7), WAR0.yaw, 0); WARSHIP.userData.set(t); WARSHIP.updateMatrixWorld(true); };
// A15 (beat 6 - 'tower'): wide over big swells: a grey warship rides the sea off a green South American coast.
{ const t0 = T.b6, t1 = T.tower;
  shot(t0, 'day', hold(t0, { tg: P(SF, 40, 8, -180), w: 115, yaw: 12, elev: 3, fov: 40 }, [{ T: T.america - 0.03, f: 20, w: 100 }], { push: 0.0008, type: 'ws' }),
  (u, t) => { props0(); warAt(t); },
  S_('a_surface', { xf: true, dofType: 'ws', toneYaw: 115, sunEl: 35, seaC: V(20, 0, -80), amp: 1 })); }
// A16 ('tower' - 'and'): above the waves: only the sail breaks the surface on "pokes", the long hull a dark shadow under the
// water, foam round the tower; the warship beyond.
const subY6 = (t) => lerp(-14.5, -7.7, ease(T.pokes - 0.15, T.pokes + 0.45, t)) + 0.25 * Math.sin(t * 0.8);
{ const t0 = T.tower, t1 = T.and6, SX = -19;
  shot(t0, 'day', hold(t0, { tg: P(SF, 2, 0.5, -4), w: 40, yaw: 34, elev: 22, fov: 40 }, [{ T: T.pokes - 0.03, f: 14, w: 33, tg: P(SF, 1, 1.5, -3) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); warAt(t); subAt(SF, SX, subY6(t), 0, 0, t, { peri: 0.5, radar: 0.4, prop: 0.6 }); },
  S_('a_surface', { dofType: 'ws', toneYaw: 120, sunEl: 40, seaC: V(0, 0, 0), amp: 1, hull: { x: -19, z: 0, yaw: 0, L: 100, W: 10, k: 1 },
    foam: (t) => { const y = subY6(t) + TR6.SAIL_TOP; return y > -0.6 ? [{ x: 0, z: 0, r: 10.5, k: clamp((y + 0.6) / 1.5) }] : []; } })); }
// A17 ('and' - beat 7): the sick sailor, wrapped in a blanket in the bow of a grey whaleboat, is rowed across the swell by
// four sailors toward the warship.
{ const t0 = T.and6, t1 = T.b7, BX = (t) => 14 + 1.6 * (t - t0), BZ = (t) => -40 - 4.6 * (t - t0), yaw = Math.atan2(190 - 40, 70 - 14);
  shot(t0, 'day', camF((u) => { const t = t0 + u, bx = BX(t), bz = BZ(t); return hold(t0, { tg: P(SF, bx - 0.2, 1.2, bz + 0.3), w: 5.2, yaw: 22, elev: 6, fov: 40 }, [{ T: T.rowed - 0.03, f: 12, w: 4.5 }], { push: 0.0012, type: 'ms' })(u); }, 'ms'),
  (u, t) => { props0(); warAt(t); const B = boatAt(SF, WHALEBOAT, BX(t), BZ(t), yaw, t, 0.7, { dy: 0.05 }); const rate = 3.4; WHALEBOAT.userData.row(t, rate);
    const fy = Math.atan2(-Math.cos(yaw), Math.sin(yaw)), seat = (x, z) => B.localToWorld(V(x, -0.08, z));
    [[CREW[0], 1.95, -0.45], [CREW[1], 0.85, 0.45], [CREW[2], -0.25, -0.45], [CREW[3], -1.35, 0.45]].forEach(([c, x, z], i) => pl(c, seat(x, z), fy, 'row', i % 2 ? 'focus' : 'angry', t, { seat: 0.42, rate, ph: 0, k2cam: 0.7 }));
    pl(SICK, seat(3.0, 0), fy, 'sit', 'pain', t, { seat: 0.38, still: true, hl: [0.05, 1.05, 0.25], hr: [0.22, 0.98, 0.12] });
    pl(MEDIC, seat(-2.7, 0).add(V(0, 0.1, 0)), fy + 0.4, 'idle', 'worried', t, { calm: true, hr: [0.45, 1.1, 0.3] }); },
  S_('a_surface', { focusOn: CREW[1], dofType: 'ms', toneYaw: 100, sunEl: 40, seaC: V(18, 0, -50), amp: 0.7 })); }
}
