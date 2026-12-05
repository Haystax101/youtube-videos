// Ep 028 shots, beats 0-7 (0 to ~32.7 s): the lifeboat story. Owner: agent A. build(X) pushes this part's shots with
// X.shot() in time order. Set: prototypes/ricks-look/amazon.js amazonSea (a lifeboat on the Amazon's brown fresh-water
// plume, the sinking coaster, the Brazilian fishing boat, gulls).
// Staging (set-local, the lifeboat at the origin, bow +x, so the camera on +z sees the boat side-on):
//   beats 0-2: YOU on the stern thwart (x -1.15), the FRIEND on the bow thwart (x 1.0);
//   beats 3-6: they have shuffled together (YOU x -0.35, FRIEND x 0.95) and kneel at the +z gunwale to reach the water;
//   the camera stays on the +z side, low over the water or above, so no gunwale, oar or person sits between lens and face.
import * as AM from '../../prototypes/ricks-look/amazon.js';
import { addInk } from '../../prototypes/smol-look/bighead.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, D2R, makeSticky, wp, place, shot, hold, fx, FX, CAST, at } = X;
const SEA = X.addSet('amazonSea', AM.amazonSea(THREE, {}));
const SU = SEA.userData, BOAT = SU.boat, SHIP = SU.ship, FISH = SU.fisher;
const LP = (x, y, z) => wp(SEA, V(x, y, z));

// ---------------- cast ----------------
let CRACK = 0;   // cracked lips (beats 2-4)
const burn = (x, S) => { const k = S / 512, cx = S / 2 - 4 * k, cy = S * 0.55;   // sunburn: rosy cheeks, a red nose bridge
  x.fillStyle = 'rgba(236,80,60,0.36)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 110 * k, cy + 48 * k, 42 * k, 26 * k, 0, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(236,80,60,0.28)'; x.beginPath(); x.ellipse(cx, cy + 16 * k, 44 * k, 15 * k, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.5)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 120 * k, cy + 38 * k, 9 * k, 5 * k, -0.3 * s, 0, 7); x.fill(); }
  if (CRACK) { const my = cy + 84 * k; x.strokeStyle = 'rgba(120,30,30,0.95)'; x.lineWidth = 6 * k; x.lineCap = 'round';
    for (const [dx, h, a] of [[-34, 22, 0.25], [-16, 26, -0.15], [4, 24, 0.2], [22, 26, -0.25], [38, 20, 0.15]]) { x.beginPath(); x.moveTo(cx + dx * k - Math.sin(a) * h * k / 2, my - h * k / 2); x.lineTo(cx + dx * k, my); x.lineTo(cx + dx * k + Math.sin(a) * h * k / 2 + 3 * k, my + h * k / 2); x.stroke(); }
    x.fillStyle = 'rgba(255,240,230,0.9)'; for (const dx of [-26, -6, 14, 30]) { x.beginPath(); x.ellipse(cx + dx * k, my - 12 * k, 5 * k, 3 * k, 0.4, 0, 7); x.fill(); } } };
const YOU = X.addCast(makeSticky(THREE, { seed: 41, costume: { base: '#f6f2ea', stripes: '#2a56a8', stripeN: 7, vest: '#f47a1c', buttons: '#f6f2ea' }, hat: 'bandana', hatC: '#d8352a', dots: '#f6efe4', drawExtra: burn, shoe: '#2a3a5a', legC: '#2a3a5a' }));
const FRI = X.addCast(makeSticky(THREE, { seed: 42, costume: { base: '#2fb09a', braces: '#7a3a22', belt: '#3a2416', patch: '#f2c84a' }, hat: 'knit', hatC: '#f6c21c', trimC: '#f6efe4', stubble: true, drawExtra: burn, legC: '#3a2a4a' }));
const FSH = X.addCast(makeSticky(THREE, { seed: 43, costume: { base: '#f6c21c', braces: '#1f6fd0', belt: '#3a2416' }, hat: 'straw', hatC: '#e8c878', trimC: '#d8352a', tache: true, legC: '#2a3a5a' }));

// ---------------- hand props ----------------
const hp = (o, c, s = 'r') => { addInk(THREE, o, 0.004); o.traverse(m => (m.userData.noCheck = true)); c.hand(s).add(o); o.visible = false; return o; };
const BOTTLE = hp(AM.waterBottle(THREE, {}), YOU), JUG = hp(AM.waterJug(THREE, {}), FRI), CUP = hp(AM.tinCup(THREE, {}), FRI);
const DROP = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8).scale(1, 1.4, 1), new THREE.MeshStandardMaterial({ color: '#8fd0ff', roughness: 0.05, emissive: '#2a7ad0', emissiveIntensity: 0.4 }));
DROP.userData.noCheck = true; X.addProp(DROP);
const SPLASH = [0, 1, 2, 3, 4, 5].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshStandardMaterial({ color: '#c49a5a', roughness: 0.1, emissive: '#6a4a1a', emissiveIntensity: 0.3 })); m.userData.noCheck = true; X.addProp(m); return m; });
const SMOKE = FX.smokeColumn({ n: 8, size: 2.2, rise: 16, dark: 0.55, seed: 5, wind: V(1.2, 0, 0.4) });
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UP = V(0, 1, 0);
// point a hand prop's +y axis along a world direction (after the hand is placed)
const aim = (o, dir) => { o.parent.updateMatrixWorld(true); o.parent.getWorldQuaternion(Q2); Q.setFromUnitVectors(UP, dir.clone().normalize()); o.quaternion.copy(Q2.invert().multiply(Q)); o.updateMatrixWorld(true); };
const fwd = (c, x, y, z) => V(x, y, z).applyAxisAngle(UP, c.root.rotation.y);   // character-space direction -> world
const mouthW = (c) => { const h = c.head.getWorldPosition(V(0, 0, 0)); return h.add(fwd(c, 0, -0.14, 0.12)); };
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));

// ---------------- staging helpers ----------------
const SEATY = 0.36, BY = SEATY - 0.73;
// seated (any standing pose re-used sitting on a thwart): feet on the boat floor, body lowered to the seat
function seat(c, bx, bz, ry, pose, expr, t, o = {}) { const p = SU.onBoat(bx, bz); const row = pose === 'row';
  place(c, p, ry, pose, expr, t, row ? { seat: SEATY, ...o } : { fl: [-0.12, 0.05 - BY, 0.4], fr: [0.12, 0.05 - BY, 0.4], ...o });
  if (!row) c.body.position.y += BY; if (o.lean) c.body.rotation.x += o.lean; if (o.tilt) c.body.rotation.z += o.tilt; if (o.headX) c.head.rotation.x += o.headX; c.root.updateMatrixWorld(true); }
// kneeling at the gunwale (body lowered 0.36): o.lean tips the body toward the water
function kneel(c, bx, bz, ry, expr, t, o = {}) { const p = SU.onBoat(bx, bz); place(c, p, ry, 'kneel', expr, t, { still: true, ...o });
  if (o.lean) c.body.rotation.x += o.lean; if (o.headX) c.head.rotation.x += o.headX; c.root.updateMatrixWorld(true); }
// sitting on the +z gunwale facing out, legs dangling over the side (o.lean tips him out toward the water)
function gsit(c, bx, ry, expr, t, o = {}) { const p = SU.onBoat(bx, 0.7, 0.3); place(c, p, ry, 'idle', expr, t, { still: true, fl: [-0.13, 0.32, 0.42], fr: [0.13, 0.36, 0.36], ...o });
  c.body.position.y -= 0.73; if (o.lean) c.body.rotation.x += o.lean; if (o.headX) c.head.rotation.x += o.headX; c.root.updateMatrixWorld(true); }
// two-pass reach: place with redo({}), then put hand s ('r' | 'l') on world point W (inverse of sticky's arm() mapping)
function reach(c, s, W, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(W.clone()), sg = s === 'r' ? 1 : -1;
  redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, L.y, L.z / 0.55] }); }
// every shot in this set starts from here: boat pose, the ship and fishing boat, smoke, props off
function base(t, o = {}) { SU.boatAt(o.bx ?? 0, o.bz ?? 0, o.yaw ?? 0, t, { amp: o.amp ?? 1, row: o.row });
  const sk = o.sink ?? 1; SHIP.userData.sink(sk, t); SMOKE.at.copy(SHIP.localToWorld(SHIP.userData.funnel.clone())); SMOKE.update(t, sk < 0.97);
  FISH.visible = !!o.fisher; BOTTLE.visible = JUG.visible = CUP.visible = false; DROP.visible = false; SPLASH.forEach(m => (m.visible = false)); }
const S_ = (o) => ({ place: 'amazonSea', noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };
// a few drops flung up from a point (world fn) between t0 and t0 + 0.6 s
const splashAt = (t, t0, pf) => { const k = (t - t0) / 0.6; if (k < 0 || k > 1) return; const p0 = pf(); SPLASH.forEach((m, i) => { const a = i / SPLASH.length * Math.PI * 2;
  m.visible = true; m.position.set(p0.x + Math.cos(a) * 0.25 * k, p0.y + 0.7 * k - 1.6 * k * k, p0.z + Math.sin(a) * 0.25 * k); m.scale.setScalar(1 - k * 0.5); }); };

const YS = -0.6, FS = 0.5;                          // seats, beats 0-2
const YK = V(-0.55, 0, 0.32), FK = V(0.5, 0, 0.3);    // kneeling / sitting together at the +z side, beats 3-6
const head0 = (bx) => LP(bx, 1.13, 0);              // a seated head (boat at rest)

// ================= BEAT 0: "You're dying of thirst in the middle of the ocean, and the ocean is drinkable." =================
// A1 (0 - 'and'): YOU in the lifeboat under a blazing sun, tipping an empty bottle to his lips: nothing. MS front 3/4.
{ const t0 = 0, Tth = WT(0, 'thirst'), Toc = WT(0, 'ocean', 1);
  shot(t0, 'day', hold(t0, { tg: head0(YS).add(V(0.05, -0.3, 0)), w: 2.0, yaw: 24, elev: 13, fov: 40 }, [{ T: Tth - 0.05, f: 14, w: 1.55, tg: head0(YS).add(V(0.05, -0.12, 0)) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { base(t, { sink: 1 }); CRACK = 1;
    const up = ease(Tth - 0.25, Tth + 0.05, t) * (1 - ease(Toc - 0.1, Toc + 0.25, t)), sh = Math.sin(t * 22) * 0.04 * up;
    seat(YOU, YS, 0, RY(10), 'idle', [[0, 'fever'], [Tth, 'pain'], [Toc, 'sad']], t, { still: true, hr: [0.3 + 0.04 * up + sh, 1.15 + 0.7 * up, 0.36 - 0.1 * up], hl: [-0.24, 0.9, 0.2], headX: -0.22 * up });
    seat(FRI, 1.6, 0, RY(-60), 'slump', 'sleepy', t, { calm: true });
    BOTTLE.visible = true; const hw = YOU.handWorld('r'), dm = mouthW(YOU).sub(hw).normalize(); aim(BOTTLE, fwd(YOU, 0.15, 1, 0.1).normalize().lerp(dm, up)); },
  S_({ sunYaw: 1, focusOn: YOU }));
  fx(WT(0, 'dying'), 'steam', () => headW(YOU).add(V(0, 0.32, 0)), 0.9); fx(Toc + 0.1, 'sparkle', () => YOU.handWorld('r').add(V(0, 0.4, 0)), 0.6); }

// A2 ('and' - beat 1): the camera drops to the water: the sea beside the boat is muddy brown, blue further out. He stares.
{ const t0 = WT(0, 'and'), Td = WT(0, 'drinkable');
  shot(t0, 'day', hold(t0, { tg: LP(-0.55, 0.72, 0.95), w: 1.9, yaw: 10, elev: 5, fov: 40, oy: 0 }, [{ T: Td - 0.03, f: 12, w: 1.35, tg: LP(-0.55, 0.85, 0.95) }], { push: 0.002, type: 'ms' }),
  (u, t) => { base(t, { sink: 1 }); CRACK = 1;
    seat(YOU, -0.55, 0.3, RY(8), 'idle', [[0, 'sad'], [Td, 'shock']], t, { still: true, lean: 0.25, hr: [0.3, 0.9, 0.45], hl: [-0.3, 0.9, 0.45], headX: Td > t ? 0.25 : 0.0 });
    seat(FRI, 1.6, 0, RY(-40), 'slump', 'sleepy', t, { calm: true }); },
  S_({ sunYaw: 1, focusOn: YOU }));
  fx(Td + 0.05, 'sparkle', () => LP(-0.4, 0.15, 1.6), 1.0); fx(Td + 0.2, 'sparkle', () => LP(-1.2, 0.15, 1.9), 0.8); }

// ================= BEAT 1: "Your ship sinks off Brazil, and you drift away in a tiny lifeboat with your friend and no water." =====
// A3 (beat 1 - 'drift'): the coaster goes down by the bow behind them, smoke and splash; they row hard toward the lens.
{ const t0 = TB(1), Ts = WT(1, 'sinks'), t1 = WT(1, 'drift');
  const BP0 = V(-12.6, 0, -10.5), BP1 = V(-12.0, 0, -7.5), bpos = (t) => BP0.clone().lerp(BP1, clamp((t - t0) / (t1 - t0 + 0.3)));
  shot(t0, 'day', hold(t0, { tg: LP(-12.2, 1.05, -8.3), w: 3.6, yaw: 28, elev: 3, fov: 30, oy: 0 }, [{ T: Ts, f: 16, w: 3.3, tg: LP(-12.1, 1.1, -8.0) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { const p = bpos(t); base(t, { bx: p.x, bz: p.z, yaw: -Math.PI / 2 - 0.17, row: true, sink: lerp(0.3, 0.62, clamp((t - t0) / (t1 - t0 + 0.4))) });
    seat(YOU, YS, 0, RY(28), 'row', 'worried', t, { rate: 0.55 * Math.PI * 2, ph: 0 }); seat(FRI, FS, 0, RY(28), 'row', 'shock', t, { rate: 0.55 * Math.PI * 2, ph: 0.3 }); },
  S_({ sunYaw: 1, focusOn: YOU, xf: true, dofType: 'ws' }));
  const bow = () => SHIP.localToWorld(SHIP.userData.bow.clone()).setY(0.2);
  fx(Ts, 'splash', bow, 5); fx(Ts + 0.35, 'splash', () => bow().add(V(-4, 0, 2)), 4); fx(Ts + 0.1, 'dust', () => bow().add(V(-3, 1, 0)), 4.5); }

// A4 ('drift' - 'with'): the one wide: high above, the tiny orange boat alone on the huge sea, the wreck's stern going under far behind
{ const t0 = WT(1, 'drift'), Tt = WT(1, 'tiny');
  shot(t0, 'day', hold(t0, { tg: LP(-9, 0, -18), w: 26, yaw: 30, elev: 15, fov: 40, oy: 0 }, [{ T: Tt, f: 30, w: 21, tg: LP(-7, 0, -15) }], { push: 0.001, type: 'ws' }),
  (u, t) => { base(t, { bx: -1.5, bz: -3, yaw: 0.6, sink: lerp(0.86, 0.95, clamp((t - t0) / 2)) });
    seat(YOU, YS, 0, RY(30), 'slump', 'sad', t, { calm: true }); seat(FRI, FS, 0, RY(10), 'idle', 'worried', t, { calm: true }); },
  S_({ sunYaw: 1, focusOn: YOU, dofType: 'ws' })); }

// A5 ('with' - beat 2): two-shot from off the bow: the friend shakes the empty water jug upside down: one drop. Both worried.
{ const t0 = WT(1, 'with'), Tf = WT(1, 'friend'), Tn = WT(1, 'no'), Tw = WT(1, 'water');
  shot(t0, 'day', hold(t0, { tg: LP(-0.05, 0.93, 0), w: 2.4, yaw: 34, elev: 5, fov: 40 }, [{ T: Tn - 0.03, f: 14, w: 2.0, tg: LP(0.4, 1.03, 0) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 0;
    const up = ease(Tf - 0.2, Tf + 0.15, t), sh = Math.sin(t * 20) * 0.05 * up;
    seat(FRI, FS, 0, RY(50), 'idle', [[0, 'worried'], [Tn, 'sad']], t, { still: true, hr: [0.22 + sh, 1.0 + 1.0 * up, 0.3], hl: [-0.24, 0.9, 0.2], headX: -0.12 * up });
    seat(YOU, YS, 0, RY(56), 'idle', [[0, 'worried'], [Tw, 'shock']], t, { calm: true, hl: [-0.2, 0.92, 0.3], hr: [0.2, 0.92, 0.3] });
    JUG.visible = true; aim(JUG, up > 0.5 ? V(0, -1, 0).add(fwd(FRI, 0.2, 0, 0)) : fwd(FRI, 0.1, 1, 0));
    const kd = (t - (Tw - 0.1)) / 0.55; if (kd > 0 && kd < 1) { const m = JUG.localToWorld(V(0.07, 0.3, 0)); DROP.visible = true; DROP.position.copy(m).add(V(0, -2.2 * kd * kd, 0)); } },
  S_({ sunYaw: 1, focusOn: FRI }));
  fx(Tw + 0.25, 'sparkle', () => JUG.localToWorld(V(0.07, 0.3, 0)).add(V(0, -0.35, 0)), 0.5); }

// ================= BEAT 2: "By day three your lips are cracked, and your head is pounding." (DAY 3) =================
// A6 (beat 2 - 'and'): close on YOU, red sunburn, cracked lips, squinting up at the sun with a hand over his eyes
{ const t0 = TB(2), Tl = WT(2, 'lips'), Tc = WT(2, 'cracked');
  shot(t0, 'day', hold(t0, { tg: head0(YS).add(V(0, 0.0, 0)), w: 1.25, yaw: 20, elev: -6, fov: 40 }, [{ T: Tc - 0.03, f: 12, w: 0.95, tg: head0(YS).add(V(0.02, -0.06, 0)) }], { push: 0.0018, type: 'cu' }),
  (u, t) => { base(t, {}); CRACK = 1;
    seat(YOU, YS, 0, RY(25), 'brow', [[0, 'fever'], [Tl, 'pain']], t, { still: true, headX: -0.1 });
    seat(FRI, FS, 0, RY(-20), 'slump', 'sleepy', t, { calm: true }); },
  S_({ sunYaw: 1, sunEl: 62, focusOn: YOU, xf: true }));
  fx(t0 + 0.3, 'steam', () => headW(YOU).add(V(0, 0.34, 0)), 0.8); fx(Tc + 0.02, 'sparkle', () => mouthW(YOU).add(V(0.1, 0, 0.1)), 0.45); }
// A7 ('and' - beat 3): he clutches his head, throbbing starbursts on each beat of "pounding"
{ const t0 = WT(2, 'and'), Tp = WT(2, 'pounding'), Th = WT(2, 'head');
  shot(t0, 'day', hold(t0, { tg: head0(YS).add(V(0, -0.15, 0)), w: 1.75, yaw: -18, elev: 4, fov: 40 }, [{ T: Th - 0.03, f: 8, w: 1.45 }, { T: Tp, f: 6, w: 1.25 }, { T: Tp + 0.25, f: 6, w: 1.38 }, { T: Tp + 0.45, f: 6, w: 1.18 }], { push: 0.0016, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 1; const thr = Math.max(0, Math.sin((t - Tp) * 26)) * (t > Tp ? 1 : 0);
    seat(YOU, YS, 0, RY(-14), 'head', 'pain', t, { still: true }); YOU.head.scale.setScalar(1 + 0.04 * thr); YOU.root.updateMatrixWorld(true);
    seat(FRI, FS, 0, RY(-30), 'slump', 'sleepy', t, { calm: true }); },
  S_({ sunYaw: -1, focusOn: YOU }));
  for (const d of [0, 0.25, 0.48]) fx(Tp + d, 'impact', () => headW(YOU).add(V((d * 7 % 2 - 1) * 0.32, 0.18, 0.1)), 0.55); fx(Th, 'steam', () => headW(YOU).add(V(0, 0.36, 0)), 0.7); }

// ================= BEAT 3: "Every sailor knows the rule. Never drink the sea, because the salt dries you out even faster." ====
// A8 (beat 3 - 'because'): the friend leans out over the side toward the water; YOU grabs his arm and wags a finger: NO
{ const t0 = TB(3), Tn = WT(3, 'Never'), Tr = WT(3, 'rule');
  shot(t0, 'day', hold(t0, { tg: LP(0.15, 0.9, 0.6), w: 2.5, yaw: 18, elev: -3, fov: 40 }, [{ T: Tn - 0.03, f: 14, w: 2.05, tg: LP(0.15, 0.95, 0.55) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 1; const rch = ease(t0 + 0.1, t0 + 0.7, t) * (1 - 0.6 * ease(Tn, Tn + 0.4, t)), g = at(t, Tr - 0.2);
    reach(FRI, 'r', LP(FK.x + 0.2, lerp(0.9, 0.1, rch), lerp(1.0, 1.3, rch)), (o) => gsit(FRI, FK.x + 0.1, RY(10), [[0, 'focus'], [Tn, 'angry']], t, { lean: 0.45 * rch, hl: [-0.24, 0.62, 0.3], headX: -0.35 * rch, ...o }));
    seat(YOU, -0.45, YK.z - 0.1, RY(30), g ? 'wag' : 'idle', [[0, 'worried'], [Tr, 'angry']], t, g ? { hl: [0.62, 1.05, 0.45] } : { calm: true, hl: [0.4, 0.95, 0.4] }); },
  S_({ sunYaw: 1, focusOn: YOU }));
  fx(Tn + 0.05, 'impact', () => YOU.handWorld('r').add(V(0, 0.1, 0.05)), 0.4); }
// A9 ('because' - beat 4): close on the friend: the salt sparkles on his lips, he dries up, sulking; snap on "dries"
{ const t0 = WT(3, 'because'), Ts = WT(3, 'salt'), Td = WT(3, 'dries');
  shot(t0, 'day', hold(t0, { tg: LP(FK.x, 1.03, FK.z), w: 1.7, yaw: -22, elev: 3, fov: 40 }, [{ T: Td - 0.03, f: 10, w: 1.2, tg: LP(FK.x, 1.15, FK.z) }], { push: 0.0016, type: 'cu' }),
  (u, t) => { base(t, {}); CRACK = 1;
    seat(FRI, FK.x, 0.1, RY(-20), 'slump', [[0, 'sad'], [Td, 'fever']], t, { still: true });
    seat(YOU, YK.x, YK.z - 0.1, RY(-30), 'wag', 'angry', t, {}); },
  S_({ sunYaw: -1, focusOn: FRI }));
  fx(Ts, 'sparkle', () => mouthW(FRI), 0.55); fx(Ts + 0.15, 'sparkle', () => mouthW(FRI).add(V(0.15, 0.05, 0)), 0.45); fx(Td + 0.05, 'steam', () => headW(FRI).add(V(0, 0.34, 0)), 1.0); fx(Td + 0.5, 'steam', () => headW(FRI).add(V(0.1, 0.36, 0)), 0.8); }

// ================= BEAT 4: "But your friend has had enough. He scoops up a cup of brown water and sips it." (DAY 4) ==========
// A10 (beat 4 - 'He'): the friend throws his hands up, furious; YOU behind, worried
{ const t0 = TB(4), Te = WT(4, 'enough');
  shot(t0, 'day', hold(t0, { tg: LP(0.15, 0.9, 0.2), w: 2.4, yaw: 30, elev: 4, fov: 40 }, [{ T: Te - 0.03, f: 12, w: 1.9, tg: LP(0.4, 1.0, 0.2) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 1; const k = ease(WT(4, 'had') - 0.15, WT(4, 'had') + 0.1, t);
    seat(FRI, FK.x, 0.1, RY(30), k > 0.5 ? 'cheer' : 'shrug', 'angry', t, k > 0.5 ? { still: true, hl: [-0.5, 1.7 + Math.sin(t * 14) * 0.05, 0.12], hr: [0.5, 1.7 - Math.sin(t * 14) * 0.05, 0.12] } : { still: true });
    seat(YOU, YK.x, YK.z - 0.1, RY(30), 'idle', 'worried', t, { calm: true, hl: [-0.2, 0.92, 0.3], hr: [0.2, 0.92, 0.3] }); },
  S_({ sunYaw: 1, focusOn: FRI, xf: true }));
  fx(Te, 'steam', () => headW(FRI).add(V(0, 0.36, 0)), 1.0); }
// A11 ('He' - 'and'): low from the water: he leans out and dips the tin cup into the brown water, lifting it dripping
{ const t0 = WT(4, 'He'), Tsc = WT(4, 'scoops'), Tup = WT(4, 'up'), Tb = WT(4, 'brown');
  shot(t0, 'day', hold(t0, { tg: LP(FK.x + 0.05, 0.62, 0.9), w: 2.0, yaw: 10, elev: 3, fov: 40, oy: 0 }, [{ T: Tb - 0.03, f: 12, w: 1.6, tg: LP(FK.x + 0.05, 0.58, 1.0) }], { push: 0.002, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 1; const dn = ease(t0, Tsc + 0.05, t) * (1 - ease(Tup, Tb + 0.1, t));
    const W = LP(FK.x + 0.15, lerp(0.95, 0.05, dn), lerp(1.05, 1.3, dn));
    reach(FRI, 'r', W, (o) => gsit(FRI, FK.x, RY(10), [[0, 'focus'], [Tb, 'worried']], t, { lean: 0.15 + 0.35 * dn, hl: [-0.26, 0.66, 0.32], headX: -0.35 * dn, ...o }));
    seat(YOU, YK.x, YK.z - 0.12, RY(20), 'cover', 'shock', t, {});
    CUP.visible = true; aim(CUP, UP);
    const cw = () => CUP.localToWorld(V(0, 0.05, 0)); splashAt(t, Tup - 0.05, cw); },
  S_({ sunYaw: 1, focusOn: FRI }));
  fx(Tsc + 0.05, 'splash', () => FRI.handWorld('r').setY(0.0), 0.4); fx(Tb, 'sparkle', () => FRI.handWorld('r').add(V(0, 0.15, 0)), 0.5); }
// A12 ('and' - 'spit'): he sips, eyes squeezed shut; YOU behind him, horrified
{ const t0 = WT(4, 'and'), Ts = WT(4, 'sips');
  shot(t0, 'day', hold(t0, { tg: LP(0.0, 1.03, 0.2), w: 2.1, yaw: 38, elev: 3, fov: 40 }, [{ T: WT(5, 'doesn\'t'), f: 14, w: 1.7, tg: LP(0.25, 1.08, 0.2) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 1; const k = ease(Ts - 0.2, Ts + 0.05, t);
    seat(FRI, FK.x, 0.1, RY(40), 'idle', [[0, 'worried'], [Ts, 'pain']], t, { still: true, hr: [0.2 - 0.1 * k, 1.1 + 0.32 * k, 0.32], hl: [-0.24, 0.9, 0.2] });
    seat(YOU, YK.x, YK.z - 0.12, RY(40), 'cover', 'shock', t, {});
    CUP.visible = true; const hw = FRI.handWorld('r'); aim(CUP, UP.clone().lerp(mouthW(FRI).sub(hw).normalize(), 0.55 * k)); },
  S_({ sunYaw: 1, focusOn: FRI })); }

// ================= BEAT 5: "He doesn't spit it out. He grins, gulps the whole cup, and shouts, 'It's sweet!'" ================
// A13 ('spit' - 'gulps'): tight on his face: cheeks full, eyes pop... then a slow grin
{ const t0 = WT(5, 'spit'), Tg = WT(5, 'grins');
  shot(t0, 'day', hold(t0, { tg: LP(FK.x, 1.06, 0.1), w: 1.35, yaw: 30, elev: 2, fov: 40 }, [{ T: Tg - 0.03, f: 14, w: 1.05, tg: LP(FK.x, 1.12, 0.1) }], { push: 0.0018, type: 'cu' }),
  (u, t) => { base(t, {}); CRACK = 0;
    seat(FRI, FK.x, 0.1, RY(30), 'idle', [[0, 'surprised'], [Tg, 'grin']], t, { still: true, hr: [0.24, 1.18, 0.34], hl: [-0.24, 0.9, 0.2] });
    seat(YOU, YK.x, YK.z - 0.12, RY(40), 'cover', 'shock', t, {});
    CUP.visible = true; aim(CUP, UP); },
  S_({ sunYaw: 1, focusOn: FRI }));
  fx(Tg + 0.05, 'sparkle', () => headW(FRI).add(V(0.3, 0.2, 0.1)), 0.6); }
// A14 ('gulps' - 'shouts'): low and heroic: he tips the cup right back and gulps it down
{ const t0 = WT(5, 'gulps'), Tw = WT(5, 'whole');
  shot(t0, 'day', hold(t0, { tg: LP(FK.x - 0.1, 0.95, 0.1), w: 1.95, yaw: 18, elev: -7, fov: 40 }, [{ T: Tw, f: 12, w: 1.6 }], { push: 0.002, type: 'ms' }),
  (u, t) => { base(t, {}); const k = ease(t0 - 0.05, t0 + 0.25, t), gl = Math.sin((t - t0) * 16) * 0.03;
    seat(FRI, FK.x, 0.1, RY(20), 'idle', 'laugh', t, { still: true, hr: [0.12, 1.5 + 0.12 * k, 0.3], hl: [-0.24, 0.9, 0.2], headX: -0.32 * k + gl });
    seat(YOU, YK.x, YK.z - 0.12, RY(30), 'cover', 'shock', t, {});
    CUP.visible = true; aim(CUP, UP.clone().lerp(mouthW(FRI).sub(FRI.handWorld('r')).normalize(), 0.5 + 0.45 * k)); },
  S_({ sunYaw: 1, focusOn: FRI }));
  fx(Tw, 'sparkle', () => mouthW(FRI).add(V(0.1, 0.1, 0.1)), 0.7); fx(Tw + 0.3, 'sparkle', () => mouthW(FRI).add(V(-0.15, 0.2, 0.1)), 0.6); }
// A15 ('shouts' - beat 6): cup held high, he cheers "It's sweet!"; YOU gapes; snap zoom on "sweet"
{ const t0 = WT(5, 'shouts'), Tsw = WT(5, 'sweet');
  shot(t0, 'day', hold(t0, { tg: LP(-0.05, 1.15, 0.1), w: 2.5, yaw: 24, elev: 4, fov: 40 }, [{ T: Tsw - 0.03, f: 10, w: 1.85, tg: LP(0.2, 1.25, 0.1) }], { push: 0.0018, type: 'ms' }),
  (u, t) => { base(t, {});
    const talk = (t > WT(5, 'It\'s') - 0.05 && t < Tsw + 0.35) ? 0.5 + 0.5 * Math.abs(Math.sin(t * 18)) : 0; FRI.talkLevel(talk);
    seat(FRI, FK.x, 0.1, RY(24), 'raise', 'grin', t, { still: true, both: true });
    seat(YOU, YK.x, YK.z - 0.12, RY(30), 'idle', 'shock', t, { still: true, hl: [-0.12, 1.45, 0.32], hr: [0.12, 1.45, 0.32] });
    CUP.visible = true; aim(CUP, V(0, 1, 0)); },
  S_({ sunYaw: 1, focusOn: FRI }));
  fx(Tsw, 'sparkle', () => CUP.localToWorld(V(0, 0.15, 0)), 1.0); fx(Tsw + 0.2, 'sparkle', () => headW(FRI).add(V(-0.3, 0.3, 0.1)), 0.8); }

// ================= BEAT 6: "You drink your fill, and two days later a fishing boat pulls you out." (DAY 6) =================
// A16 (beat 6 - 'two'): low over the water: YOU scoops the brown water up in both hands and drinks, both laughing, splashing
{ const t0 = TB(6), Tf = WT(6, 'fill');
  shot(t0, 'day', hold(t0, { tg: LP(YK.x + 0.55, 0.8, 0.9), w: 2.6, yaw: 12, elev: 3, fov: 40, oy: 0 }, [{ T: Tf - 0.03, f: 12, w: 2.1, tg: LP(YK.x + 0.45, 0.85, 0.9) }], { push: 0.002, type: 'ms' }),
  (u, t) => { base(t, {}); CRACK = 0; const cyc = (t - t0) * 2.6, dip = Math.max(0, Math.sin(cyc * Math.PI)) ;
    const ph = (cyc % 1 + 1) % 1, low = ph < 0.45 ? ease(0, 0.2, ph) : 1 - ease(0.45, 0.75, ph);
    const kp = (o) => gsit(YOU, YK.x, RY(12), [[0, 'happy'], [Tf, 'laugh']], t, { lean: 0.1 + 0.4 * low, headX: -0.15 - 0.25 * low, ...o });
    const mw = () => mouthW(YOU).add(V(0, -0.05, 0.08)), wl = (sx) => LP(YK.x + sx, 0.08, 1.3);
    if (low > 0.5) { kp({}); const A = wl(-0.12), Bp = wl(0.12); reach(YOU, 'l', A, (o) => kp(o)); const hlx = YOU.body.worldToLocal(A.clone()); reach(YOU, 'r', Bp, (o) => kp({ hl: [(hlx.x + 0.045) / 0.8, hlx.y, hlx.z / 0.55], ...o })); }
    else { kp({ hl: [-0.07, 1.42, 0.34], hr: [0.07, 1.42, 0.34] }); }
    seat(FRI, FK.x, 0.05, RY(10), 'cheer', 'laugh', t, {}); void dip;
    splashAt(t, t0 + 0.12, () => LP(YK.x, 0.1, 1.1)); splashAt(t, t0 + 0.5, () => LP(YK.x, 0.1, 1.1)); },
  S_({ sunYaw: 1, focusOn: YOU, xf: true }));
  fx(t0 + 0.15, 'sparkle', () => LP(YK.x - 0.1, 0.2, 1.35), 0.5); fx(Tf + 0.05, 'sparkle', () => LP(YK.x + 0.1, 0.2, 1.35), 0.5); fx(Tf + 0.15, 'sparkle', () => mouthW(YOU), 0.6); }

// A17 ('two' - beat 7): the colourful fishing boat swings alongside; on "pulls" the fisherman grips YOU's arm and hauls him up
// out of the lifeboat: the camera glides in tight on the two faces and the gripping arms
{ const t0 = WT(6, 'two'), Tfb = WT(6, 'fishing'), Tp = WT(6, 'pulls');
  const FZ = -3.05, FX1 = -1.6, fishX = (t) => lerp(12, FX1, ease(t0 - 0.2, Tp - 0.2, t)), FH = FISH.userData.hull;
  const DK = LP(FX1 + 2.2, 0.02 + FH.dY(2.2), FZ + FH.hb(2.2) - 0.5);               // where the fisherman stands (boat at rest)
  const YB = SU.onBoat(YK.x + 0.25, -0.3), YT = V(DK.x - 0.3, DK.y - 0.75, DK.z + 0.75); // YOU: seat in the lifeboat -> hauled up beside the hull
  const yAt = (k) => YB.clone().lerp(YT, k), MID = yAt(1).add(V(0, 1.6, 0)).lerp(DK.clone().add(V(0, 1.55, 0)), 0.5);
  shot(t0, 'day', hold(t0, { tg: LP(0.3, 1.5, -1.3), w: 5.0, yaw: 30, elev: 6, fov: 40, oy: 0 }, [{ T: Tfb - 0.1, f: 30, w: 4.0, tg: LP(0.3, 1.6, -1.4) }, { T: Tp - 0.1, f: 20, w: 2.3, tg: MID.clone().add(V(0, -0.22, 0)), yaw: 24 }], { push: 0.0012, type: 'ms' }),
  (u, t) => { base(t, { fisher: true, amp: 0.6 }); const fx0 = fishX(t);
    FISH.position.set(fx0, 0.02 + Math.sin(t * 1.1) * 0.04, FZ); FISH.rotation.set(Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.7) * 0.01); FISH.updateMatrixWorld(true);
    const deckP = FISH.localToWorld(V(2.2, FH.dY(2.2), FH.hb(2.2) - 0.5)), kp = ease(Tp - 0.05, Tp + 0.6, t);
    const pY = YB.clone().lerp(V(deckP.x - 0.3, deckP.y - 0.75, deckP.z + 0.75), kp);
    const fp = (o) => { place(FSH, deckP, RY(25), 'idle', [[0, 'happy'], [Tp, 'grin']], t, { still: true, hl: [-0.24, 0.9, 0.3], ...o }); FSH.body.rotation.x += 0.35 - 0.15 * kp; FSH.root.updateMatrixWorld(true); };
    if (kp <= 0) { seat(YOU, YK.x + 0.25, -0.3, RY(30), 'cheer', [[0, 'happy']], t, {}); fp({ hr: [0.45 + Math.sin(t * 9) * 0.06, 1.75, 0.1] }); }
    else { const yp = (o) => { place(YOU, pY, RY(25), 'idle', [[0, 'happy'], [Tp, 'laugh']], t, { still: true, hl: [-0.46 + Math.sin(t * 10) * 0.06, 1.8, 0.12], ...o }); YOU.body.position.y += -0.3 * (1 - kp); YOU.root.updateMatrixWorld(true); };
      yp({}); fp({}); const G = headW(YOU).lerp(headW(FSH), 0.5).add(V(0.05, -0.32, 0.1));
      reach(YOU, 'r', G, yp); reach(FSH, 'r', G.clone().add(V(0, 0.04, 0)), fp); }
    seat(FRI, -1.55, 0.05, RY(20), 'cheer', 'laugh', t, {}); },
  S_({ sunYaw: 1, focusOn: YOU, xf: true }));
  fx(Tp + 0.05, 'impact', () => headW(YOU).lerp(headW(FSH), 0.5).add(V(0, -0.3, 0.1)), 0.35); fx(Tp + 0.45, 'sparkle', () => headW(YOU).add(V(-0.3, 0.3, 0)), 0.7); }

// ================= BEAT 7: "So how can the sea be fresh, when there's no land anywhere in sight?" =================
// A18 (beat 7 - beat 8): crane up from the empty lifeboat to the huge sea: brown around the boat fading to blue, no land anywhere
{ const t0 = TB(7), Tf = WT(7, 'fresh'), Tl = WT(7, 'land');
  shot(t0, 'day', hold(t0, { tg: LP(0, 0.4, 0), w: 5.5, yaw: 25, elev: 14, fov: 40, oy: 0 }, [{ T: Tf - 0.25, dur: 2.0, w: 26, elev: 20, tg: LP(-6, 0, -12) }, { T: Tl - 0.1, dur: 1.4, w: 46, elev: 14, tg: LP(-14, 0, -32) }], { push: 0.0006, type: 'ws' }),
  (u, t) => { base(t, { amp: 0.8 }); CUP.visible = false; },
  S_({ sunYaw: 1, focusOn: null, dofType: 'ws' })); }
}
