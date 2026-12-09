// Ep 032 shots, beats 0-6 (0 to TB(7)): the cold open (the rope snaps between two men, two arms fly), the flash-forward
// (both men grinning, waving their bandaged arms), Taipei 1997 by the river, the party, the referee and the rope, 1,600
// people pick it up, Yang and Chen take hold, the whistle, the heave, the rope thins, the crack and the snap, the arms,
// the hurt, the stretcher, the cool box and the ambulance. Owner: agent A. build(X) pushes this part's shots with
// X.shot() in time order. Everything is keyed to words (WT / TB) and is a pure function of t.
// Set: prototypes/ricks-look/tug.js riversidePark, registered as X.SETS.park (outdoor, env 'day'). Origin = middle of
//   the field; the rope runs along x at z = 0 (centre ribbon at x = 0); the camera's "front" looks from +z toward -z
//   (stage and stalls at z -16, the river at z -34, the city beyond).
// Registered for shots_b.js on X.P032 = {
//   W (park set), P (set-local -> world), G (x, z -> world on the grass), TUG (the module),
//   YANG (blue polo), CHEN (yellow polo, glasses), REF (striped shirt, cap), CROWD (near sticky pullers: [F1..F4, O1..O4]),
//   EXTRAS { VENDOR, KID1, KID2, MUM, DAD, DRUM, MED1, MED2, MED3 },
//   ROPE (TUG.rope; ROPE.userData.set(t, { tension, snap | age, bx, base, lift, sag }); ROPE.userData.pointAt(x)),
//   ropeAt(t, q) (shows the rope at hand height on the rope line and sets it), FC (far crowd cards along the rope;
//   farAt(t, q) shows and updates it), ARM [arm prop for YANG, arm prop for CHEN], ARMS (two more loose arm props),
//   BAND [bandage on YANG, bandage on CHEN] (hidden by props0), COOL (cool box), STRETCH, AMB (ambulance), AIDS (2 first-aid boxes),
//   WHISTLE (on REF's right hand), FLAG (on REF's left hand), props0 (hides hand props, bandages, resets head turns and
//   arms; call first in every shot that uses this cast), pull(c, x, z, team, t, o) (poses a puller on the rope),
//   reach / reach2 (IK helpers), look(c, x, y), ROPEX { YANG, CHEN, ... } (rope-line spots), BX (break x) }.
// X.P032B.wardShot(t, o) (agent B) is used for A2 if it exists at call time; else A2 is the park fallback.
import * as TUG from '../../prototypes/ricks-look/tug.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, place, shot, hold, fx, cam, fromCam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const W = X.SETS.park || X.addSet('park', TUG.riversidePark(THREE, {})); W.userData.cam = cam;
const P = (x, y, z) => wp(W, V(x, y, z)), G = (x, z, dy = 0) => P(x, dy, z);

// ---------------- cast ----------------
const mk = (spec) => X.addCast(makeSticky(THREE, spec));
const YANG = mk(TUG.yangSpec()), CHEN = mk(TUG.chenSpec()), REF = mk(TUG.refSpec());
const F1 = mk(TUG.personSpec(3, { hat: 'bandana', hatC: '#e8262a' })), F2 = mk(TUG.personSpec(6, { shirt: '#3fb04a' })), F3 = mk(TUG.personSpec(9, { shirt: '#ff7a2a', hat: 'flatcap', hatC: '#1f5fb8' })), F4 = mk(TUG.personSpec(12, { shirt: '#f2f2ea', hat: 'none' }));
const O1 = mk(TUG.personSpec(14, { shirt: '#e8402e', hat: 'none' })), O2 = mk(TUG.personSpec(17, { shirt: '#8a4ad0', hat: 'flatcap', hatC: '#ffd23a' })), O3 = mk(TUG.personSpec(20, { shirt: '#1fb0c8', hat: 'bandana', hatC: '#ffffff' })), O4 = mk(TUG.personSpec(23, { shirt: '#ff6a9a', hat: 'none' }));
const VENDOR = mk(TUG.personSpec(30, { shirt: '#f6f4ee', hat: 'bandana', hatC: '#e8262a', costume: { apron: '#e8402e' } }));
const KID1 = mk({ ...TUG.personSpec(31, { shirt: '#ffd23a', hat: 'flatcap', hatC: '#e8262a' }), R: 0.25, top: 1.12, hip: 0.6 }), KID2 = mk({ ...TUG.personSpec(32, { shirt: '#ff6ab0', hat: 'none', female: true }), R: 0.25, top: 1.12, hip: 0.6 });
const MUM = mk(TUG.personSpec(33, { shirt: '#2fbf9a', hat: 'none', female: true, pants: '#3a4a7a' })), DAD = mk(TUG.personSpec(34, { shirt: '#2a7ae0', hat: 'flatcap', hatC: '#ffffff' })), DRUM = mk(TUG.personSpec(35, { shirt: '#e8262a', hat: 'bandana', hatC: '#ffd23a' }));
const MED1 = mk(TUG.medicSpec(40)), MED2 = mk(TUG.medicSpec(41)), MED3 = mk(TUG.medicSpec(42));
const CROWD = [F1, F2, F3, F4, O1, O2, O3, O4], EXTRAS = { VENDOR, KID1, KID2, MUM, DAD, DRUM, MED1, MED2, MED3 };
const ALL = [YANG, CHEN, REF, ...CROWD, ...Object.values(EXTRAS)];

// ---------------- props ----------------
const hp = (o, c, s = 'r') => { o.traverse(m => (m.userData.noCheck = true)); c.hand(s).add(o); o.visible = false; return o; };
const ROPE = X.addProp(TUG.rope(THREE, { len: 150 })), FC = X.addProp(TUG.farCrowd(THREE, { x0: -75, x1: 75, skip: [[-7.4, 4.4]], gap: 0 }));
const ARM = [X.addProp(TUG.armProp(THREE, { shirt: '#2a6ad8' })), X.addProp(TUG.armProp(THREE, { shirt: '#ffc81e' }))], ARMS = [X.addProp(TUG.armProp(THREE, { shirt: '#2a6ad8' })), X.addProp(TUG.armProp(THREE, { shirt: '#ffc81e' }))];
const BAND = [YANG, CHEN].map(c => { const b = TUG.bandage(THREE); b.scale.setScalar(1.5); c.body.add(b); b.position.copy(c.arms.l.sh).add(V(-0.03, -0.02, 0.03)); b.visible = false; return b; });
const COOL = X.addProp(TUG.coolBox(THREE)), STRETCH = X.addProp(TUG.stretcher(THREE)), AMB = X.addProp(TUG.ambulance(THREE)), AIDS = [X.addProp(TUG.firstAidBox(THREE)), X.addProp(TUG.firstAidBox(THREE))];
const WHISTLE = hp(TUG.whistle(THREE), REF, 'r'), FLAG = hp(TUG.refFlag(THREE), REF, 'l'); WHISTLE.scale.setScalar(1.6); FLAG.scale.setScalar(1.5);
const BALL = [0, 1].map(i => hp((() => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshStandardMaterial({ color: i ? '#ffd23a' : '#e8262a', roughness: 0.25 })); b.scale.set(1, 1.18, 1); b.position.y = 0.95; g.add(b);
  const ink = new THREE.Mesh(b.geometry, new THREE.MeshBasicMaterial({ color: '#17121c', side: THREE.BackSide })); ink.scale.set(1.06, 1.24, 1.06); ink.position.y = 0.95; ink.userData.ink = true; g.add(ink);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.75, 4), new THREE.MeshBasicMaterial({ color: '#3a3a3a' })); s.position.y = 0.4; g.add(s); return g; })(), i ? KID2 : KID1, 'r'));
const BUN = hp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshStandardMaterial({ color: '#fbf4e2', roughness: 0.8 })); m.scale.set(1, 0.8, 1); g.add(m); return g; })(), DAD, 'r');
const STICK = hp((() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), new THREE.MeshStandardMaterial({ color: '#d8b070' })); m.rotation.x = Math.PI / 2; m.position.z = 0.15; g.add(m); return g; })(), DRUM, 'r');
const STICK2 = hp(STICK.clone(), DRUM, 'l');
const props0 = () => { for (const o of [WHISTLE, FLAG, ...BALL, BUN, STICK, STICK2, ...BAND]) o.visible = false; FLAG.rotation.set(0, 0, 0); FLAG.position.set(0, 0, 0); WHISTLE.position.set(0, 0, 0); WHISTLE.rotation.set(0, 0, 0);
  for (const c of ALL) { c.head.rotation.set(0, 0, 0); if (c.hat) c.hat.visible = true; c.turn = null; TUG.armless(c, false); c.arms.l.sleeve && (c.arms.l.sleeve.visible = true); } };

// ---------------- helpers ----------------
const S_ = (o) => ({ place: 'park', noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const pl = (c, p, ry, pose, ex, t, o) => place(c, p, ry, pose, E(ex), t, o);
const look = (c, x = 0, y = 0) => { c.head.rotation.x = x; c.head.rotation.y = clamp(y, -0.5, 0.5); c.root.updateMatrixWorld(true); };
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, Wp, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(Wp.clone()), sg = s === 'r' ? 1 : -1; redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }
function reach2(c, R, L, redo, extra = {}) { redo(extra); const hv = (Wp, sg) => { const q = c.body.worldToLocal(Wp.clone()); return [(q.x - sg * 0.045) / 0.8, invY(q.y), q.z / 0.55]; }; redo({ ...extra, hr: hv(R, 1), hl: hv(L, -1) }); }
const ROPEY = 0.98, BX = -1.0;
const ROPEX = { YANG: [-1.8, 0.2], CHEN: [-2.9, 0.2], F1: [-3.9, -0.2], F2: [-4.9, 0.2], F3: [-5.9, -0.2], F4: [-6.9, 0.2], O1: [0.9, 0.2], O2: [1.9, -0.2], O3: [2.9, 0.2], O4: [3.9, -0.2] };
const LINE = [[YANG, 'YANG'], [CHEN, 'CHEN'], [F1, 'F1'], [F2, 'F2'], [F3, 'F3'], [F4, 'F4'], [O1, 'O1'], [O2, 'O2'], [O3, 'O3'], [O4, 'O4']];
const ropeAt = (t, q = {}) => { ROPE.visible = true; ROPE.position.copy(P(0, ROPEY, 0)); ROPE.rotation.set(0, 0, 0); ROPE.updateMatrixWorld(true); ROPE.userData.set(t, { bx: BX, ...q }); };
const farAt = (t, q = {}) => { FC.visible = true; FC.position.copy(P(0, 0, 0)); FC.updateMatrixWorld(true); FC.userData.update(t, cam.position, q); };
// a puller on the rope: stands beside the line at rope x, leaning away from the centre (team -1 = left, +1 = right) by
// o.lean (+ a heave), both hands on the rope toward the centre. o.free = true leaves the hands to o.hl / o.hr.
function pull(c, x, z, team, t, o = {}) { const p = G(x, z), lean = (o.lean ?? 0.3) + (o.heave ?? 0) * Math.sin(t * 5.4 + x * 1.7) * 0.06, ex = o.expr ?? [[0, 'focus']];
  const redo = (e2) => { pl(c, p, team < 0 ? RY(90) : RY(-90), 'idle', ex, t, { still: true, k2cam: o.k2cam ?? 0.72, fl: [-0.13 - 0.06 * lean, 0.05, 0.3], fr: [0.13, 0.05, -0.2], talk: o.talk, ...o.extra, ...e2 });
    const ry = c.root.rotation.y, lx = Math.cos(ry), sg = Math.sign(team * lx) || 1; c.body.rotation.z = -sg * lean; c.body.position.x = sg * 0.04 * lean; c.root.updateMatrixWorld(true); };
  if (o.free) { redo({}); return; }
  const a = ROPE.userData.pointAt(x - team * (o.hand0 ?? 0.22)), b = ROPE.userData.pointAt(x - team * (o.hand1 ?? 0.5));
  const lx = Math.cos(c.root.rotation.y); reach2(c, lx * team < 0 ? a : b, lx * team < 0 ? b : a, redo); }
// the line of near pullers (YANG, CHEN, friends, opponents) at the given lean; o.only = [names], o.expr per name
function line(t, o = {}) { for (const [c, n] of LINE) { if (o.only && !o.only.includes(n)) continue; if (o.skip && o.skip.includes(n)) continue; const [x, z] = ROPEX[n];
  pull(c, x, z, x < 0 ? -1 : 1, t, { lean: o.lean ?? 0.3, heave: o.heave ?? 1, expr: (o.expr && o.expr[n]) || o.ex || [[0, 'focus']], hand0: o.hand0, hand1: o.hand1, free: o.free && o.free.includes(n) }); } }
const shoulderW = (c) => c.body.localToWorld(c.arms.l.sh.clone());
// a flying arm: leaves the shoulder at time t0 with velocity v (world), spin w; lands on the grass (pure in t)
function flyArm(A, c0, t0, v, w, t, o = {}) { const tau = t - t0; if (tau < 0) { A.visible = false; return; } A.visible = true; const g = o.g ?? 9.8, gy = P(0, 0.06, 0).y;
  const tl = (v.y + Math.sqrt(v.y * v.y + 2 * g * Math.max(0, c0.y - gy))) / g, tt = Math.min(tau, tl), rest = tau > tl;
  A.position.set(c0.x + v.x * tt, Math.max(gy, c0.y + v.y * tt - 0.5 * g * tt * tt), c0.z + v.z * tt); A.rotation.set(w[0] * tt, w[1] * tt, w[2] * tt + (o.r0 || 0)); if (rest) { A.rotation.x = Math.PI / 2; A.rotation.y = w[1] * tl; A.rotation.z = 0; A.position.y = gy; } A.updateMatrixWorld(true); }
const camW = () => cam.position;

// ---------------- key times ----------------
const T = { arms0: WT(0, 'arms'), lost: WT(0, 'lost'), game: WT(0, 'game'), war0: WT(0, 'war'), then: WT(0, 'then'), sewn: WT(0, 'sewn'),
  b1: TB(1), taipei: WT(1, 'Taipei'), and1: WT(1, 'and'), whole: WT(1, 'whole'), a1: WT(1, 'a'), party: WT(1, 'party'), river: WT(1, 'river'),
  b2: TB(2), tug2: WT(2, 'tug'), and2: WT(2, 'and'), sixteen: WT(2, 'sixteen'), people: WT(2, 'people'), grab: WT(2, 'grab'), rope2: WT(2, 'rope'),
  b3: TB(3), yang: WT(3, 'Yang'), take: WT(3, 'take'), hold: WT(3, 'hold'), laughing: WT(3, 'laughing'), friends: WT(3, 'friends'),
  b4: TB(4), whistle: WT(4, 'whistle'), blows: WT(4, 'blows'), everyone: WT(4, 'Everyone'), heaves: WT(4, 'heaves'), rope4: WT(4, 'rope'), stretches: WT(4, 'stretches'), tighter2: WT(4, 'tighter', 2),
  b5: TB(5), crack: WT(5, 'crack'), snaps: WT(5, 'snaps'), and5: WT(5, 'and'), both5: WT(5, 'both'), left: WT(5, 'left'), ripped: WT(5, 'ripped'), off: WT(5, 'off'),
  b6: TB(6), forty: WT(6, 'Forty'), hurt: WT(6, 'hurt'), rescuers: WT(6, 'Rescuers'), rush: WT(6, 'rush'), and6: WT(6, 'and'), arms6: WT(6, 'arms'), hospital: WT(6, 'hospital'), b7: TB(7) };

// ================= BEAT 0: "Two men lost their arms in a game of tug of war, then got them sewn back on." (TUG OF WAR) ====
// A1 (0 - 'then'): the cold open. MS of YANG and CHEN on the rope, leaning back, faces to camera, the rope straining and
// thinning beside them; it SNAPS (kick), the free end whips back through their hands, two sleeve+hand arms pop off and
// spin up past camera on "arms"; their faces go to shock. Snap zoom on "arms".
{ const t0 = 0, Ts = T.arms0 - 0.2, rip = [Ts + 0.085, Ts + 0.265];
  shot(t0, 'day', hold(t0, { tg: P(-2.85, 1.35, 0.2), w: 3.4, yaw: 30, elev: 4, fov: 40 }, [{ T: T.arms0, f: 7, w: 2.7, tg: P(-2.5, 1.45, 0.2) }, { T: T.war0 - 0.2, f: 14, w: 3.2, tg: P(-2.65, 1.25, 0.2) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const age = t - Ts; ropeAt(t, age > 0 ? { tension: 1, age } : { tension: lerp(0.75, 1, clamp(t / Ts)) }); farAt(t, { pull: 1 });
    for (const [c, n, i] of [[YANG, 'YANG', 0], [CHEN, 'CHEN', 1]]) { const [x, z] = ROPEX[n];
      const sh0 = (() => { pull(c, x, z, -1, rip[i], { lean: 0.32, heave: 1 }); return shoulderW(c); })();
      flyArm(ARM[i], sh0, rip[i], V(i ? -2.2 : -1.4, 4.4 + i * 0.5, -1.4), [4, 2, 7 + i * 2], t); ARM[i].scale.setScalar(1.3);
      if (t < rip[i]) pull(c, x, z, -1, t, { lean: 0.32, heave: 1, expr: [[0, 'pain']] });
      else { const k = ease(rip[i], rip[i] + 0.35, t); pull(c, x - 0.25 * k, z + 0.1 * k, -1, t, { lean: 0.32 + 0.25 * k, free: true, expr: [[0, 'pain'], [rip[i], 'shock']], extra: { hr: [-0.1 - 0.05 * k, 1.25 + 0.1 * k, 0.3], hl: [-0.32, 0.75, 0.05] } }); TUG.armless(c, true); look(c, 0.12 * k, -0.25 * k); } }
    line(t, { only: ['F3', 'O1', 'O2'], lean: t < Ts ? 0.32 : 0.32 + 0.6 * ease(Ts, Ts + 0.5, t), ex: [[0, 'pain'], [Ts + 0.2, 'shock']] }); },
  S_({ focusOn: YANG, dofType: 'ms', spectK: 0.8 }));
  kick([[Ts + 0.01, 1.6]]); fx(Ts + 0.01, 'impact', () => ROPE.userData.pointAt(BX), 0.7); fx(rip[0] + 0.02, 'impact', () => shoulderW(YANG), 0.45);  }

// A2 ('then' - beat 1): flash-forward: YANG and CHEN, white dressings on their left shoulders, grinning and waving the
// sewn-back arms (B's ward if it exists, else here in the park, golden light).
if (X.P032B && X.P032B.wardShot) X.P032B.wardShot(T.then, { YANG, CHEN, BAND, props0 });
else { const t0 = T.then;
  shot(t0, 'day', hold(t0, { tg: P(-6.4, 1.45, 7.2), w: 2.5, yaw: -8, elev: 3, fov: 40 }, [{ T: T.sewn, f: 9, w: 2.4, tg: P(-6.4, 1.45, 7.2) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); BAND.forEach(b => (b.visible = true));
    const wv = (ph) => [-0.5 + Math.sin(t * 8 + ph) * 0.07, 1.9, 0.22];
    pl(YANG, G(-5.85, 7.0), RY(-14), 'idle', [[0, 'grin'], [T.sewn, 'laugh']], t, { hl: wv(0), hr: [0.27, 0.72, 0.08], still: true }); look(YANG, -0.05, 0.1);
    pl(CHEN, G(-6.95, 7.3), RY(14), 'idle', [[0, 'happy'], [T.sewn + 0.15, 'grin']], t, { hl: wv(1.7), hr: [0.38, 1.25, 0.2], still: true }); look(CHEN, -0.05, -0.1); },
  S_({ focusOn: YANG, xf: true, spectK: 0.9, sunYaw: -1 }));
   }

// ================= BEAT 1: "It's nineteen ninety seven in Taipei, and the whole city is throwing a party by the river." (1997)
// A3 (beat 1 - 'and'): establishing: the riverside park from the field edge: lanterns and bunting, the stage and stalls, the
// crowd, the river, the bridges and the skyline; a family strolls past in the foreground; glide in on "Taipei".
{ const t0 = T.b1;
  shot(t0, 'day', hold(t0, fromCam(W, { p: V(3.5, 2.6, 15.5), l: V(1.0, 4.2, -40) }, 44), [{ T: T.taipei, dur: T.and1 - T.taipei, w: 30, tg: P(0.5, 5.0, -48) }], { push: 0.0012, type: 'ws' }),
  (u, t) => { props0(); const k = (t - t0) / (T.and1 - t0);
    X.walkTo(DAD, G(1.6, 6.4), G(3.4, 6.2), k, 0, 1, RY(70), 'idle', 'happy', t, { step: 0.45 }); X.walkTo(MUM, G(0.3, 5.6), G(2.1, 5.4), k, 0, 1, RY(70), 'idle', 'grin', t, { step: 0.45 });
    X.walkTo(KID1, G(2.7, 7.2), G(4.3, 7.0), k, 0, 1, RY(70), 'idle', 'grin', t, { step: 0.4 }); BALL[0].visible = true; BALL[0].rotation.z = Math.sin(t * 2) * 0.1;
    pl(VENDOR, G(7.5, -15.0), 0, 'idle', 'happy', t); pl(DRUM, P(-15, 1.1, -15.7), RY(20), 'cheer', 'grin', t); },
  S_({ xf: true, dofType: 'ws', spectK: 0.5 })); }
// A4a ('and' - 'a'): the food stall: steam pouring off the bamboo baskets, the vendor waving a ladle-hand, DAD bites a bun,
// KID1 jumps with his balloon.
{ const t0 = T.and1;
  shot(t0, 'day', hold(t0, { tg: P(7.5, 1.55, -13.6), w: 4.3, yaw: -8, elev: 5, fov: 40 }, [{ T: T.whole, f: 10, w: 3.6, tg: P(7.4, 1.55, -13.8) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); pl(VENDOR, G(7.1, -15.1), 0, 'wave', [[0, 'happy'], [T.whole, 'laugh']], t, { talk: 0.6 * Math.abs(Math.sin(t * 6)) });
    pl(DAD, G(8.6, -12.9), RY(-30), 'drink', [[0, 'happy'], [T.whole + 0.3, 'grin']], t); BUN.visible = true; look(DAD, 0.05, 0.2);
    const j = Math.max(0, Math.sin(t * 7)); pl(KID1, G(6.45, -12.5), RY(18), 'cheer', [[0, 'grin']], t, { hr: [0.45, 1.55, 0.15] }); KID1.root.position.y += j * 0.07; KID1.root.updateMatrixWorld(true); BALL[0].visible = true; BALL[0].rotation.z = Math.sin(t * 3) * 0.15; },
  S_({ focusOn: VENDOR, spectK: 0.6, dofType: 'fs' }));
  fx(T.and1 + 0.3, 'steam', () => P(6.6, 2.2, -15.0), 0.8);  }
// A4b ('a' - beat 2): by the stage: the drummer pounds the big red drum, MUM and KID2 with balloons cheer in front, the
// lanterns sway, the river and the bridge behind.
{ const t0 = T.a1;
  shot(t0, 'day', hold(t0, { tg: P(-12.8, 2.1, -11.8), w: 5.4, yaw: -6, elev: 4, fov: 40 }, [{ T: T.party, f: 9, w: 3.6, tg: P(-12.6, 1.75, -12.0) }], { push: 0.0016, type: 'fs' }),
  (u, t) => { props0(); const hit = Math.abs(Math.sin(t * 7)), hit2 = Math.abs(Math.sin(t * 7 + 1.5));
    pl(DRUM, P(-14.2, 1.1, -15.2), RY(30), 'idle', [[0, 'grin'], [T.party, 'laugh']], t, { still: true, hr: [0.3, 1.2 + 0.35 * hit, 0.45], hl: [-0.1, 1.2 + 0.35 * hit2, 0.45] }); STICK.visible = STICK2.visible = true;
    pl(MUM, G(-11.6, -10.6), RY(-12), 'cheer', [[0, 'happy']], t); pl(KID2, G(-12.8, -10.2), RY(12), 'idle', [[0, 'grin']], t, { hr: [0.36, 1.45 + 0.05 * Math.sin(t * 6), 0.2], hl: [-0.42, 1.3 + 0.2 * Math.max(0, Math.sin(t * 7)), 0.2] }); BALL[1].visible = true; BALL[1].rotation.z = Math.sin(t * 2.4) * 0.12;
    KID2.root.position.y += Math.max(0, Math.sin(t * 7)) * 0.1; KID2.root.updateMatrixWorld(true); },
  S_({ focusOn: MUM, spectK: 0.7, dofType: 'fs' }));
  fx(T.party + 0.02, 'impact', () => P(-15.0, 1.85, -15.4), 0.35); }

// ================= BEAT 2: "The big event is a tug of war, and over sixteen hundred people grab one single rope." (1,600 PEOPLE)
// A5 (beat 2 - 'and'): the referee in his striped shirt holds up the red-ribboned centre of the rope (lying on the grass
// either side), flag in his other hand; the teams line up along it behind.
{ const t0 = T.b2, lift = (t) => 0.35 + 0.12 * ease(t0 + 0.1, T.tug2, t);
  shot(t0, 'day', hold(t0, { tg: P(0.15, 1.35, 0.4), w: 2.7, yaw: 8, elev: 4, fov: 40 }, [{ T: T.tug2, f: 9, w: 2.2, tg: P(0.1, 1.4, 0.4) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); ropeAt(t, { tension: 0, base: -ROPEY + 0.04, sag: 0, lift: { x: 0, h: ROPEY - 0.04 + lift(t), w: 1.3 } }); farAt(t, { pull: 0 });
    const redo = (o) => pl(REF, G(0.0, -0.32), 0, 'idle', [[0, 'smug'], [T.tug2, 'grin']], t, { still: true, k2cam: 0.9, ...o });
    reach2(REF, ROPE.userData.pointAt(0.2), ROPE.userData.pointAt(-0.2), redo); look(REF, -0.02, 0.0);
    line(t, { only: ['O1', 'O2', 'F1', 'F4'], lean: 0, heave: 0, free: ['O1', 'O2', 'F1', 'F4'], ex: [[0, 'happy']] });
    for (const [c, x, z, ry] of [[O1, 1.6, -1.6, -30], [O2, 2.6, -1.4, -40], [F1, -1.7, -1.5, 30], [F4, -2.7, -1.3, 40]]) pl(c, G(x, z), RY(ry), 'idle', [[0, 'happy']], t); },
  S_({ focusOn: REF, spectK: 0.7 }));
   }
// A6 ('and' - beat 3): the huge high wide along the rope: two endless lines of people stretching to the horizon bend
// down and pick it up together on "grab" (the rope rises off the grass); crane up and back.
{ const t0 = T.and2, pick = (t) => ease(T.grab - 0.35, T.grab + 0.35, t), rise = (t) => ease(T.grab - 0.05, T.grab + 0.45, t);
  shot(t0, 'day', hold(t0, fromCam(W, { p: V(-6.5, 4.2, 6.5), l: V(3, 0.8, -0.5) }, 44), [{ T: T.sixteen, dur: T.rope2 - T.sixteen + 0.4, w: 26, tg: P(9, 0.6, 0), yaw: -62, elev: 24 }], { push: 0.0008, type: 'ws' }),
  (u, t) => { props0(); ropeAt(t, { tension: 0, base: lerp(-ROPEY + 0.04, -0.12, rise(t)), sag: 0.05 }); farAt(t, { pull: 0, pick: t > T.grab - 0.35 && t < T.grab + 0.35 ? pick(t) : 0 });
    line(t, { lean: 0, heave: 0, ex: [[0, 'happy']], free: t < T.grab ? LINE.map(q => q[1]) : null });
    if (t < T.grab) for (const [c, n] of LINE) { const [x, z] = ROPEX[n]; pl(c, G(x, z), x < 0 ? RY(90) : RY(-90), 'idle', [[0, 'happy']], t, { k2cam: 0.7, hl: [-0.2, 0.62, 0.3], hr: [0.2, 0.62, 0.3] }); }
    pl(REF, G(0.2, 1.6), 0, 'raise', [[0, 'grin']], t, { both: false }); FLAG.visible = true; FLAG.userData.wave(t); },
  S_({ dofType: 'ws', spectK: 0.8 }));
  fx(T.grab + 0.2, 'dust', () => ROPE.userData.pointAt(-6).setY(P(0, 0.1, 0).y), 0.8);  }

// ================= BEAT 3: "Two men, Yang and Chen, take hold near the middle, laughing with their friends." ===========
// A7 (beat 3 - 'laughing'): MS two-shot: YANG (blue polo) and CHEN (yellow polo, glasses) step up to the rope and take hold
// on "take hold" (snap zoom on their hands and faces).
{ const t0 = T.b3, gk = (t) => ease(T.take - 0.1, T.hold + 0.05, t);
  shot(t0, 'day', hold(t0, { tg: P(-2.55, 1.4, 0.35), w: 2.6, yaw: 26, elev: 4, fov: 40 }, [{ T: T.take, f: 9, w: 2.2, tg: P(-2.5, 1.35, 0.3) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); ropeAt(t, { tension: 0.05 }); farAt(t, { pull: 0.1 });
    for (const [c, n, ph] of [[YANG, 'YANG', 0], [CHEN, 'CHEN', 0.15]]) { const [x, z] = ROPEX[n], k = gk(t - ph);
      if (t < T.take - 0.15 + ph) pl(c, G(x, z + 0.05), RY(60), 'idle', [[0, 'happy']], t, { k2cam: 0.8, hl: [-0.3, 0.75, 0.1], hr: [0.3, 0.75 + 0.15 * Math.max(0, Math.sin(t * 3 + ph * 9)), 0.1] });
      else pull(c, x, z, -1, t, { lean: 0.12 * k, heave: 0, expr: [[0, 'happy'], [T.hold, 'grin']], hand0: 0.22, hand1: 0.5 }); }
    line(t, { only: ['F1', 'F2', 'F3', 'O1'], lean: 0.08, heave: 0, ex: [[0, 'happy']] }); },
  S_({ focusOn: YANG, spectK: 0.6 }));
   }
// A8 ('laughing' - ~'The'): laughing with their friends: F1 nudges YANG, CHEN throws his head back laughing, O1 jokes across.
{ const t0 = T.laughing;
  shot(t0, 'day', hold(t0, { tg: P(-2.1, 1.4, 0.2), w: 3.0, yaw: 16, elev: 3, fov: 40 }, [{ T: T.friends, f: 10, w: 2.6 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); ropeAt(t, { tension: 0.1 }); farAt(t, { pull: 0.2 }); const lg = (ph) => 0.5 + 0.5 * Math.abs(Math.sin(t * 9 + ph));
    pull(YANG, ...ROPEX.YANG, -1, t, { lean: 0.1, heave: 0, expr: [[0, 'laugh']], talk: lg(0) }); look(YANG, -0.08, -0.2);
    pull(CHEN, ...ROPEX.CHEN, -1, t, { lean: 0.14, heave: 0, expr: [[0, 'laugh']], talk: lg(1) }); CHEN.head.rotation.x = -0.12 + 0.04 * Math.sin(t * 8); CHEN.root.updateMatrixWorld(true);
    const nud = Math.max(0, Math.sin(t * 5)); pull(F1, ...ROPEX.F1, -1, t, { lean: 0.08, free: true, expr: [[0, 'grin']], extra: { hr: [0.45 + 0.1 * nud, 1.2, 0.25], hl: [-0.2, 0.95, 0.3] } }); look(F1, 0, 0.25);
    pull(O1, ...ROPEX.O1, 1, t, { lean: 0.08, heave: 0, expr: [[0, 'laugh']], talk: lg(2) }); pull(F2, ...ROPEX.F2, -1, t, { lean: 0.1, heave: 0, expr: [[0, 'happy']] }); pull(F3, ...ROPEX.F3, -1, t, { lean: 0.1, heave: 0, expr: [[0, 'grin']] }); },
  S_({ focusOn: YANG, spectK: 0.6, dofType: 'fs' })); }

// ================= BEAT 4: "The whistle blows. Everyone heaves, and the rope stretches tighter and tighter." (SECOND 1) ====
// A9 (just before beat 4's 'The'... starts at TB(4) - 0.04): CU referee: cheeks out, the whistle at his lips (sparkle +
// lines), the red flag snaps down on "blows".
const A9t = TB(4) - 0.18, A10t = T.everyone + 0.12;
{ const t0 = A9t, drop = (t) => ease(T.blows - 0.05, T.blows + 0.18, t);
  shot(t0, 'day', hold(t0, { tg: P(0.2, 1.62, 1.6), w: 1.7, yaw: -6, elev: 2, fov: 40 }, [{ T: T.whistle, f: 8, w: 1.4, tg: P(0.2, 1.68, 1.6) }], { push: 0.0018, type: 'cu' }),
  (u, t) => { props0(); ropeAt(t, { tension: 0.25 }); farAt(t, { pull: 0.4 });
    pl(REF, G(0.2, 1.55), RY(-8), 'idle', [[0, 'focus'], [T.whistle, 'angry']], t, { still: true, k2cam: 0.9, hr: [0.06, 1.52, 0.42], hl: [-0.62, lerp(2.15, 1.0, drop(t)), lerp(0.05, 0.3, drop(t))], talk: t > T.whistle - 0.05 && t < T.blows + 0.4 ? 0.35 : 0 });
    WHISTLE.visible = true; WHISTLE.position.set(0, 0.02, 0.05); WHISTLE.rotation.set(0, 0, 0); FLAG.visible = true; FLAG.rotation.set(-drop(t) * 1.6, 0, 0); FLAG.userData.wave(t);
    REF.head.rotation.x = -0.05; REF.root.updateMatrixWorld(true);
    line(t, { only: ['O1', 'O2', 'YANG'], lean: 0.12, heave: 0 }); },
  S_({ focusOn: REF, dofType: 'cu', spectK: 0.8 }));
   fx(T.blows, 'impact', () => REF.handWorld('r').add(V(0.2, 0.05, 0.1)), 0.35); }
// A10 ('Everyone' - 'rope'): low along the left team: they lean right back on "heaves", heels digging into the grass
// (dust at their feet), faces straining toward us; the endless line behind.
{ const t0 = A10t, hv = (t) => ease(T.heaves - 0.15, T.heaves + 0.15, t);
  shot(t0, 'day', hold(t0, fromCam(W, { p: V(1.0, 0.95, 3.4), l: V(-3.0, 1.3, 0.05) }, 44), [{ T: T.heaves, f: 8, w: 3.0 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); ropeAt(t, { tension: lerp(0.3, 0.55, hv(t)) }); farAt(t, { pull: 1 });
    line(t, { lean: lerp(0.12, 0.34, hv(t)), heave: 1, ex: [[0, 'focus'], [T.heaves - 0.05, 'pain']], skip: ['O1', 'O2', 'O3', 'O4'] }); },
  S_({ focusOn: YANG, roll: -4, spectK: 0.9 }));
  for (const [n, dt] of [['YANG', 0]]) fx(T.heaves + dt, 'dust', () => G(ROPEX[n][0] - 0.1, ROPEX[n][1] + 0.15, 0.05), 0.4); }
// A11 ('rope' - beat 5): CU on the rope by the men's hands: the rope thins and the lay stretches, fibres start to pop
// out on "tighter and tighter"; YANG's straining face behind.
{ const t0 = T.rope4, ten = (t) => lerp(0.6, 0.95, ease(t0, TB(5), t));
  shot(t0, 'day', hold(t0, { tg: P(-2.0, 1.4, 0.15), w: 2.1, yaw: 22, elev: 3, fov: 40 }, [{ T: T.stretches, f: 9, w: 1.8, tg: P(-1.85, 1.35, 0.1) }, { T: T.tighter2, f: 7, w: 1.55, tg: P(-1.6, 1.25, 0.05) }], { push: 0.0018, type: 'cu' }),
  (u, t) => { props0(); ropeAt(t, { tension: ten(t) }); farAt(t, { pull: 1 });
    line(t, { lean: 0.34, heave: 1, ex: [[0, 'pain']], only: ['YANG', 'CHEN', 'F1', 'O1', 'O2'] }); },
  S_({ focusOn: YANG, dofType: 'cu', spectK: 0.9 }));
   }

// ================= BEAT 5: "Then, with a crack, the rope snaps, and both men's left arms are ripped clean off." (SECOND 5)
// A12 (beat 5 - 'and'): on the break: a CRACK (impact, fibres burst), then the rope parts on "snaps": the two frayed ends
// recoil apart in a spray of fibres (kick).
{ const t0 = T.b5, Tsn = T.snaps;
  shot(t0, 'day', hold(t0, { tg: P(-1.8, 1.4, 0.1), w: 2.5, yaw: 18, elev: 4, fov: 40 }, [{ T: T.crack, f: 6, w: 2.1, tg: P(-1.6, 1.35, 0.1) }, { T: Tsn, f: 8, w: 3.0, tg: P(-1.7, 1.45, 0.1) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); const age = t - Tsn; ropeAt(t, age > 0 ? { tension: 1, age: age * 0.6 } : { tension: t > T.crack ? 1 : 0.95 }); farAt(t, { pull: 1 });
    line(t, { lean: 0.34, heave: 1, ex: [[0, 'pain'], [T.crack, 'surprised']], only: ['YANG', 'O1', 'F1', 'O2'], free: age > 0.02 ? ['O1', 'O2'] : null });
    if (age > 0.02) { const k = ease(Tsn, Tsn + 0.4, t); for (const [c, n] of [[O1, 'O1'], [O2, 'O2']]) pull(c, ROPEX[n][0] + 0.3 * k, ROPEX[n][1], 1, t, { lean: 0.34 + 0.5 * k, free: true, expr: [[0, 'shock']], extra: { hl: [-0.4, 1.4, 0.2], hr: [0.4, 1.5, 0.2] } }); } },
  S_({ focusOn: YANG, spectK: 0.9 }));
  kick([[Tsn + 0.01, 1.8]]); fx(T.crack + 0.01, 'impact', () => ROPE.userData.pointAt(BX).add(V(0, 0.05, 0.08)), 0.45); fx(Tsn + 0.01, 'impact', () => ROPE.userData.pointAt(BX), 0.8);  }
// A13 ('and' - beat 6): slow-motion feel: the left half's free end whips back along the line, through YANG's then CHEN's
// hands: their left arms pop off on "ripped" and tumble through the air; both men fall back on the grass, staring at
// their empty sleeves; behind them the whole line goes down like dominoes.
{ const t0 = T.and5, Trip = T.ripped, ageAt = (t) => t < Trip ? 0.02 + 0.065 * ease(t0, Trip, t) : 0.085 + (t - Trip) * 0.75, rip = [Trip, Trip + (0.265 - 0.085) / 0.75];
  shot(t0, 'day', hold(t0, { tg: P(-2.7, 1.3, 0.35), w: 3.4, yaw: 30, elev: 5, fov: 40 }, [{ T: Trip, f: 8, w: 2.9, tg: P(-2.6, 1.35, 0.3) }], { push: 0.0014, type: 'fs' }),
  (u, t) => { props0(); ropeAt(t, { tension: 1, age: ageAt(t) }); farAt(t, { pull: 1, fall: { t0: T.snaps + 0.3, x0: BX, speed: 6 } });
    for (const [c, n, i] of [[YANG, 'YANG', 0], [CHEN, 'CHEN', 1]]) { const [x, z] = ROPEX[n];
      const sh0 = (() => { pull(c, x, z, -1, rip[i], { lean: 0.34, heave: 1 }); return shoulderW(c); })();
      flyArm(ARM[i], sh0, rip[i], V(i ? 0.6 : 1.4, 4.6 + i * 0.5, 0.6 + i * 0.3), [8 + i * 2, 2, 12], t); ARM[i].scale.setScalar(1.4);
      if (t < rip[i]) pull(c, x, z, -1, t, { lean: 0.34, heave: 1, expr: [[0, 'pain']] });
      else { const k = ease(rip[i] + 0.15, rip[i] + 0.7, t), p = G(x - 0.3 * k, z + 0.25 * k);
        if (k < 0.5) { pull(c, x - 0.3 * k, z + 0.25 * k, -1, t, { lean: 0.34 + 0.6 * k, free: true, expr: [[0, 'shock']], extra: { hr: [-0.1, 1.3, 0.3], hl: [-0.4, 0.8, 0.0] } }); }
        else { pl(c, p, RY(30), 'sit', [[0, 'shock']], t, { seat: 0.12, still: true, k2cam: 0.85, hr: [-0.12, 1.28, 0.3], hl: [-0.38, 0.6, 0.0] }); look(c, 0.2, -0.3); }
        TUG.armless(c, true); } }
    // the rest of the near line falls back as the slack runs through
    for (const [c, n] of [[F1, 'F1'], [F2, 'F2'], [F3, 'F3']]) { const [x, z] = ROPEX[n], tf = T.snaps + 0.3 + Math.abs(x - BX) / 6, k = ease(tf, tf + 0.3, t);
      if (k < 0.5) pull(c, x, z, -1, t, { lean: 0.34 + 0.2 * k, heave: 1, free: k > 0, expr: [[0, 'pain'], [tf, 'shock']], extra: k > 0 ? { hl: [-0.45, 1.5, 0.2], hr: [0.45, 1.5, 0.2] } : {} });
      else pl(c, G(x - 0.05, z - 0.25), RY(30), 'sit', [[0, 'shock']], t, { seat: 0.12, still: true, hl: [-0.45, 1.5, 0.2], hr: [0.45, 1.5, 0.2] }); } },
  S_({ focusOn: YANG, spectK: 0.2, spectFall: { t0: T.snaps + 0.5, x0: BX, speed: 6 }, dofType: 'fs' }));
  fx(T.ripped + 0.02, 'impact', () => P(-1.8, 1.4, 0.2), 0.5);  fx(T.off + 0.1, 'dust', () => P(-2.4, 0.1, 0.5), 0.9); }

// ================= BEAT 6: "Forty two people are hurt. Rescuers rush both men, and both arms, to hospital." ============
// A14 (beat 6 - 'Rescuers'): the field after the snap: people sit on the grass holding elbows and knees, first-aid
// volunteers in white kneel by them with white boxes; the broken rope lies in two pieces.
const AMBX = 9.5, AMBZ = 7.0;
{ const t0 = T.b6;
  shot(t0, 'day', hold(t0, { tg: P(-0.4, 1.05, 1.3), w: 4.2, yaw: 12, elev: 9, fov: 40 }, [{ T: T.hurt, f: 10, w: 3.6, tg: P(-0.6, 1.0, 1.3) }], { push: 0.0014, type: 'fs' }),
  (u, t) => { props0(); ropeAt(t, { tension: 1, age: 3 }); farAt(t, { pull: 1, fall: { t0: -99, x0: 0 } });
    pl(F1, G(-2.6, 0.9), RY(25), 'sit', [[0, 'pain']], t, { seat: 0.12, hr: [-0.18, 1.0, 0.3], hl: [-0.36, 0.85, 0.2] }); pl(MED1, G(-1.6, 1.25), RY(-60), 'wash', [[0, 'focus']], t, { side: -1, handY: 0.75 }); AIDS[0].visible = true; AIDS[0].position.copy(G(-1.9, 1.9)); AIDS[0].rotation.y = 0.3;
    pl(O1, G(0.9, 1.4), RY(-20), 'sit', [[0, 'pain']], t, { seat: 0.12, hl: [-0.05, 0.6, 0.45], hr: [0.12, 0.62, 0.45] }); pl(MED2, G(1.9, 1.7), RY(60), 'kneel', [[0, 'worried']], t); AIDS[1].visible = true; AIDS[1].position.copy(G(1.6, 2.4)); AIDS[1].rotation.y = -0.4;
    pl(O2, G(2.4, -0.3), RY(-30), 'sit', [[0, 'pain']], t, { seat: 0.12, hr: [-0.2, 1.05, 0.3] }); pl(F2, G(-3.9, -0.4), RY(30), 'sit', [[0, 'sad']], t, { seat: 0.12, hl: [0.1, 1.5, 0.3], hr: [-0.1, 1.5, 0.3] });
    pl(O3, G(3.8, 0.8), RY(-40), 'idle', [[0, 'worried']], t, { hl: [-0.2, 1.0, 0.3], hr: [0.25, 0.9, 0.3] }); pl(REF, G(-0.2, -1.2), 0, 'head', [[0, 'shock']], t); },
  S_({ spectK: 0, spectFall: { t0: -99, x0: 0, speed: 1e9 }, dofType: 'fs' }));
   }
// A15a ('Rescuers' - 'and'): two paramedics run a stretcher with YANG (bandage-less, stunned) toward the white ambulance,
// its light flashing; MED3 runs beside.
const strAt = (t) => { const k = clamp((t - T.rescuers) / (T.and6 - T.rescuers)); return G(lerp(0.6, AMBX - 4.0, k), AMBZ + 0.6); };
{ const t0 = T.rescuers;
  shot(t0, 'day', hold(t0, { tg: P(3.4, 1.45, AMBZ + 0.7), w: 4.3, yaw: 14, elev: 10, fov: 40 }, [{ at: 0.05, dur: T.and6 - T.rescuers, tg: P(5.0, 1.45, AMBZ + 0.7), w: 4.6 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { props0(); AMB.visible = true; AMB.position.copy(G(AMBX, AMBZ)); AMB.rotation.set(0, 0, 0); AMB.userData.set(t, { doors: 1, light: true });
    const c = strAt(t), run = (t - t0) * 2.6;
    STRETCH.visible = true; STRETCH.position.copy(c).add(V(0, 0.72 + 0.02 * Math.sin(run * 6), 0)); STRETCH.rotation.set(0, 0, 0); STRETCH.updateMatrixWorld(true);
    pl(YANG, c.clone().add(V(-0.25, 0.86 + 0.02 * Math.sin(run * 6), 0)), RY(70), 'sit', [[0, 'shock']], t, { seat: 0.02, still: true, k2cam: 0.7, hl: [-0.3, 0.75, 0.1], hr: [-0.14, 1.3, 0.32] }); look(YANG, 0.15, -0.3); TUG.armless(YANG, true);
    const hA = STRETCH.localToWorld(V(1.12, 0.12, 0)), hB = STRETCH.localToWorld(V(-1.12, 0.12, 0));
    const runner = (m, p, ph, ex) => { m.place(cam, p, RY(90), 'run', E(ex), t, {}); m.pose('run', t, { dir: 0, dist: (t - t0) * 5.5 + ph, step: 0.7 }); m.face(E(ex), t); m.root.updateMatrixWorld(true); };
    const redoM = (m, p, ph) => (o) => { runner(m, p, ph, [[0, 'focus']]); m.pose('run', t, { dir: 0, dist: (t - t0) * 5.5 + ph, step: 0.7, ...o }); m.root.updateMatrixWorld(true); };
    { const pA = c.clone().add(V(1.12 + 0.35, 0, 0)), pB = c.clone().add(V(-1.12 - 0.35, 0, 0)); reach2(MED1, hA.clone().add(V(0, 0, -0.28)), hA.clone().add(V(0, 0, 0.28)), redoM(MED1, pA, 0)); reach2(MED2, hB.clone().add(V(0, 0, -0.28)), hB.clone().add(V(0, 0, 0.28)), redoM(MED2, pB, 0.35)); }
    runner(MED3, c.clone().add(V(0.5, 0, -1.2)), 0.6, [[0, 'worried']]); },
  S_({ focusOn: MED1, spectK: 0, spect: false, dofType: 'fs' }));
   }
// A15b ('and' - beat 7): the comic beat: MED3 sprints up to the open ambulance doors with a cool box of ice, two hands
// poking out (snap zoom on "arms"); the stretcher is already sliding in.
{ const t0 = T.and6, runK = (t) => ease(t0, T.arms6 + 0.2, t);
  shot(t0, 'day', hold(t0, { tg: P(AMBX - 3.6, 1.35, AMBZ + 1.5), w: 4.2, yaw: -34, elev: 4, fov: 40 }, [{ T: T.arms6, f: 8, w: 2.6, tg: P(AMBX - 3.9, 1.15, AMBZ + 1.9) }], { push: 0.0014, type: 'ms' }),
  (u, t) => { props0(); AMB.visible = true; AMB.position.copy(G(AMBX, AMBZ)); AMB.rotation.set(0, 0, 0); AMB.userData.set(t, { doors: 1, light: true });
    STRETCH.visible = true; const sk = ease(t0, T.hospital + 0.3, t); STRETCH.position.copy(G(lerp(AMBX - 3.6, AMBX - 1.6, sk), AMBZ, 0.95)); STRETCH.rotation.set(0, 0, 0);
    pl(MED1, G(AMBX - 5.0 + 1.9 * sk, AMBZ + 0.05), RY(90), 'idle', [[0, 'focus']], t, { still: true, hl: [-0.2, 1.05, 0.4], hr: [0.2, 1.05, 0.4] });
    const p = G(lerp(AMBX - 7.2, AMBX - 3.9, runK(t)), AMBZ + 1.9);
    if (t < T.arms6 + 0.2) { MED3.place(cam, p, RY(70), 'run', E([[0, 'worried']]), t, {}); MED3.pose('run', t, { dist: (t - t0) * 2.4, step: 0.6, dir: 0 }); MED3.face(E([[0, 'worried']]), t); MED3.root.updateMatrixWorld(true); }
    else pl(MED3, p, RY(20), 'idle', [[0, 'worried'], [T.arms6 + 0.3, 'grin']], t, { still: true });
    const redo = (o) => { MED3.pose(t < T.arms6 + 0.2 ? 'run' : 'idle', t, { dist: (t - t0) * 2.4, step: 0.6, ...o }); MED3.root.updateMatrixWorld(true); };
    const bc = MED3.root.localToWorld(V(0, 0.82, 0.42)); reach2(MED3, bc.clone().add(V(0.27, 0, 0)), bc.clone().add(V(-0.27, 0, 0)), redo);
    COOL.visible = true; COOL.position.copy(bc).add(V(0, -0.3, 0)); COOL.rotation.set(0, MED3.root.rotation.y, 0); COOL.userData.arms.forEach((a, i) => { a.rotation.x = Math.sin(t * 7 + i) * 0.12; }); },
  S_({ focusOn: MED3, spectK: 0, spect: false }));
  fx(T.arms6 + 0.03, 'sparkle', () => COOL.position.clone().add(V(0.2, 0.75, 0.1)), 0.6); }

X.P032 = { W, P, G, TUG, YANG, CHEN, REF, CROWD, F1, F2, F3, F4, O1, O2, O3, O4, EXTRAS, ROPE, ropeAt, FC, farAt, ARM, ARMS, BAND, COOL, STRETCH, AMB, AIDS, WHISTLE, FLAG,
  props0, pull, line, reach, reach2, look, ROPEX, BX, ROPEY };
}
