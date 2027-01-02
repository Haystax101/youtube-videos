// Ep 085 "Why The Winner Drives Through The Dirtiest Rubber": every shot (beats 0-8). A MADE-UP race: invented teams (purple/gold #7 "the winner",
// teal/white #12 "the rival"), no real people except the narrated 2024 case, which is shown with a plain grey car and a generic driver (no likeness).
// build(X) pushes the shots with X.shot() in time order. Every event is keyed to words (wt with fractional fallbacks); every pose, camera and prop
// value is a pure function of t; every act starts with reset(). Weight (weight.js): walkers get carry(); the official's trophy snatch and the 2024
// driver's slump go through heavy().pose / act(); the car's body rolls on its springs through spring(); the wall scare freezes, then reacts.
// Cinematic bar (083): cameras 0.3-0.8 m high beside the car, 2.3-3.3 m away, punch in on each swerve; black rubber crumbs (impact.js 'scuff' with
// rubber colours, only where a tyre meets the marbles), camera kicks on the swerves; low sun from the pit side, exposure 0.8; no floating specks.
// Sets: pits85 = brawn2009.js melbourne() (pits1998 dry; podium hidden; uMir renamed as in 082) + rubber2024.js marbles on the outside of the
// track (z -8.95..-7.2), the weighbridge in the hero garage (car nose +z on the pads), the RACE RADIO booth on the pit-building balcony.
// Set coordinates: track z -9..3 (cars run +x, clean line z -3.2), armco z -10, fence crowd -15..-11.6, pit wall z 3.6, pit lane 4.5..11.9,
// hero garage x 9..15 z 12..18, balcony floor y 4.41 from z 10.95.
import * as BR from '../../prototypes/ricks-look/brawn2009.js';
import * as RB from '../../prototypes/ricks-look/rubber2024.js';
import * as FIT from '../../prototypes/ricks-look/fit.js';
import { makeF1, makeHelmet, driverSpec } from '../../prototypes/ricks-look/f1car.js';
import { E as EZ, track, ring, act, spring, carry, heavy } from '../../prototypes/ricks-look/weight.js';

export async function build(X) {
const { THREE, V, clamp, lerp, ease, WT, TB, wp, shot: shot0, DUR, cam } = X;
try { await document.fonts.load('800 100px Poppins'); await document.fonts.load('900 100px Poppins'); } catch (e) { /* canvas falls back */ }
const PI = Math.PI, NB = X.TL.beats.length;
const wt = (b, w, frac, n = 1) => { try { return WT(b, w, n); } catch (e) { const a = TB(b), z = b + 1 < NB ? TB(b + 1) : DUR; return a + frac * (z - a); } };
const spk = (b, who, fb) => { for (const w of X.WORDS) if (w.bi === b && w.speaker === who) return w.s; return fb; };
const lin = (a, b, t) => clamp((t - a) / (b - a));
const raw = (t0, fn, type = 'ms') => { const f = (sec) => { const c = fn(t0 + sec); c.fov = c.fov ?? 40; return c; }; f.sec = true; f.type = type; return f; };
const snapIn = (c, t, at, d = 6, len = 0.12) => { c.fov -= d * ease(at - 0.04, at + len, t); return c; };
const vn = (x, y, z) => V(x, y, z).normalize();

// ---------------------------------------------------------------- light: a late-afternoon race day, low sun raking in from the pit side (exp 0.8: real darks)
Object.assign(X.LOOK, {
  race: { base: 'day', sky: ['#3a74c6', '#80b0e2', '#cadbe8', '#f6e2bc'], fog: ['#b0c2d2', 90, 900], exp: 0.80, dir: vn(0.72, 0.5, 0.48), sun: [4.0, 3.1, 2.05], amb: [[0.32, 0.40, 0.64], [0.21, 0.21, 0.17]], haze: 0,
    cast: { tint: [1.34, 1.26, 1.15], amb: '#b9b4d6', rim: '#ffe4a6', lit: [1.24, 1.1, 0.92], shade: [0.55, 0.54, 0.74], side: 0.18, form: 0.6 }, clouds: 'day', dust: 0, mist: '#ffffff' },
  was: { base: 'day', sky: ['#4a6a9a', '#8aa4c4', '#c4ccd6', '#e4e0d8'], fog: ['#aab4c0', 60, 700], exp: 0.78, dir: vn(0.6, 0.62, 0.5), sun: [3.2, 3.1, 2.9], amb: [[0.34, 0.38, 0.52], [0.2, 0.2, 0.2]], haze: 0,
    cast: { tint: [1.22, 1.2, 1.18], amb: '#a8acc4', rim: '#f4f4ff', lit: [1.15, 1.12, 1.08], shade: [0.52, 0.53, 0.68], side: 0.2, form: 0.6 }, clouds: 'day', dust: 0, mist: '#ffffff' } });
X.makeEnv();

// ---------------------------------------------------------------- set
const PITS = X.SETS.pits85 || X.addSet('pits85', await BR.melbourne(X)); PITS.userData.cam = cam;
PITS.traverse(o => { if (!o.isMesh || !o.material || o.material.name !== 'wetGround' || o.material.userData.gmir) return; const m = o.material, prev = m.onBeforeCompile; m.userData.gmir = true;
  m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/\buMir\b/g, 'uGMir'); sh.vertexShader = sh.vertexShader.replace(/\buMir\b/g, 'uGMir'); if (sh.uniforms.uMir) { sh.uniforms.uGMir = sh.uniforms.uMir; delete sh.uniforms.uMir; } };
  const ck = m.customProgramCacheKey; m.customProgramCacheKey = () => (ck ? ck() : '') + 'gmir'; m.needsUpdate = true; });
{ const pod = PITS.getObjectByName('podium'); if (pod) pod.visible = false; }
const PU = PITS.userData, pw = (x, y, z) => wp(PITS, V(x, y, z));
PU.extras({ crew: true, guests: false }); PU.gantry(false);
PU.classes = PU.classes || {}; const addCls = (o) => { for (const [k, v] of Object.entries(o || {})) PU.classes[k] = [...(PU.classes[k] || []), ...v]; };
const MB = RB.marbles(THREE, { x0: -70, x1: 230, z0: -8.95, z1: -7.2, n: 16000 }); PITS.add(MB); addCls(MB.userData.classes);
// the weighbridge in the hero garage: car nose +z (toward the back wall) on the pads; display post by the left wall facing the door; PARC FERME board on the right
const SC = RB.scales(THREE); SC.position.set(12, 0.03, 15.0); SC.rotation.y = -PI / 2; PITS.add(SC); SC.updateMatrixWorld(true);
{ const D = SC.userData.dispG, Bd = SC.userData.boardG; PITS.add(D); D.position.set(9.75, 0.03, 16.2); D.rotation.set(0, 1.75, 0); PITS.add(Bd); Bd.position.set(14.2, 0.03, 17.6); Bd.rotation.set(0, -0.5, 0); }
const DISP = () => pw(9.75, 2.58, 16.2);
const BOOTH = RB.booth(THREE); BOOTH.position.set(-18, 4.41, 9.9); BOOTH.rotation.y = PI; PITS.add(BOOTH);
addCls(SC.userData.classes); addCls(BOOTH.userData.classes); PITS.updateMatrixWorld(true);
const BW = (x, y, z) => { BOOTH.updateMatrixWorld(true); return BOOTH.localToWorld(V(x, y, z)); };
{ const q = BW(0.2, 2.0, 0.7); X.LOOK.booth = { ...X.LOOK.race, exp: 0.9, bounce: { p: [q.x, q.y, q.z], col: [2.4, 1.9, 1.4] } }; X.makeEnv(); }   // the booth: the race light plus a warm ceiling bounce

// ---------------------------------------------------------------- cast (flat sticky people, rich faces, full-width sleeves and trousers)
const mk = (spec, name) => { const c = X.addCast(X.makeSticky(THREE, { rich: X.RICH, ...spec })); c.qaName = name; return c; };
const SU = (sp, leg) => ({ ...sp, steam: false, limbC: '#dccac8', handR: 1.9, sleeveR: 0.036, sleeveTo: 0.88, trousers: { c: leg || sp.legC || '#3a3a44' } });
const PUR = '#6a2fa0', GOLD = '#f2c230', TEAL = '#138f8c', WHT = '#f2f0ea';
const WIN = mk(SU({ ...driverSpec({ color: PUR, trim: GOLD }), seed: 8501, hair: '#3a2416', hairStyle: 'side', brows: 'thick', browC: '#2a1a12' }, PUR), 'winner');
const RIV = mk(SU({ ...driverSpec({ color: TEAL, trim: WHT }), seed: 8502, hair: '#c8742a', hairStyle: 'bowl', brows: 'thick', browC: '#8a4a1a', wide: 1.06 }, TEAL), 'rival');
const COM = mk(SU({ bean: true, seed: 8503, hat: 'none', hair: '#2a1a14', hairStyle: 'bob', brows: 'thick', browC: '#1a1210', wide: 0.94, costume: { base: '#c8342c', coat: '#2b2f3c', lapels: '#20242e', buttons: '#d8c8a0', seed: 8503 }, sleeve: '#2b2f3c', legC: '#2b2f3c', shoe: '#1e1a1e' }, '#2b2f3c'), 'commentator');
const OFF = mk(SU({ ...BR.officialSpec(0), seed: 8504, hair: '#8a8a8a', glasses: true, tache: true, tacheC: '#7a7a7a' }, '#2a3040'), 'official');
const OLDD = mk(SU({ ...driverSpec({ color: '#9aa0aa', trim: '#2a2c34' }), seed: 8505, hair: '#2a1a12', hairStyle: 'side' }, '#9aa0aa'), 'driver2024');
const CREW = [0, 1].map(i => mk(SU({ ...BR.staffSpec(i, 'honda'), seed: 8510 + i }, '#2a2e3a'), 'crew' + i));
const ALL = [WIN, RIV, COM, OFF, OLDD, ...CREW];
RIV.setTalk(X.talk('rival')); COM.setTalk(X.talk('commentator')); OFF.setTalk(X.talk('official'));

// ---------------------------------------------------------------- cars and props
const carOf = async (o) => { const g = await makeF1(X, o); g.traverse(q => { if (q.isMesh) q.userData.noFit = true; }); RB.tyreLumps(THREE, g, { n: 170, seed: o.number.length * 11 + 3 }); return X.addProp(g); };
const C7 = await carOf({ body: PUR, trim: GOLD, accent: '#17121c', number: '7' });
const C12 = await carOf({ body: TEAL, trim: WHT, accent: '#17121c', number: '12' });
const CG = await carOf({ body: '#8c929c', trim: '#2a2c34', accent: '#17121c', number: '0' });   // the 2024 stand-in: plain grey, a number that is not the real car's
const CARS = [C7, C12, CG];
const P_ = (o) => { o.traverse(q => (q.userData.noCheck = true)); return X.addProp(o); };
const HW = P_(makeHelmet(X, PUR, { trim: GOLD })), HR = P_(makeHelmet(X, TEAL, { trim: WHT })), HG = P_(makeHelmet(X, '#9aa0aa', { trim: '#2a2c34' }));
const TROPHY = P_(BR.trophy(THREE, 0)), CLIP = P_(BR.papers(THREE));
const MYPROPS = [HW, HR, HG, TROPHY, CLIP];
const tyreHeat = (g, k) => { const m = g.userData.mats.tyre; m.emissive.set('#8a2a12'); m.emissiveIntensity = 0.06 * clamp(k); };

// ---------------------------------------------------------------- helpers
const reset = () => { for (const c of ALL) { c.turn = null; c.root.rotation.set(0, 0, 0); c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.head.rotation.set(0, 0, 0); }
  for (const p of MYPROPS) { p.rotation.set(0, 0, 0); p.scale.setScalar(1); }
  for (const g of CARS) { g.rotation.set(0, 0, 0); g.userData.steer(0); g.userData.lumps(0); tyreHeat(g, 0); g.userData.chassis.rotation.set(0, 0, 0); }
  SC.userData.show({ kg: null, state: 'idle' }); BOOTH.userData.onAir(1); PU.marshalFlag(null); };
const shot = (t0, env, camf, fn, o) => shot0(t0, env, camf, (u, t) => { reset(); return fn(u, t); }, o);
const S_ = (o = {}) => ({ place: 'pits85', noFit: true, noDutch: true, live: 0, dofType: 'ms', ...o });
const fc = (p, off = 0) => Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + off;
const E = (e) => (Array.isArray(e) ? e : [[-99, e]]);
const HV = new Map(), H = (c) => { if (!HV.has(c)) HV.set(c, heavy(THREE, c)); return HV.get(c); };
const stand = (c, p, t, ex, o = {}) => { c.place(cam, p, o.ry ?? fc(p, o.off ?? 0), o.pose || 'idle', E(ex), t, { k2cam: 0.7, ...o }); if (o.fwd) c.body.rotation.x += o.fwd; if (o.nod) c.head.rotation.x += o.nod; if (o.tilt) c.body.rotation.z += o.tilt; c.root.updateMatrixWorld(true); return c; };
const walk = (c, a, b, t0, t1, t, ex, o = {}) => { const d = b.clone().sub(a), yaw = Math.atan2(d.x, d.z); c.walkTo(cam, a, b, t, t0, t1, o.ryEnd ?? yaw, o.pose || 'idle', E(ex), t, { ry0: o.ry0 ?? yaw, k2cam: 0.6, ...(o.w || {}) });
  carry(c, t, (q) => { const k = ease(t0, t1, q); return { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }; }, { gain: o.gain ?? 1 }); return c; };
const wearH = (c, h) => { h.visible = true; c.root.updateMatrixWorld(true); FIT.wear(c, h); };
const clipIn = (c) => { const q = c.handWorld('l', V(0, 0, 0)); CLIP.visible = true; CLIP.position.copy(q); CLIP.rotation.set(-0.9, fc(q), 0); CLIP.updateMatrixWorld(true); };
// a car on a path: path(t) -> { x, z } in set space. Yaw from the direction of travel, steer from the turn rate; the body rolls on its springs
// (spring() of the turn: late, past, settle)
const yawAt = (path, t) => { const a = path(t - 0.04), b = path(t + 0.04); return Math.atan2(-(b.z - a.z), b.x - a.x); };
const dYaw = (a, b) => ((b - a + PI * 3) % (2 * PI)) - PI;
const carPose = (g, path, t, o = {}) => { const p = path(t), yaw = o.yaw ?? yawAt(path, t), turn = dYaw(yaw, yawAt(path, t + 0.12)); const a = path(t - 0.05), b = path(t + 0.05), sp = o.speed ?? Math.hypot(b.x - a.x, b.z - a.z) / 0.1;
  g.visible = true; g.position.copy(pw(p.x, 0, p.z)); g.rotation.set(0, yaw, 0); g.updateMatrixWorld(true);
  g.userData.drive(t, { speed: sp, dist: o.dist ?? p.x, steer: clamp(turn * 2.2, -0.45, 0.45), rain: false, spray: false });
  const roll = spring((q) => clamp(dYaw(yawAt(path, q), yawAt(path, q + 0.12)) * 0.35, -0.06, 0.06), t, { f: 1.6, z: 0.35 });
  g.userData.chassis.rotation.x += roll * (o.rollK ?? 1); return { p, yaw, sp }; };
const sit = (g, c, h, t, ex, o = {}) => { g.userData.sitIn(c, t, ex, { helmet: h, ...o }); h.visible = true; X.SEAT.set(c, g); };
// the four tyre contact points of a car (world) at time t
const WHEELS = [[1.45, 0.735], [1.45, -0.735], [-1.45, 0.70], [-1.45, -0.70]];
const contact = (path, t, i) => { const p = path(t), y = yawAt(path, t), [a, b] = WHEELS[i]; return pw(p.x + a * Math.cos(y) + b * Math.sin(y), 0.02, p.z - a * Math.sin(y) + b * Math.cos(y)); };
// black crumbs flick up wherever a tyre runs through the marbles (set z -9.0..-7.05), every 'step' seconds, thrown back and out
const crumbs = (path, a, b, o = {}) => { const st = o.step ?? 0.11; for (let T = a; T < b; T += st) for (const i of o.wheels || [0, 1, 2, 3]) { const q = contact(path, T, i), z = q.z - PITS.position.z; if (z > -7.05 || z < -9.0) continue;
  const y = yawAt(path, T), back = V(-Math.cos(y), 0, Math.sin(y)), side = V(Math.sin(y), 0, Math.cos(y)).multiplyScalar(WHEELS[i][1] > 0 ? 1 : -1);
  X.im(o.big && i < 2 ? 'turf' : 'scuff', T + (i % 2) * 0.03, () => q, { dir: back.addScaledVector(side, 0.6), size: (o.size ?? 1.0) * (i < 2 ? 1 : 1.15) }); } };
const cl = (g, x, y, z) => { g.updateMatrixWorld(true); return g.localToWorld(V(x, y, z)); };

// ---------------------------------------------------------------- overlay graphics (2D canvas, anchored to world points)
const GFX = [];
const pr = (w) => { const v = w.clone().project(cam); return [(v.x * 0.5 + 0.5) * X.W, (-v.y * 0.5 + 0.5) * X.H, v.z]; };
const pill = (ctx, s, x, y, k, col = '#ffffff', fg = '#17121c') => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const sc = 0.5 + 0.5 * Math.min(1, k * 1.25) + 0.08 * Math.sin(Math.min(1, k) * PI); ctx.scale(sc, sc); ctx.font = '800 72px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const w = ctx.measureText(s).width + 80; ctx.fillStyle = col; ctx.strokeStyle = '#17121c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-w / 2, -56, w, 112, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.fillText(s, 0, 4); ctx.restore(); };
const arrow = (ctx, A, B, col, k, w = 24) => { if (k <= 0) return; const N = 24, pts = []; for (let i = 0; i <= N; i++) { const u = (i / N) * k; pts.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u)]); }
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = '#17121c'; ctx.lineWidth = w + 14; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  const [x1, y1] = pts.at(-1), [x0, y0] = pts.at(-3), an = Math.atan2(y1 - y0, x1 - x0); ctx.translate(x1, y1); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -34); ctx.lineTo(-22, 34); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = '#17121c'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
{ const prev = X.ovl; X.ovl = (ctx, t) => { if (prev) prev(ctx, t); for (const g of GFX) if (t >= g.a && t < g.b) { const k = clamp((t - g.a) / 0.25) * clamp((g.b - t) / 0.15); g.draw(ctx, k, t); } }; }

// ================================================================ words
const T = {
  b0: TB(0), won0: wt(0, 'won', 0.3), why0: wt(0, 'why', 0.55), steering0: wt(0, 'steering', 0.7), rubbish0: wt(0, 'rubbish', 0.9),
  b1: TB(1), weighed1: wt(1, 'weighed', 0.3), light1: wt(1, 'light', 0.65), loses1: wt(1, 'loses', 0.85),
  b2: TB(2), two2: wt(2, 'two', 0.1), swerves2: wt(2, 'swerves', 0.35), lumps2: wt(2, 'lumps', 0.55), over2: wt(2, 'over', 0.95),
  b3: TB(3), bounces3: wt(3, 'bounces', 0.15), one3: wt(3, 'one', 0.3), swings3: wt(3, 'swings', 0.42), harder3: wt(3, 'harder', 0.6), Somebody3: wt(3, 'Somebody', 0.82),
  b4: TB(4), clips4: wt(4, 'clips', 0.08), three4: wt(4, 'three', 0.2), last4: wt(4, 'last', 0.4), This4: wt(4, 'This', 0.62), sticks4: wt(4, 'sticks', 0.72), lumpy4: wt(4, 'lumpy', 0.88), black4: wt(4, 'black', 0.95),
  b5: TB(5), hot5: wt(5, 'hot', 0.1), glue5: wt(5, 'glue', 0.52), And5: wt(5, 'And', 0.6), two5: wt(5, 'two', 0.9),
  b6: TB(6), legal6: wt(6, 'legal', 0.3), whisker6: wt(6, 'whisker', 0.5), stands6: wt(6, 'stands', 0.9),
  b7: TB(7), won7: wt(7, 'won', 0.4), light7: wt(7, 'light', 0.75), lost7: wt(7, 'lost', 0.92),
  b8: TB(8), Genius8: wt(8, 'Genius', 0.1), cheating8: wt(8, 'cheating', 0.6) };
T.rival2 = spk(2, 'rival', wt(2, 'Mate', 0.7)); T.com3 = spk(3, 'commentator', wt(3, 'driving', 0.68)); T.rival4 = spk(4, 'rival', wt(4, 'lost', 0.52)); T.off6 = spk(6, 'official', wt(6, 'car', 0.6));
X.P085 = { T, THUMB: null };

// ---------------------------------------------------------------- the countdown chip: distance to the scales, shrinking through the three tries
{ const dist = track([[T.b2 + 0.1, 2.35], [T.two2, 2.0], [T.one3, 1.0], [T.three4, 0.3], [T.b5 - 0.2, 0.05]]);
  const prev = X.chipFn; X.chipFn = (t) => { if (t > T.b2 + 0.05 && t < T.b5 - 0.25) { const d = dist(t), s = d >= 0.995 ? `${d.toFixed(1)} KM` : `${Math.round(d * 100) * 10} M`;
      return [`SCALES: *${s}*`, clamp((t - T.b2 - 0.05) / 0.15) * clamp((T.b5 - 0.25 - t) / 0.2)]; } return prev ? prev(t) : null; }; }

// ================================================================ BEAT 0 "This driver just won the race, so why is he steering into the rubbish?"
// A0a (0 - 'why'): FRAME 1: low on the outside edge of the track, the purple car comes at the lens and, in the first half second, swings left into the
// marbles: black crumbs flick off the tyres. The driver's face in the open helmet, grinning. The camera tracks back with him and punches in.
const V0 = 9.0;
const pathA = (t) => ({ x: 20 + V0 * t, z: track([[0, -4.6], [0.55, -7.9], [2.6, -8.1]])(t) });
{ const t0 = 0, t1 = T.why0 - 0.08;
  shot(t0, 'race', raw(t0, (t) => { const p = pathA(t), k = ease(0.3, 0.9, t); return snapIn({ p: pw(p.x + lerp(5.2, 3.3, k), lerp(0.5, 0.62, k), lerp(-6.3, -5.9, k)), l: pw(p.x + 0.2, 0.72, p.z + 0.1), fov: 46 }, t, 0.5, 5, 0.18); }, 'ms'),
    (u, t) => { carPose(C7, pathA, t); sit(C7, WIN, HW, t, [[-99, 'focus'], [0.35, 'grin'], [1.4, 'scheme']], { look: 0.5 * ease(0.8, 1.2, t) }); },
    S_({ focusOn: WIN, crowd: 0.55, kicks: [[0.5, 3.5]] }));
  crumbs(pathA, 0.38, t1 + 0.05, { size: 1.05 }); }
// A0b ('why' - beat 1): knee-high beside the front tyre as it chews through the marbles; the driver looks down at it, then at us, grinning on 'rubbish'
{ const t0 = T.why0 - 0.08, t1 = T.b1;
  shot(t0, 'race', raw(t0, (t) => { const p = pathA(t), k = lin(t0, t1, t); return { p: pw(p.x + 2.9 - 0.5 * k, 0.42, p.z + 2.55), l: pw(p.x + 0.6, 0.62, p.z + 0.2), fov: 44 }; }, 'ms'),
    (u, t) => { carPose(C7, pathA, t); sit(C7, WIN, HW, t, [[-99, 'scheme'], [T.steering0, 'focus'], [T.rubbish0 - 0.1, 'grin']], { look: lerp(-0.5, 0.4, ease(T.steering0, T.rubbish0, t)), k2cam: 0.9 }); },
    S_({ focusOn: WIN, crowd: 0.6, dofType: 'cu', kicks: [[t0 + 0.15, 2]] }));
  crumbs(pathA, t0 - 0.2, t1 + 0.05, { size: 1.1, step: 0.09 }); }

// ================================================================ BEAT 1 "Because his car gets weighed after the race, and if it's too light, he loses the win."
// B1a (beat 1 - 'light'): the weighbridge in the garage: the official walks in past the empty pads and taps the display on 'weighed' (MINIMUM 798.0)
// B1b ('light' - beat 2): the official holds the winner's trophy; on 'loses' he whips it behind his back (act) and wags a finger at us
const GZ = 15.0, OFFP = () => pw(10.75, 0.03, 15.0);
{ const t0 = T.b1, t1 = T.light1 - 0.25, a = pw(12.4, 0.03, 12.5), b = OFFP(), tap = T.weighed1 + 0.05;
  shot(t0, 'race', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(13.9 - 0.3 * k, lerp(0.75, 0.9, k), 14.0 + 0.3 * k), l: pw(10.3, lerp(1.45, 1.75, k), 15.4), fov: 46 }; }, 'ms'),
    (u, t) => { if (t < t0 + 1.2) walk(OFF, a, b, t0 - 0.3, t0 + 1.2, t, [[-99, 'stern'], [t0 + 0.8, 'sceptical']]);
      else stand(OFF, b, t, [[-99, 'sceptical'], [tap + 0.3, 'stern']], { ry: fc(b, -0.55), still: true, hr: [0.34 + 0.2 * act(t, tap, 0, 1, { settle: 0.4 }), 1.55 + 0.15 * act(t, tap, 0, 1), 0.5], hl: [-0.24, 1.0, 0.15] }); OFF.body.rotation.x += 0.07 * ring(t, t0 + 1.2, 2, 0.35);
      SC.userData.show({ kg: null, state: 'idle', label: t > tap ? 'MINIMUM WEIGHT' : 'CAR WEIGHT', min: 798 });
      CREW.forEach((c, i) => { const p = pw(9.6 + i * 4.6, 0.03, 12.4); stand(c, p, t, i ? 'focus' : 'sceptical', { ry: PI * (i ? 0.9 : 1.1) }); }); },
    S_({ focusOn: OFF, xf: true, crowd: 0.3, half: 6 })); }
{ const t0 = T.light1 - 0.25, t1 = T.b2, p = OFFP(), sn = T.loses1 - 0.1;
  shot(t0, 'race', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: pw(13.1 - 0.7 * k, 1.1 + 0.15 * k, 12.8 + 0.3 * k), l: pw(10.75, 1.45, 15.0), fov: 43 - 2 * k }, t, sn + 0.05, 5, 0.15); }, 'cu'),
    (u, t) => { const k = act(t, sn, 0, 1, { wind: 0.15, wt: 0.2, go: 0.16, over: 0.12, settle: 0.35 }), wag = t > sn + 0.5 ? Math.sin((t - sn - 0.5) * 11) : 0;
      stand(OFF, p, t, [[-99, 'sceptical'], [sn - 0.05, 'stern'], [sn + 0.45, 'smug']], { ry: fc(p, -0.2), still: true, hr: [lerp(0.22, 0.42, k), lerp(1.2 + 0.22 * (act(t, t0 + 0.3, 0, 1, { settle: 0.35 }) - 1) + 0.04 * Math.sin(t * 5), 0.95, k), lerp(0.42, -0.2, k)], hl: [-0.3 + 0.05 * wag * ease(sn + 0.4, sn + 0.6, t), lerp(1.05, 1.62, ease(sn + 0.3, sn + 0.55, t)), 0.35] });
      OFF.body.rotation.y = 0.25 * k; const h = OFF.handWorld('r', V(0, 0, 0)); TROPHY.visible = true; TROPHY.position.copy(h).add(V(0, -0.08, 0)); TROPHY.scale.setScalar(0.85); TROPHY.rotation.set(0, 0, -0.2 * k); TROPHY.updateMatrixWorld(true);
      SC.userData.show({ kg: null, state: 'light', label: 'TOO LIGHT?', min: 798 }); },
    S_({ focusOn: OFF, crowd: 0.3, dofType: 'cu', half: 5 })); }

// ================================================================ BEAT 2 "So with two kilometres to the scales, he swerves off the clean line into lumps of old rubber." / rival
// C2a (beat 2 - 'lumps'): ankle-high on the track, the car on the clean line; on 'swerves' it cuts across into the marbles, crumbs spray, punch in.
const pathC = (t) => ({ x: -50 + V0 * (t - T.b2), z: track([[T.b2, -3.2], [T.swerves2 - 0.05, -3.3], [T.swerves2 + 0.6, -7.9], [T.b3 + 3, -8.1]])(t) });
{ const t0 = T.b2, t1 = T.lumps2 - 0.05;
  shot(t0, 'race', raw(t0, (t) => { const p = pathC(t), k = ease(T.swerves2 + 0.35, T.swerves2 + 0.6, t); return { p: pw(p.x + lerp(6.0, 3.6, k), lerp(0.45, 0.55, k), lerp(-1.2, -4.4, k)), l: pw(p.x + 0.3, 0.7, p.z + 0.2 * k), fov: lerp(48, 44, k) }; }, 'ms'),
    (u, t) => { carPose(C7, pathC, t); sit(C7, WIN, HW, t, [[-99, 'happy'], [T.swerves2 - 0.3, 'focus'], [T.swerves2 + 0.5, 'grin']], { look: 0.6 * ease(T.swerves2 - 0.4, T.swerves2, t) * (1 - ease(T.swerves2 + 0.5, T.swerves2 + 0.9, t)) }); PU.marshalFlag('chequered'); },
    S_({ focusOn: WIN, crowd: (t) => 0.5 + 0.4 * ease(T.swerves2 + 0.4, T.swerves2 + 1, t), kicks: [[T.swerves2 + 0.5, 4]] }));
  crumbs(pathC, T.swerves2 + 0.35, t1 + 0.05, { size: 1.15, big: true }); }
// C2b ('lumps' - rival): tight on the front tyre in the marbles: crumbs hit the clean tyre and bounce straight off
{ const t0 = T.lumps2 - 0.05, t1 = T.rival2 - 0.12;
  shot(t0, 'race', raw(t0, (t) => { const p = pathC(t), k = lin(t0, t1, t); return { p: pw(p.x + 3.3 - 0.2 * k, 0.45, p.z + 1.65), l: pw(p.x + 1.4, 0.36, p.z + 0.65), fov: 44 }; }, 'insert'),
    (u, t) => { carPose(C7, pathC, t); sit(C7, WIN, HW, t, 'focus'); },
    S_({ focusOn: null, crowd: 0.6, dofType: 'insert' }));
  crumbs(pathC, t0 - 0.15, t1 + 0.05, { size: 0.95, step: 0.07, wheels: [0, 2] }); }
// C2c (rival line): the teal rival rolls up alongside on the clean line, face open in his helmet, points at the purple car and howls with laughter
const pathR = (t) => ({ x: -58 + V0 * (t - T.b2) + 0.6 * Math.sin(t * 0.7), z: -4.6 });
{ const t0 = T.rival2 - 0.12, t1 = T.b3;
  shot(t0, 'race', raw(t0, (t) => { const p = pathR(t), k = lin(t0, t1, t); return { p: pw(p.x + 2.6 + 0.3 * k, 0.78, p.z + 2.3 - 0.2 * k), l: pw(p.x - 0.05, 0.98, p.z), fov: 40 }; }, 'cu'),
    (u, t) => { carPose(C12, pathR, t); const pt = ease(T.rival2, T.rival2 + 0.25, t);
      sit(C12, RIV, HR, t, [[-99, 'laugh'], [T.over2 - 0.2, 'grin'], [T.over2 + 0.3, 'laugh']], { look: 0.9 * pt, hr: pt > 0.05 ? [lerp(0.2, 0.46, pt), lerp(1.0, 1.42, pt) + 0.04 * Math.sin(t * 9), lerp(0.3, 0.5, pt)] : undefined, k2cam: 0.9 });
      RIV.head.rotation.z += 0.08 * Math.sin(t * 10) * pt; carPose(C7, pathC, t); sit(C7, WIN, HW, t, 'focus'); },
    S_({ focusOn: RIV, crowd: 0.6, dofType: 'cu' })); }

// ================================================================ BEAT 3 "But the rubber just bounces off, so with one kilometre left he swings back in, even harder." / commentator
// D3a (beat 3 - 'one'): low ahead of the front wheel looking back into the cockpit: crumbs bounce off the clean tyre; the driver looks down at it, frowns
const pathD = (t) => ({ x: -55 + V0 * (t - T.b3), z: track([[T.b3, -8.0], [T.one3 - 0.2, -6.0], [T.swings3 - 0.1, -4.2], [T.swings3 + 0.45, -8.3], [T.b4, -8.2]])(t) });
{ const t0 = T.b3, t1 = T.one3 - 0.12;
  shot(t0, 'race', raw(t0, (t) => { const p = pathD(t); return { p: pw(p.x + 3.0, 0.55, p.z + 1.45), l: pw(p.x + 0.2, 0.72, p.z + 0.1), fov: 42 }; }, 'ms'),
    (u, t) => { carPose(C7, pathD, t); sit(C7, WIN, HW, t, [[-99, 'sceptical'], [T.bounces3 + 0.2, 'angry'], [T.bounces3 + 0.8, 'sceptical']], { look: lerp(0.15, -0.55, ease(t0 + 0.1, t0 + 0.5, t)) + 0.5 * ease(T.one3 - 0.7, T.one3 - 0.3, t), k2cam: 0.85 }); },
    S_({ focusOn: WIN, crowd: 0.55 }));
  crumbs(pathD, t0 - 0.1, t1 + 0.05, { size: 0.95, step: 0.08 }); }
// D3b ('one' - commentator): wide-low from the track with the grandstand behind: he cuts hard back into the marbles, a big spray, the crowd laughs
{ const t0 = T.one3 - 0.12, t1 = T.com3 - 0.12;
  shot(t0, 'race', raw(t0, (t) => { const p = pathD(t), k = ease(T.swings3 + 0.3, T.swings3 + 0.55, t); return { p: pw(p.x + lerp(4.6, 3.3, k), lerp(0.55, 0.6, k), lerp(-1.6, -3.6, k)), l: pw(p.x + 0.3, 0.78, p.z - 0.2), fov: lerp(48, 44, k) }; }, 'ms'),
    (u, t) => { carPose(C7, pathD, t, { rollK: 1.8 }); sit(C7, WIN, HW, t, [[-99, 'focus'], [T.swings3, 'angry'], [T.harder3 + 0.2, 'focus']], { look: 0.35 * Math.sin((t - t0) * 2) }); PU.marshalFlag('chequered'); },
    S_({ focusOn: WIN, crowd: (t) => 0.55 + 0.4 * ease(T.swings3 + 0.4, T.swings3 + 0.9, t), kicks: [[T.swings3 + 0.45, 6]] }));
  crumbs(pathD, T.swings3 + 0.3, t1 + 0.05, { size: 1.4, big: true, step: 0.09 }); }
// D3c (commentator line): the RACE RADIO booth on the pit building: she cracks up at the monitor, slaps the desk, points out at the track
{ const t0 = T.com3 - 0.12, t1 = T.b4, slap = T.Somebody3 - 0.1;
  shot(t0, 'booth', raw(t0, (t) => { const k = lin(t0, t1, t); return snapIn({ p: BW(-0.55 + 0.35 * k, 1.38, 2.15 - 0.15 * k), l: BW(0.05, 1.5, -0.35), fov: 42 }, t, slap + 0.05, 4, 0.14); }, 'cu'),
    (u, t) => { const p = BW(0, 0.06, -0.5), s1 = act(t, slap, 0, 1, { wind: 0.2, wt: 0.2, go: 0.1, over: 0.2, settle: 0.3 }), pt = ease(slap + 0.5, slap + 0.75, t);
      stand(COM, p, t, [[-99, 'laugh'], [slap + 0.05, 'grin'], [slap + 0.3, 'laugh']], { ry: fc(p, 0.1), still: true, k2cam: 0.8, hl: [-0.3, lerp(1.0, 0.9, s1) + 0.05 * Math.sin(t * 8), lerp(0.3, 0.6, s1)], hr: pt > 0.02 ? [lerp(0.3, 0.55, pt), lerp(1.1, 1.5, pt), lerp(0.3, 0.6, pt)] : [0.28, 1.02 + 0.06 * Math.sin(t * 8 + 1), 0.35], fwd: 0.1 * s1 + 0.04 * Math.abs(Math.sin(t * 7)) });
      COM.head.rotation.z += 0.07 * Math.sin(t * 9); },
    S_({ focusOn: COM, crowd: 0.6, dofType: 'cu', half: 4, kicks: [[slap + 0.02, 1.5]] })); }

// ================================================================ BEAT 4 "And he nearly clips the wall, so with three hundred metres left, he tries one last time." / rival / "This time the rubber sticks..."
// E4a (beat 4 - 'three'): camera tight against the armco at knee height: the car slides wide and passes a hand's width from the barrier; the driver's
// eyes go wide (frozen beat), then he wrenches it away; the crowd behind the fence gasps
const pathE = (t) => ({ x: -60 + V0 * (t - T.b4), z: track([[T.b4, -7.6], [T.clips4 + 0.05, -8.75], [T.clips4 + 0.55, -8.6], [T.three4 + 0.2, -5.0], [T.last4 - 0.3, -4.4], [T.last4 + 0.35, -8.2], [T.b5, -8.3]])(t) });
{ const t0 = T.b4, t1 = T.three4 - 0.1, near = T.clips4 + 0.05;
  shot(t0, 'race', raw(t0, (t) => { const p = pathE(t), k = ease(near - 0.1, near + 0.15, t); return { p: pw(p.x + lerp(5.5, 3.2, k), 0.62, -9.55), l: pw(p.x + 0.1, 0.78, p.z + 0.3), fov: lerp(46, 40, k) }; }, 'ms'),
    (u, t) => { carPose(C7, pathE, t, { rollK: 1.6 }); sit(C7, WIN, HW, t, [[-99, 'focus'], [near - 0.15, 'panic'], [near + 0.5, 'shock'], [T.three4 - 0.5, 'worried']], { look: lerp(0, -0.7, ease(near - 0.2, near, t)) * (1 - ease(near + 0.6, near + 1.0, t)) }); },
    S_({ focusOn: WIN, crowd: (t) => (t > near ? 0.95 : 0.5), kicks: [[near, 5]] }));
  crumbs(pathE, t0, t1 + 0.05, { size: 1.0 }); }
// E4b ('three' - rival): close on his face: jaw set, he looks at the marbles, then throws the car in one last time
{ const t0 = T.three4 - 0.1, t1 = T.rival4 - 0.12;
  shot(t0, 'race', raw(t0, (t) => { const p = pathE(t), k = ease(T.last4 - 0.1, T.last4 + 0.2, t); return snapIn({ p: pw(p.x + 2.2, lerp(0.95, 0.7, k), p.z + lerp(2.3, 1.6, k)), l: pw(p.x - 0.05, 0.98, p.z), fov: 40 }, t, T.last4, 5, 0.14); }, 'cu'),
    (u, t) => { carPose(C7, pathE, t, { rollK: 1.8 }); sit(C7, WIN, HW, t, [[-99, 'worried'], [t0 + 0.6, 'focus'], [T.last4 - 0.2, 'angry']], { look: lerp(0.2, -0.65, ease(t0 + 0.4, t0 + 0.9, t)) * (1 - ease(T.last4 - 0.25, T.last4, t)), k2cam: 0.9 }); WIN.head.rotation.x += 0.08 * ease(T.last4 - 0.3, T.last4, t); },
    S_({ focusOn: WIN, crowd: 0.7, dofType: 'cu', kicks: [[T.last4 + 0.3, 3]] })); }
// E4c (rival line): the rival, behind, doubled up laughing in his cockpit, banging the side of his car
const pR4 = (t) => ({ x: -72 + V0 * (t - T.b4), z: -4.8 });
{ const t0 = T.rival4 - 0.12, t1 = T.This4 - 0.1;
  shot(t0, 'race', raw(t0, (t) => { const p = pR4(t); return { p: pw(p.x + 2.4, 0.85, p.z - 2.2), l: pw(p.x - 0.05, 1.0, p.z), fov: 40 }; }, 'cu'),
    (u, t) => { carPose(C12, pR4, t); const b = act(t, t0 + 0.3, 0, 1, { settle: 0.5 }); sit(C12, RIV, HR, t, [[-99, 'laugh'], [t0 + 0.55, 'grin'], [t0 + 0.8, 'laugh']], { look: -0.8, hl: [-0.5, lerp(1.0, 1.35, b) + 0.08 * Math.abs(Math.sin(t * 9)), 0.2], k2cam: 0.9 }); RIV.body.rotation.x += 0.12 * Math.abs(Math.sin(t * 6)); },
    S_({ focusOn: RIV, crowd: 0.6, dofType: 'cu' })); }
// E4d ('This' - beat 5): low on the front tyre in the thick marbles: this time the crumbs stick; the tyre turns lumpy and black as it rolls; pull out to
// the driver's face breaking into a grin
const pathE2 = (t) => ({ x: 30 + 7.5 * (t - T.This4), z: -8.15 });
{ const t0 = T.This4 - 0.1, t1 = T.b5, st = T.sticks4;
  shot(t0, 'race', raw(t0, (t) => { const p = pathE2(t), k = ease(T.lumpy4 - 0.2, T.black4 + 0.3, t); return { p: pw(p.x + lerp(3.0, 3.4, k), lerp(0.45, 0.78, k), p.z + lerp(1.5, 2.6, k)), l: pw(p.x + lerp(1.45, 0.5, k), lerp(0.36, 0.8, k), p.z + lerp(0.7, 0.2, k)), fov: 42 }; }, 'insert'),
    (u, t) => { carPose(C7, pathE2, t, { speed: 7.5 }); C7.userData.lumps(ease(st - 0.15, T.black4, t)); sit(C7, WIN, HW, t, [[-99, 'focus'], [T.lumpy4, 'surprised'], [T.black4, 'grin']], { look: -0.4 * (1 - ease(T.lumpy4, T.black4, t)), k2cam: 0.85 }); },
    S_({ focusOn: WIN, crowd: 0.6, dofSeq: [[0, 'insert'], [T.lumpy4, 'ms']] }));
  crumbs(pathE2, t0 - 0.1, st + 0.1, { size: 0.9, step: 0.08, wheels: [0, 2] }); crumbs(pathE2, st + 0.1, t1, { size: 0.45, step: 0.16, wheels: [0] }); }

// ================================================================ BEAT 5 "You see, hot tyres are sticky, so they grab the old rubber like glue. And all that rubber can weigh up to two kilos."
// F5a (beat 5 - 'And'): the hot tyre close up, glowing: crumbs on the track are picked up and stay on it; label HOT = STICKY
const pathF = (t) => ({ x: 60 + 2.6 * (t - T.b5), z: -8.1 });
{ const t0 = T.b5, t1 = T.And5 - 0.1;
  shot(t0, 'race', raw(t0, (t) => { const p = pathF(t), k = lin(t0, t1, t); return { p: pw(p.x + 2.9 - 0.4 * k, 0.5, p.z + 1.5 - 0.1 * k), l: pw(p.x + 1.45, 0.34, p.z + 0.7), fov: 40 - 3 * k }; }, 'insert'),
    (u, t) => { carPose(C7, pathF, t, { speed: 2.6 }); C7.userData.lumps(lerp(0.55, 0.9, lin(t0, t1, t))); tyreHeat(C7, 0.5 * ease(T.hot5 - 0.1, T.hot5 + 0.3, t) * (1 - ease(T.glue5, T.glue5 + 0.4, t))); sit(C7, WIN, HW, t, 'grin'); },
    S_({ focusOn: null, crowd: 0.4, dofType: 'insert', xf: true }));
  for (let q = t0 + 0.3; q < t1; q += 0.35) { const qq = q; X.im('scuff', qq, () => contact(pathF, qq, 0), { dir: V(0.2, 0, 1), size: 0.3 }); }
  GFX.push({ a: T.hot5 - 0.05, b: T.glue5 + 0.5, draw: (ctx, k) => { pill(ctx, 'HOT = STICKY', X.W / 2, 560, k, '#ff8a3a'); } }); }
// F5b ('And' - beat 6): the purple car rolls down the pit lane on lumpy tyres, a crew member waves it in; UP TO 2 KG with an arrow at the tyre
const pathF2 = (t) => ({ x: lerp(-2, 12, ease(T.And5 - 0.4, T.b6 + 1.2, t)), z: lerp(6.0, 9.6, ease(T.And5 - 0.2, T.b6 + 1.0, t)) });
{ const t0 = T.And5 - 0.1, t1 = T.b6;
  shot(t0, 'race', raw(t0, (t) => { const p = pathF2(t); return { p: pw(p.x + 3.4, 0.7, p.z + 2.6), l: pw(p.x + 0.4, 0.75, p.z + 0.2), fov: 44 }; }, 'ms'),
    (u, t) => { carPose(C7, pathF2, t); C7.userData.lumps(1); sit(C7, WIN, HW, t, [[-99, 'happy'], [T.two5, 'grin']], { hr: 'up', look: 0.3 });
      const pc = pw(15.6, 0.03, 10.4); stand(CREW[0], pc, t, 'happy', { ry: -PI / 2 + 0.4, hr: [0.42, 1.5 + 0.2 * Math.sin(t * 6), 0.3], hl: [-0.42, 1.5 + 0.2 * Math.sin(t * 6 + 1), 0.3], still: true }); },
    S_({ focusOn: WIN, crowd: 0.5 }));
  GFX.push({ a: T.two5 - 0.25, b: t1, draw: (ctx, k) => { const A = pr(cl(C7, 1.45, 0.35, 0.8)); pill(ctx, 'UP TO 2 KG', X.W / 2, 560, k, '#ffd23a'); arrow(ctx, [X.W / 2, 640], [A[0], A[1] - 60], '#ffd23a', k); } }); }

// ================================================================ BEAT 6 "So on the scales, he's legal by a whisker." / official "The car is legal. The win stands!"
// G6a (beat 6 - official): THUMBNAIL SHOT. On the weighbridge, ankle-high by the lumpy front tyre: the display races down and lands on 798.2 LEGAL;
// the driver beside his tyre, helmet on and face open, bursts into a big grin (held still about 0.5 s for the thumbnail)
const THUMB = T.whisker6 + 0.15; X.P085.THUMB = THUMB;
const carOnScales = (g, t) => { g.visible = true; g.position.copy(pw(12, 0.072 + 0.03, GZ)); g.rotation.set(0, -PI / 2, 0); g.updateMatrixWorld(true); g.userData.drive(t, { speed: 0, dist: 0, rain: false, spray: false }); };
{ const t0 = T.b6, t1 = T.off6 - 0.12, land = T.legal6 + 0.35, wp0 = pw(10.3, 0.03, 13.35);
  const kg = (t) => t < t0 + 0.3 ? null : t < land ? lerp(812.4, 798.2, EZ.out3(lin(t0 + 0.3, land, t))) : 798.2;
  shot(t0, 'race', raw(t0, (t) => { const k = ease(t0, THUMB - 0.2, t); return { p: pw(lerp(10.55, 10.9, k), lerp(1.3, 1.05, k), lerp(9.2, 10.0, k)), l: pw(10.75, lerp(1.2, 1.1, k), 13.4), fov: 43 }; }, 'ms'),
    (u, t) => { carOnScales(C7, t); C7.userData.lumps(1); const v = kg(t); SC.userData.show({ kg: v == null ? null : Math.round(v * 10) / 10, state: t >= land ? 'ok' : 'count', min: 798 });
      const held = t > THUMB - 0.25 && t < THUMB + 0.3, tt = held ? THUMB - 0.05 : t;
      stand(WIN, wp0, tt, [[-99, 'worried'], [t0 + 0.6, 'panic'], [land + 0.05, 'surprised'], [land + 0.2, 'grin']], { ry: fc(wp0, -0.15), still: true, k2cam: 0.85,
        hl: tt < land ? [-0.12, 1.55, 0.35] : [-0.5, lerp(1.2, 1.7, ease(land + 0.6, land + 0.9, tt)), 0.3], hr: tt < land ? [0.12, 1.55, 0.35] : [0.46, 1.0, 0.35] }); wearH(WIN, HW);
      if (!held) WIN.body.rotation.x += 0.06 * ring(t, land + 0.3, 2, 0.3);
      const op = pw(13.2, 0.03, 12.6); stand(OFF, op, t, [[-99, 'focus'], [land, 'stern']], { ry: fc(op, 0.4), hr: [0.3, 1.2, 0.4], hl: [-0.25, 1.1, 0.35] }); clipIn(OFF); },
    S_({ focusOn: WIN, crowd: 0.3, half: 4 })); }
// G6b (official line): the official at the display raises his clipboard on 'stands'; the winner punches the air behind the car
{ const t0 = T.off6 - 0.12, t1 = T.b7, p = pw(10.3, 0.03, 14.9), up = T.stands6 - 0.1;
  shot(t0, 'race', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(11.1 - 0.45 * k, 1.3 + 0.1 * k, 12.0 + 0.45 * k), l: pw(10.3, 1.6, 15.0), fov: 42 - 2 * k }; }, 'cu'),
    (u, t) => { carOnScales(C7, t); C7.userData.lumps(1); SC.userData.show({ kg: 798.2, state: 'ok', min: 798 }); const a = act(t, up, 0, 1, { settle: 0.4 });
      stand(OFF, p, t, [[-99, 'stern'], [up - 0.2, 'happy']], { ry: fc(p, -0.3), still: true, hr: [lerp(0.3, 0.42, a), lerp(1.2, 1.78, a), 0.4], hl: [-0.28, 1.15, 0.38] }); clipIn(OFF);
    },
    S_({ focusOn: OFF, crowd: 0.3, dofType: 'cu', half: 4 })); }

// ================================================================ BEAT 7 "In twenty twenty-four, George Russell won a race, weighed in one and a half kilos light, and lost it."
// H7a (beat 7 - 'lost'): crossfade to the real case, cooler light: a plain grey car on the weighbridge, the display lands on TOO LIGHT, 1.5 kg under;
// its driver (a generic figure, not a likeness) holds a trophy and looks up at it
{ const t0 = T.b7, t1 = T.lost7 - 0.12, land = T.light7 - 0.1, dp = pw(12.75, 0.03, 12.45);
  shot(t0, 'was', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(14.0 - 0.3 * k, 1.25 - 0.1 * k, 9.1 + 0.9 * k), l: pw(11.7, 1.7, 13.8), fov: 50 - 4 * k }; }, 'ms'),
    (u, t) => { carOnScales(CG, t); const v = t < land ? lerp(799.6, 796.5, EZ.out3(lin(t0 + 0.4, land, t))) : 796.5; SC.userData.show({ kg: Math.round(v * 10) / 10, state: t >= land ? 'light' : 'count', min: 798 });
      const up7 = act(t, T.won7 - 0.1, 0, 1, { settle: 0.35 }) * (1 - act(t, land, 0, 1, { wind: 0.05, settle: 0.4 })), bob7 = 0.05 * Math.sin(t * 9) * up7;
      stand(OLDD, dp, t, [[-99, 'happy'], [T.won7, 'grin'], [land, 'shock'], [land + 0.5, 'worried']], { ry: fc(dp, 0.5), still: true, hr: [0.3 - 0.08 * up7, 1.15 + 0.75 * up7 + bob7, 0.45 - 0.2 * up7], hl: [-0.3 + 0.08 * up7, 1.15 + 0.75 * up7 + bob7, 0.45 - 0.2 * up7] }); OLDD.body.rotation.x += 0.06 * ring(t, land, 2, 0.35);
      OLDD.head.rotation.y = -0.5 * ease(land - 0.3, land, t); wearH(OLDD, HG); const h = OLDD.handWorld('r', V(0, 0, 0)).lerp(OLDD.handWorld('l', V(0, 0, 0)), 0.5); TROPHY.visible = true; TROPHY.position.copy(h).add(V(0, lerp(-0.12, 0.0, up7), 0)); TROPHY.scale.setScalar(0.85); TROPHY.updateMatrixWorld(true); },
    S_({ focusOn: OLDD, crowd: 0.2, xf: true, half: 5 }));
  GFX.push({ a: T.b7 + 0.05, b: T.b7 + 2.2, draw: (ctx, k) => pill(ctx, '2024: A REAL RACE', X.W / 2, 560, k, '#ffffff') });
  GFX.push({ a: land + 0.15, b: t1, draw: (ctx, k) => pill(ctx, '1.5 KG LIGHT', X.W / 2, 560, k, '#ff5a4a', '#ffffff') }); }
// H7b ('lost' - beat 8): the official lifts the trophy out of his hands (the driver's hands follow it, then let go), the driver slumps (heavy pose)
{ const t0 = T.lost7 - 0.12, t1 = T.b8, grab = T.lost7 + 0.05, dp = pw(12.75, 0.03, 12.45), op = pw(11.75, 0.03, 12.35);
  shot(t0, 'was', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(12.25, 1.15, 9.4 + 0.3 * k), l: pw(12.25, 1.45, 12.4), fov: 52 }; }, 'ms'),
    (u, t) => { carOnScales(CG, t); SC.userData.show({ kg: 796.5, state: 'light', min: 798 }); const g = act(t, grab, 0, 1, { wind: 0.1, wt: 0.15, go: 0.18, over: 0.1, settle: 0.35 });
      stand(OFF, op, t, [[-99, 'stern'], [grab + 0.3, 'resigned']], { ry: fc(op, 0.7), still: true, hr: [0.32, lerp(1.05, 1.5, g), 0.5], hl: [-0.25, 1.05, 0.3] });
      const offH = OFF.handWorld('r', V(0, 0, 0)), sl = act(t, grab + 0.35, 0, 1, { wind: 0.05, wt: 0.1, go: 0.3, over: 0.1, settle: 0.5 });
      H(OLDD).pose(cam, t, [[-99, 'worried'], [grab + 0.1, 'shock'], [grab + 0.5, 'sad']], { at: dp, ry: fc(dp, -0.5), dy: -0.08 * sl, fwd: 0.12 * (1 - g) + 0.22 * sl, nod: -0.25 * sl, feet: [dp.clone().add(V(-0.15, 0, 0)), dp.clone().add(V(0.15, 0, 0))], hands: [g < 0.4 ? offH.clone().add(V(0.08, -0.05, 0)) : null, g < 0.25 ? offH.clone().add(V(-0.06, -0.05, 0)) : null], o: { k2cam: 0.7 } }); wearH(OLDD, HG);
      TROPHY.visible = true; TROPHY.position.copy(offH).add(V(0, -0.12, 0)); TROPHY.scale.setScalar(0.85); TROPHY.updateMatrixWorld(true); },
    S_({ focusOn: OLDD, crowd: 0.2 })); }

// ================================================================ BEAT 8 "Genius, or cheating the scales?"
// I8 (beat 8 - end): back to now: the winner beside his lumpy tyre raises a hand on 'Genius' with a sly look, then a shrug on 'cheating'
{ const t0 = T.b8, t1 = DUR, wp0 = pw(10.55, 0.03, 13.0);
  shot(t0, 'race', raw(t0, (t) => { const k = lin(t0, t1, t); return { p: pw(11.4 + 0.25 * k, 1.05 + 0.1 * k, 11.0 + 0.6 * k), l: pw(10.6, 1.45, 13.3), fov: 41 - 4 * k }; }, 'cu'),
    (u, t) => { carOnScales(C7, t); C7.userData.lumps(1); SC.userData.show({ kg: 798.2, state: 'ok', min: 798 }); const hold = act(t, T.Genius8, 0, 1, { settle: 0.4 }), sh = act(t, T.cheating8, 0, 1, { settle: 0.4 });
      stand(WIN, wp0, t, [[-99, 'grin'], [T.Genius8, 'scheme'], [T.cheating8, 'smug']], { ry: fc(wp0, 0), still: true, k2cam: 0.85, hr: [lerp(0.3, 0.38, hold), lerp(1.0, 1.55, hold), lerp(0.3, 0.55, hold)], hl: [lerp(-0.3, -0.5, sh), lerp(1.0, 1.35, sh), 0.3], tilt: 0.06 * sh }); wearH(WIN, HW);
      WIN.head.rotation.z += 0.1 * sh; },
    S_({ focusOn: WIN, crowd: 0.3, dofType: 'cu', xf: true, half: 4 }));
  GFX.push({ a: T.Genius8 - 0.05, b: t1 + 0.1, draw: (ctx, k) => pill(ctx, 'GENIUS OR CHEAT?', X.W / 2, 560, k, '#ffd23a') }); }
}
