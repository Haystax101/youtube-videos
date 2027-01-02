// Ep 082 "The Most Unbeatable Fan Car, Banned After One Race": every shot (beats 0-9). build(X) pushes the shots with X.shot() in time order.
// Every event is keyed to words (WT with fractional fallbacks) and every pose, camera and prop value is a pure function of t; every act
// starts with reset(). Weight (weight.js): walkers get carry(); pushes, leans, lifts and hits use heavy().pose with planted feet; strong
// single moves use act(); the car squats through spring(); a hit freezes ~0.4 s before the reaction.
// Sets: swe78 = brawn2009.melbourne (pits1998, dry, sunny; podium hidden; its ground shader's uMir renamed so studio.js compiles),
// kitchen78 = pudding1999b.kitchen (the analogy), rules78 = brawn2009.rulesRoom (the rule change). Cars, props, cast: fancar1978.js.
// Pit coordinates (swe78 local): track z -9..3 (cars run +x, finish line x 0), pit wall z 3.6, fast lane z 4.6..7.7, boxes z 8.3..10.9,
// garages z 12..18 (hero garage x 9..15). The fan car stands in the hero box B (12, 0, 9.6) nose +x.
import * as BR from '../../prototypes/ricks-look/brawn2009.js';
import * as PUD from '../../prototypes/ricks-look/pudding1999b.js';
import * as F78 from '../../prototypes/ricks-look/fancar1978.js';
import { E as EZ, track, ring, fall, strain, carry, heavy, act, spring } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); } catch (e) { /* canvas falls back */ }
const NB = X.TL.beats.length, PI = Math.PI;
const wt = (b, w, frac = 0.5, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const vn = (x, y, z) => V(x, y, z).normalize();

// ---------------------------------------------------------------- light: a clear June afternoon in Sweden; the kitchen; the rules room
Object.assign(X.LOOK, {
  swe: { base: 'day', sky: ['#2466c8', '#5a98e2', '#b8d4ee', '#f0f4f8'], fog: ['#b4cce4', 90, 700], exp: 0.86, dir: vn(0.4, 0.7, 0.5), sun: [3.5, 3.15, 2.6], amb: [[0.48, 0.56, 0.78], [0.27, 0.26, 0.22]], haze: 0.0,
    cast: { tint: [1.0, 0.96, 0.89], amb: '#9c98c8', rim: '#fff0c8', lit: [1.48, 1.38, 1.18], shade: [0.54, 0.49, 0.74], side: 0.26, form: 0.92 }, clouds: 'day', dust: 0.0, mist: '#ffffff' },
  kit: { base: 'storm', exp: 1.0, dir: vn(0.2, 0.55, 1), sun: [1.25, 1.1, 0.9], amb: [[0.42, 0.36, 0.34], [0.25, 0.18, 0.15]], haze: 0.03, windows: [{ c: [1.18, 2.08, -2.28], w: 1.55, h: 1.25, col: [1.25, 1.15, 0.95] }], bounce: { p: [-1.5, 1.6, 0.5], col: [1.6, 1.1, 0.6] },
    cast: { tint: [0.98, 0.9, 0.82], amb: '#907ea8', rim: '#ffdca8', lit: [1.42, 1.18, 0.96], shade: [0.52, 0.44, 0.62], side: 0.3, form: 0.95 }, dust: 0.35 },
  rules: { base: 'day', fog: ['#d4dae4', 30, 120], exp: 0.96, dir: vn(0.7, 0.55, 0.42), sun: [3.0, 2.9, 2.7], amb: [[0.42, 0.45, 0.54], [0.22, 0.22, 0.25]], haze: 0.03, windows: [-3.5, 1.5].map(z => ({ c: [8, 3.6, z], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 2.6, h: 2.0, col: [1.1, 1.1, 1.1] })), bounce: { p: [0, 0.4, 0], col: [0.45, 0.48, 0.55] },
    cast: { tint: [0.96, 0.96, 0.98], amb: '#8c90b4', rim: '#ffffff', lit: [1.42, 1.38, 1.32], shade: [0.52, 0.53, 0.72], side: 0.28, form: 0.95 }, dust: 0.35 } });
X.makeEnv();

// ---------------------------------------------------------------- sets
const PITS = X.SETS.swe78 || X.addSet('swe78', await BR.melbourne(X)); const pw = (x, y, z) => wp(PITS, V(x, y, z)), PM = PITS.userData.marks;
{ const pod = PITS.getObjectByName('podium'); if (pod) pod.visible = false; }
// pits1998's ground shader has its own float uMir, which clashes with studio.js's sampler uMir (072's page breaks the same way now): rename ours
PITS.traverse(o => { if (!o.isMesh || !o.material || o.material.name !== 'wetGround' || o.material.userData.gmir) return; const m = o.material, prev = m.onBeforeCompile; m.userData.gmir = true;
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/\buMir\b/g, 'uGMir'); sh.vertexShader = sh.vertexShader.replace(/\buMir\b/g, 'uGMir'); if (sh.uniforms.uMir) { sh.uniforms.uGMir = sh.uniforms.uMir; delete sh.uniforms.uMir; } };
  const ck = m.customProgramCacheKey; m.customProgramCacheKey = () => (ck ? ck() : '') + 'gmir'; m.needsUpdate = true; });
const KIT = X.SETS.kitchen78 || X.addSet('kitchen78', await PUD.kitchen(THREE, X.A)); const kw = (x, y, z) => wp(KIT, V(x, y, z)); KIT.userData.mirror ??= []; KIT.userData.classes ??= {}; KIT.userData.skipTone ??= [];
const RUL = X.SETS.rules78 || X.addSet('rules78', await BR.rulesRoom(THREE, X.A)); const rw = (x, y, z) => wp(RUL, V(x, y, z)), RM = RUL.userData.marks;

// ---------------------------------------------------------------- cast
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; return c; };
const LAUDA = mk(F78.driverSpec78(), 'lauda'), BOSS = mk(F78.bossSpec78(), 'boss');
const RIVAL = mk(F78.rivalSpec78(0, { hair: '#2a1a12', tache: false }), 'rival');   // the leader's driver (green): says the vacuum line
const RED = mk(F78.rivalSpec78(1, { tache: false, hair: '#5a3418' }), 'reddriver');
const MECH = [0, 1, 2].map(i => mk(F78.mechSpec78(i), 'mech' + i));
const OFF = mk(BR.officialSpec(0), 'official');
const BOSSES = [1, 2, 3].map(i => mk(F78.rivalSpec78(i), 'rboss' + i));
const MAN = mk({ bean: true, seed: 7861, hat: 'none', hair: '#8a5a2a', hairStyle: 'side', brows: 'thick', tache: true, tacheC: '#6a3a1a', costume: { base: '#e8b83a', collar: '#8a3a1a', trousers: '#5a4636', seed: 7861 }, sleeve: '#e8b83a', legC: '#5a4636', shoe: '#2a1a14' }, 'man');
const EXTRA = [0, 1].map(i => mk(F78.driverSpec78({ color: i ? '#e07a1c' : '#c8281e', trim: '#f4f1e6', rest: { seed: 7870 + i } }), 'drv' + i));   // drivers of the red and orange cars
const BGC = [3, 4].map(i => mk(F78.mechSpec78(i), 'bgmech' + i));   // background crew walking in the neighbouring garages (life at every distance)
const ALL = [LAUDA, BOSS, RIVAL, RED, ...MECH, OFF, ...BOSSES, MAN, ...EXTRA, ...BGC];
// layered pit dressing round the hero box and inside the garages (tyre stacks, tool carts, fuel rigs, jacks, air bottles, a parts bench, pit boards)
if (!PITS.getObjectByName('pitdress78')) PITS.add(F78.pitdress78(THREE, [['tyres', 8.9, 0, 11.8], ['tyres', 15.2, 0, 11.9], ['cart', 14.2, 0, 11.95, 0], ['fuel', 16.3, 0, 11.6], ['bottle', 8.2, 0, 11.9],
  ['tyres', 2.9, 0, 11.8], ['cart', 4.6, 0, 12.2, 0.3], ['jack', 7.3, 0, 12.4, 1.2], ['tyres', 21.0, 0, 11.8], ['fuel', 19.8, 0, 12.2], ['boards', 17.6, 0, 11.5, 0], ['tyres', 22.0, 0, 12.0],
  ['bench', 14.7, 0.03, 17.3, -1.57], ['tyres', 9.6, 0.03, 17.3], ['cart', 14.6, 0.03, 16.3, -1.57], ['bottle', 9.4, 0.03, 13.0], ['tyres', 0.4, 0, 11.9], ['cart', -2.3, 0, 12.1, -0.2], ['fuel', -4.0, 0, 11.7]]));

// ---------------------------------------------------------------- cars and props
const carOf = async (o) => { const g = await F78.makeCar78(X, o); g.traverse(q => { if (q.isMesh) q.userData.noFit = true; }); return X.addProp(g); };
const CAR = await carOf({ fan: true, body: '#1f55b8', trim: '#f2ecd8', accent: '#ffc21f', number: '1' });
const GREEN = await carOf({ fan: false, body: '#1e7a3e', trim: '#f4f1e6', accent: '#f4f1e6', number: '5' });
const REDC = await carOf({ fan: false, body: '#c8281e', trim: '#f4f1e6', accent: '#1a1a1e', number: '7' });
const ORNG = await carOf({ fan: false, body: '#e07a1c', trim: '#1a1a1e', accent: '#1a1a1e', number: '3' });
const CARS = [CAR, GREEN, REDC, ORNG];
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const HELM = P_(F78.makeHelmet78(X, '#f2ecd8', { trim: '#1f55b8', accent: '#ffc21f' })), HELMG = P_(F78.makeHelmet78(X, '#1e7a3e', { trim: '#f4f1e6' })), HELMR = P_(F78.makeHelmet78(X, '#c8281e', { trim: '#f4f1e6' })), HELMO = P_(F78.makeHelmet78(X, '#e07a1c', { trim: '#1a1a1e' }));
const HELMH = P_(F78.makeHelmet78(X, '#f2ecd8', { trim: '#1f55b8', accent: '#ffc21f' }));   // Lauda's helmet in his hand (round rest shape)
const PAP = P_(F78.papers78(THREE, 6));
const VAC = P_(F78.vacuum78(THREE)), RUG = P_(F78.rug78(THREE)), BOOK = P_(F78.rulebook78(THREE));
const TROPHY = P_(BR.trophy(THREE, 0)), CLIP = P_(BR.papers(THREE));
const MYPROPS = [HELM, HELMG, HELMR, HELMO, HELMH, VAC, RUG, BOOK, TROPHY, CLIP, PAP];
X.INSIDE = X.INSIDE || [];

const reset = () => { for (const c of ALL) { c.setTalk(null); c.turn = null; c.root.rotation.set(0, 0, 0, 'XYZ'); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  for (const g of CARS) { g.rotation.set(0, 0, 0); g.userData.steer(0); }
  HELMH.userData.rest(); HELMG.userData.rest(); RUG.userData.pull(0); BOOK.userData.set({}); PITS.userData.setLights(0); PITS.userData.marshalFlag(null); };
const bgLoop = (c, a, b, per, ph, t, ex) => { const q = (t + ph * per) / per, n = Math.floor(q), f = q - n, go = n % 2 === 0, t0 = t - f * per, p0 = go ? a : b, p1 = go ? b : a, d = p1.clone().sub(p0);
  c.walkTo(cam, p0, p1, t, t0 + 0.15 * per, t0 + 0.92 * per, Math.atan2(-d.x, -d.z), 'idle', E(ex), t, { ry0: Math.atan2(d.x, d.z) }); carry(c, t, (qq) => { const k = ease(t0 + 0.15 * per, t0 + 0.92 * per, qq); return { x: lerp(p0.x, p1.x, k), z: lerp(p0.z, p1.z, k) }; }); };
const bg = (t) => { bgLoop(BGC[0], pw(3.6, 0, 11.1), pw(7.0, 0, 11.1), 3.4, 0.2, t, 'focus'); bgLoop(BGC[1], pw(18.0, 0, 11.1), pw(21.0, 0, 11.1), 3.0, 0.7, t, 'happy'); };
const shot = (t0, env, camf, act_, opts) => shot0(t0, env, camf, (u, t) => { reset(); const r = act_(u, t); if (env === 'swe') bg(t); return r; }, opts);
const camT = (t0, fn, type = 'ms') => { const f = (s) => { const c = fn(t0 + s); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const O = (o = {}) => ({ dofType: 'ms', noDutch: true, noFit: true, live: 0, ...o });
const dolly = (W, t, ta, tb, pa, pb, la, lb, fov = 40) => { const k = ease(ta, tb, t) * 0.6 + lin(ta, tb, t) * 0.4; return { p: W(lerp(pa[0], pb[0], k), lerp(pa[1], pb[1], k), lerp(pa[2], pb[2], k)), l: W(lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)), fov }; };
const snap = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const put = (p, pos, rot = null, s = null) => { p.visible = true; p.position.copy(pos); if (rot) p.rotation.set(...rot); if (s !== null) p.scale.setScalar(Math.max(0.0001, s)); p.updateMatrixWorld(true); return p; };
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const HV = new Map(); const H = (c) => { if (!HV.has(c)) HV.set(c, heavy(THREE, c)); return HV.get(c); };
// stand with idle accents (look-arounds, weight shifts), optional lean / nod on top
const stand = (c, p, ry, ex, t, o = {}) => { X.place(c, p, ry, o.pose || 'idle', E(ex), t, o); if (o.fwd) c.body.rotation.x += o.fwd; if (o.nod) c.head.rotation.x += o.nod; if (o.tilt) c.head.rotation.z += o.tilt; c.root.updateMatrixWorld(true); return c; };
// walk a -> b between t0 and t1 with weight (lean into the start, run past the stop and settle); stands facing ryEnd after
const walk = (c, a, b, t0, t1, t, ex, o = {}) => { const d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z); c.walkTo(cam, a, b, t, t0, t1, o.ryEnd ?? yaw, o.pose || 'idle', E(ex), t, { ry0: o.ry0 ?? yaw, run: o.run, ...o.w });
  const at = (q) => { const k = ease(t0, t1, q); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }; carry(c, t, at, { gain: o.gain ?? 1 }); return c; };
// planted feet for someone travelling s metres along dir (steps of L; each foot moves only in its own swing)
const stepFeet = (base, dir, side, s, L = 0.5) => [0, 1].map(i => { const ph = s / L + i * 0.5, n = Math.floor(ph), f = ph - n, sw = clamp((f - 0.55) / 0.45), e = sw * sw * (3 - 2 * sw), along = (n + e) * L - i * L * 0.5;
  return base.clone().addScaledVector(dir, along).addScaledVector(side, (i ? 1 : -1) * 0.13).add(V(0, 0.07 * Math.sin(PI * sw), 0)); });
const carAt = (g, p, ry, t, o = {}) => { g.visible = true; g.position.copy(p); g.rotation.set(0, ry || 0, 0); g.updateMatrixWorld(true); g.userData.drive(t, o); return g; };
const drive = (g, c, h, t, p, o = {}) => { carAt(g, p, o.ry || 0, t, o); g.userData.sitIn(c, t, o.ex || 'focus', { helmet: h, ...(o.sit || {}) }); h.visible = true; X.SEAT.set(c, g); };
const fc = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;   // face the camera (set before every act)
const cl = (g, x, y, z) => { g.updateMatrixWorld(true); return g.localToWorld(V(x, y, z)); };   // car-space point -> world
const B = PM.heroBox, BW = (x, y, z) => pw(B.x + x, y, B.z + z);   // around the hero box (car nose +x, so car space = set space offset by B)
// the fan car's squat: 0 up, 1 sucked down; every blip drops it through a damped spring (late start, overshoot, settle)
const squatK = (t, blips, hold = 0.55) => spring((q) => blips.reduce((a, T) => Math.max(a, q >= T && q < T + hold ? 1 : 0), 0), t, { f: 2.2, z: 0.35 });
const fanSpin = (t, blips, base = 1.4) => { let a = base * t; for (const T of blips) { const s = Math.max(0, t - T); a += 18 * Math.min(s, 0.6) + 14 * Math.max(0, Math.min(s, 1.6) - 0.6); } return a; };
const fanVel = (t, blips, base = 1.4) => (fanSpin(t + 0.02, blips, base) - fanSpin(t - 0.02, blips, base)) / 0.04;   // spins up on a blip, coasts down

// ================================================================ [0] THE HOOK: the driver blips, the fan howls, the car sucks itself down
const T_GIANT = wt(0, 'giant', 0.28), T_SUCKED = wt(0, 'sucked', 0.45), T_THIS = wt(0, 'This', 0.66), T_WON0 = wt(0, 'won', 0.8), T_HALF = wt(0, 'half', 0.86);
const CHIPS = [];
{ const BL = [0.22, T_SUCKED - 0.05, T_SUCKED + 0.75];
  // A0a FRAME 1 (ONE person, one object, action by 0.5 s): low at the rear quarter; the driver blips at 0.22 s, the fan spins up and the car drops
  shot(0, 'swe', camT(0, (t) => { const c = dolly(BW, t, 0, T_THIS, [-5.0, 1.4, -3.4], [-4.6, 1.35, -3.1], [-1.1, 0.68, -0.1], [-1.05, 0.68, -0.1], 52); return snap(c, t, T_GIANT, 4); }), (u, t) => {
    PAP.visible = true; PAP.userData.set(t, BW(-2.7, 0, -0.2), V(-1, 0, -0.25).normalize(), BL); const sq = squatK(t, BL); drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { squat: sq, fan: fanSpin(t, BL), fanV: fanVel(t, BL), shake: sq, ex: [[-9, 'grin'], [0.2, 'focus'], [0.5, 'laugh'], [T_SUCKED, 'grin']], sit: { look: 1.0 + 0.15 * ease(0.6, 0.9, t) } });
    for (let i = 0; i < 2; i++) { const p = BW(-2.9 + i * 0.9, 0, 1.6 + 0.5 * i); stand(MECH[i], p, fc(p), [[-9, 'focus'], [0.35 + 0.1 * i, 'shock'], [1.2, 'surprised'], [T_SUCKED + 0.2, 'shock']], t, { fwd: -0.12 * act(t, 0.32 + 0.08 * i, 0, 1, { settle: 0.5 }), still: true }); } },
    O({ place: 'swe78', half: 5, focusOn: LAUDA, crowd: 0.4, kicks: [[0.3, 3], [T_SUCKED, 3]] }));
  fx(0.34, 'dust', () => BW(-1.0, 0.08, -0.95), 0.75); fx(0.36, 'dust', () => BW(0.6, 0.06, -0.95), 0.6); fx(T_SUCKED + 0.08, 'dust', () => BW(-0.4, 0.08, -0.95), 0.75); fx(T_SUCKED + 0.86, 'dust', () => BW(0.3, 0.08, -0.95), 0.6);
  // A0b: on the track, flat out: low beside the pit wall as the fan car blasts past the chequered flag, grit spraying out of the fan
  const x0b = (t) => -34 + 38 * (t - T_THIS);
  shot(T_THIS - 0.04, 'swe', camT(T_THIS - 0.04, (t) => { const x = x0b(t); return { p: pw(Math.min(x + 6, 5.0), 0.55, 0.6), l: pw(x + 0.5, 0.6, -3.2), fov: 44 }; }), (u, t) => {
    const x = x0b(t); drive(CAR, LAUDA, HELM, t, pw(x, 0, -3.2), { speed: 38, dist: x, squat: 0.9, stones: 0.9, ex: 'grin' }); PITS.userData.marshalFlag('chequered');
    drive(GREEN, RIVAL, HELMG, t, pw(x - 42, 0, -3.6), { speed: 36, dist: x, squat: 0.1, ex: 'angry' }); },
    O({ place: 'swe78', half: 10, focusOn: LAUDA, crowd: 0.9 }));
  fx(T_WON0, 'dust', () => pw(x0b(T_WON0) - 2.6, 0.2, -3.2), 0.8);
}
CHIPS.push([T_HALF - 0.05, TB(1) - 0.15, '+*34* SECONDS']);

// ================================================================ [1] 1978, Sweden: three mechanics push the fan car out along the pit lane
const T_IN = TB(1) - 0.04, T_HUGE = wt(1, 'huge', 0.55), T_FAN1 = wt(1, 'fan', 0.62), T_TAIL = wt(1, 'tail', 0.7), T_AT1 = wt(1, 'at', 0.75);
// car x along the pit boxes: stuck while they strain, then rolls, then rocks to a stop in the box
const PUSH0 = T_IN + 0.15, PUSH1 = T_IN + 0.75, STOP = T_AT1 - 0.2;
const pushX = track([[PUSH0, -7.0], [PUSH1, -6.96, EZ.in], [PUSH1 + 0.6, -5.6, EZ.in], [STOP - 0.5, -0.6], [STOP, 0, EZ.out]]);
const carPushX = (t) => pushX(t) + 0.03 * ring(t, STOP, 2.2, 0.25);
{ // A1a (crossfade, chip SWEDEN 1978): medium from the pit lane: the mechanics lean on the back of the car, strain, then it rolls; push to the fan on 'fan'
  const pushers = (t) => { const x = carPushX(t), D = V(1, 0, 0), S = V(0, 0, 1), s = Math.max(0, x + 7.0), q = ease(STOP - 0.3, STOP + 0.4, t), tr = strain(t, PUSH0, PUSH1 + 0.2, 0.02);
    [[0, -2.0, -0.4, PI / 2], [1, -2.0, 0.44, PI / 2], [2, -0.15, 1.05, Math.PI]].forEach(([i, cx, cz, ry]) => { const c = MECH[i], back = Math.abs(ry - PI / 2) < 0.01;
      const hands = back ? [BW(x + cx + 0.05, 0.5, cz - 0.12), BW(x + cx + 0.05, 0.52, cz + 0.12)] : [BW(x + cx + 0.05, 0.38, 0.82), BW(x + cx + 0.4, 0.38, 0.82)];
      const at = back ? BW(x + cx - 0.55, 0, cz) : BW(x + cx + 0.2, 0, cz), feet = back ? stepFeet(BW(-7.0 + cx - 0.62, 0, cz), D, S, s, 0.55) : stepFeet(BW(-7.0 + cx + 0.2, 0, cz + 0.05), D, D.clone().set(0, 0, 0), s, 0.55).map((f, j) => f.add(V(j ? 0.13 : -0.13, 0, 0)));
      H(c).pose(cam, t, [[-9, 'focus'], [PUSH0 + 0.05, 'pain'], [PUSH1 + 0.3, 'grin'], [STOP + 0.2, 'happy']], { at, ry, fwd: lerp(back ? 0.5 : 0.25, 0.05, q) + tr, dy: -0.06 * (1 - q), nod: 0.15 * (1 - q), feet: q > 0.9 ? null : feet, hands: q > 0.6 ? [null, null] : hands }); }); };
  shot(T_IN, 'swe', camT(T_IN, (t) => { const k = ease(T_FAN1 - 0.1, T_TAIL + 0.1, t), x = carPushX(t); const a = { p: BW(x + 2.0, 1.25, -4.5), l: BW(x - 0.6, 0.6, 0), fov: 46 }, b = { p: BW(x - 3.6, 0.95, -2.4), l: BW(x - 1.9, 0.5, 0), fov: 40 };
    return { p: a.p.clone().lerp(b.p, k), l: a.l.clone().lerp(b.l, k), fov: lerp(a.fov, b.fov, k) }; }), (u, t) => {
    const x = carPushX(t); drive(CAR, LAUDA, HELM, t, BW(x, 0, 0), { dist: x + 7, speed: 1.5, fan: 0.6 * t, ex: [[-9, 'happy'], [T_FAN1, 'grin']], sit: { look: 0.5 } }); pushers(t);
    stand(BOSS, BW(1.2, 0, -1.9), fc(BW(1.2, 0, -1.9)), [[-9, 'smug'], [T_HUGE, 'scheme']], t, { pose: 'hips' }); },
    O({ place: 'swe78', half: 6, xf: true, focusOn: MECH[0], crowd: 0.5 }));
  // A1b: crane up past the pit wall to the packed grandstand over the track: a Grand Prix in Sweden
  shot(T_AT1, 'swe', camT(T_AT1, (t) => dolly(pw, t, T_AT1, TB(2), [B.x + 2.5, 1.5, 6.0], [B.x + 1.0, 5.5, 5.2], [B.x + 1, 0.8, 9.6], [B.x - 6, 3.5, -14], 46), 'ws'), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 0.6 * t, ex: 'happy' }); stand(BOSS, BW(1.2, 0, -1.9), PI * 0.9, 'smug', t, { pose: 'hips' });
    stand(MECH[0], BW(-2.4, 0, -0.5), PI * 0.8, 'happy', t); stand(MECH[1], BW(-2.4, 0, 0.9), PI * 0.9, 'grin', t); stand(MECH[2], BW(-0.5, 0, -1.6), PI, 'happy', t, { pose: 'wave' });
    drive(REDC, EXTRA[0], HELMR, t, pw(B.x - 12 + 14 * (t - T_AT1), 0, 6.2), { speed: 14, dist: 14 * t, ex: 'focus' }); },
    O({ place: 'swe78', half: 12, focusOn: null, dofType: 'ws', crowd: 0.75 }));
}
CHIPS.push([T_IN + 0.1, T_IN + 2.2, 'SWEDEN *1978*']);

// ================================================================ [2] the pits: "just for cooling"; the squat; the boss leans in; "Don't rev the engine in the pits!"
const T_SAID = wt(2, 'said', 0.05), T_COOL = wt(2, 'cool', 0.2), T_BUT2 = wt(2, 'But', 0.24), T_REVVED = wt(2, 'revved', 0.35), T_SQUAT = wt(2, 'squatted', 0.45), T_SO2 = wt(2, 'So', 0.55), T_BERNIE = wt(2, 'Bernie', 0.62),
  T_LEANED = wt(2, 'leaned', 0.7), T_DONT = wt(2, "Don't", 0.82), T_PITS = wt(2, 'pits', 0.97);
const LP = BW(0.12, 0, -1.02);
{ const BP = BW(-0.2, 0, -1.55), OP = BW(-1.4, 0, -2.2);
  // A2a: the boss pats the flat radiator deck behind the driver, smug; the official with his clipboard leans in to look, not convinced
  shot(T_SAID - 0.1, 'swe', camT(T_SAID - 0.1, (t) => dolly(BW, t, T_SAID - 0.1, T_BUT2, [1.4, 1.5, -4.6], [0.9, 1.45, -4.1], [-0.9, 1.05, -0.9], [-0.95, 1.05, -0.9], 40)), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 1.0 * t, ex: [[-9, 'happy'], [T_COOL, 'smug']], sit: { look: 0.6 } });
    const pat = [T_SAID + 0.35, T_COOL - 0.05, T_COOL + 0.35].map(T => Math.exp(-Math.pow((t - T) / 0.07, 2))).reduce((a, b) => a + b, 0), reach = act(t, T_SAID + 0.12, 0, 1, { wt: 0.15, go: 0.2, over: 0.1, settle: 0.35 });
    const hand = BW(-1.25, 0.72 + 0.08 * (1 - pat) * reach + 0.2 * (1 - reach), -0.55 + 0.25 * (1 - reach));
    H(BOSS).pose(cam, t, [[-9, 'smug'], [T_SAID + 0.3, 'scheme'], [T_COOL, 'smug']], { at: BP, ry: PI * 0.78, fwd: 0.18 * reach, nod: 0.08 * Math.sin(t * 2.2), hands: [null, hand], feet: [BP.clone().add(V(-0.14, 0, 0.05)), BP.clone().add(V(0.12, 0, -0.05))] });
    const lk = ease(T_SAID + 0.6, T_COOL, t); stand(OFF, OP, fc(OP, -0.5), [[-9, 'neutral'], [T_SAID + 0.5, 'sceptical'], [T_COOL + 0.2, 'bored']], t, { fwd: 0.2 * lk, tilt: 0.12 * lk, still: true });
    put(CLIP, OFF.handWorld('l', V()).add(V(0, 0.04, 0.05)), [0.9, 0.4, 0]); },
    O({ place: 'swe78', half: 5, focusOn: BOSS, crowd: 0.35 }));
  fx(T_COOL - 0.05, 'impact', () => BW(-1.25, 0.72, -0.55), 0.5);
  // A2b: very low at the sidepod: every blip sucks the car down onto the ground; the mechanics jump back
  const BL2 = [T_REVVED - 0.05, T_SQUAT - 0.05];
  shot(T_BUT2, 'swe', camT(T_BUT2, (t) => dolly(BW, t, T_BUT2, T_SO2, [0.6, 0.34, -3.0], [0.1, 0.36, -2.8], [-0.4, 0.34, 0], [-0.5, 0.34, 0], 42)), (u, t) => {
    PAP.visible = true; PAP.userData.set(t, BW(-2.9, 0, -0.5), V(-1, 0, 0), BL2); const sq = squatK(t, BL2, 0.7); drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { squat: sq, fan: fanSpin(t, BL2), fanV: fanVel(t, BL2), shake: sq, ex: [[-9, 'focus'], [T_REVVED, 'laugh'], [T_SQUAT, 'grin']], sit: { look: 0.6 } });
    [[0, -2.2, -1.3, 0], [1, 1.5, -1.5, 0.12]].forEach(([i, x, z, dl]) => { const j = act(t, BL2[0] + 0.1 + dl, 0, 1, { settle: 0.45 }), j2 = act(t, BL2[1] + 0.1 + dl, 0, 1, { settle: 0.45 });
      const p = BW(x - 0.25 * (j + j2) * Math.sign(x), 0, z - 0.2 * (j + j2)); stand(MECH[i], p, fc(p), [[-9, 'focus'], [BL2[0] + 0.12, 'shock'], [BL2[0] + 0.8, 'surprised'], [BL2[1] + 0.12, 'shock']], t, { fwd: -0.18 * Math.max(j, j2), still: true }); }); },
    O({ place: 'swe78', half: 4, focusOn: LAUDA, crowd: 0.35, kicks: BL2.map(T => [T + 0.08, 3]) }));
  BL2.forEach(T => { fx(T + 0.1, 'dust', () => BW(-0.6, 0.06, -0.92), 0.7); fx(T + 0.12, 'dust', () => BW(0.5, 0.05, -0.92), 0.5); });
  // A2c: the boss walks round to the cockpit and leans in over the driver
  const W0 = T_SO2, W1 = T_LEANED - 0.05;
  shot(T_SO2 - 0.04, 'swe', camT(T_SO2 - 0.04, (t) => (() => { const a = dolly(BW, t, T_SO2 - 0.04, T_DONT, [2.6, 1.45, -3.6], [2.2, 1.35, -2.8], [-0.7, 0.95, -1.5], [0.15, 0.95, -0.6], 40); a.fov = lerp(52, 40, ease(T_SO2, T_LEANED + 0.2, t)); return a; })()), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 1.0 * t, ex: [[-9, 'grin'], [T_LEANED + 0.2, 'worried']], sit: { look: 0.5 + 0.3 * ease(T_LEANED, T_LEANED + 0.4, t) } });
    if (t < W1) walk(BOSS, BW(-1.9, 0, -1.55), LP, W0, W1, t, [[-9, 'stern'], [T_BERNIE, 'angry']], { ryEnd: PI * 0.92, gain: 1.2 });
    else { const k = ease(W1, W1 + 0.35, t), o = act(t, W1 + 0.2, 0, 1, { settle: 0.4 }); H(BOSS).pose(cam, t, [[-9, 'angry']], { at: LP, ry: PI * 0.92, fwd: 0.42 * o, dy: -0.04 * k, nod: 0.1 * k, feet: [LP.clone().add(V(-0.14, 0, -0.04)), LP.clone().add(V(0.16, 0, 0.02))], hands: [BW(0.05, 0.58, -0.4), null] }); }
    stand(OFF, BW(-1.6, 0, -2.5), fc(BW(-1.6, 0, -2.5)), 'sceptical', t); },
    O({ place: 'swe78', half: 5, focusOn: BOSS, crowd: 0.35 }));
  // A2d: close over the cockpit: the boss jabs his finger: "Don't rev the engine in the pits!"; the driver shrinks and nods
  shot(T_DONT - 0.12, 'swe', camT(T_DONT - 0.12, (t) => snap(dolly(BW, t, T_DONT - 0.12, TB(3), [2.5, 1.5, -2.9], [2.3, 1.45, -2.65], [0.15, 1.1, -0.75], [0.15, 1.1, -0.75], 40), t, T_PITS, 4)), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 0.6 * t, ex: [[-9, 'worried'], [T_DONT + 0.25, 'shock'], [wt(2, 'engine', 0.88, 2), 'worried'], [T_PITS, 'sad'], [T_PITS + 0.4, 'resigned']], sit: { look: 0.75, lean: -0.08 * ease(T_DONT, T_DONT + 0.3, t) } });
    const jab = [T_DONT + 0.05, wt(2, 'engine', 0.88, 2), T_PITS].reduce((a, T) => a + act(t, T, 0, 1, { wind: 0.2, settle: 0.25 }) * (t < T + 0.5 ? 1 : 0), 0), k = clamp(jab);
    BOSS.setTalk(X.talk('boss')); H(BOSS).pose(cam, t, [[-9, 'stern'], [T_DONT, 'angry'], [T_PITS + 0.35, 'stern']], { pose: 'point', at: LP, ry: PI * 0.92, fwd: 0.4 + 0.08 * k, dy: -0.04, nod: 0.12 + 0.06 * k, tilt: 0.04 * Math.sin(t * 7), feet: [LP.clone().add(V(-0.14, 0, -0.04)), LP.clone().add(V(0.16, 0, 0.02))], hands: [BW(0.05, 0.58, -0.4), BW(0.1 + 0.08 * k, 1.05 - 0.08 * k, -0.62)] }); },
    O({ place: 'swe78', half: 3, focusOn: BOSS, crowd: 0.35 }));
}

// ================================================================ [3] the race: lights, the leader, glued to the road, swept past
const T_THEN3 = TB(3) - 0.04, T_BEGAN = wt(3, 'began', 0.12), T_NIKI = wt(3, 'Niki', 0.18), T_GLUED = wt(3, 'glued', 0.5), T_SWEPT = wt(3, 'swept', 0.88);
const VX = 34;
{ // A3a: low in front of the grid: the lights go out on 'began', the cars leap away, smoke off the rear tyres
  const GRID = [[CAR, LAUDA, HELM, -8.0, -1.2], [GREEN, RIVAL, HELMG, -8.4, -5.0], [REDC, EXTRA[0], HELMR, -16, -1.4], [ORNG, EXTRA[1], HELMO, -16.4, -5.2]];
  const gx = (t, i) => { const s = Math.max(0, t - T_BEGAN - 0.08 * i); return 7.5 * s * s; };
  shot(T_THEN3, 'swe', camT(T_THEN3, (t) => dolly(pw, t, T_THEN3, T_NIKI, [-2.0, 0.6, -3.0], [-2.6, 0.62, -3.1], [-9.0, 0.7, -2.6], [-7.0, 0.7, -2.6], 44)), (u, t) => {
    PITS.userData.setLights(t < T_BEGAN - 0.5 ? 3 : t < T_BEGAN ? 5 : 0); GRID.forEach(([g, c, h, x, z], i) => { const d = gx(t, i); drive(g, c, h, t, pw(x + d, 0, z), { speed: 15 * Math.max(0, t - T_BEGAN), dist: d, squat: g === CAR ? 0.6 : 0, shake: 0.8, ex: [[-9, 'focus'], [T_BEGAN, 'angry']] }); }); },
    O({ place: 'swe78', half: 10, focusOn: LAUDA, crowd: 0.9, kicks: [[T_BEGAN + 0.05, 2]] }));
  fx(T_BEGAN + 0.08, 'smoke', () => pw(-9.4, 0.3, -1.2), 0.9); fx(T_BEGAN + 0.15, 'smoke', () => pw(-9.8, 0.3, -5.0), 0.8); fx(T_BEGAN + 0.2, 'smoke', () => pw(-17.4, 0.3, -1.4), 0.8); fx(T_BEGAN + 0.26, 'smoke', () => pw(-17.8, 0.3, -5.2), 0.8); fx(T_BEGAN + 0.1, 'dust', () => pw(-9.6, 0.1, -3.2), 0.9);
  // A3b: tracking low alongside: the green leader wobbles, the fan car sits right behind, flat on the road
  const xb = (t) => 6 + 14 * (t - T_NIKI);   // past the finish line (no grid slots), the camera at 14 m/s: the ground never pops between frames
  shot(T_NIKI, 'swe', camT(T_NIKI, (t) => { const x = xb(t); return { p: pw(x + 2.2, 0.55, 2.2 - 0.4 * lin(T_NIKI, T_SWEPT, t)), l: pw(x + 0.6, 0.6, -2.2), fov: 44 }; }), (u, t) => {
    const x = xb(t), wob = 0.12 * Math.sin(t * 6.3), gl = ease(T_GLUED - 0.1, T_GLUED + 0.3, t);
    drive(GREEN, RIVAL, HELMG, t, pw(x + 4.6, 0, -2.2 + wob), { ry: -0.05 * Math.cos(t * 6.3), speed: VX, dist: VX * t, steer: 0.1 * Math.cos(t * 6.3), shake: 1, ex: 'angry' });
    drive(CAR, LAUDA, HELM, t, pw(x, 0, -2.0), { speed: VX, dist: VX * t, squat: 0.85 + 0.15 * gl, ex: [[-9, 'focus'], [T_GLUED, 'grin']] }); },
    O({ place: 'swe78', half: 8, focusOn: LAUDA, crowd: 0.8 }));
  // A3c: the camera holds by the wall as the fan car pulls out and sweeps past the leader
  const xc = (t) => -14 + VX * (t - T_SWEPT);
  shot(T_SWEPT - 0.12, 'swe', camT(T_SWEPT - 0.12, (t) => ({ p: pw(-6 + 2 * lin(T_SWEPT, TB(4), t), 0.55, 1.2), l: pw(clamp(xc(t) + 2, -16, 6), 0.6, -3.2), fov: 44 })), (u, t) => {
    const x = xc(t), k = ease(T_SWEPT - 0.1, T_SWEPT + 0.5, t); drive(GREEN, RIVAL, HELMG, t, pw(x + 4.5 - 7.0 * k, 0, -2.2), { speed: VX - 6 * k, dist: x, shake: 1, ex: [[-9, 'angry'], [T_SWEPT + 0.35, 'shock'], [T_SWEPT + 0.75, 'angry'], [T_SWEPT + 1.15, 'pain']] });
    drive(CAR, LAUDA, HELM, t, pw(x, 0, lerp(-2.2, -5.2, ease(T_SWEPT - 0.15, T_SWEPT + 0.2, t))), { ry: 0.12 * Math.sin(PI * lin(T_SWEPT - 0.15, T_SWEPT + 0.3, t)), speed: VX, dist: x, squat: 1, stones: 0.7, ex: 'laugh' }); },
    O({ place: 'swe78', half: 10, focusOn: LAUDA, crowd: 0.9 }));
}

// ================================================================ [4] stones at the cars behind; "It's like a giant vacuum cleaner!"; won by thirty seconds
const T_DRIVERS = TB(4) - 0.04, T_SPRAY = wt(4, 'spraying', 0.35), T_STONES = wt(4, 'stones', 0.45), T_ITS = wt(4, "It's", 0.52), T_LAUDA4 = wt(4, 'Lauda', 0.78), T_THIRTY = wt(4, 'thirty', 0.9);
{ // A4a: behind the fan car: grit and stones pour out of the fan at the red car behind; its driver ducks
  const vx = 30, xa = (t) => -40 + vx * (t - T_DRIVERS);
  shot(T_DRIVERS, 'swe', camT(T_DRIVERS, (t) => { const x = xa(t); return { p: pw(x - 7.5, 1.0, -0.8), l: pw(x - 1.5, 0.55, -2.6), fov: 42 }; }), (u, t) => {
    const x = xa(t); drive(CAR, LAUDA, HELM, t, pw(x, 0, -2.6), { speed: vx, dist: x, squat: 1, stones: 1, ex: 'grin' });
    const duck = ease(T_SPRAY - 0.2, T_SPRAY + 0.1, t); drive(REDC, RED, HELMR, t, pw(x - 4.2, 0, -2.5 + 0.1 * Math.sin(t * 5)), { speed: vx, dist: x, shake: 1, ex: [[-9, 'angry'], [T_SPRAY, 'shock'], [T_STONES, 'pain'], [T_STONES + 0.45, 'angry']], sit: { lean: -0.25 * duck, hl: duck > 0.5 ? [-0.3, 1.75, 0.35] : undefined } }); },
    O({ place: 'swe78', half: 8, focusOn: RED, crowd: 0.8, kicks: [[T_STONES, 2]] }));
  fx(T_STONES + 0.02, 'impact', () => pw(xa(T_STONES + 0.02) - 3.3, 0.9, -2.5), 0.6);
  // A4b THUMBNAIL (held still 0.5 s before he speaks): in the pit lane, the leader's driver by the fan, furious, pointing at it: "It's like a giant vacuum cleaner!"
  const TH0 = T_ITS - 0.75, RP = BW(-2.15, 0, -1.32);
  shot(TH0, 'swe', camT(TH0, (t) => (t < T_ITS - 0.05 ? { p: BW(-4.1, 1.2, -3.0), l: BW(-2.0, 1.0, -0.7), fov: 44 } : dolly(BW, t, T_ITS - 0.05, T_LAUDA4, [-4.1, 1.2, -3.0], [-3.3, 1.42, -2.35], [-2.0, 1.0, -0.7], [-2.1, 1.3, -1.2], 44))), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 1.2 * t, ex: [[-9, 'smug'], [T_ITS + 0.5, 'grin'], [T_LAUDA4 - 0.45, 'smug']], sit: { look: 0.3 } });
    const held = t < T_ITS - 0.05, j = act(t, T_ITS, 0, 1, { wind: 0.25, settle: 0.3 }), j2 = act(t, wt(4, 'vacuum', 0.65), 0, 1, { wind: 0.2, settle: 0.3 });
    if (!held) RIVAL.setTalk(X.talk('rival'));
    H(RIVAL).pose(cam, t, [[-9, 'angry'], [T_ITS + 0.3, 'shock'], [wt(4, 'vacuum', 0.65), 'angry'], [wt(4, 'vacuum', 0.65) + 0.5, 'stern']], { pose: 'point', at: RP, ry: -PI * 0.78, fwd: held ? 0.1 : 0.1 + 0.08 * j2, lean: held ? -0.05 : -0.05 + 0.06 * Math.sin(t * 4), nod: held ? 0 : 0.05 * j, tilt: held ? 0.08 : 0.08 - 0.05 * j2, feet: [RP.clone().add(V(-0.12, 0, 0.08)), RP.clone().add(V(0.14, 0, -0.06))], hands: [held ? null : BW(-2.55 + 0.1 * j2, 1.1 + 0.2 * j, -1.6), BW(-1.75 - 0.08 * j, 1.05 + 0.06 * j, -0.9)] });
    put(HELMG, RIVAL.handWorld('l', V()).add(V(0, -0.05, 0.05)), [0.2, 0.6, 0]); },
    O({ place: 'swe78', half: 3, focusOn: RIVAL, crowd: 0.4 }));
  // A4c: from the pit wall: the fan car takes the chequered flag alone; the crew leaps up on the wall
  const xw = (t) => -25 + 34 * (t - T_LAUDA4);
  shot(T_LAUDA4 - 0.08, 'swe', camT(T_LAUDA4 - 0.08, (t) => dolly(pw, t, T_LAUDA4 - 0.08, TB(5), [7.5, 2.7, 7.4], [6.6, 2.6, 7.2], [-2, 0.6, -1.5], [1.2, 0.7, -1.8], 46), 'ws'), (u, t) => {
    const x = xw(t); drive(CAR, LAUDA, HELM, t, pw(x, 0, -3.2), { speed: 34, dist: x, squat: 0.9, ex: [[-9, 'focus'], [T_THIRTY, 'laugh']], sit: { hr: t > T_THIRTY ? 'fist' : undefined } }); PITS.userData.marshalFlag('chequered');
    [[MECH[0], 0.2], [MECH[1], 1.4]].forEach(([c, xx], j) => { const p = pw(xx, 0.13, 4.25), T = T_THIRTY - 0.15 + 0.08 * j, hop = Math.max(0, Math.sin((t - T) * 8.5)) * 0.2 * (t > T ? 1 : 0);
      H(c).pose(cam, t, [[-9, 'focus'], [T, 'laugh']], { pose: t > T ? 'cheer' : 'idle', at: p, ry: fc(p), dy: hop - 0.05 * act(t, T, 0, 1), feet: [p.clone().add(V(-0.13, hop, 0)), p.clone().add(V(0.13, hop, 0))] }); }); },
    O({ place: 'swe78', half: 10, focusOn: LAUDA, dofType: 'ws', crowd: (t) => (t > T_THIRTY ? 1 : 0.8) }));
}
CHIPS.push([T_THIRTY - 0.1, TB(5) - 0.1, 'WON BY *34* SECONDS']);

// ================================================================ [5] the question: the winning car back in its garage; why never again?
const T_SO5 = TB(5) - 0.04, T_NEVER = wt(5, 'never', 0.75), T_AGAIN5 = wt(5, 'again', 0.95);
const GAR = PM.heroGarage, GW = (x, y, z) => pw(GAR.x + x, y, GAR.z + z);
{ // A5a (crossfade): push in slowly from the pit lane into the garage: the car under the lights, the driver with his helmet, shrugs on 'never'
  shot(T_SO5, 'swe', camT(T_SO5, (t) => dolly(GW, t, T_SO5, TB(6), [2.6, 1.35, -5.6], [2.2, 1.3, -4.8], [0.4, 0.95, -0.6], [0.35, 0.95, -0.6], 42)), (u, t) => {
    carAt(CAR, GW(-0.3, 0, 0.4), 0, t, { fan: 0.3 * t });
    const sh = act(t, T_NEVER, 0, 1, { settle: 0.35 }) * (1 - ease(T_AGAIN5 + 0.4, T_AGAIN5 + 0.8, t)), P = GW(0.9, 0, -1.2);
    H(LAUDA).pose(cam, t, [[-9, 'sad'], [T_NEVER - 0.1, 'sceptical'], [T_AGAIN5, 'resigned']], { pose: sh > 0.2 ? 'shrug' : 'idle', at: P, ry: fc(P, 0.3), tilt: 0.1 * sh, nod: 0.04 * Math.sin(t * 2), feet: [P.clone().add(V(-0.13, 0, 0)), P.clone().add(V(0.13, 0, 0))], hands: [null, sh > 0.2 ? null : LAUDA.root.localToWorld(V(0.34, 0.95, 0.2))] });
    put(HELMH, cl(CAR, -0.55, 0.62, -0.55), [0, 0.4, 0]);   // the helmet rests on the sidepod all shot (no jump from the hand)
    stand(MECH[0], GW(-1.9, 0, -0.9), fc(GW(-1.9, 0, -0.9)), 'bored', t, { pose: 'hips' }); },
    O({ place: 'swe78', half: 5, xf: true, focusOn: LAUDA, crowd: 0.3 }));
  fx(T_AGAIN5 + 0.05, 'sparkle', () => GW(0.9, 2.2, -1.2), 0.6);
}

// ================================================================ [6] You see: the air pulled out from under, the skirts seal it, the harder it is sucked down, every corner
const T_YOU = TB(6) - 0.04, T_PULLED = wt(6, 'pulled', 0.1), T_FLAPS = wt(6, 'Flaps', 0.32), T_SEALED = wt(6, 'sealed', 0.4), T_FASTER1 = wt(6, 'faster', 0.58), T_HARDER = wt(6, 'harder', 0.7), T_SUCKED6 = wt(6, 'sucked', 0.75), T_FASTER2 = wt(6, 'faster', 0.85, 2);
const ARROWS = { on: 0, pts: null, k: 0 };
{ // A6a (crossfade): low side view in the pit lane: the air streaks in under the car and out of the fan
  shot(T_YOU, 'swe', camT(T_YOU, (t) => dolly(BW, t, T_YOU, T_FLAPS, [-1.3, 0.75, -5.4], [-1.9, 0.7, -4.7], [-1.6, 0.3, 0], [-2.0, 0.3, 0], 66)), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 7.0 * t, fanV: 16, squat: 0.6 * ease(T_PULLED, T_PULLED + 0.5, t), air: ease(T_YOU + 0.1, T_PULLED + 0.1, t), ex: 'focus', sit: { look: 0.7 } });
    stand(MECH[2], BW(-3.4, 0, -1.2), fc(BW(-3.4, 0, -1.2), 0.5), [[-9, 'focus'], [T_PULLED, 'surprised']], t, { pose: 'point' }); },
    O({ place: 'swe78', half: 4, xf: true, focusOn: null, crowd: 0.3 }));
  // A6b: very low along the sidepod: the sliding flaps glow where they seal against the ground
  shot(T_FLAPS - 0.05, 'swe', camT(T_FLAPS - 0.05, (t) => dolly(BW, t, T_FLAPS - 0.05, T_FASTER1 - 0.1, [1.6, 0.22, -1.9], [1.3, 0.2, -1.75], [-1.0, 0.08, -0.78], [-1.2, 0.08, -0.78], 40)), (u, t) => {
    drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 7.0 * t, fanV: 16, squat: 0.6, skirt: ease(T_FLAPS, T_SEALED, t) * (0.8 + 0.2 * Math.sin(t * 9)), air: 0.6, ex: 'focus' }); },
    O({ place: 'swe78', half: 3, focusOn: null, crowd: 0.3 }));
  // A6c: front three-quarter: the faster the fan spins, the lower the car goes; big arrows press it down
  const RUN = (t) => ease(T_FASTER1 - 0.1, T_SUCKED6 + 0.2, t);
  shot(T_FASTER1 - 0.1, 'swe', camT(T_FASTER1 - 0.1, (t) => dolly(BW, t, T_FASTER1 - 0.1, T_FASTER2, [3.0, 1.05, -3.2], [1.9, 0.8, -2.4], [-0.3, 0.45, 0], [-0.5, 0.4, 0], 42)), (u, t) => {
    const k = RUN(t); drive(CAR, LAUDA, HELM, t, BW(0, 0, 0), { fan: 3 * t + 14 * k * (t - T_FASTER1), fanV: 3 + 28 * k, squat: 0.2 + 0.85 * k + 0.12 * k * Math.sin(t * 8.5), shake: k, air: 0.4 + 0.6 * k, ex: [[-9, 'focus'], [T_HARDER, 'grin']] });
    ARROWS.on = 1; ARROWS.k = k; ARROWS.pts = [cl(CAR, 1.0, 1.35, 0), cl(CAR, -0.9, 1.35, 0)]; },
    O({ place: 'swe78', half: 4, focusOn: LAUDA, crowd: 0.3 }));
  // A6d: on the track: flat out, nose down, grit flying, the camera running with it
  const xd = (t) => 40 + 36 * (t - T_FASTER2);
  shot(T_FASTER2 - 0.04, 'swe', camT(T_FASTER2 - 0.04, (t) => { const x = xd(t); return { p: pw(x + 4.5, 0.5, -0.2), l: pw(x - 0.3, 0.55, -3.0), fov: 44 }; }), (u, t) => {
    const x = xd(t); drive(CAR, LAUDA, HELM, t, pw(x, 0, -3.0), { speed: 36, dist: x, squat: 1, stones: 0.6, steer: 0.08, ex: 'grin' }); },
    O({ place: 'swe78', half: 8, focusOn: LAUDA, crowd: 0.8 }));
}
// every act outside A6c clears the arrows (A6c sets them inside its own act)
X.afterAct = [...(X.afterAct || []), (t) => { if (!(t >= T_FASTER1 - 0.1 && t < T_FASTER2 - 0.04)) ARROWS.on = 0; }];

// ================================================================ [7] the analogy: a vacuum cleaner stuck to the carpet; try lifting it while it runs
const T_LIKE = TB(7) - 0.04, T_STUCK = wt(7, 'stuck', 0.35), T_TRY = wt(7, 'Try', 0.55), T_LIFT = wt(7, 'lifting', 0.65), T_RUNNING = wt(7, 'running', 0.92);
{ const RX = -2.0, RZ = 0.7, MP = kw(RX - 0.05, 0, RZ - 0.62);   // the man stands behind the vacuum (toward -z), facing +z and the camera
  shot(T_LIKE, 'kit', camT(T_LIKE, (t) => snap(dolly(kw, t, T_LIKE, TB(8), [RX + 0.9, 1.25, RZ + 3.3], [RX + 0.6, 1.15, RZ + 2.8], [RX, 0.75, RZ - 0.2], [RX, 0.7, RZ - 0.2], 40), t, T_LIFT, 4)), (u, t) => {
    put(RUG, kw(RX, 0, RZ)); VAC.userData.run(t, 1);
    // pushing it to and fro; on 'Try' he grips and heaves, strains (it will not come up), the rug lifts with it; then it wins and he sags
    const swing = t < T_TRY ? 0.22 * Math.sin((t - T_LIKE) * 4.2) * (1 - ease(T_TRY - 0.3, T_TRY, t)) : 0, heave = ease(T_TRY + 0.1, T_LIFT + 0.2, t), tr = strain(t, T_LIFT, T_RUNNING + 0.3, 0.03), give = ease(T_RUNNING + 0.2, T_RUNNING + 0.55, t);
    const lift = 0.05 * heave * (1 - give) + 0.02 * ring(t, T_RUNNING + 0.3, 3, 0.15);
    const vp = kw(RX + swing * 0.3, Math.max(0, lift), RZ + 0.02 + swing); put(VAC, vp, [-0.32 + 0.12 * heave * (1 - give), 0, 0]);
    RUG.userData.pull(clamp(lift / 0.05), swing * 0.3, 0.02 + swing);
    const gp = VAC.localToWorld(VAC.userData.grip.clone());
    H(MAN).pose(cam, t, [[-9, 'happy'], [T_STUCK, 'sceptical'], [T_TRY, 'focus'], [T_LIFT, 'pain'], [T_RUNNING + 0.3, 'shock'], [T_RUNNING + 0.9, 'angry']], { at: MP.clone().add(V(0, 0, swing * 0.6)), ry: 0, fwd: 0.12 + 0.2 * heave * (1 - give) - 0.1 * give + tr, dy: -0.12 * heave + 0.05 * give, lean: tr * 0.6, nod: 0.1 * heave,
      feet: [kw(RX - 0.2, 0, RZ - 0.66), kw(RX + 0.14, 0, RZ - 0.56 + swing * 0.5)], hands: [gp.clone().add(V(-0.08, 0, 0)), gp.clone().add(V(0.08, 0, 0))] }); },
    O({ place: 'kitchen78', half: 4, xf: true, focusOn: MAN, kicks: [[T_RUNNING + 0.3, 2]] }));
  fx(T_RUNNING + 0.32, 'impact', () => kw(RX, 0.2, RZ), 0.5);
}

// ================================================================ [8] payoff: legal that day; the bosses were furious; pulled out after one race; the rules changed; raced once, won once
const T_WIN8 = TB(8) - 0.04, T_LEGAL = wt(8, 'legal', 0.2), T_BUT8 = wt(8, 'But', 0.28), T_FURIOUS = wt(8, 'furious', 0.4), T_SO8 = wt(8, 'so', 0.42), T_PULLED8 = wt(8, 'pulled', 0.5), T_RULES = wt(8, 'rules', 0.62), T_GOOD = wt(8, 'good', 0.8), T_RACED = wt(8, 'raced', 0.85);
{ // A8a (crossfade): on the pit wall the driver heaves the trophy up; the official nods over his clipboard: legal
  const WP = pw(B.x - 1.2, 0.13, 4.2);
  shot(T_WIN8, 'swe', camT(T_WIN8, (t) => dolly(pw, t, T_WIN8, T_BUT8, [B.x - 0.4, 1.45, 7.6], [B.x - 0.8, 1.4, 7.0], [B.x - 1.2, 1.5, 4.2], [B.x - 1.2, 1.55, 4.2], 42)), (u, t) => {
    const up = act(t, T_WIN8 + 0.45, 0, 1, { wind: 0.25, settle: 0.4 }), tr = strain(t, T_WIN8 + 0.1, T_WIN8 + 0.35, 0.02);
    const pump = up > 0.5 ? Math.max(0, Math.sin((t - T_WIN8 - 0.9) * 7.5)) * ease(T_WIN8 + 0.9, T_WIN8 + 1.1, t) : 0, hy = lerp(1.3, 1.95, up) + 0.12 * pump, hp = WP.clone().add(V(0.1 * Math.sin((t - T_WIN8) * 3.7) * ease(T_WIN8 + 0.9, T_WIN8 + 1.2, t), hy - 0.13, 0.12));
    H(LAUDA).pose(cam, t, [[-9, 'focus'], [T_WIN8 + 0.35, 'laugh'], [T_LEGAL, 'grin']], { at: WP, ry: fc(WP), fwd: tr - 0.08 * up, dy: -0.06 * (1 - up), feet: [WP.clone().add(V(-0.14, 0, 0)), WP.clone().add(V(0.14, 0, 0))], hands: [hp.clone().add(V(-0.12, 0, 0)), hp.clone().add(V(0.12, 0, 0))] });
    put(TROPHY, hp.clone().add(V(0, -0.18, 0)));
    const OPt = pw(B.x + 0.2, 0.13, 4.25);
    stand(OFF, OPt, fc(OPt, 0.3), [[-9, 'neutral'], [T_LEGAL - 0.2, 'kind']], t, { nod: 0.12 * Math.sin(Math.max(0, t - T_LEGAL) * 7) * (t > T_LEGAL && t < T_LEGAL + 0.9 ? 1 : 0), still: true });
    put(CLIP, OFF.handWorld('l', V()).add(V(0, 0.04, 0.05)), [0.9, 0.4, 0]);
    stand(MECH[0], pw(B.x - 2.6, 0.13, 4.25), fc(pw(B.x - 2.6, 0.13, 4.25), -0.3), 'laugh', t, { pose: 'cheer' }); },
    O({ place: 'swe78', half: 5, xf: true, focusOn: LAUDA, crowd: 0.9 }));
  fx(T_WIN8 + 0.55, 'sparkle', () => WP.clone().add(V(0, 2.0, 0.1)), 0.7);
  // A8b: three rival team bosses storm up the pit lane at the boss, jabbing fingers
  const BP8 = BW(1.0, 0, -1.7);
  shot(T_BUT8 - 0.04, 'swe', camT(T_BUT8 - 0.04, (t) => snap(dolly(BW, t, T_BUT8 - 0.04, T_SO8, [1.9, 1.5, -5.5], [1.6, 1.5, -4.6], [1.85, 1.0, -1.4], [1.4, 1.3, -1.6], 58), t, T_FURIOUS, 8, 0.18)), (u, t) => {
    carAt(CAR, BW(0, 0, 0), 0, t, { fan: 0.3 * t });
    H(BOSS).pose(cam, t, [[-9, 'smug'], [T_FURIOUS - 0.1, 'stern'], [T_FURIOUS + 0.35, 'sceptical'], [T_FURIOUS + 0.75, 'bored']], { at: BP8, ry: fc(BP8, 0.4), fwd: -0.12 * act(t, T_FURIOUS, 0, 1), feet: [BP8.clone().add(V(-0.13, 0, 0)), BP8.clone().add(V(0.13, 0, 0))] });
    BOSSES.forEach((c, j) => { const a = BW(5.4 + 0.5 * j, 0, -3.6 + 1.1 * j), b = BW(2.2 + 0.4 * j, 0, -2.0 + 0.62 * j), t0 = T_BUT8 + 0.05 * j, t1 = T_FURIOUS - 0.05 + 0.1 * j;
      if (t < t1) walk(c, a, b, t0, t1, t, 'angry', { ryEnd: -PI / 2 - 0.3, gain: 1.3 });
      else { const jab = act(t, t1 + 0.15 + 0.12 * j, 0, 1, { wind: 0.2, settle: 0.25 }) + act(t, t1 + 0.6 + 0.12 * j, 0, 1, { wind: 0.2, settle: 0.25 }) * 0.8;
        H(c).pose(cam, t, 'angry', { pose: 'point', at: b, ry: -PI / 2 - 0.3, fwd: 0.08 + 0.1 * jab, nod: 0.06 * jab, feet: [b.clone().add(V(0, 0, -0.13)), b.clone().add(V(-0.05, 0, 0.13))] }); } }); },
    O({ place: 'swe78', half: 6, focusOn: BOSS, crowd: 0.5 }));
  // A8c: the boss waves it away; the mechanics heave the car backward into the garage
  const PB0 = T_PULLED8 - 0.1, PB1 = PB0 + 0.45, PBE = T_RULES - 0.15;
  const backZ = track([[PB0, 0], [PB1, 0.03, EZ.in], [PB1 + 0.5, 0.9, EZ.in], [PBE, 4.4, EZ.out]]);
  shot(T_SO8 - 0.04, 'swe', camT(T_SO8 - 0.04, (t) => dolly(BW, t, T_SO8 - 0.04, T_RULES, [4.0, 1.7, -4.8], [3.2, 1.9, -4.6], [0, 0.8, 1.2], [0, 0.8, 2.6], 44), 'ws'), (u, t) => {
    const z = backZ(t) + 0.03 * ring(t, PBE, 2.2, 0.25); carAt(CAR, BW(0, 0, z), PI / 2, t, { fan: 0.2 * t, dist: z });
    const wave = act(t, T_SO8 + 0.1, 0, 1, { settle: 0.3 }) * (1 - ease(T_PULLED8 + 0.5, T_PULLED8 + 0.9, t));
    stand(BOSS, BW(1.6, 0, -1.6), fc(BW(1.6, 0, -1.6), 0.3), [[-9, 'resigned'], [T_PULLED8, 'sad']], t, { pose: wave > 0.2 ? 'wave' : 'idle', still: true, tilt: -0.08 });
    [[0, -0.5], [1, 0.5]].forEach(([i, dx]) => { const c = MECH[i], tr = strain(t, PB0, PB1 + 0.15, 0.02), q = ease(PBE - 0.2, PBE + 0.3, t), s = Math.max(0, z);
      const hands = [BW(dx - 0.1, 0.32, z - 2.08), BW(dx + 0.1, 0.32, z - 2.08)], feet = stepFeet(BW(dx, 0, -2.75), V(0, 0, 1), V(1, 0, 0), s, 0.55);
      H(c).pose(cam, t, [[-9, 'focus'], [PB0, 'pain'], [PB1 + 0.3, 'focus'], [PBE, 'sad']], { at: BW(dx, 0, z - 2.7), ry: 0, fwd: lerp(0.55, 0.1, q) + tr, dy: -0.1 * (1 - q), nod: 0.15, feet: q > 0.9 ? null : feet, hands: q > 0.7 ? [null, null] : hands }); }); },
    O({ place: 'swe78', half: 7, focusOn: MECH[0], dofType: 'ws', crowd: 0.4 }));
  // A8d (crossfade): the rules room: the official slams the rule book down and stamps NO FANS across the page
  const TBP = RM.table, SL = T_RULES + 0.2, ST8 = T_GOOD - 0.15;
  shot(T_RULES - 0.04, 'rules', camT(T_RULES - 0.04, (t) => snap(dolly(rw, t, T_RULES - 0.04, T_RACED, [TBP.x + 0.5, 1.75, TBP.z + 2.3], [TBP.x + 0.3, 1.6, TBP.z + 1.9], [TBP.x, 0.95, TBP.z - 0.2], [TBP.x, 0.9, TBP.z - 0.1], 40), t, ST8, 5)), (u, t) => {
    const P = rw(RM.official.x, 0, RM.official.z - 0.16), drop = SL - 0.12, bookY = t < drop ? 0.45 : fall(t - drop, 0.45, 0.0, [0.05]);
    const bp = rw(TBP.x, TBP.y + Math.max(0, bookY), TBP.z + 0.05); put(BOOK, bp); BOOK.userData.set({ stamp: ease(ST8 + 0.02, ST8 + 0.12, t) });
    const st = act(t, ST8, 0, 1, { wind: 0.3, wt: 0.25, settle: 0.3 }), before = t < drop;
    H(OFF).pose(cam, t, [[-9, 'stern'], [SL, 'angry'], [ST8 + 0.1, 'smug']], { at: P, ry: 0, fwd: 0.08 + 0.06 * st, nod: 0.1, feet: [P.clone().add(V(-0.14, 0, 0)), P.clone().add(V(0.14, 0, 0))],
      hands: before ? [bp.clone().add(V(-0.3, 0.04, 0)), bp.clone().add(V(0.3, 0.04, 0))] : [null, rw(TBP.x + 0.17, TBP.y + 0.12 + (0.35 + 0.3 * ease(SL + 0.3, ST8 - 0.35, t)) * (1 - st), TBP.z + 0.05)], tilt: 0.08 * Math.sin(t * 5.5) * (1 - ease(ST8 - 0.3, ST8, t)) }); },
    O({ place: 'rules78', half: 3, xf: true, focusOn: OFF, kicks: [[SL, 3], [ST8 + 0.1, 3]] }));
  fx(SL, 'impact', () => rw(TBP.x, TBP.y + 0.1, TBP.z), 0.7); fx(ST8 + 0.1, 'impact', () => rw(TBP.x + 0.17, TBP.y + 0.1, TBP.z), 0.6);
  // A8e (crossfade): the garage: the driver sets the one trophy on the car's nose and steps back
  const PUT = T_RACED + 0.3;
  shot(T_RACED - 0.05, 'swe', camT(T_RACED - 0.05, (t) => dolly(GW, t, T_RACED - 0.05, TB(9), [1.1, 1.35, -4.3], [1.0, 1.3, -3.95], [1.3, 0.8, -0.2], [1.0, 0.8, -0.2], 48)), (u, t) => {
    carAt(CAR, GW(-0.3, 0, 0.4), 0, t, { fan: 0 });
    const k = ease(T_RACED - 0.05, PUT, t), back = ease(PUT + 0.2, PUT + 0.8, t), P = GW(1.55 - 0.15 * back, 0, -0.55 - 0.35 * back);
    const nose = GW(1.45, 0.3, 0.4), hp = P.clone().add(V(-0.35, 1.05, 0.15)).lerp(nose.clone().add(V(0, 0.2, 0)), k);
    H(LAUDA).pose(cam, t, [[-9, 'sad'], [PUT, 'kind'], [PUT + 0.6, 'smug']], { at: P, ry: fc(P, 0.5), fwd: 0.3 * k * (1 - back), feet: [P.clone().add(V(-0.13, 0, 0)), P.clone().add(V(0.13, 0, 0))], hands: back > 0 ? [null, null] : [hp.clone().add(V(-0.1, 0, 0)), hp.clone().add(V(0.1, 0, 0))] });
    put(TROPHY, k < 1 ? hp.clone().add(V(0, -0.2, 0)) : nose.clone().add(V(0, 0.004 * Math.max(0, ring(t, PUT, 4, 0.1)), 0))); },
    O({ place: 'swe78', half: 4, xf: true, focusOn: LAUDA, crowd: 0.2 }));
}
CHIPS.push([T_RACED, TB(9) - 0.1, '*1* RACE, *1* WIN']);

// ================================================================ [9] the closing question: beside the car, the fan winding down; he turns to us
const T_WOULD = TB(9) - 0.04;
{ const P = GW(1.2, 0, -1.0);
  shot(T_WOULD, 'swe', camT(T_WOULD, (t) => dolly(GW, t, T_WOULD, DUR, [2.8, 1.45, -4.2], [2.5, 1.42, -3.7], [0.9, 1.0, -0.5], [0.9, 1.0, -0.5], 42)), (u, t) => {
    const s = Math.max(0, t - T_WOULD); carAt(CAR, GW(-0.3, 0, 0.4), 0, t, { fan: 2.0 * s - 0.6 * Math.min(s, 1.6) ** 2 });
    const turn = act(t, T_WOULD + 0.25, 0, 1, { settle: 0.35 }); H(LAUDA).pose(cam, t, [[-9, 'smug'], [T_WOULD + 0.5, 'sceptical'], [T_WOULD + 1.4, 'grin']], { pose: t > T_WOULD + 0.9 ? 'shrug' : 'idle', at: P, ry: fc(P, lerp(1.3, 0.15, turn)), tilt: 0.1 * Math.sin(t * 2), feet: [P.clone().add(V(-0.13, 0, 0)), P.clone().add(V(0.13, 0, 0))] });
    put(TROPHY, GW(1.15, 0.3, 0.4)); },
    O({ place: 'swe78', half: 4, focusOn: LAUDA, crowd: 0.2 }));
}
CHIPS.push([T_WOULD + 0.1, DUR + 1, '*BAN* IT?']);

// ---------------------------------------------------------------- chips and overlay (the down arrows in A6c)
{ const prev = X.chipFn; X.chipFn = (t) => { for (const [a, b, s] of CHIPS) if (t >= a - 0.05 && t < b) return [s, clamp((t - a + 0.05) / 0.12) * clamp((b - t) / 0.15)]; return prev ? prev(t) : null; }; }
X.hookLabel = (t) => ({ html: 'WHY A <b>FAN</b>?', show: t < T_THIS - 0.05, scale: 0.7 + 0.3 * clamp(t / 0.18) });
const downArrow = (ctx, x, y, L, w, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; const l = L * k, hd = Math.min(60, l * 0.5); ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, l - hd); ctx.lineTo(w * 1.4, l - hd); ctx.lineTo(0, l); ctx.lineTo(-w * 1.4, l - hd); ctx.lineTo(-w / 2, l - hd); ctx.closePath();
  ctx.lineWidth = 14; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = '#ff4a2a'; ctx.fill(); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); if (!ARROWS.on || !ARROWS.pts) return; const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H]; };
  ARROWS.pts.forEach((p, i) => { const [x, y] = pr(p), k = clamp(ARROWS.k * 1.3 - i * 0.2), bob = 10 * Math.sin(t * 8 + i); downArrow(ctx, x, y - 130 - 110 * ARROWS.k + bob, 130 + 110 * ARROWS.k, 30, k); }); }; }
}
