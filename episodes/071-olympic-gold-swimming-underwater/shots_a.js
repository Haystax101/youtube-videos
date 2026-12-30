// Ep 071 shots, beats 0-5 (0 to TB(6)). Owner: agent A. build(X) pushes this part's shots with X.shot() in time order; every event
// is keyed to words (WT / TB, with fractional fallbacks) and every pose, camera and water value is a pure function of t. Every act
// starts with reset() (talk, rotations, legs, shadows, props), so frames do not depend on render order. Every hold has a linear
// camera move (track with the swimmers, a straight truck or a constant-speed arc) AND people or props moving.
// [0] A0a FRAME 1 underwater: Suzuki dolphin-kicking toward the lens on his back, bubbles, rays, backstrokers on the surface above
//     ("UNDERWATER" label); A0b ('by') side track, the race bar fills to HALF on 'half'; A0c ('And') a straight truck across to
//     Berkoff in the next lane, grinning on 'beat'; A0d ('doing') from behind and above: both kicking in step.
// [1] A1a (crossfade) the hall: a backstroker windmilling on the surface (tracked from his feet); A1b ('along') the ON TOP arrow pops
//     on 'top'; A1c ("That's") an official on the deck nods and points at the water as a swimmer passes.
// [2] (1980s) A2a two swimmers at the wall see a kicker pass under them, heads turn on 'noticed'; A2b ('something') close: sceptical on
//     'strange', he points down; A2c ('Kicking', crossfade) the tank diagram: surface swimmer vs underwater kicker; A2d ('faster') the
//     kicker pulls ahead, speed arrows.
// [3] A3a (crossfade) Berkoff in the backstroke start at the wall, grinning, pushes off on 'dolphin'; A3b ('kick') underwater, the
//     glide and kick; A3c ('for') from the stands: his shadow under the surface down the lane, the others on top; A3d ('People') the
//     crowd unrolls the BERKOFF BLASTOFF banner on 'Berkoff', cheering on 'Blastoff'.
// [4] (1988) A4a wide: the hall, the heat racing; A4b ('he') Berkoff at the wall, the board fills 54.51 WR on 'record', he punches
//     the air, the crowd jumps; A4c ('Get') the furious coach on deck: "Get back on top of the water!" (mouth from mouth.json).
// [5] A5a (crossfade) dawn, the empty pool: Suzuki alone at the wall, snaps his goggles on 'Daichi'; A5b ('had') underwater at dawn,
//     kicking; A5c ('for') his coach clicks the stopwatch on 'years'.
// Registered on X.P071 for shots_b.js: { SE (module), sets { HALL, UNDER, TANK }, names { hall: 'hall88', under: 'under88', tank:
//   'tank88' }, cast { SUZ, BERK, SW [5], COACH, JCO, OFF, all }, props { WATCH, WATCH2, ARROW, SPL [4] }, helpers { reset, hw, uw, tw,
//   arcC, dolly, camT, wt, O, splashAt }, T (beat start times) }
import * as SE from '../../prototypes/ricks-look/seoul1988.js';
import * as PL from '../../prototypes/ricks-look/pool.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PA = (X.P071 = X.P071 || {}); PA.SE = SE;
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// arcC (057): the eye circles the look point L by dAz radians over [ta, tb] (linear in t), pushing in by `push`
const arcC = (W, t, ta, tb, L, P, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = P[0] - L[0], rz = P[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (P[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 38 }; };
// a straight dolly: eye and look slide linearly from (pa, la) to (pb, lb) across [ta, tb]
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 38) => { const k = lin(ta, tb, t); return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const hand = (c, s) => c.handWorld(s, V(0, 0, 0)), headW = (c, dy = 0) => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, dy, 0));

// ---------------------------------------------------------------- sets
const HALL = X.SETS.hall88 || X.addSet('hall88', await SE.hall(THREE));
const UNDER = X.SETS.under88 || X.addSet('under88', await SE.under(THREE));
const TANK = X.SETS.tank88 || X.addSet('tank88', await SE.tank(THREE));
UNDER.userData.bg = new THREE.Color('#0a3a70'); TANK.userData.bg = new THREE.Color('#0e1838');
const hw = (x, y, z) => wp(HALL, V(x, y, z)), uw = (x, y, z) => wp(UNDER, V(x, y, z)), tw = (x, y, z) => wp(TANK, V(x, y, z));
const HU = HALL.userData, UU = UNDER.userData, TU = TANK.userData, BUB = UU.bubbles, LZ = SE.laneZ, DY = SE.DECK_Y;
PA.sets = { HALL, UNDER, TANK }; PA.names = { hall: 'hall88', under: 'under88', tank: 'tank88' };

// ---------------------------------------------------------------- cast
const mk = (spec, kind, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); SE.dress(THREE, c, kind); c.qaName = name; return c; };
const SUZ = mk(SE.suzukiSpec(), 'swim', 'suzuki'), BERK = mk(SE.berkoffSpec(), 'swim', 'berkoff');
const SW = [0, 1, 2, 3, 4].map(i => mk(SE.swimmerSpec(i), 'swim', 'swimmer' + i));
const COACH = mk(SE.coachSpec({ hatC: '#3a4a3a', costume: { base: '#4a5a48', collar: '#ffffff', buttons: '#f4c21e', trousers: '#4a5a48', seed: 7120 }, sleeve: '#4a5a48', legC: '#4a5a48' }), 'coach', 'coach');
const JCO = mk(SE.jcoachSpec(), 'coach', 'jcoach'), OFF = mk(SE.officialSpec(0), 'official', 'official');
const ALL = [SUZ, BERK, ...SW, COACH, JCO, OFF];
PA.cast = { SUZ, BERK, SW, COACH, JCO, OFF, all: ALL };

// ---------------------------------------------------------------- props
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const WATCH = P_(COACH.stopwatch), WATCH2 = P_(JCO.stopwatch), ARROW = P_(SE.arrowSign(THREE, 'ON TOP')), SPL = [0, 1, 2, 3, 4, 5].map(i => P_(PL.splash(THREE, { seed: 3 + i })));
const MYPROPS = [WATCH, WATCH2, ARROW, ...SPL];
PA.props = { WATCH, WATCH2, ARROW, SPL };

// every act starts from a clean cast: no talk, no leftover rotations, legs and shadows back, props at rest
const reset = () => { for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.head.rotation.set(0, 0, 0); PL.hideShadows(c, false); if (c.pool && c.pool.legs) PL.legPose(c, null); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); } };
const shot = (t0, env, camf, act, opts) => shot0(t0, env, camf, (u, t) => { reset(); return act(u, t); }, opts);
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const pose = (c, p, ry, ps, ex, t, o = {}) => { X.place(c, p, ry, ps, E(ex), t, { still: true, ...o }); const adj = () => { c.body.rotation.x += o.lean || 0; c.body.rotation.z += o.roll || 0; c.body.position.y += o.dy || 0; c.head.rotation.z += o.tilt || 0; c.head.rotation.x += o.nod || 0; c.root.updateMatrixWorld(true); };
  adj(); if (o.L || o.R) { const q = { still: true, ...o }; if (o.L) q.hl = SE.inv(c, o.L); if (o.R) q.hr = SE.inv(c, o.R); c.pose(ps, t, q); adj(); } return c; };
// a splash on the water at world point w, k = seconds since it began (0.55 s long)
const splashAt = (i, w, u, size = 0.7) => { const s = SPL[i]; if (u < 0 || u > 0.55) return; put(s, V(w.x, wp(HALL, V(0, 0, 0)).y + 0.01, w.z)); s.userData.set(u / 0.55, size); };
// backstroke in the hall with its splashes and foam: returns the foam rings for this swimmer (set-local)
const BACK_W = 0.75 * 2 * PI;
const backAt = (c, hipW, dir, t, o = {}, si = -1) => { SE.backstroke(X, c, hipW, dir, t, o); const a = t * BACK_W + (o.ph || 0), H = c.head.getWorldPosition(V(0, 0, 0)), L = HALL.worldToLocal(H.clone());
  if (si >= 0) for (const [j, q] of [[0, a], [1, a + PI]]) { const ph = ((q % (2 * PI)) + 2 * PI) % (2 * PI), u = ph / BACK_W; const hp = hand(c, j ? 'r' : 'l'); splashAt(si + j, hp, u, 0.55); }
  return [[L.x, L.z, 0.3, 0.9], [L.x - 0.6 * Math.sign(dir.x || 1), L.z, 0.4, 0.5]]; };

// ---------------------------------------------------------------- the race bar on the overlay (hook): fills to just short of HALF
let OVL = null;
const T_HALF = wt(0, 'half', 0.48), T_NEARLY = wt(0, 'nearly', 0.43), A0B = wt(0, 'by', 0.26) - 0.04, A0C = wt(0, 'And', 0.62) - 0.2;
const raceBar = (x, t) => { const a = A0B + 0.5, z = A0C; if (t < a || t >= z) return; const k = clamp((t - a) / 0.2) * clamp((z - t) / 0.15), y0 = 470, W0 = 820, x0 = (1080 - W0) / 2, h = 70;
  const fill = 0.47 * ease(T_NEARLY - 0.1, T_HALF + 0.12, t); x.save(); x.globalAlpha = k; x.translate(540, y0 + h / 2); x.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); x.translate(-540, -(y0 + h / 2));
  x.lineJoin = 'round'; x.fillStyle = '#f6f2e8'; x.strokeStyle = '#17121c'; x.lineWidth = 12; x.beginPath(); x.roundRect(x0, y0, W0, h, 34); x.fill(); x.stroke();
  x.fillStyle = '#2a8ae0'; x.beginPath(); x.roundRect(x0 + 8, y0 + 8, Math.max(1, (W0 - 16) * fill), h - 16, 26); x.fill();
  x.strokeStyle = '#ff3b30'; x.lineWidth = 10; x.beginPath(); x.moveTo(x0 + W0 / 2, y0 - 26); x.lineTo(x0 + W0 / 2, y0 + h + 26); x.stroke();
  x.font = '800 54px Poppins'; x.textAlign = 'center'; x.lineWidth = 12; x.strokeStyle = '#17121c'; x.fillStyle = '#ffffff'; x.strokeText('HALF', x0 + W0 / 2, y0 + h + 82); x.fillText('HALF', x0 + W0 / 2, y0 + h + 82);
  x.textAlign = 'left'; x.font = '800 40px Poppins'; x.strokeText('UNDER', x0 + 26, y0 - 34); x.fillStyle = '#9ad8ff'; x.fillText('UNDER', x0 + 26, y0 - 34); x.restore(); };
OVL = (x, t) => raceBar(x, t); { const prev = X.ovl; X.ovl = (x, t) => { if (prev) prev(x, t); OVL(x, t); }; }

// ================================================================ [0] the hook: underwater
const KV = 2.0;   // dolphin-kick speed m/s
const sx = (t) => -12 + KV * t;   // Suzuki's hip x in the hook (lane 3), Berkoff level with him (lane 4)
{ const zS = LZ(3), zB = LZ(4), yS = -0.95, dir = V(1, 0, 0);
  BUB.trail((b) => V(sx(b) - 0.95, yS - 0.05, zS), 0, TB(1), 10, { size: 0.05, rise: 1.0, life: 1.0, spread: 0.12 });
  BUB.trail((b) => V(sx(b) - 0.95, yS - 0.05, zB), A0C - 0.6, TB(1), 10, { size: 0.05, rise: 1.0, life: 1.0, spread: 0.12 });
  BUB.trail((b) => V(sx(b) + 0.45, yS + 0.2, zS), 0, TB(1), 4, { size: 0.035, rise: 1.4, life: 0.7, spread: 0.06 });
  // backstrokers on the surface in lanes 5 and 6 (bubbles where their arms go in)
  const top = (t, k) => [V(-13.5 + 1.5 * t + 1.2 * k, -0.1, LZ(5 + k)), k];
  for (const k of [0, 1]) BUB.trail((b) => { const [p] = top(b, k); return V(p.x + 0.95, -0.25, p.z + (Math.floor(b * 1.5) % 2 ? 0.3 : -0.3)); }, 0, TB(1), 9, { size: 0.06, rise: 0.8, life: 0.6, spread: 0.35 });
  const surfaceSwimmers = (t) => { for (const k of [0, 1]) { const [p] = top(t, k); SE.backstroke(X, SW[1 + k], wp(UNDER, p), dir, t, { rollK: 0, ph: k * 1.7, lie: 1.42, expr: 'focus' }); } };
  // A0a: from ahead and to the side, the camera drifts back with him; he gains a little
  shot(0, 'under', camT(0, (t) => ({ p: uw(-9.0 + 1.85 * t, -0.5, zS + 3.3), l: uw(sx(t) + 0.55, -0.85, zS), fov: 44, roll: 0.22 })), (u, t) => {
    SE.kick(X, SUZ, uw(sx(t), yS, zS), dir, t, { expr: [[-9, 'focus'], [wt(0, 'gold', 0.2) - 0.1, 'smug']], arms: 1, chin: -0.35, rollK: 0.95, rollLim: 1.35, pitch: -0.18 }); surfaceSwimmers(t); }, O({ place: 'under88', half: 5, dofType: 'ms', focusOn: SUZ }));
  // A0b: alongside, a little below, the lane line on the floor and the surface above; the bar fills on 'half'
  shot(A0B, 'under', camT(A0B, (t) => ({ p: uw(sx(t) + 0.35 - 0.12 * (t - A0B), -1.2, zS + 3.6), l: uw(sx(t) + 0.45, -0.8, zS), fov: 44 })), (u, t) => {
    SE.kick(X, SUZ, uw(sx(t), yS, zS), dir, t, { expr: [[-9, 'smug'], [T_HALF, 'grin']], arms: 1, chin: 0.0, rollK: 0.9, pitch: -0.05 }); surfaceSwimmers(t); }, O({ place: 'under88', half: 5, focusOn: SUZ }));
  // A0c: a straight truck across the lanes, from Suzuki to Berkoff, both moving with the camera
  const ac = A0C, ad = wt(0, 'doing', 0.78) - 0.12, beat = wt(0, 'beat', 0.69);
  shot(ac, 'under', camT(ac, (t) => { const k = lin(ac, ad, t); return { p: uw(sx(t) + 1.8, -0.62, lerp(zS + 2.2, zB + 2.2, k)), l: uw(sx(t) + 0.35, -0.82, lerp(zS, zB, k)), fov: 40 }; }), (u, t) => {
    SE.kick(X, SUZ, uw(sx(t), yS, zS), dir, t, { expr: 'smug', arms: 1, chin: -0.3, rollK: 0.95, rollLim: 1.35, pitch: -0.15 });
    SE.kick(X, BERK, uw(sx(t) - 0.25, yS - 0.05, zB), dir, t, { expr: [[-9, 'focus'], [beat - 0.08, 'grin']], arms: 1, chin: -0.3, rollK: 0.95, rollLim: 1.35, pitch: -0.15, ph: 0.6 }); surfaceSwimmers(t); }, O({ place: 'under88', half: 5, focusOn: BERK }));
  // A0d: from behind and just under the surface, both kick in step (same phase), pulling away from the lens
  const zm = (zS + zB) / 2;
  shot(ad, 'under', camT(ad, (t) => ({ p: uw(sx(t) + 0.45 - 0.6 * (t - ad), -0.18, zS + 4.4 - 0.45 * (t - ad)), l: uw(sx(t) + 0.95 - 0.1 * (t - ad), -1.05, zm - 0.4), fov: 48 })), (u, t) => {
    SE.kick(X, SUZ, uw(sx(t), yS, zS), dir, t, { expr: [[-9, 'smug'], [wt(0, 'same', 0.9), 'grin']], arms: 1, chin: 0.0, rollK: 0.95, rollLim: 1.35 });
    SE.kick(X, BERK, uw(sx(t) + 0.1, yS, zB), dir, t, { expr: 'grin', arms: 1, chin: 0.0, rollK: 0.95, rollLim: 1.35 }); surfaceSwimmers(t); }, O({ place: 'under88', half: 5, focusOn: SUZ }));
}

// ================================================================ [1] backstroke: on top of the water
{ const a = TB(1) - 0.05, b = wt(1, 'along', 0.42) - 0.08, c = wt(1, "That's", 0.75) - 0.1, z5 = LZ(5), dir = V(1, 0, 0), top = wt(1, 'top', 0.53);
  const bx = (t) => -10 + 1.45 * (t - a);
  const lanes = (t, skip = []) => { const R = []; [[SW[1], 4, 1.1, 0.9], [SW[2], 6, -0.9, 2.1]].forEach(([c_, ln, dx, ph], i) => { const p = hw(bx(t) + dx, -0.12, LZ(ln)); R.push(...backAt(c_, p, dir, t, { ph, rollK: 0.2 }, -1)); }); return R; };
  shot(a, 'hall', camT(a, (t) => ({ p: hw(bx(t) - 2.55 - 0.12 * (t - a), 1.05, lerp(z5 + 1.0, z5 + 0.45, lin(a, b, t))), l: hw(bx(t) + 0.45, 0.05, z5), fov: 40 })), (u, t) => {
    const R = backAt(SW[0], hw(bx(t), -0.12, z5), dir, t, { expr: [[-9, 'focus'], [wt(1, 'back', 0.4), 'happy']], ph: 0.4, rollK: 0.35 }, 0); R.push(...lanes(t)); HU.rings(R); }, O({ place: 'hall88', half: 6, xf: true, focusOn: SW[0], crowd: 0.3 }));
  shot(b, 'hall', camT(b, (t) => ({ p: hw(bx(t) - 1.7, 3.3, z5 + 4.4 - 0.5 * (t - b)), l: hw(bx(t) + 0.3, 0.35, z5), fov: 38 })), (u, t) => {
    const R = backAt(SW[0], hw(bx(t), -0.12, z5), dir, t, { expr: 'happy', ph: 0.4, rollK: 0.35 }, 0); R.push(...lanes(t)); HU.rings(R);
    const k = pop(top - 0.05, t), q = hw(bx(t) + 0.75, 0.62 + 0.05 * Math.sin(t * 5), z5); if (k > 0.01) { put(ARROW, q, null, k * 0.62); ARROW.lookAt(X.cam.position); } }, O({ place: 'hall88', half: 7, focusOn: SW[0], crowd: 0.3 }));
  fx(top + 0.02, 'sparkle', () => hw(bx(top) + 0.3, 1.3, z5), 0.7);
  // the official on the near deck nods; a swimmer passes in lane 1
  const op = hw(-3, DY, 0.85), wh = wt(1, 'whole', 0.5);
  shot(c, 'hall', camT(c, (t) => arcC(hw, t, c - 0.1, TB(2) + 0.1, [-3.1, 1.45, 0.6], [-4.1, 1.6, -3.3], 0.42, 0.12, { fov: 38 })), (u, t) => {
    const pt = ease(wh - 0.15, wh + 0.1, t); pose(OFF, op, PI + 0.25, 'idle', [[-9, 'kind'], [wh, 'smug']], t, { hl: [-0.12, 1.12, 0.38], hr: pt > 0.5 ? null : [0.14, 1.1, 0.4], R: pt > 0.5 ? hw(-2.75, 0.75, -0.2 + 0.03 * Math.sin(t * 6)) : null, nod: 0.09 * Math.sin(t * 8) * (1 - pt), tilt: 0.05 * Math.sin(t * 3), dy: 0.01 * Math.sin(t * 5) });
    const R = backAt(SW[3], hw(-5.2 + 1.5 * (t - c), -0.12, LZ(1)), dir, t, { ph: 1.1, rollK: 0.3 }, 2); HU.rings(R); }, O({ place: 'hall88', half: 5, focusOn: OFF, crowd: 0.25 }));
}

// ================================================================ [2] 1980s: something strange; the tank diagram
{ const a = TB(2) - 0.05, b = wt(2, 'something', 0.4) - 0.1, c = wt(2, 'Kicking', 0.55) - 0.1, d = wt(2, 'faster', 0.7) - 0.05, nt = wt(2, 'noticed', 0.3), st = wt(2, 'strange', 0.42);
  const p1 = hw(-24.45, 0, -3.1), p2 = hw(-24.45, 0, -4.35), gx = (t) => -24.2 + 2.2 * (t - (a + 0.25));
  const gutter = (z) => hw(-25.03, DY + 0.12, z);
  const kicker = (t) => { const x = gx(t); if (x < -24.2 || x > 5) return []; HU.ghost(0, x, LZ(3) + 0.6, 0, 0.85 * clamp((x + 24.2) / 0.6)); return [[x - 0.5, LZ(3) + 0.6, 0.22, 0.55], [x - 1.4, LZ(3) + 0.6, 0.3, 0.35]]; };
  shot(a, 'hall', camT(a, (t) => arcC(hw, t, a - 0.1, b + 0.1, [-24.3, 0.32, -3.72], [-20.5, 0.85, -3.72], -0.6, 0.22, { fov: 44 })), (u, t) => {
    const look = ease(nt - 0.35, nt, t), ex1 = [[-9, 'happy'], [nt, 'surprised']], ex2 = [[-9, 'kind'], [nt + 0.05, 'shock']];
    SE.tread(X, SW[1], p1, PI / 2 - 0.25 * look, t, { expr: ex1, L: gutter(-2.75), R: gutter(-3.45), lean: -0.06, nod: 0.12 * look, tilt: 0.05 * Math.sin(t * 4) });
    SE.tread(X, SW[2], p2, PI / 2 - 0.45 * look, t, { expr: ex2, L: look > 0.5 ? null : gutter(-4.0), R: look > 0.5 ? null : gutter(-4.7), hl: [-0.42, 1.25 + 0.1 * look, 0.25], hr: [0.42, 1.25, 0.2], nod: 0.18 * look, tilt: -0.06 * Math.sin(t * 3.5), ph: 1 });
    HU.rings([[-24.45, -3.1, 0.34, 0.8], [-24.45, -4.35, 0.34, 0.8], ...kicker(t)]); }, O({ place: 'hall88', half: 5, xf: true, focusOn: SW[1], crowd: 0.1 }));
  fx(nt + 0.05, 'sparkle', () => hw(-24.3, 1.6, -3.6), 0.5);
  shot(b, 'hall', camT(b, (t) => dolly(hw, t, b, c, [-21.75, 0.66, -2.55], [-22.15, 0.62, -2.8], [-24.4, 0.28, -3.15], [-24.4, 0.27, -3.15], 36)), (u, t) => {
    const pt = ease(st - 0.1, st + 0.15, t);
    SE.tread(X, SW[1], p1, PI / 2 - 0.3, t, { expr: [[-9, 'surprised'], [st - 0.05, 'sceptical']], L: gutter(-2.75), R: pt > 0.5 ? hw(-23.7, 0.25 + 0.03 * Math.sin(t * 7), -2.6) : gutter(-3.45), nod: 0.1, tilt: 0.07 * Math.sin(t * 4) });
    HU.rings([[-24.45, -3.1, 0.34, 0.8], ...kicker(t)]); }, O({ place: 'hall88', half: 4, focusOn: SW[1], crowd: 0.1 }));
  // the tank: SW[3] on top pushing his own waves, SW[4] kicking under calm water; the kicker pulls ahead from 'faster'
  const T0 = c, YT = SE.TANK_Y - 0.1, xa = (t) => -5.6 + 0.9 * (t - T0), xb = (t) => -5.6 + 0.9 * (t - T0) + 0.85 * Math.max(0, t - d) ** 1.25 * 1.1;
  const tankAct = (t, arrows) => { TU.waves(xa(t), 1, t); const dirX = V(1, 0, 0);
    SE.backstroke(X, SW[3], tw(xa(t), YT - 0.02 + 0.03 * Math.sin(t * 4), -0.05), dirX, t, { expr: [[-9, 'focus'], [d + 0.3, 'worried']], ph: 0.2, rollK: 0.75, lie: 1.3 });
    SE.kick(X, SW[4], tw(xb(t), 1.15, 0.0), dirX, t, { expr: [[-9, 'focus'], [d + 0.2, 'grin']], arms: 1, chin: 0.1, rollK: 0.9 });
    if (arrows) TU.arrows(0, ease(d, d + 0.3, t), 0, xb(t) - 0.25, 0.68, 0.85); };
  shot(c, 'tank', camT(c, (t) => ({ p: tw(xa(t) + 0.3 + 0.25 * (t - c), 2.0, 7.4), l: tw(xa(t) + 0.55, 1.65, 0), fov: 36 })), (u, t) => tankAct(t, false), O({ place: 'tank88', half: 6, xf: true, focusOn: SW[4] }));
  shot(d, 'tank', camT(d, (t) => { const x = xb(t); return { p: tw(x + 0.4, 1.75, 5.6), l: tw(x + 0.95, 1.5, 0), fov: 38 }; }), (u, t) => tankAct(t, true), O({ place: 'tank88', half: 6, focusOn: SW[4] }));
}

// ================================================================ [3] the Berkoff Blastoff
{ const a = TB(3) - 0.05, push = wt(3, 'dolphin', 0.32) - 0.2, b = push + 0.16, c = wt(3, 'for', 0.52) - 0.1, d = wt(3, 'People', 0.69) - 0.05, bb = wt(3, 'Berkoff', 0.72, 2), bl = wt(3, 'Blastoff', 0.82);
  const zB = LZ(4), hip0 = hw(-24.45, -0.3, zB), grip = (i, sd) => wp(HALL, HU.grip(i, sd)), pk = (t) => clamp((t - push) / 0.4);
  const wall = (c_, ln, t, o = {}) => SE.wallStart(X, c_, hw(-24.45, -0.3, LZ(ln)), t, { L: grip(ln, 1), R: grip(ln, -1), ...o });
  shot(a, 'hall', camT(a, (t) => dolly(hw, t, a, b, [-26.25, 2.0, zB + 1.6], [-25.6, 1.6, zB + 1.0], [-24.3, -0.05, zB - 0.05], [-24.25, -0.15, zB - 0.05], 40)), (u, t) => {
    wall(BERK, 4, t, { push: pk(t), expr: [[-9, 'smug'], [wt(3, 'Berkoff', 0.3) - 0.1, 'grin'], [push, 'focus']], chin: -0.45 });
    wall(SW[1], 3, t, { push: clamp((t - push - 0.05) / 0.4), expr: 'focus', chin: -0.3 }); wall(SW[2], 5, t, { push: clamp((t - push - 0.08) / 0.4), expr: 'focus', chin: -0.3 });
    HU.rings([[-24.4, zB, 0.4, 0.9], [-24.4, LZ(3), 0.4, 0.7], [-24.4, LZ(5), 0.4, 0.7]]);
    const s = t - push - 0.2; splashAt(0, hw(-23.6, 0, zB), s, 1.0); splashAt(1, hw(-23.6, 0, LZ(3)), s - 0.05, 0.8); }, O({ place: 'hall88', half: 4, xf: true, focusOn: BERK, crowd: 0.35 }));
  fx(push + 0.22, 'splash', () => hw(-23.4, 0.15, zB), 0.9);
  BUB.emit(V(-23.6, -0.5, zB), b - 0.05, { n: 34, spread: 0.45, rise: 1.6, size: 0.08, life: 1.3 });
  const bx = (t) => -23.55 + 2.2 * (t - b), by = (t) => lerp(-0.6, -1.0, ease(b, b + 0.45, t));
  BUB.trail((q) => V(bx(q) - 0.95, by(q), zB), b, c + 0.2, 10, { size: 0.05, rise: 1.0, life: 1.0, spread: 0.12 });
  shot(b, 'under', camT(b, (t) => ({ p: uw(bx(t) + 1.05 + 0.25 * (t - b), -0.72, zB + 2.9), l: uw(bx(t) + 0.55, -0.9, zB), fov: 42 })), (u, t) => {
    SE.kick(X, BERK, uw(bx(t), by(t), zB), V(1, 0, 0), t, { expr: [[-9, 'focus'], [b + 0.6, 'grin']], arms: lerp(1, 0.2, ease(b, b + 0.3, t)), chin: -0.3, rollK: 0.95, rollLim: 1.35, pitch: -0.12 * (1 - ease(b + 0.2, b + 0.5, t)) }); }, O({ place: 'under88', half: 5, focusOn: BERK }));
  // from the stands: his shape glides under the surface down lane 4, the others swim on top
  shot(c, 'hall', camT(c, (t) => ({ p: hw(bx(t) - 1.8, 5.2, 6.4 - 0.4 * (t - c)), l: hw(bx(t) + 0.2, 0, zB), fov: 28 })), (u, t) => {
    const x = bx(t); HU.ghost(0, x, zB, 0, 1); const R = [[x - 0.8, zB, 0.25, 0.4]];
    R.push(...backAt(SW[1], hw(x - 2.3, -0.12, LZ(3)), V(1, 0, 0), t, { ph: 0.3, rollK: 0.3 }, 0), ...backAt(SW[2], hw(x - 3.0, -0.12, LZ(5)), V(1, 0, 0), t, { ph: 1.9, rollK: 0.3 }, 2));
    HU.rings(R); }, O({ place: 'hall88', half: 9, focusOn: SW[1], dofType: 'fs', crowd: 0.45, mood: 'cheer' }));
  // the crowd: the banner rolls down on 'Berkoff', everyone up on 'Blastoff'
  shot(d, 'hall', camT(d, (t) => arcC(hw, t, d - 0.1, TB(4) + 0.1, [-4, 1.9, 7.6], [-3.4, 2.2, -7.2], 0.42, 0.24, { fov: 48 })), (u, t) => { }, O({ place: 'hall88', half: 8, dofType: 'fs',
    banner: (t) => ease(bb - 0.15, bb + 0.3, t), crowd: (t) => lerp(0.45, 1, ease(bl - 0.2, bl + 0.1, t)), mood: (t) => (t > bb ? 'cheer' : 'idle') }));
  fx(bb + 0.3, 'sparkle', () => hw(-6.8, 3.1, 8.3), 0.9); fx(bl + 0.1, 'sparkle', () => hw(-1.4, 3.2, 8.3), 0.8);
}

// ================================================================ [4] 1988: the world record, the coach
{ const a = TB(4) - 0.08, b = wt(4, 'smashed', 0.26) - 0.1, rec = wt(4, 'record', 0.45), c = wt(4, 'Get', 0.66) - 0.12, zB = LZ(4);
  const BOARD0 = { title: "MEN'S 100 M BACKSTROKE", sub: 'HEATS', rows: [1, 2, 3, 4, 5, 6, 7, 8].map(l => ['', String(l), l === 4 ? 'BERKOFF' : '', l === 4 ? 'USA' : '', '', '']) };
  const board = (t) => t < rec ? BOARD0 : { ...BOARD0, rows: BOARD0.rows.map(r => r[1] === '4' ? ['1', '4', 'BERKOFF', 'USA', '54.51', 'WR'] : r), hi: 3, wr: Math.floor((t - rec) * 4) % 2 === 0 ? 1 : 0 };
  const hx = (t) => -6 + 1.5 * (t - a);
  // the time lands on 'record': a chip on the overlay (the board's row is too wide for a portrait frame)
  { const prevO = OVL; OVL = (x, t) => { prevO(x, t); if (t < rec || t >= c) return; const k = clamp((t - rec) / 0.14) * clamp((c - t) / 0.12), sc = 0.7 + 0.3 * k + 0.06 * Math.sin(Math.min(1, (t - rec) / 0.3) * PI);
    x.save(); x.globalAlpha = k; x.translate(540, 600); x.scale(sc, sc); x.lineJoin = 'round'; x.fillStyle = '#ff3a2a'; x.strokeStyle = '#17121c'; x.lineWidth = 12;
    x.beginPath(); x.roundRect(-250, -70, 500, 140, 36); x.fill(); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = '800 104px Poppins'; x.fillText('54.51', 0, 6);
    x.font = '800 44px Poppins'; x.lineWidth = 10; x.strokeText('WORLD RECORD', 0, -112); x.fillStyle = '#ffd24a'; x.fillText('WORLD RECORD', 0, -112); x.restore(); }; }
  shot(a, 'hall', camT(a, (t) => dolly(hw, t, a, b, [21, 9.4, 8.2], [17.5, 8.0, 6.6], [-16, 1.2, -10], [-17, 1.6, -10], 40)), (u, t) => {
    const x = -20 + 2.2 * (t - a) + 18; HU.ghost(0, x - 6, zB, 0, 0.9); const R = [[x - 6.8, zB, 0.3, 0.4]];
    SW.forEach((c_, i) => { if (i > 3) return; const ln = [2, 3, 5, 6][i]; R.push(...backAt(c_, hw(hx(t) - 1.2 * i, -0.12, LZ(ln)), V(1, 0, 0), t, { ph: i * 1.3, rollK: 0.2 }, -1)); });
    R.push(...backAt(SUZ, hw(hx(t) - 0.6, -0.12, LZ(7)), V(1, 0, 0), t, { ph: 2.2, rollK: 0.2 }, -1)); HU.rings(R); }, O({ place: 'hall88', half: 14, xf: true, dofType: 'ws', crowd: 0.6, mood: 'cheer', board }));
  // Berkoff at the wall under the board: looks up, the time lands, both fists up
  shot(b, 'hall', camT(b, (t) => dolly(hw, t, b, c, [-20.7, 0.75, zB + 0.75], [-21.2, 0.73, zB + 0.55], [-27.4, 2.3, zB - 0.55], [-27.4, 2.2, zB - 0.5], 50)), (u, t) => {
    const up = ease(rec - 0.05, rec + 0.15, t), hop = up * Math.abs(Math.sin((t - rec) * 7)) * 0.08;
    SE.tread(X, BERK, hw(-24.42, 0, zB), PI / 2, t, { expr: [[-9, 'focus'], [b + 0.35, 'sceptical'], [rec, 'grin']], dy: hop, nod: lerp(-0.25, 0.05, up), L: up < 0.5 ? hw(-25.05, DY + 0.03, zB + 0.35) : null, R: up < 0.5 ? hw(-25.05, DY + 0.03, zB - 0.35) : null, hl: [-0.58, 1.92 + 0.06 * Math.sin(t * 11), -0.05], hr: [0.58, 1.92 - 0.06 * Math.sin(t * 11), -0.05], tilt: 0.06 * Math.sin(t * 6) });
    const fin = (i, ln, d0) => SE.backstroke(X, SW[i], hw(-23.5 + d0 - 1.5 * (t - b), -0.12, LZ(ln)), V(-1, 0, 0), t, { ph: i, rollK: 0.2, expr: 'focus' });   // the others still coming in, head first toward the wall
    fin(1, 3, 2.9); fin(2, 5, 3.8);
    const l1 = HALL.worldToLocal(headW(SW[1])), l2 = HALL.worldToLocal(headW(SW[2])); HU.rings([[-24.42, zB, 0.4 + 0.1 * up, 0.9], [l1.x, l1.z, 0.35, 0.8], [l2.x, l2.z, 0.35, 0.8]]); }, O({ place: 'hall88', half: 6, focusOn: BERK, dofType: 'ws', board, crowd: (t) => (t > rec ? 1 : 0.5), mood: (t) => (t > rec ? 'jump' : 'cheer') }));
  fx(rec + 0.15, 'impact', () => headW(BERK, 0.45), 0.6);
  // the coach on the near deck: "Get back on top of the water!"
  const cp = hw(-14, DY, 1.45), tk = X.talk('coach'), wa = wt(4, 'water', 0.9);
  shot(c, 'hall', camT(c, (t) => dolly(hw, t, c, TB(5), [-13.35, 1.55, -1.25], [-13.75, 1.5, -0.95], [-14.05, 1.52, 1.45], [-14.05, 1.5, 1.45], 38)), (u, t) => {
    COACH.setTalk(tk); const jab = Math.sin(t * 9);
    pose(COACH, cp, PI - 0.2, 'idle', [[-9, 'angry'], [wa, 'shock']], t, { R: hw(-13.6 + 0.04 * jab, 1.35 + 0.08 * jab, 0.85), hl: [-0.36, 1.24 + 0.05 * Math.sin(t * 13), 0.3], lean: 0.08 + 0.03 * jab, dy: 0.02 * Math.abs(jab), tilt: 0.05 * Math.sin(t * 7) });
    const h = hand(COACH, 'l'); put(WATCH, h.clone().add(V(0, 0.05, 0.03)), [0.2, PI - 0.2, 0.1 * Math.sin(t * 13)]); WATCH.userData.set(t * 7);
    const R = backAt(SW[3], hw(-17 + 1.6 * (t - c), -0.12, LZ(1)), V(1, 0, 0), t, { ph: 0.9, rollK: 0.3 }, 0); HU.rings(R); }, O({ place: 'hall88', half: 5, focusOn: COACH, crowd: 0.55, mood: 'cheer' }));
}

// ================================================================ [5] dawn: Suzuki alone
{ const a = TB(5) - 0.06, b = wt(5, 'had', 0.48) - 0.05, c = wt(5, 'for', 0.85) - 0.1, dai = wt(5, 'Daichi', 0.27), yr = wt(5, 'years', 0.88), zB = LZ(4);
  shot(a, 'dawnhall', camT(a, (t) => dolly(hw, t, a, b, [-21.2, 0.74, zB + 0.95], [-22.0, 0.66, zB + 0.4], [-24.4, 0.2, zB], [-24.4, 0.18, zB], 38)), (u, t) => {
    const g = ease(dai - 0.2, dai + 0.05, t) * (1 - ease(dai + 0.35, dai + 0.6, t)), H = headW(SUZ);
    SE.tread(X, SUZ, hw(-24.42, 0, zB), PI / 2, t, { expr: [[-9, 'neutral'], [dai - 0.2, 'focus'], [dai + 0.6, 'stern']], L: g > 0.05 ? H.clone().add(V(0.12, 0.1, 0.24)) : hw(-25.05, DY + 0.03, zB + 0.35), R: g > 0.05 ? H.clone().add(V(0.12, 0.1, -0.24)) : hw(-25.05, DY + 0.03, zB - 0.35), nod: -0.05 + 0.08 * g, tilt: 0.04 * Math.sin(t * 3) });
    HU.rings([[-24.42, zB, 0.36, 0.7]]); }, O({ place: 'hall88', half: 5, xf: true, focusOn: SUZ, empty: true }));
  const kx = (t) => -18 + KV * (t - b);
  BUB.trail((q) => V(kx(q) - 0.95, -1.0, zB), b, c + 0.2, 10, { size: 0.05, rise: 1.0, life: 1.0, spread: 0.12 });
  shot(b, 'under', camT(b, (t) => ({ p: uw(kx(t) + 1.7 + 0.12 * (t - b), -0.55, zB + 2.3), l: uw(kx(t) + 0.6, -1.12, zB), fov: 42 })), (u, t) => {
    SE.kick(X, SUZ, uw(kx(t), -0.95, zB), V(1, 0, 0), t, { expr: [[-9, 'focus'], [b + 0.7, 'stern']], arms: 1, chin: -0.35, rollK: 0.95, rollLim: 1.35, pitch: -0.15 }); }, O({ place: 'under88', half: 5, focusOn: SUZ, under: { rays: 1.3 } }));
  // his coach clicks the stopwatch on 'years' as he glides under the surface behind
  const cp = hw(-6, DY, 1.0);
  shot(c, 'dawnhall', camT(c, (t) => dolly(hw, t, c, TB(6), [-5.25, 1.5, -1.95], [-5.55, 1.46, -1.6], [-6.05, 1.3, 1.0], [-6.05, 1.28, 1.0], 36)), (u, t) => {
    const click = t >= yr ? 1 : 0, dip = 0.03 * Math.max(0, 1 - Math.abs(t - yr) / 0.12);
    pose(JCO, cp, PI + 0.15, 'idle', [[-9, 'focus'], [yr + 0.05, 'kind']], t, { R: hw(-5.9, 1.42 - dip, 0.62), hl: [-0.3, 0.98, 0.15], nod: 0.06 - 0.06 * click, tilt: 0.04 * Math.sin(t * 3), dy: 0.008 * Math.sin(t * 5) });
    const h = hand(JCO, 'r'); put(WATCH2, h.clone().add(V(0, 0.06, -0.03)), [0.1, PI + 0.15, 0]); WATCH2.userData.set(click ? (yr - c) * 1.0 + 27 : (t - c) * 1.0 + 27);
    const x = -9 + 2.0 * (t - c); HU.ghost(0, x, LZ(1) + 0.2, 0, 0.8); HU.rings([[x - 0.8, LZ(1) + 0.2, 0.25, 0.45]]); }, O({ place: 'hall88', half: 4, focusOn: JCO, empty: true }));
  fx(yr + 0.02, 'sparkle', () => hand(JCO, 'r').add(V(0, 0.12, 0)), 0.5);
}
PA.helpers = { reset, hw, uw, tw, arcC, dolly, camT, wt, O, splashAt, backAt, pose, put };
PA.T = { A0B, A0C };
}
