// Ep 029 shots, beats 0-7 (0 to TB(8)): the team, training upside down, the lift, the heel, the judges, the doctor.
// Owner: agent A. build(X) pushes this part's shots with X.shot() in time order.
// Sets: prototypes/ricks-look/pool.js poolHall (registered as SETS.pool) and poolUnder (SETS.poolUnder). Both share the
// basin: x -12.5..12.5, z -15..0, water y = 0, deck y = PL.DECK_Y. Cameras sit on the near deck / just above the water /
// under the water at z > -1.5 looking -z (far stands behind), or over the water looking +z (judges, bench, near stands).
// Cast exported for shots_b.js on X.P029 = { YOU, TEAM, COACH, DOC, JUDGES, dress } (optional reuse).
import * as PL from '../../prototypes/ricks-look/pool.js';
import { addInk } from '../../prototypes/smol-look/bighead.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, RY, makeSticky, wp, place, shot, hold, fx, CAM } = X;
const HALL = X.SETS.pool || X.addSet('pool', PL.poolHall(THREE, {}));
const UND = X.SETS.poolUnder || X.addSet('poolUnder', PL.poolUnder(THREE, {}));
const HU = HALL.userData, UU = UND.userData, DY = PL.DECK_Y;
const HP = (x, y, z) => wp(HALL, V(x, y, z));
// Underwater shots are written in the same frame as the hall (x = screen right, +z = toward the camera, subjects near
// z -2.6) and mapped onto the long axis of the basin so the camera has room: camera on +x looking -x, the far end wall
// 12 m behind. UP / UL map that frame to world / set-local; uhold() turns the camera yaw and swim()/inv() the figures.
const UX0 = 0, UZ0 = -7.5, umap = (x, y, z) => V(UX0 + z + 2.6, y, UZ0 - x);
const UP = (x, y, z) => wp(UND, umap(x, y, z)), UL = umap;
const uhold = (t0, base, bursts = [], o = {}) => hold(t0, { ...base, yaw: base.yaw + 90 }, bursts.map(b => (b.yaw != null ? { ...b, yaw: b.yaw + 90 } : b)), o);
CAM.DOFPX.daze1 = 60; CAM.DOFPX.daze2 = 120;

// ---------------- cast ----------------
const SW = (seed, o = {}) => { const c = makeSticky(THREE, PL.swimmerSpec(seed, o)); PL.dressSwimmer(THREE, c, { suit: 0, ...o }); return X.addCast(c); };
const YOU = SW(51, { hair: '#4a2a16' });
const TEAM = [52, 53, 54, 55, 56, 57, 58].map((s) => SW(s));
const FLY = TEAM[0];
const YOUT = X.addCast(makeSticky(THREE, { ...PL.swimmerSpec(51, { hair: '#4a2a16' }), costume: { base: '#1f6fd0', braces: '#ffffff', collar: '#ffffff' }, legC: '#1f3f8a', shoe: '#f4f4f4' }));
const COACH = X.addCast(makeSticky(THREE, { seed: 61, costume: { base: '#e8402e', braces: '#ffffff', collar: '#ffffff' }, hair: '#5a3418', hairStyle: 'bob', hat: 'none', legC: '#2a2a3a', shoe: '#f4f4f4' }));
const DOC = X.addCast(makeSticky(THREE, { seed: 62, costume: { base: '#5ac8ff', coat: '#f8f8f6', trim: '#d8dee6', shirt: '#5ac8ff' }, hair: '#1a1414', hairStyle: 'side', hat: 'none', legC: '#3a3e58' }));
const JUDGES = [63, 64, 65].map((s, i) => X.addCast(makeSticky(THREE, { seed: s, costume: { base: '#ffffff', coat: ['#1f3f8a', '#2a2a3a', '#1f3f8a'][i], shirt: '#ffffff', trim: '#ffd23a' }, hair: ['#c08a3a', '#3a2416', '#8a8a8a'][i], hairStyle: ['bob', 'side', 'bowl'][i], hat: 'none' })));
X.P029 = { YOU, TEAM, COACH, DOC, JUDGES, PL };
const SWIMMERS = [YOU, ...TEAM];
const shadows = (on) => { for (const c of SWIMMERS) PL.hideShadows(c, !on); };

// ---------------- hand props ----------------
const hp = (o, c, s = 'r') => { addInk(THREE, o, 0.004); o.traverse(m => (m.userData.noCheck = true)); c.hand(s).add(o); o.visible = false; return o; };
const CLIPH = hp(PL.noseClip(THREE), YOU); CLIPH.scale.setScalar(1.3);
const JAR = hp(PL.gelatinJar(THREE), TEAM[1], 'l'), BRUSH = hp(PL.gelBrush(THREE), TEAM[1]); JAR.scale.setScalar(1.5); BRUSH.scale.setScalar(1.7);
const BOARD = hp(PL.clipboard(THREE), COACH, 'l'), PEN = hp(PL.penlight(THREE), DOC, 'l'); PEN.scale.multiplyScalar(2.2);
const CARDS = JUDGES.map((j, i) => hp(PL.scoreCard(THREE, ['9.5', '9.8', '9.6'][i]), j));
const WHIS = PL.whistle(THREE); addInk(THREE, WHIS, 0.004); COACH.body.add(WHIS); WHIS.position.set(0, 1.12, 0.17); WHIS.rotation.x = 0.15;
const TOWEL = PL.towel(THREE, { color: '#ff5aa0', stripe: '#ffffff' }); addInk(THREE, TOWEL, 0.005); YOU.body.add(TOWEL); TOWEL.position.set(0, 1.33, 0); TOWEL.visible = false;
const SPL = X.addProp(PL.splash(THREE, {})); const SPL2 = X.addProp(PL.splash(THREE, { seed: 9 }));
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UPV = V(0, 1, 0);
const aim = (o, dir) => { o.parent.updateMatrixWorld(true); o.parent.getWorldQuaternion(Q2); Q.setFromUnitVectors(UPV, dir.clone().normalize()); o.quaternion.copy(Q2.invert().multiply(Q)); o.updateMatrixWorld(true); };
const headW = (c) => c.head.getWorldPosition(V(0, 0, 0));
const footW = (c, i = 1) => c.legs[i].shoe.getWorldPosition(V(0, 0, 0));
const props0 = () => { for (const o of [CLIPH, JAR, BRUSH, BOARD, PEN, ...CARDS]) o.visible = false; TOWEL.visible = false; SPL.visible = SPL2.visible = false; for (const c of SWIMMERS) { c.pool.clip.visible = true; c.pool.cheeks.visible = false; PL.legPose(c, null); } };
// hand-target inverse of sticky's arm() mapping (x widened by the torso, y bent by handY)
const invY = (Y) => (Y > 1.27 ? Y + 0.13 : Y > 0.92 ? (Y - 0.29) / 0.7 : Y);
function reach(c, s, W, redo, extra = {}) { redo(extra); const L = c.body.worldToLocal(W.clone()), sg = s === 'r' ? 1 : -1;
  redo({ ...extra, [s === 'r' ? 'hr' : 'hl']: [(L.x - sg * 0.045) / 0.8, invY(L.y), L.z / 0.55] }); }

// ---------------- staging helpers ----------------
// a swimmer in the water (hall or under): head centre d metres above the water, treading water (eggbeater + scull)
const swim = (P, c, x, z, d, ry, expr, t, o = {}) => { const ph = (c.spec.seed || 0) * 1.3, eg = PL.eggbeater(t, ph, o.kick ?? 0.6), sc = PL.scull(t, ph, 0.7), O = { still: o.still ?? false, calm: true, ...eg, ...sc, ...o.ov };
  place(c, P(x, d - 1.6, z), ry + (P === UP ? RY(90) : 0), o.pose || 'idle', expr, t, O); PL.legPose(c, O.fl, O.fr);
  if (o.lean) c.body.rotation.x += o.lean; if (o.tilt) c.body.rotation.z += o.tilt; if (o.headX) c.head.rotation.x += o.headX; if (o.headZ) c.head.rotation.z += o.headZ; c.root.updateMatrixWorld(true); };
// head-down in the water: waist at height w (y of the waist, set-local), legs straight up (o.split / o.kick open them)
const inv = (P, c, x, z, w, ry, expr, t, o = {}) => { const ph = (c.spec.seed || 0) * 1.7, k = o.kick ? Math.sin(t * 8 + ph) * 0.1 * o.kick : 0, sp = o.split ?? 0;
  const O = { still: true, fl: [-0.05 - sp, 0.05 + Math.abs(sp) * 0.3, k], fr: [0.05 + sp, 0.05 + Math.abs(sp) * 0.3, -k], hl: o.hl || [-0.4, 1.0 + Math.sin(t * 6 + ph) * 0.05, 0.25], hr: o.hr || [0.4, 1.0 - Math.sin(t * 6 + ph) * 0.05, 0.25], ...o.ov };
  place(c, P(x, w - 0.8, z), ry + (P === UP ? RY(90) : 0), 'idle', expr, t, O); PL.legPose(c, O.fl, O.fr); PL.flip(c, 1); };
const deckP = (x, z) => HP(x, DY, z);
const rings = (list) => HU.water.userData.rings(PL.ringsFor(HALL, list));
const S_ = (place, o) => ({ place, noFit: true, ...o });
const kick = (k) => { X.S.at(-1).kicks = k; };

// ================= BEAT 0: "I dare you to guess the Olympic sport that keeps kicking people in the head." =================
// A1 (0 - 'people'): underwater, YOU smiling in the sparkly suit and nose clip; an upside-down teammate beside her swings a
// leg out and her heel cracks YOU on the side of the head on "kicking"; bubbles burst; YOU is still smiling.
{ const t0 = 0, Tg = WT(0, 'guess'), Tk = WT(0, 'kicking');
  const YX = 0.15, YZ = -2.6, HY = -1.05;   // YOU's head (set-local)
  shot(t0, 'in', uhold(t0, { tg: UP(YX + 0.15, HY - 0.25, YZ), w: 2.1, yaw: 12, elev: 4, fov: 40 }, [{ T: Tg, f: 20, w: 1.75 }, { T: Tk + 0.03, f: 8, w: 1.35, tg: UP(YX + 0.25, HY - 0.05, YZ) }], { push: 0.0015, type: 'ms' }),
  (u, t) => { props0(); shadows(false);
    const wind = ease(Tk - 0.55, Tk - 0.05, t), hit = t > Tk ? Math.exp(-(t - Tk) * 5) : 0;
    swim(UP, YOU, YX, YZ, HY - (-0), RY(10), [[0, 'grin'], [Tk + 0.05, 'surprised'], [Tk + 0.5, 'grin']], t, { headZ: 0.32 * hit, tilt: 0.08 * hit, ov: { hl: [-0.5, 1.3 + 0.1 * Math.sin(t * 6), 0.2], hr: [0.5, 1.3 - 0.1 * Math.sin(t * 6), 0.2] } });
    // the kicker: head-down to YOU's right, her right leg swings out sideways into YOU's head
    inv(UP, FLY, YX + 0.85, YZ - 0.15, HY - 0.55, RY(-15), 'focus', t, { ov: { fr: [0.05 + 0.62 * wind, 0.05 + 0.34 * wind, 0.1 * wind], fl: [-0.06, 0.05, 0.0] } });
    inv(UP, TEAM[2], YX - 1.3, YZ - 1.4, HY - 0.3, RY(15), 'grin', t, { kick: 1 }); },
  S_('poolUnder', { focusOn: YOU }));
  kick([[Tk + 0.03, 1]]);
  fx(Tk + 0.02, 'impact', () => headW(YOU).add(V(0.24, 0.06, 0.1)), 0.7); fx(Tk + 0.12, 'sparkle', () => headW(YOU).add(V(0.2, 0.3, 0.05)), 0.6); fx(0.3, 'sparkle', () => YOU.body.localToWorld(V(0.05, 1.05, 0.15)), 0.45);
  UU.bubbles.emit(UL(YX + 0.3, HY + 0.05, YZ), Tk, { n: 22, spread: 0.3, rise: 1.4, size: 0.07 }); UU.bubbles.trail(() => UL(YX, HY - 0.12, YZ + 0.1), t0, Tk + 1, 5, { size: 0.04 }); }

// A2 ('people' - beat 1): above water, low at the waterline: a row of legs rising out of the water in a perfect vertical,
// the crowd cheering behind; snap zoom on "head" to YOU breaking the surface with a dizzy grin.
{ const t0 = WT(0, 'people'), Th = WT(0, 'head');
  shot(t0, 'in', hold(t0, { tg: HP(0.1, 0.6, -3.5), w: 2.9, yaw: 6, elev: 2, fov: 40, oy: 0 }, [{ T: Th - 0.06, f: 9, w: 1.4, tg: HP(1.1, 0.35, -2.7), yaw: 10 }], { push: 0.002, type: 'ms' }),
  (u, t) => { props0(); shadows(false); const up = ease(t0 - 0.2, t0 + 0.5, t);
    [[-1.6, -4.2], [-0.8, -4.0], [0.0, -3.9], [0.8, -4.0], [1.6, -4.2]].forEach(([x, z], i) => inv(HP, TEAM[i + 1], x, z, lerp(-1.2, -0.2, up), 0, 'grin', t, { split: i % 2 ? 0 : 0.0 }));
    swim(HP, YOU, 1.1, -2.7, lerp(-0.2, 0.25, ease(Th - 0.4, Th, t)), RY(12), [[0, 'grin'], [Th, 'fever']], t, { headZ: Math.sin(t * 5) * 0.12 });
    rings([...[[-1.6, -4.2], [-0.8, -4.0], [0, -3.9], [0.8, -4.0], [1.6, -4.2]].map(([x, z]) => Object.assign(HP(x, 0, z), { r: 0.14 })), YOU]); },
  S_('pool', { focusOn: YOU, crowd: 0.9, xf: true, dofType: 'fs', dofSeq: [[t0, 'fs'], [Th, 'cu']] }));
  for (const [i, x] of [[0, -1.6], [1, 0], [2, 1.6]].map(([i, x]) => [i, x])) fx(t0 + 0.25 + i * 0.12, 'sparkle', () => HP(x, 1.0, -4.1), 0.7);
  fx(Th + 0.1, 'sparkle', () => headW(YOU).add(V(0.25, 0.3, 0)), 0.6); }

// ================= BEAT 1: "You join a synchronized swimming team. Nose clip, sparkly costume, hair glued down with gelatin." (DAY 1)
// A3 (beat 1 - 'Nose'): YOU walks onto the deck in a tracksuit toward the camera; the coach (whistle, clipboard) waves her
// in; the team in the water waves.
{ const t0 = TB(1), Tj = WT(1, 'join'), Tt = WT(1, 'team'), Tw = WT(1, 'synchronized');
  const A = deckP(-5.0, 1.95), B = deckP(-3.55, 1.45);
  shot(t0, 'in', hold(t0, { tg: HP(-3.05, 1.5, 1.15), w: 2.25, yaw: 72, elev: 4, fov: 40 }, [{ T: Tt - 0.1, f: 18, w: 2.0, tg: HP(-2.95, 1.6, 1.15) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(false); PL.hideShadows(YOUT, false);
    YOUT.walkTo(X.cam, A, B, u, 0.0, 0.78, RY(100), 'wave', [[0, 'happy'], [Tt, 'grin']], t, { calm: true });
    const blow = t >= Tw && t < Tt + 0.1; place(COACH, deckP(-2.45, 0.9), RY(40), blow ? 'idle' : (t < Tw ? 'wave' : 'point'), [[0, 'happy'], [Tw, 'focus'], [Tt, 'grin']], t, blow ? { hr: [0.06, 1.37, 0.36], hl: [-0.12, 1.05, 0.32] } : { hl: [-0.12, 1.05, 0.32] }); BOARD.visible = true; aim(BOARD, V(0.2, 1, 0.3));
    [[-4.4, -0.9], [-3.2, -1.6], [-5.4, -1.9]].forEach(([x, z], i) => swim(HP, TEAM[i + 2], x, z, 0.25, RY(70), 'grin', t, { ov: i === 1 ? { hr: [0.46 + Math.sin(t * 9 + i) * 0.06, 1.76, 0.1] } : { hl: [-0.46 + Math.sin(t * 9 + i) * 0.06, 1.76, 0.1] } }));
    rings([TEAM[2], TEAM[3], TEAM[4]]); },
  S_('pool', { focusOn: YOUT, xf: true, poolSun: V(0.6, 0.75, 0.3) }));
  fx(Tj + 0.1, 'sparkle', () => COACH.handWorld('r').add(V(0, 0.15, 0)), 0.5); fx(Tw + 0.15, 'steam', () => COACH.head.localToWorld(V(0.1, -0.1, 0.25)), 0.45); fx(Tw + 0.6, 'steam', () => COACH.head.localToWorld(V(0.12, -0.1, 0.25)), 0.45); }

// A4a ('Nose' - 'hair'): close on YOU in the costume at the pool edge: she pinches the nose clip on (snap), then the camera
// glides down to the sequinned suit on "sparkly costume" (glitter).
{ const t0 = WT(1, 'Nose'), Tc = WT(1, 'clip'), Ts = WT(1, 'sparkly'), Tco = WT(1, 'costume');
  const P0 = deckP(0.3, 1.1), HD = P0.clone().add(V(0, 1.6, 0));
  shot(t0, 'in', hold(t0, { tg: HD.clone().add(V(0, -0.05, 0)), w: 1.25, yaw: 200, elev: 3, fov: 40 }, [{ T: Tc, f: 8, w: 0.95, tg: HD.clone() }, { T: Ts - 0.05, f: 22, w: 1.55, tg: HD.clone().add(V(0, -0.62, 0)) }], { push: 0.0015, type: 'cu' }),
  (u, t) => { props0(); shadows(true); const on = t >= Tc;
    YOU.pool.clip.visible = on; const pose = (o) => place(YOU, P0, RY(180), 'idle', [[0, 'focus'], [Tc, 'grin'], [Tco, 'happy']], t, { still: true, ...o });
    if (!on) { pose({}); const F = PL.faceXY(YOU), nose = YOU.head.localToWorld(V(F.fx(0), F.sy(0.19), 0.12)); const k = ease(t0, Tc, t); reach(YOU, 'r', nose.clone().add(V(0.12 * (1 - k), -0.2 * (1 - k), 0.1)), (o) => pose(o)); CLIPH.visible = true; }
    else pose(t < Ts - 0.1 ? { hr: [0.12, 1.42, 0.36] } : { hl: [-0.36, 0.92, 0.2], hr: [0.36, 0.92, 0.2] });
    if (t >= Ts - 0.1) { YOU.body.rotation.y = Math.sin((t - Ts) * 5) * 0.12; YOU.root.updateMatrixWorld(true); } },
  S_('pool', { focusOn: YOU, crowd: 0.2, poolSun: V(0.4, 0.8, -0.45) }));
  fx(Tc + 0.02, 'sparkle', () => headW(YOU).add(V(0.1, -0.02, 0.2)), 0.45);
  for (const [d, x, y] of [[0, 0.1, 1.1], [0.12, -0.12, 0.95], [0.24, 0.08, 0.82], [0.4, -0.05, 1.18], [0.55, 0.14, 0.9]]) fx(Ts + d, 'sparkle', () => YOU.body.localToWorld(V(x, y, 0.2)), 0.55); }

// A4b ('hair' - beat 2): on the team bench a teammate brushes gelatin goo onto YOU's hair from a jar; YOU grimaces.
{ const t0 = WT(1, 'hair'), Tg = WT(1, 'glued'), Tge = WT(1, 'gelatin');
  const SEAT = deckP(-3.7, 2.38), TM = deckP(-4.45, 2.05);
  shot(t0, 'in', hold(t0, { tg: HP(-4.0, 1.32, 2.3), w: 2.0, yaw: 196, elev: 6, fov: 40 }, [{ T: Tge - 0.05, f: 12, w: 1.6, tg: HP(-3.85, 1.42, 2.3) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(true);
    place(YOU, SEAT, RY(180), 'sit', [[0, 'worried'], [Tg, 'pain']], t, { seat: 0.48, still: true, hl: [-0.2, 0.9, 0.3], hr: [0.2, 0.9, 0.3] });
    const hairTop = headW(YOU).add(V(0.02, 0.24, 0.02)), s = Math.sin(t * 11) * 0.07;
    const tp = (o) => place(TEAM[1], TM, RY(135), 'idle', [[0, 'grin'], [Tge, 'laugh']], t, { still: true, hl: [-0.15, 1.15, 0.36], ...o });
    reach(TEAM[1], 'r', hairTop.clone().add(V(s - 0.08, 0.06, 0.05)), tp);
    JAR.visible = BRUSH.visible = true; aim(BRUSH, hairTop.clone().sub(TEAM[1].handWorld('r')).add(V(0, 0.25, 0))); aim(JAR, UPV); },
  S_('pool', { focusOn: YOU, crowd: 0.15, poolSun: V(0.3, 0.8, -0.5) }));
  fx(Tg + 0.05, 'sparkle', () => headW(YOU).add(V(0, 0.3, 0.05)), 0.5); fx(Tge + 0.05, 'sparkle', () => headW(YOU).add(V(-0.15, 0.25, 0.05)), 0.5); fx(Tge + 0.25, 'steam', () => headW(YOU).add(V(0.15, 0.3, 0)), 0.5); }

// ================= BEAT 2: "You train eight hours a day, upside down, holding your breath." (WEEK 1) =================
// A5a (beat 2 - 'upside'): from over the water: three pairs of legs stick straight up out of the pool; behind them on the
// deck the pace clock's hands whirl round (eight hours); the coach blows her whistle.
{ const t0 = TB(2), Te = WT(2, 'eight'), Th = WT(2, 'hours');
  const CL = V(-0.9, DY + 1.6, 2.0);
  shot(t0, 'in', hold(t0, { tg: HP(-0.25, 1.25, 0.4), w: 3.6, yaw: 188, elev: 6, fov: 40 }, [{ T: Te - 0.05, f: 20, w: 2.6, tg: HP(-0.6, 1.5, 1.3) }], { push: 0.0016, type: 'fs' }),
  (u, t) => { props0(); shadows(false);
    [[0.2, -1.3], [-0.65, -1.5], [1.05, -1.5]].forEach(([x, z], i) => inv(HP, [YOU, TEAM[1], TEAM[2]][i], x, z, -0.3 + Math.sin(t * 2 + i) * 0.04, RY(180), 'grin', t, { kick: 0.4 }));
    place(COACH, deckP(0.9, 1.6), RY(200), 'idle', [[0, 'focus'], [Th, 'angry']], t, { hr: [0.06, 1.37, 0.36], hl: [-0.12, 1.05, 0.32] }); BOARD.visible = true; aim(BOARD, V(-0.2, 1, -0.3));
    rings([[0.2, -1.3], [-0.65, -1.5], [1.05, -1.5]].map(([x, z]) => Object.assign(HP(x, 0, z), { r: 0.13 }))); },
  S_('pool', { focusOn: COACH, crowd: 0.1, clock: 600, clockAt: CL, clockYaw: Math.PI, poolSun: V(0.4, 0.8, -0.4) }));
  fx(Te, 'steam', () => COACH.head.localToWorld(V(0.1, -0.1, 0.25)), 0.5); fx(Th + 0.1, 'sparkle', () => HP(-0.9, DY + 2.3, 2.0), 0.6); fx(Th + 0.4, 'sparkle', () => HP(-0.6, DY + 1.3, 2.0), 0.6); }

// A5b ('upside' - beat 3): under the water: YOU hangs upside down, legs up through the surface, cheeks puffed, holding her
// breath; a thin stream of bubbles.
{ const t0 = WT(2, 'upside'), Tb = WT(2, 'breath'), Th = WT(2, 'holding');
  const YX = 0.3, YZ = -2.5, Wst = -0.5;
  shot(t0, 'in', uhold(t0, { tg: UP(YX, Wst - 0.45, YZ), w: 2.3, yaw: 10, elev: -2, fov: 40, oy: 0 }, [{ T: Th - 0.05, f: 14, w: 1.3, tg: UP(YX, Wst - 0.72, YZ) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(false); YOU.pool.cheeks.visible = t >= Th - 0.1;
    inv(UP, YOU, YX, YZ, Wst, RY(8), [[0, 'grin'], [Th, 'focus']], t, { kick: 0.3 });
    inv(UP, TEAM[1], YX - 1.4, YZ - 1.0, Wst, RY(15), 'grin', t, { kick: 0.4 }); inv(UP, TEAM[2], YX + 1.5, YZ - 1.3, Wst, RY(-10), 'grin', t, { kick: 0.4 }); },
  S_('poolUnder', { focusOn: YOU, xf: true }));
  UU.bubbles.trail(() => UL(YX, Wst - 0.86, YZ + 0.1), t0, TB(3), 4, { size: 0.035 }); fx(Tb, 'sparkle', () => headW(YOU).add(V(0.25, 0.1, 0.1)), 0.45); }

// ================= BEAT 3: "Underwater, eight swimmers twist and kick inches apart, and nobody can see a thing." ==========
// A6a (beat 3 - 'inches'): under water, the eight swimmers head-down in a tight ring, legs up, sculling; the ring turns on
// "twist" and the legs scissor on "kick"; the camera glides round them.
const RING = (n, r, cx, cz, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
{ const t0 = TB(3), Ttw = WT(3, 'twist'), Tk = WT(3, 'kick'), t1 = WT(3, 'inches');
  const CX = 0, CZ = -4.2, W0 = -0.55;
  shot(t0, 'in', uhold(t0, { tg: UP(CX, W0 - 0.6, CZ), w: 3.3, yaw: -16, elev: 6, fov: 40, oy: 0 }, [{ T: Ttw - 0.2, dur: 1.2, yaw: 14, w: 3.0 }, { T: Tk, f: 10, w: 2.6 }], { push: 0.0012, type: 'fs' }),
  (u, t) => { props0(); shadows(false); const tw = ease(Ttw - 0.1, Tk, t) * 0.7;
    RING(8, 1.05, CX, CZ, tw + 0.3).forEach(([x, z], i) => inv(UP, SWIMMERS[i], x, z, W0 + Math.sin(t * 2.4 + i) * 0.03, RY(0), 'grin', t, { kick: t > Tk ? 1.6 : 0.3, split: t > Tk - 0.05 && t < Tk + 0.5 ? 0.18 * Math.sin((t - Tk) * 12 + i) : 0 })); },
  S_('poolUnder', { focusOn: YOU, dofType: 'fs' }));
  UU.bubbles.emit(UL(CX, W0 - 0.9, CZ), Ttw, { n: 26, spread: 1.0, rise: 1.2 }); UU.bubbles.emit(UL(CX, W0 - 0.4, CZ), Tk, { n: 26, spread: 1.1, rise: 1.3, size: 0.06 });
  fx(Tk + 0.05, 'sparkle', () => UP(CX - 0.6, W0 + 0.3, CZ + 0.8), 0.6); fx(Tk + 0.15, 'sparkle', () => UP(CX + 0.7, W0 + 0.2, CZ + 0.7), 0.6); }

// A6b ('inches' - 'nobody'): tight two-shot: YOU and a teammate head-down side by side, a third swimmer's foot scissoring
// through the gap inches from their faces (snap on "apart").
{ const t0 = WT(3, 'inches'), Ta = WT(3, 'apart');
  const YX = -0.2, YZ = -2.6, Wst = -0.35;
  shot(t0, 'in', uhold(t0, { tg: UP(YX + 0.38, Wst - 0.7, YZ), w: 1.9, yaw: 6, elev: 2, fov: 40, oy: 0 }, [{ T: Ta, f: 8, w: 1.5 }], { push: 0.0018, type: 'ms' }),
  (u, t) => { props0(); shadows(false); const sw = Math.sin((t - t0) * 7);
    inv(UP, YOU, YX, YZ, Wst, RY(6), [[0, 'grin'], [Ta, 'surprised']], t, { kick: 0.4 }); inv(UP, TEAM[3], YX + 0.78, YZ - 0.05, Wst, RY(-6), [[0, 'grin'], [Ta, 'shock']], t, { kick: 0.4 });
    inv(UP, TEAM[4], YX + 0.39, YZ - 0.55, Wst - 0.95, RY(0), 'focus', t, { ov: { fl: [-0.1 + 0.25 * sw, 0.15, 0.25], fr: [0.1 - 0.25 * sw, 0.15, -0.1] } }); },
  S_('poolUnder', { focusOn: YOU }));
  fx(Ta, 'impact', () => UP(YX + 0.39, Wst - 0.75, YZ + 0.05), 0.35); UU.bubbles.emit(UL(YX + 0.39, Wst - 0.8, YZ), Ta - 0.1, { n: 12, spread: 0.2 }); }

// A7 ('nobody' - beat 4): YOU upright under the water, eyes squeezed shut, bubbles everywhere; a teammate's foot whooshes past
// her nose.
{ const t0 = WT(3, 'nobody'), Ts = WT(3, 'see');
  const YX = 0.2, YZ = -2.4, HY = -0.9;
  shot(t0, 'in', uhold(t0, { tg: UP(YX, HY - 0.12, YZ), w: 1.35, yaw: -8, elev: 3, fov: 40 }, [{ T: Ts - 0.05, f: 10, w: 1.1 }], { push: 0.0018, type: 'cu' }),
  (u, t) => { props0(); shadows(false); const sw = ease(Ts - 0.35, Ts + 0.25, t);
    swim(UP, YOU, YX, YZ, HY, RY(-6), [[0, 'pain'], [Ts + 0.4, 'worried']], t, { ov: { hl: [-0.55, 1.05, 0.35], hr: [0.55, 1.05, 0.35] } });
    inv(UP, TEAM[5], YX + 0.95 - 0.45 * sw, YZ + 0.25, HY - 0.5, RY(0), 'focus', t, { ov: { fl: [-0.06 - 0.55 * sw, 0.35, 0.3], fr: [0.06, 0.05, 0] } });
    inv(UP, TEAM[6], YX - 1.2, YZ - 1.3, HY + 0.2, RY(10), 'grin', t, { kick: 1 }); },
  S_('poolUnder', { focusOn: YOU }));
  UU.bubbles.trail(() => UL(YX, HY - 0.1, YZ + 0.15), t0, TB(4), 10, { size: 0.05, spread: 0.3 }); UU.bubbles.emit(UL(YX + 0.2, HY, YZ + 0.2), Ts, { n: 18, spread: 0.4 });
  fx(Ts + 0.05, 'steam', () => headW(YOU).add(V(0.3, 0.15, 0.1)), 0.4); }

// ================= BEAT 4: "Then comes the big lift. Your teammates launch a girl into the air, and she comes down feet first." (WEEK 6)
// the flyer's flight: on 'launch' she shoots up out of the middle of the team, peaks, and comes down toward YOU
const FX0 = V(-0.15, 0, -3.5), FYOU = V(0.75, 0, -2.7);
const Tla = WT(4, 'launch'), Tcr = WT(5, 'cracks');
const Tpk = WT(4, 'air'), Tdn = TB(5);
const flyAt = (t) => { const k = clamp((t - Tla) / (Tdn - Tla)); const ku = clamp((t - Tla) / (Tpk - Tla)), kd = clamp((t - Tpk) / (Tdn - Tpk));
  const y = t < Tpk ? 0.25 + 2.75 * (1 - (1 - ku) * (1 - ku)) : 3.0 - 2.7 * Math.pow(kd, 1.6);
  const xz = FX0.clone().lerp(FYOU, ease(0.3, 0.9, k)); return { k, p: V(xz.x, y, xz.z) }; };   // y = feet height (set-local)   // y = feet height (set-local)
const BASE = [[-0.95, -3.9], [0.6, -3.95], [-0.15, -4.6]];
const stageLift = (t, o = {}) => { const up = ease(Tla - 0.15, Tla + 0.1, t) * (1 - ease(Tla + 0.6, Tla + 1.2, t));
  BASE.forEach(([x, z], i) => swim(HP, TEAM[i + 1], x, z, 0.28 + 0.15 * up, RY(i ? -20 : 20), [[0, 'focus'], [Tla, 'grin']], t, { kick: 1, ov: { hl: [-0.2, 1.6 + 0.6 * up, 0.3], hr: [0.2, 1.6 + 0.6 * up, 0.3] } }));
  swim(HP, YOU, FYOU.x, FYOU.z, 0.3, RY(-8), o.youExpr || 'grin', t, { headX: o.headX || 0, ov: o.youOv });
  [[-2.0, -4.6], [1.9, -4.5], [2.6, -3.5]].forEach(([x, z], i) => swim(HP, TEAM[i + 4], x, z, 0.28, RY(0), 'grin', t, { ov: { hl: [-0.5, 1.8, 0.1], hr: [0.5, 1.8, 0.1] } })); };
const placeFly = (t) => { const { k, p } = flyAt(t); const air = t >= Tla;
  const P = air ? HP(p.x, p.y - 0.05, p.z) : HP(FX0.x, 0.25 + 0.15 * ease(Tla - 0.8, Tla, t) - 1.1 * (1 - ease(TB(4), TB(4) + 0.8, t)), FX0.z);
  place(FLY, P, RY(0), 'idle', air ? [[0, 'grin'], [Tla + 0.5, 'shock']] : 'focus', t, { still: true, hl: [-0.36, 2.05, 0.1], hr: [0.36, 2.05, 0.1], fl: [-0.04, 0.05, 0], fr: [0.04, 0.05, 0] });
  if (air && k < 0.45) { FLY.body.rotation.z = Math.sin(k * 14) * 0.04; FLY.root.updateMatrixWorld(true); } return k; };
// A8a (beat 4 - 'launch'): low at the waterline: the team crouches round the flyer, arms ready under her; she rises to
// stand on their hands.
{ const t0 = TB(4), Tb = WT(4, 'big');
  shot(t0, 'in', hold(t0, { tg: HP(-0.05, 0.85, -3.6), w: 3.4, yaw: 8, elev: 3, fov: 40, oy: 0 }, [{ T: Tb, f: 22, w: 2.7, tg: HP(-0.1, 1.15, -3.6) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(false); stageLift(t); placeFly(t);
    rings([TEAM[1], TEAM[2], TEAM[3], YOU, TEAM[4], TEAM[5], TEAM[6], Object.assign(HP(FX0.x, 0, FX0.z), { r: 0.3 })]); },
  S_('pool', { focusOn: FLY, crowd: (t) => 0.3 + 0.5 * ease(Tb, Tb + 1, t), xf: true }));
  fx(Tb + 0.1, 'sparkle', () => headW(FLY).add(V(0.3, 0.2, 0)), 0.6); }
// A8b ('launch' - 'and'): she rockets up into the air with a splash; the crowd gasps; the camera cranes up after her.
{ const t0 = Tla, Tair = WT(4, 'air');
  shot(t0, 'in', hold(t0, { tg: HP(-0.1, 1.45, -3.6), w: 3.2, yaw: 10, elev: 0, fov: 40, oy: 0 }, [{ at: 0.12, dur: 0.7, tg: HP(-0.1, 2.75, -3.5), w: 3.4, elev: 0 }, { at: 0.82, dur: 0.45, tg: HP(0.0, 3.3, -3.45), w: 3.4, elev: 0 }], { push: 0.001, type: 'fs' }),
  (u, t) => { props0(); shadows(false); stageLift(t); placeFly(t);
    SPL.position.copy(HP(FX0.x, 0.02, FX0.z)); SPL.userData.set(clamp((t - Tla) / 0.9), 1.5);
    rings([TEAM[1], TEAM[2], TEAM[3], YOU, TEAM[4], TEAM[5], TEAM[6]]); },
  S_('pool', { focusOn: FLY, crowd: 1, dofType: 'fs' }));
  fx(Tla + 0.05, 'dust', () => HP(FX0.x, 0.2, FX0.z), 1.0); fx(Tair, 'sparkle', () => headW(FLY).add(V(0.3, 0.2, 0)), 0.8); fx(Tair + 0.2, 'sparkle', () => headW(FLY).add(V(-0.35, 0.0, 0)), 0.7); }
// A9 ('and' - beat 5): low on YOU's face looking up, eyes wide, as the flyer drops feet first toward her.
{ const t0 = WT(4, 'and'), Tf = WT(4, 'feet');
  shot(t0, 'in', hold(t0, { tg: HP(FYOU.x - 0.15, 2.95, FYOU.z), w: 3.5, yaw: 8, elev: 0, fov: 46, oy: 0 }, [{ at: 0.15, dur: 1.0, tg: HP(FYOU.x - 0.12, 2.5, FYOU.z), w: 3.3 }, { T: Tf - 0.05, f: 12, w: 3.0, tg: HP(FYOU.x - 0.1, 2.15, FYOU.z) }], { push: 0.002, type: 'ms' }),
  (u, t) => { props0(); shadows(false); stageLift(t, { youExpr: [[0, 'grin'], [WT(4, 'comes', 2), 'shock']], headX: -0.22, youOv: { hl: [-0.3, 1.5, 0.3], hr: [0.3, 1.5, 0.3] } }); placeFly(t);
    rings([YOU, TEAM[1], TEAM[2]]); },
  S_('pool', { focusOn: YOU, crowd: 0.8, poolSun: V(0.3, 0.85, 0.4) }));
  fx(Tf + 0.1, 'sparkle', () => headW(YOU).add(V(-0.25, 0.25, 0.1)), 0.5); }

// ================= BEAT 5: "Her heel cracks you right on the head. Your ears ring, and the pool goes blurry." ==========
// A10 (beat 5 - 'Your'): under the water, close: her feet plunge in through the surface in a burst of bubbles and her heel
// cracks YOU on the head on "cracks": impact, camera kick, stars.
{ const t0 = TB(5), Tc = Tcr, Th = WT(5, 'head');
  const YX = FYOU.x, YZ = FYOU.z, HY = -1.25;
  shot(t0, 'in', uhold(t0, { tg: UP(YX, HY + 0.05, YZ), w: 1.7, yaw: 10, elev: -4, fov: 40, oy: 0 }, [{ T: Tc + 0.02, f: 6, w: 1.3 }, { T: Th, f: 10, w: 1.15, tg: UP(YX, HY, YZ) }], { push: 0.0016, type: 'cu' }),
  (u, t) => { props0(); shadows(false); const k = ease(t0 - 0.1, Tc, t), bounce = t > Tc ? Math.exp(-(t - Tc) * 4) : 0;
    swim(UP, YOU, YX, YZ, HY - 0.06 * bounce, RY(-6), [[0, 'surprised'], [Tc + 0.02, 'pain'], [Th + 0.3, 'fever']], t, { headZ: 0.3 * bounce * Math.sin((t - Tc) * 14), ov: { hl: [-0.55, 1.2, 0.3], hr: [0.55, 1.2, 0.3] } });
    // the flyer: feet first, entering from the surface; her heel stops on YOU's crown
    const fy = lerp(0.6, HY + 0.3, k) + 0.04 * bounce;
    place(FLY, UP(YX + 0.1, fy - 0.03, YZ - 0.2), RY(90), 'idle', 'shock', t, { still: true, hl: [-0.36, 2.05, 0.1], hr: [0.36, 2.05, 0.1] }); PL.legPose(FLY, [-0.05, 0.05, 0.05], [0.05, 0.05, 0.05]); },
  S_('poolUnder', { focusOn: YOU, xf: true }));
  kick([[Tc + 0.02, 1.4]]);
  fx(Tc + 0.01, 'impact', () => headW(YOU).add(V(0.05, 0.28, 0.12)), 0.9); fx(Tc + 0.1, 'sparkle', () => headW(YOU).add(V(0.3, 0.3, 0.1)), 0.6); fx(Tc + 0.2, 'sparkle', () => headW(YOU).add(V(-0.3, 0.25, 0.1)), 0.6); fx(Th + 0.1, 'sparkle', () => headW(YOU).add(V(0.0, 0.4, 0.1)), 0.5);
  UU.bubbles.emit(UL(YX + 0.1, -0.1, YZ - 0.2), t0 - 0.05, { n: 30, spread: 0.35, rise: 0.6, size: 0.08 }); UU.bubbles.emit(UL(YX, HY + 0.25, YZ), Tc, { n: 24, spread: 0.35, rise: 1.3, size: 0.07 }); }
// A11 ('Your' - beat 6): YOU bobs at the surface dazed, stars circling her head, ears ringing; on "blurry" the pool behind
// her melts into blur and the frame sways.
{ const t0 = WT(5, 'Your'), Tr = WT(5, 'ring'), Tb = WT(5, 'blurry');
  shot(t0, 'in', hold(t0, { tg: HP(FYOU.x, 0.38, FYOU.z), w: 1.5, yaw: 12, elev: 2, fov: 40 }, [{ T: Tr, f: 10, w: 1.25 }, { T: Tb, dur: 0.6, w: 1.1, roll: 6 }], { push: 0.0014, type: 'cu' }),
  (u, t) => { props0(); shadows(false);
    swim(HP, YOU, FYOU.x, FYOU.z, 0.32 + Math.sin(t * 2.2) * 0.03, RY(-8), [[0, 'fever'], [Tb, 'sleepy']], t, { headZ: Math.sin(t * 3.1) * 0.14, tilt: Math.sin(t * 2.3) * 0.05 });
    [[-0.6, -4.3], [1.6, -4.6], [-1.6, -3.8]].forEach(([x, z], i) => swim(HP, TEAM[i + 1], x, z, 0.3, RY(0), 'worried', t));
    rings([YOU, TEAM[1], TEAM[2], TEAM[3]]); },
  S_('pool', { focusOn: YOU, crowd: 0.1, dofSeq: [[0, 'cu'], [Tb - 0.1, 'daze1'], [Tb + 0.15, 'daze2']] }));
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; fx(t0 + 0.1 + i * 0.35, 'sparkle', () => { const s = (X.WORDS, 0); void s; return headW(YOU).add(V(Math.cos(a + i) * 0.34, 0.3 + Math.sin(a) * 0.05, Math.sin(a + i) * 0.2)); }, 0.55); }
  fx(Tr, 'glow', () => headW(YOU).add(V(0.33, 0.0, 0.05)), 0.5); fx(Tr + 0.08, 'glow', () => headW(YOU).add(V(-0.33, 0.0, 0.05)), 0.5); }

// ================= BEAT 6: "But the judges are watching, so you keep smiling until the music stops." =================
// A12 (beat 6 - 'so'): the judges' table: three judges lean forward, score cards ready, peering at the pool.
{ const t0 = TB(6), Tj = WT(6, 'judges'), Tw = WT(6, 'watching');
  const SE = HU.marks.judgeSeats.map(p => wp(HALL, p));
  shot(t0, 'in', hold(t0, { tg: HP(6.0, 1.3, 3.85), w: 3.0, yaw: 194, elev: 1, fov: 40 }, [{ T: Tw - 0.05, f: 14, w: 2.4, tg: HP(6.15, 1.35, 3.85) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(true); const lean = ease(Tj - 0.2, Tw, t);
    JUDGES.forEach((j, i) => { place(j, SE[i], RY(180), 'sit', [[0, 'neutral'], [Tw, ['sceptical', 'focus', 'sceptical'][i]]], t, { seat: 0.47, hr: [0.3, 0.95 + 0.45 * (i === 1 ? lean : 0), 0.42], hl: [-0.2, 0.9, 0.36] });
      j.body.rotation.x += 0.22 * lean; j.head.rotation.x += 0.08 * lean; j.root.updateMatrixWorld(true); CARDS[i].visible = true; aim(CARDS[i], UPV); }); },
  S_('pool', { focusOn: JUDGES[1], crowd: 0.2, xf: true, poolSun: V(-0.35, 0.8, -0.5) }));
  fx(Tw + 0.05, 'sparkle', () => headW(JUDGES[0]).add(V(0.12, 0.05, 0.2)), 0.35); fx(Tw + 0.15, 'sparkle', () => headW(JUDGES[2]).add(V(-0.12, 0.05, 0.2)), 0.35); }
// A13 ('so' - beat 7): YOU bursts up through the surface with a huge fixed smile and jazz hands, wobbling; the team behind
// strikes the final pose on "music stops" and freezes; the crowd claps.
{ const t0 = WT(6, 'so'), Ts = WT(6, 'smiling'), Tst = WT(6, 'stops');
  shot(t0, 'in', hold(t0, { tg: HP(0.55, 0.8, -2.7), w: 2.7, yaw: 6, elev: 2, fov: 40, oy: 0 }, [{ T: Ts, f: 10, w: 2.0, tg: HP(0.6, 0.85, -2.6) }, { T: Tst, f: 16, w: 3.4, tg: HP(0.3, 0.9, -3.0) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(false); const up = ease(t0, t0 + 0.35, t), fr = t >= Tst, jz = fr ? 0 : Math.sin(t * 16) * 0.05, wob = fr ? 0 : Math.sin(t * 7) * 0.08;
    swim(HP, YOU, 0.6, -2.6, lerp(-0.4, 0.55, up), RY(-6), [[0, 'grin'], [Tst + 0.4, 'fever']], t, { still: true, tilt: wob, headZ: wob * 0.6, ov: { hl: [-0.55 - jz, 1.55 + jz, 0.25], hr: [0.55 + jz, 1.55 - jz, 0.25] } });
    [[-1.0, -3.6], [-0.15, -3.9], [1.4, -3.7], [2.2, -3.4], [-1.9, -3.4]].forEach(([x, z], i) => { const pose = fr ? (i % 2 ? { hl: [-0.2, 2.05, 0.1], hr: [0.2, 2.05, 0.1] } : { hl: [-0.6, 1.7, 0.1], hr: [0.6, 1.7, 0.1] }) : { hl: [-0.5, 1.4 + Math.sin(t * 8 + i) * 0.2, 0.2], hr: [0.5, 1.4 - Math.sin(t * 8 + i) * 0.2, 0.2] };
      swim(HP, TEAM[i + 1], x, z, 0.4, RY(0), 'grin', t, { still: true, ov: pose }); });
    rings([YOU, TEAM[1], TEAM[2], TEAM[3], TEAM[4], TEAM[5]]); },
  S_('pool', { focusOn: YOU, crowd: (t) => (t >= WT(6, 'stops') ? 1 : 0.4) }));
  fx(t0 + 0.1, 'dust', () => HP(0.6, 0.1, -2.5), 0.8); fx(Ts, 'sparkle', () => YOU.handWorld('l').add(V(0, 0.1, 0)), 0.6); fx(Ts + 0.1, 'sparkle', () => YOU.handWorld('r').add(V(0, 0.1, 0)), 0.6);
  fx(Tst + 0.03, 'sparkle', () => headW(YOU).add(V(0.3, 0.3, 0)), 0.7); fx(Tst + 0.12, 'sparkle', () => headW(TEAM[2]).add(V(0.2, 0.4, 0)), 0.6); fx(Tst + 0.2, 'sparkle', () => headW(TEAM[4]).add(V(-0.2, 0.4, 0)), 0.6); }

// ================= BEAT 7: "The team doctor checks your eyes. Concussion." =================
// A14a (beat 7 - 'Concussion'): poolside, YOU wrapped in a towel on the bench; the doctor leans in and shines a penlight in
// her eyes.
const BSEAT = deckP(-3.7, 2.38), DOCP = deckP(-2.95, 1.95);
{ const t0 = TB(7), Tc = WT(7, 'checks'), Te = WT(7, 'eyes');
  shot(t0, 'in', hold(t0, { tg: HP(-3.35, 1.3, 2.2), w: 2.2, yaw: 194, elev: 5, fov: 40 }, [{ T: Te - 0.05, f: 14, w: 1.6, tg: HP(-3.5, 1.4, 2.3) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(true); TOWEL.visible = true;
    place(YOU, BSEAT, RY(180), 'sit', [[0, 'fever'], [Tc, 'sleepy']], t, { seat: 0.48, still: true, hl: [-0.12, 1.0, 0.36], hr: [0.12, 1.0, 0.36] }); YOU.head.rotation.z += Math.sin(t * 2.4) * 0.06;
    const eye = headW(YOU).add(V(0.05, 0.0, -0.24));
    const dp = (o) => { place(DOC, DOCP, RY(225), 'idle', [[0, 'focus'], [Te, 'worried']], t, { still: true, hr: [0.2, 1.05, 0.3], ...o }); DOC.body.rotation.x += 0.12; DOC.root.updateMatrixWorld(true); };
    reach(DOC, 'l', eye.clone().add(V(0.3, -0.07, -0.2)), dp); PEN.visible = true; aim(PEN, eye.clone().sub(DOC.handWorld('l'))); },
  S_('pool', { focusOn: YOU, crowd: 0.05, xf: true, poolSun: V(0.3, 0.8, -0.5) }));
  fx(Tc, 'glow', () => PEN.localToWorld(PEN.userData.tip.clone()), 0.35); fx(Tc + 0.55, 'glow', () => PEN.localToWorld(PEN.userData.tip.clone()), 0.35); fx(Te, 'sparkle', () => headW(YOU).add(V(0.1, 0.02, -0.26)), 0.35); }
// A14b ('Concussion' - beat 8): closer: the doctor shakes her head; YOU, dizzy, gives a wobbly thumbs-up and a grin.
{ const t0 = WT(7, 'Concussion');
  shot(t0, 'in', hold(t0, { tg: HP(-3.35, 1.4, 2.2), w: 1.75, yaw: 168, elev: 4, fov: 40 }, [{ T: t0 + 0.5, f: 14, w: 1.45, tg: HP(-3.5, 1.42, 2.3) }], { push: 0.0016, type: 'ms' }),
  (u, t) => { props0(); shadows(true); TOWEL.visible = true;
    place(YOU, BSEAT, RY(180), 'sit', [[0, 'fever'], [t0 + 0.45, 'grin']], t, { seat: 0.48, still: true, hl: [-0.12, 1.0, 0.36], hr: [0.3, 1.45 + Math.sin(t * 6) * 0.03, 0.4] }); YOU.head.rotation.z += Math.sin(t * 2.4) * 0.08;
    place(DOC, DOCP, RY(215), 'shake', [[0, 'sad']], t, { hl: [-0.12, 1.05, 0.32], hr: [0.12, 1.05, 0.32] }); },
  S_('pool', { focusOn: YOU, crowd: 0.05, poolSun: V(0.3, 0.8, -0.5) }));
  for (let i = 0; i < 4; i++) { const a = i * 1.7; fx(t0 + 0.2 + i * 0.3, 'sparkle', () => headW(YOU).add(V(Math.cos(a) * 0.32, 0.3, Math.sin(a) * 0.15)), 0.5); } fx(t0 + 0.5, 'sparkle', () => YOU.handWorld('r').add(V(0, 0.1, 0.05)), 0.5); }
}
