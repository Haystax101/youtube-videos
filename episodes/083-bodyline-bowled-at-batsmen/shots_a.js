// Ep 083 shots, beats 0-5 (0 to TB(6)). build(X) pushes this part's shots with X.shot() in time order; every event is keyed to words (wt)
// and every pose, camera and prop value is a pure function of t. Every act starts with reset(). Every mover uses weight.js: walkers get
// carry() straight after walkTo/place, hits get a frozen beat then the reaction through heavy().pose, the bowling arm and the bat go
// through act()/spring(). Sets: durban1939.js kingsmead (the 1933 ground: scoreboard AUSTRALIA v ENGLAND), gridiron1916.js office16
// (the committee room), props from bodyline1933.js. Shared setup lives on X.P083 for shots_b.js.
import * as DB from '../../prototypes/ricks-look/durban1939.js';
import * as OV from '../../prototypes/ricks-look/oval1933.js';
import * as BL from '../../prototypes/ricks-look/bodyline1933.js';
import * as G16 from '../../prototypes/ricks-look/gridiron1916.js';
import { E as WE, track, ring, drag, fall, act, spring, carry, heavy } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, fx, DUR, cam, makeSticky } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PI = Math.PI, NB = X.TL.beats.length;
const P = (X.P083 = {});
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => { const c = fn(t0 + sec); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
// orbit of eye P round look point L (set coords through W) over [ta, tb]: dAz radians, push = share of the distance closed, o.dl drifts the look point
const arcC = (W, t, ta, tb, L, Pp, dAz, push, o = {}) => { const k = clamp((t - ta) / (tb - ta)), u = k - 0.5, a = u * dAz, s = 1 - push * u, c = Math.cos(a), sn = Math.sin(a), rx = Pp[0] - L[0], rz = Pp[2] - L[2], dl = o.dl || [0, 0, 0];
  return { p: W(L[0] + s * (rx * c + rz * sn), L[1] + s * (Pp[1] - L[1]) + (o.rise || 0) * u, L[2] + s * (-rx * sn + rz * c)), l: W(L[0] + dl[0] * u, L[1] + dl[1] * u, L[2] + dl[2] * u), fov: o.fov ?? 40 }; };
const snapIn = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const S_ = (place, o = {}) => ({ place, noFit: true, noDutch: true, live: 0, ...o });
const pop = (T0, t, d = 0.22) => { const k = clamp((t - T0) / d); return k <= 0 ? 0 : k < 1 ? k * (1 + 0.35 * Math.sin(k * PI)) : 1; };

// ---------------------------------------------------------------- light: a hot, clear Australian summer afternoon (not washed out: exp under 0.9)
const vn = (x, y, z) => V(x, y, z).normalize();
Object.assign(X.LOOK, {
  adel: { base: 'day', sky: ['#3c7bcf', '#86b6e6', '#d0e0ec', '#fbe9c6'], fog: ['#b4c6d6', 70, 900], exp: 0.80, dir: vn(0.86, 0.50, 0.10), sun: [3.9, 3.15, 2.15], amb: [[0.34, 0.42, 0.66], [0.22, 0.22, 0.17]], haze: 0,
    cast: { tint: [1.34, 1.27, 1.17], amb: '#b9b4d6', rim: '#ffe9b0', lit: [1.22, 1.11, 0.94], shade: [0.56, 0.55, 0.74], side: 0.16, form: 0.55 }, clouds: 'day', dust: 0, mist: '#ffffff' },
  room33: { base: 'day', fog: ['#2e2620', 20, 80], exp: 0.9, dir: vn(0.8, 0.42, 0.25), sun: [3.0, 2.4, 1.7], amb: [[0.30, 0.26, 0.26], [0.18, 0.13, 0.11]], haze: 0.03, windows: [{ c: [4, 1.75, -0.6], u: [0, 0, 1], v: [0, 1, 0], n: [-1, 0, 0], w: 1.6, h: 1.5, col: [1.15, 1.0, 0.78] }], bounce: { p: [-0.5, 0.4, -1], col: [0.5, 0.35, 0.22] },
    cast: { tint: [0.96, 0.86, 0.76], amb: '#8a7298', rim: '#ffd89a', lit: [1.36, 1.12, 0.9], shade: [0.48, 0.4, 0.58], side: 0.32, form: 0.95 }, dust: 0 } });
X.makeEnv && X.makeEnv();

// ---------------------------------------------------------------- sets
const GROUND = X.SETS.adel33 || X.addSet('adel33', await OV.oval(THREE, { seed: 33 })); GROUND.userData.cam = cam;
const GU = GROUND.userData, GM = GU.marks, GW = (x, y, z) => wp(GROUND, V(x, y, z)), H = DB.HALF;
const ROOM = X.SETS.room33 || X.addSet('room33', await G16.office16(X)); const RW = (x, y, z) => wp(ROOM, V(x, y, z)), RM = ROOM.userData.marks;
P.sets = { GROUND, ROOM }; P.GW = GW; P.RW = RW;

// ---------------------------------------------------------------- cast (flat sticky people, rich faces)
const mk = (spec, name, kind) => { const c = X.addCast(makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; if (kind) DB.dress(X, c, kind); return c; };
const KA = ['#1f5a34', '#d8a62c'], KE = ['#1f2f5a', '#b3262a'], FL_ = (sp, k) => ({ ...BL.flannels(sp, k), steam: false });
// a suit or coat with full-width sleeves and trousers (no bare sticks)
const SU_ = (sp, leg) => ({ ...sp, steam: false, limbC: '#dccac8', handR: 1.9, sleeveR: 0.036, sleeveTo: 0.88, trousers: { c: leg || sp.legC || '#3a3a44' } }); P.SU = SU_;
const BRAD = mk(FL_(BL.ausSpec(0, { seed: 8310, wide: 0.92, hair: '#2a1a12' }), KA), 'bradman', 'bat');
const WOOD = mk(FL_(BL.ausSpec(1, { seed: 8311, wide: 1.08, brows: 'thick', browC: '#2a1a12' }), KA), 'woodfull', 'bat');
const OLD = mk(FL_(BL.ausSpec(2, { seed: 8312, tache: true, tacheC: '#3a2416' }), KA), 'oldfield', 'bat');
const LAR = mk(FL_(BL.larwoodSpec({ brows: 'thick', browC: '#8a5a22' }), KE), 'larwood');
const JAR = mk(FL_(BL.jardineSpec(), KE), 'jardine', 'cap');
const FE = [0, 1, 2, 3, 4].map(i => mk(FL_(BL.engSpec(i), KE), 'eng' + i, 'cap'));
const KEEP = mk(FL_(BL.engSpec(5, { seed: 8330 }), KE), 'keeper', 'keeper');
const UMP = mk({ ...SU_(DB.umpireSpec(0)), trousers: undefined, limbC: '#4a4650', handR: 1.5 }, 'umpire', 'ump');
const WARN = mk(SU_(BL.managerSpec()), 'manager');
const FANS = [0, 1, 2].map(i => mk(SU_(DB.fanSpec(i, { seed: 8390 + i })), 'fan' + i));
const ALL = [BRAD, WOOD, OLD, LAR, JAR, ...FE, KEEP, UMP, WARN, ...FANS];
JAR.setTalk(X.talk('jardine')); WOOD.setTalk(X.talk('woodfull'));
P.cast = { BRAD, WOOD, OLD, LAR, JAR, FE, KEEP, UMP, WARN, FANS, all: ALL };

// ---------------------------------------------------------------- props
const Pr = (o) => X.addProp(o);
const BAT = [0, 1].map(() => Pr(DB.bat(X))), BALL = Pr(DB.ball(X, 0.072)), SLATE = Pr(BL.slate(THREE));
P.props = { BAT, BALL, SLATE };

// ---------------------------------------------------------------- helpers
const reset = () => { for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  BALL.scale.setScalar(1); BALL.userData.spin && BALL.userData.spin.rotation.set(0, 0, 0); SLATE.scale.setScalar(1); };
const shot = (t0, env, camf, fn, o) => shot0(t0, env, camf, (u, t) => { reset(); return fn(u, t); }, o);
const facing = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const camR = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), UPV = V(0, 1, 0);
const right = () => camR.setFromMatrixColumn(cam.matrixWorld, 0);
// a bat in a hand (052/061): ang 0 = blade straight down, + = blade out to the viewer's right, PI = up
const batIn = (b, c, side, ang, near = 0.07) => { cam.updateMatrixWorld(true); c.handWorld(side, v1); right(); const dir = v2.copy(camR).multiplyScalar(Math.sin(ang)).addScaledVector(UPV, -Math.cos(ang)); const to = V(0, 0, 0).copy(cam.position).sub(v1).normalize(); const top = v1.clone().addScaledVector(dir, -0.13).addScaledVector(to, near); DB.holdBat(b, top, top.clone().add(dir), cam); b.updateMatrixWorld(true); };
const ballAt = (p, turn = 0) => { BALL.visible = true; BALL.position.copy(p); if (BALL.userData.spin) BALL.userData.spin.rotation.x = turn; BALL.updateMatrixWorld(true); };
const ballIn = (c, side) => { BALL.visible = true; c.handWorld(side, BALL.position); v2.copy(cam.position).sub(BALL.position).normalize(); BALL.position.addScaledVector(v2, 0.05); BALL.updateMatrixWorld(true); };
// walking with weight: walkTo, then carry() along the same eased path
const walk = (c, a, b, t, t0, t1, ry, expr, o = {}) => { c.walkTo(cam, a, b, t, t0, t1, ry, o.pose || 'idle', expr, t, { k2cam: 0.6, ...o });
  const path = (q) => { const k = ease(t0, t1, q); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }; carry(c, t, path, { gain: o.gain ?? 1 }); if (o.pads) DB.trackPads(c, cam); };
const stand = (c, p, t, expr, o = {}) => { c.place(cam, p, o.ry ?? facing(p, o.off ?? 0), o.pose || 'idle', expr, t, { k2cam: 0.7, ...o }); if (o.pads) DB.trackPads(c, cam); };
// crouching close fielder (hands on knees), rocking onto the toes as the ball comes
const CH = new Map(), hvy = (c) => { if (!CH.has(c)) CH.set(c, heavy(THREE, c)); return CH.get(c); };
const crouch = (c, p, t, expr, o = {}) => { const up = o.up ?? 0, r = 0.5 + 0.5 * Math.sin(t * 1.9 + (o.ph || 0)), ry = o.ry ?? facing(p, o.off ?? 0.2), d = V(Math.sin(ry), 0, Math.cos(ry)), sd = V(d.z, 0, -d.x);
  hvy(c).pose(cam, t, expr, { at: p, ry, dy: lerp(-0.14, 0, up) + 0.015 * r, fwd: lerp(0.26, 0.04, up) + 0.03 * r, tilt: 0.06 * Math.sin(t * 1.3 + (o.ph || 0)), nod: -0.3, feet: [p.clone().addScaledVector(sd, -0.2), p.clone().addScaledVector(sd, 0.2)],
    o: { k2cam: 0.6, hl: [-0.24, lerp(0.7, 1.1, up) + 0.04 * r, 0.32], hr: [0.24, lerp(0.7, 1.1, up) + 0.04 * r, 0.32] } });
  if (o.path) carry(c, t, o.path, { gain: 0.8, z: 0.3 }); if (o.pads) DB.trackPads(c, cam); };
// run to a spot, then drop into the crouch: the body dips past the crouch and comes back (act), the lean carries on (carry)
const runCrouch = (c, a, b, t, j0, j1, expr, o = {}) => { const path = (q) => { const k = ease(j0, j1, q); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; };
  if (t < j1) { walk(c, a, b, t, j0, j1, o.ry ?? 0, expr, { run: true, step: 0.95, gain: 0.8 }); } else crouch(c, b, t, o.expr2 || expr, { ph: o.ph || 0, up: 1 - act(t, j1 + 0.12, 0, 1, { wind: 0.05, wt: 0.12, go: 0.18, over: 0.45, settle: 0.5 }), path }); };
const keeper = (t, o = {}) => { const p = GW(GM.keeper.x, 0, GM.keeper.z + 0.6), k = 0.5 + 0.5 * Math.sin(t * 1.7); KEEP.place(cam, p, 0, 'idle', o.expr || 'focus', t, { still: true, k2cam: 0.5, hl: [-0.2, 0.75 + 0.05 * k, 0.4], hr: [0.2, 0.75 + 0.05 * k, 0.4], fl: [-0.22, 0.27, 0.05], fr: [0.22, 0.27, 0.05] }); KEEP.body.position.y = -0.22; KEEP.body.rotation.x = 0.25; DB.trackPads(KEEP, cam); };
const umpire = (t, o = {}) => { const p = GW(GM.umpire.x, 0, GM.umpire.z); UMP.place(cam, p, facing(p, 0.2), o.pose || 'idle', o.expr || 'neutral', t, { k2cam: 0.7, ...(o.o || {}) }); };
// the batter: stance taps, bat through spring() so it starts late and runs past; ang(t) can be given
const STANCE = 0.42;
const handsFor = (ang, t) => { const up = Math.max(0, (1 - Math.cos(ang)) / 2), x = 0.1 + 0.27 * Math.sin(ang), y = 0.93 + 0.46 * up + 0.01 * Math.sin(t * 2.1); return { hr: [x, y, 0.3], hl: [x - 0.06 * Math.cos(ang) - 0.02, y + 0.09 * Math.cos(ang) + 0.04, 0.29] }; };
const strokeRaw = (t, hits) => { let a = STANCE + 0.06 * Math.sin(t * 5.2); for (const h of hits) { const u = t - h; if (u > -0.6 && u < 1.2) { a = u < -0.14 ? lerp(STANCE, 2.35, ease(-0.6, -0.14, u)) : u < 0.22 ? lerp(2.35, -1.85, ease(-0.14, 0.22, u)) : lerp(-1.85, STANCE, ease(0.45, 1.2, u)); } } return a; };
const batter = (c, b, p, t, expr, o = {}) => { const ang = o.ang != null ? o.ang : spring((q) => strokeRaw(q, o.hits || []), t, { f: 2.4, z: 0.45 }), hd = handsFor(ang, t), lean = 0.08 * Math.sin(clamp(ang - STANCE, -1, 1) * 1.2);
  const dyb = o.dy || 0; c.place(cam, p, o.ry ?? 0, 'idle', expr, t, { still: true, k2cam: o.k2cam ?? 0.7, ...hd, fl: [-0.16, 0.05 - dyb, 0.02], fr: [0.16, 0.05 - dyb, -0.02], ...(o.place || {}) }); c.body.rotation.z = -lean + (o.lean || 0) + (o.hits || []).reduce((a, h) => a + 0.06 * ring(t, h + 0.75, 1.6, 0.35), 0); c.body.rotation.x += o.fwd || 0; c.body.position.y += dyb;
  DB.trackPads(c, cam); if (b) batIn(b, c, 'r', ang); return ang; };
// hit on the body at T: up to T the stance (ducking into it), T..T+0.5 frozen on a shocked face, then doubled over (heavy pose), holding the
// chest with the left hand, bat hanging from the right; o.rec: time he straightens. Returns the chest point (where the ball struck)
const HITP = new Map();
const bodyHit = (c, b, p, t, T, o = {}) => { const u = t - T, F = 0.5, H_ = heavy(THREE, c); if (!HITP.has(c)) HITP.set(c, H_);
  if (u < 0) { const duck = ease(T - 0.35, T, t); batter(c, b, p, t, o.pre || [[-99, 'focus'], [T - 0.3, 'worried']], { ang: lerp(STANCE, 1.1, duck), lean: 0.1 * duck, dy: -0.05 * duck }); return; }
  const rec = o.rec ?? T + 3, q = t < T + F ? 0 : t - T - F, bend = (t < T + F ? 0 : act(t, T + F + 0.12, 0, 1, { wind: 0.15, wt: 0.12, go: 0.16, over: 0.18, settle: 0.35 })) * (1 - act(t, rec + 0.3, 0, 1, { wind: 0.05, wt: 0.2, go: 0.3, over: 0.2, settle: 0.5 })), shake = ring(t, T, 6, 0.09);
  const fwdA = 0.36 * bend, d = V(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(), side = V(-d.z, 0, d.x);
  const chest = p.clone().add(V(0, 1.18 - 0.28 * bend, 0)).addScaledVector(d, 0.2 + 0.2 * bend);
  const exA = [[-99, 'focus'], [T - 0.04, 'shock'], [T + F, 'pain']].concat(o.ex || []);
  if (t < T + F) { batter(c, b, p, T + Math.min(u, 0.34) + 0.0001, exA, { ang: 1.1, lean: 0.1 + 0.05 * shake, dy: -0.05 }); c.face && 0; return chest; }
  const Lh = chest.clone().addScaledVector(side, -0.08), R = null;
  H_.pose(cam, t, exA, { at: p, ry: 0, dy: -0.12 * bend + 0.02 * shake, fwd: fwdA, lean: 0.08 * Math.sin(q * 2.2) * bend, tilt: -0.1 * bend + 0.05 * Math.sin(q * 3), nod: -0.16 * drag((s) => (s < T + F ? 0 : act(s, T + F + 0.12, 0, 1)), t, 0.1) * (1 - act(t, rec + 0.3, 0, 1, { wind: 0.05, wt: 0.2, go: 0.3, over: 0.2, settle: 0.5 })),
    feet: [p.clone().addScaledVector(side, 0.17), p.clone().addScaledVector(side, -0.17)], hands: [Lh, R], o: { k2cam: 0.7, hr: [0.36, 0.9 - 0.2 * bend, 0.22] } });
  DB.trackPads(c, cam); if (b) batIn(b, c, 'r', lerp(0.3, 0.05, bend)); return chest; };
// the bowler: run in along the pitch (carry leans him into it), gather, the arm through act(), follow through and pull up with weight
const RUNA = [-0.7, H + 11], RUNB = [-0.45, H + 0.6];
const bowler = (c, t, tRel, o = {}) => { const a = GW(RUNA[0], 0, RUNA[1]), b = GW(RUNB[0], 0, RUNB[1]), u = t - tRel, ex = o.expr || [[-99, 'focus'], [tRel - 0.3, 'angry']];
  const runT0 = tRel - (o.run ?? 1.9), runT1 = tRel - 0.32;
  if (t < runT1) { walk(c, a, b, t, runT0, runT1 + 0.08, PI, ex, { run: true, k2cam: 0.55, ry0: PI, step: 1.0, gain: 1.2 }); if (t < tRel) ballIn(c, 'r'); return; }
  const arm = act(t, tRel, -0.3, 5.3, { wind: 0.08, wt: 0.3, go: 0.2, over: 0.06, settle: 0.4 }), s = Math.sin(arm), cc = Math.cos(arm), fol = ease(tRel - 0.05, tRel + 0.5, t), pull = ease(tRel + 0.4, tRel + 1.3, t);
  const zz = RUNB[1] - 0.6 * fol - 1.6 * pull, p = GW(RUNB[0] + 0.15 * pull, 0, zz);
  c.place(cam, p, PI, 'idle', ex, t, { still: true, k2cam: 0.55, hr: [0.18 + 0.3 * s, 1.4 - 0.62 * cc, 0.25], hl: [-0.4 + 0.2 * fol, 1.3 + 0.3 * (1 - fol) - 0.4 * fol, 0.25], fl: [-0.14, 0.05, 0.1], fr: [0.14, 0.05 + 0.22 * Math.max(0, Math.sin(clamp((t - tRel + 0.3) / 0.6) * PI)), -0.1] });
  c.body.rotation.x = 0.3 * Math.sin(clamp((t - tRel + 0.3) / 0.9) * PI);
  carry(c, t, (q) => { const f = ease(tRel - 0.05, tRel + 0.5, q), pl = ease(tRel + 0.4, tRel + 1.3, q); const w = q < runT1 ? lerp(RUNA[1], RUNB[1], ease(runT0, runT1 + 0.08, q)) : RUNB[1] - 0.6 * f - 1.6 * pl; return { x: GW(0, 0, 0).x + RUNB[0], z: GW(0, 0, w).z }; }, { gain: 1.2 });
  if (u < 0) ballIn(c, 'r'); };
// the ball of one delivery: leaves the bowler's hand at tRel, bounces at bnc (set-local z) and reaches `to` (world) at tHit; after: fn(s) or gravity
const REL = () => GW(RUNB[0] - 0.1, 2.25, RUNB[1] - 0.7);
const delivery = (t, tRel, tHit, bz, to, after, tbIn) => { if (t < tRel) return null; const rel = REL(), bnc = GW(lerp(RUNB[0], to.x - GROUND.position.x, 0.6), 0.04, bz);
  const d1 = rel.distanceTo(bnc), d2 = bnc.distanceTo(to), tb = tbIn ?? tRel + (tHit - tRel) * d1 / (d1 + d2);
  if (t < tb) { const k = (t - tRel) / (tb - tRel); const q = rel.clone().lerp(bnc, k); q.y += 0.25 * Math.sin(k * PI); return q; }
  if (t <= tHit) { const k = (t - tb) / (tHit - tb); const q = bnc.clone().lerp(to, k); q.y += 0.3 * Math.sin(k * PI) * (1 - k); return q; }
  return after ? after(t - tHit) : null; };
// the ball struck something at point A: it drops off with gravity and a little roll toward dir
const dropOff = (A, dir, s, y0 = 0.072) => { const q = A.clone().addScaledVector(dir, s * 1.6 - s * s * 0.5); q.y = fall(s, A.y, y0, [0.28, 0.12, 0.05]); return q; };
const FIELD_LEG = [[1.6, -9.3], [1.9, -7.5], [1.9, -11.2], [2.9, -9.0], [1.5, -12.6]];   // the leg trap round the batter (set-local x, z)
const FIELD_OFF = [[-7, -2], [-9, -8], [-5.5, 4], [-2.5, 12], [-11, -13]];   // where they stood on the off side before
const legP = (i, k = 1) => GW(lerp(FIELD_OFF[i][0], FIELD_LEG[i][0], k), 0, lerp(FIELD_OFF[i][1], FIELD_LEG[i][1], k));
const legTrap = (t, expr = 'focus', o = {}) => FE.forEach((c, i) => { if (o.skip && o.skip.includes(i)) return; crouch(c, legP(i), t, Array.isArray(expr) ? expr : expr, { ph: i * 1.3, up: o.up ? o.up(i) : 0 }); });
const BATW = () => GW(GM.bat.x, 0, GM.bat.z);
const gs = (o = {}) => ({ ground: { crowd: 0.55, mood: 'idle', board: BOARD({}), ...o } });
const BOARD = (o) => (t) => ({ title: 'AUSTRALIA v ENGLAND', total: 0, wkts: 0, day: 3, ...(typeof o === 'function' ? o(t) : o) });
const chest = (c, p, up = 1.18) => p.clone().add(V(0, up, 0)).addScaledVector(V(cam.position.x - p.x, 0, cam.position.z - p.z).normalize(), 0.2);
Object.assign(P, { helpers: { wt, lin, raw, arcC, snapIn, S_, pop, shot, reset, facing, batIn, ballAt, ballIn, walk, stand, crouch, keeper, umpire, batter, bodyHit, bowler, delivery, dropOff, legP, legTrap, BATW, gs, BOARD, chest, STANCE, FIELD_LEG, FIELD_OFF, RUNA, RUNB, REL, vn } });

// ---------------------------------------------------------------- overlay graphics (drawn on the 2D canvas, anchored to world points)
const GFX = []; P.GFX = GFX;   // { a, b, draw(ctx, k, t) }
const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H, v.z]; };
const pill = (ctx, s, x, y, k, col = '#ffffff', fg = '#17121c', ic = null) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 72px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + (ic ? 150 : 80); ctx.fillStyle = col; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -56, w, 112, 30); ctx.fill(); ctx.stroke();
  if (ic) { const c0 = ic === 'ok' ? '#2aa63c' : '#e0261c'; ctx.fillStyle = c0; ctx.beginPath(); ctx.arc(-w / 2 + 62, 0, 36, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath();
    if (ic === 'ok') { ctx.moveTo(-w / 2 + 44, 2); ctx.lineTo(-w / 2 + 58, 18); ctx.lineTo(-w / 2 + 82, -14); } else { ctx.moveTo(-w / 2 + 48, -14); ctx.lineTo(-w / 2 + 76, 14); ctx.moveTo(-w / 2 + 76, -14); ctx.lineTo(-w / 2 + 48, 14); } ctx.stroke(); }
  ctx.fillStyle = fg; ctx.fillText(s, ic ? 38 : 0, 4); ctx.restore(); };
const arrow = (ctx, A, B, col, k, w = 24, bend = 0) => { if (k <= 0) return; const N = 24, pts = []; for (let i = 0; i <= N; i++) { const u = (i / N) * k, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u) - bend * Math.sin(u * PI); pts.push([x, y]); }
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = w + 14; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  const [x1, y1] = pts.at(-1), [x0, y0] = pts.at(-3), an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -34); ctx.lineTo(-22, 34); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
const ring2d = (ctx, C, rx, ry, k, col = '#ffd23a') => { if (k <= 0) return; ctx.save(); ctx.lineWidth = 26; ctx.strokeStyle = '#17121c'; ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(C[0], C[1], rx, ry, 0, -PI / 2, -PI / 2 + 2 * PI * k); ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
Object.assign(P, { gfx: { pr, pill, arrow, ring2d } });
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const g of GFX) if (t >= g.a && t < g.b) { const k = clamp((t - g.a) / 0.25) * clamp((g.b - t) / 0.15); g.draw(ctx, k, t); } }; }

// ================================================================ words
const T = {
  body0: wt(0, 'body', 0.3), stumps0: wt(0, 'stumps', 0.42), England0: wt(0, 'England', 0.53), one0: wt(0, 'one', 0.92), b1: TB(1),
  England1: wt(1, 'England', 0.2), And1: wt(1, 'And', 0.42), Bradman1: wt(1, 'Bradman', 0.6), scored1: wt(1, 'scored', 0.7), nobody1: wt(1, 'nobody', 0.83), b2: TB(2),
  out2: wt(2, 'out', 0.13), So2: wt(2, 'So', 0.22), Douglas2: wt(2, 'Douglas', 0.39), plan2: wt(2, 'plan', 0.6), fastest2: wt(2, 'fastest', 0.72), Harold2: wt(2, 'Harold', 0.86), b3: TB(3),
  short3: wt(3, 'short', 0.05), fast3: wt(3, 'fast', 0.13), body3: wt(3, 'body', 0.3), Then3: wt(3, 'Then', 0.4), pack3: wt(3, 'pack', 0.44), close3: wt(3, 'close', 0.56), side3: wt(3, 'side', 0.66), fend3: wt(3, 'fend', 0.9), b4: TB(4),
  ball4: wt(4, 'ball', 0.13), smashes4: wt(4, 'smashes', 0.17), captain4: wt(4, 'captain', 0.36), Woodfull4: wt(4, 'Woodfull', 0.48), heart4: wt(4, 'heart', 0.66), Well4: wt(4, 'Well', 0.72), Harold4: wt(4, 'Harold', 0.9), b5: TB(5),
  riot5: wt(5, 'riot', 0.15), So5: wt(5, 'So', 0.23), manager5: wt(5, 'manager', 0.31), sorry5: wt(5, 'sorry', 0.4), Woodfull5: wt(5, 'Woodfull', 0.45), There5: wt(5, 'There', 0.55), two5: wt(5, 'two', 0.58), One5: wt(5, 'One', 0.75), other5: wt(5, 'other', 0.92), not5: wt(5, 'not', 0.96), b6: TB(6) };
P.T = T;

// ================= BEAT 0: "Try batting when the bowler is aiming at your body, not the stumps. England did it on purpose, for a whole series, just to stop one man."
// A0a (0 - 'bowler', restaged 2 Jan for the cinematic bar): knee-high beside the pitch: the ball tears a lump out of the turf right in front of the
// lens (0.13 s), rears up and thuds into Bradman's chest (0.42 s): frozen beat on his shocked face while the camera punches in, then he folds.
// A0a2 ('bowler' - 'body'): Larwood storms straight at the lens from ankle height, studs kicking up turf, and lets go at 1.86 s.
// A0a3 ('body' - 'England'): the next one, from low by the stumps: bounce, ribs again; the stumps stand untouched.
const HIT0 = 0.42, BNC0 = 0.13, REL0B = 1.84, HIT0B = 2.34, BNC0B = 2.17;
const bncAt = (bz, to) => GW(lerp(RUNB[0], to.x - GROUND.position.x, 0.6), 0.03, bz);
// the bits every ball into the turf and every blow to the body share: clods toward the batter, dust, a streak, thump and sweat
const ballFx = (c, T0rel, TB_, THIT, bz, toF, o = {}) => { X.im('turf', TB_, () => bncAt(bz, toF()), { dir: V(0, 0, -1), size: o.turf ?? 1.25 }); X.im('thump', THIT, () => toF(), { size: o.thump ?? 0.95 }); X.im('sweat', THIT + 0.02, () => c.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.1, 0)), { size: 1.1 });
  X.trail({ a: Math.max(0, T0rel), b: THIT, pos: (t) => delivery(t, T0rel, THIT, bz, toF(), null, TB_), w: 0.05, len: 0.075, col: '#ffe2cf' }); };
{ const t0 = 0, t1 = 1.16, BP = GM.bat, bz = BP.z + 1.55, T0rel = -0.3, hitP = () => chest(BRAD, BATW());
  shot(t0, 'adel', raw(t0, (t) => { const k = act(t, HIT0 + 0.02, 0, 1, { wind: 0, wt: 0.02, go: 0.22, over: 0.05, settle: 0.3 }), s = lin(t0, t1, t), dn = ease(HIT0 + 0.62, t1, t);
      return { p: GW(BP.x + lerp(0.95, 0.72, k) - 0.16 * s, lerp(0.42, 0.98, k), BP.z + lerp(3.25, 2.3, k)), l: GW(BP.x + 0.06, lerp(1.06, 1.38, k) - 0.14 * dn, BP.z), fov: lerp(44, 40, k) }; }, 'ms'),
    (u, t) => { const p = BATW(); bodyHit(BRAD, BAT[0], p, t, HIT0, { rec: 9, pre: [[-99, 'panic']] }); const ch = hitP();
      const at = t < HIT0 ? delivery(t, T0rel, HIT0, bz, ch, null, BNC0) : t < HIT0 + 0.4 ? ch.add(V(0.02 * ring(t, HIT0, 6, 0.1), 0, 0)) : dropOff(ch, V(0.5, 0, 0.6).normalize(), t - HIT0 - 0.4); if (at) ballAt(at, t * 30);
      keeper(t, { expr: t < HIT0 ? 'focus' : 'shock' }); crouch(FE[0], legP(0), t, [[-99, 'focus'], [HIT0 + 0.05, 'surprised']], { ph: 0, up: ease(HIT0, HIT0 + 0.5, t) * 0.6 }); crouch(FE[2], legP(2), t, [[-99, 'focus'], [HIT0 + 0.08, 'shock']], { ph: 1.3, up: ease(HIT0 + 0.05, HIT0 + 0.6, t) * 0.5 }); },
    S_('adel33', { focusOn: BRAD, dofType: 'ms', kicks: [[BNC0, 2.5], [HIT0, 9]], ...gs({ crowd: 0.7, mood: (t) => (t > HIT0 + 0.1 ? 'shock' : 'idle'), board: BOARD({ total: 57, wkts: 2, rows: [['BRADMAN', 8]] }) }) }));
  ballFx(BRAD, T0rel, BNC0, HIT0, bz, hitP, { turf: 1.7, thump: 0.72 }); }
{ const t0 = 1.16, t1 = 2.0;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(0.35, 0.2, k), lerp(0.3, 0.4, k), H - lerp(2.9, 2.75, k)), l: GW(-0.42, lerp(1.25, 1.42, k), H + 0.6), fov: 46, roll: lerp(0.03, -0.03, k) }; }, 'ms'),
    (u, t) => { bowler(LAR, t, REL0B, { run: 1.3, expr: 'angry' }); const to = GW(0.15, 0.75, H - 3.1), s = (t - REL0B) / 0.15; if (s >= 0) ballAt(REL().lerp(to, Math.min(1.4, s)), t * 40); umpire(t); },
    S_('adel33', { focusOn: LAR, dofType: 'ms', kicks: [[REL0B - 0.12, 4]], ...gs({ crowd: 0.8, mood: 'cheer', board: BOARD({ total: 57, wkts: 2, rows: [['BRADMAN', 8]] }) }) }));
  for (const [q, s] of [[1.24, 0.9], [1.42, 1.0], [1.58, 1.1], [REL0B - 0.12, 1.9]]) X.im(s > 1.5 ? 'turf' : 'scuff', q, () => GW(RUNB[0] + (s % 0.2 > 0.05 ? 0.14 : -0.14), 0.02, q < 1.5 ? lerp(RUNA[1], RUNB[1], ease(REL0B - 1.3, REL0B - 0.24, q)) : RUNB[1] - 0.2), { dir: V(0.15, 0, -1), size: s }); }
{ const t0 = 2.0, t1 = T.England0 - 0.1, BP = GM.bat, bz = BP.z + 1.7, T0rel = REL0B, hitP = () => chest(BRAD, BATW(), 1.06);
  shot(t0, 'adel', raw(t0, (t) => { const k = ease(HIT0B, HIT0B + 0.3, t), s = lin(t0, t1, t); return { p: GW(BP.x - 1.25 + 0.5 * s, lerp(0.34, 0.5, k), BP.z + lerp(3.3, 2.75, k)), l: GW(BP.x + 0.12, lerp(0.98, 1.02, k), BP.z), fov: 46 }; }, 'ms'),
    (u, t) => { const p = BATW(); bodyHit(BRAD, BAT[0], p, t, HIT0B, { rec: 3.15, pre: [[-99, 'panic']], ex: [[3.3, 'angry']] }); const ch = hitP();
      const at = t < HIT0B ? delivery(t, T0rel, HIT0B, bz, ch, null, BNC0B) : t < HIT0B + 0.4 ? ch : dropOff(ch, V(-0.5, 0, 0.6).normalize(), t - HIT0B - 0.4); if (at) ballAt(at, t * 30);
      keeper(t, { expr: t < HIT0B ? 'focus' : 'shock' }); crouch(FE[0], legP(0), t, [[-99, 'focus'], [HIT0B + 0.3, 'grin']], { ph: 0 }); crouch(FE[2], legP(2), t, [[-99, 'focus'], [HIT0B + 0.3, 'smug']], { ph: 1.3 }); },
    S_('adel33', { focusOn: BRAD, dofType: 'ms', kicks: [[BNC0B, 2.5], [HIT0B, 9]], ...gs({ crowd: 0.8, mood: (t) => (t > HIT0B + 0.1 ? 'angry' : 'shock'), board: BOARD({ total: 57, wkts: 2, rows: [['BRADMAN', 8]] }) }) }));
  ballFx(BRAD, T0rel, BNC0B, HIT0B, bz, hitP, { turf: 1.7, thump: 0.9 });
  GFX.push({ a: T.stumps0 - 0.1, b: t1, draw: (ctx, k) => { const A = pr(GW(0, 0.4, -H)); ring2d(ctx, [A[0], A[1]], 120, 190, k); } }); }
// A0b ('England' - 'one'): among the ring: Jardine big in the foreground waves his men in; they run across behind him and drop into a crouch round
// Bradman, who looks from one to the next. The camera starts at knee height by the pitch and cranes up over them
const ONE = T.one0 - 0.16, RNG = (i) => GW(...[[1.15, 0, -7.9], [1.75, 0, -9.7], [2.15, 0, -8.5], [2.6, 0, -10.8], [1.3, 0, -12.2]][i]), LEGF = (i) => RNG(i).add(V(3.4, 0, 1.2));   // they run in from the deep on the leg side
{ const t0 = T.England0 - 0.1, t1 = ONE;
  shot(t0, 'adel', raw(t0, (t) => { const k = ease(t0, t1, t), q = lin(t0, t1, t); return { p: GW(lerp(-0.6, 0.35, q), lerp(0.55, 1.9, k), lerp(-3.7, -3.3, q)), l: GW(lerp(-0.12, 0.92, k), lerp(1.35, 0.9, k), -9.0), fov: 47 }; }, 'fs'),
    (u, t) => { const p = BATW(); batter(BRAD, BAT[0], p, t, [[-99, 'worried'], [t0 + 0.9, 'panic'], [t0 + 1.9, 'worried']]); BRAD.head.rotation.y = 0.35 * Math.sin((t - t0) * 2.6); keeper(t);
      FE.forEach((c, i) => { const j0 = t0 - 0.3 + i * 0.3, j1 = j0 + 1.25; runCrouch(c, LEGF(i), RNG(i), t, j0, j1, i % 2 ? 'scheme' : 'angry', { ph: i, ry: -PI * 0.35, expr2: i % 2 ? 'grin' : 'focus' }); });
      const jp = GW(-0.92, 0, -7.0), w = act(t, T.England0 + 0.3, 0, 1, { wind: 0.25, wt: 0.25, go: 0.18, over: 0.15, settle: 0.35 }), w2 = act(t, T.England0 + 1.35, 0, 1, { wind: 0.2, wt: 0.25, go: 0.18, over: 0.15, settle: 0.35 });
      JAR.place(cam, jp, facing(jp, 0.25), 'idle', [[-99, 'stern'], [T.England0 + 0.7, 'smug'], [T.England0 + 1.9, 'scheme']], t, { k2cam: 0.65, hr: [lerp(0.3, 0.62, w) - 0.12 * w2, lerp(0.95, 1.5, w) - 0.22 * w2, lerp(0.15, 0.35, w)], hl: [-0.27, 0.98, 0.14] }); JAR.body.rotation.z = -0.07 * w + 0.05 * w2; JAR.head.rotation.z = 0.05 * Math.sin(t * 2.3); },
    S_('adel33', { focusOn: JAR, dofType: 'fs', ...gs({ crowd: 0.7, mood: 'angry', board: BOARD({ total: 57, wkts: 2, rows: [['BRADMAN', 8]] }) }) }));
  for (let i = 0; i < 4; i++) for (let q = 0; q < 4; q++) { const T_ = t0 - 0.1 + i * 0.3 + q * 0.26; if (T_ > t0) X.im('scuff', T_, () => LEGF(i).lerp(RNG(i), lerp(0.4, 0.98, q / 3)), { dir: V(-0.6, 0, -0.1), size: q === 3 ? 1.5 : 0.8 }); } }
// A0c ('one' - beat 1): snap onto Bradman: he looks round at the ring closing in, taps his bat, gulps
{ const t0 = ONE, t1 = T.b1, BP = GM.bat, L0 = [BP.x + 0.05, 1.5, BP.z];
  shot(t0, 'adel', raw(t0, (t) => snapIn(arcC(GW, t, t0, t1 + 0.6, L0, [BP.x + 0.7, 1.58, BP.z + 2.2], 0.2, 0.05, { fov: 40 }), t, T.one0, 9, 0.14), 'cu'),
    (u, t) => { const p = BATW(); batter(BRAD, BAT[0], p, t, [[-99, 'worried'], [T.one0 + 0.1, 'panic']], { place: { k2cam: 0.75 } }); BRAD.head.rotation.y = 0.4 * Math.sin((t - t0) * 3.5); crouch(FE[0], legP(0), t, 'smug', { ph: 0.4 }); crouch(FE[1], legP(1), t, 'scheme', { ph: 1.1 }); },
    S_('adel33', { focusOn: BRAD, dofType: 'cu', ...gs({ crowd: 0.5 }) })); }

// ================= BEAT 1: "In nineteen thirty-two, England toured Australia. And Australia had Don Bradman, who scored runs like nobody in history."
// A1a (beat start - 'And'): England walk out of the members' gate onto the ground toward the camera, Jardine leading, Larwood behind;
// the members at the pavilion cheer. The camera backs away in front of them, low
{ const t0 = T.b1, t1 = T.And1 - 0.1, G0 = GM.gate;
  const line = [JAR, LAR, FE[0], FE[1], FE[3]], off = [[0, 0], [-1.5, -1.1], [-2.8, 1.0], [-4.1, -0.5], [-5.2, 1.2]];
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t), x = G0.x + 14.6 + 2.9 * k; return { p: GW(x, lerp(0.38, 0.6, k), G0.z + 1.5), l: GW(x - 5.5, lerp(1.62, 1.5, k), G0.z - 0.1), fov: 44 }; }, 'fs'),
    (u, t) => { line.forEach((c, i) => { const a = GW(G0.x + off[i][0] + 8.2, 0, G0.z + off[i][1]), b = GW(G0.x + off[i][0] + 15.4, 0, G0.z + off[i][1] * 1.1); walk(c, a, b, t, t0 - 0.9 - i * 0.07, t1 + 1.0, PI / 2, i === 0 ? [[-99, 'stern'], [t0 + 1.1, 'smug']] : i === 1 ? 'angry' : 'scheme', { k2cam: 0.5, step: 0.9 }); }); },
    S_('adel33', { focusOn: JAR, dofType: 'fs', xf: true, sunDir: vn(0.72, 0.5, 0.48), ...gs({ crowd: 0.9, mood: 'angry', board: BOARD({ total: 0, wkts: 0, day: 1 }) }) }));
}
// A1b ('And' - beat 2): Bradman's three big strokes on 'Bradman', 'runs', 'history', a new low camera for each: a drive from the front, a pull
// struck straight at the lens, a cut he watches all the way with a grin; the crowd roars, the board races
{ const BP = GM.bat, HITS = [T.Bradman1 + 0.1, wt(1, 'runs', 0.78) + 0.05, wt(1, 'history', 0.95) - 0.05], TA = T.And1 - 0.1, TE = T.b2, CUT = [TA, HITS[0] + 0.42, HITS[1] + 0.36, TE];
  const outs = [V(0.75, 0.16, 0.66), V(-0.06, 0.1, 1), V(-0.9, 0.2, 0.42)].map(v => v.normalize()), hp0 = () => BATW().add(V(0.3, 0.55, 0.45));
  const cams = [(t, a, b) => arcC(GW, t, a, b, [BP.x + 0.1, 1.12, BP.z], [BP.x + 1.35, 0.42, BP.z + 3.3], 0.4, 0.16, { fov: 42, dl: [0, 0.1, 0] }),
    (t, a, b) => arcC(GW, t, a, b, [BP.x + 0.05, 1.05, BP.z], [BP.x - 0.35, 0.5, BP.z + 3.2], 0.14, 0.2, { fov: 46 }),
    (t, a, b) => arcC(GW, t, a, b, [BP.x + 0.02, 1.3, BP.z], [BP.x - 1.1, 0.95, BP.z + 2.7], -0.5, 0.25, { fov: 42 })];
  const flight = (i, s) => { const r = hp0().addScaledVector(outs[i], s * (i === 1 ? 19 : 24)); r.y += 1.2 * s - 4.9 * s * s; if (r.y < 0.07) r.y = 0.07; return r; };
  for (let i = 0; i < 3; i++) { const a = CUT[i], b = CUT[i + 1], h = HITS[i], bz = BP.z + 2.0, tb = h - 0.13;
    shot(a, 'adel', raw(a, (t) => cams[i](t, a, b), 'ms'),
      (u, t) => { batter(BRAD, BAT[0], BATW(), t, [[-99, 'focus'], [HITS[0] - 0.3, 'angry'], [HITS[0] + 0.12, 'grin'], [HITS[1] - 0.45, 'angry'], [HITS[1] + 0.15, 'happy'], [HITS[2] - 0.45, 'angry'], [HITS[2] + 0.15, 'laugh']], { hits: HITS }); keeper(t, { expr: t > h ? 'shock' : 'worried' });
        const q = delivery(t, h - 0.6, h, bz, hp0(), (s) => (s > 0.8 || (i === 1 && s > 0.15) ? null : flight(i, s)), tb); if (q) ballAt(q, t * 30); },
      S_('adel33', { focusOn: BRAD, dofType: 'ms', kicks: [[h, 7]], ...gs({ crowd: 0.95, mood: (t) => (t > HITS[0] + 0.1 ? 'cheer' : 'idle'), board: BOARD((t) => ({ total: Math.round(lerp(112, 236, lin(TA, TE, t))), wkts: 2, rows: [['BRADMAN', Math.round(lerp(76, 188, lin(TA, TE, t)))]] })) }) }));
    X.im('turf', tb, () => bncAt(bz, hp0()), { dir: V(0, 0, -1), size: 1.2 }); X.im('crack', h, hp0, { dir: outs[i].clone(), size: 1.2 });
    X.trail({ a: h - 0.6, b: h, pos: (t) => delivery(t, h - 0.6, h, bz, hp0(), null, tb), w: 0.045, len: 0.07, col: '#ffe2cf' }); X.trail({ a: h, b: h + 0.5, pos: (t) => flight(i, t - h), w: 0.05, len: 0.09, col: '#ffe2cf' }); } }

// ================= BEAT 2: "Nobody could get him out. So England's captain, Douglas Jardine, made a plan with his fastest bowler, Harold Larwood."
// A2a (beat start - 'So'): from the bowler's end: an England bowler leaps and appeals, arms up, on 'out'; the umpire shakes his head;
// the bowler's hands go to his head; Bradman grins down the pitch
{ const t0 = T.b2, t1 = T.So2 - 0.08, AP = T.out2 - 0.15;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [0.3, 1.3, H - 1.3], [1.3, 0.5, H + 2.0], -0.2, 0.08, { fov: 42 }), 'ms'),
    (u, t) => { const c = FE[4], hop = Math.max(0, Math.sin(clamp((t - AP) / 0.42) * PI)) * 0.22, up = act(t, AP, 0, 1, { wind: 0.2, wt: 0.2, go: 0.12, over: 0.1, settle: 0.3 }), dn = ease(AP + 0.7, AP + 1.0, t);
      const p = GW(0.4, 0, H - 1.4); c.place(cam, p.clone().add(V(0, hop, 0)), facing(p, -0.2), dn > 0.5 ? 'head' : 'raise', [[-99, 'focus'], [AP, 'shock'], [AP + 0.72, 'sad']], t, { k2cam: 0.7, still: true, hl: [-0.34 - 0.1 * up, lerp(1.2, 2.1, up), 0.2], hr: [0.34 + 0.1 * up, lerp(1.2, 2.1, up), 0.2] });
      c.body.rotation.x = -0.18 * up + 0.2 * dn; if (dn > 0.5) { c.body.rotation.x = 0.14 + 0.04 * Math.sin(t * 6); }
      carry(c, t, (q) => ({ x: p.x, z: p.z + 0.3 * act(q, AP, 0, 1) }), { gain: 1 });
      const up2 = GW(1.5, 0, H - 0.3); UMP.place(cam, up2, facing(up2, 0.2), 'idle', [[-99, 'neutral'], [AP + 0.2, 'stern']], t, { k2cam: 0.7 }); UMP.head.rotation.y = 0.35 * Math.sin(clamp((t - AP - 0.2) / 0.8) * 3 * PI) * (t > AP + 0.2 ? 1 : 0);
      batter(BRAD, BAT[0], BATW(), t, [[-99, 'focus'], [AP + 0.4, 'smug']]); },
    S_('adel33', { focusOn: FE[4], dofType: 'ms', ...gs({ crowd: 0.7, mood: 'cheer', board: BOARD({ total: 251, wkts: 2, rows: [['BRADMAN', 103]] }) }) })); }
// A2b ('So' - beat 3): the committee room: Jardine at the desk beside the slate, tapping it; he turns to camera on 'Douglas Jardine';
// the fielders are chalked onto the slate on 'plan'; Larwood at his shoulder tosses the ball up and catches it on 'fastest bowler'
{ const t0 = T.So2 - 0.08, t1 = T.b3, DK = RM.desk, SL = [DK.x + 0.35, DK.y, DK.z + 0.05];
  shot(t0, 'room33', raw(t0, (t) => { const c = arcC(RW, t, t0, t1, [DK.x - 0.72, 1.36, DK.z - 0.45], [DK.x - 0.3, 1.56, DK.z + 3.1], 0.22, 0.12, { fov: 40 }); return snapIn(c, t, T.Douglas2, 4, 0.14); }, 'ms'),
    (u, t) => { const tap = T.plan2, k = lin(T.plan2 - 0.1, t1 - 0.5, t);
      SLATE.visible = true; SLATE.position.copy(RW(...SL)); SLATE.rotation.set(-0.35, facing(SLATE.position, 0) * 0.6, 0); SLATE.scale.setScalar(0.85); SLATE.userData.set(k); SLATE.updateMatrixWorld(true);
      const jp = RW(DK.x - 0.55, 0, DK.z - 0.55), reach = act(t, tap, 0, 1, { wind: 0.2, wt: 0.25, go: 0.18, over: 0.15, settle: 0.4 }) * (1 - act(t, t1 - 0.6, 0, 1, { wind: 0.1, wt: 0.2, go: 0.2, over: 0.2, settle: 0.4 }));
      JAR.place(cam, jp, facing(jp, 0.5), 'idle', [[-99, 'scheme'], [T.Douglas2 - 0.05, 'smug'], [tap + 0.3, 'scheme']], t, { k2cam: 0.65, hr: [lerp(0.3, 0.55, reach), lerp(0.95, 1.05, reach), lerp(0.2, 0.45, reach)], hl: [-0.2, 1.05 + 0.03 * Math.sin(t * 3), 0.25] });
      JAR.body.rotation.z = -0.12 * reach; JAR.head.rotation.z = 0.05 * Math.sin(t * 2.4);
      const lp = RW(DK.x - 1.2, 0, DK.z - 0.05), toss = t - T.fastest2, up = toss > 0 && toss < 0.8 ? 0.55 * Math.sin(toss / 0.8 * PI) : 0;
      LAR.place(cam, lp, facing(lp, 0.3), 'idle', [[-99, 'focus'], [T.fastest2, 'grin'], [T.Harold2, 'smug']], t, { k2cam: 0.7, hr: [0.3, 1.0 + 0.1 * Math.max(0, Math.sin(toss / 0.8 * PI)) * (toss > 0 && toss < 0.8 ? 1 : 0), 0.3] });
      LAR.body.rotation.x = 0.05 * Math.sin(t * 2); const hb = LAR.handWorld('r', V(0, 0, 0)); ballAt(hb.clone().add(V(0, 0.05 + up, 0.03)), t * 6); },
    S_('room33', { focusOn: JAR, dofType: 'ms', xf: true })); }

// ================= BEAT 3: "Bowl short and fast, straight at the body. Then pack fielders close on one side, waiting for the batsman to fend it off."
// A3a (beat start - 'and'): Larwood from ankle height, gathering and letting go on 'short'. A3a2 ('fast' - 'Then'): low in front of Bradman: the ball
// slams into the pitch under the lens on 'body' and rears past his ribs as he sways away
{ const t0 = T.b3, t1 = T.Then3 - 0.08, REL0 = T.short3 + 0.05, HITB = T.body3 + 0.05, CUTB = REL0 + 0.2, TB3 = HITB - 0.14, RELB = HITB - 0.75;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, CUTB, t); return { p: GW(lerp(-1.25, -1.0, k), lerp(0.34, 0.45, k), H - lerp(2.6, 2.35, k)), l: GW(-0.42, lerp(1.25, 1.42, k), H + 0.5), fov: 46, roll: lerp(-0.03, 0.03, k) }; }, 'ms'),
    (u, t) => { bowler(LAR, t, REL0, { run: 1.2, expr: 'angry' }); const to = GW(-0.9, 0.95, H - 2.9), s = (t - REL0) / 0.15; if (s >= 0) ballAt(REL().lerp(to, Math.min(1.4, s)), t * 40); },
    S_('adel33', { focusOn: LAR, dofType: 'ms', kicks: [[REL0 - 0.1, 5]], ...gs({ crowd: 0.8, mood: 'cheer' }) }));
  for (let i = 0; i < 3; i++) X.im(i === 2 ? 'turf' : 'scuff', t0 + 0.04 + i * 0.12, () => GW(RUNB[0] + (i % 2 ? 0.14 : -0.14), 0.02, RUNB[1] + 0.3 - i * 0.2), { dir: V(-0.1, 0, -1), size: i === 2 ? 1.5 : 1.1 });
  shot(CUTB, 'adel', raw(CUTB, (t) => { const k = lin(CUTB, t1, t), q = ease(HITB - 0.05, HITB + 0.25, t); return { p: GW(lerp(0.95, 0.6, k), lerp(0.4, 0.62, q), GM.bat.z + lerp(3.9, 3.1, k)), l: GW(lerp(0.05, -0.1, q), lerp(1.05, 1.2, q), GM.bat.z), fov: 43 }; }, 'ms'),
    (u, t) => { const p = BATW(), sway = act(t, HITB - 0.12, 0, 1, { wind: 0.05, wt: 0.1, go: 0.14, over: 0.2, settle: 0.5 }) * (1 - ease(HITB + 0.8, HITB + 1.4, t));
      batter(BRAD, BAT[0], p, t, [[-99, 'focus'], [HITB - 0.2, 'panic'], [HITB + 0.5, 'worried']], { ang: lerp(STANCE, 1.5, sway), lean: 0.2 * sway, place: { k2cam: 0.5 } }); BRAD.body.position.x = -0.15 * sway;
      const to = p.clone().add(V(0.35, 1.25, 0.1)), q = delivery(t, RELB, HITB, GM.bat.z + 1.8, to, (s) => (s > 0.9 ? null : to.clone().add(V(0.3 * s, 0.6 * s - 2.5 * s * s, -14 * s))), HITB - 0.14);
      if (q) ballAt(q, t * 30); keeper(t, { expr: t > HITB ? 'surprised' : 'focus' }); },
    S_('adel33', { focusOn: BRAD, dofType: 'ms', kicks: [[TB3, 4]], ...gs({ crowd: 0.7 }) }));
  X.im('turf', TB3, () => GW(0.05, 0.03, GM.bat.z + 1.8), { dir: V(0, 0, -1), size: 1.8 }); X.trail({ a: RELB, b: HITB + 0.25, pos: (t) => { const to = BATW().add(V(0.35, 1.25, 0.1)); return delivery(t, RELB, HITB, GM.bat.z + 1.8, to, (s) => to.clone().add(V(0.3 * s, 0.6 * s - 2.5 * s * s, -14 * s)), TB3); }, w: 0.05, len: 0.08, col: '#ffe2cf' });
  GFX.push({ a: T.fast3 + 0.05, b: HITB + 0.3, draw: (ctx, k) => { const A = pr(GW(-0.35, 0.05, GM.bat.z + 1.8)); pill(ctx, 'SHORT', A[0] - 180, A[1] - 40, k, '#ffd23a'); } });
  GFX.push({ a: T.body3 - 0.1, b: t1, draw: (ctx, k) => pill(ctx, 'AT THE BODY', X.W / 2, 350, k, '#ffffff') }); }
// A3b ('Then' - beat 4): high over the batter's end: five fielders run across from the off side into a ring round the batter on 'pack ...
// close'; on 'fend' a short ball comes in, Bradman fends it off his ribs and it loops to short leg, who dives and holds it, then leaps up
{ const t0 = T.Then3 - 0.08, t1 = T.b4, FD = T.fend3 + 0.02;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(lerp(-1.5, 0.5, k), lerp(4.2, 2.1, k), lerp(-1.9, -3.5, k)), l: GW(lerp(1.15, 1.2, k), lerp(0.6, 0.85, k), -9.0), fov: 50 }; }, 'ws'),
    (u, t) => { const p = BATW(); FE.forEach((c, i) => { const j0 = T.pack3 - 0.05 + i * 0.16, j1 = j0 + 1.35;
        if (t < j1 || i !== 0 || t <= FD + 0.05) { if (i === 0 && t > FD + 0.05) {} else { runCrouch(c, legP(i).add(V(3.4, 0, 1.2)), legP(i, 1), t, j0, j1, 'focus', { ph: i, ry: -PI * 0.35, expr2: t > FD ? 'grin' : 'focus' }); return; } }
        if (i === 0 && t > FD + 0.05) { const dv = act(t, FD + 0.12, 0, 1, { wind: 0.1, wt: 0.1, go: 0.16, over: 0.15, settle: 0.3 }), upA = act(t, FD + 1.0, 0, 1, { wind: 0.1, wt: 0.15, go: 0.25, over: 0.25, settle: 0.4 }), pp = legP(0).add(V(-0.35 * dv, 0, 0.2 * dv));
          const ry = facing(pp, 0.2), sd = V(Math.cos(ry), 0, -Math.sin(ry)), hop = Math.max(0, Math.sin(clamp((t - FD - 1.1) / 0.4) * Math.PI)) * 0.12;
          hvy(c).pose(cam, t, [[-99, 'focus'], [FD + 0.1, 'surprised'], [FD + 0.7, 'laugh']], { at: pp, ry, dy: Math.max(-0.17, -0.14 - 0.06 * dv * (1 - upA) + 0.14 * upA + hop), fwd: 0.26 + 0.1 * clamp(dv) * (1 - upA) - 0.24 * upA, tilt: 0.05 * Math.sin(t * 5) * upA,
            feet: [pp.clone().addScaledVector(sd, -0.2).add(V(0, hop, 0)), pp.clone().addScaledVector(sd, 0.2).add(V(0, hop, 0))], o: { k2cam: 0.6, hl: [-0.2 - 0.15 * upA, 0.95 + 0.3 * dv + 0.8 * upA, 0.45 - 0.2 * upA], hr: [0.12 + 0.2 * upA, 0.95 + 0.35 * dv + 0.8 * upA, 0.5 - 0.2 * upA] } });
          carry(c, t, (q) => { const d2 = act(q, FD + 0.12, 0, 1); return { x: legP(0).x - 0.35 * d2, z: legP(0).z + 0.2 * d2 }; }); }
      });
      const fend = act(t, FD, 0, 1, { wind: 0.1, wt: 0.15, go: 0.12, over: 0.15, settle: 0.4 }) * (1 - ease(FD + 0.8, FD + 1.4, t));
      batter(BRAD, BAT[0], p, t, [[-99, 'worried'], [FD - 0.25, 'panic'], [FD + 0.7, 'sad']], { ang: lerp(STANCE, 2.0, fend), lean: 0.15 * fend, place: { k2cam: 0.6 } });
      const hp = p.clone().add(V(0.25, 1.2, 0.35)), catchP = legP(0).add(V(-0.35, 0.95, 0.5)); const q = delivery(t, FD - 0.62, FD, GM.bat.z + 6.5, hp, (s) => { const k = clamp(s / 0.5); if (s > 0.5) return c0(); const r = hp.clone().lerp(catchP, k); r.y += 0.9 * Math.sin(k * PI); return r; });
      function c0() { return FE[0].handWorld('r', V(0, 0, 0)).add(V(-0.03, 0.02, 0.05)); }
      if (q) ballAt(q, t * 24); keeper(t); JAR.place(cam, GW(-1.6, 0, -12.6), facing(GW(-1.6, 0, -12.6), 0.3), t > FD + 0.6 ? 'cheer' : 'hips', t > FD + 0.5 ? 'laugh' : 'smug', t, { k2cam: 0.6 }); },
    S_('adel33', { focusOn: FE[0], dofType: 'ws', ...gs({ crowd: 0.6, mood: (t) => (t > FD + 0.4 ? 'stand' : 'idle') }) }));
  X.im('crack', FD, () => BATW().add(V(0.25, 1.2, 0.35)), { dir: V(1, 0, 0), size: 1.1 }); X.im('turf', FD + 0.4, () => legP(0).add(V(-0.35, 0.03, 0.3)), { dir: V(-0.7, 0, 0.7), size: 1.4 });
  GFX.push({ a: T.close3, b: T.fend3 - 0.2, draw: (ctx, k) => { const A = pr(GW(1.9, 0.5, -9.2)); ring2d(ctx, [A[0], A[1]], 300, 250, k); pill(ctx, 'ONE SIDE', X.W / 2, 350, k, '#ffd23a'); } }); }

// ================= BEAT 4: "In Adelaide, a ball smashes into Australia's captain, Bill Woodfull, right over the heart." jardine: "Well bowled, Harold!"
// A4a (beat start - 'ball'): the packed ground from behind Larwood at the top of his run; crowd on its feet, the board reads THIRD TEST
{ const t0 = T.b4, t1 = T.ball4 - 0.06;
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: GW(RUNA[0] - 1.1 + 0.3 * k, 0.5, RUNA[1] - 2.0 - 0.5 * k), l: GW(RUNA[0] + 0.15, 1.5, RUNA[1] + 1), fov: 48 }; }, 'ws'),
    (u, t) => { const a = GW(RUNA[0], 0, RUNA[1] + 2), b = GW(RUNA[0], 0, RUNA[1] - 1.5); walk(LAR, a, b, t, t0 - 0.1, t1 + 0.9, PI, 'angry', { run: true, k2cam: 0.2, ry0: PI }); ballIn(LAR, 'r');
      batter(WOOD, BAT[1], BATW(), t, 'focus'); legTrap(t); keeper(t); umpire(t); },
    S_('adel33', { focusOn: LAR, dofType: 'ws', xf: true, ...gs({ crowd: 0.85, mood: 'cheer', board: BOARD({ total: 51, wkts: 1, rows: [['WOODFULL', 22]], day: 3 }) }) })); }
// A4b ('ball' - 'Well'): Woodfull at the crease: the ball smashes into his chest on 'smashes', a frozen beat, then he doubles up, his
// hand over his heart; he stays bent on 'Bill Woodfull' and half straightens on 'heart'; the close fielders stand up and stare
const HIT4 = T.smashes4 + 0.08;
{ const t0 = T.ball4 - 0.06, t1 = T.Well4 - 0.1, BP = GM.bat, L0 = [BP.x + 0.1, 1.15, BP.z];
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, L0, [BP.x + lerp(1.15, 0.85, ease(HIT4, HIT4 + 0.25, t)), lerp(0.45, 1.0, ease(HIT4, HIT4 + 0.3, t)), BP.z + lerp(3.3, 2.45, ease(HIT4, HIT4 + 0.25, t))], 0.36, 0.16, { fov: 42, dl: [0, -0.1, 0] }), 'ms'),
    (u, t) => { const p = BATW(); bodyHit(WOOD, BAT[1], p, t, HIT4, { rec: T.heart4 - 0.2, ex: [[T.heart4, 'angry']] });
      const at = t < HIT4 ? delivery(t, HIT4 - 0.62, HIT4, BP.z + 1.7, chest(WOOD, p), null, HIT4 - 0.22) : t < HIT4 + 0.5 ? chest(WOOD, p) : dropOff(chest(WOOD, p), V(0.6, 0, 0.5).normalize(), t - HIT4 - 0.5); if (at) ballAt(at, t * 20);
      keeper(t, { expr: t > HIT4 ? 'shock' : 'focus' }); crouch(FE[0], legP(0), t, [[-99, 'focus'], [HIT4 + 0.1, 'shock'], [HIT4 + 1.4, 'worried']], { ph: 0.3, up: ease(HIT4 + 0.3, HIT4 + 0.9, t) });
      crouch(FE[2], legP(2), t, [[-99, 'focus'], [HIT4 + 0.1, 'surprised']], { ph: 1.7, up: ease(HIT4 + 0.5, HIT4 + 1.1, t) }); },
    S_('adel33', { focusOn: WOOD, dofType: 'ms', kicks: [[HIT4 - 0.22, 3], [HIT4, 11]], ...gs({ crowd: 0.7, mood: (t) => (t > HIT4 + 0.5 ? 'stand' : 'idle'), board: BOARD({ total: 51, wkts: 1, rows: [['WOODFULL', 22]] }) }) }));
  ballFx(WOOD, HIT4 - 0.62, HIT4 - 0.22, HIT4, BP.z + 1.7, () => chest(WOOD, BATW()), { turf: 1.9, thump: 1.0 });
  GFX.push({ a: T.heart4 - 0.1, b: t1, draw: (ctx, k) => { const A = pr(chest(WOOD, BATW(), 1.05)); ring2d(ctx, [A[0], A[1]], 110, 110, k, '#ff4636'); } }); }
// A4c ('Well' - beat 5): Jardine close, in the slips: he claps slowly and calls it, smug; Larwood in the distance turns back to his mark
{ const t0 = T.Well4 - 0.1, t1 = T.b5, jp = [-1.7, 0, -12.6];
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [jp[0], 1.62, jp[2]], [jp[0] + 0.7, 1.2, jp[2] + 2.2], -0.22, 0.06, { fov: 40 }), 'cu'),
    (u, t) => { const p = GW(...jp), cl = Math.max(0, Math.sin((t - t0) * 7.5)), clap = t < T.Harold4 + 0.6 ? cl : 0;
      JAR.place(cam, p, facing(p, 0.35), 'idle', [[-99, 'smug'], [T.Harold4, 'scheme']], t, { k2cam: 0.75, hl: [-0.1 - 0.12 * clap, 1.2, 0.35], hr: [0.1 + 0.12 * clap, 1.2, 0.35] }); JAR.head.rotation.z = 0.07 * Math.sin(t * 2.6);
      const lp = GW(0.3, 0, lerp(H - 2, H + 2, lin(t0, t1 + 1, t))); walk(LAR, GW(0.3, 0, H - 2.5), GW(0.3, 0, H + 3), t, t0 - 0.4, t1 + 1.2, 0, 'smug', { k2cam: 0.4 }); },
    S_('adel33', { focusOn: JAR, dofType: 'cu', ...gs({ crowd: 0.7, mood: 'stand' }) })); }

// ================= BEAT 5: "Fifty thousand fans nearly riot. So when England's manager comes to say sorry, Woodfull tells him," woodfull: "There are two teams out there. One is trying to play cricket, the other is not."
// A5a (beat start - 'So'): the fans at the front of the stand on their feet, shaking fists, waving hats; the whole stand up and heaving
const FANP = (i) => { const a = 1.6 + (i - 1) * 0.031; return GW(Math.sin(a) * (35 + 1.05), 0, Math.cos(a) * (35 + 1.05)); };
{ const t0 = T.b5, t1 = T.So5 - 0.08, C = FANP(1), out = V(-Math.sin(1.6), 0, -Math.cos(1.6));
  shot(t0, 'adel', raw(t0, (t) => { const k = lin(t0, t1, t), d = 6.3 - 0.6 * k, sd = V(out.z, 0, -out.x); return { p: C.clone().addScaledVector(out, d).addScaledVector(sd, lerp(-0.9, 0.9, k)).add(V(0, 0.45, 0)), l: C.clone().add(V(0, 1.55, 0)), fov: 46 }; }, 'fs'),
    (u, t) => { FANS.forEach((c, i) => { const p = FANP(i), sh = Math.sin(t * (8 + i) + i * 2), up = act(t, t0 + 0.25 + i * 0.22, 0, 1);
        c.place(cam, p, facing(p), i === 1 ? 'raise' : 'idle', [[-99, 'angry'], [t0 + 0.9 + i * 0.3, i === 2 ? 'shock' : 'angry']], t, { k2cam: 0.8, still: true, hr: [0.32, lerp(1.1, 1.85, up) + 0.12 * sh, 0.28], hl: i === 0 ? [-0.32, lerp(1.1, 1.8, up) - 0.1 * sh, 0.28] : [-0.3, 0.9, 0.2] });
        c.body.rotation.z = 0.08 * sh; c.body.rotation.x = -0.06 * up; c.talkLevel(0.5 + 0.5 * Math.sin(t * 11 + i)); }); },
    S_('adel33', { focusOn: FANS[1], dofType: 'fs', ...gs({ crowd: 1, mood: 'stand' }) })); }
// A5b ('So' - 'There'): at the members' gate: Woodfull stands, still holding his chest; the England manager walks up with his hat in his
// hand and offers a handshake on 'sorry'; Woodfull looks away
const GATE = GM.gate, WP = () => GW(GATE.x + 1.6, 0, GATE.z + 0.5);
{ const t0 = T.So5 - 0.08, t1 = T.There5 - 0.1, OFFER = T.sorry5 - 0.1;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [GATE.x + 1.08, 1.3, GATE.z + 0.6], [GATE.x + 1.9, 0.7, GATE.z + 4.5], 0.16, 0.14, { fov: 46 }), 'ms'),
    (u, t) => { const p = WP(), turn = ease(OFFER + 0.2, OFFER + 0.7, t);
      WOOD.place(cam, p, facing(p, -0.4 - 0.5 * turn), 'idle', [[-99, 'pain'], [T.manager5, 'stern'], [OFFER + 0.3, 'angry']], t, { k2cam: 0.6, hl: [0.05, 1.12, 0.3], hr: [0.34, 0.85, 0.15] }); WOOD.body.rotation.x = 0.1 - 0.06 * turn; DB.trackPads(WOOD, cam);
      const a = GW(GATE.x - 1.2, 0, GATE.z + 1.4), b = GW(GATE.x + 0.55, 0, GATE.z + 0.9), off = act(t, OFFER, 0, 1, { wind: 0.1, wt: 0.2, go: 0.2, over: 0.1, settle: 0.4 }) * (1 - ease(t1 - 0.5, t1, t));
      walk(WARN, a, b, t, t0 - 0.2, OFFER - 0.15, 0.6, [[-99, 'worried'], [OFFER, 'kind'], [OFFER + 0.6, 'worried']], { k2cam: 0.6, hr: [lerp(0.3, 0.52, off), lerp(0.85, 1.12, off), lerp(0.15, 0.5, off)], hl: [-0.3, 1.0, 0.25] }); },
    S_('adel33', { focusOn: WOOD, dofType: 'ms', expMul: 0.95, ...gs({ crowd: 0.8, mood: 'stand' }) })); }
// A5c ('There' - beat 6): Woodfull close: he turns on the manager and says it, pointing back at the field on 'out there', a fist on 'not';
// the manager's shoulder and hat at the edge of frame sag
{ const t0 = T.There5 - 0.1, t1 = T.b6, G = GATE;
  shot(t0, 'adel', raw(t0, (t) => arcC(GW, t, t0, t1, [G.x + 1.6, 1.44, G.z + 0.5], [G.x + 2.1, 1.05, G.z + 2.8], -0.2, 0.08, { fov: 40 }), 'cu'),
    (u, t) => { const p = WP(), pt = act(t, T.two5 - 0.1, 0, 1, { wind: 0.15, wt: 0.2, go: 0.18, over: 0.15, settle: 0.4 }) * (1 - ease(T.One5 - 0.2, T.One5 + 0.1, t)), fist = act(t, T.not5 - 0.1, 0, 1) * 1, beat = Math.max(0, Math.sin((t - T.One5) * 6)) * (t > T.One5 && t < T.not5 ? 1 : 0);
      WOOD.place(cam, p, facing(p, -0.25), 'idle', [[-99, 'angry'], [T.One5, 'stern'], [T.not5, 'angry']], t, { k2cam: 0.8, still: true, hr: [lerp(0.3, 0.75, pt), lerp(0.95, 1.5, pt) + 0.08 * beat, lerp(0.2, 0.4, pt)], hl: [lerp(-0.2, -0.28, fist), lerp(1.08, 1.32, fist), 0.35] });
      WOOD.body.rotation.x = 0.06 * beat - 0.05 * fist; WOOD.head.rotation.z = 0.06 * Math.sin(t * 3.2) + 0.04 * beat; DB.trackPads(WOOD, cam);
      const mp = GW(G.x + 0.55, 0, G.z + 0.9); WARN.place(cam, mp, facing(mp, 0.9), 'idle', [[-99, 'worried'], [T.other5, 'sad']], t, { k2cam: 0.5, hl: [-0.3, 0.95, 0.2], hr: [0.3, 0.9 - 0.1 * ease(T.One5, T.not5, t), 0.25] }); WARN.body.rotation.x = 0.12 * ease(T.One5, T.not5, t); },
    S_('adel33', { focusOn: WOOD, dofType: 'cu', ...gs({ crowd: 0.7, mood: 'stand' }) })); }
}
